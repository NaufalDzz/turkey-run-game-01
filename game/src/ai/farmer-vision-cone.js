/**
 * Farmer Jed volumetric vision cone checks & suspicion/alert meter computation.
 */

export function canFarmerSeeTurkey(farmer, turkey) {
  if (turkey.hidden) return false;
  const dx = turkey.x - farmer.x;
  const dist = Math.abs(dx);
  if (dist > farmer.visionRange) return false;
  if (dist < 108 && Math.abs(turkey.y - farmer.y) < 122) return true;

  const inFront = (dx >= 0 && farmer.facing > 0) || (dx <= 0 && farmer.facing < 0);
  if (!inFront) return false;

  const dy = Math.abs(turkey.centerY - (farmer.y - 74));
  return dy < 158 + dist * 0.35;
}

export function getFarmerAlertMetric(farmer) {
  if (farmer.state === 'lunge') return { ratio: 1.0, label: 'LUNGING!', color: '#ef4444' };
  if (farmer.state === 'alerted') return { ratio: 0.88, label: 'SPOTTED!', color: '#dc2626' };
  if (farmer.state === 'suspicious') {
    const ratio = Math.max(0.38, Math.min(0.72, 0.35 + farmer.suspicion * 0.45));
    return { ratio, label: 'SEARCHING', color: '#f59e0b' };
  }
  return { ratio: Math.max(0.1, farmer.suspicion * 0.35), label: 'PATROL', color: '#eab308' };
}
