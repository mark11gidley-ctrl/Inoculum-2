// PHYSICS BENCHES — the mechanics of life at cellular scale, computed from the live dish.
// Sources: Phillips et al. Physical Biology of the Cell; Guyton & Hall; Berg, Random Walks in
// Biology; Evans & Needham (membrane rupture); Goldman et al. 1967 (shear on adherent spheres);
// Marshall et al. Nature 423:190 (selectin bonds); BioNumbers.
import { h, esc, openModal, slider, toast, fmtNum } from './dom.js';
import { drawChart } from './graphs.js';
import { log, addTable } from './notebook.js';
import * as PH from '../sim/physics.js';

const f = (x, d = 2) => (Math.abs(x) >= 1e5 || (Math.abs(x) < 1e-3 && x !== 0) ? x.toExponential(2) : x.toFixed(d));
const row = (k, v, note = '') => h('tr', {}, h('td', {}, k), h('td', { class: 'mono' }, v), h('td', { class: 'dim' }, note));
const table = (rows) => h('table', { class: 'kv' }, h('tbody', {}, ...rows));

// ---------------------------------------------------------------- 1. dish physics readout

function benchDish(app) {
  const body = h('div', {});
  const pick = h('select', { class: 'sel' });
  const refresh = () => {
    const live = app.world.cells.filter((c) => c.alive);
    const ids = [...new Set(live.map((c) => c.type))];
    pick.innerHTML = '';
    for (const id of ids) pick.append(h('option', { value: id }, app.world.reg.cell(id).name));
    if (!ids.length) pick.append(h('option', { value: '' }, '— put a cell in the dish —'));
  };
  const out = h('div', {});
  const draw = () => {
    const id = pick.value;
    const c = app.world.cells.find((x) => x.alive && x.type === id);
    const R = app.world.physicsReport(c);
    out.innerHTML = '';
    out.append(h('h4', {}, 'The fluid'), table([
      row('Medium', app.world.env.mediumId, 'set in the environment panel'),
      row('Temperature', f(R.fluid.temp, 1) + ' °C'),
      row('Viscosity', f(R.fluid.eta * 1000, 3) + ' mPa·s', 'water is 0.69 mPa·s at 37 °C, 1.00 at 20 °C'),
      row('Density', f(R.fluid.rho, 1) + ' kg/m³'),
      row('Fill depth', f(app.world.env.depthUm, 0) + ' µm', 'sets how fast oxygen comes back from the air'),
    ]));
    if (!c) { out.append(h('p', { class: 'dim' }, 'Spawn a cell to see its mechanics.')); return; }
    const t = app.world.typeOf(c);
    out.append(h('h4', {}, 'This ' + t.name), table([
      row('Radius', f(R.radiusUm, 2) + ' µm'),
      row('Volume', f(R.volumeFl, 1) + ' fL', '1 fL = 1 µm³'),
      row('Mass', f(R.massPg, 2) + ' pg'),
      row('Stiffness (Young\'s modulus)', f(R.stiffnessPa / 1000, 2) + ' kPa', 'red cell 0.026, fibroblast 1.5, E. coli 15 000'),
      row('Drag coefficient', f(R.dragPnPerUmS, 3) + ' pN per µm/s', 'Stokes: 6πηr'),
      row('Speed now', f(R.speedUmS, 2) + ' µm/s'),
      row('Reynolds number', f(R.reynolds) , R.reynolds < 1 ? 'viscosity rules — no coasting, no inertia' : 'inertia matters'),
      row('Coasting time if it stops', f(R.coastingS * 1e6, 3) + ' µs', 'it stops within a fraction of its own width'),
      row('Brownian D', f(R.brownianD, 3) + ' µm²/s', 'Stokes–Einstein: kT/6πηr'),
      row('Brownian wander in 1 s', f(R.brownianPerSecond, 3) + ' µm', '√(2Dt), per axis'),
      row('Settling at 1 g', f(R.settleUmS, 3) + ' µm/s', f(R.settleUmS * 3.6, 1) + ' mm/h'),
      row('Péclet number (swim vs diffuse)', f(R.pecletSwim), R.pecletSwim > 1 ? 'swimming beats diffusion' : 'diffusion wins — swimming is pointless at this size'),
      row('Cortical pressure (Laplace)', f(R.cortexPa, 1) + ' Pa', '2γ/r'),
      row('Charge to shift Vm by 100 mV', f(PH.chargeForDeltaV(R.radiusUm, 100)) + ' ions', 'a vanishing fraction of the cell\'s ions'),
    ]));
    const hyp = app.world.env;
    out.append(h('h4', {}, 'Oxygen in the dish'), table([
      row('Set point (from the air)', f(hyp.o2, 1) + ' mmHg'),
      row('Mean in the medium', f(hyp.meanO2(), 1) + ' mmHg'),
      row('Lowest anywhere', f(hyp.minO2(), 1) + ' mmHg', hyp.minO2() < 10 ? 'hypoxic — cells there are glycolytic' : 'no hypoxia yet'),
      row('Consumption per cell', f(hyp.o2PerCell, 4) + ' mmHg/s', '5 × 10⁻¹⁷ mol/s, spread over one grid square'),
      row('Re-supply rate', f(hyp.o2Supply, 4) + ' /s', '2D/L² for the fill depth'),
      row('Krogh penetration at this PO₂', f(PH.kroghPenetration(hyp.o2), 0) + ' µm', 'how far O₂ reaches into working tissue'),
    ]));
    out.append(h('h4', {}, 'Glucose in the dish'), table([
      row('Set point (the medium)', f(hyp.glucose, 2) + ' mM'),
      row('Mean in the medium', f(hyp.meanGlucose(), 2) + ' mM'),
      row('Lowest anywhere', f(hyp.minGlucose(), 2) + ' mM', hyp.minGlucose() < hyp.glucose * 0.5 ? 'a colony is starving its own middle' : 'no local starvation'),
      row('Consumption per cell', hyp.gluPerCell.toExponential(2) + ' mM/s', '2 × 10⁻¹⁶ mol/s; four times this on glycolysis alone'),
      row('Re-supply rate', hyp.gluSupply.toExponential(2) + ' /s', '2D/L² for the fill depth'),
    ]));
    const S = app.world.interStats;
    out.append(h('h4', {}, 'What the cells are doing to each other'), table([
      row('Following a gradient', String(S.recruited), 'cells climbing fMLP, damage signals or chemokine right now'),
      row('Arrested by their neighbours', String(S.inhibited), 'contact inhibition — they resume when the crowd thins'),
      row('Bacteria at quorum', String(S.quorum), 'above 5 nM autoinducer: biofilm behaviour switches on'),
      row('T cells activated by contact', String(S.presented), 'antigen presentation needs touching, not proximity'),
      row('B cells licensed', String(S.helped), 'help given by activated CD4 cells'),
      row('Damage signal peak', app.world.env.max('damp').toExponential(2) + ' M', 'released by necrosis, never by apoptosis'),
      row('Bacterial fMLP peak', app.world.env.max('fmlp').toExponential(2) + ' M', 'what the neutrophils are smelling'),
      row('Microbes coated with antibody', String(S.opsonised), 'opsonised by plasma cells nearby — eaten three times faster'),
      row('Cells lost to anoikis', String(S.anoikis), 'anchorage-dependent cells adrift with nothing to hold'),
      row('Lactate in the medium', (hyp.max('lactate') * 1000).toFixed(2) + ' mM', 'fermentation waste; it carries a proton out with it'),
      row('Local pH where you are looking', f(hyp.local(app.world.size / 2, app.world.size / 2).pH, 2), 'spent medium turns acid, as the colour of phenol red shows'),
      row('Cells living off lactate', String(app.world.cells.filter((c) => c.flags.lactateFed).length), 'the lactate shuttle: neighbours ferment, these oxidise'),
      row('Drug being destroyed locally', String(S.degraded), 'β-lactamase producers protecting the cells around them'),
    ]));
  };
  pick.onchange = draw;
  refresh(); draw();
  const depth = slider('Fill depth (µm)', 50, 5000, 50, app.world.env.depthUm, (v) => { app.world.env.setDepth(v); draw(); }, (v) => v + ' µm');
  const grav = slider('Gravity (× g)', 0, 20, 0.5, app.world.gravityG, (v) => { app.world.gravityG = v; draw(); }, (v) => v + ' × g');
  const toggles = h('div', { class: 'row' },
    h('label', {}, h('input', { type: 'checkbox', checked: app.world.brownian, onchange: (e) => { app.world.brownian = e.target.checked; } }), ' Brownian motion'),
    h('label', {}, h('input', { type: 'checkbox', checked: app.world.adhesionOn, onchange: (e) => { app.world.adhesionOn = e.target.checked; } }), ' Adhesion'),
    h('label', {}, h('input', { type: 'checkbox', checked: app.world.env.o2On, onchange: (e) => { app.world.env.o2On = e.target.checked; draw(); } }), ' Oxygen field'),
    h('label', {}, h('input', { type: 'checkbox', checked: app.world.env.gluOn, onchange: (e) => { app.world.env.gluOn = e.target.checked; draw(); } }), ' Glucose field'),
    h('label', {}, h('input', { type: 'checkbox', checked: app.world.interactionsOn, onchange: (e) => { app.world.interactionsOn = e.target.checked; draw(); } }), ' Cell–cell interactions'),
  );
  body.append(
    h('p', { class: 'dim' }, 'Everything here is computed from the cell and the medium you actually have in the dish — no fitted constants.'),
    h('div', { class: 'row' }, h('label', {}, 'Cell: '), pick, h('button', { class: 'btn sm', onclick: () => { refresh(); draw(); } }, 'Refresh')),
    depth, grav, toggles, out,
    h('button', {
      class: 'btn', onclick: () => {
        const R = app.world.physicsReport(app.world.cells.find((x) => x.alive && x.type === pick.value));
        log(app, 'Dish physics', `${pick.options[pick.selectedIndex]?.text || 'dish'}: Re = ${f(R.reynolds)}, D = ${f(R.brownianD, 3)} µm²/s, drag = ${f(R.dragPnPerUmS, 3)} pN/(µm/s), settling ${f(R.settleUmS * 3.6, 1)} mm/h at 1 g.`);
        toast(app, 'Noted in the notebook');
      },
    }, 'Record in notebook'),
  );
  openModal('Dish physics — the mechanics of what is in front of you', body, { wide: true });
}

// ---------------------------------------------------------------- 2. flow chamber / shear

function benchFlow(app) {
  const body = h('div', {});
  const c = h('canvas', { class: 'struct' });
  const d = devicePixelRatio || 1; c.width = 640 * d; c.height = 300 * d;
  c.style.width = '640px'; c.style.height = '300px';
  let vmax = 1000, radius = 15, cellR = 4, medium = 'blood', adhesion = 0.9;
  const out = h('div', {});
  const VESSELS = [
    { n: 'Capillary', r: 4, v: 1000, tau: '1–2 Pa' },
    { n: 'Arteriole', r: 15, v: 5000, tau: '3–5 Pa' },
    { n: 'Artery', r: 2000, v: 400000, tau: '1–7 Pa' },
    { n: 'Vein', r: 2500, v: 100000, tau: '0.1–0.6 Pa' },
    { n: 'Flow chamber', r: 125, v: 2000, tau: 'set by the pump' },
  ];
  const draw = () => {
    const eta = PH.mediumViscosity(medium, 37);
    const tau = PH.wallShearStress(vmax, radius, eta);
    const gamma = PH.shearRate(tau, eta);
    const F = PH.shearForceOnCell(cellR, tau);
    const hold = PH.BOND_FORCE.integrin * (6 + 40 * adhesion);
    const g = c.getContext('2d'), W = c.width, H = c.height;
    g.save(); g.scale(d, d);
    g.clearRect(0, 0, W, H);
    const w = W / d, hh = H / d;
    // vessel walls and the parabolic profile
    g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(40, 40, w - 80, hh - 100);
    g.strokeStyle = '#90cdf4'; g.lineWidth = 2;
    g.beginPath();
    for (let i = 0; i <= 40; i++) {
      const y = 40 + (hh - 100) * (i / 40);
      const rel = ((y - (40 + (hh - 100) / 2)) / ((hh - 100) / 2));
      const u = PH.poiseuilleProfile(rel, 1);
      const x = 60 + u * (w - 220);
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
    for (let i = 1; i < 10; i++) {
      const y = 40 + (hh - 100) * (i / 10);
      const rel = (y - (40 + (hh - 100) / 2)) / ((hh - 100) / 2);
      const u = PH.poiseuilleProfile(rel, 1);
      g.strokeStyle = 'rgba(144,205,244,0.5)'; g.lineWidth = 1;
      g.beginPath(); g.moveTo(60, y); g.lineTo(60 + u * (w - 220), y); g.stroke();
      g.beginPath(); g.moveTo(60 + u * (w - 220), y); g.lineTo(60 + u * (w - 220) - 5, y - 3); g.lineTo(60 + u * (w - 220) - 5, y + 3); g.closePath();
      g.fillStyle = 'rgba(144,205,244,0.6)'; g.fill();
    }
    // the adherent cell at the wall
    const detach = F > hold;
    g.fillStyle = detach ? '#fc8181' : '#68d391';
    g.beginPath(); g.arc(150, hh - 62, 14, 0, 7); g.fill();
    g.fillStyle = '#e2e8f0'; g.font = '12px system-ui';
    g.fillText(detach ? 'swept away' : 'holding on', 172, hh - 58);
    g.fillStyle = '#a0aec0'; g.font = '11px system-ui';
    g.fillText('wall', 42, hh - 46);
    g.fillText('centre line', w - 150, 40 + (hh - 100) / 2);
    g.restore();
    out.innerHTML = '';
    out.append(table([
      row('Viscosity (' + medium + ')', f(eta * 1000, 3) + ' mPa·s'),
      row('Wall shear stress', f(tau, 3) + ' Pa', '2η·vmax/R'),
      row('Shear rate', f(gamma, 0) + ' /s', gamma > 5000 ? 'high enough to activate platelets through von Willebrand factor' : 'below the platelet activation threshold (≈5000 /s)'),
      row('Force on the adherent cell', f(F, 0) + ' pN', 'Goldman: 32r²τ'),
      row('Bonds needed to hold', f(F / PH.BOND_FORCE.integrin, 1), 'one integrin–fibronectin bond breaks at ≈90 pN'),
      row('Verdict', detach ? 'detaches' : 'stays attached', detach ? 'this is how shear clears loosely adherent cells' : ''),
      row('Mean velocity', f(vmax / 2, 0) + ' µm/s'),
      row('Flow', f(PH.poiseuilleFlow(radius, vmax), 3) + ' nL/s'),
      row('Reynolds number of the vessel', f(PH.reynolds(radius * 2, vmax, PH.mediumDensity(medium, 37), eta), 3), 'laminar below about 2000'),
    ]));
  };
  const medSel = h('select', { class: 'sel', onchange: (e) => { medium = e.target.value; draw(); } },
    ...['blood', 'plasma', 'culture', 'saline', 'mucus'].map((m) => h('option', { value: m, selected: m === medium }, m)));
  const presets = h('div', { class: 'row' }, ...VESSELS.map((v) => h('button', {
    class: 'btn sm', onclick: () => { radius = v.r; vmax = v.v; draw(); toast(app, `${v.n}: real wall shear ${v.tau}`); },
  }, v.n)));
  body.append(
    h('p', { class: 'dim' }, 'A cell in flow feels shear stress, not speed. Blood vessels are built around keeping that stress in a narrow band — about 1–2 Pa — whatever their size.'),
    presets, c,
    h('div', { class: 'row' }, h('label', {}, 'Medium: '), medSel),
    slider('Centre-line velocity (µm/s)', 10, 20000, 10, vmax, (v) => { vmax = v; draw(); }, (v) => v + ' µm/s'),
    slider('Vessel radius (µm)', 3, 3000, 1, radius, (v) => { radius = v; draw(); }, (v) => v + ' µm'),
    slider('Adherent cell radius (µm)', 1, 20, 0.5, cellR, (v) => { cellR = v; draw(); }, (v) => v + ' µm'),
    slider('Adhesion strength', 0.05, 1, 0.05, adhesion, (v) => { adhesion = v; draw(); }, (v) => Math.round(v * 100) + '%'),
    out,
    h('div', { class: 'row' },
      h('button', { class: 'btn', onclick: () => { app.world.flow = { y: app.world.size / 2, r: Math.min(600, radius * 8), v: vmax / 40 }; toast(app, 'Flow switched on in the dish — watch adherent cells detach'); } }, 'Apply this flow to the dish'),
      h('button', { class: 'btn sm', onclick: () => { app.world.flow = null; toast(app, 'Flow off'); } }, 'Stop flow'),
    ),
  );
  draw();
  openModal('Flow chamber — shear stress and adhesion', body, { wide: true });
}

// ---------------------------------------------------------------- 3. Brownian motion

function benchBrownian(app) {
  const body = h('div', {});
  const c = h('canvas', { class: 'struct' });
  const d = devicePixelRatio || 1; c.width = 560 * d; c.height = 320 * d;
  c.style.width = '560px'; c.style.height = '320px';
  let rUm = 0.5, temp = 25, medium = 'culture', running = true, t = 0;
  let walkers = [];
  const out = h('div', {});
  const reset = () => { walkers = Array.from({ length: 24 }, () => ({ x: 0, y: 0, tr: [[0, 0]] })); t = 0; };
  reset();
  const stats = () => {
    const eta = PH.mediumViscosity(medium, temp);
    const D = PH.brownianD(rUm, eta, temp);
    return { eta, D };
  };
  const step = (dt) => {
    const { D } = stats();
    const sd = PH.rmsDisplacement(D, dt);
    for (const w of walkers) {
      w.x += (Math.random() * 2 - 1) * sd * 1.732;
      w.y += (Math.random() * 2 - 1) * sd * 1.732;
      w.tr.push([w.x, w.y]);
      if (w.tr.length > 500) w.tr.shift();
    }
    t += dt;
  };
  const draw = () => {
    const { eta, D } = stats();
    const g = c.getContext('2d'); g.save(); g.scale(d, d);
    const w = c.width / d, hh = c.height / d;
    g.clearRect(0, 0, w, hh);
    const span = Math.max(4, PH.rmsDisplacement(D, Math.max(1, t)) * 4);
    const sc = Math.min(w, hh) / (2 * span);
    g.strokeStyle = 'rgba(255,255,255,0.12)';
    g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, hh); g.moveTo(0, hh / 2); g.lineTo(w, hh / 2); g.stroke();
    // 1 µm scale bar
    g.strokeStyle = '#90cdf4'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(16, hh - 18); g.lineTo(16 + sc, hh - 18); g.stroke();
    g.fillStyle = '#90cdf4'; g.font = '11px system-ui'; g.fillText('1 µm', 16, hh - 24);
    for (let i = 0; i < walkers.length; i++) {
      const wk = walkers[i];
      g.strokeStyle = `hsla(${(i * 37) % 360},70%,65%,0.75)`; g.lineWidth = 1;
      g.beginPath();
      for (let k = 0; k < wk.tr.length; k++) {
        const x = w / 2 + wk.tr[k][0] * sc, y = hh / 2 + wk.tr[k][1] * sc;
        if (k === 0) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.stroke();
      g.fillStyle = `hsl(${(i * 37) % 360},70%,65%)`;
      g.beginPath(); g.arc(w / 2 + wk.x * sc, hh / 2 + wk.y * sc, 2.5, 0, 7); g.fill();
    }
    g.restore();
    const msd = walkers.reduce((s, wk) => s + wk.x * wk.x + wk.y * wk.y, 0) / walkers.length;
    out.innerHTML = '';
    out.append(table([
      row('Viscosity', f(eta * 1000, 3) + ' mPa·s'),
      row('Diffusion coefficient', f(D, 4) + ' µm²/s', 'kT / 6πηr'),
      row('Elapsed', f(t, 1) + ' s'),
      row('Predicted MSD (2D)', f(4 * D * t, 3) + ' µm²', '⟨r²⟩ = 4Dt in two dimensions'),
      row('Measured MSD', f(msd, 3) + ' µm²', 'from the 24 walkers on screen'),
      row('Wander in 1 s', f(PH.rmsDisplacement(D, 1), 3) + ' µm'),
      row('Time to wander 100 µm', f(PH.diffusionTime(100, D) / 60, 1) + ' min', 'diffusion is hopeless over long distances'),
      row('Settling at 1 g', f(PH.sedimentationVelocity(rUm, 1050, PH.mediumDensity(medium, temp), eta), 4) + ' µm/s',
        PH.sedimentationVelocity(rUm, 1050, PH.mediumDensity(medium, temp), eta) < PH.rmsDisplacement(D, 1) ? 'Brownian motion beats gravity at this size' : 'gravity wins — it sinks'),
    ]));
  };
  let raf = 0, last = performance.now();
  const loop = (now) => {
    const dt = Math.min(0.2, (now - last) / 1000); last = now;
    if (running) { step(dt); draw(); }
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  body.append(
    h('p', { class: 'dim' }, 'Twenty-four particles, each taking √(2D·dt) steps from the Stokes–Einstein coefficient. Nothing is tuned: shrink the particle or warm the medium and the jitter follows.'),
    c, out,
    slider('Particle radius (µm)', 0.01, 10, 0.01, rUm, (v) => { rUm = v; reset(); }, (v) => v + ' µm'),
    slider('Temperature (°C)', 0, 90, 1, temp, (v) => { temp = v; reset(); }, (v) => v + ' °C'),
    h('div', { class: 'row' },
      h('label', {}, 'Medium: '),
      h('select', { class: 'sel', onchange: (e) => { medium = e.target.value; reset(); } }, ...['culture', 'plasma', 'blood', 'glycerol', 'mucus'].map((m) => h('option', { value: m, selected: m === medium }, m))),
      h('button', { class: 'btn sm', onclick: () => { running = !running; } }, 'Pause / run'),
      h('button', { class: 'btn sm', onclick: reset }, 'Reset'),
    ),
    h('p', { class: 'dim' }, 'Perrin won the 1926 Nobel Prize for showing that these tracks obey ⟨r²⟩ = 4Dt — the first direct proof that molecules exist.'),
  );
  openModal('Brownian motion — why small things never sit still', body, { wide: true, onClose: () => cancelAnimationFrame(raf) });
}

// ---------------------------------------------------------------- 4. sedimentation and centrifugation

function benchSediment(app) {
  const body = h('div', {});
  const out = h('div', {});
  let rpm = 0, radiusCm = 10, medium = 'plasma', temp = 37;
  const PARTICLES = [
    { n: 'Red cell', r: 3.9, rho: 1098 }, { n: 'Neutrophil', r: 4.5, rho: 1085 },
    { n: 'Lymphocyte', r: 3.5, rho: 1070 }, { n: 'Platelet', r: 1.1, rho: 1058 },
    { n: 'Adipocyte', r: 50, rho: 920 }, { n: 'E. coli', r: 0.5, rho: 1105 },
    { n: 'Mitochondrion', r: 0.5, rho: 1100 }, { n: 'Ribosome', r: 0.013, rho: 1600 },
    { n: 'Nucleus', r: 3, rho: 1400 }, { n: 'Virion', r: 0.05, rho: 1300 },
  ];
  const draw = () => {
    const eta = PH.mediumViscosity(medium, temp), rho = PH.mediumDensity(medium, temp);
    const gx = rpm > 0 ? PH.centrifugalG(rpm, radiusCm) : 1;
    const rows = PARTICLES.map((p) => {
      const v = PH.sedimentationVelocity(p.r, p.rho, rho, eta, gx);
      const tube = 40000; // 4 cm of tube, µm
      const tmin = v > 0 ? tube / v / 60 : Infinity;
      return h('tr', {},
        h('td', {}, p.n),
        h('td', { class: 'mono' }, p.r * 2 + ' µm'),
        h('td', { class: 'mono' }, p.rho + ''),
        h('td', { class: 'mono' }, f(v, 3)),
        h('td', { class: 'mono' }, v < 0 ? 'floats up' : tmin > 1e5 ? 'never' : f(tmin, 1) + ' min'),
      );
    });
    out.innerHTML = '';
    out.append(
      table([
        row('Relative centrifugal force', f(gx, 0) + ' × g', '1.118 × 10⁻⁵ · r(cm) · rpm²'),
        row('Medium viscosity', f(eta * 1000, 3) + ' mPa·s'),
        row('Medium density', f(rho, 1) + ' kg/m³'),
      ]),
      h('table', { class: 'kv' },
        h('thead', {}, h('tr', {}, h('th', {}, 'Particle'), h('th', {}, 'Diameter'), h('th', {}, 'Density kg/m³'), h('th', {}, 'µm/s'), h('th', {}, 'To cross 4 cm'))),
        h('tbody', {}, ...rows)),
      h('p', { class: 'dim' }, rpm === 0
        ? 'At 1 g a red cell settles about 8 mm/h — that is the erythrocyte sedimentation rate. In inflammation, fibrinogen makes the cells stack into rouleaux, the effective radius goes up and the ESR rises with the square of it.'
        : 'This is why differential centrifugation works: 500 × g pellets whole cells, 10 000 × g mitochondria, and 100 000 × g is needed for ribosomes and virions.'),
    );
  };
  body.append(
    h('p', { class: 'dim' }, 'Stokes settling: v = 2Δρ·g·r²/9η. The r² is everything — halve the radius and it sinks four times slower.'),
    slider('Rotor speed (rpm)', 0, 60000, 100, rpm, (v) => { rpm = v; draw(); }, (v) => (v === 0 ? 'gravity only' : v + ' rpm')),
    slider('Rotor radius (cm)', 2, 30, 0.5, radiusCm, (v) => { radiusCm = v; draw(); }, (v) => v + ' cm'),
    slider('Temperature (°C)', 0, 60, 1, temp, (v) => { temp = v; draw(); }, (v) => v + ' °C'),
    h('div', { class: 'row' }, h('label', {}, 'Medium: '),
      h('select', { class: 'sel', onchange: (e) => { medium = e.target.value; draw(); } }, ...['plasma', 'culture', 'saline', 'glycerol'].map((m) => h('option', { value: m, selected: m === medium }, m)))),
    out,
    h('div', { class: 'row' },
      h('button', { class: 'btn', onclick: () => { app.world.gravityG = Math.max(1, PH.centrifugalG(rpm, radiusCm) / 1000); toast(app, 'Gravity applied to the dish at ' + f(app.world.gravityG, 1) + ' × g (scaled to stay watchable)'); } }, 'Apply to the dish'),
      h('button', { class: 'btn sm', onclick: () => { app.world.gravityG = 0; toast(app, 'Back to a flat dish'); } }, 'Flat dish'),
    ),
  );
  draw();
  openModal('Sedimentation and centrifugation', body, { wide: true });
}

// ---------------------------------------------------------------- 5. membrane mechanics

function benchMembrane(app) {
  const body = h('div', {});
  const out = h('div', {});
  const c = h('canvas', { class: 'struct' });
  const d = devicePixelRatio || 1; c.width = 520 * d; c.height = 220 * d;
  c.style.width = '520px'; c.style.height = '220px';
  let outside = 150, cellR = 3.9, inside = 290, tension = 0.035;
  const draw = () => {
    // A red cell has no wall: water moves until the osmolarities match, limited by the
    // membrane's 3–4% area strain. Measured: haemolysis at about 1.6× the normal volume.
    const ratio = Math.min(4, inside / Math.max(20, outside));
    const strain = PH.areaStrain(ratio);
    const lyse = PH.willLyse(ratio);
    const newR = cellR * Math.cbrt(ratio);
    const g = c.getContext('2d'); g.save(); g.scale(d, d);
    const w = c.width / d, hh = c.height / d;
    g.clearRect(0, 0, w, hh);
    const sc = 14;
    g.strokeStyle = 'rgba(255,255,255,0.3)'; g.setLineDash([4, 4]);
    g.beginPath(); g.arc(w / 2, hh / 2, cellR * sc, 0, 7); g.stroke(); g.setLineDash([]);
    g.fillStyle = lyse ? 'rgba(252,129,129,0.35)' : 'rgba(104,211,145,0.3)';
    g.strokeStyle = lyse ? '#fc8181' : '#68d391'; g.lineWidth = 2;
    g.beginPath(); g.arc(w / 2, hh / 2, Math.min(hh / 2 - 6, newR * sc), 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#e2e8f0'; g.font = '12px system-ui';
    g.fillText(lyse ? 'lysed — the membrane tore' : 'intact', w / 2 - 30, hh - 10);
    g.fillStyle = '#a0aec0'; g.font = '11px system-ui';
    g.fillText('dashed = original size', 10, 16);
    g.restore();
    out.innerHTML = '';
    out.append(table([
      row('Osmotic gradient', f(inside - outside, 0) + ' mOsm/L'),
      row('Osmotic pressure difference', f(PH.osmoticPressure(Math.abs(inside - outside)), 1) + ' kPa', f(PH.osmoticPressure(Math.abs(inside - outside)) / 101.3, 2) + ' atmospheres'),
      row('Equilibrium volume', f(ratio, 3) + ' × original'),
      row('New radius', f(newR, 2) + ' µm'),
      row('Membrane area strain', (strain * 100).toFixed(2) + ' %', 'a bilayer tears above 3–4% (Evans & Needham)'),
      row('Laplace pressure at this tension', f(PH.laplacePressure(tension, newR), 1) + ' Pa', '2γ/r'),
      row('Water flux across the membrane', f(PH.waterFlux(2.4e-11, Math.abs(inside - outside)), 2) + ' µm/s', 'red cell Lp = 2.4 × 10⁻¹¹ m/(s·Pa)'),
      row('Outcome', lyse ? 'haemolysis' : ratio < 0.8 ? 'crenated — shrunken and spiky' : 'survives'),
    ]));
  };
  body.append(
    h('p', { class: 'dim' }, 'Osmosis is not gentle. Three hundred milliosmoles is nearly eight atmospheres of pressure, and the only thing stopping a wall-less cell from bursting is a few per cent of membrane stretch.'),
    c, out,
    slider('Outside osmolarity (mOsm/L)', 0, 600, 5, outside, (v) => { outside = v; draw(); }, (v) => v + ' mOsm/L'),
    slider('Inside osmolarity (mOsm/L)', 100, 600, 5, inside, (v) => { inside = v; draw(); }, (v) => v + ' mOsm/L'),
    slider('Cell radius (µm)', 0.5, 30, 0.1, cellR, (v) => { cellR = v; draw(); }, (v) => v + ' µm'),
    slider('Cortical tension (mN/m)', 0.005, 1, 0.005, tension, (v) => { tension = v; draw(); }, (v) => v + ' mN/m'),
    h('p', { class: 'dim' }, 'A plant cell gets round this with a wall: the wall takes the pressure (up to 1 MPa of turgor) and the membrane never stretches. A bacterium does the same with peptidoglycan, which is why penicillin makes it burst.'),
  );
  draw();
  openModal('Membrane mechanics — osmotic pressure, tension and lysis', body, { wide: true });
}

// ---------------------------------------------------------------- 6. diffusion and transport limits

function benchDiffusion(app) {
  const body = h('div', {});
  const cv = h('canvas', { class: 'struct' });
  const d = devicePixelRatio || 1; cv.width = 560 * d; cv.height = 260 * d;
  cv.style.width = '560px'; cv.style.height = '260px';
  const out = h('div', {});
  const SPECIES = [
    { n: 'Oxygen', D: 2000 }, { n: 'Glucose', D: 600 }, { n: 'Na⁺', D: 1330 },
    { n: 'ATP', D: 300 }, { n: 'Green fluorescent protein', D: 87 },
    { n: 'Antibody (IgG)', D: 40 }, { n: 'Ribosome', D: 5 }, { n: 'mRNA', D: 1 },
  ];
  let dist = 10, temp = 37, medium = 'culture';
  const draw = () => {
    const eta = PH.mediumViscosity(medium, temp);
    const rows = SPECIES.map((s) => {
      const D = PH.diffusionAtTemp(s.D, temp, eta, 25, PH.waterViscosity(25));
      return h('tr', {},
        h('td', {}, s.n),
        h('td', { class: 'mono' }, f(D, 1)),
        h('td', { class: 'mono' }, f(PH.diffusionTime(dist, D), 4) + ' s'),
        h('td', { class: 'mono' }, f(PH.diffusionTime(1000, D) / 60, 1) + ' min'),
      );
    });
    const Dg = PH.diffusionAtTemp(600, temp, eta, 25, PH.waterViscosity(25));
    // Fick spreading profile after the chosen time
    const g = cv.getContext('2d'); g.save(); g.scale(d, d);
    const w = cv.width / d, hh = cv.height / d;
    g.clearRect(0, 0, w, hh);
    const tmax = PH.diffusionTime(dist, Dg);
    for (let k = 1; k <= 5; k++) {
      const t = tmax * k / 5, sig = Math.sqrt(2 * Dg * t);
      g.strokeStyle = `hsla(${200 + k * 20},80%,65%,0.9)`; g.lineWidth = 1.5;
      g.beginPath();
      for (let i = 0; i <= 120; i++) {
        const x = -dist * 2 + (i / 120) * dist * 4;
        const y = Math.exp(-(x * x) / (2 * sig * sig)) / (sig || 1);
        const px = w / 2 + (x / (dist * 2)) * (w / 2 - 20);
        const py = hh - 24 - Math.min(hh - 50, y * (hh - 60) * sig);
        if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
      }
      g.stroke();
    }
    g.strokeStyle = 'rgba(255,255,255,0.2)'; g.beginPath(); g.moveTo(10, hh - 24); g.lineTo(w - 10, hh - 24); g.stroke();
    g.fillStyle = '#a0aec0'; g.font = '11px system-ui';
    g.fillText('glucose spreading from a point — five equal time steps', 12, 16);
    g.fillText('±' + f(dist * 2, 0) + ' µm', w - 80, hh - 8);
    g.restore();
    out.innerHTML = '';
    out.append(
      h('table', { class: 'kv' },
        h('thead', {}, h('tr', {}, h('th', {}, 'Molecule'), h('th', {}, 'D µm²/s'), h('th', {}, 'Across ' + dist + ' µm'), h('th', {}, 'Across 1 mm'))),
        h('tbody', {}, ...rows)),
      table([
        row('Diffusion scales with distance squared', 't = x²/2D', 'ten times further takes a hundred times longer'),
        row('Berg–Purcell limit, 10 µm cell in 1 µM', f(PH.bergPurcellFlux(600, 5, 1e-6), 0) + ' molecules/s', 'the most any perfect absorber could capture'),
        row('Receptors needed for half of that', '≈ 3000 of 10 nm', 'f = Ns/(Ns + πR) — about 1% coverage is enough'),
        row('Oxygen reach in working tissue', f(PH.kroghPenetration(95), 0) + ' µm', 'the Krogh radius — why capillaries are 50 µm apart'),
        row('Viscosity now', f(eta * 1000, 3) + ' mPa·s', 'D ∝ T/η, so cooling to 4 °C halves diffusion'),
      ]),
    );
  };
  body.append(
    h('p', { class: 'dim' }, 'Diffusion is fast inside a cell and useless across a millimetre. That single fact explains why cells are small, why we have a circulation, and why neurons signal electrically instead of chemically over long distances.'),
    cv, out,
    slider('Distance (µm)', 1, 500, 1, dist, (v) => { dist = v; draw(); }, (v) => v + ' µm'),
    slider('Temperature (°C)', 0, 60, 1, temp, (v) => { temp = v; draw(); }, (v) => v + ' °C'),
    h('div', { class: 'row' }, h('label', {}, 'Medium: '),
      h('select', { class: 'sel', onchange: (e) => { medium = e.target.value; draw(); } }, ...['culture', 'plasma', 'mucus', 'glycerol'].map((m) => h('option', { value: m, selected: m === medium }, m)))),
  );
  draw();
  openModal('Diffusion and transport limits', body, { wide: true });
}

// ---------------------------------------------------------------- 7. adhesion and rolling

function benchAdhesion(app) {
  const body = h('div', {});
  const out = h('div', {});
  let force = 20, k0 = 1, xbeta = 0.05, bonds = 10, temp = 37;
  const draw = () => {
    const perBond = force / Math.max(1, bonds);
    const life = PH.bondLifetime(k0, perBond, xbeta, temp);
    const off = PH.bellOffRate(k0, perBond, xbeta, temp);
    out.innerHTML = '';
    out.append(table([
      row('Force per bond', f(perBond, 2) + ' pN'),
      row('Off-rate under load', f(off, 3) + ' /s', 'Bell: k₀·exp(F·xβ/kT)'),
      row('Bond lifetime', f(life, 3) + ' s', life < 0.1 ? 'releases fast enough to roll' : life > 10 ? 'firmly stuck' : 'rolling or tethering'),
      row('Rupture forces measured', 'selectin 60 pN · cadherin 40 pN · integrin 90 pN · biotin–streptavidin 160 pN'),
      row('Behaviour', life < 0.05 ? 'slips — the cell is swept away' : life < 1 ? 'rolls along the wall (selectin-like)' : 'firm adhesion (integrin-like)'),
    ]));
    const series = [];
    const pts = [];
    for (let fo = 0; fo <= 200; fo += 4) pts.push([fo, PH.bondLifetime(k0, fo, xbeta, temp)]);
    series.push({ name: 'bond lifetime', pts, color: '#90cdf4' });
    const cc = h('canvas', { class: 'struct' });
    const d = devicePixelRatio || 1; cc.width = 520 * d; cc.height = 220 * d;
    cc.style.width = '520px'; cc.style.height = '220px';
    out.append(cc);
    drawChart(cc, series, { log: true, xLabel: 'force per bond (pN)', yLabel: 'lifetime (s)', title: 'Bell model: load shortens a bond exponentially' });
  };
  body.append(
    h('p', { class: 'dim' }, 'Adhesion is a race between bonds forming and force pulling them apart. Selectins have fast off-rates, so leukocytes roll instead of sticking; integrins hold, so they then stop. Both numbers are measured by optical trap.'),
    out,
    slider('Total force on the cell (pN)', 1, 2000, 1, force, (v) => { force = v; draw(); }, (v) => v + ' pN'),
    slider('Bonds engaged', 1, 200, 1, bonds, (v) => { bonds = v; draw(); }, (v) => v + ''),
    slider('Unloaded off-rate k₀ (/s)', 0.001, 5, 0.001, k0, (v) => { k0 = v; draw(); }, (v) => v + ' /s'),
    slider('Reactive distance xβ (nm)', 0.01, 1, 0.01, xbeta, (v) => { xbeta = v; draw(); }, (v) => v + ' nm'),
    h('p', { class: 'dim' }, 'Set k₀ to 1 /s and xβ to 0.05 nm for a P-selectin bond, or k₀ to 0.01 /s for an integrin. The difference in off-rate is the whole difference between rolling and stopping.'),
  );
  draw();
  openModal('Adhesion — bond lifetimes under load', body, { wide: true });
}

// ---------------------------------------------------------------- 8. swimming at low Reynolds number

function benchSwimming(app) {
  const body = h('div', {});
  const out = h('div', {});
  let rUm = 0.5, speed = 30, medium = 'culture', temp = 37;
  const SWIMMERS = [
    { n: 'E. coli', r: 0.5, v: 30 }, { n: 'Sperm', r: 2.5, v: 60 },
    { n: 'Paramecium', r: 60, v: 1000 }, { n: 'Euglena', r: 15, v: 200 },
    { n: 'Chlamydomonas', r: 5, v: 100 }, { n: 'Neutrophil crawling', r: 4.5, v: 0.3 },
    { n: 'Tuna', r: 150000, v: 20000000 },
  ];
  const draw = () => {
    const eta = PH.mediumViscosity(medium, temp), rho = PH.mediumDensity(medium, temp);
    const rows = SWIMMERS.map((s) => {
      const Re = PH.reynolds(s.r * 2, s.v, rho, eta);
      const coast = PH.coastingTime(s.r, 1070, eta);
      return h('tr', {},
        h('td', {}, s.n),
        h('td', { class: 'mono' }, f(s.v, 0) + ' µm/s'),
        h('td', { class: 'mono' }, f(Re)),
        h('td', { class: 'mono' }, f(coast * 1e6, 3) + ' µs'),
        h('td', { class: 'mono' }, f(s.v * coast * 1e4, 3) + ' Å'),
      );
    });
    const Re = PH.reynolds(rUm * 2, speed, rho, eta);
    const D = PH.brownianD(rUm, eta, temp);
    out.innerHTML = '';
    out.append(table([
      row('Reynolds number', f(Re), Re < 1 ? 'the world is treacle: reverse the stroke and you go back where you started' : 'inertia helps — you can glide'),
      row('Drag force while swimming', f(PH.stokesDrag(rUm, eta) * speed, 2) + ' pN', '6πηrv'),
      row('Power used against drag', f(PH.stokesDrag(rUm, eta) * speed * speed * 1e-6, 4) + ' fW', 'a vanishing part of the cell\'s budget'),
      row('Coasting distance if propulsion stops', f(speed * PH.coastingTime(rUm, 1070, eta) * 1e4, 4) + ' Å', 'less than an atom\'s width'),
      row('Péclet number', f(PH.peclet(speed, rUm * 2, D)), PH.peclet(speed, rUm * 2, D) > 1 ? 'swimming does outrun diffusion' : 'pointless — diffusion is faster'),
      row('Time to swim 1 mm', f(1000 / speed / 60, 1) + ' min'),
      row('Time for diffusion to cover 1 mm', f(PH.diffusionTime(1000, D) / 3600, 1) + ' h'),
    ]),
    h('table', { class: 'kv' },
      h('thead', {}, h('tr', {}, h('th', {}, 'Swimmer'), h('th', {}, 'Speed'), h('th', {}, 'Re'), h('th', {}, 'Coasting time'), h('th', {}, 'Coasting distance'))),
      h('tbody', {}, ...rows)),
    h('p', { class: 'dim' }, 'Purcell\'s point: at Re ≈ 10⁻⁵ a scallop cannot swim, because a reciprocal stroke undoes itself exactly. Bacteria get round it with a rotating helical flagellum, which is not reciprocal.'));
  };
  body.append(
    h('p', { class: 'dim' }, 'Everything here follows from Re = ρvL/η and Stokes drag. Nothing about a bacterium\'s world resembles ours.'),
    out,
    slider('Swimmer radius (µm)', 0.1, 200, 0.1, rUm, (v) => { rUm = v; draw(); }, (v) => v + ' µm'),
    slider('Swimming speed (µm/s)', 0.1, 5000, 0.1, speed, (v) => { speed = v; draw(); }, (v) => v + ' µm/s'),
    h('div', { class: 'row' }, h('label', {}, 'Medium: '),
      h('select', { class: 'sel', onchange: (e) => { medium = e.target.value; draw(); } }, ...['culture', 'plasma', 'mucus', 'glycerol', 'seawater'].map((m) => h('option', { value: m, selected: m === medium }, m)))),
  );
  draw();
  openModal('Life at low Reynolds number', body, { wide: true });
}

const BENCHES = {
  'phys-dish': benchDish, 'phys-flow': benchFlow, 'phys-brownian': benchBrownian,
  'phys-sediment': benchSediment, 'phys-membrane': benchMembrane,
  'phys-diffusion': benchDiffusion, 'phys-adhesion': benchAdhesion, 'phys-swimming': benchSwimming,
};
const META = [
  ['phys-dish', 'Dish physics', '📐', 'Live mechanics of the cell and medium in front of you.'],
  ['phys-flow', 'Flow chamber', '🌊', 'Wall shear stress, Poiseuille flow and adhesion under load.'],
  ['phys-brownian', 'Brownian motion', '🎲', 'Stokes–Einstein diffusion, watched one particle at a time.'],
  ['phys-sediment', 'Sedimentation', '🧪', 'Stokes settling, the ESR and differential centrifugation.'],
  ['phys-membrane', 'Membrane mechanics', '🫧', 'Osmotic pressure, area strain and the lysis threshold.'],
  ['phys-diffusion', 'Diffusion limits', '〰️', 'How far molecules get, and the Berg–Purcell capture limit.'],
  ['phys-adhesion', 'Adhesion under load', '🔗', 'Bell-model bond lifetimes: rolling versus sticking.'],
  ['phys-swimming', 'Low Reynolds number', '🦠', 'Why swimming at cell scale is nothing like swimming.'],
];

export function installPhysicsUI(app) {
  for (const [id, name, glyph, tip] of META) {
    app.tools.push({
      id, name, sub: 'Biophysics', cat: 'Physics', glyph, color: '#81e6d9',
      tip: () => `<b>${esc(name)}</b><div>${esc(tip)}</div>`,
      activate: () => { app.visited?.add(id); BENCHES[id](app); },
      info: () => { app.visited?.add(id); BENCHES[id](app); },
    });
  }
  app.openPhysics = (id) => { if (BENCHES[id]) { app.visited?.add(id); BENCHES[id](app); } };
}
