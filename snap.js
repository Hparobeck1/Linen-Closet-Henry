// The in-app camera, and the quick checks for a bad photo. Everything here stays on this device.
window.SNAP = (() => {
  // ---------- outlines, drawn in a 300 x 400 box ----------
  // up: true means the phone is held upright, facing the piece. Otherwise it points straight down.
  const SHAPES = {
    top: {
      name: 'Top',
      path: 'M112 74Q150 100 188 74L222 88Q240 96 246 116L286 262L250 274L222 184L224 338H76L78 184L50 274L14 262L54 116Q60 96 78 88Z',
      tips: ['Lay it flat on a plain floor', 'Spread the sleeves', 'Hold the phone flat, straight above it', 'Fit it inside the outline']
    },
    pants: {
      name: 'Bottoms',
      path: 'M96 34H204L214 96L226 366H166L150 150L134 366H74L86 96Z',
      tips: ['Lay them flat on a plain floor', 'Straighten both legs', 'Hold the phone flat, straight above them', 'Fit them inside the outline']
    },
    dress: {
      name: 'Dress',
      path: 'M110 30L122 30Q150 66 178 30L190 30L204 94L190 156L236 372H64L110 156L96 94Z',
      tips: ['Lay it flat on a plain floor', 'Spread out the skirt and any straps', 'Hold the phone flat, straight above it', 'Fit it inside the outline']
    },
    shoes: {
      name: 'Shoes', up: true,
      path: 'M34 150Q38 140 52 144L104 150Q112 152 118 160Q150 200 196 208L244 218Q272 226 272 250V262Q272 270 262 270H38Q28 270 28 260V210Z',
      tips: ['Set it on the floor, side facing you', 'Hold the phone low, at shoe height', 'Fit it inside the outline']
    },
    logo: {
      free: true, title: 'Logo close-up',
      path: 'M52 120H248Q262 120 262 134V266Q262 280 248 280H52Q38 280 38 266V134Q38 120 52 120Z',
      tips: ['Fill the box with the logo', 'Leave a little fabric showing around it', 'Hold the phone straight, facing the logo', 'Too close to focus? Back up a little']
    },
    hat: {
      name: 'Hat', up: true,
      path: 'M36 245C37 214 43 168 53 141C69 106 112 95 150 95C188 95 231 106 247 141C257 168 263 214 264 245M136 95Q136 84 150 84Q164 84 164 95M36 245Q150 262 264 245C269 264 273 288 274 311C274 323 264 327 254 324C218 314 190 311 150 311C110 311 82 314 45 324C36 327 26 323 26 311C27 288 31 264 36 245Z',
      tips: ['Set it on a table or a ball', 'Fill out the crown so it isn’t flat', 'Hold the phone level with the brim', 'Show the whole brim and the logo']
    }
  };
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; return [c, x]; };
  const at = (sorted, q) => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * q))];
  const sorted = a => a.sort((p, q) => p - q);

  // ---------- the checks. Each gives one thing to fix, or null when the photo looks fine ----------
  const SAY = {
    dark: 'Too dark, move near a window',
    blur: 'A bit blurry, hold still and retake it',
    glare: 'There’s glare on it, turn off the flash or step away from the lamp',
    bright: 'Too bright, move it out of direct light',
    cut: 'Part of it is cut off, step back a little',
    small: 'It’s small in the photo, move closer',
    match: { dark: 'The background is too close to its color, try a lighter one', light: 'The background is too close to its color, try a darker one' }
  };
  const lin = v => { v /= 255; return v > .04045 ? ((v + .055) / 1.055) ** 2.4 : v / 12.92; }, cube = t => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
  const lab = (r, g, b) => { r = lin(r); g = lin(g); b = lin(b); const y = cube(.2126 * r + .7152 * g + .0722 * b); return [116 * y - 16, 500 * (cube((.4124 * r + .3576 * g + .1805 * b) / .95047) - y), 200 * (y - cube((.0193 * r + .1192 * g + .9505 * b) / 1.08883))]; };

  // How sharp the strongest edges are, across and down. 1 is crisp; a smear spreads each edge over many pixels.
  function sharpness(g, W, H) {
    const one = step => {
      const far = [], pick = [];
      for (let y = 8; y < H - 8; y += 2) for (let x = 8; x < W - 8; x += 2) { const i = y * W + x; far.push(Math.abs(g[i + step * 5] - g[i - step * 5])); }
      const s = sorted(Float32Array.from(far)), lim = Math.max(22, at(s, .99));
      for (let y = 8; y < H - 8; y++) for (let x = 8; x < W - 8; x++) {
        const i = y * W + x, a = Math.abs(g[i + step * 5] - g[i - step * 5]);
        if (a < lim) continue;
        let m = 0; for (let k = -3; k < 4; k++) m = Math.max(m, Math.abs(g[i + step * (k + 1)] - g[i + step * (k - 1)]));
        pick.push(m / a);
      }
      return pick.length < 60 ? null : at(sorted(pick), .8);
    };
    const a = one(1), b = one(W);
    return a == null ? b : b == null ? a : Math.min(a, b);
  }

  // Light and focus. Needs only the photo, so it runs the moment it is taken.
  function quick(src) {
    try {
      const k = Math.min(1, 1000 / Math.max(src.width, src.height)), [c, x] = canvas(src.width * k, src.height * k);
      x.drawImage(src, 0, 0, c.width, c.height);
      const W = c.width, H = c.height, d = x.getImageData(0, 0, W, H).data, g = new Float32Array(W * H), few = [];
      for (let i = 0; i < g.length; i++) { g[i] = d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11; if (!(i % 23)) few.push(g[i]); }
      sorted(few);
      if (at(few, .95) < 78) return { why: 'dark', say: SAY.dark };
      const s = sharpness(g, W, H);
      if (s != null && s < .36) return { why: 'blur', say: SAY.blur };
    } catch (e) { console.warn('photo check:', e?.message || e); }
    return null;
  }

  // Framing, glare and background. Needs to know where the piece is, so it runs after the cutout.
  function framed(src, mask) {
    try {
      const k = 320 / Math.max(src.width, src.height), [c, x] = canvas(src.width * k, src.height * k), W = c.width, H = c.height, N = W * H;
      x.drawImage(mask, 0, 0, W, H); const m = x.getImageData(0, 0, W, H).data, on = new Uint8Array(N);
      x.clearRect(0, 0, W, H); x.drawImage(src, 0, 0, W, H); const d = x.getImageData(0, 0, W, H).data;
      let x0 = W, x1 = 0, y0 = H, y1 = 0, area = 0; const side = [0, 0, 0, 0];
      for (let i = 0; i < N; i++) if (m[i * 4 + 3] > 140) {
        on[i] = 1; area++; const X = i % W, Y = i / W | 0;
        x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
        if (!X) side[0]++; if (X == W - 1) side[1]++; if (!Y) side[2]++; if (Y == H - 1) side[3]++;
      }
      if (area < N * .004) return null;
      if (Math.max(side[0], side[1]) > H * .03 || Math.max(side[2], side[3]) > W * .03) return { why: 'cut', say: SAY.cut };
      if (Math.max((x1 - x0 + 1) / W, (y1 - y0 + 1) / H) < .42) return { why: 'small', say: SAY.small };
      // blown-out light. A white logo has a crisp edge; glare fades out
      const low = i => Math.min(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]), hot = new Uint8Array(N), L = [];
      let blown = 0; for (let i = 0; i < N; i++) if (on[i]) { if (low(i) >= 250) { hot[i] = 1; blown++; } if (!(i % 5)) L.push((d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]) / 3); }
      const mid = at(sorted(L), .5);
      if (blown > area * .45) return { why: 'bright', say: SAY.bright };
      if (mid < 225) {
        const seen = new Uint8Array(N);
        for (let i = 0; i < N; i++) if (hot[i] && !seen[i]) {
          const st = [i], all = []; seen[i] = 1; let rim = 0, soft = 0;
          while (st.length) {
            const a = st.pop(), X = a % W, Y = a / W | 0; all.push(a);
            for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
              const p = X + dx, q = Y + dy, b = q * W + p; if (p < 0 || q < 0 || p >= W || q >= H) continue;
              if (hot[b]) { if (!seen[b]) { seen[b] = 1; st.push(b); } continue; }
              const u = X + dx * 3, v = Y + dy * 3, o = v * W + u; if (u < 0 || v < 0 || u >= W || v >= H || !on[o]) continue;
              rim++; if (low(o) > mid + (250 - mid) * .55) soft++;
            }
          }
          if (all.length > area * .012 && rim > 8 && soft > rim * .6) return { why: 'glare', say: SAY.glare };
        }
      }
      // the piece against what it is lying on, all the way around its edge
      const px = i => lab(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]), R = 5; let n = 0, near = 0, light = 0;
      for (let y = R; y < H - R; y++) for (let X = R; X < W - R; X++) {
        const i = y * W + X; if (!on[i]) continue;
        for (const s of [1, -1, W, -W]) if (!on[i + s] && on[i - s * R] && !on[i + s * R]) {
          const a = px(i - s * R), b = px(i + s * R); n++; light += a[0]; if (Math.hypot((a[0] - b[0]) * .8, a[1] - b[1], a[2] - b[2]) < 6.5) near++; break;
        }
      }
      if (n > 60 && near > n * .55) return { why: 'match', say: light / n > 55 ? SAY.match.light : SAY.match.dark };
    } catch (e) { console.warn('photo check:', e?.message || e); }
    return null;
  }

  // ---------- the camera ----------
  let el = null, stream = null, run = 0, shape = 'top', picked = false, cb = null, tipN = 0, tick = 0, shot = null, blocked = false, busy = false, up = null, levelOn = false, issue = null;
  const $ = q => el.querySelector(q), can = () => !!navigator.mediaDevices?.getUserMedia;
  const tiltAsk = () => typeof DeviceOrientationEvent != 'undefined' && typeof DeviceOrientationEvent.requestPermission == 'function';

  function build() {
    if (el) return;
    el = document.createElement('dialog'); el.id = 'cam'; el.setAttribute('aria-label', 'Take a photo');
    el.innerHTML = `<div class="cam-top"><div class="cam-types" role="group" aria-label="What are you taking a photo of?">${Object.entries(SHAPES).filter(q => q[1].name).map(([k, s]) => `<button type="button" data-shape="${k}">${s.name}</button>`).join('')}</div><b id="cam-name" hidden></b><button type="button" class="x" id="cam-x" aria-label="Close">×</button></div>
<div class="cam-stage"><video playsinline muted autoplay></video><canvas id="cam-shot" hidden></canvas><svg id="cam-line" viewBox="0 0 300 400" aria-hidden="true"><path/></svg><div id="cam-level" aria-hidden="true" hidden><i></i></div><p id="cam-off" hidden></p></div>
<p id="cam-tip" role="status"></p>
<div class="cam-go"><button type="button" id="cam-tilt" class="link" hidden>Turn on level</button><button type="button" id="cam-snap" aria-label="Take photo" disabled></button></div>
<div class="cam-bad" hidden><button type="button" class="pri" id="cam-re">Retake</button><button type="button" class="link" id="cam-any">Use anyway</button></div>
<div class="cam-alt"><label class="link">Use phone camera<input type="file" id="cam-phone" accept="image/*" capture="environment"></label><label class="link">Photo library<input type="file" id="cam-lib" accept="image/*" multiple></label></div>`;
    document.body.append(el);
    $('.cam-types').onclick = e => { const b = e.target.closest('[data-shape]'); if (!b || shot) return; shape = b.dataset.shape; picked = true; tipN = 0; draw(); };
    $('#cam-x').onclick = () => el.close();
    $('#cam-snap').onclick = snap;
    $('#cam-re').onclick = () => { again(); if (!live()) start(); };
    $('#cam-any').onclick = () => send(true);
    $('#cam-tilt').onclick = () => level(true);
    for (const q of ['#cam-phone', '#cam-lib']) $(q).onchange = e => { const L = [...e.target.files]; e.target.value = ''; if (!L.length) return; const f = cb, s = picked ? shape : ''; el.close(); f?.(L, { shape: s }); };
    el.addEventListener('close', () => { stop(); again(); });
    document.addEventListener('visibilitychange', () => { if (!el.open || shot) return; document.hidden ? stop() : start(); });
    addEventListener('pagehide', stop);
  }
  const live = () => stream?.getVideoTracks()[0]?.readyState == 'live';

  function draw() {
    const s = SHAPES[shape]; $('.cam-types').hidden = !!s.free; $('#cam-name').hidden = !s.free; $('#cam-name').textContent = s.title || '';
    for (const b of el.querySelectorAll('[data-shape]')) b.setAttribute('aria-pressed', b.dataset.shape == shape);
    $('#cam-line path').setAttribute('d', s.path); $('#cam-line').style.display = shot || !$('#cam-off').hidden ? 'none' : '';
    $('.cam-bad').hidden = !issue; $('.cam-go').hidden = !!issue; $('.cam-alt').hidden = !!shot;
    $('#cam-shot').hidden = !shot; $('#cam-tilt').hidden = levelOn || !tiltAsk() || s.up || s.free || !!shot || !live();
    $('#cam-snap').disabled = busy || !live(); level(); tip();
  }
  function tip() {
    const t = $('#cam-tip'); if (issue) { t.textContent = issue.say; return; } if (shot) { t.textContent = 'Got it'; return; } if (!live()) { t.textContent = ''; return; }
    const s = SHAPES[shape], off = up && !$('#cam-level').hidden && !$('#cam-level').classList.contains('ok');
    t.textContent = dim() ? SAY.dark : off && tipN >= s.tips.length ? (s.up ? 'Hold the phone upright' : 'Tip the phone until the dot is centered') : s.tips[tipN % s.tips.length];
  }
  function dim() { try { const v = $('video'); if (!v.videoWidth) return false; const [c, x] = canvas(24, 32); x.drawImage(v, 0, 0, 24, 32); const d = x.getImageData(0, 0, 24, 32).data, L = []; for (let i = 0; i < d.length; i += 4) L.push(d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11); return at(sorted(L), .95) < 70; } catch { return false; } }

  // a dot that sits in the middle when the phone is level
  function tilt(e) {
    if (e.beta == null || e.gamma == null) return; const b = e.beta * Math.PI / 180, g = e.gamma * Math.PI / 180;
    up = [-Math.cos(b) * Math.sin(g), Math.sin(b), Math.cos(b) * Math.cos(g)]; if (el?.open && !shot) level();
  }
  function level(ask) {
    if (ask) { DeviceOrientationEvent.requestPermission().then(r => { if (r == 'granted') hear(); draw(); }).catch(() => {}); return; }
    const o = $('#cam-level'); o.hidden = !up || SHAPES[shape].free || !!shot || !live(); if (o.hidden) return;
    const s = SHAPES[shape], a = up[0], b = s.up ? up[2] : up[1], off = Math.asin(Math.min(1, Math.hypot(a, b))) * 57.3, q = Math.min(1, Math.hypot(a, b) * 2.6) / (Math.hypot(a, b) || 1);
    o.classList.toggle('ok', off < 5 && (s.up ? up[1] : Math.abs(up[2])) > .5); o.firstChild.style.transform = `translate(${(a * q * 22).toFixed(1)}px,${(-b * q * 22).toFixed(1)}px)`;
  }
  function hear() { if (levelOn) return; levelOn = true; addEventListener('deviceorientation', tilt); }

  function off(t) { blocked = true; $('#cam-off').textContent = t; $('#cam-off').hidden = false; draw(); }
  async function start() {
    const me = ++run; stop(true); $('#cam-off').hidden = true; draw();
    let late = 0;
    try {
      const got = navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 4032 }, height: { ideal: 3024 } } });
      const s = await got; if (me != run || !el.open) { s.getTracks().forEach(t => t.stop()); return; }
      stream = s; const v = $('video'); v.srcObject = s; late = setTimeout(() => { if (me == run && !v.videoWidth) { stop(); off('The camera didn’t start. Use the phone camera instead.'); } }, 8000);
      await v.play().catch(() => {}); for (let i = 0; i < 80 && !v.videoWidth && me == run; i++) await new Promise(r => setTimeout(r, 100));
      clearTimeout(late); if (me != run || !v.videoWidth) return;
      s.getVideoTracks()[0].onended = () => { if (me == run && el.open && !shot) off('The camera stopped. Use the phone camera instead.'); };
      blocked = false; if (!tiltAsk()) hear(); tipN = 0; draw(); clearInterval(tick); let n = 0; tick = setInterval(() => { if (++n % 4 == 0) tipN = (tipN + 1) % (SHAPES[shape].tips.length + 1); if (!shot) tip(); }, 1000);
    } catch (e) {
      clearTimeout(late); if (me != run) return; console.warn('camera:', e?.name || e);
      off(/NotAllowed|Security/.test(e?.name) ? 'The camera is turned off for this app. Use the phone camera or pick a photo.' : 'The camera isn’t available here. Use the phone camera or pick a photo.');
    }
  }
  function stop(keep) { if (keep !== true) run++; clearInterval(tick); stream?.getTracks().forEach(t => { t.onended = null; t.stop(); }); stream = null; if (el) $('video').srcObject = null; }
  function again() { if (shot) shot.width = shot.height = 0; shot = null; issue = null; busy = false; const c = $('#cam-shot'); c.width = c.height = 0; if (el.open) draw(); }

  // what you see is what you get: the middle 3 by 4 of the picture
  function crop(im, w, h, share = 1) { let ch = h * share, cw = ch * .75; if (cw > w) { cw = w; ch = cw / .75; } const k = Math.min(1, 3200 / ch), [c, x] = canvas(cw * k, ch * k); x.drawImage(im, (w - cw) / 2, (h - ch) / 2, cw, ch, 0, 0, c.width, c.height); return c; }
  const within = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(Error('slow')), ms))]);
  async function snap() {
    const v = $('video'), me = run; if (busy || shot || !v.videoWidth) return; busy = true; $('#cam-snap').disabled = true;
    try {
      const w = v.videoWidth, h = v.videoHeight; let best = crop(v, w, h), tall = Math.min(h, w / .75) / h;
      // a full photo is sharper than a video frame, on phones that allow it
      if (typeof ImageCapture != 'undefined' && w < h) try {
        const b = await within(new ImageCapture(stream.getVideoTracks()[0]).takePhoto(), 3000), im = await within(createImageBitmap(b, { imageOrientation: 'from-image' }), 3000);
        if (im.height > im.width) { const c = crop(im, im.width, im.height, tall); if (c.width > best.width * 1.1) { best.width = 0; best = c; } else c.width = 0; } im.close?.();
      } catch (e) { console.warn('full photo:', e?.message || e); }
      if (me != run || !el.open) { best.width = 0; return; }
      shot = best; const s = $('#cam-shot'), k = Math.min(1, 1000 / best.height); s.width = best.width * k; s.height = best.height * k; s.getContext('2d').drawImage(best, 0, 0, s.width, s.height);
      issue = quick(s); draw(); if (!issue) await send(false);
    } catch (e) { console.warn('camera:', e?.message || e); again(); $('#cam-tip').textContent = 'That didn’t work. Try again.'; } finally { busy = false; if (el.open && !shot) $('#cam-snap').disabled = !live(); }
  }
  async function send(anyway) {
    if (!shot) return; const c = shot, f = cb, s = picked ? shape : '', b = await new Promise(r => c.toBlob(r, 'image/jpeg', .94));
    if (shot != c) return; if (!b) throw Error('encode'); el.close(); f?.([new File([b], 'photo.jpg', { type: 'image/jpeg' })], { shape: s, checked: true, anyway });
  }

  // open the camera. Where there isn't one, this goes straight to the phone's own camera
  function open(o) {
    build(); cb = o.done; shape = SHAPES[o.shape] ? o.shape : 'top'; picked = false; tipN = 0;
    if (!can() || blocked) { $('#cam-phone').click(); return; }
    if (!el.open) el.showModal(); again(); start();
  }
  return { open, quick, framed, SHAPES };
})();
