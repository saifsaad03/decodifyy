import Phaser from 'phaser';
import { TEX } from '@/core/textures';
import type { PlayerSpec } from '@/content/player';

/**
 * Animation definitions, built from the player spec so that swapping the hero
 * sheet is a data change rather than a code change.
 */
export function registerAnimations(scene: Phaser.Scene, spec: PlayerSpec): void {
  const frames = (indices: number[]) => indices.map((frame) => ({ key: spec.texture, frame }));

  create(scene, 'player-idle', frames(spec.anims.idle), 3, -1);
  create(scene, 'player-run', frames(spec.anims.run), spec.runFrameRate, -1);
  create(scene, 'player-jump', frames(spec.anims.jump), 1, 0);
  create(scene, 'player-fall', frames(spec.anims.fall), 1, 0);
  create(scene, 'player-hurt', frames(spec.anims.hurt), 1, 0);
  create(scene, 'player-sprint', frames(spec.anims.sprint ?? spec.anims.run), 16, -1);
  create(scene, 'player-double-jump', frames(spec.anims.doubleJump ?? spec.anims.jump), 10, 0);
  create(scene, 'player-crouch', frames(spec.anims.crouch ?? spec.anims.idle), 2, -1);
  create(scene, 'player-slide-start', frames(spec.anims.slideStart ?? spec.anims.crouch ?? spec.anims.idle), 12, 0);
  create(scene, 'player-slide-loop', frames(spec.anims.slideLoop ?? spec.anims.crouch ?? spec.anims.idle), 10, -1);
  create(scene, 'player-slide-end', frames(spec.anims.slideEnd ?? spec.anims.crouch ?? spec.anims.idle), 12, 0);
  create(scene, 'player-sprint-slide', frames(spec.anims.sprintSlide ?? spec.anims.slideLoop ?? spec.anims.idle), 16, -1);
  create(scene, 'player-energy-rush', frames(spec.anims.energyRush ?? spec.anims.sprint ?? spec.anims.run), 18, -1);
  create(scene, 'player-death', frames(spec.anims.death ?? spec.anims.hurt), 1, 0);

  create(
    scene,
    'walker-walk',
    [
      { key: TEX.walker, frame: 0 },
      { key: TEX.walker, frame: 1 },
    ],
    6,
    -1,
  );

  create(
    scene,
    'bird-fly',
    [
      { key: TEX.bird, frame: 0 },
      { key: TEX.bird, frame: 1 },
    ],
    8,
    -1,
  );

  create(
    scene,
    'boss-pulse',
    [
      { key: TEX.boss, frame: 0 },
      { key: TEX.boss, frame: 1 },
    ],
    4,
    -1,
  );

  create(
    scene,
    'horse-gallop',
    [
      { key: TEX.storyHorse, frame: 0 },
      { key: TEX.storyHorse, frame: 1 },
    ],
    8,
    -1,
  );
}

function create(
  scene: Phaser.Scene,
  key: string,
  frames: Phaser.Types.Animations.AnimationFrame[],
  frameRate: number,
  repeat: number,
): void {
  if (scene.anims.exists(key)) return;
  scene.anims.create({ key, frames, frameRate, repeat });
}
