/* Waad — the real-time pop-up book of «hikaya»: a cloth-bound book on a table, pages that curl as they turn, and cut-paper
   scenes (hikaya-art.js) that stand up from every opening. Runs on the stage of scene3d.js (plain WebGL2).
   Units: a page is 1 wide and 1.4 deep; x from the spine, y up, +z towards the guest. */
(function () {
  'use strict';
  const SC = window.WaadScene, { lin, mul, rx, ry, app } = SC.m, { clamp, lerp, ease } = SC, D = 1.4, HD = D / 2;
  const back = t => { t = clamp(t, 0, 1); const u = t - 1; return 1 + u * u * (2.1 * u + 1.1); }; // a little past upright, then back
  const COM = `#version 300 es
  precision highp float;
  uniform vec3 uCP; uniform mat3 uCR; uniform vec2 uF, uSh; uniform float uT, uNight; uniform vec3 uTable, uWall, uLight, uAmb; uniform sampler2D uGobo;
  const vec3 LD = normalize(vec3(-.42, 1., .6));
  vec4 proj(vec3 P){ vec3 q = transpose(uCR) * (P - uCP); float w = -q.z; return vec4(q.x * uF.x + uSh.x * w, q.y * uF.y + uSh.y * w, w * 1.002 - .2, w); }
  float gobo(vec3 P){ vec2 q = P.xz - LD.xz * P.y / LD.y; return mix(.76, 1., textureLod(uGobo, q * .2 + vec2(sin(uT * .5) * .006, sin(uT * .37) * .008) + vec2(.12, .3), 3.).r); }
  vec3 outc(vec3 c){ vec3 h = .72 + .28 * (1. - exp(-(c - .72) / .28)); c = mix(c, h, step(.72, c)); return pow(max(c, 0.), vec3(1. / 2.2)); }
  float hash(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  float grain(vec2 p){ return .965 + .05 * noise(p * 190.) + .03 * noise(p * 47.); }
  `;
  const FULL = `#version 300 es
    out vec2 v; void main(){ v = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.); gl_Position = vec4(v, 0., 1.); }`;
  // a standing layer: hinged on its base line, folded a little at the spine
  const STAND = `layout(location=0) in vec2 p; uniform vec2 uSz, uTk; uniform vec3 uB; out vec2 U; out vec3 W; out float Sd;
    vec3 stand(vec2 q){ float a = uB.y * 1.5708, x = q.x * uSz.x * .5, y = q.y * uSz.y; float fold = abs(x) * (.07 + .5 * (1. - min(uB.y, 1.))); return vec3(x, mix(uTk.x, uTk.y, step(0., x)) + y * sin(a), uB.x - y * cos(a) + fold); }`;
  const SRC = {
    bg: [FULL, COM + `
    in vec2 v; out vec4 o; uniform vec4 uBk;
    void main(){ vec3 d = normalize(uCR * vec3((v - uSh) / uF, -1.)); vec3 wall = uWall * (1.04 - .16 * length(v * vec2(.5, .62))); vec3 c = wall;
      if (d.y < 0.) { float t = uCP.y / -d.y; vec3 P = uCP + d * t; vec2 q = P.xz; float w = noise(q * vec2(150., 22.)) * .5 + noise(q * vec2(24., 160.)) * .5; vec3 T = uTable * (.94 + .1 * w); float g = gobo(P);
        vec2 b = abs(q - vec2((uBk.x + uBk.y) * .5, 0.)) - vec2((uBk.y - uBk.x) * .5, .74), b2 = abs(q - vec2((uBk.x + uBk.y) * .5 + .07, -.1)) - vec2((uBk.y - uBk.x) * .5, .74); float ds = length(max(b, 0.)), d2 = length(max(b2, 0.)) ; float ao = 1. - .5 * exp(-ds * 17.) - .34 * smoothstep(.2, 0., d2);
        c = T * (uAmb + uLight * g) * ao; c = mix(c, wall, smoothstep(3.2, 9., length(q - vec2(0., .4)))); }
      o = vec4(outc(c), 1.); }`],
    // pages: flat ones and the one that turns. uA: angle at the spine, angle at the free edge; uSd: -1 left / 1 right for flat pages, 0 for the turning leaf
    page: [COM + `layout(location=0) in vec2 p; uniform vec2 uA, uTk; uniform float uSd, uDir; out vec2 U; out vec3 W, Nn;
    void main(){ float u = p.x, z = (p.y - .5) * ${D.toFixed(2)}; vec3 P, n;
      if (uSd != 0.) { float g = exp(-u * 13.); P = vec3(uSd * u, (uSd < 0. ? uTk.x : uTk.y) * (1. - g * .8) , z); n = normalize(vec3(-uSd * .55 * g, 1., 0.)); }
      else { float k = uA.y - uA.x; k = abs(k) < .002 ? .002 : k; float a = uA.x + k * u; P = vec3(uDir * (sin(a) - sin(uA.x)) / k, -(cos(a) - cos(uA.x)) / k, z); n = vec3(-uDir * sin(a), cos(a), 0.); float s = cos(a) * uDir; P.y += mix(uTk.x, uTk.y, smoothstep(-1., 1., s)) * (1. - exp(-u * 13.) * .8) + .004; }
      U = vec2(u, p.y); W = P; Nn = n; gl_Position = proj(P); }`, COM + `
    in vec2 U; in vec3 W, Nn; out vec4 o; uniform sampler2D uTa, uTb; uniform float uSd, uDir, uShade, uOn;
    void main(){ vec3 n = normalize(Nn), V = normalize(uCP - W); bool top = dot(n, V) > 0.; if (!top) n = -n; vec3 a;
      if (uSd != 0.) a = texture(uTa, vec2(.5 + .5 * uSd * U.x, 1. - U.y)).rgb; else a = top ? texture(uTb, vec2(.5 + .5 * uDir * U.x, 1. - U.y)).rgb : texture(uTa, vec2(.5 - .5 * uDir * U.x, 1. - U.y)).rgb;
      a = pow(a, vec3(2.2)) * grain(U); float nl = max(dot(n, LD), 0.); vec3 c = a * (uAmb * (.82 + .18 * n.y) + uLight * gobo(W) * nl * 1.18); c += a * uLight * .16 * max(-dot(n, LD), 0.); c *= 1. - .34 * exp(-U.x * 17.); c *= 1. - uShade * smoothstep(1.1, .0, U.x); o = vec4(outc(c), 1.); }`],
    stand: [COM + STAND + `void main(){ vec2 q = vec2(p.x * 2. - 1., p.y); U = p; W = stand(q); Sd = sign(q.x); gl_Position = proj(W); }`, COM + `
    in vec2 U; in vec3 W; in float Sd; out vec4 o; uniform sampler2D uTx, uFr; uniform vec3 uB, uFz; uniform vec2 uSz, uFs; uniform float uGl;
    void main(){ vec4 t = texture(uTx, U); if (t.a < .01) discard; vec2 px = 1. / vec2(textureSize(uTx, 0)); vec3 a = pow(t.rgb / t.a, vec3(2.2)) * grain(U * uSz);
      float rim = clamp(t.a - texture(uTx, U + vec2(-1.6, 2.2) * px * 1.4).a, 0., 1.), low = clamp(t.a - texture(uTx, U + vec2(1.4, -2.2) * px * 1.4).a, 0., 1.);
      vec3 n = normalize(vec3(-Sd * .09, .12, 1.)); float nl = max(dot(n, LD), 0.) * 1.55; float s = gobo(W);
      if (uFz.y > .02) { float dz = uFz.x - W.z, k = dz / LD.z; vec3 Q = W + LD * k; vec2 q = vec2(Q.x / uFs.x + .5, (Q.y - .06) / uFs.y); if (q.x > 0. && q.x < 1. && q.y > 0. && q.y < 1.) s *= 1. - .62 * textureLod(uFr, q, 4.2).a * uFz.y; }
      vec3 c = a * (uAmb * (.78 + .22 * smoothstep(0., .6, U.y * uSz.y)) + uLight * nl * s); c *= .7 + .3 * smoothstep(0., .16, U.y * uSz.y); c += (uAmb + uLight * s) * rim * .3; c *= 1. - low * .25; c *= 1. - .1 * smoothstep(.012, 0., abs(W.x)); float al = t.a * smoothstep(.04, .3, uB.y); o = vec4(outc(c) * al, al); }`],
    // its shadow on the page
    cast: [COM + STAND + `void main(){ vec2 q = vec2(p.x * 2. - 1., p.y); U = p; vec3 P = stand(q); float b = mix(uTk.x, uTk.y, step(0., q.x)); P -= LD * (P.y - b) / LD.y; P.y = b + .0035; W = P; Sd = q.y; gl_Position = proj(P); }`, COM + `
    in vec2 U; in vec3 W; in float Sd; out vec4 o; uniform sampler2D uTx; uniform vec3 uB; void main(){ float a = textureLod(uTx, U, 2. + Sd * 2.6).a * mix(.46, .26, Sd) * smoothstep(.1, .7, uB.y); if (abs(W.x) > 1.0 || abs(W.z) > ${HD.toFixed(2)}) discard; o = vec4(vec3(.13, .03, .05) * a * .5, a); }`],
    // boards, page blocks; uK 1: printed cover
    box: [COM + `layout(location=0) in vec3 p; layout(location=1) in vec3 n; uniform vec3 uO, uSc; uniform mat3 uR; out vec3 W, Nn, L; uniform float uK; void main(){ L = p; W = uR * (p * uSc) + uO; if (uK < .5) W.y = mix(.026, uSc.y * (1. - exp(-abs(p.x) * 13.) * .8) - .002, p.y); Nn = normalize(uR * (n / uSc)); gl_Position = proj(W); }`, COM + `
    in vec3 W, Nn, L; out vec4 o; uniform vec3 uCol, uGold; uniform float uK, uDir; uniform sampler2D uTx, uTp;
    void main(){ vec3 n = normalize(Nn), V = normalize(uCP - W), a = uCol, H; float nl = max(dot(n, LD), 0.), f = 0.; vec3 R = reflect(-V, n);
      if (uK < .5) { a *= .86 + .14 * sin(W.y * 900.); } else { vec2 q = L.xz * vec2(1., 1.4); a *= .86 + .12 * noise(q * vec2(330., 46.)) + .12 * noise(q * vec2(46., 330.));
        if (uK > 1.5 && L.y > .9) { vec2 u = vec2((L.x * .5 + .5) * 1.05, L.z * 1.05); if (u.x < 1. && abs(u.y) < 1.) a = pow(texture(uTp, vec2(.5 + .5 * uDir * u.x, .5 - .5 * u.y)).rgb, vec3(2.2)) * grain(u); } if (uK > 1.5 && L.y < -.9) { vec2 u = vec2(.5 - .5 * L.x * uDir, .5 - L.z * .5); f = texture(uTx, u).r; float e = f - texture(uTx, u + vec2(-.0022, .0016)).r; n = normalize(n + vec3(e * .5, 0., e * .35)); R = reflect(-V, n); } }
      vec3 c = a * (uAmb + uLight * nl * gobo(W)); float sw = pow(max(0., 1. - abs(R.x * .75 + R.z * .55 + .06 + sin(uT * .6) * .12) * 2.1), 3.); vec3 g = uGold * (.42 * (uAmb + uLight * nl) + .5 * max(R.y, 0.) + 1.5 * sw) ; c = mix(c, g, f); o = vec4(outc(c), 1.); }`],
    wing: [COM + `layout(location=0) in vec2 p; uniform mat3 uR; uniform vec3 uO; uniform vec2 uFl; out vec2 U; void main(){ U = vec2(p.x, p.y); float x = p.x * uFl.y, y = p.y - .5; vec3 q = vec3(x * cos(uFl.x), abs(x) * sin(uFl.x), -y); gl_Position = proj(uR * q + uO); }`, COM + `
    in vec2 U; out vec4 o; uniform sampler2D uTx; uniform vec2 uFl; void main(){ vec4 t = texture(uTx, U); if (t.a < .02) discard; vec3 a = pow(t.rgb / t.a, vec3(2.2)); vec3 c = a * (uAmb + uLight * (.55 + .45 * cos(uFl.x + uFl.y * .5))); o = vec4(outc(c) * t.a, t.a); }`],
    glow: [COM + `layout(location=0) in vec4 iP; layout(location=1) in vec4 iC; out vec2 v; out vec3 c; void main(){ v = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; vec4 q = proj(iP.xyz); q.xy += v * iP.w * uF; q.z -= .05; c = iC.rgb * iC.a; gl_Position = q; }`, `#version 300 es
    precision highp float; in vec2 v; in vec3 c; out vec4 o; void main(){ float a = pow(max(0., 1. - length(v)), 2.2); o = vec4(c * a, 0.); }`]
  };

  const theme = tpl => { const w = tpl.lux.paper; return { p: w, table: lin(w.table), wall: lin(w.backdrop), light: w.light || [.74, .7, .63], amb: w.amb || [.42, .4, .42], cloth: lin(w.cloth), page: lin(w.page), gold: lin('#F2C978'), night: w.night ? 1 : 0 }; };

  // o.tick(S, now, {asp, px, py}) sets S.cam { x, y, z (what it looks at), yaw, pitch, dist, hv, sx, sy } and S.P:
  // -1 the closed book .. 0 first opening .. 4 last. o.order: which scene stands on each opening. o.dir 1: pages turn left to right (Arabic)
  function create(host, o) {
    const th = o.theme, order = o.order || [0, 1, 2, 3, 4], last = order.length - 1, S = { cam: { x: 0, y: .4, z: 0, yaw: 0, pitch: .5, dist: 5, hv: .42, sx: 0, sy: -.3 }, P: 0, dir: o.dir || 1 };
    const small = matchMedia('(pointer:coarse)').matches || innerWidth < 600, PX = o.px || (small ? 900 : 1280); let gl, PR, G, TX = {}, queue = [], defs, burst = 0, lastP = 0;
    const BF = (() => { const r = (s => () => (s = s * 16807 % 2147483647) / 2147483647)(57); return Array.from({ length: 7 }, (_, i) => ({ a: r() * 6.3, r: .55 + r() * .7, y: .55 + r() * .95, s: .075 + r() * .05, v: (.16 + r() * .14) * (i % 2 ? 1 : -1), f: 7 + r() * 5, k: r() * 6 })); })();
    function tex(cv, wrap) { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const w = wrap ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w); const x = gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 4); cv.width = cv.height = 0; return t; }
    const A = window.WaadPaper, need = (k, f) => TX[k] || (TX[k] = tex(f())), pg = i => need('p' + order[i], () => A.page(order[i], PX, th.p)), ly = (i, j) => need('l' + order[i] + '_' + j, () => A.layer(defs[order[i]][j], PX, th.p));
    function init(g, programs) {
      gl = g; PR = programs; TX = {}; defs = A.SCENES.map(f => f(th.p)); const grid = (n, m) => { const v = [], ix = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { v.push(i / n, j / m); if (i < n && j < m) { const k = i * (m + 1) + j; ix.push(k, k + 1, k + m + 1, k + 1, k + m + 2, k + m + 1); } } return SC.upload(gl, { v, ix }, [2]); };
      G = { page: grid(48, 1), stand: grid(2, 1), wing: grid(1, 1), box: SC.upload(gl, SC.rbox(1, 1, 1, .02, 4), [3, 3]) };
      const bl = { v: [], ix: [] }; for (let i = 0; i <= 30; i++) [0, 1].forEach(y => bl.v.push((i / 30) ** 2, y, 1, 0, 0, 1)); for (let i = 0; i < 30; i++) bl.ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); bl.v.push(1, 0, 1, 1, 0, 0, 1, 1, 1, 1, 0, 0, 1, 0, -1, 1, 0, 0, 1, 1, -1, 1, 0, 0); bl.ix.push(62, 63, 64, 63, 65, 64); G.block = SC.upload(gl, bl, [3, 3]);
      TX.gobo = tex(A.gobo(), true); TX.wing = tex(A.wing(th.p)); if (o.cover) TX.foil = tex(o.cover()); else { const c = document.createElement('canvas'); c.width = c.height = 2; const q = c.getContext('2d'); q.fillStyle = '#000'; q.fillRect(0, 0, 2, 2); TX.foil = tex(c); }
      G.gl = gl.createVertexArray(); gl.bindVertexArray(G.gl); G.gb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, G.gb); [0, 1].forEach(i => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16); gl.vertexAttribDivisor(i, 1); }); gl.bindVertexArray(null);
      queue = []; if (!o.only) order.forEach((s, i) => { queue.push(() => pg(i)); defs[s].forEach((_, j) => queue.push(() => ly(i, j))); });
    }
    const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
    function draw(now, { W, H, px, py, rm }) {
      const t = now / 1000, asp = W / H; if (o.tick) o.tick(S, now, { asp, px, py });
      const dir = S.dir, c = S.cam, CR = mul(ry(c.yaw + px * .13), rx(-(c.pitch - py * .05))), off = app(CR, [0, 0, c.dist]), CP = [c.x + off[0], c.y + off[1], c.z + off[2]], fy = 1 / c.hv, F = [fy / asp, fy], P = clamp(S.P, -1, last);
      if (queue.length) { const f = queue.shift(); f(); } // one drawing per frame, so the first frames stay smooth
      const unit = (u, k, tx) => { gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, tx); gl.uniform1i(u, k); };
      const use = k => { const { p, u } = PR[k]; gl.useProgram(p); gl.uniform3fv(u.uCP, CP); gl.uniformMatrix3fv(u.uCR, false, CR); gl.uniform2fv(u.uF, F); gl.uniform2f(u.uSh, c.sx, c.sy); gl.uniform1f(u.uT, rm ? 3 : t % 4000); gl.uniform1f(u.uNight, th.night); if (u.uTable) gl.uniform3fv(u.uTable, th.table); if (u.uWall) gl.uniform3fv(u.uWall, th.wall); if (u.uLight) gl.uniform3fv(u.uLight, th.light); if (u.uAmb) gl.uniform3fv(u.uAmb, th.amb); if (u.uGobo) unit(u.uGobo, 3, TX.gobo); if (u.uGold) gl.uniform3fv(u.uGold, th.gold); if (u.uDir) gl.uniform1f(u.uDir, dir); return u; };
      const el = g => { gl.bindVertexArray(g.va); gl.drawElements(gl.TRIANGLES, g.n, gl.UNSIGNED_SHORT, 0); };
      const cov = P < 0 ? P + 1 : 1, i = P < 0 ? 0 : Math.min(last, Math.floor(P)), f = P < 0 ? 0 : P - i, turning = f > .0001 && i < last; // opening i, f: how far its leaf has gone
      // thickness of the two halves: the book empties from one side to the other as it is read
      const read = clamp((P + .5) / (last + .9), .06, .94), all = .17, s0 = P < 0 ? lerp(all, all * .94, cov) : lerp(all * .94, all * .12, read), s1 = P < 0 ? all * .06 * cov : all * 1.06 - s0, base = .034, tk = dir > 0 ? [s0 + base, s1 + base] : [s1 + base, s0 + base];
      const ca = Math.PI * (1 - ease(cov, 0, 1)), open = 1 - ca / Math.PI, inR = dir * Math.max(0, Math.cos(ca)) * 1.04; // the cover, hinged at the spine
      let u = use('bg'); gl.uniform4f(u.uBk, Math.min(-1.04 * dir, inR, 0), Math.max(-1.04 * dir, inR, 0), 0, 0); gl.depthMask(false); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthMask(true);
      u = use('box'); const box = (k, col, O, sc, R) => { gl.uniform1f(u.uK, k); gl.uniform3fv(u.uCol, col); gl.uniform3fv(u.uO, O); gl.uniform3fv(u.uSc, sc); gl.uniformMatrix3fv(u.uR, false, R || I3); el(G.box); }; unit(u.uTx, 0, TX.foil); unit(u.uTp, 1, pg(0)); const block = (side, h) => { gl.uniform1f(u.uK, 0); gl.uniform3fv(u.uCol, th.page); gl.uniform3f(u.uO, 0, 0, 0); gl.uniform3f(u.uSc, side * .99, h, HD - .004); gl.uniformMatrix3fv(u.uR, false, I3); el(G.block); };
      box(1, th.cloth, [-dir * .525, .014, 0], [.525, .014, HD + .035]); block(-dir, s0 + base);
      if (cov >= 1) { box(1, th.cloth, [dir * .525, .014, 0], [.525, .014, HD + .035]); }
      else { const R = [Math.cos(ca) * dir, Math.sin(ca), 0, -Math.sin(ca) * dir, Math.cos(ca), 0, 0, 0, 1], hy = lerp(all + .045, .014, open); // outside of the cover looks up while the book is closed
        const q = app(R, [.525, 0, 0]); box(2, th.cloth, [q[0], q[1] + hy, 0], [.525, .014, HD + .035], R); box(1, th.cloth, [dir * .012 * (1 - open), (all + .045) / 2 * (1 - open) + .01, 0], [.014, Math.max(.012, (all + .045) / 2 * (1 - open)), HD + .035]); }
      if (s1 > .012 && cov > .97) block(dir, s1 + base);
      // pages
      u = use('page'); gl.uniform2f(u.uTk, tk[0], tk[1]); const flat = (side, n, shade) => { gl.uniform1f(u.uSd, side); gl.uniform1f(u.uShade, shade); unit(u.uTa, 0, pg(n)); unit(u.uTb, 1, pg(n)); el(G.page); };
      const e0 = ease(f, .24, .8), e1 = ease(f, .33, .9), a0 = Math.PI * (1 - e0), a1 = Math.PI * (1 - e1), ht = turning ? Math.sin(Math.PI * clamp((f - .2) / .65, 0, 1)) : 0;
      flat(-dir, turning && f > .24 ? i + 1 : i, ht * .3 * (f > .24 ? 1 : 0)); if (cov > .985) flat(dir, i, ht * .34 * ease(f, .4, .8));
      if (turning && f > .24) { if (f < .905) { gl.uniform1f(u.uSd, 0); gl.uniform1f(u.uShade, 0); gl.uniform2f(u.uA, a0, a1); unit(u.uTa, 0, pg(i)); unit(u.uTb, 1, pg(i + 1)); el(G.page); } else flat(dir, i + 1, 0); }
      // standing paper: the old scene lies down before its page lifts, the next one rises as the page lands
      const shows = []; const rise = (n, j, N, v) => v > .03 && shows.push([n, j, v]);
      const add = (n, g) => { const L = defs[order[n]], N = L.length; L.forEach((_, j) => rise(n, j, N, g(j, N))); };
      const alive = cov < 1 ? (j => back((cov - .7 - j * .035) / .14)) : null;
      if (f < .3) add(i, (j, N) => (alive ? alive(j) : 1) * (1 - ease(f, (N - 1 - j) * .025, .17 + (N - 1 - j) * .025)));
      if (turning && f > .7) add(i + 1, j => back((f - .7 - j * .035) / .19));
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
      const set = ([n, j, v]) => { const L = defs[order[n]][j]; unit(u.uTx, 0, ly(n, j)); gl.uniform2f(u.uSz, L.w, L.h); gl.uniform2f(u.uTk, tk[0], tk[1]); const sw = rm ? 0 : Math.sin(t * 1.1 + j * 1.7) * .006; gl.uniform3f(u.uB, L.z, v + sw, 0); };
      u = use('cast'); shows.forEach(x => { set(x); el(G.stand); });
      u = use('stand'); shows.forEach((x, k) => { set(x); const nx = shows[k + 1], L = nx && defs[order[nx[0]]][nx[1]]; if (L) { unit(u.uFr, 1, ly(nx[0], nx[1])); gl.uniform3f(u.uFz, L.z, Math.min(1, nx[2]), 0); gl.uniform2f(u.uFs, L.w, L.h); } else { unit(u.uFr, 1, TX.wing); gl.uniform3f(u.uFz, 0, 0, 0); gl.uniform2f(u.uFs, 1, 1); } el(G.stand); });
      // butterflies rise out of every new scene
      burst = Math.max(burst * .985, clamp(Math.abs(P - lastP) * 14, 0, 1)); lastP = P; const bk = clamp((cov - .55) / .35, 0, 1);
      if (bk > 0) { u = use('wing'); unit(u.uTx, 0, TX.wing); BF.forEach((b, n) => { const T = rm ? 4 : t, a = b.a + T * b.v, r = b.r * (1 + .25 * Math.sin(T * .6 + b.k)), y = (b.y + .14 * Math.sin(T * 1.1 + b.k) + burst * .2) * bk + .1, pos = [Math.cos(a) * r * 1.05, y, Math.sin(a) * r * .55 + .3], head = -a + (b.v > 0 ? Math.PI : 0), R = mul(ry(head), rx(.35)).map(x => x * b.s * bk * 2), fl = rm ? .5 : .25 + .95 * Math.abs(Math.sin(T * b.f * (.5 + burst * .5) + b.k)); gl.uniformMatrix3fv(u.uR, false, R); gl.uniform3fv(u.uO, pos); [1, -1].forEach(s => { gl.uniform2f(u.uFl, fl, s); el(G.wing); }); }); }
      // lamps
      const L = []; shows.forEach(([n, j, v]) => { const d = defs[order[n]][j]; (d.glow || []).forEach(([x, y, s], k) => L.push(x, tk[x > 0 ? 1 : 0] + y, d.z + .03, s * (th.night ? 1.9 : 1.25), 1, .68, .32, clamp(v * 2 - 1, 0, 1) * (th.night ? .6 : .2) * (rm ? 1 : .9 + .1 * Math.sin(t * 6 + k * 2.3 + j)))); });
      if (L.length) { use('glow'); gl.bindVertexArray(G.gl); gl.bindBuffer(gl.ARRAY_BUFFER, G.gb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(L), gl.DYNAMIC_DRAW); gl.blendFunc(gl.ONE, gl.ONE); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, L.length / 8); }
      gl.disable(gl.BLEND); gl.depthMask(true); gl.bindVertexArray(null);
    }
    const st = SC.stage(host, o, SRC, init, draw); if (st.ok) st.state = S;
    // while the cover is still closed the guest is reading the names: draw the paper scenes then, one at a time
    if (st.ok && o.warm) { const idle = () => { if (!queue.length || !host.isConnected || gl.isContextLost()) return; if (o.warm()) queue.shift()(); setTimeout(idle, 90); }; setTimeout(idle, 500); }
    return st;
  }
  window.WaadHikaya3D = { create, theme };
})();
