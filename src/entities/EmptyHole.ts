import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';

/**
 * A suspicious empty hole in the ground. No enemy spawns here —
 * creates uncertainty alongside Burrow Snakes.
 */
export class EmptyHole extends Phaser.GameObjects.Image {
  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y + 8, TEX.snakeHole);
    scene.add.existing(this);
    this.setDepth(DEPTH.hazards - 1);
  }
}
