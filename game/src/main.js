/**
 * Entry point for GOBBLE BREAK: Great Thanksgiving Escape.
 * Mounts the responsive 16:10 (1280x800) Canvas, binds keyboard & mouse input,
 * and drives the fixed-timestep simulation loop.
 */

import { FIXED_DT, GAME_HEIGHT, GAME_WIDTH } from './constants.js';
import { GobbleBreakEngine } from './engine.js';
import { InputController } from './input.js';

export function resizeCanvasToViewport(canvas) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const targetRatio = GAME_WIDTH / GAME_HEIGHT;
  let cssW = vw;
  let cssH = vw / targetRatio;
  if (cssH > vh) {
    cssH = vh;
    cssW = vh * targetRatio;
  }
  canvas.style.width = `${Math.floor(cssW)}px`;
  canvas.style.height = `${Math.floor(cssH)}px`;
  canvas.width = GAME_WIDTH;
  canvas.height = GAME_HEIGHT;
}

export function startGobbleBreak() {
  const canvas = document.getElementById('game-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  resizeCanvasToViewport(canvas);
  window.addEventListener('resize', () => resizeCanvasToViewport(canvas));

  const input = new InputController(canvas);
  const engine = new GobbleBreakEngine(input);

  let accumulator = 0;
  let lastTimestamp = performance.now();

  function tickFrame(now) {
    const rawDt = Math.min(0.05, Math.max(0, (now - lastTimestamp) / 1000));
    lastTimestamp = now;

    accumulator += rawDt;
    while (accumulator >= FIXED_DT) {
      engine.update(FIXED_DT);
      input.endFrame();
      accumulator -= FIXED_DT;
    }

    engine.render(ctx);
    requestAnimationFrame(tickFrame);
  }

  requestAnimationFrame(tickFrame);
}

startGobbleBreak();
