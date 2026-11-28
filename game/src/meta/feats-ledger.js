/**
 * 16 Unlockable Escape Feats with crisp non-truncating medal names & persistent localStorage ledger.
 */

const STORAGE_KEY = 'gobble_break_v3_records';

export const ESCAPE_FEATS = Object.freeze([
  { id: 'first-cluck', name: 'DECOY', check: (s) => s.decoysUsed >= 1 },
  { id: 'decoy-ace', name: 'LURE ACE', check: (s) => s.decoysUsed >= 4 },
  { id: 'hearth-jumper', name: 'OVEN HOP', check: (s) => s.ovensVaulted >= 1 },
  { id: 'oven-master', name: 'FIREPROOF', check: (s) => s.ovensVaulted >= 6 },
  { id: 'blade-dancer', name: 'BLADE ACE', check: (s) => s.knivesDodged >= 4 },
  { id: 'steel-ghost', name: 'UNCARVED', check: (s) => s.knivesDodged >= 9 },
  { id: 'hay-ghost', name: 'HAY GHOST', check: (s) => s.stealthSaves >= 1 },
  { id: 'rafter-runner', name: 'RAFTERS', check: (s) => s.rafterTime >= 1.5 },
  { id: 'coop-hero', name: 'RESCUER', check: (s) => s.matesFreed >= 1 },
  { id: 'flock-leader', name: 'FLOCK HERO', check: (s) => s.matesFreed >= 3 },
  { id: 'bold-gambit', name: 'GAMBIT', check: (s) => s.gambitsResolved >= 1 },
  { id: 'gambit-king', name: 'HIGH STAKE', check: (s) => s.gambitsResolved >= 4 },
  { id: 'uncarved-8x', name: 'STREAK x8', check: (s) => s.maxCombo >= 8 },
  { id: 'harvest-feast', name: 'CORN THIEF', check: (s) => s.lootCollected >= 8 },
  { id: 'unscathed', name: 'UNPLUCKED', check: (_s, esc, lives) => esc && lives >= 3 },
  { id: 'freedom-run', name: '6-STAGE', check: (_s, esc, _l, stg) => esc && stg >= 6 },
]);

function defaultRecords() {
  return { bestScore: 0, totalEscapes: 0, runsPlayed: 0, bestSeed: 1127, unlockedFeats: [] };
}

export function loadEscapeRecords() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultRecords();
    const p = JSON.parse(raw);
    return {
      bestScore: Number(p.bestScore) || 0,
      totalEscapes: Number(p.totalEscapes) || 0,
      runsPlayed: Number(p.runsPlayed) || 0,
      bestSeed: Number(p.bestSeed) || 1127,
      unlockedFeats: Array.isArray(p.unlockedFeats) ? p.unlockedFeats : [],
    };
  } catch { return defaultRecords(); }
}

export function evaluateRunFeats(stats, escaped, lives, stagesCleared) {
  return ESCAPE_FEATS.filter((f) => f.check(stats, escaped, lives, stagesCleared)).map((f) => f.id);
}

export function recordRunResult(score, stats, escaped, lives, stagesCleared, seed) {
  const rec = loadEscapeRecords();
  const isNewBest = score > rec.bestScore;
  rec.runsPlayed += 1;
  if (isNewBest) { rec.bestScore = score; rec.bestSeed = seed; }
  if (escaped) rec.totalEscapes += 1;
  const earnedThisRun = evaluateRunFeats(stats, escaped, lives, stagesCleared);
  const featSet = new Set(rec.unlockedFeats);
  for (const id of earnedThisRun) featSet.add(id);
  rec.unlockedFeats = Array.from(featSet);
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(rec)); } catch {}
  return { ...rec, isNewBest, earnedThisRun };
}
