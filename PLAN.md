# Cell Sandbox — Plan

A browser sandbox for cell biology, chemicals, disease and medicine. Everything (cells, chemicals,
diseases, medicines, tools, skills, challenges, scenarios) is a **registry entry**; generic engines
interpret the entries. Simulation for learning, not medical advice.

## Architecture

```
index.html                 app shell (panels, canvases)
src/main.js                bootstrap: registry -> world -> renderer -> UI -> loop
src/styles.css             dark/light frosted-glass theme
src/data/                  REGISTRY (pure data, no DOM)
  sources.js               reference list (Alberts, Guyton & Hall, Goodman & Gilman, Robbins, Taiz, BioNumbers ...)
  values.js                V(value, unit, range, src) helper + normal human values + ion tables + media
  cells_human.js           human cell types
  cells_other.js           fish, plant, other animals, microbes
  chemicals.js             chemical library (formula, MW, target, mechanism, D, half-life, structure)
  diseases.js              diseases (cause, mechanism, timeline, symptoms, labs, setup)
  medicines.js             medicines (target, mechanism, PK, PD, side effects, resistance)
  tools.js skills.js challenges.js quizzes.js scenarios.js cases.js
  registry.js              aggregates everything, validation, encyclopedia index
src/sim/                   pure simulation (node-testable, no DOM)
  models.js                Nernst, GHK, HH, Fick (Gaussian kernel), Boyle-van't Hoff osmosis,
                           Michaelis-Menten + T/pH curves, Monod + CTMI, PK (1-compartment), Hill,
                           LQ radiation, Bergman minimal model, Henderson-Hasselbalch buffer solver,
                           mutation/selection, cell cycle, Stokes/RCF, Beer-Lambert, D/z sterilization
  env.js                   medium + concentration grid (diffusion, decay, washout, interactions)
  world.js                 entities, spatial hash, stepping, spawning
  cellsim.js               per-cell physiology (ions, Vm, ATP, volume, cycle, health, behaviours)
  pharm.js                 target-based chemical/drug effects at cell level
  disease.js               disease setup/progression
  patient.js               patient-level PK/PD + pathogen/resistance ODEs (Doctor mode)
  immune.js systems.js     immune response, glucose loop, clotting, NMJ, plant water, fish osmoregulation
  molbio.js                codon table, transcription/translation, mutations, CRISPR, PCR, gel
  accuracy.js              ACCURACY CHECK suite (shared by node + UI)
src/render/
  glcell.js                WebGL2 instanced SDF cell renderer + view-mode shading + bloom + DOF + AO
  explorer3d.js            raymarched 3D cell explorer (orbit camera, EM mode)
  draw2d.js                canvas helpers (structures, graphs, gels)
src/ui/                    panels: palette, inspector, graphs, notebook, env, compare, doctor,
                           lab tools, molecular, tissues, builder, skills, encyclopedia, photo, settings
src/audio.js               WebAudio synthesized ambience/clicks/heartbeat/crackle
tests/run-accuracy.mjs     node runner for the accuracy suite
scripts/build-single.mjs   esbuild bundle -> dist/cell-sandbox.html
```

## Data model
- `Cell entity`: id, type, x, y (µm), vx, vy, angle, r, z (focal depth), health, alive, atp (mM),
  vm (mV), ions {nai, ki, cli}, vol (V/V0), phase/phaseT (cell cycle), infections, drug exposure,
  resistance map, flags (hbS, sickled, lysed, mutations…), stain state.
- `Env`: temperature, pH (solved from bicarbonate/phosphate buffer + strong acid/base), pCO2,
  osmolarity (computed from solutes), glucose, O2, light, medium; chemical grids (M).
- All rates in SI-ish units with sim time in seconds; speed 1×–10,000×.

## Rendering
WebGL2, one instanced draw per frame for all cells. Each cell type has a style block in a float
texture (shape family, colors, nucleus, granules, extensions). Fragment shader builds the cell from
SDFs (≈30 shape families), shades it per view mode (cinematic, brightfield, phase, darkfield, DIC,
fluorescence, H&E, Gram, EM) with rim light, translucency, chromatin noise, animated organelles
(LOD by on-screen size), defocus blur from focal plane, contact-shadow AO, bloom post-pass.

## Checklist
- [x] PLAN.md, git, Vite + esbuild tooling
- [x] Phase 1 core engine, renderer, UI shell, 44 human cell types, inspector, time 1×–10,000×
- [x] Phase 2 fish/plant/animal/microbe cells, compare mode at true scale + differences table
- [x] Phase 3 environment sliders, media, chemical library (60+), add tools, diffusion heatmap, chemical cards
- [x] Phase 4 diseases (37) with mechanism, visible changes, timeline, symptoms, labs
- [x] Phase 5 medicines (40+), PK/PD, side effects, resistance, vaccines, gene therapy, Doctor mode
- [x] Phase 6 lab tools (18)
- [x] Phase 7 molecular biology & genetics (helix, replication, transcription, splicing, translation,
      folding, codon table, mutation tool, karyotype, Punnett, CRISPR, GFP reporter, lac operon)
- [x] Phase 8 tissue builder (11), cell builder, systems (6), evolution sandbox
- [ ] Phase 9 skill trees (11), XP/unlocks, 50+ challenges, achievements, quizzes, encyclopedia, tutorial, notebook
- [x] Phase 10 live graphs, CSV/PNG export, save/load JSON, 14 scenarios, accessibility, accuracy run, README, dist bundle
