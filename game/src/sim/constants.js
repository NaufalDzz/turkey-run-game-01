/**
 * Core configuration, 2.5D diorama tier heights, autumn storybook palette,
 * physics constants, and comic dialogue bank for GOBBLE BREAK III.
 */

export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 800;
export const GROUND_Y = 640;
export const MID_TIER_Y = 486;
export const HIGH_TIER_Y = 336;
export const FIXED_DT = 1 / 60;
export const TOTAL_ESCAPE_METERS = 1200;

export const PLAYFIELD = Object.freeze({
  leftRailEnd: 230,
  rightRailStart: 1050,
  topBarHeight: 58,
  bottomConsoleY: 702,
});

export const PHYSICS = Object.freeze({
  gravity: 1920,
  flutterGravity: 390,
  flutterMaxFall: 145,
  runAccel: 2800,
  airAccel: 1880,
  maxRunSpeed: 405,
  dashSpeed: 820,
  dashDuration: 0.25,
  dashCooldown: 1.9,
  jumpVelocity: -765,
  coyoteTime: 0.14,
  jumpBufferTime: 0.15,
  groundFriction: 0.82,
  gravyFriction: 0.96,
  cluckCooldown: 2.7,
  invulnDuration: 1.55,
  maxLives: 3,
});

export const PALETTE = Object.freeze({
  walnut: '#1a110b',
  walnutMid: '#2a1a11',
  walnutLight: '#3d2517',
  parchment: '#f6ebd4',
  parchmentDim: '#e8d7b5',
  ink: '#21130b',
  inkSoft: '#4f3524',
  brass: '#d99b38',
  gold: '#f5be41',
  goldBright: '#fef0a8',
  ember: '#ef4444',
  crimson: '#b91c1c',
  emerald: '#15803d',
  emeraldBright: '#4ade80',
  amber: '#d97706',
});

export const DIALOGUE_LINES = Object.freeze({
  spotted: [
    { speaker: 'FARMER JED', role: 'farmer', line: 'GET BACK IN THAT ROASTER!' },
    { speaker: 'FARMER JED', role: 'farmer', line: 'GRAVY IS ALREADY SIMMERIN\'!' },
    { speaker: 'CHEF MARTHA', role: 'martha', line: 'OVEN\'S AT 425 — CATCH THAT BIRD!' },
  ],
  suspicious: [
    { speaker: 'FARMER JED', role: 'farmer', line: 'WHOA... DID THAT HAY BALE CLUCK?' },
    { speaker: 'FARMER JED', role: 'farmer', line: 'BUSTER, SNIFF BEHIND THEM BARRELS!' },
  ],
  gambit: [
    { speaker: 'CHEF MARTHA', role: 'martha', line: 'DINNER BELL RANG — SEAL THE PORCH!' },
    { speaker: 'FARMER JED', role: 'farmer', line: 'NOWHERE LEFT TO RUN, BARNABY!' },
  ],
  rescue: [
    { speaker: 'COOP MATE PIP', role: 'turkey', line: 'FREEDOM! I\'LL DISTRACT MARTHA!' },
  ],
  hit: [
    { speaker: 'BARNABY', role: 'turkey', line: 'WATCH THE TAIL FEATHERS!!' },
    { speaker: 'FARMER JED', role: 'farmer', line: 'ALMOST STUFFED YA THAT TIME!' },
  ],
});

export function formatClockTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
