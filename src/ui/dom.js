// Small DOM helpers: element builder, tooltips, toasts, modals, value formatting.
import { srcText } from '../data/sources.js';

export const $ = (s, r = document) => r.querySelector(s);
export function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k.startsWith('on')) el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'html') el.innerHTML = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat(Infinity)) if (c !== null && c !== undefined && c !== false) el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  return el;
}
export function esc(s) { return String(s).replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m])); }

// ---------- tooltips ----------
const tip = () => document.getElementById('tooltip');
export function showTip(html, x, y) {
  const t = tip(); t.innerHTML = html; t.classList.add('show');
  const r = t.getBoundingClientRect();
  t.style.left = Math.min(window.innerWidth - r.width - 8, x + 14) + 'px';
  t.style.top = Math.min(window.innerHeight - r.height - 8, y + 14) + 'px';
}
export function hideTip() { tip().classList.remove('show'); }
export function attachTip(el, htmlFn) {
  el.addEventListener('mouseenter', (e) => showTip(typeof htmlFn === 'function' ? htmlFn() : htmlFn, e.clientX, e.clientY));
  el.addEventListener('mousemove', (e) => showTip(typeof htmlFn === 'function' ? htmlFn() : htmlFn, e.clientX, e.clientY));
  el.addEventListener('mouseleave', hideTip);
  el.addEventListener('focus', () => { const r = el.getBoundingClientRect(); showTip(typeof htmlFn === 'function' ? htmlFn() : htmlFn, r.right, r.top); });
  el.addEventListener('blur', hideTip);
  return el;
}
// ℹ button that shows value, typical range and source of a registry value V(...)
export function infoV(v, extra = '') {
  const el = h('span', { class: 'info', tabindex: 0, role: 'button', 'aria-label': 'Source' }, 'i');
  attachTip(el, () => vTipHTML(v, extra));
  return el;
}
export function vTipHTML(v, extra = '') {
  if (!v) return extra || 'Computed by the simulator.';
  const rng = v.range ? `<div>Typical range: <b>${fmtNum(v.range[0])} – ${fmtNum(v.range[1])}</b> ${esc(v.unit || '')}</div>` : '';
  return `<div>Value: <b>${fmtNum(v.value)} ${esc(v.unit || '')}</b></div>${rng}${v.note ? `<div>${esc(v.note)}</div>` : ''}${extra ? `<div>${extra}</div>` : ''}<div class="src">Source: ${esc(srcText(v.src))}</div>`;
}
export function fmtNum(x, d = 3) {
  if (x === null || x === undefined || Number.isNaN(x)) return '—';
  if (typeof x !== 'number') return String(x);
  const a = Math.abs(x);
  if (a === 0) return '0';
  if (a >= 1e5 || a < 1e-3) return x.toExponential(2).replace('e+', '×10^').replace('e-', '×10^-');
  if (a >= 100) return x.toFixed(0);
  if (a >= 10) return x.toFixed(1);
  return (+x.toPrecision(d)).toString();
}
export function fmtConc(M) {
  if (!M) return '0';
  const a = Math.abs(M);
  if (a >= 1) return fmtNum(M) + ' M';
  if (a >= 1e-3) return fmtNum(M * 1e3) + ' mM';
  if (a >= 1e-6) return fmtNum(M * 1e6) + ' µM';
  if (a >= 1e-9) return fmtNum(M * 1e9) + ' nM';
  return fmtNum(M * 1e12) + ' pM';
}
export function fmtTime(s) {
  if (s < 60) return s.toFixed(1) + ' s';
  if (s < 3600) return (s / 60).toFixed(1) + ' min';
  if (s < 86400 * 2) return (s / 3600).toFixed(2) + ' h';
  return (s / 86400).toFixed(2) + ' days';
}
export function fmtDur(v) { return v ? `${fmtNum(v.value)} ${v.unit}` : '—'; }

// ---------- toasts ----------
export function toast(msg, kind = '') {
  const root = document.getElementById('toasts');
  const el = h('div', { class: 'toast ' + kind, html: msg });
  root.append(el);
  setTimeout(() => { el.style.transition = 'opacity .4s'; el.style.opacity = '0'; setTimeout(() => el.remove(), 450); }, kind === 'xp' ? 2600 : 3800);
}

// ---------- modal ----------
let modalStack = [];
export function openModal(title, bodyEl, { wide = false, onClose, actions = [] } = {}) {
  const root = document.getElementById('modalRoot');
  const close = () => { bg.remove(); modalStack = modalStack.filter((m) => m !== close); onClose && onClose(); };
  const bg = h('div', { class: 'modal-bg', onmousedown: (e) => { if (e.target === bg) close(); } },
    h('div', { class: 'modal glass' + (wide ? ' wide' : ''), role: 'dialog', 'aria-label': title },
      h('header', {}, h('h2', {}, title), ...actions, h('button', { class: 'btn', onclick: close, 'aria-label': 'Close' }, '✕')),
      h('div', { class: 'body' }, bodyEl)));
  root.append(bg);
  modalStack.push(close);
  return close;
}
export function closeTopModal() { const c = modalStack[modalStack.length - 1]; if (c) { c(); return true; } return false; }
export function anyModal() { return modalStack.length > 0; }

export function slider(label, min, max, step, value, onInput, fmt = (v) => v, attrs = {}) {
  const val = h('span', { class: 'val' }, fmt(value));
  const inp = h('input', { type: 'range', min, max, step, value, 'aria-label': label, ...attrs });
  inp.addEventListener('input', () => { val.textContent = fmt(+inp.value); onInput(+inp.value); });
  const wrap = h('div', { class: 'field' }, h('label', {}, label), inp, val);
  wrap.set = (v) => { inp.value = v; val.textContent = fmt(v); };
  return wrap;
}
export function download(name, data, mime = 'text/plain') {
  const blob = data instanceof Blob ? data : new Blob([data], { type: mime });
  const a = h('a', { href: URL.createObjectURL(blob), download: name });
  document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
