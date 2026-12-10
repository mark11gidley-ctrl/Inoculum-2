// LAB TOOLS — expansion pack metadata. Bench behaviour lives in src/ui/labtools2.js.
const t = (id, name, cat, glyph, o) => ({ id, name, cat, glyph, ...o });

export const TOOLS2 = [
  t('confocal', 'Confocal microscope', 'Microscopy', '🎯', {
    sub: 'Optical sectioning, z-stacks',
    desc: 'A pinhole in front of the detector rejects light from outside the focal plane, so a thick specimen can be imaged slice by slice and reconstructed in three dimensions.',
    detail: 'Axial resolution depends on pinhole size, measured in Airy units: 1 AU is the usual compromise. Closing it below 0.5 AU sharpens the section but throws away most of the photons, so noise rises steeply.',
    src: 'alberts',
  }),
  t('superres', 'Super-resolution microscope', 'Microscopy', '✨', {
    sub: 'STED, SIM and single-molecule localisation',
    desc: 'Breaks the diffraction limit by controlling which fluorophores emit: a depletion donut (STED), patterned illumination (SIM) or blinking single molecules (STORM/PALM).',
    detail: 'Abbe\'s limit of about 200 nm is not a law of optics but a limit on simultaneous emission. STED reaches 30–60 nm, SIM doubles resolution to ~110 nm, and localisation methods reach 10–20 nm at the cost of long acquisitions.',
    src: 'alberts',
  }),
  t('frap', 'FRAP photobleaching rig', 'Microscopy', '🔆', {
    sub: 'Measures molecular mobility in a membrane',
    desc: 'Bleaches a small spot with a strong laser pulse, then watches unbleached molecules diffuse back in. The recovery curve gives a diffusion coefficient and the immobile fraction.',
    detail: 'Recovery half-time relates to the diffusion coefficient by D ≈ 0.224 w²/t½ for a circular bleach of radius w. A plateau below 100% means some molecules are anchored — the classic evidence that membranes are a mosaic, not a free fluid.',
    src: 'alberts',
  }),
  t('microinjection', 'Micromanipulator & microinjector', 'Cell handling', '💉', {
    sub: 'Injects single cells, ICSI, nuclear transfer',
    desc: 'A glass needle pulled to under 1 µm, driven by a hydraulic micromanipulator, delivers picolitre volumes into a single cell under the microscope.',
    detail: 'Used for intracytoplasmic sperm injection, pronuclear injection to make transgenic mice, nuclear transfer for cloning, and injecting dyes or mRNA into oocytes. Injected volume must stay below about 10% of cell volume or the cell lyses.',
    src: 'alberts',
  }),
  t('electroporator', 'Electroporator', 'Cell handling', '⚡', {
    sub: 'Opens transient membrane pores with a field pulse',
    desc: 'A brief high-voltage pulse makes the membrane potential exceed about 1 V, which drives water into lipid defects and opens pores large enough for DNA to pass.',
    detail: 'Bacteria need roughly 12–18 kV/cm for 5 ms; mammalian cells 1–2 kV/cm. Field strength, not voltage, is what matters — which is why cuvette gap size is part of the protocol. Pores reseal in seconds to minutes.',
    src: 'sambrook',
  }),
  t('cryostore', 'Cryopreservation station', 'Cell handling', '🧊', {
    sub: 'Controlled-rate freezing, liquid nitrogen storage',
    desc: 'Freezes cells at about −1 °C per minute in 10% DMSO, then stores them below −135 °C where no biological process runs.',
    detail: 'Too slow and the cell dehydrates in the rising extracellular salt; too fast and intracellular ice forms. The −1 °C/min compromise is why the simple insulated freezing container works. Thawing, by contrast, must be fast.',
    src: 'alberts',
  }),
  t('qpcr', 'Real-time PCR (qPCR)', 'Molecular', '📈', {
    sub: 'Quantifies DNA cycle by cycle',
    desc: 'Measures fluorescence during every cycle, so the cycle at which signal crosses a threshold (Cq) reports how much template was there to start with.',
    detail: 'Each cycle doubles the product, so one Cq is a two-fold difference and about 3.32 cycles is ten-fold. A melt curve at the end confirms a single product; efficiency between 90 and 110% is required for quantification to be valid.',
    src: 'sambrook',
  }),
  t('sequencer', 'DNA sequencer', 'Molecular', '🧬', {
    sub: 'Sanger traces and short-read sequencing',
    desc: 'Reads the order of bases: Sanger sequencing by chain termination for single fragments, or massively parallel sequencing-by-synthesis for whole genomes.',
    detail: 'Sanger gives 500–900 clean bases with about 99.99% accuracy and is still the reference for confirming a variant. Short-read platforms give billions of 150-base reads, which is why coverage depth, not read length, is their key parameter.',
    src: 'sambrook',
  }),
  t('chromatography', 'HPLC / chromatography', 'Analysis', '🧪', {
    sub: 'Separates molecules by physical property',
    desc: 'Pushes a mixture through a column: molecules that interact more with the stationary phase move more slowly, so each compound leaves at its own retention time.',
    detail: 'Size exclusion separates by hydrodynamic radius (largest first), ion exchange by charge, and reverse-phase by hydrophobicity. Resolution improves with smaller particles, which is why modern columns need very high pressures.',
    src: 'alberts',
  }),
  t('massspec', 'Mass spectrometer', 'Analysis', '⚖️', {
    sub: 'Identifies proteins by mass-to-charge ratio',
    desc: 'Ionises peptides, separates them by mass-to-charge ratio and fragments them, so the sequence can be read from the mass differences between fragments.',
    detail: 'Trypsin cuts after lysine and arginine, giving peptides of a convenient size. A difference of 71.04 Da between fragment ions means alanine; 57.02 means glycine. This is how a protein is identified from a gel spot in minutes.',
    src: 'alberts',
  }),
  t('mic', 'MIC broth microdilution', 'Microbiology', '🧫', {
    sub: 'Measures the lowest inhibitory concentration',
    desc: 'A two-fold dilution series of an antibiotic in a 96-well plate, each well inoculated with a standard suspension. The lowest concentration with no visible growth is the MIC.',
    detail: 'This is the reference method behind every susceptibility report. The MIC is compared with clinical breakpoints — not with other organisms — so a "low" MIC can still be resistant if the breakpoint is lower.',
    src: 'clsi',
  }),
  t('smear', 'Blood smear & differential count', 'Microbiology', '🩸', {
    sub: 'Manual white cell differential, red cell morphology',
    desc: 'A stained film of blood examined cell by cell: the proportions of each white cell type and the shape of the red cells often give the diagnosis directly.',
    detail: 'Normal differential: neutrophils 40–75%, lymphocytes 20–45%, monocytes 2–10%, eosinophils 1–6%, basophils under 1%. Blasts, spherocytes, sickle cells and parasites are all found this way.',
    src: 'tietz',
  }),
  t('ames', 'Ames mutagenicity test', 'Microbiology', '🧾', {
    sub: 'Screens a chemical for mutagenic potential',
    desc: 'Uses Salmonella strains that cannot make histidine. A mutagen causes reverse mutations, so colonies grow on histidine-free plates — and the count scales with mutagenic potency.',
    detail: 'Rat liver S9 extract is added to mimic human metabolism, because many compounds are only mutagenic after the liver modifies them. About 90% of known human carcinogens give a positive result.',
    src: 'alberts',
  }),
  t('ecgrig', 'Microelectrode array (field potential)', 'Electrophysiology', '📟', {
    sub: 'Records beating and conduction across a sheet of cells',
    desc: 'A grid of electrodes under cultured cardiomyocytes or neurons records extracellular field potentials without impaling anything, so the same culture can be followed for weeks.',
    detail: 'The field potential duration tracks the action potential duration and is the standard preclinical test for drug-induced QT prolongation. Conduction velocity is calculated from the delay between electrodes.',
    src: 'guyton',
  }),
];
