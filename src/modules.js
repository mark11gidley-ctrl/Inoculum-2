// Installs feature modules (workbenches, palettes, systems). Each module receives the app.
const MODULES = [];
export function installModules(app, api) {
  for (const m of MODULES) m(app, api);
}
