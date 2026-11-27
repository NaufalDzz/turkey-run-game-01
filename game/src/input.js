/**
 * Unified keyboard and mouse input controller with canvas coordinate
 * projection, one-shot press edges, and interactive UI hit-testing.
 */

import { GAME_HEIGHT, GAME_WIDTH } from './constants.js';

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

    this._onKeyDown = (e) => this.handleKeyDown(e);
    this._onKeyUp = (e) => this.handleKeyUp(e);
    this._onMouseMove = (e) => this.handleMouseMove(e);
    this._onMouseDown = (e) => this.handleMouseDown(e);
    this._onMouseUp = (e) => this.handleMouseUp(e);
    this._onContextMenu = (e) => e.preventDefault();
    this._onBlur = () => this.resetAll();

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('blur', this._onBlur);
    canvas.addEventListener('mousemove', this._onMouseMove);
    canvas.addEventListener('mousedown', this._onMouseDown);
    window.addEventListener('mouseup', this._onMouseUp);
    canvas.addEventListener('contextmenu', this._onContextMenu);
  }

  toCanvasCoords(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = rect.width > 0 ? GAME_WIDTH / rect.width : 1;
    const scaleY = rect.height > 0 ? GAME_HEIGHT / rect.height : 1;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  }

  handleKeyDown(event) {
    const code = event.code;
    if (
      code === 'Space' ||
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight'
    ) {
      event.preventDefault();
    }
    if (!this.keysDown.has(code)) {
      this.keysPressed.add(code);
    }
    this.keysDown.add(code);
  }

  handleKeyUp(event) {
    this.keysDown.delete(event.code);
  }

  handleMouseMove(event) {
    const pt = this.toCanvasCoords(event.clientX, event.clientY);
    this.mouseX = pt.x;
    this.mouseY = pt.y;
  }

  handleMouseDown(event) {
    const pt = this.toCanvasCoords(event.clientX, event.clientY);
    this.mouseX = pt.x;
    this.mouseY = pt.y;
    this.canvas.focus({ preventScroll: true });
    if (event.button === 0) {
      this.mouseDownLeft = true;
      this.mousePressedLeft = true;
      this.clickQueue.push({ x: pt.x, y: pt.y, button: 0 });
    } else if (event.button === 2) {
      this.mousePressedRight = true;
      this.clickQueue.push({ x: pt.x, y: pt.y, button: 2 });
    }
  }

  handleMouseUp(event) {
    if (event.button === 0) {
      this.mouseDownLeft = false;
    }
  }

  resetAll() {
    this.keysDown.clear();
    this.keysPressed.clear();
    this.mouseDownLeft = false;
    this.mousePressedLeft = false;
    this.mousePressedRight = false;
  }

  isDown(code) {
    return this.keysDown.has(code);
  }

  wasPressed(code) {
    return this.keysPressed.has(code);
  }

  get moveAxis() {
    let x = 0;
    if (this.isDown('ArrowLeft') || this.isDown('KeyA')) x -= 1;
    if (this.isDown('ArrowRight') || this.isDown('KeyD')) x += 1;
    return x;
  }

  get jumpHeld() {
    return this.isDown('Space') || this.isDown('ArrowUp') || this.isDown('KeyW');
  }

  get jumpPressed() {
    return this.wasPressed('Space') || this.wasPressed('ArrowUp') || this.wasPressed('KeyW');
  }

  get dashPressed() {
    return (
      this.wasPressed('ShiftLeft') ||
      this.wasPressed('ShiftRight') ||
      this.mousePressedRight
    );
  }

  get hideHeld() {
    return this.isDown('KeyE') || this.isDown('ArrowDown') || this.isDown('KeyS');
  }

  get hidePressed() {
    return this.wasPressed('KeyE') || this.wasPressed('ArrowDown') || this.wasPressed('KeyS');
  }

  get cluckPressed() {
    return this.wasPressed('KeyQ');
  }

  get restartPressed() {
    return this.wasPressed('KeyR');
  }

  get pausePressed() {
    return this.wasPressed('Escape') || this.wasPressed('KeyP');
  }

  get mutePressed() {
    return this.wasPressed('KeyM');
  }

  get confirmPressed() {
    return this.wasPressed('Enter') || this.wasPressed('Space');
  }

  consumeClicks() {
    if (this.clickQueue.length === 0) return [];
    const copy = this.clickQueue.slice();
    this.clickQueue.length = 0;
    return copy;
  }

  endFrame() {
    this.keysPressed.clear();
    this.mousePressedLeft = false;
    this.mousePressedRight = false;
  }

  destroy() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    window.removeEventListener('blur', this._onBlur);
    this.canvas.removeEventListener('mousemove', this._onMouseMove);
    this.canvas.removeEventListener('mousedown', this._onMouseDown);
    window.removeEventListener('mouseup', this._onMouseUp);
    this.canvas.removeEventListener('contextmenu', this._onContextMenu);
  }
}
