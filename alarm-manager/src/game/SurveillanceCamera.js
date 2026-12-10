// Surveillance cameras: sweep between angles (optionally sliding on a rail), with a visible detection cone.
import { TAU, angDiff, clamp } from '../utils/constants.js';
import { coneSees } from './Collision.js';

export function createCamera(c) {
  return { id: c.id, x: c.x, y: c.y ?? 228, baseX: c.x, base: c.base ?? Math.PI / 2, sweep: c.sweep ?? 0.6, period: c.period ?? 5,
    range: c.range ?? 265, fov: c.fov ?? 0.27, rail: c.rail || null, clock: (c.phase || 0) * (c.period ?? 5),
    angle: c.base ?? Math.PI / 2, disabled: false, seeing: false, lock: 0, cooldown: 0, lastDir: 1 };
}
/** Where the camera points at a given clock time when it is not tracking anyone. */
export const sweepAngle = (cam) => cam.base + cam.sweep * Math.sin((TAU * cam.clock) / cam.period);

/**
 * Advance a camera. `pts` are the points of the player it can spot (null when the player is hidden or shielded).
 * Returns 'spot' on a fresh detection, 'turn' when the sweep reverses, else null. cam.seeing holds the live state.
 */
export function updateCamera(cam, dt, speedMul, pts, blockers) {
  cam.cooldown = Math.max(0, cam.cooldown - dt);
  if (cam.disabled) { cam.seeing = false; cam.lock = Math.max(0, cam.lock - dt * 3); return null; }
  let ev = null;
  if (!cam.seeing) {
    cam.clock += dt * speedMul;
    if (cam.rail) cam.x = cam.baseX + cam.rail.dx * (0.5 - 0.5 * Math.cos((TAU * cam.clock) / cam.rail.period));
    const dir = Math.sign(Math.cos((TAU * cam.clock) / cam.period)) || 1;
    if (dir !== cam.lastDir) { cam.lastDir = dir; ev = 'turn'; }
    cam.angle += angDiff(sweepAngle(cam), cam.angle) * Math.min(1, dt * 6);
  } else if (pts) { // track the player, within the limits of the mount
    const want = Math.atan2(pts[0].y - cam.y, pts[0].x - cam.x);
    const lim = cam.sweep + 0.22;
    cam.angle += angDiff(cam.base + clamp(angDiff(want, cam.base), -lim, lim), cam.angle) * Math.min(1, dt * 5);
  }
  const sees = !!pts && coneSees(cam.x, cam.y, cam.angle, cam.fov, cam.range, pts, blockers);
  if (sees && !cam.seeing && cam.cooldown <= 0) { ev = 'spot'; cam.cooldown = 1.5; }
  cam.seeing = sees;
  cam.lock += ((sees ? 1 : 0) - cam.lock) * Math.min(1, dt * 8);
  return ev;
}
