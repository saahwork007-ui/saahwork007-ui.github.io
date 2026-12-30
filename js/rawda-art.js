/* Waad — the drawings of «rawda» (rawda3d.js), made here in code: the embroidery on the four flaps of the envelope (a height
   picture and a picture of where the pearls are) and the trees of the garden in soft pencil tones. */
(function () {
  'use strict';
  const PI = Math.PI, TAU = PI * 2, lerp = (a, b, t) => a + (b - a) * t, G8 = v => { const k = Math.round(Math.max(0, Math.min(1, v)) * 255); return `rgb(${k},${k},${k})`; };
  const rnd = s => () => (s = s * 16807 % 2147483647) / 2147483647;
  // half the width of a flap at t = 0 (its hinge) .. 1 (its tip); the tip is rounded
  const side = t => { const q = Math.max(0, 1 - t), r = .045; return Math.sqrt(q * q + 2 * r * q) / Math.sqrt(1 + 2 * r); };
  // the flaps for a picture 2 high and w wide: how deep each one reaches, and half of its hinge. left, right, top, bottom
  const flaps = w => [[w * .74, 1], [w * .64, 1], [.74, w / 2], [.74, w / 2]];

  // the four flaps in four quarters of one picture: left 0,0  right 1,0  top 0,1  bottom 1,1
  function envelope(w, S, initials, font) {
    const W = S, H = S, cs = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.lineCap = g.lineJoin = 'round'; return c; }), [g, m] = cs.map(c => c.getContext('2d'));
    flaps(w).forEach(([D, h], k) => {
      const r = rnd(41 + k * 17), x0 = (k & 1) * W / 2, y0 = (k >> 1) * H / 2;
      [g, m].forEach(c => { c.save(); c.beginPath(); c.rect(x0, y0, W / 2, H / 2); c.clip(); c.setTransform(W / 2 / D, 0, 0, -H / 2 / (2 * h), x0, y0 + H / 4); });
      const dome = (x, y, q, hi = .95, lo = .35, c = g) => { for (let i = 0; i < 6; i++) { const t = i / 5; c.fillStyle = G8(lerp(lo, hi, Math.sqrt(t))); c.beginPath(); c.arc(x, y, q * Math.sqrt(1 - t * t * .92), 0, TAU); c.fill(); } };
      const pearl = (x, y, q) => { g.fillStyle = G8(.1); g.beginPath(); g.arc(x, y, q * 1.16, 0, TAU); g.fill(); dome(x, y, q, 1, .3); m.fillStyle = '#fff'; m.beginPath(); m.arc(x, y, q * 1.02, 0, TAU); m.fill(); };
      // a satin leaf: raised, with the threads running out from its middle line
      const leaf = (x, y, a, l, b) => { g.save(); g.translate(x, y); g.rotate(a); for (let i = 0; i < 5; i++) { const t = i / 4, q = b * (1 - t * .75); g.fillStyle = G8(lerp(.3, .72, Math.sqrt(t))); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(l * .3, q, l * .72, q * .9, l, 0); g.bezierCurveTo(l * .72, -q * .9, l * .3, -q, 0, 0); g.fill(); } g.strokeStyle = G8(.42); g.lineWidth = .0016; for (let i = 1; i < 8; i++) { const u = i / 8 * l; g.beginPath(); g.moveTo(u, 0); g.lineTo(Math.min(l, u + l * .16), b * .42 * Math.sin(i / 8 * PI)); g.moveTo(u, 0); g.lineTo(Math.min(l, u + l * .16), -b * .42 * Math.sin(i / 8 * PI)); g.stroke(); } g.restore(); };
      // a chain of stitches along points
      const chain = (P, b, gap = 1.5) => { let L = 0, n = 0; for (let i = 1; i < P.length; i++) { const dx = P[i][0] - P[i - 1][0], dy = P[i][1] - P[i - 1][1], d = Math.hypot(dx, dy), a = Math.atan2(dy, dx); L += d; while (L > n * b * gap) { const t = 1 - (L - n * b * gap) / d; g.save(); g.translate(P[i - 1][0] + dx * t, P[i - 1][1] + dy * t); g.rotate(a + .3); for (let j = 0; j < 3; j++) { g.fillStyle = G8(.34 + .2 * j); g.beginPath(); g.ellipse(0, 0, b * (1 - j * .25), b * (.52 - j * .14), 0, 0, TAU); g.fill(); } g.restore(); n++; } } };
      const flower = (x, y, q) => { const a = r() * 6; for (let i = 0; i < 6; i++) leaf(x, y, a + i / 6 * TAU, q, q * .34); r() < .5 ? pearl(x, y, q * .34) : dome(x, y, q * .26, .85); };
      const curve = (a, b, c, d, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, s = 1 - t; return [0, 1].map(j => s * s * s * a[j] + 3 * s * s * t * b[j] + 3 * s * t * t * c[j] + t * t * t * d[j]); });
      const sprig = (x, y, a, l, b) => { const P = curve([x, y], [x + l * .4 * Math.cos(a), y + l * .4 * Math.sin(a)], [x + l * .7 * Math.cos(a + b * .5), y + l * .7 * Math.sin(a + b * .5)], [x + l * Math.cos(a + b), y + l * Math.sin(a + b)], 20); chain(P, .0052); for (let i = 3; i < 19; i += 3) { const p = P[i], d = Math.atan2(P[i + 1][1] - p[1], P[i + 1][0] - p[0]); [-1, 1].forEach(s => leaf(p[0], p[1], d + s * .72, .05 * (1.1 - i / 40), .0125)); } const e = P[20]; leaf(e[0], e[1], a + b, .055, .014); return P; };
      // a long stem from a corner of the hinge towards the tip, with sprigs to both sides
      const vine = (A, B, C, E, n, s) => { const P = curve(A, B, C, E, 80); chain(P, .0068); for (let i = 1; i <= n; i++) { const j = Math.round(i / (n + 1) * 80), p = P[j], d = Math.atan2(P[j + 1 > 80 ? 80 : j + 1][1] - P[j - 1][1], P[j + 1 > 80 ? 80 : j + 1][0] - P[j - 1][0]), q = i % 2 ? 1 : -1, l = (q === s ? .19 : .1) * (.8 + .5 * r()); const Q = sprig(p[0], p[1], d + q * .8, l, -q * .5); const e = Q[12]; if (i % 3 === 0) flower(Q[20][0], Q[20][1], .034); else if (i % 3 === 1) pearl(e[0] + .004, e[1], .016 + .006 * r()); for (let z = 0; z < 2; z++) leaf(p[0], p[1], d + (z ? -1 : 1) * .6, .05, .013); } };
      // the edge of the flap: a twisted cord, then a line of stitches
      const edge = o => Array.from({ length: 121 }, (_, i) => { const q = i / 60 - 1, t = 1 - Math.abs(q); return [D * t - o * (1.1 - .1 * t), Math.sign(q) * side(t) * (h - o * .6)]; });
      const E0 = edge(.02), cord = E0.filter((p, i) => i % 1 === 0); g.beginPath(); cord.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); [[.026, .34], [.02, .5], [.011, .62]].forEach(([b, v]) => { g.lineWidth = b; g.strokeStyle = G8(v); g.stroke(); }); chain(E0, .0125, .95); chain(edge(.05), .0048);
      const L = Math.hypot(D, h), M = [D * .93, 0];
      [-1, 1].forEach(s => { vine([D * .03, s * h * .9], [D * .16, s * h * .5], [D * .42, s * h * .5], [D * .78, s * (h * .06 + .03)], Math.round(3 + L * 3), s < 0 ? 1 : -1); vine([D * .02, s * h * .9], [D * .05, s * h * .6], [D * .2, s * h * .55], [D * .16, s * h * .26], 2, s < 0 ? -1 : 1); for (let i = 0; i < 5; i++) { const a = i * 2.4; pearl(D * .13 + .034 * Math.sqrt(i) * Math.cos(a), s * h * .74 + .034 * Math.sqrt(i) * Math.sin(a), .0165); } flower(D * .3, s * h * .45, .042); });
      if (k === 0) { // the medal that keeps the envelope shut, with the two first letters
        const x = D - .155, R = .118; g.fillStyle = G8(.12); g.beginPath(); g.arc(x, 0, R * 1.22, 0, TAU); g.fill(); dome(x, 0, R, .56, .4); const n = 26; for (let i = 0; i < n; i++) { const a = i / n * TAU; pearl(x + R * 1.07 * Math.cos(a), R * 1.07 * Math.sin(a), .0128); }
        g.lineWidth = .005; g.strokeStyle = G8(.75); g.beginPath(); g.arc(x, 0, R * .84, 0, TAU); g.stroke(); m.lineWidth = .006; m.strokeStyle = '#555'; m.beginPath(); m.arc(x, 0, R * .84, 0, TAU); m.stroke();
        [g, m].forEach((c, i) => { c.save(); c.translate(x, 0); c.scale(.001, -.001); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = i ? '#555' : G8(.9); let z = 120; c.font = `${z}px "${font}", serif`; const q = c.measureText(initials).width; if (q > 132) { z *= 132 / q; c.font = `${z}px "${font}", serif`; } c.fillText(initials, 0, 4); c.restore(); });
      } else { [[0, 0], [1, .4], [1, 2.5], [1, 4.4], [1, 5.7]].forEach(([q, a]) => pearl(M[0] - .1 + q * .04 * Math.cos(a), q * .04 * Math.sin(a), .019)); [-1, 1].forEach(s => sprig(M[0] - .13, s * .04, PI - s * .5, .22, s * .3)); }
      [g, m].forEach(c => c.restore());
    });
    return cs;
  }

  // the garden: a wide tree, two cypresses, a hedge of blossom, a slim tree. Grey is light, alpha is cover
  function trees(S) {
    const c = document.createElement('canvas'); c.width = S * 2; c.height = S; const g = c.getContext('2d'), r = rnd(5), px = (x, y, w, h, f) => { g.save(); g.beginPath(); g.rect(x * S, y * S, w * S, h * S); g.clip(); g.translate((x + w / 2) * S, (y + h) * S); g.scale(S, -S); f(w, h); g.restore(); };
    const dab = (x, y, q, v, a) => { g.globalAlpha = a; g.fillStyle = G8(v); g.beginPath(); g.ellipse(x, y, q, q * .55, r() * PI, 0, TAU); g.fill(); g.globalAlpha = 1; };
    const tree = (w, h, tr, sp, dense) => {
      const tips = [], branch = (x, y, a, l, b, d) => { const e = [x + l * Math.cos(a), y + l * Math.sin(a)]; g.strokeStyle = G8(.36 + .05 * (6 - d)); g.lineWidth = b; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l * .5 * Math.cos(a + .2), y + l * .5 * Math.sin(a + .2), ...e); g.stroke(); if (d < 4) tips.push([...e, d]); if (d > 0) { const n = d > 4 ? 3 : 2 + (r() < .45 ? 1 : 0); for (let i = 0; i < n; i++) branch(...e, a + ((i + .5) / n - .5) * sp * (1 + .4 * r()) + (r() - .5) * .3 + (PI / 2 - a) * .06, l * (.7 + .16 * r()), b * .62, d - 1); } };
      branch(0, 0, PI / 2, tr, .02, 6); tips.forEach(([x, y, d]) => { const k = y / h; for (let i = 0; i < dense; i++) { const a = r() * TAU, q = .036 * Math.sqrt(r()); dab(x + q * Math.cos(a), y + q * Math.sin(a), .0042 + .003 * r(), .42 + .5 * r() * (.5 + k * .6) + .1 * Math.sin(a), .85); } }); };
    px(0, 0, 1, 1, (w, h) => tree(w, h, .2, 1.5, 9)); px(1.5, .5, .5, .5, (w, h) => tree(w, h * 1, .1, 1.3, 5));
    [1, 1.25].forEach((x, j) => px(x, 0, .25, 1, (w, h) => { const f = y => (j ? .088 : .106) * Math.pow(Math.min(1, (y + .03) * 7), .5) * Math.pow(1 - y, .6); for (let i = 0; i < 5200; i++) { const y = Math.pow(r(), 1.05) * .955, q = (r() * 2 - 1), b = f(y) * (.93 + .14 * Math.sin(y * 60 + q * 4)), x = q * b, v = .34 + .34 * Math.sqrt(Math.max(0, 1 - q * q)) * (.75 + .4 * r()) + .12 * (-q) + .14 * (r() - .5); g.strokeStyle = G8(v); g.globalAlpha = .9; g.lineWidth = .0026; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + q * .008, y + .012, x + q * .004, y + .028 + .012 * r()); g.stroke(); } g.globalAlpha = 1; }));
    px(1.5, 0, .5, .5, (w, h) => { for (let L = 0; L < 5; L++) for (let i = 0; i < 46; i++) { const x = (r() - .5) * w * .96, e = Math.cos(x / w * PI), y = (.24 - L * .048) * (.55 + .45 * e) * (.8 + .3 * r()), q = .014 + .012 * r(), v = .5 + .05 * L; g.fillStyle = G8(.34 + .04 * L); g.beginPath(); g.ellipse(x, y / 2, q * 1.2, y / 2, 0, 0, TAU); g.fill(); for (let k = 0; k < 16; k++) { const a = r() * TAU, b = q * Math.sqrt(r()); dab(x + b * Math.cos(a), y + b * Math.sin(a), .005, v + .26 * Math.sin(a) + .16 * r(), .9); } } });
    return c;
  }
  window.WaadRawdaArt = { envelope, trees, flaps, side };
})();
