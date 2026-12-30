/* Waad — the real-time palace of «bahw»: a tall carved door at dusk, with candles, white roses and mist, opens on a golden hall
   of scalloped arches between banks of roses; a light wreath of roses and jasmine gathers in the air round the two names in
   gold. The camera only ever walks forward, at one height. Plain WebGL2 on the stage of scene3d.js with the film camera of
   cine3d.js; the carvings are drawn in bahw-art.js; every part is made here in code, no downloaded files.
   Units: metres, the floor is y = 0. The door stands in the wall z = 6, the hall runs back to z = EZ. The hall is made of
   equal bays of 4 m: one bay is modelled and one shadow is drawn, and both serve for all of them. */
(function () {
  'use strict';
  const SC = window.WaadScene, CN = window.WaadCine, { lin, mul, rx, ry, rz, app } = SC.m, { clamp, lerp } = SC, PI = Math.PI, TAU = PI * 2;
  const GAP = 4, NB = 9, DZ = 6, DW = 1.3, DS = 3.4, HX = 3.9, HY = 6.1, AR = 1.78, SP = 2.95, EY = 1.45, W1 = -3, W2 = -27, WY = 2, WR = .95, EZ = -36, KZ = EZ + 1.2;
  const rnd = s => () => (s = s * 16807 % 2147483647) / 2147483647, sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const table = (T, u) => { const n = T.length - 1, x = clamp(u, 0, 1) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i, p = k => T[clamp(k, 0, n)], a = p(i - 1), b = p(i), c = p(i + 1), d = p(i + 2); return b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a))); };
  const nor = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); }, LD = nor([.72, .5, .25]);

  // ---------- modelling: position 3, normal 3, colour 3, material 1, place on the part 2 ----------
  // materials: 0 side wall with its window, 1 gold, 2 petal, 3 leaf, 4 stone, 5 door, 6 flame, 7 cloth, 8 ceiling, 9 wax, 10 floor, 11 outer wall, 12 far wall
  function kit() {
    const v = [], ix = [], C = c => typeof c === 'string' ? lin(c) : c;
    return { v, ix,
      surf(P, nu, nw, col, m, flip) {
        const b = v.length / 12, e = 1e-3, f = flip ? -1 : 1;
        for (let i = 0; i <= nu; i++) for (let j = 0; j <= nw; j++) {
          const u = i / nu, w = j / nw, p = P(u, w), u0 = clamp(u, .004, .996), w0 = clamp(w, .002, .998), a = P(u0 + e, w0), a0 = P(u0 - e, w0), c = P(u0, w0 + e), c0 = P(u0, w0 - e), x = [0, 1, 2].map(k => a[k] - a0[k]), y = [0, 1, 2].map(k => c[k] - c0[k]);
          const n = nor([x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]).map(q => q * f);
          const k = C(typeof col === 'function' ? col(u, w) : col); v.push(...p, ...n, ...k, m, u, w);
        }
        for (let i = 0; i < nu; i++) for (let j = 0; j < nw; j++) { const k = b + i * (nw + 1) + j; ix.push(k, k + 1, k + nw + 1, k + 1, k + nw + 2, k + nw + 1); }
      },
      ball(o, r, col, m, n = 8) { this.surf((u, w) => { const a = u * PI, b = w * TAU; return [o[0] + r[0] * Math.sin(a) * Math.cos(b), o[1] + r[1] * Math.cos(a), o[2] + r[2] * Math.sin(a) * Math.sin(b)]; }, n, Math.max(5, n * 2 - 4), col, m, 1); },
      loft(o, T, col, m, n = 14, w2 = 14) { const R = T.map(t => t[0]), Y = T.map(t => t[1]); this.surf((u, w) => { const a = w * TAU; return [o[0] + table(R, u) * Math.sin(a), o[1] + table(Y, u), o[2] + table(R, u) * Math.cos(a)]; }, n, w2, col, m); },
      pier(o, T, col, m, n) { const sq = a => { const x = Math.cos(a), y = Math.sin(a), k = 1 / Math.pow(Math.pow(Math.abs(x), 9) + Math.pow(Math.abs(y), 9), 1 / 9); return [x * k, y * k]; }; this.surf((u, w) => { const q = sq(w * TAU + PI / 4), r = table(T.map(t => t[0]), u); return [o[0] + r * q[1], o[1] + table(T.map(t => t[1]), u), o[2] + r * q[0]]; }, n, 32, col, m); },
      tube(P, q, n, k, col, m) {
        this.surf((u, w) => {
          const e = 1e-3, p = P(u), a = P(Math.min(1, u + e)), b = P(Math.max(0, u - e)), t = nor(a.map((x, i) => x - b[i])), s = Math.abs(t[2]) < .9 ? [0, 0, 1] : [0, 1, 0], x = nor([t[1] * s[2] - t[2] * s[1], t[2] * s[0] - t[0] * s[2], t[0] * s[1] - t[1] * s[0]]), y = [t[1] * x[2] - t[2] * x[1], t[2] * x[0] - t[0] * x[2], t[0] * x[1] - t[1] * x[0]];
          const c = Math.cos(w * TAU) * q, d = Math.sin(w * TAU) * q; return p.map((z, i) => z + x[i] * c + y[i] * d);
        }, n, k, col, m, 1);
      },
      box(x0, x1, y0, y1, z0, z1, col, m) { [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]].forEach(([ax, s]) => this.surf((u, w) => { const i = s > 0, X = i ? x1 : x0, Y = i ? y1 : y0, Z = i ? z1 : z0; return ax === 0 ? [X, lerp(y0, y1, u), lerp(z0, z1, w)] : ax === 1 ? [lerp(x0, x1, w), Y, lerp(z0, z1, u)] : [lerp(x0, x1, u), lerp(y0, y1, w), Z]; }, 1, 1, col, m, s < 0)); }
    };
  }
  const part = f => { const K = kit(); f(K); return K; };
  // the scalloped opening: nine small bows on a half circle, u = 0 left, 1 right; o pushes the line outwards
  const bow = (u, o = 0, R = AR, n = 9) => { const a = PI * (1 - u), k = Math.abs(a / PI - .5) * n * 2, r = R - .13 * (1 - Math.sqrt(Math.abs(Math.sin(a * n)))) + o + (k < 1.6 ? .2 * Math.pow(1 - k / 1.6, 2.2) : 0); return [r * Math.cos(a), SP + r * Math.sin(a)]; };
  // the door opening pushed out by o: up the left side, over, down the right
  const LEN = DS * 2 + PI * DW, gate = (t, o = 0) => { const d = t * LEN; if (d < DS) return [-DW - o, d]; if (d > LEN - DS) return [DW + o, LEN - d]; const a = PI - (d - DS) / DW; return [(DW + o) * Math.cos(a), DS + (DW + o) * Math.sin(a)]; };
  // how high the flowers stand, x from the middle of the hall; the same at both ends of a bay
  const heap = (x, z) => { const k = clamp((x - 1.02) / 1.5, 0, 1); return .04 + .86 * Math.pow(Math.sin(Math.min(1, k * 1.25) * PI / 2), .8) * (.84 + .16 * Math.cos(z * PI / 2) + .1 * Math.sin(z * PI + x * 5)); };

  function build(th) {
    const G = {}, c = th.c, g = c.gold, r = rnd(31);
    // the shell: side walls, ceiling, far wall; the floor is drawn on its own, over the mirror image
    G.shell = part(K => { [-1, 1].forEach(s => K.surf((u, w) => [s * HX, lerp(0, HY, w), lerp(DZ - .3, EZ, u)], 1, 1, c.wall, 0, s > 0)); K.surf((u, w) => [lerp(-HX, HX, w), HY, lerp(DZ - .3, EZ, u)], 1, 1, c.wall, 8); K.surf((u, w) => [lerp(-HX, HX, u), lerp(0, HY, w), EZ], 1, 1, c.wall, 12); });
    G.floor = part(K => K.surf((u, w) => [lerp(-9, 9, w), 0, lerp(26, EZ, u)], 1, 1, c.floor, 10, 1));
    // one bay: the arch across the hall at z = 0 with its columns, and the two arches along the sides
    G.arch = part(K => {
      const B = .22, edge = (u, X) => { const a = PI * (1 - u), x = Math.cos(a), y = Math.sin(a), k = Math.min(X / Math.max(1e-4, Math.abs(x)), (HY - SP) / Math.max(1e-4, y)); return [x * k, SP + y * k]; };
      [1, -1].forEach(s => K.surf((u, w) => { const p = bow(u), q = edge(u, HX); return [lerp(p[0], q[0], w), lerp(p[1], q[1], w), s * B]; }, 126, 1, c.stone, 4, s > 0));
      K.surf((u, w) => { const p = bow(u); return [p[0], p[1], lerp(-B, B, w)]; }, 126, 2, c.stone2, 4);
      K.tube(u => { const p = bow(u, .01); return [p[0], p[1], B]; }, .022, 126, 5, g, 1); K.tube(u => { const p = bow(u, .1); return [p[0], p[1], B]; }, .009, 126, 4, g, 1);
      [-1, 1].forEach(s => {
        const X = s * (AR + .22), S = 1.62, P = (u, o) => { const q = bow(u, o, S, 9); return [q[0] - 2, q[1]]; };
        // the column: a square shaft on a foot, a capital of leaves, a slab
        K.box(X - .27, X + .27, 0, .16, -.27, .27, c.stone, 4); K.box(X - .22, X + .22, .16, .3, -.22, .22, c.stone, 4); K.pier([X, 0, 0], [[.2, .3], [.17, .36], [.165, 2.2]], c.stone, 4, 3); K.pier([X, 0, 0], [[.17, 2.2], [.19, 2.23], [.17, 2.26]], g, 1, 4);
        K.pier([X, 0, 0], [[.165, 2.26], [.175, 2.45], [.2, 2.62], [.28, 2.8]], c.stone, 13, 8); K.box(X - .3, X + .3, 2.8, SP, -.3, .3, c.stone, 4);
        // along the side
        [1, -1].forEach(f => K.surf((u, w) => { const q = P(u, 0), a = PI * (1 - u), x = Math.cos(a), y = Math.sin(a), k = Math.min(1.99 / Math.max(1e-4, Math.abs(x)), (HY - SP) / Math.max(1e-4, y)); return [X + f * .17, lerp(q[1], SP + y * k, w), lerp(q[0], x * k - 2, w)]; }, 108, 1, c.stone, 4, f < 0)); K.surf((u, w) => { const q = P(u, 0); return [lerp(X - .17, X + .17, w), q[1], q[0]]; }, 108, 1, c.stone2, 4); K.tube(u => { const q = P(u, .01); return [X - s * .17, q[1], q[0]]; }, .018, 108, 4, g, 1);
      });
    });
    G.heap = part(K => [-1, 1].forEach(s => K.surf((u, w) => { const x = lerp(1, 2.9, w), z = -GAP * u; return [s * x, heap(x, z) - .07, z]; }, 26, 12, () => lin(c.leaf).map(x => x * .8), 3.2, s > 0)));
    // roses for near, middle and far
    const rose = (N, nu, nw) => part(K => {
      for (let k = 0; k < N; k++) {
        const q = k / (N - 1), az = k * 2.4, sp = lerp(1.7, N < 8 ? .95 : .7, Math.pow(q, .7)), r0 = .03 + .3 * Math.pow(q, 1.15), H = .62 - .2 * q, fl = .05 + .62 * q * q, cur = .05 + .16 * q;
        K.surf((u, w) => { const x = (w - .5) * 2, e = 1 - .3 * Math.pow(Math.abs(x), 3), a = az + x * sp * Math.sin(Math.min(1, u * .75 + .28) * PI * .62) / .93, U = u * e, R = r0 * (.35 + .65 * Math.min(1, u * 2.2)) + fl * U * U * .8 + cur * Math.pow(u, 7) + .03 * x * x * q, y = H * Math.sin(U * 1.35) / .976 - cur * .75 * Math.pow(u, 8) - .16 * q; return [R * Math.cos(a), y, R * Math.sin(a)]; }, nu, nw, u => { const d = (.22 + .78 * Math.pow(u, 1.15)) * (.82 + .2 * q), h = (1 - q) * .95 + .35 * (1 - u); return [d, d * (1 - .17 * h), d * (1 - .42 * h)]; }, 2);
      }
    });
    G.roseX = rose(24, 7, 6); G.rose0 = rose(11, 4, 4); G.rose1 = rose(7, 3, 2); G.rose2 = rose(5, 2, 2);
    G.jas = part(K => { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; K.surf((u, w) => { const q = (w - .5) * .62 * Math.sin(Math.pow(u, .75) * PI); return [u * Math.cos(a) - q * Math.sin(a), .16 * Math.sin(u * 2.6) + .12 * q * q, u * Math.sin(a) + q * Math.cos(a)]; }, 3, 2, u => { const d = .72 + .28 * u; return [d, d, d * .95]; }, 2); } K.ball([0, .07, 0], [.12, .1, .12], '#F3C95E', 2, 4); });
    G.spray = part(K => { for (let i = 0; i < 8; i++) { const s = i === 7 ? 0 : i % 2 ? 1 : -1, y = .06 + i * .1, L = .34 - i * .012, R = mul(rz(-s * .95), ry(r() * .8 - .4)), t = .7 + .5 * r(); K.surf((u, w) => { const p = app(R, [(w - .5) * .5 * L * Math.sin(Math.pow(u, .7) * PI), u * L, .12 * L * Math.sin(u * 3) - .5 * Math.abs(w - .5) * L * .3]); return [p[0], p[1] + y, p[2] + .1 * y]; }, 3, 2, u => lin(c.leaf).map(x => x * t * (.7 + .5 * u)), 3); } });
    // a twig of the wreath: a bent stem with two small leaves
    G.twig = part(K => { [[0, .9], [.03, -.7], [-.03, .3]].forEach(([y, b], i) => K.tube(u => [u - .5, y * u + .1 * b * Math.sin(u * 2.6), y + .04 * b * u], .012, 7, 4, '#7C9457', 14)); [[.2, 1], [.62, -1]].forEach(([x, s]) => { const R = rz(s * .75); K.surf((u, w) => { const p = app(R, [u * .24, (w - .5) * .12 * Math.sin(Math.pow(u, .7) * PI), .05 * Math.sin(u * 3)]); return [p[0] + x - .5, p[1], p[2] + .02]; }, 5, 2, u => lin('#6E9148').map(x => x * (.75 + .5 * u)), 3); }); });
    // three candles on the floor; a stand with five; a chandelier
    const wick = (K, x, y, z, q, h) => { K.loft([x, y, z], [[q, 0], [q, h * .97], [q * .7, h], [.002, h]], c.wax || '#FFF1D8', 9, 4, 9); K.loft([x, y + h, z], [[.003, .005], [.013, .03], [.003, .085]], '#FFD890', 6, 4, 6); };
    G.cand = part(K => { wick(K, 0, 0, 0, .05, .34); wick(K, .1, 0, .06, .045, .22); wick(K, -.05, 0, .1, .04, .14); });
    G.stand = part(K => {
      K.loft([0, 0, 0], [[.2, 0], [.19, .03], [.06, .07], [.03, .16], [.05, .24], [.022, .34], [.022, .8], [.05, .88], [.022, .95], [.022, 1.1], [.05, 1.14]], g, 1, 34, 12);
      [0, 1, 2, 3].forEach(i => { const a = i / 4 * TAU + .4, X = Math.cos(a), Z = Math.sin(a); K.tube(u => { const q = u * .27; return [X * q, .86 + .2 * u * u - .14 * Math.sin(u * PI), Z * q]; }, .011, 12, 5, g, 1); K.loft([X * .27, 1.05, Z * .27], [[.012, 0], [.045, .03], [.03, .04]], g, 1, 4, 9); wick(K, X * .27, 1.08, Z * .27, .018, .2); }); wick(K, 0, 1.14, 0, .02, .26);
    });
    G.chand = part(K => {
      [[.62, 0], [.34, .42]].forEach(([R, y], k) => {
        K.tube(u => [R * Math.cos(u * TAU), y, R * Math.sin(u * TAU)], .018, 36, 5, g, 1); const n = [10, 6][k];
        for (let i = 0; i < n; i++) { const a = i / n * TAU, x = R * Math.cos(a), z = R * Math.sin(a); K.loft([x, y, z], [[.008, 0], [.038, .05], [.014, .07]], g, 1, 3, 7); K.loft([x, y + .06, z], [[.012, 0], [.012, .1]], '#FFF6E6', 9, 1, 5); K.loft([x, y + .16, z], [[.008, 0], [.016, .03], [.002, .08]], '#FFD890', 6, 3, 5); if (i % 2 === 0) K.tube(u => [x * u, y + .16 * (1 - u) * (1 - u) - .1 * Math.sin(u * PI), z * u], .008, 8, 4, g, 1); }
      }); K.loft([0, 0, 0], [[.004, -.3], [.05, -.2], [.02, -.06], [.055, .1], [.02, .3], [.045, .5], [.012, .75], [.008, 2]], g, 1, 30, 9);
    });
    // outside: the wall with the opening, a deep moulded frame, a ledge on brackets, pots on stands
    G.front = part(K => {
      const top = x => DS + Math.sqrt(Math.max(0, DW * DW - x * x)); [-1, 1].forEach(s => K.surf((u, w) => [s * lerp(DW, 14, u), lerp(0, 13, w), DZ], 1, 1, c.out, 11, s < 0)); K.surf((u, w) => { const x = -DW * Math.cos(u * PI); return [x, lerp(top(x), 13, w), DZ]; }, 40, 1, c.out, 11);
      K.surf((u, w) => { const p = gate(u); return [p[0], p[1], DZ - .34 * w]; }, 80, 1, c.out, 4, 1);
      const bar = (o, z, q, col, m, n = 8) => K.tube(u => { const p = gate(u, o); return [p[0], p[1], DZ + z]; }, q, 100, n, col, m); bar(.03, .01, .035, c.out, 4); bar(.1, .02, .06, c.out, 4, 10); bar(.185, .01, .022, c.out, 4); bar(.145, .055, .008, g, 1, 5);
      // the square frame: steps of plaster going out
      [[1.84, 5.62, .07, .1], [1.98, 5.76, .07, .16], [2.12, 5.9, .07, .1]].forEach(([x, y, w, d]) => { [-1, 1].forEach(s => K.box(s * x - w, s * x + w, 0, y + w, DZ, DZ + d, c.out, 4)); K.box(-x - w, x + w, y - w, y + w, DZ, DZ + d, c.out, 4); }); [-1, 1].forEach(s => K.box(s * 1.91 - .008, s * 1.91 + .008, 0, 5.69, DZ, DZ + .165, g, 1)); K.box(-1.91, 1.91, 5.682, 5.698, DZ, DZ + .165, g, 1);
      K.box(-9, 9, 6.6, 6.95, DZ, DZ + .8, c.out, 4); K.box(-9, 9, 6.08, 6.2, DZ, DZ + .2, c.out, 4); for (let i = -7; i < 8; i++) K.box(i * .52 - .07, i * .52 + .07, 6.2, 6.62, DZ, DZ + .62, c.out, 4);
      [-1, 1].forEach(s => { const X = s * 1.98, Z = DZ + .5; K.box(X - .27, X + .27, 0, .8, Z - .27, Z + .27, c.out, 4); K.box(X - .32, X + .32, .8, .88, Z - .32, Z + .32, c.out, 4); K.loft([X, .88, Z], [[.16, 0], [.15, .04], [.06, .1], [.07, .16], [.2, .28], [.23, .42], [.2, .52], [.26, .58], [.24, .6], [.01, .58]], c.out, 4, 26, 18); });
    });
    // one leaf of the door, hinged at the origin, reaching to +x; its carving is in bahw-art.js
    G.leaf = part(K => {
      const T = x => DS + Math.sqrt(Math.max(0, DW * DW - (x - DW) ** 2)) - .012, P = z => (u, w) => { const x = DW * (1 - Math.cos(u * PI / 2)); return [x, lerp(.012, T(x), w), z]; }; K.surf(P(.035), 22, 1, c.door, 5); K.surf(P(-.035), 22, 1, c.door, 5, 1); K.surf((u, w) => [DW - .004, lerp(.012, DS + DW - .02, u), lerp(-.035, .035, w)], 1, 1, c.door, 4);
      const X = DW - .085; K.loft([X, 1.22, .1], [[.004, -.09], [.02, -.06], [.034, -.02], [.016, .02], [.03, .06], [.014, .1], [.018, .2], [.022, .36], [.016, .5], [.03, .54], [.015, .58], [.034, .64], [.02, .69], [.004, .74]], g, 1, 44, 12); [1.24, 1.8].forEach(y => { K.tube(u => [X, y, .035 + .07 * u], .012, 2, 7, g, 1); K.ball([X, y, .04], [.034, .034, .012], g, 1, 7); });
    });
    // the far end: steps, a tall golden niche, a table of flowers, two wall lights
    G.kosha = part(K => {
      K.box(-2.6, 2.6, 0, .14, EZ, KZ + 1.6, c.stone, 4); K.box(-2.1, 2.1, .14, .28, EZ, KZ + 1, c.stone, 4);
      const N = (u, o) => { const d = u * 8.2; return d < 2.6 ? [-1 - o, .28 + d] : d > 5.6 ? [1 + o, .28 + 8.2 - d] : [-(1 + o) * Math.cos((d - 2.6) / 3 * PI), 2.88 + (1 + o) * Math.sin((d - 2.6) / 3 * PI)]; }; [[0, .05], [.14, .025], [.24, .06]].forEach(([o, q]) => K.tube(u => [...N(u, o), EZ + .08], q, 90, 8, g, 1));
      K.box(-.95, .95, .28, .98, KZ - .5, KZ, c.stone, 4); K.box(-1, 1, .98, 1.03, KZ - .55, KZ + .05, g, 1);
      [-1, 1].forEach(s => { K.ball([s * 1.75, 1.75, EZ + .05], [.06, .12, .04], g, 1, 7); [-1, 0, 1].forEach(i => { const x = s * 1.75 + i * .2; K.tube(u => [lerp(s * 1.75, x, u), 1.72 - .1 * Math.sin(u * PI) + .06 * u, EZ + .08 + .16 * u], .012, 8, 5, g, 1); wick(K, x, 1.78, EZ + .24, .02, .17); }); });
    });
    G.bit = part(K => K.surf((a, b) => { const q = (b - .5) * 2; return [a - .5, .2 * q * q * Math.sin(a * PI) + .08 * Math.sin(a * 3), q * .46 * Math.sin(Math.min(1, a * .88 + .12) * PI * .93)]; }, 4, 3, [1, 1, 1], 2));
    return G;
  }

  const V3 = a => `vec3(${a.map(x => x.toFixed(4)).join(', ')})`;
  const COM = `#version 300 es
  precision highp float;
  uniform vec3 uCP, uKey, uAmb, uWarm, uFog, uSky, uOut; uniform mat3 uCR; uniform vec2 uF, uSh; uniform float uT, uLit, uMir, uOpen, uEnd;
  ` + CN.PICK + CN.LIGHT + `
  const vec3 LD = ${V3(LD)};
  vec4 proj(vec3 W){ vec3 q = (W - uCP) * uCR; return vec4(q.x * uF.x - uSh.x * q.z, q.y * uF.y - uSh.y * q.z, -1.0005 * q.z - .10005, -q.z); }
  vec3 outc(vec3 c){ vec3 h = .72 + .28 * (1. - exp(-(c - .72) / .28)); c = mix(c, h, step(.72, c)); return pow(max(c, 0.), vec3(1. / 2.2)); }
  float hash(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  // a window in the middle of each bay: below zero inside it
  float win(float y, float z){ z = mod(z, 4.) - 2.; float d = y < 3.1 ? abs(z) - .72 : length(vec2(z, y - 3.1)) - .72; return max(d, 1.05 - y); }
  // the sunlight that comes in by the windows of one side
  float sunp(vec3 W){ if (W.z > 5.9) return 0.; float t = (3.9 - W.x) / LD.x; vec2 h = W.yz + LD.yz * t; float b = .02 + .018 * t, z = mod(h.y, 4.) - 2., bars = smoothstep(.0, b, abs(z) - .015) * smoothstep(.0, b, abs(h.x - 3.1) - .015) * smoothstep(0., b, abs(h.x - 2.08) - .015); float lf = noise(h * 4.3 + 3.) * .6 + noise(h * 9.7) * .4; return smoothstep(b, -b, win(h.x, h.y)) * mix(.6, 1., bars) * mix(.35, 1., smoothstep(.3, .52, lf)); }
  float bay(float z){ return floor(-z / 4.); }
  vec3 lit(vec3 W, vec3 n, float wr, float sh){
    vec3 i = vec3(0.); float ou = smoothstep(5.75, 6., W.z);
    if (ou < 1.) { i = uAmb * (.7 + .3 * n.y) * mix(.62, 1., smoothstep(0., .9, W.y)) * mix(1., .62, smoothstep(2.8, 6., W.y)) * mix(1., .78, smoothstep(0., 1., abs(n.z)) * step(2.9, W.y)); i += uKey * sh * clamp((dot(n, LD) + wr) / (1. + wr), 0., 1.);
      vec3 l = vec3(0., 2.6, ${(EZ + 1).toFixed(1)}) - W; float d = dot(l, l); i += uWarm * uEnd * (.45 + .55 * dot(n, l * inversesqrt(d))) * 2.4 / (1. + d * .03);
      l = vec3(0., 4.1, -4. * bay(W.z) - 2.) - W; d = dot(l, l); i += uWarm * uLit * (.3 + .7 * clamp((dot(n, l * inversesqrt(d)) + wr) / (1. + wr), 0., 1.)) * 1.9 / (1. + d * .2); }
    if (ou > 0.) { vec3 o = uOut * (.7 + .3 * n.y); for (int k = 0; k < 2; k++) { vec3 l = vec3(k == 0 ? -1.6 : 1.6, 1.25, 6.95) - W; float d = dot(l, l); o += uWarm * (.25 + .75 * max(0., (dot(n, l * inversesqrt(d)) + wr) / (1. + wr))) * 2.1 / (1. + d * 1.5); }
      vec3 l = vec3(0., 2.6, 4.6) - W; float d = dot(l, l), w = .1 + 1.5 * uOpen; o += (uWarm + .25) * min(uOpen * 3., 1.) * 4. * clamp(dot(n, l * inversesqrt(d)) * .85 + .15, 0., 1.) / (1. + d * .12) * smoothstep(w * (1. + (W.z - 6.) * .12) + .25 + .25 * uOpen, w * .6, abs(W.x)); i = mix(i, o, ou); }
    return i; }
  // what gold sees around it
  vec3 envg(vec3 r, vec3 W){ float y = r.y * .5 + .5; vec3 c = mix(uAmb * .34, uAmb * 1.25, smoothstep(.2, .9, y)); c += uWarm * (uLit + uEnd * .6) * .55 * smoothstep(.1, .9, sin(r.x * 3.1 + r.y * 2.3 + W.x) * .5 + .5); c += (uSky + uKey) * .42 * smoothstep(.55, .95, abs(r.x)) * smoothstep(.75, .2, abs(r.y)); if (W.z > 5.9) c = uOut * (.5 + y) + uWarm * (.25 + .9 * smoothstep(.35, .0, y) + (.6 + uOpen) * smoothstep(.4, .9, abs(r.x))); return c; }
  vec3 air(vec3 c, float d, float z){ return mix(c, uFog, (1. - exp(-max(min(d, 6. - z) - 5., 0.) * .028)) * step(z, 5.9)); }
  `;
  // one bay is drawn into the shadow map; every other bay looks at the same place in it
  const DARK = CN.SHADE + `
  #ifdef CINE
  float dark(vec3 W, vec3 n){ W.z += 4. * bay(W.z); vec4 q = uLM * vec4(W + n * .03, 1.); vec2 c = q.xy / q.w * .5 + .5, e = abs(c - .5); if (max(e.x, e.y) > .497) return 1.; float z = q.z / q.w * .5 + .5, a = ign(gl_FragCoord.xy) * 6.2832, s = 0.; for (int i = 0; i < 9; i++) s += textureLod(uSM, vec3(c + disk(i, 9., a) * .0048, z), 0.); return s / 9.; }
  #endif
  `;
  const MESHV = `layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec3 c; layout(location=3) in float m; layout(location=4) in vec2 uv; layout(location=5) in vec4 iA; layout(location=6) in vec4 iB; layout(location=7) in vec4 iC;
  uniform mat3 uR; uniform vec3 uO; out vec3 W, N, C, L; out vec2 U; flat out float Mt;
  void main(){ vec3 q = p, k = n; float s1 = sin(iB.x), c1 = cos(iB.x), s2 = sin(iB.y), c2 = cos(iB.y), s3 = sin(iB.z), c3 = cos(iB.z), s4 = sin(iB.w), c4 = cos(iB.w); mat3 Y = mat3(c4, 0., -s4, 0., 1., 0., s4, 0., c4);
    mat3 T = mat3(c1, 0., -s1, 0., 1., 0., s1, 0., c1) * mat3(1., 0., 0., 0., c2, s2, 0., -s2, c2) * mat3(c3, s3, 0., -s3, c3, 0., 0., 0., 1.) * Y;
    W = uR * (T * q * iA.w + iA.xyz) + uO; N = uR * (T * k); C = m > 1.5 && m < 2.5 ? c * iC.rgb : c; L = p; Mt = m; U = uv; gl_Position = proj(vec3(W.x, W.y * uMir, W.z)); }`;
  const SRC = {
    mesh: [COM + MESHV, COM + DARK + `uniform vec3 uGold, uBand; in vec3 W, N, C, L; in vec2 U; flat in float Mt; out vec4 o;
    uniform sampler2D uAt;
    float box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
    // a raised moulding along d = 0: the tilt of the wall and the gilding
    vec2 mold(float d, float w){ float k = clamp(d / w, -1., 1.); return vec2(sin(k * 3.1416) * step(abs(d), w), smoothstep(w * .55, w * .4, abs(d))); }
    // a carving from the height picture: x its height, y the shade in its hollows; n is bent to follow it
    vec2 relief(inout vec3 n, vec2 uv, vec3 W, float dz, float k){ vec3 p1 = dFdx(W), p2 = dFdy(W), q2 = cross(p2, n), q1 = cross(n, p1); vec2 u1 = dFdx(uv), u2 = dFdy(uv); float lod = clamp(log2(dz * .42), 0., 6.); vec2 e = vec2(1. / 1536., 1. / 2304.) * exp2(lod) * .8;
      float h = textureLod(uAt, uv, lod).r, hu = (textureLod(uAt, uv + vec2(e.x, 0.), lod).r - textureLod(uAt, uv - vec2(e.x, 0.), lod).r) / (2. * e.x), hv = (textureLod(uAt, uv + vec2(0., e.y), lod).r - textureLod(uAt, uv - vec2(0., e.y), lod).r) / (2. * e.y), det = dot(p1, q2);
      vec3 gr = (q2 * (hu * u1.x + hv * u1.y) + q1 * (hu * u2.x + hv * u2.y)) / (abs(det) < 1e-12 ? 1e-12 : det); float m = length(gr) * k; n = normalize(n - gr * k * min(1., 1.6 / max(m, 1e-4))); return vec2(h, 1. - .55 * clamp(textureLod(uAt, uv, lod + 3.5).r * 1.25 - h, 0., 1.)); }
    void main(){ if (uMir < 0. && (W.y < 0. || W.z > 5.9)) discard; vec3 cp = vec3(uCP.x, uCP.y * uMir, uCP.z), V = normalize(cp - W), n = normalize(N), c; if (dot(n, V) < 0.) n = -n;
      float dz = length(cp - W), gd = 0., oc = 1., ro = .55, wr = .25, f0 = .035, fw = dz * .0022; vec3 A = C, em = vec3(0.); vec2 bw = fwidth(W.xz) + .001;
      if (Mt < .5) { // the side wall: a window, panels under and beside it
        float z = mod(W.z, 4.) - 2., d = win(W.y, W.z); vec2 m1 = mold(d - .09, .05 + fw), m2 = mold(box(vec2(z, W.y - .58), vec2(.72, .26), .02), .03 + fw), m3 = mold(box(vec2(abs(z) - 1.36, W.y - 2.3), vec2(.2, 1.95), .02), .03 + fw); gd = max(m1.y, max(m2.y, m3.y)); n.y += (m1.x + m2.x) * .35; n = normalize(n);
        if (d < 0.) { float b = min(abs(z), min(abs(W.y - 3.1), abs(W.y - 2.08))) - .022, k = smoothstep(-fw, fw, b); A = mix(A, vec3(0.), k); em = uSky * Q(1., 1.35) * (.72 + .28 * smoothstep(1., 4., W.y)) * k; gd = 1. - k; } }
      else if (Mt < 1.5) gd = 1.;
      else if (Mt < 2.5) { wr = .55; ro = .5; }
      else if (Mt < 3.5) { wr = .4; ro = .42; if (Mt > 3.1) { vec2 q = vec2(W.z, abs(W.x) + W.y) * 17.; float a = noise(q), b = noise(q * 2.3 + 7.); A *= .3 + .95 * smoothstep(.25, .8, a * .6 + b * .4); n = normalize(n + vec3(a - .5, 0., b - .5) * 1.1); } else A *= 1. - .25 * smoothstep(.06, .0, abs(U.y - .5)); }
      else if (Mt < 4.5) { float vn = abs(noise(W.zy * 1.1 + W.x + 2.5 * noise(W.xy * .9 + W.z)) - .5); A *= .95 + .07 * noise(W.xy * vec2(3., 1.4) + W.z * 2.) - .07 * smoothstep(.04, 0., vn); ro = .45;
        if (W.z < 5.6 && W.y > 2.96) { if (abs(N.z) > .9) { // across the hall: a panel in gold lines, a crest over the point, a frieze under the ceiling
            gd = max(mold(box(vec2(W.x, W.y - 4.2), vec2(1.98, 1.28), .02), .022 + fw).y, mold(box(vec2(W.x, W.y - 4.2), vec2(1.9, 1.2), .02), .011 + fw).y * .7); vec2 p = vec2(W.x / .46 + .5, (W.y - 5.02) / .34), h = vec2(0., 1.); float fy = (W.y - 5.6) / .42;
            if (fy > 0. && fy < 1.) h = relief(n, vec2(.5 + .5 * clamp(fract(W.x / 1.6 + .5), .002, .998), mix(5. / 18., 4. / 9., fy)), W, dz, .05); else if (p.x > 0. && p.x < 1. && p.y > 0. && p.y < 1.) h = relief(n, vec2(.5 + .5 * p.x, mix(4. / 9., 2. / 3., p.y)), W, dz, .04); gd = max(gd, smoothstep(.12, .4, h.x)); oc = h.y; }
          else if (abs(N.x) > .9) { float z = mod(W.z, 4.) - 2.; gd = mold(box(vec2(z, W.y - 4.3), vec2(1.72, 1.2), .02), .02 + fw).y; } } }
      else if (Mt < 5.5) { // the door: everything on it is carved
        vec2 h = relief(n, vec2(L.x / 2.6, L.y / 4.7), W, dz, .034); gd = smoothstep(.14, .5, h.x) * .62; oc = h.y; A *= oc * (.97 + .05 * noise(L.xy * vec2(9., 1.5))); ro = .32; }
      else if (Mt < 6.5) { em = mix(vec3(1., .62, .22), vec3(1., .9, .62), smoothstep(1., .1, U.x)) * Q(1.5, 4.2); A = vec3(0.); }
      else if (Mt < 7.5) { wr = .45; ro = .7; }
      else if (Mt < 8.5) { vec2 q = vec2(mod(W.x + .825, 1.65) - .825, mod(W.z, 4. / 3.) - 2. / 3.), m1 = mold(box(q, vec2(.66, .5), .03), .05), m2 = mold(box(q, vec2(.5, .34), .03), .025); gd = max(m1.y, m2.y); n.x += (m1.x + m2.x) * .4; n = normalize(n); }
      else if (Mt < 9.5) { wr = .6; em = uWarm * .55 * smoothstep(.2, 1., U.x) * (.4 + uLit); }
      else if (Mt < 10.5) { vec2 q = W.xz; float vn = abs(noise(q * .9 + 3. * noise(q * .7)) - .5), v2 = abs(noise(q * 2.3 + 2. * noise(q * 1.9) + 9.) - .5); A *= 1. - .16 * smoothstep(.05, .0, vn) - .07 * smoothstep(.04, .0, v2); ro = .14; f0 = .05;
        if (W.z < 6.) { float s = min(abs(W.z - 5.15) - .1, abs(abs(q.x) - 2.2) - 1.2); A = mix(A, uBand * (.8 + .5 * smoothstep(.06, 0., vn)), smoothstep(bw.y, -bw.y, abs(W.z - 5.15) - .11)); vec2 t = abs(fract(vec2(q.x / 2.2 + .5, q.y / 2.)) - .5); A *= 1. - .2 * smoothstep(.495, .5, max(t.x, t.y)); }
        else { vec2 t = abs(fract(q / 1.5 + vec2(.5, .2)) - .5); A = mix(A * (1. - .2 * smoothstep(.494, .5, max(t.x, t.y))), uBand, .7 * smoothstep(.8, .815, t.x + t.y)); } }
      else if (Mt < 11.5) { // the wall outside: corner scrolls and the crest over the door, tall panels beside the frame
        float x = abs(W.x); vec2 p = vec2((x - .72) / 1.04, (W.y - 4.5) / 1.04), q = vec2(W.x / .9 + .5, (W.y - 4.86) / .6), h = vec2(0., 1.), m = mold(box(vec2(x - 3.3, W.y - 3.1), vec2(.85, 2.6), .02), .05 + fw); n.x += m.x * .4; n = normalize(n);
        if (q.x > 0. && q.x < 1. && q.y > 0. && q.y < 1.) h = relief(n, vec2(.5 + .5 * q.x, mix(4. / 9., 2. / 3., q.y)), W, dz, .05); else if (p.x > 0. && p.x < 1. && p.y > 0. && p.y < 1.) { vec2 u = vec2(.5 + .5 * p.x, mix(2. / 3., 1., p.y)); h = relief(n, u, vec3(x, W.yz), dz, .045); if (W.x < 0.) n.x = -n.x; } gd = smoothstep(.12, .5, h.x) * .62; oc = h.y; A *= oc * (.95 + .08 * noise(W.xy * 2.)); }
      else if (Mt < 12.5) { float k = W.y > 2.88 ? length(vec2(W.x, W.y - 2.88)) : abs(W.x); em = (uWarm * .5 + uFog * .4) * uEnd * Q(.62, .6) * (smoothstep(1.05, .2, k) * smoothstep(5., 1., W.y) + .5 * exp(-max(k - .9, 0.) * 1.4)); }
      else if (Mt < 13.5) { vec2 h = relief(n, vec2(.5 + .25 * clamp(fract(U.y * 4.), .01, .99), mix(1. / 18., 5. / 18., clamp(U.x, .02, .98))), W, dz, .05); oc = h.y; A *= mix(.8, 1.1, smoothstep(.1, .8, h.x)); }
      else { wr = .5; }
      float nv = clamp(dot(n, V), 0., 1.), sun = sunp(W), dk = 1.;
  #ifdef CINE
      if (sun > .01 && uMir > 0. && dot(n, LD) > -.6) dk = dark(W, n);
  #endif
      float sl = sun * dk; vec3 li = lit(W, n, wr, sl); c = A * li * oc + em;
      if (Mt > 1.5 && Mt < 3.5) { c += A * A * uKey * sun * mix(dk, 1., .35) * max(-dot(n, LD), 0.) * .55; c += A * pow(1. - nv, 3.) * uAmb * (Mt < 2.5 ? .22 : .05); float fr = max(nv, 0.) * (.35 + .65 * nv); if (W.z > 6.) c += A * (uOut * .75 + uWarm * (.16 + .5 * uOpen)) * (Mt < 2.5 ? fr * 1.3 : .25); else c += A * (uAmb + .12 * uSky) * fr * (Mt < 2.5 ? .56 : .16); }
      if (Mt > 6.5 && Mt < 7.5) c += A * pow(1. - nv, 2.5) * uAmb * .5;
      vec3 au = uGold * (envg(reflect(-V, n), W) * .95 + li * .3); c = mix(c, au * oc, gd);
      if (Mt > 9.5 && Mt < 10.5 && W.z < 5.9) { float F = .05 + .95 * pow(1. - nv, 4.); c += uWarm * uEnd * F * smoothstep(1., 0., abs(W.x)) * exp(W.z * .02) * .5; c *= mix(.72, 1., smoothstep(2.4, .9, abs(W.x))); }
  #ifdef CINE
      if (W.z > 5.6) for (int k = 0; k < 2; k++) { vec3 l = vec3(k == 0 ? -1.6 : 1.6, 1.25, 6.95) - W; float d = dot(l, l); c += min(uWarm * 2.6 / (1. + d * 1.5) * ggx(n, V, l * inversesqrt(d), Mt > 9.5 && Mt < 10.5 ? .2 : max(mix(ro, .3, gd), .25), mix(vec3(f0), uGold, gd)), vec3(1.6)) * oc; }
      vec3 ff = mix(vec3(f0), uGold, gd); float rr = mix(ro, .26, gd); c += min(uKey * 2. * sl * ggx(n, V, LD, rr, ff), vec3(2.5)); if (W.z < 5.9) { vec3 l = vec3(0., 4.1, -4. * bay(W.z) - 2.) - W; float d = dot(l, l); c += min(uWarm * uLit * 3. / (1. + d * .2) * ggx(n, V, l * inversesqrt(d), max(rr, .3), ff), vec3(2.)); }
  #endif
      c = air(c, dz, W.z); o = Q(vec4(outc(c), 1.), vec4(clamp(c, 0., 12.), dz)); }`],
    // the names: the edges of the letters are bent from the soft picture of them
    text: [COM + `uniform vec3 uO; uniform float uW; out vec2 U; out vec3 W; void main(){ U = vec2(gl_VertexID & 1, gl_VertexID >> 1); W = uO + vec3((U - .5) * uW, 0.); gl_Position = proj(W); }`, COM + `in vec2 U; in vec3 W; out vec4 o; uniform sampler2D uTx; uniform float uA, uD, uNk; uniform vec3 uGold, uInk; float h(vec2 p){ return textureLod(uTx, p, 1.).a * .45 + textureLod(uTx, p, 2.5).a * .55; }
    void main(){ float a = texture(uTx, U).a, sw = uA * 1.5 - .25, at = U.x * .8 + .2 * (1. - U.y), rv = smoothstep(sw, sw - .25, at); a = smoothstep(.35, .62, a) * rv; float sh = textureLod(uTx, U + vec2(-.006, .008), 3.).a * rv * .5, hl = smoothstep(.0, .30, textureLod(uTx, U, 4.6).a * .6 + textureLod(uTx, U, 3.4).a * .5) * .62 * rv, e = .0022; if (uD < .001) sh = max(sh, hl); if (max(a, sh) < .01) discard;
      vec2 g = vec2(h(U + vec2(e, 0.)) - h(U - vec2(e, 0.)), h(U + vec2(0., e)) - h(U - vec2(0., e))); vec3 n = normalize(vec3(-g * 2.3, 1.)), V = normalize(uCP - W), r = reflect(-V, n); float b = .5 + .5 * sin(r.x * 3.2 + r.y * 2.6 + U.x * 2.2 - U.y * 2. + uT * .3), up = dot(n, normalize(vec3(-.5, .72, .48))), dp = smoothstep(.35, .95, h(U));
      vec3 c = mix(uInk * .42, uGold * uNk, smoothstep(-.35, .6, up)) * (.45 + .55 * dp); c += uGold * vec3(1., .98, 1.1) * (.3 * smoothstep(.55, .95, up) + .22 * pow(b, 4.)); c += vec3(1., .86, .56) * .8 * pow(max(up, 0.), 18.); c += vec3(1., .86, .55) * smoothstep(.16, .0, abs(at - sw + .12)) * step(uA, .995) * 2.2;
      c = mix(uInk * .16, c, a); if (uD > 0.) { if (a < .3) discard; o = vec4(0., 0., 0., uD); return; } float al = max(a, sh * .9); o = vec4(Q(outc(c), c) * al, al); }`],
    // light that pours from the top of the door, and mist over the floor outside
    fan: [COM + `out vec3 W; void main(){ vec2 u = vec2(gl_VertexID & 1, gl_VertexID >> 1); W = vec3((u.x - .5) * 6., u.y * 5.4, 6.1); gl_Position = proj(W); }`, COM + `uniform float uA; in vec3 W; out vec4 o; void main(){ vec2 p = vec2(W.x, 4.75 - W.y); float d = length(p), a = atan(p.x, p.y), r = noise(vec2(a * 9. + 4., uT * .25)) * .6 + noise(vec2(a * 23., 7. - uT * .3)) * .4; r = pow(smoothstep(.25, .85, r), 1.6); float k = r * exp(-d * .42) * smoothstep(1.5, .5, abs(a)) * smoothstep(0., .9, W.y) * 1.15 + .9 * exp(-d * d * 1.5) + .3 * exp(-d * .8); k *= smoothstep(3., 1.9, abs(W.x)) * smoothstep(.35 + 5. * uOpen, 2. * uOpen, abs(W.x)) * smoothstep(.4, 4., uCP.z - W.z) * smoothstep(5.4, 5., W.y); o = vec4(mix(uWarm, vec3(1., .93, .78), .6) * k * uA * Q(.8, 1.), 0.); }`],
    mist: [COM + `out vec3 W; out vec3 v; void main(){ vec2 u = vec2(gl_VertexID & 1, gl_VertexID >> 1); float i = float(gl_InstanceID), s = mod(i, 2.) * 2. - 1.; vec3 c = vec3(s * (.55 + fract(i * .37) * 1.1) + .3 * sin(uT * .13 + i * 2.), .34, 6.5 + i * .55); v = vec3(u * 2. - 1., i); W = c + vec3(v.x * 1.7, v.y * .5, 0.); gl_Position = proj(W); }`, COM + `uniform float uA; in vec3 W; in vec3 v; out vec4 o; void main(){ vec2 p = v.xy * vec2(1.6, 1.) + vec2(v.z * 3.7 + uT * .06, -uT * .04); float n = noise(p * 1.7) * .5 + noise(p * 3.9 + 5.) * .3 + noise(p * 8.3) * .2, r = length(v.xy * vec2(1., .95)); float a = smoothstep(1., .15, r + (n - .5) * .9) * smoothstep(.0, .22, W.y) * smoothstep(.5, 2.6, uCP.z - W.z) * .62 * uA; vec3 c = lit(vec3(W.x, W.y + .25, W.z), vec3(0., .8, .6), .8, 0.) * (.75 + .5 * n); o = vec4(Q(outc(c), c) * a, a); }`],
    // sheets of lit dust between the window and the floor
    ray: [COM + `layout(location=0) in float id; out vec3 W; out vec2 U; void main(){ U = vec2(gl_VertexID & 1, gl_VertexID >> 1); float b = floor(id / 4.), k = mod(id, 4.), z = -4. * b + 2. + (k + .5) / 4. * 1.36 - .68; W = vec3(3.88, mix(1.1, 3.75, U.y), z) - LD * U.x * 7.6; gl_Position = proj(W); }`, COM + `in vec3 W; in vec2 U; out vec4 o; void main(){ if (W.y < 0.) discard; float a = smoothstep(0., .2, U.y) * smoothstep(1., .8, U.y) * smoothstep(1., .35, U.x) * smoothstep(0., .06, U.x), d = length(uCP - W); a *= .55 + .75 * noise(vec2(W.y * 1.7 - uT * .05, W.x * 1.1 + W.z + uT * .07)); a *= smoothstep(1., 3.2, d) * exp(-d * .035); o = vec4((uKey + uSky * .12) * a * Q(.034, .034), 0.); }`],
    glow: [COM + `layout(location=0) in vec4 iP; layout(location=1) in vec4 iC; out vec2 v; out vec3 c; void main(){ v = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; vec4 q = proj(vec3(iP.x, iP.y * uMir, iP.z)); q.xy += v * iP.w * uF; c = iC.rgb * iC.a * exp(-max(q.w - 6., 0.) * .02); gl_Position = q; }`, `#version 300 es
    precision highp float; in vec2 v; in vec3 c; out vec4 o; void main(){ float r = length(v), a = pow(max(0., 1. - r), 2.6); if (a < .004) discard; o = vec4(c * a, 0.); }`]
  };
  SRC.sh = [(COM + MESHV).replace('uniform mat3 uR;', 'uniform mat4 uLM; uniform mat3 uR;').replace('gl_Position = proj(vec3(W.x, W.y * uMir, W.z)); }', 'gl_Position = uLM * vec4(W, 1.); }'), CN.CAST[1]];
  const MID = [0, 2, -2], SUNL = { at: MID.map((x, i) => x + LD[i] * 40), to: MID, tan: .105, near: 34, far: 46, size: 1 };

  // the colours: «a» in daylight, «b» by candlelight
  function theme(tpl) {
    const L = tpl.lux.bahw, hour = q => ({ key: lin(q.key).map(x => x * (q.sun == null ? 2 : q.sun)), amb: lin(q.amb).map(x => x * (q.fill || 1)), fog: lin(q.fog), sky: lin(q.sky).map(x => x * (q.shine || 1)), lit: q.lit, end: q.end });
    return { c: Object.assign({ wall: '#E8CBA8', stone: '#F1DABD', stone2: '#FAEBD6', floor: '#F8ECDC', band: '#7A5230', gold: '#CD9C56', name: '#D9A24A', door: '#F6E9D8', out: '#EADBCB', leaf: '#3F5C2C', rose: ['#FFFFFF', '#FFF9EC', '#FFF1DC'] }, L.c), a: hour(L.a), b: hour(L.b), out: lin(L.out || '#9C9098'), warm: lin(L.warm || '#FFCB94'), ink: lin(L.ink || '#5A3B1E'), dark: !!tpl.dark };
  }
  // the two names for the middle of the wreath, letters and nothing else
  function names(text, font, latin) {
    const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = g.strokeStyle = '#fff'; g.lineJoin = 'round';
    const L = text.split(' & '), rows = L.length > 1 ? [L[0], '&', L[1]] : [text]; let y = rows.length > 1 ? 262 : 490; g.direction = latin ? 'ltr' : 'rtl'; const fit = t => { g.font = `270px "${font}", serif`; return 270 * Math.min(1, 900 / g.measureText(t).width); }, Z = Math.max(Math.min(...rows.filter(t => t !== '&').map(fit)), 120);
    rows.forEach(t => { const amp = t === '&', z = amp ? 140 : Math.min(fit(t), Z * 1.25); g.font = amp ? '600 140px "Cormorant Garamond", serif' : `${z}px "${font}", serif`; g.lineWidth = amp ? 2 : 7; g.fillText(t, 512, y); g.strokeText(t, 512, y); y += 238; }); return c;
  }

  // create(host, {theme, names(), tick}) draws the palace.
  // o.tick(S, now, {asp}) sets S.cam { x, y, z, yaw, pitch, dist, hv, sx, sy }, S.day (0 daylight .. 1 candlelight), S.door (0 shut .. 1 open),
  // S.wr (how much of the wreath has gathered), S.nm (the names in it). S.joy(k): petals fly from the wreath.
  function create(host, o) {
    const th = o.theme, S = { cam: { x: 0, y: EY, z: W1, yaw: 0, pitch: 0, dist: 6, hv: .42, sx: 0, sy: 0 }, day: 0, door: 1, wr: 1, nm: 1, bu: 9, E: 0, wz: W1, fan: 0, fly: 0, calm: 0, joy(k) { S.E = 1; if (S.bu > 1.4 || k > 1) S.bu = 0; } };
    let gl, PR, G, TX = {}, last = 0, RG = null; const small = matchMedia('(pointer:coarse)').matches || innerWidth < 600, BUF = {}, ID = rz(0), RC = th.c.rose.map(lin), NP = small ? 46 : 70, NX = 56, NF = 14, NW = [13, 14, 74, 42];
    const GOLD = lin(th.c.gold).map((x, i) => x * [1.25, 1.2, 1.1][i]), BAND = lin(th.c.band), NMG = lin(th.c.name || th.c.gold).map((x, i) => x * [1.25, 1.2, 1.1][i]);
    const r = rnd(77), PT = Array.from({ length: NP }, () => [r(), r(), r(), r(), r(), r()]), BT = Array.from({ length: NX }, () => [r(), r(), r(), r(), r()]);
    // the wreath: where each flower ends up and where it comes from
    const wr = (n, rad, s0, s1, d, jit) => Array.from({ length: n }, (_, i) => { const a = (i + (r() - .5) * jit) / n * TAU, q = WR + (r() - .5) * rad; return { a, q, s: lerp(s0, s1, r()), z: (r() - .4) * d, w: r() * 6, t: (r() - .5) * .9, f: [1.5 + r() * .7, -.9 + r() * 1.3, -1.2 + r() * 1.6], k: .86 * ((a / TAU + 1.1) % 1) + .14 * r(), c: RC[Math.floor(r() * RC.length)] }; });
    const WREATH = [wr(NW[0], .12, .112, .145, .1, .9), wr(NW[1], .26, .05, .07, .16, 1.6), wr(NW[2], .3, .068, .1, .2, 2.4), wr(NW[3], .07, .3, .46, .06, 1)];
    function init(g, programs) {
      gl = g; PR = programs; RG = o.plain ? null : CN.rig(gl, SRC); G = build(th); Object.keys(G).forEach(k => { G[k] = SC.upload(gl, G[k], [3, 3, 3, 1, 2]); });
      // a buffer of places; it is attached to a mesh when that is drawn
      const buf = (k, data, dyn) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); BUF[k] = { b, n: data.length / 12, a: data }; };
      const q = rnd(5), A = [], B = [], D = [], tint = () => RC[Math.floor(q() * RC.length)], F = L => new Float32Array([].concat(...L));
      const FL = [], JA = [], mix = L => { for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(q() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
      [-1, 1].forEach(s => {
        const face = () => -s * (.75 + .7 * (q() - .5) * 2);
        for (let i = 0; i < 165; i++) { const k = Math.pow(q(), .9), x = 1.04 + 1.5 * k, z = -GAP * (i + q()) / 165; A.push([s * (x + .03 * q()), heap(x, z) + .02 + .05 * q(), z, .105 + .07 * q(), face(), .7 + .65 * (1 - k * .5) * (.6 + .5 * q()), 0, q() * 6, ...tint(), 1]); }
        for (let i = 0; i < 40; i++) { const k = q(), x = 1.02 + 1.3 * k, z = -GAP * (i + q()) / 40; JA.push([s * x, heap(x, z) + .09 + .06 * q(), z, .05 + .025 * q(), face(), .5 + .7 * q(), 0, q() * 6, 1, 1, 1, 1]); B.push([s * x, heap(x, z) - .13, z, .24 + .16 * q(), face(), .4 + .8 * q(), 0, q() * 6, 1, 1, 1, 1]); }
        for (let i = 0; i < 16; i++) { const x = 1 + 1.3 * q(), z = -GAP * (i + q()) / 16; B.push([s * x, heap(x, z) - .08, z, .24 + .14 * q(), face(), .2 + .4 * q(), 0, q() * 6, 1, 1, 1, 1]); }
        // the climbers on the columns
        for (let i = 0; i < 44; i++) { const t = i / 44, y = .75 + 2.05 * t, a = q() * 2 - 1, R = .24 + .16 * q() * (1 - t * .5), x = AR + .22 - R * Math.cos(a * 1.5), z = R * Math.sin(a * 1.5) + .05; i % 3 ? B.push([s * x, y - .08, z + .02, .24 + .18 * q(), -s * (.5 + q()), .5 + .9 * q(), (q() - .5) * 2, q() * 6, 1, 1, 1, 1]) : 0; if (i % 2) A.push([s * (x - .05), y, z + .07, .07 + .045 * q(), -s * (.35 + .7 * q()), 1 + .4 * q(), 0, q() * 6, ...tint(), 1]); else if (i % 4 === 0) JA.push([s * (x - .06), y, z + .08, .05 + .025 * q(), -s * (.4 + .6 * q()), 1.2, 0, q() * 6, 1, 1, 1, 1]); }
        D.push([s * .98, 0, -2, .9, 1, 0, 0, 0, 1, 1, 1, 1]);
      });
      for (let i = 0; i < 16; i++) FL.push([(q() - .5) * 1.9, .012, -GAP * q(), .05 + .035 * q(), q() * 6, (q() - .5) * .2, 0, 0, ...tint(), 1]);
      mix(A); buf('ja', F(mix(JA))); buf('fl', F(FL));
      buf('flo', F(A)); buf('spr', F(mix(B))); buf('can', F(D));
      // the flowers round the seat, and outside round the door
      const kr = [], ks = [], fo = [];
      for (let i = 0; i < 90; i++) { const x = (q() - .5) * 1.9, k = q(); kr.push([x, 1.02 + .5 * k * (1 - x * x), KZ - .28 + .26 * (1 - k), .075 + .05 * q(), (q() - .5) * 1.6, .5 + .9 * (1 - k), 0, q() * 6, ...tint(), 1]); if (i % 2) ks.push([x * 1.1, .98 + .35 * k, KZ - .3, .26 + .2 * q(), (q() - .5) * 2, .7, (q() - .5) * 1.5, 0, 1, 1, 1, 1]); }
      for (let i = 0; i < 80; i++) { const s = i % 2 ? 1 : -1, x = s * (.95 + 1.5 * q()), k = q(); kr.push([x, .2 + .6 * k, KZ + .9 - .6 * k + .3 * q(), .08 + .06 * q(), (q() - .5), .8, 0, 0, ...tint(), 1]); if (i % 2) ks.push([x, .15 + .4 * k, KZ + .8 - .5 * k, .3 + .2 * q(), q() * 6, .6, 0, 0, 1, 1, 1, 1]); }
      // outside: vines from the corners and down the sides, pots, and roses near the camera
      const vine = (n, f, sp) => { for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, [x, y, z] = f(q(), q(), q()); fo.push([s * (x - .04), y, z + .16, (.085 + .05 * q()), -s * (.1 + .8 * q()), .9 + .5 * q(), 0, q() * 6, ...tint(), 1]); for (let j = 0; j < sp; j++) { const [a, b, c] = f(q(), q(), q()); fs.push([s * a, b, c - .06, .3 + .22 * q(), -s * q() * .9, .8 + .7 * q(), s * (1.2 + 2 * q()), q() * 6, 1, 1, 1, 1]); } } }, fs = [];
      vine(84, (a, b, c) => { const k = a * a; return [2.1 - 1.25 * k, 6.35 - .45 * k - 1.75 * b * (1 - k), DZ + .75 + .5 * c]; }, 4); vine(48, (a, b, c) => [2.15 - .6 * a * (1 - Math.abs(b - .6)), 2 + 2.1 * b, DZ + .5 + .4 * c], 5);
      vine(26, (a, b, c) => { const w = a * TAU, R = .36 * Math.sqrt(b); return [1.98 + R * Math.cos(w), 1.5 + .42 * (1 - b) + .1 * c, DZ + .6 + R * Math.sin(w)]; }, 3); vine(18, (a, b, c) => [1.12 - .42 * a * (1 - b * .7), .12 + .66 * b, 10.2 + .5 * c], 2);
      const fp = []; for (let i = 0; i < 60; i++) fp.push([(q() - .5) * 3.6, .012, 6.3 + 6.5 * q(), .05 + .035 * q(), q() * 6, (q() - .5) * .25, 0, 0, ...tint(), 1]);
      buf('kr', F(kr)); buf('ks', F(ks)); buf('or', F(fo.filter(p => p[1] > -1))); buf('os', F(fs)); buf('fp', F(fp)); buf('st', F([-1, 1].map(s => [s * 1.6, 0, DZ + .6, .8, s, 0, 0, 0, 1, 1, 1, 1]))); buf('fly', new Float32Array(NF * 12), true);
      NW.forEach((n, i) => buf('w' + i, new Float32Array(n * 12), true)); buf('bit', new Float32Array((NP + NX) * 12), true);
      { const va = gl.createVertexArray(), b = gl.createBuffer(), n = 230; gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, n * 32, gl.DYNAMIC_DRAW); [0, 1].forEach(l => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 32, l * 16); gl.vertexAttribDivisor(l, 1); }); BUF.glow = { va, b, n, a: new Float32Array(n * 8) }; }
      { const va = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(Array.from({ length: 40 }, (_, i) => i)), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 1, gl.FLOAT, false, 4, 0); gl.vertexAttribDivisor(0, 1); gl.bindVertexArray(null); BUF.ray = { va }; }
      { const f = o.names ? o.names() : names('', 'serif'), par = (k, v) => gl.texParameteri(gl.TEXTURE_2D, k, v); TX.tx = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TX.tx); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, f); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); par(gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); par(gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); par(gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        const A = window.WaadBahwArt.atlas(small ? 1024 : 1536); TX.at = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, TX.at); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, A); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); par(gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); par(gl.TEXTURE_MAG_FILTER, gl.LINEAR); par(gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); par(gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.activeTexture(gl.TEXTURE0); }
    }
    const mix3 = (a, b, t) => a.map((x, i) => lerp(x, b[i], t));
    function draw(now, v) {
      if (!(RG && RG.state < 2 && RG.ready())) return paint(now, v, false);
      if (RG.fresh) { paint(now, v, false); RG.keep(v.W, v.H); }
      paint(now, v, true);
    }
    function paint(now, v, film) {
      const { px, rm } = v, WZ = S.wz; let { W, H } = v; const t = rm ? 5 : now / 1000, dt = Math.min(.05, last ? Math.max(0, now / 1000 - last) : .016), asp = W / H; last = now / 1000; if (o.tick) o.tick(S, now, { asp });
      if (film) { const z = RG.size(W, H); if (!z) return paint(now, v, false); [W, H] = z; }
      const c = S.cam, CR = ry(c.yaw + px * .03), off = app(CR, [0, 0, c.dist]), CP = [c.x + off[0], c.y, c.z + off[2]], fy = 1 / c.hv, d = S.day; S.E = Math.max(0, S.E - dt * .6); S.bu += dt;
      const Q = { key: mix3(th.a.key, th.b.key, d), amb: mix3(th.a.amb, th.b.amb, d), fog: mix3(th.a.fog, th.b.fog, d), sky: mix3(th.a.sky, th.b.sky, d), lit: lerp(th.a.lit, th.b.lit, d), end: lerp(th.a.end, th.b.end, d) }, outside = CP[2] > DZ - .05, open = clamp(S.door, 0, 1), inside = open > .01 || !outside;

      // the wreath gathers: every flower comes in on a turn of its own
      const put = (a, i, v) => a.set(v, i * 12);
      if (S.wr > .004) WREATH.forEach((L, j) => {
        const a = BUF['w' + j].a;
        L.forEach((f, i) => { const k = sm(0, 1, clamp(S.wr * 3.4 - f.k * 2.4, 0, 1)), m = 1 - k, sp = f.a - m * 1.2, R = f.q * (1 + m * .35), br = rm ? 0 : .007 * Math.sin(t * .9 + f.a * 3), x = R * Math.cos(sp) + m * m * f.f[0], y = WY + R * Math.sin(sp) + m * m * f.f[1] + br, z = WZ + f.z + m * f.f[2], s = f.s * Math.min(1, k * 2.4); put(a, i, j === 3 ? [x, y, z - .05, s, 0, 0, sp + PI / 2 + f.t * .55, 0, 1, 1, 1, 1] : [x, y, z + [.06, .03, .03][j], s, f.t * .9 + m * 5, 1.42 + f.t * (j ? .9 : .35), 0, f.w + m * 4, ...(j === 2 ? [1, 1, 1] : f.c), 1]); });
        gl.bindBuffer(gl.ARRAY_BUFFER, BUF['w' + j].b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, a);
      });
      if (S.fly > 0 && S.fly < 1) { const a = BUF.fly.a; for (let i = 0; i < NF; i++) { const q = BT[i], k = clamp(S.fly * 1.9 - q[0] * .9, 0, 1); put(a, i, [(q[1] - .5) * (.5 + 2.6 * k), 1.1 + 1.9 * q[2] + .5 * Math.sin(k * 3) - .7 * k * k, 4.4 + 10 * k, (.07 + .05 * q[3]) * Math.min(1, k * 8), (i % 5 - 2) * .25 + k, 1.2 + .5 * Math.sin(i + k * 4), k * 2, 0, ...RC[i % RC.length], 1]); } gl.bindBuffer(gl.ARRAY_BUFFER, BUF.fly.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, a); }
      const cz = outside ? DZ + 3 : CP[2] - 3.4, B = BUF.bit.a;
      PT.forEach((q, i) => { const T = t * (.1 + .07 * q[3]), y = 4.6 - ((q[1] * 5 + T * 3) % 5), on = y < .02; put(B, i, [(q[0] * 2 - 1) * 2.4 + .25 * Math.sin(t * .6 + i), Math.max(.012, y), cz + (q[2] - .5) * (outside ? 5 : 7), .042 + .03 * q[4], i + t * (on ? 0 : .7), on ? 0 : Math.sin(t * 1.1 + i) * 1.1, on ? 0 : Math.cos(t * .9 + i * 2) * .9, 0, ...RC[i % RC.length], 1]); });
      const hd = S.wr > .01 && S.wr < .99, HD = TAU * (clamp(S.wr * 1.25, 0, 1) - .1);
      BT.forEach((q, i) => {
        if (hd) { const a = HD - q[0] * 1.5 + .25, R = WR + (q[1] - .45) * .55 + .05 * Math.sin(t * 2 + i), k = Math.sin(Math.min(1, S.wr * 4) * PI / 2) * Math.min(1, (1 - S.wr) * 5); return put(B, NP + i, [R * Math.cos(a), WY + R * Math.sin(a), WZ + .1 + (q[2] - .4) * .5, (.045 + .035 * q[3]) * k, i + t * 2, Math.sin(t * 2.2 + i) * 1.4, Math.cos(t * 1.7 + i), 0, ...RC[i % RC.length], 1]); }
        const u = S.bu - q[4] * .15, live = u > 0 && u < 4.5 && !rm, a = q[0] * TAU, w = Math.max(0, u), dr = (1 - Math.exp(-w * 1.6)) / 1.6, v = .6 + 1.9 * q[1], y = Math.max(.012, WY + WR * Math.sin(a) * .9 + Math.sin(a) * v * dr * .7 + .7 * dr - .21 * w * w); put(B, NP + i, [Math.cos(a) * (WR + v * dr), y, WZ + .1 + (q[2] - .2) * 2.2 * dr, live ? (.05 + .04 * q[3]) * Math.min(1, u * 5) * Math.min(1, 4.5 - u) : 0, i + w * 2, Math.sin(w * 3 + i) * 1.3, Math.cos(w * 2.4 + i), 0, ...RC[i % RC.length], 1]); });
      gl.bindBuffer(gl.ARRAY_BUFFER, BUF.bit.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, B);

      // lights: candles, chandeliers, dust in the sun, the brightness behind the opening door
      const GL = BUF.glow.a, WM = th.warm; let ng = 0; const glow = (x, y, z, s, col, k) => { if (film) k *= .75; if (ng < BUF.glow.n && k > .004 && z < CP[2] - .2) GL.set([x, y, z, s, col[0], col[1], col[2], k], ng++ * 8); }, fl = i => rm ? 1 : .9 + .1 * Math.sin(t * 8 + i * 5) * Math.sin(t * 5.1 + i * 2);
      const b0 = Math.max(-1, Math.floor(-CP[2] / GAP));
      if (inside) for (let b = b0; b < NB - 1; b++) [-1, 1].forEach(s => glow(s * .99, .33, -GAP * b - 1.97, .3, WM, (.3 + .3 * Q.lit) * fl(b * 4 + s)));
      if (outside) [-1, 1].forEach(s => { glow(s * 1.6, 1.1, DZ + .68, .8, WM, .5 * fl(s)); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .4 - s; glow(s * 1.6 + .216 * Math.cos(a), 1.06, DZ + .6 + .216 * Math.sin(a), .12, WM, .75 * fl(i + s)); } glow(s * 1.6, 1.16, DZ + .62, .12, WM, .75 * fl(s + 3)); });
      if (inside) { glow(0, 2.2, EZ + .4, 2.4, WM, .42 * Q.end); glow(0, 5.1, KZ + .3, .9, WM, .6 * fl(1)); [-1, 1].forEach(s => glow(s * 1.75, 1.98, EZ + .4, .5, WM, .6 * fl(s))); }
      if (outside && open > 0) { const k = Math.sin(Math.min(1, open * 1.5) * PI * .5); glow(0, 4.3, DZ - .5, 1.6, [1, .95, .84], .75 * k); }
      for (let i = 0; i < 46; i++) { const a = i * 2.399, z = cz + ((i * .618) % 1 - .5) * (outside ? 3.6 : 7), x = 1.9 * Math.sin(a + t * .05), y = .4 + ((i * .37) % 1) * 2.9 + .16 * Math.sin(t * .4 + i); glow(x, y, z, .02 + .016 * (i % 3), [1, .84, .55], (outside ? .3 : .75) * Math.pow(.5 + .5 * Math.sin(t * 1.1 + i * 4), 3)); }
      // gold dust over the wreath, thick at its upper right
      if (S.wr > .1 && CP[2] > WZ + .5) for (let i = 0; i < 64; i++) { const a = .75 + 1.9 * Math.sin(i * 2.4) * ((i * .618) % 1) + t * .03, q = WR + .12 + .36 * ((i * .381) % 1) + .03 * Math.sin(i * 7 + t * .5); glow(q * Math.cos(a), WY + q * Math.sin(a), WZ + .12, .016 + .012 * (i % 3), [1, .83, .45], (1 + 1.2 * S.E) * S.wr * Math.pow(.5 + .5 * Math.sin(t * 1.5 + i * 3), 2)); }
      gl.bindBuffer(gl.ARRAY_BUFFER, BUF.glow.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, GL);

      let mir = 1, u; const use = k => {
        const { p, u } = film && RG.PR[k] || PR[k]; gl.useProgram(p); const f3 = (n, x) => u[n] && gl.uniform3fv(u[n], x), f1 = (n, x) => u[n] && gl.uniform1f(u[n], x); f3('uCP', CP); if (u.uCR) gl.uniformMatrix3fv(u.uCR, false, CR); if (u.uAt) gl.uniform1i(u.uAt, 7); if (u.uF) gl.uniform2f(u.uF, fy / asp, fy); if (u.uSh) gl.uniform2f(u.uSh, c.sx, c.sy); f1('uT', t % 4000); f1('uMir', mir);
        f3('uKey', Q.key); f3('uAmb', Q.amb); f3('uWarm', WM); f3('uFog', Q.fog); f3('uSky', Q.sky); f3('uOut', th.out); f1('uLit', Q.lit); f1('uEnd', Q.end); f1('uOpen', open); f3('uGold', GOLD); f3('uBand', BAND); f3('uInk', th.ink); if (film) RG.uniforms(u); return u;
      };
      const one = (u, k, R = ID, O = [0, 0, 0]) => { const g = G[k]; gl.uniformMatrix3fv(u.uR, false, R); gl.uniform3fv(u.uO, O); gl.bindVertexArray(g.va); [5, 6, 7].forEach(l => gl.disableVertexAttribArray(l)); gl.vertexAttrib4f(5, 0, 0, 0, 1); gl.vertexAttrib4f(6, 0, 0, 0, 0); gl.vertexAttrib4f(7, 1, 1, 1, 1); gl.drawElements(gl.TRIANGLES, g.n, gl.UNSIGNED_SHORT, 0); };
      const many = (u, k, b, z = 0, part = 1) => { const g = G[k], q = BUF[b]; gl.uniformMatrix3fv(u.uR, false, ID); gl.uniform3fv(u.uO, [0, 0, z]); gl.bindVertexArray(g.va); gl.bindBuffer(gl.ARRAY_BUFFER, q.b); [5, 6, 7].forEach((l, i) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 48, i * 16); gl.vertexAttribDivisor(l, 1); }); gl.drawElementsInstanced(gl.TRIANGLES, g.n, gl.UNSIGNED_SHORT, 0, Math.ceil(q.n * part)); };
      const hall = (u, lod) => {
        for (let b = b0; b < NB; b++) {
          const z = -GAP * b, far = CP[2] - z; if (lod && far > 9) break; one(u, 'arch', ID, [0, 0, z]); one(u, 'heap', ID, [0, 0, z]);
          const L = Math.min(2, (far > -2.6 && far < 3.4 ? 0 : far < 7 ? 1 : 2) + lod), p = far > 18 ? .4 : far > 11 ? .62 : lod ? .7 : 1; many(u, 'rose' + L, 'flo', z, p); if (far < 18 && !lod) many(u, 'spray', 'spr', z, p); if (far < 13 && !lod) { many(u, 'jas', 'ja', z); many(u, 'bit', 'fl', z); } if (far < 18) many(u, 'cand', 'can', z);
        }
        const kd = CP[2] - KZ; if (!lod || kd < 14) { one(u, 'kosha'); many(u, kd < 9 && !lod ? 'rose1' : 'rose2', 'kr'); if (kd < 22) many(u, 'spray', 'ks'); one(u, 'chand', ID, [0, 4.75, KZ + .2]); } one(u, 'shell');
      };
      const wreath = (u, lod) => { if (S.wr < .005 || CP[2] < WZ + .3) return; many(u, lod ? 'rose2' : 'roseX', 'w0'); if (!lod) many(u, 'rose0', 'w1'); many(u, 'jas', 'w2'); many(u, 'twig', 'w3'); };
      const FLIP = [-1, 0, 0, 0, 1, 0, 0, 0, 1], doors = u => { const a = open * 1.5; one(u, 'leaf', ry(a), [-DW + .005, 0, DZ - .16]); one(u, 'leaf', mul(ry(-a), FLIP), [DW - .005, 0, DZ - .16]); };
      [0, 1, 2].forEach(i => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, null); }); gl.disable(gl.BLEND);
      if (film) { RG.light(SUNL); RG.shadow(() => { u = use('sh'); [-1, 0, 1].forEach(b => { const z = -GAP * b; one(u, 'arch', ID, [0, 0, z]); many(u, 'rose2', 'flo', z); many(u, 'spray', 'spr', z); }); }, 'bay'); RG.open(); }
      // the mirror image under the floor, then the world, then the floor over the mirror image
      const shine = outside ? 0 : .2 * (1 - sm(5.62, 5.95, CP[2])); if (shine > .005) { mir = -1; u = use('mesh'); wreath(u, 1); hall(u, 1); mir = 1; }
      u = use('mesh'); if (CP[2] > DZ - 2.2) doors(u); if (outside) { one(u, 'front'); many(u, 'rose0', 'or'); many(u, 'spray', 'os'); many(u, 'stand', 'st'); many(u, 'bit', 'fp'); if (S.fly > 0 && S.fly < 1) many(u, 'rose0', 'fly'); } if (inside) { wreath(u, 0); hall(u, 0); } many(u, 'bit', 'bit');
      gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, 1 - shine); gl.blendFuncSeparate(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA, gl.ONE, gl.ZERO); one(u, 'floor'); gl.depthMask(false); gl.bindVertexArray(null);
      const add = () => { if (film) gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE); else gl.blendFunc(gl.ONE, gl.ONE); };
      if (inside) { add(); use('ray'); gl.bindVertexArray(BUF.ray.va); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 40); gl.bindVertexArray(null); }
      if (S.nm > .01 && inside && CP[2] > WZ + .2) { if (film) gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); else gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); u = use('text'); gl.uniform3fv(u.uGold, NMG); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TX.tx); gl.uniform1i(u.uTx, 0); gl.uniform3fv(u.uO, [0, WY, WZ + .03]); gl.uniform1f(u.uW, 1.7); gl.uniform1f(u.uA, S.nm); if (u.uNk) gl.uniform1f(u.uNk, th.dark ? .95 : .52); if (u.uD) gl.uniform1f(u.uD, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); if (film) { gl.colorMask(false, false, false, true); gl.blendFunc(gl.ONE, gl.ZERO); gl.uniform1f(u.uD, c.dist); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.colorMask(true, true, true, true); } }
      if (outside) { if (film) gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); else gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); u = use('mist'); gl.uniform1f(u.uA, 1); gl.bindVertexArray(null); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 12); }
      add(); if (S.fan > .01 && CP[2] > 6) { u = use('fan'); gl.uniform1f(u.uA, S.fan); gl.bindVertexArray(null); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } use('glow'); gl.bindVertexArray(BUF.glow.va); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, ng); gl.disable(gl.BLEND); gl.depthMask(true); gl.bindVertexArray(null);
      if (film) RG.close({ focus: c.dist, blur: .0034 + .012 * S.calm, most: .0032 + .009 * S.calm, bloom: .13, from: 1.3, vig: .2, knee: .72, split: true, contrast: .08 });
    }
    const st = SC.stage(host, Object.assign({ film: () => RG }, o), SRC, init, draw); if (st.ok) { st.state = S; st.film = () => !!(RG && RG.live); } return st;
  }
  window.WaadBahw3D = { create, theme, names, EY, WY, W1, W2, DZ };
})();
