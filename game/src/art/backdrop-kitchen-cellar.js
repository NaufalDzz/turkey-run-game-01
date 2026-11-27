/**
 * Painterly storybook indoor backdrops & floor/goal art:
 * Stage 3: Smoke Cellar (vaulted stone arches, flickering sconces)
 * Stage 4: Grand Farmhouse Kitchen (candlelit plaster, gingham windows, copper skillets/ladle,
 *          feast menu slate, aged hearth brick & glazed terracotta floor tiles)
 */

import { GAME_HEIGHT, GAME_WIDTH, GROUND_Y } from '../sim/constants.js';
import { drawOval, drawPill, drawText, drawWarmGlow, fontSpec, getSurfaceTextures, linGrad } from './surface-textures.js';

export function drawSmokeCellarBackdrop(ctx, cameraX, time) {
  const tex = getSurfaceTextures(ctx);
  ctx.save(); ctx.translate(-(cameraX * 0.42) % 144, 0); ctx.fillStyle = tex.stone; ctx.fillRect(-144, 0, GAME_WIDTH + 288, GROUND_Y); ctx.restore();
  ctx.fillStyle = linGrad(ctx, 0, 70, 0, GROUND_Y, [[0, 'rgba(16,9,6,0.78)'], [0.55, 'rgba(38,20,12,0.28)'], [1, 'rgba(16,9,5,0.6)']]);
  ctx.fillRect(0, 0, GAME_WIDTH, GROUND_Y);

  const start = Math.floor((cameraX * 0.48) / 360) * 360 - 360;
  for (let ax = start; ax < cameraX * 0.48 + GAME_WIDTH + 360; ax += 360) {
    const sx = ax - cameraX * 0.48;
    ctx.fillStyle = 'rgba(18,10,6,0.52)';
    ctx.beginPath(); ctx.moveTo(sx + 48, GROUND_Y); ctx.lineTo(sx + 48, 240); ctx.arc(sx + 180, 240, 132, Math.PI, 0); ctx.lineTo(sx + 312, GROUND_Y); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(128,100,76,0.44)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(sx + 180, 240, 132, Math.PI, 0); ctx.stroke();
    const lx = sx + 180;
    drawWarmGlow(ctx, lx, 250, 155 + Math.sin(time * 9 + ax) * 6, 'rgba(255,180,68,0.6)', 'rgba(249,115,22,0)', true);
    ctx.fillStyle = '#33221a'; ctx.fillRect(lx - 5, 256, 10, 32);
    drawOval(ctx, lx, 246, 8, 14, '#fde047');
    drawHerbGarland(ctx, sx + 106, 152); drawHerbGarland(ctx, sx + 252, 152);
  }
  ctx.fillStyle = '#28140b'; ctx.fillRect(0, 70, GAME_WIDTH, 28);
}

export function drawFarmhouseKitchenBackdrop(ctx, cameraX, time) {
  const tex = getSurfaceTextures(ctx);
  ctx.save(); ctx.translate(-(cameraX * 0.32) % 160, 0); ctx.fillStyle = tex.plaster; ctx.fillRect(-160, 70, GAME_WIDTH + 320, 356); ctx.restore();
  ctx.fillStyle = linGrad(ctx, 0, 70, 0, 424, [[0, 'rgba(56,24,10,0.68)'], [0.28, 'rgba(98,46,18,0.22)'], [0.8, 'rgba(72,30,12,0.2)'], [1, 'rgba(38,14,6,0.52)']]);
  ctx.fillRect(0, 70, GAME_WIDTH, 354);

  const bayStart = Math.floor((cameraX * 0.4) / 440) - 1;
  for (let idx = bayStart; idx <= bayStart + 5; idx++) {
    const sx = idx * 440 - cameraX * 0.4;
    const v = ((idx % 3) + 3) % 3;
    if (v === 0) { drawKitchenWindow(ctx, sx + 36, 138, 180, 162, time); drawSpiceHutch(ctx, sx + 244, 146); }
    else if (v === 1) { drawCopperUtensilRack(ctx, sx + 32, 128); drawKitchenWindow(ctx, sx + 236, 138, 174, 162, time + 1.2); }
    else { drawHarvestMenuSlate(ctx, sx + 42, 142); drawCopperUtensilRack(ctx, sx + 224, 128); }
  }

  const bt = 414;
  ctx.save(); ctx.translate(-(cameraX * 0.52) % 144, bt); ctx.fillStyle = tex.brick; ctx.fillRect(-144, 0, GAME_WIDTH + 288, GROUND_Y - bt); ctx.restore();
  ctx.fillStyle = linGrad(ctx, 0, bt, 0, GROUND_Y, [[0, 'rgba(20,8,3,0.56)'], [0.24, 'rgba(20,8,3,0.12)'], [0.84, 'rgba(26,10,4,0.22)'], [1, 'rgba(16,6,2,0.54)']]);
  ctx.fillRect(0, bt, GAME_WIDTH, GROUND_Y - bt);

  ctx.fillStyle = linGrad(ctx, 0, bt - 16, 0, bt + 2, [[0, '#723819'], [0.5, '#4e230e'], [1, '#2b1206']]);
  ctx.fillRect(0, bt - 16, GAME_WIDTH, 18);
  ctx.fillStyle = 'rgba(255,214,148,0.26)'; ctx.fillRect(0, bt - 15, GAME_WIDTH, 3);

  ctx.fillStyle = linGrad(ctx, 0, 70, 0, 106, [[0, '#261107'], [0.55, '#421f0e'], [1, '#200e05']]);
  ctx.fillRect(0, 70, GAME_WIDTH, 34);
  ctx.fillStyle = 'rgba(255,204,132,0.16)'; ctx.fillRect(0, 99, GAME_WIDTH, 3);
}

function drawKitchenWindow(ctx, wx, wy, ww, wh, time) {
  ctx.save();
  ctx.fillStyle = linGrad(ctx, wx, wy + 20, wx + 190, GROUND_Y, [[0, 'rgba(255,232,148,0.28)'], [0.55, 'rgba(255,216,122,0.1)'], [1, 'rgba(255,216,122,0)']]);
  ctx.beginPath(); ctx.moveTo(wx, wy + wh); ctx.lineTo(wx + ww, wy + wh); ctx.lineTo(wx + ww + 135, GROUND_Y); ctx.lineTo(wx - 24, GROUND_Y); ctx.closePath(); ctx.fill();

  drawPill(ctx, wx - 6, wy - 4, ww + 18, wh + 24, 12, 'rgba(24,10,4,0.34)');
  drawPill(ctx, wx - 9, wy - 9, ww + 18, wh + 18, 12, '#522610', 'rgba(28,12,5,0.75)', 2.4);
  ctx.fillStyle = linGrad(ctx, wx, wy, wx, wy + wh, [[0, '#b53f16'], [0.5, '#f0a236'], [1, '#fef0bc']]);
  ctx.fillRect(wx, wy, ww, wh);
  ctx.fillStyle = '#922116'; ctx.beginPath(); ctx.arc(wx + 42, wy + wh - 8, 38, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#c85e16'; ctx.beginPath(); ctx.arc(wx + 122, wy + wh - 6, 44, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = '#522610'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(wx + ww * 0.5, wy); ctx.lineTo(wx + ww * 0.5, wy + wh); ctx.moveTo(wx, wy + wh * 0.52); ctx.lineTo(wx + ww, wy + wh * 0.52); ctx.stroke();

  for (const left of [true, false]) {
    ctx.fillStyle = '#9e2018';
    ctx.beginPath();
    if (left) { ctx.moveTo(wx, wy); ctx.lineTo(wx + 44, wy); ctx.quadraticCurveTo(wx + 24, wy + wh * 0.48, wx + 10, wy + wh); ctx.lineTo(wx, wy + wh); }
    else { ctx.moveTo(wx + ww, wy); ctx.lineTo(wx + ww - 44, wy); ctx.quadraticCurveTo(wx + ww - 24, wy + wh * 0.48, wx + ww - 10, wy + wh); ctx.lineTo(wx + ww, wy + wh); }
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(255,232,190,0.22)'; ctx.lineWidth = 2; ctx.stroke();
  }
  drawPill(ctx, wx - 14, wy + wh + 2, ww + 28, 12, 4, '#643015', 'rgba(28,12,5,0.65)', 2);
  const px = wx + ww * 0.5; const py = wy + wh + 2;
  drawOval(ctx, px, py - 5, 26, 8, '#d97706');
  ctx.fillStyle = '#e5a95c'; ctx.beginPath(); ctx.moveTo(px - 24, py - 4); ctx.lineTo(px + 24, py - 4); ctx.lineTo(px + 18, py + 4); ctx.lineTo(px - 18, py + 4); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,250,232,0.52)'; ctx.lineWidth = 2;
  for (const s of [-1, 1]) { const sw = Math.sin(time * 2.8 + s) * 4; ctx.beginPath(); ctx.moveTo(px + s * 8, py - 14); ctx.quadraticCurveTo(px + s * 8 + sw, py - 24, px + s * 8 - sw * 0.5, py - 36); ctx.stroke(); }
  ctx.restore();
}

function drawCopperUtensilRack(ctx, rx, ry) {
  ctx.save();
  ctx.strokeStyle = '#26140c'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx + 186, ry); ctx.moveTo(rx + 20, 102); ctx.lineTo(rx + 20, ry); ctx.moveTo(rx + 166, 102); ctx.lineTo(rx + 166, ry); ctx.stroke();
  drawCopperSkillet(ctx, rx + 36, ry, 21);
  ctx.strokeStyle = '#d9912b'; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(rx + 74, ry + 4); ctx.lineTo(rx + 74, ry + 66); ctx.stroke();
  ctx.fillStyle = '#f6bd42'; ctx.beginPath(); ctx.arc(rx + 74, ry + 72, 10, 0, Math.PI); ctx.fill();
  drawCopperSkillet(ctx, rx + 114, ry, 26); drawHerbGarland(ctx, rx + 158, ry);
  drawPill(ctx, rx - 4, ry + 132, 194, 12, 4, '#5a2b13', 'rgba(28,12,5,0.65)', 2);
  for (const [ox, w, h, c] of [[14, 24, 34, '#c46c18'], [48, 28, 40, '#961e16'], [88, 24, 30, '#f0e0ba'], [122, 32, 36, '#2d6226']]) {
    drawPill(ctx, rx + ox, ry + 132 - h, w, h, 6, c, 'rgba(28,12,5,0.6)', 1.8);
    ctx.fillStyle = 'rgba(255,248,224,0.34)'; ctx.fillRect(rx + ox + 4, ry + 132 - h + 5, 4, h - 10);
    ctx.fillStyle = '#4e240f'; ctx.fillRect(rx + ox + 3, ry + 132 - h - 5, w - 6, 6);
  }
  ctx.restore();
}

function drawCopperSkillet(ctx, x, y, r) {
  ctx.strokeStyle = '#26140c'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 26); ctx.stroke();
  const g = ctx.createRadialGradient(x - r * 0.32, y + 24 + r * 0.65, 3, x, y + 24 + r, r);
  g.addColorStop(0, '#fff3dc'); g.addColorStop(0.32, '#f4953e'); g.addColorStop(0.75, '#a04512'); g.addColorStop(1, '#541b0a');
  drawOval(ctx, x, y + 26 + r, r, r * 0.88, g, 'rgba(32,14,6,0.72)', 0, 1.8);
  ctx.strokeStyle = 'rgba(255,248,224,0.65)'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(x, y + 26 + r, r * 0.62, Math.PI * 1.1, Math.PI * 1.48); ctx.stroke();
}

function drawSpiceHutch(ctx, rx, ry) {
  drawPill(ctx, rx + 5, ry + 6, 152, 162, 10, 'rgba(24,10,4,0.28)');
  drawPill(ctx, rx, ry, 152, 160, 8, '#582b13', 'rgba(28,12,5,0.68)', 2.2);
  ctx.fillStyle = '#381a0b'; ctx.fillRect(rx + 10, ry + 14, 132, 60); ctx.fillRect(rx + 10, ry + 86, 132, 60);
  drawPill(ctx, rx + 22, ry + 32, 26, 42, 8, '#f4e3c0'); drawPill(ctx, rx + 62, ry + 40, 22, 34, 6, '#b01c18'); drawPill(ctx, rx + 96, ry + 36, 26, 38, 6, '#d07216');
  for (let p = 0; p < 3; p++) drawOval(ctx, rx + 48, ry + 138 - p * 8, 24, 6, '#faf0d7');
  drawOval(ctx, rx + 110, ry + 132, 16, 13, '#e05a14');
}

function drawHarvestMenuSlate(ctx, x, y) {
  drawPill(ctx, x + 4, y + 5, 142, 146, 8, 'rgba(24,10,4,0.28)');
  drawPill(ctx, x, y, 142, 146, 8, '#542811', 'rgba(28,12,5,0.72)', 2.4);
  ctx.fillStyle = '#22201e'; ctx.fillRect(x + 10, y + 10, 122, 126);
  drawText(ctx, 'FEAST MENU', x + 71, y + 34, fontSpec(12, true), '#fde68a', 'center');
  ctx.strokeStyle = 'rgba(253,230,138,0.45)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x + 24, y + 42); ctx.lineTo(x + 118, y + 42); ctx.stroke();
  drawText(ctx, '1. ROAST TURKEY', x + 71, y + 66, fontSpec(11, false, 700), '#e7e5e4', 'center');
  ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(x + 22, y + 62); ctx.lineTo(x + 120, y + 62); ctx.stroke();
  drawText(ctx, 'ESCAPED?!', x + 71, y + 84, fontSpec(11), '#fca5a5', 'center');
  drawText(ctx, '2. PUMPKIN PIE', x + 71, y + 110, fontSpec(11, false, 700), '#d6d3d1', 'center');
  drawText(ctx, '3. CRANBERRIES', x + 71, y + 126, fontSpec(11, false, 700), '#d6d3d1', 'center');
}

function drawHerbGarland(ctx, x, y) {
  ctx.strokeStyle = '#3b2113'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 20); ctx.stroke();
  for (let i = -1; i <= 1; i++) drawOval(ctx, x + i * 7, y + 40, 6.5, 18, '#3b5c1a', null, i * 0.22);
  drawOval(ctx, x - 5, y + 26, 5.5, 5.5, '#f8ecd0'); drawOval(ctx, x + 5, y + 27, 5.5, 5.5, '#f8ecd0');
}

export function drawFloorSurface(ctx, stageIdx, cameraX, lengthPx) {
  const sx = Math.max(0, Math.floor(cameraX / 68) * 68 - 68);
  const ex = Math.min(lengthPx + 240, cameraX + GAME_WIDTH + 160);
  if (stageIdx === 0) {
    ctx.fillStyle = linGrad(ctx, 0, GROUND_Y, 0, GAME_HEIGHT, [[0, '#7d441c'], [0.28, '#5a2d12'], [1, '#34190a']]);
    ctx.fillRect(sx, GROUND_Y, ex - sx, GAME_HEIGHT - GROUND_Y);
    ctx.fillStyle = linGrad(ctx, 0, GROUND_Y - 9, 0, GROUND_Y + 9, [[0, '#6a8b24'], [1, '#405a12']]);
    ctx.fillRect(sx, GROUND_Y - 8, ex - sx, 16);
    ctx.strokeStyle = 'rgba(34,18,8,0.68)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(sx, GROUND_Y - 8); ctx.lineTo(ex, GROUND_Y - 8); ctx.stroke();
    for (let x = sx; x < ex; x += 62) drawOval(ctx, x + 22, GROUND_Y + 42, 12, 4.5, 'rgba(38,18,8,0.34)');
  } else if (stageIdx === 1 || stageIdx === 2) {
    ctx.fillStyle = linGrad(ctx, 0, GROUND_Y, 0, GAME_HEIGHT, stageIdx === 1 ? [[0, '#743e1d'], [1, '#2e1508']] : [[0, '#55473e'], [1, '#221b17']]);
    ctx.fillRect(sx, GROUND_Y, ex - sx, GAME_HEIGHT - GROUND_Y);
    ctx.strokeStyle = 'rgba(24,11,5,0.52)'; ctx.lineWidth = 2.2;
    const step = stageIdx === 1 ? 96 : 84;
    for (let x = sx; x < ex; x += step) { ctx.strokeRect(x, GROUND_Y, step, 28); ctx.strokeRect(x + step * 0.5, GROUND_Y + 28, step, 40); }
  } else {
    for (let r = 0; r < 4; r++) {
      for (let x = sx; x < ex; x += 68) {
        const cr = (Math.floor(x / 68) + r) % 2 === 0; const ty = GROUND_Y + r * 36;
        ctx.fillStyle = linGrad(ctx, x, ty, x, ty + 36, cr ? [[0, '#f2dfb8'], [1, '#d2b484']] : [[0, '#a8431e'], [1, '#762a10']]);
        ctx.fillRect(x, ty, 68, 36);
        ctx.strokeStyle = 'rgba(38,18,8,0.28)'; ctx.lineWidth = 1.4; ctx.strokeRect(x, ty, 68, 36);
      }
    }
    ctx.fillStyle = linGrad(ctx, 0, GROUND_Y, 0, GROUND_Y + 28, [[0, 'rgba(255,240,200,0.24)'], [1, 'rgba(255,240,200,0)']]);
    ctx.fillRect(sx, GROUND_Y, ex - sx, 28);
    ctx.strokeStyle = '#26140b'; ctx.lineWidth = 2.8; ctx.beginPath(); ctx.moveTo(sx, GROUND_Y); ctx.lineTo(ex, GROUND_Y); ctx.stroke();
  }
}

export function drawFreedomGoal(ctx, goalX, stageIdx, label) {
  ctx.save(); ctx.translate(goalX, GROUND_Y);
  drawWarmGlow(ctx, 48, -135, 220, 'rgba(255,250,202,0.92)', 'rgba(251,191,36,0)', true);
  drawPill(ctx, -12, -238, 124, 238, 14, '#582912', '#26140b', 3.2);
  drawPill(ctx, 4, -222, 92, 214, 8, linGrad(ctx, 0, -222, 0, 0, [[0, '#fef9c3'], [0.55, '#fde047'], [1, '#fb923c']]), '#26140b', 2.8);
  ctx.fillStyle = '#4d7c0f'; ctx.beginPath(); ctx.arc(50, -12, 48, Math.PI, 0); ctx.fill();
  drawPill(ctx, -38, -280, 176, 32, 10, stageIdx === 3 ? '#15803d' : '#c25914', '#fef3c7', 2.4);
  drawText(ctx, `${label} →`, 50, -259, fontSpec(13.5), '#ffffff', 'center');
  ctx.restore();
}
