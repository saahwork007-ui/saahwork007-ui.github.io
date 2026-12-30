/* Waad — the models of «wamid» (wamid3d.js), made here in code: the bride and the groom in the hold of a slow waltz, the round stage
   with its steps, the frame of light tubes and a heart of neon. The bodies come from people.js.
   Units: metres; the stage floor is y = 0 and the two turn round the y axis.
   Materials: 14 pearl, 20 skin, 21 hair, 22 bodice, 23 skirt, 24 suit, 25 linen, 40 step, 42 light tube, 43 neon heart */
(function () {
  'use strict';
  const { part, table, sm, nor } = window.WaadRawda3D.M, SC = window.WaadScene, { lin } = SC.m, { lerp } = SC, PI = Math.PI, TAU = PI * 2;
  const P = window.WaadPeople, { mix } = P;

  // she looks towards -z and he towards +z. The hands meet beside them: his below and hers in it
  function bride(c) {
    return part(K => {
      const Q = P.at(K, { o: [0, 0, .17] }); P.gown(Q, c); P.bust(Q, c);
      P.neck(K, [0, 1.330, .182], [0, 1.440, .170], .0385, c);
      const R = P.arm(K, [.134, 1.262, .178], [.452, 1.352, .040], [.15, -1, .45], c); P.hand(K, R.w, [.72, .62, -.26], [-.2, -.1, -1], .95, 1, c, .88);
      const L = P.arm(K, [-.134, 1.262, .178], [-.215, 1.468, -.070], [-1, .30, .25], c); P.hand(K, L.w, [.22, .02, -1], [.15, -1, -.1], .42, 1, c, .88);
      const H = P.head(K, [0, 1.498, .160], { yaw: .10, pitch: .15, hair: 'long', size: 1.03 }, c), h = lin(c.hair), h2 = lin(c.hair2);
      // long hair in loose waves, lock by lock
      for (let i = 0; i < 26; i++) { const a = (i / 25 * 2 - 1) * 1.45, k = i * 1.7, s = Math.sin(a), q = Math.cos(a), in2 = i % 2 * .010, y1 = 1.035 + .055 * Math.sin(k) + .07 * Math.abs(s), W = P.along([[.066 * s, 1.560, .160 + .062 * q], [.092 * s, 1.480, .176 + .078 * q], [.098 * s, 1.390, .196 + .064 * q - in2], [.108 * s, 1.290, .222 + .056 * q - in2], [.112 * s, 1.180, .232 + .058 * q - in2], [.100 * s, y1, .226 + .062 * q]]); K.tube(u => { const p = W(u), m = .012 * sm(.25, .7, u); return [p[0] + m * Math.sin(u * 13 + k), p[1], p[2] + m * .8 * Math.cos(u * 13 + k)]; }, u => table([.002, .0165, .0175, .0180, .0165, .0115, .0015], u) * (1 + .10 * Math.sin(u * 13 + k * 2)), 34, 9, mix(h, h2, .30 + .55 * (Math.sin(k * 3) * .5 + .5)), 21); }
      for (let i = 0; i < 23; i++) { const t = (i / 22 * 2 - 1) * 1.28, d = nor([Math.sin(t), Math.cos(t) * .84, -Math.cos(t) * .54]), r = .0050 + .0042 * Math.cos(t) ** 2; K.ball(H.P(P.skull(d, false).map(v => v * 1.125)), [r, r * 1.15, r], '#FFF1E6', 14, 7); }
      for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .0115 * Math.sqrt(i); K.ball(H.P([.0905, .034 + r * Math.sin(a), .030 + r * Math.cos(a)]), [.0085, .0095, .0095], '#FFF4EA', 14, 7); }
    });
  }

  function groom(c) {
    return part(K => {
      const C = Object.assign({ lapel: c.satin, flower: '#FFF1E6' }, c), z = -.21; P.groom(P.at(K, { yaw: PI, o: [0, 0, z] }), C, [[-.092, .055], [.088, -.075]]);
      P.neck(K, [0, 1.470, z - .012], [0, 1.600, z + .004], .0525, C);
      const L = P.sleeve(K, [.140, 1.392, z - .002], [.440, 1.318, -.066], [.35, -1, -.35], C); P.hand(K, L.w, [.74, .64, .24], [-.2, .1, 1], .85, -1, C);
      const R = P.sleeve(K, [-.140, 1.392, z - .002], [-.172, 1.205, .262], [-1, -.75, -.1], C); P.hand(K, R.w, [1, .08, .10], [0, 0, -1], .30, 1, C);
      P.head(K, [0, 1.674, z + .018], { yaw: PI - .10, pitch: -.17, man: true }, C);
    });
  }

  // the stage: two round steps; its floor is drawn by its own shader
  const R0 = 1.5, R1 = 1.86, Y1 = -.17, Y2 = -.36;
  const steps = c => part(K => { [[R0, 0, Y1], [R1, Y1, Y2]].forEach(([r, a, b]) => K.surf((u, w) => { const q = w * TAU, k = u < .12 ? r - .012 * (1 - u / .12) ** 2 : r; return [k * Math.sin(q), lerp(a, b, u), k * Math.cos(q)]; }, 10, 120, c.step, 40)); K.surf((u, w) => { const q = w * TAU, r = lerp(R0 - .01, R1, u); return [r * Math.sin(q), Y1, r * Math.cos(q)]; }, 2, 120, c.step, 40, 0); });
  const disc = () => part(K => K.surf((u, w) => { const q = w * TAU; return [u * R0 * Math.sin(q), 0, u * R0 * Math.cos(q)]; }, 4, 96, [1, 1, 1], 41));
  // flat bars of light, always facing the hall: [from, to, width]
  const bars = () => part(K => { [[[-2.15, 5.5, -1.3], [1.34, .42, -1.3], .155], [[-1.40, .0, -.75], [-1.22, 2.42, -1.1], .070], [[1.34, .42, -1.25], [1.46, .0, -.8], .050], [[-1.22, 2.42, -1.1], [-2.6, 4.4, -1.6], .045]].forEach(([a, b, w]) => { const d = nor([b[0] - a[0], b[1] - a[1], 0]), s = [-d[1], d[0], 0]; K.surf((u, v) => a.map((x, i) => lerp(x, b[i], u) + s[i] * (v - .5) * w), 1, 1, [1, 1, 1], 42); }); });
  const hp = t => [16 * Math.sin(t) ** 3 / 17, (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t) + 2.5) / 17];
  const heart = () => part(K => { [1, .90].forEach((k, j) => K.tube(u => { const p = hp(PI + u * TAU); return [p[0] * 1.34 * k, 1.76 + p[1] * 1.34 * k, -.85 - j * .03]; }, j ? .006 : .017, 150, 7, [1, 1, 1], 43)); });
  window.WaadWamidModels = { bride, groom, steps, disc, bars, heart, R0, R1, Y1, Y2 };
})();
