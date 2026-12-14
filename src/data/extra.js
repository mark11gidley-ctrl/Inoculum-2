// Aggregates the optional registry modules (filled phase by phase).
// This file is the merge point of two development lines: master's large cell/chemical/
// medicine/disease library and the junction/reproduction branch. Where both lines added an
// entry with the same id, byId() keeps the first (master's) and drops the duplicate.
const byId = (arr) => { const m = new Map(); for (const x of arr) if (x && x.id != null && !m.has(x.id)) m.set(x.id, x); return [...m.values()]; };

// ---- cells (master's modules) ----
export { OTHER_CELLS } from './cells_other.js';
export { MORE_CELLS } from './cells_more.js';
export { MORE_CELLS2 } from './cells_more2.js';
export { VERTEBRATE_CELLS } from './cells_vertebrates.js';
export { MORE_CELLS3 } from './cells_more3.js';
export { HUMAN_CELLS2 } from './cells_human2.js';
export { MAMMAL_BIRD_CELLS } from './cells_mammals2.js';
export { HERP_FISH_CELLS } from './cells_herps.js';
export { INVERT_CELLS } from './cells_inverts.js';
export { PLANT_CELLS2 } from './cells_plants2.js';
export { FUNGUS_PROTIST_CELLS } from './cells_fungi.js';
export { MICROBE_CELLS2 } from './cells_microbes2.js';
export { EXTRA_CELLS2 } from './cells_extra2.js';
export { EXTRA_CELLS3 } from './cells_extra3.js';
// ---- cells (junction/reproduction branch) ----
export { MORE_CELLS4 } from './cells_more4.js';
export { MORE_CELLS5 } from './cells_more5.js';
export { MORE_CELLS6 } from './cells_more6.js';
export { MORE_CELLS7 } from './cells_more7.js';
export { MORE_CELLS8 } from './cells_more8.js';
export { MORE_CELLS9 } from './cells_more9.js';

import { CHEMICALS as CHEM1 } from './chemicals.js';
import { CHEMICALS2 } from './chemicals2.js';
import { CHEMICALS3 } from './chemicals3.js';
import { CHEMICALS4 } from './chemicals4.js';
import { CHEMICALS5 } from './chemicals5.js';
import { CHEMICALS6 } from './chemicals6.js';
import { CHEMICALS7 } from './chemicals7.js';
import { CHEMICALS8 } from './chemicals8.js';
export const CHEMICALS = byId([...CHEM1, ...CHEMICALS2, ...CHEMICALS3, ...CHEMICALS4, ...CHEMICALS5, ...CHEMICALS6, ...CHEMICALS7, ...CHEMICALS8]);

import { MEDICINES as MED1 } from './medicines.js';
import { MEDICINES2 } from './medicines2.js';
import { MEDICINES3 } from './medicines3.js';
import { MEDICINES4 } from './medicines4.js';
import { MEDICINES5 } from './medicines5.js';
import { MEDICINES6 } from './medicines6.js';
import { MEDICINES7 } from './medicines7.js';
import { MEDICINES8 } from './medicines8.js';
export const MEDICINES = byId([...MED1, ...MEDICINES2, ...MEDICINES3, ...MEDICINES4, ...MEDICINES5, ...MEDICINES6, ...MEDICINES7, ...MEDICINES8]);

import { DISEASES as DIS1 } from './diseases.js';
import { DISEASES3 } from './diseases3.js';
import { DISEASES4 } from './diseases4.js';
import { DISEASES5 } from './diseases5.js';
import { DISEASES6 } from './diseases6.js';
import { DISEASES7 } from './diseases7.js';
import { DISEASES8 } from './diseases8.js';
import { DISEASES9 } from './diseases9.js';
export const DISEASES = byId([...DIS1, ...DISEASES3, ...DISEASES4, ...DISEASES5, ...DISEASES6, ...DISEASES7, ...DISEASES8, ...DISEASES9]);

import { TOOLS as T1 } from './tools.js';
import { TOOLS2 } from './tools2.js';
import { TOOLS3 } from './tools3.js';
export const TOOLS = [...T1, ...TOOLS2, ...TOOLS3];
export { SKILLS } from './skills.js';
export { CHALLENGES, QUIZZES } from './challenges.js';
import { SCENARIOS as SC1 } from './scenarios.js';
import { SCENARIOS2 } from './scenarios2.js';
import { SCENARIOS3 } from './scenarios3.js';
import { SCENARIOS4 } from './scenarios4.js';
import { SCENARIOS5 } from './scenarios5.js';
import { SCENARIOS6 } from './scenarios6.js';
import { SCENARIOS7 } from './scenarios7.js';
import { SCENARIOS8 } from './scenarios8.js';
export const SCENARIOS = [...SC1, ...SCENARIOS2, ...SCENARIOS3, ...SCENARIOS4, ...SCENARIOS5, ...SCENARIOS6, ...SCENARIOS7, ...SCENARIOS8];
import { CASES as CA1 } from './cases.js';
import { CASES2 } from './cases2.js';
import { CASES3 } from './cases3.js';
import { CASES4 } from './cases4.js';
import { CASES5 } from './cases5.js';
export const CASES = [...CA1, ...CASES2, ...CASES3, ...CASES4, ...CASES5];
