// A close-up of a logo: find it, lift it, and match it to the same logo in the main photo.
// The artwork always comes from the photo. The main photo still decides where it sits, how big it is and how light it looks.
window.CLOSEUP = (() => {
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; return [c, x]; };
  const lin = v => { v /= 255; return v > .04045 ? ((v + .055) / 1.055) ** 2.4 : v / 12.92; }, cube = t => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
  const lab = (r, g, b) => { r = lin(r); g = lin(g); b = lin(b); const y = cube(.2126 * r + .7152 * g + .0722 * b); return [116 * y - 16, 500 * (cube((.4124 * r + .3576 * g + .1805 * b) / .95047) - y), 200 * (y - cube((.0193 * r + .1192 * g + .9505 * b) / 1.08883))]; };
  const mid = a => { a.sort((p, q) => p - q); return a[a.length >> 1]; }, tiny = (im, m) => { const k = Math.min(1, m / Math.max(im.width, im.height)), [c, x] = canvas(im.width * k, im.height * k); x.drawImage(im, 0, 0, c.width, c.height); return [c, x]; };
  const load = async u => { const i = new Image; i.src = u; await i.decode(); return i; };

  // The box around the logo, as shares of the photo, or null when nothing stands out from the cloth
  function find(src) {
    const [c, x] = tiny(src, 420), W = c.width, H = c.height, N = W * H, d = x.getImageData(0, 0, W, H).data, L = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { const l = lab(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]); L[i * 3] = l[0]; L[i * 3 + 1] = l[1]; L[i * 3 + 2] = l[2]; }
    // the cloth is what runs around the outside. Its light changes across the photo, so each of 16 spots along the rim is measured
    const rim = [], m = Math.round(Math.min(W, H) * .07), add = (x0, y0, x1, y1) => { const v = [[], [], []]; for (let j = y0; j < y1; j += 2) for (let i = x0; i < x1; i += 2) for (let q = 0; q < 3; q++) v[q].push(L[(j * W + i) * 3 + q]); if (v[0].length) rim.push({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, c: v.map(mid) }); };
    for (let k = 0; k < 4; k++) { add(W * k / 4 | 0, 0, W * (k + 1) / 4 | 0, m); add(W * k / 4 | 0, H - m, W * (k + 1) / 4 | 0, H); add(0, H * k / 4 | 0, m, H * (k + 1) / 4 | 0); add(W - m, H * k / 4 | 0, W, H * (k + 1) / 4 | 0); }
    const all = [0, 1, 2].map(q => mid(rim.map(r => r.c[q]))), good = rim.filter(r => Math.hypot((r.c[0] - all[0]) * .6, r.c[1] - all[1], r.c[2] - all[2]) < 14); if (good.length < 7) return null;
    const on = new Uint8Array(N);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { let w = 0, l = 0, a = 0, b = 0; for (const r of good) { const k = 1 / ((r.x - i) ** 2 + (r.y - j) ** 2 + 900); w += k; l += r.c[0] * k; a += r.c[1] * k; b += r.c[2] * k; } const o = (j * W + i) * 3; if (Math.hypot(Math.max(0, Math.abs(L[o] - l / w) - 6) * .9, L[o + 1] - a / w, L[o + 2] - b / w) > 15) on[j * W + i] = 1; }
    const seen = new Uint8Array(N), P = [];
    for (let i = 0; i < N; i++) if (on[i] && !seen[i]) {
      const st = [i], b = { n: 0, x0: W, y0: H, x1: 0, y1: 0, rim: 0 }; seen[i] = 1;
      while (st.length) { const o = st.pop(), X = o % W, Y = o / W | 0; b.n++; b.x0 = Math.min(b.x0, X); b.x1 = Math.max(b.x1, X); b.y0 = Math.min(b.y0, Y); b.y1 = Math.max(b.y1, Y); if (!X || !Y || X == W - 1 || Y == H - 1) b.rim++; for (const p of [X ? o - 1 : -1, X < W - 1 ? o + 1 : -1, o - W, o + W]) if (p >= 0 && p < N && on[p] && !seen[p]) { seen[p] = 1; st.push(p); } }
      if (b.n > 12 && b.rim < 4) P.push(b);
    }
    if (!P.length) return null; P.sort((a, b) => b.n - a.n);
    // start with the biggest part nearest the middle, then take in whatever sits close to it
    const near = b => b.n * Math.exp(-(((b.x0 + b.x1) / 2 / W - .5) ** 2 + ((b.y0 + b.y1) / 2 / H - .5) ** 2) * 6), first = P.reduce((a, b) => near(b) > near(a) ? b : a), B = { ...first }, left = new Set(P.filter(p => p != first && p.n > Math.max(12, first.n * .004)));
    for (let go = true; go;) { go = false; const gap = Math.max(W, H) * .09; for (const p of left) if (Math.max(p.x0 - B.x1, B.x0 - p.x1) < gap && Math.max(p.y0 - B.y1, B.y0 - p.y1) < gap) { B.x0 = Math.min(B.x0, p.x0); B.y0 = Math.min(B.y0, p.y0); B.x1 = Math.max(B.x1, p.x1); B.y1 = Math.max(B.y1, p.y1); B.n += p.n; left.delete(p); go = true; } }
    if (B.x1 - B.x0 < W * .08 && B.y1 - B.y0 < H * .08) return null;
    return [B.x0 / W, B.y0 / H, (B.x1 + 1) / W, (B.y1 + 1) / H];
  }

  // Lift the logo out of its box. cloth: the fabric's color in the main photo, so both photos end up in the same light
  function lift(src, b, cloth) {
    const [mask, mx] = canvas(src.width, src.height); mx.fillRect(0, 0, mask.width, mask.height);
    const box = [b[0] * src.width, b[1] * src.height, (b[2] - b[0]) * src.width, (b[3] - b[1]) * src.height]; if (box[2] < 24 || box[3] < 12) return null;
    const fab = HAT.around(src, mask, box, null); if (!fab) return null;
    let gain = [1, 1, 1]; const avg = a => (a[0] + a[1] + a[2]) / 3;
    if (cloth && avg(cloth) > 70 && avg(fab) > 70) gain = cloth.map((v, i) => 1 + (Math.max(.88, Math.min(1.14, v / avg(cloth) / Math.max(.05, fab[i] / avg(fab)))) - 1) / .45);
    // only a line of writing can be leveled by its own shape. A crest or a triangle can't
    const line = Math.max(box[2] / box[3], box[3] / box[2]) > 3, up = HAT.lift(src, 1, mask, box, fab, gain, undefined, line); mask.width = 0;
    return up && { u: up.u, ar: up.at[3] / up.at[2] };
  }

  // the logo turned by some angle, trimmed to its edges
  function turned(im, deg) {
    if (!deg) return im; const r = deg * Math.PI / 180, C = Math.abs(Math.cos(r)), S = Math.abs(Math.sin(r)), [c, x] = canvas(im.width * C + im.height * S, im.width * S + im.height * C);
    x.translate(c.width / 2, c.height / 2); x.rotate(r); x.drawImage(im, -im.width / 2, -im.height / 2); const W = c.width, H = c.height, d = x.getImageData(0, 0, W, H).data; let x0 = W, x1 = 0, y0 = H, y1 = 0;
    for (let i = 0; i < W * H; i++) if (d[i * 4 + 3] > 100) { const X = i % W, Y = i / W | 0; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); } if (x1 <= x0 || y1 <= y0) return im;
    x0 = Math.max(0, x0 - 2); y0 = Math.max(0, y0 - 2); x1 = Math.min(W - 1, x1 + 2); y1 = Math.min(H - 1, y1 + 2); const [o, y] = canvas(x1 - x0 + 1, y1 - y0 + 1); y.drawImage(c, -x0, -y0); c.width = 0; return o;
  }
  // a small picture of a logo: where it is light and where it is dark. Writing keeps enough detail to tell upside down from upright
  function shape(im) {
    const S = 72, [c, x] = canvas(S, S); x.drawImage(tiny(im, 260)[0], 0, 0, S, S); const d = x.getImageData(0, 0, S, S).data, unit = f => { const v = new Float32Array(S * S); let s = 0, q = 0; for (let i = 0; i < v.length; i++) s += v[i] = f(d[i * 4 + 3] / 255, (d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11) / 255); s /= v.length; for (let i = 0; i < v.length; i++) { v[i] -= s; q += v[i] ** 2; } q = Math.sqrt(q) || 1; return v.map(z => z / q); };
    return { v: [unit((a, l) => a * l), unit((a, l) => a * (1 - l))], ar: Math.log(im.height / im.width) };
  }
  const like = (a, b) => Math.max(...a.v.map((v, k) => { let s = 0; for (let i = 0; i < v.length; i++) s += v[i] * b.v[k][i]; return s; })) - Math.max(0, Math.abs(a.ar - b.ar) - .15) * .5;
  // Which of the logos already on the piece this is, and whether the phone was turned
  async function match(u, refs) {
    const im = tiny(await load(u), 300)[0], T = [0, 90, 180, 270].map(t => shape(turned(im, t))), out = [];
    for (const r of refs) { try { const s = shape(await load(r)), z = T.map(t => like(t, s)); let t = 0; for (let i = 1; i < 4; i++) if (z[i] > z[t] + (t ? 0 : .06)) t = i; out.push({ s: z[t], turn: t * 90 }); } catch { out.push({ s: -1, turn: 0 }); } }
    let n = -1; out.forEach((o, i) => { if (n < 0 || o.s > out[n].s) n = i; }); const next = Math.max(-1, ...out.filter((_, i) => i != n).map(o => o.s));
    return { n, sure: n >= 0 && (refs.length < 2 || out[n].s > .35 && out[n].s > next + .1), out };
  }
  // Same logo, turned the way it sits in the main photo and in the same light
  async function settle(art, ref, turn) {
    const im = await load(art.u), r = await load(ref), sm = tiny(im, 300)[0], want = shape(r); let deg = turn, best = like(shape(turned(sm, turn)), want), base = best;
    for (let a = -20; a <= 20; a += 2) if (a) { const s = like(shape(turned(sm, turn + a)), want); if (s > best && s > base + .015) { best = s; deg = turn + a; } }
    const t = turned(im, deg), [c, x] = canvas(t.width, t.height); x.drawImage(t, 0, 0);
    // the lightest parts are the same color in both photos
    const light = (g, w, h) => { const d = g.getImageData(0, 0, w, h).data, v = []; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 210) v.push([d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11, d[i], d[i + 1], d[i + 2]]); if (v.length < 40) return null; v.sort((a, b) => b[0] - a[0]); const q = v.slice(v.length * .02 | 0, Math.max(12, v.length * .14 | 0)); return [1, 2, 3].map(k => q.reduce((s, p) => s + p[k], 0) / q.length); };
    const [rc, rx] = tiny(r, 240), A = light(rx, rc.width, rc.height), B = light(x, c.width, c.height), sum = a => a[0] + a[1] + a[2], g = A && B && sum(A) > 390 && sum(B) > 180 ? A.map((v, i) => Math.max(.8, Math.min(1.35, v / Math.max(1, B[i])))) : [1, 1, 1], dim = Math.max(1, 3 / sum(g)); // a small, soft logo reads darker than it is, so this only ever brightens
    g.forEach((v, i) => g[i] = v * dim);
    if (deg || g.some(v => Math.abs(v - 1) > .015)) { const I = x.getImageData(0, 0, c.width, c.height), d = I.data; for (let i = 0; i < d.length; i += 4) for (let q = 0; q < 3; q++) d[i + q] = Math.min(255, d[i + q] * g[q]); x.putImageData(I, 0, 0); let u = c.toDataURL('image/webp', .94); if (!u.startsWith('data:image/webp')) u = c.toDataURL('image/png'); return { u, ar: c.height / c.width }; }
    return art;
  }
  return { find, lift, match, settle };
})();
