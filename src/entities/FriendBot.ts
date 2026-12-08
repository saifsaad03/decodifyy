import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { playSfx } from '@/core/sfx';
import { TEX } from '@/core/textures';
import { Coin } from '@/entities/Coin';
import type { GameScene } from '@/scenes/GameScene';

const QUIPS = [
  'Beep! I got your back!',
  'Watch out for laser gates!',
  'Here, have a shiny byte!',
  'Slide like a pro with DOWN!',
];

/**
 * Friendly floating Cyber Pet NPC (`npc.friend`): once greeted, it follows
 * behind the player, cheers them on, and drops up to 3 bonus coins!
 */
export class FriendBot extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.StaticBody;

  private following = false;
  private coinsDropped = 0;
  private nextDropAt = 0;
  private quipIndex = 0;
  private bubble?: Phaser.GameObjects.Text;
  private gameScene: GameScene;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y - 6, TEX.friendBot);
    this.gameScene = scene;

    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    this.setDepth(DEPTH.npcs + 1);
    this.body.setSize(24, 24);
    this.body.setOffset(2, 2);

    scene.groups.npcs.add(this);

    this.once('destroy', () => {
      this.bubble?.destroy();
    });
  }

  /** Called by GameScene's NPC overlap. */
  talk(time: number): void {
    if (!this.following) {
      this.following = true;
      this.nextDropAt = time + 3500;
      this.body.enable = false;
      playSfx(this.scene, 'bird');
      this.showBubble('New friend! Following you!');
    }
  }

  override preUpdate(time: number, delta: number): void {
    super.preUpdate(time, delta);
    if (!this.following) {
      this.y += Math.sin(time * 0.005) * 0.25;
      return;
    }

    const player = this.gameScene.player;
    if (!player || player.dead) return;

    const targetX = player.x - player.direction * 34;
    const targetY = player.y - 22 + Math.sin(time * 0.006) * 5;
    this.x = Phaser.Math.Linear(this.x, targetX, 0.08);
    this.y = Phaser.Math.Linear(this.y, targetY, 0.08);
    this.setFlipX(player.direction < 0);

    if (this.bubble?.active) {
      this.bubble.setPosition(this.x, this.y - 20);
    }

    if (this.coinsDropped < 3 && time >= this.nextDropAt) {
      this.coinsDropped += 1;
      this.nextDropAt = time + 9500;
      new Coin(this.gameScene, this.x, this.y + 8);
      this.showBubble(QUIPS[this.quipIndex % QUIPS.length]);
      this.quipIndex += 1;
    }
  }

  private showBubble(text: string): void {
    this.bubble?.destroy();
    const b = this.scene.add
      .text(this.x, this.y - 20, text, {
        fontFamily: GAME.FONT,
        fontSize: '11px',
        color: '#090e1f',
        backgroundColor: '#7ef2d0',
        padding: { x: 6, y: 4 },
      })
      .setOrigin(0.5, 1)
      .setDepth(DEPTH.npcs + 2);
    this.bubble = b;
    this.scene.time.delayedCall(2000, () => {
      if (this.bubble === b) {
        b.destroy();
        this.bubble = undefined;
      }
    });
  }
}
