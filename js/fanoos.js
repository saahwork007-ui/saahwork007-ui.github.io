/* Waad — «fanoos»: an invitation to a Ramadan evening. The guest punches a flat sheet of brass; it rolls into a lantern
   and its holes throw the story on the walls of one room. Going down the page: the patterns run over the walls, coloured
   glass comes down and each part takes its own light, one patch of light walks along the hours of the evening, and at the
   end the scattered light gathers on the wall into the words of the invitation. A finger turns the lantern, and the guest
   who accepts gets a star on the wall. Drawn live by fanoos3d.js. Straight on the scene or on narrow cards (.boxed).
   Also the «tinpunch» opening. */
(function () {
  'use strict';
  const SC = window.WaadScene, F3 = window.WaadFanoos3D, sm = (a, b, x) => { const t = SC.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const CSS = `
  .wi.wi.st-fanoos{overflow:clip;--gold:#F0B46A;--gold2:#A8642A;--veil:color-mix(in srgb,var(--vl) 74%,transparent)}
  .st-fanoos .fn-stage{position:sticky;top:0;height:100vh;height:100lvh;margin-bottom:-100vh;margin-bottom:-100lvh;z-index:0;overflow:hidden;background:var(--vl) var(--poster) 50% 50%/cover no-repeat;pointer-events:none}
  .st-fanoos .fn-stage canvas{position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity .5s}.st-fanoos .fn-stage canvas[data-ready]{opacity:1}
  .st-fanoos>:not(.fn-stage,.mus,.wlang){position:relative;z-index:1}
  .st-fanoos .fn-veil{position:absolute;inset:0;background:var(--vl);opacity:0;pointer-events:none}
  .wi.wi.st-fanoos section{padding:46px 0 34px;background:none}
  .wi.wi.st-fanoos h2.sc{font-family:var(--fs);font-weight:600;font-size:clamp(28px,8.4cqi,40px);color:var(--gold);line-height:1.45}
  /* no boxes: the words stand on the night itself */
  .wi.wi.st-fanoos:not(.boxed) section>.wrap{width:100%;max-width:none;box-sizing:border-box;margin:0;padding:56px max(24px,50% - 235px) 60px;border:0;border-radius:0;box-shadow:none;background:none}
  .wi.wi.st-fanoos:not(.boxed) section:not(.fn-free)>.wrap{background:linear-gradient(transparent,color-mix(in srgb,var(--vl) 66%,transparent) 62px,color-mix(in srgb,var(--vl) 66%,transparent) calc(100% - 62px),transparent)}
  .st-fanoos .lx-dv,.st-fanoos .lx-fl{display:none}.wi.wi.st-fanoos .lx-pill{position:relative;display:inline-block;margin:0 0 14px;padding:4px 18px 6px;translate:none;transform:none;top:auto;left:auto;background:color-mix(in srgb,var(--vl) 80%,transparent);border:1px solid color-mix(in srgb,var(--gold) 50%,transparent);color:var(--gold)}
  .wi.wi.st-fanoos .lx-tl small,.wi.wi.st-fanoos .muted{color:var(--mu)!important}.wi.wi.st-fanoos section .btn{border-color:color-mix(in srgb,var(--gold) 55%,transparent);color:var(--ink);background:color-mix(in srgb,var(--vl) 70%,transparent);min-height:44px}
  .wi.wi.st-fanoos:not(.boxed) section{text-shadow:0 0 12px var(--vl),0 1px 3px var(--vl)}
  .wi.wi.st-fanoos :is(p,p.lead,p.m,.lx-card p,.lx-cd span,.lx-card label,.when,.hj,.hdate,details p,.muted,.faq p){color:var(--ink)!important}
  /* cards: a narrow sheet of the same brass, its edge pricked with holes */
  .wi.wi.st-fanoos.boxed section:not(.fn-free)>.wrap{position:relative;width:calc(100% - 44px);max-width:384px;box-sizing:border-box;margin:0 auto;padding:44px 26px 40px;background:var(--glass);border:1px solid color-mix(in srgb,var(--gold) 55%,transparent);border-radius:30px;box-shadow:0 24px 40px -22px rgba(0,0,0,.8)}
  .wi.wi.st-fanoos.boxed section:not(.fn-free)>.wrap:before{content:"";position:absolute;inset:9px;border:3px dotted color-mix(in srgb,var(--gold) 55%,transparent);border-radius:22px;pointer-events:none}
  @container (min-width:1000px){ .wi.wi.wi.st-fanoos.boxed section:not(.fn-free)>.wrap{margin-inline:7% auto;max-width:430px} .wi.wi.wi.st-fanoos:not(.boxed) section:not(.fn-free)>.wrap{padding-inline:max(24px,50% - 280px)} }
  .wi.st-fanoos .lx-card{border:0;background:none;box-shadow:none;padding:4px 0 0;margin:0 0 20px}.wi.st-fanoos .lx-card .lx-notch{display:none}
  .wi.wi.st-fanoos .lx-cd{gap:8px;margin:14px auto 4px}.wi.wi.st-fanoos .lx-cd em{display:none}
  .wi.wi.st-fanoos .lx-cd div{display:flex;flex-direction:column;align-items:center;gap:4px;flex:0 1 74px;padding:14px 4px 10px;border:1px solid color-mix(in srgb,var(--gold) 55%,transparent);border-radius:14px;background:color-mix(in srgb,var(--vl) 72%,transparent)}
  .wi.wi.st-fanoos .lx-cd b{color:var(--gold);font-size:clamp(28px,9cqi,40px)}
  .st-fanoos .fn-gap{height:calc(118svh*var(--gp,1));touch-action:pan-y}.wi.in-frame.st-fanoos .fn-gap{height:calc(680px*var(--gp,1))}
  /* the first and the last view: everything stands on the sky and the town; lengths follow the screen */
  .wi.wi.st-fanoos .st-hero,.wi.wi.st-fanoos .fn-end{position:relative;height:100svh;min-height:560px;display:block;padding:0!important;box-sizing:border-box;background:none;text-align:center;touch-action:pan-y;overflow:visible}
  .wi.in-frame.in-frame.st-fanoos .st-hero,.wi.in-frame.in-frame.st-fanoos .fn-end{min-height:588px;height:588px}
  .st-fanoos :is(.fn-top,.fn-bot){position:absolute;left:0;right:0;padding:0 18px;pointer-events:none}
  .wi.wi.st-fanoos .fn-bot:before{inset:-44px 0 -40px;background:linear-gradient(transparent,color-mix(in srgb,var(--vl) 84%,transparent) 40px,color-mix(in srgb,var(--vl) 84%,transparent))}
  .st-fanoos .fn-top{top:max(52px,5%)}.st-fanoos .fn-bot{bottom:max(18px,4%)}
  .st-fanoos :is(.fn-top,.fn-bot)>*{position:relative;pointer-events:auto}
  .st-fanoos :is(.fn-top,.fn-bot):before{content:"";position:absolute;inset:-22px 0;background:radial-gradient(closest-side,color-mix(in srgb,var(--vl) 68%,transparent),transparent);z-index:0}
  .st-fanoos .fn-kicker,.op-tinpunch .fn-kicker{margin:0 0 2px;font:600 clamp(19px,5.6cqi,26px)/1.6 var(--fs);color:var(--gold)!important;text-shadow:0 1px 8px var(--vl)}
  .wi.wi.st-fanoos .names,.op-tinpunch .names{margin:0;font:700 clamp(36px,11.5cqi,62px)/1.45 var(--fs);color:var(--gold)!important;background:linear-gradient(178deg,#FFF0D2 18%,#F0B46A 48%,#A8642A 66%,#FFE0AE 92%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 2px 0 #3A1A08) drop-shadow(0 0 14px rgba(8,12,30,.9));text-wrap:balance}
  .wi.wi.st-fanoos .names.fn-long,.op-tinpunch .names.fn-long{font-size:clamp(30px,8.8cqi,48px)}.wi.wi.st-fanoos .names.fn-xlong,.op-tinpunch .names.fn-xlong{font-size:clamp(25px,7cqi,38px)}
  .wi.wi.st-fanoos .names i,.op-tinpunch .names i{font-style:normal;font-size:.62em;padding:0 .18em}
  .st-fanoos .fn-hl{margin:2px auto 0;max-width:22ch;font:500 clamp(16px,4.6cqi,20px)/1.7 var(--fb);color:var(--ink);text-wrap:balance;text-shadow:0 0 10px var(--vl),0 1px 3px var(--vl)}
  .st-fanoos .fn-dt{margin:0 auto;font:500 clamp(15px,4.3cqi,18px)/1.75 var(--fb);color:var(--ink);text-shadow:0 0 10px var(--vl),0 1px 3px var(--vl);text-wrap:balance}.st-fanoos .fn-dt b{display:block;font-weight:700;color:var(--gold)}
  .wi.wi.st-fanoos .lx-to{margin:0 0 6px;padding:3px 16px 5px;border-color:color-mix(in srgb,var(--gold) 55%,transparent);background:color-mix(in srgb,var(--vl) 74%,transparent);color:var(--ink)!important;text-shadow:none}
  .st-fanoos .fn-tap{display:inline-flex;align-items:center;gap:8px;margin:12px 0 0;padding:6px 18px 8px;border-radius:99px;background:color-mix(in srgb,var(--vl) 80%,transparent);border:1px solid color-mix(in srgb,var(--gold) 40%,transparent);font:500 14.5px/1.6 var(--fb);color:var(--ink)}
  .wi.wi.st-fanoos .st-hero .rv{opacity:1;transform:none;filter:none;transition:none}
  .wi.wi.st-fanoos .names .nw,.op-tinpunch .names .nw{display:inline-block;opacity:1;filter:none;translate:none}
  .st-fanoos .fn-end .sc{margin:0;font:600 clamp(22px,6.4cqi,32px)/1.7 var(--fs);color:var(--gold);text-wrap:balance;text-shadow:0 0 12px var(--vl)}
  .wi.wi.st-fanoos .fn-end .nm{margin:2px 0 8px;font:700 clamp(28px,8.6cqi,42px)/1.5 var(--fs);color:var(--gold);text-shadow:0 2px 0 #3A1A08,0 0 14px var(--vl)}
  .wi.wi.st-fanoos .fn-end .by{position:absolute;inset-inline:0;bottom:4px;width:max-content;margin:0 auto;padding:2px 14px 4px;border-radius:99px;background:color-mix(in srgb,var(--vl) 80%,transparent);color:var(--ink);font-size:13px;text-shadow:none}.st-fanoos .fn-end .by a{color:inherit}
  .st-fanoos .fn-guest{display:flex;align-items:center;justify-content:center;gap:10px;margin:14px 0 0;color:var(--gold);font-size:15.5px}
  .wi.wi.st-fanoos #rsvp form{width:100%;max-width:400px;box-sizing:border-box;margin-inline:auto;display:block!important}
  .wi.wi.st-fanoos #rsvp form :is(input,select,textarea){background:color-mix(in srgb,var(--vl) 82%,transparent);color:var(--ink);border-color:color-mix(in srgb,var(--gold) 45%,transparent)}
  .wi.wi.wi.st-fanoos .lx-form .seg button{min-height:46px;min-width:44px}.wi.wi.wi.st-fanoos #rsvp form :is(select,input:not([type=checkbox],[type=radio])){min-height:46px}.wi.wi.st-fanoos #rsvp form button.pri,.wi.wi.st-fanoos .wf button{min-height:48px;background:var(--gold);color:#1A1405;border-color:var(--gold)}
  .wi.wi.st-fanoos .wlang{min-height:44px;min-width:46px}
  @media(orientation:landscape) and (max-height:520px){.wi.wi.wi.st-fanoos:not(.in-frame) .fn-tap,.wi.wi.wi.st-fanoos:not(.in-frame) .lx-to{display:none}.wi.wi.wi.st-fanoos:not(.in-frame) .fn-top{top:14px;right:44%}.wi.wi.wi.st-fanoos:not(.in-frame) .fn-bot{left:52%}.wi.wi.wi.st-fanoos:not(.in-frame) :is(.st-hero,.fn-end){min-height:100svh}}
    .wi.wi.st-fanoos .fn-say{margin:0}.st-fanoos .fn-top:before{background:radial-gradient(closest-side,color-mix(in srgb,var(--vl) 88%,transparent),color-mix(in srgb,var(--vl) 60%,transparent) 60%,transparent)!important;inset:-34px -10px!important}.st-fanoos.fn-live .fn-end .fn-say{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
  .st-fanoos .fn-gap{cursor:grab}
`;
  let done = false;
  function ensureCss() { if (done) return; done = true; const s = document.createElement('style'); s.id = 'waad-fanoos-css'; s.textContent = CSS; document.head.appendChild(s); }
  const poster = (tpl, small) => `img/art/fanoos${tpl.va ? '-' + tpl.va : ''}${small ? '-t' : ''}.webp`;
  function vars(tpl) {
    const L = tpl.lux || {};
    return { '--poster': `url(${poster(tpl)})`, '--vl': L.vl || tpl.p.bg, '--glass': L.glass || 'rgba(38,18,28,.86)', '--gold': L.gold || '#F0B46A', '--ink': tpl.p.ink, '--mu': tpl.p.muted };
  }
  const HAND = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 11V5.500a1.500 1.500 0 0 1 3 0V11m0-1.500a1.500 1.500 0 0 1 3 0V12m0-1a1.500 1.500 0 0 1 3 0v4a6 6 0 0 1-6 6c-2.500 0-3.800-1-5-3l-2.300-4a1.500 1.500 0 0 1 2.600-1.500L9 14"/></svg>';
  const sizeOf = d => { const n = String(d.bride || '').length + String(d.groom || '').length; return n > 24 ? ' fn-xlong' : n > 14 ? ' fn-long' : ''; };
  const hijriOf = (d, date, en) => { if (!date) return ''; try { const x = new Date(date + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + SC.clamp(+d.hijriShift || 0, -1, 1)); return new Intl.DateTimeFormat(en ? 'en-GB-u-ca-islamic-umalqura' : 'ar-SA-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(x); } catch (e) { return ''; } };

  function patch(S, c) {
    const { tpl, d, g, esc, NM, events, fmt, h } = c;
    if (tpl.st !== 'fanoos') return;
    ensureCss();
    const { nwords, pair, day, where } = h, en = d.months === 'en';
    const first = events[0] || {}, hj = hijriOf(d, first.date, en), ft = first.date ? fmt(first.date, first.time, d.months) : null;
    S.hero = `<header class="lx-hero st-hero"><div class="fn-top">${g ? `<div class="lx-to">إلى ${esc(g.name)}</div>` : ''}<p class="fn-kicker">${esc(d.headline || 'رمضان كريم')}</p><div class="names${sizeOf(d)}" role="heading" aria-level="1">${nwords(d, NM, esc, pair ? (en ? '&amp;' : 'و') : '')}</div></div>
      <div class="fn-bot">${day ? `<p class="fn-dt"><b>${esc(day.day)}، ${esc(day.greg)}</b>${hj ? esc(hj) + ' · ' : ''}${ft && ft.time ? (en ? 'at ' : 'الساعة ') + esc(ft.time) : ''}${where ? `<br>${esc(where)}` : ''}</p>` : ''}<p class="fn-tap">${HAND}<span>${en ? 'Swipe sideways to turn the lantern' : 'اسحبوا بالعرض لتديروا الفانوس'}</span></p></div></header>`;
    const last = events.slice().sort((a, b) => String(a.date || '').localeCompare(String(b.date || ''))).pop() || {}, lt = last.date ? fmt(last.date, last.time, d.months) : null;
    // the words of the end are thrown on the wall by the light; they stay here for those who do not see the scene
    S.closing = `<footer class="lx-close fn-end"><div class="fn-top"><div class="fn-say"><p class="sc">${esc(d.closing || 'أهلاً بكم في سهرتنا')}</p><p class="nm">${NM(d, ' و', esc)}</p></div></div><div class="fn-bot">${lt ? `<p class="fn-dt">${esc(lt.day)}، ${esc(lt.greg)}<br>${en ? 'at ' : 'الساعة '}${esc(lt.time)}</p>` : ''}</div><p class="by">${en ? 'Made with ' : 'صُمّمت بـ '}<a href="#/">${en ? 'Waad' : 'وعد'}</a></p></footer>`;
    const gap = (keys, n) => { const k = keys.find(k => typeof S[k] === 'string' && S[k]); if (k) S[k] = S[k].replace(/^<(section|footer)([^>]*)>/, m => `<div class="fn-gap" data-sea="${n}" aria-hidden="true"></div>${m}`); };
    gap(['rsvp', 'wishes', 'closing'], 4); gap(['band1', 'story', 'gallery', 'dress', 'rsvp'], 3); gap(['events', 'timeline', 'story', 'gallery'], 2); gap(['countdown', 'events', 'letter'], 1);
  }

  // the way of the eye: 0 the whole room, 1 close to the lantern, 2 as the glass comes down, 3 along the wall of the hours,
  // 4 looking down the room, 5 facing the corner where the words gather
  const P = (x, y, z, yaw, pitch) => ({ x, y, z, yaw, pitch });
  const WAY = [[0, P(0, 1.45, 2.75, 0, -.11)], [1, P(.45, 1.7, 1.35, .14, -.06)], [2, P(-.65, 1.5, 1.9, -.24, -.02)], [3, P(-.5, 1.45, 2.1, -.34, .02)], [4, P(0, 2, 2.3, 0, .2)], [4.45, P(-1.55, 1.6, .5, -.75, .03)], [5, P(.55, 1.5, -.95, -Math.PI / 4, .03)]];
  const along = s => { let i = 0; while (i < WAY.length - 2 && s > WAY[i + 1][0]) i++; const [a, A] = WAY[i], [b, B] = WAY[i + 1], u = SC.clamp((s - a) / (b - a), 0, 1), e = u * u * (3 - 2 * u), o = {}; for (const k in A) o[k] = A[k] + (B[k] - A[k]) * e; return o; };
  // a wide screen looks through a longer lens: the sheet and then the lantern are the picture, not the bare walls
  const focal = box => wide(box) ? 1.6 : SC.clamp(1.3 * Math.min(1, box.clientHeight / 2 / Math.max(1, box.clientWidth) * 1.4), .92, 1.3);
  const camOf = (p, box) => ({ x: p.x, y: p.y, z: p.z, yaw: p.yaw, pitch: p.pitch, F: focal(box), sx: 0, sy: 0 });
  const wide = box => box.clientWidth > box.clientHeight * 1.05;
  // the patch of the two walls that the words are thrown on: middle along the walls (0 is the corner) and up, half width, height, in metres
  const boxOf = box => wide(box) ? [0, 1.6, 1.2, .54] : [0, 1.6, .74, .56];
  function setAt(S, s, box) {
    S.cam = camOf(along(s), box); S.box = boxOf(box);
    S.punch = 1; S.roll = 1; S.stand = 1; S.rise = 1; S.tools = 0; S.work = 0; S.on = 1;
    S.glass = sm(1.25, 2.05, s) * (1 - sm(4.2, 4.7, s));
    // the patch of light that walks from hour to hour along the right wall
    S.spot = sm(2.55, 2.85, s) * (1 - sm(3.3, 3.6, s)); const u = SC.clamp((s - 2.6) / .8, 0, 1); S.spotAt = [F3.X, 1.95 - u * 1.1, -1.7 + u * .9];
  }

  const fontOf = wi => (getComputedStyle(wi).getPropertyValue('--fs') || '').split(',')[0].replace(/["']/g, '').trim() || 'Reem Kufi';
  // the words of the end, punched: white dots on black, in the shape of the part of the screen that they will fill
  function wordsCanvas(lines, font, box, rtl) {
    const W = 1024, H = Math.max(128, Math.min(1400, Math.round(W * box.h / box.w))), cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = rtl ? 'rtl' : 'ltr';
    const fit = (t, size) => { g.font = `700 ${size}px "${font}", serif`; const w = g.measureText(t).width; if (w > W * .9) { size = size * W * .9 / w; g.font = `700 ${size}px "${font}", serif`; } return size; };
    const wrap = (t, size) => { g.font = `700 ${size}px "${font}", serif`; const out = ['']; t.split(/\s+/).forEach(w => { const n = (out[out.length - 1] + ' ' + w).trim(); if (g.measureText(n).width > W * .9 && out[out.length - 1]) out.push(w); else out[out.length - 1] = n; }); return out; };
    const rows = []; wrap(lines[0] || '', 92).forEach(t => rows.push([t, 92])); wrap(lines[1] || '', 150).forEach(t => rows.push([t, 150]));
    const total = rows.reduce((a, r) => a + r[1] * 1.35, 0), k = Math.min(1, H * .96 / total); let y = (H - total * k) / 2;
    rows.forEach(([t, size]) => { const px = fit(t, size * k); g.lineWidth = Math.max(2, px * .03); g.strokeStyle = '#fff'; y += size * k * .675; g.fillText(t, W / 2, y); g.strokeText(t, W / 2, y); y += size * k * .675; });
    // the holes: keep the letters only where the nail went
    const d = document.createElement('canvas'); d.width = d.height = 9; const dg = d.getContext('2d'); dg.fillStyle = '#fff'; dg.beginPath(); dg.arc(4.5, 4.5, 4.5, 0, 7); dg.fill();
    g.globalCompositeOperation = 'destination-in'; g.fillStyle = g.createPattern(d, 'repeat'); g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); return cv;
  }

  // the lantern keeps turning after the finger leaves it, then settles
  function turner(els, touch) {
    const st = { a: 0, v: 0, x: null };
    els.forEach(el => { if (!el) return; el.addEventListener('pointerdown', e => { st.x = e.clientX; st.v = 0; }); el.addEventListener('pointermove', e => { if (st.x == null) return; const d = e.clientX - st.x; st.x = e.clientX; st.a += d * .008; st.v = d * .25; touch(); }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => el.addEventListener(t, () => { st.x = null; })); });
    st.step = dt => { if (st.x == null) { st.a += st.v * dt; st.v *= Math.exp(-dt * 1.3); } return st.a; };
    return st;
  }

  function mount(wi, frame, tpl, scroller) {
    if (tpl.st !== 'fanoos') return;
    Object.entries(vars(tpl)).forEach(([k, v]) => wi.style.setProperty(k, v));
    const stage = document.createElement('div'); stage.className = 'fn-stage'; wi.prepend(stage); const veil = document.createElement('div'); veil.className = 'fn-veil';
    if (frame) { const x = scroller.clientHeight || 588; stage.style.height = x + 'px'; stage.style.marginBottom = -x + 'px'; }
    const rm = SC.RM(), gaps = [...wi.querySelectorAll('.fn-gap')], end = wi.querySelector('.fn-end'), hero = wi.querySelector('.st-hero');
    const boxed = () => wi.classList.contains('boxed');
    let last = null, was = 0, vh = 0, s = 0, sc = null, fired = 0, joy = 0, made = '';
    const story = top => { let x = 0; const step = (to, p) => { x += (to - x) * SC.clamp(p, 0, 1); }; gaps.forEach(g => { const r = g.getBoundingClientRect(); step(+g.dataset.sea, (vh * .86 - (r.top - top)) / (r.height * .72)); }); if (end) step(5, (vh - (end.getBoundingClientRect().top - top)) / (vh * .85)); return x; };
    const open = [hero, ...gaps, end].filter(Boolean), words = top => { let c = 0; open.forEach(g => { const r = g.getBoundingClientRect(); c += Math.max(0, Math.min(r.bottom - top, vh) - Math.max(r.top - top, 0)) / vh; }); return 1 - SC.ease(c, .3, .85); };
    const turn = turner([hero, ...gaps, end], () => sc && sc.ok && sc.touch());
    // the words on the wall are drawn again when the shape of the screen or the language changes
    const say = () => {
      if (!sc || !sc.ok || !end) return; const t = [end.querySelector('.sc'), end.querySelector('.nm')].map(e => e ? e.textContent.trim() : ''), b = boxOf(stage), box = { w: b[2], h: b[3] }, key = t.join('|') + Math.round(box.w) + 'x' + Math.round(box.h); if (key === made || !box.w) return; made = key;
      const font = fontOf(wi), draw = () => sc.phrase(wordsCanvas(t, font, box, wi.dir !== 'ltr')); draw(); if (document.fonts) document.fonts.load(`700 64px "${font}"`, t.join(' ')).then(draw, () => {});
    };
    const start = () => {
      if (!stage.isConnected) return; stage.append(veil);
      sc = F3.create(stage, {
        theme: F3.theme(tpl), still: rm,
        ready: () => requestAnimationFrame(() => { wi.classList.add('b3', 'fn-live'); }),
        skip: () => { if (sc && sc.state && sc.state.ready && (frame || document).querySelector('.op:not(.gone)')) return true; const r = stage.getBoundingClientRect(); return r.bottom <= 0 || r.top >= innerHeight; },
        tick(S, now, v) {
          const top = frame ? scroller.getBoundingClientRect().top : 0, t = top - wi.getBoundingClientRect().top; vh = stage.clientHeight;
          const d = last == null ? 0 : t - last, snap = last == null || rm || Math.abs(d) > vh * 1.6, q = story(top), k = 1 - Math.exp(-Math.min(.12, (now - was) / 1000) * 4.6); was = now;
          s = snap ? q : SC.lerp(s, q, k); if (Math.abs(s - q) < .0006) s = q; stage.dataset.s = s.toFixed(2);
          say(); setAt(S, rm ? Math.round(s) : s, stage);
          // the end: the room darkens, the lantern stops turning, and its light gathers into the words
          if (s < 4.3) fired = 0; else if (!fired && s >= 4.75) fired = now;
          if (rm) { S.g = s >= 4.5 ? 1 : 0; S.dim = 0; } else { const since = fired ? (now - fired) / 1000 : -1; S.g = fired ? sm(.9, 3.4, since) : 0; S.dim = fired ? .45 - .3 * sm(1.4, 3.2, since) : .45 * sm(4.35, 4.75, s); }
          const spin = turn.step(v.dt) + s * 1.15 + (rm ? 0 : now / 1000 * .06); S.rot = spin * (1 - S.g); S.swing = rm ? 0 : .02 * Math.sin(now / 1000 * 1.25) * (1 - S.g) + SC.clamp(turn.v * .004, -.05, .05);
          const w = words(top); S.soft = snap ? w : SC.lerp(S.soft || 0, w, Math.min(1, k * 1.3)); veil.style.opacity = (S.soft * (boxed() ? .18 : .66)).toFixed(3);
          if (joy) S.star = Math.min(1, S.star + v.dt * .9);
          last = t;
        }
      });
      if (!sc.ok) stage.append(veil);
    };
    const op = (frame || document).querySelector('.op'), go = () => start();
    if (op && !op.classList.contains('go') && !rm) { let on = false; const g1 = () => { if (on) return; on = true; mo.disconnect(); go(); }, mo = new MutationObserver(() => { if (op.classList.contains('go')) setTimeout(g1, 2800); }); mo.observe(op, { attributes: true, attributeFilter: ['class'] }); } else go();
    // an accepted reply puts a star with the guest's name on the wall
    const form = wi.querySelector('#rsvp form'), ok = form && form.querySelector('.done');
    if (ok) { const show = () => { const box = form.querySelector('.fn-guest'), yes = !ok.hidden && !form.querySelector('[data-att="no"][aria-pressed="true"]'); if (!yes) { if (box) box.remove(); joy = 0; if (sc && sc.state) sc.state.star = 0; return; } joy = 1; if (sc && sc.ok) sc.touch(); if (box) return; const n = document.createElement('p'); n.className = 'fn-guest'; n.setAttribute('role', 'status'); const who = (form.querySelector('input[type=text],input:not([type])') || {}).value || ''; n.textContent = wi.dir === 'ltr' ? `A star is punched for you${who ? ', ' + who : ''}` : `ثُقبت نجمة لكم${who ? ' يا ' + who : ''}، وضوؤها على الجدار`; form.append(n); }; show(); new MutationObserver(show).observe(ok, { childList: true, attributes: true, attributeFilter: ['hidden'] }); }
  }

  // the «tinpunch» opening: a flat sheet of brass on the anvil, light shut under it. Every touch is a blow of the nail and
  // opens more holes; after three the blows go on by themselves, the sheet rolls into a lantern and goes up on its chain
  const OPEN_CSS = `.op-tinpunch{touch-action:manipulation}.op-tinpunch .fgl{position:absolute;inset:0;background:var(--vl)}.op-tinpunch .fgl canvas{position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity .5s}.op-tinpunch .fgl canvas[data-ready]{opacity:1}
  .op-tinpunch .fn-top{position:absolute;left:0;right:0;top:max(52px,5%);padding:0 18px;text-align:center;z-index:2;opacity:0;transition:opacity 1.2s 3.6s}.op-tinpunch.go .fn-top,.op-tinpunch .fn-top.now{opacity:1}
  .op-tinpunch .names :is(span,i){display:inline-block}.op-tinpunch .to~.fn-top{top:calc(max(52px,5%) + 40px)}
  .op-tinpunch>.to,.op-tinpunch>.hint{position:absolute;inset-inline:0;width:max-content;max-width:86%;margin-inline:auto;padding:7px 20px 9px;border-radius:99px;background:rgba(30,12,20,.84);border:1px solid rgba(240,180,106,.5);color:#FFF1E2!important;z-index:5}
  .op.op-tinpunch.tapped .op-skip{opacity:1;visibility:visible;transition:none}
  .op-tinpunch>.to{top:max(16px,4%)!important;bottom:auto!important}.op-tinpunch>.hint{bottom:max(26px,8%)!important;top:auto!important}`;
  const anvilCam = box => ({ x: 0, y: wide(box) ? 1.72 : 2.22, z: wide(box) ? 1.7 : 2.12, yaw: 0, pitch: .86, F: wide(box) ? 1.35 : SC.clamp(focal(box) * .96, .9, 1.25), sx: 0, sy: 0 });
  // taps: blows so far; u: seconds since the last one
  function openAt(S, u, box, taps, hit) {
    setAt(S, 0, box); const a = anvilCam(box), b = S.cam, k = sm(2.3, 4.4, u), m = {}; for (const x in b) m[x] = SC.lerp(a[x], b[x], k); S.cam = m;
    const struck = .1 * taps; S.punch = u > 0 ? SC.lerp(struck, 1, sm(0, 1.5, u)) : struck;
    S.roll = sm(1.6, 2.7, u); S.stand = sm(2.1, 3, u); S.rise = sm(2.8, 4.2, u); S.tools = 1 - sm(1.4, 1.9, u); S.work = 1 - sm(2.6, 3.8, u); S.on = sm(3, 4.3, u);
    S.strike = u > 0 && u < 1.5 ? Math.abs(Math.sin(u * 16)) : Math.max(0, 1 - hit * 6); S.rot = sm(2.8, 5, u) * .8;
  }
  // the blow of the nail on brass, made on the spot
  let ac = null;
  function tink() { try { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = ac || new A(); ac.resume(); const t = ac.currentTime; [2300, 3650, 5100].forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f * (1 + Math.random() * .04); g.gain.setValueAtTime(.09 / (i + 1), t); g.gain.exponentialRampToValueAtTime(.001, t + .16); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + .18); }); } catch (e) {} }
  const can3d = () => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; } };
  const scene = (p, o) => ({
    wait: SC.RM() || !can3d() ? 50 : 5200,
    html: '<div class="fgl"></div><div class="fn-top"><p class="fn-kicker"></p><div class="names" role="heading" aria-level="1"></div></div>',
    after(d) {
      ensureCss(); if (!document.getElementById('waad-tinpunch-css')) { const s = document.createElement('style'); s.id = 'waad-tinpunch-css'; s.textContent = OPEN_CSS; document.head.appendChild(s); }
      const own = o.tpl && o.tpl.st === 'fanoos', tpl = own ? o.tpl : window.WaadTemplates.resolve('fanoos', [], null), V = vars(tpl);
      ['--vl', '--gold', '--ink'].forEach(k => d.style.setProperty(k, V[k])); d.style.setProperty('--fs', `'${tpl.f.s}', serif`);
      const host = d.querySelector('.fgl'), top = d.querySelector('.fn-top'), kick = top.firstChild, nm = top.querySelector('.names');
      const same = () => {
        const wi = d.parentNode && d.parentNode.querySelector('.wi'), page = own && wi && wi.querySelector('.st-hero');
        if (page) { const a = page.querySelector('.names'); nm.innerHTML = a.innerHTML; nm.className = a.className; kick.textContent = page.querySelector('.fn-kicker').textContent; top.dir = wi.dir || 'rtl'; }
        else { nm.innerHTML = o.nm; kick.textContent = 'رمضان كريم'; const n = nm.textContent.trim().length; nm.classList.toggle('fn-long', n > 16 && n <= 27); nm.classList.toggle('fn-xlong', n > 27); }
      };
      same(); if (SC.RM() || !can3d()) { top.classList.add('now'); host.style.background = `url(${poster(tpl)}) 50% 50%/cover`; }
      let t0 = 0, sc = null, taps = 0, hitAt = -1e9;
      let idle = 0;
      const blow = () => { taps++; hitAt = performance.now(); tink(); if (sc && sc.ok) sc.touch(); d.classList.add('tapped'); const h = d.querySelector('.hint'), en = top.dir === 'ltr', left = 3 - taps; if (h && left > 0) h.textContent = left === 2 ? (en ? 'Two more taps' : 'طرقتان بعد') : (en ? 'One more tap' : 'طرقة بعد'); };
      // about three seconds of stillness after a blow and the rest come by themselves
      const help = ms => { clearTimeout(idle); idle = setTimeout(() => { if (d.isConnected && !d.classList.contains('go') && !d.classList.contains('gone')) d.click(); }, ms); };
      // this is put on the overlay before its own opener: the first two blows stay here, the third opens
      const onTap = e => { if (SC.RM() || d.classList.contains('go')) return; blow(); if (taps < 3 && sc && sc.ok) { e.stopImmediatePropagation(); help(e.isTrusted ? 3000 : 700); } else clearTimeout(idle); };
      d.addEventListener('click', onTap);
      requestAnimationFrame(() => {
        if (!host.isConnected) return; same();
        sc = F3.create(host, {
          theme: F3.theme(tpl), warm: 24,
          tick(S, now) {
            if (d.classList.contains('go') && !t0) t0 = now; const u = SC.RM() ? (t0 ? 99 : 0) : t0 ? (now - t0) * (d.pace || 1) / 1000 : 0;
            openAt(S, u, host, taps, (now - hitAt) / 1000);
          }
        });
      });
      const gone = new MutationObserver(() => { if (d.classList.contains('gone')) { gone.disconnect(); setTimeout(() => sc && sc.ok && sc.destroy(), 900); } }); gone.observe(d, { attributes: true, attributeFilter: ['class'] });
    }
  });

  window.WaadFanoos = { patch, mount, setAt, openAt, ensureCss, vars, poster, scene, wordsCanvas };
})();
