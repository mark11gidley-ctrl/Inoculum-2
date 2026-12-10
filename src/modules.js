// Installs feature modules (workbenches, palettes, systems). Each module receives the app.
import { installCompare } from './ui/compare.js';

const MODULES = [installCompare];
export function installModules(app, api) {
  app.tools = app.tools || [];
  for (const m of MODULES) m(app, api);
  api.registerTab('tools', () => app.tools.map((t) => ({ ...t, locked: !app.isUnlocked('tool', t.id) })));
}
