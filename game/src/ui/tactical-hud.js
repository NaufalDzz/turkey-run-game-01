/**
 * Tactical dark-walnut, brass & parchment Gameplay HUD (Top Bar, Left Rail, Right Rail, Bottom Console).
 */

import { lgrad, rr, SANS, SERIF, txt, wrapTxt } from '../art/canvas-helpers.js';
import { countSynergies, getRefitById, SYNERGY_SETS } from '../meta/barn-refits.js';
import { formatClockTime, GAME_WIDTH, PALETTE, PHYSICS, TOTAL_ESCAPE_METERS } from '../sim/constants.js';
import { getMomentumTier, MOMENTUM_TIERS } from '../sim/scoring-combos.js';
import { getElevationTier, getStealthStance } from '../sim/stealth-cover.js';

function panel(ctx, x, y, w, h, bg, border, hdr, hdrBg) {
  rr(ctx, x, y, w, h, 8, bg, border, 2);
  if (hdr) { rr(ctx, x + 1, y + 1, w - 2, 24, [7, 7, 0, 0], hdrBg); txt(ctx, hdr, x + 10, y + 17, 11, '#fef3c7'); }
}

function keycap(ctx, x, y, k, lbl) {
  ctx.font = `900 10px ${SANS}`;
  const kw = Math.max(22, ctx.measureText(k).width + 11);
  rr(ctx, x, y, kw, 18, 4, '#f6ebd4', '#78512a', 1.4);
  txt(ctx, k, x + kw * 0.5, y + 12.5, 10, '#1e110a', 'center');
  txt(ctx, lbl, x + kw + 5, y + 12.5, 10.5, '#e7d5b4', 'left', SANS, 'bold');
  return x + kw + ctx.measureText(lbl).width + 18;
}

export function renderGameplayHud(ctx, state, renderer, buttons, hoveredId) {
  buttons.clear();
  const { stage, turkey, hunters, minimap, goals, gambits, score, combo, lives, distanceMeters, dinnerTimer, seed, activePerks, muted, dialogue, turkeyBubble, mods } = state;
  const DK = 'rgba(24,15,10,0.92)', PR = 'rgba(246,235,212,0.95)';

  // 1. TOP COMMAND BAR
  ctx.fillStyle = 'rgba(20,12,8,0.96)'; ctx.fillRect(0, 0, GAME_WIDTH, 58);
  ctx.fillStyle = PALETTE.brass; ctx.fillRect(0, 56, GAME_WIDTH, 2);

  panel(ctx, 8, 6, 224, 44, DK, stage.meta.accentColor);
  txt(ctx, `STAGE ${stage.meta.index}/6 · ${state.build.name}`, 18, 22, 10, '#f5be41');
  txt(ctx, stage.meta.name, 18, 42, 15, '#fffbeb', 'left', SERIF);

  panel(ctx, 240, 6, 232, 44, DK, '#991b1b');
  txt(ctx, 'DINNER BELL', 250, 21, 9.5, '#fca5a5');
  txt(ctx, formatClockTime(dinnerTimer), 250, 44, 22, '#ef4444');
  const pct = Math.min(100, Math.round((distanceMeters / TOTAL_ESCAPE_METERS) * 100));
  txt(ctx, `ESCAPE ${pct}% (${Math.round(distanceMeters)}m)`, 324, 22, 10, '#e7d5b4', 'left', SANS, 'bold');
  rr(ctx, 324, 30, 136, 12, 6, '#331d12');
  rr(ctx, 324, 30, Math.max(8, 136 * (pct / 100)), 12, 6, lgrad(ctx, 324, 0, 460, 0, [[0, '#f59e0b'], [1, '#4ade80']]));

  const curTier = getMomentumTier(combo);
  panel(ctx, 480, 6, 308, 44, DK, curTier.color);
  MOMENTUM_TIERS.forEach((t, i) => {
    const sx = 486 + i * 75, act = t.mult === curTier.mult, pas = curTier.mult > t.mult;
    rr(ctx, sx, 12, 72, 32, 5, act ? t.color : pas ? '#573218' : '#261710');
    const c = act ? '#1a0e07' : pas ? '#fef3c7' : '#a89681';
    txt(ctx, t.label, sx + 36, 25, 9.5, c, 'center');
    txt(ctx, t.tag, sx + 36, 40, 12, c, 'center');
  });

  panel(ctx, 796, 6, 326, 44, DK, PALETTE.brass);
  txt(ctx, `SCORE · SEED #${seed}`, 808, 21, 9.5, '#e7d5b4', 'left', SANS, 'bold');
  txt(ctx, score.toLocaleString(), 808, 43, 20, '#fef0a8');
  txt(ctx, 'FEATHER LIVES', 964, 21, 9.5, '#e7d5b4', 'left', SANS, 'bold');
  const maxL = PHYSICS.maxLives + (state.build.bonusLife || 0);
  for (let i = 0; i < maxL; i++) {
    ctx.save(); ctx.translate(976 + i * 32, 36); ctx.rotate(-0.35);
    ctx.fillStyle = i < lives ? '#ef4444' : '#3a2316'; ctx.strokeStyle = i < lives ? '#fef08a' : '#573927'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(0, 0, 12, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (i < lives) { ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(4, 0, 2.6, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }

  for (const [id, x, w, act, lbl] of [['hud-mute', 1130, 66, 'toggleMute', muted ? 'MUTED' : 'SFX ON'], ['hud-pause', 1202, 70, 'pause', 'PAUSE']]) {
    buttons.register(id, x, 8, w, 40, act);
    const hov = hoveredId === id;
    rr(ctx, x, 8, w, 40, 7, hov ? '#4d2b16' : '#28170e', hov ? '#fef08a' : PALETTE.brass, 1.8);
    txt(ctx, lbl, x + w * 0.5, 32, 11, '#fffbeb', 'center');
  }

  // 2. LEFT RAIL (Goals, Minimap, Upper Portrait Shout — lower floor 100% open!)
  panel(ctx, 8, 66, 216, 170, PR, PALETTE.brass, `STAGE GOALS  ${goals.completedCount}/${goals.goals.length}`, '#3b1e0f');
  goals.goals.forEach((g, idx) => {
    const gy = 108 + idx * 26;
    rr(ctx, 18, gy - 11, 14, 14, 3, g.done ? '#15803d' : '#fffbeb', g.done ? '#14532d' : '#78512a', 1.6);
    if (g.done) { ctx.strokeStyle = '#fffbeb'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(21, gy - 4); ctx.lineTo(24, gy - 1); ctx.lineTo(29, gy - 8); ctx.stroke(); }
    txt(ctx, g.label, 38, gy, 11.5, g.done ? '#14532d' : '#24140b', 'left', SANS, 'bold');
    txt(ctx, `+${g.bonus}`, 214, gy, 9.5, g.done ? '#15803d' : '#854d0e', 'right');
  });

  panel(ctx, 8, 242, 216, 134, PR, PALETTE.brass, `ESCAPE ROUTE · ${minimap.remainingMeters}m →`, '#261710');
  const mx = 16, my = 272, mw = 200, mh = 78;
  rr(ctx, mx, my, mw, mh, 5, '#24160f');
  ctx.strokeStyle = 'rgba(246,235,212,0.14)'; ctx.beginPath(); ctx.moveTo(mx + 4, my + 25); ctx.lineTo(mx + mw - 4, my + 25); ctx.moveTo(mx + 4, my + 50); ctx.lineTo(mx + mw - 4, my + 50); ctx.stroke();
  for (const p of minimap.platforms) { ctx.fillStyle = p.tier === 3 ? '#b45309' : '#d99b38'; ctx.fillRect(mx + p.x * mw, my + p.y * mh, Math.max(8, p.w * mw), 3); }
  for (const o of minimap.ovens) { ctx.fillStyle = o.active ? '#f97316' : '#9a3412'; ctx.fillRect(mx + o.x * mw - 3, my + mh - 12, 8, 9); }
  for (const h of minimap.hideouts) { ctx.fillStyle = '#22c55e'; ctx.fillRect(mx + h.x * mw - 2, my + mh - 10, 6, 6); }
  ctx.fillStyle = '#fef08a'; ctx.fillRect(mx + minimap.goalX * mw - 3, my + 10, 6, mh - 14);
  for (const h of minimap.hunters) { ctx.fillStyle = h.id === 'buster' ? '#f59e0b' : '#ef4444'; ctx.beginPath(); ctx.arc(mx + h.x * mw, my + mh - 10, 4, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#38bdf8'; ctx.strokeStyle = '#fffbeb'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(mx + minimap.turkey.x * mw, my + minimap.turkey.y * mh, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  txt(ctx, '3 TIERS: FLOOR · COUNTER · RAFTERS', 16, 366, 9.5, '#4f3524', 'left', SANS, 'bold');

  if (dialogue && dialogue.timer > 0) {
    panel(ctx, 8, 384, 216, 86, PR, PALETTE.brass);
    renderer.drawPortrait(ctx, dialogue.role, 36, 427, 42);
    rr(ctx, 64, 392, 150, 18, 5, dialogue.role === 'turkey' ? '#15803d' : '#991b1b');
    txt(ctx, dialogue.speaker, 72, 405, 10, '#fffbeb');
    wrapTxt(ctx, `"${dialogue.line}"`, 64, 428, 148, 15, 11, '#24140b', 'left', SERIF, 'bold');
  }

  // 3. RIGHT RAIL (THE PURSUIT, LIVE GAMBIT, BARN REFITS)
  panel(ctx, 1056, 66, 216, 162, DK, '#991b1b', `THE PURSUIT · ${hunters.all.filter((h) => h.active).length} ACTIVE`, '#7f1d1d');
  hunters.all.forEach((h, i) => {
    const hy = 108 + i * 41, sc = !h.active ? '#57534e' : h.alertRatio > 0.62 ? '#ef4444' : h.alertRatio > 0.3 ? '#f59e0b' : '#22c55e';
    txt(ctx, h.name, 1066, hy, 11, h.active ? '#fffbeb' : '#857567');
    txt(ctx, h.statusLabel, 1262, hy, 10, sc, 'right');
    rr(ctx, 1066, hy + 6, 196, 8, 4, '#311d13');
    if (h.active) rr(ctx, 1066, hy + 6, Math.max(8, 196 * Math.max(0.18, h.alertRatio)), 8, 4, sc);
    txt(ctx, h.role, 1066, hy + 26, 10, '#e2d2b5', 'left', SANS, 'bold');
  });

  if (gambits.active) {
    const g = gambits.active;
    panel(ctx, 1056, 236, 216, 212, 'rgba(24,15,10,0.95)', '#f5be41', `YOUR CALL · ${g.title}`, '#991b1b');
    txt(ctx, g.prompt, 1066, 281, 11, '#f6ebd4', 'left', SANS, 'bold');
    [[g.opt1, 294, 'gambit-1', 'gambit:1'], [g.opt2, 368, 'gambit-2', 'gambit:2']].forEach(([opt, y, id, act]) => {
      buttons.register(id, 1064, y, 200, 64, act);
      const hov = hoveredId === id;
      rr(ctx, 1064, y, 200, 64, 7, hov ? '#4d2b16' : '#2b1a10', hov ? '#fef08a' : '#d99b38', 1.8);
      rr(ctx, 1072, y + 8, 22, 22, 5, '#f5be41');
      txt(ctx, opt.key, 1083, y + 24, 13, '#1b0f08', 'center');
      txt(ctx, opt.label, 1102, y + 24, 12, '#fffbeb');
      txt(ctx, opt.detail, 1072, y + 49, 10, '#e7d5b4', 'left', SANS, 'bold');
    });
  } else {
    panel(ctx, 1056, 236, 216, 152, PR, PALETTE.brass, gambits.lastOutcome ? 'GAMBIT RESOLVED!' : 'STAGE INTEL', '#3b1e0f');
    if (gambits.lastOutcome) {
      txt(ctx, `✓ ${gambits.lastOutcome.label}`, 1066, 282, 12, '#15803d');
      txt(ctx, 'Active escape surge engaged!', 1066, 306, 10.5, '#4f3524', 'left', SANS, 'bold');
      txt(ctx, 'Chain vaults & dodges for x8!', 1066, 326, 10.5, '#4f3524', 'left', SANS, 'bold');
    } else {
      txt(ctx, `• ${stage.meta.subtitle}`, 1066, 282, 11, '#24140b', 'left', SANS, 'bold');
      txt(ctx, `• Gambit in ${Math.max(0, Math.round((stage.meta.gambitTriggerX - turkey.x) / 10))}m`, 1066, 306, 11, '#7c2d12', 'left', SANS, 'bold');
      txt(ctx, '• Climb rafters to break scent', 1066, 328, 11, '#4f3524', 'left', SANS, 'bold');
      txt(ctx, '• Free coop mate on Tier 2', 1066, 350, 11, '#4f3524', 'left', SANS, 'bold');
    }
  }

  const ry0 = gambits.active ? 456 : 398;
  panel(ctx, 1056, ry0, 216, 694 - ry0, DK, PALETTE.brass, `BARN REFITS  ${activePerks.length}/18`, '#382012');
  const syn = countSynergies(activePerks);
  [SYNERGY_SETS.plumage, SYNERGY_SETS.shadow, SYNERGY_SETS.trickery].forEach((s, i) => {
    const sx = 1064 + i * 68, sy = ry0 + 34;
    rr(ctx, sx, sy, 64, 34, 5, '#29170e', syn[s.id] >= 2 ? s.color : '#573927', 1.5);
    txt(ctx, s.label, sx + 32, sy + 14, 9, s.color, 'center');
    txt(ctx, `${syn[s.id]}/6`, sx + 32, sy + 29, 12, '#fffbeb', 'center');
  });
  activePerks.slice(0, 6).forEach((id, i) => {
    const r = getRefitById(id), rx = i % 2 === 0 ? 1064 : 1166, ry = ry0 + 78 + Math.floor(i / 2) * 26;
    rr(ctx, rx, ry, 96, 21, 5, SYNERGY_SETS[r.set]?.color || '#d97706');
    txt(ctx, `★ ${r.short}`, rx + 48, ry + 14, 9.5, '#fffbeb', 'center');
  });
  // Active Set Bonus Payoff Box filling bottom of Barn Refits cleanly!
  const sbY = ry0 + 162;
  if (sbY + 64 <= 692) {
    rr(ctx, 1064, sbY, 200, 68, 6, '#26150d', '#78512a', 1.4);
    txt(ctx, 'ACTIVE SET BONUSES', 1072, sbY + 15, 9.5, '#f5be41');
    const lines = [];
    for (const s of [SYNERGY_SETS.plumage, SYNERGY_SETS.trickery, SYNERGY_SETS.shadow]) {
      if (syn[s.id] >= 2) lines.push([`✓ ${s.label} 2pc: ${s.bonus2}`, '#4ade80']);
    }
    if (!lines.length) lines.push(['Draft 2 of a set for bonus!', '#d6c19e']);
    lines.slice(0, 3).forEach(([t, c], idx) => txt(ctx, t, 1072, sbY + 31 + idx * 16, 9.5, c, 'left', SANS, 'bold'));
  }

  // 4. CENTER CALLOUTS (ZERO OVERLAP!)
  if (turkeyBubble && turkeyBubble.timer > 0) {
    const bx = Math.max(360, Math.min(820, turkey.x - state.cameraX + 128)), by = Math.max(274, Math.min(340, turkey.y - 88));
    rr(ctx, bx - 82, by - 16, 164, 30, 14, '#fffbeb', '#1f1008', 2.4);
    txt(ctx, turkeyBubble.text, bx, by + 3, 12.5, '#15803d', 'center');
  }
  if (combo >= 6) {
    ctx.save(); ctx.font = `900 32px ${SERIF}`; ctx.textAlign = 'right';
    ctx.lineWidth = 7; ctx.strokeStyle = '#241108'; ctx.strokeText('UNCARVED! x8', 1036, 686);
    ctx.fillStyle = lgrad(ctx, 0, 654, 0, 690, [[0, '#fef9c3'], [1, '#f59e0b']]); ctx.fillText('UNCARVED! x8', 1036, 686); ctx.restore();
  }

  // 5. BOTTOM CONSOLE
  ctx.fillStyle = 'rgba(20,12,8,0.96)'; ctx.fillRect(0, 702, GAME_WIDTH, 98);
  ctx.fillStyle = PALETTE.brass; ctx.fillRect(0, 702, GAME_WIDTH, 2);
  const stance = getStealthStance(turkey, stage.hidingSpots, mods?.coverRangeScale || 1);
  panel(ctx, 12, 710, 212, 54, DK, stance.color);
  rr(ctx, 20, 718, 86, 38, 6, stance.color); txt(ctx, stance.text, 63, 741, 11, '#fffbeb', 'center');
  txt(ctx, 'ELEVATION', 116, 731, 10, '#f5be41'); txt(ctx, getElevationTier(turkey).label, 116, 750, 12, '#fffbeb');

  const dPct = 1 - Math.min(1, turkey.dashCooldown / Math.max(0.1, PHYSICS.dashCooldown * (mods?.dashCdScale || 1)));
  const cPct = 1 - Math.min(1, turkey.cluckCooldown / Math.max(0.1, PHYSICS.cluckCooldown * (mods?.decoyCdScale || 1)));
  [
    [236, 332, 'FEATHER DASH', dPct >= 0.99 ? 'READY · I-FRAMES' : 'SHIFT / R-CLICK', dPct, '#f59e0b'],
    [580, 332, 'CLUCK DECOY', cPct >= 0.99 ? 'READY · LURES HUNTERS' : 'Q / L-CLICK AIM', cPct, '#22c55e'],
    [924, 344, 'WING FLUTTER', 'HOLD SPACE IN AIR', turkey.flutterStamina, '#38bdf8'],
  ].forEach(([x, w, lbl, sub, pv, col]) => {
    panel(ctx, x, 710, w, 54, DK, pv >= 0.99 ? col : '#573927');
    txt(ctx, lbl, x + 12, 728, 11.5, '#fef3c7'); txt(ctx, sub, x + w - 12, 728, 10, '#e2d2b5', 'right', SANS, 'bold');
    rr(ctx, x + 12, 738, w - 24, 14, 6, '#331d12'); rr(ctx, x + 12, 738, Math.max(8, (w - 24) * pv), 14, 6, col);
  });

  let kx = 18;
  for (const [k, l] of [['A/D', 'RUN'], ['SPACE/W', 'JUMP & FLUTTER'], ['SHIFT', 'FEATHER DASH'], ['E/S', 'HIDE / DROP'], ['Q/CLICK', 'AIMED DECOY'], ['1/2', 'CALL GAMBIT'], ['R', 'RESTART'], ['M', 'MUTE']]) {
    kx = keycap(ctx, kx, 773, k, l);
  }
}
