import Phaser from 'phaser';
import { DEPTH, GAME, SCENES } from '@/config/game';
import { resolveTheme } from '@/config/theme';
import { createBackground } from '@/core/background';
import {
  getMusicVolume,
  getSfxVolume,
  isMuted,
  playSfx,
  setMusicVolume,
  setSfxVolume,
  toggleMute,
} from '@/core/sfx';

interface SettingsData {
  returnTo?: string;
  levelId?: string;
}

/**
 * Cyberpunk Settings Screen: Music Volume, SFX Volume, Mute Toggle, and Controls.
 * Works both from TitleScene and as an overlay from PauseScene.
 */
export class SettingsScene extends Phaser.Scene {
  private returnTo: string = SCENES.TITLE;
  private levelId?: string;

  private musicBarG!: Phaser.GameObjects.Graphics;
  private sfxBarG!: Phaser.GameObjects.Graphics;
  private musicPctText!: Phaser.GameObjects.Text;
  private sfxPctText!: Phaser.GameObjects.Text;
  private muteBg!: Phaser.GameObjects.Graphics;
  private muteDot!: Phaser.GameObjects.Arc;
  private muteText!: Phaser.GameObjects.Text;

  private readonly barX = 404;
  private readonly barW = 216;
  private readonly barH = 14;

  constructor() {
    super(SCENES.SETTINGS);
  }

  create(data: SettingsData): void {
    this.returnTo = data.returnTo ?? SCENES.TITLE;
    this.levelId = data.levelId;

    const d = DEPTH.overlay;

    if (this.returnTo === SCENES.PAUSE) {
      this.add
        .rectangle(0, 0, GAME.WIDTH, GAME.HEIGHT, 0x050814, 0.9)
        .setOrigin(0)
        .setDepth(d);
    } else {
      createBackground(this, resolveTheme('cyber'), GAME.WIDTH);
    }

    const cx = GAME.WIDTH / 2;
    const panelX = 100;
    const panelY = 36;
    const panelW = 760;
    const panelH = 468;

    // Main glassmorphic panel
    const panelG = this.add.graphics().setDepth(d + 1);
    panelG.fillStyle(0x091029, 0.94);
    panelG.fillRoundedRect(panelX, panelY, panelW, panelH, 16);
    panelG.lineStyle(2, 0x38bdf8, 0.75);
    panelG.strokeRoundedRect(panelX, panelY, panelW, panelH, 16);

    // Subtle top accent divider
    panelG.lineStyle(1, 0x38bdf8, 0.25);
    panelG.lineBetween(panelX + 36, 102, panelX + panelW - 36, 102);

    // Header
    this.add
      .text(cx, 64, 'SYSTEM SETTINGS', {
        fontFamily: GAME.FONT,
        fontSize: '30px',
        fontStyle: 'bold',
        color: '#f8fafc',
        stroke: '#1e1b4b',
        strokeThickness: 6,
      })
      .setOrigin(0.5)
      .setShadow(0, 0, '#38bdf8', 12)
      .setDepth(d + 2);

    this.add
      .text(cx, 88, 'AUDIO & CONTROLS', {
        fontFamily: GAME.MONO,
        fontSize: '11px',
        color: '#93c5fd',
        letterSpacing: 3,
      })
      .setOrigin(0.5)
      .setDepth(d + 2);

    // --- Audio Sliders ---------------------------------------------------
    const labelX = 148;
    const minusX = 372;
    const plusX = 652;
    const pctX = 716;

    // Music Volume row (y = 132)
    this.addLabel(labelX, 132, 'MUSIC VOLUME', d + 2);
    this.musicBarG = this.add.graphics().setDepth(d + 2);
    this.makeBarHitbox(this.barX, 132, (ratio) => {
      setMusicVolume(Math.round(ratio * 10) / 10);
      this.refresh();
    }, d + 3);
    this.musicPctText = this.add
      .text(pctX, 132, '0%', {
        fontFamily: GAME.MONO,
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#fde047',
      })
      .setOrigin(0.5)
      .setDepth(d + 2);
    this.makeStepBtn(minusX, 132, '−', d + 2, () => {
      setMusicVolume(getMusicVolume() - 0.1);
      this.refresh();
    });
    this.makeStepBtn(plusX, 132, '+', d + 2, () => {
      setMusicVolume(getMusicVolume() + 0.1);
      this.refresh();
    });

    // SFX Volume row (y = 178)
    this.addLabel(labelX, 178, 'SFX VOLUME', d + 2);
    this.sfxBarG = this.add.graphics().setDepth(d + 2);
    this.makeBarHitbox(this.barX, 178, (ratio) => {
      setSfxVolume(Math.round(ratio * 10) / 10);
      playSfx(this, 'coin');
      this.refresh();
    }, d + 3);
    this.sfxPctText = this.add
      .text(pctX, 178, '0%', {
        fontFamily: GAME.MONO,
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#38bdf8',
      })
      .setOrigin(0.5)
      .setDepth(d + 2);
    this.makeStepBtn(minusX, 178, '−', d + 2, () => {
      setSfxVolume(getSfxVolume() - 0.1);
      playSfx(this, 'coin');
      this.refresh();
    });
    this.makeStepBtn(plusX, 178, '+', d + 2, () => {
      setSfxVolume(getSfxVolume() + 0.1);
      playSfx(this, 'coin');
      this.refresh();
    });

    // Audio Mute row (y = 224)
    this.addLabel(labelX, 224, 'AUDIO MUTE', d + 2);
    this.createMuteToggle(512, 224, d + 2);

    // --- Controls Card ---------------------------------------------------
    const cardX = 140;
    const cardY = 262;
    const cardW = 680;
    const cardH = 158;

    const cardG = this.add.graphics().setDepth(d + 1);
    cardG.fillStyle(0x0e193d, 0.85);
    cardG.fillRoundedRect(cardX, cardY, cardW, cardH, 12);
    cardG.lineStyle(1.5, 0x6366f1, 0.55);
    cardG.strokeRoundedRect(cardX, cardY, cardW, cardH, 12);

    this.add
      .text(cx, cardY + 18, 'CONTROLS', {
        fontFamily: GAME.MONO,
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#e879f9',
        letterSpacing: 3,
      })
      .setOrigin(0.5)
      .setDepth(d + 2);

    const leftControls: Array<[string, string]> = [
      ['A / D  or  ← / →', 'Move'],
      ['SPACE / W / ↑', 'Jump'],
      ['DOWN / S', 'Cyber Slide / Duck'],
      ['E', 'Energy Rush (5s)'],
    ];
    const rightControls: Array<[string, string]> = [
      ['Z', 'Auto Sprint (On/Off)'],
      ['2× SPACE', 'Double Jump'],
      ['M', 'Mute / Unmute'],
      ['ESC / P', 'Pause Game'],
    ];

    leftControls.forEach(([key, action], idx) => {
      this.drawControlRow(164, cardY + 46 + idx * 28, key, action, d + 2);
    });
    rightControls.forEach(([key, action], idx) => {
      this.drawControlRow(502, cardY + 46 + idx * 28, key, action, d + 2);
    });

    // --- Back Button -----------------------------------------------------
    this.createBackButton(cx, 460, d + 2);

    this.refresh();
    this.input.keyboard?.on('keydown-ESC', () => this.goBack());
  }

  private addLabel(x: number, y: number, text: string, depth: number): void {
    this.add
      .text(x, y, text, {
        fontFamily: GAME.MONO,
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#dbeafe',
      })
      .setOrigin(0, 0.5)
      .setDepth(depth);
  }

  private makeStepBtn(
    x: number,
    y: number,
    label: string,
    depth: number,
    onClick: () => void,
  ): void {
    const w = 34;
    const h = 28;
    const container = this.add.container(x, y).setDepth(depth);
    const bg = this.add.graphics();
    const draw = (hover: boolean) => {
      bg.clear();
      bg.fillStyle(hover ? 0x67e8f9 : 0x22d3ee, 1);
      bg.fillRoundedRect(-w / 2, -h / 2, w, h, 7);
    };
    draw(false);

    const txt = this.add
      .text(0, -1, label, {
        fontFamily: GAME.MONO,
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#081028',
      })
      .setOrigin(0.5);

    container.add([bg, txt]);
    container.setSize(w, h);
    container.setInteractive({ useHandCursor: true });
    container.on('pointerover', () => {
      draw(true);
      container.setScale(1.06);
    });
    container.on('pointerout', () => {
      draw(false);
      container.setScale(1);
    });
    container.on('pointerdown', () => {
      container.setScale(0.95);
      onClick();
    });
  }

  private makeBarHitbox(
    x: number,
    y: number,
    onPick: (ratio: number) => void,
    depth: number,
  ): void {
    const hit = this.add
      .rectangle(x + this.barW / 2, y, this.barW, 26, 0x000000, 0)
      .setDepth(depth)
      .setInteractive({ useHandCursor: true });
    hit.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      const ratio = Phaser.Math.Clamp((pointer.x - x) / this.barW, 0, 1);
      onPick(ratio);
    });
  }

  private drawVolumeBar(
    g: Phaser.GameObjects.Graphics,
    y: number,
    bars: number,
    fillColor: number,
  ): void {
    g.clear();
    // Track background
    g.fillStyle(0x13204a, 1);
    g.fillRoundedRect(this.barX, y - this.barH / 2, this.barW, this.barH, 7);
    g.lineStyle(1, 0x38bdf8, 0.35);
    g.strokeRoundedRect(this.barX, y - this.barH / 2, this.barW, this.barH, 7);

    // 10 crisp segments
    const gap = 3;
    const innerPad = 3;
    const segW = (this.barW - innerPad * 2 - gap * 9) / 10;
    const segH = this.barH - 4;
    for (let i = 0; i < 10; i++) {
      const sx = this.barX + innerPad + i * (segW + gap);
      const sy = y - segH / 2;
      g.fillStyle(i < bars ? fillColor : 0x1e2e63, i < bars ? 1 : 0.7);
      g.fillRoundedRect(sx, sy, segW, segH, 2);
    }
  }

  private createMuteToggle(x: number, y: number, depth: number): void {
    const w = 314;
    const h = 32;
    const container = this.add.container(x, y).setDepth(depth);
    this.muteBg = this.add.graphics();
    this.muteDot = this.add.circle(-w / 2 + 20, 0, 5, 0x4ade80);
    this.muteText = this.add
      .text(8, 0, '', {
        fontFamily: GAME.MONO,
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#7ef2d0',
      })
      .setOrigin(0.5);

    container.add([this.muteBg, this.muteDot, this.muteText]);
    container.setSize(w, h);
    container.setInteractive({ useHandCursor: true });

    const redrawMuteBg = (hover: boolean) => {
      const muted = isMuted();
      this.muteBg.clear();
      this.muteBg.fillStyle(hover ? 0x1b2b60 : 0x131f47, 0.96);
      this.muteBg.fillRoundedRect(-w / 2, -h / 2, w, h, 16);
      this.muteBg.lineStyle(
        1.5,
        muted ? 0xfb7185 : 0x38bdf8,
        hover ? 1 : 0.72,
      );
      this.muteBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 16);
    };

    container.on('pointerover', () => {
      redrawMuteBg(true);
      container.setScale(1.02);
    });
    container.on('pointerout', () => {
      redrawMuteBg(false);
      container.setScale(1);
    });
    container.on('pointerdown', () => {
      toggleMute(this);
      this.refresh();
      redrawMuteBg(true);
    });
  }

  private drawControlRow(
    x: number,
    y: number,
    key: string,
    action: string,
    depth: number,
  ): void {
    const keyText = this.add
      .text(x + 6, y, key, {
        fontFamily: GAME.MONO,
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#38bdf8',
      })
      .setOrigin(0, 0.5)
      .setDepth(depth + 1);

    const badgeW = Math.max(30, keyText.width + 14);
    const badgeG = this.add.graphics().setDepth(depth);
    badgeG.fillStyle(0x172554, 1);
    badgeG.fillRoundedRect(x, y - 10, badgeW, 20, 5);
    badgeG.lineStyle(1, 0x38bdf8, 0.55);
    badgeG.strokeRoundedRect(x, y - 10, badgeW, 20, 5);

    this.add
      .text(x + badgeW + 10, y, action, {
        fontFamily: GAME.FONT,
        fontSize: '13px',
        color: '#e2e8f0',
      })
      .setOrigin(0, 0.5)
      .setDepth(depth);
  }

  private createBackButton(x: number, y: number, depth: number): void {
    const w = 210;
    const h = 42;
    const container = this.add.container(x, y).setDepth(depth);
    const bg = this.add.graphics();
    const draw = (hover: boolean) => {
      bg.clear();
      bg.fillGradientStyle(
        hover ? 0x9333ea : 0x7e22ce,
        hover ? 0xd946ef : 0xa855f7,
        hover ? 0x7e22ce : 0x6b21a8,
        hover ? 0xc026d3 : 0x9333ea,
        1,
      );
      bg.fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
      bg.lineStyle(2, hover ? 0xffffff : 0xe9d5ff, 0.92);
      bg.strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);
    };
    draw(false);

    const txt = this.add
      .text(0, 0, 'BACK', {
        fontFamily: GAME.FONT,
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#ffffff',
        letterSpacing: 2,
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
    container.on('pointerdown', () => this.goBack());
  }

  private refresh(): void {
    const mBars = Math.round(getMusicVolume() * 10);
    const sBars = Math.round(getSfxVolume() * 10);

    this.drawVolumeBar(this.musicBarG, 132, mBars, 0xfacc15);
    this.drawVolumeBar(this.sfxBarG, 178, sBars, 0x38bdf8);

    this.musicPctText.setText(`${mBars * 10}%`);
    this.sfxPctText.setText(`${sBars * 10}%`);

    const muted = isMuted();
    this.muteBg.clear();
    this.muteBg.fillStyle(0x131f47, 0.96);
    this.muteBg.fillRoundedRect(-157, -16, 314, 32, 16);
    this.muteBg.lineStyle(1.5, muted ? 0xfb7185 : 0x38bdf8, 0.72);
    this.muteBg.strokeRoundedRect(-157, -16, 314, 32, 16);

    this.muteDot.setFillStyle(muted ? 0xfb7185 : 0x4ade80);
    this.muteText
      .setText(muted ? 'MUTED  •  CLICK TO UNMUTE' : 'SOUND ON  •  CLICK TO MUTE')
      .setColor(muted ? '#fda4af' : '#7ef2d0');
  }

  private goBack(): void {
    if (this.returnTo === SCENES.PAUSE) {
      this.scene.stop();
      this.scene.launch(SCENES.PAUSE, { levelId: this.levelId });
      return;
    }
    this.scene.start(SCENES.TITLE);
  }
}
