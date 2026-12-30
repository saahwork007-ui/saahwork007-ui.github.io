/* Waad — the real-time world of «riwaq»: a row of stone arches on a terrace over the sea, with climbing roses, sheer
   curtains, lanterns, a polished floor that mirrors everything, and a ring of flowers at the far end. The page walks
   the camera through it. Runs on the stage of scene3d.js (plain WebGL2); every mesh is built here, nothing is downloaded.
   Units are metres: x right, y up, the walk goes towards -z. Arch k stands at z = -GAP * k. */
(function () {
  'use strict';
  const SC = window.WaadScene, { lin } = SC.m, { clamp, lerp } = SC;
  const GAP = 7, N = 7, RING = -GAP * N + .5, RR = 1.5, RY = 1.95, DOOR = 7; // ring plane, radius, height; the door wall of the opening
  const IN = 1.2, BAND = .5, SPR = 3.15, CC = .5, MID = IN + BAND / 2;       // arch: half width, thickness, spring height, centre offset (pointed)

  // ---------- GLSL ----------
  const COM = `#version 300 es
  precision highp float;
  uniform vec3 uCP, uSun, uSky[8]; uniform mat3 uCR; uniform vec2 uF, uSh; uniform float uT, uNight, uMir, uDoor;
  const float GAP = ${GAP.toFixed(1)}, N = ${N.toFixed(1)}, RING = ${RING.toFixed(2)};
  float hash(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 4; i++) { s += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.1; a *= .5; } return s; }
  vec4 proj(vec3 P){ P.y *= uMir; vec3 q = transpose(uCR) * (P - uCP); float w = -q.z; return vec4(q.x * uF.x + uSh.x * w, q.y * uF.y + uSh.y * w, w * 1.0008 - .16, w); }
  // distance from the middle line of the arch band
  float band(vec2 q){ float x = abs(q.x); return q.y < ${SPR.toFixed(2)} ? x - ${MID.toFixed(2)} : length(vec2(x + ${CC.toFixed(2)}, q.y - ${SPR.toFixed(2)})) - ${(MID + CC).toFixed(2)}; }
  // sunlight at P: which of the next arches stand between P and the sun
  float sunlit(vec3 P){ float l = 1., k0 = floor(-P.z / GAP + 1.02); for (int i = 0; i < 3; i++) { float k = k0 + float(i); if (k < 0. || k > N - 1.) continue; float t = (P.z + GAP * k) / -uSun.z; vec2 q = P.xy + uSun.xy * t; float b = .012 + t * .022; l *= smoothstep(-b, b, abs(band(q)) - ${(BAND / 2).toFixed(2)}); }
    return l; }
  float sunlit1(vec3 P){ float k = floor(-P.z / GAP + 1.02); if (k < 0. || k > N - 1.) return 1.; float t = (P.z + GAP * k) / -uSun.z, b = .012 + t * .022; return smoothstep(-b, b, abs(band(P.xy + uSun.xy * t)) - ${(BAND / 2).toFixed(2)}); }
  vec3 air(vec3 c, float d){ return mix(c, uSky[2] * mix(1., .9, uNight), 1. - exp(-max(0., d - 7.) * .0065)); }
  vec3 outc(vec3 c){ vec3 h = .68 + .32 * (1. - exp(-(c - .68) / .32)); c = mix(c, h, step(.68, c)); return pow(max(c, 0.), vec3(1. / 2.2)); }
  `;
  const SKY = `
  vec3 sky(vec3 d, float det){ float h = max(d.y, 0.), s = max(dot(d, uSun), 0.);
    vec3 c = mix(uSky[2], uSky[1], smoothstep(0., .34, h)); c = mix(c, uSky[0], smoothstep(.26, 1., h));
    c += uSky[3] * (pow(s, 8.) * .09 + pow(s, 70.) * .24);
    if (det > .5) { vec2 u = d.xz / (h + .16); float f = fbm(u * vec2(.75, 1.5) + vec2(uT * .006, 0.)), g = fbm(u * vec2(1.5, 2.6) + 7.3 + f);
      float cv = smoothstep(.47, .78, f * .72 + g * .34) * smoothstep(.015, .16, h) * .85; c = mix(c, mix(uSky[6], uSky[5], smoothstep(.3, .72, g) * .75 + pow(s, 5.) * .4), cv);
      if (uNight > .5) { vec2 q = vec2(atan(d.x, -d.z), d.y) * 62., i = floor(q), o = fract(q) - .5; float r = hash(i); vec2 j = vec2(hash(i + 3.1), hash(i + 8.7)) * .6 - .3; c += vec3(.85, .9, 1.) * smoothstep(.1, 0., length(o - j)) * step(.8, r) * (.35 + .65 * sin(uT * (1. + r * 2.) + r * 40.) * .5 + .3) * smoothstep(.04, .25, h) * (1. - cv); } }
    float disk = smoothstep(${Math.cos(.052).toFixed(6)}, ${Math.cos(.048).toFixed(6)}, s); vec3 dc = uSky[7]; if (uNight > .5) dc *= .82 + .2 * noise(d.xy * 60.); return mix(c, dc, disk); }`;
  const SRC = {
    // sky, hills, sea, and the sky mirrored in the floor
    bg: [`#version 300 es
    out vec2 v; void main(){ v = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.); gl_Position = vec4(v, 0., 1.); }`, COM + SKY + `
    in vec2 v; out vec4 o; uniform vec3 uSea[2];
    void main(){ vec3 d = normalize(uCR * vec3((v - uSh) / uF, -1.)); vec3 c;
      if (d.y < 0.) { float tf = uCP.y / -d.y; vec3 F = uCP + d * tf;
        if (abs(F.x) < 3.6 && F.z > RING - 9. && F.z < 30.) c = sky(vec3(d.x, -d.y, d.z), 1.);
        else { float t = (uCP.y + 1.5) / -d.y; vec2 p = uCP.xz + d.xz * t; float fd = 1. / (1. + t * .03); vec2 q = p * vec2(.5, 1.3) + vec2(uT * .12, uT * .3);
          float a = noise(q) - .5, b = noise(q * 2.7 + 5.) - .5, e = noise(q * 6. - uT * .5) - .5; vec3 n = normalize(vec3((a + b * .6 + e * .4) * .34 * fd, 1., (a * .6 + b + e * .7) * .5 * fd)); vec3 r = reflect(d, n); r.y = abs(r.y);
          float fr = .06 + .94 * pow(1. - max(dot(-d, n), 0.), 4.); c = mix(mix(uSea[0], uSea[1], a + .5), sky(normalize(r), 0.), fr);
          float g = pow(max(dot(normalize(r + vec3(0, .03, 0)), uSun), 0.), 260.); c += uSky[3] * g * 1.6; c += uSky[3] * pow(max(0., 1. - abs(d.x / -d.z - uSun.x / -uSun.z) * 7.), 2.) * .22 * smoothstep(.35, .8, noise(p * vec2(1.4, .5) + uT * .6)) * step(d.z, 0.);
          c = mix(c, uSky[2], smoothstep(40., 420., t) * .75); } }
      else { c = sky(d, 1.); float az = atan(d.x, -d.z), w = smoothstep(.13, .5, abs(az)); for (int i = 0; i < 2; i++) { float fi = float(i), hh = w * (.05 - fi * .022) * (.35 + 1.5 * fbm(vec2(az * (5. + fi * 4.) + fi * 9., fi))); float m = smoothstep(.0016, -.0016, d.y - hh); c = mix(c, mix(uSky[4], uSky[2], .5 - fi * .22), m * .9); } }
      o = vec4(outc(c), 1.); }`],
    // the floor over the mirror image
    floor: [COM + `
    layout(location=0) in vec3 p; out vec3 W; void main(){ W = p; gl_Position = proj(p); }`, COM + `
    in vec3 W; out vec4 o; uniform vec3 uStone, uLampC; uniform float uLamp;
    void main(){ vec3 V = normalize(uCP - W); float D = length(uCP - W); vec2 a = abs(W.xz);
      float ax = abs(W.x), path = step(ax, 1.16); vec2 t = path > .5 ? vec2(W.x, W.z) / vec2(1.16, 1.4) : vec2((ax - 1.16) / 1.2, W.z / 2.8); vec2 g = abs(fract(t) - .5), fw = fwidth(t) * 1.2 + vec2(.006); float gr = max(smoothstep(.5 - fw.x, .5, g.x), smoothstep(.5 - fw.y, .5, g.y)) * clamp(1.4 - D * .05, 0., 1.);
      vec2 id = floor(t) + path * 17.; float vein = fbm(W.xz * 1.1 + hash(id) * 30.); vein = smoothstep(.06, 0., abs(vein - .5)) * .5 + noise(W.xz * 5.) * .2;
      vec3 c = uStone * (1.02 - .09 * hash(id) - .1 * vein); c = mix(c, uStone * vec3(.86, .72, .6), path * .16); float rim = smoothstep(.05, .035, abs(ax - 1.2)); c = mix(c, uStone * vec3(.8, .58, .34), rim * .55);
      float s = sunlit(W), k = round(-W.z / GAP), dz = abs(W.z + GAP * k), ao = 1.; if (k >= 0. && k < N) { vec2 q = max(vec2(abs(ax - ${MID.toFixed(2)}) - .34, dz - .42), 0.); ao = 1. - .6 * exp(-length(q) * 5.); }
      vec3 L = uSky[1] * .3 + uSky[2] * .2 + uSky[0] * .2; c *= L * ao + uSky[3] * s * .56; c *= 1. - gr * .35;
      float lz = W.z + GAP * k - .95; float l1 = length(vec2(ax - .98, lz)); if (k >= -1. && k < N) c += uStone * uLampC * uLamp * (.55 / (1. + l1 * l1 * 7.) + .12 / (1. + l1 * 1.8)) * (.94 + .06 * sin(uT * 7. + k * 5.));
      float fr = .12 + .75 * pow(1. - max(V.y, 0.), 4.); fr *= 1. - gr * .6; fr *= mix(1., .8, s);
      c = air(c, D); float edge = smoothstep(3.6, 3.45, ax); o = vec4(outc(c), (1. - fr) * edge + (1. - edge)); }`],
    // stone, metal, wood, lamp glass
    mesh: [COM + `
    layout(location=0) in vec3 p; layout(location=1) in vec3 n; uniform vec3 uO; uniform mat3 uR; uniform float uS; out vec3 W, Nn, L;
    void main(){ L = p; W = uR * (p * uS) + uO; Nn = uR * n; gl_Position = proj(W); }`, COM + SKY + `
    in vec3 W, Nn, L; out vec4 o; uniform int uK; uniform vec3 uCol, uLampC; uniform float uLamp, uHi;
    void main(){ if (uMir < 0. && W.y < 0.) discard; vec3 n = normalize(Nn), V = normalize(uCP - W); float D = length(uCP - W); vec3 c = uCol;
      if (uK == 2) { float f = .5 + .5 * sin(uT * 6.3 + W.z) * .12; o = vec4(outc(mix(uLampC * 1.15, vec3(1., .95, .82), .55 + .35 * smoothstep(.2, 0., abs(L.y - .2))) * mix(.92, 1.25, uLamp) * (.94 + f * .1)), 1.); return; }
      float s = sunlit(W + n * .02) * step(uDoor, .5) , nl = max(dot(n, uSun), 0.), up = n.y * .5 + .5, rg = 1.;
      if (uK == 0) { vec3 q = W * 3.; float m = noise(q.xy + q.z) * .5 + noise(q.zy * 2.3) * .3 + noise(W.xy * 22.) * .2; c *= .9 + .18 * m; float ring = smoothstep(.012, 0., abs(fract(W.y / .62) - .5) * .62 - .004); c *= 1. - .13 * ring * step(W.y, ${SPR.toFixed(1)}); }
      if (uK == 3) { // carved wooden door: planks, a gold star lattice, studs
        float gx = fract(L.x / .2) - .5; float gr = fbm(vec2(L.x * 16. + floor(L.x / .2) * 9., L.y * 1.3)); c *= .72 + .55 * gr; c *= .62 + .38 * smoothstep(.5, .44, abs(gx)); vec2 q = vec2(L.x - .6, L.y - 1.9); vec2 P = abs(q) - vec2(.4, 1.25); float fr = abs(max(P.x, P.y)); c *= 1. - .5 * smoothstep(.05, .0, fr);
        if (max(P.x, P.y) < 0.) { vec2 u = fract(q / .4) - .5; vec2 a = abs(u); float st = min(abs(max(a.x, a.y) - .3), abs((a.x + a.y) * .7071 - .3)); float l = smoothstep(.03, .012, st); c = mix(c * .8, uSky[4], l * .0); c = mix(c, vec3(.78, .52, .2), l * .85); rg = mix(1., 2.2, l); }
        vec2 sv = vec2(fract(L.x / .2) - .5, fract(L.y / .31) - .5) * vec2(.2, .31); if (max(P.x, P.y) > .06 && length(sv) < .022) { c = vec3(.8, .55, .24) * (1. + sv.y * 24.); } }
      vec3 amb = mix(uSky[2] * .46 + uSky[3] * .05, uSky[1] * .5 + uSky[0] * .4, up); float ao = .55 + .45 * smoothstep(0., 1.1, W.y);
      vec3 R = reflect(-V, n); vec3 l = c * (amb * ao * rg + uSky[3] * (s * nl * 1.15 + .05 * max(dot(n, vec3(0, 0, 1)), 0.)));
      if (uK == 1) l = c * (sky(normalize(vec3(R.x, abs(R.y) + .05, R.z)), 0.) * .85 + pow(max(dot(R, uSun), 0.), 30.) * uSky[3] * 2.);
      float k = round(-(W.z - .95) / GAP); vec3 Lp = vec3(sign(W.x) * .98, .34, -GAP * k + .95) - W; float r2 = dot(Lp, Lp); if (uK != 1) l += c * uLampC * uLamp * max(dot(n, normalize(Lp)) * .8 + .2, 0.) * .75 / (.35 + r2 * 1.5);
      l += c * uLampC * uHi; l += uSky[3] * pow(1. - max(dot(n, V), 0.), 4.) * s * .1; o = vec4(outc(air(l, D)), 1.); }`],
    // flowers and leaves: one small mesh, many copies
    fl: [COM + `
    layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in float ao; layout(location=3) in vec4 iP; layout(location=4) in vec4 iD; layout(location=5) in vec4 iC;
    uniform vec3 uO, uLampC; uniform float uFx, uBig, uLamp, uDoorS; out vec3 C; out float Y;
    void main(){ vec3 d = normalize(iD.xyz), a = normalize(cross(d, abs(d.y) > .9 ? vec3(1, 0, 0) : vec3(0, 1, 0))), b = cross(a, d); float cs = cos(iD.w), sn = sin(iD.w); mat3 M = mat3(a * cs + b * sn, d, b * cs - a * sn);
      vec3 q = M * (p * iP.w * uBig); vec3 P = iP.xyz + q; P.x += sin(uT * 1.1 + iP.y * 2. + iP.z) * .012 * iC.w; vec3 nn = M * n; P.x *= uFx; nn.x *= uFx; vec3 W = P + uO; Y = W.y; vec3 V = normalize(uCP - W); if (dot(nn, V) < 0.) nn = -nn;
      float s = sunlit1(W + vec3(0, 0, -.35)) * uDoorS, w = dot(nn, uSun); vec3 amb = mix(uSky[2] * .62, uSky[1] * .46 + uSky[0] * .36, nn.y * .5 + .5);
      vec3 col = iC.rgb; vec3 l = col * (amb * mix(.38, 1.08, ao) + uSky[3] * s * (max(w, 0.) * .75 + max(-w, 0.) * .5 * ao + .08)); l += col * col * uSky[3] * .12 * ao;
      float k = round(-(W.z - .95) / GAP); vec3 Lp = vec3(sign(W.x) * .98, .4, -GAP * k + .95) - W; l += col * uLampC * uLamp * (.3 + .7 * ao) * .6 / (.5 + dot(Lp, Lp)); l += col * uLampC * uLamp * .1;
      C = outc(air(l, length(uCP - W))); gl_Position = proj(W); }`, `#version 300 es
    precision highp float; in vec3 C; in float Y; uniform float uMir; out vec4 o; void main(){ if (uMir < 0. && Y < 0.) discard; o = vec4(C, 1.); }`],
    // sheer curtains tied to the pillars
    veil: [COM + `
    layout(location=0) in vec2 p; uniform vec3 uO; uniform float uFx, uW; out vec3 W; out vec2 U; out vec3 Nn;
    vec3 f(vec2 u){ float h = u.y, tie = .34, top = ${(SPR - .05).toFixed(2)}; float wd = mix(.2, 1.12, pow(clamp((h - tie) / (1. - tie), 0., 1.), 1.7)); wd = h < tie ? mix(.46, .2, smoothstep(0., tie, h)) : wd; float x = ${IN.toFixed(2)} - wd * u.x; float yT = top + (h > .9 ? 0. : 0.);
      float arc = sqrt(max(.01, ${((IN + CC) * (IN + CC)).toFixed(3)} - (x + ${CC.toFixed(2)}) * (x + ${CC.toFixed(2)}))); float y = h * (top + arc * 1.0) ; float sag = -.3 * u.x * (1. - u.x * .3) * smoothstep(.3, .7, h) * (1. - h) * 2.; y += sag;
      float am = mix(.035, .075, abs(h - tie)) ; float z = sin(u.x * 30. + sin(h * 3.) * .8) * am + sin(uT * .9 + uO.z + h * 3.5 + u.x * 2.) * .13 * uW * (1. - h) * smoothstep(0., .25, abs(h - tie) + .05) ; x += sin(uT * .7 + uO.z * 2. + h * 2.) * .05 * uW * (1. - h) * step(h, tie) * smoothstep(tie, 0., h); return vec3(x, y, z); }
    void main(){ vec3 P = f(p), a = f(p + vec2(.006, 0)) - P, b = f(p + vec2(0, .01)) - P; Nn = normalize(cross(a, b)); P.x *= uFx; Nn.x *= uFx; U = p; W = P + uO; gl_Position = proj(W); }`, COM + `
    in vec3 W, Nn; in vec2 U; out vec4 o; uniform vec3 uVeil, uLampC; uniform float uLamp;
    void main(){ vec3 n = normalize(Nn), V = normalize(uCP - W); if (dot(n, V) < 0.) n = -n; float s = sunlit(W), th = abs(dot(n, uSun)); vec3 c = uVeil * (uSky[1] * .42 + uSky[2] * .3 + uSky[0] * .16 + uSky[3] * s * (.1 + .4 * th)); c += uVeil * uLampC * uLamp * .5 * smoothstep(1.8, 0., W.y);
      float tie = smoothstep(.016, .01, abs(U.y - .34)); c = mix(c, vec3(.72, .5, .22) * (uSky[2] * .8 + .2), tie); float a = mix(.5, .93, pow(1. - abs(dot(n, V)), 1.4)); a = max(a, tie); a *= smoothstep(.0, .03, U.x + .02); a *= smoothstep(.6, 1.8, length(uCP - W)); o = vec4(outc(air(c, length(uCP - W))), a); }`],
    // glow of the sun and lamps over everything
    glow: [COM + `
    layout(location=0) in vec4 iP; out vec2 v; out vec3 c; uniform vec3 uLampC; uniform float uLamp;
    void main(){ v = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; vec4 q = proj(iP.xyz); q.xy += v * iP.w * uF; q.z -= .3; c = uLampC * uLamp; gl_Position = q; }`, `#version 300 es
    precision highp float; in vec2 v; in vec3 c; out vec4 o; void main(){ float r = length(v); float a = pow(max(0., 1. - r), 2.4); o = vec4(c * a * .5, 0.); }`],
    haze: [`#version 300 es
    out vec2 v; void main(){ v = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.); gl_Position = vec4(v, 0., 1.); }`, COM + `
    in vec2 v; out vec4 o; uniform float uBurst; void main(){ vec3 d = normalize(uCR * vec3((v - uSh) / uF, -1.)); float s = max(dot(d, uSun), 0.); float g = pow(s, 14.) * .07 + pow(s, 120.) * .16; float st = 0.; if (uBurst > .001) { vec2 q = d.xy - uSun.xy; st = uBurst * (pow(s, 3.) * .55 + pow(s, 30.) * .5 * (.6 + .4 * noise(vec2(atan(q.y, q.x) * 9., uT * .3)))); } o = vec4(pow(uSky[3], vec3(.6)) * (g * mix(1., .55, uNight) + st), 0.); }`]
  };

  // ---------- meshes ----------
  const archPt = (n, t) => { // right half of the band: t 0 foot .. 1 apex, n across; returns x, y, normal
    const tops = .55; if (t <= tops) return [MID + n, SPR * t / tops, 1, 0]; const R = MID + CC, am = Math.acos(CC / R), a = (t - tops) / (1 - tops) * am; const c = Math.cos(a), s = Math.sin(a), k = t > .9999 ? 1 / Math.sin(a) : 1; return t > .9999 ? [0, SPR + Math.sqrt(Math.max(0, (R + n) ** 2 - CC * CC)), c, s] : [Math.max(0, -CC + (R + n) * c), SPR + (R + n) * s, c, s]; };
  function arch() {
    const S = [[-.25, -.27], [-.25, .27], [-.215, .31], [-.14, .31], [-.115, .275], [.115, .275], [.14, .31], [.215, .31], [.25, .27], [.25, -.27], [.215, -.31], [.14, -.31], [.115, -.275], [-.115, -.275], [-.14, -.31], [-.215, -.31]];
    const v = [], ix = [], ts = [0, .55]; for (let i = 1; i <= 18; i++) ts.push(.55 + .45 * i / 18);
    [1, -1].forEach(sd => S.forEach((a, i) => { const b = S[(i + 1) % S.length], dn = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dn, dz), nn = -dz / l * -1, nz = dn / l; // outward normal in the section
      const A = -nn, Z = nz; ts.forEach((t, j) => { [a, b].forEach(q => { const p = archPt(q[0], t); v.push(p[0] * sd, p[1], q[1], A * p[2] * sd, A * p[3], Z); }); if (j) { const k = v.length / 6 - 4; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }); }));
    const add = (g, o) => { const b = v.length / 6; for (let i = 0; i < g.v.length; i += 6) v.push(g.v[i] + o[0], g.v[i + 1] + o[1], g.v[i + 2] + o[2], g.v[i + 3], g.v[i + 4], g.v[i + 5]); g.ix.forEach(i => ix.push(i + b)); };
    [1, -1].forEach(s => { add(SC.rbox(.33, .16, .41, .03, 4), [s * MID, .16, 0]); add(SC.rbox(.295, .05, .365, .03, 4), [s * MID, .37, 0]); add(SC.rbox(.3, .045, .37, .03, 4), [s * MID, SPR - .12, 0]); add(SC.rbox(.34, .055, .42, .035, 4), [s * MID, SPR - .02, 0]); });
    return { v, ix };
  }
  function lathe(P, n = 20, flat) { const v = [], ix = []; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], dr = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dr, dy) || 1; for (let j = 0; j <= n; j++) { const f = j / n * Math.PI * 2, c = Math.cos(f), s = Math.sin(f); v.push(a[0] * c, a[1], a[0] * s, dy / l * c, -dr / l, dy / l * s, b[0] * c, b[1], b[0] * s, dy / l * c, -dr / l, dy / l * s); if (j) { const k = v.length / 6 - 4; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } } } return { v, ix }; }
  function join(L) { const v = [], ix = []; L.forEach(([g, o, s = 1]) => { const b = v.length / 6; for (let i = 0; i < g.v.length; i += 6) v.push(g.v[i] * s + o[0], g.v[i + 1] * s + o[1], g.v[i + 2] * s + o[2], g.v[i + 3], g.v[i + 4], g.v[i + 5]); g.ix.forEach(i => ix.push(i + b)); }); return { v, ix }; }
  function lantern() { const bars = []; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; bars.push([SC.rbox(.009, .15, .009, .004, 2), [Math.cos(a) * .118, .22, Math.sin(a) * .118]]); }
    return { metal: join([[lathe([[0, 0], [.15, 0], [.15, .03], [.12, .05], [.12, .07], [0, .07]], 24), [0, 0, 0]], ...bars, [lathe([[.13, .365], [.15, .375], [.15, .4], [.125, .42], [.1, .5], [.05, .56], [.022, .585], [.022, .62], [0, .63]], 24), [0, 0, 0]]]), glass: lathe([[0, .07], [.06, .07], [.1, .12], [.104, .22], [.1, .32], [.06, .37], [0, .37]], 20) }; }
  function doorLeaf() { // half of the pointed opening, hinge at x = 0, free edge at x = IN
    const n = 22, v = [], ix = [], R = IN + CC, top = x => { const u = IN - x; return SPR + Math.sqrt(Math.max(0, R * R - (u + CC) * (u + CC))); }; // x from the hinge
    [.06, -.06].forEach((z, s) => { for (let i = 0; i <= n; i++) { const x = (1 - Math.cos(i / n * Math.PI / 2)) * IN, y = top(x); v.push(x, 0, z, 0, 0, s ? -1 : 1, x, y, z, 0, 0, s ? -1 : 1); if (i) { const k = v.length / 6 - 4; ix.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } } });
    const b = v.length / 6; v.push(IN, 0, .06, 1, 0, 0, IN, top(IN), .06, 1, 0, 0, IN, 0, -.06, 1, 0, 0, IN, top(IN), -.06, 1, 0, 0); ix.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); return { v, ix };
  }
  function wall() { const v = [], ix = [], ts = [0, .55]; for (let i = 1; i <= 16; i++) ts.push(.55 + .45 * i / 16); [1, -1].forEach(sd => ts.forEach((t, j) => { const p = archPt(.2, t), fy = t <= .55 ? p[1] : lerp(p[1], 12, 1), fx = t <= .55 ? 14 : 14 * (1 - (t - .55) / .45); v.push(p[0] * sd, p[1], 0, 0, 0, 1, (t <= .55 ? 14 : fx) * sd, t <= .55 ? (t ? 12 : 0) : 12, 0, 0, 0, 1); if (j) { const k = v.length / 6 - 4; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } })); return { v, ix }; }
  // a rose: petals curl out from a closed heart. Attributes: position, normal, openness (0 in the heart .. 1 at the rim)
  function rose(layers, nu, nv) { const v = [], ix = []; layers.forEach(([n, r0, flare, h, w, a0]) => { for (let k = 0; k < n; k++) { const b = v.length / 7, f = (u, t) => { const a = a0 + k / n * Math.PI * 2 + u * w * (.45 + .55 * Math.sin(Math.min(1, t * 1.15 + .12) * Math.PI * .62)), r = r0 + flare * t * t + .05 * u * u * t, y = h * (Math.sin(t * Math.PI * .5) - .2 * u * u * t - flare * .5 * t * t * t); return [Math.cos(a) * r, y - .28, Math.sin(a) * r]; };
      for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = i / nu * 2 - 1, t = j / nv, p = f(u, t), q = f(u + .02, t), s = f(u, t + .02), e = q.map((x, m) => x - p[m]), g = s.map((x, m) => x - p[m]); let c = [e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2], e[0] * g[1] - e[1] * g[0]]; const l = Math.hypot(...c) || 1; c = c.map(x => x / l); if (c[1] < 0) c = c.map(x => -x);
        v.push(...p, ...c, clamp(.1 + t * .62 + r0 * .55 + (1 - Math.abs(u)) * .12 * t, 0, 1)); if (i < nu && j < nv) { const m = b + i * (nv + 1) + j; ix.push(m, m + 1, m + nv + 1, m + 1, m + nv + 2, m + nv + 1); } } } }); return { v, ix }; }
  function leaf() { const v = [], ix = []; for (let j = 0; j <= 4; j++) { const t = j / 4, w = Math.sin(Math.min(1, t * 1.08) * Math.PI) * .36 * (1 - t * .25), z = t * 1.5, y = .32 * Math.sin(t * 2.6) - .05; [-1, 0, 1].forEach(s => v.push(s * w, y + Math.abs(s) * .1, z, s * -.4, .9, 0, .55 + .4 * t)); if (j) { const k = v.length / 7 - 6; ix.push(k, k + 3, k + 1, k + 1, k + 3, k + 4, k + 1, k + 4, k + 2, k + 2, k + 4, k + 5); } } return { v, ix }; }

  // ---------- where the flowers grow ----------
  const rand = s => () => (s = s * 16807 % 2147483647) / 2147483647;
  function garden(th) {
    const r = rand(29), R = [], Lf = [], pick = k => { const c = th.roses[k % th.roses.length], d = .82 + r() * .32; return c.map(x => x * d); }, lf = () => { const d = .6 + r() * .75; return th.leaf.map((x, i) => x * d * (i === 0 ? .8 + r() * .5 : 1)); };
    const on = t => { const sd = t < .5 ? -1 : 1, p = archPt(0, t < .5 ? t * 2 : (1 - t) * 2); return [p[0] * sd, p[1], p[2] * sd, p[3]]; }; // whole band, left foot to right foot
    const bloom = (t, sp, sz) => { const p = on(t), a = (r() - .5) * Math.PI * 1.5, rad = .14 + r() * sp, n = Math.sin(a), z = Math.cos(a); // around the band, mostly on the side the guest sees
      const x = p[0] + p[2] * n * (rad + .08), y = p[1] + p[3] * n * (rad + .08) + (r() - .5) * .1, zz = z * (rad + .16); return { P: [x, y, zz, sz], D: [p[2] * n + (r() - .5) * .5, p[3] * n + (r() - .3) * .5, Math.max(.15, z) + (r() - .5) * .3, r() * 6.3] }; };
    const dens = t => Math.exp(-(((t - .7) / .115) ** 2)) + .55 * Math.exp(-(((t - .34) / .07) ** 2)) + .42 * Math.exp(-(((t - .5) / .1) ** 2)) + .4 * Math.exp(-(((t - .97) / .05) ** 2)) + .5 * Math.exp(-(((t - .03) / .05) ** 2)) + .12;
    const at = () => { for (;;) { const t = r(); if (r() < dens(t)) return t; } };
    for (let i = 0; i < 560; i++) { const t = at(), b = bloom(t, .17 * dens(t) + .03, .06 + Math.pow(r(), 2) * .1); R.push(...b.P, ...b.D, ...pick(Math.floor(r() * r() * 3.4)), 1); }
    for (let i = 0; i < 760; i++) { const t = at(), b = bloom(t, .2 * dens(t), .07 + r() * .06); Lf.push(...b.P, b.D[0] + (r() - .5), b.D[1] + (r() - .5) * 1.2, b.D[2] + (r() - .5), b.D[3], ...lf(), 1.5); }
    for (let i = 0; i < 12; i++) { const t = .6 + r() * .24, p = on(t), len = .35 + r() * .95, x = p[0] - p[2] * .22, y = p[1] - p[3] * .22, z = (r() - .5) * .5; for (let j = 0; j < len / .075; j++) { const k = j * .075 / len; (j % 3 ? R : Lf).push(x + (r() - .5) * .07 * (1.4 - k), y - j * .075, z + (r() - .5) * .07, (j % 3 ? .05 : .085) * (1 - k * .55), r() - .5, -.2 + r() * .5, r() * 1.2, r() * 6, ...(j % 3 ? pick(Math.floor(r() * 3)) : lf()), 3); } }
    const RR1 = [], RL = []; // the ring at the end of the walk
    const ring = (rad, sz) => { const a = r() * Math.PI * 2, b = (r() - .5) * Math.PI * 1.6, th2 = .1 + r() * rad, c = Math.cos(a), s = Math.sin(a), n = Math.sin(b), z = Math.cos(b), q = RR + n * (th2 + .08); return [c * q, s * q, z * (th2 + .08), sz, c * n + (r() - .5) * .5, s * n + (r() - .5) * .5, Math.max(.2, z), r() * 6.3]; };
    for (let i = 0; i < 620; i++) RR1.push(...ring(.15, .07 + Math.pow(r(), 2) * .11), ...pick(Math.floor(r() * r() * 3.4)), 1);
    for (let i = 0; i < 520; i++) { const b = ring(.22, .1 + r() * .08); RL.push(...b.slice(0, 4), b[4] + r() - .5, b[5] + r() - .5, b[6] + r() - .5, b[7], ...lf(), 1.2); }
    [-1, 1].forEach(s => { for (let i = 0; i < 150; i++) { const a = r() * 6.3, q = Math.sqrt(r()) * .52; RR1.push(s * 1.28 + Math.cos(a) * q, -RY + .08 + (1 - q) * .42 * r() + .04, .1 + Math.sin(a) * q * .7, .07 + r() * .07, Math.cos(a) * q * 2, 1, Math.sin(a) * q * 2 + .6, r() * 6, ...pick(Math.floor(r() * r() * 3.4)), .3); if (i % 2) RL.push(s * 1.28 + Math.cos(a) * q * 1.3, -RY + .06 + r() * .2, .1 + Math.sin(a) * q, .12, Math.cos(a), .6, Math.sin(a) + .4, r() * 6, ...lf(), .3); } });
    return { R, L: Lf, RR: RR1, RL };
  }

  const theme = tpl => { const w = tpl.lux.world, L = a => a.map(lin); return { sky: [...L(w.sky), lin(w.sun).map(x => x * (w.power || 1)), lin(w.hill), ...L(w.cloud), lin(w.disk)], sea: L(w.sea), stone: lin(w.stone), roses: L(w.roses), leaf: lin(w.leaf), veil: lin(w.veil), door: lin(w.door), lampC: lin('#FFB45E'), lamp: w.lamp, night: w.night ? 1 : 0, el: w.el || .17 }; };

  // o.tick(S, now, {asp, px, py}) sets S.cam { x, y, z, yaw, pitch, hv (tangent of half the view height), sx, sy }, S.door (0 shut .. 1 open, null without the wall), S.burst
  function create(host, o) {
    const th = o.theme, S = { cam: { x: 0, y: 1.6, z: 4, yaw: 0, pitch: 0, hv: .8, sx: 0, sy: -.3 }, door: null, burst: 0 }; let gl, PR, G = {}, petal, petN = 64;
    const sl = Math.hypot(.035, th.el, 1), sun = [.035 / sl, th.el / sl, -1 / sl], PT = (() => { const r = rand(91); return Array.from({ length: petN }, () => ({ x: (r() - .5) * 5, y: r() * 4.6, z: r() * 13, s: .026 + r() * .024, v: .16 + r() * .2, a: r() * 6, w: .4 + r() })); })();
    function inst(m, data, dyn) { // a flower mesh with its own list of copies
      const va = gl.createVertexArray(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(m.v), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(m.ix), gl.STATIC_DRAW);
      [[3, 0], [3, 12], [1, 24]].forEach(([n, at], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 28, at); }); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
      [0, 1, 2].forEach(i => { gl.enableVertexAttribArray(3 + i); gl.vertexAttribPointer(3 + i, 4, gl.FLOAT, false, 48, i * 16); gl.vertexAttribDivisor(3 + i, 1); }); gl.bindVertexArray(null); return { va, n: m.ix.length, c: data.length / 12, b };
    }
    function init(g, programs) {
      gl = g; PR = programs; const mesh = m => SC.upload(gl, m, [3, 3]), gd = garden(th), la = lantern();
      const hi = rose([[3, .06, .05, .62, 1.25, 0], [4, .17, .12, .66, 1.0, .6], [5, .32, .26, .62, .86, .2], [6, .5, .5, .5, .74, .7]], 3, 3), lo = rose([[4, .16, .16, .62, 1.1, 0], [5, .46, .5, .52, .9, .5]], 2, 2), lf = leaf(), tiny = rose([[3, .12, .2, .6, 1.2, 0], [5, .42, .55, .5, .95, .5]], 1, 1);
      G = { arch: mesh(arch()), metal: mesh(la.metal), glass: mesh(la.glass), hi: inst(hi, gd.R), lo: inst(lo, gd.R), leaf: inst(lf, gd.L), rhi: inst(hi, gd.RR), rlo: inst(lo, gd.RR), rleaf: inst(lf, gd.RL), ti: inst(tiny, gd.R), rti: inst(tiny, gd.RR) };
      const pet = { v: [0, -.12, 0, 0, 1, 0, .7], ix: [] }; for (let j = 0; j < 12; j++) { const f = j / 12 * Math.PI * 2, x = Math.sin(f), z = Math.cos(f); pet.v.push(x * .72 * (1 - .22 * z), .34 * x * x - .1 * z, z * (z > 0 ? 1.1 : .9) - (j ? 0 : .22), x * -.3, 1, 0, 1); pet.ix.push(0, 1 + j, 1 + (j + 1) % 12); } petal = inst(pet, new Float32Array(petN * 12), true);
      const fl = { v: [-3.6, 0, 30, 0, 1, 0, 3.6, 0, 30, 0, 1, 0, -3.6, 0, RING - 9, 0, 1, 0, 3.6, 0, RING - 9, 0, 1, 0], ix: [0, 1, 2, 1, 3, 2] }; G.floor = mesh(fl);
      const ve = { v: [], ix: [] }, nu = 44, nv = 26; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { ve.v.push(i / nu, j / nv); if (i < nu && j < nv) { const k = i * (nv + 1) + j; ve.ix.push(k, k + 1, k + nv + 1, k + 1, k + nv + 2, k + nv + 1); } } G.veil = SC.upload(gl, ve, [2]);
      const gw = []; for (let k = -1; k < N; k++) [-1, 1].forEach(s => gw.push(s * .98, .26, -GAP * k + .95, .75)); G.glow = gl.createVertexArray(); gl.bindVertexArray(G.glow); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(gw), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(0, 1); G.gn = gw.length / 4; gl.bindVertexArray(null);
      if (o.door) { G.leaf2 = mesh(doorLeaf()); G.wall = mesh(wall()); G.knob = mesh(join([[SC.rbox(.05, .05, .02, .018, 4), [0, 0, 0]], [lathe([[.05, -.012], [.07, -.012], [.07, .012], [.05, .012], [.05, -.012]], 20), [0, 0, 0]]])); }
    }
    const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
    function draw(now, { W, H, px, py, rm, low }) {
      const t = now / 1000, asp = W / H; if (o.tick) o.tick(S, now, { asp, px, py });
      const c = S.cam, CR = SC.m.mul(SC.m.ry(c.yaw + px * (asp > 1 ? .035 : .018)), SC.m.rx(c.pitch + py * .02)), sw = asp > 1 ? .22 : .07, CP = [c.x + px * sw, c.y - py * .1, c.z], fy = 1 / c.hv, F = [fy / asp, fy];
      const use = (k, mir) => { const { p, u } = PR[k]; gl.useProgram(p); gl.uniform3fv(u.uCP, CP); gl.uniformMatrix3fv(u.uCR, false, CR); gl.uniform2fv(u.uF, F); gl.uniform2f(u.uSh, c.sx, c.sy); gl.uniform3fv(u.uSun, sun); if (u.uSky) gl.uniform3fv(u.uSky, th.sky.flat()); gl.uniform1f(u.uT, rm ? 8 : t % 4000); gl.uniform1f(u.uNight, th.night); gl.uniform1f(u.uMir, mir || 1); gl.uniform1f(u.uDoor, 0); if (u.uLampC) gl.uniform3fv(u.uLampC, th.lampC); if (u.uLamp) gl.uniform1f(u.uLamp, th.lamp); return u; };
      const tri = () => gl.drawArrays(gl.TRIANGLES, 0, 3), el = g => { gl.bindVertexArray(g.va); gl.drawElements(gl.TRIANGLES, g.n, gl.UNSIGNED_SHORT, 0); }, many = (g, n) => { gl.bindVertexArray(g.va); gl.drawElementsInstanced(gl.TRIANGLES, g.n, gl.UNSIGNED_SHORT, 0, Math.round(n)); };
      let u = use('bg'); gl.uniform3fv(u.uSea, th.sea.flat()); gl.depthMask(false); tri(); gl.depthMask(true);
      const shut = S.door != null && S.door <= 0, vis = []; for (let k = 0; k < N; k++) { const d = c.z + GAP * k; if (d > -.9 && !shut) vis.push([k, d]); }
      const petals = new Float32Array(petN * 12); PT.forEach((q, i) => { const tt = rm ? 8 : t, y = ((q.y - tt * q.v) % 4.6 + 4.6) % 4.6, z = c.z - 2 - ((q.z + c.z * 1) % 13 + 13) % 13, a = q.a + tt * q.w; petals.set([q.x + Math.sin(a) * .25, y, z, q.s, Math.sin(a), Math.cos(a * 1.3), Math.cos(a * .7), a, ...th.roses[i % th.roses.length], 0], i * 12); });
      gl.bindBuffer(gl.ARRAY_BUFFER, petal.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, petals);
      const world = mir => {
        const doors = S.door != null && c.z > DOOR - .4;
        u = use('mesh', mir); const put = (g, k, col, O, s, R) => { gl.uniform1i(u.uK, k); gl.uniform3fv(u.uCol, col); gl.uniform3fv(u.uO, O); gl.uniform1f(u.uS, s || 1); gl.uniformMatrix3fv(u.uR, false, R || I3); el(g); }; gl.uniform1f(u.uHi, 0);
        if (doors) { gl.uniform1f(u.uDoor, 1); put(G.arch, 0, th.stone, [0, 0, DOOR]); put(G.wall, 0, th.stone.map(x => x * .9), [0, 0, DOOR + .06]); const a = S.door * 1.75; [1, -1].forEach(s => { const R = SC.m.mul(SC.m.ry(s * a), [s, 0, 0, 0, 1, 0, 0, 0, 1]), O = [-s * IN, 0, DOOR]; put(G.leaf2, 3, th.door, O, 1, R); const kp = SC.m.app(R, [IN - .13, 1.28, .09]); put(G.knob, 1, [.95, .68, .32], kp.map((x, i) => x + O[i]), 1, R); }); gl.uniform1f(u.uDoor, 0); }
        vis.forEach(([k, d]) => { if (mir < 0 && d > 24) return; put(G.arch, 0, th.stone, [0, 0, -GAP * k]); });
        const lk = vis.filter(v => v[1] < 25).map(v => v[0]); if (doors) lk.push(-1); lk.forEach(k => [-1, 1].forEach(s => { const O = [s * .98, 0, -GAP * k + .95]; put(G.metal, 1, [.92, .66, .34], O); put(G.glass, 2, th.lampC, O); }));
        u = use('fl', mir); gl.uniform1f(u.uDoorS, 1); const grow = (g, n, big, O, fx) => { gl.uniform3fv(u.uO, O); gl.uniform1f(u.uFx, fx); gl.uniform1f(u.uBig, big); many(g, n); };
        if (doors) { gl.uniform1f(u.uDoorS, 0); const O = [0, 0, DOOR + .12]; grow(mir < 0 ? G.ti : low ? G.lo : G.hi, G.hi.c, 1, O, 1); grow(G.leaf, G.leaf.c, 1, O, 1); gl.uniform1f(u.uDoorS, 1); }
        vis.forEach(([k, d]) => { if (mir < 0 && (d > 16 || low && d > 9)) return; const m = mir < 0 || d > 13.5 ? G.ti : d < 6.5 && !low ? G.hi : G.lo, part = d > 27 ? .3 : d > 20 ? .5 : mir < 0 ? .7 : 1, O = [0, 0, -GAP * k], fx = k % 2 ? -1 : 1, big = d > 27 ? 1.6 : d > 20 ? 1.35 : 1; grow(m, G.lo.c * part, big, O, fx); grow(G.leaf, G.leaf.c * part, big, O, fx); });
        if (!shut && c.z - RING < 60) { const d = c.z - RING, part = d > 22 ? .4 : 1; if (mir > 0 || d < 14) grow(mir < 0 || d > 15 ? G.rti : d < 6.5 && !low ? G.rhi : G.rlo, G.rlo.c * part, 1 / Math.sqrt(part), [0, RY, RING], 1); if (mir > 0 || d < 14) grow(G.rleaf, G.rleaf.c * part, 1, [0, RY, RING], 1); }
        if (!shut || S.door == null) grow(petal, petN, 1, [0, 0, 0], 1);
      };
      world(-1); gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE); u = use('floor'); gl.uniform3fv(u.uStone, th.stone); el(G.floor); gl.disable(gl.BLEND);
      world(1);
      gl.enable(gl.BLEND); gl.depthMask(false); u = use('veil'); gl.uniform3fv(u.uVeil, th.veil); gl.uniform1f(u.uW, rm ? 0 : 1); vis.slice().reverse().forEach(([k, d]) => { if (k % 2 && d < 26 && d > .3) [1, -1].forEach(s => { gl.uniform1f(u.uFx, s); gl.uniform3f(u.uO, 0, .02, -GAP * k - .05); el(G.veil); }); });
      gl.blendFunc(gl.ONE, gl.ONE); use('glow'); gl.bindVertexArray(G.glow); if (th.lamp > .05) gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, G.gn);
      if (!shut) { gl.disable(gl.DEPTH_TEST); u = use('haze'); gl.uniform1f(u.uBurst, S.burst); tri(); gl.enable(gl.DEPTH_TEST); }
      gl.disable(gl.BLEND); gl.depthMask(true); gl.bindVertexArray(null);
    }
    const st = SC.stage(host, o, SRC, init, draw); if (st.ok) st.state = S; return st;
  }
  window.WaadRiwaq3D = { create, theme, GAP, N, RING, RY, DOOR };
})();
