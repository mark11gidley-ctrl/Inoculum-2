// Infection engine: free virions / merozoites find susceptible hosts, replicate inside them, and are released
// (lytic burst or continuous budding). Drugs act on the *agent's* targets, evaluated at the host's location.
import { chemEffects, blankEffects } from './pharm.js';
import { clamp } from './models.js';
import { kill } from './cellsim.js';

const KT = 1.38e-23 * 310;
const MAX_RELEASE = 6; // shortcut: each released particle represents (burst / 6) real virions to keep counts renderable

export class InfectionEngine {
  constructor(world) { this.w = world; }

  // drug block on an agent (0..1) using the agent type's own targets
  agentBlock(f, L) {
    const at = this.w.reg.cell(f.agent);
    if (!at || !L) return 0;
    const e = chemEffects({ resist: f.resist || {}, extraTargets: [], stains: {} }, at, L, this.w.reg, blankEffects());
    return clamp(Math.max(e.static, e.killGrowing, e.kill > 1e-4 ? 1 : 0, e.antiviral[f.agent] || 0, e.translation, e.dhfr), 0, 1);
  }

  infect(host, agentType, resist = {}) {
    const inf = agentType.phys.infect;
    host.infections.push({ agent: agentType.id, progress: 0, t: 0, dur: inf.dur, kind: inf.kind, dmg: inf.dmg, burst: inf.burst, lytic: inf.lytic, resist: { ...resist } });
    this.w.emit('infect', { host, agent: agentType.id });
  }

  // free particle step (virion or merozoite)
  particle(c, type, L, fx, dt) {
    const w = this.w, rng = w.rng, inf = type.phys.infect;
    const hl = type.phys.halfLife ?? 300;
    if (rng() < (dt * Math.LN2) / hl) return kill(c, 'decay', w, `${type.name} lost infectivity outside a host (half-life ≈ ${Math.round(hl / 3600 * 10) / 10} h)`);
    if (fx.lyse > 0.01 && type.style.fam === 13) return kill(c, 'lysis', w, 'Lipid envelope dissolved (detergent / alcohol / oxidant)');
    if (L.temp > 60) return kill(c, 'necrosis', w, 'Heat-inactivated (capsid proteins denatured)');
    const ab = w.immune.memory[type.id] ? w.immune.antibody : 0;
    if (ab > 0 && rng() < dt * ab * 2e-3) return kill(c, 'apoptosis', w, 'Neutralised by antibodies');
    if (!inf || !inf.host) return;
    let best = null, bd = 220 * 220;
    w.query(c.x, c.y, 220, (o) => {
      if (!o.alive || o === c || !inf.host.includes(o.type) || o.infections.length || (o.flags.noReceptor && o.flags.noReceptor.includes(inf.receptor))) return;
      const d2 = (o.x - c.x) ** 2 + (o.y - c.y) ** 2;
      if (d2 < bd) { bd = d2; best = o; }
    });
    if (best) {
      const d = Math.sqrt(bd);
      const v = type.kingdomName === 'virus' ? 12 : 15; // shortcut: directed encounter drift (µm/s) instead of explicit diffusion-limited adsorption
      if (d < best.r + c.r + 0.5 + v * dt) { this.infect(best, type, c.resist); w.remove(c); return; }
      c.x += ((best.x - c.x) / d) * v * dt; c.y += ((best.y - c.y) / d) * v * dt;
      return;
    }
    const D = KT / (6 * Math.PI * 1e-3 * Math.max(c.r, 0.02) * 1e-6) * 1e12;
    const s = Math.sqrt(2 * D * dt);
    c.x += s * rng.normal(); c.y += s * rng.normal();
  }

  // intracellular progress, called from updateCell for infected hosts
  update(c, type, dt, fx) {
    const w = this.w;
    for (let i = c.infections.length - 1; i >= 0; i--) {
      const f = c.infections[i];
      f.t += dt;
      const block = this.agentBlock(f, c.local);
      const hostOK = c.atp > 0.3 ? 1 : 0.2;
      f.progress += (dt / f.dur) * (1 - block) * hostOK;
      if (block > 0.8 && f.kind !== 1) f.progress -= (dt / f.dur) * block * 0.6;
      if (f.progress <= 0 && f.t > 60) { c.infections.splice(i, 1); w.emit('cured', { cell: c, agent: f.agent }); continue; }
      if (f.progress >= 1) this.release(c, type, f, i);
      if (!c.alive) return;
    }
  }

  release(c, type, f, idx) {
    const w = this.w, at = w.reg.cell(f.agent), rng = w.rng;
    if (!at) { c.infections.splice(idx, 1); return; }
    const n = Math.min(MAX_RELEASE, Math.max(1, Math.round((f.burst || 4) / 25)));
    const P = at.phys;
    for (let k = 0; k < n; k++) {
      const a = rng() * Math.PI * 2, rr = c.r * (0.8 + rng() * 0.4);
      const resist = { ...(f.resist || {}) };
      if (P.mutRates) for (const cls in P.mutRates) if (rng() < Math.min(1, P.mutRates[cls] * (f.burst || 100) * w.mutationBoost)) resist[cls] = Math.max(resist[cls] || 1, (P.mutFold && P.mutFold[cls]) || 10);
      const p = w.spawn(f.agent, c.x + Math.cos(a) * rr, c.y + Math.sin(a) * rr, { resist });
      if (p && f.kind === 4) p.flags.escaped = true;
    }
    if (f.kind === 4) return kill(c, 'necrosis', w, `Macrophage overwhelmed by intracellular ${at.name} — bacteria released (granuloma caseation)`);
    if (f.lytic) return kill(c, 'lysis', w, `Lysed by ${at.name} after replication (burst ≈ ${f.burst})`);
    f.progress = 0.6; // budding: keeps producing virions while the host survives
  }
}
