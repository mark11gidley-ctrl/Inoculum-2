PLAY

https://mark11gidley-ctrl.github.io/Inoculum-2/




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
| Cell types | 849 | grouped in the palette as You, Animals, Plants/algae/fungi and Microbes: 297 human (incl. immortal and engineered lines), 59 other mammals, 29 birds, 23 reptiles, 17 amphibians, 47 fish, 85 invertebrates, 102 plant and algal, 28 fungal, 35 protist, 84 bacterial, 12 archaeal, 31 viral |
| Chemicals | 206 | ions, buffers, nutrients, metabolites, signalling lipids, hormones, neurotransmitters, plant hormones, agrochemicals, solvents, detergents, dyes and stains, laboratory reagents, and hazardous agents described by mechanism only |
| Diseases | 92 | genetic, infectious, cancer, metabolic, immune, neurological, blood and heart, plant and fish |
| Medicines | 130 | with target, mechanism, pharmacokinetics, side effects and resistance |
| Laboratory instruments | 87 | microscopy from bright-field to confocal, light-sheet, super-resolution, TIRF, AFM, SEM, TEM and cryo-EM; electrophysiology from patch clamp to multi-electrode arrays and patch-seq; optical and magnetic tweezers, microrheometry, respirometry; qPCR, digital PCR, Sanger, nanopore, single-cell RNA-seq, spatial transcriptomics, ATAC-seq, ChIP-seq, CRISPR editing and pooled screens; mass spectrometry, MALDI imaging, NMR, HPLC; flow sorting, mass cytometry, organoids, organ-on-chip, bioprinting, bioreactors, chemostats; MIC panels, time-kill curves, biofilm, scratch, transwell, spheroid, clonogenic, comet, ELISA, western blot and metabolic flux assays; blood gas, osmometry, coagulation and elastography; plant phenotyping and pressure chambers |
| Molecular benches | 6 | central dogma, mutation tool, karyotype, Punnett square, CRISPR, GFP reporter |
| Tissues | 11 | skin, heart, nerve network, capillary, gut, alveoli, nephron, bone, leaf, root, fish gill |
| Pathway explorers | 13 | glycolysis, TCA, respiratory chain, pentose phosphate, β-oxidation, urea cycle, Calvin cycle, light reactions, insulin, GPCR, MAPK, apoptosis, action potential |
| Ecology models | 6 | predator–prey, chemostat, quorum sensing, resistance selection, nitrogen cycle, microbiome |
| Physics benches | 8 | dish mechanics, flow chamber, Brownian motion, sedimentation, membrane mechanics, diffusion limits, adhesion, low Reynolds number |
| Immunology models | 5 | infection timeline, clonal selection, affinity maturation, vaccination, tolerance |
| Whole systems | 6 | glucose–insulin, immunity, clotting, neuromuscular junction, plant water, fish osmoregulation |
| Patient cases | 14 | Doctor Mode: order tests, diagnose, prescribe, see the outcome |
| Presets | 54 | ready-made scenes |
| Challenges / quizzes / achievements | 199 / 108 / 34 | with XP and 15 skill trees |
| Accuracy checks | 180 | run from the interface or `npm test` |

### Physics

The simulation runs real fluid mechanics rather than tuned motion.

- **Viscosity and density** come from the medium and its temperature (Vogel fit for water, Kell polynomial for density; plasma 1.2 mPa·s at 37 °C).
- **Brownian motion** is Stokes–Einstein, `D = kT/6πηr`, applied per cell. A virion jitters visibly, a hepatocyte does not — the difference is computed, not scripted.
- **Drag** is Stokes, `6πηr`, so Reynolds numbers land near 10⁻⁵ and a bacterium's coasting distance is a fraction of an ångström.
- **Gravity** is off by default (a dish seen from above). Turn it up and cells settle at `2Δρgr²/9η`: red cells at about 8 mm/h — the erythrocyte sedimentation rate — and adipocytes float.
- **Flow** uses the Hagen–Poiseuille profile, with wall shear stress `2η·vmax/R` and Goldman's `32r²τ` force on adherent cells, checked against measured bond rupture forces (selectin 60 pN, integrin 90 pN).
- **Cell–cell interactions** are signal- and contact-driven, never scripted: necrotic cells (not apoptotic ones) release damage signals, bacteria shed formyl peptides, macrophages answer with CXCL8, and phagocytes climb whichever gradient is steepest. Antigen presentation and T-cell help require actual contact. Crowded cells stop dividing at the restriction point and start again when the crowd thins, while cancer cells ignore it. Bacteria count themselves with an autoinducer and switch on biofilm behaviour past 5 nM.
- **Cells and their surroundings**: fermenting cells pour lactate into the medium and acidify it, cells with mitochondria burn that lactate when sugar is short, drugs are cleared from the medium at measured intrinsic-clearance rates, β-lactamase producers destroy the drug and save the susceptible cells beside them, plasma cells coat nearby microbes with antibody, and an anchorage-dependent cell adrift with nothing to hold dies of anoikis.
- **Oxygen and glucose fields** are consumed where the cells actually sit, so a dense colony digs its own hypoxic, sugar-starved core and the cells there switch to glycolysis.
- **Contact mechanics** weights overlap resolution by stiffness, from a red cell at 26 Pa to *E. coli* at 15 MPa, and adhesive cell types pull themselves into sheets.
- **Oxygen is a diffusing field**, not a global number: cells consume 5 × 10⁻¹⁷ mol/s each and oxygen returns from the surface at `2D/L²` for the fill depth. Pack the dish and the middle goes hypoxic on its own.
- **Membrane mechanics** uses van 't Hoff pressure and a 3–4% area-strain rupture limit, so osmotic lysis happens at about 1.6× the normal volume.

Thirty-four of the accuracy checks cover this layer specifically.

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
