/* Waad — the live scene of «tiraz»: a sewing machine embroiders an invitation on linen. Every stitch is a real thread with its
   twist, its shine and its shadow on the weave (the drawings are in tiraz-art.js), the needle goes in and out, the lens is close
   and only what it looks at is sharp. Plain WebGL2 on the stage of scene3d.js, with the film layer of cine3d.js when the device
   can carry it. All of it is drawn and modelled here in code. */
(function () {
  'use strict';
  const SC = window.WaadScene, CN = window.WaadCine, { rbox } = SC, { lin } = SC.m, { lerp, clamp, ease } = SC, PI = Math.PI, TAU = PI * 2, HM = .02;
  const COM = `#version 300 es
  precision highp float; uniform mat3 uCR; uniform vec3 uCP; uniform vec2 uF, uSh; uniform float uT;
  ` + CN.PICK, PROJ = `vec4 proj(vec3 w){ vec3 v = transpose(uCR) * (w - uCP); float d = -v.z; return vec4(v.x * uF.x + uSh.x * d, v.y * uF.y + uSh.y * d, d * 1.0040 - .0601, d); }
  `, LIT = `uniform vec3 uL, uKey, uAmb, uWarm, uSpot; uniform float uMac, uSwp;
  // the pool of light: even from above, and in close-up bright behind the needle and dim towards the eye
  float pool(vec2 p){ vec2 q = p - uSpot.xy; float a = dot(q, normalize(vec2(.55, 1.))) / uSpot.z; return mix(.80, clamp(.80 + .62 * a, .40, 1.34), uMac); }
  vec4 fin(vec3 c, float d){
  #ifdef CINE
    return vec4(c, d);
  #else
    c = c / (1. + max(c - .75, 0.) * .5); return vec4(pow(clamp(c, 0., 1.), vec3(1. / 2.2)), 1.);
  #endif
  }
  float h1(float p){ return fract(sin(p * 127.1) * 43758.5453); }
  float h2(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
  float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1., 0.)), f.x), mix(h2(i + vec2(0., 1.)), h2(i + 1.), f.x), f.y); }
  `;
  const SRC = {
    // a thread: a ribbon of six steps that turns to the eye and is shaded as a round, twisted cord
    st: [COM + PROJ + `layout(location=0) in vec4 A; layout(location=1) in vec4 B; uniform float uY; out vec3 vW, vS, vU, vD; out vec4 q; flat out vec4 k;
      void main(){ float s = float(gl_VertexID >> 1) / 5., c = float(gl_VertexID & 1) * 2. - 1.; vec2 e = B.zw; float w = B.x; vec3 a = vec3(A.x, A.y + uY, 0.), b = vec3(A.z, A.w + uY, 0.), d = b - a; float L = length(d); d = L > 1e-6 ? d / L : vec3(1., 0., 0.); float t = s * (L + 2. * w) - w, u = clamp(t / max(L, 1e-6), 0., 1.) * 2. - 1., h = B.y * sqrt(max(0., 1. - u * u * .96)); vec3 p = a + d * t; p.z = w * .3 + h + B.w * .0005; float sl = -B.y * 1.2 * u / max(L * .5, w); vec3 dd = normalize(d + vec3(0., 0., clamp(sl, -1.1, 1.1))), V = normalize(uCP - p), S = normalize(cross(dd, V)); vW = p + S * c * w; vS = S; vU = normalize(cross(S, dd)); vD = dd; q = vec4(t, c, L, w); k = vec4(B.zw, h, B.y); gl_Position = proj(vW); }`,
      COM + LIT + `in vec3 vW, vS, vU, vD; in vec4 q; flat in vec4 k; uniform vec3 uPal[7]; out vec4 o;
      void main(){ float t = q.x, c = q.y, L = q.z, w = q.w, e = t < 0. ? t / w : t > L ? (t - L) / w : 0., rr = c * c + e * e; if (rr > 1.) discard; float z = sqrt(1. - rr); vec3 D = normalize(vD), S = normalize(vS), U = normalize(vU), n = S * c + U * z + D * e;
        // the twist of the ply, and the fibres in it; both fade once they are finer than the picture
        float ph = t / (w * 3.1) * 6.2832 + c * 2.4 + k.y * 6., f = 1. - smoothstep(.9, 2.6, fwidth(ph)); float tw = cos(ph); n += D * sin(ph) * .42 * f + S * sin(c * 22. + t / w * 1.3 + k.y * 20.) * .16 * f; n = normalize(n);
        vec3 V = normalize(uCP - vW), al = mix(uPal[int(k.x)], uPal[0] * .92, uMac * (k.x > 6. ? .3 : .62)) * (.62 + .76 * fract(k.x)), l = uL; float nl = dot(n, l), df = clamp(nl * .62 + .38, 0., 1.); df *= df; float hz = smoothstep(-.1, .9, vW.z / max(k.w + w, 1e-5)), ed = L < w * 1.2 ? 1. : smoothstep(-1., 3.5, min(t, L - t) / w), ao = mix(.42, 1., max(ed, .25) * (.35 + .65 * hz)) * (.86 + .14 * tw * f) * (.62 + .38 * z); float lo = smoothstep(.45, 1.5, fwidth(c)); ao = mix(ao, .74, lo * .85); n = normalize(mix(n, U, lo * .6)); vec3 c0 = al * mix(al * 1.05 * uWarm + .10, vec3(1.), ao) * (1.30 + .14 * uMac);
        vec3 H = normalize(l + V), T = normalize(D + n * .22 * sin(ph) * f); float th = dot(T, H), sp = pow(max(0., 1. - th * th), 90.) * .34 + pow(max(0., 1. - th * th), 18.) * .12; sp *= smoothstep(-.1, .35, nl) * ao; float pl = pool(vW.xy), sw = exp(-pow((vW.x * .5 + vW.y - uSwp) * 6., 2.));
        vec3 col = c0 * ao * (uKey * df * 1.42 + uAmb * (.62 + .38 * n.z)) * pl + uKey * (al * .7 + .3) * sp * pl * (1. + 3.5 * sw) + c0 * uWarm * sw * .25; o = fin(col, dot(uCP - vW, uCR[2])); }`],
    // the same threads seen from above, as heights: for their shadow on the cloth
    bk: [`#version 300 es
      precision highp float; layout(location=0) in vec4 A; layout(location=1) in vec4 B; uniform vec4 uB; out vec4 q; flat out float h;
      void main(){ float s = float(gl_VertexID >> 1), c = float(gl_VertexID & 1) * 2. - 1.; vec2 d = A.zw - A.xy; float L = length(d), w = max(B.x, uB.w); d = L > 1e-6 ? d / L : vec2(1., 0.); float t = s * (L + 2. * w) - w; vec2 p = A.xy + d * t + vec2(-d.y, d.x) * c * w; q = vec4(t, c, L, w); h = B.y + B.x; gl_Position = vec4((p - uB.xy) / vec2(uB.z, uB.z) * vec2(1., 1.), 0., 1.); gl_Position.y *= ${'ASP'}; }`,
      `#version 300 es
      precision highp float; in vec4 q; flat in float h; out vec4 o; void main(){ float u = clamp(q.x / max(q.z, 1e-6), 0., 1.) * 2. - 1.; o = vec4(h / ${HM.toFixed(3)} * sqrt(max(0., 1. - u * u * .9)) * sqrt(max(0., 1. - q.y * q.y))); }`],
    // linen
    cl: [COM + PROJ + `uniform vec4 uR; out vec3 vW; void main(){ vW = vec3(mix(uR.xy, uR.zw, vec2(gl_VertexID & 1, gl_VertexID >> 1)), 0.); gl_Position = proj(vW); }`,
      COM + LIT + `in vec3 vW; out vec4 o; uniform sampler2D uWv, uBk; uniform vec4 uPc; uniform vec3 uCl, uCl2; uniform vec4 uNd; uniform float uMs, uSq;
      float bk(vec2 p, float l){ vec2 q = (p - uPc.xy) / uPc.zw; float e = smoothstep(1., .985, abs(q.x)); return e > 0. ? textureLod(uBk, q * .5 + .5, l).r * e : 0.; }
      void main(){ vec2 p = vW.xy; float px = length(fwidth(p)) * .7, tl = .1208; vec4 w1 = texture(uWv, p / tl), w2 = texture(uWv, p.yx / tl * .37 + .31);
        float txl = uPc.z * 2. / float(textureSize(uBk, 0).x), l0 = max(0., log2(px / txl)); vec2 e = vec2(txl * 2.5 + px, 0.); float hL = bk(p - e, 1.5 + l0), hR = bk(p + e, 1.5 + l0), hD = bk(p - e.yx, 1.5 + l0), hU = bk(p + e.yx, 1.5 + l0), far = bk(p, 5.5), nearA = bk(p, 3.2 + l0 * .5);
        // the cloth is never quite flat, and the threads pull at it
        vec2 un = vec2(ns(p * 5. + 3.) - ns(p * 5. + vec2(3.25, 3.)), ns(p * 5. + 9.) - ns(p * 5. + vec2(9., 9.25))) * .34 + vec2(ns(p * 21.) - ns(p * 21. + vec2(.3, 0.)), ns(p * 21. + 5.) - ns(p * 21. + vec2(5., 5.3))) * .16;
        vec3 n = normalize(vec3((w1.xy - .5) * 1.5 + un + vec2(hL - hR, hD - hU) * .55, 1.)), l = uL, V = normalize(uCP - vW);
        // the shadow of the stitches: walk towards the light and see what stands in the way
        vec2 dr = normalize(l.xy); float tn = l.z / length(l.xy), occ = 0.; for (int i = 1; i <= 7; i++) { float s = float(i) * .0021 + px * .4, z = bk(p + dr * s, float(i) * .34 + l0) * ${HM.toFixed(3)}; occ = max(occ, smoothstep(.0, .0032 + s * .16, z - s * tn * .78)); }
        float ao = 1. - clamp(nearA * 1.15 + far * .7, 0., .62), sh = 1. - .74 * occ;
        // and of the needle above it
        if (uNd.w > 0.) { vec2 d = p - uNd.xy, b = -dr; float a = dot(d, b) / uMs, s = abs(dot(d, vec2(-b.y, b.x))) / uMs, z = a * tn - uNd.z; float wd = .0055, bl = .006 + .12 * max(a, 0.); if (a > 0.) sh *= 1. - .30 * uNd.w * smoothstep(wd + bl, max(wd - bl, 0.), s) * smoothstep(-.02, .02, z) * smoothstep(.22, .04, a); sh *= 1. - .35 * uNd.w * exp(-dot(d, d) / (uMs * uMs * .0006)); }
        float m = ns(p * 3.1) * .5 + ns(p * 9.7 + 4.) * .3 + ns(p * 31.) * .2; vec3 al = mix(uCl2, uCl, clamp(.5 + (m - .5) * 1.5 + (w2.a - .5) * .9, 0., 1.)) * (1. + (w1.a - .5) * mix(.34, .10, smoothstep(.0005, .0022, px))) * (.90 + .14 * w1.z);
        float nl = dot(n, l), df = clamp(nl * .75 + .25, 0., 1.), pl = pool(p), sp = pow(max(0., dot(n, normalize(l + V))), 14.) * .035, gr = pow(1. - max(dot(n, V), 0.), 4.) * .12; float sw = exp(-pow((p.x * .5 + p.y - uSwp) * 6., 2.));
        vec3 wm = mix(uWarm, vec3(1.), ao * sh); vec3 col = al * wm * (uKey * df * sh * 1.24 + uAmb * (.35 + .65 * ao)) * pl * (1. + .08 * sw) + (sp + gr * .5) * uKey * pl; o = fin(col, dot(uCP - vW, uCR[2])); }`],
    // the machine: steel, dark steel, brass, thread
    mt: [COM + PROJ + `layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in float m; uniform mat3 uR; uniform vec3 uO; uniform float uMs; out vec3 vW, vN, vP; flat out float k; void main(){ vP = p; k = m; vN = uR * n; vW = uR * p * uMs + uO; gl_Position = proj(vW); }`,
      COM + LIT + `in vec3 vW, vN, vP; flat in float k; out vec4 o; uniform vec3 uThr, uCl; uniform float uFc; uniform vec2 uStr;
      vec3 env(vec3 d, float r){ // a workroom: a warm window behind, the linen below, the dark of the machine above
        vec3 c = mix(uCl * .27, vec3(.030, .025, .021), smoothstep(-.35 - r, .16 + r, d.z)); float a = dot(d, normalize(vec3(-.55, .62, .5))), b = dot(d, normalize(vec3(.85, -.35, .25))), e = dot(d, normalize(vec3(-.75, -.6, .1))); c += vec3(1., .93, .82) * (2.7 * smoothstep(.80 - r, .93 + r * .3, a) + .55 * smoothstep(.80 - r, .95, b) + .22 * smoothstep(.6 - r, .98, e)); vec2 h = normalize(d.xy + 1e-4); float up = 1. - smoothstep(.75, .98, abs(d.z)); c += vec3(1., .93, .82) * up * (1.15 * smoothstep(.955, .99, dot(h, uStr)) + .30 * smoothstep(.80, .97, dot(h, vec2(uStr.y, -uStr.x))) + .10 * smoothstep(.3, .9, dot(h, -uStr))); return c; }
      void main(){ vec3 n = normalize(vN), V = normalize(uCP - vW); float g = ns(vP.xy * 90. + vP.z * 7.) * .5 + ns(vP.xz * vec2(240., 22.)) * .5, g2 = ns(vP.xz * 24. + vP.y * 31.); vec3 c; int K = int(k + .5); if (K == 3) { float s = sin(vP.z * 900. + n.x * 3.); vec3 al = uThr * (.8 + .2 * s); c = al * (uKey * (.45 + .55 * max(dot(n, uL), 0.)) + uAmb * .6); }
        else { n = normalize(n + (vec3(g, ns(vP.yz * 160.), g2) - .5) * .07 + (K == 2 ? vec3(sin(vP.x * 26. + 5.4) * .22, 0., (vP.z - .34) * .7) : vec3(0.))); float nv = max(dot(n, V), 0.), r = K == 1 ? .26 : .14 + .12 * g2; vec3 f0 = K == 1 ? vec3(.045, .043, .042) : K == 2 ? vec3(.46, .40, .32) : vec3(.40, .36, .31); f0 *= .78 + .3 * g2 + .12 * g; vec3 R = reflect(-V, n), F = f0 + (1. - f0) * pow(1. - nv, 5.) * .55; c = env(R, r) * F + f0 * uAmb * .10 + f0 * uKey * .07 * max(dot(n, uL), 0.); c *= .78 + .22 * smoothstep(0., .3, g); }
        float ht = max(0., vW.z - .06 * 1.) ; o = fin(c, uFc + ht * .75 + .02); }`],
    // light in the air
    gl: [COM + PROJ + `layout(location=0) in vec4 iP; layout(location=1) in vec4 iC; out vec2 v; out vec3 c; void main(){ v = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; vec4 q = proj(iP.xyz); q.xy += v * iP.w * uF; c = iC.rgb * iC.a; gl_Position = q; }`, `#version 300 es
      precision highp float; in vec2 v; in vec3 c; out vec4 o; void main(){ float r = length(v), a = pow(max(0., 1. - r), 2.6) + .5 * exp(-abs(v.x) * 26.) * exp(-abs(v.y) * 5.) * (1. - r) + .5 * exp(-abs(v.y) * 26.) * exp(-abs(v.x) * 5.) * (1. - r); if (a < .004 || r > 1.) discard; o = vec4(c * a, 0.); }`]
  };
  SRC.bk[0] = SRC.bk[0].replace('uniform vec4 uB;', 'uniform vec4 uB; uniform float uAs;').replace('ASP', 'uAs');

  // ---------- the weave: a tile of linen with its bumps. rg: slope, b: height, a: how light the yarn is ----------
  function weave(S, N) {
    const r = (s => () => (s = s * 16807 % 2147483647) / 2147483647)(77), yarn = () => Array.from({ length: N }, () => ({ w: .74 + .42 * r(), v: .28 + .5 * r(), a: r() * 6, f: 1 + Math.floor(r() * 3), o: (r() - .5) * .22 })), U = yarn(), V = yarn(), H = new Float32Array(S * S), C = new Float32Array(S * S), k = N / S;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const X = x * k, Y = y * k, f = (q, Q, t) => { const i = Math.floor(q), y0 = Q[i]; const wob = y0.o + .1 * Math.sin(t / N * TAU * y0.f + y0.a), w = y0.w * (1 + .16 * Math.sin(t / N * TAU * (y0.f + 2) + y0.a * 2)), d = (q - i - .5 - wob) / (w * .56); return [i, Math.sqrt(Math.max(0, 1 - d * d)), y0.v]; }; const [i, hu, cu] = f(X, U, Y), [j, hv, cv] = f(Y, V, X), par = (i + j) % 2 ? -1 : 1, ou = par * Math.cos((Y - j - .5) * PI) , ov = -par * Math.cos((X - i - .5) * PI), a = hu * (.62 + .38 * ou), b = hv * (.62 + .38 * ov), top = a > b; H[y * S + x] = Math.max(a, b) + .05 * Math.sin((top ? Y : X) * 21 + (top ? X : Y) * 9); C[y * S + x] = (top ? cu : cv) + .12 * (r() - .5); }
    const D = new Uint8Array(S * S * 4), at = (x, y) => H[((y + S) % S) * S + (x + S) % S]; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = (y * S + x) * 4; D[i] = clamp(127.5 + (at(x - 1, y) - at(x + 1, y)) * 78, 0, 255); D[i + 1] = clamp(127.5 + (at(x, y - 1) - at(x, y + 1)) * 78, 0, 255); D[i + 2] = clamp(at(x, y) * 255, 0, 255); D[i + 3] = clamp(C[y * S + x] * 255, 0, 255); } return D;
  }

  // ---------- the machine, with the point of the needle at 0,0,0 ----------
  const nor = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); }, crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], sub = (a, b) => a.map((x, i) => x - b[i]);
  function machine() {
    const G = () => ({ v: [], ix: [] }), put = (g, v, n, m) => (g.v.push(...v, ...n, m), g.v.length / 7 - 1);
    const box = (g, at, h, r, m) => { const b = rbox(h[0], h[1], h[2], r, 10), o = g.v.length / 7; for (let i = 0; i < b.v.length; i += 6) put(g, [b.v[i] + at[0], b.v[i + 1] + at[1], b.v[i + 2] + at[2]], b.v.slice(i + 3, i + 6), m); g.ix.push(...b.ix.map(i => i + o)); };
    // a profile [along, radius] turned round a line from a in direction d
    const turn = (g, a, d, pr, m, N = 28) => { d = nor(d); const u = nor(crs(d, Math.abs(d[2]) < .9 ? [0, 0, 1] : [1, 0, 0])), w = crs(d, u); for (let i = 0; i + 1 < pr.length; i++) { const [h0, r0] = pr[i], [h1, r1] = pr[i + 1], l = Math.hypot(h1 - h0, r1 - r0) || 1, nr = (h1 - h0) / l, nh = -(r1 - r0) / l, o = g.v.length / 7; for (let j = 0; j <= N; j++) { const t = j / N * TAU, e = [0, 1, 2].map(k => u[k] * Math.cos(t) + w[k] * Math.sin(t)); [[h0, r0], [h1, r1]].forEach(([h, r]) => put(g, a.map((x, k) => x + d[k] * h + e[k] * r), e.map((x, k) => x * nr + d[k] * nh), m)); if (j < N) { const k = o + j * 2; g.ix.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } } } };
    // a flat shape (x, z) with a thickness from y0 to y1 and a bevelled edge
    const plate = (g, Q, y0, y1, b, m) => { const n = Q.length, cx = Q.map((p, i) => { const a = Q[(i + n - 1) % n], c = Q[(i + 1) % n], e = nor([p[0] - a[0], p[1] - a[1]]), f = nor([c[0] - p[0], c[1] - p[1]]), t = nor([e[0] + f[0], e[1] + f[1]]), k = Math.max(.5, Math.abs(e[0] * t[0] + e[1] * t[1])); return [p[0] - t[1] * b / k, p[1] + t[0] * b / k]; });
      const face = (P, y, s) => { const o = g.v.length / 7; P.forEach(p => put(g, [p[0], y, p[1]], [0, s, 0], m)); const I = P.map((_, i) => i), ar = (a, b, c) => (P[b][0] - P[a][0]) * (P[c][1] - P[a][1]) - (P[b][1] - P[a][1]) * (P[c][0] - P[a][0]); let guard = 999; while (I.length > 2 && guard--) for (let i = 0; i < I.length; i++) { const a = I[(i + I.length - 1) % I.length], b = I[i], c = I[(i + 1) % I.length]; if (ar(a, b, c) <= 1e-12) continue; if (I.some(q => q !== a && q !== b && q !== c && ar(a, b, q) >= 0 && ar(b, c, q) >= 0 && ar(c, a, q) >= 0)) continue; g.ix.push(o + a, o + b, o + c); I.splice(i, 1); break; } };
      const side = (P, ya, R, yb) => { for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = [P[i][0], ya, P[i][1]], b = [P[j][0], ya, P[j][1]], c = [R[i][0], yb, R[i][1]], d = [R[j][0], yb, R[j][1]], N = nor(crs(sub(b, a), sub(c, a))), s = N[0] * (P[j][1] - P[i][1]) - N[2] * (P[j][0] - P[i][0]) < 0 ? -1 : 1, q = N.map(x => x * s), o = put(g, a, q, m); put(g, b, q, m); put(g, c, q, m); put(g, d, q, m); g.ix.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); } };
      face(cx, y0, -1); side(cx, y0, Q, y0 + b); side(Q, y0 + b, Q, y1 - b); side(Q, y1 - b, cx, y1); face(cx, y1, 1); };
    const wire = (g, P, q, m) => { for (let i = 0; i + 1 < P.length; i++) turn(g, P[i], sub(P[i + 1], P[i]), [[0, q], [Math.hypot(...sub(P[i + 1], P[i])), q]], m, 8); };
    const bar = G(), foot = G();
    turn(bar, [0, 0, 0], [0, 0, 1], [[0, .0006], [.012, .0026], [.034, .0052], [.15, .0056], [.158, .0092], [.22, .0092]], 0, 18);
    box(bar, [0, 0, .176], [.036, .028, .0075], .003, 1); box(bar, [0, 0, .222], [.046, .036, .041], .0085, 2); box(bar, [0, 0, .266], [.041, .032, .006], .003, 0);
    turn(bar, [0, 0, .26], [0, 0, 1], [[0, .0335], [1.3, .0335]], 0, 40); box(bar, [.004, -.031, .345], [.0085, .006, .042], .002, 1);
    turn(bar, [.04, 0, .228], [1, 0, 0], [[0, .012], [.014, .012], [.014, .024], [.019, .0268], [.032, .0268], [.037, .023], [.037, 0]], 1, 26); box(bar, [.0775, 0, .228], [.0015, .022, .003], .001, 0);
    [[-.016, .223], [.018, .230]].forEach(([x, z]) => turn(bar, [x, -.0335, z], [0, -1, 0], [[0, .0048], [.0030, .0048], [.0030, 0]], 1, 12));
    wire(bar, [[0, -.004, .026], [-.017, -.037, .19], [-.020, -.0385, .258]], .0016, 3); wire(bar, [[0, -.004, .026], [.012, -.03, .12], [.034, -.039, .205], [.058, -.045, .31], [.19, -.05, 1.2]], .0016, 3);
    const R = (cx, cz, r, a, b, n = 8, _n = (n *= 3)) => Array.from({ length: n + 1 }, (_, i) => { const t = lerp(a, b, i / n) * PI / 180; return [cx + r * Math.cos(t), cz + r * Math.sin(t)]; });
    plate(foot, [[-.222, 1.5], [-.222, .27], ...R(-.16, .24, .062, 180, 238, 6), ...R(-.164, .150, .030, 245, 285, 5), [-.112, .134], ...R(-.108, .146, .012, 280, 440, 6), [-.142, .172], ...R(-.122, .208, .026, 225, 140, 6).slice(0, 15), [-.118, .262], [-.114, .30], [-.114, 1.5]], -.03, .012, .006, 2);
    turn(foot, [-.180, -.028, .345], [0, -1, 0], [[0, .041], [.004, .041], [.008, .036], [.008, .031], [.004, .031], [.004, 0]], 1, 34); box(foot, [-.180, -.033, .345], [.029, .002, .0042], .0012, 0);
    turn(foot, [-.118, .02, .345], [1, 0, 0], [[0, .024], [.034, .024], [.036, .028], [.048, .028], [.050, .024], [.062, .024]], 0, 26);
    box(foot, [-.048, .055, .318], [.036, .036, .062], .008, 2); turn(foot, [-.048, .055, .37], [0, 0, 1], [[0, .031], [1.2, .031]], 0, 30); box(foot, [-.098, .06, .62], [.03, .03, .10], .006, 1); box(foot, [-.094, .05, .48], [.016, .02, .035], .004, 0);
    return { bar, foot };
  }

  // ---------- colours ----------
  const mixh = (a, b, t) => a.map((x, i) => lerp(x, b[i], t));
  function theme(tpl) { const q = (tpl.lux && tpl.lux.tiraz) || {}, c = Object.assign({ cloth: '#CFC8C0', cloth2: '#C0B7AE', ivory: '#F1E3CF', gold: '#DDBB8C', ink: '#A8835B', word: '#6B4B2E', rose: '#E6C3AB', leaf: '#D6C6A4', white: '#FBF3E7', key: '#FFF6EE', amb: '#E4DFDC', warm: '#C49B74' }, q); return { c, cl: lin(c.cloth), cl2: lin(c.cloth2), pal: ['ivory', 'gold', 'ink', 'rose', 'leaf', 'white', 'word'].flatMap(k => lin(c[k])), key: lin(c.key).map(x => x * (q.sun || 1)), amb: lin(c.amb).map(x => x * (q.fill || .40)), warm: lin(c.warm), thr: lin(c.gold), dark: !!q.dark }; }

  // ---------- the scene ----------
  // where things lie on the cloth: the first card, three pieces, the last card
  const STEP = 1.15;
  function create(host, o) {
    const th = o.theme, asp0 = Math.max(.3, host.clientWidth / Math.max(1, host.clientHeight)), H = o.H || clamp(.985 / asp0, 1.36, 2.16), small = matchMedia('(pointer:coarse)').matches || innerWidth < 600, wide = asp0 > 1.25, Art = window.WaadTirazArt;
    const YC = [0, 1, 2, 3].map(i => i ? H / 2 + .1 + STEP * (i - .42) : 0), YE = H / 2 + .1 + STEP * 3.22 + H / 2, S = { cam: null, H, YC, YE, sewn: [1, 0, 0, 0, 0], date: 1, mach: null, mac: 0, swp: -9, calm: 0, spark: 0, foc: 0, E: 0, joy() { S.E = 1; } };
    let gl, PR, RG = null, WV, GEO = {}, GB, patches = [], last = 0, queue = [];
    const raw = (d, unit, w, h) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const a = gl.getExtension('EXT_texture_filter_anisotropic'); if (a) gl.texParameterf(gl.TEXTURE_2D, a.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(small ? 4 : 8, gl.getParameter(a.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); gl.activeTexture(gl.TEXTURE0); return t; };
    function add(i, q, y, y0, y1, w, hw = .62) { // a piece of cloth with its stitches and their heights seen from above
      const va = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(q.A), gl.STATIC_DRAW); [0, 1].forEach(l => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 32, l * 16); gl.vertexAttribDivisor(l, 1); }); gl.bindVertexArray(null);
      const hh = (y1 - y0) / 2, cy = (y0 + y1) / 2, th2 = Math.min(2048, Math.round(w * hh / hw)), t = gl.createTexture(), f = gl.createFramebuffer(); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, Math.floor(Math.log2(Math.max(w, th2))) + 1, gl.R8, w, th2); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.clearColor(0, 0, 0, 1); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.activeTexture(gl.TEXTURE0);
      patches[i] = { q, va, t, f, w, h: th2, y, y0, y1, cy, hw, hh, done: 0, part: -1 };
    }
    // stitches b.part..n are new: add their heights (they only ever grow), or start over when some were taken out
    function bake(p, n) {
      if (p.part === n) return; const { p: pr, u } = PR.bk, again = n < p.part || p.part < 0, from = again ? 0 : p.part; gl.useProgram(pr); gl.bindFramebuffer(gl.FRAMEBUFFER, p.f); gl.viewport(0, 0, p.w, p.h); if (again) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.clearColor(0, 0, 0, 1); } gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE); gl.uniform4f(u.uB, 0, p.cy - p.y, p.hw, p.hw * 1.1 / p.w * 2); gl.uniform1f(u.uAs, p.hw / p.hh); seek(p, from); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n - from); seek(p, 0); gl.blendEquation(gl.FUNC_ADD); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, p.t); gl.generateMipmap(gl.TEXTURE_2D); gl.activeTexture(gl.TEXTURE0); p.part = n;
    }
    const seek = (p, n) => { gl.bindVertexArray(p.va); if (p.at === n) return; p.at = n; gl.bindBuffer(gl.ARRAY_BUFFER, p.buf); [0, 1].forEach(l => gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 32, l * 16 + n * 32)); };
    function init(g, programs) {
      gl = g; PR = programs; RG = o.plain ? null : CN.rig(gl, SRC); patches = []; const W = small ? 512 : 768; WV = raw(weave(W, small ? 40 : 48), 4, W, W); const M = machine(); GEO.bar = SC.upload(gl, M.bar, [3, 3, 1]); GEO.foot = SC.upload(gl, M.foot, [3, 3, 1]);
      const ys = [-H / 2 - .10, H / 2 + .1]; for (let i = 1; i < 4; i++) ys.push(H / 2 + .1 + STEP * (i + (i === 3 ? .1 : 0))); ys.push(YE + H / 2 + .10); S.ys = ys;
      const make = [() => add(0, o.card(H, wide), 0, ys[0], ys[1], wide ? 2048 : small ? 1152 : 1536, wide ? 1.42 : .62), ...[1, 2, 3].map(i => () => add(i, Art.motif(i - 1, ys[i], ys[i + 1], YC[i]), 0, ys[i], ys[i + 1], small ? 768 : 1024)), () => add(4, o.last(H, wide), YE, ys[4], ys[5], wide ? 2048 : small ? 1152 : 1536, wide ? 1.42 : .62)];
      make[0](); fixbuf(0); S.yd = patches[0].q.yd; S.yh = patches[0].q.yh; queue = o.only ? [] : make.slice(1).map((f, i) => () => { f(); fixbuf(i + 1); });
      if (o.all) { while (queue.length) queue.shift()(); }
      const va = gl.createVertexArray(), b = gl.createBuffer(), n = 90; gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, n * 32, gl.DYNAMIC_DRAW); [0, 1].forEach(l => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 32, l * 16); gl.vertexAttribDivisor(l, 1); }); gl.bindVertexArray(null); GB = { va, b, n, a: new Float32Array(n * 8) };
    }
    const fixbuf = i => { const p = patches[i]; gl.bindVertexArray(p.va); p.buf = gl.getVertexAttrib(0, gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING); p.at = 0; gl.bindVertexArray(null); };
    // the point of the needle for a share f of piece i (part: which of its sewn parts)
    S.point = (i, part, f) => { const p = patches[i]; if (!p) return null; const [a, b] = p.q.sew[part]; if (b <= a) return null; const j = clamp(Math.floor(lerp(a, b - 1, f)), a, b - 1) * 8, A = p.q.A; return [A[j + 2], A[j + 3] + p.y]; };
    function draw(now, v) { if (queue.length && !(o.hold && o.hold())) queue.shift()(); if (!(RG && RG.state < 2 && RG.ready())) return paint(now, v, false); if (RG.fresh) { paint(now, v, false); RG.keep(v.W, v.H); } paint(now, v, true); }
    function paint(now, v, film) {
      const { px, py, rm } = v; let { W, H: HH } = v; if (film) { const z = RG.size(W, HH, 1.35e6); if (!z) return paint(now, v, false); [W, HH] = z; }
      const t = rm ? 5 : now / 1000, dt = Math.min(.05, last ? now / 1000 - last : .016), asp = W / HH; last = now / 1000; S.E = Math.max(0, S.E - dt * .42); if (o.tick) o.tick(S, now, { asp, dt, px, py });
      // the camera stands over a point of the cloth: th from above towards the near side, ph turned round it
      const c = S.cam, ta = c.th + py * .02, pa = c.ph + px * .035, fw = [Math.sin(pa) * Math.sin(ta), Math.cos(pa) * Math.sin(ta), -Math.cos(ta)], rt = [Math.cos(pa), -Math.sin(pa), 0], up = crs(rt, fw), CR = [...rt, ...up, ...fw.map(x => -x)], CP = [c.x - fw[0] * c.d, c.y - fw[1] * c.d, -fw[2] * c.d], fy = 1 / c.hv;
      const L = nor(mixh([-.46, .52, .74], [-.46, .66, .80], S.mac)), m = S.mach, half = c.d * c.hv;
      const use = k => { const { p, u } = film && RG.PR[k] || PR[k]; gl.useProgram(p); const f3 = (n, x) => u[n] && gl.uniform3fv(u[n], x), f1 = (n, x) => u[n] && gl.uniform1f(u[n], x); f3('uCP', CP); if (u.uCR) gl.uniformMatrix3fv(u.uCR, false, CR); if (u.uF) gl.uniform2f(u.uF, fy / asp, fy); if (u.uSh) gl.uniform2f(u.uSh, c.sx || 0, c.sy || 0); f1('uT', t % 4000); f3('uL', L); f3('uKey', th.key.map((x, i) => x * lerp(1, [1.06, 1, .9][i], S.mac))); f3('uAmb', th.amb); f3('uWarm', th.warm); f3('uSpot', [c.x, c.y, half * 1.5]); f1('uMac', S.mac); f1('uSwp', S.swp); f1('uFc', c.d + (c.foc || 0)); f3('uCl', th.cl); f3('uCl2', th.cl2); f3('uThr', th.thr); if (u.uPal) gl.uniform3fv(u.uPal, th.pal); return u; };
      // what of the cloth is in view
      const reach = half * (1.2 + 3.2 * Math.sin(ta)) + .1, seen = patches.map((p, i) => p && p.y1 > CP[1] - reach * .9 && p.y0 < c.y + reach * 1.6 ? i : -1).filter(i => i >= 0), cnt = i => { const p = patches[i], q = p.q; if (i === 0) { const [a, b] = q.sew[0], [x, y] = q.sew[1]; return S.date >= 1 ? x + Math.round((y - x) * clamp(S.date - 1, 0, 1)) : a + Math.round((b - a) * S.date); } const [a] = q.sew[0], e = q.n; return a + Math.round((e - a) * clamp(S.sewn[i], 0, 1)); };
      seen.forEach(i => bake(patches[i], cnt(i)));
      if (film) RG.open(); else { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, HH); gl.clear(gl.DEPTH_BUFFER_BIT); }
      gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); let u = use('cl'); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE0 + 8); gl.bindTexture(gl.TEXTURE_2D, WV); gl.uniform1i(u.uWv, 8); gl.uniform1i(u.uBk, 9); if (m) gl.uniform4f(u.uNd, m.x, m.y, m.z, m.a); else gl.uniform4f(u.uNd, 0, 0, 0, 0); gl.uniform1f(u.uMs, m ? m.s : 1);
      gl.bindVertexArray(GEO.none || (GEO.none = gl.createVertexArray())); const cloth = (p, y0, y1) => { gl.activeTexture(gl.TEXTURE9); gl.bindTexture(gl.TEXTURE_2D, p.t); gl.uniform4f(u.uPc, 0, p.cy, p.hw, p.hh); gl.uniform4f(u.uR, -7, y0, 7, y1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }; seen.forEach((i, j) => { const p = patches[i]; cloth(p, i ? p.y0 : -9, i === 4 || i === patches.length - 1 ? p.y1 + 12 : p.y1); }); gl.activeTexture(gl.TEXTURE0);
      u = use('st'); seen.forEach(i => { const p = patches[i]; gl.uniform1f(u.uY, p.y); gl.bindVertexArray(p.va); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 12, p.part); });
      if (m && m.a > .001) { u = use('mt'); const a = pa + .30, ca = Math.cos(a), sa = Math.sin(a); gl.uniformMatrix3fv(u.uR, false, [ca, -sa, 0, sa, ca, 0, 0, 0, 1]); gl.uniform1f(u.uMs, m.s); if (u.uStr) gl.uniform2f(u.uStr, Math.cos(pa + 2.85), -Math.sin(pa + 2.85)); gl.uniform3f(u.uO, m.x, m.y, (m.z + (m.up || 0)) * m.s - .002); gl.bindVertexArray(GEO.bar.va); gl.drawElements(gl.TRIANGLES, GEO.bar.n, gl.UNSIGNED_SHORT, 0); const b = pa + .12; gl.uniformMatrix3fv(u.uR, false, [Math.cos(b), -Math.sin(b), 0, Math.sin(b), Math.cos(b), 0, 0, 0, 1]); gl.uniform3f(u.uO, m.x, m.y, ((m.up || 0) + (m.foot || 0)) * m.s); gl.bindVertexArray(GEO.foot.va); gl.drawElements(gl.TRIANGLES, GEO.foot.n, gl.UNSIGNED_SHORT, 0); }
      // gold dust
      const A = GB.a; let n = 0; const glow = (x, y, z, s, k) => { if (k > .004 && n < GB.n) A.set([x, y, z, s, 1, .78, .46, k], n++ * 8); }, sk = Math.max(S.spark, S.E * .9); if (sk > .01 && !rm) for (let i = 0; i < 70; i++) { const q = (t * (.10 + .05 * (i % 4)) + i * .618) % 1, e = i * 2.399, R = half * (.25 + .75 * ((i * .381) % 1)); glow(c.x + R * Math.min(asp, 1.2) * 1.0 * Math.cos(e + q), c.y + R * Math.sin(e) + q * half * .35, .01 + q * c.d * .22, c.d * (.006 + .006 * (i % 3)), sk * Math.sin(q * PI) * (.5 + .5 * Math.sin(t * 5 + i * 3)) * .9); }
      if (n) { gl.enable(gl.BLEND); gl.depthMask(false); if (film) gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE); else gl.blendFunc(gl.ONE, gl.ONE); use('gl'); gl.bindBuffer(gl.ARRAY_BUFFER, GB.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, A); gl.bindVertexArray(GB.va); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); gl.disable(gl.BLEND); gl.depthMask(true); }
      gl.bindVertexArray(null); if (film) RG.close({ focus: c.d + (c.foc || 0), blur: .004 + .10 * Math.max(S.mac, .25 * Math.sin(ta)) + .03 * S.calm, most: .0035 + .0115 * Math.max(S.mac, S.calm), bloom: .06, from: 1.1, vig: .10 + .16 * S.mac, knee: .74, split: true, contrast: .04 + .08 * S.mac });
    }
    const st = SC.stage(host, Object.assign({ film: () => RG }, o), SRC, init, draw); if (st.ok) { st.state = S; st.film = () => !!(RG && RG.live); } return st;
  }
  window.WaadTiraz3D = { create, theme, STEP };
})();
