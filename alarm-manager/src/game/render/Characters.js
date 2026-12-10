// The stealth operative and the security guards, drawn and animated procedurally.
import { PAL, TAU, rgba } from '../../utils/constants.js';
import { playerAnim } from '../Player.js';
import { PLAYER } from '../Physics.js';

function limb(ctx, x0, y0, x1, y1, w, color) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
}

// Operative: hooded dark suit, purple scarf tails, electric-blue visor.
// Animations: idle, walk, run, crouch, sneak, hiding, interact, hacking, spotted, damage, jump, fall, victory, defeat.
export function drawOperative(ctx, p, t) {
  const st = playerAnim(p), cx = p.x + p.w / 2, fy = p.y + p.h;
  ctx.save(); ctx.translate(cx, fy);
  if (p.hideK > 0.02) ctx.globalAlpha = 1 - p.hideK * 0.55;
  if (st === 'damage' && Math.floor(t * 30) % 2) ctx.globalAlpha *= 0.45;
  let rot = 0, lift = 0, sq = 1;
  if (st === 'defeat') { const k = Math.min(1, p.dead / 0.8); rot = k * 1.45 * -p.facing; lift = 0; ctx.globalAlpha = 1 - k * 0.35; }
  else if (st === 'victory') lift = -Math.abs(Math.sin(p.victory * 6)) * 10;
  else if (st === 'spotted') lift = -3;
  else if (st === 'idle') sq = 1 + Math.sin(t * 2.4) * 0.015;
  ctx.translate(0, lift); if (rot) ctx.rotate(rot);
  ctx.scale(p.facing, sq);

  const low = p.crouch || st === 'hiding';
  const run = st === 'run', walk = st === 'walk', sneak = st === 'sneak';
  const ph = p.runPhase, sw = run ? Math.sin(ph) * 9 : walk ? Math.sin(ph) * 6 : sneak ? Math.sin(ph) * 4 : 0;
  const lean = run ? 5 : walk ? 1.5 : 0;
  const suit = '#1d2638', suitHi = '#2e3b57', dark = '#0d121c';
  const hip = low ? -10 : -17, sh = low ? -19 : -31, head = low ? -24.5 : -36.5;
  const air = st === 'jump' || st === 'fall';

  // scarf tails
  const fl = Math.min(1, Math.abs(p.vx) / 200);
  ctx.strokeStyle = PAL.purple; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 2; i++) {
    ctx.beginPath(); ctx.moveTo(-3 + lean, sh + 1);
    ctx.quadraticCurveTo(-9 - fl * 6, sh + 2 + i * 3 + Math.sin(t * 8 + i) * (1 + fl * 2), -13 - fl * 10 - i * 2, sh + 7 + i * 4 + Math.sin(t * 10 + i * 2) * (1.5 + fl * 3));
    ctx.stroke();
  }
  // legs
  let lf = [4 + sw, 0], lb = [-4 - sw, 0];
  if (low) { lf = [7 + sw * 0.6, 0]; lb = [-6 - sw * 0.6, 0]; }
  if (air) { lf = [6, -6]; lb = [-5, -2]; }
  const kn = (v) => (run || walk || sneak ? Math.max(0, v) * -3 : 0);
  limb(ctx, -2.5, hip, lb[0], lb[1] - 2 + kn(-Math.cos(ph)), 5.5, dark);
  limb(ctx, 2.5, hip, lf[0], lf[1] - 2 + kn(Math.cos(ph)), 5.5, suit);
  ctx.fillStyle = '#05070b';
  ctx.beginPath(); ctx.roundRect(lb[0] - 3.5, lb[1] - 4 + kn(-Math.cos(ph)), 8.5, 4.5, 2); ctx.fill();
  ctx.beginPath(); ctx.roundRect(lf[0] - 3.5, lf[1] - 4 + kn(Math.cos(ph)), 8.5, 4.5, 2); ctx.fill();
  // back arm
  let af = [7 - sw * 0.8, hip + 1], ab = [-7 + sw * 0.8, hip + 1];
  if (st === 'hacking') { af = [13, sh + 6 + Math.sin(t * 22) * 1.5]; ab = [10, sh + 8 + Math.cos(t * 19) * 1.5]; }
  else if (st === 'interact') { af = [14, sh + 4]; }
  else if (st === 'spotted') { af = [9, sh - 6]; ab = [-9, sh - 5]; }
  else if (st === 'victory') { af = [8, sh - 14]; ab = [-6, hip]; }
  else if (st === 'defeat') { af = [9, sh - 10]; ab = [-9, sh - 10]; }
  else if (air) { af = [9, sh - 3]; ab = [-9, sh + 2]; }
  else if (low) { af = [9, hip - 2]; ab = [-5, hip]; }
  limb(ctx, -4 + lean, sh + 2, ab[0], ab[1], 4.5, dark);
  // torso
  const g = ctx.createLinearGradient(-8, 0, 8, 0); g.addColorStop(0, dark); g.addColorStop(0.6, suit); g.addColorStop(1, suitHi);
  ctx.fillStyle = g; ctx.beginPath();
  ctx.moveTo(-6.5 + lean, sh); ctx.lineTo(6.5 + lean, sh); ctx.lineTo(6, hip + 2); ctx.lineTo(-6, hip + 2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = PAL.blue; ctx.fillRect(-6 + lean * 0.5, hip - 2, 12, 1.6); // belt light
  ctx.fillStyle = rgba(PAL.purple, 0.9); ctx.fillRect(1 + lean, sh + 4, 3.5, 3.5);
  // head + hood
  const hx = lean * 1.4 + (low ? 3 : 0);
  ctx.fillStyle = dark; ctx.beginPath(); ctx.arc(hx, head, 7.6, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(hx - 7.6, head); ctx.quadraticCurveTo(hx - 9, head + 8, hx - 3, sh + 2); ctx.lineTo(hx + 3, sh + 1); ctx.lineTo(hx + 5, head + 5); ctx.closePath(); ctx.fill();
  ctx.fillStyle = suit; ctx.beginPath(); ctx.arc(hx + 0.6, head + 0.4, 5.6, 0, TAU); ctx.fill();
  // visor
  const vcol = st === 'spotted' || st === 'damage' ? PAL.red : PAL.blue;
  ctx.save(); ctx.shadowColor = vcol; ctx.shadowBlur = 8; ctx.fillStyle = vcol;
  ctx.beginPath(); ctx.roundRect(hx - 0.5, head - 1.8, 7, 3.4, 1.6); ctx.fill(); ctx.restore();
  // front arm
  limb(ctx, 4 + lean, sh + 2, af[0], af[1], 4.5, suitHi);
  ctx.fillStyle = '#05070b'; ctx.beginPath(); ctx.arc(af[0], af[1], 2.3, 0, TAU); ctx.fill();
  if (st === 'hacking') { // holo keys
    ctx.fillStyle = rgba(PAL.blue, 0.5 + 0.4 * Math.sin(t * 20)); ctx.fillRect(12, sh + 9, 9, 1.5); ctx.fillRect(13, sh + 12, 6, 1.5);
  }
  ctx.restore();

  // reaction marker
  if (p.spotted > 0) {
    const k = Math.min(1, p.spotted / 0.3), y = p.y - 16 - (1 - k) * 4;
    ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = PAL.red; ctx.font = '800 20px Oxanium, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('!', cx, y); ctx.restore();
  }
}
export const standHeight = PLAYER.h;

// Guard: armoured figure with a red visor and a shoulder lamp.
export function drawGuard(ctx, g, t) {
  ctx.save(); ctx.translate(g.x, g.y); ctx.scale(g.dir, 1);
  const moving = g.state !== 'patrol' || g.wait <= 0, sw = moving ? Math.sin(g.walk) * 6 : 0;
  const armor = '#3a4459', armorHi = '#56627c', dark = '#151a26';
  const col = g.state === 'alert' ? PAL.red : g.state === 'suspicious' ? PAL.amber : PAL.silver;
  limb(ctx, -3, -20, -4 - sw, -2, 6.5, dark); limb(ctx, 3, -20, 4 + sw, -2, 6.5, '#232b3c');
  ctx.fillStyle = '#05070b'; ctx.beginPath(); ctx.roundRect(-8 - sw, -5, 10, 5, 2); ctx.fill(); ctx.beginPath(); ctx.roundRect(0 + sw, -5, 10, 5, 2); ctx.fill();
  limb(ctx, -5, -34, -8 + sw * 0.6, -20, 5.5, dark);
  const bg = ctx.createLinearGradient(-9, 0, 9, 0); bg.addColorStop(0, dark); bg.addColorStop(0.55, armor); bg.addColorStop(1, armorHi);
  ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(-9, -38, 18, 20, 4); ctx.fill();
  ctx.fillStyle = dark; ctx.fillRect(-9, -22, 18, 3);
  ctx.fillStyle = rgba(col, 0.9); ctx.fillRect(2, -34, 5, 3);
  // head + helmet
  ctx.fillStyle = armor; ctx.beginPath(); ctx.arc(0.5, -44, 7.5, 0, TAU); ctx.fill();
  ctx.fillStyle = armorHi; ctx.beginPath(); ctx.arc(0.5, -45.5, 7.5, Math.PI, 0); ctx.fill();
  ctx.save(); ctx.shadowColor = col; ctx.shadowBlur = 8; ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(0, -46, 8, 3.6, 1.6); ctx.fill(); ctx.restore();
  // front arm with baton / torch
  const aim = g.state === 'alert' ? -34 : -24;
  limb(ctx, 5, -34, 12, aim, 5.5, armorHi);
  ctx.fillStyle = '#05070b'; ctx.fillRect(11, aim - 2, 8, 4);
  ctx.restore();
  // status marker
  if (g.state === 'alert' || g.state === 'suspicious' || g.susp > 0.05) {
    const y = g.y - 66 + Math.sin(t * 6) * 1.5;
    ctx.save(); ctx.font = '800 18px Oxanium, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = g.state === 'alert' ? PAL.red : PAL.amber; ctx.fillText(g.state === 'alert' ? '!' : '?', g.x, y);
    if (g.state !== 'alert') { // suspicion fills toward alert
      ctx.fillStyle = 'rgba(232,237,245,0.2)'; ctx.fillRect(g.x - 12, y + 11, 24, 3); ctx.fillStyle = PAL.amber; ctx.fillRect(g.x - 12, y + 11, 24 * g.susp, 3);
    }
    ctx.restore();
  }
}
