import { floor, awning, cam, vLaser, duckLaser, hopLaser, term, locker, safe } from './helpers.js';

// LEVEL 02: SECURITY BREACH. Laser barriers, cameras on rails, and patterns that compete for your timing.
export default {
  id: 2, name: 'Security Breach', difficulty: 'Normal', theme: 'breach', scene: 'l2', par: 95,
  blurb: 'Time the laser grids, duck the beams and shut down two security panels.',
  world: { w: 3400, h: 540 }, spawn: { x: 70, y: 440 },
  alarm: { camera: 22, guard: 24 },
  solids: [floor(0, 3400), awning(1822), awning(2240, 70)],
  cameras: [
    cam('c1', 1150, { rail: { dx: 300, period: 9 }, sweep: 0.22, period: 3 }),
    cam('c2', 1820, { sweep: 0.58, period: 5.6 }),
    cam('c3', 2290, { sweep: 0.55, period: 6, phase: 0.25 }),
    cam('c4', 2500, { rail: { dx: 280, period: 8 }, sweep: 0.2, period: 3 }),
  ],
  lasers: [
    vLaser('v1', 420, { on: 1.5, off: 1.7 }), duckLaser('h1', 640, 170), hopLaser('f1', 985),
    vLaser('v2', 1760, { on: 1.3, off: 1.6 }), vLaser('v3', 1885, { on: 1.3, off: 1.6, phase: 0.5 }),
    duckLaser('h2', 2030, 80), vLaser('v4', 3030, { on: 1.2, off: 1.5 }), hopLaser('f2', 3120, { phase: 0.4 }),
  ],
  sensors: [], guards: [], doors: [], cards: [],
  terminals: [
    term('p1', 1590, 'panel', 'Disable security panel A', { time: 1.2, disables: ['c1'] }),
    term('p2', 2290, 'panel', 'Disable security panel B', { time: 1.2, disables: ['c3'] }),
    term('t1', 2930, 'terminal', 'Hack the security mainframe', { time: 3 }),
  ],
  hides: [locker(1300), locker(2640)],
  safes: [safe(1960, 110)],
  checkpoints: [{ x: 1660, y: 440 }, { x: 2420, y: 440 }],
  exit: { x: 3270, y: 440 },
  signs: [
    { x: 420, y: 250, text: 'Lasers flicker before they fire. Cross while they are off' },
    { x: 725, y: 330, text: 'Crouch under head-height beams' },
    { x: 1000, y: 330, text: 'Jump the ankle beam, or wait it out' },
    { x: 1590, y: 262, text: 'Panels switch off the systems they are wired to' },
    { x: 1822, y: 262, text: 'A gantry shades the floor below it from the camera above' },
  ],
};
