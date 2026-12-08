import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { playSfx } from '@/core/sfx';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';

/**
 * Neon Speed Boost Pad (`pad.boost`): launches the player forward in a turbo dash!
 */
export class BoostPad extends Phaser.Physics.Arcade.Image {
  declare body: Phaser.Physics.Arcade.StaticBody;

  private nextTriggerAt = 0;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y + 8, TEX.boostPad);
    scene.add.existing(this);
    scene.physics.add.existing(this, true);

    this.setDepth(DEPTH.hazards - 1);
    this.body.setSize(28, 12);
    this.body.setOffset(2, 4);
    scene.groups.boostPads.add(this);
  }

  trigger(time: number): boolean {
    if (time < this.nextTriggerAt) return false;
    this.nextTriggerAt = time + 450;
    playSfx(this.scene, 'sprint');
    return true;
  }
}
