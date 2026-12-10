// Node runner for the Accuracy Check suite: `npm test`
import { buildRegistry } from '../src/data/registry.js';
import { runAccuracyChecks } from '../src/sim/accuracy.js';

const reg = buildRegistry();
if (reg.validation.length) { console.error('Registry validation errors:\n' + reg.validation.join('\n')); process.exitCode = 1; }
const res = runAccuracyChecks(reg);
let fail = 0;
for (const r of res) {
  if (!r.pass) fail++;
  console.log(`${r.pass ? 'PASS' : 'FAIL'}  ${r.name}\n      expected: ${r.expected}\n      simulated: ${r.got}`);
}
console.log(`\n${res.length - fail}/${res.length} accuracy checks passed`);
if (fail) process.exitCode = 1;
