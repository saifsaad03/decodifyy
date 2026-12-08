import Phaser from 'phaser';
import { DEPTH, GAME, SCENES } from '@/config/game';
import { PLAYER_SPEC } from '@/content/player';
import { playSfx, startBackgroundMusic, syncMuteState, toggleMute } from '@/core/sfx';
import { TEX } from '@/core/textures';
import { STORY_CHAPTERS, type StoryChapter, type StoryId } from '@/data/story';

export interface StorySceneData {
  storyId: StoryId;
  nextScene?: string;
  nextLevelId?: string;
}

/**
 * Modular Story & Cinematic Scene for DECODE: THE LAST JOURNEY.
 * Plays short, skippable animated cutscenes between levels without altering
 * gameplay state (lives, coins, score, boosters, or save progression).
 */
export class StoryScene extends Phaser.Scene {
  private done = false;
  private nextScene: string = SCENES.GAME;
  private nextLevelId?: string;
  private speakerText!: Phaser.GameObjects.Text;
  private bodyText!: Phaser.GameObjects.Text;

  constructor() {
    super(SCENES.STORY);
  }

  create(data: StorySceneData): void {
    this.done = false;
    const chapter = STORY_CHAPTERS[data.storyId] ?? STORY_CHAPTERS.opening;
    this.nextScene = data.nextScene ?? SCENES.GAME;
    this.nextLevelId = data.nextLevelId;

    syncMuteState(this);
    this.cameras.main.setBackgroundColor(chapter.skyColor);
    this.cameras.main.fadeIn(320, 0, 0, 0);

    // Stage ground & ambient backdrop
    this.add.rectangle(GAME.WIDTH / 2, GAME.HEIGHT - 95, GAME.WIDTH, 190, chapter.groundColor, 1).setDepth(1);
    this.add.rectangle(GAME.WIDTH / 2, GAME.HEIGHT - 190, GAME.WIDTH, 3, chapter.accentColor, 0.7).setDepth(2);

    // Stage chapter-specific animated visuals
    this.stageVisuals(chapter);

    // Cinema letterbox bars
    this.add.rectangle(GAME.WIDTH / 2, 26, GAME.WIDTH, 52, 0x04060e, 0.96).setDepth(DEPTH.overlay);
    this.add.rectangle(GAME.WIDTH / 2, GAME.HEIGHT - 44, GAME.WIDTH, 88, 0x04060e, 0.94).setDepth(DEPTH.overlay);

    // Chapter title
    this.add
      .text(24, 16, chapter.title, {
        fontFamily: GAME.FONT,
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#3be8ff',
      })
      .setDepth(DEPTH.overlay + 1);
    this.add
      .text(24, 34, chapter.subtitle, {
        fontFamily: GAME.MONO,
        fontSize: '11px',
        color: '#9fb4cc',
      })
      .setDepth(DEPTH.overlay + 1);

    // Skip button
    const skipBtn = this.add
      .text(GAME.WIDTH - 22, 26, 'SKIP [SPACE / ESC] >>', {
        fontFamily: GAME.MONO,
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#090e1f',
        backgroundColor: '#ffe96b',
        padding: { x: 10, y: 5 },
      })
      .setOrigin(1, 0.5)
      .setDepth(DEPTH.overlay + 1)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => this.finish());
    skipBtn.on('pointerover', () => skipBtn.setAlpha(0.85));
    skipBtn.on('pointerout', () => skipBtn.setAlpha(1));

    // Dialogue box inside bottom letterbox
    this.speakerText = this.add
      .text(GAME.WIDTH / 2, GAME.HEIGHT - 70, '', {
        fontFamily: GAME.MONO,
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#ffe96b',
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay + 1);

    this.bodyText = this.add
      .text(GAME.WIDTH / 2, GAME.HEIGHT - 42, '', {
        fontFamily: GAME.FONT,
        fontSize: '18px',
        color: '#ffffff',
        align: 'center',
        wordWrap: { width: 780 },
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay + 1);

    // Schedule timed dialogue & SFX cues
    for (const line of chapter.dialogue) {
      this.time.delayedCall(line.atMs, () => {
        if (this.done) return;
        this.speakerText.setText(line.speaker).setColor(line.color);
        this.bodyText.setText(line.text).setAlpha(0);
        this.tweens.add({ targets: this.bodyText, alpha: 1, duration: 220 });
      });
    }

    for (const cue of chapter.sfxCues) {
      this.time.delayedCall(cue.atMs, () => {
        if (!this.done) playSfx(this, cue.sfx);
      });
    }

    // Auto-finish at chapter end
    this.time.delayedCall(chapter.durationMs, () => this.finish());

    this.input.keyboard?.once('keydown', () => startBackgroundMusic(this));
    this.input.keyboard?.on('keydown-SPACE', () => this.finish());
    this.input.keyboard?.on('keydown-ENTER', () => this.finish());
    this.input.keyboard?.on('keydown-ESC', () => this.finish());
    this.input.keyboard?.on('keydown-M', () => toggleMute(this));
  }

  private stageVisuals(chapter: StoryChapter): void {
    const midY = GAME.HEIGHT - 210;

    switch (chapter.id) {
      case 'opening': {
        const hero = this.add.sprite(360, midY, PLAYER_SPEC.texture, 0).setScale(3).setDepth(5);
        hero.play('player-idle');
        const gf = this.add.sprite(430, midY, PLAYER_SPEC.texture, 0).setScale(2.8).setTint(0xff8ba5).setFlipX(true).setDepth(5);
        const enemy1 = this.add.sprite(1040, midY, TEX.walker, 0).setScale(2.8).setTint(0xff2a6d).setDepth(6);
        const enemy2 = this.add.sprite(1100, midY, TEX.walker, 0).setScale(2.8).setTint(0x7b2cbf).setDepth(6);

        // Enemies rush in at 3.0s
        this.time.delayedCall(3000, () => {
          this.tweens.add({ targets: enemy1, x: 460, duration: 1200, ease: 'Power2' });
          this.tweens.add({ targets: enemy2, x: 510, duration: 1300, ease: 'Power2' });
        });
        // Impact & knockback at 4.6s
        this.time.delayedCall(4600, () => {
          this.cameras.main.shake(180, 0.01);
          hero.play('player-hurt');
          this.tweens.add({ targets: hero, x: 250, angle: -90, y: midY + 18, duration: 400 });
        });
        // Kidnap escape at 6.8s
        this.time.delayedCall(6800, () => {
          this.tweens.add({ targets: [gf, enemy1, enemy2], x: 1120, duration: 2400, ease: 'Power1' });
        });
        // Hero wakes up & finds glowing clue at 10.6s
        this.time.delayedCall(10600, () => {
          const clue = this.add.circle(430, midY + 12, 8, 0xffe96b, 0.95).setDepth(4);
          this.tweens.add({ targets: clue, scale: 1.5, yoyo: true, repeat: -1, duration: 400 });
          this.tweens.add({
            targets: hero,
            angle: 0,
            y: midY,
            x: 390,
            duration: 600,
            onComplete: () => hero.play('player-idle'),
          });
        });
        break;
      }

      case 'after-1-1': {
        // River water & wooden boat
        const water = this.add.rectangle(GAME.WIDTH / 2, GAME.HEIGHT - 120, GAME.WIDTH, 140, 0x0ea5e9, 0.45).setDepth(3);
        this.tweens.add({ targets: water, alpha: 0.65, duration: 900, yoyo: true, repeat: -1 });
        const boat = this.add.rectangle(160, GAME.HEIGHT - 185, 96, 22, 0x92400e, 1).setStrokeStyle(2, 0xfbbf24).setDepth(5);
        const hero = this.add.sprite(160, GAME.HEIGHT - 218, PLAYER_SPEC.texture, 0).setScale(2.8).setDepth(6);
        this.tweens.add({
          targets: [boat, hero],
          x: GAME.WIDTH - 140,
          duration: 6500,
          ease: 'Sine.easeInOut',
        });
        this.tweens.add({
          targets: boat,
          angle: { from: -4, to: 4 },
          duration: 600,
          yoyo: true,
          repeat: -1,
        });
        break;
      }

      case 'after-1-2': {
        // Cyber-horse galloping with dust
        const horse = this.add.rectangle(140, midY + 12, 74, 34, 0xd97706, 1).setStrokeStyle(2, 0xffe96b).setDepth(5);
        const hero = this.add.sprite(140, midY - 22, PLAYER_SPEC.texture, 8).setScale(2.8).setDepth(6);
        this.tweens.add({
          targets: [horse, hero],
          x: GAME.WIDTH - 120,
          duration: 6500,
          ease: 'Linear',
        });
        this.tweens.add({
          targets: [horse, hero],
          y: '-=10',
          duration: 240,
          yoyo: true,
          repeat: -1,
        });
        break;
      }

      case 'after-1-3': {
        // Mysterious letter & map zoom
        const paper = this.add.rectangle(GAME.WIDTH / 2, 230, 220, 140, 0xfef3c7, 1).setStrokeStyle(3, 0xd97706).setScale(0.2).setDepth(5);
        const marker = this.add.circle(GAME.WIDTH / 2 + 45, 220, 9, 0xff2a6d, 0).setDepth(6);
        this.tweens.add({
          targets: paper,
          scale: 1.3,
          duration: 1800,
          ease: 'Back.easeOut',
          onComplete: () => {
            marker.setAlpha(1);
            this.tweens.add({ targets: marker, scale: 1.6, yoyo: true, repeat: -1, duration: 350 });
          },
        });
        break;
      }

      case 'after-1-4': {
        // Forgotten forest + glowing ribbon clue
        for (let i = 0; i < 7; i++) {
          this.add.rectangle(100 + i * 130, midY - 40, 26, 150, 0x064e3b, 0.85).setDepth(3);
        }
        const hero = this.add.sprite(220, midY, PLAYER_SPEC.texture, 0).setScale(2.8).setDepth(5);
        hero.play('player-run');
        this.tweens.add({ targets: hero, x: 430, duration: 2400, onComplete: () => hero.play('player-idle') });
        const ribbon = this.add.circle(470, midY + 14, 7, 0xff8ba5, 1).setDepth(5);
        this.tweens.add({ targets: ribbon, scale: 1.5, yoyo: true, repeat: -1, duration: 400 });
        break;
      }

      case 'after-1-5': {
        // Abandoned station + arriving cyber-train
        const lamp = this.add.circle(260, 160, 14, 0xffe96b, 0.8).setDepth(4);
        this.tweens.add({ targets: lamp, alpha: 0.2, duration: 280, yoyo: true, repeat: -1 });
        this.add.sprite(260, midY, PLAYER_SPEC.texture, 0).setScale(2.8).setDepth(5);
        const train = this.add.rectangle(GAME.WIDTH + 180, midY - 12, 280, 68, 0x334155, 1).setStrokeStyle(3, 0x3be8ff).setDepth(6);
        this.tweens.add({ targets: train, x: -200, duration: 5800, delay: 1000, ease: 'Power1' });
        break;
      }

      case 'after-1-6': {
        // Stormy mountain + lightning + distant red headlights
        this.add.triangle(280, midY + 20, 0, 120, 140, -100, 280, 120, 0x1e293b, 1).setDepth(2);
        this.add.triangle(620, midY + 20, 0, 120, 160, -120, 320, 120, 0x0f172a, 1).setDepth(2);
        this.add.particles(0, 0, TEX.particle, {
          x: { min: 0, max: GAME.WIDTH },
          y: 40,
          lifespan: 900,
          speedY: 420,
          speedX: -120,
          scale: { start: 0.5, end: 0.2 },
          tint: 0x3be8ff,
          frequency: 35,
          maxParticles: 60,
        }).setDepth(7);
        this.time.delayedCall(900, () => this.cameras.main.flash(180, 255, 255, 255));
        this.time.delayedCall(4500, () => this.cameras.main.flash(180, 255, 255, 255));
        const headlights = this.add.circle(760, midY - 10, 6, 0xff2a6d, 0.9).setDepth(4);
        this.tweens.add({ targets: headlights, alpha: 0.3, yoyo: true, repeat: -1, duration: 250 });
        break;
      }

      case 'after-1-7': {
        // Secret facility: sweeping spotlight + 2 guards + hiding hero
        const spot = this.add.triangle(GAME.WIDTH / 2, 70, 0, 0, -90, 280, 90, 280, 0x3be8ff, 0.16).setDepth(4);
        this.tweens.add({ targets: spot, angle: { from: -22, to: 22 }, duration: 1800, yoyo: true, repeat: -1 });
        this.add.sprite(540, midY, TEX.walker, 0).setScale(2.8).setTint(0xff2a6d).setDepth(5);
        this.add.sprite(610, midY, TEX.walker, 0).setScale(2.8).setTint(0xff2a6d).setFlipX(true).setDepth(5);
        this.add.rectangle(240, midY + 10, 44, 44, 0x334155).setStrokeStyle(2, 0x3be8ff).setDepth(6);
        this.add.sprite(195, midY + 8, PLAYER_SPEC.texture, 11).setScale(2.6).setDepth(5);
        break;
      }

      case 'after-1-8': {
        // Enemy fortress + alarm beacons + blast doors
        const doorL = this.add.rectangle(GAME.WIDTH / 2 - 42, midY - 30, 80, 140, 0x1e1b4b).setStrokeStyle(3, 0xff3df0).setDepth(5);
        const doorR = this.add.rectangle(GAME.WIDTH / 2 + 42, midY - 30, 80, 140, 0x1e1b4b).setStrokeStyle(3, 0xff3df0).setDepth(5);
        const alarm = this.add.circle(GAME.WIDTH / 2, 110, 14, 0xff2a6d, 0.9).setDepth(6);
        this.tweens.add({ targets: alarm, alpha: 0.15, duration: 260, yoyo: true, repeat: -1 });
        this.time.delayedCall(2400, () => {
          this.tweens.add({ targets: doorL, x: GAME.WIDTH / 2 - 110, duration: 1200 });
          this.tweens.add({ targets: doorR, x: GAME.WIDTH / 2 + 110, duration: 1200 });
        });
        this.add.sprite(220, midY, PLAYER_SPEC.texture, 8).setScale(3).setDepth(6);
        break;
      }

      case 'after-1-9': {
        // Final rescue reunion + hearts!
        const hero = this.add.sprite(220, midY, PLAYER_SPEC.texture, 0).setScale(3.2).setDepth(6);
        const gf = this.add.sprite(660, midY, PLAYER_SPEC.texture, 0).setScale(3.0).setTint(0xff8ba5).setFlipX(true).setDepth(6);
        hero.play('player-run');
        this.tweens.add({
          targets: hero,
          x: 460,
          duration: 2800,
          onComplete: () => {
            hero.play('player-idle');
            this.tweens.add({ targets: gf, x: 505, duration: 900 });
            const heart = this.add.text(482, midY - 56, '♥', { fontSize: '36px', color: '#ff3df0' }).setOrigin(0.5).setDepth(8);
            this.tweens.add({ targets: heart, y: midY - 96, scale: 1.4, duration: 1400, yoyo: true, repeat: -1 });
          },
        });
        break;
      }
    }
  }

  private finish(): void {
    if (this.done) return;
    this.done = true;

    this.cameras.main.fadeOut(280, 0, 0, 0);
    this.time.delayedCall(300, () => {
      if (this.nextLevelId) {
        this.scene.start(this.nextScene, { levelId: this.nextLevelId });
      } else {
        this.scene.start(this.nextScene);
      }
    });
  }
}
