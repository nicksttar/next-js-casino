import { get } from "./store";
let ctx;
function tone(freq, at, len, { type = "sine", vol = 0.05, to } = {}) {
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len);
}
const SOUNDS = {
  tick: () => tone(1500, 0, 0.025, { type: "square", vol: 0.012 }),
  stop: () => tone(170, 0, 0.12, { type: "triangle", vol: 0.13, to: 70 }),
  knock: () => tone(300, 0, 0.06, { type: "triangle", vol: 0.1, to: 120 }),
  win: () => [523, 659, 784].forEach((f, i) => tone(f, i * 0.08, 0.28)),
  big: () => [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, i * 0.09, 0.5, { vol: 0.06 })),
  orb: () => tone(880, 0, 0.22, { type: "triangle", vol: 0.06, to: 1760 }),
  ...Object.fromEntries([0, 1, 2, 3, 4].map((i) => ["pop" + i, () => { tone(440 * 1.19 ** i, 0, 0.16, { type: "triangle", vol: 0.07 }); tone(660 * 1.19 ** i, 0.07, 0.2, { vol: 0.05 }); }])),
  lose: () => tone(220, 0, 0.22, { vol: 0.04, to: 140 }),
  crash: () => tone(420, 0, 0.5, { type: "sawtooth", vol: 0.035, to: 50 }),
};
export function play(name) {
  if (!get().sound) return;
  try { ctx ??= new AudioContext(); if (ctx.state === "suspended") ctx.resume(); SOUNDS[name](); } catch { /* без звука */ }
}
