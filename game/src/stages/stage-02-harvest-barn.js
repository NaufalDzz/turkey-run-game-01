/**
 * Stage 2: Harvest Barn (200m–400m) — timber rafters, oak cider barrels & potbelly stoves.
 */

import { GROUND_Y } from '../sim/constants.js';

export function createHarvestBarnStage(meta) {
  const hidingSpots = [415, 965, 1525].map((x) => ({ id: `barrel-${x}`, kind: 'barrel', x, y: GROUND_Y - 88, w: 96, h: 88 }));
  const platforms = [{ x: 555, y: GROUND_Y - 148, w: 165, h: 24, kind: 'rafter' }, { x: 1105, y: GROUND_Y - 158, w: 168, h: 24, kind: 'rafter' }, { x: 1645, y: GROUND_Y - 150, w: 148, h: 24, kind: 'rafter' }];
  const ovens = [
    { id: 'stove-1', x: 775, y: GROUND_Y - 126, w: 126, h: 126, cycleOffset: 0.2, period: 2.55, style: 'stove' },
    { id: 'stove-2', x: 1330, y: GROUND_Y - 126, w: 126, h: 126, cycleOffset: 1.2, period: 2.45, style: 'stove' },
  ];
  const knifeSpawners = [{ x: 840, y: 175, mode: 'arc', cooldown: 2.2, timer: 0.45 }, { x: 1385, y: 170, mode: 'chop', cooldown: 2.15, timer: 0.65 }, { x: 1765, y: 175, mode: 'arc', cooldown: 2.05, timer: 0.5 }];
  const gravySlicks = [{ x: 640, y: GROUND_Y - 6, w: 115 }, { x: 1185, y: GROUND_Y - 6, w: 120 }];
  const props = [{ kind: 'sack', x: 245, scale: 1.06 }, { kind: 'pumpkin', x: 320, scale: 0.92 }, { kind: 'sack', x: 920, scale: 0.96 }, { kind: 'sack', x: 1480, scale: 1.02 }];
  const pickups = [[350, 58, 'corn'], [636, 196, 'corn'], [838, 238, 'cranberry'], [1050, 64, 'corn'], [1188, 208, 'corn'], [1392, 238, 'cranberry'], [1715, 198, 'corn'], [1845, 64, 'corn']].map(([x, dy, kind], i) => ({ id: `p1-${i}`, x, y: GROUND_Y - dy, kind, collected: false, bobOffset: i * 0.75 }));
  return { meta, lengthPx: meta.lengthPx, goalX: meta.lengthPx - 165, hidingSpots, platforms, ovens, knifeSpawners, gravySlicks, pickups, props };
}
