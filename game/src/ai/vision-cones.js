/**
 * Volumetric sight-cone evaluation & scent-trail detection math
 * for Farmer Jed, Chef Martha, and Barn Hound Buster.
 */

export function isTurkeyInVisionCone(hunter, turkey) {
  if (turkey.hidden || turkey.stealthShieldTimer > 0) return false;
  const ox = hunter.x + hunter.facing * 20;
  const oy = hunter.y - 54;
  const dx = turkey.x - ox;
  const dy = turkey.centerY - oy;
  const dist = Math.hypot(dx, dy);
  if (dist > hunter.visionRange) return false;
  if (dist < 48) return true;

  const angleToBird = Math.atan2(dy, dx);
  const coneDir = hunter.facing > 0 ? 0 : Math.PI;
  let diff = angleToBird - coneDir;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return Math.abs(diff) <= hunter.visionHalfAngle;
}

export function findFreshestScent(hound, turkey) {
  if (turkey.hidden || turkey.stealthShieldTimer > 0) return null;
  let best = null;
  let bestDist = hound.scentRange || 340;
  for (const node of turkey.scentNodes) {
    const d = Math.abs(node.x - hound.x);
    if (d < bestDist) {
      bestDist = d;
      best = node;
    }
  }
  return best;
}
