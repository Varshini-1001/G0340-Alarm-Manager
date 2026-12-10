import { floor, crate, ledge, cam, vLaser, guard, door, term, locker, safe } from './helpers.js';

// LEVEL 04: LOCKDOWN PROTOCOL. Guard patrols, reinforced doors, and alarm generators that push the meter up until disabled.
export default {
  id: 4, name: 'Lockdown Protocol', difficulty: 'Hard', theme: 'lockdown', scene: 'l4', par: 170, timeLimit: 240,
  blurb: 'Guards patrol the research wing. Hide, wait, and kill the alarm generators.',
  world: { w: 4000, h: 540 }, spawn: { x: 70, y: 440 },
  alarm: { camera: 28, guard: 30, decay: 3.2 },
  solids: [floor(0, 4000), crate(250), crate(1975), ledge(2036, 352, 120), crate(3590)],
  cameras: [cam('c1', 1720, { sweep: 0.55, period: 5.2 }), cam('c2', 3300, { sweep: 0.5, period: 4.8, phase: 0.3 })],
  lasers: [vLaser('v1', 1300, { on: 1.3, off: 1.6 }), vLaser('v2', 2660, { on: 1.2, off: 1.7, phase: 0.3 })],
  sensors: [],
  guards: [
    guard('g1', 380, 1010, { speed: 64 }), guard('g2', 1470, 1930, { speed: 70, start: 0.5, zone: [1400, 1950] }),
    guard('g3', 2320, 2830, { speed: 82, start: 1, dir: -1, zone: [2260, 2880] }), guard('g4', 3120, 3560, { speed: 74, zone: [3040, 3570] }),
  ],
  doors: [door('d1', 1160, 'terminal'), door('d2', 2180, 'card')],
  cards: [{ x: 2096, y: 322 }],
  terminals: [
    term('gen1', 900, 'generator', 'Disable emergency generator 1', { time: 3.2, floor: 15 }),
    term('p1', 1085, 'panel', 'Reinforced door control', { time: 1, objective: false, opens: ['d1'] }),
    term('gen2', 2560, 'generator', 'Disable emergency generator 2', { time: 3.2, floor: 15 }),
    term('t1', 3662, 'terminal', 'Override the lockdown protocol', { time: 3 }),
  ],
  hides: [locker(640), locker(1240), locker(1570), locker(1720), locker(1870), locker(2420), locker(2740), locker(3180), locker(3300), locker(3470)],
  safes: [safe(2900, 110)],
  checkpoints: [{ x: 1390, y: 440 }, { x: 2250, y: 440 }, { x: 2955, y: 440 }],
  exit: { x: 3830, y: 440 },
  signs: [
    { x: 250, y: 330, text: 'Guards only see ahead. Crates block their view' },
    { x: 640, y: 290, text: 'Hide in a locker and let the patrol walk past' },
    { x: 900, y: 262, text: 'Each live generator holds the alarm 15% higher' },
    { x: 1500, y: 262, text: 'Running is fast but loud. Guards come to look' },
  ],
};
