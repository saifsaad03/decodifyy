import { TEX } from '@/core/textures';
import { Enemy } from '@/entities/Enemy';
import type { GameScene } from '@/scenes/GameScene';

/**
 * Hovering security drone: ignores gravity, bobs in a sine wave, and
 * patrols horizontally between walls or its patrol range.
 */
export class CyberDrone extends Enemy {
  private dir = -1;
  private startX: number;
  private baseY: number;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, TEX.drone, 0);
    this.startX = x;
    this.baseY = y;
    this.points = 180;
    this.speed = 75;

    this.body.setAllowGravity(false);
    this.body.setSize(22, 18);
    this.body.setOffset(5, 8);
    scene.groups.enemies.add(this);
  }

  protected tick(time: number): void {
    if (this.body.blocked.left || this.x < this.startX - 110) this.dir = 1;
    if (this.body.blocked.right || this.x > this.startX + 110) this.dir = -1;

    this.setVelocityX(this.dir * this.speed);
    this.y = this.baseY + Math.sin(time * 0.005) * 14;
    this.setFlipX(this.dir > 0);
  }
}
