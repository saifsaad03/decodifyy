import level11 from './world1/1-1.json';
import level12 from './world1/1-2.json';
import level13 from './world1/1-3.json';
import level14 from './world1/1-4.json';
import level15 from './world1/1-5.json';
import level16 from './world1/1-6.json';
import level17 from './world1/1-7.json';
import level18 from './world1/1-8.json';
import level19 from './world1/1-9.json';
import level110 from './world1/1-10.json';
import type { LevelDef } from '@/types';

export interface World {
  id: number;
  name: string;
  levels: LevelDef[];
}

export const WORLDS: World[] = [
  {
    id: 1,
    name: 'Cyberpunk Mystery',
    levels: [
      level11 as unknown as LevelDef,
      level12 as unknown as LevelDef,
      level13 as unknown as LevelDef,
      level14 as unknown as LevelDef,
      level15 as unknown as LevelDef,
      level16 as unknown as LevelDef,
      level17 as unknown as LevelDef,
      level18 as unknown as LevelDef,
      level19 as unknown as LevelDef,
      level110 as unknown as LevelDef,
    ],
  },
];

const runtimeLevels = new Map<string, LevelDef>();

/** Register a level that was built at runtime. Replaces any level with the same id. */
export function registerLevel(level: LevelDef): void {
  runtimeLevels.set(level.id, level);
}

export function allLevels(): LevelDef[] {
  return [...WORLDS.flatMap((world) => world.levels), ...runtimeLevels.values()];
}

export function getLevel(id: string): LevelDef | undefined {
  return allLevels().find((level) => level.id === id);
}

export function nextLevel(id: string): LevelDef | undefined {
  const levels = allLevels();
  const index = levels.findIndex((level) => level.id === id);
  return index >= 0 ? levels[index + 1] : undefined;
}

export function levelNumber(id: string): number {
  return allLevels().findIndex((level) => level.id === id) + 1;
}
