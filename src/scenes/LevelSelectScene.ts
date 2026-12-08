import Phaser from 'phaser';
import { GAME, SCENES } from '@/config/game';
import { resolveTheme } from '@/config/theme';
import { createBackground } from '@/core/background';
import { WORLDS } from '@/levels/worlds';
import { gameState } from '@/systems/GameState';
import { save } from '@/systems/SaveManager';
import { Button } from '@/ui/Button';
import type { LevelDef } from '@/types';

interface LevelMeta {
  difficulty: string;
  diffColor: string;
  desc: string;
  icon: string;
}

const LEVEL_META: Record<string, LevelMeta> = {
  '1-1': {
    difficulty: 'EASY',
    diffColor: '#7ef2d0',
    desc: 'Enter the Neon Grid. Master movement, jumps, and stomping cyber-bots.',
    icon: '01',
  },
  '1-2': {
    difficulty: 'EASY-MED',
    diffColor: '#7ef2d0',
    desc: 'Watch for suspicious holes, Burrow Snakes, Checkpoints, and your first low tunnel.',
    icon: '02',
  },
  '1-3': {
    difficulty: 'MEDIUM',
    diffColor: '#ffe96b',
    desc: 'Scale high cyber-platforms with Double Jump and slide under security tunnels.',
    icon: '03',
  },
  '1-4': {
    difficulty: 'MEDIUM',
    diffColor: '#ffe96b',
    desc: 'Find the rare Bird Token for a Sky Bonus coin run and dodge Neon Laser Gates.',
    icon: '04',
  },
  '1-5': {
    difficulty: 'MEDIUM',
    diffColor: '#ffe96b',
    desc: 'Navigate Burrow Snake ambushes, broken digital tunnels, and a mid-level Checkpoint.',
    icon: '05',
  },
  '1-6': {
    difficulty: 'MED-HARD',
    diffColor: '#ff9f1c',
    desc: 'Grab Energy Boosters (E) for 5s invincible Energy Rush and Sprint-Slide stretches.',
    icon: '06',
  },
  '1-7': {
    difficulty: 'HARD',
    diffColor: '#ff8ba5',
    desc: 'Brave shifting weather, snowstorms, frozen low tunnels, and rotating barriers.',
    icon: '07',
  },
  '1-8': {
    difficulty: 'HARD',
    diffColor: '#ff8ba5',
    desc: 'Full digital gauntlet: moving platforms, lasers, snakes, bird bonus, and boosters.',
    icon: '08',
  },
  '1-9': {
    difficulty: 'BOSS',
    diffColor: '#ff3df0',
    desc: 'Infiltrate the core and stomp the Glitch Boss 5 times to decode the city!',
    icon: '★',
  },
  '1-10': {
    difficulty: 'SHOWCASE',
    diffColor: '#3be8ff',
    desc: 'THE ULTIMATE DIGITAL CHAOS: All 9 sectors, every mechanic, and the Glitch Boss!',
    icon: '⚡',
  },
};

const NODE_POSITIONS: Array<{ x: number; y: number }> = [
  { x: 80, y: 155 },
  { x: 168, y: 235 },
  { x: 256, y: 155 },
  { x: 344, y: 245 },
  { x: 432, y: 160 },
  { x: 520, y: 245 },
  { x: 608, y: 155 },
  { x: 696, y: 235 },
  { x: 784, y: 155 },
  { x: 874, y: 225 },
];

interface MapNode {
  level: LevelDef;
  circle: Phaser.GameObjects.Arc;
  ring: Phaser.GameObjects.Arc;
  unlocked: boolean;
}

/**
 * Cyberpunk World Map Level Selection: 9 connected nodes with environment
 * preview, difficulty, completion stars, and judge [U] unlock-all button.
 */
export class LevelSelectScene extends Phaser.Scene {
  private nodes: MapNode[] = [];
  private selected = 0;

  private infoTitle!: Phaser.GameObjects.Text;
  private infoDiff!: Phaser.GameObjects.Text;
  private infoDesc!: Phaser.GameObjects.Text;
  private infoBest!: Phaser.GameObjects.Text;
  private themeSwatch!: Phaser.GameObjects.Rectangle;
  private playBtn!: Button;

  constructor() {
    super(SCENES.LEVEL_SELECT);
  }

  create(): void {
    this.nodes = [];
    createBackground(this, resolveTheme('cyber'), GAME.WIDTH);

    this.add
      .text(32, 34, 'CYBER WORLD MAP', {
        fontFamily: GAME.FONT,
        fontSize: '30px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#090e1f',
        strokeThickness: 6,
      })
      .setOrigin(0, 0.5);

    this.add
      .text(32, 62, 'Select a node on the digital grid · Beat a level to unlock the next', {
        fontFamily: GAME.MONO,
        fontSize: '12px',
        color: '#3be8ff',
      })
      .setOrigin(0, 0.5);

    const storyBtn = this.add
      .text(GAME.WIDTH - 168, 38, '[S] FULL STORY', {
        fontFamily: GAME.MONO,
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#090e1f',
        backgroundColor: '#ffe96b',
        padding: { x: 10, y: 6 },
      })
      .setOrigin(1, 0.5)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => this.startFullStory());
    storyBtn.on('pointerover', () => storyBtn.setAlpha(0.85));
    storyBtn.on('pointerout', () => storyBtn.setAlpha(1));

    const unlockBtn = this.add
      .text(GAME.WIDTH - 24, 38, '[U] UNLOCK ALL', {
        fontFamily: GAME.MONO,
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#090e1f',
        backgroundColor: '#7ef2d0',
        padding: { x: 10, y: 6 },
      })
      .setOrigin(1, 0.5)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => {
        save.unlockAll(WORLDS.flatMap((w) => w.levels.map((l) => l.id)));
        this.scene.restart();
      });
    unlockBtn.on('pointerover', () => unlockBtn.setAlpha(0.85));
    unlockBtn.on('pointerout', () => unlockBtn.setAlpha(1));

    const levels = WORLDS.flatMap((w) => w.levels);

    // Draw connecting cyber-circuit lines between nodes
    const lines = this.add.graphics();
    for (let i = 0; i < levels.length - 1; i++) {
      const a = NODE_POSITIONS[i];
      const b = NODE_POSITIONS[i + 1];
      if (!a || !b) continue;
      const nextUnlocked = save.isUnlocked(levels[i + 1].id);
      lines.lineStyle(3, nextUnlocked ? 0x3be8ff : 0x263459, nextUnlocked ? 0.85 : 0.6);
      lines.beginPath();
      lines.moveTo(a.x, a.y);
      lines.lineTo(b.x, b.y);
      lines.strokePath();
    }

    // Create interactive map nodes
    levels.forEach((level, idx) => {
      const pos = NODE_POSITIONS[idx] ?? { x: 100 + idx * 90, y: 200 };
      const unlocked = save.isUnlocked(level.id);
      const best = save.bestFor(level.id);
      const theme = resolveTheme(level.theme);

      const ring = this.add.circle(pos.x, pos.y, 30, 0x3be8ff, 0).setStrokeStyle(3, 0xffe96b, 0);
      const circle = this.add
        .circle(pos.x, pos.y, 23, unlocked ? theme.sky : 0x12182b, 0.96)
        .setStrokeStyle(3, unlocked ? 0x3be8ff : 0x475569, 1)
        .setInteractive({ useHandCursor: true });

      const meta = LEVEL_META[level.id];
      this.add
        .text(pos.x, pos.y, unlocked ? (meta?.icon ?? level.id) : '🔒', {
          fontFamily: GAME.MONO,
          fontSize: unlocked ? '15px' : '16px',
          fontStyle: 'bold',
          color: unlocked ? '#ffffff' : '#64748b',
        })
        .setOrigin(0.5);

      this.add
        .text(pos.x, pos.y + 34, level.id, {
          fontFamily: GAME.MONO,
          fontSize: '12px',
          fontStyle: 'bold',
          color: unlocked ? '#dbe7ff' : '#64748b',
        })
        .setOrigin(0.5);

      if (best) {
        const tickBg = this.add.circle(pos.x + 19, pos.y - 19, 10, 0x22c55e, 1).setStrokeStyle(2, 0xffffff, 0.9);
        tickBg.setDepth(5);
        this.add
          .text(pos.x + 19, pos.y - 19, '✓', {
            fontFamily: GAME.FONT,
            fontSize: '13px',
            fontStyle: 'bold',
            color: '#ffffff',
          })
          .setOrigin(0.5)
          .setDepth(6);
      }

      circle.on('pointerdown', () => {
        if (this.selected === idx) this.startSelected();
        else this.select(idx);
      });

      this.nodes.push({ level, circle, ring, unlocked });
    });

    // Bottom Inspector Panel
    const inspector = this.add
      .rectangle(GAME.WIDTH / 2, 412, 880, 146, 0x0b1024, 0.92)
      .setOrigin(0.5);
    inspector.setStrokeStyle(2, 0x3be8ff, 0.65);

    this.themeSwatch = this.add
      .rectangle(88, 412, 64, 96, 0x0b0d1f, 1)
      .setStrokeStyle(2, 0xff3df0, 0.75);

    this.infoTitle = this.add
      .text(140, 362, '', {
        fontFamily: GAME.FONT,
        fontSize: '24px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0, 0);

    this.infoDiff = this.add
      .text(140, 394, '', {
        fontFamily: GAME.MONO,
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#7ef2d0',
      })
      .setOrigin(0, 0);

    this.infoDesc = this.add
      .text(140, 416, '', {
        fontFamily: GAME.FONT,
        fontSize: '14px',
        color: '#dbe7ff',
        wordWrap: { width: 520 },
      })
      .setOrigin(0, 0);

    this.infoBest = this.add
      .text(140, 456, '', {
        fontFamily: GAME.MONO,
        fontSize: '12px',
        color: '#9fb4cc',
      })
      .setOrigin(0, 0);

    this.playBtn = new Button(this, 800, 412, 'PLAY NODE', {
      width: 170,
      height: 46,
      primary: true,
      onClick: () => this.startSelected(),
    });

    this.add
      .text(
        GAME.WIDTH / 2,
        GAME.HEIGHT - 20,
        '← →  select node      ENTER  launch      1-9 / 0  quick play      U  unlock all      ESC  back',
        { fontFamily: GAME.MONO, fontSize: '12px', color: '#dbe7ff' },
      )
      .setOrigin(0.5);

    this.select(0);

    this.input.keyboard?.on('keydown-LEFT', () => this.move(-1));
    this.input.keyboard?.on('keydown-RIGHT', () => this.move(1));
    this.input.keyboard?.on('keydown-ENTER', () => this.startSelected());
    this.input.keyboard?.on('keydown-SPACE', () => this.startSelected());
    this.input.keyboard?.on('keydown-U', () => {
      save.unlockAll(levels.map((l) => l.id));
      this.scene.restart();
    });
    this.input.keyboard?.on('keydown-S', () => this.startFullStory());
    this.input.keyboard?.on('keydown-ESC', () => this.scene.start(SCENES.TITLE));
    this.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
      const match = /^Digit([0-9])$/.exec(event.code);
      if (!match) return;
      const num = Number(match[1]);
      const index = num === 0 ? 9 : num - 1;
      if (index < this.nodes.length) {
        this.select(index);
        this.startSelected();
      }
    });
  }

  private startFullStory(): void {
    gameState.startRun('1-1');
    this.scene.start(SCENES.STORY, {
      storyId: 'opening',
      playlist: [
        'after-1-1',
        'after-1-2',
        'after-1-3',
        'after-1-4',
        'after-1-5',
        'after-1-6',
        'after-1-7',
        'after-1-8',
        'after-1-9',
      ],
      nextScene: SCENES.LEVEL_SELECT,
    });
  }

  private move(delta: number): void {
    const count = this.nodes.length;
    if (count === 0) return;
    this.select((this.selected + delta + count) % count);
  }

  private select(index: number): void {
    this.selected = index;
    this.nodes.forEach((node, i) => {
      const isSel = i === index;
      node.ring.setStrokeStyle(3, 0xffe96b, isSel ? 1 : 0);
      node.circle.setScale(isSel ? 1.15 : 1);
    });

    const node = this.nodes[index];
    if (!node) return;
    const lvl = node.level;
    const meta = LEVEL_META[lvl.id];
    const theme = resolveTheme(lvl.theme);
    const best = save.bestFor(lvl.id);

    this.themeSwatch.setFillStyle(theme.sky, 1);
    this.themeSwatch.setStrokeStyle(2, theme.accent, 1);
    this.infoTitle.setText(`${lvl.id} · ${lvl.name}`);
    this.infoDiff
      .setText(
        `${meta?.difficulty ?? 'NORMAL'}   ·   THEME: ${(lvl.theme ?? 'cyber').toUpperCase()}   ·   ${node.unlocked ? 'UNLOCKED' : 'LOCKED'}`,
      )
      .setColor(node.unlocked ? (meta?.diffColor ?? '#7ef2d0') : '#ff8ba5');
    this.infoDesc.setText(meta?.desc ?? '');
    this.infoBest
      .setText(
        best
          ? `✓ COMPLETED   ·   BEST: ${best.coins} coins · ${best.score} pts`
          : 'NOT COMPLETED YET',
      )
      .setColor(best ? '#4ade80' : '#9fb4cc');
    this.playBtn.setAlpha(node.unlocked ? 1 : 0.45);
  }

  private startSelected(): void {
    const node = this.nodes[this.selected];
    if (!node || !node.unlocked) return;
    gameState.startRun(node.level.id);
    this.scene.start(SCENES.GAME, { levelId: node.level.id });
  }
}
