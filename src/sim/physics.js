// PHYSICS: fluid mechanics, Brownian motion, adhesion and mechanics at cellular scale.
// Every constant is a measured value; sources are named in the comments and in data/sources.js.
// Units, unless stated: length µm, time s, force pN, pressure Pa, viscosity Pa·s (= 1000 cP).

export const KB = 1.380649e-23;        // Boltzmann constant, J/K (SI definition)
export const G_EARTH = 9.80665;        // standard gravity, m/s²
export const AVOGADRO = 6.02214076e23; // mol⁻¹

// ---------------------------------------------------------------- fluid properties

// Dynamic viscosity of water, Pa·s. Vogel–Fulcher–Tammann fit to IAPWS data:
// 1.79 mPa·s at 0 °C, 1.002 at 20 °C, 0.6913 at 37 °C, 0.2822 at 100 °C.
export function waterViscosity(tempC) {
  const T = Math.max(-10, Math.min(150, tempC)) + 273.15;
  return 0.02939e-3 * Math.exp(507.88 / (T - 149.3));
}

// Density of water, kg/m³. Kell (1975) polynomial, 0–100 °C: 999.84 at 0, 998.21 at 20, 993.33 at 37.
export function waterDensity(tempC) {
  const t = Math.max(0, Math.min(100, tempC));
  return (999.83952 + 16.945176 * t - 7.9870401e-3 * t * t - 46.170461e-6 * t ** 3
    + 105.56302e-9 * t ** 4 - 280.54253e-12 * t ** 5) / (1 + 16.879850e-3 * t);
}

// Relative viscosity of a medium compared with water at the same temperature.
// Plasma is 1.10–1.35 mPa·s at 37 °C (≈1.8× water); whole blood at 45% haematocrit is ≈3–4 mPa·s.
// Culture medium and buffered saline are within a few per cent of water. (Guyton & Hall ch. 14)
export const MEDIUM_VISCOSITY = {
  culture: 1.02, plasma: 1.75, blood: 4.5, serum: 1.6, distilled: 1.0, saline: 1.01,
  pbs: 1.01, freshwater: 1.0, seawater: 1.09, hypotonic: 1.0, hypertonic: 1.08,
  csf: 1.02, urine: 1.05, mucus: 100, agar: 1e4, glycerol: 1100,
};
export function mediumViscosity(mediumId, tempC = 37) {
  return waterViscosity(tempC) * (MEDIUM_VISCOSITY[mediumId] ?? 1.02);
}

// Density of a medium, kg/m³. Plasma 1025, seawater 1025, culture medium ≈1007. (BioNumbers 104917)
export const MEDIUM_DENSITY = {
  culture: 1007, plasma: 1025, blood: 1060, serum: 1024, distilled: 998, saline: 1005,
  pbs: 1005, freshwater: 998, seawater: 1025, hypotonic: 1000, hypertonic: 1040,
  csf: 1007, urine: 1015, mucus: 1010, agar: 1020, glycerol: 1261,
};
export function mediumDensity(mediumId, tempC = 37) {
  const rel = (MEDIUM_DENSITY[mediumId] ?? 1007) / 998.2;
  return waterDensity(tempC) * rel;
}

// Cell densities, kg/m³ (Percoll gradient measurements; BioNumbers 103482, 107154).
// Red cell 1098, lymphocyte 1070, neutrophil 1085, adipocyte 920 (floats), E. coli 1105,
// yeast 1112, generic mammalian cell 1050–1070.
export const CELL_DENSITY = {
  rbc: 1098, fishRBC: 1095, frogRBC: 1090, birdRBC: 1092,
  neutrophil: 1085, eosinophil: 1090, basophil: 1075, monocyte: 1065, macrophage: 1060,
  lymphocyte: 1070, tcell: 1070, bcell: 1070, cd4: 1070, cd8: 1070, nk: 1072, plasmaCell: 1075,
  platelet: 1058, adipocyte: 920, sperm: 1120,
  ecoli: 1105, staph: 1100, yeast: 1112, diatom: 1200, pollen: 1030,
};
export function cellDensity(typeId, kingdomName = 'animal') {
  if (CELL_DENSITY[typeId]) return CELL_DENSITY[typeId];
  if (kingdomName === 'bacteria' || kingdomName === 'archaea') return 1100;
  if (kingdomName === 'fungus') return 1110;
  if (kingdomName === 'plant') return 1040;
  if (kingdomName === 'protist') return 1050;
  if (kingdomName === 'virus') return 1300; // dry nucleocapsid; BioNumbers 110088
  return 1060;
}

// ---------------------------------------------------------------- Stokes regime

// Drag coefficient of a sphere in creeping flow, in pN·s/µm. f = 6πηr.
// η in Pa·s, r in µm → 6π·η·r·1e-6 N per (m/s) = 6π·η·r pN per (µm/s).
export function stokesDrag(radiusUm, viscosity) { return 6 * Math.PI * viscosity * radiusUm; }

// Terminal velocity under gravity, µm/s: v = 2Δρ g r² / (9η) (Stokes settling).
// A 4 µm-radius red cell in plasma gives ≈2.1 µm/s ≈ 7.6 mm/h, inside the normal erythrocyte
// sedimentation rate of 0–15 mm/h. Rouleaux formation in inflammation raises the effective
// radius and is what pushes a real ESR above 50 mm/h.
export function sedimentationVelocity(radiusUm, cellRho, fluidRho, viscosity, gMultiple = 1) {
  const r = radiusUm * 1e-6;
  const v = 2 * (cellRho - fluidRho) * G_EARTH * gMultiple * r * r / (9 * viscosity); // m/s
  return v * 1e6; // µm/s
}

// Relative centrifugal force (× g) for a rotor: RCF = 1.118e-5 · r(cm) · rpm².
export function centrifugalG(rpm, radiusCm) { return 1.118e-5 * radiusCm * rpm * rpm; }

// Diffusion coefficient of a sphere, µm²/s: D = kT/(6πηr) (Stokes–Einstein).
// A 0.5 µm-radius bead in water at 20 °C gives 0.43 µm²/s (Perrin's classic value).
export function brownianD(radiusUm, viscosity, tempC = 37) {
  const T = tempC + 273.15;
  return KB * T / (6 * Math.PI * viscosity * radiusUm * 1e-6) * 1e12;
}

// Root-mean-square displacement in one dimension over time t: √(2Dt).
export function rmsDisplacement(D, t) { return Math.sqrt(2 * D * t); }

// Scale a tabulated diffusion coefficient (measured at refC) to another temperature and viscosity.
// Stokes–Einstein: D ∝ T/η, so warming from 20 to 37 °C speeds diffusion by about 55%.
export function diffusionAtTemp(D_ref, tempC, viscosity, refC = 25, refViscosity = waterViscosity(25)) {
  return D_ref * ((tempC + 273.15) / (refC + 273.15)) * (refViscosity / viscosity);
}

// Reynolds number of a swimming cell: Re = ρ v L / η.
// E. coli (1 µm, 30 µm/s) gives Re ≈ 3e-5: viscosity dominates completely and there is no coasting.
export function reynolds(lengthUm, speedUmS, density, viscosity) {
  return density * (speedUmS * 1e-6) * (lengthUm * 1e-6) / viscosity;
}

// Coasting time and distance if propulsion stops: τ = m/(6πηr), d = v·τ.
// For E. coli this is ≈0.2 µs and ≈0.1 Å — the cell stops within a fraction of its own diameter.
export function coastingTime(radiusUm, cellRho, viscosity) {
  const r = radiusUm * 1e-6, m = (4 / 3) * Math.PI * r ** 3 * cellRho;
  return m / (6 * Math.PI * viscosity * r);
}

// Péclet number: advection versus diffusion over a length. Pe = vL/D.
export function peclet(speedUmS, lengthUm, D) { return speedUmS * lengthUm / Math.max(1e-9, D); }

// ---------------------------------------------------------------- flow and shear

// Hagen–Poiseuille velocity profile in a round tube: v(r) = vmax(1 − (r/R)²).
export function poiseuilleProfile(rUm, radiusUm) {
  const x = Math.min(1, Math.abs(rUm) / radiusUm);
  return 1 - x * x;
}

// Mean velocity is half the centre-line velocity in a tube; flow Q = π R² v̄.
export function poiseuilleFlow(radiusUm, vmaxUmS) {
  const R = radiusUm * 1e-6;
  return Math.PI * R * R * (vmaxUmS * 1e-6 / 2) * 1e9; // nL/s
}

// Wall shear stress in a tube, Pa: τ = 4ηQ/(πR³) = 2η·vmax/R.
// Capillaries run at 1–2 Pa, arteries 1–7 Pa, veins 0.1–0.6 Pa. (Guyton & Hall ch. 14)
export function wallShearStress(vmaxUmS, radiusUm, viscosity) {
  return 2 * viscosity * (vmaxUmS * 1e-6) / (radiusUm * 1e-6);
}

// Wall shear stress in a parallel-plate flow chamber, Pa: τ = 6ηQ/(w h²).
// This is the standard rolling-adhesion assay geometry (Lawrence & Springer, Cell 65:859).
export function plateShearStress(flowNlS, widthUm, heightUm, viscosity) {
  const Q = flowNlS * 1e-12, w = widthUm * 1e-6, h = heightUm * 1e-6;
  return 6 * viscosity * Q / (w * h * h);
}

// Hydrodynamic force on an adherent sphere in shear flow: F ≈ 32 r² τ (Goldman et al. 1967).
// Returns pN for r in µm and τ in Pa.
export function shearForceOnCell(radiusUm, shearPa) { return 32 * radiusUm * radiusUm * shearPa; }

// Shear rate from stress: γ̇ = τ/η (1/s). Platelets activate above ≈5000 1/s. (Ruggeri 2006)
export function shearRate(shearPa, viscosity) { return shearPa / viscosity; }

// ---------------------------------------------------------------- adhesion and mechanics

// Bell model of bond rupture: k_off = k0 · exp(F·x_beta / kT).
// Selectin bonds: k0 ≈ 1 /s, xβ ≈ 0.05 nm — they break in milliseconds under a few pN,
// which is exactly what makes leukocyte rolling possible. Integrin bonds: k0 ≈ 0.01 /s.
export function bellOffRate(k0, forcePn, xBetaNm, tempC = 37) {
  const kT = KB * (tempC + 273.15) * 1e21; // pN·nm
  return k0 * Math.exp(forcePn * xBetaNm / kT);
}

// Bond lifetime under load, s.
export function bondLifetime(k0, forcePn, xBetaNm, tempC = 37) {
  return 1 / bellOffRate(k0, forcePn, xBetaNm, tempC);
}

// Measured single-bond rupture forces, pN (AFM and optical trap).
export const BOND_FORCE = {
  selectin: 60,     // P-selectin–PSGL-1 at 100 pN/s loading (Marshall et al., Nature 423:190)
  integrin: 90,     // α5β1–fibronectin
  cadherin: 40,     // E-cadherin homodimer (Baumgartner et al., PNAS 97:4005)
  biotin: 160,      // streptavidin–biotin, the strongest non-covalent pair commonly measured
  antibody: 60,     // typical IgG–antigen
};

// Laplace law for a membrane under tension: ΔP = 2γ/r (Pa, for γ in mN/m and r in µm).
// Cortical tension is 0.03 mN/m in a resting neutrophil and 0.4 mN/m in a dividing cell.
export function laplacePressure(tensionMnM, radiusUm) {
  return 2 * (tensionMnM * 1e-3) / (radiusUm * 1e-6);
}

// Membrane area strain from a volume change, assuming a sphere.
// A lipid bilayer ruptures at 2–4% area strain (Evans & Needham, J Phys Chem 91:4219),
// which is why a red cell can only swell about 60% in volume before it haemolyses.
export function areaStrain(volumeRatio) { return Math.pow(Math.max(0.01, volumeRatio), 2 / 3) - 1; }
export function willLyse(volumeRatio, strainLimit = 0.035) { return areaStrain(volumeRatio) > strainLimit; }

// Young's modulus of cells, Pa (AFM indentation). Soft to stiff spans four orders of magnitude.
export const CELL_STIFFNESS = {
  rbc: 26, neutrophil: 156, lymphocyte: 480, fibroblast: 1500, chondrocyte: 600,
  hela: 1000, hepatocyte: 800, cardiomyocyte: 35000, skeletalMuscle: 12000,
  osteoblast: 5000, osteocyte: 4500, neuron: 300, astrocyte: 300,
  ecoli: 1.5e7, yeast: 1.1e7, palisade: 1e7, // walled cells are far stiffer
};
export function cellStiffness(typeId, kingdomName = 'animal') {
  if (CELL_STIFFNESS[typeId]) return CELL_STIFFNESS[typeId];
  if (kingdomName === 'bacteria' || kingdomName === 'archaea') return 1.5e7;
  if (kingdomName === 'fungus') return 1.1e7;
  if (kingdomName === 'plant') return 1e7;
  return 1200;
}

// Hertz model indentation force for a sphere on a flat cell, nN.
export function hertzForce(indentUm, radiusUm, youngPa, poisson = 0.5) {
  const E = youngPa, d = indentUm * 1e-6, R = radiusUm * 1e-6;
  return (4 / 3) * (E / (1 - poisson * poisson)) * Math.sqrt(R) * Math.pow(d, 1.5) * 1e9;
}

// ---------------------------------------------------------------- transport limits

// Berg–Purcell diffusion-limited capture rate by a perfect absorber: J = 4πDRc.
// Returns molecules/s for D in µm²/s, R in µm and c in mol/L.
export function bergPurcellFlux(D, radiusUm, concM) {
  const Dm = D * 1e-12, R = radiusUm * 1e-6, c = concM * 1000 * AVOGADRO; // molecules/m³
  return 4 * Math.PI * Dm * R * c;
}

// Fraction of the diffusion limit reached by N receptors of size s on a cell of radius R
// (Berg & Purcell 1977): f = Ns/(Ns + πR). Only ~1% surface coverage gives half the maximum.
export function receptorEfficiency(nReceptors, receptorRadiusUm, cellRadiusUm) {
  const Ns = nReceptors * receptorRadiusUm;
  return Ns / (Ns + Math.PI * cellRadiusUm);
}

// Krogh cylinder: how far oxygen penetrates tissue before it is all consumed.
// L = √(2 D C / M). With D = 1.7e-5 cm²/s, arterial PO₂ and resting muscle consumption
// this gives ≈200 µm for working tissue (1.5 mL O₂/100 g/min) and more at rest, which is why
// no cell in the body sits much further than 100–200 µm from a capillary.
export function kroghPenetration(po2mmHg, consumptionMlPer100gMin = 1.5, D_cm2s = 1.7e-5, alpha = 3.1e-5) {
  const C = alpha * po2mmHg;                       // mL O₂ per mL tissue
  const M = consumptionMlPer100gMin / 100 / 60;    // mL O₂ per mL tissue per s
  const Lcm = Math.sqrt(2 * D_cm2s * C / Math.max(1e-12, M));
  return Lcm * 1e4;                                // µm
}

// Time for a molecule to diffuse a distance: t = x²/(2D) in one dimension.
// Glucose crosses a 10 µm cell in ~0.1 s but would take 15 min to cross 1 mm.
export function diffusionTime(distanceUm, D) { return distanceUm * distanceUm / (2 * D); }

// Chemotactic drift: a cell can only follow a gradient it can tell apart from noise.
// A 10 µm cell needs about a 1–2% concentration difference across its own body
// (Zigmond, J Cell Biol 75:606). Returns the drift speed, µm/s.
export function chemotacticDrift(gradPerUm, concM, cellRadiusUm, maxSpeedUmS, thresholdFraction = 0.015) {
  if (concM <= 0) return 0;
  const across = Math.abs(gradPerUm) * 2 * cellRadiusUm / concM; // fractional difference
  if (across < thresholdFraction) return 0;
  return maxSpeedUmS * Math.min(1, (across - thresholdFraction) / (0.2 - thresholdFraction));
}

// ---------------------------------------------------------------- osmotic and electrical mechanics

// Water flux through a membrane: Jv = Lp · ΔΠ (µm/s per osmotic pressure).
// Hydraulic conductivity Lp: red cell 2.4e-11, with aquaporins 1e-10 m/(s·Pa) (Verkman 2000).
export function waterFlux(lpMPerSPa, deltaOsmMosm, tempC = 37) {
  const dPi = (deltaOsmMosm / 1000) * 8.314 * (tempC + 273.15) * 1000; // Pa (van 't Hoff)
  return lpMPerSPa * dPi * 1e6; // µm/s
}

// Van 't Hoff osmotic pressure, kPa. 300 mOsm/L at 37 °C gives 774 kPa — 7.6 atmospheres.
export function osmoticPressure(mosmPerL, tempC = 37) {
  return (mosmPerL / 1000) * 8.314 * (tempC + 273.15);
}

// Membrane specific capacitance is 1 µF/cm² for every cell measured; charge needed to
// move Vm by ΔV across a sphere of radius r (in units of elementary charges).
export function chargeForDeltaV(radiusUm, deltaVmV, capacitanceUFcm2 = 1) {
  const areaCm2 = 4 * Math.PI * (radiusUm * 1e-4) ** 2;
  const C = capacitanceUFcm2 * 1e-6 * areaCm2; // F
  return C * (deltaVmV * 1e-3) / 1.602176634e-19;
}

// Membrane time constant, ms: τ = Rm·Cm. A neuron with 10 kΩ·cm² and 1 µF/cm² gives 10 ms.
export function membraneTau(rmKohmCm2, capacitanceUFcm2 = 1) { return rmKohmCm2 * capacitanceUFcm2; }

// ---------------------------------------------------------------- per-cell physics state

// Build the physical properties of one cell from its type. Cached on the type by the world.
export function cellPhysicalProps(type) {
  const r = (type.size?.value ?? 10) / 2;
  const rho = cellDensity(type.id, type.kingdomName);
  return {
    radiusUm: r,
    density: rho,
    stiffnessPa: cellStiffness(type.id, type.kingdomName),
    volumeFl: (4 / 3) * Math.PI * r ** 3,                    // µm³ = fL
    massPg: (4 / 3) * Math.PI * (r * 1e-6) ** 3 * rho * 1e15, // pg
    surfaceUm2: 4 * Math.PI * r * r,
    cortexTensionMnM: type.kingdomName === 'animal' ? (type.behaviors?.includes('crawl') ? 0.035 : 0.15) : 0,
    adhesion: adhesionStrength(type),
  };
}

// How strongly a cell sticks: 0 free-floating, 1 locked into a sheet.
// Epithelia hold each other with E-cadherin; blood cells deliberately do not stick.
export function adhesionStrength(type) {
  const B = type.behaviors || [];
  if (B.includes('float') || type.group === 'microbe') return 0.05;
  if (B.includes('crawl') || B.includes('phagocyte')) return 0.2;
  if (type.tissueRole === 'epithelial' || B.includes('barrier')) return 0.95;
  if (B.includes('adherent')) return 0.7;
  if (type.kingdomName === 'plant') return 1;
  return 0.4;
}

// ---------------------------------------------------------------- oxygen bookkeeping

// Solubility of oxygen in plasma at 37 °C: 1.19 µM per mmHg (0.003 mL O₂/dL/mmHg).
// (Guyton & Hall ch. 41)
export const O2_SOLUBILITY_M_PER_MMHG = 1.19e-6;

// Oxygen consumption of one cell, mol/s. A resting mammalian cell uses 2–10 × 10⁻¹⁷ mol/s
// (BioNumbers 111474); cardiomyocytes and hepatocytes sit at the top of that range.
export const O2_PER_CELL_MOL_S = 5e-17;

// Convert one cell's consumption into a fall in PO₂ for a grid square of medium.
// A 42 µm square of a dish filled 2 mm deep holds about 28 fmol of dissolved O₂ at 137 mmHg,
// so a single respiring cell drops it by roughly 0.25 mmHg/s.
export function o2DropPerCell(squareUm, depthUm, molPerSecond = O2_PER_CELL_MOL_S) {
  const litres = (squareUm * 1e-4) * (squareUm * 1e-4) * (depthUm * 1e-4) * 1e-3; // cm³ → L
  const molPerMmHg = O2_SOLUBILITY_M_PER_MMHG * litres;
  return molPerSecond / molPerMmHg;
}

// How fast a static layer of medium re-equilibrates with the air above it: k ≈ 2D/L².
// A 100 µm film does this in seconds, a 2 mm dish takes about a quarter of an hour, which is
// why monolayers stay oxygenated and thick cultures and spheroids do not.
export function o2SurfaceExchange(depthUm, D = 2000) { return 2 * D / (depthUm * depthUm); }

// ---------------------------------------------------------------- glucose field
// A mammalian cell in culture consumes roughly 2e-16 mol of glucose per second
// (BioNumbers BNID 111474: 100–400 fmol/cell/h for HeLa and CHO lines). Bacteria take
// much less per cell but divide far faster; the per-type multiplier handles that.
export const GLUCOSE_PER_CELL_MOL_S = 2e-16;
// Free-solution diffusion coefficient of glucose in water at 25 °C, 600 µm²/s
// (Phillips, Physical Biology of the Cell, table of small-molecule diffusion constants).
export const GLUCOSE_D_UM2_S = 600;

// Fall in local glucose (mM per second) caused by one cell sitting in a grid square of
// side squareUm in a dish filled to depthUm. Volume in litres = area × depth × 1e-15.
export function glucoseDropPerCell(squareUm, depthUm = 2000, molPerS = GLUCOSE_PER_CELL_MOL_S) {
  const litres = squareUm * squareUm * depthUm * 1e-15;
  return (molPerS / litres) * 1000; // mol/L/s → mM/s
}
// Rate (1/s) at which a square re-equilibrates with the bulk medium above it: k = 2D/L².
export function glucoseSurfaceExchange(depthUm, D = GLUCOSE_D_UM2_S) {
  return (2 * D) / (depthUm * depthUm);
}
