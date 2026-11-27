/**
 * Painterly particle effects & anti-overlap comic score popups.
 */

import { GAME_HEIGHT, GAME_WIDTH, PALETTE } from '../sim/constants.js';

export class ParticleSystem {
  constructor() {
    this.particles = []; this.leaves = []; this.motes = []; this.popups = [];
    const cols = ['#d97706', '#b91c1c', '#f59e0b', '#c2410c', '#eab308'];
    for (let i = 0; i < 28; i++) {
      this.leaves.push({ x: (i * 97) % GAME_WIDTH, y: (i * 53) % (GAME_HEIGHT - 120), vx: -24 - (i % 5) * 9, vy: 18 + (i % 4) * 10, size: 7 + (i % 4) * 3, rot: (i * 0.8) % 6.28, spin: (i % 2 ? -1 : 1) * (1.2 + (i % 3) * 0.5), color: cols[i % 5] });
    }
    for (let i = 0; i < 26; i++) {
      this.motes.push({ x: (i * 113) % GAME_WIDTH, y: 90 + ((i * 71) % (GAME_HEIGHT - 180)), r: 1.5 + (i % 3) * 1.1, phase: i * 0.7, speed: 10 + (i % 4) * 4 });
    }
  }

  reset() { this.particles = []; this.popups = []; }

  emitFeathers(x, y, n = 8, dir = -1) {
    const c = ['#9a3412', '#d97706', '#fbbf24', '#fef3c7', '#7c2d12'];
    for (let i = 0; i < n; i++) {
      const s = (i / Math.max(1, n - 1) - 0.5) * 2.2;
      this.particles.push({ kind: 'feather', x, y, vx: dir * (70 + (i % 4) * 38) + Math.cos(s) * 65, vy: -120 - (i % 3) * 55 + Math.sin(s) * 40, gravity: 230, size: 11 + (i % 3) * 3, rot: s, spin: (i % 2 ? -1 : 1) * 5.2, life: 0.72 + (i % 3) * 0.16, maxLife: 0.9, color: c[i % 5] });
    }
  }

  emitEmbers(x, y, n = 12) {
    const c = ['#fff3a1', '#fbbf24', '#ff6b1a', '#ef4444'];
    for (let i = 0; i < n; i++) {
      const a = -1.57 + (i / Math.max(1, n - 1) - 0.5) * 1.15; const spd = 95 + (i % 4) * 45;
      this.particles.push({ kind: 'ember', x: x + (i - n * 0.5) * 5, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 42, gravity: -45, size: 3.5 + (i % 3) * 2, rot: 0, spin: 0, life: 0.5 + (i % 4) * 0.14, maxLife: 0.8, color: c[i % 4] });
    }
  }

  emitFlour(x, y, n = 10) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.28; const spd = 55 + (i % 3) * 35;
      this.particles.push({ kind: 'flour', x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 35, gravity: 50, size: 14 + (i % 4) * 6, rot: a, spin: 1.5, life: 0.65 + (i % 3) * 0.15, maxLife: 0.85, color: '#fffbeb' });
    }
  }

  emitSparkles(x, y, color = PALETTE.gold, n = 7) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.28;
      this.particles.push({ kind: 'spark', x, y, vx: Math.cos(a) * 110, vy: Math.sin(a) * 110 - 30, gravity: 160, size: 5 + (i % 2) * 3, rot: a, spin: 6, life: 0.42, maxLife: 0.42, color });
    }
  }

  addPopup(x, y, text, color = PALETTE.goldBright) {
    for (let i = this.popups.length - 1; i >= 0; i--) if (Math.abs(this.popups[i].x - x) < 230) this.popups.splice(i, 1);
    if (this.popups.length >= 2) this.popups.shift();
    this.popups.push({ x, y: Math.max(122, Math.min(540, y)), text, color, life: 1.05, maxLife: 1.05, vy: -32 });
  }

  update(dt) {
    for (const l of this.leaves) {
      l.x += l.vx * dt; l.y += l.vy * dt + Math.sin(l.rot * 2) * 14 * dt; l.rot += l.spin * dt;
      if (l.x < -20) l.x = GAME_WIDTH + 20;
      if (l.y > GAME_HEIGHT + 20) { l.y = -18; l.x = (l.x + 280) % (GAME_WIDTH + 40); }
    }
    for (const m of this.motes) { m.phase += dt * 1.6; m.y -= m.speed * dt; if (m.y < 82) m.y = GAME_HEIGHT - 120; }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i]; p.life -= dt;
      if (p.life <= 0) { this.particles.splice(i, 1); continue; }
      p.vy += p.gravity * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.spin * dt;
    }
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pop = this.popups[i]; pop.life -= dt; pop.y += pop.vy * dt; pop.vy *= 0.93;
      if (pop.life <= 0) this.popups.splice(i, 1);
    }
  }
}
