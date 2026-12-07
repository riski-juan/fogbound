// Fogbound — game data: rooms, hotspots, items, dialogue and endings.
// Everything the game shows or says lives here; the other modules only
// interpret this table. No code in this file reads anything from disk.

export const VIEW = { width: 1280, height: 720 };
export const FLOOR_Y = 560;
export const WALK_SPEED = 260;
export const INTERACT_RANGE = 110;

// The ship reaches the rocks after this many seconds at full speed.
export const SHIP_FULL_SECONDS = 360;
// After the radio warning the ship slows to this fraction of full speed.
export const SHIP_WARNED_RATE = 0.45;
// The radio frequency the letter reveals.
export const RADIO_FREQUENCY = '87.3';

export const ITEMS = {
  key: { name: 'Brass Key', glyph: '⚿', blurb: 'Heavy, cold, cut for the store-room door.' },
  oil: { name: 'Oil Can', glyph: '🛢', blurb: 'Sloshes. Enough for one long night.' },
  matches: { name: 'Matches', glyph: '🔥', blurb: 'A damp box, but the heads are dry.' },
  rag: { name: 'Rag', glyph: '🧹', blurb: 'Grey, stiff with salt, good for glass.' },
  wrench: { name: 'Wrench', glyph: '🔧', blurb: 'Fits the gear nut exactly. It would.' },
  letter: { name: "Harbour Letter", glyph: '✉', blurb: 'Orders, and a radio frequency: 87.3.' },
  bulb: { name: 'Spare Bulb', glyph: '💡', blurb: 'A spare for the lamp. Just in case.' },
};

// Hotspot rectangles are { x, y, w, h } in canvas pixels.
// `verb` is the hint shown when the keeper stands near.
export const ROOMS = {
  pier: {
    name: 'The Pier',
    hint: 'Click to walk · click a thing to use it · an item, then a hotspot, combines them',
    hotspots: [
      { id: 'crate', x: 120, y: 460, w: 140, h: 120, label: 'Fish crate', verb: 'Look inside' },
      { id: 'signpost', x: 40, y: 420, w: 90, h: 140, label: 'Signpost', verb: 'Read it' },
      { id: 'rowboat', x: 960, y: 510, w: 240, h: 90, label: 'Rowboat', verb: 'Climb in' },
      { id: 'lamppost', x: 1086, y: 360, w: 20, h: 200, label: 'Lamp post', verb: 'Look at it' },
      { id: 'gulls', x: 560, y: 180, w: 160, h: 90, label: 'Gulls', verb: 'Watch them' },
    ],
    exits: [
      { id: 'door-lamp', to: 'lamp', x: 830, y: 400, w: 110, h: 160, label: 'Lamp-room door' },
    ],
  },
  lamp: {
    name: 'The Lamp Room',
    hint: 'Clean glass, full oil, a gear that turns — then the flame',
    hotspots: [
      { id: 'lens', x: 545, y: 170, w: 190, h: 270, label: 'Fresnel lens', verb: 'Look at the lens' },
      { id: 'gear', x: 850, y: 460, w: 130, h: 130, label: 'Gear wheel', verb: 'Turn the gear' },
      { id: 'oiltank', x: 170, y: 450, w: 130, h: 130, label: 'Oil tank', verb: 'Check the tank' },
      { id: 'cabinet', x: 1070, y: 400, w: 110, h: 170, label: 'Cabinet', verb: 'Open it' },
      { id: 'flame', x: 610, y: 380, w: 60, h: 60, label: 'Lamp burner', verb: 'Light the lamp' },
    ],
    exits: [
      { id: 'stairs-radio', to: 'radio', x: 30, y: 470, w: 120, h: 100, label: 'Stairs down' },
      { id: 'door-store', to: 'store', x: 1150, y: 410, w: 100, h: 150, label: 'Store-room door', locked: true, key: 'key' },
    ],
  },
  radio: {
    name: 'The Radio Room',
    hint: 'A voice in the fog is worth a whole lamp — almost',
    hotspots: [
      { id: 'radio', x: 480, y: 400, w: 240, h: 130, label: 'Radio set', verb: 'Tune the radio' },
      { id: 'desk', x: 280, y: 450, w: 110, h: 100, label: 'Desk', verb: 'Search the desk' },
      { id: 'bunk', x: 880, y: 450, w: 220, h: 110, label: 'Bunk', verb: 'Look at the bunk' },
      { id: 'kettle', x: 140, y: 490, w: 80, h: 70, label: 'Kettle', verb: 'Touch the kettle' },
      { id: 'window', x: 690, y: 170, w: 230, h: 150, label: 'Window', verb: 'Look outside' },
    ],
    exits: [
      { id: 'stairs-lamp', to: 'lamp', x: 30, y: 470, w: 120, h: 100, label: 'Stairs up' },
    ],
  },
  store: {
    name: 'The Store Room',
    hint: 'Take what the night will need. Leave the rest.',
    hotspots: [
      { id: 'shelf-oil', x: 220, y: 320, w: 120, h: 90, label: 'Oil shelf', verb: 'Take the oil' },
      { id: 'shelf-matches', x: 380, y: 320, w: 120, h: 90, label: 'Matches shelf', verb: 'Take the matches' },
      { id: 'shelf-rag', x: 540, y: 320, w: 120, h: 90, label: 'Rag shelf', verb: 'Take the rag' },
      { id: 'shelf-wrench', x: 700, y: 320, w: 120, h: 90, label: 'Tool shelf', verb: 'Take the wrench' },
      { id: 'barrel', x: 900, y: 460, w: 120, h: 120, label: 'Barrel', verb: 'Look inside' },
    ],
    exits: [
      { id: 'door-lamp', to: 'lamp', x: 30, y: 450, w: 110, h: 120, label: 'Back to the lamp room' },
    ],
  },
};

// Dialogue is keyed by id; each entry is a list of [speaker, line].
export const LINES = {
  intro: [
    ['Wren', 'Last night of the light. One ship out there, one dark lamp, and me.'],
    ['Wren', 'The harbour letter says a steamer is coming in blind. If the lamp stays dark, she finds the rocks.'],
    ['Wren', 'Clean the glass. Fill the oil. Turn the gear. Then the flame. The lens first.'],
  ],
  crate: [
    ['Wren', 'Salt, rope, and — there. A brass key under the fish crate. The store room, then.'],
  ],
  crateEmpty: [
    ['Wren', 'Just salt and rope now. The key is already in my pocket.'],
  ],
  signpost: [
    ['Wren', 'LIGHTHOUSE, it says, as if anyone could miss it. The arrow points up the hill, into the fog.'],
  ],
  lamppost: [
    ['Wren', 'Dead as the rest of the town. The lamp room is the only light left to keep.'],
  ],
  gulls: [
    ['Wren', 'Even the gulls have gone quiet. Fog does that. It swallows sound first.'],
  ],
  rowboat: [
    ['Wren', 'The rowboat is ready. One push and the tide takes me home.'],
    ['Wren', 'But the steamer out there has no keeper of her own.'],
  ],
  rowboatLeave: [
    ['Wren', 'I push off. The lamp stays dark behind me.'],
    ['Wren', 'Some nights a keeper chooses the shore. This is one of them.'],
  ],
  lensDirty: [
    ['Wren', 'The lens is filmed with salt and soot. No light gets through glass like this.'],
    ['Wren', 'It wants a rag, and a patient hand.'],
  ],
  lensClean: [
    ['Wren', 'The glass is clear now. I can see my own face in it, and the sea beyond.'],
  ],
  lensLit: [
    ['Wren', 'The beam is out. It turns, slow and sure, combing the fog.'],
  ],
  gearStuck: [
    ['Wren', 'The gear will not budge. Salt has welded it in place. It wants a wrench.'],
  ],
  gearTurned: [
    ['Wren', 'There — the gear bites, and the whole lens carriage turns smooth as a mill wheel.'],
  ],
  tankEmpty: [
    ['Wren', 'The tank is dry as a bone. The oil can is in the store room.'],
  ],
  tankFull: [
    ['Wren', 'Full to the brim. One night of oil, if the night is kind.'],
  ],
  cabinet: [
    ['Wren', 'Spare wicks, a logbook, and a bulb that has never been used. I take the bulb.'],
  ],
  cabinetEmpty: [
    ['Wren', 'Nothing left but wicks and old logbooks.'],
  ],
  flameUnready: [
    ['Wren', 'Not yet. Glass, oil, gear — in that order. A lamp lit wrong is a lamp wasted.'],
  ],
  flameLit: [
    ['Wren', 'The match catches. The flame takes hold, and the lens throws it out over the water.'],
    ['Wren', 'First light. The steamer will see us now.'],
  ],
  doorLocked: [
    ['Wren', 'Locked. The store room keeps its own hours. The brass key should open it.'],
  ],
  doorUnlocked: [
    ['Wren', 'The key turns. Oil, matches, rags — everything the night needs.'],
  ],
  deskLetter: [
    ['Wren', "A harbour letter, still sealed. 'Steamer Meridian, due before dawn. Radio frequency 87.3.'"],
    ['Wren', 'If I can raise her on the radio, I can tell her where the rocks are.'],
  ],
  deskEmpty: [
    ['Wren', 'Ink, a pen, and yesterday’s weather. Nothing else.'],
  ],
  bunk: [
    ['Wren', 'My bunk, made neat for a keeper who will not sleep tonight.'],
  ],
  kettle: [
    ['Wren', 'Cold. The kettle went cold hours ago, with everything else.'],
  ],
  window: [
    ['Wren', 'Fog to the horizon, and somewhere in it, a steamer with her lights out.'],
  ],
  radioStatic: [
    ['Radio', '…shhh… crackle …shhh…'],
    ['Wren', 'Static. I need the frequency — the harbour letter has it.'],
  ],
  radioCall: [
    ['Radio', '…Meridian, Meridian, this is the lighthouse. Do you read?'],
    ['Captain Ilya', 'Lighthouse, this is Meridian. We read you faint. Fog like soup out here.'],
    ['Wren', 'Meridian, steer west of the bell buoy. The rocks are east of your line. Slow down — the lamp is coming.'],
    ['Captain Ilya', 'West of the buoy, slowing now. Thank you, keeper. We will watch for your light.'],
  ],
  radioAgain: [
    ['Radio', 'Meridian is holding west of the buoy, waiting on the light.'],
  ],
  barrel: [
    ['Wren', 'Rainwater and rust. Nothing the night needs.'],
  ],
  wrongItem: [
    ['Wren', 'That does nothing here.'],
  ],
  needKeyFirst: [
    ['Wren', 'The store room is locked. I need the key first.'],
  ],
};

export const ENDINGS = {
  a: {
    title: 'Ending A — First Light',
    body: 'The beam sweeps out over the water, slow and sure. Far off, the steamer’s lights swing wide of the rocks. By dawn the fog is gone, and the harbour master is rowing out with tea and questions. You kept the light. That is the whole job, and you did it.',
  },
  b: {
    title: 'Ending B — The Rocks',
    body: 'The fog never lifts. Somewhere out in the white, metal meets stone, and the night fills with shouting and bells. The lamp stayed dark, and the sea keeps what it is given. The keeper writes the report by candlelight, and does not sleep.',
  },
  c: {
    title: 'Ending C — The Voice in the Fog',
    body: 'The lamp never lit, but the voice did. The steamer turned west on the keeper’s word alone, and by dawn she is anchored safe in the harbour, her captain shaking the keeper’s hand. A light would have been better. A voice was enough.',
  },
  d: {
    title: 'Ending D — The Long Way Home',
    body: 'The rowboat slips from the pier into the fog, and the lighthouse shrinks behind. The keeper rows for the far shore, where the lamps are electric and nobody keeps a night watch. The steamer finds the harbour on her own — or she does not. The keeper never learns which.',
  },
};
