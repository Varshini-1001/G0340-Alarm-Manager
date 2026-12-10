// Security guards: patrol a route, watch with a forward vision cone, investigate noise, chase when alerted.
import { clamp } from '../utils/constants.js';
import { coneSees } from './Collision.js';

export const GUARD = { w: 22, h: 46, eye: 34, fov: 0.36 };

export function createGuard(c) {
  return { id: c.id, x: c.x0 + (c.x1 - c.x0) * (c.start ?? 0), y: c.y ?? 440, x0: c.x0, x1: c.x1, zone: c.zone || [c.x0 - 90, c.x1 + 90],
    speed: c.speed ?? 64, range: c.range ?? 210, dir: c.dir ?? 1, state: 'patrol', wait: 0, susp: 0, seeing: false,
    lastX: 0, searchT: 0, lost: 0, walk: 0, stepDist: 0 };
}
export const guardRange = (g, crouched) => g.range * (crouched ? 0.6 : 1) * (g.state === 'alert' ? 1.25 : 1);
export const guardEye = (g) => ({ x: g.x + g.dir * 6, y: g.y - GUARD.eye });

/**
 * Advance one guard. `pts`: visible points of the player (null if hidden/shielded), `near`: player centre for touch range.
 * Returns 'suspicious' | 'alert' | 'lost' when the guard's state changes.
 */
export function updateGuard(g, dt, speedMul, pts, near, crouched, blockers) {
  let ev = null;
  const eye = guardEye(g);
  let sees = !!pts && coneSees(eye.x, eye.y, g.dir > 0 ? 0 : Math.PI, GUARD.fov, guardRange(g, crouched), pts, blockers);
  if (!sees && pts && near && Math.abs(near.x - g.x) < 30 && Math.abs(near.y - (g.y - 22)) < 40) sees = true; // bumped into
  g.seeing = sees;
  if (sees) {
    g.lastX = near.x; g.lost = 0;
    const close = Math.abs(near.x - g.x) < 110;
    g.susp = Math.min(1, g.susp + dt * (close ? 3.4 : 1.6));
    if (g.susp >= 1 && g.state !== 'alert') { g.state = 'alert'; ev = 'alert'; }
    else if (g.state === 'patrol' || g.state === 'return') { g.state = 'suspicious'; g.searchT = 0; ev = 'suspicious'; }
  } else g.susp = Math.max(0, g.susp - dt * 0.4);

  const x0 = g.x;
  const moveTo = (tx, v) => { const d = tx - g.x; if (Math.abs(d) > 4) { g.dir = Math.sign(d); g.x += g.dir * Math.min(Math.abs(d), v * dt); return false; } return true; };
  if (g.state === 'patrol') {
    if (g.wait > 0) g.wait -= dt;
    else {
      g.x += g.dir * g.speed * speedMul * dt;
      if (g.x >= g.x1) { g.x = g.x1; g.dir = -1; g.wait = 1; } else if (g.x <= g.x0) { g.x = g.x0; g.dir = 1; g.wait = 1; }
    }
  } else if (g.state === 'suspicious') {
    const there = moveTo(clamp(g.lastX, g.zone[0], g.zone[1]), g.speed * 1.15 * speedMul);
    if (there && !sees) { g.searchT += dt; if (g.searchT > 1.8) { g.state = 'return'; ev = 'lost'; } }
  } else if (g.state === 'alert') {
    const there = moveTo(clamp(g.lastX, g.zone[0], g.zone[1]), g.speed * 2.1 * speedMul);
    if (!sees) { g.lost += dt; if (there || g.lost > 3) { g.state = 'suspicious'; g.searchT = 0; g.susp = 0.5; } }
  } else if (g.state === 'return') {
    if (moveTo(clamp(g.x, g.x0, g.x1), g.speed * speedMul)) { g.state = 'patrol'; g.wait = 0.4; }
  }
  g.x = clamp(g.x, g.zone[0], g.zone[1]);
  const moved = Math.abs(g.x - x0);
  g.walk += moved * 0.09; g.stepDist += moved;
  return ev;
}

/** A noise at world x. Returns true if the guard goes to investigate. */
export function hearNoise(g, x, radius) {
  if (Math.abs(x - g.x) > radius || (g.state !== 'patrol' && g.state !== 'return')) return false;
  g.state = 'suspicious'; g.lastX = x; g.searchT = 0; g.susp = Math.max(g.susp, 0.3);
  return true;
}
export function resetGuard(g) { g.x = g.x0; g.dir = 1; g.state = 'patrol'; g.wait = 0.6; g.susp = 0; g.seeing = false; }
