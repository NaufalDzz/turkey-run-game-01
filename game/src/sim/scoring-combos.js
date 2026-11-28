/**
 * 4-step Momentum Escalation Ladder (STEALTH x1 -> NIMBLE x2 -> UNPLUCKED x4 -> UNCARVED! x8),
 * per-stage score tracking for the end-ledger bar chart, and run grade computation.
 */

export const MOMENTUM_TIERS = Object.freeze([
  { minCombo: 1, mult: 1, label: 'STEALTH', tag: 'x1', color: '#78716c', bg: '#29201a' },
  { minCombo: 2, mult: 2, label: 'NIMBLE', tag: 'x2', color: '#d97706', bg: '#451a03' },
  { minCombo: 4, mult: 4, label: 'UNPLUCKED', tag: 'x4', color: '#ea580c', bg: '#5a1e07' },
  { minCombo: 6, mult: 8, label: 'UNCARVED!', tag: 'x8', color: '#f5be41', bg: '#7f1d1d' },
]);

export function getMomentumTier(combo) {
  for (let i = MOMENTUM_TIERS.length - 1; i >= 0; i--) {
    if (combo >= MOMENTUM_TIERS[i].minCombo) return MOMENTUM_TIERS[i];
  }
  return MOMENTUM_TIERS[0];
}

export function createRunStats() {
  return {
    elapsedSec: 0,
    knivesDodged: 0,
    ovensVaulted: 0,
    decoysUsed: 0,
    stealthSaves: 0,
    matesFreed: 0,
    gambitsResolved: 0,
    lootCollected: 0,
    rafterTime: 0,
    maxCombo: 1,
    perksPicked: 0,
    stageScores: [0, 0, 0, 0, 0, 0],
    stageCleared: [false, false, false, false, false, false],
  };
}

export function computeEscapeGrade(score, escaped, lives, stats) {
  if (!escaped) {
    if (score >= 12000) return { grade: 'B', title: 'FOUGHT TO THE KITCHEN' };
    if (score >= 5000) return { grade: 'C', title: 'NARROW ROASTER CALL' };
    return { grade: 'D', title: 'STUFFED TOO SOON' };
  }
  const styleBonus = stats.ovensVaulted * 2 + stats.knivesDodged + stats.gambitsResolved * 4 + lives * 5;
  if (score >= 22000 || (lives >= 3 && styleBonus >= 22)) {
    return { grade: 'S', title: 'MASTER OF THE BARNYARD' };
  }
  if (score >= 14000) return { grade: 'A', title: 'UNCATCHABLE STRUTTER' };
  return { grade: 'B', title: 'CLEAN AUTUMN GETAWAY' };
}
