// Story state and rules: rooms, hotspots, the chained puzzle, dialogue and endings.
// No drawing here. main.js asks this module what a click means; render.js paints it.
//
// The chain (each step unlocks the next):
//   1. Take the FISHING HOOK from the dock crate.
//   2. Fish the BRASS KEY out of the yard drain grate with the hook.
//   3. Unlock the cottage: OIL CAN, MATCHES, SHED KEY, the LOGBOOK (+ LETTER),
//      and the radio dialogue with Captain Mara.
//   4. Open the shed with the shed key: WRENCH and LENS CLOTH.
//   5. Lamp room: clean the lens (cloth), fill the lamp (oil), fix the gear
//      (wrench), light it (matches) -> Ending A (or secret Ending C).
//   Alternate: pry the dock locker with the hook for the FLARE GUN, then fire
//   it at the bell post -> Ending B. Let the ship reach the rocks -> Ending D.
import { SHIP_SECONDS } from './config.js';

export const ENDINGS = {
  A: { id: 'A', title: 'Ending A — First Light', text: 'The beam sweeps out over the water, slow and sure. Far off, the ship\'s lights swing wide of the rocks. By dawn the fog is gone, and the harbour master is rowing out with tea and questions. You kept the light. That is the whole job, and you did it.' },
  B: { id: 'B', title: 'Ending B — Bell and Fire', text: 'The flare blooms red over the harbour and the bell tolls through the fog. The ship anchors where she floats, safe until morning. The light stayed dark, though — and by spring, the board votes to close the station. You saved the ship. The lighthouse becomes a story people tell.' },
  C: { id: 'C', title: 'Ending C — The Keeper\'s Watch', text: 'The lamp turns, and you ring the old pattern Tomas taught you — three slow tolls — so the ship knows this light by name. In the logbook, under his last entry, you write your first: "Wren, keeper. Light burning. All well." The station stays open. The watch is yours now.' },
  D: { id: 'D', title: 'Ending D — The Rocks', text: 'The horn sounds once, closer than it should be, and then the fog takes the rest. By morning there are crates on the shingle and a lifeboat that found everyone in time — everyone. The board closes the station that winter. Some nights, the light has to be lit. This was one of them.' },
};

export function createState() {
  return {
    room: 'dock',
    flags: {},
    inventory: [],
    selected: null,
    ship: 100, // 100 = just sighted, 0 = on the rocks
    elapsed: 0,
    dialogue: null, // { lines: [{who, text}], index, choices }
    ending: null,
    message: null, // transient toast line
    bellRung: false,
    radioTopics: {},
  };
}

export function has(state, item) { return state.inventory.includes(item); }
export function give(state, item) { if (!has(state, item)) state.inventory.push(item); }
export function take(state, item) { state.inventory = state.inventory.filter((i) => i !== item); if (state.selected === item) state.selected = null; }
export function flag(state, name) { return !!state.flags[name]; }
export function setFlag(state, name) { state.flags[name] = true; }

/** Rooms: walk band, exits and hotspots. Rects are in 1280x720 logical space. */
export const ROOMS = {
  dock: {
    name: 'The Dock',
    walk: { yMin: 470, yMax: 600 },
    start: { x: 640, y: 540 },
    hotspots: [
      { id: 'crate', name: 'Fish Crate', rect: { x: 150, y: 430, w: 150, h: 110 }, stand: { x: 240, y: 545 } },
      { id: 'rowboat', name: 'Rowboat', rect: { x: 430, y: 470, w: 260, h: 90 }, stand: { x: 560, y: 560 } },
      { id: 'locker', name: 'Dock Locker', rect: { x: 1010, y: 400, w: 110, h: 150 }, stand: { x: 1010, y: 550 } },
      { id: 'bellpost', name: 'Fog Bell', rect: { x: 1160, y: 330, w: 90, h: 220 }, stand: { x: 1140, y: 555 } },
      { id: 'ship', name: 'The Ship', rect: { x: 700, y: 180, w: 320, h: 160 }, stand: { x: 860, y: 520 } },
      { id: 'toyard', name: 'Path to the Lighthouse', rect: { x: 0, y: 300, w: 90, h: 320 }, stand: { x: 90, y: 545 }, exit: 'yard' },
    ],
  },
  yard: {
    name: 'Lighthouse Yard',
    walk: { yMin: 480, yMax: 610 },
    start: { x: 200, y: 560 },
    hotspots: [
      { id: 'grate', name: 'Drain Grate', rect: { x: 300, y: 540, w: 120, h: 60 }, stand: { x: 360, y: 570 } },
      { id: 'cottage', name: 'Cottage Door', rect: { x: 520, y: 330, w: 120, h: 220 }, stand: { x: 580, y: 555 }, exit: 'cottage' },
      { id: 'shed', name: 'Tool Shed', rect: { x: 880, y: 360, w: 200, h: 190 }, stand: { x: 970, y: 560 } },
      { id: 'tower', name: 'Tower Door', rect: { x: 1090, y: 300, w: 110, h: 250 }, stand: { x: 1110, y: 560 }, exit: 'lamproom' },
      { id: 'todock', name: 'Path to the Dock', rect: { x: 0, y: 320, w: 90, h: 300 }, stand: { x: 90, y: 560 }, exit: 'dock' },
    ],
  },
  cottage: {
    name: "Keeper's Cottage",
    walk: { yMin: 500, yMax: 620 },
    start: { x: 640, y: 580 },
    hotspots: [
      { id: 'stove', name: 'Iron Stove', rect: { x: 120, y: 330, w: 170, h: 230 }, stand: { x: 220, y: 575 } },
      { id: 'table', name: 'Table & Logbook', rect: { x: 430, y: 420, w: 280, h: 130 }, stand: { x: 570, y: 580 } },
      { id: 'radio', name: 'Radio Set', rect: { x: 790, y: 350, w: 180, h: 140 }, stand: { x: 870, y: 575 } },
      { id: 'shelf', name: 'Shelf', rect: { x: 1000, y: 300, w: 200, h: 120 }, stand: { x: 1080, y: 575 } },
      { id: 'keyhook', name: 'Key Hook', rect: { x: 330, y: 280, w: 80, h: 110 }, stand: { x: 370, y: 575 } },
      { id: 'outyard', name: 'Door to the Yard', rect: { x: 1180, y: 300, w: 100, h: 320 }, stand: { x: 1180, y: 580 }, exit: 'yard' },
    ],
  },
  lamproom: {
    name: 'The Lamp Room',
    walk: { yMin: 500, yMax: 620 },
    start: { x: 640, y: 580 },
    hotspots: [
      { id: 'lens', name: 'Great Lens', rect: { x: 440, y: 140, w: 400, h: 330 }, stand: { x: 640, y: 570 } },
      { id: 'lamp', name: 'Oil Lamp', rect: { x: 590, y: 250, w: 100, h: 120 }, stand: { x: 640, y: 575 } },
      { id: 'gear', name: 'Turning Gear', rect: { x: 880, y: 380, w: 170, h: 170 }, stand: { x: 950, y: 580 } },
      { id: 'railing', name: 'Gallery Railing', rect: { x: 60, y: 420, w: 300, h: 110 }, stand: { x: 210, y: 575 } },
      { id: 'downstairs', name: 'Stairs Down', rect: { x: 1180, y: 320, w: 100, h: 300 }, stand: { x: 1180, y: 580 }, exit: 'yard' },
    ],
  },
};

function say(state, lines, choices) {
  state.dialogue = { lines: lines.map((l) => (typeof l === 'string' ? { who: 'Wren', text: l } : l)), index: 0, choices: choices || null };
}

export function introDialogue(state) {
  say(state, [
    { who: 'Wren', text: 'Fog\'s in thick tonight. And there — a ship\'s lights, coming straight for the rocks.' },
    { who: 'Wren', text: 'The lamp\'s dark. Tomas is gone, the light is mine, and I have maybe ten minutes before she\'s too close.' },
    { who: 'Wren', text: 'Think, Wren. The lamp needs oil, a clean lens, a turning gear and a flame. Start with what\'s at hand.' },
  ]);
}

/** Interact with a hotspot. `useItem` is the selected inventory item or null. Returns a sound cue name or null. */
export function interact(state, hotspotId, useItem) {
  const room = state.room;
  const f = state.flags;

  // --- Dock ---
  if (room === 'dock' && hotspotId === 'crate') {
    if (!flag(state, 'hookTaken')) { setFlag(state, 'hookTaken'); give(state, 'hook'); say(state, ['A fishing hook on a line, left in the crate. This could fish more than fish.']); return 'pickup'; }
    say(state, ['Just fish scales and old rope now.']); return null;
  }
  if (room === 'dock' && hotspotId === 'rowboat') {
    say(state, ['The rowboat\'s half full of rainwater. No rowing out tonight — the fog would eat me.']); return null;
  }
  if (room === 'dock' && hotspotId === 'locker') {
    if (flag(state, 'flareTaken')) { say(state, ['Empty. The locker door hangs open.']); return null; }
    if (useItem === 'hook') { setFlag(state, 'flareTaken'); give(state, 'flare'); say(state, ['The hook bites under the rusted latch — POP. A flare gun, one cartridge. Loud, bright, brief.']); return 'unlock'; }
    say(state, ['Rusted shut. The latch is swollen with salt. Something thin and strong could pry it.']); return null;
  }
  if (room === 'dock' && hotspotId === 'bellpost') {
    if (useItem === 'flare') {
      state.ending = ENDINGS.B; return 'flare';
    }
    if (!flag(state, 'bellRung')) { setFlag(state, 'bellRung'); say(state, ['CLANG. The fog bell tolls out over the water. Somewhere out there, a watch officer just looked up.']); return 'bell'; }
    say(state, ['The bell hangs still. Ringing it again won\'t move the ship — a light, or a flare, might.']); return 'bell';
  }
  if (room === 'dock' && hotspotId === 'ship') {
    const d = Math.round(state.ship);
    say(state, [`The ship's lights, ${d > 60 ? 'still far off' : d > 30 ? 'closing fast' : 'terrifyingly close'}. Her horn sounds lost in the fog.`]); return null;
  }

  // --- Yard ---
  if (room === 'yard' && hotspotId === 'grate') {
    if (flag(state, 'keyTaken')) { say(state, ['Just dark water running under the grate now.']); return null; }
    if (useItem === 'hook') { setFlag(state, 'keyTaken'); give(state, 'brasskey'); say(state, ['Down the hook goes... something glints. A brass key, fished from the drain! Tomas must have dropped it the night he left.']); return 'pickup'; }
    say(state, ['Something small and brass glints under the grate, just out of finger reach.']); return null;
  }
  if (room === 'yard' && hotspotId === 'cottage') {
    if (flag(state, 'cottageOpen')) return 'exit';
    if (useItem === 'brasskey') { setFlag(state, 'cottageOpen'); say(state, ['The brass key turns with a sigh. The cottage door swings open — warm, dark, smelling of tea and lamp oil.']); return 'unlock'; }
    say(state, ['Locked. The cottage door needs its brass key.']); return null;
  }
  if (room === 'yard' && hotspotId === 'shed') {
    if (flag(state, 'shedOpen')) {
      if (!flag(state, 'shedLooted')) { setFlag(state, 'shedLooted'); give(state, 'wrench'); give(state, 'cloth'); say(state, ['Inside: a heavy wrench and the soft lens cloth, folded twice. Everything the lamp room wants.']); return 'pickup'; }
      say(state, ['Empty shelves and the smell of creosote.']); return null;
    }
    if (useItem === 'shedkey') { setFlag(state, 'shedOpen'); say(state, ['The little iron key clicks. The shed door creaks open.']); return 'unlock'; }
    say(state, ['Padlocked. A small iron key would do it — the kind that hangs by a cottage door.']); return null;
  }

  // --- Cottage ---
  if (room === 'cottage' && hotspotId === 'stove') {
    if (!flag(state, 'matchesTaken')) { setFlag(state, 'matchesTaken'); give(state, 'matches'); say(state, ['In the stove drawer: storm matches, dry as kindling. Tomas never trusted a lighter.']); return 'pickup'; }
    say(state, ['Cold ashes. The kettle\'s still warm, somehow.']); return null;
  }
  if (room === 'cottage' && hotspotId === 'table') {
    if (!flag(state, 'logbookRead')) {
      setFlag(state, 'logbookRead'); give(state, 'letter');
      say(state, [
        { who: 'Logbook', text: '"Last entry. Lens wants cleaning, lamp wants oil, gear wants the wrench — in any order, then light her. — T."' },
        { who: 'Wren', text: 'And tucked inside... a letter. "Wren — the light is yours now. Keep it turning." Oh, Tomas.' },
      ]);
      return 'pickup';
    }
    say(state, ['The logbook lies open at Tomas\'s last entry. Clean, fill, fix, light.']); return null;
  }
  if (room === 'cottage' && hotspotId === 'shelf') {
    if (!flag(state, 'oilTaken')) { setFlag(state, 'oilTaken'); give(state, 'oil'); say(state, ['The oil can, nearly full. It sloshes as I lift it.']); return 'pickup'; }
    say(state, ['Tea tins, a chipped mug, and forty years of tide tables.']); return null;
  }
  if (room === 'cottage' && hotspotId === 'keyhook') {
    if (!flag(state, 'shedKeyTaken')) { setFlag(state, 'shedKeyTaken'); give(state, 'shedkey'); say(state, ['The shed key, on its loop of twine, right where it always hangs.']); return 'pickup'; }
    say(state, ['Just the bare hook now.']); return null;
  }
  if (room === 'cottage' && hotspotId === 'radio') {
    radioDialogue(state); return 'radio';
  }

  // --- Lamp room ---
  if (room === 'lamproom' && hotspotId === 'lens') {
    if (flag(state, 'lensClean')) { say(state, ['The great lens gleams, ring upon ring of glass. Ready to throw light for miles.']); return null; }
    if (useItem === 'cloth') { setFlag(state, 'lensClean'); say(state, ['Slow circles with the chamois. Salt and soot come away, and the glass begins to shine.']); return 'polish'; }
    say(state, ['The lens is filmed with salt and soot. It wants a soft cloth — the chamois from the shed.']); return null;
  }
  if (room === 'lamproom' && hotspotId === 'gear') {
    if (flag(state, 'gearFixed')) { say(state, ['The gear turns smooth and silent now. The beam will sweep like it should.']); return null; }
    if (useItem === 'wrench') { setFlag(state, 'gearFixed'); say(state, ['The wrench bites, the rust gives, and the gear rolls free with a deep clunk.']); return 'unlock'; }
    say(state, ['The turning gear is seized with rust. It wants a wrench and a strong arm.']); return null;
  }
  if (room === 'lamproom' && hotspotId === 'lamp') {
    if (flag(state, 'lampLit')) { say(state, ['The lamp burns steady behind the clean lens. The light is doing its work.']); return null; }
    if (useItem === 'oil') {
      if (flag(state, 'lampFilled')) { say(state, ['The lamp is already full.']); return null; }
      setFlag(state, 'lampFilled'); say(state, ['Oil glugs into the reservoir until the gauge reads full.']); return 'pour';
    }
    if (useItem === 'matches') {
      const missing = [];
      if (!flag(state, 'lensClean')) missing.push('the lens is still filthy');
      if (!flag(state, 'lampFilled')) missing.push('the lamp has no oil');
      if (!flag(state, 'gearFixed')) missing.push('the gear won\'t turn');
      if (missing.length) { say(state, [`Not yet — ${missing.join(', ')}. Light her now and she\'s just a candle in a dirty jar.`]); return null; }
      setFlag(state, 'lampLit');
      state.ending = flag(state, 'logbookRead') && flag(state, 'bellRung') ? ENDINGS.C : ENDINGS.A;
      return 'light';
    }
    say(state, ['The oil lamp at the heart of the lens. It wants oil, then a match — once the lens is clean and the gear turns.']); return null;
  }
  if (room === 'lamproom' && hotspotId === 'railing') {
    say(state, ['From the gallery the fog is a sea of its own. The ship\'s lights drift in it like a slow comet.']); return null;
  }

  // Exits handled by caller via hotspot.exit.
  return null;
}

function radioDialogue(state) {
  const topics = [];
  if (!state.radioTopics.ship) topics.push({ id: 'ship', label: '"Captain, where are you?"' });
  if (!state.radioTopics.lamp) topics.push({ id: 'lamp', label: '"What do you need from me?"' });
  if (!state.radioTopics.tomas) topics.push({ id: 'tomas', label: '"Did you know Tomas?"' });
  topics.push({ id: 'bye', label: '"Stand by, Captain."' });
  say(state, [
    { who: 'Radio', text: '— crackle — "…station, this is Captain Mara on the Alisande. We\'re blind in this fog. Is anyone there?"' },
  ], topics);
}

export function radioChoice(state, topicId) {
  state.radioTopics[topicId] = true;
  if (topicId === 'ship') {
    say(state, [
      { who: 'Wren', text: 'Alisande, this is Wren at the light. I can see your lights. You\'re heading for the rocks off the point.' },
      { who: 'Captain Mara', text: '"Then we\'re closer than our charts say. We\'ll slow to steerage way — but we need your light, or a mark we can see." — crackle —' },
    ]);
  } else if (topicId === 'lamp') {
    say(state, [
      { who: 'Captain Mara', text: '"Light the lamp and we\'ll steer by it. No lamp? A flare over the harbour and your fog bell would let us anchor till dawn. Either way — soon, keeper."' },
    ]);
  } else if (topicId === 'tomas') {
    say(state, [
      { who: 'Captain Mara', text: '"Tomas kept that light forty years. Said the trick was simple: clean glass, full oil, a gear that turns, and a keeper who doesn\'t panic. You\'ll do, Wren."' },
    ]);
  } else {
    say(state, [{ who: 'Wren', text: 'Stand by, Captain. I\'m on it.' }]);
  }
}

/** Advance the ship timer. Returns true when the ship reaches the rocks. */
export function tickShip(state, dt) {
  if (state.ending || state.dialogue) return false;
  state.elapsed += dt;
  state.ship = Math.max(0, 100 - (state.elapsed / SHIP_SECONDS) * 100);
  if (state.ship <= 0) { state.ending = ENDINGS.D; return true; }
  return false;
}

export function serialize(state) {
  return JSON.stringify({ room: state.room, flags: state.flags, inventory: state.inventory, ship: state.ship, elapsed: state.elapsed, radioTopics: state.radioTopics });
}
export function deserialize(state, text) {
  try {
    const d = JSON.parse(text);
    state.room = d.room || 'dock'; state.flags = d.flags || {}; state.inventory = d.inventory || [];
    state.ship = typeof d.ship === 'number' ? d.ship : 100; state.elapsed = d.elapsed || 0; state.radioTopics = d.radioTopics || {};
    return true;
  } catch { return false; }
}
