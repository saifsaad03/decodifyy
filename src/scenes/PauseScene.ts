import Phaser from 'phaser';
import { DEPTH, GAME, SCENES } from '@/config/game';
import { getLevel } from '@/levels/worlds';
import { input } from '@/systems/InputManager';
import { Button } from '@/ui/Button';

/** Cyberpunk Pause overlay. Runs above the frozen game scene. */
export class PauseScene extends Phaser.Scene {
  private levelId = '1-1';

  constructor() {
    super(SCENES.PAUSE);
  }

  create(data: { levelId?: string }): void {
    this.levelId = data.levelId ?? '1-1';
    const level = getLevel(this.levelId);
    input.clearTransient();

    this.add
      .rectangle(0, 0, GAME.WIDTH, GAME.HEIGHT, 0x050814, 0.8)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(DEPTH.overlay - 1);

    const panel = this.add
      .rectangle(GAME.WIDTH / 2, GAME.HEIGHT / 2, 420, 390, 0x0b1024, 0.95)
      .setDepth(DEPTH.overlay);
    panel.setStrokeStyle(2, 0x3be8ff, 0.75);

    this.add
      .text(GAME.WIDTH / 2, 114, 'PAUSED', {
        fontFamily: GAME.FONT,
        fontSize: '42px',
        fontStyle: 'bold',
        color: '#3be8ff',
        stroke: '#090e1f',
        strokeThickness: 6,
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay + 1);

    this.add
      .text(GAME.WIDTH / 2, 156, `${level?.id ?? this.levelId} · ${level?.name ?? ''}`, {
        fontFamily: GAME.MONO,
        fontSize: '13px',
        color: '#ff3df0',
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay + 1);

    const btnResume = new Button(this, GAME.WIDTH / 2, 210, 'RESUME', {
      width: 250,
      height: 42,
      primary: true,
      onClick: () => this.resume(),
    });
    btnResume.setDepth(DEPTH.overlay + 1);

    const btnRestart = new Button(this, GAME.WIDTH / 2, 262, 'RESTART LEVEL', {
      width: 250,
      height: 42,
      onClick: () => this.restart(),
    });
    btnRestart.setDepth(DEPTH.overlay + 1);

    const btnSettings = new Button(this, GAME.WIDTH / 2, 314, 'SETTINGS', {
      width: 250,
      height: 42,
      onClick: () => this.openSettings(),
    });
    btnSettings.setDepth(DEPTH.overlay + 1);

    const btnMenu = new Button(this, GAME.WIDTH / 2, 366, 'MAIN MENU', {
      width: 250,
      height: 42,
      onClick: () => this.mainMenu(),
    });
    btnMenu.setDepth(DEPTH.overlay + 1);

    this.add
      .text(GAME.WIDTH / 2, 424, 'ESC / P resume   ·   R restart   ·   Q main menu', {
        fontFamily: GAME.MONO,
        fontSize: '12px',
        color: '#9fb4cc',
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.overlay + 1);

    this.input.keyboard?.on('keydown-ESC', () => this.resume());
    this.input.keyboard?.on('keydown-P', () => this.resume());
    this.input.keyboard?.on('keydown-R', () => this.restart());
    this.input.keyboard?.on('keydown-Q', () => this.mainMenu());
  }

  private resume(): void {
    this.scene.resume(SCENES.GAME);
    this.scene.stop();
  }

  private restart(): void {
    const manager = this.scene.manager;
    manager.stop(SCENES.PAUSE);
    manager.stop(SCENES.HUD);
    manager.stop(SCENES.GAME);
    manager.start(SCENES.GAME, { levelId: this.levelId });
  }

  private openSettings(): void {
    this.scene.stop();
    this.scene.launch(SCENES.SETTINGS, { returnTo: SCENES.PAUSE, levelId: this.levelId });
  }

  private mainMenu(): void {
    const manager = this.scene.manager;
    manager.stop(SCENES.PAUSE);
    manager.stop(SCENES.HUD);
    manager.stop(SCENES.GAME);
    manager.start(SCENES.TITLE);
  }
}
