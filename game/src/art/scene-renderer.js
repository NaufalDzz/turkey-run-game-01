/**
 * Layered painterly scene renderer for GOBBLE BREAK v2:
 * composes stage backdrops, sunlit dust motes, floor, furniture, luminous vision cones,
 * roaring ovens, Barnaby & Farmer Jed, gleaming knives, particles & warm vignette.
 */

import { GAME_HEIGHT, GAME_WIDTH } from '../sim/constants.js';
import { drawHarvestBarnBackdrop, drawPumpkinYardBackdrop, drawVictoryBackdrop } from './backdrop-farm-barn.js';
import { drawFarmhouseKitchenBackdrop, drawFloorSurface, drawFreedomGoal, drawSmokeCellarBackdrop } from './backdrop-kitchen-cellar.js';
import { drawCharacterPortrait, drawDefeatedFarmer, drawFarmerCharacter, drawFarmerVisionCone } from './farmer-sprite.js';
import { drawCarvingKnife, drawCluckDecoys, drawGravySlicks, drawHazardOven, drawHidingSpot, drawPickups, drawPlatforms, drawStageProps, drawStealthRing } from './hazard-sprites.js';
import { drawTurkeyCharacter } from './turkey-sprite.js';

export class GameRenderer {
  renderWorld(ctx, state) {
    const { clock, stage, turkey, farmer, knives, decoys, particles, cameraX, shakeX, shakeY } = state;
    const idx = stage.meta.id;

    ctx.save();
    ctx.translate(shakeX, shakeY);

    if (idx === 0) drawPumpkinYardBackdrop(ctx, cameraX, clock);
    else if (idx === 1) drawHarvestBarnBackdrop(ctx, cameraX, clock);
    else if (idx === 2) drawSmokeCellarBackdrop(ctx, cameraX, clock);
    else drawFarmhouseKitchenBackdrop(ctx, cameraX, clock);

    this.drawDustMotes(ctx, particles.motes, idx);
    this.drawAutumnLeaves(ctx, particles.leaves, idx);

    ctx.save();
    ctx.translate(-cameraX, 0);
    drawFloorSurface(ctx, idx, cameraX, stage.lengthPx);
    drawGravySlicks(ctx, stage.gravySlicks);
    drawStageProps(ctx, stage.props);
    drawPlatforms(ctx, stage.platforms);
    drawFreedomGoal(ctx, stage.goalX, idx, stage.meta.goalLabel);
    drawFarmerVisionCone(ctx, farmer);

    for (const spot of stage.hidingSpots) {
      if (!turkey.hidden || turkey.hidingSpot !== spot) drawHidingSpot(ctx, spot, false, clock);
    }
    for (const oven of stage.ovens) drawHazardOven(ctx, oven, clock);

    drawPickups(ctx, stage.pickups, clock);
    drawCluckDecoys(ctx, decoys);

    if (turkey.hidden && turkey.hidingSpot) {
      drawTurkeyCharacter(ctx, turkey, true, clock);
      drawHidingSpot(ctx, turkey.hidingSpot, true, clock);
      drawStealthRing(ctx, turkey.hidingSpot, clock);
    } else {
      drawTurkeyCharacter(ctx, turkey, false, clock);
    }

    drawFarmerCharacter(ctx, farmer);
    for (const knife of knives) drawCarvingKnife(ctx, knife);

    this.drawParticles(ctx, particles.particles);
    this.drawPopups(ctx, particles.popups);
    ctx.restore();

    this.drawWarmVignette(ctx, idx, state.damageFlash);
    ctx.restore();
  }

  renderVictoryBackdrop(ctx, clock, leaves) {
    drawVictoryBackdrop(ctx, clock, leaves, drawTurkeyCharacter, drawDefeatedFarmer);
  }

  drawPortrait(ctx, role, cx, cy, size) {
    drawCharacterPortrait(ctx, role, cx, cy, size);
  }

  drawDustMotes(ctx, motes, idx) {
    const base = idx === 3 ? 0.36 : 0.28;
    for (const m of motes) {
      ctx.fillStyle = `rgba(255,244,198,${(base * (0.5 + 0.5 * Math.sin(m.phase))).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(m.x + Math.sin(m.phase) * 14, m.y, m.r, 0, Math.PI * 2); ctx.fill();
    }
  }

  drawParticles(ctx, particles) {
    for (const p of particles) {
      const a = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.save(); ctx.globalAlpha = a; ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      if (p.kind === 'feather') {
        ctx.fillStyle = p.color; ctx.strokeStyle = '#2b150a'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.ellipse(0, 0, p.size, p.size * 0.36, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else if (p.kind === 'flour') {
        ctx.fillStyle = 'rgba(255,251,235,0.72)';
        ctx.beginPath(); ctx.arc(0, 0, p.size * (1.35 - a * 0.35), 0, Math.PI * 2); ctx.fill();
      } else if (p.kind === 'ember') {
        ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(0, 0, p.size, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = p.color; ctx.fillRect(-p.size * 0.5, -p.size * 0.5, p.size, p.size);
      }
      ctx.restore();
    }
  }

  drawPopups(ctx, popups) {
    for (const pop of popups) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, pop.life / 0.32);
      ctx.font = '900 18px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center'; ctx.lineWidth = 5; ctx.strokeStyle = '#24140c';
      ctx.strokeText(pop.text, pop.x, pop.y);
      ctx.fillStyle = pop.color; ctx.fillText(pop.text, pop.x, pop.y);
      ctx.restore();
    }
  }

  drawAutumnLeaves(ctx, leaves, idx) {
    const count = idx === 0 ? 22 : idx === 1 ? 8 : 3;
    for (let i = 0; i < count; i++) {
      const l = leaves[i];
      ctx.save(); ctx.globalAlpha = idx >= 2 ? 0.42 : 0.88;
      ctx.translate(l.x, l.y); ctx.rotate(l.rot);
      ctx.fillStyle = l.color;
      ctx.beginPath(); ctx.ellipse(0, 0, l.size, l.size * 0.52, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  drawWarmVignette(ctx, idx, damageFlash) {
    const vig = ctx.createRadialGradient(GAME_WIDTH * 0.5, GAME_HEIGHT * 0.5, GAME_WIDTH * 0.34, GAME_WIDTH * 0.5, GAME_HEIGHT * 0.5, GAME_WIDTH * 0.74);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, idx >= 2 ? 'rgba(24,10,4,0.42)' : 'rgba(26,11,5,0.26)');
    ctx.fillStyle = vig; ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    if (damageFlash > 0) {
      ctx.fillStyle = `rgba(220,38,38,${(damageFlash * 0.34).toFixed(2)})`;
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    }
  }
}
