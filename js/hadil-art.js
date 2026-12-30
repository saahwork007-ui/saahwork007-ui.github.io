/* Waad — the drawings of «hadil» (hadil3d.js), made here in code: the relief of the invitation card (corner scrolls and a double
   line), the lace of the dress, the rose of the seal, and the words. In a relief bright is high. */
(function () {
  'use strict';
  const PI = Math.PI, TAU = PI * 2, lerp = (a, b, t) => a + (b - a) * t, G8 = v => { const k = Math.round(Math.max(0, Math.min(1, v)) * 255); return `rgb(${k},${k},${k})`; };
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  // round forms on a canvas: each is laid down wide and low first, narrow and high last
  function carve(g) {
    const N = 7, K = Array.from({ length: N }, (_, i) => i / (N - 1));
    const dome = (x, y, r, hi = .9, lo = .5) => K.forEach(k => { g.fillStyle = G8(lerp(lo, hi, Math.sqrt(k))); g.beginPath(); g.arc(x, y, r * Math.sqrt(1 - k * k * .92), 0, TAU); g.fill(); });
    const line = (P, w0, w1, hi = .85, lo = .5) => K.forEach(k => { g.strokeStyle = G8(lerp(lo, hi, Math.sqrt(k))); for (let i = 1; i < P.length; i++) { g.lineWidth = lerp(w0, w1, i / P.length) * Math.sqrt(1 - k * k * .94); g.beginPath(); g.moveTo(...P[i - 1]); g.lineTo(...P[i]); g.stroke(); } });
    // an acanthus lobe: it bends to one side, has a deep fold in the middle
    const lobe = (x, y, a, l, w, bend = 0, hi = .85) => { g.save(); g.translate(x, y); g.rotate(a); const b = bend * l; K.forEach(k => { const s = 1 - k * .72, q = w * s; g.fillStyle = G8(lerp(.5, hi, Math.sqrt(k))); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(l * .28, q * 1.25 + b * .2, l * .68, q + b * .7, l * (1 - .06 * k), b); g.bezierCurveTo(l * .7, -q * .75 + b * .6, l * .3, -q * 1.05 + b * .1, 0, 0); g.fill(); }); g.strokeStyle = G8(.52); g.lineWidth = w * .16; g.beginPath(); g.moveTo(l * .06, 0); g.quadraticCurveTo(l * .5, b * .25, l * .84, b * .85); g.stroke(); g.restore(); };
    const cubic = (a, b, c, d, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, s = 1 - t; return [0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]); });
    // a tendril that turns in on itself
    const curl = (x, y, a, r, turn, w) => { const P = []; let p = [x, y], q = a; for (let i = 0; i <= 40; i++) { P.push(p); const t = i / 40, st = r * .17 * (1 - t * .88); p = [p[0] + Math.cos(q) * st, p[1] + Math.sin(q) * st]; q += turn * (.04 + .31 * t); } line(P, w, w * .5); dome(...P[40], w * .95, 1); };
    return { dome, line, lobe, cubic, curl };
  }
  // one corner of the card, drawn from its point along the two edges; u along the top, v down the side
  function corner(g, U, V) {
    const A = carve(g), edge = (L, f) => { // a scrolling branch with lobes on both sides
      const P = A.cubic([.02 * L, .10 * L], [.34 * L, .02 * L], [.42 * L, .27 * L], [L, .06 * L]).map(f), at = t => { const i = Math.min(39, Math.round(t * 39)), p = P[i], q = P[i + 1]; return [p[0], p[1], Math.atan2(q[1] - p[1], q[0] - p[0])]; }, s = f === fu ? 1 : -1;
      for (let i = 0; i < 9; i++) { const t = .12 + i * .092, [x, y, a] = at(t), k = (1 - t * .62), q = i % 2 ? 1 : -1; A.lobe(x, y, a + q * s * .72, L * .23 * k, L * .052 * k, -q * s * .34, .78 + .1 * k); }
      A.line(P, L * .042, L * .014, .92); const e = at(.99); A.lobe(e[0], e[1], e[2], L * .12, L * .02, -.15 * s, .85);
      const c1 = at(.3), c2 = at(.56), c3 = at(.76); A.curl(c1[0], c1[1], c1[2] - s * .55, L * .15, -s, L * .030); A.curl(c2[0], c2[1], c2[2] + s * .5, L * .13, s, L * .026); A.curl(c3[0], c3[1], c3[2] - s * .5, L * .09, -s, L * .020); };
    const fu = p => p, fv = p => [p[1], p[0]];
    edge(U, fu); edge(V, fv);
    // the leaf that fills the corner itself
    const m = Math.min(U, V); for (let i = 0; i < 7; i++) { const a = PI / 4 + (i - 3) * .36; A.lobe(m * .05, m * .05, a, m * (.36 - .045 * Math.abs(i - 3)), m * .052, (i - 3) * .07, .88); } A.lobe(m * .04, m * .04, PI / 4, m * .30, m * .05, 0, 1); A.dome(m * .055, m * .055, m * .05, 1);
  }
  // the relief of the card; the ground is at .5, so that things can also sink in
  function card(W, H) {
    const c = canvas(W, H), g = c.getContext('2d'); g.fillStyle = G8(.5); g.fillRect(0, 0, W, H); g.lineJoin = g.lineCap = 'round'; const A = carve(g), M = W * .052, box = (m, w, hi) => { const r = [[m, m], [W - m, m], [W - m, H - m], [m, H - m], [m, m]]; A.line(r, w, w, hi); };
    box(M, W * .0085, .74); box(M + W * .0145, W * .0045, .66);
    const at = (sx, sy, U, V) => { g.save(); g.translate(sx > 0 ? M + W * .004 : W - M - W * .004, sy > 0 ? M + W * .004 : H - M - W * .004); g.scale(sx, sy); corner(g, U, V); g.restore(); };
    at(1, 1, W * .30, W * .27); at(-1, 1, W * .30, W * .27); at(1, -1, W * .34, W * .33); at(-1, -1, W * .34, W * .33); return c;
  }
  // a rose on its stem, for the wax
  function rose(N) {
    const c = canvas(N, N), g = c.getContext('2d'); g.fillStyle = G8(.5); g.fillRect(0, 0, N, N); g.lineJoin = g.lineCap = 'round'; g.setTransform(N, 0, 0, N, 0, 0); const A = carve(g);
    A.line(A.cubic([.5, .5], [.5, .65], [.52, .75], [.49, .88]), .026, .018, .9); [[.5, .70, 2.6, .21, -.25], [.5, .74, .5, .21, .25], [.5, .62, 2.95, .25, -.3], [.5, .64, .2, .25, .3]].forEach(([x, y, a, l, b]) => A.lobe(x, y, a, l, .045, b, .9));
    for (let i = 0; i < 5; i++) { const a = .35 + i / 5 * PI * 1.2 - .1; A.lobe(.5, .46, a, .23, .085, (i - 2) * .1, .85); } [[-.09, .02, .13], [.09, .02, .13], [0, .07, .13], [-.05, -.05, .12], [.055, -.05, .12], [0, -.01, .1]].forEach(([x, y, r]) => { g.fillStyle = G8(.52); g.beginPath(); g.arc(.5 + x, .40 + y, r + .008, 0, TAU); g.fill(); A.dome(.5 + x, .40 + y, r, .92, .62); });
    g.strokeStyle = G8(.6); g.lineWidth = .012; g.beginPath(); for (let i = 0; i < 60; i++) { const a = i * .3, r = .085 * (1 - i / 60); g.lineTo(.5 + r * Math.cos(a), .385 + r * .9 * Math.sin(a)); } g.stroke(); return c;
  }
  // lace that repeats: net, sprigs and flowers; white is thread
  function lace(N) {
    const c = canvas(N, N), g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, N, N); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = G8(.22); g.lineWidth = N / 512; const n = 36; for (let i = -n; i < n * 2; i++) { g.beginPath(); g.moveTo(i * N / n, 0); g.lineTo(i * N / n + N, N); g.moveTo(i * N / n + N, 0); g.lineTo(i * N / n, N); g.stroke(); }
    const wrap = f => [-1, 0, 1].forEach(i => [-1, 0, 1].forEach(j => { g.save(); g.setTransform(N, 0, 0, N, i * N, j * N); f(); g.restore(); }));
    const petal = (x, y, a, l, w) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = G8(.6); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(l * .3, w * 1.3, l * .9, w, l, 0); g.bezierCurveTo(l * .9, -w, l * .3, -w * 1.3, 0, 0); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = .0052; g.stroke(); g.lineWidth = .003; g.beginPath(); g.moveTo(l * .1, 0); g.lineTo(l * .8, 0); g.stroke(); g.restore(); };
    const flower = (x, y, r, q) => wrap(() => { for (let i = 0; i < 6; i++) petal(x, y, q + i / 6 * TAU, r, r * .27); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, r * .2, 0, TAU); g.fill(); });
    const sprig = (x, y, a, l, b) => wrap(() => { let p = [x, y], q = a; for (let i = 0; i < 9; i++) { const e = [p[0] + Math.cos(q) * l / 9, p[1] + Math.sin(q) * l / 9]; g.strokeStyle = '#fff'; g.lineWidth = .006; g.beginPath(); g.moveTo(...p); g.lineTo(...e); g.stroke(); petal(e[0], e[1], q + (i % 2 ? .9 : -.9), .062 * (1 - i * .05), .016); p = e; q += b; } petal(p[0], p[1], q, .06, .016); });
    sprig(.25, .26, .5, .36, .12); sprig(.25, .26, 2.6, .34, .14); sprig(.25, .26, 4.5, .3, -.12); sprig(.74, .72, 3.5, .34, .13); sprig(.74, .72, 5.4, .34, .12); sprig(.74, .72, 1.5, .3, -.14); flower(.25, .26, .115, .2); flower(.74, .72, .125, .5); flower(.78, .22, .07, 0); flower(.27, .74, .075, .3); flower(.5, .48, .05, 0); return c;
  }

  // ---------- the words ----------
  // rows: [top, bottom, when] in parts of the height, for the writing hand in the shader
  function words(W, H, c) {
    const cv = canvas(W, H), g = cv.getContext('2d'), ar = /[؀-ۿ]/, R = []; g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const put = (t, x, y, s, font, max, w = '') => { if (!t) return 0; g.direction = /[A-Za-z؀-ۿ]/.test(t) && ar.test(t.match(/[A-Za-z؀-ۿ]/)[0]) ? 'rtl' : 'ltr'; g.font = `${w} ${s * W}px ${font}`; const m = g.measureText(t).width, k = Math.min(1, max * W / m); if (k < 1) g.font = `${w} ${s * W * k}px ${font}`; g.fillText(t, x * W, y * H); return m * k / W; }, row = (y, h, t) => R.push([y - h / 2, y + h / 2, t]);
    const N = c.names || [], D = c.day || [], a = '"Amiri", serif', b = '"Tajawal", sans-serif', two = N.length > 1; let t = 0;
    const hl = c.hl || []; if (c.to) { put(c.to, .5, .205, .05, a, .74); row(.205, .07, t); t += .55; }
    const y0 = c.to ? .278 : .232; if (hl.length > 1) { put(hl[0], .5, y0 - .006, .043, b, .74); put(hl[1], .5, y0 + .036, .043, b, .74); row(y0 + .015, .1, t); } else { put(hl[0], .5, y0, .044, b, .76); row(y0, .065, t); } t += .6;
    const f = `"${c.f}", serif`, lat = !ar.test(N.join('')); if (two) { const s = lat ? .14 : .19; put(N[0], .575, .406, s, f, .62); put(N[1], .425, .514, s, f, .62); put(lat ? '&' : 'و', lat ? .5 : .5, .447, s * (lat ? .4 : .36), lat ? '"Cormorant Garamond", serif' : f, .2); row(.385, .13, t); row(.515, .13, t + .35); } else { put(N[0], .5, .44, .2, f, .72); row(.44, .26, t); } t += 1.15;
    if (c.where) { put(c.where, .5, .617, .042, b, .74); row(.617, .06, t); t += .5; }
    // the day, the date, the hour between two pairs of lines
    if (D.length) { const y = .722, l = (x0, x1, q) => { g.lineWidth = W * .0028; g.beginPath(); g.moveTo(x0 * W, q * H); g.lineTo(x1 * W, q * H); g.stroke(); }, w = put(D[1], .5, y + .003, .076, b, .25, 700), e = w / 2 + .035, rt = ar.test(D[0]); [y - .041, y + .041].forEach(q => { l(.1, .5 - e + .02, q); l(.5 + e - .02, .9, q); }); const xa = (.1 + .5 - e) / 2, xb = (.9 + .5 + e) / 2; put(D[0], rt ? xb : xa, y, .044, b, .3, 700); put(D[2], rt ? xa : xb, y, .044, b, .3, 700); row(y, .1, t); t += .5; }
    if (c.closing) { const s = c.closing; put(s, .5, .835, .046, a, .56); row(.835, .07, t); t += .5; } return { c: cv, rows: R, len: t };
  }
  // the names for the sky at the end
  function names(W, H, c) { const cv = canvas(W, H), g = cv.getContext('2d'), N = c.names || [], ar = /[؀-ۿ]/.test(N.join('')), t = N.join(ar ? ' و' : ' & '); g.fillStyle = g.strokeStyle = '#fff'; g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = ar ? 'rtl' : 'ltr'; g.font = `${H * .5}px "${c.f}", serif`; const k = Math.min(1, W * .92 / g.measureText(t).width); g.font = `${H * .5 * k}px "${c.f}", serif`; g.lineWidth = H * .012; g.fillText(t, W / 2, H * .5); g.strokeText(t, W / 2, H * .5); return cv; }
  window.WaadHadilArt = { card, rose, lace, words, names };
})();
