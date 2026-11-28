/**
 * Environmental kitchen & farmyard traps:
 * rising brine/kettle steam vents, gravy slicks, and animated freed coop mates.
 */

export function updateKitchenTraps(stage, dt, turkey, hooks) {
  for (const v of stage.steamVents) {
    v.phase += dt * 1.8;
    v.active = Math.sin(v.phase) > 0.35;
    if (v.active && !turkey.hidden) {
      const inCol = Math.abs(turkey.x - v.x) < 28 && turkey.y <= v.y && turkey.y >= v.y - v.h;
      if (inCol) {
        // Thermal updraft pushes Barnaby upward toward rafters!
        turkey.vy = Math.min(turkey.vy, -360);
        turkey.flutterStamina = Math.min(1, turkey.flutterStamina + dt * 0.9);
        hooks.onThermalLift?.(v.x, v.y - 40);
      }
    }
  }

  for (const c of stage.cages) {
    if (c.freed) {
      c.escapeTimer += dt;
      c.birdX = (c.birdX ?? c.x + c.w * 0.5) + 210 * dt;
      c.birdY = (c.birdY ?? c.y + c.h * 0.6) - 130 * dt;
    }
  }
}
