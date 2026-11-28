/**
 * Volumetric hunter sight cones, floor scent trails, dust motes, autumn leaves & particles.
 */

import { circ, ell } from './canvas-helpers.js';
import { GAME_HEIGHT, GAME_WIDTH } from '../sim/constants.js';

export function drawVolumetricVisionCone(ctx, hunter) {
  if (!hunter.active || hunter.state === 'stunned') return;
  const ox = hunter.x + hunter.facing * 20, oy = hunter.y - 54, r = hunter.visionRange || 340, h = hunter.visionHalfAngle || 0.42, d = hunter.facing > 0 ? 0 : Math.PI;
  const red = hunter.alertRatio >= 0.65 || hunter.state === 'chase' || hunter.state === 'lunge';
  const amb = !red && (hunter.alertRatio >= 0.3 || hunter.state === 'search');
  ctx.save();
  const g = ctx.createRadialGradient(ox, oy, 14, ox, oy, r);
  g.addColorStop(0, red ? 'rgba(239,68,68,0.36)' : amb ? 'rgba(245,158,11,0.32)' : 'rgba(253,224,132,0.22)');
  g.addColorStop(0.65, red ? 'rgba(220,38,38,0.14)' : amb ? 'rgba(217,119,6,0.12)' : 'rgba(251,191,36,0.08)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.arc(ox, oy, r, d - h, d + h); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = red ? 'rgba(254,202,202,0.8)' : amb ? 'rgba(253,230,138,0.75)' : 'rgba(254,243,199,0.5)';
  ctx.lineWidth = 1.8; ctx.beginPath();
  ctx.moveTo(ox, oy); ctx.lineTo(ox + Math.cos(d - h) * r, oy + Math.sin(d - h) * r);
  ctx.moveTo(ox, oy); ctx.lineTo(ox + Math.cos(d + h) * r, oy + Math.sin(d + h) * r); ctx.stroke();
  ctx.lineWidth = 1.2; ctx.globalAlpha = 0.45;
  for (const f of [0.45, 0.78]) { ctx.beginPath(); ctx.arc(ox, oy, r * f, d - h, d + h); ctx.stroke(); }
  ctx.restore();
}

export function drawScentTrail(ctx, nodes, clock) {
  if (!nodes?.length) return;
  ctx.lineWidth = 2;
  for (const n of nodes) {
    ctx.strokeStyle = `rgba(251,191,36,${(Math.max(0, 1 - n.age / 5.2) * 0.55).toFixed(2)})`;
    const sw = Math.sin(clock * 4 + n.x * 0.05) * 6;
    ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.quadraticCurveTo(n.x + sw, n.y - 14, n.x - sw * 0.5, n.y - 26); ctx.stroke();
  }
}

export class ParticleSystem {
  constructor() {
    this.particles = []; this.popups = [];
    this.motes = Array.from({ length: 24 }, (_, i) => ({ x: (i * 97) % GAME_WIDTH, y: 80 + ((i * 53) % 520), r: 1.4 + (i % 3) * 0.8, phase: i * 0.9 }));
    const cols = ['#d97706', '#ea580c', '#b91c1c', '#f59e0b'];
    this.leaves = Array.from({ length: 20 }, (_, i) => ({ x: (i * 113) % GAME_WIDTH, y: (i * 71) % 620, vx: -24 - (i % 4) * 10, vy: 20 + (i % 3) * 11, rot: i * 0.7, size: 5 + (i % 4) * 1.5, color: cols[i % 4] }));
  }
  reset() { this.particles = []; this.popups = []; }
  emitFeathers(x, y, n, d) { const c = ['#d97706', '#f59e0b', '#fef3c7', '#9a3412']; for (let i = 0; i < n; i++) this.particles.push({ kind: 'feather', x, y, vx: d * (70 + (i * 29) % 130) + ((i % 3) - 1) * 40, vy: -90 - ((i * 37) % 110), rot: i, vrot: i % 2 ? 4 : -4, size: 7 + (i % 3) * 2, life: 0.75, maxLife: 0.75, color: c[i % 4] }); }
  emitEmbers(x, y, n) { for (let i = 0; i < n; i++) this.particles.push({ kind: 'ember', x: x + ((i % 5) - 2) * 16, y, vx: ((i % 7) - 3) * 22, vy: -130 - ((i * 23) % 120), rot: 0, vrot: 0, size: 2.5 + (i % 3), life: 0.85, maxLife: 0.85, color: i % 2 ? '#f97316' : '#fef08a' }); }
  emitFlour(x, y, n) { for (let i = 0; i < n; i++) this.particles.push({ kind: 'flour', x: x + ((i % 3) - 1) * 14, y, vx: ((i % 5) - 2) * 32, vy: -40 - ((i * 19) % 70), rot: 0, vrot: 0, size: 8 + (i % 4) * 3, life: 0.65, maxLife: 0.65, color: '#fffbeb' }); }
  emitSparkles(x, y, color, n) { for (let i = 0; i < n; i++) { const a = (Math.PI * 2 * i) / n; this.particles.push({ kind: 'spark', x, y, vx: Math.cos(a) * 95, vy: Math.sin(a) * 95 - 30, rot: a, vrot: 5, size: 4.5, life: 0.5, maxLife: 0.5, color }); } }
  addPopup(x, y, text, color) { this.popups = [{ x, y, text, color, life: 1.1 }]; }
  update(dt) {
    for (const m of this.motes) { m.phase += dt * 1.4; if ((m.y -= dt * 6) < 64) m.y = 610; }
    for (const l of this.leaves) { l.x += l.vx * dt; l.y += l.vy * dt; l.rot += dt * 1.6; if (l.x < -20) l.x = GAME_WIDTH + 20; if (l.y > 680) l.y = 40; }
    for (const p of this.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.kind === 'ember' ? -60 : 280) * dt; p.rot += p.vrot * dt; p.life -= dt; }
    this.particles = this.particles.filter((p) => p.life > 0);
    for (const pop of this.popups) { pop.y -= 26 * dt; pop.life -= dt; }
    this.popups = this.popups.filter((pop) => pop.life > 0);
  }
}

export function drawParticlesAndAtmosphere(ctx, particles, stageId, damageFlash) {
  for (const m of particles.motes) circ(ctx, m.x + Math.sin(m.phase) * 12, m.y, m.r, `rgba(255,244,198,${(0.24 * (0.5 + 0.5 * Math.sin(m.phase))).toFixed(2)})`);
  const lc = stageId <= 1 ? 18 : stageId === 2 ? 8 : 4;
  for (let i = 0; i < lc; i++) { const l = particles.leaves[i]; ctx.save(); ctx.globalAlpha = stageId >= 3 ? 0.35 : 0.85; ctx.translate(l.x, l.y); ctx.rotate(l.rot); ell(ctx, 0, 0, l.size, l.size * 0.48, 0, l.color); ctx.restore(); }
  const v = ctx.createRadialGradient(GAME_WIDTH * 0.5, GAME_HEIGHT * 0.48, GAME_WIDTH * 0.34, GAME_WIDTH * 0.5, GAME_HEIGHT * 0.48, GAME_WIDTH * 0.72);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, stageId >= 3 ? 'rgba(20,9,4,0.42)' : 'rgba(24,11,5,0.26)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  if (damageFlash > 0) { ctx.fillStyle = `rgba(220,38,38,${(damageFlash * 0.32).toFixed(2)})`; ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT); }
}

export function drawWorldParticles(ctx, particles) {
  for (const p of particles.particles) {
    const a = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx.save(); ctx.globalAlpha = a; ctx.translate(p.x, p.y); ctx.rotate(p.rot);
    if (p.kind === 'feather') ell(ctx, 0, 0, p.size, p.size * 0.36, 0, p.color, '#241108', 1.2);
    else if (p.kind === 'flour') circ(ctx, 0, 0, p.size * (1.35 - a * 0.35), 'rgba(255,251,235,0.72)');
    else circ(ctx, 0, 0, p.size, p.color);
    ctx.restore();
  }
  for (const pop of particles.popups) {
    ctx.save(); ctx.globalAlpha = Math.min(1, pop.life / 0.3); ctx.font = '900 17px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center';
    ctx.lineWidth = 5; ctx.strokeStyle = '#1f1008'; ctx.strokeText(pop.text, pop.x, pop.y); ctx.fillStyle = pop.color; ctx.fillText(pop.text, pop.x, pop.y); ctx.restore();
  }
}
