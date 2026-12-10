// Genetics data: the standard genetic code, real gene fragments, and karyotype information.
// Sequences are the published coding sequences, trimmed to the stretch the sandbox works on.

// ---------------- the standard genetic code (NCBI translation table 1) ----------------
export const CODONS = {
  TTT: 'F', TTC: 'F', TTA: 'L', TTG: 'L', CTT: 'L', CTC: 'L', CTA: 'L', CTG: 'L',
  ATT: 'I', ATC: 'I', ATA: 'I', ATG: 'M', GTT: 'V', GTC: 'V', GTA: 'V', GTG: 'V',
  TCT: 'S', TCC: 'S', TCA: 'S', TCG: 'S', CCT: 'P', CCC: 'P', CCA: 'P', CCG: 'P',
  ACT: 'T', ACC: 'T', ACA: 'T', ACG: 'T', GCT: 'A', GCC: 'A', GCA: 'A', GCG: 'A',
  TAT: 'Y', TAC: 'Y', TAA: '*', TAG: '*', CAT: 'H', CAC: 'H', CAA: 'Q', CAG: 'Q',
  AAT: 'N', AAC: 'N', AAA: 'K', AAG: 'K', GAT: 'D', GAC: 'D', GAA: 'E', GAG: 'E',
  TGT: 'C', TGC: 'C', TGA: '*', TGG: 'W', CGT: 'R', CGC: 'R', CGA: 'R', CGG: 'R',
  AGT: 'S', AGC: 'S', AGA: 'R', AGG: 'R', GGT: 'G', GGC: 'G', GGA: 'G', GGG: 'G',
};

export const AMINO = {
  A: { name: 'Alanine', abbr: 'Ala', prop: 'hydrophobic' },
  R: { name: 'Arginine', abbr: 'Arg', prop: 'basic (+)' },
  N: { name: 'Asparagine', abbr: 'Asn', prop: 'polar' },
  D: { name: 'Aspartate', abbr: 'Asp', prop: 'acidic (−)' },
  C: { name: 'Cysteine', abbr: 'Cys', prop: 'polar, forms disulfides' },
  E: { name: 'Glutamate', abbr: 'Glu', prop: 'acidic (−)' },
  Q: { name: 'Glutamine', abbr: 'Gln', prop: 'polar' },
  G: { name: 'Glycine', abbr: 'Gly', prop: 'smallest, flexible' },
  H: { name: 'Histidine', abbr: 'His', prop: 'basic, pKa ≈ 6' },
  I: { name: 'Isoleucine', abbr: 'Ile', prop: 'hydrophobic' },
  L: { name: 'Leucine', abbr: 'Leu', prop: 'hydrophobic' },
  K: { name: 'Lysine', abbr: 'Lys', prop: 'basic (+)' },
  M: { name: 'Methionine', abbr: 'Met', prop: 'hydrophobic, start codon' },
  F: { name: 'Phenylalanine', abbr: 'Phe', prop: 'aromatic, hydrophobic' },
  P: { name: 'Proline', abbr: 'Pro', prop: 'ring, breaks helices' },
  S: { name: 'Serine', abbr: 'Ser', prop: 'polar, phosphorylated' },
  T: { name: 'Threonine', abbr: 'Thr', prop: 'polar, phosphorylated' },
  W: { name: 'Tryptophan', abbr: 'Trp', prop: 'aromatic, largest' },
  Y: { name: 'Tyrosine', abbr: 'Tyr', prop: 'aromatic, phosphorylated' },
  V: { name: 'Valine', abbr: 'Val', prop: 'hydrophobic' },
  '*': { name: 'Stop', abbr: 'Ter', prop: 'release factor binds' },
};

// ---------------- gene fragments ----------------
// HBB: human beta-globin, start of exon 1 (GenBank NM_000518). Codon 6 GAG (Glu) is the sickle site.
export const GENES = [
  {
    id: 'hbb', name: 'HBB — β-globin', chr: '11p15.4', src: 'ncbi_gene',
    about: 'One of the best-studied genes in medicine. A single base change in codon 6 causes sickle cell disease; many other changes cause β-thalassaemia.',
    promoter: 'TATAAA', // TATA box ≈ 25 bp upstream
    exons: [[0, 90]],
    dna: 'ATGGTGCACCTGACTCCTGAGGAGAAGTCTGCCGTTACTGCCCTGTGGGGCAAGGTGAACGTGGATGAAGTTGGTGGTGAGGCCCTGGGCAGG',
    protein: 'MVHLTPEEKSAVTALWGKVNVDEVGGEALGR',
    variants: [
      { id: 'hbs', name: 'HbS (sickle)', pos: 19, from: 'A', to: 'T', note: 'Codon 6 GAG→GTG, Glu6Val. The valine creates a hydrophobic patch, so deoxygenated HbS polymerises into fibres and the cell sickles.' },
      { id: 'hbc', name: 'HbC', pos: 18, from: 'G', to: 'A', note: 'Codon 6 GAG→AAG, Glu6Lys. Milder: the cells crystallise rather than sickle.' },
    ],
  },
  {
    id: 'cftr', name: 'CFTR — exon 11 around F508', chr: '7q31.2', src: 'ncbi_gene',
    about: 'The chloride channel lost in cystic fibrosis. Deleting three bases removes one phenylalanine (F508) without shifting the frame; the protein then misfolds and is destroyed in the ER.',
    promoter: 'GGGAGG',
    exons: [[0, 60]],
    dna: 'ATCATCTTTGGTGTTTCCTATGATGAATATAGATACAGAAGCGTCATCAAAGCATGCCAA',
    protein: 'IIFGVSYDEYRYRSVIKACQ',
    variants: [
      { id: 'f508del', name: 'F508del', pos: 6, del: 3, note: 'Deletes the three bases coding one phenylalanine (F508). The reading frame is kept, but the protein cannot fold and never reaches the membrane — present in about 70% of CF alleles.' },
    ],
  },
  {
    id: 'gfp', name: 'GFP — chromophore region', chr: 'Aequorea victoria', src: 'alberts',
    about: 'Green fluorescent protein from a jellyfish. Three residues (Thr-Tyr-Gly, 65–67) cyclise by themselves to form the chromophore, so the protein glows with no added cofactor — the reason it transformed cell biology.',
    promoter: 'TATAAA',
    exons: [[0, 60]],
    dna: 'ATGAGTAAAGGAGAAGAACTTTTCACTGGAGTTGTCCCAATTCTTGTTGAATTAGATGGT',
    protein: 'MSKGEELFTGVVPILVELDG',
    variants: [
      { id: 'y66h', name: 'Y66H (blue variant)', pos: 1, from: 'T', to: 'C', note: 'Changing the chromophore tyrosine to histidine shifts the emission to blue — the basis of the BFP/CFP/YFP colour family.' },
    ],
  },
  {
    id: 'lac', name: 'lac operon — promoter and operator', chr: 'E. coli chromosome', src: 'alberts',
    about: 'The first gene regulation system ever worked out (Jacob and Monod, 1961). The repressor sits on the operator until lactose (allolactose) pulls it off; cAMP-CRP then boosts transcription when glucose is scarce.',
    promoter: 'TTTACA',
    exons: [[0, 60]],
    dna: 'ATGACCATGATTACGGATTCACTGGCCGTCGTTTTACAACGTCGTGACTGGGAAAACCCT',
    protein: 'MTMITDSLAVVLQRRDWENP',
    variants: [
      { id: 'oc', name: 'Operator constitutive (Oᶜ)', pos: 30, from: 'T', to: 'G', note: 'The repressor can no longer bind, so β-galactosidase is made whether or not lactose is present — wasteful but harmless in the lab.' },
    ],
  },
];

// ---------------- karyotypes ----------------
// Chromosome lengths in megabases (GRCh38), used to draw them to scale.
export const CHR_MB = [248.9, 242.2, 198.3, 190.2, 181.5, 170.8, 159.3, 145.1, 138.4, 133.8, 135.1, 133.3,
  114.4, 107.0, 101.99, 90.3, 83.3, 80.4, 58.6, 64.4, 46.7, 50.8];
export const CHR_X = 156.0, CHR_Y = 57.2;

export const KARYOTYPES = [
  { id: 'normal46xx', name: '46,XX — typical female', extra: {}, sex: 'XX', note: 'Two copies of each autosome and two X chromosomes. One X is inactivated in every cell (the Barr body), so dosage matches 46,XY.' },
  { id: 'normal46xy', name: '46,XY — typical male', extra: {}, sex: 'XY', note: 'SRY on the Y chromosome starts testis development in week 7.' },
  { id: 'trisomy21', name: '47,XY,+21 — Down syndrome', extra: { 21: 1 }, sex: 'XY', note: 'An extra chromosome 21, almost always from non-disjunction in maternal meiosis I. Incidence rises with maternal age: ~1 in 1250 at 25, ~1 in 100 at 40.' },
  { id: 'trisomy18', name: '47,XX,+18 — Edwards syndrome', extra: { 18: 1 }, sex: 'XX', note: 'Trisomy 18. Severe; most affected pregnancies do not reach term.' },
  { id: 'turner', name: '45,X — Turner syndrome', extra: {}, sex: 'X', note: 'A single X. Short stature and ovarian insufficiency; the only viable human monosomy.' },
  { id: 'klinefelter', name: '47,XXY — Klinefelter syndrome', extra: {}, sex: 'XXY', note: 'An extra X in a male karyotype; tall stature, small testes, reduced testosterone. Common (about 1 in 600 male births) and often diagnosed late.' },
  { id: 'ph', name: '46,XY,t(9;22) — Philadelphia chromosome', extra: {}, sex: 'XY', translocation: [9, 22], note: 'A reciprocal translocation that fuses BCR to ABL1, producing a constitutively active tyrosine kinase: chronic myeloid leukaemia. Imatinib blocks exactly this protein.' },
];

// ---------------- inheritance ----------------
export const TRAITS = [
  { id: 'sickle', name: 'Sickle cell (HBB)', mode: 'autosomal recessive', alleles: ['A', 'S'],
    pheno: { AA: 'Unaffected', AS: 'Sickle cell trait — usually symptom-free, and protective against falciparum malaria', SS: 'Sickle cell disease' },
    note: 'Two carriers have a 1 in 4 chance of an affected child in each pregnancy. Carrier frequency reaches 10–25% where malaria is endemic, because carriers survive malaria better.' },
  { id: 'cf', name: 'Cystic fibrosis (CFTR)', mode: 'autosomal recessive', alleles: ['C', 'f'],
    pheno: { CC: 'Unaffected', Cf: 'Carrier — no symptoms', ff: 'Cystic fibrosis' },
    note: 'About 1 in 25 people of Northern European ancestry carry a CFTR variant, giving roughly 1 in 2500 births affected.' },
  { id: 'hemophilia', name: 'Haemophilia A (F8)', mode: 'X-linked recessive', alleles: ['X', 'x', 'Y'],
    pheno: { XX: 'Unaffected', Xx: 'Carrier', xx: 'Affected (rare)', XY: 'Unaffected male', xY: 'Affected male' },
    note: 'Sons of a carrier have a 1 in 2 chance of being affected; daughters a 1 in 2 chance of being carriers. Affected fathers pass the variant to every daughter and no son.' },
  { id: 'abo', name: 'ABO blood group', mode: 'codominant with a recessive allele', alleles: ['A', 'B', 'O'],
    pheno: { AA: 'Group A', AO: 'Group A', AB: 'Group AB', BB: 'Group B', BO: 'Group B', OO: 'Group O' },
    note: 'A and B are codominant and both dominant to O. Group O red cells carry neither antigen, which is why O negative is the universal donor for red cells.' },
];
