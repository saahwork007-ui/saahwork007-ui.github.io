/* Waad — the beach of «madd», real-time 3D: a low sun over the sea, sand with wind ripples and glinting grains, the names pressed
   into it, waves that run up the shore with their foam and leave it wet, and a bottle with the invitation rolled inside.
   Plain WebGL2 on the stage of scene3d.js; everything is computed or modelled here.
   Units: the sand is y = 0, the sea lies towards -z. */
(function () {
  'use strict';
  const SC = window.WaadScene, { lin } = SC.m, PI = Math.PI, TAU = PI * 2;

  const HEAD = `#version 300 es
  precision highp float; uniform vec3 uCP; uniform mat3 uCR; uniform vec2 uF, uSh; uniform float uT, uMoon, uStar; uniform vec3 uHz, uMd, uTp, uSunC, uSun, uDeep, uShal, uSand, uAmb, uKey;
  float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p), u = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y); }
  float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= .5; } return s; }
  vec3 sky(vec3 d){ float y = max(d.y, 0.), s = max(dot(d, uSun), 0.);
    vec3 c = mix(uHz, uMd, smoothstep(0., .16, y)); c = mix(c, uTp, smoothstep(.1, .42, y)); c *= .8; c = max(mix(vec3(dot(c, vec3(.3, .6, .1))), c, 1.25), 0.);
    c += uSunC * (pow(s, 6.) * .22 + pow(s, 60.) * .35); c = mix(c, uSunC * 1.35 + .12, smoothstep(.99935 - .00015 * uMoon, .99965, s));
    vec2 q = d.xz / (y + .12) * vec2(.55, 1.1) + vec2(uT * .006, 0.); float cl = smoothstep(.48, .82, fbm(q)) * smoothstep(.01, .09, y) * smoothstep(.55, .14, y);
    c = mix(c, mix(uHz, uSunC, .55) * (1. - .55 * uMoon), cl * .7);
    if (uStar > 0. && y > .06) { vec2 k = d.xz / (y + .25) * 90.; float h = hash(floor(k)); c += step(.985, h) * smoothstep(.3, .05, length(fract(k) - .5)) * uStar * smoothstep(.06, .3, y) * (.6 + .4 * sin(uT * 2. + h * 90.)); }
    return c; }
  vec3 outc(vec3 c){ c = c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14); return pow(clamp(c, 0., 1.), vec3(1. / 2.2)); }
  vec4 proj(vec3 w){ vec3 v = transpose(uCR) * (w - uCP); return vec4(v.x * uF.x - uSh.x * v.z, v.y * uF.y - uSh.y * v.z, -v.z * 1.002 - .2, -v.z); }`;

  const BEACH = [`#version 300 es
  out vec2 v; void main(){ v = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; gl_Position = vec4(v, 0., 1.); }`, HEAD + `
  in vec2 v; out vec4 o; uniform sampler2D uTx; uniform float uNm, uRun; uniform vec3 uBt;
  // where the water ends (z), and how far it has been in this run of the wave
  float edge(float x, float t){ float a = t * .9 - x * .16; float w = .5 + .5 * sin(a + .45 * sin(a)); return -6.4 + uRun * 7.2 + w * 1.15 + (noise(vec2(x * .55, t * .25)) - .5) * .8 + (noise(vec2(x * 2.1, t * .6)) - .5) * .18; }
  float ripple(vec2 p){ float w = noise(p * .45) * 3.2 + noise(p * 1.3) * .8; float s = sin(p.y * 7.5 + p.x * 1.4 + w * 2.); return (1. - abs(s)) * .022 * smoothstep(.2, .7, noise(p * .3 + 3.)) + noise(p * 5.) * .006; }
  vec2 waves(vec2 p){ vec2 g = vec2(0.); float k = .8, s = .075; for (int i = 0; i < 7; i++) { float a = 1.57 + .7 * sin(float(i) * 2.4); vec2 D = vec2(cos(a), sin(a)); float x = dot(D, p) * k - uT * sqrt(k) * 1.6 + float(i) * 1.7, h = exp(sin(x) - 1.) * cos(x); g += D * h * s * smoothstep(2.6, .7, fwidth(x)); p += D * h * (.3 / k); k *= 1.42; s *= .92; } return g; }
  float ink(vec2 p, float lod){ vec2 q = (p - vec2(0., .3)) / 3.4 + .5; if (q.x < 0. || q.y < 0. || q.x > 1. || q.y > 1.) return 0.; return textureLod(uTx, vec2(q.x, q.y), lod).a; }
  void main(){
    vec3 d = normalize(uCR * vec3((v - uSh) / uF, -1.));
    if (d.y > -.0012) { vec3 c = sky(d); o = vec4(outc(c), 1.); return; }
    float t = -uCP.y / d.y; vec3 P = uCP + d * t; vec2 p = P.xz; vec3 V = -d;
    float far = exp(-t * .05), e = edge(p.x, uT), depth = e - p.y, px = max(fwidth(p.x), fwidth(p.y));
    // ---- the sand
    float ep = max(.012, px), h0 = ripple(p); vec2 g = vec2(ripple(p + vec2(ep, 0.)) - h0, ripple(p + vec2(0., ep)) - h0) / ep * smoothstep(.14, .02, px);
    // the names, pressed in: their walls catch or lose the low light
    float a = ink(p, 0.) * uNm, ai = 0.; vec2 ng = vec2(0.);
    if (uNm > .001) { float w = .022; ng = vec2(ink(p + vec2(w, 0.), 1.) - ink(p - vec2(w, 0.), 1.), ink(p + vec2(0., w), 1.) - ink(p - vec2(0., w), 1.)) * uNm; ai = ink(p, 4.) * uNm; }
    g += -ng * .95;
    vec3 n = normalize(vec3(-g.x, 1., -g.y));
    float prev = max(e, max(edge(p.x, uT - .9), edge(p.x, uT - 1.9) - .15)), wet = max(smoothstep(.35, -.05, p.y - prev), smoothstep(.55, -.35, p.y - e));
    float gr = hash(floor(p * 140.)), big = noise(p * 1.7);
    vec3 alb = uSand * (.86 + .22 * big + (gr - .5) * .28 * smoothstep(.02, .004, px));
    alb *= 1. - .34 * wet - .30 * a - .10 * ai;
    float nl = max(dot(n, normalize(vec3(uSun.x, max(uSun.y, .2), uSun.z))), 0.);
    vec3 c = alb * (uAmb * (.85 + .15 * n.y) + uKey * pow(nl, 1.2) * 1.25);
    c += uSunC * step(.992, hash(floor(p * 90.) + 7.)) * pow(.5 + .5 * sin(uT * 1.7 + gr * 40. + d.x * 60.), 6.) * smoothstep(.03, .006, px) * (1. - wet) * .9;
    // a bright lip on the side of each letter that faces the sun
    c += uKey * uSand * max(0., dot(ng, normalize(uSun.xz + 1e-4))) * .55;
    vec3 R = reflect(d, n); R.y = abs(R.y); float F = .02 + .98 * pow(1. - clamp(dot(n, V), 0., 1.), 5.);
    c = mix(c, sky(normalize(R)), F * wet * .85);
    // ---- the shadow of the bottle
    vec2 b = p - uBt.xz - vec2(.12, .10); b = mat2(.94, .34, -.34, .94) * b; c *= 1. - .34 * uBt.y * exp(-dot(b / vec2(.62, .28), b / vec2(.62, .28)));
    // ---- the water over it
    if (depth > 0.) {
      vec2 wg = waves(p) * smoothstep(0., .8, depth) * (.35 + .65 * far) + waves(p * 2.7 + 11.) * .16 * far;
      vec3 wn = normalize(vec3(-wg.x, 1., -wg.y)), r = reflect(d, wn); r.y = abs(r.y); r = normalize(r);
      float fr = (.03 + .97 * pow(1. - clamp(dot(wn, V), 0., 1.), 4.)) * (.42 + .36 * smoothstep(3., 14., t)), th = 1. - exp(-depth * .42);
      vec3 body = mix(uShal, uDeep, smoothstep(.1, .85, th));
      // light gathered by the ripples on the bottom of the shallows
      float ca = 0.; if (depth < 2.5) { vec2 q = p * 2.4 + wg * 4.; ca = pow(1. - abs(noise(q + uT * .35) + noise(q * 1.3 - uT * .28) - 1.), 7.) * exp(-depth * 1.3) * far; }
      vec3 under = mix(c, body * (uAmb + uKey * .6), th) + uKey * ca * .45;
      vec3 w = mix(under, sky(r) * vec3(.74, .84, .94), fr);
      w += uSunC * pow(max(dot(r, uSun), 0.), 340.) * 2.2;
      // the swell that breaks further out
      float bk = e - 3.4 - 1.2 * sin(uT * .55 + p.x * .11), crest = exp(-pow((p.y - bk) * 2.1, 2.)) * smoothstep(.38, .75, noise(vec2(p.x * .9, uT * .3))); float lace = fbm(p * 5. + vec2(0., uT * .9));
      w = mix(w, vec3(.92) * (uAmb + uKey * .7), crest * smoothstep(.3, .7, lace) * .7);
      c = mix(c, w, smoothstep(0., .09, depth));
    }
    // foam: a thick rim at the edge and a net of bubbles trailing behind it
    { float lace = noise(p * 8. + vec2(uT * .3, -uT * .5)) * .55 + noise(p * 19. - uT * .4) * .45, net = 1. - abs(noise(p * 4.2 + vec2(0., -uT * .35)) * 2. - 1.);
      float rim = exp(-pow(depth / .11, 2.)), trail = smoothstep(0., .12, depth) * exp(-depth * 1.5);
      float f = clamp(rim * smoothstep(.2, .6, lace + .25) + trail * smoothstep(.7, .98, net) * smoothstep(.25, .7, lace), 0., 1.);
      c = mix(c, vec3(.95, .93, .9) * (uAmb * .9 + uKey * .75), f * .93); }
    c = mix(c, sky(normalize(vec3(d.x, .004, d.z))), 1. - exp(-max(t - 9., 0.) * .016));
    o = vec4(outc(c), 1.);
  }`];

  const MESH = [HEAD + `
  layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec3 c; layout(location=3) in float m; uniform mat3 uR; uniform vec3 uO; out vec3 W, N, C; flat out float M;
  void main(){ W = uR * p + uO; N = uR * n; C = c; M = m; gl_Position = proj(W); }`.replace('#version 300 es', '#version 300 es'), HEAD + `
  in vec3 W, N, C; flat in float M; out vec4 o;
  void main(){ if (W.y < -.004) discard; vec3 n = normalize(N), V = normalize(uCP - W); if (dot(n, V) < 0.) n = -n;
    float nv = clamp(dot(n, V), 0., 1.), nl = max(dot(n, normalize(vec3(uSun.x, max(uSun.y, .25), uSun.z))), 0.); vec3 r = reflect(-V, n), env = r.y > 0. ? sky(r) : uSand * (uAmb + uKey * .5) * (1. + r.y * .5);
    float sp = pow(max(dot(r, normalize(vec3(uSun.x, .45, uSun.z))), 0.), 90.) + .6 * pow(max(dot(r, normalize(vec3(-.6, .6, .5))), 0.), 40.);
    if (M > .5 && M < 1.5) { // glass: clear in the middle, bright at its rim
      float F = .05 + .95 * pow(1. - nv, 3.); vec3 c = env * F * 1.1 + C * .14 * (uAmb + uKey * .5) + uSunC * sp * 1.6; float a = clamp(.13 + F * .8 + sp, 0., 1.); o = vec4(outc(c / max(a, .05)) * a, a); return; }
    vec3 c = C * (uAmb * (.8 + .2 * n.y) + uKey * nl * 1.15) + uSunC * pow(1. - nv, 3.) * .25 * max(dot(-V, uSun), 0.);
    if (M > 1.5) c += env * C * .5 + uSunC * sp * .8;
    o = vec4(outc(c), 1.);
  }`];

  // ---------- the bottle, the paper, the cork, the starfish ----------
  function part(f) {
    const v = [], ix = [];
    const surf = (P, nu, nw, col, m, flip) => { const b = v.length / 10, c = lin(col); for (let i = 0; i <= nu; i++) for (let j = 0; j <= nw; j++) { const u = i / nu, w = j / nw, p = P(u, w), e = 1e-4, a = P(Math.min(1, u + e), w), a0 = P(Math.max(0, u - e), w), q = P(u, w + e), q0 = P(u, w - e); const A = a.map((x, k) => x - a0[k]), B = q.map((x, k) => x - q0[k]); let n = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]]; const l = Math.hypot(...n) || 1; n = n.map(x => x / l * (flip ? -1 : 1)); v.push(...p, ...n, ...c, m); if (i < nu && j < nw) { const k = b + i * (nw + 1) + j; ix.push(k, k + 1, k + nw + 1, k + 1, k + nw + 2, k + nw + 1); } } };
    f(surf); return { v, ix };
  }
  // a surface turned about the x axis; prof = [[x, radius], ...]
  const turn = (surf, prof, col, m, n = 40) => surf((u, w) => { const k = u * (prof.length - 1), i = Math.min(prof.length - 2, Math.floor(k)), f = k - i, x = SC.lerp(prof[i][0], prof[i + 1][0], f), r = SC.lerp(prof[i][1], prof[i + 1][1], f), a = w * TAU; return [x, r * Math.cos(a), r * Math.sin(a)]; }, (prof.length - 1) * 4, n, col, m);
  const models = c => ({
    glass: part(S => turn(S, [[-.62, 0], [-.615, .15], [-.57, .2], [-.3, .208], [.18, .205], [.3, .17], [.4, .09], [.47, .066], [.62, .064], [.64, .082], [.68, .082], [.69, .062]], c.glass, 1)),
    paper: part(S => { turn(S, [[-.36, 0], [-.36, .085], [.22, .085], [.22, 0]], c.paper, 0, 28); turn(S, [[-.085, .089], [-.015, .089]], c.ribbon, 2, 28); }),
    cork: part(S => turn(S, [[0, 0], [.005, .05], [.13, .066], [.14, .045], [.14, 0]], '#B5834E', 0, 24)),
    star: part(S => S((u, w) => { const a = w * TAU, k = Math.pow(.5 + .5 * Math.cos(a * 5), 2.2), r = u * (.11 + .25 * k); return [r * Math.cos(a), .012 + .07 * (1 - u * u) * (.55 + .45 * k), r * Math.sin(a)]; }, 10, 80, c.star, 0)),
    shell: part(S => S((u, w) => { const a = (w - .5) * 2.2, r = u * .2 * (1 + .05 * Math.abs(Math.sin(a * 11))); return [r * Math.sin(a), .008 + .07 * Math.sin(u * PI * .8) * Math.cos(a * .7) * (.86 + .14 * Math.abs(Math.cos(a * 11))), -r * Math.cos(a)]; }, 10, 66, c.shell, 2))
  });

  // the names and the date, to be pressed into the sand: the alpha channel is the depth
  function words(names, date, font, latin) {
    const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.direction = latin ? 'ltr' : 'rtl'; g.fillStyle = g.strokeStyle = '#000'; g.lineJoin = g.lineCap = 'round';
    const rows = names.split(' & '); if (rows.length > 1) rows.splice(1, 0, '&');
    let y = rows.length > 1 ? 330 : 500;
    rows.forEach(t => { const amp = t === '&'; let z = amp ? 110 : 250; g.font = `${z}px "${font}", serif`; const w = g.measureText(t).width; if (w > 820) { z *= 820 / w; g.font = `${z}px "${font}", serif`; } g.lineWidth = z * .035; g.strokeText(t, 512, y); g.fillText(t, 512, y); y += amp ? 215 : 160; });
    if (date) { g.direction = 'ltr'; g.font = '600 66px "Cormorant Garamond", serif'; g.lineWidth = 3; g.strokeText(date, 512, 900); g.fillText(date, 512, 900); }
    return c;
  }

  // two hours of the same beach: a, and b later in the evening
  function theme(tpl) {
    const L = tpl.lux.beach, hour = h => ({ hz: lin(h.sky[0]), md: lin(h.sky[1]), tp: lin(h.sky[2]), sun: lin(h.sun), deep: lin(h.deep), shal: lin(h.shal), sand: lin(h.sand), amb: h.amb, key: h.key, star: h.star || 0 });
    return { c: Object.assign({ glass: '#9FD6C4', paper: '#FBF1DC', ribbon: '#B0405A', star: '#E9825C', shell: '#F6D9C8' }, L.c), a: hour(L.a), b: hour(L.b || L.a), dir: L.dir || [-.1, .048, -1], moon: !!L.moon };
  }

  // o.tick(S, now, {asp}) sets S.cam { x, y, z, yaw, pitch, hv, sx, sy }, S.run (how far the wave has run up, 0..1), S.nm (the
  // names 0..1), S.cork (0 in the neck .. 1 out, and the paper out with it). S.joy(): a larger wave.
  const ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 1, 0, s, 0, c]; };
  const rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, -s, c, 0, 0, 0, 1]; };
  const mul = (a, b) => { const r = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) r[j * 3 + i] = a[i] * b[j * 3] + a[3 + i] * b[j * 3 + 1] + a[6 + i] * b[j * 3 + 2]; return r; };
  const app = (m, p) => [0, 1, 2].map(i => m[i] * p[0] + m[3 + i] * p[1] + m[6 + i] * p[2]);
  const BOTTLE = [.32, 0, 3.6];
  function create(host, o) {
    const th = o.theme, S = { cam: { x: 0, y: 1.1, z: 7, yaw: 0, pitch: -.08, hv: .42, sx: 0, sy: 0 }, run: 0, nm: 0, cork: 0, day: 0, big: 0, joy() { S.big = 1; } };
    let gl, PR, G, TX, last = 0, T = 0;
    function init(g, programs) {
      gl = g; PR = programs; const m = models(th.c); G = {}; Object.keys(m).forEach(k => { G[k] = SC.upload(gl, m[k], [3, 3, 3, 1]); });
      TX = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TX); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, o.words ? o.words() : words('', '', 'serif')); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    }
    function draw(now, { W, H, px, py, rm }) {
      const t = now / 1000, dt = Math.min(.05, last ? t - last : .016); last = t; if (o.tick) o.tick(S, now, { asp: W / H, px, py });
      T = rm ? 2 : t % 3600; S.big *= Math.exp(-dt * .7);
      const hr = {}; for (const k in th.a) { const a = th.a[k], b = th.b[k]; hr[k] = Array.isArray(a) ? a.map((x, i) => SC.lerp(x, b[i], S.day)) : SC.lerp(a, b, S.day); }
      const c = S.cam, yaw = c.yaw + px * .06, pitch = c.pitch - py * .04, cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      const CR = [cy, 0, -sy, sy * sp, cp, cy * sp, sy * cp, -sp, cy * cp], fy = 1 / c.hv, sd = th.dir, l = Math.hypot(...sd);
      const use = k => { const { p, u } = PR[k]; gl.useProgram(p); const f1 = (n, v) => u[n] && gl.uniform1f(u[n], v), f3 = (n, v) => u[n] && gl.uniform3fv(u[n], v); f3('uCP', [c.x, c.y, c.z]); if (u.uCR) gl.uniformMatrix3fv(u.uCR, false, CR); if (u.uF) gl.uniform2f(u.uF, fy * H / W, fy); if (u.uSh) gl.uniform2f(u.uSh, c.sx, c.sy); f1('uT', T); f1('uMoon', th.moon ? 1 : 0); f1('uStar', hr.star); f3('uHz', hr.hz); f3('uMd', hr.md); f3('uTp', hr.tp); f3('uSunC', hr.sun); f3('uSun', sd.map(x => x / l)); f3('uDeep', hr.deep); f3('uShal', hr.shal); f3('uSand', hr.sand); f3('uAmb', hr.amb); f3('uKey', hr.key); return u; };
      gl.viewport(0, 0, W, H); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
      let u = use('beach'); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TX); gl.uniform1i(u.uTx, 0); gl.uniform1f(u.uNm, S.nm); gl.uniform1f(u.uRun, Math.min(1.15, S.run + S.big * .35)); gl.uniform3fv(u.uBt, [BOTTLE[0], 1, BOTTLE[2]]); gl.bindVertexArray(null); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT); u = use('mesh');
      const put = (k, R, O) => { gl.uniformMatrix3fv(u.uR, false, R); gl.uniform3fv(u.uO, O); gl.bindVertexArray(G[k].va); gl.drawElements(gl.TRIANGLES, G[k].n, gl.UNSIGNED_SHORT, 0); };
      const BR = mul(ry(.55), rz(.14)), at = x => app(BR, [x, 0, 0]).map((v, i) => v + BOTTLE[i] + (i === 1 ? .17 : 0)), k = S.cork;
      put('star', ry(.4), [-.52, 0, 4.2]); put('shell', ry(-.7), [-.1, 0, 4.85]); put('shell', ry(2.1), [.85, 0, 2.5]);
      // the cork jumps out and drops on the sand; the roll follows it out of the neck
      const k1 = SC.clamp(k * 1.6, 0, 1), k2 = SC.clamp(k * 1.6 - .6, 0, 1), from = at(.66), cork = [from[0] + .55 * k1, SC.lerp(from[1], .06, k1) + .5 * Math.sin(PI * k1), from[2] - .05 * k1];
      put('cork', mul(BR, rz(k1 * 7.6)), cork); put('paper', mul(BR, rz(k2 * .5)), at(k2 * .95).map((v, i) => v + (i === 1 ? k2 * .22 : 0)));
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); put('glass', BR, at(0)); gl.depthMask(true); gl.disable(gl.BLEND);
    }
    const st = SC.stage(host, { dpr: o.dpr || 1.6, skip: o.skip }, { beach: BEACH, mesh: MESH }, init, draw); st.state = S; return st;
  }

  window.WaadMadd3D = { create, theme, words };
})();
