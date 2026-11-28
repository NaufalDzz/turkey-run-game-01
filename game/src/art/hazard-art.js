/**
 * Illustrated 2.5D hazards, cover props, multi-elevation platforms,
 * cast-iron 425°F roasting ovens, high-contrast spinning carving knives, and pickups.
 */

import { circ, ell, lgrad, rr, SANS, txt } from './canvas-helpers.js';
import { GROUND_Y } from '../sim/constants.js';

export function drawPlatforms(ctx, platforms) {
  for (const p of platforms) {
    if (p.tier === 3) {
      ctx.strokeStyle = '#29170d'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(p.x + 18, 80); ctx.lineTo(p.x + 18, p.y); ctx.moveTo(p.x + p.w - 18, 80); ctx.lineTo(p.x + p.w - 18, p.y); ctx.stroke();
      rr(ctx, p.x, p.y, p.w, p.h, 4, lgrad(ctx, 0, p.y, 0, p.y + p.h, [[0, '#6e3d21'], [0.5, '#472512'], [1, '#261209']]), '#1b0d06', 2);
      ctx.fillStyle = '#d99b38'; ctx.fillRect(p.x + 14, p.y + 6, 8, 8); ctx.fillRect(p.x + p.w - 22, p.y + 6, 8, 8);
    } else {
      ctx.fillStyle = '#2f180c'; ctx.fillRect(p.x + 10, p.y + p.h, 12, GROUND_Y - (p.y + p.h)); ctx.fillRect(p.x + p.w - 22, p.y + p.h, 12, GROUND_Y - (p.y + p.h));
      ctx.fillStyle = '#3f2212'; ctx.fillRect(p.x + 18, GROUND_Y - 58, p.w - 36, 12);
      rr(ctx, p.x, p.y, p.w, p.h, 5, lgrad(ctx, 0, p.y, 0, p.y + p.h, [[0, p.kind === 'butcher' ? '#e7bc7b' : '#b8763e'], [0.55, p.kind === 'butcher' ? '#c8924d' : '#854d23'], [1, '#5c3116']]), '#211008', 2.2);
      ctx.fillStyle = 'rgba(255,244,214,0.28)'; ctx.fillRect(p.x + 4, p.y + 2, p.w - 8, 4);
    }
  }
}

export function drawRoastingOven(ctx, oven, clock) {
  const { x, w, h } = oven, y = GROUND_Y - h, r = 96 + oven.flameIntensity * 52;
  const fg = ctx.createRadialGradient(x + w * 0.5, GROUND_Y + 6, 10, x + w * 0.5, GROUND_Y + 6, r);
  fg.addColorStop(0, `rgba(255,165,44,${(0.38 * oven.flameIntensity).toFixed(2)})`); fg.addColorStop(0.55, `rgba(234,88,12,${(0.16 * oven.flameIntensity).toFixed(2)})`); fg.addColorStop(1, 'rgba(234,88,12,0)');
  ell(ctx, x + w * 0.5, GROUND_Y + 8, r, 34, 0, fg);

  rr(ctx, x, y, w, h, [10, 10, 3, 3], lgrad(ctx, x, y, x + w, y + h, [[0, oven.kind === 'smokehouse' ? '#6e3422' : '#3a2c28'], [1, '#140e0c']]), '#140b07', 2.6);
  ctx.fillStyle = '#473630'; ctx.fillRect(x - 4, y - 4, w + 8, 13); ctx.strokeStyle = '#140b07'; ctx.strokeRect(x - 4, y - 4, w + 8, 13);
  ctx.fillStyle = '#1a110b'; ctx.fillRect(x + 12, y + 14, 72, 17); ctx.strokeStyle = '#d99b38'; ctx.lineWidth = 1.4; ctx.strokeRect(x + 12, y + 14, 72, 17);
  txt(ctx, oven.kind === 'smokehouse' ? 'SMOKEHOUSE' : 'ROASTER', x + 48, y + 26, 10, '#f5be41', 'center');
  circ(ctx, x + w - 24, y + 22, 13, '#fef3c7', '#d99b38', 2.5);
  txt(ctx, '425°', x + w - 24, y + 25, 8.5, oven.blasting ? '#dc2626' : '#9a3412', 'center');

  const hx = x + 14, hy = y + 38, hw = w - 28, hh = h - 46;
  rr(ctx, hx, hy, hw, hh, [18, 18, 4, 4], lgrad(ctx, 0, hy, 0, hy + hh, [[0, '#7c1d0c'], [0.55, '#ea580c'], [1, '#fef08a']]), '#1c110c', 2.5);
  for (let i = 0; i < 5; i++) {
    const fx = hx + 12 + (i * (hw - 24)) / 4, fh = 24 + oven.flameIntensity * 26 + Math.sin(clock * 14 + i * 1.7) * 7;
    ctx.fillStyle = i % 2 ? '#fbbf24' : '#f97316';
    ctx.beginPath(); ctx.moveTo(fx - 13, hy + hh); ctx.quadraticCurveTo(fx - 4, hy + hh - fh * 0.6, fx, hy + hh - fh); ctx.quadraticCurveTo(fx + 5, hy + hh - fh * 0.55, fx + 13, hy + hh); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fef9c3'; ctx.beginPath(); ctx.moveTo(fx - 6, hy + hh); ctx.quadraticCurveTo(fx, hy + hh - fh * 0.6, fx + 6, hy + hh); ctx.closePath(); ctx.fill();
  }
  if (oven.blasting || oven.warning) {
    const ph = oven.blasting ? 46 : 20;
    ctx.fillStyle = lgrad(ctx, 0, y - ph, 0, y, [[0, 'rgba(254,240,138,0)'], [0.5, oven.blasting ? 'rgba(249,115,22,0.82)' : 'rgba(251,191,36,0.42)'], [1, 'rgba(254,249,195,0.94)']]);
    ctx.beginPath(); ctx.moveTo(x + 14, y - 2); ctx.quadraticCurveTo(x + w * 0.5, y - ph - 8, x + w - 14, y - 2); ctx.closePath(); ctx.fill();
  }
}

export function drawCarvingKnife(ctx, knife) {
  ctx.save();
  if (knife.trail && knife.trail.length > 1) {
    ctx.setLineDash([7, 6]); ctx.beginPath(); ctx.moveTo(knife.trail[0].x, knife.trail[0].y);
    for (let i = 1; i < knife.trail.length; i++) ctx.lineTo(knife.trail[i].x, knife.trail[i].y);
    ctx.strokeStyle = 'rgba(239,68,68,0.85)'; ctx.lineWidth = 3.2; ctx.stroke();
    ctx.strokeStyle = 'rgba(254,240,168,0.88)'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.translate(knife.x, knife.y); ctx.rotate(knife.rot); ctx.scale(1.25, 1.25);
  ctx.strokeStyle = 'rgba(239,68,68,0.88)'; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.arc(0, 0, 32, -0.85, 0.85); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.82)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 26, -0.55, 0.7); ctx.stroke();
  rr(ctx, -28, -5.5, 22, 11, 3, '#4a2511', '#140a05', 2);
  circ(ctx, -22, 0, 2, '#fbbf24'); circ(ctx, -13, 0, 2, '#fbbf24');
  ctx.fillStyle = lgrad(ctx, -6, -10, 38, 10, [[0, '#94a3b8'], [0.45, '#ffffff'], [1, '#cbd5e1']]); ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(-6, -6); ctx.lineTo(38, -4); ctx.quadraticCurveTo(30, 9, -6, 7); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(25, -11); ctx.lineTo(27, -3); ctx.lineTo(35, -1); ctx.lineTo(27, 1); ctx.lineTo(25, 9); ctx.lineTo(23, 1); ctx.lineTo(15, -1); ctx.lineTo(23, -3); ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function drawHidingSpot(ctx, spot, isOcc, isNear, clock) {
  ell(ctx, spot.x + spot.w * 0.5, GROUND_Y + 4, spot.w * 0.56, 8, 0, 'rgba(20,9,4,0.34)');
  if (spot.kind === 'hay') {
    rr(ctx, spot.x, spot.y, spot.w, spot.h, 7, lgrad(ctx, 0, spot.y, 0, spot.y + spot.h, [[0, '#eab308'], [1, '#a16207']]), '#3b240b', 2.4);
    ctx.strokeStyle = '#451a03'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(spot.x + 24, spot.y); ctx.lineTo(spot.x + 24, spot.y + spot.h); ctx.moveTo(spot.x + spot.w - 24, spot.y); ctx.lineTo(spot.x + spot.w - 24, spot.y + spot.h); ctx.stroke();
  } else if (spot.kind === 'barrel' || spot.kind === 'cask') {
    rr(ctx, spot.x + 6, spot.y, spot.w - 12, spot.h, 18, lgrad(ctx, spot.x, 0, spot.x + spot.w, 0, [[0, '#5c3116'], [0.5, '#8a4c22'], [1, '#472410']]), '#1f1008', 2.4);
    ctx.fillStyle = '#292524'; ctx.fillRect(spot.x + 5, spot.y + 14, spot.w - 10, 7); ctx.fillRect(spot.x + 5, spot.y + spot.h - 22, spot.w - 10, 7);
  } else {
    rr(ctx, spot.x, spot.y, spot.w, spot.h, 5, '#7c4824', '#26140b', 2.4);
    ctx.fillStyle = '#f5ebd4'; ctx.fillRect(spot.x + 14, spot.y + 24, spot.w - 28, 24);
    txt(ctx, 'SPICES', spot.x + spot.w * 0.5, spot.y + 40, 11, '#3b1d0e', 'center');
  }
  if (isOcc) {
    ctx.save(); ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 3; ctx.setLineDash([7, 6]);
    ctx.beginPath(); ctx.arc(spot.x + spot.w * 0.5, spot.y + spot.h * 0.45, 58 + Math.sin(clock * 6) * 3, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    rr(ctx, spot.x + 8, spot.y - 44, spot.w - 16, 22, 10, '#15803d', '#bbf7d0', 1.8);
    txt(ctx, 'HIDDEN', spot.x + spot.w * 0.5, spot.y - 29, 11, '#fffbeb', 'center');
  } else if (isNear) {
    rr(ctx, spot.x + 14, spot.y - 26, spot.w - 28, 20, 6, 'rgba(26,17,11,0.88)', '#d99b38', 1.6);
    txt(ctx, '[E] HIDE', spot.x + spot.w * 0.5, spot.y - 12, 10, '#fef3c7', 'center', SANS, 'bold');
  }
}

export function drawGravyAndSteam(ctx, gravy, vents, clock) {
  for (const g of gravy) ell(ctx, g.x + g.w * 0.5, GROUND_Y + 4, g.w * 0.5, 9, 0, 'rgba(118,62,20,0.82)');
  for (const v of vents) {
    if (!v.active) continue;
    for (let i = 0; i < 6; i++) { const p = (clock * 0.9 + i * 0.18) % 1; circ(ctx, v.x + Math.sin(clock * 5 + i * 2) * 10, v.y - p * v.h, 10 + p * 18, `rgba(255,250,238,${((1 - p) * 0.28).toFixed(2)})`); }
  }
}

export function drawPickupsAndDecoys(ctx, pickups, decoys, clock) {
  for (const it of pickups) {
    if (it.collected) continue;
    ctx.save(); ctx.translate(it.x, it.y + Math.sin(clock * 4.5 + it.x * 0.03) * 5);
    if (it.kind === 'cranberry') for (const [ox, oy] of [[-5, 3], [5, 3], [0, -4]]) circ(ctx, ox, oy, 6.2, '#e11d48', '#4c0519', 1.6);
    else ell(ctx, 0, 0, 7.5, 13, 0.22, '#facc15', '#422006', 1.6);
    ctx.restore();
  }
  for (const d of decoys) {
    const a = Math.max(0, Math.min(1, d.life / 0.8));
    for (let r = 0; r < 3; r++) { const rad = 18 + ((d.pulse * 22 + r * 24) % 72); circ(ctx, d.x, d.y, rad, null, `rgba(251,191,36,${((1 - rad / 90) * a * 0.85).toFixed(2)})`, 2.6); }
    rr(ctx, d.x - 36, d.y - 13, 72, 24, 10, '#fef3c7', '#92400e', 2);
    txt(ctx, 'CLUCK!!', d.x, d.y + 3, 11, '#92400e', 'center');
  }
}
