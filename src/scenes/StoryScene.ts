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
        // Illustrated Map & Letter
        this.add.image(200, midY, TEX.storyMale).setScale(1.65).setDepth(5);
        const mapGroup = this.add.container(GAME.WIDTH / 2 + 50, 225).setScale(0.25).setDepth(5);
        const paper = this.add.rectangle(0, 0, 280, 175, 0xfef3c7, 1).setStrokeStyle(4, 0xb45309);
        const mapLines = this.add.graphics();
        // Winding trail on map
        mapLines.lineStyle(3, 0x92400e, 0.8);
        mapLines.beginPath();
        mapLines.moveTo(-95, 45);
        mapLines.lineTo(-30, 10);
        mapLines.lineTo(25, -20);
        mapLines.lineTo(80, -35);
        mapLines.strokePath();
        // Tiny forest trees & mountain icons on map
        mapLines.fillStyle(0x15803d, 1);
        mapLines.fillTriangle(-50, 20, -40, -2, -30, 20);
        mapLines.fillTriangle(15, -5, 25, -28, 35, -5);
        const startLbl = this.add.text(-95, 58, 'CITY', { fontFamily: GAME.MONO, fontSize: '10px', color: '#78350f', fontStyle: 'bold' }).setOrigin(0.5);
        const endLbl = this.add.text(80, -56, 'FOREST -> FORTRESS', { fontFamily: GAME.MONO, fontSize: '10px', color: '#dc2626', fontStyle: 'bold' }).setOrigin(0.5);
        const marker = this.add.text(80, -35, '✕', { fontFamily: GAME.FONT, fontSize: '20px', color: '#dc2626', fontStyle: 'bold' }).setOrigin(0.5).setAlpha(0);
        mapGroup.add([paper, mapLines, startLbl, endLbl, marker]);

        this.tweens.add({
          targets: mapGroup,
          scale: 1.18,
          duration: 1700,
          ease: 'Back.easeOut',
          onComplete: () => {
            marker.setAlpha(1);
            this.tweens.add({ targets: marker, scale: 1.45, yoyo: true, repeat: -1, duration: 350 });
          },
        });
        break;
      }

      case 'after-1-4': {
        // Forgotten forest: trunks + leafy canopies + flashlight cone + pink ribbon clue
        for (let i = 0; i < 7; i++) {
          const tx = 95 + i * 130;
          this.add.rectangle(tx, midY - 25, 22, 130, 0x451a03, 0.95).setDepth(3);
          this.add.circle(tx, midY - 105, 46, 0x065f46, 0.9).setDepth(3);
          this.add.circle(tx - 24, midY - 88, 32, 0x047857, 0.85).setDepth(3);
          this.add.circle(tx + 24, midY - 88, 32, 0x047857, 0.85).setDepth(3);
        }
        const hero = this.add.image(220, midY, TEX.storyMale).setScale(1.65).setDepth(5);
        const beam = this.add.triangle(330, midY, 0, 0, 150, -40, 150, 40, 0xffe96b, 0.16).setDepth(4);
        this.tweens.add({ targets: hero, x: 410, duration: 2400 });
        this.tweens.add({ targets: beam, x: 520, duration: 2400 });
        // Pink hair ribbon clue
        const ribbon = this.add.rectangle(490, midY + 28, 18, 8, 0xff3df0, 1).setStrokeStyle(1.5, 0xffffff).setDepth(5);
        this.tweens.add({ targets: ribbon, scale: 1.35, yoyo: true, repeat: -1, duration: 400 });
        // Passing shadow enemy
        const shadow = this.add.image(980, midY, TEX.storyGuard).setScale(1.6).setAlpha(0.55).setDepth(4);
        this.tweens.add({ targets: shadow, x: 760, duration: 2200, delay: 3800, yoyo: true });
        break;
      }

      case 'after-1-5': {
        // Abandoned station: roof, tracks, flickering lamp, detailed cyber-train
        this.add.rectangle(GAME.WIDTH / 2, GAME.HEIGHT - 184, GAME.WIDTH, 6, 0x64748b, 0.9).setDepth(3);
        const lamp = this.add.circle(240, 155, 16, 0xffe96b, 0.85).setDepth(4);
        this.add.rectangle(240, 215, 6, 120, 0x475569).setDepth(3);
        this.tweens.add({ targets: lamp, alpha: 0.25, duration: 260, yoyo: true, repeat: -1 });
        this.add.image(210, midY, TEX.storyMale).setScale(1.65).setDepth(5);

        const train = this.add.container(GAME.WIDTH + 220, midY - 14).setDepth(6);
        const body = this.add.rectangle(0, 0, 320, 74, 0x1e293b, 1).setStrokeStyle(3, 0x3be8ff);
        const stripe = this.add.rectangle(0, 14, 316, 8, 0xff9f1c, 1);
        const headlight = this.add.triangle(-195, 10, 0, 0, -90, -24, -90, 24, 0xffe96b, 0.28);
        train.add([headlight, body, stripe]);
        for (let wx = -110; wx <= 110; wx += 44) {
          train.add(this.add.rectangle(wx, -10, 28, 22, 0x3be8ff, 0.75));
        }
        this.tweens.add({ targets: train, x: -240, duration: 5800, delay: 1000, ease: 'Power1' });
        break;
      }

      case 'after-1-6': {
        // Stormy mountain: jagged snow-capped peaks, lightning, enemy truck w/ headlights
        this.add.triangle(260, midY + 20, 0, 120, 150, -130, 300, 120, 0x1e293b, 1).setDepth(2);
        this.add.triangle(260, midY - 70, 0, 40, 46, -40, 92, 40, 0xe2e8f0, 0.85).setDepth(2);
        this.add.triangle(640, midY + 20, 0, 120, 170, -150, 340, 120, 0x0f172a, 1).setDepth(2);
        this.add.triangle(640, midY - 85, 0, 45, 52, -45, 104, 45, 0xe2e8f0, 0.85).setDepth(2);
        this.add.image(190, midY + 8, TEX.storyMale).setScale(1.6).setDepth(5);
        // Distant enemy truck
        const truck = this.add.container(760, midY + 14).setDepth(4);
        truck.add([
          this.add.rectangle(0, 0, 68, 30, 0x334155).setStrokeStyle(2, 0xff2a6d),
          this.add.circle(-20, 18, 7, 0x090e1f),
          this.add.circle(20, 18, 7, 0x090e1f),
          this.add.circle(-32, 0, 5, 0xff2a6d),
        ]);
        this.tweens.add({ targets: truck, x: 640, duration: 6000 });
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
        break;
      }

      case 'after-1-7': {
        // Secret facility: security camera, monitor showing girlfriend, sweeping spotlight, guards, crate
        this.add.rectangle(GAME.WIDTH / 2, 160, 130, 84, 0x0f172a).setStrokeStyle(2, 0x3be8ff).setDepth(3);
        this.add.image(GAME.WIDTH / 2, 154, TEX.storyFemale).setScale(0.75).setDepth(3);
        this.add.text(GAME.WIDTH / 2, 192, 'CELL 09: SECURED', { fontFamily: GAME.MONO, fontSize: '9px', color: '#ff2a6d' }).setOrigin(0.5).setDepth(3);

        const spot = this.add.triangle(240, 70, 0, 0, -80, 280, 80, 280, 0x3be8ff, 0.14).setDepth(4);
        this.tweens.add({ targets: spot, angle: { from: -22, to: 22 }, duration: 1800, yoyo: true, repeat: -1 });
        this.add.image(580, midY, TEX.storyGuard).setScale(1.7).setDepth(5);
        this.add.image(660, midY, TEX.storyGuard).setScale(1.7).setFlipX(true).setDepth(5);
        this.add.image(250, midY + 14, TEX.crate).setScale(1.6).setDepth(6);
        this.add.image(195, midY + 12, TEX.storyMale).setScale(1.45).setDepth(5);
        break;
      }

      case 'after-1-8': {
        // Enemy fortress: armored tower walls, warning sign, alarm beacons, heavy blast doors
        this.add.rectangle(GAME.WIDTH / 2, midY - 60, 320, 210, 0x16122b, 1).setStrokeStyle(3, 0x7b2cbf).setDepth(3);
        this.add.text(GAME.WIDTH / 2, 118, '⚠ FORTRESS SECTOR 9 ⚠', { fontFamily: GAME.MONO, fontSize: '12px', fontStyle: 'bold', color: '#ffe96b' }).setOrigin(0.5).setDepth(6);
        const doorL = this.add.rectangle(GAME.WIDTH / 2 - 42, midY - 26, 80, 140, 0x1e1b4b).setStrokeStyle(3, 0xff3df0).setDepth(5);
        const doorR = this.add.rectangle(GAME.WIDTH / 2 + 42, midY - 26, 80, 140, 0x1e1b4b).setStrokeStyle(3, 0xff3df0).setDepth(5);
        const alarm = this.add.circle(GAME.WIDTH / 2, 92, 12, 0xff2a6d, 0.95).setDepth(6);
        this.tweens.add({ targets: alarm, alpha: 0.15, duration: 240, yoyo: true, repeat: -1 });
        this.time.delayedCall(2400, () => {
          this.tweens.add({ targets: doorL, x: GAME.WIDTH / 2 - 110, duration: 1200 });
          this.tweens.add({ targets: doorR, x: GAME.WIDTH / 2 + 110, duration: 1200 });
        });
        this.add.image(200, midY, TEX.storyMale).setScale(1.7).setDepth(6);
        break;
      }

      case 'after-1-9': {
        // Final rescue: vault frame behind, reunion, hearts, YOU FOUND HER! banner
        this.add.rectangle(GAME.WIDTH / 2, midY - 28, 220, 150, 0x1e1b4b, 0.7).setStrokeStyle(3, 0x7ef2d0).setDepth(3);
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
            const banner = this.add
              .text(GAME.WIDTH / 2, 125, 'YOU FOUND HER!', {
                fontFamily: GAME.FONT,
                fontSize: '42px',
                fontStyle: 'bold',
                color: '#ffe96b',
                stroke: '#090e1f',
                strokeThickness: 8,
              })
              .setOrigin(0.5)
              .setDepth(9)
              .setAlpha(0);
            this.tweens.add({ targets: banner, alpha: 1, duration: 500, delay: 1200 });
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
