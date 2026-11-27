/**
 * Persistent local run records, stage mastery stars & unlockable Escape Feats
 * (localStorage only; zero cookies, zero network requests).
 */

const STORAGE_KEY = 'gobble_break_records_v2';

export const ESCAPE_FEATS = Object.freeze([
  { id: 'decoy', label: 'DECOY TRICKSTER', desc: 'Lure Jed 2+ times' },
  { id: 'vaulter', label: 'HEARTH VAULTER', desc: 'Vault 4+ ovens' },
  { id: 'dancer', label: 'BLADE DANCER', desc: 'Dodge 5+ knives' },
  { id: 'perkmaster', label: 'BARN TACTICIAN', desc: 'Draft 2+ Perks' },
  { id: 'unscathed', label: 'UNSCATHED BIRD', desc: 'Escape w/ 3 Lives' },
  { id: 'hero', label: '800M SURVIVOR', desc: 'Reach Freedom' },
]);

export function loadEscapeRecords() {
  const fallback = {
    bestScore: 0,
    bestTimeSec: null,
    escapes: 0,
    stagesClearedMax: 0,
    unlockedFeats: [],
  };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return {
      bestScore: Number.isFinite(parsed.bestScore) ? parsed.bestScore : 0,
      bestTimeSec: Number.isFinite(parsed.bestTimeSec) ? parsed.bestTimeSec : null,
      escapes: Number.isFinite(parsed.escapes) ? parsed.escapes : 0,
      stagesClearedMax: Number.isFinite(parsed.stagesClearedMax) ? parsed.stagesClearedMax : 0,
      unlockedFeats: Array.isArray(parsed.unlockedFeats) ? parsed.unlockedFeats : [],
    };
  } catch {
    return fallback;
  }
}

export function recordRunResult(score, stats, escaped, livesRemaining, stagesCleared) {
  const current = loadEscapeRecords();
  const feats = new Set(current.unlockedFeats);

  if (stats.decoysUsed >= 2) feats.add('decoy');
  if (stats.ovensVaulted >= 4) feats.add('vaulter');
  if (stats.knivesDodged >= 5) feats.add('dancer');
  if (stats.perksPicked >= 2) feats.add('perkmaster');
  if (escaped && livesRemaining >= 3) feats.add('unscathed');
  if (escaped) feats.add('hero');

  const updated = {
    bestScore: Math.max(current.bestScore, Math.round(score)),
    bestTimeSec: escaped
      ? current.bestTimeSec === null
        ? Math.round(stats.elapsedSec)
        : Math.min(current.bestTimeSec, Math.round(stats.elapsedSec))
      : current.bestTimeSec,
    escapes: current.escapes + (escaped ? 1 : 0),
    stagesClearedMax: Math.max(current.stagesClearedMax, stagesCleared),
    unlockedFeats: Array.from(feats),
  };

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage privacy limits gracefully
  }
  return updated;
}
