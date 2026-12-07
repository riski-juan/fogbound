// Fogbound: The Keeper's Last Night — shared constants.
// An original point-and-click adventure: four painted rooms, a chained
// inventory puzzle (hook -> brass key -> cottage -> shed key -> wrench and
// cloth -> clean, fill, fix and light the lamp), a radio dialogue tree, a
// ship closing in through the fog on a soft timer, and four endings.

export const FIELD = { width: 1280, height: 720 };
export const FONT = 'Georgia, "Times New Roman", serif';
export const SAVE_KEY = 'fogbound-save-v1';
export const BEST_KEY = 'fogbound-endings-v1';

/** Seconds for the ship to cross from sighting to the rocks (soft timer). */
export const SHIP_SECONDS = 600;
/** Walk speed in logical pixels per second. */
export const WALK_SPEED = 260;

export const PALETTE = {
  backdrop: '#0a0e16',
  ink: '#e8e2d0',
  muted: '#9aa5b1',
  gold: '#e8b64c',
  panel: 'rgba(10, 14, 24, 0.88)',
  panelEdge: '#3a4a63',
  accent: '#7fd4c1',
  warn: '#e86a4c',
};

export const ITEMS = {
  hook: { name: 'Fishing Hook', blurb: 'A stout steel hook on a short line. Good for fishing things out of dark places.' },
  brasskey: { name: 'Brass Key', blurb: 'Heavy, green at the edges. Stamped with a tiny lighthouse.' },
  oil: { name: 'Oil Can', blurb: 'Lamp oil, nearly full. It sloshes when you walk.' },
  matches: { name: 'Matches', blurb: 'A dry box of storm matches. Keeper Tomas never trusted a lighter.' },
  shedkey: { name: 'Shed Key', blurb: 'A small iron key on a loop of twine.' },
  wrench: { name: 'Wrench', blurb: 'A heavy wrench, oiled and ready. It fits the lamp gear, surely.' },
  cloth: { name: 'Lens Cloth', blurb: 'Soft chamois, folded twice. For the great lens, and nothing else.' },
  flare: { name: 'Flare Gun', blurb: 'A brass flare gun with one red cartridge. Loud, bright, brief.' },
  letter: { name: "Keeper's Letter", blurb: 'Tomas\'s handwriting: "Wren — the light is yours now. Keep it turning."' },
};
