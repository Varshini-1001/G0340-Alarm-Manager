// Procedural drawing for the facility: structure, security systems, interactive objects.
import { PAL, TAU, rgba, hash } from '../../utils/constants.js';
import { KIND } from '../ObjectiveManager.js';

const ACCENT = { entry: PAL.blue, breach: PAL.blue, network: PAL.purple, lockdown: PAL.red, command: PAL.red };

export function drawSolid(ctx, r, theme, t, vh) {
  const acc = ACCENT[theme] || PAL.blue;
  if (r.style === 'crate') {
    const g = ctx.createLinearGradient(0, r.y, 0, r.y + r.h); g.addColorStop(0, '#2b3547'); g.addColorStop(1, '#151b27');
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 2; ctx.strokeRect(r.x + 5, r.y + 5, r.w - 10, r.h - 10);
    ctx.beginPath(); ctx.moveTo(r.x + 5, r.y + 5); ctx.lineTo(r.x + r.w - 5, r.y + r.h - 5); ctx.moveTo(r.x + r.w - 5, r.y + 5); ctx.lineTo(r.x + 5, r.y + r.h - 5); ctx.stroke();
    ctx.fillStyle = rgba(PAL.amber, 0.8); ctx.fillRect(r.x + 4, r.y, r.w - 8, 2.5);
    return;
  }
  if (r.style === 'ledge') { // catwalk
    ctx.fillStyle = '#222b3b'; ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.fillStyle = rgba(acc, 0.9); ctx.fillRect(r.x, r.y, r.w, 2);
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; for (let x = r.x + 6; x < r.x + r.w - 4; x += 12) ctx.fillRect(x, r.y + 5, 6, 3);
    ctx.strokeStyle = '#1a2130'; ctx.lineWidth = 3; ctx.beginPath();
    ctx.moveTo(r.x + 8, r.y + r.h); ctx.lineTo(r.x + 8, r.y - 250); ctx.moveTo(r.x + r.w - 8, r.y + r.h); ctx.lineTo(r.x + r.w - 8, r.y - 250); ctx.stroke();
    return;
  }
  if (r.style === 'awning') { // overhead gantry that shades the floor from ceiling cameras
    ctx.strokeStyle = '#1a2130'; ctx.lineWidth = 3; ctx.beginPath();
    ctx.moveTo(r.x + 8, r.y); ctx.lineTo(r.x + 8, 82); ctx.moveTo(r.x + r.w - 8, r.y); ctx.lineTo(r.x + r.w - 8, 82); ctx.stroke();
    ctx.fillStyle = '#263044'; ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; for (let x = r.x + 5; x < r.x + r.w - 6; x += 10) ctx.fillRect(x, r.y + 3, 5, 4);
    ctx.fillStyle = rgba(PAL.green, 0.8); ctx.fillRect(r.x, r.y + r.h - 2, r.w, 2);
    return;
  }
  if (r.style === 'wall') { // duct / bulkhead
    const g = ctx.createLinearGradient(0, r.y, 0, r.y + r.h); g.addColorStop(0, '#1d2533'); g.addColorStop(1, '#10151f');
    ctx.fillStyle = g; ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.fillStyle = '#0c1018'; ctx.fillRect(r.x + r.w / 2 - 14, 74, 28, r.y - 74);
    ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 2;
    for (let y = r.y + 14; y < r.y + r.h - 6; y += 14) { ctx.beginPath(); ctx.moveTo(r.x + 8, y); ctx.lineTo(r.x + r.w - 8, y); ctx.stroke(); }
    ctx.fillStyle = rgba(PAL.amber, 0.85); ctx.fillRect(r.x, r.y + r.h - 4, r.w, 4);
    ctx.fillStyle = '#090D14'; for (let x = r.x + 4; x < r.x + r.w; x += 16) { ctx.beginPath(); ctx.moveTo(x, r.y + r.h); ctx.lineTo(x + 6, r.y + r.h - 4); ctx.lineTo(x + 12, r.y + r.h - 4); ctx.lineTo(x + 6, r.y + r.h); ctx.fill(); }
    return;
  }
  // floor
  const h = Math.min(r.h, vh + 20 - r.y);
  const g = ctx.createLinearGradient(0, r.y, 0, r.y + h); g.addColorStop(0, '#1b2332'); g.addColorStop(0.5, '#0f141e'); g.addColorStop(1, '#070a10');
  ctx.fillStyle = g; ctx.fillRect(r.x, r.y, r.w, h);
  ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 2;
  for (let x = Math.ceil(r.x / 90) * 90; x < r.x + r.w; x += 90) { ctx.beginPath(); ctx.moveTo(x, r.y + 8); ctx.lineTo(x, r.y + h); ctx.stroke(); }
  ctx.fillStyle = '#2a3447'; ctx.fillRect(r.x, r.y, r.w, 6);
  ctx.fillStyle = rgba(acc, 0.75 + 0.15 * Math.sin(t * 2)); ctx.fillRect(r.x, r.y, r.w, 1.8);
  const rg = ctx.createLinearGradient(0, r.y + 6, 0, r.y + 46); rg.addColorStop(0, rgba(acc, 0.12)); rg.addColorStop(1, rgba(acc, 0));
  ctx.fillStyle = rg; ctx.fillRect(r.x, r.y + 6, r.w, 40);
}

export function drawDoor(ctx, d, t) {
  const open = d.open, y0 = d.y - d.h, col = d.locked ? PAL.red : PAL.green;
  ctx.fillStyle = '#0c1018'; ctx.fillRect(d.x - 8, y0 - 14, d.w + 16, 14); // header
  ctx.fillStyle = col; ctx.fillRect(d.x - 4, y0 - 9, d.w + 8, 3);
  const h = d.h * (1 - open);
  if (h > 2) {
    const g = ctx.createLinearGradient(d.x, 0, d.x + d.w, 0); g.addColorStop(0, '#2a3344'); g.addColorStop(0.5, '#3c485e'); g.addColorStop(1, '#1b2230');
    ctx.fillStyle = g; ctx.fillRect(d.x, y0, d.w, h);
    ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 2;
    for (let y = y0 + 18; y < y0 + h; y += 26) { ctx.beginPath(); ctx.moveTo(d.x, y); ctx.lineTo(d.x + d.w, y); ctx.stroke(); }
    ctx.fillStyle = PAL.amber; ctx.fillRect(d.x, y0 + h - 5, d.w, 5);
    if (h > 80) { // lock light
      ctx.save(); ctx.shadowColor = col; ctx.shadowBlur = 14; ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(d.x + d.w / 2, y0 + 74, 5 + (d.locked ? Math.sin(t * 4) : 0), 0, TAU); ctx.fill(); ctx.restore();
      if (d.needs === 'card') { ctx.fillStyle = 'rgba(9,13,20,0.9)'; ctx.fillRect(d.x + 5, y0 + 92, d.w - 10, 11); ctx.fillStyle = col; ctx.fillRect(d.x + 8, y0 + 96, d.w - 16, 3); }
    }
  }
}

export function drawExit(ctx, e, t) {
  const x = e.x, y = e.y, w = 58, h = 96, k = e.anim, col = e.open ? PAL.green : PAL.red;
  ctx.save();
  if (k > 0.02) { ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y - h / 2, 4, x, y - h / 2, 150); g.addColorStop(0, rgba(PAL.green, 0.4 * k)); g.addColorStop(1, rgba(PAL.green, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - h / 2, 150, 0, TAU); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; }
  ctx.fillStyle = '#0b0f17'; ctx.fillRect(x - w / 2 - 8, y - h - 10, w + 16, h + 10);
  const ig = ctx.createLinearGradient(0, y - h, 0, y); ig.addColorStop(0, k > 0.5 ? rgba(PAL.green, 0.9) : '#05070b'); ig.addColorStop(1, k > 0.5 ? rgba(PAL.silver, 0.9) : '#090d14');
  ctx.fillStyle = ig; ctx.fillRect(x - w / 2, y - h, w, h);
  const half = (w / 2) * (1 - k); // two sliding leaves
  ctx.fillStyle = '#2f3a4e'; ctx.fillRect(x - w / 2, y - h, half, h); ctx.fillRect(x + w / 2 - half, y - h, half, h);
  if (half > 6) { ctx.fillStyle = PAL.amber; ctx.fillRect(x - w / 2 + half - 4, y - h, 4, h); ctx.fillRect(x + w / 2 - half, y - h, 4, h); }
  ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.strokeRect(x - w / 2, y - h, w, h);
  ctx.fillStyle = '#05070b'; ctx.beginPath(); ctx.roundRect(x - 26, y - h - 34, 52, 20, 4); ctx.fill();
  ctx.fillStyle = col; ctx.font = '800 13px Oxanium, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.globalAlpha = e.open ? 1 : 0.6 + 0.4 * Math.sin(t * 3); ctx.fillText('EXIT', x, y - h - 23.5);
  ctx.restore();
}

export function drawTerminal(ctx, it, t, blocked) {
  const x = it.x, y = it.y, done = it.done;
  const col = done ? PAL.green : blocked ? PAL.red : it.type === 'generator' ? PAL.red : it.type === 'jammer' ? PAL.purple : it.type === 'core' ? PAL.amber : PAL.blue;
  ctx.save();
  if (it.type === 'generator') {
    ctx.fillStyle = '#141a26'; ctx.beginPath(); ctx.roundRect(x - 22, y - 62, 44, 62, 6); ctx.fill();
    ctx.fillStyle = '#0a0d14'; ctx.fillRect(x - 28, y - 6, 56, 6);
    for (let i = 0; i < 3; i++) { ctx.fillStyle = rgba(col, done ? 0.5 : 0.35 + 0.5 * Math.abs(Math.sin(t * 5 + i))); ctx.fillRect(x - 16, y - 52 + i * 14, 32, 7); }
    if (!done) { ctx.strokeStyle = rgba(PAL.red, 0.5); ctx.lineWidth = 2; for (let i = 0; i < 2; i++) { const r = 30 + ((t * 40 + i * 30) % 60); ctx.globalAlpha = 1 - (r - 30) / 60; ctx.beginPath(); ctx.arc(x, y - 34, r, -2.4, -0.74); ctx.stroke(); } ctx.globalAlpha = 1; }
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y - 70, 4, 0, TAU); ctx.fill();
  } else if (it.type === 'panel' || it.type === 'jammer') {
    ctx.fillStyle = '#10151f'; ctx.fillRect(x - 3, y - 40, 6, 40);
    ctx.fillStyle = '#1b2331'; ctx.beginPath(); ctx.roundRect(x - 17, y - 74, 34, 40, 5); ctx.fill();
    ctx.fillStyle = rgba(col, 0.25); ctx.fillRect(x - 12, y - 69, 24, 14);
    ctx.fillStyle = col; ctx.fillRect(x - 12, y - 69, 24 * (done ? 1 : 0.3 + 0.3 * Math.sin(t * 3) ** 2), 3);
    for (let i = 0; i < 3; i++) { ctx.fillStyle = i === Math.floor(t * 2) % 3 && !done ? col : rgba(col, 0.35); ctx.beginPath(); ctx.arc(x - 8 + i * 8, y - 44, 2.6, 0, TAU); ctx.fill(); }
    if (it.type === 'jammer' && !done) { ctx.strokeStyle = rgba(PAL.purple, 0.6); ctx.lineWidth = 1.5; for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.arc(x, y - 78, 8 + i * 7 + Math.sin(t * 4) * 2, -2.5, -0.64); ctx.stroke(); } }
  } else { // terminal / core: desk console with a glowing screen
    const big = it.type === 'core', sw = big ? 64 : 44, sh = big ? 44 : 30;
    ctx.fillStyle = '#10151f'; ctx.beginPath(); ctx.moveTo(x - sw / 2 - 4, y); ctx.lineTo(x - sw / 2 + 6, y - 28); ctx.lineTo(x + sw / 2 - 6, y - 28); ctx.lineTo(x + sw / 2 + 4, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1b2331'; ctx.fillRect(x - sw / 2 + 2, y - 34, sw - 4, 7);
    ctx.save(); ctx.shadowColor = col; ctx.shadowBlur = 16;
    ctx.fillStyle = '#05070b'; ctx.beginPath(); ctx.roundRect(x - sw / 2, y - 40 - sh, sw, sh, 4); ctx.fill(); ctx.restore();
    ctx.fillStyle = rgba(col, 0.2); ctx.fillRect(x - sw / 2 + 3, y - 37 - sh, sw - 6, sh - 6);
    ctx.fillStyle = col;
    if (done) { ctx.font = `800 ${big ? 12 : 10}px Oxanium, system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(big ? 'OFFLINE' : 'OK', x, y - 40 - sh / 2); }
    else for (let i = 0; i < (big ? 5 : 3); i++) ctx.fillRect(x - sw / 2 + 6, y - 33 - sh + i * 8, (sw - 12) * (0.35 + 0.65 * hash(i + Math.floor(t * 3) + x)), 2.5);
    ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(x - sw / 2, y - 40 - sh, sw, sh, 4); ctx.stroke();
  }
  // progress ring while working
  if (it.progress > 0.01 && !done) {
    const cy = y - 112;
    ctx.strokeStyle = 'rgba(232,237,245,0.18)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, cy, 15, 0, TAU); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, cy, 15, -Math.PI / 2, -Math.PI / 2 + it.progress * TAU); ctx.stroke();
    ctx.fillStyle = PAL.silver; ctx.font = '700 11px "Saira Semi Condensed", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`${Math.round(it.progress * 100)}`, x, cy + 0.5);
  }
  // objective marker
  if (it.objective && !done) { const by = y - (it.type === 'core' ? 104 : 96) + Math.sin(t * 3) * 3; if (it.progress <= 0.01) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, by + 8); ctx.lineTo(x - 6, by); ctx.lineTo(x + 6, by); ctx.closePath(); ctx.fill(); } }
  ctx.restore();
}
export const promptFor = (it) => KIND[it.type].prompt;

export function drawLaser(ctx, l, t) {
  const horiz = l.w > l.h, cx = l.x + l.w / 2, cy = l.y + l.h / 2;
  ctx.fillStyle = '#1b2331';
  if (horiz) { ctx.fillRect(l.x - 8, cy - 7, 8, 14); ctx.fillRect(l.x + l.w, cy - 7, 8, 14); }
  else { ctx.fillRect(cx - 9, l.y - 8, 18, 8); ctx.fillRect(cx - 9, l.y + l.h - 2, 18, 4); }
  ctx.fillStyle = l.disabled ? '#3a4458' : l.state === 'off' ? rgba(PAL.red, 0.35) : PAL.red;
  if (horiz) { ctx.fillRect(l.x - 4, cy - 2, 4, 4); ctx.fillRect(l.x + l.w, cy - 2, 4, 4); } else ctx.fillRect(cx - 3, l.y - 4, 6, 4);
  if (l.state === 'off') return;
  ctx.save();
  if (l.state === 'warn') { // thin flickering tracer
    ctx.globalAlpha = 0.25 + 0.5 * Math.abs(Math.sin(t * 26)); ctx.strokeStyle = PAL.amber; ctx.lineWidth = 1.5; ctx.setLineDash([6, 8]);
    ctx.beginPath(); if (horiz) { ctx.moveTo(l.x, cy); ctx.lineTo(l.x + l.w, cy); } else { ctx.moveTo(cx, l.y); ctx.lineTo(cx, l.y + l.h); } ctx.stroke();
  } else {
    ctx.globalCompositeOperation = 'lighter';
    const fl = 0.8 + 0.2 * Math.sin(t * 40 + l.x);
    const g = horiz ? ctx.createLinearGradient(0, cy - 12, 0, cy + 12) : ctx.createLinearGradient(cx - 12, 0, cx + 12, 0);
    g.addColorStop(0, rgba(PAL.red, 0)); g.addColorStop(0.5, rgba(PAL.red, 0.55 * fl)); g.addColorStop(1, rgba(PAL.red, 0));
    ctx.fillStyle = g; if (horiz) ctx.fillRect(l.x, cy - 12, l.w, 24); else ctx.fillRect(cx - 12, l.y, 24, l.h);
    ctx.fillStyle = rgba(PAL.silver, 0.95); if (horiz) ctx.fillRect(l.x, cy - 1, l.w, 2); else ctx.fillRect(cx - 1, l.y, 2, l.h);
  }
  ctx.restore();
}

export function drawSensor(ctx, s, t) {
  const trip = s.tripped > 0, col = s.disabled ? '#3a4458' : trip ? PAL.red : PAL.purple;
  ctx.save();
  const g = ctx.createLinearGradient(0, s.y - 46, 0, s.y); g.addColorStop(0, rgba(col, 0)); g.addColorStop(1, rgba(col, trip ? 0.4 : 0.18));
  ctx.fillStyle = g; ctx.fillRect(s.x, s.y - 46, s.w, 46);
  ctx.strokeStyle = rgba(col, 0.55); ctx.lineWidth = 1;
  for (let x = s.x; x <= s.x + s.w; x += 18) { ctx.beginPath(); ctx.moveTo(x, s.y); ctx.lineTo(x, s.y - 10); ctx.stroke(); }
  ctx.fillStyle = col; ctx.fillRect(s.x, s.y - 2, s.w, 3);
  if (!s.disabled) { const sx = s.x + ((t * 90) % s.w); ctx.fillStyle = rgba(PAL.silver, 0.8); ctx.fillRect(sx, s.y - 30, 2, 30); }
  ctx.restore();
}

export function drawCone(ctx, ox, oy, poly, range, color, alpha) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(ox, oy, 6, ox, oy, range);
  g.addColorStop(0, rgba(color, alpha)); g.addColorStop(0.8, rgba(color, alpha * 0.45)); g.addColorStop(1, rgba(color, 0.02));
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(ox, oy);
  for (let i = 0; i < poly.length; i += 2) ctx.lineTo(poly[i], poly[i + 1]);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = rgba(color, alpha * 1.6); ctx.lineWidth = 1.2; ctx.beginPath();
  ctx.moveTo(ox, oy); ctx.lineTo(poly[0], poly[1]); ctx.moveTo(ox, oy); ctx.lineTo(poly[poly.length - 2], poly[poly.length - 1]); ctx.stroke();
  ctx.restore();
}

export function drawCamera(ctx, c, t) {
  const col = c.disabled ? '#3a4458' : c.lock > 0.3 ? PAL.red : PAL.blue;
  if (c.rail) { ctx.fillStyle = '#131924'; ctx.fillRect(c.baseX - 10, c.y - 22, c.rail.dx + 20, 5); ctx.fillStyle = rgba(PAL.blue, 0.3); ctx.fillRect(c.baseX - 10, c.y - 18, c.rail.dx + 20, 1); }
  ctx.fillStyle = '#131924'; ctx.fillRect(c.x - 2.5, c.rail ? c.y - 20 : 82, 5, c.rail ? 16 : c.y - 90);
  ctx.fillStyle = '#1e2636'; ctx.beginPath(); ctx.arc(c.x, c.y - 6, 7, 0, TAU); ctx.fill();
  ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.disabled ? Math.PI / 2 + 0.5 : c.angle);
  const g = ctx.createLinearGradient(0, -8, 0, 8); g.addColorStop(0, '#59667f'); g.addColorStop(1, '#232b3b');
  ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-14, -8, 30, 16, 4); ctx.fill();
  ctx.fillStyle = '#0a0d14'; ctx.fillRect(14, -6, 5, 12);
  ctx.fillStyle = col; ctx.beginPath(); ctx.arc(16.5, 0, 3.6, 0, TAU); ctx.fill();
  if (!c.disabled) { ctx.fillStyle = Math.floor(t * 2) % 2 ? PAL.red : '#3a1420'; ctx.beginPath(); ctx.arc(-9, -4, 1.8, 0, TAU); ctx.fill(); }
  ctx.restore();
  if (c.disabled) { ctx.strokeStyle = PAL.green; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(c.x - 8, c.y - 28); ctx.lineTo(c.x - 3, c.y - 23); ctx.lineTo(c.x + 7, c.y - 33); ctx.stroke(); }
}

export function drawLocker(ctx, h, t, occupied) {
  const { x, y, w } = h, top = y - h.h;
  ctx.fillStyle = '#0a0d14'; ctx.fillRect(x - 3, top - 4, w + 6, h.h + 4);
  const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#1d2638'); g.addColorStop(0.5, '#2a3650'); g.addColorStop(1, '#161d2b');
  ctx.fillStyle = g; ctx.fillRect(x, top, w, h.h);
  ctx.fillStyle = '#05070b'; ctx.fillRect(x + 6, top + 8, w - 12, h.h - 8); // dark interior the player steps into
  ctx.fillStyle = rgba(PAL.green, occupied ? 0.22 : 0.07); ctx.fillRect(x + 6, top + 8, w - 12, h.h - 8);
  ctx.fillStyle = occupied ? PAL.green : rgba(PAL.green, 0.5 + 0.2 * Math.sin(t * 2)); ctx.fillRect(x, top, w, 2.5);
  // eye-off glyph
  const cx = x + w / 2, cy = top - 16;
  ctx.strokeStyle = rgba(PAL.green, 0.85); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(cx, cy, 9, 5, 0, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx - 9, cy + 6); ctx.lineTo(cx + 9, cy - 6); ctx.stroke();
}
// Front slats drawn over the player once hidden.
export function drawLockerFront(ctx, h, k) {
  if (k < 0.02) return;
  ctx.save(); ctx.globalAlpha = k * 0.85; ctx.fillStyle = '#1a2233';
  for (let i = 0; i < 6; i++) ctx.fillRect(h.x + 6, h.y - h.h + 10 + i * 10, h.w - 12, 6);
  ctx.restore();
}

export function drawSafe(ctx, s, t) {
  ctx.save();
  const g = ctx.createLinearGradient(0, s.y - 150, 0, s.y); g.addColorStop(0, rgba(PAL.green, 0)); g.addColorStop(1, rgba(PAL.green, 0.16));
  ctx.fillStyle = g; ctx.fillRect(s.x, s.y - 150, s.w, 150);
  ctx.fillStyle = PAL.green; ctx.fillRect(s.x, s.y - 2, s.w, 3);
  ctx.strokeStyle = rgba(PAL.green, 0.5); ctx.setLineDash([5, 7]); ctx.lineDashOffset = -t * 14; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x, s.y - 150); ctx.moveTo(s.x + s.w, s.y); ctx.lineTo(s.x + s.w, s.y - 150); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = rgba(PAL.green, 0.9); ctx.font = '700 11px Oxanium, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('SAFE ZONE', s.x + s.w / 2, s.y - 160);
  ctx.restore();
}

export function drawCard(ctx, c, t) {
  const y = c.y + Math.sin(t * 2.6 + c.x) * 4;
  ctx.save(); ctx.translate(c.x, y); ctx.rotate(Math.sin(t * 1.4 + c.x) * 0.18);
  ctx.shadowColor = PAL.amber; ctx.shadowBlur = 16;
  ctx.fillStyle = PAL.amber; ctx.beginPath(); ctx.roundRect(-13, -9, 26, 18, 3); ctx.fill(); ctx.shadowBlur = 0;
  ctx.fillStyle = '#090D14'; ctx.fillRect(-13, -4, 26, 4); ctx.fillStyle = PAL.silver; ctx.fillRect(-9, 3, 8, 3);
  ctx.restore();
}

export function drawCheckpoint(ctx, c, t) {
  const col = c.active ? PAL.green : 'rgba(120,135,160,0.6)';
  ctx.fillStyle = '#151b27'; ctx.fillRect(c.x - 2, c.y - 34, 4, 34); ctx.fillRect(c.x - 8, c.y - 3, 16, 3);
  ctx.save(); if (c.active) { ctx.shadowColor = PAL.green; ctx.shadowBlur = 14; }
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(c.x, c.y - 48); ctx.lineTo(c.x + 7, c.y - 40); ctx.lineTo(c.x, c.y - 32); ctx.lineTo(c.x - 7, c.y - 40); ctx.closePath(); ctx.fill(); ctx.restore();
  if (c.active) { ctx.strokeStyle = rgba(PAL.green, 0.5); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(c.x, c.y - 40, 11 + Math.sin(t * 4) * 2, 0, TAU); ctx.stroke(); }
}

export function drawSign(ctx, s, px, touch) {
  const text = (touch && s.touch) || s.text, a = Math.max(0, Math.min(1, (340 - Math.abs(px - s.x)) / 130));
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  ctx.font = '500 14.5px "Saira Semi Condensed", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width + 24;
  ctx.fillStyle = 'rgba(9,13,20,0.82)'; ctx.beginPath(); ctx.roundRect(s.x - w / 2, s.y - 13, w, 26, 5); ctx.fill();
  ctx.fillStyle = PAL.blue; ctx.fillRect(s.x - w / 2, s.y - 13, 3, 26);
  ctx.fillStyle = PAL.silver; ctx.fillText(text, s.x + 1, s.y + 1);
  ctx.restore();
}

export function drawPrompt(ctx, x, y, key, t, progress) {
  const by = y + Math.sin(t * 4) * 2;
  ctx.save();
  ctx.fillStyle = 'rgba(9,13,20,0.9)'; ctx.beginPath(); ctx.roundRect(x - 13, by - 13, 26, 26, 6); ctx.fill();
  ctx.strokeStyle = PAL.blue; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = PAL.silver; ctx.font = '800 14px Oxanium, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(key, x, by + 1);
  ctx.restore();
}
