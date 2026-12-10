// Assembles the publishable site: the single-file build becomes index.html, with the
// downloadable copy and a .nojekyll marker beside it.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bundle = path.join(root, 'dist', 'cell-sandbox.html');
const site = path.join(root, 'docs'); // GitHub Pages serves this folder straight from master

if (!fs.existsSync(bundle)) {
  console.error('dist/cell-sandbox.html is missing — run `npm run build` first.');
  process.exit(1);
}
fs.rmSync(site, { recursive: true, force: true });
fs.mkdirSync(site, { recursive: true });
fs.copyFileSync(bundle, path.join(site, 'index.html'));
fs.copyFileSync(bundle, path.join(site, 'cell-sandbox.html'));
fs.writeFileSync(path.join(site, '.nojekyll'), '');

const kb = Math.round(fs.statSync(bundle).size / 1024);
console.log(`docs/ ready — index.html (${kb} kB) plus a downloadable copy`);
