/**
 * Aimed Cluck Decoys & Golden Corn / Cranberry collectible manager.
 */

export class CluckDecoyManager {
  constructor() {
    this.decoys = [];
  }

  reset() {
    this.decoys = [];
  }

  spawnDecoy(x, y, durationScale = 1.0) {
    const maxLife = 3.5 * durationScale;
    this.decoys.push({ x, y, life: maxLife, maxLife, pulse: 0, wide: durationScale > 1.1 });
  }

  update(dt, pickups, turkey, pickupRadius, callbacks) {
    for (let i = this.decoys.length - 1; i >= 0; i--) {
      const d = this.decoys[i];
      d.life -= dt;
      d.pulse += dt * 4.5;
      if (d.life <= 0) this.decoys.splice(i, 1);
    }

    const tBox = turkey.hitbox;
    const tcx = tBox.x + tBox.w * 0.5;
    const tcy = tBox.y + tBox.h * 0.5;
    for (const item of pickups) {
      if (item.collected) continue;
      if (Math.hypot(item.x - tcx, item.y - tcy) < pickupRadius) {
        item.collected = true;
        callbacks.onPickup?.(item);
      }
    }
  }
}
