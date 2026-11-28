/**
 * 6 Playable Mid-Run Tactical Gambits (YOUR CALL: [1] vs [2]) triggered at each stage climax.
 */

export const STAGE_GAMBITS = Object.freeze([
  { stageId: 0, title: 'COOP GATE GAMBIT', prompt: 'Jed is latching the yard fence!', opt1: { key: '1', label: 'HAYSTACK VAULT', detail: 'High leap · +600 pts · safe arc', effect: 'rafter-boost' }, opt2: { key: '2', label: 'FENCE SPRINT', detail: '+30% speed · alerts Jed', effect: 'grease-rush' } },
  { stageId: 1, title: 'PUMPKIN ROLL GAMBIT', prompt: 'Buster picked up your scent trail!', opt1: { key: '1', label: 'SCARECROW HIDE', detail: 'Clears scent · stealth shield', effect: 'scent-clear' }, opt2: { key: '2', label: 'GOURD BOUNCE', detail: 'High leap · +750 pts · fast', effect: 'rafter-boost' } },
  { stageId: 2, title: 'CIDER LOFT GAMBIT', prompt: 'Hay hook swinging over the loft!', opt1: { key: '1', label: 'RAFTER SWING', detail: 'Overhead beam · skips floor', effect: 'rafter-boost' }, opt2: { key: '2', label: 'CIDER SPILL', detail: 'Slows Jed & Buster · +700 pts', effect: 'stun-hunters' } },
  { stageId: 3, title: 'SMOKE CELLAR GAMBIT', prompt: 'Martha & Jed pinch the corridor!', opt1: { key: '1', label: 'BRINE STEAM CLOUD', detail: 'Blinds cones · clears scent', effect: 'scent-clear' }, opt2: { key: '2', label: 'CASK PARKOUR', detail: '+35% speed · +850 pts', effect: 'grease-rush' } },
  { stageId: 4, title: 'BUTCHER BLOCK GAMBIT', prompt: 'Cleaver volley incoming mid-counter!', opt1: { key: '1', label: 'POT-RACK CLIMB', detail: 'High beam · dodges knives', effect: 'rafter-boost' }, opt2: { key: '2', label: 'FLOUR DUST BOMB', detail: 'Stuns hunters 2.5s · +900 pts', effect: 'stun-hunters' } },
  { stageId: 5, title: 'DINNER BELL GAMBIT', prompt: '425°F Oven Surge & Porch Latch!', opt1: { key: '1', label: 'RAFTER VAULT', detail: 'High beam · skips cleaver · +1k', effect: 'rafter-boost' }, opt2: { key: '2', label: 'GREASE SLIDE', detail: '+35% dash rush · alerts Buster', effect: 'grease-rush' } },
]);

export class EscapeGambitSystem {
  constructor() { this.resetForStage(); }
  resetForStage() { this.active = null; this.resolvedThisStage = false; this.lastOutcome = null; this.outcomeTimer = 0; }
  update(dt, stageIndex, turkeyX, triggerX) {
    if (this.outcomeTimer > 0) this.outcomeTimer = Math.max(0, this.outcomeTimer - dt);
    if (!this.resolvedThisStage && !this.active && turkeyX >= triggerX) this.active = { ...(STAGE_GAMBITS[stageIndex] || STAGE_GAMBITS[0]), timer: 11 };
    if (this.active) { this.active.timer -= dt; if (this.active.timer <= 0) { this.active = null; this.resolvedThisStage = true; } }
  }
  choose(n) {
    if (!this.active) return null;
    const opt = n === 1 ? this.active.opt1 : this.active.opt2;
    this.lastOutcome = { title: this.active.title, label: opt.label, effect: opt.effect, choiceNum: n };
    this.active = null; this.resolvedThisStage = true; this.outcomeTimer = 3.2;
    return this.lastOutcome;
  }
}
