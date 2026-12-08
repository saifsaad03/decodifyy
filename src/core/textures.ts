import Phaser from 'phaser';
import { seededRandom } from '@/utils/math';

/**
 * All art in the starter is **generated at runtime** with the canvas API.
 *
 * That is a deliberate choice:
 *  - no external asset downloads, no licensing questions
 *  - every pixel is replaceable — see docs/ASSETS.md
 *  - participants can read exactly how a sprite is made
 *
 * To use your own art, drop a PNG in `public/assets/` and either load it in
 * PreloadScene or replace a generator here.
 */

export const TEX = {
  hero: 'hero',
  walker: 'walker',
  npc: 'npc',
  coin: 'coin',
  goal: 'goal',
  spring: 'spring',
  spike: 'spike',
  platform: 'platform',
  particle: 'particle',
  tileGrass: 'tile-grass',
  tileDirt: 'tile-dirt',
  tileOneway: 'tile-oneway',
  booster: 'booster',
  birdToken: 'bird-token',
  bird: 'bird',
  checkpoint: 'checkpoint',
  snakeHole: 'snake-hole',
  snake: 'snake',
  laserGate: 'laser-gate',
  tunnelBlock: 'tunnel-block',
  barrier: 'barrier',
  boss: 'boss',
  propCat: 'prop-cat',
  propSign: 'prop-sign',
  magnet: 'magnet',
  drone: 'drone',
  charger: 'charger',
  friendBot: 'friend-bot',
  crate: 'crate',
  shield: 'shield',
  boostPad: 'boost-pad',
  disco: 'disco',
  storyMale: 'story-male',
  storyFemale: 'story-female',
  storyHorse: 'story-horse',
  storyBoat: 'story-boat',
  storyGuard: 'story-guard',
} as const;

/** The hero sheet is 16 frames of 32×32, laid out left to right. */
export const HERO_FRAME_SIZE = 32;
export const HERO_FRAME_COUNT = 16;

type Ctx = CanvasRenderingContext2D;

function makeCanvas(
  scene: Phaser.Scene,
  key: string,
  width: number,
  height: number,
  draw: (ctx: Ctx) => void,
): void {
  if (scene.textures.exists(key)) return;
  const texture = scene.textures.createCanvas(key, width, height);
  if (!texture) return;
  const ctx = texture.getContext();
  ctx.imageSmoothingEnabled = false;
  draw(ctx);
  texture.refresh();
}

function rounded(ctx: Ctx, x: number, y: number, w: number, h: number, r: number): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function circle(ctx: Ctx, x: number, y: number, r: number): void {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.closePath();
}

/* ------------------------------------------------------------------ tiles */

function drawDirt(ctx: Ctx): void {
  ctx.fillStyle = '#0f1629';
  ctx.fillRect(0, 0, 32, 32);

  // Beveled cyber-steel plate + rivets
  ctx.fillStyle = '#172038';
  ctx.fillRect(2, 2, 28, 28);
  ctx.fillStyle = '#253256';
  ctx.fillRect(4, 4, 3, 3);
  ctx.fillRect(25, 4, 3, 3);
  ctx.fillRect(4, 25, 3, 3);
  ctx.fillRect(25, 25, 3, 3);

  // Glowing circuit-board conduits
  ctx.strokeStyle = 'rgba(59, 232, 255, 0.22)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(4, 12);
  ctx.lineTo(14, 12);
  ctx.lineTo(18, 18);
  ctx.lineTo(28, 18);
  ctx.stroke();

  const rand = seededRandom(7);
  ctx.fillStyle = 'rgba(255, 61, 240, 0.25)';
  for (let i = 0; i < 3; i++) {
    ctx.fillRect(6 + Math.floor(rand() * 18), 8 + Math.floor(rand() * 16), 3, 2);
  }

  ctx.strokeStyle = 'rgba(59, 232, 255, 0.28)';
  ctx.lineWidth = 1;
  ctx.strokeRect(0.5, 0.5, 31, 31);
}

function drawGrassTop(ctx: Ctx): void {
  drawDirt(ctx);

  // Beveled neon deck top
  ctx.fillStyle = '#1e2c54';
  ctx.fillRect(0, 0, 32, 9);
  ctx.fillStyle = '#3be8ff';
  ctx.fillRect(0, 0, 32, 4);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 32, 1.5);

  // Dual-tone neon LEDs
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#ff3df0' : '#ffe96b';
    ctx.fillRect(4 + i * 8, 5, 4, 2);
  }
}

function drawOneway(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  // Holographic energy bridge with metallic emitter brackets
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 5, 5, 11);
  ctx.fillRect(27, 5, 5, 11);
  ctx.fillStyle = '#ff3df0';
  ctx.fillRect(5, 6, 22, 4);
  ctx.fillStyle = '#3be8ff';
  ctx.fillRect(5, 10, 22, 3);
  ctx.fillStyle = 'rgba(59, 232, 255, 0.3)';
  ctx.fillRect(6, 13, 20, 3);
}

function drawSpike(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  ctx.fillStyle = '#1e2745';
  ctx.fillRect(2, 26, 28, 5);
  ctx.fillStyle = '#ff2a6d';
  ctx.strokeStyle = '#ff8ba5';
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    const x = 2 + i * 7;
    ctx.beginPath();
    ctx.moveTo(x, 26);
    ctx.lineTo(x + 3.5, 11);
    ctx.lineTo(x + 7, 26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = '#ffd1e0';
  for (let i = 0; i < 4; i++) {
    const x = 2 + i * 7;
    ctx.fillRect(x + 3, 15, 1, 9);
  }
}

function drawSpring(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  // base
  ctx.fillStyle = '#4b5563';
  ctx.fillRect(3, 27, 26, 5);
  // coil
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(9, 26);
  ctx.lineTo(23, 23);
  ctx.lineTo(9, 20);
  ctx.lineTo(23, 17);
  ctx.stroke();
  // top plate
  ctx.fillStyle = '#ef476f';
  rounded(ctx, 4, 11, 24, 7, 3);
  ctx.fill();
  ctx.fillStyle = '#ff7a99';
  ctx.fillRect(6, 11, 20, 3);
}

function drawPlatform(ctx: Ctx): void {
  ctx.clearRect(0, 0, 96, 24);
  // Metallic cyber hull
  ctx.fillStyle = '#1b264a';
  rounded(ctx, 0, 3, 96, 16, 5);
  ctx.fill();
  // Glowing cyan top rail
  ctx.fillStyle = '#3be8ff';
  ctx.fillRect(2, 3, 92, 4);
  // Thruster vents underneath
  ctx.fillStyle = '#ff3df0';
  [14, 48, 82].forEach((x) => {
    rounded(ctx, x - 6, 18, 12, 4, 2);
    ctx.fill();
  });
}

/* ------------------------------------------------------------------- items */

function drawCoin(ctx: Ctx): void {
  ctx.clearRect(0, 0, 24, 24);
  circle(ctx, 12, 12, 10);
  ctx.fillStyle = '#c98a12';
  ctx.fill();
  circle(ctx, 12, 12, 8);
  ctx.fillStyle = '#ffd166';
  ctx.fill();
  circle(ctx, 12, 12, 5);
  ctx.fillStyle = '#f2b632';
  ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(9, 8, 3, Math.PI * 0.9, Math.PI * 1.7);
  ctx.strokeStyle = '#fff3c4';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#b8790a';
  ctx.fillRect(11, 7, 2, 10);
}

function drawGoal(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 96);
  // Holographic cyber-portal pole
  ctx.fillStyle = '#253152';
  ctx.fillRect(13, 6, 6, 90);
  ctx.fillStyle = '#3be8ff';
  ctx.fillRect(14, 6, 3, 90);
  // Glowing orb
  circle(ctx, 16, 6, 5);
  ctx.fillStyle = '#ffe96b';
  ctx.fill();
  // Neon cyber-flag
  ctx.fillStyle = '#ff3df0';
  ctx.beginPath();
  ctx.moveTo(19, 10);
  ctx.lineTo(31, 18);
  ctx.lineTo(19, 28);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3be8ff';
  ctx.fillRect(20, 16, 6, 4);
}

function drawNpc(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  // antenna
  ctx.strokeStyle = '#9fb4cc';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(16, 7);
  ctx.lineTo(16, 3);
  ctx.stroke();
  circle(ctx, 16, 3, 2);
  ctx.fillStyle = '#ffd166';
  ctx.fill();
  // body
  ctx.fillStyle = '#5aa9f2';
  rounded(ctx, 7, 7, 18, 20, 7);
  ctx.fill();
  ctx.fillStyle = '#8ac6ff';
  rounded(ctx, 9, 8, 14, 8, 5);
  ctx.fill();
  // visor
  ctx.fillStyle = '#122030';
  rounded(ctx, 9, 14, 14, 7, 3);
  ctx.fill();
  ctx.fillStyle = '#7ef2d0';
  circle(ctx, 13, 17, 1.6);
  ctx.fill();
  circle(ctx, 19, 17, 1.6);
  ctx.fill();
  // feet
  ctx.fillStyle = '#2f5f8f';
  rounded(ctx, 8, 26, 6, 4, 2);
  ctx.fill();
  rounded(ctx, 18, 26, 6, 4, 2);
  ctx.fill();
}

function drawWalker(ctx: Ctx): void {
  // two 32×32 frames side by side
  ctx.clearRect(0, 0, 64, 32);
  const frame = (ox: number, squash: number, footShift: number) => {
    const h = 18 + squash;
    const top = 30 - h;
    ctx.fillStyle = '#8f5cf7';
    rounded(ctx, ox + 6, top, 20, h, 8);
    ctx.fill();
    ctx.fillStyle = '#b58bff';
    rounded(ctx, ox + 8, top + 2, 16, 7, 5);
    ctx.fill();

    // eyes
    ctx.fillStyle = '#ffffff';
    circle(ctx, ox + 12, top + 8, 3);
    ctx.fill();
    circle(ctx, ox + 20, top + 8, 3);
    ctx.fill();
    ctx.fillStyle = '#241a12';
    circle(ctx, ox + 12.8, top + 8.4, 1.4);
    ctx.fill();
    circle(ctx, ox + 20.8, top + 8.4, 1.4);
    ctx.fill();

    // feet
    ctx.fillStyle = '#4a2f99';
    rounded(ctx, ox + 7 + footShift, 27, 7, 4, 2);
    ctx.fill();
    rounded(ctx, ox + 18 - footShift, 27, 7, 4, 2);
    ctx.fill();
  };
  frame(0, 0, 1);
  frame(32, 2, -1);
}

function drawHero(ctx: Ctx): void {
  const ink = '#0d1117';
  const beanie = '#a3e635'; // lime-green beanie
  const hair = '#271c19';
  const skin = '#f5cbb0';
  const shirt = '#2563eb'; // blue oversized tee
  const pants = '#1e293b'; // dark cargo pants
  const stripe = '#f97316'; // orange stripe
  const neonCyan = '#3be8ff';
  const neonPink = '#ff3df0';

  const drawFrame = (index: number) => {
    const ox = index * HERO_FRAME_SIZE;
    ctx.save();
    ctx.clearRect(ox, 0, 32, 32);

    const isRun = index >= 1 && index <= 4;
    const isSprint = index === 8 || index === 9;
    const isDoubleJump = index === 10;
    const isCrouch = index === 11;
    const isSlide = index === 12 || index === 13;
    const isRush = index === 14;
    const isDeath = index === 15;
    const hurt = index === 7;

    if (isSlide) {
      const spark = index === 12 ? 0 : 2;
      ctx.fillStyle = 'rgba(59, 232, 255, 0.35)';
      ctx.fillRect(ox + 1, 22, 8, 4);
      ctx.fillStyle = isRush ? '#ffe96b' : shirt;
      rounded(ctx, ox + 5, 19, 18, 9, 4);
      ctx.fill();
      // Beanie + head forward
      ctx.fillStyle = skin;
      rounded(ctx, ox + 17, 17, 10, 8, 3);
      ctx.fill();
      ctx.fillStyle = beanie;
      rounded(ctx, ox + 16, 15, 11, 5, 3);
      ctx.fill();
      // Sneakers forward
      ctx.fillStyle = pants;
      rounded(ctx, ox + 21, 26, 8, 4, 2);
      ctx.fill();
      ctx.fillStyle = neonPink;
      ctx.fillRect(ox + 2 + spark, 27, 4, 2);
      ctx.restore();
      return;
    }

    if (isCrouch) {
      ctx.fillStyle = pants;
      rounded(ctx, ox + 7, 23, 18, 7, 3);
      ctx.fill();
      ctx.fillStyle = shirt;
      rounded(ctx, ox + 7, 17, 18, 8, 4);
      ctx.fill();
      ctx.fillStyle = skin;
      rounded(ctx, ox + 9, 10, 14, 10, 4);
      ctx.fill();
      ctx.fillStyle = beanie;
      rounded(ctx, ox + 8, 8, 16, 6, 4);
      ctx.fill();
      ctx.fillStyle = ink;
      circle(ctx, ox + 14, 15, 1.5);
      ctx.fill();
      circle(ctx, ox + 20, 15, 1.5);
      ctx.fill();
      ctx.restore();
      return;
    }

    const phase = isRun ? index - 1 : isSprint ? index - 8 : 0;
    const bob = (isRun || isSprint) && phase % 2 === 1 ? 1 : 0;
    const lean = isSprint || isRush ? 2 : 0;

    let footA = 26;
    let footB = 26;
    let offA = -6;
    let offB = 2;

    if (isRun || isSprint) {
      const swing = isSprint ? [-4, 4][phase] ?? 0 : [0, 2, 0, -2][phase] ?? 0;
      const lift = isSprint ? [1, 2][phase] ?? 0 : [0, 1, 0, 1][phase] ?? 0;
      offA = -6 + swing;
      offB = 2 - swing;
      footA = 26 - lift;
      footB = 26 - (1 - lift);
    } else if (index === 5 || isDoubleJump) {
      footA = 24;
      footB = 24;
      offA = -5;
      offB = 1;
    } else if (index === 6 || hurt || isDeath) {
      offA = -8;
      offB = 4;
    }

    if (isDoubleJump) {
      ctx.fillStyle = neonPink;
      ctx.fillRect(ox + 12, 26, 8, 5);
      ctx.fillStyle = '#ffe96b';
      ctx.fillRect(ox + 14, 27, 4, 4);
    }

    if (isRush) {
      ctx.fillStyle = 'rgba(255, 209, 102, 0.35)';
      circle(ctx, ox + 16, 17, 13);
      ctx.fill();
    }

    // Cargo pants + sneakers + orange stripe
    ctx.fillStyle = pants;
    rounded(ctx, ox + 16 + offA, footA - 3, 6, 7, 2);
    ctx.fill();
    rounded(ctx, ox + 16 + offB, footB - 3, 6, 7, 2);
    ctx.fill();
    ctx.fillStyle = stripe;
    ctx.fillRect(ox + 17 + offA, footA - 2, 2, 4);
    ctx.fillRect(ox + 17 + offB, footB - 2, 2, 4);

    // Blue oversized graphic tee
    ctx.fillStyle = isRush ? '#ff9f1c' : shirt;
    rounded(ctx, ox + 8 + lean, 16 + bob, 16, 9, 4);
    ctx.fill();
    ctx.fillStyle = '#a3e635'; // green graphic splash
    ctx.fillRect(ox + 11 + lean, 19 + bob, 8, 3);

    // Long dark hair behind head
    ctx.fillStyle = hair;
    rounded(ctx, ox + 7 + lean, 7 + bob, 18, 12, 5);
    ctx.fill();

    // Face
    ctx.fillStyle = skin;
    rounded(ctx, ox + 10 + lean, 8 + bob, 13, 9, 4);
    ctx.fill();

    // Lime-green beanie
    ctx.fillStyle = beanie;
    rounded(ctx, ox + 8 + lean, 3 + bob, 16, 7, 4);
    ctx.fill();
    ctx.fillStyle = '#65a30d';
    ctx.fillRect(ox + 8 + lean, 7 + bob, 16, 2);

    // Expressive eyes
    if (hurt || isDeath) {
      ctx.strokeStyle = neonPink;
      ctx.lineWidth = 1.5;
      [14, 20].forEach((x) => {
        ctx.beginPath();
        ctx.moveTo(ox + x - 1.5, 10.5 + bob);
        ctx.lineTo(ox + x + 1.5, 13.5 + bob);
        ctx.moveTo(ox + x + 1.5, 10.5 + bob);
        ctx.lineTo(ox + x - 1.5, 13.5 + bob);
        ctx.stroke();
      });
    } else {
      ctx.fillStyle = ink;
      circle(ctx, ox + 14 + lean, 12.5 + bob, 1.5);
      ctx.fill();
      circle(ctx, ox + 20 + lean, 12.5 + bob, 1.5);
      ctx.fill();
      // Thick eyebrows
      ctx.fillStyle = hair;
      ctx.fillRect(ox + 12 + lean, 10 + bob, 4, 1.4);
      ctx.fillRect(ox + 18 + lean, 10 + bob, 4, 1.4);
    }

    if (isSprint || isRush) {
      ctx.fillStyle = neonCyan;
      ctx.fillRect(ox + 2, 16 + bob, 6, 2);
    }

    ctx.restore();
  };

  for (let i = 0; i < HERO_FRAME_COUNT; i++) drawFrame(i);
}

function drawBooster(ctx: Ctx): void {
  ctx.clearRect(0, 0, 28, 28);
  // Glow
  ctx.fillStyle = 'rgba(59, 232, 255, 0.25)';
  circle(ctx, 14, 14, 13);
  ctx.fill();
  // Capsule
  ctx.fillStyle = '#192647';
  rounded(ctx, 7, 4, 14, 20, 4);
  ctx.fill();
  ctx.fillStyle = '#3be8ff';
  rounded(ctx, 9, 7, 10, 14, 2);
  ctx.fill();
  // Cap
  ctx.fillStyle = '#ff3df0';
  ctx.fillRect(10, 2, 8, 3);
  // Lightning bolt
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(15, 8);
  ctx.lineTo(11, 14);
  ctx.lineTo(14, 14);
  ctx.lineTo(13, 20);
  ctx.lineTo(17, 13);
  ctx.lineTo(14, 13);
  ctx.closePath();
  ctx.fill();
}

function drawBirdToken(ctx: Ctx): void {
  ctx.clearRect(0, 0, 28, 28);
  ctx.fillStyle = 'rgba(255, 209, 102, 0.3)';
  circle(ctx, 14, 14, 13);
  ctx.fill();
  ctx.fillStyle = '#ff9f1c';
  circle(ctx, 14, 14, 10);
  ctx.fill();
  ctx.fillStyle = '#ffe96b';
  circle(ctx, 14, 14, 7);
  ctx.fill();
  // Wing silhouette
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(8, 15);
  ctx.quadraticCurveTo(14, 7, 20, 13);
  ctx.quadraticCurveTo(14, 17, 8, 15);
  ctx.fill();
}

function drawBird(ctx: Ctx): void {
  ctx.clearRect(0, 0, 80, 32);
  const drawFrame = (ox: number, wingUp: boolean) => {
    // Body
    ctx.fillStyle = '#3be8ff';
    rounded(ctx, ox + 8, 10, 22, 14, 7);
    ctx.fill();
    // Belly
    ctx.fillStyle = '#ffe96b';
    rounded(ctx, ox + 12, 16, 14, 7, 4);
    ctx.fill();
    // Beak
    ctx.fillStyle = '#ff9f1c';
    ctx.beginPath();
    ctx.moveTo(ox + 29, 14);
    ctx.lineTo(ox + 37, 17);
    ctx.lineTo(ox + 29, 20);
    ctx.closePath();
    ctx.fill();
    // Goofy big eye
    ctx.fillStyle = '#ffffff';
    circle(ctx, ox + 25, 14, 3.5);
    ctx.fill();
    ctx.fillStyle = '#101524';
    circle(ctx, ox + 26, 14, 1.5);
    ctx.fill();
    // Wing
    ctx.fillStyle = '#ff3df0';
    if (wingUp) {
      rounded(ctx, ox + 11, 3, 12, 9, 4);
    } else {
      rounded(ctx, ox + 11, 17, 12, 9, 4);
    }
    ctx.fill();
  };
  drawFrame(0, true);
  drawFrame(40, false);
}

function drawCheckpoint(ctx: Ctx): void {
  ctx.clearRect(0, 0, 64, 48);
  const drawFrame = (ox: number, active: boolean) => {
    // Base pad
    ctx.fillStyle = '#253152';
    rounded(ctx, ox + 4, 40, 24, 7, 3);
    ctx.fill();
    // Pole
    ctx.fillStyle = '#8fa4d8';
    ctx.fillRect(ox + 14, 8, 4, 33);
    // Hologram flag
    ctx.fillStyle = active ? '#3be8ff' : '#ff3df0';
    rounded(ctx, ox + 18, 10, 12, 12, 3);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    circle(ctx, ox + 16, 8, 3);
    ctx.fill();
  };
  drawFrame(0, false);
  drawFrame(32, true);
}

function drawSnakeHole(ctx: Ctx): void {
  ctx.clearRect(0, 0, 44, 20);
  // Cracked dirt / metallic crater rim
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.ellipse(22, 12, 20, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Ground cracks
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(4, 12);
  ctx.lineTo(1, 15);
  ctx.moveTo(40, 12);
  ctx.lineTo(43, 15);
  ctx.stroke();
  // Deep glowing pit
  ctx.fillStyle = '#050712';
  ctx.beginPath();
  ctx.ellipse(22, 12, 15, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ff3df0';
  ctx.lineWidth = 1.8;
  ctx.stroke();
}

function drawSnake(ctx: Ctx): void {
  // 3 frames of 48x48 (144x48): 0=peeking eyes, 1=emerged coiled, 2=wide-jaw bite + tongue
  ctx.clearRect(0, 0, 144, 48);
  const drawFrame = (ox: number, mode: 0 | 1 | 2) => {
    if (mode === 0) {
      // Peeking glowing eyes in pit
      ctx.fillStyle = '#ff2a6d';
      circle(ctx, ox + 19, 36, 2.5);
      ctx.fill();
      circle(ctx, ox + 29, 36, 2.5);
      ctx.fill();
      return;
    }

    const lunge = mode === 2 ? -4 : 0;
    // Coiled cyber-snake body
    ctx.fillStyle = '#15803d';
    rounded(ctx, ox + 10, 32, 28, 14, 7);
    ctx.fill();
    ctx.fillStyle = '#22c55e';
    rounded(ctx, ox + 14, 16 + lunge, 20, 26, 9);
    ctx.fill();
    // Neon venom stripes
    ctx.fillStyle = '#a3e635';
    ctx.fillRect(ox + 16, 24 + lunge, 16, 3);
    ctx.fillRect(ox + 16, 31 + lunge, 16, 3);

    // Distinct Cobra-like Cyber Head
    ctx.fillStyle = '#4ade80';
    rounded(ctx, ox + 11, 6 + lunge, 26, 16, 7);
    ctx.fill();
    ctx.strokeStyle = '#052e16';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Glowing red/pink eyes
    ctx.fillStyle = '#ff2a6d';
    circle(ctx, ox + 18, 12 + lunge, 3);
    ctx.fill();
    circle(ctx, ox + 30, 12 + lunge, 3);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    circle(ctx, ox + 18, 11.2 + lunge, 1);
    ctx.fill();
    circle(ctx, ox + 30, 11.2 + lunge, 1);
    ctx.fill();

    if (mode === 2) {
      // Open jaws + white fangs + forked neon-pink tongue
      ctx.fillStyle = '#090e1f';
      rounded(ctx, ox + 15, 17 + lunge, 18, 7, 3);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(ox + 17, 17 + lunge, 3, 4);
      ctx.fillRect(ox + 28, 17 + lunge, 3, 4);
      ctx.strokeStyle = '#ff3df0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ox + 24, 23 + lunge);
      ctx.lineTo(ox + 24, 29 + lunge);
      ctx.lineTo(ox + 21, 32 + lunge);
      ctx.moveTo(ox + 24, 29 + lunge);
      ctx.lineTo(ox + 27, 32 + lunge);
      ctx.stroke();
    }
  };
  drawFrame(0, 0);
  drawFrame(48, 1);
  drawFrame(96, 2);
}

function drawLaserGate(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  // Emitter posts
  ctx.fillStyle = '#2a3559';
  ctx.fillRect(0, 0, 5, 32);
  ctx.fillRect(27, 0, 5, 32);
  // Laser beam
  ctx.fillStyle = '#ff2a6d';
  ctx.fillRect(5, 11, 22, 10);
  ctx.fillStyle = '#ffd1e0';
  ctx.fillRect(5, 14, 22, 4);
}

function drawTunnelBlock(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  ctx.fillStyle = '#1e2745';
  ctx.fillRect(0, 0, 32, 32);
  ctx.fillStyle = '#2d3b69';
  ctx.fillRect(2, 2, 28, 14);
  // Neon caution stripe at bottom
  ctx.fillStyle = '#ff3df0';
  ctx.fillRect(0, 27, 32, 5);
  ctx.fillStyle = '#101524';
  for (let x = 0; x < 32; x += 8) {
    ctx.fillRect(x, 27, 4, 5);
  }
}

function drawBarrier(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  ctx.fillStyle = '#33426e';
  rounded(ctx, 2, 2, 28, 28, 6);
  ctx.fill();
  ctx.strokeStyle = '#3be8ff';
  ctx.lineWidth = 2;
  ctx.strokeRect(4, 4, 24, 24);
  ctx.fillStyle = '#ff9f1c';
  circle(ctx, 16, 16, 5);
  ctx.fill();
}

function drawBoss(ctx: Ctx): void {
  ctx.clearRect(0, 0, 96, 48);
  const drawFrame = (ox: number, pulse: boolean) => {
    // Glitchy cyber boss
    ctx.fillStyle = pulse ? '#ff2a6d' : '#7b2cbf';
    rounded(ctx, ox + 4, 6, 40, 38, 10);
    ctx.fill();
    ctx.fillStyle = '#101524';
    rounded(ctx, ox + 10, 14, 28, 14, 4);
    ctx.fill();
    // Glowing eyes
    ctx.fillStyle = '#3be8ff';
    circle(ctx, ox + 17, 21, 3.5);
    ctx.fill();
    circle(ctx, ox + 31, 21, 3.5);
    ctx.fill();
    // Crown/horns
    ctx.fillStyle = '#ffe96b';
    ctx.fillRect(ox + 12, 2, 5, 6);
    ctx.fillRect(ox + 31, 2, 5, 6);
  };
  drawFrame(0, false);
  drawFrame(48, true);
}

function drawPropCat(ctx: Ctx): void {
  ctx.clearRect(0, 0, 36, 24);
  // Sleeping robot cat body
  ctx.fillStyle = '#334155';
  rounded(ctx, 4, 8, 24, 14, 6);
  ctx.fill();
  // Ears
  ctx.fillStyle = '#ff3df0';
  ctx.fillRect(6, 4, 4, 5);
  ctx.fillRect(14, 4, 4, 5);
  // Closed cyber-visor eyes
  ctx.fillStyle = '#3be8ff';
  ctx.fillRect(8, 12, 4, 2);
  ctx.fillRect(15, 12, 4, 2);
  // Curled tail
  ctx.strokeStyle = '#3be8ff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(28, 16, 4, 0, Math.PI * 1.4);
  ctx.stroke();
}

function drawPropSign(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 40);
  ctx.fillStyle = '#475569';
  ctx.fillRect(14, 18, 4, 22);
  ctx.fillStyle = '#0f172a';
  rounded(ctx, 2, 4, 28, 16, 3);
  ctx.fill();
  ctx.strokeStyle = '#ff3df0';
  ctx.lineWidth = 2;
  ctx.strokeRect(3, 5, 26, 14);
  ctx.fillStyle = '#3be8ff';
  ctx.fillRect(6, 9, 20, 2);
  ctx.fillStyle = '#ffe96b';
  ctx.fillRect(8, 13, 16, 2);
}

function drawMagnet(ctx: Ctx): void {
  ctx.clearRect(0, 0, 28, 28);
  ctx.fillStyle = 'rgba(59, 232, 255, 0.22)';
  circle(ctx, 14, 14, 13);
  ctx.fill();
  // U-shaped magnet
  ctx.strokeStyle = '#ff3df0';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(14, 13, 7, 0, Math.PI, false);
  ctx.stroke();
  ctx.fillStyle = '#ff3df0';
  ctx.fillRect(4.5, 6, 5, 8);
  ctx.fillRect(18.5, 6, 5, 8);
  // Glowing cyan tips
  ctx.fillStyle = '#3be8ff';
  ctx.fillRect(4.5, 4, 5, 3);
  ctx.fillRect(18.5, 4, 5, 3);
}

function drawDrone(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  // Rotor blades
  ctx.fillStyle = '#3be8ff';
  ctx.fillRect(3, 5, 10, 3);
  ctx.fillRect(19, 5, 10, 3);
  // Chassis
  ctx.fillStyle = '#1e293b';
  rounded(ctx, 5, 9, 22, 14, 6);
  ctx.fill();
  ctx.strokeStyle = '#ff3df0';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Glowing red-pink cyclops eye
  ctx.fillStyle = '#ff2a6d';
  circle(ctx, 16, 16, 4);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  circle(ctx, 15, 15, 1.4);
  ctx.fill();
}

function drawCharger(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  // Horns
  ctx.fillStyle = '#ffe96b';
  ctx.fillRect(4, 6, 4, 6);
  ctx.fillRect(24, 6, 4, 6);
  // Armored body
  ctx.fillStyle = '#7f1d1d';
  rounded(ctx, 5, 10, 22, 17, 5);
  ctx.fill();
  ctx.fillStyle = '#ef4444';
  rounded(ctx, 7, 11, 18, 7, 3);
  ctx.fill();
  // Angry eyes
  ctx.fillStyle = '#ffe96b';
  ctx.fillRect(9, 15, 5, 3);
  ctx.fillRect(18, 15, 5, 3);
  // Wheels
  ctx.fillStyle = '#0f172a';
  circle(ctx, 10, 28, 3);
  ctx.fill();
  circle(ctx, 22, 28, 3);
  ctx.fill();
}

function drawFriendBot(ctx: Ctx): void {
  ctx.clearRect(0, 0, 28, 28);
  // Halo / antenna
  ctx.fillStyle = '#7ef2d0';
  circle(ctx, 14, 4, 2.5);
  ctx.fill();
  // Cute round companion drone
  ctx.fillStyle = '#0ea5e9';
  rounded(ctx, 4, 7, 20, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#090e1f';
  rounded(ctx, 7, 11, 14, 7, 3);
  ctx.fill();
  // Happy eyes ^ ^
  ctx.fillStyle = '#7ef2d0';
  circle(ctx, 11, 14.5, 1.8);
  ctx.fill();
  circle(ctx, 17, 14.5, 1.8);
  ctx.fill();
}

function drawCrate(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  ctx.fillStyle = '#1e293b';
  rounded(ctx, 2, 2, 28, 28, 5);
  ctx.fill();
  ctx.strokeStyle = '#ffe96b';
  ctx.lineWidth = 2;
  ctx.strokeRect(3, 3, 26, 26);
  // '?' symbol
  ctx.fillStyle = '#ffe96b';
  ctx.fillRect(12, 8, 8, 3);
  ctx.fillRect(17, 11, 3, 4);
  ctx.fillRect(14, 15, 4, 3);
  ctx.fillRect(14, 21, 4, 3);
}

function drawShield(ctx: Ctx): void {
  ctx.clearRect(0, 0, 28, 28);
  ctx.fillStyle = 'rgba(59, 232, 255, 0.25)';
  circle(ctx, 14, 14, 12);
  ctx.fill();
  ctx.strokeStyle = '#3be8ff';
  ctx.lineWidth = 2.5;
  circle(ctx, 14, 14, 10);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  circle(ctx, 11, 10, 2.5);
  ctx.fill();
}

function drawBoostPad(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 16);
  ctx.fillStyle = '#0f172a';
  rounded(ctx, 1, 6, 30, 9, 3);
  ctx.fill();
  // Glowing neon chevrons >>
  ctx.strokeStyle = '#3be8ff';
  ctx.lineWidth = 2.5;
  [8, 17].forEach((x) => {
    ctx.beginPath();
    ctx.moveTo(x, 7);
    ctx.lineTo(x + 5, 10.5);
    ctx.lineTo(x, 14);
    ctx.stroke();
  });
}

function drawDisco(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 40);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(13, 18, 6, 22);
  // Disco cyber orb
  circle(ctx, 16, 12, 10);
  ctx.fillStyle = '#ff3df0';
  ctx.fill();
  ctx.fillStyle = '#3be8ff';
  ctx.fillRect(9, 8, 6, 4);
  ctx.fillStyle = '#ffe96b';
  ctx.fillRect(16, 12, 6, 4);
}

function drawStoryMale(ctx: Ctx): void {
  // 48x64 detailed male protagonist (lime beanie, blue tee, baggy pants w/ orange stripe)
  ctx.clearRect(0, 0, 48, 64);
  // Long dark hair behind
  ctx.fillStyle = '#1f1614';
  rounded(ctx, 10, 14, 28, 20, 8);
  ctx.fill();
  // Head
  ctx.fillStyle = '#f5cbb0';
  rounded(ctx, 14, 12, 20, 18, 8);
  ctx.fill();
  // Ears
  circle(ctx, 13, 21, 3);
  ctx.fill();
  circle(ctx, 35, 21, 3);
  ctx.fill();
  // Lime beanie
  ctx.fillStyle = '#a3e635';
  rounded(ctx, 12, 4, 24, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#65a30d';
  ctx.fillRect(12, 12, 24, 4);
  // Expressive eyes + thick eyebrows
  ctx.fillStyle = '#ffffff';
  circle(ctx, 20, 21, 3);
  ctx.fill();
  circle(ctx, 28, 21, 3);
  ctx.fill();
  ctx.fillStyle = '#1f1614';
  circle(ctx, 20.5, 21, 1.6);
  ctx.fill();
  circle(ctx, 28.5, 21, 1.6);
  ctx.fill();
  ctx.fillRect(17, 16, 6, 2);
  ctx.fillRect(25, 16, 6, 2);
  // Blue oversized graphic tee
  ctx.fillStyle = '#2563eb';
  rounded(ctx, 11, 30, 26, 17, 5);
  ctx.fill();
  ctx.fillStyle = '#a3e635';
  ctx.fillRect(15, 36, 18, 6);
  // Arms
  ctx.fillStyle = '#f5cbb0';
  rounded(ctx, 8, 35, 4, 10, 2);
  ctx.fill();
  rounded(ctx, 36, 35, 4, 10, 2);
  ctx.fill();
  // Baggy dark pants + orange stripe
  ctx.fillStyle = '#1e293b';
  rounded(ctx, 12, 46, 10, 14, 3);
  ctx.fill();
  rounded(ctx, 26, 46, 10, 14, 3);
  ctx.fill();
  ctx.fillStyle = '#f97316';
  ctx.fillRect(14, 48, 3, 10);
  ctx.fillRect(28, 48, 3, 10);
  // Sneakers
  ctx.fillStyle = '#0f172a';
  rounded(ctx, 11, 58, 11, 5, 2);
  ctx.fill();
  rounded(ctx, 26, 58, 11, 5, 2);
  ctx.fill();
}

function drawStoryFemale(ctx: Ctx): void {
  // 48x64 detailed female character (twin buns + colorful clips, white tee, black shorts, green-striped leg warmers)
  ctx.clearRect(0, 0, 48, 64);
  // Twin buns
  ctx.fillStyle = '#1e1b2e';
  circle(ctx, 9, 18, 6);
  ctx.fill();
  circle(ctx, 39, 18, 6);
  ctx.fill();
  // Hair base + bangs
  rounded(ctx, 12, 8, 24, 18, 9);
  ctx.fill();
  // Face
  ctx.fillStyle = '#f8d5bd';
  rounded(ctx, 14, 13, 20, 16, 8);
  ctx.fill();
  // Colorful hair clips
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(15, 11, 4, 2);
  ctx.fillStyle = '#3be8ff';
  ctx.fillRect(21, 10, 4, 2);
  ctx.fillStyle = '#ff3df0';
  ctx.fillRect(28, 11, 4, 2);
  // Eyes
  ctx.fillStyle = '#ffffff';
  circle(ctx, 20, 21, 3);
  ctx.fill();
  circle(ctx, 28, 21, 3);
  ctx.fill();
  ctx.fillStyle = '#312e81';
  circle(ctx, 20, 21, 1.7);
  ctx.fill();
  circle(ctx, 28, 21, 1.7);
  ctx.fill();
  // White graphic tee
  ctx.fillStyle = '#f8fafc';
  rounded(ctx, 14, 29, 20, 14, 4);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(18, 33, 12, 4);
  // Black shorts
  ctx.fillStyle = '#0f172a';
  rounded(ctx, 15, 42, 18, 6, 2);
  ctx.fill();
  // Arms
  ctx.fillStyle = '#f8d5bd';
  rounded(ctx, 10, 32, 4, 10, 2);
  ctx.fill();
  rounded(ctx, 34, 32, 4, 10, 2);
  ctx.fill();
  // Green/white striped leg-warmers + white sneakers
  ctx.fillStyle = '#e2e8f0';
  rounded(ctx, 15, 48, 7, 13, 2);
  ctx.fill();
  rounded(ctx, 26, 48, 7, 13, 2);
  ctx.fill();
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(15, 51, 7, 2);
  ctx.fillRect(26, 51, 7, 2);
  ctx.fillStyle = '#ffffff';
  rounded(ctx, 14, 59, 9, 4, 2);
  ctx.fill();
  rounded(ctx, 25, 59, 9, 4, 2);
  ctx.fill();
}

function drawStoryHorse(ctx: Ctx): void {
  // 2 frames of 64x64 (128x64): chestnut horse galloping
  ctx.clearRect(0, 0, 128, 64);
  const frame = (ox: number, stride: number) => {
    // Flowing tail
    ctx.fillStyle = '#9a3412';
    rounded(ctx, ox + 4, 26, 12, 16, 5);
    ctx.fill();
    // Body
    ctx.fillStyle = '#c2410c';
    rounded(ctx, ox + 12, 24, 34, 20, 9);
    ctx.fill();
    // Neck & Head
    rounded(ctx, ox + 38, 10, 14, 22, 6);
    ctx.fill();
    rounded(ctx, ox + 42, 10, 18, 12, 5);
    ctx.fill();
    // Tan muzzle & mane
    ctx.fillStyle = '#fed7aa';
    rounded(ctx, ox + 51, 14, 9, 8, 3);
    ctx.fill();
    ctx.fillStyle = '#7c2d12';
    rounded(ctx, ox + 34, 8, 8, 18, 4);
    ctx.fill();
    // Blue eye
    ctx.fillStyle = '#ffffff';
    circle(ctx, ox + 49, 14, 2.8);
    ctx.fill();
    ctx.fillStyle = '#0284c7';
    circle(ctx, ox + 49.5, 14, 1.6);
    ctx.fill();
    // Animated legs
    ctx.fillStyle = '#c2410c';
    rounded(ctx, ox + 14 - stride, 41, 6, 17, 3);
    ctx.fill();
    rounded(ctx, ox + 22 + stride, 41, 6, 17, 3);
    ctx.fill();
    rounded(ctx, ox + 36 - stride, 41, 6, 17, 3);
    ctx.fill();
    rounded(ctx, ox + 44 + stride, 41, 6, 17, 3);
    ctx.fill();
    // Hooves
    ctx.fillStyle = '#451a03';
    ctx.fillRect(ox + 14 - stride, 55, 6, 4);
    ctx.fillRect(ox + 22 + stride, 55, 6, 4);
    ctx.fillRect(ox + 36 - stride, 55, 6, 4);
    ctx.fillRect(ox + 44 + stride, 55, 6, 4);
  };
  frame(0, -3);
  frame(64, 3);
}

function drawStoryBoat(ctx: Ctx): void {
  // 112x56 wooden rowboat with planks, red stripe, benches, and oar
  ctx.clearRect(0, 0, 112, 56);
  // Hull
  ctx.fillStyle = '#92400e';
  ctx.beginPath();
  ctx.moveTo(6, 22);
  ctx.lineTo(106, 16);
  ctx.lineTo(90, 48);
  ctx.lineTo(22, 48);
  ctx.closePath();
  ctx.fill();
  // Red hull stripe
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(18, 36, 76, 4);
  // Inner benches
  ctx.fillStyle = '#d97706';
  ctx.fillRect(28, 22, 16, 4);
  ctx.fillRect(54, 20, 16, 4);
  ctx.fillRect(78, 19, 14, 4);
  // Oar
  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(52, 22);
  ctx.lineTo(36, 52);
  ctx.stroke();
}

function drawStoryGuard(ctx: Ctx): void {
  // 48x64 masked cyberpunk kidnapper/guard
  ctx.clearRect(0, 0, 48, 64);
  ctx.fillStyle = '#1e1b4b';
  rounded(ctx, 12, 10, 24, 20, 8);
  ctx.fill();
  // Glowing red visor mask
  ctx.fillStyle = '#ff2a6d';
  rounded(ctx, 15, 16, 18, 7, 3);
  ctx.fill();
  // Armored suit
  ctx.fillStyle = '#312e81';
  rounded(ctx, 10, 30, 28, 20, 5);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  rounded(ctx, 12, 48, 10, 12, 3);
  ctx.fill();
  rounded(ctx, 26, 48, 10, 12, 3);
  ctx.fill();
}

/* ------------------------------------------------------------------- entry */

export function createGameTextures(scene: Phaser.Scene): void {
  makeCanvas(scene, TEX.tileDirt, 32, 32, drawDirt);
  makeCanvas(scene, TEX.tileGrass, 32, 32, drawGrassTop);
  makeCanvas(scene, TEX.tileOneway, 32, 32, drawOneway);
  makeCanvas(scene, TEX.spike, 32, 32, drawSpike);
  makeCanvas(scene, TEX.spring, 32, 32, drawSpring);
  makeCanvas(scene, TEX.platform, 96, 24, drawPlatform);
  makeCanvas(scene, TEX.coin, 24, 24, drawCoin);
  makeCanvas(scene, TEX.goal, 32, 96, drawGoal);
  makeCanvas(scene, TEX.npc, 32, 32, drawNpc);
  makeCanvas(scene, TEX.walker, 64, 32, drawWalker);
  makeCanvas(scene, TEX.particle, 8, 8, (ctx) => {
    circle(ctx, 4, 4, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  });
  makeCanvas(scene, TEX.booster, 28, 28, drawBooster);
  makeCanvas(scene, TEX.birdToken, 28, 28, drawBirdToken);
  makeCanvas(scene, TEX.bird, 80, 32, drawBird);
  makeCanvas(scene, TEX.checkpoint, 64, 48, drawCheckpoint);
  makeCanvas(scene, TEX.snakeHole, 44, 20, drawSnakeHole);
  makeCanvas(scene, TEX.snake, 144, 48, drawSnake);
  makeCanvas(scene, TEX.laserGate, 32, 32, drawLaserGate);
  makeCanvas(scene, TEX.tunnelBlock, 32, 32, drawTunnelBlock);
  makeCanvas(scene, TEX.barrier, 32, 32, drawBarrier);
  makeCanvas(scene, TEX.boss, 96, 48, drawBoss);
  makeCanvas(scene, TEX.propCat, 36, 24, drawPropCat);
  makeCanvas(scene, TEX.propSign, 32, 40, drawPropSign);
  makeCanvas(scene, TEX.magnet, 28, 28, drawMagnet);
  makeCanvas(scene, TEX.drone, 32, 32, drawDrone);
  makeCanvas(scene, TEX.charger, 32, 32, drawCharger);
  makeCanvas(scene, TEX.friendBot, 28, 28, drawFriendBot);
  makeCanvas(scene, TEX.crate, 32, 32, drawCrate);
  makeCanvas(scene, TEX.shield, 28, 28, drawShield);
  makeCanvas(scene, TEX.boostPad, 32, 16, drawBoostPad);
  makeCanvas(scene, TEX.disco, 32, 40, drawDisco);
  makeCanvas(scene, TEX.storyMale, 48, 64, drawStoryMale);
  makeCanvas(scene, TEX.storyFemale, 48, 64, drawStoryFemale);
  makeCanvas(scene, TEX.storyHorse, 128, 64, drawStoryHorse);
  makeCanvas(scene, TEX.storyBoat, 112, 56, drawStoryBoat);
  makeCanvas(scene, TEX.storyGuard, 48, 64, drawStoryGuard);

  // Hero and strips: slice them into frames manually.
  makeCanvas(scene, TEX.hero, HERO_FRAME_SIZE * HERO_FRAME_COUNT, HERO_FRAME_SIZE, (ctx) => {
    drawHero(ctx);
  });
  addStripFrames(scene, TEX.hero, HERO_FRAME_COUNT, HERO_FRAME_SIZE);
  addStripFrames(scene, TEX.walker, 2, 32);
  addStripFrames(scene, TEX.bird, 2, 40, 32);
  addStripFrames(scene, TEX.checkpoint, 2, 32, 48);
  addStripFrames(scene, TEX.snake, 3, 48, 48);
  addStripFrames(scene, TEX.boss, 2, 48, 48);
  addStripFrames(scene, TEX.storyHorse, 2, 64, 64);
}

function addStripFrames(
  scene: Phaser.Scene,
  key: string,
  count: number,
  width: number,
  height = width,
): void {
  const texture = scene.textures.get(key);
  if (texture.frameTotal > 1) return;
  for (let i = 0; i < count; i++) {
    texture.add(i, 0, i * width, 0, width, height);
  }
}
