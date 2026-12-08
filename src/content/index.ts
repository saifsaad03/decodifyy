import { registerEntity } from '@/core/Registry';
import { BirdToken } from '@/entities/BirdToken';
import { BoostPad } from '@/entities/BoostPad';
import { Checkpoint } from '@/entities/Checkpoint';
import { Coin } from '@/entities/Coin';
import { CyberProp } from '@/entities/CyberProp';
import { DiscoTerminal } from '@/entities/DiscoTerminal';
import { EmptyHole } from '@/entities/EmptyHole';
import { EnergyBooster } from '@/entities/EnergyBooster';
import { FriendBot } from '@/entities/FriendBot';
import { Goal } from '@/entities/Goal';
import { LaserGate } from '@/entities/LaserGate';
import { MagnetPowerup } from '@/entities/MagnetPowerup';
import { MovingPlatform } from '@/entities/MovingPlatform';
import { MysteryCrate } from '@/entities/MysteryCrate';
import { Npc } from '@/entities/Npc';
import { RotatingBarrier } from '@/entities/RotatingBarrier';
import { ShieldPowerup } from '@/entities/ShieldPowerup';
import { TunnelBlock } from '@/entities/TunnelBlock';
import { BossGlitch } from '@/entities/enemies/BossGlitch';
import { BurrowSnake } from '@/entities/enemies/BurrowSnake';
import { CyberDrone } from '@/entities/enemies/CyberDrone';
import { NeonCharger } from '@/entities/enemies/NeonCharger';
import { Walker } from '@/entities/enemies/Walker';

/* ------------------------------------------------------------ built-ins */

registerEntity('coin', (scene, spec) => new Coin(scene, spec.x, spec.y));

registerEntity('enemy.walker', (scene, spec) => new Walker(scene, spec.x, spec.y));

registerEntity('goal', (scene, spec) => new Goal(scene, spec.x, spec.y));

registerEntity('platform.moving', (scene, spec) => {
  return new MovingPlatform(scene, spec.x, spec.y, {
    dx: Number(spec.dx ?? 0),
    dy: Number(spec.dy ?? 0),
    speed: Number(spec.speed ?? 80),
  });
});

registerEntity('npc.keeper', (scene, spec) => {
  return new Npc(scene, spec.x, spec.y, {
    name: String(spec.name ?? 'Keeper'),
    lines: Array.isArray(spec.lines) ? spec.lines.map(String) : [],
    texture: typeof spec.texture === 'string' ? spec.texture : undefined,
  });
});

/* ----------------------------------------------------- Decodify Upgrade */

registerEntity('enemy.snake', (scene, spec) => new BurrowSnake(scene, spec.x, spec.y));

registerEntity('enemy.drone', (scene, spec) => new CyberDrone(scene, spec.x, spec.y));

registerEntity('enemy.charger', (scene, spec) => new NeonCharger(scene, spec.x, spec.y));

registerEntity('npc.friend', (scene, spec) => new FriendBot(scene, spec.x, spec.y));

registerEntity('hole.empty', (scene, spec) => new EmptyHole(scene, spec.x, spec.y));

registerEntity('enemy.boss', (scene, spec) => new BossGlitch(scene, spec.x, spec.y));

registerEntity('booster.energy', (scene, spec) => {
  const key = `${scene.levelDef.id}:${Math.round(spec.x)}:${Math.round(spec.y)}`;
  return new EnergyBooster(scene, spec.x, spec.y, key);
});

registerEntity('powerup.bird', (scene, spec) => new BirdToken(scene, spec.x, spec.y));

registerEntity('powerup.magnet', (scene, spec) => new MagnetPowerup(scene, spec.x, spec.y));

registerEntity('checkpoint', (scene, spec) => new Checkpoint(scene, spec.x, spec.y));

registerEntity('obstacle.laser', (scene, spec) => {
  return new LaserGate(scene, spec.x, spec.y, Number(spec.offsetMs ?? 0));
});

registerEntity('obstacle.tunnel', (scene, spec) => new TunnelBlock(scene, spec.x, spec.y));

registerEntity('obstacle.barrier', (scene, spec) => {
  return new RotatingBarrier(scene, spec.x, spec.y, Number(spec.offsetMs ?? 0));
});

registerEntity('prop.cat', (scene, spec) => new CyberProp(scene, spec.x, spec.y, 'cat'));
registerEntity('prop.sign', (scene, spec) => new CyberProp(scene, spec.x, spec.y, 'sign'));

registerEntity('interact.crate', (scene, spec) => new MysteryCrate(scene, spec.x, spec.y));
registerEntity('powerup.shield', (scene, spec) => new ShieldPowerup(scene, spec.x, spec.y));
registerEntity('pad.boost', (scene, spec) => new BoostPad(scene, spec.x, spec.y));
registerEntity('interact.disco', (scene, spec) => new DiscoTerminal(scene, spec.x, spec.y));
