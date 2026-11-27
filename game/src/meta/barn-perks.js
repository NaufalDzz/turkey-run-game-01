/**
 * Between-stage tactical Barn Perks system:
 * players draft 1 of 3 escape perks between stages, creating
 * distinct stealth, dash, vault, and scoring builds across runs.
 */

export const BARN_PERKS = Object.freeze([
  {
    id: 'greased-plumes',
    name: 'GREASED PLUMES',
    short: 'DASH+',
    tag: 'MOBILITY',
    color: '#d97706',
    desc: 'Feather Dash cools 30% faster & boosts dash distance.',
  },
  {
    id: 'echo-cluck',
    name: 'ECHO CLUCK',
    short: 'ECHO',
    tag: 'STEALTH',
    color: '#15803d',
    desc: 'Cluck Decoys lure Farmer Jed 45% longer with wider ripples.',
  },
  {
    id: 'hearth-hopper',
    name: 'HEARTH HOPPER',
    short: 'VAULT+',
    tag: 'DARING',
    color: '#c2410c',
    desc: 'Oven Vaults score +50% points & refresh Wing Flutter.',
  },
  {
    id: 'swift-flutter',
    name: 'SWIFT FLUTTER',
    short: 'GLIDE+',
    tag: 'AIR',
    color: '#0f766e',
    desc: 'Longer Wing-Flutter glide stamina & higher jump arc.',
  },
  {
    id: 'cranberry-magnet',
    name: 'HARVEST MAGNET',
    short: 'LOOT+',
    tag: 'SCORE',
    color: '#9f1239',
    desc: 'Wider Corn & Cranberry pickup radius + longer combo timer.',
  },
  {
    id: 'iron-feathers',
    name: 'IRON FEATHERS',
    short: 'SHIELD',
    tag: 'DEFENSE',
    color: '#4338ca',
    desc: 'Restore +1 Feather Life & extend post-hit grace window.',
  },
]);

export function buildPerkDraft(activePerkIds, stageIndex) {
  const remaining = BARN_PERKS.filter((p) => !activePerkIds.includes(p.id));
  const pool = remaining.length >= 3 ? remaining : BARN_PERKS;
  const offset = (stageIndex * 2) % pool.length;
  const picks = [];
  for (let i = 0; i < 3; i++) {
    picks.push(pool[(offset + i) % pool.length]);
  }
  return picks;
}

export function getPerkModifiers(activePerkIds) {
  const has = (id) => activePerkIds.includes(id);
  return {
    dashCooldownScale: has('greased-plumes') ? 0.7 : 1.0,
    dashSpeedScale: has('greased-plumes') ? 1.15 : 1.0,
    decoyDurationScale: has('echo-cluck') ? 1.45 : 1.0,
    decoyCooldownScale: has('echo-cluck') ? 0.78 : 1.0,
    ovenVaultBonus: has('hearth-hopper') ? 1.5 : 1.0,
    flutterDrainScale: has('swift-flutter') ? 0.65 : 1.0,
    jumpScale: has('swift-flutter') ? 1.07 : 1.0,
    pickupRadius: has('cranberry-magnet') ? 76 : 46,
    comboDuration: has('cranberry-magnet') ? 5.8 : 4.4,
    invulnScale: has('iron-feathers') ? 1.35 : 1.0,
  };
}
