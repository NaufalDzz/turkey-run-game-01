/**
 * 3-tier Turkey Player controller (Floor / Counter / Overhead Rafters).
 */

import { GROUND_Y, HIGH_TIER_Y, PHYSICS } from './constants.js';
import { findNearestHidingSpot } from './stealth-cover.js';

export class TurkeyPlayer {
  constructor(startX = 240, build = null) { this.build = build; this.reset(startX, build); }

  reset(startX = 240, build = this.build) {
    Object.assign(this, {
      build: build || this.build, x: startX, y: GROUND_Y, vx: 0, vy: 0, facing: 1, width: 48, height: 54, onGround: true,
      coyoteTimer: 0, jumpBuffer: 0, fluttering: false, flutterStamina: 1, dashTimer: 0, dashCooldown: 0,
      speedBoostTimer: 0, stealthShieldTimer: 0, cluckCooldown: 0, invulnTimer: 0, hidden: false, hidingSpot: null,
      runCycle: 0, wingPhase: 0, squashX: 1, squashY: 1, scentNodes: [], scentEmitClock: 0,
    });
  }

  get centerY() { return this.y - 28; }
  get hitbox() { return { x: this.x - 18, y: this.y - 44, w: 36, h: 42 }; }

  applyGambitBoost(effect) {
    if (effect === 'rafter-boost') { this.vy = -840; this.onGround = false; this.flutterStamina = 1; this.invulnTimer = Math.max(this.invulnTimer, 0.7); this.squashX = 0.8; this.squashY = 1.24; }
    else if (effect === 'grease-rush') { this.speedBoostTimer = 3.2; this.dashTimer = 0.28; this.vx = this.facing * PHYSICS.dashSpeed * 1.1; }
    else if (effect === 'scent-clear') { this.stealthShieldTimer = 4.0; this.scentNodes = []; }
  }

  applyHit(dir, invScale = 1) {
    if (this.invulnTimer > 0 || this.dashTimer > 0) return false;
    this.invulnTimer = PHYSICS.invulnDuration * invScale; this.hidden = false; this.hidingSpot = null;
    this.vx = dir * 330; this.vy = -410; this.onGround = false; this.squashX = 1.26; this.squashY = 0.76;
    return true;
  }

  update(dt, input, stage, cameraX, mods, hooks) {
    this.dashCooldown = Math.max(0, this.dashCooldown - dt); this.cluckCooldown = Math.max(0, this.cluckCooldown - dt);
    this.invulnTimer = Math.max(0, this.invulnTimer - dt); this.speedBoostTimer = Math.max(0, this.speedBoostTimer - dt);
    this.stealthShieldTimer = Math.max(0, this.stealthShieldTimer - dt);
    this.squashX += (1 - this.squashX) * Math.min(1, dt * 13); this.squashY += (1 - this.squashY) * Math.min(1, dt * 13);
    for (const n of this.scentNodes) n.age += dt;
    this.scentNodes = this.scentNodes.filter((n) => n.age < 5.2 * (mods.scentScale || 1));

    const near = findNearestHidingSpot(this, stage.hidingSpots, mods.coverRangeScale || 1);
    const hide = input.hideHeld && this.onGround && this.dashTimer <= 0 && Boolean(near);
    if (hide && !this.hidden) { this.hidden = true; this.hidingSpot = near; this.x = near.x + near.w * 0.5; this.vx = 0; hooks.onHideChange?.(true); }
    else if (!hide && this.hidden) { this.hidden = false; this.hidingSpot = null; hooks.onHideChange?.(false); }

    if (input.cluckPressed && this.cluckCooldown <= 0) {
      this.cluckCooldown = PHYSICS.cluckCooldown * (mods.decoyCdScale || 1);
      const tx = Math.max(80, Math.min(stage.lengthPx - 80, input.mousePressedLeft ? cameraX + input.mouseX : this.x + this.facing * 265));
      hooks.onCluckDecoy?.(tx, input.mousePressedLeft ? Math.max(280, Math.min(GROUND_Y - 12, input.mouseY)) : GROUND_Y - 22, this.x, this.centerY);
    }
    if (this.hidden) { this.wingPhase += dt * 3; return; }

    const dir = input.moveAxis; if (dir !== 0) this.facing = dir;
    if (input.dashPressed && this.dashCooldown <= 0 && this.dashTimer <= 0) {
      this.dashTimer = PHYSICS.dashDuration; this.dashCooldown = PHYSICS.dashCooldown * (mods.dashCdScale || 1);
      this.vx = (dir || this.facing) * PHYSICS.dashSpeed * (mods.dashSpeedScale || 1);
      this.vy = Math.min(this.vy, -45); this.squashX = 1.3; this.squashY = 0.74; hooks.onDash?.(this.x, this.centerY, dir || this.facing);
    }
    this.jumpBuffer = input.jumpPressed ? PHYSICS.jumpBufferTime : Math.max(0, this.jumpBuffer - dt);
    if (this.onGround) { this.coyoteTimer = PHYSICS.coyoteTime; this.flutterStamina = Math.min(1, this.flutterStamina + dt * 2.2); }
    else this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);

    if (this.jumpBuffer > 0 && this.coyoteTimer > 0) {
      this.vy = PHYSICS.jumpVelocity * (mods.jumpScale || 1); this.onGround = false; this.coyoteTimer = 0; this.jumpBuffer = 0;
      this.squashX = 0.78; this.squashY = 1.24; hooks.onJump?.(this.x, this.y);
    }
    const onGravy = this.onGround && stage.gravySlicks.some((g) => this.x >= g.x && this.x <= g.x + g.w && Math.abs(this.y - GROUND_Y) < 12);
    const maxSpd = PHYSICS.maxRunSpeed * (mods.speedScale || 1) * (this.speedBoostTimer > 0 ? 1.34 : 1) * (onGravy && mods.gravyBoost ? 1.25 : 1);

    if (this.dashTimer > 0) this.dashTimer = Math.max(0, this.dashTimer - dt);
    else if (dir !== 0) { this.vx += dir * (this.onGround ? PHYSICS.runAccel : PHYSICS.airAccel) * dt; if (Math.abs(this.vx) > maxSpd) this.vx = Math.sign(this.vx) * maxSpd; }
    else { this.vx *= Math.pow(this.onGround ? (onGravy ? PHYSICS.gravyFriction : PHYSICS.groundFriction) : 0.94, dt * 60); if (Math.abs(this.vx) < 8) this.vx = 0; }

    this.fluttering = !this.onGround && this.vy > 0 && input.jumpHeld && this.flutterStamina > 0.04;
    if (this.fluttering) { this.flutterStamina = Math.max(0, this.flutterStamina - dt / (1.05 * (mods.flutterScale || 1))); this.vy = Math.min(PHYSICS.flutterMaxFall, this.vy + PHYSICS.flutterGravity * dt); this.wingPhase += dt * 28; hooks.onFlutter?.(this.x, this.centerY); }
    else { this.vy += PHYSICS.gravity * dt; this.wingPhase += dt * (this.onGround ? 8 : 14); }

    const prevY = this.y; this.x = Math.max(46, Math.min(stage.lengthPx - 46, this.x + this.vx * dt)); this.y += this.vy * dt; this.onGround = false;
    if (this.vy >= 0 && !input.dropHeld) for (const p of stage.platforms) if (this.x + 16 >= p.x && this.x - 16 <= p.x + p.w && prevY <= p.y + 12 && this.y >= p.y) { this.y = p.y; this.vy = 0; this.onGround = true; break; }
    if (this.y >= GROUND_Y) { this.y = GROUND_Y; this.vy = 0; this.onGround = true; }

    if (this.onGround && Math.abs(this.vx) > 25) {
      this.runCycle += dt * (Math.abs(this.vx) / 26);
      if (Math.abs(this.y - GROUND_Y) < 12 && this.stealthShieldTimer <= 0 && (this.scentEmitClock += dt) >= 0.24) {
        this.scentEmitClock = 0; this.scentNodes.push({ x: this.x, y: GROUND_Y - 8, age: 0 }); if (this.scentNodes.length > 14) this.scentNodes.shift();
      }
    }
    if (this.y <= HIGH_TIER_Y + 28) hooks.onRafterTick?.(dt);
  }
}
