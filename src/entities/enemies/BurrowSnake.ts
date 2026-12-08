import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { playSfx } from '@/core/sfx';
import { TEX } from '@/core/textures';
import { Enemy } from '@/entities/Enemy';
import type { GameScene } from '@/scenes/GameScene';

type SnakePhase = 'hidden' | 'warning' | 'emerged' | 'biting' | 'cooldown';

/**
 * Underground Snake Ambush (48x48):
 * 1. Crater hole visible -> 2. Ground shakes + glowing warning ring + `! SNAKE !`
 * -> 3. Snake emerges -> 4. Wide-jaw fang bite -> 5. Retreats underground.
 */
export class BurrowSnake extends Enemy {
  private hole: Phaser.GameObjects.Image;
  private warnRing: Phaser.GameObjects.Ellipse;
  private warnText: Phaser.GameObjects.Text;
  private phase: SnakePhase = 'hidden';
  private phaseUntil = 0;
  private restY: number;
  private gameScene: GameScene;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y - 6, TEX.snake, 0);
    this.gameScene = scene;
    this.restY = y - 6;
    this.points = 180;
    this.speed = 0;

    this.body.setAllowGravity(false);
    this.body.setImmovable(true);
    this.body.setSize(24, 32);
    this.body.setOffset(12, 12);
    this.body.checkCollision.none = true;
    this.setAlpha(0);

    this.hole = scene.add.image(x, y + 8, TEX.snakeHole).setDepth(DEPTH.hazards - 1);
    this.warnRing = scene.add
      .ellipse(x, y + 8, 46, 18, 0xff2a6d, 0)
      .setStrokeStyle(2, 0xffe96b, 0)
      .setDepth(DEPTH.hazards - 1);

    this.warnText = scene.add
      .text(x, y - 22, '! SNAKE !', {
        fontFamily: GAME.MONO,
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#ffe96b',
        stroke: '#090e1f',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.effects)
      .setAlpha(0);

    scene.groups.enemies.add(this);

    this.once('destroy', () => {
      this.hole.destroy();
      this.warnRing.destroy();
      this.warnText.destroy();
    });
  }

  protected tick(time: number): void {
    const player = this.gameScene.player;
    if (!player || player.dead) return;

    const dx = Math.abs(player.x - this.x);
    const dy = Math.abs(player.y - this.restY);

    switch (this.phase) {
      case 'hidden': {
        if (dx < 165 && dy < 105) {
          this.phase = 'warning';
          this.phaseUntil = time + 550;
          this.setFrame(0);
          this.setAlpha(1);
          this.y = this.restY + 10;
          this.warnText.setAlpha(1);
          this.warnRing.setStrokeStyle(2, 0xffe96b, 0.9);
          this.emitWarningDust();
        }
        break;
      }
      case 'warning': {
        this.hole.x = this.x + Math.sin(time * 0.1) * 3;
        this.warnRing.setScale(1 + Math.sin(time * 0.03) * 0.12);
        if (time >= this.phaseUntil) {
          this.hole.x = this.x;
          this.warnText.setAlpha(0);
          this.warnRing.setStrokeStyle(2, 0xffe96b, 0);
          this.phase = 'emerged';
          this.phaseUntil = time + 450;
          this.setFrame(1);
          this.body.checkCollision.none = false;
          this.setFlipX(player.x < this.x);
          this.scene.tweens.add({
            targets: this,
            y: this.restY - 6,
            duration: 150,
            ease: 'Back.easeOut',
          });
          playSfx(this.scene, 'snake');
        }
        break;
      }
      case 'emerged': {
        if (time >= this.phaseUntil) {
          this.phase = 'biting';
          this.phaseUntil = time + 950;
          this.setFrame(2);
          this.setFlipX(player.x < this.x);
        }
        break;
      }
      case 'biting': {
        if (time >= this.phaseUntil) {
          this.phase = 'cooldown';
          this.phaseUntil = time + 1450;
          this.body.checkCollision.none = true;
          this.scene.tweens.add({
            targets: this,
            y: this.restY + 10,
            alpha: 0,
            duration: 180,
          });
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
    const emitter = this.scene.add.particles(this.x, this.restY + 10, TEX.particle, {
      speed: { min: 25, max: 75 },
      angle: { min: 220, max: 320 },
      lifespan: 420,
      scale: { start: 0.85, end: 0 },
      tint: [0xffe96b, 0xff3df0],
      emitting: false,
    });
    emitter.setDepth(DEPTH.effects);
    emitter.explode(8);
    this.scene.time.delayedCall(480, () => emitter.destroy());
  }
}
