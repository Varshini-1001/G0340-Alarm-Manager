// Headless engine tests for ALARM MANAGER. Everything here runs the real game engine (no browser):
//   1. mechanics: cameras, hiding, safe zones, lasers, sensors, guards, noise, doors, objectives, alarm states, lockdown
//   2. traversal: a bot completes every level's objectives and exit (detection switched off) to prove the level works end to end
//   3. camera timing: for every camera, checks that an undetected crossing exists at walking pace
// Run with: npm run test:sim
import { GameEngine } from '../src/game/GameEngine.js';
import { LEVELS } from '../src/game/levels/index.js';

const DT = 1 / 120;
let failed = 0;
const ok = (name, cond, extra = '') => { if (!cond) failed++; console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? `  (${extra})` : ''}`); };
function make(id) { const ev = []; const g = new GameEngine(null, { levelId: id, onEvent: (t, d) => { if (t !== 'hud') ev.push([t, d]); } }); g.events = ev; return g; }
const tick = (g, sec) => { for (let i = 0; i < Math.round(sec * 120); i++) g.update(DT); };
const place = (g, x, y = 440) => { const p = g.player; p.x = x - p.w / 2; p.y = y - p.h; p.vx = p.vy = 0; const gh = g.ghost; g.ghost = true; g.update(DT); g.update(DT); g.ghost = gh; g.alarm.value = Math.max(0, g.alarm.value); };
const placeCrouched = (g, x) => { g.input.press('crouch'); place(g, x); };
const cx = (g) => g.player.x + g.player.w / 2;
const feet = (g) => g.player.y + g.player.h;
const keys = (g, o) => { for (const k of ['left', 'right', 'jump', 'crouch', 'run', 'interact']) { if (o[k]) g.input.press(k); else g.input.release(k); } };

// ───────────── 1. mechanics ─────────────
{ // camera detection drives the meter; hiding and safe zones bring it down
  let g = make(1); place(g, 1000); tick(g, 3.2);
  ok('camera cone raises the alarm', g.alarm.value > 8 && g.alarm.detections >= 1, `alarm ${g.alarm.value.toFixed(0)}, detections ${g.alarm.detections}`);
  g = make(1); placeCrouched(g, 1005); tick(g, 7);
  ok('hiding in a locker beats the camera', g.player.hidden && g.alarm.value === 0 && g.alarm.detections === 0);
  g = make(1); g.alarm.value = 60; place(g, 1295); tick(g, 2);
  ok('safe zone drains the alarm', g.alarm.value < 40, `60 -> ${g.alarm.value.toFixed(0)}`);
  g = make(1); g.alarm.value = 60; place(g, 200); tick(g, 4);
  ok('alarm decays when nothing detects you', g.alarm.value < 56 && g.alarm.value > 45, `60 -> ${g.alarm.value.toFixed(0)}`);
  g = make(1); g.alarm.value = 97; place(g, 1000); tick(g, 6);
  const over = g.events.find((e) => e[0] === 'gameover');
  ok('alarm at 100 triggers full lockdown', !!over && over[1].reason === 'lockdown' && g.state === 'over');
  g = make(1); const seen = new Set(); for (const v of [10, 30, 60, 80]) { g.alarm.value = v; g.update(DT); seen.add(g.alarm.state.key); }
  ok('alarm states follow the thresholds', [...seen].join() === 'safe,suspicious,alert,critical', [...seen].join(' > '));
}
{ // crouch under the duct
  const g = make(1); place(g, 380); keys(g, { right: true }); tick(g, 2);
  const blocked = cx(g) < 400;
  keys(g, { right: true, crouch: true }); tick(g, 3);
  ok('duct blocks standing, crouching passes', blocked && cx(g) > 520, `x=${cx(g).toFixed(0)}`);
}
{ // lasers
  let g = make(2); place(g, 424); tick(g, 3.5);
  ok('active laser adds alarm and counts a detection', g.alarm.peak >= 14 && g.alarm.detections >= 1, `peak ${g.alarm.peak.toFixed(0)}`);
  g = make(2); place(g, 720); tick(g, 1); const standing = g.alarm.peak;
  g = make(2); placeCrouched(g, 720); tick(g, 1);
  ok('head-height beam: standing trips it, crouching does not', standing > 10 && g.alarm.peak === 0);
}
{ // motion sensors
  let g = make(3); g.cameras.forEach((c) => (c.disabled = true)); place(g, 1120); keys(g, { right: true }); tick(g, 1.2); const walk = g.alarm.detections;
  g = make(3); g.cameras.forEach((c) => (c.disabled = true)); place(g, 1120); keys(g, { right: true, crouch: true }); tick(g, 3.2);
  ok('motion sensor trips on walking, not on a crouch-walk', walk >= 1 && g.alarm.detections === 0 && cx(g) > 1300);
}
{ // guards
  let g = make(4); const gd = g.guards[0]; place(g, gd.x + 120); tick(g, 1.5);
  ok('guard spots a player in his cone and goes on alert', gd.state === 'alert' && g.alarm.value > 5, `state ${gd.state}`);
  tick(g, 4);
  ok('an alerted guard catches the player: a life is lost and they respawn', g.player.lives === 2 && g.stats.livesLost === 1);
  g = make(4); placeCrouched(g, 640); tick(g, 24);
  ok('a hidden player is not seen by a passing patrol', g.alarm.detections === 0 && g.player.lives === 3);
  g = make(4); const g1 = g.guards[0]; g1.x = 150; g1.dir = 1; g1.x0 = 100; g1.x1 = 240; g1.zone = [90, 240]; placeCrouched(g, 262 + 40); tick(g, 1.5); // player just right of the crate
  ok('a crate blocks the guard\'s line of sight', g.alarm.detections === 0 && g1.state === 'patrol');
  g = make(4); const gg = g.guards[0]; gg.x = 700; gg.dir = 1; place(g, 560); keys(g, { right: true, run: true }); tick(g, 0.9);
  ok('running noise makes a guard investigate', gg.state !== 'patrol' && g.events.some((e) => e[0] === 'toast' && /heard/.test(e[1])));
  g = make(4); g.player.lives = 1; place(g, g.guards[0].x + 60); tick(g, 6);
  const o = g.events.find((e) => e[0] === 'gameover');
  ok('losing the last life ends the mission with a reason', !!o && o[1].reason === 'captured' && /captured/i.test(o[1].text));
  g.restartCheckpoint(); ok('restart checkpoint restores lives and cools the alarm', g.state === 'play' && g.player.lives === 3 && g.alarm.value <= 40);
}
{ // objectives, doors, exit
  let g = make(1); g.ghost = true; place(g, g.exit.x); tick(g, 0.5);
  ok('exit stays locked before the objectives are done', g.state === 'play' && !g.exit.open);
  g = make(1); g.ghost = false; g.cameras.forEach((c) => (c.disabled = true)); place(g, 1520); keys(g, { interact: true }); tick(g, 0.8); keys(g, {}); tick(g, 0.2);
  ok('an interrupted hack costs alarm', g.alarm.peak >= 6 && !g.objectives.items[0].done);
  keys(g, { interact: true }); tick(g, 3); keys(g, {});
  ok('holding E completes the hack and unlocks the exit', g.objectives.allDone && g.exit.open);
  g = make(3); g.ghost = true; place(g, 1330); keys(g, { right: true }); tick(g, 2);
  const stopped = cx(g) < 1400; g.stats.cards = 1; tick(g, 2);
  ok('card door blocks without a card and opens with one', stopped && cx(g) > 1420 && g.stats.cards === 0);
  g = make(5); g.ghost = true; place(g, 4262); keys(g, { interact: true }); tick(g, 1);
  ok('central core refuses until the other systems are down', g.state === 'play' && g.objectives.items.find((i) => i.id === 'core').progress === 0);
  g = make(4); place(g, 120); tick(g, 8); const two = g.alarm.value;
  g.objectives.items.find((i) => i.id === 'gen1').done = true; tick(g, 8); const one = g.alarm.value;
  g.objectives.items.find((i) => i.id === 'gen2').done = true; tick(g, 12);
  ok('each live generator holds the alarm 15% higher', Math.abs(two - 30) < 0.5 && Math.abs(one - 15) < 0.5 && g.alarm.value === 0, `${two.toFixed(0)}% -> ${one.toFixed(0)}% -> ${g.alarm.value.toFixed(0)}%`);
  g = make(3); g.cameras.forEach((c) => (c.disabled = true)); g.stats.time = g.lv.timeLimit + 1; place(g, 200); tick(g, 3);
  ok('an expired mission clock overloads the alarm', g.alarm.value > 12, `alarm ${g.alarm.value.toFixed(0)}`);
}
{ // restart resets the level; frame-rate independence
  const g = make(2); g.ghost = true; place(g, 1560); keys(g, { interact: true }); tick(g, 2); g.alarm.value = 50; g.restart();
  ok('restart resets alarm, objectives, timer and position', g.alarm.value === 0 && g.objectives.doneCount === 0 && g.stats.time === 0 && cx(g) < 100);
  const runAt = (fps) => { const e = make(1); let acc = 0; e.input.press('right'); for (let f = 0; f < fps * 1.5; f++) { acc += 1 / fps; while (acc >= DT) { e.update(DT); acc -= DT; } } return cx(e); };
  const a = runAt(30), b = runAt(144);
  ok('movement is frame-rate independent', Math.abs(a - b) < 4, `x=${a.toFixed(1)} at 30 fps, ${b.toFixed(1)} at 144 fps`);
}

// ───────────── 2. traversal bot (detection off) ─────────────
class Stuck extends Error {}
function go(g, x, maxT = 60) {
  for (let n = 0; n < maxT * 120; n++) {
    if (g.state !== 'play') return;
    const p = g.player, c = cx(g), f = feet(g), dir = Math.sign(x - c) || 1;
    if (p.onGround && Math.abs(c - x) < 6) { keys(g, {}); g.update(DT); return; }
    const k = { [dir > 0 ? 'right' : 'left']: true };
    const ahead = g.cols.filter((o) => !o.oneWay && o.y < f - 4 && o.y + o.h > f - 39 && (dir > 0 ? o.x >= p.x + p.w - 1 && o.x - (p.x + p.w) < 12 : o.x + o.w <= p.x + 1 && p.x - (o.x + o.w) < 12));
    const over = g.cols.some((o) => !o.oneWay && o.y + o.h <= f - 23 && o.y + o.h > f - 42 && o.x < p.x + p.w + 16 && o.x + o.w > p.x - 16);
    const sensor = !g.ghost && g.sensors.some((o) => !o.disabled && c > o.x - 14 && c < o.x + o.w + 14);
    const beam = !g.ghost && g.lasers.some((l) => !l.disabled && l.w > l.h && l.y + l.h <= f - 24 && c > l.x - 16 && c < l.x + l.w + 16);
    if (over || sensor || beam) k.crouch = true;
    else if (ahead.length && p.onGround) { const w = ahead[0]; if (w.y >= f - 60 && !g.doors.some((d) => d.rect === w)) { g.input.release('jump'); k.jump = true; } }
    if (!p.onGround && p.vy < 0) k.jump = true;
    keys(g, k); g.update(DT);
  }
  throw new Stuck(`stuck at x=${Math.round(cx(g))} going to ${x}`);
}
function hop(g, dir) { g.input.release('jump'); keys(g, { [dir > 0 ? 'right' : 'left']: true, jump: true }); tick(g, 0.25); keys(g, { [dir > 0 ? 'right' : 'left']: true }); tick(g, 0.25); keys(g, {}); tick(g, 0.2); }
function hack(g, id) {
  const it = g.objectives.items.find((i) => i.id === id);
  go(g, it.x); keys(g, { interact: true });
  for (let n = 0; n < 12 * 120 && !it.done; n++) g.update(DT);
  keys(g, {});
  if (!it.done) throw new Stuck(`could not complete ${id}`);
}
const ROUTES = {
  1: (g) => { hack(g, 't1'); },
  2: (g) => { hack(g, 'p1'); hack(g, 'p2'); hack(g, 't1'); },
  3: (g) => { hack(g, 't1'); go(g, 857); hop(g, 1); go(g, 975); go(g, 1470); hack(g, 't2'); go(g, 2352); hop(g, 1); go(g, 2457); hack(g, 'j1'); hack(g, 't3'); },
  4: (g) => { hack(g, 'gen1'); hack(g, 'p1'); go(g, 1997); hop(g, 1); go(g, 2096); hack(g, 'gen2'); hack(g, 't1'); },
  5: (g) => { go(g, 1097); hop(g, 1); go(g, 1190); hack(g, 'gen1'); hack(g, 't1'); hack(g, 'gen2'); hack(g, 'j1'); hack(g, 'core'); },
};
for (const lv of LEVELS) {
  const g = make(lv.id); g.ghost = true;
  try {
    ROUTES[lv.id](g);
    if (!g.exit.open) throw new Stuck('exit did not unlock after the objectives');
    if (lv.id === 5 && !(g.cameras.every((c) => c.disabled) && g.lasers.every((l) => l.disabled))) throw new Stuck('core shutdown left systems running');
    go(g, g.exit.x); tick(g, 3);
    const done = g.events.find((e) => e[0] === 'complete');
    if (!done) throw new Stuck(`reaching the exit did not complete the level (state ${g.state})`);
    const r = done[1];
    ok(`level ${lv.id} ${lv.name}: objectives, doors and exit work end to end`, r.objectives === r.objectiveTotal, `${r.objectives}/${r.objectiveTotal} objectives, ${r.time.toFixed(0)}s, score ${r.score}, rank ${r.rank}`);
  } catch (e) { if (!(e instanceof Stuck)) throw e; ok(`level ${lv.id} ${lv.name}: traversal`, false, e.message); }
}

// ───────────── 3. zero-detection routes ─────────────
// A planning bot plays each level with every security system live. Before each move it runs the move on a copy of
// the game; if anything would detect it, it waits in cover and tries again. A pass means the level can be finished
// with no detections at walking pace, using only the cover the level provides.
const scratch = {};
const DYN = ['t', 'titleT', 'timer', 'shake', 'shutdown', 'inSafe', 'noiseT', 'overloadTold', 'state', 'stats', 'cameras', 'lasers', 'sensors', 'guards', 'doors', 'cards', 'checkpoints', 'exit', 'respawnAt', 'player'];
function fork(g) {
  const s = (scratch[g.lv.id] ||= make(g.lv.id));
  for (const k of DYN) s[k] = structuredClone(g[k]);
  for (const k of Object.keys(g.alarm)) s.alarm[k] = structuredClone(g.alarm[k]);
  s.objectives.items = structuredClone(g.objectives.items);
  s.hideZone = null; s.prompt = null; s.ghost = false; s.input.clear(); s.events.length = 0;
  return s;
}
const hold = (g, posture, sec) => { keys(g, posture === 'hide' ? { crouch: true } : {}); tick(g, sec); };
function segment(g, name, posture, fn, maxWait = 100) {
  const det = g.alarm.detections, lives = g.player.lives;
  for (let w = 0; w <= maxWait; w += 0.15) {
    const s = fork(g); let clean = true;
    try { fn(s); hold(s, posture, posture === 'stand' ? 9 : 1.2); } catch (e) { if (!(e instanceof Stuck)) throw e; clean = false; }
    if (clean && s.alarm.detections === det && s.player.lives === lives && ['play', 'won', 'done'].includes(s.state)) {
      fn(g); hold(g, posture, 0.05); g.posture = posture;
      if (g.alarm.detections !== det) throw new Stuck(`${name}: the real run diverged from the plan`);
      return;
    }
    if (process.env.DEBUG && w === 0) console.log(`   [${name}] first try: clean=${clean} det+${s.alarm.detections - det} lives ${s.player.lives} state ${s.state} at x=${Math.round(cx(s))} sources=${Object.keys(s.alarm.sources)} guards=${s.guards.map((q) => q.state)}`);
    hold(g, g.posture || 'stand', 0.15);
    if (g.alarm.detections !== det || g.state !== 'play') throw new Stuck(`${name}: detected while waiting in cover at x=${Math.round(cx(g))} (alarm ${g.alarm.value.toFixed(0)}%, state ${g.state})`);
  }
  throw new Stuck(`${name}: no undetected window within ${maxWait}s from x=${Math.round(cx(g))}`);
}
const W = (x, posture = 'hide') => [`walk to ${x}`, posture, (g) => go(g, x)];
const STEALTH = {
  1: [W(770), W(1005), W(1295, 'stand'), ['hack t1', 'stand', (g) => hack(g, 't1')], W(1860)],
  2: [W(530, 'stand'), W(900, 'stand'), W(1300), ['panel A', 'stand', (g) => hack(g, 'p1')], W(1822, 'stand'), W(2010, 'stand'), W(2215, 'stand'),
    ['panel B', 'stand', (g) => hack(g, 'p2')], W(2640), ['mainframe', 'stand', (g) => hack(g, 't1')]],
  3: [['node 1', 'stand', (g) => hack(g, 't1')], ['card 1 and door 1', 'stand', (g) => { go(g, 857); hop(g, 1); go(g, 975); go(g, 1450); }], W(1680),
    ['node 2', 'stand', (g) => hack(g, 't2')], W(2160, 'stand'), ['card 2 and door 2', 'stand', (g) => { go(g, 2352); hop(g, 1); go(g, 2457); go(g, 2690); }],
    ['master node', 'stand', (g) => hack(g, 't3')], W(3340, 'stand')],
  4: [W(640), ['generator 1 and door panel', 'hide', (g) => { hack(g, 'gen1'); hack(g, 'p1'); go(g, 1240); }], W(1570), W(1720), W(1870),
    ['card and door 2', 'hide', (g) => { go(g, 1997); hop(g, 1); go(g, 2096); go(g, 2420); }], ['generator 2', 'hide', (g) => { hack(g, 'gen2'); go(g, 2420); }], W(2740),
    W(2955, 'stand'), W(3180), W(3300), W(3470), ['lockdown override', 'stand', (g) => hack(g, 't1')]],
  5: [W(430, 'stand'), W(530, 'stand'), W(640, 'stand'), W(880, 'stand'), W(1040),
    ['card and door 1', 'hide', (g) => { go(g, 1097); hop(g, 1); go(g, 1190); go(g, 1520); }], W(1760),
    ['generator 1', 'hide', (g) => { hack(g, 'gen1'); go(g, 2110); }], ['surveillance hub', 'stand', (g) => { hack(g, 't1'); go(g, 2535); }],
    W(2765, 'stand'), W(3070), W(3190), W(3330), ['generator 2', 'hide', (g) => { hack(g, 'gen2'); go(g, 3600); }], W(3830), W(4010),
    ['central core', 'stand', (g) => hack(g, 'core')]],
};
for (const lv of LEVELS) {
  const g = make(lv.id); g.posture = 'stand';
  try {
    for (const [name, posture, fn] of STEALTH[lv.id]) segment(g, name, posture, fn);
    segment(g, 'reach the exit', 'stand', (e) => { go(e, e.exit.x); tick(e, 3); });
    const done = g.events.find((e) => e[0] === 'complete');
    if (!done) throw new Stuck(`the exit did not complete the level (state ${g.state})`);
    const r = done[1];
    ok(`level ${lv.id} ${lv.name}: finishable with zero detections`, r.detections === 0 && r.lives === 3,
      `${r.time.toFixed(0)}s${lv.timeLimit ? ` of ${lv.timeLimit}s limit` : ''}, peak alarm ${r.peak}%, score ${r.score}, rank ${r.rank}`);
  } catch (e) { if (!(e instanceof Stuck)) throw e; ok(`level ${lv.id} ${lv.name}: zero-detection route`, false, e.message); }
}

console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed');
process.exit(failed ? 1 : 0);
