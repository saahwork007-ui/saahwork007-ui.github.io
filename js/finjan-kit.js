/* Waad — «finjan»: the things of the coffee tray, made in code. One unit is 10 centimetres; the top of the table is y = 0, the cup of the story stands in
   the middle, the eye comes from +z. The light of the room was worked out beforehand, point by point and in the order in which the points are made here
   (img/art/finjan-light.webp): whoever changes a shape has to bake again. */
(function () {
  'use strict';
  const SC = window.WaadScene, { kit, sm, nor, rnd } = window.WaadRawda3D.M, { lin } = SC.m, { lerp, clamp } = SC, PI = Math.PI, TAU = PI * 2;
  const WOOD = 1, BRASS = 2, TRAY = 3, CLOTH = 5, DATE = 6, POD = 7, EMBER = 8, COPPER = 9, CHINA = 13, BREW = 19, PETAL = 26, LEAF = 27;
  // the tray: its radius, the height of its floor; the cup: outside and inside as [radius, height] from its foot; how high the coffee stands when it is full
  const TR = 2.6, TY = .075, OUT = [[.150, 0], [.172, 0], [.176, .018], [.168, .040], [.178, .062], [.214, .120], [.246, .215], [.270, .330], [.288, .440], [.300, .520]], IN = [[0, .070], [.110, .072], [.160, .088], [.200, .130], [.229, .215], [.252, .330], [.271, .440], [.283, .515]], FULL = .43;
  // where the others stand: the cups of the two families, the pot on its embers, the dates
  const GUEST = [0, 1.76], CUPS = [1, 2, 3, 4, 5, 6].map(i => { const a = (i + .5) / 8 * TAU; return [1.72 * Math.sin(a), 1.72 * Math.cos(a)]; }), POT = [1.62, .52, -3.25], POTA = -.42, DISH = [-1.95, 0, -3.05];
  const put = (K, A, q, r = q) => { const b = K.v.length / 12; for (let i = 0; i < A.v.length; i += 12) { const p = q(A.v.slice(i, i + 3)), n = r(A.v.slice(i + 3, i + 6)); K.v.push(...p, ...nor(n), ...A.v.slice(i + 6, i + 12)); } A.ix.forEach(i => K.ix.push(b + i)); return K; };
  const spin = (a, o = [0, 0, 0]) => { const c = Math.cos(a), s = Math.sin(a); return [p => [o[0] + p[0] * c + p[2] * s, o[1] + p[1], o[2] - p[0] * s + p[2] * c], p => [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c]]; };
  // a turned shape through given points, smooth where it bends and with as many rings as asked
  function lathe(K, o, T, col, m, n, k, wave) { const L = [0]; for (let i = 1; i < T.length; i++) L.push(L[i - 1] + Math.hypot(T[i][0] - T[i - 1][0], T[i][1] - T[i - 1][1])); const S = L[L.length - 1]; const at = u => { const d = u * S; let i = 0; while (i < L.length - 2 && d > L[i + 1]) i++; const t = (d - L[i]) / Math.max(1e-6, L[i + 1] - L[i]), P = j => T[clamp(j, 0, T.length - 1)], h = (a, b, c, e) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - e) * t * t + (3 * b - a - 3 * c + e) * t * t * t); return [0, 1].map(j => h(P(i - 1)[j], P(i)[j], P(i + 1)[j], P(i + 2)[j])); };
    K.surf((u, w) => { const a = w * TAU, q = at(u), r = Math.max(0, q[0]) * (wave ? wave(a, u, q) : 1); return [o[0] + r * Math.sin(a), o[1] + q[1], o[2] + r * Math.cos(a)]; }, n, k, col, m); }

  // ---- the table: polished wood with a cloth under the tray, finer towards the middle
  function table(c) { const K = kit(); K.surf((u, w) => { const a = w * TAU, r = 2.45 + 5.8 * Math.pow(u, 1.5); return [r * Math.sin(a), 0, r * Math.cos(a)]; }, 34, 120, c.wood, WOOD); return K; }
  // the tray: a chased floor, a wall that leans out and a lip of thirty-two shallow scallops
  function tray(c) {
    const K = kit(), G = c.brass, sc = (a, k) => 1 + .016 * k * Math.cos(a * 32); K.surf((u, w) => { const a = w * TAU, r = .10 + 2.16 * Math.pow(u, 1.25); return [r * Math.sin(a), TY, r * Math.cos(a)]; }, 66, 176, G, TRAY); K.surf((u, w) => { const a = w * TAU, r = .10 * u; return [r * Math.sin(a), TY, r * Math.cos(a)]; }, 1, 32, G, TRAY);
    lathe(K, [0, 0, 0], [[2.26, TY], [2.30, TY + .004], [2.34, TY + .035], [2.40, TY + .11], [2.48, TY + .165], [2.55, TY + .185], [2.60, TY + .180], [2.615, TY + .160], [2.60, TY + .140], [2.54, TY + .140], [2.47, TY + .118], [2.38, TY + .06], [2.30, .02], [2.2, .012]], G, BRASS, 40, 256, (a, u, q) => sc(a, sm(2.42, 2.6, q[0]))); return K;
  }
  // a cup without a handle, thin at the lip; inside: with its coffee when asked (the cup of the story is looked into ray by ray instead)
  function cup(c, inside = true) {
    const K = kit(), n = 40; lathe(K, [0, 0, 0], OUT, c.china, CHINA, 26, n); lathe(K, [0, 0, 0], [[.300, .520], [.2985, .5275], [.292, .530], [.285, .525], [.283, .515]], c.china, CHINA, 5, n); K.surf((u, w) => { const a = -w * TAU, r = .150 * u; return [r * Math.sin(a), .01, r * Math.cos(a)]; }, 2, 20, c.china, CHINA);
    if (inside) { lathe(K, [0, 0, 0], IN.slice().reverse(), c.china, CHINA, 20, n); K.surf((u, w) => { const a = w * TAU, r = .236 * Math.max(.001, u); return [r * Math.sin(a), .235 + .008 * Math.pow(u, 14), r * Math.cos(a)]; }, 6, 32, c.brew, BREW); } return K;
  }
  // the pot. Its beak points to +x; it stands on y = 0 with its axis in the middle
  const TIP = [1.235, 1.93, 0], BODY = [[0, .03], [.40, .03], [.56, .015], [.60, .03], [.595, .075], [.50, .12], [.455, .19], [.47, .27], [.56, .38], [.665, .54], [.715, .72], [.700, .90], [.625, 1.09], [.510, 1.27], [.415, 1.44], [.365, 1.60], [.362, 1.72], [.395, 1.84], [.445, 1.93], [.462, 1.965], [.455, 1.985]];
  function pot(c) {
    const K = kit(), G = c.brass; lathe(K, [0, 0, 0], BODY, G, COPPER, 70, 72);
    // raised rings where the parts are soldered, a row of beads
    [[.475, .235, .020], [.722, .72, .014], [.378, 1.55, .018], [.366, 1.665, .012], [.462, 1.955, .020]].forEach(([r, y, q]) => K.surf((u, w) => { const a = w * TAU, b = u * TAU; return [(r + q * Math.cos(b)) * Math.sin(a), y + q * Math.sin(b), (r + q * Math.cos(b)) * Math.cos(a)]; }, 8, 64, G, BRASS)); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; K.ball([.387 * Math.sin(a), 1.608, .387 * Math.cos(a)], [.017, .017, .017], G, BRASS, 4); }
    // the lid: a dome in steps, on it a drop and a crescent
    lathe(K, [0, 0, 0], [[.468, 1.985], [.470, 2.005], [.450, 2.02], [.430, 2.05], [.415, 2.12], [.375, 2.20], [.300, 2.275], [.205, 2.325], [.120, 2.352], [.080, 2.375], [.060, 2.41], [.075, 2.44], [.105, 2.475], [.095, 2.52], [.050, 2.565], [.028, 2.62], [.034, 2.65], [.020, 2.68], [.001, 2.70]], G, COPPER, 48, 48, (a, u, q) => 1 + (q[1] > 2.07 && q[1] < 2.33 ? .012 * Math.abs(Math.cos(a * 12)) * sm(2.07, 2.13, q[1]) * sm(2.33, 2.27, q[1]) : 0)); K.tube(u => { const a = lerp(-2.45, 2.45, u); return [.062 * Math.sin(a), 2.735 - .062 * Math.cos(a), 0]; }, u => .004 + .013 * Math.sin(u * PI), 18, 7, G, BRASS);
    // the beak: a deep channel out of the neck that narrows, rises and bows down at its tip; roofed over its first half
    const Q = u => [lerp(.30, TIP[0], u) - .05 * Math.sin(u * PI), 1.60 + .53 * Math.sin(Math.pow(u, .9) * 2.05) - .115 * u * u * 1.0, 0], wd = u => lerp(.205, .034, Math.pow(u, .8)), dp = u => lerp(.62, .050, Math.pow(u, .72)); const end = Q(1), fix = u => { const p = Q(u); return [p[0], p[1] + (TIP[1] - end[1]) * u * u, 0]; };
    [0, 1].forEach(inn => K.surf((u, w) => { const p = fix(u), s = (w - .5) * 2, t = inn ? .012 : 0, a = s * PI * .5; return [p[0] + .10 * (1 - Math.cos(a)) * (1 - u) * 0 + .02 * Math.cos(a) * u, p[1] - (dp(u) - t) * Math.pow(Math.abs(Math.cos(a)), .75), (wd(u) - t) * Math.sin(a)]; }, 30, 18, G, COPPER, inn ? 0 : 1)); K.surf((u, w) => { const p = fix(u * .62), s = (w - .5) * 2; return [p[0], p[1] + .03 * (1 - s * s) * (1 - u), wd(u * .62) * s]; }, 14, 8, G, COPPER); [-1, 1].forEach(s => K.tube(u => { const p = fix(u); return [p[0], p[1], s * wd(u)]; }, .013, 26, 6, G, BRASS)); K.tube(u => { const p = fix(.985), a = (u - .5) * PI; return [p[0] + .012, p[1] - dp(.985) * Math.cos(a) * .95, wd(.985) * Math.sin(a)]; }, .010, 8, 5, G, BRASS);
    // the handle on the other side: out from the neck, down in a bow, a curl at its foot and a rest for the thumb
    const H = u => { const L = [[-.40, 1.90], [-.66, 2.02], [-.95, 1.90], [-1.09, 1.60], [-1.06, 1.24], [-.92, .94], [-.74, .78], [-.655, .74]], q = u * (L.length - 1), i = Math.min(L.length - 2, Math.floor(q)), t = q - i, P = j => L[clamp(j, 0, L.length - 1)], h = (a, b, d, e) => .5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t); return [h(P(i - 1)[0], P(i)[0], P(i + 1)[0], P(i + 2)[0]), h(P(i - 1)[1], P(i)[1], P(i + 1)[1], P(i + 2)[1]), 0]; };
    K.tube(H, u => .040 + .022 * Math.sin(u * PI) + .004 * Math.cos(u * 150) * sm(.3, .36, u) * sm(.8, .74, u), 90, 12, G, COPPER); [.29, .81].forEach(u => { const p = H(u); K.ball(p, [.078, .050, .078], G, BRASS, 6); }); K.tube(u => { const a = u * 4.4, r = .085 * (1 - .7 * u); return [-.73 - r * Math.sin(a) - .02, 2.055 + .075 - r * Math.cos(a), 0]; }, u => .022 - .008 * u, 16, 7, G, BRASS); return K;
  }
  // the embers under it: a low dish on three feet, coals with white ash
  function fire(c) {
    const K = kit(), G = c.copper; lathe(K, [0, 0, 0], [[0, .20], [.40, .19], [.70, .22], [.92, .34], [1.0, .47], [1.045, .50], [1.05, .475], [1.0, .42], [.90, .28], [.68, .15], [.38, .12], [0, .125]], G, BRASS, 30, 56, (a, u, q) => 1 + (q[0] > .93 ? .014 * Math.cos(a * 18) : 0)); [0, 1, 2].forEach(i => { const a = i / 3 * TAU + .5; K.tube(u => [(.72 + .10 * Math.sin(u * PI)) * Math.sin(a), .18 * (1 - u) + .02, (.72 + .10 * Math.sin(u * PI)) * Math.cos(a)], u => .05 - .02 * Math.sin(u * PI), 8, 8, G, BRASS); });
    const R = rnd(71); for (let i = 0; i < 46; i++) { const a = R() * TAU, r = .82 * Math.sqrt(R()), s = .075 + .065 * R(), y = .27 + .10 * (1 - r) + .05 * R(), P = [r * Math.sin(a), y, r * Math.cos(a)], f1 = R() * 9, f2 = R() * 9; K.surf((u, w) => { const b = u * PI, e = w * TAU, k = 1 + .20 * Math.sin(b * 3 + f1) * Math.cos(e * 2 + f2) + .10 * Math.cos(e * 5 + f1); return [P[0] + s * k * Math.sin(b) * Math.cos(e), P[1] + s * .72 * k * Math.cos(b), P[2] + s * k * Math.sin(b) * Math.sin(e)]; }, 7, 10, '#6A5A50', EMBER, 1); }
    return K;
  }
  // a dish of dates
  function dates(c) {
    const K = kit(); lathe(K, [0, 0, 0], [[.0, .02], [.30, .0], [.34, .02], [.33, .06], [.50, .13], [.68, .24], [.80, .34], [.825, .36], [.81, .37], [.66, .28], [.48, .18], [.28, .13], [0, .12]], c.china, CHINA, 26, 48); const R = rnd(23);
    [[0, .23, 11, .50], [0, .23, 6, .24], [0, .345, 8, .34], [0, .345, 3, .10], [0, .44, 4, .16]].forEach(([, y, n, r], q) => { for (let i = 0; i < n; i++) { const a = (i + .37 * q) / n * TAU + .25 * R(), b = a + PI / 2 + (R() - .5) * 1.1, x = r * Math.sin(a), z = r * Math.cos(a), l = .150 + .02 * R(), t = .066 + .010 * R(), up = (R() - .5) * .3, f = R() * 9, D = [Math.sin(b) * Math.cos(up), Math.sin(up), Math.cos(b) * Math.cos(up)], S = nor([Math.cos(b), 0, -Math.sin(b)]), N = [D[1] * S[2] - D[2] * S[1], D[2] * S[0] - D[0] * S[2], D[0] * S[1] - D[1] * S[0]], yy = y + (r > .4 ? .035 : 0) + .02 * R();
      K.surf((u, w) => { const p = u * PI, e = w * TAU, k = 1 + .055 * Math.sin(e * 6 + f + 2.2 * Math.sin(p * 2 + f)) + .03 * Math.sin(e * 11 + p * 5), s = Math.pow(Math.sin(p), .8), A = -Math.cos(p) * l, B = t * k * s * Math.cos(e), E = t * k * s * Math.sin(e); return [0, 1, 2].map(j => [x, yy, z][j] + D[j] * A + S[j] * B + N[j] * E); }, 12, 18, R() < .5 ? c.date : c.date2, DATE, 0); } }); return K;
  }
  // what fell on the tray: cardamom pods and flowers of jasmine
  function crumbs(c) {
    const K = kit(), R = rnd(9), L = [[.62, .55, 0], [.80, .40, 0], [-.72, .78, 0], [-.98, -.30, 0], [.55, -.72, 0], [-.42, -.95, 0], [1.02, -.12, 0], [-.50, .98, 1], [-.86, .52, 1], [.98, .80, 1], [.40, 1.12, 1], [-1.10, .22, 1]];
    L.forEach(([x, z, k]) => { const a = R() * TAU, o = [x, TY, z]; if (!k) { const l = .085 + .02 * R(), t = .034 + .006 * R(), D = [Math.sin(a), 0, Math.cos(a)], S = [Math.cos(a), 0, -Math.sin(a)]; K.surf((u, w) => { const p = u * PI, e = w * TAU, q = Math.pow(Math.sin(p), .7) * (1 - .25 * u) * (1 + .09 * Math.cos(e * 3) + .035 * Math.cos(e * 15)), A = -Math.cos(p) * l; return [o[0] + D[0] * A + S[0] * t * q * Math.cos(e), o[1] + t * .92 + t * q * Math.sin(e), o[2] + D[2] * A + S[2] * t * q * Math.cos(e)]; }, 12, 20, R() < .5 ? c.pod : c.pod2, POD); return; }
      const t = .35 + .3 * R(), h = .055, s = .105 + .02 * R(); for (let i = 0; i < 5; i++) { const b = a + i / 5 * TAU; K.surf((u, w) => { const q = (w - .5) * 2, e = .36 * Math.pow(Math.sin(Math.min(1, u * .82 + .10) * PI), .8), d = .02 + s * u, x2 = q * e * s, y = h + s * (.30 * Math.sin(u * 2.3) - .10 * u + .07 * q * q * u); return [o[0] + d * Math.cos(b) - x2 * Math.sin(b), o[1] + y - .035 * t, o[2] + d * Math.sin(b) + x2 * Math.cos(b)]; }, 7, 5, c.jas, PETAL); } K.tube(u => [o[0] - .10 * u * Math.cos(a), o[1] + h - .035 * u, o[2] - .10 * u * Math.sin(a)], u => .011 + .004 * u, 5, 6, c.jas2, PETAL); K.ball([o[0], o[1] + h + .012, o[2]], [.013, .010, .013], c.heart, PETAL, 4); }); return K;
  }
  const PARTS = { table, tray, cup0: c => cup(c, false), cup, pot, fire, dates, crumbs };
  window.WaadFinjanKit = { PARTS, OUT, IN, FULL, TR, TY, CUPS, GUEST, POT, POTA, DISH, TIP, put, spin, M: { WOOD, BRASS, TRAY, CLOTH, DATE, POD, EMBER, COPPER, CHINA, BREW, PETAL, LEAF } };
})();
