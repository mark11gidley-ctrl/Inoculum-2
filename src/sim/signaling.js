// Intracellular signalling: mechanistic ODE models of the two classic oscillators of
// cell biology. Pure and DOM-free so the accuracy suite can integrate them directly.
//
//  1. Goldbeter (1991, PNAS 88:9107) minimal cascade for the mitotic (cyclin–cdc2)
//     oscillator: cyclin drives cdc2 kinase (MPF), which activates a protease that
//     destroys cyclin — a negative-feedback relaxation oscillator.
//  2. Goldbeter, Dupont & Berridge (1990, PNAS 87:1461) two-pool calcium oscillator:
//     IP3 (set by a Gq agonist) releases Ca²⁺, which triggers further release from
//     internal stores (CICR). Its hallmark is frequency encoding — stronger agonist
//     gives faster spikes, not bigger ones (Berridge, Nature 361:315).

import { clamp } from './models.js';

// ---------------- mitotic oscillator (Goldbeter 1991) ----------------
// State: C = cyclin, M = active cdc2 fraction, X = active protease fraction.
// Default parameters are Goldbeter's, in µM and minutes; period ≈ 35–40 min.
export const GOLDBETER = {
  vi: 0.025, kd: 0.01, vd: 0.25, Kd: 0.02,
  VM1: 3, Kc: 0.5, V2: 1.5, VM3: 1, V4: 0.5,
  K1: 0.005, K2: 0.005, K3: 0.005, K4: 0.005,
};
function mm(num, x, K) { return (num * x) / (K + x); }
export function cyclinDerivs(s, p = GOLDBETER) {
  const { C, M, X } = s;
  const V1 = mm(p.VM1, C, p.Kc); // cyclin activates cdc2
  const V3 = p.VM3 * M;          // active cdc2 activates the protease
  const dC = p.vi - p.vd * X * (C / (p.Kd + C)) - p.kd * C;
  const dM = (V1 * (1 - M)) / (p.K1 + (1 - M)) - (p.V2 * M) / (p.K2 + M);
  const dX = (V3 * (1 - X)) / (p.K3 + (1 - X)) - (p.V4 * X) / (p.K4 + X);
  return { dC, dM, dX };
}
// Integrate the mitotic oscillator. minutes, dt in min. Returns traces + detected period.
export function cyclinOscillator({ minutes = 200, dt = 0.05, p = GOLDBETER, C0 = 0.01, M0 = 0.01, X0 = 0.01 } = {}) {
  let s = { C: C0, M: M0, X: X0 };
  const out = { t: [], C: [], M: [], X: [] };
  const steps = Math.round(minutes / dt);
  for (let i = 0; i <= steps; i++) {
    out.t.push(i * dt); out.C.push(s.C); out.M.push(s.M); out.X.push(s.X);
    const d = cyclinDerivs(s, p);
    s = { C: Math.max(0, s.C + d.dC * dt), M: clamp(s.M + d.dM * dt, 0, 1), X: clamp(s.X + d.dX * dt, 0, 1) };
  }
  out.period = peakPeriod(out.t, out.M, 0.3);
  return out;
}

// ---------------- calcium oscillator (Goldbeter–Dupont–Berridge 1990) ----------------
// State: Z = cytosolic Ca²⁺ (µM), Y = Ca²⁺ in the internal (IP3-insensitive) store (µM).
// beta ∈ [0,1] is the saturation of the IP3 receptor by agonist. Units µM and seconds.
export const GDB = {
  v0: 1, v1: 7.3, VM2: 65, VM3: 500, K2: 1, KR: 2, KA: 0.9, kf: 1, k: 10, n: 2, m: 2, pexp: 4,
};
export function caDerivs(Z, Y, beta, p = GDB) {
  const v2 = p.VM2 * (Z * Z) / (p.K2 * p.K2 + Z * Z);
  const v3 = p.VM3 * (Y ** p.m / (p.KR ** p.m + Y ** p.m)) * (Z ** p.pexp / (p.KA ** p.pexp + Z ** p.pexp));
  const dZ = p.v0 + p.v1 * beta - v2 + v3 + p.kf * Y - p.k * Z;
  const dY = v2 - v3 - p.kf * Y;
  return { dZ, dY, v2, v3 };
}
export function caOscillator({ seconds = 60, dt = 0.002, beta = 0.5, p = GDB, Z0 = 0.1, Y0 = 1.5 } = {}) {
  let Z = Z0, Y = Y0;
  const out = { t: [], Z: [], Y: [] };
  const steps = Math.round(seconds / dt);
  const every = Math.max(1, Math.round(0.02 / dt));
  for (let i = 0; i <= steps; i++) {
    if (i % every === 0) { out.t.push(i * dt); out.Z.push(Z); out.Y.push(Y); }
    const d = caDerivs(Z, Y, beta, p);
    Z = Math.max(0, Z + d.dZ * dt); Y = Math.max(0, Y + d.dY * dt);
  }
  out.period = peakPeriod(out.t, out.Z, 0.6 * Math.max(...out.Z));
  out.freqHz = out.period > 0 ? 1 / out.period : 0;
  return out;
}

// Per-cell calcium stepper used live in the simulation. Keeps c.cai (µM) and c.caStore,
// integrating a few sub-steps per call for stability (the oscillator is stiff at large dt).
// Returns true on the rising edge of a spike. beta is the agonist drive (0..1).
export function stepCaCell(c, beta, dt, p = GDB) {
  if (c.cai === undefined) { c.cai = 0.1; c.caStore = 1.5; c._caHi = false; }
  const sub = 0.01; // 10 ms internal step
  let n = Math.min(40, Math.max(1, Math.ceil(dt / sub)));
  const h = Math.min(dt, 2) / n; // cap: live dt can be large, only track recent calcium
  let spiked = false;
  for (let i = 0; i < n; i++) {
    const d = caDerivs(c.cai, c.caStore, beta, p);
    c.cai = Math.max(0, c.cai + d.dZ * h); c.caStore = Math.max(0, c.caStore + d.dY * h);
    const hi = c.cai > 0.5;
    if (hi && !c._caHi) spiked = true;
    c._caHi = hi;
  }
  return spiked;
}

// ---------------- helpers ----------------
// Mean interval between upward threshold crossings (one estimate of an oscillation period).
export function peakPeriod(t, y, thresh) {
  const crossings = [];
  for (let i = 1; i < y.length; i++) if (y[i - 1] < thresh && y[i] >= thresh) crossings.push(t[i]);
  if (crossings.length < 2) return 0;
  let s = 0; for (let i = 1; i < crossings.length; i++) s += crossings[i] - crossings[i - 1];
  return s / (crossings.length - 1);
}
export function countPeaks(y, thresh) {
  let n = 0; for (let i = 1; i < y.length; i++) if (y[i - 1] < thresh && y[i] >= thresh) n++; return n;
}

// Gq-coupled agonist drive on a cell from its current pharmacology effects, mapped to
// the IP3/β parameter of the calcium oscillator. M3 (muscarinic), H1 (histamine), α1
// (adrenergic) and the generic Gq tag all raise IP3 (Guyton & Hall; Rang & Dale).
export function gqDrive(fx) {
  const a = fx.agonist || {};
  const g = (a.M3 || 0) + (a.H1 || 0) + (a.alpha1 || 0) + (a.Gq || 0) + (a.P2Y1 || 0) * 0.6;
  return clamp(g, 0, 1);
}
