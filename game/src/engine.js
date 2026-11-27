/**
 * Core GOBBLE BREAK simulation engine:
 * fixed-timestep updates, 3-stage Thanksgiving escape progression,
 * combo scoring, comic callouts, and hitstop/screen-shake game feel.
 */

import { AudioEngine } from './audio.js';
import {
  DIALOGUE_LINES,
  GAME_WIDTH,
  PALETTE,
  PHYSICS,
  STAGES,
  TOTAL_ESCAPE_METERS,
} from './constants.js';
import { FARMER_STATE, FarmerAI } from './farmer-ai.js';
import { HazardManager } from './hazards.js';
import { HudOverlay } from './hud.js';
import { ParticleSystem } from './particles.js';
import { loadEscapeRecords, recordRunResult } from './records.js';
import { GameRenderer } from './renderer.js';
import { buildStageLayout } from './stages.js';
import { TurkeyPlayer } from './turkey.js';

export class GobbleBreakEngine {
  constructor(input) {
    this.input = input;
    this.audio = new AudioEngine();
    this.renderer = new GameRenderer();
    this.hud = new HudOverlay();
    this.hazards = new HazardManager();
    this.particles = new ParticleSystem();

    this.mode = 'title'; // 'title' | 'playing' | 'paused' | 'caught' | 'escaped'
    this.selectedStage = 0;
    this.stageIndex = 0;
    this.stage = buildStageLayout(0);
    this.turkey = new TurkeyPlayer(180);
    this.farmer = new FarmerAI(this.stage.meta);

    this.cameraX = 0;
    this.clock = 0;
    this.score = 0;
    this.combo = 1;
    this.comboTimer = 0;
    this.lives = PHYSICS.maxLives;
    this.distanceMeters = 0;
    this.hitstopTimer = 0;
    this.shakeTimer = 0;
    this.shakeMagnitude = 0;
    this.damageFlash = 0;
    this.dialogue = null;
    this.turkeyBubble = null;
    this.dialogueIdx = 0;

    this.stats = this.createEmptyStats();
    this.records = loadEscapeRecords();
    this.setupTitleDemoScene();
  }

  createEmptyStats() {
    return {
      knivesDodged: 0,
      ovensVaulted: 0,
      cornCollected: 0,
      decoysUsed: 0,
      maxCombo: 1,
      elapsedSec: 0,
    };
  }

  setupTitleDemoScene() {
    this.stageIndex = 0;
    this.stage = buildStageLayout(0);
    this.hazards.reset();
    this.particles.reset();
    this.turkey.reset(580);
    this.turkey.facing = 1;
    this.farmer.reset(this.stage.meta, 118);
    this.farmer.state = FARMER_STATE.PATROL;
    this.cameraX = 0;
  }

  startRun(startStageIndex = this.selectedStage) {
    this.audio.unlock();
    this.mode = 'playing';
    this.score = startStageIndex === 2 ? 4200 : startStageIndex === 1 ? 1800 : 0;
    this.combo = 1;
    this.comboTimer = 0;
    this.lives = PHYSICS.maxLives;
    this.stats = this.createEmptyStats();
    this.dialogue = null;
    this.turkeyBubble = null;
    this.loadStage(startStageIndex);
    this.showDialogue(startStageIndex === 2 ? 'spotted' : 'cluck', 0);
  }

  loadStage(idx) {
    this.stageIndex = Math.max(0, Math.min(STAGES.length - 1, idx));
    this.stage = buildStageLayout(this.stageIndex);
    this.hazards.reset();
    this.particles.reset();
    this.turkey.reset(290);
    this.farmer.reset(this.stage.meta, 62);
    this.cameraX = 0;
    this.updateDistance();
  }

  showDialogue(category, fixedIndex = null) {
    const pool = DIALOGUE_LINES[category];
    if (!pool || pool.length === 0) return;
    const pick = fixedIndex !== null ? pool[fixedIndex % pool.length] : pool[this.dialogueIdx++ % pool.length];
    this.dialogue = {
      speaker: pick.speaker,
      role: pick.role,
      line: pick.line,
      timer: 3.6,
    };
  }

  showTurkeyBubble(text) {
    this.turkeyBubble = { text, timer: 2.2 };
  }

  awardPoints(basePoints, worldX, worldY, label, color = PALETTE.goldBright) {
    const gained = basePoints * this.combo;
    this.score += gained;
    this.combo = Math.min(8, this.combo + 1);
    this.comboTimer = 4.4;
    this.stats.maxCombo = Math.max(this.stats.maxCombo, this.combo);
    this.particles.addPopup(worldX, worldY, `+${gained} ${label}`, color);
  }

  triggerShake(magnitude, duration) {
    this.shakeMagnitude = Math.max(this.shakeMagnitude, magnitude);
    this.shakeTimer = Math.max(this.shakeTimer, duration);
  }

  updateDistance() {
    const progress = Math.max(0, Math.min(1, (this.turkey.x - 160) / (this.stage.goalX - 160)));
    const { startMeter, endMeter } = this.stage.meta;
    this.distanceMeters = Math.min(
      TOTAL_ESCAPE_METERS,
      startMeter + progress * (endMeter - startMeter),
    );
  }

  handleButtonAction(action) {
    if (!action) return;
    this.audio.unlock();
    if (action === 'startGame') {
      this.startRun(this.selectedStage);
    } else if (action.startsWith('selectStage:')) {
      this.selectedStage = Number.parseInt(action.split(':')[1], 10) || 0;
    } else if (action === 'toggleMute') {
      this.audio.toggleMute();
    } else if (action === 'pause') {
      if (this.mode === 'playing') this.mode = 'paused';
    } else if (action === 'resume') {
      if (this.mode === 'paused') this.mode = 'playing';
    } else if (action === 'restart') {
      this.startRun(this.selectedStage);
    } else if (action === 'title') {
      this.mode = 'title';
      this.setupTitleDemoScene();
    }
  }

  update(dt) {
    this.clock += dt;

    const hoverBtn = this.hud.hitTest(this.input.mouseX, this.input.mouseY);
    this.input.hoveredButtonId = hoverBtn ? hoverBtn.id : null;

    if (this.input.mutePressed) {
      this.audio.unlock();
      this.audio.toggleMute();
    }

    const clicks = this.input.consumeClicks();
    let clickConsumedByUi = false;
    for (const click of clicks) {
      if (click.button === 0) {
        const hit = this.hud.hitTest(click.x, click.y);
        if (hit) {
          this.handleButtonAction(hit.action);
          clickConsumedByUi = true;
        }
      }
    }
    if (clickConsumedByUi) {
      this.input.mousePressedLeft = false;
    }

    if (this.mode === 'title') {
      if (this.input.confirmPressed) {
        this.startRun(this.selectedStage);
      } else {
        this.turkey.x = 580 + Math.sin(this.clock * 1.15) * 85;
        this.turkey.facing = Math.cos(this.clock * 1.15) >= 0 ? 1 : -1;
        this.turkey.runCycle += dt * 11;
        this.turkey.wingPhase += dt * 7;
        this.farmer.x = 118 + Math.sin(this.clock * 0.85) * 26;
        this.farmer.strideCycle += dt * 5;
        this.particles.update(dt);
      }
      return;
    }

    if (this.mode === 'paused') {
      if (this.input.pausePressed) this.mode = 'playing';
      if (this.input.restartPressed) this.startRun(this.selectedStage);
      return;
    }

    if (this.mode === 'caught' || this.mode === 'escaped') {
      this.particles.update(dt);
      if (this.input.restartPressed || this.input.confirmPressed) {
        this.startRun(this.selectedStage);
      }
      return;
    }

    if (this.input.pausePressed) {
      this.mode = 'paused';
      return;
    }
    if (this.input.restartPressed) {
      this.startRun(this.selectedStage);
      return;
    }

    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    if (this.damageFlash > 0) this.damageFlash = Math.max(0, this.damageFlash - dt * 2.4);
    if (this.dialogue && this.dialogue.timer > 0) {
      this.dialogue.timer = Math.max(0, this.dialogue.timer - dt);
    }
    if (this.turkeyBubble && this.turkeyBubble.timer > 0) {
      this.turkeyBubble.timer = Math.max(0, this.turkeyBubble.timer - dt);
    }
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 1;
    }

    if (this.hitstopTimer > 0) {
      this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
      return;
    }

    this.stats.elapsedSec += dt;

    // 1. Update Barnaby
    this.turkey.update(dt, this.input, this.stage, this.cameraX, {
      onJump: (x, y) => {
        this.audio.playJump();
        this.particles.emitFeathers(x, y - 16, 4, -this.turkey.facing);
      },
      onFlutter: (x, y) => {
        if (Math.floor(this.clock * 14) % 3 === 0) {
          this.audio.playFlutter();
          this.particles.emitFeathers(x, y, 1, -this.turkey.facing);
        }
      },
      onDash: (x, y, dir) => {
        this.audio.playDash();
        this.particles.emitFeathers(x, y, 9, -dir);
        this.triggerShake(4, 0.14);
      },
      onHideChange: (entering) => {
        this.audio.playHide(entering);
        if (entering) {
          this.particles.emitSparkles(this.turkey.x, this.turkey.y - 44, '#4ade80', 6);
        }
      },
      onCluckDecoy: (tx, ty, fx, fy) => {
        this.audio.playGobble();
        this.stats.decoysUsed++;
        this.hazards.spawnCluckDecoy(tx, ty);
        this.farmer.lureTo(tx);
        this.particles.emitSparkles(fx, fy - 24, '#fbbf24', 5);
        this.particles.addPopup(tx, ty - 54, 'DECOY LURE!', '#fde047');
        this.showDialogue('suspicious', 0);
      },
    });

    // 2. Update Farmer Jed AI
    this.farmer.update(dt, this.turkey, this.stage, {
      onStateChange: (kind) => {
        this.audio.playAlert(kind === 'spotted');
        this.showDialogue(kind, 0);
      },
      onLunge: (x, y) => {
        this.audio.playAlert(true);
        this.particles.emitFlour(x, y, 5);
      },
      onThrowKnife: (fx, fy, tx, ty) => {
        this.audio.playKnifeThrow();
        this.hazards.spawnThrownKnife(fx, fy, tx, ty);
      },
    });

    // 3. Update Ovens, Knives, Decoys & Pickups
    this.hazards.update(dt, this.stage, this.turkey, {
      onOvenBlast: (ox, oy) => {
        if (Math.abs(ox - this.turkey.x) < 620) {
          this.audio.playOvenBlast();
        }
        this.particles.emitEmbers(ox, oy, 10);
      },
      onOvenVaulted: (ox, oy) => {
        this.stats.ovensVaulted++;
        this.awardPoints(250, ox, oy - 68, 'OVEN VAULT!', '#fde047');
        this.showTurkeyBubble('"NOT ON THE MENU!"');
        this.showDialogue('spotted', 0);
      },
      onKnifeSpawn: () => {
        this.audio.playKnifeThrow();
      },
      onKnifeDodged: (tx, ty) => {
        this.stats.knivesDodged++;
        this.awardPoints(150, tx, ty - 28, 'CLOSE CALL!', '#38bdf8');
      },
      onPickup: (item) => {
        const isCran = item.kind === 'cranberry';
        this.audio.playPickup(isCran);
        this.stats.cornCollected++;
        this.awardPoints(
          isCran ? 200 : 100,
          item.x,
          item.y - 22,
          isCran ? 'CRANBERRY!' : 'CORN!',
          isCran ? '#fda4af' : '#fde047',
        );
        this.particles.emitSparkles(item.x, item.y, isCran ? '#f43f5e' : '#facc15', 7);
      },
    });

    // 4. Collisions with Farmer Jed & Hazards
    const hazardHit = this.hazards.checkPlayerHits(this.stage, this.turkey);
    if (hazardHit) {
      this.damageTurkey(hazardHit.knockDir, hazardHit.source);
    } else if (!this.turkey.hidden && this.turkey.invulnTimer <= 0 && this.turkey.dashTimer <= 0) {
      const t = this.turkey.hitbox;
      const f = this.farmer.hitbox;
      const hitFarmer = t.x < f.x + f.w && t.x + t.w > f.x && t.y < f.y + f.h && t.y + t.h > f.y;
      if (hitFarmer) {
        this.damageTurkey(this.turkey.x >= this.farmer.x ? 1 : -1, 'farmer');
      }
    }

    // 5. Particles, camera & distance
    this.particles.update(dt);
    this.updateDistance();

    const targetCamX = Math.max(0, Math.min(this.stage.lengthPx - GAME_WIDTH, this.turkey.x - GAME_WIDTH * 0.44));
    this.cameraX += (targetCamX - this.cameraX) * Math.min(1, dt * 8.5);

    // 6. Stage Goal & Victory Transition
    if (this.turkey.x >= this.stage.goalX) {
      if (this.stageIndex < STAGES.length - 1) {
        this.audio.playStageClear();
        this.score += 1000;
        this.lives = PHYSICS.maxLives;
        this.loadStage(this.stageIndex + 1);
        this.particles.addPopup(this.turkey.x + 60, this.turkey.y - 125, `STAGE ${this.stageIndex + 1}! +1000`, '#4ade80');
      } else {
        this.distanceMeters = TOTAL_ESCAPE_METERS;
        this.score += 2500 + this.lives * 500;
        this.mode = 'escaped';
        this.records = recordRunResult(this.score, this.stats, true);
        this.audio.playVictory();
      }
    }

    // 7. Procedural folk music tick
    const chaseIntensity =
      this.farmer.state === FARMER_STATE.ALERTED || this.farmer.state === FARMER_STATE.LUNGE ? 1.0 : 0.2;
    this.audio.updateMusic(dt, this.mode, chaseIntensity);
  }

  damageTurkey(knockDir, source) {
    if (!this.turkey.applyHit(knockDir)) return;
    this.lives = Math.max(0, this.lives - 1);
    this.combo = 1;
    this.damageFlash = 1.0;
    this.hitstopTimer = 0.08;
    this.triggerShake(11, 0.28);
    this.audio.playHit();
    this.particles.emitFeathers(this.turkey.x, this.turkey.centerY, 14, knockDir);
    if (source === 'kitchen' || this.stageIndex === 2) {
      this.particles.emitFlour(this.turkey.x, this.turkey.centerY, 8);
    }
    this.showDialogue('hit');

    if (this.lives <= 0) {
      this.mode = 'caught';
      this.records = recordRunResult(this.score, this.stats, false);
      this.audio.playCaught();
    }
  }

  render(ctx) {
    const shakeX = this.shakeTimer > 0 ? Math.sin(this.clock * 70) * this.shakeMagnitude : 0;
    const shakeY = this.shakeTimer > 0 ? Math.cos(this.clock * 62) * this.shakeMagnitude * 0.7 : 0;

    const renderState = {
      clock: this.clock,
      mode: this.mode,
      stageIndex: this.stageIndex,
      selectedStage: this.selectedStage,
      stage: this.stage,
      turkey: this.turkey,
      farmer: this.farmer,
      hazards: this.hazards,
      particles: this.particles,
      cameraX: this.cameraX,
      shakeX,
      shakeY,
      score: this.score,
      combo: this.combo,
      lives: this.lives,
      distanceMeters: this.distanceMeters,
      muted: this.audio.muted,
      damageFlash: this.damageFlash,
      dialogue: this.dialogue,
      turkeyBubble: this.turkeyBubble,
      stats: this.stats,
      records: this.records,
    };

    if (this.mode === 'escaped') {
      this.renderer.renderVictoryBackdrop(ctx, this.clock, this.particles.leaves);
      this.hud.renderEndScreen(ctx, renderState, this.input.hoveredButtonId);
      return;
    }

    this.renderer.renderWorld(ctx, renderState);

    if (this.mode === 'title') {
      this.hud.renderTitleScreen(ctx, renderState, this.input.hoveredButtonId);
    } else if (this.mode === 'playing') {
      this.hud.renderGameplayHud(ctx, renderState, this.renderer, this.input.hoveredButtonId);
    } else if (this.mode === 'paused') {
      this.hud.renderGameplayHud(ctx, renderState, this.renderer, this.input.hoveredButtonId);
      this.hud.renderPauseOverlay(ctx, renderState, this.input.hoveredButtonId);
    } else if (this.mode === 'caught') {
      this.hud.renderEndScreen(ctx, renderState, this.input.hoveredButtonId);
    }
  }
}
