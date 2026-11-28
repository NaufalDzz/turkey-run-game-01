/**
 * 18 Barn Refits across 3 Synergy Sets (PLUMAGE, SHADOW, TRICKERY).
 */

export const SYNERGY_SETS = Object.freeze({
  plumage: { id: 'plumage', label: 'PLUMAGE', color: '#d97706', bonus2: '+10% Vault Pts', bonus4: '+20% Air Glide' },
  shadow: { id: 'shadow', label: 'SHADOW', color: '#0f766e', bonus2: '-25% Hound Scent', bonus4: 'Wide Hide Snap' },
  trickery: { id: 'trickery', label: 'TRICKERY', color: '#b91c1c', bonus2: '+25% Decoy Time', bonus4: '+600 Gambit Pts' },
});

const RAW = [
  ['greased-plumes', 'plumage', 'GREASED PLUMES', 'PLUMES+', 'dash', 'Dash CD -25% & +14% burst speed', 'DASH -25% CD'],
  ['hearth-hopper', 'plumage', 'HEARTH HOPPER', 'HEARTH+', 'oven', 'Oven vaults pay +50% & refill glide', '+50% VAULT'],
  ['rafter-talons', 'plumage', 'RAFTER TALONS', 'TALONS+', 'jump', '+10% jump height for high rafters', '+10% JUMP'],
  ['thermal-down', 'plumage', 'THERMAL DOWN', 'GLIDE+', 'glide', 'Wing-flutter lasts +40% longer', '+40% FLUTTER'],
  ['iron-feathers', 'plumage', 'IRON FEATHERS', 'HEART+', 'life', '+1 Feather Life & +30% hit recovery', '+1 LIFE'],
  ['tailwind-sprint', 'plumage', 'TAILWIND SPRINT', 'SPEED+', 'dash', '+10% top run speed across all tiers', '+10% SPEED'],
  ['spice-cloak', 'shadow', 'SPICE CLOAK', 'SCENT-', 'stealth', 'Buster loses scent trail 45% faster', '-45% SCENT'],
  ['quiet-claws', 'shadow', 'QUIET CLAWS', 'SILENT', 'stealth', 'Farmer Jed sight cone fills 30% slower', '-30% ALERT'],
  ['hay-camouflage', 'shadow', 'HAY CAMOUFLAGE', 'COVER+', 'hide', 'Hide in hay, barrels & crates +35% wider', '+35% COVER'],
  ['cellar-eyes', 'shadow', 'CELLAR EYES', 'DODGE+', 'knife', 'Close-call knife dodges pay +40% pts', '+40% DODGE'],
  ['gravy-skates', 'shadow', 'GRAVY SKATES', 'SKATE+', 'dash', 'Gravy slicks boost speed safely', 'GRAVY BOOST'],
  ['porch-shadow', 'shadow', 'PORCH SHADOW', 'COMBO+', 'stealth', 'Momentum streak lasts +2.5s longer', '+2.5s COMBO'],
  ['echo-cluck', 'trickery', 'ECHO CLUCK', 'CLUCK+', 'decoy', 'Decoys lure Jed & Buster +50% longer', '+50% LURE'],
  ['acorn-ricochet', 'trickery', 'ACORN RICOCHET', 'DECOY-', 'decoy', 'Cluck Decoy cooldown cut by 30%', '-30% DECOY CD'],
  ['harvest-magnet', 'trickery', 'HARVEST MAGNET', 'LOOT+', 'loot', 'Pulls corn & berries from 2.2x range', '2.2x MAGNET'],
  ['baster-feint', 'trickery', 'BASTER FEINT', 'GAMBIT+', 'gambit', 'All Dinner Gambits award +600 bonus', '+600 GAMBIT'],
  ['coop-key', 'trickery', 'COOP SKELETON KEY', 'RESCUE+', 'key', 'Freeing coop mates pays +800 bonus', '+800 RESCUE'],
  ['roaster-vent', 'trickery', 'ROASTER VENT', 'HEAT-', 'oven', '425°F ovens cool down 25% faster', '-25% OVEN'],
];

export const BARN_REFITS = Object.freeze(RAW.map(([id, set, name, short, icon, desc, stat]) => ({ id, set, name, short, icon, desc, stat })));
export function getRefitById(id) { return BARN_REFITS.find((r) => r.id === id) || BARN_REFITS[0]; }

export function countSynergies(ids) {
  const c = { plumage: 0, shadow: 0, trickery: 0 };
  for (const id of ids) { const r = getRefitById(id); if (r && c[r.set] !== undefined) c[r.set]++; }
  return c;
}

export function buildRefitDraft(ids, stgIdx, rng) {
  const pool = BARN_REFITS.filter((r) => !ids.includes(r.id)), out = [];
  for (const k of ['plumage', 'trickery', 'shadow']) {
    const a = pool.filter((r) => r.set === k);
    if (a.length) out.push(a[rng ? rng.int(0, a.length - 1) : (stgIdx % a.length)]);
  }
  while (out.length < 3) { const fb = pool.find((r) => !out.includes(r)); if (!fb) break; out.push(fb); }
  return out;
}

export function computeRefitModifiers(ids, b) {
  const has = (id) => ids.includes(id), syn = countSynergies(ids);
  return {
    speedScale: (b.speedScale || 1) * (has('tailwind-sprint') ? 1.1 : 1),
    jumpScale: (b.jumpScale || 1) * (has('rafter-talons') ? 1.1 : 1),
    dashCdScale: (b.dashCdScale || 1) * (has('greased-plumes') ? 0.75 : 1),
    dashSpeedScale: has('greased-plumes') ? 1.14 : 1,
    flutterScale: (b.flutterScale || 1) * (has('thermal-down') ? 1.4 : 1) * (syn.plumage >= 4 ? 1.2 : 1),
    scentScale: (b.stealthScale || 1) * (has('spice-cloak') ? 0.55 : 1) * (syn.shadow >= 2 ? 0.75 : 1),
    alertFillScale: has('quiet-claws') ? 0.7 : 1,
    coverRangeScale: (has('hay-camouflage') ? 1.35 : 1) * (syn.shadow >= 4 ? 1.2 : 1),
    decoyDurScale: (b.decoyBonus || 1) * (has('echo-cluck') ? 1.5 : 1) * (syn.trickery >= 2 ? 1.25 : 1),
    decoyCdScale: has('acorn-ricochet') ? 0.7 : 1,
    ovenVaultBonus: (has('hearth-hopper') ? 1.5 : 1) * (syn.plumage >= 2 ? 1.1 : 1),
    knifeDodgeBonus: has('cellar-eyes') ? 1.4 : 1,
    pickupRadius: has('harvest-magnet') ? 105 : 48,
    comboDuration: has('porch-shadow') ? 7.2 : 4.8,
    gambitBonus: (has('baster-feint') ? 600 : 0) + (syn.trickery >= 4 ? 600 : 0),
    rescueBonus: has('coop-key') ? 800 : 350,
    invulnScale: has('iron-feathers') ? 1.3 : 1,
    gravyBoost: has('gravy-skates'),
    ovenCoolScale: has('roaster-vent') ? 0.75 : 1,
    synergies: syn,
  };
}
