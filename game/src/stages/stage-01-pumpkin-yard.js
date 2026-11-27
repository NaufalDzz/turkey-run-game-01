/**
 * Stage 1: Pumpkin Yard (0m–200m) — golden autumn maples, hay bales & brick smokehouse hearths.
 */

import { GROUND_Y } from '../sim/constants.js';

export function createPumpkinYardStage(meta) {
  const hidingSpots = [560, 1345, 1745].map((x) => ({ id: `hay-${x}`, kind: 'hay', x, y: GROUND_Y - 82, w: 112, h: 82 }));
  const platforms = [{ x: 760, y: GROUND_Y - 142, w: 148, h: 24, kind: 'cart' }, { x: 1495, y: GROUND_Y - 148, w: 152, h: 24, kind: 'cart' }];
  const ovens = [
    { id: 'pit-1', x: 1135, y: GROUND_Y - 84, w: 122, h: 84, cycleOffset: 0.35, period: 3.1, style: 'smokepit' },
    { id: 'pit-2', x: 1655, y: GROUND_Y - 84, w: 122, h: 84, cycleOffset: 1.5, period: 3.0, style: 'smokepit' },
  ];
  const knifeSpawners = [{ x: 1220, y: 195, mode: 'arc', cooldown: 2.55, timer: 0.75 }, { x: 1755, y: 190, mode: 'arc', cooldown: 2.45, timer: 0.65 }];
  const gravySlicks = [{ x: 1270, y: GROUND_Y - 6, w: 108 }];
  const props = [{ kind: 'pumpkin', x: 240, scale: 1.18 }, { kind: 'cornstalk', x: 350, scale: 1.08 }, { kind: 'pumpkin', x: 705, scale: 0.96 }, { kind: 'cornstalk', x: 1055, scale: 1.04 }, { kind: 'pumpkin', x: 1875, scale: 1.16 }];
  const pickups = [[385, 58, 'corn'], [475, 58, 'corn'], [834, 190, 'cranberry'], [1020, 64, 'corn'], [1195, 212, 'cranberry'], [1415, 110, 'corn'], [1570, 198, 'corn'], [1715, 212, 'cranberry'], [1885, 64, 'corn']].map(([x, dy, kind], i) => ({ id: `p0-${i}`, x, y: GROUND_Y - dy, kind, collected: false, bobOffset: i * 0.8 }));
  return { meta, lengthPx: meta.lengthPx, goalX: meta.lengthPx - 165, hidingSpots, platforms, ovens, knifeSpawners, gravySlicks, pickups, props };
}
