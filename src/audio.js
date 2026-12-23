// Bell, leather, crowd and a slow walk-in tune. Everything is made on the spot.
let ctx, out, noise, band, crowd; export const sound = { on: true }, music = { on: false };
export function wake() {
  if (!ctx) {
    ctx = new AudioContext(); out = ctx.createDynamicsCompressor(); out.connect(ctx.destination); band = ctx.createGain(); band.gain.value = .5; band.connect(out); noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    crowd = ctx.createGain(); crowd.gain.value = 0; crowd.connect(out); for (const [f, q, v] of [[380, .6, .5], [880, .8, .35], [1900, .7, .12]]) { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; s.loop = true; s.playbackRate.value = .7 + Math.random() * .3; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.value = v; s.connect(b).connect(g).connect(crowd); s.start(0, Math.random()); }
  }
  if (ctx.state === 'suspended') ctx.resume();
}
export function roar(level) { if (ctx) crowd.gain.setTargetAtTime(sound.on ? level * .45 : 0, ctx.currentTime, .16); }
function tone(type, a, b, len, vol, { at = 0, when, to = out } = {}) { const t = when ?? ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0005, t + len); o.connect(g).connect(to); o.start(t); o.stop(t + len + .02); }
function hiss(len, vol, freq, { at = 0, when, q = .9, to = out } = {}) { const t = when ?? ctx.currentTime + at, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0005, t + len); s.connect(f).connect(g).connect(to); s.start(t, Math.random()); s.stop(t + len + .02); }
const ding = at => { for (const [f, v, l] of [[1046, .2, 1.5], [2093 * 1.19, .09, .9], [2793 * 1.41, .06, .5], [524, .1, 1.1]]) tone('sine', f, f * .998, l, v, { at }); hiss(.03, .3, 4200, { at }); }, wob = () => .92 + Math.random() * .16;
const FX = {
  bell() { ding(0); }, last() { ding(0); ding(.24); ding(.48); }, swing() { hiss(.09, .12, 1300 * wob()); },
  hit(n = 3) { const k = Math.min(1, n / 5), w = wob(); hiss(.06 + k * .05, .35 + k * .4, (900 - k * 380) * w); hiss(.025, .3, 2600 * w); tone('sine', (190 - k * 40) * w, 48, .1 + k * .1, .3 + k * .45); },
  rib(n = 3) { const w = wob(); tone('sine', 120 * w, 40, .16, .6); hiss(.08, .4, 260 * w); if (n > 2.4) tone('sawtooth', 130 * w, 80, .12, .06, { at: .03 }); },
  block() { const w = wob(); hiss(.05, .35, 520 * w); tone('sine', 150 * w, 80, .06, .2); }, parry() { hiss(.04, .4, 2400); tone('triangle', 620, 900, .07, .18); }, slip() { hiss(.12, .1, 700); }, down() { tone('sine', 90, 32, .4, .9); hiss(.3, .5, 180); hiss(.12, .3, 500, { at: .09 }); },
  count(n = 1) { tone('sawtooth', 165 + n * 5, 130 + n * 4, .13, .13); tone('square', 660, 640, .06, .03); hiss(.05, .16, 1500); }, clinch() { hiss(.14, .2, 360); }, whistle() { tone('sawtooth', 210, 160, .16, .12); tone('sawtooth', 230, 170, .2, .12, { at: .19 }); },
  move() { tone('square', 330, 330, .03, .04); }, pick() { hiss(.04, .3, 500); tone('sine', 170, 70, .08, .3); }, work() { for (let i = 0; i < 5; i++) { tone('sine', 150, 55, .08, .3, { at: i * .11 }); hiss(.04, .25, 700, { at: i * .11 }); } },
  win() { [392, 392, 523, 659, 587, 784].forEach((f, i) => f && [1, 1.006].forEach(k => tone('sawtooth', f * k, f * k, .3, .08, { at: .3 + i * .14 }))); }, lose() { [311, 294, 262, 233].forEach((f, i) => tone('sawtooth', f, f * .98, .4, .08, { at: .3 + i * .24 })); },
};
export function play(name, v) { if (sound.on && ctx?.state === 'running') FX[name]?.(v); }
// the tune: a lazy shuffle in D minor. Bass and brushes, a horn that answers itself.
const hz = n => 440 * 2 ** ((n - 69) / 12), BASS = ['0..0..5.7..a..c.', '0..0..5.7..5..3.', '5..5..8.a..8..5.', '7..7..5.3..1..0.'], HORN = ['....e.....h.g.e.', '....e.....j.h.g.', '....c.....e.g.h.', 'g.....e...d.....'], num = c => parseInt(c, 36);
let tick = 0, next = 0; setInterval(() => {
  if (!ctx || ctx.state !== 'running') return; if (!music.on || !sound.on) { next = 0; return; } if (!next || next < ctx.currentTime - .2) { next = ctx.currentTime + .06; tick = 0; }
  while (next < ctx.currentTime + .16) { const s = tick % 16, bar = (tick / 16 | 0) % 16, o = { when: next, to: band }, b = BASS[bar % 4][s], h = bar % 8 > 3 ? HORN[bar % 4][s] : '.'; if (b !== '.') { tone('triangle', hz(38 + num(b)), hz(38 + num(b)), .3, .6, o); tone('sine', hz(38 + num(b)), hz(38 + num(b)), .3, .25, o); } if (s === 0 || s === 10) tone('sine', 110, 40, .16, .6, o); if (s === 4 || s === 12) { hiss(.13, .32, 1500, o); tone('triangle', 210, 140, .07, .2, o); } if (s % 4 === 0 || s % 4 === 3) hiss(.04, s % 4 ? .09 : .16, 6500, o); if (h !== '.') for (const k of [1, 1.007]) tone('sawtooth', hz(62 - 12 + num(h)) * k, hz(62 - 12 + num(h)) * k, .34, .06, o); if (s === 6 && bar % 2) for (const n of [62, 65, 69]) tone('square', hz(n), hz(n), .12, .022, o); tick++; next += s % 2 ? .115 : .155; }
}, 40);
