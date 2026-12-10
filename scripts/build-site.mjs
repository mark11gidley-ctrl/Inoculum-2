// Publishes the playable page: the single-file build is copied to index.html at the
// repository root, which is what GitHub Pages serves. dev.html stays the Vite dev entry
// and the template the bundler reads, so the two never overwrite each other.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bundle = path.join(root, 'dist', 'cell-sandbox.html');

if (!fs.existsSync(bundle)) {
  console.error('dist/cell-sandbox.html is missing — run `npm run build` first.');
  process.exit(1);
}
fs.copyFileSync(bundle, path.join(root, 'index.html'));
fs.writeFileSync(path.join(root, '.nojekyll'), ''); // serve the file as-is, no Jekyll

const kb = Math.round(fs.statSync(bundle).size / 1024);
console.log(`index.html published at the repository root (${kb} kB, self-contained)`);
