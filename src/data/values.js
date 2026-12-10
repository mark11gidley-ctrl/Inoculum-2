// Value helper: every number shown to the user carries unit, typical range and source.
export function V(value, unit, range, src, note) {
  return { value, unit, range: range || null, src: src || 'sim', note: note || '' };
}

export const MGDL_PER_MM_GLUCOSE = 18.016; // glucose MW 180.16 g/mol
export const R = 8.314; // J/(mol·K)
export const F = 96485; // C/mol

// Normal adult human values (Guyton & Hall; Tietz reference intervals)
export const NORMAL = {
  bloodPH: V(7.4, '', [7.35, 7.45], 'guyton'),
  glucoseFasting: V(90, 'mg/dL', [70, 100], 'tietz', 'fasting plasma glucose'),
  rbc: V(5.0e6, '/µL', [4.0e6, 6.0e6], 'tietz', 'women ≈4.2–5.4, men ≈4.7–6.1 million/µL'),
  wbc: V(7000, '/µL', [4000, 11000], 'tietz'),
  platelets: V(250000, '/µL', [150000, 450000], 'tietz'),
  hemoglobin: V(14.5, 'g/dL', [12, 17.5], 'tietz', 'women 12–15.5, men 13.5–17.5'),
  hematocrit: V(42, '%', [36, 50], 'tietz'),
  mcv: V(90, 'fL', [80, 100], 'tietz'),
  rbcLifespan: V(120, 'days', [100, 120], 'guyton'),
  plateletLifespan: V(8, 'days', [7, 10], 'guyton'),
  neutrophilLifespan: V(1, 'day in blood', [0.25, 5], 'janeway', 'hours in blood, days in tissue'),
  bodyTemp: V(37, '°C', [36.1, 37.2], 'guyton'),
  plasmaOsm: V(290, 'mOsm/kg', [275, 295], 'guyton'),
  sodium: V(140, 'mM', [135, 145], 'tietz'),
  potassium: V(4.2, 'mM', [3.5, 5.0], 'tietz'),
  chloride: V(104, 'mM', [98, 107], 'tietz'),
  bicarbonate: V(24, 'mM', [22, 28], 'guyton'),
  calciumTotal: V(2.4, 'mM', [2.2, 2.6], 'tietz', '≈9–10.5 mg/dL'),
  calciumIonized: V(1.2, 'mM', [1.1, 1.3], 'tietz'),
  pCO2: V(40, 'mmHg', [35, 45], 'guyton'),
  pO2: V(95, 'mmHg', [80, 100], 'guyton', 'arterial'),
  hba1c: V(5.2, '%', [4.0, 5.6], 'tietz', '≥6.5% diagnostic of diabetes'),
  ferritin: V(100, 'ng/mL', [20, 300], 'tietz', 'women ≈15–150'),
  troponinI: V(0.01, 'ng/mL', [0, 0.04], 'tietz', 'assay-dependent; high-sensitivity assays use ng/L'),
  cd4: V(1000, '/µL', [500, 1500], 'cdc'),
  restingVm: V(-70, 'mV', [-80, -60], 'kandel', 'typical neuron'),
};

// Typical mammalian ion concentrations (Alberts Table 11-1)
export const ION_MAMMAL = {
  in: { na: V(12, 'mM', [5, 15], 'alberts'), k: V(140, 'mM', [140, 140], 'alberts'), cl: V(10, 'mM', [5, 15], 'alberts'), ca: V(1e-4, 'mM', [1e-4, 1e-4], 'alberts') },
  out: { na: V(145, 'mM', [145, 145], 'alberts'), k: V(5, 'mM', [5, 5], 'alberts'), cl: V(110, 'mM', [110, 110], 'alberts'), ca: V(1.5, 'mM', [1, 2], 'alberts') },
};

// Media. Ion concentrations in mM; osm in mOsm/L; hco3 mM; pi = total phosphate mM; pco2 in mmHg default.
export const MEDIA = {
  plasma: {
    name: 'Blood plasma', na: 142, k: 4.2, cl: 104, ca: 1.2, hco3: 24, pi: 1.0, glucose: 5.0, osm: 290, pco2: 40, temp: 37, o2: 95,
    note: 'Human plasma (Guyton & Hall). pH set by HCO₃⁻/CO₂ buffer.', src: 'guyton',
  },
  culture: {
    name: 'Culture medium (RPMI-1640 + 10% FBS)', na: 138, k: 5.4, cl: 108, ca: 0.42, hco3: 23.8, pi: 5.6, glucose: 11.1, osm: 290, pco2: 38, temp: 37, o2: 140,
    note: 'RPMI-1640 formulation (2.0 g/L NaHCO₃, 2.0 g/L glucose) in a 5% CO₂ incubator.', src: 'sambrook',
  },
  freshwater: {
    name: 'Fresh water (lake/river)', na: 0.5, k: 0.05, cl: 0.5, ca: 0.6, hco3: 1.0, pi: 0.001, glucose: 0, osm: 3, pco2: 0.4, temp: 20, o2: 155,
    note: 'Soft fresh water: total ions ≈1–5 mOsm/L (Evans 2005). Weak bicarbonate buffer.', src: 'evans',
  },
  seawater: {
    name: 'Sea water (35‰)', na: 469, k: 10.2, cl: 546, ca: 10.3, hco3: 2.1, pi: 0.002, glucose: 0, osm: 1050, pco2: 0.4, temp: 15, o2: 155,
    note: 'Standard seawater, salinity 35 (Mg²⁺ 53 mM, SO₄²⁻ 28 mM included in osmolarity).', src: 'evans',
  },
  distilled: {
    name: 'Distilled water', na: 0, k: 0, cl: 0, ca: 0, hco3: 0, pi: 0, glucose: 0, osm: 0, pco2: 0.4, temp: 22, o2: 155,
    note: 'No solutes, no buffer. Air-equilibrated distilled water is ≈ pH 5.6 (dissolved CO₂); shown as pH 7 if CO₂ is removed.', src: 'pubchem',
  },
};

export function mgdlToMM(mgdl) { return mgdl / MGDL_PER_MM_GLUCOSE; }
export function mmToMgdl(mm) { return mm * MGDL_PER_MM_GLUCOSE; }
