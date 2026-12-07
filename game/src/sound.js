// Fogbound — small synthesized sounds, no audio files.
// Everything is a WebAudio oscillator or filtered noise burst, built on
// first use so the page never needs a user gesture before loading.

let ctx = null;
let muted = false;

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function tone(freq, dur, type, gain, when = 0, slideTo = null) {
  if (muted) return;
  try {
    const ac = audio();
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ac.currentTime + when);
    if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + when + dur);
    amp.gain.setValueAtTime(gain, ac.currentTime + when);
    amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + when + dur);
    osc.connect(amp);
    amp.connect(ac.destination);
    osc.start(ac.currentTime + when);
    osc.stop(ac.currentTime + when + dur + 0.05);
  } catch {
    // Sound is garnish; a game that cannot beep still plays.
  }
}

function noiseBurst(dur, gain, filterFreq) {
  if (muted) return;
  try {
    const ac = audio();
    const len = Math.floor(ac.sampleRate * dur);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    const amp = ac.createGain();
    amp.gain.value = gain;
    src.connect(filter);
    filter.connect(amp);
    amp.connect(ac.destination);
    src.start();
  } catch {
    // See above.
  }
}

// One soft tick: a click on wood, a footstep, a UI tap.
export function tick() {
  tone(660, 0.06, 'sine', 0.08);
}

// A picked-up thing: two notes, up.
export function pickup() {
  tone(523, 0.09, 'triangle', 0.12);
  tone(784, 0.14, 'triangle', 0.12, 0.08);
}

// A puzzle step landing: a small major arpeggio.
export function chime() {
  tone(392, 0.12, 'triangle', 0.12);
  tone(523, 0.12, 'triangle', 0.12, 0.09);
  tone(659, 0.2, 'triangle', 0.12, 0.18);
}

// A locked door, or a wrong combination: a low wooden thunk.
export function thunk() {
  tone(140, 0.12, 'square', 0.08);
  noiseBurst(0.08, 0.1, 300);
}

// The foghorn, far out at sea: a long low swell.
export function horn() {
  tone(98, 1.4, 'sine', 0.1, 0, 92);
  tone(147, 1.4, 'sine', 0.05, 0.1, 140);
}

// Radio static while the dial searches.
export function staticHiss() {
  noiseBurst(0.7, 0.12, 1800);
}

// The lamp catching: a match flare, then a warm hum.
export function flare() {
  noiseBurst(0.25, 0.16, 3200);
  tone(220, 0.5, 'sine', 0.06, 0.2, 330);
  tone(440, 0.5, 'sine', 0.04, 0.25, 660);
}
