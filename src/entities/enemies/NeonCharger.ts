import { TEX } from '@/core/textures';
import { Enemy } from '@/entities/Enemy';
import type { GameScene } from '@/scenes/GameScene';

/**
 * Cyber bull-bot: patrols calmly, then spots the player on the same height
 * and charges forward! Stompable for 200 points.
 */
export class NeonCharger extends Enemy {
  private dir = -1;
  private gameScene: GameScene;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, TEX.charger, 0);
    this.gameScene = scene;
    this.points = 200;
    this.speed = 55;

    this.body.setSize(24, 22);
    this.body.setOffset(4, 9);
    scene.groups.enemies.add(this);
  }

  protected tick(): void {
    if (this.body.blocked.left) this.dir = 1;
    if (this.body.blocked.right) this.dir = -1;

    const player = this.gameScene.player;
    let charging = false;
    if (player && !player.dead) {
      const dx = player.x - this.x;
      const dy = Math.abs(player.y - this.y);
      if (Math.abs(dx) < 190 && dy < 36) {
        this.dir = dx < 0 ? -1 : 1;
        charging = true;
      }
    }

    // Don't walk off ledges when patrolling calmly
    if (!charging && this.body.blocked.down) {
      const aheadX = this.x + this.dir * 16;
      const belowY = this.body.bottom + 6;
      if (!this.gameScene.level.isSolidAt(aheadX, belowY)) {
        this.dir *= -1;
      }
    }

    this.setTint(charging ? 0xffe96b : 0xffffff);
    this.setVelocityX(this.dir * (charging ? 175 : this.speed));
    this.setFlipX(this.dir > 0);
  }
}
