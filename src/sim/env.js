// Environment: medium chemistry + 2D concentration grids for added chemicals (Fick diffusion).
import { MEDIA } from '../data/values.js';
import { gaussianBlur2D, diffusionSigma, solvePH, acidForPH, clamp } from './models.js';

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
  }
  setMedium(id) {
    const m = MEDIA[id] || MEDIA.culture;
    this.mediumId = id in MEDIA ? id : 'culture';
    this.m = { ...m };
    this.temp = m.temp; this.pco2 = m.pco2; this.o2 = m.o2; this.glucose = m.glucose; this.acid = 0; this.osmExtra = 0;
    this.dirtyPH = true;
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
    const L = { temp: this.temp, o2: this.o2, glucose: this.glucose, nao: this.m.na, ko: this.m.k, clo: this.m.cl, cao: this.m.ca, osm: this.osm, light: this.light, acid: this.acid, chems: null };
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
    for (const [id, g] of this.grids) {
      const info = this.chemLookup(id) || {};
      const D = info.D ?? 500; // µm²/s
      gaussianBlur2D(g, this.n, this.n, diffusionSigma(D, dt, this.dx), this.tmp);
      const hl = info.halfLife ?? Infinity;
      let k = (isFinite(hl) ? Math.LN2 / hl : 0) + this.perfusion;
      if (k > 0) { const f = Math.exp(-k * dt); for (let i = 0; i < g.length; i++) g[i] *= f; }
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
    return { mediumId: this.mediumId, temp: this.temp, pco2: this.pco2, o2: this.o2, glucose: this.glucose, acid: this.acid, osmExtra: this.osmExtra, light: this.light, perfusion: this.perfusion, grids };
  }
  load(s) {
    this.setMedium(s.mediumId);
    Object.assign(this, { temp: s.temp, pco2: s.pco2, o2: s.o2, glucose: s.glucose, acid: s.acid, osmExtra: s.osmExtra, light: s.light, perfusion: s.perfusion });
    this.grids.clear();
    for (const [k, arr] of Object.entries(s.grids || {})) this.grids.set(k, Float32Array.from(arr));
  }
}
