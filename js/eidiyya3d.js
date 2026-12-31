/* Waad — «eidiyya» in real-time 3D: the coin of an Eid gift on the stones of an old lane, seen from the height of a hand.
   It starts knotted in the corner of a grandmother's handkerchief, drops, rings and rolls out of the door: past new shoes
   and the date chalked on the stones, around the tray of feast cakes, under the swings, and off a step where it lies down
   with the family's name up. Models: eidiyyakit.js (our own, work/kits). Motion: eidiyyaroll.js. Metres; y up. */
(function () {
  'use strict';
  const SC = window.WaadScene, RL = window.WaadRoll, { clamp, lerp } = SC, PI = Math.PI, TAU = PI * 2;
  const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const nz = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); }, cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const mul = (a, b) => { const r = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) r[i * 4 + j] += b[i * 4 + k] * a[k * 4 + j]; return r; };
  const look = (e, t, up = [0, 1, 0]) => { const f = nz(t.map((x, i) => x - e[i])), r = nz(cr(f, up)), u = cr(r, f); return [r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dt(r, e), -dt(u, e), dt(f, e), 1]; };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const turn = (a, s = 1) => { const c = Math.cos(a) * s, n = Math.sin(a) * s; return [c, 0, -n, 0, s, 0, n, 0, c]; };

  // the way of the coin on the ground: out of the door, to the chalk, once around the tray, under the swings, to the step
  const STEP = 4.3, DROP = .16, TRAY = [2.15, 0, .02], R_TRAY = .27;
  const PTS = [[-1.02, .02], [-.7, .0], [-.3, .03], [.15, -.06], [.6, .03], [1.0, .10], [1.45, .2], [1.85, .27]];
  for (let i = 0; i <= 12; i++) { const a = PI / 2 + TAU * i / 12 * -1; PTS.push([TRAY[0] + Math.cos(a) * R_TRAY, TRAY[2] + Math.sin(a) * R_TRAY]); }
  PTS.push([2.5, .25], [2.9, .08], [3.35, -.06], [3.85, .02], [STEP, 0]);
  const WAY = RL.path(PTS, { r: .02, v: .5 });
  // the distance rolled where the coin passes nearest to a point
  const near = (x, z, from = 0, to = 1) => { let best = 0, bd = 1e9; for (let i = Math.floor(from * 600); i <= to * 600; i++) { const s = WAY.length * i / 600, p = WAY.at(Math.min(s, WAY.length - .001)).touch, e = (p[0] - x) ** 2 + (p[2] - z) ** 2; if (e < bd) { bd = e; best = s; } } return best; };

  // ---------- shaders ----------
  const V = '#version 300 es\nprecision highp float;precision highp sampler2DShadow;\n';
  const MVS = V + `layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec4 k; uniform mat4 VP, SM; uniform mat3 M; uniform vec3 at; out vec3 N, W, L; out vec4 C, Q;
    void main(){ W = M * p + at; N = M * n; L = p; C = k; Q = SM * vec4(W, 1.); gl_Position = VP * vec4(W, 1.); }`;
  const MFS = V + `in vec3 N, W, L; in vec4 C, Q; out vec4 o;
    uniform vec3 E, sun, sc, sky, gr, fog, tint; uniform float fd, ex, face, uT, sweet; uniform vec4 chalkBox, cakeBox; uniform sampler2DShadow S; uniform sampler2D T, T2, T3;
    float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
    float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
    float fb(vec2 p){ return .5 * ns(p) + .25 * ns(p * 2.1) + .125 * ns(p * 4.3) + .06 * ns(p * 9.); }
    float n3(vec3 p){ float z = floor(p.z), f = fract(p.z); f = f * f * (3. - 2. * f); return mix(ns(p.xy + z * 37.1), ns(p.xy + (z + 1.) * 37.1), f); }
    void main(){
      vec3 n = normalize(N), v = normalize(E - W); float m = floor(C.a * 255. + .5); if (dot(n, v) < 0.) n = -n;
      vec3 a = pow(C.rgb, vec3(2.2)) * tint; float spec = .03, gl = 20., wet = 0.;
      if (m == 20.) {
        vec2 z = W.xz / vec2(.34, .24); float rw = floor(z.y); z.x += .5 * mod(rw, 2.); vec2 i = floor(z), f = abs(fract(z) - .5);
        float j = smoothstep(.485, .462, max(f.x, f.y)); a *= (.72 + .5 * h(i)) * (.68 + .6 * fb(W.xz * 55.)); a *= mix(.34, 1., j);
        n = normalize(n + vec3(ns(W.xz * 160.) - .5, 0, ns(W.zx * 160. + 9.) - .5) * .3 + vec3(f.x, 0., f.y) * .06);
        // water sprinkled at dawn: darker, and it shines where the sun is
        wet = smoothstep(.58, .72, fb(W.xz * 3.2 + 4.)); a *= 1. - .38 * wet; spec = mix(.04, .5, wet); gl = mix(14., 140., wet);
        // chalk on the stones
        vec2 q = (W.xz - chalkBox.xy) / chalkBox.zw; if (q.x > 0. && q.x < 1. && q.y > 0. && q.y < 1.) { vec4 c = texture(T2, q); a = mix(a, pow(c.rgb, vec3(2.2)) * .92, c.a * (.55 + .45 * ns(W.xz * 420.))); }
      }
      if (m == 5.) { a *= .9 + .12 * ns(W.xy * 900.) + .08 * ns(W.zy * 900.); spec = .012; }
      if (m == 6.) { a *= .86 + .2 * ns(vec2(W.x * 260., W.z * 260.)); float d = smoothstep(.2, .08, length(fract(vec2(L.x + L.y, L.z - L.y) * 38.) - .5)); a = mix(a, vec3(.62, .5, .35), d * .7); spec = .01; }
      if (m == 21.) a *= .78 + .44 * fb((abs(N.x) > .5 ? W.zy : W.xy) * vec2(9., 4.));
      if (m == 22.) { float b = fb(L.xy * vec2(6., 1.) * 14.); a *= .6 + .8 * b; spec = .06; }
      if (m == 3.) { float s = n3(L * 2100.), q = n3(L * 700. + 5.); a = mix(a, vec3(.20, .15, .10), smoothstep(.62, .74, s * .62 + q * .38) * .8); spec = .05; gl = 60.; }
      if (m == 11.) { n = normalize(n + (vec3(n3(L * 1500.), n3(L * 1500. + 7.), n3(L * 1500. + 13.)) - .5) * .22); spec = .75; gl = 90.; }
      // a feast cake: the pastry, a piece of the date pressed into its top, and sugar over it
      if (sweet > .5) {
        // maamoul: pale golden semolina, browner where it touched the oven; the date is pressed in by the mould, not painted
        a = pow(mix(vec3(.78, .47, .17), vec3(.97, .72, .34), smoothstep(-.1, .75, n.y)), vec3(2.2)) * (.9 + .14 * n3(L * 650.) + .08 * n3(L * 1900.)) * tint; spec = .012;
        vec2 u = (W.xz - cakeBox.xy) / cakeBox.zw; float press = 0.; if (u.x > 0. && u.x < 1. && u.y > 0. && u.y < 1. && n.y > .15) { press = texture(T3, u).r; float ex_ = texture(T3, u + vec2(.006, 0.)).r - press, ez_ = texture(T3, u + vec2(0., .005)).r - press; n = normalize(n + vec3(ex_, 0., ez_) * .7); a *= 1. - .34 * press; }
        a = mix(a, vec3(.93, .91, .86), smoothstep(.56, .8, n3(L * 1150. + 3.) * .6 + n3(L * 3000.) * .4) * .42 * smoothstep(.72, .97, n.y) * (1. - press)); }
      // the hammered copper of the tray: every dent turns the light its own way
      if (m == 12.) { n = normalize(n + (vec3(n3(L * 130.), n3(L * 130. + 7.), n3(L * 130. + 13.)) - .5) * .3); a *= .86 + .28 * n3(L * 45.); }
      if (face > .5 && L.z < -.0008 && length(L.xy) < .0155) { float w = texture(T, vec2(.5 - L.x / .031, .5 - L.y / .031)).r, e = texture(T, vec2(.5 - L.x / .031 + .006, .5 - L.y / .031 - .006)).r; a *= mix(1., .24, w); n = normalize(n + vec3(w - e, w - e, 0) * .5); }
      vec3 q = Q.xyz / Q.w * .5 + .5; float s = 1.;
      if (q.x > 0. && q.x < 1. && q.y > 0. && q.y < 1.) { s = 0.; for (int i = 0; i < 12; i++) { float t = float(i) * 2.4, r = sqrt(float(i) + .5) * .00075; s += texture(S, vec3(q.xy + r * vec2(cos(t), sin(t)), q.z - .0014)); } s /= 12.; }
      float d = dot(n, sun); d = m == 7. || m == 5. ? d * .7 + .3 : d; d = max(d, 0.); vec3 am = mix(gr, sky, .5 + .5 * n.y), c, hh = normalize(sun + v);
      if (m == 1. || m == 12.) { vec3 r = reflect(-v, n); float e = smoothstep(-.25, .35, r.y); c = a * (mix(gr, sky * 1.5, e) * .95 + sc * s * (.25 * d + 2.2 * pow(max(dot(n, hh), 0.), 60.))); }
      else { c = a * (am + sc * s * d); c += (am * pow(1. - max(dot(n, v), 0.), 4.) * (.2 + wet) + sc * s * pow(max(dot(n, hh), 0.), gl) * spec * 4.) * .7; }
      if (m == 4.) c = a * 1.9;
      float f = 1. - exp(-pow(length(E - W) * fd, 2.)); c = mix(c, fog, f); c *= ex; c = c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14);
      o = vec4(pow(clamp(c, 0., 1.), vec3(1. / 2.2)), 1.); }`;
  const DVS = V + `layout(location=0) in vec3 p; uniform mat4 SM; uniform mat3 M; uniform vec3 at; void main(){ gl_Position = SM * vec4(M * p + at, 1.); }`;
  const DFS = V + `void main(){}`;
  const SVS = V + `out vec2 q; void main(){ q = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.); gl_Position = vec4(q, .99999, 1.); }`;
  const SFS = V + `in vec2 q; out vec4 o; uniform mat3 B; uniform vec2 k; uniform vec3 a, b, sun; uniform float ex, uT;
    float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
    float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
    void main(){ vec3 d = normalize(B * vec3(q * k, -1.)); vec3 c = mix(a, b, smoothstep(-.02, .55, d.y));
      vec2 w = d.xz / (abs(d.y) + .12) * 1.3 + uT * .012; float cl = smoothstep(.52, .86, .6 * ns(w) + .3 * ns(w * 2.3) + .14 * ns(w * 5.)) * smoothstep(.04, .2, d.y);
      c = mix(c, vec3(1.25, 1.15, 1.02), cl * .75); float su = max(dot(d, sun), 0.); c += vec3(1.3, .9, .5) * (pow(su, 8.) * .35 + pow(su, 900.) * 5.);
      c *= ex; c = c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14); o = vec4(pow(clamp(c, 0., 1.), vec3(1. / 2.2)), 1.); }`;
  const SRC = { main: [MVS, MFS], dep: [DVS, DFS], sky: [SVS, SFS] };

  // ---------- geometry made here, in the format of the kit: position, normal, colour, material ----------
  function geo() { return { v: [], ix: [] }; }
  function quad(G, a, b, c, d, col, m) { const u = b.map((x, i) => x - a[i]), w = d.map((x, i) => x - a[i]), n = nz(cr(u, w)), C = typeof col === 'string' ? rgb(col) : col, at = G.v.length / 10; [a, b, c, d].forEach(p => G.v.push(...p, ...n, ...C, m / 255)); G.ix.push(at, at + 1, at + 2, at, at + 2, at + 3); }
  function box(G, x0, x1, y0, y1, z0, z1, col, m) {
    quad(G, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], col, m); quad(G, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], col, m);
    quad(G, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], col, m); quad(G, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], col, m);
    quad(G, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], col, m); quad(G, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], col, m);
  }
  // a surface f(u, v) → point, smooth normals
  function surf(G, f, nu, nv, col, m) {
    const C = rgb(col), base = G.v.length / 10, e = 1e-3;
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = i / nu, v = j / nv, p = f(u, v), a = f(Math.min(1, u + e), v).map((x, k) => x - f(Math.max(0, u - e), v)[k]), b = f(u, Math.min(1, v + e)).map((x, k) => x - f(u, Math.max(0, v - e))[k]); G.v.push(...p, ...nz(cr(a, b)), ...C, m / 255); }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = base + i * (nv + 1) + j, b = a + nv + 1; G.ix.push(a, b, a + 1, b, b + 1, a + 1); }
  }
  // the grandmother's knee under her dress, and the floor of the room
  function room(th) {
    const G = geo();
    surf(G, (u, v) => { const a = v * TAU, x = lerp(-1.62, -.93, u), r = .085 + .03 * Math.sin(u * PI) + .006 * Math.sin(a * 5 + u * 9); return [x, .3 - .05 * u * u + r * Math.cos(a), -.22 + r * 1.35 * Math.sin(a)]; }, 24, 28, th.dress, 6);
    surf(G, (u, v) => { const a = v * TAU, y = lerp(0, .28, u), r = .1 + .05 * (1 - u) + .012 * Math.sin(a * 7); return [-.99 + r * .7 * Math.cos(a), y, -.22 + r * 1.3 * Math.sin(a)]; }, 10, 36, th.dress, 6);
    // a rug, the low wall of the doorway and its frame
    box(G, -1.75, -1.0, .001, .005, -.42, .42, th.rug, 5); box(G, -1.7, -1.05, .006, .007, -.36, .36, th.rug2, 5); box(G, -1.64, -1.11, .008, .009, -.3, .3, th.rug, 5);
    const x0 = -.9, x1 = -.82; [[-1.3, -.34], [.34, 1.3]].forEach(([a, b]) => box(G, x0, x1, 0, 1.9, a, b, th.inside, 21)); box(G, x0, x1, 1.15, 1.9, -.34, .34, th.inside, 21);
    [[-.36, -.32], [.32, .36]].forEach(([a, b]) => box(G, x0 - .012, x1 + .012, 0, 1.17, a, b, th.doors[0], 22)); box(G, x0 - .012, x1 + .012, 1.13, 1.17, -.36, .36, th.doors[0], 22);
    box(G, -2.6, -2.52, 0, 1.9, -1.3, 1.3, th.inside, 21); [-1.3, 1.22].forEach(z => box(G, -2.6, -.82, 0, 1.9, z, z + .08, th.inside, 21));
    return G;
  }
  // the lane: the ground with its one step, the houses, the bunting, the pots, the cakes' tray
  function lane(th) {
    const G = geo(), R = SC.rnd ? SC.rnd(31) : (() => { let s = 31; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
    const g = (x0, x1, y) => quad(G, [x0, y, 2.6], [x1, y, 2.6], [x1, y, -2.6], [x0, y, -2.6], th.ground, 20);
    g(-2.6, STEP, 0); g(STEP, 26, -DROP); quad(G, [STEP, -DROP, -2.6], [STEP, -DROP, 2.6], [STEP, 0, 2.6], [STEP, 0, -2.6], th.stone, 21); box(G, STEP - .07, STEP, 0, .004, -1.3, 1.3, th.stone, 21);
    for (const s of [-1, 1]) { let x = -.82, i = s > 0 ? 1 : 0; while (x < 11) {
      const w = .9 + .7 * R(), h = 1.7 + 1.1 * R(), z = s * (1.02 + .16 * R()), y0 = x > STEP - .2 ? -DROP : 0, col = th.walls[i % th.walls.length], door = th.doors[(i + 1) % th.doors.length], f = d => z - s * d;
      const b = (a0, a1, c0, c1, d, c, m) => box(G, a0, a1, c0, c1, Math.min(f(d), z), Math.max(f(d), z), c, m);
      box(G, x, x + w, y0 - .02, h, Math.min(z, z + s * .8), Math.max(z, z + s * .8), col, 21);
      b(x - .02, x + w + .02, h - .06, h + .03, .05, th.trim, 21); b(x, x + w, y0, y0 + .12, .012, th.stone, 21);
      const dx = x + w * (.25 + .4 * R()), dw = .34, dh = .8 + .12 * R();
      b(dx, dx + dw, y0, y0 + dh, .012, door, 22); [dx - .045, dx + dw].forEach(q => b(q, q + .045, y0, y0 + dh + .05, .035, th.trim, 21)); b(dx - .045, dx + dw + .045, y0 + dh, y0 + dh + .06, .035, th.trim, 21);
      b(dx - .09, dx + dw + .09, y0, y0 + .035, .14, th.stone, 21); b(dx + dw - .09, dx + dw - .06, y0 + dh * .5, y0 + dh * .53, .03, '#C9A24A', 1);
      [.12, .62].forEach(q => { if (R() < .85) { const wx = x + w * q, wy = 1.06 + .12 * R(); b(wx, wx + .24, wy, wy + .34, .01, '#2B4350', 22); [wx - .14, wx + .25].forEach(a => b(a, a + .12, wy, wy + .34, .028, door, 22)); b(wx - .03, wx + .27, wy - .035, wy, .06, th.trim, 21);
        if (R() < .6) { b(wx, wx + .24, wy - .12, wy - .035, .08, '#A4502F', 21); for (let k = 0; k < 8; k++) b(wx + .02 + k * .026, wx + .048 + k * .026, wy - .045, wy - .005 + .03 * R(), .03 + .05 * R(), k % 3 ? '#4E7A3A' : '#D8404A', 5); } } });
      x += w + .012; i++;
    } }
    // paper flags on strings across the lane
    const C = ['#D9402F', '#F4B63A', '#2F97A0', '#8F5FC0', '#FFF3DC', '#4C9A5B'];
    [.55, 1.45, 2.7, 3.55, 4.9, 6.3, 7.9].forEach((x, i) => { const y = 1.28 + .2 * ((i * 7) % 3) / 2 + i * .03; let py = null, pz = null; for (let k = 0; k <= 26; k++) { const u = k / 26, z = (u - .5) * 2.2, yy = y - .2 * Math.sin(u * PI), xx = x + .06 * (u - .5) * ((i % 2) ? 1 : -1);
      if (py != null) quad(G, [xx, py, pz], [xx, yy, z], [xx, yy - .006, z], [xx, py - .006, pz], '#8A6A48', 5); py = yy; pz = z;
      if (k < 26 && k % 2 === 0) quad(G, [xx, yy - .004, z + .005], [xx, yy - .014, z + .075], [xx + .004, yy - .13, z + .042], [xx + .004, yy - .12, z + .04], C[(k / 2 + i) % 6], 5); } });
    // the frames the swings hang from
    [[3.35, .46], [4.05, -.5]].forEach(([x, z]) => { const y0 = x > STEP - .2 ? 0 : 0; [-.3, .3].forEach(o => box(G, x + o - .018, x + o + .018, y0 - DROP, 1.66, z + Math.sign(z) * .2, z + Math.sign(z) * .236, '#8A5A2E', 22)); box(G, x - .34, x + .34, 1.62, 1.665, z - .02, z + .02, '#8A5A2E', 22); box(G, x - .318, x - .282, 1.62, 1.66, Math.min(z, z + Math.sign(z) * .22), Math.max(z, z + Math.sign(z) * .22), '#8A5A2E', 22); box(G, x + .282, x + .318, 1.62, 1.66, Math.min(z, z + Math.sign(z) * .22), Math.max(z, z + Math.sign(z) * .22), '#8A5A2E', 22); });
    // clay pots with basil by some doors
    [[.45, -.82], [1.3, -.86], [3.1, .8], [3.95, -.8], [5.4, .78]].forEach(([x, z], i) => { const y0 = x > STEP ? -DROP : 0; surf(G, (u, v) => { const a = v * TAU, r = .035 + .035 * Math.sin(u * 2.6 + .3); return [x + r * Math.cos(a), y0 + u * .13, z - r * Math.sin(a)]; }, 8, 16, '#B5643A', 21); for (let k = 0; k < 22; k++) { const a = k * 2.4, r = .055 * Math.sqrt((k + .5) / 22); surf(G, (u, v) => { const b = v * TAU, e = u * PI; return [x + r * Math.cos(a) + .022 * Math.sin(e) * Math.cos(b), y0 + .15 + .06 * (1 - (k / 22)) + .016 * Math.cos(e), z + r * Math.sin(a) - .022 * Math.sin(e) * Math.sin(b)]; }, 4, 6, k % 4 ? '#4E7A3A' : '#6A9444', 5); } });
    // the low round tray of the cakes: hammered copper with a rolled rim and two rings cut into it
    const disc = (r0, r1, y0, y1, col, m) => surf(G, (u, v) => { const a = v * TAU, r = lerp(r0, r1, u); return [TRAY[0] + r * Math.cos(a), lerp(y0, y1, u), TRAY[2] - r * Math.sin(a)]; }, 3, 56, col, m);
    disc(.001, .2, .012, .012, '#B56B3C', 12); disc(.2, .214, .012, .026, '#B56B3C', 12); [[.128, '#7E4526'], [.194, '#7E4526']].forEach(([r, c]) => disc(r, r + .004, .0126, .0126, c, 1));
    surf(G, (u, v) => { const a = v * TAU, b = u * TAU, r = .217 + .006 * Math.cos(b); return [TRAY[0] + r * Math.cos(a), .027 + .006 * Math.sin(b), TRAY[2] - r * Math.sin(a)]; }, 8, 64, '#D08A55', 1);
    return G;
  }
  // a round-ended limb from a to b
  function limb(G, a, b, r0, r1, col, m, nv = 12) {
    const d = nz(b.map((x, i) => x - a[i])), p = nz(cr(d, Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), q = cr(d, p), len = Math.hypot(...b.map((x, i) => x - a[i]));
    surf(G, (u, v) => { const t = v * TAU, k = u * (len + r0 + r1) - r0, r = k < 0 ? r0 * Math.sqrt(Math.max(.0004, 1 - (k / r0) ** 2)) : k > len ? r1 * Math.sqrt(Math.max(.0004, 1 - ((k - len) / r1) ** 2)) : lerp(r0, r1, k / len); return a.map((x, i) => x + d[i] * k + (p[i] * Math.cos(t) + q[i] * Math.sin(t)) * r); }, nv > 12 ? 26 : 18, nv, col, m);
  }
  // the small cloth purse of the gift, open on the stones: red, a gold-stitched band, a drawstring round the lip
  function purse() {
    const G = geo(), ring = (pts, col, m, nu = 5) => surf(G, (u, v) => { const a = v * TAU, k = u * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(k)), f = k - i, r = lerp(pts[i][0], pts[i + 1][0], f), y = lerp(pts[i][1], pts[i + 1][1], f), w = 1 + (r > .03 ? .06 * Math.sin(a * 11) * y / .034 : 0); return [r * w * Math.cos(a), y, -r * w * Math.sin(a)]; }, nu, 56, col, m);
    ring([[.001, .007], [.042, .007]], '#C9973F', 5, 2);
    ring([[.042, .002], [.058, .01], [.055, .022], [.046, .028], [.06, .036]], '#9C2438', 5, 16);
    ring([[.0595, .0125], [.0588, .0155]], '#E2B14C', 1, 1); ring([[.0575, .0185], [.056, .0205]], '#E2B14C', 1, 1);
    surf(G, (u, v) => { const a = v * TAU, b = u * TAU, r = .048 + .0022 * Math.cos(b); return [r * Math.cos(a), .0285 + .0022 * Math.sin(b), -r * Math.sin(a)]; }, 6, 48, '#E2B14C', 1);
    [-1, 1].forEach(q => { limb(G, [.02 * q, .029, .045], [.035 * q, .004, .085], .0022, .0022, '#E2B14C', 1); limb(G, [.035 * q, .004, .085], [.035 * q, .006, .097], .006, .004, '#9C2438', 5); });
    return G;
  }
  // the child's reaching hand, only ever a shadow: flat, above the purse, so that it falls on the stones
  function reach() {
    const G = geo(), k = '#000000';
    surf(G, (u, v) => { const a = v * TAU, e = u * PI; return [.05 * Math.cos(e), .006 * Math.sin(e) * Math.sin(a), .055 * Math.sin(e) * Math.cos(a)]; }, 10, 16, k, 5);
    [-.04, -.013, .013, .04].forEach((z, i) => limb(G, [-.04, 0, z], [-.1 - (i === 1 || i === 2 ? .018 : 0), 0, z * 1.5], .012, .01, k, 5));
    limb(G, [0, 0, .05], [-.05, 0, .095], .015, .012, k, 5); limb(G, [.04, 0, 0], [.34, .05, .03], .026, .036, k, 5);
    return G;
  }
  // a child standing in the morning sun: never drawn, only its shadow falls on the stones
  function child() {
    const G = geo(), k = '#000000';
    [-.07, .07].forEach(z => limb(G, [0, .03, z], [0, .36, z * .7], .035, .045, k, 5));
    surf(G, (u, v) => { const a = v * TAU, r = lerp(.17, .075, u); return [r * .5 * Math.cos(a), lerp(.3, .66, u), r * Math.sin(a)]; }, 6, 20, k, 5);
    surf(G, (u, v) => { const a = v * TAU, e = u * PI; return [.09 * Math.sin(e) * Math.cos(a), .79 + .095 * Math.cos(e), .09 * Math.sin(e) * Math.sin(a)]; }, 10, 16, k, 5);
    [-1, 1].forEach(q => surf(G, (u, v) => { const a = v * TAU, e = u * PI; return [.05 * Math.sin(e) * Math.cos(a), .84 + .045 * Math.cos(e), q * .1 + .045 * Math.sin(e) * Math.sin(a)]; }, 6, 10, k, 5));
    limb(G, [0, .62, -.07], [0, .45, -.3], .032, .024, k, 5); limb(G, [0, .62, .07], [0, .78, .27], .032, .024, k, 5);
    return G;
  }
  const CAKES = [[0, 0], [-.1, -.066], [.1, -.066], [-.1, .072], [.1, .072], [0, -.132], [0, .132]];

  // the looks of the three colourways
  function theme(tpl) {
    const va = tpl && tpl.va || '';
    const base = { ground: '#DCB893', stone: '#C9A87E', trim: '#FFF3DC', walls: ['#F0C98A', '#E6A27C', '#9CC7BD', '#F3E0BD'], doors: ['#2F7F8A', '#C2472F', '#4F7F57', '#C78A2F'], dress: '#2A3550', rug: '#7E2A33', rug2: '#C9A15A', inside: '#B99572', low: [1.0, .86, .62], high: [.36, .62, .86], sun: [3.6, 2.8, 1.75], sky: [.46, .6, .78], bounce: [.42, .31, .2], cloth: [1, 1, 1] };
    if (va === 'mint') Object.assign(base, { ground: '#C3D2B4', stone: '#A9BC98', walls: ['#BFD9C4', '#F3E6C4', '#8FB9B2', '#E7D3A8'], doors: ['#1F6A66', '#3E7C55', '#B5542F', '#2F5F8A'], high: [.3, .66, .74], low: [.95, .9, .7], dress: '#24453C', rug: '#1F5D55' });
    if (va === 'rose') Object.assign(base, { ground: '#E3B7A2', stone: '#C99682', walls: ['#F2C1B4', '#F6DFC8', '#D99CA0', '#F0D4A0'], doors: ['#8C3A5A', '#2F6E7F', '#B4483A', '#6A4A8C'], high: [.55, .6, .86], low: [1.05, .82, .66], sun: [3.7, 2.6, 1.8], dress: '#4A2440', rug: '#8C3450' });
    return base;
  }

  // o.tick(S, now, { asp, dt }) sets S.cam { eye, at, fov }, S.coin { p, m }, S.guest (a second coin or null), S.hanky
  // { t: 0 tied .. 1 open }, S.pop (seconds since the crackers, -1 none), S.world (world time, s), S.sh { at, r }
  function create(host, o) {
    const th = o.theme, S = { cam: { eye: [-.2, .1, 0], at: [.4, .06, 0], fov: 44 }, coin: { p: [0, .02, 0], m: ID }, guest: null, bag: null, hand: null, kid: null, hanky: 1, pop: -1, world: 0, sh: { at: [.35, 0, 0], r: 1.25 }, ready: false };
    let gl, PR, M = null, sh = null, SZ = 1024, faces = [], deco = [], conf = null, quadN = 0;
    const small = matchMedia('(pointer:coarse)').matches || innerWidth < 600, NC = 520;
    const vao = (v, ix, dyn) => { const a = gl.createVertexArray(), vb = gl.createBuffer(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, v instanceof Float32Array ? v : new Float32Array(v), dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(ix), gl.STATIC_DRAW); [[0, 3, 0], [1, 3, 12], [2, 4, 24]].forEach(([i, n, at]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 40, at); }); gl.bindVertexArray(null); return { a, n: ix.length, vb }; };
    function kit(K) {
      const out = {}; for (const k in K) { const q = K[k], b = Uint8Array.from(atob(q.d), x => x.charCodeAt(0)), D = new DataView(b.buffer), v = [], ix = [], s = j => (b[j] > 127 ? b[j] - 256 : b[j]) / 127;
        for (let j = 0; j < q.n; j++) { const at = j * 14; for (let t = 0; t < 3; t++) v.push(q.lo[t] + D.getUint16(at + t * 2, true) / 65535 * (q.hi[t] - q.lo[t])); v.push(s(at + 6), s(at + 7), s(at + 8), b[at + 9] / 255, b[at + 10] / 255, b[at + 11] / 255, b[at + 12] / 255); }
        for (let j = q.n * 14; j < b.length; j += 2) ix.push(D.getUint16(j, true)); out[k] = vao(v, ix); }
      return out;
    }
    const tex = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); return t; };
    const paint = (t, cv) => { gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.activeTexture(gl.TEXTURE0); };
    const kept = {};
    function init(g, programs) {
      gl = g; PR = programs; SZ = small ? 1024 : 2048;
      M = kit(window.WaadEidiyyaKit); const r = room(th), l = lane(th); M.room = vao(r.v, r.ix); M.lane = vao(l.v, l.ix); [['purse', purse()], ['reach', reach()], ['child', child()]].forEach(([k, G]) => { M[k] = vao(G.v, G.ix); });
      // the confetti: one buffer written anew while it falls
      const ix = []; for (let i = 0; i < NC; i++) ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); conf = vao(new Float32Array(NC * 40), ix, true); conf.d = new Float32Array(NC * 40);
      const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, SZ, SZ, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
      [[gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(q => gl.texParameteri(gl.TEXTURE_2D, ...q));
      gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.bindFramebuffer(gl.FRAMEBUFFER, null); sh = { t, f };
      faces = [tex(), tex()]; deco = [tex(), tex()];
      if (kept.name) paint(faces[0], kept.name); if (kept.guest) paint(faces[1], kept.guest); if (kept.chalk) paint(deco[0], kept.chalk); if (kept.cake) paint(deco[1], kept.cake);
    }
    // confetti from the two crackers and from the roofs: each paper has its own start, spin and flutter
    function confetti(t, c0) {
      const d = conf.d, C = ['#D9402F', '#F4B63A', '#2F97A0', '#8F5FC0', '#FFF3DC', '#E86A8A'].map(rgb), h = i => { const x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); };
      for (let i = 0; i < NC; i++) {
        const roof = i % 2, side = i % 4 < 2 ? -1 : 1, a = h(i + 1) * TAU, sp = h(i + 2), t1 = Math.max(0, t - h(i + 3) * .25), k = 1 - Math.exp(-t1 * 3.2);
        const p0 = roof ? [c0[0] + (h(i + 4) - .35) * 1.6, 1.55 + h(i + 5) * .4, side * .85] : [c0[0] + .06, c0[1] + .03, side * .2];
        const v0 = roof ? [(h(i + 6) - .5) * .5, .15 + sp * .3, -side * (.25 + sp * .6)] : [Math.cos(a) * .22 * sp, .55 + sp * .5, -side * (.15 + sp * .35) + Math.sin(a) * .12];
        const fall = Math.max(0, t1 - .25) * (.16 + .1 * h(i + 7));
        let p = [p0[0] + v0[0] * k / 1.6 + .03 * Math.sin(t1 * 4 + i), p0[1] + v0[1] * k / 1.6 - fall, p0[2] + v0[2] * k / 1.6 + .03 * Math.cos(t1 * 3 + i)];
        if (Math.abs(p[0] - c0[0]) < .1 && Math.abs(p[2] - c0[2]) < .09) p[2] += p[2] < c0[2] ? -.13 : .13;
        const floor = (p[0] > STEP ? -DROP : 0) + .002 + h(i) * .001, down = p[1] < floor; if (down) p[1] = floor;
        const s = t1 > 0 ? .006 + .005 * h(i + 8) : 0, sp1 = down ? h(i + 9) * TAU : t1 * (5 + 7 * h(i + 9)) + i, tl = down ? 0 : Math.sin(t1 * 6 + i * 2);
        const u = [Math.cos(sp1) * s, tl * s, Math.sin(sp1) * s], w = [-Math.sin(sp1) * s * .6, down ? 0 : Math.cos(t1 * 5 + i) * s * .6, Math.cos(sp1) * s * .6], n = down ? [0, 1, 0] : nz(cr(w, u)), col = C[i % 6];
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([x, y], j) => d.set([p[0] + u[0] * x + w[0] * y, p[1] + u[1] * x + w[1] * y, p[2] + u[2] * x + w[2] * y, n[0], n[1], n[2], col[0], col[1], col[2], 5 / 255], (i * 4 + j) * 10));
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, conf.vb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, d);
    }
    function list() {
      const t = S.world, A = .33, L = 1.9, L0 = [];
      const put = (mesh, at = [0, 0, 0], M3 = ID, x) => L0.push([mesh, at, M3, x]);
      const c = S.coin, near0 = c.p[0] < -.3;
      put(M.coin, c.p, c.m, { face: 1 });
      if (S.guest) put(M.coin, S.guest.p, S.guest.m, { face: 2 });
      if (S.bag) put(M.purse, S.bag);
      if (S.hand) put(M.reach, S.hand, [1.4, 0, 0, 0, 1.4, 0, 0, 0, 1.4], { shade: 1 });
      if (S.kid) put(M.child, S.kid, ID, { shade: 1 });
      if (near0 || S.cam.eye[0] < 0) put(M.room);
      put(M.lane);
      // the handkerchief: knotted on the knee, then loose and opening out
      const u = S.hanky;
      if (u < .55) { const k = u / .55, w = 1 + .35 * k, y = 1 - .55 * k; put(M.hankyTied, [-1.2, .405 - .02 * k, -.2], turn(.5 + 1.4 * k).map((q, i) => q * (Math.floor(i / 3) === 1 ? y : w) * .62)); }
      else { const k = sm(.55, 1, u); put(M.hankyOpen, [-1.22, .392, -.2], turn(1.9 + .25 * k).map((q, i) => q * (Math.floor(i / 3) === 1 ? 1 + .9 * (1 - k) : .28 + .2 * k))); }
      CAKES.forEach(([x, z], i) => put(M.cake, [TRAY[0] + x, .013, TRAY[2] + z], turn(i * 1.3, 1.38), { cake: 1 }));
      // new shoes by the doors, a toy horse, the crackers
      put(M.shoe, [.72, 0, -.5], turn(2.5)); put(M.shoe, [.83, 0, -.57], turn(2.2)); put(M.shoe, [1.2, 0, .46], turn(-.7)); put(M.shoe, [1.29, 0, .39], turn(-.5));
      put(M.horse, [1.55, 0, -.42], turn(2.6)); put(M.horse, [3.75, 0, .5], turn(-2.2));
      const gy = STEP < 0 ? 0 : -DROP; put(M.popper, [STEP + .34, gy + .0, .3], turn(0)); put(M.popper, [STEP + .36, gy, -.3], turn(1)); 
      // two boat swings, as slow as their ropes make them (the whole world runs at half speed)
      [[3.35, .46, A, 0], [4.05, -.5, A * .8, 2.2]].forEach(([x, z, a, ph]) => { const sw = RL.swing(t, L, a, ph), co = Math.cos(sw), si = Math.sin(sw), c = S.cam.eye; /* a boat the eye would pass through is left out: it would fill the whole screen */ if (Math.abs(c[0] - x) < .55 && Math.abs(c[1] - (1.62 - .7 * L * co)) < .32 && Math.abs(c[2] - (z - .7 * L * si)) < .45) return; put(M.swing, [x, 1.62, z], [.7, 0, 0, 0, .7 * co, .7 * si, 0, -.7 * si, .7 * co]); });
      return L0;
    }
    function draw(now, v) {
      if (!M) return; const { W, H, px, py, rm } = v; if (o.tick) o.tick(S, now, { asp: W / H, W, H });
      const s = nz([.74, .46, .17]), R = S.sh.r, e = S.sh.at.map((x, i) => x + s[i] * R * 3), OR = [1 / R, 0, 0, 0, 0, 1 / R, 0, 0, 0, 0, -1 / (3 * R), 0, 0, 0, -1, 1], SMx = mul(OR, look(e, S.sh.at));
      const eye = [S.cam.eye[0], S.cam.eye[1] - py * .004, S.cam.eye[2] + px * .008], n = S.near || .012, f = 60, k = 1 / Math.tan(S.cam.fov * PI / 360), view = look(eye, S.cam.at), VP = mul([k * H / W, 0, 0, 0, 0, k, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0], view);
      const items = list(), popping = S.pop >= 0; if (popping) confetti(S.pop, S.land || S.coin.p);
      let U = PR.dep.u; gl.bindFramebuffer(gl.FRAMEBUFFER, sh.f); gl.viewport(0, 0, SZ, SZ); gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(PR.dep.p); gl.uniformMatrix4fv(U.SM, false, SMx);
      for (const [mesh, at, m3] of items) { if (mesh === M.room && S.cam.eye[0] < -.95) continue; gl.uniformMatrix3fv(U.M, false, m3); gl.uniform3fv(U.at, at); gl.bindVertexArray(mesh.a); gl.drawElements(gl.TRIANGLES, mesh.n, gl.UNSIGNED_INT, 0); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.disable(gl.DEPTH_TEST); gl.useProgram(PR.sky.p); U = PR.sky.u; gl.uniformMatrix3fv(U.B, false, [view[0], view[4], view[8], view[1], view[5], view[9], view[2], view[6], view[10]]); gl.uniform2f(U.k, W / H / k, 1 / k); gl.uniform3fv(U.a, th.low); gl.uniform3fv(U.b, th.high); gl.uniform3fv(U.sun, s); gl.uniform1f(U.ex, .86); gl.uniform1f(U.uT, rm ? 3 : now / 1000 % 3000); gl.bindVertexArray(null); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.enable(gl.DEPTH_TEST);
      U = PR.main.u; gl.useProgram(PR.main.p);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, sh.t); gl.uniform1i(U.S, 0); gl.uniform1i(U.T, 1); gl.uniform1i(U.T2, 2); gl.uniform1i(U.T3, 3);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, deco[0]); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, deco[1]);
      gl.uniformMatrix4fv(U.VP, false, VP); gl.uniformMatrix4fv(U.SM, false, SMx); gl.uniform3fv(U.E, eye); gl.uniform3fv(U.sun, s); gl.uniform3fv(U.sc, th.sun); gl.uniform3fv(U.sky, th.sky); gl.uniform3fv(U.gr, th.bounce); gl.uniform3fv(U.fog, th.low); gl.uniform1f(U.fd, .075); gl.uniform1f(U.ex, .86); gl.uniform1f(U.uT, now / 1000 % 3000);
      gl.uniform4f(U.chalkBox, .74, -.17, .56, .44); gl.uniform4f(U.cakeBox, TRAY[0] - .14, TRAY[2] - .18, .28, .36); gl.uniform3f(U.tint, 1, 1, 1);
      gl.activeTexture(gl.TEXTURE1);
      for (const [mesh, at, m3, x] of items) { if (x && x.shade) continue; gl.uniformMatrix3fv(U.M, false, m3); gl.uniform3fv(U.at, at); const f = x && x.face || 0; gl.uniform1f(U.face, f ? 1 : 0); gl.uniform1f(U.sweet, x && x.cake ? 1 : 0); if (f) gl.bindTexture(gl.TEXTURE_2D, faces[f - 1]); gl.bindVertexArray(mesh.a); gl.drawElements(gl.TRIANGLES, mesh.n, gl.UNSIGNED_INT, 0); }
      if (popping) { gl.uniformMatrix3fv(U.M, false, ID); gl.uniform3f(U.at, 0, 0, 0); gl.uniform1f(U.face, 0); gl.uniform1f(U.sweet, 0); gl.bindVertexArray(conf.a); gl.drawElements(gl.TRIANGLES, conf.n, gl.UNSIGNED_INT, 0); }
      gl.bindVertexArray(null); gl.activeTexture(gl.TEXTURE0); S.ready = true; if (o.drawn) o.drawn(S);
    }
    const st = SC.stage(host, Object.assign({ dpr: 1.5 }, o), SRC, init, draw);
    if (st.ok) {
      st.state = S;
      // the pictures drawn by the page: the name on the coin, the guest's name, the chalk on the stones, the cakes
      st.picture = (what, cv) => { kept[what] = cv; if (what === 'name') paint(faces[0], cv); else if (what === 'guest') paint(faces[1], cv); else paint(deco[what === 'chalk' ? 0 : 1], cv); };
    }
    return st;
  }

  window.WaadEidiyya3D = { create, theme, WAY, near, STEP, DROP, TRAY };
})();
