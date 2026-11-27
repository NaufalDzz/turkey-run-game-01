/**
 * Core configuration, autumn gouache palette, physics constants,
 * and stage metadata for GOBBLE BREAK: Great Thanksgiving Escape.
 * Native 16:10 (1280x800) storybook canvas.
 */

export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 800;
export const GROUND_Y = 656;
export const FIXED_DT = 1 / 60;
export const TOTAL_ESCAPE_METERS = 500;

export const PHYSICS = Object.freeze({
  gravity: 1920,
  flutterGravity: 420,
  flutterMaxFall: 155,
  runAccel: 2650,
  airAccel: 1750,
  maxRunSpeed: 385,
  dashSpeed: 780,
  dashDuration: 0.24,
  dashCooldown: 2.1,
  jumpVelocity: -735,
  coyoteTime: 0.14,
  jumpBufferTime: 0.15,
  groundFriction: 0.82,
  gravyFriction: 0.96,
  cluckCooldown: 3.0,
  invulnDuration: 1.55,
  maxLives: 3,
});

export const PALETTE = Object.freeze({
  ink: '#24140c',
  inkSoft: '#3d2416',
  parchment: '#fbf1dc',
  parchmentDark: '#ead4ac',
  amber: '#f59e0b',
  gold: '#fbbf24',
  goldBright: '#fde68a',
  sienna: '#b45309',
  burntOrange: '#c2410c',
  crimson: '#b91c1c',
  crimsonBright: '#ef4444',
  cranberry: '#9f1239',
  sage: '#3f6212',
  emerald: '#16a34a',
  teal: '#0f766e',
  steelLight: '#f8fafc',
  steelMid: '#94a3b8',
  steelDark: '#475569',
  ovenGlow: '#ff6b1a',
  ovenCore: '#fff3a1',
  hudBg: '#24140c',
  hudBorder: '#d97706',
});

export const STAGES = Object.freeze([
  {
    id: 0,
    index: 1,
    code: 'farmyard',
    name: 'GOLDEN FARMYARD',
    subtitle: 'Autumn Maples & Hay Bale Cover',
    startMeter: 0,
    endMeter: 170,
    lengthPx: 2140,
    farmerBaseSpeed: 205,
    farmerChaseSpeed: 292,
    farmerVisionRange: 345,
    knifeInterval: 3.0,
    hideKind: 'hay',
    hazardKind: 'smokepit',
    accentColor: '#d97706',
    goalLabel: 'BARN DOOR',
  },
  {
    id: 1,
    index: 2,
    code: 'barn',
    name: 'HARVEST BARN',
    subtitle: 'Timber Rafters & Cider Barrels',
    startMeter: 170,
    endMeter: 340,
    lengthPx: 2080,
    farmerBaseSpeed: 232,
    farmerChaseSpeed: 318,
    farmerVisionRange: 380,
    knifeInterval: 2.3,
    hideKind: 'barrel',
    hazardKind: 'stove',
    accentColor: '#b45309',
    goalLabel: 'KITCHEN DOOR',
  },
  {
    id: 2,
    index: 3,
    code: 'kitchen',
    name: 'FARMHOUSE KITCHEN',
    subtitle: 'Roaring Ovens & Gleaming Knives',
    startMeter: 340,
    endMeter: 500,
    lengthPx: 2160,
    farmerBaseSpeed: 252,
    farmerChaseSpeed: 342,
    farmerVisionRange: 420,
    knifeInterval: 1.75,
    hideKind: 'crate',
    hazardKind: 'roaster',
    accentColor: '#b91c1c',
    goalLabel: 'FREEDOM WINDOW',
  },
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
    { speaker: 'BARNABY', role: 'turkey', line: 'GOBBLE OVER HERE, FARMER!' },
  ],
  vault: [
    { speaker: 'BARNABY', role: 'turkey', line: 'TOO HOT FOR THIS BIRD!' },
    { speaker: 'BARNABY', role: 'turkey', line: 'NOT ON THE MENU!' },
  ],
  hit: [
    { speaker: 'BARNABY', role: 'turkey', line: 'MY TAIL FEATHERS!!' },
    { speaker: 'FARMER JED', role: 'farmer', line: 'ALMOST GOTCHA, BARNABY!' },
  ],
});

export function createSeededRng(seed) {
  let state = seed >>> 0;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
