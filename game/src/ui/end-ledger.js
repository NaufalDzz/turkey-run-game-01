/**
 * Illustrated Escape Ledger End Screens (Escaped & Caught),
 * Between-Stage Barn Perk 3-Card Draft overlay, and Pause Modal.
 */

import { drawOval, drawPill, drawText, fontSpec, getSurfaceTextures } from '../art/surface-textures.js';
import { BARN_PERKS } from '../meta/barn-perks.js';
import { ESCAPE_FEATS } from '../meta/feats-records.js';
import { GAME_HEIGHT, GAME_WIDTH, PALETTE, STAGES, TOTAL_ESCAPE_METERS, formatClockTime } from '../sim/constants.js';
import { computeRunGrade } from '../sim/scoring-combos.js';

export function renderPauseOverlay(ctx, buttons, hoveredId) {
  buttons.clear();
  const tex = getSurfaceTextures(ctx);
  ctx.save();
  ctx.fillStyle = 'rgba(18,9,4,0.72)'; ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  drawPill(ctx, 410, 218, 460, 342, 18, tex.parchment, PALETTE.ink, 4);
  drawText(ctx, 'ESCAPE PAUSED', 640, 282, fontSpec(38, true), PALETTE.ink, 'center');
  buttons.drawButton(ctx, 'pause-resume', 485, 320, 310, 54, 'RESUME ESCAPE (ESC)', 'primary', hoveredId, 'resume');
  buttons.drawButton(ctx, 'pause-restart', 485, 390, 310, 50, 'RESTART RUN (R)', 'secondary', hoveredId, 'restart');
  buttons.drawButton(ctx, 'pause-menu', 485, 456, 310, 50, 'STAGE SELECT / TITLE', 'secondary', hoveredId, 'title');
  ctx.restore();
}

export function renderPerkDraftOverlay(ctx, state, buttons, hoveredId) {
  buttons.clear();
  const tex = getSurfaceTextures(ctx);
  const next = STAGES[state.stageIndex] ?? STAGES[0];
  ctx.save();
  ctx.fillStyle = 'rgba(18,9,4,0.78)'; ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  drawPill(ctx, 180, 118, 920, 546, 22, tex.parchment, PALETTE.ink, 5);
  drawPill(ctx, 212, 142, 856, 78, 14, '#381a0c', '#f6bd42', 3);
  drawText(ctx, 'BARN PERK DRAFT — PICK 1 OF 3', 640, 182, fontSpec(32, true), '#fde68a', 'center');
  drawText(ctx, `NEXT STAGE ${next.index}/4: ${next.name}  ·  CLICK A CARD OR PRESS 1 / 2 / 3`, 640, 208, fontSpec(14, false, 800), '#fffbeb', 'center');

  const cw = 266; const ch = 310; const sx = (GAME_WIDTH - (cw * 3 + 48)) * 0.5;
  (state.perkChoices || []).forEach((perk, i) => {
    const cx = sx + i * (cw + 24); const cy = 248; const id = `perk-pick-${i}`; const hov = hoveredId === id;
    buttons.register(id, cx, cy, cw, ch, `pickPerk:${perk.id}`);
    drawPill(ctx, cx, hov ? cy - 4 : cy, cw, ch, 16, '#fffaf0', hov ? '#f59e0b' : perk.color, hov ? 4.5 : 3);
    drawPill(ctx, cx + 18, cy + 18, 92, 26, 7, perk.color);
    drawText(ctx, perk.tag, cx + 64, cy + 35, fontSpec(11.5), '#ffffff', 'center');
    drawText(ctx, `KEY [${i + 1}]`, cx + cw - 18, cy + 35, fontSpec(13), '#78350f', 'right');
    drawText(ctx, perk.name, cx + cw * 0.5, cy + 104, fontSpec(22, true), PALETTE.ink, 'center');
    const lines = []; let cur = '';
    for (const w of perk.desc.split(' ')) { if ((cur + ' ' + w).trim().length > 26) { lines.push(cur.trim()); cur = w; } else cur = `${cur} ${w}`; }
    if (cur.trim()) lines.push(cur.trim());
    lines.forEach((ln, li) => drawText(ctx, ln, cx + cw * 0.5, cy + 146 + li * 22, fontSpec(14.5, false, 700), '#5c3118', 'center'));
    buttons.drawButton(ctx, `${id}-btn`, cx + 28, cy + ch - 68, cw - 56, 48, `TAKE PERK [${i + 1}]`, 'primary', hoveredId, `pickPerk:${perk.id}`);
  });
  ctx.restore();
}

export function renderEndLedger(ctx, state, buttons, hoveredId) {
  buttons.clear();
  const tex = getSurfaceTextures(ctx);
  const esc = state.mode === 'escaped';
  const { stats, score, distanceMeters, activePerks, records } = state;
  const grade = computeRunGrade(score, esc, stats);

  ctx.save();
  if (!esc) { ctx.fillStyle = 'rgba(26,8,4,0.78)'; ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT); }
  const cw = 608; const ch = 656; const cx = (GAME_WIDTH - cw) * 0.5; const cy = 70;
  drawPill(ctx, cx + 7, cy + 11, cw, ch, 22, 'rgba(12,5,2,0.52)');
  drawPill(ctx, cx, cy, cw, ch, 22, tex.parchment, PALETTE.ink, 4.5);
  drawPill(ctx, cx + 10, cy + 10, cw - 20, ch - 20, 16, null, 'rgba(180,126,56,0.45)', 1.8);

  drawPill(ctx, cx + 22, cy + 20, cw - 44, 86, 14, esc ? '#15803d' : '#b91c1c', PALETTE.ink, 3.2);
  drawPill(ctx, cx + 30, cy + 27, cw - 60, 72, 10, null, 'rgba(254,240,138,0.45)', 1.6);
  ctx.textAlign = 'center'; ctx.font = fontSpec(46, true); ctx.lineWidth = 6; ctx.strokeStyle = '#160803';
  const head = esc ? 'ESCAPED!' : 'CAUGHT BY JED!';
  ctx.strokeText(head, 640, cy + 71); ctx.fillStyle = esc ? '#fef08a' : '#fee2e2'; ctx.fillText(head, 640, cy + 71);
  drawText(ctx, esc ? 'BARNABY REACHED THE FREEDOM MEADOW — NOT ON THE MENU!' : 'FARMER JED CORNERED BARNABY — SHAKE YOUR FEATHERS & RETRY!', 640, cy + 95, fontSpec(12.5, false, 800), '#fffbeb', 'center');

  // Wax-Seal Grade Stamp + Final Score Panel
  drawPill(ctx, cx + 22, cy + 120, 128, 118, 15, esc ? '#fef3c7' : '#fee2e2', esc ? '#d97706' : '#b91c1c', 3.4);
  drawText(ctx, 'RUN GRADE', cx + 86, cy + 142, fontSpec(11.5), '#78350f', 'center');
  ctx.save(); ctx.translate(cx + 86, cy + 188); ctx.rotate(-0.08);
  drawOval(ctx, 0, 0, 36, 36, esc ? '#b91c1c' : '#7f1d1d', '#f6bd42', 0, 3);
  drawText(ctx, grade, 0, 18, fontSpec(46, true), '#fef08a', 'center');
  ctx.restore();

  drawPill(ctx, cx + 164, cy + 120, 422, 118, 15, '#281409', '#c98229', 2.8);
  drawText(ctx, 'FINAL SCORE', cx + 184, cy + 146, fontSpec(12), '#fde68a');
  if (records && score >= records.bestScore && score > 0) {
    drawPill(ctx, cx + 478, cy + 130, 92, 22, 6, '#15803d', '#4ade80', 1.5);
    drawText(ctx, 'NEW BEST!', cx + 524, cy + 145, fontSpec(11), '#fef08a', 'center');
  }
  drawText(ctx, score.toLocaleString('en-US'), cx + 184, cy + 196, fontSpec(44), '#ffffff');
  drawText(ctx, `DISTANCE: ${Math.round(distanceMeters)}m / ${TOTAL_ESCAPE_METERS}m`, cx + 184, cy + 223, fontSpec(13.5), '#4ade80');

  const items = [['KNIVES DODGED', String(stats.knivesDodged), '#0f766e'], ['OVENS VAULTED', String(stats.ovensVaulted), '#c2410c'], ['HARVEST LOOT', String(stats.cornCollected), '#ca8a04'], ['DECOYS LURED', String(stats.decoysUsed), '#15803d'], ['MAX COMBO', `x${stats.maxCombo}`, '#b91c1c'], ['ESCAPE TIME', formatClockTime(stats.elapsedSec), '#4338ca']];
  items.forEach(([lbl, val, col], i) => {
    const tx = cx + 22 + (i % 3) * 192; const ty = cy + 252 + Math.floor(i / 3) * 82;
    drawPill(ctx, tx, ty, 180, 70, 11, '#fffaf0', '#c8a675', 2.2);
    ctx.fillStyle = col; ctx.fillRect(tx + 10, ty + 10, 6, 50);
    drawText(ctx, lbl, tx + 24, ty + 26, fontSpec(10.5), '#6b4226');
    drawText(ctx, val, tx + 24, ty + 57, fontSpec(26), PALETTE.ink);
  });

  STAGES.forEach((st, i) => {
    const ok = esc || state.stageIndex > i; const sx = cx + 22 + i * 143;
    drawPill(ctx, sx, cy + 422, 135, 34, 8, ok ? '#166534' : '#78350f', PALETTE.ink, 2);
    drawText(ctx, `${ok ? '★' : '•'} ${st.shortName}`, sx + 67.5, cy + 443, fontSpec(10.5), ok ? '#fef08a' : '#e7d2b4', 'center');
  });

  const my = cy + 468;
  drawPill(ctx, cx + 22, my, cw - 44, 78, 11, '#281409', '#c98229', 2.2);
  drawText(ctx, 'BARN PERKS DRAFTED', cx + 36, my + 21, fontSpec(10), '#e8d0a4');
  const perks = (activePerks || []).map((id) => BARN_PERKS.find((p) => p.id === id)).filter(Boolean);
  if (perks.length) {
    perks.slice(0, 3).forEach((p, i) => {
      drawPill(ctx, cx + 36 + i * 178, my + 28, 168, 22, 6, p.color);
      drawText(ctx, `★ ${p.name}`, cx + 120 + i * 178, my + 43, fontSpec(10), '#fffbeb', 'center');
    });
  } else drawText(ctx, 'CLASSIC UNASSISTED ESCAPE', cx + 36, my + 44, fontSpec(11.5), '#fde68a');
  drawText(ctx, `ESCAPE FEATS EARNED: ${(records?.unlockedFeats || []).length} / ${ESCAPE_FEATS.length}  ·  TOTAL ESCAPES: ${records?.escapes ?? 0}`, cx + 36, my + 68, fontSpec(11), '#4ade80');

  buttons.drawButton(ctx, 'end-restart', cx + 26, cy + 566, 266, 58, 'PLAY AGAIN  (R)', 'primary', hoveredId, 'restart');
  buttons.drawButton(ctx, 'end-stages', cx + 316, cy + 566, 266, 58, 'STAGE SELECT', 'secondary', hoveredId, 'title');
  ctx.restore();
}
