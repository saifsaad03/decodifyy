import { Player } from '@/entities/Player';
import type { GameScene } from '@/scenes/GameScene';

export interface PlayerSpec {
  texture: string;
  body: { width: number; height: number; offsetX: number; offsetY: number };
  slideBody?: { width: number; height: number; offsetX: number; offsetY: number };
  anims: {
    idle: number[];
    run: number[];
    jump: number[];
    fall: number[];
    hurt: number[];
    sprint?: number[];
    doubleJump?: number[];
    crouch?: number[];
    slideStart?: number[];
    slideLoop?: number[];
    slideEnd?: number[];
    sprintSlide?: number[];
    energyRush?: number[];
    death?: number[];
  };
  runFrameRate: number;
}

export const PLAYER_SPEC: PlayerSpec = {
  texture: 'hero',
  body: { width: 16, height: 24, offsetX: 8, offsetY: 5 },
  slideBody: { width: 18, height: 13, offsetX: 7, offsetY: 16 },
  anims: {
    idle: [0],
    run: [1, 2, 3, 4],
    jump: [5],
    fall: [6],
    hurt: [7],
    sprint: [8, 9],
    doubleJump: [10],
    crouch: [11],
    slideStart: [11],
    slideLoop: [12, 13],
    slideEnd: [11],
    sprintSlide: [12, 13],
    energyRush: [14, 8, 14, 9],
    death: [15],
  },
  runFrameRate: 12,
};

/** Swap this for your own subclass to change how the hero moves. */
export function createPlayer(scene: GameScene, x: number, y: number): Player {
  return new Player(scene, x, y, PLAYER_SPEC);
}
