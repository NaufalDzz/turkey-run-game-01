/**
 * 6-Stage Campaign Route Planner & Live Room Minimap Projector:
 * tracks escape route progression (Coop Yard -> Grand Kitchen) and projects
 * multi-elevation tiers, hunter cones, ovens, and exit beacons onto the HUD minimap.
 */

export function buildRouteMinimapData(stage, turkey, hunters, decoys) {
  const len = Math.max(1, stage.lengthPx);
  const normX = (x) => Math.max(0, Math.min(1, x / len));
  const normY = (y) => Math.max(0.08, Math.min(0.92, (y - 240) / 430));

  return {
    turkey: { x: normX(turkey.x), y: normY(turkey.y), hidden: turkey.hidden },
    goalX: normX(stage.goalX),
    remainingMeters: Math.max(0, Math.round(((stage.goalX - turkey.x) / len) * 200)),
    ovens: stage.ovens.map((o) => ({ x: normX(o.x), active: o.flameIntensity > 0.4 })),
    hideouts: stage.hidingSpots.map((h) => ({ x: normX(h.x), y: normY(h.y) })),
    platforms: stage.platforms.map((p) => ({ x: normX(p.x), w: p.w / len, y: normY(p.y), tier: p.tier })),
    decoys: decoys.map((d) => ({ x: normX(d.x), y: normY(d.y) })),
    hunters: hunters
      .filter((h) => h.active)
      .map((h) => ({
        id: h.id,
        x: normX(h.x),
        y: normY(h.y),
        facing: h.facing,
        alert: h.alertRatio,
        state: h.state,
      })),
  };
}

export function getNextStageIntel(stageMeta) {
  if (!stageMeta) return { threats: [], tip: '' };
  return {
    name: stageMeta.name,
    subtitle: stageMeta.subtitle,
    hunters: stageMeta.hunterRoster.map((h) => h.toUpperCase()).join(' · '),
    threats: stageMeta.threatNotes,
    tip: stageMeta.tacticalTip,
  };
}
