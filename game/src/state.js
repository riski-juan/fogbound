// Fogbound — mutable game state and the small helpers that change it.
// Nothing here draws or listens; it only holds the night as it stands.

import { RADIO_FREQUENCY, SHIP_FULL_SECONDS, SHIP_WARNED_RATE } from './config.js';

// A brand-new night. The keeper starts on the pier, empty-handed.
export function newNight() {
  return {
    room: 'pier',
    keeperX: 640,
    walkTarget: null,
    facing: 1,
    walking: false,
    pendingUse: null, // { item, hotspot } waiting for the keeper to arrive
    pendingLook: null, // hotspot id waiting for the keeper to arrive
    pendingExit: null, // exit id waiting for the keeper to arrive
    inventory: [],
    selected: null,
    flags: {
      keyTaken: false,
      lensClean: false,
      tankFilled: false,
      gearTurned: false,
      lampLit: false,
      letterRead: false,
      radioWarned: false,
      cabinetLooted: false,
      storeUnlocked: false,
      boatAsked: false,
    },
    ship: 0, // percent of the way to the rocks
    shipRate: 100 / SHIP_FULL_SECONDS, // percent per second
    warned: false,
    elapsed: 0,
    paused: false,
    muted: false,
    dialogue: null, // { speaker, lines, index } or null
    ending: null, // 'a' | 'b' | 'c' | 'd' once the night is over
    title: true, // title screen is up
    started: false,
    hover: null,
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function takeItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function dropItem(state, id) {
  state.inventory = state.inventory.filter((held) => held !== id);
  if (state.selected === id) state.selected = null;
}

export function setFlag(state, name) {
  state.flags[name] = true;
}

export function flagOn(state, name) {
  return state.flags[name] === true;
}

// Advance the ship toward the rocks. Called once per frame with dt seconds.
export function tickShip(state, dt) {
  if (state.paused || state.title || state.ending) return;
  state.ship = Math.min(100, state.ship + state.shipRate * dt);
}

// The radio warning slows the ship: the captain throttles down and holds west.
export function warnShip(state) {
  state.warned = true;
  state.flags.radioWarned = true;
  state.shipRate = (100 / SHIP_FULL_SECONDS) * SHIP_WARNED_RATE;
}

// Open a dialogue box. Lines are [speaker, text] pairs.
export function say(state, lines) {
  const first = lines[0];
  state.dialogue = { speaker: first[0], lines, index: 0 };
}

export function dialogueDone(state) {
  return state.dialogue === null;
}

// Advance one line. Returns true when the box closes.
export function advanceDialogue(state) {
  if (!state.dialogue) return true;
  state.dialogue.index += 1;
  if (state.dialogue.index >= state.dialogue.lines.length) {
    state.dialogue = null;
    return true;
  }
  state.dialogue.speaker = state.dialogue.lines[state.dialogue.index][0];
  return false;
}

export function currentLine(state) {
  if (!state.dialogue) return null;
  return state.dialogue.lines[state.dialogue.index][1];
}

// Which ending, if any, has the night earned right now?
export function endingFor(state) {
  if (state.flags.lampLit) return 'a';
  if (state.ship >= 100) return state.warned ? 'c' : 'b';
  return null;
}

// The lamp can only catch when glass, oil and gear are all ready.
export function lampReady(state) {
  return state.flags.lensClean && state.flags.tankFilled && state.flags.gearTurned;
}

// One-line summary for the ending screen.
export function nightSummary(state) {
  const minutes = Math.floor(state.elapsed / 60);
  const seconds = Math.floor(state.elapsed % 60).toString().padStart(2, '0');
  return `Time: ${minutes}:${seconds} · Items carried: ${state.inventory.length} · Ship at ${Math.floor(state.ship)}%`;
}

// The frequency the keeper would dial, if they know it.
export function knownFrequency(state) {
  return state.flags.letterRead ? RADIO_FREQUENCY : null;
}
