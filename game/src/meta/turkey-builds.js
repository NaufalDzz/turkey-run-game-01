/**
 * Three distinct playable Turkey Builds selectable on the Title Screen,
 * each with real movement, stealth, stamina, and plumage differences.
 */

export const TURKEY_BUILDS = Object.freeze([
  {
    id: 'barnaby',
    name: 'BARNABY',
    title: 'Nimble Strutter',
    tagline: '+12% Dash · Balanced Vault',
    colorBody: '#92400e',
    colorWing: '#b45309',
    colorHead: '#2563eb',
    accent: '#d97706',
    speedScale: 1.04,
    jumpScale: 1.02,
    dashCdScale: 0.88,
    stealthScale: 1.0,
    flutterScale: 1.0,
    decoyBonus: 1.0,
    startRefit: 'greased-plumes',
  },
  {
    id: 'pip',
    name: 'PIP',
    title: 'Shadow Bantam',
    tagline: '-30% Scent · Longer Decoy',
    colorBody: '#57534e',
    colorWing: '#78716c',
    colorHead: '#0284c7',
    accent: '#0d9488',
    speedScale: 1.0,
    jumpScale: 1.0,
    dashCdScale: 1.0,
    stealthScale: 0.72,
    flutterScale: 1.08,
    decoyBonus: 1.35,
    startRefit: 'spice-cloak',
  },
  {
    id: 'goliath',
    name: 'GOLIATH',
    title: 'Copper Glider',
    tagline: '+18% Flutter · +1 Feather Life',
    colorBody: '#9a3412',
    colorWing: '#c2410c',
    colorHead: '#1d4ed8',
    accent: '#b91c1c',
    speedScale: 0.96,
    jumpScale: 1.08,
    dashCdScale: 1.05,
    stealthScale: 1.08,
    flutterScale: 1.32,
    decoyBonus: 1.0,
    bonusLife: 1,
    startRefit: 'hearth-hopper',
  },
]);

export function getTurkeyBuild(id) {
  return TURKEY_BUILDS.find((b) => b.id === id) || TURKEY_BUILDS[0];
}
