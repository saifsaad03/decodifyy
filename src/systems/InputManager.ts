import { TUNING } from '@/config/physics';

/**
 * One global input abstraction: keyboard today, touch (and whatever you add)
 * behind the same intents.
 *
 * Game code never asks "is Space down?" — it asks for the *intent*:
 * `input.left`, `input.right`, `input.down`, `input.jumpHeld`, `input.consumeJump()`.
 */

const LEFT_KEYS = ['ArrowLeft', 'KeyA'];
const RIGHT_KEYS = ['ArrowRight', 'KeyD'];
const DOWN_KEYS = ['ArrowDown', 'KeyS'];
const JUMP_KEYS = ['Space', 'KeyW', 'ArrowUp'];
const SPRINT_KEYS = ['KeyZ'];
const BOOSTER_KEYS = ['KeyE'];
const MUTE_KEYS = ['KeyM'];

const CAPTURED = new Set([
  ...LEFT_KEYS,
  ...RIGHT_KEYS,
  ...DOWN_KEYS,
  ...JUMP_KEYS,
  ...SPRINT_KEYS,
  ...BOOSTER_KEYS,
  ...MUTE_KEYS,
]);

class InputManager {
  private held = new Set<string>();
  private jumpQueued = false;
  private boosterQueued = false;
  private muteQueued = false;
  private touch = { left: false, right: false, jump: false, down: false };

  // Double-tap Auto Sprint state (Right Arrow / D)
  private lastRightTapAt = 0;
  private rightReleasedSinceTap = true;
  private autoSprinting = false;

  constructor() {
    if (typeof window === 'undefined') return;
    window.addEventListener('keydown', this.onKeyDown, { passive: false });
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
  }

  private onKeyDown = (event: KeyboardEvent): void => {
    if (!CAPTURED.has(event.code)) return;
    event.preventDefault();
    if (event.repeat) return;

    this.held.add(event.code);

    if (JUMP_KEYS.includes(event.code)) {
      this.jumpQueued = true;
    }
    if (SPRINT_KEYS.includes(event.code)) {
      this.autoSprinting = !this.autoSprinting;
    }
    if (BOOSTER_KEYS.includes(event.code)) {
      this.boosterQueued = true;
    }
    if (MUTE_KEYS.includes(event.code)) {
      this.muteQueued = true;
    }

    if (LEFT_KEYS.includes(event.code)) {
      // Pressing opposite direction cancels Auto Sprint.
      this.autoSprinting = false;
      this.lastRightTapAt = 0;
    }

    if (RIGHT_KEYS.includes(event.code)) {
      const now = performance.now();
      const elapsed = now - this.lastRightTapAt;
      if (this.rightReleasedSinceTap && elapsed >= 40 && elapsed <= TUNING.doubleTapMs) {
        this.autoSprinting = true;
      }
      this.lastRightTapAt = now;
      this.rightReleasedSinceTap = false;
    }
  };

  private onKeyUp = (event: KeyboardEvent): void => {
    if (!CAPTURED.has(event.code)) return;
    event.preventDefault();
    this.held.delete(event.code);

    if (RIGHT_KEYS.includes(event.code) && !RIGHT_KEYS.some((k) => this.held.has(k))) {
      this.rightReleasedSinceTap = true;
    }
  };

  private onBlur = (): void => {
    this.held.clear();
    this.touch.left = this.touch.right = this.touch.jump = this.touch.down = false;
    this.autoSprinting = false;
  };

  get left(): boolean {
    return this.touch.left || LEFT_KEYS.some((k) => this.held.has(k));
  }

  get right(): boolean {
    return this.touch.right || RIGHT_KEYS.some((k) => this.held.has(k));
  }

  get down(): boolean {
    return this.touch.down || DOWN_KEYS.some((k) => this.held.has(k));
  }

  get autoSprint(): boolean {
    return this.autoSprinting;
  }

  cancelAutoSprint(): void {
    this.autoSprinting = false;
  }

  /** True while a jump button is held — used for variable jump height. */
  get jumpHeld(): boolean {
    return this.touch.jump || JUMP_KEYS.some((k) => this.held.has(k));
  }

  /**
   * Returns true exactly once per jump press. The player calls this every
   * frame; the result feeds the jump buffer.
   */
  consumeJump(): boolean {
    if (!this.jumpQueued) return false;
    this.jumpQueued = false;
    return true;
  }

  consumeBooster(): boolean {
    if (!this.boosterQueued) return false;
    this.boosterQueued = false;
    return true;
  }

  consumeMute(): boolean {
    if (!this.muteQueued) return false;
    this.muteQueued = false;
    return true;
  }

  /** Called by on-screen touch buttons. */
  setTouch(action: 'left' | 'right' | 'jump' | 'down', down: boolean): void {
    this.touch[action] = down;
    if (action === 'jump' && down) this.jumpQueued = true;
    if (action === 'left' && down) this.autoSprinting = false;
  }

  /** Drop transient state between levels so a held key does not leak. */
  clearTransient(): void {
    this.jumpQueued = false;
    this.boosterQueued = false;
    this.muteQueued = false;
    this.autoSprinting = false;
    this.lastRightTapAt = 0;
  }

  destroy(): void {
    if (typeof window === 'undefined') return;
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
  }
}

export const input = new InputManager();
