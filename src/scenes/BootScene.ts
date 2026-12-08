import Phaser from 'phaser';
import { GAME, SCENES } from '@/config/game';
import { loadTuningOverrides } from '@/config/physics';
import { registerAnimations } from '@/core/animations';
import { createGameTextures, TEX } from '@/core/textures';
import { PLAYER_SPEC } from '@/content/player';
import { allLevels } from '@/levels/worlds';
import { gameState } from '@/systems/GameState';
import { save } from '@/systems/SaveManager';

/**
 * Boot: build the generated art and restore tuning, then move on.
 * Nothing is drawn here — this scene exists so the rest of the game can assume
 * textures already exist. Animations are registered at the end of preload, so
 * custom spritesheets have loaded by then.
 */
export class BootScene extends Phaser.Scene {
  constructor() {
    super(SCENES.BOOT);
  }

  create(): void {
    loadTuningOverrides();
    createGameTextures(this);
    this.scene.start(SCENES.PRELOAD);
  }
}

/**
 * Preload: the place to load external files.
 *
 * The starter has none, so this scene is instant. It is still here because
 * every workshop participant eventually adds a sprite, and this is where it
 * goes. See docs/CHARACTERS.md for the full draw → export → load walkthrough.
 */
export class PreloadScene extends Phaser.Scene {
  constructor() {
    super(SCENES.PRELOAD);
  }

  preload(): void {
    // Ready-made examples live in public/assets/demo-*.png. Uncomment to try
    // them before drawing your own (see docs/CHARACTERS.md).
    // this.load.spritesheet('demo-hero', 'assets/demo-hero.png', {
    //   frameWidth: 32,
    //   frameHeight: 32,
    // });
    // this.load.image('demo-npc', 'assets/demo-npc.png');
    // this.load.spritesheet('demo-enemy', 'assets/demo-enemy.png', {
    //   frameWidth: 32,
    //   frameHeight: 32,
    // });
    //
    // Your hero: an 8-frame strip, 32×32 per frame (256×32 total).
    // this.load.spritesheet('my-hero', 'assets/hero.png', {
    //   frameWidth: 32,
    //   frameHeight: 32,
    // });
    //
    // NPC or single sprite: a 32×32 PNG with a transparent background.
    // this.load.image('npc-smith', 'assets/npc-smith.png');
    //
    // Then point `PLAYER_SPEC.texture` (src/content/player.ts) or the level
    // object's `"texture"` at the new key.
  }

  create(): void {
    // Animations are registered *after* preload, so a custom hero sheet is
    // guaranteed to exist when the animation frames are resolved.
    registerAnimations(this, PLAYER_SPEC);
    this.scene.start(SCENES.STORY, {
      storyId: 'opening',
      playlist: [
        'after-1-1',
        'after-1-2',
        'after-1-3',
        'after-1-4',
        'after-1-5',
        'after-1-6',
        'after-1-7',
        'after-1-8',
        'after-1-9',
      ],
      nextScene: SCENES.TITLE,
    });
  }
}

export class TitleScene extends Phaser.Scene {
  private resetArmed = false;
  private statusToast?: Phaser.GameObjects.Text;

  constructor() {
    super(SCENES.TITLE);
  }

  create(): void {
    const centerX = GAME.WIDTH / 2;

    this.drawSkyAndMoon();
    this.drawCitySkyline();
    this.drawForegroundCliffs();
    this.drawAmbientParticles();

    this.drawTopBar();
    this.drawLogoHeader(centerX);
    this.drawCharacters();
    this.drawMenuButtons(centerX);
    this.drawBottomBar(centerX);

    this.input.keyboard?.on('keydown-ENTER', () => this.playLatest());
    this.input.keyboard?.on('keydown-SPACE', () => this.playLatest());
    this.input.keyboard?.on('keydown-R', () => this.resetProgress());
  }

  private drawSkyAndMoon(): void {
    const sky = this.add.graphics();
    const bands = [
      { y: 0, h: 135, c: 0x070d29 },
      { y: 135, h: 135, c: 0x0f1645 },
      { y: 270, h: 135, c: 0x1a1959 },
      { y: 405, h: 135, c: 0x261a66 },
    ];
    for (const band of bands) {
      sky.fillStyle(band.c, 1);
      sky.fillRect(0, band.y, GAME.WIDTH, band.h);
    }

    // Deterministic starfield & pixel sparkles
    const stars = [
      [42, 34, 2, 0xffffff], [95, 62, 1.5, 0x93c5fd], [218, 28, 2, 0x38bdf8],
      [285, 75, 1.5, 0xe0e7ff], [340, 32, 2, 0xc084fc], [412, 22, 1.5, 0xffffff],
      [560, 26, 2, 0x38bdf8], [628, 52, 1.5, 0xffffff], [712, 32, 2, 0xe879f9],
      [790, 88, 1.5, 0x93c5fd], [888, 92, 2, 0xffffff], [925, 146, 1.5, 0x38bdf8],
      [52, 198, 1.5, 0xc084fc], [248, 134, 2, 0xffffff], [692, 136, 2, 0x38bdf8],
      [182, 82, 1.5, 0xfef08a], [744, 72, 1.5, 0xfef08a],
    ] as const;
    for (const [x, y, r, color] of stars) {
      sky.fillStyle(color, 0.85);
      sky.fillCircle(x, y, r);
    }

    // Pixel sparkle crosses
    const sparkles = [
      [252, 54, 0x38bdf8],
      [666, 98, 0xe879f9],
      [818, 142, 0x38bdf8],
      [34, 412, 0x38bdf8],
    ] as const;
    for (const [sx, sy, sc] of sparkles) {
      sky.fillStyle(sc, 0.9);
      sky.fillRect(sx - 5, sy - 1, 10, 2);
      sky.fillRect(sx - 1, sy - 5, 2, 10);
      sky.fillStyle(0xffffff, 1);
      sky.fillRect(sx - 1, sy - 1, 2, 2);
    }

    // Glowing full moon (top-left)
    const moonX = 134;
    const moonY = 114;
    sky.fillStyle(0x60a5fa, 0.14);
    sky.fillCircle(moonX, moonY, 50);
    sky.fillStyle(0x93c5fd, 0.22);
    sky.fillCircle(moonX, moonY, 40);
    sky.fillStyle(0xdbeafe, 0.96);
    sky.fillCircle(moonX, moonY, 32);

    // Moon craters
    sky.fillStyle(0xbfdbfe, 0.85);
    sky.fillCircle(moonX - 10, moonY - 9, 6);
    sky.fillCircle(moonX + 11, moonY - 4, 4);
    sky.fillCircle(moonX - 4, moonY + 12, 5);
    sky.fillCircle(moonX + 9, moonY + 11, 3);
    sky.fillStyle(0x93c5fd, 0.55);
    sky.fillCircle(moonX - 16, moonY + 4, 3);

    // Stylized pixel clouds
    this.drawCloud(sky, 22, 142, 1.0);
    this.drawCloud(sky, 858, 108, 1.15);
  }

  private drawCloud(g: Phaser.GameObjects.Graphics, x: number, y: number, s: number): void {
    g.fillStyle(0x4c2b85, 0.78);
    g.fillRoundedRect(x, y + 14 * s, 94 * s, 22 * s, 10 * s);
    g.fillCircle(x + 26 * s, y + 14 * s, 16 * s);
    g.fillCircle(x + 52 * s, y + 10 * s, 20 * s);
    g.fillCircle(x + 76 * s, y + 16 * s, 13 * s);
    g.fillStyle(0x6d3bb5, 0.45);
    g.fillCircle(x + 50 * s, y + 8 * s, 14 * s);
  }

  private drawCitySkyline(): void {
    const g = this.add.graphics();

    // Far skyline silhouettes
    const farBuildings = [
      [0, 250, 56], [52, 224, 44], [98, 260, 54], [156, 210, 48],
      [208, 195, 42], [254, 240, 60], [318, 220, 46], [612, 232, 50],
      [668, 200, 46], [718, 178, 52], [774, 216, 48], [826, 242, 56],
      [884, 214, 76],
    ];
    for (const [bx, by, bw] of farBuildings) {
      g.fillStyle(0x111548, 0.95);
      g.fillRect(bx, by, bw, 480 - by);
      // Spire
      if (bw <= 52) {
        g.fillRect(bx + bw / 2 - 2, by - 18, 4, 18);
      }
    }

    // Near skyline buildings with neon windows & vertical strips
    const nearBuildings = [
      { x: 18, y: 270, w: 54, accent: 0x38bdf8 },
      { x: 84, y: 256, w: 46, accent: 0xc084fc },
      { x: 196, y: 230, w: 56, accent: 0x22d3ee },
      { x: 258, y: 205, w: 54, accent: 0x3b82f6 },
      { x: 318, y: 275, w: 48, accent: 0xe879f9 },
      { x: 604, y: 266, w: 46, accent: 0x38bdf8 },
      { x: 656, y: 238, w: 50, accent: 0xc084fc },
      { x: 716, y: 188, w: 60, accent: 0x22d3ee },
      { x: 786, y: 254, w: 48, accent: 0x38bdf8 },
      { x: 842, y: 234, w: 58, accent: 0xd946ef },
    ];

    for (const b of nearBuildings) {
      g.fillStyle(0x171b58, 1);
      g.fillRect(b.x, b.y, b.w, 485 - b.y);
      // Neon roof/edge trim
      g.fillStyle(b.accent, 0.75);
      g.fillRect(b.x, b.y, b.w, 3);
      g.fillRect(b.x + 2, b.y, 2, 140);

      // Lit window grid
      for (let wy = b.y + 12; wy < 415; wy += 11) {
        for (let wx = b.x + 8; wx < b.x + b.w - 8; wx += 9) {
          if ((wx + wy) % 3 !== 0) {
            g.fillStyle((wx + wy) % 5 === 0 ? 0xe879f9 : 0x38bdf8, 0.65);
            g.fillRect(wx, wy, 4, 6);
          }
        }
      }
    }

    // Horizon glow & bottom water reflection
    g.fillStyle(0x1e1b6b, 0.7);
    g.fillRect(0, 420, GAME.WIDTH, 120);
    g.fillStyle(0x0b1742, 0.92);
    g.fillRect(190, 456, 580, 84);

    // Water reflection ripples
    for (let ry = 468; ry < 534; ry += 10) {
      const rw = 160 + ((ry * 7) % 140);
      g.fillStyle(0x38bdf8, 0.25);
      g.fillRect(GAME.WIDTH / 2 - rw / 2, ry, rw, 2);
    }
  }

  private drawForegroundCliffs(): void {
    const g = this.add.graphics();
    const cliffTopY = 376;

    // Left cliff
    g.fillStyle(0x131438, 1);
    g.fillRect(0, cliffTopY, 218, GAME.HEIGHT - cliffTopY);
    g.fillRect(218, cliffTopY + 26, 22, GAME.HEIGHT - cliffTopY - 26);
    // Rock facets
    g.fillStyle(0x23255e, 1);
    g.fillRect(12, cliffTopY + 18, 64, 34);
    g.fillRect(94, cliffTopY + 32, 78, 42);
    g.fillRect(36, cliffTopY + 70, 96, 46);
    g.fillStyle(0x312e81, 0.85);
    g.fillRect(156, cliffTopY + 14, 48, 28);
    // Cyan/teal moss top edge
    g.fillStyle(0x2dd4bf, 1);
    g.fillRect(0, cliffTopY, 220, 7);
    g.fillStyle(0x38bdf8, 0.75);
    g.fillRect(0, cliffTopY + 7, 214, 4);
    // Grass tufts
    g.fillStyle(0x4ade80, 1);
    g.fillRect(28, cliffTopY - 5, 4, 5);
    g.fillRect(34, cliffTopY - 8, 4, 8);
    g.fillRect(58, cliffTopY - 4, 3, 4);
    // Left crystal cluster
    this.drawCrystalCluster(g, 184, cliffTopY);

    // Right cliff
    const rx = 742;
    g.fillStyle(0x131438, 1);
    g.fillRect(rx, cliffTopY, GAME.WIDTH - rx, GAME.HEIGHT - cliffTopY);
    g.fillRect(rx - 22, cliffTopY + 26, 22, GAME.HEIGHT - cliffTopY - 26);
    // Rock facets
    g.fillStyle(0x23255e, 1);
    g.fillRect(rx + 28, cliffTopY + 20, 72, 36);
    g.fillRect(rx + 116, cliffTopY + 36, 78, 42);
    g.fillRect(rx + 56, cliffTopY + 74, 96, 46);
    g.fillStyle(0x312e81, 0.85);
    g.fillRect(rx + 6, cliffTopY + 14, 44, 28);
    // Cyan/teal moss top edge
    g.fillStyle(0x2dd4bf, 1);
    g.fillRect(rx - 2, cliffTopY, GAME.WIDTH - rx + 2, 7);
    g.fillStyle(0x38bdf8, 0.75);
    g.fillRect(rx + 4, cliffTopY + 7, GAME.WIDTH - rx - 4, 4);
    // Grass tufts
    g.fillStyle(0x4ade80, 1);
    g.fillRect(904, cliffTopY - 6, 4, 6);
    g.fillRect(910, cliffTopY - 9, 4, 9);
    g.fillRect(884, cliffTopY - 4, 3, 4);
    // Right crystal cluster
    this.drawCrystalCluster(g, 774, cliffTopY);
  }

  private drawCrystalCluster(g: Phaser.GameObjects.Graphics, cx: number, groundY: number): void {
    // Soft glow behind crystals
    g.fillStyle(0xd946ef, 0.22);
    g.fillCircle(cx, groundY - 14, 24);
    // Main center crystal
    g.fillStyle(0xc026d3, 1);
    g.fillTriangle(cx - 8, groundY, cx + 8, groundY, cx, groundY - 32);
    g.fillStyle(0xf0abfc, 0.9);
    g.fillTriangle(cx - 4, groundY, cx + 2, groundY, cx, groundY - 30);
    // Left shard
    g.fillStyle(0x9333ea, 1);
    g.fillTriangle(cx - 16, groundY, cx - 5, groundY, cx - 13, groundY - 20);
    // Right shard
    g.fillStyle(0xe879f9, 1);
    g.fillTriangle(cx + 5, groundY, cx + 16, groundY, cx + 13, groundY - 18);
  }

  private drawAmbientParticles(): void {
    this.add.particles(0, 0, TEX.particle, {
      x: { min: 0, max: GAME.WIDTH },
      y: { min: 0, max: GAME.HEIGHT },
      lifespan: 3400,
      speedY: { min: -22, max: -6 },
      scale: { start: 0.55, end: 0 },
      alpha: { start: 0.45, end: 0 },
      tint: [0x38bdf8, 0xe879f9, 0xfef08a],
      frequency: 190,
    });
  }

  private drawTopBar(): void {
    // Top-left: Welcome Back! / Player pill
    const profileG = this.add.graphics();
    profileG.fillStyle(0x0b1437, 0.88);
    profileG.fillRoundedRect(18, 16, 174, 44, 12);
    profileG.lineStyle(1.5, 0x38bdf8, 0.72);
    profileG.strokeRoundedRect(18, 16, 174, 44, 12);

    // Gamepad icon
    profileG.fillStyle(0x38bdf8, 1);
    profileG.fillRoundedRect(29, 30, 26, 16, 6);
    profileG.fillStyle(0x0b1437, 1);
    profileG.fillRect(35, 36, 6, 2);
    profileG.fillRect(37, 34, 2, 6);
    profileG.fillCircle(48, 35, 1.8);
    profileG.fillCircle(51, 39, 1.8);

    this.add.text(64, 23, 'Welcome Back!', {
      fontFamily: GAME.FONT,
      fontSize: '10px',
      color: '#93c5fd',
    });
    this.add.text(64, 36, 'Player', {
      fontFamily: GAME.FONT,
      fontSize: '15px',
      fontStyle: 'bold',
      color: '#ffffff',
    });
    this.add.text(168, 36, '⌄', {
      fontFamily: GAME.FONT,
      fontSize: '16px',
      color: '#93c5fd',
    });

    // Top-right action cards: Achievements, Settings, Quit
    this.createTopIconCard(782, 39, 'Achievements', 'trophy', () => {
      this.showToast('Complete levels & collect coins to earn achievements!', '#fde047');
    });
    this.createTopIconCard(848, 39, 'Settings', 'gear', () => {
      this.scene.start(SCENES.SETTINGS, { returnTo: SCENES.TITLE });
    });
    this.createTopIconCard(914, 39, 'Quit', 'quit', () => {
      this.showToast('Thanks for playing Decodify! Press PLAY to jump in.', '#f472b6');
    });
  }

  private createTopIconCard(
    x: number,
    y: number,
    label: string,
    icon: 'trophy' | 'gear' | 'quit',
    onClick: () => void,
  ): void {
    const w = 56;
    const h = 54;
    const container = this.add.container(x, y);
    const bg = this.add.graphics();
    const drawBg = (hover: boolean) => {
      bg.clear();
      bg.fillStyle(hover ? 0x162458 : 0x0c153a, 0.9);
      bg.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
      bg.lineStyle(1.5, hover ? 0x38bdf8 : 0x6366f1, hover ? 1 : 0.75);
      bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
    };
    drawBg(false);

    const iconG = this.add.graphics();
    if (icon === 'trophy') {
      iconG.fillStyle(0xfacc15, 1);
      iconG.fillRoundedRect(-8, -16, 16, 12, 3);
      iconG.fillRect(-3, -4, 6, 4);
      iconG.fillRect(-7, 0, 14, 3);
      iconG.lineStyle(2, 0xfacc15, 1);
      iconG.strokeCircle(-9, -11, 3);
      iconG.strokeCircle(9, -11, 3);
    } else if (icon === 'gear') {
      iconG.fillStyle(0x38bdf8, 1);
      iconG.fillCircle(0, -8, 8);
      for (let a = 0; a < 8; a++) {
        const rad = (a * Math.PI) / 4;
        iconG.fillRect(Math.cos(rad) * 9 - 2, -8 + Math.sin(rad) * 9 - 2, 4, 4);
      }
      iconG.fillStyle(0x0c153a, 1);
      iconG.fillCircle(0, -8, 3.5);
    } else {
      iconG.lineStyle(2, 0xf472b6, 1);
      iconG.strokeRoundedRect(-9, -17, 16, 18, 3);
      iconG.fillStyle(0xf472b6, 1);
      iconG.fillRect(-2, -9, 9, 2.5);
      iconG.fillTriangle(5, -13, 5, -3, 11, -8);
    }

    const txt = this.add
      .text(0, 16, label, {
        fontFamily: GAME.FONT,
        fontSize: '9px',
        color: '#dbeafe',
      })
      .setOrigin(0.5);

    container.add([bg, iconG, txt]);
    container.setSize(w, h);
    container.setInteractive({ useHandCursor: true });
    container.on('pointerover', () => {
      drawBg(true);
      container.setScale(1.04);
    });
    container.on('pointerout', () => {
      drawBg(false);
      container.setScale(1);
    });
    container.on('pointerdown', onClick);
  }

  private drawLogoHeader(centerX: number): void {
    const g = this.add.graphics();

    // Cyan-to-magenta swoosh ring behind DECODIFY
    g.lineStyle(6, 0x22d3ee, 0.85);
    g.beginPath();
    g.arc(centerX, 92, 168, Phaser.Math.DegToRad(156), Phaser.Math.DegToRad(208), false);
    g.strokePath();

    g.lineStyle(5, 0xd946ef, 0.8);
    g.beginPath();
    g.arc(centerX, 92, 168, Phaser.Math.DegToRad(-28), Phaser.Math.DegToRad(20), false);
    g.strokePath();

    // Floating pixel squares near swoosh
    g.fillStyle(0x38bdf8, 0.9);
    g.fillRect(centerX - 186, 62, 6, 6);
    g.fillRect(centerX - 166, 128, 5, 5);
    g.fillStyle(0xe879f9, 0.9);
    g.fillRect(centerX + 178, 54, 6, 6);
    g.fillRect(centerX + 162, 118, 7, 7);

    // Golden padlock icon above DECODIFY
    g.fillStyle(0xf59e0b, 0.24);
    g.fillCircle(centerX, 40, 26);
    g.lineStyle(4, 0xfde047, 1);
    g.strokeCircle(centerX, 30, 8);
    g.fillStyle(0xfacc15, 1);
    g.fillRoundedRect(centerX - 12, 32, 24, 19, 4);
    g.lineStyle(2, 0x78350f, 0.8);
    g.strokeRoundedRect(centerX - 12, 32, 24, 19, 4);
    g.fillStyle(0x1e1b4b, 1);
    g.fillCircle(centerX, 40, 3);
    g.fillRect(centerX - 1.5, 41, 3, 5);

    // Main DECODIFY logo
    const logo = this.add
      .text(centerX, 96, 'DECODIFY', {
        fontFamily: GAME.FONT,
        fontSize: '68px',
        fontStyle: 'bold',
        color: '#f8fafc',
        stroke: '#2e1065',
        strokeThickness: 10,
      })
      .setOrigin(0.5)
      .setShadow(0, 4, '#38bdf8', 16);

    this.tweens.add({
      targets: logo,
      y: 91,
      duration: 1600,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Subtitle: DECODE: THE LAST JOURNEY (with dash accents)
    g.fillStyle(0x93c5fd, 0.75);
    g.fillRect(centerX - 190, 149, 28, 2);
    g.fillRect(centerX + 162, 149, 28, 2);

    this.add
      .text(centerX, 150, 'DECODE: THE LAST JOURNEY', {
        fontFamily: GAME.FONT,
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#f1f5f9',
        letterSpacing: 3,
      })
      .setOrigin(0.5)
      .setShadow(0, 0, '#38bdf8', 8);

    // Tagline pill: Decode • Explore • Escape
    g.fillStyle(0x091438, 0.9);
    g.fillRoundedRect(centerX - 124, 168, 248, 26, 13);
    g.lineStyle(1.5, 0x38bdf8, 0.65);
    g.strokeRoundedRect(centerX - 124, 168, 248, 26, 13);

    this.add
      .text(centerX - 68, 181, 'Decode', {
        fontFamily: GAME.FONT,
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#38bdf8',
      })
      .setOrigin(0.5);
    this.add
      .text(centerX - 30, 181, '•', {
        fontFamily: GAME.FONT,
        fontSize: '13px',
        color: '#94a3b8',
      })
      .setOrigin(0.5);
    this.add
      .text(centerX + 6, 181, 'Explore', {
        fontFamily: GAME.FONT,
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#38bdf8',
      })
      .setOrigin(0.5);
    this.add
      .text(centerX + 43, 181, '•', {
        fontFamily: GAME.FONT,
        fontSize: '13px',
        color: '#94a3b8',
      })
      .setOrigin(0.5);
    this.add
      .text(centerX + 77, 181, 'Escape', {
        fontFamily: GAME.FONT,
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#c084fc',
      })
      .setOrigin(0.5);
  }

  private drawCharacters(): void {
    // Male hero on left cliff
    const male = this.add.sprite(118, 322, TEX.storyMale).setScale(1.85);
    this.tweens.add({
      targets: male,
      y: 316,
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    this.drawSpeechBubble(118, 232, 'Are you ready?');

    // Female companion on right cliff
    const female = this.add.sprite(GAME.WIDTH - 118, 322, TEX.storyFemale).setScale(1.85);
    this.tweens.add({
      targets: female,
      y: 316,
      duration: 980,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    this.drawSpeechBubble(GAME.WIDTH - 118, 232, "Let's Decode!", true);
  }

  private drawSpeechBubble(x: number, y: number, text: string, withHeart = false): void {
    const w = withHeart ? 124 : 114;
    const h = 28;
    const g = this.add.graphics();
    g.fillStyle(0x0a1333, 0.92);
    g.fillRoundedRect(x - w / 2, y - h / 2, w, h, 6);
    g.lineStyle(1.5, 0x93c5fd, 0.85);
    g.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 6);

    // Speech pointer
    g.fillStyle(0x0a1333, 1);
    g.fillTriangle(x - 6, y + h / 2 - 1, x + 6, y + h / 2 - 1, x, y + h / 2 + 8);
    g.lineStyle(1.5, 0x93c5fd, 0.85);
    g.lineBetween(x - 6, y + h / 2, x, y + h / 2 + 8);
    g.lineBetween(x + 6, y + h / 2, x, y + h / 2 + 8);

    if (withHeart) {
      this.add
        .text(x - 8, y, text, {
          fontFamily: GAME.FONT,
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#f8fafc',
        })
        .setOrigin(0.5);
      this.add
        .text(x + 44, y, '♥', {
          fontFamily: GAME.FONT,
          fontSize: '13px',
          color: '#f472b6',
        })
        .setOrigin(0.5);
    } else {
      this.add
        .text(x, y, text, {
          fontFamily: GAME.FONT,
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#f8fafc',
        })
        .setOrigin(0.5);
    }
  }

  private drawMenuButtons(centerX: number): void {
    // Decorative starburst rays beside PLAY button
    const rays = this.add.graphics();
    rays.lineStyle(2.5, 0xfef08a, 0.9);
    const playY = 242;
    const leftX = centerX - 142;
    const rightX = centerX + 142;
    // Left rays
    rays.lineBetween(leftX, playY, leftX - 16, playY);
    rays.lineBetween(leftX + 2, playY - 10, leftX - 12, playY - 16);
    rays.lineBetween(leftX + 2, playY + 10, leftX - 12, playY + 16);
    // Right rays
    rays.lineBetween(rightX, playY, rightX + 16, playY);
    rays.lineBetween(rightX - 2, playY - 10, rightX + 12, playY - 16);
    rays.lineBetween(rightX - 2, playY + 10, rightX + 12, playY + 16);

    // Primary PLAY button
    this.createMenuPill(centerX, playY, 248, 50, 'PLAY', 'play', true, () => this.playLatest());

    // Secondary buttons
    this.createMenuPill(centerX, 304, 230, 38, 'LEVEL SELECT', 'levels', false, () =>
      this.scene.start(SCENES.LEVEL_SELECT),
    );
    this.createMenuPill(centerX, 350, 230, 38, 'SETTINGS', 'gear', false, () =>
      this.scene.start(SCENES.SETTINGS, { returnTo: SCENES.TITLE }),
    );
    this.createMenuPill(centerX, 396, 230, 38, 'CREDITS', 'coins', false, () =>
      this.scene.start(SCENES.CREDITS),
    );
  }

  private createMenuPill(
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    icon: 'play' | 'levels' | 'gear' | 'coins',
    primary: boolean,
    onClick: () => void,
  ): void {
    const container = this.add.container(x, y);
    const bg = this.add.graphics();

    const drawPill = (hover: boolean) => {
      bg.clear();
      if (primary) {
        bg.fillStyle(hover ? 0xa855f7 : 0x8b5cf6, 0.28);
        bg.fillRoundedRect(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8, h / 2 + 4);
        bg.fillGradientStyle(
          hover ? 0x9333ea : 0x7e22ce,
          hover ? 0xd946ef : 0xa855f7,
          hover ? 0x7e22ce : 0x6b21a8,
          hover ? 0xc026d3 : 0x9333ea,
          1,
        );
        bg.fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
        bg.lineStyle(2, hover ? 0xffffff : 0xe9d5ff, 0.95);
        bg.strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);
      } else {
        bg.fillStyle(hover ? 0x16295c : 0x0d1b45, 0.94);
        bg.fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
        bg.lineStyle(1.5, hover ? 0x38bdf8 : 0x3b82f6, hover ? 1 : 0.72);
        bg.strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);
      }
    };
    drawPill(false);

    const iconG = this.add.graphics();
    if (icon === 'play') {
      iconG.fillStyle(0xffffff, 1);
      iconG.fillTriangle(-44, -10, -44, 10, -26, 0);
    } else if (icon === 'levels') {
      iconG.fillStyle(0x38bdf8, 1);
      iconG.fillRect(-76, 1, 4, 7);
      iconG.fillRect(-70, -4, 4, 12);
      iconG.fillRect(-64, -8, 4, 16);
    } else if (icon === 'gear') {
      iconG.fillStyle(0x38bdf8, 1);
      iconG.fillCircle(-68, 0, 7);
      for (let a = 0; a < 6; a++) {
        const rad = (a * Math.PI) / 3;
        iconG.fillRect(-68 + Math.cos(rad) * 8 - 1.5, Math.sin(rad) * 8 - 1.5, 3, 3);
      }
      iconG.fillStyle(0x0d1b45, 1);
      iconG.fillCircle(-68, 0, 3);
    } else {
      iconG.fillStyle(0xfacc15, 1);
      iconG.fillEllipse(-68, -4, 12, 5);
      iconG.fillEllipse(-68, 1, 12, 5);
      iconG.fillEllipse(-68, 6, 12, 5);
      iconG.lineStyle(1, 0x92400e, 0.8);
      iconG.strokeEllipse(-68, -4, 12, 5);
    }

    const txt = this.add
      .text(primary ? 12 : 8, 0, label, {
        fontFamily: GAME.FONT,
        fontSize: primary ? '23px' : '15px',
        fontStyle: 'bold',
        color: '#ffffff',
        letterSpacing: primary ? 2 : 1,
      })
      .setOrigin(0.5);

    container.add([bg, iconG, txt]);
    container.setSize(w, h);
    container.setInteractive({ useHandCursor: true });
    container.on('pointerover', () => {
      drawPill(true);
      container.setScale(1.03);
    });
    container.on('pointerout', () => {
      drawPill(false);
      container.setScale(1);
    });
    container.on('pointerdown', () => {
      container.setScale(0.98);
      onClick();
    });
  }

  private drawBottomBar(centerX: number): void {
    const g = this.add.graphics();

    // Bottom-left angled purple banner: "A New Adventure Awaits You!"
    const banner = this.add.container(94, 502);
    const bannerBg = this.add.graphics();
    bannerBg.fillGradientStyle(0x6b21a8, 0xc026d3, 0x581c87, 0x9333ea, 0.96);
    bannerBg.fillRoundedRect(-118, -32, 236, 70, 10);
    bannerBg.lineStyle(2, 0xd8b4fe, 0.8);
    bannerBg.strokeRoundedRect(-118, -32, 236, 70, 10);

    const t1 = this.add
      .text(-10, -8, 'A New Adventure', {
        fontFamily: GAME.FONT,
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    const t2 = this.add
      .text(-16, 12, 'Awaits You!', {
        fontFamily: GAME.FONT,
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#fde047',
      })
      .setOrigin(0.5);
    banner.add([bannerBg, t1, t2]);
    banner.setAngle(-5);

    // Bottom-center 3-column feature bar
    const barW = 436;
    const barH = 54;
    const barY = 492;
    g.fillStyle(0x091338, 0.9);
    g.fillRoundedRect(centerX - barW / 2, barY - barH / 2, barW, barH, 12);
    g.lineStyle(1.5, 0x38bdf8, 0.72);
    g.strokeRoundedRect(centerX - barW / 2, barY - barH / 2, barW, barH, 12);

    // Column dividers
    g.lineStyle(1, 0x38bdf8, 0.3);
    g.lineBetween(centerX - 72, barY - 16, centerX - 72, barY + 16);
    g.lineBetween(centerX + 72, barY - 16, centerX + 72, barY + 16);

    // Feature 1: Lightning + Challenging Levels
    const f1X = centerX - 144;
    g.fillStyle(0xfacc15, 1);
    g.fillTriangle(f1X - 32, barY - 11, f1X - 40, barY + 1, f1X - 33, barY + 1);
    g.fillTriangle(f1X - 30, barY - 1, f1X - 36, barY + 12, f1X - 27, barY - 1);
    this.add
      .text(f1X + 4, barY, 'Challenging\nLevels', {
        fontFamily: GAME.FONT,
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#e2e8f0',
        align: 'center',
      })
      .setOrigin(0.5);

    // Feature 2: Diamond + Exciting Gameplay
    const f2X = centerX;
    g.fillStyle(0x38bdf8, 1);
    g.fillTriangle(f2X - 42, barY - 4, f2X - 24, barY - 4, f2X - 33, barY + 10);
    g.fillStyle(0xbae6fd, 1);
    g.fillRect(f2X - 39, barY - 9, 12, 5);
    this.add
      .text(f2X + 8, barY, 'Exciting\nGameplay', {
        fontFamily: GAME.FONT,
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#e2e8f0',
        align: 'center',
      })
      .setOrigin(0.5);

    // Feature 3: Crown + Reach the Top Score
    const f3X = centerX + 144;
    g.fillStyle(0xfacc15, 1);
    g.fillRect(f3X - 44, barY + 2, 18, 5);
    g.fillTriangle(f3X - 44, barY + 2, f3X - 44, barY - 8, f3X - 38, barY + 2);
    g.fillTriangle(f3X - 38, barY + 2, f3X - 35, barY - 10, f3X - 32, barY + 2);
    g.fillTriangle(f3X - 32, barY + 2, f3X - 26, barY - 8, f3X - 26, barY + 2);
    this.add
      .text(f3X + 12, barY, 'Reach the\nTop Score', {
        fontFamily: GAME.FONT,
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#e2e8f0',
        align: 'center',
      })
      .setOrigin(0.5);

    // Bottom-right: "Play Now!"
    this.add
      .text(872, 494, 'Play Now!', {
        fontFamily: GAME.FONT,
        fontSize: '26px',
        fontStyle: 'bold italic',
        color: '#f472b6',
        stroke: '#701a75',
        strokeThickness: 6,
      })
      .setOrigin(0.5)
      .setAngle(-8)
      .setShadow(0, 0, '#e879f9', 14);
  }

  private showToast(message: string, color = '#dbe7ff'): void {
    this.statusToast?.destroy();
    this.statusToast = this.add
      .text(GAME.WIDTH / 2, 442, message, {
        fontFamily: GAME.MONO,
        fontSize: '12px',
        color,
        backgroundColor: '#091338',
        padding: { x: 10, y: 4 },
      })
      .setOrigin(0.5)
      .setDepth(50);

    this.time.delayedCall(2500, () => {
      this.statusToast?.destroy();
      this.statusToast = undefined;
    });
  }

  private playLatest(): void {
    const levels = allLevels();
    const unlocked = levels.filter((l) => save.isUnlocked(l.id));
    const target = unlocked[unlocked.length - 1] ?? levels[0];
    if (target) {
      gameState.startRun(target.id);
      this.scene.start(SCENES.GAME, { levelId: target.id });
    } else {
      this.scene.start(SCENES.LEVEL_SELECT);
    }
  }

  private resetProgress(): void {
    if (!this.resetArmed) {
      this.resetArmed = true;
      this.showToast('Press R again to erase saved progress', '#ffb4b4');
      this.time.delayedCall(2500, () => {
        this.resetArmed = false;
      });
      return;
    }

    save.reset();
    this.resetArmed = false;
    this.showToast('Progress erased.', '#b7f0c8');
  }
}
