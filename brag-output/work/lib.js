// The Postmark film. Every picture is a pure function of time: seek(seconds).
const TALL = !location.search.includes('wide');
const W = TALL ? 1080 : 1920, H = TALL ? 1920 : 1080, B = 0.6;
document.documentElement.style.setProperty('--W', W + 'px');
document.documentElement.style.setProperty('--H', H + 'px');
const C = { bg: '#F6F2EA', white: '#FFFFFF', line: '#E3DACA', text: '#17130F', muted: '#756C5F', red: '#D63D20', redText: '#BF3219', tint: '#FBE6DF', night: '#12100D' };
const L = TALL
  ? { headX: 84, headY: 292, head: 124, stampX: 540, stampY: 985, stampW: 470, mapY: 1080, cardX: 540, cardY: 1104, cardS: 1, unX: 540, unY: 292, out: 'center' }
  : { headX: 150, headY: 372, head: 132, stampX: 1390, stampY: 540, stampW: 470, mapY: 600, cardX: 1375, cardY: 545, cardS: 0.98, unX: 150, unY: 330, out: 'left' };

// ---- small maths
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const mix = (a, b, k) => a + (b - a) * k;
const outExpo = k => k >= 1 ? 1 : 1 - 2 ** (-10 * k);
const outCubic = k => 1 - (1 - k) ** 3;
const inCubic = k => k ** 3;
const inOut = k => k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
const inOutSine = k => (1 - Math.cos(Math.PI * k)) / 2;
const outBack = (k, s = 1.7) => k >= 1 ? 1 : 1 + (s + 1) * (k - 1) ** 3 + s * (k - 1) ** 2;
const spring = (t, f = 3.2, d = 6) => t <= 0 ? 0 : 1 - Math.exp(-d * t) * Math.cos(2 * Math.PI * f * t);
const wobble = (t, f, d) => t <= 0 ? 0 : Math.exp(-d * t) * Math.sin(2 * Math.PI * f * t);
let seed = 11; const rnd = () => (seed = seed * 48271 % 2147483647) / 2147483647;

// ---- building blocks
const stage = document.getElementById('stage');
function el(parent, css = '', html = '', cls = 'abs') {
  const e = document.createElement('div'); e.className = cls; e.style.cssText = css; e.innerHTML = html; parent.append(e); return e;
}
const show = (e, on) => { e.style.display = on ? (e.dataset.d || 'block') : 'none'; return on; };
const ICON = {
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  mic: '<path d="M12 19v3M19 10v2a7 7 0 0 1-14 0v-2"/><rect x="9" y="2" width="6" height="13" rx="3"/>',
  camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3"/>',
  type: '<path d="M4 7V4h16v3M9 20h6M12 4v16"/>',
  heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.500 3c-1.760 0-3 .5-4.500 2-1.500-1.500-2.740-2-4.500-2A5.500 5.500 0 0 0 2 8.500c0 2.300 1.500 4.050 3 5.500l7 7Z"/>',
  chat: '<path d="M7.900 20A9 9 0 1 0 4 16.100L2 22Z"/>',
  check: '<path d="M20 6 9 17l-5-5"/>', play: '<path d="M7 4l13 8-13 8z"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>'
};
const icon = (n, size, color, sw = 2) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" style="flex:none">${ICON[n]}</svg>`;
function stampPath(w, h, r, gap) {
  let d = 'M0 0';
  const side = (len, at) => { const n = Math.floor(len / gap), s = len / n; for (let i = 0; i < n; i++) { const a = at(s * (i + .5) - r), b = at(s * (i + .5) + r); d += `L${a}A${r} ${r} 0 0 0 ${b}`; } };
  side(w, v => `${v} 0`); d += `L${w} 0`; side(h, v => `${w} ${v}`); d += `L${w} ${h}`;
  side(w, v => `${w - v} ${h}`); d += `L0 ${h}`; side(h, v => `0 ${h - v}`); return d + 'Z';
}
let uid = 0;
function logo(size, stem, bowl, wave) {
  const id = 'k' + (++uid), a = 42 * Math.PI / 180;
  const arc = r => `M${66 + r * Math.cos(a)} ${62 - r * Math.sin(a)}A${r} ${r} 0 0 1 ${66 + r * Math.cos(a)} ${62 + r * Math.sin(a)}`;
  return `<svg width="${size}" height="${size}" viewBox="29 11 111 111"><mask id="${id}"><rect x="0" y="0" width="150" height="150" fill="#fff"/><circle cx="66" cy="57" r="9"/><path d="M62 63h8l3 18H59z"/></mask>
  <g mask="url(#${id})"><rect x="30" y="30" width="22" height="90" rx="4" fill="${stem}"/><path d="M48 30H66A32 32 0 0 1 66 94H48Z" fill="${bowl}"/></g>
  ${[44, 56, 68].map((r, i) => `<path class="wave" d="${arc(r)}" fill="none" stroke="${wave}" stroke-width="7" stroke-linecap="round" data-o="${[1, .55, .25][i]}"/>`).join('')}</svg>`;
}
const wavy = (w, h, n, color) => { let s = ''; for (let i = 0; i < n; i++) { const y = 5 + (h - 10) * i / (n - 1); let d = `M0 ${y}`; for (let x = 2; x <= w; x += 2) d += `L${x} ${(y + Math.sin(x / 38 * 2 * Math.PI) * 6.4).toFixed(1)}`; s += `<path d="${d}" fill="none" stroke="${color}" stroke-width="5.200" stroke-linecap="round"/>`; } return `<svg width="${w}" height="${h}">${s}</svg>`; };
const seal = (size, a, b, color = C.red, fs = .125) => `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" fill="none" stroke="${color}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2 - 4}" stroke-width="${size * .026}"/><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2 - size * .085}" stroke-width="${size * .013}"/><g fill="${color}" stroke="none" text-anchor="middle" font-family="Inter" font-weight="700" font-size="${size * fs}" letter-spacing="${size * .012}"><text x="${size / 2}" y="${size * .48}">${a}</text><text x="${size / 2}" y="${size * .48 + size * fs * 1.25}">${b}</text></g></svg>`;

/** Lines of words that rise into place and leave upwards. */
class Title {
  constructor(parent, lines, { x, y, size, color, align = 'left', gap = 1.08, family, weight }) {
    this.words = [];
    this.box = lines.map((line, i) => {
      const e = el(parent, `left:${x}px;top:${y + i * size * gap}px;font-size:${size}px;color:${line.color || color};${align === 'center' ? 'transform:translateX(-50%);' : ''}${family ? `font-family:${family};letter-spacing:-.02em;` : ''}${weight ? `font-weight:${weight};` : ''}`, '', 'line');
      e.innerHTML = (line.text || line).split(' ').map(w => `<span class="w"><i>${w}</i></span>`).join(' ');
      e.querySelectorAll('i').forEach(n => this.words.push(n)); return e;
    });
  }
  at(t, start, end = 1e9, step = .05) {
    const on = t >= start && t < end + .5;
    this.box.forEach(b => show(b, on)); if (!on) return;
    this.words.forEach((w, i) => {
      const a = outExpo(seg(t, start + i * step, start + i * step + .5)), z = inCubic(seg(t, end + i * .015 - .02, end + i * .015 + .2));
      w.style.transform = `translateY(${(1 - a) * 118 - z * 118}%) rotate(${(1 - a) * 5}deg)`;
      w.style.visibility = a <= 0 || z >= 1 ? 'hidden' : 'visible';
    });
  }
}

