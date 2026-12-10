// BENCH DEVICES AND BARRIERS
// Things you can leave in the dish that keep acting: a heating or cryo probe, a stimulating
// electrode, a micro-pump that releases a substance, a nutrient feeder, an oxygen line, and
// walls (culture inserts, PDMS barriers) that cells cannot pass.
// Thermal damage uses the same Arrhenius-like rule as the rest of the simulator; pacing uses
// real stimulus frequencies; release rates are in mol/L per second at the outlet.
import { kill } from './cellsim.js';

export const DEVICE_TYPES = {
  heater: { name: 'Heating probe', glyph: '🔥', color: '#ff8a5c', about: 'A resistive tip that warms the medium around it. Cells within reach feel the probe temperature, falling off with distance; proteins start to denature a few degrees above each cell type’s tolerance (≈43 °C for human cells, ≈50 °C for E. coli, > 80 °C for Thermus).' },
  cryo: { name: 'Cryo-probe', glyph: '❄', color: '#7ad7ff', about: 'Cryoablation: cells near the tip freeze, ice crystals rupture their membranes. The kill zone of a clinical cryoprobe is the −20 to −40 °C isotherm.' },
  electrode: { name: 'Stimulating electrode', glyph: '⚡', color: '#ffe14d', about: 'Delivers brief current pulses at a set frequency. Neurons fire, skeletal and smooth muscle contract, and heart cells are captured and paced at the electrode’s rate if it is faster than their own.' },
  pump: { name: 'Micro-pump', glyph: '💉', color: '#b18cff', about: 'Releases a substance continuously at its outlet, building a steady gradient as release balances diffusion — the setup behind every chemotaxis and morphogen experiment.' },
  feeder: { name: 'Nutrient feeder', glyph: '🍬', color: '#9be15d', about: 'A slow glucose source. Cells grow towards it and the starved far side of a colony recovers.' },
  oxygen: { name: 'Oxygen line', glyph: '🫧', color: '#8fd3ff', about: 'Bubbles oxygen into the medium at one spot, relieving a hypoxic core locally. Needs the oxygen field (Physics → dish).' },
};

export function addDevice(world, kind, x, y, opts = {}) {
  const d = { id: (world.nextDeviceId = (world.nextDeviceId || 0) + 1), kind, x, y, r: opts.r ?? 60, on: true, t: 0, ...opts };
  world.devices.push(d);
  return d;
}
export function removeDeviceNear(world, x, y, r = 40) {
  let best = -1, bd = Infinity;
  world.devices.forEach((d, i) => { const dd = Math.hypot(d.x - x, d.y - y); if (dd < Math.max(r, d.r * 0.5) && dd < bd) { bd = dd; best = i; } });
  if (best >= 0) return world.devices.splice(best, 1)[0];
  return null;
}

// Temperature a cell feels from heating/cooling probes at (x,y).
export function probeTemp(world, x, y) {
  let T = world.env.temp;
  for (const d of world.devices) {
    if (!d.on || (d.kind !== 'heater' && d.kind !== 'cryo')) continue;
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist > d.r * 2) continue;
    // steady-state conduction from a small sphere: ΔT ∝ 1/r beyond the tip, flat inside it
    const f = dist <= d.r * 0.5 ? 1 : Math.max(0, (d.r * 0.5) / dist - 0.25) / 0.75;
    T += (d.temp - world.env.temp) * f;
  }
  return T;
}

export function stepDevices(world, dt) {
  if (dt <= 0) return;
  const env = world.env;
  for (const d of world.devices) {
    if (!d.on) continue;
    d.t += dt;
    if (d.kind === 'heater' || d.kind === 'cryo') {
      world.query(d.x, d.y, d.r * 2, (c) => {
        if (!c.alive) return;
        const t = world.typeOf(c); if (!t || t.kingdomName === 'virus') { if (t && probeTemp(world, c.x, c.y) > 60) kill(c, 'lysis', world, 'Heat-inactivated: capsid proteins denatured'); return; }
        const T = probeTemp(world, c.x, c.y);
        c.probeT = T;
        const P = t.phys;
        if (T > P.temp.max) { c.hookDmg = (c.hookDmg || 0) + 1e-3 * Math.exp(Math.min(30, (T - P.temp.max) / 1.5)); c.hookWhy = `Heat: ${T.toFixed(1)} °C from the probe exceeds tolerance (~${P.temp.max} °C)`; }
        if (T < (P.temp.min ?? -1)) {
          // below about −20 °C ice forms inside the cell and kills it outright
          if (T < -20) kill(c, 'lysis', world, `Frozen at ${T.toFixed(0)} °C: intracellular ice ruptured the membranes`);
          else { c.hookDmg = (c.hookDmg || 0) + 4e-3; c.hookWhy = `Freezing: ${T.toFixed(1)} °C near the cryo-probe`; }
        }
      });
    } else if (d.kind === 'electrode') {
      const period = 1 / Math.max(0.05, d.hz || 1);
      d.acc = (d.acc || 0) + dt;
      if (d.acc >= period) {
        d.acc %= period; d.pulses = (d.pulses || 0) + 1; d.flash = 1;
        world.query(d.x, d.y, d.r, (c) => {
          if (!c.alive || Math.hypot(c.x - d.x, c.y - d.y) > d.r + c.r) return;
          const B = world.typeOf(c).behaviors;
          if (B.includes('fire')) c.stim = (c.stim || 0) + 60;
          if (B.includes('contract') && !B.includes('beat')) c.stim = Math.max(c.stim || 0, 1.5);
          if (B.includes('beat') && c.beatPh % 1 > 0.35) { c.beatPh = Math.ceil(c.beatPh) + 1e-3; c.glow = 1; world.onBeat && world.onBeat(c); }
          if (B.includes('excitable') && !B.includes('fire')) c.glow = Math.max(c.glow || 0, 0.6);
          c.paced = world.time;
        });
      }
    } else if (d.kind === 'pump' && d.chem && world.reg.chem(d.chem)) {
      env.add(d.chem, 'drop', { x: d.x, y: d.y, conc: (d.rate || 1e-9) * dt, radius: Math.max(env.dx * 0.6, 15) });
    } else if (d.kind === 'feeder') {
      env.add('glucose', 'drop', { x: d.x, y: d.y, conc: (d.rate || 2e-5) * dt, radius: Math.max(env.dx * 0.6, 20) });
      if (env.gluOn) env.consumeGlucose(d.x, d.y, -(d.rate || 2e-5) * 1000 * dt);
    } else if (d.kind === 'oxygen') {
      if (env.o2On) env.consumeO2(d.x, d.y, -(d.rate || 40) * dt);
    }
  }
}

// ------------------------------------------------------------------ walls
// Segments {x1,y1,x2,y2,w}. A cell overlapping a wall is pushed back out along the normal.
export function addWall(world, x1, y1, x2, y2, w = 12) {
  const wall = { x1, y1, x2, y2, w };
  world.walls.push(wall);
  return wall;
}
function segDist(px, py, w) {
  const vx = w.x2 - w.x1, vy = w.y2 - w.y1, L2 = vx * vx + vy * vy || 1;
  let t = ((px - w.x1) * vx + (py - w.y1) * vy) / L2; t = Math.max(0, Math.min(1, t));
  const qx = w.x1 + vx * t, qy = w.y1 + vy * t;
  return { d: Math.hypot(px - qx, py - qy), qx, qy };
}
export function wallNear(world, x, y, r = 20) {
  let best = -1, bd = Infinity;
  world.walls.forEach((w, i) => { const s = segDist(x, y, w); if (s.d < r + w.w && s.d < bd) { bd = s.d; best = i; } });
  return best;
}
export function wallMechanics(world) {
  if (!world.walls || !world.walls.length) return;
  for (const c of world.cells) {
    if (c.fixed) continue;
    for (const w of world.walls) {
      const s = segDist(c.x, c.y, w);
      const minD = c.r + w.w / 2;
      if (s.d < minD) {
        const d = s.d || 0.01;
        let nx = (c.x - s.qx) / d, ny = (c.y - s.qy) / d;
        if (s.d === 0) { nx = -(w.y2 - w.y1); ny = w.x2 - w.x1; const m = Math.hypot(nx, ny) || 1; nx /= m; ny /= m; }
        c.x = s.qx + nx * minD; c.y = s.qy + ny * minD;
        c.heading = Math.atan2(ny, nx) + (world.rng() - 0.5);
      }
    }
  }
}
