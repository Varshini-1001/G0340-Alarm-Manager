import { floor, crate, ledge, awning, cam, vLaser, door, term, locker } from './helpers.js';

// LEVEL 03: THE SHADOW NETWORK. Server halls with three alarm sources at once: cameras, lasers and motion sensors.
// The mission clock matters: when it runs out the alarm starts to overload.
export default {
  id: 3, name: 'The Shadow Network', difficulty: 'Medium-Hard', theme: 'network', scene: 'l3', par: 120, timeLimit: 180,
  blurb: 'Hack three network nodes, find the access cards and get out before the alarm overloads.',
  world: { w: 3800, h: 540 }, spawn: { x: 70, y: 440 },
  alarm: { camera: 24, guard: 26 },
  solids: [floor(0, 3800), crate(835), ledge(900, 352, 150), awning(2160), crate(2330), ledge(2392, 352, 130), awning(3340)],
  cameras: [
    cam('c1', 700, { sweep: 0.6, period: 5.2 }), cam('c2', 1680, { sweep: 0.62, period: 5.6, phase: 0.3 }),
    cam('c3', 2160, { sweep: 0.5, period: 7 }), cam('c4', 2900, { sweep: 0.5, period: 4 }),
    cam('c5', 3340, { sweep: 0.55, period: 6.4, phase: 0.5 }),
  ],
  lasers: [vLaser('v1', 1955, { on: 1.3, off: 1.6 }), vLaser('v2', 3075, { on: 1.2, off: 1.6, phase: 0.4 })],
  sensors: [{ id: 'z1', x: 1130, w: 190 }, { id: 'z2', x: 2060, w: 200 }, { id: 'z3', x: 3250, w: 180 }],
  guards: [],
  doors: [door('d1', 1400, 'card'), door('d2', 2620, 'card')],
  cards: [{ x: 975, y: 322 }, { x: 2457, y: 322 }],
  terminals: [
    term('t1', 430, 'terminal', 'Hack network node 1', { time: 2.4, disables: ['c1'] }),
    term('t2', 1900, 'terminal', 'Hack network node 2', { time: 2.6, disables: ['c4'] }),
    term('j1', 2760, 'jammer', 'Signal jammer', { time: 1, objective: false, calm: 25 }),
    term('t3', 2900, 'terminal', 'Hack the master node', { time: 3.5 }),
  ],
  hides: [locker(1680)],
  safes: [],
  checkpoints: [{ x: 1470, y: 440 }, { x: 2690, y: 440 }],
  exit: { x: 3630, y: 440 },
  signs: [
    { x: 430, y: 262, text: 'Node 1 controls the camera ahead' },
    { x: 975, y: 270, text: 'Access cards open the red-lit doors' },
    { x: 1225, y: 330, text: 'Motion sensors trip on fast movement. Crouch-walk across' },
    { x: 2760, y: 262, text: 'A jammer knocks the alarm down once' },
  ],
};
