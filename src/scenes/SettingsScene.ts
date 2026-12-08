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
import { Button } from '@/ui/Button';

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
  private musicBarText!: Phaser.GameObjects.Text;
  private sfxBarText!: Phaser.GameObjects.Text;
  private muteText!: Phaser.GameObjects.Text;

  constructor() {
    super(SCENES.SETTINGS);
  }

  create(data: SettingsData): void {
    this.returnTo = data.returnTo ?? SCENES.TITLE;
    this.levelId = data.levelId;

    if (this.returnTo === SCENES.PAUSE) {
      this.add
        .rectangle(0, 0, GAME.WIDTH, GAME.HEIGHT, 0x050814, 0.92)
        .setOrigin(0)
        .setDepth(DEPTH.overlay);
    } else {
      createBackground(this, resolveTheme('cyber'), GAME.WIDTH);
    }

    const panel = this.add
      .rectangle(GAME.WIDTH / 2, GAME.HEIGHT / 2, 720, 440, 0x0b1024, 0.94)
      .setDepth(DEPTH.overlay + 1);
    panel.setStrokeStyle(2, 0x3be8ff, 0.7);

    this.add
      .text(GAME.WIDTH / 2, 76, 'SYSTEM SETTINGS', {
        fontFamily: GAME.FONT,
        fontSize: '32px',
        fontStyle: 'bold',
        color: '#3be8ff',
        stroke: '#090e1f',
        strokeThickness: 6,
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay + 2);

    // --- Audio Sliders ---------------------------------------------------
    this.addLabel(190, 140, 'MUSIC VOLUME');
    this.musicBarText = this.add
      .text(440, 140, '', { fontFamily: GAME.MONO, fontSize: '16px', color: '#ffe96b' })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay + 2);

    this.makeStepBtn(310, 140, '-', () => {
      setMusicVolume(getMusicVolume() - 0.1);
      this.refresh();
    });
    this.makeStepBtn(570, 140, '+', () => {
      setMusicVolume(getMusicVolume() + 0.1);
      this.refresh();
    });

    this.addLabel(190, 190, 'SFX VOLUME');
    this.sfxBarText = this.add
      .text(440, 190, '', { fontFamily: GAME.MONO, fontSize: '16px', color: '#3be8ff' })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay + 2);

    this.makeStepBtn(310, 190, '-', () => {
      setSfxVolume(getSfxVolume() - 0.1);
      playSfx(this, 'coin');
      this.refresh();
    });
    this.makeStepBtn(570, 190, '+', () => {
      setSfxVolume(getSfxVolume() + 0.1);
      playSfx(this, 'coin');
      this.refresh();
    });

    this.addLabel(190, 240, 'AUDIO MUTE');
    this.muteText = this.add
      .text(440, 240, '', {
        fontFamily: GAME.MONO,
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#ffffff',
        backgroundColor: '#1b294f',
        padding: { x: 16, y: 6 },
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay + 2)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => {
        toggleMute(this);
        this.refresh();
      });

    // --- Controls Cheat Sheet -------------------------------------------
    this.add
      .text(GAME.WIDTH / 2, 290, 'CONTROLS', {
        fontFamily: GAME.MONO,
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#ff3df0',
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay + 2);

    const controls = [
      'A / D or ← / → : Move       Z         : Auto Sprint (On/Off)',
      'SPACE / W / ↑  : Jump       2× SPACE  : Double Jump',
      'DOWN / S       : Cyber Slide / Duck',
      'E : Energy Rush (5s)    M : Mute    ESC / P : Pause',
    ];
    this.add
      .text(GAME.WIDTH / 2, 344, controls.join('\n'), {
        fontFamily: GAME.MONO,
        fontSize: '13px',
        color: '#dbe7ff',
        align: 'center',
        lineSpacing: 6,
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay + 2);

    const backBtn = new Button(this, GAME.WIDTH / 2, 442, 'BACK', {
      width: 200,
      height: 40,
      primary: true,
      onClick: () => this.goBack(),
    });
    backBtn.setDepth(DEPTH.overlay + 2);

    this.refresh();
    this.input.keyboard?.on('keydown-ESC', () => this.goBack());
  }

  private addLabel(x: number, y: number, text: string): void {
    this.add
      .text(x, y, text, { fontFamily: GAME.MONO, fontSize: '15px', color: '#dbe7ff' })
      .setOrigin(0, 0.5)
      .setDepth(DEPTH.overlay + 2);
  }

  private makeStepBtn(x: number, y: number, label: string, onClick: () => void): void {
    this.add
      .text(x, y, label, {
        fontFamily: GAME.MONO,
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#090e1f',
        backgroundColor: '#3be8ff',
        padding: { x: 10, y: 3 },
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay + 2)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', onClick);
  }

  private refresh(): void {
    const mBars = Math.round(getMusicVolume() * 10);
    const sBars = Math.round(getSfxVolume() * 10);
    this.musicBarText.setText(`${'█'.repeat(mBars)}${'░'.repeat(10 - mBars)} ${mBars * 10}%`);
    this.sfxBarText.setText(`${'█'.repeat(sBars)}${'░'.repeat(10 - sBars)} ${sBars * 10}%`);
    this.muteText
      .setText(isMuted() ? 'MUTED (CLICK TO UNMUTE)' : 'SOUND ON (CLICK TO MUTE)')
      .setColor(isMuted() ? '#ff8ba5' : '#7ef2d0');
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
