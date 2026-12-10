// The alarm meter: the central mechanic. Value runs 0..100 and is driven by real game events.
//   0-24 SAFE · 25-49 SUSPICIOUS · 50-74 ALERT · 75-99 CRITICAL · 100 FULL LOCKDOWN
import { PAL } from '../utils/constants.js';

export const ALARM_STATES = [
  { key: 'safe', min: 0, label: 'Safe', color: PAL.green },
  { key: 'suspicious', min: 25, label: 'Suspicious', color: PAL.amber },
  { key: 'alert', min: 50, label: 'Alert', color: '#FF7B52' },
  { key: 'critical', min: 75, label: 'Critical', color: PAL.red },
  { key: 'lockdown', min: 100, label: 'Full lockdown', color: PAL.red },
];
export const stateIndex = (v) => (v >= 100 ? 4 : v >= 75 ? 3 : v >= 50 ? 2 : v >= 25 ? 1 : 0);

export class AlarmManager {
  constructor(cfg = {}) {
    this.c = { decay: 3, hideDecay: 9, safeDecay: 14, quiet: 2, ...cfg };
    this.value = 0; this.display = 0; this.peak = 0; this.index = 0;
    this.quietT = 99; this.detections = 0; this.sources = {}; this.floor = 0; this.excess = 0; // excess: highest the meter got above the generator floor
  }
  get state() { return ALARM_STATES[this.index]; }
  /** Raise the alarm. `source` is shown in the HUD so the player knows what is feeding it. */
  add(amount, source) {
    if (amount <= 0) return;
    this.value = Math.min(100, this.value + amount); this.peak = Math.max(this.peak, this.value);
    this.quietT = 0; if (source) this.sources[source] = 0.7;
  }
  /** Slow background pressure (alarm generators, time overload): rises without resetting the quiet timer. */
  pressure(amount) { this.value = Math.min(100, this.value + amount); this.peak = Math.max(this.peak, this.value); }
  calm(amount) { this.value = Math.max(0, this.value - amount); }
  detect() { this.detections++; }
  /** Decay and state tracking. Returns { index, up } when the alarm state changes. */
  update(dt, { hidden, safe, floor = 0 }) {
    this.quietT += dt; this.floor = floor;
    for (const k in this.sources) { this.sources[k] -= dt; if (this.sources[k] <= 0) delete this.sources[k]; }
    if (this.value < 100) {
      const before = this.value;
      if (safe && this.quietT > 0.4) this.value -= this.c.safeDecay * dt;
      else if (hidden && this.quietT > 0.5) this.value -= this.c.hideDecay * dt;
      else if (this.quietT > this.c.quiet) this.value -= this.c.decay * dt;
      if (this.value < before) this.value = Math.max(Math.min(before, floor), this.value, 0);
    }
    // Live alarm generators hold the meter up: it climbs to their floor and cannot decay below it.
    if (this.value < floor) this.value = Math.min(floor, this.value + 6 * dt);
    this.peak = Math.max(this.peak, this.value); this.excess = Math.max(this.excess, this.value - floor);
    this.display += (this.value - this.display) * Math.min(1, dt * 8);
    const i = stateIndex(this.value);
    if (i !== this.index) { const up = i > this.index; this.index = i; return { index: i, up }; }
    return null;
  }
}
