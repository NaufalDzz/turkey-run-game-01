/**
 * Live 5-Goal per-stage objective checklist rendered on the Left Tactical Rail,
 * awarding bonus points and guiding tactical stealth/escape decisions.
 */

export class StageGoalTracker {
  constructor() {
    this.goals = [];
  }

  resetForStage(stageMeta) {
    const ovenWord = stageMeta.id >= 4 ? '425°F Oven' : 'Smokehouse/Stove';
    const exitWord = stageMeta.goalLabel;
    this.goals = [
      { id: 'vault', label: `Vault ${ovenWord}`, done: false, bonus: 450, progress: 0, target: 1 },
      { id: 'decoy', label: 'Lure hunter w/ Decoy', done: false, bonus: 400, progress: 0, target: 1 },
      { id: 'rescue', label: `Free mate ${stageMeta.coopMateName}`, done: false, bonus: 600, progress: 0, target: 1 },
      { id: 'gambit', label: 'Call Stage Gambit', done: false, bonus: 500, progress: 0, target: 1 },
      { id: 'exit', label: `Reach ${exitWord}`, done: false, bonus: 800, progress: 0, target: 1 },
    ];
  }

  markProgress(id, amount = 1) {
    const g = this.goals.find((item) => item.id === id);
    if (!g || g.done) return 0;
    g.progress = Math.min(g.target, g.progress + amount);
    if (g.progress >= g.target) {
      g.done = true;
      return g.bonus;
    }
    return 0;
  }

  get completedCount() {
    return this.goals.filter((g) => g.done).length;
  }
}
