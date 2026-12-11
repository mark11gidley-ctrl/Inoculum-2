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

const MODULES = [installCompare, installChemistry, installDiseases, installPharmacy, installDoctor, installLabTools, installLabTools2, installLabTools3, installPathways, installPhysicsUI, installEcology, installImmunology, installGenetics, installTissues, installProgress, installScenes];
export function installModules(app, api) {
  app.tools = app.tools || [];
  for (const m of MODULES) m(app, api);
  api.registerTab('tools', () => app.tools.map((t) => ({ ...t, locked: !app.isUnlocked('tool', t.id) })));
}
