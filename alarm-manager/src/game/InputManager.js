// Keyboard + on-screen (touch) input exposed as named actions.
const KEYMAP = {
  KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right',
  Space: 'jump', KeyW: 'jump', ArrowUp: 'jump', KeyS: 'crouch', ArrowDown: 'crouch',
  KeyE: 'interact', ShiftLeft: 'run', ShiftRight: 'run',
};

export class InputManager {
  constructor() {
    this.held = Object.create(null);
    this.queue = Object.create(null); // edge-triggered presses, consumed with take()
    this.onPause = null;
    this._kd = (e) => {
      const tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Escape') { e.preventDefault(); if (!e.repeat && this.onPause) this.onPause(); return; }
      const a = KEYMAP[e.code];
      if (!a) return;
      if (tag === 'BUTTON' && e.code === 'Space') e.target.blur();
      e.preventDefault();
      if (!e.repeat) this.press(a);
    };
    this._ku = (e) => { const a = KEYMAP[e.code]; if (a) this.release(a); };
    this._blur = () => this.clear();
  }
  attach() { window.addEventListener('keydown', this._kd); window.addEventListener('keyup', this._ku); window.addEventListener('blur', this._blur); }
  detach() { window.removeEventListener('keydown', this._kd); window.removeEventListener('keyup', this._ku); window.removeEventListener('blur', this._blur); }
  press(a) { if (!this.held[a]) this.queue[a] = true; this.held[a] = true; }
  release(a) { this.held[a] = false; }
  setVirtual(a, down) { if (down) this.press(a); else this.release(a); }
  take(a) { if (this.queue[a]) { this.queue[a] = false; return true; } return false; }
  axis() { return (this.held.right ? 1 : 0) - (this.held.left ? 1 : 0); }
  clear() { this.held = Object.create(null); this.queue = Object.create(null); }
}
