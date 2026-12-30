/* Waad — the carvings of «bahw» (bahw3d.js): one height picture, drawn here in code, with the relief of a door leaf, the corner
   scrolls, the crest, the frieze and the leaves of a capital. Bright is high; the shader turns it into gilded relief.
   Places on the picture (u right, v up): door 0..0.5 x 0..1, corner .5..1 x .667..1, crest .5..1 x .444..0.667,
   frieze .5..1 x .278...444, capital .5..1 x .056...278. */
(function () {
  'use strict';
  const PI = Math.PI, TAU = PI * 2, lerp = (a, b, t) => a + (b - a) * t, G8 = v => { const k = Math.round(Math.max(0, Math.min(1, v)) * 255); return `rgb(${k},${k},${k})`; };
  function atlas(W) {
    const H = W * 1.5, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.lineJoin = g.lineCap = 'round';
    // a place on the picture in its own measure: w wide, h high, y up
    const place = (u0, v0, u1, v1, w, h, f) => { g.save(); g.beginPath(); g.rect(u0 * W, (1 - v1) * H, (u1 - u0) * W, (v1 - v0) * H); g.clip(); g.setTransform((u1 - u0) * W / w, 0, 0, -(v1 - v0) * H / h, u0 * W, (1 - v0) * H); f(); g.restore(); };
    // a round moulding along a path: wide and low first, narrow and high last
    const tube = (path, w, lo = .3, hi = .85, n = 5) => { for (let i = 0; i < n; i++) { const k = i / (n - 1); g.lineWidth = w * Math.sqrt(1 - k * k * .94); g.strokeStyle = G8(lerp(lo, hi, Math.sqrt(k))); g.beginPath(); path(); g.stroke(); } };
    const line = P => () => P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]));
    const curve = (a, b, d, e, n = 18) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, s = 1 - t; return [0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * d[k] + t * t * t * e[k]); });
    // a stem that grows thin
    const stem = (P, w0, w1, hi = .7) => { for (let L = 0; L < 4; L++) { const k = L / 3; g.strokeStyle = G8(lerp(.28, hi, Math.sqrt(k))); for (let i = 1; i < P.length; i++) { g.lineWidth = lerp(w0, w1, i / P.length) * Math.sqrt(1 - k * k * .92); g.beginPath(); g.moveTo(...P[i - 1]); g.lineTo(...P[i]); g.stroke(); } } };
    // a curl: from a point, turning in on itself
    const curl = (x, y, a, r, turn, w = .016, n = 34) => { const P = []; let p = [x, y], q = a; for (let i = 0; i <= n; i++) { P.push(p); const t = i / n, st = r * .21 * (1 - t * .86); p = [p[0] + Math.cos(q) * st, p[1] + Math.sin(q) * st]; q += turn * (.06 + .34 * t); } stem(P, w, w * .45, .8); const e = P[P.length - 1]; dome(e[0], e[1], w * .85, .9); };
    const dome = (x, y, r, hi = .9) => { for (let i = 0; i < 5; i++) { const k = i / 4; g.fillStyle = G8(lerp(.3, hi, Math.sqrt(k))); g.beginPath(); g.arc(x, y, r * Math.sqrt(1 - k * k * .9), 0, TAU); g.fill(); } };
    const leaf = (x, y, a, l, w, hi = .72) => { g.save(); g.translate(x, y); g.rotate(a); for (let i = 0; i < 5; i++) { const k = i / 4, s = 1 - k * .62, q = w * s; g.fillStyle = G8(lerp(.22, hi, Math.sqrt(k))); g.beginPath(); g.moveTo(l * .02 * i, 0); g.bezierCurveTo(l * .3, q, l * .7, q * .8, l * (1 - .05 * i), 0); g.bezierCurveTo(l * .7, -q * .8, l * .3, -q, l * .02 * i, 0); g.fill(); } g.strokeStyle = G8(.36); g.lineWidth = w * .13; g.beginPath(); g.moveTo(0, 0); g.lineTo(l * .86, 0); g.stroke(); g.restore(); };
    const petal = (a, r0, r1, w, lo, hi) => { g.save(); g.rotate(a); for (let i = 0; i < 5; i++) { const k = i / 4, s = 1 - k * .5, l = r1 - r0, m = r0 + l * .5 + l * .12 * k; g.fillStyle = G8(lerp(lo, hi, Math.sqrt(k))); g.beginPath(); g.ellipse(m, 0, l * .5 * (1 - k * .42), w * s, 0, 0, TAU); g.fill(); } g.restore(); };
    const flower = (x, y, r, n = 5, a = .3) => { g.save(); g.translate(x, y); for (let i = 0; i < n; i++) petal(a + i / n * TAU, r * .1, r, r * .42, .2, .8); g.strokeStyle = G8(.4); g.lineWidth = r * .05; for (let i = 0; i < n; i++) { const q = a + i / n * TAU; g.beginPath(); g.moveTo(r * .22 * Math.cos(q), r * .22 * Math.sin(q)); g.lineTo(r * .74 * Math.cos(q), r * .74 * Math.sin(q)); g.stroke(); } g.restore(); dome(x, y, r * .23, 1); };
    const rose = (x, y, r, a = 0) => { g.save(); g.translate(x, y); [[6, .42, 1, .36, .2, .74], [5, .24, .76, .33, .3, .84], [4, .1, .52, .25, .4, .93]].forEach(([n, r0, r1, w, lo, hi], j) => { for (let i = 0; i < n; i++) petal(a + j * .5 + i / n * TAU, r * r0, r * r1, r * w, lo, hi); }); g.strokeStyle = G8(.45); g.lineWidth = r * .05; g.beginPath(); for (let i = 0; i < 26; i++) { const q = i * .42, d = r * .26 * (1 - i / 26); g.lineTo(d * Math.cos(q), d * Math.sin(q)); } g.stroke(); g.restore(); };
    const bud = (x, y, a, l) => { leaf(x, y, a - .34, l * .9, l * .22, .6); leaf(x, y, a + .34, l * .9, l * .22, .6); leaf(x, y, a, l * 1.15, l * .3, .9); };
    const twig = (x, y, a, l, b, n, w, tip) => { const e = [x + l * Math.cos(a + b), y + l * Math.sin(a + b)], P = curve([x, y], [x + l * .4 * Math.cos(a), y + l * .4 * Math.sin(a)], [e[0] - l * .3 * Math.cos(a + b * 2), e[1] - l * .3 * Math.sin(a + b * 2)], e); stem(P, w, w * .5); for (let i = 1; i <= n; i++) { const k = Math.round(i / (n + 1) * 17), p = P[k], q = P[k + 1], d = Math.atan2(q[1] - p[1], q[0] - p[0]), s = i % 2 ? 1 : -1; leaf(p[0], p[1], d + s * .75, l * .3, l * .075); } tip && tip(e[0], e[1], Math.atan2(e[1] - P[16][1], e[0] - P[16][0])); return e; };
    const vase = (x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); const body = k => { g.beginPath(); g.moveTo(-.075 * k, .03); g.bezierCurveTo(-.2 * k, .06, -.2 * k, .16, -.17 * k, .2); g.lineTo(.17 * k, .2); g.bezierCurveTo(.2 * k, .16, .2 * k, .06, .075 * k, .03); g.fill(); }; for (let i = 0; i < 5; i++) { g.fillStyle = G8(lerp(.3, .85, Math.sqrt(i / 4))); body(1 - i * .13); } g.strokeStyle = G8(.42); g.lineWidth = .012; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * .045, .19); g.quadraticCurveTo(i * .058, .1, i * .024, .04); g.stroke(); } tube(line([[-.185, .215], [.185, .215]]), .035); tube(line([[-.04, .02], [.04, .02]]), .03); tube(line([[-.09, -.015], [.09, -.015]]), .035); g.restore(); };
    // a bouquet in a vase, the same on both sides of its middle
    const bouquet = (x, y, w, h, full) => {
      const s = w / .62; [-1, 1].forEach(q => { for (let i = 0; i < 4; i++) { const a = PI / 2 - q * (.5 + i * .34), P = curve([x, y], [x + .1 * s * Math.cos(a), y + .16 * s], [x + w * .4 * q * (.5 + i * .16), y + .2 * s - i * .03 * s], [x + w * .5 * q * (.55 + i * .15), y + (.16 - i * .06) * s]); stem(P, .016 * s, .006 * s); leaf(P[10][0], P[10][1], a * .6 + (q < 0 ? 1.2 : 0), .11 * s, .026 * s); } });
      stem(curve([x, y], [x, y + h * .3], [x, y + h * .6], [x, y + h]), .02 * s, .008 * s);
      const R = full ? [[.2, .46, .34], [.36, .5, .5], [.52, .42, .62], [.68, .3, .75], [.83, .16, .88]] : [[.34, .46, .46], [.62, .34, .74]];
      R.forEach(([v, dx, dy], i) => [-1, 1].forEach(q => { const e = [x + q * w * dx, y + h * dy + .02], o = [x, y + h * v * .62]; stem(curve(o, [x + q * .02, o[1] + .1 * s], [e[0] - q * .1 * s, e[1] - .06 * s], e), .013 * s, .007 * s); [.35, .62, .85].forEach((t, j) => { const p = [lerp(o[0], e[0], t), lerp(o[1], e[1], t * t * .5 + t * .5)]; leaf(p[0], p[1], (q > 0 ? .5 : PI - .5) + (j % 2 ? .9 : -.6) * q, .1 * s, .026 * s); }); (i % 2 ? bud(e[0], e[1], q > 0 ? .9 : PI - .9, .075 * s) : flower(e[0], e[1], .068 * s, 5, i)); }));
      for (let i = 0; i < (full ? 9 : 4); i++) { const t = (i + 1) / (full ? 10 : 5), q = i % 2 ? 1 : -1; leaf(x, y + h * t, PI / 2 - q * .8, .13 * s * (1.1 - t * .5), .03 * s); }
      (full ? [.3, .52, .74] : [.42]).forEach((t, i) => rose(x, y + h * t, (full ? .085 - i * .014 : .06) * s, i)); bud(x, y + h * .95, PI / 2, .11 * s); vase(x, y - .2 * s, s);
    };
    // a panel: corners scooped out, a wave in the middle of the top and the bottom
    const panel = (x0, x1, y0, y1, c, up, dn) => () => { const m = (x0 + x1) / 2, w = x1 - x0; g.moveTo(x0 + c, y0); if (dn) { g.lineTo(m - w * .3, y0); g.bezierCurveTo(m - w * .14, y0, m - w * .16, y0 + dn, m, y0 + dn); g.bezierCurveTo(m + w * .16, y0 + dn, m + w * .14, y0, m + w * .3, y0); } g.lineTo(x1 - c, y0); g.quadraticCurveTo(x1 - c, y0 + c, x1, y0 + c); g.lineTo(x1, y1 - c); g.quadraticCurveTo(x1 - c, y1 - c, x1 - c, y1); if (up) { g.lineTo(m + w * .3, y1); g.bezierCurveTo(m + w * .14, y1, m + w * .16, y1 + up, m, y1 + up); g.bezierCurveTo(m - w * .16, y1 + up, m - w * .14, y1, m - w * .3, y1); } g.lineTo(x0 + c, y1); g.quadraticCurveTo(x0 + c, y1 - c, x0, y1 - c); g.lineTo(x0, y0 + c); g.quadraticCurveTo(x0 + c, y0 + c, x0 + c, y0); g.closePath(); };
    const frame = (x0, x1, y0, y1, up, dn) => { tube(panel(x0, x1, y0, y1, .07, up, dn), .05, .3, .8); tube(panel(x0, x1, y0, y1, .07, up, dn), .014, .5, 1, 3); tube(panel(x0 + .09, x1 - .09, y0 + .09, y1 - .09, .07, up, dn), .015, .25, .6, 3); [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]].forEach(([x, y, a, b]) => { curl(x + a * .1, y + b * .012, a > 0 ? PI : 0, .075, a * b > 0 ? -1 : 1, .02, 24); curl(x + a * .012, y + b * .1, b > 0 ? -PI / 2 : PI / 2, .075, a * b > 0 ? 1 : -1, .02, 24); }); };
    const rosette = (x, y, s) => { [-1, 1].forEach(q => { twig(x, y, q > 0 ? .25 : PI - .25, .27 * s, q * -.3, 4, .014 * s); twig(x, y, q > 0 ? -.35 : PI + .35, .2 * s, q * .4, 3, .012 * s); leaf(x, y, PI / 2 - q * .5, .12 * s, .035 * s); }); flower(x, y, .075 * s, 6); };

    // the door leaf, 1.3 x 4.7; its hinge is on the left, the middle of the door on the right
    place(0, 0, .5, 1, 1.3, 4.7, () => {
      frame(.2, 1.13, .28, 1.4, .07, 0); bouquet(.665, .66, .6, .56, 0);
      rosette(.665, 1.6, 1); frame(.2, 1.13, 1.78, 3.46, .07, -.055 * -1); bouquet(.665, 2.2, .62, 1.08, 1); rosette(.665, 3.66, .95);
      // the head: a quarter of the arch
      const q = (d, y0, x1) => () => { const R = 1.3 - .16 - d, cy = 3.4, a0 = Math.asin((y0 - cy) / R), a1 = Math.acos(Math.min(1, (1.3 - x1) / R)); g.moveTo(x1, y0); g.lineTo(1.3 - R * Math.cos(a0), y0); for (let i = 0; i <= 24; i++) { const a = lerp(a0, a1, i / 24); g.lineTo(1.3 - R * Math.cos(a), cy + R * Math.sin(a)); } g.closePath(); };
      tube(q(0, 3.84, 1.15), .05, .3, .8); tube(q(0, 3.84, 1.15), .014, .5, 1, 3); tube(q(.085, 3.92, 1.07), .015, .25, .6, 3);
      [[.02, .05, .26], [.5, .2, .42], [1.05, .1, .4], [1.7, -.15, .34], [2.2, -.3, .34], [2.75, -.2, .3], [3.4, .3, .3]].forEach(([a, b, l], i) => twig(.82, 4.1, a, l * .78, b, 4, .016, (x, y, d) => i % 2 ? bud(x, y, d, .065) : flower(x, y, .05, 5, i))); rose(.82, 4.11, .13); flower(.6, 4.02, .06); flower(.97, 4.3, .055);
    });
    // the corner over the arch: it grows from the top right, 1 x 1
    place(.5, 2 / 3, 1, 1, 1, 1, () => {
      const P = curve([.84, .84], [.6, 1], [.45, .7], [.12, .86]), Q = P.map(p => [p[1], p[0]]); [P, Q].forEach((L, j) => { stem(L, .03, .012, .8); const m = (x, y, a, r, t, w) => j ? curl(y, x, PI / 2 - a, r, -t, w) : curl(x, y, a, r, t, w); m(.14, .86, PI * .9, .1, 1, .018); m(.5, .8, PI * 1.2, .1, 1, .02); m(.62, .88, PI * .8, .07, -1, .018); m(.3, .83, PI * .8, .07, -1, .016); [.2, .34, .46, .6, .74].forEach((t, i) => { const p = L[Math.round(t * 18)]; leaf(p[0], p[1], (j ? -PI / 2 : PI) + (i % 2 ? .8 : -.8), .13, .034); }); });
      [0, 1, 2, 3, 4].forEach(i => leaf(.83, .83, PI * .72 + i * .4 + .05, .24, .05)); rose(.83, .83, .14); flower(.6, .66, .05); leaf(.72, .72, PI * 1.25, .2, .05); tube(line([[.02, .975], [.975, .975], [.975, .02]]), .012, .3, .6, 3);
    });
    // the crest: a shell between two scrolls, .84 x .56
    place(.5, 4 / 9, 1, 2 / 3, .84, .56, () => {
      [-1, 1].forEach(s => { const m = (x, y, a, r, t, w) => curl(.42 + s * x, y, s > 0 ? a : PI - a, r, s * t, w); m(.06, .1, .1, .13, 1, .03); m(.1, .16, .5, .09, -1, .022); m(.04, .07, -.05, .13, 1, .024); leaf(.42 + s * .1, .12, s > 0 ? .75 : PI - .75, .2, .045); leaf(.42 + s * .16, .07, s > 0 ? .15 : PI - .15, .2, .04); });
      for (let i = 0; i < 4; i++) [-1, 1].forEach(s => leaf(.42, .12, PI / 2 + s * (1.25 - i * .36), .3 + i * .035, .05, .75 + i * .06)); leaf(.42, .12, PI / 2, .42, .055, 1); dome(.42, .12, .055, 1);
    });
    // the frieze: one length of it, 1.6 x .4, joined end to end
    place(.5, 5 / 18, 1, 4 / 9, 1.6, .4, () => {
      [[.02], [.38]].forEach(([y]) => tube(line([[-.1, y], [1.7, y]]), .022, .35, .8, 4)); [-1, 1].forEach(s => { const X = x => .8 + s * x, A = a => s > 0 ? a : PI - a; stem(curve([.8, .12], [X(.2), .02], [X(.3), .36], [X(.5), .2]), .022, .014, .8); curl(X(.5), .2, A(-.9), .12, s, .022); curl(X(.28), .2, A(1.1), .09, -s, .018); stem(curve([X(.42), .22], [X(.55), .4], [X(.7), .3], [X(.8), .2]), .018, .012, .8); [[.12, .1, .7], [.2, .14, -.4], [.34, .24, 1.2], [.44, .25, -.5], [.6, .3, .6], [.66, .28, -.8]].forEach(([x, y, a]) => leaf(X(x), y, A(a), .12, .03)); });
      for (let i = 0; i < 3; i++) [-1, 1].forEach(s => leaf(.8, .08, PI / 2 + s * (1.1 - i * .4), .17 + i * .03, .04, .8)); leaf(.8, .08, PI / 2, .27, .045, 1); [0, 1.6].forEach(x => { flower(x, .2, .085, 6); });
    });
    // the leaves of a capital, one side of it: 1 x .6
    place(.5, 1 / 18, 1, 5 / 18, 1, .6, () => {
      for (let r = 0; r < 2; r++) for (let i = -1; i < 5; i++) { const x = (i + (r ? .5 : 1)) / 4 * 1 - (r ? 0 : .125), y = r ? .02 : .2; for (let k = 4; k >= 0; k--) [-1, 1].forEach(s => leaf(x, y + k * .045, PI / 2 + s * (.95 - k * .16), .15 + .01 * k, .035, .5 + .08 * k)); leaf(x, y, PI / 2, .34, .045, .95); dome(x, y + .33, .026, 1); }
    });
    return c;
  }
  window.WaadBahwArt = { atlas };
})();
