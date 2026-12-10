// Lightweight particle system: dots, sparks, shards and expanding rings.
import { TAU } from '../utils/constants.js';

export class Particles {
  constructor() { this.list = []; this.enabled = true; this.mult = 1; }
  emit(o) {
    if (!this.enabled && !o.force) return;
    if (this.list.length > 700) return;
    const life = o.life || 1;
    this.list.push({ x: 0, y: 0, vx: 0, vy: 0, g: 0, size: 2, color: '#fff', type: 'dot', drag: 0, ...o, life, max: life });
  }
  burst(x, y, n, o = {}) {
    n = Math.max(1, Math.round(n * this.mult));
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, s = (o.speed || 120) * (0.3 + Math.random() * 0.7);
      this.emit({ ...o, x: x + (Math.random() - 0.5) * (o.spread || 0), y: y + (Math.random() - 0.5) * (o.spread || 0),
        vx: Math.cos(a) * s, vy: Math.sin(a) * s - (o.up || 0), life: (o.life || 0.6) * (0.6 + Math.random() * 0.6),
        size: (o.size || 2.5) * (0.6 + Math.random() * 0.8) });
    }
  }
  ring(x, y, color, r = 150, life = 0.5, width = 3) {
    this.list.push({ type: 'ring', x, y, vx: 0, vy: 0, g: 0, drag: 0, r1: r, life, max: life, color, size: width });
  }
  update(dt) {
    const l = this.list;
    for (let i = l.length - 1; i >= 0; i--) {
      const p = l[i];
      p.life -= dt;
      if (p.life <= 0) { l[i] = l[l.length - 1]; l.pop(); continue; }
      p.vy += p.g * dt;
      if (p.drag) { const d = 1 - Math.min(1, p.drag * dt); p.vx *= d; p.vy *= d; }
      p.x += p.vx * dt; p.y += p.vy * dt;
    }
  }
  draw(ctx) {
    ctx.save();
    for (const p of this.list) {
      const k = p.life / p.max;
      ctx.globalAlpha = Math.min(1, k * 1.6) * (p.alpha ?? 1);
      if (p.type === 'ring') {
        ctx.strokeStyle = p.color; ctx.lineWidth = p.size * k + 0.5;
        ctx.beginPath(); ctx.arc(p.x, p.y, 8 + (p.r1 - 8) * (1 - k * k), 0, TAU); ctx.stroke();
      } else if (p.type === 'spark') {
        ctx.strokeStyle = p.color; ctx.lineWidth = p.size * 0.7; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.04, p.y - p.vy * 0.04); ctx.stroke();
      } else if (p.type === 'shard') {
        ctx.fillStyle = p.color; const s = p.size * (0.5 + k * 0.5);
        ctx.beginPath(); ctx.moveTo(p.x, p.y - s * 1.5); ctx.lineTo(p.x + s, p.y); ctx.lineTo(p.x, p.y + s * 1.5); ctx.lineTo(p.x - s, p.y); ctx.closePath(); ctx.fill();
      } else {
        ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (0.4 + k * 0.6), 0, TAU); ctx.fill();
      }
    }
    ctx.restore();
  }
}
