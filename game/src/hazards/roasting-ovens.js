/**
 * Cast-iron 425°F Roasting Ovens, potbelly stoves & cellar braziers:
 * manages cyclical heat surges, flame plume hitboxes, and clean oven-vault awards.
 */

import { GROUND_Y } from '../sim/constants.js';

export function updateRoastingOvens(ovens, elapsed, turkey, coolScale, hooks) {
  for (const o of ovens) {
    const cycle = (o.cycle || 3.4) / Math.max(0.6, coolScale || 1);
    const phase = ((elapsed + o.phase) % cycle) / cycle;
    const prevBlast = o.blasting;

    if (phase < 0.45) {
      o.blasting = false;
      o.warning = false;
      o.flameIntensity = 0.32 + Math.sin(elapsed * 8 + o.phase) * 0.08;
    } else if (phase < 0.65) {
      o.blasting = false;
      o.warning = true;
      o.flameIntensity = 0.62;
    } else {
      o.blasting = true;
      o.warning = false;
      o.flameIntensity = 1.0;
    }

    if (o.blasting && !prevBlast) {
      hooks.onOvenBlast?.(o.x + o.w * 0.5, GROUND_Y - o.h);
    }

    // Detect clean vault directly above an oven!
    const center = o.x + o.w * 0.5;
    if (!o.vaulted && !turkey.onGround && Math.abs(turkey.x - center) < o.w * 0.55 && turkey.y < GROUND_Y - o.h + 12) {
      o.vaulted = true;
      hooks.onOvenVaulted?.(center, GROUND_Y - o.h - 24);
    }
  }
}

export function checkOvenCollision(ovens, turkey) {
  const hb = turkey.hitbox;
  for (const o of ovens) {
    if (!o.blasting) continue;
    const fx = o.x + 16;
    const fw = o.w - 32;
    const fy = GROUND_Y - o.h - 32;
    const fh = o.h + 26;
    if (hb.x < fx + fw && hb.x + hb.w > fx && hb.y < fy + fh && hb.y + hb.h > fy) {
      return { source: 'oven', knockDir: turkey.x >= o.x + o.w * 0.5 ? 1 : -1 };
    }
  }
  return null;
}
