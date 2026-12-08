import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';

/**
 * Purely decorative / funny cyberpunk props (sleeping robot cat, wobbling neon sign).
 */
export class CyberProp extends Phaser.GameObjects.Image {
  constructor(scene: GameScene, x: number, y: number, kind: 'cat' | 'sign') {
    super(scene, x, y + (kind === 'cat' ? 4 : -4), kind === 'cat' ? TEX.propCat : TEX.propSign);
    scene.add.existing(this);
    this.setDepth(DEPTH.tiles + 1);

    if (kind === 'cat') {
      scene.tweens.add({
        targets: this,
        scaleY: 0.92,
        duration: 1100,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    } else {
      scene.tweens.add({
        targets: this,
        angle: { from: -5, to: 5 },
        duration: 1300,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }
  }
}
