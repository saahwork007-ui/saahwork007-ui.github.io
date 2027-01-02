/* Waad — the opening scenes in real 3D: one small studio (models, materials, light, shadows, flying things) that the scenes
   in open3d-scenes.js are set up in. Plain WebGL2 on the stage of scene3d.js; everything is modelled in code.
   WaadOpen3D.build(type, d, p, o, to, hint, v) fills the overlay and returns the wait in ms, or 0 when the device cannot
   show it (openings.js then falls back to the flat version). A scene is { wait, names, setup(e), build(G, e), tick(f) }. */
(function () {
  'use strict';
  const SC = window.WaadScene, { lin, mul, rx, ry, rz, app } = SC.m, { clamp, lerp, ease } = SC, PI = Math.PI, TAU = PI * 2;
  const rng = s => () => (s = s * 16807 % 2147483647) / 2147483647;
  const hx = c => { c = String(c || '#888').replace('#', ''); if (c.length === 3) c = c.split('').map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(c.substr(i, 2), 16) || 0); };
  const mix = (a, b, t) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const lum = c => { const l = lin(c); return l[0] * .3 + l[1] * .59 + l[2] * .11; };
  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1], unit = u => { const l = Math.hypot(...u) || 1; return u.map(x => x / l); }, cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];

  // ---------- modelling: position 3, normal 3, colour 3, material 1, texture place 2 ----------
  // materials: 0 paper, 1 polished metal, 2 satin, 3 velvet, 4 wax (embossed by its texture), 5 light, 6 printed, 7 pearl, 8 wood,
  // 9 glass, 10 cut-out picture, 11 sand, 12 water, 13 frosted pane, 14 shell, 16 the table (catches shadows, else the page colour),
  // 17 wall behind the lantern, 18 cloth with gold print, 19 moon, 20 floating letters, 21 engraved gold
  function kit() {
    const v = [], ix = [], C = c => typeof c === 'string' ? lin(c) : c, put = (p, n, c, m, t) => { v.push(p[0], p[1], p[2], n[0], n[1], n[2], c[0], c[1], c[2], m, t ? t[0] : -1, t ? t[1] : -1); return v.length / 12 - 1; };
    const K = {
      v, ix,
      quad(a, b, c, d, col, m, uv) { const n = unit(cross([0, 1, 2].map(i => b[i] - a[i]), [0, 1, 2].map(i => d[i] - a[i]))), k = put(a, n, C(col), m, uv && [0, 0]); put(b, n, C(col), m, uv && [1, 0]); put(c, n, C(col), m, uv && [1, 1]); put(d, n, C(col), m, uv && [0, 1]); ix.push(k, k + 1, k + 2, k, k + 2, k + 3); },
      rect(x, y, w, h, z, col, m, uv = true) { K.quad([x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z], [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z], col, m, uv); },
      // a box with softened edges. q: rotation, then moved to o
      box(o, h, col, m, e = .01, q) { const R = q || ID, T = p => app(R, p).map((x, i) => x + o[i]); e = Math.min(e, ...h.map(x => x * .9)); for (let a = 0; a < 3; a++) for (const s of [-1, 1]) { const b = (a + 1) % 3, c = (a + 2) % 3, P = (u, w) => { const p = [0, 0, 0]; p[a] = s * h[a]; p[b] = u * (h[b] - e); p[c] = w * (h[c] - e); return T(p); }; K.quad(P(-1, -s), P(1, -s), P(1, s), P(-1, s), col, m);
        for (const t of [-1, 1]) { const E = (x, y, w) => { const p = [0, 0, 0]; p[a] = s * (h[a] - x * e); p[b] = t * (h[b] - y * e); p[c] = w * (h[c] - e); return T(p); }; K.quad(E(0, 1, -1), E(1, 0, -1), E(1, 0, 1), E(0, 1, 1), col, m); } } },
      // a profile [r, z] turned around z; f places it elsewhere; sides < 12 stays faceted
      turn(P, o, col, m, seg = 40, soft = 1, f = p => p) { const O = f([0, 0, 0]), c = C(col), ring = (p, n, a0) => { let b = -1; for (let j = 0; j <= seg; j++) { const a = j / seg * TAU + (a0 || 0), x = Math.cos(a), y = Math.sin(a), k = put(f([o[0] + x * p[0], o[1] + y * p[0], o[2] + p[1]]), f([x * n[0], y * n[0], n[1]]).map((q, i) => q - O[i]), p[2] ? C(p[2]) : c, m); if (!j) b = k; } return b; };
        const N = (a, b) => unit([b[1] - a[1], a[0] - b[0]]), J = (a, b) => { for (let j = 0; j < seg; j++) ix.push(a + j, a + j + 1, b + j, a + j + 1, b + j + 1, b + j); };
        if (soft) { let q; P.forEach((p, i) => { const b = ring(p, N(P[Math.max(0, i - 1)], P[Math.min(P.length - 1, i + 1)])); if (i) J(q, b); q = b; }); }
        else if (seg < 12) for (let i = 1; i < P.length; i++) for (let j = 0; j < seg; j++) { const g = (p, k) => { const a = k / seg * TAU; return f([o[0] + Math.cos(a) * p[0], o[1] + Math.sin(a) * p[0], o[2] + p[1]]); }; K.quad(g(P[i - 1], j), g(P[i - 1], j + 1), g(P[i], j + 1), g(P[i], j), P[i][2] || col, m); }
        else for (let i = 1; i < P.length; i++) { const n = N(P[i - 1], P[i]); J(ring(P[i - 1], n), ring(P[i], n)); } },
      ball(o, r, col, m, seg = 16) { const R = typeof r === 'number' ? [r, r, r] : r, c = C(col), h = Math.max(6, seg >> 1), b = v.length / 12; for (let i = 0; i <= h; i++) for (let j = 0; j <= seg; j++) { const f = i / h * PI, a = j / seg * TAU, d = [Math.sin(f) * Math.cos(a), Math.cos(f), Math.sin(f) * Math.sin(a)]; put(d.map((x, k) => o[k] + x * R[k]), unit(d.map((x, k) => x / R[k])), c, m); } for (let i = 0; i < h; i++) for (let j = 0; j < seg; j++) { const k = b + i * (seg + 1) + j; ix.push(k, k + 1, k + seg + 1, k + 1, k + seg + 2, k + seg + 1); } },
      tube(P, R, col, m, seg = 8, shut) { const c = C(col), b = v.length / 12, n = P.length, at = i => shut ? P[(i + n - 1) % (n - 1)] : P[clamp(i, 0, n - 1)]; P.forEach((p, i) => { const w = unit(at(i + 1).map((x, k) => x - at(i - 1)[k])), u = unit(cross(w, Math.abs(w[2]) < .8 ? [0, 0, 1] : [1, 0, 0])), q = cross(w, u), r = typeof R === 'number' ? R : typeof R === 'function' ? R(i / (n - 1)) : R[i]; for (let j = 0; j <= seg; j++) { const a = j / seg * TAU, d = [0, 1, 2].map(k => u[k] * Math.cos(a) + q[k] * Math.sin(a)); put(p.map((x, k) => x + d[k] * r), d, c, m); } }); for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const k = b + i * (seg + 1) + j; ix.push(k, k + 1, k + seg + 1, k + 1, k + seg + 2, k + seg + 1); } },
      // a soft surface f(u, v); colour may be a function of (u, v) too
      sheet(nu, nv, f, col, m, uv) { const b = v.length / 12, P = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(f(i / nu, j / nv)); const g = (i, j) => P[clamp(j, 0, nv) * (nu + 1) + clamp(i, 0, nu)], fx = typeof col === 'function', c = fx ? null : C(col);
        for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = g(i + 1, j), d = g(i - 1, j), e = g(i, j + 1), h = g(i, j - 1), n = unit(cross([a[0] - d[0], a[1] - d[1], a[2] - d[2]], [e[0] - h[0], e[1] - h[1], e[2] - h[2]])), u = i / nu, w = j / nv; put(g(i, j), n, fx ? C(col(u, w)) : c, m, uv === false ? null : uv ? uv(u, w) : [u, w]); }
        for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = b + j * (nu + 1) + i; ix.push(k, k + 1, k + nu + 1, k + 1, k + nu + 2, k + nu + 1); } },
      // a flat shape (seen whole from its centre c) with thickness and a rounded edge
      plate(pts, z0, z1, col, m, o = {}) { const c = C(col), e = o.e == null ? .02 : o.e, q = o.c || [0, 0], N = pts.length, T = o.f || (p => p), O = T([0, 0, 0]), nn = n => T(n).map((x, i) => x - O[i]), uv = o.uv || ((x, y) => [-1, -1]), nrm = pts.map((p, i) => { const a = pts[(i + N - 1) % N], b = pts[(i + 1) % N]; return unit([b[1] - a[1], a[0] - b[0], 0]); }), area = pts.reduce((s, p, i) => { const b = pts[(i + 1) % N]; return s + p[0] * b[1] - b[0] * p[1]; }, 0), sg = area < 0 ? -1 : 1;
        const L = [[0, z0, 1, 0], [0, z1 - e, 1, 0], [e * .3, z1 - e * .3, .7, .7], [e, z1, .12, 1], [e * 1.35, z1, 0, 1]], rows = L.map(([k, z, h, w]) => pts.map((p, i) => { const x = p[0] - nrm[i][0] * sg * k, y = p[1] - nrm[i][1] * sg * k; return put(T([x, y, z]), nn(unit([nrm[i][0] * sg * h, nrm[i][1] * sg * h, w])), c, m, uv(x, y)); }));
        for (let r = 1; r < rows.length; r++) for (let i = 0; i < N; i++) { const j = (i + 1) % N; ix.push(rows[r - 1][i], rows[r - 1][j], rows[r][j], rows[r - 1][i], rows[r][j], rows[r][i]); }
        const mid = put(T([q[0], q[1], z1 + (o.dome || 0)]), nn([0, 0, 1]), c, m, uv(...q)), top = rows[4]; for (let i = 0; i < N; i++) ix.push(mid, top[i], top[(i + 1) % N]); },
      add(k, R, O, s = 1) { const b = v.length / 12; for (let i = 0; i < k.v.length; i += 12) { const p = app(R, [k.v[i] * s, k.v[i + 1] * s, k.v[i + 2] * s]), n = app(R, k.v.slice(i + 3, i + 6)); v.push(p[0] + O[0], p[1] + O[1], p[2] + O[2], ...n, ...k.v.slice(i + 6, i + 12)); } k.ix.forEach(i => ix.push(i + b)); }
    };
    return K;
  }
  // outlines
  const SHAPE = {
    round: n => Array.from({ length: n || 56 }, (_, i) => { const a = i / (n || 56) * TAU, r = .93 + .035 * Math.sin(a * 3 + 1) + .025 * Math.sin(a * 7 + 2) + .015 * Math.sin(a * 11); return [Math.cos(a) * r, Math.sin(a) * r]; }),
    circle: n => Array.from({ length: n || 48 }, (_, i) => { const a = i / (n || 48) * TAU; return [Math.cos(a), Math.sin(a)]; }),
    heart: () => Array.from({ length: 64 }, (_, i) => { const a = i / 64 * TAU, s = Math.sin(a); return [s * s * s * 1.02, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 15.5 + .12]; }),
    scallop: () => Array.from({ length: 96 }, (_, i) => { const a = i / 96 * TAU, r = .86 + .12 * Math.abs(Math.cos(a * 6)); return [Math.cos(a) * r, Math.sin(a) * r]; }),
    octagon: () => Array.from({ length: 8 }, (_, i) => { const a = (i + .5) / 8 * TAU; return [Math.cos(a), Math.sin(a)]; }).reduce((s, p, i, A) => { const q = A[(i + 1) % 8]; for (let k = 0; k < 5; k++) s.push([lerp(p[0], q[0], k / 5), lerp(p[1], q[1], k / 5)]); return s; }, []),
    flower: () => Array.from({ length: 100 }, (_, i) => { const a = i / 100 * TAU, r = .7 + .28 * Math.abs(Math.cos(a * 2.5 + PI / 4)); return [Math.cos(a) * r, Math.sin(a) * r]; }),
    star: (n = 5, k = .45) => Array.from({ length: n * 2 }, (_, i) => { const a = i / n * PI + PI / 2, r = i % 2 ? k : 1; return [Math.cos(a) * r, Math.sin(a) * r]; })
  };
  const size = (P, s, x = 0, y = 0) => P.map(p => [p[0] * s + x, p[1] * s + y]);
  // single pieces, about one unit long, pointing along +y
  const leafK = (col, vein, W = .3, bend = .25) => { const K = kit(); K.sheet(6, 10, (u, v) => { const x = (u - .5) * 2, w = W * Math.pow(Math.sin(PI * Math.pow(v, .72)), .85); return [x * w, v, Math.abs(x) * w * .45 - bend * v * v + .03]; }, (u, v) => mix(col, vein, Math.abs(u - .5) < .09 ? .75 : .12 * Math.abs(Math.sin(v * 22 + Math.abs(u - .5) * 9))), 0, false); K.tube([[0, -.18, 0], [0, 0, .02], [0, .3, .01]], i => .014 * (1 - i * .6), vein, 0, 5); return K; };
  // a petal; k: how round its tip is (about 5) or how pointed (about 1.5)
  const petalK = (col, W = .42, cup = .3, k = 5) => { const K = kit(), white = lum(col) > .72; K.sheet(8, 10, (u, v) => { const x = (u - .5) * 2, t = Math.sin(v * PI / 2), w = W * Math.pow(t, .6) * Math.sqrt(Math.max(0, 1 - Math.pow(t, k))); return [x * w, t - .05 * x * x * t, cup * (x * x * .3 * (w / W) + t * t * .42 - .3 * Math.pow(t, 7)) + .02 * Math.sin(u * 13) * t * t * (W > .3 ? 1 : 0)]; }, (u, v) => white ? mix('#E9E2CF', col, .35 + .65 * Math.min(1, v * 2)) : mix(mix(col, '#FFFFFF', .28), col, .25 + .75 * v), white ? 0 : 2, false); return K; };
  const heartK = col => { const K = kit(); K.plate(size(SHAPE.heart(), .5), -.08, .1, col, 4, { e: .08, dome: .05 }); return K; };
  const starK = col => { const K = kit(); K.plate(size(SHAPE.star(), .5), -.06, .05, col, 1, { e: .035, dome: .1 }); return K; };
  // a butterfly's right wing and its body
  const wingK = (c1, c2) => { const K = kit(), W = (t, big) => { const a = lerp(-.25, 1.25, t), r = big ? Math.pow(Math.sin(PI * clamp((a + .25) / 1.5, 0, 1)), .5) : 0; return [a, r]; }; [[.05, 1.25, .95, 1], [-1.15, .12, .68, -1]].forEach(([a0, a1, L]) => K.sheet(10, 6, (u, v) => { const a = lerp(a0, a1, u), r = v * L * (.35 + .65 * Math.pow(Math.sin(PI * u), .45)); return [Math.cos(a) * r, Math.sin(a) * r, .02 * Math.sin(v * 5)]; }, (u, v) => v > .86 ? c2 : v > .6 && v < .74 && Math.abs(u - .5) < .28 ? mix(c1, '#FFFFFF', .75) : mix(mix(c1, '#FFFFFF', .3), c1, v), 2, false)); return K; };
  const bugK = c => { const K = kit(); K.ball([0, 0, 0], [.045, .33, .045], c, 0, 10); K.ball([0, .34, 0], .06, c, 0, 8); [-1, 1].forEach(s => K.tube([[0, .36, 0], [s * .1, .55, .05], [s * .17, .66, .05]], .008, c, 0, 4)); return K; };
  const doveK = () => { const K = kit(), w = '#FFFFFF'; K.ball([0, 0, 0], [.17, .42, .16], w, 0, 18); K.ball([0, .46, .04], [.115, .13, .115], w, 0, 14); K.turn([[.035, 0], [0, .12]], [0, .57, .04], '#E9A06A', 0, 8, 1, p => [p[0], .57 + p[2] - 0, p[1] - .57 + .04]); [-1, 1].forEach(s => K.ball([s * .09, .5, .09], .017, '#2A2422', 4, 8)); K.sheet(8, 4, (u, v) => { const a = (u - .5) * 1.0 - PI / 2; return [Math.cos(a) * v * .5, -.3 + Math.sin(a) * v * .55, 0]; }, '#F4F1EC', 0, false); return K; };
  const dwingK = () => { const K = kit(); K.sheet(22, 5, (u, v) => { const L = 1.02 * u, b = .34 * (1 - u * .35), tip = .5 * Math.pow(1 - u * .82, .5) * (1 - .12 * Math.abs(Math.sin(u * PI * 7))); return [L, lerp(b * (1 - u) * .5 + .12 * Math.sin(u * PI) + .1, -tip * .62 + .22 * u, v), .1 * Math.sin(u * PI) - .04 * v]; }, (u, v) => mix('#FFFFFF', '#D9D5D2', v * .55), 0, false); return K; };

  // ---------- shaders ----------
  const COM = `#version 300 es
  precision highp float; precision highp sampler2DShadow;
  uniform vec3 uCP; uniform mat3 uCR; uniform vec2 uF, uSh; uniform float uT, uLs, uVg; uniform vec3 uLc, uLD, uLight, uAmb, uE0, uE1, uB0, uB1;
  vec4 proj(vec3 P){ vec3 q = transpose(uCR) * (P - uCP); float w = -q.z; return vec4(q.x * uF.x + uSh.x * w, q.y * uF.y + uSh.y * w, w * 1.002 - .2, w); }
  vec3 lpos(vec3 P){ P -= uLc; vec3 u = normalize(cross(vec3(0., 1., 0.), uLD)), v = cross(uLD, u); return vec3(dot(P, u), dot(P, v), -dot(P, uLD) * .5) / uLs; }
  vec3 gam(vec3 c){ return pow(max(c, 0.), vec3(1. / 2.2)); }
  vec3 outc(vec3 c){ vec3 h = .84 + .16 * (1. - exp(-(c - .84) / .16)); return gam(mix(c, h, step(.84, c))); }
  float hash(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  float fbm(vec2 p){ return noise(p) * .55 + noise(p * 2.1 + 3.) * .3 + noise(p * 4.3 + 7.) * .15; }
  float lamp(vec3 d, vec3 f, vec2 h, float s){ vec3 u = normalize(cross(vec3(0., 1., 0.), f)), v = cross(f, u); float z = dot(d, f); if (z < .05) return 0.; vec2 e = 1. - smoothstep(h - s, h + s, abs(vec2(dot(d, u), dot(d, v)) / z)); return e.x * e.y; }
  vec3 studio(vec3 d, float r){ vec3 c = mix(uE0, uE1 * .8, smoothstep(-.7, .95, d.y + .2 * d.z + .18 * d.x)); c *= 1. - .7 * exp(-pow((d.y + .12 + .25 * d.x) * (5. - 3.5 * min(r * 2., 1.)), 2.)) * smoothstep(-.4, .5, d.z); float k = 1. / (1. + r * 1.6); return c + uLight * k * (2.6 * lamp(d, normalize(vec3(-.55, .75, .72)), vec2(.62, .34), .04 + r) + 1.6 * lamp(d, normalize(vec3(.95, .1, .5)), vec2(.1, .9), .03 + r) + .9 * lamp(d, normalize(vec3(-.98, -.25, .45)), vec2(.07, .8), .03 + r)); }
  float vig(vec2 q){ return 1. - uVg * smoothstep(.35, 1.35, length(q)); }
  `;
  const MV = `layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec3 c; layout(location=3) in float m; layout(location=4) in vec2 t; uniform mat3 uR; uniform vec3 uO; uniform float uSc, uLt; out vec3 W, N, C, L; out vec2 U; flat out float Mt;
  void main(){ L = p; W = uR * (p * uSc) + uO; N = uR * n; C = c; Mt = m; U = t; if (uLt > .5) gl_Position = vec4(lpos(W), 1.); else gl_Position = proj(W); }`;
  const SRC = {
    bg: [`#version 300 es
    out vec2 v; void main(){ v = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.); gl_Position = vec4(v, 0., 1.); }`, COM + `in vec2 v; out vec4 o; void main(){ vec3 c = mix(uB1, uB0, smoothstep(-.9, .9, v.y)); o = vec4(gam(c * vig(v)) + (hash(v * 517.) - .5) * .008, 1.); }`],
    mesh: [COM + MV, COM + `in vec3 W, N, C, L; in vec2 U; flat in float Mt; out vec4 o; uniform sampler2DShadow uSm; uniform sampler2D uTx; uniform float uHas, uGlow, uP, uAl, uShd; uniform vec3 uTint, uPt, uPc, uIn; uniform vec2 uVp; uniform float uPk;
    float sha(vec3 P, vec3 n){ vec3 l = lpos(P + n * .015 * uLs * .3) * .5 + .5; if (l.x < 0. || l.y < 0. || l.x > 1. || l.y > 1.) return 1.; float s = 0., e = 1.6 / 1024., b = Mt > 15.5 && Mt < 16.5 ? 2.6 : 1.; e *= b; for (int i = 0; i < 8; i++) { float a = float(i) * 2.4 + 1., r = sqrt(float(i) + .5) * .62; s += texture(uSm, l + vec3(cos(a) * r * e * 1.6, sin(a) * r * e * 1.6, -.0016)); } return s / 8.; }
    vec3 metal(vec3 t, vec3 n, vec3 V, float r, float s, vec3 lit){ float f = pow(1. - max(dot(n, V), 0.), 5.); return studio(reflect(-V, n), r) * (t + (1. - t) * f * .7) * mix(.45, 1., s) + t * lit * .16; }
    void main(){ vec3 n = normalize(N), V = normalize(uCP - W), a = C * uTint, c; if (dot(n, V) < 0.) n = -n; float s = sha(W, n), nl = dot(n, uLD), w = clamp(nl * .82 + .18, 0., 1.), nv = max(dot(n, V), 0.); vec3 H = normalize(uLD + V); float nh = max(dot(n, H), 0.);
      vec3 pd = uPt - W; vec3 pl = uPc * (max(dot(n, normalize(pd)), 0.) * .8 + .2) / (1. + dot(pd, pd) * uPk), lit = uAmb * (.9 + .1 * n.y) + uLight * w * s + pl; float al = uAl;
      if (Mt < .5) c = a * lit * (.985 + .03 * noise(L.xy * 70. + L.z * 40.));
      else if (Mt < 1.5) c = metal(a, n, V, .04, s, lit);
      else if (Mt < 2.5) c = a * lit * .86 + (a * .65 + .12) * uLight * (pow(nh, 14.) * .5 + pow(nh, 60.) * .25) * s + a * studio(reflect(-V, n), .5) * .16 + (a * .5 + .05) * pow(1. - nv, 3.) * uAmb;
      else if (Mt < 3.5) { float f = pow(1. - nv, 2.2), g = .86 + .28 * noise(L.xy * 95. + L.z * 60.); c = a * lit * .74 * g + a * (uLight * (.35 + .65 * s) * .9 + pl) * f * 1.25 + a * a * .05; }
      else if (Mt < 4.5) { vec3 m = n; float e = 0.; if (uHas > .5 && U.x >= 0.) { float d = .006; e = texture(uTx, U).r; vec2 g = vec2(texture(uTx, U + vec2(d, 0.)).r - texture(uTx, U - vec2(d, 0.)).r, texture(uTx, U + vec2(0., d)).r - texture(uTx, U - vec2(0., d)).r); vec3 x = normalize(dFdx(W) * dFdy(U.y) - dFdy(W) * dFdx(U.y)), y = normalize(cross(n, x)); x *= sign(dFdx(U.x) * dFdy(U.y) - dFdy(U.x) * dFdx(U.y)); y = cross(n, x); m = normalize(n - (x * g.x + y * g.y) * .9); }
        float l2 = clamp(dot(m, uLD) * .75 + .25, 0., 1.); vec3 h2 = H; float q = max(dot(m, h2), 0.); c = a * (uAmb + uLight * l2 * s + pl) * (1. + .12 * e) + a * a * .12 + uLight * (pow(q, 38.) * .34 + pow(q, 9.) * .08 * a) * mix(.3, 1., s) + studio(reflect(-V, m), .12) * (.035 + .2 * pow(1. - nv, 4.)); }
      else if (Mt < 5.5) c = a * uGlow;
      else if (Mt < 6.5) { vec4 t = texture(uTx, U); c = t.rgb * t.rgb * uTint * mix(lit, uAmb + uLight * .8 + pl, uP) * (.985 + .03 * noise(L.xy * 70.)); c += uIn * t.rgb; }
      else if (Mt < 7.5) { vec3 R = reflect(-V, n); vec3 ir = .5 + .5 * cos(6.283 * (nv * 1.1 + vec3(0., .33, .67)) + 1.2); c = a * lit * .85 + ir * .1 + studio(R, .18) * .22 + uLight * pow(nh, 70.) * .9 + uIn; }
      else if (Mt < 8.5) { float g = fbm(vec2(L.x * 16. + 2. * noise(L.xy * 2.), L.y * 1.6 + L.z)) + .35 * noise(vec2(L.x * 120., L.y * 5.)); c = a * (.66 + .5 * g) * lit + uLight * pow(nh, 30.) * .09 * s; }
      else if (Mt < 9.5) { vec3 r = studio(reflect(-V, n), .02); float f = .05 + .7 * pow(1. - nv, 4.); c = r * f + a * .06; al *= clamp(f + .06 + dot(r, vec3(.3)) * f, 0., 1.); }
      else if (Mt < 10.5) { vec4 t = texture(uTx, U); if (t.a < .03) discard; al *= t.a; vec3 q = t.rgb / max(t.a, .01); c = q * q * uTint * mix(vec3(1.), lit, .55); }
      else if (Mt < 11.5) { float d = texture(uTx, U).r, e = .004, on = smoothstep(0., .25, uP * 1.35 - .3 * noise(L.xy * 9.) - clamp(mix(U.x, 1. - U.x, uIn.x), 0., 1.) * .8); vec2 g = vec2(texture(uTx, U + vec2(e, 0.)).r - texture(uTx, U - vec2(e, 0.)).r, texture(uTx, U + vec2(0., e)).r - texture(uTx, U - vec2(0., e)).r) * on * step(0., U.x); vec2 q = L.xz * vec2(1.2, 5.) + .7 * vec2(fbm(L.xz * 1.5), fbm(L.xz * 1.1 + 5.)) ; float rp = cos((q.y + q.x * .6) * 9.) * .12 * (1. - d * on * step(0., U.x)), fd = smoothstep(9., 3., length(W - uCP)); vec3 m = normalize(n + vec3(g.x * 1.6, 0., -g.y * 1.6) + vec3(.1, 0., 1.) * rp * fd);
        float l2 = clamp(dot(m, uLD), 0., 1.); c = a * (uAmb + uLight * l2 * s * 1.25) * (.94 + .1 * hash(floor(L.xz * 330.)) * fd + .06 * noise(L.xz * 40.)); c = mix(c, c * vec3(.3, .24, .2), d * on * step(0., U.x) * .8); c = mix(c, uB1, smoothstep(5., 16., length(W - uCP)) * .85); }
      else if (Mt < 12.5) { vec2 q = W.xz; vec3 m = normalize(vec3(noise(q * vec2(2.2, 5.) + vec2(uT * .3, uT * .5)) - .5 + .5 * (noise(q * vec2(6., 15.) - uT * .8) - .5), 7., noise(q * vec2(2.5, 6.) - vec2(uT * .25, 0.)) - .5)); vec3 R = reflect(-V, m); float f = .08 + .85 * pow(1. - max(dot(m, V), 0.), 4.); vec3 pdir = normalize(uPt - W); c = mix(a, uB1 * 1.15, f) + uPc * (pow(max(dot(R, pdir), 0.), 260.) * 2.4 + pow(max(dot(R, pdir), 0.), 22.) * .16); }
      else if (Mt < 13.5) { float f = texture(uTx, U).r, ice = fbm(U * vec2(7., 12.)) * .4 + .6, r = length((U - vec2(.5, .52)) * vec2(1., 1.5)) - .25 * (fbm(U * 5.) - .5), k = smoothstep(uP * 1.5 - .22, uP * 1.5 + .02, r + .02); vec3 t = a * (uAmb * 1.1 + uLight * .55) * (.88 + .16 * ice) + .22 * f; float g = texture(uTx, U + .004).r - f; t += g * .3; al *= (.66 + .22 * ice + .2 * f) * k; float edge = smoothstep(.0, .5, k) * smoothstep(1., .5, k); t += edge * .25; c = t; float tx = texture(uTx, U).g; c = mix(c, uIn, tx * .92); al = max(al, tx * k); }
      else if (Mt < 14.5) { float b = .5 + .5 * sin(U.y * 34. + 2. * noise(U * 6.)); c = mix(a, mix(a, vec3(1.), .5), b * .4) * lit * .95 + uLight * (pow(nh, 24.) * .2) * s + studio(reflect(-V, n), .3) * .08; }
      else if (Mt < 16.5) { c = a * mix(uShd, 1., s) + a * pl; c *= vig(gl_FragCoord.xy / uVp * 2. - 1.); if (uP > .01) { vec2 q = W.xz * 1.7; float k = 0.; for (int i = 0; i < 3; i++) { float f = float(i); q += .35 * vec2(sin(q.y * 1.7 + uT * .7 + f), cos(q.x * 1.5 - uT * .5 + f)); k += 1. / max(.12, abs(sin(q.x * 1.6 + q.y))); } c += a * smoothstep(4., 18., k) * .22 * uP * s; } o = vec4(gam(c), 1.); return; }
      else if (Mt < 17.5) { vec3 d = normalize(W - uPt); vec2 g = d.xy / max(-d.z, .05); float gl = length(g) + .001; g *= atan(gl) / gl * 6.4; g.x += .5 * mod(floor(g.y), 2.); vec2 q = fract(g) - .5; float aa = atan(q.y, q.x), r = length(q) * (1. + .34 * cos(aa * 8.)), st = .8 * smoothstep(.2, .12, r) + .28 * smoothstep(.035, .0, abs(length(q) - .3)) + .5 * smoothstep(.07, .04, length(fract(g + .5) - .5)), fall = 1. / (1. + dot(pd, pd) * .13); c = a * uAmb + uPc * a * 1.2 * fall * .35 + uPc * st * fall * .34; c *= .9 + .2 * fbm(W.xy * 3.); }
      else if (Mt < 18.5) { float g = texture(uTx, U).r, d = .003, e = texture(uTx, U + vec2(d, -d)).r - texture(uTx, U - vec2(d, -d)).r; vec3 wv = a * lit * (.84 + .16 * sin(L.x * 420.) * sin(L.y * 420.) + .1 * noise(L.xy * 50.)); c = mix(wv, metal(uIn, normalize(n + vec3(-e, e, 0.) * .5), V, .16, s, lit), g); }
      else if (Mt < 19.5) { float k = fbm(L.xy * 3.2 + L.z * 2.) , cr = 0.; for (int i = 0; i < 9; i++) { float f = float(i); vec3 q = normalize(vec3(hash(vec2(f, 1.)) - .5, hash(vec2(f, 2.)) - .5, .25 + hash(vec2(f, 3.)) * .4)); float r = length(normalize(L) - q) / (.1 + .17 * hash(vec2(f, 4.))); cr += smoothstep(1., .75, r) * .12 - smoothstep(.16, 0., abs(r - 1.)) * .1; } float l = smoothstep(-.05, .55, dot(n, uIn)); c = a * (l * (1.05 - .34 * k - cr) + .01) * uGlow; }
      else if (Mt < 20.5) { float f = texture(uTx, U).r; al *= f; c = a * uGlow; if (f < .02) discard; }
      else { float g = texture(uTx, U).r, d = .003; vec2 e = vec2(texture(uTx, U + vec2(d, 0.)).r - texture(uTx, U - vec2(d, 0.)).r, texture(uTx, U + vec2(0., d)).r - texture(uTx, U - vec2(0., d)).r); vec3 x = normalize(cross(vec3(0., 1., 0.), n)), y = cross(n, x); c = metal(a, normalize(n - (x * e.x + y * e.y) * .9), V, .14, s, lit); c = mix(c, a * a * .1, g * .72); }
      vec3 q = outc(c); o = vec4(q * al, al); }`],
    dep: [COM + MV, `#version 300 es
    precision lowp float; void main(){}`],
    cut: [COM + MV, `#version 300 es
    precision highp float; in vec2 U; uniform sampler2D uTx; void main(){ if (texture(uTx, U).a < .4) discard; }`],
    dot: [COM + `layout(location=0) in vec4 a; layout(location=1) in vec4 b; out vec2 v; out vec4 c; void main(){ v = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; c = b; vec4 q = proj(a.xyz); q.xy += v * a.w * uF; gl_Position = q; }`, `#version 300 es
    precision highp float; in vec2 v; in vec4 c; out vec4 o; void main(){ float r = length(v), a = pow(max(0., 1. - r), 2.2) + (c.a > .5 ? smoothstep(.7, .3, r) : 0.); a = min(a, 1.); o = vec4(c.rgb * a, c.a > .5 ? a * (c.a - .5) * 2. * max(c.r, max(c.g, c.b)) : 0.); }`]
  };

  // a scene only compiles the materials it shows: the whole list takes seconds on some Windows drivers
  function sources(used) { const P = SRC.mesh[1].split(/\n {6}(?=if \(Mt <|else )/), end = P[P.length - 1].search(/\n {6}vec3 q = outc/), tail = P[P.length - 1].slice(end); P[P.length - 1] = P[P.length - 1].slice(0, end); const L = P.slice(1).map(x => { const m = x.match(/^(?:else )?if \(Mt < ([\d.]+)\)/); return m ? [Math.floor(+m[1]), m[0].replace('else ', ''), x.slice(m[0].length)] : [21, '', x.slice(5)]; }).filter(x => used.has(x[0]));
    return Object.assign({}, SRC, { mesh: [SRC.mesh[0], P[0] + L.map((x, i) => `\n      ${i ? 'else ' : ''}${i < L.length - 1 ? x[1] : ''}${i === L.length - 1 ? ' {' + x[2] + '}' : x[2]}`).join('') + tail] }); }

  // ---------- drawing on paper ----------
  const paint = (w, h, f, bg) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); } g.textAlign = 'center'; g.textBaseline = 'middle'; f(g, w, h); return c; };
  function text(g, t, x, y, s, max, font, w = '') { do { g.font = `${w} ${s}px "${font}", "Aref Ruqaa", serif`; s -= 2; } while (s > 12 && g.measureText(t).width > max); g.fillText(t, x, y); return s; }
  // a picture that fills the sheet, cropped around pos
  function cover(g, im, w, h, px = .5, py = .5) { if (!im) return; const k = Math.max(w / im.naturalWidth, h / im.naturalHeight), W = im.naturalWidth * k, H = im.naturalHeight * k; g.drawImage(im, (w - W) * px, (h - H) * py, W, H); }
  const image = src => src ? new Promise(r => { const i = new Image(); if (/^https?:/.test(src) && src.indexOf(location.origin) !== 0) i.crossOrigin = 'anonymous'; i.onload = () => r(i); i.onerror = () => r(null); i.src = src; setTimeout(() => r(i.complete && i.naturalWidth ? i : null), 2500); }) : Promise.resolve(null);

  // things that fly out. u: seconds since they left
  function burst(f, kind, n, u, from, o = {}) {
    if (u <= 0 || f.rm || u > 4) return; const r = rng(91 + n), fly = /dove|butter/.test(kind), sc = o.s || 1;
    for (let i = 0; i < n; i++) { const a = r() * TAU, k = .5 + r(), d = r() * (fly ? .85 : .35), q = Math.max(0, u - d), b = r(), z = r(); if (q <= 0) { continue; }
      if (fly) { const s = kind === 'doves' ? .46 : .24, t = q * (.8 + .5 * k), X = Math.cos(a) * t * (.75 + .3 * t) * sc, Y = (t * (.9 + .5 * b) + .25 * Math.sin(t * 3 + a)) * sc, Z = (z - .25) * 1.7 * t * sc, P = [from[0] + X, from[1] + Y, from[2] + Z], grow = Math.min(1, q * 2.4) * s * (.75 + .5 * b) * sc, fl = Math.sin(f.t * (kind === 'doves' ? 13 : 19) + a * 3), R = mul(rz(-Math.cos(a) * .7), mul(rx(kind === 'doves' ? -.45 : -.6), ry(Math.cos(a) * .6)));
        f.add(kind === 'doves' ? 'dove' : 'bug', P, R, { s: grow }); [1, -1].forEach(m => { const w = mul(R, mul(ry(m > 0 ? -fl * .95 : PI + fl * .95), ID)); f.add(kind === 'doves' ? 'dwing' : 'wing', P.map((x, j) => x + app(R, [m * .1, .1, .06])[j] * grow * (kind === 'doves' ? 1 : .3)), w, { s: grow * 1.1 }); }); }
      else { const v = (1.1 + 1.6 * b) * sc, e = 1 - Math.exp(-q * 1.7), P = [from[0] + Math.cos(a) * v * e * .95, from[1] + Math.sin(a) * v * e + .5 * e - q * q * .17, from[2] + (z * 1.5 - .1) * e * sc], S = (kind === 'gold' ? .035 + .05 * b : kind === 'stars' ? .05 + .09 * b : .1 + .13 * b) * Math.min(1, q * 5) * Math.max(0, 1 - Math.max(0, q - 1.7) * .8) * sc; if (S <= .002) continue;
        if (kind === 'gold') f.dot(P, S * 1.6, f.e.spark, .25 + .5 * Math.sin(f.t * 8 + a * 9) ** 2, f.e.dark ? 0 : .9); else f.add({ petals: 'petal', hearts: 'heart', stars: 'star', leaves: 'leaf', jasmine: 'jas' }[kind] || 'petal', P, mul(rz(a + q * (b - .5) * 5), mul(rx(q * 3 * k + a), ry(q * 2.2 * b))), { s: S }); } }
  }
  function flyers(G, e, kind) { const p = e.p, a = p.accent;
    ({ petals: () => { G.petal = petalK(e.petal || mix(a, '#FFFFFF', .35)); }, jasmine: () => { G.jas = petalK('#FFFDF4', .3); }, leaves: () => { G.leaf = leafK(e.leaf || a, mix(e.leaf || a, '#FFFFFF', .4)); }, hearts: () => { G.heart = heartK(a); }, stars: () => { G.star = starK(e.gold); }, doves: () => { G.dove = doveK(); G.dwing = dwingK(); }, butterflies: () => { G.wing = wingK(a, mix(a, '#1A1014', .65)); G.bug = bugK('#33281F'); } }[kind] || (() => {}))(); }

  // ---------- the stage ----------
  const CSS = `.op3{overflow:hidden}.op3 .g3{position:absolute;inset:0}.op3 .g3 canvas{opacity:0;transition:opacity .45s}.op3 .g3 canvas[data-ready]{opacity:1}
  .op.op3>.to,.op.op3>.hint{position:absolute;z-index:2;width:max-content;max-width:84%;inset-inline:0;margin-inline:auto;padding:7px 20px;border-radius:99px;background:var(--pc);color:var(--pi)!important;box-shadow:0 10px 18px -10px rgba(30,20,15,.55);font-size:16px;transition:opacity .35s}
  .op.op3>.to{top:7%;bottom:auto}.op.op3>.hint{top:auto;bottom:10%;opacity:1}.op.op3.go>.to,.op.op3.go>.hint{opacity:0;animation:none}
  .op3 .g3-n{position:absolute;z-index:2;inset:auto 0 19%;text-align:center;color:var(--nc);opacity:0;translate:0 14px;transition:opacity .8s .55s,translate .9s .55s;pointer-events:none;text-shadow:0 0 18px var(--nb),0 0 6px var(--nb)}
  .op3 .g3-n .nm{font-family:var(--fs,var(--fd));font-size:min(13cqmin,64px);font-size:min(13vmin,64px);line-height:1.3}.op3 .g3-n small{display:block;font-size:16px;direction:ltr}.op3w .g3-n{bottom:13%}.op3 .g3-n.up{inset:15% 0 auto}.op3 .g3-n:is(.low,.up):before{content:'';position:absolute;z-index:-1;inset:-34px 6%;background:radial-gradient(closest-side,var(--nb) 35%,transparent);opacity:.8}.op3 .g3-n.on,.op3.go .g3-n{opacity:1;translate:0 0}
  .op3.go .g3-n.on{opacity:0;transition:opacity .5s .7s}.op3 .g3-n.hide{width:1px;height:1px;overflow:hidden;clip-path:inset(50%);inset:0}
  @media(max-height:520px){.op.op3>.to{top:3%}.op.op3>.hint{bottom:4%}.op3w .g3-n{bottom:8%}.op3w .g3-n.on{bottom:18%}.op3 .g3-n .nm{font-size:min(15vmin,44px)}}`;
  const SCN = {};
  const ready = list => Promise.race([Promise.all(list.map(([f, t]) => document.fonts.load(f, t))), new Promise(r => setTimeout(r, 1500))]).catch(() => {});

  function build(type, d, p, o, to, hint, v) {
    const make = SCN[type]; if (!make || !SC.supported()) return 0;
    if (!document.getElementById('waad-open3d-css')) { const s = document.createElement('style'); s.id = 'waad-open3d-css'; s.textContent = CSS; document.head.appendChild(s); }
    const plain = s => { const x = document.createElement('div'); x.innerHTML = s || ''; return x.textContent.replace(/\s+/g, ' ').trim(); }, names = plain(o.names).replace(/ ?& ?/, ' & '), dark = lum(p.bg) < .18, ar = /[؀-ۿ]/.test(names);
    const e = { p, o, v: v || {}, tpl: o.tpl || {}, names, pair: names.includes('&'), mono: plain(o.mono), date: o.date || '', to: plain(o.to), ar, dark, L: (a, b) => ar ? a : b, mix, lum, gold: mix(p.accent, '#E6BC68', .62), spark: lin(mix(p.accent, '#FFD98A', .6)), font: 'Aref Ruqaa', body: 'Tajawal', kick: 0 };
    e.kick = e.L(e.pair ? 'دعوة زفاف' : 'دعوة خاصة', e.pair ? 'Wedding invitation' : 'You are invited'); e.paper = p.card || '#FBF6EE'; e.ink = p.ink; if (lum(e.paper) < .2) { e.paperL = mix(e.paper, '#FFFFFF', .03); } else e.paperL = e.paper;
    const s = make(e); d.classList.remove('op-' + type); /* the flat version's rules do not apply */ d.classList.add('op3'); d.style.setProperty('--pc', e.paper); d.style.setProperty('--pi', p.ink); d.style.setProperty('--nc', s.nameColor || p.ink); d.style.setProperty('--nb', s.nameBack || p.bg); if (s.page) d.style.background = s.page;
    d.innerHTML = `<div class="g3"></div>${to}<div class="g3-n ${s.names || 'hide'}"><div class="nm">${o.names}</div>${o.date ? `<small>${o.date}</small>` : ''}</div>${hint.replace('اضغطوا لفتح الدعوة', (v && v.hint) || 'اضغطوا لفتح الدعوة')}`;
    const host = d.querySelector('.g3');
    requestAnimationFrame(() => { d.classList.toggle('op3w', d.clientWidth > d.clientHeight * 1.05); const st = getComputedStyle(d), ff = k => (st.getPropertyValue(k) || '').split(',')[0].replace(/["']/g, '').trim(); e.font = ff('--fs') || ff('--fd') || e.font; e.body = (st.fontFamily || '').split(',')[0].replace(/["']/g, '').trim() || e.body;
      const im = s.images ? s.images(e) : {}, K = Object.keys(im); Promise.all([ready([[`40px "${e.font}"`, names + e.mono], [`400 30px "${e.body}"`, e.kick + '0'], ['700 40px Amiri', '١٢']]), ...K.map(k => image(im[k]))]).then(([, ...r]) => { e.img = {}; K.forEach((k, i) => { e.img[k] = r[i]; }); if (host.isConnected) run(host, d, e, s); }); });
    return s.wait || 2800;
  }

  function run(host, d, e, s) {
    let gl, PR, G, TX, dots, db, sm, fb, t0 = 0, last = 0, DY = {}; const small = matchMedia('(pointer:coarse)').matches || innerWidth < 600, SM = small ? 1024 : 1536, Z = Object.assign({ light: [.6, .585, .56], amb: [.46, .455, .46], ld: [-.5, .75, 1.1], ls: 3, lc: [0, 0, 0], shd: e.dark ? .45 : .66, vg: e.dark ? .3 : .1, e0: [.13, .1, .08], e1: [.72, .69, .65] }, s.set ? s.set(e) : {});
    const M = {}, T = {}, used = new Set(s.mats || []); if (s.burst) flyers(M, e, s.burst[0]); s.build(M, e, T); Object.keys(M).forEach(k => { const v = M[k].v; for (let i = 9; i < v.length; i += 12) used.add(v[i]); });
    function init(g, programs) {
      gl = g; PR = programs; G = {}; TX = {}; DY = {}; Object.keys(M).forEach(k => { G[k] = SC.upload(gl, M[k], [3, 3, 3, 1, 2]); });
      const par = (k, v) => gl.texParameteri(gl.TEXTURE_2D, k, v), an = gl.getExtension('EXT_texture_filter_anisotropic'); Object.keys(T).forEach(k => { const t = TX[k] = gl.createTexture(), src = T[k].c || T[k]; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); par(gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const w = T[k].rep ? gl.REPEAT : gl.CLAMP_TO_EDGE; par(gl.TEXTURE_WRAP_S, w); par(gl.TEXTURE_WRAP_T, w); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8); });
      dots = gl.createVertexArray(); db = gl.createBuffer(); gl.bindVertexArray(dots); gl.bindBuffer(gl.ARRAY_BUFFER, db); [0, 1].forEach(i => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16); gl.vertexAttribDivisor(i, 1); }); gl.bindVertexArray(null);
      sm = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, sm); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SM, SM); par(gl.TEXTURE_MIN_FILTER, gl.LINEAR); par(gl.TEXTURE_MAG_FILTER, gl.LINEAR); par(gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); par(gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); par(gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); par(gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
      fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, sm, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    // a mesh that changes shape: built again every frame into the same buffers
    function dyn(name, k) { let q = DY[name]; if (!q) { q = DY[name] = { va: gl.createVertexArray(), b: gl.createBuffer(), i: gl.createBuffer() }; gl.bindVertexArray(q.va); gl.bindBuffer(gl.ARRAY_BUFFER, q.b); let at = 0; [3, 3, 3, 1, 2].forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 48, at); at += n * 4; }); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, q.i); gl.bindVertexArray(null); G[name] = q; } gl.bindVertexArray(q.va); gl.bindBuffer(gl.ARRAY_BUFFER, q.b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(k.v), gl.DYNAMIC_DRAW); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(k.ix), gl.DYNAMIC_DRAW); gl.bindVertexArray(null); q.n = k.ix.length; }
    const f = { e, rm: SC.RM(), E: ease, lerp, clamp, rx, ry, rz, mul, app, ID, dyn, cam: { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, dist: 8, hv: .3, sx: 0, sy: 0 }, pt: [0, 0, 0], pc: [0, 0, 0], pk: .5, A: [], D: [],
      add(k, O, R, q) { f.A.push([k, R || ID, O || [0, 0, 0], q || {}]); }, dot(P, s, c, k = 1, a = 0) { f.D.push(P[0], P[1], P[2], s, c[0] * k, c[1] * k, c[2] * k, a ? .5 + a * .5 : 0); }, burst(k, n, u, from, q) { burst(f, k, n, u, from, q); },
      fit: (w, h) => Math.max(w / (f.cam.hv * f.asp), h / f.cam.hv), to(a, b, t) { const c = {}; for (const k in a) c[k] = lerp(a[k], b[k] == null ? a[k] : b[k], t); return c; } };
    function draw(now, { W, H, px, py, rm }) {
      const t = now / 1000; if (d.classList.contains('go') && !t0) t0 = t; f.dt = Math.min(.05, last ? t - last : .016); last = t; f.t = rm ? 1.3 : t % 3000; f.u = t0 && !rm ? (t - t0) * (d.pace || 1) : 0; f.rm = rm; f.asp = W / H; f.wide = f.asp > 1.05; f.A.length = f.D.length = 0; s.tick(f);
      const c = f.cam, CR = mul(ry(c.yaw + px * .12), rx(-(c.pitch - py * .07))), off = app(CR, [0, 0, c.dist]), CP = [c.x + off[0], c.y + off[1], c.z + off[2]], fy = 1 / c.hv, ld = unit(Z.ld), b0 = lin(f.b0 || s.b0 || e.p.bg), b1 = lin(f.b1 || s.b1 || f.b0 || s.b0 || e.p.bg);
      const use = k => { const { p, u } = PR[k]; gl.useProgram(p); const f3 = (n, v) => u[n] && gl.uniform3fv(u[n], v), f1 = (n, v) => u[n] && gl.uniform1f(u[n], v); f3('uCP', CP); if (u.uCR) gl.uniformMatrix3fv(u.uCR, false, CR); if (u.uF) gl.uniform2f(u.uF, fy / f.asp, fy); if (u.uSh) gl.uniform2f(u.uSh, c.sx, c.sy); f1('uT', f.t); f1('uLs', Z.ls); f3('uLc', Z.lc); f3('uLD', ld); f3('uLight', f.light || Z.light); f3('uAmb', f.amb || Z.amb); f3('uE0', Z.e0); f3('uE1', Z.e1); f3('uB0', b0); f3('uB1', b1); f1('uVg', Z.vg); f1('uShd', Z.shd); f3('uPt', f.pt); f3('uPc', f.pc); f1('uPk', f.pk); if (u.uVp) gl.uniform2f(u.uVp, W, H); f1('uLt', /dep|cut/.test(k) ? 1 : 0); if (u.uSm) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, sm); gl.uniform1i(u.uSm, 1); } return u; };
      const part = (u, [k, R, O, q]) => { const g = G[k]; if (!g || q.hide) return; gl.uniformMatrix3fv(u.uR, false, R); gl.uniform3fv(u.uO, O); gl.uniform1f(u.uSc, q.s == null ? 1 : q.s); if (u.uTint) { gl.uniform3fv(u.uTint, q.tint || [1, 1, 1]); gl.uniform1f(u.uGlow, q.glow == null ? 1 : q.glow); gl.uniform1f(u.uP, q.p || 0); gl.uniform1f(u.uAl, q.a == null ? 1 : q.a); gl.uniform3fv(u.uIn, q.in || [0, 0, 0]); gl.uniform1f(u.uHas, q.tex ? 1 : 0); } if (u.uTx) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TX[q.tex] || null); gl.uniform1i(u.uTx, 0); } gl.bindVertexArray(g.va); gl.drawElements(gl.TRIANGLES, g.n, gl.UNSIGNED_SHORT, 0); };
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, null); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, SM, SM); gl.clear(gl.DEPTH_BUFFER_BIT); let u = use('dep'); f.A.forEach(a => !a[3].ns && !a[3].blend && part(u, a)); if (f.A.some(a => a[3].cut)) { u = use('cut'); f.A.forEach(a => a[3].cut && part(u, a)); } gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H);
      use('bg'); gl.bindVertexArray(null); gl.depthMask(false); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthMask(true);
      u = use('mesh'); f.A.forEach(a => !a[3].blend && part(u, a)); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); f.A.forEach(a => a[3].blend && part(u, a));
      if (f.D.length) { use('dot'); gl.bindVertexArray(dots); gl.bindBuffer(gl.ARRAY_BUFFER, db); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(f.D), gl.DYNAMIC_DRAW); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, f.D.length / 8); } gl.disable(gl.BLEND); gl.depthMask(true); gl.bindVertexArray(null);
    }
    const st = SC.stage(host, {}, sources(used), init, draw); if (!st.ok) d.querySelector('.g3-n').className = 'g3-n on'; d._g3 = { st, jump(x) { t0 = performance.now() / 1000 - x; } };
  }
  window.WaadOpen3D = { build, has: t => !!SCN[t] && SC.supported(), scenes: SCN, kit, SHAPE, size, leafK, petalK, heartK, starK, paint, text, cover, rng, mix, lum, unit, cross };
})();
