/* Waad — how the coin of «eidiyya» moves: rolls without slipping, leans into the turn, flies off a step, and settles like a real coin.
   Metres and real seconds; one factor slows the whole world (a 4 cm coin rolls fast), so nothing in the picture disagrees with anything else.
   A pose is { p: centre, m: 9 numbers, columns = where the model's x, y, z point }. The coin model stands in its x-y plane, face to +z. y is up. */
(function (root) {
  'use strict';
  const G = 9.81, add = (a, b, k = 1) => a.map((x, i) => x + b[i] * k), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };
  const cat = (P, t) => { const n = P.length - 1, u = Math.max(0, Math.min(n - 1e-6, t * n)), i = Math.floor(u), f = u - i, q = [P[Math.max(0, i - 1)], P[i], P[i + 1], P[Math.min(n, i + 2)]]; return [0, 1].map(k => .5 * (2 * q[1][k] + (q[2][k] - q[0][k]) * f + (2 * q[0][k] - 5 * q[1][k] + 4 * q[2][k] - q[3][k]) * f * f + (3 * q[1][k] - q[0][k] - 3 * q[2][k] + q[3][k]) * f ** 3)); };
  /* pts: [x, z] on the ground. v: speed along the way, m/s, number or f(s). Returns { length, time(s), at(s) } */
  function path(pts, o = {}) {
    const r = o.r || .02, v = typeof o.v === 'function' ? o.v : () => o.v || .5, N = 1600, X = []; let L = 0; for (let i = 0; i <= N; i++) { const p = cat(pts, i / N); if (i) L += Math.hypot(p[0] - X[i - 1][0], p[1] - X[i - 1][1]); X.push([...p, L]); }
    // the same way again in even steps, so heading, curve and lean are functions of the distance rolled
    const M = Math.ceil(L / .002), h = L / M, W = []; for (let i = 0, j = 0; i <= M; i++) { const s = i * h; while (j < N - 1 && X[j + 1][2] < s) j++; const f = (s - X[j][2]) / (X[j + 1][2] - X[j][2] || 1); W.push([X[j][0] + (X[j + 1][0] - X[j][0]) * f, X[j][1] + (X[j + 1][1] - X[j][1]) * f]); }
    const at_ = i => W[Math.max(0, Math.min(M, i))], head = [], lean = []; let a0 = 0; for (let i = 0; i <= M; i++) { const a = at_(i - 2), b = at_(i + 2); let t = Math.atan2(b[1] - a[1], b[0] - a[0]); if (i) while (t - a0 > Math.PI) t -= 2 * Math.PI; if (i) while (t - a0 < -Math.PI) t += 2 * Math.PI; head.push(a0 = t); }
    for (let i = 0; i <= M; i++) { const a = Math.max(0, i - 5), b = Math.min(M, i + 5), k = (head[b] - head[a]) / ((b - a) * h); lean.push(Math.atan(v(i * h) ** 2 * k / G)); } // + leans to the side the heading turns to
    const sm = (A, w) => A.map((_, i) => { let s = 0, n = 0; for (let j = -w; j <= w; j++) { const x = A[i + j]; if (x != null) { s += x; n++; } } return s / n; }), Hd = sm(head, 6), Ln = sm(lean, 12), get = (A, s) => { const u = Math.max(0, Math.min(M - 1e-6, s / h)), i = Math.floor(u); return A[i] + (A[i + 1] - A[i]) * (u - i); };
    // the ground track is rebuilt from the smoothed heading so that direction and movement agree exactly
    const T = [W[0].slice()], tm = [0]; for (let i = 1; i <= M; i++) { const a = (Hd[i] + Hd[i - 1]) / 2; T.push([T[i - 1][0] + Math.cos(a) * h, T[i - 1][1] + Math.sin(a) * h]); tm.push(tm[i - 1] + h / Math.max(.02, (v(i * h) + v((i - 1) * h)) / 2)); }
    function at(s) { const a = get(Hd, s), f = get(Ln, s), x = get(TX, s), z = get(TZ, s), hd = [Math.cos(a), 0, Math.sin(a)], inn = [-Math.sin(a), 0, Math.cos(a)], up = [inn[0] * Math.sin(f), Math.cos(f), inn[2] * Math.sin(f)], ps = s / r, c = Math.cos(ps), n = Math.sin(ps), ex = add(hd.map(q => q * c), up, -n), ey = add(up.map(q => q * c), hd, n); return { p: [x + up[0] * r, up[1] * r, z + up[2] * r], m: [...ex, ...ey, ...cross(ex, ey)], heading: a, lean: f, touch: [x, 0, z] }; }
    const TX = T.map(q => q[0]), TZ = T.map(q => q[1]);
    return { length: L, r, at, time: s => get(tm, s), dist: t => { let a = 0, b = M; while (b - a > 1) { const m = a + b >> 1; tm[m] < t ? a = m : b = m; } return h * (a + Math.min(1, Math.max(0, (t - tm[a]) / (tm[b] - tm[a])))); }, speed: v };
  }
  // off the edge of a step: keeps its speed and its turning, falls with gravity. t = seconds after the edge
  function fly(way, s, t, up = 0) { const a = way.at(s), v = way.speed(s), b = way.at(0), ps = (s + v * t) / way.r, hd = [Math.cos(a.heading), 0, Math.sin(a.heading)], ax = [a.m[6], a.m[7], a.m[8]], u = cross(ax, hd), c = Math.cos(ps), n = Math.sin(ps), ex = add(hd.map(q => q * c), u, -n), ey = add(u.map(q => q * c), hd, n); return { p: [a.p[0] + hd[0] * v * t, a.p[1] + up * t - G * t * t / 2, a.p[2] + hd[2] * v * t], m: [...ex, ...ey, ...cross(ex, ey)] }; }
  /* the coin lying down: it tips over faster and faster, and the ring of its edge runs round quicker the flatter it gets, then stops dead.
     T = how long it takes, t from 0 to T. */
  function settle(r, T, t, a0 = 1.1) { const al = x => a0 * Math.cbrt(Math.max(0, 1 - x / T)), om = x => Math.sqrt(4 * G / (r * Math.max(.004, Math.sin(al(x))))); t = Math.min(t, T * .9995); let ph = 0, dr = 0; const n = 400; for (let i = 0; i < n; i++) { const x = (i + .5) / n * t; ph += om(x) * t / n; dr += om(x) * (1 - Math.cos(al(x))) * t / n; }
    const a = al(t), cp = Math.cos(ph), sp = Math.sin(ph), ax = [Math.sin(a) * cp, Math.cos(a), Math.sin(a) * sp], out = [Math.cos(a) * cp, -Math.sin(a), Math.cos(a) * sp], sd = cross(ax, out), q = -ph + dr, ex = add(out.map(k => k * Math.cos(q)), sd, Math.sin(q)), ey = cross(ax, ex); return { p: [0, r * Math.sin(a), 0], m: [...ex, ...ey, ...ax], angle: a, round: om(t) }; }
  // the same, turned as a whole so that when it stops the model's x points to angle `end` (0 = +x, quarter turn = +z): the name stops the right way up
  function rest(r, T, t, end, a0) { const z = settle(r, T, T, a0).m, k = end - Math.atan2(z[2], z[0]), c = Math.cos(k), s = Math.sin(k), q = settle(r, T, t, a0), y = v => [v[0] * c - v[2] * s, v[1], v[0] * s + v[2] * c]; return { ...q, m: [...y(q.m.slice(0, 3)), ...y(q.m.slice(3, 6)), ...y(q.m.slice(6))] }; }
  // a swing on ropes of length L, widest angle A: the time of one swing comes from the rope, a little longer when it swings wide
  const swing = (t, L, A, ph = 0) => A * Math.cos(2 * Math.PI * t / (2 * Math.PI * Math.sqrt(L / G) * (1 + A * A / 16)) + ph);
  const api = { path, fly, settle, rest, swing, G }; if (typeof module !== 'undefined') module.exports = api; else window.WaadRoll = api;
})(typeof window !== 'undefined' ? window : this);
