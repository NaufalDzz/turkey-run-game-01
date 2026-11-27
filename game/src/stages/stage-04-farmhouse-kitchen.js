/**
 * Stage 4: Grand Farmhouse Kitchen (600m–800m) — 425°F roasters, knives & Freedom Window.
 */

import { GROUND_Y } from '../sim/constants.js';

export function createFarmhouseKitchenStage(meta) {
  const hidingSpots = [315, 1305].map((x) => ({ id: `crate-${x}`, kind: 'crate', x, y: GROUND_Y - 84, w: 106, h: 84 }));
  const platforms = [{ x: 475, y: GROUND_Y - 144, w: 162, h: 26, kind: 'counter' }, { x: 1110, y: GROUND_Y - 150, w: 158, h: 26, kind: 'counter' }];
  const ovens = [
    { id: 'roaster-1', x: 845, y: GROUND_Y - 142, w: 164, h: 142, cycleOffset: 0.25, period: 2.35, style: 'roaster' },
    { id: 'roaster-2', x: 1530, y: GROUND_Y - 142, w: 164, h: 142, cycleOffset: 1.15, period: 2.2, style: 'roaster' },
  ];
  const knifeSpawners = [{ x: 1145, y: 178, mode: 'arc', cooldown: 1.85, timer: 0.35 }, { x: 1685, y: 175, mode: 'chop', cooldown: 1.8, timer: 0.65 }];
  const gravySlicks = [{ x: 675, y: GROUND_Y - 6, w: 135 }, { x: 1330, y: GROUND_Y - 6, w: 122 }];
  const props = [{ kind: 'flour', x: 235, scale: 1.06 }, { kind: 'copperpot', x: 665, scale: 1.08 }, { kind: 'flour', x: 1058, scale: 1.0 }];
  const pickups = [[556, 194, 'corn'], [745, 142, 'corn'], [928, 278, 'cranberry'], [1188, 200, 'corn'], [1612, 278, 'cranberry'], [1815, 96, 'corn']].map(([x, dy, kind], i) => ({ id: `p3-${i}`, x, y: GROUND_Y - dy, kind, collected: false, bobOffset: i * 0.9 }));
  return { meta, lengthPx: meta.lengthPx, goalX: meta.lengthPx - 165, hidingSpots, platforms, ovens, knifeSpawners, gravySlicks, pickups, props };
}
