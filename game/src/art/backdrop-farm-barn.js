/**
 * Painterly storybook outdoor & barn backdrops:
 * Stage 1: Golden-Hour Pumpkin Yard, Stage 2: Cider Harvest Barn,
 * Victory: Illustrated Twilight Freedom Meadow.
 */

import { GAME_HEIGHT, GAME_WIDTH, GROUND_Y } from '../sim/constants.js';
import { drawOval, drawPill, drawText, drawWarmGlow, fontSpec, getSurfaceTextures, linGrad } from './surface-textures.js';

export function drawPumpkinYardBackdrop(ctx, cameraX, time) {
  ctx.fillStyle = linGrad(ctx, 0, 0, 0, GROUND_Y, [[0, '#852a12'], [0.28, '#cf611c'], [0.65, '#f0ae4a'], [1, '#fce4aa']]);
  ctx.fillRect(0, 0, GAME_WIDTH, GROUND_Y);

  const sx = 1025 - cameraX * 0.04; const sy = 158;
  drawWarmGlow(ctx, sx, sy, 260, 'rgba(255,248,198,0.88)', 'rgba(253,196,80,0)');
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = linGrad(ctx, sx, sy, sx - 420 + i * 160, GROUND_Y, [[0, 'rgba(255,246,198,0.24)'], [1, 'rgba(255,246,198,0)']]);
    ctx.beginPath(); ctx.moveTo(sx - 18, sy); ctx.lineTo(sx + 26, sy); ctx.lineTo(sx - 270 + i * 165, GROUND_Y); ctx.lineTo(sx - 410 + i * 165, GROUND_Y); ctx.closePath(); ctx.fill();
  }
  drawOval(ctx, sx, sy, 50, 50, '#fff9d6');

  for (let i = 0; i < 5; i++) {
    const cx = ((i * 330 - cameraX * 0.07) % (GAME_WIDTH + 320) + GAME_WIDTH + 320) % (GAME_WIDTH + 320) - 160;
    const cy = 112 + (i % 3) * 32;
    drawOval(ctx, cx, cy, 82, 19, 'rgba(255,232,190,0.52)');
    drawOval(ctx, cx + 38, cy - 10, 52, 17, 'rgba(255,232,190,0.52)');
    drawOval(ctx, cx - 38, cy - 6, 46, 14, 'rgba(255,232,190,0.52)');
    drawOval(ctx, cx + 16, cy - 12, 42, 9, 'rgba(255,250,232,0.42)');
  }

  for (const [y0, amp, freq, spd, stops, fn] of [
    [444, 40, 0.0042, 0.12, [[0, '#ba551e'], [1, '#823412']], Math.sin],
    [512, 24, 0.0058, 0.22, [[0, '#8f3c13'], [1, '#5a230b']], Math.cos],
  ]) {
    ctx.fillStyle = linGrad(ctx, 0, y0 - 40, 0, GROUND_Y, stops);
    ctx.beginPath(); ctx.moveTo(0, GROUND_Y);
    for (let x = 0; x <= GAME_WIDTH + 40; x += 40) ctx.lineTo(x, y0 + fn((x + cameraX * spd) * freq) * amp);
    ctx.lineTo(GAME_WIDTH, GROUND_Y); ctx.closePath(); ctx.fill();
  }

  ctx.strokeStyle = 'rgba(246,189,66,0.16)'; ctx.lineWidth = 2;
  for (let r = 0; r < 3; r++) {
    ctx.beginPath();
    for (let x = 0; x <= GAME_WIDTH + 40; x += 40) {
      const y = 540 + r * 26 + Math.cos((x + cameraX * 0.22) * 0.0058) * 18;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  const bx = 235 - cameraX * 0.24;
  drawStorybookBarn(ctx, bx, 534); drawStorybookBarn(ctx, bx + 960, 536);

  const pals = [['#5c1510', '#a62618', '#e06818', '#fbd158'], ['#68220e', '#ba4415', '#e5861a', '#fde072'], ['#5d240c', '#9a3e13', '#d47c18', '#f7cf5c'], ['#501312', '#911f18', '#cf5418', '#f4b23c']];
  for (let i = 0; i < 8; i++) {
    const tx = ((i * 235 + 65 - cameraX * 0.38) % (GAME_WIDTH + 280) + GAME_WIDTH + 280) % (GAME_WIDTH + 280) - 140;
    drawPaintedAutumnTree(ctx, tx, 552 + (i % 2) * 12, 0.94 + (i % 3) * 0.16, pals[i % 4], time + i * 1.4);
  }

  const fShift = -(cameraX * 0.72) % 136;
  for (let x = fShift - 136; x < GAME_WIDTH + 150; x += 136) {
    ctx.fillStyle = '#78421f'; ctx.fillRect(x, GROUND_Y - 82, 138, 11); ctx.fillRect(x, GROUND_Y - 46, 138, 11);
    ctx.fillStyle = 'rgba(255,224,162,0.28)'; ctx.fillRect(x, GROUND_Y - 82, 138, 3); ctx.fillRect(x, GROUND_Y - 46, 138, 3);
    ctx.strokeStyle = 'rgba(38,18,9,0.52)'; ctx.lineWidth = 1.6;
    ctx.strokeRect(x, GROUND_Y - 82, 138, 11); ctx.strokeRect(x, GROUND_Y - 46, 138, 11);
    ctx.fillStyle = '#5a2f14'; ctx.fillRect(x - 9, GROUND_Y - 102, 18, 104);
    ctx.fillStyle = 'rgba(255,218,148,0.22)'; ctx.fillRect(x - 8, GROUND_Y - 101, 5, 100);
    ctx.strokeRect(x - 9, GROUND_Y - 102, 18, 104);
  }
}

function drawStorybookBarn(ctx, x, baseY) {
  ctx.save(); ctx.translate(x, baseY);
  ctx.fillStyle = linGrad(ctx, 154, 0, 210, 0, [[0, '#c0a880'], [0.6, '#e3cfa8'], [1, '#927856']]);
  ctx.fillRect(156, -184, 52, 184);
  ctx.strokeStyle = 'rgba(48,26,12,0.5)'; ctx.lineWidth = 1.8; ctx.strokeRect(156, -184, 52, 184);
  for (let sy = -154; sy < 0; sy += 24) { ctx.beginPath(); ctx.moveTo(156, sy); ctx.lineTo(208, sy); ctx.stroke(); }
  const dg = ctx.createRadialGradient(174, -196, 4, 182, -184, 30); dg.addColorStop(0, '#e2e8f0'); dg.addColorStop(1, '#64748b');
  ctx.fillStyle = dg; ctx.beginPath(); ctx.arc(182, -184, 26, Math.PI, 0); ctx.fill(); ctx.stroke();

  ctx.fillStyle = linGrad(ctx, 0, -188, 168, 0, [[0, '#ad2e1e'], [0.6, '#8a2015'], [1, '#5e140c']]);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -118); ctx.lineTo(30, -166); ctx.lineTo(84, -190); ctx.lineTo(138, -166); ctx.lineTo(168, -118); ctx.lineTo(168, 0); ctx.closePath();
  ctx.fill(); ctx.strokeStyle = 'rgba(34,14,7,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = 'rgba(40,10,6,0.34)'; ctx.lineWidth = 1.4;
  for (let bx = 18; bx < 168; bx += 18) { ctx.beginPath(); ctx.moveTo(bx, -118); ctx.lineTo(bx, 0); ctx.stroke(); }

  ctx.strokeStyle = '#faecc9'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-6, -116); ctx.lineTo(29, -168); ctx.lineTo(84, -193); ctx.lineTo(139, -168); ctx.lineTo(174, -116); ctx.stroke();
  drawWarmGlow(ctx, 84, -126, 46, 'rgba(255,232,130,0.6)', 'rgba(255,232,130,0)');
  drawPill(ctx, 68, -142, 32, 32, 3, '#fef0a8', 'rgba(38,18,8,0.65)', 1.8);
  ctx.fillStyle = '#62140d'; ctx.strokeStyle = '#faecc9'; ctx.lineWidth = 2.8;
  ctx.fillRect(48, -78, 72, 78); ctx.strokeRect(48, -78, 72, 78);
  ctx.beginPath(); ctx.moveTo(48, -78); ctx.lineTo(120, 0); ctx.moveTo(120, -78); ctx.lineTo(48, 0); ctx.stroke();
  ctx.restore();
}

function drawPaintedAutumnTree(ctx, x, baseY, scale, cols, seed) {
  ctx.save(); ctx.translate(x, baseY); ctx.scale(scale, scale);
  const sw = Math.sin(seed * 1.2) * 2.5;
  ctx.fillStyle = linGrad(ctx, -14, 0, 16, 0, [[0, '#3e1e0e'], [0.65, '#64341a'], [1, '#8a4e26']]);
  ctx.beginPath(); ctx.moveTo(-16, 0); ctx.quadraticCurveTo(-8, -50, -9, -100); ctx.lineTo(-32, -132); ctx.lineTo(-22, -136); ctx.lineTo(-3, -108); ctx.lineTo(5, -108); ctx.lineTo(24, -134); ctx.lineTo(34, -126); ctx.lineTo(10, -98); ctx.quadraticCurveTo(9, -50, 17, 0); ctx.closePath(); ctx.fill();

  const layers = [
    [[-42, -128, 30, 18], [40, -126, 32, 18], [-18, -150, 38, 24], [20, -152, 38, 24], [0, -172, 36, 22], [-32, -148, 24, 16], [34, -146, 26, 16]],
    [[-34, -138, 24, 14], [32, -138, 26, 15], [-8, -160, 32, 20], [18, -166, 28, 18], [-22, -164, 22, 14], [2, -184, 24, 14]],
    [[10, -174, 24, 14], [-12, -156, 20, 12], [32, -146, 18, 11], [22, -182, 18, 11], [-26, -144, 16, 10]],
    [[18, -184, 14, 8], [34, -156, 12, 7], [2, -170, 12, 7], [26, -170, 10, 6]],
  ];
  layers.forEach((pts, li) => pts.forEach(([ox, oy, rx, ry], i) => drawOval(ctx, ox + sw * (0.6 + (i % 3) * 0.2), oy, rx, ry, cols[li], null, ((i * 7 + ox) % 9 - 4) * 0.12)));
  ctx.restore();
}

export function drawHarvestBarnBackdrop(ctx, cameraX, time) {
  const tex = getSurfaceTextures(ctx);
  ctx.save(); ctx.translate(-(cameraX * 0.42) % 128, 0); ctx.fillStyle = tex.timber; ctx.fillRect(-128, 0, GAME_WIDTH + 256, GROUND_Y); ctx.restore();
  ctx.fillStyle = linGrad(ctx, 0, 0, 0, GROUND_Y, [[0, 'rgba(26,11,5,0.74)'], [0.5, 'rgba(60,28,10,0.22)'], [1, 'rgba(22,10,4,0.48)']]);
  ctx.fillRect(0, 0, GAME_WIDTH, GROUND_Y);

  for (let i = 0; i < 4; i++) {
    const wx = ((i * 380 + 160 - cameraX * 0.34) % (GAME_WIDTH + 360) + GAME_WIDTH + 360) % (GAME_WIDTH + 360) - 180;
    ctx.fillStyle = linGrad(ctx, wx, 140, wx + 220, GROUND_Y, [[0, 'rgba(255,236,148,0.28)'], [1, 'rgba(255,236,148,0)']]);
    ctx.beginPath(); ctx.moveTo(wx, 218); ctx.lineTo(wx + 88, 218); ctx.lineTo(wx + 270, GROUND_Y); ctx.lineTo(wx + 70, GROUND_Y); ctx.closePath(); ctx.fill();
    drawPill(ctx, wx, 118, 88, 100, 3, '#fef0a8', '#381a0c', 3.6);
    ctx.beginPath(); ctx.moveTo(wx + 44, 118); ctx.lineTo(wx + 44, 218); ctx.moveTo(wx, 168); ctx.lineTo(wx + 88, 168); ctx.stroke();
  }

  ctx.fillStyle = '#36180a'; ctx.fillRect(0, 70, GAME_WIDTH, 28);
  const pShift = -(cameraX * 0.58) % 320;
  for (let x = pShift - 320; x < GAME_WIDTH + 320; x += 320) {
    ctx.fillStyle = '#44200e'; ctx.fillRect(x, 70, 34, GROUND_Y - 70);
    ctx.strokeStyle = '#38190b'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(x + 34, 140); ctx.lineTo(x + 88, 96); ctx.moveTo(x, 140); ctx.lineTo(x - 54, 96); ctx.stroke();
    const lx = x + 160; const sw = Math.sin(time * 2.1 + x * 0.01) * 4;
    drawWarmGlow(ctx, lx + sw, 162, 115, 'rgba(255,210,88,0.68)', 'rgba(255,160,40,0)', true);
    ctx.strokeStyle = '#24140c'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(lx, 98); ctx.lineTo(lx + sw, 146); ctx.stroke();
    drawPill(ctx, lx + sw - 10, 146, 20, 28, 4, '#facc15', '#24140c', 2.2);
  }
}

export function drawVictoryBackdrop(ctx, clock, leaves, drawTurkeyFn, drawDefeatedFarmerFn) {
  ctx.fillStyle = linGrad(ctx, 0, 0, 0, GAME_HEIGHT, [[0, '#16102b'], [0.24, '#4c1b36'], [0.52, '#ba4922'], [0.78, '#f3b154'], [1, '#345214']]);
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  for (let i = 0; i < 48; i++) drawOval(ctx, (i * 173 + 45) % GAME_WIDTH, (i * 67 + 20) % 240, Math.max(0.7, 1.3 + Math.sin(clock * 3 + i)), Math.max(0.7, 1.3 + Math.sin(clock * 3 + i)), i % 3 ? '#fffbeb' : '#fef08a');
  drawOval(ctx, 240, 210, 190, 22, 'rgba(255,214,158,0.18)', null, -0.06);
  drawOval(ctx, 1060, 190, 170, 20, 'rgba(255,214,158,0.18)', null, 0.05);

  drawWarmGlow(ctx, 1108, 468, 260, 'rgba(255,248,196,0.94)', 'rgba(246,180,60,0)');
  drawOval(ctx, 1108, 468, 66, 66, '#fff9d6');

  ctx.fillStyle = '#3a1514';
  ctx.beginPath(); ctx.moveTo(0, GAME_HEIGHT);
  for (let x = 0; x <= GAME_WIDTH; x += 28) ctx.lineTo(x, 488 + Math.sin(x * 0.011) * 28 - ((x % 56 === 0) ? 18 : 6));
  ctx.lineTo(GAME_WIDTH, GAME_HEIGHT); ctx.closePath(); ctx.fill();

  ctx.fillStyle = '#471b16';
  ctx.beginPath(); ctx.moveTo(0, GAME_HEIGHT); ctx.quadraticCurveTo(280, 446, 660, 520); ctx.quadraticCurveTo(1010, 580, GAME_WIDTH, 470); ctx.lineTo(GAME_WIDTH, GAME_HEIGHT); ctx.closePath(); ctx.fill();

  ctx.save(); ctx.translate(18, 488); ctx.scale(0.42, 0.42); drawStorybookBarn(ctx, 0, 0); ctx.restore();
  drawPaintedAutumnTree(ctx, 290, 558, 0.65, ['#481412', '#821d16', '#bf4816', '#e6942a'], clock);
  drawPaintedAutumnTree(ctx, 995, 595, 0.72, ['#481412', '#821d16', '#bf4816', '#e6942a'], clock + 2);
  drawPaintedAutumnTree(ctx, 1218, 578, 0.84, ['#481412', '#8c2814', '#cf641a', '#f2b846'], clock + 4);

  // Soft twinkling golden fireflies drifting over the twilight meadow
  for (let f = 0; f < 14; f++) {
    const fx = (f * 97 + 40) % GAME_WIDTH;
    const fy = 520 + (f % 4) * 44 + Math.sin(clock * 2.4 + f) * 10;
    if (fx > 325 && fx < 955 && fy < 720) continue;
    drawWarmGlow(ctx, fx, fy, 14, 'rgba(254,240,138,0.68)', 'rgba(254,240,138,0)', true);
  }

  ctx.fillStyle = linGrad(ctx, 0, 555, 0, GAME_HEIGHT, [[0, '#5a7e1c'], [1, '#29420c']]);
  ctx.beginPath(); ctx.moveTo(0, GAME_HEIGHT); ctx.quadraticCurveTo(360, 558, 780, 622); ctx.quadraticCurveTo(1080, 662, GAME_WIDTH, 586); ctx.lineTo(GAME_WIDTH, GAME_HEIGHT); ctx.closePath(); ctx.fill();

  ctx.save(); ctx.translate(54, 654);
  drawWarmGlow(ctx, 212, -184, 86, 'rgba(255,220,104,0.72)', 'rgba(255,180,50,0)', true);
  ctx.fillStyle = '#562a11'; ctx.strokeStyle = '#24140c'; ctx.lineWidth = 2.6;
  ctx.fillRect(0, -214, 22, 214); ctx.strokeRect(0, -214, 22, 214);
  ctx.fillRect(200, -214, 22, 214); ctx.strokeRect(200, -214, 22, 214);
  drawPill(ctx, 203, -194, 16, 22, 4, '#fde047', '#24140c', 2);
  drawPill(ctx, -20, -252, 262, 42, 10, linGrad(ctx, 0, -252, 0, -208, [[0, '#7c3a14'], [1, '#441d09']]), '#24140c', 2.8);
  drawText(ctx, 'JED\'S TURKEY FARM', 111, -225, fontSpec(16, true), '#fde68a', 'center');
  ctx.restore();

  drawDefeatedFarmerFn(ctx, 166, 672, clock);
  const vt = { x: 1106, y: 332 + Math.sin(clock * 4) * 14, vx: 220, facing: 1, onGround: false, fluttering: true, dashTimer: 0.1, invulnTimer: 0, squashX: 1.08, squashY: 0.94, runCycle: clock * 6, wingPhase: clock * 14, blinking: false, gobbleTimer: 0.3 };
  ctx.save(); ctx.translate(vt.x, vt.y); ctx.scale(1.25, 1.25); ctx.translate(-vt.x, -vt.y); drawTurkeyFn(ctx, vt, false, clock); ctx.restore();

  for (let i = 0; i < 18; i++) {
    const l = leaves[i];
    if (l.x > 305 && l.x < 975 && l.y > 55 && l.y < 720) continue;
    drawOval(ctx, l.x, l.y, l.size, l.size * 0.5, l.color, null, l.rot);
  }
}
