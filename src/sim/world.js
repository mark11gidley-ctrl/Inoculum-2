// World: entities, spatial hash, stepping, spawning, division, serialisation.
import { Env } from './env.js';
import { makeRng, clamp } from './models.js';
import { initCell, updateCell, kill } from './cellsim.js';
import { InfectionEngine } from './infection.js';
import * as PH from './physics.js';
import { stepInteractions } from './interactions.js';
import { initJunctions, stepJunctions, junctionMechanics, onDivide as junctionDivide } from './junctions.js';
import { stepDevices, wallMechanics } from './devices.js';
import { divisionModeOf, planDivision, daughterPloidy } from './reproduction.js';

class SpatialHash {
  constructor(cell = 40) { this.s = cell; this.map = new Map(); }
  clear() { this.map.clear(); }
  key(i, j) { return i * 73856093 ^ j * 19349663; }
  insert(o) {
    const i = Math.floor(o.x / this.s), j = Math.floor(o.y / this.s), k = this.key(i, j);
    let b = this.map.get(k); if (!b) { b = []; this.map.set(k, b); } b.push(o);
  }
  query(x, y, r, fn) {
    const s = this.s, i0 = Math.floor((x - r) / s), i1 = Math.floor((x + r) / s), j0 = Math.floor((y - r) / s), j1 = Math.floor((y + r) / s);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const b = this.map.get(this.key(i, j)); if (b) for (const o of b) fn(o); }
  }
}

export class World {
  constructor(reg, { size = 2000, seed = 7 } = {}) {
    this.reg = reg; this.size = size;
    this.env = new Env(size, 48, (id) => reg.chem(id));
    this.cells = []; this.byId = new Map(); this.nextId = 1;
    this.time = 0; this.rng = makeRng(seed);
    this.hash = new SpatialHash(40); this.bigCells = [];
    this.maxCells = 5000; this.capHit = false;
    this.particles = [];
    this.cellHooks = []; this.worldHooks = [];
    this.events = []; this.listeners = {};
    this.mutationBoost = 1; this.visualSlow = true;
    this.flow = null; // {x?, y, r, v} vessel flow band
    this.injuries = [];
    this.immune = { antibody: 0, cd8Active: false, memory: {} };
    // physics: real fluid mechanics. gravity 0 = horizontal dish seen from above (the default),
    // 1 = one g pulling down the screen, higher values model a centrifuge.
    this.physicsOn = true; this.interactionsOn = true;
    this.interStats = { presented: 0, helped: 0, recruited: 0, inhibited: 0, quorum: 0, anoikis: 0, opsonised: 0, degraded: 0 };
    this.gravityG = 0; this.brownian = true; this.adhesionOn = true;
    this.propsCache = new Map();
    this.shearPa = 0; this.lastDetach = 0;
    this.births = 0; this.deaths = 0;
    this.engulfs = 0; this.ctlKills = 0; this.spikes = 0; this.beats = 0; this.lastDeathMode = null;
    this.infection = new InfectionEngine(this);
    initJunctions(this);
    this.devices = []; this.walls = [];
  }
  on(ev, fn) { (this.listeners[ev] ||= []).push(fn); }
  emit(ev, data) { for (const f of this.listeners[ev] || []) f(data); }
  typeOf(c) { return this.reg.cell(c.type); }
  spawn(typeId, x, y, opts = {}) {
    const type = this.reg.cell(typeId);
    if (!type) throw new Error('Unknown cell type ' + typeId);
    if (this.cells.length >= this.maxCells) { this.capHit = true; return null; }
    const c = initCell({ id: this.nextId++, type: typeId, x: clamp(x, 1, this.size - 1), y: clamp(y, 1, this.size - 1) }, type, this.rng, opts);
    this.cells.push(c); this.byId.set(c.id, c);
    return c;
  }
  remove(c) {
    const i = this.cells.indexOf(c);
    if (i >= 0) this.cells.splice(i, 1);
    this.byId.delete(c.id);
  }
  clear() { this.cells = []; this.byId.clear(); this.particles = []; this.injuries = []; this.flow = null; this.capHit = false; this.immune = { antibody: 0, cd8Active: false, memory: {} };
    initJunctions(this); this.devices = []; this.walls = [];
    this.births = this.deaths = this.engulfs = this.ctlKills = this.spikes = this.beats = 0; this.lastDeathMode = null; this.time = 0; }
  query(x, y, r, fn) {
    this.hash.query(x, y, r, fn);
    for (const b of this.bigCells) { const dx = b.x - x, dy = b.y - y; if (dx * dx + dy * dy < (r + b.r * 2) ** 2) fn(b); }
  }
  neighborCount(c, r) { let n = 0; this.query(c.x, c.y, r, (o) => { if (o !== c && o.alive && o.type === c.type) n++; }); return n; }
  cellAt(x, y) {
    let best = null, bd = Infinity;
    for (const c of this.cells) {
      const t = this.typeOf(c); const ext = (t.style?.ext || 1.25) * (t.style?.fam === 6 || t.style?.fam === 7 ? 0.5 : 1);
      const dx = c.x - x, dy = c.y - y, d = Math.hypot(dx, dy);
      const rr = Math.max(c.r * ext, 1.5);
      if (d < rr && d / rr < bd) { bd = d / rr; best = c; }
    }
    return best;
  }
  divide(c, type) {
    if (this.cells.length >= this.maxCells) { this.capHit = true; return null; }
    // Pick how this cell reproduces (fission / budding / asymmetric / meiosis / symmetric)
    // and lay out the daughter accordingly.
    const mode = divisionModeOf(type);
    const plan = planDivision(mode, c, type, this.rng);
    const ang = plan.ang;
    const off = plan.off;
    const dflags = { ...c.flags, degranulated: false, ...(plan.daughterFlags || {}) };
    const d = initCell({ id: this.nextId++, type: c.type, x: c.x + Math.cos(ang) * off, y: c.y + Math.sin(ang) * off }, type, this.rng, {
      flags: dflags, resist: c.resist, mutations: c.mutations, extraTargets: c.extraTargets, z: c.z, angle: c.angle,
      fixed: c.fixed && !c.flags.cancer,
    });
    c.x -= Math.cos(ang) * off * plan.motherShift; c.y -= Math.sin(ang) * off * plan.motherShift;
    if (plan.motherFlags) c.flags = { ...c.flags, ...plan.motherFlags };
    c.ploidy = daughterPloidy(mode, c.ploidy ?? 2); d.ploidy = daughterPloidy(mode, (c.ploidy ?? 2) * (mode === 'meiosis' ? 2 : 1));
    d.age = 0; c.age = Math.min(c.age, c.lifespanS * 0.3);
    d.phase = 'G1'; d.phaseT = 0; d.mass = plan.daughterMass; d.sizeF = plan.daughterSizeF; c.mitosis = 0; c.furrow = 0; d.gfp = c.gfp; d.stains = {};
    d.lifespanS = c.lifespanS; d.infections = [];
    this.divisionMode = mode;
    // spontaneous mutation (resistance genes etc.) with real per-division rates × optional teaching accelerator
    const rates = type.phys.mutRates;
    if (rates) for (const cls in rates) {
      if (this.rng() < rates[cls] * this.mutationBoost) {
        d.resist = { ...d.resist, [cls]: Math.max(d.resist[cls] || 1, type.phys.mutFold?.[cls] || 32) };
        d.mutations = [...d.mutations, cls + '-R'];
        this.emit('mutation', { cell: d, cls });
      }
    }
    if (c.flags.cancer && this.rng() < 0.02 * this.mutationBoost) { d.flags = { ...d.flags, p53lost: true }; }
    this.cells.push(d); this.byId.set(d.id, d); this.births++;
    if (c.gfp) d.gfp = c.gfp;
    if (c.flags.lethalRad) { kill(c, 'apoptosis', this, 'Mitotic catastrophe: radiation-damaged chromosomes failed at division'); kill(d, 'apoptosis', this, 'Mitotic catastrophe: radiation-damaged chromosomes failed at division'); }
    junctionDivide(this, c, d, type);
    this.emit('birth', d);
    return d;
  }
  engulf(phago, target) {
    this.engulfs++;
    const tt = this.typeOf(target);
    if (tt.behaviors.includes('intracellular') && tt.id && phago.type === 'macrophage' && target.alive) {
      // e.g. M. tuberculosis survives inside macrophages
      phago.infections.push({ agent: tt.id, progress: 0, t: 0, dur: tt.phys.intracellularDur || 86400 * 3, kind: 4, dmg: 2e-6 });
    }
    target.engulfedBy = phago.id;
    this.emit('engulf', { phago, target });
    this.remove(target);
  }
  secrete(c, chemId, molesM, radius = 20) { // adds a local spot of a secreted substance (M peak)
    if (!this.reg.chem(chemId)) return;
    this.env.add(chemId, 'drop', { x: c.x, y: c.y, conc: molesM, radius });
  }
  onDeath(c, mode, why) { this.deaths++; this.lastDeathMode = mode; if (why && /perforin/.test(why)) this.ctlKills++; c.deathWhy = why; this.emit('death', { cell: c, mode, why }); }
  onSpike(c) { this.spikes++; }
  onBeat(c) { this.beats++; }
  step(dt, skipEnv = false) {
    this.time += dt;
    if (!skipEnv) this.env.step(dt);
    // rebuild spatial hash
    this.hash.clear(); this.bigCells = [];
    for (const c of this.cells) { if (c.r > 30) this.bigCells.push(c); else this.hash.insert(c); }
    const list = this.cells.slice();
    for (const c of list) {
      if (!this.byId.has(c.id)) continue;
      const t = this.typeOf(c);
      updateCell(c, t, this, dt);
    }
    stepInteractions(this, dt);
    stepJunctions(this, dt);
    stepDevices(this, dt);
    for (const h of this.worldHooks) h(this, dt);
    this.physics(dt);
    // remove long-dead cells (cleared by phagocytes / disintegrated)
    for (let i = this.cells.length - 1; i >= 0; i--) {
      const c = this.cells[i];
      if (!c.alive && c.deadT > (c.deathMode === 'fixed' ? Infinity : c.lysed ? 1800 : 3600)) { this.byId.delete(c.id); this.cells.splice(i, 1); }
    }
  }
  // visual drop particles live in real (wall-clock) time
  updateParticles(realDt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= realDt;
      p.x += p.vx * realDt; p.y += p.vy * realDt; p.vx *= 0.97; p.vy *= 0.97; p.a = Math.max(0, p.life / p.maxLife) * p.a0;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
  }
  burst(x, y, color, n = 40, spread = 60, size = 4) {
    for (let i = 0; i < n && this.particles.length < 3000; i++) {
      const a = this.rng() * Math.PI * 2, v = spread * (0.2 + this.rng());
      this.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, size: size * (0.5 + this.rng()), r: color[0], g: color[1], b: color[2], a0: 0.9, a: 0.9, life: 1.5 + this.rng() * 1.5, maxLife: 3 });
    }
  }
  // Physical properties of a cell type, computed once and cached.
  props(type) {
    let p = this.propsCache.get(type.id);
    if (!p) { p = PH.cellPhysicalProps(type); this.propsCache.set(type.id, p); }
    return p;
  }
  // Fluid state of the dish right now.
  fluid() {
    const eta = PH.mediumViscosity(this.env.mediumId, this.env.temp);
    return { eta, rho: PH.mediumDensity(this.env.mediumId, this.env.temp), temp: this.env.temp };
  }
  // Readouts for the physics panel: Reynolds number, Brownian step, settling rate and shear.
  physicsReport(cell) {
    const F = this.fluid();
    const c = cell || this.cells.find((x) => x.alive);
    if (!c) return { fluid: F };
    const t = this.typeOf(c), p = this.props(t);
    const r = Math.max(0.05, c.r || p.radiusUm);
    const speed = Math.hypot(c.vx || 0, c.vy || 0);
    const D = PH.brownianD(r, F.eta, F.temp);
    return {
      fluid: F, typeId: t.id, radiusUm: r, speedUmS: speed,
      dragPnPerUmS: PH.stokesDrag(r, F.eta),
      reynolds: PH.reynolds(r * 2, Math.max(speed, 1e-6), F.rho, F.eta),
      coastingS: PH.coastingTime(r, p.density, F.eta),
      brownianD: D, brownianPerSecond: PH.rmsDisplacement(D, 1),
      settleUmS: PH.sedimentationVelocity(r, p.density, F.rho, F.eta, Math.max(this.gravityG, 1)),
      pecletSwim: PH.peclet(Math.max(speed, 1e-6), r * 2, D),
      shearPa: this.shearPa,
      shearForcePn: PH.shearForceOnCell(r, this.shearPa),
      stiffnessPa: p.stiffnessPa, massPg: p.massPg, volumeFl: p.volumeFl,
      cortexPa: p.cortexTensionMnM ? PH.laplacePressure(p.cortexTensionMnM, r) : 0,
    };
  }
  physics(dt) {
    const S = this.size, mdt = Math.min(dt, 2);
    const F = this.fluid();
    // Wall shear stress of the current flow band (Poiseuille: τ = 2η·vmax/R).
    this.shearPa = this.flow ? PH.wallShearStress(Math.abs(this.flow.v), this.flow.r, F.eta) : 0;
    for (const c of this.cells) {
      if (c.fixed || c.grabbed || !c.alive && c.deathMode === 'fixed') continue;
      const type = this.typeOf(c);
      const p = type ? this.props(type) : null;
      const r = Math.max(0.05, c.r || (p ? p.radiusUm : 5));
      let mx = c.vx * mdt, my = c.vy * mdt;
      if (this.physicsOn && p) {
        // Brownian motion: √(2D·dt) per axis, with D from Stokes–Einstein. Submicron cells
        // and virions jitter visibly; a 20 µm cell barely moves.
        if (this.brownian) {
          const D = PH.brownianD(r, F.eta, F.temp);
          if (D > 0.02) {
            // a cell held in a cluster diffuses as part of the cluster, not on its own
            const sd = PH.rmsDisplacement(D, mdt) / Math.sqrt(1 + (c.bonded || 0) * 2);
            mx += (this.rng() * 2 - 1) * sd * 1.732;
            my += (this.rng() * 2 - 1) * sd * 1.732;
          }
        }
        // Gravity and buoyancy: Stokes settling. Zero in a dish viewed from above,
        // one g in a vertical tube, thousands in a centrifuge.
        if (this.gravityG > 0) {
          const vs = PH.sedimentationVelocity(r, p.density, F.rho, F.eta, this.gravityG);
          my += vs * mdt;
        }
      }
      if (this.flow && Math.abs(c.y - this.flow.y) < this.flow.r) {
        const u = PH.poiseuilleProfile(c.y - this.flow.y, this.flow.r);
        mx += this.flow.v * u * mdt;
        // Shear detaches adherent cells once the hydrodynamic force beats their bonds
        // (Goldman: F ≈ 32r²τ; one integrin bond holds ≈90 pN).
        if (this.physicsOn && p && !c.detached && p.adhesion > 0 && !c.fixed) {
          const f = PH.shearForceOnCell(r, this.shearPa * u);
          const hold = PH.BOND_FORCE.integrin * (6 + 40 * p.adhesion);
          if (f > hold) { c.detached = true; this.lastDetach = this.time; }
        }
      }
      const lim = Math.max(30, c.r);
      const m = Math.hypot(mx, my); if (m > lim) { mx *= lim / m; my *= lim / m; }
      c.x += mx; c.y += my;
      if (Math.abs(c.vx) + Math.abs(c.vy) > 0) {
        const t = this.typeOf(c);
        if (t.style && [3, 5, 12, 15, 22, 23, 29].includes(t.style.fam)) { let da = Math.atan2(c.vy, c.vx) - c.angle; da = Math.atan2(Math.sin(da), Math.cos(da)); c.angle += da * Math.min(1, mdt * 3); }
      }
      if (this.flow) { if (c.x > S) c.x -= S; if (c.x < 0) c.x += S; }
      if (c.x < c.r) { c.x = c.r; c.heading = Math.PI - c.heading; } if (c.x > S - c.r) { c.x = S - c.r; c.heading = Math.PI - c.heading; }
      if (c.y < c.r) { c.y = c.r; c.heading = -c.heading; } if (c.y > S - c.r) { c.y = S - c.r; c.heading = -c.heading; }
    }
    // Contact mechanics. Overlap is resolved with a stiffness-weighted push: a walled
    // bacterium or a plant cell barely deforms, a red cell gives way easily (AFM moduli
    // span 26 Pa for a red cell to 15 MPa for E. coli). Cells of an adhesive type that are
    // just touching are also pulled together, which is what makes epithelia form sheets.
    for (const c of this.cells) {
      if (c.grabbed || c.r < 0.3) continue;
      const movable = !c.fixed;
      const ct = this.typeOf(c), cp = ct ? this.props(ct) : null;
      const reach = c.r * 2 + 4 + (cp && this.adhesionOn ? c.r * 0.6 : 0);
      // Accumulate the contact-stress tensor so a cell squeezed between neighbours can be
      // deformed. Penetration depth is the weight; the principal axis of the tensor is the
      // direction of greatest compression, and the cell flattens along it (bulges across).
      let Txx = 0, Txy = 0, Tyy = 0, press = 0;
      this.query(c.x, c.y, reach, (o) => {
        if (o === c || o.r < 0.3) return;
        const dx = c.x - o.x, dy = c.y - o.y, d = Math.hypot(dx, dy) || 0.01;
        const minD = (c.r + o.r) * 0.85;
        if (d < minD) {
          const w = minD - d, ux = dx / d, uy = dy / d;
          Txx += w * ux * ux; Txy += w * ux * uy; Tyy += w * uy * uy; press += w;
          let share = 0.25;
          if (this.physicsOn && cp) {
            const ot = this.typeOf(o), op = ot ? this.props(ot) : null;
            // the softer cell yields more: share ∝ E_other/(E_self+E_other)
            if (op) share = 0.5 * op.stiffnessPa / (cp.stiffnessPa + op.stiffnessPa);
          }
          if (movable) { const push = w * (o.fixed ? share * 2 : share); c.x += ux * push; c.y += uy * push; }
        } else if (movable && this.physicsOn && this.adhesionOn && cp && cp.adhesion > 0.3 && !c.detached && c.alive && o.alive) {
          const ot = this.typeOf(o);
          if (ot && ot.group === ct.group && d < minD * 1.35) {
            // Differential adhesion (Steinberg; Foty & Steinberg 2005): cadherins bind
            // homophilically, so like cells stick to like far more strongly than to
            // unlike neighbours. The result is cell sorting — a mixed aggregate relaxes
            // into tissues of one type, with the more cohesive type enveloped by the less.
            const homotypic = o.type === c.type ? 1 : 0.3;
            const pull = (d - minD) * 0.04 * cp.adhesion * (this.adhesionStrengthOf(ot) || 0.3) * homotypic;
            c.x -= (dx / d) * pull; c.y -= (dy / d) * pull;
          }
        }
      });
      // Soft-body deformation. Deformability falls with Young's modulus: a red cell
      // (26 Pa) flattens readily, a walled bacterium or plant cell (>10 MPa) does not.
      if (c.alive && cp) {
        const soft = 1 / (1 + cp.stiffnessPa / 800);
        if (press > 0.02 && soft > 0.03) {
          const tr = Txx + Tyy, diff = Txx - Tyy;
          const aniso = Math.sqrt(diff * diff + 4 * Txy * Txy) / (tr + 1e-6);   // 0..1 directionality
          const compAng = 0.5 * Math.atan2(2 * Txy, diff);                       // max-compression axis
          const strain = Math.min(0.55, soft * (press / (c.r + 1)) * 0.9);
          const target = 1 + strain * aniso;
          c.defAx = (c.defAx || 1) + (target - (c.defAx || 1)) * Math.min(1, mdt * 2);
          c.defAng = compAng + Math.PI / 2;                                      // long axis ⟂ compression
          c.press = press;
        } else {
          c.defAx = (c.defAx || 1) + (1 - (c.defAx || 1)) * Math.min(1, mdt * 1.2); // relax to round
          c.press = 0;
        }
      }
    }
    junctionMechanics(this, mdt);
    wallMechanics(this);
  }
  adhesionStrengthOf(type) { return this.props(type).adhesion; }
  injuryNear(c) { for (const j of this.injuries) if (Math.hypot(c.x - j.x, c.y - j.y) < j.r) return 1; return 0; }
  counts() {
    const live = {}, dead = {};
    for (const c of this.cells) { const m = c.alive ? live : dead; m[c.type] = (m[c.type] || 0) + 1; }
    return { live, dead };
  }
  serialize() {
    const keep = ['id', 'type', 'x', 'y', 'r0', 'angle', 'z', 'seed', 'health', 'alive', 'deadT', 'lysed', 'deathMode', 'atp', 'vm', 'nai', 'ki', 'cli', 'vol', 'sizeF', 'phase', 'phaseT', 'flags', 'resist', 'mutations', 'extraTargets', 'age', 'lifespanS', 'mass', 'dna', 'fixed', 'stains', 'gfp', 'infections', 'sickle', 'detached', 'beatPh', 'dye'];
    return {
      version: 1, time: this.time, size: this.size, nextId: this.nextId, mutationBoost: this.mutationBoost,
      env: this.env.serialize(), flow: this.flow, injuries: this.injuries, immune: this.immune,
      cells: this.cells.map((c) => { const o = {}; for (const k of keep) if (c[k] !== undefined) o[k] = c[k]; return o; }),
      bonds: [...this.bonds.values()].flat().map((b) => ({ a: b.a, b: b.b, type: b.type, age: b.age, rest: b.rest, from: b.from, progress: b.progress })),
      devices: this.devices, walls: this.walls,
    };
  }
  load(s) {
    if (!s || !Array.isArray(s.cells)) throw new Error('Not a valid scene file');
    this.clear();
    this.time = s.time || 0; this.nextId = s.nextId || 1; this.mutationBoost = s.mutationBoost || 1;
    this.env.load(s.env); this.flow = s.flow || null; this.injuries = s.injuries || []; this.immune = s.immune || this.immune;
    for (const o of s.cells) {
      const t = this.reg.cell(o.type); if (!t) continue;
      const c = initCell({ id: o.id, type: o.type, x: o.x, y: o.y }, t, this.rng, {});
      Object.assign(c, o); c.r = c.r0;
      this.cells.push(c); this.byId.set(c.id, c);
      this.nextId = Math.max(this.nextId, c.id + 1);
    }
    this.devices = s.devices || []; this.walls = s.walls || [];
    for (const b of s.bonds || []) {
      const A = this.byId.get(b.a), B = this.byId.get(b.b);
      if (!A || !B) continue;
      const k = b.a < b.b ? b.a + ':' + b.b : b.b + ':' + b.a;
      const arr = this.bonds.get(k) || []; this.bonds.set(k, arr);
      arr.push({ a: b.a, b: b.b, type: b.type, age: b.age, rest: b.rest, from: b.from, progress: b.progress || 0, strength: 0, maturity: 1, open: 1, tension: 0 });
    }
  }
}
export { kill };
