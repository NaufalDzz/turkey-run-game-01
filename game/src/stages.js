/**
 * Deterministic, collision-free layout builder for the 3 escalating stages:
 * 1. Golden Farmyard (hay bales, open decoy meadow, outdoor smokehouse ember pits)
 * 2. Harvest Barn (cider barrels, cast-iron barn stoves, timber rafters)
 * 3. Farmhouse Kitchen (pantry crates, roaring 425°F roasters, carving knives, Freedom Window)
 */

import { GROUND_Y, STAGES } from './constants.js';

export function buildStageLayout(stageIndex) {
  const meta = STAGES[stageIndex] ?? STAGES[0];
  const lengthPx = meta.lengthPx;

  const hidingSpots = [];
  const platforms = [];
  const ovens = [];
  const knifeSpawners = [];
  const gravySlicks = [];
  const pickups = [];
  const props = [];

  if (stageIndex === 0) {
    // Stage 1: Golden Farmyard — Hay Bale #1 at x=565 with wide open grass (x=760..980) for clean decoy lure!
    const hayXs = [565, 1340, 1740];
    for (const x of hayXs) {
      hidingSpots.push({ id: `hay-${x}`, kind: 'hay', x, y: GROUND_Y - 78, w: 108, h: 78 });
    }
    platforms.push(
      { x: 750, y: GROUND_Y - 140, w: 145, h: 24, kind: 'cart' },
      { x: 1490, y: GROUND_Y - 148, w: 150, h: 24, kind: 'cart' },
    );
    // Authentic outdoor Farmyard Stone Smokehouse Ember Pits
    ovens.push(
      { id: 'pit-1', x: 1120, y: GROUND_Y - 78, w: 116, h: 78, cycleOffset: 0.4, period: 3.1, style: 'smokepit' },
      { id: 'pit-2', x: 1650, y: GROUND_Y - 78, w: 116, h: 78, cycleOffset: 1.5, period: 3.0, style: 'smokepit' },
    );
    knifeSpawners.push(
      { x: 1210, y: 195, mode: 'arc', cooldown: 2.5, timer: 0.7 },
      { x: 1750, y: 190, mode: 'arc', cooldown: 2.4, timer: 0.6 },
    );
    gravySlicks.push({ x: 1255, y: GROUND_Y - 6, w: 110 });

    props.push(
      { kind: 'pumpkin', x: 245, scale: 1.15 },
      { kind: 'cornstalk', x: 355, scale: 1.05 },
      { kind: 'pumpkin', x: 710, scale: 0.95 },
      { kind: 'cornstalk', x: 1045, scale: 1.02 },
      { kind: 'pumpkin', x: 1865, scale: 1.15 },
    );

    const cornSpots = [
      { x: 385, y: GROUND_Y - 58, kind: 'corn' },
      { x: 475, y: GROUND_Y - 58, kind: 'corn' },
      { x: 822, y: GROUND_Y - 188, kind: 'cranberry' },
      { x: 1015, y: GROUND_Y - 64, kind: 'corn' },
      { x: 1178, y: GROUND_Y - 210, kind: 'cranberry' },
      { x: 1410, y: GROUND_Y - 110, kind: 'corn' },
      { x: 1565, y: GROUND_Y - 196, kind: 'corn' },
      { x: 1708, y: GROUND_Y - 210, kind: 'cranberry' },
      { x: 1880, y: GROUND_Y - 64, kind: 'corn' },
    ];
    cornSpots.forEach((c, i) => pickups.push({ id: `p0-${i}`, ...c, collected: false, bobOffset: i * 0.8 }));
  } else if (stageIndex === 1) {
    // Stage 2: Harvest Barn — cider barrels, cast-iron potbelly stoves, high timber rafters
    const barrelXs = [410, 960, 1520];
    for (const x of barrelXs) {
      hidingSpots.push({ id: `barrel-${x}`, kind: 'barrel', x, y: GROUND_Y - 86, w: 94, h: 86 });
    }
    platforms.push(
      { x: 550, y: GROUND_Y - 148, w: 165, h: 24, kind: 'rafter' },
      { x: 1100, y: GROUND_Y - 158, w: 168, h: 24, kind: 'rafter' },
      { x: 1640, y: GROUND_Y - 150, w: 145, h: 24, kind: 'rafter' },
    );
    ovens.push(
      { id: 'stove-1', x: 770, y: GROUND_Y - 124, w: 122, h: 124, cycleOffset: 0.2, period: 2.5, style: 'stove' },
      { id: 'stove-2', x: 1325, y: GROUND_Y - 124, w: 122, h: 124, cycleOffset: 1.2, period: 2.4, style: 'stove' },
    );
    knifeSpawners.push(
      { x: 830, y: 175, mode: 'arc', cooldown: 2.1, timer: 0.4 },
      { x: 1380, y: 170, mode: 'chop', cooldown: 2.1, timer: 0.6 },
      { x: 1760, y: 175, mode: 'arc', cooldown: 2.0, timer: 0.5 },
    );
    gravySlicks.push(
      { x: 635, y: GROUND_Y - 6, w: 115 },
      { x: 1180, y: GROUND_Y - 6, w: 120 },
    );
    props.push(
      { kind: 'sack', x: 245, scale: 1.05 },
      { kind: 'sack', x: 920, scale: 0.95 },
      { kind: 'sack', x: 1475, scale: 1.0 },
    );
    const barnCorn = [
      { x: 350, y: GROUND_Y - 58, kind: 'corn' },
      { x: 632, y: GROUND_Y - 196, kind: 'corn' },
      { x: 832, y: GROUND_Y - 236, kind: 'cranberry' },
      { x: 1045, y: GROUND_Y - 64, kind: 'corn' },
      { x: 1185, y: GROUND_Y - 208, kind: 'corn' },
      { x: 1386, y: GROUND_Y - 236, kind: 'cranberry' },
      { x: 1710, y: GROUND_Y - 198, kind: 'corn' },
      { x: 1840, y: GROUND_Y - 64, kind: 'corn' },
    ];
    barnCorn.forEach((c, i) => pickups.push({ id: `p1-${i}`, ...c, collected: false, bobOffset: i * 0.75 }));
  } else {
    // Stage 3: Farmhouse Kitchen — lengthPx=2160 so Freedom Window sits cleanly ahead of Roaster #2 (zero edge-clip on Roaster #1!)
    const crateXs = [330, 1295];
    for (const x of crateXs) {
      hidingSpots.push({ id: `crate-${x}`, kind: 'crate', x, y: GROUND_Y - 82, w: 102, h: 82 });
    }
    platforms.push(
      { x: 475, y: GROUND_Y - 142, w: 160, h: 26, kind: 'counter' },
      { x: 1100, y: GROUND_Y - 148, w: 155, h: 26, kind: 'counter' },
    );
    ovens.push(
      { id: 'roaster-1', x: 865, y: GROUND_Y - 134, w: 152, h: 134, cycleOffset: 0.25, period: 2.35, style: 'roaster' },
      { id: 'roaster-2', x: 1510, y: GROUND_Y - 134, w: 152, h: 134, cycleOffset: 1.15, period: 2.2, style: 'roaster' },
    );
    knifeSpawners.push(
      { x: 1125, y: 185, mode: 'arc', cooldown: 1.8, timer: 0.35 },
      { x: 1660, y: 180, mode: 'chop', cooldown: 1.8, timer: 0.7 },
    );
    gravySlicks.push(
      { x: 685, y: GROUND_Y - 6, w: 135 },
      { x: 1315, y: GROUND_Y - 6, w: 118 },
    );
    props.push(
      { kind: 'flour', x: 240, scale: 1.05 },
      { kind: 'copperpot', x: 665, scale: 1.05 },
      { kind: 'flour', x: 1052, scale: 0.98 },
    );
    const kitchenPickups = [
      { x: 555, y: GROUND_Y - 190, kind: 'corn' },
      { x: 750, y: GROUND_Y - 148, kind: 'corn' },
      { x: 942, y: GROUND_Y - 265, kind: 'cranberry' },
      { x: 1175, y: GROUND_Y - 196, kind: 'corn' },
      { x: 1586, y: GROUND_Y - 265, kind: 'cranberry' },
      { x: 1775, y: GROUND_Y - 96, kind: 'corn' },
    ];
    kitchenPickups.forEach((c, i) => pickups.push({ id: `p2-${i}`, ...c, collected: false, bobOffset: i * 0.9 }));
  }

  for (const oven of ovens) {
    oven.heatActive = true;
    oven.telegraphing = false;
    oven.flameIntensity = 0.9;
    oven.doorOpen = 0.85;
    oven.vaultAwarded = false;
  }

  return {
    meta,
    lengthPx,
    goalX: lengthPx - 165,
    hidingSpots,
    platforms,
    ovens,
    knifeSpawners,
    gravySlicks,
    pickups,
    props,
  };
}
