// The soundtrack, made from nothing: 100 beats a minute, B minor opening into D major.
import { writeFileSync } from 'node:fs';
const SR = 44100, LEN = 24.9, N = Math.ceil(SR * LEN), B = .6, TAU = 2 * Math.PI;
const dryL = new Float32Array(N), dryR = new Float32Array(N), wetL = new Float32Array(N), wetR = new Float32Array(N);
let seed = 5; const rnd = () => (seed = seed * 48271 % 2147483647) / 2147483647 * 2 - 1;
const f = m => 440 * 2 ** ((m - 69) / 12);
function put(t, dur, gain, pan, wet, fn) {
  const a = Math.round(t * SR), n = Math.round(dur * SR), gl = gain * Math.cos((pan + 1) * Math.PI / 4) * 1.3, gr = gain * Math.sin((pan + 1) * Math.PI / 4) * 1.3;
  for (let i = 0; i < n; i++) { const k = a + i; if (k < 0) { fn(i / SR, i); continue; } if (k >= N) break; const v = fn(i / SR, i) * Math.min(1, (n - i) / 400); dryL[k] += v * gl * (1 - wet * .5); dryR[k] += v * gr * (1 - wet * .5); wetL[k] += v * gl * wet; wetR[k] += v * gr * wet; }
}
const lp = (cut) => { let y = 0; return (x, c = cut) => (y += (1 - Math.exp(-TAU * c / SR)) * (x - y)); };
function bp(freq, q) { let x1 = 0, x2 = 0, y1 = 0, y2 = 0; return (x, fr = freq) => { const w = TAU * fr / SR, al = Math.sin(w) / (2 * q), a0 = 1 + al, y = (al * x - al * x2 + 2 * Math.cos(w) * y1 - (1 - al) * y2) / a0; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; }; }
// Instruments
const PAD = .36;
function pluck(t, m, g, pan = 0, dur = 1.6, bright = .5, wet = .35) {
  const p = Math.max(2, Math.round(SR / f(m) - .5)), buf = new Float32Array(p), soft = lp(1200 + bright * 5200); for (let i = 0; i < p; i++) buf[i] = soft(rnd());
  let k = 0; const damp = .4985 - .0025 * (1 - bright);
  put(t, dur, g * 1.55, pan, wet, () => { const j = (k + 1) % p, v = buf[k]; buf[k] = (buf[k] + buf[j]) * damp; k = j; return v * 1.7; });
}
const box = (t, m, g, pan = 0, wet = .55) => { const w = TAU * f(m); put(t, 2.4, g * 1.5, pan, wet, x => (Math.sin(w * x) * Math.exp(-2.3 * x) + .32 * Math.sin(w * 3.01 * x) * Math.exp(-7 * x) + .12 * Math.sin(w * 6.2 * x) * Math.exp(-22 * x)) * Math.min(1, x * 900)); };
function pad(t, dur, notes, g, open = 900, att = .5, rel = .7) {
  notes.forEach((m, n) => [-1, 1].forEach(side => { const flt = lp(open), d = f(m) * (1 + side * .0028), ph = rnd(); put(t, dur + rel, g * PAD / notes.length, side * .75, .5, x => { let v = 0; for (let h = 1; h <= 7; h++) v += Math.sin(TAU * (d * h * x + ph * h)) / h; return flt(v, open * (1 + .25 * Math.sin(x * 1.7 + n))) * Math.min(1, x / att) * Math.min(1, Math.max(0, (dur + rel - x) / rel)); }); }));
}
const bass = (t, m, dur, g) => { const w = TAU * f(m); put(t, dur, g * .42, 0, .04, x => (.8 * Math.sin(w * x) + .5 * Math.sin(2 * w * x) + .16 * Math.sin(3 * w * x)) * Math.min(1, x * 90) * Math.exp(-x * .9) * Math.min(1, (dur - x) * 14)); };
const kick = (t, g) => put(t, .38, g * .62, 0, .03, x => Math.sin(TAU * (46 * x + 1.9 * (1 - Math.exp(-x * 34)))) * Math.exp(-x * 11));
const shaker = (t, g, pan) => { const b = bp(7600, 1.1); put(t, .09, g, pan, .12, x => b(rnd()) * Math.sin(Math.min(1, x / .02) * Math.PI / 2) * Math.exp(-x * 52)); };
const clap = (t, g) => { const b = bp(1500, .9); put(t, .3, g, .08, .4, x => b(rnd()) * (Math.exp(-x * 24) + .6 * (x > .013 ? Math.exp(-(x - .013) * 26) : 0))); };
const whoosh = (t, dur, g, a, b, peak = .6) => { const q = bp(a, .8); put(t, dur, g, 0, .4, x => { const k = x / dur; return q(rnd(), a * (b / a) ** k) * (k < peak ? (k / peak) ** 2 : ((1 - k) / (1 - peak)) ** 1.6); }); };
const thud = (t, g) => { const l = lp(900); put(t, .9, g * .95, 0, .22, x => .95 * Math.sin(TAU * (41 * x + 1.5 * (1 - Math.exp(-x * 26)))) * Math.exp(-x * 7) + l(rnd()) * 1.5 * Math.exp(-x * 38) + .35 * Math.sin(TAU * 185 * x) * Math.exp(-x * 40)); };
const knock = (t, g) => { [f(50), f(57) * 1.004, f(74)].forEach((fr, i) => put(t + i * .004, .4, g * [1, .7, .3][i], .1, .3, x => Math.sin(TAU * fr * x) * Math.exp(-x * [19, 24, 40][i]))); const b = bp(2400, 1.5); put(t, .05, g * .9, .1, .2, x => b(rnd()) * Math.exp(-x * 120)); };
const click = (t, g, fr, pan = 0) => { const b = bp(fr, 5); put(t, .06, g, pan, .15, x => b(rnd()) * Math.exp(-x * 110) * 3); };
const step = (t, g, pan) => { const b = bp(420, .8), c = bp(2600, .8); put(t, .16, g, pan, .22, x => b(rnd()) * Math.exp(-x * 34) * 1.6 + c(rnd()) * .45 * (x > .03 ? Math.exp(-(x - .03) * 44) : 0)); };

// 0.0 the feed: ticking, restless, B minor
for (let i = 0; i < 4; i++) { whoosh(i * .3 - .03, .26, .2, 2600, 900, .25); pluck(i * .3, 47, .2, 0, .5, .25, .1); pluck(i * .3 + .15, i % 2 ? 54 : 59, .1, i % 2 ? .4 : -.4, .3, .5, .1); }
for (let i = 0; i < 8; i++) shaker(i * .15, .09 + .03 * (i % 2), i % 2 ? .5 : -.5);
whoosh(.72, .5, .32, 300, 1900, .94);
// 1.2 the stamp, then almost nothing
thud(1.2, .95); pad(1.5, 3, [47, 54, 59], .16, 420, .8, .4); box(1.8, 78, .06, .3); box(2.4, 74, .075, -.3); box(4.2, 73, .055, .3);
[2.4, 4.2].forEach(t => { kick(t, .3); kick(t + .2, .17); });
[3, 3.6].forEach(t => knock(t, .5));
// 4.8 the map opens, warmth comes in
whoosh(4.45, 1.05, .34, 500, 3600, .42);
const bars = [[4.8, [43, 55, 59, 62, 66], 43], [7.2, [42, 57, 62, 66, 69], 42], [9.6, [45, 57, 61, 64, 69], 45]];
bars.forEach(([t, notes, low], n) => { pad(t, 2.35, notes.slice(1), .26 + n * .05, 700 + n * 330, .35, .3); bass(t, low, 1.1, .36); bass(t + 1.5, low, .8, .28); [0, 1, 2, 3, 4, 5, 6, 7].forEach(i => pluck(t + i * .3, notes[1 + [0, 2, 1, 3, 2, 1, 3, 2][i]] + 12, .125 + (i % 4 === 0 ? .04 : 0) + n * .012, [-.5, .35, -.15, .5][i % 4], 1.2, .55, .4)); });
box(5.4, 81, .17); click(5.4, .14, 1900); box(5.7, 86, .09, .3);
// 7.55 the date rolls: one ratchet click for each month
const inOut = k => k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
for (let k = 0, last = 0; k <= 1; k += .001) { const r = Math.floor(inOut(k) * 14 + .5); if (r > last) { last = r; click(7.55 + k * 1.4, .13, 1500 + r * 70, .2); } }
thud(9, .62);
// 9.6 footsteps on the beat, a pulse under them, lifting towards the unlock
for (let i = 0; i < 8; i++) step(9.6 + i * .3, .3 + i * .012, i % 2 ? .28 : -.28);
for (let i = 0; i < 4; i++) kick(9.6 + i * .6, .36 + i * .04);
for (let i = 0; i < 16; i++) shaker(9.6 + i * .15, .035 + i * .006, i % 2 ? .5 : -.5);
whoosh(10.5, 1.5, .3, 400, 6200, .985); [69, 73, 76, 81].forEach((m, i) => box(10.8 + i * .3, m, .07 + i * .02, i % 2 ? .4 : -.4));
// 12.0 it opens: D major, room to breathe
click(11.97, .32, 1300); click(12.02, .26, 2300); kick(12, .62); [74, 78, 81, 86, 90].forEach((m, i) => box(12 + i * .075, m, .17 - i * .014, (i - 2) * .3, .7));
const release = [[12, [50, 57, 62, 66, 76], 38, 2.4], [14.4, [47, 57, 62, 66, 74], 35, 2.4], [16.8, [43, 55, 59, 66, 74], 43, 1.2], [18, [45, 57, 61, 64, 76], 45, 1.15]];
release.forEach(([t, notes, low, d]) => { pad(t, d - .05, notes.slice(1), .33, 1050, .22, .35); bass(t, low, Math.min(d, 1.7), .38); if (d > 2) bass(t + 1.8, low, .55, .25); for (let i = 0; i < d / .3 - .01; i++) pluck(t + i * .3, notes[1 + [0, 1, 2, 3, 2, 1, 2, 3][i % 8]] + (i % 8 === 3 ? 0 : 12), .095, [-.55, .3, -.2, .55][i % 4], 1.3, .45, .45); });
thud(13.2, .34); click(13.8, .15, 1100);
// The melody that carries the message
[[13.8, 78], [14.4, 81], [15, 78], [15.3, 76], [15.6, 74], [16.8, 74], [17.1, 76], [17.4, 78], [18, 81], [18.6, 76]].forEach(([t, m], i) => { box(t, m, .2, i % 2 ? .18 : -.18, .6); box(t, m - 12, .06, 0, .5); });
[14.4, 15.6, 16.8, 18].forEach(t => kick(t, .26));
// 19.2 back to the feed: the music is pulled away
whoosh(19.12, .5, .26, 2600, 240, .16); pad(19.2, 1, [47, 53], .13, 380, .05, .12); for (let i = 0; i < 7; i++) click(19.35 + i * .085, .07, 3000 - i * 230, i % 2 ? .5 : -.5); whoosh(19.85, .56, .34, 350, 5200, .97);
// 20.4 the city lights up
kick(20.4, .7); thud(20.4, .3); [[20.4, [55, 59, 62, 66, 71], 43, .9], [21.3, [57, 61, 64, 69, 73], 45, .9]].forEach(([t, notes, low, d]) => { pad(t, d - .02, notes, .46, 1900, .04, .2); bass(t, low, .85, .44); });
[74, 78, 79, 81, 83, 86, 85, 88, 90, 93, 95, 98].forEach((m, i) => { box(20.4 + i * .15, m, .155, i % 2 ? .5 : -.5, .55); pluck(20.4 + i * .15, m - 12, .1, i % 2 ? -.4 : .4, .8, .7, .3); });
[21, 21.6].forEach(t => { kick(t, .6); clap(t, .2); }); for (let i = 0; i < 12; i++) shaker(20.4 + i * .15, .1, i % 2 ? .5 : -.5);
// 22.2 home
kick(22.2, .6); bass(22.2, 38, 2.4, .42); pad(22.2, 1.7, [50, 57, 62, 66, 76], .34, 1250, .04, 1);
[[22.2, 86], [22.5, 81], [22.8, 78], [23.1, 81], [23.4, 86]].forEach(([t, m]) => { box(t, m, .19, 0, .6); pluck(t, m - 24, .13, .2, 1.5, .45, .4); });
whoosh(22.95, .46, .2, 500, 2400, .96); thud(23.4, .7); box(23.4, 74, .15, -.3, .7); box(23.4, 90, .06, .3, .8);

// Reverb: parallel combs into allpasses, slightly different on each side
function reverb(x, off) {
  const out = new Float32Array(N), pre = Math.round(.018 * SR);
  for (const d0 of [1116, 1188, 1277, 1356, 1422, 1491]) { const d = d0 + off, b = new Float32Array(d); let k = 0, s = 0; for (let i = 0; i < N; i++) { const v = b[k]; s = v * .72 + s * .28; b[k] = (i >= pre ? x[i - pre] : 0) + s * .855; out[i] += v / 6; k = (k + 1) % d; } }
  for (const d0 of [556, 441, 341]) { const d = d0 + off, b = new Float32Array(d); let k = 0; for (let i = 0; i < N; i++) { const v = b[k], y = -out[i] * .5 + v; b[k] = out[i] + v * .5; out[i] = y; k = (k + 1) % d; } }
  return out;
}
const rl = reverb(wetL, 0), rr = reverb(wetR, 23), pcm = Buffer.alloc(44 + N * 4);
pcm.write('RIFF', 0); pcm.writeUInt32LE(36 + N * 4, 4); pcm.write('WAVEfmt ', 8); pcm.writeUInt32LE(16, 16); pcm.writeUInt16LE(1, 20); pcm.writeUInt16LE(2, 22); pcm.writeUInt32LE(SR, 24); pcm.writeUInt32LE(SR * 4, 28); pcm.writeUInt16LE(4, 32); pcm.writeUInt16LE(16, 34); pcm.write('data', 36); pcm.writeUInt32LE(N * 4, 40);
let peak = 0;
for (let i = 0; i < N; i++) { const fade = Math.min(1, (N - i) / (SR * .5)); [[dryL, rl], [dryR, rr]].forEach(([d, r], c) => { const v = Math.tanh((d[i] + r[i] * .8) * 1.1) * fade; peak = Math.max(peak, Math.abs(v)); pcm.writeInt16LE(Math.round(v * 32000), 44 + i * 4 + c * 2); }); }
writeFileSync('raw.wav', pcm); console.log('peak', peak.toFixed(2));
