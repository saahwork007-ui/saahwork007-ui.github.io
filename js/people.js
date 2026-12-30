/* Waad — the bride and the groom as models, shared by «wamid», «ahd» and «ufuq», made here in code: heads with a face, hair, hands,
   arms that bend at a real elbow, a tailored suit and a gown. Metres; a figure stands on y = 0 and looks towards -z until it is placed.
   Materials follow «wamid»: 14 gloss, 20 skin, 21 hair, 22 bodice, 23 skirt, 24 suit, 25 linen and satin. Other scenes map them. */
(function () {
  'use strict';
  const SC = window.WaadScene, { table, sm, nor } = window.WaadRawda3D.M, { lin } = SC.m, { lerp, clamp } = SC, PI = Math.PI, TAU = PI * 2;
  const add = (a, b, k = 1) => a.map((x, i) => x + b[i] * k), sub = (a, b) => a.map((x, i) => x - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(...a);
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], mix = (a, b, t) => a.map((x, i) => lerp(x, b[i], t)), L = c => typeof c === 'string' ? lin(c) : c;
  const along = P => { const X = [0, 1, 2].map(k => P.map(p => p[k])); return u => X.map(T => table(T, u)); }, gs = (x, y, a, b) => Math.exp(-((x / a) ** 2 + (y / b) ** 2));

  // a kit that puts everything somewhere else: turned by yaw, made larger, moved, with its materials mapped. mir = -1 swaps left and
  // right, low cuts everything under that height, lod < 1 makes the mesh coarser
  function at(K, { yaw = 0, o = [0, 0, 0], s = 1, mat, mir = 1, low = -1e9, lod = 1 }) {
    const c = Math.cos(yaw), n = Math.sin(yaw), Q = Object.create(K);
    Q.surf = (P, a, b, col, m, f) => K.surf((u, w) => { const p = P(u, w), x = p[0] * mir; return [o[0] + s * (x * c - p[2] * n), Math.max(low, o[1] + s * p[1]), o[2] + s * (x * n + p[2] * c)]; }, a < 4 ? a : Math.max(4, Math.round(a * lod)), b < 6 ? b : Math.max(6, Math.round(b * lod)), col, mat ? mat(m) : m, mir < 0 ? !f : f);
return Q;
  }
  // rings [y, x, z, half width, half depth]; wave(q, u) pushes them; q = 0 behind, PI in front
  const rings = (K, T, m, col, nu, nw, wave) => { const C = [0, 1, 2, 3, 4].map(k => T.map(t => t[k])); K.surf((u, w) => { const [y, x, z, a, b] = C.map(t => table(t, u)), q = w * TAU, k = wave ? wave(q, u, y) : 1; return [x + a * Math.sin(q) * k, y, z + b * Math.cos(q) * k]; }, nu, nw, col, m); };

  // a kit of another scene has its own tube and ball: with this one the two are always the same
  const part = f => window.WaadRawda3D.M.part(f);

  // ---------- the head ----------
  const EL = [.0735, .107, .091];
  // the skull with its face, for a direction d
  function skull(d, man) {
    const [x, y, z] = d, f = -z, p = [x * EL[0], y * EL[1], z * EL[2]], low = sm(.10, -1, y), on = sm(.05, .4, f), ax = Math.abs(x); p[0] *= 1 - (man ? .17 : .30) * low; if (f < 0) p[2] *= 1 - .30 * sm(0, -1, y);
    const nose = (man ? .0215 : .0165) * Math.exp(-((x / lerp(.075, .135, sm(.22, -.15, y))) ** 2)) * sm(.34, -.13, y) * sm(-.30, -.17, y);
    p[2] -= on * (nose + .0045 * gs(ax - .34, y - .30, .24, .08) * (man ? 1.4 : .7) - .0075 * gs(ax - .35, y - .10, .17, .10) + .0040 * gs(ax - .48, y + .16, .2, .2) + .0050 * gs(x, y + .42, .24, .11) + (man ? .0095 : .0065) * gs(x, y + .80, .26, .16) - .0020 * gs(x, y + .60, .24, .05)); return p;
  }
  // o is the middle of the head. A: { yaw, pitch (up is more), roll, man, hair: 'crop' | 'bun' | 'long', size }
  function head(K, o, A, c) {
    const man = !!A.man, s = A.size || 1.09, S = L(c.skin), H = L(c.hair), H2 = L(c.hair2 || c.hair), cy = Math.cos(A.yaw || 0), sy = Math.sin(A.yaw || 0), cp = Math.cos(A.pitch || 0), sp = Math.sin(A.pitch || 0), cr = Math.cos(A.roll || 0), sr = Math.sin(A.roll || 0);
    const P = p => { let [x, y, z] = p.map(v => v * s); [y, z] = [y * cp - z * sp, y * sp + z * cp]; [x, y] = [x * cr - y * sr, x * sr + y * cr]; return [o[0] + x * cy - z * sy, o[1] + y, o[2] + x * sy + z * cy]; };
    const skin = (u, w) => { const a = u * PI, b = w * TAU, x = Math.sin(a) * Math.sin(b), y = Math.cos(a), f = Math.sin(a) * Math.cos(b), ax = Math.abs(x); let k = S;
      if (man) k = mix(k, mix(H, S, .15), .40 * sm(-.05, .25, f) * sm(-.26 + .30 * sm(.45, .85, ax), -.50 + .34 * sm(.45, .85, ax), y) * (1 - .85 * gs(x, y + .42, .17, .06)) * sm(-1, -.86, y + .1));
      else { k = mix(k, [.78, .20, .18], .24 * gs(ax - .47, y + .16, .18, .15) * sm(0, .3, f)); k = mix(k, [.36, .14, .11], .34 * gs(ax - .35, y - .12, .16, .07) * sm(0, .3, f)); } return k; };
    K.surf((u, w) => { const a = u * PI, b = w * TAU; return P(skull([Math.sin(a) * Math.sin(b), Math.cos(a), -Math.sin(a) * Math.cos(b)], man)); }, 56, 72, skin, 20, 1);
    // on the face: a point at x, y, a little in front of the skin
    const F = (x, y, h) => { const d = [x, y, -Math.sqrt(Math.max(.02, 1 - x * x - y * y))], p = skull(d, man); return P(p.map((v, i) => v + d[i] * h)); };
    const dark = mix(H, [.012, .007, .006], .7), lip = man ? mix(S, [.30, .07, .06], .62) : L(c.lips || '#B5333B');
    [-1, 1].forEach(q => { // eyes closed in a smile, lashes, brows, ears
      K.tube(u => { const t = u * 2 - 1; return F(q * (.35 + .145 * t), .075 + .040 * t * t + (man ? 0 : .022 * sm(.5, 1, t)), .0008); }, u => (man ? .0017 : .0025) * (.35 + .65 * Math.sin(clamp(u * .92 + .06, 0, 1) * PI)), 14, 6, dark, 21);
      K.tube(u => { const t = u * 2 - 1; return F(q * (.36 + .20 * t), .295 + .040 * (1 - t * t) - .012 * t, .0006); }, u => (man ? .0043 : .0025) * (.30 + .70 * Math.sin(clamp(u * .8 + .12, 0, 1) * PI)), 14, 6, mix(H, S, .12), 21);
      K.surf((u, w) => { const a = w * TAU, r = (man ? .0165 : .0145) * Math.sin(u * PI * .62) / .93, h = .003 + .0075 * Math.sin(Math.min(1, u * 1.35) * PI); return P([q * (.0685 + h), -.006 + r * 1.6 * Math.sin(a) * (1 - .12 * Math.sin(a)), .010 + r * Math.cos(a)]); }, 9, 16, u => mix(S, [.40, .15, .09], .22 * sm(.4, 0, u)), 20, q < 0); });
    { const w0 = man ? .20 : .185, mid = t => -.425 + .030 * t * t, up = t => mid(t) + (man ? .030 : .046) * Math.pow(Math.max(0, 1 - t * t), .7) * (1 - .30 * Math.exp(-((t / .16) ** 2))), dn = t => mid(t) - (man ? .040 : .058) * Math.pow(Math.max(0, 1 - t * t), .65); [[up, 0], [dn, 1]].forEach(([e, k]) => K.surf((u, w) => { const t = w * 2 - 1, y = lerp(mid(t), e(t), u); return F(w0 * t, y, .0006 + (man ? .0014 : .0026) * Math.sin(Math.pow(u, .7) * PI) * Math.sqrt(Math.max(0, 1 - t * t))); }, 5, 16, u => mix(lip, dark, .55 * sm(.22, 0, u)), 20, !k)); }
    // hair: a cap whose strands run from one point of the head to the hairline
    const kind = A.hair || (man ? 'crop' : 'bun'), ax = nor(kind === 'crop' ? [.16, .80, .56] : kind === 'bun' ? [0, .42, .91] : [0, .93, .37]), ex = nor(cross([0, ax[2], -ax[1]], ax)), ey = cross(ax, ex), fr = b => Math.max(0, Math.sin(b)), bk = b => Math.max(0, -Math.sin(b));
    const sg = ey[1] * ax[2] - ey[2] * ax[1] > 0 ? 1 : -1; // ey must point to the forehead
    const end = kind === 'crop' ? b => 1.42 + .29 * fr(b) ** 1.6 + .17 * bk(b) ** 2 + .16 * Math.exp(-(((Math.abs(Math.cos(b)) - .93) / .06) ** 2)) * (Math.sin(b) > 0 ? 1 : 0) : kind === 'bun' ? b => 1.50 + .43 * fr(b) ** 1.5 - .12 * bk(b) : b => 1.80 - .42 * fr(b) ** 1.4 + .10 * bk(b);
    const thick = kind === 'crop' ? (u, b) => 1.012 + (.115 + .055 * fr(b) ** 2) * Math.pow(1 - Math.pow(u, 3.2), .8) * lerp(1, .8, Math.cos(b) ** 2 * sm(.4, .8, u)) : kind === 'bun' ? u => 1.012 + .10 * Math.pow(1 - Math.pow(u, 4), .8) : (u, b) => 1.03 + .11 * Math.pow(1 - Math.pow(u, 5), .8) - .05 * Math.exp(-((Math.cos(b) / .10) ** 2)) * fr(b) * sm(0, .3, u);
    const lock = kind === 'crop' ? (u, b) => .022 * Math.sin(b * 9 + u * 6 + 1.5 * Math.sin(b * 2)) + .012 * Math.sin(b * 23 + u * 9) : (u, b) => .012 * Math.sin(b * 15 + 2.2 * Math.sin(u * 3)) + .007 * Math.sin(b * 37 + u * 4);
    K.surf((u, w) => { const b = w * TAU, a = u * end(b), d = ax.map((x, i) => x * Math.cos(a) + Math.sin(a) * (ex[i] * Math.cos(b) + sg * ey[i] * Math.sin(b))), k = thick(u, b) + lock(u, b) * Math.sin(Math.min(1, u * 1.25) * PI) * (1 - .6 * sm(.7, 1, u)); return P(skull(d, man).map(v => v * k)); }, 40, 96, (u, w) => { const b = w * TAU, h = mix(H, H2, .5 + .5 * Math.sin(w * 190 + 3 * Math.sin(u * 4 + w * 20))); return kind === 'crop' ? mix(h, S, .26 * sm(.82, 1, u) * Math.cos(b) ** 2) : h; }, 21, sg > 0);
    if (kind === 'bun') { const B = [0, -.004, .112]; K.surf((u, w) => { const a = u * PI, b = w * TAU, r = 1 + .055 * Math.sin(b * 3 + u * 10) + .02 * Math.sin(b * 11 - u * 16); return P([B[0] + .050 * r * Math.sin(a) * Math.cos(b), B[1] + .046 * r * Math.sin(a) * Math.sin(b), B[2] + .036 * r * Math.cos(a)]); }, 24, 44, (u, w) => mix(H, H2, .5 + .5 * Math.sin(w * 50 + u * 26)), 21); }
    return { P, F };
  }

  // ---------- hands and arms ----------
  // a hand from the wrist w along d; n is the side of the palm, curl closes the fingers (radians), side: 1 or -1 where the thumb is
  function hand(K, w, d, n, curl, side, c, z = 1) {
    d = nor(d); n = nor(add(n, d, -dot(n, d))); const x = cross(d, n).map(v => v * side), S = L(c.skin), A = (a, b, h) => w.map((v, i) => v + z * (d[i] * a + x[i] * b + n[i] * h));
    K.surf((u, q) => { const a = u * PI, b = q * TAU, t = .5 - .5 * Math.cos(a); return A(-.010 + .092 * t, (.0185 + .012 * t) * Math.pow(Math.sin(a), .55) * Math.cos(b), .0125 * Math.pow(Math.sin(a), .6) * Math.sin(b) + .003 * t); }, 14, 16, S, 20, 1);
    K.ball(add(w, d, -.002), [.0172 * z, .0172 * z, .0172 * z], S, 20, 12);
    [-1.5, -.5, .5, 1.5].forEach((f, i) => { const l = [.058, .072, .076, .068][i], k = Math.max(.05, curl * (1 + .10 * (1.5 - i))); K.tube(u => A(.074 + l * Math.sin(k * u) / k, f * .0142 * (1 - .10 * u * curl), .003 + l * (1 - Math.cos(k * u)) / k), u => .0076 * (1 - .32 * u) * (u > .9 ? Math.sqrt(Math.max(.02, 1 - ((u - .9) / .1) ** 2)) : 1), 14, 8, S, 20); });
    const k = .5 + curl * .5; K.tube(u => A(.014 + .050 * u, .022 + .024 * Math.sin(u * 1.7), .004 + .022 * u * u * k), u => .0092 * (1 - .32 * u) * (u > .88 ? Math.sqrt(Math.max(.02, 1 - ((u - .88) / .12) ** 2)) : 1), 12, 8, S, 20);
  }
  // shoulder a, wrist b, the way the elbow points, and the two lengths: a round bend, not a hose
  function limb(a, b, pole, l1, l2) {
    let d = sub(b, a), D = len(d); const m = (l1 + l2) * .995; if (D > m) { b = add(a, d, m / D); d = sub(b, a); D = m; } const x = nor(d), k = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - k * k)), y = nor(add(pole, x, -dot(pole, x))), e = a.map((v, i) => v + x[i] * k + y[i] * h), f = l1 / (l1 + l2), r = .13;
    return { e, b, P: u => { const A = t => mix(a, e, t / f), B = t => mix(e, b, (t - f) / (1 - f)); if (u < f - r) return A(u); if (u > f + r) return B(u); const t = (u - f + r) / (2 * r), p = A(f - r), q = B(f + r); return p.map((v, i) => (1 - t) * (1 - t) * v + 2 * t * (1 - t) * e[i] + t * t * q[i]); } };
  }
  // sleeve(K, shoulder, wrist, pole, c): a jacket sleeve with folds at the elbow and a cuff. Gives the end and its direction back
  function sleeve(K, a, b, pole, c) {
    const Q = limb(a, b, pole, .285, .262), d = nor(sub(Q.b, Q.e)); K.tube(Q.P, u => { const f = Math.exp(-(((u - .52) / .13) ** 2)); return lerp(.060, .037, Math.pow(u, .9)) * (1 + .055 * Math.sin(u * 62) * f + .018 * Math.sin(u * 23 + 1) * sm(0, .2, u)) * (u < .10 ? Math.sqrt(1 - (1 - u / .10) ** 2 * .9) : 1); }, 56, 20, c.suit, 24);
    K.tube(u => add(Q.b, d, -.012 + .026 * u), u => u > .96 ? .024 : .0325, 6, 18, c.linen || '#FFFFFF', 25); return { w: add(Q.b, d, .016), d };
  }
  function arm(K, a, b, pole, c) { // a bare arm
    const Q = limb(a, b, pole, .262, .238), d = nor(sub(Q.b, Q.e)); K.tube(Q.P, u => table([.0360, .0385, .0365, .0320, .0305, .0300, .0260, .0205, .0168], u), 40, 18, c.skin, 20); K.ball(a, [.036, .036, .036], c.skin, 20, 10); return { w: Q.b, d };
  }

  // ---------- the groom without head, arms or hands ----------
  const JK = [[1.512, 0, .014, .060, .062], [1.492, 0, .015, .092, .074], [1.468, 0, .014, .140, .088], [1.436, 0, .011, .178, .101], [1.385, 0, .007, .196, .113], [1.30, 0, .003, .193, .121], [1.20, 0, 0, .177, .116], [1.10, 0, 0, .165, .108], [1.00, 0, .002, .168, .109], [.90, 0, .006, .179, .117], [.80, 0, .009, .187, .123], [.775, 0, .009, .186, .122]];
  const jacket = (x, y, h = 0) => { const Y = JK.map(r => r[0]); let lo = 0, hi = 1; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; table(Y, m) > y ? lo = m : hi = m; } const [cx, cz, a, b] = [1, 2, 3, 4].map(k => table(JK.map(r => r[k]), lo)), s = clamp(x / a, -.98, .98); return [cx + x * (1 + h / a), y, cz - (b * Math.sqrt(1 - s * s) + h)]; };
  // legs: [[x, z] of his left foot, of his right foot]
  function groom(K, c, legs = [[-.085, 0], [.085, 0]]) {
    const suit = L(c.suit), satin = L(c.lapel || c.suit), linen = c.linen || '#FFFFFF';
    rings(K, JK, 24, suit, 60, 72, (q, u, y) => 1 + .012 * Math.sin(q * 4 + y * 26) * sm(.25, .5, u) * sm(1, .8, u) + .010 * Math.sin(q * 9 + 2) * sm(.6, 1, u) - .035 * Math.exp(-((Math.cos(q / 2) / .05) ** 2)) * sm(.72, 1, u)); K.surf((u, w) => { const q = w * TAU, r = .6 + .4 * u; return [.186 * r * Math.sin(q), .777, .009 + .122 * r * Math.cos(q)]; }, 1, 40, suit, 24);
    // the open front: shirt, two lapels, buttons, bow tie, a flower
    const V = y => .070 * Math.pow(sm(1.13, 1.50, y), .8) + .001, y0 = 1.13, y1 = 1.497; K.surf((u, w) => { const y = lerp(y0, y1, u); return jacket((w * 2 - 1) * V(y), y, .003); }, 26, 14, linen, 25, 1);
    [-1, 1].forEach(s => K.surf((u, w) => { const y = lerp(y0 - .004, y1 - .004, u), wd = .008 + .050 * Math.sin(Math.pow(u, .72) * PI * .62) * (u > .70 ? 1 - .55 * sm(.70, .74, u) : 1) * (1 - .8 * sm(.84, 1, u)); return jacket(s * (V(y) - .003 + wd * w), y, .0065 + .004 * Math.sin(w * PI)); }, 60, 6, satin, 25, s > 0));
    K.tube(u => jacket(.004, lerp(1.128, .79, u), .0015), .0016, 12, 5, suit.map(x => x * .4), 24); K.ball(jacket(.012, 1.105, .005), [.0075, .0075, .004], satin, 14, 8); [1.44, 1.375, 1.31, 1.245].forEach(y => K.ball(jacket(0, y, .004), [.0042, .0042, .0025], '#1A1412', 14, 6));
    const tie = jacket(0, 1.487, .010); [-1, 1].forEach(s => K.surf((u, w) => { const a = w * TAU, r = .0085 + .0125 * Math.pow(u, .8) * (u > .92 ? .8 : 1); return [s * (.004 + .040 * u), tie[1] + r * Math.cos(a), tie[2] + .007 * Math.sin(a) * (1 - .3 * u)]; }, 8, 14, c.tie || '#0B0808', 24, s < 0)); K.ball(tie, [.008, .0095, .009], c.tie || '#0B0808', 24, 8);
    if (c.flower) { const p = jacket(-.098, 1.365, .014); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .0052 * Math.sqrt(i); K.ball([p[0] + r * Math.cos(a), p[1] + r * Math.sin(a), p[2] - .004 + r * .3], [.0075, .0075, .006], c.flower, 25, 6); } }
    rings(K, [[1.542, 0, .010, .0545, .0585], [1.520, 0, .012, .058, .062], [1.496, 0, .014, .066, .068]], 25, linen, 6, 30);
    legs.forEach(([x, z], i) => { const s = i ? 1 : -1, hx = s * .083; rings(K, [[.90, hx * .85, .004, .080, .086], [.80, hx * .97, .004, .088, .094], [.68, lerp(hx, x, .3), z * .25, .081, .088], [.50, lerp(hx, x, .6), z * .62 - .010, .0685, .0745], [.32, lerp(hx, x, .85), z * .86 + .002, .063, .071], [.12, x, z, .058, .066], [.055, x, z - .004, .061, .073], [.045, x, z - .004, .060, .072]], 24, suit, 40, 28, (q, u) => 1 + .035 * Math.exp(-((Math.cos(q / 2) / .16) ** 2)) * sm(.1, .4, u) + .02 * Math.sin(u * 40 + q * 2) * (gs(u - .52, 0, .07, 1) + gs(u - .93, 0, .06, 1)));
      K.surf((u, w) => { const a = u * PI, b = w * TAU, t = -Math.cos(a), y = Math.sin(a) * Math.sin(b); return [x + s * .008 * sm(0, 1, t) + .043 * (1 - .18 * t * t) * Math.sin(a) * Math.cos(b), .030 + (y > 0 ? .040 * (1 - .45 * sm(-.2, 1, t)) : .029) * y, z - .042 - .132 * t]; }, 20, 20, c.shoe || '#0E0909', 14, 1); });
  }
  const neck = (K, a, b, r, c) => K.tube(u => mix(a, b, u), u => r * (1.16 - .30 * Math.sin(clamp(u * .9 + .1, 0, 1) * PI)), 14, 24, c.skin, 20);
  const bust = (K, c) => rings(K, [[1.362, 0, .010, .026, .028], [1.345, 0, .012, .0375, .040], [1.322, 0, .013, .052, .047], [1.302, 0, .013, .086, .053], [1.280, 0, .012, .130, .060], [1.250, 0, .009, .150, .068], [1.205, 0, .004, .141, .078], [1.15, 0, 0, .128, .083]], 20, c.skin, 30, 40);
  // her gown: a heart-shaped bodice, a small waist, a skirt in folds. flare: how wide, train: how far it lies behind her
  function gown(K, c, flare = 1, train = 1) {
    const D = L(c.dress), W = (a, k) => .102 + (a - .102) * k;
    rings(K, [[1.232, 0, .002, .1385, .083], [1.200, 0, -.002, .1420, .091], [1.155, 0, -.001, .1330, .091], [1.095, 0, 0, .1130, .079], [1.040, 0, 0, .1010, .072], [1.012, 0, 0, .1040, .075]], 22, mix(D, [1, 1, 1], .1), 30, 64, (q, u, y) => { const x = Math.sin(q); return 1 + (Math.cos(q) < 0 ? .115 * gs(Math.abs(x) - .46, y - 1.182, .30, .034) - .05 * gs(x, y - 1.21, .16, .05) : 0); });
    rings(K, [[1.021, 0, 0, .102, .073], [.975, 0, .012, .160, .132], [.88, 0, .03, .262, .233], [.68, 0, .06, .405, .375], [.44, 0, .09, .545, .520], [.18, 0, .13, .675, .665], [.004, 0, .17, .760, .780]].map(([y, x, z, a, b]) => [y, x, z * train, W(a, flare), .073 + (b - .073) * flare]), 23, D, 34, 190,
      (q, u) => (1 + sm(.05, .9, u) * (.050 * Math.sin(q * 15 + 1.3 * Math.sin(u * 2.4)) + .030 * Math.sin(q * 8 + 2) + .012 * Math.sin(q * 31 + 3 * u))) * (1 - .42 * sm(.05, .6, u) * Math.max(0, -Math.cos(q))));
    rings(K, [[1.034, 0, 0, .1035, .075], [1.026, 0, 0, .1065, .078], [1.014, 0, 0, .1065, .078], [1.006, 0, 0, .104, .075]], 14, c.sash || '#FFE9DC', 4, 40);
  }
  // the two side by side, looking the same way (-z), he on the right, her head leaning to him, his arm round her waist.
  // flowers: she holds a bouquet with both hands, else one hand is on his chest and the other rests in front of her
  function duo(K, A, c, O = {}) {
    const M = at(K, Object.assign({}, A)), k = 1.055, s = A.s || 1, gap = O.gap || .4, C = Object.assign({ flower: '#FFF6EE' }, c);
    const y = A.yaw || 0, m = A.mir || 1, B = at(K, Object.assign({}, A, { s: s * k, o: [A.o[0] - m * gap * s * Math.cos(y), A.o[1], A.o[2] - m * gap * s * Math.sin(y)] }));
    groom(M, C, [[-.088, .012], [.092, -.02]]); neck(M, [0, 1.470, .012], [-.004, 1.600, -.002], .0525, C); head(M, [-.006, 1.674, -.012], { yaw: O.look || 0, pitch: -.03, roll: .07, man: true }, C);
    { const q = sleeve(M, [-.140, 1.390, .004], [-gap - .045, 1.135, .118], [-.35, -1, .9], C); hand(M, q.w, [-1, -.04, -.42], [-.3, 0, -1], .30, -1, C); }
    { const q = sleeve(M, [.140, 1.390, .004], [.215, 1.105, -.205], [.7, -1, .5], C); hand(M, q.w, [-.08, -.10, -1], [0, -1, .1], .45, 1, C); }
    gown(B, C, O.flare || .6, O.train || .6); bust(B, C); const T = O.lean ?? 1; neck(B, [0, 1.330, .012], [.040 * T, 1.440, .002], .0385, C); head(B, [.054 * T, 1.494, -.010], { yaw: -(O.look || 0), pitch: -.02, roll: -.20 * T, hair: 'bun', size: 1.03 }, C);
    if (O.flowers) [-1, 1].forEach(x => { const q = arm(B, [x * .134, 1.262, .008], [x * .062, 1.090, -.190], [x, -.8, .3], C); hand(B, q.w, [-x * .8, .12, -.55], [0, .35, 1], 1.1, -x, C, .88); });
    else { let q = arm(B, [.134, 1.262, .008], [gap / k - .10, 1.200, -.135], [.2, -1, -.2], C); hand(B, q.w, [1, .22, .05], [0, 0, 1], .25, -1, C, .88); q = arm(B, [-.134, 1.262, .008], [-.200, 1.035, -.185], [-.8, -1, .5], C); hand(B, q.w, [.08, -.10, -1], [0, -1, .1], .45, -1, C, .88); }
    return { M, B };
  }
  window.WaadPeople = { part, gown, duo, at, rings, head, skull, hand, limb, sleeve, arm, groom, neck, bust, jacket, along, mix, gs };
})();
