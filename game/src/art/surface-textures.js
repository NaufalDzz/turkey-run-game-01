/**
 * Offscreen procedural surface patterns (plaster, hearth brick, oak timber, cellar stone, parchment).
 */

const cache = new Map();
const h2 = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };

function tile(w, h, fn) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  fn(c.getContext('2d'), w, h); return c;
}

export function getSurfacePattern(ctx, kind) {
  if (cache.has(kind)) return cache.get(kind);
  let t;
  if (kind === 'plaster') {
    t = tile(128, 128, (g, w, h) => {
      g.fillStyle = '#c8a97e'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 140; i++) { g.fillStyle = i % 2 ? 'rgba(92,58,32,0.08)' : 'rgba(250,235,205,0.11)'; g.beginPath(); g.arc(h2(i, 1) * w, h2(i, 2) * h, 4 + h2(i, 3) * 14, 0, Math.PI * 2); g.fill(); }
    });
  } else if (kind === 'brick') {
    t = tile(128, 64, (g, w, h) => {
      g.fillStyle = '#331c14'; g.fillRect(0, 0, w, h);
      for (let r = 0; r < 4; r++) for (let c = -1; c <= 4; c++) {
        const x = c * 32 + (r % 2) * 16 + 1.5, y = r * 16 + 1.5, v = h2(c + r * 7, r * 3);
        g.fillStyle = v < 0.33 ? '#7c3420' : v < 0.66 ? '#8b3c25' : '#6c2b1a'; g.fillRect(x, y, 29, 13);
        g.fillStyle = 'rgba(255,220,175,0.12)'; g.fillRect(x, y, 29, 2);
      }
    });
  } else if (kind === 'timber') {
    t = tile(128, 128, (g, w, h) => {
      g.fillStyle = '#5c341d'; g.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 32) {
        g.fillStyle = h2(x, 9) > 0.5 ? 'rgba(255,208,148,0.08)' : 'rgba(26,12,6,0.14)'; g.fillRect(x, 0, 30, h);
        g.fillStyle = 'rgba(22,10,5,0.45)'; g.fillRect(x + 30, 0, 2, h);
      }
    });
  } else {
    t = tile(128, 96, (g, w, h) => {
      g.fillStyle = '#1f1815'; g.fillRect(0, 0, w, h);
      for (let r = 0; r < 3; r++) for (let c = -1; c <= 3; c++) {
        const x = c * 44 + (r % 2) * 24 + 2, y = r * 32 + 2, v = h2(c * 5, r * 11);
        g.fillStyle = v < 0.4 ? '#3d332d' : v < 0.75 ? '#4a3d35' : '#332924'; g.fillRect(x, y, 40, 28);
      }
    });
  }
  const pat = ctx.createPattern(t, 'repeat'); cache.set(kind, pat); return pat;
}
