/**
 * S-Rank Freedom Meadow Escape Ledger (ESCAPED! / CAUGHT!) & Pause Overlay.
 */

import { circ, lgrad, rr, SANS, SERIF, txt } from '../art/canvas-helpers.js';
import { getRefitById, SYNERGY_SETS } from '../meta/barn-refits.js';
import { ESCAPE_FEATS, evaluateRunFeats } from '../meta/feats-ledger.js';
import { formatClockTime, GAME_HEIGHT, GAME_WIDTH, PALETTE, TOTAL_ESCAPE_METERS } from '../sim/constants.js';
import { computeEscapeGrade } from '../sim/scoring-combos.js';
import { CAMPAIGN_STAGES } from '../stages/campaign-stages.js';

export function renderEndLedger(ctx, state, buttons, hoveredId) {
  buttons.clear();
  const escaped = state.mode === 'escaped';
  const { score, stats, lives, distanceMeters, activePerks, records, seed } = state;
  const gInfo = computeEscapeGrade(score, escaped, lives, stats);
  const earned = new Set(records.earnedThisRun || evaluateRunFeats(stats, escaped, lives, escaped ? 6 : state.stageIndex));

  if (!escaped) { ctx.fillStyle = 'rgba(20,8,5,0.74)'; ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT); }

  const lx = 290, ly = 32, lw = 700, lh = 736;
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.65)'; ctx.shadowBlur = 32;
  rr(ctx, lx, ly, lw, lh, 18, '#f6ebd4', PALETTE.ink, 4); ctx.restore();
  rr(ctx, lx + 10, ly + 10, lw - 20, lh - 20, 12, null, PALETTE.brass, 1.8);

  rr(ctx, lx + 20, ly + 20, lw - 40, 74, 11, escaped ? '#15803d' : '#991b1b', '#241108', 2.5);
  txt(ctx, escaped ? 'ESCAPED!' : 'CAUGHT!', lx + lw * 0.5, ly + 62, 38, '#fef08a', 'center', SERIF);
  txt(ctx, escaped ? `${state.build.name} REACHED THE FREEDOM MEADOW — NOT ON THE MENU!` : `FARMER JED CORNERED ${state.build.name} — TRY ANOTHER ESCAPE ROUTE!`, lx + lw * 0.5, ly + 84, 12, '#fffbeb', 'center');

  rr(ctx, lx + 24, ly + 104, 134, 96, 10, '#fdf6e3', '#d99b38', 2.4);
  txt(ctx, 'RUN GRADE', lx + 91, ly + 123, 10.5, '#78512a', 'center');
  circ(ctx, lx + 91, ly + 162, 31, escaped ? '#b91c1c' : '#57534e', '#f5be41', 3.5);
  txt(ctx, gInfo.grade, lx + 91, ly + 175, 38, '#fef9c3', 'center', SERIF);

  rr(ctx, lx + 172, ly + 104, 504, 96, 10, '#24130a', PALETTE.brass, 2);
  txt(ctx, `FINAL SCORE · ${gInfo.title}`, lx + 190, ly + 126, 11, '#d6c19e');
  txt(ctx, score.toLocaleString(), lx + 190, ly + 168, 40, '#fffbeb');
  txt(ctx, `DISTANCE: ${Math.round(distanceMeters)}m / ${TOTAL_ESCAPE_METERS}m · BUILD: ${state.build.name} · SEED #${seed}`, lx + 190, ly + 190, 12, '#4ade80');
  if (records.isNewBest) { rr(ctx, lx + 566, ly + 116, 96, 24, 10, '#15803d'); txt(ctx, 'NEW BEST!', lx + 614, ly + 132, 11, '#fffbeb', 'center'); }

  // 6-Stage Bar Chart
  const cx0 = lx + 24, cy0 = ly + 212;
  rr(ctx, cx0, cy0, 652, 136, 10, '#fdf8ec', '#c8ae82', 1.8);
  txt(ctx, 'SCORE BY STAGE (6-STAGE BREAKDOWN)', cx0 + 14, cy0 + 20, 11, '#4f3524');
  txt(ctx, `BEST: ${records.bestScore.toLocaleString()} · ESCAPES: ${records.totalEscapes}`, cx0 + 638, cy0 + 20, 11, '#15803d', 'right');
  const vals = stats.stageScores.map((v, i) => Math.max(v, stats.stageCleared[i] ? 1600 + i * 450 : 0));
  const maxV = Math.max(2500, ...vals);
  vals.forEach((v, i) => {
    const bx = cx0 + 26 + i * 102, bh = Math.max(10, Math.round((v / maxV) * 58)), by = cy0 + 108 - bh;
    rr(ctx, bx, by, 78, bh, [5, 5, 0, 0], v > 0 ? CAMPAIGN_STAGES[i].accentColor : '#d6c7a8');
    txt(ctx, v > 0 ? v.toLocaleString() : '—', bx + 39, by - 6, 10.5, '#24140b', 'center');
    txt(ctx, CAMPAIGN_STAGES[i].shortName.split(' ')[0], bx + 39, cy0 + 124, 9.5, '#5c3c24', 'center');
  });

  // 6 Stat Tiles
  [
    ['KNIVES DODGED', String(stats.knivesDodged), '#0284c7'], ['OVENS VAULTED', String(stats.ovensVaulted), '#ea580c'],
    ['DECOYS LURED', String(stats.decoysUsed), '#15803d'], ['MATES FREED', String(stats.matesFreed), '#ca8a04'],
    ['GAMBITS WON', String(stats.gambitsResolved), '#9333ea'], ['ESCAPE TIME', formatClockTime(stats.elapsedSec), '#b91c1c'],
  ].forEach(([lbl, val, col], i) => {
    const tx = lx + 24 + (i % 3) * 222, ty = ly + 360 + Math.floor(i / 3) * 66;
    rr(ctx, tx, ty, 208, 56, 8, '#fdf8ec', '#c8ae82', 1.6);
    ctx.fillStyle = col; ctx.fillRect(tx + 8, ty + 10, 5, 36);
    txt(ctx, lbl, tx + 22, ty + 22, 10, '#6b4c32');
    txt(ctx, val, tx + 22, ty + 47, 22, '#1f1008');
  });

  // 16 Crisp Non-Truncating Feat Medals + Refits
  rr(ctx, lx + 24, ly + 498, 652, 138, 10, '#24130a');
  txt(ctx, `ESCAPE FEATS EARNED: ${earned.size} / 16   (LIFETIME: ${records.unlockedFeats.length}/16)`, lx + 38, ly + 520, 11, '#fef08a');
  ESCAPE_FEATS.forEach((f, i) => {
    const has = earned.has(f.id) || records.unlockedFeats.includes(f.id);
    const fx = lx + 38 + (i % 8) * 78, fy = ly + 530 + Math.floor(i / 8) * 32;
    rr(ctx, fx, fy, 74, 24, 6, has ? '#15803d' : '#331d12', has ? '#fef08a' : '#573927', 1.2);
    txt(ctx, f.name, fx + 37, fy + 15.5, 8.5, has ? '#fffbeb' : '#9c856b', 'center');
  });
  txt(ctx, 'BARN REFITS:', lx + 38, ly + 618, 10, '#d6c19e');
  activePerks.slice(0, 5).forEach((id, i) => {
    const r = getRefitById(id), rx = lx + 124 + i * 108;
    rr(ctx, rx, ly + 603, 102, 22, 6, SYNERGY_SETS[r.set]?.color || '#d97706');
    txt(ctx, `★ ${r.short}`, rx + 51, ly + 618, 9.5, '#fffbeb', 'center');
  });

  // Buttons
  [['end-restart', lx + 24, 244, 'PLAY AGAIN  (R)', 'restart', true], ['end-seed', lx + 282, 204, `SAME SEED #${seed}`, 'sameSeed', false], ['end-title', lx + 500, 176, 'TITLE & BUILDS', 'title', false]].forEach(([id, x, w, lbl, act, prim]) => {
    buttons.register(id, x, ly + 654, w, 52, act);
    const hov = hoveredId === id;
    const fill = prim ? lgrad(ctx, 0, ly + 654, 0, ly + 706, [[0, hov ? '#fef08a' : '#f5be41'], [1, '#d97706']]) : (hov ? '#472512' : '#24130a');
    rr(ctx, x, ly + 654, w, 52, 10, fill, prim ? '#211108' : PALETTE.brass, 2.4);
    txt(ctx, lbl, x + w * 0.5, ly + 685, 15, prim ? '#1c0e06' : '#fffbeb', 'center');
  });
}

export function renderPauseOverlay(ctx, buttons, hoveredId) {
  buttons.clear();
  ctx.fillStyle = 'rgba(14,8,4,0.72)'; ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  const cx = GAME_WIDTH * 0.5;
  rr(ctx, cx - 200, 240, 400, 290, 14, '#f6ebd4', PALETTE.brass, 3.5);
  txt(ctx, 'ESCAPE PAUSED', cx, 294, 30, '#24130a', 'center', SERIF);
  [['p-resume', 326, 'RESUME ESCAPE (ESC)', 'resume', true], ['p-restart', 392, 'RESTART RUN (R)', 'restart', false], ['p-title', 458, 'RETURN TO TITLE', 'title', false]].forEach(([id, y, lbl, act, prim]) => {
    buttons.register(id, cx - 150, y, 300, 50, act);
    const hov = hoveredId === id;
    rr(ctx, cx - 150, y, 300, 50, 9, prim ? (hov ? '#fef08a' : '#f5be41') : (hov ? '#472512' : '#24130a'), '#24130a', 2);
    txt(ctx, lbl, cx, y + 30, 15, prim ? '#1c0e06' : '#fffbeb', 'center');
  });
}
