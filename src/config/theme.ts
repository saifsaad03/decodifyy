import type { Theme, ThemeName } from '@/types';

/**
 * Visual themes. A level picks one with `"theme": "cave"`.
 *
 * Colours are plain numbers so you can pass them straight to Phaser.
 * Add a theme here and it is instantly usable in any level JSON.
 */
export const THEMES: Record<ThemeName, Theme> = {
  // TODO(workshop): add your own theme here (challenge 7).
  meadow: {
    sky: 0x7dc4e8,
    hillFar: 0x9fd39a,
    hillNear: 0x6fb56a,
    cloud: 0xf6fbff,
    accent: 0x3f8f4a,
  },
  cave: {
    sky: 0x191a2b,
    hillFar: 0x2b2d46,
    hillNear: 0x3a3d5c,
    cloud: 0x4b4e73,
    accent: 0x8f7bd8,
  },
  dusk: {
    sky: 0x3b2b57,
    hillFar: 0x5b3f74,
    hillNear: 0x7c4f7e,
    cloud: 0xf0b8a8,
    accent: 0xe38f5c,
  },
  cyber: {
    sky: 0x0b0d1f,
    hillFar: 0x161b3d,
    hillNear: 0x222959,
    cloud: 0x3be8ff,
    accent: 0xff3df0,
  },
  night: {
    sky: 0x090f24,
    hillFar: 0x142042,
    hillNear: 0x1f315e,
    cloud: 0x7fa4e8,
    accent: 0x62f5ff,
  },
  winter: {
    sky: 0x1a2c47,
    hillFar: 0x334d70,
    hillNear: 0x4f6d94,
    cloud: 0xe6f4ff,
    accent: 0x9ef0ff,
  },
};

export function resolveTheme(name?: string): Theme {
  if (name && name in THEMES) return THEMES[name as ThemeName];
  return THEMES.meadow;
}
