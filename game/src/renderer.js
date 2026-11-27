/**
 * Lightweight scene rendering orchestrator for GOBBLE BREAK.
 * Composes stage backdrops, hazards, hiding spots, Barnaby & Farmer Jed,
 * particles, comic popups, and warm harvest lighting in clean depth order.
 */

import {
  drawBarnBackdrop,
  drawFarmyardBackdrop,
  drawFloorSurface,
  drawFreedomGoal,
  drawKitchenBackdrop,
  drawVictoryBackdrop,
} from './backdrop-art.js';
import {
  drawCharacterPortrait,
  drawDefeatedFarmer,
  drawFarmerCharacter,
  drawFarmerVisionCone,
  drawTurkeyCharacter,
} from './character-art.js';
import { GAME_HEIGHT, GAME_WIDTH, PALETTE } from './constants.js';
import {
  drawCarvingKnife,
  drawCluckDecoys,
  drawGravySlicks,
  drawHazardOven,
  drawHidingSpot,
  drawPickups,
  drawPlatforms,
  drawStageProps,
  drawStealthRing,
} from './hazard-art.js';

export class GameRenderer {
  renderWorld(ctx, state) {
    const { clock, stage, turkey, farmer, hazards, particles, cameraX, shakeX, shakeY } = state;
    const stageIdx = stage.meta.id;

    ctx.save();
    ctx.translate(shakeX, shakeY);

    // 1. Layered stage parallax backdrop
    if (stageIdx === 0) {
      drawFarmyardBackdrop(ctx, cameraX, clock);
    } else if (stageIdx === 1) {
      drawBarnBackdrop(ctx, cameraX);
    } else {
      drawKitchenBackdrop(ctx, cameraX);
    }

    // 2. Ambient drifting autumn leaves BEHIND gameplay actors & popups (never obscuring text!)
    this.drawAutumnLeaves(ctx, particles.leaves, stageIdx);

    // 3. World-space gameplay layer
    ctx.save();
    ctx.translate(-cameraX, 0);

    drawFloorSurface(ctx, stageIdx, cameraX, stage.lengthPx);
    drawGravySlicks(ctx, stage.gravySlicks);
    drawStageProps(ctx, stage.props);
    drawPlatforms(ctx, stage.platforms);
    drawFreedomGoal(ctx, stage.goalX, stageIdx, stage.meta.goalLabel);
    drawFarmerVisionCone(ctx, farmer);

    for (const spot of stage.hidingSpots) {
      if (!turkey.hidden || turkey.hidingSpot !== spot) {
        drawHidingSpot(ctx, spot, false, clock);
      }
    }

    for (const oven of stage.ovens) {
      drawHazardOven(ctx, oven, clock);
    }

    drawPickups(ctx, stage.pickups, clock);
    drawCluckDecoys(ctx, hazards.decoys);

    if (turkey.hidden && turkey.hidingSpot) {
      drawTurkeyCharacter(ctx, turkey, true, clock);
      drawHidingSpot(ctx, turkey.hidingSpot, true, clock);
      drawStealthRing(ctx, turkey.hidingSpot, clock);
    } else {
      drawTurkeyCharacter(ctx, turkey, false, clock);
    }

    drawFarmerCharacter(ctx, farmer);

    for (const knife of hazards.knives) {
      drawCarvingKnife(ctx, knife);
    }

    this.drawParticles(ctx, particles.particles);
    this.drawPopups(ctx, particles.popups);

    ctx.restore();

    // 4. Warm golden harvest vignette & hit flash
    this.drawWarmVignette(ctx, stageIdx, state.damageFlash);
    ctx.restore();
  }

  renderVictoryBackdrop(ctx, clock, leaves) {
    drawVictoryBackdrop(ctx, clock, leaves, drawTurkeyCharacter, drawDefeatedFarmer);
  }

  drawPortrait(ctx, role, cx, cy, size) {
    drawCharacterPortrait(ctx, role, cx, cy, size);
  }

  drawParticles(ctx, particles) {
    for (const p of particles) {
      const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      if (p.kind === 'feather') {
        ctx.fillStyle = p.color;
        ctx.strokeStyle = PALETTE.ink;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.36, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (p.kind === 'flour') {
        ctx.fillStyle = 'rgba(255, 251, 235, 0.72)';
        ctx.beginPath();
        ctx.arc(0, 0, p.size * (1.35 - alpha * 0.35), 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'ember') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size * 0.5, -p.size * 0.5, p.size, p.size);
      }
      ctx.restore();
    }
  }

  drawPopups(ctx, popups) {
    for (const pop of popups) {
      const alpha = Math.min(1, pop.life / 0.35);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = '900 20px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 5.5;
      ctx.strokeStyle = PALETTE.ink;
      ctx.strokeText(pop.text, pop.x, pop.y);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
      ctx.restore();
    }
  }

  drawAutumnLeaves(ctx, leaves, stageIdx) {
    // Keep outdoor Farmyard richly leafy, Barn lightly dusty, Kitchen nearly clear so action pops
    const count = stageIdx === 0 ? 22 : stageIdx === 1 ? 8 : 4;
    for (let i = 0; i < count; i++) {
      const leaf = leaves[i];
      ctx.save();
      ctx.globalAlpha = stageIdx === 2 ? 0.5 : 0.9;
      ctx.translate(leaf.x, leaf.y);
      ctx.rotate(leaf.rot);
      ctx.fillStyle = leaf.color;
      ctx.strokeStyle = 'rgba(36, 20, 12, 0.5)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(0, 0, leaf.size, leaf.size * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  drawWarmVignette(ctx, stageIdx, damageFlash) {
    const vig = ctx.createRadialGradient(
      GAME_WIDTH * 0.5,
      GAME_HEIGHT * 0.5,
      GAME_WIDTH * 0.36,
      GAME_WIDTH * 0.5,
      GAME_HEIGHT * 0.5,
      GAME_WIDTH * 0.72,
    );
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, stageIdx === 2 ? 'rgba(38, 16, 6, 0.32)' : 'rgba(28, 12, 5, 0.24)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    if (damageFlash > 0) {
      ctx.fillStyle = `rgba(220, 38, 38, ${damageFlash * 0.34})`;
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    }
  }
}
