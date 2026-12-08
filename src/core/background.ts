import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import type { Theme } from '@/types';

/**
 * Cyberpunk parallax backdrop: neon sun/moon, distant skyscrapers with glowing
 * windows, mid-ground cyber-towers, and neon clouds.
 */
export function createBackground(scene: Phaser.Scene, theme: Theme, widthPx: number): void {
  scene.cameras.main.setBackgroundColor(theme.sky);

  // Neon sun / moon, pinned to the camera.
  const sun = scene.add
    .graphics()
    .setScrollFactor(0)
    .setDepth(DEPTH.hills - 1);
  sun.fillStyle(theme.accent, 0.14);
  sun.fillCircle(GAME.WIDTH - 150, 110, 88);
  sun.fillStyle(theme.accent, 0.28);
  sun.fillCircle(GAME.WIDTH - 150, 110, 56);

  // Far cyber-city skyline
  const farWidth = widthPx * 0.25 + GAME.WIDTH;
  const far = scene.add.graphics().setScrollFactor(0.25).setDepth(DEPTH.hills);
  let seed = 13;
  for (let x = -40; x < farWidth + 200; x += 68) {
    seed = (seed * 17 + 7) % 97;
    const h = 110 + (seed % 140);
    const w = 48 + (seed % 26);
    const topY = GAME.HEIGHT - h;

    far.fillStyle(theme.hillFar, 1);
    far.fillRect(x, topY, w, h);

    // Neon roof trim
    far.fillStyle(theme.accent, 0.55);
    far.fillRect(x, topY, w, 3);

    // Glowing city windows
    far.fillStyle(theme.cloud, 0.35);
    for (let wy = topY + 12; wy < GAME.HEIGHT - 24; wy += 16) {
      for (let wx = x + 8; wx < x + w - 10; wx += 12) {
        if ((wx + wy) % 3 !== 0) {
          far.fillRect(wx, wy, 5, 7);
        }
      }
    }
  }

  // Near neon-lit silhouette towers
  const nearWidth = widthPx * 0.45 + GAME.WIDTH;
  const near = scene.add
    .graphics()
    .setScrollFactor(0.45)
    .setDepth(DEPTH.hills + 1);
  for (let x = 10; x < nearWidth + 200; x += 110) {
    seed = (seed * 19 + 11) % 89;
    const h = 75 + (seed % 95);
    const w = 74 + (seed % 32);
    const topY = GAME.HEIGHT - h;

    near.fillStyle(theme.hillNear, 1);
    near.fillRect(x, topY, w, h);

    // Neon vertical strip
    near.fillStyle(theme.accent, 0.45);
    near.fillRect(x + 4, topY + 6, 3, h - 12);
  }

  // Digital clouds / data streams
  const cloudWidth = widthPx * 0.1 + GAME.WIDTH;
  const clouds = scene.add.graphics().setScrollFactor(0.1).setDepth(DEPTH.clouds);
  clouds.fillStyle(theme.cloud, 0.35);
  let cseed = 3;
  for (let x = 0; x < cloudWidth + 300; x += 240) {
    const y = 65 + ((cseed = (cseed * 7 + 5) % 11) / 11) * 105;
    clouds.fillRoundedRect(x, y, 130, 18, 9);
    clouds.fillRoundedRect(x + 36, y - 10, 80, 14, 7);
  }
}
