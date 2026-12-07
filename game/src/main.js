// Fogbound — the game loop and the DOM around the canvas.
// The canvas paints the night; this module runs it: walking, the ship's
// clock, clicks, keys, the dialogue box, the inventory strip, the title
// screen and the endings. It owns no game rules — those live in world.js.

import { ENDINGS, ITEMS, LINES, ROOMS, VIEW, WALK_SPEED } from './config.js';
import { drawScene } from './render.js';
import { attachInput, isWalkKey, trackHeldKeys, walkDirection } from './input.js';
import { chime, flare, horn, isMuted, pickup, setMuted, staticHiss, thunk, tick } from './sound.js';
import {
  currentLine,
  endingFor,
  newNight,
  nightSummary,
  say,
  tickShip,
} from './state.js';
import { afterDialogue, arriveAt, clickableAt, hotspotCenter, travel } from './world.js';
import { shotFromUrl, stageShot } from './shots.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const hudRoom = document.getElementById('room-name');
const hudHint = document.getElementById('hint');
const shipFill = document.getElementById('ship-fill');
const shipPct = document.getElementById('ship-pct');
const dialogueBox = document.getElementById('dialogue');
const dialogueSpeaker = document.getElementById('speaker');
const dialogueText = document.getElementById('dialogue-text');
const invSlots = document.getElementById('inv-slots');
const titleScreen = document.getElementById('title');
const beginButton = document.getElementById('begin-btn');
const endingScreen = document.getElementById('ending');
const endingTitle = document.getElementById('ending-title');
const endingBody = document.getElementById('ending-body');
const endingStats = document.getElementById('ending-stats');
const pausedOverlay = document.getElementById('paused');
const statusLine = document.getElementById('status');

let state = newNight();
let lastTime = 0;
let keyDir = 0;
let lastShipShown = -1;
let lastRoomShown = '';

function buildInventoryDom() {
  invSlots.innerHTML = '';
  for (let i = 0; i < 8; i += 1) {
    const slot = document.createElement('button');
    slot.className = 'slot';
    slot.type = 'button';
    slot.addEventListener('click', () => {
      const id = slot.dataset.item;
      if (!id || state.dialogue || state.title || state.ending) return;
      state.selected = state.selected === id ? null : id;
      tick();
      syncInventory();
    });
    invSlots.appendChild(slot);
  }
}

function syncInventory() {
  const slots = invSlots.children;
  for (let i = 0; i < slots.length; i += 1) {
    const slot = slots[i];
    const id = state.inventory[i];
    if (id) {
      slot.dataset.item = id;
      slot.textContent = ITEMS[id].glyph;
      slot.title = `${ITEMS[id].name} — ${ITEMS[id].blurb}`;
      slot.classList.toggle('selected', state.selected === id);
      slot.classList.remove('empty');
    } else {
      delete slot.dataset.item;
      slot.textContent = '';
      slot.title = '';
      slot.classList.remove('selected');
      slot.classList.add('empty');
    }
  }
}

function syncHud() {
  const room = ROOMS[state.room];
  if (lastRoomShown !== state.room) {
    lastRoomShown = state.room;
    hudRoom.textContent = room.name;
    hudHint.textContent = room.hint;
  }
  const pct = Math.floor(state.ship);
  if (pct !== lastShipShown) {
    lastShipShown = pct;
    shipFill.style.width = `${pct}%`;
    shipPct.textContent = `${pct}%`;
  }
}

function syncDialogue() {
  if (!state.dialogue) {
    dialogueBox.classList.add('hidden');
    return;
  }
  dialogueBox.classList.remove('hidden');
  dialogueSpeaker.textContent = state.dialogue.speaker;
  dialogueText.textContent = currentLine(state) || '';
}

function showEnding(id) {
  const end = ENDINGS[id];
  endingTitle.textContent = end.title;
  endingBody.textContent = end.body;
  endingStats.textContent = nightSummary(state);
  endingScreen.classList.remove('hidden');
  statusLine.textContent = `ending:${id}`;
}

function hideEnding() {
  endingScreen.classList.add('hidden');
}

function beginNight() {
  state.title = false;
  state.started = true;
  titleScreen.classList.add('hidden');
  say(state, LINES.intro);
  horn();
  statusLine.textContent = 'playing';
}

function restartNight() {
  state = newNight();
  hideEnding();
  buildInventoryDom();
  syncInventory();
  beginNight();
}

function walkTo(x) {
  state.walkTarget = Math.max(40, Math.min(VIEW.width - 40, x));
  state.pendingUse = null;
  state.pendingLook = null;
  state.pendingExit = null;
}

function walkToSpot(spot, pending) {
  const center = hotspotCenter(spot);
  state.walkTarget = Math.max(40, Math.min(VIEW.width - 40, center.x));
  state.pendingUse = pending?.use || null;
  state.pendingLook = pending?.look || null;
  state.pendingExit = pending?.exit || null;
}

function onSceneClick(x, y) {
  if (state.title || state.ending || state.paused) return;
  if (state.dialogue) {
    afterDialogue(state);
    if (state.ending) showEnding(state.ending);
    return;
  }
  const spot = clickableAt(state, x, y);
  const invBefore = state.inventory.length;
  const flagsBefore = JSON.stringify(state.flags);
  tick();
  if (!spot) {
    walkTo(x);
    return;
  }
  if (spot.exit) {
    walkToSpot(spot, { exit: spot });
    return;
  }
  if (state.selected) {
    walkToSpot(spot, { use: { item: state.selected, hotspot: spot.id } });
    return;
  }
  walkToSpot(spot, { look: spot.id });
  void invBefore;
  void flagsBefore;
}

function onSceneKey(key) {
  if (key === 'p' || key === 'P') {
    if (state.title || state.ending) return;
    state.paused = !state.paused;
    pausedOverlay.classList.toggle('hidden', !state.paused);
    return;
  }
  if (key === 'm' || key === 'M') {
    setMuted(!isMuted());
    return;
  }
  if (key === 'Escape') {
    state.selected = null;
    syncInventory();
    return;
  }
  if (key === 'Enter') {
    if (state.title) {
      beginNight();
      return;
    }
    if (state.ending) {
      restartNight();
      return;
    }
    if (state.dialogue) {
      onSceneClick(0, 0);
    }
  }
}

function update(dt) {
  if (state.paused || state.title || state.ending) return;
  state.elapsed += dt;
  tickShip(state, dt);
  // Continuous walking from held keys overrides a click target.
  if (keyDir !== 0) {
    state.walkTarget = null;
    state.keeperX += keyDir * WALK_SPEED * dt;
    state.keeperX = Math.max(30, Math.min(VIEW.width - 30, state.keeperX));
    state.facing = keyDir;
    state.walking = true;
  } else if (state.walkTarget !== null) {
    const dx = state.walkTarget - state.keeperX;
    const step = WALK_SPEED * dt;
    state.facing = dx >= 0 ? 1 : -1;
    if (Math.abs(dx) <= step) {
      state.keeperX = state.walkTarget;
      state.walkTarget = null;
      state.walking = false;
      resolveArrival();
    } else {
      state.keeperX += Math.sign(dx) * step;
      state.walking = true;
    }
  } else {
    state.walking = false;
  }
  if (!state.ending && !state.dialogue) {
    const end = endingFor(state);
    if (end) {
      state.ending = end;
      showEnding(end);
    }
  }
}

function resolveArrival() {
  const flagsBefore = JSON.stringify(state.flags);
  const invBefore = state.inventory.length;
  if (state.pendingExit) {
    const exit = state.pendingExit;
    state.pendingExit = null;
    travel(state, exit);
  } else if (state.pendingUse) {
    const { hotspot } = state.pendingUse;
    state.pendingUse = null;
    arriveAt(state, hotspot);
  } else if (state.pendingLook) {
    const spot = state.pendingLook;
    state.pendingLook = null;
    arriveAt(state, spot);
  }
  if (JSON.stringify(state.flags) !== flagsBefore) chime();
  else if (state.inventory.length > invBefore) pickup();
  else if (state.dialogue && state.dialogue.lines[state.dialogue.index]?.[0] === 'Radio') staticHiss();
  if (state.flags.lampLit && !state._flared) {
    state._flared = true;
    flare();
  }
  if (state.ending) showEnding(state.ending);
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000 || 0);
  lastTime = now;
  update(dt);
  drawScene(ctx, state, now / 1000);
  syncHud();
  syncInventory();
  syncDialogue();
  if (!window.__shotReady && state.started) window.__shotReady = true;
  requestAnimationFrame(frame);
}

function boot() {
  buildInventoryDom();
  syncInventory();
  attachInput(canvas, {
    onPoint: onSceneClick,
    onMove: (x, y) => {
      if (state.dialogue || state.title || state.ending) {
        state.hover = null;
        canvas.style.cursor = 'default';
        return;
      }
      const spot = clickableAt(state, x, y);
      state.hover = spot ? spot.id : null;
      canvas.style.cursor = spot ? 'pointer' : 'default';
      if (spot) {
        statusLine.textContent = spot.exit ? spot.label : `${spot.label} — ${spot.verb}`;
      }
    },
    onLeave: () => {
      state.hover = null;
    },
    onKey: (key) => {
      if (isWalkKey(key)) return; // held-key tracking owns these
      onSceneKey(key);
    },
  });
  trackHeldKeys((dir) => {
    keyDir = dir;
    if (dir !== 0) {
      state.walkTarget = null;
      state.pendingUse = null;
      state.pendingLook = null;
      state.pendingExit = null;
    }
  });
  beginButton.addEventListener('click', beginNight);
  endingScreen.addEventListener('click', () => {
    if (state.ending) restartNight();
  });
  dialogueBox.addEventListener('click', () => {
    if (state.dialogue) onSceneClick(0, 0);
  });
  const shot = shotFromUrl();
  if (shot) {
    state.title = false;
    stageShot(state, shot);
    titleScreen.classList.add('hidden');
    if (shot === 'end') showEnding('a');
  }
  requestAnimationFrame(frame);
}

boot();
