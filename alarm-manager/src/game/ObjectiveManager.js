// Interactive objects and mission objectives: terminals, panels, generators, jammers and the central core.
// Every interaction is a hold-to-complete action with real progress; letting go early counts as a failed attempt.
export const KIND = {
  terminal: { verb: 'hack', prompt: 'Hold E to hack the terminal' },
  panel: { verb: 'switch', prompt: 'Hold E to use the control panel' },
  generator: { verb: 'disable', prompt: 'Hold E to disable the alarm generator' },
  jammer: { verb: 'jam', prompt: 'Hold E to trigger the signal jammer' },
  core: { verb: 'shut down', prompt: 'Hold E to shut down the central alarm' },
};

export class ObjectiveManager {
  constructor(defs) {
    this.items = defs.map((d) => ({ y: 440, time: 2.5, ...d, progress: 0, done: false, active: false }));
  }
  get required() { return this.items.filter((i) => i.objective); }
  get doneCount() { return this.required.filter((i) => i.done).length; }
  get total() { return this.required.length; }
  get allDone() { return this.doneCount === this.total; }
  missing(item) { return (item.requires || []).filter((id) => !this.items.find((i) => i.id === id).done); }
  nearest(cx, feetY) {
    let best = null, bd = 38;
    for (const it of this.items) {
      if (it.done) continue;
      const d = Math.abs(it.x - cx);
      if (d < bd && Math.abs(it.y - feetY) < 30) { best = it; bd = d; }
    }
    return best;
  }
  /** `target`: the item the player is holding E on (or null). Returns a list of { type, item } events. */
  update(dt, target) {
    const out = [];
    for (const it of this.items) {
      if (it.done) continue;
      if (it === target) {
        if (!it.active) { it.active = true; out.push({ type: 'start', item: it }); }
        it.progress += dt / it.time;
        if (it.progress >= 1) { it.progress = 1; it.done = true; it.active = false; out.push({ type: 'done', item: it }); }
      } else {
        if (it.active) { it.active = false; if (it.progress > 0.12) out.push({ type: 'fail', item: it }); }
        it.progress = Math.max(0, it.progress - dt * 0.9);
      }
    }
    return out;
  }
}
