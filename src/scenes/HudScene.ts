import Phaser from 'phaser';
import { DEPTH, GAME, SCENES } from '@/config/game';
import { bus } from '@/core/EventBus';
import { isMuted, toggleMute } from '@/core/sfx';
import { TEX } from '@/core/textures';
import { getLevel } from '@/levels/worlds';
import { currentSeasonState, type SeasonState } from '@/systems/EnvironmentSystem';
import { gameState } from '@/systems/GameState';
import { TouchControls } from '@/ui/TouchControls';

/**
 * Cyberpunk HUD running as a parallel scene above GameScene.
 * Three clean glassmorphic panels (Stats | Level & Rush | Status & Controls).
 */
export class HudScene extends Phaser.Scene {
  private coinsText!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private livesText!: Phaser.GameObjects.Text;
  private boosterText!: Phaser.GameObjects.Text;
  private rushText!: Phaser.GameObjects.Text;
  private rushBarBg!: Phaser.GameObjects.Rectangle;
  private rushBarFill!: Phaser.GameObjects.Rectangle;
  private rushEdgeGlow!: Phaser.GameObjects.Rectangle;
  private sprintText!: Phaser.GameObjects.Text;
  private comboText!: Phaser.GameObjects.Text;
  private checkpointText!: Phaser.GameObjects.Text;
  private envText!: Phaser.GameObjects.Text;
  private muteText!: Phaser.GameObjects.Text;
  private toast!: Phaser.GameObjects.Text;
  private touch?: TouchControls;
  private unsubscribers: Array<() => void> = [];
  private levelId = '';

  constructor() {
    super(SCENES.HUD);
  }

  create(data: { levelId?: string }): void {
    this.levelId = data.levelId ?? gameState.currentLevelId;
    const level = getLevel(this.levelId);

    // --- Left Panel: Coins, Score, Boosters ------------------------------
    this.makePanel(166, 29, 308, 42, 0x3be8ff);

    this.add.image(30, 29, TEX.coin).setScrollFactor(0).setDepth(DEPTH.hud);
    this.coinsText = this.add
      .text(46, 29, '', {
        fontFamily: GAME.FONT,
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#ffe9a8',
      })
      .setOrigin(0, 0.5)
      .setDepth(DEPTH.hud);

    this.scoreText = this.add
      .text(98, 29, '', {
        fontFamily: GAME.MONO,
        fontSize: '13px',
        color: '#dbe7ff',
      })
      .setOrigin(0, 0.5)
      .setDepth(DEPTH.hud);

    this.add.image(226, 29, TEX.booster).setScale(0.75).setScrollFactor(0).setDepth(DEPTH.hud);
    this.boosterText = this.add
      .text(242, 29, '', {
        fontFamily: GAME.MONO,
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#3be8ff',
      })
      .setOrigin(0, 0.5)
      .setDepth(DEPTH.hud);

    // --- Center Panel: Level Name, Sprint, Rush Timer Bar ----------------
    this.makePanel(GAME.WIDTH / 2, 29, 286, 42, 0xff3df0);

    this.add
      .text(GAME.WIDTH / 2, 18, `${level?.id ?? ''} · ${level?.name ?? ''}`, {
        fontFamily: GAME.FONT,
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(DEPTH.hud);

    this.sprintText = this.add
      .text(GAME.WIDTH / 2, 37, '', {
        fontFamily: GAME.MONO,
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#ff3df0',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(DEPTH.hud);

    this.comboText = this.add
      .text(28, 66, '', {
        fontFamily: GAME.MONO,
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#ffe96b',
        stroke: '#090e1f',
        strokeThickness: 4,
      })
      .setOrigin(0, 0.5)
      .setDepth(DEPTH.hud);

    this.rushBarBg = this.add
      .rectangle(GAME.WIDTH / 2 - 60, 38, 120, 6, 0x1a2442, 1)
      .setOrigin(0, 0.5)
      .setDepth(DEPTH.hud)
      .setVisible(false);

    this.rushBarFill = this.add
      .rectangle(GAME.WIDTH / 2 - 60, 38, 120, 6, 0xffe96b, 1)
      .setOrigin(0, 0.5)
      .setDepth(DEPTH.hud)
      .setVisible(false);

    this.rushText = this.add
      .text(GAME.WIDTH / 2 + 66, 38, '', {
        fontFamily: GAME.MONO,
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#ffe96b',
      })
      .setOrigin(0, 0.5)
      .setDepth(DEPTH.hud);

    // --- Right Panel: Checkpoint, Lives, Mute, Pause ---------------------
    this.makePanel(GAME.WIDTH - 166, 29, 308, 42, 0x3be8ff);

    this.checkpointText = this.add
      .text(GAME.WIDTH - 304, 29, '', {
        fontFamily: GAME.MONO,
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#7ef2d0',
      })
      .setOrigin(0, 0.5)
      .setDepth(DEPTH.hud);

    this.envText = this.add
      .text(GAME.WIDTH - 246, 29, '', {
        fontFamily: GAME.MONO,
        fontSize: '11px',
        color: '#dbe7ff',
      })
      .setOrigin(0, 0.5)
      .setDepth(DEPTH.hud);

    this.livesText = this.add
      .text(GAME.WIDTH - 122, 29, '', {
        fontFamily: GAME.FONT,
        fontSize: '20px',
        color: '#ff3df0',
      })
      .setOrigin(1, 0.5)
      .setDepth(DEPTH.hud);

    this.muteText = this.add
      .text(GAME.WIDTH - 78, 29, '', {
        fontFamily: GAME.MONO,
        fontSize: '12px',
        color: '#9fb4cc',
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.hud)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => {
        toggleMute(this);
        this.refreshStats();
    this.setEnvLabel(currentSeasonState());
      });

    this.add
      .text(GAME.WIDTH - 30, 29, '❚❚', {
        fontFamily: GAME.MONO,
        fontSize: '16px',
        color: '#3be8ff',
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.hud)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => this.pauseGame());

    // Energy Rush screen-edge glow
    this.rushEdgeGlow = this.add
      .rectangle(GAME.WIDTH / 2, GAME.HEIGHT / 2, GAME.WIDTH - 6, GAME.HEIGHT - 6, 0x000000, 0)
      .setScrollFactor(0)
      .setDepth(DEPTH.hud - 2)
      .setStrokeStyle(5, 0xffe96b, 0.75)
      .setVisible(false);

    // Short Level Intro Title Card
    const intro = this.add
      .text(GAME.WIDTH / 2, 130, `LEVEL ${level?.id ?? ''} · ${(level?.name ?? '').toUpperCase()}`, {
        fontFamily: GAME.FONT,
        fontSize: '26px',
        fontStyle: 'bold',
        color: '#3be8ff',
        stroke: '#090e1f',
        strokeThickness: 6,
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.hud)
      .setAlpha(0);
    this.tweens.add({
      targets: intro,
      alpha: 1,
      y: 118,
      duration: 240,
      hold: 1100,
      yoyo: true,
      onComplete: () => intro.destroy(),
    });

    // --- Top 50%-Transparent Toast Banner --------------------------------
    this.toast = this.add
      .text(GAME.WIDTH / 2, 82, '', {
        fontFamily: GAME.FONT,
        fontSize: '14px',
        color: '#ffffff',
        backgroundColor: '#090e1f80',
        padding: { x: 14, y: 7 },
        align: 'center',
        wordWrap: { width: 620 },
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.hud)
      .setAlpha(0);

    this.refreshStats();
    this.setEnvLabel(currentSeasonState());

    this.unsubscribers.push(
      bus.on('coins:changed', () => this.refreshStats()),
      bus.on('score:changed', () => this.refreshStats()),
      bus.on('lives:changed', () => this.refreshStats()),
      bus.on('boosters:changed', () => this.refreshStats()),
      bus.on('checkpoint:activated', () => this.refreshStats()),
      bus.on('mute:changed', () => this.refreshStats()),
      bus.on('env:changed', ({ state }) => this.setEnvLabel(state)),
      bus.on('combo:changed', ({ combo }) => {
        this.comboText.setText(combo >= 2 ? `🔥 ${combo}x COMBO` : '');
      }),
      bus.on('magnet:changed', ({ active, remainingMs }) => {
        if (active && !this.rushBarBg.visible) {
          this.sprintText.setText(`🧲 MAGNET ${(remainingMs / 1000).toFixed(1)}s`);
        }
      }),
      bus.on('sprint:changed', ({ active }) => {
        this.sprintText.setText(active ? '⚡ AUTO SPRINT' : '');
      }),
      bus.on('rush:changed', ({ active, remainingMs, totalMs }) => {
        this.rushBarBg.setVisible(active);
        this.rushBarFill.setVisible(active);
        this.rushEdgeGlow.setVisible(active);
        if (active) {
          const pct = Math.max(0, Math.min(1, remainingMs / Math.max(1, totalMs)));
          this.rushBarFill.setSize(120 * pct, 6);
          this.rushText.setText(`${(remainingMs / 1000).toFixed(1)}s`);
          this.sprintText.setVisible(false);
        } else {
          this.rushText.setText('');
          this.sprintText.setVisible(true);
        }
      }),
      bus.on('toast', ({ text }) => this.showToast(text)),
    );

    if (level?.hint) {
      this.time.delayedCall(400, () => this.showToast(level.hint ?? ''));
    }

    if (typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches) {
      this.touch = new TouchControls(this);
    }

    this.events.once('shutdown', () => {
      this.unsubscribers.forEach((off) => off());
      this.unsubscribers = [];
      this.touch?.destroy();
      this.touch = undefined;
    });
  }

  private makePanel(x: number, y: number, w: number, h: number, border: number): void {
    const rect = this.add
      .rectangle(x, y, w, h, 0x090f24, 0.8)
      .setScrollFactor(0)
      .setDepth(DEPTH.hud - 1);
    rect.setStrokeStyle(1.5, border, 0.55);
  }

  private setEnvLabel(state: SeasonState): void {
    const tag =
      state === 'day'
        ? '☀ DAY'
        : state === 'night'
          ? '☾ NIGHT'
          : state === 'summer'
            ? '✦ SUMMER'
            : '❄ WINTER';
    this.envText.setText(tag);
  }

  private refreshStats(): void {
    this.coinsText.setText(`${gameState.coins}`);
    this.scoreText.setText(`SCR ${gameState.score}`);
    this.boosterText.setText(`x${gameState.boosters} [E]`);
    const filled = '♥'.repeat(gameState.lives);
    const empty = '♡'.repeat(Math.max(0, 3 - gameState.lives));
    this.livesText.setText(filled + empty);
    const hasCp = gameState.checkpoint?.levelId === this.levelId;
    this.checkpointText.setText(hasCp ? 'CP ✓' : 'CP --');
    this.muteText.setText(isMuted() ? 'M:OFF' : 'M:ON');
  }

  private showToast(text: string): void {
    if (!text) return;
    this.tweens.killTweensOf(this.toast);
    this.toast.setText(text).setAlpha(0);
    this.tweens.add({
      targets: this.toast,
      alpha: 0.5,
      duration: 180,
      hold: 2600,
      yoyo: true,
    });
  }

  private pauseGame(): void {
    if (this.scene.isPaused(SCENES.GAME)) return;
    this.scene.pause(SCENES.GAME);
    this.scene.launch(SCENES.PAUSE, { levelId: this.levelId });
  }
}
