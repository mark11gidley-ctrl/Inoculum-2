// Lab notebook: automatic action log, notes, data tables, export.
import { app } from '../app.js';
import { h, download, fmtTime, esc } from './dom.js';

let logEl, notesEl, entries = [], tables = [];
export function initNotebook() {
  const root = document.getElementById('notebook');
  logEl = h('div', { class: 'log', 'aria-label': 'Lab notebook log', 'aria-live': 'off' });
  notesEl = h('textarea', { placeholder: 'Your notes, hypotheses, observations…', 'aria-label': 'Notes' });
  notesEl.value = localStorage.getItem('cs-notes') || '';
  notesEl.addEventListener('input', () => localStorage.setItem('cs-notes', notesEl.value));
  root.append(logEl, h('div', { class: 'notes' },
    h('div', { class: 'row' }, h('b', {}, '📓 Lab notebook'), h('span', { class: 'grow' }),
      h('button', { class: 'btn sm', onclick: exportMD, title: 'Export notebook as Markdown' }, 'Export'),
      h('button', { class: 'btn sm', onclick: exportCSV, title: 'Export log + data tables as CSV' }, 'CSV'),
      h('button', { class: 'btn sm', onclick: () => { entries = []; logEl.innerHTML = ''; }, title: 'Clear log' }, 'Clear')),
    notesEl));
  app.log = log;
  log('Notebook started. Every action and notable event is recorded here automatically.', 'info');
}
export function log(msg, kind = 'info') {
  const t = app.world ? app.world.time : 0;
  entries.push({ t, real: new Date().toISOString(), msg, kind });
  if (entries.length > 2000) entries.shift();
  if (!logEl) return;
  const color = kind === 'bad' ? 'var(--bad)' : kind === 'good' ? 'var(--good)' : kind === 'xp' ? '#f6e05e' : kind === 'act' ? 'var(--accent2)' : '';
  logEl.append(h('div', { style: { color } }, h('span', { class: 't' }, fmtTime(t)), msg));
  while (logEl.childNodes.length > 400) logEl.firstChild.remove();
  logEl.scrollTop = logEl.scrollHeight;
}
export function addTable(title, header, rows) {
  tables.push({ title, header, rows, t: app.world?.time || 0 });
  log(`Data table recorded: ${title} (${rows.length} rows)`, 'act');
}
function exportMD() {
  let s = `# Cell Sandbox lab notebook\n\nExported ${new Date().toLocaleString()}\n\n> Simulation for learning, not medical advice.\n\n## Notes\n\n${notesEl.value || '_none_'}\n\n## Log\n\n`;
  for (const e of entries) s += `- **${fmtTime(e.t)}** ${e.msg}\n`;
  for (const tb of tables) { s += `\n## ${tb.title}\n\n| ${tb.header.join(' | ')} |\n|${tb.header.map(() => '---').join('|')}|\n`; for (const r of tb.rows) s += `| ${r.join(' | ')} |\n`; }
  download('lab-notebook.md', s, 'text/markdown');
}
function exportCSV() {
  let s = 'sim_time_s,wallclock,kind,message\n' + entries.map((e) => `${e.t.toFixed(2)},${e.real},${e.kind},"${String(e.msg).replace(/"/g, '""')}"`).join('\n');
  for (const tb of tables) s += `\n\n# ${tb.title}\n${tb.header.join(',')}\n${tb.rows.map((r) => r.join(',')).join('\n')}`;
  download('lab-notebook.csv', s, 'text/csv');
}
export function notebookEntries() { return entries; }
export { esc };
