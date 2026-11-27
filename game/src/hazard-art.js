/**
 * Stage-authentic Thanksgiving hazards, hiding spots, platforms,
 * collectibles, and Cluck Decoy visual art.
 * - Stage 1: Outdoor Smokehouse Ember Pit & hay bales
 * - Stage 2: Cast-Iron Barn Stove & cider barrels
 * - Stage 3: Grand Arched 425°F Brick & Iron Roaster Oven & gleaming Carving Knives
 */

import { GROUND_Y, PALETTE } from './constants.js';
import { drawRoundedRect } from './backdrop-art.js';

export function drawGravySlicks(ctx, slicks) {
  for (const g of slicks) {
    ctx.save();
    ctx.fillStyle = '#6c3416';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(g.x + g.w * 0.5, GROUND_Y + 6, g.w * 0.5, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(254, 240, 138, 0.45)';
    ctx.beginPath();
    ctx.ellipse(g.x + g.w * 0.36, GROUND_Y + 4, g.w * 0.22, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function drawStageProps(ctx, props) {
  for (const p of props) {
    ctx.save();
    ctx.translate(p.x, GROUND_Y);
    ctx.scale(p.scale, p.scale);
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.6;

    if (p.kind === 'pumpkin') {
      // Rich ribbed heirloom harvest pumpkin
      ctx.fillStyle = '#c2410c';
      ctx.beginPath();
      ctx.ellipse(-14, -20, 15, 20, -0.08, 0, Math.PI * 2);
      ctx.ellipse(14, -20, 15, 20, 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ea580c';
      ctx.beginPath();
      ctx.ellipse(-6, -21, 13, 21, 0, 0, Math.PI * 2);
      ctx.ellipse(6, -21, 13, 21, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.ellipse(0, -21, 11, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Curled stem
      ctx.fillStyle = '#3f6212';
      ctx.beginPath();
      ctx.moveTo(-4, -41);
      ctx.quadraticCurveTo(-2, -52, 7, -51);
      ctx.lineTo(5, -41);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (p.kind === 'cornstalk') {
      ctx.strokeStyle = '#ca8a04';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-8, -54, -3, -104);
      ctx.moveTo(13, 0);
      ctx.quadraticCurveTo(19, -48, 15, -92);
      ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(6, -58, 7.5, 16, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (p.kind === 'flour') {
      ctx.fillStyle = '#fef3c7';
      drawRoundedRect(ctx, -22, -52, 44, 52, 11);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#92400e';
      ctx.font = '900 11px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('FLOUR', 0, -22);
    } else if (p.kind === 'copperpot') {
      ctx.fillStyle = '#c25921';
      drawRoundedRect(ctx, -22, -38, 44, 38, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(-26, -42, 52, 8);
      ctx.strokeRect(-26, -42, 52, 8);
    } else {
      ctx.fillStyle = '#d6b47c';
      drawRoundedRect(ctx, -20, -48, 40, 48, 12);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }
}

export function drawPlatforms(ctx, platforms) {
  for (const p of platforms) {
    ctx.save();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    if (p.kind === 'counter') {
      ctx.fillStyle = '#d97706';
      drawRoundedRect(ctx, p.x, p.y, p.w, p.h, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(p.x + 10, p.y + p.h, 13, GROUND_Y - (p.y + p.h));
      ctx.strokeRect(p.x + 10, p.y + p.h, 13, GROUND_Y - (p.y + p.h));
      ctx.fillRect(p.x + p.w - 23, p.y + p.h, 13, GROUND_Y - (p.y + p.h));
      ctx.strokeRect(p.x + p.w - 23, p.y + p.h, 13, GROUND_Y - (p.y + p.h));
    } else {
      ctx.fillStyle = '#92400e';
      drawRoundedRect(ctx, p.x, p.y, p.w, p.h, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#b45309';
      ctx.fillRect(p.x + 4, p.y + 4, p.w - 8, 7);
      ctx.fillStyle = '#5c2d13';
      ctx.fillRect(p.x + 14, p.y + p.h, 10, GROUND_Y - (p.y + p.h));
      ctx.strokeRect(p.x + 14, p.y + p.h, 10, GROUND_Y - (p.y + p.h));
      ctx.fillRect(p.x + p.w - 24, p.y + p.h, 10, GROUND_Y - (p.y + p.h));
      ctx.strokeRect(p.x + p.w - 24, p.y + p.h, 10, GROUND_Y - (p.y + p.h));
    }
    ctx.restore();
  }
}

export function drawHidingSpot(ctx, spot, occupied, time) {
  ctx.save();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  const wobble = occupied ? Math.sin(time * 12) * 1.4 : 0;
  ctx.translate(spot.x + spot.w * 0.5 + wobble, spot.y + spot.h * 0.5);

  if (spot.kind === 'hay') {
    ctx.fillStyle = '#eab308';
    drawRoundedRect(ctx, -spot.w * 0.5, -spot.h * 0.5, spot.w, spot.h, 10);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#a16207';
    ctx.lineWidth = 2.2;
    for (let i = -26; i <= 26; i += 13) {
      ctx.beginPath();
      ctx.moveTo(-spot.w * 0.42, i);
      ctx.lineTo(spot.w * 0.42, i + 3);
      ctx.stroke();
    }
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(-spot.w * 0.24, -spot.h * 0.5);
    ctx.lineTo(-spot.w * 0.24, spot.h * 0.5);
    ctx.moveTo(spot.w * 0.24, -spot.h * 0.5);
    ctx.lineTo(spot.w * 0.24, spot.h * 0.5);
    ctx.stroke();
  } else if (spot.kind === 'barrel') {
    ctx.fillStyle = '#854d0e';
    drawRoundedRect(ctx, -spot.w * 0.46, -spot.h * 0.5, spot.w * 0.92, spot.h, 18);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#475569';
    ctx.fillRect(-spot.w * 0.46, -spot.h * 0.28, spot.w * 0.92, 9);
    ctx.strokeRect(-spot.w * 0.46, -spot.h * 0.28, spot.w * 0.92, 9);
    ctx.fillRect(-spot.w * 0.46, spot.h * 0.16, spot.w * 0.92, 9);
    ctx.strokeRect(-spot.w * 0.46, spot.h * 0.16, spot.w * 0.92, 9);
  } else {
    ctx.fillStyle = '#b45309';
    drawRoundedRect(ctx, -spot.w * 0.5, -spot.h * 0.5, spot.w, spot.h, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#d97706';
    ctx.fillRect(-spot.w * 0.4, -spot.h * 0.36, spot.w * 0.8, spot.h * 0.72);
    ctx.strokeRect(-spot.w * 0.4, -spot.h * 0.36, spot.w * 0.8, spot.h * 0.72);
    ctx.fillStyle = '#fef3c7';
    ctx.font = '900 13px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SPICES', 0, 5);
  }

  if (!occupied) {
    ctx.fillStyle = 'rgba(36, 20, 12, 0.88)';
    drawRoundedRect(ctx, -30, -spot.h * 0.5 - 26, 60, 20, 6);
    ctx.fill();
    ctx.fillStyle = '#fde68a';
    ctx.font = '900 11px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('E · HIDE', 0, -spot.h * 0.5 - 12);
  }
  ctx.restore();
}

export function drawStealthRing(ctx, spot, time) {
  const cx = spot.x + spot.w * 0.5;
  const cy = spot.y + spot.h * 0.32;
  const pulse = 1 + Math.sin(time * 6) * 0.05;

  ctx.save();
  ctx.strokeStyle = '#4ade80';
  ctx.lineWidth = 4.2;
  ctx.setLineDash([12, 7]);
  ctx.beginPath();
  ctx.arc(cx, cy, 72 * pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  drawRoundedRect(ctx, cx - 56, spot.y - 54, 112, 28, 12);
  ctx.fillStyle = '#14532d';
  ctx.fill();
  ctx.strokeStyle = '#4ade80';
  ctx.lineWidth = 2.8;
  ctx.stroke();

  ctx.fillStyle = '#dcfce7';
  ctx.font = '900 14px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HIDDEN', cx, spot.y - 35);
  ctx.restore();
}

export function drawHazardOven(ctx, oven, time) {
  const { x, y, w, h, heatActive, style } = oven;
  const flameIntensity = Number.isFinite(oven.flameIntensity) ? oven.flameIntensity : 0.6;
  const cx = x + w * 0.5;

  ctx.save();
  // Warm volumetric hearth aura
  const glowR = heatActive ? 155 : 95;
  const glow = ctx.createRadialGradient(cx, y + h * 0.45, 12, cx, y + h * 0.45, glowR);
  glow.addColorStop(0, `rgba(255, 196, 68, ${0.42 + flameIntensity * 0.3})`);
  glow.addColorStop(0.55, `rgba(249, 115, 22, ${0.22 + flameIntensity * 0.16})`);
  glow.addColorStop(1, 'rgba(249, 115, 22, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(cx - glowR, y - 90, glowR * 2, glowR * 2);

  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3.2;

  if (style === 'smokepit') {
    // Stage 1 Outdoor Farmyard Stone Smokehouse Ember Pit (100% farmyard authentic!)
    ctx.fillStyle = '#78716c';
    drawRoundedRect(ctx, x, y + 14, w, h - 14, 10);
    ctx.fill();
    ctx.stroke();
    // Stone blocks
    ctx.strokeStyle = '#44403c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 6, y + 42);
    ctx.lineTo(x + w - 6, y + 42);
    ctx.moveTo(cx, y + 16);
    ctx.lineTo(cx, y + 42);
    ctx.moveTo(cx - 28, y + 42);
    ctx.lineTo(cx - 28, y + h - 4);
    ctx.moveTo(cx + 28, y + 42);
    ctx.lineTo(cx + 28, y + h - 4);
    ctx.stroke();

    // Iron grill grate & glowing wood embers
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3.2;
    ctx.fillStyle = '#292524';
    drawRoundedRect(ctx, x - 6, y + 6, w + 12, 14, 5);
    ctx.fill();
    ctx.stroke();

    // Organic glowing campfire flames above stone pit
    drawOrganicFlames(ctx, x + 16, y + 8, w - 32, heatActive ? 42 : 18, time);
    ctx.restore();
    return;
  }

  // Stage 2 & 3: Grand Cast-Iron & Brick Thanksgiving Roaster Oven!
  ctx.fillStyle = style === 'roaster' ? '#7c2d12' : '#44403c';
  drawRoundedRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.stroke();

  // Heavy cast-iron stove hood & brass rail (top strip — strictly ABOVE the firebox so fire NEVER covers labels!)
  ctx.fillStyle = '#1c1917';
  drawRoundedRect(ctx, x - 6, y - 10, w + 12, 34, 6);
  ctx.fill();
  ctx.stroke();

  // Clean brass plaque ("ROASTER") & dial ("425°F") on top bezel — ALWAYS 100% legible!
  ctx.fillStyle = '#d97706';
  drawRoundedRect(ctx, x + 10, y - 4, w - 64, 22, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#1c0c05';
  ctx.font = '900 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(style === 'roaster' ? 'ROASTER' : 'STOVE', x + 10 + (w - 64) * 0.5, y + 11);

  // Brass temperature dial
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.arc(x + w - 26, y + 7, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#b91c1c';
  ctx.font = '900 9px "Trebuchet MS", sans-serif';
  ctx.fillText('425°', x + w - 26, y + 10);

  // Arched glowing cast-iron hearth firebox (strictly below y + 32!)
  const cavX = x + 14;
  const cavY = y + 32;
  const cavW = w - 28;
  const cavH = h - 46;
  const fireGrad = ctx.createLinearGradient(cavX, cavY + cavH, cavX, cavY);
  fireGrad.addColorStop(0, '#fff9c4');
  fireGrad.addColorStop(0.42, '#ff7a18');
  fireGrad.addColorStop(1, '#7f1d1d');
  ctx.fillStyle = fireGrad;
  ctx.beginPath();
  ctx.moveTo(cavX, cavY + cavH);
  ctx.lineTo(cavX, cavY + 24);
  ctx.quadraticCurveTo(cx, cavY - 4, cavX + cavW, cavY + 24);
  ctx.lineTo(cavX + cavW, cavY + cavH);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Organic layered flames INSIDE the arched firebox (clipped cleanly so flames never cover ROASTER/425°!)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cavX + 2, cavY + cavH);
  ctx.lineTo(cavX + 2, cavY + 24);
  ctx.quadraticCurveTo(cx, cavY - 2, cavX + cavW - 2, cavY + 24);
  ctx.lineTo(cavX + cavW - 2, cavY + cavH);
  ctx.closePath();
  ctx.clip();
  drawOrganicFlames(ctx, cavX + 8, cavY + cavH - 12, cavW - 16, heatActive ? 68 : 34, time);
  ctx.restore();

  // Iron hearth grate bars + sliding brass Thanksgiving roasting pan with herbs!
  ctx.strokeStyle = 'rgba(28, 25, 23, 0.72)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(cavX + 4, cavY + cavH - 18);
  ctx.lineTo(cavX + cavW - 4, cavY + cavH - 18);
  ctx.stroke();

  ctx.fillStyle = '#b45309';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(cavX + 8, cavY + cavH - 16);
  ctx.lineTo(cavX + cavW - 8, cavY + cavH - 16);
  ctx.lineTo(cavX + cavW + 8, cavY + cavH + 2);
  ctx.lineTo(cavX - 8, cavY + cavH + 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Open drop-down iron oven door at bottom
  ctx.fillStyle = '#1c1917';
  ctx.fillRect(x + 10, y + h - 12, w - 20, 12);
  ctx.strokeRect(x + 10, y + h - 12, w - 20, 12);
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(x + 30, y + h - 8, w - 60, 4);

  // Shimmering translucent heat waves rising above the stove top when active!
  if (heatActive) {
    ctx.strokeStyle = 'rgba(255, 214, 102, 0.65)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (let i = -1; i <= 1; i++) {
      const wx = cx + i * 32;
      const shift = Math.sin(time * 9 + i * 2) * 7;
      ctx.beginPath();
      ctx.moveTo(wx, y - 16);
      ctx.bezierCurveTo(wx + shift, y - 34, wx - shift, y - 48, wx + shift * 0.5, y - 66);
      ctx.stroke();
    }
  }

  ctx.restore();
}

function drawOrganicFlames(ctx, startX, baseY, width, maxHeight, time) {
  const count = 4;
  for (let i = 0; i < count; i++) {
    const fx = startX + ((i + 0.5) / count) * width;
    const sway = Math.sin(time * 12 + i * 1.9) * 8;
    const fh = maxHeight * (0.76 + 0.24 * Math.sin(time * 15 + i * 2.4));

    // Outer crimson-orange flame curl
    ctx.fillStyle = '#ea580c';
    ctx.beginPath();
    ctx.moveTo(fx - 18, baseY + 6);
    ctx.bezierCurveTo(fx - 22, baseY - fh * 0.45, fx - 6 + sway, baseY - fh * 0.8, fx + sway, baseY - fh);
    ctx.bezierCurveTo(fx + 14 + sway, baseY - fh * 0.65, fx + 22, baseY - fh * 0.35, fx + 18, baseY + 6);
    ctx.closePath();
    ctx.fill();

    // Inner bright golden flame core
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.moveTo(fx - 9, baseY + 4);
    ctx.bezierCurveTo(fx - 10, baseY - fh * 0.28, fx - 2 + sway * 0.6, baseY - fh * 0.5, fx + sway * 0.6, baseY - fh * 0.65);
    ctx.bezierCurveTo(fx + 8 + sway * 0.6, baseY - fh * 0.42, fx + 10, baseY - fh * 0.22, fx + 9, baseY + 4);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawCarvingKnife(ctx, knife) {
  ctx.save();

  // Crisp dotted crimson/gold trajectory telegraph arc
  ctx.save();
  ctx.strokeStyle = knife.telegraph > 0 ? 'rgba(239, 68, 68, 0.94)' : 'rgba(251, 191, 36, 0.68)';
  ctx.lineWidth = knife.telegraph > 0 ? 3.8 : 2.8;
  ctx.setLineDash([9, 7]);
  ctx.beginPath();
  ctx.moveTo(knife.x, knife.y);
  let px = knife.x;
  let py = knife.y;
  let pvx = knife.vx;
  let pvy = knife.vy;
  for (let s = 0; s < 10; s++) {
    pvy += knife.gravity * 0.045;
    px += pvx * 0.045;
    py += pvy * 0.045;
    ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Spinning steel motion swoosh + crimson danger glint ring for thumbnail pop
  ctx.translate(knife.x, knife.y);
  ctx.strokeStyle = 'rgba(239, 68, 68, 0.72)';
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.arc(0, 0, 42, knife.angle - 1.5, knife.angle - 0.15);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.72)';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(0, 0, 36, knife.angle - 0.9, knife.angle + 1.15);
  ctx.stroke();

  ctx.rotate(knife.angle);
  ctx.scale(1.16, 1.16);

  // Dark walnut riveted handle
  ctx.fillStyle = '#5c2d13';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.6;
  drawRoundedRect(ctx, -38, -6.5, 25, 13, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(-30, 0, 2.3, 0, Math.PI * 2);
  ctx.arc(-20, 0, 2.3, 0, Math.PI * 2);
  ctx.fill();

  // Brass bolster
  ctx.fillStyle = '#d97706';
  ctx.fillRect(-14, -9.5, 6, 19);
  ctx.strokeRect(-14, -9.5, 6, 19);

  // Gleaming razor carving blade
  const bladeGrad = ctx.createLinearGradient(-8, -11, 46, 11);
  bladeGrad.addColorStop(0, '#cbd5e1');
  bladeGrad.addColorStop(0.42, '#ffffff');
  bladeGrad.addColorStop(1, '#94a3b8');
  ctx.fillStyle = bladeGrad;
  ctx.beginPath();
  ctx.moveTo(-8, -8.5);
  ctx.lineTo(39, -7.5);
  ctx.quadraticCurveTo(50, -5, 45, 3);
  ctx.quadraticCurveTo(23, 12, -8, 8.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Bright specular steel glint
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, -4.5);
  ctx.lineTo(37, -3.5);
  ctx.stroke();

  // Crisp bright crimson-gold danger badge above spinning knife for instant read
  ctx.scale(1 / 1.16, 1 / 1.16);
  ctx.rotate(-knife.angle);
  if (knife.telegraph > 0) {
    ctx.fillStyle = '#dc2626';
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, -54);
    ctx.lineTo(15, -39);
    ctx.lineTo(0, -24);
    ctx.lineTo(-15, -39);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 15px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', 0, -34);
  } else {
    // Gleaming 4-point steel sparkle star on blade rim
    ctx.fillStyle = '#fef08a';
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(26, -28);
    ctx.lineTo(29, -20);
    ctx.lineTo(37, -17);
    ctx.lineTo(29, -14);
    ctx.lineTo(26, -6);
    ctx.lineTo(23, -14);
    ctx.lineTo(15, -17);
    ctx.lineTo(23, -20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

export function drawPickups(ctx, pickups, time) {
  for (const item of pickups) {
    if (item.collected) continue;
    const by = item.y + Math.sin(time * 4.5 + item.bobOffset) * 6;
    ctx.save();
    ctx.translate(item.x, by);
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.4;

    const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, 24);
    halo.addColorStop(0, item.kind === 'cranberry' ? 'rgba(244, 63, 94, 0.45)' : 'rgba(250, 204, 21, 0.52)');
    halo.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.fill();

    if (item.kind === 'corn') {
      ctx.fillStyle = '#65a30d';
      ctx.beginPath();
      ctx.ellipse(-6, 5, 6, 11, -0.4, 0, Math.PI * 2);
      ctx.ellipse(6, 5, 6, 11, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.ellipse(0, -2, 8.5, 14.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(-2, -6, 2.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#e11d48';
      ctx.beginPath();
      ctx.arc(-6, 3, 7.2, 0, Math.PI * 2);
      ctx.arc(6, 3, 7.2, 0, Math.PI * 2);
      ctx.arc(0, -6, 7.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fda4af';
      ctx.beginPath();
      ctx.arc(-2, -8, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

export function drawCluckDecoys(ctx, decoys) {
  for (const d of decoys) {
    const alpha = Math.min(1, d.life / 0.8);
    ctx.save();
    ctx.translate(d.x, d.y);
    ctx.globalAlpha = alpha;

    for (let r = 0; r < 3; r++) {
      const radius = ((d.pulse * 22 + r * 24) % 76) + 14;
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    drawRoundedRect(ctx, -44, -38, 88, 26, 10);
    ctx.fillStyle = '#fef3c7';
    ctx.fill();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.fillStyle = '#b45309';
    ctx.font = '900 13px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CLUCK!!', 0, -21);
    ctx.restore();
  }
}
