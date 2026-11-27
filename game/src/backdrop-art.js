/**
 * Painterly storybook backdrop artwork for all 3 Thanksgiving stages
 * (Golden Farmyard, Harvest Barn, Farmhouse Kitchen) plus the
 * twilight Freedom Meadow victory scene.
 */

import { GAME_HEIGHT, GAME_WIDTH, GROUND_Y, PALETTE } from './constants.js';

export function drawRoundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function drawFarmyardBackdrop(ctx, cameraX, time) {
  // Rich golden autumn harvest sky
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, '#b53f16');
  sky.addColorStop(0.32, '#e37e24');
  sky.addColorStop(0.72, '#f7c15c');
  sky.addColorStop(1, '#fff1c4');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, GAME_WIDTH, GROUND_Y);

  // Diagonal harvest sunbeams across sky
  const sunX = 1015 - cameraX * 0.04;
  const sunY = 166;
  ctx.save();
  for (let i = 0; i < 4; i++) {
    const beam = ctx.createLinearGradient(sunX, sunY, sunX - 420 + i * 150, GROUND_Y);
    beam.addColorStop(0, 'rgba(255, 250, 210, 0.24)');
    beam.addColorStop(1, 'rgba(255, 250, 210, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(sunX - 18, sunY);
    ctx.lineTo(sunX + 26, sunY);
    ctx.lineTo(sunX - 310 + i * 165, GROUND_Y);
    ctx.lineTo(sunX - 430 + i * 165, GROUND_Y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Warm harvest sun
  const sunGlow = ctx.createRadialGradient(sunX, sunY, 18, sunX, sunY, 215);
  sunGlow.addColorStop(0, 'rgba(255, 251, 218, 0.96)');
  sunGlow.addColorStop(0.4, 'rgba(253, 211, 102, 0.42)');
  sunGlow.addColorStop(1, 'rgba(253, 211, 102, 0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(sunX - 220, sunY - 220, 440, 440);
  ctx.beginPath();
  ctx.arc(sunX, sunY, 54, 0, Math.PI * 2);
  ctx.fillStyle = '#fff9d6';
  ctx.fill();

  // Soft gouache harvest clouds
  ctx.fillStyle = 'rgba(255, 245, 218, 0.62)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 340 - cameraX * 0.08) % (GAME_WIDTH + 300) + GAME_WIDTH + 300) % (GAME_WIDTH + 300) - 150;
    const cy = 118 + (i % 3) * 34;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 74, 22, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 38, cy - 11, 50, 19, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 38, cy - 6, 44, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Far harvest hills + subtle wheat rows
  ctx.fillStyle = '#b45318';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= GAME_WIDTH + 40; x += 40) {
    ctx.lineTo(x, 456 + Math.sin((x + cameraX * 0.14) * 0.0045) * 44);
  }
  ctx.lineTo(GAME_WIDTH, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#8b3b12';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= GAME_WIDTH + 40; x += 40) {
    ctx.lineTo(x, 518 + Math.cos((x + cameraX * 0.24) * 0.0062) * 28);
  }
  ctx.lineTo(GAME_WIDTH, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  // Iconic textured red farmhouse barn & silo
  const barnX = 260 - cameraX * 0.25;
  drawTexturedBarn(ctx, barnX, 524);
  drawTexturedBarn(ctx, barnX + 940, 530);

  // Layered painterly autumn maple trees (organic clusters, NOT 3 flat circles!)
  const palettes = [
    ['#991b1b', '#dc2626', '#f59e0b'],
    ['#9a3412', '#ea580c', '#fbbf24'],
    ['#b45309', '#d97706', '#fde047'],
    ['#7f1d1d', '#b91c1c', '#f97316'],
  ];
  for (let i = 0; i < 8; i++) {
    const tx = ((i * 235 + 70 - cameraX * 0.4) % (GAME_WIDTH + 280) + GAME_WIDTH + 280) % (GAME_WIDTH + 280) - 140;
    const ty = 546 + (i % 2) * 14;
    const scale = 0.92 + (i % 3) * 0.18;
    drawPainterlyMapleTree(ctx, tx, ty, scale, palettes[i % palettes.length], time + i);
  }

  // Split-rail wooden farm fence
  const fenceShift = -(cameraX * 0.72) % 130;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.6;
  for (let x = fenceShift - 130; x < GAME_WIDTH + 150; x += 130) {
    ctx.fillStyle = '#854a21';
    ctx.fillRect(x, GROUND_Y - 84, 132, 11);
    ctx.strokeRect(x, GROUND_Y - 84, 132, 11);
    ctx.fillRect(x, GROUND_Y - 46, 132, 11);
    ctx.strokeRect(x, GROUND_Y - 46, 132, 11);
    ctx.fillStyle = '#653515';
    ctx.fillRect(x - 9, GROUND_Y - 102, 18, 104);
    ctx.strokeRect(x - 9, GROUND_Y - 102, 18, 104);
  }
}

function drawTexturedBarn(ctx, x, baseY) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.8;

  // Stone & timber grain silo
  ctx.fillStyle = '#e2cfa8';
  ctx.fillRect(156, -182, 52, 182);
  ctx.strokeRect(156, -182, 52, 182);
  ctx.strokeStyle = 'rgba(120, 80, 40, 0.45)';
  ctx.lineWidth = 2;
  for (let sy = -152; sy < 0; sy += 24) {
    ctx.beginPath();
    ctx.moveTo(156, sy);
    ctx.lineTo(208, sy);
    ctx.stroke();
  }
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.8;
  ctx.fillStyle = '#94a3b8';
  ctx.beginPath();
  ctx.arc(182, -182, 26, Math.PI, 0);
  ctx.fill();
  ctx.stroke();

  // Barn silhouette
  ctx.fillStyle = '#a3261b';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -118);
  ctx.lineTo(30, -166);
  ctx.lineTo(84, -188);
  ctx.lineTo(138, -166);
  ctx.lineTo(168, -118);
  ctx.lineTo(168, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Vertical wood board lines
  ctx.strokeStyle = 'rgba(55, 12, 8, 0.42)';
  ctx.lineWidth = 1.6;
  for (let bx = 18; bx < 168; bx += 18) {
    ctx.beginPath();
    ctx.moveTo(bx, -118);
    ctx.lineTo(bx, 0);
    ctx.stroke();
  }

  // Crisp cream roof eaves
  ctx.strokeStyle = '#fef3c7';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-6, -116);
  ctx.lineTo(29, -168);
  ctx.lineTo(84, -191);
  ctx.lineTo(139, -168);
  ctx.lineTo(174, -116);
  ctx.stroke();

  // X-braced double barn doors
  ctx.fillStyle = '#7c1a12';
  ctx.strokeStyle = '#fef3c7';
  ctx.lineWidth = 3.2;
  ctx.fillRect(48, -78, 72, 78);
  ctx.strokeRect(48, -78, 72, 78);
  ctx.beginPath();
  ctx.moveTo(48, -78);
  ctx.lineTo(120, 0);
  ctx.moveTo(120, -78);
  ctx.lineTo(48, 0);
  ctx.stroke();

  // Warm glowing hayloft window
  ctx.fillStyle = '#fde68a';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.4;
  ctx.fillRect(68, -142, 32, 32);
  ctx.strokeRect(68, -142, 32, 32);
  ctx.restore();
}

function drawPainterlyMapleTree(ctx, x, baseY, scale, [deepCol, midCol, lightCol], swaySeed) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(scale, scale);
  const sway = Math.sin(swaySeed * 1.3) * 2.5;

  // Tapered gnarled trunk + spreading branches
  ctx.fillStyle = '#5c3118';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.quadraticCurveTo(-8, -50, -9, -98);
  ctx.lineTo(-26, -124);
  ctx.lineTo(-16, -128);
  ctx.lineTo(-3, -106);
  ctx.lineTo(4, -106);
  ctx.lineTo(20, -126);
  ctx.lineTo(28, -120);
  ctx.lineTo(10, -96);
  ctx.quadraticCurveTo(9, -50, 15, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Layered painterly foliage clusters (shadow -> midtone -> sunlit rim)
  const clusters = [
    { ox: -34 + sway * 0.6, oy: -124, rx: 36, ry: 28, c: deepCol },
    { ox: 34 + sway * 0.6, oy: -122, rx: 38, ry: 29, c: deepCol },
    { ox: 0 + sway, oy: -158, rx: 46, ry: 34, c: deepCol },
    { ox: -22 + sway * 0.8, oy: -138, rx: 32, ry: 26, c: midCol },
    { ox: 24 + sway * 0.8, oy: -136, rx: 34, ry: 26, c: midCol },
    { ox: 4 + sway, oy: -168, rx: 36, ry: 26, c: midCol },
    { ox: 12 + sway, oy: -178, rx: 24, ry: 17, c: lightCol },
    { ox: -14 + sway * 0.8, oy: -152, rx: 19, ry: 14, c: lightCol },
  ];
  for (const cl of clusters) {
    ctx.beginPath();
    ctx.ellipse(cl.ox, cl.oy, cl.rx, cl.ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = cl.c;
    ctx.fill();
    ctx.strokeStyle = 'rgba(36, 20, 12, 0.65)';
    ctx.lineWidth = 2.2;
    ctx.stroke();
  }
  ctx.restore();
}

export function drawBarnBackdrop(ctx, cameraX) {
  const bg = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  bg.addColorStop(0, '#361a0d');
  bg.addColorStop(0.5, '#633118');
  bg.addColorStop(1, '#8c4b24');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, GAME_WIDTH, GROUND_Y);

  // Barn wall timber planks
  const plankShift = -(cameraX * 0.45) % 68;
  ctx.strokeStyle = 'rgba(30, 14, 7, 0.44)';
  ctx.lineWidth = 2;
  for (let x = plankShift - 68; x < GAME_WIDTH + 68; x += 68) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, GROUND_Y);
    ctx.stroke();
  }

  // Sunlit barn loft windows + golden shafts
  for (let i = 0; i < 4; i++) {
    const wx = ((i * 380 + 160 - cameraX * 0.35) % (GAME_WIDTH + 340) + GAME_WIDTH + 340) % (GAME_WIDTH + 340) - 170;
    ctx.fillStyle = '#fde68a';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3.2;
    ctx.fillRect(wx, 120, 84, 100);
    ctx.strokeRect(wx, 120, 84, 100);
    ctx.beginPath();
    ctx.moveTo(wx + 42, 120);
    ctx.lineTo(wx + 42, 220);
    ctx.moveTo(wx, 170);
    ctx.lineTo(wx + 84, 170);
    ctx.stroke();

    const ray = ctx.createLinearGradient(wx, 150, wx + 200, GROUND_Y);
    ray.addColorStop(0, 'rgba(254, 240, 138, 0.28)');
    ray.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = ray;
    ctx.beginPath();
    ctx.moveTo(wx, 220);
    ctx.lineTo(wx + 84, 220);
    ctx.lineTo(wx + 250, GROUND_Y);
    ctx.lineTo(wx + 65, GROUND_Y);
    ctx.closePath();
    ctx.fill();
  }

  // Heavy oak roof trusses & warm glowing lanterns
  ctx.fillStyle = '#47210f';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3.2;
  ctx.fillRect(0, 72, GAME_WIDTH, 28);
  ctx.strokeRect(0, 72, GAME_WIDTH, 28);

  const pillarShift = -(cameraX * 0.6) % 300;
  for (let x = pillarShift - 300; x < GAME_WIDTH + 300; x += 300) {
    ctx.fillStyle = '#532914';
    ctx.fillRect(x, 72, 34, GROUND_Y - 72);
    ctx.strokeRect(x, 72, 34, GROUND_Y - 72);
    const lx = x + 150;
    ctx.beginPath();
    ctx.moveTo(lx, 100);
    ctx.lineTo(lx, 146);
    ctx.stroke();
    const lg = ctx.createRadialGradient(lx, 160, 4, lx, 160, 76);
    lg.addColorStop(0, 'rgba(253, 224, 71, 0.72)');
    lg.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = lg;
    ctx.fillRect(lx - 76, 84, 152, 152);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(lx - 11, 146, 22, 28);
    ctx.strokeRect(lx - 11, 146, 22, 28);
  }
}

export function drawKitchenBackdrop(ctx, cameraX) {
  // Warm sunlit golden-ochre farmhouse plaster wall (textured & cozy, never empty beige!)
  const wall = ctx.createLinearGradient(0, 70, 0, GROUND_Y);
  wall.addColorStop(0, '#c88c4f');
  wall.addColorStop(0.28, '#e8c188');
  wall.addColorStop(0.62, '#f2d8ae');
  wall.addColorStop(1, '#d39b5e');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, GAME_WIDTH, GROUND_Y);

  // Subtle vertical rustic beadboard lines on upper plaster
  const seamShift = -(cameraX * 0.35) % 48;
  ctx.strokeStyle = 'rgba(130, 74, 30, 0.16)';
  ctx.lineWidth = 2;
  for (let x = seamShift - 48; x < GAME_WIDTH + 48; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 70);
    ctx.lineTo(x, 420);
    ctx.stroke();
  }

  // Repeating 520px architectural bays: Kitchen Window on left, Copper Pot & Herb Rack on right (ZERO overlap!)
  const bayW = 520;
  const bayStart = Math.floor((cameraX * 0.42) / bayW) * bayW - bayW;
  for (let bx = bayStart; bx < cameraX * 0.42 + GAME_WIDTH + bayW; bx += bayW) {
    const sx = bx - cameraX * 0.42;

    // Left half of bay: Sunlit Autumn Farmhouse Window
    const wx = sx + 50;
    const wy = 148;
    const ww = 164;
    const wh = 152;
    ctx.save();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3.5;
    ctx.fillStyle = '#78350f';
    drawRoundedRect(ctx, wx - 8, wy - 8, ww + 16, wh + 16, 10);
    ctx.fill();
    ctx.stroke();

    // Golden sunset & autumn trees visible outside window
    const wg = ctx.createLinearGradient(wx, wy, wx, wy + wh);
    wg.addColorStop(0, '#e37e24');
    wg.addColorStop(0.55, '#fbbf24');
    wg.addColorStop(1, '#fef3c7');
    ctx.fillStyle = wg;
    ctx.fillRect(wx, wy, ww, wh);
    ctx.fillStyle = '#b91c1c';
    ctx.beginPath();
    ctx.arc(wx + 42, wy + wh - 12, 36, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.arc(wx + 116, wy + wh - 8, 42, Math.PI, 0);
    ctx.fill();

    // Mullions & warm checkered farmhouse curtains
    ctx.strokeStyle = '#6b3619';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(wx + ww * 0.5, wy);
    ctx.lineTo(wx + ww * 0.5, wy + wh);
    ctx.moveTo(wx, wy + wh * 0.5);
    ctx.lineTo(wx + ww, wy + wh * 0.5);
    ctx.stroke();

    ctx.fillStyle = '#b91c1c';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.lineTo(wx + 42, wy);
    ctx.quadraticCurveTo(wx + 20, wy + 76, wx + 8, wy + wh);
    ctx.lineTo(wx, wy + wh);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(wx + ww, wy);
    ctx.lineTo(wx + ww - 42, wy);
    ctx.quadraticCurveTo(wx + ww - 20, wy + 76, wx + ww - 8, wy + wh);
    ctx.lineTo(wx + ww, wy + wh);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Warm sunlit window shaft
    const shaft = ctx.createLinearGradient(wx, wy + 40, wx + 180, GROUND_Y);
    shaft.addColorStop(0, 'rgba(255, 247, 198, 0.22)');
    shaft.addColorStop(1, 'rgba(255, 247, 198, 0)');
    ctx.fillStyle = shaft;
    ctx.beginPath();
    ctx.moveTo(wx, wy + wh);
    ctx.lineTo(wx + ww, wy + wh);
    ctx.lineTo(wx + ww + 120, GROUND_Y);
    ctx.lineTo(wx - 20, GROUND_Y);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Right half of bay: Wooden Pantry Shelf + Hanging Copper Pots & Dried Herbs (completely clear of window!)
    const rx = sx + 266;
    ctx.save();
    // Wooden spice shelf with stoneware jars
    ctx.fillStyle = '#6b3619';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.8;
    drawRoundedRect(ctx, rx, 266, 204, 14, 4);
    ctx.fill();
    ctx.stroke();
    // Jars & pumpkin spice tin on shelf
    const jars = [
      { ox: 20, w: 26, h: 36, c: '#d97706' },
      { ox: 56, w: 30, h: 42, c: '#b91c1c' },
      { ox: 98, w: 24, h: 32, c: '#fef3c7' },
      { ox: 134, w: 34, h: 38, c: '#15803d' },
    ];
    for (const j of jars) {
      ctx.fillStyle = j.c;
      drawRoundedRect(ctx, rx + j.ox, 266 - j.h, j.w, j.h, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#78350f';
      ctx.fillRect(rx + j.ox + 3, 266 - j.h - 6, j.w - 6, 7);
      ctx.strokeRect(rx + j.ox + 3, 266 - j.h - 6, j.w - 6, 7);
    }

    // Iron overhead pot & herb rack
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(rx + 8, 134);
    ctx.lineTo(rx + 196, 134);
    ctx.moveTo(rx + 28, 102);
    ctx.lineTo(rx + 28, 134);
    ctx.moveTo(rx + 176, 102);
    ctx.lineTo(rx + 176, 134);
    ctx.stroke();

    drawHangingCopperPot(ctx, rx + 54, 134, 24);
    drawHangingCopperPot(ctx, rx + 114, 134, 30);
    drawHerbBundle(ctx, rx + 168, 134);
    ctx.restore();
  }

  // Rustic overhead ceiling timber beams + diagonal braces
  ctx.fillStyle = '#4c2612';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3.2;
  ctx.fillRect(0, 72, GAME_WIDTH, 30);
  ctx.strokeRect(0, 72, GAME_WIDTH, 30);

  // Warm brick backsplash along lower kitchen wall
  const brickTop = 414;
  ctx.fillStyle = '#92351e';
  ctx.fillRect(0, brickTop, GAME_WIDTH, GROUND_Y - brickTop);
  ctx.strokeStyle = '#d4af82';
  ctx.lineWidth = 2;
  const brickShift = -(cameraX * 0.55) % 60;
  for (let row = 0; row < 9; row++) {
    const y = brickTop + row * 28;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(GAME_WIDTH, y);
    ctx.stroke();
    const offset = (row % 2) * 30;
    for (let x = brickShift + offset - 60; x < GAME_WIDTH + 60; x += 60) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 28);
      ctx.stroke();
    }
  }

  // Carved oak dado molding rail above brick
  ctx.fillStyle = '#5c2c14';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.fillRect(0, brickTop - 14, GAME_WIDTH, 16);
  ctx.strokeRect(0, brickTop - 14, GAME_WIDTH, 16);
}

function drawHangingCopperPot(ctx, x, y, radius) {
  ctx.save();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y + 22);
  ctx.stroke();

  const grad = ctx.createRadialGradient(x - radius * 0.32, y + 22 + radius * 0.65, 3, x, y + 22 + radius, radius);
  grad.addColorStop(0, '#fff7ed');
  grad.addColorStop(0.35, '#fb923c');
  grad.addColorStop(0.75, '#b45309');
  grad.addColorStop(1, '#6b2410');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y + 24 + radius, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Crisp specular crescent
  ctx.strokeStyle = 'rgba(255, 251, 235, 0.72)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(x, y + 24 + radius, radius * 0.65, Math.PI * 1.08, Math.PI * 1.48);
  ctx.stroke();
  ctx.restore();
}

function drawHerbBundle(ctx, x, y) {
  ctx.save();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y + 20);
  ctx.stroke();
  // Sage & rosemary sprigs
  ctx.fillStyle = '#3f6212';
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.ellipse(x + i * 7, y + 40, 7, 19, i * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  // Cream garlic bulbs
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.arc(x - 5, y + 26, 6, 0, Math.PI * 2);
  ctx.arc(x + 5, y + 27, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawFloorSurface(ctx, stageIdx, cameraX, lengthPx) {
  const startX = Math.max(0, Math.floor(cameraX / 64) * 64 - 64);
  const endX = Math.min(lengthPx + 240, cameraX + GAME_WIDTH + 160);

  if (stageIdx === 0) {
    ctx.fillStyle = '#6b3818';
    ctx.fillRect(startX, GROUND_Y, endX - startX, GAME_HEIGHT - GROUND_Y);
    ctx.fillStyle = '#9a5825';
    ctx.fillRect(startX, GROUND_Y, endX - startX, 28);
    ctx.fillStyle = '#5c7c1d';
    ctx.fillRect(startX, GROUND_Y - 7, endX - startX, 14);
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(startX, GROUND_Y - 7);
    ctx.lineTo(endX, GROUND_Y - 7);
    ctx.stroke();

    ctx.fillStyle = '#522911';
    for (let x = startX; x < endX; x += 78) {
      ctx.beginPath();
      ctx.ellipse(x + 26, GROUND_Y + 46, 13, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stageIdx === 1) {
    ctx.fillStyle = '#582c15';
    ctx.fillRect(startX, GROUND_Y, endX - startX, GAME_HEIGHT - GROUND_Y);
    ctx.fillStyle = '#7c4321';
    ctx.fillRect(startX, GROUND_Y, endX - startX, 28);
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(startX, GROUND_Y);
    ctx.lineTo(endX, GROUND_Y);
    ctx.stroke();
    for (let x = startX; x < endX; x += 96) {
      ctx.strokeRect(x, GROUND_Y, 96, 28);
      ctx.strokeRect(x + 48, GROUND_Y + 28, 96, 38);
    }
  } else {
    // Classic warm cream & terracotta checkered farmhouse kitchen tile floor
    const tileW = 68;
    const tileH = 36;
    for (let row = 0; row < 4; row++) {
      for (let x = startX; x < endX; x += tileW) {
        const isCream = (Math.floor(x / tileW) + row) % 2 === 0;
        ctx.fillStyle = isCream ? '#f8e6c6' : '#b85026';
        ctx.fillRect(x, GROUND_Y + row * tileH, tileW, tileH);
        ctx.strokeStyle = 'rgba(36, 20, 12, 0.35)';
        ctx.lineWidth = 1.6;
        ctx.strokeRect(x, GROUND_Y + row * tileH, tileW, tileH);
      }
    }
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(startX, GROUND_Y);
    ctx.lineTo(endX, GROUND_Y);
    ctx.stroke();
  }
}

export function drawFreedomGoal(ctx, goalX, stageIdx, label) {
  ctx.save();
  ctx.translate(goalX, GROUND_Y);

  // Radiant sunlit escape glow inviting Barnaby forward
  const beam = ctx.createRadialGradient(48, -135, 16, 48, -135, 210);
  beam.addColorStop(0, 'rgba(255, 251, 212, 0.96)');
  beam.addColorStop(0.45, 'rgba(251, 191, 36, 0.42)');
  beam.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = beam;
  ctx.fillRect(-165, -340, 420, 350);

  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 4;
  ctx.fillStyle = '#6b3416';
  drawRoundedRect(ctx, -12, -236, 122, 236, 14);
  ctx.fill();
  ctx.stroke();

  const openGrad = ctx.createLinearGradient(0, -220, 0, 0);
  openGrad.addColorStop(0, '#fef9c3');
  openGrad.addColorStop(0.55, '#fde047');
  openGrad.addColorStop(1, '#fb923c');
  ctx.fillStyle = openGrad;
  drawRoundedRect(ctx, 4, -220, 90, 212, 8);
  ctx.fill();
  ctx.stroke();

  // Autumn meadow silhouette visible through open escape portal
  ctx.fillStyle = '#4d7c0f';
  ctx.beginPath();
  ctx.arc(49, -12, 48, Math.PI, 0);
  ctx.fill();

  drawRoundedRect(ctx, -36, -278, 170, 32, 10);
  ctx.fillStyle = stageIdx === 2 ? '#15803d' : '#d97706';
  ctx.fill();
  ctx.strokeStyle = '#fef3c7';
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 14px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${label} →`, 49, -257);
  ctx.restore();
}

export function drawVictoryBackdrop(ctx, clock, leaves, drawTurkeyFn, drawDefeatedFarmerFn) {
  // Radiant harvest twilight sunset sky
  const sky = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
  sky.addColorStop(0, '#2a1542');
  sky.addColorStop(0.26, '#962836');
  sky.addColorStop(0.58, '#e87924');
  sky.addColorStop(0.84, '#fde088');
  sky.addColorStop(1, '#4d7c0f');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  // Harvest twilight stars
  ctx.fillStyle = '#fef9c3';
  for (let i = 0; i < 36; i++) {
    const sx = (i * 173 + 45) % GAME_WIDTH;
    const sy = (i * 67 + 22) % 240;
    const tw = 1.6 + Math.sin(clock * 3 + i) * 1.1;
    ctx.beginPath();
    ctx.arc(sx, sy, Math.max(0.8, tw), 0, Math.PI * 2);
    ctx.fill();
  }

  // Setting golden sun on the right horizon (completely clear of center modal!)
  const sunX = 1110;
  const sunY = 475;
  const sunGrad = ctx.createRadialGradient(sunX, sunY, 24, sunX, sunY, 230);
  sunGrad.addColorStop(0, 'rgba(255, 251, 214, 0.96)');
  sunGrad.addColorStop(0.45, 'rgba(251, 191, 36, 0.45)');
  sunGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = sunGrad;
  ctx.fillRect(sunX - 240, sunY - 240, 480, 480);
  ctx.beginPath();
  ctx.arc(sunX, sunY, 72, 0, Math.PI * 2);
  ctx.fillStyle = '#fff9d6';
  ctx.fill();

  // Rolling autumn meadow hills
  ctx.fillStyle = '#7c2d12';
  ctx.beginPath();
  ctx.moveTo(0, GAME_HEIGHT);
  ctx.quadraticCurveTo(320, 485, 680, 555);
  ctx.quadraticCurveTo(1020, 610, GAME_WIDTH, 520);
  ctx.lineTo(GAME_WIDTH, GAME_HEIGHT);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#4d7c0f';
  ctx.beginPath();
  ctx.moveTo(0, GAME_HEIGHT);
  ctx.quadraticCurveTo(360, 565, 780, 625);
  ctx.quadraticCurveTo(1080, 665, GAME_WIDTH, 595);
  ctx.lineTo(GAME_WIDTH, GAME_HEIGHT);
  ctx.closePath();
  ctx.fill();

  // Open wooden farm gate positioned cleanly on the LEFT side (x=46..288 — ZERO clip with card!)
  ctx.save();
  ctx.translate(64, 650);
  ctx.fillStyle = '#653515';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3.5;
  ctx.fillRect(0, -210, 22, 210);
  ctx.strokeRect(0, -210, 22, 210);
  ctx.fillRect(198, -210, 22, 210);
  ctx.strokeRect(198, -210, 22, 210);
  ctx.fillStyle = '#78350f';
  drawRoundedRect(ctx, -18, -246, 256, 40, 9);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fde68a';
  ctx.font = '900 16px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('JED\'S TURKEY FARM', 110, -220);
  ctx.restore();

  // Funny defeated Farmer Jed shaking his carving fork & pan ("MY DINNER!!") cleanly under the gate!
  drawDefeatedFarmerFn(ctx, 174, 668, clock);

  // Joyful Barnaby soaring victoriously on the RIGHT side (x=1105 — ZERO tail clip with card!)
  const victoryTurkey = {
    x: 1110,
    y: 356 + Math.sin(clock * 4) * 14,
    vx: 220,
    facing: 1,
    onGround: false,
    fluttering: true,
    dashTimer: 0.1,
    invulnTimer: 0,
    squashX: 1.08,
    squashY: 0.94,
    runCycle: clock * 6,
    wingPhase: clock * 14,
    blinking: false,
    gobbleTimer: 0.3,
  };
  ctx.save();
  ctx.translate(victoryTurkey.x, victoryTurkey.y);
  ctx.scale(1.35, 1.35);
  ctx.translate(-victoryTurkey.x, -victoryTurkey.y);
  drawTurkeyFn(ctx, victoryTurkey, false, clock);
  ctx.restore();

  // Confetti autumn leaves in the corners
  for (let i = 0; i < 16; i++) {
    const leaf = leaves[i];
    if (leaf.x > 330 && leaf.x < 950 && leaf.y > 60 && leaf.y < 710) continue;
    ctx.save();
    ctx.translate(leaf.x, leaf.y);
    ctx.rotate(leaf.rot);
    ctx.fillStyle = leaf.color;
    ctx.strokeStyle = 'rgba(36, 20, 12, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(0, 0, leaf.size, leaf.size * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}
