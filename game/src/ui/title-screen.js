/**
 * Illustrated Storybook Title Screen for GOBBLE BREAK v2:
 * hand-crafted autumn woodcut crest with maple leaf & wheat flourishes,
 * 4-stage selector, PLAY ESCAPE CTA, unobstructed live chase panorama & unified footer.
 */

import { drawOval, drawPill, drawText, fontSpec, getSurfaceTextures, linGrad } from '../art/surface-textures.js';
import { ESCAPE_FEATS } from '../meta/feats-records.js';
import { GAME_HEIGHT, GAME_WIDTH, PALETTE, STAGES } from '../sim/constants.js';

function drawAutumnFlourish(ctx, x, y, dir) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
  ctx.strokeStyle = '#f6bd42'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(0, 12); ctx.quadraticCurveTo(22, -6, 48, -22); ctx.stroke();
  for (let i = 0; i < 4; i++) drawOval(ctx, 14 + i * 9, -2 - i * 5, 6, 2.8, '#fde047', null, -0.8);
  for (const [lx, ly, rx, ry, rot, col] of [[8, 6, 15, 9, -0.4, '#b91c1c'], [22, 16, 13, 8, 0.3, '#ea580c'], [-4, -8, 12, 7, -0.9, '#f59e0b']]) {
    drawOval(ctx, lx, ly, rx, ry, col, '#24140c', rot, 1.6);
  }
  ctx.restore();
}

export function renderTitleScreen(ctx, state, buttons, hoveredId) {
  buttons.clear();
  const tex = getSurfaceTextures(ctx);
  ctx.save();

  ctx.fillStyle = linGrad(ctx, 0, 0, 0, GAME_HEIGHT, [[0, 'rgba(24,11,5,0.78)'], [0.42, 'rgba(24,11,5,0.28)'], [0.62, 'rgba(24,11,5,0.06)'], [0.84, 'rgba(24,11,5,0.24)'], [1, 'rgba(18,8,3,0.92)']]);
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  // Scrolled crimson ribbon tails behind crest
  ctx.fillStyle = '#8c1914'; ctx.strokeStyle = '#24140c'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(192, 60); ctx.lineTo(148, 72); ctx.lineTo(166, 98); ctx.lineTo(148, 124); ctx.lineTo(192, 134); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1088, 60); ctx.lineTo(1132, 72); ctx.lineTo(1114, 98); ctx.lineTo(1132, 124); ctx.lineTo(1088, 134); ctx.closePath(); ctx.fill(); ctx.stroke();

  drawPill(ctx, 194, 20, 892, 146, 22, linGrad(ctx, 200, 20, 200, 166, [[0, '#5a230f'], [0.55, '#381609'], [1, '#200c05']]), '#f6bd42', 4.5);
  drawPill(ctx, 206, 31, 868, 124, 15, null, 'rgba(246,189,66,0.44)', 1.8);
  drawAutumnFlourish(ctx, 246, 86, 1); drawAutumnFlourish(ctx, 1034, 86, -1);

  drawPill(ctx, 514, 10, 252, 26, 10, '#f6bd42', '#24140c', 2.4);
  drawText(ctx, 'EDITION II · NOT ON THE MENU', 640, 28, fontSpec(11.5), '#221006', 'center');

  ctx.textAlign = 'center'; ctx.font = fontSpec(72, true); ctx.lineWidth = 9; ctx.strokeStyle = '#160803';
  ctx.strokeText('GOBBLE BREAK', 640, 102);
  ctx.fillStyle = linGrad(ctx, 0, 42, 0, 108, [[0, '#fff7c2'], [0.52, '#f6bd42'], [1, '#d95b14']]);
  ctx.fillText('GOBBLE BREAK', 640, 102);

  drawPill(ctx, 344, 118, 592, 32, 11, '#a61c17', '#fde68a', 2.4);
  drawText(ctx, 'GREAT THANKSGIVING ESCAPE · 4 STAGES · STEALTH & CHASE', 640, 139, fontSpec(15), '#fffbeb', 'center');

  const cw = 268; const sx = (GAME_WIDTH - (cw * 4 + 48)) * 0.5;
  STAGES.forEach((st, i) => {
    const cx = sx + i * (cw + 16); const sel = state.selectedStage === i; const id = `title-stage-${i}`;
    buttons.register(id, cx, 184, cw, 106, `selectStage:${i}`);
    drawPill(ctx, cx, 184, cw, 106, 13, sel ? tex.parchment : 'rgba(34,17,9,0.92)', sel || hoveredId === id ? '#f6bd42' : '#8d481b', sel ? 4 : 2.2);
    drawPill(ctx, cx + 12, 196, 74, 22, 6, st.accentColor);
    drawText(ctx, `STAGE ${st.index}`, cx + 49, 211, fontSpec(11.5), '#fffbeb', 'center');
    drawText(ctx, `${st.startMeter}–${st.endMeter}m`, cx + cw - 12, 211, fontSpec(12, false, 800), sel ? '#78350f' : '#fde68a', 'right');
    drawText(ctx, st.name, cx + 12, 246, fontSpec(18.5, true), sel ? PALETTE.ink : '#fffbeb');
    drawText(ctx, st.subtitle, cx + 12, 271, fontSpec(12.5, false, 700), sel ? '#5c3118' : '#e6cfa8');
  });

  buttons.drawButton(ctx, 'title-play', 420, 310, 440, 60, 'PLAY ESCAPE  (SPACE / CLICK)', 'primary', hoveredId, 'startGame');
  buttons.drawButton(ctx, 'title-mute', 878, 317, 144, 46, state.muted ? 'AUDIO: OFF' : 'AUDIO: ON', 'secondary', hoveredId, 'toggleMute');

  const rec = state.records ?? { bestScore: 0, escapes: 0, unlockedFeats: [] };
  drawPill(ctx, 84, 642, 1112, 140, 15, 'rgba(24,12,6,0.95)', '#c98229', 2.8);
  drawText(ctx, `BEST ESCAPE: ${rec.bestScore > 0 ? rec.bestScore.toLocaleString('en-US') : 'NEW RUN'}`, 108, 670, fontSpec(14), '#fde68a');
  drawText(ctx, `ESCAPES: ${rec.escapes}`, 328, 670, fontSpec(14), '#4ade80');
  drawText(ctx, `FEATS: ${rec.unlockedFeats.length}/${ESCAPE_FEATS.length}`, 456, 670, fontSpec(14), '#fbbf24');

  ESCAPE_FEATS.forEach((f, i) => {
    const ok = rec.unlockedFeats.includes(f.id); const fx = 556 + i * 103;
    drawPill(ctx, fx, 653, 97, 24, 6, ok ? '#166534' : '#331b0e', ok ? '#4ade80' : '#78350f', 1.6);
    drawText(ctx, `${ok ? '★' : '☆'} ${f.label.split(' ')[0]}`, fx + 48.5, 669, fontSpec(9.5), ok ? '#fef08a' : '#c8a675', 'center');
  });

  ctx.fillStyle = 'rgba(201,130,41,0.38)'; ctx.fillRect(104, 686, 1072, 1.5);
  [['WASD / ARROWS', 'Run & Dodge'], ['SPACE / W', 'Jump & Flutter Glide'], ['SHIFT / R-CLICK', 'Feather Dash Burst'], ['E / S / DOWN', 'Hide in Cover'], ['Q / L-CLICK', 'Aimed Cluck Decoy']].forEach(([k, d], i) => {
    const x = 106 + i * 216;
    drawPill(ctx, x, 698, 202, 68, 9, '#3a1f10', '#8f471a', 2);
    drawText(ctx, k, x + 101, 722, fontSpec(13.5), '#fef08a', 'center');
    drawText(ctx, d, x + 101, 748, fontSpec(12.5, false, 700), '#f5e6cc', 'center');
  });
  ctx.restore();
}
