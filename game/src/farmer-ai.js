/**
 * Farmer Jed multi-state AI controller:
 * PATROL -> SUSPICIOUS (?) -> ALERTED (!) CHASE -> LUNGE cornering,
 * with visible vision cones, decoy luring, and thrown carving knives.
 */

import { GROUND_Y } from './constants.js';

export const FARMER_STATE = Object.freeze({
  PATROL: 'patrol',
  SUSPICIOUS: 'suspicious',
  ALERTED: 'alerted',
  LUNGE: 'lunge',
});

export class FarmerAI {
  constructor(stageMeta) {
    this.reset(stageMeta);
  }

  reset(stageMeta, startX = 48) {
    this.meta = stageMeta;
    this.x = startX;
    this.y = GROUND_Y;
    this.vx = 0;
    this.w = 68;
    this.h = 114;
    this.facing = 1;
    this.state = FARMER_STATE.PATROL;
    this.suspicion = 0;
    this.alertTimer = 0;
    this.lungeTimer = 0;
    this.lungeCooldown = 0;
    this.knifeTimer = stageMeta.knifeInterval * 0.7;
    this.strideCycle = 0;
    this.armSwing = 0;
    this.investigateX = null;
    this.investigateTimer = 0;
    this.patrolDir = 1;
    this.patrolTurnTimer = 0;
    this.visionRange = stageMeta.farmerVisionRange;
    this.visionAngle = 0.42;
    this.shoutCooldown = 0;
  }

  get hitbox() {
    return {
      x: this.x - 28,
      y: this.y - 102,
      w: 56,
      h: 98,
    };
  }

  get eyePos() {
    return { x: this.x + this.facing * 14, y: this.y - 84 };
  }

  lureTo(targetX) {
    this.investigateX = targetX;
    this.investigateTimer = 3.6;
    this.state = FARMER_STATE.SUSPICIOUS;
    this.alertTimer = 0;
    this.lungeTimer = 0;
    this.suspicion = 0.55;
  }

  canSeeTurkey(turkey) {
    if (turkey.hidden) return false;
    const dx = turkey.x - this.x;
    const dist = Math.abs(dx);
    if (dist > this.visionRange) return false;
    // Close proximity detection even behind Farmer Jed
    if (dist < 105 && Math.abs(turkey.y - this.y) < 120) return true;
    // Vision cone in front of Farmer Jed
    const inFront = (dx >= 0 && this.facing > 0) || (dx <= 0 && this.facing < 0);
    if (!inFront) return false;
    const dy = Math.abs(turkey.centerY - (this.y - 72));
    return dy < 155 + dist * 0.34;
  }

  update(dt, turkey, stage, callbacks) {
    if (this.lungeCooldown > 0) this.lungeCooldown = Math.max(0, this.lungeCooldown - dt);
    if (this.shoutCooldown > 0) this.shoutCooldown = Math.max(0, this.shoutCooldown - dt);
    if (this.investigateTimer > 0) {
      this.investigateTimer = Math.max(0, this.investigateTimer - dt);
      if (this.investigateTimer === 0) this.investigateX = null;
    }

    const seesTurkey = this.canSeeTurkey(turkey);
    const prevState = this.state;

    if (seesTurkey) {
      this.suspicion = Math.min(1, this.suspicion + dt * 2.2);
      if (this.suspicion >= 0.45 || this.state === FARMER_STATE.ALERTED || this.state === FARMER_STATE.LUNGE) {
        this.state = FARMER_STATE.ALERTED;
        this.alertTimer = 2.6;
        this.investigateX = null;
      } else {
        this.state = FARMER_STATE.SUSPICIOUS;
      }
    } else if (this.state === FARMER_STATE.ALERTED || this.state === FARMER_STATE.LUNGE) {
      this.alertTimer -= dt;
      if (this.alertTimer <= 0) {
        this.state = FARMER_STATE.SUSPICIOUS;
        this.suspicion = 0.6;
      }
    } else if (this.state === FARMER_STATE.SUSPICIOUS) {
      this.suspicion = Math.max(0, this.suspicion - dt * 0.35);
      if (this.suspicion <= 0.05 && this.investigateTimer <= 0) {
        this.state = FARMER_STATE.PATROL;
      }
    }

    // Trigger alert audio & comic dialogue on escalation
    if (prevState !== this.state && this.shoutCooldown <= 0) {
      if (this.state === FARMER_STATE.ALERTED) {
        this.shoutCooldown = 3.5;
        callbacks.onStateChange?.('spotted', this.x, this.y - 110);
      } else if (this.state === FARMER_STATE.SUSPICIOUS && prevState === FARMER_STATE.PATROL) {
        this.shoutCooldown = 2.8;
        callbacks.onStateChange?.('suspicious', this.x, this.y - 110);
      }
    }

    // Rubber-band catch-up so Jed always stays a thrilling menace without teleporting unfairly
    const gapToTurkey = turkey.x - this.x;
    const minBehind = 520;
    if (gapToTurkey > minBehind && this.state !== FARMER_STATE.SUSPICIOUS) {
      this.x = Math.max(this.x, turkey.x - minBehind);
    }

    // State movement behaviors
    if (this.lungeTimer > 0) {
      this.lungeTimer = Math.max(0, this.lungeTimer - dt);
      this.state = FARMER_STATE.LUNGE;
      this.vx = this.facing * (this.meta.farmerChaseSpeed * 1.38);
      if (this.lungeTimer === 0) {
        this.state = FARMER_STATE.ALERTED;
      }
    } else if (this.state === FARMER_STATE.ALERTED) {
      const dir = turkey.x >= this.x ? 1 : -1;
      this.facing = dir;
      const dist = Math.abs(gapToTurkey);
      // Lunge when cornering Barnaby at close range
      if (dist < 165 && dist > 68 && this.lungeCooldown <= 0 && !turkey.hidden) {
        this.lungeTimer = 0.34;
        this.lungeCooldown = 2.6;
        this.state = FARMER_STATE.LUNGE;
        callbacks.onLunge?.(this.x, this.y - 60);
      } else {
        const boost = dist > 260 ? 1.1 : 1.0;
        this.vx = dir * this.meta.farmerChaseSpeed * boost;
      }

      // Throw spinning carving knives while chasing at medium range
      this.knifeTimer -= dt;
      if (this.knifeTimer <= 0 && dist > 135 && dist < 580) {
        this.knifeTimer = this.meta.knifeInterval;
        callbacks.onThrowKnife?.(this.x + this.facing * 28, this.y - 84, turkey.x + 40, turkey.centerY - 24);
      }
    } else if (this.state === FARMER_STATE.SUSPICIOUS) {
      if (this.investigateX !== null) {
        const dx = this.investigateX - this.x;
        if (Math.abs(dx) > 22) {
          this.facing = dx > 0 ? 1 : -1;
          this.vx = this.facing * (this.meta.farmerBaseSpeed * 0.85);
        } else {
          this.vx *= 0.8;
          this.patrolTurnTimer += dt;
          if (this.patrolTurnTimer > 0.7) {
            this.patrolTurnTimer = 0;
            this.facing *= -1;
          }
        }
      } else {
        // Search forward & sweep around last known position
        const dx = turkey.x - this.x;
        if (Math.abs(dx) > 130) {
          this.facing = dx > 0 ? 1 : -1;
          this.vx = this.facing * (this.meta.farmerBaseSpeed * 0.72);
        } else {
          this.vx = this.facing * (this.meta.farmerBaseSpeed * 0.35);
          this.patrolTurnTimer += dt;
          if (this.patrolTurnTimer > 1.1) {
            this.patrolTurnTimer = 0;
            this.facing *= -1;
          }
        }
      }
    } else {
      // PATROL: steady march scanning forward through the farm/barn/kitchen
      this.facing = turkey.x >= this.x - 160 ? 1 : -1;
      this.vx = this.facing * this.meta.farmerBaseSpeed * 0.78;
    }

    this.x += this.vx * dt;
    this.x = Math.max(40, Math.min(stage.lengthPx - 140, this.x));

    // Animation
    if (Math.abs(this.vx) > 12) {
      this.strideCycle += dt * (Math.abs(this.vx) * 0.036);
      this.armSwing = Math.sin(this.strideCycle) * 0.9;
    } else {
      this.armSwing *= 0.9;
    }
  }
}
