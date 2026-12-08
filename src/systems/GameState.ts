import { bus } from '@/core/EventBus';

export interface CheckpointPos {
  levelId: string;
  x: number;
  y: number;
}

/**
 * Run state that must survive a scene restart: lives, coins, score, boosters,
 * and active checkpoint for the current level.
 */
class GameState {
  lives = 3;
  /** Coins collected across the whole run (shown in the HUD). */
  coins = 0;
  score = 0;
  /** Coins collected in the current level (saved as the level best). */
  levelCoins = 0;
  levelDeaths = 0;
  currentLevelId = '';

  /** Unused Energy Boosters carried across levels. */
  boosters = 0;
  private collectedBoosterKeys = new Set<string>();
  checkpoint: CheckpointPos | null = null;

  startRun(levelId: string): void {
    this.lives = 3;
    this.coins = 0;
    this.score = 0;
    this.boosters = 0;
    this.collectedBoosterKeys.clear();
    this.checkpoint = null;
    this.startLevel(levelId);
  }

  /** Entering a new level keeps lives/score/boosters, resets per-level counters. */
  startLevel(levelId: string): void {
    if (this.currentLevelId !== levelId) {
      this.checkpoint = null;
      this.collectedBoosterKeys.clear();
      this.levelDeaths = 0;
    }
    this.currentLevelId = levelId;
    this.levelCoins = 0;
  }

  addCoin(): void {
    this.coins += 1;
    this.levelCoins += 1;
    this.addScore(10);
    bus.emit('coins:changed', { coins: this.coins });
  }

  addScore(points: number): void {
    this.score += points;
    bus.emit('score:changed', { score: this.score });
  }

  hasCollectedBooster(key: string): boolean {
    return this.collectedBoosterKeys.has(key);
  }

  addBooster(key: string): void {
    this.collectedBoosterKeys.add(key);
    this.boosters += 1;
    bus.emit('boosters:changed', { boosters: this.boosters });
  }

  consumeBooster(): boolean {
    if (this.boosters <= 0) return false;
    this.boosters -= 1;
    bus.emit('boosters:changed', { boosters: this.boosters });
    return true;
  }

  setCheckpoint(levelId: string, x: number, y: number): void {
    this.checkpoint = { levelId, x, y };
    bus.emit('checkpoint:activated', { x, y });
  }

  /** Returns true when the player still has lives left. */
  loseLife(): boolean {
    this.lives = Math.max(0, this.lives - 1);
    this.levelDeaths += 1;
    bus.emit('lives:changed', { lives: this.lives });
    if (this.lives <= 0) {
      this.checkpoint = null;
    }
    return this.lives > 0;
  }

  reset(): void {
    this.lives = 3;
    this.coins = 0;
    this.score = 0;
    this.levelCoins = 0;
    this.currentLevelId = '';
    this.boosters = 0;
    this.collectedBoosterKeys.clear();
    this.checkpoint = null;
  }
}

export const gameState = new GameState();
