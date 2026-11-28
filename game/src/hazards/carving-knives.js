/**
 * Spinning Carving Knives & Butcher Cleavers with dashed warning arcs & close-call detection.
 */

import { GROUND_Y } from '../sim/constants.js';

export class CarvingKnifeManager {
  constructor() { this.knives = []; this.timers = new Map(); }
  reset() { this.knives = []; this.timers.clear(); }

  spawnThrownKnife(sx, sy, tx, ty) {
    const dx = tx - sx, tt = Math.max(0.68, Math.min(1.18, Math.max(140, Math.abs(dx)) / 420));
    const vx = dx / tt, vy = (ty - sy - 270 * tt * tt) / tt;
    this.knives.push({ x: sx, y: sy, vx, vy, g: 540, rot: Math.atan2(vy, vx), spin: vx >= 0 ? 11.5 : -11.5, dodged: false, trail: [{ x: sx, y: sy }] });
  }

  spawnCeilingDrop(x, y, vx = -110) {
    this.knives.push({ x, y, vx, vy: 60, g: 640, rot: Math.PI * 0.5, spin: -9.5, dodged: false, trail: [{ x, y }] });
  }

  update(dt, spawners, turkey, hooks) {
    spawners.forEach((sp, i) => {
      if (Math.abs(sp.x - turkey.x) > 560) return;
      const t = (this.timers.get(i) ?? sp.offset ?? 0.6) - dt;
      if (t <= 0) { this.timers.set(i, sp.interval || 2.4); this.spawnCeilingDrop(sp.x, sp.y, sp.vx ?? -95); hooks.onKnifeSpawn?.(); }
      else this.timers.set(i, t);
    });
    for (const k of this.knives) {
      k.vy += k.g * dt; k.x += k.vx * dt; k.y += k.vy * dt; k.rot += k.spin * dt;
      k.trail.push({ x: k.x, y: k.y }); if (k.trail.length > 9) k.trail.shift();
      if (!k.dodged && !turkey.hidden) {
        const d = Math.hypot(k.x - turkey.x, k.y - turkey.centerY);
        if (d < 130 && d > 36) { k.dodged = true; hooks.onKnifeDodged?.(turkey.x, turkey.centerY - 38); }
      }
    }
    this.knives = this.knives.filter((k) => k.y < GROUND_Y + 24 && k.y > 40);
  }

  checkHit(turkey) {
    const hb = turkey.hitbox;
    for (const k of this.knives) if (k.x + 14 > hb.x && k.x - 14 < hb.x + hb.w && k.y + 14 > hb.y && k.y - 14 < hb.y + hb.h) return { source: 'knife', knockDir: k.vx >= 0 ? 1 : -1 };
    return null;
  }
}
