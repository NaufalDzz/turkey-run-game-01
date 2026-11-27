/**
 * Core configuration, warm autumn palette, physics tuning,
 * and 4 escalating Thanksgiving escape stages (800m run).
 */

export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 800;
export const GROUND_Y = 656;
export const FIXED_DT = 1 / 60;
export const TOTAL_ESCAPE_METERS = 800;

export const PHYSICS = Object.freeze({
  gravity: 1900, flutterGravity: 400, flutterMaxFall: 150,
  runAccel: 2720, airAccel: 1820, maxRunSpeed: 392,
  dashSpeed: 790, dashDuration: 0.25, dashCooldown: 2.0,
  jumpVelocity: -745, coyoteTime: 0.14, jumpBufferTime: 0.15,
  groundFriction: 0.82, gravyFriction: 0.96,
  cluckCooldown: 2.9, invulnDuration: 1.55, maxLives: 3,
});

export const PALETTE = Object.freeze({
  ink: '#26140b', parchment: '#faf0d7', gold: '#f6bd42', goldBright: '#fef0a8',
  hudBorder: '#c98229',
});

export const STAGES = Object.freeze([
  { id: 0, index: 1, code: 'pumpkin-yard', name: 'PUMPKIN YARD', shortName: 'PUMPKIN YARD', subtitle: 'Golden Maples · Hay Bale Cover', startMeter: 0, endMeter: 200, lengthPx: 2140, farmerBaseSpeed: 202, farmerChaseSpeed: 286, farmerVisionRange: 350, knifeInterval: 3.1, accentColor: '#d97706', goalLabel: 'BARN GATE' },
  { id: 1, index: 2, code: 'harvest-barn', name: 'HARVEST BARN', shortName: 'HARVEST BARN', subtitle: 'Timber Rafters · Cider Barrels', startMeter: 200, endMeter: 400, lengthPx: 2080, farmerBaseSpeed: 224, farmerChaseSpeed: 308, farmerVisionRange: 375, knifeInterval: 2.5, accentColor: '#b45309', goalLabel: 'CELLAR DOOR' },
  { id: 2, index: 3, code: 'smoke-cellar', name: 'SMOKE CELLAR', shortName: 'SMOKE CELLAR', subtitle: 'Lantern Cones · Brine Braziers', startMeter: 400, endMeter: 600, lengthPx: 2100, farmerBaseSpeed: 240, farmerChaseSpeed: 326, farmerVisionRange: 400, knifeInterval: 2.1, accentColor: '#9a3412', goalLabel: 'KITCHEN STAIRS' },
  { id: 3, index: 4, code: 'farmhouse-kitchen', name: 'FARMHOUSE KITCHEN', shortName: 'KITCHEN', subtitle: '425°F Ovens · Carving Knives', startMeter: 600, endMeter: 800, lengthPx: 2200, farmerBaseSpeed: 254, farmerChaseSpeed: 344, farmerVisionRange: 425, knifeInterval: 1.75, accentColor: '#b91c1c', goalLabel: 'FREEDOM WINDOW' },
]);

export const DIALOGUE_LINES = Object.freeze({
  spotted: [
    { speaker: 'FARMER JED', role: 'farmer', line: 'GET BACK IN THAT ROASTER!' },
    { speaker: 'FARMER JED', role: 'farmer', line: 'GRAVY IS ALREADY SIMMERIN\'!' },
    { speaker: 'FARMER JED', role: 'farmer', line: 'HERE TURKEY, TURKEY, TURKEY!' },
  ],
  suspicious: [
    { speaker: 'FARMER JED', role: 'farmer', line: 'WHOA... DID THAT HAY BALE JUST CLUCK?' },
    { speaker: 'FARMER JED', role: 'farmer', line: 'I HEAR FEATHERS RUSTLIN\' OVER THERE!' },
  ],
  cluck: [
    { speaker: 'BARNABY', role: 'turkey', line: 'NOT ON THE MENU, JED!' },
    { speaker: 'BARNABY', role: 'turkey', line: 'TRY PUMPKIN PIE THIS YEAR!' },
  ],
  hit: [
    { speaker: 'BARNABY', role: 'turkey', line: 'MY TAIL FEATHERS!!' },
    { speaker: 'FARMER JED', role: 'farmer', line: 'ALMOST GOTCHA, BARNABY!' },
  ],
});

export function formatClockTime(sec) {
  const w = Math.max(0, Math.floor(sec));
  return `${Math.floor(w / 60)}:${String(w % 60).padStart(2, '0')}`;
}
