import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { TEX } from '@/core/textures';
import type { Theme } from '@/types';

const BILLBOARD_WORDS = ['CYBER', 'BYTE', 'NEON', 'HACK', '0xFF'];

/**
 * Rich 3-layer Cyberpunk parallax backdrop:
 *  1. Far (0.15): atmospheric haze + distant megacity silhouettes
 *  2. Mid (0.35): skyscrapers with glowing/twinkling window grids & antennas
 *  3. Near (0.60): animated neon billboards, power cables, and floating data motes
 */
export function createBackground(scene: Phaser.Scene, theme: Theme, widthPx: number): void {
  scene.cameras.main.setBackgroundColor(theme.sky);

  // Subtle horizon glow band
  const haze = scene.add
    .rectangle(GAME.WIDTH / 2, GAME.HEIGHT - 70, GAME.WIDTH * 2, 180, theme.accent, 0.09)
    .setScrollFactor(0)
    .setDepth(DEPTH.hills - 3);
  haze.setBlendMode(Phaser.BlendModes.ADD);

  // Layer 1: Far hazy megacity silhouettes (0.15)
  const farWidth = widthPx * 0.15 + GAME.WIDTH;
  const far = scene.add.graphics().setScrollFactor(0.15).setDepth(DEPTH.hills - 1);
  let seed = 11;
  for (let x = -40; x < farWidth + 240; x += 58) {
    seed = (seed * 17 + 7) % 97;
    const h = 155 + (seed % 155);
    const w = 44 + (seed % 26);
    const topY = GAME.HEIGHT - h;
    far.fillStyle(theme.hillFar, 0.75);
    far.fillRect(x, topY, w, h);
    far.fillStyle(theme.accent, 0.25);
    far.fillRect(x, topY, w, 2);
  }

  // Layer 2: Mid skyscrapers with glowing window grids & antennas (0.35)
  const midWidth = widthPx * 0.35 + GAME.WIDTH;
  const mid = scene.add.graphics().setScrollFactor(0.35).setDepth(DEPTH.hills);
  const twinkleWindows: Phaser.GameObjects.Rectangle[] = [];
  for (let x = -20; x < midWidth + 240; x += 86) {
    seed = (seed * 19 + 13) % 89;
    const h = 120 + (seed % 130);
    const w = 62 + (seed % 26);
    const topY = GAME.HEIGHT - h;

    mid.fillStyle(theme.hillNear, 0.94);
    mid.fillRect(x, topY, w, h);
    mid.fillStyle(0x3be8ff, 0.6);
    mid.fillRect(x, topY, w, 3);

    if (seed % 2 === 0) {
      mid.fillStyle(0x94a3b8, 0.75);
      mid.fillRect(x + w / 2 - 1, topY - 24, 2, 24);
      mid.fillStyle(0xff3df0, 0.95);
      mid.fillCircle(x + w / 2, topY - 24, 2.5);
    }

    mid.fillStyle(theme.cloud, 0.4);
    for (let wy = topY + 12; wy < GAME.HEIGHT - 20; wy += 14) {
      for (let wx = x + 8; wx < x + w - 10; wx += 11) {
        if ((wx * 3 + wy) % 5 !== 0) {
          mid.fillRect(wx, wy, 5, 6);
        } else if ((wx + wy) % 7 === 0 && twinkleWindows.length < 30) {
          const win = scene.add
            .rectangle(wx + 2.5, wy + 3, 5, 6, 0xffe96b, 0.65)
            .setScrollFactor(0.35)
            .setDepth(DEPTH.hills);
          twinkleWindows.push(win);
        }
      }
    }
  }

  if (twinkleWindows.length > 0) {
    scene.tweens.add({
      targets: twinkleWindows,
      alpha: { from: 0.75, to: 0.15 },
      duration: 1400,
      yoyo: true,
      repeat: -1,
    });
  }

  // Layer 3: Near neon billboards & hanging cables (0.60)
  const nearWidth = widthPx * 0.6 + GAME.WIDTH;
  const near = scene.add.graphics().setScrollFactor(0.6).setDepth(DEPTH.hills + 1);
  const signs: Phaser.GameObjects.Container[] = [];
  for (let x = 60; x < nearWidth + 200; x += 220) {
    seed = (seed * 23 + 5) % 97;
    const postH = 100 + (seed % 50);
    const topY = GAME.HEIGHT - postH;

    near.fillStyle(0x0f172a, 0.88);
    near.fillRect(x, topY, 6, postH);
    near.lineStyle(1.5, 0x3be8ff, 0.32);
    near.beginPath();
    near.moveTo(x + 3, topY + 12);
    near.lineTo(x + 110, topY + 26);
    near.lineTo(x + 223, topY + 12);
    near.strokePath();

    // Animated neon billboard
    const signColor = seed % 2 === 0 ? 0xff3df0 : 0x3be8ff;
    const rect = scene.add.rectangle(0, 0, 52, 18, 0x090e1f, 0.85).setStrokeStyle(1.5, signColor, 0.9);
    const label = scene.add
      .text(0, 0, BILLBOARD_WORDS[seed % BILLBOARD_WORDS.length], {
        fontFamily: GAME.MONO,
        fontSize: '9px',
        fontStyle: 'bold',
        color: seed % 2 === 0 ? '#ff3df0' : '#3be8ff',
      })
      .setOrigin(0.5);
    const box = scene.add
      .container(x + 34, topY + 24, [rect, label])
      .setScrollFactor(0.6)
      .setDepth(DEPTH.hills + 1);
    signs.push(box);
  }

  if (signs.length > 0) {
    scene.tweens.add({
      targets: signs,
      alpha: { from: 0.9, to: 0.45 },
      duration: 950,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  // Digital clouds / data streams (0.10)
  const cloudWidth = widthPx * 0.1 + GAME.WIDTH;
  const clouds = scene.add.graphics().setScrollFactor(0.1).setDepth(DEPTH.clouds);
  clouds.fillStyle(theme.cloud, 0.25);
  let cseed = 3;
  for (let x = 0; x < cloudWidth + 300; x += 240) {
    const y = 75 + ((cseed = (cseed * 7 + 5) % 11) / 11) * 90;
    clouds.fillRoundedRect(x, y, 120, 14, 7);
    clouds.fillRoundedRect(x + 30, y - 8, 70, 11, 5);
  }

  // Subtle floating digital data motes (capped)
  if (scene.textures.exists(TEX.particle)) {
    const motes = scene.add.particles(0, 0, TEX.particle, {
      x: { min: 140, max: GAME.WIDTH - 140 },
      y: { min: 140, max: GAME.HEIGHT - 60 },
      lifespan: 2800,
      speedY: { min: -22, max: -8 },
      scale: { start: 0.45, end: 0 },
      alpha: { start: 0.45, end: 0 },
      maxParticles: 18,
      frequency: 260,
      tint: [0x3be8ff, 0xff3df0],
    });
    motes.setScrollFactor(0).setDepth(DEPTH.hills + 2);
  }
}
