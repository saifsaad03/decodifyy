import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';

/**
 * Neon Security Laser Gate: cycles between OFF, WARNING, and ACTIVE.
 * Placed at standing-head height so players can slide underneath or time it.
 */
export class LaserGate extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.Body;

  private activeBeam = true;
  private cycleOffset: number;

  constructor(scene: GameScene, x: number, y: number, offsetMs = 0) {
    super(scene, x, y - 4, TEX.laserGate);
    this.cycleOffset = offsetMs;

    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(DEPTH.hazards);
    this.body.setAllowGravity(false);
    this.body.setImmovable(true);
    this.body.setSize(28, 12);
    this.body.setOffset(2, 10);

    scene.groups.lasers.add(this);
  }

  get isDangerous(): boolean {
    return this.activeBeam;
  }

  override preUpdate(time: number, delta: number): void {
    super.preUpdate(time, delta);
    // 3.4s cycle: 0..1500ms ACTIVE, 1500..2800ms OFF, 2800..3400ms WARNING
    const t = (time + this.cycleOffset) % 3400;
    if (t < 1500) {
      this.activeBeam = true;
      this.setAlpha(1);
      this.clearTint();
    } else if (t < 2800) {
      this.activeBeam = false;
      this.setAlpha(0.18);
      this.setTint(0x64748b);
    } else {
      this.activeBeam = false;
      this.setAlpha(t % 140 < 70 ? 0.75 : 0.35);
      this.setTint(0xffe96b);
    }
  }
}
