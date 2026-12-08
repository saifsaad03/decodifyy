import Phaser from 'phaser';
import { askLines } from '@/ai/client';
import { DEPTH, GAME, SCENES } from '@/config/game';
import { TUNING } from '@/config/physics';
import { resolveTheme } from '@/config/theme';
import { createBackground } from '@/core/background';
import { bus } from '@/core/EventBus';
import { playCoinCombo, playSfx, startBackgroundMusic, syncMuteState, toggleMute } from '@/core/sfx';
import { TEX } from '@/core/textures';
import { createPlayer } from '@/content/player';
import type { BirdToken } from '@/entities/BirdToken';
import type { BoostPad } from '@/entities/BoostPad';
import type { Checkpoint } from '@/entities/Checkpoint';
import { Coin } from '@/entities/Coin';
import type { DiscoTerminal } from '@/entities/DiscoTerminal';
import type { Enemy } from '@/entities/Enemy';
import type { EnergyBooster } from '@/entities/EnergyBooster';
import type { LaserGate } from '@/entities/LaserGate';
import type { MagnetPowerup } from '@/entities/MagnetPowerup';
import type { MovingPlatform } from '@/entities/MovingPlatform';
import type { MysteryCrate } from '@/entities/MysteryCrate';
import type { Npc } from '@/entities/Npc';
import type { Player } from '@/entities/Player';
import type { ShieldPowerup } from '@/entities/ShieldPowerup';
import type { Spring } from '@/entities/Spring';
import { getLevel, nextLevel } from '@/levels/worlds';
import { EnvironmentSystem } from '@/systems/EnvironmentSystem';
import { gameState } from '@/systems/GameState';
import { input } from '@/systems/InputManager';
import { LevelManager } from '@/systems/LevelManager';
import { save } from '@/systems/SaveManager';
import { TuningPanel } from '@/ui/TuningPanel';
import type { LevelDef, RunResult } from '@/types';

export interface WorldGroups {
  coins: Phaser.Physics.Arcade.Group;
  enemies: Phaser.Physics.Arcade.Group;
  npcs: Phaser.Physics.Arcade.StaticGroup;
  springs: Phaser.Physics.Arcade.StaticGroup;
  hazards: Phaser.Physics.Arcade.StaticGroup;
  platforms: Phaser.Physics.Arcade.Group;
  boosters: Phaser.Physics.Arcade.Group;
  birdTokens: Phaser.Physics.Arcade.Group;
  magnets: Phaser.Physics.Arcade.Group;
  crates: Phaser.Physics.Arcade.Group;
  shields: Phaser.Physics.Arcade.Group;
  boostPads: Phaser.Physics.Arcade.StaticGroup;
  discos: Phaser.Physics.Arcade.StaticGroup;
  checkpoints: Phaser.Physics.Arcade.StaticGroup;
  lasers: Phaser.Physics.Arcade.Group;
  tunnels: Phaser.Physics.Arcade.Group;
}

interface GameSceneData {
  levelId?: string;
}

/**
 * The level scene: builds the world, owns the player, and resolves every
 * interaction (collect, stomp, hurt, bounce, checkpoint, booster, bird bonus, finish).
 */
export class GameScene extends Phaser.Scene {
  groups!: WorldGroups;
  level!: LevelManager;
  player!: Player;
  levelDef!: LevelDef;

  private finished = false;
  private dying = false;
  private inSkyBonus = false;
  private lookAheadX = 48;
  private levelStartAt = 0;
  private coinCombo = 0;
  private lastCoinAt = 0;
  private magnetUntil = 0;
  private magnetRing?: Phaser.GameObjects.Arc;
  private hasShield = false;
  private shieldRing?: Phaser.GameObjects.Arc;
  private tuning?: TuningPanel;
  private env?: EnvironmentSystem;
  private platformPrev = new Map<MovingPlatform, { x: number; y: number }>();

  constructor() {
    super(SCENES.GAME);
  }

  create(data: GameSceneData): void {
    const levelId = data.levelId ?? gameState.currentLevelId;
    const def = getLevel(levelId);
    if (!def) {
      this.scene.start(SCENES.LEVEL_SELECT);
      return;
    }

    this.levelDef = def;
    this.finished = false;
    this.dying = false;
    this.inSkyBonus = false;
    this.levelStartAt = this.time.now;
    this.coinCombo = 0;
    this.lastCoinAt = 0;
    this.magnetUntil = 0;
    this.hasShield = false;
    this.shieldRing = undefined;
    this.platformPrev.clear();
    gameState.startLevel(def.id);
    input.clearTransient();
    syncMuteState(this);

    this.physics.world.gravity.y = TUNING.gravity;

    const theme = resolveTheme(def.theme);
    createBackground(this, theme, (def.map[0]?.length ?? 0) * GAME.TILE_SIZE);
    this.env = new EnvironmentSystem(this);

    this.groups = {
      coins: this.physics.add.group({ allowGravity: false }),
      enemies: this.physics.add.group(),
      npcs: this.physics.add.staticGroup(),
      springs: this.physics.add.staticGroup(),
      hazards: this.physics.add.staticGroup(),
      platforms: this.physics.add.group({ allowGravity: false }),
      boosters: this.physics.add.group({ allowGravity: false }),
      birdTokens: this.physics.add.group({ allowGravity: false }),
      magnets: this.physics.add.group({ allowGravity: false }),
      crates: this.physics.add.group({ allowGravity: false }),
      shields: this.physics.add.group({ allowGravity: false }),
      boostPads: this.physics.add.staticGroup(),
      discos: this.physics.add.staticGroup(),
      checkpoints: this.physics.add.staticGroup(),
      lasers: this.physics.add.group({ allowGravity: false }),
      tunnels: this.physics.add.group({ allowGravity: false, immovable: true }),
    };

    this.level = new LevelManager(this, def);
    this.level.build();

    const defaultSpawn = this.level.tileToWorld(def.playerStart.x, def.playerStart.y);
    const cp = gameState.checkpoint;
    const spawn =
      cp && cp.levelId === def.id ? { x: cp.x, y: cp.y } : defaultSpawn;

    this.player = createPlayer(this, spawn.x, spawn.y);
    if (cp && cp.levelId === def.id) {
      this.player.grantInvulnerability(1200, this.time.now);
    }

    this.setupCamera();
    this.setupCollisions();
    this.enhanceFirstNpcWithAi();

    this.scene.launch(SCENES.HUD, { levelId: def.id });
    this.scene.bringToTop(SCENES.HUD);

    bus.emit('level:started', {
      levelId: def.id,
      name: def.name,
      hint: def.hint,
      lives: gameState.lives,
      coins: gameState.coins,
      score: gameState.score,
    });
    bus.emit('boosters:changed', { boosters: gameState.boosters });
    bus.emit('sprint:changed', { active: false });
    bus.emit('rush:changed', { active: false, remainingMs: 0, totalMs: 5000 });

    this.bindKeys();
    this.input.keyboard?.once('keydown', () => startBackgroundMusic(this));

    this.events.once('shutdown', () => {
      this.scene.stop(SCENES.HUD);
      this.tuning?.destroy();
      this.tuning = undefined;
      this.env?.destroy();
      this.env = undefined;
    });
  }

  override update(time: number, delta: number): void {
    if (!this.level || !this.player) return;

    this.env?.update(delta);

    if (input.consumeMute()) {
      const muted = toggleMute(this);
      bus.emit('toast', { text: muted ? 'AUDIO MUTED (M)' : 'AUDIO UNMUTED (M)' });
    }

    this.physics.world.gravity.y = TUNING.gravity;

    if (this.finished || this.dying) return;

    if (!this.inSkyBonus && input.consumeBooster()) {
      if (gameState.consumeBooster()) {
        this.player.activateEnergyRush(5000, time);
        bus.emit('toast', { text: 'ENERGY RUSH! 5s INVINCIBLE SPEED!' });
      }
    }

    this.player.update(time, delta);
    this.carryRiders();
    this.updateMagnet(time);
    this.updateShield(time);
    this.updateComboDecay(time);

    if (!this.inSkyBonus) {
      const targetOffsetX = this.player.direction * 46;
      this.lookAheadX = Phaser.Math.Linear(this.lookAheadX, targetOffsetX, 0.06);
      this.cameras.main.setFollowOffset(-this.lookAheadX, 12);
    }

    if (!this.inSkyBonus && this.player.y > this.level.heightPx + 120) {
      this.killPlayer();
    }
  }

  /* ------------------------------------------------------------- setup */

  private setupCamera(): void {
    const cam = this.cameras.main;
    const zoom = 1.65;
    cam.setZoom(zoom);
    cam.setRoundPixels(true);
    cam.setBounds(0, 0, this.level.widthPx, Math.max(this.level.heightPx, Math.ceil(GAME.HEIGHT / zoom)));
    cam.startFollow(this.player, true, 0.12, 0.1);
    cam.setDeadzone(64, 52);
    this.lookAheadX = 46;
    cam.setFollowOffset(-this.lookAheadX, 12);
    cam.fadeIn(220, 0, 0, 0);
  }

  private setupCollisions(): void {
    this.physics.add.collider(this.player, this.level.solids);
    this.physics.add.collider(this.player, this.level.oneways);
    this.physics.add.collider(this.player, this.groups.platforms);
    this.physics.add.collider(this.player, this.groups.tunnels);

    this.physics.add.collider(this.groups.enemies, this.level.solids);
    this.physics.add.collider(this.groups.enemies, this.level.oneways);
    this.physics.add.collider(this.groups.enemies, this.groups.platforms);
    this.physics.add.collider(this.groups.enemies, this.groups.tunnels);
    this.physics.add.collider(this.groups.enemies, this.groups.enemies);

    this.physics.add.overlap(this.player, this.groups.coins, (_p, object) => {
      this.handleCoin(object as Coin);
    });

    this.physics.add.overlap(this.player, this.groups.boosters, (_p, object) => {
      this.handleBooster(object as EnergyBooster);
    });

    this.physics.add.overlap(this.player, this.groups.birdTokens, (_p, object) => {
      this.handleBirdToken(object as BirdToken);
    });

    this.physics.add.overlap(this.player, this.groups.magnets, (_p, object) => {
      this.handleMagnet(object as MagnetPowerup);
    });

    this.physics.add.overlap(this.player, this.groups.crates, (_p, object) => {
      (object as MysteryCrate).open();
    });

    this.physics.add.overlap(this.player, this.groups.shields, (_p, object) => {
      this.handleShield(object as ShieldPowerup);
    });

    this.physics.add.overlap(this.player, this.groups.boostPads, (_p, object) => {
      const pad = object as BoostPad;
      if (pad.trigger(this.time.now)) {
        this.player.body.setVelocityX(this.player.direction * 480);
        this.burst(pad.x, pad.y, 0x3be8ff, 8);
        this.floatText(pad.x, pad.y - 16, 'TURBO!', '#3be8ff');
      }
    });

    this.physics.add.overlap(this.player, this.groups.discos, (_p, object) => {
      (object as DiscoTerminal).activate();
    });

    this.physics.add.overlap(this.player, this.groups.checkpoints, (_p, object) => {
      (object as Checkpoint).activate(this.levelDef.id);
    });

    this.physics.add.overlap(this.player, this.groups.enemies, (_p, object) => {
      this.handleEnemy(object as Enemy);
    });

    this.physics.add.overlap(this.player, this.groups.hazards, () => {
      if (!this.inSkyBonus && !this.player.isRushing(this.time.now)) {
        this.killPlayer();
      }
    });

    this.physics.add.overlap(this.player, this.groups.lasers, (_p, object) => {
      const laser = object as LaserGate;
      if (!this.inSkyBonus && laser.isDangerous && !this.player.isRushing(this.time.now)) {
        if (this.tryAbsorbWithShield()) return;
        if (this.player.hurt(laser.x, this.time.now)) {
          this.burst(this.player.x, this.player.y, 0xff2a6d, 6);
          if (!gameState.loseLife()) this.gameOver();
        }
      }
    });

    this.physics.add.overlap(this.player, this.groups.springs, (_p, object) => {
      this.handleSpring(object as Spring);
    });

    this.physics.add.overlap(this.player, this.groups.npcs, (_p, object) => {
      (object as Npc).talk(this.time.now);
    });

    if (this.level.goal) {
      this.physics.add.overlap(this.player, this.level.goal, () => {
        if (!this.inSkyBonus) this.completeLevel();
      });
    }
  }

  private bindKeys(): void {
    this.input.keyboard?.on('keydown-ESC', () => this.pauseGame());
    this.input.keyboard?.on('keydown-P', () => this.pauseGame());
    this.input.keyboard?.on('keydown-R', () => {
      if (!this.finished && !this.inSkyBonus) this.scene.restart({ levelId: this.levelDef.id });
    });
    this.input.keyboard?.on('keydown-BACKTICK', () => {
      if (!this.tuning) this.tuning = new TuningPanel(this);
      this.tuning.toggle();
    });
  }

  /* ------------------------------------------------------- interaction */

  private handleCoin(coin: Coin): void {
    if (!coin.collect()) return;
    const now = this.time.now;
    this.coinCombo = now - this.lastCoinAt < 1500 ? Math.min(5, this.coinCombo + 1) : 1;
    this.lastCoinAt = now;
    gameState.addCoin();
    if (this.coinCombo >= 2) {
      gameState.addScore((this.coinCombo - 1) * 5);
    }
    bus.emit('combo:changed', { combo: this.coinCombo });
    playCoinCombo(this, this.coinCombo);
    this.burst(coin.x, coin.y, 0xffd166, 6);
    this.floatText(
      coin.x,
      coin.y - 10,
      this.coinCombo >= 2 ? `+${10 + (this.coinCombo - 1) * 5} (${this.coinCombo}x)` : '+10',
      '#ffe96b',
    );
  }

  private handleMagnet(magnet: MagnetPowerup): void {
    if (!magnet.collect()) return;
    this.magnetUntil = this.time.now + 8000;
    if (!this.magnetRing) {
      this.magnetRing = this.add
        .circle(this.player.x, this.player.y, 24, 0x3be8ff, 0)
        .setStrokeStyle(2, 0x3be8ff, 0.65)
        .setDepth(DEPTH.player - 1);
    }
    playSfx(this, 'booster');
    this.burst(magnet.x, magnet.y, 0x3be8ff, 10);
    this.floatText(magnet.x, magnet.y - 12, 'MAGNET 8s!', '#3be8ff');
    bus.emit('toast', { text: 'CYBER MAGNET ACTIVE! COINS PULL TOWARD YOU!' });
  }

  private handleBooster(booster: EnergyBooster): void {
    if (!booster.collect()) return;
    playSfx(this, 'booster');
    this.burst(booster.x, booster.y, 0x3be8ff, 10);
    this.floatText(booster.x, booster.y - 12, '+BOOSTER', '#3be8ff');
    bus.emit('toast', { text: 'ENERGY BOOSTER COLLECTED! PRESS E TO RUSH!' });
  }

  private handleShield(shield: ShieldPowerup): void {
    if (!shield.collect()) return;
    this.hasShield = true;
    if (!this.shieldRing) {
      this.shieldRing = this.add
        .circle(this.player.x, this.player.y, 20, 0x3be8ff, 0.14)
        .setStrokeStyle(2, 0xff3df0, 0.9)
        .setDepth(DEPTH.player + 1);
    }
    playSfx(this, 'booster');
    this.burst(shield.x, shield.y, 0xff3df0, 10);
    this.floatText(shield.x, shield.y - 12, 'CYBER SHIELD!', '#3be8ff');
    bus.emit('toast', { text: 'CYBER SHIELD ACTIVE! ABSORBS 1 HIT!' });
  }

  private tryAbsorbWithShield(): boolean {
    if (!this.hasShield) return false;
    this.hasShield = false;
    this.shieldRing?.destroy();
    this.shieldRing = undefined;
    this.player.grantInvulnerability(1200, this.time.now);
    playSfx(this, 'stomp');
    this.cameras.main.shake(90, 0.005);
    this.burst(this.player.x, this.player.y, 0x3be8ff, 14);
    this.floatText(this.player.x, this.player.y - 16, 'SHIELD BLOCKED!', '#3be8ff');
    return true;
  }

  private handleBirdToken(token: BirdToken): void {
    if (this.inSkyBonus || !token.collect()) return;
    playSfx(this, 'bird');
    this.burst(token.x, token.y, 0xffe96b, 12);
    this.startBirdBonus(token.x, token.y);
  }

  private handleEnemy(enemy: Enemy): void {
    if (!enemy.alive || this.inSkyBonus) return;

    const player = this.player;
    const rushing = player.isRushing(this.time.now);
    const stomping = player.body.velocity.y > 40 && player.body.bottom <= enemy.body.top + 18;

    if (stomping || rushing) {
      enemy.kill();
      if (stomping && !rushing) player.bounce();
      gameState.addScore(enemy.points);
      playSfx(this, 'stomp');
      this.burst(enemy.x, enemy.y, 0x9a6cff, 8);
      this.floatText(enemy.x, enemy.y - 14, `+${enemy.points}`, '#ff3df0');
      this.cameras.main.shake(70, 0.0035);
      return;
    }

    if (this.tryAbsorbWithShield()) return;
    if (!player.hurt(enemy.x, this.time.now)) return;
    this.hitstop(60);
    this.cameras.main.shake(100, 0.0055);
    this.burst(player.x, player.y, 0xff6b6b, 5);
    if (!gameState.loseLife()) this.gameOver();
  }

  private handleSpring(spring: Spring): void {
    const player = this.player;
    if (player.body.velocity.y < -50 || !spring.canTrigger()) return;
    spring.trigger();
    player.springBounce();
    playSfx(this, 'jump');
    this.burst(spring.x, spring.y - 8, 0xff8ba5, 6);
  }

  /* --------------------------------------------------- Sky Bonus Ride */

  private startBirdBonus(returnX: number, returnY: number): void {
    this.inSkyBonus = true;
    const player = this.player;
    player.restoreStandingHitbox();
    player.controlLocked = true;
    player.body.setAllowGravity(false);
    player.body.setVelocity(0, 0);

    const cam = this.cameras.main;
    const skyY = -340;
    cam.setZoom(1.25);
    cam.setFollowOffset(0, 0);
    cam.setBounds(0, -560, this.level.widthPx, Math.max(this.level.heightPx, GAME.HEIGHT) + 560);

    // Sky backdrop + clouds
    const skyBg = this.add
      .rectangle(this.level.widthPx / 2, -320, this.level.widthPx + 400, 480, 0x3b82f6, 0.25)
      .setDepth(DEPTH.background + 1);

    const bird = this.add
      .sprite(returnX - 80, returnY - 60, TEX.bird, 0)
      .setDepth(DEPTH.player + 1)
      .play('bird-fly');

    const bonusCoins: Coin[] = [];
    const startX = Math.max(100, returnX - 200);
    for (let i = 0; i < 22; i++) {
      const cx = startX + i * 32;
      const cy = skyY + Math.sin(i * 0.65) * 60;
      const c = new Coin(this, cx, cy);
      bonusCoins.push(c);
    }

    const skyClouds: Phaser.GameObjects.Rectangle[] = [];
    for (let i = 0; i < 6; i++) {
      const cl = this.add
        .rectangle(startX + i * 130, skyY + (i % 2 === 0 ? -90 : 75), 90, 22, 0x3be8ff, 0.25)
        .setDepth(DEPTH.clouds);
      skyClouds.push(cl);
    }

    bus.emit('toast', { text: 'BIRD RESCUE! SKY BONUS — STEER WITH ARROWS / WASD!' });

    // Fly up to sky lane
    this.tweens.add({
      targets: bird,
      x: returnX,
      y: skyY,
      duration: 750,
      ease: 'Sine.easeInOut',
      onUpdate: () => {
        player.setPosition(bird.x, bird.y - 14);
        player.body.updateFromGameObject();
      },
      onComplete: () => {
        const rideEvent = this.time.addEvent({
          delay: 16,
          repeat: 340, // ~5.5 seconds of free sky flight
          callback: () => {
            if (!bird.active || this.finished) return;
            const vx = ((input.right ? 1 : 0) - (input.left ? 1 : 0)) * 220 + 65;
            const vy = ((input.down ? 1 : 0) - (input.jumpHeld ? 1 : 0)) * 180;
            bird.x = Phaser.Math.Clamp(bird.x + vx * 0.016, 48, this.level.widthPx - 48);
            bird.y = Phaser.Math.Clamp(bird.y + vy * 0.016, -470, -180);
            player.setPosition(bird.x, bird.y - 14);
            player.body.updateFromGameObject();
          },
        });

        this.time.delayedCall(5600, () => {
          rideEvent.remove(false);
          // Fly safely back to returnX, returnY - 12
          this.tweens.add({
            targets: bird,
            x: returnX,
            y: returnY - 16,
            duration: 750,
            ease: 'Sine.easeInOut',
            onUpdate: () => {
              player.setPosition(bird.x, bird.y - 14);
              player.body.updateFromGameObject();
            },
            onComplete: () => {
              bird.destroy();
              skyBg.destroy();
              skyClouds.forEach((cl) => cl.destroy());
              bonusCoins.forEach((c) => {
                if (c.active) c.destroy();
              });
              cam.setZoom(1.65);
              cam.setBounds(0, 0, this.level.widthPx, Math.max(this.level.heightPx, Math.ceil(GAME.HEIGHT / 1.65)));
              player.setPosition(returnX, returnY - 16);
              player.body.setAllowGravity(true);
              player.body.setVelocity(0, 0);
              player.restoreStandingHitbox();
              player.grantInvulnerability(1200, this.time.now);
              player.controlLocked = false;
              this.inSkyBonus = false;
              playSfx(this, 'bird');
              bus.emit('toast', { text: 'BACK TO THE DIGITAL CITY!' });
            },
          });
        });
      },
    });
  }

  /* ------------------------------------------------------------- state */

  private killPlayer(): void {
    if (this.dying || this.finished) return;
    this.dying = true;

    this.player.kill();
    const alive = gameState.loseLife();
    this.cameras.main.shake(140, 0.009);

    this.time.delayedCall(780, () => {
      if (alive) this.scene.restart({ levelId: this.levelDef.id });
      else this.gameOver();
    });
  }

  private gameOver(): void {
    if (this.finished) return;
    playSfx(this, 'gameover');
    this.time.delayedCall(120, () => this.finishRun('gameover'));
  }

  private completeLevel(): void {
    if (this.finished || this.dying) return;
    this.finished = true;

    this.player.body.setVelocity(0, 0);
    this.player.body.enable = false;
    playSfx(this, 'win');

    save.recordBest(this.levelDef.id, {
      coins: gameState.levelCoins,
      score: gameState.score,
    });

    const next = nextLevel(this.levelDef.id);
    if (next) save.unlock(next.id);

    bus.emit('level:complete', {
      levelId: this.levelDef.id,
      coins: gameState.levelCoins,
      score: gameState.score,
      lives: gameState.lives,
    });

    this.burst(this.player.x, this.player.y - 24, 0x7ef2d0, 18);
    this.cameras.main.flash(180, 255, 255, 255);

    this.time.delayedCall(550, () => this.finishRun('complete'));
  }

  private finishRun(outcome: RunResult['outcome']): void {
    if (this.finished && outcome === 'gameover') return;
    this.finished = true;

    const result: RunResult = {
      outcome,
      levelId: this.levelDef.id,
      coins: gameState.coins,
      score: gameState.score,
      lives: outcome === 'gameover' ? 0 : gameState.lives,
      timeSec: Math.max(1, Math.round((this.time.now - this.levelStartAt) / 1000)),
      deaths: gameState.levelDeaths,
    };

    this.scene.stop(SCENES.HUD);
    this.scene.start(SCENES.RESULT, result);
  }

  private pauseGame(): void {
    if (this.finished || this.dying) return;
    this.scene.pause();
    this.scene.launch(SCENES.PAUSE, { levelId: this.levelDef.id });
  }

  /* -------------------------------------------------------- platform ride */

  private carryRiders(): void {
    const body = this.player.body;
    const seen = new Set<MovingPlatform>();

    for (const child of this.groups.platforms.getChildren()) {
      const platform = child as MovingPlatform;
      const platformBody = platform.body;
      if (!platformBody || !platformBody.enable) continue;

      seen.add(platform);
      const prev = this.platformPrev.get(platform);
      const dx = prev ? platform.x - prev.x : 0;
      const dy = prev ? platform.y - prev.y : 0;
      this.platformPrev.set(platform, { x: platform.x, y: platform.y });
      if (dx === 0 && dy === 0) continue;

      if (!body.blocked.down) continue;
      if (Math.abs(body.bottom - platformBody.top) > 8) continue;
      if (body.right <= platformBody.left || body.left >= platformBody.right) continue;

      this.player.x += dx;
      this.player.y += dy;
    }

    for (const platform of this.platformPrev.keys()) {
      if (!seen.has(platform)) this.platformPrev.delete(platform);
    }
  }

  /* ------------------------------------------------------------ effects */

  private updateMagnet(time: number): void {
    const active = time < this.magnetUntil;
    if (!active) {
      if (this.magnetRing) {
        this.magnetRing.destroy();
        this.magnetRing = undefined;
        bus.emit('magnet:changed', { active: false, remainingMs: 0 });
      }
      return;
    }

    bus.emit('magnet:changed', { active: true, remainingMs: this.magnetUntil - time });
    if (this.magnetRing) {
      this.magnetRing.setPosition(this.player.x, this.player.y);
      this.magnetRing.setScale(0.92 + 0.12 * Math.sin(time * 0.012));
    }

    for (const child of this.groups.coins.getChildren()) {
      const coin = child as Coin;
      if (!coin.active || coin.collected) continue;
      const dist = Phaser.Math.Distance.Between(coin.x, coin.y, this.player.x, this.player.y);
      if (dist < 190) {
        coin.x = Phaser.Math.Linear(coin.x, this.player.x, 0.14);
        coin.y = Phaser.Math.Linear(coin.y, this.player.y, 0.14);
        coin.body.updateFromGameObject();
      }
    }
  }

  private updateShield(time: number): void {
    if (!this.hasShield || !this.shieldRing) return;
    this.shieldRing.setPosition(this.player.x, this.player.y);
    this.shieldRing.setScale(0.95 + 0.08 * Math.sin(time * 0.01));
  }

  private updateComboDecay(time: number): void {
    if (this.coinCombo > 0 && time - this.lastCoinAt >= 1500) {
      this.coinCombo = 0;
      bus.emit('combo:changed', { combo: 0 });
    }
  }

  /**
   * Optional Challenge 12 AI Bonus: non-blocking NPC dialogue upgrade.
   * Silently keeps authored fallback lines whenever AI gateway is offline.
   */
  private enhanceFirstNpcWithAi(): void {
    if (!import.meta.env?.VITE_AI_API_KEY && !import.meta.env?.VITE_AI_BASE_URL) return;
    const npc = this.groups.npcs.getChildren()[0] as Npc | undefined;
    if (!npc) return;

    void askLines(
      `You are ${npc.npcName}, a witty cyberpunk NPC in Decodify.
       The player is in "${this.levelDef.name}" (theme: ${this.levelDef.theme ?? 'cyber'}, deaths so far: ${gameState.levelDeaths}).
       Write 3 short funny lines (max 11 words each). No quotes or numbering.`,
    ).then((lines) => {
      if (lines && lines.length > 0 && npc.active) {
        npc.setLines(lines);
      }
    });
  }

  private hitstop(ms: number): void {
    this.physics.world.pause();
    this.time.delayedCall(ms, () => {
      if (this.scene.isActive()) this.physics.world.resume();
    });
  }

  private floatText(x: number, y: number, label: string, color: string): void {
    const t = this.add
      .text(x, y, label, {
        fontFamily: GAME.MONO,
        fontSize: '12px',
        fontStyle: 'bold',
        color,
        stroke: '#090e1f',
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.effects + 1);
    this.tweens.add({
      targets: t,
      y: y - 24,
      alpha: 0,
      duration: 380,
      onComplete: () => t.destroy(),
    });
  }

  private burst(x: number, y: number, tint: number, quantity: number): void {
    const emitter = this.add.particles(x, y, TEX.particle, {
      speed: { min: 60, max: 190 },
      angle: { min: 200, max: 340 },
      lifespan: 420,
      gravityY: 520,
      scale: { start: 0.9, end: 0 },
      alpha: { start: 1, end: 0 },
      tint,
      emitting: false,
    });
    emitter.setDepth(DEPTH.effects);
    emitter.explode(quantity);
    this.time.delayedCall(700, () => emitter.destroy());
  }
}
