import Phaser from 'phaser';
import { bus } from '@/core/EventBus';

const MUTE_KEY = 'decodify.muted.v1';
const MUSIC_VOL_KEY = 'decodify.musicVol.v1';
const SFX_VOL_KEY = 'decodify.sfxVol.v1';

export type SfxKey =
  | 'jump'
  | 'doubleJump'
  | 'slide'
  | 'sprint'
  | 'coin'
  | 'booster'
  | 'rush'
  | 'stomp'
  | 'hurt'
  | 'checkpoint'
  | 'bird'
  | 'laser'
  | 'win'
  | 'gameover'
  | 'snake'
  | 'impact'
  | 'water'
  | 'horse'
  | 'paper'
  | 'discovery'
  | 'forest'
  | 'train'
  | 'thunder'
  | 'alarm'
  | 'door'
  | 'reunion';

let muted = (() => {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
})();

let musicVol = (() => {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(MUSIC_VOL_KEY) : null;
    if (raw === null) return 0.5;
    const v = Number(raw);
    return Number.isFinite(v) && v >= 0 && v <= 1 ? v : 0.5;
  } catch {
    return 0.5;
  }
})();

let sfxVol = (() => {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(SFX_VOL_KEY) : null;
    if (raw === null) return 0.5;
    const v = Number(raw);
    return Number.isFinite(v) && v >= 0 && v <= 1 ? v : 0.5;
  } catch {
    return 0.5;
  }
})();

let audioCtx: AudioContext | null = null;
let musicStarted = false;
let musicTimer: number | null = null;
let musicStep = 0;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    try {
      audioCtx = new Ctor();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function tone(
  freq: number,
  endFreq: number,
  durationSec: number,
  type: OscillatorType = 'square',
  gainVal = 0.08,
): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== freq) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + durationSec);
  }
  gain.gain.setValueAtTime(gainVal * sfxVol, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + durationSec + 0.01);
}

const SYNTH_RECIPES: Record<SfxKey, () => void> = {
  jump: () => tone(260, 540, 0.11, 'square', 0.07),
  doubleJump: () => {
    tone(420, 780, 0.12, 'triangle', 0.09);
  },
  slide: () => tone(220, 110, 0.09, 'sawtooth', 0.05),
  sprint: () => tone(330, 660, 0.08, 'sawtooth', 0.05),
  coin: () => {
    tone(740, 990, 0.09, 'sine', 0.09);
  },
  booster: () => {
    tone(440, 880, 0.18, 'triangle', 0.09);
  },
  rush: () => {
    tone(300, 920, 0.24, 'sawtooth', 0.08);
  },
  stomp: () => tone(190, 95, 0.12, 'square', 0.09),
  hurt: () => tone(180, 70, 0.2, 'sawtooth', 0.1),
  checkpoint: () => {
    tone(520, 780, 0.14, 'triangle', 0.08);
    setTimeout(() => tone(780, 1040, 0.18, 'triangle', 0.08), 80);
  },
  bird: () => {
    tone(620, 940, 0.14, 'sine', 0.08);
    setTimeout(() => tone(880, 1180, 0.16, 'sine', 0.08), 90);
  },
  laser: () => tone(140, 290, 0.08, 'sawtooth', 0.04),
  snake: () => tone(130, 240, 0.12, 'sawtooth', 0.06),
  win: () => {
    tone(523, 523, 0.1, 'triangle', 0.09);
    setTimeout(() => tone(659, 659, 0.1, 'triangle', 0.09), 90);
    setTimeout(() => tone(784, 1046, 0.22, 'triangle', 0.1), 180);
  },
  gameover: () => {
    tone(340, 170, 0.18, 'sawtooth', 0.09);
    setTimeout(() => tone(220, 90, 0.28, 'sawtooth', 0.09), 160);
  },
  impact: () => tone(120, 45, 0.22, 'sawtooth', 0.11),
  water: () => tone(280, 190, 0.25, 'sine', 0.05),
  horse: () => {
    tone(480, 660, 0.12, 'triangle', 0.07);
    setTimeout(() => tone(180, 120, 0.08, 'square', 0.05), 140);
  },
  paper: () => tone(900, 1300, 0.1, 'triangle', 0.05),
  discovery: () => {
    tone(440, 660, 0.14, 'sine', 0.08);
    setTimeout(() => tone(660, 880, 0.18, 'sine', 0.08), 110);
  },
  forest: () => tone(210, 170, 0.3, 'sine', 0.04),
  train: () => {
    tone(320, 310, 0.28, 'sawtooth', 0.07);
    setTimeout(() => tone(240, 235, 0.25, 'sawtooth', 0.07), 180);
  },
  thunder: () => tone(95, 38, 0.45, 'sawtooth', 0.11),
  alarm: () => {
    tone(720, 520, 0.16, 'square', 0.07);
    setTimeout(() => tone(720, 520, 0.16, 'square', 0.07), 220);
  },
  door: () => tone(140, 85, 0.32, 'triangle', 0.09),
  reunion: () => {
    tone(523, 659, 0.16, 'sine', 0.09);
    setTimeout(() => tone(659, 784, 0.16, 'sine', 0.09), 140);
    setTimeout(() => tone(784, 1046, 0.28, 'sine', 0.1), 280);
  },
};

export function isMuted(): boolean {
  return muted;
}

export function getMusicVolume(): number {
  return musicVol;
}

export function getSfxVolume(): number {
  return sfxVol;
}

export function setMusicVolume(v: number): void {
  musicVol = Math.max(0, Math.min(1, Math.round(v * 10) / 10));
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(MUSIC_VOL_KEY, String(musicVol));
  } catch {
    // ignore
  }
}

export function setSfxVolume(v: number): void {
  sfxVol = Math.max(0, Math.min(1, Math.round(v * 10) / 10));
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(SFX_VOL_KEY, String(sfxVol));
  } catch {
    // ignore
  }
}

export function setMuted(scene: Phaser.Scene, value: boolean): void {
  muted = value;
  scene.sound.mute = muted;
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
    }
  } catch {
    // ignore storage errors
  }
  bus.emit('mute:changed', { muted });
}

export function toggleMute(scene: Phaser.Scene): boolean {
  setMuted(scene, !muted);
  return muted;
}

export function syncMuteState(scene: Phaser.Scene): void {
  scene.sound.mute = muted;
}

export function playSfx(scene: Phaser.Scene, key: SfxKey): void {
  if (muted) return;
  if (scene.sound.get(key)) {
    scene.sound.play(key, { volume: 0.55 * sfxVol });
    return;
  }
  SYNTH_RECIPES[key]?.();
}

export function playCoinCombo(scene: Phaser.Scene, combo: number): void {
  if (muted) return;
  if (scene.sound.get('coin')) {
    scene.sound.play('coin', { volume: 0.55 * sfxVol, rate: 1 + Math.min(combo, 6) * 0.06 });
    return;
  }
  const base = 700 + Math.min(combo, 6) * 65;
  tone(base, base * 1.32, 0.09, 'sine', 0.09);
}

const BASS_NOTES = [110, 110, 130.8, 146.8, 98, 98, 164.8, 146.8];
const LEAD_NOTES = [440, 523.25, 659.25, 523.25, 587.33, 659.25, 783.99, 659.25];

/** Start multi-track cyberpunk synthwave loop (bass + arp lead + hi-hat) after first gesture. */
export function startBackgroundMusic(scene: Phaser.Scene): void {
  if (musicStarted) return;
  musicStarted = true;

  if (scene.sound.get('music')) {
    scene.sound.play('music', { loop: true, volume: 0.35 * musicVol });
    return;
  }

  if (typeof window === 'undefined') return;
  musicTimer = window.setInterval(() => {
    if (muted || musicVol <= 0) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const step = musicStep % BASS_NOTES.length;
    musicStep += 1;

    // 1. Driving synth bass
    const bassFreq = BASS_NOTES[step];
    const bassOsc = ctx.createOscillator();
    const bassGain = ctx.createGain();
    bassOsc.type = 'sawtooth';
    bassOsc.frequency.setValueAtTime(bassFreq, now);
    bassGain.gain.setValueAtTime(0.022 * musicVol, now);
    bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    bassOsc.connect(bassGain);
    bassGain.connect(ctx.destination);
    bassOsc.start(now);
    bassOsc.stop(now + 0.17);

    // 2. Neon arpeggio lead (every step, softer)
    const leadFreq = LEAD_NOTES[step];
    const leadOsc = ctx.createOscillator();
    const leadGain = ctx.createGain();
    leadOsc.type = 'triangle';
    leadOsc.frequency.setValueAtTime(leadFreq, now);
    leadGain.gain.setValueAtTime(0.015 * musicVol, now);
    leadGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    leadOsc.connect(leadGain);
    leadGain.connect(ctx.destination);
    leadOsc.start(now);
    leadOsc.stop(now + 0.13);

    // 3. Crisp hi-hat tick on off-beats
    if (step % 2 === 1) {
      const hatOsc = ctx.createOscillator();
      const hatGain = ctx.createGain();
      hatOsc.type = 'square';
      hatOsc.frequency.setValueAtTime(2400, now);
      hatGain.gain.setValueAtTime(0.008 * musicVol, now);
      hatGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.03);
      hatOsc.connect(hatGain);
      hatGain.connect(ctx.destination);
      hatOsc.start(now);
      hatOsc.stop(now + 0.035);
    }
  }, 190);
}

export function stopBackgroundMusic(): void {
  if (musicTimer !== null && typeof window !== 'undefined') {
    window.clearInterval(musicTimer);
    musicTimer = null;
  }
  musicStarted = false;
}
