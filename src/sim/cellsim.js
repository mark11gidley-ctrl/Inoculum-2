// Per-cell physiology: osmosis, ions & membrane potential, ATP, health, cycle/growth, behaviours.
import { boyleVantHoff, ghk, michaelisMenten, monod, ctmi, clamp, tempActivity } from './models.js';
import { chemEffects, blankEffects, hasTarget } from './pharm.js';
import { GLUCOSE_PER_CELL_MOL_S as PH_GLUCOSE_MOL_S } from './physics.js';
import { mitoProgress } from './reproduction.js';
import { stepCaCell, gqDrive } from './signaling.js';

const UNIT_S = { s: 1, min: 60, h: 3600, hours: 3600, days: 86400, day: 86400, years: 31557600, 'day in blood': 86400 };
export const toSeconds = (v) => (v ? v.value * (UNIT_S[v.unit] || 86400) : Infinity);
const KT = 1.38e-23 * 310;

export function initCell(c, type, rng, opts = {}) {
  const P = type.phys;
  c.r0 = (type.size.value / 2) * (opts.scale || 1);
  c.r = c.r0; c.vol = 1; c.sizeF = 1;
  c.health = 1; c.alive = true; c.deadT = 0; c.lysed = false; c.deathMode = null;
  c.atp = 1; c.vm = P.vm ? P.vm.value : -70; c.glow = 0; c.mitosis = 0; c.phase2 = 0; c.sickle = 0; c.infView = 0;
  c.nai = P.ions ? P.ions.nai : 12; c.ki = P.ions ? P.ions.ki : 140; c.cli = P.ions ? P.ions.cli : 10;
  c.angle = opts.angle ?? rng() * Math.PI * 2; c.vx = 0; c.vy = 0; c.heading = c.angle;
  c.z = opts.z ?? (rng() - 0.5) * 12;
  c.seed = rng();
  c.flags = { ...(opts.flags || {}) };
  c.infections = []; c.resist = { ...(opts.resist || {}) }; c.stains = {}; c.mutations = [...(opts.mutations || [])];
  c.extraTargets = opts.extraTargets ? [...opts.extraTargets] : [];
  c.eaten = 0; c.spikeT = -1e9; c.refr = 0; c.beatPh = rng(); c.mass = 1 + rng() * 0.9; c.dna = 0; c.arrestT = 0;
  const life = toSeconds(P.lifespan);
  c.lifespanS = isFinite(life) ? life * (0.8 + 0.4 * rng()) : Infinity;
  c.age = isFinite(life) ? rng() * life * 0.7 : 0;
  if (P.cycle) {
    const ph = P.cycle, T = ph.G1 + ph.S + ph.G2 + ph.M;
    let u = rng() * T;
    c.phase = 'G1';
    for (const k of ['G1', 'S', 'G2', 'M']) { if (u < ph[k]) { c.phase = k; c.phaseT = u; break; } u -= ph[k]; }
    c.phaseT = c.phaseT || 0;
  } else { c.phase = 'G0'; c.phaseT = 0; }
  if (opts.phase) { c.phase = opts.phase; c.phaseT = 0; }
  c.fixed = !!opts.fixed;
  c.target = null; c.persistT = 0;
  c.history = null;
  return c;
}

export function kill(c, mode, world, why) {
  if (!c.alive) return;
  c.alive = false; c.deathMode = mode; c.deadT = 0; c.health = 0; c.glow = 0; c.mitosis = 0;
  if (mode === 'lysis') c.lysed = true;
  if (mode === 'apoptosis') c.sizeF *= 0.8;
  world.onDeath && world.onDeath(c, mode, why);
}

function tempFactor(T, P) {
  const o = { Tref: P.temp.opt, Q10: 2.2, Tm: P.temp.max + 4, width: 1.5 };
  return tempActivity(T, o) / tempActivity(P.temp.opt, o);
}

export function updateCell(c, type, world, dt) {
  const P = type.phys, reg = world.reg, rng = world.rng;
  c.age += dt;
  if (!c.alive) {
    c.deadT += dt;
    if (c.deathMode === 'necrosis' && c.vol < 1.4) c.vol += dt * 0.002;
    c.r = c.r0 * c.sizeF * Math.cbrt(c.vol);
    return;
  }
  if (P.dead) { c.vm = 0; c.atp = 0; return; } // dead-at-maturity structural cells (xylem, sclerenchyma)
  const L = world.env.local(c.x, c.y);
  c.local = L;
  const fx = chemEffects(c, type, L, reg, blankEffects());
  c.fx = fx;
  // Cells take drugs and chemicals OUT of the medium as they bind and metabolise them.
  // Passive uptake is reversible and removes nothing, so what counts is clearance: a
  // typical hepatocyte's intrinsic clearance is about 10 µL/min per million cells
  // (Goodman & Gilman; standard in-vitro CLint), i.e. 1.7e-16 L/s each, and other cells
  // internalise roughly a tenth of that. A dense clump therefore sits in its own shadow,
  // and in a thin film the medium is stripped in hours rather than never.
  if (L.chems && c.alive && world.env.gluOn !== undefined) {
    const litres = (world.env.dx ** 2) * world.env.depthUm * 1e-15;
    const area = (c.r || 7) ** 2 / 49;
    const metab = (type.targets || []).includes('CYP450') ? 12 : 1;
    const k = (1.4e-17 / litres) * area * metab;
    for (const id in L.chems) {
      if (id === 'lactate' || id === 'autoinducer' || id === 'damp' || id === 'fmlp') continue;
      const took = Math.min(0.5, k * dt);
      if (took > 1e-4) world.env.consumeChem(id, c.x, c.y, L.chems[id] * took);
    }
  }
  if (type.kingdomName === 'virus' || type.behaviors.includes('parasite')) { world.infection.particle(c, type, L, fx, dt); return; }
  if (world.cellHooks) for (const h of world.cellHooks) h(c, type, L, fx, dt, world);
  const kd = type.kingdomName;
  const Tf = tempFactor(L.temp, P);
  const isAnimal = kd === 'animal';

  // ---------- staining ----------
  for (const s of fx.stains) {
    const ok = s.cond === 'dead' ? !c.alive || c.health < 0.15 || c.membraneLeaky : s.cond === 'live' ? c.alive && c.vm < -20 && c.atp > 0.3 : true;
    const want = s.kingdoms ? s.kingdoms.includes(kd) : true;
    if (ok && want) c.stains[s.id] = Math.max(c.stains[s.id] || 0, Math.min(1, s.amt));
  }

  // ---------- ATP ----------
  if (kd !== 'virus') {
    const gly = michaelisMenten(L.glucose + (P.altFuel ?? 0.5), 1, 1.0) * (1 - fx.glycoBlock);
    const o2f = (L.o2 * L.o2 * L.o2) / (L.o2 ** 3 + 1000); // tissue O2 tension, half-maximal ≈10 mmHg
    let supply;
    if (P.mito) {
      const ox = fx.ox * o2f * (1 - fx.uncouple * 0.95) * Math.min(1, 0.4 + gly);
      supply = Math.max(ox * 1.05, gly * (P.glyCap ?? 0.3));
    } else if (P.photo && L.light > 0) {
      supply = Math.max(gly, Math.min(1.1, L.light / 200));
    } else supply = gly * (P.anaerobic ?? 1);
    if (P.photo && L.light > 0) supply = Math.max(supply, Math.min(1.1, L.light / 200));
    const target = clamp(supply, 0, 1.15);
    c.atp += (target - c.atp) * (1 - Math.exp(-dt / (P.atpTau ?? 90)));
    // Oxygen actually leaves the medium: 5 × 10⁻¹⁷ mol/s per cell (BioNumbers 111474), which
    // for the grid square and fill depth works out at env.o2PerCell mmHg/s. Dense clusters
    // therefore dig their own hypoxic core and switch to glycolysis — nothing assumes it.
    if (P.mito && world.env.o2On && fx.ox > 0 && c.alive) {
      const demand = o2f * fx.ox * (1 - fx.uncouple * 0.5) * (P.o2Use ?? 1) * ((c.r || 5) / 7) ** 2;
      if (demand > 0) world.env.consumeO2(c.x, c.y, demand * world.env.o2PerCell * dt);
    }
    // Glucose leaves the medium too (≈2 × 10⁻¹⁶ mol/s per cell). A cell on glycolysis alone
    // burns far more of it per unit of ATP — the Pasteur effect — so crowded anaerobic
    // patches run their sugar down fastest and then compete for what diffuses back in.
    if (world.env.gluOn && c.alive && !P.photo) {
      const glyShare = P.mito && fx.ox > 0 ? 1 : 4; // 36 ATP per glucose aerobically vs 2
      const eat = glyShare * (P.o2Use ?? 1) * ((c.r || 5) / 7) ** 2 * (c.spore ? 0.05 : 1);
      world.env.consumeGlucose(c.x, c.y, eat * world.env.gluPerCell * dt);
      // What glycolysis leaves behind. Every glucose fermented gives two lactate, and
      // lactate carries a proton out with it (MCT1 is a symporter), so a crowded or
      // hypoxic patch acidifies its own medium — the reason culture medium turns yellow
      // and the reason a tumour core sits around pH 6.7 (Guyton & Hall; Robbins).
      // The lactate shuttle: a cell with working mitochondria burns lactate in preference
      // to making more of it when sugar is short. Heart muscle, neurons and many tumour
      // cells live on what their neighbours ferment (Guyton & Hall; Brooks' shuttle).
      let fed = 0;
      if (P.mito && fx.ox > 0 && L.chems && (L.chems.lactate || 0) > 1e-3 && L.glucose < 3) {
        const want = 2 * PH_GLUCOSE_MOL_S * (P.o2Use ?? 1) * ((c.r || 5) / 7) ** 2 * dt;
        const litres = (world.env.dx ** 2) * world.env.depthUm * 1e-15;
        fed = world.env.consumeChem('lactate', c.x, c.y, want / litres);
        if (fed > 0) { c.atp = Math.min(1.15, c.atp + 0.02 * dt / (P.atpTau ?? 90) * 60); c.flags.lactateFed = true; }
      } else c.flags.lactateFed = false;
      const ferment = fed > 0 ? 0 : glyShare === 4 ? 1 : 0.15; // Warburg: even aerobic cells leak some
      if (ferment > 0 && world.secrete) {
        const molesPerS = 2 * PH_GLUCOSE_MOL_S * ferment * (P.o2Use ?? 1) * ((c.r || 5) / 7) ** 2;
        const litres = (world.env.dx ** 2) * world.env.depthUm * 1e-15;
        world.secrete(c, 'lactate', (molesPerS / litres) * dt, world.env.dx);
      }
    }
  }
  const atpF = clamp(c.atp / 0.6, 0, 1);

  // ---------- osmosis / volume ----------
  if (kd !== 'virus') {
    const os = P.osmo;
    let osmOut = L.osm;
    if (type.behaviors.includes('contractileVacuole') && c.atp > 0.3) osmOut = Math.max(osmOut, os.in0 * 0.95);
    if (type.behaviors.includes('osmoregulate')) {
      // gill ionocytes are specialised: freshwater cells cannot cope with sea water and vice versa (acclimation takes days)
      const wrong = type.behaviors.includes('ionUptake') && L.osm > 600 || type.behaviors.includes('ionSecrete') && L.osm < 120;
      osmOut = os.in0 + (osmOut - os.in0) * (wrong ? 0.7 : 0.15 * (1 - atpF * 0.8));
    }
    let Veq = boyleVantHoff(os.in0, osmOut, os.b);
    const pumpAct = isAnimal ? atpF * (1 - fx.pumpBlock) * Math.min(1.2, Tf) : 1;
    if (isAnimal) Veq *= 1 + 0.22 * (1 - pumpAct);
    if (os.wall) Veq = Math.min(Veq, os.wallMax ?? 1.03);
    const tau = os.tau ?? (os.wall ? 60 : type.id === 'rbc' ? 1 : 20);
    c.vol += (Veq - c.vol) * (1 - Math.exp(-dt / tau));
    if (!os.wall && c.vol > os.lyse) { kill(c, 'lysis', world, 'Osmotic lysis: cell swelled past its critical volume in a hypotonic medium'); return; }
    // ---------- ions & membrane potential ----------
    if (P.vmFixed !== undefined) {
      c.vm = P.vmFixed * (0.25 + 0.75 * atpF) * (1 - 0.6 * fx.uncouple);
    } else {
      const ion = P.ions;
      const k = 1 - Math.exp(-dt / 1800);
      const naT = ion.nai * pumpAct + Math.min(L.nao, 145) * 0.85 * (1 - pumpAct);
      const kT = ion.ki * pumpAct + (L.ko + 0.4 * ion.ki) * (1 - pumpAct);
      c.nai += (naT - c.nai) * k; c.ki += (kT - c.ki) * k;
      const perm = { ...P.perm };
      if (type.behaviors.includes('glucoseSensor')) { const open = 1 / (1 + Math.pow(L.glucose / 7, 3)); perm.k = 0.3 + 0.7 * open * (1 - (fx.agonist.KATP || 0)); }
      if (type.behaviors.includes('phototransduction')) perm.na = L.light > 1 ? 0.2 - 0.17 * Math.min(1, L.light / 50) : 0.2;
      if (fx.agonist.nAChR) perm.na += 2.5 * fx.agonist.nAChR;
      if (fx.agonist['GABA-A']) perm.cl += 3 * fx.agonist['GABA-A'];
      if (fx.agonist.iGluR) perm.na += 1.2 * fx.agonist.iGluR;
      if (fx.lyse > 0.001 || c.membraneLeaky) { perm.na += 0.8; perm.cl += 0.5; }
      c.vm = ghk(perm, { ko: L.ko, nao: L.nao, clo: L.clo, ki: c.ki, nai: c.nai, cli: c.cli }, L.temp);
    }
    c.r = c.r0 * c.sizeF * Math.cbrt(Math.max(0.3, Math.min(c.vol, 1.8)));
    if (os.wall) c.r = c.r0 * c.sizeF;
  }

  // ---------- health ----------
  let dmg = 0, why = '';
  const add = (v, w) => { if (v > 0) { dmg += v; if (v > 2e-5) why = w; } };
  if (kd !== 'virus') {
    add(c.atp < 0.3 ? (0.3 - c.atp) * 3e-3 : 0, 'ATP depletion (energy failure)');
    const Tmax = P.temp.max;
    add(L.temp > Tmax ? 1e-3 * Math.exp((L.temp - Tmax) / 1.5) : 0, `Heat: ${L.temp.toFixed(1)} °C exceeds tolerance (~${Tmax} °C) — proteins denature`);
    add(L.temp < (P.temp.min ?? -1) ? 4e-3 : 0, 'Freezing: ice crystals rupture membranes');
    const pHlo = P.pHrange ? P.pHrange[0] : 6.6, pHhi = P.pHrange ? P.pHrange[1] : 8.0;
    add(L.pH < pHlo ? 4e-4 * (pHlo - L.pH) ** 2 * 10 : 0, `Acid: pH ${L.pH.toFixed(2)}`);
    add(L.pH > pHhi ? 4e-4 * (L.pH - pHhi) ** 2 * 10 : 0, `Alkali: pH ${L.pH.toFixed(2)}`);
    add(c.vol < 0.62 && !P.osmo.wall ? (0.62 - c.vol) * 4e-3 : 0, 'Severe shrinkage in hypertonic medium');
    if (P.osmo.wall && c.vol < 0.55) add((0.55 - c.vol) * 2e-3, 'Severe plasmolysis');
    add(c.hookDmg || 0, c.hookWhy || 'Disease process');
    c.hookDmg = 0;
    add(fx.lyse, 'Membrane disrupted (detergent / solvent / oxidant / pore-former)');
    add(fx.kill, 'Killed by drug/toxin acting on its target');
    add(fx.transcription * 1.2e-5, 'Transcription blocked (RNA polymerase II inhibited)');
    add(fx.translation * 6e-6, 'Protein synthesis blocked');
    if (c.infections.length) add(c.infections.reduce((s, f) => s + (f.dmg || 0) * f.progress, 0), 'Infection damage');
  }
  if (fx.lyse > 0.02) c.membraneLeaky = true;
  if (fx.fix > 0.5) { c.fixedChem = true; kill(c, 'fixed', world, 'Fixed (proteins cross-linked by formaldehyde)'); return; }
  c.health = clamp(c.health - dmg * dt + (dmg < 1e-6 && c.atp > 0.6 ? 1e-4 * dt : 0), 0, 1);
  if (c.health <= 0) {
    const mode = fx.lyse > 0.01 ? 'lysis' : c.atp < 0.3 || L.temp > P.temp.max ? 'necrosis' : 'apoptosis';
    kill(c, mode, world, why || 'Accumulated damage');
    return;
  }
  if (c.age > c.lifespanS) { kill(c, 'apoptosis', world, 'Reached the end of its normal lifespan (programmed cell death)'); return; }

  // ---------- detach / fixation ----------
  if (fx.detach > 0.5 && !c.detached && P.adherent !== false && isAnimal) { c.detached = true; c.sizeF = Math.min(c.sizeF, 0.75); c.fixed = false; }

  // ---------- growth & division ----------
  if (kd === 'bacteria' || kd === 'archaea' || kd === 'fungus' || kd === 'protist' || (kd === 'plant' && P.microGrowth)) {
    growMicrobe(c, type, world, L, fx, dt, Tf);
  } else if (P.cycle) {
    advanceCycle(c, type, world, L, fx, dt, Tf);
  }

  // ---------- infections ----------
  if (c.infections.length) world.infection.update(c, type, dt, fx);

  // ---------- behaviours ----------
  behave(c, type, world, L, fx, dt, Tf);
}

function growMicrobe(c, type, world, L, fx, dt, Tf) {
  const P = type.phys, g = P.growth;
  if (!g) return;
  const tFac = ctmi(L.temp, g.Tmin, g.Topt, g.Tmax);
  const phF = clamp(1 - Math.abs(L.pH - (g.pHopt ?? 7)) / (g.pHwidth ?? 2.5), 0, 1);
  let substrate = g.photo ? Math.min(1, L.light / 150) + monod(L.glucose, 1, g.Ks) * (g.mixo ? 1 : 0) : monod(L.glucose, 1, g.Ks);
  substrate = Math.min(1, substrate);
  const mu = (Math.LN2 / (g.doubling * 60)) * substrate * tFac * phF * (1 - fx.static) * (c.spore ? 0 : 1) * (c.atp > 0.3 ? 1 : 0);
  c.growthRate = mu;
  c.mass *= Math.exp(mu * dt);
  if (fx.killGrowing > 0 && mu > 0) {
    const maxMu = Math.LN2 / (g.doubling * 60);
    c.health -= fx.killGrowing * (mu / maxMu) * dt * 1.5;
    if (c.health <= 0) { kill(c, 'lysis', world, 'Cell wall synthesis blocked while growing → osmotic lysis'); return; }
  }
  const sc = type.style && type.style.fam === 24 ? 1 : Math.sqrt(c.mass);
  c.r = c.r0 * Math.min(1.45, sc) * c.sizeF;
  if (type.style && type.style.fam === 24 && type.style.variant === 3) c.mitosis = clamp((c.mass - 1.2) / 0.8, 0, 1);
  else c.mitosis = clamp((c.mass - 1.85) / 0.15, 0, 1) * 0.99;
  // Prokaryotic septum (binary fission) pinches the rod/coccus in the middle; hyphae
  // extend at the tip instead of pinching, so no furrow there.
  c.furrow = (type.style && type.style.fam === 24) ? 0 : c.mitosis;
  c.mitoStage = c.mitosis > 0.05 ? 5 : -1;
  if (c.mass >= 2 && !c.flags.contactInhibited) { c.mass = 1; world.divide(c, type); }
  // sporulation under starvation (Bacillus)
  if (type.behaviors.includes('sporulate') && L.glucose < 0.05 && !c.spore) { c.sporeT = (c.sporeT || 0) + dt; if (c.sporeT > 8 * 3600) { c.spore = true; c.flags.spore = true; } }
  if (c.spore && L.glucose > 1) { c.sporeT = (c.sporeT || 0) - dt * 4; if (c.sporeT <= 0) { c.spore = false; c.flags.spore = false; } }
}

function advanceCycle(c, type, world, L, fx, dt, Tf) {
  const P = type.phys, cy = P.cycle;
  const cancer = c.flags.cancer;
  const serum = type.kingdomName !== 'animal' || world.env.mediumId === 'culture' || world.env.mediumId === 'plasma';
  const egf = fx.agonist.EGFR || 0;
  const activatedLymph = type.behaviors.includes('adaptive') ? c.flags.activated : true;
  if (c.phase === 'G1' || c.phase === 'G0') {
    // A daughter that took the differentiated fate in an asymmetric division leaves the
    // proliferative pool for good (terminal differentiation; Alberts ch. 22).
    if (c.flags.differentiated && !cancer) { c.phase = 'G0'; c.quiescent = true; return; }
    const crowd = world.neighborCount(c, c.r * 2.6);
    const contact = !cancer && crowd > 5 && type.kingdomName === 'animal';
    if (!serum && !cancer && !egf) { c.phase = 'G0'; return; }
    if (contact || !activatedLymph || c.atp < 0.5) { c.phase = 'G0'; return; }
    if (c.phase === 'G0') { c.phase = 'G1'; c.phaseT = 0; }
  }
  let rate = (dt / 3600) * Math.min(1.6, Tf) * (1 + 0.3 * egf) * (cancer ? 1.3 : 1);
  if (c.phase === 'S') rate *= 1 - Math.max(fx.dhfr, fx.rnr);
  c.dna = Math.max(0, c.dna + fx.dnaDamage * dt * 2e-4 - dt * 2e-5);
  const damaged = c.dna > 0.25 && !c.flags.p53lost;
  if ((c.phase === 'G1' && c.phaseT >= cy.G1 || c.phase === 'G2' && c.phaseT >= cy.G2) && damaged) {
    c.arrestT += dt; if (c.arrestT > 24 * 3600 || c.dna > 0.9) kill(c, 'apoptosis', world, 'DNA damage checkpoint → p53-mediated apoptosis');
    return;
  }
  if (c.phase === 'S' && Math.max(fx.dhfr, fx.rnr) > 0.7) { c.arrestT += dt; if (c.arrestT > 30 * 3600) kill(c, 'apoptosis', world, 'S-phase arrest: no nucleotides for DNA synthesis'); }
  if (c.phase === 'M') {
    const spindle = Math.max(fx.tubulinDepoly, fx.tubulinStab);
    const prog = c.phaseT / cy.M;
    if (spindle > 0.5 && prog > 0.3) {
      c.arrestT += dt; c.mitosis = 0.4;
      if (c.arrestT > 10 * 3600) kill(c, 'apoptosis', world, 'Mitotic arrest (spindle assembly checkpoint) → mitotic catastrophe');
      return;
    }
  }
  c.phaseT += rate;
  const order = ['G1', 'S', 'G2', 'M'];
  // Contact inhibition acts at the restriction point: a crowded cell waits in G1 (it is
  // then in G0) and resumes the moment a neighbour leaves. A cell already past the
  // restriction point finishes the cycle it started — as real cells do (Alberts).
  if (c.phase === 'G1' && c.flags.contactInhibited) { c.phaseT = Math.min(c.phaseT, cy.G1); c.quiescent = true; return; }
  c.quiescent = false;
  if (c.phaseT >= cy[c.phase]) {
    c.phaseT -= cy[c.phase]; c.arrestT = 0;
    const next = order[(order.indexOf(c.phase) + 1) % 4];
    if (c.phase === 'M') {
      c.mitosis = 0;
      if (fx.actin > 0.5) { c.flags.binucleate = true; c.phase = 'G1'; return; }
      world.divide(c, type);
    }
    c.phase = next;
  }
  if (c.phase === 'M') {
    const prog = clamp(c.phaseT / cy.M, 0, 1);
    c.mitosis = prog;
    const ms = mitoProgress(prog);
    c.mitoStage = ms.index; c.furrow = ms.furrow; c.metaPlate = ms.plate;
  } else { c.mitosis = 0; c.furrow = 0; c.mitoStage = -1; }
}

// ---------------- behaviours ----------------
function nearestTarget(c, world, radius, pred) {
  let best = null, bd = radius * radius;
  world.query(c.x, c.y, radius, (o) => {
    if (o === c || !pred(o)) return;
    const dx = o.x - c.x, dy = o.y - c.y, d2 = dx * dx + dy * dy;
    if (d2 < bd) { bd = d2; best = o; }
  });
  return best;
}
function moveToward(c, tx, ty, speed, dt) {
  const dx = tx - c.x, dy = ty - c.y, d = Math.hypot(dx, dy) || 1;
  c.vx = (dx / d) * speed; c.vy = (dy / d) * speed;
  c.heading = Math.atan2(dy, dx);
}
function randomWalk(c, rng, speed, persist, dt) {
  c.persistT -= dt;
  if (c.persistT <= 0) { c.heading += (rng() - 0.5) * 2.2; c.persistT = persist * (0.5 + rng()); }
  c.vx = Math.cos(c.heading) * speed; c.vy = Math.sin(c.heading) * speed;
}

function behave(c, type, world, L, fx, dt, Tf) {
  const B = type.behaviors, P = type.phys, rng = world.rng;
  // a cell held by junctions has to drag its partners: a mating pair or chain swims slowly
  const speed = (P.speed ? P.speed.value : 0) * Math.min(1.5, Tf) * (c.atp > 0.4 ? 1 : c.atp / 0.4) / (1 + (c.bonded || 0) * 2);
  c.vx = 0; c.vy = 0;
  const canMove = !c.fixed && !c.fixedChem && fx.actin < 0.5;
  // immune: phagocytes
  if (B.includes('phagocyte') && canMove) {
    const sense = type.id === 'neutrophil' ? 250 : 150;
    const t = nearestTarget(c, world, sense, (o) => {
      const ot = world.typeOf(o);
      if (!ot) return false;
      if (o.engulfedBy) return false;
      const microbe = ['bacteria', 'fungus', 'archaea'].includes(ot.kingdomName) && ot.size?.value < 15 || (ot.kingdomName === 'protist' && o.flags.parasiteFree);
      return (microbe && (o.alive || true)) || (!o.alive && o.deadT > 30 && ot.kingdomName !== 'virus') || (o.flags.opsonized && ot.kingdomName !== 'virus');
    });
    if (t) {
      const reach = c.r + t.r;
      const d = Math.hypot(t.x - c.x, t.y - c.y);
      if (d < reach * 1.05) {
        c.phagoT = (c.phagoT || 0) + dt * (t.flags.opsonized ? 3 : 1);
        if (c.phagoT > (type.id === 'neutrophil' ? 20 : 45)) {
          c.phagoT = 0; c.eaten++;
          world.engulf(c, t);
          if (type.id === 'neutrophil' && c.eaten > 15) kill(c, 'apoptosis', world, 'Neutrophil died after ingesting many bacteria (becomes pus)');
        }
      } else { c.chasing = true; moveToward(c, t.x, t.y, speed, dt); }
    } else { c.chasing = false; if (speed > 0) randomWalk(c, rng, speed * 0.4, 60, dt); }
  } else if (B.includes('kill-infected') && canMove) {
    const ready = type.id === 'nk' || c.flags.activated || world.immune?.cd8Active;
    const t = ready ? nearestTarget(c, world, 200, (o) => o.alive && o !== c && ((o.infections && o.infections.some((f) => f.progress > 0.15)) || (o.flags.cancer && (type.id === 'nk' ? !o.flags.mhcNormal : true) && !o.flags.immuneEvasion))) : null;
    if (t) {
      const d = Math.hypot(t.x - c.x, t.y - c.y);
      if (d < (c.r + t.r) * 1.1) { c.killT = (c.killT || 0) + dt; if (c.killT > 300) { c.killT = 0; kill(t, 'apoptosis', world, `Killed by ${type.name} (perforin/granzyme)`); } }
      else moveToward(c, t.x, t.y, speed, dt);
    } else if (speed > 0) randomWalk(c, rng, speed * 0.5, 90, dt);
  } else if (B.includes('crawl') && canMove && !c.detached) {
    randomWalk(c, rng, speed, type.id === 'keratocyte' ? 600 : 300, dt);
  } else if (B.includes('swim') && canMove) {
    if (type.kingdomName === 'bacteria') { // run and tumble (Berg): ≈1 s runs, 0.1 s tumbles
      c.persistT -= dt;
      if (c.persistT <= 0) { c.heading += (rng() - 0.5) * 2 * 1.2; c.persistT = 1 * (-Math.log(rng() + 1e-9)); }
      // chemotaxis up glucose gradient: longer runs when concentration rising
      const g = L.glucose; if (c.lastG !== undefined && g > c.lastG) c.persistT += dt * 0.6; c.lastG = g;
    } else { c.persistT -= dt; if (c.persistT <= 0) { c.heading += (rng() - 0.5) * 0.6; c.persistT = 2 + rng() * 3; } }
    c.vx = Math.cos(c.heading) * speed; c.vy = Math.sin(c.heading) * speed;
  }
  // neurons: integrate-and-fire (simplified; HH used in patch clamp)
  if (B.includes('fire')) {
    c.refr -= dt;
    const blocked = fx.naBlock > 0.7;
    const drive = (B.includes('pacemaker') ? 1 : 0) * 3 + (fx.agonist.iGluR || 0) * 30 + (fx.agonist.nAChR || 0) * 10 + (c.vm > -50 ? (c.vm + 50) * 0.5 : 0) + (c.stim || 0) - (fx.agonist['GABA-A'] || 0) * 30;
    if (!blocked && c.refr <= 0 && drive > 0 && rng() < drive * dt * (world.visualSlow ? 0.3 : 1)) { c.refr = 0.25; c.spikeT = world.time; c.glow = 1; world.onSpike && world.onSpike(c); }
    c.stim = Math.max(0, (c.stim || 0) - dt * 20);
  }
  // cardiac beating: intrinsic oscillator ≈1.2 Hz, β-adrenergic speeds up, coupling via gap junctions
  if (B.includes('beat')) {
    const f = 1.1 * (1 + 0.8 * (fx.agonist.betaAdrenergic || 0)) * (1 - 0.3 * fx.pumpBlock) * Math.min(1.5, Tf) * (fx.naBlock > 0.8 ? 0 : 1) * (c.atp > 0.4 ? 1 : 0);
    const old = c.beatPh;
    c.beatPh += f * Math.min(dt, 0.05);
    world.query(c.x, c.y, c.r * 2.4, (o) => { if (o !== c && o.type === c.type && o.alive) { const d = o.beatPh - c.beatPh; c.beatPh += 0.4 * Math.sin(2 * Math.PI * d) * Math.min(dt, 0.05) * 3; } });
    if (Math.floor(c.beatPh) !== Math.floor(old)) { c.glow = 1; world.onBeat && world.onBeat(c); }
    const ph = c.beatPh % 1;
    c.phase2 = ph < 0.3 ? Math.sin((ph / 0.3) * Math.PI) * (1 + 0.5 * fx.pumpBlock) : 0;
  }
  // Gq-coupled second messenger: muscarinic / histamine / α1 / purinergic agonists raise
  // IP₃ and set off calcium-induced calcium release (GDB 1990). The cytosolic Ca²⁺
  // transient — not the agonist directly — is what drives smooth-muscle contraction and
  // regulated secretion, and it is frequency-encoded (Berridge). Tracked on every animal
  // cell that has a Gq input so the inspector and renderer can show the oscillation.
  const beta = type.kingdomName === 'animal' ? gqDrive(fx) : 0;
  if (beta > 0.05 || c.cai !== undefined) {
    const spike = stepCaCell(c, beta, dt);
    if (spike) c.glow = Math.max(c.glow, 0.7);
    c.caBeta = beta;
  }
  if (B.includes('contract') && !B.includes('beat')) {
    const nic = (fx.agonist.nAChR || 0) + (c.stim || 0); // skeletal-type direct drive
    // calcium-driven contraction: tension tracks the cytosolic Ca²⁺ (µM), sigmoid around ~0.5 µM
    const caTension = c.cai !== undefined ? clamp((c.cai - 0.3) / 0.7, 0, 1) : 0;
    const target = Math.max(nic > 0.2 ? 1 : 0, caTension);
    c.phase2 += (target - c.phase2) * Math.min(1, dt * 5);
    if (target > 0.2) c.glow = Math.max(c.glow, 0.5);
    c.stim = Math.max(0, (c.stim || 0) - dt * 2);
  }
  // pigment cells: fish melanophores aggregate with adrenaline (α2), disperse otherwise
  if (B.includes('melanophore')) {
    const agg = Math.max(fx.agonist.alpha2 || 0, fx.agonist.betaAdrenergic ? fx.agonist.betaAdrenergic * 0.9 : 0, L.light > 400 ? 0.3 : 0);
    c.phase2 += (agg - c.phase2) * Math.min(1, dt / 120);
  }
  // guard cells: light opens (H⁺-ATPase → K⁺ uptake), ABA and high CO₂ close
  if (B.includes('stomata')) {
    const target = clamp(Math.min(1, L.light / 300) * (1 - (fx.agonist.ABA || 0)) * (world.env.pco2 > 2.2 * world.env.m.pco2 ? 0.4 : 1) * (c.vol > 0.9 ? 1 : 0.2), 0, 1);
    c.phase2 += (target - c.phase2) * Math.min(1, dt / 900);
  }
  // β cells: insulin release when depolarised (glucose-stimulated); α cells: glucagon when glucose low
  // insulin release begins once the KATP-driven Vm passes about −60 mV, i.e. glucose above ≈7 mM (Guyton & Hall)
  if (B.includes('secreteInsulin') && c.vm > -60 && world.secrete) world.secrete(c, 'insulin', 2e-15 * dt * (c.vm + 60));
  if (B.includes('secreteGlucagon') && L.glucose < 4 && world.secrete) world.secrete(c, 'glucagon', 1e-15 * dt * (4 - L.glucose));
  if (B.includes('degranulate') && c.flags.sensitized && L.chems && (L.chems.allergen || 0) > 1e-9 && !c.flags.degranulated && !(fx.agonist.mastStabilizer)) {
    c.flags.degranulated = true; c.glow = 1; world.secrete && world.secrete(c, 'histamine', 5e-6, 25);
  }
  if (B.includes('clot')) {
    const act = clamp((world.injuryNear ? world.injuryNear(c) : 0) + (fx.agonist.P2Y1 || 0) + (L.chems && L.chems.thrombin ? 1 : 0), 0, 1) * (1 - 0.8 * (c.flags.cox1Blocked ? 1 : 0)) * (1 - (fx.antagonist.P2Y12 || 0) * 0.7);
    c.phase2 += (act - c.phase2) * Math.min(1, dt / 20);
  }
  if (B.includes('cnidocyte') && L.chems && (L.chems.prey || 0) > 0 && c.phase2 < 1) c.phase2 = Math.min(1, c.phase2 + dt * 20);
  // bioluminescence: needs O₂ and ATP; dinoflagellates flash when the medium is disturbed
  // (shear), fireflies and bacteria glow steadily. Shown as a sustained glow.
  if (B.includes('luminesce') && c.atp > 0.3) {
    const trigger = type.kingdomName === 'protist' ? Math.min(1, (world.shearPa || 0) / 0.1) : 0.6;
    c.lum = Math.max((c.lum || 0) * Math.exp(-dt / (type.kingdomName === 'protist' ? 0.4 : 4)), trigger * (c.atp > 0.4 ? 1 : 0));
    c.glow = Math.max(c.glow, c.lum * 0.9);
  }
  // social amoeba cAMP relay: a starving cell releases a cAMP pulse and chases the gradient
  if (B.includes('cAMP') && world.secrete) {
    const starving = L.glucose < 0.3;
    if (starving && c.atp > 0.3) {
      c.campT = (c.campT || rng() * 360) + dt;
      if (c.campT > 360) { c.campT = 0; world.secrete(c, 'camp', 2e-8, 30); c.glow = Math.max(c.glow, 0.5); }
    }
  }
  // predatory bacteria home in on prey and burst it from inside
  if (B.includes('predator') && canMove && c.atp > 0.3) {
    const prey = nearestTarget(c, world, 120, (o) => { const ot = world.typeOf(o); return o.alive && ot && ot.kingdomName === 'bacteria' && ot.id !== type.id && (ot.gram === '-' || !ot.gram); });
    if (prey) {
      const d = Math.hypot(prey.x - c.x, prey.y - c.y);
      if (d < c.r + prey.r + 0.5) { c.preyT = (c.preyT || 0) + dt; if (c.preyT > 3600) { c.preyT = 0; prey.hookDmg = (prey.hookDmg || 0) + 1; prey.hookWhy = 'Invaded and consumed from within by ' + type.name; c.mass += 0.4; } }
      else { moveToward(c, prey.x, prey.y, speed, dt); }
    } else randomWalk(c, rng, speed, 2, dt);
  }
  // positional information: a cell reads the local morphogen concentration and commits to
  // one of three fates by crossing fixed thresholds (Wolpert's French-flag model). Fate 2
  // nearest the source, fate 1 at intermediate levels, fate 0 in the low tail.
  if (B.includes('morphogenSense')) {
    const M = (L.chems && L.chems.morphogen) || 0;
    const fate = M > 3e-4 ? 2 : M > 8e-5 ? 1 : 0;
    // commitment ratchets up and, once high, is remembered (differentiation is not freely reversible)
    if (fate > (c.fate ?? -1)) { c.fate = fate; if (fate >= 1) c.flags.committed = true; }
    else if (c.fate === undefined) c.fate = fate;
    c.morphogen = M;
  }
  // cytoplasmic streaming: a visible internal churn in giant plant/algal and slime-mould cells
  if (B.includes('streaming')) c.stream = (c.stream || 0) + dt * ((type.phys.extra?.streaming?.value || 5) / 10);
  if (c.glow > 0) c.glow = Math.max(0, c.glow - dt * (world.visualSlow ? 1.5 : 4));
  // Brownian motion for unattached small particles/cells (Stokes–Einstein)
  if (!c.fixed && !c.bonded && Math.abs(c.vx) + Math.abs(c.vy) === 0) {
    const Dm = KT / (6 * Math.PI * 1e-3 * Math.max(c.r, 0.02) * 1e-6) * 1e12; // µm²/s
    const s = Math.sqrt(2 * Dm * dt);
    c.x += s * rng.normal(); c.y += s * rng.normal();
  }
}
