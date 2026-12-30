// The soundtrack, made from nothing: 100 beats a minute, B minor opening into D major.
import { writeFileSync } from 'node:fs';
const SR = 44100, LEN = 15, N = Math.ceil(SR * LEN), B = .52, TAU = 2 * Math.PI;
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

const at = (n, from = 0) => from + n * B;
// 0.0 the feed: quick, bright, a little too busy
for (let i = 0; i < 5; i++) { kick(at(i), .7); if (i % 2) clap(at(i), .2); whoosh(at(i) - .04, .24, .24, 3000, 900, .25); bass(at(i), [45, 45, 48, 48, 43][i], .4, .5); pluck(at(i) + B / 2, [69, 72, 76, 72, 67][i], .2, i % 2 ? .4 : -.4, .4, .8, .12); }
for (let i = 0; i < 10; i++) shaker(at(i / 2), .13, i % 2 ? .5 : -.5);
for (let i = 0; i < 4; i++) click(at(i) + .3, .12, 2600, .5);
whoosh(2.12, .5, .3, 5200, 300, .2);
// 2.6 the friends and the cafe: warm, close
const cafe = 2.6; pad(cafe, 1.95, [57, 60, 64, 71], .5, 1000, .08, .3); pad(cafe + 1.95, 1.95, [53, 57, 60, 67], .5, 1100, .1, .3); bass(cafe, 45, 1.6, .42); bass(cafe + 1.95, 41, 1.6, .42); kick(cafe, .5);
[69, 72, 76, 79, 76, 72, 76, 84, 65, 69, 72, 76, 79, 76, 72].forEach((m, i) => pluck(cafe + i * B / 2, m, .17, [-.45, .3, -.15, .45][i % 4], 1.2, .55, .4));
thud(4.0, .5); box(4.0, 88, .16, .2); box(4.26, 91, .1, -.2);
// 6.5 the street: footsteps, a pulse, rising
const street = 6.5; pad(street, 2.6, [48, 55, 60, 64, 67], .5, 1500, .06, .15); bass(street, 36, 1.2, .5); bass(street + 1.56, 43, 1, .5); whoosh(street - .08, .5, .22, 400, 1800, .3);
for (let i = 0; i < 5; i++) { kick(at(i, street), .55 + i * .05); step(at(i, street), .34, i % 2 ? .3 : -.3); step(at(i + .5, street), .28, i % 2 ? -.3 : .3); }
for (let i = 0; i < 20; i++) shaker(street + i * B / 4, .04 + i * .005, i % 2 ? .5 : -.5);
[72, 76, 79, 84, 79, 76, 79, 83, 86, 88].forEach((m, i) => pluck(street + i * B / 2, m, .15, i % 2 ? .4 : -.4, .8, .7, .3)); whoosh(8.1, 1.0, .34, 500, 6500, .97);
// 9.1 the name: everything opens
const name = 9.1; thud(name, .8); [[0, [53, 57, 60, 64, 69], 41], [4, [55, 59, 62, 67, 71], 43], [8, [48, 55, 60, 64, 72], 36]].forEach(([n, notes, low]) => { const long = n === 8 ? 1.3 : 4 * B - .03; pad(at(n, name), long, notes, .6, 1800, .05, .5); bass(at(n, name), low, .95, .55); if (n < 8) bass(at(n + 2.5, name), low, .6, .45); });
for (let i = 0; i < 8; i++) { kick(at(i, name), .68); if (i % 2) clap(at(i, name), .22); shaker(at(i, name), .1, .4); shaker(at(i + .5, name), .15, -.4); }
[[0, 81], [1, 84], [1.5, 88], [2.5, 86], [3, 84], [4, 86], [5, 83], [5.5, 86], [6.5, 91], [7, 88], [8, 91]].forEach(([n, m], i) => { box(at(n, name), m, .17, i % 2 ? .25 : -.25); pluck(at(n, name), m - 12, .13, i % 2 ? -.3 : .3, 1, .6, .35); });
thud(at(8, name), .85);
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
writeFileSync('m3.wav', pcm); console.log('peak', peak.toFixed(2));
