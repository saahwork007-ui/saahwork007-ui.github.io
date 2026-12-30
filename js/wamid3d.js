/* Waad — the real-time theatre of «wamid»: the screen is covered with glitter; a breath or a finger takes it away and uncovers a
   velvet curtain, which opens on a round stage with a ring of light where the bride and the groom turn in a slow waltz. When the page
   scrolls the stage moves up with it and satin takes its place; the stage comes back once in the middle and once at the end, with a
   heart of neon. Plain WebGL2 on the stage of scene3d.js with the film camera of cine3d.js; the figures come from wamid-models.js.
   Units: metres; the stage floor is y = 0, the curtain hangs at z = ZC. */
(function () {
  'use strict';
  const SC = window.WaadScene, CN = window.WaadCine, M = window.WaadWamidModels, { kit, rnd } = window.WaadRawda3D.M, { lin, ry, rz } = SC.m, { clamp, lerp, ease } = SC, TAU = Math.PI * 2;
  const ZC = 1.62, RR = 1.34, LP = [-2.6, 6.2, 6.4], GW = 44, GH = 88;

  // ---------- shaders ----------
  const COM = `#version 300 es
  precision highp float;
  uniform vec3 uCP, uVel, uDk, uSmk, uLit, uSat, uSpk; uniform mat3 uCR; uniform vec2 uF, uSh; uniform float uT, uMir, uRing;
  vec4 proj(vec3 W){ vec3 q = (W - uCP) * uCR; return vec4(q.x * uF.x - uSh.x * q.z, q.y * uF.y - uSh.y * q.z, -1.0005 * q.z - .10002, -q.z); }
  vec3 outc(vec3 c){ vec3 h = .7 + .3 * (1. - exp(-(c - .7) / .3)); c = mix(c, h, step(.7, c)); return pow(max(c, 0.), vec3(1. / 2.2)); }
  float hash(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * noise(p); p = mat2(.8, -.6, .6, .8) * p * 2.07 + 3.1; a *= .5; } return s; }
  ` + CN.PICK + CN.LIGHT;
  const DARK = CN.SHADE + `
  float dark(vec3 W, vec3 n){
  #ifdef CINE
    return shade(W, n);
  #else
    return 1.;
  #endif
  }`;
  const FULL = `#version 300 es
    out vec2 v; void main(){ v = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.); gl_Position = vec4(v, .999999, 1.); }`;
  const MESHV = `layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec3 c; layout(location=3) in float m; layout(location=4) in vec2 uv; uniform mat3 uR; uniform vec3 uO; out vec3 W, N, C, L; out vec2 U; flat out float Mt;
  void main(){ vec3 q = p; if (m > 22.5 && m < 23.5) { float k = smoothstep(.1, 1., uv.x); q.xz += k * .022 * vec2(sin(uT * 1.1 + p.z * 5.), cos(uT * .9 + p.x * 5.)); } L = p; C = c; Mt = m; U = uv; W = uR * q + uO; N = uR * n; W.y *= uMir; gl_Position = proj(W); }`;
  const SRC = {
    // smoke in front of a dark hall, lit from the floor; strings of crystal hang from above
    bg: [FULL, COM + `in vec2 v; out vec4 o;
    void main(){ vec3 d = normalize(uCR * vec3((v - uSh) / uF, -1.)); float t = (uCP.z + 3.2) / max(-d.z, .05); vec2 p = uCP.xy + d.xy * t; float tm = uT * .035;
      vec2 q = p * vec2(.62, .80); float w = fbm(q + vec2(tm, -tm * .6)), n = fbm(q * 1.25 + vec2(w * 1.5 - tm, w * .9 + 4.)), e = fbm(q * 1.25 + vec2(w * 1.5 - tm, w * .9 + 4.) + vec2(.10, .13));
      float low = smoothstep(3.1, .1, p.y + (n - .5) * 3.4), L = exp(-length((p - vec2(-.9, .5)) * vec2(.42, .40))) + .35 * exp(-length((p - vec2(1.5, .2)) * vec2(.5, .7)));
      vec3 c = uDk * (.5 + .9 * n); c = mix(c, uSmk * (.16 + .80 * L) * max(.45 + 2.6 * (n - e + .08), .1), low * smoothstep(.10, .85, L + .30 * n));
      float cl = smoothstep(.46, .66, n) * smoothstep(1.6, 2.6, p.y) * smoothstep(5.2, 3.4, p.y); c = mix(c, uSmk * (.12 + 2.4 * max(n - e, 0.)) * .8, cl * .6);
      // the strings
      float x = p.x * 17. + .25 * sin(p.y * 1.3), id = floor(x), h = hash(vec2(id, 3.)), y0 = 3.15 + 1.5 * h * h + .5 * sin(id * .22), s = smoothstep(.16, .02, abs(fract(x) - .5)) * smoothstep(y0 - .05, y0 + .4, p.y), b = .5 + .5 * sin(p.y * 70. + h * 40.); c += uSmk * s * (.16 + .30 * b * hash(vec2(id, floor(p.y * 11.)))) * (.5 + .5 * sin(uT * .7 + h * 30.)) * 1.2;
      vec2 g = p * 5.5, i = floor(g); float k = hash(i + 7.); c += uSpk * step(.90, k) * smoothstep(.10, .0, length(fract(g) - .5 - .6 * (vec2(hash(i), hash(i + 2.)) - .5))) * pow(.5 + .5 * sin(uT * .9 + k * 300.), 3.) * .8;
      c *= smoothstep(-1.6, .2, p.y); c += (hash(v * 517. + .5) - .5) * .004; o = Q(vec4(outc(c), 1.), vec4(clamp(c, 0., 12.), 12.5)); }`],
    mesh: [COM + MESHV, COM + DARK + `in vec3 W, N, C, L; in vec2 U; flat in float Mt; out vec4 o; uniform float uDraw;
    vec3 glass(float v){ return uLit * v; }
    void main(){ vec3 V = uCP - W; float dz = length(V); V /= dz; float y = W.y * uMir; if (uMir < 0.) { vec3 h = uCP + (W - uCP) * uCP.y / (uCP.y - W.y); if (length(h.xz) > ${(M.R0 - .01).toFixed(3)} || y < .003) discard; }
      vec3 n = normalize(N); n.y *= uMir; vec3 V0 = vec3(V.x, V.y * uMir, V.z), P = vec3(W.x, y, W.z); if (dot(n, V0) < 0.) n = -n; vec3 A = C; float ro = .55, sp = .6, wr = .3, sh = 0.;
      if (Mt > 41.5) { float e = abs(U.y - .5) * 2.; vec3 c; if (Mt < 42.5) { c = uLit * (.035 + .08 * noise(W.xy * vec2(9., 7.)) + .95 * smoothstep(.80, .97, e) * (.55 + .45 * noise(vec2(U.x * 26., uT * .4)))) * uRing; } else { float q = min(U.x, 1. - U.x) * 2.; if (q > uDraw) discard; c = mix(uLit, vec3(1.), .25) * (Q(1.2, 2.6) + 2. * smoothstep(.05, 0., uDraw - q) * step(uDraw, .995)); } o = Q(vec4(outc(c), 1.), vec4(c, dz)); return; }
      if (Mt < 14.5) { ro = .15; sp = 2.4; wr = .5; }
      else if (Mt < 20.5) { wr = .8; ro = .46; sp = .5; }
      else if (Mt < 21.5) { float h = noise(vec2(U.y * 150., U.x * 4.)), g = noise(vec2(U.y * 46., U.x * 5. + 3.)); A *= .65 + .5 * h * g + .3 * g; n = normalize(n + normalize(cross(n, vec3(0., 1., .2))) * (h - .5) * .5); ro = .42; sp = .55; sh = .25; }
      else if (Mt < 22.5) { float l = noise(L.xy * 85. + L.z * 40.) * .6 + noise(L.xy * 190.) * .4; n = normalize(n + vec3(l - .5, noise(L.yx * 95.) - .5, 0.) * .8); A *= .80 + .35 * l; ro = .30; sp = 1.5; }
      else if (Mt < 23.5) { // tulle over satin: fine long folds, lace that fades downwards, and grains that flash
        float a = U.y * 6.2832, f = sin(a * 46. + 5. * noise(vec2(a * 3., U.x * 3.))) * .5 + sin(a * 91. + U.x * 4.) * .3; n = normalize(n + normalize(cross(n, vec3(0., 1., 0.))) * f * .62 * smoothstep(.04, .4, U.x)); float lc = smoothstep(.42, .72, noise(vec2(a * 26., U.x * 30.)) * .6 + noise(vec2(a * 53., U.x * 64.)) * .5) * smoothstep(.62, .05, U.x); A *= .86 + .20 * lc; ro = .5; sp = .7; wr = .55; sh = .35;
        vec2 g = vec2(a * 34., U.x * 92.), i = floor(g); float h = hash(i); A += step(.93, h) * smoothstep(.35, .1, length(fract(g) - .5)) * pow(.5 + .5 * sin(uT * 1.6 + h * 400. + dot(V0, vec3(60., 20., 30.))), 8.) * 5. * smoothstep(.95, .3, U.x); }
      else if (Mt < 24.5) { float f = noise(vec2(L.x * 9. + L.z * 7., L.y * 5.)) - .5; n = normalize(n + vec3(f, noise(vec2(L.y * 11., L.x * 8.)) - .5, f) * .5); A = A * 1.5 + .004; A *= .92 + .14 * noise(L.xy * 260.); ro = .5; sp = 1.; sh = .45; wr = .3; } else if (Mt < 25.5) { wr = .5; }
      else if (Mt < 40.5) { float a = atan(P.x, P.z), sm = smoothstep(.0035, .001, abs(fract(a * 2.2 + .31) - .5) / 2.2); A *= .62 + .25 * noise(vec2(a * 30., P.y * 14.)) - .3 * sm; ro = .35; wr = .5; }
      vec3 l = uLP - P; float ld = length(l); l /= ld; float nl = dot(n, l), dk = uMir > 0. ? dark(P, n) : 1., nv = abs(dot(n, V0)); if (Mt > 19.5 && Mt < 20.5) dk = mix(.45, 1., dk);
      // three lights: one lamp from the front, the ring from below and all round, the bright smoke behind
      float up = exp(-y * 1.05), r = length(P.xz); vec3 rd = normalize(vec3(P.x / max(r, .2), -.75, P.z / max(r, .2))); vec3 key = mix(uLit, vec3(1., .93, .88), .30) * .58;
      vec3 c = A * (key * clamp((nl + wr) / (1. + wr), 0., 1.) * mix(.22, 1., dk) + uLit * uRing * (up * (.62 * clamp(dot(n, rd) * .7 + .3, 0., 1.)) + .05) + uSmk * (.24 - .20 * n.x) * smoothstep(-1., .6, n.y + .4) + uLit * uRing * .55 * pow(1. - nv, 3.) * (.35 + sh + .5 * max(-n.z, 0.)));
      if (Mt > 39.5) { float f = smoothstep(${M.Y2.toFixed(2)}, 0., P.y); c = A * uLit * (.05 + .26 * f * f) * (.4 + .6 * clamp(n.z, 0., 1.)) * (.35 + .65 * uRing); if (n.y > .7) c = A * uLit * (.10 + .5 * exp(-(length(P.xz) - ${M.R0.toFixed(2)}) * 9.) * uRing); }
  #ifdef CINE
      if (uMir > 0.) c += min(key * sp * dk * ggx(n, V0, l, ro, vec3(.05)), vec3(1.5));
  #endif
      o = Q(vec4(outc(c), 1.), vec4(clamp(c, 0., 12.), dz)); }`],
    disc: [COM + MESHV, COM + DARK + `in vec3 W, N, C, L; in vec2 U; flat in float Mt; out vec4 o;
    void main(){ vec3 V = uCP - W; float dz = length(V); V /= dz; float r = length(W.xz), a = atan(W.x, W.z), q = abs(r - ${RR.toFixed(2)}), fw = fwidth(r), dk = dark(W, vec3(0., 1., 0.)), under = smoothstep(.35, 1.25, r); float b = .82 + .18 * noise(W.xz * 5.) + .10 * noise(W.xz * 19.); vec3 A = vec3(.80, .74, .72) * b;
      float fl = .72 + .5 * pow(.5 + .5 * cos(a + 1.1), 4.) + .25 * noise(vec2(a * 5., uT * .5)); vec3 c = A * (mix(uLit, vec3(1.), .2) * .42 * mix(.30, 1., dk) + uLit * uRing * (.85 * exp(-q * 3.1) + .9 * exp(-q * 12.)) * fl * mix(.45, 1., under));
      float ln = smoothstep(.013 + fw * .7, .006, q); c = mix(c, mix(uLit, vec3(1.), .55) * (Q(1.05, 2.5) * fl + .5), ln * min(uRing, 1.)); c += uLit * uRing * .35 * pow(1. - max(V.y, 0.), 6.); o = Q(vec4(outc(c), 1.), vec4(clamp(c, 0., 12.), dz)); }`],
    // the velvet: each half hangs from a rail, its inner edge is drawn aside and the hem follows a little later
    velvet: [COM + `layout(location=0) in vec3 p; uniform vec4 uCu; uniform vec3 uTp; out vec3 W, N; out vec2 U; out float H;
    // uCu: side, width, inner edge at the rail, at the hem; uTp: top, hem, seconds of movement
    vec3 at(vec2 q, out float h){ float u = q.y, w = q.x, e = mix(uCu.z, uCu.w, pow(u, 1.25)), k = (uCu.y - e * .45) / uCu.y, m = w * uCu.y, ph = m * 31. + 1.5 * sin(m * 4.1 + uCu.x) + .7 * sin(m * 9.3); h = sin(ph) * .74 + .26 * sin(ph * 2. + 1.2 + u * .8 + uCu.x) * sin(m * 5.); float A = (.026 + .022 * u) * (1. + 1.5 * (1. - k)); float sw = uTp.z * .03 * sin(u * 2.6 - uT * 1.4 + m * .8) * u; return vec3(uCu.x * (e + (uCu.y + .2 - e * .45) * w + sw + .012 * cos(ph) * u), mix(uTp.x, uTp.y, u) + .012 * h * smoothstep(.97, 1., u), ${ZC.toFixed(2)} + A * h + sw * .6); }
    void main(){ float h, t; vec2 q = p.xy; W = at(q, h); H = h; vec3 a = at(q + vec2(.0006, 0.), t) - at(q - vec2(.0006, 0.), t), b = at(q + vec2(0., .004), t) - at(q - vec2(0., .004), t); N = normalize(cross(a, b)); U = q; gl_Position = proj(W); }`, COM + `in vec3 W, N; in vec2 U; in float H; out vec4 o; uniform vec4 uCu; uniform float uGap;
    void main(){ vec3 V = uCP - W; float dz = length(V); V /= dz; vec3 n = normalize(N); if (n.z < 0.) n = -n; float nv = max(dot(n, V), 0.), g = noise(W.xy * vec2(260., 90.)) * .5 + noise(W.xy * 37.) * .5; vec3 l = normalize(vec3(.55, .25, .8)); float df = max(dot(n, l) * .85 + .15, 0.), oc = smoothstep(-1.05, .75, H); oc *= oc;
      float lx = .22 + .50 * smoothstep(-1.5, 1.4, W.x) , ly = mix(.16, 1., smoothstep(4.9, 2.3, W.y)) * mix(.62, 1., smoothstep(-.1, 1.1, W.y)); vec3 c = uVel * (.05 + 1.05 * df * df * oc * lx * ly) * (.80 + .4 * g); c += uVel * mix(vec3(1.), uLit, .25) * pow(1. - nv, 2.4) * oc * .50 * lx * ly;
      float gl = exp(-U.x * uCu.y * 5.) * uGap * (.12 + .88 * oc); c += uVel * uLit * gl * (.62 * smoothstep(.2, -.8, n.x * uCu.x) + .16) * smoothstep(5., 1., W.y); c += uLit * uVel * uGap * .9 * exp(-(W.y + .15) * 7.) * exp(-U.x * 5.);
      c *= 1. - .6 * smoothstep(.985, .997, U.y); o = Q(vec4(outc(c), 1.), vec4(clamp(c, 0., 12.), dz)); }`],
    // satin between the scenes of the page
    satin: [FULL, COM + `in vec2 v; out vec4 o; uniform vec4 uBd; uniform float uAs;
    float H(vec2 p){ float w = noise(p * .55 + 3.), x = p.x * 1.15 + p.y * .75 + 2.3 * w, y = sin(x * 2.4 + 1.6 * noise(p * .9 + 9.)) * .5 + .5; float z = sin((p.x * .8 - p.y * 1.5) * 1.5 + 4. * noise(p * .42 + 20.)) * .5 + .5; return pow(y, 1.7) * .62 + pow(z, 2.6) * .55 + .05 * sin(x * 7.5 + 5. * w); }
    void main(){ float a = max(uBd.x < -5. ? 0. : smoothstep(uBd.x, uBd.x - uBd.z * 1.25, v.y), uBd.y > 5. ? 0. : smoothstep(uBd.y, uBd.y + uBd.z * 1.25, v.y)); if (a < .003) discard; vec2 p = vec2(v.x * uAs, v.y + uBd.w * 1.5) * 1.30; p += .05 * vec2(sin(uT * .22 + p.y), cos(uT * .19 + p.x)); float e = .012, h = H(p), hx = H(p + vec2(e, 0.)) - h, hy = H(p + vec2(0., e)) - h; vec3 n = normalize(vec3(-hx / e * .62, -hy / e * .62, 1.)); vec3 l = normalize(vec3(-.42, .62, .66)), V = vec3(0., 0., 1.), hv = normalize(l + V); float nh = max(dot(n, hv), 0.), d = max(dot(n, l), 0.);
      float s1 = pow(nh, 26.), s2 = pow(max(dot(n, normalize(vec3(.75, -.20, .62) + V)), 0.), 34.); vec3 c = uSat * (.05 + .30 * d * d * (.35 + .65 * h)) + uSat * (1.35 * s1 + .55 * s2) + mix(uSat, uLit, .55) * (.55 * pow(nh, 120.) + .25 * s2 * s2); c *= .72 + .28 * smoothstep(0., .5, h); c += (hash(v * 517. + .5) - .5) * .004; o = vec4(Q(outc(c), c) * a, a); }`],
    // the glitter over the whole screen; uMk: how much of it is left at each place
    glit: [FULL, COM + `in vec2 v; out vec4 o; uniform sampler2D uMk; uniform vec2 uRes; uniform float uAs;
    void main(){ vec2 q = vec2(v.x * uAs, v.y); float m = texture(uMk, v * .5 + .5).r; m = clamp(m + (noise(q * 9.) - .5) * .22 * step(.004, m) * step(m, .985), 0., 1.); if (m < .004) discard; m *= smoothstep(-.96, -.86, v.y + .03 * noise(q * 14.)); float lt = .05 + 1.0 * exp(-length((v - vec2(.72, .02)) * vec2(.85, .72)) * 1.15) + .12 * noise(q * 2.2); lt *= smoothstep(1.05, .55, v.y) * .8 + .2; float B = smoothstep(.50, 1., m); vec3 c = uVel * .13 * lt * B; float a = B * .97;
      for (int i = 0; i < 7; i++) { float f = float(i), k = 88. - f * 7.5; vec2 p = mat2(cos(f * 1.3), sin(f * 1.3), -sin(f * 1.3), cos(f * 1.3)) * q * k + f * 17.3, id = floor(p); float h = hash(id + f * 3.1), h2 = hash(id + 11.7 + f), h3 = hash(id + 23.1 + f); vec2 j = (vec2(h2, h3) - .5) * .5; float R = .22 + .20 * h3, d = length(fract(p) - .5 - j), on = step(h, m * 1.02) * smoothstep(R, R * .55, d); float tw = .55 + .45 * sin(uT * (1. + 2. * h2) + h * 60. + q.x * 9.); vec3 g = uVel * lt * (.05 + 2.6 * h2 * h2 * h2 * tw + .30 * h3); c = mix(c, g, on); a = mix(a, 1., on); }
      for (int i = 0; i < 3; i++) { float f = float(i), k = 15. + f * 8.; vec2 p = q * k + f * 7.7, id = floor(p); float h = hash(id + f * 5.3 + 1.), h2 = hash(id + 3.3 + f), h3 = hash(id + 9.9); vec2 j = (vec2(h2, h3) - .5) * .8; float d = length(fract(p) - .5 - j) / k * uRes.y * .5, R = uRes.y * (.0011 + .0021 * h3 * h3), on = step(.50, h) * step(h2, m * 1.1) * smoothstep(R, R * .4, d); vec3 g = uSpk * (.35 + 1.5 * pow(.5 + .5 * sin(uT * (1.2 + h3 * 2.) + h * 90.), 2.)); c = mix(c, g, on); a = mix(a, 1., on); }
      o = vec4(Q(outc(c), c) * a, a); }`],
    // loose sparks: places on the screen
    spark: [COM + `layout(location=0) in vec4 iP; uniform float uAs; out vec2 q; out float b; void main(){ q = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; b = iP.w; gl_Position = vec4(iP.xy + q * iP.z * vec2(1. / uAs, 1.), 0., 1.); }`, COM + `in vec2 q; in float b; out vec4 o; void main(){ float r = length(q); if (r > 1. || abs(b) < .004) discard; float a = smoothstep(.62, .38, r) + .22 * pow(1. - r, 2.); o = vec4((b < 0. ? uVel * 1.5 : uSpk) * abs(b) * a, 0.); }`]
  };

  function theme(tpl) {
    const L = tpl.lux && tpl.lux.wamid || {}, c = Object.assign({ velvet: '#E0120E', dark: '#2A0B0C', smoke: '#C8635C', light: '#FFB09C', satin: '#A3071C', spark: '#FFE4DA', skin: '#E0AE92', hair: '#160C0A', hair2: '#3A2018', dress: '#FFF4EC', suit: '#15100F', satinS: '#241A19', step: '#E8C9C4' }, L), o = { c }; ['velvet', 'dark', 'smoke', 'light', 'satin', 'spark'].forEach(k => { o[k] = lin(c[k]); }); o.dark = o.dark.map(x => x * .8); return o;
  }

  // the glitter: how much is left, and the grains that fly. Places: x and y from 0 to 1, y downwards
  function glitter() {
    const m = new Float32Array(GW * GH).fill(1), px = new Uint8Array(GW * GH).fill(255), N = 900, P = []; let left = 1, dirty = true, seq = 0;
    const r = rnd(31), off = Array.from({ length: GW * GH }, () => r());
    const fly = (x, y, vx, vy, big) => { const q = { x, y, vx: vx + (Math.random() - .5) * .25, vy: vy + (Math.random() - .5) * .25, s: big ? .0048 + .003 * Math.random() : .0026 + .0026 * Math.random(), a: 1, l: 2.2 + 3 * Math.random(), red: Math.random() < .5, p: Math.random() * 9 }; P[seq++ % N] = q; };
    const G = {
      P, px, get left() { return left; }, get dirty() { return dirty; }, clean() { dirty = false; },
      // take(x, y, radius, how much, wind)
      take(x, y, R, k, wx, wy, asp) { for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const c = j * GW + i; if (m[c] <= 0) continue; const X = (i + .5) / GW, Y = (j + .5) / GH, d = Math.hypot((X - x) * asp, Y - y) / R; if (d > 1.15) continue; const e = k * clamp((1.15 - d) * 1.6, 0, 1) * (.55 + .9 * off[c]), b = m[c]; m[c] = Math.max(0, b - e); if (Math.random() < (b - m[c]) * .55) fly(X, Y, wx + (X - x) * .5, wy + (Y - y) * .3 - .05, Math.random() < .25); } dirty = true; G.sum(); },
      // everything that is left falls away
      fall(k) { for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const c = j * GW + i; if (m[c] <= 0) continue; const b = m[c]; m[c] = Math.max(0, b - k * (.5 + 1.1 * off[c])); if (Math.random() < (b - m[c]) * .30) fly((i + .5) / GW, (j + .5) / GH, .06, .10, Math.random() < .25); } dirty = true; G.sum(); },
      sum() { let s = 0; for (let i = 0; i < m.length; i++) s += m[i]; left = s / m.length; },
      clear() { m.fill(0); left = 0; dirty = true; }, pix() { for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) px[(GH - 1 - j) * GW + i] = m[j * GW + i] * 255; return px; },
      step(dt, t) { for (const q of P) { if (!q || q.l <= 0) continue; q.l -= dt; q.vx += (Math.sin(q.y * 9 + t * 1.3 + q.p) * .10 - q.vx * .9) * dt; q.vy += (.085 + Math.cos(q.x * 11 + t + q.p) * .06 - q.vy * .9) * dt; q.x += q.vx * dt; q.y += q.vy * dt; } }
    }; return G;
  }

  // the figures are made once for the opening and the page
  let MC = null; const models = c => { const k = JSON.stringify(c); if (!MC || MC.k !== k) MC = { k, m: { bride: M.bride(c), groom: M.groom(c), steps: M.steps(c), disc: M.disc(), bars: M.bars(), heart: M.heart() } }; return MC.m; };

  // create(host, { theme, tick }). o.tick(S, now, { asp, dt }) sets: S.win (0 the hall, 1 a closer view, 2 the end, -1 only satin), S.top and S.bot
  // (edges of the scene in parts of the screen from above), S.pos (how far the page has gone, in screens), S.op (0..1 curtain), S.ring, S.fin (0..1 heart), S.G (glitter)
  function create(host, o) {
    const th = o.theme, S = { win: 0, top: 0, bot: 1, pos: 0, op: 1, ring: 1, fin: 0, G: null, mv: 0, E: 0, joy() { S.E = 1; } }, ID = rz(0), small = matchMedia('(pointer:coarse)').matches || innerWidth < 600, r = rnd(19), DU = Array.from({ length: 150 }, () => [r(), r(), r(), r(), r()]);
    let gl, PR, G, TX = {}, last = 0, RG = null, SP;
    function init(g, programs) {
      gl = g; PR = programs; last = 0; RG = o.plain ? null : CN.rig(gl, SRC, { map: 1024 }); const c = Object.assign({}, th.c, { satin: th.c.satinS }), m = models(c); G = {}; Object.keys(m).forEach(k => { G[k] = SC.upload(gl, m[k], [3, 3, 3, 1, 2]); });
      // the cloth of one half of the curtain: a net of places only
      const nu = 22, nw = 420, v = [], ix = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nw; j++) { v.push(j / nw, i / nu, 0); if (i < nu && j < nw) { const k = i * (nw + 1) + j; ix.push(k, k + 1, k + nw + 1, k + 1, k + nw + 2, k + nw + 1); } } G.cloth = SC.upload(gl, { v, ix }, [3]);
      TX.mk = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TX.mk); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, GW, GH, 0, gl.RED, gl.UNSIGNED_BYTE, new Uint8Array(GW * GH).fill(255)); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR)); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)); TX.up = 1;
      const va = gl.createVertexArray(), b = gl.createBuffer(), n = 1100; gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, n * 16, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 16, 0); gl.vertexAttribDivisor(0, 1); gl.bindVertexArray(null); SP = { va, b, n, a: new Float32Array(n * 4) };
    }
    function draw(now, v) { if (!(RG && RG.state < 2 && RG.ready())) return paint(now, v, false); if (RG.fresh) { paint(now, v, false); RG.keep(v.W, v.H); } paint(now, v, true, RG.fresh); }
    function paint(now, v, film) {
      const { px, py, rm } = v; let { W, H } = v; if (film) { const z = RG.size(W, H); if (!z) return paint(now, v, false); [W, H] = z; }
      const t = rm ? 4.6 : now / 1000, dt = Math.min(.05, last ? now / 1000 - last : .016), asp = W / H; last = now / 1000; if (o.tick) o.tick(S, now, { asp, dt }); S.E = Math.max(0, S.E - dt * .22); if (S.G) S.G.step(dt, t);
      const c = view(S, asp), CP = [c.x + px * .10, c.y - py * .03, c.z], CR = ry(px * .011), fy = 1 / c.hv, on = S.win >= 0, sy = c.sy - S.top * 2;
      // sparks on the screen: dust that floats, grains of the glitter, a shower at the end
      const A = SP.a; let n = 0; const put = (x, y, s, b) => { if (n < SP.n && Math.abs(b) > .004 && x > -.05 && x < 1.05 && y > -.05 && y < 1.05) A.set([x * 2 - 1, 1 - y * 2, s, b], n++ * 4); };
      const rain = Math.max(S.E, S.win === 2 ? ease(S.fin, .5, 1) * .8 : 0), dn = Math.round(DU.length * (on ? .62 + .38 * rain : .28)); for (let i = 0; i < dn; i++) { const q = DU[i], sp = .008 + .02 * q[3] + (i % 3 ? 0 : .05 * rain), y = (q[1] + t * sp - S.pos * (.4 + .6 * q[3]) + 400) % 1, x = (q[0] + .02 * Math.sin(t * .4 + i) + 1) % 1; put(x, y, .0022 + .0034 * q[4] * q[4], (on ? .9 : .5) * Math.pow(.5 + .5 * Math.sin(t * (.8 + q[2]) + i * 3), 2) * Math.min(1, Math.min(y, 1 - y) * 9)); }
      if (S.G) for (const q of S.G.P) if (q && q.l > 0) put(q.x, q.y, q.s, (q.red ? -1.3 : 1) * Math.min(1, q.l) * (.45 + .55 * Math.sin(t * 5 + q.p * 7) ** 2));
      gl.bindBuffer(gl.ARRAY_BUFFER, SP.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, A.subarray(0, n * 4));
      if (S.G && (S.G.dirty || TX.up)) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TX.mk); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, GW, GH, gl.RED, gl.UNSIGNED_BYTE, S.G.pix()); S.G.clean(); TX.up = 0; }

      const use = (k, mir = 1) => { const { p, u } = film && RG.PR[k] || PR[k]; gl.useProgram(p); const f3 = (q, x) => u[q] && gl.uniform3fv(u[q], x), f1 = (q, x) => u[q] && gl.uniform1f(u[q], x); f3('uCP', CP); if (u.uCR) gl.uniformMatrix3fv(u.uCR, false, CR); if (u.uF) gl.uniform2f(u.uF, fy / asp, fy); if (u.uSh) gl.uniform2f(u.uSh, 0, sy); f1('uT', t % 4000); f1('uMir', mir); f1('uRing', S.ring); f1('uAs', asp); f3('uVel', th.velvet); f3('uDk', th.dark); f3('uSmk', th.smoke); f3('uLit', th.light); f3('uSat', th.satin); f3('uSpk', th.spark); f1('uDraw', S.fin >= 1 ? 1.1 : ease(S.fin, 0, .8) * 1.04); if (u.uRes) gl.uniform2f(u.uRes, W, H); if (film) RG.uniforms(u); f3('uLP', LP); return u; };
      const one = (u, k, R = ID, O = [0, 0, 0]) => { const g = G[k]; gl.uniformMatrix3fv(u.uR, false, R); gl.uniform3fv(u.uO, O); gl.bindVertexArray(g.va); gl.vertexAttrib4f(5, 0, 0, 0, 1); gl.vertexAttrib4f(6, 0, 0, 0, 0); gl.drawElements(gl.TRIANGLES, g.n, gl.UNSIGNED_SHORT, 0); }, full = () => { gl.bindVertexArray(null); gl.drawArrays(gl.TRIANGLES, 0, 3); };
      // the waltz: they turn, rise a little and lean into the turn
      const w = t * .42, R = ry(c.turn + w + .10 * Math.sin(w * 3)), O = [.05 * Math.sin(w * .5), .012 * (1 + Math.sin(t * 2.1)) * .5, .05 * Math.cos(w * .5)], pair = u => { one(u, 'groom', R, O); one(u, 'bride', R, O); };
      const vis = on && S.top < 1 && S.bot > 0, ed = c.edge, cl = S.win === 1 ? 1 : S.op, shut = cl < .004;
      [0, 1, 2].forEach(i => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, null); }); gl.activeTexture(gl.TEXTURE0);
      if (film) { RG.light({ at: LP, to: [0, .8, 0], tan: .235, near: 4, far: 14, size: .5 }); if (vis && !shut) RG.shadow(() => { const { p, u } = RG.PR.cast || PR.cast; gl.useProgram(p); RG.uniforms(u); pair(u); }); else RG.shadow(() => {}, 'none'); RG.open(); }
      let u; if (vis) {
        if (!shut) {
          u = use('mesh', -1); pair(u); one(u, 'bars'); u = use('disc'); gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, film ? .16 : .22); gl.blendFuncSeparate(gl.ONE, gl.CONSTANT_ALPHA, gl.ONE, gl.ZERO); one(u, 'disc'); gl.disable(gl.BLEND);
          u = use('mesh'); pair(u); if (S.win === 2 && S.fin > .002) one(u, 'heart'); }
        else u = use('mesh'); one(u, 'steps');
        if (S.win !== 1) { u = use('velvet'); const g = G.cloth; gl.bindVertexArray(g.va); [-1, 1].forEach(s => { const a = s > 0 ? ease(cl, .0, .92) : ease(cl, .03, .86), b = s > 0 ? ease(cl, .10, 1) : ease(cl, .05, .90), wd = c.half + .75; gl.uniform4f(u.uCu, s, wd, ed * a - .012 * (1 - a) + .02 * Math.min(1, cl * 12), ed * b - .03 * (1 - Math.min(1, cl * 5)) * (cl > 0 ? 1 : 1)); gl.uniform3f(u.uTp, c.topY, -.165, .25 + S.mv); gl.uniform1f(u.uGap, S.ring * Math.min(1, cl * 4)); gl.drawElements(gl.TRIANGLES, g.n, gl.UNSIGNED_SHORT, 0); }); }
        use('bg'); gl.depthMask(false); full(); gl.depthMask(true);
      }
      gl.enable(gl.BLEND); gl.depthMask(false); const over = () => film ? gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE) : gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA), plus = () => film ? gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE) : gl.blendFunc(gl.ONE, gl.ONE);
      if (vis && !shut) { plus(); u = use('mesh'); one(u, 'bars'); } gl.disable(gl.DEPTH_TEST);
      if (!vis || S.top > 0 || S.bot < 1) { over(); u = use('satin'); gl.uniform4f(u.uBd, vis ? 1 - S.bot * 2 : 9, vis ? 1 - S.top * 2 : 9, .17, -S.pos); full(); }
      if (S.G && S.G.left > .0005) { over(); u = use('glit'); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, TX.mk); gl.uniform1i(u.uMk, 7); gl.activeTexture(gl.TEXTURE0); full(); }
      if (n) { plus(); use('spark'); gl.bindVertexArray(SP.va); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); } gl.disable(gl.BLEND); gl.depthMask(true); gl.enable(gl.DEPTH_TEST); gl.bindVertexArray(null);
      if (film) RG.close({ focus: vis ? c.foc : 90, blur: vis ? c.bl : 0, most: .007, bloom: .17, from: .95, vig: .16, knee: .78, split: true, contrast: .12 });
    }
    SRC.cast = CN.CAST; const st = SC.stage(host, Object.assign({ film: () => RG }, o), SRC, init, draw); if (st.ok) { st.state = S; st.film = () => !!(RG && RG.live); } return st;
  }

  // where the camera stands: the hall from the middle of the seats, or a closer look at the two
  function view(S, asp) {
    const D = 9, hv = S.win === 1 ? Math.max(.20, .11 / asp) : Math.max(.355, .150 / asp), half = (D - ZC) * hv * asp, up = S.win === 1 ? 1.02 : 2.0, push = S.win === 1 ? 0 : .5 * ease(S.op, .2, 1);
    return { x: 0, y: S.win === 1 ? 1.75 : up, z: D - push, hv, sy: S.win === 1 ? (1.75 - 1.12) / (D * hv) : lerp(-.05, -.03, S.op), half, edge: Math.min(half * .84, 2.05), topY: 2 + (D - ZC) * (1.15) * hv + .7, foc: S.op < .5 && S.win !== 1 ? D - ZC : D - push, bl: S.win === 1 ? .006 : .0035, turn: 2.45 };
  }
  window.WaadWamid3D = { create, theme, glitter, view };
})();
