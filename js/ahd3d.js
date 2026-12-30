/* Waad — the real-time scene of «ahd»: a heart-shaped love lock on the railing of a bridge over a river. Each half of the heart
   carries one name; a key on a ribbon opens it, roses bloom inside, it closes again and the key is thrown in the water.
   Plain WebGL2 on the stage of scene3d.js; every part is modelled here in code, no downloaded files.
   Units: the heart is about 1.9 wide around the origin and hangs from the railing at y = 1.2; one unit is 8 cm, so the deck lies
   at y = -11.3, people are 21 tall, and the river runs at y = -44 on the far side of the railing (z < 0). */
(function () {
  'use strict';
  const SC = window.WaadScene, CN = window.WaadCine, { lin, mul, rx, ry, rz, app } = SC.m, { clamp, lerp } = SC, PI = Math.PI, TAU = PI * 2, WY = -44, DY = -11.3, WZ = -26, HR = 4.4;
  const rnd = s => () => (s = s * 16807 % 2147483647) / 2147483647, f1x = x => x.toFixed(3), sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const table = (T, u) => { const n = T.length - 1, x = clamp(u, 0, 1) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i, p = k => T[clamp(k, 0, n)], a = p(i - 1), b = p(i), c = p(i + 1), d = p(i + 2); return b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a))); };

  // ---------- modelling: position 3, normal 3, colour 3, material 1, place on the part 2 ----------
  // materials: 0 enamel, 1 satin, 2 matt, 3 metal, 4 petal, 5 ribbon, 6 veil, 7 painted lock, 8 planks, 9 leaf, 12 beaded metal, 14 lamp, 15 key plate
  function kit() {
    const v = [], ix = [], C = c => typeof c === 'string' ? lin(c) : c;
    return { v, ix,
      surf(P, nu, nw, col, m, flip) {
        const b = v.length / 12, e = 1e-3, f = flip ? -1 : 1;
        for (let i = 0; i <= nu; i++) for (let j = 0; j <= nw; j++) {
          const u = i / nu, w = j / nw, p = P(u, w), u0 = clamp(u, .004, .996), w0 = clamp(w, .002, .998), a = P(u0 + e, w0), a0 = P(u0 - e, w0), c = P(u0, w0 + e), c0 = P(u0, w0 - e), x = [0, 1, 2].map(k => a[k] - a0[k]), y = [0, 1, 2].map(k => c[k] - c0[k]);
          let n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]; const l = Math.hypot(...n) || 1; n = n.map(q => q / l * f);
          const k = C(typeof col === 'function' ? col(u, w) : col); v.push(...p, ...n, ...k, m, u, w);
        }
        for (let i = 0; i < nu; i++) for (let j = 0; j < nw; j++) { const k = b + i * (nw + 1) + j; ix.push(k, k + 1, k + nw + 1, k + 1, k + nw + 2, k + nw + 1); }
      },
      ball(o, r, col, m, n = 10) { this.surf((u, w) => { const a = u * PI, b = w * TAU; return [o[0] + r[0] * Math.sin(a) * Math.cos(b), o[1] + r[1] * Math.cos(a), o[2] + r[2] * Math.sin(a) * Math.sin(b)]; }, n, n * 2 - 4, col, m, 1); },
      loft(o, T, col, m, n = 14, w2 = 16) { const X = T.map(t => t[0]), Z = T.map(t => t[1]), Y = T.map(t => t[2]); this.surf((u, w) => { const a = w * TAU; return [o[0] + table(X, u) * Math.sin(a), o[1] + table(Y, u), o[2] + table(Z, u) * Math.cos(a)]; }, n, w2, col, m); },
      tube(P, r, col, m, n = 6, q = 3) { const X = P.map(p => p[0]), Y = P.map(p => p[1]), Z = P.map(p => p[2]), at = u => [table(X, u), table(Y, u), table(Z, u)]; this.surf((u, w) => { const p = at(u), q = at(Math.min(1, u + .01)), q0 = at(Math.max(0, u - .01)); let t = [0, 1, 2].map(k => q[k] - q0[k]); const l = Math.hypot(...t) || 1; t = t.map(x => x / l); const s = Math.abs(t[2]) < .9 ? [0, 0, 1] : [1, 0, 0]; let a = [t[1] * s[2] - t[2] * s[1], t[2] * s[0] - t[0] * s[2], t[0] * s[1] - t[1] * s[0]]; const k = Math.hypot(...a); a = a.map(x => x / k); const b = [t[1] * a[2] - t[2] * a[1], t[2] * a[0] - t[0] * a[2], t[0] * a[1] - t[1] * a[0]], R = typeof r === 'function' ? r(u) : r, c = Math.cos(w * TAU) * R, d = Math.sin(w * TAU) * R; return [0, 1, 2].map(i => p[i] + a[i] * c + b[i] * d); }, Math.max(1, (P.length - 1) * (P.length > 2 ? q : 1)), n, col, m, 1); } };
  }
  const part = f => { const K = kit(); f(K); return K; };
  // the outline of the heart; t = 0 is the notch, t = PI the point below, x >= 0 in between
  const heart = t => [.95 * Math.pow(Math.sin(t), 3), (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17 * .95 + .1];
  // the same outline in equal steps, for laying petals along it
  const EVEN = (() => { const n = 400, P = [], D = [0]; for (let i = 0; i <= n; i++) { const u = i / n * TAU, h = heart(u < PI ? u : TAU - u); P.push([(u < PI ? 1 : -1) * h[0], h[1]]); if (i) D.push(D[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); } return u => { const d = u * D[n]; let i = 0; while (i < n && D[i] < d) i++; return P[i]; }; })();
  const PX = .94, KY = -.12; // hinge of the halves, height of the keyhole

  function build(th) {
    const G = {}, c = th.c, r = rnd(31), g = c.gold;
    const FZ = r => r < .86 ? .2 + .1 * (1 - (r / .86) ** 2) : .2 + .055 * Math.sin((r - .86) / .14 * PI); // face of a half, from the middle to the edge
    // one half of the front: enamel, a beaded gold edge, the wall, the flat seam and the gold inside
    const half = s => part(K => {
      const at = (r, t, z) => { const h = heart(t); return [s * h[0] * r, h[1] * r, z]; }, F = s > 0;
      K.surf((u, w) => { const r = u * .86; return at(r, w * PI, FZ(r)); }, 16, 56, [1, 1, 1], 0, F); K.surf((u, w) => { const r = .86 + u * .14; return at(r, w * PI, FZ(r)); }, 8, 72, g, 12, F);
      K.surf((u, w) => at(1, w * PI, .2 * (1 - u)), 1, 72, g, 3, F); K.surf((u, w) => at(.8 * u, w * PI, .003), 6, 40, c.satin, 1, F); K.surf((u, w) => at(.8 + .2 * u, w * PI, .006), 1, 60, g, 12, F);
      K.surf((u, w) => { const y = lerp(heart(0)[1], heart(PI)[1], u), r = y > 0 ? y / heart(0)[1] : y / heart(PI)[1]; return [0, y, w * FZ(r)]; }, 24, 1, g, 3);
      K.surf((u, w) => { const a = w * PI, R = .165 * u; return [s * R * Math.sin(a), KY + R * Math.cos(a), .335 - .05 * u * u * u * u]; }, 8, 22, g, 15, F); K.surf((u, w) => { const a = w * PI, b = u * TAU, R = .165 + .017 * Math.cos(b); return [s * R * Math.sin(a), KY + R * Math.cos(a), .29 + .022 * Math.sin(b)]; }, 8, 22, g, 12);
      [.43, .21].forEach(y => K.tube([[s * (PX + .005), y - .07, -.004], [s * (PX + .005), y + .07, -.004]], .03, g, 3, 10)); // hinges
    });
    G.right = half(1); G.left = half(-1);
    G.back = part(K => {
      const at = (r, t, z) => { const h = heart(t - PI < 0 ? t : TAU - t); return [(t < PI ? 1 : -1) * h[0] * r, h[1] * r, z]; }, W = (P, n, col, m) => K.surf((u, w) => P(u, w * TAU), n, 120, col, m, 1);
      W((u, t) => at(.84 + .16 * u, t, -.002), 1, g, 12); W((u, t) => at(1, t, -.26 * u), 1, g, 3); W((u, t) => at(1 - u, t, -.26), 3, g, 3); W((u, t) => at(.84, t, -.21 * u), 2, c.satin, 1); W((u, t) => at(.84 * (1 - u), t, -.21 - .02 * Math.sin(u * PI)), 10, c.satin, 1);
      const P = []; for (let i = 0; i <= 4; i++) P.push([.37, .42 + i * .1, -.13]); for (let i = 1; i <= 9; i++) { const a = i / 10 * PI; P.push([.37 * Math.cos(a), .84 + .36 * Math.sin(a), -.13]); } for (let i = 4; i >= 0; i--) P.push([-.37, .42 + i * .1, -.13]); K.tube(P, .07, c.steel, 3, 16, 3); [1, -1].forEach(s => K.loft([s * .37, 0, -.13], [[.1, .1, .62], [.115, .115, .68], [.1, .1, .74], [.07, .07, .76]], g, 3, 8, 18));
    });
    // a garden rose, petals in a spiral: upright in the middle, opening and curling outwards
    G.rose = part(K => {
      const N = 21; for (let k = 0; k < N; k++) { const q = k / (N - 1), az = k * 2.4, sp = lerp(1.7, .62, Math.pow(q, .7)), r0 = .03 + .3 * Math.pow(q, 1.15), H = .62 - .2 * q, fl = .05 + .62 * q * q, cur = .05 + .16 * q, j = r() * .3 - .15;
        K.surf((u, w) => { const x = (w - .5) * 2, e = 1 - .3 * Math.pow(Math.abs(x), 3), a = az + x * sp * Math.sin(Math.min(1, u * .75 + .28) * PI * .62) / .93, U = u * e, R = r0 * (.35 + .65 * Math.min(1, u * 2.2)) + fl * U * U * .8 + cur * Math.pow(u, 7) + .03 * x * x * q + .02 * Math.sin(x * 5 + k) * u * q, y = H * Math.sin(U * 1.35) / .976 - cur * .75 * Math.pow(u, 8) - .16 * q + j * .1 * u; return [R * Math.cos(a), y, R * Math.sin(a)]; }, 7, 6, u => { const d = (.34 + .66 * Math.pow(u, 1.3)) * (.72 + .32 * q); return [d, d * (1 - .12 * (1 - q)), d * (1 - .1 * (1 - q))]; }, 4); }
    });
    G.leaf = part(K => [0, 1, 2].forEach(i => { const R = mul(ry((i - 1) * .95), rx(-.1)); K.surf((u, w) => app(R, [(w - .5) * .62 * Math.sin(Math.pow(u, .75) * PI), .1 * Math.sin(u * 2.4) - .22 * Math.abs(w - .5) * Math.sin(u * PI), u]), 7, 4, (u, w) => lin(c.leaf).map(x => x * (.62 + .5 * u + (Math.abs(w - .5) < .1 ? .16 : 0))), 9); }));
    // the key: a heart for its bow, two rings, a bit with teeth. It points down; its neck is the origin
    G.key = part(K => {
      const P = []; for (let i = 0; i <= 28; i++) { const t = i / 28 * TAU, h = heart(t < PI ? t : TAU - t); P.push([(t < PI ? 1 : -1) * h[0] * .23, .25 + h[1] * .24, 0]); } K.tube(P, .03, g, 3, 8, 2); K.tube([[0, .06, 0], [0, -.64, 0]], .032, g, 3, 12);
      [[0, .062], [-.05, .05], [-.4, .045]].forEach(([y, R]) => K.surf((u, w) => { const a = w * TAU, b = u * TAU; return [(R + .016 * Math.cos(b)) * Math.cos(a), y + .02 * Math.sin(b), (R + .016 * Math.cos(b)) * Math.sin(a)]; }, 8, 16, g, 3)); K.ball([0, -.65, 0], [.034, .034, .034], g, 3, 6);
      const box = (x0, x1, y0, y1, z) => [[2, 1], [2, -1], [0, 1], [0, -1], [1, 1], [1, -1]].forEach(([ax, s]) => K.surf((u, w) => { const q = [[lerp(x0, x1, u), lerp(y0, y1, w), s * z], [s > 0 ? x1 : x0, lerp(y0, y1, u), lerp(-z, z, w)], [lerp(x0, x1, u), s > 0 ? y1 : y0, lerp(-z, z, w)]]; return ax === 2 ? q[0] : ax === 0 ? q[1] : q[2]; }, 1, 1, g, 3)); box(.02, .13, -.6, -.46, .018); box(.13, .19, -.6, -.555, .018); box(.13, .19, -.505, -.46, .018);
      K.surf((u, w) => { const a = w * TAU, b = u * TAU; return [0 + .012 * Math.sin(b), .37 + (.05 + .012 * Math.cos(b)) * Math.cos(a), (.05 + .012 * Math.cos(b)) * Math.sin(a)]; }, 6, 14, g, 3);
    });
    G.ribbon = part(K => [0, 1].forEach(s => K.surf((u, w) => [(w - .5) * .075, u, s], 44, 2, c.ribbon, 5)));
    // the other couples' locks
    const ring = (K, x, y0, y1, R, z, lo) => { const P = [[x, y0, z], [x, y1, z]]; for (let i = 1; i < 6; i++) { const a = i / 6 * PI; P.push([x * Math.cos(a), y1 + x * Math.sin(a), z]); } P.push([-x, y1, z], [-x, y0, z]); K.tube(P, R, '#C9CCD2', 3, lo ? 4 : 6, 1); };
    // each in two versions: the plainer one (…f) for the view from far
    [0, 1].forEach(lo => { const X = lo ? 'f' : ''; G['lockh' + X] = part(K => { const F = r => .12 + .12 * Math.sqrt(Math.max(0, 1 - r * r)), at = (r, t, z) => { const h = heart(t < PI ? t : TAU - t); return [(t < PI ? 1 : -1) * h[0] * r, h[1] * r, z]; }; K.surf((u, w) => at(Math.sin(u * PI / 2), w * TAU, F(Math.sin(u * PI / 2))), lo ? 2 : 5, lo ? 16 : 34, [1, 1, 1], 7, 1); K.surf((u, w) => at(1, w * TAU, .12 - .24 * u), 1, lo ? 16 : 34, [1, 1, 1], 7, 1); ring(K, .36, .4, .82, .075, 0, lo); });
    G['lockb' + X] = part(K => { const P = (f, w) => { const a = w * TAU, s = Math.sin(a), q = Math.cos(a), p = .4; return [.74 * f * Math.sign(s) * Math.pow(Math.abs(s), p), .62 * f * Math.sign(q) * Math.pow(Math.abs(q), p) - .1]; }; K.surf((u, w) => { const f = Math.sin(u * PI / 2); return [...P(f, w), .16 + .07 * Math.sqrt(Math.max(0, 1 - f ** 6))]; }, lo ? 2 : 4, lo ? 16 : 28, [1, 1, 1], 7, 1); K.surf((u, w) => [...P(1, w), .16 - .32 * u], 1, lo ? 16 : 28, [1, 1, 1], 7, 1); ring(K, .4, .4, .8, .085, 0, lo); }); });
    // the railing and the bridge
    G.rail = part(K => { const L = 240, bar = (y, z, R, n, col, m) => K.surf((u, w) => [lerp(-L, L, u), y + R * Math.cos(w * TAU), z + R * Math.sin(w * TAU)], 1, n, col, m, 1); bar(1.08, -.1, .05, 10, c.rail, 3); bar(1.48, -.1, .15, 26, c.rail, 3); bar(1.28, -.1, .07, 10, c.rail, 3); bar(-10.4, -.1, .25, 12, c.rail, 3); K.surf((u, w) => [lerp(-L, L, u), DY, lerp(-1.2, 72, w)], 1, 1, c.deck, 8, 1); K.surf((u, w) => [lerp(-L, L, u), DY - 5 * w, -1.2], 1, 1, c.rail, 2); });
    G.post = part(K => { K.loft([0, 0, -.1], [[.95, .95, DY], [.95, .95, DY + .8], [.5, .5, DY + 1.3], [.42, .42, DY + 2.4], [.42, .42, .6], [.62, .62, 1.2], [.7, .7, 1.9], [.4, .4, 2.5], [.26, .26, 3.6], [.22, .22, 8], [.2, .2, 10.4], [.5, .5, 10.8], [.7, .7, 11.2]], c.rail, 3, 36, 12); K.ball([0, 12.5, -.1], [1.45, 1.5, 1.45], [1, 1, 1], 14, 12); K.loft([0, 0, -.1], [[.75, .75, 13.75], [.45, .45, 14.1], [.12, .12, 14.5], [.05, .05, 15]], c.rail, 3, 8, 14); });
    // the two of them from behind, in metres (see people.js). They look out over the water (-z)
    G.pair = window.WaadPeople.part(K => window.WaadPeople.duo(K, { o: [.2, 0, 0], mat: () => 2, lod: .8 }, { skin: '#D8A482', suit: c.suit, dress: c.dress, hair: '#2A1C16', hair2: '#4A3022', sash: c.dress }, { look: .22 }));
    G.veil = part(K => {
// from a small comb of flowers under the bun, so that the hair stays free
      K.surf((u, w) => { const q = (w - .5) * 2, f = .040 + .33 * Math.pow(u, .8); return [-.112 - .088 * sm(0, .35, u) + q * f, 1.560 - u * 1.47 + .010 * (1 - q * q) * (1 - u), .128 + .05 * u + .36 * u * u + .035 * Math.cos(q * 9) * u - .05 * q * q * (.4 + 1.6 * u)]; }, 26, 26, '#FFFFFF', 6);
      for (let i = 0; i < 9; i++) { const q = i / 4 - 1; K.ball([-.112 + q * .044, 1.562 + .010 * (1 - q * q) + (i % 2) * .006, .136 - .020 * q * q], [.0095, .0095, .0095], '#FFFFFF', 2, 6); }
    });
    G.bit = part(K => K.surf((a, b) => { const q = (b - .5) * 2; return [a - .5, .2 * q * q * Math.sin(a * PI) + .08 * Math.sin(a * 3), q * .46 * Math.sin(Math.min(1, a * .88 + .12) * PI * .93)]; }, 5, 3, [1, 1, 1], 4));
    return G;
  }

  const COM = `#version 300 es
  precision highp float;
  uniform vec3 uCP, uHz, uMd, uTp, uHl, uSunC, uKey, uAmb, uLk; uniform mat3 uCR; uniform vec2 uF, uSh; uniform float uT, uStar, uNight, uBlur, uOpen; uniform vec3 uSun;
  ` + CN.PICK + CN.LIGHT + `
  const vec3 LD = normalize(vec3(-.5, .72, .62));
  vec4 proj(vec3 W){ vec3 q = (W - uCP) * uCR; return vec4(q.x * uF.x - uSh.x * q.z, q.y * uF.y - uSh.y * q.z, -1.0005 * q.z - .20005, -q.z); }
  vec3 outc(vec3 c){ vec3 h = .7 + .3 * (1. - exp(-(c - .7) / .3)); c = mix(c, h, step(.7, c)); return pow(max(c, 0.), vec3(1. / 2.2)); }
  float hash(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  float sb(vec3 d, vec3 c, vec3 u, vec2 h, float s){ float z = dot(d, c); if (z < .02) return 0.; vec3 v = cross(c, u); vec2 q = abs(vec2(dot(d, u), dot(d, v))) / z, e = 1. - smoothstep(h - s, h + s, q); return e.x * e.y; }
  // what polished metal sees: the evening sky, the dark deck, one soft window of light and two strips
  vec3 env(vec3 d, float s){ vec3 c = mix(uAmb * .34, mix(uHz, uTp, .3) * .8 + .08, smoothstep(-.35, .75, d.y)); c *= .72 + .28 * smoothstep(-.2, .5, sin(d.x * 3.2 + d.y * 2.1 + .6)); c *= 1. - .6 * sb(d, normalize(vec3(.5, -.1, .85)), normalize(vec3(.85, 0., -.5)), vec2(.2, 1.2), .14 + s);
    c += (uKey + .45) * 1.5 * sb(d, normalize(vec3(-.45, .72, .55)), normalize(vec3(.78, .45, 0.)), vec2(.5, .3), .1 + s); c += (uKey + .3) * 1.1 * sb(d, normalize(vec3(.92, .2, .34)), normalize(vec3(-.34, 0., .92)), vec2(.09, 1.1), .07 + s); c += uSunC * .9 * sb(d, normalize(vec3(-.95, .05, -.1)), normalize(vec3(.1, 0., -.95)), vec2(.12, 1.2), .07 + s); return c; }
  vec3 air(vec3 c, vec3 W){ float d = length(W - uCP); return mix(c, uHz * .9, 1. - exp(-max(d - 30., 0.) * .0042)); }
  `;
  const MESH = [COM + `layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec3 c; layout(location=3) in float m; layout(location=4) in vec2 uv; layout(location=5) in vec4 iA; layout(location=6) in vec4 iB; layout(location=7) in vec4 iC;
  uniform mat3 uR; uniform vec3 uO, uRa, uRb; uniform float uSag; out vec3 W, N, C, L; out vec2 U; flat out float Mt; flat out vec4 Ic;
  void main(){ vec3 q = p, k = n; float sp = iB.w; if (m > 3.5 && m < 4.5 && sp != 0.) { float s = sin(sp), c0 = cos(sp); mat3 Y = mat3(c0, 0., -s, 0., 1., 0., s, 0., c0); q = Y * q; k = Y * k; float b = iC.a; if (b < .99) q *= vec3(mix(.5, 1., b), mix(1.12, 1., b), mix(.5, 1., b)); }
    if (m > 5.5 && m < 6.5) q += uv.x * uv.x * vec3(.03 * sin(uT * 1.5 - uv.x * 4.), 0., .05 * (.5 + .5 * sin(uT * 1.1 - uv.x * 4.)));
    float s1 = sin(iB.x), c1 = cos(iB.x), s2 = sin(iB.y), c2 = cos(iB.y), s3 = sin(iB.z), c3 = cos(iB.z); mat3 T = mat3(c1, 0., -s1, 0., 1., 0., s1, 0., c1) * mat3(1., 0., 0., 0., c2, s2, 0., -s2, c2) * mat3(c3, s3, 0., -s3, c3, 0., 0., 0., 1.);
    W = uR * (T * q * iA.w + iA.xyz) + uO;
    if (m > 4.5 && m < 5.5) { float u = uv.x, e = p.z; vec3 a = e < .5 ? uRa : uRb, b = e < .5 ? uRb : uRb + vec3(.16, -.5, .1), x = mix(a, b, u); float tw = e < .5 ? 2.4 * u * (1. - u) * 3. * uSag + .9 * (1. - u) : 2.6 * u + .5 * sin(uT * 1.1), l = e < .5 ? 4. * u * (1. - u) : u; x += vec3(.06 * sin(uT * 1.2 + u * 5.) * l, -uSag * l * step(e, .5), .07 * cos(uT * .9 + u * 4.) * l); W = x + p.x * vec3(cos(tw), .0, sin(tw)); }
    N = uR * (T * k); C = c * ((m > 6.5 && m < 7.5) || (m > 3.5 && m < 4.5) ? iC.rgb : vec3(1.)); L = p; Mt = m; U = uv; Ic = iC; gl_Position = proj(W); }`, COM + CN.SHADE + `in vec3 W, N, C, L; in vec2 U; flat in float Mt; flat in vec4 Ic; out vec4 o; float al = 1.; uniform vec3 uE[2]; uniform vec3 uGold, uInk; uniform sampler2D uTx; uniform float uFire, uSk;
  void main(){ vec3 V = normalize(uCP - W), n = normalize(N), c; if (Mt > 4.5 && Mt < 6.5) n = normalize(cross(dFdx(W), dFdy(W))); if (dot(n, V) < 0.) n = -n; float nv = clamp(dot(n, V), 0., 1.), nl = dot(n, LD), rim = pow(1. - nv, 3.); vec3 am = mix(uHz * .3 + uAmb * .35, uAmb, smoothstep(-.8, .7, n.y)), dl = W - uLk; float in1 = uOpen * 1.5 / (1. + 2.2 * dot(dl, dl)); vec3 wm = vec3(1., .72, .45) * in1;
    if (Mt > 11.5 && Mt < 12.5) { float b = U.y * 150.; n = normalize(n + vec3(cos(b * 6.2832), sin(b * 6.2832), 0.) * .28 * smoothstep(1., .3, fwidth(b))); }
    vec3 ev = vec3(0.); if (Mt < 1.5 || (Mt > 2.5 && Mt < 3.5) || (Mt > 6.5 && Mt < 8.5) || Mt > 11.5) { bool sa = Mt > .5 && Mt < 1.5, pl = Mt > 7.5 && Mt < 8.5; ev = env(reflect(-V, sa ? normalize(n + .1 * sin(L.x * 26.) * sin(L.y * 26.)) : pl ? vec3(0., 1., 0.) : n), sa ? .3 : pl ? .5 : Mt > 6.5 && Mt < 7.5 ? .12 : .05); }
  #ifdef CINE
    if (uSk > .9 || uSk > 0. && (Mt < 2.5 || Mt > 7.5 && Mt < 8.5)) SH = shade(W, n); /* from far only on the two and the deck */ am *= .86; float ro = Mt < .5 ? .15 : Mt < 1.5 ? .5 : Mt < 2.5 ? .6 : Mt < 3.5 || Mt > 11.5 ? .22 : Mt < 4.5 ? .7 : Mt < 5.5 ? .34 : Mt < 7.5 ? .24 : .5;
    vec3 kk = uKey * (Mt > 3.5 && Mt < 4.5 ? 1.08 : 1.28) * SH, f0 = Mt > 2.5 && Mt < 3.5 || Mt > 11.5 ? C : Mt > 6.5 && Mt < 7.5 ? C * .5 + .04 : vec3(Mt > 3.5 && Mt < 4.5 ? .02 : .04), ky = min(uKey * 2.6 * SH * ggx(n, V, normalize(uLP - W), ro, f0), vec3(2.)), eb = envB(f0, nv, .2);
  #else
    vec3 kk = uKey, ky = vec3(0.), eb = vec3(0.);
  #endif
    if (Mt < .5) { // enamel laid over fine engraved rays, under a clear coat; the names are set in gold
      vec2 q = L.xy - vec2(0., ${f1x(KY)}); float r = length(q), a = atan(q.x, q.y), fd = smoothstep(1.6, .4, fwidth(a * 46. + r * 9.)); float ph = a * 46. + 2.4 * sin(r * 17.), wv = sin(ph) * fd; vec3 T = normalize(vec3(q.y, -q.x, 0.) + 1e-4), nn = normalize(n + T * wv * .24 + vec3(q / (r + .01), 0.) * cos(r * 60.) * .06 * fd);
      float g = pow(max(dot(reflect(-V, nn), normalize(vec3(-.25, .5, .85))), 0.), 3.) * .95 + .34 * max(dot(nn, LD), 0.); c = mix(uE[0], uE[1], clamp(g, 0., 1.)) * (.42 + .95 * g) * (kk * .75 + uAmb * .8); c *= 1. - .45 * smoothstep(.6, .98, length(L.xy * vec2(1., 1.05)) ); c += uE[1] * vec3(1., .7, .5) * uFire * .55 * exp(-r * 2.2);
      vec2 uv = L.xy * .5 + .5, e = vec2(1.6 / 1024., 0.); float t = texture(uTx, uv).a; if (t > .01) { vec2 gr = vec2(texture(uTx, uv + e).a - texture(uTx, uv - e).a, texture(uTx, uv + e.yx).a - texture(uTx, uv - e.yx).a); vec3 gn = normalize(n - vec3(gr, 0.) * .8); vec3 gc = env(reflect(-V, gn), .1) * uInk * 1.15 + uInk * (.28 * uAmb + .3 * kk); c = mix(c, gc, smoothstep(.25, .75, t)); } else c *= 1.;
      c += ev * Q(vec3(.045 + .7 * pow(1. - nv, 5.)), eb * 1.25) + ky; }
    else if (Mt < 1.5) { float p = sin(L.x * 26.) * sin(L.y * 26.); c = C * (am * .9 + kk * clamp((nl + .4) / 1.4, 0., 1.)) * (.9 + .08 * p) + ev * C * .22 + ky + C * wm * 1.5; }
    else if (Mt < 2.5) { c = C * (am + kk * clamp((nl + .3) / 1.3, 0., 1.)) + (C * .5 + .08) * (uSunC * .4 + uHz * .2) * rim; c += C * vec3(1., .66, .36) * uNight * .5 * max(dot(n, normalize(vec3(14., 12.5, 0.) - W)), 0.); }
    else if (Mt < 3.5 || (Mt > 11.5 && Mt < 12.5) || Mt > 14.5) { c = ev * Q(mix(C, vec3(1., .96, .9), pow(1. - nv, 5.)) * 1.12, eb * 1.35) + ky + C * (am * .1 + kk * .1 * max(nl, 0.)); c += C * wm * 1.2 * max(dot(n, -normalize(dl)), 0.2);
      if (Mt > 14.5) { vec2 q = L.xy - vec2(0., ${f1x(KY)}); float k = min(length(q - vec2(0., .03)) - .036, max(abs(q.x) - .016 + .16 * (q.y + .02) * .3, max(q.y - .02, -q.y - .085))), e = fwidth(q.y) + .001; float ry = sin(atan(q.x, q.y) * 24.) * smoothstep(.06, .08, length(q)) * smoothstep(.15, .13, length(q)); c *= 1. + .16 * ry; c = mix(c, vec3(.012, .006, .006) + vec3(1., .55, .2) * uFire * 1.4, smoothstep(e, -e, k)); c *= 1. - .45 * smoothstep(.02, .0, k) * step(0., k); } }
    else if (Mt < 4.5) { float t = max(dot(-n, LD), 0.); c = C * (am * .95 + kk * (.2 + .78 * clamp((nl + .25) / 1.25, 0., 1.)) + kk * t * .22) + C * wm * .5 + C * uHz * rim * .3 + ky; }
    else if (Mt < 5.5) { vec3 H = normalize(LD + V); c = C * (am + kk * (.25 + .7 * abs(nl))) + (C + .1) * kk * pow(max(dot(n, H), 0.), 14.) * .5; }
    else if (Mt < 6.5) { al = .42 + .4 * rim; c = C * (am + kk * (.35 + .5 * abs(nl))) * .95; c += vec3(1., .66, .36) * uNight * .16; }
    else if (Mt < 7.5) { c = C * (am * .9 + kk * clamp((nl + .2) / 1.2, 0., 1.)) * .75 + ev * (C * .6 + .05) + ky; }
    else if (Mt < 8.5) { float x = W.x / 2.6, id = floor(x), f = fract(x), fd = smoothstep(.5, .1, fwidth(x)), z = W.z * .13 + hash(vec2(id, 3.)) * 5.; c = C * (.82 + .3 * hash(vec2(id, floor(z))) * fd + .16 * (noise(vec2(x * 9., W.z * .5)) - .5) * fd); c *= 1. - .6 * fd * smoothstep(.04, .0, min(f, 1. - f)); c *= am * 1.1 + kk * .72; vec3 q = W - vec3(14., 0., 0.); float lx = mod(W.x - 14. + 14., 28.) - 14.; c += C * vec3(1., .62, .3) * uNight * 2.4 / (1. + .012 * (lx * lx + W.z * W.z)); vec2 s = (W.xz - vec2(7.5, 5.5)) / vec2(7., 4.); c *= 1. - Q(.5, .22) * smoothstep(1., .2, length(s)); c += ev * .1 * pow(1. - nv, 3.) + ky; }
    else if (Mt < 9.5) c = C * (am + kk * clamp((nl + .3) / 1.3, 0., 1.)) + C * wm + kk * .05 * rim + ky;
    else c = mix(vec3(.92, .9, .86) * (am + kk * .5), vec3(1.9, 1.35, .75) * (.75 + .35 * nv), smoothstep(.05, .5, uNight));
    c = air(c, W); o = Q(vec4(outc(c), al), vec4(clamp(c, 0., 12.), al)); }`];
  const FULL = `#version 300 es
    out vec2 v; void main(){ v = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.); gl_Position = vec4(v, .999999, 1.); }`;
  const SRC = {
    mesh: MESH,
    // sky, the town on the other bank and the river, worked out for every pixel. uBlur: the far side out of focus
    bg: [FULL, COM + `in vec2 v; out vec4 o; uniform float uMoon, uRip;
    float B;
    vec3 bok(vec2 p, float c, float sd, float lo){ vec2 q = p / c, i = floor(q), f = fract(q) - .5, j = (vec2(hash(i + sd), hash(i + sd + 9.)) - .5) * .3; float h = hash(i * 1.7 + sd), R = mix(.1, .33, B), d = length(f - j), e = mix(.07, .05, B) + fwidth(q.x); float a = smoothstep(R + e, R - e, d) * (mix(1., .62 + .38 * smoothstep(R * .5, R, d), B)) * step(lo, h); vec3 k = mix(vec3(1., .62, .28), vec3(1., .86, .62), hash(i + sd + 4.)); k = mix(k, vec3(1., .42, .4), step(.86, hash(i + sd + 6.))); return k * a * (.75 + .25 * sin(uT * (.6 + h) + h * 40.)); }
    vec3 far(vec3 d){ float y = d.y, a = atan(d.x, -d.z); vec3 c = mix(uHz, uMd, smoothstep(.0, .3, y)); c = mix(c, uTp, smoothstep(.2, .8, y)); float s = acos(clamp(dot(d, uSun), -1., 1.)); c += uSunC * (.34 * exp(-s * 3.4) + .3 * exp(-s * 12.));
      vec2 q = vec2(a * 2.2 + uT * .004, y * 8.); q.x += y * 2.; float k = noise(q) * .5 + noise(q * vec2(2.1, 2.6) + 7.) * .3 + noise(q * vec2(5.2, 5.6) + 3.) * .2, cl = smoothstep(.46, .78, k) * smoothstep(.02, .14, y) * smoothstep(.95, .5, y); c = mix(c, mix(uHz, vec3(1.), .28) * (1. - .66 * uNight) + uSunC * .2 * exp(-s * 1.4), cl * .6);
      if (uStar > 0. && y > .05) { vec2 sq = vec2(a, y) * 80., si = floor(sq), sf = fract(sq) - .5 - (vec2(hash(si + 7.), hash(si + 3.)) - .5) * .6; float sh = hash(si); c += uStar * step(.975, sh) * smoothstep(.1 + .12 * fract(sh * 913.), .02, length(sf)) * smoothstep(.06, .3, y) * (.3 + .7 * pow(.5 + .5 * sin(uT * 1.3 + sh * 900.), 2.)); }
      float R = uMoon > .5 ? .045 : .042, e = fwidth(s) * 1.2 + .012 * B; e = min(e, .03); vec3 dc = uSunC * Q(1.6, 2.1) + .1; c = mix(c, dc, smoothstep(R + e, R - e, s));
      if (y > .1) return c;
      float b = .0012 + .0045 * B; vec3 hz = mix(uHz, uHl, .62) + uSunC * .1 * exp(-s * 5.);
      for (int i = 0; i < 2; i++) { float f = float(i), x = a * (23. + f * 14.) + f * 5.3 + 40., id = floor(x), u = fract(x), w = .55 + .4 * hash(vec2(id, f + 2.)), h = (.020 + .017 * hash(vec2(id, f))) * (1. - f * .38), ro = h - .005 * smoothstep(.3, .0, min(u, 1. - u) * 2.) ; ro += .004 * step(.82, hash(vec2(floor(x * 5.), f))) * step(.2, u); if (f < .5) { float q = (a - .66) / .04; ro = max(ro, .024 + .024 * sqrt(max(0., 1. - q * q)) * step(abs(q), 1.)); ro = max(ro, .058 * step(abs(q), .07)); ro = max(ro, .07 * smoothstep(.013, .008, abs(a + .42)) ); ro = max(ro, .088 * smoothstep(.006, .0, abs(a + .42))); }
        float m = smoothstep(ro + b, ro - b, y); vec3 k = mix(hz, uHl, f * .55 + .12 + .1 * hash(vec2(id, 8.))); vec2 wq = vec2(a * 620., y * 420.), wi = floor(wq), wf = abs(fract(wq) - .5); float wl = step(.72 - .25 * uNight, hash(wi + f)) * step(max(wf.x, wf.y), .3) * (1. - B) * step(y, min(ro - .003, .027)); k = mix(k, vec3(1.3, .85, .42), wl * smoothstep(.1, .8, uNight) * .85 * smoothstep(1.4, .5, fwidth(wq.x))); c = mix(c, k, m); }
      float tr = .0075 + .006 * noise(vec2(a * 60., 2.)) + .003 * noise(vec2(a * 190., 5.)); c = mix(c, uHl * .72, smoothstep(tr + b, tr - b, y));
      float lit = .22 + .78 * smoothstep(.0, .7, uNight); vec2 p = vec2(a, y - .002); if (y < .05) c += Q(1., 1.5) * lit * (bok(p, mix(.016, .034, B), 1., .52) * smoothstep(.04, .012, y) + .8 * bok(p + .01, mix(.011, .023, B), 5., .6) * smoothstep(.034, .016, y)) * mix(.9, .55, B); return c; }
    float hrt(vec2 p){ p.x = abs(p.x); if (p.y + p.x > 1.) return length(p - vec2(.25, .75)) - .35355; vec2 a = p - vec2(0., 1.), b = p - .5 * max(p.x + p.y, 0.); return sqrt(min(dot(a, a), dot(b, b))) * sign(p.x - p.y); }
    vec2 ng(vec2 p){ vec2 i = floor(p), f = fract(p), u = f * f * (3. - 2. * f), du = 6. * f * (1. - f); float a = hash(i), b = hash(i + vec2(1, 0)), c = hash(i + vec2(0, 1)), d = hash(i + vec2(1, 1)), k = a - b - c + d; return .4 * du * (vec2(b - a, c - a) + k * u.yx); }
    vec2 waves(vec2 p, float k){ vec2 g = vec2(0.); float s = .10; for (int i = 0; i < 7; i++) { float a = 1.25 + 1.3 * sin(float(i) * 2.4); vec2 D = vec2(cos(a), sin(a)); float x = dot(D, p) * k + uT * sqrt(k) * 1.5 + float(i) * 1.7, h = exp(sin(x) - 1.) * cos(x); g += D * h * s * smoothstep(2.4, .7, fwidth(x)); p += D * h * (.3 / k); k *= 1.38; s *= .93; } return g; }
    void main(){ B = uBlur; vec3 d = normalize(uCR * vec3((v - uSh) / uF, -1.)), c, D = vec3(d.x, max(d.y, 0.), d.z), n = vec3(0., 1., 0.); float gl = 0., fr = 0.; bool wt = d.y < -.0015; if (wt) { float t = (${f1x(WY)} - uCP.y) / d.y; vec2 p = uCP.xz + d.xz * t; float lo = exp(-t * .006), l2 = exp(-t * .03);
        vec2 q = p * vec2(.16, .3) + vec2(uT * .1, uT * .22), g = ng(q) * .6; q = p * vec2(.55, .8) + vec2(-uT * .34, uT * .4); if (l2 > .02) g += ng(q) * .5 * l2; g *= .06 + .36 * lo; g = g * .6 + waves(p, .75) * (.25 + .75 * lo);
        if (uRip > 0.) { vec2 h = vec2(p.x, ${f1x(WZ)} - p.y) / ${f1x(HR)} + vec2(0., .55); float e = .02, s0 = hrt(h); vec2 hg = vec2(hrt(h + vec2(e, 0.)) - s0, hrt(h + vec2(0., e)) - s0) / e; float w = s0 * 9. - uT * 2.1, am = uRip * smoothstep(3.6 * uRip, .2, abs(s0)) * smoothstep(-.6, -.25, s0); g += hg * vec2(1., -1.) * cos(w) * .2 * am; gl = am * pow(.5 + .5 * sin(w), 5.); }
        n = normalize(vec3(-g.x, 1., -g.y)); D = reflect(d, n); D.y = abs(D.y); D = normalize(D); B = max(uBlur, .75); fr = pow(1. - clamp(dot(-d, n), 0., 1.), 4.); }
      c = far(D); if (wt) { vec3 sk = c; c = mix(uMd * .2 + uHl * .26, sk, .4 + .55 * fr); c = mix(c, uHz * .95, .55 * smoothstep(-.06, -.002, d.y) * (1. - .5 * uNight)); vec3 hs = normalize(uSun - d); c += uSunC * pow(max(dot(n, hs), 0.), 220.) * mix(Q(.8, 1.5), .16, uMoon); c += (uSunC * .5 + uHz * .3) * gl * .46; }
      c += (hash(v * 517. + .5) - .5) * .006; o = vec4(Q(outc(c), clamp(c, 0., 12.)), 1.); }`],
    // the wire net between the posts
    net: [COM + `out vec3 W; void main(){ vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1); W = vec3(mix(-240., 240., q.x), mix(-10.4, 1.08, q.y), -.1); gl_Position = proj(W); }`, COM + CN.SHADE + `in vec3 W; out vec4 o; uniform vec3 uNet; uniform float uSk; void main(){ vec2 q = vec2(W.x + W.y, W.x - W.y) / 1.05 + .25, f = abs(fract(q) - .5), fw = fwidth(q) + 1e-4; const float w = .036; vec2 cv = clamp((w - f) / fw + .5, 0., 1.) * min(vec2(1.), 1. / (1. + 0. * fw)); cv = mix(cv, vec2(2. * w), smoothstep(.35, 1., fw)); float a = 1. - (1. - cv.x) * (1. - cv.y); if (a < .004) discard; vec2 s = (fract(q) - .5) / w; float h = cv.x > cv.y ? s.x : s.y; h = clamp(h, -1., 1.); vec3 V = normalize(uCP - W), n = normalize(vec3(h * .6, (cv.x > cv.y ? h : -h) * .6, sqrt(max(0., 1. - h * h)) + .1)); 
  #ifdef CINE
    if (uSk > .9) SH = shade(W, vec3(0., 0., 1.));
  #endif
    vec3 c = (env(reflect(-V, n), .15) * uNet + uNet * (uAmb * .5 + uKey * .25)) * Q(1., mix(.3, 1.08, SH)); c = air(c, W); o = vec4(Q(outc(c), clamp(c, 0., 12.)) * a, a); }`],
    glow: [COM + `layout(location=0) in vec4 iP; layout(location=1) in vec4 iC; out vec2 v; out vec3 c; void main(){ v = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; vec4 q = proj(iP.xyz); q.xy += v * iP.w * uF; c = iC.rgb * iC.a; gl_Position = q; }`, `#version 300 es
    precision highp float; in vec2 v; in vec3 c; out vec4 o; void main(){ float r = length(v), a = pow(max(0., 1. - r), 2.4); if (a < .004) discard; o = vec4(c * a, 0.); }`]
  };

  // where the daylight stands for the film camera: close to the lock, or wide over the two on the bridge
  const ll = Math.hypot(.5, .72, .62), from = (o, d) => [o[0] - .5 / ll * d, o[1] + .72 / ll * d, o[2] + .62 / ll * d], KEYS = [{ at: from([0, -.2, 0], 11), to: [0, -.2, 0], tan: .5, near: 4, far: 19, size: .34 }, { at: from([7, -2, 3], 46), to: [7, -2, 3], tan: .42, near: 18, far: 80, size: 2.6 }];

  function theme(tpl) {
    const L = tpl.lux.lock, hour = q => ({ hz: lin(q.sky[0]), md: lin(q.sky[1]), tp: lin(q.sky[2]), hl: lin(q.hill), sun: lin(q.sun), key: q.key, amb: q.amb, star: q.star || 0, night: q.night || 0 });
    const c = Object.assign({ gold: '#F2C070', steel: '#DADDE4', satin: '#F3DCCB', leaf: '#4E7A48', ribbon: '#B3223C', rail: '#7A5A44', deck: '#A97F60', suit: '#232A40', dress: '#FFFDF8', net: '#8C6E58' }, L.c);
    return { c, a: hour(L.a), b: hour(L.b), en: L.enamel.map(lin), gold: lin(c.gold), ink: lin(c.ink || c.gold), net: lin(c.net), rose: (L.rose || ['#E23B54', '#F2808E', '#FFD3C9']).map(lin), pet: (L.pet || ['#E8566C', '#F9A7AE', '#FFE0DA']).map(lin), others: (L.others || ['#D9A441', '#C23A4E', '#B9BEC8', '#E58FA0', '#4F7FA8', '#C98B4A', '#8A5AA0', '#E9C46A', '#5C9A86']).map(lin), moon: !!L.moon };
  }
  // the gold set in the enamel: one name on each half, the day and the year below them
  function face(names, date, font, latin) {
    const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'), L = names.split(' & '), X = x => 512 + x * 512, Y = y => 512 - y * 512; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = g.strokeStyle = '#fff'; g.direction = latin ? 'ltr' : 'rtl'; g.lineJoin = 'round';
    const put = (t, x, y, z, max, f) => { const F = q => { g.font = `${f ? '600 ' : ''}${q}px "${f || font}", serif`; }; F(z); const w = g.measureText(t).width; if (w > max) F(z * max / w); g.lineWidth = 3; g.strokeText(t, X(x), Y(y)); g.fillText(t, X(x), Y(y)); };
    if (L.length > 1) { const s = latin ? -1 : 1; put(L[0], .42 * s, .3, 178, 326); put(L[1], -.42 * s, .3, 178, 326); } else put(names, 0, .22, 190, 700);
    const D = (date || '').split(' . '); g.direction = 'ltr'; if (D.length === 3) { put(`${D[0]} . ${D[1]}`, -.16, -.365, 52, 112, 'Cormorant Garamond'); put(D[2], .16, -.365, 52, 112, 'Cormorant Garamond'); }
    g.lineWidth = 4; [-1, 1].forEach(s => { g.beginPath(); g.moveTo(X(s * .2), Y(.02)); g.bezierCurveTo(X(s * .34), Y(.1), X(s * .5), Y(-.06), X(s * .68), Y(.03)); g.stroke(); [[.36, .045, .5], [.52, -.0, -.5]].forEach(([x, y, a]) => { g.save(); g.translate(X(s * x), Y(y + .035)); g.rotate(-s * a); g.beginPath(); g.ellipse(0, 0, 20, 7, 0, 0, 7); g.fill(); g.restore(); }); g.beginPath(); g.arc(X(s * .7), Y(.033), 7, 0, 7); g.fill(); }); return c;
  }

  // create(host, {theme, face(), tick}) draws the lock on its bridge.
  // o.tick(S, now, {asp}) sets S.cam { x, y, z, yaw, pitch, dist, hv, sx, sy } and
  //   S.open (the halves), S.bloom (the roses), S.kin (key: 0 on its ribbon .. 1 in the lock), S.turn, S.fall (0 .. 1 into the water),
  //   S.rip (rings on the water), S.day (0..1 between the two hours), S.pair (the couple are there), S.blur. S.joy(k): petals burst out.
  function create(host, o) {
    const th = o.theme, S = { cam: { x: 0, y: 0, z: 0, yaw: 0, pitch: .3, dist: 10.5, hv: .3, sx: 0, sy: -.42 }, open: 0, bloom: 0, kin: 0, turn: 0, fall: 0, rip: 0, day: 0, pair: 0, blur: 1, fire: 0, E: 0, bu: 9, joy(k) { S.E = Math.min(1.3, k || 1); if (S.bu > 1.4) S.bu = 0; } };
    let gl, PR, G, TX, LK, RG = null, was = 0, last = 0, nf = 0; const BUF = {}, r = rnd(17), N1 = 64, N2 = 34, N3 = 96, NB = N1 + N2 + N3, BT = Array.from({ length: NB }, () => [r(), r(), r(), r(), r()]);
    function init(g, programs) {
      gl = g; PR = programs; RG = o.plain ? null : CN.rig(gl, { mesh: SRC.mesh, bg: SRC.bg, net: SRC.net, sh: CN.CAST }); G = build(th); Object.keys(G).forEach(k => { G[k] = SC.upload(gl, G[k], [3, 3, 3, 1, 2]); });
      const par = (k, v) => gl.texParameteri(gl.TEXTURE_2D, k, v); TX = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TX); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, o.face ? o.face() : document.createElement('canvas')); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); par(gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); par(gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); par(gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
      const inst = (k, n, data, of) => { const b = of || gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); if (!of) gl.bufferData(gl.ARRAY_BUFFER, data || n * 48, data ? gl.STATIC_DRAW : gl.DYNAMIC_DRAW); gl.bindVertexArray(G[k].va); [5, 6, 7].forEach((l, i) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 48, i * 16); gl.vertexAttribDivisor(l, 1); }); gl.bindVertexArray(null); BUF[k] = { b, n, a: data || new Float32Array(n * 12) }; }, flat = L => new Float32Array([].concat(...L));
      // the others' locks: crowded near ours, thinner along the bridge, never over it
      const q = rnd(29), A = [], B = [], put = []; let guard = 0, near0; while (put.length < 250 && guard++ < 9000) { const near = put.length < 130, x = near ? (q() * 2 - 1) * 13 : (q() * 2 - 1) * 70, s = .27 + .2 * q() * q() + (near ? .06 : .16 * q()), y = q() < .4 ? 1.08 - s * 1.1 : .6 - 8.5 * Math.pow(q(), 1.5); if (x * x / 2.7 + (y + .1) * (y + .1) / 1.9 < 1 || (Math.abs(x - 1.07) < .42 && y > -1.5)) continue; if (put.some(p => Math.hypot(p[0] - x, p[1] - y) < (p[2] + s) * .62)) continue; put.push([x, y, s]); const t = th.others[Math.floor(q() * th.others.length)], l = .8 + .3 * q(); (q() < .48 ? A : B).push([x, y, .04 + .1 * q(), s, (q() - .5) * .5, -.12 - .2 * q(), (q() - .5) * .55, 0, t[0] * l, t[1] * l, t[2] * l, 1]); if (put.length === 130) near0 = [A.length, B.length]; }
      inst('lockh', A.length, flat(A)); inst('lockb', B.length, flat(B)); LK = { lockh: A, lockb: B }; inst('lockhf', A.length, 1, BUF.lockh.b); inst('lockbf', B.length, 1, BUF.lockb.b); BUF.lockh.near = near0[0]; BUF.lockb.near = near0[1]; was = 0; inst('post', 17, flat(Array.from({ length: 17 }, (_, i) => [14 + (i - 8) * 28, 0, 0, 1, 0, 0, 0, 0, 1, 1, 1, 1]))); inst('rose', 15); inst('leaf', 9); inst('bit', NB);
      const va = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, 60 * 32, gl.DYNAMIC_DRAW); [0, 1].forEach(l => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 32, l * 16); gl.vertexAttribDivisor(l, 1); }); gl.bindVertexArray(null); BUF.glow = { va, b, n: 60, a: new Float32Array(60 * 8) }; BUF.nv = gl.createVertexArray();
    }
    const ID = rz(0), mix3 = (a, b, t) => a.map((x, i) => lerp(x, b[i], t)), add = (a, b) => a.map((x, i) => x + b[i]), PV = [0, 1.13, -.13];
    // roses inside the heart: x, y, size, colour
    const RO = [[-.4, .36, .3, 0], [.4, .36, .3, 1], [0, .1, .34, 2], [-.6, .04, .22, 1], [.6, .04, .22, 0], [-.3, -.22, .27, 1], [.3, -.22, .27, 0], [0, -.5, .24, 1], [-.14, .42, .15, 2], [.15, .44, .15, 0], [-.62, .36, .17, 2], [.62, .37, .17, 2], [-.02, -.2, .16, 0], [.47, -.02, .14, 2], [-.45, -.0, .14, 0]], LE = [[-.72, .5, 2.2], [.72, .5, -2.2], [-.78, -.05, 1.5], [.78, -.05, -1.5], [-.48, -.42, .9], [.48, -.42, -.9], [-.2, -.66, .4], [.2, -.66, -.4], [0, .5, 3.14]];
    function draw(now, v) {
      if (!(RG && RG.state < 2 && RG.ready())) return paint(now, v, false);
      if (RG.fresh) { paint(now, v, false); RG.keep(v.W, v.H); }
      paint(now, v, true);
    }
    function paint(now, { W, H, px, py, rm }, film) {
      const t = rm ? 5 : now / 1000, dt = Math.min(.05, last ? now / 1000 - last : .016), asp = W / H; last = now / 1000; if (o.tick) o.tick(S, now, { asp });
      const c = S.cam, CR = mul(ry(c.yaw + px * .1), rx(-(c.pitch + py * .04))), off = app(CR, [0, 0, c.dist]), CP = [c.x + off[0], Math.max(WY + 1.5, c.y + off[1]), c.z + off[2]], fy = 1 / c.hv, d = S.day, A = th.a, B = th.b; S.E = Math.max(0, S.E - dt * .5); S.bu += dt;
      const Q = {}; ['hz', 'md', 'tp', 'hl', 'sun', 'key', 'amb'].forEach(k => { Q[k] = mix3(A[k], B[k], d); }); const star = lerp(A.star, B.star, d), night = lerp(A.night, B.night, d), sd = th.moon ? [.13, .4, -1] : [-.075, lerp(.062, .04, d), -1], sl = Math.hypot(...sd), SUN = sd.map(x => x / sl);
      // the lock leans back a little and sways on the rail
      const sway = rm ? 0 : 1, RT = mul(rz(.022 * Math.sin(t * .7) * sway), mul(ry(.05 * Math.sin(t * .43) * sway), rx(-.24))), OT = add(PV, app(RT, PV).map(x => -x)), at = p => add(app(RT, p), OT), ph = 1.95 * S.open, door = s => { const R = ry(s * ph), h = [s * PX, 0, 0], l = add(h, app(R, h).map(x => -x)); return [mul(RT, R), at(l)]; };
      // the key: hanging, carried to the keyhole, turned; or falling to the river
      const k = S.kin, k1 = sm(0, .7, k), k2 = sm(.7, 1, k), hang = [1.06, -.5 + .02 * Math.sin(t) * sway, .14], KP = add([lerp(hang[0], 0, k1), lerp(hang[1], KY, k1) + .25 * Math.sin(k1 * PI), lerp(hang[2], 1.35, k1) - k2 * .72], [0, 0, 0]); let KR = mul(RT, mul(rz(S.turn * PI / 2 + (1 - k1) * .07 * Math.sin(t * 1.1) * sway), rx(k1 * PI / 2))), KO = at(KP), ks = 1, keyOn = S.fall < 1;
      if (S.fall > 0) { const f = S.fall, up = Math.sin(Math.min(1, f / .3) * PI / 2), dn = clamp((f - .18) / .82, 0, 1); ks = lerp(1, 3.4, sm(.1, .6, f)); const K0 = KO; KO = [lerp(K0[0], 0, sm(0, .3, f)), lerp(K0[1], 5.4, up) + (WY - 6.5) * dn * dn, lerp(K0[2], WZ, sm(0, .95, f))]; KR = mul(ry(f * 9), rx(.5 + f * 7)); }
      // on wide screens the names stand beside our lock (S.clear = the side): no other locks behind them
      if ((S.clear || 0) !== was) { was = S.clear || 0; Object.keys(LK).forEach(k => { gl.bindBuffer(gl.ARRAY_BUFFER, BUF[k].b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array([].concat(...LK[k].map(q => { const x = q[0] * was; return x > 1.5 && x < 5 && q[1] > -1.3 ? q.map((v, i) => i === 3 ? 0 : v) : q; })))); }); }
      const put = (a, i, v) => a.set(v, i * 12), bl = S.bloom; let ng = 0; const GL = BUF.glow.a, glow = (p, s, col, k) => { if (ng < 60 && k > .004) GL.set([...p, s, ...col, film ? k * .7 : k], ng++ * 8); };
      RO.forEach((q, i) => { const b = clamp(bl * 1.7 - (i % 5) * .13, 0, 1), e = b * b * (3 - 2 * b), z = -.2 + e * (.16 + q[2] * .35); put(BUF.rose.a, i, [q[0] * (.8 + .2 * e), q[1] * (.8 + .2 * e), z, q[2] * 1.12 * e, q[0] * .55, PI / 2 - q[1] * .5, 0, 1 + i * 1.7 + (1 - e) * 1.4, ...th.rose[q[3]], .15 + .85 * e]); }); LE.forEach((q, i) => { const e = sm(.25, 1, bl); put(BUF.leaf.a, i, [q[0] * .9, q[1] * .9, -.04 + .05 * e, .36 * e, 0, PI / 2, 0, 0, 1, 1, 1, 1]); const a = q[2]; put(BUF.leaf.a, i, [q[0] * .82, q[1] * .82, -.05 + .06 * e, .34 * e, 0, -PI / 2 + .25, -a + PI, 0, 1, 1, 1, 1]); });
      const LC = at([0, 0, .1]), sz = c.dist / 10.5;
      BT.forEach((q, i) => { const tint = th.pet[i % 3]; let P, s, a1 = i + t * .4, a2 = 0, a3 = 0;
        if (i < N1) { const u = S.bu - q[4] * .3, live = u > 0 && u < 4.5 && !rm, w = Math.max(0, u), a = q[0] * TAU, v = .5 + 1.7 * q[1], dr = (1 - Math.exp(-w * 1.7)) / 1.7; P = [LC[0] + Math.cos(a) * v * dr, LC[1] + (Math.sin(a) * v + 1.1) * dr - .22 * w * w - .1 * w + .1 * Math.sin(w * 3 + i), LC[2] + .4 + (.4 + 1.6 * q[2]) * dr]; s = live ? (.1 + .06 * q[3]) * Math.min(1, u * 6) * Math.min(1, 4.5 - u) : 0; a1 = i + w * 2; a2 = Math.sin(w * 3 + i) * 1.4; a3 = Math.cos(w * 2.4 + i); }
        else if (i < N1 + N2) { const y = ((q[1] * 9 - t * (.28 + .2 * q[2])) % 9 + 9) % 9; P = [c.x + ((q[0] * 2 - 1) * 4.4 + .4 * Math.sin(t * .5 + i)) * sz, c.y + (y - 4) * sz, c.z + (q[3] * 5 - 1.5) * sz + (c.z === 0 ? .9 : 0)]; s = (.07 + .05 * q[4]) * sz; if (P[1] < WY + .1) s = 0; a1 = t * .6 + i; a2 = t * .8 + i * 2; a3 = t * .5 + i * 3; }
        else { const j = i - N1 - N2, e = S.rip > 0 ? sm(q[4] * .45, .5 + q[4] * .5, S.rip) : 0, h = EVEN(j / N3), l = (1 + (q[0] - .5) * .2) * 4.1, fx = (q[1] * 2 - 1) * 14, fz = (q[2] * 2 - 1) * 10; P = [lerp(fx, h[0] * l + (q[3] - .5) * .3, e) + .08 * Math.sin(t * .7 + j), WY + .12 + .04 * Math.sin(t + j), WZ + lerp(fz, -h[1] * l + (q[1] - .5) * .3, e)]; s = e > 0 ? (.36 + .26 * q[3]) * Math.min(1, e * 3) : 0; a1 = q[0] * 6 + .2 * Math.sin(t * .3 + j); a2 = .12 * Math.sin(t + j); }
        put(BUF.bit.a, i, [...P, s, a1, a2, a3, 0, ...tint, 1]); });
      ['rose', 'leaf', 'bit'].forEach(k => { gl.bindBuffer(gl.ARRAY_BUFFER, BUF[k].b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, BUF[k].a); });
      const li = S.open * (.75 + .1 * Math.sin(t * 1.7) * sway) + S.E * .5, fire = Math.min(1.2, S.fire + S.E * .6); glow(add(LC, [0, 0, .2]), 2.1, [1, .68, .42], li * .12); glow(at([0, KY, .4]), .6, [1, .74, .42], fire * .6); for (let i = -2; i < 3; i++) glow([14 + i * 28, 12.5, .4], 9, [1, .68, .36], night * .42); glow([14, 12.5, .4], 3, [1, .85, .6], night * .5);
      // glints on the gold
      [[.62, .68, .26], [-.83, .42, .22], [.5, -.4, .24], [0, .02, .36], [-.3, .72, .24]].forEach((p, i) => { if (S.open < .05) glow(at(p), .17, [1, .9, .7], .9 * Math.pow(Math.max(0, Math.sin(t * .9 + i * 2.1)), 16)); }); if (S.fall > 0 && keyOn) glow(KO, 1.1, [1, .85, .55], .4);
      gl.bindBuffer(gl.ARRAY_BUFFER, BUF.glow.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, GL);

      const FZ = film && RG.size(W, H); if (film && !FZ) return paint(now, { W, H, px, py, rm }, false); if (film) [W, H] = FZ;
      const use = k => { const { p, u } = film && RG.PR[k] || PR[k]; gl.useProgram(p); const f3 = (n, v) => u[n] && gl.uniform3fv(u[n], v), f1 = (n, v) => u[n] && gl.uniform1f(u[n], v); f3('uCP', CP); if (u.uCR) gl.uniformMatrix3fv(u.uCR, false, CR); if (u.uF) gl.uniform2f(u.uF, fy / asp, fy); if (u.uSh) gl.uniform2f(u.uSh, c.sx, c.sy); f1('uT', t % 4000); f3('uHz', Q.hz); f3('uMd', Q.md); f3('uTp', Q.tp); f3('uHl', Q.hl); f3('uSunC', Q.sun); f3('uKey', Q.key); f3('uAmb', Q.amb); f3('uLk', LC); f3('uSun', SUN); f1('uStar', star); f1('uNight', night); f1('uMoon', th.moon ? 1 : 0); f1('uBlur', S.blur); f1('uOpen', li); f1('uFire', fire); f1('uRip', S.rip); f3('uNet', th.net); f3('uGold', th.gold); f3('uInk', th.ink); if (film) { f1('uSk', CP[1] < -20 ? 0 : S.pair ? .5 : 1); RG.uniforms(u); } return u; };
      const one = (u, k, R, O, s = 1) => { const g = G[k]; gl.uniformMatrix3fv(u.uR, false, R); gl.uniform3fv(u.uO, O); gl.vertexAttrib4f(5, 0, 0, 0, s); gl.vertexAttrib4f(6, 0, 0, 0, 0); gl.vertexAttrib4f(7, 1, 1, 1, 1); gl.bindVertexArray(g.va); gl.drawElements(gl.TRIANGLES, g.n, gl.UNSIGNED_SHORT, 0); };
      const many = (u, k, R = ID, O = [0, 0, 0], n) => { gl.uniformMatrix3fv(u.uR, false, R); gl.uniform3fv(u.uO, O); gl.bindVertexArray(G[k].va); gl.drawElementsInstanced(gl.TRIANGLES, G[k].n, gl.UNSIGNED_SHORT, 0, n || BUF[k].n); };
      // the map of the shadows is drawn anew every other frame, and seldom for the two on the bridge, who stand still; above the water nothing casts one
      let u; const bridge = CP[1] > -20, heart3 = () => { one(u, 'back', RT, OT); one(u, 'right', ...door(1)); one(u, 'left', ...door(-1)); if (bl > .01) many(u, 'rose', RT, OT); };
      if (film) { RG.light(KEYS[S.pair ? 1 : 0]); RG.shadow(() => { if (!bridge) return; u = use('sh'); heart3(); ['lockh', 'lockb'].forEach(k => many(u, k, ID, [0, 0, 0], BUF[k].near)); many(u, 'post'); one(u, 'rail', ID, [0, 0, 0]); if (keyOn) one(u, 'key', KR, KO, ks); if (S.pair) one(u, 'pair', ID, [7.6, DY, 5.2], 12.2); }, bridge ? (S.pair ? 'pair' + (nf++ >> 5) : 'lock' + (nf++ >> 1)) : 'none'); RG.open(); }
      u = use('mesh'); gl.uniform3fv(u.uE, [].concat(...th.en)); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TX); gl.uniform1i(u.uTx, 0);
      if (bridge) { heart3(); if (bl > .01) many(u, 'leaf', RT, OT); (S.pair ? ['lockhf', 'lockbf', 'post'] : ['lockh', 'lockb', 'post']).forEach(k => many(u, k)); one(u, 'rail', ID, [0, 0, 0]); if (S.pair) { gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); one(u, 'pair', ID, [7.6, DY, 5.2], 12.2); one(u, 'veil', ID, [7.6, DY, 5.2], 12.2); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); } }
      if (keyOn) { one(u, 'key', KR, KO, ks); if (S.fall <= 0) { const b = add(KO, app(KR, [0, .41, 0])); gl.uniform3fv(u.uRa, [1.07, 1.14, .0]); gl.uniform3fv(u.uRb, b); gl.uniform1f(u.uSag, .5 * Math.sin(k1 * PI / 2) + .02); } else { const b = add(KO, app(KR, [0, .41 * ks, 0])); gl.uniform3fv(u.uRa, add(b, [.5 * Math.sin(t * 3), 2.6 * Math.min(1, S.fall * 4), .4])); gl.uniform3fv(u.uRb, b); gl.uniform1f(u.uSag, .0); } one(u, 'ribbon', ID, [0, 0, 0]); }
      many(u, 'bit');
      gl.depthMask(false); use('bg'); gl.bindVertexArray(BUF.nv); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.enable(gl.BLEND); if (bridge) { gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); use('net'); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      gl.blendFunc(gl.ONE, gl.ONE); use('glow'); gl.bindVertexArray(BUF.glow.va); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, ng); gl.disable(gl.BLEND); gl.depthMask(true); gl.bindVertexArray(null);
      // no blur here: the far side is drawn out of focus by itself
      if (film) RG.close({ focus: c.dist, blur: 0, most: 0, bloom: .13, from: 1.35, vig: .24, knee: .7, split: true, contrast: .08 });
    }
    const st = SC.stage(host, Object.assign({ film: () => RG }, o), SRC, init, draw); if (st.ok) { st.state = S; st.film = () => !!(RG && RG.live); } return st;
  }
  window.WaadAhd3D = { create, theme, face, WY, WZ };
})();
