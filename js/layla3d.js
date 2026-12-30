/* Waad — the real-time scene of «layla»: a tall pearl gate wreathed in white and pink roses, open on a wedding hall with crystal
   chandeliers, candle-lit tables and a long rose-coloured aisle; in front of it the first letters of the two names in gold, one
   passing through the other, with two rings and a small crystal heart. Plain WebGL2 on the stage of scene3d.js; every part is
   modelled here in code, no downloaded files.
   Units: metres. The gate stands in the wall z = 0 (2.9 wide, 4.45 high); the hall runs back to z = -26; the floor is y = 0. */
(function () {
  'use strict';
  const SC = window.WaadScene, CN = window.WaadCine, { lin, mul, rx, ry, rz, app } = SC.m, { clamp, lerp } = SC, PI = Math.PI, TAU = PI * 2;
  const GW = 1.45, GS = 3, MZ = 2.3, CH = [-5.2, -12, -18.8], CY = 4.15, KZ = -24.4, TB = [-3.6, -7, -10.4, -13.8, -17.2, -20.6], HX = 5.6;
  const rnd = s => () => (s = s * 16807 % 2147483647) / 2147483647, f1x = x => x.toFixed(3), sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const table = (T, u) => { const n = T.length - 1, x = clamp(u, 0, 1) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i, p = k => T[clamp(k, 0, n)], a = p(i - 1), b = p(i), c = p(i + 1), d = p(i + 2); return b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a))); };
  // the line of the opening, pushed out by o: up the left side, over, down the right
  const LEN = GS * 2 + PI * GW, gate = (t, o = 0) => { const d = t * LEN; if (d < GS) return [-GW - o, d, -1, 0]; if (d > LEN - GS) return [GW + o, LEN - d, 1, 0]; const a = PI - (d - GS) / GW; return [(GW + o) * Math.cos(a), GS + (GW + o) * Math.sin(a), Math.cos(a), Math.sin(a)]; };

  // ---------- modelling: position 3, normal 3, colour 3, material 1, place on the part 2 ----------
  // materials: 0 pearl wall, 2 matt, 3 gold, 4 petal, 5 table cloth, 6 hall wall, 7 vault, 8 crystal, 9 leaf, 10 door, 11 candle, 12 drapes, 13 aisle
  function kit() {
    const v = [], ix = [], C = c => typeof c === 'string' ? lin(c) : c;
    return { v, ix,
      surf(P, nu, nw, col, m, flip) {
        const b = v.length / 12, e = 1e-3, f = flip ? -1 : 1;
        for (let i = 0; i <= nu; i++) for (let j = 0; j <= nw; j++) {
          const u = i / nu, w = j / nw, p = P(u, w), u0 = clamp(u, .004, .996), w0 = clamp(w, .002, .998), a = P(u0 + e, w0), a0 = P(u0 - e, w0), c = P(u0, w0 + e), c0 = P(u0, w0 - e), x = [0, 1, 2].map(k => a[k] - a0[k]), y = [0, 1, 2].map(k => c[k] - c0[k]);
          let n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]; const l = Math.hypot(...n) || 1; n = n.map(q => q / l * f);
          const k = C(typeof col === 'function' ? col(u, w) : col); v.push(...p, ...n, ...k, m, u, w);
        }
        for (let i = 0; i < nu; i++) for (let j = 0; j < nw; j++) { const k = b + i * (nw + 1) + j; ix.push(k, k + 1, k + nw + 1, k + 1, k + nw + 2, k + nw + 1); }
      },
      ball(o, r, col, m, n = 10) { this.surf((u, w) => { const a = u * PI, b = w * TAU; return [o[0] + r[0] * Math.sin(a) * Math.cos(b), o[1] + r[1] * Math.cos(a), o[2] + r[2] * Math.sin(a) * Math.sin(b)]; }, n, n * 2 - 4, col, m, 1); },
      loft(o, T, col, m, n = 14, w2 = 16) { const R = T.map(t => t[0]), Y = T.map(t => t[1]); this.surf((u, w) => { const a = w * TAU; return [o[0] + table(R, u) * Math.sin(a), o[1] + table(Y, u), o[2] + table(R, u) * Math.cos(a)]; }, n, w2, col, m); },
      rod(a, b, r, col, m, n = 6) { const d = b.map((x, i) => x - a[i]), l = Math.hypot(...d), t = d.map(x => x / l), s = Math.abs(t[1]) < .9 ? [0, 1, 0] : [1, 0, 0]; let p = [t[1] * s[2] - t[2] * s[1], t[2] * s[0] - t[0] * s[2], t[0] * s[1] - t[1] * s[0]]; const k = Math.hypot(...p); p = p.map(x => x / k); const q = [t[1] * p[2] - t[2] * p[1], t[2] * p[0] - t[0] * p[2], t[0] * p[1] - t[1] * p[0]]; this.surf((u, w) => { const c = Math.cos(w * TAU) * r, e = Math.sin(w * TAU) * r; return [0, 1, 2].map(i => a[i] + d[i] * u + p[i] * c + q[i] * e); }, 1, n, col, m, 1); },
      ring(o, R, r, col, m, n = 48, k = 8) { this.surf((u, w) => { const a = u * TAU, b = w * TAU, q = R + r * Math.cos(b); return [o[0] + q * Math.cos(a), o[1] + r * Math.sin(b), o[2] + q * Math.sin(a)]; }, n, k, col, m); },
      box(x0, x1, y0, y1, z0, z1, col, m) { [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]].forEach(([ax, s]) => this.surf((u, w) => { const X = [x0, x1], Y = [y0, y1], Z = [z0, z1], i = s > 0 ? 1 : 0; return ax === 0 ? [X[i], lerp(y0, y1, u), lerp(z0, z1, w)] : ax === 1 ? [lerp(x0, x1, w), Y[i], lerp(z0, z1, u)] : [lerp(x0, x1, u), lerp(y0, y1, w), Z[i]]; }, 1, 1, col, m, s < 0)); } };
  }
  const part = f => { const K = kit(); f(K); return K; };
  const heart = t => [.95 * Math.pow(Math.sin(t), 3), (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17 * .95 + .1];

  function build(th) {
    const G = {}, c = th.c, g = c.gold, r = rnd(31);
    // the wall outside, the frame and the depth of the opening
    G.wall = part(K => {
      const top = x => GS + Math.sqrt(Math.max(0, GW * GW - x * x)); [-1, 1].forEach(s => K.surf((u, w) => [s * lerp(GW, 16, u), lerp(0, 13, w), 0], 1, 1, c.wall, 0, s < 0)); K.surf((u, w) => { const x = -GW * Math.cos(u * PI); return [x, lerp(top(x), 13, w), 0]; }, 40, 1, c.wall, 0);
      K.surf((u, w) => { const p = gate(u); return [p[0], p[1], -.5 * w]; }, 90, 1, c.wall2, 2, 1);
      const bar = (o, z, q, col, m, n = 10) => K.surf((u, w) => { const p = gate(u), a = w * TAU, d = o + q * Math.cos(a); return [p[0] + p[2] * d, p[1] + p[3] * d, z + q * Math.sin(a)]; }, 110, n, col, m, 1); bar(.03, .02, .035, g, 3); bar(.17, .02, .1, c.wall2, 2, 14); bar(.31, .02, .03, g, 3); bar(.0, -.25, .018, g, 3, 6);
    });
    // one leaf of the door; its hinge is the origin, it reaches to -x
    G.leaf = part(K => { const T = x => GS + Math.sqrt(Math.max(0, GW * GW - (x + GW) ** 2)) - .015, P = z => (u, w) => { const x = -GW * (1 - Math.sin(u * PI / 2)); return [x, lerp(.015, T(x), w), z]; }; K.surf(P(.035), 26, 1, c.door, 10); K.surf(P(-.035), 26, 1, c.door, 10, 1); K.surf((u, w) => [-GW, lerp(.015, GS + GW - .015, u), lerp(-.035, .035, w)], 1, 1, g, 3);
      [1, -1].forEach(s => { K.rod([-GW + .13, 1.0, s * .09], [-GW + .13, 1.75, s * .09], .018, g, 3, 10); [1.0, 1.75].forEach(y => { K.ball([-GW + .13, y, s * .09], [.03, .03, .03], g, 3, 7); K.rod([-GW + .13, y, s * .03], [-GW + .13, y, s * .09], .012, g, 3, 8); }); }); });
    // the hall: side walls, vault, the far wall
    G.hall = part(K => { [-1, 1].forEach(s => K.surf((u, w) => [s * HX, lerp(0, 5, w), lerp(-.5, -26, u)], 1, 1, c.hall, 6, s > 0)); K.surf((u, w) => { const a = w * PI; return [-HX * Math.cos(a), 5 + 2.7 * Math.sin(a), lerp(-.5, -26, u)]; }, 1, 40, c.hall, 7, 1); K.surf((u, w) => [lerp(-HX, HX, u), lerp(0, 7.8, w), -26], 1, 1, c.hall, 6); [-1, 1].forEach(s => { K.box(s > 0 ? HX - .16 : -HX, s > 0 ? HX : -HX + .16, 4.9, 5.08, -26, -.5, g, 3); for (let z = -2; z > -26; z -= 3.4) { K.box(s > 0 ? HX - .1 : -HX, s > 0 ? HX : -HX + .1, 0, 4.9, z - .2, z + .2, c.wall2, 2); K.box(s > 0 ? HX - .14 : -HX, s > 0 ? HX : -HX + .14, 4.6, 4.75, z - .25, z + .25, g, 3); K.rod([s * (HX - .1), 2.5, z], [s * (HX - .26), 2.6, z], .02, g, 3); K.loft([s * (HX - .26), 0, z], [[.02, 2.55], [.06, 2.62], [.05, 2.66]], g, 3, 4, 10); K.loft([s * (HX - .26), 0, z], [[.03, 2.66], [.03, 2.86]], '#FFF3DC', 11, 1, 8); } }); });
    G.aisle = part(K => { K.surf((u, w) => [lerp(-.8, .8, w), .006, lerp(.45, -22.3, u)], 1, 1, c.aisle, 13, 1); });
    // the stage at the far end: steps, drapes, a round of flowers (instances), a settee
    G.kosha = part(K => { K.box(-3.4, 3.4, 0, .18, -26, -22.4, c.wall2, 2); K.box(-2.8, 2.8, .18, .34, -26, -22.9, c.wall2, 2); K.box(-3.42, 3.42, .15, .185, -26, -22.38, g, 3); K.box(-2.82, 2.82, .31, .345, -26, -22.88, g, 3);
      K.surf((u, w) => { const x = lerp(-3.3, 3.3, u); return [x, lerp(.34, 4.7, w), -25.5 + .07 * Math.sin(x * 11) + .03 * Math.sin(x * 23)]; }, 160, 1, c.drape, 12); for (let k = 0; k < 3; k++) K.surf((u, w) => { const x = lerp(-3.3 + k * 2.2, -1.1 + k * 2.2, u), q = Math.sin(u * PI); return [x, 4.75 - q * .42 * (1 - w * .55) - w * .55 * (.35 + .65 * q) - .03, -25.3 + .12 * q + .035 * Math.sin(w * 22 + u * 3)]; }, 20, 14, c.aisle2, 12);
      K.surf((u, w) => { const a = u * TAU, b = w * TAU, q = 1.86 + .05 * Math.cos(b); return [q * Math.cos(a), 2.26 + q * Math.sin(a), KZ + .05 * Math.sin(b)]; }, 90, 8, g, 3);
      const S = c.sofa; K.box(-.85, .85, .5, .74, -24.05, -23.35, S, 2); K.surf((u, w) => { const x = lerp(-.95, .95, u); return [x, lerp(.6, 1.28 + .22 * Math.cos(x * 1.65), w), -24.02 + .08 * Math.sin(w * 3) - .1 * w]; }, 24, 8, S, 5); [-1, 1].forEach(s => { K.ball([s * .95, .84, -23.75], [.09, .1, .36], S, 2, 8); K.box(s * .95 - .06, s * .95 + .06, .5, .84, -24.05, -23.45, S, 2); [-23.42, -24].forEach(z => K.rod([s * .85, .34, z], [s * .85, .52, z], .028, g, 3)); }); for (let i = 0; i < 24; i++) { const x = lerp(-.95, .95, i / 23), x2 = lerp(-.95, .95, (i + 1) / 23); if (i < 23) K.rod([x, 1.28 + .22 * Math.cos(x * 1.65), -24.1], [x2, 1.28 + .22 * Math.cos(x2 * 1.65), -24.1], .022, g, 3); } });
    G.table = part(K => { K.surf((u, w) => { const a = w * TAU, f = u < .4 ? 0 : (u - .4) / .6, R = u < .4 ? .86 * u / .4 : .86 + f * (.06 + .035 * Math.sin(a * 14)); return [R * Math.sin(a), .76 - f * .75, R * Math.cos(a)]; }, 10, 84, c.cloth, 5); K.loft([0, 0, 0], [[.12, .765], [.05, .79], [.018, .86], [.014, 1.3], [.05, 1.36], [.09, 1.38]], g, 3, 14, 12); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .5; K.loft([.36 * Math.cos(a), 0, .36 * Math.sin(a)], [[.035, .765], [.04, .775], [.036, .9]], '#FFFFFF', 2, 3, 8); K.loft([.36 * Math.cos(a), 0, .36 * Math.sin(a)], [[.018, .9], [.02, .925], [.004, .955]], '#FFE2A8', 11, 4, 6); K.loft([.64 * Math.cos(a), 0, .64 * Math.sin(a)], [[.13, .767], [.125, .772], [.002, .773]], c.plate || '#FFFFFF', 2, 2, 14); K.ring([.64 * Math.cos(a), .772, .64 * Math.sin(a)], .125, .005, g, 3, 16, 4); } });
    G.chair = part(K => { [[-.18, -.17], [.18, -.17], [-.18, .17], [.18, .17]].forEach(([x, z]) => K.rod([x * 1.08, 0, z * 1.1], [x, z > 0 ? .96 : .46, z * (z > 0 ? 1.12 : 1)], .014, g, 3, 5)); K.box(-.2, .2, .45, .5, -.19, .19, c.sofa, 2); [.93, .84, .62].forEach(y => K.rod([-.185, y, .19], [.185, y, .19], .012, g, 3, 5)); [-.09, 0, .09].forEach(x => K.rod([x, .5, .185], [x, .93, .19], .009, g, 3, 4)); });
    // tall glass lights with a candle, along the aisle
    G.light = part(K => { K.loft([0, 0, 0], [[.12, 0], [.12, .03], [.04, .06], [.03, .3], [.1, .34], [.11, .36]], g, 3, 10, 14); K.loft([0, 0, 0], [[.045, .36], [.045, .62]], '#FFF4DE', 11, 1, 10); K.loft([0, 0, 0], [[.012, .62], [.016, .65], [.003, .7]], '#FFD890', 11, 4, 6); [.36, .86].forEach(y => K.ring([0, y, 0], .105, .006, g, 3, 18, 4)); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; K.rod([.105 * Math.cos(a), .36, .105 * Math.sin(a)], [.105 * Math.cos(a), .86, .105 * Math.sin(a)], .003, g, 3, 3); } });
    // a chandelier: gold rings, candles and a stem; the crystals are instances
    G.chand = part(K => { [[1.05, 0], [.7, .5], [.36, .92]].forEach(([R, y], k) => { K.ring([0, y, 0], R, .022, g, 3, 60, 7); K.ring([0, y + .07, 0], R, .01, g, 3, 60, 5); const n = [14, 10, 6][k]; for (let i = 0; i < n; i++) { const a = i / n * TAU, x = R * Math.cos(a), z = R * Math.sin(a); K.loft([x, y, z], [[.008, .0], [.04, .05], [.045, .065], [.014, .075]], g, 3, 5, 7); K.loft([x, y, z], [[.013, .07], [.013, .18]], '#FFF6E6', 11, 1, 6); K.loft([x, y, z], [[.009, .18], [.017, .205], [.002, .26]], '#FFD890', 11, 4, 6); if (i % 2 === 0) K.rod([0, y + .16, 0], [x, y, z], .009, g, 3, 4); } }); K.loft([0, 0, 0], [[.02, -.35], [.06, -.2], [.03, 0], [.05, .3], [.025, .5], [.045, .85], [.02, 1.1], [.06, 1.3], [.015, 1.45], [.012, 3.4]], g, 3, 40, 10); });
    G.gem = part(K => { const Y = [1, .35, -1], R = [0, .52, 0]; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, b = (i + 1) / 6 * TAU, p = (a, k) => [R[k] * Math.cos(a), Y[k], R[k] * Math.sin(a)]; [[p(a, 1), p(b, 1), [0, 1, 0]], [p(b, 1), p(a, 1), [0, -1, 0]]].forEach(t => { const q = K.v.length / 12; t.forEach(x => K.v.push(...x, ...x, 1, 1, 1, 8, i / 6, 0)); K.ix.push(q, q + 1, q + 2); }); } });
    G.heart = part(K => { const F = r => .34 * Math.sqrt(Math.max(0, 1 - r * r)), at = (r, t, s) => { const h = heart(t < PI ? t : TAU - t); return [(t < PI ? 1 : -1) * h[0] * r, h[1] * r, s * F(r)]; }; [1, -1].forEach(s => K.surf((u, w) => at([0, .34, .68, .9, 1][Math.round(u * 4)] == null ? u : [0, .34, .68, .9, 1][Math.round(u * 4)], w * TAU, s), 4, 22, [1, .86, .88], 8, s > 0)); });
    // roses of sixteen petals, a small bloom for far away, and sprays of leaves
    const rose = (N, nu, nw) => part(K => { for (let k = 0; k < N; k++) { const q = k / (N - 1), az = k * 2.4, sp = lerp(1.7, .64, Math.pow(q, .7)), r0 = .03 + .3 * Math.pow(q, 1.15), H = .62 - .2 * q, fl = .05 + .62 * q * q, cur = .05 + .16 * q; K.surf((u, w) => { const x = (w - .5) * 2, e = 1 - .3 * Math.pow(Math.abs(x), 3), a = az + x * sp * Math.sin(Math.min(1, u * .75 + .28) * PI * .62) / .93, U = u * e, R = r0 * (.35 + .65 * Math.min(1, u * 2.2)) + fl * U * U * .8 + cur * Math.pow(u, 7) + .03 * x * x * q, y = H * Math.sin(U * 1.35) / .976 - cur * .75 * Math.pow(u, 8) - .16 * q; return [R * Math.cos(a), y, R * Math.sin(a)]; }, nu, nw, u => { const d = (N < 10 ? .62 + .38 * u : .5 + .5 * Math.pow(u, 1.2)) * (.8 + .24 * q); return [d, d * (1 - .1 * (1 - q)), d * (1 - .1 * (1 - q))]; }, 4); } });
    G.rose = rose(17, 5, 4); G.bud = rose(9, 3, 3);
    G.spray = part(K => { K.rod([0, 0, 0], [0, .85, .1], .012, c.leaf, 9, 4); for (let i = 0; i < 11; i++) { const s = i === 10 ? 0 : i % 2 ? 1 : -1, y = .1 + i * .08, L = .3 - i * .012, R = mul(rz(-s * .95), ry(r() * .8 - .4)), t = .75 + .4 * r(); K.surf((u, w) => { const p = app(R, [(w - .5) * .42 * L * Math.sin(Math.pow(u, .7) * PI), u * L, .12 * L * Math.sin(u * 3) - .5 * Math.abs(w - .5) * L * .3]); return [p[0], p[1] + y, p[2] + .1 * y]; }, 4, 2, u => lin(c.leaf).map(x => x * t * (.7 + .5 * u)), 9); } });
    // the plinth of the letters, the two rings on it
    G.plinth = part(K => { K.loft([0, 0, MZ], [[.82, 0], [.82, .06], [.74, .09], [.7, .12], [.7, .34], [.74, .37], [.76, .4], [.76, .42]], c.wall2, 2, 30, 64); K.loft([0, 0, MZ], [[.76, .42], [.002, .421]], c.wall2, 2, 2, 64); K.ring([0, .4, MZ], .765, .014, g, 3, 72, 6); K.ring([0, .07, MZ], .8, .014, g, 3, 72, 6);
      const tor = (o, R, Q) => { K.surf((u, w) => { const a = u * TAU, b = w * TAU, q = R + .013 * Math.cos(b), p = app(Q, [q * Math.cos(a), .026 * Math.sin(b), q * Math.sin(a)]); return p.map((x, i) => x + o[i]); }, 60, 10, g, 3); }; tor([.34, .56, MZ + .34], .125, mul(rz(.25), rx(1.35))); tor([.47, .537, MZ + .37], .112, mul(rz(-.9), rx(1.15))); });
    G.bit = part(K => K.surf((a, b) => { const q = (b - .5) * 2; return [a - .5, .2 * q * q * Math.sin(a * PI) + .08 * Math.sin(a * 3), q * .46 * Math.sin(Math.min(1, a * .88 + .12) * PI * .93)]; }, 5, 3, [1, 1, 1], 4));
    return G;
  }

  const COM = `#version 300 es
  precision highp float;
  uniform vec3 uCP, uKey, uAmb, uWarm, uGold; uniform mat3 uCR; uniform vec2 uF, uSh; uniform float uT, uLit, uMir, uOpen, uKi, uSk;
  ` + CN.PICK + CN.LIGHT + `
  const vec3 LD = normalize(vec3(-.5, .75, .7));
  vec4 proj(vec3 W){ vec3 q = (W - uCP) * uCR; return vec4(q.x * uF.x - uSh.x * q.z, q.y * uF.y - uSh.y * q.z, -1.0005 * q.z - .20005, -q.z); }
  vec3 outc(vec3 c){ vec3 h = .72 + .28 * (1. - exp(-(c - .72) / .28)); c = mix(c, h, step(.72, c)); return pow(max(c, 0.), vec3(1. / 2.2)); }
  float hash(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  float sb(vec3 d, vec3 c, vec3 u, vec2 h, float s){ float z = dot(d, c); if (z < .02) return 0.; vec3 v = cross(c, u); vec2 q = abs(vec2(dot(d, u), dot(d, v))) / z, e = 1. - smoothstep(h - s, h + s, q); return e.x * e.y; }
  // what gold sees: a bright soft room outside, warm lights inside
  vec3 env(vec3 d, float s, float ins){ vec3 c = mix(uAmb * .42, uAmb * .95 + .12, smoothstep(-.4, .8, d.y)); c *= .66 + .34 * smoothstep(-.25, .5, sin(d.x * 3.2 + d.y * 2.1 + .6)); c *= 1. - .62 * sb(d, normalize(vec3(.5, -.1, .85)), normalize(vec3(.85, 0., -.5)), vec2(.2, 1.2), .14 + s);
    c += (uKey + .5) * 1.5 * sb(d, normalize(vec3(-.45, .72, .55)), normalize(vec3(.78, .45, 0.)), vec2(.5, .3), .1 + s); c += (uKey + .3) * 1.1 * sb(d, normalize(vec3(.92, .2, .34)), normalize(vec3(-.34, 0., .92)), vec2(.09, 1.1), .07 + s); c += uWarm * uLit * 1.1 * smoothstep(.2, .95, -d.z);
    vec3 w = uWarm * (.35 + .5 * smoothstep(-.5, .9, d.y)) + uWarm * 1.5 * smoothstep(.6, .95, d.y) + uWarm * .9 * pow(max(0., sin(d.x * 6.) * sin(d.z * 7. + 1.)), 3.); return mix(c, w * uLit, ins); }
  float bay(float z){ return clamp(floor((-z - 1.8) / 6.8), 0., 2.); }
  // light at a point: outside a soft daylight and the glow that comes through the gate, inside the chandeliers and candles
  vec3 lit(vec3 W, vec3 n, float wrap){ float ins = smoothstep(.02, -.45, W.z); vec3 s = vec3(0., 2.5, -1.6) - W; float sl = dot(s, s); vec3 gl = uWarm * uLit * uOpen * 3.6 * max(dot(n, s * inversesqrt(sl)) * .8 + .2, 0.) / (1. + sl * .55);
    vec3 o = uAmb * (.74 + .26 * n.y) * Q(1., .8) + uKey * Q(1., 1.42 * SH) * clamp((dot(n, LD) + wrap) / (1. + wrap), 0., 1.) + gl; if (ins <= 0.) return o;
    float k = bay(W.z); vec3 L = vec3(0., ${f1x(CY + .3)}, -5.2 - 6.8 * k) - W; float l2 = dot(L, L); L *= inversesqrt(l2); vec3 i = uWarm * uLit * (Q(.5, .36) + .14 * n.y + Q(2., 2.9 * SH) * clamp((dot(n, L) + wrap) / (1. + wrap), 0., 1.) / (1. + l2 * .13)); return mix(o, i, ins); }
  // the highlight of the key light: the daylight in front of the gate, or the chandelier of each bay (the bays are alike, so one light and one shadow do for all)
  #ifdef CINE
  vec3 key(vec3 W, vec3 n, vec3 V, float ro, vec3 f0){ float ins = smoothstep(.02, -.45, W.z); if (uKi > .5) W.z += 6.8 * bay(W.z); vec3 l = uLP - W; float d2 = dot(l, l); l *= inversesqrt(d2); vec3 k = uKi < .5 ? uKey * 2.4 * (1. - ins) : uWarm * uLit * 5. / (1. + d2 * .13) * ins; return min(k * SH * ggx(n, V, l, ro, f0), vec3(1.5)); }
  #else
  vec3 key(vec3 W, vec3 n, vec3 V, float ro, vec3 f0){ return vec3(0.); }
  #endif
  `;
  const CAST = CN.SHADE + `
  #ifdef CINE
  float dark(vec3 W, vec3 n){ if (uMir < 0.) return 1.; if (uKi < .5) return W.z < -.5 ? 1. : shade(W, n); if (W.z > -.4) return 1.; W.z += 6.8 * bay(W.z); return mix(1., shade(W, n), uSk); }
  #endif
  `;
  const PANEL = `float bx(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
  // a raised moulding along d = 0: returns how far it tilts the wall and whether it is gilded
  vec2 mold(float d, float w){ float k = clamp(d / w, -1., 1.); return vec2(sin(k * 3.1416) * step(abs(d), w), step(abs(d), w * .42)); }`;
  const SRC = {
    mesh: [COM + `layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec3 c; layout(location=3) in float m; layout(location=4) in vec2 uv; layout(location=5) in vec4 iA; layout(location=6) in vec4 iB; layout(location=7) in vec4 iC;
  uniform mat3 uR; uniform vec3 uO; out vec3 W, N, C, L; out vec2 U; flat out float Mt; flat out vec4 Ic;
  void main(){ vec3 q = p, k = n; if (m > 3.5 && m < 4.5 && iB.w != 0.) { float s = sin(iB.w), c0 = cos(iB.w); mat3 Y = mat3(c0, 0., -s, 0., 1., 0., s, 0., c0); q = Y * q; k = Y * k; }
    float s1 = sin(iB.x), c1 = cos(iB.x), s2 = sin(iB.y), c2 = cos(iB.y), s3 = sin(iB.z), c3 = cos(iB.z); mat3 T = mat3(c1, 0., -s1, 0., 1., 0., s1, 0., c1) * mat3(1., 0., 0., 0., c2, s2, 0., -s2, c2) * mat3(c3, s3, 0., -s3, c3, 0., 0., 0., 1.);
    W = uR * (T * q * iA.w + iA.xyz) + uO; N = uR * (T * k); C = c * (m > 3.5 && m < 4.5 ? iC.rgb : vec3(1.)); L = p; Mt = m; U = uv; Ic = vec4(iA.xyz, iB.w); vec3 M = W; M.y *= uMir; gl_Position = proj(M); }`, COM + CAST + PANEL + `in vec3 W, N, C, L; in vec2 U; flat in float Mt; flat in vec4 Ic; out vec4 o;
  void main(){ vec3 CPm = vec3(uCP.x, uCP.y * uMir, uCP.z), V = normalize(CPm - W), n = normalize(N), c, P = W; float ins = smoothstep(.02, -.45, W.z);
    if (Mt > 7.5 && Mt < 8.5) n = normalize(cross(dFdx(W), dFdy(W))); if (dot(n, V) < 0.) n = -n; float nv = clamp(dot(n, V), 0., 1.), rim = pow(1. - nv, 3.);
    // what each material asks of the light; the light is worked out once below. wr wrap, es blur of the mirror, ro roughness, f0 strength of the highlight, gd gilding
    float wr = .35, es = .3, ro = .5, f0 = .035, gd = 0., x = 0.; vec2 q = vec2(0.); vec3 tl3 = vec3(0.);
    if (Mt < .5) { // pearl plaster with quiet gilded panels
      q = W.xy; float ax = abs(q.x); vec2 tl = vec2(0.); float fd = smoothstep(.05, .01, fwidth(q.x)); float cx = (floor((ax - 2.15) / 4.6) + .5) * 4.6 + 2.15; if (ax > 2.15) { vec2 p1 = vec2(ax - cx, q.y - 3.35), p2 = vec2(ax - cx, q.y - .52); float d1 = bx(p1, vec2(2.06, 2.2), .06), d2 = bx(p2, vec2(2.06, .3), .05), d = min(d1, d2); vec2 a = mold(d, .05), b = mold(d + .13, .018); vec2 e = normalize(vec2(dFdx(d), dFdy(d)) + 1e-6); tl = e * (a.x * .55 + b.x * .4) * fd; gd = max(a.y, b.y); }
      float d3 = q.y - .98; vec2 a3 = mold(d3, .045); tl.y += a3.x * .5 * step(2.02, ax); gd = max(gd, a3.y * step(2.02, ax)); n = normalize(n + vec3(tl, 0.)); gd *= .85 * fd; es = .12; ro = .4; }
    else if (Mt < 2.5) ro = .36; else if (Mt < 3.5) { wr = .3; es = .06; ro = .24; f0 = 1.; } else if (Mt < 4.5) { wr = .6; ro = .62; f0 = .025; } else if (Mt < 5.5) { wr = .5; ro = .75; f0 = .02; }
    else if (Mt < 6.5) { float z = abs(n.x) > .5 ? -W.z - 2. : W.x + 1.7, f = fract(z / 3.4) * 3.4 - 1.7; vec2 p = vec2(f, W.y - 1.); float d = p.y < 2. ? max(abs(p.x) - 1., -p.y) : length(p - vec2(0., 2.)) - 1.; vec2 a = mold(d, .05), b = mold(d + .16, .02); tl3.y = a.x * .5; gd = max(a.y, b.y) * .9; x = step(d, 0.); q = p; wr = .5; es = .1; }
    else if (Mt < 7.5) { float z = -W.z - 2., f = fract(z / 3.4) * 3.4 - 1.7, u = U.y * 8., g = fract(u) - .5, d = bx(vec2(f, g * 1.9), vec2(1.45, .78), .05); gd = mold(d, .04).y * .8; x = step(d, 0.); wr = .7; es = .2; }
    else if (Mt < 8.5) es = .03; else if (Mt < 9.5) { wr = .45; ro = .42; f0 = .04; }
    else if (Mt < 10.5) { q = vec2(L.x + ${f1x(GW / 2)}, L.y); float d1 = bx(q - vec2(0., .62), vec2(.5, .42), .04), d2 = bx(q - vec2(0., 2.05), vec2(.5, .82), .04), x0 = L.x + ${f1x(GW)}, d3 = max(length(vec2(x0, L.y - 3.)) - 1.24, max(.2 - x0, 3.06 - L.y)), d = min(min(d1, d2), d3); vec2 e = normalize(vec2(dFdx(d), dFdy(d)) + 1e-6), a = mold(d, .045), b = mold(d + .12, .016); n = normalize(n + vec3(e * (a.x * .5 + b.x * .35), 0.)); x = x0; gd = max(a.y, b.y) * .9; P.z = mix(.2, W.z, uOpen); wr = .4; es = .14; ro = .34; }
    else if (Mt > 12.5) wr = .5;
  #ifdef CINE
    if (Mt < 6.5 || (Mt > 8.5 && Mt < 10.5) || Mt > 11.5) SH = dark(P, n);
  #endif
    vec3 R = reflect(-V, normalize(n + tl3)), li = lit(P, n, wr), ev = env(R, es, ins), ky = key(P, n, V, ro, vec3(f0));
    if (Mt < .5) { c = C * li; float pr = noise(W.xy * 1.3) * .6 + noise(W.xy * 3.7) * .4; c *= .97 + .06 * pr; c += (.5 + .5 * cos(6.283 * (vec3(0., .33, .67) + pr * .7 + nv * .6))) * .022 * C * C + ky; c = mix(c, ev * uGold * Q(1., 1.2), gd); c *= 1. - Q(.3, .16) * smoothstep(.75, .0, length(max(vec2(abs(q.x) - 1.75, q.y - 3.), vec2(0., -3.))) - .28) * step(abs(q.x), 4.); }
    else if (Mt < 2.5) { c = C * li + ev * (.03 + .16 * rim) + ky; }
    else if (Mt < 3.5) { c = Q(ev * mix(C, vec3(1., .96, .9), pow(1. - nv, 5.)) * 1.12 + C * li * .14, ev * envB(C, nv, .2) * 1.3 + C * (li * .14 + ky)); }
    else if (Mt < 4.5) { c = C * li * 1.06; c += C * max(dot(-n, LD), 0.) * uKey * .16 * (1. - ins) + C * rim * uAmb * .25 + ky + C * uWarm * uLit * ins * Q(0., .34 * (1. - .5 * SH)); }
    else if (Mt < 5.5) { c = C * li; c += C * rim * uWarm * uLit * .12 * ins + ky; }
    else if (Mt < 6.5) { c = C * li; c *= mix(1., .86 + .34 * smoothstep(0., 2.6, q.y), x); c = mix(c, ev * uGold * Q(1., 1.2), gd); float sc = length(vec2(abs(q.x) - 1.7, W.y - 2.9)); c += uWarm * uLit * C * .9 * exp(-sc * sc * 1.8); }
    else if (Mt < 7.5) { c = C * li * (.82 + .18 * x); c = mix(c, ev * uGold, gd); vec2 m = vec2(W.x, W.z + 5.2 + 6.8 * bay(W.z)); float ml = length(m); c += uWarm * uLit * C * .55 * exp(-ml * ml * .22) * (.75 + .25 * sin(atan(m.y, m.x) * 14.)); }
    else if (Mt < 8.5) { // cut crystal: each facet throws back a different lamp
      vec3 T = refract(-V, n, .66); float ph = dot(Ic.xyz, vec3(7.1, 3.3, 5.7)); vec3 k = vec3(17., 23., 13.); vec3 s = vec3(sin(dot(T, k) + ph), sin(dot(T, k * 1.03) + ph + .25), sin(dot(T, k * 1.06) + ph + .5)); c = C * (uWarm * uLit * .55 + uAmb * .35) * (.35 + .65 * (s * .5 + .5)); c += pow(max(s, 0.), vec3(10.)) * (uWarm * .9 + .5) * 1.3; float tw = pow(max(0., sin(dot(R, vec3(19., 11., 23.)) + ph * 3. + uT * .8)), 18.); c += vec3(2.4, 2.2, 1.9) * tw * Q(1., 1.5); c += ev * (.12 + .7 * pow(1. - nv, 4.)); }
    else if (Mt < 9.5) { c = C * li + C * max(dot(-n, LD), 0.) * uKey * .35 * (1. - ins); c += ev * .035 + ky; }
    else if (Mt < 10.5) { c = C * li + ev * .06 * (C + .1) + ky; c = mix(c, ev * uGold * Q(1., 1.2), gd); c += uWarm * uLit * 1.6 * exp(-x * 60.) * (1. - uOpen); }
    else if (Mt < 11.5) c = C * (uWarm * .6 + .6) * (.5 + .9 * uLit) * Q(1., 1.7);
    else if (Mt < 12.5) { c = C * li * 1.05; c += uWarm * uLit * C * .2 * exp(-length(vec2(W.x, W.y - 2.2)) * .55); }
    else { float e = abs(W.x) / .8, w = .5 + .5 * sin(W.x * 240.) * smoothstep(.02, .004, fwidth(W.x)); c = C * li * (.93 + .07 * w); float b = abs(e - .86); c = mix(c, uGold * li * .9, smoothstep(.03, .015, b)); q = vec2(W.x, W.z) * 5.5; vec2 i = floor(q), f = fract(q) - .5 - (vec2(hash(i), hash(i + 5.)) - .5) * .5; float a = hash(i + 9.) * 6.28; f = mat2(cos(a), sin(a), -sin(a), cos(a)) * f; float pt = step(.45 - .3 * e, hash(i + 3.)) * smoothstep(.3, .25, length(f * vec2(1., 1.6))); c = mix(c, mix(vec3(.95, .55, .58), vec3(1., .9, .88), hash(i + 2.)) * li, pt * smoothstep(.02, .006, fwidth(W.x)) * .9); }
    float ds = length(CPm - W); c = mix(c, uWarm * uLit * .8, ins * (1. - exp(-max(ds - 8., 0.) * .012))); o = Q(vec4(outc(c), 1.), vec4(clamp(c, 0., 12.), ds)); }`],
    // the polished floor, drawn over the mirrored room
    floor: [COM + `out vec3 W; void main(){ vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1); W = vec3(mix(-16., 16., q.x), 0., mix(-26., 24., q.y)); gl_Position = proj(W); }`, COM + CAST + `in vec3 W; out vec4 o; uniform vec3 uFl;
    void main(){ vec3 V = normalize(uCP - W); float ins = smoothstep(.02, -.45, W.z), fr = pow(1. - max(V.y, 0.), 4.); vec2 p = W.xz; float v = noise(p * .9 + noise(p * 1.7) * 1.6), m = smoothstep(.06, .0, abs(v - .5)) * .5 + noise(p * 3.) * .12; vec3 c = uFl * (1. - .13 * m); vec2 t = abs(fract(p / 1.5) - .5); float fw = fwidth(p.x) / 1.5; c *= 1. - .1 * smoothstep(.496 - fw, .5, max(t.x, t.y)) * smoothstep(.1, .02, fw);
  #ifdef CINE
      SH = dark(W, vec3(0., 1., 0.));
  #endif
      vec3 l = lit(W + vec3(0., .01, 0.), vec3(0., 1., 0.), .4); if (W.z > 0.) { float xh = W.x * 6. / (W.z + 6.), pe = .06 + W.z * .07; l += uWarm * uLit * uOpen * .95 * smoothstep(1.45 + pe, 1.45 - pe, abs(xh)) * exp(-W.z * .2); l *= 1. - .34 * exp(-W.z * 1.5) * step(1.45, abs(W.x)); }
      float sh = 1.; sh *= 1. - Q(.6, .3) * smoothstep(1.25, .6, length((p - vec2(.12, ${f1x(MZ + .06)})) * vec2(1., 1.15))); sh *= 1. - Q(.5, .28) * smoothstep(1.1, .2, length((vec2(abs(p.x), p.y) - vec2(2.15, .35)) * vec2(.8, 1.2)));
      if (W.z < -1.) { float k = clamp(round((-W.z - 3.6) / 3.4), 0., 5.); vec2 q = vec2(abs(p.x) - 3.45, p.y + 3.6 + 3.4 * k); sh *= 1. - Q(.62, mix(.55, .22, uSk)) * smoothstep(1.5, .8, length(q)); float j = clamp(round((-W.z - 1.6) / 2.3), 0., 8.); sh *= 1. - .4 * smoothstep(.34, .1, length(vec2(abs(p.x) - 1.12, p.y + 1.6 + 2.3 * j))); }
      c *= l * sh; c += key(W, vec3(0., 1., 0.), V, .26, vec3(.04)); c = mix(c, uWarm * uLit * .8, ins * (1. - exp(-max(length(uCP - W) - 8., 0.) * .012))); float a = mix(.86, .42, fr) - .1 * ins; o = vec4(Q(outc(c), clamp(c, 0., 12.)) * a, a); }`],
    // the two letters: layers cut from a distance field, so they have a real thickness and round edges
    mono: [COM + `uniform mat3 uR; uniform vec3 uO; uniform float uLt, uS; out vec3 W; out vec2 U; out float Z; flat out mat3 R; void main(){ vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1) - .5; Z = float(gl_InstanceID) / 31. * 2. - 1.; U = vec2((q.x + .5) * .5 + .5 * uLt, q.y + .5); W = uR * (vec3(q * uS, Z * .062)) + uO; R = uR; vec3 M = W; M.y *= uMir; gl_Position = proj(M); }`, COM + `in vec3 W; in vec2 U; in float Z; flat in mat3 R; out vec4 o; uniform sampler2D uTx; void main(){ float s = (texture(uTx, U).r - .5) * 2.; float b = clamp((abs(Z) - .35) / .65, 0., 1.), th = .16 * (1. - sqrt(1. - b * b * .98)); if (s < th) discard; vec2 e = vec2(3. / 512., 3. / 256.), g = vec2(texture(uTx, U + vec2(e.x, 0.)).r - texture(uTx, U - vec2(e.x, 0.)).r, texture(uTx, U + vec2(0., e.y)).r - texture(uTx, U - vec2(0., e.y)).r); float gl = length(g); g = gl > .004 ? g / gl : vec2(0.); float k = max(clamp(1. - s / .18, 0., 1.), .55 * clamp(1. - s / .8, 0., 1.)); vec3 n = normalize(R * vec3(-g * k, sign(Z) * sqrt(max(1. - k * k, .02)))); vec3 V = normalize(vec3(uCP.x, uCP.y * uMir, uCP.z) - W); if (dot(n, V) < 0.) n = normalize(n - 1.9 * dot(n, V) * V); float nv = clamp(dot(n, V), 0., 1.); vec3 GD = U.x > .5 ? uGold : mix(uGold, vec3(.80, .30, .24), .5); vec3 c = env(reflect(-V, n), .09, 0.) * mix(GD, vec3(1., .96, .9), pow(1. - nv, 5.)) * Q(1.2, 1.25) + GD * (lit(W, n, .3) * .2 + key(W, n, V, .2, vec3(1.))); o = Q(vec4(outc(c), 1.), vec4(clamp(c, 0., 12.), length(vec3(uCP.x, uCP.y * uMir, uCP.z) - W))); }`],
    glow: [COM + `layout(location=0) in vec4 iP; layout(location=1) in vec4 iC; out vec2 v; out vec3 c; void main(){ v = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; vec4 q = proj(iP.xyz); q.xy += v * iP.w * uF; c = iC.rgb * iC.a * smoothstep(.15, .9, q.w); gl_Position = q; }`, `#version 300 es
    precision highp float; in vec2 v; in vec3 c; out vec4 o; void main(){ float r = length(v), a = pow(max(0., 1. - r), 2.4); if (a < .004) discard; o = vec4(c * a, 0.); }`]
  };

  // for the film camera: what the key light sees (the parts, the two letters), and the distance to the floor
  const FILM = { sh: CN.CAST, shm: [`#version 300 es
  precision highp float; uniform mat3 uR; uniform vec3 uO; uniform float uLt, uS; uniform mat4 uLM; out vec2 U; out float Z; void main(){ vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1) - .5; Z = float(gl_InstanceID) / 31. * 2. - 1.; U = vec2((q.x + .5) * .5 + .5 * uLt, q.y + .5); gl_Position = uLM * vec4(uR * vec3(q * uS, Z * .062) + uO, 1.); }`, `#version 300 es
  precision highp float; in vec2 U; in float Z; uniform sampler2D uTx; void main(){ if (texture(uTx, U).r < .5) discard; }`],
    far: [SRC.floor[0], `#version 300 es
  precision highp float; in vec3 W; out vec4 o; uniform vec3 uCP; void main(){ o = vec4(0., 0., 0., length(uCP - W)); }`] };
  const KEYS = [{ at: [-6, 10.6, 9.2], to: [.1, 2.05, .6], tan: .31, near: 5, far: 20, size: .34 }, { at: [0, CY + .3, CH[0]], to: [0, 0, CH[0]], tan: 1.4, near: .8, far: 6, size: .17 }];

  function theme(tpl) {
    const L = tpl.lux.gate, c = Object.assign({ gold: '#EDBE70', wall: '#F6EFE2', wall2: '#FBF6EC', door: '#FAF4E8', hall: '#F4E3C8', cloth: '#FFFBF4', aisle: '#E9A5AE', aisle2: '#F6D5D2', drape: '#FBEFE6', sofa: '#F7E8DC', leaf: '#7E9B6A', floor: '#EFE6D8' }, L.c);
    return { c, gold: lin(c.gold), floor: lin(c.floor), key: L.key || [.66, .63, .58], amb: L.amb || [.72, .71, .7], warm: L.warm || [1.06, .87, .67], rose: (L.rose || ['#FFFDF8', '#FCE4E0', '#F4B3BA', '#FFF3EA', '#EFA0AC']).map(lin), pet: (L.pet || ['#F6B7BE', '#FFE9E4', '#FFFAF4']).map(lin) };
  }
  // the first letter of each name as a distance field: 256 x 256 each, side by side, 0.5 on the outline
  function mono(names, font, latin) {
    const N = 256, out = new Uint8Array(N * 2 * N * 4), c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d', { willReadFrequently: true }), L = names.split(' & ').map(x => [...x.trim()][0] || '').filter(Boolean);
    const edt = f => { const d = new Float32Array(N * N), v = new Int32Array(N), z = new Float32Array(N + 1), h = new Float32Array(N), one = (get, set) => { for (let i = 0; i < N; i++) h[i] = get(i); let k = 0; v[0] = 0; z[0] = -1e9; z[1] = 1e9; for (let q = 1; q < N; q++) { let s; do { const p = v[k]; s = (h[q] + q * q - h[p] - p * p) / (2 * (q - p)); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = 1e9; } k = 0; for (let q = 0; q < N; q++) { while (z[k + 1] < q) k++; set(q, (q - v[k]) ** 2 + h[v[k]]); } }; for (let i = 0; i < N * N; i++) d[i] = f(i) ? 0 : 1e6; for (let x = 0; x < N; x++) one(y => d[y * N + x], (y, w) => { d[y * N + x] = w; }); for (let y = 0; y < N; y++) one(x => d[y * N + x], (x, w) => { d[y * N + x] = w; }); return d; };
    const wd = []; L.slice(0, 2).forEach((t, i) => { if (latin) t = t.toUpperCase(); g.clearRect(0, 0, N, N); g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.direction = 'ltr'; let z = 200; g.font = `${z}px "${font}", serif`; let m = g.measureText(t), w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent; z *= Math.min(196 / Math.max(w, 1), 206 / Math.max(h, 1)); g.font = `${z}px "${font}", serif`; m = g.measureText(t); w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight; h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent; wd[i] = (w + 7) / N; const X = (N - w) / 2 + m.actualBoundingBoxLeft, Y = (N - h) / 2 + m.actualBoundingBoxAscent; g.fillStyle = g.strokeStyle = '#000'; g.lineJoin = 'round'; g.lineWidth = 7; g.strokeText(t, X, Y); g.fillText(t, X, Y);
      const A = g.getImageData(0, 0, N, N).data, inn = edt(j => A[j * 4 + 3] < 128), ex = edt(j => A[j * 4 + 3] >= 128); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const j = y * N + x, a = A[j * 4 + 3] / 255, s = a > .02 && a < .98 ? a - .5 : a > .5 ? Math.sqrt(inn[j]) - .5 : .5 - Math.sqrt(ex[j]); out[((N - 1 - y) * N * 2 + x + i * N) * 4] = clamp(127.5 + s * 6.4, 0, 255); } });
    return { data: out, n: Math.min(2, L.length), latin, wd };
  }

  // create(host, {theme, mono(), tick}) draws the gate and the hall.
  // o.tick(S, now, {asp}) sets S.cam { x, y, z, yaw, pitch, dist, hv, sx, sy }, S.open (the doors), S.lit (the lights in the hall),
  //   S.mono (the letters have risen), S.joy(k): petals blow out of the gate, or down from the ceiling inside.
  function create(host, o) {
    const th = o.theme, S = { cam: { x: 0, y: 2.4, z: 0, yaw: 0, pitch: .04, dist: 17, hv: .3, sx: 0, sy: -.25 }, open: 1, lit: 1, mono: 1, E: 0, bu: 9, joy(k) { S.E = Math.min(1.3, k || 1); if (S.bu > 1.6) S.bu = 0; } };
    let gl, PR, G, TX, MN, RG = null, last = 0, nf = 0; const BUF = {}, r = rnd(17), N1 = 70, N2 = 34, NB = N1 + N2, BT = Array.from({ length: NB }, () => [r(), r(), r(), r(), r()]), CAN = [];
    function init(g, programs) {
      gl = g; PR = programs; RG = o.plain ? null : CN.rig(gl, Object.assign({ mesh: SRC.mesh, floor: SRC.floor, mono: SRC.mono }, FILM)); G = build(th); Object.keys(G).forEach(k => { G[k] = SC.upload(gl, G[k], [3, 3, 3, 1, 2]); });
      const par = (k, v) => gl.texParameteri(gl.TEXTURE_2D, k, v); MN = o.mono ? o.mono() : { n: 0 }; TX = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TX); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 512, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, MN.data || new Uint8Array(512 * 256 * 4)); par(gl.TEXTURE_MIN_FILTER, gl.LINEAR); par(gl.TEXTURE_MAG_FILTER, gl.LINEAR); par(gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); par(gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      // instances of one part; an array of sets when the same part is drawn in several groups
      const inst = (k, name, data, n) => { const va = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, G[k].vb); [3, 3, 3, 1, 2].reduce((at, s, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, s, gl.FLOAT, false, 48, at); return at + s * 4; }, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, G[k].ib); gl.bindBuffer(gl.ARRAY_BUFFER, b); const a = data ? new Float32Array([].concat(...data)) : new Float32Array(n * 12); gl.bufferData(gl.ARRAY_BUFFER, a, data ? gl.STATIC_DRAW : gl.DYNAMIC_DRAW); [5, 6, 7].forEach((l, i) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 48, i * 16); gl.vertexAttribDivisor(l, 1); }); gl.bindVertexArray(null); BUF[name] = { va, b, a, n: a.length / 12, c: G[k].n }; };
      ['rose', 'bud', 'spray', 'table', 'chair', 'light', 'chand', 'gem', 'bit'].forEach(k => { gl.bindVertexArray(G[k].va); G[k].vb = gl.getVertexAttrib(0, gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING); G[k].ib = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING); }); gl.bindVertexArray(null);
      const q = rnd(47), R = [], B = [], L = [], pick = w => th.rose[Math.min(th.rose.length - 1, Math.floor(Math.pow(q(), w) * th.rose.length))], W1 = [1, 1, 1, 1];
      // the garland: full on the left shoulder and over the top, thinning down the right, with two heaps on the floor
      const bloom = (A, x, y, z, s, out, up, tilt) => { const t = pick(1), l = .9 + .16 * q(); A.push([x, y, z, s, out, tilt, up, 1 + q() * 6, t[0] * l, t[1] * l, t[2] * l, 1]); };
      for (let i = 0; i < 250; i++) { const t = q(), p = gate(t), top = sm(.26, .42, t) * sm(1.02, .6, t), left = sm(.62, .2, t), d = .3 + .7 * Math.max(top, left * .8); if (q() > d) { i--; if (q() < .03) i++; continue; } const w = .12 + .3 * d, o1 = .19 + (q() - .5) * 2 * w, s = (.13 + .15 * Math.pow(q(), 1.6)) * (.75 + .4 * d), z = .1 + .24 * d * (1 - Math.abs(o1 - .19) / w) + .05 * q(); if (o1 < -.02 && q() < .6) continue; bloom(R, p[0] + p[2] * o1, Math.max(.1, p[1] + p[3] * o1), z, s, (p[2] * (o1 - .19) / w) * .9, 0, PI / 2 - p[3] * (o1 - .19) / w * .9 + (q() - .5) * .5); }
      [-1, 1].forEach(s => { for (let i = 0; i < 34; i++) { const a = q() * PI, d = Math.sqrt(q()), h = Math.pow(q(), 1.3) * (s < 0 ? 1.15 : .8) * (1 - d * .6); bloom(R, s * 2 + Math.cos(a) * d * .55, .12 + h, .12 + Math.sin(a) * d * .5 + .1, .15 + .13 * q(), (Math.cos(a) * d) * .9, 0, .4 + 1.1 * d); } });
      for (let i = 0; i < 190; i++) { const t = q(), p = gate(t), o1 = .2 + (q() - .3) * .5, a = Math.atan2(p[2], p[3]) + (q() - .5) * 2.6; L.push([p[0] + p[2] * o1, Math.max(.05, p[1] + p[3] * o1), .06 + .14 * q(), .42 + .34 * q(), 0, .35 + .5 * q(), -a, 0, ...W1]); } [-1, 1].forEach(s => { for (let i = 0; i < 22; i++) { const a = (q() - .5) * 2.4; L.push([s * 2 + (q() - .5) * .7, .05 + q() * .5, .25 + .3 * q(), .6 + .3 * q(), 0, .3 + .6 * q(), -a, 0, ...W1]); } });
      for (let i = 0; i < 150; i++) { const a = -.5 * PI + (q() - .5) * 1.75 * PI + PI, k = 1.86 + (q() - .5) * .42, s = .2 + .16 * q(); bloom(i % 3 ? B : R, k * Math.cos(a + PI / 2) * 1, 2.26 + k * Math.sin(a + PI / 2), KZ + .1 + .2 * q(), s, 0, 0, PI / 2 + (q() - .5)); if (i % 3 === 0) { const b = a + PI / 2; L.push([1.86 * Math.cos(b), 2.26 + 1.86 * Math.sin(b), KZ + .1, .6, 0, .4, b - PI / 2 + (q() - .5) * 2, 0, ...W1]); } }
      const T = [], C = [], I = []; TB.forEach(z => [-1, 1].forEach(s => { T.push([s * 3.45, 0, z, 1, q() * 6, 0, 0, 0, ...W1]); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .2; C.push([s * 3.45 + 1.22 * Math.cos(a), 0, z + 1.22 * Math.sin(a), 1, PI / 2 - a, 0, 0, 0, ...W1]); } for (let i = 0; i < 24; i++) { const y = 1 - i / 23 * 1.75, h = Math.sqrt(1 - Math.min(1, y * y)), a = i * 2.4; bloom(B, s * 3.45 + .24 * h * Math.cos(a), 1.5 + .2 * y, z + .24 * h * Math.sin(a), .2 + .06 * q(), PI / 2 - a, 0, Math.acos(clamp(y, -1, 1))); } CAN.push([s * 3.45, .98, z, .95]); })); const nt = B.length;
      for (let i = 0; i < 9; i++) [-1, 1].forEach(s => { const z = -1.6 - 2.3 * i; I.push([s * 1.12, 0, z, 1, 0, 0, 0, 0, ...W1]); CAN.push([s * 1.12, .68, z, .42]); for (let j = 0; j < 7; j++) { const a = j / 7 * TAU; bloom(B, s * 1.12 + .17 * Math.cos(a), .09, z + .17 * Math.sin(a), .17 + .05 * q(), PI / 2 - a, 0, .7); } });
      for (let i = 0; i < 7; i++) [-1, 1].forEach(s => CAN.push([s * (HX - .26), 2.9, -2 - 3.4 * i, .9]));
      // the crystals of one chandelier, three times over
      const D = [], add = (x, y, z, s, sy) => CH.forEach(c0 => D.push([x, CY + y, c0 + z, s, q() * 6, 0, 0, 0, ...W1])); [[1.05, 0, 44], [.7, .5, 30], [.36, .92, 16]].forEach(([R0, y, n]) => { for (let i = 0; i < n; i++) { const a = i / n * TAU; add(R0 * Math.cos(a), y - .09, R0 * Math.sin(a), .058); if (i % 2) add(R0 * Math.cos(a), y - .2, R0 * Math.sin(a), .04); } }); [[.36, .92, .7, .5, 12], [.7, .5, 1.05, 0, 16], [.08, 1.35, .36, .92, 8]].forEach(([a0, y0, a1, y1, n]) => { for (let i = 0; i < n; i++) for (let j = 1; j < 7; j++) { const t = j / 7, a = (i + .5) / n * TAU, R0 = lerp(a0, a1, t) - .07 * Math.sin(t * PI); add(R0 * Math.cos(a), lerp(y0, y1, t) - .12 * Math.sin(t * PI), R0 * Math.sin(a), .026); } }); for (let k = 0; k < 5; k++) { const R0 = .95 * Math.cos(k / 5 * PI / 2), n = Math.round(30 * R0) + 4; for (let i = 0; i < n; i++) { const a = (i + k * .5) / n * TAU; add(R0 * Math.cos(a), -.14 - .62 * Math.sin(k / 5 * PI / 2), R0 * Math.sin(a), .044); } } add(0, -.92, 0, .12);
      [R, L].forEach(a => a.sort((x, y) => x[2] - y[2])); inst('rose', 'rose', R); inst('bud', 'bud', B); inst('bud', 'cast', R); inst('spray', 'spray', L); inst('table', 'table', T); inst('chair', 'chair', C); inst('light', 'light', I); inst('chand', 'chand', CH.map(z => [0, CY, z, 1, 0, 0, 0, 0, ...W1])); inst('gem', 'gem', D); inst('bit', 'bit', null, NB); BUF.rose.far = R.filter(x => x[2] < -1).length; BUF.spray.far = L.filter(x => x[2] < -1).length; BUF.bud.tables = nt;
      const va = gl.createVertexArray(), b = gl.createBuffer(), n = CAN.length + 60; gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, n * 32, gl.DYNAMIC_DRAW); [0, 1].forEach(l => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 32, l * 16); gl.vertexAttribDivisor(l, 1); }); gl.bindVertexArray(null); BUF.glow = { va, b, n, a: new Float32Array(n * 8) }; BUF.nv = gl.createVertexArray();
    }
    const ID = rz(0), O0 = [0, 0, 0];
    function draw(now, v) {
      if (!(RG && RG.state < 2 && RG.ready())) return paint(now, v, false);
      if (RG.fresh) { paint(now, v, false); RG.keep(v.W, v.H); }
      paint(now, v, true);
    }
    function paint(now, { W, H, px, py, rm }, film) {
      const t = rm ? 5 : now / 1000, dt = Math.min(.05, last ? now / 1000 - last : .016), asp = W / H; last = now / 1000; if (o.tick) o.tick(S, now, { asp });
      const c = S.cam, CR = mul(ry(c.yaw + px * .07), rx(-(c.pitch + py * .025))), off = app(CR, [0, 0, c.dist]), CP = [c.x + off[0], Math.max(.25, c.y + off[1]), c.z + off[2]], fy = 1 / c.hv; S.E = Math.max(0, S.E - dt * .5); S.bu += dt;
      const inside = CP[2] < 1, fl = rm ? 1 : .97 + .03 * Math.sin(t * 7) * Math.sin(t * 4.3), lit = S.lit * fl * (1 + S.E * .12), WM = th.warm;
      let ng = 0; const GL = BUF.glow.a, glow = (x, y, z, s, col, k) => { if (ng < BUF.glow.n && k > .004) GL.set([x, y, z, s, col[0], col[1], col[2], film ? k * .72 : k], ng++ * 8); };
      const see = S.open > .02 || inside; if (see) { CAN.forEach((q, i) => glow(q[0], q[1], q[2], q[3] * .6, [1, .66, .34], lit * .3 * (.85 + .15 * Math.sin(t * 5 + i * 2)))); CH.forEach(z => { glow(0, CY + .2, z, 1.7, [1, .78, .52], lit * .2); glow(0, CY - .1, z, 3.6, [1, .76, .54], lit * .06); }); glow(0, 2.2, KZ, 3, [1, .76, .6], lit * .07); }
      if (!inside) glow(0, 2.3, .3, 3.1, WM, lit * .1 * S.open); // the light that spills out of the gate
      for (let i = 0; i < 26; i++) { const a = i * 2.399, z = inside ? CP[2] - 2 - (i % 9) * .8 : .4 + ((i * .37 + t * .05) % 1) * 4, k = .5 * Math.pow(.5 + .5 * Math.sin(t * 1.1 + i * 4), 4); glow(Math.cos(a) * (.4 + (i % 7) * .28), .4 + ((i * .61 + t * .02) % 1) * 3.6, z, .035, [1, .84, .56], k * S.open * lit); }
      const put = (i, v) => BUF.bit.a.set(v, i * 12), PO = inside ? [c.x, 3.6, CP[2] - 4] : [0, 1.9, .2];
      BT.forEach((q, i) => { const tint = th.pet[i % 3]; let P, s, a1, a2, a3;
        if (i < N1) { const u = S.bu - q[4] * .5, live = u > 0 && u < 5 && !rm, w = Math.max(0, u), a = q[0] * TAU, dr = (1 - Math.exp(-w * 1.2)) / 1.2; P = inside ? [PO[0] + (q[0] * 2 - 1) * 1.6 + .2 * Math.sin(w * 2 + i), PO[1] - w * (.5 + .35 * q[1]), PO[2] - 1 + q[2] * 3] : [Math.cos(a) * (.5 + 1.1 * q[1] * dr), PO[1] + Math.sin(a) * 1.3 + (.5 * q[3]) * dr - .16 * w * w, .1 + (1.6 + 3 * q[2]) * dr]; s = live ? (.055 + .04 * q[3]) * Math.min(1, u * 5) * Math.min(1, 5 - u) : 0; a1 = i + w * 2; a2 = Math.sin(w * 3 + i) * 1.4; a3 = Math.cos(w * 2.4 + i); if (P[1] < .02) { P[1] = .02; a2 = a3 = 0; } }
        else { const y = ((q[1] * 5 - t * (.16 + .12 * q[2])) % 5 + 5) % 5, k = inside ? 1 : 1.25; P = [(inside ? c.x : 0) + (q[0] * 2 - 1) * 2.4 * k + .2 * Math.sin(t * .5 + i), y, (inside ? CP[2] - 1.5 - q[3] * 6 : .5 + q[3] * 3.5)]; s = .045 + .03 * q[4]; a1 = t * .6 + i; a2 = t * .8 + i * 2; a3 = t * .5 + i * 3; }
        put(i, [...P, s, a1, a2, a3, 0, ...tint, 1]); });
      gl.bindBuffer(gl.ARRAY_BUFFER, BUF.bit.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, BUF.bit.a); gl.bindBuffer(gl.ARRAY_BUFFER, BUF.glow.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, GL);

      const FZ = film && RG.size(W, H); if (film && !FZ) return paint(now, { W, H, px, py, rm }, false); if (film) [W, H] = FZ;
      const use = k => { const { p, u } = film && RG.PR[k] || PR[k]; gl.useProgram(p); const f3 = (n, v) => u[n] && gl.uniform3fv(u[n], v), f1 = (n, v) => u[n] && gl.uniform1f(u[n], v); f3('uCP', CP); if (u.uCR) gl.uniformMatrix3fv(u.uCR, false, CR); if (u.uF) gl.uniform2f(u.uF, fy / asp, fy); if (u.uSh) gl.uniform2f(u.uSh, c.sx, c.sy); f1('uT', t % 4000); f3('uKey', th.key); f3('uAmb', th.amb); f3('uWarm', WM); f3('uGold', th.gold); f3('uFl', th.floor); f1('uLit', lit); f1('uMir', 1); f1('uOpen', S.open); if (film) { f1('uKi', inside ? 1 : 0); f1('uSk', inside ? sm(.9, -2.5, CP[2]) : 0); RG.uniforms(u); } return u; };
      const one = (u, k, R = ID, O = O0, s = 1) => { gl.uniformMatrix3fv(u.uR, false, R); gl.uniform3fv(u.uO, O); gl.vertexAttrib4f(5, 0, 0, 0, s); gl.vertexAttrib4f(6, 0, 0, 0, 0); gl.vertexAttrib4f(7, 1, 1, 1, 1); gl.bindVertexArray(G[k].va); gl.drawElements(gl.TRIANGLES, G[k].n, gl.UNSIGNED_SHORT, 0); };
      const many = (u, k, n) => { gl.uniformMatrix3fv(u.uR, false, ID); gl.uniform3fv(u.uO, O0); gl.bindVertexArray(BUF[k].va); gl.drawElementsInstanced(gl.TRIANGLES, BUF[k].c, gl.UNSIGNED_SHORT, 0, n || CP[2] < -.55 && BUF[k].far || BUF[k].n); }; // once inside, the gate is behind the camera
      const ph = 1.72 * S.open, ms = S.mono, lift = ms, front = CP[2] > MZ + .6;
      const letters = mir => { if (!front || !MN.n || ms < .02) return; const u = use(mir ? 'mono' : 'shm'); if (mir) gl.uniform1f(u.uMir, mir); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TX); gl.uniform1i(u.uTx, 0); gl.bindVertexArray(BUF.nv); const sw = rm ? 0 : .16 * Math.sin(t * .5), B = ry(sw + (1 - ms) * 2.6), y = .42 + .68 * lift + .02 * Math.sin(t * .9) * (rm ? 0 : 1), dir = MN.latin ? -1 : 1, gap = .10, sum = MN.n > 1 ? MN.wd[0] + MN.wd[1] : 0, sz = MN.n > 1 ? Math.min(1.3, (1.5 - gap) / sum) : 1.4; /* side by side by their real widths, never one over the other */ for (let i = 0; i < MN.n; i++) { const two = MN.n > 1, s = two ? (i ? -1 : 1) * dir : 0; gl.uniform1f(u.uLt, i); gl.uniform1f(u.uS, sz * ms); gl.uniformMatrix3fv(u.uR, false, mul(B, mul(ry(s * .12), rx(s * .04)))); const o1 = app(B, [two ? s * ((sum * sz + gap) / 2 - MN.wd[i] * sz / 2) * ms : 0, two ? ((sz - 1.36) * .4 + .07) * ms : 0, 0]); gl.uniform3fv(u.uO, [o1[0], y + o1[1] + .04, MZ + o1[2]]); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 32); } };
      const near = CP[2] > -.55, shell = u => { if (front) one(u, 'plinth'); if (see) ['table', 'chand', 'gem', 'light'].forEach(k => many(u, k)); if (CP[2] > -2.2) doors(); if (near) one(u, 'wall'); if (see) { one(u, 'kosha'); one(u, 'hall'); } };
      // first the room upside down under the floor, then the floor over it, then the room itself
      const love = () => one(u, 'heart', ry(rm ? .3 : t * .7), [0, 1.98 * lift + .05 * Math.sin(t * 1.1) * (rm ? 0 : 1), MZ], .17 * ms), doors = () => { one(u, 'leaf', ry(-ph), [GW, 0, -.46]); one(u, 'leaf', mul(ry(ph), [-1, 0, 0, 0, 1, 0, 0, 0, 1]), [-GW, 0, -.46]); };
      // the garland casts as simple blooms, and its map is drawn anew every third frame: only the letters move in it
      let u; if (film) { RG.light(KEYS[inside ? 1 : 0]); RG.shadow(() => { u = use('sh'); if (inside) { many(u, 'table'); many(u, 'chair'); many(u, 'bud', BUF.bud.tables); return; } many(u, 'cast'); many(u, 'spray'); if (front) { one(u, 'plinth'); love(); } letters(0); }, inside ? 'hall' : 'gate' + (nf++ / 3 | 0)); RG.open(); }
      u = use('mesh'); gl.uniform1f(u.uMir, -1); shell(u); letters(-1); gl.bindVertexArray(BUF.nv); if (film) { gl.colorMask(false, false, false, true); gl.depthMask(false); use('far'); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.colorMask(true, true, true, true); gl.depthMask(true); }
      gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); use('floor'); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disable(gl.BLEND);
      u = use('mesh'); gl.uniform1f(u.uMir, 1); many(u, 'rose'); many(u, 'spray'); if (see) { many(u, 'chair'); many(u, 'bud'); one(u, 'aisle'); } many(u, 'bit'); shell(u); if (front) love(); letters(1);
      gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); use('glow'); gl.bindVertexArray(BUF.glow.va); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, ng); gl.disable(gl.BLEND); gl.depthMask(true); gl.bindVertexArray(null);
      if (film) RG.close({ focus: front ? CP[2] - MZ + .5 : c.dist, blur: front ? .0046 : .003, most: .005, bloom: .2, from: 1.45, vig: .2, knee: .72, white: .7, contrast: .28 });
    }
    const st = SC.stage(host, Object.assign({ film: () => RG }, o), SRC, init, draw); if (st.ok) { st.state = S; st.film = () => !!(RG && RG.live); } return st;
  }
  window.WaadLayla3D = { kit, table, create, theme, mono, CH, CY, KZ };
})();
