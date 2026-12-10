# Cell Sandbox

A browser sandbox for cell biology, chemistry, disease and medicine. Every cell, chemical, disease
and drug is built from published values, and every number in the interface carries a source.

**Simulation for learning, not medical advice.**

---

## Running it

**The quickest way** — open `dist/cell-sandbox.html` by double-clicking it. That one file contains
the whole app: no server, no install, no network.

**From source**, for development:

```powershell
npm install
```

```powershell
npm run dev
```

Then open http://localhost:5173.

Rebuild the single file after changing the source:

```powershell
npm run build
```

Run the accuracy suite from the command line:

```powershell
npm test
```

It prints every check with the simulated value and exits non-zero if any fails.

---

## What is in it

| | Count | Notes |
|---|---|---|
| Cell types | 186 | 77 human (incl. 4 immortal cell lines), 10 fish, 23 plant, 14 other animals, 62 microbes — 29 bacteria, 3 archaea, 6 fungi, 10 protists, 14 viruses |
| Chemicals | 114 | ions, buffers, nutrients, hormones, neurotransmitters, plant hormones, inhibitors, lab reagents, stains |
| Diseases | 71 | genetic, infectious, cancer, metabolic, immune, neurological, blood and heart, plant and fish |
| Medicines | 78 | with target, mechanism, pharmacokinetics, side effects and resistance |
| Laboratory instruments | 33 | microscopes (bright-field to confocal, super-resolution and EM), FRAP, microinjection, electroporation, cryostorage, centrifuge, haemocytometer, patch clamp, microelectrode array, gels, PCR and qPCR, Sanger sequencing, chromatography, mass spectrometry, ELISA, blots, MIC panels, blood films, Ames test, plates, autoclave |
| Molecular benches | 6 | central dogma, mutation tool, karyotype, Punnett square, CRISPR, GFP reporter |
| Tissues | 11 | skin, heart, nerve network, capillary, gut, alveoli, nephron, bone, leaf, root, fish gill |
| Pathway explorers | 13 | glycolysis, TCA, respiratory chain, pentose phosphate, β-oxidation, urea cycle, Calvin cycle, light reactions, insulin, GPCR, MAPK, apoptosis, action potential |
| Ecology models | 6 | predator–prey, chemostat, quorum sensing, resistance selection, nitrogen cycle, microbiome |
| Immunology models | 5 | infection timeline, clonal selection, affinity maturation, vaccination, tolerance |
| Whole systems | 6 | glucose–insulin, immunity, clotting, neuromuscular junction, plant water, fish osmoregulation |
| Patient cases | 14 | Doctor Mode: order tests, diagnose, prescribe, see the outcome |
| Presets | 24 | ready-made scenes |
| Challenges / quizzes / achievements | 126 / 62 / 28 | with XP and 14 skill trees |
| Accuracy checks | 119 | run from the interface or `npm test` |

---

## Using it

- **Left panel** — palette: cells, chemicals, diseases, medicines, tools, skills. Click an item to
  use it, double-click for its full card with sources.
- **Centre** — the dish, about 2 mm across. Scroll to zoom from the whole dish down inside a single
  cell; drag to pan. The scale bar is always correct.
- **Right panel** — progress, environment sliders, active diseases and drugs, the inspector for the
  selected cell, and live graphs with CSV and PNG export.
- **Bottom** — the lab notebook. Every action and notable event is logged automatically; add your
  own notes and export the lot as Markdown or CSV.
- **Top bar** — time controls (1× to 10 000×), view mode, 3D explorer, chemical application tools,
  concentration, quality and photo mode.

### View modes

Cinematic, brightfield, phase contrast, darkfield, DIC, multi-channel fluorescence, H&E histology,
Gram stain, electron microscope — plus a raymarched 3D explorer with a cutaway view.

### Keyboard

`Space` play/pause · `1`–`5` speed · `m` view mode · `c` compare · `g` environment · `l` labs ·
`d` doctor mode · `r` presets · `a` accuracy check · `e` 3D explorer · `p` photo mode ·
`f` focus selected · `h` help · `0` fit · `Esc` close.

---

## The science

Models are the standard ones, implemented in `src/sim/models.js` and each cited in the code:

- **Electrophysiology** — Nernst and Goldman–Hodgkin–Katz for resting potentials; full
  Hodgkin–Huxley (1952) for action potentials, in current and voltage clamp.
- **Transport** — Fick's laws as an exact Gaussian diffusion kernel; Boyle–van 't Hoff for osmotic
  volume; Na⁺/K⁺-ATPase with ouabain- and digoxin-sensitive block.
- **Metabolism** — Michaelis–Menten with temperature and pH dependence; a Hill-type oxygen curve
  with P50 ≈ 10 mmHg; ATP yields of about 30 per glucose aerobically and 2 by fermentation.
- **Growth** — Monod kinetics with the Rosso cardinal-temperature model; batch culture with OD600.
- **Pharmacology** — Hill dose–response, one-compartment pharmacokinetics with first-order
  absorption, and target-based action: a drug only affects cells that carry its target.
- **Infection and immunity** — particle-level virions and merozoites with real half-lives and burst
  sizes; a clonal antibody model with primary and secondary responses.
- **Genetics** — the standard genetic code, real gene fragments (HBB, CFTR, GFP, lac), and
  mutation classification from the translated protein.
- **Evolution** — mutation at measured per-division rates, then selection; resistance spreads only
  under drug pressure.

Values come from Alberts *Molecular Biology of the Cell*, Guyton & Hall, Goodman & Gilman, Robbins,
Janeway, Murray *Medical Microbiology*, Taiz & Zeiger, Hille, Kandel, BioNumbers, WHO and CLSI.
Hover any ℹ mark for the exact citation, range and page-level source.

### Accuracy check

Press `a`, or open Tools → Accuracy check, to run all 94 comparisons live. They include E. coli
doubling in about 20 minutes, red cells lysing in distilled water, a −70 mV resting potential,
insulin lowering glucose, penicillin killing bacteria while sparing human cells, MRSA resisting
penicillin but not vancomycin, the sickle GAG→GTG change producing Glu6Val, and tuberculosis
monotherapy selecting resistant mutants.

---

## Performance

Measured on a Radeon RX 6600 with 1100 cells in the dish: **0.15 ms per rendered frame**
(instanced WebGL2 with bloom at Medium quality) and **7.9 ms per simulation step** — comfortably
inside the 16.7 ms budget for 60 fps. Quality presets are Low, Medium, High and Ultra; the FPS
counter is in the top bar. Cells are drawn in a single instanced draw call and neighbour queries
use a spatial hash.

---

## Project layout

```
index.html              markup and layout
src/main.js             application shell: loop, input, camera, photo mode
src/app.js              shared app state
src/modules.js          feature module registry
src/sim/                models.js, world.js, cellsim.js, env.js, pharm.js,
                        infection.js, disease.js, accuracy.js
src/data/               cells, chemicals, diseases, medicines, tools, genetics,
                        tissues, scenarios, skills, challenges, cases, sources
src/render/             WebGL2 renderer, shaders, 3D explorer, molecule drawing
src/ui/                 palette, inspector, graphs, notebook and every bench
scripts/build-single.mjs  bundles dist/cell-sandbox.html
tests/run-accuracy.mjs    command-line accuracy suite
```

---

## Simplifications and limits

The dish is a two-dimensional slice, so three-dimensional tissue mechanics, flow and sedimentation
are approximations. Diffusion runs on a 48 × 48 grid, which smooths gradients below about 40 µm.
Cells are drawn as signed-distance shapes rather than reconstructed geometry. Whole-body
pharmacokinetics and the glucose–insulin loop are driven by compartment models, because a dish of
cells is far too small a sink to move plasma concentrations by itself. Anything built in the Cell
Builder is labelled *Hypothetical*; anything whose value is a modelling choice rather than a
measurement is labelled *Simplified* or *Uncertain* on its card.

Hazardous agents are described by mechanism only. There are no preparation, sourcing or handling
instructions anywhere in this project, and none will be added.
