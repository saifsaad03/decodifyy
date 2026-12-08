import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { bus } from '@/core/EventBus';
import { playSfx } from '@/core/sfx';
import { TEX } from '@/core/textures';
import { gameState } from '@/systems/GameState';
import type { GameScene } from '@/scenes/GameScene';

/**
 * Interactive Cyber Disco Terminal (`interact.disco`):
 * Triggers a 5-second neon rainbow celebration + +50 bonus points!
 */
export class DiscoTerminal extends Phaser.Physics.Arcade.Image {
  declare body: Phaser.Physics.Arcade.StaticBody;

  private used = false;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y - 4, TEX.disco);
    scene.add.existing(this);
    scene.physics.add.existing(this, true);

    this.setDepth(DEPTH.items);
    this.body.setSize(28, 36);
    this.body.setOffset(2, 4);
    scene.groups.discos.add(this);
  }

  activate(): boolean {
    if (this.used) return false;
    this.used = true;
    playSfx(this.scene, 'win');
    gameState.addScore(50);
    bus.emit('toast', { text: 'CYBER DISCO ACTIVATED! +50 STYLE POINTS!' });

    const flash = this.scene.add
      .rectangle(GAME.WIDTH / 2, GAME.HEIGHT / 2, GAME.WIDTH * 2, GAME.HEIGHT * 2, 0xff3df0, 0.14)
      .setScrollFactor(0)
      .setDepth(DEPTH.effects);

    const colors = [0xff3df0, 0x3be8ff, 0xffe96b, 0x3ef08b];
    let step = 0;
    const ev = this.scene.time.addEvent({
      delay: 180,
      repeat: 18,
      callback: () => {
        step += 1;
        flash.setFillStyle(colors[step % colors.length], 0.12);
      },
    });
    this.scene.time.delayedCall(3600, () => {
      ev.remove(false);
      flash.destroy();
    });

    this.setTint(0x3be8ff);
    return true;
  }
}
