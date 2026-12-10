import { floor, crate, ledge, awning, cam, vLaser, duckLaser, guard, door, term, locker } from './helpers.js';

// LEVEL 05: ZERO DETECTION. Everything at once, ending at the central alarm core.
export default {
  id: 5, name: 'Zero Detection', difficulty: 'Very Hard', theme: 'command', scene: 'l5', par: 300, timeLimit: 420,
  blurb: 'Cross the command facility, cut both generators and shut down the central alarm.',
  world: { w: 4800, h: 540 }, spawn: { x: 70, y: 440 },
  alarm: { camera: 30, guard: 32, decay: 3.2 },
  solids: [floor(0, 4800), awning(880), crate(1075), ledge(1136, 352, 110), crate(4196)],
  cameras: [
    cam('c1', 880, { sweep: 0.58, period: 6.6 }),
    cam('c2', 1600, { rail: { dx: 380, period: 10 }, sweep: 0.2, period: 3 }),
    cam('c3', 3150, { sweep: 0.55, period: 5.2 }),
    cam('c4', 3830, { sweep: 0.5, period: 4.6 }),
    cam('c5', 3900, { rail: { dx: 200, period: 7 }, sweep: 0.2, period: 3, phase: 0.5 }),
  ],
  lasers: [
    vLaser('v1', 380, { on: 1.1, off: 1.6 }), vLaser('v2', 480, { on: 1.1, off: 1.6, phase: 0.33 }), vLaser('v3', 580, { on: 1.1, off: 1.6, phase: 0.66 }),
    duckLaser('h1', 2190, 90),
    vLaser('v4', 2815, { on: 1.2, off: 1.5 }), vLaser('v5', 2910, { on: 1.2, off: 1.5, phase: 0.5 }),
    vLaser('v6', 4135, { on: 1.1, off: 1.6, phase: 0.2 }),
  ],
  sensors: [{ id: 'z1', x: 800, w: 180 }, { id: 'z2', x: 2580, w: 180 }],
  guards: [
    guard('g1', 1400, 1800, { speed: 66, zone: [1345, 1830] }), guard('g2', 1900, 2300, { speed: 66, start: 1, dir: -1, zone: [1870, 2380] }),
    guard('g3', 3010, 3420, { speed: 80, start: 0.5, zone: [2980, 3440] }), guard('g4', 3700, 4150, { speed: 82, zone: [3640, 4180] }),
  ],
  doors: [door('d1', 1270, 'card'), door('d2', 2470, 'terminal')],
  cards: [{ x: 1190, y: 322 }],
  terminals: [
    term('gen1', 1850, 'generator', 'Cut alarm generator 1', { time: 3, floor: 15 }),
    term('t1', 2390, 'terminal', 'Hack the surveillance hub', { time: 3, opens: ['d2'], disables: ['c2'] }),
    term('gen2', 3460, 'generator', 'Cut alarm generator 2', { time: 3, floor: 15 }),
    term('j1', 3550, 'jammer', 'Signal jammer', { time: 1, objective: false, calm: 30 }),
    term('core', 4262, 'core', 'Shut down the central alarm', { time: 5, requires: ['gen1', 't1', 'gen2'], shutdown: true }),
  ],
  hides: [locker(1040), locker(1520), locker(1760), locker(2110), locker(3070), locker(3190), locker(3330), locker(3600), locker(3830), locker(4010)],
  safes: [],
  checkpoints: [{ x: 1335, y: 440 }, { x: 2535, y: 440 }, { x: 3625, y: 440 }],
  exit: { x: 4650, y: 440 },
  signs: [
    { x: 200, y: 330, text: 'Three systems guard the core. Take them all down first' },
    { x: 4262, y: 262, text: 'The core only answers once both generators and the hub are dead' },
  ],
};
