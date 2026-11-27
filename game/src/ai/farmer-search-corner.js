/**
 * Farmer Jed multi-state AI controller:
 * PATROL -> SUSPICIOUS (?) SEARCHING -> ALERTED (!) CHASE -> CORNERING LUNGE.
 */

import { GROUND_Y } from '../sim/constants.js';
import { canFarmerSeeTurkey } from './farmer-vision-cone.js';

export const FARMER_STATE = Object.freeze({ PATROL: 'patrol', SUSPICIOUS: 'suspicious', ALERTED: 'alerted', LUNGE: 'lunge' });

export class FarmerAI {
  constructor(meta) { this.reset(meta); }

  reset(meta, startX = 56) {
    this.meta = meta; this.x = startX; this.y = GROUND_Y; this.vx = 0; this.w = 72; this.h = 118;
    this.facing = 1; this.state = FARMER_STATE.PATROL; this.suspicion = 0;
    this.alertTimer = 0; this.lungeTimer = 0; this.lungeCooldown = 0;
    this.knifeTimer = meta.knifeInterval * 0.65; this.strideCycle = 0; this.armSwing = 0;
    this.investigateX = null; this.investigateTimer = 0; this.patrolTurnTimer = 0;
    this.visionRange = meta.farmerVisionRange; this.shoutCooldown = 0;
  }

  get hitbox() { return { x: this.x - 28, y: this.y - 104, w: 56, h: 100 }; }
  get eyePos() { return { x: this.x + this.facing * 16, y: this.y - 86 }; }

  lureTo(tx, durScale = 1.0) {
    this.investigateX = tx; this.investigateTimer = 3.7 * durScale;
    this.state = FARMER_STATE.SUSPICIOUS; this.alertTimer = 0; this.lungeTimer = 0; this.suspicion = 0.58;
  }

  update(dt, turkey, stage, cb) {
    if (this.lungeCooldown > 0) this.lungeCooldown = Math.max(0, this.lungeCooldown - dt);
    if (this.shoutCooldown > 0) this.shoutCooldown = Math.max(0, this.shoutCooldown - dt);
    if (this.investigateTimer > 0) { this.investigateTimer = Math.max(0, this.investigateTimer - dt); if (!this.investigateTimer) this.investigateX = null; }

    const sees = canFarmerSeeTurkey(this, turkey);
    const prev = this.state;
    if (sees) {
      this.suspicion = Math.min(1, this.suspicion + dt * 2.25);
      if (this.suspicion >= 0.42 || this.state === FARMER_STATE.ALERTED || this.state === FARMER_STATE.LUNGE) {
        this.state = FARMER_STATE.ALERTED; this.alertTimer = 2.7; this.investigateX = null;
      } else this.state = FARMER_STATE.SUSPICIOUS;
    } else if (this.state === FARMER_STATE.ALERTED || this.state === FARMER_STATE.LUNGE) {
      this.alertTimer -= dt;
      if (this.alertTimer <= 0) { this.state = FARMER_STATE.SUSPICIOUS; this.suspicion = 0.6; }
    } else if (this.state === FARMER_STATE.SUSPICIOUS) {
      this.suspicion = Math.max(0, this.suspicion - dt * 0.34);
      if (this.suspicion <= 0.05 && this.investigateTimer <= 0) this.state = FARMER_STATE.PATROL;
    }

    if (prev !== this.state && this.shoutCooldown <= 0) {
      if (this.state === FARMER_STATE.ALERTED) { this.shoutCooldown = 3.5; cb.onStateChange?.('spotted'); }
      else if (this.state === FARMER_STATE.SUSPICIOUS && prev === FARMER_STATE.PATROL) { this.shoutCooldown = 2.8; cb.onStateChange?.('suspicious'); }
    }

    const gap = turkey.x - this.x;
    if (gap > 505 && this.state !== FARMER_STATE.SUSPICIOUS) this.x = Math.max(this.x, turkey.x - 505);

    if (this.lungeTimer > 0) {
      this.lungeTimer = Math.max(0, this.lungeTimer - dt); this.state = FARMER_STATE.LUNGE;
      this.vx = this.facing * this.meta.farmerChaseSpeed * 1.38;
      if (!this.lungeTimer) this.state = FARMER_STATE.ALERTED;
    } else if (this.state === FARMER_STATE.ALERTED) {
      this.facing = turkey.x >= this.x ? 1 : -1;
      const dist = Math.abs(gap);
      if (dist < 170 && dist > 68 && this.lungeCooldown <= 0 && !turkey.hidden) {
        this.lungeTimer = 0.34; this.lungeCooldown = 2.6; this.state = FARMER_STATE.LUNGE;
        cb.onLunge?.(this.x, this.y - 60);
      } else this.vx = this.facing * this.meta.farmerChaseSpeed * (dist > 250 ? 1.12 : 1.0);
      this.knifeTimer -= dt;
      if (this.knifeTimer <= 0 && dist > 135 && dist < 580) {
        this.knifeTimer = this.meta.knifeInterval;
        cb.onThrowKnife?.(this.x + this.facing * 28, this.y - 86, turkey.x + 42, turkey.centerY - 26);
      }
    } else if (this.state === FARMER_STATE.SUSPICIOUS) {
      const target = this.investigateX !== null ? this.investigateX : turkey.x;
      const dx = target - this.x;
      if (Math.abs(dx) > (this.investigateX !== null ? 22 : 130)) {
        this.facing = dx > 0 ? 1 : -1;
        this.vx = this.facing * this.meta.farmerBaseSpeed * (this.investigateX !== null ? 0.88 : 0.72);
      } else {
        this.vx *= 0.8; this.patrolTurnTimer += dt;
        if (this.patrolTurnTimer > 0.85) { this.patrolTurnTimer = 0; this.facing *= -1; }
      }
    } else {
      this.facing = turkey.x >= this.x - 160 ? 1 : -1;
      this.vx = this.facing * this.meta.farmerBaseSpeed * 0.78;
    }

    this.x = Math.max(40, Math.min(stage.lengthPx - 140, this.x + this.vx * dt));
    if (Math.abs(this.vx) > 12) { this.strideCycle += dt * Math.abs(this.vx) * 0.036; this.armSwing = Math.sin(this.strideCycle) * 0.92; }
    else this.armSwing *= 0.9;
  }
}
