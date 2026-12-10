// Molecular biology & genetics benches: central dogma, mutation tool, karyotype, Punnett square,
// CRISPR editor and GFP reporter.
import { h, esc, openModal, slider, toast, download } from './dom.js';
import { log, addTable } from './notebook.js';
import { srcText } from '../data/sources.js';
import { CODONS, AMINO, GENES, KARYOTYPES, CHR_MB, CHR_X, CHR_Y, TRAITS } from '../data/genetics.js';

const COMP = { A: 'T', T: 'A', G: 'C', C: 'G' };
export const revComp = (s) => [...s].reverse().map((b) => COMP[b] || b).join('');
export const transcribe = (dna) => dna.replace(/T/g, 'U');
export function translate(dna) {
  let p = '';
  for (let i = 0; i + 2 < dna.length; i += 3) { const aa = CODONS[dna.slice(i, i + 3)]; if (!aa) break; p += aa; if (aa === '*') break; }
  return p;
}

export function installGenetics(app) {
  const T = [
    { id: 'dogma', name: 'Central dogma viewer', sub: 'DNA → RNA → protein, base by base', glyph: '🧬', open: dogmaBench },
    { id: 'mutate', name: 'Mutation tool', sub: 'Point, insertion, deletion, frameshift', glyph: '✂', open: mutateBench },
    { id: 'karyotype', name: 'Karyotype viewer', sub: '46,XX to trisomy 21 and t(9;22)', glyph: '📏', open: karyoBench },
    { id: 'punnett', name: 'Punnett square', sub: 'Inheritance and real risks', glyph: '⬜', open: punnettBench },
    { id: 'crispr', name: 'CRISPR editor', sub: 'Guide RNA, PAM, cut and repair', glyph: '🪡', open: crisprBench },
    { id: 'gfp', name: 'GFP reporter', sub: 'Switch a gene on and watch it glow', glyph: '💚', open: gfpBench },
  ];
  for (const t of T) app.tools.push({ ...t, cat: 'Molecular biology', color: '#f6ad55', activate: () => { app.visited?.add(t.id); t.open(app); }, info: () => { app.visited?.add(t.id); t.open(app); } });
  app.openGenetics = (id) => T.find((t) => t.id === id)?.open(app);
}

// ---------------- central dogma ----------------
function dogmaBench(app) {
  const st = { gene: GENES[0], step: 0, seq: GENES[0].dna };
  const body = h('div', {});
  const view = h('div', { class: 'card' });
  const ctl = h('div', { class: 'row' });
  const STEPS = ['DNA double helix', 'Replication', 'Transcription', 'RNA processing', 'Translation', 'Folding'];
  const render = () => {
    const g = st.gene, dna = st.seq;
    view.innerHTML = '';
    const rna = transcribe(dna), prot = translate(dna);
    const head = h('div', { class: 'kv' }, h('span', {}, g.name + ' · ' + g.chr), h('b', {}, STEPS[st.step]));
    view.append(head);
    if (st.step === 0) {
      view.append(seqBlock('5′ coding (sense) strand', dna, 'dna'), seqBlock('3′ template (antisense) strand', revComp(dna).split('').reverse().join(''), 'dna2'),
        note('The two strands are antiparallel and held by hydrogen bonds: A–T with two, G–C with three, which is why GC-rich DNA melts at a higher temperature. The template strand is the one RNA polymerase reads, 3′→5′.'));
    } else if (st.step === 1) {
      view.append(seqBlock('Parental strand', dna, 'dna'), seqBlock('New strand (synthesised 5′→3′)', dna.slice(0, Math.round(dna.length * 0.7)) + '·'.repeat(dna.length - Math.round(dna.length * 0.7)), 'new'),
        note('Helicase opens the fork, primase lays an RNA primer, DNA polymerase III extends at about 1000 nucleotides per second in E. coli and proofreads as it goes. The lagging strand is built backwards in Okazaki fragments. Final error rate: about 1 in 10⁹ bases.'));
    } else if (st.step === 2) {
      view.append(seqBlock('Promoter (TATA box ≈ 25 bp upstream)', g.promoter, 'prom'), seqBlock('Pre-mRNA (5′→3′)', rna, 'rna'),
        note('RNA polymerase II reads the template strand and builds RNA with uracil in place of thymine. Transcription needs no primer, and the enzyme does not proofread, so RNA errors are ~1 in 10⁴ — tolerable, because each transcript is short-lived.'));
    } else if (st.step === 3) {
      view.append(seqBlock('Capped and polyadenylated mRNA', 'm7G-' + rna + '-AAAAAA…', 'rna'),
        note('A 7-methylguanosine cap goes on the 5′ end, introns are removed by the spliceosome (GU…AG boundaries) and 200 or so adenines are added at the 3′ end. Alternative splicing lets one gene make several proteins — about 95% of human multi-exon genes are spliced in more than one way.'));
    } else if (st.step === 4) {
      const rows = [];
      for (let i = 0; i + 2 < dna.length; i += 3) { const c = dna.slice(i, i + 3), aa = CODONS[c]; if (!aa) break; rows.push([Math.floor(i / 3) + 1, c.replace(/T/g, 'U'), aa, AMINO[aa].name, AMINO[aa].prop]); if (aa === '*') break; }
      view.append(h('table', { class: 't' }, h('thead', {}, h('tr', {}, ...['#', 'Codon', '1-letter', 'Amino acid', 'Property'].map((x) => h('th', {}, x)))),
        h('tbody', {}, ...rows.map((r) => h('tr', {}, ...r.map((v) => h('td', {}, String(v))))))),
        note('The ribosome reads three bases at a time. AUG starts (and codes methionine); UAA, UAG and UGA stop. The code is degenerate — 61 codons for 20 amino acids — so many third-base changes are silent.'));
    } else {
      view.append(seqBlock('Primary structure', prot, 'prot'),
        note(`${prot.length} residues. Hydrophobic side chains (${[...prot].filter((a) => 'AVLIMFW'.includes(a)).length} here) bury inside, polar and charged ones face the water; local hydrogen bonding gives α-helices and β-sheets, and the chain folds in milliseconds to seconds. Chaperones (Hsp70, chaperonins) stop partly folded chains aggregating.`));
    }
    if (st.gene.variants?.length) view.append(h('div', { class: 'row' }, ...st.gene.variants.map((v) => h('button', { class: 'btn sm', onclick: () => { applyVariant(v); } }, 'Apply ' + v.name))));
  };
  const applyVariant = (v) => {
    const d = st.seq;
    st.seq = v.del ? d.slice(0, v.pos) + d.slice(v.pos + v.del) : d.slice(0, v.pos) + v.to + d.slice(v.pos + 1);
    toast(v.name + ' applied');
    log(`${st.gene.name}: applied ${v.name} — ${v.note}`, 'act');
    render();
  };
  ctl.append(...GENES.map((g) => h('button', { class: 'btn sm', onclick: () => { st.gene = g; st.seq = g.dna; render(); } }, g.name.split(' —')[0])));
  const stepRow = h('div', { class: 'row' }, ...STEPS.map((s, i) => h('button', { class: 'btn sm', onclick: () => { st.step = i; render(); } }, `${i + 1}. ${s}`)));
  body.append(ctl, stepRow, view);
  render();
  openModal('🧬 Central dogma', body, { wide: true });
}

function seqBlock(label, seq, cls) {
  return h('div', { class: 'seqblock' }, h('div', { class: 'muted' }, label), h('div', { class: 'seq ' + cls }, seq));
}
const note = (t) => h('p', { class: 'muted' }, t);

// ---------------- mutation tool ----------------
function mutateBench(app) {
  const st = { gene: GENES[0], seq: GENES[0].dna, pos: 19, base: 'T', kind: 'point', ins: 'A' };
  const body = h('div', { class: 'cols' });
  const left = h('div', { class: 'card' }), right = h('div', { class: 'card' });
  const render = () => {
    const wt = st.gene.dna, mut = st.seq;
    const pWT = translate(wt), pM = translate(mut);
    left.innerHTML = '';
    left.append(h('h4', {}, 'Sequence'),
      seqBlock('Wild type', wt, 'dna'), seqBlock('Mutant', mut, 'dna2'),
      h('h4', {}, 'Protein'), seqBlock('Wild type', pWT, 'prot'), seqBlock('Mutant', pM, 'prot'));
    // consequence
    let verdict, detail;
    if (mut === wt) { verdict = 'No change'; detail = 'The sequence is still wild type.'; }
    else if (mut.length !== wt.length && (wt.length - mut.length) % 3 !== 0) {
      verdict = 'Frameshift';
      detail = `Every codon downstream is misread. The protein diverges after residue ${firstDiff(pWT, pM)} and usually hits a premature stop, after which nonsense-mediated decay destroys the transcript.`;
    } else if (mut.length < wt.length) { verdict = 'In-frame deletion'; detail = `${(wt.length - mut.length) / 3} amino acid(s) removed; the rest of the protein is unchanged, as in CFTR F508del.`; }
    else if (mut.length > wt.length) { verdict = 'In-frame insertion'; detail = 'Extra residues are added without shifting the frame.'; }
    else {
      const i = firstDiff(pWT, pM);
      if (i < 0) { verdict = 'Silent (synonymous)'; detail = 'The codon changed but the amino acid did not — the code is degenerate, especially at the third base.'; }
      else if (pM[i] === '*') { verdict = 'Nonsense'; detail = `Residue ${i + 1} becomes a stop codon: the protein is truncated after ${i} residues and is almost always non-functional.`; }
      else {
        verdict = 'Missense';
        const a = AMINO[pWT[i]], b = AMINO[pM[i]];
        const radical = a.prop !== b.prop;
        detail = `Residue ${i + 1}: ${a.name} (${a.prop}) → ${b.name} (${b.prop}). ${radical ? 'A change of chemical character — likely to matter.' : 'Chemically similar — often tolerated.'}`;
        if (st.gene.id === 'hbb' && i === 5 && pM[i] === 'V') detail += ' This is exactly the sickle cell mutation: Glu6Val, GAG→GTG.';
      }
    }
    right.innerHTML = '';
    right.append(h('h4', {}, 'Consequence'), h('div', { class: 'kv' }, h('span', {}, 'Type'), h('b', {}, verdict)), h('p', {}, detail),
      h('h4', {}, 'Make a mutation'),
      h('div', { class: 'row' }, ...['point', 'insertion', 'deletion', 'frameshift'].map((k) => h('button', { class: 'btn sm', onclick: () => { st.kind = k; apply(); } }, k))),
      slider('Position (base)', 0, st.gene.dna.length - 1, 1, st.pos, (v) => { st.pos = v; }, (v) => 'base ' + (v + 1) + ' (codon ' + (Math.floor(v / 3) + 1) + ')'),
      h('div', { class: 'row' }, ...['A', 'T', 'G', 'C'].map((b) => h('button', { class: 'btn sm', onclick: () => { st.base = b; st.ins = b; apply(); } }, b))),
      h('div', { class: 'row' },
        h('button', { class: 'btn sm primary', onclick: apply }, 'Apply'),
        h('button', { class: 'btn sm', onclick: () => { st.seq = st.gene.dna; render(); } }, 'Reset to wild type'),
        h('button', { class: 'btn sm', onclick: () => { st.seq = sickle(); render(); } }, 'Sickle mutation (GAG→GTG)')),
      h('p', { class: 'muted' }, 'Spontaneous mutation rates are about 10⁻⁸ per base per generation in humans and 10⁻¹⁰ per base per replication in E. coli; UV, radiation and chemical mutagens raise them.'));
  };
  const sickle = () => { const d = st.gene.id === 'hbb' ? st.gene.dna : GENES[0].dna; st.gene = GENES[0]; return d.slice(0, 19) + 'T' + d.slice(20); };
  function apply() {
    const d = st.seq, p = Math.min(st.pos, d.length - 1);
    if (st.kind === 'point') st.seq = d.slice(0, p) + st.base + d.slice(p + 1);
    else if (st.kind === 'insertion') st.seq = d.slice(0, p) + st.ins.repeat(3) + d.slice(p);
    else if (st.kind === 'deletion') st.seq = d.slice(0, p) + d.slice(p + 3);
    else st.seq = d.slice(0, p) + st.ins + d.slice(p);
    app.flags = app.flags || {};
    if (st.kind === "frameshift") app.flags.frameshift = true;
    if (st.gene.id === 'hbb' && st.seq.slice(18, 21) === 'GTG') { app.flags.sickleMade = true; app.progress?.award('sickle'); }
    log(`Mutation tool: ${st.kind} at base ${p + 1} of ${st.gene.name}`, 'act');
    render();
  }
  body.append(left, right);
  render();
  openModal('✂ Mutation tool', body, { wide: true });
}
const firstDiff = (a, b) => { const n = Math.min(a.length, b.length); for (let i = 0; i < n; i++) if (a[i] !== b[i]) return i; return a.length === b.length ? -1 : n; };

// ---------------- karyotype ----------------
function karyoBench(app) {
  const st = { k: KARYOTYPES[0] };
  const cv = h('canvas', { class: 'bench', width: 760, height: 330 });
  const out = h('div', { class: 'muted' });
  const draw = () => {
    const g = cv.getContext('2d'), W = cv.width, H = cv.height;
    g.fillStyle = '#0b1118'; g.fillRect(0, 0, W, H);
    const k = st.k, maxMb = CHR_MB[0];
    const cols = 12, cw = W / cols;
    const drawPair = (col, row, mb, label, n, highlight) => {
      const hgt = (mb / maxMb) * (H / 2 - 48);
      const x = col * cw + cw / 2, y0 = row * (H / 2) + (H / 2 - 30) - hgt;
      for (let c = 0; c < n; c++) {
        const xx = x + (c - (n - 1) / 2) * 11;
        g.fillStyle = highlight ? '#f6ad55' : '#9ec7ef';
        roundRect(g, xx - 4, y0, 8, hgt, 3);
        g.fillStyle = 'rgba(0,0,0,0.35)';
        for (let b = 0; b < 5; b++) g.fillRect(xx - 4, y0 + hgt * (0.12 + b * 0.17), 8, 2.5); // G-banding
        g.fillStyle = 'rgba(255,255,255,0.75)'; g.fillRect(xx - 5, y0 + hgt * 0.38, 10, 2); // centromere
      }
      g.fillStyle = '#9fb3c8'; g.font = '10px Consolas, monospace';
      g.fillText(label, x - 6, row * (H / 2) + (H / 2 - 14));
    };
    for (let i = 0; i < 22; i++) {
      const col = i % 12, row = i < 12 ? 0 : 1;
      const n = 2 + (k.extra[i + 1] || 0);
      const hl = !!k.extra[i + 1] || (k.translocation && k.translocation.includes(i + 1));
      drawPair(col, row, CHR_MB[i], String(i + 1), n, hl);
    }
    const sexN = k.sex.length;
    drawPair(10, 1, k.sex.includes('Y') ? CHR_Y : CHR_X, k.sex, sexN, k.sex !== 'XX' && k.sex !== 'XY');
    out.innerHTML = `<b>${esc(k.name)}</b><br>${esc(k.note)}` + (k.translocation ? '<br>Chromosomes 9 and 22 have exchanged material; the small derivative 22 is the Philadelphia chromosome.' : '');
  };
  const body = h('div', {}, h('div', { class: 'row' }, ...KARYOTYPES.map((k) => h('button', { class: 'btn sm', onclick: () => { st.k = k; draw(); } }, k.name.split(' —')[0]))), cv, out,
    h('p', { class: 'muted' }, 'Chromosomes are drawn to scale from GRCh38 lengths, with schematic G-banding. A clinical karyotype is prepared from metaphase cells arrested with colchicine, then banded and ordered by size.'));
  draw();
  openModal('📏 Karyotype viewer', body, { wide: true });
}
function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.fill(); }

// ---------------- Punnett square ----------------
function punnettBench(app) {
  const st = { trait: TRAITS[0], p1: 0, p2: 0 };
  const body = h('div', { class: 'cols' });
  const left = h('div', { class: 'card' }), right = h('div', { class: 'card' });
  const genotypes = (t) => {
    if (t.mode.startsWith('X-linked')) return ['XX', 'Xx', 'xx', 'XY', 'xY'];
    const a = t.alleles;
    const out = [];
    for (let i = 0; i < a.length; i++) for (let j = i; j < a.length; j++) out.push(a[i] + a[j]);
    return out;
  };
  const render = () => {
    const t = st.trait, G = genotypes(t);
    const g1 = G[st.p1 % G.length], g2 = G[st.p2 % G.length];
    const gam = (g) => [g[0], g[1]];
    const counts = new Map();
    for (const a of gam(g1)) for (const b of gam(g2)) {
      const key = normalize(a + b, t);
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    left.innerHTML = '';
    left.append(h('h4', {}, t.name), h('div', { class: 'kv' }, h('span', {}, 'Inheritance'), h('b', {}, t.mode)),
      h('h4', {}, 'Parents'),
      h('div', { class: 'row' }, ...G.map((g, i) => h('button', { class: 'btn sm' + (i === st.p1 % G.length ? ' on' : ''), onclick: () => { st.p1 = i; render(); } }, 'P1 ' + g))),
      h('div', { class: 'row' }, ...G.map((g, i) => h('button', { class: 'btn sm' + (i === st.p2 % G.length ? ' on' : ''), onclick: () => { st.p2 = i; render(); } }, 'P2 ' + g))),
      h('table', { class: 't' },
        h('thead', {}, h('tr', {}, h('th', {}, ''), ...gam(g2).map((b) => h('th', {}, b)))),
        h('tbody', {}, ...gam(g1).map((a) => h('tr', {}, h('th', {}, a), ...gam(g2).map((b) => h('td', {}, normalize(a + b, t))))))));
    right.innerHTML = '';
    const rows = [...counts.entries()].map(([k, v]) => [k, `${v}/4 = ${(v * 25).toFixed(0)}%`, t.pheno[k] || '—']);
    right.append(h('h4', {}, 'Expected offspring'),
      h('table', { class: 't' }, h('thead', {}, h('tr', {}, h('th', {}, 'Genotype'), h('th', {}, 'Probability'), h('th', {}, 'Phenotype'))),
        h('tbody', {}, ...rows.map((r) => h('tr', {}, ...r.map((v) => h('td', {}, v)))))),
      h('p', {}, t.note),
      h('p', { class: 'muted' }, 'Each pregnancy is independent: having one affected child does not change the odds for the next.'));
    addTable(`Punnett — ${t.name} (${g1} × ${g2})`, ['Genotype', 'Probability', 'Phenotype'], rows);
  };
  const normalize = (g, t) => {
    if (t.mode.startsWith('X-linked')) { const s = [...g].sort((a, b) => (a === 'Y' ? 1 : b === 'Y' ? -1 : a.toUpperCase() === a ? -1 : 1)).join(''); return s; }
    const order = t.alleles;
    return [...g].sort((a, b) => order.indexOf(a) - order.indexOf(b)).join('');
  };
  body.append(left, right);
  const wrap = h('div', {}, h('div', { class: 'row' }, ...TRAITS.map((t) => h('button', { class: 'btn sm', onclick: () => { st.trait = t; st.p1 = 1; st.p2 = 1; render(); } }, t.name.split(' (')[0]))), body);
  st.p1 = 1; st.p2 = 1; render();
  openModal('⬜ Punnett square', wrap, { wide: true });
}

// ---------------- CRISPR ----------------
function crisprBench(app) {
  const st = { gene: GENES[0], guide: '', repair: 'nhej', template: '' };
  st.guide = st.gene.dna.slice(0, 20);
  const body = h('div', {});
  const view = h('div', { class: 'card' });
  const render = () => {
    const dna = st.gene.dna;
    const idx = dna.indexOf(st.guide);
    const pamIdx = idx >= 0 ? idx + st.guide.length : -1;
    const pam = pamIdx >= 0 ? dna.slice(pamIdx, pamIdx + 3) : '';
    const validPam = /^.GG$/.test(pam);
    const cut = idx >= 0 ? pamIdx - 3 : -1;
    view.innerHTML = '';
    view.append(seqBlock('Target DNA', dna, 'dna'),
      h('div', { class: 'kv' }, h('span', {}, 'Guide RNA (20 nt)'), h('b', {}, st.guide || '—')),
      h('div', { class: 'kv' }, h('span', {}, 'PAM (must be NGG)'), h('b', {}, pam || 'none')),
      h('div', { class: 'kv' }, h('span', {}, 'Cut site'), h('b', {}, validPam ? `between bases ${cut} and ${cut + 1} (3 bp upstream of the PAM)` : 'no cut — Cas9 needs an adjacent NGG')));
    if (validPam) {
      app.flags = app.flags || {}; app.flags.crisprCut = true; app.progress?.award('crispr');
      const edited = st.repair === 'nhej'
        ? dna.slice(0, cut) + dna.slice(cut + 1) // 1 bp deletion, the commonest NHEJ outcome
        : dna.slice(0, cut) + (st.template || 'GCT') + dna.slice(cut);
      view.append(seqBlock(st.repair === 'nhej' ? 'After non-homologous end joining (1 bp deletion)' : 'After homology-directed repair (template inserted)', edited, 'dna2'),
        seqBlock('Protein before', translate(dna), 'prot'), seqBlock('Protein after', translate(edited), 'prot'),
        note(st.repair === 'nhej'
          ? 'NHEJ is fast, always available, and sloppy: it usually leaves a small insertion or deletion. A 1 or 2 bp indel shifts the frame and knocks the gene out — which is the point when you want a knockout.'
          : 'HDR needs a repair template and only works in S/G2 phase, so it is far less efficient (often a few per cent) but it writes the sequence you choose. Base and prime editing avoid the double-strand break altogether.'));
    }
    view.append(h('p', { class: 'muted' }, 'Off-target cutting is the main safety concern: guides with up to 3–4 mismatches can still be cut, so candidate guides are screened genome-wide before use.'));
  };
  body.append(h('div', { class: 'row' }, ...GENES.map((g) => h('button', { class: 'btn sm', onclick: () => { st.gene = g; st.guide = g.dna.slice(0, 20); render(); } }, g.name.split(' —')[0]))),
    h('div', { class: 'row' },
      h('button', { class: 'btn sm', onclick: () => { st.repair = 'nhej'; render(); } }, 'Repair by NHEJ'),
      h('button', { class: 'btn sm', onclick: () => { st.repair = 'hdr'; render(); } }, 'Repair by HDR')),
    h('div', { class: 'field' }, h('label', {}, 'Guide RNA sequence (20 nt)'), guideInput()),
    view);
  function guideInput() {
    const inp = h('input', { type: 'text', value: st.guide, maxlength: 20, class: 'txt' });
    inp.addEventListener('input', () => { st.guide = inp.value.toUpperCase().replace(/[^ATGC]/g, ''); render(); });
    return inp;
  }
  render();
  openModal('🪡 CRISPR editor', body, { wide: true });
}

// ---------------- GFP reporter ----------------
function gfpBench(app) {
  const st = { on: false, promoter: 'constitutive' };
  const out = h('div', { class: 'muted' });
  const apply = () => {
    const w = app.world;
    let n = 0;
    for (const c of w.cells) {
      const t = w.typeOf(c);
      const express = st.on && (st.promoter === 'constitutive'
        || (st.promoter === 'heatshock' && w.env.temp > 40)
        || (st.promoter === 'tissue' && t.cat === 'Immune'));
      c.gfp = express ? 1 : 0;
      if (express) n++;
    }
    app.mode = 5;
    out.innerHTML = `${n} of ${w.cells.length} cells express GFP.<br>` +
      (st.promoter === 'constitutive' ? 'A constitutive promoter (CMV) runs in every cell, all the time.'
        : st.promoter === 'heatshock' ? `Heat-shock promoter: transcription starts only above about 40 °C. The dish is at ${w.env.temp.toFixed(1)} °C.`
          : 'Tissue-specific promoter: only the chosen lineage transcribes the reporter — the trick behind every "this gene is on here" image.');
    log(`GFP reporter ${st.on ? 'on' : 'off'} (${st.promoter} promoter): ${n} cells glowing`, 'act');
  };
  const body = h('div', {},
    h('p', {}, 'The GFP coding sequence is placed downstream of a promoter, so the cell makes a protein that folds and forms its own chromophore — no substrate needed. Fluorescence then reports that the promoter is active.'),
    h('div', { class: 'row' },
      h('button', { class: 'btn sm primary', onclick: () => { st.on = true; apply(); } }, 'Transfect and express'),
      h('button', { class: 'btn sm', onclick: () => { st.on = false; apply(); } }, 'Switch off')),
    h('h4', {}, 'Promoter'),
    h('div', { class: 'row' }, ...[['constitutive', 'Constitutive (CMV)'], ['heatshock', 'Heat-shock'], ['tissue', 'Immune-cell specific']]
      .map(([k, n]) => h('button', { class: 'btn sm', onclick: () => { st.promoter = k; apply(); } }, n))),
    out,
    h('p', { class: 'muted' }, 'Martin Chalfie, Osamu Shimomura and Roger Tsien shared the 2008 Nobel Prize in Chemistry for GFP. Tsien\'s mutants gave the whole palette: BFP, CFP, YFP and, from corals, the red family.'));
  apply();
  openModal('💚 GFP reporter', body, { wide: true });
}
