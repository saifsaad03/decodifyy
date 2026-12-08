import Phaser from 'phaser';
import { DEPTH, GAME, SCENES } from '@/config/game';
import { PLAYER_SPEC } from '@/content/player';
import { playSfx, startBackgroundMusic, syncMuteState, toggleMute } from '@/core/sfx';
import { TEX } from '@/core/textures';
import { STORY_CHAPTERS, type StoryChapter, type StoryId } from '@/data/story';

export interface StorySceneData {
  storyId: StoryId;
  playlist?: StoryId[];
  nextScene?: string;
  nextLevelId?: string;
}

/**
 * Modular Story & Cinematic Scene for DECODE: THE LAST JOURNEY.
 * Plays short, skippable animated cutscenes between levels (or a full
 * sequential story playlist) without altering gameplay state.
 */
export class StoryScene extends Phaser.Scene {
  private done = false;
  private playlist: StoryId[] = [];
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
    this.playlist = Array.isArray(data.playlist) ? [...data.playlist] : [];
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

    // Skip / Exit buttons
    const hasMore = this.playlist.length > 0;
    const skipBtn = this.add
      .text(GAME.WIDTH - 22, 26, hasMore ? 'NEXT CHAPTER [SPACE] >>' : 'SKIP [SPACE / ESC] >>', {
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
      .on('pointerdown', () => this.finish(false));
    skipBtn.on('pointerover', () => skipBtn.setAlpha(0.85));
    skipBtn.on('pointerout', () => skipBtn.setAlpha(1));

    if (hasMore) {
      this.add
        .text(GAME.WIDTH - 220, 26, 'EXIT [ESC]', {
          fontFamily: GAME.MONO,
          fontSize: '11px',
          fontStyle: 'bold',
          color: '#ffffff',
          backgroundColor: '#334155',
          padding: { x: 8, y: 5 },
        })
        .setOrigin(1, 0.5)
        .setDepth(DEPTH.overlay + 1)
        .setInteractive({ useHandCursor: true })
        .on('pointerdown', () => this.finish(true));
    }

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
    this.time.delayedCall(chapter.durationMs, () => this.finish(false));

    this.input.keyboard?.once('keydown', () => startBackgroundMusic(this));
    this.input.keyboard?.on('keydown-SPACE', () => this.finish(false));
    this.input.keyboard?.on('keydown-ENTER', () => this.finish(false));
    this.input.keyboard?.on('keydown-ESC', () => this.finish(true));
    this.input.keyboard?.on('keydown-M', () => toggleMute(this));
  }

  private stageVisuals(chapter: StoryChapter): void {
    const midY = GAME.HEIGHT - 220;

    switch (chapter.id) {
      case 'opening': {
        const hero = this.add.image(370, midY, TEX.storyMale).setScale(1.7).setDepth(5);
        const gf = this.add.image(445, midY, TEX.storyFemale).setScale(1.65).setDepth(5);
        const enemy1 = this.add.image(1040, midY, TEX.storyGuard).setScale(1.7).setDepth(6);
        const enemy2 = this.add.image(1105, midY, TEX.storyGuard).setScale(1.7).setDepth(6);

        this.time.delayedCall(3000, () => {
          this.tweens.add({ targets: enemy1, x: 485, duration: 1200, ease: 'Power2' });
          this.tweens.add({ targets: enemy2, x: 540, duration: 1300, ease: 'Power2' });
        });
        this.time.delayedCall(4600, () => {
          this.cameras.main.shake(180, 0.01);
          this.tweens.add({ targets: hero, x: 250, angle: -90, y: midY + 26, duration: 400 });
        });
        this.time.delayedCall(6800, () => {
          this.tweens.add({ targets: [gf, enemy1, enemy2], x: 1120, duration: 2400, ease: 'Power1' });
        });
        this.time.delayedCall(10600, () => {
          const clue = this.add.circle(445, midY + 24, 8, 0xffe96b, 0.95).setDepth(4);
          this.tweens.add({ targets: clue, scale: 1.5, yoyo: true, repeat: -1, duration: 400 });
          this.tweens.add({
            targets: hero,
            angle: 0,
            y: midY,
            x: 390,
            duration: 600,
          });
        });
        break;
      }

      case 'after-1-1': {
        const water = this.add.rectangle(GAME.WIDTH / 2, GAME.HEIGHT - 120, GAME.WIDTH, 140, 0x0ea5e9, 0.45).setDepth(3);
        this.tweens.add({ targets: water, alpha: 0.65, duration: 900, yoyo: true, repeat: -1 });
        const hero = this.add.image(160, GAME.HEIGHT - 220, TEX.storyMale).setScale(1.5).setDepth(5);
        const boat = this.add.image(160, GAME.HEIGHT - 190, TEX.storyBoat).setScale(1.35).setDepth(6);
        this.tweens.add({
          targets: [boat, hero],
          x: GAME.WIDTH - 140,
          duration: 6500,
          ease: 'Sine.easeInOut',
        });
        this.tweens.add({
          targets: [boat, hero],
          angle: { from: -3, to: 3 },
          y: '+=4',
          duration: 600,
          yoyo: true,
          repeat: -1,
        });
        break;
      }

      case 'after-1-2': {
        const hero = this.add.image(145, midY - 12, TEX.storyMale).setScale(1.45).setDepth(5);
        const horse = this.add.sprite(150, midY + 12, TEX.storyHorse, 0).setScale(1.6).setDepth(6);
        horse.play('horse-gallop');
        this.add.particles(0, 0, TEX.particle, {
          follow: horse,
          followOffset: { x: -34, y: 34 },
          lifespan: 450,
          speedX: { min: -90, max: -40 },
          speedY: { min: -25, max: 0 },
          scale: { start: 0.7, end: 0 },
          tint: 0xd97706,
          frequency: 90,
          maxParticles: 30,
        }).setDepth(4);
        this.tweens.add({
          targets: [horse, hero],
          x: GAME.WIDTH - 110,
          duration: 6500,
          ease: 'Linear',
        });
        this.tweens.add({
          targets: [horse, hero],
          y: '-=8',
          duration: 230,
          yoyo: true,
          repeat: -1,
        });
        break;
      }

      case 'after-1-3': {
        this.add.image(240, midY, TEX.storyMale).setScale(1.65).setDepth(5);
        const paper = this.add.rectangle(GAME.WIDTH / 2 + 40, 230, 220, 140, 0xfef3c7, 1).setStrokeStyle(3, 0xd97706).setScale(0.2).setDepth(5);
        const marker = this.add.circle(GAME.WIDTH / 2 + 85, 220, 9, 0xff2a6d, 0).setDepth(6);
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
        for (let i = 0; i < 7; i++) {
          this.add.rectangle(100 + i * 130, midY - 40, 26, 150, 0x064e3b, 0.85).setDepth(3);
        }
        const hero = this.add.image(220, midY, TEX.storyMale).setScale(1.65).setDepth(5);
        this.tweens.add({ targets: hero, x: 430, duration: 2400 });
        const ribbon = this.add.circle(475, midY + 26, 7, 0xff8ba5, 1).setDepth(5);
        this.tweens.add({ targets: ribbon, scale: 1.5, yoyo: true, repeat: -1, duration: 400 });
        break;
      }

      case 'after-1-5': {
        const lamp = this.add.circle(260, 160, 14, 0xffe96b, 0.8).setDepth(4);
        this.tweens.add({ targets: lamp, alpha: 0.2, duration: 280, yoyo: true, repeat: -1 });
        this.add.image(260, midY, TEX.storyMale).setScale(1.65).setDepth(5);
        const train = this.add.rectangle(GAME.WIDTH + 180, midY - 12, 280, 68, 0x334155, 1).setStrokeStyle(3, 0x3be8ff).setDepth(6);
        this.tweens.add({ targets: train, x: -200, duration: 5800, delay: 1000, ease: 'Power1' });
        break;
      }

      case 'after-1-6': {
        this.add.triangle(280, midY + 20, 0, 120, 140, -100, 280, 120, 0x1e293b, 1).setDepth(2);
        this.add.triangle(620, midY + 20, 0, 120, 160, -120, 320, 120, 0x0f172a, 1).setDepth(2);
        this.add.image(210, midY + 8, TEX.storyMale).setScale(1.6).setDepth(5);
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
        const spot = this.add.triangle(GAME.WIDTH / 2, 70, 0, 0, -90, 280, 90, 280, 0x3be8ff, 0.16).setDepth(4);
        this.tweens.add({ targets: spot, angle: { from: -22, to: 22 }, duration: 1800, yoyo: true, repeat: -1 });
        this.add.image(540, midY, TEX.storyGuard).setScale(1.7).setDepth(5);
        this.add.image(615, midY, TEX.storyGuard).setScale(1.7).setFlipX(true).setDepth(5);
        this.add.rectangle(240, midY + 14, 48, 48, 0x334155).setStrokeStyle(2, 0x3be8ff).setDepth(6);
        this.add.image(195, midY + 12, TEX.storyMale).setScale(1.45).setDepth(5);
        break;
      }

      case 'after-1-8': {
        const doorL = this.add.rectangle(GAME.WIDTH / 2 - 42, midY - 26, 80, 140, 0x1e1b4b).setStrokeStyle(3, 0xff3df0).setDepth(5);
        const doorR = this.add.rectangle(GAME.WIDTH / 2 + 42, midY - 26, 80, 140, 0x1e1b4b).setStrokeStyle(3, 0xff3df0).setDepth(5);
        const alarm = this.add.circle(GAME.WIDTH / 2, 110, 14, 0xff2a6d, 0.9).setDepth(6);
        this.tweens.add({ targets: alarm, alpha: 0.15, duration: 260, yoyo: true, repeat: -1 });
        this.time.delayedCall(2400, () => {
          this.tweens.add({ targets: doorL, x: GAME.WIDTH / 2 - 110, duration: 1200 });
          this.tweens.add({ targets: doorR, x: GAME.WIDTH / 2 + 110, duration: 1200 });
        });
        this.add.image(220, midY, TEX.storyMale).setScale(1.7).setDepth(6);
        break;
      }

      case 'after-1-9': {
        const hero = this.add.image(220, midY, TEX.storyMale).setScale(1.8).setDepth(6);
        const gf = this.add.image(660, midY, TEX.storyFemale).setScale(1.75).setDepth(6);
        this.tweens.add({
          targets: hero,
          x: 452,
          duration: 2800,
          ease: 'Sine.easeInOut',
          onComplete: () => {
            this.tweens.add({ targets: gf, x: 500, duration: 900, ease: 'Sine.easeOut' });
            const heart = this.add.text(476, midY - 64, '♥', { fontSize: '42px', color: '#ff3df0' }).setOrigin(0.5).setDepth(8);
            this.tweens.add({ targets: heart, y: midY - 104, scale: 1.4, duration: 1400, yoyo: true, repeat: -1 });
          },
        });
        break;
      }
    }
  }

  private finish(exitAll = false): void {
    if (this.done) return;
    this.done = true;

    this.cameras.main.fadeOut(280, 0, 0, 0);
    this.time.delayedCall(300, () => {
      if (!exitAll && this.playlist.length > 0) {
        const [nextId, ...rest] = this.playlist;
        this.scene.restart({
          storyId: nextId,
          playlist: rest,
          nextScene: this.nextScene,
          nextLevelId: this.nextLevelId,
        });
        return;
      }
      if (this.nextLevelId) {
        this.scene.start(this.nextScene, { levelId: this.nextLevelId });
      } else {
        this.scene.start(this.nextScene);
      }
    });
  }
}
