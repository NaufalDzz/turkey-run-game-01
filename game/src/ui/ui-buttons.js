/**
 * Lightweight canvas UI button hit-test registry for mouse interaction.
 */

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

  hitTest(mx, my) {
    for (let i = this.buttons.length - 1; i >= 0; i--) {
      const b = this.buttons[i];
      if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) return b;
    }
    return null;
  }
}
