/**
 * Stage layout dispatcher across all 4 escalating Thanksgiving escape stages.
 */

import { STAGES } from '../sim/constants.js';
import { createPumpkinYardStage } from './stage-01-pumpkin-yard.js';
import { createHarvestBarnStage } from './stage-02-harvest-barn.js';
import { createSmokeCellarStage } from './stage-03-smoke-cellar.js';
import { createFarmhouseKitchenStage } from './stage-04-farmhouse-kitchen.js';

export function buildStageLayout(stageIndex) {
  const idx = Math.max(0, Math.min(STAGES.length - 1, stageIndex));
  const meta = STAGES[idx];

  let layout;
  if (idx === 0) layout = createPumpkinYardStage(meta);
  else if (idx === 1) layout = createHarvestBarnStage(meta);
  else if (idx === 2) layout = createSmokeCellarStage(meta);
  else layout = createFarmhouseKitchenStage(meta);

  for (const oven of layout.ovens) {
    oven.heatActive = true;
    oven.telegraphing = false;
    oven.flameIntensity = 0.92;
    oven.doorOpen = 0.9;
    oven.vaultAwarded = false;
  }

  return layout;
}
