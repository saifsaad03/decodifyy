import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { TEX } from '@/core/textures';

export type SeasonState = 'day' | 'night' | 'summer' | 'winter';

const STATES: SeasonState[] = ['day', 'night', 'summer', 'winter'];
const INTERVAL_MS = 15000;

/** Persist environmental clock across deaths/restarts so transitions stay smooth. */
let globalEnvMs = 0;

/**
 * Dynamic Season & Day-Night visual system.
 * Cycles every ~15s: Day -> Night -> Summer -> Winter.
 * Strictly visual/atmospheric: never alters collision or level geometry.
 */
export class EnvironmentSystem {
  private overlay: Phaser.GameObjects.Rectangle;
  private sun: Phaser.GameObjects.Arc;
  private moon: Phaser.GameObjects.Arc;
  private stars: Phaser.GameObjects.Arc[] = [];
  private snowEmitter?: Phaser.GameObjects.Particles.ParticleEmitter;
  private currentIndex = -1;
  private label: Phaser.GameObjects.Text;

  constructor(private scene: Phaser.Scene) {
    this.overlay = scene.add
      .rectangle(0, 0, GAME.WIDTH, GAME.HEIGHT, 0x000000, 0)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(DEPTH.background + 2);

    this.sun = scene.add
      .circle(GAME.WIDTH - 130, 95, 28, 0xffe96b, 0.85)
      .setScrollFactor(0)
      .setDepth(DEPTH.hills - 1);

    this.moon = scene.add
      .circle(GAME.WIDTH - 130, 260, 22, 0xdbeafe, 0.9)
      .setScrollFactor(0)
      .setDepth(DEPTH.hills - 1)
      .setAlpha(0);

    // Deterministic starfield for Night
    for (let i = 0; i < 24; i++) {
      const sx = ((i * 137) % (GAME.WIDTH - 40)) + 20;
      const sy = ((i * 73) % 210) + 20;
      const star = scene.add
        .circle(sx, sy, i % 3 === 0 ? 2 : 1.2, 0xffffff, 0)
        .setScrollFactor(0)
        .setDepth(DEPTH.hills - 2);
      this.stars.push(star);
    }

    this.snowEmitter = scene.add.particles(0, -10, TEX.particle, {
      x: { min: 0, max: GAME.WIDTH },
      y: -10,
      lifespan: 3400,
      speedY: { min: 45, max: 95 },
      speedX: { min: -25, max: 15 },
      scale: { start: 0.75, end: 0.35 },
      alpha: { start: 0.85, end: 0 },
      quantity: 2,
      frequency: 110,
      tint: 0xe6f4ff,
      emitting: false,
    });
    this.snowEmitter.setScrollFactor(0).setDepth(DEPTH.effects - 1);

    this.label = scene.add
      .text(GAME.WIDTH - 14, 62, '', {
        fontFamily: GAME.MONO,
        fontSize: '11px',
        color: '#dbe7ff',
        backgroundColor: '#0b122088',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(1, 0)
      .setScrollFactor(0)
      .setDepth(DEPTH.hud - 2);

    this.applyState(Math.floor(globalEnvMs / INTERVAL_MS) % STATES.length, true);
  }

  update(delta: number): void {
    globalEnvMs += delta;
    const idx = Math.floor(globalEnvMs / INTERVAL_MS) % STATES.length;
    if (idx !== this.currentIndex) {
      this.applyState(idx, false);
    }
  }

  private applyState(idx: number, immediate: boolean): void {
    this.currentIndex = idx;
    const state = STATES[idx];
    const dur = immediate ? 0 : 1200;

    const tag =
      state === 'day'
        ? '☀ DAY'
        : state === 'night'
          ? '☾ NIGHT'
          : state === 'summer'
            ? '✦ SUMMER'
            : '❄ WINTER';
    this.label.setText(tag);

    if (state === 'night') {
      this.tweenColorAlpha(0x05091a, 0.34, dur);
      this.moveBody(this.sun, 250, 0, dur);
      this.moveBody(this.moon, 95, 0.95, dur);
      this.setStars(0.85, dur);
      this.snowEmitter?.stop();
    } else if (state === 'summer') {
      this.tweenColorAlpha(0xffa94d, 0.1, dur);
      this.moveBody(this.sun, 78, 0.95, dur);
      this.moveBody(this.moon, 250, 0, dur);
      this.setStars(0, dur);
      this.snowEmitter?.stop();
    } else if (state === 'winter') {
      this.tweenColorAlpha(0x9ec5ff, 0.14, dur);
      this.moveBody(this.sun, 115, 0.65, dur);
      this.moveBody(this.moon, 250, 0, dur);
      this.setStars(0, dur);
      this.snowEmitter?.start();
    } else {
      // day
      this.tweenColorAlpha(0x000000, 0, dur);
      this.moveBody(this.sun, 95, 0.85, dur);
      this.moveBody(this.moon, 250, 0, dur);
      this.setStars(0, dur);
      this.snowEmitter?.stop();
    }
  }

  private tweenColorAlpha(color: number, alpha: number, duration: number): void {
    this.overlay.setFillStyle(color, this.overlay.fillAlpha);
    if (duration === 0) {
      this.overlay.setFillStyle(color, alpha);
      return;
    }
    this.scene.tweens.add({
      targets: this.overlay,
      fillAlpha: alpha,
      duration,
    });
  }

  private moveBody(target: Phaser.GameObjects.Arc, y: number, alpha: number, duration: number): void {
    if (duration === 0) {
      target.setY(y).setAlpha(alpha);
      return;
    }
    this.scene.tweens.add({ targets: target, y, alpha, duration, ease: 'Sine.easeInOut' });
  }

  private setStars(alpha: number, duration: number): void {
    for (const star of this.stars) {
      if (duration === 0) {
        star.setAlpha(alpha);
      } else {
        this.scene.tweens.add({ targets: star, alpha, duration });
      }
    }
  }

  destroy(): void {
    this.snowEmitter?.destroy();
    this.overlay.destroy();
    this.sun.destroy();
    this.moon.destroy();
    this.label.destroy();
    this.stars.forEach((s) => s.destroy());
    this.stars = [];
  }
}
