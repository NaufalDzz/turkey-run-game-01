/**
 * Farmer Jed chase, cover-search, decoy investigation, and corner-trap lunge AI.
 */

import { GROUND_Y } from '../sim/constants.js';
import { isTurkeyInVisionCone } from './vision-cones.js';

export const HUNTER_STATE = Object.freeze({ PATROL: 'patrol', SEARCH: 'search', CHASE: 'chase', LUNGE: 'lunge', STUNNED: 'stunned' });

export class FarmerJedAI {
  constructor(m) { Object.assign(this, { id: 'jed', name: 'FARMER JED', role: 'Lantern & Carver', active: true }); this.reset(m, 84); }
  reset(m, sx = 84) {
    Object.assign(this, {
      x: sx, y: GROUND_Y, vx: 0, facing: 1, state: HUNTER_STATE.PATROL, baseSpeed: m.farmerBaseSpeed, chaseSpeed: m.farmerChaseSpeed,
      visionRange: m.farmerVisionRange, visionHalfAngle: 0.44, alert: 0, lureX: null, searchTimer: 0, lungeTimer: 0,
      lungeCooldown: 0, stunTimer: 0, knifeCooldown: 2.4, strideCycle: 0, patrolDir: 1, wasAlerted: false,
    });
  }
  get alertRatio() { return Math.max(0, Math.min(1, this.alert)); }
  get statusLabel() { return this.state === 'stunned' ? 'STUNNED' : this.state === 'lunge' ? 'LUNGING!' : this.state === 'chase' ? 'CHASING' : this.state === 'search' ? 'SEARCHING' : 'PATROL'; }
  get hitbox() { return { x: this.x - 26, y: this.y - 84, w: 52, h: 82 }; }
  lureTo(tx, d = 1) { this.lureX = tx; this.searchTimer = 4.2 * d; this.state = HUNTER_STATE.SEARCH; this.alert = Math.max(0.42, Math.min(0.68, this.alert)); }
  stun(s) { this.stunTimer = Math.max(this.stunTimer, s); this.state = HUNTER_STATE.STUNNED; this.vx = 0; }

  update(dt, turkey, stage, mods, hooks) {
    this.lungeCooldown = Math.max(0, this.lungeCooldown - dt); this.knifeCooldown = Math.max(0, this.knifeCooldown - dt);
    if (this.stunTimer > 0) { if ((this.stunTimer -= dt) <= 0) this.state = HUNTER_STATE.PATROL; return; }
    const sees = isTurkeyInVisionCone(this, turkey);
    const close = !turkey.hidden && turkey.stealthShieldTimer <= 0 && Math.abs(turkey.x - this.x) < 230 && Math.abs(turkey.y - this.y) < 150;
    if (sees || close) {
      this.alert = Math.min(1, this.alert + dt * 1.65 * (mods.alertFillScale || 1)); this.lureX = turkey.x;
      if (this.alert >= 0.65 && this.state !== 'chase' && this.state !== 'lunge') { this.state = HUNTER_STATE.CHASE; this.wasAlerted = true; hooks.onSpotted?.(this); }
    } else if (this.lureX !== null) {
      this.alert = Math.max(0.35, this.alert - dt * 0.16);
      if (this.wasAlerted && turkey.hidden) { this.wasAlerted = false; hooks.onStealthSave?.(); }
    } else this.alert = Math.max(0, this.alert - dt * 0.25);

    if (this.state === 'lunge') {
      this.vx = this.facing * (this.chaseSpeed * 1.45);
      if ((this.lungeTimer -= dt) <= 0) { this.state = HUNTER_STATE.CHASE; this.lungeCooldown = 2.6; }
    } else if (this.state === 'chase') {
      const dx = turkey.x - this.x, gap = Math.abs(dx); this.facing = dx >= 0 ? 1 : -1;
      this.vx = this.facing * this.chaseSpeed * (gap > 420 ? 1.24 : 1);
      if (gap < 235 && this.lungeCooldown <= 0 && !turkey.hidden) { this.state = HUNTER_STATE.LUNGE; this.lungeTimer = 0.45; hooks.onLunge?.(this.x, this.y); }
      else if (gap > 200 && gap < 520 && this.knifeCooldown <= 0 && stage.meta.id >= 2 && !turkey.hidden) { this.knifeCooldown = Math.max(2, stage.meta.knifeInterval + 0.4); hooks.onThrowKnife?.(this.x + this.facing * 24, this.y - 56, turkey.x, turkey.centerY); }
      if (turkey.hidden && gap > 140) { this.state = HUNTER_STATE.SEARCH; this.searchTimer = 2.6; }
    } else if (this.state === 'search') {
      if (this.lureX !== null) { const dx = this.lureX - this.x; if (Math.abs(dx) > 18) { this.facing = dx >= 0 ? 1 : -1; this.vx = this.facing * this.baseSpeed * 1.12; } else { this.vx = 0; this.facing = Math.floor(this.searchTimer * 2.2) % 2 ? -1 : 1; } }
      if ((this.searchTimer -= dt) <= 0) { this.lureX = null; this.state = HUNTER_STATE.PATROL; }
    } else {
      const dx = turkey.x - this.x; if (dx > 240) this.patrolDir = 1; else if (dx < -380) this.patrolDir = -1;
      this.facing = this.patrolDir; this.vx = this.facing * this.baseSpeed;
    }
    this.x = Math.max(48, Math.min(stage.lengthPx - 64, this.x + this.vx * dt));
    if (Math.abs(this.vx) > 10) this.strideCycle += dt * (Math.abs(this.vx) / 26);
  }
}
