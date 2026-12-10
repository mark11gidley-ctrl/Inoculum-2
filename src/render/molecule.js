// Minimal SMILES parser + 2D layout + skeletal-formula drawing for chemical cards.
// Supports the organic subset, bracket atoms, charges, aromatic atoms, branches, ring closures and '.'.
// Stereo marks (@, /, \) are parsed and ignored (2D sketch only).
const ORGANIC = ['Cl', 'Br', 'B', 'C', 'N', 'O', 'P', 'S', 'F', 'I'];
const VALENCE = { B: 3, C: 4, N: 3, O: 2, P: 3, S: 2, F: 1, Cl: 1, Br: 1, I: 1 };
const CPK = { C: '#cfd8e3', N: '#6b8cff', O: '#ff5c5c', S: '#f6d55c', P: '#ff9f43', F: '#7bed9f', Cl: '#2ed573', Br: '#c0392b', I: '#a55eea', Na: '#a29bfe', K: '#a29bfe', Ca: '#7f8fa6', H: '#ffffff' };

export function parseSMILES(s) {
  const atoms = [], bonds = [];
  let prev = -1, bondOrder = 1, i = 0;
  const stack = [], rings = {};
  const addAtom = (a) => { atoms.push(a); const id = atoms.length - 1; if (prev >= 0) bonds.push({ a: prev, b: id, o: bondOrder }); prev = id; bondOrder = 1; return id; };
  while (i < s.length) {
    const ch = s[i];
    if (ch === '(') { stack.push(prev); i++; continue; }
    if (ch === ')') { prev = stack.pop(); i++; continue; }
    if (ch === '.') { prev = -1; i++; continue; }
    if (ch === '-') { bondOrder = 1; i++; continue; }
    if (ch === '=') { bondOrder = 2; i++; continue; }
    if (ch === '#') { bondOrder = 3; i++; continue; }
    if (ch === ':' || ch === '/' || ch === '\\') { i++; continue; }
    if (ch === '[') {
      const j = s.indexOf(']', i); const body = s.slice(i + 1, j); i = j + 1;
      const m = body.match(/^(\d*)([A-Z][a-z]?|[a-z]{1,2})(@*)(H\d?)?([+-]+\d*)?/);
      if (!m) continue;
      let el = m[2]; const arom = el === el.toLowerCase(); if (arom) el = el[0].toUpperCase() + el.slice(1);
      const hc = m[4] ? (m[4].length > 1 ? +m[4].slice(1) : 1) : 0;
      let charge = 0; if (m[5]) { const sign = m[5][0] === '+' ? 1 : -1; const rest = m[5].slice(1); charge = sign * (rest === '' ? 1 : /\d/.test(rest) ? +rest.replace(/[+-]/g, '') : m[5].length); }
      addAtom({ el, arom, h: hc, charge, bracket: true });
      continue;
    }
    if (/\d|%/.test(ch)) {
      let num; if (ch === '%') { num = s.slice(i + 1, i + 3); i += 3; } else { num = ch; i++; }
      if (rings[num]) { const r = rings[num]; bonds.push({ a: r.atom, b: prev, o: r.o > 1 ? r.o : bondOrder }); delete rings[num]; bondOrder = 1; }
      else { rings[num] = { atom: prev, o: bondOrder }; bondOrder = 1; }
      continue;
    }
    let matched = false;
    for (const el of ORGANIC) if (s.startsWith(el, i)) { addAtom({ el, arom: false, charge: 0, h: -1 }); i += el.length; matched = true; break; }
    if (matched) continue;
    if ('bcnops'.includes(ch)) { addAtom({ el: ch.toUpperCase(), arom: true, charge: 0, h: -1 }); i++; continue; }
    i++; // skip unknown
  }
  // aromatic bonds between aromatic atoms are drawn as alternating; mark them
  for (const b of bonds) if (atoms[b.a].arom && atoms[b.b].arom && b.o === 1) b.arom = true;
  // implicit hydrogens (organic subset only)
  const deg = atoms.map(() => 0);
  for (const b of bonds) { deg[b.a] += b.o; deg[b.b] += b.o; }
  atoms.forEach((a, k) => { if (a.h < 0) { const v = VALENCE[a.el] ?? 0; a.h = Math.max(0, v - deg[k] - (a.arom ? 1 : 0)); } });
  return { atoms, bonds };
}

function findRings(n, bonds) {
  const adj = Array.from({ length: n }, () => []);
  bonds.forEach((b) => { adj[b.a].push(b.b); adj[b.b].push(b.a); });
  const rings = [];
  for (const b of bonds) { // shortest path between ends not using this bond → ring
    const prev = new Array(n).fill(-1); prev[b.a] = b.a; const q = [b.a];
    while (q.length) { const u = q.shift(); if (u === b.b) break; for (const v of adj[u]) { if (prev[v] >= 0 || (u === b.a && v === b.b)) continue; prev[v] = u; q.push(v); } }
    if (prev[b.b] < 0) continue;
    const path = [b.b]; let u = b.b; while (u !== b.a) { u = prev[u]; path.push(u); }
    if (path.length <= 8) { const key = [...path].sort((x, y) => x - y).join(','); if (!rings.some((r) => r.key === key)) rings.push({ key, atoms: path }); }
  }
  return { adj, rings };
}

export function layoutMolecule(mol) {
  const n = mol.atoms.length;
  const { adj, rings } = findRings(n, mol.bonds);
  // Seed: lay rings out as regular polygons, chains as 120° zig-zags, then relax.
  const P = Array.from({ length: n }, () => null);
  const ringOf = Array.from({ length: n }, () => []);
  rings.forEach((r, i) => r.atoms.forEach((a) => ringOf[a].push(i)));
  const placedRing = new Set();
  const placeRing = (ri, anchor) => {
    const r = rings[ri], m = r.atoms.length, R = 0.5 / Math.sin(Math.PI / m);
    // order the ring cyclically
    const ord = [r.atoms[0]]; const inR = new Set(r.atoms);
    while (ord.length < m) { const last = ord[ord.length - 1]; const nxt = adj[last].find((v) => inR.has(v) && !ord.includes(v)); if (nxt === undefined) break; ord.push(nxt); }
    let cx = 0, cy = 0, a0 = 0;
    const known = ord.filter((a) => P[a]);
    if (known.length >= 1) {
      const k = known[0], idx = ord.indexOf(k);
      const dir = anchor && P[anchor] ? Math.atan2(P[k].y - P[anchor].y, P[k].x - P[anchor].x) : 0;
      cx = P[k].x + Math.cos(dir) * R; cy = P[k].y + Math.sin(dir) * R;
      a0 = Math.atan2(P[k].y - cy, P[k].x - cx) - (idx * 2 * Math.PI) / m;
    }
    ord.forEach((a, i) => { if (!P[a]) P[a] = { x: cx + R * Math.cos(a0 + (i * 2 * Math.PI) / m), y: cy + R * Math.sin(a0 + (i * 2 * Math.PI) / m) }; });
    placedRing.add(ri);
  };
  let start = 0;
  while (true) {
    const seed = P.findIndex((p, k) => !p && (k === start || true));
    if (seed < 0) break;
    P[seed] = P[seed] || { x: start * 3, y: 0 };
    if (ringOf[seed].length) placeRing(ringOf[seed][0], null);
    const q = [seed], ang = { [seed]: Math.PI / 6 }, sign = { [seed]: 1 };
    while (q.length) {
      const u = q.shift();
      let k = 0;
      for (const v of adj[u]) {
        if (P[v]) { if (!(v in ang)) { ang[v] = Math.atan2(P[v].y - P[u].y, P[v].x - P[u].x); q.push(v); } continue; }
        const shared = ringOf[v].find((ri) => !placedRing.has(ri) && rings[ri].atoms.includes(u));
        if (shared !== undefined) { placeRing(shared, u); if (P[v]) { ang[v] = Math.atan2(P[v].y - P[u].y, P[v].x - P[u].x); q.push(v); continue; } }
        let a;
        const ri0 = ringOf[u].find((i) => rings[i].atoms.every((q) => P[q]));
        if (ri0 !== undefined) { // substituent on a ring atom points away from the ring centre
          const r = rings[ri0];
          const cx = r.atoms.reduce((s, q) => s + P[q].x, 0) / r.atoms.length, cy = r.atoms.reduce((s, q) => s + P[q].y, 0) / r.atoms.length;
          const out = Math.atan2(P[u].y - cy, P[u].x - cx);
          a = out + (k === 0 ? 0 : (k % 2 === 0 ? 1 : -1) * Math.PI / 3);
        } else { // chain: zig-zag, alternating the turn each step so it does not spiral
          const base = (ang[u] ?? 0) + Math.PI;
          const s = k === 0 ? -(sign[u] ?? 1) : (k % 2 === 0 ? 1 : -1);
          a = base + s * (Math.PI / 3) * (1 + Math.floor(k / 2) * 0.4);
          sign[v] = k === 0 ? s : -s;
        }
        P[v] = { x: P[u].x + Math.cos(a), y: P[u].y + Math.sin(a) };
        ang[v] = a; q.push(v); k++;
      }
    }
    start += 1;
    if (!P.some((p) => !p)) break;
  }
  for (let k = 0; k < n; k++) if (!P[k]) P[k] = { x: k * 1.5, y: 0 };
  const pairs = [];
  mol.bonds.forEach((b) => pairs.push([b.a, b.b, 1]));
  for (let v = 0; v < n; v++) { const nb = adj[v]; for (let i = 0; i < nb.length; i++) for (let j = i + 1; j < nb.length; j++) pairs.push([nb[i], nb[j], nb.length === 2 && mol.bonds.some((b) => (b.a === v || b.b === v) && b.o === 3) ? 2 : 1.732]); }
  for (const r of rings) { const m = r.atoms.length, R = 0.5 / Math.sin(Math.PI / m); for (let i = 0; i < m; i++) for (let j = i + 2; j < m; j++) { if (i === 0 && j === m - 1) continue; const k = Math.min(j - i, m - (j - i)); pairs.push([r.atoms[i], r.atoms[j], 2 * R * Math.sin((k * Math.PI) / m)]); } }
  const seed = P.map((p) => ({ ...p }));
  const relax = (Q, iters, rep) => {
    for (let it = 0; it < iters; it++) {
      const step = 0.12 * (1 - it / (iters + 100));
      for (const [a, b, L] of pairs) {
        const dx = Q[b].x - Q[a].x, dy = Q[b].y - Q[a].y, d = Math.hypot(dx, dy) || 1e-3, f = ((d - L) / d) * 0.5 * step * 4;
        Q[a].x += dx * f; Q[a].y += dy * f; Q[b].x -= dx * f; Q[b].y -= dy * f;
      }
      for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) {
        const dx = Q[b].x - Q[a].x, dy = Q[b].y - Q[a].y, d2 = dx * dx + dy * dy + 1e-3;
        if (d2 < 4) { const f = (step * rep) / d2; Q[a].x -= dx * f; Q[a].y -= dy * f; Q[b].x += dx * f; Q[b].y += dy * f; }
      }
    }
    return Q;
  };
  // keep whichever layout has fewer crossing bonds (the seeding is usually already clean)
  const best = [seed, relax(P.map((p) => ({ ...p })), 150, 0.05), relax(P.map((p) => ({ ...p })), 300, 0.1), relax(P.map((p) => ({ ...p })), 600, 0.5), relax(P, 900, 0.25)]
    .map((Q) => ({ Q, x: crossings(mol, Q) }))
    .sort((a, b) => a.x - b.x)[0].Q;
  return { P: best, rings };
}

export function drawMolecule(cv, smiles, { fg = '#dfe8f3', bg = null } = {}) {
  const g = cv.getContext('2d'), W = cv.width, H = cv.height;
  g.clearRect(0, 0, W, H); if (bg) { g.fillStyle = bg; g.fillRect(0, 0, W, H); }
  if (!smiles) return false;
  const mol = parseSMILES(smiles);
  if (!mol.atoms.length) return false;
  const { P, rings } = layoutMolecule(mol);
  const xs = P.map((p) => p.x), ys = P.map((p) => p.y);
  const minx = Math.min(...xs), maxx = Math.max(...xs), miny = Math.min(...ys), maxy = Math.max(...ys);
  const sc = Math.min((W - 40) / Math.max(1, maxx - minx), (H - 40) / Math.max(1, maxy - miny), 34);
  const ox = W / 2 - ((minx + maxx) / 2) * sc, oy = H / 2 - ((miny + maxy) / 2) * sc;
  const X = (k) => P[k].x * sc + ox, Y = (k) => P[k].y * sc + oy;
  const labelled = mol.atoms.map((a) => a.el !== 'C' || a.charge !== 0 || mol.bonds.every((b) => b.a !== mol.atoms.indexOf(a) && b.b !== mol.atoms.indexOf(a)));
  const shrink = (k, x, y, ox2, oy2) => (labelled[k] ? [x + (ox2 - x) * 0.28, y + (oy2 - y) * 0.28] : [x, y]);
  g.lineWidth = Math.max(1.2, sc * 0.06); g.lineCap = 'round'; g.strokeStyle = fg;
  for (const b of mol.bonds) {
    let [x1, y1] = shrink(b.a, X(b.a), Y(b.a), X(b.b), Y(b.b)); let [x2, y2] = shrink(b.b, X(b.b), Y(b.b), X(b.a), Y(b.a));
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, off = sc * 0.14;
    const line = (a, b2, c, d) => { g.beginPath(); g.moveTo(a, b2); g.lineTo(c, d); g.stroke(); };
    line(x1, y1, x2, y2);
    if (b.o === 2 || b.o === 3) line(x1 + nx * off, y1 + ny * off, x2 + nx * off, y2 + ny * off);
    if (b.o === 3) line(x1 - nx * off, y1 - ny * off, x2 - nx * off, y2 - ny * off);
  }
  // aromatic rings: inner circle
  for (const r of rings) {
    if (!r.atoms.every((k) => mol.atoms[k].arom)) continue;
    const cx = r.atoms.reduce((s, k) => s + X(k), 0) / r.atoms.length, cy = r.atoms.reduce((s, k) => s + Y(k), 0) / r.atoms.length;
    g.beginPath(); g.arc(cx, cy, sc * 0.5 * 0.55 / Math.sin(Math.PI / r.atoms.length), 0, 7); g.stroke();
  }
  g.font = `600 ${Math.max(10, Math.round(sc * 0.45))}px system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle';
  mol.atoms.forEach((a, k) => {
    if (!labelled[k]) return;
    let t = a.el + (a.h > 0 ? 'H' + (a.h > 1 ? a.h : '') : '');
    if (a.charge) t += (Math.abs(a.charge) > 1 ? Math.abs(a.charge) : '') + (a.charge > 0 ? '+' : '−');
    g.fillStyle = CPK[a.el] || fg; g.fillText(t, X(k), Y(k));
  });
  return true;
}

// Molar mass from a molecular formula string like C6H12O6 or C12H22O11 (used to validate the data)
const MASS = { H: 1.008, C: 12.011, N: 14.007, O: 15.999, P: 30.974, S: 32.06, Na: 22.99, K: 39.098, Ca: 40.078, Cl: 35.45, F: 18.998, Br: 79.904, I: 126.904, Mg: 24.305, Fe: 55.845, Pt: 195.08, Zn: 65.38, Co: 58.933 };
export function formulaMass(f) {
  let m = 0; const re = /([A-Z][a-z]?)(\d*)/g; let r;
  const plain = f.replace(/[·.]/g, '');
  while ((r = re.exec(plain))) { if (!r[1]) break; if (!(r[1] in MASS)) return NaN; m += MASS[r[1]] * (r[2] ? +r[2] : 1); }
  return m;
}

function crossings(mol, P) {
  const d = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
  let x = 0;
  for (let i = 0; i < mol.bonds.length; i++) for (let j = i + 1; j < mol.bonds.length; j++) {
    const A = mol.bonds[i], B = mol.bonds[j];
    if (A.a === B.a || A.a === B.b || A.b === B.a || A.b === B.b) continue;
    const p1 = P[A.a], p2 = P[A.b], p3 = P[B.a], p4 = P[B.b];
    if (d(p1, p2, p3) * d(p1, p2, p4) < 0 && d(p3, p4, p1) * d(p3, p4, p2) < 0) x++;
  }
  // also penalise atoms sitting on top of each other
  for (let a = 0; a < P.length; a++) for (let b = a + 1; b < P.length; b++) if ((P[a].x - P[b].x) ** 2 + (P[a].y - P[b].y) ** 2 < 0.25) x += 1;
  return x;
}
