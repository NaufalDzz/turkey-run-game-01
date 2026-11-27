/**
 * Expressive storybook character art for Barnaby the Turkey,
 * Farmer Jed (with carving knife & fork, vision cones, and defeated pose),
 * and comic HUD dialogue portraits.
 */

import { GROUND_Y, PALETTE } from './constants.js';
import { FARMER_STATE } from './farmer-ai.js';
import { drawRoundedRect } from './backdrop-art.js';

export function drawTurkeyCharacter(ctx, turkey, peeking, time) {
  ctx.save();
  if (turkey.invulnTimer > 0 && Math.floor(time * 18) % 2 === 0) {
    ctx.globalAlpha = 0.58;
  }

  const bob = turkey.onGround && Math.abs(turkey.vx) > 20 ? Math.abs(Math.sin(turkey.runCycle)) * -7 : 0;
  const drawY = peeking ? turkey.y - 42 : turkey.y + bob;
  ctx.translate(turkey.x, drawY);

  // Soft ground shadow
  if (!peeking) {
    const groundDist = Math.max(0, GROUND_Y - turkey.y);
    const shadowScale = Math.max(0.32, 1 - groundDist / 310);
    ctx.fillStyle = 'rgba(36, 20, 12, 0.34)';
    ctx.beginPath();
    ctx.ellipse(0, GROUND_Y - drawY + 5, 34 * shadowScale, 9 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Feather-dash kinetic speed arcs
  if (turkey.dashTimer > 0) {
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-turkey.facing * (44 + i * 18), -44 + i * 15);
      ctx.lineTo(-turkey.facing * (84 + i * 24), -44 + i * 15);
      ctx.stroke();
    }
  }

  // Scale up ~25% for unmistakable comic presence at thumbnail scale!
  ctx.scale(turkey.facing * turkey.squashX * 1.24, turkey.squashY * 1.24);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.8;

  // 1. Glorious scalloped autumn Tail Feather Fan (7 rich feathers!)
  const tailColors = ['#991b1b', '#d97706', '#b45309', '#f59e0b', '#991b1b', '#ea580c', '#ca8a04'];
  const fanBounce = Math.sin(turkey.wingPhase) * 0.09;
  ctx.save();
  ctx.translate(-17, -30);
  ctx.rotate(-0.34 + fanBounce);
  for (let i = 0; i < tailColors.length; i++) {
    const angle = -1.18 + i * 0.33;
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = tailColors[i];
    ctx.beginPath();
    ctx.ellipse(-24, 0, 24, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Cream-gold autumn scallop tip + dark feather eye band
    ctx.fillStyle = '#3b1c0e';
    ctx.beginPath();
    ctx.ellipse(-34, 0, 6.5, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.ellipse(-40, 0, 6.5, 5.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // 2. Running turkey legs (tucked behind hay bale when peeking)
  if (!peeking) {
    const legA = Math.sin(turkey.runCycle) * 15;
    const legB = Math.sin(turkey.runCycle + Math.PI) * 15;
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 5.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, -12);
    ctx.lineTo(-6 + legB * 0.72, -2);
    ctx.lineTo(-1 + legB, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(6, -12);
    ctx.lineTo(6 + legA * 0.72, -2);
    ctx.lineTo(13 + legA, 0);
    ctx.stroke();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.8;
  }

  // 3. Plump shaded feathered body
  const bodyGrad = ctx.createRadialGradient(5, -32, 5, 0, -25, 32);
  bodyGrad.addColorStop(0, '#b45309');
  bodyGrad.addColorStop(0.55, '#7c2d12');
  bodyGrad.addColorStop(1, '#451608');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(0, -27, 27, 22, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Subtle breast feather scallops
  ctx.strokeStyle = 'rgba(254, 243, 199, 0.28)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(10, -22 + i * 7, 6, -0.6, 0.9);
    ctx.stroke();
  }
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.8;

  // Expressive flapping wing + motion arc when fluttering!
  const wingAngle = turkey.fluttering
    ? Math.sin(turkey.wingPhase * 1.45) * 0.95 - 0.55
    : Math.sin(turkey.wingPhase) * 0.22;
  if (turkey.fluttering) {
    ctx.strokeStyle = 'rgba(255, 251, 235, 0.65)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(-4, -30, 26, -2.5, -1.0);
    ctx.stroke();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.8;
  }
  ctx.save();
  ctx.translate(-2, -29);
  ctx.rotate(wingAngle);
  ctx.fillStyle = '#c2591a';
  ctx.beginPath();
  ctx.ellipse(-6, 4, 19, 10.5, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 4. Expressive neck, head & wild tuft crest
  ctx.fillStyle = '#7c2d12';
  ctx.beginPath();
  ctx.moveTo(12, -33);
  ctx.quadraticCurveTo(23, -50, 22, -58);
  ctx.lineTo(10, -58);
  ctx.quadraticCurveTo(8, -43, 4, -33);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Slate-blue wild turkey head
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(19, -58, 13.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cheeky feather crest on top of Barnaby's head
  ctx.fillStyle = '#ea580c';
  ctx.beginPath();
  ctx.ellipse(11, -72, 6, 3.2, -0.6, 0, Math.PI * 2);
  ctx.ellipse(16, -74, 5.5, 3, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Streaming crimson wattle
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.ellipse(24, -45, 5.2, 8.5, -0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Expressive yellow beak (wide open when gobbling / dodging!)
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.moveTo(29, -61);
  ctx.lineTo(43, -57);
  ctx.lineTo(29, -53);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (turkey.gobbleTimer > 0 || turkey.fluttering) {
    ctx.beginPath();
    ctx.moveTo(29, -53);
    ctx.lineTo(40, -48);
    ctx.lineTo(28, -49);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Bouncing red snood over beak
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.ellipse(31, -60 + Math.sin(time * 11) * 1.5, 4.2, 8, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Wide expressive cartoon eye + glint + determined brow
  if (turkey.blinking) {
    ctx.beginPath();
    ctx.moveTo(15, -61);
    ctx.lineTo(25, -61);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(21, -61, 6.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.beginPath();
    ctx.arc(23, -61, 2.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(24.2, -62.6, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(13, -69);
  ctx.lineTo(27, -65);
  ctx.stroke();

  ctx.restore();
}

export function drawFarmerVisionCone(ctx, farmer) {
  const eye = farmer.eyePos;
  const range = farmer.visionRange;
  const isAlert = farmer.state === FARMER_STATE.ALERTED || farmer.state === FARMER_STATE.LUNGE;
  const isSuspicious = farmer.state === FARMER_STATE.SUSPICIOUS;

  const topCol = isAlert
    ? 'rgba(239, 68, 68, 0.28)'
    : isSuspicious
      ? 'rgba(250, 204, 21, 0.34)'
      : 'rgba(253, 224, 71, 0.2)';
  const edgeCol = isAlert
    ? 'rgba(239, 68, 68, 0.72)'
    : isSuspicious
      ? 'rgba(245, 158, 11, 0.8)'
      : 'rgba(253, 224, 71, 0.45)';

  const tipX = eye.x + farmer.facing * range;
  const grad = ctx.createLinearGradient(eye.x, eye.y, tipX, eye.y);
  grad.addColorStop(0, topCol);
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(eye.x, eye.y);
  ctx.lineTo(tipX, eye.y - 130);
  ctx.lineTo(tipX, Math.min(GROUND_Y, eye.y + 115));
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.strokeStyle = edgeCol;
  ctx.lineWidth = 2.4;
  ctx.setLineDash([10, 7]);
  ctx.beginPath();
  ctx.moveTo(eye.x, eye.y);
  ctx.lineTo(tipX, eye.y - 130);
  ctx.moveTo(eye.x, eye.y);
  ctx.lineTo(tipX, Math.min(GROUND_Y, eye.y + 115));
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

export function drawFarmerCharacter(ctx, farmer) {
  ctx.save();
  const stride = Math.sin(farmer.strideCycle);
  const bounce = Math.abs(stride) * -6;
  const isChasing = farmer.state === FARMER_STATE.ALERTED || farmer.state === FARMER_STATE.LUNGE;
  ctx.translate(farmer.x, farmer.y + bounce);

  // Ground drop shadow
  ctx.fillStyle = 'rgba(36, 20, 12, 0.38)';
  ctx.beginPath();
  ctx.ellipse(0, -bounce + 5, 40, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.scale(farmer.facing * 1.18, 1.18);
  if (isChasing) {
    ctx.rotate(0.08); // Dynamic forward sprinting lean!
  }
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.8;

  // Back arm waving a gleaming 2-prong THANKSGIVING CARVING FORK!
  ctx.save();
  ctx.translate(-12, -62);
  ctx.rotate(isChasing ? -0.95 - farmer.armSwing * 0.4 : -0.35);
  ctx.fillStyle = '#991b1b';
  drawRoundedRect(ctx, -6, -6, 26, 13, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f5b895';
  ctx.beginPath();
  ctx.arc(20, 1, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Carving fork handle + twin gleaming steel tines
  ctx.strokeStyle = '#5c2d13';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(20, 1);
  ctx.lineTo(36, -16);
  ctx.stroke();
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(36, -16);
  ctx.lineTo(49, -29);
  ctx.moveTo(39, -12);
  ctx.lineTo(52, -25);
  ctx.stroke();
  ctx.restore();

  // Boots & striding overalls legs
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.8;
  ctx.fillStyle = '#1e3a8a';
  ctx.save();
  ctx.translate(-9, -32);
  ctx.rotate(stride * 0.52);
  ctx.fillRect(-9, 0, 18, 28);
  ctx.strokeRect(-9, 0, 18, 28);
  ctx.fillStyle = '#3f2212';
  drawRoundedRect(ctx, -10, 22, 24, 12, 4);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = '#1e3a8a';
  ctx.save();
  ctx.translate(10, -32);
  ctx.rotate(-stride * 0.52);
  ctx.fillRect(-9, 0, 18, 28);
  ctx.strokeRect(-9, 0, 18, 28);
  ctx.fillStyle = '#3f2212';
  drawRoundedRect(ctx, -10, 22, 24, 12, 4);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Red plaid flannel torso
  ctx.fillStyle = '#b91c1c';
  drawRoundedRect(ctx, -25, -78, 50, 50, 12);
  ctx.fill();
  ctx.stroke();

  // Denim overalls + brass buttons
  ctx.fillStyle = '#1d4ed8';
  drawRoundedRect(ctx, -21, -66, 42, 40, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(-11, -60, 3.2, 0, Math.PI * 2);
  ctx.arc(11, -60, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // White butcher apron with subtle gravy spots
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(-16, -54, 32, 34);
  ctx.strokeRect(-16, -54, 32, 34);
  ctx.fillStyle = '#92400e';
  ctx.beginPath();
  ctx.arc(5, -36, 3.8, 0, Math.PI * 2);
  ctx.arc(-5, -30, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Front arm brandishing a GLEAMING CARVING KNIFE (mid-throw/swing — NEVER a grey flashlight!)
  ctx.save();
  ctx.translate(14, -64);
  ctx.rotate(isChasing ? -0.58 + farmer.armSwing * 0.45 : -0.28 + farmer.armSwing * 0.3);
  ctx.fillStyle = '#b91c1c';
  drawRoundedRect(ctx, -6, -6, 28, 13, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f5b895';
  ctx.beginPath();
  ctx.arc(22, 1, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Walnut carving knife handle + razor steel curved blade!
  ctx.fillStyle = '#5c2d13';
  drawRoundedRect(ctx, 18, -14, 10, 20, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(20, -14);
  ctx.lineTo(28, -14);
  ctx.lineTo(31, -46);
  ctx.quadraticCurveTo(22, -49, 19, -36);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(25, -18);
  ctx.lineTo(27, -42);
  ctx.stroke();
  ctx.restore();

  // Flushed furious head + bushy ginger beard
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.8;
  ctx.fillStyle = '#f6ad88';
  ctx.beginPath();
  ctx.arc(0, -90, 19.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(239, 68, 68, 0.48)';
  ctx.beginPath();
  ctx.arc(10, -86, 6.2, 0, Math.PI * 2);
  ctx.fill();

  // Ginger beard & shouting mouth when chasing
  ctx.fillStyle = '#c2410c';
  ctx.beginPath();
  ctx.moveTo(-15, -84);
  ctx.quadraticCurveTo(0, -64, 20, -77);
  ctx.quadraticCurveTo(19, -88, 5, -86);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (isChasing) {
    ctx.fillStyle = '#450a0a';
    ctx.beginPath();
    ctx.ellipse(9, -79, 5.5, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Furious eyes + thick knitted eyebrows
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(8, -93, 4.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(10, -93, 2.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.moveTo(1, -101);
  ctx.lineTo(16, -96);
  ctx.stroke();
  ctx.lineWidth = 2.8;

  // Wide straw farmer hat with crimson band
  ctx.fillStyle = '#eab308';
  ctx.beginPath();
  ctx.ellipse(0, -106, 35, 8.5, -0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-19, -107);
  ctx.lineTo(-15, -128);
  ctx.quadraticCurveTo(0, -134, 15, -128);
  ctx.lineTo(19, -107);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(-17, -113, 34, 6);
  ctx.strokeRect(-17, -113, 34, 6);
  ctx.restore();

  // Crisp AI Alert Badge well above hat (zero overlap with nearby ovens!)
  if (isChasing) {
    const label = farmer.state === FARMER_STATE.LUNGE ? '! LUNGE !' : '! SPOTTED !';
    drawRoundedRect(ctx, -60, -196, 120, 30, 10);
    ctx.fillStyle = '#dc2626';
    ctx.fill();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 15px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, 0, -176);
  } else if (farmer.state === FARMER_STATE.SUSPICIOUS) {
    drawRoundedRect(ctx, -66, -196, 132, 30, 10);
    ctx.fillStyle = '#f59e0b';
    ctx.fill();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '900 15px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('? SEARCHING', 0, -176);
  }
  ctx.restore();
}

export function drawDefeatedFarmer(ctx, x, y, clock) {
  // Funny defeated Farmer Jed shaking his carving fork & yelling "MY DINNER!!" at the gate
  const mock = {
    x,
    y,
    facing: 1,
    strideCycle: clock * 7,
    armSwing: Math.sin(clock * 14) * 1.15,
    state: FARMER_STATE.PATROL,
  };
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(0.84, 0.84);
  ctx.translate(-x, -y);
  drawFarmerCharacter(ctx, mock);
  ctx.restore();

  // Comic defeated speech bubble ("MY DINNER!!")
  ctx.save();
  drawRoundedRect(ctx, x - 62, y - 166, 124, 30, 12);
  ctx.fillStyle = '#fffbeb';
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.8;
  ctx.stroke();
  ctx.fillStyle = '#b91c1c';
  ctx.font = '900 14px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('"MY DINNER!!"', x, y - 146);
  ctx.restore();
}

export function drawCharacterPortrait(ctx, role, cx, cy, size) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.6;
  drawRoundedRect(ctx, -size * 0.5, -size * 0.5, size, size, 10);
  ctx.fillStyle = role === 'farmer' ? '#7f1d1d' : '#14532d';
  ctx.fill();
  ctx.stroke();

  if (role === 'farmer') {
    ctx.fillStyle = '#f6ad88';
    ctx.beginPath();
    ctx.arc(0, 4, size * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#c2410c';
    ctx.beginPath();
    ctx.arc(0, 12, size * 0.24, 0, Math.PI);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#eab308';
    ctx.beginPath();
    ctx.ellipse(0, -10, size * 0.42, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(-13, -24, 26, 14);
    ctx.strokeRect(-13, -24, 26, 14);
    ctx.fillStyle = PALETTE.ink;
    ctx.beginPath();
    ctx.arc(-6, 1, 2.5, 0, Math.PI * 2);
    ctx.arc(6, 1, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-12, -5);
    ctx.lineTo(-2, -2);
    ctx.moveTo(12, -5);
    ctx.lineTo(2, -2);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#d97706';
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.ellipse(i * 7, -4, 6, 16, i * 0.28, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(0, 2, size * 0.26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(4, 2);
    ctx.lineTo(18, 6);
    ctx.lineTo(4, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.ellipse(9, 4, 3.5, 7, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-4, -2, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.beginPath();
    ctx.arc(-3, -2, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
