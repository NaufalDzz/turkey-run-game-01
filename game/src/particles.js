/**
 * Painterly particle system & floating comic feedback popups:
 * autumn maple leaves, turkey feathers, glowing oven embers,
 * kitchen flour puffs, and punchy score callouts.
 */

import { GAME_HEIGHT, GAME_WIDTH, PALETTE } from './constants.js';

export class ParticleSystem {
  constructor() {
    this.particles = [];
    this.leaves = [];
    this.popups = [];
    this.initLeaves();
  }

  initLeaves() {
    this.leaves = [];
    const colors = ['#d97706', '#b91c1c', '#f59e0b', '#c2410c', '#eab308'];
    for (let i = 0; i < 28; i++) {
      this.leaves.push({
        x: (i * 97) % GAME_WIDTH,
        y: (i * 53) % (GAME_HEIGHT - 120),
        vx: -24 - (i % 5) * 9,
        vy: 18 + (i % 4) * 10,
        size: 7 + (i % 4) * 3,
        rot: (i * 0.8) % (Math.PI * 2),
        spin: ((i % 2 === 0 ? 1 : -1) * (1.2 + (i % 3) * 0.5)),
        color: colors[i % colors.length],
      });
    }
  }

  reset() {
    this.particles = [];
    this.popups = [];
  }

  emitFeathers(x, y, count = 8, dir = -1) {
    const colors = ['#9a3412', '#d97706', '#fbbf24', '#fef3c7', '#7c2d12'];
    for (let i = 0; i < count; i++) {
      const spread = (i / Math.max(1, count - 1) - 0.5) * 2.2;
      this.particles.push({
        kind: 'feather',
        x,
        y,
        vx: dir * (70 + (i % 4) * 38) + Math.cos(spread) * 65,
        vy: -120 - (i % 3) * 55 + Math.sin(spread) * 40,
        gravity: 230,
        size: 11 + (i % 3) * 3,
        rot: spread,
        spin: (i % 2 === 0 ? 1 : -1) * 5.2,
        life: 0.7 + (i % 3) * 0.18,
        maxLife: 0.9,
        color: colors[i % colors.length],
      });
    }
  }

  emitEmbers(x, y, count = 10) {
    const colors = ['#fff3a1', '#fbbf24', '#ff6b1a', '#ef4444'];
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI * 0.5 + (i / Math.max(1, count - 1) - 0.5) * 1.1;
      const spd = 95 + (i % 4) * 45;
      this.particles.push({
        kind: 'ember',
        x: x + (i - count * 0.5) * 5,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 40,
        gravity: -40,
        size: 3.5 + (i % 3) * 2,
        rot: 0,
        spin: 0,
        life: 0.45 + (i % 4) * 0.14,
        maxLife: 0.75,
        color: colors[i % colors.length],
      });
    }
  }

  emitFlour(x, y, count = 10) {
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2;
      const spd = 55 + (i % 3) * 35;
      this.particles.push({
        kind: 'flour',
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        gravity: 50,
        size: 14 + (i % 4) * 6,
        rot: ang,
        spin: 1.5,
        life: 0.65 + (i % 3) * 0.15,
        maxLife: 0.85,
        color: '#fffbeb',
      });
    }
  }

  emitSparkles(x, y, color = PALETTE.gold, count = 7) {
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2;
      this.particles.push({
        kind: 'spark',
        x,
        y,
        vx: Math.cos(ang) * 110,
        vy: Math.sin(ang) * 110 - 30,
        gravity: 160,
        size: 5 + (i % 2) * 3,
        rot: ang,
        spin: 6,
        life: 0.42,
        maxLife: 0.42,
        color,
      });
    }
  }

  addPopup(x, y, text, color = PALETTE.goldBright) {
    this.popups.push({
      x,
      y,
      text,
      color,
      life: 1.05,
      maxLife: 1.05,
      vy: -56,
    });
  }

  update(dt) {
    for (const leaf of this.leaves) {
      leaf.x += leaf.vx * dt;
      leaf.y += leaf.vy * dt + Math.sin(leaf.rot * 2) * 14 * dt;
      leaf.rot += leaf.spin * dt;
      if (leaf.x < -20) leaf.x = GAME_WIDTH + 20;
      if (leaf.y > GAME_HEIGHT + 20) {
        leaf.y = -18;
        leaf.x = (leaf.x + 280) % (GAME_WIDTH + 40);
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.spin * dt;
    }

    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pop = this.popups[i];
      pop.life -= dt;
      pop.y += pop.vy * dt;
      pop.vy *= 0.94;
      if (pop.life <= 0) {
        this.popups.splice(i, 1);
      }
    }
  }
}
