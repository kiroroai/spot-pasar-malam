// audio.js: one job, tiny WebAudio market sounds. No files, no network:
// a found difference pops like a bamboo clacker and climbs with the
// streak, a miss thuds, a hint rings a small bell, clearing a district
// plays a short gamelan-ish run, and the Blitz clock ticks under ten.

let ctx = null;
let master = null;
let enabled = true;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.9;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  if (!enabled) return;
  const ac = ensureContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t = ac.currentTime;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export const sound = {
  get enabled() { return enabled; },
  toggle() { enabled = !enabled; if (enabled) this.hint(); return enabled; },
  found(streak) {
    const base = 620 + Math.min(streak, 8) * 55;
    tone(base, 0.14, "triangle", 0.22, base * 1.6);
    tone(base * 2, 0.1, "sine", 0.1);
  },
  miss() { tone(150, 0.22, "sawtooth", 0.08, 90); },
  hint() { tone(1560, 0.5, "sine", 0.12); tone(2340, 0.35, "sine", 0.05); },
  tick() { tone(980, 0.05, "square", 0.04); },
  clear(atlasComplete = false) {
    // District clear is a short gamelan run; finishing all twelve
    // districts earns the longer parade fanfare.
    const notes = atlasComplete
      ? [523, 587, 659, 784, 880, 1046, 1175, 1319, 1568]
      : [523, 587, 659, 784, 880, 1046];
    notes.forEach((f, i) =>
      setTimeout(() => tone(f, 0.34, "triangle", 0.16), i * 95));
  },
  lose() {
    [392, 330, 262].forEach((f, i) =>
      setTimeout(() => tone(f, 0.4, "triangle", 0.14), i * 160));
  },
};
