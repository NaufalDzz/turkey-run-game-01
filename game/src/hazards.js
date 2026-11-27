/**
 * Hazards & collectibles manager:
 * Roaring open Thanksgiving Ovens (flames, heat waves, sliding roasting pans),
 * gleaming spinning Carving Knives with crisp telegraph warning arcs,
 * Cluck Decoys, and Golden Corn / Cranberry pickups.
 */

import { GROUND_Y } from './constants.js';

export class HazardManager {
  constructor() {
    this.knives = [];
    this.decoys = [];
    this.roastingPans = [];
    this.elapsed = 0;
  }

  reset() {
    this.knives = [];
    this.decoys = [];
    this.roastingPans = [];
    this.elapsed = 0;
  }

  spawnThrownKnife(fromX, fromY, targetX, targetY) {
    const dx = targetX - fromX;
    const dy = targetY - fromY;
    const dist = Math.hypot(dx, dy) || 1;
    const speed = 470;
    const vx = (dx / dist) * speed;
    const vy = (dy / dist) * speed - 95;
    this.knives.push({
      x: fromX,
      y: fromY,
      startX: fromX,
      startY: fromY,
      vx,
      vy,
      gravity: 210,
      angle: Math.atan2(vy, vx),
      spin: vx >= 0 ? 11.5 : -11.5,
      radius: 22,
      life: 2.8,
      telegraph: 0.32,
      dodged: false,
      kind: 'thrown',
    });
  }

  spawnChoppingKnife(x, y, mode = 'chop') {
    if (mode === 'chop') {
      this.knives.push({
        x,
        y,
        startX: x,
        startY: y,
        vx: -135,
        vy: 60,
        gravity: 560,
        angle: -0.6,
        spin: -13.0,
        radius: 24,
        life: 2.3,
        telegraph: 0.55,
        dodged: false,
        kind: 'chop',
      });
    } else {
      this.knives.push({
        x,
        y,
        startX: x,
        startY: y,
        vx: -280,
        vy: -40,
        gravity: 340,
        angle: -0.3,
        spin: -12.0,
        radius: 22,
        life: 2.4,
        telegraph: 0.45,
        dodged: false,
        kind: 'arc',
      });
    }
  }

  spawnCluckDecoy(x, y) {
    this.decoys.push({
      x,
      y,
      life: 2.8,
      maxLife: 2.8,
      pulse: 0,
    });
  }

  update(dt, stage, turkey, callbacks) {
    this.elapsed += dt;

    // Update roaring ovens & heat bursts
    for (const oven of stage.ovens) {
      const phase = ((this.elapsed + oven.cycleOffset) % oven.period) / oven.period;
      const wasActive = oven.heatActive;
      oven.telegraphing = phase >= 0.42 && phase < 0.62;
      oven.heatActive = phase >= 0.62 && phase < 0.92;
      oven.doorOpen = phase >= 0.42 && phase < 0.95 ? 1 : 0.35;
      oven.flameIntensity = oven.heatActive ? 1.0 : oven.telegraphing ? 0.55 : 0.25;

      if (oven.heatActive && !wasActive) {
        callbacks.onOvenBlast?.(oven.x + oven.w * 0.5, oven.y + 42);
      }

      // Award vault bonus when Barnaby clears an active oven mid-air!
      const ovenCenter = oven.x + oven.w * 0.5;
      if (
        !oven.vaultAwarded &&
        !turkey.onGround &&
        Math.abs(turkey.x - ovenCenter) < oven.w * 0.52 &&
        turkey.y < oven.y + 18
      ) {
        oven.vaultAwarded = true;
        callbacks.onOvenVaulted?.(ovenCenter, oven.y - 24);
      }
    }

    // Update stage knife spawners when Barnaby approaches
    for (const spawner of stage.knifeSpawners) {
      const dist = spawner.x - turkey.x;
      if (dist > -120 && dist < 560) {
        spawner.timer -= dt;
        if (spawner.timer <= 0) {
          spawner.timer = spawner.cooldown;
          this.spawnChoppingKnife(spawner.x, spawner.y, spawner.mode);
          callbacks.onKnifeSpawn?.(spawner.x, spawner.y);
        }
      }
    }

    // Update active carving knives
    for (let i = this.knives.length - 1; i >= 0; i--) {
      const k = this.knives[i];
      if (k.telegraph > 0) {
        k.telegraph = Math.max(0, k.telegraph - dt);
        k.angle += k.spin * dt * 0.35;
        continue;
      }
      k.life -= dt;
      k.vy += k.gravity * dt;
      k.x += k.vx * dt;
      k.y += k.vy * dt;
      k.angle += k.spin * dt;

      // Responsive close-call dodge bonus whenever Barnaby clears or outruns an active knife!
      if (!k.dodged && !turkey.hidden) {
        const dx = Math.abs(k.x - turkey.centerX);
        const dy = Math.abs(k.y - turkey.centerY);
        const dist = Math.hypot(dx, dy);
        if ((dist < 175 && dist > 38) || (dx < 55 && dy < 220)) {
          k.dodged = true;
          callbacks.onKnifeDodged?.(turkey.x, turkey.y - 84);
        }
      }

      if (k.life <= 0 || k.y > GROUND_Y + 40) {
        this.knives.splice(i, 1);
      }
    }

    // Update cluck decoys
    for (let i = this.decoys.length - 1; i >= 0; i--) {
      const d = this.decoys[i];
      d.life -= dt;
      d.pulse += dt * 4.5;
      if (d.life <= 0) {
        this.decoys.splice(i, 1);
      }
    }

    // Collect Golden Corn & Cranberries
    const tBox = turkey.hitbox;
    for (const item of stage.pickups) {
      if (item.collected) continue;
      const dist = Math.hypot(item.x - (tBox.x + tBox.w * 0.5), item.y - (tBox.y + tBox.h * 0.5));
      if (dist < 42) {
        item.collected = true;
        callbacks.onPickup?.(item);
      }
    }
  }

  checkPlayerHits(stage, turkey) {
    if (turkey.hidden || turkey.invulnTimer > 0 || turkey.dashTimer > 0) return null;
    const tBox = turkey.hitbox;

    // Check spinning carving knives
    for (let i = this.knives.length - 1; i >= 0; i--) {
      const k = this.knives[i];
      if (k.telegraph > 0) continue;
      const dist = Math.hypot(k.x - (tBox.x + tBox.w * 0.5), k.y - (tBox.y + tBox.h * 0.5));
      if (dist < k.radius + 18) {
        this.knives.splice(i, 1);
        return { source: 'knife', knockDir: k.vx >= 0 ? 1 : -1 };
      }
    }

    // Check open roaring ovens (fair firebox hitbox matching visible iron oven silhouette)
    for (const oven of stage.ovens) {
      const flameTop = oven.heatActive ? oven.y + 8 : oven.y + 34;
      const overlapX = tBox.x + tBox.w > oven.x + 18 && tBox.x < oven.x + oven.w - 18;
      const overlapY = tBox.y + tBox.h > flameTop && tBox.y < oven.y + oven.h;
      if (overlapX && overlapY) {
        const knockDir = turkey.x < oven.x + oven.w * 0.5 ? -1 : 1;
        return { source: 'oven', knockDir };
      }
    }

    return null;
  }
}
