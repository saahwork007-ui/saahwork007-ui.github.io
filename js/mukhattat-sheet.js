/* Waad — the sheet of «mukhattat»: one A4 page from which a graduation project stands up. A cut and folded page of this kind has only two sorts of faces, those
   parallel to the wall of the page and those parallel to its ground, so every point has a place on the flat page: (x, z - y). All faces are cut out of the
   page itself: what a front face takes is missing in the wall behind it. `check` proves that a page can really be cut out, folded and stood up.
   No drawing context is needed here except for `paint`, `masks` and `pattern`. */
(function () {
  'use strict';
  const TAU = Math.PI * 2, HI = 1.55, DE = 2 * Math.SQRT2 - HI, KINDS = ['arch', 'code', 'mech', 'med', 'gen'];
  // ---- shapes: lists of points in the plane of a face, [across, up] on a front and [across, forward] on a top
  const R = (x0, a0, x1, a1) => [[x0, a0], [x1, a0], [x1, a1], [x0, a1]];
  const C = (x, y, r, n = 44, a0 = 0, a1 = TAU) => Array.from({ length: n + (a1 - a0 < TAU - .01 ? 1 : 0) }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [x + r * Math.cos(a), y + r * Math.sin(a)]; });
  const ARC = (x, y, w, h) => { const b = Math.max(0, h - w * .62), L = [[x - w / 2, y], [x - w / 2, y + b]]; for (let i = 1; i <= 8; i++) { const a = i / 8 * 1.12; L.push([x - w / 2 + w * .88 * (1 - Math.cos(a)), y + b + (h - b) * Math.sin(a) / Math.sin(1.12)]); } const m = L.slice(0, -1).map(([p, q]) => [2 * x - p, q]).reverse(); return [...L.slice(0, -1), [x, y + h], ...m]; };
  const BAR = (a, b, w) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l * w / 2, (b[0] - a[0]) / l * w / 2]; return [[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]]; };
  const RR = (x0, y0, x1, y1, r) => [...C(x1 - r, y1 - r, r, 6, 0, TAU / 4), ...C(x0 + r, y1 - r, r, 6, TAU / 4, TAU / 2), ...C(x0 + r, y0 + r, r, 6, TAU / 2, TAU * .75), ...C(x1 - r, y0 + r, r, 6, TAU * .75, TAU)];
  const GEAR = (x, y, r, n) => { const L = []; for (let i = 0; i < n; i++) [[-.30, .84], [-.19, 1], [.19, 1], [.30, .84]].forEach(([d, k]) => { const a = (i + d) / n * TAU; L.push([x + r * k * Math.cos(a), y + r * k * Math.sin(a)]); }); return L; };
  const HEART = (x, y, k) => Array.from({ length: 60 }, (_, i) => { const a = i / 60 * TAU; return [x + k * 16 * Math.sin(a) ** 3 / 16.5, y + k * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16.5]; });
  const move = (P, x, y, k = 1) => P.map(([a, b]) => [x + a * k, y + b * k]);
  // the graduate: a gown, a raised scroll, the square cap with its tassel. Cut out of one piece, 0.33 high
  const GRAD = [[[-.066, 0], [.066, 0], [.050, .14], [.064, .205], [.040, .228], [-.040, .228], [-.064, .205], [-.050, .14]], BAR([.046, .200], [.098, .278], .026), BAR([.076, .300], [.126, .268], .021), R(-.012, .220, .012, .245), C(0, .262, .029, 20), [[-.060, .299], [0, .318], [.060, .299], [0, .281]], R(-.052, .258, -.045, .300)];
  const inside = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
  const has = (L, x, y) => L.some(P => inside(P, x, y));

  // ---- the five pages
  function design(kind) {
    const F = [{ v: 1, at: 0, add: [R(-1, 0, 1, HI)], cut: [], ink: [], base: 1 }, { v: 0, at: 0, add: [R(-1, 0, 1, DE)], cut: [], ink: [], base: 1 }], boxes = [];
    // a block: its top runs from `b` to the front at `z`, `h` high. `sil`: what goes on above the front, `cut`: openings, `ink`: lines
    const box = (x0, x1, h, b, z, q = {}) => { F.push({ v: 0, at: h, add: [R(x0, b, x1, z)], cut: q.tcut || [], ink: q.top || [], fold: [b, z] }); F.push({ v: 1, at: z, add: [R(x0, 0, x1, h), ...(q.sil || [])], cut: q.cut || [], ink: q.ink || [], fold: [0, h] }); boxes.push([x0, x1, h, z]); };
    // a low block before what stands already: its top reaches back to whatever front it meets
    const front = (x0, x1, h, z, q = {}) => {
      const X = [x0, x1, ...boxes.flatMap(b => [b[0], b[1]])].filter(x => x >= x0 && x <= x1).sort((a, b) => a - b).filter((x, i, a) => !i || x - a[i - 1] > 1e-6), T = [];
      for (let i = 0; i + 1 < X.length; i++) { const m = (X[i] + X[i + 1]) / 2, b = Math.max(0, ...boxes.filter(k => k[0] < m && k[1] > m && k[2] > h && k[3] < z).map(k => k[3])); const l = T[T.length - 1]; if (l && l[2] === b) l[1] = X[i + 1]; else T.push([X[i], X[i + 1], b]); }
      T.forEach(([a, c, b]) => F.push({ v: 0, at: h, add: [R(a, b, c, z)], cut: [], ink: q.top ? q.top(a, c, b) : [], fold: [b, z] })); F.push({ v: 1, at: z, add: [R(x0, 0, x1, h), ...(q.sil || [])], cut: q.cut || [], ink: q.ink || [], fold: [0, h] }); boxes.push([x0, x1, h, z]);
    };
    const wins = (x0, x1, y0, y1, n, m, f) => { const L = []; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const w = (x1 - x0) / n, h = (y1 - y0) / m; L.push(f ? f(x0 + w * (i + .5), y0 + h * j, w, h) : R(x0 + w * (i + .2), y0 + h * (j + .22), x0 + w * (i + .8), y0 + h * (j + .82))); } return L; };
    const ln = (...p) => ({ p }), ring = (x, y, r) => ({ p: [...C(x, y, r, 40), [x + r, y]] }), rect = (a, b, c, d) => ({ p: [...R(a, b, c, d), [a, b]] }), rows = (x0, x1, y0, y1, n) => Array.from({ length: n }, (_, i) => ln([x0, y0 + (y1 - y0) * i / (n - 1)], [x1, y0 + (y1 - y0) * i / (n - 1)])), cols = (x0, x1, y0, y1, n) => Array.from({ length: n }, (_, i) => ln([x0 + (x1 - x0) * i / (n - 1), y0], [x0 + (x1 - x0) * i / (n - 1), y1]));
    const thin = L => L.map(q => Object.assign({ w: .5 }, q)), grad = x => GRAD.map(P => move(P, x, .097, 1.25));
    const podium = (x0, x1) => front(x0, x1, .10, 1.0, { sil: grad((x0 + x1) / 2), ink: [rect(x0 + .02, .018, x1 - .02, .082)], top: (a, c, b) => thin([ln([a, 1 - .03], [c, 1 - .03]), ln([a, b + .03], [c, b + .03])]) });
    if (kind === 'arch') {
      const crown = (x0, x1, y, n) => Array.from({ length: n }, (_, i) => { const w = (x1 - x0) / (2 * n - 1); return R(x0 + w * 2 * i, y - .002, x0 + w * (2 * i + 1), y + .042); });
      const av = (x, y, w, h) => ARC(x, y + h * .14, w * .56, h * .74), low = (x, y, w, h) => ARC(x, y, w * .66, h);
      box(-.68, -.24, .66, 0, .34, { sil: crown(-.68, -.24, .66, 5), cut: [...wins(-.66, -.26, .36, .62, 3, 1, av), ...wins(-.66, -.26, .14, .32, 3, 1, low)], ink: thin([...rows(-.68, -.24, .335, .350, 2), ...rows(-.68, -.24, .632, .645, 2)]), top: thin(rows(-.66, -.26, .05, .29, 5)) });
      box(.24, .68, .88, 0, .34, { sil: crown(.24, .68, .88, 5), cut: [...wins(.26, .66, .60, .84, 3, 1, av), ...wins(.26, .66, .36, .58, 3, 1, av), ...wins(.26, .66, .14, .32, 3, 1, low)], ink: thin([...rows(.24, .68, .335, .350, 2), ...rows(.24, .68, .582, .596, 2), ...rows(.24, .68, .850, .864, 2)]), top: thin(rows(.26, .66, .05, .29, 5)) });
      box(-.24, .24, 1.10, 0, .48, { sil: [C(0, 1.13, .160, 40, 0, Math.PI).concat([[-.160, 1.09], [.160, 1.09]]), [[-.016, 1.27], [0, 1.41], [.016, 1.27]], C(0, 1.335, .017, 16)], cut: [ARC(0, .60, .17, .36), ...wins(-.23, .23, .60, .96, 5, 1, (x, y, w, h) => Math.abs(x) > .1 ? ARC(x, y + .02, w * .62, h * .80) : [[9, 9], [9, 9.1], [9.1, 9]]), ...Array.from({ length: 5 }, (_, i) => C(-.17 + .085 * i, 1.035, .020, 16)), C(0, 1.180, .030, 20)], ink: thin([...rows(-.24, .24, .985, 1.000, 2), ...rows(-.24, .24, 1.07, 1.085, 2), { p: C(0, 1.13, .120, 26, .1, Math.PI - .1) }, { p: C(0, 1.13, .075, 22, .1, Math.PI - .1) }, rect(-.115, .575, .115, .980)]), top: thin([...rows(-.22, .22, .05, .43, 6), ...cols(-.22, .22, .05, .43, 7)]) });
      front(-.24, .24, .46, .64, { cut: [ARC(0, .0, .22, .37), ARC(-.165, .13, .070, .22), ARC(.165, .13, .070, .22)], ink: thin([{ p: ARC(0, 0, .27, .42) }, { p: ARC(-.165, .115, .096, .255) }, { p: ARC(.165, .115, .096, .255) }, ...rows(-.24, .24, .428, .443, 2)]), top: (a, c, b) => thin(rows(a + .02, c - .02, b + .03, .61, 4)) });
      front(-.20, .20, .10, .76, { ink: thin([ln([-.2, .05], [.2, .05])]) }); front(-.24, .24, .05, .88, {});
      const tree = (x, h) => [R(x - .010, .09, x + .010, .10 + h * .4), C(x, .10 + h * .62, h * .34, 26), C(x - h * .20, .10 + h * .46, h * .22, 20), C(x + h * .20, .10 + h * .46, h * .22, 20)];
      front(-.90, -.34, .10, .76, { sil: [...tree(-.76, .26), ...tree(-.55, .20), ...tree(-.41, .125)], ink: thin(cols(-.88, -.36, .02, .08, 14)), top: (a, c, b) => thin(cols(a + .03, c - .03, b + .04, .72, 6)) });
      podium(.34, .68);
    } else if (kind === 'code') {
      [[-.90, -.74, .30], [-.70, -.54, .48], [-.50, -.34, .70]].forEach(([a, b, h], i) => box(a, b, h, 0, .30, { cut: wins(a + .015, b - .015, .05, h - .03, 2, Math.round(h / .11), (x, y, w, q) => RR(x - w * .30, y + q * .22, x + w * .30, y + q * .80, .008)), ink: thin([ln([a, h - .022], [b, h - .022])]), top: thin(rows(a + .02, b - .02, .05, .25, 4)) }));
      const app = (x, y, w, h) => RR(x - w * .30, y + h * .20, x + w * .30, y + h * .80, .018);
      box(-.26, .26, 1.08, 0, .48, { cut: [RR(-.07, 1.040, .07, 1.058, .009), ...wins(-.21, .21, .64, .97, 3, 2, app), RR(-.205, .50, .06, .585, .03), RR(-.06, .385, .205, .470, .03), RR(-.205, .27, .02, .355, .03)], ink: thin([{ p: [...RR(-.235, .20, .235, 1.025, .04), [.235, .985]] }, ln([.09, .990], [.17, .990]), rect(-.205, .982, -.165, .998)]), top: thin(rows(-.22, .22, .05, .43, 6)) });
      box(.34, .90, .66, 0, .30, { sil: [C(.50, .69, .085, 26), C(.62, .74, .115, 30), C(.745, .70, .09, 26), R(.46, .65, .79, .69)], cut: [BAR([.51, .47], [.43, .385], .026), BAR([.43, .395], [.51, .31], .026), BAR([.645, .50], [.595, .28], .026), BAR([.73, .47], [.81, .385], .026), BAR([.81, .395], [.73, .31], .026), ...[.42, .465, .51].map(x => C(x, .588, .012, 12)), RR(.42, .13, .62, .16, .012), RR(.65, .13, .82, .16, .012), RR(.42, .19, .54, .22, .012)], ink: thin([ln([.36, .552], [.88, .552]), rect(.36, .10, .88, .625)]), top: thin(rows(.36, .88, .05, .25, 4)) });
      const key = (a, b, z0, z1, n, m) => { const L = []; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const w = (b - a) / n, h = (z1 - z0) / m; L.push(rect(a + w * (i + .14), z0 + h * (j + .14), a + w * (i + .86), z0 + h * (j + .86))); } return L; };
      front(-.34, .30, .10, .84, { ink: thin(rows(-.32, .28, .03, .07, 2)), top: (a, c, b) => c - a > .3 ? thin(key(-.235, .235, .54, .80, 9, 4)) : [] });
      front(-.90, -.54, .10, .62, { sil: [RR(-.86, .09, -.60, .27, .03), [[-.80, .10], [-.72, .10], [-.80, .055]]].slice(0, 1), cut: [C(-.795, .18, .017, 14), C(-.73, .18, .017, 14), C(-.665, .18, .017, 14)] });
      podium(.44, .80);
    } else if (kind === 'mech') {
      const spokes = (x, y, r, n) => Array.from({ length: n }, (_, i) => { const a = (i + .12) / n * TAU, b = (i + .88) / n * TAU, m = (a + b) / 2, d = (b - a) / 2; return [...C(x, y, r * .68, 8, m - d, m + d), ...C(x, y, r * .30, 6, m - d * .80, m + d * .80).reverse()]; });
      box(-.86, .02, .26, 0, .40, { sil: [GEAR(-.42, .66, .36, 14), [[-.52, .25], [-.32, .25], [-.36, .40], [-.48, .40]]], cut: [...spokes(-.42, .66, .36, 6), C(-.42, .66, .045, 24), ...wins(-.84, -.56, .05, .22, 3, 1), ...wins(-.28, .0, .05, .22, 3, 1)], ink: thin([ring(-.42, .66, .275), ring(-.42, .66, .082), { p: [[-.42, .20], [-.42, 1.06]], dash: 1 }, { p: [[-.82, .66], [-.02, .66]], dash: 1 }]), top: thin(rows(-.84, .0, .05, .35, 5)) });
      box(.09, .58, .20, 0, .56, { sil: [[[.24, .19], [.48, .19], [.43, .35], [.29, .35]], C(.36, .36, .078, 30), BAR([.36, .36], [.42, .80], .098), C(.42, .80, .066, 28), BAR([.42, .80], [.10, 1.06], .074), C(.10, 1.06, .052, 26), BAR([.10, 1.06], [.10, .965], .046), R(.030, .945, .170, 1.0), [[.030, .95], [.056, .95], [.062, .87], [.040, .84]], [[.170, .95], [.144, .95], [.138, .87], [.160, .84]]], cut: [C(.36, .36, .030, 20), C(.42, .80, .026, 18), C(.10, 1.06, .018, 16), BAR([.373, .47], [.404, .70], .036), BAR([.355, .853], [.175, .999], .024), ...wins(.14, .56, .04, .16, 5, 1)], ink: thin([ring(.36, .36, .054), ring(.42, .80, .046), rect(.24, .205, .48, .235), { p: C(.42, .80, .16, 14, 2.0, 2.9), dash: 1 }]), top: thin(rows(.14, .56, .05, .50, 6)) });
      box(.66, .92, .74, 0, .24, { sil: [R(.69, .73, .75, .93), R(.80, .73, .86, .86)], cut: wins(.67, .91, .14, .70, 3, 5), ink: thin([ln([.69, .90], [.75, .90]), ln([.80, .83], [.86, .83])]), top: thin(rows(.68, .90, .04, .20, 4)) });
      front(-.86, .58, .10, .84, { ink: thin(Array.from({ length: 17 }, (_, i) => ring(-.81 + i * .083, .05, .026))), top: (a, c, b) => thin(rows(a + .01, c - .01, Math.max(b, .60) + .02, .82, 5)) });
      front(-.51, -.33, .24, .70, { cut: [C(-.42, .165, .030, 18)], ink: thin([rect(-.495, .115, -.345, .225)]), top: (a, c, b) => thin([ln([a, b], [c, .70]), ln([c, b], [a, .70])]) });
      podium(.62, .96);
    } else if (kind === 'med') {
      const cross = (x, y, r) => [[x - r * .34, y - r], [x + r * .34, y - r], [x + r * .34, y - r * .34], [x + r, y - r * .34], [x + r, y + r * .34], [x + r * .34, y + r * .34], [x + r * .34, y + r], [x - r * .34, y + r], [x - r * .34, y + r * .34], [x - r, y + r * .34], [x - r, y - r * .34], [x - r * .34, y - r * .34]];
      box(-.92, -.48, .74, 0, .30, { cut: [cross(-.70, .60, .078), ...wins(-.90, -.50, .14, .48, 4, 3)], ink: thin([ring(-.70, .60, .112), ...rows(-.92, -.48, .475, .49, 2)]), top: thin(rows(-.90, -.50, .05, .25, 4)) });
      box(.48, .92, .54, 0, .30, { sil: [R(.66, .53, .74, .66), R(.60, .65, .80, .69)], cut: wins(.50, .90, .14, .50, 4, 3), ink: thin(rows(.48, .92, .510, .522, 2)), top: thin(rows(.50, .90, .05, .25, 4)) });
      box(-.40, .40, 1.18, 0, .30, { cut: [HEART(0, .80, .345)], ink: thin([{ p: [...HEART(0, .80, .385), HEART(0, .80, .385)[0]] }, ...rows(-.40, .40, 1.135, 1.150, 2)]), top: thin(rows(-.38, .38, .05, .25, 4)) });
      const pulse = [[-.20, .70], [-.115, .70], [-.085, .74], [-.055, .70], [-.03, .665], [.012, .865], [.060, .575], [.090, .70], [.20, .70]];
      box(-.24, .24, .30, .30, .50, { sil: [HEART(0, .72, .285), [[-.115, .29], [.115, .29], [.115, .55], [-.115, .55]]], cut: [...pulse.slice(1).map((p, i) => BAR(pulse[i], p, .021)), ...pulse.map(p => C(p[0], p[1], .0105, 10)), ...wins(-.22, .22, .13, .27, 5, 1)], ink: thin([{ p: [...HEART(0, .72, .255), HEART(0, .72, .255)[0]] }]), top: thin(rows(-.22, .22, .34, .46, 3)) });
      const E = [[-.84, .09], [-.84, .104], [-.64, .104], [-.60, .165], [-.56, .104], [-.50, .104], [-.445, .33], [-.39, .104], [-.30, .104], [-.255, .19], [-.21, .104], [-.12, .104], [-.06, .28], [0, .104], [.09, .104], [.13, .16], [.17, .104], [.26, .104], [.26, .09]];
      front(-.92, .34, .10, .86, { sil: [E], ink: thin(cols(-.90, .32, .02, .08, 26)), top: (a, c, b) => thin(rows(a + .01, c - .01, Math.max(b, .60) + .03, .82, 4)) });
      podium(.44, .80);
    } else {
      const st = (a, b, h, c) => box(a, b, h, 0, .30, { cut: c, ink: thin([ln([a, h - .022], [b, h - .022])]), top: thin(rows(a + .02, b - .02, .05, .25, 4)) });
      st(-.92, -.74, .15, []); st(-.74, -.56, .34, [ARC(-.65, .13, .08, .16)]); st(-.56, -.38, .58, [ARC(-.47, .13, .08, .38)]);
      const fil = [[.055, .62], [.090, .83], [.046, .77], [0, .87], [-.046, .77], [-.090, .83], [-.055, .62]], side = k => fil.map((p, i) => { const a = fil[Math.max(0, i - 1)], b = fil[Math.min(6, i + 1)], u = (q, r) => { const l = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1; return [-(r[1] - q[1]) / l, (r[0] - q[0]) / l]; }, m = i ? u(a, p) : u(p, b), n = i < 6 ? u(p, b) : m, w = k * .0125 / Math.max(.45, (1 + m[0] * n[0] + m[1] * n[1]) / 2); return [p[0] + (m[0] + n[0]) / 2 * w, p[1] + (m[1] + n[1]) / 2 * w]; });
      const glass = [...C(0, .84, .215, 60, -Math.PI / 2 + .36, Math.PI * 1.5 - .36), ...side(-1).reverse()];
      F[0].cut.push(C(0, .60, .205, 48)); // the wall is open behind the bulb, so that the light can come through it
      box(-.33, .33, .34, 0, .50, { sil: [C(0, .84, .255, 56), [[-.135, .64], [.135, .64], [.095, .46], [-.095, .46]], RR(-.105, .33, .105, .48, .018)], cut: [glass, side(1), ...[.375, .410, .445].map(y => BAR([-.075, y - .008], [.075, y + .006], .012)), ...wins(-.31, .31, .13, .30, 6, 1)], ink: thin([ring(0, .84, .235)]), top: thin(rows(-.31, .31, .05, .45, 6)) });
      box(.38, .92, .15, 0, .50, { ink: thin([...rows(.38, .92, .03, .12, 5), rect(.44, .02, .52, .13)]), top: thin(rows(.40, .90, .05, .45, 5)) });
      F.push({ v: 0, at: .30, add: [R(.42, 0, .86, .40)], cut: [], ink: thin(rows(.44, .84, .05, .35, 5)), fold: [0, .40] }); F.push({ v: 1, at: .40, add: [R(.42, .15, .86, .30)], cut: [], ink: thin([...rows(.42, .86, .18, .27, 5), rect(.72, .17, .80, .28)]), fold: [.15, .30] });
      F.push({ v: 0, at: .44, add: [R(.48, 0, .82, .30)], cut: [], ink: [], fold: [0, .30] }); F.push({ v: 1, at: .30, add: [R(.48, .30, .82, .44), R(.630, .43, .650, .82), [[.648, .81], [.80, .755], [.648, .70]]], cut: [], ink: thin([...rows(.48, .82, .33, .41, 5), rect(.53, .32, .59, .42)]), fold: [.30, .44] }); 
      front(-.74, .26, .10, .80, { ink: thin(cols(-.72, .24, .02, .08, 21)), top: (a, c, b) => thin(rows(a + .01, c - .01, Math.max(b, .5) + .05, .76, 4)) }); podium(.44, .80);
    }
    // the parts of a face all run the same way round, else two that overlap would cancel out where they meet
    const way = P => P.reduce((t, p, i) => { const q = P[(i + 1) % P.length]; return t + p[0] * q[1] - q[0] * p[1]; }, 0) > 0; F.forEach(f => { const w = way(f.add[0]); f.add = f.add.map(P => way(P) === w ? P : P.slice().reverse()); });
    // equal levels share a plane: the picture tests a dozen planes and not thirty faces
    const P = []; F.forEach((f, i) => { let k = P.findIndex(p => p.v === f.v && Math.abs(p.at - f.at) < 1e-6); if (k < 0) k = P.push({ v: f.v, at: f.at, f: [] }) - 1; P[k].f.push(i); f.p = k; });
    const T = Math.max(...boxes.map(b => b[2])), L = Math.min(...boxes.map(b => b[0])), Q = Math.max(...boxes.map(b => b[1]));
    return { F, P, top: T, left: L, right: Q };
  }

  // the place of a point of the flat page: which face owns it, and where that face carries it
  const own = (D, x, s) => { for (let i = D.F.length - 1; i >= 0; i--) { const f = D.F[i], a = f.v ? f.at - s : s + f.at; if (has(f.add, x, a)) return { i, f, a, gone: has(f.cut, x, a), y: f.v ? a : f.at, z: f.v ? f.at : a }; } return null; };
  // can it be made? One piece, nothing loose, and every raised part held on two folds, so that it stands up by itself when the page is folded
  function check(kind, n = 240) {
    const D = design(kind), W = n, H = Math.round(n * Math.SQRT2), e = 2 / n, G = new Array(W * H), id = new Int32Array(W * H).fill(-1), at = (i, j) => j * W + i;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const o = own(D, -1 + (i + .4973) * e, -HI + (j + .5131) * e); G[at(i, j)] = o && !o.gone ? o : null; }
    const near = (a, b) => Math.abs(a.y - b.y) + Math.abs(a.z - b.z) < e * 2.2, parts = [], holes = G.filter(g => !g).length;
    for (let k = 0; k < G.length; k++) { if (!G[k] || id[k] >= 0) continue; const c = parts.length, Q = [k]; id[k] = c; parts.push({ f: G[k].i, n: 0, link: new Set(), at: [(-1 + (k % W) * e).toFixed(2), (-HI + Math.floor(k / W) * e).toFixed(2)] }); while (Q.length) { const q = Q.pop(), i = q % W, j = (q - i) / W; parts[c].n++; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { const x = i + a, y = j + b; if (x < 0 || y < 0 || x >= W || y >= H) return; const m = at(x, y); if (G[m] && id[m] < 0 && G[m].f === G[q].f) { id[m] = c; Q.push(m); } }); } }
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) [[1, 0], [0, 1]].forEach(([a, b]) => { if (i + a >= W || j + b >= H) return; const p = at(i, j), q = at(i + a, j + b); if (G[p] && G[q] && id[p] !== id[q] && near(G[p], G[q])) { parts[id[p]].link.add(id[q]); parts[id[q]].link.add(id[p]); } });
    const seen = new Set([0]), Q = [0]; while (Q.length) parts[Q.pop()].link.forEach(k => { if (!seen.has(k)) { seen.add(k); Q.push(k); } });
    const say = p => { const f = D.F[p.f]; return `${f.v ? 'front' : 'top'} ${f.at} (${p.n}) at ${p.at}`; };
    return { planes: D.P.length, faces: D.F.length, holes, loose: parts.filter((p, k) => !seen.has(k) && p.n > 6).map(say), weak: parts.filter((p, k) => seen.has(k) && !D.F[p.f].base && p.n > 40 && p.link.size < 2).map(say) };
  }
  // ---- lines. Every outline is a cut or a fold; what lies inside another part of the same face is no line at all
  function edges(D, f, L, cutout) {
    const out = [], same = cutout ? [] : D.F.filter(g => g !== f && g.p === f.p);
    L.forEach((P, pi) => { let run = null; P.forEach((a, i) => {
      const b = P[(i + 1) % P.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 1e-6) return; const n = Math.max(1, Math.ceil(l / .012)), N = [-(b[1] - a[1]) / l * .003, (b[0] - a[0]) / l * .003], w = inside(P, (a[0] + b[0]) / 2 + N[0], (a[1] + b[1]) / 2 + N[1]) ? -1 : 1, flat = Math.abs(a[1] - b[1]) < 1e-6 && !cutout && !pi && (f.fold || []).some(k => Math.abs(k - a[1]) < 1e-4);
      for (let j = 0; j < n; j++) { const p = [a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n], q = [a[0] + (b[0] - a[0]) * (j + 1) / n, a[1] + (b[1] - a[1]) * (j + 1) / n], m = [(p[0] + q[0]) / 2 + N[0] * w, (p[1] + q[1]) / 2 + N[1] * w], hid = L.some((O, oi) => oi !== pi && inside(O, m[0], m[1])) || same.some(g => has(g.add, m[0], m[1]));
        if (hid) { run = null; continue; } if (!run || run.fold !== flat || run.edge !== i && flat) { run = { p: [p], fold: flat, edge: i }; out.push(run); } run.p.push(q); }
    }); }); return out;
  }
  const flatOf = f => f.v ? a => f.at - a : a => a - f.at, trace = (g, P, m) => { P.forEach((q, i) => i ? g.lineTo(q[0], m(q[1])) : g.moveTo(q[0], m(q[1]))); g.closePath(); };
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  // the page as the picture needs it. Red: ink. Green: when the pen passes there. Blue: the printed grid and a light wash on the tops.
  // `print`: the same page in black on white, with cuts, folds and what falls out
  function paint(D, W, print) {
    const k = print ? 827 : 724, cv = canvas(k * 2, Math.round(k * 2 * Math.SQRT2)), g = cv.getContext('2d'); g.fillStyle = print ? '#fff' : '#000'; g.fillRect(0, 0, cv.width, cv.height); g.setTransform(k, 0, 0, k, k, k * HI); g.lineCap = 'round'; g.lineJoin = 'round';
    const col = t => print ? '#1b2a4a' : `rgb(255,${Math.round(Math.min(1, Math.max(0, t)) * 250)},0)`, len = p => p.reduce((s, q, i) => i ? s + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0, 0);
    const line = (p, w, t0, t1, dash) => { g.lineWidth = w; g.setLineDash(dash || []); if (print || t1 - t0 < .004) { g.strokeStyle = col(t0); g.beginPath(); p.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.stroke(); g.setLineDash([]); return; } const L = len(p) || 1; let d = 0; for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(l / L * (t1 - t0) * 250)); g.lineDashOffset = d; for (let j = 0; j < n; j++) { g.strokeStyle = col(t0 + (t1 - t0) * (d + l * j / n) / L); g.lineDashOffset = d + l * j / n; g.beginPath(); g.moveTo(a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n); g.lineTo(a[0] + (b[0] - a[0]) * (j + 1) / n, a[1] + (b[1] - a[1]) * (j + 1) / n); g.stroke(); } d += l; } g.setLineDash([]); g.lineDashOffset = 0; };
    const text = (s, x, y, z, t0, o = {}) => { if (!s) return; g.save(); g.translate(x, y); if (o.turn) g.rotate(o.turn); g.scale(z / 100, z / 100); let f = 100; const F = () => { g.font = `${o.b || 500} ${f}px "${o.f || W.font}","Tajawal",sans-serif`; }; F(); if (o.max) while (f > 40 && g.measureText(s).width * z / 100 > o.max) { f -= 4; F(); } g.textAlign = o.al || 'center'; g.textBaseline = 'middle'; g.direction = W.latin ? 'ltr' : 'rtl'; g.fillStyle = col(t0); g.fillText(s, 0, 0); g.restore(); };
    const n = D.F.length, path = [];
    D.F.forEach((f, i) => {
      const m = flatOf(f), t0 = f.base ? .02 : .10 + .60 * (i - 2) / (n - 2), dt = .60 / (n - 2) * 1.5; g.save(); g.beginPath(); f.add.forEach(P => trace(g, P, m)); g.clip('nonzero');
      if (!f.base) { g.fillStyle = print ? (f.v ? '#fff' : '#f4f6fa') : f.v ? 'rgb(0,0,20)' : 'rgb(0,0,46)'; g.fillRect(-1, -HI, 2, HI + DE); }
      let t = t0 + dt * .45; const step = dt * .55 / Math.max(1, f.ink.length); f.ink.forEach(q => { line(q.p.map(([x, a]) => [x, m(a)]), (print ? .0060 : .0068) * (q.w || 1), t, t + step, q.dash ? [.030, .012, .006, .012] : null); t += step; });
      if (print && f.cut.length) { g.fillStyle = '#d5dae3'; f.cut.forEach(P => { g.beginPath(); trace(g, P, m); g.fill(); }); }
      edges(D, f, f.cut, 1).forEach(q => line(q.p.map(([x, a]) => [x, m(a)]), print ? .0042 : .0050, t0 + dt * .5, t0 + dt * .9)); g.restore();
      if (f.base) return; const E = edges(D, f, f.add); let d = 0; const L = E.reduce((s, q) => s + len(q.p), 0) || 1;
      E.forEach(q => { const a = t0 + dt * .6 * d / L, b = t0 + dt * .6 * (d += len(q.p)) / L, P = q.p.map(([x, y]) => [x, m(y)]); line(P, q.fold ? .0046 : .0078, a, b, q.fold ? [.020, .014] : null); if (!q.fold) path.push([a, P[0], b, P[P.length - 1]]); });
    });
    // the frame, the hinge, the measures and the table of the page
    const top = -HI + .035, bot = DE - .035, x = .965, M = .0052, tk = .60 / .70, H = -D.top; void tk;
    line([[-x, top], [x, top], [x, bot], [-x, bot], [-x, top]], .0085, 0, .07); [[-1, 0], [1, 0]].forEach(([a]) => line([[a, 0], [a < 0 ? D.left : D.right, 0]], M, .06, .08, [.020, .014]));
    const arrow = (a, b, t) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], v = [-u[1], u[0]]; line([a, b], .0034, t, t + .04); [[a, 1], [b, -1]].forEach(([p, s]) => { g.fillStyle = col(t + .04); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0] + s * u[0] * .032 + v[0] * .008, p[1] + s * u[1] * .032 + v[1] * .008); g.lineTo(p[0] + s * u[0] * .032 - v[0] * .008, p[1] + s * u[1] * .032 - v[1] * .008); g.fill(); line([[p[0] - v[0] * .024, p[1] - v[1] * .024], [p[0] + v[0] * .024, p[1] + v[1] * .024]], .0034, t, t); }); };
    const y0 = Math.min(H - .24, -HI + .16), num = v => (v * 20).toFixed(2); arrow([D.left, y0], [D.right, y0], .74); g.fillStyle = print ? '#fff' : '#000'; const mx = (D.left + D.right) / 2; g.fillRect(mx - .085, y0 - .03, .17, .06); text(num(D.right - D.left), mx, y0 + .003, .046, .79, { f: 'Jost' });
    text(W.top || '', W.latin ? -x + .04 : x - .04, top + .055, .046, .82, { al: W.latin ? 'left' : 'right', b: 600 }); text('1 : 100', W.latin ? x - .04 : -x + .04, top + .055, .040, .82, { al: W.latin ? 'right' : 'left', f: 'Jost' });
    // a small sign for the north
    const cx = W.latin ? .87 : -.87, cy = Math.max(y0 + .12, top + .17); line([...C(cx, cy, .048, 30), [cx + .048, cy]], .0036, .80, .84); g.fillStyle = col(.85); g.beginPath(); g.moveTo(cx, cy - .044); g.lineTo(cx + .016, cy + .026); g.lineTo(cx, cy + .012); g.lineTo(cx - .016, cy + .026); g.fill();
    // the table: the project, who made it, who guided it, the day
    const a0 = 1.052, a1 = bot, dir = W.latin ? 1 : -1, X = u => dir * (-x + 2 * x * u), cells = [[0, .46, W.latin ? 'Project' : 'المشروع', W.title], [.46, .68, W.latin ? 'By' : 'إعداد', W.name], [.68, .87, W.latin ? 'Supervisor' : 'المشرف', W.sup], [.87, 1, W.latin ? 'Date' : 'التاريخ', W.date]].filter(c => c[3] || c[0] === 0);
    if (print) { g.fillStyle = '#fff'; g.fillRect(-x, a0, 2 * x, a1 - a0); } line([[-x, a0], [x, a0]], .0062, .84, .88); cells.forEach(([u, v, h, s], i) => { const w = i === cells.length - 1 ? 1 : v, e = X(u) + dir * .022, m = 2 * x * (w - u) - .044; if (i) line([[X(u), a0], [X(u), a1]], .0040, .86, .88); text(h, e, a0 + .046, .032, .90, { al: W.latin ? 'left' : 'right' }); text(s, e, a0 + .122, .050, .93 + i * .015, { al: W.latin ? 'left' : 'right', b: 600, max: m, f: /^[\d\s./:-]+$/.test(s) ? 'Jost' : 0 }); });
    if (print) { const L = [[null, W.latin ? 'cut' : 'قص'], [[.020, .014], W.latin ? 'fold' : 'طيّ'], [0, W.latin ? 'remove' : 'أزل']]; L.forEach(([d, s], i) => { const p = X(.03 + i * .16), y = y0 + .085; if (d === 0) { g.fillStyle = '#d5dae3'; g.fillRect(p - (dir < 0 ? .06 : 0), y - .02, .06, .04); } else line([[p, y], [p + dir * .07, y]], .0078, 0, 0, d); text(s, p + dir * .085, y, .036, 0, { al: W.latin ? 'left' : 'right' }); }); }
    else { g.globalCompositeOperation = 'lighter'; for (let i = -20; i <= 20; i++) { g.strokeStyle = `rgb(0,0,${i % 5 ? 26 : 56})`; g.lineWidth = i % 5 ? .0022 : .0030; g.beginPath(); g.moveTo(i * .05, -HI); g.lineTo(i * .05, DE); g.stroke(); } for (let j = -31; j <= 25; j++) { g.strokeStyle = `rgb(0,0,${j % 5 ? 26 : 56})`; g.lineWidth = j % 5 ? .0022 : .0030; g.beginPath(); g.moveTo(-1, j * .05); g.lineTo(1, j * .05); g.stroke(); } g.globalCompositeOperation = 'source-over'; }
    path.sort((a, b) => a[0] - b[0]); cv.path = [[0, [-x, top], .02, [x, top]], [.02, [x, top], .05, [x, bot]], ...path]; return cv;
  }
  // which parts of each plane are paper. A face gives away what the faces cut out of it later need
  const DX = 1.12, A0 = -.06, A1 = 1.64;
  function masks(D, w, h) {
    const one = canvas(w, h), g = one.getContext('2d'), sx = w / (2 * DX), sy = h / (A1 - A0), set = q => q.setTransform(sx, 0, 0, sy, DX * sx, -A0 * sy);
    return D.P.map(p => { const cv = canvas(w, h), o = cv.getContext('2d', { willReadFrequently: true }); o.fillStyle = '#000'; o.fillRect(0, 0, w, h); p.f.forEach(i => {
      const f = D.F[i]; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); set(g); g.fillStyle = g.strokeStyle = '#fff'; g.lineWidth = .008; g.lineJoin = 'miter'; g.beginPath(); f.add.forEach(P => trace(g, P, a => a)); g.fill('nonzero'); if (f.fold || f.base) { const [x0, a] = f.add[0][0], [x1, b] = f.add[0][2]; g.fillRect(x0, a - .004, x1 - x0, b - a + .008); }
      g.globalCompositeOperation = 'destination-out'; for (let j = i + 1; j < D.F.length; j++) { const l = D.F[j], k = l.v === f.v ? 1 : -1, off = f.at - k * l.at; if (l.p === f.p) continue; g.beginPath(); l.add.forEach(P => trace(g, P, a => off + k * a)); g.fill('nonzero'); } g.beginPath(); f.cut.forEach(P => { g.beginPath(); trace(g, P, a => a); g.fill(); });
      o.drawImage(one, 0, 0); }); return cv; });
  }
  // the box round the paper of each plane, so that most tests cost nothing
  const bounds = D => D.P.map(p => { let b = [9, 9, -9, -9]; p.f.forEach(i => D.F[i].add.forEach(P => P.forEach(([x, a]) => { b = [Math.min(b[0], x), Math.min(b[1], a), Math.max(b[2], x), Math.max(b[3], a)]; }))); return b; });
  window.WaadMukhattatSheet = { design, check, own, paint, masks, bounds, KINDS, HI, DE, DX, A0, A1 };
})();
