// Fogbound — the world rules: what each hotspot does, what each item is
// for, how rooms connect, and how the night ends. Rendering never lives
// here; this module only decides what happens when the keeper acts.

import { LINES, ROOMS } from './config.js';
import {
  advanceDialogue,
  dropItem,
  endingFor,
  flagOn,
  hasItem,
  lampReady,
  say,
  setFlag,
  takeItem,
  warnShip,
} from './state.js';

export function roomDef(state) {
  return ROOMS[state.room];
}

// Every clickable thing in the current room: hotspots plus exits.
export function clickables(state) {
  const def = roomDef(state);
  return [...def.hotspots, ...def.exits.map((e) => ({ ...e, exit: true }))];
}

export function findClickable(state, id) {
  return clickables(state).find((c) => c.id === id) || null;
}

export function hotspotCenter(spot) {
  return { x: spot.x + spot.w / 2, y: spot.y + spot.h / 2 };
}

function inside(spot, x, y) {
  return x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h;
}

export function clickableAt(state, x, y) {
  // Where hotspots overlap (the burner sits inside the lens), the
  // smallest one wins: it is the most specific thing under the cursor.
  const hits = clickables(state).filter((c) => inside(c, x, y));
  if (hits.length === 0) return null;
  hits.sort((a, b) => a.w * a.h - b.w * b.h);
  return hits[0];
}

// --- Using things -------------------------------------------------------

function useOnHotspot(state, item, spotId) {
  const f = state.flags;
  switch (spotId) {
    case 'lens':
      if (item === 'rag' && !f.lensClean) {
        setFlag(state, 'lensClean');
        dropItem(state, 'rag');
        say(state, LINES.lensClean);
        return true;
      }
      break;
    case 'oiltank':
      if (item === 'oil' && !f.tankFilled) {
        setFlag(state, 'tankFilled');
        dropItem(state, 'oil');
        say(state, LINES.tankFull);
        return true;
      }
      break;
    case 'gear':
      if (item === 'wrench' && !f.gearTurned) {
        setFlag(state, 'gearTurned');
        say(state, LINES.gearTurned);
        return true;
      }
      break;
    case 'flame':
      if (item === 'matches' && !f.lampLit) {
        if (lampReady(state)) {
          setFlag(state, 'lampLit');
          say(state, LINES.flameLit);
          return true;
        }
        say(state, LINES.flameUnready);
        return true;
      }
      break;
    case 'door-store':
      if (item === 'key' && !f.storeUnlocked) {
        setFlag(state, 'storeUnlocked');
        say(state, LINES.doorUnlocked);
        return true;
      }
      break;
    default:
      break;
  }
  return false;
}

// The keeper has arrived at a hotspot. Resolve what happens:
// with a selected item, try the combination; otherwise examine it.
export function arriveAt(state, spotId) {
  const spot = findClickable(state, spotId);
  if (!spot) return;
  if (spot.exit) {
    travel(state, spot);
    return;
  }
  if (state.selected) {
    const item = state.selected;
    if (useOnHotspot(state, item, spotId)) return;
    say(state, LINES.wrongItem);
    return;
  }
  examine(state, spotId);
}

function examine(state, spotId) {
  const f = state.flags;
  switch (spotId) {
    case 'crate':
      if (!f.keyTaken) {
        setFlag(state, 'keyTaken');
        takeItem(state, 'key');
        say(state, LINES.crate);
      } else {
        say(state, LINES.crateEmpty);
      }
      return;
    case 'signpost':
      say(state, LINES.signpost);
      return;
    case 'lamppost':
      say(state, LINES.lamppost);
      return;
    case 'gulls':
      say(state, LINES.gulls);
      return;
    case 'rowboat': {
      if (!f.boatAsked) {
        setFlag(state, 'boatAsked');
        say(state, LINES.rowboat);
      } else {
        say(state, LINES.rowboatLeave);
        state.dialogue.after = 'leave';
      }
      return;
    }
    case 'lens':
      say(state, f.lampLit ? LINES.lensLit : f.lensClean ? LINES.lensClean : LINES.lensDirty);
      return;
    case 'gear':
      say(state, f.gearTurned ? LINES.gearTurned : LINES.gearStuck);
      return;
    case 'oiltank':
      say(state, f.tankFilled ? LINES.tankFull : LINES.tankEmpty);
      return;
    case 'cabinet':
      if (!f.cabinetLooted) {
        setFlag(state, 'cabinetLooted');
        takeItem(state, 'bulb');
        say(state, LINES.cabinet);
      } else {
        say(state, LINES.cabinetEmpty);
      }
      return;
    case 'flame':
      if (f.lampLit) say(state, LINES.lensLit);
      else say(state, LINES.flameUnready);
      return;
    case 'radio':
      if (!hasItem(state, 'letter') && !f.letterRead) {
        say(state, LINES.radioStatic);
      } else if (!f.radioWarned) {
        warnShip(state);
        say(state, LINES.radioCall);
      } else {
        say(state, LINES.radioAgain);
      }
      return;
    case 'desk':
      if (!f.letterRead) {
        setFlag(state, 'letterRead');
        takeItem(state, 'letter');
        say(state, LINES.deskLetter);
      } else {
        say(state, LINES.deskEmpty);
      }
      return;
    case 'bunk':
      say(state, LINES.bunk);
      return;
    case 'kettle':
      say(state, LINES.kettle);
      return;
    case 'window':
      say(state, LINES.window);
      return;
    case 'shelf-oil':
      if (!hasItem(state, 'oil')) {
        takeItem(state, 'oil');
        say(state, [['Wren', 'The oil can. Heavy, full, and smelling of the sea.']]);
      } else say(state, [['Wren', 'I already have the oil.']]);
      return;
    case 'shelf-matches':
      if (!hasItem(state, 'matches')) {
        takeItem(state, 'matches');
        say(state, [['Wren', 'Matches. Dry, thank the saints.']]);
      } else say(state, [['Wren', 'I already have the matches.']]);
      return;
    case 'shelf-rag':
      if (!hasItem(state, 'rag')) {
        takeItem(state, 'rag');
        say(state, [['Wren', 'A rag, stiff with salt. It will do for the glass.']]);
      } else say(state, [['Wren', 'I already have the rag.']]);
      return;
    case 'shelf-wrench':
      if (!hasItem(state, 'wrench')) {
        takeItem(state, 'wrench');
        say(state, [['Wren', 'The wrench. The gear will turn now, or it will answer to this.']]);
      } else say(state, [['Wren', 'I already have the wrench.']]);
      return;
    case 'barrel':
      say(state, LINES.barrel);
      return;
    default:
      say(state, LINES.wrongItem);
  }
}

// --- Travel -------------------------------------------------------------

export function travel(state, exit) {
  if (exit.locked && !state.flags.storeUnlocked) {
    if (hasItem(state, 'key')) {
      state.flags.storeUnlocked = true;
      state.selected = null;
      say(state, LINES.doorUnlocked);
      return;
    }
    say(state, LINES.doorLocked);
    return;
  }
  state.room = exit.to;
  state.keeperX = exit.to === 'pier' ? 880 : exit.to === 'lamp' ? 120 : exit.to === 'radio' ? 120 : 120;
  state.walkTarget = null;
  state.walking = false;
  state.selected = null;
}

// --- Dialogue flow ------------------------------------------------------

// Called when a dialogue box closes. Some lines carry consequences.
export function afterDialogue(state) {
  const after = state.dialogue ? state.dialogue.after : null;
  advanceDialogue(state);
  if (!state.dialogue) {
    if (after === 'leave') {
      state.ending = 'd';
      return;
    }
    const end = endingFor(state);
    if (end) state.ending = end;
  }
}

export { flagOn };
