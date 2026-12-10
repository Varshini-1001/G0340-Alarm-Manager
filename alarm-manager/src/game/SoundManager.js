// Sound manager: every sound in ALARM MANAGER is synthesised with the Web Audio API (no audio files).
// Routing: [music layers] -> musicBus \
//                                      master -> compressor -> speakers
//          [sound effects] -> sfxBus  /
// Nothing plays until the first click, tap or key press (browser autoplay rules).

const semi = (root, n) => root * Math.pow(2, n / 12);

// Ambient music scenes. `chords` are semitone offsets from `root`; `beds` are filtered noise layers.
const SCENES = {
  home: { root: 110, wave: 'sawtooth', cut: 380, pad: 0.075, chordDur: 10, chords: [[0, 7, 12, 15], [-4, 3, 8, 12], [-2, 5, 10, 14], [-5, 2, 7, 10]],
    bells: { scale: [0, 3, 7, 10, 12, 15], oct: 4, rate: 0.2, gain: 0.03 }, delay: [0.46, 0.5],
    beds: [{ type: 'lowpass', f: 150, q: 0.8, gain: 0.16, lfo: 0.05, depth: 0.06 }, { type: 'bandpass', f: 2400, q: 6, gain: 0.006, lfo: 0.11, depth: 0.005, sweep: 900 }] },
  l1: { root: 130.81, wave: 'triangle', cut: 520, pad: 0.07, chordDur: 10, chords: [[0, 7, 12, 14], [-2, 5, 10, 12], [-4, 3, 8, 15], [-5, 2, 7, 12]],
    bells: { scale: [0, 2, 7, 9, 12, 14], oct: 4, rate: 0.16, gain: 0.03 }, delay: [0.5, 0.45],
    beds: [{ type: 'lowpass', f: 170, q: 0.7, gain: 0.13, lfo: 0.07, depth: 0.05 }] },
  l2: { root: 110, wave: 'sawtooth', cut: 440, pad: 0.06, chordDur: 8, chords: [[0, 7, 12, 15], [-2, 5, 10, 14], [-4, 3, 8, 12], [-2, 5, 10, 13]],
    bells: { scale: [0, 3, 5, 7, 10, 12], oct: 4, rate: 0.1, gain: 0.025 }, delay: [0.3409, 0.36], beat: 88,
    beds: [{ type: 'lowpass', f: 160, q: 0.7, gain: 0.11, lfo: 0.08, depth: 0.04 }] },
  l3: { root: 123.47, wave: 'sine', cut: 700, pad: 0.085, chordDur: 9, chords: [[0, 6, 10, 15], [1, 7, 11, 16], [-2, 4, 8, 13], [3, 9, 13, 18]],
    bells: { scale: [0, 1, 6, 7, 12, 13, 18], oct: 4, rate: 0.55, gain: 0.028 }, delay: [0.375, 0.58], bubbles: 0.9,
    beds: [{ type: 'bandpass', f: 1800, q: 4, gain: 0.012, lfo: 0.13, depth: 0.01, sweep: 700 }, { type: 'lowpass', f: 140, q: 0.8, gain: 0.12, lfo: 0.06, depth: 0.05 }] },
  l4: { root: 98, wave: 'sawtooth', cut: 400, pad: 0.07, chordDur: 6, chords: [[0, 7, 12, 15], [1, 8, 13, 16], [-2, 5, 10, 13], [0, 6, 12, 15]],
    bells: { scale: [0, 1, 7, 8, 12], oct: 4, rate: 0.08, gain: 0.025 }, delay: [0.2885, 0.35], beat: 104,
    beds: [{ type: 'lowpass', f: 130, q: 0.9, gain: 0.16, lfo: 0.09, depth: 0.07 }] },
  l5: { root: 110, wave: 'sawtooth', cut: 520, pad: 0.07, chordDur: 5, chords: [[0, 7, 12, 15], [-4, 3, 8, 12], [-7, 0, 5, 8], [-2, 5, 10, 14]],
    bells: { scale: [0, 3, 7, 10, 12, 15], oct: 4, rate: 0.1, gain: 0.03 }, delay: [0.2542, 0.4], beat: 118, drive: true,
    beds: [{ type: 'lowpass', f: 150, q: 0.9, gain: 0.14, lfo: 0.1, depth: 0.06 }] },
};

const THROTTLE = { step: 0.12, guardStep: 0.16, hover: 0.06, hack: 0.11, camMove: 0.4, laserWarn: 0.25, laserOn: 0.2, camDetect: 0.5 };
const GAME_SFX = new Set(['step', 'crouch', 'hide', 'camMove', 'camDetect', 'laserOn', 'laserWarn', 'guardStep', 'terminal', 'hack', 'card', 'door', 'alarmWarn', 'alarmUp', 'zap', 'guardAlert']);

export class SoundManager {
  constructor(settings) {
    this.ctx = null; this.vol = { master: 0.8, music: 0.6, sfx: 0.8, muted: false, ...settings };
    this.scene = null; this.pending = null; this.layers = null; this.timer = null; this.last = {};
    this.intensity = 0; this.paused = false; this.noiseBuf = null;
  }

  /** Call from a user gesture. Creates/resumes the AudioContext and starts any queued scene. */
  unlock() {
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
        const c = this.ctx;
        this.master = c.createGain();
        this.comp = c.createDynamicsCompressor();
        this.comp.threshold.value = -16; this.comp.ratio.value = 4;
        this.master.connect(this.comp); this.comp.connect(c.destination);
        this.musicBus = c.createGain(); this.sfxBus = c.createGain();
        this.musicBus.connect(this.master); this.sfxBus.connect(this.master);
        const len = c.sampleRate * 2; this.noiseBuf = c.createBuffer(1, len, c.sampleRate);
        const d = this.noiseBuf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        this.applyVolumes();
      }
      if (this.ctx.state === 'suspended') this.ctx.resume();
      if (this.pending) { const s = this.pending; this.pending = null; this.setScene(s); }
    } catch { /* audio unavailable: the game stays fully playable without it */ }
  }

  setVolumes(v) { Object.assign(this.vol, v); this.applyVolumes(); }
  applyVolumes() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(this.vol.muted ? 0 : this.vol.master, t, 0.03);
    this.musicBus.gain.setTargetAtTime(this.vol.music * (this.paused ? 0.35 : 1), t, 0.08);
    this.sfxBus.gain.setTargetAtTime(this.vol.sfx, t, 0.03);
  }
  /** Game pause: duck the music and hold back gameplay sound effects. */
  setPaused(p) { this.paused = p; this.applyVolumes(); }
  setIntensity(v) { this.intensity = Math.max(0, Math.min(1, v)); }
  suspend() { if (this.ctx && this.ctx.state === 'running') this.ctx.suspend(); }
  resume() { if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); }

  // ───────────── music ─────────────
  setScene(name) {
    if (name === this.scene && this.layers) return;
    if (!this.ctx) { this.pending = name; return; }
    this.stopScene();
    this.scene = name;
    const cfg = SCENES[name]; if (!cfg) return;
    const c = this.ctx, now = c.currentTime;
    const out = c.createGain(); out.gain.setValueAtTime(0, now); out.gain.linearRampToValueAtTime(1, now + 2.5); out.connect(this.musicBus);
    const nodes = [];
    // echo for bells / arps
    const delay = c.createDelay(1.5), fb = c.createGain(), wet = c.createGain();
    delay.delayTime.value = cfg.delay[0]; fb.gain.value = cfg.delay[1]; wet.gain.value = 0.6;
    delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(out);
    // pad voices
    const filt = c.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = cfg.cut; filt.Q.value = 0.7;
    const padGain = c.createGain(); padGain.gain.value = cfg.pad; filt.connect(padGain); padGain.connect(out);
    const voices = cfg.chords[0].map((n, i) => [-5, 6].map((det) => {
      const o = c.createOscillator(); o.type = cfg.wave; o.frequency.value = semi(cfg.root, n); o.detune.value = det + i * 2;
      const g = c.createGain(); g.gain.value = 0.5; o.connect(g); g.connect(filt); o.start(); nodes.push(o); return o;
    }));
    // slow filter breathing
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 0.06; lg.gain.value = cfg.cut * 0.3;
    lfo.connect(lg); lg.connect(filt.frequency); lfo.start(); nodes.push(lfo);
    // noise beds (ocean, underwater rumble, wind, rain)
    for (const b of cfg.beds) {
      const src = c.createBufferSource(); src.buffer = this.noiseBuf; src.loop = true;
      const f = c.createBiquadFilter(); f.type = b.type; f.frequency.value = b.f; f.Q.value = b.q;
      const g = c.createGain(); g.gain.value = b.gain;
      src.connect(f); f.connect(g); g.connect(out); src.start(0, Math.random()); nodes.push(src);
      if (b.lfo) {
        const l = c.createOscillator(), a = c.createGain(); l.frequency.value = b.lfo; a.gain.value = b.depth;
        l.connect(a); a.connect(g.gain); l.start(); nodes.push(l);
        if (b.sweep) { const a2 = c.createGain(); a2.gain.value = b.sweep; l.connect(a2); a2.connect(f.frequency); }
      }
    }
    this.layers = { cfg, out, nodes, voices, filt, delay, chord: 0, nextChord: now + cfg.chordDur, nextBeat: now + 0.5, step: 0 };
    this.timer = setInterval(() => this.tick(), 220);
  }

  stopScene() {
    if (this.timer) { clearInterval(this.timer); this.timer = null; }
    const L = this.layers; this.layers = null; this.scene = null;
    if (!L || !this.ctx) return;
    const now = this.ctx.currentTime;
    L.out.gain.cancelScheduledValues(now); L.out.gain.setTargetAtTime(0, now, 0.4);
    setTimeout(() => { L.nodes.forEach((n) => { try { n.stop(); } catch { /* already stopped */ } }); try { L.out.disconnect(); } catch { /* gone */ } }, 1800);
  }

  tick() {
    const L = this.layers, c = this.ctx; if (!L || !c || c.state !== 'running') return;
    const cfg = L.cfg, now = c.currentTime;
    if (now >= L.nextChord) {
      L.chord = (L.chord + 1) % cfg.chords.length; L.nextChord = now + cfg.chordDur;
      cfg.chords[L.chord].forEach((n, i) => L.voices[i].forEach((o) => o.frequency.setTargetAtTime(semi(cfg.root, n), now, 0.9)));
    }
    if (this.paused) return;
    if (Math.random() < cfg.bells.rate * 0.22 * (1 + this.intensity)) {
      const s = cfg.bells.scale, n = s[Math.floor(Math.random() * s.length)];
      this.note(semi(cfg.root * cfg.bells.oct, n), cfg.bells.gain, 1.6, 'sine', L);
    }
    if (cfg.bubbles && Math.random() < cfg.bubbles * 0.22) this.voice({ type: 'square', f: 900 + Math.floor(Math.random() * 6) * 220, dur: 0.05, vol: 0.012, bus: L.out }); // data chatter
    if (cfg.beat) { // rhythm that tightens as the alarm (intensity) climbs
      const spb = 60 / cfg.beat / 2, k = this.intensity;
      while (L.nextBeat < now + 0.35) {
        const ch = cfg.chords[L.chord], s = L.step % 8;
        if (s === 0 || s === 4 || (k > 0.5 && s === 6)) this.voice({ f: 78, f2: 40, dur: 0.2, vol: 0.16 + 0.1 * k, at: L.nextBeat, bus: L.out });
        if (s % 2 === 1 && k > 0.25) this.noise({ dur: 0.04, vol: 0.02 + 0.03 * k, type: 'highpass', f: 6000, at: L.nextBeat, bus: L.out });
        if (s % 2 === 0 || cfg.drive || k > 0.5) this.note(semi(cfg.root, ch[(L.step * 3) % ch.length] - (s < 4 ? 12 : 0)), 0.035 + 0.03 * k, 0.16, 'square', L, L.nextBeat);
        L.step++; L.nextBeat += spb;
      }
    }
    L.filt.frequency.setTargetAtTime(cfg.cut * (1 + this.intensity * 2.4), now, 0.5);
  }
  note(f, vol, dur, type, L, at) {
    const c = this.ctx, t = at ?? c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(L.out); g.connect(L.delay); o.start(t); o.stop(t + dur + 0.05);
  }

  // ───────────── sound effects ─────────────
  voice({ type = 'sine', f = 440, f2, dur = 0.15, vol = 0.2, attack = 0.005, at = 0, delay = 0, bus }) {
    const c = this.ctx; if (!c) return;
    const t = (at || c.currentTime) + delay, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(1, f2), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(bus || this.sfxBus); o.start(t); o.stop(t + dur + 0.05);
  }
  noise({ dur = 0.2, vol = 0.2, type = 'bandpass', f = 1000, f2, q = 1, attack = 0.005, delay = 0, at = 0, bus }) {
    const c = this.ctx; if (!c) return;
    const t = (at || c.currentTime) + delay, s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noiseBuf; s.loop = true; fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f, t);
    if (f2) fl.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl); fl.connect(g); g.connect(bus || this.sfxBus); s.start(t, Math.random()); s.stop(t + dur + 0.05);
  }

  /** Play a named sound effect at relative volume `k`. Rapid repeats are throttled so audio never piles up. */
  sfx(name, k = 1) {
    const c = this.ctx; if (!c || c.state !== 'running' || this.vol.muted || k <= 0.02) return;
    if (this.paused && GAME_SFX.has(name)) return;
    const now = c.currentTime, gap = THROTTLE[name] ?? 0.08;
    if (now - (this.last[name] || -1) < gap) return;
    this.last[name] = now;
    const v = (o) => this.voice({ ...o, vol: (o.vol ?? 0.2) * k }), n = (o) => this.noise({ ...o, vol: (o.vol ?? 0.2) * k });
    switch (name) {
      case 'hover': v({ type: 'square', f: 1400, dur: 0.03, vol: 0.02 }); break;
      case 'click': v({ type: 'square', f: 520, f2: 880, dur: 0.07, vol: 0.07 }); n({ dur: 0.03, vol: 0.08, type: 'highpass', f: 4000 }); break;
      case 'step': n({ dur: 0.04, vol: 0.05, type: 'bandpass', f: 900 + Math.random() * 300, q: 2 }); break;
      case 'runStep': n({ dur: 0.06, vol: 0.12, type: 'bandpass', f: 600 + Math.random() * 200, q: 1.5 }); v({ f: 120, f2: 70, dur: 0.05, vol: 0.06 }); break;
      case 'crouch': n({ dur: 0.12, vol: 0.06, type: 'bandpass', f: 500, f2: 250, q: 1 }); break;
      case 'hide': n({ dur: 0.22, vol: 0.09, type: 'lowpass', f: 900, f2: 200 }); v({ f: 220, f2: 110, dur: 0.2, vol: 0.05 }); break;
      case 'camMove': v({ type: 'sawtooth', f: 180, f2: 240, dur: 0.22, vol: 0.025 }); break;
      case 'camDetect': v({ type: 'square', f: 1320, dur: 0.07, vol: 0.09 }); v({ type: 'square', f: 1760, dur: 0.1, vol: 0.09, delay: 0.09 }); break;
      case 'laserWarn': v({ type: 'square', f: 2200, dur: 0.04, vol: 0.03 }); v({ type: 'square', f: 2200, dur: 0.04, vol: 0.03, delay: 0.12 }); break;
      case 'laserOn': v({ type: 'sawtooth', f: 90, f2: 180, dur: 0.18, vol: 0.06 }); n({ dur: 0.12, vol: 0.05, type: 'highpass', f: 5000 }); break;
      case 'zap': n({ dur: 0.25, vol: 0.28, type: 'bandpass', f: 3200, f2: 600, q: 2 }); v({ type: 'sawtooth', f: 440, f2: 60, dur: 0.25, vol: 0.14 }); break;
      case 'guardStep': n({ dur: 0.07, vol: 0.11, type: 'lowpass', f: 320 }); break;
      case 'guardAlert': v({ type: 'sawtooth', f: 392, f2: 784, dur: 0.16, vol: 0.13 }); v({ type: 'sawtooth', f: 784, dur: 0.2, vol: 0.12, delay: 0.16 }); break;
      case 'guardHuh': v({ type: 'triangle', f: 330, f2: 440, dur: 0.18, vol: 0.09 }); break;
      case 'terminal': v({ type: 'square', f: 660, dur: 0.05, vol: 0.06 }); v({ type: 'square', f: 990, dur: 0.07, vol: 0.06, delay: 0.06 }); break;
      case 'hack': v({ type: 'square', f: 700 + Math.floor(Math.random() * 8) * 110, dur: 0.035, vol: 0.035 }); break;
      case 'hackFail': v({ type: 'sawtooth', f: 240, f2: 110, dur: 0.28, vol: 0.12 }); break;
      case 'card': v({ type: 'triangle', f: 988, dur: 0.09, vol: 0.11 }); v({ type: 'triangle', f: 1480, dur: 0.2, vol: 0.11, delay: 0.07 }); break;
      case 'door': n({ dur: 0.5, vol: 0.14, type: 'lowpass', f: 500, f2: 1400, attack: 0.05 }); v({ type: 'sawtooth', f: 70, f2: 110, dur: 0.5, vol: 0.09 }); v({ f: 880, dur: 0.12, vol: 0.07, delay: 0.45 }); break;
      case 'locked': v({ type: 'square', f: 160, dur: 0.09, vol: 0.09 }); v({ type: 'square', f: 130, dur: 0.14, vol: 0.09, delay: 0.11 }); break;
      case 'alarmWarn': v({ type: 'square', f: 740, dur: 0.14, vol: 0.09 }); v({ type: 'square', f: 740, dur: 0.14, vol: 0.09, delay: 0.22 }); break;
      case 'alarmUp': [660, 830, 990].forEach((f, i) => v({ type: 'sawtooth', f, dur: 0.16, vol: 0.1, delay: i * 0.13 })); break;
      case 'alarmDown': v({ f: 660, f2: 440, dur: 0.3, vol: 0.07 }); break;
      case 'siren': for (let i = 0; i < 4; i++) { v({ type: 'sawtooth', f: 520, f2: 980, dur: 0.38, vol: 0.16, delay: i * 0.76 }); v({ type: 'sawtooth', f: 980, f2: 520, dur: 0.38, vol: 0.16, delay: i * 0.76 + 0.38 }); } break;
      case 'caught': v({ type: 'sawtooth', f: 300, f2: 90, dur: 0.5, vol: 0.16 }); n({ dur: 0.2, vol: 0.2, type: 'lowpass', f: 800 }); break;
      case 'objective': [587, 784, 1175].forEach((f, i) => v({ type: 'triangle', f, dur: 0.24, vol: 0.12, delay: i * 0.09 })); break;
      case 'jam': n({ dur: 0.7, vol: 0.16, type: 'bandpass', f: 3000, f2: 200, q: 3 }); v({ f: 880, f2: 220, dur: 0.7, vol: 0.08 }); break;
      case 'checkpoint': v({ type: 'triangle', f: 523, dur: 0.14, vol: 0.08 }); v({ type: 'triangle', f: 784, dur: 0.2, vol: 0.08, delay: 0.1 }); break;
      case 'shutdown': v({ type: 'sawtooth', f: 440, f2: 40, dur: 2.2, vol: 0.14 }); n({ dur: 2, vol: 0.1, type: 'lowpass', f: 2000, f2: 80 }); break;
      case 'victory': [523, 659, 784, 1047].forEach((f, i) => v({ type: 'triangle', f, dur: 0.4, vol: 0.12, delay: i * 0.13 })); v({ f: 262, dur: 1.2, vol: 0.09, delay: 0.4 }); break;
      case 'finalVictory': [392, 523, 659, 784, 1047, 1319].forEach((f, i) => { v({ type: 'triangle', f, dur: 0.6, vol: 0.12, delay: i * 0.15 }); v({ type: 'square', f: f / 2, dur: 0.3, vol: 0.03, delay: i * 0.15 }); }); [523, 659, 784].forEach((f) => v({ f, dur: 2.4, vol: 0.06, delay: 1, attack: 0.3 })); break;
      case 'gameOver': [330, 277, 220, 165].forEach((f, i) => v({ type: 'sawtooth', f, dur: 0.45, vol: 0.1, delay: i * 0.24 })); break;
      default: break;
    }
  }

  destroy() { this.stopScene(); if (this.ctx) { try { this.ctx.close(); } catch { /* closed */ } this.ctx = null; } }
}

// The 20 effects named in the brief, for the README and tests.
export const SFX_LIST = ['hover', 'click', 'step', 'crouch', 'hide', 'camMove', 'camDetect', 'laserOn', 'laserWarn', 'guardStep',
  'terminal', 'hack', 'card', 'door', 'alarmWarn', 'alarmUp', 'siren', 'objective', 'victory', 'gameOver'];
