# Decodify — DECODE: THE LAST JOURNEY

**Decodify** is a story-driven 2D cyberpunk mystery platformer built with **Phaser 3 + TypeScript + Vite** for the **Decode December: Online Preliminary Hackathon**.

> **Project Identity:** The game name **Decodify** is preserved across `package.json`, `index.html`, this `README.md`, and the Title screen.

---

## Quickstart

Install **Node 22.12+ LTS** (`node -v` to verify), then run:

```bash
npm install
npm run dev
```

On Windows PowerShell, if `npm` fails with a script execution policy error, run `npm.cmd`. Open the printed URL to watch the full **Story Mode** intro (press `SPACE` to advance chapters or `ESC` to jump straight to the Title Menu).

---

## Story Mode: `DECODE: THE LAST JOURNEY`

On launch (or anytime via **`[S] FULL STORY`** in Level Select), [StoryScene.ts](src/scenes/StoryScene.ts) presents a continuous 10-chapter narrative across **Levels 1-1 to 1-9**:

- **Opening Ambush:** The protagonist and his girlfriend are ambushed by masked cyber-guards; he is knocked down, she is kidnapped, and he discovers a clue to begin the rescue.
- **Chapters 1–8 (`1-1` → `1-8`):** River Boat Escape → Horse Journey → Illustrated Letter & Map → Forgotten Forest → Abandoned Train Station → Stormy Mountain → Secret Facility → Enemy Fortress.
- **Epilogue (`1-9`):** Defeat the Glitch Boss, open the vault, and reunite (**`YOU FOUND HER!` → `THE END`**).
- **Standalone Showcase (`1-10`):** *The Ultimate Digital Chaos* is a separate 9-sector bonus level combining every mechanic in one run.

---

## Controls

| Action | Keys |
| :--- | :--- |
| Move | `A` / `D` or `Left` / `Right` |
| Auto Sprint | `Z` (toggles on/off; `Left` / `A` cancels) |
| Cyber Slide / Duck | Hold `Down` or `S` |
| Jump / Double Jump | `Space`, `W`, or `Up` (press twice in air for Double Jump) |
| Energy Booster (5s Rush) | `E` |
| Mute / Unmute Audio | `M` |
| Pause | `Esc` or `P` |
| Restart level | `R` |
| Unlock all levels (Level Select) | `U` (or click `[U] UNLOCK ALL`) |
| Replay Full Story (Level Select) | `S` (or click `[S] FULL STORY`) |
| Live Physics Tuning Panel | `~` (backtick) |
| Erase saved progress | `R` twice on the Title screen |

Touch devices receive on-screen controls automatically via [TouchControls.ts](src/ui/TouchControls.ts).

---

## Gameplay, Characters & Features

### Characters & Visuals
- **Protagonist & Girlfriend:** Custom procedural pixel sprites ([textures.ts](src/core/textures.ts)) — the hero in a lime-green beanie, blue graphic tee, and orange-striped cargo pants; his girlfriend in twin buns with colorful hair clips, white tee, and green-striped leg-warmers.
- **Cyberpunk Atmosphere:** `1.65×` follow camera with look-ahead, 3-layer parallax city with animated neon billboards, beveled cyber-steel tiles, neon hover-platforms, and a unified 15-second **Day / Night / Summer / Winter** cycle ([EnvironmentSystem.ts](src/systems/EnvironmentSystem.ts)).

### Mechanics & Power-Ups
- **Cyber Slide:** Shrinks the player's physics hitbox (`18×13`) with `canStandUp()` headroom checks so the player slides cleanly under low tunnels, laser gates, and rotating barriers without clipping into ceilings.
- **Energy Boosters (`E`):** Max 2 per level, carry across levels, and trigger 5 seconds of max-speed invulnerable **Energy Rush** (preserving void/boundary death rules).
- **Bird Companion Token:** Summons an animated Cyber Bird for a safe **Sky Bonus** coin flight before returning safely to the level.
- **Cyber Magnet & Cyber Shield:** 8-second coin-pull magnet (`powerup.magnet`) and a 1-hit damage-absorbing bubble shield (`powerup.shield`).
- **Interactive Activities:** `MysteryCrate` (`interact.crate`), `BoostPad` (`pad.boost`), `DiscoTerminal` (`interact.disco`), `FriendBot` (`npc.friend` following companion), and decorative `CyberProp`s (`prop.cat`, `prop.sign`).
- **Checkpoints & 3-Life Rule:** Mid-level checkpoints ([Checkpoint.ts](src/entities/Checkpoint.ts)) save respawn positions without granting extra lives or resetting the strict 3-life counter.

### Enemies & Hazards
- **Burrow Snake (`enemy.snake`) vs. Empty Holes (`hole.empty`):** Cracked glowing pits; snake holes rumble with a `0.55s` `! SNAKE !` dust warning before emerging and lunging, while empty holes peek harmless funny props (`👀`, `🧦`, `🐛`).
- **Cyber Enemies:** `Walker`, `CyberDrone` (hovering sine-wave patrol), `NeonCharger` (charges on sight), and the 5-HP `BossGlitch` (`enemy.boss`).
- **Hazards:** `LaserGate` (off/warning/active rhythm), `TunnelBlock`, `RotatingBarrier`, `Spikes`, and `MovingPlatform`.

### Audio & Offline-Safe AI
- **Audio ([sfx.ts](src/core/sfx.ts)):** Multi-track Web Audio synthwave music and procedural SFX with persistent volume sliders in [SettingsScene.ts](src/scenes/SettingsScene.ts) and `M`-key mute. Degrades silently if Web Audio or `public/audio/` files are unavailable.
- **Optional AI Bonus ([ai/client.ts](src/ai/client.ts)):** Non-blocking NPC dialogue enhancement when `VITE_AI_API_KEY` or `VITE_AI_BASE_URL` is configured in `.env.local`; completely skipped offline so there are zero proxy errors and authored dialogue always works.

---

## Levels (`1-1` to `1-10`)

| ID | Name | Focus |
| :--- | :--- | :--- |
| `1-1` | Digital Awakening | Core movement, coins, stomping cyber-bots |
| `1-2` | The Toolkit | Moving platforms, springs, FriendBot, Bird Token, Burrow Snake, Checkpoint, Slide Tunnel |
| `1-3` | Double Trouble | Double Jump towers, Cyber Drones, Magnet, Shield, Boost Pad, Disco Terminal |
| `1-4` | Bird's Paradise | Bird Companion Sky Bonus & Neon Laser Gates |
| `1-5` | The Checkpoint Chaos | Burrow Snake ambushes, Empty Holes, Broken Digital Tunnels |
| `1-6` | Energy Rush | Auto Sprint (`Z`), Energy Boosters (`E`), Neon Chargers, Sprint-Slide |
| `1-7` | The Frozen Glitch | Winter/weather shifts, frozen tunnels, Rotating Barriers |
| `1-8` | Digital Nightmare | 3-tier verticality combining moving platforms, lasers, snakes, drones, and boosters |
| `1-9` | The Final Glitch | Security gauntlet and the 5-HP Glitch Boss finale |
| `1-10` | The Ultimate Digital Chaos | Standalone 9-sector all-feature showcase level |

---

## Project Map

```text
src/
  main.ts                 Phaser config + scene list
  types.ts                Shared Phaser-free types
  ai/client.ts            Optional OpenAI-compatible client
  config/                 game.ts, physics.ts, theme.ts
  core/                   EventBus, Registry, textures, animations, background, sfx
  content/                PLAYER_SPEC + entity registrations (index.ts)
  data/                   legend.ts, story.ts
  entities/               Player, Enemy, BurrowSnake, CyberDrone, NeonCharger, BossGlitch,
                          Coin, EnergyBooster, BirdToken, MagnetPowerup, ShieldPowerup,
                          Checkpoint, MysteryCrate, BoostPad, DiscoTerminal, FriendBot,
                          LaserGate, TunnelBlock, RotatingBarrier, EmptyHole, CyberProp, etc.
  levels/                 worlds.ts + world1/1-1.json .. 1-10.json
  scenes/                 Boot, Story, Title, LevelSelect, Settings, Credits, Game, Hud, Pause, Result
  systems/                InputManager, GameState, SaveManager, LevelManager, EnvironmentSystem
  ui/                     Button, TuningPanel, TouchControls
scripts/                  validate-levels.ts, verify-submission.ts
tests/                    Unit tests (Vitest) + E2E smoke test (Playwright)
```

---

## Verification & Scripts

Run `npm run check` before submitting (verifies the `Decodify` name, scans `src/` for hardcoded keys, and runs `validate`, `typecheck`, `test`, and `build`):

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite dev server with hot reload |
| `npm run check` | Run identity check, secret scan, `validate`, `typecheck`, `test`, and `build` |
| `npm run validate` | Validate all level JSON files (`1-1` through `1-10`) |
| `npm run typecheck` | Run `tsc --noEmit` |
| `npm test` | Run Vitest unit tests |
| `npm run build` | Type-check and build production bundle into `dist/` |

---

## Note for Organizers and Judges

On **Level Select**, press **`U`** (or click **`[U] UNLOCK ALL`**) to unlock all 10 levels immediately, and press **`S`** (or click **`[S] FULL STORY`**) to watch the full 10-chapter story.
