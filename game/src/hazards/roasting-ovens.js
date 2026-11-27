/**
 * Roaring Thanksgiving Ovens, Stoves, Braziers & Ember Pits:
 * cyclic telegraphing, hearth heat waves, oven-vault bonuses, and firebox collision.
 */

export function updateRoastingOvens(ovens, elapsed, turkey, callbacks) {
  for (const oven of ovens) {
    const phase = ((elapsed + oven.cycleOffset) % oven.period) / oven.period;
    const wasActive = oven.heatActive;
    oven.telegraphing = phase >= 0.42 && phase < 0.62;
    oven.heatActive = phase >= 0.62 && phase < 0.93;
    oven.doorOpen = phase >= 0.42 && phase < 0.96 ? 1 : 0.38;
    oven.flameIntensity = oven.heatActive ? 1.0 : oven.telegraphing ? 0.58 : 0.28;

    if (oven.heatActive && !wasActive) {
      callbacks.onOvenBlast?.(oven.x + oven.w * 0.5, oven.y + 44);
    }

    const ovenCenter = oven.x + oven.w * 0.5;
    if (
      !oven.vaultAwarded &&
      !turkey.onGround &&
      Math.abs(turkey.x - ovenCenter) < oven.w * 0.52 &&
      turkey.y < oven.y + 20
    ) {
      oven.vaultAwarded = true;
      callbacks.onOvenVaulted?.(ovenCenter, oven.y - 26);
    }
  }
}

export function checkOvenCollision(ovens, turkey) {
  const tBox = turkey.hitbox;
  for (const oven of ovens) {
    const flameTop = oven.heatActive ? oven.y + 10 : oven.y + 36;
    const overlapX = tBox.x + tBox.w > oven.x + 18 && tBox.x < oven.x + oven.w - 18;
    const overlapY = tBox.y + tBox.h > flameTop && tBox.y < oven.y + oven.h;
    if (overlapX && overlapY) {
      return { source: 'oven', knockDir: turkey.x < oven.x + oven.w * 0.5 ? -1 : 1 };
    }
  }
  return null;
}
