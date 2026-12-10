// DOCTOR MODE: take a patient case, order tests, make a diagnosis, prescribe, see the outcome.
import { h, esc, openModal, toast } from './dom.js';
import { log, addTable } from './notebook.js';

export function installDoctor(app, api) {
  app.openDoctor = (caseId) => openCase(app, caseId);
  app.tools.push({ id: 'doctor', name: 'Doctor mode', sub: 'Diagnose and treat a patient', cat: 'Workbenches', glyph: '🩺', color: '#63b3ed', activate: () => chooseCase(app) });
  app.keyHandlers = app.keyHandlers || {};
  app.keyHandlers.d = () => chooseCase(app);
}

function chooseCase(app) {
  const body = h('div', {},
    h('p', {}, 'Pick a patient. You can order tests, commit to a diagnosis and then prescribe — the dish shows what the drug does to the cells.'),
    h('div', { class: 'grid2' }, ...app.reg.cases.map((c) => h('button', { class: 'btn', onclick: () => { close(); openCase(app, c.id); } },
      h('div', {}, h('b', {}, c.title), h('div', { class: 'muted' }, c.presentation.slice(0, 90) + '…'))))));
  const close = openModal('🩺 Doctor mode — choose a case', body, { wide: true });
}

function openCase(app, caseId) {
  const cs = app.reg.cases.find((c) => c.id === caseId);
  if (!cs) return;
  const state = { ordered: new Set(), diagnosis: null, treated: null, score: 0 };
  const body = h('div', { class: 'cols' });
  const left = h('div', { class: 'card' });
  const right = h('div', { class: 'card' });
  const resultsBox = h('div', {});
  const stepBox = h('div', {});

  left.append(h('h3', {}, cs.title), h('p', {}, cs.presentation),
    h('h4', {}, 'Observations'),
    h('table', { class: 't' }, h('tbody', {}, ...Object.entries(cs.vitals).map(([k, v]) => h('tr', {}, h('td', {}, k), h('td', {}, h('b', {}, v)))))),
    h('h4', {}, 'Order tests'),
    h('div', { class: 'row' }, ...Object.keys(cs.tests).map((t) => {
      const b = h('button', { class: 'btn sm', onclick: () => { state.ordered.add(t); b.classList.add('on'); b.disabled = true; renderResults(); } }, t);
      return b;
    })),
    resultsBox);

  function renderResults() {
    resultsBox.innerHTML = '';
    if (!state.ordered.size) return;
    resultsBox.append(h('h4', {}, 'Results'),
      h('table', { class: 't' }, h('tbody', {}, ...[...state.ordered].map((t) => h('tr', {}, h('td', {}, t), h('td', {}, h('b', {}, cs.tests[t])))))));
  }

  function renderStep() {
    stepBox.innerHTML = '';
    if (!state.diagnosis) {
      stepBox.append(h('h4', {}, 'Step 2 — diagnosis'),
        h('p', { class: 'muted' }, 'Choose the condition that fits the picture.'),
        h('div', { class: 'row' }, ...choices(app, cs).map((d) => h('button', { class: 'btn sm', onclick: () => commitDiagnosis(d.id) }, d.name))));
      return;
    }
    stepBox.append(h('h4', {}, 'Step 3 — treatment'),
      h('p', { class: 'muted' }, 'Prescribe. The drug enters the dish with its real pharmacokinetics and acts only where its target exists.'),
      h('div', { class: 'row' }, ...cs.options.map((o) => {
        const med = app.reg.med(o.med);
        return h('button', { class: 'btn sm' + (state.treated ? ' ' : ' primary'), onclick: () => treat(o) }, `${med ? med.name : o.med} — ${o.mg} mg`);
      })));
    if (state.treated) {
      const o = state.treated;
      stepBox.append(h('div', { class: o.correct ? 'card pass' : 'card fail' },
        h('b', {}, o.correct ? '✔ Appropriate treatment' : '✘ Not the right choice'),
        h('p', {}, o.outcome)),
        h('h4', {}, 'Teaching point'), h('p', {}, cs.teaching),
        h('p', { class: 'muted' }, 'Simulation for learning, not medical advice.'));
    }
  }

  function commitDiagnosis(id) {
    state.diagnosis = id;
    const right2 = id === cs.diagnosis;
    const d = app.reg.disease(id);
    if (right2) { state.score += 50; toast('Correct diagnosis', 'good'); app.flags = app.flags || {}; app.flags.correctDiagnosis = true; app.progress?.award('diagnose'); app.addXP && app.addXP('pathology', 40, 'Correct diagnosis: ' + d.name); }
    else toast('That does not fit the findings — the case continues with your choice', 'bad');
    log(`Doctor mode (${cs.title}): diagnosed ${d.name} — ${right2 ? 'correct' : 'incorrect (actual: ' + app.reg.disease(cs.diagnosis).name + ')'}`, right2 ? 'good' : 'bad');
    // show the condition in the dish
    app.world.clear(); app.disease.clear();
    app.disease.apply(cs.disease);
    app.zoomTo(app.world.size / 2, app.world.size / 2, 0.5);
    renderStep();
  }

  function treat(o) {
    state.treated = o;
    const med = app.reg.med(o.med);
    if (med) app.pharmacy.give(med, { mg: o.mg, every: o.every, n: Math.min(o.n, 12) });
    if (o.needs) for (const extra of o.needs) { const m2 = app.reg.med(extra); if (m2) app.pharmacy.give(m2, { mg: 300, every: 24, n: 10 }); }
    if (o.correct) { state.score += 50; app.flags = app.flags || {}; app.flags.correctTreatment = true; app.progress?.award('cure'); app.addXP && app.addXP('pharm', 60, 'Correct treatment: ' + (med ? med.name : o.med)); }
    log(`Doctor mode: prescribed ${med ? med.name : o.med} ${o.mg} mg — ${o.outcome}`, o.correct ? 'good' : 'bad');
    addTable(`Doctor mode — ${cs.title}`, ['Step', 'Choice', 'Result'], [
      ['Diagnosis', app.reg.disease(state.diagnosis).name, state.diagnosis === cs.diagnosis ? 'correct' : 'incorrect'],
      ['Treatment', (med ? med.name : o.med) + ' ' + o.mg + ' mg', o.correct ? 'appropriate' : 'inappropriate'],
    ]);
    renderStep();
  }

  right.append(h('h4', {}, 'Step 1 — gather information'), h('p', { class: 'muted' }, 'Order the tests you need on the left, then work down.'), stepBox);
  renderStep();
  body.append(left, right);
  openModal('🩺 ' + cs.title, body, { wide: true });
}

// the correct diagnosis plus five plausible alternatives, in a stable order
function choices(app, cs) {
  const right = app.reg.disease(cs.diagnosis);
  const same = app.reg.diseases.filter((d) => d.cat === right.cat && d.id !== right.id);
  const others = app.reg.diseases.filter((d) => d.cat !== right.cat && d.id !== right.id);
  const pick = [...same.slice(0, 4), ...others.slice(0, 2)].slice(0, 5);
  return [right, ...pick].sort((a, b) => a.name.localeCompare(b.name));
}
