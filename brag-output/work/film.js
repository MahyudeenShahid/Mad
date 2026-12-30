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

// ---- the feed (invented; it copies no real app)
const feedWrap = el(stage, 'inset:0', '', 'fill');
feedWrap.innerHTML = '<svg width="0" height="0" style="position:absolute"><filter id="vb" x="-5%" y="-30%" width="110%" height="160%"><feGaussianBlur id="vbs" stdDeviation="0 0"/></filter></svg>';
const feed = el(feedWrap, 'inset:0', '', 'fill');
const columns = [], posts = [];
const colW = TALL ? 912 : 520, cols = TALL ? 1 : 4, tones = ['#566272', '#3F5566', '#6B625C', '#4C5C58', '#665F74', '#4F6075', '#735F63'];
for (let k = 0; k < cols; k++) {
  const col = el(feed, `left:${TALL ? 84 : -95 + k * 548}px;width:${colW}px`); let y = TALL ? -140 : -300 - k * 170;
  for (let i = 0; i < 11; i++) {
    const media = (TALL ? 620 : 350) + Math.floor(rnd() * (TALL ? 260 : 190)), h = media + (TALL ? 300 : 200), u = TALL ? 1 : .62;
    const tone = tones[Math.floor(rnd() * tones.length)], tone2 = tones[Math.floor(rnd() * tones.length)];
    const p = el(col, `top:${y}px;left:0;width:${colW}px;height:${h}px;border-radius:${40 * u}px`, `
      <div style="position:absolute;left:${36 * u}px;top:${32 * u}px;width:${84 * u}px;height:${84 * u}px;border-radius:50%;background:${tone2}"></div>
      <div style="position:absolute;left:${142 * u}px;top:${44 * u}px;width:${(180 + rnd() * 160) * u}px;height:${24 * u}px;border-radius:12px;background:#6A7078"></div>
      <div style="position:absolute;left:${142 * u}px;top:${82 * u}px;width:${(90 + rnd() * 80) * u}px;height:${18 * u}px;border-radius:9px;background:#464B52"></div>
      <div style="position:absolute;left:0;right:0;top:${148 * u}px;height:${media}px;background:${tone};overflow:hidden">
        <div style="position:absolute;left:${rnd() * 60 - 10}%;top:${20 + rnd() * 30}%;width:70%;height:120%;border-radius:50%;background:${tone2}"></div>
        <div style="position:absolute;left:${10 + rnd() * 60}%;top:${8 + rnd() * 20}%;width:${120 * u}px;height:${120 * u}px;border-radius:50%;background:#858B92;opacity:.5"></div></div>
      <div style="position:absolute;left:${36 * u}px;bottom:${44 * u}px;display:flex;gap:${20 * u}px;align-items:center;color:#9AA0A7;font-weight:600;font-size:${34 * u}px">${icon('heart', 50 * u, '#9AA0A7')}${(1 + rnd() * 90).toFixed(1)}k<span style="width:${14 * u}px"></span>${icon('chat', 48 * u, '#9AA0A7')}${Math.floor(20 + rnd() * 900)}</div>`, 'card-p');
    posts.push({ e: p, r: rnd() }); y += h + (TALL ? 44 : 28);
  }
  columns.push({ e: col, v: [1, .82, 1.12, .9][k] });
}
const FLICK = TALL ? 900 : 640;
const scroll = t => { let s = 0; for (let i = 0; i < 4; i++) s += FLICK * outCubic(seg(t, i * .3 - .06, i * .3 + .34)); return s; };
const feedDim = el(feedWrap, 'inset:0;background:#0C0B0A', '', 'fill');
feedDim.style.position = 'absolute';

// ---- the map
const mapWrap = el(stage, 'inset:0;background:#F1E7D2', '', 'fill');
const world = el(mapWrap, 'width:1600px;height:2000px;transform-origin:0 0');
const K = 2 ** 1.6;
// Each picture is its own layer at its real pixel size, so the map stays light on graphics memory.
el(world, `width:1600px;height:2000px;left:${800 - 800 * K}px;top:${1000 - 1000 * K}px;transform:scale(${K});transform-origin:0 0;will-change:transform`, '<img src="plateB.jpg" width="1600" height="2000" style="display:block">');
const plateA = el(world, 'width:2800px;height:3500px;transform:scale(.571428);transform-origin:0 0;will-change:transform,opacity', '<img src="plateA.png" width="2800" height="3500" style="display:block">');
// The walk, along real lanes: Bohar Bazaar, then the small lanes up to the pin.
const ROUTE = [[628, 1100], [643, 1062], [656, 1025], [646, 990], [636, 958], [631, 905], [640, 868], [655, 845], [668, 815], [680, 790], [692, 768], [711, 764], [711, 728], [706, 690]].map(([x, y]) => [x * 1.25, y * 1.25]);
const PIN = ROUTE[ROUTE.length - 1], MPX = .656;
const lens = [0]; for (let i = 1; i < ROUTE.length; i++) lens.push(lens[i - 1] + Math.hypot(ROUTE[i][0] - ROUTE[i - 1][0], ROUTE[i][1] - ROUTE[i - 1][1]));
const TOTAL = lens.at(-1);
const along = k => { const d = clamp(k) * TOTAL; let i = 1; while (i < lens.length - 1 && lens[i] < d) i++; const u = (d - lens[i - 1]) / (lens[i] - lens[i - 1]); return [mix(ROUTE[i - 1][0], ROUTE[i][0], u), mix(ROUTE[i - 1][1], ROUTE[i][1], u)]; };
const ground = el(world, 'left:640px;top:660px;width:1250px;height:2050px;transform:scale(.4);transform-origin:0 0;will-change:transform', `<svg width="1250" height="2050" viewBox="640 660 500 820" style="overflow:hidden">
  <circle id="ring" cx="${PIN[0]}" cy="${PIN[1]}" r="46" fill="${C.red}" fill-opacity=".12" stroke="${C.red}" stroke-width="2.400" stroke-dasharray="7 6"/>
  ${[0, 1, 2].map(i => `<circle class="pulse" cx="${PIN[0]}" cy="${PIN[1]}" r="10" fill="none" stroke="${C.red}" stroke-width="4"/>`).join('')}
  <path id="trail" d="M${ROUTE.map(p => p.join(' ')).join('L')}" fill="none" stroke="${C.red}" stroke-width="6.500" stroke-linecap="round" stroke-linejoin="round" pathLength="1000"/>
  <circle id="youRing" r="19" fill="${C.text}" fill-opacity=".14"/><circle id="you" r="9.500" fill="${C.text}" stroke="#fff" stroke-width="4"/></svg>`);
const $ = id => document.getElementById(id);
const cam = { x: 0, y: 0, s: 1, tilt: 0, rot: 0 }, DEPTH = 2200;
let ox = W / 2, oy = L.mapY;
function applyCam() { world.style.left = ox + 'px'; world.style.top = oy + 'px'; world.style.transform = `perspective(${DEPTH}px) rotateX(${cam.tilt}deg) rotateZ(${cam.rot}deg) scale(${cam.s}) translate(${-cam.x}px,${-cam.y}px)`; }
function project([x, y]) {
  const r = cam.rot * Math.PI / 180, q = cam.tilt * Math.PI / 180, a = (x - cam.x) * cam.s, b = (y - cam.y) * cam.s;
  const px = a * Math.cos(r) - b * Math.sin(r), py = a * Math.sin(r) + b * Math.cos(r), f = DEPTH / (DEPTH - py * Math.sin(q));
  return [ox + px * f, oy + py * Math.cos(q) * f, f];
}
const pins = el(stage, 'inset:0', '', 'fill');
function pinHtml(kind, who) {
  const open = !!who;
  return `<div style="position:absolute;left:-29px;top:-29px;width:58px;height:58px;border-radius:50%;background:${C.red};opacity:.16"></div>
  <div style="position:absolute;left:-21px;top:-21px;width:42px;height:42px;border-radius:50%;background:${open ? C.red : '#fff'};border:2px solid ${open ? '#fff' : C.red};display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:15px">${open ? who : icon(kind, 19, C.red)}</div>
  <div style="position:absolute;left:5px;top:5px;width:20px;height:20px;border-radius:50%;background:${C.text};border:1.500px solid #fff;display:flex;align-items:center;justify-content:center">${icon(open ? kind : 'lock', 11, C.bg)}</div>`;
}
const hero = el(pins, '', pinHtml('mic'));
// Pins for "Places don't.": spread over the city, each landing on its own sixteenth note.
const crowd = [];
{
  const kinds = ['mic', 'camera', 'type'], who = ['HM', '', 'SR', '', 'UT', '', 'AN', '', 'ZK', '', 'MB', ''];
  const spots = [];
  for (let tries = 0; spots.length < 30 && tries < 4000; tries++) {
    const p = [800 + (rnd() - .5) * (TALL ? 2500 : 4300), 1000 + (rnd() - .5) * (TALL ? 4200 : 2500)];
    if (Math.hypot(p[0] - PIN[0], p[1] - PIN[1]) > 330 && spots.every(q => Math.hypot(q[0] - p[0], q[1] - p[1]) > 370)) spots.push(p);
  }
  spots.sort((a, b) => Math.hypot(a[0] - PIN[0], a[1] - PIN[1]) - Math.hypot(b[0] - PIN[0], b[1] - PIN[1]));
  spots.forEach((p, i) => crowd.push({ p, e: el(pins, '', pinHtml(kinds[i % 3], who[i % 12])), t: 20.4 + .06 + i * .05 }));
}
const credit = el(stage, TALL ? 'left:84px;top:1492px;font-size:21px' : 'left:150px;top:1010px;font-size:19px', '© MapTiler © OpenStreetMap contributors');
credit.style.cssText += `;color:${C.muted};font-weight:500;background:rgba(246,242,234,.82);padding:5px 12px;border-radius:8px;z-index:5`;
const veil = el(stage, `inset:0;background:${TALL ? `linear-gradient(${C.bg} 0,${C.bg} 24%,rgba(246,242,234,.88) 33%,rgba(246,242,234,0) 47%)` : `linear-gradient(90deg,${C.bg} 0,rgba(246,242,234,.93) 34%,rgba(246,242,234,0) 60%)`}`, '', 'fill');
pins.before(veil);

// ---- the date stamp
const dateBox = el(stage, `left:${TALL ? 540 : 1390}px;top:${TALL ? 1010 : 540}px`);
const DS = 640, months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const roll = []; for (let i = 2; i <= 16; i++) roll.push([months[i % 12], 2025 + Math.floor(i / 12)]);
dateBox.innerHTML = `<div style="position:absolute;left:${-DS / 2}px;top:${-DS / 2}px;width:${DS}px;height:${DS}px;border-radius:50%;background:${C.white}"></div>
<svg width="${DS}" height="${DS}" style="position:absolute;left:${-DS / 2}px;top:${-DS / 2}px" fill="none" stroke="${C.red}"><circle cx="320" cy="320" r="311" stroke-width="16"/><circle cx="320" cy="320" r="272" stroke-width="7"/></svg>
<div style="position:absolute;left:-260px;top:-176px;width:520px;text-align:center;color:${C.red};font-weight:700;font-size:44px;letter-spacing:.22em;text-indent:.22em">OPENS</div>
<div style="position:absolute;left:-260px;top:-112px;width:520px;height:152px;overflow:hidden"><div id="mRoll">${roll.map(r => `<div style="height:152px;line-height:152px;text-align:center;color:${C.red};font-weight:800;font-size:138px;letter-spacing:-.02em">14 ${r[0]}</div>`).join('')}</div></div>
<div id="yr" style="position:absolute;left:-260px;top:44px;width:520px;text-align:center;color:${C.red};font-weight:700;font-size:84px;letter-spacing:.08em;text-indent:.08em"></div>`;

// ---- the sealed stamp
const sealed = el(stage, '');
const SW = 470, SH = 626;
const stampHtml = (inner, w = SW, h = SH) => `<svg width="${w}" height="${h}" style="position:absolute;left:0;top:0"><path d="${stampPath(w, h, 13, 43)}" fill="#fff" stroke="${C.line}" stroke-width="3"/><rect x="42" y="42" width="${w - 84}" height="${h - 84}" rx="20" fill="none" stroke="${C.line}" stroke-width="3.500"/></svg>${inner}`;
const sealedInner = () => `<div style="position:absolute;left:105px;top:94px">${logo(260, C.red, C.red, C.text)}</div>
<div style="position:absolute;left:0;width:${SW}px;top:400px;text-align:center;color:${C.muted};font-weight:600;font-size:29px;letter-spacing:.18em">No. 001</div>
<div style="position:absolute;left:0;width:${SW}px;top:446px;text-align:center;color:${C.text};font-weight:800;font-size:52px;letter-spacing:.24em;text-indent:.24em">ECHO</div>`;
const shadow = el(sealed, `left:${-SW / 2}px;top:${-SH / 2}px;width:${SW}px;height:${SH}px;background:#000;border-radius:14px`);
const sealedBody = el(sealed, `left:${-SW / 2}px;top:${-SH / 2}px;width:${SW}px;height:${SH}px`, stampHtml(sealedInner()));
el(sealedBody, 'left:266px;top:424px;transform:rotate(-14deg)', seal(236, '14 MAR', '2025'));
const lockChip = el(stage, `background:${C.white};color:${C.text};font-size:38px;padding:20px 34px 20px 28px`, `${icon('lock', 40, C.red, 2.400)}<span>340 m away</span>`, 'chip'); lockChip.dataset.d = 'flex';
const tap = el(stage, '', `<div style="position:absolute;left:-60px;top:-60px;width:120px;height:120px;border-radius:50%;background:rgba(23,19,15,.2);border:5px solid rgba(23,19,15,.45)"></div>`);

// ---- the unlock screen
const paper = el(stage, `inset:0;background:${C.bg}`, '', 'fill');
const badge = el(stage, `background:${C.red};color:#fff;font-size:34px;letter-spacing:.14em;padding:17px 34px;font-weight:800`, 'UNLOCKED', 'chip'); badge.dataset.d = 'flex';
const CW = 912, CH = 868;
const card = el(stage, `width:${CW}px;height:${CH}px`);
const bars = Array.from({ length: 34 }, (_, i) => 26 + 88 * Math.abs(Math.sin(i * .9 + 1) * .55 + Math.sin(i * 2.300) * .45));
card.innerHTML = `<svg width="${CW}" height="${CH}" style="position:absolute"><path d="${stampPath(CW, CH, 11.500, 38)}" fill="#fff" stroke="${C.line}" stroke-width="3"/></svg>
<div style="position:absolute;left:62px;top:62px;width:116px;height:116px;border-radius:50%;background:${C.red};color:#fff;font-weight:800;font-size:42px;display:flex;align-items:center;justify-content:center">AK</div>
<div style="position:absolute;left:208px;top:74px;font-weight:700;font-size:44px;letter-spacing:-.02em;color:${C.text}">Ayesha K.</div>
<div style="position:absolute;left:208px;top:132px;font-size:33px;color:${C.muted}">Left here · 14 Mar 2025</div>
<div style="position:absolute;left:62px;right:62px;top:216px;height:3px;background:${C.line}"></div>
<div id="playB" style="position:absolute;left:62px;top:254px;width:124px;height:124px;border-radius:50%;background:${C.red};display:flex;align-items:center;justify-content:center">${icon('play', 56, '#fff', 2.200)}</div>
<div style="position:absolute;left:222px;top:254px;width:628px;height:124px;display:flex;align-items:center;justify-content:space-between">${bars.map(h => `<div class="bar" data-h="${h}" style="width:10px;height:${h}px;border-radius:5px"></div>`).join('')}</div>
<div id="clock" style="position:absolute;right:62px;top:388px;font-size:30px;color:${C.muted};font-variant-numeric:tabular-nums"></div>
<div id="after" style="position:absolute;left:62px;top:776px;display:flex;gap:16px;align-items:center;font-size:32px;color:${C.muted}">${icon('check', 38, C.muted)}Unlocked after 14 months · you were 9 m away</div>`;
const quote = new Title(card, ['“If you’re reading this,', 'you found the lane I loved.', 'Order the chai with', 'extra cardamom.”'].map(text => ({ text })), { x: 62, y: 436, size: 70, color: C.text, gap: 1.13, family: 'Playfair;font-style:italic', weight: 500 });
const today = el(card, 'left:672px;top:26px', `<div>${seal(196, 'UNLOCK', 'TODAY', C.red, .108)}</div>`);
const btn = (x, n, label, c) => { const e = el(stage, `left:${x}px;top:1606px;width:442px;height:124px;border:4px solid ${C.line};border-radius:99px;display:flex;align-items:center;justify-content:center;gap:20px;font-weight:600;font-size:40px;color:${C.text}`, `${icon(n, 46, c)}${label}`); e.dataset.d = 'flex'; return e; };
ICON.save = '<path d="M19 21l-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>';
const buttons = TALL ? [btn(84, 'heart', 'Say thanks', C.red), btn(554, 'save', 'Save', C.text)] : [];
const burst = el(stage, '', `<svg width="10" height="10">${[0, 1, 2].map(() => `<circle class="burst" cx="0" cy="0" r="10" fill="none" stroke="${C.red}"/>`).join('')}</svg>`);

// ---- the ending
const end = el(stage, `inset:0;background:${C.bg}`, '', 'fill');
const E = TALL ? { sx: 500, sy: 690, s: 1.120, tx: 540, ty: 1140, ts: 128 } : { sx: 1455, sy: 520, s: 1.080, tx: 150, ty: 470, ts: 134 };
const endBack = el(end, `left:${E.sx - 80}px;top:${E.sy + 8}px`, `<div style="position:absolute;left:${-SW / 2}px;top:${-SH / 2}px"><svg width="${SW}" height="${SH}"><path d="${stampPath(SW, SH, 13, 43)}" fill="${C.tint}" stroke="#F0D5CB" stroke-width="3"/><rect x="42" y="42" width="${SW - 84}" height="${SH - 84}" rx="20" fill="none" stroke="#EDB7A8" stroke-width="3.500"/></svg></div>`);
const endStamp = el(end, `left:${E.sx}px;top:${E.sy}px`, `<div style="position:absolute;left:${-SW / 2}px;top:${-SH / 2}px;width:${SW}px;height:${SH}px">${stampHtml(sealedInner())}</div>`);
const endSeal = el(end, `left:${E.sx + (TALL ? 235 : 240)}px;top:${E.sy + 215}px`, `<div style="position:absolute;left:-130px;top:-130px;display:flex;align-items:center;gap:0">${seal(260, '14 MAR', '2027')}</div><div style="position:absolute;left:${TALL ? 118 : 122}px;top:-66px;transform:rotate(-10deg)">${wavy(TALL ? 190 : 230, 124, 4, C.red)}</div>`);
const brand = new Title(end, ['Postmark'], { x: E.tx, y: TALL ? 210 : 300, size: TALL ? 92 : 96, color: C.text, align: L.out, family: 'Playfair', weight: 700 });
const tag = new Title(end, ['Hide a moment.', { text: 'Find a story.', color: C.redText }], { x: E.tx, y: E.ty, size: E.ts, color: C.text, align: L.out });

// ---- words
const T = (lines, color, o = {}) => new Title(stage, lines, { x: L.headX, y: L.headY, size: L.head, color, ...o });
const t1 = T(['Someone left', 'you a message.'], '#fff'), t2 = T(['You can’t', 'open it here.'], '#fff');
const t3 = T(['It’s locked', 'to a place.'], C.text), t4 = T(['And to', 'a date.'], C.text), t5 = T(['So you walk.'], C.text);
const t6 = T(['An echo', 'found you.'], C.text, TALL ? { x: 540, y: 380, size: 128, align: 'center' } : { y: 440, size: 150 });
const t7 = T(['Your feed', 'forgets.'], '#fff'), t8 = T(['Places don’t.'], C.text, TALL ? {} : { y: 460, size: 150 });
const meter = el(stage, `left:${L.headX}px;top:${L.headY + L.head * 1.120}px;font-weight:800;letter-spacing:-.05em;font-size:${TALL ? 232 : 250}px;line-height:1;color:${C.redText};font-variant-numeric:tabular-nums;white-space:nowrap`);

function seek(t) {
  // --- feed
  const feedOn = t < 5.3 || (t >= 19.2 && t < 20.4), again = t >= 19.2;
  if (show(feedWrap, feedOn)) {
    const s = again ? scroll(1.2) + 30 * (t - 19.2) : scroll(Math.min(t, 1.2)), v = again ? 0 : (scroll(Math.min(t + 1 / 60, 1.2)) - scroll(Math.max(0, Math.min(t, 1.2) - 1 / 60))) * 30;
    columns.forEach(c => c.e.style.transform = `translateY(${-s * c.v}px)`);
    const blur = clamp(v / 210, 0, 26);
    feed.style.filter = blur > .6 ? 'url(#vb)' : (t > 1.2 && !again ? `blur(${mix(0, 7, seg(t, 1.2, 1.7))}px)` : 'none');
    $('vbs').setAttribute('stdDeviation', `0 ${blur.toFixed(1)}`);
    feedDim.style.opacity = again ? mix(.5, .62, seg(t, 19.2, 20.4)) : mix(.3, .66, outCubic(seg(t, 1.2, 1.6)));
    posts.forEach(p => { const k = again ? inCubic(seg(t, 19.35 + p.r * .5, 19.65 + p.r * .5)) : 0; p.e.style.opacity = 1 - k; p.e.style.transform = `translateY(${-k * 60}px) scale(${1 - k * .06})`; });
  }
  // A short knock of the whole picture when something heavy lands.
  const knock = [[1.2, 20], [9, 13], [12, 13], [23.4, 11]].reduce((a, [at, p]) => a + p * wobble(t - at, 9, 11), 0);
  stage.style.transform = Math.abs(knock) > .05 ? `translate(${(knock * .35).toFixed(2)}px,${knock.toFixed(2)}px) scale(1.016)` : 'none';

  // --- map and camera
  const mapOn = (t >= 4.8 && t < 13.1) || (t >= 20.4 && t < 22.75);
  const walk = inOutSine(seg(t, 9.75, 11.95)), me = along(walk);
  if (show(mapWrap, mapOn)) {
    ox = TALL ? W / 2 : 1330; oy = L.mapY;
    if (t < 20) {
      const dive = inOut(seg(t, 4.8, 6.6)), follow = inOutSine(seg(t, 9.3, 10.1)), close = inOutSine(seg(t, 10.6, 12.1));
      cam.s = Math.exp(mix(Math.log(TALL ? .44 : .7), Math.log(TALL ? 1.450 : 1.350), dive)) * mix(1, 1.060, seg(t, 6.6, 9.6)) * mix(1, 1.180, follow) * mix(1, 1.350, close);
      cam.tilt = mix(0, 38, dive) - 6 * close; cam.rot = mix(-10, 5, seg(t, 4.8, 9.6)) - 11 * inOutSine(seg(t, 9.6, 12.1));
      const mid = [mix(ROUTE[0][0], PIN[0], .8), mix(ROUTE[0][1], PIN[1], .8)], ahead = [mix(me[0], PIN[0], .3), mix(me[1], PIN[1], .3)];
      const base = [mix(PIN[0], mid[0], dive), mix(PIN[1], mid[1], dive)];
      cam.x = mix(base[0], ahead[0], follow); cam.y = mix(base[1], ahead[1], follow);
    } else {
      const k = outExpo(seg(t, 20.4, 21.9)); ox = TALL ? W / 2 : 1400; oy = TALL ? 1020 : H / 2;
      cam.s = mix(1.500, .45, k) * mix(1, .93, seg(t, 20.4, 22.8)); cam.tilt = mix(30, 14, k); cam.rot = mix(8, -3, k) - 1.500 * seg(t, 20.4, 22.8);
      cam.x = mix(PIN[0], 830, k); cam.y = mix(PIN[1], 940, k);
    }
    applyCam();
    plateA.style.opacity = seg(cam.s, .5, .85);
    const iris = t < 20 ? outCubic(seg(t, 4.8, 5.55)) : 1;
    mapWrap.style.clipPath = iris < 1 ? `circle(${iris * Math.hypot(W, H) * 1.050}px at ${L.stampX}px ${L.stampY}px)` : 'none';
    show(ground, t < 20);
    const ringK = outBack(seg(t, 5.9, 6.4));
    $('ring').setAttribute('r', Math.max(0, 46 * ringK)); $('ring').setAttribute('stroke-dashoffset', -t * 9);
    $('ring').setAttribute('fill-opacity', .12 + .3 * seg(t, 11.7, 12));
    world.querySelectorAll('.pulse').forEach((p, i) => { const k = ((t - 5.9) / 1.8 + i / 3) % 1; p.setAttribute('r', 20 + 120 * k); p.setAttribute('opacity', t > 5.9 ? .5 * (1 - k) : 0); });
    $('trail').setAttribute('stroke-dasharray', `${walk * 1000} 2000`); $('trail').setAttribute('opacity', walk > .002 ? 1 : 0);
    const youK = outBack(seg(t, 6.6, 7)), step = Math.abs(Math.sin((t - 9.6) / .3 * Math.PI)) * seg(t, 9.6, 9.8) * (1 - seg(t, 11.8, 12));
    for (const id of ['you', 'youRing']) { $(id).setAttribute('cx', me[0]); $(id).setAttribute('cy', me[1]); }
    $('you').setAttribute('r', Math.max(0, 9.5 * youK * (1 + .16 * step))); $('youRing').setAttribute('r', Math.max(0, youK * (19 + 11 * step)));
  }
  show(credit, mapOn && t > 5.3 && t < 22.3 && !(t > 12 && t < 20));
  if (show(veil, (t >= 5 && t < 12.6) || (t >= 20.4 && t < 22.75))) veil.style.opacity = t < 20 ? seg(t, 5.1, 5.6) : outCubic(seg(t, 20.4, 20.7));

  // --- pins
  if (show(pins, mapOn)) {
    const [x, y, f] = project(PIN), land = t < 20 ? seg(t, 5.05, 5.4) : 1, squash = wobble(t - 5.4, 4, 7);
    show(hero, t >= 5.35 && t < 12.06 || t >= 20.4);
    const near = t < 20 ? (TALL ? 2.300 : 2) * f * (1 + .05 * Math.sin(t * 5)) : (TALL ? 1.900 : 1.800);
    hero.style.transform = `translate(${x}px,${y}px) scale(${near * (1 + squash * .25)},${near * (1 - squash * .25)})`; hero.style.opacity = land;
    hero.style.filter = 'none';
    crowd.forEach(c => {
      const k = seg(t, c.t - .16, c.t + .2); if (!show(c.e, t >= 20.4 && k > 0)) return;
      const [cx, cy, cf] = project(c.p), drop = (1 - outBack(k, 1.400)) * -150, sc = (TALL ? 1.750 : 1.650) * cf * outBack(k);
      c.e.style.transform = `translate(${cx}px,${cy + drop}px) scale(${sc})`; // Keep the headline clear.
      const busy = TALL ? 1 - seg(cy, 560, 660) : 1 - seg(cx, 1000, 1110);
      c.e.style.opacity = clamp(k * 3) * (1 - busy);
    });
  }

  // --- the sealed stamp: slams, refuses two taps, becomes the pin
  if (show(sealed, t >= 1.02 && t < 5.4)) {
    const slam = inCubic(seg(t, 1.02, 1.2)), fly = inOut(seg(t, 4.74, 5.4)), idle = Math.sin(t * 2.200) * .8 * seg(t, 1.5, 2);
    const no = (wobble(t - 3, 8, 6.500) + wobble(t - 3.6, 8, 6.500)) * 1;
    const target = t >= 4.8 ? project(PIN) : [L.stampX, L.stampY];
    const x = mix(L.stampX, target[0], fly) + no * 26, y = mix(L.stampY, target[1], fly) - Math.sin(fly * Math.PI) * 170;
    const sc = mix(2.700, 1, slam) * mix(1, .13, fly) * (1 + .05 * wobble(t - 1.2, 5, 9)) * (L.stampW / SW) * mix(1, 1.050, seg(t, 1.2, 4.7));
    sealed.style.transform = `translate(${x}px,${y}px) scale(${sc}) rotate(${mix(-20, -6, slam) + idle + no * 5 + fly * 366}deg)`;
    sealed.style.opacity = seg(t, 1.02, 1.08) * (1 - seg(t, 5.3, 5.4));
    shadow.style.transform = `translate(${mix(70, 12, slam)}px,${mix(120, 26, slam)}px)`; shadow.style.filter = `blur(${mix(60, 22, slam)}px)`; shadow.style.opacity = mix(.15, .5, slam) * (1 - fly);
    sealedBody.querySelectorAll('.wave').forEach((w, i) => w.setAttribute('opacity', w.dataset.o * clamp(.35 + .65 * Math.abs(Math.sin(t * 3.400 - i * .7)))));
  }
  if (show(lockChip, t >= 3 && t < 4.95)) { const k = outBack(seg(t, 3, 3.3)), z = seg(t, 4.72, 4.9), n = wobble(t - 3.6, 8, 6.500) * 14; lockChip.style.transform = `translate(${L.stampX + n}px,${L.stampY + 420}px) translate(-50%,-50%) scale(${Math.max(0, k * (1 - z))})`; }
  const tapAt = [3, 3.6].find(a => t >= a - .2 && t < a + .34);
  if (show(tap, tapAt !== undefined)) { const d = t - tapAt; tap.style.transform = `translate(${L.stampX + 26}px,${L.stampY - 40}px) scale(${d < 0 ? mix(1.500, .85, inCubic((d + .2) / .2)) : mix(.85, 1.700, outCubic(d / .34))})`; tap.style.opacity = d < 0 ? (d + .2) / .2 : 1 - d / .34; }

  // --- the date
  if (show(dateBox, t >= 7.2 && t < 9.75)) {
    const k = outBack(seg(t, 7.2, 7.6), 1.200), r = inOut(seg(t, 7.55, 8.95)) * (roll.length - 1), press = wobble(t - 9, 5, 10), z = inCubic(seg(t, 9.5, 9.72));
    dateBox.style.transform = `translateY(${-z * 200}px) scale(${Math.max(0, k * (1 - z) * (TALL ? 1.080 : 1) * (1 - .1 * press) * (t > 8.8 && t < 9 ? 1 + .1 * seg(t, 8.8, 8.95) : 1))}) rotate(${mix(-26, -9, outCubic(seg(t, 7.2, 8.95)))}deg)`;
    $('mRoll').style.transform = `translateY(${-r * 152}px)`; $('yr').textContent = roll[Math.round(r)][1];
  }

  // --- the walk
  if (show(meter, t >= 9.6 && t < 12)) {
    const left = Math.hypot(me[0] - PIN[0], me[1] - PIN[1]) * MPX, k = outExpo(seg(t, 9.72, 10.15)), m = t > 11.82 ? 9 : left > 40 ? Math.round(left / 10) * 10 : Math.max(9, Math.round(left));
    meter.textContent = m + ' m'; meter.style.transform = `translateY(${(1 - k) * 60}px)`; meter.style.opacity = k * (1 - seg(t, 11.88, 12));
  }

  // --- the unlock
  if (show(burst, t >= 12 && t < 13.2)) {
    burst.style.transform = `translate(${W / 2 + (TALL ? 0 : 370)}px,${L.mapY - 60}px)`;
    burst.querySelectorAll('.burst').forEach((c, i) => { const k = outCubic(seg(t, 12 + i * .1, 12.75 + i * .1)); c.setAttribute('r', 40 + k * W * (TALL ? .95 : .6)); c.setAttribute('stroke-width', 60 * (1 - k)); c.setAttribute('opacity', [1, .55, .25][i] * (k > 0 ? 1 : 0)); });
  }
  const un = t >= 12 && t < 19.2;
  if (show(paper, un)) paper.style.clipPath = `circle(${outCubic(seg(t, 12.03, 12.65)) * Math.hypot(W, H)}px at ${TALL ? 540 : 1330}px ${L.mapY - 60}px)`;
  if (show(badge, un && t > 12.1)) badge.style.transform = `translate(${L.unX}px,${L.unY}px) ${TALL ? 'translate(-50%,-50%)' : 'translate(0,-50%)'} scale(${Math.max(0, outBack(seg(t, 12.15, 12.5)))})`;
  buttons.forEach((b, i) => { if (show(b, un && t > 12.6)) { const k = outExpo(seg(t, 12.7 + i * .08, 13.3 + i * .08)); b.style.transform = `translateY(${(1 - k) * 90}px)`; b.style.opacity = k; } });
  if (show(card, un && t > 12.1)) {
    const k = spring(t - 12.15, 1.150, 8.500), drift = Math.sin((t - 12) * 1.100) * .5;
    card.style.transform = `translate(${L.cardX - CW / 2}px,${L.cardY - CH / 2 + 26 + (1 - k) * 760}px) rotate(${(1 - k) * 12 + drift}deg) scale(${L.cardS * mix(.7, 1, clamp(k)) * mix(1, 1.030, seg(t, 13, 19.2))})`; card.style.opacity = seg(t, 12.15, 12.25);
    const st = inCubic(seg(t, 13.02, 13.2)); show(today, t >= 13.02); today.style.transform = `scale(${mix(2.400, 1, st)}) rotate(-14deg)`; today.style.opacity = st * .95;
    const play = seg(t, 13.8, 19.2), press = t > 13.6 ? wobble(t - 13.65, 4, 9) * .16 : 0; $('playB').style.transform = `scale(${1 - press})`;
    card.querySelectorAll('.bar').forEach((b, i) => { const on = play * 26 > i, live = t > 13.8 ? .62 + .38 * Math.abs(Math.sin(t * 9 + i * 1.300)) * (.6 + .4 * Math.sin(t * 5.300 + i * .5)) : .55; b.style.height = Math.max(12, b.dataset.h * live * outBack(seg(t, 12.6 + i * .012, 12.95 + i * .012))) + 'px'; b.style.background = on ? C.red : '#D2CEC7'; });
    $('clock').textContent = `0:${String(Math.floor(play * 32)).padStart(2, '0')} / 0:42`;
    const lineAt = [13.8, 14.4, 15.3, 15.9]; let n = 0;
    quote.box.forEach((b, i) => { show(b, t >= lineAt[i]); b.querySelectorAll('i').forEach((w, j) => { const a = outExpo(seg(t, lineAt[i] + j * .07, lineAt[i] + j * .07 + .5)); w.style.transform = `translateY(${(1 - a) * 110}%)`; w.style.visibility = a > 0 ? 'visible' : 'hidden'; }); });
    $('after').style.opacity = outCubic(seg(t, 16.8, 17.2)); $('after').style.transform = `translateY(${(1 - outCubic(seg(t, 16.8, 17.2))) * 16}px)`;
  }

  // --- the ending
  if (show(end, t >= 22.2)) {
    end.style.clipPath = t < 22.8 ? `circle(${inOut(seg(t, 22.2, 22.75)) * Math.hypot(W, H)}px at ${E.sx}px ${E.sy}px)` : 'none';
    const k = spring(t - 22.35, 1.600, 6), b = spring(t - 22.45, 1.400, 6), drift = (t - 22.2) * .5;
    endStamp.style.transform = `scale(${E.s * mix(.5, 1, k)}) rotate(${mix(-34, -6, k) + drift}deg)`; endBack.style.transform = `scale(${E.s * mix(.5, .98, b)}) rotate(${mix(30, -15, b) + drift * .5}deg)`;
    endStamp.querySelectorAll('.wave').forEach((w, i) => { const q = outCubic(seg(t, 22.7 + i * .12, 23.05 + i * .12)); w.setAttribute('opacity', w.dataset.o * q); });
    const st = inCubic(seg(t, 23.2, 23.4)); show(endSeal, t >= 23.2); endSeal.style.transform = `scale(${mix(2.600, 1.050, st)}) rotate(-12deg)`; endSeal.style.opacity = st;
  }
  brand.at(t, 22.5); tag.at(t, 22.65, 1e9, .09);

  // --- words
  t1.at(t, .1, 2.1); t2.at(t, 2.4, 4.6); t3.at(t, 5.25, 6.88); t4.at(t, 7.2, 9.28); t5.at(t, 9.6, 11.72); t6.at(t, 12.3, 1e9); if (t >= 19.2) t6.box.forEach(b => show(b, false));
  t7.at(t, 19.22, 1e9, .06); if (t >= 20.4) t7.box.forEach(b => show(b, false)); t8.at(t, 20.4, 22.1, .1);
}
window.seek = seek; window.meta = { W, H };
Promise.all([document.fonts.load('800 40px Inter'), document.fonts.load('italic 500 40px Playfair'), document.fonts.load('700 40px Playfair'), ...[...document.images].map(i => i.decode())]).then(() => { seek(0); window.ready = true; });
