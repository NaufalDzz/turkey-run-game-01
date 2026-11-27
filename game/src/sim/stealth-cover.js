/**
 * Stealth cover detection for hay bales, cider barrels, oak casks & pantry crates.
 */

import { GROUND_Y } from './constants.js';

export function findNearbyHidingSpot(turkey, hidingSpots) {
  for (const spot of hidingSpots) {
    const cx = spot.x + spot.w * 0.5;
    if (Math.abs(turkey.x - cx) <= spot.w * 0.64 && Math.abs(turkey.y - GROUND_Y) < 28) {
      return spot;
    }
  }
  return null;
}

export function getStealthStatus(turkey, nearbyCover) {
  if (turkey.hidden) return { label: 'HIDDEN', color: '#4ade80', bg: '#14532d' };
  if (nearbyCover) return { label: 'COVER NEAR', color: '#fde047', bg: '#713f12' };
  return { label: 'EXPOSED', color: '#fca5a5', bg: '#7f1d1d' };
}
