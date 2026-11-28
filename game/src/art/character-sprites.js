/**
 * Illustrated storybook character renderer (tapered dynamic silhouettes):
 * Hero Turkey, lunging Farmer Jed, Chef Martha, Barn Hound Buster, Caged Coop Mates & Portraits.
 */

import { circ, ell, lgrad, rr, txt } from './canvas-helpers.js';
import { getTurkeyBuild } from '../meta/turkey-builds.js';

export function drawTurkeyCharacter(ctx, turkey, peeking = false, clock = 0) {
  const build = turkey.build || getTurkeyBuild('barnaby');
  ctx.save();
  if (!peeking) {
    const sc = Math.max(0.35, 1 - Math.max(0, 640 - turkey.y) / 320);
    ell(ctx, turkey.x, Math.min(646, turkey.y + 4), 28 * sc, 8 * sc, 0, `rgba(22,10,4,${(0.38 * sc).toFixed(2)})`);
  }
  if (turkey.dashTimer > 0 && !peeking) { ctx.save(); ctx.globalAlpha = 0.28; ell(ctx, turkey.x - turkey.facing * 26, turkey.y - 30, 32, 20, 0, '#fbbf24'); ctx.restore(); }

  ctx.translate(turkey.x, turkey.y + (peeking ? -16 : 0));
  ctx.scale(turkey.facing * (turkey.squashX || 1), turkey.squashY || 1);
  ctx.rotate(turkey.onGround ? Math.sin(turkey.runCycle) * 0.05 : Math.max(-0.24, Math.min(0.22, turkey.vy * 0.00035)));

  if (!peeking) {
    const a = turkey.onGround ? Math.sin(turkey.runCycle) * 14 : -10;
    ctx.strokeStyle = '#d97706'; ctx.lineWidth = 4.2; ctx.lineCap = 'round';
    for (const sw of [a, -a]) { ctx.beginPath(); ctx.moveTo(-2, -16); ctx.lineTo(sw * 0.65, -4); ctx.lineTo(sw * 0.65 + 9, -1); ctx.moveTo(sw * 0.65, -4); ctx.lineTo(sw * 0.65 - 5, -1); ctx.stroke(); }
  }

  for (let i = 0; i < 9; i++) {
    ctx.save(); ctx.translate(-14, -30); ctx.rotate(-Math.PI * 0.96 + (i / 8) * Math.PI * 0.72 + Math.sin(clock * 10 + i) * 0.03);
    ell(ctx, 22, 0, 23, 7.2, 0, lgrad(ctx, 0, 0, 44, 0, [[0, '#4a1d0b'], [0.55, i % 2 ? '#c2571a' : '#a14114'], [0.8, '#291208'], [0.88, '#fef3c7'], [1, '#f5d79b']]), '#241108', 1.4);
    ctx.restore();
  }

  const bg = ctx.createRadialGradient(4, -36, 4, -2, -26, 30);
  bg.addColorStop(0, '#d97706'); bg.addColorStop(0.45, build.colorBody); bg.addColorStop(1, '#3f1909');
  ell(ctx, -2, -28, 25, 19, -0.12, bg, '#221008', 2.2);

  ctx.save(); ctx.translate(-4, -31); ctx.rotate(-0.22 + (turkey.fluttering ? Math.sin(turkey.wingPhase) * 0.72 : Math.sin(turkey.wingPhase) * 0.16));
  ctx.fillStyle = lgrad(ctx, -16, -8, 16, 10, [[0, '#f59e0b'], [0.55, build.colorWing], [1, '#4c1d0b']]); ctx.strokeStyle = '#241108'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(14, -4); ctx.quadraticCurveTo(-4, -14, -20, 0); ctx.quadraticCurveTo(-6, 12, 14, 4); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();

  ell(ctx, 17, -41, 6.5, 9.5, 0.18, '#dc2626', '#241108', 1.6);
  const hg = ctx.createRadialGradient(21, -55, 2, 18, -51, 13);
  hg.addColorStop(0, '#60a5fa'); hg.addColorStop(0.6, build.colorHead); hg.addColorStop(1, '#1e3a8a');
  circ(ctx, 18, -51, 11.5, hg, '#241108', 1.6);

  ctx.fillStyle = '#f59e0b'; ctx.strokeStyle = '#241108'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(27, -54); ctx.lineTo(40, -51); ctx.lineTo(27, -48); ctx.closePath(); ctx.fill(); ctx.stroke();
  if (!turkey.onGround || turkey.dashTimer > 0) { ctx.fillStyle = '#b45309'; ctx.beginPath(); ctx.moveTo(27, -48); ctx.lineTo(36, -44); ctx.lineTo(26, -45); ctx.closePath(); ctx.fill(); }
  ell(ctx, 27, -56, 4.5, 3, 0.5, '#ef4444');
  ell(ctx, 21, -53, 4.6, 5.2, 0, '#fffbeb');
  circ(ctx, 22.5, -53, 2.3, '#140a05');
  ctx.strokeStyle = '#180c06'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(16, -59); ctx.lineTo(26, -56.5); ctx.stroke();
  ctx.restore();
}

export function drawFarmerJed(ctx, farmer, clock = 0) {
  ctx.save();
  ell(ctx, farmer.x, farmer.y + 4, 34, 9, 0, 'rgba(20,9,4,0.42)');
  ctx.translate(farmer.x, farmer.y);
  const ch = farmer.state === 'chase' || farmer.state === 'lunge' || farmer.state === 'fume';
  ctx.scale(farmer.facing, 1); ctx.rotate(farmer.state === 'lunge' || farmer.state === 'fume' ? 0.2 : ch ? 0.14 : 0.04);

  const st = Math.sin(farmer.strideCycle || 0);
  for (const [ang, col] of [[st * 0.55, '#1e3a6d'], [-st * 0.55, '#264d8f']]) {
    ctx.save(); ctx.translate(0, -34); ctx.rotate(ang);
    ctx.fillStyle = col; ctx.strokeStyle = '#1b0f08'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(7, 0); ctx.lineTo(5, 25); ctx.lineTo(-5, 25); ctx.closePath(); ctx.fill(); ctx.stroke();
    ell(ctx, 4, 27, 11, 6.5, 0, '#3b1d0f', '#1b0f08', 2); ctx.restore();
  }
  ctx.translate(0, -Math.abs(st) * 4);

  ctx.fillStyle = lgrad(ctx, -22, -74, 22, -30, [[0, '#991b1b'], [0.5, '#b91c1c'], [1, '#6b1212']]); ctx.strokeStyle = '#1d0f08'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(-22, -74); ctx.lineTo(22, -74); ctx.quadraticCurveTo(20, -48, 14, -28); ctx.lineTo(-14, -28); ctx.quadraticCurveTo(-20, -48, -22, -74); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#1d4ed8'; ctx.beginPath(); ctx.moveTo(-13, -64); ctx.lineTo(13, -64); ctx.lineTo(11, -28); ctx.lineTo(-11, -28); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f5ecd6'; ctx.beginPath(); ctx.moveTo(-12, -48); ctx.lineTo(14, -48); ctx.lineTo(18, -16); ctx.lineTo(-14, -16); ctx.closePath(); ctx.fill(); ctx.stroke();

  ctx.save(); ctx.translate(-14, -60); ctx.rotate(-0.2);
  rr(ctx, -6, 0, 10, 20, 4, '#991b1b', '#1b0f08', 1.8);
  const lg = ctx.createRadialGradient(-2, 28, 2, -2, 28, 24); lg.addColorStop(0, 'rgba(255,244,180,0.88)'); lg.addColorStop(1, 'rgba(245,158,11,0)');
  circ(ctx, -2, 28, 24, lg); ctx.fillStyle = '#fef08a'; ctx.fillRect(-8, 20, 12, 15); ctx.strokeRect(-8, 20, 12, 15); ctx.restore();

  ell(ctx, 2, -84, 14, 14.5, 0, '#f4be91', '#241108', 2);
  ctx.fillStyle = '#9a3412'; ctx.beginPath(); ctx.moveTo(-10, -81); ctx.quadraticCurveTo(-10, -68, 2, -66); ctx.quadraticCurveTo(15, -68, 16, -79); ctx.quadraticCurveTo(6, -76, -10, -81); ctx.fill(); ctx.stroke();
  ell(ctx, 8, -88, 3.6, 3.8, 0, '#fffbeb'); circ(ctx, 9.4, -88, 1.8, '#1a0c06');
  ctx.strokeStyle = '#5c1f0a'; ctx.lineWidth = 2.8; ctx.beginPath(); ctx.moveTo(2, -93); ctx.lineTo(13, -90); ctx.stroke();

  ell(ctx, 1, -95, 29, 6.5, -0.04, '#d99b38', '#26140b', 2);
  ctx.fillStyle = '#e5b04f'; ctx.beginPath(); ctx.moveTo(-14, -96); ctx.lineTo(-10, -113); ctx.quadraticCurveTo(1, -116, 12, -113); ctx.lineTo(16, -96); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#991b1b'; ctx.fillRect(-13, -101, 28, 5);

  ctx.save(); ctx.translate(15, -62); ctx.rotate(ch ? Math.sin(clock * 14) * 0.25 - 0.35 : -0.15);
  rr(ctx, -2, -5, 23, 10, 5, '#b91c1c', '#1b0f08', 2);
  circ(ctx, 22, 0, 5.8, '#f2b78a', '#1b0f08', 1.8);
  ctx.fillStyle = lgrad(ctx, 24, -44, 38, -6, [[0, '#ffffff'], [0.5, '#cbd5e1'], [1, '#64748b']]); ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(22, -4); ctx.lineTo(30, -46); ctx.quadraticCurveTo(38, -26, 32, -3); ctx.closePath(); ctx.fill(); ctx.stroke();
  if (ch) { ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(22, -16, 32, -1.2, 0.25); ctx.stroke(); }
  ctx.restore(); ctx.restore();

  if (['lunge', 'chase', 'search', 'stunned'].includes(farmer.state)) {
    const lbl = farmer.state === 'stunned' ? 'STUNNED' : farmer.state === 'search' ? '? SEARCHING' : farmer.state === 'lunge' ? '! LUNGING !' : '! SPOTTED !';
    rr(ctx, farmer.x - 54, farmer.y - 144, 108, 24, 11, farmer.state === 'stunned' ? '#475569' : farmer.state === 'search' ? '#d97706' : '#b91c1c', '#fef3c7', 2);
    txt(ctx, lbl, farmer.x, farmer.y - 128, 12, '#fffbeb', 'center');
  }
}

export function drawChefMartha(ctx, martha, clock = 0) {
  if (!martha.active) return;
  ctx.save();
  ell(ctx, martha.x, martha.y + 4, 28, 8, 0, 'rgba(20,9,4,0.38)');
  ctx.translate(martha.x, martha.y - Math.abs(Math.sin(martha.strideCycle || 0)) * 3);
  ctx.scale(martha.facing, 1); ctx.rotate(martha.alert > 0.5 ? 0.1 : 0.03);
  ctx.strokeStyle = '#1c0f08'; ctx.lineWidth = 2;
  ctx.fillStyle = '#7f1d1d'; ctx.beginPath(); ctx.moveTo(-16, -36); ctx.lineTo(16, -36); ctx.quadraticCurveTo(22, -18, 20, -4); ctx.lineTo(-20, -4); ctx.quadraticCurveTo(-22, -18, -16, -36); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f8f0df'; ctx.beginPath(); ctx.moveTo(-18, -72); ctx.lineTo(18, -72); ctx.lineTo(15, -34); ctx.lineTo(-15, -34); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#b91c1c'; ctx.beginPath(); ctx.moveTo(-10, -70); ctx.lineTo(10, -70); ctx.lineTo(0, -58); ctx.closePath(); ctx.fill();
  circ(ctx, 2, -82, 13, '#fcd5b5', '#1c0f08', 2);
  circ(ctx, -5, -101, 10, '#fffbeb', '#1c0f08', 1.8); circ(ctx, 4, -104, 11, '#fffbeb', '#1c0f08', 1.8); circ(ctx, 11, -99, 9, '#fffbeb', '#1c0f08', 1.8);
  ctx.fillStyle = '#fffbeb'; ctx.fillRect(-12, -98, 26, 9); ctx.strokeRect(-12, -98, 26, 9);
  ctx.save(); ctx.translate(13, -58); ctx.rotate(-0.35 + Math.sin(clock * 9) * 0.16);
  rr(ctx, -2, -5, 19, 9, 4, '#f8f0df', '#1c0f08', 1.8); rr(ctx, 16, -24, 15, 25, 2, '#e2e8f0', '#1c0f08', 1.8);
  ctx.restore(); ctx.restore();
  if (martha.alert > 0.5) { rr(ctx, martha.x - 48, martha.y - 138, 96, 22, 10, '#991b1b', '#fef3c7', 1.8); txt(ctx, 'KNIFE VOLLEY', martha.x, martha.y - 123, 11, '#fffbeb', 'center'); }
}

export function drawHoundBuster(ctx, hound, clock = 0) {
  if (!hound.active) return;
  ctx.save(); ell(ctx, hound.x, hound.y + 3, 28, 7, 0, 'rgba(20,9,4,0.34)');
  ctx.translate(hound.x, hound.y); ctx.scale(hound.facing, 1);
  const r = Math.sin(hound.strideCycle || 0);
  ctx.strokeStyle = '#6c3416'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-14, -15); ctx.lineTo(-16 + r * 10, -2); ctx.moveTo(12, -15); ctx.lineTo(14 - r * 10, -2); ctx.stroke();
  ctx.strokeStyle = '#8b451c'; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(-22, -22); ctx.quadraticCurveTo(-32, -32 + Math.sin(clock * 16) * 5, -26, -38); ctx.stroke();
  ell(ctx, -2, -21, 22, 12, 0.05, lgrad(ctx, -24, -34, 22, -10, [[0, '#b45309'], [1, '#6c2e0e']]), '#211008', 2);
  ctx.fillStyle = '#dc2626'; ctx.fillRect(12, -29, 7, 15);
  ell(ctx, 24, -22, 13, 9, 0.25, '#9a4315', '#211008', 2); ell(ctx, 16, -18, 5.5, 11, 0.2, '#471d09', '#211008', 2);
  circ(ctx, 36, -19, 3.2, '#140a05'); circ(ctx, 24, -26, 3, '#fffbeb'); circ(ctx, 25, -26, 1.5, '#140a05');
  ctx.restore();
  if (hound.alert > 0.5) { rr(ctx, hound.x - 36, hound.y - 64, 72, 20, 9, '#b45309', '#fef3c7', 1.6); txt(ctx, 'SNIFFING!', hound.x, hound.y - 50, 10, '#fffbeb', 'center'); }
}

export function drawCoopCage(ctx, cage, clock = 0) {
  ctx.save();
  ctx.fillStyle = '#472512'; ctx.strokeStyle = '#1d0f08'; ctx.lineWidth = 2;
  ctx.fillRect(cage.x, cage.y, cage.w, cage.h); ctx.strokeRect(cage.x, cage.y, cage.w, cage.h);
  ctx.fillStyle = '#211109'; ctx.fillRect(cage.x + 6, cage.y + 8, cage.w - 12, cage.h - 14);
  if (!cage.freed) {
    const bx = cage.x + cage.w * 0.5, by = cage.y + cage.h - 14 + Math.sin(clock * 5) * 2;
    ell(ctx, bx, by, 13, 11, 0, '#a14114'); circ(ctx, bx + 7, by - 10, 6, '#2563eb');
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2.5;
    for (let x = cage.x + 14; x < cage.x + cage.w - 8; x += 12) { ctx.beginPath(); ctx.moveTo(x, cage.y + 6); ctx.lineTo(x, cage.y + cage.h - 6); ctx.stroke(); }
    txt(ctx, `FREE ${cage.name.toUpperCase()}`, bx, cage.y - 7, 10, '#f5be41', 'center');
  } else if (cage.escapeTimer < 1.8) {
    const bx = cage.birdX ?? cage.x + 30, by = cage.birdY ?? cage.y - 20;
    ell(ctx, bx, by, 14, 10, -0.2, '#d97706'); txt(ctx, 'FREED!', bx, by - 16, 11, '#fef08a', 'center');
  }
  ctx.restore();
}

export function drawCharacterPortrait(ctx, role, cx, cy, size) {
  ctx.save(); ctx.translate(cx, cy);
  const r = size * 0.48;
  rr(ctx, -r, -r, r * 2, r * 2, 7, role === 'turkey' ? '#1e3a5f' : '#3d1e12', '#d99b38', 2);
  if (role === 'turkey') {
    circ(ctx, -2, 0, r * 0.52, '#2563eb');
    ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.moveTo(6, -3); ctx.lineTo(18, 1); ctx.lineTo(6, 5); ctx.closePath(); ctx.fill();
    ell(ctx, 5, 9, 4, 6, 0, '#ef4444');
  } else if (role === 'martha') {
    circ(ctx, 0, 4, r * 0.46, '#fcd5b5'); circ(ctx, 0, -10, r * 0.5, '#fffbeb');
  } else {
    circ(ctx, 0, 3, r * 0.48, '#f2b78a');
    ctx.fillStyle = '#9a3412'; ctx.beginPath(); ctx.arc(0, 10, r * 0.42, 0, Math.PI); ctx.fill();
    ell(ctx, 0, -7, r * 0.72, 4.5, 0, '#d99b38'); ctx.fillStyle = '#d99b38'; ctx.fillRect(-10, -18, 20, 11);
    ctx.fillStyle = '#991b1b'; ctx.fillRect(-10, -11, 20, 3.5);
  }
  ctx.restore();
}
