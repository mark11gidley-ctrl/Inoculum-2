// Small 2D canvas icons for palette items (silhouettes derived from each type's style).
import { FAM } from '../data/shapes.js';

const rgb = (c, a = 1) => `rgba(${(c[0] * 255) | 0},${(c[1] * 255) | 0},${(c[2] * 255) | 0},${a})`;

export function drawCellIcon(cv, type, size = 60) {
  cv.width = size; cv.height = size;
  const g = cv.getContext('2d');
  const s = type.style || {};
  const cy = s.cyto || [0.6, 0.7, 0.9], mem = s.mem || [0.8, 0.9, 1], nc = s.nucCol || [0.35, 0.3, 0.75];
  g.translate(size / 2, size / 2);
  const R = size * 0.36;
  const grad = g.createRadialGradient(-R * 0.3, -R * 0.3, R * 0.1, 0, 0, R * 1.2);
  grad.addColorStop(0, rgb(cy.map((v) => Math.min(1, v * 1.3)), 0.95)); grad.addColorStop(1, rgb(cy.map((v) => v * 0.5), 0.9));
  g.fillStyle = grad; g.strokeStyle = rgb(mem, 0.9); g.lineWidth = 1.4;
  const fam = s.fam ?? 0, ar = s.ar || 1;
  const path = () => g.beginPath();
  switch (fam) {
    case FAM.ROD: case FAM.CURVED: case FAM.FILAMENT: path(); roundRect(g, -R, -R / Math.max(ar, 2), 2 * R, (2 * R) / Math.max(ar, 2), R / Math.max(ar, 2)); break;
    case FAM.NEURON: case FAM.STAR: {
      path(); const n = Math.max(5, s.procN || 6);
      for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; g.moveTo(0, 0); g.lineTo(Math.cos(a) * R * 1.25, Math.sin(a) * R * 1.25); }
      g.lineWidth = 3; g.strokeStyle = rgb(cy, 0.9); g.stroke(); g.lineWidth = 1.4; g.strokeStyle = rgb(mem, 0.9);
      path(); g.arc(0, 0, R * 0.45, 0, Math.PI * 2); break;
    }
    case FAM.SPERM: path(); g.ellipse(-R * 0.7, 0, R * 0.32, R * 0.22, 0, 0, Math.PI * 2);
      g.fill(); g.stroke(); path(); g.moveTo(-R * 0.4, 0); for (let x = 0; x < 1; x += 0.05) g.lineTo(-R * 0.4 + x * R * 1.8, Math.sin(x * 12) * R * 0.18 * x); g.stroke(); return;
    case FAM.SPINDLE: case FAM.EUGLENA: path(); g.ellipse(0, 0, R * 1.2, R / Math.max(ar * 0.6, 1.8), 0.3, 0, Math.PI * 2); break;
    case FAM.FIBER: case FAM.COLUMN: case FAM.PHOTO: case FAM.VESSEL: path(); roundRect(g, -R * 1.1, -R * 0.4, R * 2.2, R * 0.8, 6); break;
    case FAM.PLANT: case FAM.GUARD: path(); roundRect(g, -R, -R * 0.75, 2 * R, 1.5 * R, 4); g.fill(); g.lineWidth = 3; g.strokeStyle = 'rgba(220,210,170,0.9)'; g.stroke();
      g.fillStyle = 'rgba(60,190,80,0.9)'; for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; g.beginPath(); g.ellipse(Math.cos(a) * R * 0.7, Math.sin(a) * R * 0.5, 3, 2, a, 0, 7); g.fill(); } return;
    case FAM.VIRUS: case FAM.POLLEN: path(); g.arc(0, 0, R * 0.7, 0, Math.PI * 2); g.fill(); g.stroke();
      for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; g.beginPath(); g.moveTo(Math.cos(a) * R * 0.7, Math.sin(a) * R * 0.7); g.lineTo(Math.cos(a) * R, Math.sin(a) * R); g.stroke(); } return;
    case FAM.PHAGE: path(); g.moveTo(0, -R); for (let i = 1; i <= 6; i++) { const a = -Math.PI / 2 + (i / 6) * Math.PI * 2; g.lineTo(Math.cos(a) * R * 0.45, -R * 0.5 + Math.sin(a) * R * 0.45); }
      g.fill(); g.stroke(); g.fillRect(-2, 0, 4, R * 0.8); return;
    case FAM.DISC: path(); g.arc(0, 0, R, 0, Math.PI * 2); g.fill(); g.stroke(); g.fillStyle = rgb(cy.map((v) => v * 0.7), 0.6); path(); g.arc(0, 0, R * 0.4, 0, 7); g.fill(); return;
    case FAM.ADIPO: path(); g.arc(0, 0, R, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,240,190,0.85)'; path(); g.arc(-1, 0, R * 0.82, 0, 7); g.fill(); return;
    default: path(); g.ellipse(0, 0, R, R / Math.min(ar, 1.6), 0, 0, Math.PI * 2);
  }
  g.fill(); g.stroke();
  if (s.nuc > 0 && s.nucShape !== 0) { g.fillStyle = rgb(nc, 0.95); path(); g.arc((s.nucOff || 0) * R, 0, Math.max(2.5, R * Math.min(0.8, s.nuc)), 0, Math.PI * 2); g.fill(); }
}
function roundRect(g, x, y, w, h, r) { g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

// glyph icons for non-cell items
export function drawGlyph(cv, glyph, color = '#4fd1c5', size = 60) {
  cv.width = size; cv.height = size;
  const g = cv.getContext('2d');
  const grd = g.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  // Build a translucent inner colour. A hex string takes an alpha suffix; an rgb()/other
  // colour must be wrapped so we never produce an invalid value like "rgb(1,2,3)55".
  const soft = /^#([0-9a-f]{6}|[0-9a-f]{3})$/i.test(color) ? color + '55'
    : color.startsWith('rgb(') ? color.replace('rgb(', 'rgba(').replace(')', ',0.33)')
    : color;
  grd.addColorStop(0, soft); grd.addColorStop(1, 'transparent');
  g.fillStyle = grd; g.fillRect(0, 0, size, size);
  g.font = `${size * 0.55}px "Segoe UI Emoji", "Apple Color Emoji", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(glyph, size / 2, size / 2 + 2);
}
