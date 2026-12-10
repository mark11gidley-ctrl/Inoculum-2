// Synthesised audio (no files): ambient lab hum, UI clicks, heartbeat thumps, neuron crackle.
let ctx = null, master = null, ambient = null, on = false;
export function audioOn() { return on; }
export function setAudio(v) {
  on = v;
  if (on && !ctx) init();
  if (ctx) { if (on) ctx.resume(); master.gain.setTargetAtTime(on ? 0.5 : 0, ctx.currentTime, 0.1); }
}
function init() {
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
  // ambient: filtered brown noise + low hum of equipment (incubator fan / mains 50–60 Hz)
  const len = ctx.sampleRate * 4, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
  let last = 0; for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
  const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420;
  const g = ctx.createGain(); g.gain.value = 0.12;
  src.connect(lp).connect(g).connect(master); src.start();
  const hum = ctx.createOscillator(); hum.frequency.value = 60; const hg = ctx.createGain(); hg.gain.value = 0.015; hum.connect(hg).connect(master); hum.start();
  ambient = { src, hum };
}
function env(node, t0, a, d, peak) { node.gain.setValueAtTime(0, t0); node.gain.linearRampToValueAtTime(peak, t0 + a); node.gain.exponentialRampToValueAtTime(0.0001, t0 + a + d); }
export function click(freq = 1400) {
  if (!on || !ctx) return;
  const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'triangle'; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(freq * 0.5, t + 0.05);
  env(g, t, 0.002, 0.06, 0.12); o.connect(g).connect(master); o.start(t); o.stop(t + 0.1);
}
let lastBeat = 0;
export function heartbeat() {
  if (!on || !ctx) return;
  const t = ctx.currentTime; if (t - lastBeat < 0.35) return; lastBeat = t;
  for (const [dt, f, amp] of [[0, 55, 0.5], [0.16, 48, 0.35]]) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(f * 1.6, t + dt); o.frequency.exponentialRampToValueAtTime(f, t + dt + 0.08);
    env(g, t + dt, 0.005, 0.18, amp); o.connect(g).connect(master); o.start(t + dt); o.stop(t + dt + 0.3);
  }
}
let crackleCount = 0, lastCrackle = 0;
export function crackle() {
  if (!on || !ctx) return;
  const t = ctx.currentTime; if (t - lastCrackle < 0.012) return; lastCrackle = t; if (++crackleCount > 4000) crackleCount = 0;
  const len = 256, b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / 30);
  const s = ctx.createBufferSource(); s.buffer = b; const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1800;
  const g = ctx.createGain(); g.gain.value = 0.25; s.connect(hp).connect(g).connect(master); s.start(t);
}
export function chime(good = true) {
  if (!on || !ctx) return;
  const t = ctx.currentTime;
  (good ? [660, 880, 1320] : [300, 220]).forEach((f, i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f; env(g, t + i * 0.08, 0.01, 0.35, 0.15); o.connect(g).connect(master); o.start(t + i * 0.08); o.stop(t + i * 0.08 + 0.5); });
}
