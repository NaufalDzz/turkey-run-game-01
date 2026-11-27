/**
 * Barnaby the Turkey player entity:
 * responsive running, coyote-time jumping, wing-flutter glide,
 * feather dash burst, stealth hiding, and mouse-aimed cluck decoys.
 */

import { GROUND_Y, PHYSICS } from './constants.js';

export class TurkeyPlayer {
  constructor(startX = 160) {
    this.reset(startX);
  }

  reset(startX = 160) {
    this.x = startX;
    this.y = GROUND_Y;
    this.vx = 0;
    this.vy = 0;
    this.w = 54;
    this.h = 56;
    this.facing = 1;
    this.onGround = true;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.fluttering = false;
    this.flutterStamina = 1.0;

    this.dashTimer = 0;
    this.dashCooldown = 0;
    this.cluckCooldown = 0;
    this.invulnTimer = 0;

    this.hidden = false;
    this.hidingSpot = null;
    this.onGravy = false;

    this.runCycle = 0;
    this.wingPhase = 0;
    this.squashX = 1;
    this.squashY = 1;
    this.blinkTimer = 2.1;
    this.blinking = false;
    this.gobbleTimer = 0;
  }

  get centerX() {
    return this.x;
  }

  get centerY() {
    return this.y - this.h * 0.5;
  }

  get hitbox() {
    return {
      x: this.x - this.w * 0.38,
      y: this.y - this.h * 0.88,
      w: this.w * 0.76,
      h: this.h * 0.84,
    };
  }

  findNearbyCover(hidingSpots) {
    for (const spot of hidingSpots) {
      const cx = spot.x + spot.w * 0.5;
      if (Math.abs(this.x - cx) <= spot.w * 0.62 && Math.abs(this.y - GROUND_Y) < 28) {
        return spot;
      }
    }
    return null;
  }

  update(dt, input, stage, cameraX, callbacks) {
    // Cooldowns & cosmetic timers
    if (this.dashCooldown > 0) this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    if (this.cluckCooldown > 0) this.cluckCooldown = Math.max(0, this.cluckCooldown - dt);
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    if (this.gobbleTimer > 0) this.gobbleTimer = Math.max(0, this.gobbleTimer - dt);

    // Expressive eye blink
    this.blinkTimer -= dt;
    if (this.blinkTimer <= 0) {
      this.blinking = !this.blinking;
      this.blinkTimer = this.blinking ? 0.11 : 2.3 + Math.sin(this.x * 0.03) * 0.8;
    }

    // Relax squash & stretch smoothly back to (1, 1)
    this.squashX += (1 - this.squashX) * Math.min(1, dt * 14);
    this.squashY += (1 - this.squashY) * Math.min(1, dt * 14);

    // Check stealth cover availability
    const cover = this.findNearbyCover(stage.hidingSpots);
    if (input.hideHeld && cover && this.dashTimer <= 0) {
      if (!this.hidden) {
        this.hidden = true;
        this.hidingSpot = cover;
        this.vx *= 0.2;
        this.squashX = 1.24;
        this.squashY = 0.76;
        callbacks.onHideChange?.(true, cover);
      }
      const targetX = cover.x + cover.w * 0.5;
      this.x += (targetX - this.x) * Math.min(1, dt * 12);
      this.y = GROUND_Y;
      this.vy = 0;
      this.onGround = true;
      this.fluttering = false;
      this.flutterStamina = Math.min(1, this.flutterStamina + dt * 1.4);
      // Allow aimed cluck decoy even while peeking from cover!
      this.tryCluck(input, cameraX, callbacks);
      return;
    } else if (this.hidden) {
      this.hidden = false;
      this.hidingSpot = null;
      this.squashX = 0.86;
      this.squashY = 1.16;
      callbacks.onHideChange?.(false, null);
    }

    // Aimed cluck decoy (Q key or Left-click during gameplay)
    this.tryCluck(input, cameraX, callbacks);

    // Feather dash burst
    if (input.dashPressed && this.dashCooldown <= 0 && this.dashTimer <= 0) {
      const dir = input.moveAxis !== 0 ? input.moveAxis : this.facing;
      this.facing = dir >= 0 ? 1 : -1;
      this.dashTimer = PHYSICS.dashDuration;
      this.dashCooldown = PHYSICS.dashCooldown;
      this.vx = this.facing * PHYSICS.dashSpeed;
      this.vy = Math.min(this.vy, -80);
      this.squashX = 1.38;
      this.squashY = 0.72;
      callbacks.onDash?.(this.x, this.centerY, this.facing);
    }

    // Jump buffer & coyote time
    if (input.jumpPressed) {
      this.jumpBufferTimer = PHYSICS.jumpBufferTime;
    } else if (this.jumpBufferTimer > 0) {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    }

    if (this.onGround) {
      this.coyoteTimer = PHYSICS.coyoteTime;
      this.flutterStamina = Math.min(1, this.flutterStamina + dt * 2.2);
    } else if (this.coyoteTimer > 0) {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    // Gravy slick check
    this.onGravy =
      this.onGround &&
      stage.gravySlicks.some((g) => this.x >= g.x - 10 && this.x <= g.x + g.w + 10);

    // Horizontal motion
    if (this.dashTimer > 0) {
      this.dashTimer = Math.max(0, this.dashTimer - dt);
      this.vx = this.facing * PHYSICS.dashSpeed * (0.75 + 0.25 * (this.dashTimer / PHYSICS.dashDuration));
      this.vy *= 0.85;
    } else {
      const axis = input.moveAxis;
      const accel = this.onGround ? (this.onGravy ? PHYSICS.runAccel * 0.48 : PHYSICS.runAccel) : PHYSICS.airAccel;
      if (axis !== 0) {
        this.vx += axis * accel * dt;
        this.facing = axis > 0 ? 1 : -1;
      } else if (this.onGround) {
        this.vx *= Math.pow(this.onGravy ? PHYSICS.gravyFriction : PHYSICS.groundFriction, dt * 60);
        if (Math.abs(this.vx) < 8) this.vx = 0;
      } else {
        this.vx *= Math.pow(0.96, dt * 60);
      }
      const speedCap = this.onGravy ? PHYSICS.maxRunSpeed * 1.18 : PHYSICS.maxRunSpeed;
      this.vx = Math.max(-speedCap, Math.min(speedCap, this.vx));
    }

    // Execute jump
    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      this.vy = PHYSICS.jumpVelocity;
      this.onGround = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.squashX = 0.78;
      this.squashY = 1.28;
      callbacks.onJump?.(this.x, this.y);
    }

    // Wing-flutter glide when holding jump while falling
    this.fluttering = false;
    if (!this.onGround && this.dashTimer <= 0 && input.jumpHeld && this.vy > 0 && this.flutterStamina > 0.04) {
      this.fluttering = true;
      this.flutterStamina = Math.max(0, this.flutterStamina - dt * 0.72);
      this.vy = Math.min(PHYSICS.flutterMaxFall, this.vy + PHYSICS.flutterGravity * dt);
      this.wingPhase += dt * 28;
      callbacks.onFlutter?.(this.x, this.centerY);
    } else if (this.dashTimer <= 0) {
      this.vy += PHYSICS.gravity * dt;
    }

    const prevY = this.y;
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Clamp to stage bounds
    this.x = Math.max(46, Math.min(stage.lengthPx - 44, this.x));

    // One-way platform landings
    let landed = false;
    if (this.vy >= 0) {
      for (const plat of stage.platforms) {
        const withinX = this.x + 18 >= plat.x && this.x - 18 <= plat.x + plat.w;
        if (withinX && prevY <= plat.y + 8 && this.y >= plat.y) {
          this.y = plat.y;
          this.vy = 0;
          landed = true;
          break;
        }
      }
    }

    // Main floor collision
    if (!landed && this.y >= GROUND_Y) {
      if (!this.onGround && this.vy > 260) {
        this.squashX = 1.26;
        this.squashY = 0.76;
      }
      this.y = GROUND_Y;
      this.vy = 0;
      landed = true;
    }
    this.onGround = landed;

    // Animation cycles
    if (this.onGround && Math.abs(this.vx) > 20) {
      this.runCycle += dt * (Math.abs(this.vx) * 0.048);
      this.wingPhase += dt * 10;
    } else if (!this.fluttering) {
      this.wingPhase += dt * 4.5;
    }
  }

  tryCluck(input, cameraX, callbacks) {
    if (this.cluckCooldown > 0) return;
    if (input.cluckPressed || input.mousePressedLeft) {
      // Aim toward mouse cursor (or forward if using Q)
      let targetX = this.x + this.facing * 230;
      if (input.mousePressedLeft) {
        targetX = cameraX + input.mouseX;
      }
      const clampedX = Math.max(this.x - 380, Math.min(this.x + 420, targetX));
      this.facing = clampedX >= this.x ? 1 : -1;
      this.cluckCooldown = PHYSICS.cluckCooldown;
      this.gobbleTimer = 0.55;
      this.squashX = 1.18;
      this.squashY = 0.86;
      callbacks.onCluckDecoy?.(clampedX, GROUND_Y - 26, this.x, this.centerY);
    }
  }

  applyHit(knockDir) {
    if (this.invulnTimer > 0 || this.dashTimer > 0) return false;
    this.invulnTimer = PHYSICS.invulnDuration;
    this.vx = knockDir * 310;
    this.vy = -420;
    this.onGround = false;
    this.hidden = false;
    this.hidingSpot = null;
    this.squashX = 1.35;
    this.squashY = 0.68;
    return true;
  }
}
