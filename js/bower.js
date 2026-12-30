/* Waad — an arch grown over with climbing flowers, shared by the scenes that stand their names in one («manara», «mashrabiya»).
   Everything is made here in code. WaadBower.make(c, m, o) gives jobs for the models and one job, grow, for what climbs on them:
   c = colours { stone, stone2, stem, leaf, leaf2, petal, heart, pearl, gold }, m = the numbers the scene gives to its materials
   { stone, wood, leaf, petal, pearl, gold }, o = { SPR, AR, AX, seed, tints: [[r,g,b,share]…], bare: true for no arch }.
   An instance is 12 numbers: x y z size | turn round y, then x, then z (z is the outermost) | r g b, how much of that tint. */
(function () {
  'use strict';
  const { part, table, sm, rnd, kit } = window.WaadRawda3D.M, { lin } = window.WaadScene.m, lerp = window.WaadScene.lerp, PI = Math.PI, TAU = PI * 2, mix = (a, b, t) => a.map((x, i) => lerp(x, b[i], t));
  function make(c, m, o) {
    const { SPR = 4.2, AR = 1.40, AX = 1.56 } = o, G = {}, st = c.stone;
    const column = (K, X, Z, top) => {
      const y1 = top - .62; K.box(X - .30, X + .30, -.3, .14, Z - .30, Z + .30, st, m.stone); K.loft([X, 0, Z], [[.27, .14], [.285, .19], [.26, .23], [.225, .25], [.235, .28], [.205, .31]], st, m.stone, 10, 24);
      K.surf((u, w) => { const a = w * TAU, r = lerp(.196, .166, Math.pow(u, 1.6)) * (1 - .05 * Math.pow(.5 + .5 * Math.cos(a * 16), 2) * sm(0, .04, u) * sm(1, .96, u)); return [X + r * Math.sin(a), lerp(.31, y1, u), Z + r * Math.cos(a)]; }, 8, 96, st, m.stone);
      K.loft([X, 0, Z], [[.17, y1], [.20, y1 + .02], [.20, y1 + .05], [.165, y1 + .08], [.18, y1 + .20], [.27, y1 + .38]], st, m.stone, 10, 24);
      for (let r = 0; r < 2; r++) for (let i = 0; i < 8; i++) { const a = (i + r * .5) / 8 * TAU, ca = Math.cos(a), sa = Math.sin(a); K.surf((u, w) => { const q = (w - .5) * 2, b = .075 * Math.sin(Math.min(1, u * .8 + .2) * PI) * (1 + .15 * Math.cos(u * 18)), d = .175 + .12 * u * u + (u > .75 ? (u - .75) * .16 : 0), y = y1 + .08 + (.17 + .13 * r) * u - (u > .8 ? (u - .8) * .20 : 0); return [X + d * sa + q * b * ca, y, Z + d * ca - q * b * sa]; }, 6, 2, c.stone2, m.stone); }
      K.box(X - .27, X + .27, top - .24, top - .12, Z - .27, Z + .27, st, m.stone); K.box(X - .31, X + .31, top - .12, top, Z - .31, Z + .31, st, m.stone);
    };
    if (!o.bare) G.arch = () => part(K => {
      [-1, 1].forEach(s => column(K, s * AX, 0, SPR));
      const P = (u, r) => [-(AR + r) * Math.cos(u * PI), SPR + (AR + r) * Math.sin(u * PI)], B = .2; [1, -1].forEach(s => K.surf((u, w) => [...P(u, w * .30), s * B], 60, 1, c.stone2, m.stone, s > 0)); [0, .30].forEach((r, i) => K.surf((u, w) => [...P(u, r), lerp(-B, B, w)], 60, 2, st, m.stone, !!i));
      [[.02, .035], [.15, .024], [.29, .035]].forEach(([r, q]) => K.surf((u, w) => { const a = w * TAU, p = P(u, r + q * Math.cos(a)); return [p[0], p[1], B + q * Math.sin(a)]; }, 56, 7, st, m.stone));
      for (let i = 0; i < 25; i++) { const p = P((i + .5) / 25, .22); K.ball([p[0], p[1], B + .01], [.034, .034, .03], st, m.stone, 5); }
      K.surf((u, w) => { const y = SPR + AR - .06 + .42 * u, h = .10 + .05 * u; return [(w - .5) * 2 * h, y, B + .06 + .05 * Math.sin(u * PI)]; }, 6, 2, st, m.stone);
    });
    const petals = (K, n, nu, nw, r, up, ph, fr) => { for (let i = 0; i < n; i++) { const a = (i + ph) / n * TAU, ca = Math.cos(a), sa = Math.sin(a), k = lin(c.petal), e = lin(c.heart); K.surf((u, w) => { const q = (w - .5) * 2, b = .60 * r * Math.pow(Math.sin(Math.min(1, u * .82 + .12) * PI), .66), d = r * u * (1 - .07 * Math.cos(q * 3.1)), y = .02 + up * Math.sin(u * 1.7) * .34 + .1 * q * q * u - .1 * u * u + fr * Math.sin(q * 7 + i) * u * u + .012 * i / n; return [d * ca - q * b * sa, y, d * sa + q * b * ca]; }, nu, nw, u => k.map((x, j) => lerp(e[j], x, sm(0, .5, u)) * (.86 + .14 * u)), m.petal); } };
    G.bloom = () => part(K => { petals(K, 6, 5, 6, 1, .9, 0, .04); petals(K, 5, 4, 5, .72, 1.6, .5, .03); petals(K, 4, 3, 4, .46, 2.6, .2, .02); K.ball([0, .13, 0], [.09, .09, .09], c.gold, m.gold, 5); for (let i = 0; i < 9; i++) { const a = i * 2.4, q = .10 + .07 * (i % 3); K.ball([q * Math.cos(a), .27, q * Math.sin(a)], [.028, .028, .028], c.gold, m.gold, 3); } });
    G.puff = () => part(K => { petals(K, 5, 3, 2, 1, 1.6, 0, 0); petals(K, 4, 2, 2, .62, 3, .5, 0); });
    G.leaf = () => part(K => K.surf((u, w) => { const q = (w - .5) * 2; return [q * .27 * Math.sin(Math.pow(u, .72) * PI), u, .12 * Math.sin(u * 2.8) - .1 * Math.abs(q)]; }, 5, 2, u => mix(lin(c.leaf), lin(c.leaf2), u), m.leaf));
    G.bud = () => part(K => { K.ball([0, .5, 0], [.28, .5, .28], c.petal, m.petal, 6); K.ball([0, .16, 0], [.20, .2, .20], c.leaf, m.leaf, 4); });
    G.pearl = () => part(K => K.ball([0, 0, 0], [1, 1, 1], c.pearl, m.pearl, 8));
    // what climbs: boughs that fork, with leaves, buds and blossoms
    G.grow = () => {
      const L = { leaf: [], bloom: [], bud: [], pearl: [], puff: [], stem: kit() }, r = rnd(o.seed || 77), W = () => [.88 + .24 * r(), .88 + .24 * r(), .88 + .2 * r(), 1], put = (k, x, y, z, s, a, b, q, col) => L[k].push([x, y, z, s, a, b, q, 0, ...(col || W())]);
      const T = o.tints || [[1, 1, 1, 1]], tint = () => { let k = r(); for (const t of T) { if ((k -= t[3]) < 0) return [t[0], t[1], t[2], 1]; } return [...T[0].slice(0, 3), 1]; }, bloom = (x, y, z, s) => put('bloom', x, y, z, s, (r() - .5) * .7, 1.35 - .5 * r(), 0, tint()), flip = (s, P) => P.map(p => [p[0] * s, p[1], p[2]]), s1 = lin(c.stem), s2 = mix(s1, lin(c.leaf), .5);
      const bough = (P, b, d, side = 0) => {
        const X = [0, 1, 2].map(k => P.map(p => p[k])), at = u => X.map(q => table(q, u)), len = P.reduce((a, p, i) => i ? a + Math.hypot(...p.map((x, k) => x - P[i - 1][k])) : 0, 0); L.stem.tube(at, u => b * (1.2 - u * .7), Math.max(5, Math.round(len * 10)), 5, u => mix(s1, s2, u), m.wood);
        const n = Math.round(len / .062); for (let i = 1; i <= n; i++) { const u = i / n, p = at(u), q = at(Math.min(1, u + .02)), e = at(Math.max(0, u - .02)), a = Math.atan2(q[1] - e[1], q[0] - e[0]), s = i % 2 ? 1 : -1; if (r() < .70) put('leaf', p[0], p[1], p[2] + .012, (.092 + .062 * r()) * (d ? 1.25 : 1), (r() - .5) * 1.4, (r() - .5) * .9, a + s * (.6 + .6 * r()) - PI / 2); if (r() < .30) put('puff', p[0] + (r() - .5) * .08, p[1] + (r() - .5) * .08, p[2] + .04, .045 + .035 * r(), (r() - .5), 1.2 - .6 * r(), 0, tint());
          if (d && i % 4 === 1 && u > .08) { const l = (.2 + .24 * r()) * (1.1 - u * .4), g = a + (side || s) * (.5 + .5 * r()), y = [p[0] + l * .55 * Math.cos(g), p[1] + l * .55 * Math.sin(g) - .02, p[2] + (r() - .3) * .1]; bough([p, y, [p[0] + l * Math.cos(g - s * .1), p[1] + l * Math.sin(g - s * .1) - .04, y[2] + .02]], b * .55, d - 1); }
          if (!d && i > n - 2) put('bud', p[0], p[1], p[2], .06 + .02 * r(), 0, 0, a - PI / 2 + (r() - .5), tint()); if (d && r() < .10) bloom(p[0], p[1], p[2] + .05, .075 + .035 * r()); } };
      if (!o.bare) [-1, 1].forEach(s => {
        const wind = (y0, y1, a0, t) => Array.from({ length: 9 }, (_, i) => { const u = i / 8, a = a0 + t * u; return [AX + .23 * Math.sin(a), lerp(y0, y1, u), .23 * Math.cos(a)]; }), Y = SPR - 4.2; bough(flip(s, wind(.2, 2.2, -.5, 2.5)), .022, 2); bough(flip(s, wind(SPR - .2, 2.4, .9, -2.4)), .017, 2);
        [[SPR - .2, -.9, .60], [3.45, -.6, .48], [2.8, -.8, .40], [1.9, .9, .4], [1.35, .6, .42]].forEach(([y, a, l]) => bough(flip(s, [[AX - .16, y, .2], [AX - .16 - l * .5, y + l * .5 * Math.sin(a) + .05, .27], [AX - .16 - l, y + l * Math.sin(a) * 1.1, .24]]), .015, 1));
        bough(flip(s, [[1.5, 4.4 + Y, .3], [1.18, 5.05 + Y, .36], [.70, 5.44 + Y, .36], [.05, 5.56 + Y, .33]]), .025, 2); bough(flip(s, [[1.5, 4.5 + Y, .3], [1.15, 4.56 + Y, .42], [.92, 4.32 + Y, .44], [.84, 3.95 + Y, .4]]), .018, 2); bough(flip(s, [[1.46, 4.4 + Y, .3], [1.62, 5.2 + Y, .30], [1.36, 5.95 + Y, .32], [.95, 6.35 + Y, .30]]), .024, 2);
        // garlands that hang from the crown of the arch
        [[.98, 5.08, .62], [.62, 5.40, .46], [.30, 5.50, .30]].forEach(([x, y, l]) => bough(flip(s, [[x, y + Y, .34], [x + .02, y + Y - l * .55, .38], [x - .03, y + Y - l, .36]]), .010, 0));
        [[1.46, 4.45, .42, .21], [1.2, 4.70, .42, .155], [1.64, 4.80, .38, .16], [1.33, 4.16, .4, .12], [.98, 5.14, .42, .12], [.60, 5.44, .42, .13], [.18, 5.60, .42, .15]].forEach(([x, y, z, q]) => bloom(s * x, y + Y, z, q)); [[1.5, 2.5, .3, .11], [1.44, 1.12, .33, .125]].forEach(([x, y, z, q]) => bloom(s * x, y, z, q));
        bough(flip(s, [[1.6, .06, .6], [1.2, .20, .75], [.86, .30, .8], [.62, .30, .74]]), .024, 2, s); bough(flip(s, [[1.62, .05, .55], [1.5, .6, .62], [1.24, 1.05, .6]]), .021, 2); [[1.46, .22, .78, .21], [1.16, .15, .95, .165], [1.62, .50, .7, .14], [.92, .14, 1.0, .115], [1.3, .10, 1.1, .12]].forEach(([x, y, z, q]) => bloom(s * x, y, z, q));
      });
      if (!o.bare) { bloom(0, SPR + AR + .12, .42, .20); bloom(.17, SPR + AR + .20, .38, .12); bloom(-.16, SPR + AR + .02, .40, .115); }
      (o.boughs || []).forEach(q => bough(q[0], q[1], q[2], q[3] || 0)); (o.blooms || []).forEach(q => bloom(...q));
      return L;
    };
    G.column = () => part(K => column(K, 0, 0, SPR));
    return G;
  }
  // the names: a sheet with gold letters that are written on from right to left; the scene gives proj, noise, outc, Q, uCP and uT
  const TEXT = COM => [COM + `uniform vec3 uO; uniform float uWd; out vec2 U; out vec3 W; void main(){ U = vec2(gl_VertexID & 1, gl_VertexID >> 1); W = uO + vec3((U - .5) * uWd, 0.); gl_Position = proj(W); }`, COM + `in vec2 U; in vec3 W; out vec4 o; uniform sampler2D uTx; uniform float uA, uD; uniform vec3 uGold, uInk; float h(vec2 p){ return textureLod(uTx, p, 1.).a * .4 + textureLod(uTx, p, 2.6).a * .6; }
    void main(){ float t = texture(uTx, U).a, sw = uA * 1.5 - .25, at = (1. - U.x) * .8 + .2 * (1. - U.y), rv = smoothstep(sw, sw - .2, at), a = smoothstep(.35, .62, t) * rv, sh = textureLod(uTx, U + vec2(-.006, .009), 3.2).a * rv * .62, e = .0022; if (max(a, sh) < .01) discard;
      vec2 g = vec2(h(U + vec2(e, 0.)) - h(U - vec2(e, 0.)), h(U + vec2(0., e)) - h(U - vec2(0., e))); vec3 n = normalize(vec3(-g * 2.8, 1.)); float up = dot(n, normalize(vec3(-.5, .72, .48))), rp = .5 + .5 * sin(U.x * 9. + U.y * 6. + uT * .9 + 2. * noise(U * 6. + uT * .2));
      vec3 c = mix(uInk, uGold, smoothstep(-.45, .55, up)) + vec3(1., .88, .6) * .8 * pow(max(up, 0.), 12.) + uGold * .16 * rp * smoothstep(.2, .8, up); c += vec3(1., .9, .66) * smoothstep(.14, 0., abs(at - sw + .1)) * step(uA, .995) * 1.8;
      c = mix(uInk * .55, c, a); if (uD > 0.) { if (max(a, sh) < .03) discard; o = vec4(0., 0., 0., uD); return; } float al = max(a, sh); o = vec4(Q(outc(c), c) * al, al); }`];
  // a light program for all that grows: soft light through the petals, four looks at the shadow map. V is the vertex part of the scene's own
  // models (it gives W, N, C, Mt); LITE is a line of the scene that turns c into what it wants (air, a passing light) and sets dz
  const FLORA = (COM, V, LITE) => [COM + V, COM + `in vec3 W, N, C; flat in float Mt; out vec4 o;
  #ifdef CINE
    precision highp sampler2DShadow; uniform sampler2DShadow uSM; uniform mat4 uLM;
  #endif
    void main(){ vec3 V = normalize(uCP - W), n = normalize(N); if (dot(n, V) < 0.) n = -n; float s = 1., nl = dot(n, LD), dz = length(uCP - W);
  #ifdef CINE
      vec4 q = uLM * vec4(W + n * .05, 1.); vec2 k = q.xy / q.w * .5 + .5, e = abs(k - .5); if (max(e.x, e.y) < .495) { float z = q.z / q.w * .5 + .5 - .0006, a = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))) * 6.2832; s = 0.; for (int i = 0; i < 4; i++) { float t = a + float(i) * 1.5708, w = .0009 + .0009 * float(i & 1); s += textureLod(uSM, vec3(k + w * vec2(cos(t), sin(t)), z), 0.); } s *= .25; }
  #endif
      float df = clamp((nl + .45) / 1.45, 0., 1.) * mix(.18, 1., s); vec3 c = C * (uAmb * (.72 + .38 * n.y) + uKey * df) + C * C * uKey * .55 * max(-nl, 0.) + C * uAmb * .22 * pow(1. - max(dot(n, V), 0.), 2.); c += uKey * .10 * s * pow(max(dot(reflect(-V, n), LD), 0.), 12.); ` + LITE + ` o = Q(vec4(outc(c), 1.), vec4(clamp(c, 0., 12.), dz)); }`];
  window.WaadBower = { make, TEXT, FLORA, names: window.WaadRawda3D.names };
})();
