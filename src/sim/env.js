// Environment: medium chemistry + 2D concentration grids for added chemicals (Fick diffusion).
import { MEDIA } from '../data/values.js';
import { gaussianBlur2D, diffusionSigma, solvePH, acidForPH, clamp } from './models.js';
import { waterViscosity, diffusionAtTemp, mediumViscosity, o2DropPerCell, o2SurfaceExchange, glucoseDropPerCell, glucoseSurfaceExchange, GLUCOSE_D_UM2_S } from './physics.js';

export class Env {
  constructor(size = 2000, n = 48, chemLookup = () => null) {
    this.size = size; this.n = n; this.dx = size / n;
    this.chemLookup = chemLookup;
    this.grids = new Map(); // chemId -> Float32Array (mol/L)
    this.tmp = new Float32Array(n * n);
    this.perfusion = 0; // 1/s exchange with fresh medium (washout)
    this.light = 0; // µmol photons m⁻² s⁻¹ (PAR)
    this.setMedium('culture');
    this.acidGrid = null; this.pHGrid = null; this.dirtyPH = true;
    // Oxygen field, mmHg. Dissolved O₂ diffuses at 2000 µm²/s in water (BioNumbers 104440)
    // and is replenished from the gas phase at the surface. Cells consume it, so a dense
    // cluster digs its own hypoxic core — the Krogh problem, solved by the grid rather than
    // assumed. o2Supply is the surface exchange rate, 1/s.
    // depthUm is how deep the dish is filled: a thin film re-equilibrates with the air in
    // seconds, a 2 mm static dish takes about 15 minutes (k = 2D/L²).
    this.depthUm = 2000;
    this.o2grid = null; this.o2On = true;
    this.o2Supply = o2SurfaceExchange(this.depthUm);
    this.o2PerCell = o2DropPerCell(this.dx, this.depthUm);
    // Glucose field: same treatment as oxygen. Cells eat it where they sit, the bulk
    // medium above the dish refills it, and a dense colony can starve its own middle.
    this.gluGrid = null; this.gluOn = true;
    this.gluSupply = glucoseSurfaceExchange(this.depthUm);
    this.gluPerCell = glucoseDropPerCell(this.dx, this.depthUm);
  }
  setMedium(id) {
    const m = MEDIA[id] || MEDIA.culture;
    this.mediumId = id in MEDIA ? id : 'culture';
    this.m = { ...m };
    this.temp = m.temp; this.pco2 = m.pco2; this.o2 = m.o2; this.glucose = m.glucose; this.acid = 0; this.osmExtra = 0;
    this.dirtyPH = true;
  }
  // ---------- oxygen field ----------
  o2Field() {
    if (!this.o2grid) { this.o2grid = new Float32Array(this.n * this.n); this.o2grid.fill(this.o2); }
    return this.o2grid;
  }
  setDepth(um) {
    this.depthUm = Math.max(20, um);
    this.o2Supply = o2SurfaceExchange(this.depthUm);
    this.o2PerCell = o2DropPerCell(this.dx, this.depthUm);
    this.gluSupply = glucoseSurfaceExchange(this.depthUm);
    this.gluPerCell = glucoseDropPerCell(this.dx, this.depthUm);
  }
  resetO2() { if (this.o2grid) this.o2grid.fill(this.o2); if (this.gluGrid) this.gluGrid.fill(this.glucose); }
  // ---------- glucose field ----------
  gluField() {
    if (!this.gluGrid) { this.gluGrid = new Float32Array(this.n * this.n); this.gluGrid.fill(this.glucose); }
    return this.gluGrid;
  }
  localGlucose(x, y) {
    if (!this.gluOn || !this.gluGrid) return this.glucose;
    const n = this.n;
    const fx = clamp(x / this.dx - 0.5, 0, n - 1.001), fy = clamp(y / this.dx - 0.5, 0, n - 1.001);
    const i = fx | 0, j = fy | 0, tx = fx - i, ty = fy - j;
    const g = this.gluGrid;
    const a = g[j * n + i], b = g[j * n + i + 1], c = g[(j + 1) * n + i], d = g[(j + 1) * n + i + 1];
    return Math.max(0, (a * (1 - tx) + b * tx) * (1 - ty) + (c * (1 - tx) + d * tx) * ty);
  }
  consumeGlucose(x, y, mM) {
    if (!this.gluOn) return;
    const g = this.gluField(), n = this.n;
    const i = clamp(Math.floor(x / this.dx), 0, n - 1), j = clamp(Math.floor(y / this.dx), 0, n - 1);
    const k = j * n + i;
    g[k] = Math.max(0, g[k] - mM);
  }
  stepGlucose(dt) {
    if (!this.gluOn || !this.gluGrid || dt <= 0) return;
    const g = this.gluGrid;
    const D = diffusionAtTemp(GLUCOSE_D_UM2_S, this.temp, mediumViscosity(this.mediumId, this.temp), 25, waterViscosity(25));
    gaussianBlur2D(g, this.n, this.n, diffusionSigma(D, dt, this.dx), this.tmp);
    const f = Math.exp(-this.gluSupply * dt), target = this.glucose;
    for (let i = 0; i < g.length; i++) g[i] = target + (g[i] - target) * f;
  }
  meanGlucose() { if (!this.gluGrid) return this.glucose; let s = 0; for (const v of this.gluGrid) s += v; return s / this.gluGrid.length; }
  minGlucose() { if (!this.gluGrid) return this.glucose; let m = Infinity; for (const v of this.gluGrid) if (v < m) m = v; return m; }
  // Local PO₂ in mmHg at a point.
  localO2(x, y) {
    if (!this.o2On || !this.o2grid) return this.o2;
    const n = this.n;
    const fx = clamp(x / this.dx - 0.5, 0, n - 1.001), fy = clamp(y / this.dx - 0.5, 0, n - 1.001);
    const i = fx | 0, j = fy | 0, tx = fx - i, ty = fy - j;
    const g = this.o2grid;
    const a = g[j * n + i], b = g[j * n + i + 1], c = g[(j + 1) * n + i], d = g[(j + 1) * n + i + 1];
    return Math.max(0, (a * (1 - tx) + b * tx) * (1 - ty) + (c * (1 - tx) + d * tx) * ty);
  }
  // Remove oxygen at a point. mmHgPerS is the cell's consumption spread over one grid square.
  consumeO2(x, y, mmHg) {
    if (!this.o2On) return;
    const g = this.o2Field(), n = this.n;
    const i = clamp(Math.floor(x / this.dx), 0, n - 1), j = clamp(Math.floor(y / this.dx), 0, n - 1);
    const k = j * n + i;
    g[k] = Math.max(0, g[k] - mmHg);
  }
  stepO2(dt) {
    if (!this.o2On || !this.o2grid || dt <= 0) return;
    const g = this.o2grid;
    const D = diffusionAtTemp(2000, this.temp, mediumViscosity(this.mediumId, this.temp), 25, waterViscosity(25));
    gaussianBlur2D(g, this.n, this.n, diffusionSigma(D, dt, this.dx), this.tmp);
    const f = Math.exp(-this.o2Supply * dt), target = this.o2;
    for (let i = 0; i < g.length; i++) g[i] = target + (g[i] - target) * f;
  }
  meanO2() { if (!this.o2grid) return this.o2; let s = 0; for (const v of this.o2grid) s += v; return s / this.o2grid.length; }
  minO2() { if (!this.o2grid) return this.o2; let m = Infinity; for (const v of this.o2grid) if (v < m) m = v; return m; }
  o2HeatBytes() {
    const n = this.n, out = new Uint8Array(n * n);
    const g = this.o2grid; if (!g) { out.fill(255); return out; }
    for (let i = 0; i < g.length; i++) out[i] = clamp((g[i] / 160) * 255, 0, 255);
    return out;
  }
  // ---------- global readouts ----------
  get pH() { return solvePH(this.m.hco3, this.pco2, this.m.pi, this.acid); }
  setPH(target) { this.acid = acidForPH(target, this.m.hco3, this.pco2, this.m.pi); this.dirtyPH = true; }
  baseOsm() { return Math.max(0, this.m.osm + (this.glucose - this.m.glucose)); }
  get osm() { return Math.max(0, this.baseOsm() + this.osmExtra); }
  setOsm(target) { this.osmExtra = target - this.baseOsm(); }
  // ---------- chemical grids ----------
  grid(id) {
    let g = this.grids.get(id);
    if (!g) { g = new Float32Array(this.n * this.n); this.grids.set(id, g); }
    return g;
  }
  // mode: 'drop' (eyedropper, small), 'pipette' (volume-based), 'flood' (uniform), 'gradient' (linear left→right)
  add(id, mode, { x = this.size / 2, y = this.size / 2, conc = 1e-3, radius = 60 } = {}) {
    const g = this.grid(id), n = this.n, dx = this.dx;
    if (mode === 'flood') { for (let i = 0; i < g.length; i++) g[i] += conc; }
    else if (mode === 'gradient') { for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) g[j * n + i] += conc * (i / (n - 1)); }
    else {
      const s2 = 2 * radius * radius;
      // Gaussian spot normalised so the peak equals conc (a drop that has just started to spread)
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        const cx = (i + 0.5) * dx - x, cy = (j + 0.5) * dx - y;
        g[j * n + i] += conc * Math.exp(-(cx * cx + cy * cy) / s2);
      }
    }
    this.dirtyPH = true;
  }
  // Take a substance out of the medium at a point — what a cell does when it absorbs,
  // binds or metabolises something. Returns how much was actually there to take (M).
  consumeChem(id, x, y, molar) {
    const g = this.grids.get(id);
    if (!g || molar <= 0) return 0;
    const n = this.n;
    const i = clamp(Math.floor(x / this.dx), 0, n - 1), j = clamp(Math.floor(y / this.dx), 0, n - 1);
    const k = j * n + i;
    const took = Math.min(g[k], molar);
    g[k] -= took;
    if (id === 'lactate' || this.chemLookup(id)?.acid) this.dirtyPH = true;
    return took;
  }
  clearChem(id) { if (id) this.grids.delete(id); else this.grids.clear(); this.dirtyPH = true; }
  sample(id, x, y) {
    const g = this.grids.get(id);
    if (!g) return 0;
    const n = this.n;
    const fx = clamp(x / this.dx - 0.5, 0, n - 1.001), fy = clamp(y / this.dx - 0.5, 0, n - 1.001);
    const i = fx | 0, j = fy | 0, tx = fx - i, ty = fy - j;
    const a = g[j * n + i], b = g[j * n + i + 1], c = g[(j + 1) * n + i], d = g[(j + 1) * n + i + 1];
    return (a * (1 - tx) + b * tx) * (1 - ty) + (c * (1 - tx) + d * tx) * ty;
  }
  mean(id) { const g = this.grids.get(id); if (!g) return 0; let s = 0; for (const v of g) s += v; return s / g.length; }
  max(id) { const g = this.grids.get(id); if (!g) return 0; let s = 0; for (const v of g) if (v > s) s = v; return s; }
  // Local conditions at a point (all ions mM, osm mOsm/L, glucose mM)
  local(x, y) {
    const L = { temp: this.temp, o2: this.o2On && this.o2grid ? this.localO2(x, y) : this.o2, glucose: this.gluOn && this.gluGrid ? this.localGlucose(x, y) : this.glucose, nao: this.m.na, ko: this.m.k, clo: this.m.cl, cao: this.m.ca, osm: this.osm, light: this.light, acid: this.acid, chems: null };
    if (this.grids.size) {
      L.chems = {};
      let addAcid = 0, buf = 0;
      for (const [id, g] of this.grids) {
        const c = this.sample(id, x, y); // M
        if (c <= 1e-15) continue;
        L.chems[id] = c;
        const info = this.chemLookup(id);
        if (!info) continue;
        const mM = c * 1000;
        if (info.ions) { L.nao += (info.ions.na || 0) * mM; L.ko += (info.ions.k || 0) * mM; L.clo += (info.ions.cl || 0) * mM; L.cao += (info.ions.ca || 0) * mM; }
        if (info.osmI) L.osm += info.osmI * mM;
        if (info.glucose) L.glucose += info.glucose * mM;
        if (info.acid) addAcid += info.acid * mM;
        if (info.buffer) buf += info.buffer * mM;
        if (info.o2) L.o2 += info.o2 * mM;
      }
      L.pH = addAcid || buf ? solvePH(this.m.hco3, this.pco2, this.m.pi + buf, this.acid + addAcid) : this.pH;
    } else L.pH = this.pH;
    return L;
  }
  step(dt) {
    if (dt <= 0) return;
    this.stepO2(dt);
    this.stepGlucose(dt);
    // Stokes–Einstein: tabulated D values are for water at 25 °C, so they scale with T/η.
    // Chilling to 4 °C halves diffusion; a viscous medium slows it much further.
    const eta = mediumViscosity(this.mediumId, this.temp);
    for (const [id, g] of this.grids) {
      const info = this.chemLookup(id) || {};
      const D = diffusionAtTemp(info.D ?? 500, this.temp, eta, 25, waterViscosity(25)); // µm²/s
      const hl = info.halfLife ?? Infinity;
      const k = (isFinite(hl) ? Math.LN2 / hl : 0) + this.perfusion;
      // A substance that is both spreading and being destroyed settles into a gradient with
      // a decay length of √(D·τ). Blurring a whole timestep at once would wash that out, so
      // when one step would spread the field further than a grid square we split it: the
      // variance adds up to the same diffusion, but destruction gets to act in between.
      const passes = Math.min(8, Math.max(1, Math.ceil((diffusionSigma(D, dt, this.dx) ** 2))));
      const sub = dt / passes, fSub = k > 0 ? Math.exp(-k * sub) : 1;
      for (let p = 0; p < passes; p++) {
        gaussianBlur2D(g, this.n, this.n, diffusionSigma(D, sub, this.dx), this.tmp);
        if (fSub !== 1) for (let i = 0; i < g.length; i++) g[i] *= fSub;
      }
      // reactions / interactions
      if (info.neutralizes) {
        const o = this.grids.get(info.neutralizes);
        if (o) for (let i = 0; i < g.length; i++) { const m = Math.min(g[i], o[i]); g[i] -= m; o[i] -= m; }
      }
      let mx = 0; for (let i = 0; i < g.length; i++) if (g[i] > mx) mx = g[i];
      if (mx < 1e-14) this.grids.delete(id);
    }
  }
  // Heatmap bytes (log scale between 1 nM and 1 M) for one chemical
  heatBytes(id) {
    const g = this.grids.get(id), n = this.n;
    const out = new Uint8Array(n * n);
    if (!g) return out;
    for (let i = 0; i < g.length; i++) { const v = g[i]; out[i] = v <= 1e-9 ? 0 : clamp(((Math.log10(v) + 9) / 9) * 255, 0, 255); }
    return out;
  }
  serialize() {
    const grids = {}; for (const [k, g] of this.grids) grids[k] = Array.from(g, (v) => +v.toExponential(4));
    return { mediumId: this.mediumId, depthUm: this.depthUm, temp: this.temp, pco2: this.pco2, o2: this.o2, glucose: this.glucose, acid: this.acid, osmExtra: this.osmExtra, light: this.light, perfusion: this.perfusion, grids };
  }
  load(s) {
    this.setMedium(s.mediumId);
    if (s.depthUm) this.setDepth(s.depthUm);
    Object.assign(this, { temp: s.temp, pco2: s.pco2, o2: s.o2, glucose: s.glucose, acid: s.acid, osmExtra: s.osmExtra, light: s.light, perfusion: s.perfusion });
    this.grids.clear();
    for (const [k, arr] of Object.entries(s.grids || {})) this.grids.set(k, Float32Array.from(arr));
  }
}
