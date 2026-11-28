/**
 * 6 Escalating Thanksgiving Campaign Stages (1,200m total escape).
 */

import { GROUND_Y, HIGH_TIER_Y, MID_TIER_Y } from '../sim/constants.js';

const STAGE_DEFS = [
  ['coop-yard', 'COOP YARD', 'COOP YARD', 'Dawn Frost · Hay Cover', 2050, 65, 196, 280, 340, 2.9, '#d97706', 'PUMPKIN GATE', 'Clover', ['jed'], 1180, ['Patrolling Farmer Jed + lantern cone', 'Outdoor smokehouse ember bursts']],
  ['pumpkin-patch', 'PUMPKIN PATCH', 'PUMPKIN PATCH', 'Golden Hour · Buster', 2100, 62, 212, 296, 360, 2.5, '#ea580c', 'BARN DOORS', 'Maple', ['jed', 'buster'], 1200, ['Hound Buster tracks floor scent trails', 'Climb hay wagons to break scent']],
  ['cider-barn', 'CIDER BARN', 'CIDER BARN', 'Oak Rafters · Barrels', 2150, 60, 226, 310, 375, 2.2, '#b45309', 'CELLAR HATCH', 'Hazel', ['jed', 'buster'], 1220, ['Potbelly stoves + thrown carving knives', 'High timber rafters bypass patrols']],
  ['smoke-cellar', 'SMOKE CELLAR', 'SMOKE CELLAR', 'Stone Arches · Martha', 2150, 56, 238, 322, 390, 1.95, '#9a3412', 'PREP STAIRS', 'Acorn', ['jed', 'martha', 'buster'], 1160, ['Chef Martha guards ovens w/ knife volleys', 'Gravy slicks + brine steam updrafts']],
  ['prep-hall', 'BUTCHER PREP HALL', 'PREP HALL', 'Cleaver Racks · 3 Hunters', 2200, 52, 248, 334, 405, 1.75, '#991b1b', 'KITCHEN ARCH', 'Bramble', ['jed', 'martha', 'buster'], 1140, ['Overhead cleaver racks + 425°F roasters', 'Jed, Martha & Buster coordinate pursuit']],
  ['grand-kitchen', 'GRAND KITCHEN', 'GRAND KITCHEN', '425°F Ovens · Knives', 2240, 48, 256, 346, 420, 1.55, '#b91c1c', 'PORCH WINDOW', 'Pip', ['jed', 'martha', 'buster'], 700, ['Blazing 425°F cast-iron roaster surge', 'All 3 hunters + spinning knives + Dinner Bell']],
];

export const CAMPAIGN_STAGES = Object.freeze(STAGE_DEFS.map(([code, name, shortName, subtitle, lengthPx, dinnerClockSec, farmerBaseSpeed, farmerChaseSpeed, farmerVisionRange, knifeInterval, accentColor, goalLabel, coopMateName, hunterRoster, gambitTriggerX, threatNotes], id) => ({
  id, index: id + 1, code, name, shortName, subtitle, startMeter: id * 200, endMeter: (id + 1) * 200,
  lengthPx, dinnerClockSec, farmerBaseSpeed, farmerChaseSpeed, farmerVisionRange, knifeInterval,
  accentColor, goalLabel, coopMateName, hunterRoster, marthaStartX: id === 5 ? 1060 : 1140, gambitTriggerX, threatNotes,
})));

export function buildCampaignStage(idx, rng) {
  const meta = CAMPAIGN_STAGES[Math.max(0, Math.min(5, idx))], id = meta.id;
  const jit = () => (rng ? Math.round((rng.next() - 0.5) * 20) : 0);
  const coverKind = id <= 1 ? 'hay' : id === 2 ? 'barrel' : id === 3 ? 'cask' : 'crate';
  const ovenKind = id <= 1 ? 'smokehouse' : id === 2 ? 'stove' : id === 3 ? 'brazier' : 'roaster';
  const platKind = id <= 2 ? 'timber' : id === 3 ? 'stone' : 'butcher';

  return {
    meta, clock: 0, lengthPx: meta.lengthPx, goalX: meta.lengthPx - 120,
    platforms: [
      { x: 420, y: MID_TIER_Y, w: 185, h: 24, tier: 2, kind: platKind }, { x: 640, y: HIGH_TIER_Y, w: 210, h: 20, tier: 3, kind: 'rafter' },
      { x: 960, y: MID_TIER_Y, w: 190, h: 24, tier: 2, kind: platKind }, { x: 1210, y: HIGH_TIER_Y, w: 220, h: 20, tier: 3, kind: 'rafter' },
      { x: 1470, y: MID_TIER_Y, w: 195, h: 24, tier: 2, kind: platKind }, { x: 1730, y: HIGH_TIER_Y + 18, w: 175, h: 20, tier: 3, kind: 'rafter' },
    ],
    hidingSpots: [350, 1120, 1640].map((x) => ({ x, y: GROUND_Y - 76, w: 94, h: 76, kind: coverKind })),
    ovens: [[750, 0.4, 3.3], [1320, 1.6, 3.1], [1810, 0.9, 2.9]].map(([x, phase, cycle]) => ({ x, w: 142, h: 108, phase, cycle, kind: ovenKind, blasting: false, warning: false, flameIntensity: 0.75, vaulted: false })),
    knifeSpawners: id === 0 ? [] : [
      { x: 860, y: 124, interval: meta.knifeInterval + 0.35, offset: 0.35, vx: -85 },
      { x: 1420, y: 124, interval: meta.knifeInterval, offset: 0.85, vx: -105 },
      ...(id >= 3 ? [{ x: 1860, y: 124, interval: meta.knifeInterval, offset: 0.55, vx: -115 }] : []),
    ],
    gravySlicks: id >= 3 ? [{ x: 590, w: 120 }, { x: 1190, w: 125 }] : [],
    steamVents: id >= 2 ? [{ x: 620, y: GROUND_Y, h: 280, phase: 0.4, active: true }, { x: 1180, y: GROUND_Y, h: 280, phase: 1.8, active: false }] : [],
    cages: [{ x: 472, y: MID_TIER_Y - 62, w: 66, h: 62, name: meta.coopMateName, freed: false, escapeTimer: 0 }],
    pickups: [
      [500 + jit(), MID_TIER_Y - 38, 'corn'], [740, HIGH_TIER_Y - 34, 'cranberry'], [830, GROUND_Y - 175, 'corn'],
      [1050 + jit(), MID_TIER_Y - 38, 'cranberry'], [1310, HIGH_TIER_Y - 34, 'corn'], [1550 + jit(), MID_TIER_Y - 38, 'cranberry'], [1810, HIGH_TIER_Y - 26, 'corn'],
    ].map(([x, y, kind]) => ({ x, y, kind, collected: false })),
  };
}
