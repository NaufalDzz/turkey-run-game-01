/**
 * Stage 3: Smoke Cellar (400m–600m) — stone arches, oak brine casks & cellar braziers.
 */

import { GROUND_Y } from '../sim/constants.js';

export function createSmokeCellarStage(meta) {
  const hidingSpots = [390, 980, 1550].map((x) => ({ id: `cask-${x}`, kind: 'cask', x, y: GROUND_Y - 90, w: 100, h: 90 }));
  const platforms = [{ x: 540, y: GROUND_Y - 144, w: 160, h: 24, kind: 'shelf' }, { x: 1120, y: GROUND_Y - 152, w: 162, h: 24, kind: 'shelf' }, { x: 1675, y: GROUND_Y - 146, w: 145, h: 24, kind: 'shelf' }];
  const ovens = [
    { id: 'brazier-1', x: 760, y: GROUND_Y - 122, w: 132, h: 122, cycleOffset: 0.15, period: 2.35, style: 'brazier' },
    { id: 'brazier-2', x: 1345, y: GROUND_Y - 122, w: 132, h: 122, cycleOffset: 1.1, period: 2.25, style: 'brazier' },
  ];
  const knifeSpawners = [{ x: 860, y: 175, mode: 'chop', cooldown: 2.0, timer: 0.45 }, { x: 1410, y: 172, mode: 'arc', cooldown: 1.95, timer: 0.55 }, { x: 1790, y: 176, mode: 'chop', cooldown: 1.9, timer: 0.4 }];
  const gravySlicks = [{ x: 615, y: GROUND_Y - 6, w: 122 }, { x: 1205, y: GROUND_Y - 6, w: 122 }];
  const props = [{ kind: 'copperpot', x: 240, scale: 1.08 }, { kind: 'sack', x: 920, scale: 1.0 }, { kind: 'flour', x: 1495, scale: 1.02 }];
  const pickups = [[335, 60, 'corn'], [620, 194, 'corn'], [826, 238, 'cranberry'], [1060, 64, 'corn'], [1200, 202, 'corn'], [1410, 238, 'cranberry'], [1745, 196, 'corn'], [1875, 66, 'corn']].map(([x, dy, kind], i) => ({ id: `p2-${i}`, x, y: GROUND_Y - dy, kind, collected: false, bobOffset: i * 0.85 }));
  return { meta, lengthPx: meta.lengthPx, goalX: meta.lengthPx - 165, hidingSpots, platforms, ovens, knifeSpawners, gravySlicks, pickups, props };
}
