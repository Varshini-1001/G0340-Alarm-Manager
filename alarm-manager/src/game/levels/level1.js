import { floor, wall, cam, term, locker, safe } from './helpers.js';

// LEVEL 01: THE SILENT ENTRY. A guided introduction: move, crouch, hide, read the alarm, hack, escape.
export default {
  id: 1, name: 'The Silent Entry', difficulty: 'Easy', theme: 'entry', scene: 'l1', par: 60,
  blurb: 'Slip into the facility. Learn to crouch, hide and read the alarm meter.',
  world: { w: 2600, h: 540 }, spawn: { x: 70, y: 440 },
  alarm: { camera: 16, guard: 22 },
  solids: [floor(0, 2600), wall(400, 300, 120, 112)],
  cameras: [cam('c1', 1000, { sweep: 0.6, period: 6 }), cam('c2', 1860, { sweep: 0.6, period: 5.4, phase: 0.5 })],
  lasers: [], sensors: [], guards: [], doors: [], cards: [],
  terminals: [term('t1', 1520, 'terminal', 'Hack the access terminal', { time: 2.2 })],
  hides: [locker(770), locker(1005), locker(1860)],
  safes: [safe(1230, 130)],
  checkpoints: [{ x: 1300, y: 440 }],
  exit: { x: 2440, y: 440 },
  signs: [
    { x: 160, y: 330, text: 'Move with A / D or the arrow keys', touch: 'Hold the arrow buttons to move' },
    { x: 460, y: 262, text: 'Hold S to crouch under the duct', touch: 'Tap the crouch button to get under the duct' },
    { x: 770, y: 290, text: 'Crouch inside a locker to hide' },
    { x: 1000, y: 150, text: 'Cameras raise the alarm while you are in the cone' },
    { x: 1005, y: 252, text: 'Hide here while the cone passes over' },
    { x: 1295, y: 330, text: 'Safe zone: the alarm drops fast' },
    { x: 1520, y: 262, text: 'Hold E to hack the terminal', touch: 'Hold the interact button to hack' },
    { x: 2440, y: 300, text: 'The exit unlocks when every objective is done' },
  ],
};
