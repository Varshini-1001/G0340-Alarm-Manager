// Small builders so the level files read like a floor plan. `y` is always the top surface (where feet stand).
export const FLOOR = 440;
export const floor = (x, w, y = FLOOR) => ({ x, y, w, h: 640 - y, style: 'floor' });
export const wall = (x, y, w, h) => ({ x, y, w, h, style: 'wall' });
export const crate = (x, y = FLOOR) => ({ x, y: y - 44, w: 44, h: 44, style: 'crate' });
export const ledge = (x, y, w) => ({ x, y, w, h: 12, oneWay: true, style: 'ledge' });
// Overhead gantry: blocks a ceiling camera's line of sight, so the floor beneath it is in shadow.
export const awning = (x, w = 80) => ({ x: x - w / 2, y: 318, w, h: 10, style: 'awning' });
export const cam = (id, x, extra = {}) => ({ id, x, ...extra });
export const vLaser = (id, x, extra = {}) => ({ id, x, y: 290, w: 8, h: 150, ...extra });           // floor-to-ceiling beam: wait for it
export const duckLaser = (id, x, w) => ({ id, x, y: 403, w, h: 6, always: true });                    // head-height beam: crouch under it
export const hopLaser = (id, x, extra = {}) => ({ id, x, y: 425, w: 30, h: 15, on: 1.2, off: 1.4, warn: 0.4, ...extra }); // ankle beam: jump or wait
export const guard = (id, x0, x1, extra = {}) => ({ id, x0, x1, ...extra });
export const door = (id, x, needs) => ({ id, x, y: FLOOR, w: 26, h: 150, needs });
export const term = (id, x, type, label, extra = {}) => ({ id, x, type, label, objective: true, ...extra });
export const locker = (x) => ({ x: x - 26, y: FLOOR, w: 52, h: 70 });
export const safe = (x, w) => ({ x, w, y: FLOOR });
