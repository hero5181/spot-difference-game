// Synthesized WebAudio sound: no files, no network. Created lazily on the
// first user gesture so browsers never block it.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.12) {
  const ac = ensure();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  click: () => tone(660, 0, 0.08, 'triangle', 0.06),
  found(combo = 1) {
    const base = 523 * Math.pow(1.059, Math.min(combo - 1, 7));
    tone(base, 0, 0.16, 'sine', 0.14);
    tone(base * 1.335, 0.07, 0.2, 'sine', 0.12);
    tone(base * 2, 0.14, 0.24, 'triangle', 0.08);
  },
  wrong: () => { tone(160, 0, 0.22, 'sawtooth', 0.07); tone(120, 0.05, 0.24, 'sawtooth', 0.06); },
  hint: () => { tone(880, 0, 0.14, 'sine', 0.1); tone(1174, 0.1, 0.2, 'sine', 0.09); },
  tick: () => tone(1046, 0, 0.06, 'square', 0.035),
  clear: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.3, 'triangle', 0.12)),
  over: () => [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.32, 'triangle', 0.11)),
};
