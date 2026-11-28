/**
 * Between-Stage BARN REFIT — PICK 1 OF 3 Tactical Screen (Shot 3):
 * Live Cider Barn stealth vignette bay + 6-Stage Escape Route + 3 Refit Cards (with X→Y/6 synergy preview) + Next Stage Intel.
 */

import { circ, lgrad, rr, SANS, SERIF, txt, wrapTxt } from '../art/canvas-helpers.js';
import { drawFarmerJed, drawTurkeyCharacter } from '../art/character-sprites.js';
import { drawHidingSpot, drawPickupsAndDecoys } from '../art/hazard-art.js';
import { drawVolumetricVisionCone } from '../art/lighting-fx.js';
import { countSynergies, SYNERGY_SETS } from '../meta/barn-refits.js';
import { GAME_HEIGHT, GAME_WIDTH, PALETTE } from '../sim/constants.js';
import { getNextStageIntel } from '../sim/route-planner.js';
import { CAMPAIGN_STAGES } from '../stages/campaign-stages.js';

function drawEmblem(ctx, icon, cx, cy, col) {
  ctx.save(); ctx.translate(cx, cy);
  circ(ctx, 0, 0, 28, '#26140b', col, 3);
  ctx.fillStyle = '#fef08a'; ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 2.4;
  if (icon === 'dash' || icon === 'glide' || icon === 'jump') {
    ctx.beginPath(); ctx.ellipse(0, 2, 16, 8, -0.45, 0, Math.PI * 2); ctx.fill();
  } else if (icon === 'decoy' || icon === 'gambit') {
    circ(ctx, 0, 0, 6, '#fef08a');
    ctx.beginPath(); ctx.arc(0, 0, 13, -0.8, 0.8); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 19, -0.9, 0.9); ctx.stroke();
  } else if (icon === 'oven') {
    ctx.fillStyle = '#f97316';
    ctx.beginPath(); ctx.moveTo(0, -16); ctx.quadraticCurveTo(14, -2, 10, 12); ctx.quadraticCurveTo(0, 18, -10, 12); ctx.quadraticCurveTo(-14, -2, 0, -16); ctx.fill();
  } else {
    ctx.fillStyle = '#2dd4bf';
    ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(13, -6); ctx.lineTo(10, 9); ctx.lineTo(0, 16); ctx.lineTo(-10, 9); ctx.lineTo(-13, -6); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

function drawBarnStealthBay(ctx, state, bx, by, bw, bh) {
  ctx.save();
  ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 12); ctx.clip();
  ctx.fillStyle = lgrad(ctx, bx, by, bx, by + bh, [[0, '#5a2e16'], [0.7, '#7c3f1d'], [1, '#3b1c0c']]);
  ctx.fillRect(bx, by, bw, bh);
  ctx.fillStyle = lgrad(ctx, bx + 180, by, bx + 60, by + bh, [[0, 'rgba(254,224,132,0.34)'], [1, 'rgba(254,224,132,0)']]);
  ctx.beginPath(); ctx.moveTo(bx + 160, by); ctx.lineTo(bx + 260, by); ctx.lineTo(bx + 120, by + bh); ctx.lineTo(bx + 10, by + bh); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#472410'; ctx.fillRect(bx, by + bh - 34, bw, 34);

  ctx.save(); ctx.translate(bx, by + bh - 660);
  const jed = { x: 455, y: 640, facing: 1, state: 'search', active: true, visionRange: 250, visionHalfAngle: 0.36, alertRatio: 0.48, strideCycle: state.clock * 4 };
  drawVolumetricVisionCone(ctx, jed);
  drawTurkeyCharacter(ctx, { x: 191, y: 640, facing: 1, onGround: true, runCycle: 0, wingPhase: state.clock * 4, build: state.build }, true, state.clock);
  drawHidingSpot(ctx, { x: 145, y: 564, w: 92, h: 76, kind: 'barrel' }, true, false, state.clock);
  drawFarmerJed(ctx, jed, state.clock);
  drawPickupsAndDecoys(ctx, [], [{ x: 615, y: 616, life: 2.4, pulse: state.clock * 4 }], state.clock);
  ctx.restore();
  ctx.restore();

  rr(ctx, bx, by, bw, bh, 12, null, PALETTE.gold, 2.5);
  rr(ctx, bx + 10, by + 8, 360, 24, 6, 'rgba(22,12,7,0.88)');
  txt(ctx, `SAFE COVER BREATHER · SCORE ${state.score.toLocaleString()} · SEED #${state.seed}`, bx + 20, by + 24, 11, '#bbf7d0');
}

export function renderRefitDraftOverlay(ctx, state, buttons, hoveredId) {
  buttons.clear();
  const { stageIndex, perkChoices, activePerks } = state;
  const nextMeta = CAMPAIGN_STAGES[stageIndex] || CAMPAIGN_STAGES[0];
  const intel = getNextStageIntel(nextMeta), syn = countSynergies(activePerks), cx = GAME_WIDTH * 0.5;

  ctx.fillStyle = 'rgba(16,9,5,0.44)'; ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  rr(ctx, cx - 310, 18, 620, 78, 12, '#24130a', PALETTE.gold, 3.5);
  txt(ctx, 'BARN REFIT', cx, 56, 34, PALETTE.gold, 'center', SERIF);
  rr(ctx, cx - 116, 65, 232, 24, 11, '#b91c1c');
  txt(ctx, 'PICK 1 OF 3 TACTICAL UPGRADES', cx, 81, 12.5, '#fffbeb', 'center');

  drawBarnStealthBay(ctx, state, 286, 110, 708, 188);

  // LEFT: ESCAPE ROUTE
  rr(ctx, 24, 110, 244, 650, 12, 'rgba(246,235,212,0.96)', PALETTE.brass, 2.5);
  rr(ctx, 25, 111, 242, 34, [10, 10, 0, 0], '#2b180e');
  txt(ctx, `ESCAPE ROUTE  (${stageIndex}/6)`, 38, 133, 13, '#fef3c7');
  CAMPAIGN_STAGES.forEach((st, i) => {
    const sy = 158 + i * 96, done = i < stageIndex, nxt = i === stageIndex;
    rr(ctx, 36, sy, 220, 84, 8, nxt ? '#fef3c7' : done ? '#dcfce7' : '#eadbc0', nxt ? '#d97706' : done ? '#15803d' : '#c4aa82', nxt ? 2.5 : 1.5);
    txt(ctx, done ? `✓ STAGE ${st.index} CLEARED` : nxt ? `▶ STAGE ${st.index} NEXT` : `STAGE ${st.index}`, 46, sy + 20, 10.5, done ? '#15803d' : nxt ? '#b91c1c' : '#78512a');
    txt(ctx, st.shortName, 46, sy + 44, 15, '#211108', 'left', SERIF);
    txt(ctx, st.subtitle, 46, sy + 66, 11, '#5c3c24', 'left', SANS, 'bold');
  });

  // CENTER: 3 REFIT CARDS
  const cardX0 = cx - (3 * 224 + 32) * 0.5, cardY = 312;
  perkChoices.forEach((r, i) => {
    const sInfo = SYNERGY_SETS[r.set], x = cardX0 + i * 240, id = `refit-${r.id}`, hov = hoveredId === id;
    buttons.register(id, x, cardY, 224, 448, `pickPerk:${r.id}`);
    rr(ctx, x, cardY, 224, 448, 14, hov ? '#fffbeb' : '#f6ebd4', hov ? '#fef08a' : sInfo.color, hov ? 4 : 3);
    rr(ctx, x + 1, cardY + 1, 222, 34, [12, 12, 0, 0], sInfo.color);
    txt(ctx, `${sInfo.label} · ${syn[r.set]}→${syn[r.set] + 1}/6`, x + 112, cardY + 23, 12, '#fffbeb', 'center');
    drawEmblem(ctx, r.icon, x + 112, cardY + 86, sInfo.color);
    txt(ctx, r.name, x + 112, cardY + 144, 17, '#211108', 'center', SERIF);
    rr(ctx, x + 24, cardY + 158, 176, 28, 8, '#24130a');
    txt(ctx, r.stat, x + 112, cardY + 177, 12.5, '#fef08a', 'center');
    wrapTxt(ctx, r.desc, x + 112, cardY + 218, 194, 20, 12.5, '#4f3524', 'center');
    rr(ctx, x + 14, cardY + 308, 196, 44, 7, '#e5d4b2');
    txt(ctx, `2-SET: ${sInfo.bonus2}`, x + 112, cardY + 326, 10.5, '#5c3c24', 'center', SANS, 'bold');
    txt(ctx, `4-SET: ${sInfo.bonus4}`, x + 112, cardY + 343, 10.5, '#5c3c24', 'center', SANS, 'bold');
    rr(ctx, x + 18, cardY + 372, 188, 52, 9, lgrad(ctx, 0, cardY + 372, 0, cardY + 424, [[0, hov ? '#fef08a' : '#f5be41'], [1, '#d97706']]), '#211108', 2);
    txt(ctx, `EQUIP REFIT  [${i + 1}]`, x + 112, cardY + 404, 15, '#1c0e06', 'center');
  });

  // RIGHT: NEXT STAGE INTEL & SYNERGY SETS
  rr(ctx, 1012, 110, 244, 650, 12, 'rgba(246,235,212,0.96)', PALETTE.brass, 2.5);
  rr(ctx, 1013, 111, 242, 34, [10, 10, 0, 0], '#7f1d1d');
  txt(ctx, 'NEXT STAGE INTEL', 1026, 133, 13, '#fffbeb');
  txt(ctx, `STAGE ${nextMeta.index}: ${nextMeta.shortName}`, 1026, 174, 17, '#211108', 'left', SERIF);
  txt(ctx, `HUNTERS: ${intel.hunters}`, 1026, 196, 11, '#991b1b');
  let iy = 226;
  for (const note of intel.threats) iy = wrapTxt(ctx, `• ${note}`, 1026, iy, 218, 17, 11.5, '#4f3524') + 6;

  ctx.fillStyle = '#2b180e'; ctx.fillRect(1024, 376, 220, 26);
  txt(ctx, `ACTIVE SYNERGIES (${activePerks.length}/18)`, 1034, 393, 11.5, '#fef08a');
  [SYNERGY_SETS.plumage, SYNERGY_SETS.shadow, SYNERGY_SETS.trickery].forEach((sObj, idx) => {
    const sy = 418 + idx * 88;
    rr(ctx, 1024, sy, 220, 74, 8, '#eadbc0', sObj.color, 1.8);
    txt(ctx, `${sObj.label}  ${syn[sObj.id]}/6`, 1034, sy + 22, 13, sObj.color);
    txt(ctx, `2pc: ${sObj.bonus2}`, 1034, sy + 43, 10.5, '#4f3524', 'left', SANS, 'bold');
    txt(ctx, `4pc: ${sObj.bonus4}`, 1034, sy + 61, 10.5, '#4f3524', 'left', SANS, 'bold');
  });
  rr(ctx, 1024, 696, 220, 46, 8, '#2b180e');
  txt(ctx, 'PRESS [1] [2] [3] OR CLICK CARD', 1134, 724, 11, '#fde68a', 'center');
}
