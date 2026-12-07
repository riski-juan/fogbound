// Screenshot scenes behind ?shot=start|play|end. Each stages a real game state
// the rules can reach: the title, a mid-game lamp room with inventory and a
// dialogue line, and the First Light ending.
import { ENDINGS, give, setFlag } from './state.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

export function stageShot(name, state, keeper) {
  if (name === 'play') {
    state.room = 'lamproom';
    state.ship = 62;
    state.elapsed = 228;
    setFlag(state, 'hookTaken'); setFlag(state, 'keyTaken'); setFlag(state, 'cottageOpen');
    setFlag(state, 'oilTaken'); setFlag(state, 'matchesTaken'); setFlag(state, 'shedKeyTaken');
    setFlag(state, 'shedOpen'); setFlag(state, 'shedLooted'); setFlag(state, 'logbookRead');
    give(state, 'brasskey'); give(state, 'oil'); give(state, 'matches'); give(state, 'wrench'); give(state, 'cloth'); give(state, 'letter');
    state.dialogue = { lines: [{ who: 'Wren', text: 'Clean glass, full oil, a gear that turns — then the flame. The lens first.' }], index: 0, choices: null };
    keeper.x = 300; keeper.y = 575; keeper.facing = 1; keeper.walking = false;
    return { screen: SCREEN_PLAY, dialogueChars: 9999 };
  }
  if (name === 'end') {
    state.room = 'lamproom';
    state.ship = 41;
    state.elapsed = 354;
    setFlag(state, 'lensClean'); setFlag(state, 'lampFilled'); setFlag(state, 'gearFixed'); setFlag(state, 'lampLit');
    give(state, 'brasskey'); give(state, 'letter');
    state.ending = ENDINGS.A;
    keeper.x = 640; keeper.y = 580; keeper.facing = 1; keeper.walking = false;
    return { screen: SCREEN_OVER, dialogueChars: 9999 };
  }
  state.room = 'dock';
  return { screen: SCREEN_TITLE, dialogueChars: 0 };
}
