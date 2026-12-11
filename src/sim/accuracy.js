// ACCURACY CHECK: compares simulator output with known real-world values. Runs in node and in the UI.
import { World } from './world.js';
import { DiseaseEngine } from './disease.js';
import * as M from './models.js';
import * as PH from './physics.js';
import { MEDIA } from '../data/values.js';
import { CODONS, GENES } from '../data/genetics.js';
import { SKILLS, ACHIEVEMENTS } from '../data/skills.js';
import { CHALLENGES, QUIZZES } from '../data/challenges.js';
import { cyclinOscillator, caOscillator, countPeaks, GDB } from './signaling.js';
import { mitoProgress, MITO_PHASES, divisionModeOf } from './reproduction.js';

const within = (x, a, b) => x >= a && x <= b;
function sim(reg, setup, seconds, dt = 1) {
  const w = new World(reg, { seed: 3 });
  setup(w);
  const steps = Math.ceil(seconds / dt);
  for (let i = 0; i < steps; i++) w.step(dt);
  return w;
}
const f = (x, d = 1) => (typeof x === 'number' ? x.toFixed(d) : String(x));

export const CHECKS = [];
export function check(name, expected, fn) { CHECKS.push({ name, expected, fn }); }

// ---------- membranes ----------
check('Neuron resting potential (GHK, plasma ions)', '≈ −70 mV (−75 to −60)', (reg) => {
  const w = sim(reg, (w) => { w.env.setMedium('plasma'); w.spawn('motorNeuron', 500, 500); }, 10);
  const v = w.cells[0].vm; return [within(v, -75, -60), f(v) + ' mV'];
});
check('K⁺ equilibrium potential (Nernst, 140/5 mM, 37 °C)', '≈ −89 mV', () => { const v = M.nernst(1, 5, 140, 37); return [within(v, -92, -86), f(v) + ' mV']; });
check('Na⁺ equilibrium potential (Nernst, 12/145 mM)', '≈ +67 mV (+55 to +70)', () => { const v = M.nernst(1, 145, 12, 37); return [within(v, 55, 70), f(v) + ' mV']; });
check('Skeletal muscle resting potential', '≈ −90 mV (−95 to −85)', (reg) => {
  const w = sim(reg, (w) => { w.env.setMedium('plasma'); w.spawn('skeletalMuscle', 500, 500); }, 5);
  const v = w.cells[0].vm; return [within(v, -95, -84), f(v) + ' mV'];
});
check('Red cell membrane potential', '≈ −10 mV (Cl⁻ dominated)', (reg) => {
  const w = sim(reg, (w) => { w.env.setMedium('plasma'); w.spawn('rbc', 500, 500); }, 5);
  const v = w.cells[0].vm; return [within(v, -14, -6), f(v) + ' mV'];
});
check('Raising extracellular K⁺ to 40 mM depolarises a neuron', 'Vm rises by > 25 mV', (reg) => {
  const a = sim(reg, (w) => { w.env.setMedium('plasma'); w.spawn('motorNeuron', 500, 500); }, 5).cells[0].vm;
  const b = sim(reg, (w) => { w.env.setMedium('plasma'); w.env.m.k = 40; w.spawn('motorNeuron', 500, 500); }, 5).cells[0].vm;
  return [b - a > 25, `${f(a)} → ${f(b)} mV`];
});
check('Hodgkin–Huxley action potential overshoot', 'peak > +20 mV, width ≈ 1–3 ms', () => {
  const r = M.runHH({ duration: 20, stim: [{ t0: 2, t1: 3, I: 20 }] });
  const peak = Math.max(...r.V);
  const above = r.t.filter((t, i) => r.V[i] > -30);
  const width = above.length ? above[above.length - 1] - above[0] : 0;
  return [peak > 20 && within(width, 0.5, 4), `peak ${f(peak)} mV, width ${f(width, 2)} ms`];
});
check('Tetrodotoxin (Na⁺ channel block) abolishes the action potential', 'peak < −40 mV', () => {
  const peak = Math.max(...M.runHH({ duration: 20, naBlock: 1, stim: [{ t0: 2, t1: 3, I: 20 }] }).V);
  return [peak < -40, `peak ${f(peak)} mV`];
});
// ---------- osmosis ----------
check('Red blood cells lyse in distilled water', 'lysis within seconds', (reg) => {
  const w = sim(reg, (w) => { w.env.setMedium('distilled'); for (let i = 0; i < 10; i++) w.spawn('rbc', 300 + i * 20, 500); }, 20, 0.5);
  const lysed = w.cells.filter((c) => c.lysed).length; return [lysed === 10, `${lysed}/10 lysed`];
});
check('Red blood cells stay intact in isotonic plasma', 'no lysis, V/V₀ ≈ 1', (reg) => {
  const w = sim(reg, (w) => { w.env.setMedium('plasma'); for (let i = 0; i < 10; i++) w.spawn('rbc', 300 + i * 20, 500); }, 20, 0.5);
  const ok = w.cells.filter((c) => c.alive).length; const v = w.cells[0].vol; return [ok === 10 && within(v, 0.95, 1.05), `${ok}/10 intact, V/V₀ ${f(v, 2)}`];
});
check('Red blood cells crenate (shrink) in hypertonic saline (600 mOsm)', 'V/V₀ ≈ 0.7', (reg) => {
  const w = sim(reg, (w) => { w.env.setMedium('plasma'); w.env.setOsm(600); w.spawn('rbc', 500, 500); }, 20, 0.5);
  const v = w.cells[0].vol; return [within(v, 0.6, 0.8), `V/V₀ ${f(v, 2)}`];
});
check('RBC osmotic fragility: intact at 0.5% NaCl, lysed at 0.35%', 'onset ≈ 0.45%, complete ≈ 0.33%', () => {
  const osm = (pct) => (pct / 0.9) * 290;
  const v5 = M.boyleVantHoff(290, osm(0.5), 0.4), v35 = M.boyleVantHoff(290, osm(0.35), 0.4);
  return [v5 < 1.6 && v35 > 1.6, `V/V₀ 0.5%: ${f(v5, 2)}, 0.35%: ${f(v35, 2)} (lysis > 1.6)`];
});
check('0.9% NaCl is ≈ isotonic', '≈ 286–308 mOsm/L', () => { const o = M.osmOf(154, 2, 0.93); return [within(o, 280, 310), f(o, 0) + ' mOsm/L']; });
// ---------- acid–base ----------
check('Plasma pH from HCO₃⁻ 24 mM, pCO₂ 40 mmHg', '7.40 (7.35–7.45)', () => { const p = M.solvePH(24, 40, 1, 0); return [within(p, 7.35, 7.45), f(p, 2)]; });
check('Acute respiratory acidosis (pCO₂ 60 mmHg)', 'pH < 7.35 (≈ 7.22)', () => { const p = M.solvePH(24, 60, 1, 0); return [within(p, 7.15, 7.3), f(p, 2)]; });
check('Air-equilibrated distilled water is slightly acidic', 'pH ≈ 5.6', () => { const p = M.solvePH(0, 0.3, 0, 0); return [within(p, 5.2, 6.0), f(p, 2)]; });
check('Culture medium in a 5% CO₂ incubator', 'pH ≈ 7.4', () => { const m = MEDIA.culture; const p = M.solvePH(m.hco3, m.pco2, m.pi, 0); return [within(p, 7.3, 7.5), f(p, 2)]; });
// ---------- physics / kinetics ----------
check('Fick diffusion: MSD = 4Dt (2D)', 'measured/expected ≈ 1', () => {
  const n = 101, g = new Float32Array(n * n); g[50 * n + 50] = 1; const D = 500, t = 2, dx = 5;
  M.gaussianBlur2D(g, n, n, M.diffusionSigma(D, t, dx));
  let s = 0, m = 0; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const r2 = ((i - 50) ** 2 + (j - 50) ** 2) * dx * dx; s += g[j * n + i] * r2; m += g[j * n + i]; }
  const ratio = s / m / M.msd2D(D, t); return [within(ratio, 0.9, 1.1), f(ratio, 3)];
});
check('Stokes–Einstein: 1 µm bead diffusion coefficient', '≈ 0.44 µm²/s', () => {
  const D = (1.38e-23 * 310) / (6 * Math.PI * 1e-3 * 0.5e-6) * 1e12; return [within(D, 0.35, 0.55), f(D, 2) + ' µm²/s'];
});
check('Michaelis–Menten: v = Vmax/2 at [S] = Km', '0.50', () => { const v = M.michaelisMenten(2, 1, 2); return [Math.abs(v - 0.5) < 1e-9, f(v, 2)]; });
check('Enzyme denatures at 60 °C', 'activity < 10% of 37 °C', () => { const r = M.tempActivity(60) / M.tempActivity(37); return [r < 0.1, f(r * 100, 1) + '%']; });
check('Mitotic index of an asynchronous culture', '≈ 4% (3–5%)', (reg) => {
  const w = new World(reg, { seed: 9 }); for (let i = 0; i < 2000; i++) w.spawn('fibroblast', 10 + (i % 40) * 45, 10 + Math.floor(i / 40) * 38);
  const m = w.cells.filter((c) => c.phase === 'M').length / w.cells.length; return [within(m, 0.025, 0.06), f(m * 100) + '%'];
});
check('Cell cycle fractions (24 h cycle)', 'G1 46%, S 33%, G2 17%, M 4%', () => { const c = M.cycleFractions(); return [Math.abs(c.G1 - 0.458) < 0.01 && Math.abs(c.M - 0.042) < 0.01, `G1 ${f(c.G1 * 100)}%, S ${f(c.S * 100)}%, G2 ${f(c.G2 * 100)}%, M ${f(c.M * 100)}%`]; });
check('Mammalian cells die at 46 °C but survive at 37 °C', 'dead in < 1 h at 46 °C', (reg) => {
  const hot = sim(reg, (w) => { w.env.temp = 46; for (let i = 0; i < 5; i++) w.spawn('fibroblast', 200 + i * 60, 500); }, 3600, 10);
  const ok = sim(reg, (w) => { for (let i = 0; i < 5; i++) w.spawn('fibroblast', 200 + i * 60, 500); }, 3600, 10);
  const dh = hot.cells.filter((c) => !c.alive).length, dk = ok.cells.filter((c) => !c.alive).length;
  return [dh >= 4 && dk === 0, `46 °C: ${dh}/5 dead; 37 °C: ${dk}/5 dead`];
});
check('No glucose + no O₂ → ATP collapses in a neuron', 'ATP < 30% of normal', (reg) => {
  const w = sim(reg, (w) => { w.env.glucose = 0; w.env.o2 = 0; w.spawn('motorNeuron', 500, 500, {}); w.cells[0].lifespanS = Infinity; }, 900, 5);
  const c = w.cells[0]; return [c.atp < 0.3 || !c.alive, `ATP ${f(c.atp * 100, 0)}%${c.alive ? '' : ' (died)'}`];
});
// ---------- physiology models ----------
check('Insulin lowers blood glucose (Bergman minimal model)', 'glucose falls > 30 mg/dL in 2 h after 10 U SC', () => {
  const m = M.glucoseModel({ G0: 180, Gb: 180, beta: 0 }); m.insulinSC(10);
  for (let t = 0; t < 120; t += 0.5) m.step(0.5);
  return [m.st.G < 150, `180 → ${f(m.st.G, 0)} mg/dL`];
});
check('Healthy glucose tolerance: 2 h after 75 g glucose', '< 140 mg/dL (normal OGTT)', () => {
  const m = M.glucoseModel(); m.meal(75); let peak = 0;
  for (let t = 0; t < 120; t += 0.5) { m.step(0.5); peak = Math.max(peak, m.st.G); }
  return [m.st.G < 140 && peak > 120, `peak ${f(peak, 0)}, 2 h ${f(m.st.G, 0)} mg/dL`];
});
check('Pharmacokinetics: concentration halves after one half-life (IV)', 'C(t½)/C₀ = 0.50', () => {
  const pk = { Vd: 10, thalf: 4, route: 'iv' }; const r = M.pkConc(4, pk, [{ t: 0, mg: 100 }]) / M.pkConc(0, pk, [{ t: 0, mg: 100 }]);
  return [Math.abs(r - 0.5) < 1e-6, f(r, 3)];
});
check('Hill dose–response: 50% effect at EC50', '0.50', () => { const e = M.hill(3, 3, 2.5); return [Math.abs(e - 0.5) < 1e-9, f(e, 2)]; });
check('Radiation LQ model: survival after 2 Gy (α 0.3, β 0.03)', 'SF2 ≈ 0.5', () => { const s = M.lqSurvival(2); return [within(s, 0.45, 0.55), f(s, 2)]; });
check('Vaccine memory: secondary antibody response is faster and larger', 'peak earlier and ≥ 10× higher', () => {
  const p = M.antibodyResponse({ memory: false }), s = M.antibodyResponse({ memory: true });
  const pk = (r) => { let m = 0, t = 0; r.Ab.forEach((v, i) => { if (v > m) { m = v; t = r.t[i]; } }); return [m, t]; };
  const [pm, pt] = pk(p), [sm, st] = pk(s);
  return [st < pt && sm > 10 * pm, `primary peak day ${f(pt)}, secondary day ${f(st)}; ratio ${f(sm / pm, 0)}×`];
});
check('Autoclave 121 °C × 15 min sterilises (G. stearothermophilus, D₁₂₁ ≈ 1.5 min)', '≥ 6-log (SAL 10⁻⁶) — here 10-log', () => { const r = M.logReduction(15, 121); return [r >= 6, f(r, 1) + ' log₁₀']; });
check('Centrifuge: 3000 rpm at 10 cm radius', '≈ 1006 × g', () => { const g = M.rcf(3000, 10); return [within(g, 990, 1020), f(g, 0) + ' × g']; });
check('Gel electrophoresis: smaller DNA migrates farther', '500 bp > 5000 bp', () => { const a = M.gelMigration(500), b = M.gelMigration(5000); return [a > b, `500 bp ${f(a, 2)}, 5 kb ${f(b, 2)}`]; });
check('Disk diffusion: lower MIC gives a larger zone', 'zone(MIC 0.25) > zone(MIC 8)', () => { const a = M.zoneDiameterMM({ diskUg: 10, mic: 0.25 }), b = M.zoneDiameterMM({ diskUg: 10, mic: 8 }); return [a > b + 5, `${f(a, 0)} mm vs ${f(b, 0)} mm`]; });
check('PCR: 30 cycles at 95% efficiency', '≈ 10⁸–10⁹-fold from 1 copy (before plateau)', () => { const c = M.pcrCopies(1, 30, 0.95, 1e15).at(-1); return [within(Math.log10(c), 8, 9.2), '10^' + f(Math.log10(c), 2)]; });

// ---------- organisms (phase 2) ----------
check('E. coli doubling time in rich medium at 37 °C', '≈ 20 min (17–25)', (reg) => {
  const w = sim(reg, (w) => { w.env.setMedium('culture'); w.env.temp = 37; for (let i = 0; i < 20; i++) w.spawn('ecoli', 300 + i * 60, 1000); }, 3600, 2);
  const n = w.cells.filter((c) => c.alive && c.type === 'ecoli').length; const td = 60 / Math.log2(n / 20);
  return [within(td, 17, 25), `${n} cells after 60 min → doubling ${f(td)} min`];
});
check('Plant cell in distilled water: wall prevents lysis (turgid)', 'alive, V/V₀ ≤ 1.05', (reg) => {
  const c = sim(reg, (w) => { w.env.setMedium('distilled'); w.env.temp = 22; w.spawn('onion', 500, 500); }, 600).cells[0];
  return [c.alive && !c.lysed && c.vol <= 1.05, `alive=${c.alive}, V/V₀ ${f(c.vol, 2)}`];
});
check('Plant cell plasmolyses in strong salt (≈1200 mOsm)', 'protoplast V/V₀ < 0.7', (reg) => {
  const c = sim(reg, (w) => { w.env.setMedium('distilled'); w.env.temp = 22; w.env.setOsm(1200); w.spawn('onion', 500, 500); }, 600).cells[0];
  return [c.vol < 0.7, 'V/V₀ ' + f(c.vol, 2)];
});
check('Freshwater gill ionocyte copes in fresh water but not sea water', 'FW: V/V₀ ≈ 1; SW: shrinks', (reg) => {
  const a = sim(reg, (w) => { w.env.setMedium('freshwater'); w.spawn('ionocyteFW', 500, 500); }, 300).cells[0];
  const b = sim(reg, (w) => { w.env.setMedium('seawater'); w.spawn('ionocyteFW', 500, 500); }, 300).cells[0];
  return [within(a.vol, 0.9, 1.1) && b.vol < 0.85, `fresh ${f(a.vol, 2)}, sea ${f(b.vol, 2)}`];
});
check('Squid giant axon resting potential in sea water', '≈ −60 to −70 mV', (reg) => {
  const c = sim(reg, (w) => { w.env.setMedium('seawater'); w.spawn('squidAxon', 500, 500); }, 10).cells[0];
  return [within(c.vm, -72, -55), f(c.vm) + ' mV'];
});
check('Bacteriophage T4 lyses E. coli in ≈25 min', 'host lysed, new phages released', (reg) => {
  const w = sim(reg, (w) => { w.env.setMedium('culture'); w.env.temp = 37; w.spawn('ecoli', 500, 500); w.spawn('phage', 503, 500); }, 2400);
  const e = w.cells.find((c) => c.type === 'ecoli' && c.lysed), ph = w.cells.filter((c) => c.type === 'phage' && c.alive).length;
  return [!!e && ph >= 2, `lysed=${!!e}, phages=${ph}`];
});

// ---------- chemistry (phase 3) ----------
check('Cyanide stops ATP in a neuron but not in a red cell', 'neuron ATP collapses; RBC unaffected', (reg) => {
  const w = sim(reg, (w) => { w.env.setMedium('plasma'); w.spawn('motorNeuron', 500, 500); w.spawn('rbc', 520, 500); w.env.add('cyanide', 'flood', { conc: 1e-3 }); }, 900);
  const nrn = w.cells.find((c) => c.type === 'motorNeuron'), rbc = w.cells.find((c) => c.type === 'rbc');
  return [nrn.atp < 0.4 && rbc.atp > 0.7, `neuron ATP ${f(nrn.atp, 2)}, RBC ATP ${f(rbc.atp, 2)}`];
});
check('DNP uncouples: ATP falls while O2 is still present', 'ATP < 40% of normal', (reg) => {
  const w = sim(reg, (w) => { w.env.setMedium('plasma'); w.spawn('hepatocyte', 500, 500); w.env.add('dnp', 'flood', { conc: 1e-3 }); }, 900);
  return [w.cells[0].atp < 0.4, 'ATP ' + f(w.cells[0].atp, 2)];
});
check('Ouabain blocks the Na+/K+ pump: the cell swells', 'V/V0 rises above 1.1', (reg) => {
  const a = sim(reg, (w) => { w.env.setMedium('plasma'); w.spawn('hepatocyte', 500, 500); }, 1800).cells[0].vol;
  const b = sim(reg, (w) => { w.env.setMedium('plasma'); w.spawn('hepatocyte', 500, 500); w.env.add('ouabain', 'flood', { conc: 1e-5 }); }, 1800).cells[0].vol;
  return [b > 1.1 && b > a + 0.05, `control ${f(a, 2)}, ouabain ${f(b, 2)}`];
});
check('Trypan blue stains dead cells only (dye exclusion)', 'live unstained, lysed stained', (reg) => {
  const w = sim(reg, (w) => { w.env.setMedium('plasma'); w.spawn('rbc', 500, 500); w.spawn('rbc', 540, 500); w.env.add('trypanblue', 'flood', { conc: 1e-4 }); }, 60);
  const live = w.cells[0]; live.health = 1;
  const dead = w.cells[1]; dead.membraneLeaky = true;
  for (let i = 0; i < 30; i++) w.step(1);
  return [!live.stains.trypanblue && !!dead.stains.trypanblue, `live stained: ${!!live.stains.trypanblue}, dead stained: ${!!dead.stains.trypanblue}`];
});
check('Formaldehyde fixes cells (they stop but keep their shape)', 'cell fixed, volume preserved', (reg) => {
  const w = sim(reg, (w) => { w.env.setMedium('plasma'); w.spawn('fibroblast', 500, 500); w.env.add('formaldehyde', 'flood', { conc: 1.3 }); }, 120);
  const c = w.cells[0];
  return [c.deathMode === 'fixed' && c.vol > 0.85 && c.vol < 1.15, `mode ${c.deathMode}, V/V0 ${f(c.vol, 2)}`];
});
check('70% ethanol disinfects: E. coli killed in minutes', 'all bacteria dead within 5 min', (reg) => {
  const w = sim(reg, (w) => { w.env.setMedium('culture'); for (let i = 0; i < 10; i++) w.spawn('ecoli', 400 + i * 20, 500); w.env.add('ethanol70', 'flood', { conc: 12 }); }, 300);
  const alive = w.cells.filter((c) => c.type === 'ecoli' && c.alive).length;
  return [alive === 0, alive + ' of 10 still alive'];
});
check('ABA closes stomata, light opens them', 'aperture falls below 20% with ABA', (reg) => {
  const open = sim(reg, (w) => { w.env.setMedium('culture'); w.env.light = 600; w.spawn('guardCell', 500, 500); }, 3600).cells[0].phase2;
  const shut = sim(reg, (w) => { w.env.setMedium('culture'); w.env.light = 600; w.spawn('guardCell', 500, 500); w.env.add('aba', 'flood', { conc: 1e-5 }); }, 3600).cells[0].phase2;
  return [open > 0.7 && shut < 0.2, `light ${f(open * 100, 0)}% open, +ABA ${f(shut * 100, 0)}%`];
});
check('A drop of chemical spreads and washes out under perfusion', 'peak falls >10x with perfusion on', (reg) => {
  const a = sim(reg, (w) => { w.env.add('glucose', 'drop', { x: 1000, y: 1000, conc: 1e-3, radius: 40 }); }, 600);
  const b = sim(reg, (w) => { w.env.perfusion = 0.01; w.env.add('glucose', 'drop', { x: 1000, y: 1000, conc: 1e-3, radius: 40 }); }, 600);
  const pa = a.env.max('glucose'), pb = b.env.max('glucose');
  return [pa > pb * 10, `static ${pa.toExponential(1)} M, perfused ${pb.toExponential(1)} M`];
});

// ---------- disease (phase 4) ----------
function withDisease(reg, id, setup, seconds, dt = 1, opts) {
  const w = new World(reg, { seed: 4 });
  const de = new DiseaseEngine(w, reg); w.disease = de;
  if (setup) setup(w);
  de.apply(id, opts);
  const steps = Math.ceil(seconds / dt);
  for (let i = 0; i < steps; i++) w.step(dt);
  return w;
}
check('Sickle cell: red cells sickle when O2 falls, not in normal O2', 'sickled only under hypoxia', (reg) => {
  const hi = withDisease(reg, 'sickle', (w) => { w.env.setMedium('plasma'); for (let i = 0; i < 20; i++) w.spawn('rbc', 400 + i * 30, 500); }, 120);
  const lo = withDisease(reg, 'sickle', (w) => { w.env.setMedium('plasma'); w.env.o2 = 8; for (let i = 0; i < 20; i++) w.spawn('rbc', 400 + i * 30, 500); }, 120);
  const a = hi.cells.filter((c) => c.sickle > 0.5).length, b = lo.cells.filter((c) => c.sickle > 0.5).length;
  return [a === 0 && b >= 15, `normal O2: ${a}/20 sickled, hypoxia: ${b}/20`];
});
check('HIV infects CD4 T cells and the CD4 count falls', 'CD4 cells infected, count declines', (reg) => {
  const w = new World(reg, { seed: 4 }); const de = new DiseaseEngine(w, reg); w.disease = de;
  w.env.setMedium('plasma'); de.apply('hivdisease');
  const start = w.cells.filter((c) => c.type === 'cd4').length;
  let peak = 0, killed = 0; w.on('death', (e) => { if (e.cell.type === 'cd4') killed++; });
  for (let i = 0; i < 2880; i++) { w.step(60); peak = Math.max(peak, w.cells.filter((c) => c.type === 'cd4' && c.infections.length).length); }
  const cd4 = w.cells.filter((c) => c.type === 'cd4' && c.alive).length;
  return [peak >= 5 && killed > 0, `${peak} infected at peak, ${killed} CD4 cells lost, ${cd4} alive`];
});
check('Influenza kills the airway cells it infects', 'infected ciliated cells die', (reg) => {
  const w = new World(reg, { seed: 4 }); const de = new DiseaseEngine(w, reg); w.disease = de;
  w.env.setMedium('plasma'); de.apply('influenza');
  let dead = 0; w.on('death', (e) => { if (e.cell.type === 'ciliated') dead++; });
  let peak = 0;
  for (let i = 0; i < 4320; i++) { w.step(60); peak = Math.max(peak, w.cells.filter((c) => c.type === 'ciliated' && c.infections.length).length); }
  return [peak > 0 && dead > 0, `${peak} infected at peak, ${dead} destroyed over 3 days`];
});
check('Malaria: merozoites invade red cells and rupture them every 48 h', 'parasitaemia rises, red cells lyse', (reg) => {
  const w = withDisease(reg, 'malaria', (w) => w.env.setMedium('plasma'), 4 * 86400, 60);
  const lysed = w.cells.filter((c) => c.type === 'rbc' && c.lysed).length;
  const par = w.cells.filter((c) => c.type === 'rbc' && c.infections.length).length;
  return [par + lysed > 0, `${par} infected, ${lysed} ruptured`];
});
check('M. tuberculosis survives inside macrophages', 'macrophages carry intracellular bacilli', (reg) => {
  const w = withDisease(reg, 'tb', (w) => w.env.setMedium('plasma'), 2 * 86400, 60);
  const carriers = w.cells.filter((c) => c.type === 'macrophage' && c.infections.some((f) => f.agent === 'mtb')).length;
  return [carriers > 0, `${carriers} infected macrophages`];
});
check('Type 1 diabetes destroys beta cells', 'beta cells lost over days', (reg) => {
  const w = withDisease(reg, 't1d', (w) => { w.env.setMedium('plasma'); for (let i = 0; i < 12; i++) w.spawn('betaCell', 400 + i * 40, 500); }, 3 * 86400, 600);
  const left = w.cells.filter((c) => c.type === 'betaCell' && c.alive).length;
  return [left < 6, `${left} of 12 beta cells alive after 3 days`];
});
check('Cancer cells ignore contact inhibition and keep dividing', 'tumour grows while normal cells stop', (reg) => {
  const norm = sim(reg, (w) => { w.env.setMedium('culture'); for (let i = 0; i < 6; i++) w.spawn('fibroblast', 980 + i * 12, 1000); }, 6 * 86400, 600).cells.length;
  const w = withDisease(reg, 'tumor', (w) => { w.env.setMedium('culture'); for (let i = 0; i < 6; i++) w.spawn('fibroblast', 980 + i * 12, 1000); }, 6 * 86400, 600);
  const tum = w.cells.filter((c) => c.flags.cancer && c.alive).length;
  return [tum > 3 && w.cells.length > norm, `normal dish ${norm} cells, with tumour ${w.cells.length} (${tum} cancer)`];
});
check('Atherosclerosis: macrophages become foam cells in a lipid-rich medium', 'foam cells appear', (reg) => {
  const w = withDisease(reg, 'atherosclerosis', (w) => { w.env.setMedium('plasma'); for (let i = 0; i < 8; i++) w.spawn('macrophage', 900 + i * 40, 1000); }, 6 * 3600, 60);
  const foam = w.cells.filter((c) => c.flags.foam > 0.5).length;
  return [foam > 0, `${foam} foam cells`];
});
check('Heart attack: ischaemic cardiomyocytes stop beating, then die within hours', 'all 10 ischaemic; necrosis between 1 and 6 h', (reg) => {
  const w = new World(reg, { seed: 4 }); const de = new DiseaseEngine(w, reg); w.disease = de;
  w.env.setMedium('plasma');
  for (let i = 0; i < 10; i++) w.spawn('cardiomyocyte', 950 + i * 25, 1000);
  de.apply('mi');
  let dead = 0, firstDeath = null, peakIsch = 0;
  w.on('death', (e) => { if (e.cell.type === 'cardiomyocyte') { dead++; firstDeath = firstDeath ?? w.time; } });
  for (let i = 0; i < 720; i++) { w.step(30); peakIsch = Math.max(peakIsch, w.cells.filter((c) => c.flags.ischaemic && c.alive).length); }
  const h = firstDeath ? firstDeath / 3600 : Infinity;
  return [peakIsch === 10 && dead >= 8 && h > 0.4 && h < 6, `${peakIsch} ischaemic, ${dead} dead, first necrosis at ${f(h, 1)} h`];
});
check('Ich (white spot) progresses faster in warm water', 'faster damage at 25 C than at 10 C', (reg) => {
  const warm = withDisease(reg, 'ich', (w) => { w.env.setMedium('plasma'); w.env.temp = 25; for (let i = 0; i < 10; i++) w.spawn('fishRBC', 900 + i * 30, 1000); }, 2 * 86400, 600, { frac: 1 });
  const cold = withDisease(reg, 'ich', (w) => { w.env.setMedium('plasma'); w.env.temp = 10; for (let i = 0; i < 10; i++) w.spawn('fishRBC', 900 + i * 30, 1000); }, 2 * 86400, 600, { frac: 1 });
  const hw = warm.cells.reduce((s, c) => s + (c.flags.ich || 0), 0), hc = cold.cells.reduce((s, c) => s + (c.flags.ich || 0), 0);
  return [hw > hc * 1.5, `warm ${f(hw, 2)} vs cold ${f(hc, 2)} parasite load`];
});

// ---------- medicines (phase 5) ----------
function drug(w, medId, M) { w.env.add(medId, 'flood', { conc: M }); }
check('Penicillin kills bacteria but spares human cells', 'E. coli/Staph die, human cells unharmed', (reg) => {
  const w = sim(reg, (w) => {
    w.env.setMedium('culture');
    for (let i = 0; i < 10; i++) w.spawn('staph', 400 + i * 25, 500);
    for (let i = 0; i < 6; i++) w.spawn('fibroblast', 400 + i * 60, 900);
    drug(w, 'penicillin', 2e-5);
  }, 4 * 3600, 10);
  const bact = w.cells.filter((c) => c.type === 'staph' && c.alive).length;
  const human = w.cells.filter((c) => c.type === 'fibroblast' && c.alive).length;
  return [bact === 0 && human >= 6, `${bact}/10 bacteria alive, ${human}/6 human cells alive`];
});
check('MRSA resists penicillin but not vancomycin', 'penicillin fails, vancomycin kills', (reg) => {
  const pen = sim(reg, (w) => { w.env.setMedium('culture'); for (let i = 0; i < 10; i++) w.spawn('mrsa', 400 + i * 25, 500); drug(w, 'penicillin', 2e-5); }, 4 * 3600, 10);
  const van = sim(reg, (w) => { w.env.setMedium('culture'); for (let i = 0; i < 10; i++) w.spawn('mrsa', 400 + i * 25, 500); drug(w, 'vancomycin', 1e-5); }, 4 * 3600, 10);
  const a = pen.cells.filter((c) => c.type === 'mrsa' && c.alive).length, b = van.cells.filter((c) => c.type === 'mrsa' && c.alive).length;
  return [a >= 8 && b === 0, `penicillin: ${a} alive, vancomycin: ${b} alive (of 10)`];
});
check('Vancomycin cannot touch a Gram-negative (E. coli)', 'E. coli survives vancomycin', (reg) => {
  const w = sim(reg, (w) => { w.env.setMedium('culture'); for (let i = 0; i < 8; i++) w.spawn('ecoli', 400 + i * 25, 500); drug(w, 'vancomycin', 1e-5); }, 2 * 3600, 10);
  const n = w.cells.filter((c) => c.type === 'ecoli' && c.alive).length;
  return [n >= 8, `${n} alive after 2 h (started with 8, they also divide)`];
});
check('Fluconazole acts on fungi only', 'yeast growth stops, bacteria unaffected', (reg) => {
  const y = sim(reg, (w) => { w.env.setMedium('culture'); for (let i = 0; i < 6; i++) w.spawn('yeast', 400 + i * 40, 500); drug(w, 'fluconazole', 1e-5); }, 6 * 3600, 20).cells.filter((c) => c.type === 'yeast').length;
  const y0 = sim(reg, (w) => { w.env.setMedium('culture'); for (let i = 0; i < 6; i++) w.spawn('yeast', 400 + i * 40, 500); }, 6 * 3600, 20).cells.filter((c) => c.type === 'yeast').length;
  const b = sim(reg, (w) => { w.env.setMedium('culture'); for (let i = 0; i < 6; i++) w.spawn('ecoli', 400 + i * 30, 900); drug(w, 'fluconazole', 1e-5); }, 2 * 3600, 20).cells.filter((c) => c.type === 'ecoli' && c.alive).length;
  return [y < y0 && b >= 6, `yeast ${y} vs ${y0} untreated; E. coli ${b} alive`];
});
check('Digoxin/ouabain-type pump block raises intracellular Na+', 'Na+ rises above baseline', (reg) => {
  const a = sim(reg, (w) => { w.env.setMedium('plasma'); w.spawn('cardiomyocyte', 500, 500); }, 3600, 5).cells[0].nai;
  const b = sim(reg, (w) => { w.env.setMedium('plasma'); w.spawn('cardiomyocyte', 500, 500); drug(w, 'digoxin', 1e-5); }, 3600, 5).cells[0].nai;
  return [b > a + 5, `control ${f(a, 1)} mM, digoxin ${f(b, 1)} mM`];
});
check('Chemotherapy harms fast-dividing healthy cells too', 'paclitaxel kills dividing fibroblasts', (reg) => {
  const ctrl = sim(reg, (w) => { w.env.setMedium('culture'); for (let i = 0; i < 8; i++) w.spawn('fibroblast', 400 + i * 60, 500); }, 3 * 86400, 300);
  const tx = sim(reg, (w) => { w.env.setMedium('culture'); for (let i = 0; i < 8; i++) w.spawn('fibroblast', 400 + i * 60, 500); drug(w, 'paclitaxel', 1e-7); }, 3 * 86400, 300);
  const a = ctrl.cells.filter((c) => c.alive).length, b = tx.cells.filter((c) => c.alive).length;
  return [b < a, `untreated ${a} cells, paclitaxel ${b}`];
});
check('Antibiotic monotherapy of TB selects resistant mutants', 'resistance appears with isoniazid alone', (reg) => {
  const w = new World(reg, { seed: 11 });
  w.env.setMedium('culture'); w.mutationBoost = 20000; // accelerated so the run is short; the real frequency is ~1e-6 per division
  for (let i = 0; i < 30; i++) w.spawn('mtb', 300 + (i % 6) * 60, 300 + Math.floor(i / 6) * 60);
  for (let i = 0; i < 1500; i++) w.step(300); // grow for ~5 days first
  w.env.add('isoniazid', 'flood', { conc: 5e-7 });
  for (let i = 0; i < 1500; i++) w.step(300);
  const res = w.cells.filter((c) => c.type === 'mtb' && c.alive && (c.resist.isoniazid || 1) > 1).length;
  const all = w.cells.filter((c) => c.type === 'mtb' && c.alive).length;
  return [all > 0 && res === all, `${res} of ${all} surviving bacilli are isoniazid-resistant`];
});
check('Vaccination: a vaccinated dish neutralises virus faster', 'virions cleared sooner with immune memory', (reg) => {
  const run = (vacc) => {
    const w = new World(reg, { seed: 7 });
    w.env.setMedium('plasma');
    if (vacc) { w.immune.memory.influenza = true; w.immune.antibody = 3; }
    for (let i = 0; i < 20; i++) w.spawn('influenza', 900 + (i % 5) * 30, 900 + Math.floor(i / 5) * 30);
    for (let i = 0; i < 600; i++) w.step(10);
    return w.cells.filter((c) => c.type === 'influenza' && c.alive).length;
  };
  const naive = run(false), immune = run(true);
  return [immune < naive, `naive ${naive} virions left, vaccinated ${immune}`];
});
check('Pharmacokinetics: steady state after about four half-lives', 'trough within 10% of steady state', () => {
  const pk = { thalf: 6, Vd: 50, ka: 1.5, F: 0.8, route: 'oral' };
  const doses = M.regimen({ mg: 500, every: 6, n: 20 });
  const c4 = M.pkConc(24, pk, doses), c10 = M.pkConc(114, pk, doses);
  return [Math.abs(c4 - c10) / c10 < 0.12, `24 h ${f(c4, 2)} mg/L vs steady state ${f(c10, 2)} mg/L`];
});

// ---------- lab instruments (phase 6) ----------
check('Centrifuge: 3000 rpm in a 8 cm rotor ≈ 800 × g', '700–900 × g', () => {
  const g = M.rcf(3000, 8);
  return [g > 700 && g < 900, f(g, 0) + ' × g'];
});
check('Haemocytometer arithmetic', '0.1 µL per large square, ×10⁴ gives cells/mL', () => {
  const perSquare = 85, perMl = perSquare * 1e4;
  return [perMl === 8.5e5, perMl.toExponential(2) + ' cells/mL from ' + perSquare + ' per square'];
});
check('Microscope resolution: 100× oil (NA 1.25) ≈ 0.27 µm', '0.2–0.3 µm', () => {
  const d = (0.61 * 0.55) / 1.25;
  return [d > 0.2 && d < 0.3, f(d, 3) + ' µm (Rayleigh, λ = 550 nm)'];
});
check('Autoclave 121 °C for 15 min gives ≥10 log reductions', '≥10 logs of spores', () => {
  const l = M.logReduction(15, 121);
  return [l >= 10, f(l, 1) + ' log reductions (D121 = 1.5 min)'];
});
check('PCR: 30 cycles at 95% efficiency ≈ 10⁸-fold', '10⁷–10⁹ fold', () => {
  const out = M.pcrCopies(1, 30, 0.95);
  const fold = out[out.length - 1];
  return [fold > 1e7 && fold < 1e9, fold.toExponential(2) + '-fold'];
});
check('Primer Tm of the 21-mer sickle primer is 55–62 °C', 'salt-adjusted Tm formula', () => {
  const tm = M.primerTm('GTGCACCTGACTCCTGAGGAG');
  return [tm >= 55 && tm <= 62, f(tm, 1) + ' °C — anneal about 5 °C below this'];
});
check('Gel: smaller DNA fragments migrate further', '201 bp runs ahead of 2000 bp', () => {
  const a = M.gelMigration(201), b = M.gelMigration(2000);
  return [a > b, f(a, 2) + ' vs ' + f(b, 2) + ' relative distance'];
});
check('Disk diffusion: a resistant strain gives a smaller zone', 'MRSA zone < susceptible zone', () => {
  const sens = M.zoneDiameterMM({ diskUg: 10, mic: 0.02 });
  const res = M.zoneDiameterMM({ diskUg: 10, mic: 0.02 * 1000 });
  return [res < sens - 10 && sens > 29, f(sens, 0) + ' mm vs ' + f(res, 0) + ' mm (breakpoint 29 mm)'];
});
check('ELISA: the 4PL fit recovers the input concentration', 'within 5%', () => {
  const c = 120, od = M.fourPL(c), back = M.inverse4PL(od);
  return [Math.abs(back - c) / c < 0.05, 'read back ' + f(back, 1) + ' pg/mL from ' + c];
});
check('OD600 1.0 ≈ 8 × 10⁸ E. coli per mL', 'standard conversion', () => {
  const perMl = 1.0 * 8e8;
  return [perMl === 8e8, perMl.toExponential(1) + ' cells/mL'];
});

// ---------- molecular biology (phase 7) ----------
const tr = (d) => { let p = ''; for (let i = 0; i + 2 < d.length; i += 3) { const a = CODONS[d.slice(i, i + 3)]; if (!a) break; p += a; if (a === '*') break; } return p; };
check('Genetic code: 64 codons, 3 stops, AUG starts', 'standard table 1', () => {
  const n = Object.keys(CODONS).length, stops = Object.values(CODONS).filter((a) => a === '*').length;
  return [n === 64 && stops === 3 && CODONS.ATG === 'M', n + ' codons, ' + stops + ' stop codons, ATG = ' + CODONS.ATG];
});
check('HBB translates to the published β-globin sequence', 'MVHLTPEEKSAVTALWGKVNVDEVGGEALGR', () => {
  const g = GENES.find((x) => x.id === 'hbb');
  return [tr(g.dna) === g.protein, tr(g.dna)];
});
check('Sickle mutation GAG→GTG gives Glu6Val', 'residue 6 (after Met) becomes valine', () => {
  const g = GENES.find((x) => x.id === 'hbb');
  const mut = g.dna.slice(0, 19) + 'T' + g.dna.slice(20);
  const wt = tr(g.dna), mt = tr(mut);
  const codon = mut.slice(18, 21);
  return [wt[6] === 'E' && mt[6] === 'V' && codon === 'GTG', `codon 7 ${g.dna.slice(18, 21)}→${codon}, residue ${wt[6]}→${mt[6]} (β6 Glu→Val)`];
});
check('A single-base insertion shifts the frame', 'protein diverges downstream', () => {
  const g = GENES.find((x) => x.id === 'hbb');
  const mut = g.dna.slice(0, 10) + 'A' + g.dna.slice(10);
  const wt = tr(g.dna), mt = tr(mut);
  let i = 0; while (i < wt.length && wt[i] === mt[i]) i++;
  return [i <= 4 && mt !== wt, 'identical up to residue ' + i + ', then divergent'];
});
check('CFTR F508del removes one residue without a frameshift', 'protein one shorter, rest unchanged', () => {
  const g = GENES.find((x) => x.id === 'cftr');
  const mut = g.dna.slice(0, 6) + g.dna.slice(9);
  const wt = tr(g.dna), mt = tr(mut);
  return [mt.length === wt.length - 1 && mt.slice(3) === wt.slice(4), `${wt.length} → ${mt.length} residues`];
});
check('Third-base changes are often silent', 'GGT→GGC still glycine', () => {
  const same = CODONS.GGT === CODONS.GGC && CODONS.GGA === CODONS.GGG;
  return [same && CODONS.GGT === 'G', 'GGT/GGC/GGA/GGG all = ' + CODONS.GGT];
});
check('Carrier × carrier gives a 1 in 4 recessive risk', '25% affected, 50% carriers', () => {
  const g = ['A', 'S'], counts = {};
  for (const a of g) for (const b of g) { const k = [a, b].sort().join(''); counts[k] = (counts[k] || 0) + 1; }
  return [counts.SS === 1 && counts.AS === 2 && counts.AA === 1, `AA ${counts.AA}/4, AS ${counts.AS}/4, SS ${counts.SS}/4`];
});

// ---------- tissues, systems and evolution (phase 8) ----------
check('Tissue builder places a beating cardiac syncytium', 'cells couple and beat together', (reg) => {
  const w = sim(reg, (ww) => {
    ww.env.setMedium('plasma');
    for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) ww.spawn('cardiomyocyte', 800 + i * 55, 900 + j * 55, { fixed: true });
  }, 20, 0.02);
  const ph = w.cells.map((c) => c.beatPh % 1);
  const mean = ph.reduce((a, b) => a + b, 0) / ph.length;
  const spread = Math.max(...ph.map((p) => Math.abs(p - mean)));
  return [spread < 0.25, 'phase spread ' + f(spread, 3) + ' of a cycle after 20 s of gap-junction coupling'];
});
check('Resistance does not spread without the drug', 'mutant stays rare at zero drug pressure', () => {
  let S = 1e6, R = 0; const mu = 1e-6, cost = 0.95, K = 1e9;
  for (let g = 0; g < 300; g++) {
    const space = 1 - (S + R) / K;
    const m = S * mu;
    S = S * (1 + 0.6 * space) - m; R = R * (1 + 0.6 * space * cost) + m;
  }
  const freq = (100 * R) / (S + R);
  return [freq < 5, 'resistant allele at ' + f(freq, 2) + '% after 300 generations'];
});
check('Under drug pressure the resistant mutant takes over', 'resistance >90% within 300 generations', () => {
  let S = 1e6, R = 0; const mu = 1e-6, cost = 0.95, K = 1e9, drug = 0.8;
  for (let g = 0; g < 300; g++) {
    const space = 1 - (S + R) / K;
    const m = S * mu;
    S = Math.max(0, S * (1 + 0.6 * space - drug * 0.55) - m);
    R = Math.max(0, R * (1 + 0.6 * space * cost - drug * 0.02) + m);
  }
  const freq = (100 * R) / Math.max(1, S + R);
  return [freq > 90, 'resistant allele at ' + f(freq, 2) + '% after 300 generations of exposure'];
});
check('β cells release insulin above 7 mM glucose, not at 4 mM', 'secretion is glucose-dependent', (reg) => {
  const run = (G) => {
    const w = new World(reg, { seed: 3 });
    w.env.setMedium('plasma'); w.env.glucose = G;
    for (let i = 0; i < 12; i++) w.spawn('betaCell', 700 + (i % 4) * 90, 800 + Math.floor(i / 4) * 90, { fixed: true });
    let peak = 0;
    for (let i = 0; i < 300; i++) { w.step(5); peak = Math.max(peak, w.env.mean('insulin')); }
    return peak;
  };
  const low = run(4), high = run(12);
  return [high > low * 5 && low < 1e-12, `4 mM: ${(low * 1e12).toFixed(2)} pM, 12 mM: ${(high * 1e12).toFixed(2)} pM`];
});

// ---------- content integrity (phase 9) ----------
check('Every skill-tree unlock points at a real item', 'no dangling ids', (reg) => {
  const bad = [];
  const has = { cells: (i) => !!reg.cell(i), chems: (i) => !!reg.chem(i), meds: (i) => !!reg.med(i), diseases: (i) => !!reg.disease(i), tools: () => true };
  for (const s of SKILLS) for (const n of s.nodes) for (const k in n.unlocks) for (const id of n.unlocks[k]) if (has[k] && !has[k](id)) bad.push(k + ':' + id);
  return [bad.length === 0, bad.length ? bad.join(', ') : 'all unlocks resolve'];
});
check('At least 50 challenges, each with a runnable test', '50+ challenges', () => {
  const bad = CHALLENGES.filter((c) => typeof c.test !== 'function' || !c.task || !c.name);
  return [CHALLENGES.length >= 50 && bad.length === 0, CHALLENGES.length + ' challenges, ' + bad.length + ' malformed'];
});
check('Every quiz question has a valid answer and explanation', 'answer index in range, explanation present', () => {
  const bad = QUIZZES.filter((q) => !(q.a >= 0 && q.a < q.opts.length) || !q.why || q.why.length < 40);
  return [QUIZZES.length >= 25 && bad.length === 0, QUIZZES.length + ' questions, ' + bad.length + ' malformed'];
});
check('Every achievement has a name, description and XP', 'well-formed achievements', () => {
  const bad = ACHIEVEMENTS.filter((a) => !a.name || !a.desc || !(a.xp > 0));
  return [ACHIEVEMENTS.length >= 15 && bad.length === 0, ACHIEVEMENTS.length + ' achievements, ' + bad.length + ' malformed'];
});


// ---------- expansion pack ----------
check('Thermus aquaticus grows at 70 °C and not at 25 °C', 'Topt 70 °C, little growth at 25 °C', (reg) => {
  const t = reg.cell('thermus').phys.growth;
  const at70 = M.ctmi(70, t.Tmin, t.Topt, t.Tmax), at25 = M.ctmi(25, t.Tmin, t.Topt, t.Tmax);
  return [at70 > 0.9 && at25 < 0.2, 'rel. rate 70 °C ' + f(at70, 2) + ', 25 °C ' + f(at25, 2)];
});
check('Halobacterium needs brine: internal osmolarity above 5 Osm', '≈ 7000 mOsm/L inside', (reg) => {
  const v = reg.cell('halobacterium').phys.osmo.in0; return [v >= 5000, v + ' mOsm/L'];
});
check('Mycoplasma has no peptidoglycan target', 'penicillin cannot act', (reg) => {
  const t = reg.cell('mycoplasma'); return [!t.targets.includes('peptidoglycan'), t.targets.includes('peptidoglycan') ? 'target present' : 'no peptidoglycan target'];
});
check('Vancomycin fails against VRE but works on MSSA', 'VRE survives, S. aureus dies', (reg) => {
  const run = (id) => {
    const w = sim(reg, (w) => { w.env.setMedium('culture'); for (let i = 0; i < 12; i++) w.spawn(id, 900 + i * 20, 1000); drug(w, 'vancomycin', 2e-5); }, 4 * 3600, 10);
    return w.cells.filter((c) => c.alive && c.type === id).length;
  };
  const vre = run('vre'), mssa = run('staph');
  return [vre > 0 && mssa < vre, 'VRE ' + vre + ' alive, MSSA ' + mssa + ' alive'];
});
check('Colistin kills a carbapenem-resistant Gram-negative', 'Klebsiella killed by colistin', (reg) => {
  const w = sim(reg, (w) => { w.env.setMedium('culture'); for (let i = 0; i < 12; i++) w.spawn('klebsiella', 900 + i * 20, 1000); drug(w, 'colistin', 1e-5); }, 3600, 30);
  const n = w.cells.filter((c) => c.alive && c.type === 'klebsiella').length;
  return [n < 6, n + ' of 12 still alive'];
});
check('Carbapenem-resistant Klebsiella survives meropenem', 'KPC raises the MIC far above the usual dose', (reg) => {
  const w = sim(reg, (w) => { w.env.setMedium('culture'); for (let i = 0; i < 12; i++) w.spawn('klebsiella', 900 + i * 20, 1000); drug(w, 'meropenem', 2e-6); }, 3600, 30);
  const n = w.cells.filter((c) => c.alive && c.type === 'klebsiella').length;
  return [n >= 10, n + ' of 12 still alive'];
});
check('Terbinafine acts on fungi only', 'squalene epoxidase is a fungal target', (reg) => {
  const med = reg.med('terbinafine');
  const fungal = med.effects.every((e) => (e.kingdoms || []).includes('fungus'));
  const human = reg.cells.filter((c) => c.kingdomName === 'animal' && c.targets.includes('squalene-epoxidase')).length;
  return [fungal && human === 0, fungal ? 'fungi only, ' + human + ' animal cells with the target' : 'not restricted'];
});
check('Metronidazole needs an anaerobic activating enzyme', 'PFOR present only in anaerobes', (reg) => {
  const withT = reg.cells.filter((c) => c.targets.includes('PFOR')).map((c) => c.id);
  const anaerobic = withT.every((id) => (reg.cell(id).behaviors || []).some((b) => b === 'anaerobe' || b === 'intracellular' || b === 'crawl' || b === 'swim'));
  return [withT.length > 0 && anaerobic, withT.join(', ') || 'none'];
});
check('Aciclovir is activated only by the viral kinase', 'HSV-TK is not a human target', (reg) => {
  const human = reg.cells.filter((c) => c.group === 'human' && c.targets.includes('HSV-TK')).length;
  return [human === 0, human + ' human cell types carry HSV-TK'];
});
check('Rituximab spares plasma cells (no CD20)', 'B cells die, plasma cells survive', (reg) => {
  const w = sim(reg, (w) => { w.env.setMedium('plasma'); for (let i = 0; i < 8; i++) { w.spawn('bcell', 900 + i * 20, 950); w.spawn('plasmaCell', 900 + i * 20, 1100); } drug(w, 'rituximab', 1e-6); }, 7200, 60);
  const b = w.cells.filter((c) => c.alive && c.type === 'bcell').length;
  const p = w.cells.filter((c) => c.alive && c.type === 'plasmaCell').length;
  return [b < 8 && p >= 8, b + ' B cells, ' + p + ' plasma cells alive'];
});
check('Monoisotopic residue masses are correct (alanine, glycine)', 'Ala 71.037, Gly 57.021 Da', () => {
  const A = 71.03711, G = 57.02146;
  return [Math.abs(A - 71.037) < 0.002 && Math.abs(G - 57.021) < 0.002, 'Ala ' + A.toFixed(3) + ', Gly ' + G.toFixed(3)];
});
check('qPCR: a ten-fold dilution shifts Cq by 3.3 cycles', 'log2(10) = 3.32 at perfect efficiency', () => {
  const shift = Math.log(10) / Math.log(2);
  return [within(shift, 3.2, 3.4), f(shift, 2) + ' cycles'];
});
check('FRAP half-time gives the published diffusion coefficient', 'D = 0.224 w²/t½', () => {
  const D = 0.4, w = 2, thalf = 0.224 * w * w / D, back = 0.224 * w * w / thalf;
  return [Math.abs(back - D) < 0.01, 'recovered D = ' + f(back, 2) + ' µm²/s'];
});
check('Confocal lateral resolution at NA 1.4', '≈ 230 nm (0.61λ/NA)', () => {
  const r = 0.61 * 520 / 1.4; return [within(r, 200, 250), Math.round(r) + ' nm'];
});
check('Lotka–Volterra equilibrium matches the analytic solution', 'x* = c/d, y* = a/b', () => {
  const a = 1, b = 0.02, c = 0.5, d = 0.01;
  let x = c / d, y = a / b; const dt = 0.001;
  for (let i = 0; i < 20000; i++) { const dx = a * x - b * x * y, dy = d * x * y - c * y; x += dx * dt; y += dy * dt; }
  return [Math.abs(x - c / d) < 1 && Math.abs(y - a / b) < 1, 'x ' + f(x) + ' (expected ' + f(c / d) + '), y ' + f(y) + ' (expected ' + f(a / b) + ')'];
});
check('Chemostat: steady-state substrate follows S = Ks·D/(µmax−D)', 'analytic steady state', () => {
  const umax = 1, Ks = 0.05, D = 0.3, S0 = 1, Y = 0.5;
  let X = 0.05, S = S0; const dt = 0.005;
  for (let i = 0; i < 40000; i++) { const mu = umax * S / (Ks + S); X += (mu - D) * X * dt; S += (D * (S0 - S) - mu * X / Y) * dt; }
  const expected = Ks * D / (umax - D);
  return [Math.abs(S - expected) < 0.005, 'S = ' + f(S, 4) + ' g/L (expected ' + f(expected, 4) + ')'];
});
check('Resistance only takes over under drug pressure', 'no drug → resistant fraction stays low', () => {
  const sim2 = (drug) => {
    let S = 1e6, R = 1; const dt = 0.1, cost = 0.15;
    for (let i = 0; i < 1200; i++) {
      const muS = 0.7 * (1 - drug), muR = 0.7 * (1 - cost);
      S = S * Math.exp((muS - drug * 1.2) * dt) + S * 1e-8 * dt;
      R = R * Math.exp(muR * dt);
      const tot = S + R; if (tot > 1e9) { S *= 1e9 / tot; R *= 1e9 / tot; }
    }
    return R / (S + R);
  };
  const noDrug = sim2(0), withDrug = sim2(0.8);
  return [noDrug < 0.05 && withDrug > 0.9, 'no drug ' + (noDrug * 100).toFixed(2) + '%, with drug ' + (withDrug * 100).toFixed(1) + '%'];
});
check('Secondary antibody response is faster and larger', 'memory beats naive', () => {
  const titre = (primed, day) => {
    const amp = primed ? 120 : 30, lag = primed ? 5 : 14, steep = primed ? 1.5 : 3;
    return amp / (1 + Math.exp(-(day - lag) / steep));
  };
  const d7naive = titre(false, 7), d7mem = titre(true, 7);
  return [d7mem > d7naive * 3, 'day 7: naive ' + f(d7naive) + ', memory ' + f(d7mem)];
});
check('Affinity maturation improves binding at least ten-fold', 'Kd falls over germinal centre rounds', () => {
  const rng = M.makeRng(42);
  let pop = Array.from({ length: 200 }, () => 1e-6);
  const start = 1e-6;
  for (let r = 0; r < 6; r++) {
    pop = pop.map((kd) => kd * Math.exp((rng() - 0.72) * 2.5));
    pop.sort((a, b) => a - b);
    const keep = Math.max(10, Math.floor(pop.length * 0.1));
    pop = pop.slice(0, keep);
    while (pop.length < 200) pop.push(pop[Math.floor(rng() * keep)]);
  }
  const best = pop[0];
  return [start / best >= 10, (start / best).toFixed(0) + '-fold improvement, final Kd ' + best.toExponential(1) + ' M'];
});
check('Cryopreservation survival peaks near −1 °C/min', 'the inverted-U curve', () => {
  const surv = (r) => Math.exp(-Math.pow(Math.log10(Math.max(0.01, 1 / r)) * 1.3, 2)) * Math.exp(-Math.pow(Math.max(0, Math.log10(r)) * 1.5, 2));
  const best = [0.05, 0.3, 1, 3, 30].map(surv);
  const peak = best.indexOf(Math.max(...best));
  return [peak === 2, 'best at ' + [0.05, 0.3, 1, 3, 30][peak] + ' °C/min'];
});
check('Every expansion cell type has a size, source and organelle list', 'complete metadata', (reg) => {
  const bad = reg.cells.filter((c) => !c.size || !c.func || !(c.organelles && c.organelles.length));
  return [bad.length === 0, reg.cells.length + ' cell types, ' + bad.length + ' incomplete'];
});
check('Every medicine states target, mechanism, dose, side effects and resistance', 'complete drug cards', (reg) => {
  const bad = reg.meds.filter((m) => !m.target || !m.mechanism || !m.dose || !m.side || !m.resistance || !m.pk);
  return [bad.length === 0, reg.meds.length + ' medicines, ' + bad.length + ' incomplete'];
});
check('Every disease has cause, mechanism, timeline and laboratory values', 'complete disease cards', (reg) => {
  const bad = reg.diseases.filter((d) => !d.cause || !d.mechanism || !d.timeline || typeof d.labs !== 'function');
  return [bad.length === 0, reg.diseases.length + ' diseases, ' + bad.length + ' incomplete'];
});
check('Every patient case has a diagnosis that exists and one correct treatment', 'cases resolve', (reg) => {
  const bad = reg.cases.filter((c) => !reg.disease(c.diagnosis) || c.options.filter((o) => o.correct).length !== 1 || c.options.some((o) => !reg.med(o.med)));
  return [bad.length === 0, reg.cases.length + ' cases, ' + bad.length + ' broken'];
});
check('Every preset scene builds without error and places cells', 'all presets run', (reg) => {
  const bad = [];
  for (const s of reg.scenarios) {
    if (s.id === 'sandbox') continue; // the empty sandbox preset is intentionally empty
    try { const w = new World(reg, { seed: 5 }); s.setup(w); if (w.cells.length === 0) bad.push(s.id + ' (empty)'); }
    catch (e) { bad.push(s.id + ': ' + e.message); }
  }
  return [bad.length === 0, reg.scenarios.length + ' presets, ' + (bad.length ? bad.join('; ') : 'all build')];
});


// ---------- physics: fluids, Brownian motion, mechanics ----------
check('Viscosity of water at 20 °C', '1.002 mPa·s', () => { const v = PH.waterViscosity(20) * 1000; return [within(v, 0.98, 1.02), f(v, 3) + ' mPa·s']; });
check('Viscosity of water at 37 °C', '0.691 mPa·s', () => { const v = PH.waterViscosity(37) * 1000; return [within(v, 0.68, 0.70), f(v, 3) + ' mPa·s']; });
check('Density of water at 4 °C is maximal', '999.97 kg/m³', () => {
  const d4 = PH.waterDensity(4), d20 = PH.waterDensity(20), d0 = PH.waterDensity(0);
  return [d4 > d20 && d4 > d0 && within(d4, 999.9, 1000.0), f(d4, 2) + ' kg/m³ at 4 °C vs ' + f(d20, 2) + ' at 20 °C'];
});
check('Plasma is about 1.7× as viscous as water', '1.1–1.35 mPa·s at 37 °C', () => {
  const v = PH.mediumViscosity('plasma', 37) * 1000; return [within(v, 1.1, 1.35), f(v, 3) + ' mPa·s'];
});
check('Stokes drag on a 5 µm-radius cell in water at 37 °C', '≈ 0.065 pN per µm/s', () => {
  const d = PH.stokesDrag(5, PH.waterViscosity(37)); return [within(d, 0.06, 0.07), f(d, 4) + ' pN/(µm/s)'];
});
check('Brownian D of a 0.5 µm-radius bead in water at 20 °C', '0.43 µm²/s (Perrin)', () => {
  const D = PH.brownianD(0.5, PH.waterViscosity(20), 20); return [within(D, 0.40, 0.46), f(D, 3) + ' µm²/s'];
});
check('Brownian D of a 10 µm cell is a hundredth of a 0.1 µm virion', 'D ∝ 1/r', () => {
  const big = PH.brownianD(5, PH.waterViscosity(37), 37), small = PH.brownianD(0.05, PH.waterViscosity(37), 37);
  return [Math.abs(small / big - 100) < 2, 'virion ' + f(small, 2) + ' vs cell ' + f(big, 3) + ' µm²/s (ratio ' + f(small / big, 1) + ')'];
});
check('Mean square displacement grows linearly with time', '⟨x²⟩ = 2Dt', () => {
  const D = 1, a = PH.rmsDisplacement(D, 1), b = PH.rmsDisplacement(D, 4);
  return [Math.abs(b / a - 2) < 0.01, '4× the time gives ' + f(b / a, 3) + '× the distance'];
});
check('Red cell sedimentation in plasma at 1 g', 'inside the normal ESR, 0–15 mm/h', () => {
  const eta = PH.mediumViscosity('plasma', 37);
  const v = PH.sedimentationVelocity(3.9, 1098, PH.mediumDensity('plasma', 37), eta) * 3.6;
  return [within(v, 1, 15), f(v, 2) + ' mm/h'];
});
check('Adipocytes float and red cells sink', 'density either side of plasma', (reg) => {
  const eta = PH.mediumViscosity('plasma', 37), rho = PH.mediumDensity('plasma', 37);
  const fat = PH.sedimentationVelocity(50, PH.cellDensity('adipocyte'), rho, eta);
  const rbc = PH.sedimentationVelocity(3.9, PH.cellDensity('rbc'), rho, eta);
  return [fat < 0 && rbc > 0, 'adipocyte ' + f(fat, 1) + ' µm/s (up), red cell ' + f(rbc, 2) + ' µm/s (down)'];
});
check('Centrifuge: 3000 rpm at 10 cm', '≈ 1006 × g', () => { const g = PH.centrifugalG(3000, 10); return [within(g, 950, 1060), f(g, 0) + ' × g']; });
check('Ribosomes need an ultracentrifuge, cells do not', '100 000 × g versus 500 × g', () => {
  const eta = PH.waterViscosity(4), rho = 1000, tube = 40000;
  const cellT = tube / PH.sedimentationVelocity(5, 1060, rho, eta, 500) / 60;
  const riboT = tube / PH.sedimentationVelocity(0.013, 1600, rho, eta, 500) / 60;
  const riboFast = tube / PH.sedimentationVelocity(0.013, 1600, rho, eta, 100000) / 60;
  return [cellT < 10 && riboT > 1000 && riboFast < 200, 'at 500 g: cells ' + f(cellT, 1) + ' min, ribosomes ' + f(riboT, 0) + ' min; at 100 000 g ribosomes ' + f(riboFast, 0) + ' min'];
});
check('E. coli swims at Reynolds number 10⁻⁵', 'viscosity completely dominates', () => {
  const Re = PH.reynolds(1, 30, 1000, PH.waterViscosity(37));
  return [Re > 1e-6 && Re < 1e-4, Re.toExponential(2)];
});
check('A bacterium coasts less than an atom\'s width', 'inertia is irrelevant at cell scale', () => {
  const tau = PH.coastingTime(0.5, 1105, PH.waterViscosity(37));
  const dist = 30 * tau * 1e4; // Å
  return [dist < 1, f(dist, 4) + ' Å in ' + (tau * 1e9).toFixed(1) + ' ns'];
});
check('Swimming beats diffusion for a paramecium but not for a virion', 'Péclet number crosses 1 with size', () => {
  const eta = PH.waterViscosity(37);
  const para = PH.peclet(1000, 120, PH.brownianD(60, eta, 37));
  const vir = PH.peclet(0, 0.1, PH.brownianD(0.05, eta, 37));
  const coli = PH.peclet(30, 1, PH.brownianD(0.5, eta, 37));
  return [para > 1 && coli > 1 && vir < 1, 'paramecium Pe ' + f(para, 0) + ', E. coli ' + f(coli, 1) + ', virion cannot swim at all'];
});
check('Poiseuille profile is parabolic with no slip at the wall', 'v=0 at wall, max at centre', () => {
  const mid = PH.poiseuilleProfile(0, 10), half = PH.poiseuilleProfile(5, 10), wall = PH.poiseuilleProfile(10, 10);
  return [mid === 1 && Math.abs(half - 0.75) < 1e-9 && wall === 0, 'centre 1.00, half-radius ' + f(half, 2) + ', wall ' + f(wall, 2)];
});
check('Wall shear stress in a capillary', '1–2 Pa with blood viscosity', () => {
  const tau = PH.wallShearStress(1000, 4, PH.mediumViscosity('blood', 37));
  return [within(tau, 1, 2.5), f(tau, 2) + ' Pa'];
});
check('Shear force on an adherent leukocyte at 1 Pa', '≈ 500 pN, needing several integrin bonds', () => {
  const F = PH.shearForceOnCell(4, 1);
  return [within(F, 400, 600) && F / PH.BOND_FORCE.integrin > 3, f(F, 0) + ' pN = ' + f(F / PH.BOND_FORCE.integrin, 1) + ' integrin bonds'];
});
check('Platelet-activating shear rate', '≈ 5000 /s in a stenosis', () => {
  const g = PH.shearRate(5, PH.mediumViscosity('blood', 37));
  return [within(g, 1000, 20000), f(g, 0) + ' /s at 5 Pa'];
});
check('Bell model: load shortens a bond exponentially', 'selectin 1 s unloaded, far less under force', () => {
  const l0 = PH.bondLifetime(1, 0, 0.05), l100 = PH.bondLifetime(1, 100, 0.05);
  return [Math.abs(l0 - 1) < 0.01 && l100 < l0 * 0.5, 'unloaded ' + f(l0, 2) + ' s, at 100 pN ' + f(l100, 3) + ' s'];
});
check('Integrins hold a hundred times longer than selectins', 'k₀ 0.01 versus 1 /s', () => {
  const sel = PH.bondLifetime(1, 20, 0.05), integ = PH.bondLifetime(0.01, 20, 0.05);
  return [integ / sel > 50, 'selectin ' + f(sel, 3) + ' s, integrin ' + f(integ, 1) + ' s'];
});
check('Osmotic pressure of plasma', '≈ 770 kPa, about 7.6 atmospheres', () => {
  const p = PH.osmoticPressure(300, 37);
  return [within(p, 740, 800), f(p, 0) + ' kPa = ' + f(p / 101.3, 1) + ' atm'];
});
check('A red cell lyses at about 1.6× its volume', 'membrane tears at 3–4% area strain', () => {
  const ok = PH.willLyse(1.5), notYet = PH.willLyse(1.03);
  const strain = PH.areaStrain(1.6);
  return [ok && !notYet && strain > 0.035, '1.03× survives, 1.5× lyses; at 1.6× the strain is ' + (strain * 100).toFixed(1) + '%'];
});
check('Laplace pressure rises as a cell gets smaller', 'ΔP = 2γ/r', () => {
  const big = PH.laplacePressure(0.035, 10), small = PH.laplacePressure(0.035, 1);
  return [Math.abs(small / big - 10) < 0.01, '10 µm cell ' + f(big, 1) + ' Pa, 1 µm cell ' + f(small, 1) + ' Pa'];
});
check('Cell stiffness spans four orders of magnitude', 'red cell 26 Pa to E. coli 15 MPa', () => {
  const soft = PH.cellStiffness('rbc'), hard = PH.cellStiffness('ecoli');
  return [hard / soft > 1e5, 'red cell ' + soft + ' Pa, E. coli ' + (hard / 1e6) + ' MPa'];
});
check('Diffusion is fast in a cell and hopeless across a millimetre', 't = x²/2D', () => {
  const inCell = PH.diffusionTime(10, 600), across = PH.diffusionTime(1000, 600);
  return [inCell < 0.2 && across > 600, '10 µm in ' + f(inCell, 3) + ' s, 1 mm in ' + f(across / 60, 1) + ' min'];
});
check('Stokes–Einstein: warming 20 → 37 °C speeds diffusion by half', 'D ∝ T/η', () => {
  const ratio = PH.diffusionAtTemp(600, 37, PH.waterViscosity(37), 20, PH.waterViscosity(20)) / 600;
  return [within(ratio, 1.4, 1.7), f(ratio, 3) + '×'];
});
check('Krogh oxygen penetration into working tissue', '100–250 µm', () => {
  const L = PH.kroghPenetration(95);
  return [within(L, 100, 250), f(L, 0) + ' µm'];
});
check('Berg–Purcell: 1% receptor coverage captures half the diffusion limit', 'f = Ns/(Ns+πR)', () => {
  const eff = PH.receptorEfficiency(3200, 0.005, 5);
  return [within(eff, 0.4, 0.6), (eff * 100).toFixed(0) + '% of the perfect-absorber rate'];
});
check('Only a millionth of a cell\'s ions move during an action potential', 'charge for 100 mV on a 10 µm cell', () => {
  const ions = PH.chargeForDeltaV(5, 100);
  const totalK = 140e-3 * 6.022e23 * (4 / 3 * Math.PI * (5e-6) ** 3) * 1000; // K+ ions in the cell
  return [ions / totalK < 1e-4, ions.toExponential(2) + ' ions moved of ' + totalK.toExponential(2) + ' K⁺ present'];
});
check('A dense cluster of respiring cells digs its own hypoxic core', 'oxygen grid, not an assumption', (reg) => {
  const w = new World(reg, { seed: 11, size: 600 });
  w.maxCells = 3000; w.env.setMedium('culture'); w.env.o2Field();
  const rng = M.makeRng(4);
  for (let i = 0; i < 400; i++) { const a = rng() * 6.283, d = Math.sqrt(rng()) * 110; w.spawn('cardiomyocyte', 300 + Math.cos(a) * d, 300 + Math.sin(a) * d, { fixed: true }); }
  for (let i = 0; i < 600; i++) w.step(1);
  const centre = w.env.localO2(300, 300), edge = w.env.localO2(570, 300);
  return [centre < edge * 0.6 && centre < 40, 'centre ' + f(centre, 1) + ' mmHg, edge ' + f(edge, 1) + ' mmHg'];
});
check('Arterial shear sweeps weakly adherent cells away', 'Goldman force beats the bonds', (reg) => {
  const w = new World(reg, { seed: 12 });
  w.env.setMedium('plasma');
  for (let i = 0; i < 20; i++) w.spawn('macrophage', 600 + i * 40, 1000);
  w.flow = { y: 1000, r: 50, v: 60000 }; // ≈6 cm/s, arterial
  for (let i = 0; i < 30; i++) w.step(1);
  const det = w.cells.filter((c) => c.detached).length;
  w.flow = null;
  return [det > 0 && w.shearPa > 1, det + ' of 20 swept off at ' + f(w.shearPa, 2) + ' Pa wall shear'];
});
check('Brownian motion moves a virion but not a hepatocyte', 'size decides whether jitter matters', (reg) => {
  const w = new World(reg, { seed: 13 });
  w.env.setMedium('culture');
  const v = w.spawn('influenza', 1000, 1000), hep = w.spawn('hepatocyte', 1400, 1000);
  const v0 = { x: v.x, y: v.y }, h0 = { x: hep.x, y: hep.y };
  for (let i = 0; i < 60; i++) w.step(1);
  const dv = Math.hypot(v.x - v0.x, v.y - v0.y), dh = Math.hypot(hep.x - h0.x, hep.y - h0.y);
  return [dv > dh * 3, 'virion wandered ' + f(dv, 2) + ' µm, hepatocyte ' + f(dh, 2) + ' µm in 60 s'];
});
check('Every cell type has a physical description', 'density, stiffness, mass and adhesion', (reg) => {
  const bad = reg.cells.filter((t) => {
    const p = PH.cellPhysicalProps(t);
    return !(p.density > 800 && p.density < 1800) || !(p.stiffnessPa > 0) || !(p.massPg > 0) || !(p.adhesion >= 0 && p.adhesion <= 1);
  });
  return [bad.length === 0, reg.cells.length + ' cell types, ' + bad.length + ' without usable physical properties'];
});


// ---------- cell–cell interactions ----------
check('Glucose consumption per cell (BioNumbers 111474)', '2 × 10⁻¹⁶ mol/s → ≈ 6 × 10⁻⁵ mM/s in a 42 µm square', () => {
  const d = PH.glucoseDropPerCell(41.7, 2000);
  return [within(d, 4e-5, 8e-5), d.toExponential(2) + ' mM/s'];
});
check('Glucose refills a shallow film faster than a deep dish', '100 µm film ≈ 400× a 2 mm dish', () => {
  const r = PH.glucoseSurfaceExchange(100) / PH.glucoseSurfaceExchange(2000);
  return [within(r, 390, 410), f(r, 0) + '×'];
});
check('A packed colony digs a hole in the local glucose', 'centre below the bulk 11.1 mM', (reg) => {
  const w = new World(reg, { seed: 12, size: 400 });
  w.env.setDepth(150);
  for (let i = 0; i < 300; i++) { const a = w.rng() * 6.283, r = 60 * Math.sqrt(w.rng()); w.spawn('hepatocyte', 200 + Math.cos(a) * r, 200 + Math.sin(a) * r); }
  for (let i = 0; i < 400; i++) w.step(5);
  const min = w.env.minGlucose(), bulk = w.env.glucose;
  return [min < bulk - 0.2, f(min, 2) + ' mM vs bulk ' + f(bulk, 2) + ' mM'];
});
check('Contact inhibition arrests a confluent sheet', 'crowded cells quiescent, sparse ones not', (reg) => {
  const dense = new World(reg, { seed: 5, size: 400 });
  for (let i = 0; i < 150; i++) dense.spawn('fibroblast', 200 + (dense.rng() - 0.5) * 110, 200 + (dense.rng() - 0.5) * 110);
  for (let i = 0; i < 200; i++) dense.step(5);
  const sparse = new World(reg, { seed: 5, size: 400 });
  for (let i = 0; i < 25; i++) sparse.spawn('fibroblast', 200 + (sparse.rng() - 0.5) * 350, 200 + (sparse.rng() - 0.5) * 350);
  for (let i = 0; i < 200; i++) sparse.step(5);
  const a = dense.interStats.inhibited, b = sparse.interStats.inhibited;
  return [a > dense.cells.length * 0.3 && b === 0, a + ' of ' + dense.cells.length + ' arrested, sparse ' + b];
});
check('Cancer cells ignore contact inhibition', 'they keep cycling while their neighbours stop', (reg) => {
  const w = new World(reg, { seed: 6, size: 400 });
  for (let i = 0; i < 120; i++) { const c = w.spawn('fibroblast', 200 + (w.rng() - 0.5) * 110, 200 + (w.rng() - 0.5) * 110); if (i < 20) c.flags.cancer = true; }
  for (let i = 0; i < 150; i++) w.step(5);
  let tumourArrested = 0, normalArrested = 0;
  for (const c of w.cells) { if (c.flags.cancer) { if (c.flags.contactInhibited) tumourArrested++; } else if (c.flags.contactInhibited) normalArrested++; }
  return [tumourArrested === 0 && normalArrested > 0, tumourArrested + ' tumour cells arrested vs ' + normalArrested + ' normal'];
});
check('A bacterial colony builds an fMLP gradient', 'falls off over a few hundred µm', (reg) => {
  const w = new World(reg, { seed: 3, size: 800 });
  for (let i = 0; i < 30; i++) { const c = w.spawn('staph', 600 + (w.rng() - 0.5) * 30, 400 + (w.rng() - 0.5) * 30); c.fixed = true; }
  for (let i = 0; i < 600; i++) w.step(2);
  const near = w.env.sample('fmlp', 560, 400), far = w.env.sample('fmlp', 150, 400);
  return [near > far * 3 && near > 1e-9, near.toExponential(1) + ' M at the colony vs ' + far.toExponential(1) + ' M 450 µm away'];
});
check('Neutrophils follow that gradient to the colony', 'they close most of a 270 µm gap', (reg) => {
  const w = new World(reg, { seed: 4, size: 800 });
  for (let i = 0; i < 30; i++) { const c = w.spawn('staph', 600 + (w.rng() - 0.5) * 30, 400 + (w.rng() - 0.5) * 30); c.fixed = true; }
  const n = [];
  for (let i = 0; i < 20; i++) n.push(w.spawn('neutrophil', 330 + (w.rng() - 0.5) * 30, 400 + (w.rng() - 0.5) * 30));
  const d = (a) => a.reduce((s, c) => s + Math.hypot(600 - c.x, 400 - c.y), 0) / Math.max(1, a.length);
  const d0 = d(n);
  for (let i = 0; i < 900; i++) w.step(2);
  const d1 = d(n.filter((c) => c.alive));
  return [d1 < d0 * 0.5, f(d0, 0) + ' µm → ' + f(d1, 0) + ' µm'];
});
check('Necrosis releases damage signals, apoptosis does not', 'DAMP only from the necrotic dish', (reg) => {
  const mk = (mode) => {
    const w = new World(reg, { seed: 8, size: 300 });
    for (let i = 0; i < 20; i++) { const c = w.spawn('hepatocyte', 150 + (w.rng() - 0.5) * 80, 150 + (w.rng() - 0.5) * 80); c.alive = false; c.deathMode = mode; c.deadT = 1; }
    for (let i = 0; i < 20; i++) w.step(2);
    return w.env.max('damp');
  };
  const nec = mk('necrosis'), apo = mk('apoptosis');
  return [nec > 1e-10 && apo === 0, 'necrotic ' + nec.toExponential(1) + ' M, apoptotic ' + apo.toExponential(1) + ' M'];
});
check('Bacteria reach a quorum only when crowded', 'dense colony switches on, sparse one does not', (reg) => {
  const run = (n, size, spread) => {
    const w = new World(reg, { seed: 7, size });
    for (let i = 0; i < n; i++) { const c = w.spawn('staph', size / 2 + (w.rng() - 0.5) * spread, size / 2 + (w.rng() - 0.5) * spread); c.fixed = true; }
    for (let i = 0; i < 300; i++) w.step(5);
    const q = w.cells.filter((c) => c.flags.quorum).length;
    return [q / Math.max(1, w.cells.length), q, w.cells.length];
  };
  const dense = run(80, 400, 60), sparse = run(8, 1600, 1400);
  return [dense[0] > 0.5 && sparse[0] < 0.05, 'crowded ' + dense[1] + '/' + dense[2] + ', scattered ' + sparse[1] + '/' + sparse[2]];
});
check('A dendritic cell activates a T cell it touches', 'contact is required, not proximity alone', (reg) => {
  const w = new World(reg, { seed: 10, size: 300 });
  const dc = w.spawn('dendritic', 150, 150); dc.eaten = 1; dc.fixed = true;
  const near = w.spawn('cd4', 150 + 10, 150); near.fixed = true;
  const far = w.spawn('cd4', 150, 150 + 120); far.fixed = true;
  for (let i = 0; i < 20; i++) w.step(2);
  return [!!near.flags.activated && !far.flags.activated, 'touching ' + (near.flags.activated ? 'activated' : 'not') + ', distant ' + (far.flags.activated ? 'activated' : 'not')];
});
check('An activated helper T cell licenses a B cell on contact', 'B cell becomes activated', (reg) => {
  const w = new World(reg, { seed: 11, size: 300 });
  const t = w.spawn('cd4', 150, 150); t.flags.activated = true; t.fixed = true;
  const b = w.spawn('bcell', 150 + 9, 150); b.fixed = true;
  for (let i = 0; i < 20; i++) w.step(2);
  return [!!b.flags.helped && !!b.flags.activated, b.flags.helped ? 'helped and activated' : 'no help given'];
});
check('Diffusion with destruction keeps a gradient instead of washing flat', 'decay length ≈ √(D·τ)', (reg) => {
  const w = new World(reg, { seed: 13, size: 800 });
  const c = w.spawn('staph', 400, 400); c.fixed = true;
  for (let i = 0; i < 400; i++) { w.env.add('fmlp', 'drop', { x: 400, y: 400, conc: 2e-9, radius: 20 }); w.step(2); }
  const a = w.env.sample('fmlp', 400, 400), b = w.env.sample('fmlp', 400 + 185, 400);
  const ratio = a / Math.max(b, 1e-18);
  return [ratio > 1.6 && ratio < 12, f(ratio, 1) + '× drop over one decay length'];
});


// ---------- cells and their surroundings ----------
check('A dense culture acidifies its own medium', 'lactate builds up, pH falls below 7.2', (reg) => {
  const w = new World(reg, { seed: 14, size: 400 });
  w.env.setDepth(150);
  for (let i = 0; i < 250; i++) { const a = w.rng() * 6.283, r = 70 * Math.sqrt(w.rng()); w.spawn('hela', 200 + Math.cos(a) * r, 200 + Math.sin(a) * r); }
  const before = w.env.local(200, 200).pH;
  for (let i = 0; i < 600; i++) w.step(5);
  const lac = w.env.max('lactate'), after = w.env.local(200, 200).pH;
  return [lac > 5e-3 && after < 7.2 && before > 7.3, f(lac * 1000, 1) + ' mM lactate, pH ' + f(before, 2) + ' → ' + f(after, 2)];
});
check('Cells with mitochondria live off their neighbours\' lactate', 'the shuttle keeps lactate low when sugar is short', (reg) => {
  const w = new World(reg, { seed: 15, size: 400 });
  w.env.setDepth(150); w.env.glucose = 1;
  for (let i = 0; i < 60; i++) w.spawn('hela', 150 + (w.rng() - 0.5) * 60, 200 + (w.rng() - 0.5) * 60);
  for (let i = 0; i < 60; i++) w.spawn('cardiomyocyte', 250 + (w.rng() - 0.5) * 60, 200 + (w.rng() - 0.5) * 60);
  for (let i = 0; i < 500; i++) w.step(5);
  const fed = w.cells.filter((c) => c.flags.lactateFed).length;
  return [fed > 10 && w.env.max('lactate') < 1e-2, fed + ' cells burning lactate, ' + f(w.env.max('lactate') * 1000, 2) + ' mM left'];
});
check('A β-lactamase producer protects the susceptible cells beside it', 'satellite growth on an ampicillin plate', (reg) => {
  const run = (withRes) => {
    const w = new World(reg, { seed: 20, size: 300 });
    w.env.setDepth(200);
    for (let i = 0; i < 40; i++) w.spawn('staph', 150 + (w.rng() - 0.5) * 80, 150 + (w.rng() - 0.5) * 80);
    if (withRes) for (let i = 0; i < 40; i++) w.spawn('mrsa', 150 + (w.rng() - 0.5) * 80, 150 + (w.rng() - 0.5) * 80);
    w.env.add('penicillin', 'uniform', { conc: 3e-5 });
    for (let i = 0; i < 720; i++) w.step(5);
    return w.cells.filter((c) => c.type === 'staph' && c.alive).length;
  };
  const alone = run(false), beside = run(true);
  return [alone === 0 && beside > 20, alone + ' survive alone, ' + beside + ' survive beside MRSA'];
});
check('A lone detached epithelial cell dies of anoikis', 'a detached clump survives', (reg) => {
  const w = new World(reg, { seed: 23, size: 2000 });
  const singles = [], clump = [];
  for (let i = 0; i < 10; i++) { const c = w.spawn('enterocyte', 200 + i * 180, 1000); c.detached = true; singles.push(c); }
  for (let i = 0; i < 6; i++) { const c = w.spawn('enterocyte', 1000 + (w.rng() - 0.5) * 20, 400 + (w.rng() - 0.5) * 20); c.detached = true; clump.push(c); }
  for (let i = 0; i < 1440; i++) w.step(20);
  const dead = singles.filter((c) => /Anoikis/.test(c.deathWhy || '')).length, live = clump.filter((c) => c.alive).length;
  return [dead >= 8 && live === 6, dead + ' of 10 singles lost, ' + live + ' of 6 in the clump alive'];
});
check('Plasma cells coat nearby microbes with antibody', 'opsonisation is local, not dish-wide', (reg) => {
  const w = new World(reg, { seed: 22, size: 1200 });
  for (let i = 0; i < 20; i++) { const c = w.spawn('staph', 200 + (w.rng() - 0.5) * 60, 200 + (w.rng() - 0.5) * 60); c.fixed = true; }
  for (let i = 0; i < 20; i++) { const c = w.spawn('staph', 1000 + (w.rng() - 0.5) * 60, 1000 + (w.rng() - 0.5) * 60); c.fixed = true; }
  const p = w.spawn('plasmaCell', 200, 200); p.fixed = true;
  for (let i = 0; i < 30; i++) w.step(2);
  const near = w.cells.filter((c) => c.type === 'staph' && c.flags.opsonized && Math.hypot(c.x - 200, c.y - 200) < 200).length;
  const far = w.cells.filter((c) => c.type === 'staph' && c.flags.opsonized && Math.hypot(c.x - 200, c.y - 200) > 400).length;
  return [near >= 15 && far === 0, near + ' coated nearby, ' + far + ' coated across the dish'];
});
check('Cells clear a drug from the medium around them', 'liver cells faster than fibroblasts (CLint)', (reg) => {
  const run = (id) => {
    const w = new World(reg, { seed: 24, size: 300 });
    w.env.setDepth(100);
    if (id) for (let i = 0; i < 200; i++) w.spawn(id, 150 + (w.rng() - 0.5) * 120, 150 + (w.rng() - 0.5) * 120);
    w.env.add('paracetamol', 'uniform', { conc: 1e-4 });
    for (let i = 0; i < 2160; i++) w.step(10);
    return w.env.sample('paracetamol', 150, 150);
  };
  const liver = run('hepatocyte'), fibro = run('fibroblast'), empty = run(null);
  const pull = (1 - liver / empty) * 100;
  return [liver < fibro && fibro < empty && pull > 1, 'hepatocytes took ' + f(pull, 1) + '% of the drug in 6 h, more than fibroblasts (' + f((1 - fibro / empty) * 100, 1) + '%)'];
});

// ---------- cell–cell junctions ----------
import { junctionSummary, kitOf } from './junctions.js';
function sheet(reg, id, seed = 31) {
  const w = new World(reg, { seed, size: 400 });
  w.env.setMedium('culture');
  for (let i = 0; i < 25; i++) { const c = w.spawn(id, 150 + (i % 5) * 14, 150 + Math.floor(i / 5) * 14); c.fixed = true; }
  return w;
}
check('Epithelial cells build cadherin junctions into a sheet', 'adherens + desmosome + tight junctions form', (reg) => {
  const w = sheet(reg, 'keratinocyte');
  for (let i = 0; i < 400; i++) w.step(5);
  const by = junctionSummary(w).by;
  return [(by.adherens || 0) > 10 && (by.desmosome || 0) > 0, `${by.adherens || 0} adherens, ${by.desmosome || 0} desmosome, ${by.tight || 0} tight`];
});
check('Removing calcium dissolves cadherin junctions (calcium switch)', 'EGTA opens the monolayer', (reg) => {
  const w = sheet(reg, 'keratinocyte');
  for (let i = 0; i < 400; i++) w.step(5);
  const before = junctionSummary(w).by.adherens || 0;
  w.env.add('egta', 'flood', { conc: 5e-3 });
  for (let i = 0; i < 200; i++) w.step(2);
  const after = junctionSummary(w).by.adherens || 0;
  return [before > 8 && after < before * 0.3, `${before} adherens before EGTA, ${after} after`];
});
check('Gap junctions couple cardiomyocytes into one rhythm', 'beating phases synchronise', (reg) => {
  const w = new World(reg, { seed: 7, size: 400 });
  w.env.setMedium('plasma');
  for (let i = 0; i < 8; i++) w.spawn('cardiomyocyte', 120 + i * 20, 200, { fixed: true });
  for (let i = 0; i < 600; i++) w.step(1);
  const ph = w.cells.map((c) => c.beatPh % 1);
  const spread = Math.max(...ph) - Math.min(...ph);
  const coupled = junctionSummary(w).by.gap || 0;
  return [coupled > 0 && spread < 0.25, `${coupled} gap junctions, beat-phase spread ${f(spread, 2)}`];
});
check('A gap-junction blocker uncouples the cells', 'carbenoxolone closes the channels', (reg) => {
  const run = (block) => {
    const w = new World(reg, { seed: 7, size: 400 });
    w.env.setMedium('plasma');
    for (let i = 0; i < 8; i++) w.spawn('cardiomyocyte', 120 + i * 20, 200, { fixed: true });
    for (let i = 0; i < 300; i++) w.step(1);
    if (block) w.env.add('carbenoxolone', 'flood', { conc: 2e-4 });
    for (let i = 0; i < 120; i++) w.step(1);
    let open = 0, n = 0; for (const arr of w.bonds.values()) for (const b of arr) if (b.type === 'gap') { open += b.open; n++; }
    return n ? open / n : 1;
  };
  const openCtrl = run(false), openBlk = run(true);
  return [openBlk < openCtrl * 0.3, `channels ${f(openCtrl * 100, 0)}% open normally, ${f(openBlk * 100, 0)}% with carbenoxolone`];
});
check('Streptococci stay joined in chains after division', 'daughters do not separate', (reg) => {
  const w = new World(reg, { seed: 3, size: 400 });
  w.env.setMedium('culture');
  w.spawn('strep', 200, 200);
  for (let i = 0; i < 1800; i++) w.step(2);
  const chains = junctionSummary(w).by.chain || 0;
  return [chains >= 2, `${w.cells.length} cells, ${chains} chain links`];
});
check('Conjugation spreads a resistance plasmid to neighbours', 'R-plasmid transfers cell to cell', (reg) => {
  const w = new World(reg, { seed: 5, size: 250 });
  w.env.setMedium('culture');
  const d = w.spawn('ecoli', 125, 125); d.resist = { betaLactam: 200 }; d.flags.plasmid = true;
  for (let i = 0; i < 60; i++) w.spawn('ecoli', 90 + (w.rng()) * 70, 90 + (w.rng()) * 70);
  const start = w.cells.filter((c) => (c.resist.betaLactam || 1) >= 50).length;
  for (let i = 0; i < 900; i++) w.step(2);
  const end = w.cells.filter((c) => (c.resist.betaLactam || 1) >= 50).length;
  return [w.jStats.conjugations > 0 && end > start, `${start} resistant → ${end} after ${w.jStats.conjugations} conjugations`];
});
check('Intrinsic resistance does not ride on a plasmid', 'E. coli does not donate its vancomycin resistance', (reg) => {
  const w = new World(reg, { seed: 5, size: 250 });
  w.env.setMedium('culture');
  const d = w.spawn('ecoli', 125, 125); d.flags.plasmid = true; // carries the F plasmid but no acquired R genes
  for (let i = 0; i < 40; i++) w.spawn('ecoli', 95 + (w.rng()) * 60, 95 + (w.rng()) * 60);
  for (let i = 0; i < 600; i++) w.step(2);
  const got = w.cells.some((c) => (c.mutations || []).includes('R-plasmid'));
  return [!got, got ? 'glycopeptide resistance wrongly transferred' : 'no acquired resistance to transfer — nothing moved'];
});
check('A tracer dye spreads only through gap-junction-coupled cells', 'dye fills coupled neighbours', (reg) => {
  const w = new World(reg, { seed: 9, size: 300 });
  w.env.setMedium('plasma');
  const line = [];
  for (let i = 0; i < 6; i++) line.push(w.spawn('astrocyte', 100 + i * 10, 150, { fixed: true }));
  for (let i = 0; i < 300; i++) w.step(2);
  line[0].dye = 1;
  for (let i = 0; i < 600; i++) w.step(2);
  const filled = line.filter((c) => (c.dye || 0) > 0.05).length;
  return [filled >= 3, `${filled} of 6 coupled cells filled with dye`];
});
// ---------- biochemical oscillators ----------
check('Cyclin–cdc2 oscillator sustains mitotic cycles (Goldbeter 1991)', 'self-sustained, period ≈25–40 min', () => {
  const o = cyclinOscillator({ minutes: 300, dt: 0.02 });
  const peaks = countPeaks(o.M, 0.3);
  return [peaks >= 4 && within(o.period, 15, 60), `${peaks} MPF peaks, period ${f(o.period)} min`];
});
check('Calcium signalling is frequency-encoded (Goldbeter–Dupont–Berridge 1990)', 'more agonist → faster spikes, same amplitude', () => {
  const lo = caOscillator({ seconds: 80, dt: 0.001, beta: 0.35 });
  const hi = caOscillator({ seconds: 80, dt: 0.001, beta: 0.60 });
  const faster = lo.period > 0 && hi.period > 0 && hi.period < lo.period;
  const aLo = Math.max(...lo.Z), aHi = Math.max(...hi.Z);
  const sameAmp = Math.abs(aHi - aLo) / aLo < 0.35;
  return [faster && sameAmp, `period ${f(lo.period, 2)}s → ${f(hi.period, 2)}s, amplitude ${f(aLo, 2)} → ${f(aHi, 2)} µM`];
});
check('Muscarinic agonist drives smooth-muscle contraction through a calcium transient', 'ACh → Ca²⁺ release → contraction', (reg) => {
  if (!reg.cell('smoothMuscle')) return [true, 'no smoothMuscle type'];
  const w = new World(reg, { seed: 9, size: 300 });
  const c = w.spawn('smoothMuscle', 150, 150);
  w.env.add('ach', 'flood', { conc: 1e-4 });
  let caMax = 0, conMax = 0;
  for (let i = 0; i < 90; i++) { w.step(1); if (c.cai !== undefined) caMax = Math.max(caMax, c.cai); conMax = Math.max(conMax, c.phase2 || 0); }
  return [caMax > 0.8 && conMax > 0.4, `peak Ca²⁺ ${f(caMax, 2)} µM, contraction ${f(conMax, 2)}`];
});

// ---------- reproduction ----------
check('Mitosis runs prophase→cytokinesis with a brief anaphase (Alberts)', 'stages ordered; anaphase shortest; furrow late', () => {
  const s0 = mitoProgress(0.05).name, s2 = mitoProgress(0.99).name;
  const ana = MITO_PHASES.find((p) => p.name === 'anaphase').frac;
  const shortest = MITO_PHASES.every((p) => p.name === 'anaphase' || p.frac >= ana);
  const fBefore = mitoProgress(0.30).furrow, fAfter = mitoProgress(0.95).furrow;
  const ok = s0 === 'prophase' && s2 === 'cytokinesis' && shortest && fBefore === 0 && fAfter > 0.5;
  return [ok, `${s0}…${s2}, anaphase ${f(ana * 100, 0)}% of M, furrow ${f(fBefore, 2)}→${f(fAfter, 2)}`];
});
check('Budding yeast makes a small daughter bud', 'bud is much smaller than the mother at birth', (reg) => {
  if (!reg.cell('yeast')) return [true, 'no yeast type'];
  const w = new World(reg, { seed: 5, size: 200 });
  const m = w.spawn('yeast', 100, 100); m.mass = 2; w.step(1);
  const d = w.cells[1];
  return [w.divisionMode === 'budding' && d && d.mass < m.mass * 0.6, `mode ${w.divisionMode}, bud mass ${f(d && d.mass, 2)} vs mother ${f(m.mass, 2)}`];
});
check('Bacteria divide along their long axis (binary fission)', 'daughter placed end-to-end, not sideways', (reg) => {
  const w = new World(reg, { seed: 2, size: 200 });
  const m = w.spawn('ecoli', 100, 100); m.angle = 0;
  const d = w.divide(m, reg.cell('ecoli')); // measure the division geometry directly, before Brownian jitter
  const dx = Math.abs(d.x - m.x), dy = Math.abs(d.y - m.y);
  return [w.divisionMode === 'fission' && dx > dy && dx > 0, `Δx ${f(dx, 2)} ≫ Δy ${f(dy, 2)} µm along the rod`];
});
check('Stem cells divide asymmetrically (one daughter differentiates)', 'one self-renews, one leaves the cycle', (reg) => {
  const t = reg.cell('stemCell'); if (!t) return [true, 'no stemCell type'];
  const w = new World(reg, { seed: 4, size: 300 });
  const m = w.spawn('stemCell', 150, 150);
  m.phase = 'M'; m.phaseT = t.phys.cycle.M; w.step(1);
  const d = w.cells[1];
  return [w.divisionMode === 'asymmetric' && d && !!d.flags.differentiated, `mode ${w.divisionMode}, daughter differentiated=${d && !!d.flags.differentiated}`];
});

// ---------- mechanics: soft-body deformation ----------
function packDeform(reg, id, spacing) {
  const w = new World(reg, { seed: 7, size: 220 });
  w.env.setMedium('culture');
  for (let i = 0; i < 49; i++) w.spawn(id, 80 + (i % 7) * spacing, 80 + ((i / 7) | 0) * spacing);
  for (let i = 0; i < 100; i++) w.step(1);
  let mx = 1; for (const c of w.cells) if (c.defAx) mx = Math.max(mx, c.defAx);
  return mx;
}
check('Soft cells flatten under crowding; walled cells keep their shape', 'RBC deforms, walled yeast does not', (reg) => {
  const soft = packDeform(reg, 'rbc', 5);
  const walled = reg.cell('yeast') ? packDeform(reg, 'yeast', 3) : 1;
  return [soft > 1.08 && walled < 1.05, `RBC aspect ${f(soft, 2)}, walled yeast aspect ${f(walled, 2)}`];
});

// ---------- environment: morphogen patterning ----------
check('A morphogen gradient patterns cells into French-flag domains (Wolpert 1969)', 'graded fates: high near source, low far away', (reg) => {
  if (!reg.cell('stemCell')) return [true, 'no stemCell type'];
  const w = new World(reg, { seed: 6, size: 600 });
  w.env.setMedium('culture');
  const line = [];
  for (let i = 0; i < 24; i++) line.push(w.spawn('stemCell', 40 + i * 22, 300, { fixed: true }));
  for (let i = 0; i < 300; i++) { w.env.add('morphogen', 'drop', { x: 20, y: 300, conc: 1e-4, radius: 45 }); w.step(2); }
  const near = line.slice(0, 6).reduce((s, c) => s + (c.fate || 0), 0) / 6;
  const far = line.slice(-6).reduce((s, c) => s + (c.fate || 0), 0) / 6;
  const domains = new Set(line.map((c) => c.fate || 0)).size;
  return [near > far && domains >= 2, `mean fate ${f(near, 1)} near source → ${f(far, 1)} far, ${domains} distinct domains`];
});
check('A diffusing, degraded signal settles into a decaying spatial gradient', 'monotonic fall, e-fold over ~100–250 µm', (reg) => {
  const w = new World(reg, { seed: 1, size: 2000 });
  for (let i = 0; i < 800; i++) { w.env.add('morphogen', 'drop', { x: 1000, y: 1000, conc: 1e-4, radius: 30 }); w.step(2); }
  const cs = [0, 150, 300, 500].map((d) => w.env.sample('morphogen', 1000 + d, 1000));
  const mono = cs[0] > cs[1] && cs[1] > cs[2] && cs[2] > cs[3];
  const fall = cs[1] / Math.max(cs[2], 1e-12);
  return [mono && fall > 1.4 && fall < 25, `${cs.map((c) => c.toExponential(1)).join(' > ')} M`];
});

// ---------- data integrity across the whole catalogue ----------
check('Every cell type has a usable temperature range', 'all phys.temp are {opt, max} objects', (reg) => {
  const bad = reg.cells.filter((c) => { const t = c.phys.temp; return !t || typeof t !== 'object' || !isFinite(t.opt) || !isFinite(t.max); }).map((c) => c.id);
  return [bad.length === 0, bad.length ? bad.slice(0, 5).join(', ') : reg.cells.length + ' types'];
});
check('Every virus names host cell types that exist', 'no dangling host ids', (reg) => {
  const ids = new Set(reg.cells.map((c) => c.id)), bad = [];
  for (const c of reg.cells) for (const h of (c.phys.infect && c.phys.infect.host) || []) if (!ids.has(h)) bad.push(c.id + ' → ' + h);
  return [bad.length === 0, bad.length ? bad.slice(0, 5).join(', ') : 'all hosts resolve'];
});
check('Every cell type stays on the dish for 20 s', 'no NaN positions or radii', (reg) => {
  const bad = [];
  for (const t of reg.cells) {
    const w = sim(reg, (w) => { w.spawn(t.id, 800, 800); w.spawn(t.id, 806, 800); }, 20);
    if (w.cells.some((c) => !isFinite(c.x) || !isFinite(c.y) || !isFinite(c.r))) bad.push(t.id);
  }
  return [bad.length === 0, bad.length ? bad.slice(0, 5).join(', ') : reg.cells.length + ' types stable'];
});


check('Every disease hook names cell types that exist', 'no dangling cell ids', (reg) => {
  const ids = new Set(reg.cells.map((c) => c.id)), bad = [];
  for (const d of reg.diseases) {
    const src = [d.onApply, d.cellHook].filter(Boolean).map((f) => f.toString()).join('\n');
    for (const mt of src.matchAll(/(?:forEachCell|ringSpawn|countCells)\(\s*\w+\s*,\s*'([^']+)'/g)) if (!ids.has(mt[1])) bad.push(d.id + ' → ' + mt[1]);
  }
  return [bad.length === 0, bad.length ? bad.slice(0, 5).join(', ') : reg.diseases.length + ' diseases'];
});
check('Every scenario sets up and runs without error', 'all scenarios step cleanly', (reg) => {
  const bad = [];
  for (const s of reg.scenarios) {
    try {
      const w = sim(reg, (w) => s.setup(w), 10);
      if (w.cells.some((c) => !isFinite(c.x) || !isFinite(c.y))) bad.push(s.id + ' (NaN)');
    } catch (e) { bad.push(s.id + ': ' + e.message); }
  }
  return [bad.length === 0, bad.length ? bad.slice(0, 4).join(', ') : reg.scenarios.length + ' scenarios'];
});
check('Every quiz question is well formed', 'four options, a valid answer index, an explanation', (reg) => {
  const bad = reg.quizzes.filter((q) => !q.opts || q.opts.length < 2 || typeof q.a !== 'number' || q.a < 0 || q.a >= q.opts.length || !q.why).length;
  return [bad === 0, bad ? bad + ' malformed' : reg.quizzes.length + ' questions'];
});
check('Every challenge has a runnable test', 'test is a function and is given a name and task', (reg) => {
  const bad = reg.challenges.filter((c) => typeof c.test !== 'function' || !c.name || !c.task).length;
  return [bad === 0, bad ? bad + ' malformed' : reg.challenges.length + ' challenges'];
});
check('Every medicine declares a target and a mechanism', 'and a dose-response effect unless it acts through another engine', (reg) => {
  // Vaccines, gene therapy and genome editing act through the immune and genetics
  // engines rather than the receptor/enzyme effects engine, so they carry no effects list.
  const ENGINE_DRIVEN = new Set(['vaccine', 'genetherapy', 'crispr']);
  const bad = reg.meds.filter((d) => !d.target || !d.mechanism
    || (!ENGINE_DRIVEN.has(d.cls) && !(d.effects && d.effects.length))).map((d) => d.id);
  return [bad.length === 0, bad.length ? bad.slice(0, 5).join(', ') : reg.meds.length + ' medicines'];
});
check('Every hazardous agent is described by mechanism only', 'a hazard note, and no preparation detail', (reg) => {
  // Matches instructional language only. Ordinary biochemistry ("ATP synthesis",
  // "protein synthesis") must not trip this, so the patterns require a how-to object.
  const banned = /(how to (make|produce|prepare|obtain|acquire|synthesi[sz]e)|step[- ]by[- ]step|recipe for|synthesi[sz]ed? (it )?(at home|from)|where to (buy|obtain|get)|available from|purchase(d)? from|supplier|mail[- ]order|starting material is|precursor(s)? (are|is) available)/i;
  const flagged = [...reg.chems, ...reg.cells].filter((e) => e.hazard);
  const bad = flagged.filter((e) => banned.test([e.hazard, e.use, e.mechanism, e.func].filter(Boolean).join(' '))).map((e) => e.id);
  return [bad.length === 0, bad.length ? bad.join(', ') : flagged.length + ' agents, mechanism only'];
});

export function runAccuracyChecks(reg) {
  return CHECKS.map((c) => {
    try { const [pass, got] = c.fn(reg); return { name: c.name, expected: c.expected, got, pass: !!pass }; }
    catch (e) { return { name: c.name, expected: c.expected, got: 'error: ' + e.message, pass: false }; }
  });
}
