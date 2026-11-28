/**
 * Illustrated Woodcut & Parchment Title Screen for GOBBLE BREAK III.
 */

import { circ, lgrad, rr, SANS, SERIF, txt } from '../art/canvas-helpers.js';
import { TURKEY_BUILDS } from '../meta/turkey-builds.js';
import { GAME_WIDTH, PALETTE } from '../sim/constants.js';
import { CAMPAIGN_STAGES } from '../stages/campaign-stages.js';

export function renderTitleScreen(ctx, state, buttons, hoveredId) {
  buttons.clear();
  const { selectedStage, selectedBuildId, records, seed, muted } = state;
  const cx = GAME_WIDTH * 0.5;

  ctx.fillStyle = lgrad(ctx, 0, 0, 0, 500, [[0, 'rgba(20,10,5,0.78)'], [0.75, 'rgba(20,10,5,0.34)'], [1, 'rgba(20,10,5,0)']]);
  ctx.fillRect(0, 0, GAME_WIDTH, 500);

  // Crest & ribbons
  ctx.fillStyle = '#7f1d1d';
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(cx + s * 430, 32); ctx.lineTo(cx + s * 388, 32); ctx.lineTo(cx + s * 388, 122); ctx.lineTo(cx + s * 430, 122); ctx.lineTo(cx + s * 410, 77); ctx.closePath(); ctx.fill();
  }
  rr(ctx, cx - 394, 20, 788, 118, 16, '#24130a', PALETTE.gold, 4);
  rr(ctx, cx - 128, 8, 256, 24, 12, PALETTE.gold);
  txt(ctx, 'EDITION III · NOT ON THE MENU', cx, 24, 11.5, '#241108', 'center');

  ctx.font = `900 56px ${SERIF}`; ctx.textAlign = 'center'; ctx.lineWidth = 7; ctx.strokeStyle = '#140904'; ctx.strokeText('GOBBLE BREAK', cx, 92);
  ctx.fillStyle = lgrad(ctx, 0, 44, 0, 96, [[0, '#fef9c3'], [0.55, '#f5be41'], [1, '#d97706']]); ctx.fillText('GOBBLE BREAK', cx, 92);
  rr(ctx, cx - 290, 104, 580, 24, 12, '#991b1b', '#fde68a', 1.4);
  txt(ctx, 'THE GREAT THANKSGIVING ESCAPE · 3-TIER STEALTH, CHASE & GAMBITS', cx, 120, 12, '#fffbeb', 'center');

  // 6-Stage Campaign Route Strip
  const stX0 = (GAME_WIDTH - (6 * 192 + 50)) * 0.5;
  CAMPAIGN_STAGES.forEach((s, i) => {
    const x = stX0 + i * 202, y = 152, sel = selectedStage === i, hov = hoveredId === `stage-${i}`;
    buttons.register(`stage-${i}`, x, y, 192, 72, `selectStage:${i}`);
    rr(ctx, x, y, 192, 72, 9, sel ? '#f6ebd4' : hov ? '#382012' : 'rgba(28,16,10,0.92)', sel ? PALETTE.gold : s.accentColor, sel ? 3 : 1.8);
    rr(ctx, x + 8, y + 8, 56, 17, 5, s.accentColor);
    txt(ctx, `STAGE ${s.index}`, x + 36, y + 20, 9.5, '#fffbeb', 'center');
    txt(ctx, `${s.startMeter}–${s.endMeter}m`, x + 184, y + 20, 9.5, sel ? '#78512a' : '#d6c19e', 'right', SANS, 'bold');
    txt(ctx, s.shortName, x + 10, y + 44, 13, sel ? '#211108' : '#fef3c7', 'left', SERIF);
    txt(ctx, s.subtitle, x + 10, y + 61, 10, sel ? '#5c3c24' : '#d6c19e', 'left', SANS, 'bold');
  });

  // 3 Playable Turkey Builds
  const bX0 = (GAME_WIDTH - (3 * 286 + 32)) * 0.5;
  TURKEY_BUILDS.forEach((b, i) => {
    const x = bX0 + i * 302, y = 238, sel = selectedBuildId === b.id, hov = hoveredId === `build-${b.id}`;
    buttons.register(`build-${b.id}`, x, y, 286, 78, `selectBuild:${b.id}`);
    rr(ctx, x, y, 286, 78, 10, sel ? '#f6ebd4' : hov ? '#361f12' : 'rgba(26,15,10,0.92)', sel ? PALETTE.gold : b.accent, sel ? 3 : 1.8);
    circ(ctx, x + 34, y + 39, 22, b.colorBody, PALETTE.gold, 2);
    circ(ctx, x + 38, y + 32, 9, b.colorHead);
    ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.moveTo(x + 45, y + 30); ctx.lineTo(x + 54, y + 33); ctx.lineTo(x + 45, y + 36); ctx.closePath(); ctx.fill();
    txt(ctx, sel ? '★ SELECTED BUILD' : 'TURKEY BUILD', x + 66, y + 21, 10, b.accent);
    txt(ctx, `${b.name} · ${b.title}`, x + 66, y + 43, 15, sel ? '#211108' : '#fffbeb', 'left', SERIF);
    txt(ctx, b.tagline, x + 66, y + 63, 11, sel ? '#5c3c24' : '#d6c19e', 'left', SANS, 'bold');
  });

  // PLAY ESCAPE + AUDIO
  const playX = cx - 220, playY = 332;
  buttons.register('title-play', playX, playY, 350, 58, 'startGame');
  rr(ctx, playX, playY, 350, 58, 12, lgrad(ctx, 0, playY, 0, playY + 58, [[0, hoveredId === 'title-play' ? '#fef08a' : '#fcd34d'], [1, '#d97706']]), '#1a0c05', 3.5);
  txt(ctx, 'PLAY ESCAPE  (SPACE)', playX + 175, playY + 37, 22, '#1c0e06', 'center', SERIF);

  buttons.register('title-mute', playX + 364, playY + 5, 118, 48, 'toggleMute');
  rr(ctx, playX + 364, playY + 5, 118, 48, 10, hoveredId === 'title-mute' ? '#472512' : 'rgba(26,15,10,0.92)', PALETTE.brass, 2);
  txt(ctx, muted ? 'AUDIO: OFF' : 'AUDIO: ON', playX + 423, playY + 34, 13, '#fffbeb', 'center');

  // Bottom Scope & Records Bar (strictly separated left/right — ZERO text collision!)
  rr(ctx, 40, 680, GAME_WIDTH - 80, 108, 12, 'rgba(22,12,7,0.95)', PALETTE.brass, 2.4);
  txt(ctx, `BEST: ${records.bestScore.toLocaleString()}`, 60, 705, 12.5, '#f5be41');
  txt(ctx, `ESCAPES: ${records.totalEscapes}`, 215, 705, 12.5, '#4ade80');
  txt(ctx, `FEATS: ${records.unlockedFeats.length}/16`, 335, 705, 12.5, '#fef3c7');
  txt(ctx, `SEED #${seed}`, 455, 705, 12.5, '#fbbf24');
  txt(ctx, 'WASD MOVE · SPACE FLUTTER · SHIFT DASH · E HIDE · Q/CLICK DECOY · 1/2 GAMBIT', GAME_WIDTH - 60, 705, 11.5, '#e7d5b4', 'right', SANS, 'bold');

  const pX0 = (GAME_WIDTH - (6 * 186 + 50)) * 0.5;
  [
    ['6', 'ESCALATING STAGES', 'Coop Yard → Kitchen', '#d97706'],
    ['3', 'PURSUIT HUNTERS', 'Jed · Martha · Buster', '#b91c1c'],
    ['3', 'TURKEY BUILDS', 'Barnaby · Pip · Goliath', '#0284c7'],
    ['18', 'BARN REFITS', '3 Synergy Sets', '#15803d'],
    ['6', 'DINNER GAMBITS', 'Live [1]/[2] Choices', '#9333ea'],
    ['16', 'ESCAPE FEATS', 'S-Ledger & Seeds', '#ca8a04'],
  ].forEach(([num, lbl, sub, col], i) => {
    const px = pX0 + i * 196;
    rr(ctx, px, 718, 186, 58, 8, '#2d190f', col, 1.6);
    txt(ctx, num, px + 10, 755, 24, col, 'left', SERIF);
    txt(ctx, lbl, px + 44, 742, 10.5, '#fffbeb');
    txt(ctx, sub, px + 44, 761, 10, '#d6c19e', 'left', SANS, 'bold');
  });
}
