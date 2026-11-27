/**
 * Shared interactive Canvas UI button registry, hit-testing, and vintage
 * brass/wood/gold storybook button renderer.
 */

import { drawRoundedRect } from '../art/surface-textures.js';

export class UiButtonRegistry {
  constructor() {
    this.buttons = [];
  }

  clear() {
    this.buttons.length = 0;
  }

  register(id, x, y, w, h, action) {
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
    this.register(id, x, y, w, h, action);
    const hovered = hoveredId === id;
    const dy = hovered ? y - 1 : y;

    ctx.save();
    drawRoundedRect(ctx, x, y + 4, w, h, 10);
    ctx.fillStyle = 'rgba(18, 8, 3, 0.56)';
    ctx.fill();

    drawRoundedRect(ctx, x, dy, w, h, 10);
    if (style === 'primary') {
      const grad = ctx.createLinearGradient(x, dy, x, dy + h);
      grad.addColorStop(0, hovered ? '#fef08a' : '#f8c84a');
      grad.addColorStop(1, hovered ? '#f59e0b' : '#cf7612');
      ctx.fillStyle = grad;
    } else if (style === 'danger') {
      ctx.fillStyle = hovered ? '#ef4444' : '#b91c1c';
    } else {
      const grad = ctx.createLinearGradient(x, dy, x, dy + h);
      grad.addColorStop(0, hovered ? '#4d2b16' : '#351d0f');
      grad.addColorStop(1, hovered ? '#351d0f' : '#231209');
      ctx.fillStyle = grad;
    }
    ctx.fill();
    ctx.strokeStyle = style === 'primary' ? '#26140b' : '#d9912b';
    ctx.lineWidth = style === 'primary' ? 3 : 2.4;
    ctx.stroke();

    // Subtle top brass highlight strip
    ctx.fillStyle = style === 'primary' ? 'rgba(255, 255, 230, 0.34)' : 'rgba(255, 224, 156, 0.12)';
    drawRoundedRect(ctx, x + 4, dy + 3, w - 8, 6, 4);
    ctx.fill();

    ctx.fillStyle = style === 'primary' ? '#221006' : '#fdf0d2';
    ctx.font = `900 ${h >= 50 ? 20 : 14}px "Trebuchet MS", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + w * 0.5, dy + h * 0.52);
    ctx.restore();
  }
}
