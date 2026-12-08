import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { playSfx } from '@/core/sfx';
import { TEX } from '@/core/textures';
import { Enemy } from '@/entities/Enemy';
import type { GameScene } from '@/scenes/GameScene';

type SnakePhase = 'hidden' | 'warning' | 'emerged' | 'cooldown';

/**
 * Underground Snake Ambush: hides in a suspicious hole, shakes with a warning
 * dust cue when the player approaches, then lunges upward before retreating.
 */
export class BurrowSnake extends Enemy {
  private hole: Phaser.GameObjects.Image;
  private phase: SnakePhase = 'hidden';
  private phaseUntil = 0;
  private restY: number;
  private gameScene: GameScene;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, TEX.snake, 0);
    this.gameScene = scene;
    this.restY = y;
    this.points = 160;
    this.speed = 0;

    this.body.setAllowGravity(false);
    this.body.setImmovable(true);
    this.body.setSize(18, 22);
    this.body.setOffset(7, 8);
    this.body.checkCollision.none = true;
    this.setAlpha(0);

    this.hole = scene.add.image(x, y + 8, TEX.snakeHole).setDepth(DEPTH.hazards - 1);
    scene.groups.enemies.add(this);

    this.once('destroy', () => {
      this.hole.destroy();
    });
  }

  protected tick(time: number): void {
    const player = this.gameScene.player;
    if (!player || player.dead) return;

    const dx = Math.abs(player.x - this.x);
    const dy = Math.abs(player.y - this.restY);

    switch (this.phase) {
      case 'hidden': {
        if (dx < 140 && dy < 96) {
          this.phase = 'warning';
          this.phaseUntil = time + 480;
          this.emitWarningDust();
        }
        break;
      }
      case 'warning': {
        this.hole.x = this.x + (Math.sin(time * 0.08) * 2);
        if (time >= this.phaseUntil) {
          this.hole.x = this.x;
          this.phase = 'emerged';
          this.phaseUntil = time + 1450;
          this.y = this.restY - 6;
          this.setFrame(1);
          this.setAlpha(1);
          this.body.checkCollision.none = false;
          this.setFlipX(player.x < this.x);
          playSfx(this.scene, 'snake');
        }
        break;
      }
      case 'emerged': {
        if (time >= this.phaseUntil) {
          this.phase = 'cooldown';
          this.phaseUntil = time + 1400;
          this.y = this.restY;
          this.setFrame(0);
          this.setAlpha(0);
          this.body.checkCollision.none = true;
        }
        break;
      }
      case 'cooldown': {
        if (time >= this.phaseUntil) {
          this.phase = 'hidden';
        }
        break;
      }
    }
  }

  private emitWarningDust(): void {
    const emitter = this.scene.add.particles(this.x, this.restY + 6, TEX.particle, {
      speed: { min: 20, max: 60 },
      angle: { min: 230, max: 310 },
      lifespan: 360,
      scale: { start: 0.7, end: 0 },
      tint: 0xff3df0,
      emitting: false,
    });
    emitter.setDepth(DEPTH.effects);
    emitter.explode(5);
    this.scene.time.delayedCall(420, () => emitter.destroy());
  }
}
