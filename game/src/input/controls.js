/**
 * Unified keyboard and mouse input controller with canvas coordinate projection.
 */

import { GAME_HEIGHT, GAME_WIDTH } from '../sim/constants.js';

export class InputController {
  constructor(canvas) {
    this.canvas = canvas;
    this.keysDown = new Set();
    this.keysPressed = new Set();
    this.mouseX = GAME_WIDTH * 0.65;
    this.mouseY = GAME_HEIGHT * 0.5;
    this.mouseDownLeft = false;
    this.mousePressedLeft = false;
    this.mousePressedRight = false;
    this.clickQueue = [];
    this.hoveredButtonId = null;

    window.addEventListener('keydown', (e) => this.handleKeyDown(e));
    window.addEventListener('keyup', (e) => this.keysDown.delete(e.code));
    window.addEventListener('blur', () => this.resetAll());
    canvas.addEventListener('mousemove', (e) => { const p = this.toCanvasCoords(e.clientX, e.clientY); this.mouseX = p.x; this.mouseY = p.y; });
    canvas.addEventListener('mousedown', (e) => this.handleMouseDown(e));
    window.addEventListener('mouseup', (e) => { if (e.button === 0) this.mouseDownLeft = false; });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  toCanvasCoords(cx, cy) {
    const r = this.canvas.getBoundingClientRect();
    return { x: (cx - r.left) * (r.width > 0 ? GAME_WIDTH / r.width : 1), y: (cy - r.top) * (r.height > 0 ? GAME_HEIGHT / r.height : 1) };
  }

  handleKeyDown(e) {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    if (!this.keysDown.has(e.code)) this.keysPressed.add(e.code);
    this.keysDown.add(e.code);
  }

  handleMouseDown(e) {
    const p = this.toCanvasCoords(e.clientX, e.clientY);
    this.mouseX = p.x; this.mouseY = p.y;
    this.canvas.focus({ preventScroll: true });
    if (e.button === 0) { this.mouseDownLeft = true; this.mousePressedLeft = true; this.clickQueue.push({ x: p.x, y: p.y, button: 0 }); }
    else if (e.button === 2) { this.mousePressedRight = true; this.clickQueue.push({ x: p.x, y: p.y, button: 2 }); }
  }

  resetAll() { this.keysDown.clear(); this.keysPressed.clear(); this.mouseDownLeft = this.mousePressedLeft = this.mousePressedRight = false; }
  isDown(c) { return this.keysDown.has(c); }
  wasPressed(c) { return this.keysPressed.has(c); }
  get moveAxis() { return (this.isDown('ArrowRight') || this.isDown('KeyD') ? 1 : 0) - (this.isDown('ArrowLeft') || this.isDown('KeyA') ? 1 : 0); }
  get jumpHeld() { return this.isDown('Space') || this.isDown('ArrowUp') || this.isDown('KeyW'); }
  get jumpPressed() { return this.wasPressed('Space') || this.wasPressed('ArrowUp') || this.wasPressed('KeyW'); }
  get dashPressed() { return this.wasPressed('ShiftLeft') || this.wasPressed('ShiftRight') || this.mousePressedRight; }
  get hideHeld() { return this.isDown('KeyE') || this.isDown('ArrowDown') || this.isDown('KeyS'); }
  get cluckPressed() { return this.wasPressed('KeyQ'); }
  get restartPressed() { return this.wasPressed('KeyR'); }
  get pausePressed() { return this.wasPressed('Escape') || this.wasPressed('KeyP'); }
  get mutePressed() { return this.wasPressed('KeyM'); }
  get confirmPressed() { return this.wasPressed('Enter') || this.wasPressed('Space'); }

  consumeClicks() { const c = this.clickQueue.slice(); this.clickQueue.length = 0; return c; }
  endFrame() { this.keysPressed.clear(); this.mousePressedLeft = false; this.mousePressedRight = false; }
}
