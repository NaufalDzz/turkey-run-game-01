/**
 * Core GOBBLE BREAK III fixed-timestep simulation loop.
 */

import { EscapeGambitSystem } from './escape-gambits.js';
import { StageGoalTracker } from './stage-goals.js';
import { buildRouteMinimapData } from './route-planner.js';
import { HunterRoster, HUNTER_STATE } from '../ai/hunter-roster.js';
import { buildRefitDraft, computeRefitModifiers } from '../meta/barn-refits.js';
import { getTurkeyBuild } from '../meta/turkey-builds.js';
import { loadEscapeRecords, recordRunResult } from '../meta/feats-ledger.js';
import { buildCampaignStage, CAMPAIGN_STAGES } from '../stages/campaign-stages.js';
import { createRunStats, getMomentumTier } from './scoring-combos.js';
import { DEFAULT_RUN_SEED, normalizeSeed, SeededRng } from './seeded-rng.js';
import { checkCoopMateRescue } from './stealth-cover.js';
import { TurkeyPlayer } from './turkey-physics.js';
import { DIALOGUE_LINES, GAME_WIDTH, PALETTE, PHYSICS, TOTAL_ESCAPE_METERS } from './constants.js';
import { CarvingKnifeManager } from '../hazards/carving-knives.js';
import { CluckDecoyManager } from '../hazards/cluck-decoy.js';
import { updateKitchenTraps } from '../hazards/kitchen-traps.js';
import { checkOvenCollision, updateRoastingOvens } from '../hazards/roasting-ovens.js';
import { ParticleSystem } from '../art/lighting-fx.js';
import { DioramaRenderer } from '../art/scene-renderer.js';
import { ThanksgivingSynth } from '../audio/thanksgiving-synth.js';
import { renderEndLedger, renderPauseOverlay } from '../ui/escape-ledger.js';
import { renderRefitDraftOverlay } from '../ui/refit-draft.js';
import { renderGameplayHud } from '../ui/tactical-hud.js';
import { renderTitleScreen } from '../ui/title-screen.js';
import { UiButtonRegistry } from '../ui/ui-buttons.js';

export class GobbleBreakLoop {
  constructor(input, opts = {}) {
    Object.assign(this, {
      input, audio: new ThanksgivingSynth(), renderer: new DioramaRenderer(), buttons: new UiButtonRegistry(),
      knives: new CarvingKnifeManager(), decoys: new CluckDecoyManager(), particles: new ParticleSystem(),
      goals: new StageGoalTracker(), gambits: new EscapeGambitSystem(),
      seed: normalizeSeed(opts.seed ?? DEFAULT_RUN_SEED), mode: 'title',
      selectedStage: Math.max(0, Math.min(5, Number(opts.stage) || 0)), selectedBuildId: 'barnaby', stageIndex: 0,
      cameraX: 0, clock: 0, stageElapsed: 0, dinnerTimer: 60, score: 0, stageStartScore: 0,
      combo: 1, comboTimer: 0, lives: PHYSICS.maxLives, distanceMeters: 0,
      hitstopTimer: 0, shakeTimer: 0, shakeMag: 0, damageFlash: 0,
      dialogue: null, turkeyBubble: null, dialogueIdx: 0, activePerks: [], perkChoices: [],
      endScreenLock: 0, perkDraftLock: 0, stats: createRunStats(), records: loadEscapeRecords(),
    });
    this.rng = new SeededRng(this.seed);
    this.stage = buildCampaignStage(0, this.rng);
    this.turkey = new TurkeyPlayer(220, this.currentBuild);
    this.hunters = new HunterRoster(this.stage.meta);
    this.setupTitleDemoScene();
    if (opts.autostart) this.startRun(this.selectedStage, this.seed);
  }

  get currentBuild() { return getTurkeyBuild(this.selectedBuildId); }
  get currentMods() { return computeRefitModifiers(this.activePerks, this.currentBuild); }

  setupTitleDemoScene() {
    this.rng.reset(this.seed); this.stageIndex = 0; this.stage = buildCampaignStage(0, this.rng);
    this.knives.reset(); this.decoys.reset(); this.particles.reset();
    this.turkey.reset(630, this.currentBuild); this.hunters.reset(this.stage.meta);
    this.hunters.jed.x = 185; this.hunters.jed.state = HUNTER_STATE.SEARCH; this.cameraX = 0;
  }

  startRun(idx = this.selectedStage, runSeed = this.seed) {
    this.audio.unlock(); this.seed = normalizeSeed(runSeed); this.rng.reset(this.seed);
    const b = this.currentBuild;
    Object.assign(this, {
      mode: 'playing', score: idx * 2400, stageStartScore: idx * 2400, combo: 1, comboTimer: 0,
      lives: PHYSICS.maxLives + (b.bonusLife || 0), perkChoices: [], stats: createRunStats(),
      dialogue: null, turkeyBubble: null, activePerks: [b.startRefit, ...(idx >= 4 ? ['echo-cluck', 'hearth-hopper', 'rafter-talons'] : [])],
    });
    this.loadStage(idx); this.showDialogue('spotted', 0);
  }

  loadStage(idx) {
    this.stageIndex = Math.max(0, Math.min(5, idx));
    this.stage = buildCampaignStage(this.stageIndex, this.rng);
    this.knives.reset(); this.decoys.reset(); this.particles.reset();
    this.goals.resetForStage(this.stage.meta); this.gambits.resetForStage();
    this.stageElapsed = 0; this.stageStartScore = this.score; this.dinnerTimer = this.stage.meta.dinnerClockSec;
    this.turkey.reset(260, this.currentBuild); this.hunters.reset(this.stage.meta);
    this.cameraX = 0; this.updateDistance();
  }

  showDialogue(cat, fixed = null) {
    const pool = DIALOGUE_LINES[cat]; if (!pool?.length) return;
    const p = fixed !== null ? pool[fixed % pool.length] : pool[this.dialogueIdx++ % pool.length];
    this.dialogue = { speaker: p.speaker, role: p.role, line: p.line, timer: 4.0 };
  }

  showTurkeyBubble(text) { this.turkeyBubble = { text, timer: 2.2 }; this.particles.popups = []; }

  awardPoints(base, wx, wy, label, color = PALETTE.goldBright, pop = true) {
    const gained = Math.round(base * getMomentumTier(this.combo).mult);
    this.score += gained; this.combo = Math.min(8, this.combo + 1);
    this.comboTimer = this.currentMods.comboDuration;
    this.stats.maxCombo = Math.max(this.stats.maxCombo, this.combo);
    if (pop && !(this.turkeyBubble?.timer > 0)) {
      this.particles.addPopup(Math.abs(wx - this.turkey.x) < 135 ? this.turkey.x + 170 : wx, Math.min(wy, this.turkey.y - 115), `+${gained} ${label}`, color);
    }
  }

  updateDistance() {
    const p = Math.max(0, Math.min(1, (this.turkey.x - 160) / (this.stage.goalX - 160)));
    this.distanceMeters = Math.min(TOTAL_ESCAPE_METERS, this.stage.meta.startMeter + p * (this.stage.meta.endMeter - this.stage.meta.startMeter));
  }

  resolveGambit(n) {
    const out = this.gambits.choose(n); if (!out) return;
    this.stats.gambitsResolved++; this.audio.playGambit(); this.turkey.applyGambitBoost(out.effect);
    if (out.effect === 'stun-hunters') { this.hunters.stunAll(2.6); this.particles.emitFlour(this.turkey.x, this.turkey.centerY, 12); }
    if (out.effect === 'grease-rush') this.hunters.buster.alert = 0.95;
    this.awardPoints(450 + this.currentMods.gambitBonus + this.goals.markProgress('gambit'), this.turkey.x + 150, this.turkey.y - 120, out.label, '#fef08a', false);
    this.showTurkeyBubble('"NOT ON THE MENU!"');
  }

  pickPerk(id) {
    if (!this.activePerks.includes(id)) this.activePerks.push(id);
    this.stats.perksPicked++;
    if (id === 'iron-feathers') this.lives = Math.min(PHYSICS.maxLives + (this.currentBuild.bonusLife || 0), this.lives + 1);
    this.audio.playRefitSelect(); this.mode = 'playing'; this.loadStage(this.stageIndex);
    this.showDialogue(this.stageIndex >= 4 ? 'spotted' : 'suspicious', 0);
  }

  handleButtonAction(act) {
    if (!act) return;
    this.audio.unlock();
    if (act === 'startGame') this.startRun(this.selectedStage, this.seed);
    else if (act.startsWith('selectStage:')) this.selectedStage = Number.parseInt(act.split(':')[1], 10) || 0;
    else if (act.startsWith('selectBuild:')) { this.selectedBuildId = act.split(':')[1] || 'barnaby'; this.turkey.build = this.currentBuild; }
    else if (act.startsWith('pickPerk:')) this.pickPerk(act.split(':')[1]);
    else if (act.startsWith('gambit:')) this.resolveGambit(Number.parseInt(act.split(':')[1], 10));
    else if (act === 'toggleMute') this.audio.toggleMute();
    else if (act === 'pause' && this.mode === 'playing') this.mode = 'paused';
    else if (act === 'resume' && this.mode === 'paused') this.mode = 'playing';
    else if (act === 'restart') this.startRun(this.selectedStage, normalizeSeed(this.seed + 13));
    else if (act === 'sameSeed') this.startRun(0, this.seed);
    else if (act === 'title') { this.mode = 'title'; this.setupTitleDemoScene(); }
  }

  update(dt) {
    this.clock += dt; this.stage.clock = this.clock;
    const hov = this.buttons.hitTest(this.input.mouseX, this.input.mouseY);
    this.input.hoveredButtonId = hov ? hov.id : null;
    if (this.input.mutePressed) { this.audio.unlock(); this.audio.toggleMute(); }
    let uiHit = false;
    for (const c of this.input.consumeClicks()) if (c.button === 0) { const h = this.buttons.hitTest(c.x, c.y); if (h) { this.handleButtonAction(h.action); uiHit = true; } }
    if (uiHit) this.input.mousePressedLeft = false;

    if (this.mode === 'title') {
      if (this.input.confirmPressed) return this.startRun(this.selectedStage, this.seed);
      this.turkey.x = 640 + Math.sin(this.clock * 1.1) * 95; this.turkey.facing = Math.cos(this.clock * 1.1) >= 0 ? 1 : -1;
      this.turkey.runCycle += dt * 11; this.turkey.wingPhase += dt * 7;
      this.hunters.jed.x = 185 + Math.sin(this.clock * 0.8) * 32; this.hunters.jed.strideCycle += dt * 5;
      return this.particles.update(dt);
    }
    if (this.mode === 'perk-draft') {
      this.particles.update(dt);
      if (this.perkDraftLock > 0) { this.perkDraftLock = Math.max(0, this.perkDraftLock - dt); return; }
      const p = (i) => this.perkChoices[i] && this.pickPerk(this.perkChoices[i].id);
      if (this.input.wasPressed('Digit1') || this.input.confirmPressed) p(0);
      else if (this.input.wasPressed('Digit2')) p(1);
      else if (this.input.wasPressed('Digit3')) p(2);
      return;
    }
    if (this.mode === 'paused') { if (this.input.pausePressed) this.mode = 'playing'; if (this.input.restartPressed) this.startRun(this.selectedStage, this.seed); return; }
    if (this.mode === 'caught' || this.mode === 'escaped') {
      this.particles.update(dt);
      if (this.endScreenLock > 0) { this.endScreenLock = Math.max(0, this.endScreenLock - dt); return; }
      if (this.input.restartPressed || this.input.confirmPressed) this.startRun(0, this.seed);
      return;
    }
    if (this.input.pausePressed) { this.mode = 'paused'; return; }
    if (this.input.restartPressed) return this.startRun(this.selectedStage, this.seed);
    if (this.gambits.active) { if (this.input.wasPressed('Digit1')) this.resolveGambit(1); else if (this.input.wasPressed('Digit2')) this.resolveGambit(2); }

    this.shakeTimer = Math.max(0, this.shakeTimer - dt); this.damageFlash = Math.max(0, this.damageFlash - dt * 2.4);
    if (this.dialogue?.timer > 0) this.dialogue.timer = Math.max(0, this.dialogue.timer - dt);
    if (this.turkeyBubble?.timer > 0) this.turkeyBubble.timer = Math.max(0, this.turkeyBubble.timer - dt);
    if (this.comboTimer > 0 && (this.comboTimer -= dt) <= 0) this.combo = 1;
    if (this.hitstopTimer > 0) { this.hitstopTimer = Math.max(0, this.hitstopTimer - dt); return; }

    const mods = this.currentMods;
    this.stats.elapsedSec += dt; this.stageElapsed += dt; this.dinnerTimer = Math.max(0, this.dinnerTimer - dt);

    this.turkey.update(dt, this.input, this.stage, this.cameraX, mods, {
      onJump: (x, y) => { this.audio.playJump(); this.particles.emitFeathers(x, y - 16, 4, -this.turkey.facing); },
      onFlutter: (x, y) => { if (Math.floor(this.clock * 14) % 3 === 0) { this.audio.playFlutter(); this.particles.emitFeathers(x, y, 1, -this.turkey.facing); } },
      onDash: (x, y, d) => { this.audio.playDash(); this.particles.emitFeathers(x, y, 8, -d); this.shakeMag = Math.max(this.shakeMag, 4); this.shakeTimer = Math.max(this.shakeTimer, 0.14); },
      onHideChange: (ent) => { this.audio.playHide(ent); if (ent) this.particles.emitSparkles(this.turkey.x, this.turkey.y - 44, '#4ade80', 6); },
      onRafterTick: (s) => { this.stats.rafterTime += s; },
      onCluckDecoy: (tx, ty, fx, fy) => {
        this.audio.playGobble(); this.stats.decoysUsed++; this.decoys.spawnDecoy(tx, ty, mods.decoyDurScale); this.hunters.lureAll(tx, mods.decoyDurScale);
        const b = this.goals.markProgress('decoy'); if (b) this.awardPoints(b, tx, ty - 60, 'GOAL: DECOY!', '#4ade80', false);
        this.particles.emitSparkles(fx, fy - 24, '#fbbf24', 5); this.showDialogue('suspicious', 0);
      },
    });

    const rescued = checkCoopMateRescue(this.turkey, this.stage.cages);
    if (rescued) {
      this.stats.matesFreed++; this.audio.playRefitSelect();
      this.awardPoints(mods.rescueBonus + this.goals.markProgress('rescue'), rescued.x, rescued.y - 40, `FREED ${rescued.name.toUpperCase()}!`, '#fef08a', false);
      this.particles.emitSparkles(rescued.x + 30, rescued.y + 20, '#fef08a', 10); this.showDialogue('rescue', 0);
    }

    const hadG = Boolean(this.gambits.active);
    this.gambits.update(dt, this.stageIndex, this.turkey.x, this.stage.meta.gambitTriggerX);
    if (!hadG && this.gambits.active) { this.audio.playGambit(); this.showDialogue('gambit', 0); }

    this.hunters.update(dt, this.turkey, this.stage, mods, {
      onSpotted: () => { this.audio.playAlert(true); this.showDialogue('spotted', 0); },
      onStealthSave: () => { this.stats.stealthSaves++; },
      onLunge: (x, y) => { this.audio.playAlert(true); this.particles.emitFlour(x, y, 5); },
      onThrowKnife: (fx, fy, tx, ty) => { this.audio.playKnifeThrow(); this.knives.spawnThrownKnife(fx, fy, tx, ty); },
    });

    updateRoastingOvens(this.stage.ovens, this.stageElapsed, this.turkey, mods.ovenCoolScale, {
      onOvenBlast: (ox, oy) => { if (Math.abs(ox - this.turkey.x) < 620) this.audio.playOvenBlast(); this.particles.emitEmbers(ox, oy, 10); },
      onOvenVaulted: (ox, oy) => {
        this.stats.ovensVaulted++; if (this.activePerks.includes('hearth-hopper')) this.turkey.flutterStamina = 1;
        this.awardPoints(Math.round(280 * mods.ovenVaultBonus) + this.goals.markProgress('vault'), ox + 150, oy - 70, 'OVEN VAULT!', '#fde047', false);
        this.showTurkeyBubble('"NOT ON THE MENU!"'); this.showDialogue('spotted', 0);
      },
    });
    this.knives.update(dt, this.stage.knifeSpawners, this.turkey, {
      onKnifeSpawn: () => this.audio.playKnifeThrow(),
      onKnifeDodged: (tx, ty) => { this.stats.knivesDodged++; this.awardPoints(Math.round(160 * mods.knifeDodgeBonus), tx + 140, ty, 'CLOSE CALL!', '#38bdf8'); },
    });
    this.decoys.update(dt, this.stage.pickups, this.turkey, mods.pickupRadius, {
      onPickup: (it) => {
        const cr = it.kind === 'cranberry'; this.audio.playPickup(cr); this.stats.lootCollected++;
        this.awardPoints(cr ? 220 : 120, it.x + 110, it.y - 36, cr ? 'CRANBERRY!' : 'CORN!', cr ? '#fda4af' : '#fde047', false);
        this.particles.emitSparkles(it.x, it.y, cr ? '#f43f5e' : '#facc15', 7);
      },
    });
    updateKitchenTraps(this.stage, dt, this.turkey, { onThermalLift: (x, y) => this.particles.emitFlour(x, y, 1) });

    if (!this.turkey.hidden && this.turkey.invulnTimer <= 0 && this.turkey.dashTimer <= 0) {
      const hit = this.knives.checkHit(this.turkey) || checkOvenCollision(this.stage.ovens, this.turkey);
      if (hit) this.damageTurkey(hit.knockDir, hit.source);
      else {
        const t = this.turkey.hitbox;
        for (const h of this.hunters.all) {
          if (!h.active || h.state === HUNTER_STATE.STUNNED) continue;
          const fh = h.hitbox;
          if (t.x < fh.x + fh.w && t.x + t.w > fh.x && t.y < fh.y + fh.h && t.y + t.h > fh.y) { this.damageTurkey(this.turkey.x >= h.x ? 1 : -1, h.id); break; }
        }
      }
    }

    this.particles.update(dt); this.updateDistance();
    this.cameraX += (Math.max(0, Math.min(this.stage.lengthPx - GAME_WIDTH, this.turkey.x - GAME_WIDTH * 0.48)) - this.cameraX) * Math.min(1, dt * 8.5);

    if (this.turkey.x >= this.stage.goalX) {
      this.score += 1100 + this.goals.markProgress('exit');
      this.stats.stageScores[this.stageIndex] = Math.max(1200, this.score - this.stageStartScore);
      this.stats.stageCleared[this.stageIndex] = true;
      if (this.stageIndex < CAMPAIGN_STAGES.length - 1) {
        this.audio.playStageClear(); this.lives = Math.min(PHYSICS.maxLives + (this.currentBuild.bonusLife || 0), this.lives + 1);
        this.stageIndex += 1; this.perkChoices = buildRefitDraft(this.activePerks, this.stageIndex, this.rng);
        this.mode = 'perk-draft'; this.perkDraftLock = 0.55;
      } else {
        this.distanceMeters = TOTAL_ESCAPE_METERS; this.score += 3200 + this.lives * 600;
        this.stats.stageScores[5] = Math.max(2400, this.score - this.stageStartScore);
        this.mode = 'escaped'; this.endScreenLock = 0.75;
        this.records = recordRunResult(this.score, this.stats, true, this.lives, 6, this.seed); this.audio.playVictory();
      }
    }
    this.audio.updateMusic(dt, this.mode, this.hunters.jed.alertRatio > 0.65 ? 1 : 0.25);
  }

  damageTurkey(dir, src) {
    if (!this.turkey.applyHit(dir, this.currentMods.invulnScale)) return;
    this.lives = Math.max(0, this.lives - 1); this.combo = 1; this.damageFlash = 1; this.hitstopTimer = 0.08;
    this.shakeMag = 11; this.shakeTimer = 0.28; this.audio.playHit();
    this.particles.emitFeathers(this.turkey.x, this.turkey.centerY, 14, dir);
    if (src === 'martha' || this.stageIndex >= 4) this.particles.emitFlour(this.turkey.x, this.turkey.centerY, 8);
    this.showDialogue('hit');
    if (this.lives <= 0) {
      this.stats.stageScores[this.stageIndex] = Math.max(400, this.score - this.stageStartScore);
      this.mode = 'caught'; this.endScreenLock = 0.75;
      this.records = recordRunResult(this.score, this.stats, false, 0, this.stageIndex, this.seed); this.audio.playCaught();
    }
  }

  render(ctx) {
    const sx = this.shakeTimer > 0 ? Math.sin(this.clock * 70) * this.shakeMag : 0;
    const sy = this.shakeTimer > 0 ? Math.cos(this.clock * 62) * this.shakeMag * 0.7 : 0;
    const rs = {
      ...this, build: this.currentBuild, mods: this.currentMods, knives: this.knives.knives, decoys: this.decoys.decoys,
      minimap: buildRouteMinimapData(this.stage, this.turkey, this.hunters.all, this.decoys.decoys),
      shakeX: sx, shakeY: sy, muted: this.audio.muted,
    };
    if (this.mode === 'escaped') { this.renderer.renderVictoryBackdrop(ctx, this.clock, this.particles.leaves, this.currentBuild); return renderEndLedger(ctx, rs, this.buttons, this.input.hoveredButtonId); }
    this.renderer.renderWorld(ctx, rs);
    if (this.mode === 'title') renderTitleScreen(ctx, rs, this.buttons, this.input.hoveredButtonId);
    else if (this.mode === 'playing') renderGameplayHud(ctx, rs, this.renderer, this.buttons, this.input.hoveredButtonId);
    else if (this.mode === 'perk-draft') renderRefitDraftOverlay(ctx, rs, this.buttons, this.input.hoveredButtonId);
    else if (this.mode === 'paused') { renderGameplayHud(ctx, rs, this.renderer, this.buttons, this.input.hoveredButtonId); renderPauseOverlay(ctx, this.buttons, this.input.hoveredButtonId); }
    else if (this.mode === 'caught') renderEndLedger(ctx, rs, this.buttons, this.input.hoveredButtonId);
  }
}
