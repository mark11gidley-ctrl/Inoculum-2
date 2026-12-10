// Disease manager: applies a disease to the dish, runs its per-cell and per-world rules,
// and reports the laboratory values a clinician would order.
export class DiseaseEngine {
  constructor(world, reg) {
    this.world = world; this.reg = reg;
    this.active = new Map(); // id -> { disease, state, t }
    world.cellHooks.push((c, type, L, fx, dt, w) => {
      for (const a of this.active.values()) if (a.disease.cellHook) a.disease.cellHook(c, type, L, fx, dt, w, a.state);
    });
    world.worldHooks.push((w, dt) => {
      for (const a of this.active.values()) { a.t += dt; if (a.disease.worldHook) a.disease.worldHook(w, dt, a.state, a.t); }
    });
  }
  ctx() { return { world: this.world, reg: this.reg, rng: this.world.rng, env: this.world.env }; }
  // skipSetup: when restoring a saved scene, the cells onApply would create are already in the world
  apply(id, opts = {}, skipSetup = false) {
    const d = this.reg.disease(id);
    if (!d) throw new Error('Unknown disease ' + id);
    if (this.active.has(id)) return this.active.get(id);
    const state = { ...(d.initialState ? d.initialState() : {}), ...opts };
    const a = { disease: d, state, t: 0 };
    this.active.set(id, a);
    if (d.onApply && !skipSetup) d.onApply(this.ctx(), state);
    this.world.emit('disease', { id, name: d.name });
    return a;
  }
  remove(id) {
    const a = this.active.get(id);
    if (!a) return;
    if (a.disease.onRemove) a.disease.onRemove(this.ctx(), a.state);
    this.active.delete(id);
    this.world.emit('diseaseCleared', { id });
  }
  clear() { for (const id of [...this.active.keys()]) this.remove(id); }
  has(id) { return this.active.has(id); }
  // Laboratory panel: every active disease contributes measured values
  labs() {
    const out = [];
    for (const a of this.active.values()) if (a.disease.labs) out.push(...a.disease.labs(this.ctx(), a.state, a.t));
    return out;
  }
  // Stage / timeline position for the UI
  stages() {
    return [...this.active.values()].map((a) => ({
      id: a.disease.id, name: a.disease.name, t: a.t,
      stage: a.disease.stage ? a.disease.stage(a.t, a.state, this.ctx()) : null,
    }));
  }
  serialize() { return [...this.active.entries()].map(([id, a]) => ({ id, t: a.t, state: a.state })); }
  load(list) { this.clear(); for (const s of list || []) { const a = this.apply(s.id, s.state, true); if (a) a.t = s.t; } }
}

// helpers shared by disease definitions
export const forEachCell = (world, typeId, fn) => { for (const c of world.cells) if (c.type === typeId && c.alive) fn(c); };
export const countCells = (world, typeId, pred) => world.cells.filter((c) => c.type === typeId && c.alive && (!pred || pred(c))).length;
export const ringSpawn = (world, typeId, x, y, r, n, opts) => { const out = []; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, rr = r * Math.sqrt(world.rng()); const c = world.spawn(typeId, x + Math.cos(a) * rr, y + Math.sin(a) * rr, opts); if (c) out.push(c); } return out; };
