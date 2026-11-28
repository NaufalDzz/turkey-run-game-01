/**
 * Stealth cover detection, floor scent-trail emission (for Barn Hound Buster),
 * stance evaluation (HIDDEN / RAFTERS / COVER NEAR / EXPOSED), and cage rescues.
 */

import { HIGH_TIER_Y, MID_TIER_Y } from './constants.js';

export function findNearestHidingSpot(turkey, spots, rangeScale = 1) {
  let best = null;
  let bestDist = 82 * rangeScale;
  for (const s of spots) {
    const dx = Math.abs(turkey.x - (s.x + s.w * 0.5));
    const dy = Math.abs(turkey.y - (s.y + s.h));
    if (dx < bestDist && dy < 54) {
      bestDist = dx;
      best = s;
    }
  }
  return best;
}

export function getElevationTier(turkey) {
  if (turkey.y <= HIGH_TIER_Y + 26) return { tier: 3, label: 'RAFTERS', short: 'TIER 3 · RAFTERS' };
  if (turkey.y <= MID_TIER_Y + 26) return { tier: 2, label: 'COUNTER', short: 'TIER 2 · COUNTER' };
  return { tier: 1, label: 'FLOOR', short: 'TIER 1 · FLOOR' };
}

export function getStealthStance(turkey, spots, rangeScale = 1) {
  if (turkey.hidden) return { code: 'HIDDEN', color: '#15803d', text: 'HIDDEN' };
  if (turkey.y <= HIGH_TIER_Y + 26) return { code: 'RAFTERS', color: '#0369a1', text: 'IN RAFTERS' };
  const near = findNearestHidingSpot(turkey, spots, rangeScale);
  if (near) return { code: 'COVER', color: '#b45309', text: 'COVER NEAR' };
  return { code: 'EXPOSED', color: '#991b1b', text: 'EXPOSED' };
}

export function checkCoopMateRescue(turkey, cages) {
  for (const c of cages) {
    if (c.freed) continue;
    const dx = Math.abs(turkey.x - (c.x + c.w * 0.5));
    const dy = Math.abs(turkey.centerY - (c.y + c.h * 0.5));
    if (dx < 58 && dy < 56) {
      c.freed = true;
      c.escapeTimer = 0.01;
      return c;
    }
  }
  return null;
}
