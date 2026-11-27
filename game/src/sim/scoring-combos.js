/**
 * Run scoring, combo multipliers, stats tracking, and run-grade evaluation.
 */

export function createRunStats() {
  return {
    knivesDodged: 0,
    ovensVaulted: 0,
    cornCollected: 0,
    decoysUsed: 0,
    perksPicked: 0,
    maxCombo: 1,
    elapsedSec: 0,
  };
}

export function computeRunGrade(score, isEscaped, stats) {
  if (!isEscaped) {
    if (score >= 7000) return 'B';
    if (score >= 3000) return 'C+';
    return 'C';
  }
  if (score >= 14500 && stats.knivesDodged >= 4 && stats.ovensVaulted >= 4 && stats.cornCollected >= 8) {
    return 'S+';
  }
  if (score >= 10000 && stats.ovensVaulted >= 2) return 'S';
  if (score >= 6500) return 'A';
  return 'B+';
}
