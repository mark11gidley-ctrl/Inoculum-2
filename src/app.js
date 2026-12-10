// Shared application state + tiny event bus.
export const QUALITY = {
  low: { scale: 0.6, bloom: 0, detail: 0.35, name: 'Low' },
  medium: { scale: 0.85, bloom: 0.55, detail: 0.8, name: 'Medium' },
  high: { scale: 1, bloom: 0.85, detail: 1, name: 'High' },
  ultra: { scale: 1.35, bloom: 1, detail: 1, name: 'Ultra' },
};
export const SPEEDS = [1, 10, 100, 1000, 10000];

export const app = {
  world: null, reg: null, renderer: null,
  cam: { x: 1000, y: 1000, zoom: 0.45 },
  paused: false, speed: 1,
  mode: 0, quality: 'medium', heatChem: null, heatOn: true,
  tool: { kind: 'select' },
  selectedId: null,
  focus: 0, dof: 0.6,
  photo: { exposure: 1, vign: 0.5, grain: 0.02, tint: [1, 1, 1] },
  colorBlind: false, textScale: 0,
  audioOn: false,
  unlockAll: true,
  listeners: {},
  on(ev, fn) { (this.listeners[ev] ||= []).push(fn); },
  emit(ev, d) { for (const f of this.listeners[ev] || []) f(d); },
  selected() { return this.selectedId ? this.world.byId.get(this.selectedId) : null; },
  log: null, // notebook logger (set by notebook)
  isUnlocked(kind, id) { return this.unlockAll || !this.progress || this.progress.isUnlocked(kind, id); },
  progress: null, // skills/progression engine (set by skills UI)
};
