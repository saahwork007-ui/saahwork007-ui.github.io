/* Waad — a film as the ground of an invitation. The pictures are rendered beforehand (light traced through glass, water and gold, which a phone
   cannot do in real time) and played in three ways: the opening as a video, the way down the page as single frames that follow the finger, and one
   turn of the subject that the guest drives by hand. The names are not in the pictures: a flat canvas with the words is laid on the label of every
   frame, through the corners that the renderer wrote down, so any name fits and turns with it.
   Files of a film (img/film): <id>.json corners, <id>[-va].mp4/.webm the opening, <id>[-va].bin the frames of the way, <id>[-va]-spin.bin the turn,
   <id>[-va]-o/-z.webp sharp first and last pictures, <id>[-va]-wo/-w0..4.webp wide pictures of the start and the resting places, <id>[-va]-p.webp petals. */
(function () {
  'use strict';
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const saving = () => !!(navigator.connection && navigator.connection.saveData);
  const once = new Map(), keep = (k, f) => { if (!once.has(k)) { const v = f(); once.set(k, v); if (v && v.catch) v.catch(() => once.delete(k)); } return once.get(k); };
  const json = url => keep(url, () => fetch(url).then(r => { if (!r.ok) throw new Error(url); return r.json(); }));
  const image = url => keep(url, () => new Promise((ok, no) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => ok(i)); i.onerror = no; i.src = url; }));

  // ---------- a pack: [length of the head][head: {n, order, size}][picture][picture]… The first ones to arrive are spread over the whole way, so it can be walked at once
  function pack(url, own) { // own: not shared, for a second player that walks the same film at the same time
    return (own ? (k, f) => f() : keep)(url, () => {
      const P = { n: 0, blob: [], bmp: new Map(), busy: new Set(), subs: new Set(), fail: false };
      const take = (() => { let buf = new Uint8Array(1 << 16), len = 0, head = null, at = 0, i = 0;
        return x => {
          if (len + x.length > buf.length) { const b = new Uint8Array(Math.max(buf.length * 2, len + x.length)); b.set(buf.subarray(0, len)); buf = b; } buf.set(x, len); len += x.length;
          if (!head) { if (len < 4) return; const h = new DataView(buf.buffer).getUint32(0, true); if (len < 4 + h) return; head = JSON.parse(new TextDecoder().decode(buf.subarray(4, 4 + h))); P.n = head.n; at = 4 + h; }
          let got = false; while (i < head.order.length && len >= at + head.size[i]) { P.blob[head.order[i]] = new Blob([buf.slice(at, at + head.size[i])], { type: 'image/webp' }); at += head.size[i++]; got = true; }
          if (got) P.subs.forEach(f => f()); return saving() && i > head.order.length / 3;
        }; })();
      P.done = fetch(url).then(async r => { if (!r.ok) throw new Error(url); if (!r.body || !r.body.getReader) return take(new Uint8Array(await r.arrayBuffer())); const rd = r.body.getReader(); for (;;) { const { done, value } = await rd.read(); if (done) break; if (take(value)) { rd.cancel(); break; } } }).catch(() => { P.fail = true; once.delete(url); P.subs.forEach(f => f()); });
      const open = b => window.createImageBitmap ? createImageBitmap(b) : new Promise((ok, no) => { const u = URL.createObjectURL(b), i = new Image(); i.onload = () => { URL.revokeObjectURL(u); ok(i); }; i.onerror = no; i.src = u; });
      const KEEP = 16;
      // the nearest picture that has come, opened or not
      P.near = i => { for (let d = 0; d < P.n; d++) { if (P.blob[i - d]) return i - d; if (P.blob[i + d]) return i + d; } return -1; };
      P.want = i => { if (i < 0 || i >= P.n || P.bmp.has(i) || P.busy.has(i) || !P.blob[i]) return; P.busy.add(i); open(P.blob[i]).then(b => { P.busy.delete(i); P.bmp.set(i, b); P.last = i; P.subs.forEach(f => f()); while (P.bmp.size > KEEP) { let far = -1, m = -1; P.bmp.forEach((_, k) => { const d = P.dist(k, P.at == null ? i : P.at); if (d > m) { m = d; far = k; } }); const x = P.bmp.get(far); P.bmp.delete(far); if (x && x.close) x.close(); } }).catch(() => P.busy.delete(i)); };
      P.dist = (a, b) => { const d = Math.abs(a - b); return P.ring ? Math.min(d, P.n - d) : d; };
      // the opened picture nearest to a place
      P.shown = i => { let r = -1, m = 1e9; P.bmp.forEach((_, k) => { const d = P.dist(k, i); if (d < m) { m = d; r = k; } }); return r; };
      return P;
    });
  }

  // ---------- the player. o: { id, va, still, skip(), tick(S, now), art(k) → canvas with the words of label k, petals,
  // size: [w, h] and no clock of its own, for a video made picture by picture (frame, below; used by video.js) }
  function create(host, o) {
    const base = `img/film/${o.id}${o.va ? '-' + o.va : ''}`, cv = document.createElement('canvas'), g = cv.getContext('2d', { alpha: false }); if (!g) return null;
    const T = document.createElement('canvas'), t = T.getContext('2d'), F = document.createElement('canvas'), f2 = F.getContext('2d'), B = document.createElement('canvas'), b2 = B.getContext('2d'); host.append(cv);
    const S = { f: o.from == null ? 0 : o.from, soft: 0, art: 0, spin: null, petals: 0, gust: 0 }; let M = null, A = null, Z = null, video = null, vf = -1, W = 0, H = 0, dirty = true, alive = true, was = 0, ready = false, wide = false; const still = {}, W5 = [], back = [], rest = {}; const touch = () => { dirty = true; };
    const load = (k, url) => image(url).then(i => { still[k] = i; touch(); }, () => {});
    // the wide pictures of the resting places, asked for once the size and the description of the film are both known
    const sides = () => { const small = m => { const c = document.createElement('canvas'); c.width = 48; c.height = 27; c.getContext('2d').drawImage(m, 0, 0, 48, 27); const c2 = document.createElement('canvas'); c2.width = 192; c2.height = 108; const x = c2.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, 192, 108); return c2; };
      if (!wide || !M || W5.length) return; if (S.f < M.open) image(`${base}-wo.webp`).then(m => { still.wo = m; rest.wo = small(m); touch(); }, () => {});
      M.keys.forEach((k, i) => { W5[i] = null; image(`${base}-w${i}.webp`).then(m => { W5[i] = m; back[i] = small(m); touch(); }, () => {}); }); };
    const size = () => { if (o.size) { if (W) return; [W, H] = o.size; cv.width = T.width = W; cv.height = T.height = H; wide = false; return touch(); } const r = host.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1), w = Math.max(1, Math.round(host.clientWidth * d)), h = Math.max(1, Math.round(host.clientHeight * d)); if (w === W && h === H || !r.width) return; W = cv.width = T.width = w; H = cv.height = T.height = h; wide = W / H > .62; sides(); touch(); };
    const ro = window.ResizeObserver && !o.size ? new ResizeObserver(size) : null; if (ro) ro.observe(host);
    json(`img/film/${o.id}.json`).then(m => { if (!alive) return; M = m; size(); sides(); if (S.f < M.open) load('o', `${base}-o.webp`); if (o.way !== false) { load('h', o.poster); A = pack(base + '.bin', !!o.size); A.subs.add(touch); load('z', `${base}-z.webp`); } else load('h', o.poster); if (o.petals) image(`${base}-p.webp`).then(i => { rest.p = i; }, () => {}); touch(); }, () => { if (o.fail) o.fail(); });
    // the place of the film on the stage: it fills a phone; on a wide screen it stands in the middle of a wide picture taken from the same place
    const place = () => { if (!wide) { const h = Math.max(H, W * M.h / M.w), w = h * M.w / M.h; return { x: (W - w) / 2, y: (H - h) / 2, w, h }; } const near = o.near && innerHeight < 540 && innerWidth > innerHeight * 1.2, h = Math.max(near ? H * 1.6 : H, W * 9 / 16), w = h * M.w / M.h; return { x: (W - w) / 2, y: near ? H * .56 - h * o.near : (H - h) / 2, w, h }; }; // near: on a phone lying on its side the picture is larger, held at this height of it
    const quad = f => { const i = clamp(Math.floor(f), 0, M.q.length - 1), j = Math.min(M.q.length - 1, i + 1), u = f - i, a = M.q[i], b = M.q[j]; return a[8] * b[8] < 0 ? a : a.map((x, k) => lerp(x, b[k], u)); };
    // the words, column by column: the label turns about an upright axis, so every column of it stays upright
    function words(q, R, art) {
      if (!art || q[8] < .10 || q[9] > .02) return; const X = i => R.x + q[i] * R.w, Y = i => R.y + q[i] * R.h, xl = (X(0) + X(6)) / 2, xr = (X(2) + X(4)) / 2; if (xr - xl < 4) return;
      const hl = Y(7) - Y(1), hr = Y(5) - Y(3), k = q[9] > .0025 ? clamp(q[9] * 7, .02, .2) : 0; let src = art, aw = art.width, ah = art.height;
      if (k) { const w = Math.max(12, Math.round(aw * .09 / k * .25)), h = Math.round(w * ah / aw), c = rest.b || (rest.b = document.createElement('canvas')), kk = w + '|' + S.art; if (rest.k !== kk || rest.v !== art.dataset.v) { c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(art, 0, 0, w, h); rest.k = kk; rest.v = art.dataset.v; } src = c; aw = w; ah = h; }
      t.setTransform(1, 0, 0, 1, 0, 0); t.clearRect(0, 0, W, H); t.globalAlpha = sm(.10, .30, q[8]) * (1 - sm(.006, .02, q[9]));
      if (Math.abs(hl - hr) < 1.2 && Math.abs(Y(1) - Y(3)) < 1.2) t.drawImage(src, xl, Y(1), xr - xl, hl);
      else { const a0 = Math.max(0, Math.ceil(xl)), a1 = Math.min(W, Math.floor(xr)), st = Math.max(2, Math.round((a1 - a0) / 130)), inv = x => { const m = (x - xl) / (xr - xl); return m * hl / (hr * (1 - m) + m * hl); }; // nearer columns are taller and wider
        for (let x = a0; x < a1; x += st) { const e = Math.min(a1, x + st), u = clamp(inv(x), 0, 1), v = clamp(inv(e), 0, 1), m = ((x + e) / 2 - xl) / (xr - xl), y0 = lerp(Y(1), Y(3), m), y1 = lerp(Y(7), Y(5), m); if (v > u) t.drawImage(src, u * aw, 0, Math.max(.01, (v - u) * aw), ah, x, y0, e - x, y1 - y0); } }
      g.globalCompositeOperation = 'multiply'; g.drawImage(T, 0, 0); g.globalCompositeOperation = 'source-over';
    }
    const put = (c, img, R, al) => { if (al <= .004) return; c.globalAlpha = Math.min(1, al); c.drawImage(img, R.x, R.y, R.w, R.h); c.globalAlpha = 1; };
    function draw() {
      const R = place(), f = S.f; let q = quad(f), ok = false, c = g, D = R;
      if (wide) { F.width = Math.round(R.w); F.height = Math.round(R.h); c = f2; D = { x: 0, y: 0, w: R.w, h: R.h }; }
      c.imageSmoothingQuality = 'high';
      if (S.spin != null && Z && Z.n && !Z.bmp.size) Z.want(Z.near(0)); // the first of them is opened here, the others as they are needed
      if (S.spin != null && Z && Z.bmp.size) { // the turn by hand
        const n = Z.n, u = ((S.spin % 1) + 1) % 1 * n, i = Math.floor(u) % n, j = (i + 1) % n; Z.at = i; for (let d = -2; d < 4; d++) Z.want(Z.near((i + d + n) % n)); const a = Z.shown(i); if (a >= 0) { put(c, Z.bmp.get(a), D, 1); ok = true; const x = M.sq[a], y = M.sq[j]; q = x; if (a === i && Z.bmp.has(j)) { put(c, Z.bmp.get(j), D, u - i); q = x[8] * y[8] < 0 ? x : x.map((v, k) => lerp(v, y[k], u - i)); } if (still.h) { const m = 1 - sm(.0, .008, Math.min(S.spin % 1 + (S.spin < 0 ? 1 : 0), 1 - S.spin % 1)); if (m > .99) { put(c, still.h, D, 1); q = quad(M.open); } } }
      } else if (f < M.open - .01) {
        if (video && vf >= 0 && video.readyState > 1) { put(c, video, D, 1); q = quad(vf); ok = true; if (vf >= M.open - 1.5 && still.h) { put(c, still.h, D, S.hold || 0); if (S.hold > .5) q = quad(M.open); } }
        else if (still.o) { put(c, still.o, D, 1); ok = true; q = quad(0); if (S.hold && still.h) { put(c, still.h, D, S.hold); if (S.hold > .5) q = quad(M.open); } }
      } else {
        const u = (f - M.open) / M.step, i = Math.floor(u + 1e-4); if (A && A.n) { A.at = i; const v = Math.sign(S.v || 1); for (let d = -2; d < 7; d++) A.want(A.near(clamp(i + d * v, 0, A.n - 1))); A.want(A.near(clamp(i + 1, 0, A.n - 1))); const a = A.shown(i); if (a >= 0) { put(c, A.bmp.get(a), D, 1); ok = true; q = quad(M.open + a * M.step); if (a === i) { q = quad(f); if (A.bmp.has(i + 1)) put(c, A.bmp.get(i + 1), D, u - i); } } }
        const h = still.h ? 1 - sm(.25, 1.6, f - M.open) : 0, z = still.z ? 1 - sm(.25, 1.6, M.end - f) : 0; if (h > 0) { put(c, still.h, D, h); ok = true; if (h > .5) q = quad(f); } if (z > 0) { put(c, still.z, D, z); ok = true; if (z > .5) q = quad(f); }
      }
      if (!ok) return false;
      if (wide) { // the sides
        f2.globalCompositeOperation = 'destination-in'; const m = f2.createLinearGradient(0, 0, R.w, 0); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(.13, '#000'); m.addColorStop(.87, '#000'); m.addColorStop(1, 'rgba(0,0,0,0)'); f2.fillStyle = m; f2.fillRect(0, 0, R.w, R.h); f2.globalCompositeOperation = 'source-over';
        const w = R.h * 16 / 9, Q = { x: (W - w) / 2, y: R.y, w, h: R.h }, u = clamp((f - M.open) / (M.end - M.open) * (M.keys.length - 1), 0, M.keys.length - 1), i = Math.min(M.keys.length - 2, Math.floor(u)), v = u - i, e = S.spin != null ? 1 : Math.min(v, 1 - v);
        g.fillStyle = o.bg || '#888'; g.fillRect(0, 0, W, H); if (back[i]) put(g, back[i], Q, 1); if (back[i + 1]) put(g, back[i + 1], Q, sm(.2, .8, v)); const o0 = f < M.open - .01; if (o0 && rest.wo) put(g, rest.wo, Q, 1 - sm(.05, .6, Math.max(0, vf) / M.open)); const n = v < .5 ? i : i + 1; if (o0 && still.wo && vf < 0) put(g, still.wo, Q, 1); else g.drawImage(F, R.x, R.y); if (W5[n] && f >= M.open - .01 && S.spin == null) put(g, W5[n], Q, 1 - sm(.004, .05, e)); else if (W5[0] && S.spin != null) { put(g, W5[0], Q, 1); g.drawImage(F, R.x, R.y); } else if (f < M.open && W5[0]) { put(g, W5[0], Q, S.hold || 0); if (!(S.hold > .98)) { g.globalAlpha = 1 - (S.hold || 0); g.drawImage(F, R.x, R.y); g.globalAlpha = 1; } }
      }
      if (o.art && S.words !== 0) { g.save(); if (S.words != null) g.globalAlpha = S.words; words(q, R, o.art(S.art)); g.restore(); }
      if (S.soft > .01) { B.width = 40; B.height = Math.round(40 * H / W); b2.imageSmoothingQuality = 'high'; b2.drawImage(cv, 0, 0, B.width, B.height); const C = rest.c || (rest.c = document.createElement('canvas')); C.width = 160; C.height = Math.round(160 * H / W); const x = C.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(B, 0, 0, C.width, C.height); put(g, C, { x: 0, y: 0, w: W, h: H }, S.soft * .96); }
      return true;
    }
    // ---------- petals over the picture, always falling the right way: they swing, slide to the side that hangs lower, and drift with one breath of air
    const PL = []; const born = (p, first) => { const s = Math.random() < .5 ? -1 : 1, near = Math.random(); return Object.assign(p, { s, x: s * (.40 + .15 * Math.random()), y: first ? Math.random() * 1.2 - .1 : -.12 - Math.random() * .5, z: lerp(.7, 1.5, near * near), k: Math.random() * 3 | 0, ph: Math.random() * 6.3, w: lerp(2.2, 3.2, Math.random()), am: lerp(.016, .034, Math.random()), a: Math.random() * 6.3, v: 0, dx: 0 }); };
    function petals(dt) {
      if (!rest.p) return false; const n = Math.round(9 * S.petals); while (PL.length < 9) PL.push(born({}, true)); const R = place(), u = Math.min(R.h, H * 1.1), cw = rest.p.width / M.pn, ch = rest.p.height / 3; S.gust *= Math.exp(-dt * .9); let any = false;
      PL.forEach((p, i) => { const live = i < n || p.y > -.1 && p.y < 1.1 && S.petals > .05; if (!live) return; any = true; const term = .15 * Math.sqrt(p.z); p.v += (term - p.v) * Math.min(1, dt * 3.2); p.ph += p.w * dt; p.y += (p.v + .035 * Math.cos(2 * p.ph)) * dt; p.dx += ((S.gust * .20 + .006) - p.dx) * Math.min(1, dt * 1.6); p.x += p.dx * dt; p.a += (.35 + S.gust) * dt;
        const x = W / 2 + (p.x + p.am * Math.sin(p.ph)) * Math.min(W, u * .56), y = p.y * H, tilt = Math.cos(p.ph) * .55, fr = Math.floor(((p.a / 6.2832) % 1 + 1) % 1 * M.pn), s = u * .045 * p.z; if (p.y > 1.12 || Math.abs(p.x) > 1.1) return void born(p); const l = Math.abs(x - W / 2) / Math.min(W, u * .56), al = Math.min(1, S.petals * 1.4) * sm(.31, .37, l); if (al < .02) return; g.globalAlpha = al * (p.z > 1.25 ? .8 : 1); g.setTransform(Math.cos(tilt), Math.sin(tilt), -Math.sin(tilt), Math.cos(tilt), x, y); g.drawImage(rest.p, fr * cw, p.k * ch, cw, ch, -s, -s, s * 2, s * 2); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; });
      return any;
    }
    function loop(now) {
      if (!alive) return; if (!host.isConnected && now > 4000 + (S.t0 || (S.t0 = now))) return stop(); requestAnimationFrame(loop); if (!M || !W || document.hidden || (o.skip && o.skip())) { was = now; return; }
      const dt = Math.min(.05, (now - was) / 1000 || .016); was = now; if (o.tick) o.tick(S, now, dt); const key = [S.f.toFixed(3), S.soft.toFixed(3), S.art, S.spin == null ? '' : S.spin.toFixed(4), vf, (S.hold || 0).toFixed(3), S.words].join(); if (key !== rest.key) { rest.key = key; dirty = true; }
      const live = o.petals && !o.still && S.petals > .02 && rest.p; if (!dirty && !live) return; dirty = false; if (draw()) { if (live) petals(dt); if (!ready) { ready = true; cv.dataset.ready = '1'; if (o.ready) o.ready(); } }
    }
    function stop() { alive = false; if (ro) ro.disconnect(); if (A) A.subs.delete(touch); if (Z) Z.subs.delete(touch); if (video) { video.pause(); video.replaceChildren(); video.removeAttribute('src'); video.load(); video = null; } }
    if (!o.size) requestAnimationFrame(loop);
    const api = { state: S, touch, stop, meta: () => M, ready: () => ready, petal: () => PL,
      // one exact picture of the film, whatever time it takes: the state is set, the pictures it needs are opened, and the canvas is given back
      async frame(s, dt) {
        const rest0 = (t, f) => new Promise((ok, no) => { const t0 = performance.now(), look = () => { if (f()) return ok(); if (!alive || performance.now() - t0 > t) return no(new Error('film')); const c = new MessageChannel(); c.port1.onmessage = look; setTimeout(() => c.port2.postMessage(0), 4); }; look(); });
        Object.assign(S, s); await rest0(30000, () => M && still.h && still.z && still.o && (!o.petals || rest.p)); if (S.f >= M.open - .01) {
          await A.done; if (!A.n) throw new Error('film'); const i = Math.floor((S.f - M.open) / M.step + 1e-4), need = [i, i + 1].map(k => A.near(clamp(k, 0, A.n - 1))); A.at = i; await rest0(15000, () => { need.forEach(A.want); return need.every(k => A.bmp.has(k)); });
        } else if (s.video) { const k = Math.min(M.open - 1, Math.floor(S.f)); if (k !== Math.floor(vf) || !video) { const v = api.cue(); await rest0(20000, () => v.readyState > 1 || v.error); await new Promise((ok, no) => { const t = setTimeout(() => no(new Error('film')), 6000); v.onseeked = () => { clearTimeout(t); ok(); }; v.currentTime = (k + .5) / M.fps; }); vf = k; } }
        else if (video) vf = M.open - 1;
        if (!draw()) throw new Error('film'); if (o.petals && S.petals > .02) petals(dt || 0); return cv;
      },
      // the video of the opening. Resolves when it is over, or at once when this device will not play it
      cue() { if (video) return video; video = document.createElement('video'); video.muted = video.playsInline = true; video.setAttribute('muted', ''); video.setAttribute('playsinline', ''); video.preload = 'auto'; [['mp4', 'video/mp4; codecs="avc1.640028"'], ['webm', 'video/webm; codecs="vp9"']].forEach(([e, y]) => { const s = document.createElement('source'); s.src = `${base}.${e}`; s.type = y; video.append(s); }); video.load(); return video; },
      play() { const v = api.cue(); return new Promise(end => { let over = false, seen = 0; const fin = r => { if (over) return; over = true; end(r); }, fps = (M && M.fps) || 24, on = (n, m) => { if (over && !(v.currentTime < v.duration)) return; seen = performance.now(); vf = Math.min(M.open, m.mediaTime * fps); touch(); if (!over || !v.ended) v.requestVideoFrameCallback(on); };
        if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(on); else { const poll = () => { if (over || !alive) return; if (v.readyState > 1 && !v.paused) { seen = performance.now(); vf = v.currentTime * fps; touch(); } requestAnimationFrame(poll); }; requestAnimationFrame(poll); }
        v.addEventListener('ended', () => { vf = M ? M.open - 1 : vf; touch(); fin(true); }); v.addEventListener('error', () => fin(false)); const s = v.querySelector('source:last-child'); if (s) s.addEventListener('error', () => { if (!v.videoWidth) fin(false); }); const pr = v.play(); if (pr && pr.catch) pr.catch(() => fin(false));
        const t0 = performance.now(), look = setInterval(() => { if (over || !alive) return clearInterval(look); const n = performance.now(); if (n - Math.max(t0, seen) > (seen ? 1800 : 2600)) { clearInterval(look); fin(false); } }, 200); }); },
      turn() { if (!Z) { Z = pack(base + '-spin.bin'); Z.ring = true; Z.subs.add(touch); } return Z; } };
    return api;
  }
  window.WaadFilm = { create, pack, json, image, sm, RM };
})();
