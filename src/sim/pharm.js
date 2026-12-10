// Target-based chemical/drug action at the cell level. A chemical only acts on a cell that
// expresses its molecular target (type.targets or cell.extraTargets); resistance raises EC50.
import { hill } from './models.js';

export function hasTarget(type, cell, target) {
  if (!target) return true;
  if (cell.lostTargets && cell.lostTargets.includes(target)) return false;
  return type.targets.includes(target) || (cell.extraTargets && cell.extraTargets.includes(target));
}

export function blankEffects() {
  return {
    pumpBlock: 0, naBlock: 0, ox: 1, uncouple: 0, glycoBlock: 0, transcription: 0, translation: 0, snare: 0,
    tubulinDepoly: 0, tubulinStab: 0, actin: 0, lyse: 0, detach: 0, fix: 0, kill: 0, killGrowing: 0, static: 0,
    dnaDamage: 0, dhfr: 0, rnr: 0, kinase: 0, antiviral: {}, agonist: {}, antagonist: {}, stains: [], hits: [],
  };
}

// L.chems: {id: M}; reg.chem(id) -> chemical entry with .effects
export function chemEffects(cell, type, L, reg, out = blankEffects()) {
  if (!L.chems) return out;
  for (const id in L.chems) {
    const c = L.chems[id];
    const chem = reg.chem(id);
    if (!chem || !chem.effects) continue;
    for (const e of chem.effects) {
      if (e.kingdoms && !e.kingdoms.includes(type.kingdomName)) continue;
      if (!hasTarget(type, cell, e.target)) continue;
      const res = (e.cls && cell.resist && cell.resist[e.cls]) || (e.cls && type.resist && type.resist[e.cls]) || 1;
      const h = hill(c, (e.ec50 ?? 1e-6) * res, e.n ?? 1, e.emax ?? 1);
      if (h < 1e-4) continue;
      out.hits.push({ chem: id, target: e.target, kind: e.kind, h });
      switch (e.kind) {
        case 'complexI': case 'complexIV': case 'atpSynthase': out.ox *= 1 - h; break;
        case 'lyse': out.lyse += h * (e.rate ?? 0.05); break;
        case 'kill': out.kill += h * (e.rate ?? 1e-4); break;
        case 'killGrowing': out.killGrowing += h * (e.rate ?? 3e-4); break;
        case 'agonist': out.agonist[e.receptor || e.target] = Math.max(out.agonist[e.receptor || e.target] || 0, h); break;
        case 'antagonist': out.antagonist[e.receptor || e.target] = Math.max(out.antagonist[e.receptor || e.target] || 0, h); break;
        case 'antiviral': out.antiviral[e.virus] = Math.max(out.antiviral[e.virus] || 0, h); break;
        case 'stain': out.stains.push({ id, amt: h, ...e }); break;
        default: if (e.kind in out && typeof out[e.kind] === 'number') out[e.kind] = Math.max(out[e.kind], h);
      }
    }
  }
  return out;
}
