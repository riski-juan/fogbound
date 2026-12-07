// Fogbound — pointer and keyboard input, translated into game intentions.
// This module knows about pixels and keys; the game loop decides what
// those intentions mean.

import { VIEW } from './config.js';

// Canvas pixels from a pointer event, honouring the canvas's on-screen size.
export function eventPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = VIEW.width / rect.width;
  const scaleY = VIEW.height / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

export function isWalkKey(key) {
  return key === 'ArrowLeft' || key === 'ArrowRight' || key === 'a' || key === 'A' || key === 'd' || key === 'D';
}

export function walkDirection(key) {
  if (key === 'ArrowLeft' || key === 'a' || key === 'A') return -1;
  return 1;
}

// Wire the canvas and the window. Handlers:
//   onPoint(x, y) — a click on the scene
//   onMove(x, y) — the pointer moving over the scene
//   onKey(key) — a keydown; returns true when the game used it
//   onLeave() — the pointer leaving the canvas
export function attachInput(canvas, handlers) {
  canvas.addEventListener('pointerdown', (event) => {
    const p = eventPoint(canvas, event);
    handlers.onPoint(p.x, p.y);
  });
  canvas.addEventListener('pointermove', (event) => {
    const p = eventPoint(canvas, event);
    handlers.onMove(p.x, p.y);
  });
  canvas.addEventListener('pointerleave', () => {
    if (handlers.onLeave) handlers.onLeave();
  });
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (handlers.onKey) handlers.onKey(event.key);
  });
}

// Hold-to-walk: track which walk keys are currently down.
export function trackHeldKeys(onChange) {
  const held = new Set();
  window.addEventListener('keydown', (event) => {
    if (!isWalkKey(event.key)) return;
    held.add(event.key);
    onChange(directionOf(held));
  });
  window.addEventListener('keyup', (event) => {
    if (!isWalkKey(event.key)) return;
    held.delete(event.key);
    onChange(directionOf(held));
  });
  window.addEventListener('blur', () => {
    held.clear();
    onChange(0);
  });
  return held;
}

function directionOf(held) {
  let dir = 0;
  for (const key of held) dir += walkDirection(key);
  return Math.max(-1, Math.min(1, dir));
}
