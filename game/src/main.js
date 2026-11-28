/**
 * Entry point for GOBBLE BREAK III: Great Thanksgiving Escape.
 * Mounts the 16:10 (1280x800) 2.5D storybook canvas, parses optional URL
 * seed/autostart/stage flags, and runs the fixed-timestep simulation loop.
 */

import { InputController } from './input/controls.js';
import { FIXED_DT, GAME_HEIGHT, GAME_WIDTH } from './sim/constants.js';
import { GobbleBreakLoop } from './sim/escape-loop.js';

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

  const params = new URLSearchParams(window.location.search);
  const bootOpts = {
    seed: params.get('seed') || undefined,
    stage: params.get('stage') || undefined,
    autostart: params.get('autostart') === '1',
  };

  const input = new InputController(canvas);
  const engine = new GobbleBreakLoop(input, bootOpts);

  let accumulator = 0;
  let lastTs = performance.now();

  function tickFrame(now) {
    const rawDt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
    lastTs = now;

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
