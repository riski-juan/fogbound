// Boot and the one loop: click-to-walk keeper, hotspot interaction, inventory
// combination, dialogue with typewriter text, the ship timer, save/continue,
// pause, four endings. ?shot=start|play|end stages a scene for screenshots.
import { BEST_KEY, FIELD, ITEMS, SAVE_KEY, WALK_SPEED } from './config.js';
import { ROOMS, createState, deserialize, interact, introDialogue, radioChoice, serialize, tickShip } from './state.js';
import { SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, choiceRect, createRenderer, inventoryRect, titleOptionRect } from './render.js';
import { createInput, inRect } from './input.js';
import { playCue, toggleMute } from './sound.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const canvas = document.getElementById('game');
const status = document.getElementById('status');
const state = createState();
const renderer = createRenderer(canvas);
const keeper = { x: 640, y: 540, facing: 1, walking: false, walkPhase: 0, target: null, pending: null };
const ui = { hoverId: null, hoverLabel: null, mx: 640, my: 360, toast: null, toastUntil: 0, dialogueChars: 0, hasSave: false, endingsSeen: [] };

function announce(msg) { status.textContent = msg; }

function loadMeta() {
  try {
    ui.hasSave = !!window.localStorage.getItem(SAVE_KEY);
    ui.endingsSeen = JSON.parse(window.localStorage.getItem(BEST_KEY) || '[]');
  } catch { ui.hasSave = false; ui.endingsSeen = []; }
}

function saveGame() {
  try { window.localStorage.setItem(SAVE_KEY, serialize(state)); ui.hasSave = true; toast('Saved.'); } catch { toast('Saving is unavailable here.'); }
}

function recordEnding(id) {
  if (!ui.endingsSeen.includes(id)) {
    ui.endingsSeen.push(id);
    try { window.localStorage.setItem(BEST_KEY, JSON.stringify(ui.endingsSeen)); } catch { /* private mode */ }
  }
  try { window.localStorage.removeItem(SAVE_KEY); ui.hasSave = false; } catch { /* ignore */ }
}

function toast(msg) { ui.toast = msg; ui.toastUntil = performance.now() + 2600; }

function startNew() {
  const fresh = createState();
  Object.assign(state, fresh);
  keeper.x = ROOMS.dock.start.x; keeper.y = ROOMS.dock.start.y; keeper.target = null; keeper.pending = null;
  introDialogue(state);
  ui.dialogueChars = 0;
  announce('Fogbound. A ship is coming through the fog. Light the lamp.');
}

function continueGame() {
  try {
    const text = window.localStorage.getItem(SAVE_KEY);
    if (text && deserialize(state, text)) {
      const s = ROOMS[state.room].start;
      keeper.x = s.x; keeper.y = s.y; keeper.target = null; keeper.pending = null;
      state.dialogue = null; state.ending = null;
      toast('Welcome back, keeper.');
      return true;
    }
  } catch { /* fall through */ }
  return false;
}

function goToRoom(roomId) {
  state.room = roomId;
  const s = ROOMS[roomId].start;
  keeper.x = s.x; keeper.y = s.y; keeper.target = null; keeper.pending = null; keeper.walking = false;
  playCue('click');
  announce(ROOMS[roomId].name);
}

function hotspotAt(x, y) {
  const room = ROOMS[state.room];
  for (let i = room.hotspots.length - 1; i >= 0; i -= 1) {
    if (inRect(x, y, room.hotspots[i].rect)) return room.hotspots[i];
  }
  return null;
}

function inventoryAt(x, y) {
  for (let i = 0; i < state.inventory.length; i += 1) {
    if (inRect(x, y, inventoryRect(i))) return state.inventory[i];
  }
  return null;
}

function doInteract(hotspot) {
  const useItem = state.selected;
  if (hotspot.exit) {
    if (hotspot.id === 'cottage' && !state.flags.cottageOpen) {
      const cue = interact(state, hotspot.id, useItem);
      if (cue) playCue(cue);
      ui.dialogueChars = 0;
      if (state.flags.cottageOpen && useItem) state.selected = null;
      return;
    }
    goToRoom(hotspot.exit);
    return;
  }
  const cue = interact(state, hotspot.id, useItem);
  if (cue === 'exit') { goToRoom('cottage'); return; }
  if (cue) playCue(cue);
  if (useItem && state.dialogue) state.selected = null;
  ui.dialogueChars = 0;
  if (state.ending) { recordEnding(state.ending.id); playCue('ending'); }
}

function handleClick(click, screenRef) {
  const { x, y, button } = click;

  if (screenRef.value === SCREEN_TITLE) {
    const options = ui.hasSave ? ['new', 'continue'] : ['new'];
    for (let i = 0; i < options.length; i += 1) {
      if (inRect(x, y, titleOptionRect(i))) {
        playCue('click');
        if (options[i] === 'continue' && continueGame()) screenRef.value = SCREEN_PLAY;
        else { startNew(); screenRef.value = SCREEN_PLAY; }
        return;
      }
    }
    return;
  }

  if (screenRef.value === SCREEN_OVER) {
    startNew(); screenRef.value = SCREEN_PLAY; return;
  }
  if (screenRef.value === SCREEN_PAUSED) return;

  if (button === 2) { state.selected = null; return; }

  // Dialogue advance / choices
  if (state.dialogue) {
    const d = state.dialogue;
    const line = d.lines[d.index];
    if (ui.dialogueChars < line.text.length) { ui.dialogueChars = line.text.length; return; }
    if (d.choices && d.index === d.lines.length - 1) {
      for (let i = 0; i < d.choices.length; i += 1) {
        if (inRect(x, y, choiceRect(i))) {
          const topic = d.choices[i].id;
          state.dialogue = null;
          radioChoice(state, topic);
          ui.dialogueChars = 0;
          playCue('radio');
          return;
        }
      }
      return;
    }
    d.index += 1;
    ui.dialogueChars = 0;
    if (d.index >= d.lines.length) state.dialogue = null;
    return;
  }

  // Inventory selection
  const item = inventoryAt(x, y);
  if (item) {
    if (state.selected === item) {
      state.dialogue = { lines: [{ who: ITEMS[item].name, text: ITEMS[item].blurb }], index: 0, choices: null };
      ui.dialogueChars = 0;
    } else {
      state.selected = item;
      playCue('click');
    }
    return;
  }

  // Hotspot: walk there first, then interact
  const hotspot = hotspotAt(x, y);
  if (hotspot) {
    keeper.target = { x: hotspot.stand.x, y: hotspot.stand.y };
    keeper.pending = hotspot;
    return;
  }

  // Plain walk (clamped to the room's walk band)
  const room = ROOMS[state.room];
  if (y > 60 && y < 636) {
    keeper.target = { x: Math.min(Math.max(x, 40), FIELD.width - 40), y: Math.min(Math.max(y, room.walk.yMin), room.walk.yMax) };
    keeper.pending = null;
  }
}

function updateKeeper(dt) {
  if (!keeper.target) { keeper.walking = false; return; }
  const dx = keeper.target.x - keeper.x;
  const dy = keeper.target.y - keeper.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 6) {
    keeper.x = keeper.target.x; keeper.y = keeper.target.y;
    keeper.target = null; keeper.walking = false;
    if (keeper.pending) { const h = keeper.pending; keeper.pending = null; doInteract(h); }
    return;
  }
  keeper.walking = true;
  keeper.facing = dx >= 0 ? 1 : -1;
  keeper.walkPhase += dt * 9;
  const step = Math.min(dist, WALK_SPEED * dt);
  keeper.x += (dx / dist) * step;
  keeper.y += (dy / dist) * step;
}

function runShot(name) {
  const scene = stageShot(name, state, keeper);
  ui.dialogueChars = scene.dialogueChars;
  loadMeta();
  let painted = 0;
  function paint() {
    renderer.draw(state, keeper, scene.screen, ui, 12.5);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, renderer.view);
  const screenRef = { value: SCREEN_TITLE };
  loadMeta();
  let last = performance.now();
  let hornAt = 45;

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    const t = now / 1000;

    for (const code of input.takeKeys()) {
      if (code === 'KeyM') toast(toggleMute() ? 'Sound off.' : 'Sound on.');
      if (code === 'KeyP' && (screenRef.value === SCREEN_PLAY || screenRef.value === SCREEN_PAUSED)) {
        screenRef.value = screenRef.value === SCREEN_PLAY ? SCREEN_PAUSED : SCREEN_PLAY;
      }
      if (code === 'KeyS' && screenRef.value !== SCREEN_TITLE) saveGame();
      if (code === 'Escape' && screenRef.value === SCREEN_PAUSED) { screenRef.value = SCREEN_TITLE; loadMeta(); }
      if (code === 'Enter' && screenRef.value === SCREEN_OVER) { startNew(); screenRef.value = SCREEN_PLAY; }
    }

    for (const click of input.takeClicks()) handleClick(click, screenRef);

    ui.mx = input.mouse.x; ui.my = input.mouse.y;
    if (screenRef.value === SCREEN_PLAY && !state.dialogue) {
      const h = hotspotAt(ui.mx, ui.my);
      ui.hoverId = h ? h.id : null;
      const item = inventoryAt(ui.mx, ui.my);
      ui.hoverLabel = item ? ITEMS[item].name : h ? (state.selected ? `${ITEMS[state.selected].name} → ${h.name}` : h.name) : null;
    } else { ui.hoverId = null; ui.hoverLabel = null; }

    if (screenRef.value === SCREEN_PLAY) {
      // Arrow keys / WASD walk: steer the keeper directly, cancelling any
      // pending click-to-walk hotspot interaction.
      if (!state.dialogue) {
        const dx = (input.isDown('ArrowRight') || input.isDown('KeyD') ? 1 : 0) - (input.isDown('ArrowLeft') || input.isDown('KeyA') ? 1 : 0);
        const dy = (input.isDown('ArrowDown') ? 1 : 0) - (input.isDown('ArrowUp') || input.isDown('KeyW') ? 1 : 0);
        // Note: S stays Save (see the key handler above), so down is ArrowDown only.
        if (dx !== 0 || dy !== 0) {
          const room = ROOMS[state.room];
          keeper.target = {
            x: Math.min(Math.max(keeper.x + dx * 140, 40), FIELD.width - 40),
            y: Math.min(Math.max(keeper.y + dy * 90, room.walk.yMin), room.walk.yMax),
          };
          keeper.pending = null;
        }
      }
      updateKeeper(dt);
      if (state.dialogue) {
        const line = state.dialogue.lines[state.dialogue.index];
        if (ui.dialogueChars < line.text.length) ui.dialogueChars = Math.min(line.text.length, ui.dialogueChars + dt * 55);
      }
      const wrecked = tickShip(state, dt);
      if (wrecked) { recordEnding('D'); playCue('horn'); }
      if (state.ending) screenRef.value = SCREEN_OVER;
      if (state.elapsed > hornAt && !state.ending) { playCue('horn'); hornAt += 75; }
    }

    if (ui.toast && now > ui.toastUntil) ui.toast = null;
    renderer.draw(state, keeper, screenRef.value, ui, t);
  }
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
