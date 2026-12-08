import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import type { Theme } from '@/types';

/**
 * 3-layer Cyberpunk parallax backdrop:
 *  1. Far (0.15): atmospheric haze + distant megacity silhouettes
 *  2. Mid (0.35): skyscrapers with glowing window grids & rooftop antennas
 *  3. Near (0.60): neon signs (flickering), hanging cables, and subtle vignette
 */
export function createBackground(scene: Phaser.Scene, theme: Theme, widthPx: number): void {
  scene.cameras.main.setBackgroundColor(theme.sky);

  // Subtle horizon glow band
  const haze = scene.add
    .rectangle(GAME.WIDTH / 2, GAME.HEIGHT - 70, GAME.WIDTH * 2, 180, theme.accent, 0.08)
    .setScrollFactor(0)
    .setDepth(DEPTH.hills - 3);
  haze.setBlendMode(Phaser.BlendModes.ADD);

  // Layer 1: Far hazy megacity silhouettes (0.15)
  const farWidth = widthPx * 0.15 + GAME.WIDTH;
  const far = scene.add.graphics().setScrollFactor(0.15).setDepth(DEPTH.hills - 1);
  let seed = 11;
  for (let x = -40; x < farWidth + 240; x += 62) {
    seed = (seed * 17 + 7) % 97;
    const h = 150 + (seed % 150);
    const w = 46 + (seed % 26);
    const topY = GAME.HEIGHT - h;
    far.fillStyle(theme.hillFar, 0.72);
    far.fillRect(x, topY, w, h);
    far.fillStyle(theme.accent, 0.25);
    far.fillRect(x, topY, w, 2);
  }

  // Layer 2: Mid skyscrapers with glowing window grids & antennas (0.35)
  const midWidth = widthPx * 0.35 + GAME.WIDTH;
  const mid = scene.add.graphics().setScrollFactor(0.35).setDepth(DEPTH.hills);
  for (let x = -20; x < midWidth + 240; x += 88) {
    seed = (seed * 19 + 13) % 89;
    const h = 115 + (seed % 125);
    const w = 62 + (seed % 26);
    const topY = GAME.HEIGHT - h;

    mid.fillStyle(theme.hillNear, 0.92);
    mid.fillRect(x, topY, w, h);
    mid.fillStyle(0x3be8ff, 0.55);
    mid.fillRect(x, topY, w, 3);

    // Rooftop antenna
    if (seed % 2 === 0) {
      mid.fillStyle(0x94a3b8, 0.7);
      mid.fillRect(x + w / 2 - 1, topY - 22, 2, 22);
      mid.fillStyle(0xff3df0, 0.9);
      mid.fillCircle(x + w / 2, topY - 22, 2.5);
    }

    // Glowing window grid
    mid.fillStyle(theme.cloud, 0.42);
    for (let wy = topY + 12; wy < GAME.HEIGHT - 20; wy += 14) {
      for (let wx = x + 8; wx < x + w - 10; wx += 11) {
        if ((wx * 3 + wy) % 5 !== 0) {
          mid.fillRect(wx, wy, 5, 6);
        }
      }
    }
  }

  // Layer 3: Near neon signs & hanging cables (0.60)
  const nearWidth = widthPx * 0.6 + GAME.WIDTH;
  const near = scene.add.graphics().setScrollFactor(0.6).setDepth(DEPTH.hills + 1);
  const signs: Phaser.GameObjects.Rectangle[] = [];
  for (let x = 60; x < nearWidth + 200; x += 220) {
    seed = (seed * 23 + 5) % 97;
    const postH = 95 + (seed % 50);
    const topY = GAME.HEIGHT - postH;

    // Cyber pole + hanging cable to next pole
    near.fillStyle(0x0f172a, 0.85);
    near.fillRect(x, topY, 6, postH);
    near.lineStyle(1.5, 0x3be8ff, 0.3);
    near.beginPath();
    near.moveTo(x + 3, topY + 12);
    near.lineTo(x + 110, topY + 26);
    near.lineTo(x + 223, topY + 12);
    near.strokePath();

    // Animated flickering neon sign
    const signColor = seed % 2 === 0 ? 0xff3df0 : 0x3be8ff;
    const sign = scene.add
      .rectangle(x + 24, topY + 24, 34, 14, signColor, 0.65)
      .setScrollFactor(0.6)
      .setDepth(DEPTH.hills + 1);
    sign.setStrokeStyle(1.5, 0xffffff, 0.6);
    signs.push(sign);
  }

  if (signs.length > 0) {
    scene.tweens.add({
      targets: signs,
      alpha: { from: 0.75, to: 0.25 },
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  // Digital clouds / data streams (0.10)
  const cloudWidth = widthPx * 0.1 + GAME.WIDTH;
  const clouds = scene.add.graphics().setScrollFactor(0.1).setDepth(DEPTH.clouds);
  clouds.fillStyle(theme.cloud, 0.28);
  let cseed = 3;
  for (let x = 0; x < cloudWidth + 300; x += 240) {
    const y = 75 + ((cseed = (cseed * 7 + 5) % 11) / 11) * 90;
    clouds.fillRoundedRect(x, y, 120, 14, 7);
    clouds.fillRoundedRect(x + 30, y - 8, 70, 11, 5);
  }
}
