import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { bus } from '@/core/EventBus';
import { playSfx } from '@/core/sfx';
import { TEX } from '@/core/textures';
import { gameState } from '@/systems/GameState';
import type { GameScene } from '@/scenes/GameScene';

/**
 * Mid-level safe checkpoint. Activating it stores the respawn position in
 * GameState without granting extra lives or resetting the 3-life counter.
 */
export class Checkpoint extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.StaticBody;

  private activated = false;
  private spawnX: number;
  private spawnY: number;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y - 8, TEX.checkpoint, 0);
    this.spawnX = x;
    this.spawnY = y - 8;

    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    this.setDepth(DEPTH.items);
    this.body.setSize(28, 44);
    this.body.setOffset(2, 4);

    // If already activated in this level attempt, show active state
    if (
      gameState.checkpoint &&
      gameState.checkpoint.levelId === scene.levelDef.id &&
      Math.abs(gameState.checkpoint.x - this.spawnX) < 8
    ) {
      this.activated = true;
      this.setFrame(1);
    }

    scene.groups.checkpoints.add(this);
  }

  activate(levelId: string): boolean {
    if (this.activated) return false;
    this.activated = true;
    this.setFrame(1);
    gameState.setCheckpoint(levelId, this.spawnX, this.spawnY);
    playSfx(this.scene, 'checkpoint');
    bus.emit('toast', { text: 'CHECKPOINT SAVED!' });

    const emitter = this.scene.add.particles(this.x, this.y - 10, TEX.particle, {
      speed: { min: 40, max: 130 },
      angle: { min: 210, max: 330 },
      lifespan: 450,
      scale: { start: 1, end: 0 },
      tint: 0x3be8ff,
      emitting: false,
    });
    emitter.setDepth(DEPTH.effects);
    emitter.explode(12);
    this.scene.time.delayedCall(500, () => emitter.destroy());
    return true;
  }
}
