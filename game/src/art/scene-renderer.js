/**
 * Layered 2.5D diorama scene composer:
 * draws stage backdrop, perspective floor, multi-elevation platforms, ovens,
 * volumetric sight cones, Buster scent trails, all 3 hunters, Barnaby, knives, and FX.
 */

import { findNearestHidingSpot } from '../sim/stealth-cover.js';
import { drawCharacterPortrait, drawChefMartha, drawCoopCage, drawFarmerJed, drawHoundBuster, drawTurkeyCharacter } from './character-sprites.js';
import { drawFreedomGoal, drawFreedomMeadowBackdrop, drawPerspectiveFloor, drawStageBackdrop } from './diorama-backdrops.js';
import { drawCarvingKnife, drawGravyAndSteam, drawHidingSpot, drawPickupsAndDecoys, drawPlatforms, drawRoastingOven } from './hazard-art.js';
import { drawParticlesAndAtmosphere, drawScentTrail, drawVolumetricVisionCone, drawWorldParticles } from './lighting-fx.js';

export class DioramaRenderer {
  renderWorld(ctx, state) {
    const { clock, stage, turkey, hunters, knives, decoys, particles, cameraX, shakeX, shakeY, mods } = state;
    const stageId = stage.meta.id;

    ctx.save();
    ctx.translate(shakeX, shakeY);
    drawStageBackdrop(ctx, stageId, cameraX, clock);

    ctx.save();
    ctx.translate(-cameraX, 0);

    drawPerspectiveFloor(ctx, stageId, cameraX, stage.lengthPx);
    drawGravyAndSteam(ctx, stage.gravySlicks, stage.steamVents, clock);
    drawPlatforms(ctx, stage.platforms);
    drawFreedomGoal(ctx, stage.goalX, stageId, stage.meta.goalLabel, clock);

    // Volumetric hunter vision cones + Buster floor scent trail
    drawVolumetricVisionCone(ctx, hunters.jed);
    drawVolumetricVisionCone(ctx, hunters.martha);
    drawScentTrail(ctx, turkey.scentNodes, clock);

    const nearSpot = findNearestHidingSpot(turkey, stage.hidingSpots, mods?.coverRangeScale || 1);
    for (const spot of stage.hidingSpots) {
      if (!turkey.hidden || turkey.hidingSpot !== spot) {
        drawHidingSpot(ctx, spot, false, nearSpot === spot && state.mode === 'playing', clock);
      }
    }

    for (const oven of stage.ovens) drawRoastingOven(ctx, oven, clock);
    for (const cage of stage.cages) drawCoopCage(ctx, cage, clock);
    drawPickupsAndDecoys(ctx, stage.pickups, decoys, clock);

    // Turkey hero (peeking behind cover or leaping cleanly in open diorama!)
    if (turkey.hidden && turkey.hidingSpot) {
      drawTurkeyCharacter(ctx, turkey, true, clock);
      drawHidingSpot(ctx, turkey.hidingSpot, true, false, clock);
    } else {
      drawTurkeyCharacter(ctx, turkey, false, clock);
    }

    // All 3 Pursuit Hunters
    drawHoundBuster(ctx, hunters.buster, clock);
    drawChefMartha(ctx, hunters.martha, clock);
    drawFarmerJed(ctx, hunters.jed, clock);

    // Gleaming carving knives
    for (const k of knives) drawCarvingKnife(ctx, k);

    drawWorldParticles(ctx, particles);
    ctx.restore();

    drawParticlesAndAtmosphere(ctx, particles, stageId, state.damageFlash);
    ctx.restore();
  }

  renderVictoryBackdrop(ctx, clock, leaves, build) {
    drawFreedomMeadowBackdrop(ctx, clock, leaves, drawTurkeyCharacter, drawFarmerJed, drawHoundBuster, build);
  }

  drawPortrait(ctx, role, cx, cy, size) {
    drawCharacterPortrait(ctx, role, cx, cy, size);
  }
}
