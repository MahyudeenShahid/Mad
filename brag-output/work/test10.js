// A short test: photos with depth, a reels-style feed, and the new pace. seek(seconds), as in the films.
// CUES holds the start of each spoken line; it is written from the real voice takes.
const q3 = window.CUES || { feed: 0.12, friend: 2.78, goes: 6.66, brand: 9.2, app: 10.8, end: 15 };

/** A photo with a depth map: near things move more than far things when the camera moves. */
class DepthPhoto {
  constructor(img, drawDepth, vp = [.5, .5]) {
    this.img = img; this.vp = vp; this.wrap = el(stage, 'inset:0', '', 'fill');
    const c = this.c = document.createElement('canvas'); c.width = W; c.height = H; c.style.cssText = 'display:block;width:100%;height:100%'; this.wrap.append(c);
    const g = this.g = c.getContext('webgl', { preserveDrawingBuffer: true, antialias: false });
    const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); return o; };
    const p = g.createProgram();
    g.attachShader(p, sh(g.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}'));
    g.attachShader(p, sh(g.FRAGMENT_SHADER, `precision highp float;varying vec2 v;uniform sampler2D I,D;uniform vec4 view;uniform vec2 vp,shift;uniform float dolly;uniform vec4 look;
      void main(){vec2 p=view.xy+(v-.5)*view.zw,q=p;for(int i=0;i<9;i++){float d=texture2D(D,q).r;q=mix(q,vp+(p-shift*(d-.4)-vp)/(1.+dolly*d),.75);}
      vec3 c=texture2D(I,q).rgb;float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,look.y);c=(c-.5)*look.z+.5;c*=look.x;c+=vec3(.05,.018,-.02)*look.w;
      float r=length((v-.5)*vec2(1.05,.95));c*=1.-.42*smoothstep(.42,.85,r);gl_FragColor=vec4(c,1.);}`));
    g.linkProgram(p); g.useProgram(p);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(p, 0, 'a'); g.vertexAttribPointer(g.getAttribLocation(p, 'a'), 2, g.FLOAT, false, 0, 0);
    const tex = (unit, src) => { g.activeTexture(g.TEXTURE0 + unit); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, src); for (const [k, x] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, x); };
    const d = document.createElement('canvas'); d.width = 512; d.height = 768; const x = d.getContext('2d'); drawDepth(x, 512, 768);
    const soft = document.createElement('canvas'); soft.width = 512; soft.height = 768; const y = soft.getContext('2d'); y.filter = 'blur(5px)'; y.drawImage(d, 0, 0);
    tex(0, img); tex(1, soft); this.u = n => g.getUniformLocation(p, n); g.uniform1i(this.u('I'), 0); g.uniform1i(this.u('D'), 1); g.uniform2f(this.u('vp'), ...vp); this.ratio = img.naturalWidth / img.naturalHeight;
  }
  /** (cx, cy): middle of the picture shown; w: share of its width shown; dolly: how far we moved in. */
  draw({ cx, cy, w, dolly = 0, sx = 0, sy = 0, light = 1, colour = 1, contrast = 1, warm = 0 }) { const g = this.g; g.uniform4f(this.u('view'), cx, cy, w, w * H / W * this.ratio); g.uniform2f(this.u('shift'), sx, sy); g.uniform1f(this.u('dolly'), dolly); g.uniform4f(this.u('look'), light, colour, contrast, warm); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); }
}
const load = n => new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => j(new Error('photo ' + n)); i.src = `photos/${n}.jpg`; });
const grey = v => `rgb(${v * 255 | 0},${v * 255 | 0},${v * 255 | 0})`;
const poly = (x, w, h, v, pts) => { x.fillStyle = grey(v); x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a * w, b * h) : x.moveTo(a * w, b * h)); x.fill(); };
const box = (x, w, h, v, a, b, c, d) => poly(x, w, h, v, [[a, b], [c, b], [c, d], [a, d]]);

async function build() {
  const [cafe, street, hands, cat, skate, wok, concert] = await Promise.all(['cafe', 'street', 'hands', 'cat', 'skate', 'wok', 'concert'].map(load));

  // --- the reels feed
  const reels = el(stage, 'inset:0;background:#0B0B0C', '', 'fill'), RW = 590, RH = 1048;
  const post = [[cat, 'monday mood', '48.2k', '50% 40%'], [skate, 'wait for it...', '112k', '50% 40%'], [wok, 'best noodles ever', '9,304', '47% 50%'], [concert, 'front row!!', '76.5k', '50% 60%'], [cat, 'part 2 of 9', '31k', '50% 30%']];
  const back = post.map(([im, , , pos]) => el(reels, `left:-80px;top:-80px;width:${W + 160}px;height:${H + 160}px;background:url(${im.src}) ${pos}/cover;filter:blur(38px) brightness(.42) saturate(1.2)`));
  const cards = post.map(([im, cap, likes, pos], i) => {
    const e = el(reels, `left:1140px;top:16px;width:${RW}px;height:${RH}px;border-radius:44px;overflow:hidden;background:#222`);
    e.pic = el(e, `inset:0;background:url(${im.src}) ${pos}/cover`, '', 'fill');
    el(e, 'inset:0;background:linear-gradient(transparent 62%,rgba(0,0,0,.62))', '', 'fill');
    el(e, 'left:30px;bottom:34px;top:auto;color:#fff', `<div style="display:flex;align-items:center;gap:16px;font-weight:700;font-size:26px"><div style="width:56px;height:56px;border-radius:50%;background:${['#C9B7A6', '#8FA3B5', '#B59A8F', '#8C93B0', '#C9B7A6'][i]};border:3px solid #fff"></div><div style="width:${[150, 190, 130, 170, 150][i]}px;height:18px;border-radius:9px;background:rgba(255,255,255,.75)"></div><div style="border:2.5px solid #fff;border-radius:12px;padding:6px 16px;font-size:22px">Follow</div></div><div style="margin-top:20px;font-size:32px;font-weight:600">${cap}</div>`);
    const side = el(e, 'left:auto;right:24px;top:auto;bottom:60px;color:#fff;text-align:center;font-weight:700;font-size:24px;display:flex;flex-direction:column;gap:30px;align-items:center', `<div class="hrt">${icon('heart', 62, '#fff')}<div style="margin-top:4px">${likes}</div></div><div>${icon('chat', 58, '#fff')}<div style="margin-top:4px">${[812, 2044, 377, 1290, 640][i]}</div></div><div style="display:flex;gap:8px">${'<div style="width:9px;height:9px;border-radius:50%;background:#fff"></div>'.repeat(3)}</div>`);
    e.h = side.querySelector('.hrt svg path'); e.hw = side.querySelector('.hrt'); return e;
  });
  const FL = .52, shade = el(reels, 'inset:0;background:#0B0B0C', '', 'fill');
  const tFeed = new Title(stage, ['Forgotten', 'by tomorrow.'], { x: 150, y: 400, size: 128, color: '#fff' });

  // --- the friends, then the two empty chairs
  const pHands = new DepthPhoto(hands, (x, w, h) => { x.fillStyle = grey(.1); x.fillRect(0, 0, w, h); poly(x, w, h, .75, [[.54, .2], [.66, .08], [1, 0], [1, .3], [.72, .27]]); poly(x, w, h, .85, [[0, 1], [.02, .72], [.18, .48], [.36, .58], [.34, .7], [.2, .86], [.24, 1]]); for (const [a, b, r] of [[.42, .13, .2], [.42, .5, .22]]) { x.fillStyle = grey(.5); x.beginPath(); x.ellipse(a * w, b * h, r * w, r * w * .98, 0, 0, 7); x.fill(); } });
  // Paint table over the ashtray, using the clean strip of table beside it.
  const clean = document.createElement('canvas'); clean.width = clean.naturalWidth = cafe.naturalWidth; clean.height = clean.naturalHeight = cafe.naturalHeight; const cx2 = clean.getContext('2d'); cx2.drawImage(cafe, 0, 0);
  { const u = cafe.naturalWidth / 700, pw = 68 * u, ph = 42 * u, m = document.createElement('canvas'); m.width = pw; m.height = ph; const y = m.getContext('2d'); y.drawImage(cafe, 552 * u, 549 * u, pw, ph, 0, 0, pw, ph); y.globalCompositeOperation = 'destination-in'; const gx = y.createLinearGradient(0, 0, pw, 0); [[0, 0], [.14, 1], [.86, 1], [1, 0]].forEach(([p, a]) => gx.addColorStop(p, `rgba(0,0,0,${a})`)); y.fillStyle = gx; y.fillRect(0, 0, pw, ph); const gy = y.createLinearGradient(0, 0, 0, ph); [[0, 0], [.12, 1], [.85, 1], [1, 0]].forEach(([p, a]) => gy.addColorStop(p, `rgba(0,0,0,${a})`)); y.fillStyle = gy; y.fillRect(0, 0, pw, ph); cx2.drawImage(m, 483 * u, 547 * u); }
  const pCafe = new DepthPhoto(clean, (x, w, h) => {
    x.fillStyle = grey(.08); x.fillRect(0, 0, w, h);
    const f = x.createLinearGradient(0, .7 * h, 0, h); f.addColorStop(0, grey(.15)); f.addColorStop(1, grey(1)); x.fillStyle = f; x.fillRect(0, .7 * h, w, .3 * h);
    box(x, w, h, .4, .635, .375, .955, .49); box(x, w, h, .4, .655, .48, .945, .78); box(x, w, h, .48, .09, .375, .42, .49); box(x, w, h, .48, .075, .48, .43, .8);
    x.fillStyle = grey(.75); x.beginPath(); x.ellipse(.634 * w, .571 * h, .285 * w, .042 * h, 0, 0, 7); x.fill(); box(x, w, h, .75, .47, .58, .8, .885); box(x, w, h, .75, .55, .475, .78, .57);
  }, [.55, .45]);
  const VP = [.552, .443], far = (a, b) => clamp(Math.hypot((a - VP[0]) * 1.05, (b - VP[1]) * 1.25) / .72);
  const pStreet = new DepthPhoto(street, (x, w, h) => {
    const im = x.createImageData(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = far(i / w, j / h) * 255, k = (j * w + i) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = v; im.data[k + 3] = 255; } x.putImageData(im, 0, 0);
    poly(x, w, h, far(.486, .664), [[.395, .535], [.41, .45], [.45, .422], [.455, .378], [.5, .378], [.51, .425], [.55, .45], [.565, .51], [.54, .57], [.53, .64], [.525, .678], [.465, .672], [.445, .58], [.42, .54]]);
  }, VP);

  const dark = el(stage, 'inset:0;background:linear-gradient(90deg,rgba(12,8,4,.82) 0,rgba(12,8,4,.6) 30%,rgba(12,8,4,0) 62%)', '', 'fill');
  const dust = el(stage, 'inset:0', '', 'fill'), motes = Array.from({ length: 34 }, () => { const e = el(dust, `width:7px;height:7px;border-radius:50%;background:#FFE3A8;filter:blur(${1 + rnd() * 2}px)`); return { e, x: rnd() * W, y: rnd() * H, s: .4 + rnd(), p: rnd() * 6 }; });
  // The message waiting on the table.
  const echo = el(stage, ''), EW = 250, EH = 330;
  echo.innerHTML = `<div style="position:absolute;left:${-EW / 2}px;top:${-EH / 2}px;width:${EW}px;height:${EH}px"><div style="position:absolute;inset:10px;background:#000;filter:blur(26px);opacity:.55;transform:translateY(26px)"></div><svg width="${EW}" height="${EH}" style="position:absolute"><path d="${stampPath(EW, EH, 7.500, 25)}" fill="#FFFDF8"/><rect x="24" y="24" width="${EW - 48}" height="${EH - 48}" rx="11" fill="none" stroke="${C.line}" stroke-width="2.500"/></svg><div style="position:absolute;left:52px;top:62px">${logo(146, C.red, C.red, C.text)}</div><div style="position:absolute;left:0;right:0;top:232px;text-align:center;font-weight:800;font-size:27px;letter-spacing:.2em;text-indent:.2em;color:${C.text}">FOR LEO</div></div>`;
  const rings = el(stage, '', `<svg width="10" height="10">${[0, 1, 2].map(() => '<circle class="rg" r="10" fill="none" stroke="#FFE9C9" stroke-width="3"/>').join('')}</svg>`); echo.before(rings);
  const tCafe = new Title(stage, ['Leo’s best friend', 'left him a message.'], { x: 130, y: 390, size: 112, color: '#FFF6E6' });

  // --- the walk
  const pin = el(stage, '', `<div style="position:absolute;left:-46px;top:-46px;width:92px;height:92px;border-radius:50%;background:${C.red};opacity:.35;filter:blur(16px)"></div><div style="position:absolute;left:-27px;top:-27px;width:54px;height:54px;border-radius:50%;background:#fff;border:3px solid ${C.red};display:flex;align-items:center;justify-content:center">${icon('mic', 25, C.red)}</div><div style="position:absolute;left:9px;top:9px;width:24px;height:24px;border-radius:50%;background:${C.text};border:2px solid #fff;display:flex;align-items:center;justify-content:center">${icon('lock', 13, C.bg)}</div>`);
  const chip = el(stage, `background:rgba(255,253,248,.96);color:${C.text};font-size:42px;padding:20px 36px 20px 30px;font-variant-numeric:tabular-nums`, '', 'chip'); chip.dataset.d = 'flex';
  const tGo = new Title(stage, ['It only opens', 'if he goes there.'], { x: 130, y: 390, size: 112, color: '#fff' });

  // --- the name
  const paper3 = el(stage, `inset:0;background:${C.bg}`, '', 'fill');
  const tint = el(paper3, 'left:1395px;top:532px', `<div style="position:absolute;left:-235px;top:-313px"><svg width="470" height="626"><path d="${stampPath(470, 626, 13, 43)}" fill="${C.tint}" stroke="#F0D5CB" stroke-width="3"/></svg></div>`);
  const big = el(paper3, 'left:1455px;top:520px', `<div style="position:absolute;left:-235px;top:-313px;width:470px;height:626px"><svg width="470" height="626" style="position:absolute"><path d="${stampPath(470, 626, 13, 43)}" fill="#fff" stroke="${C.line}" stroke-width="3"/><rect x="42" y="42" width="386" height="542" rx="20" fill="none" stroke="${C.line}" stroke-width="3.500"/></svg><div style="position:absolute;left:105px;top:94px">${logo(260, C.red, C.red, C.text)}</div><div style="position:absolute;left:0;width:470px;top:400px;text-align:center;color:${C.muted};font-weight:600;font-size:29px;letter-spacing:.18em">No. 001</div><div style="position:absolute;left:0;width:470px;top:446px;text-align:center;font-weight:800;font-size:52px;letter-spacing:.24em;text-indent:.24em">ECHO</div></div>`);
  const sealE = el(paper3, 'left:1690px;top:742px', `<div style="position:absolute;left:-130px;top:-130px">${seal(260, 'WAITING', 'FOR YOU', C.red, .115)}</div>`);
  const tName = new Title(paper3, ['Postmark'], { x: 144, y: 318, size: 176, color: C.text, family: 'Playfair', weight: 700 });
  const tApp = new Title(paper3, ['Messages hidden', { text: 'at real places.', color: C.redText }], { x: 150, y: 560, size: 104, color: C.text });
  const flash = el(stage, 'inset:0;background:#FFF1D6', '', 'fill');

  window.seek = t => {
    const { feed: f0, friend: a, goes: b, brand: c } = q3, A = a - .18, Bc = b - .16, Cc = c - .1, mid = A + 1.04;
    // feed
    if (show(reels, t < A)) {
      const n = t / FL, base = Math.floor(n), k = base + outExpo(clamp((n - base) / .62)), v = Math.abs((outExpo(clamp((n - base + .06) / .62)) - outExpo(clamp((n - base) / .62)))) * 150;
      cards.forEach((e, i) => { const d = i - Math.min(k, 4) + 0; show(e, Math.abs(d) < 1.05); e.style.transform = `translateY(${d * (RH + 34)}px)`; e.pic.style.transform = `scale(${1.05 + .07 * clamp(n - i + .4, 0, 2)})`; e.style.filter = v > 3 ? 'blur(3px)' : 'none'; const h = clamp((n - i - .35) / .2); e.h.setAttribute('fill', h > 0 ? '#FF3B4E' : 'none'); e.h.setAttribute('stroke', h > 0 ? '#FF3B4E' : '#fff'); e.hw.style.transform = `scale(${1 + .35 * Math.sin(h * Math.PI)})`; back[i].style.opacity = clamp(1 - Math.abs(d)); });
      reels.style.filter = `saturate(${1 - .95 * seg(t, A - .75, A - .2)}) brightness(${1 - .55 * seg(t, A - .75, A)})`; shade.style.opacity = 0;
    }
    tFeed.at(t, f0 + .5, A - .3, .06);
    // the friends (a memory), then the chairs
    if (show(pHands.wrap, t >= A && t < mid)) { const k = seg(t, A, mid); pHands.draw({ cx: .5, cy: .33 + .03 * k, w: .9 - .05 * k, dolly: .03 + .1 * k, sx: mix(-.012, .012, k), light: 1.12, colour: .92, contrast: 1.04, warm: 1.6 }); }
    if (show(pCafe.wrap, t >= mid && t < Bc)) { const k = seg(t, mid, Bc), e = inOutSine(k); pCafe.draw({ cx: .5, cy: mix(.475, .545, e), w: .93 - .05 * e, dolly: .02 + .15 * e, sx: mix(.03, -.03, e), light: 1.1, contrast: 1.05, warm: .3 }); }
    if (show(dark, t >= mid && t < Cc + .5)) dark.style.opacity = t < Bc ? seg(t, mid, mid + .3) : .9;
    if (show(dust, t >= mid && t < Bc)) motes.forEach(m => { const y = (m.y - t * 26 * m.s + 9e3) % H; m.e.style.transform = `translate(${m.x + Math.sin(t * .8 + m.p) * 30}px,${y}px) scale(${m.s})`; m.e.style.opacity = .5 * Math.abs(Math.sin(t * 1.1 + m.p)); });
    const land = mid + .35, on = t >= land && t < Bc;
    if (show(echo, on)) { const k = spring(t - land, 1.6, 6), x = 1330, y = 500 - (1 - k) * 300 + Math.sin(t * 2.2) * 8; echo.style.transform = `translate(${x}px,${y}px) rotate(${mix(-26, -5, k) + Math.sin(t * 1.7)}deg) scale(${mix(.5, 1.04, k)})`; echo.style.opacity = seg(t, land, land + .12); echo.querySelectorAll('.wave').forEach((w, i) => w.setAttribute('opacity', w.dataset.o * clamp(.3 + Math.abs(Math.sin(t * 3.6 - i * .7))))); }
    if (show(rings, on)) { rings.style.transform = 'translate(1330px,500px)'; rings.querySelectorAll('.rg').forEach((r, i) => { const k = ((t - land) / 1.6 + i / 3) % 1; r.setAttribute('r', 130 + k * 420); r.setAttribute('opacity', t - land > .3 ? .42 * (1 - k) : 0); }); }
    tCafe.at(t, mid + .12, Bc - .28, .05);
    // the walk
    if (show(pStreet.wrap, t >= Bc && t < Cc + .5)) { const k = seg(t, Bc, Cc + .5); pStreet.draw({ cx: .47 + .01 * k, cy: .485 - .012 * k, w: .97 - .03 * k, dolly: .02 + .3 * k, sy: Math.sin(t * 6.2) * .0022, sx: Math.sin(t * 3.1) * .0025, light: 1.12 + .03 * Math.sin(t * 23) * Math.sin(t * 7), contrast: 1.06, colour: 1.06 }); }
    if (show(pin, t >= Bc + .25 && t < Cc + .5)) { const k = outBack(seg(t, Bc + .25, Bc + .6)); pin.style.transform = `translate(1130px,${372 + Math.sin(t * 3) * 6}px) scale(${1.25 * Math.max(0, k) * (1 + .22 * seg(t, Bc, Cc))})`; }
    if (show(chip, t >= Bc + .45 && t < Cc + .5)) { const k = outBack(seg(t, Bc + .45, Bc + .8)), m = Math.round(mix(120, 30, seg(t, Bc + .5, Cc)) / 5) * 5; chip.innerHTML = `${icon('pin', 42, C.red, 2.400)}<span>${m} m away</span>`; chip.style.transform = `translate(1196px,372px) translate(0,-50%) scale(${Math.max(0, k)})`; chip.style.transformOrigin = '0 50%'; }
    tGo.at(t, b, Cc - .15, .05);
    // the name
    if (show(paper3, t >= Cc)) {
      paper3.style.clipPath = t < Cc + .5 ? `circle(${outCubic(seg(t, Cc, Cc + .48)) * 2300}px at 1130px 372px)` : 'none';
      const k = spring(t - Cc - .08, 1.5, 6), z = (t - Cc) * .5; big.style.transform = `scale(${mix(.4, 1.08, k)}) rotate(${mix(-38, -6, k) + z}deg)`; tint.style.transform = `scale(${mix(.4, 1.06, k)}) rotate(${mix(26, -15, k) + z * .5}deg)`;
      big.querySelectorAll('.wave').forEach((w, i) => w.setAttribute('opacity', w.dataset.o * outCubic(seg(t, Cc + .4 + i * .12, Cc + .75 + i * .12))));
      const s0 = Cc + 8 * .52, s1 = inCubic(seg(t, s0 - .18, s0)); show(sealE, t >= s0 - .18); sealE.style.transform = `scale(${mix(2.600, 1.050, s1)}) rotate(-12deg)`; sealE.style.opacity = s1;
    }
    tName.at(t, c + .2); tApp.at(t, q3.app + .35, 1e9, .08);
    const fl = [A, mid].reduce((s, x) => s + (t >= x ? Math.exp(-(t - x) * 9) : 0), 0); if (show(flash, fl > .02)) flash.style.opacity = Math.min(.85, fl * .8);
  };
  await Promise.all([document.fonts.load('800 40px Inter'), document.fonts.load('700 40px Playfair')]);
  seek(0); window.ready = true;
}
build().catch(e => console.error(e.stack || e));
