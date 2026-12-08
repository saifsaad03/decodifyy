import Phaser from 'phaser';
import { GAME } from '@/config/game';

export interface ButtonOptions {
  width?: number;
  height?: number;
  primary?: boolean;
  onClick: () => void;
}

/**
 * Cyberpunk-styled menu button with neon border and hover feedback.
 */
export class Button extends Phaser.GameObjects.Container {
  private bg: Phaser.GameObjects.Rectangle;
  private labelText: Phaser.GameObjects.Text;
  private normal: number;
  private hover: number;
  private borderColor: number;

  constructor(scene: Phaser.Scene, x: number, y: number, label: string, options: ButtonOptions) {
    super(scene, x, y);

    const width = options.width ?? 240;
    const height = options.height ?? 44;
    this.normal = options.primary ? 0x0e4d64 : 0x111a33;
    this.hover = options.primary ? 0x166f8f : 0x1c2a52;
    this.borderColor = options.primary ? 0x3be8ff : 0x7b2cbf;

    this.bg = scene.add.rectangle(0, 0, width, height, this.normal, 0.95).setOrigin(0.5);
    this.bg.setStrokeStyle(2, this.borderColor, 0.75);

    this.labelText = scene.add
      .text(0, 0, label, {
        fontFamily: GAME.FONT,
        fontSize: '17px',
        fontStyle: 'bold',
        color: '#f4f8ff',
      })
      .setOrigin(0.5);

    this.add([this.bg, this.labelText]);
    this.setSize(width, height);
    this.setInteractive({ useHandCursor: true });

    this.on('pointerover', () => {
      this.bg.setFillStyle(this.hover);
      this.bg.setStrokeStyle(2, 0x3be8ff, 1);
      this.setScale(1.03);
    });
    this.on('pointerout', () => {
      this.bg.setFillStyle(this.normal);
      this.bg.setStrokeStyle(2, this.borderColor, 0.75);
      this.setScale(1);
    });
    this.on('pointerdown', () => {
      this.bg.setFillStyle(this.normal);
      this.setScale(0.98);
      options.onClick();
    });

    scene.add.existing(this);
  }

  setSelected(selected: boolean): void {
    this.bg.setFillStyle(selected ? this.hover : this.normal);
    this.bg.setStrokeStyle(selected ? 3 : 2, selected ? 0x3be8ff : this.borderColor, selected ? 1 : 0.75);
  }
}
