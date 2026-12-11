// LAB TOOLS — benches for the expansion-3 instruments (metadata in src/data/tools3.js).
// Every instrument in the registry that has no dedicated bench elsewhere gets one here:
// either a quantitative model with its own controls, or a live readout taken from the
// actual dish. Sources are named in the data file for each instrument.
import { h, esc, openModal, slider, fmtNum } from './dom.js';
import { srcText } from '../data/sources.js';
import { log } from './notebook.js';

const K_B = 1.380649e-23; // J/K

// ---------------------------------------------------------------- models
// Each model declares sliders and a compute() returning [label, value, note] rows.
// Formulas are the standard ones; the note column says where the number comes from.
const MODELS = {
  lightsheet: {
    params: [
      ['Sheet thickness', 1, 8, 0.5, 3, (v) => v + ' µm'],
      ['Planes per stack', 10, 400, 10, 120, (v) => v + ''],
      ['Exposure per plane', 1, 50, 1, 10, (v) => v + ' ms'],
    ],
    compute: ([thick, planes, expo]) => {
      const sheetDose = planes * expo;                 // each plane lit once
      const confocalDose = planes * planes * expo;     // whole depth lit per plane
      return [
        ['Axial resolution', thick.toFixed(1) + ' µm', 'set by sheet thickness'],
        ['Light-sheet dose', (sheetDose / 1000).toFixed(2) + ' s of illumination', 'each plane exposed once'],
        ['Equivalent confocal dose', (confocalDose / 1000).toFixed(1) + ' s', 'whole depth exposed per plane'],
        ['Photobleaching advantage', planes + '×', 'ratio of the two doses'],
      ];
    },
    note: 'This is the whole argument for light-sheet imaging: a confocal illuminates the entire specimen depth once for every plane it records, so the dose scales with the square of the stack size.',
  },
  cryoem: {
    params: [
      ['Particles averaged', 1000, 500000, 1000, 50000, (v) => v.toLocaleString()],
      ['Per-particle SNR', 0.02, 0.5, 0.01, 0.1, (v) => v.toFixed(2)],
      ['Pixel size', 0.5, 2, 0.05, 1.0, (v) => v.toFixed(2) + ' Å'],
    ],
    compute: ([n, snr, px]) => {
      const gain = Math.sqrt(n);
      const nyquist = 2 * px;
      const res = Math.max(nyquist, 25 / Math.pow(n * snr, 0.22));
      return [
        ['Signal-to-noise after averaging', (snr * gain).toFixed(1), 'improves as √N'],
        ['Nyquist limit', nyquist.toFixed(2) + ' Å', '2 × pixel size'],
        ['Expected resolution', res.toFixed(2) + ' Å', 'whichever limit is worse'],
        ['Verdict', res < 4 ? 'side chains resolvable' : res < 8 ? 'secondary structure only' : 'shape only', ''],
      ];
    },
    note: 'Averaging is the entire method: one particle image is almost pure noise. Past a few hundred thousand particles, sample heterogeneity rather than counting statistics sets the limit.',
  },
  atomicforce: {
    params: [
      ['Indentation depth', 0.1, 2, 0.1, 0.5, (v) => v.toFixed(1) + ' µm'],
      ['Tip radius', 5, 100, 5, 20, (v) => v + ' nm'],
      ['Sample modulus', 0.2, 200, 0.2, 2, (v) => v.toFixed(1) + ' kPa'],
    ],
    compute: ([depth, tipNm, E]) => {
      const R = tipNm * 1e-9, d = depth * 1e-6, Epa = E * 1e3, nu = 0.5;
      // Hertz, spherical indenter
      const F = (4 / 3) * (Epa / (1 - nu * nu)) * Math.sqrt(R) * Math.pow(d, 1.5);
      return [
        ['Contact force', (F * 1e12).toFixed(1) + ' pN', 'Hertz model, spherical tip'],
        ['Contact radius', (Math.sqrt(R * d) * 1e9).toFixed(0) + ' nm', '√(Rδ)'],
        ['Tissue this resembles', E < 1 ? 'brain or fat' : E < 10 ? 'a soft cultured cell' : E < 50 ? 'muscle' : 'cartilage', 'typical moduli'],
        ['Within single-molecule range', F * 1e12 < 300 ? 'yes' : 'no — would unfold proteins', '10–300 pN'],
      ];
    },
    note: 'The same instrument images and measures. Indenting more than about 10% of the cell height stops being a surface measurement and starts reporting the stiffness of the dish underneath.',
  },
  opticaltweezers: {
    params: [
      ['Trap stiffness', 0.005, 1, 0.005, 0.1, (v) => v.toFixed(3) + ' pN/nm'],
      ['Bead displacement', 1, 200, 1, 30, (v) => v + ' nm'],
      ['Temperature', 4, 45, 1, 25, (v) => v + ' °C'],
    ],
    compute: ([k, x, T]) => {
      const kSI = k * 1e-3; // N/m
      const rms = Math.sqrt(K_B * (T + 273.15) / kSI) * 1e9;
      return [
        ['Applied force', (k * x).toFixed(2) + ' pN', 'F = kx'],
        ['Thermal position noise', rms.toFixed(2) + ' nm RMS', '√(kT/k)'],
        ['Force resolution', (k * rms).toFixed(3) + ' pN', 'noise floor'],
        ['Can resolve a kinesin step', rms < 8 ? 'yes — 8 nm step is above the noise' : 'no — stiffen the trap', ''],
      ];
    },
    note: 'Stiffen the trap and the position noise falls but the force needed to hold the bead rises. Kinesin\'s 8 nm step was measured by putting that compromise in exactly the right place.',
  },
  magnetictweezers: {
    params: [
      ['Applied force', 0.01, 20, 0.01, 1, (v) => v.toFixed(2) + ' pN'],
      ['DNA length', 0.5, 20, 0.5, 5, (v) => v.toFixed(1) + ' kbp'],
      ['Turns applied', -40, 40, 1, 0, (v) => v + ''],
    ],
    compute: ([F, kbp, turns]) => {
      const L0 = kbp * 1000 * 0.34e-9;            // contour length, m
      const Lp = 50e-9, kT = 4.1e-21;             // persistence length, kT at 25 °C
      // Marko–Siggia interpolation, solved for extension at the given force
      let z = 0.5;
      for (let i = 0; i < 60; i++) {
        const f = (kT / Lp) * (0.25 / Math.pow(1 - z, 2) - 0.25 + z);
        z += (F * 1e-12 - f) * 1e10 > 0 ? 0.004 : -0.004;
        z = Math.min(0.995, Math.max(0.001, z));
      }
      const sigma = turns / (kbp * 1000 / 10.5);
      return [
        ['Extension', (z * 100).toFixed(1) + '% of contour length', 'Marko–Siggia worm-like chain'],
        ['Absolute extension', (z * L0 * 1e6).toFixed(2) + ' µm', 'contour length ' + (L0 * 1e6).toFixed(2) + ' µm'],
        ['Supercoiling density σ', sigma.toFixed(3), 'turns per 10.5 bp helical repeat'],
        ['State', Math.abs(sigma) < 0.01 ? 'relaxed' : F < 0.5 ? 'plectonemes forming — tether shortens' : 'torsionally strained, no plectonemes', ''],
      ];
    },
    note: 'Only this instrument can apply turns as well as force, which is why it is how topoisomerases and gyrase were caught working one cycle at a time.',
  },
  rheometer: {
    params: [
      ['Frequency', 0.01, 100, 0.01, 1, (v) => v.toFixed(2) + ' Hz'],
      ['Plateau modulus', 10, 5000, 10, 300, (v) => v + ' Pa'],
      ['Power-law exponent', 0, 0.6, 0.01, 0.2, (v) => v.toFixed(2)],
    ],
    compute: ([f, G0, beta]) => {
      const G = G0 * Math.pow(f, beta);
      return [
        ['Storage modulus G′', fmtNum(G, 3) + ' Pa', "G₀ ω^β"],
        ['Loss tangent', Math.tan(beta * Math.PI / 2).toFixed(2), 'tan(βπ/2) for a power-law gel'],
        ['Behaviour', beta < 0.1 ? 'almost purely elastic' : beta < 0.3 ? 'weak power-law gel, like cytoplasm' : 'markedly viscous', ''],
        ['Bead diffusion in 1 s', (Math.sqrt(4 * (K_B * 298 / (6 * Math.PI * 0.5e-6 * G * 0.001)) * 1) * 1e6).toFixed(3) + ' µm', 'generalised Stokes–Einstein'],
      ];
    },
    note: 'Cytoplasm sits at β ≈ 0.2 — neither liquid nor solid. It is why a cell holds its shape against gravity yet lets organelles be dragged across it.',
  },
  impedanceanalyser: {
    params: [
      ['Barrier resistance', 10, 3000, 10, 400, (v) => v + ' Ω·cm²'],
      ['Monolayer coverage', 0, 100, 1, 95, (v) => v + '%'],
      ['Measurement frequency', 10, 100000, 10, 4000, (v) => v >= 1000 ? (v / 1000) + ' kHz' : v + ' Hz'],
    ],
    compute: ([teer, cov, f]) => {
      const effective = teer * Math.pow(Math.max(0.01, cov / 100), 3); // a few gaps dominate the conductance
      const cap = 1.0; // µF/cm², membrane capacitance
      const zcap = 1e6 / (2 * Math.PI * f * cap);                      // Ω·cm² at this frequency
      return [
        ['Effective resistance', effective.toFixed(0) + ' Ω·cm²', 'a 5% gap short-circuits most of the layer'],
        ['Capacitive impedance', zcap.toFixed(0) + ' Ω·cm²', '1/(2πfC), C ≈ 1 µF/cm²'],
        ['What is measured here', f < 1000 ? 'mostly barrier resistance (paracellular)' : 'mostly membrane capacitance (cell coverage)', 'the reason two frequencies are used'],
        ['Barrier type', effective > 1000 ? 'tight, like bladder epithelium' : effective > 300 ? 'moderate, like colon' : 'leaky, like proximal tubule', ''],
      ];
    },
    note: 'Resistance is set by the leakiest route, so a layer that is 95% confluent reads far below 95% of its tight value — which is what makes this such a sensitive early warning.',
  },
  oxygraph: {
    params: [
      ['Basal respiration', 5, 200, 5, 60, (v) => v + ' pmol O₂/s/10⁶ cells'],
      ['Proton leak fraction', 0, 0.6, 0.02, 0.2, (v) => (v * 100).toFixed(0) + '%'],
      ['Maximal capacity multiple', 1, 5, 0.1, 2.2, (v) => v.toFixed(1) + '×'],
    ],
    compute: ([basal, leak, mult]) => {
      const atpLinked = basal * (1 - leak), max = basal * mult;
      return [
        ['ATP-linked respiration', atpLinked.toFixed(0) + ' pmol/s', 'basal minus oligomycin-insensitive leak'],
        ['Proton leak', (basal * leak).toFixed(0) + ' pmol/s', 'oligomycin-insensitive'],
        ['Maximal capacity', max.toFixed(0) + ' pmol/s', 'after uncoupler'],
        ['Spare capacity', (max - basal).toFixed(0) + ' pmol/s (' + ((mult - 1) * 100).toFixed(0) + '%)', 'how much stress the cell can absorb'],
      ];
    },
    note: 'Spare capacity, not basal rate, is what predicts whether a cell survives a metabolic insult. A cell already running at maximum has nowhere to go.',
  },
  digitalpcr: {
    params: [
      ['Droplets', 1000, 25000, 1000, 20000, (v) => v.toLocaleString()],
      ['Positive droplets', 1, 20000, 1, 1200, (v) => v.toLocaleString()],
      ['Droplet volume', 0.2, 2, 0.1, 0.85, (v) => v.toFixed(2) + ' nL'],
    ],
    compute: ([n, pos, vol]) => {
      const p = Math.min(0.9999, pos / n);
      const lambda = -Math.log(1 - p);                   // copies per droplet
      const conc = lambda / (vol * 1e-9) / 1000;          // copies per µL
      const cv = 100 * Math.sqrt((1 - p) / (n * p)) / 1;  // approximate Poisson CV
      return [
        ['Fraction positive', (p * 100).toFixed(2) + '%', ''],
        ['Copies per droplet (λ)', lambda.toFixed(4), '−ln(1 − p), Poisson'],
        ['Concentration', fmtNum(conc, 4) + ' copies/µL', 'absolute, no standard curve'],
        ['Precision', cv.toFixed(1) + '% CV', p > 0.9 ? 'saturating — dilute the sample' : p < 0.002 ? 'too few positives' : 'in the good range'],
      ];
    },
    note: 'The Poisson correction is what makes this absolute: more than one template can land in the same droplet, and ignoring that undercounts badly above about 20% positives.',
  },
  nanopore: {
    params: [
      ['Translocation speed', 50, 600, 10, 400, (v) => v + ' bases/s'],
      ['Read length', 1, 500, 1, 30, (v) => v + ' kb'],
      ['Raw accuracy', 85, 99.9, 0.1, 98, (v) => v.toFixed(1) + '%'],
    ],
    compute: ([speed, kb, acc]) => {
      const secs = kb * 1000 / speed;
      const errors = kb * 1000 * (1 - acc / 100);
      const consensus = 100 - Math.pow(1 - acc / 100, 1) * 100 / 10; // 10× consensus
      return [
        ['Time to read', secs < 60 ? secs.toFixed(0) + ' s' : (secs / 60).toFixed(1) + ' min', 'length ÷ speed'],
        ['Expected errors per read', errors.toFixed(0) + ' bases', ''],
        ['Consensus accuracy at 10×', consensus.toFixed(2) + '%', 'errors are largely independent'],
        ['Spans a 10 kb repeat', kb > 12 ? 'yes — resolvable' : 'no — the repeat collapses', 'the reason for long reads'],
      ];
    },
    note: 'Long reads buy structural resolution that no amount of short-read depth can recover: an expansion longer than the read is simply invisible.',
  },
  scrnaseq: {
    params: [
      ['Cells loaded', 500, 20000, 500, 8000, (v) => v.toLocaleString()],
      ['Reads per cell', 5000, 100000, 5000, 25000, (v) => (v / 1000) + 'k'],
      ['Capture efficiency', 2, 30, 1, 10, (v) => v + '%'],
    ],
    compute: ([cells, reads, eff]) => {
      const doublet = Math.min(40, cells / 1000 * 0.8);     // ~0.8% per 1000 loaded
      const mrna = 300000 * eff / 100;                       // transcripts captured
      const genes = Math.round(1800 * Math.log10(reads / 1000) * (eff / 10));
      return [
        ['Doublet rate', doublet.toFixed(1) + '%', '≈0.8% per 1000 cells loaded'],
        ['Transcripts captured per cell', Math.round(mrna).toLocaleString(), 'from ~300,000 mRNA in a typical cell'],
        ['Genes detected per cell', Math.max(200, genes).toLocaleString(), 'of roughly 10,000 expressed'],
        ['Verdict', doublet > 10 ? 'load fewer cells' : genes < 1000 ? 'sequence deeper' : 'reasonable depth and purity', ''],
      ];
    },
    note: 'The data are sparse by construction: most zeros are capture failures, not silent genes. That is why dropout has to be modelled rather than taken at face value.',
  },
  crisprscreen: {
    params: [
      ['Genes targeted', 100, 20000, 100, 19000, (v) => v.toLocaleString()],
      ['Guides per gene', 2, 10, 1, 4, (v) => v + ''],
      ['Cells per guide', 50, 2000, 50, 500, (v) => v + ''],
    ],
    compute: ([genes, gpg, cpg]) => {
      const lib = genes * gpg;
      const cells = lib * cpg;
      return [
        ['Library size', lib.toLocaleString() + ' guides', ''],
        ['Cells needed per replicate', fmtNum(cells, 3), 'coverage × library'],
        ['Flasks at 2 × 10⁷ per T175', Math.ceil(cells / 2e7) + '', 'the practical constraint'],
        ['Statistical power', cpg >= 500 ? 'good — hits distinguishable from noise' : cpg >= 200 ? 'marginal' : 'too low, false negatives likely', '500–1000 cells per guide'],
      ];
    },
    note: 'Coverage is the whole experiment. Below a few hundred cells per guide the sampling noise between replicates swamps every effect but the strongest.',
  },
  chemostat: {
    params: [
      ['Dilution rate D', 0.01, 1.2, 0.01, 0.3, (v) => v.toFixed(2) + ' /h'],
      ['µmax', 0.1, 2, 0.05, 0.8, (v) => v.toFixed(2) + ' /h'],
      ['Ks', 0.01, 2, 0.01, 0.2, (v) => v.toFixed(2) + ' g/L'],
      ['Feed substrate', 0.5, 20, 0.5, 5, (v) => v.toFixed(1) + ' g/L'],
    ],
    compute: ([D, mumax, Ks, S0]) => {
      if (D >= mumax) return [['Steady state', 'none — washout', 'D exceeds µmax'], ['Cell density', '0', ''], ['Residual substrate', S0.toFixed(2) + ' g/L', 'nothing is consuming it'], ['Critical dilution rate', mumax.toFixed(2) + ' /h', 'D must stay below µmax']];
      const S = Ks * D / (mumax - D);                 // Monod, solved for µ = D
      const Y = 0.5;                                   // g cells per g substrate
      const X = Math.max(0, Y * (S0 - S));
      return [
        ['Residual substrate', S.toFixed(4) + ' g/L', 'Ks·D/(µmax − D)'],
        ['Cell density', X.toFixed(2) + ' g/L', 'Y(S₀ − S)'],
        ['Productivity', (D * X).toFixed(2) + ' g/L/h', 'D × X, peaks below µmax'],
        ['Growth rate', D.toFixed(2) + ' /h', 'set by the pump, not the organism'],
      ];
    },
    note: 'Steady state is the point of the device: substrate settles at exactly the concentration that makes µ equal D, so the operator sets the growth rate and the culture obeys.',
  },
  mictest: {
    params: [
      ['MIC', 0.03, 128, 0.03, 2, (v) => v.toFixed(2) + ' mg/L'],
      ['Inoculum', 4, 8, 0.1, 5.7, (v) => '10^' + v.toFixed(1) + ' CFU/mL'],
      ['Breakpoint', 0.25, 32, 0.25, 4, (v) => v.toFixed(2) + ' mg/L'],
    ],
    compute: ([mic, inoc, bp]) => {
      const shift = Math.pow(2, Math.max(0, inoc - 5.7) * 1.4); // inoculum effect
      const effective = mic * shift;
      return [
        ['Standard inoculum', '10^5.7 CFU/mL', 'CLSI broth microdilution'],
        ['Inoculum effect', '×' + shift.toFixed(1), 'more cells means more β-lactamase per well'],
        ['Apparent MIC', effective.toFixed(2) + ' mg/L', ''],
        ['Interpretation', effective <= bp ? 'susceptible' : effective <= bp * 4 ? 'intermediate' : 'resistant', 'against the stated breakpoint'],
      ];
    },
    note: 'Breakpoints are policy, not biology: they are set against the drug concentration actually achievable at the site of infection, which is why the same MIC can be susceptible in urine and resistant in blood.',
  },
  timekill: {
    params: [
      ['Multiple of MIC', 0.25, 64, 0.25, 4, (v) => v.toFixed(2) + '×'],
      ['Max kill rate', 0.05, 3, 0.05, 1, (v) => v.toFixed(2) + ' log/h'],
      ['Concentration dependent', 0, 1, 1, 0, (v) => (v ? 'yes' : 'no')],
    ],
    compute: ([mult, kmax, conc]) => {
      const rate = conc ? kmax * Math.min(4, mult / 4) : kmax * (mult / (mult + 1)) * (mult > 4 ? 1 : mult / 4);
      const drop = rate * 24;
      return [
        ['Kill rate', rate.toFixed(2) + ' log₁₀/h', conc ? 'rises with concentration' : 'saturates near 4× MIC'],
        ['Fall at 24 h', drop.toFixed(1) + ' log₁₀', ''],
        ['Classification', drop >= 3 ? 'bactericidal' : drop > 0 ? 'bacteriostatic' : 'no effect', '≥3 log is the definition'],
        ['Best dosing', conc ? 'high peak, once daily' : 'frequent doses, maximise time above MIC', ''],
      ];
    },
    note: 'This single difference decides the dosing schedule: β-lactams need time above the MIC, aminoglycosides need a high peak, and giving either on the other\'s schedule wastes it.',
  },
  spheroidassay: {
    params: [
      ['Spheroid diameter', 100, 1200, 50, 500, (v) => v + ' µm'],
      ['Oxygen consumption', 1, 40, 1, 10, (v) => v + ' nmol/min/10⁶ cells'],
      ['Drug penetration depth', 10, 400, 10, 80, (v) => v + ' µm'],
    ],
    compute: ([d, m, pen]) => {
      const krogh = Math.sqrt(2 * 2000 * 0.13 / (m * 0.05)) * 2; // µm, order-of-magnitude Krogh radius
      const necrotic = Math.max(0, d / 2 - krogh);
      const exposed = 1 - Math.pow(Math.max(0, d / 2 - pen) / (d / 2), 3);
      return [
        ['Oxygen penetration', krogh.toFixed(0) + ' µm', 'Krogh radius √(2DC/M)'],
        ['Necrotic core radius', necrotic.toFixed(0) + ' µm', necrotic > 0 ? 'hypoxic centre has formed' : 'none yet'],
        ['Cells reached by drug', (exposed * 100).toFixed(0) + '%', 'by penetration depth'],
        ['Apparent potency vs monolayer', exposed > 0.9 ? 'similar' : (1 / Math.max(0.05, exposed)).toFixed(1) + '× weaker', 'penetration alone, before hypoxia'],
      ];
    },
    note: 'Flat culture overestimates potency several-fold, and this bench separates the reasons: the drug does not reach the centre, and the centre is hypoxic and barely dividing anyway.',
  },
  clonogenic: {
    params: [
      ['Dose', 0, 12, 0.5, 2, (v) => v.toFixed(1) + ' Gy'],
      ['α', 0.05, 0.6, 0.01, 0.3, (v) => v.toFixed(2) + ' /Gy'],
      ['α/β ratio', 1, 20, 0.5, 10, (v) => v.toFixed(1) + ' Gy'],
      ['Fractions', 1, 35, 1, 1, (v) => v + ''],
    ],
    compute: ([D, alpha, ab, n]) => {
      const beta = alpha / ab, dPer = D / n;
      const S = Math.exp(-n * (alpha * dPer + beta * dPer * dPer));
      const Ssingle = Math.exp(-(alpha * D + beta * D * D));
      const bed = D * (1 + dPer / ab);
      return [
        ['Surviving fraction', S < 1e-4 ? S.toExponential(2) : S.toFixed(4), 'S = exp(−αD − βD²) per fraction'],
        ['Same dose in one fraction', Ssingle < 1e-4 ? Ssingle.toExponential(2) : Ssingle.toFixed(4), 'fractionation spares'],
        ['Biologically effective dose', bed.toFixed(1) + ' Gy', 'D(1 + d/(α/β))'],
        ['Sparing from fractionation', (S / Math.max(1e-12, Ssingle)).toFixed(0) + '× more survivors', ab < 5 ? 'large, as for late-responding normal tissue' : 'modest, as for most tumours'],
      ];
    },
    note: 'The difference between an α/β of 3 and of 10 is the whole reason radiotherapy is given in thirty small fractions rather than one large one.',
  },
  comet: {
    params: [
      ['Strand breaks per cell', 0, 5000, 50, 500, (v) => v.toLocaleString()],
      ['Electrophoresis time', 5, 60, 5, 20, (v) => v + ' min'],
      ['Alkaline conditions', 0, 1, 1, 1, (v) => (v ? 'yes' : 'neutral')],
    ],
    compute: ([breaks, t, alk]) => {
      const detected = alk ? breaks : breaks * 0.08; // neutral sees double-strand breaks only
      const tail = Math.min(100, Math.sqrt(detected) * t / 10);
      return [
        ['Breaks detected', Math.round(detected).toLocaleString(), alk ? 'single + double strand and alkali-labile sites' : 'double-strand breaks only'],
        ['Tail length', tail.toFixed(0) + ' arbitrary units', ''],
        ['Tail moment', (tail * Math.min(0.9, detected / 3000)).toFixed(1), 'length × fraction of DNA in tail'],
        ['Sensitivity', detected > 100 ? 'clearly above background' : 'at the limit of detection', 'background is a few hundred breaks per cell'],
      ];
    },
    note: 'Running the gel at neutral pH instead of alkaline turns the same slide into a double-strand-break assay, because single-strand breaks stay held together by the complementary strand.',
  },
  seahorse: {
    params: [
      ['Oxygen consumption', 10, 300, 10, 80, (v) => v + ' pmol/min'],
      ['Acidification rate', 1, 150, 1, 25, (v) => v + ' mpH/min'],
      ['Glucose', 0, 25, 1, 10, (v) => v + ' mM'],
    ],
    compute: ([ocr, ecar, glc]) => {
      const ratio = ocr / Math.max(1, ecar);
      return [
        ['OCR/ECAR ratio', ratio.toFixed(2), 'respiration against glycolysis'],
        ['Metabolic phenotype', ratio > 4 ? 'aerobic' : ratio > 1.5 ? 'mixed' : 'glycolytic (Warburg-like)', ''],
        ['ATP from glycolysis', (ecar * 0.1).toFixed(1) + ' pmol/min', '≈2 ATP per lactate'],
        ['ATP from respiration', (ocr * 5).toFixed(0) + ' pmol/min', 'P/O ≈ 2.5 per oxygen atom'],
        ['Glucose dependence', glc < 2 ? 'substrate-limited' : 'not glucose-limited', ''],
      ];
    },
    note: 'A tumour cell can make the same ATP by glycolysis as by respiration, but needs roughly fifteen times more glucose to do it — which is exactly what a PET scan sees.',
  },
  elastography: {
    params: [
      ['Shear wave speed', 0.8, 5, 0.1, 1.4, (v) => v.toFixed(1) + ' m/s'],
      ['Tissue density', 1000, 1100, 10, 1050, (v) => v + ' kg/m³'],
    ],
    compute: ([c, rho]) => {
      const E = rho * c * c / 1000; // kPa, shear modulus
      return [
        ['Shear modulus', E.toFixed(1) + ' kPa', 'ρc²'],
        ['Liver stage', E < 6 ? 'normal (F0–F1)' : E < 9 ? 'significant fibrosis (F2)' : E < 12 ? 'advanced (F3)' : 'cirrhosis (F4)', 'Metavir equivalents'],
        ['Variceal bleeding risk', E > 15 ? 'portal pressure likely above 12 mmHg' : 'low', ''],
        ['Confounders', 'congestion, inflammation, a recent meal', 'all raise stiffness without fibrosis'],
      ];
    },
    note: 'This replaced a great many liver biopsies, and the reason it works is purely mechanical: collagen raises the shear modulus long before the liver fails any blood test.',
  },
  osmometer: {
    params: [
      ['Sodium', 110, 170, 1, 140, (v) => v + ' mmol/L'],
      ['Glucose', 2, 50, 0.5, 5, (v) => v.toFixed(1) + ' mmol/L'],
      ['Urea', 1, 40, 0.5, 5, (v) => v.toFixed(1) + ' mmol/L'],
      ['Measured osmolality', 250, 400, 1, 290, (v) => v + ' mOsm/kg'],
    ],
    compute: ([na, glc, urea, meas]) => {
      const calc = 2 * na + glc + urea;
      const gap = meas - calc;
      return [
        ['Calculated osmolality', calc.toFixed(0) + ' mOsm/kg', '2[Na] + glucose + urea'],
        ['Osmolal gap', gap.toFixed(0) + ' mOsm/kg', 'measured − calculated'],
        ['Freezing point depression', (meas / 1000 * 1.86).toFixed(3) + ' °C', '1.86 °C per osmole/kg'],
        ['Interpretation', gap > 10 ? 'unmeasured solute present — consider toxic alcohol' : 'no significant gap', ''],
      ];
    },
    note: 'The gap is the point of the measurement. Methanol and ethylene glycol are osmotically active and invisible to every routine test, so an unexplained gap buys hours.',
  },
  coagulometer: {
    params: [
      ['Prothrombin time', 9, 60, 0.5, 12, (v) => v.toFixed(1) + ' s'],
      ['APTT', 20, 120, 1, 32, (v) => v + ' s'],
      ['Fibrinogen', 0.3, 7, 0.1, 3, (v) => v.toFixed(1) + ' g/L'],
      ['Mixing study corrects', 0, 1, 1, 1, (v) => (v ? 'yes' : 'no')],
    ],
    compute: ([pt, aptt, fib, mix]) => {
      const inr = Math.pow(pt / 12, 1.2);
      const ptHigh = pt > 14, apttHigh = aptt > 40;
      let pattern = 'both normal';
      if (ptHigh && !apttHigh) pattern = 'extrinsic: factor VII, or early warfarin';
      else if (!ptHigh && apttHigh) pattern = 'intrinsic: VIII, IX, XI, or heparin';
      else if (ptHigh && apttHigh) pattern = 'common pathway, liver failure, or DIC';
      return [
        ['INR', inr.toFixed(2), ''],
        ['Pattern', pattern, 'which arm is prolonged'],
        ['Fibrinogen', fib < 1.5 ? 'low — consumption or dilution' : fib > 4 ? 'raised, acute phase' : 'normal', ''],
        ['Mixing study', mix ? 'corrects — factor deficiency' : 'fails to correct — an inhibitor is present', 'the single most useful next test'],
      ];
    },
    note: 'Which arm is prolonged localises the defect before any individual factor is measured, and the mixing study then separates "missing a factor" from "something is blocking one".',
  },
  pressurechamber: {
    params: [
      ['Balance pressure', 0.2, 7, 0.1, 1, (v) => v.toFixed(1) + ' MPa'],
      ['Canopy height', 0.1, 100, 0.1, 10, (v) => v.toFixed(1) + ' m'],
    ],
    compute: ([p, hgt]) => {
      const gravity = hgt * 0.01; // MPa per 100 m is about 1 MPa
      return [
        ['Leaf water potential', (-p).toFixed(2) + ' MPa', 'equal and opposite to the balance pressure'],
        ['Gravitational component', (-gravity).toFixed(3) + ' MPa', '0.01 MPa per metre of height'],
        ['Status', p < 1 ? 'well watered' : p < 2 ? 'mild stress' : p < 3.5 ? 'stressed, stomata closing' : 'severe — cavitation risk', ''],
        ['Height this allows', (p / 0.01).toFixed(0) + ' m of lift', 'before tension alone exceeds it'],
      ];
    },
    note: 'This is direct evidence that water in a plant is pulled, not pushed: sap only returns to the cut surface once the chamber pressure matches the tension the xylem was already under.',
  },
  plantphenotyper: {
    params: [
      ['Light intensity', 0, 2000, 50, 800, (v) => v + ' µmol/m²/s'],
      ['CO₂', 100, 1200, 50, 420, (v) => v + ' ppm'],
      ['Fv/Fm', 0.3, 0.85, 0.01, 0.82, (v) => v.toFixed(2)],
    ],
    compute: ([ppfd, co2, fvfm]) => {
      const amax = 25 * (co2 / 420) * (fvfm / 0.83);
      const a = amax * ppfd / (ppfd + 300) - 1.5;
      return [
        ['Net assimilation', a.toFixed(1) + ' µmol CO₂/m²/s', 'light and CO₂ limited hyperbola'],
        ['Light saturation', ppfd > 1200 ? 'saturated' : 'still light-limited', 'most C3 leaves saturate near 1000'],
        ['Photosystem II health', fvfm > 0.78 ? 'healthy' : fvfm > 0.6 ? 'stressed' : 'severely damaged', 'healthy leaves sit near 0.83'],
        ['Limiting factor', co2 < 300 ? 'CO₂ supply (stomatal)' : ppfd < 400 ? 'light' : 'carboxylation capacity', ''],
      ];
    },
    note: 'Fv/Fm falls before a leaf looks any different, which is why fluorescence is the earliest non-destructive sign of stress in a plant.',
  },
};

// ---------------------------------------------------------------- live dish readout
// Instruments without a parameter model read the dish instead, so every one of them
// does something real with the culture that is actually loaded.
const DISH_READOUT = {
  tem: (w) => ['Section thickness needed', '60–80 nm', 'thinner than any cell in this dish'],
  sem: (w) => ['Surface features resolvable', '5–10 nm', 'after sputter coating'],
  tirf: (w) => ['Depth illuminated', '≈100 nm above the glass', 'evanescent field decay'],
  fretrig: () => ['Distance range reported', '1–10 nm', 'R₀ for CFP–YFP is 4.9 nm'],
  calciumimaging: () => ['Resting vs peak calcium', '100 nM → 1 µM', 'about a tenfold brightness change'],
  holotomography: () => ['Refractive index increment', '0.19 mL/g for protein', 'index maps are dry-mass maps'],
  multielectrode: () => ['Spike amplitude', '50–500 µV against ~10 µV noise', 'extracellular recording'],
  voltageclamp: () => ['Command accuracy', 'within 1 mV under clamp', 'as used by Hodgkin and Huxley'],
  singlechannel: () => ['Single-channel current', '1–20 pA, about 10⁷ ions/s', 'discrete open and shut steps'],
  sanger: () => ['Read length', '800–1000 bases at >99.9%', 'still the confirmatory method'],
  spatialtranscriptomics: () => ['Spot resolution', '55 µm, about 2–10 cells', 'position is kept, single cells are not'],
  atacseq: () => ['Input needed', 'from 500 cells', 'fragment sizes reveal nucleosomes'],
  chipseq: () => ['Input needed', '10⁶–10⁷ cells, plus an input control', 'open chromatin fragments more easily'],
  crisprbench: () => ['Knock-in efficiency', 'a few per cent, dividing cells only', 'homology-directed repair'],
  insitu: () => ['Detection', 'single transcripts as diffraction-limited dots', 'tiling short probes'],
  maldiImaging: () => ['Spatial resolution', '10–50 µm', 'cellular, not sub-cellular'],
  nmrBench: () => ['Practical size limit', 'about 30 kDa in solution', 'uniquely reports motion'],
  hplc: () => ['Sensitivity with mass spectrometry', 'picomolar, identity confirmed by mass', ''],
  flowsorter: () => ['Throughput', 'tens of thousands of cells per second', 'sorting is a shear event'],
  masscytometry: () => ['Parameters', 'about 40, with no spectral overlap', 'the cell is destroyed'],
  organoidbench: () => ['Size limit without vasculature', 'about 400 µm before a necrotic core', ''],
  organchip: () => ['Physiological shear', '1–10 dyn/cm²', 'what makes endothelium align'],
  bioprinter: () => ['Post-extrusion viability', '80–95%', 'shear in the nozzle'],
  bioreactor: () => ['Oxygen demand', '0.2–0.5 mmol/L/h', 'the limit at scale'],
  biofilmassay: () => ['Antibiotic needed', 'up to 1000× the free-living MIC', 'tolerance, not resistance'],
  scratchassay: () => ['Keratinocyte closure', 'a 500 µm gap in 12–24 h', 'run in low serum to isolate migration'],
  transwell: () => ['Pore size', '3 µm for leukocytes, 8 µm for tumour cells', 'a gradient is essential'],
  westernblot: () => ['Honest sensitivity', 'about a twofold change', 'semi-quantitative at best'],
  patchseq: () => ['What it links', 'firing class, morphology and transcriptome of one cell', ''],
  bloodgas: () => ['Arterial reference', 'pH 7.35–7.45, pCO₂ 4.7–6.0 kPa, HCO₃⁻ 22–26', ''],
  superres: () => ['Resolution reached', 'STED 30–60 nm, SIM 110 nm, STORM 10–20 nm', ''],
};

function dishRows(app, t) {
  const w = app.world, cells = w.cells.filter((c) => c.alive);
  const types = new Set(cells.map((c) => c.type));
  const meanR = cells.length ? cells.reduce((s, c) => s + c.r, 0) / cells.length : 0;
  const extra = DISH_READOUT[t.id] ? DISH_READOUT[t.id](w) : null;
  const rows = [
    ['Cells in the dish', cells.length + '', types.size + ' type' + (types.size === 1 ? '' : 's')],
    ['Mean radius', meanR ? meanR.toFixed(2) + ' µm' : '—', 'measured from the culture now loaded'],
    ['Medium', w.env.mediumId || 'culture', (w.env.m.temp ?? 37).toFixed(0) + ' °C, pH ' + (w.env.m.pH ?? 7.4).toFixed(2)],
  ];
  if (extra) rows.push(extra);
  return rows;
}

// ---------------------------------------------------------------- bench rendering
function openBench(app, t) {
  const model = MODELS[t.id];
  const body = h('div', { class: 'cols' });
  const bench = h('div', { class: 'card' });
  const info = h('div', { class: 'card' },
    h('h4', {}, 'What it is'), h('p', {}, t.desc),
    h('h4', {}, 'How it is used'), h('p', {}, t.detail),
    h('div', { class: 'kv' }, h('span', {}, 'Source'), h('b', {}, srcText(t.src))));
  body.append(bench, info);

  const res = h('div', { class: 'card' });
  const render = (rows) => {
    res.innerHTML = rows.map(([k, v, n]) =>
      `<div class="kv"><span>${esc(k)}</span><b>${esc(String(v))}</b></div>` +
      (n ? `<div class="hint">${esc(n)}</div>` : '')).join('');
  };

  if (model) {
    const vals = model.params.map((p) => p[4]);
    const update = () => render(model.compute(vals, app));
    model.params.forEach((p, i) => {
      bench.append(slider(p[0], p[1], p[2], p[3], p[4], (v) => { vals[i] = v; update(); }, p[5]));
    });
    bench.append(res);
    if (model.note) bench.append(h('p', { class: 'hint' }, model.note));
    bench.append(h('button', {
      class: 'btn',
      onclick: () => log(t.name + ' — ' + model.compute(vals, app).map(([k, v]) => k + ': ' + v).join(' · ')),
    }, 'Record in notebook'));
    update();
  } else {
    bench.append(res, h('p', { class: 'hint' }, 'Readings are taken from the culture currently in the dish.'));
    const refresh = h('button', { class: 'btn', onclick: () => render(dishRows(app, t)) }, 'Take a reading');
    bench.append(refresh);
    bench.append(h('button', {
      class: 'btn',
      onclick: () => log(t.name + ' — ' + dishRows(app, t).map(([k, v]) => k + ': ' + v).join(' · ')),
    }, 'Record in notebook'));
    render(dishRows(app, t));
  }
  return openModal(t.glyph + ' ' + t.name, body, { wide: true });
}

export function installLabTools3(app) {
  const reg = app.reg;
  const already = new Set(app.tools.map((x) => x.id));
  for (const t of reg.tools) {
    if (already.has(t.id)) continue;
    const act = () => { app.visited?.add(t.id); return openBench(app, t); };
    app.tools.push({
      id: t.id, name: t.name, sub: t.sub, cat: t.cat, glyph: t.glyph, color: '#63b3ed',
      tip: () => `<b>${esc(t.name)}</b><div>${esc(t.desc)}</div>`,
      activate: act, info: act,
    });
  }
  const prev = app.openBench;
  app.openBench = (id) => {
    const t = reg.tools.find((x) => x.id === id);
    if (t && !already.has(id)) return openBench(app, t);
    return prev ? prev(id) : null;
  };
}
