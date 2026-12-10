// Animated security control room behind the menus. mode="shutdown" is the ending: screens die, red turns green.
import { useEffect, useRef } from 'react';
import { PAL, TAU, hash, rgba } from '../utils/constants.js';

export default function HeroCanvas({ mode = 'home' }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current, ctx = canvas.getContext('2d');
    let raf = 0, W = 0, H = 0, alive = true; const t0 = performance.now(), down = mode === 'shutdown';
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = Math.max(1, Math.round(W * dpr)); canvas.height = Math.max(1, Math.round(H * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const glow = (x, y, r, c, a) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(c, a)); g.addColorStop(1, rgba(c, 0)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); };
    function screen(x, y, w, h, t, seed) {
      const offAt = 0.6 + hash(seed + 5) * 3.2, dead = down && t > offAt;
      ctx.fillStyle = '#04060a'; ctx.beginPath(); ctx.roundRect(x - 3, y - 3, w + 6, h + 6, 5); ctx.fill();
      if (dead) {
        ctx.fillStyle = '#070a0f'; ctx.fillRect(x, y, w, h);
        if (hash(seed + 9) > 0.55 && t > offAt + 0.8) { ctx.fillStyle = rgba(PAL.green, 0.8); ctx.font = `600 ${Math.max(9, h * 0.16)}px Oxanium, system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('OFFLINE', x + w / 2, y + h / 2); }
        else if (t < offAt + 0.25) { ctx.fillStyle = rgba(PAL.silver, 0.9); ctx.fillRect(x, y + h / 2 - 1, w, 2); }
        return;
      }
      const alert = !down && hash(seed) > 0.8, col = alert ? PAL.red : hash(seed + 2) > 0.7 ? PAL.purple : PAL.blue, kind = Math.floor(hash(seed + 1) * 5);
      ctx.fillStyle = rgba(col, alert ? 0.16 + 0.08 * Math.sin(t * 6 + seed) : 0.12); ctx.fillRect(x, y, w, h);
      ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
      ctx.strokeStyle = rgba(col, 0.85); ctx.fillStyle = rgba(col, 0.75); ctx.lineWidth = 1.3;
      if (kind === 0) { ctx.beginPath(); for (let i = 0; i <= w; i += 3) { const yy = y + h / 2 + Math.sin(i * 0.16 + t * 4 + seed) * h * 0.3 * Math.sin(i * 0.04 + t + seed); if (i === 0) ctx.moveTo(x + i, yy); else ctx.lineTo(x + i, yy); } ctx.stroke(); }
      else if (kind === 1) { // corridor feed with a sweeping cone and a walking figure
        const a = Math.PI / 2 + Math.sin(t * 0.8 + seed) * 0.8;
        ctx.fillStyle = rgba(col, 0.28); ctx.beginPath(); ctx.moveTo(x + w / 2, y + 5); ctx.lineTo(x + w / 2 + Math.cos(a - 0.25) * h, y + 5 + Math.sin(a - 0.25) * h); ctx.lineTo(x + w / 2 + Math.cos(a + 0.25) * h, y + 5 + Math.sin(a + 0.25) * h); ctx.closePath(); ctx.fill();
        ctx.fillStyle = rgba(col, 0.8); ctx.fillRect(x, y + h - 6, w, 1.5);
        const fx = x + ((t * 9 + seed * 17) % (w + 20)) - 10; ctx.fillRect(fx, y + h - 18, 4, 12); ctx.beginPath(); ctx.arc(fx + 2, y + h - 21, 2.6, 0, TAU); ctx.fill();
      } else if (kind === 2) { for (let i = 0; i < 8; i++) { const bh = (0.2 + 0.7 * Math.abs(Math.sin(t * 1.2 + i * 1.3 + seed))) * (h - 10); ctx.fillRect(x + 5 + i * ((w - 10) / 8), y + h - 5 - bh, (w - 10) / 8 - 2, bh); } }
      else if (kind === 3) { // radar
        const cx = x + w / 2, cy = y + h / 2, r = Math.min(w, h) * 0.42;
        for (let i = 1; i <= 3; i++) { ctx.beginPath(); ctx.arc(cx, cy, (r * i) / 3, 0, TAU); ctx.stroke(); }
        const a = t * 1.6 + seed; ctx.fillStyle = rgba(col, 0.35); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, a - 0.5, a); ctx.closePath(); ctx.fill();
        ctx.fillStyle = PAL.silver; ctx.beginPath(); ctx.arc(cx + Math.cos(seed) * r * 0.5, cy + Math.sin(seed * 2) * r * 0.5, 1.8, 0, TAU); ctx.fill();
      } else { for (let i = 0; i < 6; i++) ctx.fillRect(x + 5, y + 6 + i * ((h - 10) / 6), (w - 10) * (0.25 + 0.75 * hash(seed + i + Math.floor(t * 1.4))), 2.2); }
      if (alert && Math.floor(t * 2) % 2) { ctx.fillStyle = PAL.red; ctx.beginPath(); ctx.arc(x + w - 9, y + 9, 3.5, 0, TAU); ctx.fill(); }
      ctx.fillStyle = 'rgba(232,237,245,0.07)'; ctx.fillRect(x, y + ((t * 34 + seed * 11) % h), w, 2);
      ctx.restore();
    }
    const draw = (now) => {
      if (!alive) return;
      raf = requestAnimationFrame(draw);
      if (document.hidden || !W) return;
      const t = (now - t0) / 1000, k = down ? Math.min(1, t / 4) : 0;
      const bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#06090f'); bg.addColorStop(0.7, PAL.graphite); bg.addColorStop(1, '#0a0e16');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      // monitor wall
      const cols = Math.max(4, Math.round(W / 170)), rows = 4, gap = 14, x0 = W * (W > 760 ? 0.42 : 0.04), wallW = W - x0 - W * 0.03;
      const sw = (wallW - gap * (cols - 1)) / cols, sh = Math.min(sw * 0.62, (H * 0.6 - gap * (rows - 1)) / rows), y0 = H * 0.09;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) screen(x0 + c * (sw + gap), y0 + r * (sh + gap), sw, sh, t, r * 17 + c * 5 + 3);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      glow(x0 + wallW / 2, y0 + (rows * (sh + gap)) / 2, Math.max(W, H) * 0.55, down ? PAL.green : PAL.blue, 0.1);
      // rotating warning lights
      for (let i = 0; i < 2; i++) {
        const lx = W * (0.22 + i * 0.62), ly = H * 0.035, a = t * 2.2 + i * 2, c = Math.cos(a), len = (Math.abs(c) * 0.5 + 0.08) * W, dir = Math.sign(c) || 1;
        const col = down && k > 0.5 ? PAL.green : PAL.red, al = (1 - k * 0.5) * 0.3;
        const g = ctx.createLinearGradient(lx, 0, lx + dir * len, 0); g.addColorStop(0, rgba(col, al)); g.addColorStop(1, rgba(col, 0));
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + dir * len, ly - H * 0.04); ctx.lineTo(lx + dir * len, ly + H * 0.34); ctx.closePath(); ctx.fill();
        glow(lx, ly, H * 0.12, col, 0.5 * (1 - k * 0.4));
      }
      ctx.restore();
      // console desk
      const dy = H * 0.76;
      ctx.fillStyle = '#05070b'; ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, dy + H * 0.05); ctx.lineTo(W * 0.1, dy); ctx.lineTo(W * 0.9, dy); ctx.lineTo(W, dy + H * 0.05); ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
      ctx.fillStyle = rgba(down ? PAL.green : PAL.blue, 0.8); ctx.fillRect(W * 0.1, dy, W * 0.8, 2);
      const rg = ctx.createLinearGradient(0, dy, 0, dy + H * 0.14); rg.addColorStop(0, rgba(down ? PAL.green : PAL.blue, 0.16)); rg.addColorStop(1, rgba(PAL.blue, 0));
      ctx.fillStyle = rg; ctx.fillRect(W * 0.1, dy + 2, W * 0.8, H * 0.14);
      for (let i = 0; i < 46; i++) { // console keys
        const kx = W * 0.13 + (i % 23) * (W * 0.74 / 23), ky = dy + H * 0.045 + Math.floor(i / 23) * H * 0.04;
        const on = hash(i + Math.floor(t * 2 + hash(i) * 4)) > 0.6;
        ctx.fillStyle = on ? rgba([PAL.blue, PAL.red, PAL.amber, PAL.green][i % 4], down ? 0.25 : 0.8) : 'rgba(232,237,245,0.06)';
        ctx.fillRect(kx, ky, W * 0.02, H * 0.012);
      }
      // operator chair silhouette
      const ox = W * (W > 760 ? 0.7 : 0.5);
      ctx.fillStyle = '#04060a'; ctx.beginPath(); ctx.roundRect(ox - H * 0.07, dy - H * 0.13, H * 0.14, H * 0.2, H * 0.03); ctx.fill();
      ctx.beginPath(); ctx.arc(ox, dy - H * 0.16, H * 0.035, 0, TAU); ctx.fill();
      // particles
      for (let i = 0; i < 40; i++) {
        const life = (t * (0.02 + hash(i) * 0.04) + hash(i + 9)) % 1;
        ctx.fillStyle = rgba(i % 4 === 0 ? PAL.red : PAL.blue, Math.sin(life * Math.PI) * 0.5);
        ctx.fillRect(hash(i + 2) * W + Math.sin(t * 0.5 + i) * 18, H - life * H, 1.6, 1.6);
      }
      if (down) { ctx.fillStyle = `rgba(4,6,10,${0.35 * k})`; ctx.fillRect(0, 0, W, H); }
      const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, Math.max(W, H) * 0.8);
      vg.addColorStop(0, 'rgba(4,6,10,0)'); vg.addColorStop(1, 'rgba(4,6,10,0.75)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(canvas);
    raf = requestAnimationFrame(draw);
    return () => { alive = false; cancelAnimationFrame(raf); ro.disconnect(); };
  }, [mode]);
  return <canvas ref={ref} className="hero-canvas" aria-hidden="true" />;
}
