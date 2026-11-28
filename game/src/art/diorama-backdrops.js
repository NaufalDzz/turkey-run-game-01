/**
 * 2.5D illustrated storybook backdrops across all 6 stages, angled floors, exit portals & Freedom Meadow.
 */

import { circ, ell, lgrad, rr, SANS, SERIF, txt } from './canvas-helpers.js';
import { GAME_HEIGHT, GAME_WIDTH, GROUND_Y } from '../sim/constants.js';
import { getSurfacePattern } from './surface-textures.js';

function drawMapleTree(ctx, x, baseY, sc, seed) {
  ctx.save(); ctx.translate(x, baseY); ctx.scale(sc, sc);
  ctx.fillStyle = lgrad(ctx, -15, 0, 15, 0, [[0, '#3a1f12'], [0.55, '#59321d'], [1, '#2b150b']]);
  ctx.beginPath(); ctx.moveTo(-15, 0); ctx.quadraticCurveTo(-9, -68, -7, -135); ctx.lineTo(8, -135); ctx.quadraticCurveTo(10, -68, 17, 0); ctx.closePath(); ctx.fill();
  for (const [cx, cy, rx, ry, c] of [
    [-38, -124, 38, 28, '#7c2313'], [34, -122, 36, 26, '#8b2b14'], [0, -154, 46, 34, '#a63814'],
    [-24, -142, 34, 24, '#c44d15'], [24, -140, 32, 23, '#d96b16'], [-8 + (seed % 9), -162, 28, 18, '#eb9422'], [16, -152, 20, 13, '#f6c344'],
  ]) ell(ctx, cx, cy, rx, ry, (seed % 5 - 2) * 0.08, c);
  ctx.restore();
}

function drawOutdoorFarm(ctx, camX, clock, isPatch) {
  ctx.fillStyle = lgrad(ctx, 0, 0, 0, 560, [[0, isPatch ? '#5a1e16' : '#361c24'], [0.45, isPatch ? '#b84a1c' : '#8c3b22'], [0.8, isPatch ? '#e88d31' : '#d97a2b'], [1, '#f6c66a']]);
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  const sx = 950 - camX * 0.04, sy = 175;
  const g = ctx.createRadialGradient(sx, sy, 18, sx, sy, 260);
  g.addColorStop(0, 'rgba(255,248,214,0.92)'); g.addColorStop(0.25, 'rgba(253,198,96,0.42)'); g.addColorStop(1, 'rgba(253,164,60,0)');
  circ(ctx, sx, sy, 260, g);
  ctx.fillStyle = 'rgba(255,232,164,0.08)';
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(sx + i * 28, sy); ctx.lineTo(sx + i * 110 - 160, 620); ctx.lineTo(sx + i * 110 - 90, 620); ctx.closePath(); ctx.fill(); }

  for (const [par, by, col, amp] of [[0.14, 408, '#5e2718', 32], [0.28, 456, '#7a3519', 22]]) {
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, by + 40);
    for (let x = 0; x <= GAME_WIDTH + 60; x += 60) ctx.lineTo(x, by + Math.sin((x + camX * par) * 0.0042) * amp);
    ctx.lineTo(GAME_WIDTH, GAME_HEIGHT); ctx.lineTo(0, GAME_HEIGHT); ctx.closePath(); ctx.fill();
  }

  for (let bx = -(camX * 0.36) % 680 - 140; bx < GAME_WIDTH + 300; bx += 680) {
    ctx.fillStyle = '#a89681'; ctx.fillRect(bx + 156, 336, 44, 178);
    ctx.fillStyle = '#6c5a4b'; ctx.beginPath(); ctx.arc(bx + 178, 336, 22, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#8b2419';
    ctx.beginPath(); ctx.moveTo(bx, 514); ctx.lineTo(bx, 398); ctx.lineTo(bx + 32, 344); ctx.lineTo(bx + 82, 318); ctx.lineTo(bx + 132, 344); ctx.lineTo(bx + 164, 398); ctx.lineTo(bx + 164, 514); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#efe2c6'; ctx.lineWidth = 3; ctx.strokeRect(bx + 48, 434, 68, 76);
    ctx.beginPath(); ctx.moveTo(bx + 48, 434); ctx.lineTo(bx + 116, 510); ctx.moveTo(bx + 116, 434); ctx.lineTo(bx + 48, 510); ctx.stroke();
    ctx.fillStyle = '#fbbf24'; ctx.fillRect(bx + 68, 360, 28, 30); ctx.strokeRect(bx + 68, 360, 28, 30);
  }
  const tOff = -(camX * 0.5) % 270;
  for (let i = -1; i < 7; i++) drawMapleTree(ctx, tOff + i * 270 + 85, 548, 0.88 + (Math.abs(i) % 3) * 0.14, i * 17 + 3);
  ctx.fillStyle = '#53301b'; ctx.fillRect(0, 534, GAME_WIDTH, 11); ctx.fillRect(0, 566, GAME_WIDTH, 11);
  for (let fx = -(camX * 0.72) % 120 - 60; fx < GAME_WIDTH + 80; fx += 120) { ctx.fillStyle = '#432514'; ctx.fillRect(fx, 516, 15, 86); }
  ctx.fillStyle = '#3b4b1e'; ctx.fillRect(0, 590, GAME_WIDTH, 16);
  const bz = Math.sin(clock * 2.2) * 3; ctx.strokeStyle = '#5f7328'; ctx.lineWidth = 2;
  for (let gx = -(camX * 0.85) % 28; gx < GAME_WIDTH; gx += 28) { ctx.beginPath(); ctx.moveTo(gx, 598); ctx.lineTo(gx + bz, 584); ctx.stroke(); }
}

function drawCiderBarn(ctx, camX, clock) {
  ctx.fillStyle = getSurfacePattern(ctx, 'timber'); ctx.fillRect(0, 0, GAME_WIDTH, 600);
  ctx.fillStyle = lgrad(ctx, 0, 0, 0, 600, [[0, 'rgba(22,10,4,0.62)'], [0.55, 'rgba(34,16,7,0.18)'], [1, 'rgba(22,10,4,0.4)']]);
  ctx.fillRect(0, 0, GAME_WIDTH, 600);
  for (let bx = -(camX * 0.35) % 440; bx < GAME_WIDTH + 300; bx += 440) {
    ctx.fillStyle = '#f59e0b'; ctx.fillRect(bx + 120, 120, 86, 110);
    ctx.strokeStyle = '#2d160b'; ctx.lineWidth = 6; ctx.strokeRect(bx + 120, 120, 86, 110);
    ctx.fillStyle = lgrad(ctx, bx + 140, 130, bx - 40, 600, [[0, 'rgba(253,216,120,0.28)'], [1, 'rgba(253,186,84,0)']]);
    ctx.beginPath(); ctx.moveTo(bx + 120, 125); ctx.lineTo(bx + 206, 125); ctx.lineTo(bx + 36, 610); ctx.lineTo(bx - 75, 610); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3b1e0f'; ctx.fillRect(bx - 16, 60, 34, 540);
    const sw = Math.sin(clock * 1.6 + bx * 0.01) * 5;
    ctx.strokeStyle = '#1f120b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bx + 290, 64); ctx.lineTo(bx + 290 + sw, 180); ctx.stroke();
    const lg = ctx.createRadialGradient(bx + 290 + sw, 194, 4, bx + 290 + sw, 194, 88);
    lg.addColorStop(0, 'rgba(255,238,172,0.88)'); lg.addColorStop(0.4, 'rgba(245,158,11,0.28)'); lg.addColorStop(1, 'rgba(245,158,11,0)');
    circ(ctx, bx + 290 + sw, 194, 88, lg); ctx.fillStyle = '#fef08a'; ctx.fillRect(bx + 282 + sw, 180, 16, 22);
  }
}

function drawSmokeCellar(ctx, camX, clock) {
  ctx.fillStyle = getSurfacePattern(ctx, 'cellar'); ctx.fillRect(0, 0, GAME_WIDTH, 600);
  for (let ax = -(camX * 0.4) % 360 - 120; ax < GAME_WIDTH + 240; ax += 360) {
    ctx.fillStyle = 'rgba(12,8,6,0.52)'; ctx.beginPath(); ctx.arc(ax + 160, 260, 115, Math.PI, 0); ctx.lineTo(ax + 275, 595); ctx.lineTo(ax + 45, 595); ctx.closePath(); ctx.fill();
    const fl = 0.85 + Math.sin(clock * 11 + ax) * 0.12;
    const sg = ctx.createRadialGradient(ax + 160, 265, 6, ax + 160, 265, 130 * fl);
    sg.addColorStop(0, 'rgba(255,222,130,0.65)'); sg.addColorStop(0.4, 'rgba(234,88,12,0.24)'); sg.addColorStop(1, 'rgba(234,88,12,0)');
    circ(ctx, ax + 160, 265, 130 * fl, sg);
    for (let h = 0; h < 2; h++) {
      const hx = ax + 115 + h * 90; ctx.strokeStyle = '#29170d'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(hx, 155); ctx.lineTo(hx, 205); ctx.stroke();
      ell(ctx, hx, 226, 15, 24, 0, h === 0 ? '#7c2d12' : '#4d6b2a');
    }
  }
}

function drawKitchenBackdrop(ctx, camX, clock, isGrand) {
  ctx.fillStyle = getSurfacePattern(ctx, 'plaster'); ctx.fillRect(0, 56, GAME_WIDTH, 324);
  ctx.fillStyle = getSurfacePattern(ctx, 'brick'); ctx.fillRect(0, 380, GAME_WIDTH, 220);
  ctx.fillStyle = '#331a0d'; ctx.fillRect(0, 58, GAME_WIDTH, 28); ctx.fillRect(0, 372, GAME_WIDTH, 16);
  ctx.fillStyle = 'rgba(246,196,110,0.22)'; ctx.fillRect(0, 373, GAME_WIDTH, 3);

  for (let wx = -(camX * 0.45) % 520 - 120; wx < GAME_WIDTH + 300; wx += 520) {
    const x = wx + 220, y = 114, w = 148, h = 192;
    ctx.fillStyle = lgrad(ctx, 0, y, 0, y + h, [[0, isGrand ? '#4c1d2e' : '#63291b'], [0.55, '#d96b27'], [1, '#fbd37a']]);
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#5c2214'; ctx.beginPath(); ctx.arc(x + 42, y + h, 52, Math.PI, 0); ctx.arc(x + 114, y + h, 58, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#7f1d1d';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 34, y); ctx.quadraticCurveTo(x + 26, y + 100, x + 8, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + w, y); ctx.lineTo(x + w - 34, y); ctx.quadraticCurveTo(x + w - 26, y + 100, x + w - 8, y + h); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#381d10'; ctx.lineWidth = 5; ctx.strokeRect(x, y, w, h);
    ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + 74, y); ctx.lineTo(x + 74, y + h); ctx.moveTo(x, y + 104); ctx.lineTo(x + w, y + 104); ctx.stroke();
    ctx.fillStyle = '#4a2714'; ctx.fillRect(x - 8, y + h, w + 16, 12);
    ctx.fillStyle = '#d97706'; ctx.beginPath(); ctx.ellipse(x + 74, y + h - 2, 24, 9, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#e2b578'; ctx.fillRect(x + 48, y + h - 4, 52, 5);

    const rk = wx + 22; ctx.strokeStyle = '#29170e'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(rk, 118); ctx.lineTo(rk + 150, 118); ctx.moveTo(rk + 18, 86); ctx.lineTo(rk + 18, 118); ctx.moveTo(rk + 132, 86); ctx.lineTo(rk + 132, 118); ctx.stroke();
    [34, 82, 128].forEach((px, i) => {
      ctx.beginPath(); ctx.moveTo(rk + px, 118); ctx.lineTo(rk + px, 146); ctx.stroke();
      const cg = ctx.createRadialGradient(rk + px - 5, 162, 3, rk + px, 166, 20);
      cg.addColorStop(0, '#fcd34d'); cg.addColorStop(0.55, '#c2591a'); cg.addColorStop(1, '#5a220b');
      circ(ctx, rk + px, 166, i === 1 ? 18 : 15, cg, '#2b1409', 2);
    });
    ctx.fillStyle = '#472512'; ctx.fillRect(rk + 4, 246, 142, 10);
    ['#b91c1c', '#d97706', '#fef3c7', '#15803d'].forEach((c, j) => {
      ctx.fillStyle = c; ctx.fillRect(rk + 16 + j * 31, 214 + (j % 2) * 6, 20, 32 - (j % 2) * 6);
      ctx.fillStyle = '#3b1d0e'; ctx.fillRect(rk + 18 + j * 31, 210 + (j % 2) * 6, 16, 5);
    });

    const mx = wx + 394;
    if (mx > 248 && mx + 112 < 1036) {
      ctx.fillStyle = '#211c19'; ctx.fillRect(mx, 124, 112, 124);
      ctx.strokeStyle = '#57331c'; ctx.lineWidth = 6; ctx.strokeRect(mx, 124, 112, 124);
      txt(ctx, 'FEAST MENU', mx + 56, 146, 11, '#f5ebd4', 'center', SERIF, 'bold');
      txt(ctx, '1. ROAST TURKEY', mx + 56, 170, 10, '#d6c7a8', 'center', SANS, 'bold');
      ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(mx + 14, 167); ctx.lineTo(mx + 98, 167); ctx.stroke();
      txt(ctx, 'ESCAPED?!', mx + 56, 186, 10, '#fca5a5', 'center', SANS, 'bold');
      txt(ctx, '2. PUMPKIN PIE', mx + 56, 210, 10, '#d6c7a8', 'center', SANS, 'bold');
      txt(ctx, '3. CRANBERRIES', mx + 56, 228, 10, '#d6c7a8', 'center', SANS, 'bold');
    }
  }
  ctx.fillStyle = lgrad(ctx, 0, 440, 0, 610, [[0, 'rgba(255,140,40,0)'], [1, `rgba(255,130,36,${(0.12 + Math.sin(clock * 4) * 0.03).toFixed(2)})`]]);
  ctx.fillRect(0, 440, GAME_WIDTH, 170);
}

export function drawStageBackdrop(ctx, stageId, cameraX, clock) {
  if (stageId <= 1) drawOutdoorFarm(ctx, cameraX, clock, stageId === 1);
  else if (stageId === 2) drawCiderBarn(ctx, cameraX, clock);
  else if (stageId === 3) drawSmokeCellar(ctx, cameraX, clock);
  else drawKitchenBackdrop(ctx, cameraX, clock, stageId === 5);
}

export function drawPerspectiveFloor(ctx, stageId, _camX, lengthPx) {
  const top = 594, h = GAME_HEIGHT - top;
  if (stageId <= 1) {
    ctx.fillStyle = lgrad(ctx, 0, top, 0, top + 115, [[0, '#5a3a1e'], [0.25, '#462a14'], [1, '#26140a']]);
    ctx.fillRect(0, top, lengthPx, h);
  } else if (stageId === 2) {
    ctx.fillStyle = '#4a2915'; ctx.fillRect(0, top, lengthPx, h);
    for (let x = 0; x < lengthPx; x += 68) {
      ctx.fillStyle = (x / 68) % 2 === 0 ? 'rgba(255,214,150,0.08)' : 'rgba(18,8,4,0.15)';
      ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x + 68, top); ctx.lineTo(x + 52, top + 110); ctx.lineTo(x - 16, top + 110); ctx.closePath(); ctx.fill();
    }
  } else if (stageId === 3) {
    ctx.fillStyle = '#2f2723'; ctx.fillRect(0, top, lengthPx, h);
    ctx.strokeStyle = 'rgba(12,8,6,0.55)'; ctx.lineWidth = 2;
    for (let x = 0; x < lengthPx; x += 72) { ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x - 22, top + 110); ctx.stroke(); }
  } else {
    ctx.fillStyle = '#efe0c0'; ctx.fillRect(0, top, lengthPx, h);
    [[top, top + 34, -14, '#9c3621'], [top + 34, top + 72, -22, '#872c1a'], [top + 72, top + 114, -30, '#6e2112']].forEach(([y0, y1, sk, col], r) => {
      ctx.fillStyle = col;
      for (let c = -2; c < Math.ceil(lengthPx / 54) + 2; c++) {
        if ((c + r) % 2 !== 0) continue;
        const x0 = c * 54 + r * -10;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + 54, y0); ctx.lineTo(x0 + 54 + sk * 0.4, y1); ctx.lineTo(x0 + sk * 0.4, y1); ctx.closePath(); ctx.fill();
      }
    });
    ctx.fillStyle = lgrad(ctx, 0, top, 0, top + 110, [[0, 'rgba(30,12,5,0.28)'], [0.35, 'rgba(255,232,184,0.08)'], [1, 'rgba(18,8,4,0.45)']]);
    ctx.fillRect(0, top, lengthPx, 114);
  }
}

export function drawFreedomGoal(ctx, goalX, stageId, label, clock) {
  const x = goalX - 24, y = GROUND_Y - 196;
  const gl = ctx.createRadialGradient(x + 52, y + 98, 16, x + 52, y + 98, 195);
  gl.addColorStop(0, 'rgba(254,240,168,0.72)'); gl.addColorStop(0.5, 'rgba(245,158,11,0.24)'); gl.addColorStop(1, 'rgba(245,158,11,0)');
  circ(ctx, x + 52, y + 98, 195, gl);
  rr(ctx, x, y, 104, 196, [44, 44, 4, 4], lgrad(ctx, 0, y, 0, y + 196, [[0, '#fef08a'], [0.6, '#f59e0b'], [1, '#ea580c']]), '#3b1d0e', 7);
  const bob = Math.sin(clock * 4.5) * 4;
  rr(ctx, x - 22, y - 42 + bob, 148, 30, 8, stageId === 5 ? '#15803d' : '#b45309', '#fef0a8', 2);
  txt(ctx, `${label} →`, x + 52, y - 22 + bob, 12, '#fffbeb', 'center');
}

export function drawFreedomMeadowBackdrop(ctx, clock, leaves, drawTurkeyFn, drawFarmerFn, drawHoundFn, build) {
  ctx.fillStyle = lgrad(ctx, 0, 0, 0, GAME_HEIGHT, [[0, '#160d1f'], [0.38, '#3f1b32'], [0.66, '#b84a20'], [0.84, '#f5a638'], [1, '#3b5218']]);
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  for (let i = 0; i < 40; i++) circ(ctx, (i * 197) % GAME_WIDTH, ((i * 89) % 260) + 18, i % 3 === 0 ? 2 : 1.2, `rgba(255,248,220,${(0.35 + 0.55 * Math.abs(Math.sin(clock * 2 + i))).toFixed(2)})`);
  const mg = ctx.createRadialGradient(1110, 560, 26, 1110, 560, 200);
  mg.addColorStop(0, '#fffbeb'); mg.addColorStop(0.28, 'rgba(254,215,120,0.45)'); mg.addColorStop(1, 'rgba(254,215,120,0)');
  circ(ctx, 1110, 560, 200, mg);
  ctx.fillStyle = '#331618'; ctx.beginPath(); ctx.moveTo(0, 620); ctx.quadraticCurveTo(220, 520, 480, 595); ctx.quadraticCurveTo(790, 535, 1080, 575); ctx.quadraticCurveTo(1200, 540, GAME_WIDTH, 580); ctx.lineTo(GAME_WIDTH, GAME_HEIGHT); ctx.lineTo(0, GAME_HEIGHT); ctx.closePath(); ctx.fill();
  ctx.fillStyle = lgrad(ctx, 0, 620, 0, GAME_HEIGHT, [[0, '#3a5917'], [1, '#1e320b']]);
  ctx.beginPath(); ctx.moveTo(0, 680); ctx.quadraticCurveTo(420, 595, 860, 640); ctx.quadraticCurveTo(1110, 608, GAME_WIDTH, 625); ctx.lineTo(GAME_WIDTH, GAME_HEIGHT); ctx.lineTo(0, GAME_HEIGHT); ctx.closePath(); ctx.fill();

  drawMapleTree(ctx, 1165, 650, 0.92, 5); drawMapleTree(ctx, 1020, 646, 0.72, 11);
  ctx.fillStyle = '#472512'; ctx.fillRect(36, 470, 22, 215); ctx.fillRect(236, 470, 22, 215);
  rr(ctx, 22, 434, 250, 44, 8, '#5c3118', '#d99b38', 2.5);
  txt(ctx, "JED'S TURKEY FARM", 147, 462, 16, '#fef3c7', 'center', SERIF, 'bold');

  drawFarmerFn(ctx, { x: 112, y: 682, facing: 1, state: 'fume', strideCycle: clock * 3, alert: 1 }, clock);
  drawHoundFn(ctx, { x: 204, y: 686, facing: 1, strideCycle: clock * 5, active: true, alert: 0.9 }, clock);
  rr(ctx, 52, 514, 134, 30, 10, '#fffbeb', '#26140b', 2.5);
  txt(ctx, '"MY DINNER!!"', 119, 534, 13, '#b91c1c', 'center');

  drawTurkeyFn(ctx, { x: 1138, y: 308 + Math.sin(clock * 4.2) * 14, facing: 1, onGround: false, vy: -80, vx: 240, fluttering: true, dashTimer: 0, squashX: 1.06, squashY: 0.96, runCycle: clock * 14, wingPhase: clock * 18, build }, false, clock);
  for (const l of leaves) { ctx.save(); ctx.translate(l.x, l.y); ctx.rotate(l.rot); ell(ctx, 0, 0, l.size, l.size * 0.48, 0, l.color); ctx.restore(); }
}
