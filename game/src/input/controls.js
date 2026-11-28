/**
 * Unified keyboard + mouse input controller mapped cleanly to 1280x800 canvas space.
 */

import { GAME_HEIGHT, GAME_WIDTH } from '../sim/constants.js';

export class InputController {
  constructor(canvas) {
    this.canvas = canvas; this.held = new Set(); this.pressed = new Set(); this.clicks = [];
    this.mouseX = GAME_WIDTH * 0.5; this.mouseY = GAME_HEIGHT * 0.5;
    this.mousePressedLeft = false; this.mousePressedRight = false; this.hoveredButtonId = null;

    window.addEventListener('keydown', (e) => {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
      if (!this.held.has(e.code)) this.pressed.add(e.code);
      this.held.add(e.code);
    });
    window.addEventListener('keyup', (e) => this.held.delete(e.code));
    window.addEventListener('blur', () => { this.held.clear(); this.pressed.clear(); });

    const pt = (e) => { const r = canvas.getBoundingClientRect(); return { x: ((e.clientX - r.left) / Math.max(1, r.width)) * GAME_WIDTH, y: ((e.clientY - r.top) / Math.max(1, r.height)) * GAME_HEIGHT }; };
    canvas.addEventListener('mousemove', (e) => { const p = pt(e); this.mouseX = p.x; this.mouseY = p.y; });
    canvas.addEventListener('mousedown', (e) => {
      canvas.focus(); const p = pt(e); this.mouseX = p.x; this.mouseY = p.y;
      if (e.button === 0) { this.mousePressedLeft = true; this.clicks.push({ x: p.x, y: p.y, button: 0 }); }
      else if (e.button === 2) this.mousePressedRight = true;
    });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  wasPressed(c) { return this.pressed.has(c); }
  consumeClicks() { const out = this.clicks.slice(); this.clicks.length = 0; return out; }
  get moveAxis() { return (this.held.has('KeyD') || this.held.has('ArrowRight') ? 1 : 0) - (this.held.has('KeyA') || this.held.has('ArrowLeft') ? 1 : 0); }
  get jumpPressed() { return this.pressed.has('Space') || this.pressed.has('KeyW') || this.pressed.has('ArrowUp'); }
  get jumpHeld() { return this.held.has('Space') || this.held.has('KeyW') || this.held.has('ArrowUp'); }
  get dropHeld() { return this.held.has('KeyS') || this.held.has('ArrowDown'); }
  get dashPressed() { return this.pressed.has('ShiftLeft') || this.pressed.has('ShiftRight') || this.mousePressedRight; }
  get hideHeld() { return this.held.has('KeyE') || this.held.has('KeyS') || this.held.has('ArrowDown'); }
  get cluckPressed() { return this.pressed.has('KeyQ') || this.mousePressedLeft; }
  get confirmPressed() { return this.pressed.has('Space') || this.pressed.has('Enter'); }
  get pausePressed() { return this.pressed.has('Escape') || this.pressed.has('KeyP'); }
  get restartPressed() { return this.pressed.has('KeyR'); }
  get mutePressed() { return this.pressed.has('KeyM'); }
  endFrame() { this.pressed.clear(); this.mousePressedLeft = false; this.mousePressedRight = false; }
}
