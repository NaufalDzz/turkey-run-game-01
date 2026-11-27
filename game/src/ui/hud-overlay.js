/**
 * Active Gameplay HUD Overlay (1280x800):
 * Stage 1-4 badge, Hush-Money Farmer Alert Bar, 4-segment Escape Progress,
 * Score/Combo, 3 Feather Lives, unobstructed speech bubble, Dialogue & Perks.
 */

import { getFarmerAlertMetric } from '../ai/farmer-vision-cone.js';
import { drawOval, drawPill, drawText, fontSpec, getSurfaceTextures, linGrad } from '../art/surface-textures.js';
import { BARN_PERKS } from '../meta/barn-perks.js';
import { GAME_HEIGHT, GAME_WIDTH, PALETTE, PHYSICS, STAGES, TOTAL_ESCAPE_METERS } from '../sim/constants.js';
import { getStealthStatus } from '../sim/stealth-cover.js';

export function renderGameplayHud(ctx, state, renderer, buttons, hoveredId) {
  buttons.clear();
  const { stage, turkey, farmer, cameraX, score, combo, lives, distanceMeters, muted, dialogue, turkeyBubble, activePerks } = state;
  const tex = getSurfaceTextures(ctx);

  ctx.save();
  ctx.fillStyle = linGrad(ctx, 0, 0, 0, 72, [[0, '#2a160b'], [1, '#190c05']]);
  ctx.fillRect(0, 0, GAME_WIDTH, 72);
  ctx.fillStyle = PALETTE.hudBorder; ctx.fillRect(0, 70, GAME_WIDTH, 2.5);

  drawPill(ctx, 12, 10, 206, 52, 9, '#331c0f', stage.meta.accentColor, 2.6);
  drawText(ctx, `STAGE ${stage.meta.index}/${STAGES.length}`, 22, 26, fontSpec(11), '#f6bd42');
  drawText(ctx, stage.meta.name, 22, 50, fontSpec(16.5, true), '#fffbeb');

  const alert = getFarmerAlertMetric(farmer);
  drawPill(ctx, 226, 10, 232, 52, 9, '#26140a', alert.color, 2.2);
  drawText(ctx, 'FARMER ALERT', 237, 25, fontSpec(10.5), '#e8d0a4');
  drawText(ctx, alert.label, 447, 25, fontSpec(11.5), alert.color, 'right');
  const filled = Math.max(1, Math.round(alert.ratio * 10));
  for (let i = 0; i < 10; i++) drawPill(ctx, 237 + i * 21.2, 34, 17.5, 19, 3, i < filled ? alert.color : 'rgba(120,72,38,0.34)');

  const barX = 468; const barW = 256;
  drawText(ctx, `ESCAPE: ${Math.round(distanceMeters)}m / ${TOTAL_ESCAPE_METERS}m`, barX, 25, fontSpec(12), '#fde68a');
  drawPill(ctx, barX, 34, barW, 20, 10, '#150b05', '#92400e', 2);
  const pct = Math.max(0, Math.min(1, distanceMeters / TOTAL_ESCAPE_METERS));
  drawPill(ctx, barX + 2, 36, Math.max(16, (barW - 4) * pct), 16, 8, linGrad(ctx, barX, 0, barX + barW, 0, [[0, '#f59e0b'], [0.65, '#fbbf24'], [1, '#4ade80']]));
  ctx.strokeStyle = '#1e1008'; ctx.lineWidth = 2;
  for (let t = 1; t < STAGES.length; t++) { const tx = barX + (t / STAGES.length) * barW; ctx.beginPath(); ctx.moveTo(tx, 34); ctx.lineTo(tx, 54); ctx.stroke(); }
  drawOval(ctx, barX + 8 + (barW - 16) * pct, 44, 7.5, 7.5, '#dc2626', '#fef3c7', 0, 2);

  drawPill(ctx, 732, 10, 182, 52, 9, '#331c0f', '#c98229', 2.2);
  drawText(ctx, 'SCORE', 742, 26, fontSpec(10.5), '#fcd34d');
  drawText(ctx, score.toLocaleString('en-US'), 742, 51, fontSpec(22), '#ffffff');
  drawPill(ctx, 852, 19, 52, 30, 8, combo >= 3 ? '#dc2626' : '#b45309');
  drawText(ctx, `x${combo}`, 878, 39, fontSpec(15.5), '#fef9c3', 'center');

  drawPill(ctx, 922, 10, 176, 52, 9, '#331c0f', '#c98229', 2.2);
  drawText(ctx, 'FEATHER LIVES', 934, 26, fontSpec(10.5), '#fcd34d');
  for (let i = 0; i < PHYSICS.maxLives; i++) drawFeatherLifeIcon(ctx, 954 + i * 44, 46, i < lives);
  buttons.drawButton(ctx, 'hud-mute', 1106, 14, 78, 44, muted ? 'MUTED' : 'SFX ON', 'secondary', hoveredId, 'toggleMute');
  buttons.drawButton(ctx, 'hud-pause', 1190, 14, 78, 44, 'PAUSE', 'secondary', hoveredId, 'pause');

  // Unobstructed Barnaby speech bubble cleanly in open plaster right of Barnaby's beak (below chalkboards, never pointing at knives!)
  if (turkeyBubble && turkeyBubble.timer > 0) {
    const beakX = turkey.x - cameraX + 46;
    const beakY = turkey.y - 76;
    ctx.font = fontSpec(14);
    const bw = Math.max(170, ctx.measureText(turkeyBubble.text).width + 28);
    const bx = Math.max(24, Math.min(GAME_WIDTH - bw - 24, beakX + 42));
    const by = Math.max(306, Math.min(362, beakY - 56));
    drawPill(ctx, bx, by, bw, 34, 12, '#fffbeb', PALETTE.ink, 2.6);
    ctx.beginPath(); ctx.moveTo(bx + 1, by + 13); ctx.lineTo(bx - 16, by + 28); ctx.lineTo(bx + 16, by + 33); ctx.closePath();
    ctx.fillStyle = '#fffbeb'; ctx.fill();
    ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(bx, by + 13); ctx.lineTo(bx - 16, by + 28); ctx.lineTo(bx + 16, by + 33); ctx.stroke();
    drawText(ctx, turkeyBubble.text, bx + bw * 0.5, by + 22, fontSpec(14), '#15803d', 'center');
  }

  if (dialogue && dialogue.timer > 0) {
    const q = `"${dialogue.line}"`;
    ctx.font = fontSpec(17, true);
    const bw = Math.max(430, Math.min(585, Math.ceil(ctx.measureText(q).width + 116)));
    const by = GAME_HEIGHT - 122;
    drawPill(ctx, 16, by, bw, 74, 12, tex.parchment, PALETTE.ink, 3);
    renderer.drawPortrait(ctx, dialogue.role, 54, by + 37, 54);
    drawPill(ctx, 92, by + 9, 130, 20, 6, dialogue.role === 'farmer' ? '#b91c1c' : '#15803d');
    drawText(ctx, dialogue.speaker, 157, by + 23, fontSpec(11.5), '#fffbeb', 'center');
    drawText(ctx, q, 94, by + 55, fontSpec(17, true), PALETTE.ink);
  }

  const st = getStealthStatus(turkey, turkey.nearbyCover);
  drawPill(ctx, GAME_WIDTH - 462, GAME_HEIGHT - 102, 102, 48, 9, st.bg, st.color, 2.2);
  drawText(ctx, 'STANCE', GAME_WIDTH - 411, GAME_HEIGHT - 84, fontSpec(10), '#e8d0a4', 'center');
  drawText(ctx, st.label, GAME_WIDTH - 411, GAME_HEIGHT - 65, fontSpec(13), st.color, 'center');

  if (activePerks?.length) {
    let px = GAME_WIDTH - 16;
    for (let i = activePerks.length - 1; i >= 0; i--) {
      const p = BARN_PERKS.find((k) => k.id === activePerks[i]);
      if (!p) continue;
      px -= 92;
      drawPill(ctx, px, GAME_HEIGHT - 134, 92, 24, 6, 'rgba(28,14,7,0.94)', p.color, 2);
      drawText(ctx, `★ ${p.short}`, px + 46, GAME_HEIGHT - 118, fontSpec(10.5), '#fef08a', 'center');
      px -= 8;
    }
  }

  drawAbilityPill(ctx, GAME_WIDTH - 348, GAME_HEIGHT - 102, 160, 48, 'FEATHER DASH', 'SHIFT / R-CLICK', 1 - turkey.dashCooldown / PHYSICS.dashCooldown, '#f59e0b');
  drawAbilityPill(ctx, GAME_WIDTH - 176, GAME_HEIGHT - 102, 160, 48, 'CLUCK DECOY', 'Q / L-CLICK', 1 - turkey.cluckCooldown / PHYSICS.cluckCooldown, '#16a34a');

  ctx.fillStyle = 'rgba(22,11,5,0.96)'; ctx.fillRect(0, GAME_HEIGHT - 38, GAME_WIDTH, 38);
  ctx.fillStyle = '#92400e'; ctx.fillRect(0, GAME_HEIGHT - 39, GAME_WIDTH, 2);
  let hx = 22;
  for (const [k, act] of [['A/D · ←/→', 'RUN'], ['SPACE / W', 'JUMP & FLUTTER'], ['SHIFT / R-CLICK', 'FEATHER DASH'], ['E / S', 'HIDE IN COVER'], ['Q / L-CLICK', 'AIMED CLUCK'], ['R', 'RESTART'], ['M', 'MUTE']]) {
    ctx.font = fontSpec(11.5);
    const kw = ctx.measureText(k).width + 13;
    drawPill(ctx, hx, GAME_HEIGHT - 29, kw, 20, 5, '#f8ecd0');
    drawText(ctx, k, hx + kw * 0.5, GAME_HEIGHT - 15, fontSpec(11.5), PALETTE.ink, 'center');
    hx += kw + 6;
    drawText(ctx, act, hx, GAME_HEIGHT - 15, fontSpec(11.5, false, 800), '#fde68a');
    hx += ctx.measureText(act).width + 20;
  }
  ctx.restore();
}

function drawFeatherLifeIcon(ctx, x, y, filled) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.35);
  drawOval(ctx, 0, 0, 15.5, 7.2, filled ? '#ef4444' : '#3d2416', filled ? '#fef08a' : '#6b422a', 0, 2);
  if (filled) drawOval(ctx, 8.5, 0, 5, 4, '#fbbf24');
  ctx.restore();
}

function drawAbilityPill(ctx, x, y, w, h, title, keyText, val, accent) {
  const ready = val >= 0.99;
  drawPill(ctx, x, y, w, h, 9, 'rgba(28,14,7,0.94)', ready ? accent : '#6b4423', 2.2);
  drawPill(ctx, x + 8, y + h - 9, (w - 16) * Math.max(0.05, val), 4.5, 2.5, ready ? accent : '#92400e');
  drawText(ctx, title, x + 10, y + 17, fontSpec(12.5), ready ? '#fffbeb' : '#a8a29e');
  drawText(ctx, ready ? `${keyText} · READY` : 'RECHARGING...', x + 10, y + 31, fontSpec(10, false, 800), ready ? '#fde68a' : '#78716c');
}
