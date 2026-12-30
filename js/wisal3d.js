/* Waad — the real-time lake of «wisal»: two swans whose necks close into a heart in front of a low sun, with lotus candles,
   sky lanterns and their mirror image in the water. Plain WebGL2 on the stage of scene3d.js; every part is modelled here
   in code, no downloaded files.
   Units: the water is y = 0. A swan is about 1.7 long, looks along +x and floats at its own origin. */
(function () {
  'use strict';
  const SC = window.WaadScene, CN = window.WaadCine, { lin, mul, rx, ry, rz, app } = SC.m, { clamp, lerp, ease } = SC, PI = Math.PI, TAU = PI * 2;
  const rnd = s => () => (s = s * 16807 % 2147483647) / 2147483647;

  // ---------- modelling: position 3, normal 3, colour 3, material 1, place on the part 2 ----------
  // materials: 0 feather, 1 plumage, 2 glossy (beak, eye), 3 leaf, 4 petal, 5 lantern paper, 6 neck (bent in the shader), 7 flame, 8 wax
  function kit() {
    const v = [], ix = [], C = c => typeof c === 'string' ? lin(c) : c;
    return { v, ix,
      // a smooth surface P(u, w), u and w from 0 to 1; col may depend on the place
      surf(P, nu, nw, col, m, flip) {
        const b = v.length / 12, e = 1e-3, f = flip ? -1 : 1;
        for (let i = 0; i <= nu; i++) for (let j = 0; j <= nw; j++) {
          const u = i / nu, w = j / nw, p = P(u, w), u0 = clamp(u, .004, .996), a = P(u0 + e, w), a0 = P(u0 - e, w), c = P(u0, w + e), c0 = P(u0, w - e), x = [0, 1, 2].map(k => a[k] - a0[k]), y = [0, 1, 2].map(k => c[k] - c0[k]);
          let n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]; const l = Math.hypot(...n) || 1; n = n.map(q => q / l * f);
          const k = C(typeof col === 'function' ? col(u, w) : col); v.push(...p, ...n, ...k, m, u, w);
        }
        for (let i = 0; i < nu; i++) for (let j = 0; j < nw; j++) { const k = b + i * (nw + 1) + j; ix.push(k, k + 1, k + nw + 1, k + 1, k + nw + 2, k + nw + 1); }
      },
      ball(o, r, col, m, n = 12) { this.surf((u, w) => { const a = u * PI, b = w * TAU; return [o[0] + r[0] * Math.sin(a) * Math.cos(b), o[1] + r[1] * Math.cos(a), o[2] + r[2] * Math.sin(a) * Math.sin(b)]; }, n, n * 2 - 4, col, m, 1); } };
  }
  const part = f => { const K = kit(); f(K); return K; };
  // a smooth curve through a table of values at equal steps
  const table = (T, u) => { const n = T.length - 1, x = clamp(u, 0, 1) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i, p = k => T[clamp(k, 0, n)], a = p(i - 1), b = p(i), c = p(i + 1), d = p(i + 2); return b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a))); };
  const HINGE = [.24, .3, .1];

  function build(th) {
    const G = {}, c = th.c;
    // the body: a boat of plumage, from the tail to the breast
    const X = [-.98, -.82, -.62, -.36, -.08, .18, .39, .53, .598], Wd = [.012, .1, .19, .275, .315, .305, .25, .155, .004], Tp = [.44, .385, .35, .35, .365, .375, .375, .34, .2], Bt = [.42, .24, .05, -.1, -.16, -.15, -.09, .01, .17];
    G.body = part(K => {
      K.surf((u, w) => { const a = w * TAU, t = table(Tp, u), b = table(Bt, u), y = (t + b) / 2, h = (t - b) / 2; return [table(X, u), y + h * Math.cos(a), Math.max(.002, table(Wd, u)) * Math.sin(a)]; }, 44, 32, c.swan, 1);
      // the tail: a small fan
      for (let i = -3; i <= 3; i++) K.surf((a, b) => { const q = (b - .5) * .13 * Math.sqrt(Math.max(0, 1 - Math.pow(a, 4))) * (.5 + .5 * Math.min(1, a * 3)), s = i * .13; return [-.74 - a * .36 * Math.cos(s), .35 + a * .15 + a * a * .05 - Math.abs(i) * .012, a * .36 * Math.sin(s) + q + i * .016]; }, 7, 4, c.swan, 0);
    });
    // a folded wing, laid feather by feather like roof tiles: the front rows cover the roots of the ones behind
    const wing = s => part(K => {
      const at = (u, w, o) => { const a = -.5 + w * 1.95, R = (.335 * (1 - .78 * Math.pow(u, 1.7)) * Math.min(1, .62 + u * 2.4) + o), Y = .27 * (1 - .42 * u) * Math.min(1, .6 + u * 2.6) + o; return [.4 - 1.42 * u - HINGE[0], .205 + .1 * u + .23 * u * u + Y * Math.sin(a) - HINGE[1], s * (R * Math.cos(a) + .016 + .045 * Math.sin(PI * Math.min(1, u * 1.1))) - s * HINGE[2]]; };
      K.surf((u, w) => at(u * .74, w, 0), 18, 12, c.swan, 1, s > 0);
      const row = (u0, n, L, wd, o, lift) => { for (let i = 0; i < n; i++) { const w0 = (i + .5 + (Math.round(u0 * 40) % 2) * .25) / n; K.surf((a, b) => { const k = (b - .5) * 2, q = k * wd * Math.sqrt(Math.max(0, 1 - Math.pow(a, 5))) * (.62 + .38 * Math.min(1, a * 2.6)); return at(u0 + L * a * (1 - .12 * Math.abs(w0 - .5)), w0 + q, o + lift * a - .012 * k * k); }, 7, 4, c.swan, 0, s > 0); } };
      row(.52, 6, .46, .115, .012, .03); row(.42, 7, .42, .1, .016, .032); row(.31, 8, .33, .088, .018, .03); row(.22, 9, .26, .076, .02, .026); row(.14, 10, .2, .068, .02, .024); row(.07, 10, .16, .064, .018, .022); row(.01, 9, .14, .068, .012, .022);
    });
    G.wl = wing(1); G.wr = wing(-1);
    // the neck is a tube of rings; the vertex shader bends it along a curve. x = place along it, y and z = place around it
    { const K = kit(), n = 46, m = 20, w = lin(c.swan); for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const a = j / m * TAU; K.v.push(i / n, Math.cos(a), Math.sin(a), 0, 1, 0, ...w, 6, i / n, j / m); } for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const k = i * (m + 1) + j; K.ix.push(k, k + 1, k + m + 1, k + 1, k + m + 2, k + m + 1); } G.neck = K; }
    G.head = part(K => {
      const R = [.056, .064, .07, .069, .06, .044], U = [.056, .069, .078, .074, .058, .04];
      K.surf((u, w) => { const a = w * TAU; return [-.035 + u * .18, table(U, u) * Math.cos(a) + .006 * Math.sin(u * PI), table(R, u) * Math.sin(a)]; }, 14, 18, c.swan, 1);
      const B = [.043, .04, .035, .031, .03, .024, .004], H = [.042, .034, .025, .019, .015, .011, .003];
      K.surf((u, w) => { const a = w * TAU; return [.138 + u * .155, table(H, u) * Math.cos(a) - .008 * u, table(B, u) * Math.sin(a)]; }, 16, 14, u => u < .13 || u > .93 ? '#1A1416' : c.beak, 2);
      K.ball([.145, .04, 0], [.026, .02, .02], '#1A1416', 2, 8);
      [1, -1].forEach(s => { K.ball([.096, .018, s * .057], [.0135, .0135, .009], '#0C0809', 2, 8); K.surf((u, w) => { const a = w * TAU, r = u * .02; return [.118 + r * Math.cos(a) * 1.5, .008 + r * Math.sin(a) * .7, s * (.0565 - .22 * r * (1 + Math.cos(a)))]; }, 2, 10, '#1A1416', 2); });
    });
    // blossom: petals in rings around o
    const flower = (K, o, r, cols, rings, open = 1) => rings.forEach(([n, l, up, wd, ph], k) => { for (let i = 0; i < n; i++) { const g = (i + ph) / n * TAU, cg = Math.cos(g), sg = Math.sin(g); K.surf((a, b) => { const q = (b - .5) * 2, w = q * wd * r * Math.sin(Math.min(1, a * .86 + .14) * PI * .94), d = r * l * Math.sin(a * 1.25) * (1 - up * .55) * open + .02 * r, h = r * (up * a * 1.05 * l + .16 * q * q * (1 - a * .4) - .1 * a * a * (1 - up)); return [o[0] + cg * d - sg * w, o[1] + h, o[2] + sg * d + cg * w]; }, 6, 2, (a) => cols[Math.min(cols.length - 1, k)].map((x, j) => lerp(x * .72 + cols[cols.length - 1][j] * .28, x, a)), 4); } });
    const P = c.petal.map(lin);
    G.crown = part(K => { const n = 9; for (let i = 0; i < n; i++) { const a = i / n * TAU, o = [.03 - .028 * Math.cos(a), .052 * Math.cos(a) + .012, .066 * Math.sin(a)]; const q = kit(); flower(q, [0, 0, 0], .034 - .006 * (i % 2), [P[i % 3], P[(i + 1) % 3]], [[5, 1, .25, .5, 0], [4, .55, .8, .42, .5]]); const R = rx(Math.atan2(o[2], o[1] - .012)); const b = K.v.length / 12; for (let j = 0; j < q.v.length; j += 12) { const p = app(R, q.v.slice(j, j + 3)), m = app(R, q.v.slice(j + 3, j + 6)); K.v.push(p[0] + o[0], p[1] + o[1], p[2] + o[2], ...m, ...q.v.slice(j + 6, j + 12)); } q.ix.forEach(j => K.ix.push(j + b)); }
      for (let i = 0; i < 14; i++) { const g = i / 14 * TAU; K.surf((a, b) => { const q = (b - .5) * .022 * Math.sin(a * PI), r = .075 + a * .034; return [.03 - .03 * Math.cos(g) + (i % 2 ? 1 : -1) * a * .02, (r * Math.cos(g) - q * Math.sin(g)) * .95, r * Math.sin(g) + q * Math.cos(g)]; }, 4, 2, c.leaf, 3); } });
    G.pad = part(K => { K.surf((u, w) => { const a = .16 + w * (TAU - .32), r = .02 + u * .3; return [r * Math.cos(a), .012 + .018 * Math.pow(u, 6) + .006 * Math.sin(a * 5) * u, r * Math.sin(a)]; }, 6, 34, (u) => u > .9 ? c.leaf2 : c.leaf, 3); });
    G.lotus = part(K => { flower(K, [0, .03, 0], .2, [P[0], P[1], P[2], lin('#FFE9A8')], [[9, 1.05, .28, .34, 0], [8, .92, .58, .33, .5], [6, .72, .86, .33, 0]]); K.ball([0, .07, 0], [.035, .035, .035], '#F2C04E', 8, 8); });
    G.candle = part(K => { flower(K, [0, .02, 0], .13, [P[0], P[1], lin('#FFD08A')], [[8, 1.05, .3, .38, 0], [7, .85, .66, .36, .5]]); K.surf((u, w) => { const a = w * TAU, r = u < .75 ? .036 : .036 * (1 - u) * 4; return [r * Math.cos(a), .02 + Math.min(u, .75) * .1, r * Math.sin(a)]; }, 8, 12, '#FFF3DC', 8, 1); K.surf((u, w) => { const a = w * TAU, r = .014 * Math.sin(PI * Math.pow(u, .6)); return [r * Math.cos(a), .098 + u * .066, r * Math.sin(a)]; }, 8, 8, '#FFC46A', 7, 1); });
    G.lamp = part(K => { K.surf((u, w) => { const a = w * TAU, r = table([.12, .175, .2, .205, .19, .12, .004], u); return [r * Math.cos(a), u * .5, r * Math.sin(a)]; }, 14, 14, c.lamp, 5, 1); K.ball([0, .03, 0], [.03, .04, .03], '#FFE2A0', 7, 6); });
    G.reed = part(K => { const r = rnd(91); for (let i = 0; i < 15; i++) { const a = r() * TAU, R = .34 * Math.sqrt(r()), x = R * Math.cos(a), z = R * Math.sin(a) * .6, h = 1 + r() * 1.15, l = (r() - .5) * .9, w = .016 + r() * .014, g = r() * PI; K.surf((u, b) => { const q = (b - .5) * 2 * w * (1 - Math.pow(u, 3)); return [x + l * u * u * .55 + q * Math.cos(g), u * h * (1 - .12 * u * Math.abs(l)) - .05, z + l * .25 * u * u + q * Math.sin(g)]; }, 9, 2, u => lin(c.leaf).map((k, j) => lerp(k, lin(c.reed)[j], u * .8)), 3); }
      for (let i = 0; i < 3; i++) { const x = -.16 + i * .17, h = 1.5 + i * .22 - (i === 2 ? .5 : 0), z = .05 * i; K.surf((u, w) => { const a = w * TAU; return [x + .05 * u * u + .007 * Math.cos(a), u * h, z + .007 * Math.sin(a)]; }, 5, 5, c.reed, 3); K.ball([x + .045, h - .12, z], [.033, .15, .033], '#6B4028', 3, 8); } });
    G.leaf = part(K => K.surf((a, b) => { const q = (b - .5) * 2, w = q * .48 * Math.sin(Math.min(1, a * .88 + .12) * PI * .93); return [a - .5, .22 * q * q * Math.sin(a * PI) + .3 * Math.pow(a - .4, 2), w]; }, 6, 4, [1, 1, 1], 4));
    return G;
  }

  // the bends of a neck, as five points of one curve: swimming, and bowed into its half of the heart
  const CALM = [[.34, .165], [.80, .52], [-.02, .98], [.30, 1.66], [.60, 1.43]], BOW = [[.34, .165], [.80, .55], [-.40, 1.02], [.14, 1.80], [.602, 1.262]];
  const bend = k => CALM.map((p, i) => [lerp(p[0], BOW[i][0], k), lerp(p[1], BOW[i][1], k)]);
  // the heart on the water: t = 0 at the notch, 1 at the tip
  const HC = .125, HZ = 1.06, heart = t => { const a = PI * t, s = Math.sin(a); return [16 * s * s * s * HC, HZ - (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * HC]; };

  // places along it at equal distances, so that the candles stand evenly
  const EVEN = (() => { const L = [0], n = 400; for (let i = 1; i <= n; i++) { const a = heart((i - 1) / n), b = heart(i / n); L.push(L[i - 1] + Math.hypot(a[0] - b[0], a[1] - b[1])); } return f => { const q = f * L[n]; let i = 1; while (i < n && L[i] < q) i++; return (i - 1 + (q - L[i - 1]) / (L[i] - L[i - 1])) / n; }; })();

  const COM = `#version 300 es
  precision highp float; precision highp sampler2DShadow;
  uniform vec3 uCP, uHz, uMd, uTp, uHl, uSunC, uDeep, uKey, uAmb; uniform mat3 uCR; uniform vec2 uF, uSh; uniform float uT, uMir, uStar; uniform vec3 uSun;
  const vec3 LD = vec3(-.455, .70, .55);
  vec4 proj(vec3 W){ vec3 q = (W - uCP) * uCR; return vec4(q.x * uF.x - uSh.x * q.z, q.y * uF.y - uSh.y * q.z, -1.0005 * q.z - .20005, -q.z); }
  vec3 lpos(vec3 P){ vec3 u = normalize(cross(vec3(0., 1., 0.), LD)), v = cross(LD, u); P -= vec3(0., .6, uLz); return vec3(dot(P, u), dot(P, v), -dot(P, LD)) / 3.3; }
  vec3 outc(vec3 c){ vec3 h = .7 + .3 * (1. - exp(-(c - .7) / .3)); c = mix(c, h, step(.7, c)); return pow(max(c, 0.), vec3(1. / 2.2)); }
  float hash(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  vec3 air(vec3 c, float d){ return mix(c, uHz * .92, 1. - exp(-max(d - 11., 0.) * .03)); }
  `.replace('uniform vec3 uSun;', 'uniform vec3 uSun; uniform float uLz;') + CN.PICK + CN.LIGHT;
  // the shadow of the swans: b keeps it off its own surface, w is how soft it is
  const LSH = CN.SHADE + `
  #ifdef CINE
  float lsh(vec3 W, vec3 n, float b, float w){ vec4 q = uLM * vec4(W + n * b, 1.); vec2 c = q.xy / q.w * .5 + .5, e = abs(c - .5); float m = max(e.x, e.y), z = q.z / q.w * .5 + .5, a = ign(gl_FragCoord.xy) * 6.2832, s = 0.; if (m > .497) return 1.; for (int i = 0; i < 9; i++) s += textureLod(uSM, vec3(c + disk(i, 9., a) * w, z), 0.); return mix(s / 9., 1., smoothstep(.44, .497, m)); }
  #endif
  `;
  const MESHV = `layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec3 c; layout(location=3) in float m; layout(location=4) in vec2 uv; layout(location=5) in vec4 iA; layout(location=6) in vec4 iB; layout(location=7) in vec4 iC;
  uniform mat3 uR; uniform mat4 uLM; uniform vec3 uO; uniform float uLt; uniform vec2 uN[5]; out vec3 W, N, C; out vec2 U; flat out float Mt;
  void main(){ vec3 q = p, k = n;
    if (m > 5.5 && m < 6.5) { float s = p.x, t = 1. - s; vec2 c0 = uN[0] * t * t * t * t + 4. * uN[1] * t * t * t * s + 6. * uN[2] * t * t * s * s + 4. * uN[3] * t * s * s * s + uN[4] * s * s * s * s;
      vec2 d = normalize(4. * ((uN[1] - uN[0]) * t * t * t + 3. * (uN[2] - uN[1]) * t * t * s + 3. * (uN[3] - uN[2]) * t * s * s + (uN[4] - uN[3]) * s * s * s)), e = vec2(-d.y, d.x); float r = .056 + .178 * pow(t, 2.5); q = vec3(c0 + e * p.y * r, p.z * r * (1. + .12 * t)); k = vec3(e * p.y, p.z); }
    // iB: turn, tilt (two angles), sway; iC: colour and how much of it
    float a = iB.x, s1 = sin(a), c1 = cos(a); q.x += iB.w * sin(uT * .9 + iA.x * 2. + iA.z) * p.y * p.y * .05; float s2 = sin(iB.y), c2 = cos(iB.y), s3 = sin(iB.z), c3 = cos(iB.z);
    mat3 T = mat3(c1, 0., -s1, 0., 1., 0., s1, 0., c1) * mat3(1., 0., 0., 0., c2, s2, 0., -s2, c2) * mat3(c3, s3, 0., -s3, c3, 0., 0., 0., 1.);
    W = uR * (T * q * iA.w) + iA.xyz + uO; N = uR * (T * k); C = mix(c, c * iC.rgb, iC.a); Mt = m; U = uv; if (uLt > .5) gl_Position = Q(vec4(lpos(W), 1.), uLM * vec4(W, 1.)); else gl_Position = proj(vec3(W.x, W.y * uMir, W.z)); }`;
  const FULL = `#version 300 es
    out vec2 v; void main(){ v = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.); gl_Position = vec4(v, .999999, 1.); }`;
  const SRC = {
    bg: [FULL, COM + `in vec2 v; out vec4 o; uniform float uMoon, uFd;
    float ridge(float a, float f, float s){ return noise(vec2(a * f, s)) * .6 + noise(vec2(a * f * 2.7, s + 4.)) * .28 + noise(vec2(a * f * 8., s + 9.)) * .12; }
    void main(){ vec3 d = normalize(uCR * vec3((v - uSh) / uF, -1.)); d.y *= uMir; float y = d.y, a = atan(d.x, -d.z); vec3 c = mix(uHz, uMd, smoothstep(-.01, .2, y)); c = mix(c, uTp, smoothstep(.12, .52, y));
      float s = acos(clamp(dot(d, uSun), -1., 1.)); c += uSunC * (.34 * exp(-s * 5.) + Q(.28, .24) * exp(-s * 15.));
      // long evening clouds, brighter where the light is behind them
      vec2 q = vec2(a * 3.2 + uT * .006, y * 17.); float k = noise(q) * .55 + noise(q * vec2(2.3, 2.) + 7.) * .3 + noise(q * vec2(5.2, 3.6) + 3.) * .15; float cl = smoothstep(.5, .78, k) * smoothstep(.02, .1, y) * smoothstep(.6, .26, y); c = mix(c, mix(uHz, uSunC, .35) * 1.05, cl * (.2 + .42 * exp(-s * 2.6)));
      vec2 sq = vec2(a, y) * 95., si = floor(sq), sf = fract(sq) - .5 - (vec2(hash(si + 7.), hash(si + 3.)) - .5) * .6; float sh = hash(si), st = step(.984, sh) * smoothstep(.09 + .14 * fract(sh * 913.), .02, length(sf)) * smoothstep(.08, .3, y); c += uStar * st * (.35 + .65 * pow(.5 + .5 * sin(uT * 1.3 + a * 900.), 2.)) * vec3(.9, .92, 1.);
      float R = .088, e = fwidth(s) * 1.2, disc = smoothstep(R + e, R - e, s); vec3 dc = uSunC * mix(1.5, 1.08, smoothstep(0., R, s)); if (uMoon > .5) { vec2 m = vec2(a, y - uSun.y) / R; float k1 = noise(m * 1.5 + 4.) * .55 + noise(m * 3.3 + 9.) * .28 + noise(m * 7. + 2.) * .17; dc = uSunC * (1.04 - .26 * smoothstep(.4, .72, k1)) * (1. - .12 * smoothstep(.5, 1., s / R)); } c = mix(c, dc * Q(1., mix(1., .9, uMoon)), disc);
      for (int i = 0; i < 3; i++) { float f = float(i), h = (.052 - f * .013) * ridge(a, 3.2 + f * 2.2, 3. + f * 5.) * 1.5 + .004 + (i == 2 ? .006 * noise(vec2(a * 120., 1.)) : 0.); h *= .4 + .6 * smoothstep(.05, .55, abs(a)); c = mix(c, mix(uHz + uSunC * .12 * exp(-abs(a) * 4.), uHl, .34 + f * .24), smoothstep(h + .0018, h - .0006, y)); }
      c = mix(c, uHz * 1.02 + uSunC * .1 * exp(-abs(a) * 5.), .55 * smoothstep(.014, -.002, y)); c += (hash(v * 517. + .5) - .5) * .006; o = Q(vec4(outc(c), 1.), vec4(clamp(c, 0., 12.), mix(90., uFd, max(smoothstep(.1, .16, y), disc * uMoon)))); }`],
    mesh: [COM + MESHV, COM + LSH + `in vec3 W, N, C; in vec2 U; flat in float Mt; out vec4 o; uniform sampler2DShadow uSm; uniform float uGlow;
    
  #ifdef CINE
    float sha(vec3 P, vec3 n){ return uMir < 0. ? 1. : lsh(P, n, .016, .0042); }
  #else
    float sha(vec3 P, vec3 n){ vec3 l = lpos(P + n * .018) * .5 + .5; if (l.x < 0. || l.y < 0. || l.x > 1. || l.y > 1.) return 1.; float s = 0., e = 1.6 / 1024.; s += texture(uSm, l + vec3(e, e * .4, -.0016)); s += texture(uSm, l + vec3(-e, -e * .4, -.0016)); s += texture(uSm, l + vec3(e * .4, -e, -.0016)); s += texture(uSm, l + vec3(-e * .4, e, -.0016)); return s * .25; }
  #endif
    void main(){ if (uMir < 0. && W.y < 0.) discard; vec3 cp = vec3(uCP.x, uCP.y * uMir, uCP.z), V = normalize(cp - W), n = normalize(N), c; if (dot(n, V) < 0.) n = -n; float s = sha(W, n), nv = clamp(dot(n, V), 0., 1.), nl = dot(n, LD), rim = pow(1. - nv, 2.6) * max(.25, smoothstep(-.3, .9, dot(-V, uSun))); vec3 am = mix(uHz * .5 + uDeep * .35, uAmb, smoothstep(-.7, .7, n.y));
  #ifdef CINE
      bool sw = Mt < 1.5 || (Mt > 5.5 && Mt < 6.5); float ro = sw ? .55 : Mt < 2.5 ? .24 : Mt < 3.5 ? .4 : .5; vec3 kk = uKey * 1.2, ky = min(uKey * (sw ? 1.4 : 2.4) * s * ggx(n, V, LD, ro, vec3(.04)), vec3(2.)); am *= .9;
      // the low sun behind them glides over the edges and the wet parts
      ky += min(uSunC * 1.1 * ggx(n, V, normalize(uSun + vec3(0., .12, 0.)), ro, vec3(.04)), vec3(2.5));
  #else
      vec3 kk = uKey, ky = vec3(0.);
  #endif
      if (Mt < 1.5 || (Mt > 5.5 && Mt < 6.5)) { float g = 1.; if (Mt < .5) { float k = abs(U.y - .5) * 2.; g = 1. - .3 * smoothstep(.62, 1., k) * smoothstep(.1, .5, U.x) - .15 * smoothstep(.86, 1., U.x) - .2 * smoothstep(.07, .0, k) * smoothstep(1., .4, U.x); g -= .1 * (.5 + .5 * sin((U.x * 2.6 + k) * 26.)) * smoothstep(.9, .2, fwidth(U.x) * 26.); g *= mix(.66, 1., smoothstep(0., .45, U.x)); }
        else { vec2 q = Mt < 2. ? W.xy * 26. + W.z * 9. : vec2(U.x * 60., U.y * 26.); g = .965 + .07 * noise(q) ; }
        float wr = clamp((nl + .3) / 1.3, 0., 1.); c = C * g * (am + kk * wr * mix(.3, 1., s)) + uSunC * rim * .62; c = mix(c, c * mix(uHz, vec3(1.), .55), smoothstep(.16, -.02, W.y)); c += uGlow * vec3(1., .62, .3) * .12 * smoothstep(.7, 0., W.y); c += ky; }
      else if (Mt < 2.5) { vec3 H = normalize(LD + V); c = C * (am * .9 + kk * max(nl, 0.) * s) + (kk * pow(max(dot(n, H), 0.), 60.) * Q(1.1, 0.) + uHz * .25 * pow(1. - nv, 3.)) + ky; }
      else if (Mt < 3.5) { float t = pow(max(dot(-V, uSun), 0.), 2.); c = C * (am * .95 + kk * max(nl, 0.) * s * .8 + uSunC * t * .22) + uSunC * rim * .1 + ky; }
      else if (Mt < 4.5) { float t = max(0., dot(-n, uSun)) * .5 + .25; c = C * (am * .92 + kk * (.25 + .62 * max(nl, 0.)) * mix(.5, 1., s) + uSunC * t * .4) + uSunC * rim * .16 + ky * .6; c += uGlow * C * vec3(1., .6, .28) * .9 * smoothstep(.9, .1, U.x) * step(W.y, .4); }
      else if (Mt < 5.5) { float g = smoothstep(1.05, .0, U.x); vec3 w = C * vec3(1., .86, .74); c = mix(C * .62, w * Q(1.5, 2.3), g * .8) * (.82 + .18 * nv) * (.94 + .06 * sin(uT * 3. + W.x * 7.)); c *= 1. - .1 * smoothstep(.05, .0, abs(fract(U.y * 4.) - .5)); }
      else if (Mt < 7.5) c = mix(C, vec3(1., .95, .8), .5) * Q(2., 3.6); else c = C * (am + kk * (.4 + .5 * max(nl, 0.))) + uGlow * vec3(1., .5, .2) * .5;
      float dz = length(cp - W); c = air(c, dz); o = Q(vec4(outc(c), 1.), vec4(clamp(c, 0., 12.), dz)); }`],
    meshd: [COM + MESHV, `#version 300 es
    precision highp float; void main(){}`],
    water: [COM + `out vec3 W; void main(){ vec2 v = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; W = vec3(v.x * 260. + uCP.x, 0., v.y * 260. + uCP.z); gl_Position = proj(W); }`, COM + LSH + `in vec3 W; out vec4 o; uniform sampler2D uRef; uniform sampler2DShadow uSm; uniform vec2 uRes; uniform vec4 uSw[2]; uniform float uSpd, uGlow;
    vec2 waves(vec2 p, float k){ vec2 g = vec2(0.); float s = .075; for (int i = 0; i < 7; i++) { float a = 1.25 + 1.3 * sin(float(i) * 2.4); vec2 D = vec2(cos(a), sin(a)); float x = dot(D, p) * k + uT * sqrt(k) * 1.5 + float(i) * 1.7, h = exp(sin(x) - 1.) * cos(x); g += D * h * s * smoothstep(2.4, .7, fwidth(x)); p += D * h * (.3 / k); k *= 1.38; s *= .93; } return g; }
    vec2 slope(vec2 p, float d){ vec2 g = vec2(0.); float a = .9; vec2 q = p * .9 + vec2(uT * .05, uT * .09); for (int i = 0; i < 3; i++) { float e = .08, n0 = noise(q); float k = a * smoothstep(1.2, .3, fwidth(q.x) + fwidth(q.y)); g += k * vec2(noise(q + vec2(e, 0.)) - n0, noise(q + vec2(0., e)) - n0) / e; q = mat2(.8, -.6, .6, .8) * q * 2.1 + uT * .13; a *= .7; } return g; }
    void main(){ vec3 V = uCP - W; float d = length(V); V /= d; vec2 g = slope(W.xz, d) * .018 + waves(W.xz, 1.9), rp = vec2(0.); float dk = 0.;
      for (int i = 0; i < 2; i++) { vec2 q = W.xz - uSw[i].xy, f = vec2(uSw[i].z, -uSw[i].w); vec2 l = vec2(dot(q, f), dot(q, vec2(-f.y, f.x))); vec2 b = vec2((l.x + .12) / .72, l.y / .3); float r = length(b), e = max(0., length(vec2(l.x * .62, l.y)) - .3), w = cos(e * 24. - uT * 2.6) * exp(-e * 1.7) * smoothstep(0., .1, e); rp += normalize(q + 1e-4) * w * .07;
        float back = -l.x - .1, v = abs(l.y) - back * .36; rp += normalize(vec2(-f.y, f.x) * sign(l.y) + f * .4) * uSpd * .22 * sin(v * 30.) * exp(-abs(v) * 8.) * smoothstep(0., .4, back) * exp(-max(back, 0.) * .7); dk += smoothstep(1.35, .75, r) * .55; }
      g += rp * smoothstep(1.5, .3, fwidth(W.x) * 24. + fwidth(W.z) * 8.); vec3 n = normalize(vec3(-g.x, 1., -g.y)); float nv = max(dot(n, V), 0.), F = .06 + .94 * pow(1. - nv, 3.2);
      vec2 uv = gl_FragCoord.xy / uRes, of = vec2(dot(g, uCR[0].xz), -dot(g, normalize(uCR[2].xz + 1e-4)) * mix(1.6, .5, V.y)); uv += of * .55 * clamp(6. / d, .16, 1.); vec3 r = texture(uRef, clamp(uv, .002, .998)).rgb; r = Q(pow(r, vec3(2.2)), r);
      vec3 R = reflect(-V, n); R.y = abs(R.y); float sp = pow(max(dot(R, uSun), 0.), 420.); vec3 c = mix(uDeep * (1. + .5 * g.x * 4.), r, clamp(F * .92 + .1, 0., 1.)); c += uSunC * sp * Q(.55, .9); c *= 1. - min(dk, .7) * smoothstep(.1, .7, V.y);
  #ifdef CINE
      if (max(abs(W.x), abs(W.z - uLz)) < 3.4) c *= mix(.66, 1., lsh(W, vec3(0., 1., 0.), .01, .008));
  #else
      vec3 l = lpos(W) * .5 + .5; if (l.x > 0. && l.y > 0. && l.x < 1. && l.y < 1.) c *= mix(.8, 1., texture(uSm, l + vec3(0., 0., -.002)));
  #endif
      c = mix(c, uHz * 1.0 + uSunC * .1 * exp(-abs(atan(-V.x, V.z)) * 5.), (1. - exp(-max(d - 14., 0.) * .012)) * .8); o = Q(vec4(outc(c), 1.), vec4(clamp(c, 0., 12.), d)); }`],
    text: [COM + `uniform vec3 uO; out vec2 U; out vec3 W; void main(){ U = vec2(gl_VertexID & 1, gl_VertexID >> 1); W = uO + vec3((U.x - .5) * 2.3, 0., (.5 - U.y) * 2.3); gl_Position = proj(W); }`, COM + `in vec2 U; in vec3 W; out vec4 o; uniform sampler2D uTx; uniform float uA; uniform vec3 uTc; void main(){ vec2 q = U + .0025 * vec2(sin(W.z * 9. + uT * 1.4), cos(W.x * 8. + uT * 1.2)); float a = texture(uTx, q).a, r = smoothstep(uA * 1.5, uA * 1.5 - .35, abs(U.x - .5) * 1.6 + abs(U.y - .5) * .5); a *= r * min(1., uA * 3.); if (a < .01) discard; o = vec4(Q(outc(uTc), uTc) * a, a); }`],
    glow: [COM + `layout(location=0) in vec4 iP; layout(location=1) in vec4 iC; out vec2 v; out vec3 c; void main(){ v = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; vec4 q = proj(vec3(iP.x, iP.y * uMir, iP.z)); q.xy += v * iP.w * uF; c = iC.rgb * iC.a; gl_Position = q; }`, `#version 300 es
    precision highp float; in vec2 v; in vec3 c; out vec4 o; void main(){ float r = length(v), a = pow(max(0., 1. - r), 2.4); if (a < .004) discard; o = vec4(c * a, 0.); }`]
  };

  // the colours of two hours of the same evening: «a» at the start and the end of the page, «b» in the middle of it
  function theme(tpl) {
    const L = tpl.lux.lake, hour = q => ({ hz: lin(q.sky[0]), md: lin(q.sky[1]), tp: lin(q.sky[2]), hl: lin(q.hill), sun: lin(q.sun).map(x => x * (q.sunk || 1)), deep: lin(q.deep), key: q.key, amb: q.amb, star: q.star || 0 });
    return { c: Object.assign({ swan: '#FFFDF9', beak: '#F08A3C', petal: ['#F7A8BC', '#FFD3DC', '#FFF1EE'], leaf: '#5C8A5E', leaf2: '#86A86E', reed: '#B59A5E', lamp: '#FFB45E' }, L.c), a: hour(L.a), b: hour(L.b), ink: lin(L.ink || '#FFFFFF'), pet: (L.pet || ['#F58FA8', '#FFC2CF', '#FFE9E4']).map(lin), moon: !!L.moon, lamps: L.lamps == null ? .2 : L.lamps };
  }
  function words(names, date, font, latin) {
    const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff';
    const L = names.split(' & '), rows = L.length > 1 ? [L[0], '&', L[1]] : [names]; let y = rows.length > 1 ? 250 : 400; g.direction = latin ? 'ltr' : 'rtl'; g.shadowColor = 'rgba(255,255,255,.55)'; g.shadowBlur = 22;
    rows.forEach((t, i) => { const amp = t === '&', mx = rows.length > 1 && i === rows.length - 1 ? 390 : 700; /* the last name stands between the two heads */ let z = amp ? 88 : 210; g.font = `${z}px "${font}", serif`; const w = g.measureText(t).width; if (w > mx) { z *= mx / w; g.font = `${z}px "${font}", serif`; } g.fillText(t, 512, y); y += amp ? 170 : 160; });
    if (date) { g.font = '500 66px "Cormorant Garamond", serif'; g.direction = 'ltr'; g.fillText(date, 512, y + 30); } return c;
  }

  // create(host, {theme, words(), tick}) draws the lake.
  // o.tick(S, now, {asp}) sets S.cam { x, y, z, yaw, pitch, dist, hv, sx, sy }, the swans S.A and S.B { x, z, yaw, k (0 swimming, 1 bowed) },
  // S.day (0..1 between the two hours), S.lan (how many lanterns are up), S.tr (how much of the heart of candles is lit),
  // S.nm (the names on the water), S.spd (wake). S.joy(k): wings lift and petals fly.
  function create(host, o) {
    const th = o.theme, S = { cam: { x: 0, y: .8, z: 0, yaw: 0, pitch: .02, dist: 9, hv: .3, sx: 0, sy: -.4 }, A: { x: -.78, z: 0, yaw: 0, k: 1 }, B: { x: .78, z: 0, yaw: PI, k: 1 }, day: 0, lan: .2, tr: 0, nm: 0, spd: 0, E: 0, bu: 9, joy(k) { S.E = 1; if (S.bu > 1.6 || k > 1) { S.bu = 0; S.bz = (S.A.z + S.B.z) / 2; } } };
    let gl, PR, G, TX = {}, last = 0, RG = null, nf = 0; const small = matchMedia('(pointer:coarse)').matches || innerWidth < 600, SM = 1024, NP = 54, NB = 64, NL = small ? 26 : 34, NC = 44, BUF = {};
    const r = rnd(7), PT = Array.from({ length: NP }, () => [r(), r(), r(), r(), r(), r()]), BT = Array.from({ length: NB }, () => [r(), r(), r(), r(), r()]), LT = Array.from({ length: NL }, () => [r(), r(), r(), r()]);
    // where the lotus, pads and reeds stand: x, z, size, turn. Clear water stays around the path of the swans
    const PADS = [[-2.6, -1.4, 1.2], [-2.95, -.7, .85], [2.7, -1.9, 1.15], [3.1, -1.2, .9], [-1.5, -3.4, 1.1], [1.75, -3.9, 1.2], [2.2, -3.4, .8], [-2.5, 4.6, 1], [2.7, 4.4, 1.15], [3.1, 1.8, 1], [-3.2, 2.1, 1.1], [-.9, 5.6, .9], [1.2, 5.9, 1.1], [-3.7, .6, .9], [3.9, .3, 1.1], [-4.6, -2.4, 1.3], [4.8, -2.9, 1.2], [-5.4, 2.6, 1.2], [5.3, 2.4, 1.1], [-.5, -5.2, 1], [1.45, 1.1, .0]].filter(p => p[2]);
    const FL = [0, 2, 4, 5, 7, 8, 10, 12, 14, 16, 17], REEDS = [[-2.7, -5.2, 1], [2.9, -5.8, 1.05], [-3.5, -4.4, 1.15], [3.8, -4.8, 1.1], [-4.8, -3.6, 1.2], [5.2, -3.8, 1.2], [-6.4, -1.4, 1.2], [6.8, -1, 1.25], [-2.1, -8.6, 1.1], [2.3, -9, 1.1], [-6.2, 3, 1.1], [6.3, 3.6, 1.1]];
    function init(g, programs) {
      gl = g; PR = programs; RG = o.plain ? null : CN.rig(gl, SRC); G = build(th); Object.keys(G).forEach(k => { G[k] = SC.upload(gl, G[k], [3, 3, 3, 1, 2]); });
      const par = (k, v) => gl.texParameteri(gl.TEXTURE_2D, k, v), tx = () => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); return t; }, edge = () => { par(gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); par(gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); };
      // things that come in numbers: one buffer of places each; the still ones are written once
      const inst = (k, n, data) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data || n * 48, data ? gl.STATIC_DRAW : gl.DYNAMIC_DRAW); gl.bindVertexArray(G[k].va); [5, 6, 7].forEach((l, i) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 48, i * 16); gl.vertexAttribDivisor(l, 1); }); gl.bindVertexArray(null); BUF[k] = { b, n, a: data || new Float32Array(n * 12) }; };
      const still = L => new Float32Array([].concat(...L));
      inst('pad', PADS.length, still(PADS.map((p, i) => [p[0], 0, p[1], p[2], i * 2.4, 0, 0, 0, 1, 1, 1, 0]))); inst('lotus', FL.length, still(FL.map((i, j) => [PADS[i][0] + .12, .0, PADS[i][1] + .1, PADS[i][2] * (1.05 + .25 * (j % 3)), j, .08, .06, 0, 1, 1, 1, 0]))); inst('reed', REEDS.length, still(REEDS.map((p, i) => [p[0], 0, p[1], p[2], i % 2 ? .4 : 2.9, 0, 0, 1, 1, 1, 1, 0])));
      inst('lamp', NL); inst('candle', NC); inst('leaf', NP + NB);
      { const va = gl.createVertexArray(), b = gl.createBuffer(), n = 170; gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, n * 32, gl.DYNAMIC_DRAW); [0, 1].forEach(l => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 32, l * 16); gl.vertexAttribDivisor(l, 1); }); gl.bindVertexArray(null); BUF.glow = { va, b, n, a: new Float32Array(n * 8) }; }
      { const f = o.words ? o.words() : words('', '', 'serif'); TX.tx = tx(); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, f); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); par(gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); edge(); }
      TX.sm = tx(); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SM, SM); par(gl.TEXTURE_MIN_FILTER, gl.LINEAR); par(gl.TEXTURE_MAG_FILTER, gl.LINEAR); edge(); par(gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); par(gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
      TX.fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, TX.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, TX.sm, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null); TX.rw = 0; TX.ref = null;
    }
    // the mirror image is drawn into a smaller picture of its own
    function mirror(w, h, film) {
      if (TX.rw === w && TX.rh === h && TX.rk === film) return; TX.rk = film; if (TX.ref) { gl.deleteTexture(TX.ref); gl.deleteRenderbuffer(TX.rd); gl.deleteFramebuffer(TX.rf); } TX.rw = w; TX.rh = h; TX.ref = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TX.ref); gl.texStorage2D(gl.TEXTURE_2D, 1, film ? gl.RGBA16F : gl.RGBA8, w, h); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR)); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
      TX.rd = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, TX.rd); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); TX.rf = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, TX.rf); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, TX.ref, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, TX.rd); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    const ID = rz(0), mix3 = (a, b, t) => a.map((x, i) => lerp(x, b[i], t));
    function draw(now, v) {
      if (!(RG && RG.state < 2 && RG.ready())) return paint(now, v, false);
      if (RG.fresh) { paint(now, v, false); RG.keep(v.W, v.H); }
      paint(now, v, true);
    }
    function paint(now, v, film) {
      const { px, py, rm } = v; let { W, H } = v; if (film) { const z = RG.size(W, H); if (!z) return paint(now, v, false); [W, H] = z; }
      const t = rm ? 5 : now / 1000, dt = Math.min(.05, last ? now / 1000 - last : .016), asp = W / H; last = now / 1000; if (o.tick) o.tick(S, now, { asp });
      const c = S.cam, CR = mul(ry(c.yaw + px * .07), rx(-(Math.max(.012, c.pitch + py * .02)))), off = app(CR, [0, 0, c.dist]), CP = [c.x + off[0], c.y + off[1], c.z + off[2]], fy = 1 / c.hv, d = S.day; S.E = Math.max(0, S.E - dt * .5); S.bu += dt;
      const Q = { hz: mix3(th.a.hz, th.b.hz, d), md: mix3(th.a.md, th.b.md, d), tp: mix3(th.a.tp, th.b.tp, d), hl: mix3(th.a.hl, th.b.hl, d), sun: mix3(th.a.sun, th.b.sun, d), deep: mix3(th.a.deep, th.b.deep, d), key: mix3(th.a.key, th.b.key, d), amb: mix3(th.a.amb, th.b.amb, d), star: lerp(th.a.star, th.b.star, d) };
      const sd = [0, .062 + .02 * (1 - d), -1], sl = Math.hypot(...sd), SUN = sd.map(x => x / sl), lz = (S.A.z + S.B.z) / 2, warm = clamp(S.tr * 1.5, 0, 1) * (.4 + .6 * d);

      // swans: the breath of the body, the bend of the neck, the wings
      const flap = rm ? 0 : S.E * S.E * (.5 - .5 * Math.cos(S.E * 19)), parts = [];
      [S.A, S.B].forEach((q, i) => {
        const bob = rm ? 0 : .012 * Math.sin(t * 1.3 + i * 1.9), k = clamp(q.k + (rm ? 0 : .025 * Math.sin(t * .7 + i * 2.4)), 0, 1.1), N = bend(k).map((p, j) => [p[0], p[1] + (j > 2 ? (rm ? 0 : .008 * Math.sin(t * .9 + i)) : 0)]), R = mul(ry(q.yaw), mul(rz(rm ? 0 : .012 * Math.sin(t * 1.1 + i)), rx(q.lean || 0))), O = [q.x, bob + .012, q.z], at = p => app(R, p).map((x, j) => x + O[j]);
        parts.push(['body', R, O, N], ['neck', R, O, N]); const open = flap * 1.05 + (q.open || 0) * .5 + (rm ? 0 : .014 * Math.sin(t * 1.7 + i));
        parts.push(['wl', mul(R, mul(rx(open), rz(-open * .35))), at([HINGE[0], HINGE[1], HINGE[2]]), N], ['wr', mul(R, mul(rx(-open), rz(-open * .35))), at([HINGE[0], HINGE[1], -HINGE[2]]), N]);
        const a = Math.atan2(N[4][1] - N[3][1], N[4][0] - N[3][0]), HR = mul(R, rz(a)), ho = at([N[4][0], N[4][1], 0]); parts.push(['head', HR, ho, N]); if (i) parts.push(['crown', HR, ho, N]);
      });

      // lanterns, candles, petals, lights
      const put = (a, i, v) => a.set(v, i * 12), GL = BUF.glow.a; let ng = 0; const glow = (x, y, z, s, col, k) => { if (film) k *= .8; if (ng < BUF.glow.n) GL.set([x, y, z, s, col[0], col[1], col[2], k], ng++ * 8); }, LC = lin(th.c.lamp), far = (S.lz0 || 0);
      LT.forEach((q, i) => { const n = (i + .5) / NL, up = clamp((S.lan * 1.15 - n) * 4, 0, 1), y = ((q[1] * 13 + t * (.1 + .06 * q[3])) % 13) * (.35 + .65 * S.lan) + .25 + (1 - up) * -1.5, z = -4 - q[2] * 17, x = (q[0] * 2 - 1) * (3 + -z * .42) + Math.sin(t * .25 + i) * .25, s = up * (.8 + .5 * q[3]); put(BUF.lamp.a, i, [x, y, z, s, i, .06 * Math.sin(t * .6 + i), .06 * Math.cos(t * .5 + i), 0, 1, .86 + .28 * q[3], 1, .6]); if (s > .02) glow(x, y + .2 * s, z, 1.1 * s, LC, .17 + .28 * d); });
      for (let i = 0; i < NC; i++) { const h = EVEN(((i >> 1) + .5) / (NC / 2)), p = heart(h), k = clamp((S.tr - h) * 14, 0, 1), s = k * (1 + .5 * Math.sin(k * PI)), x = p[0] * (i & 1 ? 1 : -1), y = rm ? 0 : .006 * Math.sin(t * 1.6 + i * 2.1); put(BUF.candle.a, i, [x, y, p[1], s * 1.15, i * 1.3, .05 * Math.sin(t + i), 0, 0, 1, 1, 1, 0]); if (s > .02) { const f = rm ? 1 : .86 + .14 * Math.sin(t * 9 + i * 5) * Math.sin(t * 5.3 + i); glow(x, y + .14, p[1], .34 * s, [1, .56, .2], .62 * f * (.5 + .5 * d)); } }
      PT.forEach((q, i) => { const z = lz + 3.2 - q[2] * 9, T = t * (.16 + .12 * q[3]), y = 5.6 - ((q[1] * 6 + T * 2) % 6), x = (q[0] * 2 - 1) * 4.4 + Math.sin(t * .6 + i) * .3, on = y < .02; put(BUF.leaf.a, i, [x, Math.max(.014, y), z, .085 + .05 * q[4], i + t * (on ? .05 : .7), on ? 0 : Math.sin(t * 1.1 + i) * 1.1, on ? 0 : Math.cos(t * .9 + i * 2) * .9, 0, ...th.pet[i % 3], 1]); });
      BT.forEach((q, i) => { const u = S.bu - q[4] * .25, live = u > 0 && u < 5.5 && !rm, a = q[0] * TAU, v = 1.1 + 2.3 * q[1], w = Math.max(0, u), dr = (1 - Math.exp(-w * 1.5)) / 1.5, y = Math.max(.014, .9 + (1.6 + 2.5 * q[2]) * dr - .42 * w * w * .5 - .16 * w); put(BUF.leaf.a, NP + i, [c.x * 0 + Math.cos(a) * v * dr, y, (S.bz || 0) + Math.sin(a) * v * dr * .8, live ? (.09 + .06 * q[3]) * Math.min(1, u * 5) * Math.min(1, (5.5 - u)) : 0, i + w * 2, Math.sin(w * 3 + i) * 1.3, Math.cos(w * 2.4 + i), 0, ...th.pet[i % 3], 1]); });
      for (let i = 0; i < 40; i++) { const a = i * 2.399, R = 1.3 + (i % 9) * .42, y = .25 + (i * .37 % 1) * 1.7 + .15 * Math.sin(t * .5 + i); glow(Math.cos(a + t * .03) * R, y, lz + Math.sin(a + t * .03) * R - .6, .035 + .02 * (i % 3), [1, .78, .46], (.25 + .75 * d) * Math.pow(.5 + .5 * Math.sin(t * 1.4 + i * 4), 4) * .9); }
      ['lamp', 'candle', 'leaf'].forEach(k => { gl.bindBuffer(gl.ARRAY_BUFFER, BUF[k].b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, BUF[k].a); }); gl.bindBuffer(gl.ARRAY_BUFFER, BUF.glow.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, GL);

      const unit = (u, k, x) => { if (!u) return; gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform1i(u, k); };
      const use = (k, mir, lt) => { const { p, u } = film && RG.PR[k] || PR[k]; gl.useProgram(p); const f3 = (n, v) => u[n] && gl.uniform3fv(u[n], v), f1 = (n, v) => u[n] && gl.uniform1f(u[n], v); f3('uCP', CP); if (u.uCR) gl.uniformMatrix3fv(u.uCR, false, CR); if (u.uF) gl.uniform2f(u.uF, fy / asp, fy); if (u.uSh) gl.uniform2f(u.uSh, c.sx, c.sy); f1('uT', t % 4000); f1('uMir', mir); f1('uLz', lz); f1('uLt', lt ? 1 : 0); f3('uHz', Q.hz); f3('uMd', Q.md); f3('uTp', Q.tp); f3('uHl', Q.hl); f3('uSunC', Q.sun); f3('uDeep', Q.deep); f3('uKey', Q.key); f3('uAmb', Q.amb); f1('uStar', Q.star); f3('uSun', SUN); f1('uMoon', th.moon ? 1 : 0); f1('uGlow', warm); f1('uFd', c.dist); if (film) RG.uniforms(u); else if (!lt) unit(u.uSm, 1, TX.sm); return u; };
      const one = (u, [k, R, O, N]) => { const g = G[k]; gl.uniformMatrix3fv(u.uR, false, R); gl.uniform3fv(u.uO, O); if (u.uN) gl.uniform2fv(u.uN, [].concat(...N)); gl.vertexAttrib4f(5, 0, 0, 0, 1); gl.vertexAttrib4f(6, 0, 0, 0, 0); gl.vertexAttrib4f(7, 1, 1, 1, 0); gl.bindVertexArray(g.va); gl.drawElements(gl.TRIANGLES, g.n, gl.UNSIGNED_SHORT, 0); };
      const many = (u, k) => { gl.uniformMatrix3fv(u.uR, false, ID); gl.uniform3fv(u.uO, [0, 0, 0]); gl.bindVertexArray(G[k].va); gl.drawElementsInstanced(gl.TRIANGLES, G[k].n, gl.UNSIGNED_SHORT, 0, BUF[k].n); };
      const world = mir => {
        const u = use('mesh', mir); parts.forEach(p => one(u, p)); many(u, 'reed'); many(u, 'leaf'); if (S.lan > .01) many(u, 'lamp'); if (S.tr > .005) many(u, 'candle'); many(u, 'lotus'); if (mir > 0) many(u, 'pad');
      };
      // the sky goes last and only fills what is still empty
      const sky = mir => { use('bg', mir); gl.bindVertexArray(null); gl.depthMask(false); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthMask(true); };
      const lights = mir => { gl.enable(gl.BLEND); gl.depthMask(false); if (film) gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE); else gl.blendFunc(gl.ONE, gl.ONE); use('glow', mir); gl.bindVertexArray(BUF.glow.va); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, ng); gl.disable(gl.BLEND); gl.depthMask(true); };
      [0, 1, 2].forEach(i => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, null); });
      let u; const cast = () => { u = use('meshd', 1, 1); parts.forEach(p => one(u, p)); };
      if (film) { const to = [0, .6, lz]; RG.light({ at: [-.455 * 15, .6 + .7 * 15, lz + .55 * 15], to, tan: .2, near: 10, far: 20, size: .4 }); RG.shadow(cast, 'w' + (nf++ >> 1)); }
      else { gl.bindFramebuffer(gl.FRAMEBUFFER, TX.fb); gl.viewport(0, 0, SM, SM); gl.clear(gl.DEPTH_BUFFER_BIT); cast(); }
      const ms = W * H > 9e5 ? .38 : .5, mw = Math.max(2, Math.round(W * ms)), mh = Math.max(2, Math.round(H * ms)); mirror(mw, mh, film); gl.bindFramebuffer(gl.FRAMEBUFFER, TX.rf); gl.viewport(0, 0, mw, mh); gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT); world(-1); sky(-1); lights(-1);
      if (film) RG.open(); else { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); } world(1);
      u = use('water', 1); unit(u.uRef, 0, TX.ref); gl.uniform2f(u.uRes, W, H); gl.uniform4fv(u.uSw, [S.A, S.B].reduce((a, q) => a.concat(q.x, q.z, Math.cos(q.yaw), Math.sin(q.yaw)), [])); gl.uniform1f(u.uSpd, S.spd); gl.bindVertexArray(null); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); sky(1);
      if (S.nm > .01) { gl.enable(gl.BLEND); gl.depthMask(false); if (film) gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); else gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); u = use('text', 1); unit(u.uTx, 0, TX.tx); gl.uniform3fv(u.uO, [0, .02, 1.1]); gl.uniform1f(u.uA, S.nm); gl.uniform3fv(u.uTc, th.ink); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      lights(1); gl.bindVertexArray(null);
      if (film) RG.close({ focus: c.dist, blur: .0042, most: .0038, bloom: .075, from: 1.5, vig: .22, knee: .74, split: true, contrast: .1 });
    }
    const st = SC.stage(host, Object.assign({ film: () => RG }, o), SRC, init, draw); if (st.ok) { st.state = S; st.film = () => !!(RG && RG.live); } return st;
  }
  window.WaadWisal3D = { create, theme, words, heart, parts: build, bend, HINGE };
})();
