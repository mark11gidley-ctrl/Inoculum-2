// Builds dist/cell-sandbox.html: one self-contained file that runs by double-click, no server.
// Bundles every module with esbuild and inlines the CSS and the bundle into the page.
// dev.html is the source template (Vite's dev entry); the build writes the standalone page.
import { build } from 'esbuild';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); // handles spaces in the path
const p = (...x) => path.join(root, ...x);

const result = await build({
  entryPoints: [p('src/main.js')],
  bundle: true, minify: true, format: 'iife', target: ['chrome100', 'firefox100', 'safari15'],
  write: false, logLevel: 'info', loader: { '.css': 'text' },
});
const js = result.outputFiles[0].text;
const css = await readFile(p('src/styles.css'), 'utf8');
let html = await readFile(p('dev.html'), 'utf8');

html = html
  .replace(/<link[^>]+styles\.css[^>]*>/, `<style>\n${css}\n</style>`)
  .replace(/<script[^>]+src="[^"]*main\.js"[^>]*><\/script>/, `<script>\n${js}\n</script>`);

if (html.includes('main.js')) throw new Error('dev.html still references main.js — the inline replacement did not match');

await mkdir(p('dist'), { recursive: true });
await writeFile(p('dist/cell-sandbox.html'), html);
const kb = (Buffer.byteLength(html) / 1024).toFixed(0);
console.log(`dist/cell-sandbox.html written — ${kb} kB, opens by double-click`);
