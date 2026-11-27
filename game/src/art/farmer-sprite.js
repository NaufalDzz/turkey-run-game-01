/**
 * Illustrated Farmer Jed antagonist (1.36x presence), luminous Hush-Money-style
 * volumetric amber/crimson sight cone, gleaming carving knife + motion arc,
 * defeated gate pose, and HUD dialogue portraits.
 */

import { FARMER_STATE } from '../ai/farmer-search-corner.js';
import { GROUND_Y } from '../sim/constants.js';
import { drawOval, drawPill, drawText, drawWarmGlow, fontSpec, linGrad } from './surface-textures.js';

const INK = '#2b150a';

export function drawFarmerVisionCone(ctx, f) {
  const eye = f.eyePos; const range = f.visionRange;
  const al = f.state === FARMER_STATE.ALERTED || f.state === FARMER_STATE.LUNGE;
  const su = f.state === FARMER_STATE.SUSPICIOUS;
  const tipX = eye.x + f.facing * range; const topY = eye.y - 142; const botY = Math.min(GROUND_Y, eye.y + 118);

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = linGrad(ctx, eye.x, eye.y, tipX, eye.y, [
    [0, al ? 'rgba(255,156,56,0.48)' : su ? 'rgba(255,212,68,0.46)' : 'rgba(255,224,112,0.28)'],
    [0.52, al ? 'rgba(239,68,68,0.28)' : su ? 'rgba(245,158,11,0.24)' : 'rgba(253,224,118,0.12)'],
    [1, 'rgba(255,100,40,0)'],
  ]);
  ctx.beginPath(); ctx.moveTo(eye.x, eye.y); ctx.lineTo(tipX, topY); ctx.lineTo(tipX, botY); ctx.closePath(); ctx.fill();
  ctx.globalCompositeOperation = 'source-over';

  ctx.save(); ctx.clip();
  ctx.strokeStyle = al ? 'rgba(255,228,156,0.52)' : 'rgba(254,249,195,0.5)'; ctx.lineWidth = 2.4;
  for (let r = 80; r < range; r += 78) { ctx.beginPath(); ctx.arc(eye.x, eye.y, r, 0, Math.PI * 2); ctx.stroke(); }
  ctx.restore();

  ctx.strokeStyle = al ? 'rgba(255,214,120,0.94)' : su ? 'rgba(254,240,138,0.96)' : 'rgba(254,240,138,0.72)'; ctx.lineWidth = 3.2;
  ctx.beginPath(); ctx.moveTo(eye.x, eye.y); ctx.lineTo(tipX, topY); ctx.moveTo(eye.x, eye.y); ctx.lineTo(tipX, botY); ctx.stroke();
  ctx.restore();
}

export function drawFarmerCharacter(ctx, f) {
  ctx.save();
  const st = Math.sin(f.strideCycle); const bounce = Math.abs(st) * -6;
  const ch = f.state === FARMER_STATE.ALERTED || f.state === FARMER_STATE.LUNGE;
  ctx.translate(f.x, f.y + bounce);
  drawWarmGlow(ctx, f.facing * 24, -76, 86, ch ? 'rgba(239,68,68,0.28)' : 'rgba(255,216,102,0.36)', 'rgba(255,160,40,0)', true);
  drawOval(ctx, 0, -bounce + 5, 46, 11, 'rgba(24,10,4,0.44)');

  ctx.save(); ctx.scale(f.facing * 1.36, 1.36); if (ch) ctx.rotate(0.1);
  ctx.strokeStyle = INK; ctx.lineWidth = 2.1;

  // Back arm with carving fork
  ctx.save(); ctx.translate(-12, -62); ctx.rotate(ch ? -1.0 - f.armSwing * 0.4 : -0.32);
  drawPill(ctx, -6, -6, 26, 13, 6, '#991b1b', INK, 2);
  drawOval(ctx, 20, 1, 6.5, 6.5, '#f5b895', INK, 0, 2);
  ctx.strokeStyle = '#5c2d13'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(20, 1); ctx.lineTo(38, -18); ctx.stroke();
  ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(38, -18); ctx.lineTo(52, -32); ctx.moveTo(41, -14); ctx.lineTo(55, -28); ctx.stroke();
  ctx.restore();

  for (const [lx, rot] of [[-9, st * 0.54], [10, -st * 0.54]]) {
    ctx.save(); ctx.translate(lx, -32); ctx.rotate(rot);
    ctx.fillStyle = '#1e3a8a'; ctx.fillRect(-9, 0, 18, 28); ctx.strokeRect(-9, 0, 18, 28);
    drawPill(ctx, -10, 22, 24, 12, 4, '#3d1e0d', INK, 2);
    ctx.restore();
  }

  drawPill(ctx, -25, -79, 50, 51, 12, '#b91c1c', INK, 2.1);
  ctx.strokeStyle = 'rgba(69,10,10,0.42)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-22, -62); ctx.lineTo(22, -62); ctx.moveTo(-12, -78); ctx.lineTo(-12, -32); ctx.moveTo(12, -78); ctx.lineTo(12, -32); ctx.stroke();
  drawPill(ctx, -21, -67, 42, 41, 6, linGrad(ctx, -20, -66, 20, -26, [[0, '#2563eb'], [1, '#1e3a8a']]), INK, 2.1);
  drawOval(ctx, -11, -60, 3.2, 3.2, '#facc15'); drawOval(ctx, 11, -60, 3.2, 3.2, '#facc15');
  ctx.fillStyle = '#f8ecd0'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.fillRect(-16, -54, 32, 34); ctx.strokeRect(-16, -54, 32, 34);
  drawOval(ctx, 5, -36, 3.6, 3.6, '#8b4513'); drawOval(ctx, -5, -29, 2.4, 2.4, '#8b4513');

  // Front arm brandishing gleaming oversized carving knife cleanly forward of hat brim
  ctx.save(); ctx.translate(15, -62); ctx.rotate(ch ? 0.14 + f.armSwing * 0.35 : -0.1 + f.armSwing * 0.22);
  drawPill(ctx, -6, -6, 28, 13, 6, '#b91c1c', INK, 2);
  drawOval(ctx, 22, 1, 7, 7, '#f5b895', INK, 0, 2);
  drawPill(ctx, 18, -14, 10, 20, 3, '#5c2d13', INK, 2);
  if (ch) { ctx.strokeStyle = 'rgba(255,250,230,0.88)'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.arc(24, -28, 38, -2.0, -0.35); ctx.stroke(); }
  ctx.fillStyle = linGrad(ctx, 18, -14, 36, -60, [[0, '#cbd5e1'], [0.48, '#ffffff'], [1, '#94a3b8']]);
  ctx.strokeStyle = INK; ctx.lineWidth = 2.1;
  ctx.beginPath(); ctx.moveTo(19, -14); ctx.lineTo(30, -14); ctx.lineTo(36, -60); ctx.quadraticCurveTo(22, -64, 18, -44); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(26, -18); ctx.lineTo(30, -54); ctx.stroke();
  ctx.restore();

  drawOval(ctx, 0, -90, 19.5, 19.5, '#f5ad86', INK, 0, 2.1);
  drawOval(ctx, 10, -86, 6, 6, 'rgba(239,68,68,0.44)');
  ctx.fillStyle = linGrad(ctx, -15, -86, 18, -68, [[0, '#9a3412'], [1, '#ea580c']]); ctx.strokeStyle = INK; ctx.lineWidth = 2.1;
  ctx.beginPath(); ctx.moveTo(-15, -84); ctx.quadraticCurveTo(0, -64, 20, -77); ctx.quadraticCurveTo(19, -88, 5, -86); ctx.closePath(); ctx.fill(); ctx.stroke();
  if (ch) drawOval(ctx, 9, -79, 5.5, 4.2, '#450a0a');
  drawOval(ctx, 8, -93, 4.8, 4.8, '#ffffff', INK, 0, 2); drawOval(ctx, 10, -93, 2.3, 2.3, INK);
  ctx.strokeStyle = INK; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(1, -101); ctx.lineTo(16, -96); ctx.stroke();

  const hg = linGrad(ctx, -28, -134, 28, -104, [[0, '#fde047'], [1, '#ca8a04']]);
  drawOval(ctx, 0, -106, 36, 8.8, hg, INK, -0.05, 2.1);
  ctx.fillStyle = hg; ctx.strokeStyle = INK; ctx.lineWidth = 2.1;
  ctx.beginPath(); ctx.moveTo(-19, -107); ctx.lineTo(-15, -129); ctx.quadraticCurveTo(0, -135, 15, -129); ctx.lineTo(19, -107); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#b91c1c'; ctx.fillRect(-17, -113, 34, 6); ctx.strokeRect(-17, -113, 34, 6);
  ctx.restore();

  if (ch) {
    drawPill(ctx, -64, -222, 128, 30, 10, '#dc2626', '#fef08a', 2.6);
    drawText(ctx, f.state === FARMER_STATE.LUNGE ? '! LUNGING !' : '! SPOTTED !', 0, -202, fontSpec(14.5), '#ffffff', 'center');
  } else if (f.state === FARMER_STATE.SUSPICIOUS) {
    drawPill(ctx, -68, -222, 136, 30, 10, '#f59e0b', INK, 2.6);
    drawText(ctx, '? SEARCHING', 0, -202, fontSpec(14.5), INK, 'center');
  }
  ctx.restore();
}

export function drawDefeatedFarmer(ctx, x, y, clock) {
  const mock = { x, y, facing: 1, strideCycle: clock * 7, armSwing: Math.sin(clock * 14) * 1.15, state: FARMER_STATE.PATROL };
  ctx.save(); ctx.translate(x, y); ctx.scale(0.76, 0.76); ctx.translate(-x, -y); drawFarmerCharacter(ctx, mock); ctx.restore();
  drawPill(ctx, x - 64, y - 168, 128, 30, 12, '#fffbeb', INK, 2.4);
  drawText(ctx, '"MY DINNER!!"', x, y - 148, fontSpec(14), '#b91c1c', 'center');
}

export function drawCharacterPortrait(ctx, role, cx, cy, size) {
  ctx.save(); ctx.translate(cx, cy);
  drawPill(ctx, -size * 0.5, -size * 0.5, size, size, 10, role === 'farmer' ? '#7f1d1d' : '#14532d', INK, 2.4);
  ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
  if (role === 'farmer') {
    drawOval(ctx, 0, 4, size * 0.28, size * 0.28, '#f6ad88', INK, 0, 2.2);
    ctx.fillStyle = '#c2410c'; ctx.beginPath(); ctx.arc(0, 12, size * 0.24, 0, Math.PI); ctx.fill(); ctx.stroke();
    drawOval(ctx, 0, -10, size * 0.42, 6, '#eab308', INK, 0, 2.2);
    ctx.fillStyle = '#eab308'; ctx.fillRect(-13, -24, 26, 14); ctx.strokeRect(-13, -24, 26, 14);
    drawOval(ctx, -6, 1, 2.5, 2.5, INK); drawOval(ctx, 6, 1, 2.5, 2.5, INK);
    ctx.beginPath(); ctx.moveTo(-12, -5); ctx.lineTo(-2, -2); ctx.moveTo(12, -5); ctx.lineTo(2, -2); ctx.stroke();
  } else {
    for (let i = -2; i <= 2; i++) drawOval(ctx, i * 7, -4, 6, 16, '#d97706', null, i * 0.28);
    drawOval(ctx, 0, 2, size * 0.26, size * 0.26, '#38bdf8', INK, 0, 2.2);
    ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.moveTo(4, 2); ctx.lineTo(18, 6); ctx.lineTo(4, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
    drawOval(ctx, 9, 4, 3.5, 7, '#ef4444', null, -0.3);
    drawOval(ctx, -4, -2, 5, 5, '#ffffff', INK, 0, 2); drawOval(ctx, -3, -2, 2.2, 2.2, INK);
  }
  ctx.restore();
}
