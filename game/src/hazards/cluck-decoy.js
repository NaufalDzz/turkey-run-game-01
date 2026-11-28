/**
 * Mouse-aimed Cluck/Acorn Decoys (sound ripples that lure Farmer Jed & Hound Buster)
 * plus harvest corn & ruby cranberry pickup collection with magnet support.
 */

export class CluckDecoyManager {
  constructor() {
    this.decoys = [];
  }

  reset() {
    this.decoys = [];
  }

  spawnDecoy(x, y, durScale = 1) {
    this.decoys.push({
      x,
      y,
      life: 3.4 * durScale,
      maxLife: 3.4 * durScale,
      pulse: 0,
    });
  }

  update(dt, pickups, turkey, pickupRadius, hooks) {
    for (const d of this.decoys) {
      d.life -= dt;
      d.pulse += dt * 4.5;
    }
    this.decoys = this.decoys.filter((d) => d.life > 0);

    for (const it of pickups) {
      if (it.collected) continue;
      const dx = turkey.x - it.x;
      const dy = turkey.centerY - it.y;
      const dist = Math.hypot(dx, dy);
      if (dist < pickupRadius * 1.45 && dist > 26) {
        it.x += (dx / dist) * 280 * dt;
        it.y += (dy / dist) * 280 * dt;
      }
      if (dist < 42) {
        it.collected = true;
        hooks.onPickup?.(it);
      }
    }
  }
}
