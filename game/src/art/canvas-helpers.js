/**
 * Shared 2D Canvas drawing primitives (rounded panels, typography, wrapping, shapes, gradients).
 */

export const SANS = '"Trebuchet MS", sans-serif';
export const SERIF = 'Georgia, serif';

export function rr(ctx, x, y, w, h, r, fill, stroke, lw = 2) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

export function txt(ctx, str, x, y, size, color, align = 'left', family = SANS, weight = '900') {
  ctx.fillStyle = color; ctx.font = `${weight} ${size}px ${family}`; ctx.textAlign = align;
  ctx.fillText(str, x, y);
}

export function wrapTxt(ctx, str, x, y, maxW, lh, size, color, align = 'left', family = SANS, weight = 'bold') {
  ctx.fillStyle = color; ctx.font = `${weight} ${size}px ${family}`; ctx.textAlign = align;
  let ln = '', ly = y;
  for (const w of str.split(' ')) {
    const t = ln ? `${ln} ${w}` : w;
    if (ctx.measureText(t).width > maxW && ln) { ctx.fillText(ln, x, ly); ln = w; ly += lh; } else ln = t;
  }
  if (ln) ctx.fillText(ln, x, ly);
  return ly + lh;
}

export function circ(ctx, x, y, r, fill, stroke, lw = 2) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

export function ell(ctx, x, y, rx, ry, rot, fill, stroke, lw = 2) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

export function lgrad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}
