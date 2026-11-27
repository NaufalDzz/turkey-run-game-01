/**
 * Gleaming spinning Carving Knives & Chopping Cleavers:
 * Farmer-thrown arcs, stage spawners, telegraph trajectories,
 * responsive close-call dodge scoring, and collision detection.
 */

import { GROUND_Y } from '../sim/constants.js';

export class CarvingKnifeManager {
  constructor() { this.knives = []; }
  reset() { this.knives = []; }

  spawnThrownKnife(fromX, fromY, targetX, targetY) {
    const dx = targetX - fromX; const dy = targetY - fromY;
    const dist = Math.hypot(dx, dy) || 1;
    const vx = (dx / dist) * 475; const vy = (dy / dist) * 475 - 95;
    this.knives.push({
      x: fromX, y: fromY, vx, vy, gravity: 210, angle: Math.atan2(vy, vx),
      spin: vx >= 0 ? 11.5 : -11.5, radius: 22, life: 2.8, telegraph: 0.3, dodged: false, kind: 'thrown',
    });
  }

  spawnStageKnife(x, y, mode = 'arc') {
    const isChop = mode === 'chop';
    this.knives.push({
      x, y, vx: isChop ? -140 : -285, vy: isChop ? 56 : -42, gravity: isChop ? 550 : 335,
      angle: isChop ? -0.6 : -0.3, spin: isChop ? -13.0 : -12.0,
      radius: isChop ? 24 : 22, life: 2.4, telegraph: isChop ? 0.5 : 0.42, dodged: false, kind: mode,
    });
  }

  update(dt, spawners, turkey, callbacks) {
    for (const sp of spawners) {
      const dist = sp.x - turkey.x;
      if (dist > -120 && dist < 580) {
        sp.timer -= dt;
        if (sp.timer <= 0) {
          sp.timer = sp.cooldown;
          this.spawnStageKnife(sp.x, sp.y, sp.mode);
          callbacks.onKnifeSpawn?.(sp.x, sp.y);
        }
      }
    }

    for (let i = this.knives.length - 1; i >= 0; i--) {
      const k = this.knives[i];
      if (k.telegraph > 0) {
        k.telegraph = Math.max(0, k.telegraph - dt);
        k.angle += k.spin * dt * 0.35;
        continue;
      }
      k.life -= dt; k.vy += k.gravity * dt;
      k.x += k.vx * dt; k.y += k.vy * dt; k.angle += k.spin * dt;

      // Register genuine close-call knife dodges when Barnaby jumps/dashes past an active blade!
      if (!k.dodged && !turkey.hidden) {
        const dx = Math.abs(k.x - turkey.centerX);
        const dy = Math.abs(k.y - turkey.centerY);
        const dist = Math.hypot(dx, dy);
        const passed = (k.vx < 0 && k.x < turkey.x - 16 && dx < 280) || (k.vx > 0 && k.x > turkey.x + 20 && dx < 260);
        if ((dist < 225 && dist > 38) || passed) {
          k.dodged = true;
          callbacks.onKnifeDodged?.(turkey.x + 140, turkey.y - 110);
        }
      }

      if (k.life <= 0 || k.y > GROUND_Y + 42) this.knives.splice(i, 1);
    }
  }

  checkHit(turkey) {
    const b = turkey.hitbox;
    const tcx = b.x + b.w * 0.5; const tcy = b.y + b.h * 0.5;
    for (let i = this.knives.length - 1; i >= 0; i--) {
      const k = this.knives[i];
      if (k.telegraph > 0) continue;
      if (Math.hypot(k.x - tcx, k.y - tcy) < k.radius + 17) {
        this.knives.splice(i, 1);
        return { source: 'knife', knockDir: k.vx >= 0 ? 1 : -1 };
      }
    }
    return null;
  }
}
