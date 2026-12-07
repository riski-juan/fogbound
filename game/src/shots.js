// Fogbound — screenshot staging. The URL query ?shot=start|play|end puts
// the game into a fixed, photogenic state for the screenshots, then raises
// window.__shotReady so an automated camera knows the frame is settled.
// Normal play never passes a shot parameter, so none of this runs for
// a player.

import { LINES } from './config.js';
import { say, setFlag, takeItem } from './state.js';

export function shotFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get('shot');
}

// Put `state` into the staged pose for one of the three shots.
export function stageShot(state, which) {
  if (which === 'start') {
    state.title = true;
    state.started = false;
    state.room = 'pier';
    state.keeperX = 640;
  } else if (which === 'play') {
    state.title = false;
    state.started = true;
    state.room = 'lamp';
    state.keeperX = 300;
    state.ship = 62;
    takeItem(state, 'key');
    takeItem(state, 'oil');
    takeItem(state, 'matches');
    takeItem(state, 'wrench');
    takeItem(state, 'rag');
    takeItem(state, 'letter');
    setFlag(state, 'lensClean');
    setFlag(state, 'keyTaken');
    setFlag(state, 'letterRead');
    say(state, LINES.lensClean);
  } else if (which === 'end') {
    state.title = false;
    state.started = true;
    state.room = 'lamp';
    state.keeperX = 640;
    state.ship = 41;
    state.elapsed = 354;
    takeItem(state, 'key');
    takeItem(state, 'bulb');
    setFlag(state, 'lensClean');
    setFlag(state, 'tankFilled');
    setFlag(state, 'gearTurned');
    setFlag(state, 'lampLit');
    state.ending = 'a';
  }
  // Let one frame paint before the camera fires.
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      window.__shotReady = true;
    });
  });
}
