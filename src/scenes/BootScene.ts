import Phaser from 'phaser';
import { GAME, SCENES } from '@/config/game';
import { loadTuningOverrides } from '@/config/physics';
import { resolveTheme } from '@/config/theme';
import { registerAnimations } from '@/core/animations';
import { createBackground } from '@/core/background';
import { createGameTextures, TEX } from '@/core/textures';
import { PLAYER_SPEC } from '@/content/player';
import { allLevels } from '@/levels/worlds';
import { gameState } from '@/systems/GameState';
import { save } from '@/systems/SaveManager';
import { Button } from '@/ui/Button';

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
    this.scene.start(SCENES.TITLE);
  }
}

export class TitleScene extends Phaser.Scene {
  private resetArmed = false;
  private footer!: Phaser.GameObjects.Text;

  constructor() {
    super(SCENES.TITLE);
  }

  create(): void {
    const theme = resolveTheme('cyber');
    createBackground(this, theme, GAME.WIDTH);

    const centerX = GAME.WIDTH / 2;

    // Ambient floating neon particles
    this.add.particles(0, 0, TEX.particle, {
      x: { min: 0, max: GAME.WIDTH },
      y: { min: 0, max: GAME.HEIGHT },
      lifespan: 3200,
      speedY: { min: -25, max: -8 },
      scale: { start: 0.65, end: 0 },
      alpha: { start: 0.5, end: 0 },
      tint: [0x3be8ff, 0xff3df0, 0xffe96b],
      frequency: 160,
    });

    const logo = this.add
      .text(centerX, 92, 'DECODIFY', {
        fontFamily: GAME.FONT,
        fontSize: '74px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#ff3df0',
        strokeThickness: 8,
      })
      .setOrigin(0.5)
      .setShadow(0, 0, '#3be8ff', 18);

    this.tweens.add({
      targets: logo,
      y: 86,
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    this.add
      .text(centerX, 146, 'CYBERPUNK MYSTERY PLATFORMER', {
        fontFamily: GAME.MONO,
        fontSize: '14px',
        color: '#3be8ff',
        letterSpacing: 3,
      })
      .setOrigin(0.5);

    // Animated hero showcase on left
    const hero = this.add.sprite(170, 310, PLAYER_SPEC.texture, 0).setScale(3.8);
    hero.play('player-sprint');
    this.tweens.add({
      targets: hero,
      y: 292,
      duration: 520,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Hovering cyber-bird companion on right
    const bird = this.add.sprite(GAME.WIDTH - 170, 290, TEX.bird, 0).setScale(2.6).setFlipX(true);
    bird.play('bird-fly');
    this.tweens.add({
      targets: bird,
      y: 266,
      duration: 680,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Menu buttons
    new Button(this, centerX, 224, 'PLAY', {
      width: 240,
      height: 44,
      primary: true,
      onClick: () => this.playLatest(),
    });
    new Button(this, centerX, 280, 'LEVEL SELECT', {
      width: 240,
      height: 44,
      onClick: () => this.scene.start(SCENES.LEVEL_SELECT),
    });
    new Button(this, centerX, 336, 'SETTINGS', {
      width: 240,
      height: 44,
      onClick: () => this.scene.start(SCENES.SETTINGS, { returnTo: SCENES.TITLE }),
    });
    new Button(this, centerX, 392, 'CREDITS', {
      width: 240,
      height: 44,
      onClick: () => this.scene.start(SCENES.CREDITS),
    });

    this.add
      .text(
        centerX,
        458,
        'A/D Move  ·  Z Sprint  ·  ↓ Slide  ·  SPACE Double Jump  ·  E Rush  ·  M Mute',
        {
          fontFamily: GAME.MONO,
          fontSize: '12px',
          color: '#dbe7ff',
        },
      )
      .setOrigin(0.5);

    this.footer = this.add
      .text(centerX, GAME.HEIGHT - 24, 'Decodify 2.0   ·   Press R twice to reset progress', {
        fontFamily: GAME.MONO,
        fontSize: '12px',
        color: '#9fb4cc',
      })
      .setOrigin(0.5);

    this.input.keyboard?.on('keydown-ENTER', () => this.playLatest());
    this.input.keyboard?.on('keydown-SPACE', () => this.playLatest());
    this.input.keyboard?.on('keydown-R', () => this.resetProgress());
  }

  private playLatest(): void {
    const levels = allLevels();
    const unlocked = levels.filter((l) => save.isUnlocked(l.id));
    const target = unlocked[unlocked.length - 1] ?? levels[0];
    if (target) {
      gameState.startRun(target.id);
      if (target.id === '1-1') {
        this.scene.start(SCENES.STORY, {
          storyId: 'opening',
          nextScene: SCENES.GAME,
          nextLevelId: '1-1',
        });
      } else {
        this.scene.start(SCENES.GAME, { levelId: target.id });
      }
    } else {
      this.scene.start(SCENES.LEVEL_SELECT);
    }
  }

  private resetProgress(): void {
    if (!this.resetArmed) {
      this.resetArmed = true;
      this.footer.setText('Press R again to erase saved progress').setColor('#ffb4b4');
      this.time.delayedCall(2500, () => {
        this.resetArmed = false;
        this.footer.setText('Decodify 2.0   ·   Press R twice to reset progress').setColor('#9fb4cc');
      });
      return;
    }

    save.reset();
    this.resetArmed = false;
    this.footer.setText('Progress erased.').setColor('#b7f0c8');
  }
}
