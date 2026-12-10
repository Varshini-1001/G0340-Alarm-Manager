// Laser barriers (cycle off -> warning -> on) and floor motion sensors.
export function createLaser(c) {
  return { id: c.id, x: c.x, y: c.y ?? 290, w: c.w ?? 8, h: c.h ?? 150, on: c.on ?? 1.4, off: c.off ?? 1.6, warn: c.warn ?? 0.5,
    phase: c.phase || 0, always: !!c.always, disabled: false, state: c.always ? 'on' : 'off', inside: false };
}
/** Returns the new state name when it changes ('off' | 'warn' | 'on'), else null. */
export function updateLaser(l, clock) {
  const prev = l.state;
  if (l.disabled) l.state = 'off';
  else if (l.always) l.state = 'on';
  else {
    const cycle = l.on + l.off, ph = (clock + l.phase * cycle) % cycle;
    l.state = ph < l.off - l.warn ? 'off' : ph < l.off ? 'warn' : 'on';
  }
  return prev !== l.state ? l.state : null;
}

// Motion sensors: a strip of floor that trips when something crosses it faster than a crouch-walk.
export const SENSOR_SPEED = 95;
export function createSensor(c) { return { id: c.id, x: c.x, w: c.w, y: c.y ?? 440, disabled: false, tripped: 0, inside: false }; }
export function sensorTrips(s, p) {
  if (s.disabled || !p.onGround) return false;
  const cx = p.x + p.w / 2;
  return cx > s.x && cx < s.x + s.w && Math.abs(p.y + p.h - s.y) < 6 && Math.abs(p.vx) > SENSOR_SPEED;
}
