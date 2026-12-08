import Phaser from 'phaser';
import { DEPTH, GAME, SCENES } from '@/config/game';
import { bus } from '@/core/EventBus';
import { TEX } from '@/core/textures';
import { STORY_FOR_LEVEL } from '@/data/story';
import { getLevel, nextLevel } from '@/levels/worlds';
import { gameState } from '@/systems/GameState';
import { save } from '@/systems/SaveManager';
import type { RunResult } from '@/types';

/** End-of-level / game-over screen. */
export class ResultScene extends Phaser.Scene {
  private result!: RunResult;

  constructor() {
    super(SCENES.RESULT);
  }

  create(data: RunResult): void {
    this.result = data;
    const complete = data.outcome === 'complete';
    const level = getLevel(data.levelId);
    const next = nextLevel(data.levelId);
    const best = save.bestFor(data.levelId);

    const cx = GAME.WIDTH / 2;
    const accentColor = complete ? 0x34d399 : 0xf43f5e;
    const accentHex = complete ? '#34d399' : '#fb7185';
    const d = DEPTH.overlay;

    // Atmospheric backdrop
    const bgG = this.add.graphics().setDepth(DEPTH.background);
    bgG.fillStyle(complete ? 0x071522 : 0x13081c, 0.96);
    bgG.fillRect(0, 0, GAME.WIDTH, GAME.HEIGHT);
    bgG.fillStyle(complete ? 0x0b252e : 0x260c24, 0.45);
    bgG.fillCircle(cx, 220, 260);

    // Subtle floating neon particles
    this.add
      .particles(0, 0, TEX.particle, {
        x: { min: 0, max: GAME.WIDTH },
        y: { min: 0, max: GAME.HEIGHT },
        lifespan: 3400,
        speedY: { min: -20, max: -6 },
        scale: { start: 0.5, end: 0 },
        alpha: { start: 0.45, end: 0 },
        tint: complete ? [0x34d399, 0x38bdf8, 0xfde047] : [0xf43f5e, 0xe879f9, 0x818cf8],
        frequency: 220,
      })
      .setDepth(DEPTH.background + 1);

    // Main glassmorphic card
    const panelX = 200;
    const panelY = 44;
    const panelW = 560;
    const panelH = 434;
    const panelG = this.add.graphics().setDepth(d);
    panelG.fillStyle(0x091029, 0.94);
    panelG.fillRoundedRect(panelX, panelY, panelW, panelH, 18);
    panelG.lineStyle(2, accentColor, 0.8);
    panelG.strokeRoundedRect(panelX, panelY, panelW, panelH, 18);

    // Top icon emblem
    panelG.fillStyle(accentColor, 0.16);
    panelG.fillCircle(cx, 74, 20);
    if (complete) {
      panelG.fillStyle(0xfacc15, 1);
      panelG.fillRect(cx - 8, 78, 16, 4);
      panelG.fillTriangle(cx - 8, 78, cx - 8, 66, cx - 2, 78);
      panelG.fillTriangle(cx - 3, 78, cx, 63, cx + 3, 78);
      panelG.fillTriangle(cx + 2, 78, cx + 8, 66, cx + 8, 78);
    } else {
      panelG.lineStyle(2.5, 0xfb7185, 1);
      panelG.strokeCircle(cx, 74, 11);
      panelG.fillStyle(0xfb7185, 1);
      panelG.fillRect(cx - 1.5, 67, 3, 8);
      panelG.fillCircle(cx, 79, 1.8);
    }

    // Main Title
    const titleText = this.add
      .text(cx, 116, complete ? 'LEVEL COMPLETE' : 'GAME OVER', {
        fontFamily: GAME.FONT,
        fontSize: complete ? '40px' : '44px',
        fontStyle: 'bold',
        color: complete ? '#d1fae5' : '#ffe4e6',
        stroke: '#0b1220',
        strokeThickness: 8,
      })
      .setOrigin(0.5)
      .setShadow(0, 0, accentHex, 16)
      .setDepth(d + 1);

    this.tweens.add({
      targets: titleText,
      y: 113,
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Level Name Pill
    const levelLabel = level?.name ?? data.levelId;
    const pillW = Math.max(190, levelLabel.length * 11 + 48);
    panelG.fillStyle(0x111c45, 0.95);
    panelG.fillRoundedRect(cx - pillW / 2, 148, pillW, 28, 14);
    panelG.lineStyle(1, 0x38bdf8, 0.5);
    panelG.strokeRoundedRect(cx - pillW / 2, 148, pillW, 28, 14);

    this.add
      .text(cx, 162, levelLabel, {
        fontFamily: GAME.FONT,
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#e0f2fe',
      })
      .setOrigin(0.5)
      .setDepth(d + 1);

    // Stats Card
    const statsX = 248;
    const statsY = 192;
    const statsW = 464;
    const statsH = complete ? 140 : 112;

    panelG.fillStyle(0x0e183d, 0.88);
    panelG.fillRoundedRect(statsX, statsY, statsW, statsH, 12);
    panelG.lineStyle(1.5, 0x6366f1, 0.48);
    panelG.strokeRoundedRect(statsX, statsY, statsW, statsH, 12);

    this.drawStatRow(statsX + 24, statsY + 28, statsW - 48, 'Coins Collected', `${data.coins}`, 0xfacc15, '#fde047', d + 1);
    this.drawStatRow(statsX + 24, statsY + 62, statsW - 48, 'Score', `${data.score}`, 0x38bdf8, '#7dd3fc', d + 1);

    if (complete) {
      const extras = [
        `Lives: ${data.lives}`,
        ...(data.timeSec !== undefined ? [`Time: ${data.timeSec}s`] : []),
        ...(data.deaths !== undefined ? [`Deaths: ${data.deaths}`] : []),
      ];
      this.add
        .text(cx, statsY + 94, extras.join('   •   '), {
          fontFamily: GAME.MONO,
          fontSize: '13px',
          color: '#a7f3d0',
        })
        .setOrigin(0.5)
        .setDepth(d + 1);

      if (best) {
        this.add
          .text(cx, statsY + 120, `BEST: ${best.coins} coins  ·  ${best.score} pts`, {
            fontFamily: GAME.MONO,
            fontSize: '12px',
            color: '#93c5fd',
          })
          .setOrigin(0.5)
          .setDepth(d + 1);
      }
    } else {
      this.add
        .text(cx, statsY + 92, 'System link lost — reboot and try again', {
          fontFamily: GAME.MONO,
          fontSize: '11px',
          color: '#fda4af',
        })
        .setOrigin(0.5)
        .setDepth(d + 1);
    }

    // Action Buttons
    const btn1Y = 368;
    const btn2Y = 424;

    if (complete && data.levelId === '1-9') {
      this.createActionButton(cx, btn1Y, 'Watch Ending: The Final Rescue', true, complete, d + 1, () =>
        this.startFinale(),
      );
      this.createActionButton(cx, btn2Y, 'Level Select', false, complete, d + 1, () => this.toSelect());
    } else if (complete && next) {
      this.createActionButton(cx, btn1Y, `Next: ${next.name}`, true, complete, d + 1, () =>
        this.startNext(next.id),
      );
      this.createActionButton(cx, btn2Y, 'Retry This Level', false, complete, d + 1, () => this.retry());
    } else {
      this.createActionButton(
        cx,
        btn1Y,
        complete ? 'Back to Level Select' : 'Try Again',
        !complete,
        complete,
        d + 1,
        () => (complete ? this.toSelect() : this.retry()),
      );
      this.createActionButton(cx, btn2Y, 'Level Select', false, complete, d + 1, () => this.toSelect());
    }

    // Footer keyboard hints
    this.add
      .text(
        cx,
        GAME.HEIGHT - 26,
        complete && next
          ? 'ENTER  Next   •   R  Retry   •   ESC  Level Select'
          : 'ENTER / ESC  Level Select   •   R  Retry',
        { fontFamily: GAME.MONO, fontSize: '12px', color: '#94a3b8' },
      )
      .setOrigin(0.5)
      .setDepth(d + 1);

    this.input.keyboard?.on('keydown-ENTER', () => {
      if (complete && data.levelId === '1-9') this.startFinale();
      else if (complete && next) this.startNext(next.id);
      else this.toSelect();
    });
    this.input.keyboard?.on('keydown-ESC', () => this.toSelect());
    this.input.keyboard?.on('keydown-R', () => this.retry());
  }

  private drawStatRow(
    x: number,
    y: number,
    width: number,
    label: string,
    value: string,
    dotColor: number,
    valueHex: string,
    depth: number,
  ): void {
    const g = this.add.graphics().setDepth(depth);
    g.fillStyle(dotColor, 1);
    g.fillCircle(x + 6, y, 4.5);

    this.add
      .text(x + 20, y, label, {
        fontFamily: GAME.FONT,
        fontSize: '15px',
        color: '#dbeafe',
      })
      .setOrigin(0, 0.5)
      .setDepth(depth);

    this.add
      .text(x + width, y, value, {
        fontFamily: GAME.MONO,
        fontSize: '18px',
        fontStyle: 'bold',
        color: valueHex,
      })
      .setOrigin(1, 0.5)
      .setDepth(depth);
  }

  private createActionButton(
    x: number,
    y: number,
    label: string,
    primary: boolean,
    complete: boolean,
    depth: number,
    onClick: () => void,
  ): void {
    const w = 280;
    const h = primary ? 44 : 38;
    const container = this.add.container(x, y).setDepth(depth);
    const bg = this.add.graphics();

    const draw = (hover: boolean) => {
      bg.clear();
      if (primary) {
        if (complete) {
          bg.fillGradientStyle(
            hover ? 0x059669 : 0x047857,
            hover ? 0x06b6d4 : 0x0891b2,
            hover ? 0x047857 : 0x065f46,
            hover ? 0x0891b2 : 0x0e7490,
            1,
          );
          bg.fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
          bg.lineStyle(2, hover ? 0xffffff : 0x6ee7b7, 0.95);
        } else {
          bg.fillGradientStyle(
            hover ? 0x9333ea : 0x7e22ce,
            hover ? 0xd946ef : 0xa855f7,
            hover ? 0x7e22ce : 0x6b21a8,
            hover ? 0xc026d3 : 0x9333ea,
            1,
          );
          bg.fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
          bg.lineStyle(2, hover ? 0xffffff : 0xe9d5ff, 0.95);
        }
        bg.strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);
      } else {
        bg.fillStyle(hover ? 0x172859 : 0x0d1b45, 0.95);
        bg.fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
        bg.lineStyle(1.5, hover ? 0x38bdf8 : 0x3b82f6, hover ? 1 : 0.72);
        bg.strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);
      }
    };
    draw(false);

    const txt = this.add
      .text(0, 0, label, {
        fontFamily: GAME.FONT,
        fontSize: primary ? '16px' : '14px',
        fontStyle: 'bold',
        color: '#ffffff',
        letterSpacing: 1,
      })
      .setOrigin(0.5);

    container.add([bg, txt]);
    container.setSize(w, h);
    container.setInteractive({ useHandCursor: true });
    container.on('pointerover', () => {
      draw(true);
      container.setScale(1.03);
    });
    container.on('pointerout', () => {
      draw(false);
      container.setScale(1);
    });
    container.on('pointerdown', () => {
      container.setScale(0.98);
      onClick();
    });
  }

  private startFinale(): void {
    this.scene.start(SCENES.STORY, {
      storyId: 'after-1-9',
      nextScene: SCENES.CREDITS,
    });
  }

  private startNext(levelId: string): void {
    gameState.startLevel(levelId);
    const storyId = STORY_FOR_LEVEL[this.result.levelId];
    if (storyId) {
      this.scene.start(SCENES.STORY, {
        storyId,
        nextScene: SCENES.GAME,
        nextLevelId: levelId,
      });
    } else {
      this.scene.start(SCENES.GAME, { levelId });
    }
  }

  private retry(): void {
    gameState.startRun(this.result.levelId);
    this.scene.start(SCENES.GAME, { levelId: this.result.levelId });
  }

  private toSelect(): void {
    bus.emit('toast', { text: '' });
    gameState.reset();
    this.scene.start(SCENES.LEVEL_SELECT);
  }
}
