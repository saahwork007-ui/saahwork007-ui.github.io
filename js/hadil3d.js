/* Waad — the real-time terrace of «hadil»: at sunset the bride and the groom let two doves fly; the camera follows one of them over
   the marble to a card with a ribbon and a seal, where the invitation writes itself. Scrolling walks on past the card and over a
   stone jetty on the lake, to an arch of flowers where the doves draw a heart round the two names.
   Plain WebGL2 on the stage of scene3d.js with the film camera of cine3d.js; the models come from hadil-models.js, the drawings from
   hadil-art.js; every part is made here in code, no downloaded files.
   Units: metres, the marble is y = 0, the lake y = -2.2. The couple stands at x = -0.5, z = 0, the card at CX, CZ, the last arch at AZ. */
(function () {
  'use strict';
  const SC = window.WaadScene, CN = window.WaadCine, M = window.WaadHadilModels, A = window.WaadHadilArt, { part, table, sm, nor, rnd } = window.WaadRawda3D.M, { lin, mul, rx, ry, rz } = SC.m, { clamp, lerp } = SC, PI = Math.PI, TAU = PI * 2;
  const CX = 3, CZ = -6.2, CY = 1.575, CW = .38, CH = .57, JX = 1.75, AZ = -26, HY = 2.62, HS = .78, HV = .42;
  const LD = nor([-.50, .60, .62]), SUN = nor([.155, .040, -1]);
  // a value that passes through [time, ...values] without corners
  const track = (K, u) => { let i = 0; while (i < K.length - 2 && u > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], h = b[0] - a[0], t = clamp((u - a[0]) / h, 0, 1), p = K[i - 1], q = K[i + 2], d = (x, y, k) => (y[k] - x[k]) / (y[0] - x[0]), H = [(1 + 2 * t) * (1 - t) ** 2, t * (1 - t) ** 2 * h, t * t * (3 - 2 * t), t * t * (t - 1) * h]; return a.slice(1).map((_, j) => { const k = j + 1, m0 = p ? d(p, b, k) : 0, m1 = q ? d(a, q, k) : 0; return H[0] * a[k] + H[1] * m0 + H[2] * b[k] + H[3] * m1; }); };
  const heart = t => [16 * Math.sin(t) ** 3 / 17, (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t) + 2.5) / 17]; // t 0: the notch, PI: the point below

  // ---------- architecture ----------
  function build(th) {
    const c = th.c, G = {}, st = c.stone, s2 = c.stone2, AX = 1.72, FX = 1.42;
    const bx = (K, x, z, w, d, y0, y1, col = st) => K.box(x - w, x + w, y0, y1, z - d, z + d, col, 10);
    const column = (K, x, z, y0, y1, r) => {
      bx(K, x, z, r * 1.5, r * 1.5, y0, y0 + r * .42); K.loft([x, 0, z], [[r * 1.36, y0 + r * .42], [r * 1.48, y0 + r * .58], [r * 1.36, y0 + r * .76], [r * 1.14, y0 + r * .82], [r * 1.12, y0 + r * .96], [r * 1.28, y0 + r * 1.08], [r * 1.24, y0 + r * 1.2], [r * 1.04, y0 + r * 1.28]], st, 10, 30, 40);
      const a = y0 + r * 1.28, b = y1 - r * 2.5; K.surf((u, w) => { const q = w * TAU, R = r * lerp(1, .85, Math.pow(u, 1.5)); return [x + R * Math.sin(q), lerp(a, b, u), z + R * Math.cos(q)]; }, 8, 96, st, 11); const t = r * .85;
      K.loft([x, 0, z], [[t, b], [t * 1.16, b + r * .06], [t * 1.14, b + r * .18], [t * .98, b + r * .24], [t * .98, b + r * 1.0], [t * 1.08, b + r * 1.7], [t * 1.36, b + r * 2.1]], st, 10, 22, 32);
      for (let q = 0; q < 2; q++) for (let i = 0; i < 8; i++) { const g = (i + q * .5) / 8 * TAU, h = r * (q ? 1.75 : 1.0), ca = Math.cos(g), sa = Math.sin(g); K.surf((u, w) => { const k = (w - .5) * 2, e = r * .36 * (1 - Math.pow(u, 3) * .6) * (1 + .14 * Math.cos(u * 22)), d = t * 1.02 + r * (.10 * u + .42 * Math.pow(u, 5) + .06 * (1 - k * k) + q * .03), y = b + r * .25 + h * Math.sin(Math.min(1, u * 1.1) * PI * .55) - r * .25 * Math.pow(u, 7); return [x + d * sa + k * e * ca, y, z + d * ca - k * e * sa]; }, 9, 4, s2, 10); }
      for (let i = 0; i < 4; i++) { const g = (i + .5) / 4 * TAU, ca = Math.cos(g), sa = Math.sin(g); K.tube(u => { const q = u * 9.5, e = r * .36 * (1 - u * .86), d = r * 1.30 + e * Math.cos(q); return [x + d * sa, b + r * 1.95 + e * Math.sin(q), z + d * ca]; }, u => r * .1 * (1 - u * .5), 34, 6, st, 10); }
      bx(K, x, z, r * 1.36, r * 1.36, y1 - r * .38, y1);
    };
    const bow = (K, ax, y, h, d, th2) => { const P = (u, o) => { const a = u * PI; return [-(ax + o) * Math.cos(a), y + (h + o) * Math.sin(a)]; }; [1, -1].forEach(s => K.surf((u, w) => [...P(u, lerp(0, th2, w)), s * d], 64, 2, st, 10, s > 0)); K.surf((u, w) => [...P(u, 0), lerp(-d, d, w)], 64, 2, s2, 10); K.surf((u, w) => [...P(u, th2), lerp(d, -d, w)], 64, 2, st, 10); [[.03, .026], [.10, .014], [th2 - .07, .020], [th2 - .015, .032]].forEach(([o, r]) => K.tube(u => [...P(u, o), d + .006], r, 64, 7, st, 10)); };
    G.archA = part(K => { [-1, 1].forEach(s => column(K, s * AX, 0, 0, 2.72, .20)); bow(K, AX - .16, 2.72, 1.12, .17, .36); });
    G.archF = part(K => { [-1, 1].forEach(s => column(K, s * FX, 0, 0, 2.70, .15)); bow(K, FX - .12, 2.70, 1.42, .13, .28); });
    // rails: a plinth, balusters, a moulded top; piers between them
    const BAL = [];
    const rail = (K, x0, z0, x1, z1) => { const al = x0 === x1, L = al ? Math.abs(z1 - z0) : x1 - x0, box = (w, a, b, col = st) => al ? K.box(x0 - w, x0 + w, a, b, Math.min(z0, z1), Math.max(z0, z1), col, 10) : K.box(x0, x1, a, b, z0 - w, z0 + w, col, 10); box(.15, 0, .10); box(.12, .10, .15, s2); box(.10, .80, .84, s2); box(.145, .84, .90); box(.16, .90, .95); const n = Math.round(L / .235); for (let i = 0; i < n; i++) { const t = (i + .5) / n; BAL.push([lerp(x0, x1, t), .15, lerp(z0, z1, t), 1]); } };
    const pier = (K, x, z, w = .23, h = 1.0) => { bx(K, x, z, w + .03, w + .03, 0, .12); bx(K, x, z, w, w, .12, h - .10); bx(K, x, z, w - .07, w + .012, .22, h - .2, s2); bx(K, x, z, w + .012, w - .07, .22, h - .2, s2); bx(K, x, z, w + .025, w + .025, h - .10, h - .06); bx(K, x, z, w + .06, w + .06, h - .06, h); };
    const bal = (n, k) => part(K => { K.box(-.072, .072, 0, .055, -.072, .072, st, 10); K.loft([0, 0, 0], [[.058, .055], [.064, .075], [.050, .095], [.034, .115], [.044, .145], [.072, .205], [.080, .265], [.066, .345], [.042, .425], [.030, .485], [.034, .515], [.052, .535], [.052, .555], [.040, .570], [.040, .580]], st, 10, n, k); K.box(-.068, .068, .58, .65, -.068, .068, st, 10); }); G.bal = bal(36, 16); G.balL = bal(18, 8);
    G.near = part(K => { rail(K, -9, -3.6, .12, -3.6); rail(K, .58, -3.6, 1.50, -3.6); pier(K, .35, -3.6); pier(K, 1.75, -3.6); pier(K, -3.2, -3.6); rail(K, .55, -3.9, .55, -8.8); });
    G.rail = part(K => {
      pier(K, .55, -9); rail(K, 2.95, -9, 12, -9); pier(K, 2.8, -9); column(K, 3.80, -7.05, 1.32, 4.9, .27); bx(K, 3.80, -7.05, .46, .46, 0, .12); bx(K, 3.80, -7.05, .42, .42, .12, 1.22); bx(K, 3.80, -7.05, .47, .47, 1.22, 1.32);
      column(K, 5.15, -5.8, 1.05, 4.9, .27); bx(K, 5.15, -5.8, .42, .42, 0, .95); bx(K, 5.15, -5.8, .47, .47, .95, 1.05); rail(K, 4.4, -6.3, 4.72, -6.3);
    });
    // the stone table of the card: three stout balusters and a slab with a round edge
    G.table = part(K => {
      bx(K, CX, CZ + .05, .74, .30, 0, .10); bx(K, CX, CZ + .05, .70, .27, .10, .17, s2);
      [-.48, 0, .48].forEach(x => { bx(K, CX + x, CZ + .05, .125, .125, .17, .23); K.loft([CX + x, 0, CZ + .05], [[.098, .23], [.108, .255], [.085, .285], [.062, .31], [.080, .355], [.112, .43], [.122, .50], [.102, .615], [.074, .715], [.054, .765], [.060, .79], [.092, .81], [.092, .835], [.070, .85]], st, 10, 46, 32); bx(K, CX + x, CZ + .05, .12, .12, .85, .895); });
      const E = [[-.40, .985], [-.40, 1], [.0, 1], [.40, 1], [.425, .997], [.440, .985], [.444, .965], [.436, .945], [.420, .935], [.405, .930], [.395, .915], [.375, .905], [.0, .895], [-.40, .895]];
      K.surf((u, w) => { const x = lerp(-.86, .86, w), k = .07 * (1 - (x / .86) ** 2), n = E.length - 1, i = Math.min(n - 1, Math.floor(u * n)), f = u * n - i, z = lerp(E[i][0], E[i + 1][0], f), y = lerp(E[i][1], E[i + 1][1], f); return [CX + x, y, CZ + .05 + z + (z > 0 ? k * z / .44 - z * .16 : 0)]; }, 52, 24, st, 18);
      [-1, 1].forEach(s => K.surf((u, w) => [CX + s * .86, lerp(.9, .998, u), CZ + .05 + lerp(-.40, .43, w)], 1, 1, st, 18, s < 0));
    });
    G.urn = part(K => K.loft([0, 0, 0], [[.12, 0], [.125, .03], [.060, .06], [.045, .10], [.095, .14], [.170, .22], [.200, .30], [.185, .35], [.215, .38], [.205, .40], [.01, .37]], st, 10, 30, 36, (a, u) => 1 + .045 * Math.abs(Math.sin(a * 9)) * Math.sin(Math.min(1, u * 1.35) * PI)));
    G.post = part(K => { pier(K, 0, 0, .13, .72); });
    G.lamp = part(K => { K.box(-.075, .075, 0, .02, -.075, .075, c.iron, 16); K.box(-.07, .07, .24, .26, -.07, .07, c.iron, 16); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([x, z]) => K.box(x * .064 - .005, x * .064 + .005, .02, .24, z * .064 - .005, z * .064 + .005, c.iron, 16)); K.loft([0, 0, 0], [[.085, .26], [.05, .30], [.018, .325], [.012, .34]], c.iron, 16, 8, 4); K.loft([0, 0, 0], [[.028, .02], [.028, .11], [.004, .115]], '#FFF1DC', 25, 6, 12); K.loft([0, .115, 0], [[.004, 0], [.011, .02], [.001, .055]], '#FFD890', 17, 6, 8); });
    G.card = part(K => K.surf((u, w) => [lerp(-CW - .03, CW + .03, w), lerp(-CH - .03, CH + .03, u), 0], 1, 1, c.paper, 32, 1));
    ['dove', 'bride', 'groom', 'ribbon', 'seal', 'veil', 'drape'].forEach(k => { G[k] = M[k](c); }); Object.assign(G, M.flowers(c));

    // ---------- what grows ----------
    const tn = c.petal ? lin(c.petal) : undefined, bd = { A: M.bed(77, tn), B: M.bed(12), C: M.bed(31, tn), R: M.bed(57, tn), F: M.bed(93, tn) }, ell = (ax, y, h, o = 0) => u => [-(ax + o) * Math.cos(u * PI), y + (h + o) * Math.sin(u * PI), .16];
    M.hair(bd.B);
    { // the great arch over the couple
      const b = bd.A, P = ell(AX - .10, 2.72, 1.18, .04); b.swag(P, 5.4, .27, { n: 50, l: 160, rose: .42, gyp: .22, s: 1.08 });
      for (let i = 0; i < 46; i++) { const u = .02 + .96 * (i + b.r()) / 46, p = P(u), s = Math.min(u, 1 - u); b.vine([p[0] * .94, p[1] - .12, .10 + .2 * b.r()], s < .16 ? .65 + .7 * b.r() : .22 + .36 * b.r(), {}); }
      [-1, 1].forEach(s => { b.swag(u => [s * (AX - .02 + .10 * Math.sin(u * 9)), lerp(2.7, 1.35, u), .18], 1.4, .17, { n: 34, l: 120, rose: .12, gyp: .3 }); for (let i = 0; i < 9; i++) b.vine([s * (AX - .34 + .5 * b.r()), 2.6 - .5 * b.r(), .22], .7 + .8 * b.r()); });
    }
    { // the last arch
      const b = bd.F, P = ell(FX - .08, 2.70, 1.46, .04); b.swag(P, 5.2, .23, { n: 52, l: 150, rose: .42, gyp: .22 });
      for (let i = 0; i < 26; i++) { const u = .02 + .96 * (i + b.r()) / 26, p = P(u), s = Math.min(u, 1 - u); b.vine([p[0] * .95, p[1] - .10, .10 + .14 * b.r()], s < .2 ? .5 + .6 * b.r() : .16 + .22 * b.r(), {}); }
      [-1, 1].forEach(s => { b.swag(u => [s * (FX + .12 * Math.sin(u * 7)), lerp(2.8, .12, u), .13], 2.7, .15, { n: 40, l: 120, rose: .32, gyp: .3 }); b.bunch([s * (FX + .04), .22, .30], .36, 46, { rose: .5, gyp: .3 }); });
    }
    { // rails with their urns, the foreground, the posts of the jetty
      const b = bd.R, top = (x, z, R = .25) => b.bunch([x, 1.0 + .46, z], R, 64, { rose: .18, gyp: .32, low: 1.15, h: .92 }); top(.35, -3.6); top(-3.2, -3.6); top(2.8, -9); top(.55, -9);
      [[-.55, .75], [-1.75, .7], [1.28, .5], [-2.6, .6]].forEach(([x, w]) => { b.swag(u => [x + (u - .5) * w, .97 + .02 * Math.sin(u * 8), -3.48], w, .13, { n: 90, l: 170, gyp: .34 }); for (let i = 0; i < 7; i++) b.vine([x + (b.r() - .5) * w, .95, -3.40], .28 + .45 * b.r(), { f: .5 }); });
      for (let k = 0; k < 5; k++) [-1, 1].forEach(s => { const z = -11.6 - k * 2.9; b.bunch([JX + s * 1.12, .83, z], .20, 34, { rose: .5, gyp: .25, h: .9 }); for (let i = 0; i < 4; i++) b.vine([JX + s * 1.12 + (b.r() - .5) * .25, .78, z + .16], .25 + .3 * b.r()); });
    }
    { // round the card: big roses close to it, light sprays above them, a bough over the corner, a fall of roses down the table
      const b = bd.C, T = 1, side = (s, L) => L.forEach(([x, y, z, q]) => { const p = [CX + s * x, T + y, CZ + z]; b.face('roseX', p, [s * .35 + (b.r() - .5) * .5, .35 + .3 * b.r(), 1], q); b.leaves([p[0], p[1], p[2] - .05], 7, q * 1.1, .10); });
      side(-1, [[.425, .145, .02, .135], [.50, .04, .12, .105], [.56, .20, -.10, .10]]); side(1, [[.440, .235, .0, .135], [.52, .10, .02, .12], [.40, .045, .10, .080], [.60, .30, -.12, .10]]);
      [[-1, .43, .34, 34], [-1, .46, .52, 26], [1, .45, .44, 34], [1, .50, .62, 26], [-1, .42, .05, 16], [1, .62, .06, 18]].forEach(([s, x, y, n]) => {
        for (let i = 0; i < n; i++) { const a = b.r() * TAU, q = .13 * Math.sqrt(b.r()), p = [CX + s * x + q * Math.cos(a), T + y + q * 1.3 * Math.sin(a), CZ - .06 + .12 * b.r()]; b.face(b.r() < .62 ? 'daisy' : 'gyp', p, [(b.r() - .5) * .9, .2 + b.r() * .5, 1], .015 + .011 * b.r()); }
        b.leaves([CX + s * x, T + y, CZ - .08], 18, .16, .085); for (let i = 0; i < 5; i++) { const x0 = CX + s * (x - .02 + .1 * b.r()), y0 = T + y - .1; b.L.stem.tube(u => [x0 + s * .06 * u * (i - 1.5), y0 + (.24 + .05 * i) * u, CZ - .08], .0022, 5, 4, c.stem, 16); }
      });
      const bough = M.along([[-1.15, 1.42, -.10], [-.86, 1.36, -.05], [-.60, 1.24, .02], [-.43, 1.10, .05]].map(p => [CX + p[0], T + p[1], CZ + p[2]])); b.L.stem.tube(bough, u => .009 * (1 - u * .7), 20, 5, c.stem, 16);
      for (let i = 0; i < 46; i++) { const p = bough(b.r()), a = b.r() * TAU, q = .10 * b.r(); b.put('leaf', [p[0] + q * Math.cos(a), p[1] + q * Math.sin(a), p[2] + .04 * b.r()], .07 + .045 * b.r(), (b.r() - .5) * 1.2, (b.r() - .5), a - PI / 2); }
      for (let i = 0; i < 26; i++) { const p = bough(Math.pow(b.r(), 1.3)), a = b.r() * TAU, q = .11 * b.r(); b.face(b.r() < .75 ? 'daisy' : 'gyp', [p[0] + q * Math.cos(a), p[1] + q * Math.sin(a) - .02, p[2] + .07], [(b.r() - .5) * .8, (b.r() - .5) * .6, 1], .028 + .018 * b.r()); }
      for (let i = 0; i < 9; i++) { const p = bough(.1 + .9 * i / 8); b.vine([p[0], p[1], p[2] + .02], .16 + .22 * b.r(), { f: .35 }); }
      b.bunch([CX - .60, T - .02, CZ + .42], .19, 34, { rose: .55, big: 1, gyp: .3, rs: 1.02, l: 1.6 }); b.bunch([CX + .62, T - .02, CZ + .40], .18, 34, { rose: .55, big: 1, gyp: .3, rs: 1.02, l: 1.6 });
      for (let i = 0; i < 15; i++) { const y = T - .16 - i * .058, x = CX + .64 + .07 * Math.sin(i * 1.3) + .004 * i; b.face(i % 4 === 3 ? 'daisy' : 'rose', [x, y, CZ + .46 + .02 * Math.cos(i)], [.3 * Math.sin(i * 2), .25, 1], i % 4 === 3 ? .045 : .088 - .002 * i); b.leaves([x, y, CZ + .41], 5, .10, .085); }
      b.vine([CX - .66, T - .10, CZ + .46], .45); b.vine([CX - .54, T - .12, CZ + .48], .32); b.vine([CX + .72, T - .2, CZ + .46], .85);
      for (let i = 0; i < 30; i++) b.face('gyp', [CX + .40 + .28 * b.r(), T + .02 + .13 * b.r() * b.r(), CZ + .36 + .10 * b.r()], [(b.r() - .5), .8, .8], .020 + .010 * b.r());
      [[-.30, .34, .5], [.36, .33, 2.1], [.27, .42, 4], [-.10, .40, 1.2]].forEach(([x, z, a]) => b.put('petal', [CX + x, T + .006, CZ + z], .075, a, 0, 0)); [4.02].forEach(x => b.swag(u => [x + .05 * Math.sin(u * 7), lerp(4.2, 1.6, u), -6.80], 2.3, .10, { n: 16, l: 60, gyp: .4 }));
    }
    bd.C.L.leaf = bd.C.L.leaf.filter(q => !(Math.abs(q[0] - CX) < CW && q[1] > 1.04 && q[1] < CY + CH)); // no leaf lies over the words
    return { G, bd, BAL };
  }

  // ---------- shaders ----------
  const f3 = a => a.map(x => x.toFixed(4)).join(', ');
  const COM = `#version 300 es
  precision highp float;
  uniform vec3 uCP, uTop, uMid, uHz, uKey, uAmb, uGnd, uWarm, uHill, uHill2; uniform mat3 uCR; uniform vec2 uF, uSh; uniform float uT, uMir, uNt;
  const vec3 LD = vec3(${f3(LD)}), SUN = vec3(${f3(SUN)});
  vec4 proj(vec3 W){ vec3 q = (W - uCP) * uCR; return vec4(q.x * uF.x - uSh.x * q.z, q.y * uF.y - uSh.y * q.z, -1.0005 * q.z - .10002, -q.z); }
  vec3 outc(vec3 c){ vec3 h = .7 + .3 * (1. - exp(-(c - .7) / .3)); c = mix(c, h, step(.7, c)); return pow(max(c, 0.), vec3(1. / 2.2)); }
  float hash(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  vec3 air(vec3 c, float d){ return mix(c, uHz * .9, (1. - exp(-max(d - 14., 0.) * .012)) * .85); }
  ` + CN.PICK + CN.LIGHT;
  const SKY = `
  float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 6; i++) { s += a * noise(p); p = mat2(.8, -.6, .6, .8) * p * 2.07 + 3.1; a *= .5; } return s; }
  vec3 air2(vec3 d){ float y = max(d.y, 0.), s = max(dot(d, SUN), 0.); vec3 c = mix(uHz, uMid, smoothstep(.0, .17, y)); c = mix(c, uTop, smoothstep(.12, .52, y)); c += uWarm * (.34 * pow(s, 14.) + .5 * pow(s, 130.)); return c; }
  vec3 sky(vec3 d){ vec3 c = air2(d); float y = max(d.y, 0.), s = max(dot(d, SUN), 0.);
    // streaks of cloud, lit from below by the low sun
    vec2 p = d.xz / (y + .20) * vec2(1.7, 3.1) + vec2(uT * .004, 1.7); float w = fbm(p * .9 + 7.), k = fbm(p * 1.5 + vec2(w * 1.3, w * .5)), e = fbm(p * 1.5 + vec2(w * 1.3, w * .5) + normalize(SUN.xz - d.xz * .98 + 1e-3) * .13), m = smoothstep(.47, .62, k) * smoothstep(.0, .07, y) * (1. - .45 * smoothstep(.35, .8, y));
    float lit = clamp(.55 + (k - e) * 4.5, 0., 1.); vec3 hi = mix(vec3(1., .90, .82), uWarm * 1.1 + .12, .30 + .5 * pow(s, 5.)), lo = mix(uTop * .92, uMid, .35); c = mix(c, mix(lo, hi, lit), m * .82); float th = smoothstep(.40, .62, fbm(p * vec2(.45, .9) + 21.)); c = mix(c, uMid * 1.04, th * .22 * smoothstep(.02, .2, y));
    if (uNt > 0.) { vec2 g = vec2(atan(d.x, -d.z), d.y) * 70., i = floor(g); float h = hash(i); c += vec3(.8, .86, 1.) * uNt * step(.86, h) * smoothstep(.16, .0, length(fract(g) - .5 - .3 * vec2(hash(i + 3.) - .5, hash(i + 7.) - .5))) * (.5 + .5 * sin(uT * 1.3 + h * 90.)) * (1. - m) * smoothstep(.05, .25, y) * 1.3; }
    c += vec3(1., .86, .62) * (mix(smoothstep(.99994, .99998, dot(d, SUN)) * 4., smoothstep(.99935, .99945, dot(d, SUN)) * (1.5 + noise(d.xy * 60.)), uNt) + .30 * pow(s, 1800.)); return c; }
  vec3 hills(vec3 c, vec3 d){ float a = atan(d.x, -d.z), y = d.y / length(d.xz); for (int i = 0; i < 3; i++) { float f = float(i), h = .052 - f * .020 + (.040 - f * .006) * (fbm(vec2(a * (2.6 + f * 1.9) + f * 9.3, f * 3.)) - .42) + .020 * smoothstep(.3, 1.6, abs(a - .1)) * (3. - f) * .5; float m = smoothstep(h + .0012, h - .0012, y); vec3 q = mix(mix(uHill, uHz, .62 - f * .22), uHill2, f * .34); q *= .93 + .14 * fbm(vec2(a * 60., y * 150.) * (.6 + f * .5)); q = mix(q, uHz, .35 * smoothstep(h * .9, -.015, y) * (1. - f * .3)); q += uWarm * .16 * pow(max(dot(d, SUN), 0.), 24.); c = mix(c, q, m); } return c; }
  `;
  const DARK = CN.SHADE + `
  #ifdef CINE
  float dark(vec3 W, vec3 n){ vec4 q = uLM * vec4(W + n * .022, 1.); vec2 c = q.xy / q.w * .5 + .5, e = abs(c - .5); float ed = max(e.x, e.y); if (ed > .495) return 1.; float s = 0., a = ign(gl_FragCoord.xy) * 6.2832, z = q.z / q.w * .5 + .5 - .0006; for (int i = 0; i < 9; i++) s += textureLod(uSM, vec3(c + disk(i, 9., a) * uLQ.w * .004, z), 0.); return mix(s / 9., 1., smoothstep(.44, .495, ed)); }
  #endif
  `;
  const MESHV = `layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec3 c; layout(location=3) in float m; layout(location=4) in vec2 uv; layout(location=5) in vec4 iA; layout(location=6) in vec4 iB; layout(location=7) in vec4 iC;
  uniform mat3 uR; uniform vec3 uO; uniform vec4 uWg; uniform float uW, uSc; out vec3 W, N, C, L; out vec2 U; flat out float Mt;
  void main(){ vec3 q = p, k = n; L = p;
    // a wing: it bends along its length (uWg: angle at the root, bend to the tip, folded, tail open); the tail opens like a fan
    if (m > 26.5 && m < 27.5) { float s = sign(p.x), x = max(abs(p.x) - .022, 0.) * (1. - .86 * uWg.z), t = x / .34, b = abs(uWg.y) < .02 ? .02 : uWg.y, a0 = uWg.x, a1 = a0 + b * t; vec2 r = .34 / b * vec2(sin(a1) - sin(a0), cos(a0) - cos(a1)); vec2 e = vec2(-sin(a1), cos(a1)); q = vec3(s * (.022 + r.x + e.x * p.y), r.y + e.y * p.y + .004 * uWg.z, p.z * (1. - .45 * uWg.z) + abs(p.x) * .42 * uWg.z); k = vec3(s * (n.x * s * cos(a1) - n.y * sin(a1)), n.x * s * sin(a1) + n.y * cos(a1), n.z); }
    if (m > 27.5 && m < 28.5) q.x *= mix(.28, 1., uWg.w);
    float bz = uW * step(.5, iC.a) * step(11.5, m) * step(m, 13.5) * sin(uT * 1.2 + iA.x * 3.1 + iA.y * 1.7 + iA.z), s1 = sin(iB.x), c1 = cos(iB.x), s2 = sin(iB.y), c2 = cos(iB.y), s3 = sin(iB.z + bz), c3 = cos(iB.z + bz);
    mat3 T = mat3(c3, s3, 0., -s3, c3, 0., 0., 0., 1.) * mat3(c1, 0., -s1, 0., 1., 0., s1, 0., c1) * mat3(1., 0., 0., 0., c2, s2, 0., -s2, c2);
    W = uR * ((T * q * iA.w + iA.xyz) * uSc) + uO; N = uR * (T * k); C = mix(c, c * iC.rgb, iC.a); Mt = m; U = uv;
    if (m > 30.5 && m < 31.5) { float h = sin(uT * .9 + p.y * 2.3 + p.x * 3.) * .5 + sin(uT * 1.7 + p.y * 4.) * .25; W += vec3(.35, 0., 1.) * h * .035 * smoothstep(.12, 1., uv.x) * min(uW * 20., 1.); }
    gl_Position = proj(vec3(W.x, W.y * uMir, W.z)); }`;
  const FULL = `#version 300 es
    out vec2 v; void main(){ v = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.); gl_Position = vec4(v, .999999, 1.); }`;
  const LIT = `
  vec3 base(vec3 A, vec3 n, vec3 V, float wr, float tr, float dk, float wy){ float nl = dot(n, LD), df = clamp((nl + wr) / (1. + wr), 0., 1.), nv = abs(dot(n, V)); vec3 sk = mix(uGnd, uAmb, smoothstep(-.8, .7, n.y)) * mix(.62, 1., smoothstep(-.05, .7, wy)); vec3 c = A * (sk + uKey * df * mix(.16, 1., dk));
    c += A * uWarm * (.85 * pow(1. - nv, 3.) * smoothstep(-.35, .5, dot(n, SUN)) + .55 * max(dot(n, SUN), 0.)) + A * sqrt(A) * uWarm * tr * max(-dot(n, SUN), 0.); return c; }`;
  const SRC = {
    bg: [FULL, COM + SKY + `in vec2 v; out vec4 o;
    void main(){ vec3 d = normalize(uCR * vec3((v - uSh) / uF, -1.)); d.y *= uMir; vec3 c; if (d.y > 0.) c = hills(sky(d), d); else {
        // the lake far below the terrace
        float t = (uCP.y + 2.2) / max(-d.y, 1e-4); vec2 p = uCP.xz + d.xz * t; vec2 q = p * vec2(.35, 1.1); float f = exp(-t * .012); vec2 g = vec2(noise(q + uT * .12) - .5 + .5 * (noise(q * 2.7 - uT * .2) - .5), noise(q.yx * 1.3 + 4. + uT * .15) - .5 + .6 * (noise(q * 3.1 + uT * .25) - .5)) * .085 * mix(.35, 1., f); vec3 n = normalize(vec3(g.x, 1., g.y)), r = reflect(d, n); r.y = abs(r.y); float F = .10 + .9 * pow(1. - clamp(-d.y, 0., 1.), 4.); vec3 s = hills(air2(r), r); c = mix(uHill2 * .55, s * .94, F); c += uWarm * .9 * pow(max(dot(normalize(r), SUN), 0.), 190.); c = mix(c, uHz * .9, smoothstep(70., 420., t) * .55);
        // the far shore, with a little water still showing through it
        float an = atan(d.x, -d.z), sh = 62. + 70. * fbm(vec2(an * 5., 2.)), ld = smoothstep(sh, sh + 14., t) * (1. - .75 * smoothstep(.60, .66, fbm(vec2(an * 7., log(t) * 5.)))); vec3 la = mix(uHill2, uHill, .35 + .4 * fbm(vec2(an * 40., log(t) * 22.))); la = mix(la, uHz, .12 + .40 * smoothstep(60., 600., t)); c = mix(c, la + uWarm * .10 * pow(max(dot(d, SUN), 0.), 24.), ld); }
      c += (hash(v * 517. + .5) - .5) * .004; o = Q(vec4(outc(c), 1.), vec4(clamp(c, 0., 12.), 70.)); }`],
    mesh: [COM + MESHV, COM + DARK + LIT + `in vec3 W, N, C, L; in vec2 U; flat in float Mt; out vec4 o; uniform sampler2D uLc, uSl; uniform vec3 uNude;
    void main(){ if (uMir < 0. && W.y < 0.) discard; vec3 cp = vec3(uCP.x, uCP.y * uMir, uCP.z), V = normalize(cp - W), n = normalize(N), A = C; if (dot(n, V) < 0.) n = -n; float ro = .5, wr = .3, tr = 0., dk = 1., sp = 1., dz = length(cp - W);
      if (Mt > 10.5 && Mt < 11.5) { float a = U.y * 22. * 6.2832, e = smoothstep(.0, .03, U.x) * smoothstep(1., .975, U.x), k = cos(a); vec3 tg = normalize(cross(vec3(0., 1., 0.), n)); n = normalize(n + tg * sin(a) * .75 * e * smoothstep(-.6, .4, -k)); A *= 1. - .24 * smoothstep(.9, -.9, k) * e; }
      if (Mt < 11.5 || Mt > 17.5 && Mt < 18.5) { vec2 q = abs(n.y) > .6 ? W.xz : vec2(W.x + W.z, W.y); float vn = abs(noise(q * 2.6 + 2.2 * noise(q * 2.1 + 7.)) - .5), v2 = abs(noise(q * 6.5 + 1.7 * noise(q * 4. + 3.)) - .5); A *= .955 + .075 * noise(q * 9.) - .085 * smoothstep(.045, 0., vn) - .05 * smoothstep(.03, 0., v2); if (Mt > 17.5) A *= 1. - .16 * smoothstep(.035, 0., vn) - .05 * noise(q * 4.); ro = Mt > 17.5 ? .22 : .48; sp = Mt > 17.5 ? 1.6 : 1.; wr = .22; }
      else if (Mt < 12.5) { wr = .45; tr = 1.1; ro = .40; float rb = abs(U.y - .5); A *= .80 + .34 * smoothstep(.07, .0, rb) + .10 * sin(U.x * 46. - rb * 34.) * smoothstep(.02, .2, rb); }
      else if (Mt < 13.5) { wr = .55; tr = .75; ro = .55; sp = .5; A *= .965 + .05 * sin(U.y * 46.) * smoothstep(1., .2, U.x); }
      else if (Mt < 14.5) { ro = .18; wr = .5; sp = 2.; } else if (Mt < 16.5) { wr = .4; ro = .4; }
      else if (Mt > 19.5 && Mt < 20.5) { wr = .95; ro = .5; sp = .45; tr = .10; A = mix(A, A * vec3(1.06, .88, .82), .4 * pow(1. - abs(dot(n, V)), 2.)); }
      else if (Mt > 20.5 && Mt < 21.5) { float h = noise(vec2(U.y * 150., U.x * 3.)), g = noise(vec2(U.y * 46., U.x * 5. + 3.)); A *= .72 + .34 * h * g + .20 * g; n = normalize(n + normalize(cross(n, vec3(0., 1., .2))) * (h - .5) * .5); ro = .46; sp = .30; wr = .3; }
      else if (Mt > 21.5 && Mt < 22.5) { vec2 u = vec2(L.x + L.z * .8, L.y) * 6.6; float t = texture(uLc, u).r, b = texture(uLc, u + vec2(-.006, .008)).r; n = normalize(n + vec3(t - b, b - t, 0.) * .45); A = mix(mix(uNude, A, .34), A, smoothstep(.12, .42, t)); A *= .90 + .12 * t; wr = .5; tr = .18; ro = .5; sp = .7; }
      else if (Mt > 22.5 && Mt < 23.5) { vec2 u = vec2(U.y * 14., U.x * (2.2 + U.x * 2.6)); float t = texture(uLc, u).r * mix(1., .72, smoothstep(.3, .9, U.x)), b = texture(uLc, u + vec2(-.006, .008)).r; n = normalize(n + vec3(t - b, b - t, 0.) * .30); A = mix(A * mix(vec3(.80, .70, .63), vec3(.93, .87, .82), .5 + .3 * n.y), A, smoothstep(.12, .5, t)); vec2 ce = floor(u * 34.); float gl = step(.965, hash(ce)) * pow(max(0., sin(uT * 1.1 + hash(ce + 3.) * 40.)), 12.); A += gl * vec3(1.5, 1.2, .9); wr = .6; tr = .22; ro = .6; sp = .5; }
      else if (Mt > 23.5 && Mt < 24.5) { vec2 q = vec2(W.x * .7 + W.z, W.y) * 900.; A *= .92 + .10 * sin(q.x + q.y) * smoothstep(1.5, .4, fwidth(q.x)); ro = .62; wr = .3; sp = .6; }
      else if (Mt > 24.5 && Mt < 25.5) { wr = .5; ro = .5; }
      else if (Mt > 25.5 && Mt < 26.5) { float f = noise(L.zx * vec2(160., 90.)) * .6 + noise(L.zy * 210.) * .4; vec2 g = vec2(atan(L.x, L.y - .004) * 7., L.z * 62.); g.x += .5 * mod(floor(g.y), 2.); vec2 k = fract(g) - vec2(.5, .0); float sc = smoothstep(.40, .56, length(k * vec2(1., .62))); A *= (.95 + .07 * f) * (1. - .055 * sc * smoothstep(-.075, -.03, L.z)); A *= 1.14; wr = .62; tr = .18; ro = .7; sp = .35; }
      else if (Mt > 26.5 && Mt < 28.5) { float k = U.y - .5, ak = abs(k) * 2.; A *= (1. - .17 * smoothstep(.70, 1., ak) - .12 * smoothstep(.05, 0., abs(k)) * (1. - U.x)) * mix(.84, 1.02, smoothstep(0., .5, U.x)); A *= .985 + .03 * sin((U.x * 3. + ak) * 70.) * smoothstep(1.3, .4, fwidth(U.x) * 60.); wr = .8; tr = .62; ro = .6; sp = .3; A *= 1.10; }
      else if (Mt > 28.5 && Mt < 29.5) { if (U.x > 1. - .075 * (1. - abs(U.y - .5) * 2.)) discard; float e = abs(U.y - .5) * 2., q = fwidth(U.y) * 2.; float ln = smoothstep(.055, .02, abs(e - .80)) * (.5 + .5 * smoothstep(-.2, .2, sin(U.x * 560.))) * smoothstep(.35, .1, q); A *= 1. - .13 * ln; A *= .985 + .03 * noise(vec2(U.y * 130., U.x * 14.)); wr = .35; ro = .30; sp = 2.2; tr = .3; }
      else if (Mt > 29.5 && Mt < 30.2) { vec2 q = L.xy / .088 + .5; float r = length(L.xy); if (r < .0445) { vec2 e = vec2(.005, 0.); float lo = max(0., log2(length(fwidth(q)) * 256.)); vec2 g = vec2(textureLod(uSl, q + e, lo).r - textureLod(uSl, q - e, lo).r, textureLod(uSl, q + e.yx, lo).r - textureLod(uSl, q - e.yx, lo).r); n = normalize(n - vec3(g * 4.6, 0.)); A *= .72 + .56 * textureLod(uSl, q, lo + 1.).r; } wr = .3; ro = .33; sp = 5.; }
      else if (Mt > 30.2) { ro = .12; sp = 3.; }
  #ifdef CINE
      if (uMir > 0. && dot(n, LD) > -wr) dk = dark(W, n);
  #endif
      if (Mt > 19.5 && Mt < 20.5) dk = mix(.55, 1., dk);
      vec3 c = base(A, n, V, wr, tr, dk, W.y);
      if (Mt > 28.5 && Mt < 29.5) { vec3 t = normalize(cross(n, vec3(.2, 1., .1))), H = normalize(LD + V); float th = dot(t, H); c += uKey * mix(vec3(1.), A, .5) * .34 * pow(sqrt(max(0., 1. - th * th)), 26.) * mix(.35, 1., dk); }
      if (Mt > 16.5 && Mt < 17.5) c = mix(vec3(1., .62, .22), vec3(1., .92, .66), U.x) * Q(1.3, 3.);
      vec3 f0 = Mt > 29.5 && Mt < 30.2 ? A * .75 : vec3(.04);
      if (Mt > 29.5 && Mt < 30.2) { vec3 r = reflect(-V, n); c = c * .52 + A * (mix(uGnd, uAmb, smoothstep(-.6, .7, r.y)) * .8 + uKey * .9 * smoothstep(.55, 1., dot(r, LD))); }
  #ifdef CINE
      if (Mt < 16.5 || Mt > 17.5) c += min(uKey * sp * dk * ggx(n, V, LD, ro, f0), vec3(1.4));
  #endif
      c = air(c, dz); o = Q(vec4(outc(c), 1.), vec4(clamp(c, 0., 12.), dz)); }`],
    // veil and curtains: thin cloth, thicker where one looks along it
    sheer: [COM + MESHV, COM + DARK + LIT + `in vec3 W, N, C, L; in vec2 U; flat in float Mt; out vec4 o; uniform sampler2D uLc; uniform float uAl;
    void main(){ vec3 V = normalize(uCP - W), n = normalize(N); if (dot(n, V) < 0.) n = -n; float nv = abs(dot(n, V)), dk = 1., e = min(U.y, 1. - U.y), lc = texture(uLc, vec2(U.y * 3., U.x * 4.)).r * smoothstep(.10, .04, min(e, 1. - U.x)); float a = uAl * (1. - pow(1. - .26, 1. / max(nv, .42))) + lc * .5 + smoothstep(.006, .0, e) * .15; a = clamp(a * smoothstep(0., .02, U.x + .01), 0., .85);
  #ifdef CINE
      dk = mix(.7, 1., dark(W, n));
  #endif
      vec3 c = base(C, n, V, .9, .25, dk, W.y); c = air(c, length(uCP - W)); o = vec4(Q(outc(c), c) * a, a); }`],
    // the card: paper with a torn edge, relief, and words that write themselves
    card: [COM + MESHV, COM + DARK + LIT + `in vec3 W, N, C, L; in vec2 U; flat in float Mt; out vec4 o; uniform sampler2D uHt, uTx; uniform vec4 uRw[10]; uniform float uWt, uDir; uniform vec3 uInk;
    float edge(vec2 p){ vec2 h = vec2(${CW.toFixed(3)}, ${CH.toFixed(3)}); float j = .0105 * (noise(p * 38.) - .5) + .0090 * (noise(p * 13. + 5.) - .5) + .0030 * (noise(p * 95.) - .5); vec2 d = abs(p) - h + .006; return length(max(d, 0.)) + min(max(d.x, d.y), 0.) + j; }
    void main(){ vec2 p = L.xy; float d = edge(p); if (d > 0.) discard; vec2 q = p / vec2(${(2 * CW).toFixed(3)}, ${(2 * CH).toFixed(3)}) + .5; float lo = max(0., log2(length(fwidth(q)) * 1100.) - .5); vec2 e = vec2(.0012, .0008); vec2 g = vec2(textureLod(uHt, q + vec2(e.x, 0.), lo).r - textureLod(uHt, q - vec2(e.x, 0.), lo).r, textureLod(uHt, q + vec2(0., e.y), lo).r - textureLod(uHt, q - vec2(0., e.y), lo).r); float h = textureLod(uHt, q, lo).r;
      // the edge swells where it was torn, and the paper has a grain
      vec2 z = vec2(.0012, 0.); float s0 = smoothstep(-.015, -.001, d); vec2 ge = vec2(edge(p + z) - edge(p - z), edge(p + z.yx) - edge(p - z.yx)) / .0024; float gr = noise(p * 420.) * .6 + noise(p * 170.) * .4, wl = noise(p * 9.); vec3 n = normalize(N + vec3(-g * 7.5 + ge * (s0 * .85 - .35 * smoothstep(-.026, -.013, d) * (1. - s0)), 0.) + vec3((gr - .5) * .06, (noise(p * 400. + 9.) - .5) * .06 + (wl - .5) * .03, 0.)); vec3 V = normalize(uCP - W), A = C * (.975 + .035 * wl + .02 * gr) * mix(1., 1.05, smoothstep(.5, .9, h)) * (1. - .16 * clamp((textureLod(uHt, q, lo + 3.).r - h) * 3., 0., 1.)); float dk = 1.;
  #ifdef CINE
      dk = mix(.62, 1., dark(W, N));
  #endif
      float t = texture(uTx, q, -.6).a; if (t > .01) { float r = 0., y = 1. - q.y, x = uDir > 0. ? 1. - q.x : q.x; for (int i = 0; i < 10; i++) if (uRw[i].y > 0. && y >= uRw[i].x && y < uRw[i].y) r = max(r, smoothstep(0., .22, (uWt - uRw[i].z) * 1.15 - x)); A = mix(A, uInk, t * r); }
      vec3 c = base(A, n, V, .25, 0., dk, W.y); c += uKey * .05 * pow(max(dot(n, normalize(LD + V)), 0.), 18.) * (1. - t); float dz = length(uCP - W); o = Q(vec4(outc(c), 1.), vec4(clamp(c, 0., 12.), dz)); }`],
    // polished marble with large tiles; it mirrors what stands on it
    floor: [COM + `uniform vec4 uQ; out vec3 W; void main(){ vec2 v = vec2(gl_VertexID & 1, gl_VertexID >> 1); W = vec3(mix(uQ.x, uQ.z, v.x), 0., mix(uQ.y, uQ.w, v.y)); gl_Position = proj(W); }`, COM + DARK + `in vec3 W; out vec4 o; uniform sampler2D uRef; uniform vec2 uRes; uniform vec3 uFl;
    void main(){ vec3 V = uCP - W; float d = length(V); V /= d; vec2 p = W.xz / .92, i = floor(p), f = fract(p); vec2 fw = fwidth(p); vec2 j = smoothstep(vec2(.006) + fw, vec2(.0), min(f, 1. - f)); float jn = max(j.x, j.y) * smoothstep(.5, .1, max(fw.x, fw.y)), r0 = hash(i + 3.); vec2 q = W.xz * 1.1 + r0 * 17.; float vn = abs(noise(q * 1.3 + 2.4 * noise(q * 1.1)) - .5), v2 = abs(noise(q * 3.7 + 1.9 * noise(q * 2.6 + 5.)) - .5); vec3 A = uFl * (.95 + .08 * r0 - .10 * smoothstep(.05, .0, vn) - .05 * smoothstep(.03, 0., v2) + .05 * noise(q * 5.)); A *= 1. - .28 * jn;
      vec3 n = normalize(vec3((noise(W.xz * 2.1) - .5) * .012 + (r0 - .5) * .006, 1., (noise(W.xz * 2.3 + 9.) - .5) * .012)); float nv = max(V.y, 0.), F = .08 + .80 * pow(1. - nv, 3.2), dk = 1.;
  #ifdef CINE
      dk = dark(W, vec3(0., 1., 0.));
  #endif
      vec2 uv = gl_FragCoord.xy / uRes + n.xz * vec2(.6, 1.2); vec3 R = vec3(0.); float a = hash(gl_FragCoord.xy * .37) * .9; for (int k = 0; k < 6; k++) { float t = (float(k) + a) / 6. - .5; vec3 s = texture(uRef, clamp(uv + vec2(t * .010 * sin(float(k) * 2.1), t * .050), .002, .998)).rgb; R += min(Q(pow(s, vec3(2.2)), s), vec3(3.)); } R /= 6.;
      vec3 c = A * (uAmb * .95 + uKey * LD.y * mix(.20, 1., dk)) * (1. - F * .65) + R * F * (1. - .5 * jn); c = air(c, d); o = Q(vec4(outc(c), 1.), vec4(clamp(c, 0., 12.), d)); }`],
    text: [COM + `uniform vec3 uO; uniform vec2 uWd; out vec2 U; out vec3 W; void main(){ U = vec2(gl_VertexID & 1, gl_VertexID >> 1); W = uO + vec3((U - .5) * uWd, 0.); gl_Position = proj(W); }`, COM + `in vec2 U; in vec3 W; out vec4 o; uniform sampler2D uTx; uniform float uA, uD, uDir; uniform vec3 uGold, uInk;
    void main(){ float x = uDir > 0. ? 1. - U.x : U.x, rv = smoothstep(0., .16, uA * 1.2 - x), t = texture(uTx, U, -.5).a * rv, sh = textureLod(uTx, U + vec2(-.003, .015), 3.).a * rv * .45, h = textureLod(uTx, U + vec2(.0, .012), 1.6).a - textureLod(uTx, U - vec2(.0, .012), 1.6).a; float a = max(t, sh * .8); if (a < .01) discard; if (uD > 0.) { if (a < .05) discard; o = vec4(0., 0., 0., uD); return; } vec3 c = uGold * (1. - .55 * h) + vec3(1., .75, .45) * (.16 * smoothstep(-.15, -.5, h) + 1.2 * smoothstep(.12, 0., abs(x - uA * 1.2 + .1)) * step(uA, .995)); c = mix(uInk, c, t); o = vec4(Q(outc(c), c) * a, a); }`],
    glow: [COM + `layout(location=0) in vec4 iP; layout(location=1) in vec4 iC; out vec2 v; out vec3 c; void main(){ v = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; vec4 q = proj(iP.xyz); q.xy += v * iP.w * uF; c = iC.rgb * iC.a; gl_Position = q; }`, `#version 300 es
    precision highp float; in vec2 v; in vec3 c; out vec4 o; void main(){ float r = length(v), a = pow(max(0., 1. - r), 2.6) + .4 * exp(-abs(v.x) * 26.) * exp(-abs(v.y) * 5.) * (1. - r) + .4 * exp(-abs(v.y) * 26.) * exp(-abs(v.x) * 5.) * (1. - r); if (a < .004 || r > 1.) discard; o = vec4(c * a, 0.); }`]
  };

  function theme(tpl) {
    const L = tpl.lux.hadil || {}, hour = q => ({ top: lin(q.top), mid: lin(q.mid), hz: lin(q.hz), key: lin(q.key).map(x => x * q.sun), amb: lin(q.amb).map(x => x * q.fill), gnd: lin(q.gnd).map(x => x * q.fill), warm: lin(q.warm).map(x => x * (q.glow || 1)), hill: lin(q.hill), hill2: lin(q.hill2) });
    const c = Object.assign({ stone: '#EBD6C2', stone2: '#DEC4AD', floor: '#DCC3AE', leaf: '#4F5A2A', leaf2: '#8E8F4C', stem: '#6E6A3C', heart: '#D9A23E', gold: '#B9792A', dove: '#E9E6E4', dove2: '#C9C3C4', skin: '#DDAE93', hair: '#1F120C', hair2: '#41271A', dress: '#FFF3E6', nude: '#D9AE92', suit: '#2B2220', veil: '#FFF4E8', ribbon: '#F4E2D4', seal: '#9C7452', paper: '#F6EAE6', ink: '#6B3F24', iron: '#4A3A2C' }, L.c);
    const a = Object.assign({ top: '#8E93A6', mid: '#BFACA6', hz: '#E6A878', key: '#FFE3CF', sun: .84, amb: '#C9B9AE', fill: .56, gnd: '#A07C60', warm: '#FFB380', glow: .8, hill: '#8D7F8C', hill2: '#4F4A4C' }, L.a), b = Object.assign({}, a, { top: '#98889C', mid: '#CFA48F', hz: '#EBA06C', glow: .9 }, L.b);
    return { night: L.night || 0, c, a: hour(a), b: hour(b), gold: lin(L.gold || '#7C3F1A'), sh: lin(L.sh || '#FFF1DC') };
  }

  // create(host, { theme, words, only, tick }). o.tick(S, now, { asp }) sets S.cam { x, y, z, hv, sx, sy, yaw, foc }, S.day (0..1), S.w (seconds of writing),
  // S.d (two doves: { p, yaw, pitch, roll, a, b, fold, tail, s }), S.fin (0..1 the heart and the names), S.calm
  function create(host, o) {
    const th = o.theme, S = { cam: null, day: 0, w: 99, d: [], fin: 0, calm: 0, E: 0, bu: 9, joy() { S.E = 1; S.bu = 0; } };
    let gl, PR, G, TX = {}, last = 0, RG = null; const RW = new Float32Array(40), small = matchMedia('(pointer:coarse)').matches || innerWidth < 600, BUF = {}, ID = rz(0), NB = small ? 40 : 60, r = rnd(19), BT = Array.from({ length: NB }, () => [r(), r(), r(), r(), r(), r()]), NH = 96, W0 = o.words || {}, dir = /[؀-ۿ]/.test((W0.names || []).join('') + (W0.hl || []).join('')) ? 1 : -1;
    const buf = (k, L, dyn) => { const a = L instanceof Float32Array ? L : new Float32Array([].concat(...L)), b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, a, dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); BUF[k] = { b, n: a.length / 12, a }; };
    const tex = (src, unit, rep, red) => { const t = gl.createTexture(), par = (k, v) => gl.texParameteri(gl.TEXTURE_2D, k, v), w = rep ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); if (red) gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, src); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); par(gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); par(gl.TEXTURE_MAG_FILTER, gl.LINEAR); par(gl.TEXTURE_WRAP_S, w); par(gl.TEXTURE_WRAP_T, w); const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) par(an.TEXTURE_MAX_ANISOTROPY_EXT, 4); gl.activeTexture(gl.TEXTURE0); return t; };
    const KIND = ['leaf', 'daisy', 'rose', 'roseX', 'gyp', 'petal'];
    function init(g, programs) {
      gl = g; PR = programs; TX = {}; last = 0; RG = o.plain ? null : CN.rig(gl, SRC, { map: small ? 1536 : 2048 }); const B = build(th); G = B.G; Object.keys(B.bd).forEach(k => { G['stem' + k] = B.bd[k].L.stem; KIND.forEach(q => { const L = B.bd[k].L[q]; if (L && L.length) buf(q + k, L); }); }); Object.keys(G).forEach(k => { G[k] = SC.upload(gl, G[k], [3, 3, 3, 1, 2]); });
      const W = [0, 0, 0, 0, 1, 1, 1, 1], far = b => b[2] <= -8.9 || b[2] === -6.3; buf('balN', B.BAL.filter(b => !far(b)).map(b => [...b, ...W])); buf('balR', B.BAL.filter(far).map(b => [...b, ...W])); buf('urnN', [[.35, 1, -3.6, 1, ...W], [-3.2, 1, -3.6, 1, ...W]]); buf('urnR', [[2.8, 1, -9, 1, ...W], [.55, 1, -9, 1, ...W]]);
      const post = [], lamp = []; for (let k = 0; k < 5; k++) [-1, 1].forEach(s => { const z = -11.6 - k * 2.9; post.push([JX + s * 1.12, 0, z, 1, ...W]); lamp.push([JX + s * .92, 0, z + 1.45, 1.1, ...W]); }); [-1, 1].forEach(s => lamp.push([JX + s * .92, 0, AZ + .9, 1.2, ...W])); buf('post', post); buf('lamp', lamp); buf('fly', new Float32Array(NB * 12), 1); buf('hrt', new Float32Array(NH * 12), 1); buf('hrl', new Float32Array(NH * 12), 1);
      { const va = gl.createVertexArray(), b = gl.createBuffer(), n = 170; gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, n * 32, gl.DYNAMIC_DRAW); [0, 1].forEach(l => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 32, l * 16); gl.vertexAttribDivisor(l, 1); }); gl.bindVertexArray(null); BUF.glow = { va, b, n, a: new Float32Array(n * 8) }; }
      const T = A.words(1024, 1536, W0); T.rows.slice(0, 10).forEach((q, i) => RW.set([...q, 0], i * 4)); S.len = T.len; TX.ht = tex(A.card(1024, 1536), 7, 0, 1); TX.lc = tex(A.lace(512), 8, 1, 1); TX.sl = tex(A.rose(256), 9, 0, 1); TX.tx = tex(T.c, 10); if (!o.only) TX.nm = tex(A.names(1024, 384, W0), 11);
    }
    function mirror(w, h, film) {
      if (TX.rw === w && TX.rh === h && TX.rk === film) return; TX.rk = film; if (TX.ref) { gl.deleteTexture(TX.ref); gl.deleteRenderbuffer(TX.rd); gl.deleteFramebuffer(TX.rf); } TX.rw = w; TX.rh = h; TX.ref = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TX.ref); gl.texStorage2D(gl.TEXTURE_2D, 1, film ? gl.RGBA16F : gl.RGBA8, w, h); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR)); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
      TX.rd = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, TX.rd); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); TX.rf = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, TX.rf); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, TX.ref, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, TX.rd); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    const mix3 = (a, b, t) => a.map((x, i) => lerp(x, b[i], t)), TILT = rx(-.035);
    function draw(now, v) { if (!(RG && RG.state < 2 && RG.ready())) return paint(now, v, false); if (RG.fresh) { paint(now, v, false); RG.keep(v.W, v.H); } paint(now, v, true); }
    function paint(now, v, film) {
      const { px, rm } = v; let { W, H } = v; if (film) { const z = RG.size(W, H); if (!z) return paint(now, v, false); [W, H] = z; }
      const t = rm ? 5 : now / 1000, dt = Math.min(.05, last ? now / 1000 - last : .016), asp = W / H; last = now / 1000; if (o.tick) o.tick(S, now, { asp, dt }); S.E = Math.max(0, S.E - dt * .45); S.bu += dt; if (!S.cam) S.cam = eye(asp);
      const c = S.cam, CR = ry(-(c.yaw || 0) + px * .02), CP = [c.x + px * .05, c.y, c.z], fy = 1 / c.hv, Q = {}; Object.keys(th.a).forEach(k => { Q[k] = mix3(th.a[k], th.b[k], S.day); });
      // what can be seen from here: the couple's side, the corner of the card, the jetty
      const zA = CP[2] > -1.7, zC = CP[2] > -6.9 && CP[2] < 3.5, zJ = CP[2] < -2.2, zR = CP[2] > -9.6, zone = CP[2] > -2.4 ? 'a' : CP[2] > -7 ? 'c' : 'j';
      const GL = BUF.glow.a; let ng = 0; const glow = (x, y, z, s, col, k) => { if (k > .004 && ng < BUF.glow.n) GL.set([x, y, z, s, ...col, k * (film ? 1 : .8)], ng++ * 8); }, B = BUF.fly.a, GD = [1, .78, .46];
      // petals on the air, and those that burst out
      BT.forEach((q, i) => {
        const burst = i % 2 && S.bu < 5 && !rm, w = S.bu, sp = .16 + .10 * q[3], top = 3.6, y0 = top - ((q[1] * top + t * sp) % top), z = CP[2] - 1.1 - q[2] * 6, x = zone === 'c' && CP[2] < CZ + 3 ? CX + (q[0] < .5 ? -1 : 1) * (.46 + q[2] * 1.2) : CP[0] + (q[0] * 2 - 1) * (.6 + q[2] * 2.4) + .2 * Math.sin(t * .6 + i), a = q[0] * TAU, k = (1 - Math.exp(-w * 1.5)) / 1.5, e = .9 + 1.4 * q[1];
        const f = burst ? [CP[0] + Math.cos(a) * e * k, c.y - .3 + (1 + 1.8 * q[2]) * k - .15 * w * w, c.z - c.foc + .3 + Math.sin(a) * e * k * .6, (.022 + .014 * q[3]) * Math.min(1, w * 5) * Math.min(1, 5 - w)] : [x, y0, z, (.020 + .012 * q[4]) * Math.min(1, (top - y0) * 3) * Math.min(1, y0 * 6)]; B.set([...f, i + t * .8, Math.sin(t * 1.1 + i) * 1.3, Math.cos(t * .9 + i), 0, 1, .98, .95, 1], i * 12);
      });
      for (let i = 0; i < 20; i++) glow(CP[0] + ((i * .618) % 1 * 2 - 1) * 1.6 + .2 * Math.sin(t * .3 + i), .3 + ((i * .37) % 1) * 2.6 + .2 * Math.sin(t * .4 + i * 2), CP[2] - 2.2 - (i * .77 % 1) * 6, .022, GD, .45 * Math.pow(.5 + .5 * Math.sin(t * 1.3 + i * 4), 6));
      if (zJ) for (let i = 0; i < BUF.lamp.n; i++) { const p = BUF.lamp.a, j = i * 12, f = rm ? 1 : .85 + .15 * Math.sin(t * 8 + i * 5) * Math.sin(t * 5 + i); if (p[j + 2] < CP[2] - .3) glow(p[j], .16, p[j + 2], .34, [1, .60, .26], (th.night ? .9 : .5) * f); }
      // the heart: flowers that open along it behind the doves
      const F = S.fin; if (F > .001) {
        const a = BUF.hrt.a, b = BUF.hrl.a, hf = SC.ease(F, 0, .72) * 1.08;
        for (let i = 0; i < NH; i++) { const s = i % 2 ? 1 : -1, u = ((i >> 1) + .5) / (NH / 2), h = heart(s * PI * (1 - u)), p = [JX + h[0] * HS, HY + h[1] * HS, AZ + .25], q = BT[i % NB], g = clamp((hf - u) * 9, 0, 1), k = g * (1 + .25 * Math.sin(g * PI)); a.set([p[0] + (q[0] - .5) * .05, p[1] + (q[1] - .5) * .05, p[2] + (q[2] - .5) * .05, (.058 + .022 * q[3]) * k, (q[4] - .5) * .9, 1.35 - q[5] * .5, i, 0, 1, .985, .96, 1], i * 12); b.set([p[0] + (q[3] - .5) * .08, p[1] + (q[4] - .5) * .08, p[2] - .03, (.085 + .03 * q[0]) * k, (q[1] - .5), (q[2] - .5), i * 2.4, 0, 1, 1, 1, 1], i * 12); if (F < .9 && Math.abs(hf - u) < .14) glow(p[0], p[1], p[2] + .05, .10, GD, .8 * (1 - Math.abs(hf - u) / .14)); }
        for (let i = 0; i < 22; i++) { const u = (t * .09 + i * .618) % 1, q = heart(i * 2.4); glow(JX + q[0] * HS * (1 + .25 * u), HY + q[1] * HS * (1 + .25 * u) + .2 * u, AZ + .4, .035 + .02 * (i % 3), GD, .9 * F * Math.sin(u * PI)); } [['hrt', a], ['hrl', b]].forEach(([k, x]) => { gl.bindBuffer(gl.ARRAY_BUFFER, BUF[k].b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, x); });
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, BUF.glow.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, GL); gl.bindBuffer(gl.ARRAY_BUFFER, BUF.fly.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, B);

      const bindT = (u, n, unit, x) => { if (!u[n]) return; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform1i(u[n], unit); gl.activeTexture(gl.TEXTURE0); };
      const use = (k, mir = 1) => { const { p, u } = film && RG.PR[k] || PR[k]; gl.useProgram(p); const f3 = (n, v) => u[n] && gl.uniform3fv(u[n], v), f1 = (n, v) => u[n] && gl.uniform1f(u[n], v); f3('uCP', CP); if (u.uCR) gl.uniformMatrix3fv(u.uCR, false, CR); if (u.uF) gl.uniform2f(u.uF, fy / asp, fy); if (u.uSh) gl.uniform2f(u.uSh, c.sx || 0, c.sy || 0); f1('uT', t % 4000); f1('uMir', mir); f1('uW', rm ? 0 : .05); f1('uSc', 1); f1('uNt', th.night); f3('uTop', Q.top); f3('uMid', Q.mid); f3('uHz', Q.hz); f3('uKey', Q.key); f3('uAmb', Q.amb); f3('uGnd', Q.gnd); f3('uWarm', Q.warm); f3('uHill', Q.hill); f3('uHill2', Q.hill2); if (u.uNude) f3('uNude', lin(th.c.nude)); if (u.uWg) gl.uniform4f(u.uWg, 0, 0, 0, 1); bindT(u, 'uLc', 8, TX.lc); bindT(u, 'uSl', 9, TX.sl); if (film) RG.uniforms(u); return u; };
      const attr = q => { gl.bindBuffer(gl.ARRAY_BUFFER, q.b); [5, 6, 7].forEach((l, i) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 48, i * 16); gl.vertexAttribDivisor(l, 1); }); };
      const one = (u, k, R = ID, O = [0, 0, 0], s = 1) => { const g = G[k]; if (!g || !g.n) return; gl.uniformMatrix3fv(u.uR, false, R); gl.uniform3fv(u.uO, O); gl.bindVertexArray(g.va); [5, 6, 7].forEach(l => gl.disableVertexAttribArray(l)); gl.vertexAttrib4f(5, 0, 0, 0, s); gl.vertexAttrib4f(6, 0, 0, 0, 0); gl.vertexAttrib4f(7, 1, 1, 1, 0); gl.drawElements(gl.TRIANGLES, g.n, gl.UNSIGNED_SHORT, 0); };
      const many = (u, k, b, O = [0, 0, 0], share = 1) => { const g = G[k], q = BUF[b]; if (!q || !q.n) return; gl.uniformMatrix3fv(u.uR, false, ID); gl.uniform3fv(u.uO, O); gl.bindVertexArray(g.va); attr(q); gl.drawElementsInstanced(gl.TRIANGLES, g.n, gl.UNSIGNED_SHORT, 0, Math.ceil(q.n * share)); };
      // the flowers carry most of the weight, so each bed is drawn as finely as its distance asks
      const AWAY = { A: -1, B: 1, C: CZ, R: CP[2] - 4, F: AZ }, bed = (u, k, O, lod) => {
        const d = Math.abs(CP[2] - AWAY[k]), ro = lod || d > 9 ? 'roseL' : d > 3.2 ? 'roseM' : 'rose'; if (!lod) one(u, 'stem' + k, ID, O); many(u, 'leaf', 'leaf' + k, O, lod ? .5 : 1); many(u, lod || d > 9 ? 'gyp' : d > 3.2 ? 'daisyM' : 'daisy', 'daisy' + k, O); many(u, ro, 'rose' + k, O); many(u, lod || d > 3.2 ? ro : 'roseX', 'roseX' + k, O); if (!lod) { many(u, 'gyp', 'gyp' + k, O); many(u, 'petal', 'petal' + k, O); } };
      const people = (u, O) => { one(u, 'groom', ID, O); one(u, 'bride', ID, O); bed(u, 'B', O, 0); }, OF = [JX + .54, 0, AZ + .35], OA = [.44, 0, -1.05], OP = [0, 0, .95], card = [CX, CY, CZ], at = p => { const q = [p[0], p[1] * Math.cos(-.035) - p[2] * Math.sin(-.035), p[1] * Math.sin(-.035) + p[2] * Math.cos(-.035)]; return q.map((x, i) => x + card[i]); };
      // lod: fewer parts for the mirror; zn: only what casts a shadow in that place
      const still = (u, lod, zn) => {
        const A = zn ? zn === 'a' : zA, C = zn ? zn === 'c' : zC, J = zn ? zn === 'j' : zJ, R = zn ? zn !== 'j' : zR;
        if (A) { one(u, 'archA', ID, OA); bed(u, 'A', OA, lod); people(u, OP); } if (A || C) { one(u, 'near'); many(u, lod || CP[2] > 1 ? 'balL' : 'bal', 'balN'); many(u, 'urn', 'urnN'); } if (R) { one(u, 'rail'); many(u, lod || CP[2] > -3 ? 'balL' : 'bal', 'balR'); many(u, 'urn', 'urnR'); } bed(u, 'R', [0, 0, 0], lod);
        if (C) { one(u, 'table'); bed(u, 'C', [0, 0, 0], lod); one(u, 'ribbon', TILT, card); one(u, 'seal', TILT, at([0, .535, .030])); } if (J) { many(u, 'post', 'post'); many(u, 'lamp', 'lamp'); one(u, 'archF', ID, [JX, 0, AZ]); bed(u, 'F', [JX, 0, AZ], lod || CP[2] > -10 ? 1 : 0); people(u, OF); }
      };
      const birds = u => { S.d.forEach(d => { if (!d || d.s === 0) return; const R = mul(ry(-d.yaw), mul(rx(d.pitch), rz(d.roll))); gl.uniform4f(u.uWg, d.a, d.b, d.fold, d.tail); one(u, 'dove', R, d.p, d.s || 1); }); gl.uniform4f(u.uWg, 0, 0, 0, 1); };
      const sky = mir => { use('bg', mir); gl.bindVertexArray(null); gl.depthMask(false); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthMask(true); };
      [0, 1, 2].forEach(i => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, null); }); let u;
      if (film) {
        const [to, tan] = { a: [[.2, 1.2, -.8], .135], c: [[2.9, 1.0, -6.1], .060], j: [[JX, 1.2, -18], .30] }[zone]; RG.light({ at: to.map((x, i) => x + LD[i] * 30), to, tan, near: 16, far: 46, size: zone === 'c' ? .9 : zone === 'a' ? .75 : .35 });
        RG.shadow(() => { const { p, u } = RG.PR.cast || PR.cast; gl.useProgram(p); RG.uniforms(u); still(u, 0, zone); if (zone === 'c') one(u, 'card', TILT, card); }, zone);
      }
      const ms = W * H > 9e5 ? .34 : .46, mw = Math.max(2, Math.round(W * ms)), mh = Math.max(2, Math.round(H * ms)); mirror(mw, mh, film); gl.bindFramebuffer(gl.FRAMEBUFFER, TX.rf); gl.viewport(0, 0, mw, mh); gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT); sky(-1); u = use('mesh', -1); still(u, 1); birds(u);
      if (film) RG.open(); else { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); } u = use('mesh'); birds(u); still(u, 0); many(u, 'petal', 'fly'); if (F > .001) { many(u, 'daisyM', 'hrt'); many(u, 'leaf', 'hrl'); }
      if (zC) { u = use('card'); bindT(u, 'uHt', 7, TX.ht); bindT(u, 'uTx', 10, TX.tx); gl.uniform4fv(u.uRw, RW); gl.uniform1f(u.uWt, S.w); gl.uniform1f(u.uDir, dir); gl.uniform3fv(u.uInk, lin(th.c.ink)); one(u, 'card', TILT, card); }
      u = use('floor'); bindT(u, 'uRef', 0, TX.ref); gl.uniform2f(u.uRes, W, H); gl.uniform3fv(u.uFl, lin(th.c.floor)); gl.bindVertexArray(null); [[-9, -3.75, 13, 9], [.40, -9.15, 13, -3.75], [JX - 1.35, AZ - 1.6, JX + 1.35, -9.15]].forEach(q => { gl.uniform4f(u.uQ, ...q); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }); sky(1);
      // thin cloth, from far to near
      gl.enable(gl.BLEND); gl.depthMask(false); if (film) gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); else gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); u = use('sheer'); gl.uniform1f(u.uAl, 1.1); const flip = [-1, 0, 0, 0, 1, 0, 0, 0, 1];
      if (zJ) { one(u, 'drape', flip, [JX + 1.28, 3.35, AZ - .12]); one(u, 'drape', ID, [JX - 1.28, 3.35, AZ - .12]); gl.uniform1f(u.uAl, 1.5); one(u, 'veil', ID, OF); gl.uniform1f(u.uAl, 1.1); } if (zR && CP[2] < 3) one(u, 'drape', flip, [4.95, 3.75, -5.45]); if (zA) { one(u, 'drape', [.60, 0, 0, 0, 1, 0, 0, 0, 1], [OA[0] - 1.55, 3.55, OA[2] + .10]); gl.uniform1f(u.uAl, 1.0); one(u, 'veil', ID, OP); }
      if (F > .3 && TX.nm) {
        u = use('text'); bindT(u, 'uTx', 11, TX.nm); const O = [JX, HY + .12, AZ + .30]; gl.uniform3fv(u.uO, O); gl.uniform2fv(u.uWd, [1.14, 1.14 * 384 / 1024]); gl.uniform1f(u.uA, SC.ease(F, .35, 1)); gl.uniform1f(u.uDir, dir); gl.uniform3fv(u.uGold, th.gold); gl.uniform3fv(u.uInk, th.sh); gl.uniform1f(u.uD, 0); gl.bindVertexArray(null); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        if (film) { gl.colorMask(false, false, false, true); gl.blendFunc(gl.ONE, gl.ZERO); gl.uniform1f(u.uD, CP[2] - O[2]); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.colorMask(true, true, true, true); } // the lens has to know how far the names are
      }
      if (film) gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE); else gl.blendFunc(gl.ONE, gl.ONE); use('glow'); gl.bindVertexArray(BUF.glow.va); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, ng); gl.disable(gl.BLEND); gl.depthMask(true); gl.bindVertexArray(null);
      if (film) RG.close({ focus: c.foc, blur: .0075 * (c.bl || 1) + .008 * S.calm, most: .0085 * (c.bl || 1) + .006 * S.calm, bloom: .10, from: 1.3, vig: .13, knee: .76, split: true, contrast: .15 });
    }
    SRC.cast = CN.CAST; const st = SC.stage(host, Object.assign({ film: () => RG }, o), SRC, init, draw); if (st.ok) { st.state = S; st.film = () => !!(RG && RG.live); } return st;
  }

  // ---------- the way of the camera and the flight of the doves ----------
  const near = asp => Math.max(2.02, .462 / (HV * asp)), last = asp => Math.max(6.0, 1.60 / (HV * asp));
  const first = () => ({ x: 0, y: 1.42, z: 4.3, hv: HV, sx: 0, sy: -.375, yaw: 0, foc: 3.3, bl: .22 });
  const eye = asp => { const d = near(asp); return { x: CX, y: 1.66, z: CZ + d, hv: HV, sx: 0, sy: .085 / (HV * d) + .04, yaw: 0, foc: d, bl: 1 }; };
  const bird = (p, yaw, pitch, roll, ph, amp = 1, fold = 0, tail = 1, s = 1) => ({ p, yaw, pitch, roll, a: lerp(.22 + .78 * amp * Math.sin(ph), -.75, fold), b: lerp(.55 * amp * Math.sin(ph - 1.15) - .12, -2.4, fold), fold, tail, s });
  // s: 0 the card, 1 past it at the steps of the lake, 2 and 3 on the jetty, 4 under the last arch
  function way(S, s, asp, t = 0) {
    const a = eye(asp), zE = AZ + last(asp), P = track([[0, a.x, a.y, a.z], [.45, 2.15, 1.64, -4.75], [.8, 1.80, 1.62, -6.3], [1, JX, 1.60, -7.6], [2, JX, 1.58, lerp(-9, zE, .34)], [3, JX, 1.56, lerp(-9, zE, .70)], [4, JX, 1.55, zE]], s), k = SC.ease(s, 0, .7), e = SC.ease(s, 3.1, 4);
    const c = { x: P[0], y: P[1], z: P[2], hv: HV, sx: 0, sy: lerp(lerp(a.sy, -.12, k), -.03, e), yaw: -.10 * Math.sin(clamp(s / .8, 0, 1) * PI), foc: lerp(lerp(a.foc, 7, k), zE - AZ, e), bl: lerp(1, .8, e) };
    S.day = SC.ease(s, .4, 3.6); S.w = 99; const T = SC.RM() ? 5 : t;
    // the two circle ahead over the lake; at the end each flies its half of the heart and they meet at the top
    S.d = [-1, 1].map((q, i) => {
      const g = T * .42 + i * 2.4, o = [c.x + q * .5 + .9 * Math.cos(g), 2.9 + .35 * Math.sin(T * .6 + i * 2), c.z - 6.5 + 1.6 * Math.sin(g)], d = [-Math.sin(g), Math.cos(g)], h = SC.ease(S.fin, 0, .72), p = heart(q * PI * (1 - h)), p2 = heart(q * PI * (1 - Math.min(1, h + .01)));
      const top = [JX + q * .20, HY + HS * .98 + .02 * Math.sin(T * 1.3 + i), AZ + .32], on = [JX + p[0] * HS * 1.06, HY + p[1] * HS * 1.06, AZ + .42], w = SC.ease(S.fin, .66, .86), z = SC.ease(S.fin, 0, .08), pos = o.map((x, j) => lerp(x, lerp(on[j], top[j], w), z)), dx = lerp(d[0], lerp((p2[0] - p[0]) * 60, -q, w), z), dz = lerp(d[1], -.25 * (1 - w), z);
      return bird(pos, Math.atan2(dx, -dz), lerp(.06, lerp(.5, .28, w), z), .25 * Math.sin(g) * (1 - z), T * (w > .5 ? 11 : 14) + i, w > .5 ? .62 : .85);
    });
    return c;
  }
  // the opening, u seconds after the tap
  const CAM = asp => { const a = first(), b = eye(asp); return [[0, a.x, a.y, a.z, a.sy, 0, a.foc], [.85, .03, 1.43, 4.12, -.37, .01, 3.1], [1.9, .72, 1.50, 1.80, -.25, .06, 1.7], [2.9, 1.42, 1.56, -.55, -.10, .16, 1.5], [3.9, 2.75, 1.62, -2.35, .0, .04, 2.6], [5.3, b.x, b.y, b.z, b.sy, 0, b.foc], [6.3, b.x, b.y, b.z, b.sy, 0, b.foc]]; };
  const D1 = [[0, M.HB[0] + .02, M.HB[1] + .035, M.HB[2] + .94], [.35, M.HB[0] + .05, M.HB[1] + .07, M.HB[2] + .92], [.95, .22, 1.88, .70], [1.8, .74, 1.76, .30], [2.8, 1.62, 1.82, -2.0], [3.8, 2.92, 2.10, -4.45], [4.7, 3.10, 2.52, -6.60], [6, 3.7, 3.1, -10.5], [9, 6.5, 5.2, -24]];
  const D2 = [[0, M.HG[0] + .02, M.HG[1] + .035, M.HG[2] + .94], [.15, M.HG[0] + .04, M.HG[1] + .06, M.HG[2] + .92], [.9, .10, 2.15, -.6], [2, .9, 2.35, -3.6], [3.4, 2.4, 2.75, -7.5], [5, 3.0, 3.2, -12], [9, 4, 6, -30]];
  function opening(S, u, asp, t = 0) {
    const C = track(CAM(asp), u); S.cam = { x: C[0], y: C[1], z: C[2], hv: HV, sx: 0, sy: C[3], yaw: C[4], foc: C[5], bl: lerp(.22, 1, SC.ease(u, 1, 4)) }; S.day = 0; S.fin = 0; S.w = Math.max(0, u - 5.0) * 1.18;
    S.d = [D1, D2].map((K, i) => { const p = track(K, u), q = track(K, u + .06), v = q.map((x, j) => x - p[j]), go = SC.ease(u, i ? 0 : .2, i ? .35 : .6), yaw = lerp(1.05, Math.atan2(v[0], -v[2] + 1e-4), go), pt = lerp(.34, Math.atan2(v[1], Math.hypot(v[0], v[2]) + 1e-4) * .8 + .12 + .62 * SC.ease(u, 1.3, 2.2) * (1 - SC.ease(u, 4.2, 5)) * (1 - i), go); p[1] += (1 - go) * .004 * Math.sin(t * 1.7 + i * 2); return bird(p, yaw, pt, go * .20 * Math.sin(u * 1.7 + i), u * (u < 1.6 ? 27 : 19) + (i ? 1 : .4), go * (u < 1.4 ? 1.15 : .95), 1 - go, lerp(.12, 1, go), u > 8.8 ? 0 : 1); });
    return u > 5.4 + (S.len || 4) / 1.18;
  }
  window.WaadHadil3D = { create, theme, way, eye, first, opening };
})();
