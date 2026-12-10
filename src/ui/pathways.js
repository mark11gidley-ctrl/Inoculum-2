// PATHWAY EXPLORER — metabolic and signalling pathways drawn step by step, with the
// stoichiometry and the regulation that actually controls flux.
// Sources: Alberts (Molecular Biology of the Cell), Berg/Stryer values as cited in Alberts, Taiz & Zeiger, Guyton & Hall.
import { h, esc, openModal, slider, toast } from './dom.js';
import { drawChart } from './graphs.js';
import { log } from './notebook.js';

// step: { n: name, e: enzyme, atp: ±, nadh: ±, fadh: ±, note, reg: regulation }
const PATHWAYS = [
  {
    id: 'glycolysis', name: 'Glycolysis', cat: 'Metabolism', glyph: '🍬', src: 'Alberts, ch. 2',
    about: 'Ten cytosolic reactions that split one glucose into two pyruvate. It is the only pathway every living cell shares, and the only way to make ATP without oxygen.',
    net: 'Glucose + 2 NAD⁺ + 2 ADP + 2 Pi → 2 pyruvate + 2 NADH + 2 ATP + 2 H₂O',
    steps: [
      { n: 'Glucose → glucose-6-phosphate', e: 'Hexokinase / glucokinase', atp: -1, note: 'Traps glucose inside: the charged phosphate cannot cross the membrane.' },
      { n: 'G6P → fructose-6-phosphate', e: 'Phosphoglucose isomerase' },
      { n: 'F6P → fructose-1,6-bisphosphate', e: 'Phosphofructokinase-1', atp: -1, reg: 'The committed step. Inhibited by ATP and citrate, activated by AMP and fructose-2,6-bisphosphate.' },
      { n: 'F1,6BP → DHAP + glyceraldehyde-3-phosphate', e: 'Aldolase', note: 'From here everything happens twice.' },
      { n: 'DHAP ⇌ G3P', e: 'Triose phosphate isomerase', note: 'Close to catalytically perfect — limited only by diffusion.' },
      { n: 'G3P → 1,3-bisphosphoglycerate', e: 'G3P dehydrogenase', nadh: 2 },
      { n: '1,3BPG → 3-phosphoglycerate', e: 'Phosphoglycerate kinase', atp: 2, note: 'First substrate-level phosphorylation.' },
      { n: '3PG → 2-phosphoglycerate', e: 'Phosphoglycerate mutase' },
      { n: '2PG → phosphoenolpyruvate', e: 'Enolase', note: 'Fluoride blocks this step — which is why fluoride tubes preserve blood glucose.' },
      { n: 'PEP → pyruvate', e: 'Pyruvate kinase', atp: 2, reg: 'Activated by F1,6BP (feed-forward), inhibited by ATP and alanine.' },
    ],
  },
  {
    id: 'tca', name: 'Citric acid (Krebs) cycle', cat: 'Metabolism', glyph: '🔄', src: 'Alberts, ch. 2',
    about: 'Eight mitochondrial reactions that finish oxidising acetyl-CoA to CO₂, harvesting the electrons as NADH and FADH₂. It is also the hub from which amino acids and haem are built.',
    net: 'Acetyl-CoA + 3 NAD⁺ + FAD + GDP + Pi + 2 H₂O → 2 CO₂ + 3 NADH + FADH₂ + GTP + CoA',
    steps: [
      { n: 'Acetyl-CoA + oxaloacetate → citrate', e: 'Citrate synthase', reg: 'Inhibited by NADH, succinyl-CoA and citrate itself.' },
      { n: 'Citrate → isocitrate', e: 'Aconitase', note: 'Blocked by fluoroacetate, which is why that poison stops respiration.' },
      { n: 'Isocitrate → α-ketoglutarate + CO₂', e: 'Isocitrate dehydrogenase', nadh: 1, reg: 'The rate-limiting step: activated by ADP and Ca²⁺, inhibited by ATP and NADH.' },
      { n: 'α-KG → succinyl-CoA + CO₂', e: 'α-KG dehydrogenase', nadh: 1, note: 'Needs thiamine — which is why thiamine deficiency causes lactic acidosis.' },
      { n: 'Succinyl-CoA → succinate', e: 'Succinyl-CoA synthetase', atp: 1, note: 'The cycle\'s only substrate-level phosphorylation (as GTP).' },
      { n: 'Succinate → fumarate', e: 'Succinate dehydrogenase (complex II)', fadh: 1, note: 'The only enzyme in both the cycle and the respiratory chain.' },
      { n: 'Fumarate → malate', e: 'Fumarase' },
      { n: 'Malate → oxaloacetate', e: 'Malate dehydrogenase', nadh: 1, note: 'Thermodynamically unfavourable, pulled along by citrate synthase.' },
    ],
  },
  {
    id: 'etc', name: 'Oxidative phosphorylation', cat: 'Metabolism', glyph: '⚡', src: 'Alberts, ch. 14',
    about: 'Electrons from NADH and FADH₂ pass down four complexes; the energy released pumps protons out, and ATP synthase lets them back in through a rotating motor.',
    net: 'NADH + ½ O₂ + 2.5 ADP + 2.5 Pi → NAD⁺ + H₂O + 2.5 ATP',
    steps: [
      { n: 'Complex I: NADH → ubiquinone', e: 'NADH dehydrogenase', note: 'Pumps 4 H⁺. Blocked by rotenone.' },
      { n: 'Complex II: succinate → ubiquinone', e: 'Succinate dehydrogenase', note: 'Pumps nothing — which is why FADH₂ yields less ATP than NADH.' },
      { n: 'Complex III: ubiquinol → cytochrome c', e: 'Cytochrome bc₁', note: 'Pumps 4 H⁺ through the Q cycle. Blocked by antimycin A.' },
      { n: 'Complex IV: cytochrome c → O₂', e: 'Cytochrome c oxidase', note: 'Pumps 2 H⁺ and makes water. Blocked by cyanide, azide and carbon monoxide.' },
      { n: 'ATP synthase: 4 H⁺ in → 1 ATP', e: 'F₁F₀-ATP synthase', atp: 1, note: 'A rotary motor turning about 100 times a second. Blocked by oligomycin.' },
      { n: 'Uncoupling: H⁺ bypasses the synthase', e: 'UCP1 / protonophores', note: 'Brown fat does this on purpose to make heat; dinitrophenol does it lethally.' },
    ],
  },
  {
    id: 'ppp', name: 'Pentose phosphate pathway', cat: 'Metabolism', glyph: '🧮', src: 'Alberts, ch. 2',
    about: 'The cytosolic branch off glucose-6-phosphate that makes NADPH for biosynthesis and antioxidant defence, and ribose-5-phosphate for nucleotides.',
    net: 'G6P + 2 NADP⁺ + H₂O → ribulose-5-P + CO₂ + 2 NADPH',
    steps: [
      { n: 'G6P → 6-phosphogluconolactone', e: 'Glucose-6-phosphate dehydrogenase', note: 'The rate-limiting step; its deficiency is the commonest enzyme defect in humans.' },
      { n: '6-phosphogluconolactone → 6-phosphogluconate', e: 'Lactonase' },
      { n: '6-phosphogluconate → ribulose-5-P + CO₂', e: '6-phosphogluconate dehydrogenase', note: 'Second NADPH produced here.' },
      { n: 'Ribulose-5-P → ribose-5-P', e: 'Isomerase', note: 'Feeds nucleotide synthesis.' },
      { n: 'Non-oxidative shuffling back to F6P and G3P', e: 'Transketolase, transaldolase', note: 'Lets the cell choose NADPH or ribose according to need.' },
    ],
  },
  {
    id: 'betaox', name: 'β-oxidation of fatty acids', cat: 'Metabolism', glyph: '🫒', src: 'Alberts, ch. 2',
    about: 'Each turn clips two carbons off a fatty acid as acetyl-CoA, yielding one NADH and one FADH₂ — which is why fat carries more than twice the energy of carbohydrate per gram.',
    net: 'Palmitate (C16) + 7 FAD + 7 NAD⁺ + 8 CoA → 8 acetyl-CoA + 7 FADH₂ + 7 NADH (≈106 ATP net)',
    steps: [
      { n: 'Fatty acid + CoA → acyl-CoA', e: 'Acyl-CoA synthetase', atp: -2, note: 'Costs two ATP equivalents (ATP → AMP).' },
      { n: 'Carnitine shuttle into the mitochondrion', e: 'CPT1 / CPT2', reg: 'CPT1 is inhibited by malonyl-CoA, so the cell never burns and makes fat at once.' },
      { n: 'Acyl-CoA → enoyl-CoA', e: 'Acyl-CoA dehydrogenase', fadh: 1, note: 'MCAD deficiency blocks this for medium chains — a newborn-screening condition.' },
      { n: 'Enoyl-CoA → hydroxyacyl-CoA', e: 'Enoyl-CoA hydratase' },
      { n: 'Hydroxyacyl-CoA → ketoacyl-CoA', e: 'Hydroxyacyl-CoA dehydrogenase', nadh: 1 },
      { n: 'Thiolysis → acetyl-CoA + shorter acyl-CoA', e: 'Thiolase', note: 'The chain goes round again, two carbons shorter each time.' },
    ],
  },
  {
    id: 'urea', name: 'Urea cycle', cat: 'Metabolism', glyph: '💧', src: 'Guyton & Hall',
    about: 'Converts the ammonia from amino acid breakdown into urea, which the kidney can excrete safely. It runs partly in mitochondria and partly in the cytosol of liver cells.',
    net: '2 NH₃ + CO₂ + 3 ATP → urea + 2 ADP + AMP (≈4 ATP equivalents)',
    steps: [
      { n: 'NH₃ + CO₂ → carbamoyl phosphate', e: 'CPS1 (mitochondrial)', atp: -2, reg: 'Needs N-acetylglutamate, which rises after a protein meal.' },
      { n: '+ ornithine → citrulline', e: 'OTC', note: 'OTC deficiency is X-linked and the commonest urea cycle disorder.' },
      { n: 'Citrulline + aspartate → argininosuccinate', e: 'Argininosuccinate synthetase', atp: -2 },
      { n: '→ arginine + fumarate', e: 'Argininosuccinate lyase', note: 'Fumarate links the cycle to the TCA cycle.' },
      { n: 'Arginine → urea + ornithine', e: 'Arginase', note: 'Ornithine returns to the mitochondrion and the cycle repeats.' },
    ],
  },
  {
    id: 'calvin', name: 'Calvin cycle (carbon fixation)', cat: 'Photosynthesis', glyph: '🌿', src: 'Taiz & Zeiger',
    about: 'The stroma reactions that build sugar from CO₂ using the ATP and NADPH made by the light reactions. Three turns fix three CO₂ and yield one G3P.',
    net: '3 CO₂ + 9 ATP + 6 NADPH → 1 glyceraldehyde-3-phosphate',
    steps: [
      { n: 'CO₂ + ribulose-1,5-bisphosphate → 2 × 3-phosphoglycerate', e: 'Rubisco', note: 'The most abundant protein on Earth — and strikingly slow, about 3 reactions a second.' },
      { n: '3PG → 1,3-bisphosphoglycerate', e: 'Phosphoglycerate kinase', atp: -1 },
      { n: '1,3BPG → glyceraldehyde-3-phosphate', e: 'G3P dehydrogenase (NADPH)', nadh: -1 },
      { n: '5 of every 6 G3P → regenerate RuBP', e: 'Multiple enzymes', atp: -1, note: 'Only one in six leaves as sugar; the rest rebuild the acceptor.' },
      { n: 'Photorespiration: Rubisco fixes O₂ instead', e: 'Rubisco oxygenase activity', note: 'Wastes up to 25% of fixed carbon at 25 °C; C4 and CAM plants avoid it by concentrating CO₂.' },
    ],
  },
  {
    id: 'light', name: 'Light reactions (Z-scheme)', cat: 'Photosynthesis', glyph: '☀️', src: 'Taiz & Zeiger',
    about: 'Two photosystems in series lift electrons from water to NADPH, pumping protons into the thylakoid lumen on the way.',
    net: '2 H₂O + 2 NADP⁺ + ~3 ADP → O₂ + 2 NADPH + ~3 ATP',
    steps: [
      { n: 'Photosystem II absorbs 680 nm light', e: 'P680', note: 'P680⁺ is the strongest biological oxidant known — strong enough to take electrons from water.' },
      { n: 'Water splitting', e: 'Oxygen-evolving complex (4 Mn + Ca)', note: 'Every oxygen molecule you breathe came from this reaction.' },
      { n: 'Plastoquinone → cytochrome b₆f', e: 'Cyt b₆f', note: 'Pumps protons into the lumen; the lumen can reach pH 5.' },
      { n: 'Photosystem I absorbs 700 nm light', e: 'P700' },
      { n: 'Ferredoxin → NADPH', e: 'Ferredoxin-NADP⁺ reductase', nadh: 1 },
      { n: 'ATP synthase uses the proton gradient', e: 'CF₁CF₀', atp: 1, note: 'Same rotary motor as in mitochondria, pointing the other way.' },
    ],
  },
  {
    id: 'insulinsig', name: 'Insulin signalling', cat: 'Signalling', glyph: '🔑', src: 'Guyton & Hall',
    about: 'A receptor tyrosine kinase cascade that ends with glucose transporters moving to the cell surface — the step that actually lowers blood glucose.',
    net: 'Insulin → IR autophosphorylation → IRS-1 → PI3K → Akt → GLUT4 to the membrane',
    steps: [
      { n: 'Insulin binds the α subunits', e: 'Insulin receptor', note: 'The receptor is already a dimer, so binding changes its shape rather than dimerising it.' },
      { n: 'β subunits autophosphorylate', e: 'Receptor tyrosine kinase' },
      { n: 'IRS-1 is phosphorylated', e: 'IRS-1', reg: 'Serine phosphorylation of IRS-1 by inflammatory kinases is one mechanism of insulin resistance.' },
      { n: 'PI3K makes PIP₃', e: 'PI3-kinase' },
      { n: 'Akt (PKB) is activated', e: 'Akt', note: 'Also inactivates GSK-3, so glycogen synthase switches on.' },
      { n: 'GLUT4 vesicles fuse with the membrane', e: 'GLUT4', note: 'Muscle and fat only. Brain, liver and red cells use GLUT1–3 and need no insulin.' },
    ],
  },
  {
    id: 'gpcr', name: 'GPCR → cAMP → PKA', cat: 'Signalling', glyph: '📡', src: 'Alberts, ch. 15',
    about: 'The most common signalling architecture in the body: a seven-pass receptor, a G protein, and an amplifying second messenger.',
    net: 'Agonist → Gs → adenylyl cyclase → cAMP → PKA → phosphorylated targets',
    steps: [
      { n: 'Agonist binds the receptor', e: 'β-adrenergic receptor (example)' },
      { n: 'Gα exchanges GDP for GTP and separates', e: 'Gs heterotrimer', note: 'Cholera toxin locks Gα-s on; pertussis toxin locks Gα-i off.' },
      { n: 'Adenylyl cyclase makes cAMP', e: 'Adenylyl cyclase', note: 'One receptor makes hundreds of cAMP molecules — the first amplification step.' },
      { n: 'cAMP releases the PKA catalytic subunits', e: 'Protein kinase A', note: 'Four cAMP molecules per PKA, so the response is steeply sigmoidal.' },
      { n: 'PKA phosphorylates targets', e: 'PKA substrates', note: 'In the heart it phosphorylates calcium channels; in liver it mobilises glycogen.' },
      { n: 'Phosphodiesterase ends the signal', e: 'PDE', reg: 'Caffeine and sildenafil both work by blocking phosphodiesterases.' },
    ],
  },
  {
    id: 'mapk', name: 'RTK → RAS → MAPK', cat: 'Signalling', glyph: '🧬', src: 'Hanahan & Weinberg; Alberts',
    about: 'The growth-factor pathway, and the one most often broken in cancer. Each step is a point where a mutation can switch the pathway on permanently.',
    net: 'Growth factor → RTK → GRB2/SOS → RAS-GTP → RAF → MEK → ERK → transcription',
    steps: [
      { n: 'Growth factor dimerises the receptor', e: 'EGFR / HER2', reg: 'EGFR mutations drive lung adenocarcinoma; HER2 amplification drives some breast cancers.' },
      { n: 'GRB2 and SOS are recruited', e: 'Adaptor proteins' },
      { n: 'RAS exchanges GDP for GTP', e: 'RAS', reg: 'KRAS G12 mutations stop GTP hydrolysis, so RAS is permanently on — and anti-EGFR antibodies become useless.' },
      { n: 'RAF is activated', e: 'BRAF', reg: 'BRAF V600E is in most melanomas and is directly druggable.' },
      { n: 'MEK phosphorylates ERK', e: 'MEK1/2' },
      { n: 'ERK enters the nucleus', e: 'ERK1/2', note: 'Drives MYC and cyclin D1, pushing the cell through the restriction point.' },
    ],
  },
  {
    id: 'apoptosis', name: 'Apoptosis', cat: 'Signalling', glyph: '🍂', src: 'Alberts, ch. 18',
    about: 'Controlled self-dismantling. The cell shrinks, packages itself and is eaten — with no inflammation, unlike necrosis.',
    net: 'Stress or death ligand → caspase activation → ordered demolition → phagocytosis',
    steps: [
      { n: 'Intrinsic: BAX/BAK open the mitochondrion', e: 'BCL-2 family', reg: 'BCL-2 blocks this; its overexpression in follicular lymphoma is how cells become immortal without dividing faster.' },
      { n: 'Cytochrome c is released', e: 'Cytochrome c', note: 'The same molecule that carries electrons in respiration triggers death when it leaves.' },
      { n: 'Apoptosome assembles', e: 'APAF-1 + caspase-9' },
      { n: 'Extrinsic: FasL or TNF engages a death receptor', e: 'Fas / TNFR + caspase-8', note: 'How cytotoxic T cells kill, alongside perforin and granzyme.' },
      { n: 'Executioner caspases activated', e: 'Caspase-3/7', note: 'The point of no return.' },
      { n: 'DNA laddering and PS flipping', e: 'CAD nuclease, scramblase', note: 'Phosphatidylserine on the outside is the "eat me" signal — and what annexin V detects.' },
    ],
  },
  {
    id: 'apotential', name: 'Action potential (ionic basis)', cat: 'Signalling', glyph: '⚡', src: 'Hodgkin & Huxley 1952; Kandel',
    about: 'A regenerative wave of sodium entry followed by potassium exit, described quantitatively by Hodgkin and Huxley — the model this simulator runs.',
    net: 'Depolarisation → Na⁺ in → overshoot → Na⁺ inactivation + K⁺ out → repolarisation → refractory period',
    steps: [
      { n: 'Resting potential near −70 mV', e: 'K⁺ leak channels + Na⁺/K⁺-ATPase', note: 'Set mostly by potassium permeability — the GHK equation.' },
      { n: 'Depolarisation to threshold (≈ −55 mV)', e: 'Synaptic or generator current' },
      { n: 'Na⁺ channels open (m gates)', e: 'Nav1.x', note: 'Positive feedback: more depolarisation opens more channels.' },
      { n: 'Overshoot toward E_Na (+60 mV)', e: 'Sodium current', reg: 'Tetrodotoxin blocks this step and abolishes the spike entirely.' },
      { n: 'Na⁺ inactivation (h gates close)', e: 'Nav inactivation', note: 'Independent of the m gate, and slower — which is why the spike is brief.' },
      { n: 'K⁺ channels open, cell repolarises', e: 'Kv', note: 'Slow to close, giving the after-hyperpolarisation.' },
      { n: 'Refractory period', e: 'Nav recovery', note: 'Why action potentials travel one way and the firing rate has a ceiling.' },
    ],
  },
];

export function installPathways(app) {
  for (const p of PATHWAYS) {
    app.tools.push({
      id: 'path-' + p.id, name: p.name, sub: p.cat, cat: 'Pathways', glyph: p.glyph, color: '#f6ad55',
      tip: () => `<b>${esc(p.name)}</b><div>${esc(p.about)}</div>`,
      activate: () => showPathway(app, p), info: () => showPathway(app, p),
    });
  }
  app.showPathway = (id) => { const p = PATHWAYS.find((x) => x.id === id); if (p) showPathway(app, p); };
  app.pathways = PATHWAYS;
}

function showPathway(app, p) {
  app.visited?.add('path-' + p.id);
  const body = h('div', {});
  const atp = p.steps.reduce((s, x) => s + (x.atp || 0), 0);
  const nadh = p.steps.reduce((s, x) => s + (x.nadh || 0), 0);
  const fadh = p.steps.reduce((s, x) => s + (x.fadh || 0), 0);
  const c = h('canvas', { class: 'struct' });
  const d = devicePixelRatio || 1; c.width = 460 * d; c.height = (60 + p.steps.length * 46) * d;
  c.style.width = '460px'; c.style.height = (60 + p.steps.length * 46) + 'px';
  let flux = 1, hover = -1;
  const detail = h('div', { class: 'card' });
  const draw = (t = 0) => {
    const g = c.getContext('2d'), W = c.width, H = c.height;
    g.clearRect(0, 0, W, H);
    p.steps.forEach((s, i) => {
      const y = 30 * d + i * 46 * d;
      g.fillStyle = i === hover ? 'rgba(246,173,85,0.22)' : 'rgba(255,255,255,0.05)';
      g.fillRect(20 * d, y, W - 40 * d, 36 * d);
      g.strokeStyle = 'rgba(246,173,85,0.5)'; g.lineWidth = 1 * d; g.strokeRect(20 * d, y, W - 40 * d, 36 * d);
      g.fillStyle = '#e8eef6'; g.font = `${12 * d}px system-ui, sans-serif`;
      g.fillText(s.n.length > 52 ? s.n.slice(0, 50) + '…' : s.n, 30 * d, y + 15 * d);
      g.fillStyle = '#9fb3c8'; g.font = `${10 * d}px Consolas, monospace`;
      g.fillText(s.e, 30 * d, y + 29 * d);
      const tags = [];
      if (s.atp) tags.push((s.atp > 0 ? '+' : '') + s.atp + ' ATP');
      if (s.nadh) tags.push((s.nadh > 0 ? '+' : '') + s.nadh + ' NADH');
      if (s.fadh) tags.push((s.fadh > 0 ? '+' : '') + s.fadh + ' FADH₂');
      if (tags.length) { g.fillStyle = '#68d391'; g.textAlign = 'right'; g.fillText(tags.join('  '), W - 30 * d, y + 15 * d); g.textAlign = 'left'; }
      if (s.reg) { g.fillStyle = '#f6ad55'; g.textAlign = 'right'; g.fillText('regulated', W - 30 * d, y + 29 * d); g.textAlign = 'left'; }
      // flux marker travelling down the pathway
      if (i < p.steps.length - 1) {
        const ph = ((t * flux * 0.4) % p.steps.length);
        const dist = Math.abs(ph - i);
        if (dist < 0.5) { g.fillStyle = 'rgba(104,211,145,0.9)'; g.beginPath(); g.arc(W / 2, y + 40 * d, 4 * d, 0, 7); g.fill(); }
      }
    });
  };
  c.addEventListener('mousemove', (e) => {
    const r = c.getBoundingClientRect();
    const i = Math.floor((e.clientY - r.top - 30) / 46);
    if (i !== hover) { hover = i >= 0 && i < p.steps.length ? i : -1; showStep(); }
  });
  const showStep = () => {
    const s = p.steps[hover];
    detail.innerHTML = s
      ? `<h4>${esc(s.n)}</h4><div class="kv"><span>Enzyme</span><b>${esc(s.e)}</b></div>${s.note ? `<p>${esc(s.note)}</p>` : ''}${s.reg ? `<p class="muted"><b>Regulation:</b> ${esc(s.reg)}</p>` : ''}`
      : `<p class="muted">Hover a step for its enzyme, regulation and why it matters.</p>`;
  };
  showStep();
  let raf, t0 = performance.now();
  const loop = () => { draw((performance.now() - t0) / 1000); raf = requestAnimationFrame(loop); };
  loop();
  body.append(
    h('div', { class: 'card' }, h('p', {}, p.about), h('div', { class: 'kv' }, h('span', {}, 'Net reaction'), h('b', { class: 'seq' }, p.net)),
      h('div', { class: 'kv' }, h('span', {}, 'ATP balance'), h('b', {}, (atp > 0 ? '+' : '') + atp)),
      h('div', { class: 'kv' }, h('span', {}, 'Reducing equivalents'), h('b', {}, `${nadh} NADH, ${fadh} FADH₂`)),
      h('div', { class: 'kv' }, h('span', {}, 'Source'), h('b', {}, p.src))),
    slider('Pathway flux', 0, 3, 0.1, 1, (v) => { flux = +v; }, (v) => (+v).toFixed(1) + '×'),
    c, detail);
  if (p.id === 'glycolysis' || p.id === 'etc') body.append(yieldCard(p));
  openModal(p.glyph + ' ' + p.name, body, { wide: true, onClose: () => cancelAnimationFrame(raf) });
  log(`Opened pathway: ${p.name}`, 'act');
}

function yieldCard() {
  const c = h('canvas', { class: 'bench' });
  const d = devicePixelRatio || 1; c.width = 440 * d; c.height = 180 * d; c.style.width = '440px'; c.style.height = '180px';
  const card = h('div', { class: 'card' }, h('h4', {}, 'ATP per glucose, with and without oxygen'), c);
  setTimeout(() => drawChart(c, [
    { name: 'aerobic (≈30 ATP)', pts: [[0, 0], [1, 2], [2, 2], [3, 30]] },
    { name: 'anaerobic (2 ATP)', pts: [[0, 0], [1, 2], [2, 2], [3, 2]] },
  ], { xLabel: 'stage', yLabel: 'ATP per glucose', xFmt: (x) => ['start', 'glycolysis', 'pyruvate', 'complete'][x] || '', title: 'Why oxygen is worth 15 times as much' }), 0);
  return card;
}
