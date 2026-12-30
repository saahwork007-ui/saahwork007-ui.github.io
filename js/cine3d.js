/* Waad — a film camera for the live 3D scenes: a soft shadow from the key light, highlights by material, the background out of
   focus, a glow round what shines, film tones. A scene first draws itself the plain way; this layer compiles in the background
   and fades in when it is ready, and goes away again on a device that cannot keep up.
   The GLSL for GGX, the environment term, bokeh and bloom follows «shader-art-coding» (gokayfem) and «shader-dev» (MiniMax), both MIT. */
(function () {
  'use strict';
  const KEY = 'waad-cine', off = () => { try { return sessionStorage.getItem(KEY) === '0'; } catch (e) { return false; } };
  // for a scene's shaders: Q(plain, film) picks by version; LIGHT holds the highlight, SHADE the shadow
  const PICK = `
  #ifdef CINE
  #define Q(a, b) b
  #else
  #define Q(a, b) a
  #endif
  `;
  const LIGHT = `
  uniform vec3 uLP; float SH = 1.;
  vec3 ggx(vec3 n, vec3 v, vec3 l, float r, vec3 f0){ vec3 h = normalize(v + l); float NL = clamp(dot(n, l), 0., 1.), NV = max(dot(n, v), 1e-4), NH = clamp(dot(n, h), 0., 1.), VH = clamp(dot(v, h), 0., 1.), a = max(r, .045); a *= a; float a2 = a * a, d = NH * NH * (a2 - 1.) + 1., g = .5 / max(NL * sqrt(NV * NV * (1. - a2) + a2) + NV * sqrt(NL * NL * (1. - a2) + a2), 1e-6); return a2 / (d * d) * g * (f0 + (1. - f0) * pow(1. - VH, 5.)) * NL; }
  vec3 envB(vec3 f0, float nv, float ro){ vec4 r = ro * vec4(-1., -.0275, -.572, .022) + vec4(1., .0425, 1.04, -.04); float a = min(r.x * r.x, exp2(-9.28 * nv)) * r.x + r.y; vec2 ab = vec2(-1.04, 1.04) * a + r.zw; return f0 * ab.x + ab.y; }
  `;
  // uLQ: near, far, tan of half the angle, size of the light. The shadow is sharp where things touch and softens with distance
  const SHADE = `
  #ifdef CINE
  precision highp sampler2DShadow; uniform sampler2DShadow uSM; uniform highp sampler2D uSD; uniform mat4 uLM; uniform vec4 uLQ;
  float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
  vec2 disk(int i, float n, float a){ float r = sqrt((float(i) + .5) / n), t = float(i) * 2.39996323 + a; return r * vec2(cos(t), sin(t)); }
  float shade(vec3 W, vec3 n){ vec3 l = uLP - W; float d = length(l), nl = dot(n, l) / d; if (nl < -.35) return 1.; vec4 q = uLM * vec4(W + n * d * (.003 + .007 * (1. - max(nl, 0.))), 1.); if (q.w < uLQ.x) return 1.; vec2 c = q.xy / q.w * .5 + .5, e = abs(c - .5); float ed = max(e.x, e.y); if (ed > .497) return 1.;
    float z = q.w, k = uLQ.w / (z * 2. * uLQ.z), a = ign(gl_FragCoord.xy) * 6.2832, b = 0., m = 0.;
    for (int i = 0; i < 5; i++) { float t = textureLod(uSD, c + disk(i, 5., a) * k * 1.3, 0.).r; t = uLQ.x * uLQ.y / (uLQ.y - t * (uLQ.y - uLQ.x)); if (t < z - .02) { b += t; m++; } }
    if (m < .5) return 1.; b /= m; float w = clamp(k * (z - b) / b * 2.2, .0011, .03), s = 0., zz = q.z / q.w * .5 + .5;
    for (int i = 0; i < 9; i++) s += textureLod(uSM, vec3(c + disk(i, 9., a) * w, zz), 0.); return mix(s / 9., 1., smoothstep(.42, .497, ed)); }
  #endif
  `;
  // what the key light sees of the parts and their instances: places only
  const CAST = [`#version 300 es
  precision highp float; layout(location=0) in vec3 p; layout(location=5) in vec4 iA; layout(location=6) in vec4 iB; uniform mat3 uR; uniform vec3 uO; uniform mat4 uLM;
  void main(){ float s1 = sin(iB.x), c1 = cos(iB.x), s2 = sin(iB.y), c2 = cos(iB.y), s3 = sin(iB.z), c3 = cos(iB.z); mat3 T = mat3(c1, 0., -s1, 0., 1., 0., s1, 0., c1) * mat3(1., 0., 0., 0., c2, s2, 0., -s2, c2) * mat3(c3, s3, 0., -s3, c3, 0., 0., 0., 1.); gl_Position = uLM * vec4(uR * (T * p * iA.w + iA.xyz) + uO, 1.); }`, `#version 300 es
  precision highp float; void main(){}`];
  const FSQ = `#version 300 es
  out vec2 v; void main(){ v = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.; gl_Position = vec4(v * 2. - 1., 0., 1.); }`, FSH = `#version 300 es
  precision highp float; in vec2 v; out vec4 o; uniform sampler2D uA; uniform vec2 uP; uniform float uAs;
  `, COC = `uniform vec3 uFo; float coc(float d){ float k = 1. - uFo.x / max(d, .1); return min(uFo.y * (k > 0. ? max(k - .06, 0.) : max(-k - .12, 0.) * .5), uFo.z); }
  `;
  const POST = {
    down: [FSQ, FSH + `uniform float uK; void main(){ vec2 h = .5 * uP; vec4 a = textureLod(uA, v, 0.), b = textureLod(uA, v + h * vec2(-2.1, -.9), 0.), c = textureLod(uA, v + h * vec2(.9, -2.1), 0.), d = textureLod(uA, v + h * vec2(2.1, .9), 0.), e = textureLod(uA, v + h * vec2(-.9, 2.1), 0.);
      if (uK > 0.) { vec3 s = vec3(0.); float w = 0.; vec4 q[5] = vec4[5](a, b, c, d, e); for (int i = 0; i < 5; i++) { float l = max(q[i].r, max(q[i].g, q[i].b)), k = 1. / (1. + l); s += q[i].rgb * k * smoothstep(uK * .6, uK * 1.6, l); w += k; } o = vec4(min(s / w, vec3(6.)), 1.); } else o = vec4((a * 2. + b + c + d + e).rgb / 6., 1.); }`],
    up: [FSQ, FSH + `void main(){ vec3 s = textureLod(uA, v, 0.).rgb * 4.; vec2 x = vec2(uP.x, 0.), y = vec2(0., uP.y); s += (textureLod(uA, v + x, 0.) + textureLod(uA, v - x, 0.) + textureLod(uA, v + y, 0.) + textureLod(uA, v - y, 0.)).rgb * 2.; s += (textureLod(uA, v + x + y, 0.) + textureLod(uA, v - x + y, 0.) + textureLod(uA, v + x - y, 0.) + textureLod(uA, v - x - y, 0.)).rgb; o = vec4(s / 16., 1.); }`],
    // a disk of samples at half size; what is in focus never bleeds outwards
    dof: [FSQ, FSH + COC + `float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); } void main(){ vec4 c = textureLod(uA, v, 0.); float r = coc(c.a); if (r < .0006) { o = vec4(c.rgb, 1.); return; } vec3 s = vec3(0.); float w = 0., a = ign(gl_FragCoord.xy) * 1.6; for (int i = 0; i < 18; i++) { float q = sqrt((float(i) + .5) / 18.), t = float(i) * 2.39996323 + a; vec4 x = textureLod(uA, v + q * r * vec2(cos(t) / uAs, sin(t)), 0.); float k = smoothstep(q * r * .55, q * r, coc(x.a)) + .001; s += min(x.rgb, vec3(5.)) * k; w += k; } o = vec4(s / w, 1.); }`],
    // uOl: the plain picture, while the two cross over
    fin: [FSQ, FSH + COC + `uniform sampler2D uB, uC, uOl; uniform float uBm, uVg, uPxH, uX, uKn, uWh, uCt, uPc;
      vec3 tone(vec3 c){ c = max(c, 0.); float x = min(c.r, min(c.g, c.b)); c -= x < .08 ? (x - 6.25 * x * x) * .3 : .012; float p = max(c.r, max(c.g, c.b)), d = 1. - uKn; if (p < uKn) return c; if (uPc > .5) return mix(c, 1. - d * d / (max(c, uKn) + d - uKn), step(uKn, c)); float q = 1. - d * d / (p + d - uKn); c *= q / p; return mix(c, vec3(q), 1. - 1. / (uWh * (p - q) + 1.)); }
      float hash(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
      vec3 soft(){ vec2 h = uP * 1.5; return .25 * (textureLod(uC, v + h, 0.) + textureLod(uC, v - h, 0.) + textureLod(uC, v + vec2(h.x, -h.y), 0.) + textureLod(uC, v + vec2(-h.x, h.y), 0.)).rgb; }
      void main(){ vec4 a = textureLod(uA, v, 0.); float r = coc(a.a) * uPxH; vec3 c = a.rgb; if (r > .7) c = mix(c, soft(), smoothstep(.7, 2.2, r)); c += textureLod(uB, v, 0.).rgb * uBm; vec2 q = (v - .5) * vec2(min(uAs, 1.), 1.); c *= 1. - uVg * smoothstep(.12, .62, dot(q, q) * 1.6); c = max(c, 0.); float y = dot(c, vec3(.2126, .7152, .0722)); c = tone(c * pow(max(y, 1e-4) / .5, uCt)); c = mix(c * 12.92, 1.055 * pow(max(c, 1e-5), vec3(1. / 2.4)) - .055, step(.0031308, c)); vec2 p = floor(gl_FragCoord.xy); c += (hash(p) + hash(p + 17.3) - 1.) / 255.; if (uX < 1.) c = mix(textureLod(uOl, v, 0.).rgb, c, uX); o = vec4(c, 1.); }`]
  };
  const nor = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); }, crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

  // rig(gl, SRC): SRC are the scene's shaders, compiled here with CINE defined; null when the device lacks what is needed
  function rig(gl, SRC, opt) {
    if (off()) return null; const fl = gl.getExtension('EXT_color_buffer_float'), hf = fl || gl.getExtension('EXT_color_buffer_half_float'); if (!hf) return null;
    const par = gl.getExtension('KHR_parallel_shader_compile'), SM = opt && opt.map || 1536, ALL = Object.assign({}, SRC, POST), MSN = (gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA16F, gl.SAMPLES) || [0])[0] || 0;
    let jobs = null, born = performance.now(), state = 0, T = null, sh = [], t0 = 0, old = null; const PR = {}, nv = gl.createVertexArray();
    const compile = () => { const mk = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s.replace('#version 300 es\n', '#version 300 es\n#define CINE\n')); gl.compileShader(x); return x; }; jobs = Object.keys(ALL).map(k => { const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, ALL[k][0])); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, ALL[k][1])); gl.linkProgram(p); return [k, p]; }); born = performance.now(); };
    const fail = why => { state = -1; if (why && !gl.isContextLost()) console.warn('cine3d', why); drop(); };
    // ready(): starts the work after the first frames, then asks without waiting; true once everything is there
    function ready() {
      if (state) return state > 0; const now = performance.now(); if (!jobs) { if (now - born > 250) compile(); return false; }
      if (par ? jobs.some(([, p]) => !gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR)) : now - born < 2500) return false;
      for (const [k, p] of jobs) { if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { fail(k + ' ' + gl.getAttachedShaders(p).map(s => gl.getShaderInfoLog(s)).join(' ') + gl.getProgramInfoLog(p)); return false; } const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const q = gl.getActiveUniform(p, i); u[q.name.replace('[0]', '')] = gl.getUniformLocation(p, q.name); } PR[k] = { p, u }; }
      state = 1; return true;
    }
    const par2 = L => L.forEach(q => gl.texParameteri(gl.TEXTURE_2D, ...q)), CL = [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]], LI = [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], ...CL];
    // a map for each key light; most scenes have one
    function shadowMap() { const t = gl.createTexture(), f = gl.createFramebuffer(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SM, SM); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
      const smp = cmp => { const s = gl.createSampler(), F = cmp ? gl.LINEAR : gl.NEAREST; [[gl.TEXTURE_MIN_FILTER, F], [gl.TEXTURE_MAG_FILTER, F], ...CL].forEach(q => gl.samplerParameteri(s, ...q)); if (cmp) { gl.samplerParameteri(s, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.samplerParameteri(s, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL); } return s; };
      return { t, f, a: smp(true), b: smp(false) }; }
    function drop() { if (T) { T.all.forEach(q => { gl.deleteTexture(q.t); gl.deleteFramebuffer(q.f); }); gl.deleteFramebuffer(T.ms); T.rb.forEach(q => gl.deleteRenderbuffer(q)); T = null; } if (sh.length) { gl.bindSampler(1, null); gl.bindSampler(2, null); sh.forEach(m => { gl.deleteTexture(m.t); gl.deleteFramebuffer(m.f); gl.deleteSampler(m.a); gl.deleteSampler(m.b); }); sh = []; } if (old) { gl.deleteTexture(old); old = null; } gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
    function targets(W, H) {
      if (T && T.W === W && T.H === H) return true; if (T) { const s = sh, o = old; sh = []; old = null; drop(); sh = s; old = o; }
      const all = [], tex = (w, h, fm = gl.RGBA16F) => { const t = gl.createTexture(), f = gl.createFramebuffer(); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, fm, w, h); par2(LI); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); const q = { t, f, w, h }; all.push(q); return q; };
      const sc = tex(W, H), half = tex(Math.max(1, W >> 1), Math.max(1, H >> 1)), bl = []; for (let i = 0, w = W >> 2, h = H >> 2; i < 5 && (!i || Math.min(w, h) > 5); i++, w >>= 1, h >>= 1) bl.push(tex(Math.max(1, w), Math.max(1, h), fl ? gl.R11F_G11F_B10F : gl.RGBA16F));
      const n = Math.min(W * H > 7e5 ? 2 : 4, MSN), ms = gl.createFramebuffer(), rb = [gl.RGBA16F, gl.DEPTH_COMPONENT24].map((F, i) => { const b = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, b); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, F, W, H); gl.bindFramebuffer(gl.FRAMEBUFFER, ms); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, i ? gl.DEPTH_ATTACHMENT : gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, b); return b; });
      const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; T = { W, H, all, sc, half, bl, ms, rb }; if (!ok) fail('no target'); return ok;
    }
    // begin(W, H): call it after a plain frame was drawn when it returns 'cross' — that frame is kept to fade from
    let FW = 0, FH = 0, L = null;
    return {
      PR, ready, get state() { return state; }, get fresh() { return !t0; },
      keep(W, H) { old = gl.createTexture(); gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, old); par2(LI); gl.copyTexImage2D(gl.TEXTURE_2D, 0, gl.RGB, 0, 0, W, H, 0); gl.activeTexture(gl.TEXTURE0); t0 = performance.now(); },
      size(W, H, max) { const k = Math.min(1, Math.sqrt((max || 1.1e6) / (W * H))); FW = W; FH = H; const w = Math.round(W * k), h = Math.round(H * k); return targets(w, h) ? [w, h] : null; },
      // light({ at, to, tan, near, far, size }): where the key light stands and what it takes in
      light(q) { const F = nor(q.to.map((x, i) => x - q.at[i])), s = nor(crs(F, [0, 0, -1])), u = crs(s, F), d = v => -(v[0] * q.at[0] + v[1] * q.at[1] + v[2] * q.at[2]), n = q.near, f = q.far, M = []; for (let i = 0; i < 4; i++) { const g = v => i < 3 ? v[i] : d(v); M.push(g(s) / q.tan, g(u) / q.tan, g(F) * (f + n) / (f - n) + (i === 3 ? -2 * f * n / (f - n) : 0), g(F)); } L = { at: q.at, M: new Float32Array(M), q: [n, f, q.tan, q.size] }; },
      uniforms(u) { if (u.uLP) gl.uniform3fv(u.uLP, L.at); if (u.uLM) gl.uniformMatrix4fv(u.uLM, false, L.M); if (u.uLQ) gl.uniform4f(u.uLQ, ...L.q); if (u.uSM) gl.uniform1i(u.uSM, 1); if (u.uSD) gl.uniform1i(u.uSD, 2); },
      // shadow(draw, id, i): with an id the map of a still scene is drawn once and kept; i picks one of several maps, look(i) turns back to it
      shadow(draw, id, i = 0) { const m = sh[i] || (sh[i] = shadowMap()); m.L = L; if (!id || m.id !== id) { m.id = id; gl.bindFramebuffer(gl.FRAMEBUFFER, m.f); gl.viewport(0, 0, SM, SM); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2); draw(); gl.disable(gl.POLYGON_OFFSET_FILL); } this.look(i); },
      look(i) { const m = sh[i]; L = m.L; [m.a, m.b].forEach((q, k) => { gl.activeTexture(gl.TEXTURE1 + k); gl.bindTexture(gl.TEXTURE_2D, m.t); gl.bindSampler(1 + k, q); }); gl.activeTexture(gl.TEXTURE0); },
      open() { gl.bindFramebuffer(gl.FRAMEBUFFER, T.ms); gl.viewport(0, 0, T.W, T.H); gl.clearColor(0, 0, 0, 90); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.clearColor(0, 0, 0, 1); },
      // close({ focus, blur, most, bloom, from, vig, knee, white, contrast, split }): knee is where the whites start to bend, white how soon a bright colour turns white, split bends each colour by itself (a sunset stays yellow); the alpha of the scene holds the distance to the camera
      close(q) {
        const W = T.W, H = T.H, B = T.bl, far = q.blur ? T.half : T.sc; gl.bindFramebuffer(gl.READ_FRAMEBUFFER, T.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, T.sc.f); gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);
        gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindVertexArray(nv); const unit = (i, t) => { gl.activeTexture(gl.TEXTURE3 + i); gl.bindTexture(gl.TEXTURE_2D, t); }, pass = (k, dst, src, f) => { const { p, u } = PR[k]; gl.useProgram(p); gl.bindFramebuffer(gl.FRAMEBUFFER, dst ? dst.f : null); gl.viewport(0, 0, dst ? dst.w : FW, dst ? dst.h : FH); unit(0, src.t); gl.uniform1i(u.uA, 3); if (u.uP) gl.uniform2f(u.uP, 1 / src.w, 1 / src.h); if (u.uAs) gl.uniform1f(u.uAs, W / H); if (u.uFo) gl.uniform3f(u.uFo, q.focus, q.blur, q.most); if (f) f(u); gl.drawArrays(gl.TRIANGLES, 0, 3); };
        if (q.blur) pass('dof', T.half, T.sc); B.forEach((b, i) => pass('down', b, i ? B[i - 1] : far, u => gl.uniform1f(u.uK, i ? 0 : q.from || 1.05))); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); for (let i = B.length - 1; i > 0; i--) pass('up', B[i - 1], B[i]); gl.disable(gl.BLEND);
        const x = old ? Math.min(1, (performance.now() - t0) / 700) : 1; pass('fin', null, T.sc, u => { unit(1, B[0].t); unit(2, far.t); unit(3, old || B[0].t); gl.uniform1i(u.uB, 4); gl.uniform1i(u.uC, 5); gl.uniform1i(u.uOl, 6); gl.uniform1f(u.uBm, q.bloom); gl.uniform1f(u.uVg, q.vig); gl.uniform1f(u.uKn, q.knee || .62); gl.uniform1f(u.uWh, q.white || .15); gl.uniform1f(u.uCt, q.contrast || 0); gl.uniform1f(u.uPc, q.split ? 1 : 0); gl.uniform1f(u.uPxH, H); gl.uniform1f(u.uX, x * x * (3 - 2 * x)); });
        if (old && x >= 1) { gl.deleteTexture(old); old = null; } gl.activeTexture(gl.TEXTURE0); gl.enable(gl.DEPTH_TEST); gl.bindVertexArray(null);
      },
      // pause(true) gives the memory back; for good: remembered until the tab is closed
      pause(on) { if (state < 0) return; if (on) { state = 2; drop(); t0 = 0; } else state = 1; }, forget() { try { sessionStorage.setItem(KEY, '0'); } catch (e) {} }, get live() { return state === 1; }
    };
  }
  window.WaadCine = { rig, PICK, LIGHT, SHADE, CAST };
})();
