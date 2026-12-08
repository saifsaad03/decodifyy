import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { TEX } from '@/core/textures';
import { gameState } from '@/systems/GameState';
import type { GameScene } from '@/scenes/GameScene';

/**
 * Cyber Energy Booster collectible: grants 1 Energy Rush charge (E key).
 * Prevents duplicate collection after checkpoint/death via a unique level key.
 */
export class EnergyBooster extends Phaser.Physics.Arcade.Image {
  declare body: Phaser.Physics.Arcade.Body;

  readonly boosterKey: string;
  collected = false;

  constructor(scene: GameScene, x: number, y: number, key: string) {
    super(scene, x, y, TEX.booster);
    this.boosterKey = key;

    if (gameState.hasCollectedBooster(key)) {
      this.destroy();
      return;
    }

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setDepth(DEPTH.items);
    this.body.setAllowGravity(false);
    this.body.setImmovable(true);
    this.body.setSize(20, 22);
    this.body.setOffset(4, 3);

    scene.groups.boosters.add(this);

    scene.tweens.add({
      targets: this,
      y: y - 5,
      duration: 650,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  collect(): boolean {
    if (this.collected) return false;
    this.collected = true;
    this.body.enable = false;
    gameState.addBooster(this.boosterKey);
    this.scene.tweens.killTweensOf(this);
    this.scene.tweens.add({
      targets: this,
      y: this.y - 22,
      alpha: 0,
      scale: 1.8,
      duration: 240,
      onComplete: () => this.destroy(),
    });
    return true;
  }
}
