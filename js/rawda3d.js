/* Waad — the real-time garden of «rawda»: an envelope of embroidered satin opens, curtains part, and behind them lies a still
   canal with columns in blossom, cypresses, a fountain and two swans. The camera only moves forward; at the end the swans close
   their necks into a heart under the last arch, the light turns gold and the names return in pearl.
   Plain WebGL2 on the stage of scene3d.js with the film camera of cine3d.js. The swans are the model of wisal3d.js, the drawings
   come from rawda-art.js; every part is made here in code, no downloaded files.
   Units: metres, the water is y = 0. The first arch stands at z = 0, the last at z = Z2, the fountain behind it. */
(function () {
  'use strict';
  const SC = window.WaadScene, CN = window.WaadCine, WS = window.WaadWisal3D, { lin, mul, rx, ry, rz, app } = SC.m, { clamp, lerp } = SC, PI = Math.PI, TAU = PI * 2;
  const EY = 1.5, AX = 1.56, SPR = 4.3, AR = 1.36, Z2 = -14, ZF = -19.5, ZT = -23.5, NY = 3.72, EZ = 40;
  const rnd = s => () => (s = s * 16807 % 2147483647) / 2147483647, sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const table = (T, u) => { const n = T.length - 1, x = clamp(u, 0, 1) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i, p = k => T[clamp(k, 0, n)], a = p(i - 1), b = p(i), c = p(i + 1), d = p(i + 2); return b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a))); };
  const nor = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); }, LD = nor([-.52, .62, .6]);

  // ---------- modelling: position 3, normal 3, colour 3, material 1, place on the part 2 ----------
  // materials: 0, 1, 2, 6 swan (feather, plumage, beak, neck); 10 stone, 11 fluted shaft, 12 leaf, 13 petal, 14 pearl, 15 cloth, 16 stem, 17 flame
  function kit() {
    const v = [], ix = [], C = c => typeof c === 'string' ? lin(c) : c;
    return { v, ix,
      surf(P, nu, nw, col, m, flip) {
        const b = v.length / 12, e = 1e-3, f = flip ? -1 : 1;
        for (let i = 0; i <= nu; i++) for (let j = 0; j <= nw; j++) {
          const u = i / nu, w = j / nw, p = P(u, w), u0 = clamp(u, .004, .996), w0 = clamp(w, .002, .998), a = P(u0 + e, w0), a0 = P(u0 - e, w0), c = P(u0, w0 + e), c0 = P(u0, w0 - e), x = [0, 1, 2].map(k => a[k] - a0[k]), y = [0, 1, 2].map(k => c[k] - c0[k]);
          v.push(...p, ...nor([x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]).map(q => q * f), ...C(typeof col === 'function' ? col(u, w) : col), m, u, w);
        }
        for (let i = 0; i < nu; i++) for (let j = 0; j < nw; j++) { const k = b + i * (nw + 1) + j; ix.push(k, k + 1, k + nw + 1, k + 1, k + nw + 2, k + nw + 1); }
      },
      ball(o, r, col, m, n = 8) { this.surf((u, w) => { const a = u * PI, b = w * TAU; return [o[0] + r[0] * Math.sin(a) * Math.cos(b), o[1] + r[1] * Math.cos(a), o[2] + r[2] * Math.sin(a) * Math.sin(b)]; }, n, Math.max(5, n * 2 - 4), col, m, 1); },
      // a turned shape: T = [radius, height] along it; wave(a, u) pushes the radius
      loft(o, T, col, m, n = 14, k = 14, wave) { const R = T.map(t => t[0]), Y = T.map(t => t[1]); this.surf((u, w) => { const a = w * TAU, r = table(R, u) * (wave ? wave(a, u) : 1); return [o[0] + r * Math.sin(a), o[1] + table(Y, u), o[2] + r * Math.cos(a)]; }, n, k, col, m); },
      tube(P, q, n, k, col, m) {
        this.surf((u, w) => {
          const e = 1e-3, p = P(u), a = P(Math.min(1, u + e)), b = P(Math.max(0, u - e)), t = nor(a.map((x, i) => x - b[i])), s = Math.abs(t[2]) < .9 ? [0, 0, 1] : [0, 1, 0], x = nor([t[1] * s[2] - t[2] * s[1], t[2] * s[0] - t[0] * s[2], t[0] * s[1] - t[1] * s[0]]), y = [t[1] * x[2] - t[2] * x[1], t[2] * x[0] - t[0] * x[2], t[0] * x[1] - t[1] * x[0]], R = typeof q === 'function' ? q(u) : q;
          const c = Math.cos(w * TAU) * R, d = Math.sin(w * TAU) * R; return p.map((z, i) => z + x[i] * c + y[i] * d);
        }, n, k, col, m, 1);
      },
      box(x0, x1, y0, y1, z0, z1, col, m) { [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]].forEach(([ax, s]) => this.surf((u, w) => { const i = s > 0, X = i ? x1 : x0, Y = i ? y1 : y0, Z = i ? z1 : z0; return ax === 0 ? [X, lerp(y0, y1, u), lerp(z0, z1, w)] : ax === 1 ? [lerp(x0, x1, w), Y, lerp(z0, z1, u)] : [lerp(x0, x1, u), lerp(y0, y1, w), Z]; }, 1, 1, col, m, s < 0)); }
    };
  }
  const part = f => { const K = kit(); f(K); return K; };

  function build(th) {
    const c = th.c, G = {}, st = c.stone;
    // one arch with its two columns: foot, fluted shaft, a capital of leaves and scrolls, and the mouldings of the bow
    G.arch = part(K => {
      [-1, 1].forEach(s => {
        const X = s * AX; K.box(X - .31, X + .31, -.3, .1, -.31, .31, st, 10); K.box(X - .27, X + .27, .1, .74, -.27, .27, st, 10); K.box(X - .31, X + .31, .74, .82, -.31, .31, st, 10); K.box(X - .19, X + .19, .22, .62, -.283, .283, c.stone2, 10);
        K.loft([X, 0, 0], [[.27, .82], [.285, .86], [.26, .9], [.225, .92], [.235, .95], [.205, .98]], st, 10, 12, 28); K.surf((u, w) => { const a = w * TAU, r = lerp(.196, .166, Math.pow(u, 1.6)); return [X + r * Math.sin(a), lerp(.98, 3.6, u), r * Math.cos(a)]; }, 6, 60, st, 11);
        K.loft([X, 0, 0], [[.17, 3.6], [.195, 3.62], [.195, 3.65], [.165, 3.67], [.165, 3.8], [.18, 3.98], [.23, 4.1]], st, 10, 12, 24);
        for (let q = 0; q < 2; q++) for (let i = 0; i < 8; i++) { const a = (i + q * .5) / 8 * TAU, h = q ? .36 : .22, ca = Math.cos(a), sa = Math.sin(a); K.surf((u, w) => { const k = (w - .5) * 2, b = .075 * (1 - Math.pow(u, 3) * .6) * (1 + .14 * Math.cos(u * 22)), r = .172 + .02 * u + .085 * Math.pow(u, 5) + .012 * (1 - k * k) + q * .006, y = 3.67 + h * Math.sin(Math.min(1, u * 1.1) * PI * .55) - .05 * Math.pow(u, 7); return [X + r * sa + k * b * ca, y, r * ca - k * b * sa]; }, 8, 4, c.stone2, 10); }
        for (let i = 0; i < 4; i++) { const a = (i + .5) / 4 * TAU, ca = Math.cos(a), sa = Math.sin(a); K.tube(u => { const q = u * 9.5, r = .07 * (1 - u * .86), e = .245 + r * Math.cos(q), y = 4.04 + r * Math.sin(q); return [X + e * sa, y, e * ca]; }, u => .02 * (1 - u * .5), 34, 6, st, 10); }
        K.box(X - .25, X + .25, 4.1, 4.16, -.25, .25, st, 10); K.box(X - .28, X + .28, 4.16, SPR, -.28, .28, st, 10);
      });
      // the wall over the bow and the bow itself
      const B = .2, P = u => [-AR * Math.cos(u * PI), SPR + AR * Math.sin(u * PI)], top = 6.35; [1, -1].forEach(s => K.surf((u, w) => { const p = P(u), a = u * PI, x = -Math.cos(a), y = Math.sin(a), k = Math.min(1.56 / Math.max(1e-4, Math.abs(x)), (top - SPR) / Math.max(1e-4, y)); return [lerp(p[0], x * k, w), lerp(p[1], SPR + y * k, w), s * B]; }, 60, 1, st, 10, s > 0)); K.surf((u, w) => [...P(u), lerp(-B, B, w)], 60, 2, c.stone2, 10);
      [[.035, .04], [.13, .02], [.19, .03], [.3, .014]].forEach(([o, q]) => K.tube(u => { const a = u * PI; return [-(AR + o) * Math.cos(a), SPR + (AR + o) * Math.sin(a), B + .012]; }, q, 56, 7, st, 10));
      K.box(-.12, .12, SPR + AR - .04, SPR + AR + .36, B, B + .1, c.stone2, 10); K.box(-1.56, 1.56, top - .02, top + .12, -.3, .34, st, 10); K.box(-1.56, 1.56, top + .12, top + .4, -.24, .28, st, 10);
    });
    // leaf, petal flower with a golden heart, bud, pearl, the cheap flower of the far beds
    G.leaf = part(K => K.surf((u, w) => { const q = (w - .5) * 2; return [q * .21 * Math.sin(Math.pow(u, .72) * PI), u, .12 * Math.sin(u * 2.8) - .1 * Math.abs(q)]; }, 5, 2, u => lin(c.leaf).map((x, i) => lerp(x, lin(c.leaf2)[i], u)), 12));
    const petals = (K, n, nu, nw, r, up, ph) => { for (let i = 0; i < n; i++) { const a = (i + ph) / n * TAU, ca = Math.cos(a), sa = Math.sin(a); K.surf((u, w) => { const q = (w - .5) * 2, b = .58 * r * Math.pow(Math.sin(Math.min(1, u * .84 + .1) * PI), .7), d = r * u * (1 - .07 * Math.cos(q * 3.1)), y = .02 + up * Math.sin(u * 1.7) * .34 + .1 * q * q * u - .1 * u * u + .012 * i / n; return [d * ca - q * b * sa, y, d * sa + q * b * ca]; }, nu, nw, u => { const k = lin(c.petal), e = lin(c.heart); return k.map((x, i) => lerp(e[i], x, sm(0, .42, u)) * (.86 + .14 * u)); }, 13); } };
    G.bloom = part(K => { petals(K, 5, 7, 6, 1, 1, 0); petals(K, 5, 5, 4, .6, 1.7, .5); K.ball([0, .1, 0], [.1, .09, .1], c.gold, 16, 5); for (let i = 0; i < 12; i++) { const a = i * 2.4, q = .13 + .08 * (i % 3); K.tube(u => [q * u * Math.cos(a), .1 + .2 * u, q * u * Math.sin(a)], .009, 2, 3, c.gold, 16); K.ball([q * Math.cos(a), .31, q * Math.sin(a)], [.028, .028, .028], c.gold, 16, 4); } });
    G.puff = part(K => { petals(K, 5, 3, 2, 1, 1.6, 0); petals(K, 4, 2, 2, .62, 3, .5); });
    G.bud = part(K => { K.ball([0, .5, 0], [.26, .5, .26], (u) => lin(c.petal).map((x, i) => lerp(x, lin(c.leaf2)[i], u * .8)), 13, 6); });
    G.pearl = part(K => K.ball([0, 0, 0], [1, 1, 1], c.pearl, 14, 12));
    // the fountain: a basin, three bowls on a turned stem, a finial
    const gad = n => (a, u) => 1 + .05 * Math.abs(Math.sin(a * n)) * Math.sin(Math.min(1, u * 1.3) * PI);
    G.fount = part(K => {
      K.loft([0, 0, 0], [[1.5, -.3], [1.5, .12], [1.56, .16], [1.56, .24], [1.5, .27], [1.4, .27], [1.38, .1]], st, 10, 22, 48);
      K.loft([0, 0, 0], [[.5, .05], [.5, .2], [.4, .26], [.44, .34], [.3, .42], [.2, .56], [.3, .86], [.25, 1.06], [.16, 1.16], [.22, 1.24]], c.stone2, 10, 40, 32, gad(8)); K.loft([0, 0, 0], [[.2, 1.22], [.5, 1.3], [.86, 1.48], [.95, 1.58], [.97, 1.62], [.9, 1.62], [.5, 1.5], [.1, 1.46]], st, 10, 28, 64, gad(16));
      K.loft([0, 0, 0], [[.2, 1.46], [.13, 1.62], [.18, 1.86], [.12, 2.02], [.16, 2.08]], c.stone2, 10, 20, 24, gad(6)); K.loft([0, 0, 0], [[.14, 2.06], [.32, 2.12], [.54, 2.26], [.57, 2.31], [.52, 2.31], [.3, 2.22], [.06, 2.2]], st, 10, 22, 48, gad(12));
      K.loft([0, 0, 0], [[.12, 2.2], [.08, 2.34], [.11, 2.5], [.08, 2.6], [.1, 2.63]], c.stone2, 10, 16, 20); K.loft([0, 0, 0], [[.08, 2.62], [.2, 2.68], [.3, 2.77], [.31, 2.8], [.27, 2.8], [.05, 2.74]], st, 10, 16, 36, gad(9)); K.loft([0, 0, 0], [[.05, 2.74], [.07, 2.84], [.04, 2.9], [.09, 3], [.07, 3.08], [.002, 3.26]], st, 10, 18, 14);
    });
    G.bal = part(K => K.loft([0, 0, 0], [[.075, 0], [.075, .05], [.045, .08], [.08, .2], [.085, .26], [.04, .42], [.035, .5], [.07, .55], [.075, .6]], st, 10, 18, 10));
    // the terrace: a low wall, rails and piers on both sides of the canal and at its end; steps in the middle
    G.wall = part(K => {
      const run = (f, n) => { for (let i = 0; i < n; i++) f(i); }; [-1, 1].forEach(s => {
        K.box(s * 3.05 - .22, s * 3.05 + .22, -.3, .3, ZT, -4, c.stone2, 10); K.box(s * 3.05 - .1, s * 3.05 + .1, .3, .38, ZT, -4, st, 10); K.box(s * 3.05 - .13, s * 3.05 + .13, .98, 1.1, ZT, -4, st, 10); run(i => { const z = -4.3 - i * 3.85; K.box(s * 3.05 - .25, s * 3.05 + .25, -.3, 1.16, z - .25, z + .25, st, 10); K.box(s * 3.05 - .3, s * 3.05 + .3, 1.16, 1.25, z - .3, z + .3, st, 10); K.box(s * 3.05 - .26, s * 3.05 + .26, .45, .95, z - .16, z + .16, c.stone2, 10); }, 5);
        K.box(Math.min(s * 1.9, s * 15), Math.max(s * 1.9, s * 15), .3, .38, ZT - .1, ZT + .1, st, 10); K.box(Math.min(s * 1.9, s * 15), Math.max(s * 1.9, s * 15), .98, 1.1, ZT - .13, ZT + .13, st, 10); [1.9, 5.4, 9].forEach(x => { K.box(s * x - .28, s * x + .28, -.2, 1.16, ZT - .28, ZT + .28, st, 10); K.box(s * x - .34, s * x + .34, 1.16, 1.26, ZT - .34, ZT + .34, st, 10); });
      });
      [-1, 1].forEach(s => { K.box(Math.min(s * 3.2, s * 24), Math.max(s * 3.2, s * 24), -.3, .26, ZT, -3.7, c.hedge, 12); K.box(Math.min(s * 3.2, s * 24), Math.max(s * 3.2, s * 24), -.3, .32, -3.9, -3.6, st, 10); });
      K.box(-16, 16, -.3, .12, ZT - .5, ZT + 1.1, st, 10); K.box(-16, 16, .12, .22, ZT - .5, ZT + .75, st, 10); K.box(-16, 16, .22, .3, ZT - .5, ZT + .42, st, 10);
    });
    G.urn = part(K => K.loft([0, 0, 0], [[.17, 0], [.17, .04], [.07, .1], [.06, .17], [.16, .24], [.27, .38], [.31, .5], [.27, .58], [.33, .63], [.31, .66], [.01, .62]], st, 10, 26, 32, gad(8)));
    // a curtain: gathered at the rod, swept to the side and tied
    G.cloth = part(K => K.surf((u, w) => { const y = 1 - u, k = Math.sin(Math.min(1, u * 1.25) * PI * .5), wd = lerp(1.9, .42, sm(.0, .62, u)) + .55 * sm(.62, 1, u), x = w * wd, f = Math.sin(w * 46 + u * 3) * .07 + Math.sin(w * 19 + 1.3) * .06; return [x + .05 * Math.sin(u * 8 + w * 9), y * 7.6 - .4 + .5 * (1 - k) * w - .55 * Math.sin(w * PI) * sm(0, .5, u) * (1 - sm(.5, .7, u)), f * (.45 + .55 * sm(.1, .7, u)) + .25 * sm(.4, .65, u) * (1 - sm(.65, .95, u))]; }, 34, 110, c.cloth, 15));
    // flat pictures for the trees, the flaps of the envelope (t from the hinge to the tip, w across) and one strand of water
    G.card = part(K => K.surf((u, w) => [w - .5, u, 0], 1, 1, '#FFFFFF', 18)); G.flap = part(K => K.surf((u, w) => [u, w * 2 - 1, 0], 40, 24, '#FFFFFF', 19));
    G.lily = part(K => { petals(K, 8, 4, 2, 1, 1.4, 0); petals(K, 6, 3, 2, .66, 3, .5); K.tube(u => [0, .06 + .4 * u, 0], .17, 2, 8, c.cloth, 13); K.loft([0, .46, 0], [[.02, 0], [.05, .1], [.002, .34]], '#FFD890', 17, 5, 6); });
    const sw = WS.parts({ c: { swan: c.swan, beak: c.beak, petal: ['#fff', '#fff', '#fff'], leaf: '#fff', leaf2: '#fff', reed: '#fff', lamp: '#fff' } }); ['body', 'wl', 'wr', 'neck', 'head'].forEach(k => { G['s' + k] = sw[k]; });

    // ---------- what grows: boughs with leaves, buds, blossoms and pearls ----------
    const L = { leaf: [], bloom: [], bud: [], pearl: [], stem: kit() }, r = rnd(77), put = (k, x, y, z, s, a, b, q) => L[k].push([x, y, z, s, a, b, q, 0, .9 + .2 * r(), .9 + .2 * r(), .9 + .2 * r(), 1]);
    const bloom = (x, y, z, s) => put('bloom', x, y, z, s, (r() - .5) * .7, 1.35 - .5 * r(), 0), flip = (s, P) => P.map(p => [p[0] * s, p[1], p[2]]);
    const bough = (P, b, d, side = 0) => { // P: points of the stem; b thick; d how deep it still branches
      const X = [0, 1, 2].map(k => P.map(p => p[k])), at = u => X.map(T => table(T, u)), len = P.reduce((a, p, i) => i ? a + Math.hypot(...p.map((x, k) => x - P[i - 1][k])) : 0, 0); L.stem.tube(at, u => b * (1 - u * .75), Math.max(6, Math.round(len * 14)), 5, c.stem, 16);
      const n = Math.round(len / .085); for (let i = 1; i <= n; i++) { const u = i / n, p = at(u), q = at(Math.min(1, u + .02)), e = at(Math.max(0, u - .02)), a = Math.atan2(q[1] - e[1], q[0] - e[0]), s = (i % 2 ? 1 : -1); if (r() < .6) put('leaf', p[0], p[1], p[2] + .012, (.075 + .05 * r()) * (d ? 1.25 : 1), (r() - .5) * 1.2, (r() - .5) * .7, a + s * (.55 + .5 * r()) - PI / 2);
        if (d && i % 3 === 1 && u > .08) { const l = (.2 + .24 * r()) * (1.1 - u * .4), g = a + (side || s) * (.5 + .5 * r()), m = [p[0] + l * .55 * Math.cos(g), p[1] + l * .55 * Math.sin(g) - .015, p[2] + (r() - .3) * .1]; bough([p, m, [p[0] + l * Math.cos(g - s * .1), p[1] + l * Math.sin(g - s * .1) - .08 * l / .3, m[2] + .02]], b * .42, d - 1); }
        if (!d && i > n - 2) put('bud', p[0], p[1], p[2], .05 + .02 * r(), 0, 0, a - PI / 2 + (r() - .5)); if (d && r() < .12) put('pearl', p[0] + .02, p[1] - .03, p[2] + .05, .026 + .016 * r(), 0, 0, 0); if (d && r() < .07) bloom(p[0], p[1], p[2] + .05, .075 + .03 * r()); } };
    [-1, 1].forEach(s => {
      // round the column, with twigs that reach out
      const X = AX, wind = (y0, y1, a0, t) => Array.from({ length: 9 }, (_, i) => { const u = i / 8, a = a0 + t * u; return [X + .23 * Math.sin(a), lerp(y0, y1, u), .23 * Math.cos(a)]; }); bough(flip(s, wind(4.15, 2.35, -.5, 2.5)), .016, 2); bough(flip(s, wind(.85, 2.2, .9, -2.4)), .014, 2);
      [[4.1, -1.1, .62], [3.55, -.9, .5], [2.9, -1.2, .42], [1.9, .9, .4], [1.35, .5, .36]].forEach(([y, a, l]) => bough(flip(s, [[X - .16, y, .2], [X - .16 - l * .5, y + l * .5 * Math.sin(a) + .05, .27], [X - .16 - l, y + l * Math.sin(a) * 1.1, .24]]), .011, 1));
      // over the bow, from the corner inwards
      bough(flip(s, [[1.5, 4.5, .3], [1.12, 5.12, .36], [.66, 5.48, .36], [.2, 5.5, .33]]), .02, 2); bough(flip(s, [[1.5, 4.6, .3], [1.15, 4.66, .42], [.9, 4.4, .44], [.82, 4.0, .4]]), .014, 2); bough(flip(s, [[1.46, 4.5, .3], [1.3, 5.6, .34], [.95, 6, .36]]), .016, 2);
      [[1.46, 4.55, .42, .2], [1.2, 4.78, .42, .145], [1.62, 4.86, .38, .15], [1.33, 4.28, .4, .11], [.98, 5.2, .42, .1], [1.5, 2.5, .3, .1], [1.44, 1.12, .33, .115]].forEach(([x, y, z, q]) => bloom(s * x, y, z, q)); [[1.3, 4.55, .5, .045], [1.36, 4.42, .47, .034], [1.5, 4.36, .45, .04], [1.4, 2.38, .34, .06], [1.5, 2.3, .36, .05], [1.46, 2.22, .33, .036], [1.36, 1, .37, .045]].forEach(([x, y, z, q]) => put('pearl', s * x, y, z, q, 0, 0, 0));
      // at the foot, growing inwards over the water
      bough(flip(s, [[1.6, .06, .6], [1.2, .12, .75], [.8, .1, .8], [.42, -.0, .74]]), .019, 2, s); bough(flip(s, [[1.62, .05, .55], [1.5, .6, .62], [1.3, .98, .6]]), .015, 2); bough(flip(s, [[1.5, .0, .7], [1.1, -.12, 1], [.75, -.1, 1.15]]), .014, 1);
      [[1.46, .2, .78, .2], [1.2, .1, .95, .16], [1.6, .46, .7, .13], [.94, .13, .9, .105]].forEach(([x, y, z, q]) => bloom(s * x, y, z, q)); [[1.3, .28, .9, .05], [1.06, .18, .98, .036], [1.5, .0, .98, .05]].forEach(([x, y, z, q]) => put('pearl', s * x, y, z, q, 0, 0, 0));
    });
    G.stem = { v: L.stem.v, ix: L.stem.ix }; G.grow = L; return G;
  }

  const COM = `#version 300 es
  precision highp float;
  uniform vec3 uCP, uTop, uHz, uKey, uAmb, uGnd, uWarm, uDeep; uniform mat3 uCR; uniform vec2 uF, uSh; uniform float uT, uMir, uDay;
  const vec3 LD = vec3(${LD.map(x => x.toFixed(4)).join(', ')});
  vec4 proj(vec3 W){ vec3 q = (W - uCP) * uCR; return vec4(q.x * uF.x - uSh.x * q.z, q.y * uF.y - uSh.y * q.z, -1.0005 * q.z - .10002, -q.z); }
  vec3 outc(vec3 c){ vec3 h = .7 + .3 * (1. - exp(-(c - .7) / .3)); c = mix(c, h, step(.7, c)); return pow(max(c, 0.), vec3(1. / 2.2)); }
  float hash(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  vec3 air(vec3 c, float d){ return mix(c, uHz, (1. - exp(-max(d - 9., 0.) * .03)) * .9); }
  ` + CN.PICK + CN.LIGHT;
  const DARK = CN.SHADE + `
  #ifdef CINE
  float dark(vec3 W, vec3 n){ vec4 q = uLM * vec4(W + n * .07, 1.); vec2 c = q.xy / q.w * .5 + .5, e = abs(c - .5); if (max(e.x, e.y) > .495) return 1.; float s = 0., a = ign(gl_FragCoord.xy) * 6.2832, z = q.z / q.w * .5 + .5 - .001; for (int i = 0; i < 8; i++) s += textureLod(uSM, vec3(c + disk(i, 8., a) * .0022, z), 0.); return s / 8.; }
  #endif
  `;
  const MESHV = `layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec3 c; layout(location=3) in float m; layout(location=4) in vec2 uv; layout(location=5) in vec4 iA; layout(location=6) in vec4 iB; layout(location=7) in vec4 iC;
  uniform mat3 uR; uniform vec3 uO; uniform vec2 uN[5]; uniform float uW; out vec3 W, N, C; out vec2 U; flat out float Mt;
  void main(){ vec3 q = p, k = n;
    if (m > 5.5 && m < 6.5) { float s = p.x, t = 1. - s; vec2 c0 = uN[0] * t * t * t * t + 4. * uN[1] * t * t * t * s + 6. * uN[2] * t * t * s * s + 4. * uN[3] * t * s * s * s + uN[4] * s * s * s * s;
      vec2 d = normalize(4. * ((uN[1] - uN[0]) * t * t * t + 3. * (uN[2] - uN[1]) * t * t * s + 3. * (uN[3] - uN[2]) * t * s * s + (uN[4] - uN[3]) * s * s * s)), e = vec2(-d.y, d.x); float r = .056 + .178 * pow(t, 2.5); q = vec3(c0 + e * p.y * r, p.z * r * (1. + .12 * t)); k = vec3(e * p.y, p.z); }
    float bz = uW * sin(uT * 1.1 + iA.x * 2.3 + iA.y * 1.7), s1 = sin(iB.x + bz), c1 = cos(iB.x + bz), s2 = sin(iB.y), c2 = cos(iB.y), s3 = sin(iB.z + bz * .6), c3 = cos(iB.z + bz * .6);
    mat3 T = mat3(c3, s3, 0., -s3, c3, 0., 0., 0., 1.) * mat3(c1, 0., -s1, 0., 1., 0., s1, 0., c1) * mat3(1., 0., 0., 0., c2, s2, 0., -s2, c2);
    W = uR * (T * q * iA.w + iA.xyz) + uO; N = uR * (T * k); C = mix(c, c * iC.rgb, iC.a); Mt = m; U = uv; gl_Position = proj(vec3(W.x, W.y * uMir, W.z)); }`;
  const FULL = `#version 300 es
    out vec2 v; void main(){ v = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.); gl_Position = vec4(v, .999999, 1.); }`;
  const SRC = {
    bg: [FULL, COM + `in vec2 v; out vec4 o;
    void main(){ vec3 d = normalize(uCR * vec3((v - uSh) / uF, -1.)); d.y *= uMir; float y = max(d.y, 0.), a = atan(d.x, -d.z); vec3 c = mix(uHz, uTop, smoothstep(.0, .5, y));
      vec2 q = vec2(a * 2.6 + uT * .004, y * 5.); float k = noise(q) * .5 + noise(q * 2.3 + 4.) * .3 + noise(q * 5.1) * .2; c *= 1. + .07 * (k - .5); c += uWarm * (.02 + .34 * uDay) * exp(-length(vec2(a * 1.2, y - .02)) * 3.6);
      c += (hash(v * 517. + .5) - .5) * .004; o = Q(vec4(outc(c), 1.), vec4(clamp(c, 0., 12.), 60.)); }`],
    mesh: [COM + MESHV, COM + DARK + `in vec3 W, N, C; in vec2 U; flat in float Mt; out vec4 o; uniform float uFade;
    void main(){ if (uMir < 0. && W.y < 0. || hash(gl_FragCoord.xy * .731) > uFade) discard; vec3 cp = vec3(uCP.x, uCP.y * uMir, uCP.z), V = normalize(cp - W), n = normalize(N), A = C; if (dot(n, V) < 0.) n = -n; float ro = .5, wr = .3, tr = 0., dk = 1., dz = length(cp - W), nv0 = dot(n, V);
      if (Mt > 10.5 && Mt < 11.5) { float a = U.y * 20. * 6.2832, e = smoothstep(.0, .04, U.x) * smoothstep(1., .965, U.x), k = cos(a), fl = smoothstep(.35, 1., k) * e; vec3 tg = normalize(cross(vec3(0., 1., 0.), n)); n = normalize(n + tg * sin(a) * .75 * e * smoothstep(-.6, .4, -k)); A *= 1. - .26 * smoothstep(.9, -.9, k) * e; }
      if (Mt > 9.5 && Mt < 11.5) { vec2 q = abs(n.y) > .6 ? W.xz : vec2(W.x + W.z, W.y); float vn = abs(noise(q * 1.4 + 2.2 * noise(q * 1.1 + 7.)) - .5); A *= .965 + .06 * noise(q * 5.) - .055 * smoothstep(.05, 0., vn); ro = .5; wr = .25; }
      else if (Mt < 6.5) { if (Mt < .5) { float k = abs(U.y - .5) * 2.; A *= (1. - .3 * smoothstep(.62, 1., k) * smoothstep(.1, .5, U.x) - .15 * smoothstep(.86, 1., U.x) - .16 * smoothstep(.07, .0, k)) * mix(.66, 1., smoothstep(0., .45, U.x)); } ro = Mt > 1.5 && Mt < 2.5 ? .25 : .6; wr = .4; tr = .12; }
      else if (Mt < 12.5) { wr = .5; tr = .5; ro = .42; A *= .82 + .3 * smoothstep(.12, .0, abs(U.y - .5)); } else if (Mt < 13.5) { wr = .6; tr = .4; ro = .5; }
      else if (Mt < 14.5) { ro = .2; wr = .6; tr = .3; } else if (Mt < 15.5) { wr = .5; tr = .18; ro = .46; } else if (Mt < 16.5) { wr = .4; ro = .34; }
      float nl = dot(n, LD); vec3 sky = mix(uGnd, uAmb, smoothstep(-.8, .7, n.y));
  #ifdef CINE
      if (uMir > 0. && nl > -wr) dk = dark(W, n);
  #endif
      float df = clamp((nl + wr) / (1. + wr), 0., 1.); vec3 c = A * (sky * mix(.62, 1., smoothstep(-.1, .9, W.y + .35)) + uKey * df * mix(.1, 1., dk)) + A * A * uKey * tr * max(-nl, 0.) * .7 + A * uAmb * .16 * pow(1. - abs(nv0), 2.);
      c += A * uWarm * uDay * .5 / (1. + .12 * dot(W - vec3(0., .6, ${(ZF + 2).toFixed(1)}), W - vec3(0., .6, ${(ZF + 2).toFixed(1)})));
      if (Mt > 13.5 && Mt < 14.5) { vec3 r = reflect(-V, n); float f = pow(1. - abs(nv0), 2.); c = A * (.5 * sky + .34 * uKey * df) + mix(vec3(1., .93, .9), vec3(.93, .97, 1.), f) * uAmb * (.18 + .4 * smoothstep(-.1, .9, r.y)) + uKey * .9 * smoothstep(.93, .985, dot(r, LD)) + uKey * .22 * smoothstep(.5, .95, dot(r, normalize(vec3(.6, .2, .7)))); }
      if (Mt > 16.5) c = mix(vec3(1., .62, .22), vec3(1., .92, .66), U.x) * Q(1.3, 2.6);
  #ifdef CINE
      else c += min(uKey * (Mt < 2.5 ? 1. : 1.5) * dk * ggx(n, V, LD, ro, vec3(.04)), vec3(1.4));
  #endif
      c = air(c, dz); o = Q(vec4(outc(c), 1.), vec4(clamp(c, 0., 12.), dz)); }`],
    // the pencil trees
    card: [COM + `layout(location=4) in vec2 uv; layout(location=5) in vec4 iA; layout(location=6) in vec4 iB; layout(location=7) in vec4 iC; out vec2 U; out vec3 W, C; void main(){ float sw = .012 * sin(uT * .7 + iA.x) * uv.x * uv.x * iA.w; W = vec3(iA.x + (uv.y - .5) * iA.w * iB.w + sw, iA.y + uv.x * iA.w, iA.z); U = iB.xy + vec2(iB.z * (uv.y), iC.a * uv.x); C = iC.rgb; gl_Position = proj(vec3(W.x, W.y * uMir, W.z)); }`, COM + `in vec2 U; in vec3 W, C; out vec4 o; uniform sampler2D uTr; void main(){ if (uMir < 0. && W.y < 0.) discard; vec4 t = texture(uTr, U); if (t.a < .02) discard; float l = t.r / t.a, d = length(uCP - W); vec3 c = C * mix(.2, 1.2, l) * (uAmb * .75 + uKey * .5) + uWarm * uDay * .12 * l; c = air(c, d * .78); c = mix(c, uHz, .35 * smoothstep(.8, -.1, W.y)); o = vec4(Q(outc(c), c) * t.a, t.a); }`],
    // falling water: strands from the rims of the bowls
    fall: [COM + `out vec2 U; out vec3 W; flat out float S; void main(){ int i = gl_InstanceID, k = i < 40 ? 0 : i < 64 ? 1 : 2; float n = float(k == 0 ? i : k == 1 ? i - 40 : i - 64) / (k == 0 ? 40. : k == 1 ? 24. : 14.), a = n * 6.2832 + float(k) * .1, R = k == 0 ? .95 : k == 1 ? .55 : .3, y0 = k == 0 ? 1.6 : k == 1 ? 2.3 : 2.79, y1 = k == 0 ? .16 : k == 1 ? 1.6 : 2.3, u = float(gl_VertexID >> 1) / 12.; S = float(i); float y = mix(y0, y1, u), r = R + (k == 0 ? .2 : .12) * sqrt(u), w = (.016 + .012 * fract(float(i) * .37)) * (float(gl_VertexID & 1) * 2. - 1.); W = vec3(r * sin(a), y, r * cos(a) + ${ZF.toFixed(1)}); W.x += w; U = vec2(float(gl_VertexID & 1), (y0 - y)); gl_Position = proj(vec3(W.x, W.y * uMir, W.z)); }`, COM + `in vec2 U; in vec3 W; flat in float S; out vec4 o; void main(){ float f = noise(vec2(S * 7.1, U.y * 5. - uT * 5.5)) * .6 + noise(vec2(S * 3.7 + U.x * 2., U.y * 17. - uT * 9.)) * .4, a = smoothstep(.22, .7, f) * smoothstep(0., .3, U.x) * smoothstep(1., .7, U.x) * .72; vec3 c = air(vec3(1.02, 1.01, 1.) * (uAmb * .8 + uKey * .45), length(uCP - W) * .7); o = vec4(Q(outc(c), c) * a, a); }`],
    water: [COM + `out vec3 W; void main(){ vec2 v = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; W = vec3(v.x * 120. + uCP.x, 0., v.y * 120. + uCP.z); gl_Position = proj(W); }`, COM + DARK + `in vec3 W; out vec4 o; uniform sampler2D uRef; uniform vec2 uRes; uniform vec4 uSw[2]; uniform float uSpd;
    vec2 slope(vec2 p){ vec2 g = vec2(0.); float a = .9; vec2 q = p * vec2(.55, 1.5) + vec2(uT * .04, uT * .1); for (int i = 0; i < 3; i++) { float e = .08, n0 = noise(q), k = a * smoothstep(1.2, .3, fwidth(q.x) + fwidth(q.y)); g += k * vec2(noise(q + vec2(e, 0.)) - n0, noise(q + vec2(0., e)) - n0) / e; q = mat2(.8, -.6, .6, .8) * q * 2.1 + uT * .13; a *= .6; } return g; }
    void main(){ vec3 V = uCP - W; float d = length(V); V /= d; vec2 g = slope(W.xz) * .03, rp = vec2(0.); float dk = 0.;
      for (int i = 0; i < 2; i++) { vec2 q = W.xz - uSw[i].xy, f = vec2(uSw[i].z, -uSw[i].w), l = vec2(dot(q, f), dot(q, vec2(-f.y, f.x))); float r = length(vec2((l.x + .12) / .72, l.y / .3)), e = max(0., length(vec2(l.x * .62, l.y)) - .3), w = cos(e * 22. - uT * 2.4) * exp(-e * 1.5) * smoothstep(0., .1, e); rp += normalize(q + 1e-4) * w * .05; dk += smoothstep(1.35, .75, r) * .5; float back = -l.x - .1, v = abs(l.y) - back * .36; rp += normalize(vec2(-f.y, f.x) * sign(l.y) + f * .4) * uSpd * .16 * sin(v * 30.) * exp(-abs(v) * 8.) * smoothstep(0., .4, back) * exp(-max(back, 0.) * .7); }
      { vec2 q = W.xz - vec2(0., ${ZF.toFixed(1)}); float e = length(q) - 1.55; rp += normalize(q) * cos(e * 14. - uT * 4.) * exp(-e * .7) * smoothstep(0., .1, e) * .06; }
      g += rp * smoothstep(1.5, .3, fwidth(W.x) * 22. + fwidth(W.z) * 7.); vec3 n = normalize(vec3(-g.x, 1., -g.y)); float nv = max(dot(n, V), 0.), F = .12 + .88 * pow(1. - nv, 2.6);
      vec2 uv = gl_FragCoord.xy / uRes + vec2(g.x, g.y * 1.7) * .5 * clamp(6. / d, .2, 1.); vec3 r = texture(uRef, clamp(uv, .002, .998)).rgb; r = Q(pow(r, vec3(2.2)), r); vec3 c = mix(uDeep * (.92 + g.y * 3.), r, clamp(F * .95 + .08, 0., 1.)); c *= 1. - min(dk, .6) * smoothstep(.06, .6, V.y); vec3 R = reflect(-V, n); c += uKey * pow(max(dot(R, normalize(vec3(-.25, .3, -1.))), 0.), 260.) * .5 + uWarm * uDay * .22 * exp(-abs(W.x) * .7) * F;
  #ifdef CINE
      c *= mix(.84, 1., dark(W, vec3(0., 1., 0.)));
  #endif
      c = mix(c, uHz, (1. - exp(-max(d - 12., 0.) * .03)) * .75); o = Q(vec4(outc(c), 1.), vec4(clamp(c, 0., 12.), d)); }`],
    // the names: letters of pearl with a golden edge, or gold
    text: [COM + `uniform vec3 uO; uniform float uWd; out vec2 U; out vec3 W; void main(){ U = vec2(gl_VertexID & 1, gl_VertexID >> 1); W = uO + vec3((U - .5) * uWd, 0.); gl_Position = proj(W); }`, COM + `in vec2 U; in vec3 W; out vec4 o; uniform sampler2D uTx; uniform float uA, uD; uniform vec3 uGold, uInk, uPl; float h(vec2 p){ return textureLod(uTx, p, 1.).a * .4 + textureLod(uTx, p, 2.6).a * .6; }
    void main(){ float t = texture(uTx, U).a, sw = uA * 1.5 - .25, at = (1. - U.x) * .8 + .2 * (1. - U.y), rv = smoothstep(sw, sw - .2, at), a = smoothstep(.35, .62, t) * rv, sh = textureLod(uTx, U + vec2(-.006, .009), 3.2).a * rv * .42, e = .0022; if (max(a, sh) < .01) discard;
      vec2 g = vec2(h(U + vec2(e, 0.)) - h(U - vec2(e, 0.)), h(U + vec2(0., e)) - h(U - vec2(0., e))); vec3 n = normalize(vec3(-g * 2.5, 1.)), V = normalize(uCP - W), r = reflect(-V, n); float up = dot(n, normalize(vec3(-.5, .72, .48))), dp = h(U), rim = smoothstep(.9, .62, dp);
      vec3 gold = mix(uInk, uGold, smoothstep(-.4, .6, up)) + vec3(1., .88, .6) * .75 * pow(max(up, 0.), 12.), pl = uPl * (.72 + .34 * smoothstep(-.3, .8, up)) + vec3(1.) * .3 * pow(max(up, 0.), 9.) + vec3(.05, .02, .0) * sin(r.x * 9. + U.y * 14. + uT * .4); vec3 c = mix(pl, gold, rim); c += vec3(1., .9, .66) * smoothstep(.14, 0., abs(at - sw + .1)) * step(uA, .995) * 1.8;
      c = mix(uInk * .55, c, a); if (uD > 0.) { if (max(a, sh) < .03) discard; o = vec4(0., 0., 0., uD); return; } float al = max(a, sh); o = vec4(Q(outc(c), c) * al, al); }`],
    glow: [COM + `layout(location=0) in vec4 iP; layout(location=1) in vec4 iC; out vec2 v; out vec3 c; void main(){ v = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; vec4 q = proj(iP.xyz); q.xy += v * iP.w * uF; c = iC.rgb * iC.a; gl_Position = q; }`, `#version 300 es
    precision highp float; in vec2 v; in vec3 c; out vec4 o; void main(){ float r = length(v), a = pow(max(0., 1. - r), 2.6) + .5 * exp(-abs(v.x) * 26.) * exp(-abs(v.y) * 5.) * (1. - r) + .5 * exp(-abs(v.y) * 26.) * exp(-abs(v.x) * 5.) * (1. - r); if (a < .004 || r > 1.) discard; o = vec4(c * a, 0.); }`],
    // the envelope: flaps that bend away from their hinges. uG: depth, half hinge, where it lies, how far it is open; drawn over everything, in the measure of the screen
    env: [`#version 300 es
    precision highp float; layout(location=4) in vec2 uv; uniform vec4 uG; uniform vec2 uE; uniform float uAs, uZm; out vec2 U, P; out vec3 N; out float H;
    float sd(float t){ float q = max(0., 1. - t), r = .045; return sqrt(q * q + 2. * r * q) / sqrt(1. + 2. * r); }
    void main(){ float t = uv.x, e = (uv.y * 2. - 1.) * sd(t), a = uG.w * (.55 + .45 * t), b = uG.w * (.55 + .9 * t), D = uG.x; float x = 0., z = 0.; for (int i = 0; i < 12; i++) { float q = (float(i) + .5) / 12. * t, g = uG.w * (.6 + .8 * q); x += cos(g) * D * t / 12.; z += sin(g) * D * t / 12.; } float g = uG.w * (.6 + .8 * t); vec3 n = vec3(-sin(g), 0., cos(g)), p = vec3(x, e * uG.y, z);
      U = vec2(t * D, e * uG.y); H = t; int k = int(uG.z + .5); vec3 q = k == 0 ? vec3(p.x - uAs, p.y, p.z) : k == 1 ? vec3(uAs - p.x, -p.y, p.z) : k == 2 ? vec3(p.y, 1. - p.x, p.z) : vec3(-p.y, p.x - 1., p.z); N = k == 0 ? n : k == 1 ? vec3(-n.x, -n.y, n.z) : k == 2 ? vec3(n.y, -n.x, n.z) : vec3(-n.y, n.x, n.z); P = q.xy; float w = 1. - q.z / 3.2; gl_Position = vec4(q.x / uAs * uZm, q.y * uZm, -.99 * w + uE.x * w, w); }`, `#version 300 es
    precision highp float; in vec2 U, P; in vec3 N; in float H; out vec4 o; uniform sampler2D uHt, uMk; uniform vec4 uG; uniform vec2 uE; uniform vec3 uSat, uSat2, uThr, uPl, uGd; uniform float uT, uAs, uOl, uZm;
    ` + CN.PICK + `
    float hash(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
    float sd(float t){ float q = max(0., 1. - t), r = .045; return sqrt(q * q + 2. * r * q) / sqrt(1. + 2. * r); }
    void main(){ int k = int(uG.z + .5); vec2 cell = vec2(float(k & 1), float(k >> 1)), l = vec2(clamp(U.x / uG.x, .003, .997), clamp(U.y / uG.y * .5 + .5, .003, .997)), uv = vec2((cell.x + l.x) * .5, 1. - (cell.y + 1. - l.y) * .5); bool bk = gl_FrontFacing; vec2 px = vec2(1. / 2048.), s = vec2(uG.x * 2., uG.y * 4.);
      float lod = max(0., log2(length(fwidth(uv)) * 1448.)), h = textureLod(uHt, uv, lod).r, hx = textureLod(uHt, uv + vec2(px.x, 0.), lod).r - textureLod(uHt, uv - vec2(px.x, 0.), lod).r, hy = textureLod(uHt, uv + vec2(0., px.y), lod).r - textureLod(uHt, uv - vec2(0., px.y), lod).r, mk = textureLod(uMk, uv, lod).r; vec2 gr = vec2(hx / (2. * px.x * s.x), hy / (2. * px.y * s.y)) * .016;
      // from the flap's own measure to the screen
      vec2 sg = k == 0 ? gr : k == 1 ? -gr : k == 2 ? vec2(gr.y, -gr.x) : vec2(-gr.y, gr.x); vec3 L = normalize(vec3(-.55, .62, .62)), n0 = normalize(N), n = bk ? normalize(vec3(n0.xy, -abs(n0.z))) * -1. : normalize(n0 + vec3(-sg, 0.) * min(1., 1.5 / (length(sg) + .01)));
      float wv = sin((U.x + U.y) * 900.) * sin((U.x - U.y) * 420.) * smoothstep(1.4, .5, fwidth(U.x) * 500.), thr = smoothstep(.2, .34, h), nl = max(dot(n, L), 0.), sheen = pow(max(0., dot(n0, normalize(vec3(.2 * sin(P.y * 2.), .5, .8)))), 8.);
      vec3 A = mix(mix(uSat, uSat2, smoothstep(-.9, 1.1, P.x * .8 - P.y * .5 + (k == 1 ? .35 : k > 1 ? .5 : 0.))), uThr, thr); A *= 1. + .03 * wv * (1. - thr); float oc = 1. - .5 * clamp(textureLod(uHt, uv, lod + 4.).r * 1.5 - h * 1.1, 0., 1.); if (bk) { A = uSat * .97; oc = 1.; }
      // the flap above throws its shadow
      float d1 = P.x + uAs - uE.y * sd(clamp(0., 0., 1.)), sdw = 1.; if (k > 0) { float q = abs(P.y), t = 0.; for (int i = 0; i < 7; i++) { float m = t + pow(.5, float(i) + 1.); if (sd(m) > q) t = m; } float e = P.x - (t * uE.y - uAs); sdw = 1. - .42 * exp(-max(e, 0.) * 13.) * uOl; } if (k > 1) { float q = abs(P.y), t = clamp(1. - q, 0., 1.), e = (uAs - t * uE.y * .865) - P.x; sdw *= 1. - .3 * exp(-max(e, 0.) * 13.) * uOl; }
      vec3 c = A * (vec3(.6, .57, .56) + vec3(.62, .59, .55) * nl) * oc * sdw + uSat * sheen * .05; if (!bk) { vec3 r = reflect(vec3(0., 0., -1.), n); vec3 pl = uPl * (.42 + .66 * nl) + .75 * smoothstep(.86, .97, dot(r, L)) + .1 * smoothstep(.2, .9, r.y); pl *= sdw; c = mix(c, pl, smoothstep(.6, .9, mk)); float gd = smoothstep(.12, .28, mk) * smoothstep(.6, .4, mk); c = mix(c, uGd * (.5 + .8 * nl) + .5 * pow(nl, 9.), gd); vec2 ce = floor(P * 9.); float tw = pow(max(0., sin(uT * 1.6 + hash(ce) * 40.)), 18.); c += vec3(1., .86, .58) * smoothstep(.5, .95, mk) * tw * .7; }
      vec3 q = Q(pow(c, vec3(1. / 2.2)), c); o = vec4(q, Q(1., 9.)); }`]
  };

  function theme(tpl) {
    const L = tpl.lux.rawda, hour = q => ({ top: lin(q.top), hz: lin(q.hz), key: lin(q.key).map(x => x * q.sun), amb: lin(q.amb).map(x => x * q.fill), gnd: lin(q.gnd).map(x => x * q.fill), deep: lin(q.deep) });
    const c = Object.assign({ stone: '#F3E4D6', stone2: '#E9D3C1', leaf: '#B4947A', leaf2: '#DCC3AA', stem: '#A48268', petal: '#FFF8F0', heart: '#E3B27E', gold: '#D3A261', pearl: '#F6EAE2', cloth: '#E9DACB', swan: '#FFFCF7', beak: '#E08A4A', tree: '#CFAE8F', cyp: '#8A8A70', hedge: '#DCC4AA', sat: '#F0DDCC', sat2: '#E4CDB9', thread: '#F0D9BF' }, L.c);
    return { c, a: hour(L.a), b: hour(L.b), gold: lin(L.gold || '#E2B877'), ink: lin(L.ink || '#7C4E22'), pl: lin(L.pl || '#C28E4C'), warm: lin(L.warm || '#FFC98A') };
  }
  // the two names, letters and nothing else
  function names(text, font, latin) {
    const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = g.strokeStyle = '#fff'; g.lineJoin = 'round';
    const L = text.split(' & '), rows = L.length > 1 ? [L[0], '&', L[1]] : [text]; let y = rows.length > 1 ? 262 : 490; g.direction = latin ? 'ltr' : 'rtl'; const fit = t => { g.font = `290px "${font}", serif`; return 290 * Math.min(1, 920 / g.measureText(t).width); }, Z = Math.max(Math.min(...rows.filter(t => t !== '&').map(fit)), 120);
    rows.forEach(t => { const amp = t === '&', z = amp ? 130 : Math.min(fit(t), Z * 1.25); g.font = amp ? '600 130px "Cormorant Garamond", serif' : `${z}px "${font}", serif`; g.lineWidth = amp ? 2 : 7; g.fillText(t, 512, y); g.strokeText(t, 512, y); y += 238; }); return c;
  }

  // create(host, {theme, names(), initials, font, tick}) draws the garden.
  // o.tick(S, now, {asp}) sets S.cam { z, y, hv, sx, sy }, S.day (0 morning .. 1 evening), S.env (null: no envelope, else how far it is open 0..1),
  // S.cur (curtains 0 closed .. 1 gone, null: none), S.nm (how much of the names is written), S.nz (where they stand), S.sw (place of the swans), S.k (0 swimming .. 1 heart), S.spd, S.calm
  function create(host, o) {
    const th = o.theme, S = { cam: { x: 0, y: EY, z: 9.4, hv: .36, sx: 0, sy: -.4 }, day: 0, env: null, cur: null, nm: 0, nz: .3, sw: -6, gap: 1.32, k: 0, spd: 0, calm: 0, a2: 0, fin: 0, E: 0, bu: 9, joy() { S.E = 1; S.bu = 0; } };
    let gl, PR, G, TX = {}, last = 0, RG = null; const small = matchMedia('(pointer:coarse)').matches || innerWidth < 600, BUF = {}, ID = rz(0), NB = small ? 44 : 64, r = rnd(19), BT = Array.from({ length: NB }, () => [r(), r(), r(), r(), r(), r()]); let LG = null;
    const buf = (k, L, dyn) => { const a = L instanceof Float32Array ? L : new Float32Array([].concat(...L)), b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, a, dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); BUF[k] = { b, n: a.length / 12, a }; };
    const tex = (src, unit, f = gl.RGBA, i = gl.RGBA, pre) => { const t = gl.createTexture(), par = (k, v) => gl.texParameteri(gl.TEXTURE_2D, k, v); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); if (pre) gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, i, f, gl.UNSIGNED_BYTE, src); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); par(gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); par(gl.TEXTURE_MAG_FILTER, gl.LINEAR); par(gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); par(gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.activeTexture(gl.TEXTURE0); return t; };
    function init(g, programs) {
      gl = g; PR = programs; RG = o.plain ? null : CN.rig(gl, SRC, { map: small ? 1536 : 2048 }); G = build(th); const L = G.grow; delete G.grow; Object.keys(G).forEach(k => { G[k] = SC.upload(gl, G[k], [3, 3, 3, 1, 2]); }); ['leaf', 'bloom', 'bud', 'pearl'].forEach(k => buf(k, L[k]));
      const q = rnd(23), bal = [], urn = [], puff = [], lily = [], card = [], W = [1, 1, 1, 1]; [-1, 1].forEach(s => {
        for (let z = -4.6; z > ZT; z -= .3) if (Math.abs(((-z - 4.3 + 1.925) % 3.85) - 1.925) > .3) bal.push([s * 3.05, .38, z, 1, 0, 0, 0, 0, ...W]); for (let x = 2.3; x < 14; x += .3) bal.push([s * x, .38, ZT, 1, 0, 0, 0, 0, ...W]);
        const U = [0, 1, 2, 3, 4].map(i => [s * 3.05, 1.25, -4.3 - i * 3.85, 1]).concat([[s * 1.9, 1.26, ZT, 1.1], [s * 5.4, 1.26, ZT, 1.1], [s * 9, 1.26, ZT, 1.1]]); U.forEach(([x, y, z, k]) => { urn.push([x, y, z, k, q() * 3, 0, 0, 0, ...W]); const n = z < -14 ? 26 : 40; for (let i = 0; i < n; i++) { const v = 1 - (i + .5) / n * 1.25, a = i * 2.4, R = Math.sqrt(Math.max(0, 1 - v * v)), f = .9 + .16 * q(); puff.push([x + .4 * k * R * Math.cos(a), y + (.72 + .42 * v) * k, z + .4 * k * R * Math.sin(a), .13 * f * k, a * 0, 0, 0, 0, f, f * .98, f * .95, 1]); const P = puff[puff.length - 1], e = nor([R * Math.cos(a), v, R * Math.sin(a)]); P[5] = Math.acos(clamp(e[1], -1, 1)); P[4] = Math.atan2(e[0], e[2]); } });
        // low bushes of blossom at the edge of the water
        for (let i = 0; i < 150; i++) { const z = -4.2 - q() * 18.6, v = q(); puff.push([s * (2.86 - .42 * Math.sqrt(v) * (.6 + .4 * Math.sin(z * 2.1))), .03 + .34 * (1 - v) * (.7 + .3 * Math.sin(z * 1.7)) + .04 * q(), z, .085 + .05 * q(), (q() - .5) * 1.2 - s * .6, .5 + .6 * q(), 0, 0, 1, .98, .95, 1]); }
        for (let i = 0; i < 9; i++) lily.push([s * (.95 + 1.1 * q()), .0, -1.5 - i * 1.7 - q(), .11 + .04 * q(), q() * 6, 0, 0, 0, ...W]);
        const T = (x, z, h, k, col) => { const R = [[0, 0, .5, 1], [.5, 0, .125, 1], [.625, 0, .125, 1], [.75, .5, .25, .5], [.75, 0, .25, .5]][k], c = lin(th.c[col]); card.push([s * x, k === 4 ? -.02 : .05, z, h, R[0], R[1], R[2], R[2] * 2 / R[3], ...c, R[3]]); };
        [[3.95, -6.2, 4.6, 1], [4.6, -8.2, 5.2, 2], [3.9, -11.8, 4.4, 2], [4.7, -13.6, 5.6, 1], [4, -17, 4.8, 1], [4.6, -20, 5.4, 2], [3.1, -25, 5.4, 1], [4.5, -25.5, 4.4, 2], [7.6, -25.2, 5.6, 1], [10.6, -25.6, 4.8, 2], [6.4, -3.6, 5.4, 1], [9.4, -6, 5.8, 2], [12.5, -9, 5.4, 1]].forEach(([x, z, h, k]) => T(x, z, h, k, 'cyp'));
        [[5.2, -10, 5.8, 0], [5.4, -15.5, 6.4, 0], [5.6, -22, 7, 0], [2.6, -30, 7.4, 0], [6.6, -29, 8.6, 0], [11, -30, 9, 0], [4, -33, 6, 3], [.9, -36, 5.4, 3], [8.6, -14, 7, 0], [12, -18, 8, 0], [8, -5, 6, 0]].forEach(([x, z, h, k]) => T(x, z, h, k, 'tree')); [[2.8, -26.5, 2.6], [6.6, -26.6, 3], [10.6, -27, 3], [1, -27.5, 2], [4.4, -27.6, 3.4], [6.4, -8, 2.4], [6.4, -13, 2.6], [6.4, -18, 2.6], [9.5, -11, 3]].forEach(([x, z, h]) => T(x, z, h, 4, 'hedge')); });
      card.sort((a, b) => a[2] - b[2]); buf('bal', bal); buf('urn', urn); buf('puff', puff); buf('lily', lily); buf('card', card); buf('fly', new Float32Array(NB * 12), 1); buf('flyl', new Float32Array(NB * 12), 1);
      { const va = gl.createVertexArray(), b = gl.createBuffer(), n = 260; gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, n * 32, gl.DYNAMIC_DRAW); [0, 1].forEach(l => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 32, l * 16); gl.vertexAttribDivisor(l, 1); }); gl.bindVertexArray(null); BUF.glow = { va, b, n, a: new Float32Array(n * 8) }; }
      const A = window.WaadRawdaArt; TX.tx = tex(o.names ? o.names() : names('', 'serif'), 0); TX.tr = tex(A.trees(small ? 768 : 1024), 7, gl.RGBA, gl.RGBA, true);
      if (o.initials != null) { LG = host.clientWidth / Math.max(1, host.clientHeight); const E = A.envelope(2 * LG, small ? 1536 : 2048, o.initials, o.font || 'serif'); TX.ht = tex(E[0], 8, gl.RED, gl.R8); TX.mk = tex(E[1], 9, gl.RED, gl.R8); } gl.activeTexture(gl.TEXTURE0);
    }
    function mirror(w, h, film) {
      if (TX.rw === w && TX.rh === h && TX.rk === film) return; TX.rk = film; if (TX.ref) { gl.deleteTexture(TX.ref); gl.deleteRenderbuffer(TX.rd); gl.deleteFramebuffer(TX.rf); } TX.rw = w; TX.rh = h; TX.ref = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TX.ref); gl.texStorage2D(gl.TEXTURE_2D, 1, film ? gl.RGBA16F : gl.RGBA8, w, h); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR)); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
      TX.rd = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, TX.rd); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); TX.rf = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, TX.rf); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, TX.ref, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, TX.rd); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    const mix3 = (a, b, t) => a.map((x, i) => lerp(x, b[i], t));
    function draw(now, v) { if (!(RG && RG.state < 2 && RG.ready())) return paint(now, v, false); if (RG.fresh) { paint(now, v, false); RG.keep(v.W, v.H); } paint(now, v, true); }
    function paint(now, v, film) {
      const { px, rm } = v; let { W, H } = v; if (film) { const z = RG.size(W, H); if (!z) return paint(now, v, false); [W, H] = z; }
      const t = rm ? 5 : now / 1000, dt = Math.min(.05, last ? now / 1000 - last : .016), asp = W / H; last = now / 1000; if (o.tick) o.tick(S, now, { asp }); S.E = Math.max(0, S.E - dt * .45); S.bu += dt;
      const c = S.cam, CR = ry(px * .025), CP = [c.x + px * .12, c.y, c.z], fy = 1 / c.hv, d = S.day, Q = {}; ['top', 'hz', 'key', 'amb', 'gnd', 'deep'].forEach(k => { Q[k] = mix3(th.a[k], th.b[k], d); });
      // the swans: they face each other across the middle, breath and wings
      const parts = [], flap = rm ? 0 : S.E * S.E * (.5 - .5 * Math.cos(S.E * 19)), sg = lerp(S.gap, .78, S.k), SW = [-1, 1].map((s, i) => { const q = { x: s * sg, z: S.sw + .0 * i, yaw: s < 0 ? 0 : PI }; const bob = rm ? 0 : .012 * Math.sin(t * 1.3 + i * 1.9), k = clamp(S.k + (rm ? 0 : .03 * Math.sin(t * .7 + i * 2.4) + (1 - S.k) * .1 * Math.max(0, Math.sin(t * .4 + i * 2))), 0, 1.1), N = WS.bend(k), R = mul(ry(q.yaw + (rm ? 0 : .05 * Math.sin(t * .5 + i * 2) * (1 - S.k))), rz(rm ? 0 : .012 * Math.sin(t * 1.1 + i))), O = [q.x, bob + .012, q.z], at = p => app(R, p).map((x, j) => x + O[j]), HG = WS.HINGE, op = flap * 1.05 + (rm ? 0 : .014 * Math.sin(t * 1.7 + i)), a = Math.atan2(N[4][1] - N[3][1], N[4][0] - N[3][0]);
        parts.push(['sbody', R, O, N], ['sneck', R, O, N], ['swl', mul(R, mul(rx(op), rz(-op * .35))), at(HG), N], ['swr', mul(R, mul(rx(-op), rz(-op * .35))), at([HG[0], HG[1], -HG[2]]), N], ['shead', mul(R, rz(a)), at([N[4][0], N[4][1], 0]), N]); return [q.x, q.z, Math.cos(q.yaw), Math.sin(q.yaw)]; });
      const GL = BUF.glow.a; let ng = 0; const glow = (x, y, z, s, col, k) => { if (k > .004 && ng < BUF.glow.n) GL.set([x, y, z, s, ...col, k * (film ? 1 : .8)], ng++ * 8); }, B = BUF.fly.a, GD = [1, .8, .5], lit = .3 + .7 * d;
      // petals that drift, and those that burst at the end
      BT.forEach((q, i) => { const burst = i % 2 && S.bu < 5 && !rm, w = S.bu, T = t * (.1 + .07 * q[3]), y0 = 5.6 - ((q[1] * 5.6 + T * 3) % 5.6), x = (q[0] * 2 - 1) * 2.6 + .3 * Math.sin(t * .6 + i), z = CP[2] - 3 - q[2] * 9; const a = q[0] * TAU, k = (1 - Math.exp(-w * 1.5)) / 1.5, e = 1.2 + 1.8 * q[1]; const on = y0 < .03; B.set(burst ? [Math.cos(a) * e * k * 1.3, Math.max(.02, .9 + (1.2 + 2.6 * q[2]) * k - .3 * w * w * .5), S.sw + .4 + Math.sin(a) * e * k, (.05 + .03 * q[3]) * Math.min(1, w * 5) * Math.min(1, 5 - w), i + w * 2, Math.sin(w * 3 + i) * 1.3, Math.cos(w * 2 + i), 0, 1, 1, 1, 1] : [x, Math.max(.02, y0), z, (.035 + .02 * q[4]) * Math.min(1, (5.6 - y0) * 3), i + t * (on ? .05 : .8), on ? 1.5 : Math.sin(t * 1.1 + i) * 1.2, on ? 0 : Math.cos(t * .9 + i), 0, 1, 1, 1, 1], i * 12); });
      for (let i = 0; i < 26; i++) glow(((i * .618) % 1 * 2 - 1) * 2.4 + .2 * Math.sin(t * .3 + i), .3 + ((i * .37) % 1) * 4 + .2 * Math.sin(t * .4 + i * 2), CP[2] - 3.5 - (i * .77 % 1) * 8, .04, GD, .55 * lit * Math.pow(.5 + .5 * Math.sin(t * 1.3 + i * 4), 6));
      if (S.nm > .01 && S.nm < .995) for (let i = 0; i < 34; i++) { const h = S.nm * 1.5 - .25 - (i * .618 % 1) * .22, x = -(h - .1 - .5) * 1.9 * 1.1, y = NY + ((i * .381) % 1 - .5) * 1.7; glow(x, y, S.nz + .08, .05 + .05 * (i % 3), [1, .87, .62], .9 * Math.pow(.5 + .5 * Math.sin(t * 8 + i * 5), 2) * Math.min(1, S.nm * 6) * Math.min(1, (1 - S.nm) * 6)); }
      if (S.nm > .9) for (let i = 0; i < 9; i++) { const f = Math.pow(Math.max(0, Math.sin(t * .9 + i * 2.1)), 10); glow(((i * .618) % 1 - .5) * 1.5, NY + ((i * .381) % 1 - .5) * 1.5, S.nz + .08, .1, [1, .9, .7], .7 * f * S.nm); }
      for (let i = 0; i < BUF.lily.n; i++) { const p = BUF.lily.a, j = i * 12, f = rm ? 1 : .85 + .15 * Math.sin(t * 8 + i * 5) * Math.sin(t * 5 + i); glow(p[j], .09, p[j + 2], .3, [1, .62, .28], .55 * d * f); }
      for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + t * .3; glow(1.16 * Math.cos(a), .2 + .06 * Math.sin(t * 7 + i * 3), ZF + 1.16 * Math.sin(a), .16, [1, .97, .92], .07); }
      // the end: the fountain leaps up and sparks of gold rise round the names
      if (S.fin > .01) for (let i = 0; i < 56; i++) { const u = (t * (.11 + .05 * (i % 4)) + i * .618) % 1, a = i * 2.399, w = (t * .55 + i / 56) % 1; if (i < 30) glow(1.25 * Math.sin(a) * (.5 + u * .6) + .1 * Math.sin(t + i), .9 + u * 4.4, S.nz - .2 + .5 * Math.cos(a), .035 + .04 * (i % 3), GD, 1.1 * S.fin * Math.sin(u * PI) * (.55 + .45 * Math.sin(t * 5 + i * 3))); else glow(.42 * w * Math.cos(a), 3.2 + (3.4 * w - 4.1 * w * w) * S.fin, ZF + .42 * w * Math.sin(a), .12, [1, .97, .9], .34 * S.fin * (1 - w * .6)); }
      gl.bindBuffer(gl.ARRAY_BUFFER, BUF.glow.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, GL); gl.bindBuffer(gl.ARRAY_BUFFER, BUF.fly.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, B); { const K = BUF.flyl.a; K.set(B); for (let i = 0; i < NB; i++) { const j = i * 12 + 3; if (i % 3) K[j] = 0; else K[j] *= 1.9; } gl.bindBuffer(gl.ARRAY_BUFFER, BUF.flyl.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, K); }

      const use = (k, mir = 1) => { const { p, u } = film && RG.PR[k] || PR[k]; gl.useProgram(p); const f3 = (n, v) => u[n] && gl.uniform3fv(u[n], v), f1 = (n, v) => u[n] && gl.uniform1f(u[n], v); f3('uCP', CP); if (u.uCR) gl.uniformMatrix3fv(u.uCR, false, CR); if (u.uF) gl.uniform2f(u.uF, fy / asp, fy); if (u.uSh) gl.uniform2f(u.uSh, c.sx, c.sy); f1('uT', t % 4000); f1('uMir', mir); f1('uDay', d); f1('uW', rm ? 0 : .05); f3('uTop', Q.top); f3('uHz', Q.hz); f3('uKey', Q.key); f3('uAmb', Q.amb); f3('uGnd', Q.gnd); f3('uDeep', Q.deep); f3('uWarm', th.warm); if (film) RG.uniforms(u); return u; };
      const attr = q => { gl.bindBuffer(gl.ARRAY_BUFFER, q.b); [5, 6, 7].forEach((l, i) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 48, i * 16); gl.vertexAttribDivisor(l, 1); }); };
      const one = (u, k, R = ID, O = [0, 0, 0], N) => { const g = G[k]; gl.uniformMatrix3fv(u.uR, false, R); gl.uniform3fv(u.uO, O); if (N && u.uN) gl.uniform2fv(u.uN, [].concat(...N)); gl.bindVertexArray(g.va); [5, 6, 7].forEach(l => gl.disableVertexAttribArray(l)); gl.vertexAttrib4f(5, 0, 0, 0, 1); gl.vertexAttrib4f(6, 0, 0, 0, 0); gl.vertexAttrib4f(7, 1, 1, 1, 0); gl.drawElements(gl.TRIANGLES, g.n, gl.UNSIGNED_SHORT, 0); };
      const many = (u, k, b = k, O = [0, 0, 0], part = 1) => { const g = G[k], q = BUF[b]; if (u.uR) gl.uniformMatrix3fv(u.uR, false, ID); if (u.uO) gl.uniform3fv(u.uO, O); gl.bindVertexArray(g.va); attr(q); gl.drawElementsInstanced(gl.TRIANGLES, g.n, gl.UNSIGNED_SHORT, 0, Math.ceil(q.n * part)); };
      const X = asp > 1.5 ? [0, -1, 1, -2, 2] : asp > .75 ? [0, -1, 1] : [0], bay = (u, z, lod) => [0, -1, 1, -2, 2].forEach(i => { const O = [i * AX * 2, 0, z]; if (Math.abs(i) < 2 || X.length > 3) one(u, 'arch', ID, O); if (!X.includes(i) || lod > 1 && i) return; one(u, 'stem', ID, O); many(u, 'leaf', 'leaf', O); if (lod < 3) { many(u, 'bloom', 'bloom', O); many(u, 'bud', 'bud', O); } many(u, 'pearl', 'pearl', O); });
      const still = (u, lod) => { if (u.uFade) gl.uniform1f(u.uFade, 1); if (CP[2] > -1) { if (lod) X.forEach(i => one(u, 'arch', ID, [i * AX * 2, 0, 0])); else bay(u, 0, 0); } if (S.a2 > .01) { if (u.uFade) gl.uniform1f(u.uFade, S.a2 * 1.01); if (lod) one(u, 'arch', ID, [0, 0, Z2]); else bay(u, Z2, 2); if (u.uFade) gl.uniform1f(u.uFade, 1); } one(u, 'wall'); one(u, 'fount', ID, [0, 0, ZF]); many(u, 'bal'); many(u, 'urn'); many(u, 'puff', 'puff', [0, 0, 0]); };
      const swans = u => parts.forEach(([k, R, O, N]) => one(u, k, R, O, N)), flat = mir => { gl.enable(gl.BLEND); gl.depthMask(false); if (film) gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); else gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); let u = use('card', mir); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, TX.tr); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(u.uTr, 7); many(u, 'card'); u = use('fall', mir); gl.bindVertexArray(null); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 26, 78); gl.disable(gl.BLEND); gl.depthMask(true); };
      const sky = mir => { use('bg', mir); gl.bindVertexArray(null); gl.depthMask(false); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthMask(true); };
      [0, 1, 2].forEach(i => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, null); }); let u;
      if (film) { const to = [0, 1.6, -9.5]; RG.light({ at: to.map((x, i) => x + LD[i] * 40), to, tan: .36, near: 22, far: 60, size: .5 }); RG.shadow(() => { const { p, u } = RG.PR.cast || PR.cast; gl.useProgram(p); RG.uniforms(u); const z = CP[2]; CP[2] = 9; still(u, 0); CP[2] = z; }, 'g' + X.length + (S.a2 > .5)); }
      const ms = W * H > 9e5 ? .38 : .5, mw = Math.max(2, Math.round(W * ms)), mh = Math.max(2, Math.round(H * ms)); mirror(mw, mh, film); gl.bindFramebuffer(gl.FRAMEBUFFER, TX.rf); gl.viewport(0, 0, mw, mh); gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT); sky(-1); u = use('mesh', -1); still(u, 1); swans(u); flat(-1);
      if (film) RG.open(); else { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); } u = use('mesh'); still(u, 0); swans(u); many(u, 'lily'); many(u, 'puff', 'fly'); many(u, 'leaf', 'flyl');
      if (S.cur != null && S.cur < 1) { const D = 3.6, h = D * c.hv, w = h * asp, mid = c.y - c.sy * h; [-1, 1].forEach(s => one(u, 'cloth', [-s * w * (asp > 1 ? .56 : .6), 0, 0, 0, h * .31, 0, 0, 0, .5], [s * w * (1.06 + 1.35 * S.cur), mid - h * 1.18, c.z - D])); }
      u = use('water'); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TX.ref); gl.uniform1i(u.uRef, 0); gl.uniform2f(u.uRes, W, H); gl.uniform4fv(u.uSw, [].concat(...SW)); gl.uniform1f(u.uSpd, S.spd); gl.bindVertexArray(null); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); sky(1); flat(1);
      gl.enable(gl.BLEND); gl.depthMask(false); const over = () => film ? gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE) : gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      if (S.nm > .01 && CP[2] > S.nz + .3) { over(); u = use('text'); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TX.tx); gl.uniform1i(u.uTx, 0); gl.uniform3fv(u.uO, [0, NY, S.nz]); gl.uniform1f(u.uWd, 2.15); gl.uniform1f(u.uA, S.nm); gl.uniform3fv(u.uGold, th.gold); gl.uniform3fv(u.uInk, th.ink); gl.uniform3fv(u.uPl, th.pl); if (u.uD) gl.uniform1f(u.uD, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); if (film) { gl.colorMask(false, false, false, true); gl.blendFunc(gl.ONE, gl.ZERO); gl.uniform1f(u.uD, CP[2] - S.nz); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.colorMask(true, true, true, true); } }
      if (film) gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE); else gl.blendFunc(gl.ONE, gl.ONE); use('glow'); gl.bindVertexArray(BUF.glow.va); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, ng); gl.disable(gl.BLEND); gl.depthMask(true);
      // the envelope lies over it all, the left flap on top
      if (S.env != null && S.env < 1 && TX.ht) {
        gl.clear(gl.DEPTH_BUFFER_BIT); u = use('env'); [[8, TX.ht, 'uHt'], [9, TX.mk, 'uMk']].forEach(([i, x, n]) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform1i(u[n], i); }); gl.activeTexture(gl.TEXTURE0); gl.uniform1f(u.uAs, asp); [['uSat', 'sat'], ['uSat2', 'sat2'], ['uThr', 'thread'], ['uPl', 'pearl'], ['uGd', 'gold']].forEach(([n, k]) => u[n] && gl.uniform3fv(u[n], lin(th.c[k])));
        const F = window.WaadRawdaArt.flaps(2 * asp), e = S.env, A = [sm(0, .5, e), sm(.12, .62, e), sm(.26, .86, e), sm(.3, .95, e)], z = 1 + .55 * sm(.45, 1, e); gl.uniform1f(u.uZm, z); gl.uniform1f(u.uOl, 1 - sm(0, .25, e)); gl.bindVertexArray(G.flap.va); [3, 2, 1, 0].forEach(k => { gl.uniform4f(u.uG, F[k][0], F[k][1], k, A[k] * (k > 1 ? 1.75 : 1.7)); gl.uniform2f(u.uE, .0012 * (k === 0 ? 0 : k === 1 ? 1 : 2), F[0][0]); gl.drawElements(gl.TRIANGLES, G.flap.n, gl.UNSIGNED_SHORT, 0); });
      }
      gl.bindVertexArray(null); if (film) { const e = S.env != null && S.env < .6; RG.close({ focus: e ? 9 : Math.max(5, c.z - S.nz + (S.foc || 0)), blur: .0024 + .008 * S.calm, most: .0026 + .006 * S.calm, bloom: .1, from: 1.35, vig: .12, knee: .78, split: true, contrast: .06 }); }
    }
    SRC.cast = CN.CAST; const st = SC.stage(host, Object.assign({ film: () => RG }, o), SRC, init, draw); if (st.ok) { st.state = S; st.film = () => !!(RG && RG.live); } return st;
  }
  window.WaadRawda3D = { create, theme, names, EY, NY, Z2, M: { kit, part, table, sm, nor, rnd } };
})();
