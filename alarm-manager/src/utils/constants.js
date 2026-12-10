// Shared constants and small helpers for ALARM MANAGER.
export const VIEW_H = 540; // logical view height; width adapts to the screen
export const MIN_VIEW_W = 640;
export const MAX_VIEW_W = 1240;

export const PAL = {
  black: '#090D14', graphite: '#171E2B', red: '#FF3B5C', blue: '#38BDF8',
  purple: '#A78BFA', green: '#42F5A5', silver: '#E8EDF5', amber: '#FFB547',
};

export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
export const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
export const fmtTime = (s) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;
