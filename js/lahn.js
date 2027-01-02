/* Waad — «lahn»: the invitation around a music box (lahn3d.js). The box stands behind the page; scrolling takes the camera
   down to the cylinder and the comb, then over the rim into a small waltz hall where the porcelain couple come to life, and
   out again at dusk. Every state follows the scroll, so going back up undoes it. Also the «musicbox» opening: the guest winds
   the key, the lid opens and the couple rise. */
(function () {
  'use strict';
  const SC = window.WaadScene, E = SC.ease, L3 = window.WaadLahn3D, { table } = window.WaadRawda3D.M, TUNE = window.WaadLahnSound, TAU = Math.PI * 2;
  const CSS = `
  .wi.wi.st-lahn{overflow:clip;--rim:var(--ln3,#C99A62);--glass:color-mix(in srgb,var(--card) 90%,transparent)}
  .st-lahn .k-stage{position:sticky;top:0;height:100vh;height:100lvh;margin-bottom:-100vh;margin-bottom:-100lvh;z-index:0;overflow:hidden;background:var(--bg) var(--poster) 50% 50%/cover no-repeat;pointer-events:none}
  .st-lahn .k-stage canvas{opacity:0;transition:opacity .5s}.st-lahn .k-stage canvas[data-ready]{opacity:1}
  .st-lahn>:not(.k-stage,.mus,.wlang){position:relative;z-index:1}
  .wi.wi.st-lahn section{padding:40px 0 26px;background:none}
  .wi.wi.st-lahn section>.wrap{width:calc(100% - 36px);max-width:490px;margin-inline:auto;box-sizing:border-box;padding:38px 26px 34px;border-radius:18px;background:var(--glass);box-shadow:inset 0 0 0 1px var(--rim),inset 0 0 0 6px var(--card),inset 0 0 0 7px color-mix(in srgb,var(--rim) 55%,transparent),0 26px 44px -26px rgba(50,10,24,.55)}
  .wi.wi.st-lahn h2.sc{font-family:var(--fs);font-weight:400;font-size:clamp(30px,9cqi,42px)}
  .wi.wi.st-lahn .st-hero{min-height:100svh;display:flex;flex-direction:column;justify-content:flex-start;align-items:center;padding:6svh 20px 0!important;box-sizing:border-box;background:none;text-align:center;touch-action:manipulation}
  .wi.in-frame.in-frame.st-lahn .st-hero{min-height:590px;padding-top:30px!important}
  .st-lahn .st-hero .lx-to{margin:0 0 8px;background:var(--glass);border:1px solid var(--rim);border-radius:99px;color:var(--ink)}
  .st-lahn .k-hl{margin:0;font-size:16.5px;color:var(--ink)}
  .st-lahn .names{font-family:var(--fs);font-size:clamp(44px,14cqi,88px);line-height:1.25;margin:0;color:var(--ink)}
  .st-lahn .names.k-long{font-size:clamp(34px,10cqi,64px)}.st-lahn .names.k-xlong{font-size:clamp(28px,8cqi,48px);line-height:1.3}
  .st-lahn .names i{font-style:normal;font-size:.5em;color:var(--ac);padding:0 .18em;vertical-align:.16em}
  .st-lahn .k-dt{margin:2px 0 0;font-size:16.5px;line-height:1.6;color:var(--ink)}.st-lahn .k-dt b{font-weight:500}
  .st-lahn .k-tap{position:absolute;bottom:max(2.6svh,20px);left:50%;translate:-50% 0;width:max-content;padding:7px 20px;border-radius:99px;background:var(--glass);color:var(--ink);font-size:14px;box-shadow:0 8px 16px -8px rgba(50,10,24,.5)}
  .st-lahn .k-gap{touch-action:manipulation}.st-lahn .k-gap[data-sea="1"]{height:calc(150svh*var(--gp,1))}.st-lahn .k-gap[data-sea="2"]{height:calc(130svh*var(--gp,1))}.st-lahn .k-gap[data-sea="3"]{height:calc(130svh*var(--gp,1))}
  .wi.in-frame.st-lahn .k-gap[data-sea="1"]{height:calc(880px*var(--gp,1))}.wi.in-frame.st-lahn .k-gap[data-sea="2"],.wi.in-frame.st-lahn .k-gap[data-sea="3"]{height:calc(760px*var(--gp,1))}
  /* the button that plays the comb: it stays near the thumb while the cylinder is on screen */
  .st-lahn .k-note-b{position:sticky;top:calc(100svh - 150px);display:block;margin:0 auto;padding:10px 22px;border:1px solid var(--rim);border-radius:99px;background:var(--glass);color:var(--ink);font:inherit;font-size:14px;cursor:pointer}
  .wi.in-frame.st-lahn .k-note-b{top:500px}
  .st-lahn .st-hero,.st-lahn .k-end{touch-action:pan-y}
  .wi.wi.st-lahn.k-night .names,.wi.st-lahn.k-night .k-hl,.wi.st-lahn.k-night .k-dt{color:var(--light,#fff);text-shadow:0 2px 14px rgba(8,4,24,.85)}.wi.st-lahn.k-night .names i{color:#E9C98A}
  .st-lahn button.k-tap{border:0;font:inherit;font-size:14px;cursor:pointer}
  .st-lahn .k-petal{position:absolute;z-index:3;width:20px;height:24px;margin:-12px 0 0 -10px;pointer-events:none}
  .st-lahn .k-mute{display:grid}.st-lahn .k-mute[aria-pressed=true]{background:var(--card);color:var(--ac)}
  /* photographs in a thin gold frame, one in front, swiped or stepped through */
  .st-lahn .k-gal{position:relative;width:min(62cqi,310px);aspect-ratio:4/5;margin:22px auto 24px;touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none}
  .wi.wi.st-lahn .k-pan>.wrap{overflow:hidden}
  .st-lahn .k-gal figure{position:absolute;inset:0;margin:0;padding:6px;box-sizing:border-box;border-radius:4px;background:linear-gradient(135deg,#F6E3B4,#B98A3E 34%,#F1D79C 52%,#8E652A 78%,#E8CA86);box-shadow:0 18px 26px -16px rgba(50,10,24,.6);transform:translateX(calc(var(--o)*86%)) scale(calc(1 - var(--a)*.14));opacity:calc(1.55 - var(--a)*.75);transition:transform .6s cubic-bezier(.25,1,.4,1),opacity .4s;pointer-events:none}
  .st-lahn .k-gal.drag figure{transition:none}
  .st-lahn .k-gal img{display:block;width:100%;height:100%;object-fit:cover;border-radius:2px;pointer-events:none}
  .st-lahn .k-nav{position:relative;display:flex;justify-content:center;align-items:center;gap:14px;direction:ltr;z-index:30}
  .st-lahn .k-nav button{width:46px;height:46px;border:1px solid var(--rim);border-radius:50%;background:var(--card);color:var(--ink);cursor:pointer;display:grid;place-items:center}
  .st-lahn .k-nav button[disabled]{opacity:.4;cursor:default}.st-lahn .k-nav svg{width:19px;height:19px}.st-lahn .k-nav span{min-width:60px;text-align:center;font-size:15px}
  /* the guest's note in the reply card */
  .st-lahn .k-note{display:flex;flex-direction:column;align-items:center;gap:8px;margin-top:14px}.st-lahn .k-note p{margin:0;font-size:15.5px;color:var(--ink)}
  .st-lahn .k-note svg{width:96px;height:96px;filter:drop-shadow(0 8px 10px rgba(70,40,10,.35))}
  @media(prefers-reduced-motion:no-preference){.st-lahn .k-note.new .pin{animation:kPin .9s cubic-bezier(.3,1.6,.5,1) .25s both}.st-lahn .k-note.new .drum{animation:kDrum 1.6s cubic-bezier(.3,0,.2,1) both}}
  @keyframes kPin{from{transform:translateY(-16px);opacity:0}}@keyframes kDrum{from{transform:translateY(8px);opacity:0}}
  @media(prefers-reduced-motion:reduce){.st-lahn .k-gal figure{transition:none}}
  .wi.wi.st-lahn .k-end{min-height:100svh;margin-top:calc(100svh*var(--gp,1));display:flex;flex-direction:column;align-items:center;padding:6svh 18px 0;background:none;box-sizing:border-box;text-align:center}
  .wi.in-frame.in-frame.st-lahn .k-end{min-height:588px;margin-top:calc(588px*var(--gp,1));padding-top:36px}
  .wi.st-lahn .k-end .wrap{padding:16px 26px 20px;border-radius:18px;background:var(--glass);width:auto;max-width:92%}
  .wi.st-lahn .k-end .sc{font-family:var(--fb);font-size:17px;line-height:1.6;margin:0;color:var(--ink)}
  .wi.st-lahn .k-end .nm{font-family:var(--fs);font-size:clamp(40px,12.5cqi,76px);line-height:1.35;margin:0;color:var(--ink)}
  .wi.st-lahn .k-end .k-at{font-size:16px;margin:2px 0 0;color:var(--ink)}
  .wi.st-lahn .k-end .by{position:absolute;bottom:max(2.6svh,20px);left:50%;translate:-50% 0;width:max-content;margin:0;font-size:13px;color:var(--ink);padding:5px 16px;border-radius:99px;background:var(--glass)}
  @media(orientation:landscape){@container (min-width:560px){
    .wi.wi.wi.st-lahn .st-hero,.wi.wi.wi.st-lahn .k-end{width:46%;margin-inline-end:auto;justify-content:center;padding:0 3cqi 4svh!important}
    .st-lahn .names{font-size:clamp(38px,8cqi,140px)}.st-lahn .names.k-long{font-size:clamp(32px,6cqi,100px)}.st-lahn .names.k-xlong{font-size:clamp(28px,4.6cqi,76px)}.st-lahn .k-tap{position:static;translate:none;margin-top:20px}}}`;
  let done = false;
  function ensureCss() { if (done) return; done = true; const s = document.createElement('style'); s.id = 'waad-lahn-css'; s.textContent = CSS; document.head.appendChild(s); }
  const poster = (tpl, small) => `img/art/lahn${tpl.va ? '-' + tpl.va : ''}${small ? '-t' : ''}.webp`;
  function vars(tpl) { return { '--poster': `url(${poster(tpl)})`, '--ln3': (tpl.lux || {}).line || '#C99A62' }; }

  function patch(S, c) {
    const { tpl, d, g, esc, NM, events, photos, cover, T, h } = c;
    if (tpl.st !== 'lahn') return;
    ensureCss();
    const { nwords, pair, day, where } = h, fmt = c.fmt;
    const last = events.slice().sort((a, b) => String(a.date || '').localeCompare(String(b.date || ''))).pop() || {}, lt = last.date ? fmt(last.date, last.time, d.months) : null;
    const ar = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;
    // long names are set smaller, so that they stay above the box
    const len = String(d.bride || '').length + (pair ? String(d.groom || '').length : 0), size = len > 24 ? ' k-xlong' : len > 14 ? ' k-long' : '';
    S.hero = `<header class="lx-hero st-hero" data-pair="${pair ? 1 : 0}" data-ph="${esc(cover || photos[0] || '')}">${g ? `<div class="lx-to" data-rv>إلى ${esc(g.name)}</div>` : ''}<p class="k-hl" data-rv>${esc(d.headline || 'ندعوكم لحضور حفل زفافنا')}</p>
      <div class="names${size}" data-rv role="heading" aria-level="1">${nwords(d, NM, esc, pair ? '&amp;' : '')}</div>${day ? `<p class="k-dt" data-rv="2"><b>${esc(day.day)}، ${esc(day.greg)}</b>${where ? `<br>${esc(where)}` : ''}</p>` : ''}<button class="k-tap" type="button">المسوا الصندوق</button></header>`;
    const N = photos.length;
    if (N && S.gallery) S.gallery = `<section class="k-pan"><div class="wrap"><h2 class="sc" data-rv>${T('gallery', 'من قصتنا')}</h2><div class="k-gal" role="group" aria-label="صور">${photos.map((u, i) => `<figure style="--o:${i};--a:${i}"${i ? ' aria-hidden="true"' : ''}><img src="${esc(u)}" alt="صورة ${i + 1}" loading="lazy" draggable="false"></figure>`).join('')}</div>${N > 1 ? `<div class="k-nav"><button type="button" data-go="-1" aria-label="السابق">${ar('M15 5l-7 7 7 7')}</button><span aria-live="polite" dir="ltr">1 / ${N}</span><button type="button" data-go="1" aria-label="التالي">${ar('M9 5l7 7-7 7')}</button></div>` : ''}</div></section>`;
    S.closing = `<footer class="lx-close k-end"><div class="wrap"><p class="sc" data-rv>${esc(d.closing || 'نتمنى أن نراكم')}</p><p class="nm" data-rv="1">${NM(d, ' و', esc)}</p>${lt ? `<p class="k-at" data-rv="2">${esc(lt.day)}، ${esc(lt.greg)} · الساعة ${esc(lt.time)}</p>` : ''}</div><p class="by">صُنعت بحب مع <b>وعد</b></p></footer>`;
    // the two open stretches: down to the cylinder before the countdown, into the hall before the story
    // (the last one first: each goes in front of what is already there)
    const before = (keys, n, inner) => { const k = keys.find(k => typeof S[k] === 'string' && S[k]); if (k) S[k] = `<div class="k-gap" data-sea="${n}"${inner ? '' : ' aria-hidden="true"'}>${inner || ''}</div>` + S[k]; };
    before(['gallery', 'wishes', 'rsvp', 'closing'], 3);
    before(['story', 'gallery', 'rsvp', 'closing'], 2);
    before(['countdown', 'events', 'timeline', 'story', 'gallery', 'rsvp', 'closing'], 1, '<button class="k-note-b" type="button">اعزفوا نغمة</button>');
  }

  // where the camera stands. 0 the whole box, 1 the cylinder, 2 the hall, 3 on the way out, 4 the box at dusk
  function places(v, dir) {
    const a = v.asp, wide = a > 1.05, tanH = Math.tan(14 * Math.PI / 180), need = (w, h) => Math.max(w / (tanH * a), h / tanH);
    const front = wide ? { x: 0, y: .5, z: 0, yaw: .2 * dir, pitch: .24, dist: need(4.9 / .5, 6.4), fov: 28, sx: -.48 * dir, sy: -.04 }
      : { x: 0, y: .4, z: 0, yaw: 0, pitch: .25, dist: need(4.9 / .9, v.frame ? 9 : 8.6), fov: 28, sx: 0, sy: -.3 };
    // close, from one side: the cylinder runs away into the depth and the focus stays where the pins meet the comb
    const drum = { x: -.25, y: -1.45, z: 2.25, yaw: .5 * dir, pitch: .3, dist: wide ? 8 : Math.max(9, 1.5 / (Math.tan(18 * Math.PI / 180) * a)), fov: 36, sx: 0, sy: 0 };
    const rim = { x: 0, y: .7, z: .9, yaw: -.24 * dir, pitch: .56, dist: wide ? 12 : 15, fov: 30, sx: 0, sy: 0 };
    const floor = { x: 0, y: 1, z: 0, yaw: -.1 * dir, pitch: .2, dist: wide ? 7 : 7.6, fov: 42, sx: 0, sy: 0 };
    const hall = { x: 0, y: 1.02, z: 0, yaw: 0, pitch: .12, dist: wide ? 4.6 : Math.max(4.1, .86 / (Math.tan(25 * Math.PI / 180) * a)), fov: 50, sx: 0, sy: -.04 };
    // down at the foot of the box, where the drawer slides out
    const out = { x: 0, y: -3.45, z: 4.35, yaw: .16 * dir, pitch: .86, dist: Math.max(2.15 / (Math.tan(15 * Math.PI / 180) * a), 9), fov: 30, sx: 0, sy: 0 };
    const close = Object.assign({}, front, { dist: front.dist * 1.1, pitch: .19 });
    return { front, drum, rim, floor, hall, out, close };
  }
  const mix = (a, b, t) => { const o = {}; for (const k in a) o[k] = SC.lerp(a[k], b[k], t); return o; };
  function camOf(P, s) {
    if (s <= 1) return mix(P.front, P.drum, E(s, 0, 1));
    if (s <= 2) { const keys = [P.drum, P.rim, P.floor, P.hall], u = SC.clamp(s - 1, 0, 1), o = {}; for (const k in P.drum) o[k] = table(keys.map(q => q[k]), u); return o; }
    if (s <= 3) return mix(P.hall, P.out, E(s, 2, 3));
    return mix(P.out, P.close, E(s, 3, 4));
  }
  // everything that depends on how far the story has come (s = 0..4)
  function setAt(S, s, v, dir) {
    const c = camOf(places(v, dir), s); S.cam = { t: [c.x, c.y, c.z], yaw: c.yaw, pitch: c.pitch, dist: c.dist, fov: c.fov, sx: c.sx, sy: c.sy };
    S.life = E(s, 1.6, 1.97); S.arches = Math.max(E(s, 1.2, 1.8) * (1 - E(s, 2.3, 2.9)), E(s, 3.1, 3.9));
    S.hall = E(s, 1.3, 1.78) * (1 - E(s, 2.2, 2.8)) + .42 * E(s, 3.1, 3.9); S.dusk = .2 + .8 * E(s, 2.4, 3.9);
    S.drawer = E(s, 2.55, 3) * (1 - E(s, 3.12, 3.5));
    // a shallow focus on the pins, a deeper one in the hall
    const near = 1 - SC.clamp(Math.abs(s - 1) * 1.6, 0, 1); S.blur = .006 + .085 * near;
  }
  // the couple turn: once in nine seconds as porcelain, a waltz when alive, slower at the end
  function turning(S, s, dt, rm) { if (rm) { S.turn = .35; return; } const porcelain = TAU / (9 + 5 * E(s, 3, 4)); S.turn += dt * SC.lerp(porcelain, .42, S.life * (1 - E(s, 3, 4))); }
  // a push by the finger dies away in a second and a half, and the usual pace is left
  function pushed(S, spin, dt) { S.turn += spin.drag + spin.v * dt; spin.drag = 0; spin.v *= Math.exp(-dt * 3); }

  const fontOf = el => (getComputedStyle(el).getPropertyValue('--fs') || '').split(',')[0].replace(/["']/g, '').trim() || 'Aref Ruqaa';
  const ready = (font, text) => Promise.race([document.fonts.load(`80px "${font}"`, text || 'وعد'), new Promise(r => setTimeout(r, 1800))]).catch(() => {});
  const clean = t => t.replace(/\s+/g, ' ').replace(/ ?& ?/, ' & ').trim();

  function mount(wi, frame, tpl, scroller) {
    if (tpl.st !== 'lahn') return;
    Object.entries(vars(tpl)).forEach(([k, v]) => wi.style.setProperty(k, v)); if (tpl.va === 'night') wi.classList.add('k-night');
    const stage = document.createElement('div'); stage.className = 'k-stage'; wi.prepend(stage);
    if (frame) { const x = scroller.clientHeight || 588; stage.style.height = x + 'px'; stage.style.marginBottom = -x + 'px'; }
    const dir = wi.dir === 'ltr' ? -1 : 1, rm = SC.RM(), gaps = [...wi.querySelectorAll('.k-gap')], end = wi.querySelector('.k-end'), hero = wi.querySelector('.st-hero');
    const song = !!wi.querySelector('.mus'), spin = { v: 0, drag: 0 };
    // add ?fps to the address to read the frame time on a real phone
    let meter = null; if (/[?&]fps\b/.test(location.search)) { meter = document.createElement('output'); meter.style.cssText = 'position:fixed;top:6px;left:50%;translate:-50% 0;z-index:30;padding:3px 10px;border-radius:9px;background:#000c;color:#fff;font:12px monospace;direction:ltr;white-space:nowrap'; wi.appendChild(meter); }
    let last = null, vh = 0, s = 0, t0 = 0, state = null;
    const story = ft => { let x = 0; const step = (to, p) => { x += (to - x) * SC.clamp(p, 0, 1); }; gaps.forEach(g => { const r = g.getBoundingClientRect(); step(+g.dataset.sea, (vh * .8 - (r.top - ft)) / (r.height * .78)); }); if (end) step(4, (vh * 1.5 - (end.getBoundingClientRect().top - ft)) / (vh * 1.36)); return x; };
    gallery(wi, dir);
    TUNE.guest = false; TUNE.roll();
    // without a song of their own, the box keeps playing through the invitation, and a small button silences it
    let mute = null;
    if (!song) {
      mute = document.createElement('button'); mute.type = 'button'; mute.className = 'mus k-mute';
      const paint = () => { mute.setAttribute('aria-pressed', TUNE.muted); mute.setAttribute('aria-label', TUNE.muted ? 'تشغيل اللحن' : 'كتم اللحن'); mute.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="${TUNE.muted ? 'M16 9l5 6M21 9l-5 6' : 'M16.5 8.5a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12'}"/></svg>`; };
      mute.addEventListener('click', () => { TUNE.unlock(); TUNE.muted = !TUNE.muted; if (!TUNE.muted && !TUNE.playing) TUNE.play(wi); paint(); }); paint(); wi.appendChild(mute);
    }
    // the first touch allows sound
    const first = e => { if (e.target.closest && e.target.closest('.k-mute')) return; TUNE.unlock(); if (!song && !TUNE.playing) TUNE.play(wi); };
    wi.addEventListener('pointerup', first); wi.addEventListener('keydown', first);

    const text = clean((wi.querySelector('.names') || wi).textContent), font = fontOf(wi), th = L3.theme(tpl), solo = !!hero && hero.dataset.pair === '0';
    ready(font, text).then(() => { if (!stage.isConnected) return; const sc = L3.create(stage, {
      theme: th, plate: () => L3.plate(text, font), photo: hero && hero.dataset.ph,
      // no drawing behind the opening, or once the invitation has left the screen
      skip: () => { if ((frame || document).querySelector('.op:not(.gone)')) return true; const r = stage.getBoundingClientRect(); return r.bottom <= 0 || r.top >= innerHeight; },
      tick(S, now, v) {
        const ft = frame ? scroller.getBoundingClientRect().top : 0, t = ft - wi.getBoundingClientRect().top; vh = stage.clientHeight; v.frame = !!frame; state = S;
        const d = last == null ? 0 : t - last, snap = last == null || rm || Math.abs(d) > vh * 1.6, q = story(ft), dt = t0 ? Math.min(.05, (now - t0) / 1000) : 0; t0 = now; last = t;
        s = snap ? q : SC.lerp(s, q, .1); if (Math.abs(s - q) < .0006) s = q; if (rm) s = Math.round(s);
        stage.dataset.s = s.toFixed(2); if (meter && S.stats.ms) meter.textContent = `${S.stats.ms} ms · ${S.stats.triangles} △ · L${S.stats.level || 0} · ${stage.querySelector('canvas').width}px`; setAt(S, s, v, dir); turning(S, s, dt, rm); if (!rm) pushed(S, spin, dt); S.beat = rm ? 0 : TUNE.beat(); S.guest = TUNE.guest; S.solo = solo;
        if (song && TUNE.playing) TUNE.fade(1);
        if (d && sc && sc.touch) sc.touch();
      }
    }); });

    // the outside of the box: a sideways drag turns the dancers, a short touch scatters petals
    [hero, end].forEach(el => {
      if (!el) return; let p = null;
      el.addEventListener('pointerdown', e => { if (e.target.closest('a')) return; p = { x: e.clientX, y: e.clientY, last: e.clientX, t: e.timeStamp, side: false, id: e.pointerId }; });
      el.addEventListener('pointermove', e => {
        if (!p || e.pointerId !== p.id) return; const dx = e.clientX - p.x, dy = e.clientY - p.y;
        if (!p.side) { if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { p = null; return; } if (Math.abs(dx) < 10 || Math.abs(dx) <= Math.abs(dy)) return; p.side = true; try { el.setPointerCapture(p.id); } catch (x) {} }
        const step = (e.clientX - p.last) * .012, sec = Math.max(.016, (e.timeStamp - p.t) / 1000); p.last = e.clientX; p.t = e.timeStamp; spin.drag += step; spin.v = SC.clamp(step / sec, -7, 7);
      });
      el.addEventListener('pointerup', e => { if (p && !p.side && Math.hypot(e.clientX - p.x, e.clientY - p.y) < 8 && !e.target.closest('button') && !rm) petals(wi, e.clientX, e.clientY); p = null; });
      el.addEventListener('pointercancel', () => { p = null; });
    });
    const tap = hero && hero.querySelector('.k-tap');
    if (tap) { tap.addEventListener('click', () => { if (rm) return; const r = tap.getBoundingClientRect(); petals(wi, r.left + r.width / 2, r.top - 120); });
      tap.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); spin.v = e.key === 'ArrowLeft' ? -3.5 : 3.5; } }); }

    // the comb: a touch on a tooth plays it; the button plays the tune one note at a time
    const pluck = i => { if (!state) return; TUNE.unlock(); state.tapped[i] = performance.now(); TUNE.pluck(L3.NOTES[i]); };
    const comb = wi.querySelector('.k-gap[data-sea="1"]'), key = comb && comb.querySelector('.k-note-b');
    let step = 0;
    if (key) key.addEventListener('click', e => { e.stopPropagation(); pluck(L3.NOTES.indexOf(L3.SCORE[step++ % L3.SCORE.length][1])); });
    if (comb) comb.addEventListener('click', e => {
      if (e.target.closest('button') || !state || !state.view || Math.abs(s - 1) > .3) return;
      const r = stage.getBoundingClientRect(); let best = -1, near = 36;
      L3.tips().forEach((q, i) => { const c = L3.project(state.view, q, r.width, r.height), m = Math.hypot(c[0] - (e.clientX - r.left), c[1] - (e.clientY - r.top)); if (m < near) { near = m; best = i; } });
      if (best >= 0) pluck(best);
    });
    replies(wi);
  }

  // the guest's note: a new acceptance adds it with a small ceremony, a saved one is simply there. Nothing is stored here:
  // the state is read from the reply form that the invitation itself fills
  function replies(wi) {
    const form = wi.querySelector('#rsvp form'), done = form && form.querySelector('.done'); if (!done) return;
    const yes = () => { const b = form.querySelector('[data-att="yes"]'); return !!b && b.getAttribute('aria-pressed') === 'true'; };
    const show = fresh => {
      let box = form.querySelector('.k-note');
      if (!yes()) { TUNE.guest = false; if (box) box.remove(); return; }
      if (box) return;
      TUNE.guest = true; box = document.createElement('div'); box.className = 'k-note' + (fresh ? ' new' : ''); box.setAttribute('role', 'status'); box.innerHTML = NOTE; done.after(box);
      if (fresh) { TUNE.unlock(); TUNE.pluck('A5'); }
    };
    if (!done.hidden) show(false);
    new MutationObserver(() => { if (!done.hidden) show(true); }).observe(done, { childList: true, attributes: true, attributeFilter: ['hidden'] });
  }
  // the cylinder seen from the end of the reply card, with the new gold pin on it
  const NOTE = `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="kbr" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#FFF0C4"/><stop offset=".45" stop-color="#C99A4E"/><stop offset="1" stop-color="#6E4A1E"/></radialGradient></defs><g class="drum"><circle cx="50" cy="56" r="34" fill="url(#kbr)"/><circle cx="50" cy="56" r="27" fill="none" stroke="#6E4A1E" stroke-width="1" opacity=".6"/><circle cx="50" cy="56" r="7" fill="#8C6630"/>${Array.from({ length: 9 }, (_, i) => `<rect x="48.6" y="18" width="2.8" height="6" rx="1.4" fill="#8C6630" transform="rotate(${40 + i * 35} 50 56)"/>`).join('')}</g><g class="pin"><rect x="47.5" y="11" width="5" height="13" rx="2.5" fill="url(#kbr)" stroke="#8C6630" stroke-width=".6"/><circle cx="50" cy="11" r="4.6" fill="url(#kbr)" stroke="#8C6630" stroke-width=".6"/></g></svg><p>أضفنا نغمتكم إلى اللحن</p>`;

  // rose petals from where the finger was
  function petals(wi, x, y) {
    if (!document.body.animate) return; const box = wi.getBoundingClientRect(), tint = ['#E9A2AE', '#D9718A', '#F6CFD2'];
    for (let i = 0; i < 14; i++) {
      const e = document.createElement('i'); e.className = 'k-petal'; e.setAttribute('aria-hidden', 'true'); e.style.left = x - box.left + 'px'; e.style.top = y - box.top + 'px';
      const c = tint[i % 3]; e.innerHTML = `<svg viewBox="0 0 20 24"><defs><radialGradient id="kp${i % 3}" cx=".4" cy=".25" r=".9"><stop offset="0" stop-color="#FFF1F2"/><stop offset=".6" stop-color="${c}"/><stop offset="1" stop-color="#A8435F"/></radialGradient></defs><path d="M10 23C3 17 0 11 2 6c2-4 6-5 8-2 2-3 6-2 8 2 2 5-1 11-8 17z" fill="url(#kp${i % 3})"/></svg>`; wi.appendChild(e);
      const a = i / 14 * TAU + Math.random(), r = 50 + Math.random() * 90;
      e.animate([{ transform: 'translate(0,0) rotate(0) scale(.4)', opacity: 0 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r * .6 - 40}px) rotate(${a * 90}deg) scale(1)`, opacity: 1, offset: .35 }, { transform: `translate(${Math.cos(a) * r * 1.5}px,${Math.sin(a) * r * .6 + 140}px) rotate(${a * 240}deg) rotateX(160deg)`, opacity: 0 }], { duration: 1500 + Math.random() * 700, easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'forwards' }).onfinish = () => e.remove();
    }
  }

  // the photographs: swipe or use the buttons
  function gallery(wi, dir) {
    wi.querySelectorAll('.k-gal').forEach(el => {
      const F = [...el.children], nav = el.nextElementSibling, n = F.length, has = nav && nav.matches('.k-nav'); let i = 0, x0 = null, dx = 0;
      const lay = f => F.forEach((e, j) => { const o = j - i + f, a = Math.min(2, Math.abs(o)); e.style.setProperty('--o', Math.max(-2, Math.min(2, o)) * -dir); e.style.setProperty('--a', a); e.style.zIndex = 20 - Math.round(a * 5); });
      // in Arabic the next picture waits on the left
      if (has) { nav.children[0].setAttribute('aria-label', dir > 0 ? 'التالي' : 'السابق'); nav.children[2].setAttribute('aria-label', dir > 0 ? 'السابق' : 'التالي'); }
      const show = k => { i = SC.clamp(k, 0, n - 1); lay(0); F.forEach((e, j) => e.toggleAttribute('aria-hidden', j !== i)); if (has) { nav.children[1].textContent = `${i + 1} / ${n}`; nav.children[dir > 0 ? 2 : 0].disabled = !i; nav.children[dir > 0 ? 0 : 2].disabled = i === n - 1; } };
      if (has) nav.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) show(i - b.dataset.go * dir); });
      el.addEventListener('pointerdown', e => { x0 = e.clientX; dx = 0; el.classList.add('drag'); });
      el.addEventListener('pointermove', e => { if (x0 == null) return; dx = e.clientX - x0; lay(-dx * dir / el.clientWidth); });
      const up = e => { if (x0 == null) return; x0 = null; el.classList.remove('drag'); if (e.type === 'pointerup' && Math.abs(dx) < 6) return show(i === n - 1 ? 0 : i + 1); show(Math.abs(dx) > 36 ? i + Math.sign(dx) * dir : i); };
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => el.addEventListener(t, up)); show(0);
    });
  }

  // ---------- the «musicbox» opening: wind the key, then the lid opens and the couple rise ----------
  const OPEN_CSS = `.op-musicbox{touch-action:none;cursor:grab}.op-musicbox .kgl{position:absolute;inset:0;background-position:center;background-size:cover}
  .op-musicbox .kgl-n{position:absolute;inset:14% 0 auto;text-align:center}.op-musicbox.gl3 .kgl-n{width:1px;height:1px;overflow:hidden;clip-path:inset(50%);inset:0}
  .op-musicbox>.to{top:8%}.op-musicbox>.hint{bottom:9%}
  .op-musicbox>.to,.op-musicbox>.hint{width:max-content;max-width:84%;inset-inline:0;margin-inline:auto;padding:8px 22px;border-radius:99px;background:var(--pc);color:var(--pi)!important;box-shadow:0 10px 16px -10px rgba(50,30,20,.5);opacity:1}
  .op-musicbox .kglow{position:absolute;width:90%;height:14%;left:5%;top:56%;background:radial-gradient(closest-side,rgba(255,214,130,.95),rgba(255,190,90,.35) 55%,transparent);mix-blend-mode:screen;opacity:0;pointer-events:none}
  .op-musicbox.go .kglow{animation:kGlow 2.6s ease .45s both}@keyframes kGlow{25%{opacity:1}100%{opacity:0;transform:scaleY(2.6)}}
  .op-musicbox.go>.to,.op-musicbox.go>.hint{opacity:0}`;
  const WIND = 540;
  const scene = (p, o) => ({
    wait: SC.RM() ? 50 : SC.supported() ? 5900 : 700,
    html: `<div class="kgl"></div><div class="kglow"></div><div class="kgl-n" style="color:${p.ink}">${o.nm}<small>${o.date || ''}</small></div>`,
    after(d) {
      if (!document.getElementById('waad-musicbox-css')) { const s = document.createElement('style'); s.id = 'waad-musicbox-css'; s.textContent = OPEN_CSS; document.head.appendChild(s); }
      d.style.setProperty('--pc', p.card); d.style.setProperty('--pi', p.ink);
      const own = o.tpl && o.tpl.st === 'lahn', tpl = own ? o.tpl : window.WaadTemplates.resolve('lahn', [], null);
      const host = d.querySelector('.kgl'), nm = d.querySelector('.kgl-n .nm'), text = clean(nm ? nm.textContent : ''), font = fontOf(nm || d), rm = SC.RM();
      if (!SC.supported()) { host.style.backgroundImage = `url(${poster(tpl)})`; return; }
      // the hint comes from the opening frame after this runs
      setTimeout(() => { const h = d.querySelector('.hint'); if (h) { h.textContent = 'لفّوا المفتاح'; if (window.WaadI18n && d.parentNode && d.parentNode.querySelector('.wi[dir=ltr]')) h.textContent = 'Wind the key'; } }, 0);
      d.classList.add('gl3'); d.setAttribute('aria-label', 'لفّوا المفتاح لفتح الدعوة');
      // winding: the angle of the finger round the key is added up; a tap or Enter winds it by itself
      let wound = 0, goal = 0, rate = 0, drag = null, fired = false, moved = 0, key = null, ticks = 0, rang = false, cued = false, solo = false;
      TUNE.stop();
      const wiOf = () => d.parentNode && d.parentNode.querySelector && d.parentNode.querySelector('.wi');
      const auto = () => { if (fired) return; TUNE.unlock(); goal = WIND; rate = Math.max(1, WIND - wound) / (rm ? .05 : 1.6); };
      const angle = e => { const r = d.getBoundingClientRect(), k = key || [r.width / 2, r.height / 2]; return Math.atan2(e.clientY - r.top - k[1], e.clientX - r.left - k[0]) * 180 / Math.PI; };
      const fire = () => { if (fired) return; fired = true; d.click(); };
      d.addEventListener('click', e => { if (!fired) e.stopImmediatePropagation(); });
      d.addEventListener('keydown', e => { if (!fired && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopImmediatePropagation(); auto(); } });
      d.addEventListener('pointerdown', e => { if (fired || rate) return; TUNE.unlock(); drag = { a: angle(e), x: e.clientX, y: e.clientY }; moved = 0; try { d.setPointerCapture(e.pointerId); } catch (x) {} });
      d.addEventListener('pointermove', e => { if (!drag) return; const a = angle(e); let da = a - drag.a; if (da > 180) da -= 360; if (da < -180) da += 360; drag.a = a; moved = Math.max(moved, Math.hypot(e.clientX - drag.x, e.clientY - drag.y)); if (moved > 8) wound = Math.min(WIND, wound + Math.abs(da)); });
      const up = e => { if (!drag) return; drag = null; if (e.type === 'pointerup' && moved <= 8) return auto(); if (wound >= 270) return auto(); goal = Math.max(0, wound - 90); rate = 360; };
      d.addEventListener('pointerup', up); d.addEventListener('pointercancel', up);
      let t0 = 0, prev = 0; ready(font, text).then(() => { if (!host.isConnected) return; const wi = wiOf(), dir = wi && wi.dir === 'ltr' ? -1 : 1;
        solo = !!(wi && wi.querySelector('.st-hero[data-pair="0"]'));
        L3.create(host, { theme: L3.theme(tpl), plate: () => L3.plate(text, font), tick(S, now, v) {
          const dt = prev ? Math.min(.25, (now - prev) / 1000) : .016; prev = now;
          if (rate) { const step = rate * dt; wound = wound < goal ? Math.min(goal, wound + step) : Math.max(goal, wound - step); if (wound === goal) { rate = 0; if (goal >= WIND) fire(); } }
          if (!fired && wound >= WIND) fire();
          if (d.classList.contains('go') && !t0) t0 = now;
          if (d.classList.contains('go') && !cued) { cued = true; TUNE.cue(wiOf() || d, rm ? 0 : 1.6); }
          if (!t0 && Math.floor(wound / 45) > ticks) TUNE.click(); ticks = Math.floor(wound / 45);
          const u = t0 ? (rm ? 9 : (now - t0) * (d.pace || 1) / 1000) : 0;
          const front = places(v, dir).front, side = Object.assign({}, front, { yaw: .66 * dir, pitch: .34, y: -.9, dist: front.dist * (v.asp > 1.05 ? .84 : .92), sx: v.asp > 1.05 ? 0 : -.04 * dir, sy: v.asp > 1.05 ? 0 : -.1 });
          const c = mix(side, front, E(u, 2.6, 4.2)); S.cam = { t: [c.x, c.y, c.z], yaw: c.yaw, pitch: c.pitch, dist: c.dist, fov: c.fov, sx: c.sx, sy: c.sy };
          // the lid: up with a small bounce past its stop
          const q = Math.max(0, u - .4) / 1.8; S.lid = q >= 1 ? 1 : q ? 1 - Math.exp(-q * 4.6) * Math.cos(q * 7.5) : 0;
          S.rise = E(u, 1.4, 3); S.key = wound / 360 * (dir > 0 ? 1 : -1) + .006 * Math.sin(Math.floor(wound / 45) * Math.PI); S.cam.pitch += .004 * (Math.floor(wound / 45) % 2) * (t0 ? 0 : 1);
          if (!rang && u > 2.15) { rang = true; TUNE.ring(); }
          S.life = 0; S.hall = 0; S.arches = 0; S.dusk = .2; S.blur = .006; S.solo = solo; turning(S, 0, dt * (u > 1.4 ? 1 : 0), rm); S.beat = cued ? TUNE.beat() : 0;
          // where the key is on the screen, for the finger
          const R = SC.m.mul(SC.m.ry(S.cam.yaw), SC.m.rx(-S.cam.pitch)), off = SC.m.app(R, [0, 0, S.cam.dist]), P = [4.7, -1.3, 0].map((x, i) => x - S.cam.t[i] - off[i]), qx = R[0] * P[0] + R[1] * P[1] + R[2] * P[2], qy = R[3] * P[0] + R[4] * P[1] + R[5] * P[2], w = -(R[6] * P[0] + R[7] * P[1] + R[8] * P[2]), f = 1 / Math.tan(S.cam.fov * Math.PI / 360);
          key = [(qx * f / v.asp / w + S.cam.sx + 1) / 2 * d.clientWidth, (1 - (qy * f / w + S.cam.sy)) / 2 * d.clientHeight];
        } }); });
    }
  });

  window.WaadLahn = { patch, mount, ensureCss, vars, poster, scene };
})();
