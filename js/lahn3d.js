/* Waad — the real-time music box of «lahn»: pink enamel over a turned (guilloche) ground, a gold frame with roses and
   pearls, a domed lid with a mirror, a porcelain couple who come to life in a small waltz hall, and under a pane of glass
   the pinned cylinder and its comb. Plain WebGL2 on the stage of scene3d.js with the film layer of cine3d.js; every part
   is modelled here in code (the couple comes from wamid-models.js).
   Units: metres; the dance floor is y = 0, the box is 7.2 wide and 5.4 deep, the table is y = -4.2, +z looks at the guest. */
(function () {
  'use strict';
  const SC = window.WaadScene, CN = window.WaadCine, { kit, rnd } = window.WaadRawda3D.M, { lin, mul, rx, ry, rz, app } = SC.m, { clamp, lerp } = SC, PI = Math.PI, TAU = PI * 2;
  const HX = 3.6, HZ = 2.7, RIM = .45, BOT = -2.7, TAB = -4.2, DR = { y: -1.3, z: 1.7, r: .55, len: 4.2 }, HINGE = [0, RIM, -HZ];
  const MIR = { rx: 2.25, rz: 1.95, cz: 2.75, y: .45 };

  // the tune: [beat, note]; 24 beats a turn of the cylinder. The guest's own note (A5 at beat 22) joins on acceptance
  const SCORE = [[0, 'D4'], [0, 'F#5'], [1, 'A4'], [2, 'A4'], [2, 'A5'], [3, 'B3'], [3, 'D6'], [4, 'F#4'], [4.5, 'C#6'], [5, 'F#4'], [5, 'B5'], [6, 'D4'], [6, 'A5'], [7, 'F#5'], [8, 'A4'], [8, 'E5'], [9, 'G3'], [9, 'G5'], [10, 'B4'], [11, 'D5'], [12, 'E4'], [12, 'E5'], [13, 'B4'], [14, 'B4'], [14, 'G5'], [15, 'A3'], [15, 'C#6'], [16, 'E4'], [16.5, 'B5'], [17, 'E4'], [17, 'A5'], [18, 'A3'], [18, 'F#5'], [19, 'E4'], [19, 'G5'], [20, 'C#5'], [20, 'E5'], [21, 'D4'], [21, 'D5']];
  const pitch = n => { const m = /^([A-G])(#?)(\d)$/.exec(n); return { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] ? 1 : 0) + 12 * +m[3]; };
  const NOTES = [...new Set(SCORE.map(s => s[1]))].sort((a, b) => pitch(a) - pitch(b));
  const toothX = i => -DR.len / 2 + .22 + i * (DR.len - .44) / (NOTES.length - 1);

  // ---------- modelling: position 3, normal 3, colour 3, material 1, place on the part 2 ----------
  // 1 gold, 2 enamel, 3 pearl, 4 petal, 5 leaf, 6 velvet, 7 ivory floor, 8 brass, 9 steel, 10 flame, 11 glass, 12 mirror,
  // 13 marble, 16 crystal, 17 name plate; the couple: 14, 20..25
  const se = (a, sx, sz, p = .56) => { const s = Math.sin(a), c = Math.cos(a); return [sx * Math.sign(s) * Math.pow(Math.abs(s), p), sz * Math.sign(c) * Math.pow(Math.abs(c), p)]; };
  const nor = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); }, crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const at = (o, f, k) => o.map((x, i) => x + f[0][i] * k[0] + f[1][i] * k[1] + f[2][i] * k[2]);
  const frame = d => { const n = nor(d), s = nor(crs(Math.abs(n[1]) < .9 ? [0, 1, 0] : [1, 0, 0], n)); return [s, crs(n, s), n]; };
  let petal = ['#E9A2AE', '#D9718A', '#F6CFD2']; // set from the colourway when the box is built

  // a rose that looks along d: three rings of cupped petals round a tight heart
  function rose(K, o, R, d, col, seed) {
    const F = frame(d);
    [[5, 1, .34, 0], [5, .74, .52, .63], [4, .5, .66, 1.3], [3, .3, .7, 2.1]].forEach(([n, rr, hh, ph], ring) => {
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU + ph + seed, ca = Math.cos(a), sa = Math.sin(a);
        K.surf((u, w) => { const q = (w - .5) * 2, wd = (ring > 2 ? 1.1 : .82) * Math.sin(Math.min(1, u * .82 + .12) * PI * .93), r = R * rr * Math.sin(u * 1.42), h = R * (hh * (1 - Math.cos(u * 1.5)) + .05 * ring - .16 * q * q * -1 * u * .4 + (u > .86 ? -(u - .86) * .5 * (1 - ring * .3) : 0)), t = q * wd * R * rr;
          return at(o, F, [ca * r - sa * t * .8, sa * r + ca * t * .8, h + R * .1 * q * q * u]); }, 4, 4, u => lin(col).map(x => x * (.62 + .46 * u + (ring ? 0 : .06))), 4);
      }
    });
    K.ball(at(o, F, [0, 0, R * .28]), [R * .16, R * .16, R * .16], lin(col).map(x => x * .7), 4, 5);
  }
  const bud = (K, o, R, d, col) => { const F = frame(d); K.surf((u, w) => { const a = w * TAU, r = R * .42 * Math.sin(u * PI) * (1 + .1 * Math.sin(a * 3 + u * 5)); return at(o, F, [Math.cos(a) * r, Math.sin(a) * r, u * R * 1.1]); }, 6, 9, col, 4); for (let i = 0; i < 3; i++) { const a = i * 2.1; K.surf((u, w) => { const r = R * (.1 + .36 * Math.sin(u * 2.2)); return at(o, F, [Math.cos(a) * r + (w - .5) * R * .3 * (1 - u) * -Math.sin(a), Math.sin(a) * r + (w - .5) * R * .3 * (1 - u) * Math.cos(a), u * R * .7]); }, 4, 2, '#5E7A57', 5); } };
  const leaf = (K, o, dir, len, col = '#C99A4E', m = 1) => { const F = frame(dir); K.surf((u, w) => { const q = (w - .5) * 2; return at(o, F, [q * len * .28 * Math.sin(Math.pow(u, .7) * PI), len * .16 * Math.sin(u * 3) - Math.abs(q) * len * .06, u * len]); }, 6, 4, col, m); };
  const pearl = (K, o, r, q) => K.ball(o, [r, r, r], [.93 + q * .07, .88 + q * .09, .85 + q * .1], 3, 4);
  // a string of pearls of slightly differing size along a closed or open path
  const pearls = (K, P, n, r, seed) => { const R = rnd(seed); for (let i = 0; i < n; i++) pearl(K, P((i + .5) / n), r * (.86 + .28 * R()), R()); };
  const loop = (sx, sz, y) => u => { const p = se(u * TAU, sx, sz); return [p[0], y, p[1]]; };

  function build(c) {
    // long round mouldings get fewer steps than asked for: at phone size the eye cannot tell, and the triangles go to the figures
    const G = {}, part = f => { const K = kit(), tube = K.tube.bind(K); K.tube = (P, q, n, k, col, m) => tube(P, q, n > 60 ? Math.round(n * .62) : n, Math.min(k, n > 60 ? 6 : 10), col, m); f(K); return K; };
    const gold = c.gold, wine = c.velvet, enamel = c.enamel; petal = c.petals;
    // the body: a gently swelling oval, open at the front behind the glass
    G.body = part(K => {
      K.surf((u, w) => { const k = 1 + .055 * Math.sin(u * PI * .92), p = se(w * TAU, HX * k, HZ * k); return [p[0], lerp(BOT, RIM, u), p[1]]; }, 20, 128, enamel, 2);
      // the cavity of the movement: velvet walls behind the pane
      K.box(-2.5, 2.5, -2.32, -2.28, .5, 2.75, wine, 6); K.box(-2.5, 2.5, -.36, -.32, .5, 2.75, wine, 6); K.box(-2.5, -2.46, -2.3, -.34, .5, 2.75, wine, 6); K.box(2.46, 2.5, -2.3, -.34, .5, 2.75, wine, 6); K.box(-2.5, 2.5, -2.3, -.34, .46, .5, '#4A0D1F', 6);
    });
    G.trim = part(K => {
      [[RIM, 1.0, .11], [BOT + .02, 1.0, .12], [RIM - .24, 1.04, .035], [BOT + .3, 1.045, .035]].forEach(([y, k, r]) => K.tube(loop(HX * k, HZ * k, y), r, 200, 8, gold, 1));
      pearls(K, loop(HX * 1.045, HZ * 1.052, RIM - .12), 150, .062, 3);
      pearls(K, loop(HX * 1.06, HZ * 1.07, BOT + .17), 120, .075, 9);
      // the gilt frame of the window, with a pearl line inside it
      const Z = 2.88, R = (x, y, z) => { const P = [[-x, y[0]], [x, y[0]], [x, y[1]], [-x, y[1]], [-x, y[0]]]; return u => { const i = Math.min(3, Math.floor(u * 4)), f = u * 4 - i; return [lerp(P[i][0], P[i + 1][0], f), lerp(P[i][1], P[i + 1][1], f), z]; }; };
      K.tube(R(2.34, [-2.13, -.47], Z), .085, 120, 8, gold, 1); K.tube(R(2.48, [-2.26, -.34], Z - .02), .032, 120, 6, gold, 1); pearls(K, R(2.23, [-2.02, -.58], Z + .03), 96, .036, 5);
    });
    // roses and gilt leaves: on the corners of the body, over the window and along the front of the rim
    G.flora = part(K => {
      const R = rnd(11), spray = (o, d, s, n) => { rose(K, o, .34 * s, d, petal[n % 3], n); const F = frame(d); [[-.42, -.1], [.44, -.04]].forEach(([x, y], i) => rose(K, at(o, F, [x * s, y * s, -.02]), .21 * s, nor([d[0] + x * .5, d[1] + .1, d[2]]), petal[(n + 1 + i) % 3], n + i * 2)); bud(K, at(o, F, [-.72 * s, .1 * s, -.04]), .2 * s, nor([F[0][0] * -1, .4, F[0][2] * -1 + .4]), petal[1]); bud(K, at(o, F, [.7 * s, .12 * s, -.04]), .18 * s, nor([F[0][0], .5, F[0][2] + .4]), petal[0]);
        for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + R(); leaf(K, at(o, F, [Math.cos(a) * .3 * s, Math.sin(a) * .18 * s, -.08]), [F[0][0] * Math.cos(a) + F[1][0] * Math.sin(a) * .6 + d[0] * .15, F[0][1] * Math.cos(a) + F[1][1] * Math.sin(a) * .6, F[0][2] * Math.cos(a) + d[2] * .15], (.42 + .2 * R()) * s, i % 3 ? gold : '#8FA37E', i % 3 ? 1 : 5); } };
      spray([0, -.06, 2.98], [0, .25, 1], .72, 0);
      [-1, 1].forEach((s, i) => { const p = se(s * .86, HX * 1.06, HZ * 1.06); spray([p[0], -.05, p[1]], nor([s * .7, .25, 1]), .92, i + 1); spray([p[0] * 1.005, BOT + .42, p[1] * 1.005], nor([s * .7, .05, 1]), .62, i + 3); });
      // climbing stems between them
      [-1, 1].forEach(s => { const P = u => { const a = s * (.86 + .02 * Math.sin(u * 9)), p = se(a, HX * 1.075, HZ * 1.075); return [p[0], lerp(-.3, BOT + .5, u), p[1]]; }; K.tube(P, .032, 30, 5, gold, 1); for (let i = 1; i < 9; i++) leaf(K, P(i / 9), nor([(i % 2 ? 1 : -1) * .8, -.4, .5]), .3, gold, 1); });
    });
    G.deck = part(K => {
      // velvet between the floor and the rim, gathered in soft folds
      K.surf((u, w) => { const a = w * TAU, p = se(a, HX * .97, HZ * .97), c0 = [1.86 * Math.sin(a), 1.86 * Math.cos(a)], fold = Math.sin(a * 44) * .035 * Math.sin(u * PI); return [lerp(c0[0], p[0], u), .02 + fold + .34 * Math.pow(u, 3), lerp(c0[1], p[1], u)]; }, 8, 220, wine, 6);
      K.surf((u, w) => [u * 1.78 * Math.sin(w * TAU), .045, u * 1.78 * Math.cos(w * TAU)], 6, 96, '#F4EADA', 7);
      K.tube(u => [1.8 * Math.sin(u * TAU), .05, 1.8 * Math.cos(u * TAU)], .055, 160, 8, gold, 1);
      pearls(K, u => [1.9 * Math.sin(u * TAU), .08, 1.9 * Math.cos(u * TAU)], 130, .042, 7);
    });
    // the lid, modelled shut: a dome, the gilt edge, and inside a velvet lining with the mirror's frame
    G.lid = part(K => {
      K.surf((u, w) => { const p = se(w * TAU, HX * u, HZ * u, lerp(1, .56, u)), h = Math.sqrt(Math.max(0, 1 - u * u * u * u)); return [p[0], RIM + .09 + .85 * h + .16 * Math.pow(1 - u, 2), p[1]]; }, 20, 112, enamel, 2);
      K.surf((u, w) => { const p = se(w * TAU, HX * u, HZ * u, lerp(1, .56, u)); return [p[0], RIM + .085, p[1]]; }, 8, 144, wine, 6);
      K.tube(loop(HX, HZ, RIM + .09), .105, 200, 8, gold, 1); K.tube(loop(HX * .9, HZ * .9, RIM + .05), .032, 180, 6, gold, 1);
      K.tube(loop(HX * .72, HZ * .72, RIM + .99), .04, 150, 6, gold, 1); pearls(K, loop(HX * .76, HZ * .76, RIM + .95), 96, .05, 13);
      const E = (k, y) => u => [MIR.rx * k * Math.sin(u * TAU), y, MIR.cz - HZ + MIR.rz * k * Math.cos(u * TAU)];
      K.tube(E(1.04, RIM + .03), .1, 180, 10, gold, 1); K.tube(E(1.16, RIM + .06), .03, 160, 6, gold, 1); pearls(K, E(1.11, RIM + .01), 110, .055, 17);
    });
    G.lidflora = part(K => { const y = RIM - .06, spray = (x, z, s, n) => { rose(K, [x, y, z], .3 * s, [0, -1, 0], petal[n % 3], n); rose(K, [x - .4 * s, y + .02, z + .12 * s], .18 * s, [-.3, -1, .2], petal[(n + 1) % 3], n + 1); rose(K, [x + .38 * s, y + .02, z + .14 * s], .19 * s, [.3, -1, .2], petal[(n + 2) % 3], n + 2); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; leaf(K, [x, y + .03, z], [Math.cos(a), -.08, Math.sin(a)], .62 * s, i % 3 ? gold : '#8FA37E', i % 3 ? 1 : 5); } };
      spray(0, MIR.cz - HZ + MIR.rz * 1.1, 1.15, 0); spray(0, MIR.cz - HZ - MIR.rz * 1.1, .8, 1); [-1, 1].forEach((s, i) => spray(s * MIR.rx * .92, MIR.cz - HZ + s * 0 + MIR.rz * .62, .7, i + 2)); });
    G.mirror = part(K => K.surf((u, w) => [MIR.rx * u * Math.sin(w * TAU), RIM + .02, MIR.cz - HZ + MIR.rz * u * Math.cos(w * TAU)], 4, 96, [1, 1, 1], 12));
    // the plinth with its two steps, the four curved legs and the name plate
    G.base = part(K => {
      const step = (k0, y0, y1, col, m) => { K.surf((u, w) => { const p = se(w * TAU, HX * k0, HZ * k0); return [p[0], lerp(y0, y1, u), p[1]]; }, 2, 144, col, m); K.surf((u, w) => { const p = se(w * TAU, HX * k0 * u, HZ * k0 * u); return [p[0], y1, p[1]]; }, 3, 144, col, m); K.tube(loop(HX * k0, HZ * k0, y1), .075, 180, 8, gold, 1); K.tube(loop(HX * k0, HZ * k0, y0), .05, 180, 6, gold, 1); };
      step(1.12, -3.18, -2.74, enamel, 2); step(1.22, -3.6, -3.2, wine, 6);
      pearls(K, loop(HX * 1.135, HZ * 1.145, -2.96), 110, .07, 21);
      [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([sx, sz]) => { const P = u => [sx * (3.55 + .42 * Math.sin(u * PI * .9) - .1 * u + (u > .8 ? (u - .8) * 1.5 : 0)), lerp(-3.45, TAB + .11, u), sz * (2.62 + .32 * Math.sin(u * PI * .9) + (u > .8 ? (u - .8) * 1.1 : 0))]; K.tube(P, u => .27 - .19 * Math.sin(u * PI * .62), 26, 12, gold, 1); K.ball([P(1)[0], TAB + .1, P(1)[2]], [.17, .11, .17], gold, 1, 8); for (let i = 0; i < 3; i++) leaf(K, P(.06), nor([sx * (.3 + i * .2), -.5 - .2 * i, sz * (.8 - .3 * i)]), .55, gold, 1); });
    });
    G.plate = part(K => { const z = HZ * 1.2 + .05; K.surf((u, w) => [lerp(-1.35, 1.35, w), lerp(-3.14, -2.56, u), z], 1, 1, [1, 1, 1], 17); const R = u => { const q = u * TAU; return [1.42 * Math.sign(Math.sin(q)) * Math.pow(Math.abs(Math.sin(q)), .25), -2.85 + .34 * Math.sign(Math.cos(q)) * Math.pow(Math.abs(Math.cos(q)), .25), z + .02]; }; K.tube(R, .045, 160, 8, gold, 1); K.surf((u, w) => [lerp(-1.4, 1.4, w), lerp(-3.17, -2.53, u), z - .06], 1, 1, gold, 1); });
    // the winding key: a stem and two pierced hearts, one through the other. It turns round the x axis through (0,0,0)
    G.key = part(K => {
      K.tube(u => [u * .62, 0, 0], u => .11 + .05 * Math.max(0, Math.sin(u * 14)), 24, 12, gold, 1);
      [-1, 1].forEach(s => { const P = u => { const t = u * TAU, hx = 16 * Math.sin(t) ** 3 / 16, hy = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t) + 2.5) / 16; return [.93 + s * .05 * Math.cos(t), hy * .36, s * .2 + hx * .35]; }; K.tube(P, .068, 90, 10, gold, 1); });
      K.ball([.62, 0, 0], [.17, .17, .17], gold, 1, 8); pearl(K, [.8, 0, 0], .09, .8);
    });
    // the cylinder and its pins
    G.drum = part(K => { const h = DR.len / 2; K.surf((u, w) => { const a = w * TAU, q = DR.r * (1 - .012 * Math.pow(Math.abs(Math.sin(u * PI * 17)), 14)); return [lerp(-h, h, u), q * Math.sin(a), q * Math.cos(a)]; }, 102, 40, '#93672F', 8);
      [-1, 1].forEach(s => { K.surf((u, w) => { const a = w * TAU, r = u * (DR.r + .02); return [s * (h + .04), r * Math.sin(a), r * Math.cos(a)]; }, 3, 48, '#B8863F', 8); K.tube(u => { const a = u * TAU; return [s * (h + .03), (DR.r + .01) * Math.sin(a), (DR.r + .01) * Math.cos(a)]; }, .045, 64, 8, gold, 1); K.tube(u => [s * (h + u * .34), 0, 0], .075, 3, 10, '#C9CDD3', 9); }); });
    // the contact with the comb lies a little below the front of the cylinder
    G.pins = part(K => SCORE.forEach(([b, n]) => { const i = NOTES.indexOf(n), t = b / 24 * TAU, a = CONTACT + t, x = toothX(i), d = [0, Math.sin(a), Math.cos(a)]; K.tube(u => [x, d[1] * (DR.r - .02 + .13 * u), d[2] * (DR.r - .02 + .13 * u)], u => .048 * (1 - u * .35), 2, 10, '#FFF0CC', 1); K.ball([x, d[1] * (DR.r + .11), d[2] * (DR.r + .11)], [.033, .033, .033], '#FFF6DC', 1, 5); }));
    // the guest's own pin, on the A5 tooth at beat 22: added only when they have accepted
    G.guest = part(K => { const i = NOTES.indexOf('A5'), a = CONTACT + 22 / 24 * TAU, x = toothX(i), d = [0, Math.sin(a), Math.cos(a)]; K.tube(u => [x, d[1] * (DR.r - .02 + .17 * u), d[2] * (DR.r - .02 + .17 * u)], u => .062 * (1 - u * .3), 2, 12, '#FFD58A', 1); K.ball([x, d[1] * (DR.r + .16), d[2] * (DR.r + .16)], [.055, .055, .055], '#FFE7B0', 1, 8); });
    // the drawer in the lower step: a velvet tray with a dried rose, two rings, a folded card and, if there is one, their picture
    const DZ = HZ * 1.22 + .06;
    G.drawer = part(K => {
      K.box(-1.75, 1.75, -3.56, -3.52, DZ - 2.5, DZ, wine, 6); K.box(-1.75, -1.69, -3.54, -3.3, DZ - 2.5, DZ, wine, 6); K.box(1.69, 1.75, -3.54, -3.3, DZ - 2.5, DZ, wine, 6); K.box(-1.75, 1.75, -3.54, -3.3, DZ - 2.5, DZ - 2.44, wine, 6);
      K.box(-1.82, 1.82, -3.57, -3.24, DZ, DZ + .07, enamel, 2); K.tube(u => { const q = u * 4, i = Math.min(3, Math.floor(q)), f = q - i, P = [[-1.82, -3.57], [1.82, -3.57], [1.82, -3.24], [-1.82, -3.24], [-1.82, -3.57]]; return [lerp(P[i][0], P[i + 1][0], f), lerp(P[i][1], P[i + 1][1], f), DZ + .08]; }, .035, 80, 8, gold, 1);
      K.ball([0, -3.405, DZ + .16], [.1, .1, .09], gold, 1, 8); pearl(K, [0, -3.405, DZ + .26], .06, .8);
      // the dried rose lies on its long stem
      rose(K, [-1.12, -3.38, DZ - 1.55], .3, nor([.2, 1, .1]), '#8E4650', 5); K.tube(u => [-1.1 + .34 * u + .05 * Math.sin(u * 5), -3.47, DZ - 1.45 + 1.15 * u], .026, 20, 6, '#6E5A34', 5);
      leaf(K, [-.99, -3.46, DZ - 1.0], [-.8, .05, .4], .42, '#7D7246', 5); leaf(K, [-.9, -3.46, DZ - .72], [.9, .05, .2], .36, '#7D7246', 5);
      [[-.34, DZ - .62, .0], [-.02, DZ - .5, .5]].forEach(([x, z, k]) => { K.tube(u => [x + .2 * Math.cos(u * TAU), -3.47 + .02 * k * Math.sin(u * TAU), z + .2 * Math.sin(u * TAU)], .035, 56, 10, gold, 1); }); K.ball([-.34, -3.43, DZ - .82], [.05, .05, .05], [.95, .97, 1], 16, 6);
      // the folded card, one half raised
      K.surf((u, w) => [-.55 + .95 * w, -3.49, DZ - 2.25 + .9 * u], 1, 1, '#F8EEDF', 19); K.surf((u, w) => [-.55 + .95 * w, -3.49 + .16 * u, DZ - 2.25 + .12 * u + .02], 1, 1, '#FBF4E8', 19);
      K.tube(u => [-.42 + .7 * u, -3.478, DZ - 1.78 + .04 * Math.sin(u * 14)], .008, 30, 4, gold, 1);
    });
    G.dpic = part(K => { const y = -3.47, x0 = .52, x1 = 1.55, z0 = DZ - 1.9, z1 = DZ - .5; K.surf((u, w) => [lerp(x0, x1, w), y + .01, lerp(z0, z1, u)], 1, 1, [1, 1, 1], 18); K.tube(u => { const q = u * 4, i = Math.min(3, Math.floor(q)), f = q - i, P = [[x0, z0], [x1, z0], [x1, z1], [x0, z1], [x0, z0]]; return [lerp(P[i][0], P[i + 1][0], f), y + .02, lerp(P[i][1], P[i + 1][1], f)]; }, .04, 80, 8, gold, 1); });
    // for an occasion with one name: a porcelain posy in a footed cup, instead of the couple
    G.posy = part(K => { K.tube(u => [0, .02 + u * .42, 0], u => .24 - .17 * Math.sin(u * PI * .8), 14, 14, '#F6EEE0', 4); K.tube(u => [0, .42 + u * .34, 0], u => .1 + .34 * Math.sin(u * 1.4), 10, 20, '#F6EEE0', 4); K.tube(u => [.44 * Math.sin(u * TAU), .76, .44 * Math.cos(u * TAU)], .025, 60, 6, gold, 1);
      const R = rnd(31); rose(K, [0, 1.22, 0], .36, [0, 1, .15], petal[0], 1); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, o = [.34 * Math.sin(a), .98 + .08 * R(), .34 * Math.cos(a)]; rose(K, o, .2 + .05 * R(), nor([Math.sin(a), .9, Math.cos(a)]), petal[i % 3], i); leaf(K, [o[0] * .7, .82, o[2] * .7], nor([Math.sin(a + .45), .15, Math.cos(a + .45)]), .5, '#8FA37E', 5); bud(K, [o[0] * .8, 1.18 + .14 * R(), o[2] * .8], .12, nor([Math.sin(a + .4), 1.4, Math.cos(a + .4)]), petal[(i + 1) % 3]); } });
    // one steel tooth for each note: the low ones are longer. Modelled from its tip backwards
    const tip = [DR.y + Math.sin(CONTACT) * (DR.r + .11) - .03, DR.z + Math.cos(CONTACT) * (DR.r + .11)];
    G.teeth = NOTES.map((n, i) => part(K => { const x = toothX(i), L = lerp(.5, .28, i / (NOTES.length - 1)), w = .082; K.surf((u, v) => { const q = v * TAU, sq = k => Math.sign(k) * Math.pow(Math.abs(k), .3); return [x + sq(Math.cos(q)) * w * (.72 + .28 * u), tip[0] - .03 + sq(Math.sin(q)) * (.022 + .016 * u), tip[1] + u * L]; }, 8, 16, '#C3CAD8', 9); K.surf((u, v) => [x + (v - .5) * 2 * w * .72 * u, tip[0] - .03 + .022, tip[1] + .001], 1, 1, '#E8ECF2', 9); }));
    G.combbase = part(K => { K.box(-DR.len / 2, DR.len / 2, tip[0] - .2, tip[0] - .06, tip[1] + .36, tip[1] + .62, '#B9873F', 8); for (let i = 0; i < 6; i++) { const x = lerp(-1.9, 1.9, i / 5); K.ball([x, tip[0] - .045, tip[1] + .55], [.065, .035, .065], '#DCE0E6', 9, 6); } K.box(-DR.len / 2 - .2, DR.len / 2 + .2, -2.28, tip[0] - .2, tip[1] + .2, tip[1] + .66, '#8C6630', 8); });
    // behind the cylinder: three toothed wheels and the air brake
    const gear = (R, N, col) => part(K => { K.surf((u, w) => { const a = w * TAU, r = lerp(R * .72, R * (1 + .09 * clamp(Math.cos(a * N) * 3, -1, 1)), u); return [r * Math.sin(a), r * Math.cos(a), .03]; }, 2, N * 10, col, 8); K.surf((u, w) => { const a = w * TAU, r = R * (1 + .09 * clamp(Math.cos(a * N) * 3, -1, 1)); return [r * Math.sin(a), r * Math.cos(a), lerp(-.04, .03, u)]; }, 1, N * 10, col, 8); K.tube(u => [R * .72 * Math.sin(u * TAU), R * .72 * Math.cos(u * TAU), .04], .025, 48, 6, gold, 1); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; K.tube(u => [u * R * .74 * Math.sin(a), u * R * .74 * Math.cos(a), 0], .032, 2, 8, col, 8); } K.ball([0, 0, .04], [.1, .1, .08], gold, 1, 8); });
    G.g1 = gear(.62, 28, '#C99752'); G.g2 = gear(.42, 18, '#D8B071'); G.g3 = gear(.3, 13, '#B9873F');
    G.fan = part(K => { K.tube(u => [0, lerp(-.34, .34, u), 0], .03, 2, 8, '#C9CDD3', 9); [-1, 1].forEach(s => K.surf((u, w) => [s * (.04 + u * .24), lerp(-.22, .22, w), .02 * Math.sin(u * 3)], 3, 2, '#D8B071', 8)); });
    // the hall: one gilt arch with two candles, drawn several times round the back of the floor
    G.arch = part(K => {
      const W = .52, H = 1.9;
      [-1, 1].forEach(s => { K.tube(u => [s * W, u * H, 0], u => .045 - .008 * u, 10, 10, gold, 1); K.tube(u => [s * W * 1.0 + .07 * Math.sin(u * TAU * 5) , u * H, .07 * Math.cos(u * TAU * 5)], .012, 60, 4, gold, 1); K.ball([s * W, H, 0], [.085, .06, .085], gold, 1, 6); K.ball([s * W, .03, 0], [.1, .05, .1], gold, 1, 6); });
      const bow = u => [-W * Math.cos(u * PI), H + W * Math.sin(u * PI), 0]; K.tube(bow, .042, 40, 10, gold, 1); pearls(K, u => bow(u).map((x, i) => i === 1 ? x - .07 : i === 0 ? x * .93 : x), 30, .022, 23);
      for (let i = 1; i < 10; i++) leaf(K, bow(i / 10), nor([Math.cos(i * 2), .6, .4]), .17, gold, 1);
      rose(K, [0, H + W + .02, .04], .14, [0, .1, 1], petal[0], 1); rose(K, [-.17, H + W - .05, .04], .09, [-.2, .1, 1], petal[2], 2); rose(K, [.17, H + W - .05, .04], .09, [.2, .1, 1], petal[1], 3);
    });
    G.candle = part(K => { K.tube(u => [0, u * .26, 0], .028, 2, 10, '#FBF1DE', 3); K.tube(u => [0, -.04 + .05 * u, 0], u => .075 - .03 * u, 2, 10, gold, 1); });
    G.flame = part(K => K.surf((u, w) => { const a = w * TAU, r = .03 * Math.sin(u * PI) * (1 - u * .5); return [r * Math.sin(a), .27 + u * .13, r * Math.cos(a)]; }, 6, 10, [1, .72, .32], 10));
    G.chand = part(K => {
      K.tube(u => [0, u * 2.6, 0], .025, 8, 6, gold, 1);
      [[.72, 0], [.42, .34]].forEach(([r, y], j) => { K.tube(u => [r * Math.sin(u * TAU), y, r * Math.cos(u * TAU)], .025, 72, 6, gold, 1); for (let i = 0; i < 8 - j * 2; i++) { const a = i / (8 - j * 2) * TAU, x = r * Math.sin(a), z = r * Math.cos(a); K.tube(u => [x * u, y + .42 * (1 - u) * (1 - u) - .08 * Math.sin(u * PI), z * u], .016, 14, 5, gold, 1); K.tube(u => [x, y + u * .16, z], .018, 1, 8, '#FBF1DE', 3); K.surf((u, w) => { const b = w * TAU, q = .022 * Math.sin(u * PI); return [x + q * Math.sin(b), y + .17 + u * .09, z + q * Math.cos(b)]; }, 4, 8, [1, .74, .34], 10); K.ball([x, y - .12, z], [.028, .055, .028], [.9, .93, .96], 16, 5); }
        for (let i = 0; i < 40 - j * 14; i++) { const a = i / (40 - j * 14) * TAU; K.ball([r * Math.sin(a), y - .05 - .045 * (i % 2), r * Math.cos(a)], [.018, .028, .018], [.92, .94, .97], 16, 4); } });
      K.ball([0, -.22, 0], [.11, .15, .11], [.92, .95, .98], 16, 8);
    });
    G.table = part(K => K.surf((u, w) => [lerp(-24, 24, w), TAB, lerp(-16, 16, u)], 2, 2, [.91, .86, .82], 13));
    G.glass = part(K => K.surf((u, w) => [lerp(-2.34, 2.34, w), lerp(-2.13, -.47, u), 2.875], 2, 2, [1, 1, 1], 11));
    return G;
  }
  const CONTACT = -.42; // radians under the front of the cylinder

  // ---------- shaders ----------
  const COM = `#version 300 es
  precision highp float;
  uniform vec3 uCP, uMp, uMn; uniform mat3 uCR; uniform vec2 uF, uSh, uNF; uniform float uT, uHall, uDusk, uMirror, uNight;
  vec4 proj(vec3 W){ vec3 q = (W - uCP) * uCR; float n = uNF.x, f = uNF.y; return vec4(q.x * uF.x - uSh.x * q.z, q.y * uF.y - uSh.y * q.z, -q.z * (f + n) / (f - n) - 2. * f * n / (f - n), -q.z); }
  vec3 outc(vec3 c){ vec3 h = .72 + .28 * (1. - exp(-(c - .72) / .28)); c = mix(c, h, step(.72, c)); return pow(max(c, 0.), vec3(1. / 2.2)); }
  float hash(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * noise(p); p = mat2(.8, -.6, .6, .8) * p * 2.07 + 3.1; a *= .5; } return s; }
  uniform vec3 uWall, uDeep;
  // the room as polished things see it: a tall bright window at the back left, a soft lamp in front, a dark right side, the table below
  vec3 room(vec3 d, float r){
    vec3 c = mix(uWall * .55, uWall * 1.15, smoothstep(-.3, .8, d.y)); c = mix(c, vec3(.55, .42, .36), smoothstep(.0, -.45, d.y));
    c *= 1. - .62 * smoothstep(.25, .85, d.x) * smoothstep(.9, .1, abs(d.y - .1));
    float s = .04 + r; vec3 w = normalize(vec3(-.8, .42, -.42)), u = normalize(cross(vec3(0., 1., 0.), w)), v = cross(w, u); float z = dot(d, w);
    if (z > .1) { vec2 q = vec2(dot(d, u), dot(d, v)) / z; float win = (1. - smoothstep(.3 - s, .3 + s, abs(q.x))) * (1. - smoothstep(.55 - s, .55 + s, abs(q.y))); win *= 1. - .6 * (1. - smoothstep(.01, .03 + s, abs(q.x))) - .5 * (1. - smoothstep(.01, .03 + s, abs(q.y - .08))); c += vec3(3.4, 2.7, 2.1) * max(win, 0.) / (1. + r * 2.) * (1. - .55 * uDusk); }
    c += vec3(1.5, 1.32, 1.22) * pow(max(dot(d, normalize(vec3(.25, .55, .8))), 0.), mix(60., 6., min(r * 2., 1.))) / (1. + r);
    c += vec3(.9, .78, .7) * pow(max(dot(d, normalize(vec3(-.55, .1, .83))), 0.), mix(140., 10., min(r * 2., 1.)));
    vec3 hall = uDeep * (.5 + .5 * d.y); float a = atan(d.x, d.z);
    for (int i = 0; i < 7; i++) { float k = float(i); vec3 l = normalize(vec3(sin(k * 2.4), .18 + .35 * hash(vec2(k, 3.)), cos(k * 2.4))); hall += vec3(2.6, 1.55, .7) * pow(max(dot(d, l), 0.), mix(420., 30., min(r * 2., 1.))); }
    hall += vec3(.6, .36, .2) * pow(max(d.y, 0.), 3.);
    c *= mix(vec3(1.), vec3(.5, .46, .7), uNight); c += vec3(2.2, 1.2, .5) * uNight * pow(max(dot(d, normalize(vec3(.55, .2, .8))), 0.), mix(90., 9., min(r * 2., 1.)));
    return mix(c * mix(vec3(1.), vec3(.8, .62, .62), uDusk), hall, uHall * .85);
  }
  `;
  const MESHV = `layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec3 c; layout(location=3) in float m; layout(location=4) in vec2 uv; uniform mat3 uR; uniform vec3 uO; out vec3 W, N, C, L; out vec2 U; flat out float Mt;
  void main(){ L = p; C = c; Mt = m; U = uv; W = uR * p + uO; N = uR * n; vec3 P = W; if (uMirror > .5) P -= 2. * dot(P - uMp, uMn) * uMn; gl_Position = proj(P); }`;
  const FULL = `#version 300 es
    out vec2 v; void main(){ v = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.); gl_Position = vec4(v, .999999, 1.); }`;
  const DARK = CN.SHADE + `
  float dark(vec3 W, vec3 n){
  #ifdef CINE
    return shade(W, n);
  #else
    return 1.;
  #endif
  }`;
  const SRC = {
    // the room behind the box, far out of focus: a window, a curtain, a bouquet; in the hall it turns to wine dark and candles
    bg: [FULL, COM + CN.PICK + CN.LIGHT + `in vec2 v; out vec4 o;
    void main(){ vec3 d = normalize(uCR * vec3((v - uSh) / uF, -1.)); vec2 p = vec2(atan(d.x, -d.z), d.y);
      vec3 c = mix(uWall * .66, uWall * 1.08, smoothstep(-.35, .45, p.y)); c *= .9 + .2 * fbm(p * 2.3 + 4.);
      vec2 w = p - vec2(-.2, .2); float win = smoothstep(.2, .16, abs(w.x)) * smoothstep(.34, .3, abs(w.y)); float bars = smoothstep(.012, .004, abs(w.x)) + smoothstep(.012, .004, abs(w.y - .05)); c = mix(c, vec3(1.5, 1.22, .98) * (1. - .5 * uDusk), win * (1. - .55 * bars));
      c += vec3(.5, .32, .2) * exp(-dot(w * vec2(2.2, 1.7), w * vec2(2.2, 1.7))) * (1. - .4 * uDusk);
      float cu = smoothstep(.1, .2, p.x - .06 - .05 * sin(p.y * 4.)); float fold = .5 + .5 * sin(p.x * 55. + 2. * noise(p * 3.)); c = mix(c, uWall * vec3(.8, .55, .62) * (.45 + .65 * fold * fold), cu * smoothstep(-.3, -.2, p.y) * .85);
      for (int i = 0; i < 34; i++) { float k = float(i); vec2 q = vec2(.19, -.02) + (vec2(hash(vec2(k, 1.)), hash(vec2(k, 2.))) - .5) * vec2(.17, .15); float r = length(p - q) / (.014 + .016 * hash(vec2(k, 3.))); vec3 col = k < 22. ? mix(vec3(.85, .3, .4), vec3(1., .72, .72), hash(vec2(k, 4.))) : vec3(.2, .34, .22); c = mix(c, col * (.75 + .4 * (1. - r)), smoothstep(1.15, .6, r) * .9); }
      // by night the window shows the moon, and candles burn in the room
      if (uNight > .5) { c = mix(c * vec3(.62, .6, .85), vec3(.34, .46, .82) * (1. - .55 * bars), win * .85); c += vec3(1.3, 1.25, 1.1) * smoothstep(.052, .044, length(w - vec2(.07, .16)));
        for (int i = 0; i < 22; i++) { float k = float(i); vec2 q = vec2(hash(vec2(k, 11.)) * 1.6 - .8, -.32 + .2 * hash(vec2(k, 12.))); float r = length(p - q) / (.008 + .012 * hash(vec2(k, 13.))); c += vec3(2.4, 1.3, .5) * smoothstep(1., .35, r) * (.55 + .2 * sin(uT * (2. + hash(vec2(k, 14.)) * 3.) + k)) + vec3(.16, .07, .02) * exp(-r * .9); } }
      vec3 h = uDeep * (.35 + .9 * exp(-length(p * vec2(1.2, 1.8)))) ;
      for (int i = 0; i < 46; i++) { float k = float(i); vec2 q = vec2(hash(vec2(k, 8.)) * 2.4 - 1.2, hash(vec2(k, 9.)) * .8 - .12); float r = length(p - q) / (.006 + .012 * hash(vec2(k, 7.))); h += vec3(2.2, 1.25, .55) * smoothstep(1., .5, r) * (.6 + .4 * sin(uT * (1. + hash(vec2(k, 5.))) + k)) * .5; }
      c = mix(c * mix(vec3(1.), vec3(.66, .46, .54), uDusk), h, uHall);
      c *= mix(vec3(1.), vec3(.52, .5, .66), uNight * (1. - uHall));
      c *= 1. - .3 * smoothstep(.5, 1.6, length(v)); c += (hash(v * 517. + .5) - .5) * .005; o = Q(vec4(outc(c), 1.), vec4(max(c, 0.), 80.)); }`],
    mesh: [COM + MESHV, COM + CN.PICK + CN.LIGHT + DARK + `in vec3 W, N, C, L; in vec2 U; flat in float Mt; out vec4 o;
    uniform float uLife, uAlpha, uPosy, uHas; uniform sampler2D uPic; uniform vec3 uEn, uEnG, uVel, uSkirt; uniform sampler2D uTex; uniform vec2 uRes;
    const vec3 KEY = normalize(vec3(-.72, .55, .38)), FILL = normalize(vec3(.45, .25, .86));
    vec3 sun(){ return mix(mix(vec3(1.25, 1.02, .82), vec3(1., .6, .42), uDusk), vec3(.98, .72, .5), uNight) * (1. - .72 * uHall) * (1. - .2 * uNight); }
    vec3 fillc(){ return mix(vec3(.3, .2, .22), vec3(.2, .12, .18), uDusk) * (1. - .5 * uHall); }
    // the warm lights of the hall: the chandelier and two rows of candles
    vec3 hallLight(vec3 P, vec3 n){ vec3 s = vec3(0.); vec3 lp[3] = vec3[3](vec3(0., 3., .9), vec3(-2.3, 1.7, -.6), vec3(2.3, 1.7, -.6)); for (int i = 0; i < 3; i++) { vec3 l = lp[i] - P; float d = length(l); s += vec3(1.3, .82, .46) * clamp(dot(n, l / d) * .8 + .2, 0., 1.) * 4.2 / (2.5 + d * d); } return s * min(1., uHall + .5 * uDusk + .55 * uNight); }
    vec3 lit(vec3 A, vec3 n, float sh, float wrap){ return A * (sun() * clamp((dot(n, KEY) + wrap) / (1. + wrap), 0., 1.) * mix(.22, 1., sh) + fillc() * (.5 + .5 * dot(n, FILL)) + mix(vec3(.34, .24, .25), vec3(.1, .05, .09), uHall) * (.7 + .3 * n.y) + hallLight(W, n)); }
    vec3 spec(vec3 n, vec3 V, float ro, vec3 f0, float sh){ return ggx(n, V, KEY, ro, f0) * sun() * 2.2 * sh; }
    vec3 metal(vec3 T, vec3 n, vec3 V, float ro, float sh){ float f = pow(1. - max(dot(n, V), 0.), 5.); vec3 F = T + (1. - T) * f * .8; return room(reflect(-V, n), ro) * F * mix(.55, 1., sh) + spec(n, V, max(ro, .14), T, sh) + T * hallLight(W, n) * .22; }
    // a hard light from the side on the movement behind the pane
    vec3 side(vec3 n, vec3 V, vec3 T){ if (L.z < -1.) return vec3(0.); vec3 l = normalize(vec3(-.75, .35, .56)); return ggx(n, V, l, .22, T) * vec3(2.6, 2.3, 1.9) + T * max(dot(n, l), 0.) * .28; }
    void main(){
      vec3 V = uCP - W; float dist = length(V); if (uMirror > .5) { if (dot(W - uMp, uMn) < .02) discard; vec3 cp = uCP - 2. * dot(uCP - uMp, uMn) * uMn; V = cp - W; } V = normalize(V);
      vec3 n = normalize(N); if (dot(n, V) < 0.) n = -n; float nv = max(dot(n, V), 0.), sh = dark(W, n); vec3 A = C * C * .35 + C * .65, c; A = C; float a = 1.;
      if (Mt < 1.5) { c = metal(A * vec3(1.0, .96, .9), normalize(n + (vec3(noise(L.xy * 34.), noise(L.yz * 34.), noise(L.zx * 34.)) - .5) * .07), V, .13, sh); }
      else if (Mt < 2.5) {
        // enamel: translucent colour over an engine-turned metal ground. The rays catch the light as the eye moves
        if (L.z > 2. && abs(L.x) < 2.3 && L.y > -2.12 && L.y < -.48) discard;
        // turned rosettes: one on the lid, one on each side of the window, one on each flank
        bool top = L.y > .5, face = abs(n.z) > abs(n.x);
        vec2 q = top ? L.xz : (face ? vec2(abs(L.x) - 3.02, L.y + 1.12) : vec2(L.z, L.y + 1.12));
        float r = length(q), an = atan(q.y, q.x), N = top ? 64. : 36., w = an * N + 1.5 * sin(r * (top ? 6. : 10.)), e = fwidth(an) * N, fade = smoothstep(2.4, 1., min(e, 6.));
        float ray = sin(w) * fade, ring = sin(r * 30. + 1.2 * sin(an * 12.)) * smoothstep(1.4, .5, fwidth(r) * 30.);
        vec3 t = normalize(cross(n, vec3(.0, .3, 1.))), b = cross(n, t); vec2 g = vec2(-sin(an), cos(an)); vec3 m = normalize(n + (t * g.x + b * g.y) * ray * .42 + (t * cos(an) + b * sin(an)) * ring * .07);
        vec3 under = room(reflect(-V, m), .2) * .55 + sun() * pow(max(dot(reflect(-V, m), KEY), 0.), 7.) * 1.1 * sh + lit(vec3(.55), m, sh, .5) * .55;
        under *= .82 + .34 * ray + .06 * ring;
        float deep = pow(1. - nv, 1.6); vec3 tint = mix(uEn, uEn * uEnG, clamp(deep * 1.25, 0., 1.));
        c = tint * under * .92 + uEn * lit(vec3(.16), n, sh, .4);
        // the gilt circles that frame each rosette
        if (!top) { float fw = fwidth(r), ln = smoothstep(.016 + fw, .008, abs(r - .86)) + smoothstep(.01 + fw, .004, abs(r - .93)) + smoothstep(.09 + fw, .07, r); c = mix(c, metal(vec3(.85, .62, .3), n, V, .16, sh), clamp(ln, 0., 1.)); }
        float F = .045 + .9 * pow(1. - nv, 5.); c += room(reflect(-V, n), .015) * F * .8 + spec(n, V, .08, vec3(.05), sh);
      }
      else if (Mt < 3.5) { float ir = dot(reflect(-V, n), vec3(.6, .3, .2)); vec3 tone = A * (1. + .07 * vec3(sin(ir * 7.), sin(ir * 7. + 2.1), sin(ir * 7. + 4.2))); c = lit(tone * .72, n, sh, .7) + room(reflect(-V, n), .22) * (.12 + .45 * pow(1. - nv, 3.)) + spec(n, V, .2, vec3(.08), sh); }
      else if (Mt < 4.5) { vec3 T = A * (.92 + .16 * noise(vec2(U.x * 9., U.y * 26.))); c = lit(T, n, sh, .75) + T * sun() * pow(clamp(dot(-KEY, n) * .5 + .5, 0., 1.), 2.) * .22 + vec3(1., .9, .9) * pow(1. - nv, 3.) * .16 * (1. - .6 * uHall); }
      else if (Mt < 5.5) { float vn = smoothstep(.06, .0, abs(U.y - .5)) + smoothstep(.05, .0, abs(fract(U.x * 7. - abs(U.y - .5) * 3.) - .5) - .45); c = lit(A * (1. - .18 * vn), n, sh, .5) + spec(n, V, .4, vec3(.04), sh); }
      else if (Mt < 6.5) { float f = noise(L.xz * 3.2 + L.y * 2.) - .5, pile = noise(vec2(L.x + L.y, L.z + L.y) * 120.); n = normalize(n + vec3(f, 0., noise(L.zx * 4.1) - .5) * .55); float nv2 = max(dot(n, V), 0.); vec3 T = uVel * (C.r < .2 ? .55 : 1.); c = lit(T * (.62 + .2 * pile), n, sh, .35) + T * pow(1. - nv2, 2.4) * 2.4 * (.35 + .65 * sh) * (1. - .4 * uHall) + T * hallLight(W, n) * .3; }
      else if (Mt < 7.5) {
        // polished ivory with a gold rose laid into it
        vec2 q = L.xz; float r = length(q) / 1.75, an = atan(q.x, q.y), fw = fwidth(r) * 1.2; float l = 0.;
        float p1 = .34 + .15 * abs(sin(an * 3.)), p2 = .56 + .17 * abs(sin(an * 4. + .4)), p3 = .74 + .1 * abs(cos(an * 6.));
        l = max(l, smoothstep(.009 + fw, .006, abs(r - p1))); l = max(l, smoothstep(.009 + fw, .006, abs(r - p2))); l = max(l, smoothstep(.007 + fw, .004, abs(r - p3)));
        l = max(l, smoothstep(.01 + fw, .007, abs(r - .93))); l = max(l, smoothstep(.006 + fw, .003, abs(r - .97))); l = max(l, smoothstep(.1 + fw, .095, r));
        l = max(l, smoothstep(.04, .02, abs(sin(an * 8.))) * step(.77, r) * step(r, .92));
        float vein = smoothstep(.04, 0., abs(fbm(q * 1.7 + 5.) - .5)) * .1; vec3 T = A * (.9 - vein); c = lit(T * .82, n, sh, .3) + room(reflect(-V, n), .06) * (.05 + .42 * pow(1. - nv, 4.));
        c = mix(c, metal(vec3(.82, .6, .3), n, V, .18, sh), l); c += spec(n, V, .12, vec3(.05), sh);
      }
      else if (Mt < 8.5) { float br = noise(vec2(L.x * 260., atan(L.y, L.z) * 3.)); vec3 m = normalize(n + (br - .5) * vec3(.12, 0., 0.)); c = metal(A, m, V, .2, sh) * (.86 + .24 * br) * .92 + spec(n, V, .1, A, sh) + side(m, V, A); }
      else if (Mt < 9.5) { c = metal(A * .9, n, V, .1, sh) + side(n, V, A) * .7; }
      else if (Mt < 10.5) { float fl = .85 + .15 * sin(uT * 9. + W.x * 7.) * sin(uT * 13. + W.z * 5.); c = A * vec3(4.2, 3., 1.8) * fl; }
      else if (Mt < 11.5) { float F = .04 + .8 * pow(1. - nv, 5.); vec3 r = room(reflect(-V, n), .01); float sheen = smoothstep(.1, 0., abs(fract((L.x * .55 + L.y) * .42) - .5) - .06) * .05 + smoothstep(.02, 0., abs(fract((L.x * .55 + L.y) * .42) - .66)) * .05; c = max(r - .35, 0.) * F * .5 + vec3(sheen) * (1. - .6 * uHall); a = 0.; }
      else if (Mt < 12.5) {
        // the mirror: the reflected picture, dimmed, with a little age near its frame
        vec2 s = gl_FragCoord.xy / uRes; vec3 t = texture(uTex, s).rgb; t = pow(t, vec3(2.2)); vec2 q = vec2(L.x / ${MIR.rx.toFixed(2)}, (L.z - ${(MIR.cz - HZ).toFixed(2)}) / ${MIR.rz.toFixed(2)}); float e = length(q);
        float spot = smoothstep(.62, .75, noise(q * 17.) * .6 + noise(q * 43.) * .4) * smoothstep(.62, 1., e); c = t * mix(.84, .5, smoothstep(.7, 1.02, e)) * (1. - .45 * spot) + vec3(.05, .035, .03) * spot + room(reflect(-V, n), .02) * .03;
      }
      else if (Mt < 13.5) {
        float v1 = fbm(L.xz * .33 + fbm(L.xz * .5) * 2.4), vein = smoothstep(.035, 0., abs(v1 - .5)) + .5 * smoothstep(.02, 0., abs(fbm(L.xz * .9 + 7.) - .5));
        vec3 T = A * (.95 - .2 * vein + .08 * (fbm(L.xz * 1.6) - .5)); vec2 q = abs(L.xz) - vec2(3.9, 2.9); float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.);
        float ao = 1. - .5 * exp(-max(d, 0.) * 1.5) - .2 * exp(-abs(length(abs(L.xz) - vec2(3.95, 3.0))) * 4.);
        c = lit(T * .72, n, sh, .1) * ao + room(reflect(-V, n), .08) * (.03 + .35 * pow(1. - nv, 4.)) * ao; c *= 1. - .55 * uHall;
      }
      else if (Mt > 13.5 && Mt < 26. && !(Mt > 16.5 && Mt < 19.5)) {
        if (Mt > 15.5 && Mt < 16.5) { vec3 r = reflect(-V, n); c = room(r, .02) * (.25 + .6 * pow(1. - nv, 2.)) + A * .12 + vec3(.5) * pow(max(dot(r, KEY), 0.), 60.) + A * hallLight(W, n) * .5; c *= 1. + .5 * pow(abs(sin(dot(n, vec3(19., 23., 17.)))), 8.); }
        else {
          // the couple. Below the rising line they are flesh and cloth, above it still porcelain
          float line = mix(-.12, 1.92, uLife), real = 1. - smoothstep(line - .09, line + .09, L.y + .045 * (noise(L.xz * 13.) - .5));
          if (uLife <= .001) real = 0.; if (uLife >= .999) real = 1.;
          // porcelain: warm, matt, one broad shine, faint features, thin gold lines
          vec3 pc = mix(vec3(.9, .85, .78), A, .1); if (Mt > 20.5 && Mt < 21.5) pc = mix(vec3(.86, .8, .72), A, .16);
          vec3 por = lit(pc * .8, n, sh, .65) + room(reflect(-V, n), .32) * (.07 + .25 * pow(1. - nv, 3.)) + spec(n, V, .3, vec3(.05), sh);
          float fw = fwidth(L.y) * 1.2; float gl = smoothstep(.006 + fw, .003, abs(L.y - .055)) + smoothstep(.004 + fw, .002, abs(L.y - .095));
          if (Mt > 22.5 && Mt < 23.5) gl += smoothstep(.003 + fw, .001, abs(L.y - .99));
          por = mix(por, metal(vec3(.85, .62, .3), n, V, .2, sh), clamp(gl, 0., 1.));
          vec3 T = A; float ro = .55, f0 = .04, wr = .35, sheen = 0.;
          if (Mt < 14.5) { ro = .18; f0 = .12; }
          else if (Mt < 20.5) { wr = .8; ro = .48; }
          else if (Mt < 21.5) { float h = noise(vec2(U.y * 150., U.x * 4.)); T *= .7 + .6 * h; ro = .34; f0 = .06; }
          else if (Mt < 22.5) { float l = noise(L.xy * 85. + L.z * 40.); T *= .84 + .3 * l; ro = .3; f0 = .08; }
          else if (Mt < 23.5) { float an = U.y * 6.2832, f = sin(an * 46. + 5. * noise(vec2(an * 3., U.x * 3.))) * .5 + sin(an * 91. + U.x * 4.) * .3; n = normalize(n + normalize(cross(n, vec3(0., 1., 0.))) * f * .85 * smoothstep(.04, .4, U.x)); ro = .34; f0 = .07; wr = .4; sheen = .2;
            // lace that fades downwards, folds in shade, and grains that flash
            float lc = smoothstep(.42, .72, noise(vec2(an * 26., U.x * 30.)) * .6 + noise(vec2(an * 53., U.x * 64.)) * .5) * smoothstep(.75, .2, U.x); T *= (.74 + .2 * f) + .3 * lc;
            vec2 g = vec2(an * 34., U.x * 92.); float h = hash(floor(g)); T += step(.92, h) * smoothstep(.35, .1, length(fract(g) - .5)) * pow(.5 + .5 * sin(uT * 1.6 + h * 400.), 6.) * 2.5; }
          else if (Mt < 24.5) { T = T * 1.5 + .006; ro = .46; sheen = .1; }
          else ro = .28;
          vec3 re = lit(T, n, sh, wr) + spec(n, V, ro, vec3(f0), sh) + T * pow(1. - max(dot(n, V), 0.), 2.) * sheen * 2. + vec3(1., .72, .5) * pow(1. - max(dot(n, V), 0.), 3.) * .2 * (uHall + .4);
          c = mix(por, re, real);
          if (uLife > .001 && uLife < .999) c += vec3(2.2, 1.35, .55) * exp(-abs(L.y - line) * 34.) * (.3 + .5 * step(.82, noise(vec2(atan(L.x, L.z) * 40., L.y * 90. - uT * 2.))));
        }
      }
      else if (Mt < 16.5) { vec3 r = reflect(-V, n); c = room(r, .02) * (.3 + .6 * pow(1. - nv, 2.)) + A * .1 + A * hallLight(W, n) * .5; }
      else if (Mt > 17.5 && Mt < 18.5) { vec2 s = vec2((L.x - .52) / 1.03, (L.z - ${(HZ * 1.22 + .06 - 1.9).toFixed(3)}) / 1.4); vec3 t = texture(uPic, vec2(s.x, 1. - s.y)).rgb; t *= t; c = lit(t, n, sh, .5) + room(reflect(-V, n), .03) * .04; }
      else if (Mt > 18.5 && Mt < 19.5) { c = lit(A * (.94 + .08 * noise(L.xz * 60.)), n, sh, .6); }
      else {
        // the small brass plate with the names
        vec2 s = vec2((L.x + 1.35) / 2.7, (L.y + 3.14) / .58); float t = texture(uTex, s).r, br = noise(vec2(L.x * 6., L.y * 500.)); vec3 m = normalize(n + vec3(0., (br - .5) * .1, 0.)); c = metal(vec3(.86, .66, .36), m, V, .3, sh) * (.8 + .3 * br); c = mix(c, vec3(.075, .032, .02), t);
      }
      // the posy is porcelain too, and takes its colours from the foot upwards
      if (uPosy > .5) { float line = mix(-.12, 1.92, uLife), real = uLife <= .001 ? 0. : 1. - smoothstep(line - .09, line + .09, L.y); vec3 pc = vec3(.9, .85, .78); vec3 por = lit(pc * .8, n, sh, .65) + room(reflect(-V, n), .32) * (.07 + .25 * pow(1. - nv, 3.)) + spec(n, V, .3, vec3(.05), sh); if (Mt < 1.5) por = c; c = mix(por, c, real); }
      // by night the enamel is set with small stones that catch the candles, and the table is in shadow
      if (uNight > .5) {
        if (Mt > 1.5 && Mt < 2.5) { vec2 g = vec2(atan(L.x, L.z) * 13., L.y * 5.2); g.x += .5 * mod(floor(g.y), 2.); vec2 q = fract(g) - .5; float h = hash(floor(g)), d = length(q * vec2(.9, 1.)), st = smoothstep(.13, .07, d) * step(.45, h); c = mix(c, vec3(.75, .72, .85) * (.5 + 1.4 * pow(.5 + .5 * sin(uT * (1. + h * 2.) + h * 40.), 6.)), st); }
        if (Mt > 12.5 && Mt < 13.5) c *= vec3(.4, .36, .55);
      }
      o = Q(vec4(outc(c), a), vec4(clamp(c, 0., 14.), dist));
    }`]
  };
  const hex = h => lin(h);
  function theme(tpl) { const L = (tpl.lux || {}).box || {}; return { gold: L.gold || '#D9AA62', petals: L.petals || ['#E9A2AE', '#D9718A', '#F6CFD2'], night: L.night ? 1 : 0, enamel: L.enamel || '#E9A9B4', edge: L.edge || '#A8506A', velvet: L.velvet || '#7A1532', wall: L.wall || '#D9B3AB', deep: L.deep || '#2A0A16', people: Object.assign({ skin: '#D9A184', hair: '#2A1710', hair2: '#4A2A1C', dress: '#F8DCD2', satin: '#F2DED2', suit: '#1D1622', tie: '#7A1532', lapel: '#2E2232', linen: '#F8F2EA', lips: '#A9485A', sash: '#E9B8BE', shoe: '#140E12', flower: '#F4C6CC' }, L.people || {}) }; }

  // the names on the brass plate, white on black
  function plate(names, font) { const c = document.createElement('canvas'); c.width = 1024; c.height = 220; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 220); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; let s = 120; do { g.font = `${s}px "${font}", "Aref Ruqaa", serif`; s -= 4; } while (s > 30 && g.measureText(names).width > 920); g.fillText(names, 512, 112); g.fillRect(40, 30, 944, 3); g.fillRect(40, 188, 944, 3); return c; }

  // every surface is a grid (nu by nw): a lighter one keeps some of its rows and columns, with the same points and normals.
  // Small patches (pearls, petals, fingers) stay as they are
  function thin(K, f) {
    const V = K.v, n = V.length / 12, v = [], ix = [], head = i => i >= n || (V[i * 12 + 10] === 0 && V[i * 12 + 11] === 0);
    for (let at = 0; at < n;) {
      let end = at + 1; while (!head(end)) end++;
      let nw = 0; while (at + nw + 1 < end && V[(at + nw + 1) * 12 + 10] === 0) nw++;
      const nu = (end - at) / (nw + 1) - 1, pick = (m, least) => { const k = m > least ? Math.max(least, Math.round(m * f)) : m; return Array.from({ length: k + 1 }, (_, i) => Math.round(i * m / k)); };
      const I = pick(nu, 6), J = pick(nw, 8), b = v.length / 12;
      I.forEach(i => J.forEach(j => { const q = (at + i * (nw + 1) + j) * 12; for (let t = 0; t < 12; t++) v.push(V[q + t]); }));
      for (let i = 0; i < I.length - 1; i++) for (let j = 0; j < J.length - 1; j++) { const k = b + i * J.length + j; ix.push(k, k + 1, k + J.length, k + 1, k + J.length + 1, k + J.length); }
      at = end;
    }
    return { v, ix };
  }

  // o.tick(S, now, { asp, dt }) sets S.cam { t: [x, y, z], yaw, pitch, dist, fov (degrees), sx, sy (screen shift) }, S.lid (0 shut, 1 = 104 degrees),
  // S.lidA (angle when fully open), S.key (turns of the key), S.hall (0..1 arches, chandelier, wine dark), S.life (0 porcelain..1 alive), S.dusk,
  // S.beat (where the tune stands, in beats), S.turn (the couple), S.blur (depth of field)
  let MC = null;
  const models = (th) => { const k = JSON.stringify(th); if (!MC || MC.k !== k) { const M = window.WaadWamidModels, pc = th.people; const G = build(th); for (const n in G) if (!/^g\d|mirror|plate|teeth|glass/.test(n)) G[n] = thin(G[n], .6); MC = { k, G, bride: thin(M.bride(pc), .6), groom: thin(M.groom(pc), .64) }; } return MC; };

  function create(host, o) {
    const th = o.theme, S = { cam: { t: [0, 0, 0], yaw: 0, pitch: .3, dist: 36, fov: 28, sx: 0, sy: -.28 }, lid: 1, lidA: 104, key: 0, hall: 0, life: 0, dusk: 0, beat: 0, turn: 0, bob: 0, blur: .006, stats: null, guest: false, solo: false, drawer: 0, tapped: {}, view: null };
    let gl, PR, G, RG = null, TX = {}, last = 0, frames = 0, was = 0, lite = false, judged = false; const late = []; const struck = {};
    function init(g, programs) {
      gl = g; PR = programs; RG = o.plain ? null : CN.rig(gl, Object.assign({ cast: CN.CAST }, SRC), { map: 1536 });
      const m = models(th), up = K => SC.upload(gl, K, [3, 3, 3, 1, 2]); G = {}; let tris = 0;
      Object.entries(m.G).forEach(([k, K]) => { if (Array.isArray(K)) G[k] = K.map(up); else G[k] = up(K); });
      G.bride = up(m.bride); G.groom = up(m.groom);
      Object.values(G).forEach(x => { if (Array.isArray(x)) x.forEach(y => { tris += y.n / 3; }); else tris += x.n / 3; }); S.stats = { triangles: Math.round(tris), verts: Math.max(...Object.values(m.G).map(K => Array.isArray(K) ? 0 : K.v.length / 12), m.bride.v.length / 12, m.groom.v.length / 12) };
      const tex = (unit, img, w, h) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); if (img) { gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); } else { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); } gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
      TX.name = tex(0, o.plate ? o.plate() : plate('', 'Aref Ruqaa')); TX.mir = null; TX.tex = tex; TX.pic = null;
      if (o.photo) { const im = new Image(); im.onload = () => { try { const cv = document.createElement('canvas'); cv.width = 384; cv.height = 512; const x = cv.getContext('2d'), k = Math.max(384 / im.naturalWidth, 512 / im.naturalHeight); x.drawImage(im, (384 - im.naturalWidth * k) / 2, (512 - im.naturalHeight * k) * .3, im.naturalWidth * k, im.naturalHeight * k); cv.getContext('2d').getImageData(0, 0, 1, 1); if (!gl.isContextLost()) { TX.pic = tex(6, cv); gl.activeTexture(gl.TEXTURE0); } } catch (e) { /* a picture from another site cannot be read: the drawer goes without it */ } }; im.src = o.photo; }
      gl.activeTexture(gl.TEXTURE0);
    }
    function mirrorTarget(w, h) { if (TX.mir && TX.mw === w && TX.mh === h) return; if (TX.mir) { gl.deleteTexture(TX.mir); gl.deleteFramebuffer(TX.mfb); gl.deleteRenderbuffer(TX.mrb); } TX.mir = TX.tex(7, null, w, h); TX.mfb = gl.createFramebuffer(); TX.mrb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, TX.mrb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.bindFramebuffer(gl.FRAMEBUFFER, TX.mfb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, TX.mir, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, TX.mrb); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE0); TX.mw = w; TX.mh = h; TX.fresh = true; }
    function draw(now, v) { if (!(RG && RG.state < 2 && RG.ready())) return paint(now, v, false); if (RG.fresh) { paint(now, v, false); RG.keep(v.W, v.H); } paint(now, v, true); }
    function paint(now, v, film) {
      const { px, py, rm } = v; let { W, H } = v; if (film) { const z = RG.size(W, H); if (!z) return paint(now, v, false); [W, H] = z; }
      // a two-second look at the frame times: a slow device gets a smaller mirror, drawn less often, and keeps it (no flapping)
      const gap = was ? now - was : 0; was = now; if (!film && RG && RG.state < 2) late.length = 0; else if (gap > 0 && gap < 400) late.push(gap);
      if (late.length > 8 && late.reduce((a, b) => a + b, 0) > 2000) { const m = late.slice().sort((a, b) => a - b)[late.length >> 1]; late.length = 0; S.stats.ms = +m.toFixed(1); if (!judged && frames > 20) { judged = true; lite = m > 24; S.stats.level = lite ? 1 : 0; } }
      const t = now / 1000, dt = Math.min(.05, last ? Math.max(0, t - last) : .016), asp = W / H; last = t; frames++; if (o.tick) o.tick(S, now, { asp, dt });
      const c = S.cam, CR = mul(ry(c.yaw + px * .03), rx(-(c.pitch - py * .02))), off = app(CR, [0, 0, c.dist]), CP = [c.t[0] + off[0], c.t[1] + off[1], c.t[2] + off[2]], fy = 1 / Math.tan(c.fov * PI / 360);
      S.view = { CP, CR, fy, asp, sx: c.sx, sy: c.sy };
      const near = Math.max(.25, c.dist - 16), far = c.dist + 40;
      // the parts that move
      const la = S.lid * S.lidA * PI / 180, LR = rx(-la), LO = HINGE.map((x, i) => x - app(LR, HINGE)[i]);
      const turns = S.key * TAU, KR = rx(turns), ID = rz(0);
      const phi = S.beat / 24 * TAU, DRm = rx(phi);
      // a pin passing the contact plucks its tooth: it dips and rings on, dying away
      const bt = ((S.beat % 24) + 24) % 24; for (const k in struck) delete struck[k]; (S.guest ? SCORE.concat([[22, 'A5']]) : SCORE).forEach(([b, n]) => { let d = bt - b; if (d < 0) d += 24; if (d < 1 && S.beat > 0) { const i = NOTES.indexOf(n); struck[i] = d * 60 / 84; } });
      for (const i in S.tapped) { const d = (now - S.tapped[i]) / 1000; if (d >= 0 && d < .7) struck[i] = d; }
      // the glass sits at an angle in the lid, as in old boxes, so that it looks down at the dancers
      const mn = app(mul(rx(.4 * S.lid), LR), [0, -1, 0]), mp = app(LR, [0, RIM + .02, MIR.cz - HZ]).map((x, i) => x + LO[i]), seen = S.lid > .5 && mn[0] * (CP[0] - mp[0]) + mn[1] * (CP[1] - mp[1]) + mn[2] * (CP[2] - mp[2]) > 0;
      const W2 = S.turn, ppl = ry(W2 + .1 * S.life * Math.sin(W2 * 3)), PO = [.05 * S.life * Math.sin(W2 * .5), .05 + S.bob - (1 - (S.rise == null ? 1 : S.rise)) * 2.1, .05 * S.life * Math.cos(W2 * .5)];
      const hall = S.arches == null ? S.hall : S.arches, ss = (x, a, b) => SC.ease(x, a, b);
      const list = () => {
        const L = [['table', ID, [0, 0, 0]], ['base', ID, [0, 0, 0]], ['plate', ID, [0, 0, 0]], ['body', ID, [0, 0, 0]], ['trim', ID, [0, 0, 0]], ['flora', ID, [0, 0, 0]], ['deck', ID, [0, 0, 0]], ['lid', LR, LO], ['lidflora', LR, LO],
          ['key', KR, [HX * 1.05, -1.3, 0]], ['drum', DRm, [0, DR.y, DR.z]], ['pins', DRm, [0, DR.y, DR.z]], ['combbase', ID, [0, 0, 0]],
          ['g1', rz(phi * 2), [-1.55, -1.28, .85]], ['g2', rz(-phi * 2 * 28 / 18 + .1), [-.62, -1.6, .85]], ['g3', rz(phi * 2 * 28 / 13), [.06, -1.32, .85]], ['fan', ry(phi * 26), [1.65, -1.2, .95]],
          ['drawer', ID, [0, 0, S.drawer * 2.35]]];
        if (TX.pic) L.push(['dpic', ID, [0, 0, S.drawer * 2.35]]);
        if (S.guest) L.push(['guest', DRm, [0, DR.y, DR.z]]);
        if (S.solo) { const k = .9 + .14 * S.life; L.push(['posy', ppl.map(x => x * k), PO]); } else L.push(['groom', ppl, PO], ['bride', ppl, PO]);
        for (let i = 0; i < NOTES.length; i++) { const age = struck[i], d = age == null || age > .6 ? 0 : -.03 * Math.exp(-age * 6) * Math.cos(age * 2 * PI * 17); L.push(['tooth' + i, ID, [0, d, 0]]); }
        if (hall > .001) {
          // eight gilt arches rise out of the velvet one after another, round the back of the floor
          for (let i = 0; i < 8; i++) { const a = PI * (.42 + i / 7 * 1.16), k = ss(hall, .05 + i * .07, .42 + i * .07), R = ry(a), p = [2.55 * Math.sin(a), -2.6 + 2.62 * k, 2.3 * Math.cos(a)]; if (k <= 0) continue; L.push(['arch', R, p]); [-1, 1].forEach(s => { const q = app(R, [s * .52, 1.93, 0]).map((x, j) => x + p[j]); L.push(['candle', ID, q]); if (hall > .5 + i * .05) L.push(['flame', ID, q]); }); }
          L.push(['chand', ry(t * .08), [0, lerp(7.6, 2.95, ss(hall, .1, .85)), -.2]]);
        }
        return L;
      };
      const L = list();
      const mesh = k => k.startsWith('tooth') ? G.teeth[+k.slice(5)] : G[k];
      const use = (k, mir) => {
        const { p, u } = film && !mir && RG.PR[k] || PR[k]; gl.useProgram(p); const f3 = (q, x) => u[q] && gl.uniform3fv(u[q], x), f1 = (q, x) => u[q] && gl.uniform1f(u[q], x), f2 = (q, a, b) => u[q] && gl.uniform2f(u[q], a, b);
        f3('uCP', CP); if (u.uCR) gl.uniformMatrix3fv(u.uCR, false, CR); f2('uF', fy / asp, fy); f2('uSh', c.sx, c.sy); f2('uNF', near, far); f1('uT', rm ? 3 : t % 3000); f1('uHall', S.hall); f1('uDusk', S.dusk); f1('uLife', S.life); f1('uMirror', mir ? 1 : 0); f3('uMp', mp); f3('uMn', mn);
        f1('uNight', th.night); f3('uWall', hex(th.wall)); f3('uDeep', hex(th.deep)); f3('uEn', hex(th.enamel)); f3('uEnG', hex(th.edge).map((x, i) => x / Math.max(.05, hex(th.enamel)[i]))); f3('uVel', hex(th.velvet)); if (film && !mir) RG.uniforms(u); return u;
      };
      const put = (u, [k, R, O]) => { const g = mesh(k); if (u.uPosy) gl.uniform1f(u.uPosy, k === 'posy' ? 1 : 0); gl.uniformMatrix3fv(u.uR, false, R); gl.uniform3fv(u.uO, O); gl.bindVertexArray(g.va); gl.vertexAttrib4f(5, 0, 0, 0, 1); gl.vertexAttrib4f(6, 0, 0, 0, 0); gl.drawElements(gl.TRIANGLES, g.n, gl.UNSIGNED_SHORT, 0); };
      const full = () => { gl.bindVertexArray(null); gl.depthMask(false); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthMask(true); };
      [0, 1, 2, 7].forEach(i => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, null); }); gl.activeTexture(gl.TEXTURE0);
      // the mirror: the same scene from the other side of the glass, every other frame and only while it can be seen
      const size = lite ? 256 : 512, mw = Math.round(size * Math.min(1, asp)), mh = Math.round(size * Math.min(1, 1 / asp)); mirrorTarget(mw, mh);
      if (seen && (frames % (lite ? 4 : 2) === 0 || TX.fresh || rm)) {
        TX.fresh = false; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TX.name); gl.bindFramebuffer(gl.FRAMEBUFFER, TX.mfb); gl.viewport(0, 0, mw, mh); gl.enable(gl.DEPTH_TEST); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        use('bg', true); full(); const u = use('mesh', true); if (u.uTex) gl.uniform1i(u.uTex, 0); L.forEach(q => { if (!/lid|table|drum|pins|tooth|comb|^g\d|fan|plate|base|drawer|dpic|guest/.test(q[0])) put(u, q); });
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, v.W, v.H);
      }
      if (film) {
        const dir = nor([-.72, .66, .38]), to = [0, -1, 0]; RG.light({ at: to.map((x, i) => x + dir[i] * 24), to, tan: .32, near: 14, far: 36, size: .45 });
        RG.shadow(() => { const { p, u } = RG.PR.cast || PR.cast; gl.useProgram(p); RG.uniforms(u); L.forEach(q => { if (q[0] !== 'table' && q[0] !== 'flame') put(u, q); }); });
        RG.open();
      } else { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, v.W, v.H); }
      use('bg'); full();
      let u = use('mesh'); const sampler = (unit, tx) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tx); gl.activeTexture(gl.TEXTURE0); if (u.uTex) gl.uniform1i(u.uTex, unit); };
      if (u.uRes) gl.uniform2f(u.uRes, W, H);
      sampler(0, TX.name); if (u.uPic) { gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, TX.pic); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(u.uPic, 6); } L.forEach(q => put(u, q));
      // the mirror's glass, then the pane over the movement: it only adds its shine
      sampler(7, TX.mir); put(u, ['mirror', LR, LO]);
      sampler(0, TX.name); gl.enable(gl.BLEND); gl.depthMask(false); gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE); put(u, ['glass', ID, [0, 0, 0]]); gl.disable(gl.BLEND); gl.depthMask(true); gl.bindVertexArray(null);
      gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE0);
      if (film) { const f = c.focus || c.dist; RG.close({ focus: f, blur: S.blur, most: .018, bloom: .22, from: 1.25, vig: .18, knee: .72, white: .4, contrast: .06 }); }
    }
    const st = SC.stage(host, Object.assign({ film: () => judged || !RG ? RG : { state: 0 } }, o), SRC, init, draw); if (st.ok) { st.state = S; st.film = () => !!(RG && RG.live); } return st;
  }
  // where a point of the box falls on a picture w by h, as the camera stands now
  function project(v, P, w, h) { const d = P.map((x, i) => x - v.CP[i]), R = v.CR, z = -(R[6] * d[0] + R[7] * d[1] + R[8] * d[2]); return [((R[0] * d[0] + R[1] * d[1] + R[2] * d[2]) * v.fy / v.asp / z + v.sx + 1) / 2 * w, (1 - ((R[3] * d[0] + R[4] * d[1] + R[5] * d[2]) * v.fy / z + v.sy)) / 2 * h]; }
  const tips = () => NOTES.map((n, i) => [toothX(i), DR.y + Math.sin(CONTACT) * (DR.r + .11) - .03, DR.z + Math.cos(CONTACT) * (DR.r + .11) + .2]);
  window.WaadLahn3D = { create, theme, plate, project, tips, pitch, SCORE, NOTES };
})();
