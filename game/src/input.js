// Mouse and keyboard input, converted into 1280x720 logical coordinates.
import { FIELD } from './config.js';

export function createInput(canvas, view) {
  const mouse = { x: FIELD.width / 2, y: FIELD.height / 2, down: false };
  const clicks = [];
  const keys = [];
  const held = new Set();

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    const px = (event.clientX - rect.left) * (canvas.width / rect.width);
    const py = (event.clientY - rect.top) * (canvas.height / rect.height);
    return { x: (px - view.x) / view.scale, y: (py - view.y) / view.scale };
  }

  canvas.addEventListener('mousemove', (e) => { const p = toLogical(e); mouse.x = p.x; mouse.y = p.y; });
  canvas.addEventListener('mousedown', (e) => {
    const p = toLogical(e);
    clicks.push({ x: p.x, y: p.y, button: e.button });
    mouse.down = true;
  });
  canvas.addEventListener('mouseup', () => { mouse.down = false; });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('touchstart', (e) => {
    const t = e.touches[0];
    const p = toLogical(t);
    clicks.push({ x: p.x, y: p.y, button: 0 });
    e.preventDefault();
  }, { passive: false });
  window.addEventListener('keydown', (e) => { keys.push(e.code); held.add(e.code); });
  window.addEventListener('keyup', (e) => { held.delete(e.code); });
  window.addEventListener('blur', () => { held.clear(); });

  return {
    mouse,
    takeClicks() { const c = clicks.slice(); clicks.length = 0; return c; },
    takeKeys() { const k = keys.slice(); keys.length = 0; return k; },
    isDown(code) { return held.has(code); },
  };
}

export function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}
