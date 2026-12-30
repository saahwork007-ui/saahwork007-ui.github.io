/* Waad — «mashrabiya» in real-time 3D: a carved walnut screen under climbing flowers, its six leaves folded aside, the names in
   gold in the doorway; behind it a Damascene court with a fountain, then a gallery of striped arches hung with lanterns, and at
   its end a garden at night where the couple stand under a flowered arch. The flowers come from bower.js, the couple from
   people.js; all the rest is made here in code. Units are metres, the floor is y = 0, the screen stands at z = 0 and the way
   leads towards -z. */
(function () {
  'use strict';
  const SC = window.WaadScene, CN = window.WaadCine, BW = window.WaadBower, PP = window.WaadPeople, { kit, rnd, sm } = window.WaadRawda3D.M, { lin, mul, rx, ry, rz, app } = SC.m, { clamp, lerp } = SC, PI = Math.PI, TAU = PI * 2;
  const nor = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); }, crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  // materials
  const WOOD = 1, STONE = 2, FLOOR = 4, WATER = 5, PLASTER = 6, BRASS = 7, LEAF = 8, PETAL = 9, GLASS = 10, MARBLE = 11, POT = 12, SOIL = 14, RUG = 15, DOVE = 16;
  const LEAVES = 6, LW = .533, LH = 4.2, UP = LH - 3.42, BACK = { w: 2.1, spring: 2.45, top: 3.62 };
  // the way: four bays of the gallery, BAY apart, then the garden with its arch at ZG. The names hang at NY in the doorway, at NZ under that arch
  const BAY = 2.6, ZG = -24, EY = 1.6, NY = 2.95, NZ = 3.72;

  // ---------- small tools ----------
  // a flat quad with one normal; uv in metres so that the grain and the joints keep their size
  function quad(K, a, b, c, d, col, m) {
    const n = nor(crs(c.map((x, i) => x - a[i]), d.map((x, i) => x - b[i]))), C = Array.isArray(col) ? col : lin(col), at = K.v.length / 12, len = (p, q) => Math.hypot(...p.map((x, i) => x - q[i])), u = len(a, b), v = len(a, d);
    [[a, 0, 0], [b, u, 0], [c, u, v], [d, 0, v]].forEach(([p, s, t]) => K.v.push(...p, ...n, ...C, m, s, t)); K.ix.push(at, at + 1, at + 2, at, at + 2, at + 3);
  }
  // a moulding with bevelled front and back edges, from a to b, lying in a plane whose normal is z: what every bar of the
  // screen is made of. The bevel is what catches the sun
  function bar(K, a, b, w, d, col, m = WOOD, z = 0, bev, open) { // open: no back and no ends, for the lattice, which is only seen from its face
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); if (L < 1e-4) return;
    const sx = -dy / L, sy = dx / L, h = w / 2, q = d / 2, e = bev || Math.min(w * .3, d * .25), P = [[-h, -q + e], [-h + e, -q], [h - e, -q], [h, -q + e], [h, q - e], [h - e, q], [-h + e, q], [-h, q - e]], C = lin(col), seed = (a[0] * 7.3 + a[1] * 3.1) % 3;
    for (let i = 0; i < (open ? 5 : 8); i++) { // the first five sides are the two flanks, the face and its two bevels
      const j = (i + (open ? 3 : 0)) % 8, [u0, w0] = P[j], [u1, w1] = P[(j + 1) % 8], nx = w1 - w0, nz = u0 - u1, l = Math.hypot(nx, nz) || 1, N = [sx * nx / l, sy * nx / l, nz / l], at = K.v.length / 12;
      [[a, u0, w0, 0, 0], [b, u0, w0, L, 0], [b, u1, w1, L, 1], [a, u1, w1, 0, 1]].forEach(([p, u, k, s, t]) => K.v.push(p[0] + sx * u, p[1] + sy * u, z + k, ...N, ...C, m, s + seed, (i + t) * .012 + seed));
      K.ix.push(at, at + 1, at + 2, at, at + 2, at + 3);
    }
    if (!open) [[a, -1], [b, 1]].forEach(([p, s]) => { const at = K.v.length / 12; P.forEach(([u, k]) => K.v.push(p[0] + sx * u, p[1] + sy * u, z + k, s * dx / L, s * dy / L, 0, ...C, m, u, k)); for (let i = 1; i < 7; i++) K.ix.push(at, at + i, at + i + 1); });
  }
  // the lattice: eight-pointed stars touching tip to tip (the khatam of Damascene screens), with a small ring in each,
  // cut to the rectangle and with shared pieces made once
  function lattice(K, x0, x1, y0, y1, nx, col, wid, dep, ring) {
    const t = (x1 - x0) / nx, ny = Math.max(1, Math.round((y1 - y0) / t)), th = (y1 - y0) / ny, seen = new Set();
    const clip = (a, b) => { let t0 = 0, t1 = 1; const dx = b[0] - a[0], dy = b[1] - a[1]; for (const [p, q] of [[-dx, a[0] - x0], [dx, x1 - a[0]], [-dy, a[1] - y0], [dy, y1 - a[1]]]) { if (p === 0) { if (q < 0) return null; } else { const r = q / p; if (p < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; } } } return [[a[0] + dx * t0, a[1] + dy * t0], [a[0] + dx * t1, a[1] + dy * t1]]; };
    const seg = (a, b) => { const c = clip(a, b); if (!c) return; const k = [c[0], c[1]].map(p => p.map(v => Math.round(v * 500)).join()).sort().join('|'); if (seen.has(k)) return; seen.add(k); const ang = Math.round(Math.atan2(c[1][1] - c[0][1], c[1][0] - c[0][0]) / (PI / 8)); bar(K, c[0], c[1], wid, dep + (((ang % 8) + 8) % 8) * .0012, col, WOOD, 0, 0, true); };
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
      const cx = x0 + (i + .5) * t, cy = y0 + (j + .5) * th, P = [];
      for (let k = 0; k < 16; k++) { const a = k / 16 * TAU, r = k % 2 ? .383 : .5; P.push([cx + Math.cos(a) * r * t, cy + Math.sin(a) * r * th]); }
      P.forEach((p, k) => seg(p, P[(k + 1) % 16]));
      if (ring) { const O = []; for (let k = 0; k < 8; k++) { const a = (k + .5) / 8 * TAU; O.push([cx + Math.cos(a) * .17 * t, cy + Math.sin(a) * .17 * th]); } O.forEach((p, k) => { seg(p, O[(k + 1) % 8]); if (k % 2 === 0) seg(p, P[(k * 2 + 1) % 16]); }); }
    }
  }
  const frameRect = (K, x0, x1, y0, y1, w, d, col, z = 0) => { bar(K, [x0, y0], [x1, y0], w, d, col, WOOD, z); bar(K, [x0, y1], [x1, y1], w, d + .002, col, WOOD, z); bar(K, [x0, y0 - w / 2], [x0, y1 + w / 2], w, d + .004, col, WOOD, z); bar(K, [x1, y0 - w / 2], [x1, y1 + w / 2], w, d + .006, col, WOOD, z); };
  const stud = (K, x, y, z, r) => K.ball([x, y, z], [r, r, r * .6], '#D9B066', BRASS, 6);

  // ---------- the screen ----------
  // one leaf about its own middle: a carved solid foot, the lattice above, brass studs and the pins it turns on
  function leaf(c) {
    const K = kit(), W = LW - .006, h = W / 2;
    frameRect(K, -h + .028, h - .028, .045, LH - .03, .056, .072, c.wood);
    bar(K, [-h + .056, .74], [h - .056, .74], .07, .08, c.wood); bar(K, [-h + .056, 2.52], [h - .056, 2.52], .05, .074, c.wood);
    // the raised panel at the foot, with a carved star
    quad(K, [-h + .05, .07, .012], [h - .05, .07, .012], [h - .05, .71, .012], [-h + .05, .71, .012], c.wood2, WOOD); quad(K, [h - .05, .07, -.012], [-h + .05, .07, -.012], [-h + .05, .71, -.012], [h - .05, .71, -.012], c.wood2, WOOD);
    [-1, 1].forEach(s => { frameRect(K, -h + .11, h - .11, .15, .63, .02, .012, c.wood, s * .022); const P = []; for (let k = 0; k < 16; k++) { const a = k / 16 * TAU, r = k % 2 ? .085 : .13; P.push([Math.cos(a) * r, .39 + Math.sin(a) * r]); } P.forEach((p, k) => bar(K, p, P[(k + 1) % 16], .014, .014 + (k % 4) * .001, c.wood, WOOD, s * .022)); stud(K, 0, .39, s * .03, .028); });
    lattice(K, -h + .05, h - .05, .77, 2.5, 2, c.wood, .022, .046, true);
    lattice(K, -h + .05, h - .05, 2.55, LH - .06, 3, c.wood, .017, .04, false);
    [.3, 1.0, 2.52, 3.2, 3.9].forEach(y => [-1, 1].forEach(s => stud(K, s * (h - .028), y, .04, .011)));
    return K;
  }
  // the fixed part: jambs, lintel, the transom screen over the leaves and a carved crest
  function screenFrame(c) {
    const K = kit();
    [-1, 1].forEach(s => { bar(K, [s * 1.71, 0], [s * 1.71, 4.55 + UP], .2, .2, c.wood); bar(K, [s * 1.845, 0], [s * 1.845, 4.55 + UP], .05, .13, c.wood2); [.12, 3.49 + UP, 4.44 + UP].forEach(y => { bar(K, [s * 1.6, y], [s * 1.82, y], .12, .23, c.wood2); stud(K, s * 1.71, y, .13, .034); }); });
    bar(K, [-1.82, 3.51 + UP], [1.82, 3.51 + UP], .15, .22, c.wood); bar(K, [-1.82, 3.62 + UP], [1.82, 3.62 + UP], .03, .26, c.wood2);
    bar(K, [-1.82, 4.55 + UP], [1.82, 4.55 + UP], .18, .24, c.wood); bar(K, [-1.98, 4.7 + UP], [1.98, 4.7 + UP], .07, .34, c.wood2);
    bar(K, [-1.62, .012], [1.62, .012], .03, .2, c.wood2);
    for (let i = -12; i <= 12; i++) stud(K, i * .132, 3.51 + UP, .115, .012);
    return K;
  }
  function transom(c) {
    const K = kit();
    lattice(K, -1.61, 1.61, 3.66 + UP, 4.45 + UP, 8, c.wood, .026, .05, true);
    return K;
  }

  // ---------- masonry ----------
  // a wall of coursed stone, light and dark courses in turn (ablaq), with a pointed opening left in it if asked
  const archY = (x, half, spring, top) => { const u = clamp(Math.abs(x) / half, 0, 1); return spring + (top - spring) * Math.pow(1 - Math.pow(u, 1.75), .62); };
  function wall(K, c, x0, x1, y0, y1, z, hole, face = 1) {
    const course = .27; let j = 0;
    for (let y = y0; y < y1 - 1e-3; y += course, j++) {
      const yt = Math.min(y1, y + course), col = j % 3 === 1 ? c.stone2 : c.stone, R = rnd(j * 37 + 11);
      let x = x0 - (j % 2) * .23;
      while (x < x1 - 1e-3) {
        const w = .46 + .2 * R(), a = Math.max(x0, x), b = Math.min(x1, x + w), shade = .94 + .1 * R(), tone = lin(col).map(v => v * shade), j0 = .006, zz = z + (R() - .5) * .006 * face; x += w;
        // j0 is the half joint round a stone; the slices that follow an arch are one stone and take none at their sides
        const piece = (p, q, lo, hi, side = j0) => { if (q - p < .02) return; const v = face > 0 ? [[p + side, lo(p) + j0, zz], [q - side, lo(q) + j0, zz], [q - side, hi - j0, zz], [p + side, hi - j0, zz]] : [[q - side, lo(q) + j0, zz], [p + side, lo(p) + j0, zz], [p + side, hi - j0, zz], [q - side, hi - j0, zz]]; quad(K, ...v, tone, STONE); };
        if (!hole) { piece(a, b, () => y, yt); continue; }
        const H = hole.half, hy = u => Math.max(y, Math.abs(u - hole.x) >= H || y < hole.base - .2 ? y : Math.min(yt, archY(u - hole.x, H, hole.spring, hole.top)));
        const cut = Math.max(a, Math.min(b, hole.x - H)), cut2 = Math.max(a, Math.min(b, hole.x + H));
        if (yt <= hole.base) { piece(a, b, () => y, yt); continue; }
        piece(a, cut, () => y, yt); piece(cut2, b, () => y, yt);
        const n = Math.max(1, Math.ceil((cut2 - cut) / .09)); for (let i = 0; i < n; i++) { const p = cut + (cut2 - cut) * i / n, q = cut + (cut2 - cut) * (i + 1) / n; if (hy(p) < yt - .004 || hy(q) < yt - .004) piece(p, q, hy, yt, 0); }
      }
    }
    // the mortar behind the joints
    if (!hole) quad(K, ...(face > 0 ? [[x0, y0, z - .012], [x1, y0, z - .012], [x1, y1, z - .012], [x0, y1, z - .012]] : [[x1, y0, z + .012], [x0, y0, z + .012], [x0, y1, z + .012], [x1, y1, z + .012]]), c.mortar, STONE);
  }
  // the inner face of an opening, and the ring of wedge stones round it, red and pale in turn
  function archRing(K, c, x, half, base, spring, top, z, depth, ring, alternate) {
    const P = []; for (let i = 0; i <= 36; i++) { const u = -Math.cos(i / 36 * PI); P.push([x + u * half, archY(u * half, half, spring, top)]); } P.unshift([x - half, base]); P.push([x + half, base]);
    for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1]; quad(K, [a[0], a[1], z], [b[0], b[1], z], [b[0], b[1], z - depth], [a[0], a[1], z - depth], c.stone, STONE); }
    const out = P.map((p, i) => { const q = P[Math.max(0, i - 1)], r = P[Math.min(P.length - 1, i + 1)], t = nor([r[0] - q[0], r[1] - q[1], 0]); return [p[0] - t[1] * ring, p[1] + t[0] * ring]; });
    for (let i = 1; i < P.length - 2; i++) { const col = alternate && Math.floor((i - 1) / 3) % 2 ? c.stone2 : c.voussoir, a = P[i], b = P[i + 1], e = out[i + 1], f = out[i], zz = z + .03;
      quad(K, [f[0], f[1], zz], [e[0], e[1], zz], [b[0], b[1], zz], [a[0], a[1], zz], col, STONE); quad(K, [a[0], a[1], zz], [b[0], b[1], zz], [b[0], b[1], z], [a[0], a[1], z], col, STONE); quad(K, [e[0], e[1], zz], [f[0], f[1], zz], [f[0], f[1], z], [e[0], e[1], z], col, STONE); }
    return { inner: P, outer: out };
  }
  const column = (K, c, x, z, h) => {
    const t = (y0, y1, r0, r1, col, m = MARBLE, k = 14) => K.tube(u => [x, lerp(y0, y1, u), z], u => lerp(r0, r1, u), 2, k, col, m);
    t(0, .09, .17, .17, c.stone2, STONE, 8); t(.09, .2, .14, .1, c.marble); K.tube(u => [x + .105 * Math.cos(u * TAU), .2, z + .105 * Math.sin(u * TAU)], .022, 20, 6, c.marble, MARBLE);
    K.tube(u => [x, lerp(.21, h - .3, u), z], u => .083 - .012 * u + .006 * Math.sin(u * PI), 8, 14, c.marble, MARBLE);
    K.tube(u => [x + .082 * Math.cos(u * TAU), h - .3, z + .082 * Math.sin(u * TAU)], .018, 20, 6, c.marble, MARBLE);
    t(h - .28, h - .09, .075, .15, c.marble, MARBLE, 8); K.box(x - .17, x + .17, h - .09, h, z - .17, z + .17, c.marble, MARBLE);
  };
  function courtyard(c) {
    const K = kit(), N = BACK, hole = { x: 0, half: N.w / 2, base: -1, spring: N.spring, top: N.top };
    // the back wall, with the arch that leads on
    wall(K, c, -3.5, 3.5, 0, 5.2, -3.6, hole);
    archRing(K, c, 0, N.w / 2, 0, N.spring, N.top, -3.6, .32, .2, true);
    // the side walls of the court, each with a small blind arch
    [-1, 1].forEach(s => { const L = kit(); wall(L, c, -1.8, 1.8, 0, 4.6, 0); archRing(L, c, 0, .55, 1.0, 2.15, 2.85, .02, .02, .13, true);
      const at = K.v.length / 12; for (let i = 0; i < L.v.length; i += 12) { const v = L.v.slice(i, i + 12); K.v.push(s * 3.5 - s * v[2], v[1], -1.8 + s * -v[0], -s * v[5], v[4], -s * v[3], ...v.slice(6)); } L.ix.forEach(j => K.ix.push(j + at)); });
    // a moulded cornice along the top
    [[-3.5, 3.5, -3.55]].forEach(([a, b, z]) => { K.box(a, b, 4.55, 4.68, z - .1, z + .08, c.stone, STONE); K.box(a, b, 4.68, 4.74, z - .1, z + .14, c.stone2, STONE); });
    return K;
  }
  // one bay of the gallery's side: a window with a lattice and lamplight behind it, in a wall of striped stone
  function bay(c) {
    const K = kit(), h = BAY / 2; wall(K, c, -h, h, 0, 4.2, 0, { x: 0, half: .56, base: .95, spring: 2.05, top: 2.8 }); archRing(K, c, 0, .56, .95, 2.05, 2.8, 0, .2, .13, true);
    quad(K, [-.6, .9, -.17], [.6, .9, -.17], [.6, 2.85, -.17], [-.6, 2.85, -.17], '#D98A3C', GLASS); const L = kit(); lattice(L, -.56, .56, .96, 2.8, 4, c.wood, .026, .03, true); for (let i = 2; i < L.v.length; i += 12) L.v[i] -= .09; const at = K.v.length / 12; L.v.forEach(x => K.v.push(x)); L.ix.forEach(j => K.ix.push(j + at));
    K.box(-.74, .74, .84, .95, -.05, .12, c.marble, MARBLE); K.box(-h, h, 4.2, 4.3, -.16, .1, c.stone, STONE); K.box(-h, h, 4.3, 4.36, -.18, .15, c.stone2, STONE); K.box(-h, h, 0, .16, -.05, .05, c.stone2, STONE); return K;
  }
  function arcade(c) {
    const K = kit(), z = -3.12;
    [-1.2, 1.2].forEach(x => column(K, c, x, z, 2.42)); [-2.75, 2.75].forEach(x => column(K, c, x, z, 2.42));
    const front = (x, half, top) => { const R = archRing(K, c, x, half, 2.42, 2.45, top, z + .1, .2, .17, true); return R; };
    front(0, 1.1, 3.72); front(-1.98, .66, 3.25); front(1.98, .66, 3.25);
    // the spandrels above the three arches, to a level top
    const spans = [[-2.75, -1.2, -1.98, .66, 3.25], [-1.2, 1.2, 0, 1.1, 3.72], [1.2, 2.75, 1.98, .66, 3.25]];
    spans.forEach(([a, b, x, half, top]) => { for (let i = 0; i < 24; i++) { const p = a + (b - a) * i / 24, q = a + (b - a) * (i + 1) / 24, lo = u => Math.abs(u - x) < half + .13 ? Math.min(3.98, archY(u - x, half + .14, 2.45, top + .17)) : 2.5; quad(K, [p, lo(p), z + .1], [q, lo(q), z + .1], [q, 3.98, z + .1], [p, 3.98, z + .1], Math.floor(i / 3) % 2 ? c.stone : c.stone, STONE); } });
    K.box(-2.95, 2.95, 3.98, 4.1, z - .16, z + .2, c.stone, STONE); K.box(-2.95, 2.95, 4.1, 4.15, z - .18, z + .24, c.stone2, STONE);
    return K;
  }
  // the house front round the screen, seen on wider pictures: two stone piers with a little screened window each
  function facade(c) {
    const K = kit();
    [-1, 1].forEach(s => { wall(K, c, s < 0 ? -7 : 1.88, s < 0 ? -1.88 : 7, 0, 5.0 + UP, -.02); K.box(s < 0 ? -7 : 1.88, s < 0 ? -1.88 : 7, 5.0 + UP, 5.1 + UP, -.1, .12, c.marble, MARBLE); K.box(s < 0 ? -2.0 : 1.88, s < 0 ? -1.88 : 2.0, 0, 4.76 + UP, -.14, .1, c.stone2, STONE); K.box(s * 2.0 - .02, s * 2.0 + .02, 0, 4.76 + UP, -.1, .14, c.marble, MARBLE);
      const x = s * 3.35; quad(K, [x - .55, 1.5, .0], [x + .55, 1.5, 0], [x + .55, 3.3, 0], [x - .55, 3.3, 0], '#22140C', SOIL); frameRect(K, x - .56, x + .56, 1.5, 3.3, .09, .09, c.wood2, .04); lattice(K, x - .52, x + .52, 1.55, 3.25, 4, c.wood, .022, .04, false); K.box(x - .7, x + .7, 1.3, 1.42, -.02, .24, c.marble, MARBLE); });
    wall(K, c, -1.88, 1.88, 4.74 + UP, 5.0 + UP, -.02); K.box(-1.88, 1.88, 5.0 + UP, 5.1 + UP, -.1, .12, c.marble, MARBLE);
    return K;
  }
  function ground(c) {
    const K = kit(); quad(K, [-9, 0, 11], [9, 0, 11], [9, 0, -4], [-9, 0, -4], c.floor, FLOOR); quad(K, [-26, 0, -4], [26, 0, -4], [26, 0, -60], [-26, 0, -60], c.floor, FLOOR); quad(K, [-.62, .012, -3.75], [.62, .012, -3.75], [.62, .012, ZG + 1.5], [-.62, .012, ZG + 1.5], c.rug, RUG); return K;
  }
  // the octagonal basin, its little fountain, and the water (drawn by itself, last)
  function basin(c) {
    const K = kit(), oct = (r, i) => [r * Math.sin((i + .5) / 8 * TAU), -1.9 + r * Math.cos((i + .5) / 8 * TAU)], ringQ = (r0, y0, r1, y1, col, m) => { for (let i = 0; i < 8; i++) { const a = oct(r0, i), b = oct(r0, i + 1), d = oct(r1, i + 1), e = oct(r1, i); quad(K, [a[0], y0, a[1]], [b[0], y0, b[1]], [d[0], y1, d[1]], [e[0], y1, e[1]], col, m); } };
    ringQ(.98, 0, .98, .05, c.stone2, STONE); ringQ(.98, .05, .9, .07, c.stone2, STONE); ringQ(.9, .07, .9, .27, c.marble, MARBLE); ringQ(.9, .27, .97, .3, c.marble, MARBLE); ringQ(.97, .3, .97, .35, c.marble, MARBLE); ringQ(.97, .35, .93, .37, c.marble, MARBLE); ringQ(.93, .37, .8, .37, c.marble, MARBLE); ringQ(.8, .37, .78, .34, c.marble, MARBLE); ringQ(.78, .34, .78, .12, c.tile, STONE); ringQ(.78, .12, .02, .1, c.tile, STONE);
    for (let i = 0; i < 8; i++) { const a = oct(.905, i), b = oct(.905, i + 1), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = [m[0] / .84, (m[1] + 1.9) / .84]; K.ball([m[0] + n[0] * .004, .17, m[1] + n[1] * .004], [.035, .035, .035], c.stone2, STONE, 6); }
    K.tube(u => [0, .1 + u * .52, -1.9], u => .09 - .045 * Math.sin(u * PI * .85), 12, 14, c.marble, MARBLE);
    K.surf((u, w) => { const a = w * TAU, r = .05 + .29 * u; return [r * Math.sin(a), .62 + .09 * u * u, -1.9 + r * Math.cos(a)]; }, 6, 28, c.marble, MARBLE, 1); K.surf((u, w) => { const a = w * TAU, r = .34 * u; return [r * Math.sin(a), .665 + .045 * u * u, -1.9 + r * Math.cos(a)]; }, 4, 28, c.marble, MARBLE);
    K.tube(u => [.34 * Math.sin(u * TAU), .71, -1.9 + .34 * Math.cos(u * TAU)], .018, 40, 6, c.marble, MARBLE); K.tube(u => [0, .66 + u * .16, -1.9], u => .03 - .018 * u, 4, 8, c.marble, MARBLE); K.ball([0, .84, -1.9], [.032, .04, .032], '#D9B066', BRASS, 8);
    return K;
  }
  const water = () => { const K = kit(), at = K.v.length / 12; K.v.push(0, .33, -1.9, 0, 1, 0, 1, 1, 1, WATER, 0, 0); for (let i = 0; i <= 8; i++) { const a = (i + .5) / 8 * TAU; K.v.push(.8 * Math.sin(a), .33, -1.9 + .79 * Math.cos(a), 0, 1, 0, 1, 1, 1, WATER, 0, 0); } for (let i = 0; i < 8; i++) K.ix.push(at, at + 1 + i, at + 2 + i); return K; };

  // ---------- jasmine ----------
  // a pointed leaf, folded a little along its middle; a star of five petals. Both are placed by a direction they face
  const basis = (d, spin) => { const n = nor(d), s0 = nor(crs(Math.abs(n[1]) < .9 ? [0, 1, 0] : [1, 0, 0], n)), t0 = crs(n, s0), c = Math.cos(spin), s = Math.sin(spin); return [s0.map((x, i) => x * c + t0[i] * s), t0.map((x, i) => x * c - s0[i] * s), n]; };
  const at3 = (o, F, x, y, z) => [0, 1, 2].map(i => o[i] + F[0][i] * x + F[1][i] * y + F[2][i] * z);
  function tri(K, a, b, c, col, m) { const n = nor(crs(b.map((x, i) => x - a[i]), c.map((x, i) => x - a[i]))), C = lin(col), at = K.v.length / 12; [a, b, c].forEach((p, i) => K.v.push(...p, ...n, ...C, m, i === 2 ? 1 : 0, i === 1 ? 1 : 0)); K.ix.push(at, at + 1, at + 2); }
  function blade(K, o, d, spin, len, col) { const F = basis(d, spin), w = len * .3, a = at3(o, F, 0, 0, 0), m = at3(o, F, 0, len * .48, -len * .07), t = at3(o, F, 0, len, .02), l = at3(o, F, -w, len * .45, 0), r = at3(o, F, w, len * .45, 0); tri(K, a, l, m, col, LEAF); tri(K, l, t, m, col, LEAF); tri(K, a, m, r, col, LEAF); tri(K, m, t, r, col, LEAF); }
  function bloom(K, o, d, spin, r, col) { const F = basis(d, spin); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, p = (k, rr, z) => at3(o, F, Math.cos(a + k) * rr * r, Math.sin(a + k) * rr * r, z * r), c = p(0, .1, .25), l = p(-.42, .72, .12), t = p(.04, 1.05, .28), q = p(.42, .72, .1); tri(K, c, l, t, col, PETAL); tri(K, c, t, q, col, PETAL); } K.ball(o.map((x, i) => x + F[2][i] * r * .25), [r * .14, r * .14, r * .14], '#E2B94E', PETAL, 4); }
  // sprays along a path: stems, leaves in clumps of uneven size, and flowers in front of them
  function vine(K, c, path, spread, leaves, flowers, seed, size = 1) {
    const R = rnd(seed), P = u => { const n = path.length - 1, k = Math.min(n - 1, Math.floor(u * n)), f = u * n - k; return path[k].map((x, i) => lerp(x, path[k + 1][i], f)); };
    K.tube(u => P(u).map((x, i) => x + .025 * Math.sin(u * 47 + i * 2.1)), .011 * size, 60, 4, c.stem, POT);
    for (let i = 0; i < leaves; i++) { const u = (i + R() * .8) / leaves, p = P(clamp(u, 0, 1)), k = .45 + .8 * Math.abs(Math.sin(u * 19 + seed)), o = [p[0] + (R() - .5) * spread * k, p[1] + (R() - .5) * spread * k, p[2] + (R() - .25) * spread * .6]; blade(K, o, [(R() - .5) * 1.4, (R() - .3) * 1.2, 1], R() * TAU, (.075 + .055 * R()) * size, i % 4 === 0 ? c.leaf2 : c.leaf); }
    for (let i = 0; i < flowers; i++) { const u = (i + R()) / flowers, p = P(clamp(u, 0, 1)), k = .45 + .7 * Math.abs(Math.sin(u * 19 + seed)), o = [p[0] + (R() - .5) * spread * k, p[1] + (R() - .5) * spread * k, p[2] + spread * (.18 + .25 * R())]; bloom(K, o, [(R() - .5) * 1.2, (R() - .4), 1], R() * TAU, (.03 + .014 * R()) * size, c.petal); }
  }
  function jasmine(c) {
    const K = kit(), z = -2.96, arc = x => archY(x, 1.24, 2.45, 3.9) + .02, top = []; for (let i = 0; i <= 14; i++) { const x = lerp(-1.24, 1.24, i / 14); top.push([x, arc(x), z]); }
    vine(K, c, top, .3, 330, 90, 3); vine(K, c, [[-1.2, 2.9, z], [-1.34, 2.3, z + .05], [-1.22, 1.6, z + .1], [-1.3, .9, z + .08]], .22, 90, 26, 7); vine(K, c, [[1.22, 2.8, z], [1.32, 2.35, z + .05], [1.26, 1.9, z + .08]], .2, 50, 14, 9);
    return K;
  }
  function pots(c) {
    const K = kit();
    [[-1.42, .5, 13], [1.42, .46, 17]].forEach(([x, z, seed]) => {
      K.tube(u => [x, u * .34, z], u => .11 + .09 * Math.sin(u * PI * .72), 10, 18, c.pot, POT); K.tube(u => [x + .185 * Math.cos(u * TAU), .34, z + .185 * Math.sin(u * TAU)], .02, 28, 6, c.pot, POT);
      K.surf((u, w) => [x + u * .17 * Math.sin(w * TAU), .325, z + u * .17 * Math.cos(w * TAU)], 2, 18, '#2A1B10', SOIL);
      const R = rnd(seed); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + R(), e = [x + Math.cos(a) * (.12 + .12 * R()), .55 + .3 * R(), z + Math.sin(a) * .14]; vine(K, c, [[x, .32, z], [(x + e[0]) / 2, .52, (z + e[2]) / 2], e], .17, 24, 6, seed + k * 5, .85); }
    });
    return K;
  }
  const flower = c => { const K = kit(); bloom(K, [0, 0, 0], [0, 1, .15], 0, .075, c.petal); blade(K, [0, -.008, 0], [0, 1, 0], 1.2, .11, c.leaf2); return K; };
  // lanterns of brass and warm glass on chains, under the arches
  function lanterns(c, stand) {
    const K = kit();
    [[0, 0, 0]].forEach(([x, y, z]) => {
      if (!stand) K.tube(u => [x, y + .26 + u * 1.3, z], .006, 2, 4, '#B8924E', BRASS); else { K.tube(u => [x + .05 * Math.cos(u * TAU), y + .33 + .05 * Math.sin(u * TAU), z], .006, 14, 4, '#C9A35C', BRASS); K.surf((u, w) => { const a = w * TAU, r = .02 + .07 * u; return [x + r * Math.sin(a), y - .12 - .06 * u, z + r * Math.cos(a)]; }, 2, 10, '#C9A35C', BRASS, 1); }
      K.surf((u, w) => { const a = w * TAU; return [x + (.02 + .1 * u) * Math.sin(a), y + .28 - .1 * u, z + (.02 + .1 * u) * Math.cos(a)]; }, 3, 8, '#C9A35C', BRASS, 1);
      K.tube(u => [x, y - .08 + u * .26, z], u => .06 + .045 * Math.sin(u * PI), 6, 8, c.glass, GLASS);
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; K.tube(u => [x + (.063 + .048 * Math.sin(u * PI)) * Math.sin(a), y - .08 + u * .26, z + (.063 + .048 * Math.sin(u * PI)) * Math.cos(a)], .006, 6, 4, '#C9A35C', BRASS); }
      K.surf((u, w) => { const a = w * TAU, r = .07 * (1 - u); return [x + r * Math.sin(a), y - .08 - .09 * u, z + r * Math.cos(a)]; }, 3, 8, '#C9A35C', BRASS);
    });
    return K;
  }

  // a bitter orange in a glazed pot: a round head of leaves with fruit and blossom in it
  function tree(c) {
    const K = kit(), R = rnd(31), Y = 1.72, r0 = .5; K.loft([0, 0, 0], [[.17, 0], [.24, .1], [.26, .3], [.22, .42], [.26, .46], [.24, .48]], c.pot, POT, 14, 18); K.surf((u, w) => [u * .22 * Math.sin(w * TAU), .45, u * .22 * Math.cos(w * TAU)], 2, 14, '#2A1B10', SOIL); K.tube(u => [.03 * Math.sin(u * 5), .44 + u * .95, .02 * Math.cos(u * 4)], u => .035 - .01 * u, 8, 7, c.stem, POT); K.ball([0, Y, 0], [r0 * .74, r0 * .74, r0 * .74], c.leaf, LEAF, 9);
    const on = (i, n) => { const y = 1 - (i + .5) / n * 2, a = i * 2.39996, q = Math.sqrt(1 - y * y); return [q * Math.cos(a), y, q * Math.sin(a)]; }; for (let i = 0; i < 300; i++) { const d = on(i, 300), k = r0 * (.72 + .34 * R()); blade(K, d.map((x, j) => x * k + (j === 1 ? Y : 0)), [d[0] + (R() - .5) * .9, d[1] + .3 + (R() - .5) * .8, d[2] + (R() - .5) * .9], R() * TAU, .15 + .06 * R(), i % 3 ? c.leaf : c.leaf2); }
    for (let i = 0; i < 17; i++) { const d = on(i, 17); K.ball(d.map((x, j) => x * r0 * .98 + (j === 1 ? Y - .03 : 0)), [.056, .054, .056], c.fruit, POT, 6); } for (let i = 0; i < 30; i++) { const d = on(i + .3, 30); bloom(K, d.map((x, j) => x * r0 * 1.06 + (j === 1 ? Y : 0)), d, R() * 6, .045, c.petal); } return K;
  }
  // a white dove. Flying, its wings beat in the vertex program (the fourth turn of an instance); sitting, they are folded
  const doveBody = (K, sit) => { K.surf((u, w) => { const a = w * TAU, r = .052 * Math.pow(Math.sin(Math.min(1, u * .92 + .05) * PI), .75) * (u < .3 ? .72 + .28 * sm(.12, .3, u) : 1), z = lerp(.19, -.17, u), y = sit ? lerp(.07, -.03, u) + (u < .25 ? .045 * (1 - u * 4) : 0) : .012 * Math.sin(u * PI); return [r * Math.sin(a), y + r * Math.cos(a), z]; }, 12, 9, '#FFFFFF', DOVE); K.surf((u, w) => { const q = (w - .5) * 2; return [q * (.02 + (sit ? .03 : .085) * u), (sit ? -.03 - .02 * u : .0) + .008 * Math.cos(q * 5), -.13 - .13 * u * (1 - .15 * q * q)]; }, 3, 6, '#F4F1F0', DOVE); K.tube(u => [0, sit ? .118 - .006 * u : .004, .185 + .03 * u], u => .009 * (1 - u * .8), 2, 5, '#E08A6A', POT); [-1, 1].forEach(s => K.ball([s * .026, sit ? .128 : .018, .165], [.006, .006, .006], '#1A1210', POT, 4)); };
  function dove() { const K = kit(); doveBody(K, false); [-1, 1].forEach(s => K.surf((u, w) => { const x = s * (.03 + .36 * u), ch = .125 * (1 - .75 * u * u); return [x, .02 + .03 * Math.sin(u * 2.6), .05 - .09 * u * u + (w - .75) * ch * 1.5]; }, 9, 4, u => [1, 1, 1].map(x => x * (1 - .10 * u)), DOVE, s < 0)); return K; }
  function perch() { const K = kit(); doveBody(K, true); [-1, 1].forEach(s => K.surf((u, w) => { const a = (w - .3) * 1.7; return [s * (.035 + .028 * Math.sin(u * PI) * Math.cos(a)), .045 - .055 * u + .055 * Math.sin(u * PI * .8) * Math.sin(a), .09 - .27 * u]; }, 7, 4, '#ECE8EA', DOVE, s < 0)); K.tube(u => [.018, -.05 - .05 * u, .0], .004, 1, 4, '#D9735A', POT); K.tube(u => [-.018, -.05 - .05 * u, .0], .004, 1, 4, '#D9735A', POT); return K; }
  // the town beyond the garden: flat roofs and domes with lit windows, and tall cypresses in front of them
  function town(c) {
    const K = kit(), R = rnd(9), T = lin(c.town); for (let i = 0; i < 90; i++) { const f = i % 3, z = -46 - f * 5 - 2 * R(), x = lerp(-27, 27, (i + .5) / 90) + R() * 1.4, w = .55 + .75 * R(), h = 1.2 + f * .8 + 1.2 * R() * R() + (i % 13 === 5 ? .8 : 0), col = T.map(v => v * (.72 + .22 * f + .2 * R())); K.box(x - w, x + w, 0, h, z - .6, z + .6, col, STONE); K.box(x - w - .05, x + w + .05, h, h + .09, z - .65, z + .65, col.map(v => v * 1.25), STONE);
      if (i % 7 === 4) { K.loft([x, h, z], [[w * .62, 0], [w * .62, .3], [w * .68, .34]], col, STONE, 4, 18); K.surf((u, q) => { const a = q * TAU, e = u * PI / 2, b = w * .66 * Math.pow(Math.cos(e), .8); return [x + b * Math.sin(a), h + .34 + w * .9 * Math.sin(e), z + b * Math.cos(a)]; }, 9, 18, c.dome, STONE); K.tube(u => [x, h + .34 + w * .9 + .4 * u, z], .022, 1, 4, '#D9B066', BRASS); }
      for (let k = 0; k < 4; k++) if (R() < .75) { const a = x + (R() - .5) * 1.5 * w, y = .9 + R() * Math.max(.1, h - 1.4), q = .05; const P = [[a - q, y], [a + q, y], [a + q, y + .13], [a, y + .19], [a - q, y + .13]], at = K.v.length / 12, C = lin('#FFB65C'); P.forEach(p => K.v.push(p[0], p[1], z + .62, 0, 0, 1, ...C, GLASS, 0, 0)); [1, 2, 3].forEach(n => K.ix.push(at, at + n, at + n + 1)); } }
    [-15, -10.6, -7.7, -5.2, -3.9, 4.1, 5.6, 7.9, 10.9, 14.6].forEach((x, i) => { const z = -31 - (i * 7 % 5) * 1.6, h = 5.4 + (i * 5 % 4) * .8; K.surf((u, w) => { const a = w * TAU, q = .72 * Math.pow(Math.sin(Math.min(1, u * .93 + .07) * PI), .62) * (1 - .45 * u) * (1 + .12 * Math.sin(a * 7 + u * 30) * (1 - u)); return [x + q * Math.sin(a), .1 + u * h, z + q * Math.cos(a)]; }, 22, 16, c.cypress, LEAF); }); return K;
  }
  // low walls of clipped green round the garden, and a line of small lights over it
  function garden(c) {
    const K = kit(); [-1, 1].forEach(s => { K.box(Math.min(s * 3.5, s * 4.5), Math.max(s * 3.5, s * 4.5), 0, .85, -27, -14.2, c.leaf, LEAF); K.box(Math.min(s * 3.3, s * 3.5), Math.max(s * 3.3, s * 3.5), 0, .32, -27, -14.2, c.stone, STONE); }); K.box(-16, -2.6, 0, .95, -28.2, -27.2, c.leaf, LEAF); K.box(2.6, 16, 0, .95, -28.2, -27.2, c.leaf, LEAF);
    WIRE.forEach(P => K.tube(u => P(u), .008, 26, 4, '#3A2A22', POT)); return K;
  }
  const WIRE = [-1, 1].flatMap(s => [[s * 2.4, 4.1, -13.6, s * 1.5, 5.5, ZG + .1, .9], [s * 2.75, 4.0, -13.6, s * 5.6, 4.6, ZG - 1, .7]]).map(([a, b, d, e, f, g, dip]) => u => [lerp(a, e, u), lerp(b, f, u) - dip * Math.sin(u * PI), lerp(d, g, u)]);
  const paper = () => { const K = kit(); K.surf((u, w) => { const a = w * TAU, q = Math.pow(Math.pow(Math.abs(Math.sin(a)), 5) + Math.pow(Math.abs(Math.cos(a)), 5), -.2), k = .155 * q * (1 + .08 * Math.sin(u * PI)); return [k * Math.sin(a), u * .32, k * Math.cos(a)]; }, 3, 16, '#FFC27A', GLASS); return K; };
  const pair = c => PP.part(K => PP.duo(K, { o: [.2, 0, 0], mat: m => m, lod: .45 }, { skin: '#D8A482', suit: c.suit, dress: c.dress, hair: '#2A1C16', hair2: '#4A3022', sash: c.dress }, { look: .30, train: .18, flare: .36 }));
  const veil = () => PP.part(K => K.surf((u, w) => { const q = (w - .5) * 2, f = .040 + .27 * Math.pow(u, .8); return [-.112 - .070 * sm(0, .35, u) + q * f, 1.560 - u * 1.40 + .010 * (1 - q * q) * (1 - u), .128 + .05 * u + .20 * u * u + .030 * Math.cos(q * 9) * u - .05 * q * q * (.4 + 1.6 * u)]; }, 16, 20, '#FFFFFF', 25));
  // what climbs on the screen itself (h), and on the house beside it for wide pictures (w); the garden has a whole arch of flowers (g)
  const FL = c => Object.assign({ stone: c.stone, stone2: c.marble, stem: c.stem, leaf: c.leaf, leaf2: c.leaf2, petal: '#FFF7F2', heart: '#F2C7A2', pearl: '#FBEFE6', gold: '#E2B94E' }, c.arch), MT = { stone: MARBLE, wood: POT, leaf: LEAF, petal: PETAL, pearl: MARBLE, gold: BRASS };
  const both = L => L.flatMap(([P, b, d]) => [-1, 1].map(s => [P.map(([x, y, z], i) => [s * x + (s > 0 ? .05 * Math.sin(i * 3 + y) : 0), y + (s > 0 ? .06 * Math.sin(i * 2 + x) : 0), z]), b, d]));
  const heroBoughs = both([[[[1.74, .1, .24], [1.60, 1.0, .28], [1.80, 2.0, .26], [1.62, 3.1, .30], [1.76, 4.3, .30]], .022, 2], [[[1.80, 4.2, .30], [1.52, 4.86, .36], [.95, 5.28, .40], [.25, 5.42, .40], [-.1, 5.4, .38]], .025, 2], [[[1.86, 5.0, .30], [1.60, 5.9, .32], [1.10, 6.5, .30], [.45, 6.74, .30]], .022, 2], [[[1.70, 4.4, .34], [1.44, 4.16, .42], [1.30, 3.7, .44], [1.27, 3.2, .42]], .016, 1], [[[1.2, 4.6, .36], [1.02, 4.32, .42], [.95, 3.95, .42]], .011, 0], [[[.62, 4.62, .36], [.55, 4.4, .42], [.52, 4.12, .42]], .010, 0], [[[1.72, .08, .7], [1.34, .26, .85], [1.0, .32, .9], [.78, .28, .86]], .022, 2], [[[1.7, .06, .6], [1.5, .7, .66], [1.26, 1.1, .64]], .019, 1]]);
  const heroBlooms = [[1.62, 4.32, .46, .20], [1.40, 4.62, .46, .15], [1.72, 4.72, .42, .155], [1.46, 4.05, .46, .11], [1.12, 5.02, .46, .13], [.66, 5.34, .46, .15], [.24, 5.46, .46, .12], [1.68, 2.5, .36, .11], [1.62, 1.2, .38, .12], [1.5, .22, .92, .20], [1.2, .15, 1.05, .155], [1.68, .5, .84, .14], [.95, .13, 1.1, .11]].flatMap(([x, y, z, q]) => [[x, y, z, q], [-x + .04, y - .05, z, q * .94]]).concat([[0, 5.50, .46, .19]]);
  const wideBoughs = both([[[[1.9, 5.3, .22], [2.8, 5.75, .26], [3.8, 5.62, .26], [4.9, 5.85, .26], [6.2, 5.7, .24]], .024, 2], [[[2.6, 5.7, .26], [2.52, 4.8, .3], [2.7, 4.0, .28], [2.55, 3.2, .26]], .016, 1], [[[4.5, 5.7, .26], [4.62, 4.9, .3], [4.42, 4.2, .28]], .014, 1], [[[2.1, .1, .5], [2.6, .5, .6], [3.4, .62, .6], [4.6, .5, .55]], .02, 2]]);
  const wideBlooms = [[2.4, 5.66, .4, .17], [3.3, 5.76, .4, .13], [4.3, 5.74, .4, .16], [2.6, 4.4, .38, .11], [2.4, .34, .8, .18], [3.0, .5, .8, .13], [3.9, .5, .76, .16]].flatMap(([x, y, z, q]) => [[x, y, z, q], [-x, y - .04, z, q]]);
  let BM = {}; const bower = (c, which) => { const k = JSON.stringify(c.tints) + c.leaf; if (BM.k !== k) BM = { k }; return BM[which] || (BM[which] = BW.make(FL(c), MT, Object.assign({ tints: c.tints }, which === 'g' ? { seed: 77 } : which === 'h' ? { bare: true, seed: 21, boughs: heroBoughs, blooms: heroBlooms } : { bare: true, seed: 5, boughs: wideBoughs, blooms: wideBlooms }))); };
  const PETALS = ['leaf', 'bloom', 'bud', 'puff'];

  // like WaadScene.upload, with room for more than 65 thousand corners
  function upload(gl, g) {
    const va = gl.createVertexArray(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g.v), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(g.ix), gl.STATIC_DRAW);
    let at = 0; [3, 3, 3, 1, 2].forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 48, at); at += n * 4; }); gl.bindVertexArray(null); return { va, n: g.ix.length };
  }

  // a screen out of the picture, between the sun and the floor before the door: only its shadow is seen
  function dapple(c) { const K = kit(); lattice(K, -1.9, 1.9, -1.35, 1.35, 9, c.wood, .05, .05, true); frameRect(K, -1.9, 1.9, -1.35, 1.35, .12, .06, c.wood); return K; }

  // ---------- making them, a few at a time so that the page is never held ----------
  const PARTS = { leaf, screen: screenFrame, transom, court: courtyard, arcade, facade, ground, basin, water, jasmine, pots, flower, lanterns, dapple, lampf: c => lanterns(c, true), bay, tree, dove, perch, town, garden, paper, pair, veil, b_arch: c => bower(c, 'g').arch() };
  PETALS.forEach(k => { PARTS['b_' + k] = c => bower(c, 'g')[k](); }); ['g', 'h', 'w'].forEach(k => { PARTS['grow_' + k] = c => bower(c, k).grow(); });
  let MC = null;
  function models(c, done) {
    const key = JSON.stringify(c); if (MC && MC.k === key) { if (MC.G) done(MC.G); else MC.wait.push(done); return; }
    const job = MC = { k: key, G: null, wait: [done] }, names = Object.keys(PARTS), G = {}; let i = 0;
    const step = () => { const t0 = performance.now(); while (i < names.length && performance.now() - t0 < 12) { G[names[i]] = PARTS[names[i]](c); i++; } if (i < names.length) setTimeout(step, 0); else { job.G = G; job.wait.splice(0).forEach(f => f(G)); } };
    setTimeout(step, 0);
  }

  // ---------- shaders ----------
  const COM = `#version 300 es
  precision highp float;
  uniform vec3 uCP; uniform mat3 uCR; uniform vec2 uF, uSh, uNF; uniform float uT, uEve, uNight, uReveal;
  uniform vec3 uSun, uSunC, uSky, uSkyTop, uHor;
  vec4 proj(vec3 W){ vec3 q = (W - uCP) * uCR; float n = uNF.x, f = uNF.y; return vec4(q.x * uF.x - uSh.x * q.z, q.y * uF.y - uSh.y * q.z, -q.z * (f + n) / (f - n) - 2. * f * n / (f - n), -q.z); }
  vec3 outc(vec3 c){ c = max(c, 0.); vec3 h = .7 + .3 * (1. - exp(-(c - .7) / .3)); c = mix(c, h, step(.7, c)); return pow(c, vec3(1. / 2.2)); }
  float hash(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  float fbm(vec2 p){ float s = .09, a = .5; for (int i = 0; i < 2; i++) { s += a * noise(p); p = mat2(.8, -.6, .6, .8) * p * 2.07 + 3.1; a *= .5; } return s; }
  uniform vec3 uLan; uniform float uShd;
  // the lamplight at W: the two lanterns that hang in the nearest bay, and in the garden the lights at the foot of the arch
  float lamps(vec3 W, vec3 n){ float g = step(W.z, -14.), z = W.z > -3.6 ? -2.5 : g > .5 ? -22.3 : clamp(round((W.z + 4.42) / 2.6), -3., 0.) * 2.6 - 4.42, s = 0.; for (int i = 0; i < 2; i++) { vec3 l = vec3((i == 0 ? -.98 : .98) * (1. + g * .5), mix(2.9, .9, g), z) - W; float d = length(l); s += clamp(dot(n, l / d) * .7 + .3, 0., 1.) / (1. + d * d * .55); } return s; }
  // while the names hang in the doorway, what lies behind them keeps a little darker
  float hush(vec3 W){ if (W.z > -.2 || uShd < .01) return 1.; vec3 P = uCP + (W - uCP) * ((.35 - uCP.z) / (W.z - uCP.z)); vec2 e = (P.xy - vec2(0., 2.95)) / vec2(1.75, 2.0); return 1. - uShd * smoothstep(1.25, .35, length(e)); }
  vec3 sky(vec3 d){ vec3 c = mix(uHor, uSkyTop, smoothstep(-.06, .32, d.y)); c += uSunC * .18 * pow(max(dot(d, uSun), 0.), 8.) * (1. - uEve); return c; }
  `;
  const MESHV = `layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec3 c; layout(location=3) in float m; layout(location=4) in vec2 uv; layout(location=5) in vec4 iA; layout(location=6) in vec4 iB; layout(location=7) in vec4 iC;
  uniform mat3 uR; uniform vec3 uO; uniform float uOrd; out vec3 W, N, C, L; out vec2 U; flat out float Mt;
  void main(){ vec3 q = p, k = n; if (m > 15.5 && m < 16.5) { float f = max(abs(p.x) - .05, 0.); q.y += iB.w * f * (1.2 + 1.6 * f); q.x *= 1. - .22 * abs(iB.w) * f * 2.; }
    float s1 = sin(iB.x), c1 = cos(iB.x), s2 = sin(iB.y), c2 = cos(iB.y), s3 = sin(iB.z), c3 = cos(iB.z); mat3 Y = mat3(c1, 0., -s1, 0., 1., 0., s1, 0., c1), X = mat3(1., 0., 0., 0., c2, s2, 0., -s2, c2), Z = mat3(c3, s3, 0., -s3, c3, 0., 0., 0., 1.), T = uOrd > .5 ? Z * X * Y : Y * X * Z;
    L = p; C = c * mix(vec3(1.), iC.rgb, iC.a); Mt = m; U = uv; W = uR * (T * q * iA.w + iA.xyz) + uO; N = uR * T * k; gl_Position = proj(W); }`;
  const FULL = `#version 300 es
  out vec2 v; void main(){ v = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.); gl_Position = vec4(v, .999999, 1.); }`;
  const NAMES = `#define LD uSun
  #define uKey uSunC
  #define uAmb uSky
  `;
  const SRC = {
    sh: [`#version 300 es
    precision highp float; uniform mat4 uLM; vec4 proj(vec3 W){ return uLM * vec4(W, 1.); }
    ` + MESHV, `#version 300 es
    precision highp float; void main(){}`],
    text: BW.TEXT(COM + CN.PICK),
    flora: BW.FLORA(COM + CN.PICK + NAMES, MESHV, 'c += C * uLan * lamps(W, n); c = mix(c, sky(normalize(vec3(-V.x, .08, -V.z))) * .85, (1. - exp(-max(dz - 9., 0.) * .035)) * .7);'),
    glow: [COM + `layout(location=0) in vec4 iP; layout(location=1) in vec4 iC; out vec2 v; out vec3 c; void main(){ v = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; vec4 q = proj(iP.xyz); q.xy += v * iP.w * uF; c = iC.rgb * iC.a; gl_Position = q; }`, `#version 300 es
    precision highp float; in vec2 v; in vec3 c; out vec4 o; void main(){ float r = length(v), a = pow(max(0., 1. - r), 2.6); if (a < .003) discard; o = vec4(c * a, 0.); }`],
    bg: [FULL, COM + CN.PICK + CN.LIGHT + `in vec2 v; out vec4 o;
    void main(){ vec3 d = normalize(uCR * vec3((v - uSh) / uF, -1.)); vec3 c = sky(d);
      c = mix(c, c * 1.25 + .04, smoothstep(.55, .8, fbm(d.xy * 3.2 + vec2(uT * .006, 0.))) * smoothstep(.0, .3, d.y) * (1. - uNight));
      vec2 s = d.xy / max(-d.z, .2) * 60.; float st = step(.985, hash(floor(s))) * smoothstep(.12, .03, length(fract(s) - .5)); c += vec3(1.2, 1.25, 1.4) * st * max(uNight, uEve) * smoothstep(.1, .3, d.y) * (.6 + .4 * sin(uT * 2. + hash(floor(s)) * 40.));
      c += (hash(v * 517. + .5) - .5) * .006; { vec3 m = normalize(vec3(.098, .362, -1.)); float a = acos(clamp(dot(normalize(d), m), -1., 1.)), k = max(uNight, uEve); c += k * (vec3(1.5, 1.42, 1.25) * smoothstep(.030, .027, a) * (.72 + .28 * fbm(d.xy * 46.)) + vec3(.30, .30, .42) * exp(-a * 9.)); }
      o = Q(vec4(outc(c), 1.), vec4(max(c, 0.), 80.)); }`],
    mesh: [COM + MESHV, COM + CN.PICK + CN.LIGHT + CN.SHADE + `in vec3 W, N, C, L; in vec2 U; flat in float Mt; out vec4 o;
  const vec3 RIM = vec3(.323, .508, -.798);
    float dark(vec3 W, vec3 n){
    #ifdef CINE
      return shade(W, n);
    #else
      return 1.;
    #endif
    }
    // contact shade: what stands on the floor darkens it just around its foot
    float contact(vec2 p){ float a = 1.; if (p.y < -3.7) { float z = mod(p.y + 3.12, 2.6); a *= 1. - .5 * step(-14., p.y) * exp(-max(length(vec2(abs(p.x) - 1.2, min(z, 2.6 - z))) - .15, 0.) * 9.); a *= 1. - .45 * exp(-abs(abs(p.x) - 2.95) * 5.) * step(-14., p.y); return a; } a *= 1. - .5 * exp(-max(length(vec2(abs(p.x) - 1.42, p.y - .48)) - .13, 0.) * 9.); a *= 1. - .45 * exp(-max(length(p - vec2(0., -1.9)) - .96, 0.) * 7.);
      a *= 1. - .5 * exp(-max(length(vec2(abs(p.x) - 1.2, p.y + 3.12)) - .15, 0.) * 9.); a *= 1. - .4 * exp(-abs(p.y + 3.56) * 5.); a *= 1. - .35 * exp(-abs(p.y) * 14.) * step(1.55, abs(p.x)); a *= 1. - .45 * exp(-length(vec2(abs(p.x) - 1.71, p.y * 1.4)) * 7.); return a; }
    vec3 light(vec3 A, vec3 n, float sh, float wrap, float ao){
      float nl = clamp((dot(n, uSun) + wrap) / (1. + wrap), 0., 1.);
      vec3 c = uSunC * nl * sh;
      c += mix(uSky, uSkyTop, n.y * .5 + .5) * (.34 + .1 * n.y) * ao;                      // the sky fills the shade, cooler than the sun
      c += vec3(.52, .34, .2) * uSunC.r * .16 * clamp(.6 - n.y * .5, 0., 1.) * ao;          // warm light back off the floor
      c += vec3(1., .72, .45) * .16 * pow(clamp(dot(n, RIM), 0., 1.), 2.) * (1. - uEve);   // a rim from behind
      c += uLan * lamps(W, n);
      return A * c; }
    void main(){
      vec3 n = normalize(N); if (!gl_FrontFacing && Mt > 7.5 && Mt < 9.5) n = -n; vec3 V = normalize(uCP - W); if (dot(n, V) < -.02) n = -n;
      float sh = dark(W, n), ao = 1., dist = length(uCP - W), nv = max(dot(n, V), 0.); vec3 A = C, c; float ro = .7, f0 = .04;
      // the deeper into the court, the later it comes up when the leaves open
      float depth = smoothstep(.3, -3.4, W.z);
      if (Mt < 1.5) {
        // walnut: long grain along each piece, darker rays, a little figure, worn brighter on the bevels
        float g = fbm(vec2(U.x * 3.1, U.y * 130.)), g2 = fbm(vec2(U.x * 1.2 + 7., U.y * 38.)), ring = .5 + .5 * sin(U.y * 520. + g * 14.);
        A *= .55 + .9 * g2; A = mix(A, A * vec3(.45, .36, .3), smoothstep(.45, .75, g) * .8); A *= .92 + .14 * ring; A = mix(A, A * 1.35 + .012, smoothstep(.62, .85, fbm(vec2(U.x * 9., U.y * 11.))) * .5);
        ro = .26 + .3 * g2; f0 = .05; ao = .62 + .38 * smoothstep(.0, .35, W.y + .08);
        n = normalize(n + (vec3(noise(U * vec2(8., 300.)), noise(U.yx * vec2(300., 8.)), .5) - .5) * .12);
      } else if (Mt < 2.5) {
        float g = fbm(L.xy * 5.3 + L.z * 3.), p = noise(W.xy * 60. + W.z * 37.); A *= .82 + .34 * g; A *= 1. - .22 * smoothstep(.72, .86, p); ro = .85; ao = .7 + .3 * smoothstep(0., .5, W.y);
        n = normalize(n + (vec3(noise(W.xy * 19.), noise(W.yz * 19.), noise(W.zx * 19.)) - .5) * .22);
      } else if (Mt < 4.5) {
        // limestone slabs laid in rows that break joint, with a star set in the middle of the court
        vec2 q = vec2(W.x, W.z) / vec2(.62, .44); q.x += .5 * mod(floor(q.y), 2.); vec2 f = fract(q), id = floor(q); float fw = max(fwidth(q.x), fwidth(q.y)) * 1.2;
        float joint = 1. - smoothstep(.014, .014 + fw, min(min(f.x, 1. - f.x) * .62, min(f.y, 1. - f.y) * .44) / .5); A *= .86 + .28 * hash(id) + .2 * (fbm(W.xz * 3.3) - .5); A = mix(A, A * .42, joint);
        vec2 r = W.xz - vec2(0., -1.9); float an = atan(r.y, r.x), rr = length(r), star = 1.22 + .2 * abs(cos(an * 4.)); float band = smoothstep(.03, .012, abs(rr - star)) + smoothstep(.03, .012, abs(rr - 1.12)); A = mix(A, A * vec3(.62, .4, .32), band);
        n = normalize(n + vec3(noise(W.xz * 23.) - .5, 0., noise(W.zx * 23. + 9.) - .5) * .1 + vec3(joint * (f.x - .5) * .5, 0., joint * (f.y - .5) * .5));
        ro = .42 + .3 * fbm(W.xz * 2.); ao = contact(W.xz); sh *= mix(1., ao, .6);
      } else if (Mt < 6.5) {
        // old plaster: trowel marks, warm, a shade of the arch round the top
        float g = fbm(W.xy * 2.6), g2 = fbm(W.xy * 11.); A *= .9 + .2 * g + .08 * (g2 - .5); ro = .9;
        // a faint painted rosette high in the niche, the way old Damascene plaster is decorated
        vec2 r = W.xy - vec2(0., 2.02); float an = atan(r.y, r.x), rr = length(r), line = min(abs(rr - .62 - .05 * abs(cos(an * 6.))), abs(rr - .73)); A = mix(A, A * vec3(.72, .5, .34), smoothstep(.02, .006, line) * .75); A *= 1. + .12 * smoothstep(.75, .1, rr);
        // a dado of star tiles along the foot of the niche, blue-green and cream
        if (W.y < 1.08) { vec2 q = fract(vec2(W.x, W.y - .62) / .23) - .5; float a = max(abs(q.x), abs(q.y)), b = (abs(q.x) + abs(q.y)) * .7071, st = min(a, b) - .3, fw = fwidth(st) + .002;
          vec3 tile = mix(vec3(.72, .6, .42), mix(vec3(.02, .16, .17), vec3(.05, .09, .2), step(.5, hash(floor(vec2(W.x, W.y - .62) / .23)))), smoothstep(fw, -fw, st)); tile = mix(tile, vec3(.55, .27, .08), smoothstep(.1 + fw, .1 - fw, min(a, b)));
          tile = mix(tile, vec3(.45, .36, .24), smoothstep(.47, .49, a)); A = W.y > 1.04 ? vec3(.3, .13, .04) : tile; ro = .28; n = normalize(n + (vec3(noise(W.xy * 30.), noise(W.yx * 30.), .5) - .5) * .1); }
        ao = .72 + .28 * smoothstep(.0, .5, .93 - abs(W.x)) * smoothstep(0., .5, W.y - .62);
        n = normalize(n + (vec3(noise(W.xy * 8.), noise(W.yx * 9.), .5) - .5) * .16);
      } else if (Mt < 7.5) {
        ro = .28; f0 = .6; A *= .55 + .45 * fbm(W.xy * 40.);
      } else if (Mt < 8.5) {
        ro = .45; A *= .75 + .5 * fbm(W.xy * 23.);
      } else if (Mt < 9.5) {
        ro = .7;
      } else if (Mt < 10.5) {
        float fl = .9 + .1 * sin(uT * 7. + W.x * 9.) * sin(uT * 11. + W.z * 5.);
        c = A * (.35 + max(uEve, uNight) * 2.5) * fl * (.75 + .25 * nv) * mix(1., hush(W), .6);
        o = Q(vec4(outc(c), 1.), vec4(c, dist)); return;
      } else if (Mt < 11.5) {
        float v = fbm(W.xy * 4. + fbm(W.zy * 3.) * 3.); A *= .93 + .14 * fbm(W.xz * 9.); A = mix(A, A * .72, smoothstep(.03, .0, abs(v - .5)) * .8); ro = .2; f0 = .045;
      } else if (Mt < 12.5) {
        A *= .8 + .4 * fbm(W.xy * 14. + W.z * 9.); ro = .6;
      } else if (Mt < 14.5) { ro = .95;
      } else if (Mt < 15.5) {
        // a woven runner: borders, and stars in lozenges down the middle
        float x = W.x / .62, y = W.z / .62, ax = abs(x), e = fwidth(x) * 1.3 + .004; vec2 q = vec2(x, fract(y * .75) * 2.66 - 1.33); float dm = abs(q.x) + abs(q.y) * .72, st = max(abs(q.x), abs(q.y)), sd = (abs(q.x) + abs(q.y)) * .7071, s8 = min(st, sd);
        vec3 base = C, gold = vec3(.62, .36, .12), pale = vec3(.78, .62, .44), dk = C * vec3(.35, .30, .45); A = base; A = mix(A, dk, smoothstep(e, -e, dm - .66)); A = mix(A, gold, smoothstep(e, -e, abs(dm - .66) - .025)); A = mix(A, pale, smoothstep(e, -e, s8 - .20)); A = mix(A, base, smoothstep(e, -e, s8 - .10));
        A = mix(A, dk, smoothstep(-e, e, ax - .74)); A = mix(A, gold, smoothstep(e, -e, abs(ax - .74) - .018)); { vec2 b = vec2((ax - .86) * 6., fract(y * 3.6) * 2. - 1.); A = mix(A, pale, smoothstep(.1, -.1, abs(b.x) + abs(b.y) - .62)); } A = mix(A, gold, smoothstep(-e, e, ax - .965));
        A *= .72 + .5 * fbm(W.xz * 21.) + .10 * sin(W.z * 420.) * smoothstep(9., 3., dist); ro = .95; ao = contact(W.xz);
      } else if (Mt < 16.5) { ro = .6; ao = 1.; c = vec3(0.);
      } else if (Mt < 24.5) { ro = Mt > 20.5 && Mt < 22.5 ? .5 : .62; }
      else if (Mt < 25.5) { ro = .6; A = vec3(.9, .88, .90) * .8; float f = .5 + .5 * sin(L.x * 60.); A *= .86 + .14 * f; } else ro = .8;
      c = light(A, n, sh, Mt > 7.5 && Mt < 9.5 ? .5 : Mt > 15.5 ? .4 : .08, ao); if (Mt > 15.5) c += A * (uSky + uSunC * .1) * .35;
      if (Mt > 7.5 && Mt < 9.5) c += A * uSunC * pow(clamp(dot(-uSun, n) * .5 + .5, 0., 1.), 2.) * .28 * sh;    // light through leaves and petals
      c += ggx(n, V, uSun, ro, vec3(f0)) * uSunC * sh * 1.6;
      c += sky(reflect(-V, n)) * f0 * (1. - ro) * (1. + 3. * pow(1. - nv, 4.)) * ao;
      // the water throws its light up under the arches and on the niche
      if (W.z < -.8 && W.y > .5 && W.y < 4.2) { float k = smoothstep(3.6, .4, length(vec2(W.x, W.z + 2.2))) * smoothstep(4.2, 1.2, W.y) * clamp(.45 - n.y, 0., 1.);
        vec2 q = vec2(W.x + W.z * .4, W.y) * 5.; float w = sin(q.x * 1.7 + uT * 1.3 + sin(q.y * 1.3 - uT)) * sin(q.y * 2.1 - uT * .9 + sin(q.x * 1.1 + uT * .7)); c += uSunC * vec3(.85, 1., 1.05) * pow(max(w, 0.), 3.) * k * .3; }
      // the court lies a little deeper in warm air than the screen does, so the two come apart
      c = mix(c, uHor * .62, smoothstep(-1.6, -4.2, W.z) * .13 * (Mt > 4.5 && Mt < 6.5 ? 0. : 1.));
      c *= mix(1., mix(.42, 1., uReveal), depth) * hush(W);
      c = mix(c, sky(normalize(vec3(-V.x, .08, -V.z))) * .85, (1. - exp(-max(dist - 9., 0.) * .035)) * .7);
      c += (hash(gl_FragCoord.xy + fract(uT) * 61.) - .5) * .008;
      o = Q(vec4(outc(c), 1.), vec4(clamp(c, 0., 14.), dist)); }`],
    // the water: the sky and the arch in it, rings from the fountain and from the flower that falls
    water: [COM + MESHV, COM + CN.PICK + CN.LIGHT + CN.SHADE + `in vec3 W, N, C, L; out vec4 o; uniform float uRing;
    void main(){ vec3 V = normalize(uCP - W); vec2 p = W.xz - vec2(0., -1.9); float r = length(p), r2 = length(W.xz - vec2(.22, -1.42));
      vec2 g = vec2(0.); g += p / max(r, .05) * cos(r * 34. - uT * 4.) * .05 * exp(-r * 1.6); g += vec2(noise(W.xz * 7. + uT * .5) - .5, noise(W.zx * 7. - uT * .4) - .5) * .09;
      if (uRing > 0.) { float front = uRing * .34; g += (W.xz - vec2(.22, -1.42)) / max(r2, .02) * sin((r2 - front) * 58.) * exp(-abs(r2 - front) * 12.) * .22 * exp(-uRing * .5); }
      vec3 n = normalize(vec3(g.x, 1., g.y)); vec3 R = reflect(-V, n); float fr = .04 + .96 * pow(1. - max(dot(n, V), 0.), 5.);
      vec3 env = sky(R); float arch = step(R.z, -.25) * smoothstep(.75, .35, abs(R.x / -R.z)) * smoothstep(1.5, .5, R.y / -R.z); env = mix(env, vec3(.62, .4, .24) * (uSunC * .6 + .25), arch * .8);
      vec3 deep = vec3(.012, .15, .17) * (uSunC * .7 + uSky); float sh = 1.;
    #ifdef CINE
      sh = shade(W, vec3(0., 1., 0.));
    #endif
      deep *= .5 + .7 * sh; float ca = pow(max(sin(W.x * 17. + uT * 1.4 + sin(W.z * 13.)) * sin(W.z * 19. - uT * 1.1 + sin(W.x * 11. + uT)), 0.), 3.); deep += uSunC * vec3(.1, .2, .18) * ca * sh;
      vec3 c = mix(deep, env, clamp(fr * 1.5 + .06, 0., 1.)) + ggx(n, V, uSun, .09, vec3(.04)) * uSunC * sh * 3.;
      c *= mix(1., mix(.42, 1., uReveal), .7) * hush(W); o = Q(vec4(outc(c), 1.), vec4(clamp(c, 0., 14.), length(uCP - W))); }`],
    // shafts of light that come through the lattice: three soft slanting sheets, added on top
    beam: [`#version 300 es
    precision highp float; uniform vec3 uCP; uniform mat3 uCR; uniform vec2 uF, uSh, uNF; uniform vec3 uSun; out vec2 q; out float k;
    void main(){ int i = gl_VertexID / 6, j = gl_VertexID % 6; vec2 c = vec2(j == 1 || j == 2 || j == 4 ? 1. : 0., j == 2 || j == 4 || j == 5 ? 1. : 0.);
      vec3 base = vec3(-1.1 + float(i) * .95, 4.6 - float(i) * .5, -.15), along = -uSun * 5.2, side = normalize(cross(along, vec3(0., 0., 1.))) * (.16 + .1 * float(i));
      vec3 W = base + along * c.y + side * (c.x - .5) * (1. + c.y * 2.2); vec3 v = (W - uCP) * uCR; float n = uNF.x, f = uNF.y; q = c; k = float(i);
      gl_Position = vec4(v.x * uF.x - uSh.x * v.z, v.y * uF.y - uSh.y * v.z, -v.z * (f + n) / (f - n) - 2. * f * n / (f - n), -v.z); }`,
      CN.PICK + `precision highp float; in vec2 q; in float k; uniform float uT, uAlpha; uniform vec3 uSunC; out vec4 o;
    void main(){ float a = sin(q.x * 3.14159); a *= a; a *= smoothstep(0., .18, q.y) * (1. - smoothstep(.45, 1., q.y)) * (.75 + .25 * sin(q.x * 17. + k * 3. + uT * .25)); vec3 c = uSunC * a * uAlpha * .05; o = vec4(c, 0.); }`],
    // gold dust turning in the light
    dust: [`#version 300 es
    precision highp float; uniform vec3 uCP; uniform mat3 uCR; uniform vec2 uF, uSh, uNF; uniform float uT, uPx; out float a;
    float h(float n){ return fract(sin(n * 91.345) * 47453.21); }
    void main(){ float i = float(gl_VertexID); vec3 W = vec3(-1.9 + 3.8 * h(i) + .12 * sin(uT * .13 + i), mod(h(i + 7.) * 4.4 - uT * (.015 + .02 * h(i + 3.)), 4.4) + .1, uCP.z - 1. - 7. * h(i + 11.) + .1 * cos(uT * .11 + i * 1.7));
      vec3 v = (W - uCP) * uCR; float n = uNF.x, f = uNF.y; gl_Position = vec4(v.x * uF.x - uSh.x * v.z, v.y * uF.y - uSh.y * v.z, -v.z * (f + n) / (f - n) - 2. * f * n / (f - n), -v.z);
      gl_PointSize = uPx * (.008 + .012 * h(i + 5.)) / max(-v.z, .5); a = pow(.5 + .5 * sin(uT * (.5 + h(i + 2.)) + i * 5.), 3.); }`,
      `precision highp float; in float a; uniform float uAlpha; out vec4 o;
    void main(){ float r = length(gl_PointCoord - .5); o = vec4(vec3(1.4, 1.05, .55) * smoothstep(.5, .1, r) * a * uAlpha * .5, 0.); }`]
  };
  SRC.dust[1] = '#version 300 es\n' + SRC.dust[1]; SRC.beam[1] = '#version 300 es\n' + SRC.beam[1];

  // ---------- the light of the hour ----------
  // eve 0: the low warm sun of the afternoon; eve 1: blue evening, the lanterns lit
  function hour(th, eve, t) {
    const night = th.night, mix3 = (a, b, k) => a.map((x, i) => lerp(x, b[i], k)), sway = .035 * Math.sin(t * .09);
    const day = night ? { sunC: [.34, .42, .68], sky: [.11, .13, .26], top: [.02, .03, .1], hor: [.13, .13, .28] } : { sunC: th.sun, sky: th.sky, top: th.top, hor: th.hor };
    const dusk = { sunC: [.42, .44, .74], sky: night ? [.12, .13, .27] : [.24, .20, .36], top: night ? [.02, .03, .1] : [.035, .05, .19], hor: night ? [.13, .13, .28] : [.50, .24, .34] };
    // the sun keeps its place; towards evening its light sinks into blue and the lanterns take over
    const az = -.72 + sway, el = .6, sun = [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)];
    return { sun, sunC: mix3(day.sunC, dusk.sunC, eve), sky: mix3(day.sky, dusk.sky, eve), top: mix3(day.top, dusk.top, eve), hor: mix3(day.hor, dusk.hor, eve), lan: [1.6, .86, .34].map(x => x * Math.max(eve * 1.25, night * 1.1)) };
  }
  function theme(tpl) {
    const L = (tpl.lux || {}).box || {};
    return Object.assign({ wood: '#6A3819', wood2: '#4E2912', stone: '#E2CDA9', stone2: '#A86F4C', voussoir: '#E8D6B4', mortar: '#B7A283', floor: '#D9C3A0', marble: '#EDE3D2', tile: '#3E7C7A', plaster: '#EBC69C', leaf: '#3F5C2C', leaf2: '#57763A', stem: '#5A4A2C', petal: '#FBF7EC', pot: '#A85A38', glass: '#FFC474', sun: [1.9, 1.38, .82], sky: [.46, .54, .74], top: [.17, .34, .66], hor: [.98, .72, .5], night: 0, rug: '#8E2A2C', fruit: '#E8862E', town: '#A98A92', dome: '#7FA0B4', cypress: '#1F3A2A', suit: '#1E1B26', dress: '#FFF9F2', tints: [[.86, .20, .42, .46], [1, .95, .92, .34], [1, .58, .42, .20]], gold: lin('#E0A94E'), ink: lin('#5A2A0A') }, L, (tpl.lux || {}).way);
  }

  // where each leaf stands when it has turned by k (0 shut, 1 open). i counts from the middle outwards, s is its side
  function leafPose(i, s, k) {
    const e = clamp(k, 0, 1.08), e1 = clamp(k, 0, 1), x = lerp(s * (LW * (i + .5)), s * (1.57 - (2 - i) * .07), e1 * e1 * e1), z = -.3 * Math.sin(e1 * PI / 2), a = -s * 1.47 * e;
    return { R: ry(a), O: [x, 0, z] };
  }

  // o.tick(S, now, { asp, dt }) sets S.cam { x, y, z, yaw, pitch, hv, sx, sy } (pitch > 0 looks down, hv is half the height at one metre),
  // S.open[6] (leaf by leaf), S.reveal, S.eve, S.nm (the names, 0..1), S.soft (how calm), S.drop (seconds since the flower left the arch, or -1)
  function create(host, o) {
    const th = o.theme, S = { cam: { x: 0, y: EY, z: 9.4, yaw: 0, pitch: 0, hv: .4, sx: 0, sy: 0 }, open: [1, 1, 1, 1, 1, 1], reveal: 1, eve: 0, nm: 0, soft: 0, lit: 1, E: 0, bu: 9, joy() { S.bu = 0; }, drop: -1, stats: { level: 0, ms: 0 }, ready: false };
    let gl, PR, G = null, RG = null, last = 0, was = 0, TX = null; const late = [], BUF = {}, small = matchMedia('(pointer:coarse)').matches || innerWidth < 600, r = rnd(17);
    // what stands along the way: lanterns [x y z size], trees, petals on the floor, sitting doves, paper lanterns
    const LAN = [[-.98, 2.9, -2.5, 1.15], [.98, 2.9, -2.5, 1.15], [-2.0, 2.3, -2.7, 1], [2.0, 2.3, -2.7, 1]], JOIN = [0, 1, 2, 3, 4];
    for (let k = 0; k < 4; k++) { const z = -4.42 - BAY * k; [[-.72, 3.0, 0, 1.3], [.72, 2.86, .1, 1.3], [0, 3.35, -.7, 1.5], [-1.9, 2.75, -.4, 1.1], [1.9, 2.9, -.3, 1.1], [-1.3, 3.4, .5, .95], [1.35, 3.45, .4, .95], [.38, 3.62, .6, .8], [-.42, 3.68, -.2, .8]].forEach(([x, y, d, q]) => LAN.push([x + .1 * (r() - .5), y + .12 * (r() - .5), z + d, q])); }
    const FLOORL = []; for (let k = 0; k < 9; k++) [-1, 1].forEach(s => FLOORL.push([s * (.84 + .05 * (k % 2)), 0, -14.6 - k * .92, .62 + .14 * (k % 2)])); [[1.24, 1.55, 1.15], [1.0, 1.95, .8], [1.6, 2.1, 1.3], [2.1, .5, 1.2], [2.6, 1.3, 1]].forEach(([x, z, q]) => [-1, 1].forEach(s => FLOORL.push([s * x, 0, ZG + z, q]))); [[1.35, 1.5, .95], [1.12, 1.95, .7], [1.62, 1.9, 1.15]].forEach(([x, z, q]) => [-1, 1].forEach(s => FLOORL.push([s * x, 0, z, q])));
    const TREE = [[-2.45, -.9, 1.05], [2.45, -.9, 1.05], [-2.5, -15.6, 1.2], [2.5, -15.6, 1.2], [-2.7, -18.4, 1.15], [2.7, -18.4, 1.15], [-2.9, -21.2, 1.25], [2.9, -21.2, 1.25], [-3.3, -25.2, 1.5], [3.3, -25.2, 1.5], [-5.2, -23.4, 1.6], [5.2, -23.4, 1.6], [-2.75, 1.25, 1.2], [2.75, 1.25, 1.2], [-4.6, 1.1, 1.3], [4.6, 1.1, 1.3]].map(([x, z, q]) => [x, 0, z, q, r() * 6, 0, 0, 0, 1, 1, 1, 0]);
    const PET = [], tint = () => { let k = r(); for (const t of th.tints) if ((k -= t[3]) < 0) return t; return th.tints[0]; }; for (let i = 0; i < 230; i++) { const T = tint(), a = i < 80 ? [(r() * 2 - 1) * 1.9, .3 + 2.6 * r()] : i < 140 ? [(r() * 2 - 1) * 1.5, lerp(-3.6, -14, r())] : [(r() * 2 - 1) * 2.4, lerp(-14, ZG + .4, r())]; PET.push([a[0], .016, a[1], .032 + .03 * r(), r() * 6, .1, 0, 0, T[0], T[1], T[2], 1]); }
    const SIT = [[-.92, LH + 1.42, .1, 1.5, 2.6], [-.62, LH + 1.42, .12, 1.4, .5], [1.12, LH + 1.42, .1, 1.5, -2.4], [-.62, .47, -1.13, 1.05, 2.2], [.72, .47, -1.24, 1.05, -2.3], [.34, .47, -1.05, 1, -2.9], [-.95, .1, ZG + 3.0, 1.1, 2.4], [1.02, .1, ZG + 2.5, 1.1, -2.2]].map(([x, y, z, q, a]) => [x, y, z, q, a, 0, 0, 0, 1, 1, 1, 0]), ND = 12, NF = 34, NP = 30, SKY = Array.from({ length: NP }, () => [r(), r(), r(), r()]);
    const row = (L, k = 1) => L.map((q, i) => [q[0], q[1], q[2], q[3] * k, i * 1.3, 0, 0, 0, 1, 1, 1, 0]);
    function init(g, programs) {
      gl = g; PR = programs; G = null; TX = null; RG = o.plain ? null : CN.rig(gl, SRC, { map: small ? 1024 : 1536 });
      models(th, parts => {
        if (gl.isContextLost()) return; const M = {}, inst = (k, base, L) => { M[k] = upload(gl, parts[base]); const n = typeof L === 'number' ? L : L.length, a = typeof L === 'number' ? new Float32Array(n * 12) : new Float32Array([].concat(...L)), b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, a, typeof L === 'number' ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); gl.bindVertexArray(M[k].va); [5, 6, 7].forEach((l, i) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 48, i * 16); gl.vertexAttribDivisor(l, 1); }); gl.bindVertexArray(null); BUF[k] = { b, n, a }; };
        ['ground', 'court', 'arcade', 'facade', 'screen', 'transom', 'basin', 'jasmine', 'pots', 'water', 'leaf', 'flower', 'dapple', 'bay', 'town', 'garden', 'b_arch', ...(o.solo ? [] : ['pair', 'veil'])].forEach(k => { M[k] = upload(gl, parts[k]); });
        ['g', 'h', 'w'].forEach(q => { const L = parts['grow_' + q]; M[q + '_stem'] = upload(gl, L.stem); PETALS.forEach(k => inst(q + '_' + k, 'b_' + k, L[k])); });
        inst('tree', 'tree', TREE); inst('pet', 'b_puff', PET); inst('fall', 'b_puff', NF); inst('sit', 'perch', SIT); inst('dove', 'dove', ND); inst('lan', 'lanterns', row(LAN)); inst('floorl', 'lampf', FLOORL.map((q, i) => [q[0], .18 * q[3], q[2], q[3], i * 1.3, 0, 0, 0, 1, 1, 1, 0])); inst('paper', 'paper', NP);
        { const va = gl.createVertexArray(), b = gl.createBuffer(), n = 420; gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, n * 32, gl.DYNAMIC_DRAW); [0, 1].forEach(l => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 32, l * 16); gl.vertexAttribDivisor(l, 1); }); gl.bindVertexArray(null); BUF.glow = { va, b, n, a: new Float32Array(n * 8) }; }
        const t = TX = gl.createTexture(), par = (k, v) => gl.texParameteri(gl.TEXTURE_2D, k, v); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, o.names ? o.names() : BW.names('', 'serif')); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); par(gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); par(gl.TEXTURE_MAG_FILTER, gl.LINEAR); par(gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); par(gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        G = M;
      });
    }
    // the later steps also shrink the canvas itself, to .8 and then .65 of a CSS pixel: the browser has fewer pixels to lay the words over
    function fit(v) {
      const cv = gl.canvas, cw = cv.clientWidth; if (S.stats.level < 2 || !cw) return v;
      const k = Math.min(1, (S.stats.level > 2 ? .65 : .8) * cw / v.W), W = Math.round(v.W * k), H = Math.round(v.H * k); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      return Object.assign({}, v, { W, H });
    }
    function draw(now, v) { if (!G) return; v = fit(v); if (!(RG && RG.state < 2 && RG.ready())) return paint(now, v, false); if (RG.fresh) { paint(now, v, false); RG.keep(v.W, v.H); } paint(now, v, true); }
    const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1], O0 = [0, 0, 0];
    function paint(now, v, film) {
      const { px, py, rm } = v; let { W, H } = v; const level = S.stats.level;
      // two seconds of frames decide: fewer pixels, fewer again, then no beams and dust. The film layer stays, so the pixel budget
      // holds; the shadow map is only redrawn when something moves. Never the key light or the text
      const gap = was ? now - was : 0; was = now; if (gap > 0 && gap < 1500 && !(RG && RG.state === 0)) late.push(gap);
      if (late.length >= 60 || (late.length > 6 && late.reduce((a, b) => a + b, 0) > 2500)) { const m = late.slice().sort((a, b) => a - b)[late.length >> 1]; late.length = 0; S.stats.ms = +m.toFixed(1); if (m > 20 && level < 3) { S.stats.level = level + 1; } }
      if (film && !RG.live) film = false; // the film layer may just have been given up
      if (film) { const z = RG.size(W, H, [1.1e6, 5.5e5, 3.2e5, 2.6e5][S.stats.level]); if (!z) return paint(now, v, false); [W, H] = z; }
      const t = rm ? 5 : now / 1000, dt = Math.min(.05, last ? Math.max(0, now / 1000 - last) : .016), asp = W / H; last = now / 1000; if (o.tick) o.tick(S, now, Object.assign(v, { asp, dt })); S.bu += dt;
      const c = S.cam, CP = [c.x, c.y, c.z], CR = mul(ry(c.yaw + px * .022), rx(-(c.pitch || 0) + py * .012)), fy = 1 / c.hv, near = .12, far = 90, h = hour(th, S.eve, t), z0 = CP[2], end = z0 < -9, lamp = Math.max(S.eve, th.night) * S.lit;
      const seen = z => z < z0 + .6, wide = asp > .75, list = [], many = []; // models one by one [key, turn, place], and those that repeat
      list.push(['ground', ID, O0]);
      if (seen(-.4)) { list.push(['screen', ID, O0], ['transom', ID, O0]); if (wide) list.push(['facade', ID, O0]); for (let i = 0; i < 3; i++) [-1, 1].forEach(s => { const p = leafPose(i, s, S.open[i * 2 + (s > 0 ? 1 : 0)]); list.push(['leaf', p.R, p.O]); }); }
      if (seen(-.6)) list.push(['pots', ID, O0]); if (seen(-3.6)) list.push(['court', ID, O0]); if (seen(-2.8)) list.push(['basin', ID, O0]);
      list.push(['town', ID, O0], ['garden', ID, O0]);
      const inn = S.open[0] > .05; if (inn) { JOIN.forEach(i => { if (seen(-3.12 - BAY * i)) list.push(['arcade', ID, [0, 0, -BAY * i]]); }); if (z0 < 6) for (let i = 0; i < 4; i++) if (seen(-3.6 - BAY * i - BAY)) [-1, 1].forEach(s => list.push(['bay', ry(-s * PI / 2), [s * 2.95, 0, -3.6 - BAY * (i + .5)]])); }
      if (inn) for (let i = 1; i < 4; i++) if (seen(-3.0 - BAY * i)) list.push(['pots', ID, [0, 0, -3.72 - BAY * i]]);
      let ring = 0; if (S.drop >= 0 && seen(-1.4)) { const d = Math.min(1, S.drop / 1.25), y = lerp(3.45, .315, d * d), sway = Math.sin(d * 9) * .1 * (1 - d); list.push(['flower', ry(d * 5 + Math.max(0, S.drop - 1.25) * .1), [.22 + sway, y, lerp(-2.9, -1.42, d)]]); ring = Math.max(0, S.drop - 1.25); }
      many.push('tree', 'sit', 'dove'); if (inn) many.push('lan', 'floorl'); else many.push('floorl'); if (z0 < -2) many.push('paper');
      const couple = z0 < 1 && !o.solo ? [['pair', ID, [.20, 0, ZG - .1]], ['veil', ID, [.20, 0, ZG - .1]]] : [];
      // the living things: doves on the wing, petals in the air, lanterns rising, points of light
      const GL = BUF.glow.a, warm = [1, .62, .30]; let ng = 0; const glow = (x, y, z, s, col, k) => { if (film) k *= .8; if (ng < BUF.glow.n && k > .003 && z < z0) GL.set([x, y, z, s, col[0], col[1], col[2], k], ng++ * 8); }, put = (k, i, q) => BUF[k].a.set(q, i * 12), send = k => { gl.bindBuffer(gl.ARRAY_BUFFER, BUF[k].b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, BUF[k].a); };
      for (let i = 0; i < ND; i++) {
        const fl = q => rm ? .3 : .15 + .85 * Math.sin(t * (9 + q % 3) + q * 2) * (.45 + .55 * Math.pow(.5 + .5 * Math.sin(t * .5 + q * 1.7), 2)), w = S.bu / 3.4 - i * .035;
        if (S.bu < 5 && i < 8) { // a flight that goes up past the camera
          const k = clamp(w, 0, 1), s = i & 1 ? 1 : -1, zb = end ? ZG + 1.4 : -1.4, X = s * (.25 + .1 * i) + s * (1.5 + .22 * i) * k * k, Y = .5 + (.6 + 5.6 * k) * k + .1 * i * k, Z = zb + (3.6 + .5 * i) * k; put('dove', i, [X, Y, Z, w > 0 && w < 1 ? 1.35 * Math.min(1, w * 8) * sm(1, .9, w) : 0, s * (.5 + .7 * k), -.45, -s * .25, rm ? .3 : .9 * Math.sin(t * 15 + i * 2), 1, 1, 1, 0]); continue; }
        const a = -t * (.20 + .012 * (i % 5)) + i * 1.05, R = 1.9 + (i % 4) * .75, zc = z0 - (end ? 12 : 10) - (i % 3) * 1.6; put('dove', i, [R * Math.cos(a), (z0 > 0 ? 5.9 : 4.9) + (i % 4) * .42 + .22 * Math.sin(t * .6 + i), zc + R * Math.sin(a), 1.35, -a + PI, -.05, .30, fl(i), 1, 1, 1, 0]); }
      send('dove');
      for (let i = 0; i < NF; i++) { const q = (i * .618) % 1, u = ((i * .37) % 1 + t * (.045 + .02 * q)) % 1, T = th.tints[i % th.tints.length]; put('fall', i, [(q * 2 - 1) * 1.9 + .25 * Math.sin(t * .7 + i * 2), 5.6 * (1 - u), z0 - 2.2 - ((i * .77) % 1) * 9, .034 + .018 * q, t * .8 + i, t * (.6 + q) + i, 0, 0, T[0], T[1], T[2], 1]); } send('fall');
      if (z0 < -2) { SKY.forEach((q, i) => { const u = (q[0] + t * .012 * (1 + q[1])) % 1, k = clamp((S.eve * 1.25 - .5 - q[2] * .5) * 5, 0, 1) * sm(0, .12, u) * sm(1, .85, u), z = lerp(-27, -44, q[3]), x = (q[1] < .5 ? -1 : 1) * (.09 + .34 * Math.abs(q[1] * 2 - 1)) * (z0 - z) + .4 * Math.sin(t * .3 + i), y = 1.4 + u * (4 + (z0 - z) * .34); put('paper', i, [x, y, z, 1.35 * k, i, .05 * Math.sin(t + i), 0, 0, 1, .95, .9, 1]); glow(x, y + .25, z, 1.1, warm, .34 * k); }); send('paper'); }
      LAN.forEach((q, i) => { const f = rm ? 1 : .88 + .12 * Math.sin(t * 5 + i * 3) * Math.sin(t * 3.1 + i), lt = clamp((S.lit * 14 + q[2]) * .8 + 1, 0, 1); if (inn) glow(q[0], q[1] + .06, q[2], .62 * q[3], warm, .52 * f * lamp * lt); }); FLOORL.forEach((q, i) => glow(q[0], .16 * q[3], q[2], .6 * q[3], warm, .42 * lamp * (rm ? 1 : .88 + .12 * Math.sin(t * 5 + i * 2))));
      if (z0 < 3) WIRE.forEach((P, j) => { for (let i = 1; i < 15; i++) { const p = P(i / 15); glow(p[0], p[1] - .05, p[2], .11, [1, .74, .42], 1.3 * lamp); glow(p[0], p[1] - .05, p[2], .4, warm, .22 * lamp); } });
      const zn = end ? ZG + .3 : .35, yn = end ? NZ : NY;
      if (S.nm > .01 && S.nm < .995 && !rm) for (let i = 0; i < 40; i++) { const q = S.nm * 1.5 - .25 - (i * .618 % 1) * .22, x = -(q - .6) * 2.09, y = yn + ((i * .381) % 1 - .5) * 1.7; glow(x, y + .1 * (i % 3), zn + .08, .05 + .04 * (i % 4), [1, .87, .62], .95 * Math.pow(.5 + .5 * Math.sin(t * 8 + i * 5), 2) * Math.min(1, S.nm * 6) * Math.min(1, (1 - S.nm) * 6)); }
      if (S.nm > .9) for (let i = 0; i < 10; i++) glow(((i * .618) % 1 - .5) * 1.6, yn + ((i * .381) % 1 - .5) * 1.5, zn + .08, .11, [1, .9, .7], .75 * Math.pow(Math.max(0, Math.sin(t * .9 + i * 2.1)), 10) * S.nm);
      if (S.bu < 3 && !rm) for (let i = 0; i < 46; i++) { const w = S.bu, a = i * 2.4, k = (1 - Math.exp(-w * 1.8)) * (.5 + 1.4 * (i * .37 % 1)); glow(k * Math.cos(a), .5 + k * .5 * Math.sin(a) + w * (.7 + .8 * (i * .71 % 1)), z0 - 7.4 + k * .5 * Math.sin(a * 1.3), .05 + .03 * (i % 3), i % 3 ? [1, .82, .5] : [1, .72, .8], .95 * Math.min(1, w * 6) * Math.max(0, 1 - w / 3)); }
      gl.bindBuffer(gl.ARRAY_BUFFER, BUF.glow.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, GL);

      const use = k => {
        const { p, u } = film && RG.PR[k] || PR[k]; gl.useProgram(p); const f1 = (q, x) => u[q] && gl.uniform1f(u[q], x), f2 = (q, a, b) => u[q] && gl.uniform2f(u[q], a, b), f3 = (q, x) => u[q] && gl.uniform3fv(u[q], x);
        f3('uCP', CP); if (u.uCR) gl.uniformMatrix3fv(u.uCR, false, CR); f2('uF', fy / asp, fy); f2('uSh', c.sx, c.sy); f2('uNF', near, far); f1('uT', t % 3000); f1('uEve', S.eve); f1('uNight', th.night); f1('uReveal', S.reveal); f1('uRing', ring); f1('uOrd', 0); f1('uShd', z0 > 2 ? (th.night ? .5 : .72) * S.nm : 0);
        f3('uSun', h.sun); f3('uSunC', h.sunC); f3('uSky', h.sky); f3('uSkyTop', h.top); f3('uHor', h.hor); f3('uLan', h.lan); if (film) RG.uniforms(u); return u;
      };
      const one = (u, [k, R, O]) => { const g = G[k]; gl.uniformMatrix3fv(u.uR, false, R); gl.uniform3fv(u.uO, O); gl.vertexAttrib4f(5, 0, 0, 0, 1); gl.vertexAttrib4f(6, 0, 0, 0, 0); gl.vertexAttrib4f(7, 1, 1, 1, 0); gl.bindVertexArray(g.va); gl.drawElements(gl.TRIANGLES, g.n, gl.UNSIGNED_INT, 0); };
      const lot = (u, k, O = O0) => { gl.uniformMatrix3fv(u.uR, false, ID); gl.uniform3fv(u.uO, O); gl.bindVertexArray(G[k].va); gl.drawElementsInstanced(gl.TRIANGLES, G[k].n, gl.UNSIGNED_INT, 0, BUF[k].n); };
      const full = () => { gl.bindVertexArray(null); gl.depthMask(false); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthMask(true); };
      const boughs = (u, light) => { gl.uniform1f(u.uOrd, 1); const set = (q, O) => { one(u, [q + '_stem', ID, O]); PETALS.forEach(k => lot(u, q + '_' + k, O)); }; if (seen(.2)) { set('h', O0); if (wide) set('w', O0); } if (z0 < 4) set('g', [0, 0, ZG]); else if (light) lot(u, 'g_bloom', [0, 0, ZG]); gl.uniform1f(u.uOrd, 0); if (light) { if (seen(-3)) one(u, ['jasmine', ID, O0]); if (inn) for (let i = 1; i < 5; i++) if (seen(-3 - BAY * i)) one(u, ['jasmine', ID, [0, 0, -BAY * i]]); lot(u, 'pet'); lot(u, 'fall'); } };
      if (film) {
        // three places to cast shadows in, one at a time: before the screen, the court, the garden
        const zone = z0 > 2.2 ? 0 : z0 > -6 ? 1 : 2, to = [[0, 2.1, -.2], [0, 1.6, -4.2], [0, 2.2, ZG + 2]][zone]; RG.light({ at: to.map((x, i) => x + h.sun[i] * 16), to, tan: zone ? .34 : wide ? .40 : .28, near: 5, far: 32, size: .07 });
        const turn = (S.open[0] + S.open[2] + S.open[4]) / 3, sway = h.sun.map(x => x.toFixed(2)).join(), drop = S.drop >= 0 && S.drop < 1.3;
        RG.shadow(() => { let u = use('sh'); list.forEach(q => { if (!['ground', 'facade', 'town'].includes(q[0])) one(u, q); }); if (zone < 2) one(u, ['dapple', ry(-.5 + .3 * turn), [-3.25 + .25 * turn + h.sun[0] * .3, 3.4, 5.75]]); else { one(u, ['b_arch', ID, [0, 0, ZG]]); couple.slice(0, 1).forEach(q => one(u, q)); } lot(u, 'tree'); lot(u, 'sit'); boughs(u, false); }, drop ? undefined : zone + (wide ? 'w' : 'n') + S.open.map(x => x.toFixed(3)).join() + sway, zone);
        RG.open();
      } else { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, v.W, v.H); }
      let u = use('mesh'); list.forEach(q => one(u, q)); many.forEach(k => lot(u, k)); couple.forEach(q => one(u, q)); one(u, ['b_arch', ID, [0, 0, ZG]]); boughs(use('flora'), true);
      if (seen(-2.8)) { u = use('water'); one(u, ['water', ID, O0]); } use('bg'); full();
      gl.enable(gl.BLEND); gl.depthMask(false); if (film) gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE); else gl.blendFunc(gl.ONE, gl.ONE);
      if (level < 3 && !rm) {
        gl.bindVertexArray(null); const beams = th.night ? 0 : 1 - S.eve;
        if (beams > .02 && z0 > -1) { u = use('beam'); if (u.uAlpha) gl.uniform1f(u.uAlpha, beams * (.4 + .6 * S.reveal)); gl.drawArrays(gl.TRIANGLES, 0, 18); }
        u = use('dust'); if (u.uAlpha) gl.uniform1f(u.uAlpha, .5 + .5 * S.reveal); if (u.uPx) gl.uniform1f(u.uPx, H * 1.3); gl.drawArrays(gl.POINTS, 0, level > 1 ? 40 : 110);
      }
      use('glow'); gl.bindVertexArray(BUF.glow.va); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, ng); gl.bindVertexArray(null);
      if (S.nm > .01 && z0 > zn + 1) { if (film) gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); else gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); u = use('text'); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TX); gl.uniform1i(u.uTx, 0); gl.uniform3fv(u.uO, [0, yn, zn]); gl.uniform1f(u.uWd, 2.15); gl.uniform1f(u.uA, S.nm); gl.uniform3fv(u.uGold, th.gold); gl.uniform3fv(u.uInk, th.ink); if (u.uD) gl.uniform1f(u.uD, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); if (film) { gl.colorMask(false, false, false, true); gl.blendFunc(gl.ONE, gl.ZERO); gl.uniform1f(u.uD, z0 - zn); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.colorMask(true, true, true, true); } }
      gl.disable(gl.BLEND); gl.depthMask(true); gl.bindVertexArray(null);
      if (film) RG.close({ focus: S.focus || (z0 > 2.2 || end ? 9.1 : 5), blur: S.stats.level < 3 ? (S.blur || 0) * .5 + .0075 * S.soft : 0, most: .016, bloom: .12, from: 1.45, vig: .28, knee: .74, white: .42, contrast: .16 });
      S.ready = true; if (o.drawn) { o.drawn(S); }
    }
    // dpr is set here: the stage's own rule would give up the shadows before any pixels
    const st = SC.stage(host, Object.assign({ dpr: 1.6, film: () => RG }, o), SRC, init, draw); if (st.ok) { st.state = S; st.film = () => !!(G && RG && RG.live); } return st;
  }
  const prepare = th => new Promise(ok => models(th, ok));

  window.WaadMashrabiya3D = { create, theme, prepare, names: BW.names, models, PARTS, LW, LH, EY, NY, NZ, ZG };
})();
