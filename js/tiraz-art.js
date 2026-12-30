/* Waad — the needlework of «tiraz» (tiraz3d.js), made here in code: every stitch is its own short thread, so it can be sewn one by
   one and looked at from up close. A stitch is eight numbers: from x,y to x,y, half its width, how high it rises, its colour
   (whole part: which thread, fraction: how light) and a chance number. Letters are read from the font and sewn across their strokes. */
(function () {
  'use strict';
  const PI = Math.PI, TAU = PI * 2, RAD = PI / 180, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
  const rnd = s => () => (s = s * 16807 % 2147483647) / 2147483647;
  const IV = 0, GOLD = 1, INK = 2, ROSE = 3, LEAF = 4, WHITE = 5, WORD = 6;

  const bez = (a, b, c, d, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, s = 1 - t; return [0, 1].map(j => s * s * s * a[j] + 3 * s * s * t * b[j] + 3 * s * t * t * c[j] + t * t * t * d[j]); });
  const arc = (x, y, r, a, b, n = 24, ry = r) => Array.from({ length: n + 1 }, (_, i) => { const t = lerp(a, b, i / n) * RAD; return [x + r * Math.cos(t), y + ry * Math.sin(t)]; });
  const len = P => { let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return L; };
  // points at equal steps along a line, with the direction there and how far along it is (0..1)
  function walk(P, step) {
    const L = len(P), n = Math.max(1, Math.round(L / step)), g = L / n, o = []; let at = g / 2, run = 0;
    for (let i = 1; i < P.length && o.length < n; i++) { const dx = P[i][0] - P[i - 1][0], dy = P[i][1] - P[i - 1][1], d = Math.hypot(dx, dy); if (d < 1e-9) continue; while (at <= run + d + 1e-9 && o.length < n) { const t = (at - run) / d; o.push([P[i - 1][0] + dx * t, P[i - 1][1] + dy * t, Math.atan2(dy, dx), at / L]); at += g; } run += d; }
    return o;
  }
  // a line whose bend goes from k0 to k1 (turns in radians over its length): a scroll
  const coil = (x, y, a, L, k0, k1, n = 64) => { const P = [[x, y]]; for (let i = 0; i < n; i++) { const u = (i + .5) / n; a += lerp(k0, k1, u * u) / n; x += Math.cos(a) * L / n; y += Math.sin(a) * L / n; P.push([x, y]); } return P; };

  function pen(seed = 7) {
    const A = [], r = rnd(seed); let M = [1, 0, 0, 1, 0, 0], k = 1, fine = 1;
    const st = (ax, ay, bx, by, w, h, c) => { const q = (x, y) => [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]], a = q(ax, ay), b = q(bx, by), f = c - Math.floor(c); A.push(a[0], a[1], b[0], b[1], w * k, h * k, Math.floor(c) + clamp((f || .5) + (r() - .5) * .16, .02, .98), r()); };
    const P = {
      A, r, get n() { return A.length / 8; }, st,
      // draw f moved, turned (degrees), sized, or mirrored
      at(x, y, s, rot, f, mir) { const O = M, K = k, c = Math.cos((rot || 0) * RAD) * s, n = Math.sin((rot || 0) * RAD) * s, m = mir ? -1 : 1, T = [c * m, n * m, -n, c, x, y]; M = [O[0] * T[0] + O[2] * T[1], O[1] * T[0] + O[3] * T[1], O[0] * T[2] + O[2] * T[3], O[1] * T[2] + O[3] * T[3], O[0] * x + O[2] * y + O[4], O[1] * x + O[3] * y + O[5]]; k = K * s; f(P); M = O; k = K; },
      both(f) { f(P); P.at(0, 0, 1, 0, f, true); },
      fine(v) { fine = v; },
      // satin stitch over a line: w is half the width, or a function of how far along
      cord(Q, w, c = IV, o = {}) { const p = (o.p || .0040) * fine / Math.sqrt(k), s = o.s || 62, sn = Math.sin(s * RAD), W = typeof w === 'function' ? w : () => w; walk(Q, p).forEach(([x, y, a, u]) => { const h = W(u), d = a + s * RAD, e = h / sn; if (h < 1e-4) return; st(x - Math.cos(d) * e, y - Math.sin(d) * e, x + Math.cos(d) * e, y + Math.sin(d) * e, p * sn * .66, h * (o.h || .95), c); }); },
      // a twisted rope: short threads lying along the line and over each other
      rope(Q, w, c = IV) { const s = 33 * RAD; walk(Q, w * 1.45).forEach(([x, y, a]) => { const d = a + s, e = w * 1.55; st(x - Math.cos(d) * e, y - Math.sin(d) * e, x + Math.cos(d) * e, y + Math.sin(d) * e, w * .56, w * .8, c); }); },
      // back stitch: a thin line
      back(Q, w = .0016, c = IV, l = .013) { walk(Q, l).forEach(([x, y, a]) => { const e = l * .43; st(x - Math.cos(a) * e, y - Math.sin(a) * e, x + Math.cos(a) * e, y + Math.sin(a) * e, w, w * 1.3, c); }); },
      // French knots
      knot(x, y, q, c = IV) { const a = r() * 6; st(x - Math.cos(a) * q * .25, y - Math.sin(a) * q * .25, x + Math.cos(a) * q * .25, y + Math.sin(a) * q * .25, q * .92, q * .8, c); },
      dots(Q, q, gap, c = IV) { walk(Q, gap).forEach(([x, y]) => P.knot(x, y, q, c)); },
      // a leaf in fishbone stitch, the two halves a little different in light
      leaf(x, y, a, l, b, c = IV, bend = 0) { const p = .0042 * fine / Math.sqrt(k), n = Math.max(4, Math.round(l / p)), c0 = Math.floor(c), f = (c - c0) || .5; for (let i = 0; i < n; i++) { const u = (i + .3) / n, t = a + bend * u, mx = x + l * u * Math.cos(a + bend * u * .5), my = y + l * u * Math.sin(a + bend * u * .5), h = b * Math.pow(Math.sin(PI * Math.pow(Math.min(1, u + .04), .82)), .8); [-1, 1].forEach(s => { const d = t + s * 48 * RAD, e = h * 1.3; st(mx, my, mx + Math.cos(d) * e, my + Math.sin(d) * e, p * .52, b * .5, c0 + clamp(f + s * .1, .03, .97)); }); } },
      // a closed shape filled with slanting threads
      fill(Q, c = IV, o = {}) { const a = (o.a == null ? 24 : o.a) * RAD, p = (o.p || .004) * fine / Math.sqrt(k), ca = Math.cos(a), sa = Math.sin(a), R = Q.map(([x, y]) => [x * ca + y * sa, -x * sa + y * ca]), y0 = Math.min(...R.map(q => q[1])), y1 = Math.max(...R.map(q => q[1])); for (let y = y0 + p / 2; y < y1; y += p) { const X = []; for (let i = 0; i < R.length; i++) { const A1 = R[i], B = R[(i + 1) % R.length]; if ((A1[1] > y) !== (B[1] > y)) X.push(A1[0] + (y - A1[1]) / (B[1] - A1[1]) * (B[0] - A1[0])); } X.sort((m, n) => m - n); for (let i = 0; i + 1 < X.length; i += 2) { const L = X[i + 1] - X[i], n = Math.max(1, Math.round(L / (o.l || 9))); if (L < p * .6) continue; for (let j = 0; j < n; j++) { const u = X[i] + L * j / n, v = X[i] + L * (j + 1) / n, sh = o.l ? (Math.round(y / p) % 3) * .2 * L / n : 0, g = x => [x * ca - y * sa, x * sa + y * ca], m = g(Math.max(X[i], u - sh)), q = g(j === n - 1 ? v : v - sh); st(m[0], m[1], q[0], q[1], p * .64, o.h || Math.min(.014, L * .28), c); } } } },
      // a scroll with a rounded end and a small leaf at its root
      scroll(x, y, a, L, k0, k1, w, c = IV, leafy = 1) { const Q = coil(x, y, a * RAD, L, k0, k1), e = Q[64]; P.cord(Q, u => w * 1.22 * (.3 + .7 * Math.pow(Math.sin(PI * Math.min(1, u * .86 + .07)), .6)), c); P.knot(e[0], e[1], w * 1.45, c); if (leafy) { const s = Math.sign(k1 || 1), i = 22, d = Math.atan2(Q[i + 1][1] - Q[i][1], Q[i + 1][0] - Q[i][0]); P.leaf(Q[i][0], Q[i][1], d - s * .75, L * .3 * leafy, L * .062, c, s * .7); P.leaf(Q[i + 9][0], Q[i + 9][1], d + s * .5, L * .24 * leafy, L * .055, c, s * .5); P.leaf(Q[8][0], Q[8][1], a * RAD - s * .62, L * .3 * leafy, L * .06, c - .06, s * .8); P.leaf(Q[40][0], Q[40][1], Math.atan2(Q[41][1] - Q[40][1], Q[41][0] - Q[40][0]) - s * .8, L * .2 * leafy, L * .05, c, s * .6); } return Q; },
      // a fan of leaves, like the acanthus of old mouldings
      palm(x, y, a, l, n = 5, c = IV, sp = 112) { for (let i = 0; i < n; i++) { const u = n < 2 ? 0 : i / (n - 1) - .5, q = l * (1 - Math.abs(u) * .72); P.leaf(x, y, (a + u * sp) * RAD, q, q * .17, c, -u * 1.1); } P.knot(x, y, l * .1, GOLD); },
      rose(x, y, q, c = ROSE) { const c0 = Math.floor(c), f = (c - c0) || .5, a0 = r() * 6; for (let j = 0; j < 3; j++) { const R = q * [.82, .56, .3][j], n = [6, 5, 3][j], b = q * [.2, .17, .15][j]; for (let i = 0; i < n; i++) { const a = a0 + j * .6 + i / n * TAU; P.cord(Array.from({ length: 13 }, (_, t) => { const u = t / 12 - .5, e = R * (1 + .13 * Math.cos(u * PI) - .16 * u); return [x + e * Math.cos(a + u * TAU / n * 1.22), y + e * Math.sin(a + u * TAU / n * 1.22)]; }), u => b * Math.pow(Math.sin(PI * clamp(u, .04, .96)), .55), c0 + clamp(f + (1 - j) * .16, .05, .95), { s: 78, p: .0036 }); } } P.knot(x, y, q * .13, GOLD); },
      daisy(x, y, q, n = 6, c = WHITE) { const a = r() * 6; for (let i = 0; i < n; i++) P.leaf(x, y, a + i / n * TAU, q, q * .24, c); P.knot(x, y, q * .24, GOLD); },
      // a stem with pairs of leaves
      sprig(Q, w, l, b, gap, c = LEAF) { P.rope(Q, w, c); walk(Q, gap).forEach(([x, y, a, u], i) => { const q = l * (1.05 - .5 * u); [-1, 1].forEach(s => P.leaf(x, y, a + s * .78, q, q * b, c + .5 + (i % 2 ? .06 : -.06), -s * .35)); }); const e = Q[Q.length - 1], d = Q[Q.length - 2]; P.leaf(e[0], e[1], Math.atan2(e[1] - d[1], e[0] - d[0]), l * .7, l * .7 * b, c); },
      heart(x, y, q, c = WHITE) { const H = Array.from({ length: 60 }, (_, i) => { const t = i / 60 * TAU; return [x + q * .0625 * 16 * Math.pow(Math.sin(t), 3), y + q * .0625 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) + q * .12]; }); P.fill(H, c, { a: 28, p: q * .118, h: q * .42 }); }
    };
    return P;
  }

  // ---------- letters ----------
  // distance of every point of a letter from its edge (exact, two passes)
  function edt(M, W, H) {
    const INF = 1e9, n = Math.max(W, H), f = new Float32Array(n), v = new Int32Array(n), z = new Float32Array(n + 1), D = new Float32Array(W * H); for (let i = 0; i < D.length; i++) D[i] = M[i] > 127 ? INF : 0;
    const line = (o, st, m) => { for (let i = 0; i < m; i++) f[i] = D[o + i * st]; let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF; for (let q = 1; q < m; q++) { let s; do { const p = v[k]; s = (f[q] + q * q - f[p] - p * p) / (2 * q - 2 * p); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = INF; } k = 0; for (let q = 0; q < m; q++) { while (z[k + 1] < q) k++; D[o + q * st] = (q - v[k]) * (q - v[k]) + f[v[k]]; } };
    for (let x = 0; x < W; x++) line(x, W, H); for (let y = 0; y < H; y++) line(y * W, 1, W); for (let i = 0; i < D.length; i++) D[i] = Math.sqrt(Math.min(D[i], 1e6)); return D;
  }
  // text(P, words, { f: font, b: weight, s: size, x, y, max, c: colour, a: slant of the thread, p: thread spacing, sp: letter spacing }) → its width
  function text(P, str, o) {
    str = String(str || '').trim(); if (!str) return 0; const ar = /^[^A-Za-z؀-ۿ]*[؀-ۿ]/.test(str), F = o.F || (o.s > .12 ? 300 : 120), cv = document.createElement('canvas'), g = cv.getContext('2d', { willReadFrequently: true }), set = () => { g.font = `${o.b || 400} ${F}px "${o.f}", "Amiri", serif`; g.direction = ar ? 'rtl' : 'ltr'; g.textAlign = 'left'; if ('letterSpacing' in g && !ar) g.letterSpacing = (o.sp || 0) * F + 'px'; };
    set(); const m = g.measureText(str), l = Math.ceil(m.actualBoundingBoxLeft), W = Math.max(8, Math.ceil(l + m.actualBoundingBoxRight) + 12), up = Math.ceil(m.actualBoundingBoxAscent) + 6, H = up + Math.ceil(m.actualBoundingBoxDescent) + 6; if (W * H > 4e6) return 0; cv.width = W; cv.height = H; set(); g.fillText(str, l + 6, up);
    const px = g.getImageData(0, 0, W, H).data, M = new Uint8Array(W * H); for (let i = 0; i < M.length; i++) M[i] = px[i * 4 + 3]; for (let x = 0; x < W; x++) M[x] = M[(H - 1) * W + x] = 0; for (let y = 0; y < H; y++) M[y * W] = M[y * W + W - 1] = 0;
    const D = edt(M, W, H), k = Math.min(o.s / F, o.max ? o.max / (W - 12) : 9), slant = (o.a || 58) * RAD, sn = Math.sin(slant), pt = Math.max(2, (o.p || .0036) / k), X = [], R = new Uint8Array(W * H), NB = [1, W + 1, W, W - 1, -1, -W - 1, -W, 1 - W];
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x, d = D[i]; if (d < 1.1) continue; if (2 * d - D[i - 1] - D[i + 1] > .85 || 2 * d - D[i - W] - D[i + W] > .85 || 2 * d - D[i - W - 1] - D[i + W + 1] > 1.2 || 2 * d - D[i - W + 1] - D[i + W - 1] > 1.2) { R[i] = 1; X.push(i); } }
    const cy = o.y + (o.mid === false ? 0 : (H / 2 - up) * -k * 0), x0 = o.x - W * k / 2, y0 = o.base ? o.y + up * k : o.y + H * k / 2, cell = pt, grid = new Map(), key = (x, y) => Math.floor(x / cell) * 8192 + Math.floor(y / cell), near = (x, y) => { const a = Math.floor(x / cell), b = Math.floor(y / cell); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const L = grid.get((a + i) * 8192 + b + j); if (L) for (const q of L) if ((q[0] - x) ** 2 + (q[1] - y) ** 2 < pt * pt * .92) return true; } return false; };
    const tang = (x, y, d) => { const q = Math.max(4, Math.min(22, Math.round(d * 1.25))); let a = 0, b = 0, c = 0, n = 0, mx = 0, my = 0; const L = []; for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) { const u = x + i, v = y + j; if (u < 0 || v < 0 || u >= W || v >= H || !R[v * W + u] || i * i + j * j > q * q) continue; L.push(i, j); mx += i; my += j; n++; } mx /= n; my /= n; for (let i = 0; i < L.length; i += 2) { const u = L[i] - mx, v = L[i + 1] - my; a += u * u; b += u * v; c += v * v; } return n < 3 ? (o.a0 || 0) : .5 * Math.atan2(2 * b, a - c); };
    const sew = (x, y) => { const d0 = Math.max(1, D[Math.round(y) * W + Math.round(x)]), t = tang(Math.round(x), Math.round(y), d0), dx = Math.cos(t - slant), dy = Math.sin(t - slant), lim = d0 * 1.25 / sn + 1.5, go = s => { let e = 0; while (e < lim) { const u = Math.round(x + dx * s * (e + .5)), v = Math.round(y + dy * s * (e + .5)); if (u < 0 || v < 0 || u >= W || v >= H || M[v * W + u] < 110) break; e += .5; } return e; }, in1 = pt * sn * .34, a = Math.max(.5, go(-1) - in1), b = Math.max(.5, go(1) - in1), q = key(x, y); grid.has(q) ? grid.get(q).push([x, y]) : grid.set(q, [[x, y]]); const w = pt * sn * .74 * k, f = [x0 + (x - dx * a) * k, y0 - (y - dy * a) * k, x0 + (x + dx * b) * k, y0 - (y + dy * b) * k]; P.st(...f, Math.min(w, (a + b) * k * .5 + w * .3), Math.min(.012, d0 * k * 1.0) * (o.h || 1), o.c == null ? INK : o.c); return t; };
    // follow the strokes, letter by letter in reading order
    X.sort((a, b) => ar ? (b % W) - (a % W) : (a % W) - (b % W)); const seen = new Uint8Array(W * H); for (const s of X) { if (seen[s]) continue; const Q = [s]; seen[s] = 1; while (Q.length) { const i = Q.pop(), x = i % W, y = i / W | 0; if (!near(x, y)) sew(x, y); let n = 0, sx = 0, sy = 0; for (const b of NB) { const j = i + b; if (!R[j]) continue; n++; sx += (j % W) - x; sy += (j / W | 0) - y; if (!seen[j]) { seen[j] = 1; Q.push(j); } }
      // the middle line stops short of the end of a stroke: carry on to the edge
      if (n <= 2 && (sx || sy)) { const d = Math.hypot(sx, sy), ux = -sx / d, uy = -sy / d; if (d / n > .8) for (let e = pt; e < D[i] * 1.1 + pt; e += pt) { const u = x + ux * e, v = y + uy * e, j = Math.round(v) * W + Math.round(u); if (M[j] < 127 || R[j] || D[j] < .8) break; if (!near(u, v)) { const t = tang(x, y, D[i]), dx = Math.cos(t - slant), dy = Math.sin(t - slant), lim = D[j] / sn + 1; let a = 0, b = 0; const ok = (q, w) => M[Math.round(v + dy * q * w) * W + Math.round(u + dx * q * w)] > 110; while (a < lim && ok(-1, a + .5)) a += .5; while (b < lim && ok(1, b + .5)) b += .5; P.st(x0 + (u - dx * a) * k, y0 - (v - dy * a) * k, x0 + (u + dx * b) * k, y0 - (v + dy * b) * k, pt * sn * .62 * k, Math.min(.012, D[i] * k) * (o.h || 1), o.c == null ? INK : o.c); } } } } }
    return (W - 12) * k;
  }
  // how wide words are at a size, to break lines
  const mg = document.createElement('canvas').getContext('2d');
  const wide = (s, f, b, z) => { mg.font = `${b || 400} 100px "${f}", "Amiri", serif`; return mg.measureText(s).width / 100 * z; };
  function lines(str, f, b, z, max) { const W = String(str || '').trim().split(/\s+/).filter(Boolean), tot = wide(W.join(' '), f, b, z), n = Math.max(1, Math.ceil(tot / max)), o = []; let L = ''; W.forEach(w => { const t = L ? L + ' ' + w : w; if (L && (wide(t, f, b, z) > max || (o.length < n - 1 && wide(t, f, b, z) > tot / n * 1.12))) { o.push(L); L = w; } else L = t; }); if (L) o.push(L); return o; }

  // ---------- the frame ----------
  // half of its line from the middle of the foot to the middle of the top, d further in
  const X0 = .452;
  function rail(h, d) {
    const b = -h + .034, r = .082, q = .07, T = h - .30, P = [[0, b + d]], R = r + d, x1 = X0 - Math.sqrt(R * R - d * d), a0 = 180 - Math.asin(d / R) / RAD; P.push([x1, b + d]); P.push(...arc(X0, b, R, a0, 90 + Math.asin(d / R) / RAD));
    const S = q + d, y1 = T + q - Math.sqrt(S * S - d * d); P.push([X0 - d, y1], ...arc(X0, T + q, S, -90 - Math.asin(d / S) / RAD, -180).slice(1));
    const V = [...bez([X0 - q, T + q], [X0 - q, T + .165], [.345, h - .112], [.25, h - .108], 30), ...bez([.25, h - .108], [.165, h - .104], [.135, h - .052], [0, h - .05], 30).slice(1)]; V.forEach((p, i) => { if (!i) return; const a = V[Math.max(0, i - 1)], c = V[Math.min(V.length - 1, i + 1)], tx = c[0] - a[0], ty = c[1] - a[1], l = Math.hypot(tx, ty); P.push([i === V.length - 1 ? 0 : p[0] - ty / l * d, p[1] + tx / l * d]); }); return P;
  }
  function frame(P, H) {
    const h = H / 2; P.both(() => {
      P.cord(rail(h, 0), .0088, IV + .56, { p: .0037 }); P.back(rail(h, .0135), .0015, GOLD + .5, .011); P.cord(rail(h, .0205), .0052, IV + .52, { p: .0034 }); P.dots(rail(h, .0335), .0031, .0098, IV + .6);
      // the crown of the frame
      P.scroll(.016, h - .046, 62, .155, -2.2, -7.4, .0062, IV + .6, .9); P.scroll(.036, h - .05, -6, .2, 1.6, 6.8, .0064, IV + .58, .8); P.leaf(.012, h - .03, 74 * RAD, .062, .011, IV + .6, -.9);
      P.scroll(.235, h - .102, 158, .15, -1.4, -7.2, .0056, IV + .58, .9); P.scroll(.225, h - .098, 20, .165, .6, 7.4, .0062, IV + .6, 1); P.palm(.222, h - .088, 84, .052, 5, IV + .6);
      P.scroll(.36, h - .172, 112, .15, -1.2, -7, .006, IV + .58, .9); P.palm(.372, h - .152, 52, .06, 5, IV + .6); P.scroll(.392, h - .205, 10, .13, -1.4, -7.5, .0056, IV + .58, .9);
      // the shoulder, and the leaves that run down the side
      P.scroll(X0 + .004, h - .30, 62, .17, -1.2, -7.4, .006, IV + .58, 1); P.palm(X0 + .012, h - .285, 8, .046, 5, IV + .6);
      const side = (y, s) => { P.scroll(X0 + .006, y, -90 * s, .16, 1.4 * s, 7.4 * s, .0054, IV + .56, .9); P.leaf(X0 + .008, y - .075 * s, (-90 + 22) * s * RAD, .07, .0115, IV + .6, -.5 * s); P.leaf(X0 + .006, y - .10 * s, (-90 - 14) * s * RAD, .05, .009, IV + .55, .6 * s); P.leaf(X0 + .008, y - .118 * s, (-90 + 10) * s * RAD, .08, .012, IV + .6, -.35 * s); P.knot(X0 + .012, y - .02 * s, .0062, GOLD + .6); };
      side(h - .36, 1); side(-h + .30, -1);
      // the feet
      P.scroll(X0 + .002, -h + .118, -70, .16, 1.4, 7.4, .0058, IV + .58, .9); P.scroll(X0 - .09, -h + .032, 22, .15, -1.2, -7, .0056, IV + .56, .9); P.palm(X0 - .022, -h + .06, -42, .058, 5, IV + .6); P.palm(X0 + .012, -h + .165, 16, .044, 5, IV + .58);
      P.scroll(.018, -h + .032, 34, .115, -2, -7.2, .005, IV + .58, .9); P.leaf(.012, -h + .04, 64 * RAD, .05, .009, IV + .6, -.8);
    });
    P.palm(0, h - .035, 90, .082, 7, IV + .62, 150); P.knot(0, h - .05, .0115, IV + .7); P.palm(0, -h + .036, 90, .05, 5, IV + .6, 130); P.knot(0, -h + .034, .009, IV + .7);
  }
  // the small wreath that holds the two first letters
  function crest(P, y, q, ini, f) {
    P.at(0, y, q, 0, () => { P.both(() => {
      const ring = arc(0, 0, .098, -90, 90, 60, .112); P.rope(ring, .0024, GOLD + .45);
      [[-62, 1], [-18, 1], [26, 1], [62, 1]].forEach(([a, s], i) => { const x = .098 * Math.cos(a * RAD), z = .112 * Math.sin(a * RAD); P.scroll(x, z, a + 78, .11, i % 2 ? -1 : 1.2, i % 2 ? -7.4 : 7, .0046, IV + .6, 1.1); P.leaf(x, z, (a + 22) * RAD, .04, .0082, IV + .6, .7); P.leaf(x, z, (a + 130) * RAD, .032, .007, IV + .52, -.6); P.knot(x + .006 * Math.cos(a * RAD), z + .006 * Math.sin(a * RAD), .0048, GOLD + .6); });
    }); P.palm(0, .116, 90, .052, 5, IV + .6, 130); P.palm(0, -.116, -90, .05, 5, IV + .6, 130); P.knot(0, .112, .0075, WHITE + .6); P.knot(0, -.112, .0075, WHITE + .6); });
    const L = (ini || []).filter(Boolean); if (L.length > 1) { P.back([[0, y - .042 * q], [0, y + .042 * q]], .0011, GOLD + .4, .012); [[L[0], 1], [L[1], -1]].forEach(([c, s]) => text(P, c, { f, s: .10 * q, x: s * (/[؀-ۿ]/.test(c) ? 1 : -1) * .038 * q, y, max: .062 * q, c: INK, a: 55, p: .0026 })); } else if (L[0]) text(P, L[0], { f, s: .1 * q, x: 0, y, max: .11 * q, c: INK, a: 55, p: .0028 });
  }
  function divider(P, y) { P.both(() => { P.back([[.018, y], [.098, y]], .0016, GOLD + .5, .0115); P.knot(.1, y, .0032, GOLD + .6); P.leaf(.004, y, 0, .026, .0058, GOLD + .6); P.leaf(.002, y, 42 * RAD, .018, .0046, GOLD + .56); P.leaf(.002, y, -42 * RAD, .018, .0046, GOLD + .52); }); P.leaf(0, y, 90 * RAD, .015, .004, GOLD + .6); P.leaf(0, y, -90 * RAD, .015, .004, GOLD + .5); P.knot(0, y, .0048, WHITE + .6); }

  // a garden pavilion: a dome on slender columns with climbing roses, on three steps. About 1 wide and .92 high
  function pavilion(P, x, y, s) {
    P.at(x, y, s, 0, () => {
      const L = (...q) => q, w = .0095, dome = t => [.36 * Math.sin(t * PI / 2) * (1 + .06 * Math.sin(t * PI)), .56 + .25 * Math.pow(Math.cos(t * PI / 2), .78)];
      for (let i = 0; i < 3; i++) { const a = .40 + i * .055, z = -.0 - i * .038; P.back([[-a, z], [a, z]], .0048, IV + .5, .05); P.back([[-a, z - .012], [a, z - .012]], .0035, GOLD + .35, .04); P.back([[-a, z], [-a - .0, z - .038]], .004, GOLD + .4, .03); P.back([[a, z], [a, z - .038]], .004, GOLD + .4, .03); }
      P.back([[-.6, -.116], [.6, -.116]], .0042, GOLD + .4, .045); [-.63, .63].forEach(q => { for (let j = 0; j < 7; j++) P.leaf(q + (j - 3) * .012, -.112, (90 - (j - 3) * 21) * RAD, .10 - .012 * Math.abs(j - 3), .0125, LEAF + .5, (3 - j) * .16); P.rose(q, -.088, .026, ROSE + .6); });
      P.both(() => {
        // ribs of the dome, sewn in slanting satin between them
        [0, .34, .66].forEach((t, i) => { const a = t, b = [.34, .66, 1][i], A = [], B = []; for (let j = 0; j <= 14; j++) { const v = j / 14 * .96; const e = Math.sin(v * PI / 2), z = .56 + .25 * Math.pow(Math.cos(v * PI / 2), .78); A.push([.385 * a * e, z]); B.push([.385 * b * e, z]); } P.fill([...A, ...B.reverse()], IV + [.6, .5, .4][i], { a: 64 + i * 10, p: .0062, h: .0045, l: .085 }); P.back(B, .0038, GOLD + .4, .03); });
        P.cord([[0, .552], [.405, .552]], .0125, IV + .56); P.back([[0, .533], [.4, .533]], .0035, GOLD + .4, .03); for (let i = 0; i < 9; i++) P.knot(.022 + i * .045, .572, .007, WHITE + .6);
        // columns and arches
        [.365, .13].forEach((c, i) => { P.cord([[c, .035], [c, .40]], .0135, IV + .58, { s: 80 }); P.back([[c + .0165, .04], [c + .0165, .4]], .0026, GOLD + .35, .03); P.cord([[c - .03, .016], [c + .03, .016]], .012, IV + .5); P.cord([[c - .024, .412], [c + .024, .412]], .0095, IV + .6); P.knot(c - .022, .428, .009, GOLD + .55); P.knot(c + .022, .428, .009, GOLD + .55); });
        P.rope(arc(.2475, .43, .098, 0, 180, 30, .09), .0052, IV + .56); P.back(arc(.2475, .43, .082, 0, 180, 30, .074), .0028, GOLD + .4, .022); P.rope(arc(0, .43, .112, 0, 90, 20, .098), .0052, IV + .56); P.back(arc(0, .43, .095, 0, 90, 20, .08), .0028, GOLD + .4, .022);
        // the low lattice between the columns
        P.back([[.15, .155], [.345, .155]], .0046, IV + .5, .04); P.back([[.15, .05], [.345, .05]], .004, IV + .5, .04); for (let i = 0; i < 5; i++) { const q = .152 + i * .038; P.back([[q, .052], [q + .038, .152]], .0024, GOLD + .5, .026); P.back([[q + .038, .052], [q, .152]], .0024, GOLD + .42, .026); }
        // roses climbing the outer column
        P.back(bez([.40, .02], [.44, .16], [.33, .26], [.385, .45]), .0032, LEAF + .4, .024); for (let i = 0; i < 12; i++) { const z = .05 + i * .036, q = .385 + .03 * Math.sin(i * 1.7); P.leaf(q, z, (i % 2 ? 25 : 150) * RAD, .042, .011, LEAF + .5); } [[.405, .12, .024], [.368, .225, .026], [.40, .33, .022], [.372, .432, .028], [.41, .50, .02]].forEach(([a, b, c]) => P.rose(a, b, c, ROSE + .55));
        P.sprig(bez([.02, .475], [.1, .42], [.2, .52], [.34, .47]), .0026, .036, .25, .045, LEAF);
      });
      P.back([[0, .81], [0, .865]], .006, GOLD + .55, .03); P.knot(0, .872, .017, GOLD + .65); P.leaf(0, .885, 90 * RAD, .05, .009, GOLD + .6); P.rose(0, .5, .03, ROSE + .6);
    });
  }

  // ---------- the pieces sewn on the way ----------
  const MOTIF = [
    // two rings that hold each other, on a spray of roses
    P => { const ring = (x, y, q, a) => P.at(x, y, 1, a, () => { const c = arc(0, 0, q, 0, 360, 90); P.cord(c, .0145, GOLD + .62, { s: 68, p: .0038 }); P.rope(arc(0, 0, q - .0185, 0, 360, 80), .0026, GOLD + .35); P.rope(arc(0, 0, q + .0185, 0, 360, 90), .0026, GOLD + .35); });
      P.both(() => { P.sprig(bez([.04, -.17], [.16, -.2], [.28, -.16], [.36, -.02], 30), .0034, .066, .25, .042); P.sprig(bez([.06, -.18], [.16, -.26], [.26, -.27], [.34, -.22], 30), .003, .05, .26, .038); P.daisy(.245, -.115, .034); P.daisy(.315, -.205, .026); P.rose(.095, -.185, .046, ROSE + .5); for (let i = 0; i < 5; i++) P.knot(.17 + i * .03, -.2 + .03 * Math.sin(i * 2), .0062, WHITE + .6); });
      P.rose(0, -.195, .066, ROSE + .62); ring(-.078, .03, .125, 0); ring(.078, .05, .125, 0); P.cord(arc(-.078, .03, .125, -4, 34, 14), .0145, GOLD + .62, { s: 68, p: .0038 });
      P.at(.078, .05 + .15, 1, 0, () => { P.fill([[-.034, .022], [-.018, .04], [.018, .04], [.034, .022], [0, -.02]], WHITE + .75, { a: 60, h: .012 }); P.back([[-.034, .022], [.034, .022], [0, -.02], [-.034, .022], [-.018, .04], [.018, .04], [.034, .022]], .0018, GOLD + .5, .012); for (let i = 0; i < 5; i++) P.back([[(i - 2) * .026, .062], [(i - 2) * .034, .086]], .0018, GOLD + .6, .022); }); },
    // two doves with a ribbon and a heart between them
    P => { const dove = () => { const body = [...bez([.048, .118], [.052, .162], [.118, .166], [.126, .112], 14), ...bez([.126, .112], [.134, .06], [.20, .02], [.30, -.055], 18), ...bez([.30, -.055], [.22, -.125], [.09, -.125], [.066, -.03], 18), ...bez([.066, -.03], [.056, .02], [.085, .06], [.072, .085], 10), ...bez([.072, .085], [.06, .092], [.05, .10], [.048, .118], 6)];
        P.fill(body, WHITE + .58, { a: -28, p: .0042, h: .012, l: .05 }); for (let i = 0; i < 5; i++) P.leaf(.275, -.05, (-38 + i * 13) * RAD, .105, .013, WHITE + .5, .1);
        // the far wing, then the near one: long feathers swept up and back, short ones over their roots
        for (let i = 0; i < 6; i++) P.leaf(.172 - i * .003, .012, (100 - i * 9) * RAD, .205 - i * .006, .0175, IV + .48, -.22);
        for (let i = 0; i < 9; i++) P.leaf(.165 + i * .007, -.004 - i * .003, (80 - i * 9.5) * RAD, .25 - i * .012, .0205, WHITE + .62 - (i % 2) * .07, -.3); for (let i = 0; i < 7; i++) P.leaf(.156 + i * .009, -.010 - i * .003, (74 - i * 11) * RAD, .14 - i * .007, .0175, WHITE + .70 - (i % 2) * .08, -.28); for (let i = 0; i < 5; i++) P.leaf(.152 + i * .010, -.018 - i * .002, (68 - i * 13) * RAD, .07, .0135, IV + .66, -.25);
        P.back([...body, body[0]], .0017, GOLD + .4, .013); P.leaf(.052, .122, 194 * RAD, .028, .0066, GOLD + .55); P.knot(.080, .128, .0048, WORD + .3); };
      P.both(() => { dove(); P.rope(bez([.026, .114], [.02, -.01], [.09, -.12], [.02, -.155], 30), .0034, GOLD + .55); P.sprig(bez([.02, -.2], [.12, -.25], [.24, -.23], [.36, -.15], 30), .0032, .056, .25, .04); P.rose(.075, -.215, .036, ROSE + .55); P.daisy(.175, -.215, .027); P.cord(bez([.012, -.16], [.05, -.1], [.1, -.13], [.085, -.17], 24), u => .0035 + .006 * Math.sin(u * PI), GOLD + .5); P.cord(bez([.085, -.17], [.07, -.19], [.03, -.18], [.012, -.16], 16), u => .0035 + .004 * Math.sin(u * PI), GOLD + .4); }); P.heart(0, .205, .042, ROSE + .6); P.heart(0, -.165, .02, GOLD + .6); },
    // a full bouquet tied with a bow
    P => { const r = P.r, hub = [0, -.2]; for (let i = 0; i < 9; i++) { const a = (90 + (i - 4) * 17) * RAD, l = .40 - .02 * Math.abs(i - 4); P.sprig(bez(hub, [hub[0] + .12 * Math.cos(a), hub[1] + .14 * Math.sin(a)], [hub[0] + .26 * Math.cos(a), hub[1] + .26 * Math.sin(a)], [hub[0] + l * Math.cos(a), hub[1] + l * Math.sin(a)], 20), .0028, .058, .25, .036); }
      for (let i = 0; i < 7; i++) P.rope([hub, [(i - 3) * .026, -.31 - .012 * (i % 2)]], .0038, LEAF + .4);
      for (let i = 0; i < 16; i++) { const a = (25 + i * 8.6) * RAD, l = .33 + .045 * (i % 2); P.knot(l * Math.cos(a) * .9, -.2 + l * Math.sin(a), .0078, WHITE + .6); }
      [[-.17, .02, .05], [.17, .03, .05], [-.085, .105, .05], [.085, .11, .052], [0, .16, .042], [-.12, -.07, .042], [.12, -.065, .042], [0, .02, .074], [0, -.095, .046]].forEach(([x, y, q], i) => P.rose(x, y, q, (i % 3 === 1 ? WHITE : ROSE) + (.42 + .06 * (i % 4)))); [[-.23, -.04], [.235, -.03], [-.055, .06 + .13], [.06, .2]].forEach(([x, y]) => P.daisy(x, y, .032));
      P.both(() => { P.cord(bez([.006, -.205], [.05, -.13], [.13, -.16], [.1, -.215], 24), u => .004 + .0075 * Math.sin(u * PI), GOLD + .58); P.cord(bez([.1, -.215], [.07, -.245], [.03, -.23], [.006, -.205], 16), u => .004 + .004 * Math.sin(u * PI), GOLD + .42); P.cord(bez([.004, -.21], [.03, -.26], [.06, -.26], [.07, -.325], 24), u => .004 + .006 * u, GOLD + .52); }); P.knot(0, -.207, .0125, GOLD + .66); }
  ];
  // the vines that run along both edges of the cloth from y0 to y1
  function vine(P, y0, y1) { P.both(() => { const n = Math.round((y1 - y0) / .0125), Q = Array.from({ length: n + 1 }, (_, i) => { const y = lerp(y0, y1, i / n); return [.452 + .022 * Math.sin(y * 13), y]; }); P.rope(Q, .0028, GOLD + .45); walk(Q, .04).forEach(([x, y, a], i) => { const s = i % 2 ? 1 : -1; P.leaf(x, y, a + s * .85, .052, .0115, IV + .58, -s * .5); P.leaf(x, y, a - s * 1.0, .03, .008, IV + .5, s * .4); if (i % 4 === 1) P.knot(x - s * .022, y + .012, .0052, WHITE + .6); if (i % 8 === 4) P.daisy(x + s * .004, y + .02, .023, 6, IV + .64); }); P.back([[.497, y0], [.497, y1]], .0016, GOLD + .45, .013); }); }

  /* the first card. c: { to, hl, names: [a, b], date, at, ini, f, blank }, H: its height (it is 1 wide).
     → { A: numbers, n, sew: [[from, to], ...] } — the date and the heart come last, so that the machine can sew them */
  // on a wide screen: a tall spray of roses on each side of the card
  const sides = (P, H) => P.both(() => P.at(.985, -.02, 1, 0, () => { const Q = bez([.02, -.56], [-.12, -.2], [.14, .12], [-.02, .5], 60); P.rope(Q, .0042, LEAF + .4); walk(Q, .062).forEach(([x, y, a, u], i) => { const s = i % 2 ? 1 : -1, l = .15 * (1 - .45 * u); const e = [x + Math.cos(a + s * .9) * l, y + Math.sin(a + s * .9) * l]; P.sprig(bez([x, y], [x + Math.cos(a + s * .4) * l * .4, y + Math.sin(a + s * .4) * l * .4], [x + Math.cos(a + s * .7) * l * .7, y + Math.sin(a + s * .7) * l * .7], e, 14), .0024, .046, .25, .034); if (i % 3 === 0) P.daisy(e[0], e[1], .028); else if (i % 3 === 1) P.knot(e[0], e[1], .009, WHITE + .6); }); [[.005, -.36, .075, 0], [-.045, -.22, .055, 1], [.05, -.17, .05, 0], [.005, -.03, .062, 0], [.04, .10, .042, 1], [-.005, .22, .046, 0], [.0, .37, .032, 1]].forEach(([x, y, q, k]) => P.rose(x, y, q, (k ? WHITE : ROSE) + .55)); P.palm(-.02, .5, 96, .07, 5, LEAF + .5, 80); P.cord(bez([.02, -.47], [.07, -.40], [.15, -.43], [.11, -.49], 24), u => .004 + .007 * Math.sin(u * PI), GOLD + .58); P.cord(bez([.02, -.47], [-.03, -.40], [-.11, -.43], [-.07, -.49], 24), u => .004 + .007 * Math.sin(u * PI), GOLD + .52); P.cord(bez([.018, -.475], [.04, -.54], [.08, -.54], [.085, -.62], 24), u => .004 + .005 * u, GOLD + .5); P.cord(bez([.016, -.475], [.0, -.54], [-.04, -.55], [-.04, -.63], 24), u => .004 + .005 * u, GOLD + .5); P.knot(.02, -.472, .012, GOLD + .66); }));
  function card(c, H, wide) {
    const P = pen(11), h = H / 2, small = 'Noto Naskh Arabic'; frame(P, H); if (wide) sides(P, H); const top = h - .155, bot = -h + .105, room = top - bot, nm = (c.names || []).filter(Boolean), hl = c.blank ? [] : lines(c.hl, small, 700, .050, .70), at = c.blank ? [] : [].concat(...(c.at || []).map(s => lines(s, small, 700, .046, .72))).slice(0, 3);
    // what each part needs; the pavilion takes what is left
    const q = clamp(room / 1.55, .62, 1), hs = .062 * Math.sqrt(q), as = .060 * Math.sqrt(q), ns = nm.length > 1 ? .22 * Math.max(.74, q) : .25, cr = .255 * q, fix = cr + (c.to ? .05 : 0) + hl.length * hs + (nm.length > 1 ? ns * 2.15 : ns * 1.2) + .065 + .062 + .05 + at.length * as, pv0 = clamp(room - fix - .02, 0, .56), pv = pv0 < .25 ? 0 : pv0, slack = Math.max(0, room - fix - pv) / 4; let y = top;
    crest(P, y - cr / 2 + .012, cr / .315, c.blank ? [] : c.ini, c.f); y -= cr + slack; const box = { y0: y };
    if (c.to) { y -= .028; text(P, c.to, { f: small, b: 700, s: .046, x: 0, y, max: .66, c: WORD + .5, a: 72, p: .0017 }); y -= .025; }
    hl.forEach(s => { y -= hs / 2; text(P, s, { f: small, b: 700, s: .050 * Math.sqrt(q), x: 0, y, max: .70, c: WORD + .5, a: 72, p: .0017 }); y -= hs / 2; }); y -= slack;
    if (!c.blank) { if (nm.length > 1) { y -= ns * .56; text(P, nm[0], { f: c.f, s: ns, x: 0, y, max: .68, c: INK + .5, p: .0025 }); y -= ns * .53; text(P, '&', { f: 'Amiri', s: ns * .42, x: 0, y, c: GOLD + .5, p: .0026 }); y -= ns * .53; text(P, nm[1], { f: c.f, s: ns, x: 0, y, max: .68, c: INK + .5, p: .0025 }); y -= ns * .5; } else { y -= ns * .6; text(P, nm[0] || '', { f: c.f, s: ns, x: 0, y, max: .68, c: INK + .6, p: .0034 }); y -= ns * .6; } } else y -= fix - cr - .16 - at.length * as;
    y -= .045; if (!c.blank) divider(P, y); y -= .02; const yd = y - .031, yh = yd - .052; y = yh - .03 - slack * .5;
    if (pv > .12) pavilion(P, 0, y - pv + .135 * pv / 1.04, pv / 1.04); y -= pv + slack * .5; at.forEach(s => { y -= as / 2; text(P, s, { f: small, b: 700, s: .046 * Math.sqrt(q), x: 0, y, max: .74, c: WORD + .5, a: 72, p: .0017 }); y -= as / 2; });
    const a = P.n; if (!c.blank) text(P, c.date || '', { f: 'Amiri', b: 400, s: .066, x: 0, y: yd, max: .50, c: INK + .38, a: 40, p: .0034, sp: .12, F: 170 }); const b = P.n; if (!c.blank) P.heart(0, yh, .0165, WHITE + .6); return { A: P.A, n: P.n, sew: [[a, b], [b, P.n]], yd, yh, H };
  }
  // the last card: the names in a wreath of roses that is sewn from the top down both sides and closes at a heart
  function last(c, H, wide) {
    const P = pen(23), h = H / 2, small = 'Noto Naskh Arabic', nm = (c.names || []).filter(Boolean); frame(P, H); const R = .335, tall = clamp((H - 1.55) / .5, 0, 1), by = .115 * tall, k = Math.min(1, (H - .62) / .86), cl = lines(c.closing, small, 700, .043, .56).slice(0, 3), at = (c.end || []).filter(Boolean).slice(0, 2);
    let y = by + R * k + .075 + .058 * cl.length * .5 + (H - 1.4) * .12; y = Math.min(y, h - .2); cl.forEach((s, i) => text(P, s, { f: small, b: 700, s: .046, x: 0, y: y - (i - (cl.length - 1) / 2) * .058, max: h > .85 ? .6 : .5, c: WORD + .5, a: 72, p: .0018 }));
    P.at(0, by, k, 0, () => { const ns = nm.length > 1 ? .15 : .18; if (nm.length > 1) { text(P, nm[0], { f: c.f, s: ns, x: 0, y: .135, max: .44, c: INK + .5, p: .0025 }); text(P, '&', { f: 'Amiri', s: .055, x: 0, y: .052, c: GOLD + .5, p: .0026 }); text(P, nm[1], { f: c.f, s: ns, x: 0, y: -.032, max: .44, c: INK + .5, p: .0025 }); } else text(P, nm[0] || '', { f: c.f, s: ns, x: 0, y: .05, max: .46, c: INK + .6, p: .0034 }); P.at(0, -.118, .8, 0, () => divider(P, 0)); text(P, c.date || '', { f: 'Amiri', s: .054, x: 0, y: -.168, max: .36, c: INK + .25, a: 40, p: .0034, sp: .12, F: 150 }); });
    at.forEach((s, i) => text(P, s, { f: small, b: 700, s: .04, x: 0, y: by - R * k - .115 - (H - 1.4) * .1 - i * .056, max: .62, c: WORD + .5, a: 72, p: .0018 }));
    if (wide) sides(P, H);
    if (tall > .3) P.at(0, -h + .315, .56 + .1 * tall, 0, () => MOTIF[1](P));
    const a = P.n, half = [], el = f => { const n = P.n; f(); half.push(P.A.splice(n * 8)); }, pt = (d, e = 0) => [(R + e) * k * Math.cos(d * RAD), by + (R + e) * k * Math.sin(d * RAD)];
    el(() => P.rose(...pt(90), .056 * k, ROSE + .6));
    for (let i = 0; i < 11; i++) { const d = 84 - i * 15.6, n = d - 15.6; el(() => P.rope(Array.from({ length: 9 }, (_, j) => pt(lerp(d + 4, n, j / 8), .006 * Math.sin(j + i))), .0032, LEAF + .4)); [[.1, 1, .078], [.28, -1, .066], [.5, 1, .07], [.7, -1, .074], [.9, 1, .06]].forEach(([u, s, l], j) => el(() => { const e = lerp(d, n, u); P.leaf(...pt(e), (e - 90 + s * 48) * RAD, l * k, l * .235 * k, LEAF + .42 + .08 * (j % 3), -s * .35); }));
      const m = pt(lerp(d, n, .5), i % 2 ? .012 : -.01); el(() => i % 3 === 0 ? P.rose(...m, .05 * k, ROSE + .5 + .06 * (i % 2)) : i % 3 === 1 ? P.daisy(...m, .036 * k) : P.rose(...m, .036 * k, WHITE + .55)); el(() => { P.knot(...pt(lerp(d, n, .25), .052), .0068 * k, WHITE + .6); P.knot(...pt(lerp(d, n, .78), -.05), .0058 * k, GOLD + .6); P.knot(...pt(lerp(d, n, .92), .05), .005 * k, WHITE + .6); }); }
    const path = []; half.forEach((E, i) => { for (let j = 0; j < E.length; j += 8) { const s = E.slice(j, j + 8); P.A.push(...s); path.push([s[2], s[3]]); if (i) { P.A.push(-s[0], s[1], -s[2], s[3], ...s.slice(4)); path.push([s[2], s[3]]); } } });
    const b = P.n; P.heart(0, by - R * k, .046 * k, ROSE + .75); return { A: P.A, n: P.n, sew: [[a, b], [b, P.n]], yh: by - R * k, yw: by, H };
  }
  function motif(i, y0, y1, yc) { const P = pen(31 + i * 12); vine(P, i ? y0 : y0 + .1, i > 1 ? y1 - .1 : y1); const a = P.n; P.at(0, yc, 1, 0, () => MOTIF[i % MOTIF.length](P)); return { A: P.A, n: P.n, sew: [[a, P.n]] }; }
  window.WaadTirazArt = { card, last, motif, pen, text, lines };
})();
