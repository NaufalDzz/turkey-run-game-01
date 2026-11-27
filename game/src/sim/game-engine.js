/**
 * Core GOBBLE BREAK v2 simulation engine:
 * fixed-timestep updates, 4 escalating Thanksgiving stages (800m run),
 * between-stage Barn Perk drafts, Farmer AI chase/search/cornering,
 * combo scoring, anti-overlap callouts, hitstop & screen shake.
 */

import { FARMER_STATE, FarmerAI } from '../ai/farmer-search-corner.js';
import { ParticleSystem } from '../art/particles-fx.js';
import { GameRenderer } from '../art/scene-renderer.js';
import { ThanksgivingAudio } from '../audio/thanksgiving-sfx.js';
import { CarvingKnifeManager } from '../hazards/carving-knives.js';
import { CluckDecoyManager } from '../hazards/cluck-decoy.js';
import { checkOvenCollision, updateRoastingOvens } from '../hazards/roasting-ovens.js';
import { buildPerkDraft, getPerkModifiers } from '../meta/barn-perks.js';
import { loadEscapeRecords, recordRunResult } from '../meta/feats-records.js';
import { buildStageLayout } from '../stages/stage-loader.js';
import { renderEndLedger, renderPauseOverlay, renderPerkDraftOverlay } from '../ui/end-ledger.js';
import { renderGameplayHud } from '../ui/hud-overlay.js';
import { renderTitleScreen } from '../ui/title-screen.js';
import { UiButtonRegistry } from '../ui/ui-buttons.js';
import { DIALOGUE_LINES, GAME_WIDTH, PALETTE, PHYSICS, STAGES, TOTAL_ESCAPE_METERS } from './constants.js';
import { createRunStats } from './scoring-combos.js';
import { TurkeyPlayer } from './turkey-physics.js';

export class GobbleBreakEngine {
  constructor(input) {
    this.input = input;
    this.audio = new ThanksgivingAudio();
    this.renderer = new GameRenderer();
    this.buttons = new UiButtonRegistry();
    this.knives = new CarvingKnifeManager();
    this.decoys = new CluckDecoyManager();
    this.particles = new ParticleSystem();

    this.mode = 'title';
    this.selectedStage = 0;
    this.stageIndex = 0;
    this.stage = buildStageLayout(0);
    this.turkey = new TurkeyPlayer(180);
    this.farmer = new FarmerAI(this.stage.meta);

    this.cameraX = 0; this.clock = 0; this.stageElapsed = 0;
    this.score = 0; this.combo = 1; this.comboTimer = 0;
    this.lives = PHYSICS.maxLives; this.distanceMeters = 0;
    this.hitstopTimer = 0; this.shakeTimer = 0; this.shakeMagnitude = 0; this.damageFlash = 0;
    this.dialogue = null; this.turkeyBubble = null; this.dialogueIdx = 0;
    this.activePerks = []; this.perkChoices = [];
    this.endScreenLock = 0; this.perkDraftLock = 0;
    this.stats = createRunStats();
    this.records = loadEscapeRecords();
    this.setupTitleDemoScene();
  }

  setupTitleDemoScene() {
    this.stageIndex = 0;
    this.stage = buildStageLayout(0);
    this.knives.reset(); this.decoys.reset(); this.particles.reset();
    this.turkey.reset(630); this.turkey.facing = 1;
    this.farmer.reset(this.stage.meta, 130);
    this.farmer.state = FARMER_STATE.SUSPICIOUS;
    this.cameraX = 0;
  }

  startRun(startIdx = this.selectedStage) {
    this.audio.unlock();
    this.mode = 'playing';
    this.score = startIdx * 2200;
    this.combo = 1; this.comboTimer = 0; this.lives = PHYSICS.maxLives;
    this.activePerks = startIdx >= 3 ? ['greased-plumes', 'hearth-hopper'] : [];
    this.perkChoices = [];
    this.stats = createRunStats();
    this.dialogue = null; this.turkeyBubble = null;
    this.loadStage(startIdx);
    this.showDialogue(startIdx === STAGES.length - 1 ? 'spotted' : 'cluck', 0);
  }

  loadStage(idx) {
    this.stageIndex = Math.max(0, Math.min(STAGES.length - 1, idx));
    this.stage = buildStageLayout(this.stageIndex);
    this.knives.reset(); this.decoys.reset(); this.particles.reset();
    this.stageElapsed = 0;
    this.turkey.reset(290);
    this.farmer.reset(this.stage.meta, 62);
    this.cameraX = 0;
    this.updateDistance();
  }

  showDialogue(cat, fixed = null) {
    const pool = DIALOGUE_LINES[cat];
    if (!pool || !pool.length) return;
    const p = fixed !== null ? pool[fixed % pool.length] : pool[this.dialogueIdx++ % pool.length];
    this.dialogue = { speaker: p.speaker, role: p.role, line: p.line, timer: 3.6 };
  }

  showTurkeyBubble(text) {
    this.turkeyBubble = { text, timer: 2.0 };
    // Clear overlapping world popups when Barnaby delivers a comic one-liner!
    this.particles.popups = [];
  }

  awardPoints(base, wx, wy, label, color = PALETTE.goldBright, allowPopup = true) {
    const mods = getPerkModifiers(this.activePerks);
    const gained = Math.round(base * this.combo);
    this.score += gained;
    this.combo = Math.min(8, this.combo + 1);
    this.comboTimer = mods.comboDuration;
    this.stats.maxCombo = Math.max(this.stats.maxCombo, this.combo);
    if (!allowPopup || (this.turkeyBubble && this.turkeyBubble.timer > 0)) return;
    const safeX = Math.abs(wx - this.turkey.x) < 130 ? this.turkey.x + 170 : wx;
    this.particles.addPopup(safeX, Math.min(wy, this.turkey.y - 115), `+${gained} ${label}`, color);
  }

  triggerShake(mag, dur) {
    this.shakeMagnitude = Math.max(this.shakeMagnitude, mag);
    this.shakeTimer = Math.max(this.shakeTimer, dur);
  }

  updateDistance() {
    const prog = Math.max(0, Math.min(1, (this.turkey.x - 160) / (this.stage.goalX - 160)));
    const { startMeter, endMeter } = this.stage.meta;
    this.distanceMeters = Math.min(TOTAL_ESCAPE_METERS, startMeter + prog * (endMeter - startMeter));
  }

  pickPerk(id) {
    if (!this.activePerks.includes(id)) this.activePerks.push(id);
    this.stats.perksPicked++;
    if (id === 'iron-feathers') this.lives = Math.min(PHYSICS.maxLives, this.lives + 1);
    this.audio.playPerkSelect();
    this.mode = 'playing';
    this.loadStage(this.stageIndex);
    this.showDialogue(this.stageIndex === STAGES.length - 1 ? 'spotted' : 'cluck', 0);
  }

  handleButtonAction(act) {
    if (!act) return;
    this.audio.unlock();
    if (act === 'startGame') this.startRun(this.selectedStage);
    else if (act.startsWith('selectStage:')) this.selectedStage = Number.parseInt(act.split(':')[1], 10) || 0;
    else if (act.startsWith('pickPerk:')) this.pickPerk(act.split(':')[1]);
    else if (act === 'toggleMute') this.audio.toggleMute();
    else if (act === 'pause' && this.mode === 'playing') this.mode = 'paused';
    else if (act === 'resume' && this.mode === 'paused') this.mode = 'playing';
    else if (act === 'restart') this.startRun(this.selectedStage);
    else if (act === 'title') { this.mode = 'title'; this.setupTitleDemoScene(); }
  }

  update(dt) {
    this.clock += dt;
    const hov = this.buttons.hitTest(this.input.mouseX, this.input.mouseY);
    this.input.hoveredButtonId = hov ? hov.id : null;
    if (this.input.mutePressed) { this.audio.unlock(); this.audio.toggleMute(); }

    let uiClicked = false;
    for (const c of this.input.consumeClicks()) {
      if (c.button === 0) {
        const hit = this.buttons.hitTest(c.x, c.y);
        if (hit) { this.handleButtonAction(hit.action); uiClicked = true; }
      }
    }
    if (uiClicked) this.input.mousePressedLeft = false;

    if (this.mode === 'title') {
      if (this.input.confirmPressed) this.startRun(this.selectedStage);
      else {
        this.turkey.x = 640 + Math.sin(this.clock * 1.15) * 90;
        this.turkey.facing = Math.cos(this.clock * 1.15) >= 0 ? 1 : -1;
        this.turkey.runCycle += dt * 11; this.turkey.wingPhase += dt * 7;
        this.farmer.x = 136 + Math.sin(this.clock * 0.8) * 28; this.farmer.strideCycle += dt * 5;
        this.particles.update(dt);
      }
      return;
    }

    if (this.mode === 'perk-draft') {
      if (this.perkDraftLock > 0) this.perkDraftLock = Math.max(0, this.perkDraftLock - dt);
      if (this.input.wasPressed('Digit1') || (this.perkDraftLock <= 0 && this.input.confirmPressed)) {
        if (this.perkChoices[0]) this.pickPerk(this.perkChoices[0].id);
      } else if (this.input.wasPressed('Digit2') && this.perkChoices[1]) this.pickPerk(this.perkChoices[1].id);
      else if (this.input.wasPressed('Digit3') && this.perkChoices[2]) this.pickPerk(this.perkChoices[2].id);
      return;
    }

    if (this.mode === 'paused') {
      if (this.input.pausePressed) this.mode = 'playing';
      if (this.input.restartPressed) this.startRun(this.selectedStage);
      return;
    }

    if (this.mode === 'caught' || this.mode === 'escaped') {
      this.particles.update(dt);
      if (this.endScreenLock > 0) { this.endScreenLock = Math.max(0, this.endScreenLock - dt); return; }
      if (this.input.restartPressed || this.input.confirmPressed) this.startRun(this.selectedStage);
      return;
    }

    if (this.input.pausePressed) { this.mode = 'paused'; return; }
    if (this.input.restartPressed) { this.startRun(this.selectedStage); return; }

    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    if (this.damageFlash > 0) this.damageFlash = Math.max(0, this.damageFlash - dt * 2.4);
    if (this.dialogue && this.dialogue.timer > 0) this.dialogue.timer = Math.max(0, this.dialogue.timer - dt);
    if (this.turkeyBubble && this.turkeyBubble.timer > 0) this.turkeyBubble.timer = Math.max(0, this.turkeyBubble.timer - dt);
    if (this.comboTimer > 0) { this.comboTimer -= dt; if (this.comboTimer <= 0) this.combo = 1; }
    if (this.hitstopTimer > 0) { this.hitstopTimer = Math.max(0, this.hitstopTimer - dt); return; }

    const mods = getPerkModifiers(this.activePerks);
    this.stats.elapsedSec += dt; this.stageElapsed += dt;

    this.turkey.update(dt, this.input, this.stage, this.cameraX, mods, {
      onJump: (x, y) => { this.audio.playJump(); this.particles.emitFeathers(x, y - 16, 4, -this.turkey.facing); },
      onFlutter: (x, y) => { if (Math.floor(this.clock * 14) % 3 === 0) { this.audio.playFlutter(); this.particles.emitFeathers(x, y, 1, -this.turkey.facing); } },
      onDash: (x, y, dir) => { this.audio.playDash(); this.particles.emitFeathers(x, y, 9, -dir); this.triggerShake(4, 0.14); },
      onHideChange: (ent) => { this.audio.playHide(ent); if (ent) this.particles.emitSparkles(this.turkey.x, this.turkey.y - 44, '#4ade80', 6); },
      onCluckDecoy: (tx, ty, fx, fy) => {
        this.audio.playGobble(); this.stats.decoysUsed++;
        this.decoys.spawnDecoy(tx, ty, mods.decoyDurationScale);
        this.farmer.lureTo(tx, mods.decoyDurationScale);
        this.particles.emitSparkles(fx, fy - 24, '#fbbf24', 5);
        this.particles.addPopup(tx, ty - 56, 'DECOY LURE!', '#fde047');
        this.showDialogue('suspicious', 0);
      },
    });

    this.farmer.update(dt, this.turkey, this.stage, {
      onStateChange: (k) => { this.audio.playAlert(k === 'spotted'); this.showDialogue(k, 0); },
      onLunge: (x, y) => { this.audio.playAlert(true); this.particles.emitFlour(x, y, 5); },
      onThrowKnife: (fx, fy, tx, ty) => { this.audio.playKnifeThrow(); this.knives.spawnThrownKnife(fx, fy, tx, ty); },
    });

    updateRoastingOvens(this.stage.ovens, this.stageElapsed, this.turkey, {
      onOvenBlast: (ox, oy) => { if (Math.abs(ox - this.turkey.x) < 620) this.audio.playOvenBlast(); this.particles.emitEmbers(ox, oy, 11); },
      onOvenVaulted: (ox, oy) => {
        this.stats.ovensVaulted++;
        if (this.activePerks.includes('hearth-hopper')) this.turkey.flutterStamina = 1.0;
        this.awardPoints(Math.round(250 * mods.ovenVaultBonus), ox + 170, oy - 74, 'OVEN VAULT!', '#fde047', false);
        this.showTurkeyBubble('"NOT ON THE MENU!"');
        this.showDialogue('spotted', 0);
      },
    });

    this.knives.update(dt, this.stage.knifeSpawners, this.turkey, {
      onKnifeSpawn: () => this.audio.playKnifeThrow(),
      onKnifeDodged: (tx, ty) => { this.stats.knivesDodged++; this.awardPoints(150, tx, ty, 'CLOSE CALL!', '#38bdf8'); },
    });

    this.decoys.update(dt, this.stage.pickups, this.turkey, mods.pickupRadius, {
      onPickup: (it) => {
        const cran = it.kind === 'cranberry';
        this.audio.playPickup(cran); this.stats.cornCollected++;
        this.awardPoints(cran ? 200 : 100, it.x + 120, it.y - 36, cran ? 'CRANBERRY!' : 'CORN!', cran ? '#fda4af' : '#fde047');
        this.particles.emitSparkles(it.x, it.y, cran ? '#f43f5e' : '#facc15', 7);
      },
    });

    if (!this.turkey.hidden && this.turkey.invulnTimer <= 0 && this.turkey.dashTimer <= 0) {
      const hit = this.knives.checkHit(this.turkey) || checkOvenCollision(this.stage.ovens, this.turkey);
      if (hit) this.damageTurkey(hit.knockDir, hit.source);
      else {
        const t = this.turkey.hitbox; const f = this.farmer.hitbox;
        if (t.x < f.x + f.w && t.x + t.w > f.x && t.y < f.y + f.h && t.y + t.h > f.y) {
          this.damageTurkey(this.turkey.x >= this.farmer.x ? 1 : -1, 'farmer');
        }
      }
    }

    this.particles.update(dt);
    this.updateDistance();
    const targetCamX = Math.max(0, Math.min(this.stage.lengthPx - GAME_WIDTH, this.turkey.x - GAME_WIDTH * 0.44));
    this.cameraX += (targetCamX - this.cameraX) * Math.min(1, dt * 8.5);

    if (this.turkey.x >= this.stage.goalX) {
      if (this.stageIndex < STAGES.length - 1) {
        this.audio.playStageClear(); this.score += 1200; this.lives = PHYSICS.maxLives;
        this.stageIndex += 1; this.perkChoices = buildPerkDraft(this.activePerks, this.stageIndex);
        this.mode = 'perk-draft'; this.perkDraftLock = 0.65;
      } else {
        this.distanceMeters = TOTAL_ESCAPE_METERS; this.score += 2800 + this.lives * 500;
        this.mode = 'escaped'; this.endScreenLock = 0.85;
        this.records = recordRunResult(this.score, this.stats, true, this.lives, STAGES.length);
        this.audio.playVictory();
      }
    }

    const chase = this.farmer.state === FARMER_STATE.ALERTED || this.farmer.state === FARMER_STATE.LUNGE ? 1.0 : 0.2;
    this.audio.updateMusic(dt, this.mode, chase);
  }

  damageTurkey(dir, src) {
    const mods = getPerkModifiers(this.activePerks);
    if (!this.turkey.applyHit(dir, mods.invulnScale)) return;
    this.lives = Math.max(0, this.lives - 1);
    this.combo = 1; this.damageFlash = 1.0; this.hitstopTimer = 0.08;
    this.triggerShake(11, 0.28); this.audio.playHit();
    this.particles.emitFeathers(this.turkey.x, this.turkey.centerY, 14, dir);
    if (src === 'kitchen' || this.stageIndex === STAGES.length - 1) this.particles.emitFlour(this.turkey.x, this.turkey.centerY, 8);
    this.showDialogue('hit');
    if (this.lives <= 0) {
      this.mode = 'caught'; this.endScreenLock = 0.85;
      this.records = recordRunResult(this.score, this.stats, false, 0, this.stageIndex);
      this.audio.playCaught();
    }
  }

  render(ctx) {
    const shakeX = this.shakeTimer > 0 ? Math.sin(this.clock * 70) * this.shakeMagnitude : 0;
    const shakeY = this.shakeTimer > 0 ? Math.cos(this.clock * 62) * this.shakeMagnitude * 0.7 : 0;
    const rs = {
      clock: this.clock, mode: this.mode, stageIndex: this.stageIndex, selectedStage: this.selectedStage,
      stage: this.stage, turkey: this.turkey, farmer: this.farmer, knives: this.knives.knives,
      decoys: this.decoys.decoys, particles: this.particles, cameraX: this.cameraX, shakeX, shakeY,
      score: this.score, combo: this.combo, lives: this.lives, distanceMeters: this.distanceMeters,
      muted: this.audio.muted, damageFlash: this.damageFlash, dialogue: this.dialogue,
      turkeyBubble: this.turkeyBubble, activePerks: this.activePerks, perkChoices: this.perkChoices,
      stats: this.stats, records: this.records,
    };

    if (this.mode === 'escaped') {
      this.renderer.renderVictoryBackdrop(ctx, this.clock, this.particles.leaves);
      renderEndLedger(ctx, rs, this.buttons, this.input.hoveredButtonId);
      return;
    }

    this.renderer.renderWorld(ctx, rs);
    if (this.mode === 'title') renderTitleScreen(ctx, rs, this.buttons, this.input.hoveredButtonId);
    else if (this.mode === 'playing') renderGameplayHud(ctx, rs, this.renderer, this.buttons, this.input.hoveredButtonId);
    else if (this.mode === 'perk-draft') { renderGameplayHud(ctx, rs, this.renderer, this.buttons, this.input.hoveredButtonId); renderPerkDraftOverlay(ctx, rs, this.buttons, this.input.hoveredButtonId); }
    else if (this.mode === 'paused') { renderGameplayHud(ctx, rs, this.renderer, this.buttons, this.input.hoveredButtonId); renderPauseOverlay(ctx, this.buttons, this.input.hoveredButtonId); }
    else if (this.mode === 'caught') renderEndLedger(ctx, rs, this.buttons, this.input.hoveredButtonId);
  }
}
