// Pure, DOM-free biophysical / pharmacological models. Every function cites its source model.
import { R, F } from '../data/values.js';

export const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
export const lerp = (a, b, t) => a + (b - a) * t;

// Deterministic RNG (mulberry32) so tests and saved scenes reproduce.
export function makeRng(seed = 12345) {
  let s = seed >>> 0;
  const rng = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  rng.normal = () => {
    const u = Math.max(1e-12, rng());
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rng());
  };
  // Poisson sample (Knuth for small mean, normal approx for large)
  rng.poisson = (m) => {
    if (m <= 0) return 0;
    if (m > 50) return Math.max(0, Math.round(m + Math.sqrt(m) * rng.normal()));
    const L = Math.exp(-m);
    let k = 0, p = 1;
    do { k++; p *= rng(); } while (p > L);
    return k - 1;
  };
  return rng;
}

// ---------- Membrane potentials ----------
// Nernst: E = (RT/zF) ln(out/in)  [mV]
export function nernst(z, cOut, cIn, tempC = 37) {
  const T = tempC + 273.15;
  return ((R * T) / (z * F)) * Math.log(Math.max(cOut, 1e-9) / Math.max(cIn, 1e-9)) * 1000;
}

// Goldman–Hodgkin–Katz voltage equation (monovalent Na, K, Cl) [mV]
export function ghk(perm, ions, tempC = 37) {
  const T = tempC + 273.15;
  const num = perm.k * ions.ko + perm.na * ions.nao + perm.cl * ions.cli;
  const den = perm.k * ions.ki + perm.na * ions.nai + perm.cl * ions.clo;
  return ((R * T) / F) * Math.log(Math.max(num, 1e-9) / Math.max(den, 1e-9)) * 1000;
}

// ---------- Hodgkin–Huxley (1952) squid axon, modern convention (rest ≈ −65 mV) ----------
function vtrap(x, y) { return Math.abs(x / y) < 1e-6 ? y * (1 - x / y / 2) : x / (Math.exp(x / y) - 1); }
export function hhRates(V) {
  return {
    an: 0.01 * vtrap(-(V + 55), 10),
    bn: 0.125 * Math.exp(-(V + 65) / 80),
    am: 0.1 * vtrap(-(V + 40), 10),
    bm: 4 * Math.exp(-(V + 65) / 18),
    ah: 0.07 * Math.exp(-(V + 65) / 20),
    bh: 1 / (1 + Math.exp(-(V + 35) / 10)),
  };
}
export class HHNeuron {
  constructor(o = {}) {
    this.gNa = o.gNa ?? 120; this.gK = o.gK ?? 36; this.gL = o.gL ?? 0.3; // mS/cm²
    this.ENa = o.ENa ?? 50; this.EK = o.EK ?? -77; this.EL = o.EL ?? -54.387; // mV
    this.Cm = 1; // µF/cm²
    this.tempC = o.tempC ?? 6.3;
    this.naBlock = 0; this.kBlock = 0;
    this.reset(o.V0 ?? -65);
  }
  reset(V = -65) {
    this.V = V;
    const r = hhRates(V);
    this.m = r.am / (r.am + r.bm); this.h = r.ah / (r.ah + r.bh); this.n = r.an / (r.an + r.bn);
  }
  // dt in ms, I in µA/cm². Returns membrane currents.
  step(dt, I = 0) {
    const phi = Math.pow(3, (this.tempC - 6.3) / 10);
    const r = hhRates(this.V);
    // exponential-Euler for gates (stable)
    const gate = (x, a, b) => { const tau = 1 / ((a + b) * phi); const inf = a / (a + b); return inf + (x - inf) * Math.exp(-dt / tau); };
    this.m = gate(this.m, r.am, r.bm); this.h = gate(this.h, r.ah, r.bh); this.n = gate(this.n, r.an, r.bn);
    const iNa = this.gNa * (1 - this.naBlock) * this.m ** 3 * this.h * (this.V - this.ENa);
    const iK = this.gK * (1 - this.kBlock) * this.n ** 4 * (this.V - this.EK);
    const iL = this.gL * (this.V - this.EL);
    this.V += (dt * (I - iNa - iK - iL)) / this.Cm;
    return { iNa, iK, iL };
  }
}
// Convenience: run a protocol. stim = [{t0, t1, I}]; returns {t[], V[], iNa[], iK[]}
export function runHH({ duration = 30, dt = 0.01, stim = [{ t0: 5, t1: 6, I: 20 }], naBlock = 0, kBlock = 0, tempC = 6.3, every = 5 } = {}) {
  const n = new HHNeuron({ tempC }); n.naBlock = naBlock; n.kBlock = kBlock;
  const out = { t: [], V: [], iNa: [], iK: [] };
  const steps = Math.round(duration / dt);
  for (let i = 0; i <= steps; i++) {
    const t = i * dt;
    let I = 0;
    for (const s of stim) if (t >= s.t0 && t < s.t1) I += s.I;
    const c = n.step(dt, I);
    if (i % every === 0) { out.t.push(t); out.V.push(n.V); out.iNa.push(c.iNa); out.iK.push(c.iK); }
  }
  return out;
}
// HH voltage clamp: returns peak inward and steady outward current at each step potential
export function hhVoltageClamp(Vsteps, { naBlock = 0, kBlock = 0, tempC = 6.3, dur = 10, dt = 0.01 } = {}) {
  return Vsteps.map((Vc) => {
    const n = new HHNeuron({ tempC }); n.naBlock = naBlock; n.kBlock = kBlock; n.reset(-65);
    let peakIn = 0, last = 0;
    const trace = [];
    for (let t = 0; t < dur; t += dt) {
      n.V = t < 1 ? -65 : Vc;
      const c = n.step(dt, 0);
      n.V = t < 1 ? -65 : Vc;
      const Itot = c.iNa + c.iK + c.iL;
      if (t >= 1) { peakIn = Math.min(peakIn, c.iNa); last = c.iK; }
      trace.push(Itot);
    }
    return { V: Vc, peakNa: peakIn, ssK: last, trace };
  });
}

// ---------- Diffusion (Fick) ----------
// Free-space Green's function of Fick's 2nd law is a Gaussian with variance 2Dt per axis,
// so a separable Gaussian blur with sigma = sqrt(2 D dt) is the exact diffusion update.
export function diffusionSigma(D_um2s, dt_s, dx_um) { return Math.sqrt(2 * D_um2s * dt_s) / dx_um; }
export function msd2D(D, t) { return 4 * D * t; }
export function gaussianBlur2D(src, w, h, sigma, tmp) {
  if (sigma < 0.05) return src;
  if (sigma > Math.max(w, h)) { // fully mixed
    let s = 0; for (let i = 0; i < src.length; i++) s += src[i];
    src.fill(s / src.length); return src;
  }
  const rad = Math.min(Math.ceil(sigma * 3), Math.max(w, h));
  const k = new Float32Array(2 * rad + 1);
  let ks = 0;
  for (let i = -rad; i <= rad; i++) { k[i + rad] = Math.exp((-i * i) / (2 * sigma * sigma)); ks += k[i + rad]; }
  for (let i = 0; i < k.length; i++) k[i] /= ks;
  tmp = tmp || new Float32Array(src.length);
  const refl = (i, n) => { while (i < 0 || i >= n) { if (i < 0) i = -i - 1; if (i >= n) i = 2 * n - i - 1; } return i; }; // no-flux walls
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let s = 0; for (let j = -rad; j <= rad; j++) s += src[y * w + refl(x + j, w)] * k[j + rad];
    tmp[y * w + x] = s;
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let s = 0; for (let j = -rad; j <= rad; j++) s += tmp[refl(y + j, h) * w + x] * k[j + rad];
    src[y * w + x] = s;
  }
  return src;
}

// ---------- Osmosis ----------
// Boyle–van 't Hoff: V/V0 = b + (1−b)·(Osm_in0/Osm_out); b = osmotically inactive fraction.
export function boyleVantHoff(osmIn0, osmOut, b = 0.4) {
  return b + (1 - b) * (osmIn0 / Math.max(osmOut, 1));
}
// Osmolarity of an ideal solution of a salt: c (mM) × i × φ
export function osmOf(cmM, i = 1, phi = 1) { return cmM * i * phi; }
// Plant cell water potential: Ψ = Ψs + Ψp ; Ψs = −cRT (MPa) with c in Osm/L
export function soluteWaterPotential(osm_mOsm, tempC = 20) { return (-(osm_mOsm / 1000) * 0.008314 * (tempC + 273.15)); }

// ---------- Enzymes ----------
export function michaelisMenten(S, Vmax, Km, Ic = 0, Ki = Infinity) {
  const KmApp = Km * (1 + Ic / Ki); // competitive inhibition
  return (Vmax * S) / (KmApp + S);
}
// Temperature: Q10 rise below optimum × thermal denaturation (two-state, logistic)
export function tempActivity(T, { Tref = 37, Q10 = 2, Tm = 50, width = 2 } = {}) {
  return Math.pow(Q10, (T - Tref) / 10) / (1 + Math.exp((T - Tm) / width));
}
export function phActivity(pH, { opt = 7.2, width = 1.2 } = {}) {
  return Math.exp(-(((pH - opt) / width) ** 2));
}

// ---------- Microbial growth ----------
export function monod(S, muMax, Ks) { return (muMax * S) / (Ks + S); }
// Rosso CTMI: γ(T) ∈ [0,1]
export function ctmi(T, Tmin, Topt, Tmax) {
  if (T <= Tmin || T >= Tmax) return 0;
  const num = (T - Tmax) * (T - Tmin) ** 2;
  const den = (Topt - Tmin) * ((Topt - Tmin) * (T - Topt) - (Topt - Tmax) * (Topt + Tmin - 2 * T));
  return clamp(num / den, 0, 1);
}
// Batch culture (lag–log–stationary–death) for OD600. Returns arrays over hours.
export function batchCulture({ hours = 24, dt = 0.02, muMax = 2.08, Ks = 0.02, S0 = 11, Y = 0.5e9, N0 = 1e6, lag = 1.5, death = 0.02, tempFactor = 1, drug = null } = {}) {
  // muMax 1/h (2.08/h ⇔ 20 min doubling); S in mM glucose; Y cells/mL per mM consumed (simplified)
  let N = N0, S = S0, t = 0;
  const out = { t: [], N: [], OD: [], S: [] };
  while (t <= hours + 1e-9) {
    out.t.push(t); out.N.push(N); out.S.push(S); out.OD.push(N / 8e8);
    const adapt = 1 - Math.exp(-Math.max(0, t) / Math.max(lag, 1e-3)); // smooth lag (Baranyi-like)
    const mu = monod(S, muMax * tempFactor, Ks) * adapt;
    const kill = drug ? drug(t) : 0;
    const dN = (mu - (S < 1e-3 ? death : 0) - kill) * N;
    const dS = -(mu * N) / Y;
    N = Math.max(0, N + dN * dt); S = Math.max(0, S + dS * dt); t += dt;
  }
  return out;
}

// ---------- Pharmacology ----------
export function hill(C, EC50, n = 1, Emax = 1) { if (C <= 0) return 0; const c = Math.pow(C, n); return (Emax * c) / (Math.pow(EC50, n) + c); }
// One-compartment PK with first-order absorption (oral/SC/IM) or IV bolus/infusion. Superposition over doses.
// pk: {F, Vd (L), ka (1/h), thalf (h), route}; doses: [{t (h), mg, inf (h, optional)}]; returns mg/L
export function pkConc(t, pk, doses) {
  const ke = Math.LN2 / pk.thalf;
  let C = 0;
  for (const d of doses) {
    const tt = t - d.t;
    if (tt < 0) continue;
    const route = d.route || pk.route || 'oral';
    if (route === 'iv' && d.inf) {
      const k0 = d.mg / d.inf; // mg/h
      if (tt <= d.inf) C += (k0 / (ke * pk.Vd)) * (1 - Math.exp(-ke * tt));
      else C += (k0 / (ke * pk.Vd)) * (1 - Math.exp(-ke * d.inf)) * Math.exp(-ke * (tt - d.inf));
    } else if (route === 'iv') {
      C += (d.mg / pk.Vd) * Math.exp(-ke * tt);
    } else {
      const ka = pk.ka || 1;
      const Fb = pk.F ?? 1;
      if (Math.abs(ka - ke) < 1e-6) C += ((Fb * d.mg) / pk.Vd) * ke * tt * Math.exp(-ke * tt);
      else C += ((Fb * d.mg * ka) / (pk.Vd * (ka - ke))) * (Math.exp(-ke * tt) - Math.exp(-ka * tt));
    }
  }
  return C;
}
export function regimen({ mg, every, n, start = 0, route, inf }) {
  return Array.from({ length: n }, (_, i) => ({ t: start + i * every, mg, route, inf }));
}

// Linear–quadratic radiation survival: S = exp(−n(αd + βd²))
export function lqSurvival(dosePerFx, alpha = 0.3, beta = 0.03, fractions = 1) {
  return Math.exp(-fractions * (alpha * dosePerFx + beta * dosePerFx * dosePerFx));
}

// ---------- Glucose–insulin (Bergman minimal model + simplified β-cell secretion) ----------
// G mg/dL, I µU/mL, X 1/min. p1 = glucose effectiveness, p2, p3 insulin action. Vg dL/kg.
export function glucoseModel(o = {}) {
  const p = {
    p1: 0.03, p2: 0.02, p3: 1.3e-5, Gb: 90, Ib: 10, n: 0.139, gamma: 0.1, beta: 1, Vg: 1.7, wt: 70,
    ...o,
  };
  const st = { G: o.G0 ?? p.Gb, I: o.I0 ?? p.Ib * p.beta, X: 0, t: 0, gut: 0, sc: 0, glucagon: 0 };
  return {
    p, st,
    meal(grams) { st.gut += grams * 1000 * 0.9; }, // mg glucose absorbed (≈90% bioavailable)
    insulinSC(units) { st.sc += units * 1e6; }, // µU in subcutaneous depot
    insulinIV(units) { st.I += (units * 1e6) / (0.12 * p.wt * 10 * 100); }, // into ≈12 L insulin space (dL→mL)
    glucagonDose(mg) { st.glucagon += mg; },
    step(dtMin) {
      const ka = 0.025; // gut absorption 1/min (t½ ≈ 28 min)
      const Ra = ka * st.gut; st.gut -= Ra * dtMin; // mg/min
      const kSC = 0.0116; // regular insulin SC absorption 1/min (peak 2–3 h)
      const scIn = kSC * st.sc; st.sc -= scIn * dtMin;
      const glucagonRa = st.glucagon > 0 ? 3 * p.wt * Math.min(1, st.glucagon) : 0; st.glucagon = Math.max(0, st.glucagon - dtMin / 30);
      // counter-regulation when G < 70 (glucagon, adrenaline) — simplified
      const counter = st.G < 70 && p.beta > 0 ? (70 - st.G) * 0.02 : st.G < 70 ? (70 - st.G) * 0.01 : 0;
      const dG = -(p.p1 + st.X) * st.G + p.p1 * p.Gb + (Ra + glucagonRa) / (p.Vg * p.wt) + counter;
      const secretion = p.beta * p.gamma * Math.max(0, st.G - p.Gb);
      const dI = -p.n * (st.I - p.Ib * p.beta) + secretion + scIn / (0.12 * p.wt * 10 * 100);
      const dX = -p.p2 * st.X + p.p3 * (st.I - p.Ib * p.beta);
      st.G = Math.max(10, st.G + dG * dtMin); st.I = Math.max(0, st.I + dI * dtMin); st.X += dX * dtMin; st.t += dtMin;
      return st;
    },
  };
}

// ---------- Acid–base (Henderson–Hasselbalch bicarbonate open system + phosphate) ----------
const CO2_SOL = 0.03; // mM per mmHg (plasma, 37 °C)
const PK_BICARB = 6.1, PK_PHOS = 6.8;
export function alkalinity(pH, pco2, pi) {
  const hco3 = CO2_SOL * Math.max(pco2, 1e-4) * Math.pow(10, pH - PK_BICARB);
  const hpo4 = pi / (1 + Math.pow(10, PK_PHOS - pH));
  const H = Math.pow(10, -pH) * 1000, OH = Math.pow(10, pH - 14) * 1000;
  return hco3 + hpo4 + OH - H;
}
export function baseAlkalinity(hco3, pi) { return hco3 + pi / (1 + Math.pow(10, PK_PHOS - 7.4)); }
// Solve pH given medium bicarbonate (mM), pCO2 (mmHg), phosphate (mM) and net strong acid added (mM)
export function solvePH(hco3, pco2, pi, acid = 0) {
  const target = baseAlkalinity(hco3, pi) - acid;
  let lo = 0, hi = 14;
  for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (alkalinity(mid, pco2, pi) < target) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}
export function acidForPH(pHtarget, hco3, pco2, pi) { return baseAlkalinity(hco3, pi) - alkalinity(pHtarget, pco2, pi); }
export function hendersonHasselbalch(hco3, pco2) { return PK_BICARB + Math.log10(hco3 / (CO2_SOL * pco2)); }

// ---------- Lab physics ----------
export function rcf(rpm, radiusCm) { return 1.118e-5 * radiusCm * rpm * rpm; }
// Stokes settling velocity (m/s): v = 2/9 (ρp−ρf) g r² / η
export function stokes(radiusM, rhoP, rhoF = 1000, g = 9.81, eta = 1e-3) { return ((2 / 9) * (rhoP - rhoF) * g * radiusM * radiusM) / eta; }
export function beerLambert(eps, pathCm, cM) { return eps * pathCm * cM; }
// Thermal death: log10 reduction = t / D_T, D_T = Dref·10^((Tref−T)/z)
export function logReduction(tMin, T, { Dref = 1.5, Tref = 121, z = 10 } = {}) { return tMin / (Dref * Math.pow(10, (Tref - T) / z)); }
// DNA in agarose: migration ≈ linear in log10(bp) over the resolving range (simplified)
export function gelMigration(bp, { pct = 1, len = 1 } = {}) {
  const lo = Math.log10(100 * pct), hi = Math.log10(12000 / pct);
  return clamp(1 - (Math.log10(bp) - lo) / (hi - lo), 0.02, 0.98) * len;
}
// Kirby–Bauer zone radius from point-source diffusion (Cooper): r² = 4Dt·ln(M/(4πDth·MIC))
export function zoneDiameterMM({ diskUg, mic, D = 6e-6, tCrit = 4, depthCm = 0.4 }) {
  // D ≈ 6e-6 cm²/s: small antibiotics diffuse through 1.5% agar at 2–8 × 10⁻⁶ cm²/s, and this value
  // reproduces the CLSI penicillin zone (≥29 mm) for a fully susceptible S. aureus at MIC 0.02 µg/mL.
  // D in cm²/s, tCrit h, disk content µg, MIC µg/mL → zone diameter mm (disk 6 mm minimum)
  const t = tCrit * 3600;
  const ratio = diskUg / (4 * Math.PI * D * t * depthCm * Math.max(mic, 1e-6));
  if (ratio <= 1) return 6;
  const r = Math.sqrt(4 * D * t * Math.log(ratio)); // cm
  return Math.max(6, r * 20);
}
// PCR yield with efficiency and plateau (logistic)
export function pcrCopies(n0, cycles, eff = 0.95, plateau = 1e12) {
  let N = n0; const out = [N];
  for (let i = 0; i < cycles; i++) { N = N + N * eff * (1 - N / plateau); out.push(N); }
  return out;
}
export function primerTm(seq) {
  const s = seq.toUpperCase();
  const gc = (s.match(/[GC]/g) || []).length, at = (s.match(/[AT]/g) || []).length;
  if (s.length < 14) return 2 * at + 4 * gc; // Wallace rule
  return 64.9 + (41 * (gc - 16.4)) / s.length; // basic Marmur formula
}
// 4-parameter logistic for ELISA standard curves
export function fourPL(x, { a = 0.05, d = 3, c = 100, b = 1.2 } = {}) { return d + (a - d) / (1 + Math.pow(x / c, b)); }
export function inverse4PL(y, { a = 0.05, d = 3, c = 100, b = 1.2 } = {}) { return c * Math.pow((a - d) / (y - d) - 1, 1 / b); }

// ---------- Population dynamics ----------
// Antibiotic: susceptible/resistant subpopulations with mutation, logistic growth, Hill kill, immune clearance
export function infectionStep(st, dtH, { mu = 0.7, K = 1e12, mutRate = 1e-8, cost = 0.9, killS = 0, killR = 0, immune = 0.05 }) {
  const N = st.S + st.R;
  const g = 1 - N / K;
  const mut = mutRate * mu * st.S * Math.max(g, 0);
  const dS = mu * st.S * g - killS * st.S - immune * st.S - mut;
  const dR = mu * cost * st.R * g - killR * st.R - immune * st.R + mut;
  st.S = Math.max(0, st.S + dS * dtH); st.R = Math.max(0, st.R + dR * dtH);
  if (st.S < 1) st.S = 0; if (st.R < 1) st.R = 0;
  return st;
}
// HIV basic viral dynamics (Perelson) with two strains (wild type, resistant) — simplified units
export function hivModel() {
  const p = { lam: 10, d: 0.01, beta: 2.4e-5, delta: 0.7, prod: 1000, c: 23, mut: 3e-5 };
  const st = { T: 1000, Iw: 0, Ir: 0, Vw: 1e-3, Vr: 0, t: 0 };
  return {
    p, st,
    step(dtD, effW = 0, effR = 0) {
      const infW = p.beta * (1 - effW) * st.T * st.Vw, infR = p.beta * (1 - effR) * st.T * st.Vr;
      const toR = infW * p.mut;
      st.T += (p.lam - p.d * st.T - infW - infR) * dtD;
      st.Iw += (infW - toR - p.delta * st.Iw) * dtD;
      st.Ir += (infR + toR - p.delta * st.Ir) * dtD;
      st.Vw += (p.prod * st.Iw - p.c * st.Vw) * dtD;
      st.Vr += (p.prod * 0.8 * st.Ir - p.c * st.Vr) * dtD;
      for (const k of ['T', 'Iw', 'Ir', 'Vw', 'Vr']) st[k] = Math.max(0, st[k]);
      st.t += dtD; return st;
    },
  };
}
// Clonal B-cell response: naive (primary) vs memory (secondary)
export function antibodyResponse({ memory = false, days = 30, dt = 0.02 } = {}) {
  // Simplified clonal model: activated B cells N → plasma cells P → antibody Ab (arbitrary titre units).
  // Primary: naive precursors, ~3.5 d lag (DC→T help), mostly IgM (t½ ≈ 5 d). Secondary: large memory pool,
  // short lag, class-switched high-affinity IgG (t½ ≈ 9 d) secreted at a higher rate.
  const lag = memory ? 0.5 : 3.5, N0 = memory ? 2000 : 10, dAb = memory ? 0.077 : 0.14, sec = memory ? 14 : 1;
  let N = N0, P = 0, Ab = 0, Ag = 100;
  const out = { t: [], Ab: [], Ag: [] };
  for (let t = 0; t <= days + 1e-9; t += dt) {
    out.t.push(t); out.Ab.push(Ab / 1000); out.Ag.push(Ag);
    const active = t > lag && Ag > 0.5;
    N += ((active ? 2.2 : 0) * N * (1 - N / 1e6) * Math.min(1, Ag / 20) - 0.1 * N) * dt; N = Math.max(N, N0);
    P += ((active ? 0.05 * N : 0) - 0.5 * P) * dt;
    Ab += (sec * P - dAb * Ab) * dt;
    Ag = Math.max(0, Ag - (2e-5 * Ab * Ag + 0.3 * Ag) * dt);
  }
  return out;
}

// ---------- Cell cycle ----------
export const MAMMAL_CYCLE = { G1: 11, S: 8, G2: 4, M: 1 }; // h (Alberts Fig. 17-4, 24 h cycle)
export const PHASES = ['G1', 'S', 'G2', 'M'];
export function cycleFractions(c = MAMMAL_CYCLE) {
  const T = c.G1 + c.S + c.G2 + c.M;
  return { G1: c.G1 / T, S: c.S / T, G2: c.G2 / T, M: c.M / T };
}
