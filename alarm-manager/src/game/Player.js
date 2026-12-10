// The operative: state, movement, crouching and collision response.
import { PHYS, PLAYER } from './Physics.js';
import { overlap } from './Collision.js';
import { clamp } from '../utils/constants.js';

export function createPlayer(x, feetY) {
  return {
    x: x - PLAYER.w / 2, y: feetY - PLAYER.h, w: PLAYER.w, h: PLAYER.h, vx: 0, vy: 0, facing: 1,
    onGround: false, coyote: 0, jumpBuf: 0, crouch: false, running: false, hidden: false, hideK: 0, locked: false,
    lives: PLAYER.lives, runPhase: 0, stepDist: 0, landT: 0, interactAnim: 0, hacking: false,
    spotted: 0, hurtT: 0, dead: 0, victory: 0,
  };
}

/** Advance one fixed step. `cols`: solid rectangles ({oneWay} = thin ledge). Returns { jumped, landed, crouched }. */
export function stepPlayer(p, input, cols, dt, worldW) {
  const ev = { jumped: false, landed: 0, crouched: false };

  // Crouch: shrink the hitbox from the top; stand up only when there is headroom.
  const want = !!input.held.crouch && p.onGround && !p.locked;
  if (want && !p.crouch) { p.crouch = true; p.y += p.h - PLAYER.crouchH; p.h = PLAYER.crouchH; ev.crouched = true; }
  else if (!want && p.crouch) {
    const tall = { x: p.x, y: p.y - (PLAYER.h - PLAYER.crouchH), w: p.w, h: PLAYER.h };
    if (!cols.some((c) => !c.oneWay && overlap(tall, c))) { p.y = tall.y; p.h = PLAYER.h; p.crouch = false; }
  }

  const ax = p.locked ? 0 : input.axis();
  const max = p.crouch ? PHYS.crouch : input.held.run ? PHYS.run : PHYS.walk;
  p.running = !p.crouch && !!input.held.run && ax !== 0 && Math.abs(p.vx) > PHYS.walk + 10;
  if (ax !== 0) { // accelerate, but never past the current top speed (also in the air)
    const nv = p.vx + ax * (p.onGround ? PHYS.accel : PHYS.airAccel) * dt;
    if (Math.abs(nv) <= max || Math.abs(nv) < Math.abs(p.vx)) p.vx = nv; else if (Math.abs(p.vx) < max) p.vx = ax * max;
    p.facing = ax;
  }
  if (ax === 0 || Math.abs(p.vx) > max) {
    if (p.onGround) { const f = PHYS.friction * dt, target = ax === 0 ? 0 : Math.sign(p.vx) * max; p.vx = Math.abs(p.vx - target) <= f ? target : p.vx - Math.sign(p.vx - target) * f; }
    else if (ax === 0) p.vx *= 1 - Math.min(1, dt * 1.5);
  }
  p.vx = clamp(p.vx, -PHYS.run, PHYS.run);

  if (!p.locked && !p.crouch && input.take('jump')) p.jumpBuf = PHYS.buffer; else p.jumpBuf -= dt;
  p.coyote = p.onGround ? PHYS.coyote : p.coyote - dt;
  if (p.jumpBuf > 0 && p.coyote > 0) { p.vy = -PHYS.jump; p.jumpBuf = 0; p.coyote = 0; p.onGround = false; ev.jumped = true; }
  if (!input.held.jump && p.vy < -PHYS.jump * PHYS.jumpCut) p.vy = -PHYS.jump * PHYS.jumpCut;
  p.vy = Math.min(p.vy + PHYS.gravity * dt, PHYS.maxFall);

  // X axis: full solids block sideways.
  const dx = p.vx * dt;
  p.x += dx;
  for (const c of cols) {
    if (c.oneWay || !overlap(p, c)) continue;
    if (dx > 0) p.x = c.x - p.w; else if (dx < 0) p.x = c.x + c.w;
    else p.x = p.x + p.w / 2 < c.x + c.w / 2 ? c.x - p.w : c.x + c.w;
    p.vx = 0;
  }
  p.x = clamp(p.x, 0, worldW - p.w);

  // Y axis.
  const prevBottom = p.y + p.h, fall = p.vy, was = p.onGround;
  p.y += p.vy * dt; p.onGround = false;
  for (const c of cols) {
    if (!overlap(p, c)) continue;
    if (c.oneWay) { if (p.vy >= 0 && prevBottom <= c.y + 4) { p.y = c.y - p.h; p.vy = 0; p.onGround = true; } }
    else if (p.vy > 0) { p.y = c.y - p.h; p.vy = 0; p.onGround = true; }
    else if (p.vy < 0) { p.y = c.y + c.h; p.vy = 0; }
  }
  if (p.onGround && !was) { ev.landed = fall; p.landT = 0.12; }

  if (p.onGround) { p.runPhase += Math.abs(p.vx) * dt * 0.1; p.stepDist += Math.abs(p.vx) * dt; }
  p.landT = Math.max(0, p.landT - dt); p.interactAnim = Math.max(0, p.interactAnim - dt);
  p.spotted = Math.max(0, p.spotted - dt); p.hurtT = Math.max(0, p.hurtT - dt);
  p.hideK += ((p.hidden ? 1 : 0) - p.hideK) * Math.min(1, dt * 9);
  return ev;
}

export function playerAnim(p) {
  if (p.dead > 0) return 'defeat';
  if (p.victory > 0) return 'victory';
  if (p.hurtT > 0) return 'damage';
  if (p.hidden) return 'hiding';
  if (p.hacking) return 'hacking';
  if (p.interactAnim > 0) return 'interact';
  if (p.spotted > 0.45) return 'spotted';
  if (p.crouch) return Math.abs(p.vx) > 10 ? 'sneak' : 'crouch';
  if (!p.onGround) return p.vy < 0 ? 'jump' : 'fall';
  const s = Math.abs(p.vx);
  return s > PHYS.walk + 20 ? 'run' : s > 10 ? 'walk' : 'idle';
}
