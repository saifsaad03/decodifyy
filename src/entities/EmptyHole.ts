import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';

const FUNNY_PROPS = ['👀', '🧦', '🐛'];

/**
 * A suspicious empty hole in the ground. Harmless & funny: occasionally
 * peeks blinking eyes, a tiny worm, or a lost sock so players learn to read holes.
 */
export class EmptyHole extends Phaser.GameObjects.Image {
  private peekText: Phaser.GameObjects.Text;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y + 8, TEX.snakeHole);
    scene.add.existing(this);
    this.setDepth(DEPTH.hazards - 1);

    const icon = FUNNY_PROPS[Math.abs(Math.round(x)) % FUNNY_PROPS.length];
    this.peekText = scene.add
      .text(x, y + 2, icon, {
        fontFamily: GAME.FONT,
        fontSize: '12px',
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.hazards)
      .setAlpha(0);

    const timer = scene.time.addEvent({
      delay: 2600 + (Math.abs(Math.round(x)) % 900),
      loop: true,
      callback: () => {
        if (!this.active) return;
        scene.tweens.add({
          targets: this.peekText,
          alpha: { from: 0, to: 1 },
          y: y - 4,
          duration: 380,
          hold: 600,
          yoyo: true,
        });
      },
    });

    this.once('destroy', () => {
      timer.remove(false);
      this.peekText.destroy();
    });
  }
}
