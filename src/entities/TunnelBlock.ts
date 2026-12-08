import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';

/**
 * Broken Digital Tunnel overhang: positioned slightly low so a standing player
 * (24px tall) is blocked, while a Cyber-Sliding player (13px tall) passes under.
 */
export class TunnelBlock extends Phaser.Physics.Arcade.Image {
  declare body: Phaser.Physics.Arcade.Body;

  constructor(scene: GameScene, x: number, y: number) {
    // Positioned at y - 18 so bottom is 18px above floor: blocks standing (24px),
    // lets sliding player (13px) pass cleanly underneath.
    super(scene, x, y - 18, TEX.tunnelBlock);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setDepth(DEPTH.tiles + 2);
    this.setData('blocksStand', true);
    this.body.setAllowGravity(false);
    this.body.setImmovable(true);
    this.body.setSize(32, 32);
    scene.groups.tunnels.add(this);
  }
}
