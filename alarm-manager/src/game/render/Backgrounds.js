// Procedural facility backgrounds, one per level theme, drawn on Canvas with parallax.
import { PAL, TAU, hash, rgba } from '../../utils/constants.js';

const tiles = {};
function tile(key, w, h, draw) {
  if (!tiles[key]) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); tiles[key] = c; }
  return tiles[key];
}
function panelTile(key, accent) {
  return tile(key, 160, 120, (c) => {
    c.strokeStyle = 'rgba(0,0,0,0.5)'; c.lineWidth = 2; c.strokeRect(1, 1, 158, 118);
    c.strokeStyle = 'rgba(232,237,245,0.035)'; c.lineWidth = 1; c.strokeRect(3.5, 3.5, 153, 113);
    c.fillStyle = rgba(accent, 0.05); c.fillRect(12, 96, 60, 3);
    c.fillStyle = 'rgba(232,237,245,0.07)';
    for (const [x, y] of [[10, 10], [150, 10], [10, 110], [150, 110]]) { c.beginPath(); c.arc(x, y, 1.6, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(96, 22, 46, 28);
    for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(232,237,245,0.04)'; c.fillRect(100, 26 + i * 6, 38, 2); }
  });
}
function drawTiled(ctx, img, ox, y0, vw, y1) {
  const w = img.width, h = img.height; const sx = -(((ox % w) + w) % w);
  for (let x = sx; x < vw; x += w) for (let y = y0; y < y1; y += h) ctx.drawImage(img, x, y);
}
function glow(ctx, x, y, r, color, a) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(color, a)); g.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function repeat(camX, par, spacing, offset, vw, margin, fn) {
  const sx = camX * par, first = Math.floor((sx - margin - offset) / spacing), last = Math.ceil((sx + vw + margin - offset) / spacing);
  for (let i = first; i <= last; i++) fn(i * spacing + offset - sx, i);
}

// Shared shell: wall panels, ceiling with conduits and strip lights, floor glow.
function shell(ctx, t, camX, vw, vh, accent, tileKey, wallTop, wallBottom) {
  const g = ctx.createLinearGradient(0, 0, 0, vh);
  g.addColorStop(0, wallTop); g.addColorStop(1, wallBottom);
  ctx.fillStyle = g; ctx.fillRect(0, 0, vw, vh);
  drawTiled(ctx, panelTile(tileKey, accent), camX * 0.5, 80, vw, 440);
  // ceiling
  ctx.fillStyle = '#070a10'; ctx.fillRect(0, 0, vw, 74);
  ctx.fillStyle = '#10151f'; ctx.fillRect(0, 74, vw, 8);
  repeat(camX, 0.8, 150, 0, vw, 20, (x) => { ctx.fillStyle = '#0c1018'; ctx.fillRect(x, 0, 14, 74); });
  ctx.fillStyle = '#1a2231'; ctx.fillRect(0, 30, vw, 7); ctx.fillStyle = '#131a26'; ctx.fillRect(0, 48, vw, 4);
  repeat(camX, 0.8, 420, 210, vw, 260, (x, i) => { // strip lights
    const fl = 0.85 + 0.15 * Math.sin(t * 3 + i * 1.7) * (hash(i) > 0.8 ? Math.sin(t * 31 + i) : 1);
    ctx.fillStyle = rgba(accent, 0.9 * fl); ctx.fillRect(x - 60, 76, 120, 4);
    const lg = ctx.createLinearGradient(0, 80, 0, 440);
    lg.addColorStop(0, rgba(accent, 0.1 * fl)); lg.addColorStop(1, rgba(accent, 0));
    ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(x - 60, 80); ctx.lineTo(x + 60, 80); ctx.lineTo(x + 190, 440); ctx.lineTo(x - 190, 440); ctx.closePath(); ctx.fill();
  });
}
function monitor(ctx, x, y, w, h, t, seed, color, off) {
  ctx.fillStyle = '#05070b'; ctx.beginPath(); ctx.roundRect(x - 3, y - 3, w + 6, h + 6, 4); ctx.fill();
  if (off) { ctx.fillStyle = '#0a0d13'; ctx.fillRect(x, y, w, h); return; }
  ctx.fillStyle = rgba(color, 0.14); ctx.fillRect(x, y, w, h);
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  const kind = Math.floor(hash(seed) * 4);
  ctx.strokeStyle = rgba(color, 0.8); ctx.fillStyle = rgba(color, 0.7); ctx.lineWidth = 1.2;
  if (kind === 0) { // waveform
    ctx.beginPath();
    for (let i = 0; i <= w; i += 3) { const yy = y + h / 2 + Math.sin(i * 0.2 + t * 4 + seed) * h * 0.28 * Math.sin(i * 0.05 + t + seed); if (i === 0) ctx.moveTo(x + i, yy); else ctx.lineTo(x + i, yy); }
    ctx.stroke();
  } else if (kind === 1) { // camera feed: a sweeping cone over a floor line
    const a = Math.PI / 2 + Math.sin(t * 0.9 + seed) * 0.7;
    ctx.fillStyle = rgba(color, 0.3); ctx.beginPath(); ctx.moveTo(x + w / 2, y + 4);
    ctx.lineTo(x + w / 2 + Math.cos(a - 0.25) * h, y + 4 + Math.sin(a - 0.25) * h); ctx.lineTo(x + w / 2 + Math.cos(a + 0.25) * h, y + 4 + Math.sin(a + 0.25) * h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = rgba(color, 0.7); ctx.fillRect(x, y + h - 5, w, 1.5);
  } else if (kind === 2) { // bars
    for (let i = 0; i < 7; i++) { const bh = (0.25 + 0.6 * Math.abs(Math.sin(t * 1.3 + i * 1.1 + seed))) * (h - 8); ctx.fillRect(x + 4 + i * ((w - 8) / 7), y + h - 4 - bh, (w - 8) / 7 - 2, bh); }
  } else { // text rows
    for (let i = 0; i < 5; i++) ctx.fillRect(x + 4, y + 5 + i * (h - 8) / 5, (w - 8) * (0.3 + 0.7 * hash(seed + i + Math.floor(t * 1.5))), 2);
  }
  ctx.fillStyle = 'rgba(232,237,245,0.06)'; ctx.fillRect(x, y + ((t * 30 + seed * 9) % h), w, 2); // scanline
  ctx.restore();
}

// ── Level 1: intake corridor ──
function entry(ctx, t, camX, vw, vh) {
  shell(ctx, t, camX, vw, vh, PAL.blue, 'p1', '#0a0f18', '#0f1622');
  repeat(camX, 0.5, 640, 330, vw, 120, (x, i) => { monitor(ctx, x - 48, 190, 96, 58, t, i * 3 + 1, PAL.blue); });
  repeat(camX, 0.5, 640, 60, vw, 160, (x, i) => {
    ctx.fillStyle = 'rgba(232,237,245,0.07)'; ctx.font = '800 54px Oxanium, system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(`A-0${((i % 9) + 9) % 9 + 1}`, x, 330);
    ctx.fillStyle = rgba(PAL.blue, 0.25); ctx.fillRect(x, 366, 150, 3);
  });
  repeat(camX, 0.7, 300, 150, vw, 30, (x) => { ctx.fillStyle = '#0b1019'; ctx.fillRect(x - 5, 82, 10, 358); ctx.fillStyle = 'rgba(232,237,245,0.04)'; ctx.fillRect(x - 5, 82, 2, 358); });
}
// ── Level 2: striped security corridor ──
function breach(ctx, t, camX, vw, vh) {
  shell(ctx, t, camX, vw, vh, PAL.blue, 'p2', '#0b0f17', '#121a27');
  // hazard band
  ctx.save(); ctx.beginPath(); ctx.rect(0, 300, vw, 16); ctx.clip();
  ctx.fillStyle = '#12161f'; ctx.fillRect(0, 300, vw, 16);
  const off = -((camX * 0.5) % 40);
  ctx.fillStyle = rgba(PAL.amber, 0.28);
  for (let x = off - 40; x < vw + 40; x += 40) { ctx.beginPath(); ctx.moveTo(x, 316); ctx.lineTo(x + 16, 300); ctx.lineTo(x + 30, 300); ctx.lineTo(x + 14, 316); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  repeat(camX, 0.5, 700, 350, vw, 200, (x, i) => { // rotating amber beacons
    const a = t * 2.4 + i;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 2; k++) {
      const c = Math.cos(a + k * Math.PI), len = 170 * Math.abs(c) + 20, dir = Math.sign(c) || 1;
      const g = ctx.createLinearGradient(x, 0, x + dir * len, 0); g.addColorStop(0, rgba(PAL.amber, 0.3)); g.addColorStop(1, rgba(PAL.amber, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, 150); ctx.lineTo(x + dir * len, 120); ctx.lineTo(x + dir * len, 190); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = '#0b0f17'; ctx.fillRect(x - 10, 132, 20, 8); ctx.fillStyle = PAL.amber; ctx.beginPath(); ctx.roundRect(x - 7, 140, 14, 16, 5); ctx.fill();
    ctx.fillStyle = 'rgba(232,237,245,0.07)'; ctx.font = '800 46px Oxanium, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`ZONE ${((i % 7) + 7) % 7 + 1}`, x + 350, 240);
  });
}
// ── Level 3: server hall ──
function network(ctx, t, camX, vw, vh, q) {
  shell(ctx, t, camX, vw, vh, PAL.purple, 'p3', '#090b15', '#10132a');
  repeat(camX, 0.6, 150, 20, vw, 80, (x, i) => { // server racks
    const g = ctx.createLinearGradient(x, 0, x + 110, 0); g.addColorStop(0, '#0b0e19'); g.addColorStop(0.5, '#141a2c'); g.addColorStop(1, '#090b14');
    ctx.fillStyle = g; ctx.fillRect(x, 120, 110, 320);
    ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 2; ctx.strokeRect(x + 1, 121, 108, 318);
    const rows = q > 0 ? 13 : 7;
    for (let r = 0; r < rows; r++) {
      const y = 134 + r * (300 / rows);
      ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x + 8, y, 94, 300 / rows - 6);
      for (let k = 0; k < 6; k++) {
        const on = hash(i * 31 + r * 7 + k + Math.floor(t * (1 + hash(i + r + k) * 3))) > 0.45;
        if (!on) continue;
        ctx.fillStyle = [PAL.green, PAL.purple, PAL.blue][(i + r + k) % 3]; ctx.fillRect(x + 14 + k * 8, y + 4, 4, 3);
      }
    }
    glow(ctx, x + 55, 280, 120, i % 2 ? PAL.purple : PAL.blue, 0.05);
  });
  // data pulses along ceiling cables
  ctx.strokeStyle = rgba(PAL.purple, 0.5); ctx.lineWidth = 2; ctx.setLineDash([14, 90]); ctx.lineDashOffset = -t * 160 + camX * 0.8;
  ctx.beginPath(); ctx.moveTo(0, 33.5); ctx.lineTo(vw, 33.5); ctx.stroke();
  ctx.strokeStyle = rgba(PAL.green, 0.45); ctx.lineDashOffset = t * 120 + camX * 0.8; ctx.beginPath(); ctx.moveTo(0, 50); ctx.lineTo(vw, 50); ctx.stroke(); ctx.setLineDash([]);
}
// ── Level 4: research wing under emergency lighting ──
function lockdown(ctx, t, camX, vw, vh) {
  shell(ctx, t, camX, vw, vh, PAL.red, 'p4', '#100b12', '#1a1220');
  repeat(camX, 0.5, 620, 300, vw, 160, (x, i) => { // specimen tanks behind glass
    ctx.fillStyle = '#07080e'; ctx.beginPath(); ctx.roundRect(x - 95, 150, 190, 210, 8); ctx.fill();
    for (let k = 0; k < 2; k++) {
      const tx = x - 46 + k * 92;
      const g = ctx.createLinearGradient(tx - 26, 0, tx + 26, 0); g.addColorStop(0, rgba(PAL.purple, 0.12)); g.addColorStop(0.5, rgba(PAL.purple, 0.42)); g.addColorStop(1, rgba(PAL.purple, 0.12));
      ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(tx - 26, 172, 52, 166, 22); ctx.fill();
      ctx.fillStyle = 'rgba(9,13,20,0.6)'; ctx.beginPath(); ctx.ellipse(tx, 262 + Math.sin(t * 0.8 + i + k) * 6, 11, 26, 0, 0, TAU); ctx.fill();
      for (let b = 0; b < 4; b++) { const by = 330 - ((t * 26 + hash(b + i + k * 5) * 150) % 150); ctx.fillStyle = rgba(PAL.silver, 0.35); ctx.beginPath(); ctx.arc(tx - 12 + hash(b + k) * 24, by, 1.6, 0, TAU); ctx.fill(); }
      ctx.fillStyle = '#12151f'; ctx.fillRect(tx - 30, 162, 60, 12); ctx.fillRect(tx - 30, 336, 60, 12);
    }
    ctx.strokeStyle = rgba(PAL.purple, 0.35); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(x - 95, 150, 190, 210, 8); ctx.stroke();
    ctx.fillStyle = 'rgba(232,237,245,0.06)'; ctx.font = '800 34px Oxanium, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('RESTRICTED', x + 310, 400);
  });
  repeat(camX, 0.7, 520, 100, vw, 240, (x, i) => { // emergency beacons
    const a = t * 3 + i * 2;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const c = Math.cos(a), len = 220 * Math.abs(c) + 30, dir = Math.sign(c) || 1;
    const g = ctx.createLinearGradient(x, 0, x + dir * len, 0); g.addColorStop(0, rgba(PAL.red, 0.34)); g.addColorStop(1, rgba(PAL.red, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, 96); ctx.lineTo(x + dir * len, 70); ctx.lineTo(x + dir * len, 190); ctx.closePath(); ctx.fill();
    glow(ctx, x, 96, 60, PAL.red, 0.3); ctx.restore();
    ctx.fillStyle = PAL.red; ctx.beginPath(); ctx.roundRect(x - 8, 84, 16, 14, 5); ctx.fill();
  });
}
// ── Level 5: central command ──
function command(ctx, t, camX, vw, vh, q, env) {
  shell(ctx, t, camX, vw, vh, env.shutdown ? PAL.green : PAL.red, 'p5', '#0d0a10', '#170f17');
  repeat(camX, 0.5, 132, 0, vw, 140, (x, i) => { // wall of monitors
    for (let r = 0; r < 3; r++) {
      const seed = i * 5 + r * 13;
      monitor(ctx, x + 8, 110 + r * 78, 112, 64, t, seed, env.shutdown ? PAL.green : hash(seed) > 0.72 ? PAL.red : PAL.blue, env.shutdown && hash(seed + 3) > 0.3);
    }
  });
  // holographic ring map
  const hx = vw * 0.5 + (2400 - camX) * 0.2, hy = 250;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  glow(ctx, hx, hy, 190, env.shutdown ? PAL.green : PAL.red, 0.12);
  for (let k = 1; k <= 4; k++) {
    ctx.strokeStyle = rgba(env.shutdown ? PAL.green : k % 2 ? PAL.red : PAL.blue, 0.22); ctx.lineWidth = 2; ctx.setLineDash([20 + k * 6, 14]); ctx.lineDashOffset = t * (k % 2 ? 22 : -16);
    ctx.beginPath(); ctx.ellipse(hx, hy, 34 * k, 13 * k, 0, 0, TAU); ctx.stroke();
  }
  ctx.setLineDash([]); ctx.restore();
}

const THEMES = { entry, breach, network, lockdown, command };

/** env: { alarm 0..1, shutdown bool } */
export function drawBackground(ctx, theme, t, camX, vw, vh, q, env) {
  (THEMES[theme] || entry)(ctx, t, camX, vw, vh, q, env);
  // dust in the light
  if (q > 0) for (let i = 0; i < 26; i++) {
    const x = (((hash(i) * (vw + 80) + t * (6 + hash(i + 3) * 10) - camX * 0.3) % (vw + 80)) + vw + 80) % (vw + 80) - 40;
    const y = 90 + ((hash(i + 7) * 340 + t * (4 + hash(i + 9) * 6)) % 340);
    ctx.fillStyle = rgba(PAL.silver, 0.1 + 0.12 * Math.sin(t * 1.2 + i)); ctx.fillRect(x, y, 1.6, 1.6);
  }
}

// Screen-space alarm lighting in front of the world: red wash that deepens and pulses with the meter.
export function drawAlarmOverlay(ctx, t, vw, vh, alarm, lockdown) {
  const k = Math.max(0, (alarm - 0.25) / 0.75);
  if (k > 0.01 || lockdown) {
    const pulse = alarm >= 0.75 || lockdown ? 0.6 + 0.4 * Math.sin(t * (lockdown ? 16 : 9)) : 1;
    const a = (lockdown ? 0.55 : 0.34 * k) * pulse;
    const g = ctx.createRadialGradient(vw / 2, vh / 2, vh * 0.3, vw / 2, vh / 2, vw * 0.72);
    g.addColorStop(0, rgba(PAL.red, lockdown ? 0.16 * pulse : 0)); g.addColorStop(1, rgba(PAL.red, a));
    ctx.fillStyle = g; ctx.fillRect(0, 0, vw, vh);
  }
  const vg = ctx.createRadialGradient(vw / 2, vh / 2, vh * 0.5, vw / 2, vh / 2, vw * 0.78);
  vg.addColorStop(0, 'rgba(4,6,10,0)'); vg.addColorStop(1, 'rgba(4,6,10,0.55)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, vw, vh);
}
