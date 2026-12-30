/* Waad — the real-time flight of «ufuq»: a hot-air balloon with the names on its side over a valley of rock chimneys, a sea
   of clouds, a field where the names grow in flowers, and other balloons that glow after sunset. Plain WebGL2 on the stage of
   scene3d.js; every part is modelled here in code, no downloaded files.
   Units: the balloon has radius 1 around its own origin, its basket hangs down to y = -2.3; the ground lies at about y = -9. */
(function () {
  'use strict';
  const SC = window.WaadScene, CN = window.WaadCine, { lin, mul, rx, ry, rz, app } = SC.m, { clamp, lerp } = SC, PI = Math.PI, TAU = PI * 2, GORES = 24, GY = -9, FZ = 2.4, FR = 3.4;
  const rnd = s => () => (s = s * 16807 % 2147483647) / 2147483647, sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const table = (T, u) => { const n = T.length - 1, x = clamp(u, 0, 1) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i, p = k => T[clamp(k, 0, n)], a = p(i - 1), b = p(i), c = p(i + 1), d = p(i + 2); return b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a))); };

  // ---------- modelling: position 3, normal 3, colour 3, material 1, place on the part 2 ----------
  // materials: 0 balloon cloth, 1 wicker, 2 matt, 3 metal, 4 petal, 5 loose ribbon, 7 flame, 8 rock, 9 foliage, 10 house, 11 bird
  function kit() {
    const v = [], ix = [], C = c => typeof c === 'string' ? lin(c) : c;
    return { v, ix,
      surf(P, nu, nw, col, m, flip) {
        const b = v.length / 12, e = 1e-3, f = flip ? -1 : 1;
        for (let i = 0; i <= nu; i++) for (let j = 0; j <= nw; j++) {
          const u = i / nu, w = j / nw, p = P(u, w), u0 = clamp(u, .004, .996), a = P(u0 + e, w), a0 = P(u0 - e, w), c = P(u0, w + e), c0 = P(u0, w - e), x = [0, 1, 2].map(k => a[k] - a0[k]), y = [0, 1, 2].map(k => c[k] - c0[k]);
          let n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]; const l = Math.hypot(...n) || 1; n = n.map(q => q / l * f);
          const k = C(typeof col === 'function' ? col(u, w) : col); v.push(...p, ...n, ...k, m, u, w);
        }
        for (let i = 0; i < nu; i++) for (let j = 0; j < nw; j++) { const k = b + i * (nw + 1) + j; ix.push(k, k + 1, k + nw + 1, k + 1, k + nw + 2, k + nw + 1); }
      },
      ball(o, r, col, m, n = 10) { this.surf((u, w) => { const a = u * PI, b = w * TAU; return [o[0] + r[0] * Math.sin(a) * Math.cos(b), o[1] + r[1] * Math.cos(a), o[2] + r[2] * Math.sin(a) * Math.sin(b)]; }, n, n * 2 - 4, col, m, 1); },
      // a round body through [radius x, radius z, y] steps around o
      loft(o, T, col, m, n = 14, w2 = 16) { const X = T.map(t => t[0]), Z = T.map(t => t[1]), Y = T.map(t => t[2]); this.surf((u, w) => { const a = w * TAU; return [o[0] + table(X, u) * Math.sin(a), o[1] + table(Y, u), o[2] + table(Z, u) * Math.cos(a)]; }, n, w2, col, m); },
      // a straight or bent tube through points
      tube(P, r, col, m, n = 6) { const X = P.map(p => p[0]), Y = P.map(p => p[1]), Z = P.map(p => p[2]), at = u => [table(X, u), table(Y, u), table(Z, u)]; this.surf((u, w) => { const p = at(u), q = at(Math.min(1, u + .01)), q0 = at(Math.max(0, u - .01)); let t = [0, 1, 2].map(k => q[k] - q0[k]); const l = Math.hypot(...t) || 1; t = t.map(x => x / l); const s = Math.abs(t[1]) < .9 ? [0, 1, 0] : [1, 0, 0]; let a = [t[1] * s[2] - t[2] * s[1], t[2] * s[0] - t[0] * s[2], t[0] * s[1] - t[1] * s[0]]; const k = Math.hypot(...a); a = a.map(x => x / k); const b = [t[1] * a[2] - t[2] * a[1], t[2] * a[0] - t[0] * a[2], t[0] * a[1] - t[1] * a[0]], c = Math.cos(w * TAU) * r, d = Math.sin(w * TAU) * r; return [0, 1, 2].map(i => p[i] + a[i] * c + b[i] * d); }, Math.max(1, (P.length - 1) * (P.length > 2 ? 3 : 1)), n, col, m, 1); } };
  }
  const part = f => { const K = kit(); f(K); return K; };

  // ---------- the land ----------
  const H2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  const N2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return lerp(lerp(H2(i, j), H2(i + 1, j), f), lerp(H2(i, j + 1), H2(i + 1, j + 1), f), g); };
  const river = z => 8 + 3.2 * Math.sin(z * .085 + .9) + 1.4 * Math.sin(z * .21);
  function ground(x, z) {
    const ax = Math.abs(x - river(z) * .45 + 1), k = sm(6, 27, ax + 5 * (N2(x * .09 + 3, z * .09) - .5)), r = 1 - Math.abs(N2(x * .075, z * .075 + 7) * 2 - 1), h = N2(x * .2 + 9, z * .2);
    let y = k * (2 + 5.4 * r * r + 1.8 * h) + .5 * (N2(x * .3, z * .3 + 5) - .5) * (.3 + k); const s = y * 1.25, q = Math.floor(s); y = lerp(y, (q + sm(.55, .95, s - q)) / 1.25, .55 * k); // terraces in the soft rock
    const flat = sm(8.5, 5, Math.hypot(x * .9, z - FZ)); y = lerp(y, 0, flat); const rv = Math.abs(x - river(z)); y -= .55 * sm(1.25, .5, rv) * (1 - flat); return GY + y;
  }
  const LD = (() => { const a = [-.78, .46, .34], l = Math.hypot(...a); return a.map(x => x / l); })();
  let LAND = null; // the same valley for the opening and the page: worked out once
  const land = () => LAND || (LAND = makeLand());
  function makeLand() {
    const n = 160, X = i => { const t = i / n * 2 - 1; return 78 * Math.sign(t) * Math.pow(Math.abs(t), 1.55); }, Z = j => 24 - 138 * Math.pow(j / n, 1.35), v = [], ix = [], y = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) y.push(ground(X(i), Z(j)));
    const at = (x, z) => { const a = clamp((Math.sign(x) * Math.pow(Math.abs(x) / 78, 1 / 1.55) + 1) / 2 * n, 0, n - .001), b = clamp(n * Math.pow(Math.max(0, 24 - z) / 138, 1 / 1.35), 0, n - .001), i = Math.floor(a), j = Math.floor(b), k = j * (n + 1) + i; return lerp(lerp(y[k], y[k + 1], a - i), lerp(y[k + n + 1], y[k + n + 2], a - i), b - j); };
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
      const x = X(i), z = Z(j), h = y[j * (n + 1) + i], e = .25, a = ground(x + e, z) - ground(x - e, z), b = ground(x, z + e) - ground(x, z - e), l = Math.hypot(a, 2 * e, b); let s = 1; // long shadows of the early light
      for (let k = 1; k < 13; k++) { const d = k * k * .085 + .15, q = at(x + LD[0] * d, z + LD[2] * d) - (h + .05 + LD[1] * d); if (q > 0) s = Math.min(s, 1 - Math.min(1, q * 2.6)); }
      v.push(x, h, z, -a / l, 2 * e / l, -b / l, s, clamp(.5 + (h - GY) * .1, 0, 1));
    }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * (n + 1) + i; ix.push(k, k + 1, k + n + 1, k + 1, k + n + 2, k + n + 1); } return { v, ix };
  }

  // ---------- the balloon ----------
  const ER = [.15, .27, .45, .64, .81, .935, .995, 1.0, .945, .82, .61, .33, .004], EY = [-1.34, -1.2, -1.0, -.77, -.5, -.2, .1, .36, .6, .8, .955, 1.045, 1.07];
  function build(th) {
    const G = {}, c = th.c, r = rnd(31);
    const envelope = (K, nu, nw) => K.surf((u, w) => { const a = w * TAU, q = Math.abs(Math.sin(a * GORES / 2)), R = table(ER, u) * (1 + .05 * (Math.pow(q + 1e-4, .62) - .75) * Math.sin(PI * Math.min(1, u * .93 + .07))); return [R * Math.sin(a), table(EY, u), R * Math.cos(a)]; }, nu, nw, [1, 1, 1], 0);
    G.env = part(K => envelope(K, 36, GORES * 6));
    const box = (K, hx, hz, y0, y1, col, m, f = 1, nu = 6, nw = 48) => K.surf((u, w) => { const a = w * TAU, s = Math.sin(a), q = Math.cos(a), p = 2 / 5, k = lerp(.86, 1, u) * f; return [hx * k * Math.sign(s) * Math.pow(Math.abs(s), p), lerp(y0, y1, u), hz * k * Math.sign(q) * Math.pow(Math.abs(q), p)]; }, nu, nw, col, m);
    const BX = .27, BZ = .21, RIM = -1.93, FLOOR = -2.3;
    G.basket = part(K => {
      box(K, BX, BZ, FLOOR, RIM, c.wicker, 1); box(K, BX, BZ, RIM, FLOOR + .03, c.wicker, 1, .95); K.surf((u, w) => [(w - .5) * .46, FLOOR + .015, (u - .5) * .36], 1, 1, '#5A3A22', 2, 1);
      const ring = (y, f, rr, col, m) => { const P = []; K.surf((u, w) => { const a = u * TAU, s = Math.sin(a), q = Math.cos(a), p = 2 / 5, X = BX * f * Math.sign(s) * Math.pow(Math.abs(s), p), Z = BZ * f * Math.sign(q) * Math.pow(Math.abs(q), p), l = Math.hypot(X, Z), b = w * TAU; return [X * (1 + rr * Math.cos(b) / l), y + rr * Math.sin(b), Z * (1 + rr * Math.cos(b) / l)]; }, 56, 8, col, m, 1); return P; };
      ring(RIM, .99, .021, c.leather, 2); ring(FLOOR + .01, .87, .018, c.leather, 2); ring(-2.13, .935, .01, c.leather, 2);
      const CN = [[1, 1], [1, -1], [-1, 1], [-1, -1]], fx = .12, fz = .1, FY = -1.5;
      CN.forEach(([a, b]) => { K.tube([[a * BX * .9, RIM, b * BZ * .9], [a * fx, FY, b * fz]], .0085, c.leather, 2); [.35, .0].forEach(k => K.tube([[a * fx, FY, b * fz], [a * .15 * Math.cos(k + .6), -1.335, b * .15 * Math.sin(k + .6)]], .0035, '#4A3B30', 2, 4)); });
      [[[-fx, -fz], [fx, -fz]], [[fx, -fz], [fx, fz]], [[fx, fz], [-fx, fz]], [[-fx, fz], [-fx, -fz]]].forEach(([a, b]) => K.tube([[a[0], FY, a[1]], [b[0], FY, b[1]]], .008, c.metal, 3)); K.tube([[-fx, FY, 0], [fx, FY, 0]], .007, c.metal, 3);
      K.loft([0, 0, 0], [[.03, .03, FY - .035], [.036, .036, FY], [.05, .05, FY + .035], [.052, .052, FY + .05], [.045, .045, FY + .05]], c.metal, 3, 8, 18);
    });
    // blossoms around the rim, with leaves: rings of petals as in a garden rose
    const flower = (K, o, s, col, R) => [[7, 1, .22, .5], [6, .74, .62, .46], [4, .42, .95, .4]].forEach(([n, l, up, wd], k) => { for (let i = 0; i < n; i++) { const g = (i + k * .5) / n * TAU, cg = Math.cos(g), sg = Math.sin(g); K.surf((a, b) => { const q = (b - .5) * 2, w = q * wd * s * Math.sin(Math.min(1, a * .82 + .18) * PI * .9), d = s * l * Math.sin(a * 1.3) * (1 - up * .5) + .02 * s, h = s * (up * a * l + .2 * q * q * (1 - a * .4) - .12 * a * a * (1 - up)), p = app(R, [cg * d - sg * w, h, sg * d + cg * w]); return p.map((x, j) => x + o[j]); }, 5, 2, a => lin(col).map(x => x * (.6 + .4 * a) * (1 - k * .05)), 4); } });
    G.garland = part(K => {
      const n = 46; for (let i = 0; i < n; i++) { const a = (i + r() * .4) / n * TAU, s = Math.sin(a), q = Math.cos(a), p = 2 / 5, X = BX * Math.sign(s) * Math.pow(Math.abs(s), p), Z = BZ * Math.sign(q) * Math.pow(Math.abs(q), p), sw = Math.abs(Math.sin(a * 4)), y = RIM - .012 - .085 * sw, out = Math.atan2(X, Z), R = mul(ry(out), rx(1.1 + r() * .35)), k = 1.045;
        if (i % 4 !== 3) flower(K, [X * k, y, Z * k], .032 + .022 * r() * (1 - .4 * sw), c.fl[i % c.fl.length], R);
        for (let j = 0; j < 4; j++) { const g = r() * TAU, L = .04 + .035 * r(), Q = mul(R, ry(g)), o = [X * 1.02, y + (r() - .5) * .03, Z * 1.02], cc = lin(c.leaf).map(x => x * (.75 + .5 * r())); K.surf((u, w) => app(Q, [(w - .5) * .5 * L * Math.sin(u * PI), .012 + .3 * L * u * (1 - u), u * L + .012]).map((x, t) => x + o[t]), 4, 2, cc, 9); } }
    });
    // the two of them, small in the basket (see people.js); the basket hides what is under its rim
    G.pair = part(K => {
      const wo = [-.071, 0, .025], Q = window.WaadPeople.part(q => window.WaadPeople.duo(q, { o: [.085, -2.317, .025], s: .39, yaw: PI, mir: -1, low: -2.25, lod: .62, mat: () => 2 }, { skin: '#D8A482', suit: c.suit, dress: c.dress, hair: '#2A1C16', hair2: '#4A3022', sash: c.dress }, { flowers: true, flare: .2, train: .1, look: .10, lean: .45 })); for (const x of Q.v) K.v.push(x); for (const x of Q.ix) K.ix.push(x);
      for (let i = 0; i < 9; i++) { const a = i * 2.4, d = .013 * Math.sqrt(i); flower(K, [wo[0] + d * Math.cos(a), -1.862 + d * Math.sin(a) * .9, wo[2] + .108 - d * .25], .02, c.fl[i % c.fl.length], rx(1.1)); }
      K.surf((u, w) => { const q = (w - .5) * 2, f = .034 + u * .075; return [wo[0] + .006 + q * f * 1.05 - .02 * u, -1.640 - u * .3 + .012 * (1 - q * q), wo[2] - .022 - Math.sqrt(Math.max(0, 1 - q * q * .75)) * (.03 + .06 * u) - .05 * u]; }, 14, 14, c.veil || '#FFFFFF', 6);
    });
    // long ribbons tied to the basket
    G.ribbon = part(K => [[-1, 0, c.fl[0]], [1, 1.7, c.fl[1]], [-1, 3.1, c.fl[2 % c.fl.length]]].forEach(([s, ph, col], i) => K.surf((u, w) => [s * BX * .93 + s * u * .14 * (1 + i * .2), RIM - .05 - u * (1.02 - .2 * i), -BZ * .7 + (w - .5) * .05 * (1 - u * .3) + ph * 1e-4 - u * .35], 40, 2, col, 5)));
    G.flame = part(K => { K.surf((u, w) => { const a = w * TAU, R = .046 * Math.sin(PI * Math.pow(u, .55)) * (1 - .25 * u); return [R * Math.cos(a), -1.46 + u * .4, R * Math.sin(a)]; }, 12, 12, '#FFB04A', 7, 1); });
    // a smaller, simpler one for the sky around
    G.far = part(K => { envelope(K, 12, GORES * 3); box(K, .2, .17, -1.9, -1.64, c.wicker, 1, 1, 2, 16); [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b]) => K.tube([[a * .17, -1.64, b * .14], [a * .11, -1.33, b * .1]], .007, '#4A3B30', 2, 3)); });
    G.rock = part(K => { const b = (a, u) => .5 * (N2(Math.cos(a) * 1.6 + 5, Math.sin(a) * 1.6 + u * 4) - .5); K.surf((u, w) => { const a = w * TAU, R = table([.62, .5, .42, .35, .27, .17, .13], u) * (1 + b(a, u)); return [R * Math.cos(a) + .04 * Math.sin(u * 4), u * 1.5 - .2, R * Math.sin(a)]; }, 12, 18, c.rock, 8, 1); K.surf((u, w) => { const a = w * TAU, R = table([.12, .25, .27, .2, .1, .003], u) * (1 + .7 * b(a + 2, u)); return [R * Math.cos(a) - .03, 1.24 + u * .42, R * Math.sin(a)]; }, 8, 14, c.cap, 8, 1); });
    G.tree = part(K => { K.surf((u, w) => { const a = w * TAU, R = table([.05, .15, .17, .14, .08, .004], u) * (1 + .3 * (N2(Math.cos(a) * 2 + 3, Math.sin(a) * 2 + u * 7) - .5)); return [R * Math.cos(a), .06 + u * .95, R * Math.sin(a)]; }, 9, 10, u => lin(c.tree).map(x => x * (.6 + .6 * u)), 9, 1); });
    G.house = part(K => { const q = (p, n, col, m, uv) => { const b = K.v.length / 12; p.forEach((x, i) => K.v.push(...x, ...n, ...lin(col), m, ...uv[i])); K.ix.push(b, b + 1, b + 2, b, b + 2, b + 3); }, W = .3, D = .22, H = .34, U = [[0, 0], [1, 0], [1, 1], [0, 1]]; [[1, 0], [0, 1], [-1, 0], [0, -1]].forEach(([nx, nz]) => { const hw = nx ? D : W, d = nx ? W : D, at = (s, y) => nx ? [nx * d, y, -nx * s * hw] : [nz * s * hw, y, nz * d]; q([at(-1, -.2), at(1, -.2), at(1, H), at(-1, H)], [nx, 0, nz], c.wall, 10, U); });
      [1, -1].forEach(s => q([[-W - .05, H - .03, s * (D + .05)], [W + .05, H - .03, s * (D + .05)], [W + .05, H + .2, 0], [-W - .05, H + .2, 0]], [0, .8, s * .6], c.roof, 2, U)); [1, -1].forEach(s => { const b = K.v.length / 12; [[s * W, H, -D], [s * W, H, D], [s * W, H + .18, 0]].forEach(p => K.v.push(...p, s, 0, 0, ...lin(c.wall), 2, 0, 0)); K.ix.push(b, b + 1, b + 2); }); });
    G.bird = part(K => { [1, -1].forEach(s => K.surf((u, w) => [s * u * .5, 0, (w - .5) * .16 * (1 - u * .85) + u * u * .12], 5, 1, c.bird || '#4B5560', 11)); K.surf((u, w) => { const a = w * TAU, R = .035 * Math.sin(PI * u); return [R * Math.cos(a), R * Math.sin(a), (u - .4) * .34]; }, 5, 6, c.bird || '#4B5560', 11); });
    G.bit = part(K => K.surf((a, b) => { const q = (b - .5) * 2; return [a - .5, .2 * q * q * Math.sin(a * PI), q * .46 * Math.sin(Math.min(1, a * .88 + .12) * PI * .93)]; }, 5, 2, [1, 1, 1], 4));
    return G;
  }

  const COM = `#version 300 es
  precision highp float;
  uniform vec3 uCP, uHz, uMd, uTp, uHl, uSunC, uKey, uAmb, uBal; uniform mat3 uCR; uniform vec2 uF, uSh; uniform float uT, uStar, uNight, uMist; uniform vec3 uSun;
  ` + CN.PICK + CN.LIGHT + `
  const vec3 LD = vec3(${LD.map(x => x.toFixed(4)).join(', ')});
  vec4 proj(vec3 W){ vec3 q = (W - uCP) * uCR; return vec4(q.x * uF.x - uSh.x * q.z, q.y * uF.y - uSh.y * q.z, -1.0005 * q.z - .20005, -q.z); }
  vec3 outc(vec3 c){ vec3 h = .7 + .3 * (1. - exp(-(c - .7) / .3)); c = mix(c, h, step(.7, c)); return pow(max(c, 0.), vec3(1. / 2.2)); }
  float hash(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  // the air between: haze with distance, and morning mist that lies low in the valley
  vec3 air(vec3 c, vec3 W){ vec3 v = W - uCP; float d = length(v), s = max(dot(v / d, uSun), 0.); float lo = exp(-max(W.y + 8.6, 0.) * .62) * uMist * (1. - exp(-max(d - 3., 0.) * .035)); float k = 1. - (1. - lo * .85) * exp(-max(d - 9., 0.) * .0098); return mix(c, uHz * .97 + uSunC * .2 * pow(s, 6.), clamp(k, 0., 1.)); }
  `;
  const LSH = CN.SHADE + `
  #ifdef CINE
  float lsh(vec3 W, vec3 n, float b, float r){ vec4 q = uLM * vec4(W + n * b, 1.); vec2 c = q.xy / q.w * .5 + .5, e = abs(c - .5); float m = max(e.x, e.y), z = q.z / q.w * .5 + .5, a = ign(gl_FragCoord.xy) * 6.2832, s = 0.; if (m > .497) return 1.; for (int i = 0; i < 9; i++) s += textureLod(uSM, vec3(c + disk(i, 9., a) * r, z), 0.); return mix(s / 9., 1., smoothstep(.44, .497, m)); }
  #endif
  `;
  const MESHV = `layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec3 c; layout(location=3) in float m; layout(location=4) in vec2 uv; layout(location=5) in vec4 iA; layout(location=6) in vec4 iB; layout(location=7) in vec4 iC;
  uniform mat3 uR; uniform vec3 uO; uniform float uInf; out vec3 W, N, C, L; out vec2 U; out float Fl; flat out float Mt; flat out vec4 Ic;
  void main(){ vec3 q = p, k = n; float e = iC.a > .5 ? 1. : uInf;
    if (m < .5 && e < .999) { float a = atan(p.x, p.z), h = (p.y + 1.34) / 2.41, s = 1. - e; q.xz *= mix(1., mix(.75, .42 + .2 * h, smoothstep(0., .5, h)), s) * (1. + s * .17 * sin(a * 11. + h * 7. + uT * 1.2) * smoothstep(0., .2, h)); q.y = -1.34 + (p.y + 1.34) * (1. - .36 * s); q.x += s * .3 * h * h * sin(uT * .9); k.y += s * .4 * sin(a * 11. + h * 7.); }
    if (m > 4.5 && m < 5.5) { float u = uv.x, t = uT * 1.5 + p.x * 3. + p.z * 4000. * 0.; q += u * vec3(.16 * sin(t - u * 5.), .07 * sin(t * 1.3 - u * 7. + 1.), .2 * cos(t * .8 - u * 4.5 + p.x * 5.)); }
    if (m > 5.5 && m < 6.5) q += uv.x * uv.x * vec3(.03 * sin(uT * 1.9 - uv.x * 4.), .0, .03 * cos(uT * 1.4 - uv.x * 5.));
    if (m > 10.5) q.y += abs(p.x) * .8 * sin(uT * 7. + iB.w * 6.);
    float a = iB.x, s1 = sin(a), c1 = cos(a), s2 = sin(iB.y), c2 = cos(iB.y), s3 = sin(iB.z), c3 = cos(iB.z);
    mat3 T = mat3(c1, 0., -s1, 0., 1., 0., s1, 0., c1) * mat3(1., 0., 0., 0., c2, s2, 0., -s2, c2) * mat3(c3, s3, 0., -s3, c3, 0., 0., 0., 1.);
    W = uR * (T * q * iA.w) + iA.xyz + uO; N = uR * (T * k); C = mix(c, c * iC.rgb, step(.5, iC.a) * step(.5, m)); L = p; Mt = m; U = uv; Ic = iC; Fl = iB.w; gl_Position = proj(W); }`;
  const SKY = `vec3 sky(vec3 d){ float y = d.y, a = atan(d.x, -d.z); vec3 c = mix(uHz, uMd, smoothstep(-.01, .26, y)); c = mix(c, uTp, smoothstep(.16, .72, y)); float s = acos(clamp(dot(d, uSun), -1., 1.)); c += uSunC * (.3 * exp(-s * 4.) + .3 * exp(-s * 14.));
      vec2 q = vec2(a * 2.6 + uT * .004, y * 11.); float k = noise(q) * .5 + noise(q * vec2(2.1, 2.4) + 7.) * .3 + noise(q * vec2(5.2, 4.6) + 3.) * .2; float cl = smoothstep(.52, .8, k) * smoothstep(.03, .14, y) * smoothstep(.8, .4, y); c = mix(c, mix(uHz, vec3(1.), .35) * (1. - .62 * uNight) + uSunC * .12, cl * .5); return c; }`;
  const FULL = `#version 300 es
    out vec2 v; void main(){ v = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.); gl_Position = vec4(v, .999999, 1.); }`;
  const SRC = {
    bg: [FULL, COM + SKY + `in vec2 v; out vec4 o; uniform float uMoon;
    void main(){ vec3 d = normalize(uCR * vec3((v - uSh) / uF, -1.)); float y = d.y, a = atan(d.x, -d.z), s = acos(clamp(dot(d, uSun), -1., 1.)); vec3 c = sky(d);
      vec2 sq = vec2(a, y) * 90., si = floor(sq), sf = fract(sq) - .5 - (vec2(hash(si + 7.), hash(si + 3.)) - .5) * .6; float sh = hash(si), st = step(.975, sh) * smoothstep(.1 + .14 * fract(sh * 913.), .02, length(sf)) * smoothstep(.04, .25, y); c += uStar * st * (.35 + .65 * pow(.5 + .5 * sin(uT * 1.3 + sh * 900.), 2.)) * vec3(.95, .95, 1.);
      float R = uMoon > .5 ? .05 : .036, e = fwidth(s) * 1.2; vec3 dc = uSunC * Q(1.7, 2.6); if (uMoon > .5) { vec2 m = (vec2(a, y) - vec2(atan(uSun.x, -uSun.z), uSun.y)) / R; dc = uSunC * (1.05 - .25 * smoothstep(.4, .72, noise(m * 1.6 + 4.) * .6 + noise(m * 3.6 + 9.) * .4)); } c = mix(c, dc, smoothstep(R + e, R - e, s));
      for (int i = 0; i < 2; i++) { float f = float(i), h = (.052 - f * .02) * (noise(vec2(a * (3. + f * 2.), 3. + f * 5.)) * .65 + noise(vec2(a * (9. + f * 5.), 7. + f)) * .35) * 1.4; c = mix(c, mix(uHz + uSunC * .12 * exp(-abs(a - uSun.x) * 3.), uHl, .22 + f * .16), smoothstep(h + .002, h - .001, y)); }
      c = mix(c, uHz * .98, smoothstep(.012, -.006, y)); c += (hash(v * 517. + .5) - .5) * .006; o = Q(vec4(outc(c), 1.), vec4(clamp(c, 0., 12.), mix(90., length(uCP - uBal), smoothstep(.06, .1, y)))); }`], // the stars stay sharp
    land: [COM + `layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec2 a; out vec3 W, N; out vec2 A; void main(){ W = p; N = n; A = a; gl_Position = proj(p); }`, COM + LSH + `in vec3 W, N; in vec2 A; out vec4 o; uniform vec3 uG[4]; uniform vec3 uFl[4]; uniform sampler2D uFld; uniform float uNm, uPad;
    void main(){ vec3 n = normalize(N), V = normalize(uCP - W); float d = length(uCP - W), dt = smoothstep(46., 10., d); vec2 p = W.xz; float g1 = noise(p * 1.7), g2 = noise(p * 6.3 + 4.);
      float st = W.y * 3.1 + noise(p * .35) * 1.6, b = noise(vec2(st * 1.4, 3.)) * .6 + noise(vec2(st * 4.1, 9.)) * .4; vec3 rock = mix(uG[0], uG[1], smoothstep(.32, .7, b)); rock *= .9 + .2 * g2 * dt + .1 * g1;
      float fl = smoothstep(.80, .95, n.y + (g1 - .5) * .12); vec3 grass = mix(uG[2], uG[3], smoothstep(.3, .75, noise(p * .55 + 2.) * .6 + g1 * .4)) * (.86 + .28 * mix(.5, g2, dt)); vec3 c = mix(rock, grass, fl * smoothstep(5.8, 1., W.y + 9.));
      // strips of farmland on the valley floor
      vec2 q = mat2(.9, .43, -.43, .9) * p; vec2 cell = floor(q / vec2(3.1, 2.3)); float h = hash(cell + 3.), row = sin((h > .5 ? q.x : q.y) * 15.); float farm = step(.45, hash(cell + 11.)) * smoothstep(.97, .995, n.y) * smoothstep(.9, .1, W.y + 9.); c = mix(c, mix(grass * mix(vec3(1.15, 1.05, .8), vec3(.8, .95, .8), h), rock, .3 * h) * (.93 + .1 * row * dt), farm * .75);
      // the field of names: rows of colour, the letters left in white blossom
      vec2 f = (p - vec2(0., ${FZ})) / ${FR.toFixed(1)}; float in1 = smoothstep(1.02, .985, max(abs(f.x), abs(f.y))); if (in1 > 0.) { float rw = f.y * 34., t = fract(rw), id = floor(rw), fd = smoothstep(1.2, .3, fwidth(rw)); float bl = mix(.8, smoothstep(.08, .3, t) * smoothstep(.95, .7, t), fd); vec2 gp = vec2(f.x * 110., rw * 3.); float dots = mix(.8, .55 + .6 * noise(gp) , smoothstep(1.4, .4, fwidth(gp.x))); vec3 k = mix(uFl[0], uFl[1], .5 + .5 * sin(id * .9)); k = mix(uG[2] * .62, k * dots * 1.1, bl);
        float tx = texture(uFld, f * vec2(.5, -.5) + .5).a * uNm; vec3 w = uFl[2] * (.72 + .45 * noise(gp * 1.3 + 8.)); k = mix(k, w, tx); c = mix(c, k, in1); }
      float path = smoothstep(.07, .0, abs(max(abs(f.x), abs(f.y)) - 1.05)); c = mix(c, uG[0] * 1.05, path * .8 * step(in1, .9));
      float nl = max(dot(n, LD), 0.), s = A.x;
  #ifdef CINE
      // rocks, trees and houses from the map; the balloon is round enough to be worked out
      if (nl > 0. && s > .02) s *= lsh(W, n, .06, .0021); { vec3 k = uBal + vec3(0., .1, 0.) - W; float t = dot(k, LD), w = .06 + .012 * t; if (t > 0.) s *= mix(1., smoothstep(1. - w, 1. + w, length(k - LD * t)), .85); k = uBal + vec3(0., -2.1, 0.) - W; t = dot(k, LD); if (t > 0.) s *= mix(1., smoothstep(.12, .34, length(k - LD * t)), .8); }
  #endif
      vec3 am = uAmb * Q(1., .9) * (.62 + .38 * n.y) * mix(.75, 1., A.y); vec3 l = c * (am + uKey * nl * Q(1.25, 1.45) * s);
      float u = length(p - uBal.xz); l *= 1. - Q(.5, .3) * uPad * smoothstep(.7, .1, u); l += c * vec3(1., .55, .2) * uPad * .6 * exp(-u * .9) * uNight;
      float wt = smoothstep(-9.22, -9.3, W.y); if (wt > 0.) { vec3 r = reflect(-V, normalize(vec3((g1 - .5) * .05, 1., (g2 - .5) * .05))); vec3 sk = mix(uHz, uMd, smoothstep(0., .5, r.y)) * .92; l = mix(l, sk, wt * .9); l += uSunC * Q(0., 1.) * wt * (pow(max(dot(r, uSun), 0.), 300.) * 4. + pow(max(dot(r, uSun), 0.), 24.) * .35); }
      l = air(l, W); o = Q(vec4(outc(l), 1.), vec4(clamp(l, 0., 12.), d)); }`],
    mesh: [COM + MESHV, COM + LSH + `in vec3 W, N, C, L; in vec2 U; in float Fl; flat in float Mt; flat in vec4 Ic; out vec4 o; uniform vec3 uE[5]; uniform sampler2D uBand; uniform float uBurn, uSk;
    void main(){ vec3 V = normalize(uCP - W), n = normalize(N), c; if (Mt > 4.5 && Mt < 6.5) n = normalize(cross(dFdx(W), dFdy(W))); if (dot(n, V) < 0.) n = -n; float nv = clamp(dot(n, V), 0., 1.), nl = dot(n, LD), bk = pow(max(dot(-V, uSun), 0.), 3.), rim = pow(1. - nv, 3.); vec3 am = mix(uHz * .42 + uAmb * .25, uAmb, smoothstep(-.8, .7, n.y));
  #ifdef CINE
      bool vl = uSk > 1.5; if (vl || uSk > .5 && Mt > .5 && Mt < 6.5) SH = lsh(W, n, vl ? .06 : .014, vl ? .0021 : .0065);
      float ro = Mt < .5 ? .42 : Mt < 1.5 ? .5 : Mt < 2.5 ? .6 : Mt < 3.5 ? .2 : Mt < 4.5 ? .65 : Mt < 5.5 ? .34 : .75; vec3 kk = uKey * (Mt < .5 ? .98 : 1.18) * SH, ky = min(uKey * (Mt < .5 ? .7 : 2.2) * SH * ggx(n, V, LD, ro, Mt > 2.5 && Mt < 3.5 ? C : vec3(.035)), vec3(2.)); am *= .92;
  #else
      vec3 kk = uKey, ky = vec3(0.);
  #endif
      if (Mt < .5) { bool own = Ic.a < .5; vec3 A = own ? uE[0] : Ic.rgb, B = own ? uE[1] : uE[2]; float y = L.y, g = U.y * ${GORES}., id = floor(g), f = fract(g), tri = abs(f - .5) * 2., odd = mod(id, 2.); float e = fwidth(y) + .003;
        vec3 k = uE[2]; float up = .455 + .1 * (1. - tri), lo = -.315 - .1 * (1. - tri); vec3 crown = odd > .5 ? A : B, low = odd > .5 ? A : mix(uE[2], B, step(.5, Ic.a) * .0);
        if (!own) { float z = step(.5, fract(Fl)); crown = odd > .5 ? A : uE[2]; low = z > .5 ? A : crown; k = z > .5 ? uE[2] : crown; }
        k = mix(k, crown, smoothstep(up - e, up + e, y)); k = mix(k, low, smoothstep(lo + e, lo - e, y)); if (own) { float z1 = min(abs(y - up - .035), abs(y - lo + .035)); k = mix(k, uE[3], smoothstep(.009 + e, .009, z1)); float r2 = -.93 - .07 * (1. - tri); k = mix(k, B, smoothstep(r2 + e, r2 - e, y)); }
        if (own) { float a = U.y > .5 ? U.y - 1. : U.y; vec2 q = vec2(a * 6.2832 / 1.96 + .5, (y + .33) / .80); if (q.x > 0. && q.x < 1. && q.y > 0. && q.y < 1.) { vec4 t = texture(uBand, q); k = mix(k, t.r > .5 ? uE[3] : uE[4], t.a); } }
        float seam = smoothstep(.0, .05 + fwidth(g), .5 - abs(f - .5)); k *= mix(.8, 1., seam); float pn = abs(fract(y * 6.) - .5); k *= 1. - .05 * smoothstep(.03 + e * 6., .0, pn);
        float wr = clamp((nl + .35) / 1.35, 0., 1.); c = k * (am * .92 + kk * wr * 1.02) + k * uSunC * bk * .5 + uSunC * rim * .1 * (1. - .6 * uNight); c += ky + k * k * uSunC * Q(0., .2) * max(-nl, 0.) * (1. - uNight); // and the light that comes through the cloth
        float fire = own ? uBurn : uNight * (.35 + .65 * smoothstep(.2, .9, .5 + .5 * sin(uT * .7 + Fl * 40.))); float gl = exp(-(y + 1.34) * .78); c += k * vec3(1.15, .68, .32) * fire * (own ? .28 + 1.25 * gl : .5 + 1.7 * gl) * Q(1., .72) * (.75 + .25 * nv); }
      else if (Mt < 1.5) { vec2 q = vec2(U.y * 96., L.y * 62.); float w = mod(floor(q.y), 2.), x = fract(q.x * .5 + w * .5), bx = sin(x * 3.1416), by = sin(fract(q.y) * 3.1416), fd = smoothstep(1.3, .4, fwidth(q.x) + fwidth(q.y)); float k = mix(.72, .34 + .76 * bx * pow(by, .5), fd); k *= .9 + .2 * noise(q); c = C * k * (am + kk * clamp((nl + .25) / 1.25, 0., 1.)); c += C * vec3(1., .6, .3) * uBurn * .25 * smoothstep(-2.3, -1.9, L.y) + ky; }
      else if (Mt < 2.5) { c = C * (am + kk * clamp((nl + .3) / 1.3, 0., 1.)) + (C * .5 + .1) * uSunC * rim * .3; c += C * vec3(1., .6, .3) * uBurn * .35 * max(n.y, 0.) + ky; }
      else if (Mt < 3.5) { vec3 R = reflect(-V, n); c = C * (mix(uHz * .5, uTp + .25, smoothstep(-.2, .7, R.y)) * .7 + kk * pow(max(dot(R, LD), 0.), 24.) * 3. + am * .2) + ky; }
      else if (Mt < 6.5) { float t = .3 + .7 * max(0., dot(-n, LD)); c = C * (am * .95 + kk * (.22 + .72 * max(nl, 0.)) + uSunC * bk * .35 + kk * t * .14); if (Mt > 5.5) { c = c * .86 + .05; } c += C * vec3(1., .6, .3) * uBurn * .2 + ky; }
      else if (Mt < 7.5) { float h = U.x; c = mix(vec3(.5, .75, 1.6), vec3(2.2, 1.35, .45), smoothstep(.02, .3, h)) * (1.1 - .4 * h) * Q(1., 1.7); if (uBurn < .12) discard; }
      else if (Mt < 8.5) { float s = W.y * 5.2, b = noise(vec2(s * 1.3, 2.)) * .6 + noise(vec2(s * 3.7, 5.)) * .4; c = C * (.78 + .36 * b) * (am + kk * max(nl, 0.) * 1.15); }
      else if (Mt < 9.5) c = C * (am + kk * clamp((nl + .2) / 1.2, 0., 1.) + uSunC * bk * .2);
      else if (Mt < 10.5) { vec2 q = fract(U * vec2(3., 1.)) - vec2(.5, .62); float w = step(max(abs(q.x) * 1.7, abs(q.y) * 1.9), .27); c = C * (am + kk * max(nl, 0.)); c = mix(c, mix(C * .22, vec3(2., 1.25, .5) * Q(1., 1.5), smoothstep(.2, .8, uNight)), w); }
      else c = C * (am + kk * .4);
      c = air(c, W); o = Q(vec4(outc(c), 1.), vec4(clamp(c, 0., 12.), length(W - uCP))); }`],
    cloud: [COM + `layout(location=0) in vec4 iP; layout(location=1) in vec4 iC; out vec2 v, uv; out vec3 W; out float A; void main(){ v = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; float f = iC.y > .5 ? -1. : 1.; uv = (vec2(v.x * f, v.y) * .496 + .5) * .5 + vec2(mod(iC.x, 2.), floor(iC.x * .5)) * .5; W = iP.xyz + uCR * vec3(v.x, v.y * iC.w, 0.) * iP.w; float d = length(uCP - iP.xyz); A = iC.z * smoothstep(1.6, 6., d); gl_Position = proj(W); }`, COM + `in vec2 v, uv; in vec3 W; in float A; out vec4 o; uniform sampler2D uCl; void main(){ vec4 t = texture(uCl, uv); float a = t.a * A; if (a < .004) discard; vec3 V = normalize(uCP - W); float li = t.r; vec3 c = mix(uMd * .55 + uHz * .42, uHz * .55 + uKey * .75 + .12 * (1. - uNight), li); c += uSunC * Q(.3, .5) * pow(max(dot(-V, uSun), 0.), 4.) * (1. - t.a * .6); c = mix(c, uHz, clamp(1. - exp(-max(length(uCP - W) - 12., 0.) * .014), 0., 1.)); o = vec4(Q(outc(c), c) * a, a); }`],
    glow: [COM + `layout(location=0) in vec4 iP; layout(location=1) in vec4 iC; out vec2 v; out vec3 c; void main(){ v = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; vec4 q = proj(iP.xyz); q.xy += v * iP.w * uF; c = iC.rgb * iC.a; gl_Position = q; }`, `#version 300 es
    precision highp float; in vec2 v; in vec3 c; out vec4 o; void main(){ float r = length(v), a = pow(max(0., 1. - r), 2.4); if (a < .004) discard; o = vec4(c * a, 0.); }`]
  };

  // what throws shadows: the same shapes, seen from the light
  SRC.sh = [(COM + MESHV).replace('uniform mat3 uR;', 'uniform mat4 uLM; uniform mat3 uR;').replace('gl_Position = proj(W); }', 'gl_Position = uLM * vec4(W, 1.); }'), CN.CAST[1]];
  const toSun = (o, d) => o.map((x, i) => x + LD[i] * d), VALLEY = { at: toSun([0, GY + 1, -15], 90), to: [0, GY + 1, -15], tan: .3, near: 45, far: 140, size: 1 };

  function theme(tpl) {
    const L = tpl.lux.sky, hour = q => ({ hz: lin(q.sky[0]), md: lin(q.sky[1]), tp: lin(q.sky[2]), hl: lin(q.hill), sun: lin(q.sun).map(x => x * (q.sunk || 1)), key: q.key, amb: q.amb, star: q.star || 0, night: q.night || 0 });
    const c = Object.assign({ wicker: '#C08A50', leather: '#6E4026', metal: '#D8DCE2', fl: ['#E2604A', '#FFD9C4', '#F3A43C', '#FFF4E8'], leaf: '#5F8A54', tree: '#5E8560', suit: '#25304A', dress: '#FFFDF8', rock: '#E8B58E', cap: '#96604A', wall: '#F6E6D0', roof: '#C0603F' }, L.c);
    return { c, a: hour(L.a), b: hour(L.b), env: L.env.map(lin), land: (L.land || ['#E9B48A', '#C27B5E', '#7FA05A', '#B5BE6C']).map(lin), field: (L.field || ['#A9418A', '#D982BC', '#FFFBF0']).map(lin), others: (L.others || ['#E2604A', '#F3A43C', '#3F86B4', '#7A5AA8', '#4FA08A', '#D84A78']).map(lin), pet: (L.pet || ['#F6A08E', '#FFE0CC', '#F8C36A']).map(lin), moon: !!L.moon };
  }
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const fit = (g, t, font, z, max) => { g.font = `${z}px "${font}", serif`; const w = g.measureText(t).width; if (w > max) { z *= max / w; g.font = `${z}px "${font}", serif`; } return z; };
  // the cloth around the middle: the names, a heart above and the date below. Red channel = gilt
  function band(names, date, font, latin) {
    const c = canvas(1024, 420), g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#000'; g.direction = latin ? 'ltr' : 'rtl'; fit(g, names, font, 190, 900); g.fillText(names, 512, 205);
    g.fillStyle = g.strokeStyle = '#f00'; const heart = (x, y, s) => { g.beginPath(); g.moveTo(x, y + s * .9); g.bezierCurveTo(x - s * 1.5, y - s * .1, x - s * .8, y - s, x, y - s * .25); g.bezierCurveTo(x + s * .8, y - s, x + s * 1.5, y - s * .1, x, y + s * .9); g.fill(); }; heart(512, 62, 22); g.lineWidth = 5; [-1, 1].forEach(k => { g.beginPath(); g.moveTo(512 + k * 48, 64); g.bezierCurveTo(512 + k * 110, 44, 512 + k * 150, 88, 512 + k * 215, 62); g.stroke(); g.beginPath(); g.arc(512 + k * 228, 62, 6, 0, 7); g.fill(); });
    if (date) { g.direction = 'ltr'; g.fillStyle = '#000'; g.font = '600 62px "Cormorant Garamond", serif'; g.fillText(date, 512, 345); } return c;
  }
  function field(names, font, latin) {
    const c = canvas(1024, 1024), g = c.getContext('2d'), L = names.split(' & '), R = L.length > 1 ? [L[0], '&', L[1]] : [names]; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = g.strokeStyle = '#fff'; g.direction = latin ? 'ltr' : 'rtl'; g.lineJoin = 'round'; let y = R.length > 1 ? 225 : 480;
    R.forEach(t => { fit(g, t, font, t === '&' ? 150 : 350, 840); g.lineWidth = 9; g.strokeText(t, 512, y); g.fillText(t, 512, y); y += 285; }); return c;
  }
  // four clouds on one sheet, each a heap of soft balls lit from the upper left; red = light
  function clouds() {
    const c = canvas(512, 512), g = c.getContext('2d'), r = rnd(5); for (let k = 0; k < 4; k++) { const ox = (k % 2) * 256, oy = (k >> 1) * 256, B = []; for (let i = 0; i < 34; i++) { const a = r() * 2 - 1, x = a * 82, R = (19 + 27 * r()) * (1 - .5 * Math.abs(a)); B.push([x, 34 - R * .5 - (1 - a * a) * 62 * r(), R]); } B.sort((a, b) => a[1] - b[1]); g.save(); g.beginPath(); g.rect(ox, oy, 256, 256); g.clip();
      B.forEach(([x, y, R]) => { const X = ox + 128 + x, Y = oy + 138 + y, l = Math.round(clamp(150 + 90 * -y / 60 + 20 * r(), 60, 255)), q = g.createRadialGradient(X - R * .25, Y - R * .35, R * .1, X, Y, R * 1.25); q.addColorStop(0, `rgba(${l},0,0,.62)`); q.addColorStop(.5, `rgba(${Math.round(l * .86)},0,0,.36)`); q.addColorStop(1, `rgba(${Math.round(l * .6)},0,0,0)`); g.fillStyle = q; g.fillRect(X - R * 1.3, Y - R * 1.3, R * 2.6, R * 2.6); }); g.restore(); } return c;
  }

  // create(host, {theme, band(), field(), tick}) draws the flight.
  // o.tick(S, now, {asp}) sets S.cam { x, y, z, yaw, pitch, dist, hv, sx, sy }, S.alt (height of the balloon), S.face (which way its
  // names look), S.inf (how full it is), S.day (0..1 between the two hours), S.part (how far the clouds have opened over the field),
  // S.nm (the names in flower). S.joy(k): the burner roars and petals are thrown from the basket.
  function create(host, o) {
    const th = o.theme, S = { cam: { x: 0, y: -.6, z: 0, yaw: 0, pitch: .05, dist: 11, hv: .3, sx: 0, sy: -.38 }, alt: 0, face: 0, inf: 1, day: 0, part: 0, nm: 0, E: 0, bu: 9, joy(k) { S.E = Math.min(1.3, k || 1); if (S.bu > 1.6 || k > 1) { S.bu = 0; S.by = S.alt; } } };
    let gl, PR, G, TX = {}, last = 0, burn = 0, RG = null, nf = 0; const small = matchMedia('(pointer:coarse)').matches || innerWidth < 600, BUF = {}, r = rnd(17), NB = 60, NC = small ? 44 : 58;
    const CL = Array.from({ length: NC }, (_, i) => { const far = i % 3 === 0, z = far ? -22 - r() * 34 : 6 - r() * 26, x = (r() * 2 - 1) * (far ? 40 : 13); return { x, z, y: -5.4 + r() * 1.7 + (far ? -.4 : 0), s: (far ? 5.5 : 2.6) * (.75 + .6 * r()), k: i % 4, f: r() > .5 ? 1 : 0, a: .55 + .4 * r(), v: .04 + .05 * r() }; });
    const FARS = [[-3.6, 1.1, -9], [4.7, -2.5, -7.8], [6.6, 3.1, -15], [-5.8, -2.4, -14], [2.9, 3.0, -24], [-2.2, -4.0, -18], [8.5, -.6, -20], [-10, 2.2, -22], [-7.5, 4.8, -34], [12, 3.2, -32], [.6, -2.6, -34], [-15, -1.2, -30], [6, -4.4, -11], [-4.4, -4.6, -5], [17, 1, -38]], BT = Array.from({ length: NB }, () => [r(), r(), r(), r(), r()]);
    function init(g, programs) {
      gl = g; PR = programs; RG = o.plain ? null : CN.rig(gl, SRC); G = build(th); Object.keys(G).forEach(k => { G[k] = SC.upload(gl, G[k], [3, 3, 3, 1, 2]); }); G.land = SC.upload(gl, land(), [3, 3, 2]);
      const par = (k, v) => gl.texParameteri(gl.TEXTURE_2D, k, v), pic = src => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); par(gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); par(gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); par(gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8); return t; };
      TX.band = pic(o.band ? o.band() : canvas(2, 2)); TX.field = pic(o.field ? o.field() : canvas(2, 2)); TX.cl = pic(clouds());
      const inst = (k, n, data) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data || n * 48, data ? gl.STATIC_DRAW : gl.DYNAMIC_DRAW); gl.bindVertexArray(G[k].va); [5, 6, 7].forEach((l, i) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 48, i * 16); gl.vertexAttribDivisor(l, 1); }); gl.bindVertexArray(null); BUF[k] = { b, n, a: data || new Float32Array(n * 12) }; };
      const q = rnd(23), R = [], T = [], H = []; let guard = 0;
      while (R.length < 62 && guard++ < 4000) { const z = 10 - q() * 62, x = (q() * 2 - 1) * 24, y = ground(x, z), e = Math.abs(ground(x + .8, z) - ground(x - .8, z)) + Math.abs(ground(x, z + .8) - ground(x, z - .8)); if (y < GY + .5 || y > GY + 5 || e > 2.6 || Math.hypot(x, z - FZ) < 8.5) continue; const n = 1 + Math.floor(q() * 4); for (let i = 0; i < n; i++) { const X = x + (q() - .5) * 2.2, Z = z + (q() - .5) * 2.2, s = .9 + q() * 1.15; R.push([X, ground(X, Z) - .15, Z, s, q() * 6, 0, 0, 0, 1, .92 + .1 * q(), .88 + .14 * q(), 1]); } }
      guard = 0; while (T.length < 170 && guard++ < 6000) { const z = 11 - q() * 58, x = (q() * 2 - 1) * 19, y = ground(x, z), w = Math.abs(x - river(z)); if (y > GY + 1.5 || w < 1.3 || Math.hypot(x, z - FZ) < 5.6 || (w > 3 && q() < .6)) continue; T.push([x, y - .04, z, .75 + q() * .8, q() * 6, 0, 0, 0, .85 + .3 * q(), .85 + .3 * q(), .8 + .3 * q(), 1]); }
      [[-6.6, -9], [-5.2, -10.2], [-7.6, -11], [-4.4, -8.4], [-6.1, -12], [-8.6, -9.6], [-3.6, -11.4], [-7.2, -7.5], [3.4, -17], [2.2, -18.4], [4.5, -18.6], [.8, -17.3], [-9.5, 2.4], [-10.6, 3.6], [-9, 4.6]].forEach(([x, z], i) => H.push([x, ground(x, z), z, .95 + (i % 3) * .16, i * 1.9, 0, 0, 0, 1, 1, 1, 1]));
      const flat = L => new Float32Array([].concat(...L)); inst('rock', R.length, flat(R)); inst('tree', T.length, flat(T)); inst('house', H.length, flat(H)); inst('far', FARS.length); inst('bird', 9); inst('bit', NB);
      const sprites = (k, n) => { const va = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, n * 32, gl.DYNAMIC_DRAW); [0, 1].forEach(l => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 32, l * 16); gl.vertexAttribDivisor(l, 1); }); gl.bindVertexArray(null); BUF[k] = { va, b, n, a: new Float32Array(n * 8) }; }; sprites('cloud', NC); sprites('glow', 80);
    }
    const ID = rz(0), mix3 = (a, b, t) => a.map((x, i) => lerp(x, b[i], t));
    function draw(now, v) {
      if (!(RG && RG.state < 2 && RG.ready())) return paint(now, v, false);
      if (RG.fresh) { paint(now, v, false); RG.keep(v.W, v.H); }
      paint(now, v, true);
    }
    function paint(now, v, film) {
      const { px, py, rm } = v; let { W, H } = v;
      const t = rm ? 5 : now / 1000, dt = Math.min(.05, last ? now / 1000 - last : .016), asp = W / H; last = now / 1000; if (o.tick) o.tick(S, now, { asp });
      const c = S.cam, CR = mul(ry(c.yaw + px * .08), rx(-(c.pitch + py * .03))), off = app(CR, [0, 0, c.dist]), CP = [c.x + off[0], Math.max(GY + .5, c.y + off[1]), c.z + off[2]], fy = 1 / c.hv, d = S.day, A = th.a, B = th.b; S.E = Math.max(0, S.E - dt * .42); S.bu += dt;
      const Q = {}; ['hz', 'md', 'tp', 'hl', 'sun', 'key', 'amb'].forEach(k => { Q[k] = mix3(A[k], B[k], d); }); const star = lerp(A.star, B.star, d), night = lerp(A.night, B.night, d), sd = [-.16, lerp(.085, .06, d), -1], sl = Math.hypot(...sd), SUN = sd.map(x => x / sl);
      // the burner: now and then a breath of fire by itself, and a long one when touched
      const beat = rm ? .3 : Math.max(0, Math.sin(t * .62)) ** 6 * .6, want = Math.max(beat * (.45 + .55 * night), S.E * 1.1, S.fire || 0, night * .5); burn += (want - burn) * (rm ? 1 : Math.min(1, dt * 7)); const fire = burn * (rm ? 1 : .93 + .07 * Math.sin(t * 31) * Math.sin(t * 17));
      const bob = rm ? 0 : .05 * Math.sin(t * .8), sw = rm ? 0 : .022 * Math.sin(t * .62), BP = [rm ? 0 : .04 * Math.sin(t * .43), S.alt + bob, 0], BR = mul(rz(sw), ry((S.face || 0) + (rm ? 0 : .1 * Math.sin(t * .24)))), swing = mul(rz(sw * -1.2), ry((S.face || 0) + (rm ? 0 : .1 * Math.sin(t * .24))));

      const put = (a, i, v) => a.set(v, i * 12); let ng = 0; const GL = BUF.glow.a, glow = (x, y, z, s, col, k) => { if (film) k *= .72; if (ng < BUF.glow.n && k > .004) GL.set([x, y, z, s, col[0], col[1], col[2], k], ng++ * 8); };
      FARS.forEach((q, i) => { const x = q[0] + (rm ? 0 : .5 * Math.sin(t * .07 + i * 1.7)), y = q[1] + (rm ? 0 : .22 * Math.sin(t * .21 + i * 2.3)), k = th.others[i % th.others.length]; put(BUF.far.a, i, [x, y, q[2], .92, i * 1.3 + t * .03, 0, .03 * Math.sin(t * .5 + i), (i * .37) % 1, ...k, 1]); const f = night * (.35 + .65 * Math.max(0, Math.sin(t * .7 + (i * .37 % 1) * 40))); glow(x, y - .7, q[2] + .2, 2.1, [1, .58, .24], f * .42); });
      for (let i = 0; i < 9; i++) { const a = t * .085 + (i % 2 ? 1 : 0) * 0, m = i - 4, X = -9 + ((t * .55 + 6) % 22), n = Math.abs(m); put(BUF.bird.a, i, [X - n * .42, 1.9 + Math.sin(t * .4) * .3 + n * .06, -8 - m * .4 + a * 0, .42, PI / 2 + PI, 0, 0, i * .31, 1, 1, 1, 1]); }
      BT.forEach((q, i) => { const u = S.bu - q[4] * .4, live = u > 0 && u < 5 && !rm, w = Math.max(0, u), a = q[0] * TAU, v = .7 + 1.5 * q[1], dr = (1 - Math.exp(-w * 1.5)) / 1.5; put(BUF.bit.a, i, [BP[0] + Math.cos(a) * (.2 + v * dr) + .2 * Math.sin(w * 2 + i), (S.by || 0) + bob - 1.9 + (1.3 + 1.7 * q[2]) * dr - .34 * w * w * .5 - .12 * w, Math.sin(a) * (.2 + v * dr), live ? (.055 + .04 * q[3]) * Math.min(1, u * 5) * Math.min(1, 5 - u) : 0, i + w * 2, Math.sin(w * 3 + i) * 1.3, Math.cos(w * 2.4 + i), 0, ...th.pet[i % 3], 1]); });
      ['far', 'bird', 'bit'].forEach(k => { gl.bindBuffer(gl.ARRAY_BUFFER, BUF[k].b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, BUF[k].a); });
      const fp = app(swing, [0, -1.3, 0]).map((x, i) => x + BP[i]); glow(fp[0], fp[1], fp[2], .62 + .2 * fire, [1, .62, .26], Math.min(1, fire) * .6);
      for (let i = 0; i < 22; i++) { const a = i * 2.399, R = 1.2 + (i % 7) * .5; glow(Math.cos(a + t * .02) * R, S.alt - 2.6 + (i * .37 % 1) * 3.6 + .2 * Math.sin(t * .4 + i), Math.sin(a + t * .02) * R, .03, [1, .85, .6], .5 * Math.pow(.5 + .5 * Math.sin(t * 1.2 + i * 4), 4)); }
      gl.bindBuffer(gl.ARRAY_BUFFER, BUF.glow.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, GL);
      // clouds drift, open over the field, and are drawn from far to near
      const L = CL.map(q => { let x = ((q.x + t * q.v * 2 + 40) % 80) - 40, z = q.z; if (S.part > 0) { const dx = x, dz = z - 3, l = Math.hypot(dx, dz) || 1, m = S.part * Math.max(0, 11 - l); x += dx / l * m; z += dz / l * m; } const y = q.y + (rm ? 0 : .12 * Math.sin(t * .2 + q.x)); return [x, y, z, q.s, q.k, q.f, q.a * (S.cl == null ? 1 : S.cl), .78, (x - CP[0]) ** 2 + (y - CP[1]) ** 2 + (z - CP[2]) ** 2]; }).sort((a, b) => b[8] - a[8]); L.forEach((q, i) => BUF.cloud.a.set(q.slice(0, 8), i * 8)); gl.bindBuffer(gl.ARRAY_BUFFER, BUF.cloud.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, BUF.cloud.a);

      const unit = (u, k, x) => { if (!u) return; gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform1i(u, k); };
      if (film) { const z = RG.size(W, H); if (!z) return paint(now, v, false); [W, H] = z; }
      const use = k => { const { p, u } = film && RG.PR[k] || PR[k]; gl.useProgram(p); const f3 = (n, v) => u[n] && gl.uniform3fv(u[n], v), f1 = (n, v) => u[n] && gl.uniform1f(u[n], v); f3('uCP', CP); if (u.uCR) gl.uniformMatrix3fv(u.uCR, false, CR); if (u.uF) gl.uniform2f(u.uF, fy / asp, fy); if (u.uSh) gl.uniform2f(u.uSh, c.sx, c.sy); f1('uT', t % 4000); f3('uHz', Q.hz); f3('uMd', Q.md); f3('uTp', Q.tp); f3('uHl', Q.hl); f3('uSunC', Q.sun); f3('uKey', Q.key); f3('uAmb', Q.amb); f3('uBal', BP); f3('uSun', SUN); f1('uStar', star); f1('uNight', night); f1('uMist', .62 * (1 - .9 * S.part)); f1('uMoon', th.moon ? 1 : 0); f1('uBurn', fire); f1('uInf', S.inf); f1('uNm', S.nm); f1('uPad', clamp((GY + 4.2 - S.alt) / 1.9, 0, 1)); if (film && k !== 'sh') RG.uniforms(u); return u; };
      const one = (u, k, R, O) => { const g = G[k]; gl.uniformMatrix3fv(u.uR, false, R); gl.uniform3fv(u.uO, O); gl.vertexAttrib4f(5, 0, 0, 0, 1); gl.vertexAttrib4f(6, 0, 0, 0, 0); gl.vertexAttrib4f(7, 1, 1, 1, 0); gl.bindVertexArray(g.va); gl.drawElements(gl.TRIANGLES, g.n, gl.UNSIGNED_SHORT, 0); };
      const many = (u, k) => { gl.uniformMatrix3fv(u.uR, false, ID); gl.uniform3fv(u.uO, [0, 0, 0]); gl.bindVertexArray(G[k].va); gl.drawElementsInstanced(gl.TRIANGLES, G[k].n, gl.UNSIGNED_SHORT, 0, BUF[k].n); };
      let u; const basket = ['basket', 'garland', 'pair', 'ribbon'], valley = ['rock', 'tree', 'house'];
      if (film) { // two lights' maps: the still valley, drawn once, and the balloon
        const map = (key, id, i, f) => { RG.light(key); RG.shadow(() => { u = use('sh'); RG.uniforms(u); f(); }, id, i); };
        map(VALLEY, 'valley', 1, () => valley.forEach(k => many(u, k)));
        const bc = [BP[0], BP[1] - .62, BP[2]]; map({ at: toSun(bc, 16), to: bc, tan: .15, near: 12, far: 20, size: .3 }, 'b' + Math.floor(nf++ / 3), 0, () => ['basket', 'pair'].forEach(k => one(u, k, swing, BP))); RG.open(); // the cloth is too high to shade the basket in this low sun
      }
      const sk = x => { if (film) gl.uniform1f(u.uSk, x); };
      u = use('mesh'); gl.uniform3fv(u.uE, [].concat(...th.env)); unit(u.uBand, 0, TX.band); sk(1); one(u, 'env', BR, BP); basket.concat('flame').forEach(k => one(u, k, swing, BP)); sk(0); ['far', 'bird'].forEach(k => many(u, k)); if (S.bu < 5.5) many(u, 'bit');
      if (film) { RG.look(1); RG.uniforms(u); sk(2); } valley.forEach(k => many(u, k));
      u = use('land'); gl.uniform3fv(u.uG, [].concat(...th.land)); gl.uniform3fv(u.uFl, [].concat(...th.field, th.field[0])); unit(u.uFld, film ? 7 : 1, TX.field); gl.bindVertexArray(G.land.va); gl.drawElements(gl.TRIANGLES, G.land.n, gl.UNSIGNED_SHORT, 0);
      gl.depthMask(false); use('bg'); gl.bindVertexArray(null); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.BLEND); if (film) gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); else gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); u = use('cloud'); unit(u.uCl, film ? 0 : 2, TX.cl); gl.bindVertexArray(BUF.cloud.va); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, NC);
      if (film) gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE); else gl.blendFunc(gl.ONE, gl.ONE); use('glow'); gl.bindVertexArray(BUF.glow.va); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, ng); gl.disable(gl.BLEND); gl.depthMask(true); gl.bindVertexArray(null);
      if (film) RG.close({ focus: c.dist, blur: .0042, most: .0034, bloom: .11, from: 1.9, vig: .2, knee: .7, split: true, contrast: .04 });
    }
    const st = SC.stage(host, Object.assign({ film: () => RG }, o), SRC, init, draw); if (st.ok) { st.state = S; st.film = () => !!(RG && RG.live); } return st;
  }
  window.WaadUfuq3D = { create, theme, band, field, REST: GY + 2.31 };
})();
