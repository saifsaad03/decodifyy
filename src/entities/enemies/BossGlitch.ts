import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { bus } from '@/core/EventBus';
import { playSfx } from '@/core/sfx';
import { TEX } from '@/core/textures';
import { Enemy } from '@/entities/Enemy';
import type { GameScene } from '@/scenes/GameScene';

/**
 * Level 1-9 Final Glitch Boss:
 * - Patrols its arena and telegraphs dash attacks with a bright yellow flash.
 * - Can be stomped 5 times; each stomp bounces the player and grants brief
 *   boss invulnerability so hits feel fair.
 */
export class BossGlitch extends Enemy {
  private hp = 5;
  private dir = -1;
  private dashState: 'patrol' | 'telegraph' | 'dash' = 'patrol';
  private stateUntil = 0;
  private invulnUntil = 0;
  private hpLabel: Phaser.GameObjects.Text;
  private gameScene: GameScene;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y - 8, TEX.boss, 0);
    this.gameScene = scene;
    this.points = 1000;
    this.speed = 85;

    this.body.setSize(38, 38);
    this.body.setOffset(5, 8);
    this.play('boss-pulse');
    scene.groups.enemies.add(this);

    this.hpLabel = scene.add
      .text(x, y - 40, 'GLITCH BOSS ♥♥♥♥♥', {
        fontFamily: 'monospace',
        fontSize: '12px',
        color: '#ffe96b',
        backgroundColor: '#0b1220cc',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.effects);

    this.once('destroy', () => {
      this.hpLabel.destroy();
    });
  }

  protected tick(time: number): void {
    this.hpLabel.setPosition(this.x, this.y - 34);
    this.hpLabel.setText(`GLITCH BOSS ${'♥'.repeat(this.hp)}`);

    if (this.body.blocked.left) this.dir = 1;
    if (this.body.blocked.right) this.dir = -1;
    this.setFlipX(this.dir > 0);

    if (this.dashState === 'patrol') {
      this.setVelocityX(this.dir * this.speed);
      if (time >= this.stateUntil) {
        this.dashState = 'telegraph';
        this.stateUntil = time + 650;
        this.setVelocityX(0);
        this.setTint(0xffe96b);
      }
    } else if (this.dashState === 'telegraph') {
      this.setVelocityX(0);
      if (time >= this.stateUntil) {
        this.dashState = 'dash';
        this.stateUntil = time + 900;
        const player = this.gameScene.player;
        if (player) this.dir = player.x < this.x ? -1 : 1;
        this.clearTint();
        playSfx(this.scene, 'laser');
      }
    } else if (this.dashState === 'dash') {
      this.setVelocityX(this.dir * 235);
      if (time >= this.stateUntil) {
        this.dashState = 'patrol';
        this.stateUntil = time + 2200;
      }
    }
  }

  override kill(): void {
    if (!this.alive) return;
    const now = this.scene.time.now;
    if (now < this.invulnUntil) return;

    this.hp -= 1;
    this.invulnUntil = now + 550;
    this.setTint(0xffffff);
    this.scene.time.delayedCall(120, () => {
      if (this.active) this.clearTint();
    });

    if (this.hp > 0) {
      bus.emit('toast', { text: `GLITCH BOSS HIT! ${this.hp} HP LEFT!` });
      return;
    }

    bus.emit('toast', { text: 'GLITCH BOSS DEFEATED! HEAD TO THE EXIT!' });
    super.kill();
  }
}
