// ALARM MANAGER game engine.
// One engine runs all five levels from the data in levels/. The simulation uses a fixed 120 Hz step driven by
// requestAnimationFrame, so stealth timing is identical at any frame rate.
import { VIEW_H, MIN_VIEW_W, MAX_VIEW_W, PAL, clamp, rgba } from '../utils/constants.js';
import { PHYS, PLAYER } from './Physics.js';
import { overlap, conePolygon } from './Collision.js';
import { InputManager } from './InputManager.js';
import { createPlayer, stepPlayer } from './Player.js';
import { AlarmManager, stateIndex } from './AlarmManager.js';
import { createCamera, updateCamera } from './SurveillanceCamera.js';
import { createLaser, updateLaser, createSensor, sensorTrips } from './LaserSystem.js';
import { createGuard, updateGuard, hearNoise, resetGuard, guardRange, guardEye, GUARD } from './SecurityGuard.js';
import { ObjectiveManager, KIND } from './ObjectiveManager.js';
import { Particles } from './Particles.js';
import { getLevel } from './levels/index.js';
import { drawBackground, drawAlarmOverlay } from './render/Backgrounds.js';
import { drawSolid, drawDoor, drawExit, drawTerminal, drawLaser, drawSensor, drawCone, drawCamera, drawLocker, drawLockerFront,
  drawSafe, drawCard, drawCheckpoint, drawSign, drawPrompt } from './render/World.js';
import { drawOperative, drawGuard } from './render/Characters.js';

const QUALITY = { low: 0, medium: 1, high: 2 };
const NO_AUDIO = { sfx() {}, setIntensity() {}, setPaused() {}, setScene() {} };
const REASONS = {
  lockdown: 'The alarm reached 100%. The facility is in full lockdown.',
  captured: 'Security guards captured you and you are out of lives.',
};

export class GameEngine {
  constructor(canvas, { levelId = 1, settings = {}, audio, onEvent, touch = false } = {}) {
    this.canvas = canvas; this.ctx = canvas ? canvas.getContext('2d') : null;
    this.audio = audio || NO_AUDIO; this.emit = onEvent || (() => {}); this.touch = touch;
    this.input = new InputManager(); this.particles = new Particles();
    this.q = 2; this.shakeOn = true; this.vw = 960; this.vh = VIEW_H; this.scale = 1;
    this.raf = 0; this.running = false; this.paused = false; this.acc = 0; this.last = 0; this.hudT = 0;
    this.ghost = false; // test hook: when true nothing can detect the player
    this.applySettings(settings);
    this.frame = this.frame.bind(this);
    this.load(levelId);
  }

  applySettings(s) {
    if (s.quality) this.q = QUALITY[s.quality] ?? 2;
    if (s.particles !== undefined) this.particles.enabled = s.particles;
    if (s.shake !== undefined) this.shakeOn = s.shake;
    this.particles.mult = [0.5, 0.8, 1][this.q];
    if (this.canvas) this.resize();
  }

  // ───────────── level setup ─────────────
  load(levelId) {
    const lv = (this.lv = getLevel(levelId));
    this.solids = lv.solids;
    this.doors = lv.doors.map((d) => ({ ...d, x: d.x - d.w / 2, open: 0, locked: true }));
    this.cameras = lv.cameras.map(createCamera);
    this.lasers = lv.lasers.map(createLaser);
    this.sensors = lv.sensors.map(createSensor);
    this.guards = lv.guards.map(createGuard);
    this.objectives = new ObjectiveManager(lv.terminals);
    this.cards = lv.cards.map((c) => ({ ...c, got: false }));
    this.hides = lv.hides; this.safes = lv.safes;
    this.checkpoints = lv.checkpoints.map((c) => ({ ...c, active: false }));
    this.exit = { ...lv.exit, open: false, anim: 0 };
    this.alarm = new AlarmManager(lv.alarm);
    this.player = createPlayer(lv.spawn.x, lv.spawn.y);
    this.respawnAt = { ...lv.spawn };
    this.stats = { time: 0, cards: 0, livesLost: 0 };
    this.state = 'play'; this.t = 0; this.titleT = 2.8; this.timer = 0; this.shake = 0; this.shutdown = false;
    this.inSafe = false; this.hideZone = null; this.prompt = null; this.noiseT = 0; this.overloadTold = false;
    this.cols = []; this.blockers = []; this.cam = { x: 0 }; this.particles.list.length = 0; this.input.clear();
    this.buildColliders(); this.snapCamera();
    this.audio.setIntensity(0);
    this.emit('hud', this.hud());
  }
  restart() { this.load(this.lv.id); this.paused = false; this.audio.setPaused(false); }

  // ───────────── loop control ─────────────
  start() {
    if (this.running) return; // never run two loops
    this.running = true; this.last = performance.now(); this.input.attach();
    this.raf = requestAnimationFrame(this.frame);
  }
  destroy() { this.running = false; cancelAnimationFrame(this.raf); this.input.detach(); }
  setPaused(p) {
    if (this.state === 'over' || this.state === 'done') p = false;
    this.paused = p; this.input.clear(); this.audio.setPaused(p); this.last = performance.now();
  }
  frame(now) {
    if (!this.running) return;
    this.raf = requestAnimationFrame(this.frame);
    const dt = Math.min(0.1, (now - this.last) / 1000); this.last = now;
    if (!this.paused) {
      this.acc += dt; let n = 0;
      while (this.acc >= PHYS.step && n < 14) { this.update(PHYS.step); this.acc -= PHYS.step; n++; }
      if (n === 14) this.acc = 0;
    }
    this.render();
    this.hudT -= dt;
    if (this.hudT <= 0) { this.hudT = 0.08; this.emit('hud', this.hud()); }
  }
  resize() {
    const el = this.canvas && this.canvas.parentElement; if (!el) return;
    const cw = el.clientWidth, ch = el.clientHeight; if (!cw || !ch) return;
    this.vw = clamp(Math.round(VIEW_H * (cw / ch)), MIN_VIEW_W, MAX_VIEW_W);
    const s = Math.min(cw / this.vw, ch / VIEW_H), cssW = Math.floor(this.vw * s), cssH = Math.floor(VIEW_H * s);
    const dpr = Math.min(window.devicePixelRatio || 1, [1, 1.5, 2][this.q]);
    this.canvas.style.width = cssW + 'px'; this.canvas.style.height = cssH + 'px';
    this.canvas.width = Math.round(cssW * dpr); this.canvas.height = Math.round(cssH * dpr);
    this.scale = s * dpr;
    if (this.cam) this.snapCamera();
  }

  // ───────────── simulation ─────────────
  buildColliders() {
    const cols = this.cols, bl = this.blockers; cols.length = 0; bl.length = 0;
    for (const s of this.solids) { cols.push(s); if (!s.oneWay) bl.push(s); }
    for (const d of this.doors) {
      if (d.open >= 0.98) continue;
      d.rect = d.rect || {}; d.rect.x = d.x; d.rect.y = d.y - d.h; d.rect.w = d.w; d.rect.h = d.h * (1 - d.open);
      cols.push(d.rect); bl.push(d.rect);
    }
  }

  update(dt) {
    this.t += dt;
    this.particles.update(dt);
    this.shake = Math.max(0, this.shake - dt * 3);
    this.exit.anim += ((this.exit.open ? 1 : 0) - this.exit.anim) * Math.min(1, dt * 3);
    const p = this.player;
    if (this.state === 'over' || this.state === 'done') return;
    if (this.state === 'won') {
      this.timer += dt; p.victory += dt; p.locked = true; stepPlayer(p, this.input, this.cols, dt, this.lv.world.w);
      if (this.timer > 2.2) { this.state = 'done'; this.emit('complete', this.results()); }
      return;
    }
    if (this.state === 'lockdown' || this.state === 'caught') {
      this.timer -= dt; p.dead += dt; p.locked = true; stepPlayer(p, this.input, this.cols, dt, this.lv.world.w);
      if (this.timer <= 0) {
        if (this.state === 'lockdown') this.fail('lockdown');
        else if (p.lives <= 0) this.fail('captured');
        else this.respawn();
      }
      return;
    }

    this.stats.time += dt; this.titleT = Math.max(0, this.titleT - dt);
    const A = this.alarm, rates = { camera: 20, guard: 24, ...this.lv.alarm };

    // doors
    const pcx0 = p.x + p.w / 2;
    for (const d of this.doors) {
      if (d.locked && d.needs === 'card' && this.stats.cards > 0 && Math.abs(pcx0 - (d.x + d.w / 2)) < 66) {
        d.locked = false; this.stats.cards--; this.audio.sfx('door'); this.emit('toast', 'Access card accepted. Door open');
      }
      if (!d.locked && d.open < 1) d.open = Math.min(1, d.open + dt * 1.5);
    }
    this.buildColliders();

    // interaction: hold E on the nearest device
    const feet0 = p.y + p.h;
    const near = p.hidden ? null : this.objectives.nearest(pcx0, feet0);
    let target = null;
    if (near) {
      const missing = this.objectives.missing(near);
      if (missing.length) { if (this.input.take('interact')) { this.audio.sfx('locked'); this.emit('toast', `Locked. ${missing.length} system${missing.length > 1 ? 's' : ''} still online`); } }
      else if (this.input.held.interact && p.onGround) target = near;
    } else this.input.take('interact');
    p.hacking = !!target; p.locked = !!target; if (target) { p.vx = 0; p.facing = Math.sign(target.x - pcx0) || p.facing; this.audio.sfx('hack'); }
    for (const ev of this.objectives.update(dt, target)) {
      if (ev.type === 'start') { this.audio.sfx('terminal'); p.interactAnim = 0.2; }
      else if (ev.type === 'fail') { if (!this.ghost) A.add(6, 'Failed hack'); this.audio.sfx('hackFail'); this.emit('toast', 'Interrupted. The system logged the attempt'); }
      else this.complete(ev.item);
    }

    // movement
    const wasHidden = p.hidden;
    const ev = stepPlayer(p, this.input, this.cols, dt, this.lv.world.w);
    const pcx = p.x + p.w / 2, pcy = p.y + p.h / 2, feet = p.y + p.h;
    if (ev.crouched) this.audio.sfx('crouch');
    if (ev.landed > 250) this.particles.burst(pcx, feet, 5, { color: rgba(PAL.silver, 0.4), speed: 50, life: 0.3 });
    if (p.onGround && p.stepDist > (p.running ? 44 : 34) && !p.crouch) { p.stepDist = 0; this.audio.sfx(p.running ? 'runStep' : 'step'); }

    // hiding and safe zones
    this.hideZone = this.hides.find((h) => pcx > h.x && pcx < h.x + h.w && Math.abs(feet - h.y) < 4) || null;
    const hunted = this.guards.some((g) => g.state === 'alert' && Math.abs(g.x - pcx) < 170);
    p.hidden = !!this.hideZone && p.crouch && Math.abs(p.vx) < 20 && !hunted;
    if (p.hidden !== wasHidden) this.audio.sfx('hide');
    this.inSafe = p.onGround && this.safes.some((s) => pcx > s.x && pcx < s.x + s.w && Math.abs(feet - s.y) < 4);
    const pts = this.ghost || p.hidden || this.inSafe ? null : p.crouch ? [{ x: pcx, y: pcy }] : [{ x: pcx, y: pcy }, { x: pcx, y: p.y + 6 }];
    const camMul = 1 + [0, 0.1, 0.2, 0.35, 0.35][A.index], guardMul = 1 + [0, 0, 0.12, 0.25, 0.25][A.index];
    const hearing = (x) => clamp(1 - Math.abs(x - pcx) / 420, 0, 1);

    // cameras
    for (const c of this.cameras) {
      const e = updateCamera(c, dt, camMul, pts, this.blockers);
      if (e === 'spot') { A.detect(); p.spotted = 0.8; this.audio.sfx('camDetect'); this.addShake(0.2); }
      else if (e === 'turn') this.audio.sfx('camMove', hearing(c.x));
      if (c.seeing) A.add(rates.camera * (p.crouch ? 0.7 : 1) * dt, 'Camera');
    }
    // guards
    for (const g of this.guards) {
      const e = updateGuard(g, dt, guardMul, pts, { x: pcx, y: pcy }, p.crouch, this.blockers);
      if (e === 'alert') { A.detect(); p.spotted = 0.8; this.audio.sfx('guardAlert'); this.addShake(0.3); this.emit('toast', 'A guard has seen you'); }
      else if (e === 'suspicious') this.audio.sfx('guardHuh');
      if (g.seeing) A.add(rates.guard * (g.state === 'alert' ? 1 : 0.35) * dt, 'Guard');
      if (g.stepDist > 36) { g.stepDist = 0; this.audio.sfx('guardStep', hearing(g.x)); }
      if (!this.ghost && (g.state === 'alert' || g.seeing) && overlap({ x: g.x - GUARD.w / 2, y: g.y - GUARD.h, w: GUARD.w, h: GUARD.h }, p)) return this.caught();
    }
    // lasers
    for (const l of this.lasers) {
      const e = updateLaser(l, this.t);
      if (e === 'warn') this.audio.sfx('laserWarn', hearing(l.x)); else if (e === 'on') this.audio.sfx('laserOn', hearing(l.x));
      if (!this.ghost && l.state === 'on' && overlap(l, p)) {
        if (!l.inside) {
          l.inside = true; A.add(14, 'Laser'); A.detect(); p.hurtT = 0.45; p.spotted = 0.6; this.audio.sfx('zap'); this.addShake(0.4);
          this.particles.burst(pcx, pcy, 12, { color: PAL.red, speed: 160, life: 0.4, type: 'spark' });
        }
        A.add(26 * dt, 'Laser');
      } else l.inside = false;
    }
    // motion sensors
    for (const s of this.sensors) {
      s.tripped = Math.max(0, s.tripped - dt);
      if (!(pcx > s.x && pcx < s.x + s.w)) { s.inside = false; continue; }
      if (!this.ghost && !this.inSafe && sensorTrips(s, p)) {
        if (!s.inside) { s.inside = true; A.detect(); p.spotted = 0.6; this.audio.sfx('camDetect'); }
        s.tripped = 0.35; A.add(24 * dt, 'Motion sensor');
      }
    }
    // noise
    if (!this.ghost) {
      if (p.running && p.onGround) {
        A.add(3 * dt, 'Noise'); this.noiseT -= dt;
        if (this.noiseT <= 0) { this.noiseT = 0.4; this.noise(pcx, 230); }
      }
      if (ev.landed > 560) this.noise(pcx, 200);
    }
    // live generators raise the alarm floor; an expired mission clock overloads the meter
    let floor = 0;
    for (const it of this.objectives.items) if (it.floor && !it.done) floor += it.floor;
    if (this.lv.timeLimit && this.stats.time > this.lv.timeLimit) {
      if (!this.ghost) A.pressure(8 * dt);
      if (!this.overloadTold) { this.overloadTold = true; this.audio.sfx('alarmUp'); this.emit('toast', 'Time is up. The alarm is overloading'); }
    }
    if (this.ghost) floor = 0;

    const change = A.update(dt, { hidden: p.hidden, safe: this.inSafe, floor });
    this.audio.setIntensity(A.value / 100);
    if (change) {
      if (change.index === 4) return this.lockdown();
      if (change.up) { this.audio.sfx(change.index === 1 ? 'alarmWarn' : 'alarmUp'); this.addShake(0.25); this.emit('toast', `Alarm level: ${A.state.label}`); }
      else this.audio.sfx('alarmDown');
    }

    // pickups, checkpoints, exit
    for (const c of this.cards) if (!c.got && Math.abs(c.x - pcx) < 22 && Math.abs(c.y - pcy) < 34) {
      c.got = true; this.stats.cards++; this.audio.sfx('card'); this.emit('toast', 'Access card collected');
      this.particles.burst(c.x, c.y, 10, { color: PAL.amber, speed: 130, life: 0.5, type: 'shard', size: 3 });
    }
    for (const c of this.checkpoints) if (!c.active && Math.abs(c.x - pcx) < 24 && Math.abs(c.y - feet) < 40) {
      this.checkpoints.forEach((o) => (o.active = false)); c.active = true; this.respawnAt = { x: c.x, y: c.y };
      this.audio.sfx('checkpoint'); this.particles.ring(c.x, c.y - 40, PAL.green, 50, 0.5); this.emit('toast', 'Checkpoint saved');
    }
    if (this.exit.open && p.onGround && Math.abs(this.exit.x - pcx) < 18) return this.win();

    // on-screen prompt
    this.prompt = null;
    const door = this.doors.find((d) => d.locked && Math.abs(pcx - (d.x + d.w / 2)) < 70);
    if (near) {
      const miss = this.objectives.missing(near).length;
      this.prompt = { key: 'E', label: miss ? 'Locked until the other systems are down' : KIND[near.type].prompt, x: near.x, y: near.y - 132, progress: near.progress };
    } else if (door) this.prompt = { key: '', label: door.needs === 'card' ? 'Locked. Find an access card' : 'Locked. Opened from a control panel' };
    else if (p.hidden) this.prompt = { key: '', label: 'Hidden. Nothing can see you' };
    else if (this.hideZone) this.prompt = { key: 'S', label: 'Crouch to hide here', x: this.hideZone.x + this.hideZone.w / 2, y: this.hideZone.y - 112 };
    else if (!this.exit.open && Math.abs(this.exit.x - pcx) < 60) this.prompt = { key: '', label: 'Exit locked. Finish the objectives first' };

    this.followCamera(dt);
  }

  noise(x, radius) {
    let heard = false;
    for (const g of this.guards) if (hearNoise(g, x, radius)) heard = true;
    if (heard) { this.audio.sfx('guardHuh'); this.emit('toast', 'A guard heard that'); }
  }

  complete(it) {
    const A = this.alarm;
    this.audio.sfx('objective');
    this.particles.burst(it.x, it.y - 60, 16, { color: PAL.green, speed: 170, life: 0.6, type: 'shard', size: 3 });
    this.particles.ring(it.x, it.y - 60, PAL.green, 70, 0.5);
    for (const id of it.disables || []) { const c = this.cameras.find((o) => o.id === id); if (c && !c.disabled) { c.disabled = true; A.calm(8); } }
    for (const id of it.opens || []) { const d = this.doors.find((o) => o.id === id); if (d && d.locked) { d.locked = false; this.audio.sfx('door'); } }
    if (it.calm) { A.calm(it.calm); this.audio.sfx('jam'); this.emit('toast', `Signal jammed. Alarm down ${it.calm}%`); }
    if (it.shutdown) { // the central alarm: every surveillance system goes dark
      this.shutdown = true; this.cameras.forEach((c) => (c.disabled = true)); this.lasers.forEach((l) => (l.disabled = true)); this.sensors.forEach((s) => (s.disabled = true));
      A.value = 0; this.audio.sfx('shutdown'); this.addShake(0.6);
    }
    if (it.type === 'terminal' || it.type === 'core') this.emit('achievement', 'first-hack');
    if (it.objective) {
      this.emit('toast', `Objective complete: ${it.label}`);
      if (this.objectives.allDone) { this.exit.open = true; this.audio.sfx('door'); this.emit('toast', it.shutdown ? 'Central alarm offline. Get to the exit' : 'All objectives complete. Exit unlocked'); }
    }
  }

  lockdown() { this.state = 'lockdown'; this.timer = 1.9; this.player.dead = 0.001; this.audio.sfx('siren'); this.addShake(0.8); }
  caught() {
    const p = this.player;
    this.state = 'caught'; this.timer = 1.2; p.dead = 0.001; p.lives--; this.stats.livesLost++; p.hacking = false;
    this.alarm.add(15, 'Guard'); this.audio.sfx('caught'); this.addShake(0.6);
    this.emit('toast', p.lives > 0 ? 'Captured. Returning to the last checkpoint' : 'Captured');
  }
  fail(reason) { this.state = 'over'; this.audio.sfx('gameOver'); this.emit('gameover', { reason, text: REASONS[reason], levelId: this.lv.id }); }
  respawn(full) {
    const lives = full ? PLAYER.lives : this.player.lives;
    this.player = createPlayer(this.respawnAt.x, this.respawnAt.y); this.player.lives = lives;
    this.guards.forEach(resetGuard);
    this.alarm.value = Math.min(this.alarm.value, full ? 40 : 70); this.alarm.index = stateIndex(this.alarm.value);
    this.state = 'play'; this.input.clear(); this.snapCamera();
    this.particles.ring(this.respawnAt.x, this.respawnAt.y - 20, PAL.blue, 60, 0.5);
  }
  /** Game-over option: back to the last checkpoint with full lives and the alarm cooled to 40%. */
  restartCheckpoint() { this.respawn(true); this.paused = false; this.audio.setPaused(false); }

  win() {
    this.state = 'won'; this.timer = 0; this.player.victory = 0.001; this.player.vx = 0; this.prompt = null;
    this.audio.sfx(this.lv.id === 5 ? 'finalVictory' : 'victory'); this.audio.setIntensity(0);
    this.particles.ring(this.exit.x, this.exit.y - 46, PAL.green, 150, 0.9, 5);
  }
  results() {
    const A = this.alarm, s = this.stats, par = this.lv.par, det = A.detections, lives = this.player.lives;
    const score = Math.round(this.objectives.total * 300 + Math.max(0, par * 2 - s.time) * 5 + (100 - A.value) * 8 + (det === 0 ? 1000 : Math.max(0, 400 - det * 50)) + lives * 100);
    const pts = ((100 - A.excess) / 100) * 35 + Math.max(0, 35 - det * 5) + clamp((par * 2 - s.time) / par, 0, 1) * 20 + (lives / PLAYER.lives) * 10;
    const rank = pts >= 90 ? 'S' : pts >= 72 ? 'A' : pts >= 50 ? 'B' : 'C';
    const ach = [['silent-entry', 'breach', 'shadow', 'lockdown', 'neutralized'][this.lv.id - 1]];
    if (det === 0) ach.push('ghost');
    if (A.excess < 25) ach.push('cool-head');
    return { levelId: this.lv.id, name: this.lv.name, time: s.time, alarm: Math.round(A.value), peak: Math.round(A.peak),
      objectives: this.objectives.doneCount, objectiveTotal: this.objectives.total, detections: det, lives, score, rank, achievements: ach };
  }

  hud() {
    const A = this.alarm, p = this.player, req = this.objectives.required, next = req.find((i) => !i.done);
    return {
      levelId: this.lv.id, name: this.lv.name, state: this.state,
      alarm: A.display, alarmKey: A.state.key, alarmLabel: A.state.label, sources: Object.keys(A.sources),
      objectives: req.map((i) => ({ label: i.label, done: i.done })), done: this.objectives.doneCount, total: req.length,
      next: next ? next.label : 'Escape through the exit',
      lives: p.lives, maxLives: PLAYER.lives, cards: this.stats.cards, detections: A.detections,
      time: this.stats.time, timeLeft: this.lv.timeLimit ? this.lv.timeLimit - this.stats.time : null,
      prompt: this.prompt, hidden: p.hidden, safe: this.inSafe, floor: A.floor,
    };
  }

  addShake(v) { if (this.shakeOn) this.shake = Math.max(this.shake, v); }
  camTarget() { const p = this.player; return clamp(p.x + p.w / 2 - this.vw / 2 + p.facing * 70, 0, Math.max(0, this.lv.world.w - this.vw)); }
  snapCamera() { this.cam.x = this.camTarget(); }
  followCamera(dt) { this.cam.x += (this.camTarget() - this.cam.x) * Math.min(1, dt * 4.5); }

  // ───────────── rendering ─────────────
  render() {
    const ctx = this.ctx; if (!ctx) return;
    const { vw, vh, lv, q, t } = this, p = this.player, A = this.alarm;
    const sx = this.shake > 0 ? (Math.random() - 0.5) * this.shake * 12 : 0, sy = this.shake > 0 ? (Math.random() - 0.5) * this.shake * 8 : 0;
    const camX = this.cam.x - sx, pcx = p.x + p.w / 2;
    ctx.setTransform(this.scale, 0, 0, this.scale, 0, 0);
    drawBackground(ctx, lv.theme, t, camX, vw, vh, q, { alarm: A.display / 100, shutdown: this.shutdown });

    ctx.save(); ctx.translate(-camX, sy);
    const vis = (x, m = 320) => x > camX - m && x < camX + vw + m;
    for (const s of this.safes) if (vis(s.x)) drawSafe(ctx, s, t);
    for (const h of this.hides) if (vis(h.x, 80)) drawLocker(ctx, h, t, p.hidden && this.hideZone === h);
    for (const s of this.sensors) if (vis(s.x)) drawSensor(ctx, s, t);
    for (const s of this.solids) if (s.x + s.w > camX - 40 && s.x < camX + vw + 40) drawSolid(ctx, s, lv.theme, t, vh);
    for (const d of this.doors) if (vis(d.x, 60)) drawDoor(ctx, d, t);
    if (vis(this.exit.x, 100)) drawExit(ctx, this.exit, t);
    for (const it of this.objectives.items) if (vis(it.x, 80)) drawTerminal(ctx, it, t, this.objectives.missing(it).length > 0);
    for (const c of this.checkpoints) if (vis(c.x, 40)) drawCheckpoint(ctx, c, t);
    for (const c of this.cards) if (!c.got && vis(c.x, 40)) drawCard(ctx, c, t);
    for (const l of this.lasers) if (vis(l.x, 200)) drawLaser(ctx, l, t);
    for (const s of lv.signs) drawSign(ctx, s, pcx, this.touch);
    // vision cones, clipped against walls, crates and doors
    const rays = [8, 12, 16][q];
    for (const c of this.cameras) {
      if (!vis(c.x) || c.disabled) continue;
      const col = c.lock > 0.3 ? PAL.red : PAL.blue;
      drawCone(ctx, c.x, c.y, conePolygon(c.x, c.y, c.angle, c.fov, c.range, this.blockers, rays), c.range, col, 0.2 + 0.16 * c.lock);
    }
    for (const g of this.guards) {
      if (!vis(g.x)) continue;
      const eye = guardEye(g), range = guardRange(g, p.crouch), col = g.state === 'alert' ? PAL.red : g.state === 'suspicious' ? PAL.amber : PAL.silver;
      drawCone(ctx, eye.x, eye.y, conePolygon(eye.x, eye.y, g.dir > 0 ? 0 : Math.PI, GUARD.fov, range, this.blockers, rays), range, col, g.state === 'patrol' ? 0.13 : 0.24);
    }
    for (const g of this.guards) if (vis(g.x, 60)) drawGuard(ctx, g, t);
    for (const c of this.cameras) if (vis(c.x)) drawCamera(ctx, c, t);
    if (this.state !== 'over') drawOperative(ctx, p, t);
    if (this.hideZone) drawLockerFront(ctx, this.hideZone, p.hideK);
    this.particles.draw(ctx);
    if (this.prompt && this.prompt.key && this.prompt.x !== undefined && this.state === 'play') drawPrompt(ctx, this.prompt.x, this.prompt.y, this.prompt.key, t);
    ctx.restore();

    drawAlarmOverlay(ctx, t, vw, vh, A.display / 100, this.state === 'lockdown');
    if (this.titleT > 0 && this.state === 'play') this.drawTitleCard(ctx);
    if (this.state === 'lockdown') {
      ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 16);
      ctx.fillStyle = PAL.red; ctx.font = '800 54px Oxanium, system-ui, sans-serif'; ctx.fillText('FULL LOCKDOWN', vw / 2, vh / 2 - 20); ctx.restore();
    }
  }
  drawTitleCard(ctx) {
    const k = Math.min(1, this.titleT / 0.6) * Math.min(1, (2.8 - this.titleT) / 0.4), { vw } = this;
    ctx.save(); ctx.globalAlpha = k; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(9,13,20,0.72)'; ctx.fillRect(0, 150, vw, 96);
    ctx.fillStyle = PAL.red; ctx.fillRect(0, 150, vw, 2); ctx.fillRect(0, 244, vw, 2);
    ctx.fillStyle = PAL.blue; ctx.font = '600 15px Oxanium, system-ui, sans-serif';
    ctx.fillText(`LEVEL 0${this.lv.id}  /  ${this.lv.difficulty.toUpperCase()}`, vw / 2, 178);
    ctx.fillStyle = PAL.silver; ctx.font = '800 36px Oxanium, system-ui, sans-serif';
    ctx.fillText(this.lv.name.toUpperCase(), vw / 2, 212);
    ctx.restore();
  }
}

/** Render one still frame of a level, for the level-select thumbnails. */
export function renderPreview(canvas, levelId, focusX) {
  const g = new GameEngine(null, { levelId });
  g.canvas = canvas; g.ctx = canvas.getContext('2d');
  g.vw = 960; g.scale = canvas.width / 960; g.titleT = 0; g.t = 2.6; g.q = 1; g.lv.signs = [];
  for (let i = 0; i < 300; i++) { g.ghost = true; g.update(1 / 60); }
  g.state = 'over'; g.cam.x = clamp(focusX - 480, 0, g.lv.world.w - 960); g.titleT = 0;
  g.render();
}
