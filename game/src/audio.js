// Synthesised WebAudio sounds — no audio files. Silent until first interaction.

let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slide = 0, delay = 0) {
  if (muted || !ensure()) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}

export const sfx = {
  card: () => tone(620, 0.09, 'triangle', 0.1, 240),
  hit: () => { tone(160, 0.14, 'sawtooth', 0.13, -90); tone(90, 0.18, 'square', 0.07, -40); },
  block: () => tone(340, 0.12, 'triangle', 0.11, -120),
  hurt: () => tone(220, 0.2, 'sawtooth', 0.12, -130),
  draw: () => tone(880, 0.06, 'sine', 0.05, 160),
  gold: () => { tone(1180, 0.09, 'sine', 0.09); tone(1560, 0.14, 'sine', 0.09, 0, 0.07); },
  heal: () => { tone(520, 0.22, 'sine', 0.09, 180); tone(780, 0.26, 'sine', 0.07, 120, 0.1); },
  death: () => tone(300, 0.5, 'triangle', 0.12, -230),
  victory: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.34, 'triangle', 0.11, 0, i * 0.13)),
  defeat: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.42, 'triangle', 0.11, 0, i * 0.18)),
  click: () => tone(740, 0.05, 'sine', 0.06),
  toggleMute: () => { muted = !muted; return muted; },
  get muted() { return muted; },
};
