import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { bus } from '@/core/EventBus';
import { playSfx } from '@/core/sfx';
import { TEX } from '@/core/textures';
import { Coin } from '@/entities/Coin';
import { gameState } from '@/systems/GameState';
import type { GameScene } from '@/scenes/GameScene';

const JOKES = [
  '404: FREE PIZZA NOT FOUND! +40 PTS!',
  'GLITCHJACKPOT! RAINING COINS!',
  'SECRET CACHE DECODED! +60 PTS!',
];

/**
 * Interactive Mystery Data Crate (`interact.crate`):
 * Touching it pops it open with confetti, bonus score, and surprise coins!
 */
export class MysteryCrate extends Phaser.Physics.Arcade.Image {
  declare body: Phaser.Physics.Arcade.Body;

  private opened = false;
  private gameScene: GameScene;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, TEX.crate);
    this.gameScene = scene;
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setDepth(DEPTH.items);
    this.body.setAllowGravity(false);
    this.body.setImmovable(true);
    this.body.setSize(28, 28);
    this.body.setOffset(2, 2);

    scene.groups.crates.add(this);
  }

  open(): boolean {
    if (this.opened) return false;
    this.opened = true;
    this.body.enable = false;

    playSfx(this.scene, 'booster');
    const joke = JOKES[Math.abs(Math.round(this.x)) % JOKES.length];
    bus.emit('toast', { text: joke });
    gameState.addScore(50);

    // Pop 3 coins upward/outward
    for (let i = -1; i <= 1; i++) {
      new Coin(this.gameScene, this.x + i * 24, this.y - 24);
    }

    const emitter = this.scene.add.particles(this.x, this.y, TEX.particle, {
      speed: { min: 60, max: 180 },
      angle: { min: 200, max: 340 },
      lifespan: 450,
      scale: { start: 1, end: 0 },
      tint: [0xffe96b, 0x3be8ff, 0xff3df0],
      emitting: false,
    });
    emitter.setDepth(DEPTH.effects);
    emitter.explode(14);
    this.scene.time.delayedCall(500, () => emitter.destroy());

    this.scene.tweens.add({
      targets: this,
      scale: 1.5,
      alpha: 0,
      duration: 200,
      onComplete: () => this.destroy(),
    });
    return true;
  }
}
