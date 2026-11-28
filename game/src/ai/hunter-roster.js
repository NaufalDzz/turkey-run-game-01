/**
 * THE PURSUIT — 3-Hunter Coordinator (Farmer Jed, Chef Martha, Barn Hound Buster).
 */

import { GROUND_Y } from '../sim/constants.js';
import { FarmerJedAI, HUNTER_STATE } from './farmer-chase-corner.js';
import { findFreshestScent, isTurkeyInVisionCone } from './vision-cones.js';

export { HUNTER_STATE };

export class ChefMarthaAI {
  constructor() { Object.assign(this, { id: 'martha', name: 'CHEF MARTHA', role: 'Knife Volley & Roaster', active: false }); this.reset(null, 900); }
  reset(m, sx = 960) { Object.assign(this, { active: Boolean(m?.hunterRoster.includes('martha')), anchorX: sx, x: sx, y: GROUND_Y, facing: -1, state: HUNTER_STATE.PATROL, visionRange: 330, visionHalfAngle: 0.4, alert: 0, volleyCd: 1.0, stunTimer: 0, strideCycle: 0 }); }
  get alertRatio() { return Math.max(0, Math.min(1, this.alert)); }
  get statusLabel() { return !this.active ? 'STANDBY' : this.state === HUNTER_STATE.STUNNED ? 'STUNNED' : this.alert > 0.65 ? 'KNIFE VOLLEY' : this.alert > 0.25 ? 'WATCHING' : 'ROASTING'; }
  get hitbox() { return { x: this.x - 24, y: this.y - 78, w: 48, h: 76 }; }
  stun(sec) { this.stunTimer = Math.max(this.stunTimer, sec); this.state = HUNTER_STATE.STUNNED; }

  update(dt, turkey, stage, _mods, hooks) {
    if (!this.active) return;
    this.volleyCd = Math.max(0, this.volleyCd - dt);
    if (this.stunTimer > 0) { if ((this.stunTimer -= dt) <= 0) this.state = HUNTER_STATE.PATROL; return; }
    const dx = turkey.x - this.x, dist = Math.abs(dx);
    if (turkey.x > this.anchorX + 420 && this.anchorX < stage.goalX - 240) this.anchorX = Math.min(stage.goalX - 180, turkey.x + 340);
    const mv = (this.anchorX + Math.sin(stage.clock * 1.1) * 44) - this.x;
    this.x += Math.sign(mv) * Math.min(Math.abs(mv), 150 * dt); this.facing = dx >= 0 ? 1 : -1; this.strideCycle += dt * (Math.abs(mv) > 8 ? 6 : 2);
    if (isTurkeyInVisionCone(this, turkey) || (!turkey.hidden && dist < 440)) {
      this.alert = Math.min(1, this.alert + dt * 1.35); this.state = HUNTER_STATE.CHASE;
      if (this.volleyCd <= 0 && dist < 540 && dist > 110) { this.volleyCd = Math.max(1.5, stage.meta.knifeInterval); hooks.onThrowKnife?.(this.x + this.facing * 20, this.y - 54, turkey.x, turkey.centerY - 40); }
    } else { this.alert = Math.max(0.15, this.alert - dt * 0.28); this.state = HUNTER_STATE.PATROL; }
  }
}

export class BarnHoundBusterAI {
  constructor() { Object.assign(this, { id: 'buster', name: 'HOUND BUSTER', role: 'Floor Scent Tracker', active: false }); this.reset(null, 150); }
  reset(m, sx = 140) { Object.assign(this, { active: Boolean(m?.hunterRoster.includes('buster')), x: sx, y: GROUND_Y, vx: 0, facing: 1, state: HUNTER_STATE.PATROL, scentRange: 380, alert: 0, lureX: null, lureTimer: 0, stunTimer: 0, strideCycle: 0 }); }
  get alertRatio() { return Math.max(0, Math.min(1, this.alert)); }
  get statusLabel() { return !this.active ? 'AT KENNEL' : this.state === HUNTER_STATE.STUNNED ? 'STUNNED' : this.lureTimer > 0 ? 'LURED!' : this.alert > 0.5 ? 'SNIFFING!' : 'TRACKING'; }
  get hitbox() { return { x: this.x - 24, y: this.y - 34, w: 48, h: 32 }; }
  lureTo(tx, d = 1) { if (this.active) { this.lureX = tx; this.lureTimer = 3.8 * d; this.state = HUNTER_STATE.SEARCH; } }
  stun(sec) { this.stunTimer = Math.max(this.stunTimer, sec); this.state = HUNTER_STATE.STUNNED; }

  update(dt, turkey, stage) {
    if (!this.active) return;
    if (this.stunTimer > 0) { if ((this.stunTimer -= dt) <= 0) this.state = HUNTER_STATE.PATROL; return; }
    if (this.lureTimer > 0) {
      this.lureTimer -= dt; const dx = (this.lureX ?? this.x) - this.x;
      this.facing = dx >= 0 ? 1 : -1; this.vx = Math.abs(dx) > 14 ? this.facing * 235 : 0; this.alert = Math.max(0.25, this.alert - dt * 0.25);
    } else {
      const sc = findFreshestScent(this, turkey), dx = (sc ? sc.x : turkey.x - 160) - this.x;
      this.facing = dx >= 0 ? 1 : -1; this.vx = Math.abs(dx) > 18 ? this.facing * (sc ? 268 : 190) : 0;
      this.alert = sc ? Math.min(1, this.alert + dt * 0.95) : Math.max(0.18, this.alert - dt * 0.35);
      this.state = sc ? HUNTER_STATE.CHASE : HUNTER_STATE.PATROL;
    }
    this.x = Math.max(54, Math.min(stage.lengthPx - 70, this.x + this.vx * dt));
    if (Math.abs(this.vx) > 8) this.strideCycle += dt * (Math.abs(this.vx) / 22);
  }
}

export class HunterRoster {
  constructor(m) { this.jed = new FarmerJedAI(m); this.martha = new ChefMarthaAI(); this.buster = new BarnHoundBusterAI(); this.reset(m); }
  get all() { return [this.jed, this.martha, this.buster]; }
  reset(m) { this.jed.reset(m, 110); this.martha.reset(m, m.marthaStartX || 1040); this.buster.reset(m, 210); }
  lureAll(tx, d) { this.jed.lureTo(tx, d); this.buster.lureTo(tx, d); }
  stunAll(s) { this.jed.stun(s); if (this.martha.active) this.martha.stun(s); if (this.buster.active) this.buster.stun(s); }
  update(dt, t, st, mods, hooks) { this.jed.update(dt, t, st, mods, hooks); this.martha.update(dt, t, st, mods, hooks); this.buster.update(dt, t, st); }
}
