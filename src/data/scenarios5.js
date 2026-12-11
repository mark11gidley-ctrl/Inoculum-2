// Preset scenes — cell-connection pack. These show the junction, device and interaction
// layers doing their thing, with nothing scripted: the connections form because the cells
// are compatible and touching, and break because of what you do to them.
const p = (id, name, about, watch, setup, view = {}) => ({ id, name, about, watch, setup, view });
const grid = (w, type, nx, ny, cx, cy, sp, opts = {}) => { for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) w.spawn(type, cx + (i - (nx - 1) / 2) * sp, cy + (j - (ny - 1) / 2) * sp, opts); };
const blob = (w, type, n, cx, cy, r, opts = {}) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * r; w.spawn(type, cx + Math.cos(a) * d, cy + Math.sin(a) * d, opts); } };

export const SCENARIOS5 = [
  p('epithelial-sheet', 'An epithelium zips itself together', 'A field of keratinocytes placed loosely in the dish.',
    'Within minutes the cells build adherens junctions (orange), then desmosomes (red) and gap junctions (green), pulling into one continuous sheet. Switch on the 🔗 overlay and watch the web appear. Then flood the dish with EGTA and the whole thing falls apart — the calcium switch.',
    (w) => { w.clear(); w.env.setMedium('culture'); grid(w, 'keratinocyte', 9, 7, 1000, 1000, 13); }, { mode: 0, zoom: 1.3, graph: 'pop' }),

  p('gap-wave', 'A calcium wave crosses a syncytium', 'A sheet of astrocytes, all gap-coupled.',
    'Inject tracer dye (💛 tool) into one cell and it spreads to every coupled neighbour. Poke one cell and a calcium wave ripples out through the gap junctions at ≈15 µm/s. Add carbenoxolone and the coupling — and the wave — stop dead.',
    (w) => { w.clear(); w.env.setMedium('plasma'); grid(w, 'astrocyte', 11, 9, 1000, 1000, 10, { fixed: true }); }, { mode: 5, zoom: 1.5, graph: 'env' }),

  p('syncytium-beat', 'One heart, many cells', 'Cardiomyocytes wired by gap junctions into intercalated discs.',
    'Each cell has its own rhythm, but the gap junctions entrain them until the whole sheet beats as one. Cut a line of junctions with the ✂️ tool, or add a gap-junction blocker, and the two halves drift out of step — a conduction block.',
    (w) => { w.clear(); w.env.setMedium('plasma'); grid(w, 'cardiomyocyte', 9, 7, 1000, 1000, 80, { fixed: true }); }, { mode: 0, zoom: 0.5, graph: 'vm' }),

  p('conjugation', 'Resistance jumps between bacteria', 'A single resistant E. coli among many susceptible ones.',
    'The donor reaches out with a pilus (pink), pulls a neighbour in and copies its R-plasmid across — about 100 kb in two minutes. Watch the resistance (and the pink transfer dot) spread cell to cell, faster than any of them could mutate. Then add penicillin and see who survives.',
    (w) => { w.clear(); w.env.setMedium('culture'); const d = w.spawn('ecoli', 1000, 1000); d.resist = { betaLactam: 300 }; d.flags.plasmid = true; blob(w, 'ecoli', 80, 1000, 1000, 160); }, { mode: 0, zoom: 1.4, graph: 'pop' }),

  p('immune-synapse', 'The kiss of death', 'A cluster of virus-infected cells with killer T cells and NK cells moving through.',
    'A CD8 or NK cell that recognises an infected or MHC-low target builds an immunological synapse (cyan) and holds on while it delivers perforin. Each killer detaches and moves to the next — one cell can kill several in a row.',
    (w) => { w.clear(); w.env.setMedium('plasma'); blob(w, 'hela', 30, 1000, 1000, 160, { fixed: true }); for (const c of w.cells) { c.flags.cancer = true; c.infections = [{ agent: 'influenza', progress: 0.5, t: 0, dur: 3e4, kind: 1, dmg: 2e-5 }]; } blob(w, 'cd8', 8, 1000, 1000, 320); blob(w, 'nk', 6, 1000, 1000, 320); for (const c of w.cells) if (c.type === 'cd8') c.flags.activated = true; }, { mode: 5, zoom: 1.2, graph: 'pop' }),

  p('neuromuscular', 'Nerve wires to muscle', 'Motor neurons placed beside skeletal muscle fibres.',
    'Each neuron forms a chemical synapse (purple) onto a muscle fibre. Drop a stimulating electrode (⚡) by a neuron: it fires, the signal crosses the synapse and the muscle twitches. Flood with curare-type blocker and the synapse goes quiet though the nerve still fires.',
    (w) => { w.clear(); w.env.setMedium('plasma'); for (let i = 0; i < 6; i++) { w.spawn('motorNeuron', 700, 700 + i * 120, { fixed: true }); w.spawn('skeletalMuscle', 1000, 700 + i * 120, { fixed: true }); } }, { mode: 0, zoom: 1.1, graph: 'vm' }),

  p('bacterial-shapes', 'How microbes stay together', 'Streptococci, staphylococci and a filament former, side by side.',
    'None of this is drawn in — it is just how each one divides. Streptococci do not finish separating, so they grow in chains; staphylococci divide in several planes into clusters; the filament former builds a thread. Watch the shared-wall links (grey) build as they grow.',
    (w) => { w.clear(); w.env.setMedium('culture'); w.spawn('strep', 700, 1000); w.spawn('staph', 1000, 1000); w.spawn('bacillus', 1300, 1000); }, { mode: 7, zoom: 2, graph: 'pop' }),

  p('predator-microbes', 'Microbial hunters', 'Bdellovibrio and Myxococcus turned loose on a lawn of prey bacteria.',
    'Bdellovibrio rams into a Gram-negative cell and eats it from inside; Myxococcus swarms. Watch the prey lawn get cleared in patches — living antibiotics at work.',
    (w) => { w.clear(); w.env.setMedium('culture'); blob(w, 'ecoli', 70, 1000, 1000, 250); blob(w, 'bdellovibrio', 20, 1000, 1000, 350); blob(w, 'myxococcus', 8, 700, 700, 100); }, { mode: 0, zoom: 1.2, graph: 'pop' }),

  p('probe-lab', 'The probe bench', 'An empty dish ready for the sandbox probes.',
    'Place a heating probe (🔥) and watch cells near the tip cook; a cryo-probe (❄) and watch them freeze; an electrode (⚡) to pace the muscle; a feeder (🍬) and watch a starving colony grow towards it. Build chambers with the wall tool (🧱) first.',
    (w) => { w.clear(); w.env.setMedium('culture'); grid(w, 'fibroblast', 6, 6, 750, 1000, 20, { fixed: true }); grid(w, 'cardiomyocyte', 4, 3, 1300, 1000, 80, { fixed: true }); }, { mode: 0, zoom: 1.1, graph: 'env' }),

  p('social-amoeba', 'Cells that call each other', 'Starving Dictyostelium amoebae in a dish with no food.',
    'With the glucose gone, the amoebae release pulses of cAMP and chase each other up the gradient, streaming together — a single-celled organism becoming, briefly, many-celled. Turn on the cAMP heatmap to see the waves.',
    (w) => { w.clear(); w.env.setMedium('culture'); w.env.glucose = 0.1; blob(w, 'dictyostelium', 60, 1000, 1000, 350); }, { mode: 0, zoom: 1.1, graph: 'pop' }),
];
