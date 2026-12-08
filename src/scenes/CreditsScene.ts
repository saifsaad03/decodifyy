import Phaser from 'phaser';
import { DEPTH, GAME, SCENES } from '@/config/game';
import { resolveTheme } from '@/config/theme';
import { createBackground } from '@/core/background';
import { Button } from '@/ui/Button';

/**
 * Cyberpunk Credits & Lore Screen.
 */
export class CreditsScene extends Phaser.Scene {
  constructor() {
    super(SCENES.CREDITS);
  }

  create(): void {
    createBackground(this, resolveTheme('cyber'), GAME.WIDTH);

    const panel = this.add
      .rectangle(GAME.WIDTH / 2, GAME.HEIGHT / 2, 680, 400, 0x0b1024, 0.92)
      .setDepth(DEPTH.overlay);
    panel.setStrokeStyle(2, 0xff3df0, 0.75);

    this.add
      .text(GAME.WIDTH / 2, 118, 'DECODIFY 2.0', {
        fontFamily: GAME.FONT,
        fontSize: '36px',
        fontStyle: 'bold',
        color: '#3be8ff',
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay + 1);

    const lines = [
      'A Crazy Cyberpunk Mystery Platformer',
      '',
      'Built on Phaser 3 + TypeScript for Decode December',
      '',
      'Features:',
      '• Cyber Slide & Headroom-Safe Hitbox Physics',
      '• Z / Double-Tap Auto Sprint & Double Jump',
      '• Burrow Snake Ambushes, Laser Gates & Rotating Barriers',
      '• Friendly Bird Companion Sky Bonus & Energy Rush (5s)',
      '• Dynamic Day/Night & Season Transitions + 9 Handcrafted Levels',
    ];

    this.add
      .text(GAME.WIDTH / 2, 266, lines.join('\n'), {
        fontFamily: GAME.MONO,
        fontSize: '13px',
        color: '#dbe7ff',
        align: 'center',
        lineSpacing: 6,
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay + 1);

    const back = new Button(this, GAME.WIDTH / 2, 424, 'BACK TO TITLE', {
      width: 220,
      height: 42,
      primary: true,
      onClick: () => this.scene.start(SCENES.TITLE),
    });
    back.setDepth(DEPTH.overlay + 1);

    this.input.keyboard?.on('keydown-ESC', () => this.scene.start(SCENES.TITLE));
    this.input.keyboard?.on('keydown-ENTER', () => this.scene.start(SCENES.TITLE));
  }
}
