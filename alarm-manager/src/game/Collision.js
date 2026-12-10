// Collision and line-of-sight helpers.
import { angDiff } from '../utils/constants.js';

export const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

/** Distance along a unit ray (dx, dy) from (ox, oy) to rectangle r, or Infinity. */
export function rayRect(ox, oy, dx, dy, r) {
  if (ox > r.x && ox < r.x + r.w && oy > r.y && oy < r.y + r.h) return Infinity; // origin inside: ignore
  let t0 = 0, t1 = Infinity;
  if (dx === 0) { if (ox < r.x || ox > r.x + r.w) return Infinity; }
  else { let a = (r.x - ox) / dx, b = (r.x + r.w - ox) / dx; if (a > b) [a, b] = [b, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, b); }
  if (dy === 0) { if (oy < r.y || oy > r.y + r.h) return Infinity; }
  else { let a = (r.y - oy) / dy, b = (r.y + r.h - oy) / dy; if (a > b) [a, b] = [b, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, b); }
  return t0 <= t1 ? t0 : Infinity;
}
export function raycast(ox, oy, dx, dy, max, rects) {
  let best = max;
  for (const r of rects) { const t = rayRect(ox, oy, dx, dy, r); if (t < best) best = t; }
  return best;
}
export function lineOfSight(x0, y0, x1, y1, rects) {
  const d = Math.hypot(x1 - x0, y1 - y0);
  if (d < 1) return true;
  return raycast(x0, y0, (x1 - x0) / d, (y1 - y0) / d, d, rects) >= d - 0.5;
}
/** True if any of the points is inside the vision cone and not hidden behind a blocker. */
export function coneSees(ox, oy, angle, half, range, pts, rects) {
  for (const p of pts) {
    const dx = p.x - ox, dy = p.y - oy, d = Math.hypot(dx, dy);
    if (d > range) continue;
    if (Math.abs(angDiff(Math.atan2(dy, dx), angle)) > half) continue;
    if (lineOfSight(ox, oy, p.x, p.y, rects)) return true;
  }
  return false;
}
/** Polygon of a vision cone clipped against blockers, for drawing. */
export function conePolygon(ox, oy, angle, half, range, rects, rays = 12) {
  const pts = [];
  for (let i = 0; i <= rays; i++) {
    const a = angle - half + (2 * half * i) / rays, dx = Math.cos(a), dy = Math.sin(a);
    const d = raycast(ox, oy, dx, dy, range, rects);
    pts.push(ox + dx * d, oy + dy * d);
  }
  return pts;
}
