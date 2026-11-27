/**
 * Illustrated storybook Thanksgiving hazards, furniture, cover & collectibles:
 * 425°F Cast-Iron Roasters with floor firelight pools, Brick Country Smokehouse,
 * Butcher-Block Islands, Slatted Spice Crates, Hay Bales, Carving Knives & Cluck Decoys.
 */

import { GROUND_Y } from '../sim/constants.js';
import { drawOval, drawPill, drawText, drawWarmGlow, fontSpec, linGrad } from './surface-textures.js';

const INK = '#2b150a';

export function drawGravySlicks(ctx, slicks) {
  for (const g of slicks) {
    const gr = ctx.createRadialGradient(g.x + g.w * 0.45, GROUND_Y + 4, 4, g.x + g.w * 0.5, GROUND_Y + 6, g.w * 0.55);
    gr.addColorStop(0, '#8d4820'); gr.addColorStop(1, '#4c220c');
    drawOval(ctx, g.x + g.w * 0.5, GROUND_Y + 6, g.w * 0.5, 10.5, gr, INK, 0, 2);
    drawOval(ctx, g.x + g.w * 0.36, GROUND_Y + 3.5, g.w * 0.22, 3.2, 'rgba(255,240,178,0.48)');
  }
}

export function drawStageProps(ctx, props) {
  for (const p of props) {
    ctx.save(); ctx.translate(p.x, GROUND_Y); ctx.scale(p.scale, p.scale);
    if (p.kind === 'pumpkin') {
      drawOval(ctx, 0, 3, 28, 7, 'rgba(24,10,4,0.34)');
      for (const [ox, rx, ry, rot, c] of [[-14, 15, 20, -0.08, '#b43b0e'], [14, 15, 20, 0.08, '#b43b0e'], [-6, 13, 21, 0, '#ea580c'], [6, 13, 21, 0, '#ea580c'], [0, 10.5, 22, 0, '#fb923c']]) {
        drawOval(ctx, ox, -20, rx, ry, c, INK, rot, 2);
      }
      ctx.fillStyle = '#4d7c0f'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-4, -41); ctx.quadraticCurveTo(-2, -52, 7, -51); ctx.lineTo(5, -41); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (p.kind === 'cornstalk') {
      ctx.strokeStyle = '#ca8a04'; ctx.lineWidth = 4.4;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-8, -54, -3, -104); ctx.moveTo(13, 0); ctx.quadraticCurveTo(19, -48, 15, -92); ctx.stroke();
      drawOval(ctx, 6, -58, 7.5, 16, '#facc15', INK, 0.25, 1.8);
    } else if (p.kind === 'flour') {
      drawPill(ctx, -22, -52, 44, 52, 12, linGrad(ctx, -22, -52, 22, 0, [[0, '#fffbeb'], [1, '#d8be90']]), INK, 2);
      drawText(ctx, 'FLOUR', 0, -22, fontSpec(10.5, true), '#92400e', 'center');
    } else if (p.kind === 'copperpot') {
      drawPill(ctx, -22, -38, 44, 38, 6, linGrad(ctx, -22, 0, 22, 0, [[0, '#8f3612'], [0.4, '#f59e42'], [1, '#6c240c']]), INK, 2);
      drawPill(ctx, -26, -42, 52, 8, 3, '#facc15', INK, 1.8);
    } else drawPill(ctx, -20, -48, 40, 48, 12, '#cfa971', INK, 2);
    ctx.restore();
  }
}

export function drawPlatforms(ctx, platforms) {
  for (const p of platforms) {
    ctx.save();
    drawOval(ctx, p.x + p.w * 0.5, GROUND_Y + 4, p.w * 0.52, 8, 'rgba(22,10,4,0.34)');
    if (p.kind === 'counter') {
      drawPill(ctx, p.x + 8, p.y + p.h, p.w - 16, GROUND_Y - (p.y + p.h), 4, '#5a2d14', INK, 2.2);
      ctx.fillStyle = '#3b1c0c'; ctx.fillRect(p.x + 18, p.y + p.h + 12, p.w - 36, GROUND_Y - (p.y + p.h) - 24);
      ctx.fillStyle = '#7c421c'; ctx.fillRect(p.x + 16, GROUND_Y - 46, p.w - 32, 9);
      drawPill(ctx, p.x + 28, GROUND_Y - 76, 36, 30, 5, '#d97706', INK, 1.8);
      drawPill(ctx, p.x + p.w - 66, GROUND_Y - 68, 34, 22, 8, '#f4e3c0', INK, 1.8);
      drawPill(ctx, p.x - 4, p.y, p.w + 8, p.h, 6, linGrad(ctx, p.x, p.y, p.x, p.y + p.h, [[0, '#f0ad4e'], [1, '#a65814']]), INK, 2.4);
      ctx.strokeStyle = 'rgba(84,38,10,0.36)'; ctx.lineWidth = 1.6;
      for (let gx = p.x + 26; gx < p.x + p.w - 10; gx += 26) { ctx.beginPath(); ctx.moveTo(gx, p.y + 3); ctx.lineTo(gx, p.y + p.h - 3); ctx.stroke(); }
      drawOval(ctx, p.x + p.w * 0.35, p.y + 5, 22, 4, 'rgba(255,250,235,0.45)');
    } else {
      drawPill(ctx, p.x, p.y, p.w, p.h, 6, linGrad(ctx, p.x, p.y, p.x, p.y + p.h, [[0, '#a85b22'], [1, '#683110']]), INK, 2.4);
      ctx.fillStyle = '#52260f'; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
      ctx.fillRect(p.x + 14, p.y + p.h, 11, GROUND_Y - (p.y + p.h)); ctx.strokeRect(p.x + 14, p.y + p.h, 11, GROUND_Y - (p.y + p.h));
      ctx.fillRect(p.x + p.w - 25, p.y + p.h, 11, GROUND_Y - (p.y + p.h)); ctx.strokeRect(p.x + p.w - 25, p.y + p.h, 11, GROUND_Y - (p.y + p.h));
    }
    ctx.restore();
  }
}

export function drawHidingSpot(ctx, spot, occupied, time) {
  ctx.save();
  ctx.translate(spot.x + spot.w * 0.5 + (occupied ? Math.sin(time * 12) * 1.4 : 0), spot.y + spot.h * 0.5);
  drawOval(ctx, 0, spot.h * 0.5 + 3, spot.w * 0.54, 8.5, 'rgba(24,10,4,0.36)');

  if (spot.kind === 'hay') {
    drawPill(ctx, -spot.w * 0.5, -spot.h * 0.5, spot.w, spot.h, 10, linGrad(ctx, 0, -spot.h * 0.5, 0, spot.h * 0.5, [[0, '#f8cf4a'], [0.55, '#d6941a'], [1, '#945c0e']]), INK, 2.4);
    ctx.strokeStyle = 'rgba(116,58,10,0.65)'; ctx.lineWidth = 2;
    for (let i = -28; i <= 28; i += 10) { ctx.beginPath(); ctx.moveTo(-spot.w * 0.44, i); ctx.quadraticCurveTo(0, i + (i % 2 ? -3 : 4), spot.w * 0.44, i + 2); ctx.stroke(); }
    ctx.strokeStyle = '#622c0e'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-spot.w * 0.24, -spot.h * 0.5); ctx.lineTo(-spot.w * 0.24, spot.h * 0.5); ctx.moveTo(spot.w * 0.24, -spot.h * 0.5); ctx.lineTo(spot.w * 0.24, spot.h * 0.5); ctx.stroke();
  } else if (spot.kind === 'barrel' || spot.kind === 'cask') {
    drawPill(ctx, -spot.w * 0.46, -spot.h * 0.5, spot.w * 0.92, spot.h, 18, linGrad(ctx, -spot.w * 0.45, 0, spot.w * 0.45, 0, [[0, '#562c11'], [0.45, '#9e5a24'], [1, '#48230c']]), INK, 2.4);
    ctx.fillStyle = '#334155'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    for (const fy of [-0.28, 0.16]) { ctx.fillRect(-spot.w * 0.46, spot.h * fy, spot.w * 0.92, 9); ctx.strokeRect(-spot.w * 0.46, spot.h * fy, spot.w * 0.92, 9); }
  } else {
    drawPill(ctx, -spot.w * 0.5, -spot.h * 0.5, spot.w, spot.h, 6, linGrad(ctx, 0, -spot.h * 0.5, 0, spot.h * 0.5, [[0, '#c07124'], [1, '#703310']]), INK, 2.4);
    drawPill(ctx, -spot.w * 0.4, -spot.h * 0.36, spot.w * 0.8, spot.h * 0.72, 3, '#9a4f18', INK, 2);
    ctx.strokeStyle = 'rgba(54,24,8,0.55)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-spot.w * 0.38, -spot.h * 0.34); ctx.lineTo(spot.w * 0.38, spot.h * 0.34); ctx.moveTo(spot.w * 0.38, -spot.h * 0.34); ctx.lineTo(-spot.w * 0.38, spot.h * 0.34); ctx.stroke();
    drawPill(ctx, -34, -12, 68, 22, 4, '#f6e8c8', INK, 1.8);
    drawText(ctx, 'SPICES', 0, 3, fontSpec(11.5, true), '#5a2810', 'center');
  }
  if (!occupied) {
    drawPill(ctx, -31, -spot.h * 0.5 - 26, 62, 20, 6, 'rgba(28,14,7,0.92)', '#c98229', 1.5);
    drawText(ctx, 'E · HIDE', 0, -spot.h * 0.5 - 12, fontSpec(10.5), '#fde68a', 'center');
  }
  ctx.restore();
}

export function drawStealthRing(ctx, spot, time) {
  const cx = spot.x + spot.w * 0.5; const cy = spot.y + spot.h * 0.32;
  ctx.save();
  drawWarmGlow(ctx, cx, cy, 94, 'rgba(74,222,128,0.24)', 'rgba(74,222,128,0)', true);
  ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 3.6; ctx.setLineDash([12, 7]);
  ctx.beginPath(); ctx.arc(cx, cy, 74 * (1 + Math.sin(time * 6) * 0.05), 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  drawPill(ctx, cx - 54, spot.y - 80, 108, 28, 12, '#14532d', '#4ade80', 2.6);
  drawText(ctx, 'HIDDEN', cx, spot.y - 61, fontSpec(13.5), '#dcfce7', 'center');
  ctx.restore();
}

export function drawHazardOven(ctx, oven, time) {
  const { x, y, w, h, heatActive, style } = oven;
  const fi = Number.isFinite(oven.flameIntensity) ? oven.flameIntensity : 0.7;
  const cx = x + w * 0.5;
  ctx.save();
  drawWarmGlow(ctx, cx, y + h * 0.56, heatActive ? 290 : 165, `rgba(255,186,54,${(0.56 + fi * 0.3).toFixed(2)})`, 'rgba(249,115,22,0)', true);
  drawOval(ctx, cx, y + h + 18, w * 0.96, 26, `rgba(255,184,64,${heatActive ? 0.46 : 0.2})`);

  if (style === 'smokepit') {
    for (let s = 0; s < 3; s++) drawOval(ctx, cx + Math.sin(time * 2 + s) * 14, y - 34 - ((time * 28 + s * 26) % 72), 14 + s * 6, 12 + s * 4, 'rgba(255,244,222,0.22)');
    drawPill(ctx, x, y + 6, w, h - 6, 10, linGrad(ctx, x, y, x, y + h, [[0, '#9c3e20'], [1, '#5c1f0e']]), INK, 2.4);
    ctx.strokeStyle = 'rgba(220,180,140,0.4)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(x + 6, y + 34); ctx.lineTo(x + w - 6, y + 34); ctx.moveTo(x + 6, y + 58); ctx.lineTo(x + w - 6, y + 58); ctx.stroke();
    ctx.fillStyle = linGrad(ctx, cx, y + h, cx, y + 18, [[0, '#fff7b0'], [0.5, '#ff7818'], [1, '#7c1a12']]);
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(x + 18, y + h - 4); ctx.lineTo(x + 18, y + 34); ctx.quadraticCurveTo(cx, y + 8, x + w - 18, y + 34); ctx.lineTo(x + w - 18, y + h - 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    drawOrganicFlames(ctx, x + 22, y + h - 10, w - 44, heatActive ? 54 : 26, time);
    drawPill(ctx, x - 8, y - 2, w + 16, 14, 5, '#57534e', INK, 2.4);
    ctx.restore(); return;
  }

  drawPill(ctx, x, y, w, h, 10, linGrad(ctx, x, y, x + w, y + h, style === 'roaster' ? [[0, '#8e3217'], [0.55, '#64200e'], [1, '#381208']] : [[0, '#4c4540'], [1, '#221e1c']]), INK, 2.6);
  drawPill(ctx, x - 7, y - 10, w + 14, 34, 6, linGrad(ctx, x, y - 10, x, y + 26, [[0, '#3a3531'], [1, '#181513']]), INK, 2.6);
  drawPill(ctx, x + 10, y - 4, w - 66, 22, 5, linGrad(ctx, 0, y - 4, 0, y + 18, [[0, '#f8c84a'], [1, '#b66810']]), INK, 2);
  drawText(ctx, style === 'roaster' ? 'ROASTER' : style === 'brazier' ? 'BRAZIER' : 'STOVE', x + 10 + (w - 66) * 0.5, y + 11, fontSpec(12, true), '#1c0c05', 'center');
  drawOval(ctx, x + w - 26, y + 7, 14.5, 14.5, '#fef3c7', INK, 0, 2.2);
  drawText(ctx, '425°', x + w - 26, y + 10.5, fontSpec(9.5), '#b91c1c', 'center');

  const cavX = x + 14; const cavY = y + 32; const cavW = w - 28; const cavH = h - 46;
  ctx.fillStyle = linGrad(ctx, cavX, cavY + cavH, cavX, cavY, [[0, '#fff9c4'], [0.4, '#ff7a18'], [0.85, '#991b1b'], [1, '#450a0a']]);
  ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(cavX, cavY + cavH); ctx.lineTo(cavX, cavY + 26); ctx.quadraticCurveTo(cx, cavY - 6, cavX + cavW, cavY + 26); ctx.lineTo(cavX + cavW, cavY + cavH); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.save(); ctx.clip(); drawOrganicFlames(ctx, cavX + 8, cavY + cavH - 12, cavW - 16, heatActive ? 78 : 38, time); ctx.restore();

  ctx.fillStyle = linGrad(ctx, cavX, cavY + cavH - 16, cavX, cavY + cavH + 4, [[0, '#e89e3c'], [1, '#8a4210']]);
  ctx.beginPath(); ctx.moveTo(cavX + 6, cavY + cavH - 16); ctx.lineTo(cavX + cavW - 6, cavY + cavH - 16); ctx.lineTo(cavX + cavW + 10, cavY + cavH + 3); ctx.lineTo(cavX - 10, cavY + cavH + 3); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#1c1917'; ctx.fillRect(x + 10, y + h - 12, w - 20, 12); ctx.strokeRect(x + 10, y + h - 12, w - 20, 12);
  ctx.fillStyle = '#fbbf24'; ctx.fillRect(x + 32, y + h - 8, w - 64, 4);

  if (heatActive) {
    ctx.strokeStyle = 'rgba(255,232,140,0.78)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let i = -1; i <= 1; i++) {
      const wx = cx + i * 36; const sh = Math.sin(time * 9 + i * 2) * 8;
      ctx.beginPath(); ctx.moveTo(wx, y - 16); ctx.bezierCurveTo(wx + sh, y - 36, wx - sh, y - 54, wx + sh * 0.5, y - 74); ctx.stroke();
    }
    for (let e = 0; e < 5; e++) {
      const ey = y + 26 - ((time * 72 + e * 24) % 98);
      drawOval(ctx, cx + Math.sin(time * 6 + e * 1.7) * 44, ey, 3.2, 3.2, e % 2 ? '#fef08a' : '#fb923c');
    }
  }
  ctx.restore();
}

function drawOrganicFlames(ctx, sx, by, w, maxH, time) {
  for (let i = 0; i < 4; i++) {
    const fx = sx + ((i + 0.5) / 4) * w; const sw = Math.sin(time * 12 + i * 1.9) * 8;
    const fh = maxH * (0.76 + 0.24 * Math.sin(time * 15 + i * 2.4));
    ctx.fillStyle = '#ea580c';
    ctx.beginPath(); ctx.moveTo(fx - 19, by + 6); ctx.bezierCurveTo(fx - 22, by - fh * 0.45, fx - 6 + sw, by - fh * 0.8, fx + sw, by - fh); ctx.bezierCurveTo(fx + 14 + sw, by - fh * 0.65, fx + 22, by - fh * 0.35, fx + 19, by + 6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath(); ctx.moveTo(fx - 9, by + 4); ctx.bezierCurveTo(fx - 10, by - fh * 0.28, fx - 2 + sw * 0.6, by - fh * 0.5, fx + sw * 0.6, by - fh * 0.68); ctx.bezierCurveTo(fx + 8 + sw * 0.6, by - fh * 0.42, fx + 10, by - fh * 0.22, fx + 9, by + 4); ctx.closePath(); ctx.fill();
  }
}

export function drawCarvingKnife(ctx, k) {
  ctx.save();
  ctx.strokeStyle = k.telegraph > 0 ? 'rgba(239,68,68,0.94)' : 'rgba(254,240,138,0.74)';
  ctx.lineWidth = k.telegraph > 0 ? 3.8 : 2.6; ctx.setLineDash([9, 7]);
  ctx.beginPath(); ctx.moveTo(k.x, k.y);
  let px = k.x; let py = k.y; let pvx = k.vx; let pvy = k.vy;
  for (let s = 0; s < 10; s++) { pvy += k.gravity * 0.045; px += pvx * 0.045; py += pvy * 0.045; ctx.lineTo(px, py); }
  ctx.stroke(); ctx.setLineDash([]);

  ctx.translate(k.x, k.y);
  ctx.strokeStyle = 'rgba(220,38,38,0.82)'; ctx.lineWidth = 4.6;
  ctx.beginPath(); ctx.arc(0, 0, 46, k.angle - 1.5, k.angle - 0.15); ctx.stroke();
  ctx.strokeStyle = 'rgba(248,250,252,0.86)'; ctx.lineWidth = 3.2;
  ctx.beginPath(); ctx.arc(0, 0, 39, k.angle - 0.9, k.angle + 1.15); ctx.stroke();

  ctx.rotate(k.angle); ctx.scale(1.26, 1.26);
  drawPill(ctx, -38, -6.5, 25, 13, 4, '#5c2d13', INK, 2.2);
  drawOval(ctx, -30, 0, 2.3, 2.3, '#fbbf24'); drawOval(ctx, -20, 0, 2.3, 2.3, '#fbbf24');
  ctx.fillStyle = '#d97706'; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
  ctx.fillRect(-14, -9.5, 6, 19); ctx.strokeRect(-14, -9.5, 6, 19);

  ctx.fillStyle = linGrad(ctx, -8, -11, 46, 11, [[0, '#cbd5e1'], [0.42, '#ffffff'], [1, '#94a3b8']]);
  ctx.beginPath(); ctx.moveTo(-8, -8.5); ctx.lineTo(40, -7.5); ctx.quadraticCurveTo(52, -5, 46, 3.5); ctx.quadraticCurveTo(23, 12.5, -8, 8.5); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(0, -4.5); ctx.lineTo(38, -3.5); ctx.stroke();

  ctx.scale(1 / 1.26, 1 / 1.26); ctx.rotate(-k.angle);
  if (k.telegraph > 0) {
    ctx.fillStyle = '#dc2626'; ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(0, -54); ctx.lineTo(15, -39); ctx.lineTo(0, -24); ctx.lineTo(-15, -39); ctx.closePath(); ctx.fill(); ctx.stroke();
    drawText(ctx, '!', 0, -34, fontSpec(15), '#ffffff', 'center');
  } else {
    ctx.fillStyle = '#fef08a'; ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(26, -28); ctx.lineTo(29, -20); ctx.lineTo(37, -17); ctx.lineTo(29, -14); ctx.lineTo(26, -6); ctx.lineTo(23, -14); ctx.lineTo(15, -17); ctx.lineTo(23, -20); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

export function drawPickups(ctx, pickups, time) {
  for (const it of pickups) {
    if (it.collected) continue;
    ctx.save(); ctx.translate(it.x, it.y + Math.sin(time * 4.5 + it.bobOffset) * 6);
    drawWarmGlow(ctx, 0, 0, 26, it.kind === 'cranberry' ? 'rgba(244,63,94,0.48)' : 'rgba(250,204,21,0.56)', 'rgba(250,204,21,0)', true);
    if (it.kind === 'corn') {
      drawOval(ctx, -6, 5, 6, 11, '#65a30d', INK, -0.4, 2); drawOval(ctx, 6, 5, 6, 11, '#65a30d', INK, 0.4, 2);
      drawOval(ctx, 0, -2, 8.5, 14.5, '#facc15', INK, 0, 2); drawOval(ctx, -2, -6, 2.5, 2.5, '#fef08a');
    } else {
      drawOval(ctx, -6, 3, 7.2, 7.2, '#e11d48', INK, 0, 2); drawOval(ctx, 6, 3, 7.2, 7.2, '#e11d48', INK, 0, 2);
      drawOval(ctx, 0, -6, 7.8, 7.8, '#e11d48', INK, 0, 2); drawOval(ctx, -2, -8, 2.3, 2.3, '#fda4af');
    }
    ctx.restore();
  }
}

export function drawCluckDecoys(ctx, decoys) {
  for (const d of decoys) {
    ctx.save(); ctx.translate(d.x, d.y); ctx.globalAlpha = Math.min(1, d.life / 0.8);
    drawWarmGlow(ctx, 0, 0, 92, 'rgba(250,204,21,0.34)', 'rgba(250,204,21,0)', true);
    for (let r = 0; r < 3; r++) {
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.arc(0, 0, ((d.pulse * 22 + r * 24) % (d.wide ? 94 : 78)) + 14, 0, Math.PI * 2); ctx.stroke();
    }
    drawPill(ctx, -46, -38, 92, 26, 10, '#fef3c7', INK, 2.4);
    drawText(ctx, 'CLUCK!!', 0, -21, fontSpec(13), '#b45309', 'center');
    ctx.restore();
  }
}
