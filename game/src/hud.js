/**
 * Crisp 16:10 (1280x800) HUD, Title Screen, Stage Select, Pause Overlay,
 * Caught & Escaped Victory End Screens, Comic Portrait Dialogue Box,
 * and interactive mouse hit-box registry.
 */

import { drawRoundedRect } from './backdrop-art.js';
import { GAME_HEIGHT, GAME_WIDTH, PALETTE, PHYSICS, STAGES, TOTAL_ESCAPE_METERS } from './constants.js';
import { ESCAPE_FEATS } from './records.js';

export class HudOverlay {
  constructor() {
    this.buttons = [];
  }

  clearButtons() {
    this.buttons.length = 0;
  }

  registerButton(id, x, y, w, h, action) {
    this.buttons.push({ id, x, y, w, h, action });
  }

  hitTest(x, y) {
    for (let i = this.buttons.length - 1; i >= 0; i--) {
      const b = this.buttons[i];
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        return b;
      }
    }
    return null;
  }

  drawButton(ctx, id, x, y, w, h, label, style, hoveredId, action) {
    this.registerButton(id, x, y, w, h, action);
    const hovered = hoveredId === id;
    ctx.save();
    drawRoundedRect(ctx, x, y + 4, w, h, 11);
    ctx.fillStyle = 'rgba(20, 10, 4, 0.56)';
    ctx.fill();

    drawRoundedRect(ctx, x, hovered ? y - 1 : y, w, h, 11);
    if (style === 'primary') {
      const grad = ctx.createLinearGradient(x, y, x, y + h);
      grad.addColorStop(0, hovered ? '#fde047' : '#fbbf24');
      grad.addColorStop(1, hovered ? '#f59e0b' : '#d97706');
      ctx.fillStyle = grad;
    } else if (style === 'danger') {
      ctx.fillStyle = hovered ? '#ef4444' : '#b91c1c';
    } else {
      ctx.fillStyle = hovered ? '#4a2b18' : '#2f1b10';
    }
    ctx.fill();
    ctx.strokeStyle = style === 'primary' ? '#24140c' : '#f59e0b';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = style === 'primary' ? '#24140c' : '#fef3c7';
    ctx.font = `900 ${h >= 50 ? 21 : 15}px "Trebuchet MS", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + w * 0.5, (hovered ? y - 1 : y) + h * 0.52);
    ctx.restore();
  }

  // ------------------------------------------------------------------ ACTIVE GAMEPLAY HUD
  renderGameplayHud(ctx, state, renderer, hoveredId) {
    this.clearButtons();
    const { stage, turkey, cameraX, score, combo, lives, distanceMeters, muted, dialogue, turkeyBubble } = state;

    ctx.save();
    // 1. High-contrast Top HUD Header Bar (74px tall)
    ctx.fillStyle = 'rgba(32, 18, 10, 0.95)';
    ctx.fillRect(0, 0, GAME_WIDTH, 74);
    ctx.fillStyle = PALETTE.hudBorder;
    ctx.fillRect(0, 72, GAME_WIDTH, 3);

    // Stage badge
    drawRoundedRect(ctx, 14, 11, 266, 52, 10);
    ctx.fillStyle = '#3b2113';
    ctx.fill();
    ctx.strokeStyle = stage.meta.accentColor;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    ctx.fillStyle = '#fbbf24';
    ctx.font = '900 12px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`STAGE ${stage.meta.index}/3`, 26, 29);
    ctx.fillStyle = '#fffbeb';
    ctx.font = '900 18px "Trebuchet MS", sans-serif';
    ctx.fillText(stage.meta.name, 26, 52);

    // Escape Distance Progress Bar (0m -> 500m)
    const barX = 296;
    const barW = 358;
    ctx.fillStyle = '#fde68a';
    ctx.font = '900 14px "Trebuchet MS", sans-serif';
    ctx.fillText(`ESCAPE DISTANCE: ${Math.round(distanceMeters)}m / ${TOTAL_ESCAPE_METERS}m`, barX, 27);

    drawRoundedRect(ctx, barX, 36, barW, 22, 11);
    ctx.fillStyle = '#1a0f08';
    ctx.fill();
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    const pct = Math.max(0, Math.min(1, distanceMeters / TOTAL_ESCAPE_METERS));
    const fillGrad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
    fillGrad.addColorStop(0, '#f59e0b');
    fillGrad.addColorStop(0.6, '#fbbf24');
    fillGrad.addColorStop(1, '#4ade80');
    drawRoundedRect(ctx, barX + 2, 38, Math.max(18, (barW - 4) * pct), 18, 9);
    ctx.fillStyle = fillGrad;
    ctx.fill();

    // Stage milestone ticks
    ctx.strokeStyle = '#24140c';
    ctx.lineWidth = 2;
    const t1 = barX + (170 / 500) * barW;
    const t2 = barX + (340 / 500) * barW;
    ctx.beginPath();
    ctx.moveTo(t1, 36);
    ctx.lineTo(t1, 58);
    ctx.moveTo(t2, 36);
    ctx.lineTo(t2, 58);
    ctx.stroke();

    // Mini Barnaby icon marker
    const markerX = barX + 9 + (barW - 18) * pct;
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(markerX, 47, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fef3c7';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Score & Combo
    drawRoundedRect(ctx, 672, 11, 214, 52, 10);
    ctx.fillStyle = '#3b2113';
    ctx.fill();
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.fillStyle = '#fcd34d';
    ctx.font = '900 12px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('SCORE', 684, 28);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 24px "Trebuchet MS", sans-serif';
    ctx.fillText(score.toLocaleString('en-US'), 684, 54);

    drawRoundedRect(ctx, 812, 20, 64, 30, 8);
    ctx.fillStyle = combo >= 3 ? '#dc2626' : '#b45309';
    ctx.fill();
    ctx.fillStyle = '#fef9c3';
    ctx.font = '900 16px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`x${combo}`, 844, 41);

    // 3 Feather Lives + Mute / Pause
    drawRoundedRect(ctx, 900, 11, 184, 52, 10);
    ctx.fillStyle = '#3b2113';
    ctx.fill();
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.fillStyle = '#fcd34d';
    ctx.font = '900 12px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('FEATHER LIVES', 912, 28);
    for (let i = 0; i < PHYSICS.maxLives; i++) {
      this.drawFeatherLifeIcon(ctx, 934 + i * 44, 47, i < lives);
    }

    this.drawButton(ctx, 'hud-mute', 1096, 15, 80, 44, muted ? 'MUTED' : 'SFX ON', 'secondary', hoveredId, 'toggleMute');
    this.drawButton(ctx, 'hud-pause', 1184, 15, 82, 44, 'PAUSE', 'secondary', hoveredId, 'pause');

    // 2. Dynamic Barnaby Speech Bubble WITH pointed comic tail tracking Barnaby's beak!
    if (turkeyBubble && turkeyBubble.timer > 0) {
      const targetScreenX = Math.max(140, Math.min(GAME_WIDTH - 140, turkey.x - cameraX + 20));
      const targetScreenY = Math.max(155, turkey.y - 140);
      ctx.font = '900 15px "Trebuchet MS", sans-serif';
      const tw = ctx.measureText(turkeyBubble.text).width;
      const bw = Math.max(176, tw + 34);
      const bh = 38;
      const bx = Math.max(24, Math.min(GAME_WIDTH - bw - 24, targetScreenX - bw * 0.5));
      const by = Math.max(92, targetScreenY - bh - 18);

      // Bubble body + pointed triangular speech tail toward Barnaby
      drawRoundedRect(ctx, bx, by, bw, bh, 14);
      ctx.fillStyle = '#fffbeb';
      ctx.fill();
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 3;
      ctx.stroke();

      const tailX = Math.max(bx + 24, Math.min(bx + bw - 24, targetScreenX));
      ctx.beginPath();
      ctx.moveTo(tailX - 9, by + bh - 1);
      ctx.lineTo(tailX, by + bh + 15);
      ctx.lineTo(tailX + 10, by + bh - 1);
      ctx.closePath();
      ctx.fillStyle = '#fffbeb';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(tailX - 9, by + bh);
      ctx.lineTo(tailX, by + bh + 15);
      ctx.lineTo(tailX + 10, by + bh);
      ctx.stroke();

      ctx.fillStyle = '#15803d';
      ctx.textAlign = 'center';
      ctx.fillText(turkeyBubble.text, bx + bw * 0.5, by + 24);
    }

    // 3. Bottom-Left Comic Portrait Dialogue Box (auto-sized from measured text so ZERO overflow ever!)
    if (dialogue && dialogue.timer > 0) {
      const quoted = `"${dialogue.line}"`;
      ctx.font = '900 18px "Trebuchet MS", sans-serif';
      const lineWidth = ctx.measureText(quoted).width;
      const boxW = Math.max(430, Math.min(585, Math.ceil(lineWidth + 112)));
      const boxH = 78;
      const boxX = 18;
      const boxY = GAME_HEIGHT - 130;

      drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 13);
      ctx.fillStyle = PALETTE.parchment;
      ctx.fill();
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 3.5;
      ctx.stroke();

      renderer.drawPortrait(ctx, dialogue.role, boxX + 40, boxY + 39, 56);

      drawRoundedRect(ctx, boxX + 80, boxY + 10, 134, 21, 6);
      ctx.fillStyle = dialogue.role === 'farmer' ? '#b91c1c' : '#15803d';
      ctx.fill();
      ctx.fillStyle = '#fffbeb';
      ctx.font = '900 12px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(dialogue.speaker, boxX + 147, boxY + 25);

      ctx.fillStyle = PALETTE.ink;
      ctx.font = '900 18px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(quoted, boxX + 82, boxY + 58);
    }

    // 4. Bottom-Right Ability Cooldown Pills
    this.drawAbilityPill(
      ctx,
      GAME_WIDTH - 348,
      GAME_HEIGHT - 108,
      160,
      50,
      'FEATHER DASH',
      'SHIFT / R-CLICK',
      1 - turkey.dashCooldown / PHYSICS.dashCooldown,
      '#f59e0b',
    );
    this.drawAbilityPill(
      ctx,
      GAME_WIDTH - 176,
      GAME_HEIGHT - 108,
      160,
      50,
      'CLUCK DECOY',
      'Q / L-CLICK',
      1 - turkey.cluckCooldown / PHYSICS.cluckCooldown,
      '#16a34a',
    );

    // 5. Crisp Bottom Keycap Controls Bar (42px tall)
    ctx.fillStyle = 'rgba(28, 15, 8, 0.95)';
    ctx.fillRect(0, GAME_HEIGHT - 42, GAME_WIDTH, 42);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(0, GAME_HEIGHT - 43, GAME_WIDTH, 2);

    const hints = [
      ['A/D · ←/→', 'RUN'],
      ['SPACE / W', 'JUMP & FLUTTER'],
      ['SHIFT / R-CLICK', 'FEATHER DASH'],
      ['E / S', 'HIDE IN COVER'],
      ['Q / L-CLICK', 'AIMED CLUCK'],
      ['R', 'RESTART'],
      ['M', 'MUTE'],
    ];
    let hx = 22;
    for (const [key, act] of hints) {
      ctx.font = '900 12px "Trebuchet MS", sans-serif';
      const kw = ctx.measureText(key).width + 14;
      drawRoundedRect(ctx, hx, GAME_HEIGHT - 32, kw, 22, 5);
      ctx.fillStyle = '#fef3c7';
      ctx.fill();
      ctx.fillStyle = PALETTE.ink;
      ctx.textAlign = 'center';
      ctx.fillText(key, hx + kw * 0.5, GAME_HEIGHT - 17);
      hx += kw + 6;
      ctx.fillStyle = '#fde68a';
      ctx.textAlign = 'left';
      ctx.font = '800 12px "Trebuchet MS", sans-serif';
      ctx.fillText(act, hx, GAME_HEIGHT - 17);
      hx += ctx.measureText(act).width + 19;
    }

    ctx.restore();
  }

  drawFeatherLifeIcon(ctx, x, y, filled) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.35);
    ctx.fillStyle = filled ? '#ef4444' : '#3f281b';
    ctx.strokeStyle = filled ? '#fef08a' : '#6b422a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (filled) {
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.ellipse(9, 0, 5.2, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawAbilityPill(ctx, x, y, w, h, title, keyText, readiness, accentColor) {
    const ready = readiness >= 0.99;
    ctx.save();
    drawRoundedRect(ctx, x, y, w, h, 10);
    ctx.fillStyle = 'rgba(34, 19, 11, 0.94)';
    ctx.fill();
    ctx.strokeStyle = ready ? accentColor : '#6b4423';
    ctx.lineWidth = 2.6;
    ctx.stroke();

    drawRoundedRect(ctx, x + 8, y + h - 10, (w - 16) * Math.max(0.05, readiness), 5, 3);
    ctx.fillStyle = ready ? accentColor : '#92400e';
    ctx.fill();

    ctx.fillStyle = ready ? '#fffbeb' : '#a8a29e';
    ctx.font = '900 13px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(title, x + 10, y + 18);

    ctx.fillStyle = ready ? '#fde68a' : '#78716c';
    ctx.font = '800 10.5px "Trebuchet MS", sans-serif';
    ctx.fillText(ready ? `${keyText} · READY` : 'RECHARGING...', x + 10, y + 33);
    ctx.restore();
  }

  // ------------------------------------------------------------------ TITLE SCREEN
  renderTitleScreen(ctx, state, hoveredId) {
    this.clearButtons();
    ctx.save();

    const scrim = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
    scrim.addColorStop(0, 'rgba(30, 15, 6, 0.72)');
    scrim.addColorStop(0.55, 'rgba(30, 15, 6, 0.28)');
    scrim.addColorStop(1, 'rgba(24, 12, 5, 0.86)');
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Rich Wood & Gold Title Plaque
    drawRoundedRect(ctx, 210, 36, 860, 156, 22);
    const plaqueGrad = ctx.createLinearGradient(210, 36, 210, 192);
    plaqueGrad.addColorStop(0, '#5a2511');
    plaqueGrad.addColorStop(1, '#2c1308');
    ctx.fillStyle = plaqueGrad;
    ctx.fill();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 5;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.font = '900 78px "Trebuchet MS", Impact, sans-serif';
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#1c0c05';
    ctx.strokeText('GOBBLE BREAK', GAME_WIDTH * 0.5, 122);
    const logoGrad = ctx.createLinearGradient(0, 58, 0, 124);
    logoGrad.addColorStop(0, '#fef08a');
    logoGrad.addColorStop(0.55, '#fbbf24');
    logoGrad.addColorStop(1, '#ea580c');
    ctx.fillStyle = logoGrad;
    ctx.fillText('GOBBLE BREAK', GAME_WIDTH * 0.5, 122);

    drawRoundedRect(ctx, 396, 140, 488, 34, 12);
    ctx.fillStyle = '#b91c1c';
    ctx.fill();
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.fillStyle = '#fffbeb';
    ctx.font = '900 17px "Trebuchet MS", sans-serif';
    ctx.fillText('GREAT THANKSGIVING ESCAPE · OUTRUN FARMER JED!', GAME_WIDTH * 0.5, 162);

    // 3 Clickable Stage Progression Cards
    const cardW = 296;
    const cardH = 120;
    const gap = 28;
    const startX = (GAME_WIDTH - (cardW * 3 + gap * 2)) * 0.5;
    const cardY = 228;

    STAGES.forEach((st, idx) => {
      const cx = startX + idx * (cardW + gap);
      const isSelected = state.selectedStage === idx;
      const btnId = `title-stage-${idx}`;
      this.registerButton(btnId, cx, cardY, cardW, cardH, `selectStage:${idx}`);

      drawRoundedRect(ctx, cx, cardY, cardW, cardH, 14);
      ctx.fillStyle = isSelected ? '#fbf1dc' : 'rgba(42, 23, 13, 0.94)';
      ctx.fill();
      ctx.strokeStyle = isSelected || hoveredId === btnId ? '#fbbf24' : '#92400e';
      ctx.lineWidth = isSelected ? 4.5 : 2.6;
      ctx.stroke();

      drawRoundedRect(ctx, cx + 14, cardY + 14, 86, 26, 7);
      ctx.fillStyle = st.accentColor;
      ctx.fill();
      ctx.fillStyle = '#fffbeb';
      ctx.font = '900 13px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`STAGE ${st.index}`, cx + 57, cardY + 32);

      ctx.fillStyle = isSelected ? '#78350f' : '#fde68a';
      ctx.font = '800 13px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(`${st.startMeter}m–${st.endMeter}m`, cx + cardW - 14, cardY + 32);

      ctx.fillStyle = isSelected ? PALETTE.ink : '#fffbeb';
      ctx.font = '900 21px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(st.name, cx + 14, cardY + 72);

      ctx.fillStyle = isSelected ? '#5c3118' : '#e7d2b4';
      ctx.font = '700 13.5px "Trebuchet MS", sans-serif';
      ctx.fillText(st.subtitle, cx + 14, cardY + 98);
    });

    // Primary Golden PLAY ESCAPE CTA + Audio button
    this.drawButton(ctx, 'title-play', 425, 376, 430, 64, 'PLAY ESCAPE  (SPACE / CLICK)', 'primary', hoveredId, 'startGame');
    this.drawButton(ctx, 'title-mute', 875, 385, 140, 46, state.muted ? 'AUDIO: OFF' : 'AUDIO: ON', 'secondary', hoveredId, 'toggleMute');

    // Replayability Ribbon: Best Score, Best Time & Unlockable Escape Feats!
    const rec = state.records ?? { bestScore: 0, bestTimeSec: null, escapes: 0, unlockedFeats: [] };
    drawRoundedRect(ctx, 186, 456, 908, 62, 13);
    ctx.fillStyle = 'rgba(34, 19, 11, 0.94)';
    ctx.fill();
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2.6;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#fde68a';
    ctx.font = '900 11px "Trebuchet MS", sans-serif';
    ctx.fillText('BEST ESCAPE', 206, 476);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 22px "Trebuchet MS", sans-serif';
    ctx.fillText(rec.bestScore > 0 ? rec.bestScore.toLocaleString('en-US') : 'NEW RUN', 206, 504);

    ctx.fillStyle = '#4ade80';
    ctx.font = '900 11px "Trebuchet MS", sans-serif';
    ctx.fillText('ESCAPES', 348, 476);
    ctx.fillStyle = '#fffbeb';
    ctx.font = '900 22px "Trebuchet MS", sans-serif';
    ctx.fillText(String(rec.escapes), 348, 504);

    // 4 Crisp Escape Feat Badges
    const featStartX = 438;
    const featW = 154;
    ESCAPE_FEATS.forEach((feat, idx) => {
      const fx = featStartX + idx * (featW + 10);
      const unlocked = rec.unlockedFeats.includes(feat.id);
      drawRoundedRect(ctx, fx, 466, featW, 42, 8);
      ctx.fillStyle = unlocked ? '#166534' : '#3a2012';
      ctx.fill();
      ctx.strokeStyle = unlocked ? '#4ade80' : '#78350f';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = unlocked ? '#fef08a' : '#d6b47c';
      ctx.font = '900 11px "Trebuchet MS", sans-serif';
      ctx.fillText(`${unlocked ? '★ ' : '☆ '}${feat.label}`, fx + featW * 0.5, 484);
      ctx.fillStyle = unlocked ? '#dcfce7' : '#a8a29e';
      ctx.font = '700 10px "Trebuchet MS", sans-serif';
      ctx.fillText(feat.desc, fx + featW * 0.5, 500);
    });

    // Bottom Parchment Controls Legend
    drawRoundedRect(ctx, 112, 636, 1056, 130, 16);
    ctx.fillStyle = 'rgba(32, 18, 10, 0.95)';
    ctx.fill();
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 3.2;
    ctx.stroke();

    ctx.fillStyle = '#fbbf24';
    ctx.font = '900 15px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('KEYBOARD & MOUSE CONTROLS — ESCAPE FROM FARMYARD TO FREEDOM WINDOW!', GAME_WIDTH * 0.5, 664);

    const cols = [
      { key: 'WASD / ARROWS', desc: 'Run & Dodge' },
      { key: 'SPACE / W', desc: 'Jump & Flutter Glide' },
      { key: 'SHIFT / R-CLICK', desc: 'Feather Dash Burst' },
      { key: 'E / S / DOWN', desc: 'Hide in Hay & Barrels' },
      { key: 'Q / L-CLICK', desc: 'Aimed Cluck Decoy' },
    ];
    const colW = 200;
    const colStart = 144;
    cols.forEach((c, idx) => {
      const x = colStart + idx * colW;
      drawRoundedRect(ctx, x, 682, 186, 66, 10);
      ctx.fillStyle = '#422414';
      ctx.fill();
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      ctx.fillStyle = '#fef08a';
      ctx.font = '900 14px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(c.key, x + 93, 707);
      ctx.fillStyle = '#f5e6cc';
      ctx.font = '700 13px "Trebuchet MS", sans-serif';
      ctx.fillText(c.desc, x + 93, 731);
    });

    ctx.restore();
  }

  // ------------------------------------------------------------------ PAUSE OVERLAY
  renderPauseOverlay(ctx, state, hoveredId) {
    this.clearButtons();
    ctx.save();
    ctx.fillStyle = 'rgba(20, 10, 4, 0.72)';
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    drawRoundedRect(ctx, 410, 220, 460, 336, 18);
    ctx.fillStyle = PALETTE.parchment;
    ctx.fill();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = PALETTE.ink;
    ctx.font = '900 40px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ESCAPE PAUSED', GAME_WIDTH * 0.5, 286);

    this.drawButton(ctx, 'pause-resume', 485, 322, 310, 54, 'RESUME ESCAPE (ESC)', 'primary', hoveredId, 'resume');
    this.drawButton(ctx, 'pause-restart', 485, 392, 310, 50, 'RESTART RUN (R)', 'secondary', hoveredId, 'restart');
    this.drawButton(ctx, 'pause-menu', 485, 458, 310, 50, 'STAGE SELECT / TITLE', 'secondary', hoveredId, 'title');
    ctx.restore();
  }

  // ------------------------------------------------------------------ CAUGHT & ESCAPED END SCREENS
  renderEndScreen(ctx, state, hoveredId) {
    this.clearButtons();
    const isEscaped = state.mode === 'escaped';
    const { stats, score, distanceMeters } = state;
    const grade = this.computeGrade(score, isEscaped, stats);

    ctx.save();
    if (!isEscaped) {
      ctx.fillStyle = 'rgba(32, 10, 6, 0.76)';
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    }

    // Trimmed 576px center parchment card so JED'S TURKEY FARM gate (left) & soaring Barnaby (right) have ZERO clip!
    const cardW = 576;
    const cardH = 620;
    const cardX = (GAME_WIDTH - cardW) * 0.5;
    const cardY = 86;

    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 22);
    ctx.fillStyle = 'rgba(251, 241, 220, 0.96)';
    ctx.fill();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 5;
    ctx.stroke();

    // Header Banner Ribbon
    drawRoundedRect(ctx, cardX + 24, cardY + 22, cardW - 48, 90, 14);
    ctx.fillStyle = isEscaped ? '#15803d' : '#b91c1c';
    ctx.fill();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3.5;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.font = '900 48px "Trebuchet MS", Impact, sans-serif';
    ctx.lineWidth = 6.5;
    ctx.strokeStyle = '#1c0c05';
    const headline = isEscaped ? 'ESCAPED!' : 'CAUGHT BY JED!';
    ctx.strokeText(headline, cardX + cardW * 0.5, cardY + 76);
    ctx.fillStyle = isEscaped ? '#fef08a' : '#fee2e2';
    ctx.fillText(headline, cardX + cardW * 0.5, cardY + 76);

    ctx.fillStyle = '#fffbeb';
    ctx.font = '800 13.5px "Trebuchet MS", sans-serif';
    ctx.fillText(
      isEscaped
        ? 'BARNABY REACHED THE FREEDOM MEADOW — NOT ON THE MENU!'
        : 'FARMER JED CORNERED BARNABY — SHAKE YOUR FEATHERS & RETRY!',
      cardX + cardW * 0.5,
      cardY + 101,
    );

    // Run Grade Stamp + Final Score box
    drawRoundedRect(ctx, cardX + 24, cardY + 132, 126, 122, 16);
    ctx.fillStyle = isEscaped ? '#fef3c7' : '#fee2e2';
    ctx.fill();
    ctx.strokeStyle = isEscaped ? '#d97706' : '#b91c1c';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = '#78350f';
    ctx.font = '900 13px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('RUN GRADE', cardX + 87, cardY + 155);
    ctx.fillStyle = isEscaped ? '#b91c1c' : '#7f1d1d';
    ctx.font = '900 62px "Trebuchet MS", Impact, sans-serif';
    ctx.fillText(grade, cardX + 87, cardY + 224);

    drawRoundedRect(ctx, cardX + 166, cardY + 132, 386, 122, 16);
    ctx.fillStyle = '#2f1b10';
    ctx.fill();
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#fde68a';
    ctx.font = '900 13px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('FINAL SCORE', cardX + 188, cardY + 159);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 46px "Trebuchet MS", sans-serif';
    ctx.fillText(score.toLocaleString('en-US'), cardX + 188, cardY + 212);

    ctx.fillStyle = '#4ade80';
    ctx.font = '900 14px "Trebuchet MS", sans-serif';
    ctx.fillText(`DISTANCE: ${Math.round(distanceMeters)}m / ${TOTAL_ESCAPE_METERS}m`, cardX + 188, cardY + 239);

    // 6 Crisp Stat Tiles (2 rows x 3 cols)
    const statItems = [
      { label: 'KNIVES DODGED', value: String(stats.knivesDodged), color: '#0f766e' },
      { label: 'OVENS VAULTED', value: String(stats.ovensVaulted), color: '#c2410c' },
      { label: 'CORN COLLECTED', value: String(stats.cornCollected), color: '#ca8a04' },
      { label: 'DECOYS LURED', value: String(stats.decoysUsed), color: '#15803d' },
      { label: 'MAX COMBO', value: `x${stats.maxCombo}`, color: '#b91c1c' },
      { label: 'ESCAPE TIME', value: this.formatTime(stats.elapsedSec), color: '#4338ca' },
    ];
    const tileW = 166;
    const tileH = 78;
    statItems.forEach((item, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const tx = cardX + 24 + col * (tileW + 15);
      const ty = cardY + 276 + row * (tileH + 14);
      drawRoundedRect(ctx, tx, ty, tileW, tileH, 12);
      ctx.fillStyle = '#fff9ec';
      ctx.fill();
      ctx.strokeStyle = '#c8a675';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = item.color;
      ctx.fillRect(tx + 11, ty + 11, 6, tileH - 22);

      ctx.fillStyle = '#6b4226';
      ctx.font = '900 11px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(item.label, tx + 26, ty + 30);
      ctx.fillStyle = PALETTE.ink;
      ctx.font = '900 29px "Trebuchet MS", sans-serif';
      ctx.fillText(item.value, tx + 26, ty + 64);
    });

    // Stage Completion Ribbon
    const stagesY = cardY + 468;
    STAGES.forEach((st, idx) => {
      const cleared = isEscaped || state.stageIndex > idx;
      const sx = cardX + 24 + idx * 181;
      drawRoundedRect(ctx, sx, stagesY, 166, 36, 8);
      ctx.fillStyle = cleared ? '#166534' : '#78350f';
      ctx.fill();
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#fffbeb';
      ctx.font = '900 11px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${cleared ? '✓' : '•'} ${st.name}`, sx + 83, stagesY + 22);
    });

    // Action buttons: PLAY AGAIN (R) and STAGE SELECT
    this.drawButton(ctx, 'end-restart', cardX + 28, cardY + 528, 250, 58, 'PLAY AGAIN  (R)', 'primary', hoveredId, 'restart');
    this.drawButton(ctx, 'end-stages', cardX + 298, cardY + 528, 250, 58, 'STAGE SELECT', 'secondary', hoveredId, 'title');

    ctx.restore();
  }

  computeGrade(score, isEscaped, stats) {
    if (!isEscaped) {
      if (score >= 6000) return 'B';
      if (score >= 2500) return 'C+';
      return 'C';
    }
    if (
      score >= 12000 &&
      stats.knivesDodged >= 4 &&
      stats.ovensVaulted >= 4 &&
      stats.cornCollected >= 8
    ) {
      return 'S+';
    }
    if (score >= 9000 && stats.ovensVaulted >= 2) return 'S';
    if (score >= 6000) return 'A';
    return 'B+';
  }

  formatTime(sec) {
    const whole = Math.max(0, Math.floor(sec));
    const m = Math.floor(whole / 60);
    const s = whole % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  }
}
