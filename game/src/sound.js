// Procedural WebAudio sounds: no files, no network. Created lazily on first
// user gesture; every cue is a few oscillators or a noise swell.
let ctx = null;
let muted = false;

function ensure() {
  if (ctx) return ctx;
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, when = 0, slideTo = null) {
  const ac = ensure(); if (!ac || muted) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator(); const g = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

function noise(dur, gain = 0.08, freq = 600, when = 0) {
  const ac = ensure(); if (!ac || muted) return;
  const t0 = ac.currentTime + when;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource(); src.buffer = buf;
  const filter = ac.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = freq;
  const g = ac.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t0);
}

export function playCue(name) {
  if (!name || muted) return;
  switch (name) {
    case 'click': tone(660, 0.06, 'triangle', 0.06); break;
    case 'pickup': tone(880, 0.12, 'sine', 0.10); tone(1318, 0.18, 'sine', 0.08, 0.07); break;
    case 'unlock': tone(220, 0.10, 'square', 0.06); tone(440, 0.14, 'triangle', 0.08, 0.08); noise(0.08, 0.05, 1200, 0.02); break;
    case 'bell': tone(392, 1.6, 'sine', 0.16); tone(587, 1.1, 'sine', 0.08); tone(784, 0.7, 'sine', 0.05); break;
    case 'horn': tone(98, 1.4, 'sawtooth', 0.10); tone(147, 1.4, 'sawtooth', 0.06); break;
    case 'flare': noise(0.5, 0.14, 2400); tone(1200, 0.7, 'sine', 0.06, 0.1, 2400); break;
    case 'light': noise(0.3, 0.06, 900); tone(523, 0.3, 'sine', 0.09, 0.15); tone(659, 0.3, 'sine', 0.09, 0.3); tone(784, 0.5, 'sine', 0.10, 0.45); break;
    case 'polish': noise(0.5, 0.05, 3000); break;
    case 'pour': noise(0.7, 0.07, 500); break;
    case 'radio': noise(0.25, 0.06, 1800); tone(1046, 0.08, 'square', 0.04, 0.2); break;
    case 'step': noise(0.05, 0.03, 400); break;
    case 'ending': tone(392, 0.5, 'sine', 0.10); tone(523, 0.5, 'sine', 0.10, 0.25); tone(659, 0.9, 'sine', 0.10, 0.5); break;
    default: break;
  }
}

export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }
