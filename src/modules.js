// Installs feature modules (workbenches, palettes, systems). Each module receives the app.
import { installCompare } from './ui/compare.js';
import { installChemistry } from './ui/chemistry.js';
import { installDiseases } from './ui/diseases.js';
import { installPharmacy } from './ui/pharmacy.js';
import { installDoctor } from './ui/doctor.js';
import { installLabTools2 } from './ui/labtools2.js';
import { installPathways } from './ui/pathways.js';
import { installPhysicsUI } from './ui/physicsui.js';
import { installEcology } from './ui/ecology.js';
import { installImmunology } from './ui/immunology.js';
import { installLabTools } from './ui/labtools.js';
import { installLabTools3 } from './ui/labtools3.js';
import { installGenetics } from './ui/genetics.js';
import { installTissues } from './ui/tissues.js';
import { installProgress } from './ui/progress.js';
import { installScenes } from './ui/scenes.js';
import { installSandbox } from './ui/sandbox.js';
import { installSandbox2 } from './ui/sandbox2.js';
import { installSandbox3 } from './ui/sandbox3.js';
import { installSandbox4 } from './ui/sandbox4.js';
import { installJunctionUI } from './ui/junctionui.js';

const MODULES = [installCompare, installChemistry, installDiseases, installPharmacy, installDoctor, installLabTools, installLabTools2, installLabTools3, installPathways, installPhysicsUI, installEcology, installImmunology, installGenetics, installTissues, installProgress, installScenes, installSandbox, installSandbox2, installSandbox3, installSandbox4, installJunctionUI];
export function installModules(app, api) {
  app.tools = app.tools || [];
  for (const m of MODULES) m(app, api);
  const isSandbox = (t) => /^Sandbox/.test(t.cat || '');
  api.registerTab('sandbox', () => app.tools.filter(isSandbox).map((t) => ({ ...t, locked: !app.isUnlocked('tool', t.id) })));
  api.registerTab('tools', () => app.tools.filter((t) => !isSandbox(t)).map((t) => ({ ...t, locked: !app.isUnlocked('tool', t.id) })));
}
