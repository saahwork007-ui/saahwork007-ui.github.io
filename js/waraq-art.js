/* Waad — the paper of «waraq»: every cut-out of the pop-up palace is painted here, in code, with a watercolour brush, an ink pen and
   a gold pen. A sheet is a canvas with its place in "design" units: x 0..720, y 0..1280 (down), the size of one phone screen. */
(function () {
  'use strict';
  const PI = Math.PI, TAU = PI * 2, RAD = PI / 180, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
  const rng = s => () => (s = s * 16807 % 2147483647) / 2147483647;
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), rgba = (h, a) => `rgba(${hex(h).join()},${a})`;
  const mix = (a, b, t) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const PAL = { wall: '#E1D8CF', sky: '#F0E2D5', sky2: '#F6EADF', cloud: '#EFB78C', stone: '#F3E8DE', stone2: '#E0CDBD', roof: '#9A9AA4', wood: '#9A624B', glass: '#F7CFA0', glow: '#FFC27C', tree: '#D69A62', ink: '#5D4737', gold: '#B5854A', rose: '#FBF4EB', rose2: '#F1CDB9', leaf: '#A3A896', suit: '#7B6859', dress: '#FCF8F2', lip: '#FFFAF2', drape: '#E3B9A4', wax: '#6E1F2A', skin: '#EDC6A6', hair: '#6A4935', hill: '#C9C3AC', water: '#D8DAD3' };

  // ---------- paints ----------
  let PIG = null; // pigment: soft blooms and grain, multiplied into every wash
  function pigment() {
    if (PIG) return PIG; const S = 512, r = rng(91), g = n => { const a = new Float32Array(n * n); for (let i = 0; i < a.length; i++) a[i] = r(); return a; }, N = [4, 8, 16, 64, 256].map(n => [n, g(n)]), c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), d = x.createImageData(S, S);
    const at = (n, a, u, v) => { const X = u * n, Y = v * n, i = Math.floor(X), j = Math.floor(Y), f = X - i, h = Y - j, s = f * f * (3 - 2 * f), t = h * h * (3 - 2 * h), q = (p, w) => a[((w % n + n) % n) * n + (p % n + n) % n]; return lerp(lerp(q(i, j), q(i + 1, j), s), lerp(q(i, j + 1), q(i + 1, j + 1), s), t); };
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const u = i / S, v = j / S, a = at(...N[0], u, v) * .5 + at(...N[1], u, v) * .3 + at(...N[2], u, v) * .2, b = Math.abs(((a * 5) % 1) - .5) * 2, e = Math.pow(b, 14) * .35, k = 255 * clamp(1.085 - .30 * Math.pow(a, 1.5) - e * .10 - .06 * at(...N[3], u, v) - .05 * at(...N[4], u, v), 0, 1), o = (j * S + i) * 4; d.data[o] = k + 6; d.data[o + 1] = k + (k - 250) * .10; d.data[o + 2] = k - 3 + (k - 250) * .28; d.data[o + 3] = 255; }
    x.putImageData(d, 0, 0); return PIG = c;
  }
  // the brush: everything below draws through one of these
  function brush(x, seed) {
    const r = rng(seed * 7919 + 13), pat = x.createPattern(pigment(), 'repeat'), path = p => typeof p === 'string' ? new Path2D(p) : p, A = {
      x, r, path,
      // a wash: colour, a second colour running into it, pigment, and the darker rim where the water dried
      wash(p, c, o = {}) {
        p = path(p); if (x.shadowBlur) { x.fillStyle = c; x.fill(p); } x.save(); x.shadowBlur = 0; x.shadowColor = 'transparent'; x.clip(p, o.rule || 'nonzero'); x.fillStyle = c; x.fill(p, o.rule || 'nonzero');
        if (o.to) { const g = x.createLinearGradient(...(o.g || [0, 0, 0, 1280])); g.addColorStop(0, rgba(o.to, 0)); g.addColorStop(1, o.to); x.fillStyle = g; x.fillRect(-4000, -4000, 9000, 9000); }
        x.globalCompositeOperation = 'multiply'; x.globalAlpha = o.pig == null ? .75 : o.pig; pat.setTransform(new DOMMatrix().translate(r() * 512, r() * 512).rotate(r() * 360).scale(o.ps || .8)); x.fillStyle = pat; x.fillRect(-4000, -4000, 9000, 9000);
        if (o.rim !== 0) { x.strokeStyle = o.rc || mix(c, '#6B4A30', .5); x.globalAlpha = .12 * (o.rim || 1); x.lineWidth = o.rw || 9; x.stroke(p); x.globalAlpha = .20 * (o.rim || 1); x.lineWidth = (o.rw || 9) * .36; x.stroke(p); }
        x.restore(); return A;
      },
      ink(p, c, w = 1, a = .8) { x.save(); x.shadowBlur = 0; x.shadowColor = 'transparent'; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = c; x.globalAlpha = a; x.lineWidth = w; x.stroke(path(p)); x.restore(); return A; },
      fill(p, c, a = 1) { x.save(); x.globalAlpha = a; x.fillStyle = c; x.fill(path(p)); x.restore(); return A; },
      // the gold pen: a dark side, the metal, a light on top
      gold(p, w = 1.6, c = '#B5854A') { A.ink(p, mix(c, '#4A2E12', .45), w * 1.25, .55); x.save(); x.translate(-w * .16, -w * .2); A.ink(p, c, w, 1); A.ink(p, mix(c, '#FFF3CF', .7), w * .36, .9); x.restore(); return A; },
      // the shadow a raised layer drops on the paper under it
      drop(f, s = 5, a = .35, dx = 2, dy = 3) { const m = x.getTransform(), k = Math.hypot(m.a, m.b); x.save(); x.shadowColor = `rgba(92,58,34,${a})`; x.shadowBlur = s * k; x.shadowOffsetX = dx * k; x.shadowOffsetY = dy * k; f(); x.restore(); return A; },
      at(X, Y, s, a, f, fl) { x.save(); x.translate(X, Y); if (a) x.rotate(a); x.scale(fl ? -s : s, s); f(); x.restore(); return A; },
      both(f, c = 360) { f(1); x.save(); x.translate(c * 2, 0); x.scale(-1, 1); f(-1); x.restore(); return A; }
    };
    return A;
  }
  const R = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}z`, O = (x, y, a, b = a) => `M${x - a} ${y}a${a} ${b} 0 1 0 ${a * 2} 0a${a} ${b} 0 1 0 ${-a * 2} 0z`;
  const archP = (cx, w, top, bot) => `M${cx - w} ${bot}V${top + w}A${w} ${w} 0 0 1 ${cx + w} ${top + w}V${bot}z`;

  // ---------- plants ----------
  function leaf(B, l, w, c) { const p = `M0 0C${l * .25} ${-w} ${l * .7} ${-w * .9} ${l} 0C${l * .7} ${w * .9} ${l * .25} ${w} 0 0z`; B.wash(p, c, { pig: .9, ps: .3, rw: w * .7 }).ink(`M${l * .06} 0Q${l * .5} ${-w * .14} ${l * .92} 0M${l * .35} -.4l${l * .16} ${-w * .42}M${l * .4} .4l${l * .16} ${w * .42}`, mix(c, '#4C3A2A', .55), .55, .55); }
  function rose(B, s, c, deep) {
    const r = B.r, x = B.x, dk = mix(c, deep || '#B98D72', .55), ln = mix(c, '#7A543C', .62), n0 = 5 + Math.floor(r() * 2), a0 = r() * TAU;
    const petal = (a, q, w, k) => { const X = Math.cos(a) * q, Y = Math.sin(a) * q; B.at(X, Y, 1, a + PI / 2, () => { const p = `M${-w} ${w * .34}C${-w * 1.16} ${-w * .6} ${-w * .42} ${-w * .98} 0 ${-w * .82}C${w * .5} ${-w * 1.02} ${w * 1.14} ${-w * .55} ${w} ${w * .34}C${w * .5} ${w * .8} ${-w * .5} ${w * .8} ${-w} ${w * .34}z`; const g = x.createLinearGradient(0, -w * .9, 0, w * .7); g.addColorStop(0, mix(c, '#FFFFFF', .35)); g.addColorStop(.5, c); g.addColorStop(1, mix(c, dk, k)); B.drop(() => { x.fillStyle = g; x.fill(new Path2D(p)); }, s * .10, .26, 0, s * .03); B.ink(p, ln, s * .022 + .25, .42); }); };
    for (let i = 0; i < n0; i++) petal(a0 + i / n0 * TAU + r() * .2, s * .50, s * .50, .75);
    for (let i = 0; i < 4; i++) petal(a0 + .5 + i / 4 * TAU + r() * .2, s * .30, s * .40, .9);
    for (let i = 0; i < 3; i++) petal(a0 + .2 + i / 3 * TAU, s * .14, s * .30, 1);
    B.fill(O(0, 0, s * .17), dk, .8); let p = ''; for (let i = 0; i <= 22; i++) { const a = a0 + i * .46, q = s * (.03 + .21 * i / 22); p += (i ? 'L' : 'M') + (Math.cos(a) * q).toFixed(2) + ' ' + (Math.sin(a) * q).toFixed(2); } B.ink(p, ln, s * .03 + .3, .7);
  }
  function bud(B, s, c, g) { B.at(0, 0, 1, 0, () => { B.wash(`M0 ${s}C${-s * .8} ${s * .6} ${-s * .6} ${-s * .6} 0 ${-s}C${s * .6} ${-s * .6} ${s * .8} ${s * .6} 0 ${s}z`, c, { ps: .3, rw: s * .4 }); B.ink(`M${-s * .1} ${s * .8}C${-s * .5} 0 0 ${-s * .4} ${s * .1} ${-s * .8}M${s * .3} ${s * .5}C${s * .4} 0 ${s * .1} ${-s * .4} 0 ${-s * .9}`, mix(c, '#7A543C', .6), .6, .55); B.wash(`M0 ${s * 1.25}C${-s * .7} ${s} ${-s * .6} ${s * .4} ${-s * .34} ${s * .16}L0 ${s * .7}L${s * .34} ${s * .16}C${s * .6} ${s * .4} ${s * .7} ${s} 0 ${s * 1.25}z`, g, { ps: .3, rw: 2 }); }); }
  // a full bunch inside an ellipse: leaves round the rim, buds between them, roses to the middle
  function bunch(B, C, cx, cy, a, b, n, o = {}) {
    const r = B.r, x = B.x, half = o.half; for (let i = 0, k = o.leaves || 15; i < k; i++) { const t = half ? -PI - .25 + (PI + .5) * i / (k - 1) : i / k * TAU + r() * .2, q = .80 + r() * .22; B.drop(() => B.at(cx + Math.cos(t) * a * q * .8, cy + Math.sin(t) * b * q * .8, 1, t + (r() - .5) * .7, () => leaf(B, a * (.34 + r() * .12), a * .115, mix(C.leaf, i % 3 ? '#FFFFFF' : C.ink, i % 3 ? r() * .25 : .12))), 3, .25); }
    for (let i = 0, k = o.buds == null ? 5 : o.buds; i < k; i++) { const t = half ? -PI * (.1 + .8 * i / Math.max(1, k - 1)) : r() * TAU; B.at(cx + Math.cos(t) * a * .95, cy + Math.sin(t) * b * 1.0, 1, t + PI / 2, () => bud(B, a * .13, i % 2 ? C.rose2 : C.rose, C.leaf)); }
    const L = []; for (let i = 0; i < n; i++) { const t = i * 2.39996 + (o.turn || 0), q = Math.sqrt((i + .4) / n) * .74; L.push([cx + Math.cos(t) * a * q, cy + Math.sin(t) * b * q, a * (.36 - .10 * q) * (o.k || 1), i]); }
    L.reverse().forEach(([X, Y, s, i]) => B.drop(() => B.at(X, Y, 1, r() * 6, () => rose(B, s, i % 3 === 1 ? C.rose2 : C.rose)), 4, .22));
  }
  // a garland along a curve f(t) -> [x, y]
  function garland(B, C, f, n, s, o = {}) { const r = B.r; for (let i = 0; i <= n * 2; i++) { const [X, Y] = f(clamp(i / (n * 2), 0, 1)), [U, V] = f(clamp(i / (n * 2) + .01, 0, 1)), t = Math.atan2(V - Y, U - X); [-1, 1].forEach(k => B.drop(() => B.at(X, Y, 1, t + k * (.6 + r() * .6), () => leaf(B, s * (1.2 + r() * .5), s * .38, mix(C.leaf, i % 2 ? '#FFFFFF' : C.ink, .12 + r() * .1))), 3, .22)); } for (let i = 0; i <= n; i++) { const [X, Y] = f(i / n); const k = .72 + .5 * r(); B.drop(() => B.at(X + (r() - .5) * s * .6, Y + (r() - .5) * s * .6, 1, r() * 6, () => rose(B, s * k, i % 3 === 1 ? C.rose2 : C.rose)), 4, .24); if (o.hang && i % 3 === 1) { for (let j = 1; j < 5; j++) B.at(X + Math.sin(j) * 2, Y + s * .6 + j * s * .42, 1, PI / 2 + (j % 2 ? .6 : -.6), () => leaf(B, s * .62, s * .18, C.leaf)); } } }
  function acanthus(B, w, c) { // a curling gold sprig, from 0,0 to the right
    B.gold('M0 0C14 -2 26 -10 40 -10C56 -10 62 4 52 10C45 14 38 8 42 3M18 -4C24 -16 36 -24 46 -22M30 -9C40 -18 52 -22 64 -18C76 -14 78 -2 70 2C65 4 61 0 64 -4M8 -1C12 6 20 12 30 12M46 -10C54 -4 66 8 84 6C94 4 96 -6 90 -9C86 -10 83 -7 85 -4', w, c);
    [[22, -12, -70], [34, -20, -50], [50, -22, -20], [16, 7, 40], [30, 12, 10], [66, 4, 30], [78, 6, 0]].forEach(([X, Y, a]) => B.at(X, Y, 1, a * RAD, () => B.fill('M0 0C3 -4 9 -4 12 0C9 3 3 3 0 0z', c, .9)));
  }
  // an autumn tree: branches with clumps of cut leaves
  function tree(B, C, o) {
    const r = B.r, col = o.c || C.tree, tk = mix(col, '#5A3420', .55); B.wash(`M-7 0C-4 -60 -9 -110 -2 -170L-14 -230L-8 -232L2 -190L10 -260L15 -258L8 -170C6 -110 4 -60 8 0z`, tk, { rw: 4, ps: .4 }); B.ink('M-2 -150C-20 -190 -40 -200 -56 -236M4 -160C22 -200 44 -214 58 -250M0 -190C-6 -240 -20 -270 -14 -310M6 -120C24 -140 40 -150 54 -152M-4 -110C-24 -130 -36 -134 -50 -136', tk, 2.6, .95);
    const cl = [[-58, -138, 26], [60, -156, 26], [-62, -232, 34], [62, -250, 34], [-20, -210, 30], [26, -206, 28], [-36, -292, 34], [36, -306, 34], [0, -264, 36], [-4, -342, 36], [-80, -186, 22], [82, -204, 22]];
    cl.forEach(([X, Y, s], i) => { const c = mix(col, i % 3 === 0 ? '#FFE3B8' : i % 3 === 1 ? '#8E4F2A' : col, .22); let p = ''; const n = 9, a0 = r() * 6; for (let k = 0; k < n; k++) { const a = a0 + k / n * TAU, b = a + TAU / n, q = s * (.95 + r() * .35), m = s * (.66 + r() * .1), P = (t, v) => `${(X + Math.cos(t) * v * 1.1).toFixed(1)} ${(Y + Math.sin(t) * v).toFixed(1)}`; p += (k ? 'L' : 'M') + P(a, m) + 'L' + P(a + TAU / n * .22, q * .86) + 'L' + P(a + TAU / n * .34, q * .8) + 'L' + P(a + TAU / n * .5, q * 1.12) + 'L' + P(a + TAU / n * .66, q * .8) + 'L' + P(a + TAU / n * .78, q * .86); } p += 'z'; B.drop(() => B.wash(p, c, { pig: 1, ps: .45, rw: 7, rim: 1.3 }), 5, .32); B.ink(p, mix(c, C.lip, .75), 1, .7); let v = ''; for (let k = 0; k < 5; k++) { const a = a0 + k * 1.3; v += `M${X} ${Y}L${(X + Math.cos(a) * s * .7).toFixed(1)} ${(Y + Math.sin(a) * s * .7).toFixed(1)}`; } B.ink(v, tk, .6, .4); });
  }
  const cypress = (B, C, h, c) => { B.wash(`M0 0C${-h * .12} ${-h * .04} ${-h * .13} ${-h * .4} 0 ${-h}C${h * .13} ${-h * .4} ${h * .12} ${-h * .04} 0 0z`, c, { ps: .5, rw: 6 }); let p = ''; for (let i = 0; i < 9; i++) { const y = -h * (.08 + i * .09), w = h * .09 * (1 - i / 11); p += `M${-w} ${y}q${w * .6} ${-h * .02} ${w * .9} ${-h * .07}M${w} ${y}q${-w * .6} ${-h * .02} ${-w * .9} ${-h * .07}`; } B.ink(p, mix(c, C.ink, .5), .8, .45); };

  // ---------- stone ----------
  const panel = (B, C, x, y, w, h, o = {}) => { B.ink(R(x, y, w, h), mix(C.stone2, C.ink, .35), .9, .6).ink(`M${x + 1.2} ${y + h - 1}V${y + 1.2}H${x + w - 1}`, mix(C.stone2, C.ink, .25), 1.8, .35).ink(`M${x + 1.5} ${y + h + .6}H${x + w + .6}V${y + 1}`, '#FFFFFF', 1.1, .5); if (o.gold) B.ink(R(x + 3, y + 3, w - 6, h - 6), C.gold, .9, .8); };
  const band = (B, C, x0, x1, y, h, o = {}) => { B.drop(() => B.wash(R(x0, y, x1 - x0, h), mix(C.stone, '#FFFFFF', .3), { rw: 3, ps: .5 }), 5, .34, 1, 3); B.ink(`M${x0} ${y + h * .34}H${x1}M${x0} ${y + h * .66}H${x1}`, mix(C.stone2, C.ink, .4), .7, .6).ink(`M${x0} ${y + .6}H${x1}`, '#FFFFFF', 1.2, .9).ink(`M${x0} ${y + h}H${x1}`, C.ink, .8, .55); if (o.teeth) { let p = ''; for (let x = x0 + 4; x < x1 - 4; x += 8) p += R(x, y + h, 4, 4); B.fill(p, mix(C.stone2, C.ink, .12), .9); } };
  function win(B, C, x, y, w, h, o = {}) { // a lit window in its stone frame
    const g = B.x; B.drop(() => B.wash(R(x - 9, y - 8, w + 18, h + 18), mix(C.stone, '#FFFFFF', .35), { rw: 3, ps: .4 }), 5, .3); B.ink(R(x - 9, y - 8, w + 18, h + 18), C.ink, .7, .5).ink(R(x - 5, y - 4, w + 10, h + 9), mix(C.stone2, C.ink, .3), .7, .6).ink(R(x - 2.5, y - 2, w + 5, h + 5), C.gold, 1, .85);
    B.drop(() => B.wash(`M${x - 12} ${y - 6}Q${x + w / 2} ${y - 22} ${x + w + 12} ${y - 6}l-2 4H${x - 10}z`, C.stone, { rw: 3, ps: .4 }), 3, .3); B.ink(`M${x - 12} ${y - 6}Q${x + w / 2} ${y - 22} ${x + w + 12} ${y - 6}`, C.ink, .7, .6); B.at(x + w / 2, y - 15, .9, 0, () => { B.wash('M0 -9C5 -8 8 -3 7 3C4 7 -4 7 -7 3C-8 -3 -5 -8 0 -9z', C.stone, { rw: 2 }); B.ink('M0 -7V4M-3 -5Q-5 0 -3 4M3 -5Q5 0 3 4', C.gold, .9, .9); });
    g.save(); g.clip(new Path2D(R(x, y, w, h))); const q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, mix(C.glass, C.roof, .45)); q.addColorStop(.5, C.glass); q.addColorStop(1, mix(C.glow, C.tree, .25)); g.fillStyle = q; g.fillRect(x, y, w, h); const u = g.createRadialGradient(x + w / 2, y + h * .74, 1, x + w / 2, y + h * .74, w * .9); u.addColorStop(0, 'rgba(255,246,214,.95)'); u.addColorStop(1, 'rgba(255,236,190,0)'); g.fillStyle = u; g.fillRect(x, y, w, h); B.wash(R(x, y, w, h), 'rgba(255,255,255,0)', { pig: .5, rim: 0 }); g.restore();
    const n = o.rows || 5; let p = `M${x + w / 2} ${y}V${y + h}`; for (let i = 1; i < n; i++) p += `M${x} ${y + h * i / n}H${x + w}`; B.ink(p, mix(C.stone, C.ink, .28), 3, 1).ink(p, '#FFF8EC', 1.5, .95).ink(R(x, y, w, h), mix(C.stone, C.ink, .4), 1.4, .9);
    if (o.rail) { const Y = y + h - 16; let k = `M${x - 4} ${Y}H${x + w + 4}M${x - 4} ${Y + 15}H${x + w + 4}`; for (let i = 0; i < 5; i++) { const X = x + w * (i + .5) / 5; k += `M${X - 4} ${Y + 7.5}a4 4.5 0 1 0 8 0a4 4.5 0 1 0 -8 0M${X} ${Y}v3M${X} ${Y + 12}v3`; } B.ink(k, mix(C.ink, '#2E2018', .3), 1, .9); }
  }
  function baluster(B, C, x, y, h) { const w = h * .13; B.drop(() => B.wash(`M${x - w} ${y}h${w * 2}v${h * .08}l${-w * .4} ${h * .05}C${x + w * 1.8} ${y + h * .34} ${x + w * 1.9} ${y + h * .62} ${x + w * .5} ${y + h * .80}l${w * .4} ${h * .09}V${y + h}h${-w * 2}v${-h * .11}l${w * .4} ${-h * .09}C${x - w * 1.9} ${y + h * .62} ${x - w * 1.8} ${y + h * .34} ${x - w * .6} ${y + h * .13}l${-w * .4} ${-h * .05}z`, mix(C.stone, '#FFFFFF', .25), { rw: 5, ps: .3, rim: 1.4 }), 3, .35); B.ink(`M${x - w * .4} ${y + h * .3}Q${x - w * .8} ${y + h * .5} ${x - w * .1} ${y + h * .72}`, C.ink, .6, .35); }
  const urnP = 'M-34 0C-36 -5 36 -5 34 0C33 4 29 6 27 10C24 30 18 42 8 48L7 56C14 58 18 62 19 68H-19C-18 62 -14 58 -7 56L-8 48C-18 42 -24 30 -27 10C-29 6 -33 4 -34 0z';
  function urn(B, C) { B.drop(() => B.wash(urnP, C.stone, { rw: 12, ps: .5, rim: 1.5 }), 5, .3); B.ink(urnP, C.ink, 1, .6); let p = ''; for (let i = -4; i <= 4; i++) p += `M${i * 4.6} 24Q${i * 4.2} 38 ${i * 1.6} 46`; B.ink(p, mix(C.stone2, C.ink, .5), .8, .6).ink('M-25 22C-12 28 12 28 25 22', mix(C.stone2, C.ink, .4), .9, .7); B.gold('M-33 3C-16 8 16 8 33 3', 1.6, C.gold); B.gold('M-18 66H18M-8 53H8', 1.4, C.gold); }
  const pedestal = (B, C, x, y, w, h) => { B.drop(() => B.wash(R(x - w / 2, y, w, h), C.stone, { rw: 8, ps: .6 }), 5, .3); B.ink(R(x - w / 2, y, w, h), C.ink, .9, .55); panel(B, C, x - w / 2 + 7, y + 14, w - 14, h - 24); B.drop(() => B.wash(R(x - w / 2 - 5, y - 4, w + 10, 11), mix(C.stone, '#FFFFFF', .35), { rw: 3 }), 4, .3); B.ink(R(x - w / 2 - 5, y - 4, w + 10, 11), C.ink, .8, .5); B.gold(`M${x - w / 2 - 2} ${y + 5}H${x + w / 2 + 2}`, 1.2, C.gold); };

  // ---------- words ----------
  // words in ink or gold, bent along an arc when k is given (the middle rises by k)
  function words(B, str, o) {
    const x = B.x, m = x.getTransform(), K = Math.hypot(m.a, m.b) * 1.5, cv = document.createElement('canvas'), g = cv.getContext('2d'); let s = o.s; const font = () => `${o.w || 400} ${s * K}px "${o.f}", "Amiri", serif`; g.font = font(); let w = g.measureText(str).width / K; if (w > o.max) { s *= o.max / w; g.font = font(); w = g.measureText(str).width / K; }
    const pad = s * .6; cv.width = Math.ceil((w + pad * 2) * K); cv.height = Math.ceil(s * 2.6 * K); g.font = font(); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.direction = /[؀-ۿ]/.test(str) ? 'rtl' : 'ltr'; const X = cv.width / 2, Y = s * 1.62 * K;
    if (o.gold) { g.fillStyle = mix(o.c, '#3B220C', .35); g.fillText(str, X + .7 * K, Y + .9 * K); g.fillStyle = o.c; g.fillText(str, X, Y); g.globalCompositeOperation = 'source-atop'; const q = g.createLinearGradient(0, Y - s * K, 0, Y + s * .5 * K); q.addColorStop(0, rgba('#FFF0C8', .55)); q.addColorStop(.5, rgba('#FFF0C8', 0)); q.addColorStop(1, rgba('#4A2E12', .35)); g.fillStyle = q; g.fillRect(0, 0, cv.width, cv.height); }
    else { g.fillStyle = o.hi || '#FFFFFF'; g.globalAlpha = .8; g.fillText(str, X + .6 * K, Y + .8 * K); g.globalAlpha = 1; g.fillStyle = o.c; g.fillText(str, X, Y); }
    const W = w + pad * 2, H = s * 2.6, n = o.k ? Math.min(160, cv.width) : 1, b = g.measureText(str), mid = (b.actualBoundingBoxAscent - b.actualBoundingBoxDescent) / 2 / K; for (let i = 0; i < n; i++) { const u0 = i / n, u = (u0 + .5 / n) * 2 - 1, dy = o.k ? -o.k * (1 - Math.pow(u * W / (o.span || W), 2)) : 0; x.drawImage(cv, u0 * cv.width, 0, cv.width / n, cv.height, o.x - W / 2 + u0 * W, o.y + mid - s * 1.62 + dy, W / n + (n > 1 ? .3 : 0), H); } return s;
  }

  // ---------- a sheet: painted, cut out, with the pale lip of the cut paper around it ----------
  function sheet(box, seed, k, f, o = {}) {
    const [x0, y0, x1, y1] = box, W = Math.round((x1 - x0) * k), H = Math.round((y1 - y0) * k), cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d'); x.setTransform(k, 0, 0, k, -x0 * k, -y0 * k); x.lineJoin = 'round'; f(brush(x, seed), x);
    if (o.lip === 0) return { c: cv, box }; const l = (o.lip || 2.6) * k, s = document.createElement('canvas'); s.width = W; s.height = H; const g = s.getContext('2d'); g.drawImage(cv, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = o.lc || '#FFFAF2'; g.fillRect(0, 0, W, H);
    const out = document.createElement('canvas'); out.width = W; out.height = H; const q = out.getContext('2d'); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; q.drawImage(s, Math.cos(a) * l, Math.sin(a) * l); } q.drawImage(cv, 0, 0); return { c: out, box };
  }

  window.WaadWaraqArt = { PAL, sheet, brush, mix, rgba, rng, R, O, archP, leaf, rose, bud, bunch, garland, acanthus, tree, cypress, panel, band, win, baluster, urn, urnP, pedestal, words, hex };
})();
