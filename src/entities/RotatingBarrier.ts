import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';

/**
 * Rotating Mechanical Barrier: oscillates vertically between low-clearance
 * (requires Cyber Slide) and raised position with a readable sine pattern.
 */
export class RotatingBarrier extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.Body;

  private baseY: number;
  private phaseOffset: number;

  constructor(scene: GameScene, x: number, y: number, offsetMs = 0) {
    super(scene, x, y - 22, TEX.barrier);
    this.baseY = y - 22;
    this.phaseOffset = offsetMs;

    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(DEPTH.platforms);
    this.body.setAllowGravity(false);
    this.body.setImmovable(true);
    this.body.setSize(28, 28);
    this.body.setOffset(2, 2);
    this.setData('blocksStand', true);

    scene.groups.tunnels.add(this);
  }

  override preUpdate(time: number, delta: number): void {
    super.preUpdate(time, delta);
    const wave = Math.sin((time + this.phaseOffset) * 0.0022);
    this.y = this.baseY + wave * 10;
    this.angle = (time * 0.09) % 360;
    this.body.updateFromGameObject();
  }
}
