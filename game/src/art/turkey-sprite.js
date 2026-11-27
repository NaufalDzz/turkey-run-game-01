/**
 * Hero Barnaby the Turkey illustrated storybook sprite (1.44x presence):
 * warm sepia ink, layered iridescent chestnut-gold tail fan, billowing autumn scarf,
 * underside warm firelight rim, expressive wide eyes, and dynamic wing-flutter arcs.
 */

import { GROUND_Y } from '../sim/constants.js';
import { drawWarmGlow } from './surface-textures.js';

const INK = '#2b150a';

export function drawTurkeyCharacter(ctx, turkey, peeking, time) {
  ctx.save();
  if (turkey.invulnTimer > 0 && Math.floor(time * 18) % 2 === 0) ctx.globalAlpha = 0.58;

  const bob = turkey.onGround && Math.abs(turkey.vx) > 20 ? Math.abs(Math.sin(turkey.runCycle)) * -7 : 0;
  const drawY = peeking ? turkey.y - 46 : turkey.y + bob;
  ctx.translate(turkey.x, drawY);

  // Subtle warm rim halo behind airborne Barnaby so hero pops even at 300px thumbnail size!
  if (!peeking && !turkey.onGround) {
    drawWarmGlow(ctx, 0, -44, 86, 'rgba(255,228,148,0.34)', 'rgba(255,180,70,0)', true);
  }

  if (!peeking) {
    const sc = Math.max(0.32, 1 - Math.max(0, GROUND_Y - turkey.y) / 310);
    ctx.fillStyle = 'rgba(24,10,4,0.38)';
    ctx.beginPath(); ctx.ellipse(0, GROUND_Y - drawY + 5, 40 * sc, 10 * sc, 0, 0, Math.PI * 2); ctx.fill();
  }

  if (turkey.dashTimer > 0) {
    ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 4.2; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-turkey.facing * (54 + i * 18), -50 + i * 15);
      ctx.lineTo(-turkey.facing * (98 + i * 24), -50 + i * 15);
      ctx.stroke();
    }
  }

  // Heroic 1.44x illustrated presence with softer warm sepia-ink outline
  ctx.scale(turkey.facing * turkey.squashX * 1.44, turkey.squashY * 1.44);
  if (!turkey.onGround && !peeking) ctx.rotate(-0.11);
  ctx.strokeStyle = INK; ctx.lineWidth = 2.1;

  // 1. Scalloped autumn Tail Feather Fan (7 rich shaded plumes)
  const tones = [['#8a1c16', '#c63d22'], ['#b04912', '#eb8e20'], ['#963210', '#dc7908'], ['#c66812', '#f7c144'], ['#8a1c16', '#c63d22'], ['#b04912', '#ec6c20'], ['#985410', '#e8aa24']];
  ctx.save();
  ctx.translate(-17, -30);
  ctx.rotate(-0.34 + Math.sin(turkey.wingPhase) * 0.08);
  for (let i = 0; i < tones.length; i++) {
    ctx.save(); ctx.rotate(-1.2 + i * 0.34);
    const fg = ctx.createLinearGradient(0, 0, -46, 0);
    fg.addColorStop(0, tones[i][0]); fg.addColorStop(1, tones[i][1]);
    ctx.fillStyle = fg; ctx.beginPath(); ctx.ellipse(-24, 0, 25, 9.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#33170b'; ctx.beginPath(); ctx.ellipse(-35, 0, 6.4, 6.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fcf0cc'; ctx.beginPath(); ctx.ellipse(-41, 0, 6.4, 5.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // 2. Billowing crimson & gold scarf trailing dramatically behind Barnaby
  const sw = Math.sin(time * 13 + turkey.runCycle) * 5.5;
  ctx.fillStyle = '#b91c1c';
  ctx.beginPath();
  ctx.moveTo(10, -44); ctx.quadraticCurveTo(-10, -47 + sw * 0.5, -38, -37 + sw);
  ctx.lineTo(-33, -27 + sw); ctx.quadraticCurveTo(-8, -34 + sw * 0.4, 12, -35);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(-29, -35 + sw * 0.9); ctx.lineTo(-25, -28 + sw * 0.9); ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.1;

  // 3. Striding legs
  if (!peeking) {
    const legA = Math.sin(turkey.runCycle) * 16;
    const legB = Math.sin(turkey.runCycle + Math.PI) * 16;
    ctx.strokeStyle = '#d97706'; ctx.lineWidth = 4.8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-6, -12); ctx.lineTo(-6 + legB * 0.72, -2); ctx.lineTo(-1 + legB, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, -12); ctx.lineTo(6 + legA * 0.72, -2); ctx.lineTo(13 + legA, 0); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.1;
  }

  // 4. Shaded plump body with golden underside hearth rim-light
  const bg = ctx.createRadialGradient(8, -36, 4, 0, -25, 34);
  bg.addColorStop(0, '#e38214'); bg.addColorStop(0.48, '#8e3412'); bg.addColorStop(1, '#441608');
  ctx.fillStyle = bg; ctx.beginPath(); ctx.ellipse(0, -27, 27, 22, -0.08, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,222,138,0.48)'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.arc(2, -25, 21, 0.35, 1.85); ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.1;

  // Flapping wing + crisp air motion arcs
  const wa = turkey.fluttering ? Math.sin(turkey.wingPhase * 1.45) * 0.95 - 0.58 : Math.sin(turkey.wingPhase) * 0.24;
  if (turkey.fluttering) {
    ctx.strokeStyle = 'rgba(255,250,224,0.75)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(-4, -30, 29, -2.5, -0.95); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.1;
  }
  ctx.save(); ctx.translate(-2, -29); ctx.rotate(wa);
  const wg = ctx.createLinearGradient(-22, -8, 12, 12);
  wg.addColorStop(0, '#ee8228'); wg.addColorStop(1, '#8c3111');
  ctx.fillStyle = wg; ctx.beginPath(); ctx.ellipse(-6, 4, 19.5, 10.5, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();

  // 5. Neck, scarf collar, slate-blue head & crest
  ctx.fillStyle = '#7c2d12';
  ctx.beginPath(); ctx.moveTo(12, -33); ctx.quadraticCurveTo(23, -50, 22, -58); ctx.lineTo(10, -58); ctx.quadraticCurveTo(8, -43, 4, -33); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.ellipse(14, -40, 10.5, 5, -0.18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  const hg = ctx.createRadialGradient(16, -63, 2, 19, -58, 15);
  hg.addColorStop(0, '#7dd3fc'); hg.addColorStop(0.65, '#0284c7'); hg.addColorStop(1, '#0c4a6e');
  ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(19, -58, 13.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  ctx.fillStyle = '#ea580c';
  ctx.beginPath(); ctx.ellipse(11, -72, 6, 3.2, -0.6, 0, Math.PI * 2); ctx.ellipse(16, -74, 5.5, 3, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.ellipse(24, -45, 5, 8.2, -0.22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  ctx.fillStyle = '#facc15';
  ctx.beginPath(); ctx.moveTo(29, -61); ctx.lineTo(44, -57); ctx.lineTo(29, -53); ctx.closePath(); ctx.fill(); ctx.stroke();
  if (turkey.gobbleTimer > 0 || turkey.fluttering || !turkey.onGround) {
    ctx.beginPath(); ctx.moveTo(29, -53); ctx.lineTo(41, -48); ctx.lineTo(28, -49); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.ellipse(31, -60 + Math.sin(time * 11) * 1.5, 4.2, 8, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  if (turkey.blinking) {
    ctx.beginPath(); ctx.moveTo(15, -61); ctx.lineTo(25, -61); ctx.stroke();
  } else {
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(21, -61, 6.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(23.2, -61, 2.9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(24.4, -62.6, 1.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(13, -69); ctx.lineTo(27, -65); ctx.stroke();
  ctx.restore();
}
