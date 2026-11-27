/**
 * Procedural offscreen storybook surface textures & compact drawing helpers:
 * mottled plaster, hearth brick, brushed barn timber, cellar stone, parchment grain,
 * volumetric light blooms, gradients, ovals, pills & fonts.
 */

export function fontSpec(size, serif = false, weight = 900) {
  return `${weight} ${size}px ${serif ? 'Georgia,serif' : '"Trebuchet MS",sans-serif'}`;
}

export function linGrad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [t, c] of stops) g.addColorStop(t, c);
  return g;
}

export function drawRoundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function drawPill(ctx, x, y, w, h, r, fill, stroke = null, lw = 2.2) {
  drawRoundedRect(ctx, x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

export function drawOval(ctx, x, y, rx, ry, fill, stroke = null, rot = 0, lw = 2) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

export function drawText(ctx, text, x, y, font, fill, align = 'left') {
  ctx.font = font; ctx.fillStyle = fill; ctx.textAlign = align;
  ctx.fillText(text, x, y);
}

export function drawWarmGlow(ctx, x, y, r, inner, outer = 'rgba(255,150,30,0)', additive = false) {
  ctx.save();
  if (additive) ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, r * 0.05, x, y, r);
  g.addColorStop(0, inner);
  g.addColorStop(0.55, inner.replace(/[\d.]+\)$/, (m) => `${(parseFloat(m) * 0.35).toFixed(2)})`));
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function makePattern(w, h, fn) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c;
}

let cache = null;

export function getSurfaceTextures(ctx) {
  if (cache) return cache;
  const plaster = makePattern(160, 160, (g, w, h) => {
    g.fillStyle = '#cfa36e'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 120; i++) drawOval(g, (i * 53) % w, (i * 37) % h, 10 + (i % 5) * 6, 7 + (i % 4) * 3, i % 2 ? 'rgba(110,56,22,0.1)' : 'rgba(255,244,214,0.14)', null, (i % 6) * 0.5);
    g.strokeStyle = 'rgba(92,46,18,0.14)'; g.lineWidth = 1.4;
    for (let x = 20; x < w; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  });
  const brick = makePattern(144, 60, (g, w, h) => {
    g.fillStyle = '#4a2012'; g.fillRect(0, 0, w, h);
    const sh = ['#7d2c17', '#8f351b', '#6d2312', '#9c3e20', '#762815', '#87311a'];
    for (let r = 0; r < 2; r++) {
      const y = r * 30 + 2;
      for (let c = -1; c <= 3; c++) {
        const x = c * 48 + r * 24 + 2;
        drawPill(g, x, y, 44, 26, 3, sh[Math.abs(r * 5 + c * 3) % 6]);
        g.fillStyle = 'rgba(255,220,168,0.14)'; g.fillRect(x + 2, y + 1, 40, 3);
        g.fillStyle = 'rgba(24,8,3,0.28)'; g.fillRect(x + 2, y + 22, 40, 3);
      }
    }
    g.strokeStyle = 'rgba(196,156,112,0.32)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(0, 1); g.lineTo(w, 1); g.moveTo(0, 31); g.lineTo(w, 31); g.stroke();
  });
  const timber = makePattern(128, 128, (g, w, h) => {
    g.fillStyle = '#5c2f15'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 42; i++) {
      const y = (i * 19) % h;
      g.strokeStyle = i % 3 ? 'rgba(218,148,78,0.13)' : 'rgba(28,12,5,0.3)';
      g.lineWidth = 1.5 + (i % 3);
      g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(42, y + Math.sin(i) * 5, 86, y - Math.cos(i) * 5, w, y); g.stroke();
    }
    g.strokeStyle = 'rgba(24,10,4,0.45)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, h); g.moveTo(64, 0); g.lineTo(64, h); g.stroke();
  });
  const stone = makePattern(144, 96, (g, w, h) => {
    g.fillStyle = '#261d17'; g.fillRect(0, 0, w, h);
    const cols = ['#46382f', '#544439', '#3b2f27', '#5d4b3f', '#4a3c32'];
    for (let r = 0; r < 3; r++) {
      const y = r * 32 + 2;
      for (let c = -1; c <= 3; c++) {
        const x = c * 48 + (r % 2) * 24 + 2;
        drawPill(g, x, y, 44, 28, 5, cols[Math.abs(r * 3 + c * 2) % 5]);
        g.fillStyle = 'rgba(255,220,174,0.09)'; g.fillRect(x + 3, y + 2, 38, 4);
      }
    }
  });
  const parchment = makePattern(120, 120, (g, w, h) => {
    g.fillStyle = '#f6e8c8'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 80; i++) {
      g.fillStyle = i % 2 ? 'rgba(255,252,238,0.22)' : 'rgba(168,124,62,0.09)';
      g.fillRect((i * 41) % w, (i * 29) % h, 6 + (i % 5) * 3, 2);
    }
  });
  cache = {
    plaster: ctx.createPattern(plaster, 'repeat'),
    brick: ctx.createPattern(brick, 'repeat'),
    timber: ctx.createPattern(timber, 'repeat'),
    stone: ctx.createPattern(stone, 'repeat'),
    parchment: ctx.createPattern(parchment, 'repeat'),
  };
  return cache;
}
