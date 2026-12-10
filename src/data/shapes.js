// Shape families understood by the cell shader (src/render/glcell.js). Keep numbers in sync.
export const FAM = {
  ROUND: 0, DISC: 1, ELLIPSE: 2, ROD: 3, COCCI: 4, CURVED: 5, NEURON: 6, STAR: 7, POLY: 8, COLUMN: 9,
  SPINDLE: 10, FIBER: 11, SPERM: 12, VIRUS: 13, PHAGE: 14, KERATOCYTE: 15, GUARD: 16, PLANT: 17,
  VESSEL: 18, ROOTHAIR: 19, POLLEN: 20, AMOEBA: 21, PARAMECIUM: 22, EUGLENA: 23, HYPHAE: 24,
  ADIPO: 25, HAIRCELL: 26, PHOTO: 27, CNIDO: 28, FILAMENT: 29, EMBRYO: 30, PLATELET: 31,
};
// Nucleus shapes
export const NUC = { NONE: 0, ROUND: 1, MULTILOBE: 2, BILOBE: 3, KIDNEY: 4, OVAL: 5, MULTI: 6, NUCLEOID: 7, ECCENTRIC: 8, PERIPHERAL: 9 };
// Motion styles
export const MOT = { NONE: 0, WOBBLE: 1, FLAGELLUM: 2, CILIA: 3, BEAT: 4, CRAWL: 5, STREAM: 6 };

// Default style. Colors are linear RGB 0..1 used in the "Cinematic" pseudo-colour mode;
// physical view modes (brightfield, H&E, Gram, fluorescence…) derive colour from optics/stain instead.
export const STYLE_DEFAULT = {
  fam: FAM.ROUND, ar: 1, ext: 1.25, variant: 0,
  cyto: [0.55, 0.65, 0.8], alpha: 0.75, mem: [0.8, 0.9, 1.0], memW: 0.05,
  nuc: 0.45, nucShape: NUC.ROUND, nucOff: 0, lobes: 1, nucCol: [0.35, 0.3, 0.75], nucleolus: 1,
  gran: 0.2, granSize: 0.5, granCol: [0.9, 0.8, 0.6], chl: 0, vac: 0, wall: 0,
  procN: 0, procL: 0, procT: 0, motion: 0, mito: 0.5, er: 0.5,
};
