// TISSUES: real architectures, laid out cell by cell. Each builder places cells in the world
// at a true-to-life arrangement; dimensions come from histology texts (Ross & Pawlina, Alberts).
// p(world, typeId, x, y, opts) places one cell.

const grid = (p, type, x0, y0, cols, rows, dx, dy, opts = {}) => {
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) p(type, x0 + i * dx + (j % 2 ? dx / 2 : 0), y0 + j * dy, opts);
};

export const TISSUES = [
  {
    id: 'skin', name: 'Skin (epidermis)', cat: 'Human',
    about: 'Stratified squamous epithelium about 0.1 mm thick: basal cells divide, their daughters are pushed up, flatten, fill with keratin and die, and the dead squames are shed about four weeks later.',
    legend: ['basal keratinocytes (dividing)', 'spinous and granular layers', 'melanocytes (1 per ~10 basal cells)', 'Langerhans cells (immune sentinels)'],
    build: (p, w) => {
      const x0 = 500, y0 = 1250;
      grid(p, 'keratinocyte', x0, y0, 18, 1, 46, 0, { fixed: true });            // stratum basale
      for (let j = 1; j < 5; j++) grid(p, 'keratinocyte', x0, y0 - j * 42, 18, 1, 46, 0, { fixed: true, scale: 1 - j * 0.08 });
      for (let i = 0; i < 2; i++) p('melanocyte', x0 + 180 + i * 420, y0 + 8, { fixed: true });
      p('dendritic', x0 + 330, y0 - 120, { fixed: true });
      p('fibroblast', x0 + 200, y0 + 120, { fixed: true }); p('fibroblast', x0 + 620, y0 + 150, { fixed: true });
    },
  },
  {
    id: 'heart', name: 'Heart patch', cat: 'Human',
    about: 'Cardiomyocytes joined end to end by intercalated discs. Gap junctions let current pass directly from cell to cell, so a patch beats as one syncytium at the rate set by its fastest pacemaker.',
    legend: ['cardiomyocytes in parallel fibres', 'pacemaker cell (sets the rate)', 'capillary endothelium between fibres'],
    build: (p, w) => {
      for (let j = 0; j < 7; j++) for (let i = 0; i < 9; i++) p('cardiomyocyte', 480 + i * 115, 700 + j * 85, { fixed: true, angle: 0 });
      p('cardiomyocyte', 420, 700, { fixed: true, flags: { pacemaker: true } });
      grid(p, 'endothelial', 500, 1320, 9, 1, 115, 0, { fixed: true });
    },
  },
  {
    id: 'nerve', name: 'Nerve network', cat: 'Human',
    about: 'Neurons wired into a small network with astrocytes and oligodendrocytes. Myelin raises conduction speed from about 1 m/s to 100 m/s by forcing the impulse to jump between nodes of Ranvier.',
    legend: ['neurons', 'astrocytes (support, K⁺ buffering)', 'oligodendrocyte (myelin)', 'microglia'],
    build: (p, w) => {
      const R = 420, cx = 1000, cy = 1000;
      for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; p('motorNeuron', cx + Math.cos(a) * R, cy + Math.sin(a) * R, { fixed: true }); }
      p('motorNeuron', cx, cy, { fixed: true });
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.4; p('astrocyte', cx + Math.cos(a) * 230, cy + Math.sin(a) * 230, { fixed: true }); }
      p('oligodendrocyte', cx + 150, cy - 150, { fixed: true });
      p('microglia', cx - 200, cy + 180, { fixed: true });
    },
  },
  {
    id: 'vessel', name: 'Blood vessel with flow', cat: 'Human',
    about: 'A capillary 8 µm across — just wide enough for a red cell to squeeze through single file. Endothelium lines the lumen; smooth muscle and pericytes control the calibre upstream.',
    legend: ['endothelial lining', 'smooth muscle wall', 'red cells, platelets and leukocytes in flow'],
    build: (p, w) => {
      const y = 1000, L = 1800;
      for (let x = 150; x < L; x += 60) { p('endothelial', x, y - 90, { fixed: true }); p('endothelial', x, y + 90, { fixed: true }); }
      for (let x = 150; x < L; x += 120) { p('smoothMuscle', x, y - 160, { fixed: true }); p('smoothMuscle', x, y + 160, { fixed: true }); }
      for (let i = 0; i < 26; i++) p('rbc', 180 + i * 62, y + (Math.random() - 0.5) * 90);
      for (let i = 0; i < 8; i++) p('platelet', 200 + i * 200, y + (Math.random() - 0.5) * 100);
      for (let i = 0; i < 3; i++) p('neutrophil', 320 + i * 520, y + (Math.random() - 0.5) * 60);
      w.flow = { y, halfWidth: 92, v: 900 }; // capillary flow ≈ 0.3–1 mm/s
    },
  },
  {
    id: 'gut', name: 'Gut lining (villus)', cat: 'Human',
    about: 'A single layer of enterocytes with a brush border of microvilli, renewed every 4–5 days from crypt stem cells. Goblet cells add mucus; Paneth cells at the crypt base make antimicrobial peptides.',
    legend: ['enterocytes with microvilli', 'goblet cells (mucus)', 'stem cells in the crypt', 'capillary beneath'],
    build: (p, w) => {
      for (let i = 0; i < 16; i++) { const x = 400 + i * 80; p('enterocyte', x, 820, { fixed: true }); if (i % 5 === 3) p('goblet', x, 820, { fixed: true }); }
      grid(p, 'stemCell', 480, 1180, 6, 1, 150, 0, { fixed: true });
      grid(p, 'endothelial', 440, 1020, 12, 1, 100, 0, { fixed: true });
    },
  },
  {
    id: 'alveoli', name: 'Alveoli', cat: 'Human',
    about: 'The blood–gas barrier is only 0.2–0.5 µm thick: type I pneumocyte, fused basement membrane, endothelium. Type II cells make surfactant, which cuts surface tension and keeps small alveoli open.',
    legend: ['type I pneumocytes (gas exchange)', 'type II pneumocytes (surfactant)', 'alveolar macrophages', 'capillary endothelium'],
    build: (p, w) => {
      for (let k = 0; k < 3; k++) {
        const cx = 600 + k * 420, cy = 1000, R = 170;
        for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; p(i % 6 === 0 ? 'alveolarII' : 'alveolarI', cx + Math.cos(a) * R, cy + Math.sin(a) * R, { fixed: true }); }
        p('macrophage', cx, cy, {});
        for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + 0.2; p('endothelial', cx + Math.cos(a) * (R + 55), cy + Math.sin(a) * (R + 55), { fixed: true }); }
      }
    },
  },
  {
    id: 'nephron', name: 'Nephron segment', cat: 'Human',
    about: 'Filtration then selective reabsorption: podocytes filter 180 L of plasma a day, and the proximal tubule reclaims about two-thirds of the filtered sodium, glucose and water before the loop concentrates the urine.',
    legend: ['podocytes (filtration slits)', 'proximal tubule cells (reabsorption)', 'loop of Henle', 'collecting duct'],
    build: (p, w) => {
      for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; p('podocyte', 560 + Math.cos(a) * 150, 700 + Math.sin(a) * 150, { fixed: true }); }
      for (let i = 0; i < 12; i++) p('tubule', 820 + i * 70, 760, { fixed: true });
      for (let i = 0; i < 8; i++) { p('tubule', 1660, 820 + i * 70, { fixed: true }); p('tubule', 1540, 820 + i * 70, { fixed: true }); }
      for (let i = 0; i < 6; i++) p('tubule', 1240 + i * 70, 1420, { fixed: true });
    },
  },
  {
    id: 'bone', name: 'Bone (osteon)', cat: 'Human',
    about: 'Concentric lamellae of mineralised matrix around a central canal. Osteocytes sit in lacunae and talk through canaliculi; osteoblasts build and osteoclasts resorb, remodelling about 10% of the skeleton a year.',
    legend: ['osteocytes in lacunae', 'osteoblasts (building)', 'osteoclast (resorbing)', 'central (Haversian) canal'],
    build: (p, w) => {
      const cx = 1000, cy = 1000;
      for (let ring = 1; ring <= 4; ring++) {
        const R = ring * 110, n = 6 + ring * 4;
        for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; p('osteocyte', cx + Math.cos(a) * R, cy + Math.sin(a) * R, { fixed: true }); }
      }
      for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; p('osteoblast', cx + Math.cos(a) * 560, cy + Math.sin(a) * 560, { fixed: true }); }
      p('osteoclast', cx + 620, cy - 120, {});
      p('endothelial', cx, cy, { fixed: true });
    },
  },
  {
    id: 'leaf', name: 'Leaf cross-section', cat: 'Plant',
    about: 'Upper epidermis, a palisade layer packed with chloroplasts for light capture, spongy mesophyll with air spaces for CO₂ diffusion, and a lower epidermis with stomata guarded by paired guard cells.',
    legend: ['epidermis (waxy cuticle)', 'palisade mesophyll', 'spongy mesophyll + air spaces', 'guard cells and stoma'],
    build: (p, w) => {
      grid(p, 'plantEpidermis', 400, 650, 14, 1, 95, 0, { fixed: true });
      grid(p, 'palisade', 400, 790, 14, 2, 95, 110, { fixed: true });
      grid(p, 'spongy', 420, 1040, 11, 2, 120, 110, { fixed: true });
      grid(p, 'plantEpidermis', 400, 1270, 14, 1, 95, 0, { fixed: true });
      for (const x of [690, 1070, 1450]) { p('guardCell', x - 28, 1270, { fixed: true }); p('guardCell', x + 28, 1270, { fixed: true }); }
      grid(p, 'xylem', 960, 1150, 2, 1, 70, 0, { fixed: true });
      p('phloem', 1100, 1150, { fixed: true });
    },
  },
  {
    id: 'root', name: 'Root tip', cat: 'Plant',
    about: 'Four zones in a few millimetres: root cap, meristem (where mitosis happens), elongation, and maturation with root hairs. A classic preparation for seeing every stage of mitosis at once.',
    legend: ['root cap (protection, gravity sensing)', 'meristem (dividing)', 'elongating cells', 'root hairs (absorption)'],
    build: (p, w) => {
      grid(p, 'rootCap', 860, 1450, 5, 2, 70, 70, { fixed: true });
      grid(p, 'meristem', 860, 1200, 5, 3, 70, 70, { fixed: true });
      grid(p, 'parenchyma', 840, 900, 5, 3, 76, 86, { fixed: true });
      for (let i = 0; i < 6; i++) { p('rootHair', 760, 640 + i * 70, { fixed: true }); p('rootHair', 1180, 640 + i * 70, { fixed: true }); }
      grid(p, 'xylem', 960, 700, 2, 4, 70, 80, { fixed: true });
    },
  },
  {
    id: 'gill', name: 'Fish gill filament', cat: 'Fish',
    about: 'Lamellae give an enormous surface for gas exchange, and blood runs opposite to the water (countercurrent), so fish can extract 80% of the oxygen in the water. Ionocytes in the same epithelium handle salt balance.',
    legend: ['lamellar epithelium', 'ionocytes (freshwater: take up ions)', 'mucus cells', 'pillar/endothelial cells'],
    build: (p, w) => {
      for (let j = 0; j < 6; j++) {
        const y = 700 + j * 110;
        for (let i = 0; i < 14; i++) p('fishMucus', 420 + i * 85, y, { fixed: true });
        p('ionocyteFW', 500 + (j % 3) * 330, y, { fixed: true });
      }
      grid(p, 'endothelial', 440, 1420, 14, 1, 85, 0, { fixed: true });
      for (let i = 0; i < 12; i++) p('fishRBC', 470 + i * 95, 1420 + (Math.random() - 0.5) * 40);
    },
  },
];
