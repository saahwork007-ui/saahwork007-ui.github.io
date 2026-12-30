/* Waad — «hilal» in real-time 3D: an old town under the crescent of Ramadan. A lane of mud and stone houses with wooden
   lattice windows climbs towards a mosque and a mountain; the crescent comes up from behind it and the windows take light
   one after another; lanterns hang over the lane, stalls sell dates, bread and juice, and when the cannon flashes a long
   table is laid down the whole lane. All of it is made here in code. Units are metres, the ground is y = 0, the lane runs
   towards -z. */
(function () {
  'use strict';
  const SC = window.WaadScene, CN = window.WaadCine, { kit, rnd } = window.WaadRawda3D.M, { lin } = SC.m, { clamp, lerp } = SC, PI = Math.PI, TAU = PI * 2;
  const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  // materials
  const WALL = 1, WOOD = 2, WIN = 3, GROUND = 4, BRASS = 5, LAMP = 6, CLOTH = 7, FOOD = 8, DOME = 9, FUR = 10;
  const LANE = 2.6, BAY = 3, Z0 = 1.5, BAYS = 11; // lanterns hang over the lane every BAY metres from Z0

  // a flat quad with uv 0..1, counter-clockwise a b c d; the normal comes from the corners
  function quad(K, a, b, c, d, col, m) {
    const u = b.map((x, i) => x - a[i]), v = d.map((x, i) => x - a[i]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1, C = typeof col === 'string' ? lin(col) : col, at = K.v.length / 12;
    [[a, 0, 0], [b, 1, 0], [c, 1, 1], [d, 0, 1]].forEach(([p, s, t]) => K.v.push(...p, n[0] / l, n[1] / l, n[2] / l, ...C, m, s, t)); K.ix.push(at, at + 1, at + 2, at, at + 2, at + 3);
  }
  // a box of flat faces, without its underside
  function box(K, x0, x1, y0, y1, z0, z1, col, m) {
    quad(K, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], col, m); quad(K, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], col, m);
    quad(K, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], col, m); quad(K, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], col, m);
    quad(K, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], col, m);
  }
  const ball = (K, p, r, col, m, n = 5) => K.ball(p, [r, r, r], col, m, n);
  const cyl = (K, x, z, y0, y1, r0, r1, col, m, k = 10) => K.tube(u => [x, lerp(y0, y1, u), z], u => lerp(r0, r1, u), 2, k, col, m);
  const dome = (K, x, y, z, r, h, col, m = DOME) => K.surf((u, w) => { const a = w * TAU, e = u * PI / 2, q = r * Math.pow(Math.cos(e), .72) * (1 + .1 * Math.sin(e * 2)); return [x + q * Math.sin(a), y + h * Math.sin(e), z + q * Math.cos(a)]; }, 10, 20, col, m);

  // ---------- windows: the colour carries (when it lights, its own number, whether it is the guest's) ----------
  // o is the middle of the sill, f the way it faces: 'px', 'nx' or 'pz'
  function window_(K, W, x, y, z, f, w, h, when, guest, wood) {
    const d = f === 'px' ? [0, 0, -1] : f === 'nx' ? [0, 0, 1] : [1, 0, 0], n = f === 'px' ? [1, 0, 0] : f === 'nx' ? [-1, 0, 0] : [0, 0, 1];
    const at = (s, t, o) => [x + d[0] * s + n[0] * o, y + t, z + d[2] * s + n[2] * o];
    const id = W.length, col = [when, id % 97 / 97, guest ? 1 : 0];
    // the pointed top: the glass is drawn as a quad, the arch is cut out of it by the program
    quad(K, at(-w / 2, 0, .02), at(w / 2, 0, .02), at(w / 2, h, .02), at(-w / 2, h, .02), col, WIN);
    const bar = (a, b, c, e, o) => { quad(K, at(a, c, o), at(b, c, o), at(b, e, o), at(a, e, o), wood, WOOD); };
    bar(-w / 2 - .07, w / 2 + .07, -.09, 0, .07); bar(-w / 2 - .07, -w / 2, 0, h * .72, .05); bar(w / 2, w / 2 + .07, 0, h * .72, .05);
    W.push({ p: at(0, h / 2, .02), id, guest });
  }

  function town(th, W) {
    const K = kit(); K.roofs = []; const R = rnd(23), c = th.c, mud = c.mud.map(lin), tint = i => { const v = mud[i % mud.length], k = .86 + .3 * R(); return v.map(x => x * k); };
    // the ground
    quad(K, [-220, 0, 26], [220, 0, 26], [220, 0, -320], [-220, 0, -320], c.ground, GROUND);
    // lower quarters far away, seen from the hill of the cannon
    { const F = rnd(71); for (let k = 0; k < 110; k++) { const x = -110 + 190 * F(), z = -70 - 120 * F(), w = 2.5 + 4 * F(), h = 2 + 3 * F(), col = tint(k); if (Math.abs(x + 20) < 17 && z > -76) continue; box(K, x - w / 2, x + w / 2, 0, h, z - 3, z, col, WALL); if (k % 3 === 0) window_(K, W, x, h * .45, z, 'pz', .55, .75, .1 + .8 * F(), false, c.wood); if (k % 17 === 0) dome(K, x, h, z - 1.5, 1.2, 1.3, c.dome); } }
    const house = (x0, x1, z0, z1, h, i, front, side, step) => {
      const col = tint(i); box(K, x0, x1, 0, h, z0, z1, col, WALL);
      // parapet round the roof, a cornice under it and wooden beam ends
      const p = .16; [[x0 - .06, x1 + .06, z1 - p, z1 + .06], [x0 - .06, x1 + .06, z0 - .06, z0 + p], [x0 - .06, x0 + p, z0 + p, z1 - p], [x1 - p, x1 + .06, z0 + p, z1 - p]].forEach(([a, b, d, e]) => box(K, a, b, h, h + .34, d, e, col, WALL));
      if (step < 2) for (let q = x0 + .35; q < x1 - .2; q += .55) box(K, q, q + .09, h - .34, h - .24, z1, z1 + .2, c.wood, WOOD);
      if (step === 0 && z1 < 7 && z0 > -20) K.roofs.push([side > 0 ? x1 - .55 : x0 + .55, h, (z0 + z1) / 2]);
      // washing on a line, all of it moved by one wind
      if (R() < .3 && step < 2) { const y = h + 1.35, a = x0 + .5, b = x1 - .5, q = z0 + .7; [a, b].forEach(x => cyl(K, x, q, h, y, .025, .025, c.wood2, WOOD, 5)); K.tube(u => [lerp(a, b, u), y - .06 * Math.sin(u * PI), q], .008, 8, 4, c.wood2, WOOD); for (let x = a + .15; x < b - .45; x += .55) { const l = .4 + .35 * R(); quad(K, [x, y - l, q], [x + .4, y - l, q], [x + .4, y - .05, q], [x, y - .05, q], c.paper[Math.floor(R() * 5)], CLOTH); } }
      // things on the roof
      const r = R(); if (r < .2) { const rx = (x0 + x1) / 2, rz = (z0 + z1) / 2, rr = Math.min(x1 - x0, z1 - z0) * .32; cyl(K, rx, rz, h, h + .4, rr, rr, col, WALL, 14); dome(K, rx, h + .4, rz, rr, rr * 1.05, c.dome); cyl(K, rx, rz, h + .4 + rr * 1.05, h + .8 + rr * 1.05, .035, .01, c.brass, BRASS, 5); }
      else if (r < .42) { const rx = x0 + .7, rz = z0 + .9; box(K, rx - .4, rx + .5, h, h + .9, rz - .4, rz + .5, tint(i + 1), WALL); }
      else if (r < .55) for (let j = 0; j < 3; j++) K.loft([x0 + .5 + j * .42, h, z0 + .5 + (j % 2) * .2], [[.09, 0], [.19, .16], [.17, .34], [.08, .44], [.11, .5]], c.pot, FOOD, 7, 9);
      // windows: on the face towards the eye and on the face towards the lane
      const when = () => clamp((1 - sm(-46, 9, (z0 + z1) / 2)) * .78 + R() * .2 + Math.abs(x0) * .001, .02, .99);
      if (front) for (let fy = .9; fy < h - 1.1; fy += 1.55) for (let q = x0 + .75; q < x1 - .55; q += 1.25) if (R() < .72) window_(K, W, q, fy, z1, 'pz', .5 + .12 * R(), .74 + .2 * R(), when(), false, c.wood);
      if (side) { const x = side > 0 ? x1 : x0, f = side > 0 ? 'px' : 'nx';
        if (h > 2.6) { box(K, x - (side > 0 ? 0 : .06), x + (side > 0 ? .06 : 0), 0, 2.05, z1 - 1.45, z1 - .55, c.wood2, WOOD); }
        for (let fy = 2.35; fy < h - 1; fy += 1.5) for (let q = z0 + .8; q < z1 - .5; q += 1.3) if (R() < .7) {
          if (fy < 3 && R() < .35) { const a = Math.min(x, x + side * .42), b = Math.max(x, x + side * .42); box(K, a, b, fy - .14, fy, q - .55, q + .55, c.wood, WOOD); box(K, a, b, fy + 1.22, fy + 1.36, q - .58, q + .58, c.wood, WOOD); [-.52, .46].forEach(o => box(K, a, b, fy, fy + 1.22, q + o, q + o + .06, c.wood, WOOD)); window_(K, W, x + side * .4, fy + .06, q, f, .9, 1.1, when(), false, c.wood); }
          else window_(K, W, x, fy, q, f, .5, .78, when(), false, c.wood);
        } }
    };
    // two front rows along the lane, then rows that climb behind them
    [-1, 1].forEach(s => {
      let z = 10, i = s < 0 ? 0 : 2; while (z > -33) { const d = 3 + 1.4 * R(), h = (z > 3 ? 3 : 3.5) + 2 * R(), x0 = s < 0 ? -LANE - 3.2 : LANE, x1 = s < 0 ? -LANE : LANE + 3.2; house(x0, x1, z - d, z, h, i++, true, -s, 0); z -= d + .06; }
      [[5.9, 9.3, 4.6, 8], [9.5, 14, 5.4, 2], [14.4, 19.5, 5.8, -3]].forEach(([a, b, h0, from], row) => { let zz = from; while (zz > -44) { const d = 3.2 + 1.8 * R(), h = h0 + 2.4 * R(); house(s < 0 ? -b : a, s < 0 ? -a : b, zz - d, zz, h, i++, true, 0, row + 1); zz -= d + .5 + R(); } });
      // the far quarter: low blocks out to the sides, for wide screens
      for (let k = 0; k < 26; k++) { const x = s * (21 + 40 * R()), zz = -8 - 46 * R(), w = 3 + 3 * R(), h = 3 + 4 * R(); house(x - w / 2, x + w / 2, zz - 3, zz, h, k, k % 2 === 0, 0, 3); }
    });
    // the guest's own window: on the left of the lane, low enough to be seen from below and from above
    window_(K, W, -LANE + .02, 2.5, -4.6, 'px', .66, 1.02, 2, true, c.wood);
    return K;
  }

  function mosque(th, W) {
    const K = kit(), c = th.c, st = lin(c.stone), Z = -41;
    box(K, -7, 7, 0, 5.4, Z - 8, Z, st, WALL); box(K, -7.3, 7.3, 5.4, 5.8, Z - 8.3, Z + .3, st, WALL);
    for (let x = -6.4; x <= 6.4; x += .8) box(K, x - .18, x + .18, 5.8, 6.25, Z, Z + .2, st, WALL);
    for (let x = -5.4; x <= 5.4; x += 1.8) window_(K, W, x, 1.4, Z, 'pz', .9, 2.3, .06, false, c.wood);
    cyl(K, 0, Z - 3.5, 5.8, 7.6, 3.4, 3.4, st, WALL, 24); dome(K, 0, 7.6, Z - 3.5, 3.4, 3.8, c.dome); cyl(K, 0, Z - 3.5, 11.4, 12.6, .09, .03, c.brass, BRASS, 6); ball(K, [0, 12, Z - 3.5], .22, c.brass, BRASS);
    [-4.6, 4.6].forEach(x => { cyl(K, x, Z - 2, 5.8, 6.6, 1.3, 1.3, st, WALL, 16); dome(K, x, 6.6, Z - 2, 1.3, 1.5, c.dome); });
    [[-8.6, Z, 13.5], [8.6, Z - 1, 15.5], [15.5, Z + 8, 11.5]].forEach(([x, z, h]) => {
      cyl(K, x, z, 0, h * .62, .9, .72, st, WALL, 10); cyl(K, x, z, h * .62, h * .66, 1.12, 1.12, st, WALL, 14); cyl(K, x, z, h * .66, h * .86, .6, .52, st, WALL, 10); cyl(K, x, z, h * .86, h * .89, .8, .8, st, WALL, 14);
      cyl(K, x, z, h * .89, h * .97, .34, .34, st, WALL, 8); dome(K, x, h * .97, z, .5, .8, c.dome); cyl(K, x, z, h * .97 + .8, h + 1.5, .05, .02, c.brass, BRASS, 5);
      window_(K, W, x, h * .7, z + .62, 'pz', .34, .8, .1, false, c.wood);
      for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; ball(K, [x + 1.14 * Math.sin(a), h * .66 + .06, z + 1.14 * Math.cos(a)], .09, [0, 0, 0], LAMP, 4); }
    });
    return K;
  }

  // lines of paper flags over the lane
  const bayZ = i => Z0 - i * BAY;
  function flags(th) {
    const K = kit(), c = th.c;
    for (let i = 1; i < BAYS; i += 2) {
      const z = bayZ(i) - 1.5; K.tube(u => [lerp(-LANE, LANE, u), 4.85 - .4 * Math.sin(u * PI), z], .01, 16, 4, c.wood2, WOOD);
      for (let k = 0; k < 13; k++) { const u = (k + .5) / 13, x = lerp(-LANE, LANE, u), y = 4.85 - .4 * Math.sin(u * PI); quad(K, [x - .12, y - .3, z], [x, y - .34, z], [x + .12, y, z], [x - .12, y, z], c.paper[k % c.paper.length], CLOTH); }
    }
    return K;
  }
  // people: a long robe, a head and arms. h is the height, arm: the right arm hangs (0) or is left out (-1)
  function person(K, x, y, z, h, robe, skin, arm = 0) {
    K.loft([x, y, z], [[h * .13, 0], [h * .115, h * .2], [h * .105, h * .45], [h * .13, h * .68], [h * .115, h * .78], [h * .04, h * .82]], robe, FUR, 8, 12);
    K.ball([x, y + h * .885, z], [h * .07, h * .082, h * .07], skin, FUR, 7); K.ball([x, y + h * .93, z + .01], [h * .078, h * .05, h * .078], robe, FUR, 6);
    [-1, 1].forEach(s => { if (s > 0 && arm < 0) return; K.tube(u => [x + s * h * (.135 + .03 * u), y + h * (.73 - .3 * u), z], h * .03, 3, 6, robe, FUR); });
  }
  // on the roofs, all looking to the same place in the west
  function watchers(th, roofs) {
    const K = kit(), R = rnd(77), c = th.c; let first = null;
    roofs.forEach(([x, h, z], i) => { const n = 1 + Math.floor(R() * 3); for (let j = 0; j < n; j++) { const px = x + (j - (n - 1) / 2) * .48, ph = 1.25 + .5 * R() - (j === 2 ? .45 : 0), pz = z + (R() - .5) * .5, point = !first && i > 0 && x > 0; if (point) first = [px + ph * .135, h + ph * .73, pz, ph]; person(K, px, h, pz, ph, c.robe[(i + j) % c.robe.length], c.skin, point ? -1 : 0); } });
    K.hand = first || [2.4, 5, 0, 1.6];
    return K;
  }
  // the arm that rises and points; it turns about the shoulder
  function arm(th, h) { const K = kit(); K.tube(u => [0, h * .34 * u, 0], h * .03, 4, 6, th.c.robe[0], FUR); K.ball([0, h * .37, 0], [h * .03, h * .045, h * .02], th.c.skin, FUR, 5); return K; }
  // the man who wakes the town for the last meal before dawn, with his drum
  function drummer(th) { const K = kit(), c = th.c; person(K, 0, 0, 0, 1.75, c.robe[2], c.skin, -1); K.tube(u => [.3, 1.0, -.1 + .2 * u], .24, 2, 16, c.pot, WOOD); [-.1, .1].forEach(dz => K.ball([.3, 1.0, dz], [.23, .23, .015], c.plate, FOOD, 8)); K.tube(u => [.2 + .14 * u, 1.3 - .2 * u, .14], .018, 3, 5, c.wood, WOOD); K.ball([-.24, .92, .05], [.07, .1, .07], [0, lin('#FFB95C')[0], lin('#FFB95C')[1]], LAMP, 6); return K; }
  // the lane fills before the sunset: neighbours along both walls
  function folk(th) { const K = kit(), R = rnd(19), c = th.c; for (let i = 0; i < 22; i++) { const s = i % 2 ? 1 : -1, h = i % 7 === 3 ? 1.1 : 1.55 + .25 * R(); person(K, s * (1.45 + .65 * R()), 0, -4 - i * 1.22, h, c.robe[i % c.robe.length], c.skin); } return K; }
  // the hills far to the west are low: the crescent stands clear above them

  function stalls(th) {
    const K = kit(), c = th.c, R = rnd(5);
    const stall = (s, z, kind) => {
      const x = s * (LANE - .55), a = x - .5, b = x + .5;
      box(K, a, b, .72, .84, z - 1, z + 1, c.wood, WOOD); [[a + .05, z - .95], [b - .1, z - .95], [a + .05, z + .9], [b - .1, z + .9]].forEach(([p, q]) => box(K, p, p + .06, 0, .72, q, q + .06, c.wood2, WOOD));
      [[z - 1.05], [z + 1]].forEach(([q]) => cyl(K, x + s * .45, q, 0, 2.3, .03, .03, c.wood2, WOOD, 5));
      for (let k = 0; k < 8; k++) { const q0 = z - 1.15 + k * .29, col = c.paper[k % 2 ? 0 : 3]; quad(K, [x - s * .75, 1.98, q0], [x - s * .75, 1.98, q0 + .29], [x + s * .55, 2.42, q0 + .29], [x + s * .55, 2.42, q0], col, CLOTH); quad(K, [x - s * .75, 1.8, q0 + .02], [x - s * .75, 1.8, q0 + .27], [x - s * .75, 1.98, q0 + .29], [x - s * .75, 1.98, q0], col, CLOTH); }
      if (kind === 'dates') for (let k = 0; k < 3; k++) { const q = z - .65 + k * .65; K.loft([x, .84, q], [[.14, 0], [.27, .05], [.3, .12]], c.brass, BRASS, 5, 16); for (let j = 0; j < 46; j++) { const an = j * 2.4, r = .24 * Math.sqrt((j % 23) / 23); K.ball([x + r * Math.sin(an), .93 + (j > 22 ? .045 : 0) + .02 * R(), q + r * Math.cos(an)], [.045, .03, .03], c.date, FOOD, 4); } }
      if (kind === 'bread') for (let k = 0; k < 5; k++) for (let j = 0; j < 4 - (k % 2); j++) K.ball([x + (R() - .5) * .06, .88 + j * .06, z - .8 + k * .4], [.2, .035, .17], c.bread, FOOD, 7);
      if (kind === 'juice') { for (let k = 0; k < 3; k++) { const q = z - .6 + k * .6; K.loft([x, .84, q], [[.1, 0], [.19, .12], [.17, .28], [.06, .4], [.07, .5], [.1, .54]], c.juice[k], FOOD, 12, 16); for (let j = 0; j < 3; j++) cyl(K, x - s * .3, q - .15 + j * .15, .84, .96, .035, .045, c.juice[k], FOOD, 8); } }
      if (kind === 'soup') { K.loft([x, .84, z], [[.22, 0], [.4, .14], [.38, .34], [.3, .4], [.33, .44]], c.brass, BRASS, 10, 24); K.surf((u, w) => [x + u * .3 * Math.sin(w * TAU), 1.26, z + u * .3 * Math.cos(w * TAU)], 2, 18, c.soup, FOOD); for (let j = 0; j < 5; j++) K.loft([x - s * .3, .84 + j * .025, z + .65], [[.04, 0], [.1, .05], [.11, .07]], c.plate, FOOD, 4, 12); }
      // a lamp of the stall
      K.tube(t => [x - s * .7, lerp(1.62, 1.95, t), z], .006, 2, 4, c.brass, BRASS); ball(K, [x - s * .7, 1.55, z], .09, [0, lin('#FFB95C')[0], lin('#FFB95C')[1]], LAMP, 6);
    };
    stall(-1, -11, 'dates'); stall(1, -13.5, 'juice'); stall(-1, -15.8, 'soup'); stall(1, -18.2, 'bread');
    return K;
  }

  // the long table: a cloth with plates, dates, glasses, jugs and bread. It is laid all at once
  function table(th) {
    const K = kit(), c = th.c, R = rnd(41), Y = .5;
    for (let z = -2; z > -31; z -= .5) { quad(K, [-.62, Y, z], [.62, Y, z], [.62, Y, z - .5], [-.62, Y, z - .5], c.table, CLOTH); [-1, 1].forEach(s => quad(K, [s * .62, Y, s > 0 ? z - .5 : z], [s * .62, Y, s > 0 ? z : z - .5], [s * .68, .2, s > 0 ? z : z - .5], [s * .68, .2, s > 0 ? z - .5 : z], c.table2, CLOTH)); }
    for (let z = -2.5, i = 0; z > -30.6; z -= .72, i++) {
      [-1, 1].forEach(s => { const x = s * .4; K.loft([x, Y, z], [[.07, 0], [.15, .012], [.17, .025]], c.plate, FOOD, 3, 14); ball(K, [x, Y + .04, z], .055, c.bread, FOOD, 4); cyl(K, x - s * .2, z + .2, Y, Y + .13, .035, .05, c.juice[i % 3], FOOD, 7);
        // every house brought its own chair
        const k = (i * 7 + (s > 0 ? 3 : 0)) % 4, X = s * 1.04, sh = .3 + .04 * k, wc = k % 2 ? c.wood : c.wood2;
        if (k === 2) K.ball([X, .11, z], [.24, .1, .28], c.paper[i % c.paper.length], CLOTH, 6); else { cyl(K, X, z, 0, sh, .04, .03, wc, WOOD, 6); box(K, X - .2, X + .2, sh, sh + .06, z - .2, z + .2, k === 3 ? c.paper[(i + 1) % 5] : wc, k === 3 ? CLOTH : WOOD); if (k) box(K, X + s * .15, X + s * .2, sh, sh + .5, z - .19, z + .19, wc, WOOD); } });
      if (i % 3 === 0) K.loft([0, Y, z], [[.07, 0], [.13, .08], [.12, .2], [.04, .3], [.05, .38]], c.brass, BRASS, 8, 12);
      else if (i % 3 === 1) { K.loft([0, Y, z], [[.08, 0], [.2, .04], [.22, .08]], c.brass, BRASS, 4, 14); for (let j = 0; j < 16; j++) { const a = j * 2.4, r = .15 * Math.sqrt(j / 16); K.ball([r * Math.sin(a), Y + .09 + .01 * R(), z + r * Math.cos(a)], [.038, .026, .026], c.date, FOOD, 3); } }
      else { K.loft([0, Y, z], [[.1, 0], [.2, .09], [.21, .11]], c.plate, FOOD, 4, 14); ball(K, [0, Y + .06, z], .13, c.soup, FOOD, 6); }
    }
    return K;
  }

  // the cannon of the fast, on its own hill behind the town, with nothing but the evening sky behind it
  const CANNON = [-20, 12, -58];
  function cannon(th) {
    const K = kit(), c = th.c, [x, y, z] = CANNON;
    K.loft([x + .5, 0, z], [[15, 0], [12.5, 3.2], [9, 7], [5.6, 10.2], [3.6, 11.6], [2.8, 12], [.01, 12.02]], lin('#4E4038'), WALL, 40, 24);
    box(K, x - 1.2, x + 2.2, y - .1, y + .42, z - 1.1, z + 1.1, c.stone, WALL);
    K.tube(u => [x + .1 + u * 1.5, y + .42 + .55 + u * .55, z + u * .35], u => lerp(.27, .17, u), 8, 18, c.brass, BRASS);
    [0, .32, .9, 1].forEach(u => K.tube(a => { const r = lerp(.3, .2, u); return [x + .1 + u * 1.5, y + .42 + .55 + u * .55 + r * Math.cos(a * TAU), z + u * .35 + r * Math.sin(a * TAU)]; }, .035, 18, 5, c.brass, BRASS));
    ball(K, [x, y + .97, z], .24, c.brass, BRASS, 8);
    [-.45, .45].forEach(dz => { K.tube(a => [x + .35 + .48 * Math.cos(a * TAU), y + .9 + .48 * Math.sin(a * TAU), z + dz], .055, 28, 6, c.wood, WOOD); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; K.tube(u => [x + .35 + .46 * u * Math.cos(a), y + .9 + .46 * u * Math.sin(a), z + dz], .028, 2, 4, c.wood, WOOD); } ball(K, [x + .35, y + .9, z + dz], .09, c.brass, BRASS, 5); });
    return K;
  }
  // a cat, side view along x, standing on y = 0
  function cat(th) {
    const K = kit(), c = th.c.cat;
    K.ball([0, .24, 0], [.24, .13, .1], c, FUR, 10); K.ball([.24, .38, 0], [.1, .095, .09], c, FUR, 8);
    [-1, 1].forEach(s => K.tube(u => [.25 + s * .02, .45 + u * .09, s * .05], u => .035 * (1 - u) + .004, 3, 5, c, FUR));
    [[-.14, -.05], [-.1, .05], [.13, -.05], [.17, .05]].forEach(([x, z]) => K.tube(u => [x, u * .2, z], .028, 2, 6, c, FUR));
    K.tube(u => [-.22 - .16 * Math.sin(u * 1.6), .27 + .34 * u * u, 0], u => .035 * (1 - .4 * u), 10, 7, c, FUR);
    return K;
  }

  function build(th) { const W = [], T = town(th, W), Wa = watchers(th, T.roofs); return { W, hand: Wa.hand, town: T, mosque: mosque(th, W), flags: flags(th), watchers: Wa, arm: arm(th, Wa.hand[3]), drummer: drummer(th), folk: folk(th), stalls: stalls(th), table: table(th), cannon: cannon(th), cat: cat(th) }; }

  // ---------- shaders ----------
  const HEAD = `#version 300 es
  precision highp float;
  uniform vec3 uCP; uniform mat3 uCR; uniform vec2 uF, uSh; uniform float uT;` + CN.PICK + `
  uniform vec3 uTop, uMid, uHor, uMoonC, uAmb, uMoon, uMD; uniform float uDusk, uDim, uFlash;
  float hash(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  vec3 outc(vec3 c){ c = max(c, 0.); vec3 h = .72 + .28 * (1. - exp(-(c - .72) / .28)); c = mix(c, h, step(.72, c)); return pow(c, vec3(1. / 2.2)); }
  // the evening sky: a band of last light on the horizon that dies as the night comes on
  vec3 skyc(vec3 d){ float y = d.y; vec3 c = mix(uHor, uMid, smoothstep(-.02, .2, y)); c = mix(c, uTop, smoothstep(.14, .62, y));
    float w = exp(-max(y, 0.) * 9.) * (.45 + .55 * pow(max(dot(normalize(vec3(d.x, 0., d.z)), vec3(.34, 0., -.94)), 0.), 3.));
    c += vec3(.62, .2, .045) * w * (1. - uDusk * .86); return c * (1. - uDim * .55); }
  `;
  const VS = `layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec3 c; layout(location=3) in float m; layout(location=4) in vec2 uv;
  uniform mat3 uR; uniform vec3 uO; uniform float uS; out vec3 W, N, C; out vec2 U; flat out float Mt;
  vec4 proj(vec3 w){ vec3 q = (w - uCP) * uCR; float n = .25, f = 220.; return vec4(q.x * uF.x - uSh.x * q.z, q.y * uF.y - uSh.y * q.z, -q.z * (f + n) / (f - n) - 2. * f * n / (f - n), -q.z); }
  void main(){ W = uR * (p * uS) + uO; N = uR * n; C = c; U = uv; Mt = m;
    // paper and cloth move in one light wind; the higher the flag the more
    if (m > 6.5 && m < 7.5 && W.y > 1.7) { float k = (1. - uv.y); W.z += sin(uT * 2.3 + W.x * 3.1 + W.z) * .07 * k; W.x += sin(uT * 1.7 + W.z * 2.) * .025 * k; }
    gl_Position = proj(W); }`;
  const FS = `in vec3 W, N, C; in vec2 U; flat in float Mt; out vec4 o;
  uniform float uWave, uLit, uGuest, uLay, uTap[8]; uniform vec3 uFl;
  // the light that spills into the lane from doors, windows and stalls at W
  vec3 lamps(vec3 n){ float k = (` + Z0.toFixed(1) + ` - W.z) / ` + BAY.toFixed(1) + `; vec3 s = vec3(0.);
    for (int i = -1; i < 2; i++) { float b = floor(k + .5) + float(i); if (b < 0. || b > ` + (BAYS - 1).toFixed(1) + `) continue; float on = smoothstep(0., 1., uLit * ` + BAYS.toFixed(1) + ` - b);
      vec3 l = vec3(0., 3.3, ` + Z0.toFixed(1) + ` - b * ` + BAY.toFixed(1) + `) - W; l.x = clamp(-W.x, -1.3, 1.3) * .8; float d = length(l); s += vec3(1., .56, .22) * on * clamp(dot(n, l / d) * .65 + .35, 0., 1.) / (1. + d * d * .34); }
    return s * step(abs(W.x), 4.4); }
  void main(){
    vec3 n = normalize(N); vec3 V = normalize(uCP - W); if (dot(n, V) < 0.) n = -n;
    float dist = length(uCP - W), sh = 1.;
  #ifdef CINE
    if (dist < 34.) sh = shade(W, n);
  #endif
    vec3 A = C, c = vec3(0.), E = vec3(0.); float ro = .85, f0 = .03, ao = 1.;
    if (Mt < 1.5) {
      // mud plaster over stone: patches, a few bare courses low down, darker where the wall meets the ground
      vec2 q = vec2(W.x + W.z, W.y); float g = noise(q * 1.7) * .6 + noise(q * 6.) * .4; A *= .72 + .56 * g;
      vec2 b = q * vec2(2.3, 4.2); b.x += .5 * mod(floor(b.y), 2.); vec2 f = fract(b); float bare = smoothstep(1.4, .5, W.y + noise(q * .8) * .9);
      A = mix(A, A * (.62 + .5 * hash(floor(b))) * (.55 + .45 * step(.07, min(f.x, f.y))), bare);
      ao = .55 + .45 * smoothstep(0., 1.1, W.y); n = normalize(n + (vec3(noise(q * 9.), noise(q.yx * 9.), noise(q * 7. + 3.)) - .5) * .22);
    } else if (Mt < 2.5) {
      float g = noise(vec2((W.x + W.z) * 22., W.y * 2.5)); A *= .6 + .7 * g; ro = .45;
    } else if (Mt < 3.5) {
      // a window: pointed arch, a lattice of crossed wood, light and sometimes somebody behind it
      vec2 u = U; float arch = step(u.y, .66) + step(.66, u.y) * step(abs(u.x - .5), .5 * sqrt(max(1. - pow((u.y - .66) / .34, 2.), 0.)));
      if (arch < .5) discard;
      float tap = 0.; for (int i = 0; i < 8; i++) if (abs(uTap[i] - C.g) < .002) tap = 1.;
      float guest = step(.5, C.b), on = max(smoothstep(C.r, C.r + .035, uWave) * (1. - guest), max(tap, guest * uGuest));
      vec2 l = vec2((u.x - u.y * .7) * 6., (u.x + u.y * .7) * 6.); vec2 f = abs(fract(l) - .5); float bar = max(step(.38, max(f.x, f.y)), step(abs(u.x - .5), .025));
      vec3 warm = mix(vec3(1., .5, .14), vec3(1., .72, .34), hash(C.rg * 91.)); if (guest > .5) warm = vec3(1., .66, .2);
      float fig = 0.; if (hash(C.gr * 37.) > .74) { float x = u.x - .5 - .22 * sin(uT * (.14 + C.g * .2) + C.g * 40.); fig = max(smoothstep(.15, .12, length(vec2(x, (u.y - .46) * .8))), smoothstep(.24, .2, length(vec2(x * .9, (u.y - .1) * .62)))); }
      vec3 lit = warm * (1.55 - u.y * .7) * (.82 + .18 * hash(C.gr * 13.)) * (1. + guest * .6 + tap * .3); lit *= 1. - fig * .78;
      vec3 dk = vec3(.012, .018, .035) + skyc(reflect(-V, n)) * .22 * (1. - uDim);
      E = mix(dk, lit, on); E = mix(E, E * .18 + vec3(.028, .014, .006), bar * .92);
      o = Q(vec4(outc(E), 1.), vec4(E, dist)); return;
    } else if (Mt < 4.5) {
      vec2 q = W.xz * 2.6; q.x += .5 * mod(floor(q.y), 2.); vec2 f = fract(q) - .5; float id = hash(floor(q)); float stone = smoothstep(.5, .34, max(abs(f.x), abs(f.y)) + .06 * noise(W.xz * 9.));
      A *= (.6 + .6 * id) * (.45 + .55 * stone); ro = .5 + .4 * id; n = normalize(n + vec3(f.x, 0., f.y) * .5 * stone + (vec3(noise(W.xz * 11.), 0., noise(W.zx * 11.)) - .5) * .12);
      ao = .45 + .55 * smoothstep(0., .7, abs(abs(W.x) - 2.65) + step(9.9, W.z) * 9.);
    } else if (Mt < 5.5) {
      A *= .6 + .7 * noise((W.xy + W.z) * 14.); ro = .26; f0 = .55;
    } else if (Mt < 6.5) {
      // lantern glass: C.x says when it lights, the two others its colour
      float on = C.x > .001 || C.y > .001 ? smoothstep(0., 1., uLit * ` + BAYS.toFixed(1) + ` - C.x * ` + BAYS.toFixed(1) + `) : 1.;
      vec3 col = C.y + C.z > .001 ? vec3(C.y, C.z, .06 + C.z * .2) : vec3(1., .55, .18);
      float fl = .88 + .12 * sin(uT * 7. + W.x * 9. + W.z * 4.) * sin(uT * 11. + W.z * 5.);
      E = mix(col * .08 + skyc(reflect(-V, n)) * .15, col * (2.2 + .8 * max(dot(n, V), 0.)) * fl, on) * (1. - uDim * .7);
      o = Q(vec4(outc(E), 1.), vec4(E, dist)); return;
    } else if (Mt < 7.5) {
      // woven cloth with a border of small diamonds
      vec2 q = vec2(W.x * 14., W.z * 14.); A *= .9 + .16 * sin(q.x * 3.) * sin(q.y * 3.); if (W.y > .45 && W.y < .56) { float e = abs(abs(W.x) - .5); A = mix(A, vec3(.55, .34, .1), step(e, .06) * step(abs(fract(W.z * 6.) - .5) + e * 5., .42)); }
      ro = .9;
    } else if (Mt < 8.5) { ro = .34; f0 = .05; A *= .85 + .3 * noise(W.xz * 30. + W.y * 17.);
    } else if (Mt < 9.5) {
      ro = .75; f0 = .04; vec2 q = vec2(atan(N.x, N.z) * 7., W.y * 3.2); A *= .82 + .3 * noise(q * 2.); A *= 1. - .3 * step(.9, abs(fract(q.x) * 2. - 1.));
    } else { ro = .95; }
    float nl = max(dot(n, uMD), 0.);
    c = A * (uMoonC * nl * sh + mix(uAmb * .45, uAmb, n.y * .5 + .5) * ao + lamps(n) * 2.1 * ao);
    // windows that are lit warm the lane a little, and the flash of the cannon throws everything into day for a breath
    c += A * vec3(1., .5, .2) * uWave * .10 * smoothstep(5., 1., W.y) * step(abs(W.x), 3.4) * ao;
    if (uFlash > 0.) { vec3 l = uFl - W; float d = length(l); c += A * vec3(1., .72, .4) * uFlash * (46. / (8. + d * d * .35) + .4) * (.3 + .7 * max(dot(n, l / d), 0.)); }
    c += ggx(n, V, uMD, ro, vec3(f0)) * uMoonC * sh; c += skyc(reflect(-V, n)) * f0 * (1. - ro) * ao;
    c *= 1. - uDim * .6;
    // distant things sink into the evening air
    c = mix(c, skyc(normalize(vec3(-V.x, .03, -V.z))) * .8, (1. - exp(-max(dist - 24., 0.) * .012)) * .8);
    c += (hash(gl_FragCoord.xy + fract(uT) * 61.) - .5) * .006;
    o = Q(vec4(outc(c), 1.), vec4(clamp(c, 0., 14.), dist)); }`;
  const SKYV = HEAD + `out vec2 v; void main(){ v = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.); gl_Position = vec4(v, .999999, 1.); }`;
  const SKYF = HEAD + `in vec2 v; out vec4 o; uniform float uRise, uMR, uPh;
  float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * noise(p); p = mat2(.8, -.6, .6, .8) * p * 2.1 + 1.7; a *= .5; } return s; }
  float ridge(float a, float k, float h){ return h * (.45 + .55 * noise(vec2(a * k, 3.))) + h * .18 * noise(vec2(a * k * 4., 9.)) + h * .07 * noise(vec2(a * k * 17., 1.)); }
  void main(){ vec3 d = normalize(uCR * vec3((v - uSh) / uF, -1.)); vec3 c = skyc(d); float az = atan(d.x, -d.z), el = d.y;
    // stars: of many brightnesses, twinkling more near the horizon
    vec2 g = vec2(az * 70., el * 70.); vec2 id = floor(g), f = fract(g) - .5; float h = hash(id); vec2 off = vec2(hash(id + 3.), hash(id + 7.)) - .5;
    float star = step(.93, h) * smoothstep(.14, .0, length(f - off * .6)) * (.25 + 2.2 * pow(hash(id + 11.), 5.)) * (1. - (.55 * smoothstep(.45, .02, el)) * (.5 + .5 * sin(uT * (2. + h * 5.) + h * 60.)));
    // the moon: lit by the sun under the horizon, the rest of the disc faint with earth light; uPh is its age (0 new, pi full)
    vec3 m = uMoon, mx = normalize(cross(vec3(0., 1., 0.), m)), my = cross(m, mx); float mz = dot(d, m); vec2 q = vec2(dot(d, mx), dot(d, my)) / uMR; float r = length(q);
    vec3 moon = vec3(0.); float disc = 0.;
    if (mz > 0.) {
      vec2 L = normalize(vec2(-.45, -.89)); float aa = .035; disc = smoothstep(1. + aa, 1. - aa, r) * min(uRise * 1.6, 1.);
      vec3 nn = vec3(q, sqrt(max(1. - r * r, 0.))), sun = vec3(L * sin(uPh), -cos(uPh)); float cut = smoothstep(-.03, .07, dot(nn, sun)); float tex = .82 + .3 * fbm(q * 3.2 + 5.);
      moon = disc * (cut * vec3(1.62, 1.46, 1.12) * tex * uRise + (1. - cut) * (c * .8 + vec3(.02, .028, .045) * tex * uRise));
      moon += vec3(1., .82, .5) * exp(-max(r - 1., 0.) * 3.4) * .09 * uRise * (1. - disc);
    }
    c += vec3(.85, .9, 1.) * star * (.25 + .75 * uDusk) * (1. - disc);
    c = mix(c, c * (1. - disc) + moon, step(0., mz));
    // thin clouds in layers that drift before the crescent
    float cl = smoothstep(.5, .85, fbm(vec2(az * 3.2 + uT * .008, el * 17.))) * smoothstep(.02, .09, el) * smoothstep(.42, .16, el);
    c = mix(c, mix(uMid, uHor, .5) * 1.25 + moon * .15 + vec3(.3, .1, .04) * (1. - uDusk), cl * .55);
    // low hills, the near one darker
    float a2 = ridge(az, 2.2, .05), a1 = ridge(az + 4., 3.4, .03);
    c = mix(c, mix(uHor, uTop, .72) * .62, smoothstep(.0016, -.0016, el - a2));
    c = mix(c, uTop * .42, smoothstep(.0016, -.0016, el - a1));
    c *= 1. - uDim * .25; c += vec3(1., .7, .4) * uFlash * .1;
    c += (hash(gl_FragCoord.xy + fract(uT)) - .5) * .006;
    o = Q(vec4(outc(c), 1.), vec4(c, 90.)); }`;
  const GLOWV = HEAD + `layout(location=0) in vec4 a; layout(location=1) in vec4 b; out vec2 q; flat out vec4 k;
  vec4 proj(vec3 w){ vec3 e = (w - uCP) * uCR; float n = .25, f = 220.; return vec4(e.x * uF.x - uSh.x * e.z, e.y * uF.y - uSh.y * e.z, -e.z * (f + n) / (f - n) - 2. * f * n / (f - n), -e.z); }
  void main(){ q = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; k = b; vec3 to = normalize(uCP - a.xyz); gl_Position = proj(a.xyz + to * min(a.w, .5) + (uCR[0] * q.x + uCR[1] * q.y) * a.w); }`;
  const GLOWF = HEAD + `in vec2 q; flat in vec4 k; out vec4 o; void main(){ float d = length(q); if (d > 1.) discard; float a = (exp(-d * d * 6.) - exp(-6.)) * k.a; o = vec4(k.rgb * a * Q(1., .8), 0.); }`;
  const SRC = { mesh: [HEAD + VS, HEAD + CN.LIGHT + CN.SHADE + FS], sky: [SKYV, SKYF], glow: [GLOWV, GLOWF], sh: CN.CAST };

  // ---------- the colours of an evening ----------
  function theme(tpl) {
    const L = (tpl && tpl.lux) || {}, sky = L.sky || {};
    return { c: Object.assign({ mud: ['#B58A63', '#A87B5C', '#C29D74', '#96715A', '#BFA082'], stone: '#C9B08C', ground: '#6E5F55', wood: '#5A3218', wood2: '#3E2212', dome: '#3E7C83', brass: '#C79A4A', pot: '#8E4E30', date: '#4A1E0C', bread: '#C98A45', soup: '#C0701F', plate: '#EADFC8', table: '#7E1F2D', table2: '#C9A15A', cat: '#1A1410', skin: '#A9744F', robe: ['#2C3350', '#4A2E38', '#22443F', '#5A4632', '#3B3A5E', '#6B3A2A'],
      paper: ['#B73A3A', '#2E7F76', '#D9A23B', '#EFE3C6', '#5A4A9A'], juice: ['#7A1430', '#D9751B', '#D7B23A'] }, L.town || {}),
      top: lin(sky.top || '#0A1638'), mid: lin(sky.mid || '#1F3263'), hor: lin(sky.hor || '#4A4F7C'), moonc: (sky.moon || [.30, .42, .68]), amb: (sky.amb || [.055, .085, .17]) };
  }

  // the sky and the light through the hours. tod: 0 the sun just set, 1 violet, 2 night, 3 dawn, 4 noon, 5 sunset
  const lin3 = h => lin(h);
  const HOURS = th => [
    { top: lin3('#28346A'), mid: lin3('#86608C'), hor: lin3('#F0934A'), sun: [.55, .27, .13], amb: [.12, .095, .15], md: [-.3, .18, -.6] },
    { top: lin3('#17224C'), mid: lin3('#43346C'), hor: lin3('#A4578A'), sun: [.24, .2, .38], amb: [.08, .075, .16], md: [-.42, .5, .5] },
    { top: th.top, mid: th.mid, hor: th.hor, sun: th.moonc, amb: th.amb, md: [-.42, .66, .62] },
    { top: lin3('#34507F'), mid: lin3('#7D87B0'), hor: lin3('#F0B58A'), sun: [.6, .38, .26], amb: [.16, .18, .28], md: [.9, .24, .36] },
    { top: lin3('#3E77BE'), mid: lin3('#8AB6E2'), hor: lin3('#E9E3D2'), sun: [1.15, 1.04, .84], amb: [.27, .33, .46], md: [.12, .95, .28] },
    { top: lin3('#35427A'), mid: lin3('#A06C82'), hor: lin3('#F49B46'), sun: [1.0, .52, .2], amb: [.15, .115, .15], md: [-.8, .26, .3] }];
  // the violet of the evening and of the sunset lean to the colours of the design
  const tinted = (th, H) => { [1, 5].forEach(i => ['top', 'mid', 'hor'].forEach(k => { H[i][k] = H[i][k].map((v, j) => lerp(v, th[k][j] * (k === 'hor' ? 1.5 : 1.25), .5)); })); return H; };
  const hourAt = (H, t) => { const i = clamp(Math.floor(t), 0, H.length - 2), f = clamp(t - i, 0, 1), o = {}; for (const k in H[i]) o[k] = H[i][k].map((v, j) => lerp(v, H[i + 1][k][j], f)); return o; };

  // o.tick(S, now, { asp, dt }) sets S.cam { x, y, z, yaw, pitch, F, sx, sy } (pitch > 0 looks down), S.wave (the houses, 0..1),
  // S.lit (the lanterns), S.rise (the crescent), S.dusk, S.lay (the table), S.dim, S.flash, S.guest, S.cat (0..1 along the roof), S.soft
  function create(host, o) {
    const th = o.theme, S = { cam: { x: 0, y: 8.6, z: 15, yaw: 0, pitch: 0, F: 1.5, sx: 0, sy: 0 }, wave: 1, lit: 1, wipe: 0, rise: 1, tod: 2, ph: .55, drum: -1, watch: 1, hand: 0, folk: 0, lay: 0, dim: 0, flash: 0, guest: 0, cat: 0, soft: 0, tap: new Float32Array(8).fill(-1), ntap: 0, stats: { level: 0, ms: 0 }, ready: false };
    let gl, PR, G = null, RG = null, hrs = null, hand = [2.4, 5, 0, 1.6], last = 0, was = 0, W_ = [], glowVA = null; const late = [], small = matchMedia('(pointer:coarse)').matches || innerWidth < 600, NG = 260, GL = new Float32Array(NG * 8);
    const up = g => { const va = gl.createVertexArray(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g.v), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(g.ix), gl.STATIC_DRAW); [3, 3, 3, 1, 2].reduce((at, n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 48, at * 4); return at + n; }, 0); gl.bindVertexArray(null); return { va, n: g.ix.length }; };
    function init(g, programs) {
      gl = g; PR = programs; RG = o.plain ? null : CN.rig(gl, SRC, { map: small ? 1024 : 1536 });
      const M = build(th); W_ = M.W; hand = M.hand; hrs = tinted(th, HOURS(th)); G = {}; Object.keys(M).forEach(k => { if (k !== 'W' && k !== 'hand') G[k] = up(M[k]); });
      glowVA = gl.createVertexArray(); const b = gl.createBuffer(); gl.bindVertexArray(glowVA); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, GL.byteLength, gl.DYNAMIC_DRAW); [0, 1].forEach(l => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 32, l * 16); gl.vertexAttribDivisor(l, 1); }); gl.bindVertexArray(null); glowVA.b = b;
    }
    // later steps also shrink the canvas itself: the browser has fewer pixels to lay the words over
    function fit(v) {
      const cv = gl.canvas, cw = cv.clientWidth; if (S.stats.level < 2 || !cw) return v;
      const k = Math.min(1, (S.stats.level > 2 ? .65 : .8) * cw / v.W), W = Math.round(v.W * k), H = Math.round(v.H * k); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      return Object.assign({}, v, { W, H });
    }
    function draw(now, v) { if (!G) return; v = fit(v); if (!(RG && RG.state < 2 && RG.ready())) return paint(now, v, false); if (RG.fresh) { paint(now, v, false); RG.keep(v.W, v.H); } paint(now, v, true); }
    const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1], O0 = [0, 0, 0], FLASH = [CANNON[0] + 1.85, CANNON[1] + 1.55, CANNON[2] + .4], mul = SC.m.mul, ry = SC.m.ry, rx = SC.m.rx;
    let cam = null;
    function paint(now, v, film) {
      const { px, py, rm } = v; let { W, H } = v; const level = S.stats.level;
      const gap = was ? now - was : 0; was = now; if (gap > 0 && gap < 1500 && !(RG && RG.state === 0)) late.push(gap);
      if (late.length >= 60 || (late.length > 6 && late.reduce((a, b) => a + b, 0) > 2500)) { const m = late.slice().sort((a, b) => a - b)[late.length >> 1]; late.length = 0; S.stats.ms = +m.toFixed(1); if (m > 20 && level < 3) S.stats.level = level + 1; }
      if (film && !RG.live) film = false;
      if (film) { const z = RG.size(W, H, [1.1e6, 5.5e5, 3.2e5, 2.6e5][S.stats.level]); if (!z) return paint(now, v, false); [W, H] = z; }
      const t = rm ? 5 : now / 1000, dt = Math.min(.05, last ? Math.max(0, now / 1000 - last) : .016), asp = W / H; last = now / 1000; if (o.tick) o.tick(S, now, Object.assign(v, { asp, dt }));
      const c = S.cam, CP = [c.x + px * .12, c.y - py * .08, c.z], CR = mul(ry(c.yaw + px * .014), rx(-(c.pitch || 0) + py * .008)), F = c.F, F2 = [F / asp, F];
      cam = { CP, CR, F2, sx: c.sx, sy: c.sy };
      // the crescent stands low in the west, over the mosque; it shows as the sky darkens
      const nrm = d => { const l = Math.hypot(...d) || 1; return d.map(x => x / l); }, hr = hourAt(hrs, S.tod), moon = nrm([.075, .165, -1]), MD = nrm(hr.md);
      const night = clamp(1 - Math.abs(S.tod - 2), 0, 1), dark = S.tod <= 2 ? clamp(S.tod / 2, 0, 1) : clamp(3 - S.tod, 0, 1);
      const use = k => {
        const { p, u } = film && RG.PR[k] || PR[k]; gl.useProgram(p); const f1 = (q, x) => u[q] && gl.uniform1f(u[q], x), f2 = (q, a, b) => u[q] && gl.uniform2f(u[q], a, b), f3 = (q, x) => u[q] && gl.uniform3fv(u[q], x);
        f3('uCP', CP); if (u.uCR) gl.uniformMatrix3fv(u.uCR, false, CR); f2('uF', F2[0], F2[1]); f2('uSh', c.sx || 0, c.sy || 0); f1('uT', t % 3000);
        f3('uTop', hr.top); f3('uMid', hr.mid); f3('uHor', hr.hor); f3('uMoonC', hr.sun); f3('uAmb', hr.amb); f3('uMoon', moon); f3('uMD', MD);
        f1('uDusk', dark); f1('uDim', S.dim); f1('uFlash', S.flash); f3('uFl', FLASH); f1('uWave', S.wave); f1('uLit', S.lit); f1('uGuest', S.guest); f1('uLay', S.lay); f1('uRise', S.rise); f1('uMR', .05); f1('uPh', S.ph); if (u.uTap) gl.uniform1fv(u.uTap, S.tap);
        if (film) RG.uniforms(u); return u;
      };
      const one = (u, k, R = ID, O = O0, s = 1) => { if (u.uR) gl.uniformMatrix3fv(u.uR, false, R); if (u.uO) gl.uniform3fv(u.uO, O); if (u.uS) gl.uniform1f(u.uS, s); gl.vertexAttrib4f(5, 0, 0, 0, 1); gl.vertexAttrib4f(6, 0, 0, 0, 0); gl.bindVertexArray(G[k].va); gl.drawElements(gl.TRIANGLES, G[k].n, gl.UNSIGNED_INT, 0); };
      // the cat walks along the roof of a house by the lane, its body bobbing with its steps
      const ct = S.cat, catO = [-2.85, 5.62 + (rm ? 0 : Math.abs(Math.sin(ct * 70)) * .02), lerp(2.6, -5.5, ct)], catR = ry(PI / 2);
      // the table comes in one instant: it springs up from the ground
      const lay = S.lay, tO = [0, lay >= 1 ? 0 : (lay - 1) * .9, 0];
      const dz = lerp(5, -27, clamp(S.drum, 0, 1)), step = rm ? 0 : Math.abs(Math.sin(t * 5.2)) * .05;
      const scene = u => {
        ['town', 'mosque', 'flags', 'stalls', 'cannon'].forEach(k => one(u, k)); if (lay > .02) one(u, 'table', ID, tO); one(u, 'cat', catR, catO);
        if (S.watch > .01) { const y = (S.watch - 1) * 2.4; one(u, 'watchers', ID, [0, y, 0]); one(u, 'arm', mul(SC.m.rz(-.25 * S.hand), rx(PI - S.hand * (PI - 1.35))), [hand[0], hand[1] + y, hand[2]]); }
        if (S.drum >= 0 && S.drum < 1) one(u, 'drummer', ry(PI), [-.55 + .2 * Math.sin(t * .7), step, dz]);
        if (S.folk > .01) one(u, 'folk', ID, [0, (S.folk - 1) * 2.2, 0]);
      };
      if (film) {
        const zone = CP[2] > 6 ? 0 : CP[2] > -10 ? 1 : 2, to = [[0, 2, -6], [0, 1.5, -8], [0, 1.5, -24]][zone]; RG.light({ at: to.map((x, i) => x + MD[i] * 34), to, tan: .42, near: 8, far: 70, size: .05 });
        // while the day goes by the shadows are redrawn as the sun moves
        RG.shadow(() => { const u = use('sh'); ['town', 'mosque', 'stalls', 'cannon'].forEach(k => one(u, k)); if (lay > .5) one(u, 'table', ID, tO); }, zone + (lay > .5 ? 'T' : '') + Math.round(S.tod * 24) + (S.stats.level > 2 ? 'l' : ''));
        RG.open();
      } else { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, v.W, v.H); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); }
      scene(use('mesh'));
      use('sky'); gl.bindVertexArray(null); gl.depthMask(false); gl.drawArrays(gl.TRIANGLES, 0, 3);
      // the points of light: lanterns that are on, lamps of the minarets, the flash, the soup's steam, fireflies of joy
      let ng = 0; const glow = (x, y, z, s, r, g, b, a) => { if (ng < NG && a > .004) GL.set([x, y, z, s, r, g, b, a], ng++ * 8); };
      const warm = clamp(S.lit, 0, 1);
      if (S.drum >= 0 && S.drum < 1) glow(-.79, .95, dz - .05, .55, 1, .6, .24, .5);
      [[-LANE + 1.25, 1.55, -11], [LANE - 1.25, 1.55, -13.5], [-LANE + 1.25, 1.55, -15.8], [LANE - 1.25, 1.55, -18.2]].forEach(([x, y, z]) => glow(x, y, z, .7, 1, .6, .25, .42 * (1 - S.dim) * warm));
      // the ovens: thin smoke that goes up and leans with the wind
      [[-4.4, 5.2, -7], [4.6, 5.0, -2.5], [-7.5, 7, -16]].forEach(([x, y, z], j) => { for (let i = 0; i < 9; i++) { const u = (i / 9 + t * .06 + j * .3) % 1; glow(x + u * u * 1.1, y + u * 2.1, z, .14 + .5 * u, .32, .3, .34, .16 * Math.sin(u * PI) * (1 - S.dim)); } });
      // steam rises over the soup and spreads
      for (let i = 0; i < 14; i++) { const u = (i / 14 + t * .09) % 1; glow(-LANE + .55 + .12 * Math.sin(u * 7 + i) * u, 1.34 + u * 1.5, -15.8 + .1 * Math.cos(i * 3) , .1 + .34 * u, .5, .42, .36, .2 * Math.sin(u * PI) * (1 - S.dim)); }
      // the light of the flash running down the lane
      if (S.wipe > 0 && S.wipe < 1) for (let i = 0; i < 6; i++) { const w = S.wipe - i * .05; if (w > 0) // down the hill, into the far end of the lane, and along it
        { const d = clamp(w / .35, 0, 1), l = clamp((w - .35) / .65, 0, 1); glow(lerp(CANNON[0], 0, d), lerp(CANNON[1], .5, d), l > 0 ? lerp(-33, -1, l) : lerp(CANNON[2], -33, d), 2.8 - i * .25, 1, .66, .3, .6 * Math.sin(S.wipe * PI) * (1 - i / 7)); } }
      if (S.flash > 0) { glow(FLASH[0], FLASH[1], FLASH[2], 2.4 + 2 * (1 - S.flash), 1, .72, .35, S.flash * 1.6); for (let i = 0; i < 24; i++) { const a = i * 2.4, k = (1 - S.flash) * (1 + i % 4 * .4); glow(FLASH[0] + k * 1.6 * Math.cos(a), FLASH[1] + k * 1.2 * Math.sin(a) + k, FLASH[2] + Math.sin(a * 3) * k, .09, 1, .7, .3, S.flash); } }
      if (S.guest > .01) { const w = W_[W_.length - 1]; const g = W_.find(q => q.guest) || w; glow(g.p[0] + .1, g.p[1], g.p[2], 1.3, 1, .7, .28, .65 * S.guest); }
      gl.enable(gl.BLEND); if (film) gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE); else gl.blendFunc(gl.ONE, gl.ONE);
      use('glow'); gl.bindBuffer(gl.ARRAY_BUFFER, glowVA.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, GL); gl.bindVertexArray(glowVA); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, ng); gl.bindVertexArray(null);
      gl.disable(gl.BLEND); gl.depthMask(true);
      if (film) RG.close({ focus: S.focus || 14, blur: level < 3 ? .006 * S.soft : 0, most: .016, bloom: .16, from: 1.05, vig: .3, knee: .74, white: .34, contrast: .14 });
      S.ready = true; if (o.drawn) o.drawn(S);
    }
    const st = SC.stage(host, Object.assign({ dpr: 1.5, film: () => RG }, o), SRC, init, draw);
    if (st.ok) {
      st.state = S; st.film = () => !!(G && RG && RG.live);
      // where a point of the town falls on a canvas of w×h
      const project = st.project = (P, w, h) => { if (!cam) return null; const d = P.map((x, i) => x - cam.CP[i]), R = cam.CR, q = [0, 1, 2].map(k => d[0] * R[k * 3] + d[1] * R[k * 3 + 1] + d[2] * R[k * 3 + 2]); if (q[2] > -.3) return null; const nx = q[0] * cam.F2[0] / -q[2] + (cam.sx || 0), ny = q[1] * cam.F2[1] / -q[2] + (cam.sy || 0); return { x: (nx + 1) / 2 * w, y: (1 - ny) / 2 * h, d: -q[2] }; };
      // a finger on a dark window lights it
      st.light = (x, y, w, h) => { let best = null, bd = 40; W_.forEach(q => { if (q.guest) return; const p = project(q.p, w, h); if (!p || p.d > 40) return; const e = Math.hypot(p.x - x, p.y - y); if (e < bd) { bd = e; best = q; } }); if (!best) return false; S.tap[S.ntap++ % 8] = best.id % 97 / 97; return true; };
    }
    return st;
  }

  window.WaadHilal3D = { create, theme, LANE };
})();
