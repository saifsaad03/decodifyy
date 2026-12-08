import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { TUNING } from '@/config/physics';
import { bus } from '@/core/EventBus';
import { playSfx } from '@/core/sfx';
import { TEX } from '@/core/textures';
import { input } from '@/systems/InputManager';
import { approach } from '@/utils/math';
import type { PlayerSpec } from '@/content/player';
import type { GameScene } from '@/scenes/GameScene';

export const PLAYER_ANIM = {
  idle: 'player-idle',
  run: 'player-run',
  jump: 'player-jump',
  fall: 'player-fall',
  hurt: 'player-hurt',
  sprint: 'player-sprint',
  doubleJump: 'player-double-jump',
  crouch: 'player-crouch',
  slideStart: 'player-slide-start',
  slideLoop: 'player-slide-loop',
  slideEnd: 'player-slide-end',
  sprintSlide: 'player-sprint-slide',
  energyRush: 'player-energy-rush',
  death: 'player-death',
} as const;

export class Player extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.Body;

  readonly spec: PlayerSpec;
  dead = false;
  controlLocked = false;

  private coyote = 0;
  private buffer = 0;
  private jumpCutDone = true;
  private invulnUntil = 0;
  private facing = 1;

  private airJumps = 1;
  private doubleJumpedThisAir = false;
  private wasOnGround = true;
  private prevVelY = 0;
  private sliding = false;
  private lastSlideDustAt = 0;
  private lastSprintState = false;
  private rushUntil = 0;
  private rushTotalMs = 5000;

  constructor(scene: Phaser.Scene, x: number, y: number, spec: PlayerSpec) {
    super(scene, x, y, spec.texture, spec.anims.idle[0] ?? 0);
    this.spec = spec;

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setDepth(DEPTH.player);
    this.restoreStandingHitbox();
    this.body.setCollideWorldBounds(false);
    this.play(PLAYER_ANIM.idle);
  }

  /** Facing direction: 1 = right, -1 = left. */
  get direction(): number {
    return this.facing;
  }

  get isSliding(): boolean {
    return this.sliding;
  }

  isInvulnerable(time: number): boolean {
    return time < this.invulnUntil;
  }

  isRushing(time: number): boolean {
    return time < this.rushUntil;
  }

  grantInvulnerability(durationMs: number, time: number): void {
    this.invulnUntil = Math.max(this.invulnUntil, time + durationMs);
  }

  activateEnergyRush(durationMs: number, time: number): void {
    this.rushTotalMs = durationMs;
    this.rushUntil = time + durationMs;
    playSfx(this.scene, 'rush');
    this.emitParticleTrail(0xffe96b, 10);
  }

  restoreStandingHitbox(): void {
    this.sliding = false;
    this.body.setSize(this.spec.body.width, this.spec.body.height);
    this.body.setOffset(this.spec.body.offsetX, this.spec.body.offsetY);
  }

  private applySlidingHitbox(): void {
    const sb = this.spec.slideBody ?? { width: 18, height: 13, offsetX: 7, offsetY: 16 };
    this.sliding = true;
    this.body.setSize(sb.width, sb.height);
    this.body.setOffset(sb.offsetX, sb.offsetY);
  }

  /** Check headroom before standing up so player never clips into ceilings/tunnels. */
  private canStandUp(): boolean {
    const gameScene = this.scene as Partial<GameScene>;
    const body = this.body;
    const standH = this.spec.body.height;
    const extraH = standH - body.height;
    if (extraH <= 0) return true;

    const topY = body.bottom - standH + 2;
    const midY = body.top - 2;
    const leftX = body.left + 2;
    const centerX = body.center.x;
    const rightX = body.right - 2;

    if (gameScene.level) {
      for (const py of [topY, midY]) {
        for (const px of [leftX, centerX, rightX]) {
          if (gameScene.level.isSolidAt(px, py)) return false;
        }
      }
    }

    // Also check low-clearance tunnel/barrier static bodies
    const overlapCheck = this.scene.physics.overlapRect(
      leftX,
      topY,
      body.width - 4,
      extraH,
      false,
      true,
    );
    for (const b of overlapCheck) {
      if (b === body) continue;
      if (b.gameObject && (b.gameObject as Phaser.GameObjects.GameObject).getData?.('blocksStand')) {
        return false;
      }
    }

    return true;
  }

  override update(time: number, delta: number): void {
    if (this.dead || this.controlLocked) return;

    const dt = Math.min(delta, 40) / 1000;
    const onGround = this.body.blocked.down;
    const rushing = this.isRushing(time);

    // Emit Energy Rush HUD updates
    if (rushing) {
      bus.emit('rush:changed', {
        active: true,
        remainingMs: Math.max(0, this.rushUntil - time),
        totalMs: this.rushTotalMs,
      });
    } else if (this.rushUntil > 0) {
      this.rushUntil = 0;
      bus.emit('rush:changed', { active: false, remainingMs: 0, totalMs: this.rushTotalMs });
    }

    // Reset air jump ONLY on actual ground contact (never via slide)
    if (onGround) {
      if (!this.wasOnGround && this.prevVelY > 620) {
        this.scene.cameras.main.shake(45, 0.0022);
        this.emitParticleTrail(0x94a3b8, 4);
      }
      this.airJumps = 1;
      this.doubleJumpedThisAir = false;
    }
    this.wasOnGround = onGround;
    this.prevVelY = this.body.velocity.y;

    // Cancel Auto Sprint if hitting a wall on the right
    if (input.autoSprint && this.body.blocked.right) {
      input.cancelAutoSprint();
    }

    const sprinting = input.autoSprint && !input.left;
    if (sprinting !== this.lastSprintState) {
      this.lastSprintState = sprinting;
      bus.emit('sprint:changed', { active: sprinting });
      if (sprinting) playSfx(this.scene, 'sprint');
    }

    // --- Cyber Slide / Crouch state -------------------------------------
    const wantsSlide = onGround && input.down;
    if (wantsSlide && !this.sliding) {
      this.applySlidingHitbox();
      playSfx(this.scene, 'slide');
      this.emitParticleTrail(sprinting || rushing ? 0x3be8ff : 0xcbd5e1, 4);
    } else if (!wantsSlide && this.sliding) {
      if (onGround && !this.canStandUp()) {
        // Must stay crouched until headroom is clear
      } else {
        this.restoreStandingHitbox();
      }
    }

    // Terminal velocity
    const maxSpeedMult = rushing ? TUNING.rushMultiplier : sprinting ? TUNING.sprintMultiplier : 1;
    this.body.setMaxVelocity(TUNING.maxRun * 2.4, TUNING.maxFall);

    // --- coyote time + jump buffer -------------------------------------
    this.coyote = onGround ? TUNING.coyoteMs : Math.max(0, this.coyote - delta);
    if (input.consumeJump()) this.buffer = TUNING.jumpBufferMs;
    else this.buffer = Math.max(0, this.buffer - delta);

    // --- horizontal movement -------------------------------------------
    let dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    if (rushing && dir === 0) dir = 1;
    else if (sprinting && dir === 0) dir = 1;

    const slideBonus = this.sliding && dir !== 0 ? 1.08 : 1;
    const target = dir * TUNING.maxRun * maxSpeedMult * slideBonus;
    const accel = onGround ? (dir !== 0 ? TUNING.runAccel : TUNING.runDecel) : TUNING.airAccel;
    this.body.setVelocityX(approach(this.body.velocity.x, target, accel * dt));

    if (dir !== 0) {
      this.facing = dir;
      this.setFlipX(dir < 0);
    }

    // --- jump + double jump --------------------------------------------
    if (this.buffer > 0) {
      if (this.coyote > 0) {
        if (!this.sliding || this.canStandUp()) {
          if (this.sliding) this.restoreStandingHitbox();
          this.body.setVelocityY(-TUNING.jumpVelocity);
          this.buffer = 0;
          this.coyote = 0;
          this.jumpCutDone = false;
          playSfx(this.scene, 'jump');
        }
      } else if (this.tryAirJump()) {
        this.buffer = 0;
        this.jumpCutDone = false;
      }
    }

    // Controlled fast descent if Down held mid-air
    if (!onGround && input.down && this.body.velocity.y > -80) {
      this.body.setVelocityY(Math.max(this.body.velocity.y, TUNING.maxFall * 0.72));
    }

    // Release early => shorter hop
    if (!input.jumpHeld && !this.jumpCutDone && this.body.velocity.y < 0) {
      this.body.setVelocityY(this.body.velocity.y * TUNING.jumpCut);
      this.jumpCutDone = true;
    }

    // --- particles for slide / sprint / rush ---------------------------
    const vx = Math.abs(this.body.velocity.x);
    if (this.sliding && vx > 40 && time - this.lastSlideDustAt > 75) {
      this.lastSlideDustAt = time;
      this.emitParticleTrail(sprinting || rushing ? 0x3be8ff : 0x94a3b8, 2);
    } else if ((sprinting || rushing) && vx > 150 && time - this.lastSlideDustAt > 95) {
      this.lastSlideDustAt = time;
      this.emitParticleTrail(rushing ? 0xffe96b : 0xff3df0, 2);
    }

    // --- animation -------------------------------------------------------
    if (this.sliding) {
      if (vx > 35) {
        this.play(sprinting || rushing ? PLAYER_ANIM.sprintSlide : PLAYER_ANIM.slideLoop, true);
      } else {
        this.play(PLAYER_ANIM.crouch, true);
      }
    } else if (!onGround) {
      if (this.doubleJumpedThisAir && this.body.velocity.y < 0) {
        this.play(PLAYER_ANIM.doubleJump, true);
      } else {
        this.play(this.body.velocity.y < 0 ? PLAYER_ANIM.jump : PLAYER_ANIM.fall, true);
      }
    } else if (rushing) {
      this.play(PLAYER_ANIM.energyRush, true);
    } else if (sprinting && vx > 40) {
      this.play(PLAYER_ANIM.sprint, true);
    } else if (vx > 18) {
      this.play(PLAYER_ANIM.run, true);
    } else {
      this.play(PLAYER_ANIM.idle, true);
    }

    // --- invulnerability / rush visual -----------------------------------
    if (rushing) {
      this.setTint(time % 160 < 80 ? 0xffe96b : 0x3be8ff);
      this.setAlpha(1);
    } else {
      this.clearTint();
      this.setAlpha(this.isInvulnerable(time) ? 0.45 + 0.25 * Math.sin(time / 55) : 1);
    }
  }

  /** A stomp bounce. Refills the air jump so chaining feels great. */
  bounce(strength = TUNING.stompBounce): void {
    this.body.setVelocityY(-strength);
    this.airJumps = 1;
    this.doubleJumpedThisAir = false;
    this.jumpCutDone = true;
  }

  /**
   * Double Jump: one extra air jump per jump cycle, reset only on landing.
   */
  protected tryAirJump(): boolean {
    if (this.airJumps <= 0) return false;
    this.airJumps -= 1;
    this.doubleJumpedThisAir = true;
    this.body.setVelocityY(-TUNING.jumpVelocity * 0.88);
    playSfx(this.scene, 'doubleJump');
    this.emitParticleTrail(0xff3df0, 7);
    return true;
  }

  springBounce(): void {
    this.body.setVelocityY(-TUNING.springVelocity);
    this.airJumps = 1;
    this.doubleJumpedThisAir = false;
    this.jumpCutDone = false;
  }

  /**
   * Take a hit. Returns false when still invulnerable or in Energy Rush.
   */
  hurt(fromX: number, time: number): boolean {
    if (this.dead || this.isInvulnerable(time) || this.isRushing(time)) return false;

    this.invulnUntil = time + TUNING.invulnMs;
    const away = this.x < fromX ? -1 : 1;
    this.body.setVelocity(away * TUNING.knockbackX, -TUNING.knockbackY);
    this.play(PLAYER_ANIM.hurt, true);
    playSfx(this.scene, 'hurt');

    this.setTint(0xff8a8a);
    this.scene.time.delayedCall(150, () => {
      if (this.active && !this.isRushing(this.scene.time.now)) this.clearTint();
    });
    return true;
  }

  /** Death animation. The scene decides when to restart. */
  kill(): void {
    if (this.dead) return;
    this.dead = true;
    input.cancelAutoSprint();
    this.body.checkCollision.none = true;
    this.body.setVelocity(0, -260);
    this.body.setAllowGravity(true);
    this.play(PLAYER_ANIM.death, true);
    playSfx(this.scene, 'hurt');
    this.setTint(0xff6b6b);
    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      y: this.y - 48,
      duration: 550,
      delay: 120,
    });
  }

  private emitParticleTrail(tint: number, count: number): void {
    if (!this.scene?.add) return;
    const emitter = this.scene.add.particles(this.x, this.body.bottom - 2, TEX.particle, {
      speed: { min: 25, max: 90 },
      angle: { min: 160, max: 380 },
      lifespan: 260,
      scale: { start: 0.8, end: 0 },
      alpha: { start: 0.9, end: 0 },
      tint,
      emitting: false,
    });
    emitter.setDepth(DEPTH.effects);
    emitter.explode(count);
    this.scene.time.delayedCall(320, () => emitter.destroy());
  }
}
