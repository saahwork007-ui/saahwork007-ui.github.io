/* Waad — «hilal»: an invitation to an iftar or a suhoor in Ramadan. On the roofs of an old town people look for the
   crescent; the guest draws the evening light down and it shows. Going down the page: the night of the suhoor, when the
   kitchens light behind the man with the drum; a whole day in one look, with its shadows; the lane that fills before the
   sunset, everyone waits for the cannon — and when it flashes a long table is laid down the
   whole lane towards the crescent. A finger on a dark window lights it, and the guest who accepts gets a window of their
   own. Drawn live by hilal3d.js. Straight on the scene or on narrow arched cards (.boxed). Also the «crescentsight» opening. */
(function () {
  'use strict';
  const SC = window.WaadScene, H3 = window.WaadHilal3D, sm = (a, b, x) => { const t = SC.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const CSS = `
  .wi.wi.st-hilal .hl-end .by a{display:inline-block;min-width:44px;padding:15px 8px;margin:-15px -8px;text-align:center}
  .wi.wi.st-hilal{overflow:clip;--gold:#F2C879;--gold2:#B9863C;--veil:color-mix(in srgb,var(--vl) 74%,transparent)}
  .st-hilal .hl-stage{position:sticky;top:0;height:100vh;height:100lvh;margin-bottom:-100vh;margin-bottom:-100lvh;z-index:0;overflow:hidden;background:var(--vl) var(--poster) 50% 50%/cover no-repeat;pointer-events:none}
  .st-hilal .hl-stage canvas{position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity .5s}.st-hilal .hl-stage canvas[data-ready]{opacity:1}
  .st-hilal>:not(.hl-stage,.mus,.wlang){position:relative;z-index:1}
  .st-hilal .hl-veil{position:absolute;inset:0;background:var(--vl);opacity:0;pointer-events:none}
  .wi.wi.st-hilal section{padding:46px 0 34px;background:none}
  .wi.wi.st-hilal h2.sc{font-family:var(--fs);font-weight:600;font-size:clamp(28px,8.4cqi,40px);color:var(--gold);line-height:1.45}
  /* no boxes: the words stand on the night itself */
  .wi.wi.st-hilal:not(.boxed) section>.wrap{width:100%;max-width:none;box-sizing:border-box;margin:0;padding:56px max(24px,50% - 235px) 60px;border:0;border-radius:0;box-shadow:none;background:none}
  .wi.wi.st-hilal:not(.boxed) section:not(.hl-free)>.wrap{background:linear-gradient(transparent,color-mix(in srgb,var(--vl) 66%,transparent) 62px,color-mix(in srgb,var(--vl) 66%,transparent) calc(100% - 62px),transparent)}
  .st-hilal .lx-dv,.st-hilal .lx-fl{display:none}.wi.wi.st-hilal .lx-pill{position:relative;display:inline-block;margin:0 0 14px;padding:4px 18px 6px;translate:none;transform:none;top:auto;left:auto;background:color-mix(in srgb,var(--vl) 80%,transparent);border:1px solid color-mix(in srgb,var(--gold) 50%,transparent);color:var(--gold)}
  .wi.wi.st-hilal .lx-tl small,.wi.wi.st-hilal .muted{color:var(--mu)!important}.wi.wi.st-hilal section .btn{border-color:color-mix(in srgb,var(--gold) 55%,transparent);color:var(--ink);background:color-mix(in srgb,var(--vl) 70%,transparent);min-height:44px}
  .wi.wi.st-hilal:not(.boxed) section{text-shadow:0 0 12px var(--vl),0 1px 3px var(--vl)}
  .wi.wi.st-hilal :is(p,p.lead,p.m,.lx-card p,.lx-cd span,.lx-card label,.when,.hj,.hdate,details p,.muted,.faq p){color:var(--ink)!important}
  /* cards: a narrow pointed arch, like the windows of the town, clear of the sides so that the town stays in view */
  .wi.wi.st-hilal.boxed section:not(.hl-free)>.wrap{position:relative;width:calc(100% - 44px);max-width:384px;box-sizing:border-box;margin:0 auto;padding:78px 24px 36px;background:var(--glass);border:1px solid color-mix(in srgb,var(--gold) 60%,transparent);border-radius:190px 190px 16px 16px;box-shadow:0 24px 40px -22px rgba(0,0,0,.8),inset 0 0 0 5px color-mix(in srgb,var(--vl) 60%,transparent),inset 0 0 0 6px color-mix(in srgb,var(--gold) 26%,transparent)}
  .wi.wi.st-hilal.boxed section:not(.hl-free)>.wrap:before{content:"";position:absolute;left:50%;top:24px;width:26px;height:38px;translate:-50% 0;background:var(--lamp) 50%/contain no-repeat}
  @container (min-width:1000px){ .wi.wi.wi.st-hilal.boxed section:not(.hl-free)>.wrap{margin-inline:7% auto;max-width:430px} .wi.wi.wi.st-hilal:not(.boxed) section:not(.hl-free)>.wrap{padding-inline:max(24px,50% - 280px)} }
  .wi.st-hilal .lx-card{border:0;background:none;box-shadow:none;padding:4px 0 0;margin:0 0 20px}.wi.st-hilal .lx-card .lx-notch{display:none}
  .wi.wi.st-hilal .lx-cd{gap:8px;margin:14px auto 4px}.wi.wi.st-hilal .lx-cd em{display:none}
  .wi.wi.st-hilal .lx-cd div{display:flex;flex-direction:column;align-items:center;gap:4px;flex:0 1 74px;padding:14px 4px 10px;border:1px solid color-mix(in srgb,var(--gold) 55%,transparent);border-radius:40px 40px 10px 10px;background:color-mix(in srgb,var(--vl) 72%,transparent)}
  .wi.wi.st-hilal .lx-cd b{color:var(--gold);font-size:clamp(28px,9cqi,40px)}
  .st-hilal .hl-gap{height:calc(118svh*var(--gp,1));touch-action:pan-y}.wi.in-frame.st-hilal .hl-gap{height:calc(680px*var(--gp,1))}
  /* the day going by and the cannon have the screen to themselves for longer */
  .st-hilal .hl-gap[data-sea="3"]{height:calc(230svh*var(--gp,1))}.st-hilal .hl-gap[data-sea="4"]{height:calc(240svh*var(--gp,1))}.wi.in-frame.st-hilal .hl-gap:is([data-sea="3"],[data-sea="4"]){height:1400px}
  /* the first and the last view: everything stands on the sky and the town; lengths follow the screen */
  .wi.wi.st-hilal .st-hero,.wi.wi.st-hilal .hl-end{position:relative;height:100svh;min-height:560px;display:block;padding:0!important;box-sizing:border-box;background:none;text-align:center;touch-action:pan-y;overflow:visible}
  .wi.in-frame.in-frame.st-hilal .st-hero,.wi.in-frame.in-frame.st-hilal .hl-end{min-height:588px;height:588px}
  .st-hilal :is(.hl-top,.hl-bot){position:absolute;left:0;right:0;padding:0 18px;pointer-events:none}
  .wi.wi.st-hilal .hl-bot:before{inset:-44px 0 -40px;background:linear-gradient(transparent,color-mix(in srgb,var(--vl) 84%,transparent) 40px,color-mix(in srgb,var(--vl) 84%,transparent))}
  .st-hilal .hl-top{top:max(52px,5%)}.st-hilal .hl-bot{bottom:max(18px,4%)}
  .st-hilal :is(.hl-top,.hl-bot)>*{position:relative;pointer-events:auto}
  .st-hilal :is(.hl-top,.hl-bot):before{content:"";position:absolute;inset:-22px 0;background:radial-gradient(closest-side,color-mix(in srgb,var(--vl) 68%,transparent),transparent);z-index:0}
  .st-hilal .hl-kicker,.op-crescentsight .hl-kicker{margin:0 0 2px;font:600 clamp(19px,5.6cqi,26px)/1.6 var(--fs);color:var(--gold)!important;text-shadow:0 1px 8px var(--vl)}
  .wi.wi.st-hilal .names,.op-crescentsight .names{margin:0;font:700 clamp(36px,11.5cqi,62px)/1.45 var(--fs);color:var(--gold)!important;background:linear-gradient(178deg,#FFF1CC 18%,#F2C879 48%,#B9863C 66%,#FFE7B0 92%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 2px 0 #3A2408) drop-shadow(0 0 14px rgba(8,12,30,.9));text-wrap:balance}
  .wi.wi.st-hilal .names.hl-long,.op-crescentsight .names.hl-long{font-size:clamp(30px,8.8cqi,48px)}.wi.wi.st-hilal .names.hl-xlong,.op-crescentsight .names.hl-xlong{font-size:clamp(25px,7cqi,38px)}
  .wi.wi.st-hilal .names i,.op-crescentsight .names i{font-style:normal;font-size:.62em;padding:0 .18em}
  .st-hilal .hl-hl{margin:2px auto 0;max-width:22ch;font:500 clamp(16px,4.6cqi,20px)/1.7 var(--fb);color:var(--ink);text-wrap:balance;text-shadow:0 0 10px var(--vl),0 1px 3px var(--vl)}
  .st-hilal .hl-dt{margin:0 auto;font:500 clamp(15px,4.3cqi,18px)/1.75 var(--fb);color:var(--ink);text-shadow:0 0 10px var(--vl),0 1px 3px var(--vl);text-wrap:balance}.st-hilal .hl-dt b{display:block;font-weight:700;color:var(--gold)}
  .wi.wi.st-hilal .lx-to{margin:0 0 6px;padding:3px 16px 5px;border-color:color-mix(in srgb,var(--gold) 55%,transparent);background:color-mix(in srgb,var(--vl) 74%,transparent);color:var(--ink)!important;text-shadow:none}
  .st-hilal .hl-tap{display:inline-flex;align-items:center;gap:8px;margin:12px 0 0;padding:6px 18px 8px;border-radius:99px;background:color-mix(in srgb,var(--vl) 80%,transparent);border:1px solid color-mix(in srgb,var(--gold) 40%,transparent);font:500 14.5px/1.6 var(--fb);color:var(--ink)}
  .wi.wi.st-hilal .st-hero .rv{opacity:1;transform:none;filter:none;transition:none}
  .wi.wi.st-hilal .names .nw,.op-crescentsight .names .nw{display:inline-block;opacity:1;filter:none;translate:none}
  .st-hilal .hl-end .sc{margin:0;font:600 clamp(22px,6.4cqi,32px)/1.7 var(--fs);color:var(--gold);text-wrap:balance;text-shadow:0 0 12px var(--vl)}
  .wi.wi.st-hilal .hl-end .nm{margin:2px 0 8px;font:700 clamp(28px,8.6cqi,42px)/1.5 var(--fs);color:var(--gold);text-shadow:0 2px 0 #3A2408,0 0 14px var(--vl)}
  .wi.wi.st-hilal .hl-end .by{position:absolute;inset-inline:0;bottom:4px;width:max-content;margin:0 auto;padding:2px 14px 4px;border-radius:99px;background:color-mix(in srgb,var(--vl) 80%,transparent);color:var(--ink);font-size:13px;text-shadow:none}.st-hilal .hl-end .by a{color:inherit}
  .st-hilal .hl-guest{display:flex;align-items:center;justify-content:center;gap:10px;margin:14px 0 0;color:var(--gold);font-size:15.5px}
  .wi.wi.st-hilal #rsvp form{width:100%;max-width:400px;box-sizing:border-box;margin-inline:auto;display:block!important}
  .wi.wi.st-hilal #rsvp form :is(input,select,textarea){background:color-mix(in srgb,var(--vl) 82%,transparent);color:var(--ink);border-color:color-mix(in srgb,var(--gold) 45%,transparent)}
  .wi.wi.wi.st-hilal .lx-form .seg button{min-height:46px;min-width:44px}.wi.wi.wi.st-hilal #rsvp form :is(select,input:not([type=checkbox],[type=radio])){min-height:46px}.wi.wi.st-hilal #rsvp form button.pri,.wi.wi.st-hilal .wf button{min-height:48px;background:var(--gold);color:#1A1405;border-color:var(--gold)}
  .wi.wi.st-hilal .wlang{min-height:44px;min-width:46px}
  @media(orientation:landscape) and (max-height:520px){.wi.wi.wi.st-hilal:not(.in-frame) .hl-tap,.wi.wi.wi.st-hilal:not(.in-frame) .lx-to{display:none}.wi.wi.wi.st-hilal:not(.in-frame) .hl-top{top:14px;right:44%}.wi.wi.wi.st-hilal:not(.in-frame) .hl-bot{left:52%}.wi.wi.wi.st-hilal:not(.in-frame) :is(.st-hero,.hl-end){min-height:100svh}}
  `;
  let done = false;
  function ensureCss() { if (done) return; done = true; const s = document.createElement('style'); s.id = 'waad-hilal-css'; s.textContent = CSS; document.head.appendChild(s); }
  const poster = (tpl, small) => `img/art/hilal${tpl.va ? '-' + tpl.va : ''}${small ? '-t' : ''}.webp`;
  const LAMP = `url("data:image/svg+xml,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 26 38' fill='none' stroke='#E3B565' stroke-width='1.6'><path d='M13 0v6M8 11q5-8 10 0M7 11h12M7 11q-4 8 1 17h10q5-9 1-17M10 28l3 7 3-7M13 11v17M10 12q-3 8 1 15M16 12q3 8-1 15'/></svg>")}")`;
  function vars(tpl) {
    const L = tpl.lux || {};
    return { '--poster': `url(${poster(tpl)})`, '--vl': L.vl || tpl.p.bg, '--glass': L.glass || 'rgba(14,24,52,.84)', '--gold': L.gold || '#F2C879', '--lamp': LAMP, '--ink': tpl.p.ink, '--mu': tpl.p.muted };
  }
  const HAND = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 11V5.500a1.500 1.500 0 0 1 3 0V11m0-1.500a1.500 1.500 0 0 1 3 0V12m0-1a1.500 1.500 0 0 1 3 0v4a6 6 0 0 1-6 6c-2.500 0-3.800-1-5-3l-2.300-4a1.500 1.500 0 0 1 2.600-1.500L9 14"/></svg>';
  const sizeOf = d => { const n = String(d.bride || '').length + String(d.groom || '').length; return n > 24 ? ' hl-xlong' : n > 14 ? ' hl-long' : ''; };
  // the hijri date, moved by the day the host chose (moon sighting)
  const hijriOf = (d, date, en) => { if (!date) return ''; try { const x = new Date(date + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + SC.clamp(+d.hijriShift || 0, -1, 1)); return new Intl.DateTimeFormat(en ? 'en-GB-u-ca-islamic-umalqura' : 'ar-SA-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(x); } catch (e) { return ''; } };

  function patch(S, c) {
    const { tpl, d, g, esc, NM, events, fmt, h } = c;
    if (tpl.st !== 'hilal') return;
    ensureCss();
    const { nwords, pair, day, where } = h, en = d.months === 'en';
    const first = events[0] || {}, hj = hijriOf(d, first.date, en), ft = first.date ? fmt(first.date, first.time, d.months) : null;
    // which meal of Ramadan this is, from the name of the occasion or its hour
    const named = String(first.name || '') + ' ' + String(d.headline || ''), hr = first.time ? +first.time.slice(0, 2) : 18;
    const meal = /سحور|suhoor/i.test(named) ? 'suhoor' : /غبقة|ghabga/i.test(named) ? 'ghabga' : hr < 6 || hr >= 23 ? 'suhoor' : 'iftar';
    const at = { iftar: ['الإفطار ', 'Iftar at ', 'ما بقي على أذان المغرب'], suhoor: ['السحور ', 'Suhoor at ', 'ما بقي على السحور'], ghabga: ['الغبقة ', 'Ghabga at ', 'ما بقي على الغبقة'] }[meal];
    if (S.countdown) S.countdown = S.countdown.replace('العدّ التنازلي<', at[2] + '<');
    S.hero = `<header class="lx-hero st-hero" data-age="${ageOf(d.hijriShift, first.date).toFixed(3)}"><div class="hl-top">${g ? `<div class="lx-to">إلى ${esc(g.name)}</div>` : ''}<p class="hl-kicker">${esc(d.headline || 'رمضان كريم')}</p><div class="names${sizeOf(d)}" role="heading" aria-level="1">${nwords(d, NM, esc, pair ? (en ? '&amp;' : 'و') : '')}</div></div>
      <div class="hl-bot">${day ? `<p class="hl-dt"><b>${esc(day.day)}، ${esc(day.greg)}</b>${hj ? esc(hj) + ' · ' : ''}${ft && ft.time ? (en ? at[1] : at[0]) + esc(ft.time) : ''}${where ? `<br>${esc(where)}` : ''}</p>` : ''}<p class="hl-tap">${HAND}<span>${en ? 'Touch a dark window to light it' : 'المسوا نافذة معتمة لتضيئوها'}</span></p></div></header>`;
    const last = events.slice().sort((a, b) => String(a.date || '').localeCompare(String(b.date || ''))).pop() || {}, lt = last.date ? fmt(last.date, last.time, d.months) : null;
    S.closing = `<footer class="lx-close hl-end"><div class="hl-top"><p class="sc">${esc(d.closing || 'بحضوركم تعمر مائدتنا')}</p><p class="nm">${NM(d, ' و', esc)}</p></div><div class="hl-bot">${lt ? `<p class="hl-dt">${esc(lt.day)}، ${esc(lt.greg)}<br>${en ? 'at ' : 'الساعة '}${esc(lt.time)}</p>` : ''}</div><p class="by">${en ? 'Made with ' : 'صُمّمت بـ '}<a href="#/">${en ? 'Waad' : 'وعد'}</a></p></footer>`;
    // the open stretches of the story, the last first: the cannon, the stalls, the lanterns, the roofs. A missing section hands its place on
    const gap = (keys, n) => { const k = keys.find(k => typeof S[k] === 'string' && S[k]); if (k) S[k] = S[k].replace(/^<(section|footer)([^>]*)>/, m => `<div class="hl-gap" data-sea="${n}" aria-hidden="true"></div>${m}`); };
    gap(['rsvp', 'wishes', 'closing'], 4); gap(['band1', 'story', 'gallery', 'dress', 'rsvp'], 3); gap(['events', 'timeline', 'story', 'gallery'], 2); gap(['countdown', 'events', 'letter'], 1);

  }

  // the way of the eye: 0 the roofs where all look west, 1 high over the suhoor night, 2 high while the day goes by,
  // 3 down among the stalls, 4 the cannon, 5 high over the table
  const P = (x, y, z, yaw, pitch) => ({ x, y, z, yaw, pitch });
  const WAY = [[0, P(0, 8.6, 15, 0, -.005)], [1, P(2.4, 10.4, 10, .16, .2)], [2, P(1.4, 9.6, 3, .08, .27)], [3, P(.7, 2.2, -6.4, .1, .09)], [3.5, P(-4, 15, -30, .5, .08)], [4, null], [4.4, null], [5, P(0, 6.6, 3.5, 0, .09)]];
  // the lens: narrower screens see less to the sides; wide ones are kept from stretching what stands at their edges
  const focal = box => { const a = box.clientWidth / Math.max(1, box.clientHeight); return a > 1.15 ? 1.4 : SC.clamp(1.5 * Math.min(1, .5 / a * 1.45), .95, 1.5); };
  // before the cannon: beside it on the hill, a little below, with a longer lens so that it fills the view
  const gun = box => box.clientWidth > box.clientHeight ? P(-19.45, 13.2, -54, 0, -.035) : P(-19.25, 13.2, -52, 0, -.035);
  const LONG = box => box.clientWidth > box.clientHeight ? .9 : .55;
  const along = (s, box) => { let i = 0; while (i < WAY.length - 2 && s > WAY[i + 1][0]) i++; const [a, A0] = WAY[i], [b, B0] = WAY[i + 1], A = A0 || gun(box), B = B0 || gun(box), u = SC.clamp((s - a) / (b - a), 0, 1), e = u * u * (3 - 2 * u), o = {}; for (const k in A) o[k] = A[k] + (B[k] - A[k]) * e; return o; };
  // the hour of the story: night, dawn, noon, sunset, and the violet after the meal
  const hour = s => s < 1.95 ? 2 : s < 3.05 ? 2 + 3 * sm(1.95, 3.05, s) : s < 4.4 ? 5 : SC.lerp(5, 1.15, sm(4.4, 4.95, s));
  // age: how old the moon is on the day of the invitation
  function setAt(S, s, box, age) {
    const p = along(s, box); S.cam = { x: p.x, y: p.y, z: p.z, yaw: p.yaw, pitch: p.pitch, F: focal(box) * (1 + LONG(box) * sm(3.5, 4, s) * (1 - sm(4.6, 5, s))), sx: 0, sy: 0 };
    // a phone held sideways looks a little higher, so the crescent clears the words
    if (box.clientWidth > box.clientHeight * 1.4) S.cam.sy = -.06 * (1 - SC.clamp(s, 0, 1));
    S.tod = hour(s);
    // the thin crescent sets soon after it is seen; on the evening of the meal the moon of that date is up
    // from the seventh night on, the moon of that evening is high behind the eye: only its light is left
    S.rise = s < 2 ? 1 - sm(.35, .9, s) : (age || .55) < 1.38 ? sm(4.4, 4.95, s) : 0; S.ph = s < 2 ? .55 : age || .55; S.watch = 1 - sm(.45, .9, s); S.hand = 1;
    // the town sleeps, then the kitchens light one after another behind the man with the drum; by day all are dark
    S.wave = s < .7 ? SC.lerp(1.02, .05, sm(.25, .65, s)) : s < 1.95 ? .05 + .97 * sm(.8, 1.75, s) : s < 4 ? (1 - sm(1.95, 2.3, s)) + .5 * sm(2.8, 3.2, s) : SC.lerp(.5, 1.02, sm(4, 4.8, s));
    S.drum = s > .6 && s < 1.9 ? sm(.7, 1.85, s) : -1; S.folk = sm(2.65, 3.05, s); S.cat = sm(.55, 1.7, s); S.lit = s < 1.95 ? S.wave : sm(2.75, 3.3, s);
  }
  // a boom that comes a moment after the flash: low noise that dies away
  let ac = null;
  function boom() { try { const A = window.AudioContext || window.webkitAudioContext; if (!A || !navigator.userActivation || !navigator.userActivation.hasBeenActive) return; ac = ac || new A(); ac.resume(); const n = Math.floor(ac.sampleRate * 1.4), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); let v = 0; for (let i = 0; i < n; i++) { v = v * .985 + (Math.random() * 2 - 1) * .12; d[i] = v * Math.exp(-i / ac.sampleRate * 3.2); } const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); src.buffer = b; f.type = 'lowpass'; f.frequency.value = 220; g.gain.value = .5; src.connect(f); f.connect(g); g.connect(ac.destination); src.start(ac.currentTime + .35); } catch (e) {} }
  // the age of the moon on a date, as an angle: 0 at new, pi at full
  const ageOf = (d, date) => { try { const x = new Date(date + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + SC.clamp(+d || 0, -1, 1)); const day = +new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', timeZone: 'UTC' }).format(x); return SC.clamp((day - .5) / 29.5 * Math.PI * 2, .55, Math.PI * 2 - .55); } catch (e) { return .55; } };

  const fontOf = wi => (getComputedStyle(wi).getPropertyValue('--fs') || '').split(',')[0].replace(/["']/g, '').trim() || 'Reem Kufi';

  function mount(wi, frame, tpl, scroller) {
    if (tpl.st !== 'hilal') return;
    Object.entries(vars(tpl)).forEach(([k, v]) => wi.style.setProperty(k, v));
    const stage = document.createElement('div'); stage.className = 'hl-stage'; wi.prepend(stage); const veil = document.createElement('div'); veil.className = 'hl-veil';
    if (frame) { const x = scroller.clientHeight || 588; stage.style.height = x + 'px'; stage.style.marginBottom = -x + 'px'; }
    const rm = SC.RM(), age = +(wi.querySelector('.st-hero') || { dataset: {} }).dataset.age || .55, gaps = [...wi.querySelectorAll('.hl-gap')], end = wi.querySelector('.hl-end'), hero = wi.querySelector('.st-hero');
    const boxed = () => wi.classList.contains('boxed');
    let last = null, was = 0, vh = 0, s = 0, sc = null, fired = 0, joy = 0;
    const story = top => { let x = 0; const step = (to, p) => { x += (to - x) * SC.clamp(p, 0, 1); }; gaps.forEach(g => { const r = g.getBoundingClientRect(), y = r.top - top; if (g.dataset.sea !== '4') return step(+g.dataset.sea, (vh * .86 - y) / (r.height * .72)); step(3.75, (vh - y) / vh); if (y < 0) step(4.4, -y / Math.max(1, r.height - vh)); }); if (end) step(5, (vh - (end.getBoundingClientRect().top - top)) / (vh * .85)); return x; };
    const open = [hero, ...gaps, end].filter(Boolean), words = top => { let c = 0; open.forEach(g => { const r = g.getBoundingClientRect(); c += Math.max(0, Math.min(r.bottom - top, vh) - Math.max(r.top - top, 0)) / vh; }); return 1 - SC.ease(c, .3, .85); };
    const start = () => {
      if (!stage.isConnected) return; stage.append(veil);
      sc = H3.create(stage, {
        theme: H3.theme(tpl), still: rm,
        ready: () => requestAnimationFrame(() => wi.classList.add('b3')),
        skip: () => { if (sc && sc.state && sc.state.ready && (frame || document).querySelector('.op:not(.gone)')) return true; const r = stage.getBoundingClientRect(); return r.bottom <= 0 || r.top >= innerHeight; },
        tick(S, now, v) {
          const top = frame ? scroller.getBoundingClientRect().top : 0, t = top - wi.getBoundingClientRect().top; vh = stage.clientHeight;
          const d = last == null ? 0 : t - last, snap = last == null || rm || Math.abs(d) > vh * 1.6, q = story(top), k = 1 - Math.exp(-Math.min(.12, (now - was) / 1000) * 4.6); was = now;
          s = snap ? q : SC.lerp(s, q, k); if (Math.abs(s - q) < .0006) s = q; stage.dataset.s = s.toFixed(2);
          setAt(S, rm ? Math.round(s) : s, stage, age);
          // the cannon: with nothing written over it the quarter falls silent and dim, one flash, its light runs down
          // the lane, the table is there, and the eye rises to see it whole
          if (s < 3.6) fired = 0; else if (!fired && s >= 3.97) { fired = now; if (!rm && s < 4.6) boom(); }
          const since = fired ? (now - fired) / 1000 : -1;
          if (rm) { S.lay = s >= 3.6 ? 1 : 0; S.dim = 0; S.flash = 0; S.wipe = 0; }
          else {
            S.lay = fired ? SC.clamp((since - .5) / .8, 0, 1) : 0; S.flash = fired && since < 1.8 ? Math.pow(1 - since / 1.8, 1.7) : 0; S.wipe = fired ? SC.clamp((since - .15) / 1.3, 0, 1) : 0;
            S.dim = fired ? Math.max(0, .66 * (1 - since * 5)) : .66 * sm(3.6, 3.95, s);
            const b = fired && s < 5 ? sm(1.9, 3.8, since) : 0; if (b > 0) { const e = WAY[WAY.length - 1][1]; for (const k of ['x', 'y', 'z', 'yaw', 'pitch']) S.cam[k] = SC.lerp(S.cam[k], e[k], b); S.cam.F = SC.lerp(S.cam.F, focal(stage), b); }
          }
          const w = words(top); S.soft = snap ? w : SC.lerp(S.soft, w, Math.min(1, k * 1.3)); veil.style.opacity = (S.soft * (boxed() ? .2 : .8)).toFixed(3);
          if (joy) S.guest = Math.min(1, S.guest + v.dt * 1.4);
          last = t;
        }
      });
      if (!sc.ok) stage.append(veil);
    };
    // the scene starts with the page; the opening draws its own until the guest has touched it
    const op = (frame || document).querySelector('.op'), go = () => start();
    if (op && !op.classList.contains('go') && !rm) { let on = false; const g1 = () => { if (on) return; on = true; mo.disconnect(); go(); }, mo = new MutationObserver(() => { if (op.classList.contains('go')) setTimeout(g1, 2600); }); mo.observe(op, { attributes: true, attributeFilter: ['class'] }); } else go();
    // a touch on the town lights the window under the finger
    [hero, ...gaps, end].forEach(el => { if (!el) return; el.addEventListener('click', e => { if (!sc || !sc.light || e.target.closest('a,button,input')) return; const r = stage.getBoundingClientRect(); sc.light(e.clientX - r.left, e.clientY - r.top, r.width, r.height); sc.touch(); }); });
    // an accepted reply lights the guest's own window. The state is read from the form that the invitation itself fills
    const form = wi.querySelector('#rsvp form'), ok = form && form.querySelector('.done');
    if (ok) { const show = () => { const box = form.querySelector('.hl-guest'), yes = !ok.hidden && !form.querySelector('[data-att="no"][aria-pressed="true"]'); if (!yes) { if (box) box.remove(); joy = 0; if (sc && sc.state) sc.state.guest = 0; return; } joy = 1; if (sc && sc.ok) sc.touch(); if (box) return; const n = document.createElement('p'); n.className = 'hl-guest'; n.setAttribute('role', 'status'); n.textContent = wi.dir === 'ltr' ? 'A window in the town is now lit for you' : 'أُضيئت لكم نافذة في المدينة'; form.append(n); }; show(); new MutationObserver(show).observe(ok, { childList: true, attributes: true, attributeFilter: ['hidden'] }); }
  }

  // the «crescentsight» opening: roofs after sunset, shadows of people looking one way. The guest draws the evening light
  // down (or touches): orange, violet, night; the thread of the crescent shows low in the west, a hand points to it, the
  // good news is called from roof to roof and the windows light behind it
  const OPEN_CSS = `.op-crescentsight{touch-action:none}.op-crescentsight .hgl{position:absolute;inset:0;background-position:50% 50%;background-size:cover}.op-crescentsight .hgl canvas{position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity .5s}.op-crescentsight .hgl canvas[data-ready]{opacity:1}
  .op-crescentsight .hl-top{position:absolute;left:0;right:0;top:max(52px,5%);padding:0 18px;text-align:center;z-index:2;opacity:0;transition:opacity 1.2s 3.3s}.op-crescentsight.go .hl-top,.op-crescentsight .hl-top.now{opacity:1}
  .op-crescentsight .names :is(span,i){display:inline-block}.op-crescentsight .to~.hl-top{top:calc(max(52px,5%) + 40px)}
  .op-crescentsight>.to,.op-crescentsight>.hint{position:absolute;inset-inline:0;width:max-content;max-width:86%;margin-inline:auto;padding:7px 20px 9px;border-radius:99px;background:rgba(10,18,42,.82);border:1px solid rgba(242,200,121,.5);color:#F6EEDD!important;z-index:5}
  .op-crescentsight>.to{top:max(16px,4%)!important;bottom:auto!important}.op-crescentsight>.hint{bottom:max(26px,8%)!important;top:auto!important}`;
  function openAt(S, u, box) {
    setAt(S, 0, box); const k = 1 - sm(.2, 4.8, u); S.cam.z += 3.4 * k; S.cam.y += .7 * k; S.cam.pitch -= .01 * k;
    S.tod = 2 * sm(0, 3, u); S.rise = sm(1.1, 2.9, u); S.hand = sm(2.5, 3.3, u); S.wave = u > 0 ? sm(3, 5, u) * 1.02 : 0; S.lit = sm(3, 5, u);
  }
  // before the touch: the sun has just set; pulled: how far the finger has drawn the light down
  const pre = (S, pull) => { S.tod = .9 * pull; S.rise = .5 * sm(.4, 1, pull); };
  const can3d = () => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; } };
  const scene = (p, o) => ({
    wait: SC.RM() || !can3d() ? 50 : 5600,
    html: '<div class="hgl"></div><div class="hl-top"><p class="hl-kicker"></p><div class="names" role="heading" aria-level="1"></div></div>',
    after(d) {
      ensureCss(); if (!document.getElementById('waad-crescent-css')) { const s = document.createElement('style'); s.id = 'waad-crescent-css'; s.textContent = OPEN_CSS; document.head.appendChild(s); }
      const own = o.tpl && o.tpl.st === 'hilal', tpl = own ? o.tpl : window.WaadTemplates.resolve('hilal', [], null), V = vars(tpl);
      ['--vl', '--gold', '--ink'].forEach(k => d.style.setProperty(k, V[k])); d.style.setProperty('--fs', `'${tpl.f.s}', serif`);
      const host = d.querySelector('.hgl'), top = d.querySelector('.hl-top'), kick = top.firstChild, nm = top.querySelector('.names');
      // the same words as on the page underneath, in the same place, so nothing jumps when the opening goes
      const same = () => {
        const wi = d.parentNode && d.parentNode.querySelector('.wi'), page = own && wi && wi.querySelector('.st-hero');
        if (page) { const a = page.querySelector('.names'); nm.innerHTML = a.innerHTML; nm.className = a.className; kick.textContent = page.querySelector('.hl-kicker').textContent; top.dir = wi.dir || 'rtl'; }
        else { nm.innerHTML = o.nm; kick.textContent = 'رمضان كريم'; const n = nm.textContent.trim().length; nm.classList.toggle('hl-long', n > 16 && n <= 27); nm.classList.toggle('hl-xlong', n > 27); }
      };
      same(); if (SC.RM() || !can3d()) { top.classList.add('now'); host.style.backgroundImage = `url(${poster(tpl)})`; }
      let t0 = 0, sc = null, pull = 0, y0 = null;
      // the finger draws the light of the evening down; far enough, and night comes by itself
      d.addEventListener('pointerdown', e => { y0 = e.clientY; });
      d.addEventListener('pointermove', e => { if (y0 == null || d.classList.contains('go')) return; pull = SC.clamp((e.clientY - y0) / (d.clientHeight * .28), 0, 1); if (sc && sc.ok) sc.touch(); if (pull >= 1) { y0 = null; d.click(); } });
      ['pointerup', 'pointercancel'].forEach(t => d.addEventListener(t, () => { y0 = null; }));
      requestAnimationFrame(() => {
        if (!host.isConnected) return; same();
        sc = H3.create(host, {
          theme: H3.theme(tpl), warm: 24,
          tick(S, now, v) {
            if (d.classList.contains('go') && !t0) t0 = now; const u = SC.RM() ? (t0 ? 99 : 0) : t0 ? (now - t0) * (d.pace || 1) / 1000 : 0;
            openAt(S, u, host); if (!t0) { if (y0 == null) pull *= Math.exp(-v.dt * 3); pre(S, pull); } else if (u < 3 * pull) S.tod = Math.max(S.tod, .9 * pull);
          }
        });
      });
      const gone = new MutationObserver(() => { if (d.classList.contains('gone')) { gone.disconnect(); setTimeout(() => sc && sc.ok && sc.destroy(), 900); } }); gone.observe(d, { attributes: true, attributeFilter: ['class'] });
    }
  });

  window.WaadHilal = { patch, mount, setAt, openAt, ensureCss, vars, poster, scene };
})();
