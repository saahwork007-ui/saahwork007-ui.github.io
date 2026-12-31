/* Waad — «fanoos» in real-time 3D: one small sitting room lit by one flame. A flat sheet of brass lies on an anvil; holes
   are punched in it, it rolls into a lantern, rises on its chain, and everything its holes let through falls on the walls,
   the cushions and the carpet. The holes on the brass and the light in the room come from one picture, so what is punched
   is exactly what shows. Units are metres, the floor is y = 0, the eye looks towards -z. All of it is made here in code. */
(function () {
  'use strict';
  const SC = window.WaadScene, { kit, rnd } = window.WaadRawda3D.M, { lin } = SC.m, { clamp, lerp } = SC, PI = Math.PI, TAU = PI * 2;
  const WALL = 1, WOOD = 2, FLOOR = 3, CLOTH = 4, BRASS = 5, SHEET = 6, NUT = 7, IRON = 8;
  const R = .22, H = .52, W = TAU * R, X = 2.1, BACK = -2.5, FRONT = 3.6, TOP = 3;
  const LAMP = [.12, 1.92, -.55], ANVIL = [0, .77, .9];
  const TW = 1024, TH = 384; // the picture of the holes: once round the lantern, from its foot to its head

  // ---------- the pattern: every hole once, in the order the nail takes them ----------
  const HOLES = (() => {
    const out = [], rn = rnd(5), put = (x, y, r, a = 0, rx = r) => out.push({ x: (x % TW + TW) % TW, y, r, rx, a });
    for (let k = 0; k < 8; k++) {
      const c = k * 128 + 64, m = 192;
      put(c, m, 13); for (let i = 0; i < 8; i++) { const a = i * PI / 4; put(c + 27 * Math.cos(a), m + 27 * Math.sin(a), 5, a, 11); }
      for (let i = 0; i < 16; i++) { const a = (i + .5) * PI / 8, q = i % 2 ? 46 : 56; put(c + q * Math.cos(a), m + q * Math.sin(a), 4.5); }
      // a pointed arch of small holes over and under each star
      for (let i = -5; i <= 5; i++) { const u = i / 5, y = 62 + 40 * Math.pow(Math.abs(u), 1.6); put(c + u * 52, y, 4); put(c + u * 52, TH - y, 4); }
      put(c, 40, 8, -PI / 2, 14); put(c, TH - 40, 8, PI / 2, 14);
      const s = k * 128; for (let i = 0; i < 5; i++) put(s, 120 + i * 36, i === 2 ? 9 : 4 + (i % 2)); put(s - 15, 192, 5); put(s + 15, 192, 5);
      for (let i = 0; i < 8; i++) { put(s + i * 16 + 8, 14, 3.6); put(s + i * 16 + 8, TH - 14, 3.6); }
    }
    const key = h => Math.hypot((h.x - 576) * .55, h.y - 192) + rn() * 40; return out.map(h => [key(h), h]).sort((a, b) => a[0] - b[0]).map(a => a[1]);
  })();
  function drawHoles(g, n) {
    g.fillStyle = '#000'; g.fillRect(0, 0, TW, TH); g.fillStyle = '#fff';
    for (let i = 0; i < n; i++) { const h = HOLES[i]; [0, h.x < 24 ? TW : h.x > TW - 24 ? -TW : null].forEach(o => { if (o === null) return; g.beginPath(); g.ellipse(h.x + o, h.y, h.rx, h.r, h.a, 0, TAU); g.fill(); }); }
  }

  // ---------- the room ----------
  function quad(K, a, b, c, d, col, m) {
    const u = b.map((x, i) => x - a[i]), v = d.map((x, i) => x - a[i]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1, C = typeof col === 'string' ? lin(col) : col, at = K.v.length / 12;
    [[a, 0, 0], [b, 1, 0], [c, 1, 1], [d, 0, 1]].forEach(([p, s, t]) => K.v.push(...p, n[0] / l, n[1] / l, n[2] / l, ...C, m, s, t)); K.ix.push(at, at + 1, at + 2, at, at + 2, at + 3);
  }
  function box(K, x0, x1, y0, y1, z0, z1, col, m) {
    quad(K, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], col, m); quad(K, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], col, m);
    quad(K, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], col, m); quad(K, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], col, m);
    quad(K, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], col, m);
  }
  // a soft pillow: a box whose corners are rounded and whose faces swell
  const pillow = (K, c, s, col, m = CLOTH) => K.surf((u, w) => { const a = w * TAU, e = (u - .5) * PI, f = (x, p) => Math.sign(x) * Math.pow(Math.abs(x), p); return [c[0] + s[0] * f(Math.cos(e), .45) * f(Math.sin(a), .45), c[1] + s[1] * f(Math.sin(e), .8), c[2] + s[2] * f(Math.cos(e), .45) * f(Math.cos(a), .45)]; }, 10, 24, col, m);
  const bolster = (K, a, b, r, col) => { K.tube(u => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)], u => r * (u < .04 || u > .96 ? .7 : 1), 14, 14, col, CLOTH); [a, b].forEach(p => K.ball(p, [r * .45, r * .45, r * .45], '#C99A4E', BRASS, 6)); };
  function room(th) {
    const K = kit(), c = th.c, w = c.wall, rn = rnd(11);
    quad(K, [-X, 0, FRONT], [X, 0, FRONT], [X, 0, BACK], [-X, 0, BACK], c.floor, FLOOR);
    quad(K, [-X, TOP, BACK], [X, TOP, BACK], [X, TOP, FRONT], [-X, TOP, FRONT], c.ceil, WALL);
    quad(K, [-X, 0, BACK], [X, 0, BACK], [X, TOP, BACK], [-X, TOP, BACK], w, WALL);
    quad(K, [-X, 0, FRONT], [-X, 0, BACK], [-X, TOP, BACK], [-X, TOP, FRONT], w, WALL);
    quad(K, [X, 0, BACK], [X, 0, FRONT], [X, TOP, FRONT], [X, TOP, BACK], w, WALL);
    quad(K, [X, 0, FRONT], [-X, 0, FRONT], [-X, TOP, FRONT], [X, TOP, FRONT], w, WALL);
    // wooden beams across the ceiling, a rail round the walls
    for (let z = BACK + .5; z < 2.5; z += .95) box(K, -X, X, TOP - .12, TOP - .01, z, z + .13, c.wood, WOOD);
    box(K, -X, X, 2.34, 2.4, BACK, BACK + .05, c.wood, WOOD); box(K, -X, -X + .05, 2.34, 2.4, BACK, FRONT, c.wood, WOOD); box(K, X - .05, X, 2.34, 2.4, BACK, FRONT, c.wood, WOOD);
    // the sitting places along three walls: a low base, a mattress, cushions against the wall, bolsters between them
    box(K, -X + .06, X - .06, 0, .13, BACK + .03, BACK + .66, c.wood, WOOD); [-X + .06, X - .68].forEach(x => box(K, x, x + .62, 0, .13, BACK + .66, 1.9, c.wood, WOOD));
    const cl = c.cloth;
    for (let i = 0; i < 4; i++) { const x = -X + .57 + i * 1.02; pillow(K, [x, .24, BACK + .36], [.5, .13, .34], cl[i % 2]); pillow(K, [x, .62, BACK + .16], [.44, .27, .12], cl[2 + i % 2]); }
    [-1, 1].forEach(s => { for (let i = 0; i < 3; i++) { const z = BACK + 1.15 + i * .88; pillow(K, [s * (X - .37), .24, z], [.33, .13, .43], cl[(i + 1) % 2]); pillow(K, [s * (X - .17), .6, z], [.12, .26, .36], cl[2 + (i + (s > 0)) % 2]); if (i < 2) bolster(K, [s * (X - .62), .46, z + .44], [s * (X - .1), .46, z + .44], .1, cl[4]); } });
    // a low round table with a brass tray of nuts and three glasses
    const T = [-.55, -1.05]; K.tube(u => [T[0], u * .3, T[1]], u => .13 + .05 * Math.cos(u * PI * 2), 8, 14, c.wood, WOOD); K.loft([T[0], .3, T[1]], [[.0, .0], [.4, .005], [.43, .045], [.4, .03], [.0, .025]], c.brass, BRASS, 30, 5);
    for (let i = 0; i < 46; i++) { const a = rn() * TAU, q = Math.sqrt(rn()) * .13; K.ball([T[0] - .13 + q * Math.cos(a), .355 + rn() * .025 * (1 - q * 6), T[1] + q * Math.sin(a) * .8], [.024, .016, .02], c.nuts[i % 3], NUT, 5); }
    [[.15, -.12], [.24, .06], [.08, .18]].forEach(([dx, dz]) => { K.loft([T[0] + dx, .33, T[1] + dz], [[.02, 0], [.028, .01], [.02, .035], [.032, .08], [.036, .085]], '#B9732F', NUT, 9, 10); });
    // the hook in the ceiling
    K.loft([LAMP[0], TOP - .2, LAMP[2]], [[.07, .2], [.06, .17], [.012, .15], [.012, .0]], c.brass, BRASS, 8, 10);
    return K;
  }
  // the maker's corner: once the lantern is up, the eye has gone past it
  function bench(th) {
    const K = kit(), c = th.c, rn = rnd(13);
    // a tree stump with an iron top, nails of several sizes and brass filings
    K.loft([ANVIL[0], 0, ANVIL[2]], [[.3, 0], [.26, .08], [.24, .5], [.27, .6], [.0, .6]], c.wood, WOOD, 16, 12);
    box(K, ANVIL[0] - .34, ANVIL[0] + .34, .6, .74, ANVIL[2] - .2, ANVIL[2] + .2, c.iron, IRON); box(K, ANVIL[0] - .72, ANVIL[0] + .72, .74, .752, ANVIL[2] - .3, ANVIL[2] + .3, c.wood, WOOD);
    for (let i = 0; i < 6; i++) { const x = .34 + i * .045, l = .09 + .022 * i; K.tube(u => [ANVIL[0] + x, .765, ANVIL[2] + .34 + u * l], u => .008 * (1 - u * .8), 3, 6, c.iron, IRON); K.ball([ANVIL[0] + x, .765, ANVIL[2] + .34], [.014, .008, .01], c.iron, IRON, 5); }
    box(K, ANVIL[0] - .75, ANVIL[0] - .2, .74, .752, ANVIL[2] + .3, ANVIL[2] + .52, c.wood, WOOD);
    for (let i = 0; i < 80; i++) K.ball([ANVIL[0] - .68 + rn() * .42, .757, ANVIL[2] + .34 + rn() * .15], [.008, .003, .005], c.brass, BRASS, 3);
    return K;
  }
  // the lantern: its wall is a grid that the program lays flat or rolls; head and foot are turned brass
  function sheet() { const K = kit(), nu = 96, nv = 14; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) K.v.push(0, 0, 0, 0, 1, 0, ...lin('#B98A45'), SHEET, i / nu, j / nv); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i; K.ix.push(a, a + 1, a + nu + 2, a, a + nu + 2, a + nu + 1); } return K; }
  // head, foot, ring and chain, around the middle of the lantern
  function fittings(th) {
    const K = kit(), b = th.c.brass, O = [0, 0, 0];
    K.loft(O, [[R + .025, H / 2 - .01], [R + .02, H / 2 + .03], [R * .72, H / 2 + .08], [R * .34, H / 2 + .17], [R * .1, H / 2 + .2], [.02, H / 2 + .24]], b, BRASS, 16, 24);
    K.loft(O, [[.0, -H / 2 - .12], [R * .3, -H / 2 - .09], [R * .5, -H / 2 - .045], [R + .02, -H / 2 - .025], [R + .025, -H / 2 + .012]], b, BRASS, 16, 24);
    K.ball([0, -H / 2 - .15, 0], [.03, .035, .03], b, BRASS, 7);
    for (let i = 0; i < 16; i++) { const y = H / 2 + .26 + i * .042, a = i % 2; K.tube(u => { const t = u * TAU; return [(a ? .013 : 0) * Math.cos(t), y + .028 * Math.sin(t), (a ? 0 : .013) * Math.cos(t)]; }, .0045, 10, 5, b, BRASS); }
    return K;
  }
  const hammer = th => { const K = kit(); K.tube(u => [u * .34, 0, 0], .014, 3, 8, th.c.wood, WOOD); box(K, -.035, .035, -.075, .045, -.03, .03, th.c.iron, IRON); return K; };
  const nail = th => { const K = kit(); K.tube(u => [0, u * .11, 0], u => .002 + .008 * u, 4, 8, th.c.iron, IRON); K.ball([0, .112, 0], [.014, .006, .014], th.c.iron, IRON, 6); return K; };

  // ---------- the programs ----------
  const COMMON = `
    precision highp float;
    uniform vec3 uCP, uF, uFlame, uAmb; uniform mat3 uCR, uLR; uniform vec2 uPF, uSh;
    vec4 toScreen(vec3 P){ vec3 q = (P - uCP) * uCR; return vec4(q.x * uPF.x - uSh.x * q.z, q.y * uPF.y - uSh.y * q.z, -q.z * 1.0033 - .1003, -q.z); }`;
  // the light that the lantern throws on a point: through which hole, through which glass, how far
  const LIGHT = `
    uniform sampler2D uHole; uniform float uOn, uGlass, uFlick; uniform vec3 uPal[4];
    const float TAU = 6.2831853, RL = ${R}, HL = ${H};
    float holeAt(vec3 ld, float soft){
      float rho = max(length(ld.xz), 1e-4), h = RL * ld.y / rho;
      float u = atan(ld.x, ld.z) / TAU + .5;
      if (abs(h) < HL * .47) {
        vec2 uv = vec2(u, .5 - h / HL), r = exp2(soft) * .9 / vec2(${TW}., ${TH}.); float l = max(soft - 1.6, 0.), a = textureLod(uHole, uv, l).r * 1.5;
        for (int i = 0; i < 12; i++) { float t = float(i) * 2.39996, q = sqrt((float(i) + .7) / 12.); a += textureLod(uHole, uv + r * q * 1.5 * vec2(cos(t), sin(t)), l).r; }
        return a / 13.5;
      }
      // head and foot: rings of holes round the middle
      float q = rho / abs(ld.y); if (q > RL / (HL * .5) * .98) return 0.;
      float a = u * 16., k = q * 5.2, d = length(vec2(fract(a + floor(k) * .5) - .5, (fract(k) - .5) * .9));
      return smoothstep(.34 + soft * .05, .2 - soft * .03, d) * step(.55, k) * .8;
    }
    vec3 glassAt(vec3 ld, float w){ float t = (atan(ld.x, ld.z) / TAU + .5) * 8. - .5, i = floor(t); vec3 g = mix(uPal[int(mod(i, 4.))], uPal[int(mod(i + 1., 4.))], smoothstep(.5 - w, .5 + w, fract(t))); return mix(vec3(1.), g, uGlass); }`;
  const MESH = [`#version 300 es
    layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec3 aC; layout(location=3) in float aM; layout(location=4) in vec2 aUv;
    ${COMMON}
    uniform mat3 uR; uniform vec3 uO, uBase; uniform float uRoll, uStand;
    out vec3 vP, vN, vC, vL; out vec2 vUv; flat out float vM;
    void main(){
      vec3 p = aP, n = aN;
      if (aM > 5.5 && aM < 6.5) {
        float s = (aUv.x - .5) * ${W.toFixed(5)}, k = uRoll / ${R}, x = s, z = 0., t = s * k;
        if (k > .01) { x = sin(t) / k; z = (cos(t) - 1.) / k + ${R} * uRoll; }
        float v = (aUv.y - .5) * ${H};
        vec3 flat_ = vec3(x, ${R} * uRoll - z, -v), up_ = vec3(x, v, z);
        p = mix(flat_, up_, uStand); n = normalize(mix(vec3(sin(t), cos(t), 0.), vec3(sin(t), 0., cos(t)), uStand));
      }
      vL = p; vP = uR * p + uO; vN = uR * n; vC = aC; vM = aM; vUv = aUv; gl_Position = toScreen(vP);
    }`, `#version 300 es
    ${COMMON}
    ${LIGHT}
    in vec3 vP, vN, vC, vL; in vec2 vUv; flat in float vM; out vec4 o;
    uniform sampler2D uText; uniform float uG, uT, uDim, uStar, uWork, uGlow; uniform vec4 uSpot, uBox; uniform vec3 uStarAt;
    float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.55); }
    float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + 1.), f.x), f.y); }
    void main(){
      vec3 N = normalize(vN), V = normalize(uCP - vP); if (dot(N, V) < 0.) N = -N;
      vec3 base = vC; int m = int(vM + .5);
      if (m == ${SHEET}) {
        // the brass itself: hammer marks, a turned lip round each hole, and the light inside seen through it
        vec2 p = vUv * vec2(${(W * 38).toFixed(1)}, ${(H * 38).toFixed(1)});
        vec3 bump = vec3(noise(p) - .5, noise(p + 17.) - .5, noise(p + 41.) - .5); N = normalize(N + bump * .34);
        float hole = texture(uHole, vec2(vUv.x, 1. - vUv.y)).r, near = textureLod(uHole, vec2(vUv.x, 1. - vUv.y), 2.6).r;
        float lip = clamp((near - hole) * 2.4, 0., 1.);
        vec3 key = normalize(vec3(-.4, .8, .45)), H1 = normalize(key + V);
        vec3 c = base * (.035 + uWork * .28 * max(dot(N, key), 0.)) + vec3(1., .78, .45) * pow(max(dot(N, H1), 0.), 40.) * (.05 + uWork * .7);
        c += base * uFlame * .09 * uOn * (.6 + .4 * max(N.y, 0.)) + vec3(1., .74, .4) * pow(1. - max(dot(N, V), 0.), 3.) * .1 * uOn;
        c += lip * (base * .25 * (uWork + uOn) + uFlame * .16 * uGlow);
        c += vec3(1., .4, .1) * uWork * (.6 * exp(-vUv.y * 6.) + .07);
        c *= 1. + (noise(p * 2.3) - .5) * .5 * uWork; c += vec3(1., .66, .3) * pow(max(dot(N, H1), 0.), 6.) * .16 * uWork;
        vec3 tint = glassAt(uLR * (vP - uF), .06);
        float wave = .88 + .24 * noise(vUv * vec2(70., 24.) + vec2(0., uT * .05));
        c = mix(c, uFlame * tint * 2.3 * wave, hole * uGlow);
        c = mix(c, vec3(.004), hole * (1. - uGlow));
        o = vec4(pow(1. - exp(-c * 1.2), vec3(1. / 2.2)), 1.); return;
      }
      vec3 d = vP - uF; float dist = length(d); vec3 L = -d / dist, ld = uLR * d;
      if (m == ${WALL}) base *= .9 + .14 * noise(vP.xy * 9. + vP.zz * 9.) + .05 * noise(vP.xz * 37. + vP.yy * 31.);
      if (m == ${WOOD}) base *= (.75 + .4 * noise(vec2(vP.x * 4. + vP.z * 4., vP.y * 38.))) * (vP.y > ${TOP}. - .2 ? .22 : 1.);
      if (m == ${FLOOR}) {
        vec2 q = vP.xz - vec2(0., -.35); vec3 wood = base * (.8 + .3 * noise(vec2(q.x * 30., q.y * 2.)));
        if (abs(q.x) < 1.42 && abs(q.y) < 1.55) {
          vec2 e = vec2(1.42, 1.55) - abs(q); float edge = min(e.x, e.y);
          vec2 g = q * 5.2; float star = abs(fract(g.x) - .5) + abs(fract(g.y) - .5), ring = length(q * vec2(1., .9));
          vec3 rug = mix(vC * vec3(3.2, .55, .5), vec3(.02, .05, .11), step(.5, star));
          rug = mix(rug, vec3(.45, .3, .12), step(abs(ring - .55), .035) + step(abs(edge - .16), .02));
          rug = mix(rug, vec3(.03, .02, .03), step(edge, .09)); base = rug * (.82 + .36 * noise(vP.xz * 120.));
        } else base = wood;
      }
      if (m == ${CLOTH}) base *= (.82 + .3 * noise(vP.xy * 90. + vP.z * 90.)) * (1. + .22 * step(.7, fract(vP.y * 11. + vP.x * 2.)));
      float cosi = max(dot(N, L), 0.), fall = 1. / (1. + dist * dist * .2);
      // ambient and the light that bounces about the room
      vec3 c = base * (uAmb + uFlame * .05 * uOn * fall * (.5 + .5 * cosi));
      float soft = clamp(log2(dist * 1.35) + .45, .3, 3.4), mask = holeAt(ld, soft) * step(0., dot(vN, L) + .35);
      float text = 0.;
      if (uG > 0.) {
        // on the two walls themselves: distance along the back wall up to the corner, then along the right one
        bool back = abs(vP.z - (${BACK})) < .02, side = abs(vP.x - ${X}) < .02;
        if (back || side) {
          vec2 uv = (vec2(back ? vP.x - ${X} : vP.z - (${BACK}), vP.y) - uBox.xy) / uBox.zw * .5 + .5; uv.y = 1. - uv.y;
          // first scattered patches of light, which travel to their places
          float k = 1. - uG; vec2 cell = floor(uv * vec2(11., 7.)); uv += k * ((vec2(h21(cell), h21(cell + 7.)) - .5) * .7 + k * .12 * vec2(sin(uv.y * 13.), cos(uv.x * 11.)));
          if (uv.x > 0. && uv.x < 1. && uv.y > 0. && uv.y < 1.) text = (textureLod(uText, uv, .6 + k * 3.).r + .9 * textureLod(uText, uv, 3.4 + k * 2.).r) * (.72 + .56 * noise(vP.xy * 7. + vP.zz * 7.));
        }
      }
      vec3 throw_ = uFlame * glassAt(ld, .48) * mask * (.35 + .65 * cosi) * fall * 3.1 * (1. - .9 * uG);
      
      // the metals and glazed things also catch the flame itself
      vec3 Hh = normalize(L + V); float gloss = m == ${BRASS} ? 1. : m == ${IRON} ? .35 : m == ${NUT} ? .25 : 0.;
      c += uFlame * vec3(1.15, 1., .72) * text * uG * uOn * (.95 + base * .9);
      c += (base + .06 * step(.5, gloss)) * throw_ * uOn + uFlame * pow(max(dot(N, Hh), 0.), 46.) * gloss * fall * 1.4 * uOn;
      // the bench light over the anvil while the sheet is being worked
      vec3 w = vec3(-.35, 1.9, 1.35) - vP; float wd = dot(w, w); vec3 Wl = normalize(w);
      c += uWork * vec3(1., .72, .46) * (base * max(dot(N, Wl), 0.) * 1.1 + pow(max(dot(N, normalize(Wl + V)), 0.), 40.) * gloss * .5) / (1. + wd * 2.4);
      vec3 em = vec3(-.35, .95, 2.15) - vP; float ed = dot(em, em); c += uWork * vec3(1., .42, .14) * (base * 1.4 + .012) * max(dot(N, normalize(em)), 0.) / (1. + ed * 2.2);
      // the spot that walks along the appointments, and the guest's star
      if (uSpot.w > 0.) { float s = length(vP - uSpot.xyz); c += (base * 1.3 + .02) * uFlame * uSpot.w * smoothstep(.42, .04, s) * 1.15; }
      if (uStar > 0.) { vec3 s = vP - uStarAt; float a = atan(s.y, s.x), r = length(s.xy), e = .12 * (.55 + .45 * pow(abs(cos(a * 4.)), 6.)); if (abs(s.z) < .3) c += uFlame * uStar * (smoothstep(e, e * .7, r) * 2.4 + exp(-r * 7.) * .25); }
      c *= 1. - uDim;
      o = vec4(pow(1. - exp(-c * 1.25), vec3(1. / 2.2)), 1.);
    }`];
  const GLOW = [`#version 300 es
    layout(location=0) in vec4 aP; layout(location=1) in vec4 aC;
    ${COMMON}
    out vec2 q; out vec4 vC;
    void main(){ q = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; vC = aC; gl_Position = toScreen(aP.xyz); gl_Position.xy += q * aP.w * uPF; }`, `#version 300 es
    precision highp float; in vec2 q; in vec4 vC; out vec4 o;
    void main(){ float r = dot(q, q); o = vec4(vC.rgb * vC.a * exp(-r * 4.) * (1. - smoothstep(.6, 1., r)), 1.); }`];
  // dust: it shows only where a beam from a hole passes through it
  const DUST = [`#version 300 es
    layout(location=0) in vec4 aP;
    ${COMMON}
    ${LIGHT}
    uniform float uT;
    out vec2 q; out vec3 vC;
    void main(){
      q = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.;
      vec3 p = aP.xyz + .09 * vec3(sin(uT * .13 + aP.w * 31.), sin(uT * .09 + aP.w * 57.), cos(uT * .11 + aP.w * 17.));
      vec3 d = p - uF, ld = uLR * d; float lit = holeAt(ld, 2.2) * uOn / (1. + dot(d, d) * .5);
      vC = uFlame * glassAt(ld, .4) * lit * (.35 + .3 * sin(uT * (1. + aP.w) + aP.w * 40.));
      gl_Position = toScreen(p); gl_Position.xy += q * .006 * uPF;
    }`, `#version 300 es
    precision highp float; in vec2 q; in vec3 vC; out vec4 o;
    void main(){ o = vec4(vC * exp(-dot(q, q) * 3.), 1.); }`];
  const SRC = { mesh: MESH, glow: GLOW, dust: DUST };

  function theme(tpl) {
    const L = tpl.lux || {}, T = L.room || {};
    return { pal: (T.glass || ['#E8842A', '#2E9E7A', '#C23B55', '#3A6FC4']).map(x => lin(x).map(v => v * 1.35)),
      c: { wall: T.wall || '#C6A081', ceil: T.ceil || '#8A6552', floor: T.floor || '#5A3A28', wood: '#5C3A22', brass: '#C79A4C', iron: '#4A4A52', cloth: T.cloth || ['#8A2E3E', '#1F5A5A', '#C08A3C', '#6A2A55', '#2A3C6A'], nuts: ['#B9783E', '#7E4A2A', '#D9B276'] } };
  }

  // o.tick(S, now, { asp, dt }) sets the camera and the state each frame
  function create(host, o) {
    const th = o.theme, S = { cam: { x: 0, y: 1.45, z: 2.7, yaw: 0, pitch: 0, F: 1.3, sx: 0, sy: 0 }, punch: 1, roll: 1, stand: 1, rise: 1, on: 1, work: 0, tools: 0, strike: 0, rot: 0, swing: 0, glass: 0, spot: 0, spotAt: [0, 1.5, BACK], g: 0, dim: 0, star: 0, box: [0, 0, .9, .4], stats: {}, ready: false };
    let gl, PR, G = null, holeTex = null, textTex = null, shown = -1, lastUp = 0, last = 0, glowVA = null, dustVA = null, cam = null, phrase = null; const NG = 40, GL = new Float32Array(NG * 8), ND = 420;
    const holes = document.createElement('canvas'); holes.width = TW; holes.height = TH; const hg = holes.getContext('2d');
    const up = g => { const va = gl.createVertexArray(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g.v), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(g.ix), gl.STATIC_DRAW); [3, 3, 3, 1, 2].reduce((at, n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 48, at * 4); return at + n; }, 0); gl.bindVertexArray(null); return { va, n: g.ix.length }; };
    const tex = (unit, wrap) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); return t; };
    const load = (unit, t, src) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D); };
    function init(g, programs) {
      gl = g; PR = programs; G = {}; Object.entries({ room: room(th), bench: bench(th), sheet: sheet(), fit: fittings(th), hammer: hammer(th), nail: nail(th) }).forEach(([k, m]) => { G[k] = up(m); });
      holeTex = tex(0, gl.REPEAT); shown = -1; textTex = tex(1, gl.CLAMP_TO_EDGE); const blank = document.createElement('canvas'); blank.width = blank.height = 4; load(1, textTex, phrase || blank);
      glowVA = gl.createVertexArray(); const b = gl.createBuffer(); gl.bindVertexArray(glowVA); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, GL.byteLength, gl.DYNAMIC_DRAW); [0, 1].forEach(l => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 32, l * 16); gl.vertexAttribDivisor(l, 1); }); glowVA.b = b;
      const rn = rnd(31), d = new Float32Array(ND * 4); for (let i = 0; i < ND; i++) d.set([(rn() - .5) * X * 1.8, .2 + rn() * 2.6, BACK + .2 + rn() * 3.6, rn()], i * 4);
      dustVA = gl.createVertexArray(); gl.bindVertexArray(dustVA); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 16, 0); gl.vertexAttribDivisor(0, 1); gl.bindVertexArray(null);
    }
    const mul = SC.m.mul, ry = SC.m.ry, rx = SC.m.rx, rz = SC.m.rz, ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
    const app = (M, v) => [0, 1, 2].map(k => M[k] * v[0] + M[3 + k] * v[1] + M[6 + k] * v[2]), tr = M => [M[0], M[3], M[6], M[1], M[4], M[7], M[2], M[5], M[8]];
    function draw(now, v) {
      if (!G) return;
      const { px, py, rm } = v, { W: w, H: h } = v, t = rm ? 4 : now / 1000, dt = Math.min(.05, last ? Math.max(0, now / 1000 - last) : .016), asp = w / h; last = now / 1000; if (o.tick) o.tick(S, now, Object.assign(v, { asp, dt }));
      const n = Math.round(clamp(S.punch, 0, 1) * HOLES.length); if (n !== shown && (now - lastUp > 60 || n === HOLES.length || shown < 0)) { drawHoles(hg, n); load(0, holeTex, holes); shown = n; lastUp = now; }
      const c = S.cam, CP = [c.x + px * .09, c.y - py * .05, c.z], CR = mul(ry(c.yaw + px * .012), rx(-(c.pitch || 0) + py * .006)), PF = [c.F / asp, c.F]; cam = { CP, CR, PF, sx: c.sx, sy: c.sy };
      // the flame trembles, and with it every patch of light at once
      const fl = rm ? 1 : 1 + .05 * Math.sin(t * 13.1) * Math.sin(t * 7.3) + .035 * Math.sin(t * 23.7 + 1.3), jit = rm ? [0, 0, 0] : [Math.sin(t * 11.3) * .004, Math.sin(t * 17.9) * .006, Math.sin(t * 9.7) * .004];
      // where the lantern is: on the anvil, or on the way up to its chain
      const e = clamp(S.rise, 0, 1), k = e * e * (3 - 2 * e), O = [0, 1, 2].map(i => lerp(i === 1 ? ANVIL[1] : ANVIL[i], LAMP[i], k)); O[1] += Math.sin(k * PI) * .12 + clamp(S.stand, 0, 1) * (H / 2 + .14) * (1 - k);
      // the pendulum swings about the hook
      const Sw = rz(S.swing), hook = [LAMP[0], TOP - .2, LAMP[2]], hung = app(Sw, [O[0] - hook[0], O[1] - hook[1], O[2] - hook[2]]), P = hung.map((x, i) => lerp(O[i], x + hook[i], k)), M = mul(rz(S.swing * k), ry(S.rot * k));
      const F = P.map((x, i) => x + jit[i]), flame = [1.0, .5, .16].map(x => x * fl);
      const glowOn = Math.max(S.on, S.stand < 1 ? .72 : 0);
      const use = key => {
        const { p, u } = PR[key]; gl.useProgram(p); const f1 = (q, x) => u[q] && gl.uniform1f(u[q], x), f3 = (q, x) => u[q] && gl.uniform3fv(u[q], x), m3 = (q, x) => u[q] && gl.uniformMatrix3fv(u[q], false, x);
        f3('uCP', CP); m3('uCR', CR); if (u.uPF) gl.uniform2f(u.uPF, PF[0], PF[1]); if (u.uSh) gl.uniform2f(u.uSh, c.sx || 0, c.sy || 0); f1('uT', t % 3000);
        f3('uF', F); f3('uFlame', flame); f3('uAmb', [.012, .007, .012]); m3('uLR', tr(M)); if (u.uHole) gl.uniform1i(u.uHole, 0); if (u.uText) gl.uniform1i(u.uText, 1); if (u.uPal) gl.uniform3fv(u.uPal, th.pal.flat());
        f1('uOn', S.on); f1('uGlass', S.glass); f1('uDim', S.dim); f1('uWork', S.work); f1('uGlow', glowOn); f1('uRoll', S.roll); f1('uStand', S.stand);
        if (u.uSpot) gl.uniform4f(u.uSpot, S.spotAt[0], S.spotAt[1], S.spotAt[2], S.spot); f1('uStar', S.star); f3('uStarAt', [.95, 2.55, BACK]);
        f1('uG', S.g); if (u.uBox) gl.uniform4f(u.uBox, S.box[0], S.box[1], S.box[2], S.box[3]);
        return u;
      };
      const u = use('mesh'); const one = (key, Rm = ID, at = [0, 0, 0]) => { m3one(u, Rm, at); gl.bindVertexArray(G[key].va); gl.drawElements(gl.TRIANGLES, G[key].n, gl.UNSIGNED_INT, 0); };
      one('room'); if (S.work > .01) one('bench', ID, [0, 0, (1 - S.work) * 3.2]); one('sheet', M, P); if (S.stand > .97) one('fit', M, P);
      if (S.tools > .01) {
        // the nail stands where the next hole will be, the hammer comes down on it
        const h0 = HOLES[Math.min(HOLES.length - 1, Math.max(0, n))], at = [ANVIL[0] + (h0.x / TW - .5) * W, ANVIL[1], ANVIL[2] - (.5 - h0.y / TH) * H], s = clamp(S.strike, 0, 1), away = (1 - S.tools) * 1.6;
        one('nail', ID, [at[0] + away, at[1] - .012 * s, at[2]]); one('hammer', mul(ry(-.25), rz(.75 - .75 * s)), [at[0] + .012 + away, at[1] + .2 - .075 * s, at[2]]);
      }
      // the points of light
      let ng = 0; const glow = (p, s, col, a) => { if (ng < NG && a > .004) GL.set([p[0], p[1], p[2], s, col[0], col[1], col[2], a], ng++ * 8); };
      glow(F, .42 + .03 * fl, flame, .34 * S.on * (1 - .5 * S.g));
      if (S.stand < 1) { const g = 1 - S.stand; glow([ANVIL[0], ANVIL[1] - .03, ANVIL[2] + .3], .5, flame, .16 * g); [-.5, 0, .5].forEach(x => glow([ANVIL[0] + x, ANVIL[1] - .02, ANVIL[2] + .28], .22, flame, .22 * g)); if (S.strike > .3) glow([ANVIL[0] + (HOLES[Math.max(0, n - 1)].x / TW - .5) * W, ANVIL[1] + .03, ANVIL[2] - (.5 - HOLES[Math.max(0, n - 1)].y / TH) * H], .12, flame, S.strike * g * 1.4); }
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false);
      use('glow'); gl.bindVertexArray(glowVA); gl.bindBuffer(gl.ARRAY_BUFFER, glowVA.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, GL); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, ng);
      if (S.on > .05) { use('dust'); gl.bindVertexArray(dustVA); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, ND); }
      gl.bindVertexArray(null); gl.disable(gl.BLEND); gl.depthMask(true);
      S.ready = true; if (o.drawn) o.drawn(S);
    }
    function m3one(u, Rm, at) { if (u.uR) gl.uniformMatrix3fv(u.uR, false, Rm); if (u.uO) gl.uniform3fv(u.uO, at); }
    const st = SC.stage(host, Object.assign({ dpr: 1.5 }, o), SRC, init, draw);
    if (st.ok) {
      st.state = S;
      // the words that the light gathers into at the end: a canvas of white dots on black
      st.phrase = cv => { phrase = cv; if (gl && textTex) load(1, textTex, cv); };
      st.project = (P, w, h) => { if (!cam) return null; const d = P.map((x, i) => x - cam.CP[i]), Rm = cam.CR, q = [0, 1, 2].map(k => d[0] * Rm[k * 3] + d[1] * Rm[k * 3 + 1] + d[2] * Rm[k * 3 + 2]); if (q[2] > -.1) return null; return { x: (q[0] * cam.PF[0] / -q[2] + (cam.sx || 0) + 1) / 2 * w, y: (1 - q[1] * cam.PF[1] / -q[2] - (cam.sy || 0)) / 2 * h }; };
    }
    return st;
  }

  window.WaadFanoos3D = { create, theme, LAMP, ANVIL, BACK, X, HOLES: HOLES.length };
})();
