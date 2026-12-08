import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { bus } from '@/core/EventBus';
import { TEX } from '@/core/textures';

export type SeasonState = 'day' | 'night' | 'summer' | 'winter';

const STATES: SeasonState[] = ['day', 'night', 'summer', 'winter'];
const INTERVAL_MS = 15000;
const TRANSITION_MS = 2800;

/** Persist environmental clock across deaths/restarts so transitions stay smooth. */
let globalEnvMs = 0;

export function currentSeasonState(): SeasonState {
  const idx = Math.floor(globalEnvMs / INTERVAL_MS) % STATES.length;
  return STATES[idx];
}

/**
 * Single source of truth for Day / Night / Summer / Winter.
 * One clock drives sky tint, sun, moon, stars, weather particles, and the HUD label.
 */
export class EnvironmentSystem {
  private overlay: Phaser.GameObjects.Rectangle;
  private sun: Phaser.GameObjects.Arc;
  private sunGlow: Phaser.GameObjects.Arc;
  private moon: Phaser.GameObjects.Arc;
  private stars: Phaser.GameObjects.Arc[] = [];
  private snowEmitter: Phaser.GameObjects.Particles.ParticleEmitter;
  private dustEmitter: Phaser.GameObjects.Particles.ParticleEmitter;
  private currentIndex = -1;

  constructor(private scene: Phaser.Scene) {
    // Oversized overlay guarantees full coverage at any camera zoom.
    this.overlay = scene.add
      .rectangle(GAME.WIDTH / 2, GAME.HEIGHT / 2, GAME.WIDTH * 2, GAME.HEIGHT * 2, 0x000000, 0)
      .setScrollFactor(0)
      .setDepth(DEPTH.background + 2);

    const bodyX = GAME.WIDTH / 2 + 190;
    this.sunGlow = scene.add
      .circle(bodyX, 145, 42, 0xffe96b, 0.22)
      .setScrollFactor(0)
      .setDepth(DEPTH.hills - 1);

    this.sun = scene.add
      .circle(bodyX, 145, 22, 0xffe96b, 0.92)
      .setScrollFactor(0)
      .setDepth(DEPTH.hills - 1);

    this.moon = scene.add
      .circle(bodyX, 290, 18, 0xe2e8f0, 0)
      .setScrollFactor(0)
      .setDepth(DEPTH.hills - 1);

    // Starfield inside the zoomed viewport (x: 180..780, y: 95..250)
    for (let i = 0; i < 28; i++) {
      const sx = 185 + ((i * 137) % 590);
      const sy = 95 + ((i * 73) % 150);
      const star = scene.add
        .circle(sx, sy, i % 3 === 0 ? 1.8 : 1.1, 0xffffff, 0)
        .setScrollFactor(0)
        .setDepth(DEPTH.hills - 2);
      this.stars.push(star);
    }

    // Capped Winter snow particles inside zoomed viewport
    this.snowEmitter = scene.add.particles(0, 0, TEX.particle, {
      x: { min: 170, max: 790 },
      y: 75,
      lifespan: 2900,
      speedY: { min: 55, max: 110 },
      speedX: { min: -25, max: 18 },
      scale: { start: 0.7, end: 0.25 },
      alpha: { start: 0.85, end: 0 },
      quantity: 2,
      frequency: 95,
      maxParticles: 55,
      tint: 0xe0f2fe,
      emitting: false,
    });
    this.snowEmitter.setScrollFactor(0).setDepth(DEPTH.effects - 1);

    // Capped Summer dust motes inside zoomed viewport
    this.dustEmitter = scene.add.particles(0, 0, TEX.particle, {
      x: { min: 170, max: 790 },
      y: { min: 100, max: 420 },
      lifespan: 2400,
      speedY: { min: -16, max: 10 },
      speedX: { min: 12, max: 35 },
      scale: { start: 0.5, end: 0 },
      alpha: { start: 0.55, end: 0 },
      quantity: 1,
      frequency: 180,
      maxParticles: 24,
      tint: 0xffe96b,
      emitting: false,
    });
    this.dustEmitter.setScrollFactor(0).setDepth(DEPTH.effects - 1);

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
    const dur = immediate ? 0 : TRANSITION_MS;

    bus.emit('env:changed', { state });

    if (state === 'night') {
      this.tweenOverlay(0x040717, 0.42, dur);
      this.moveBody(this.sun, 290, 0, dur);
      this.moveBody(this.sunGlow, 290, 0, dur);
      this.moveBody(this.moon, 140, 0.95, dur);
      this.setStars(0.85, dur);
      this.snowEmitter.stop();
      this.dustEmitter.stop();
    } else if (state === 'summer') {
      this.tweenOverlay(0xff9f1c, 0.12, dur);
      this.moveBody(this.sun, 132, 0.96, dur);
      this.moveBody(this.sunGlow, 132, 0.28, dur);
      this.moveBody(this.moon, 290, 0, dur);
      this.setStars(0, dur);
      this.snowEmitter.stop();
      this.dustEmitter.start();
    } else if (state === 'winter') {
      this.tweenOverlay(0x60a5fa, 0.18, dur);
      this.moveBody(this.sun, 155, 0.65, dur);
      this.moveBody(this.sunGlow, 155, 0.15, dur);
      this.moveBody(this.moon, 290, 0, dur);
      this.setStars(0, dur);
      this.dustEmitter.stop();
      this.snowEmitter.start();
    } else {
      // day
      this.tweenOverlay(0x3be8ff, 0.04, dur);
      this.moveBody(this.sun, 142, 0.92, dur);
      this.moveBody(this.sunGlow, 142, 0.22, dur);
      this.moveBody(this.moon, 290, 0, dur);
      this.setStars(0, dur);
      this.snowEmitter.stop();
      this.dustEmitter.stop();
    }
  }

  private tweenOverlay(color: number, alpha: number, duration: number): void {
    this.scene.tweens.killTweensOf(this.overlay);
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
    this.scene.tweens.killTweensOf(target);
    if (duration === 0) {
      target.setY(y).setAlpha(alpha);
      return;
    }
    this.scene.tweens.add({ targets: target, y, alpha, duration, ease: 'Sine.easeInOut' });
  }

  private setStars(alpha: number, duration: number): void {
    for (const star of this.stars) {
      this.scene.tweens.killTweensOf(star);
      if (duration === 0) {
        star.setAlpha(alpha);
      } else {
        this.scene.tweens.add({ targets: star, alpha, duration });
      }
    }
  }

  destroy(): void {
    this.snowEmitter.destroy();
    this.dustEmitter.destroy();
    this.overlay.destroy();
    this.sun.destroy();
    this.sunGlow.destroy();
    this.moon.destroy();
    this.stars.forEach((s) => s.destroy());
    this.stars = [];
  }
}
