import { readFileSync } from 'node:fs';
const b = readFileSync('raw.wav'), SR = 44100, n = (b.length - 44) / 4, x = new Float32Array(n);
for (let i = 0; i < n; i++) x[i] = (b.readInt16LE(44 + i * 4) + b.readInt16LE(46 + i * 4)) / 65536;
const lp = c => { const a = 1 - Math.exp(-2 * Math.PI * c / SR); let p = 0, q = 0; return v => { p += a * (v - p); q += a * (p - q); return q; }; };
const db = v => (10 * Math.log10(v + 1e-12)).toFixed(1).padStart(6);
for (const [name, a, z] of [['feed', 0, 1.15], ['stamp', 1.2, 1.7], ['held breath', 2, 4.7], ['place', 5, 7.1], ['date', 7.3, 9.5], ['walk', 9.7, 11.9], ['unlock', 12, 13.6], ['message', 14, 19.1], ['forgets', 19.3, 20.2], ['city', 20.4, 22.1], ['ending', 22.2, 24.4]]) {
  const l = lp(130), m = lp(2000); let L = 0, M = 0, H = 0, T = 0, c = 0;
  for (let i = Math.round(a * SR); i < z * SR; i++) { const lo = l(x[i]), mi = m(x[i]); L += lo * lo; M += (mi - lo) ** 2; H += (x[i] - mi) ** 2; T += x[i] ** 2; c++; }
  console.log(name.padEnd(12), 'all', db(T / c), ' low', db(L / c), ' mid', db(M / c), ' high', db(H / c));
}
