// Builds the single-file app and copies it into the Android project's assets, where the
// WebView loads it from file:///android_asset/index.html. Run this before building the APK
// (the CI workflow and `npm run android:sync` both call it).
import { copyFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// Importing build-single.mjs runs it (top-level await), producing dist/cell-sandbox.html.
await import('./build-single.mjs');

const src = path.join(root, 'dist', 'cell-sandbox.html');
const dest = path.join(root, 'android', 'app', 'src', 'main', 'assets', 'index.html');
await mkdir(path.dirname(dest), { recursive: true });
await copyFile(src, dest);
console.log('Copied dist/cell-sandbox.html → android/app/src/main/assets/index.html');
