/* Waad — «bahw»: the invitation in a palace (bahw3d.js). The carved door opens, the camera walks in and roses gather into a light
   wreath round the two names in gold. Scrolling only walks forward, at one height, between the banks of roses to the golden
   end of the hall, where the wreath gathers again. The words stand on the scene itself, with no cards or frames: the hall goes
   soft and calm behind them while they are read. Also the «palace» opening. */
(function () {
  'use strict';
  const SC = window.WaadScene, B3 = window.WaadBahw3D, E = SC.ease, PI = Math.PI, mixp = (a, b, t) => { const o = {}; for (const k in a) o[k] = SC.lerp(a[k], b[k] == null ? a[k] : b[k], t); return o; };
  const CSS = `
  .wi.wi.st-bahw{overflow:clip;--rim:var(--ln3,#D9A184);--hl:color-mix(in srgb,var(--rim) 55%,transparent);--glass:color-mix(in srgb,var(--card) 94%,transparent)}
  .st-bahw .bh-stage{position:sticky;top:0;height:100vh;height:100lvh;margin-bottom:-100vh;margin-bottom:-100lvh;z-index:0;overflow:hidden;background:var(--bg) var(--poster) 50% 50%/cover no-repeat;pointer-events:none}
  /* the still picture behind the live one, for the moment before it is ready and for devices without WebGL */
  @media(min-aspect-ratio:11/20){.st-bahw .bh-stage{background:var(--bg)}.st-bahw .bh-stage:before{content:"";position:absolute;inset:0;margin:auto;aspect-ratio:1/2;background:var(--poster) 50% 50%/100% 100% no-repeat;-webkit-mask:linear-gradient(90deg,transparent,#000 14% 86%,transparent);mask:linear-gradient(90deg,transparent,#000 14% 86%,transparent)}}
  @media(orientation:landscape){.st-bahw .bh-stage:before{margin:0;inset-inline-end:8%;inset-inline-start:auto}}
  .st-bahw .bh-stage canvas{opacity:0;transition:opacity .5s}.st-bahw .bh-stage canvas[data-ready]{opacity:1}
  .st-bahw>:not(.bh-stage,.mus,.wlang){position:relative;z-index:1}
  .wi.wi.st-bahw section{padding:44px 0 30px;background:none}
  .wi.wi.st-bahw h2.sc{font-family:var(--fs);font-weight:400;font-size:clamp(30px,9cqi,42px)}
  /* the whole hall goes calm while there is something to read */
  .st-bahw .bh-veil{position:absolute;inset:0;background:var(--bg);opacity:0;z-index:2;pointer-events:none}
  /* a section: only its words */
  .wi.wi.st-bahw section:not(.bh-free)>.wrap,.wi.wi.st-bahw .bh-ev{position:relative;width:calc(100% - 36px);box-sizing:border-box;max-width:490px;margin-inline:auto;padding:26px 14px 34px;border:0;background:none;box-shadow:none}
  .wi.wi.st-bahw :is(section,.bh-end){text-shadow:0 0 12px var(--bg)}.wi.wi.st-bahw :is(p.m,.lead,.lx-card p){color:var(--ink)}
  .wi.wi.st-bahw .lx-pill{border:0;background:none;box-shadow:none;color:var(--ac)}
  .st-bahw .bh-ic{display:none}
  .wi.wi.st-bahw .lx-card:before,.wi.wi.st-bahw .lx-card:after{display:none}
  .wi.st-bahw .lx-card{border:0;background:none;box-shadow:none;padding:6px 0 0;margin:0}.wi.st-bahw .lx-card .lx-notch{display:none}
  .wi.wi.st-bahw .lx-card:has(>.lx-pill){margin-top:30px;padding-top:38px}
  .wi.wi.st-bahw .b{border-radius:99px}
  /* hero: the line above the wreath, the names in it, the day below */
  .wi.wi.st-bahw .st-hero,.wi.wi.st-bahw .bh-end{position:relative;min-height:100svh;display:flex;flex-direction:column;justify-content:flex-start;align-items:center;padding:8.500svh 20px 0!important;box-sizing:border-box;background:none;text-align:center;touch-action:manipulation}
  .wi.in-frame.in-frame.st-bahw .st-hero{min-height:590px;padding-top:44px!important}
  .st-bahw .st-hero .lx-to{margin:0 0 8px;padding:0;background:none;border:0;box-shadow:none;color:#FFF8EA;font-weight:500;text-shadow:0 1px 2px rgba(38,20,8,.95),0 0 3px rgba(38,20,8,.9),0 0 7px rgba(38,20,8,.9),0 0 12px rgba(38,20,8,.85),0 0 24px rgba(38,20,8,.75),0 0 44px rgba(38,20,8,.5);font-size:16px}
  .st-bahw .bh-hl,.wi.st-bahw .bh-end .sc{margin:0;font-family:var(--fb);font-size:18px;line-height:1.6;max-width:21em;color:#FFF8EA;font-weight:500;text-shadow:0 1px 2px rgba(38,20,8,.95),0 0 3px rgba(38,20,8,.9),0 0 7px rgba(38,20,8,.9),0 0 12px rgba(38,20,8,.85),0 0 24px rgba(38,20,8,.75),0 0 44px rgba(38,20,8,.5)}
  .st-bahw .names,.wi.st-bahw .bh-end .nm{position:absolute;top:50svh;left:50%;translate:-50% -52%;width:54cqi;max-width:420px;font-family:var(--fs);font-size:clamp(34px,11cqi,66px);line-height:1.25;margin:0;color:var(--ac);transition:opacity .4s}
  .wi.in-frame.st-bahw :is(.names,.bh-end .nm){top:294px}
  .st-bahw .names i{font-style:normal;font-size:.5em;padding:0 .18em;vertical-align:.16em}
  .st-bahw .bh-dt,.wi.st-bahw .bh-end .bh-at{position:absolute;top:76svh;inset-inline:0;margin:0 auto;max-width:13.5em;text-wrap:balance;font-size:18px;line-height:1.6;color:#FFF8EA;font-weight:500;text-shadow:0 1px 2px rgba(38,20,8,.95),0 0 3px rgba(38,20,8,.9),0 0 7px rgba(38,20,8,.9),0 0 12px rgba(38,20,8,.85),0 0 24px rgba(38,20,8,.75),0 0 44px rgba(38,20,8,.5)}.st-bahw .bh-dt b{font-weight:500}
  .wi.in-frame.st-bahw :is(.bh-dt,.bh-end .bh-at){top:448px}
  .st-bahw .bh-tap{position:absolute;bottom:max(2.6svh,20px);left:50%;translate:-50% 0;display:flex;align-items:center;gap:8px;width:max-content;color:#FFF8EA;font-weight:500;text-shadow:0 1px 2px rgba(38,20,8,.95),0 0 3px rgba(38,20,8,.9),0 0 7px rgba(38,20,8,.9),0 0 12px rgba(38,20,8,.85),0 0 24px rgba(38,20,8,.75),0 0 44px rgba(38,20,8,.5);font-size:14px}
  .wi.in-frame.st-bahw .bh-tap{bottom:14px}.st-bahw .bh-tap svg{width:15px;height:15px;color:#FFF8EA}
  .st-bahw .bh-gap{height:calc(180svh*var(--gp,1));touch-action:manipulation}.wi.in-frame.st-bahw .bh-gap{height:calc(960px*var(--gp,1))}
  .st-bahw .bh-ph{position:relative;margin:0 auto 26px;padding:7px;max-width:320px;border-radius:999px 999px 20px 20px;background:linear-gradient(150deg,color-mix(in srgb,var(--rim) 45%,#fff),var(--rim) 45%,color-mix(in srgb,var(--rim) 72%,#402010));box-shadow:0 18px 26px -18px var(--shade)}
  .st-bahw .bh-ph img{display:block;width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:999px 999px 14px 14px;border:3px solid var(--card);box-sizing:border-box}
  .st-bahw .bh-band{width:calc(100% - 44px);max-width:470px;margin:0 auto}.st-bahw .bh-band .bh-ph{margin:0}
  /* countdown: four numbers */
  .wi.wi.st-bahw .lx-cd{gap:8px;margin:14px 0 12px;background:none;border:0;box-shadow:none}.wi.wi.st-bahw .lx-cd em{display:none}
  .wi.wi.st-bahw .lx-cd div{flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 0;border:0;border-radius:0;background:none;box-shadow:none;-webkit-mask:none}.wi.wi.st-bahw .lx-cd div:is(:before,:after){display:none}
  .wi.wi.st-bahw .lx-cd div b{font-size:clamp(32px,10.5cqi,46px);line-height:1.1;font-weight:500;color:var(--ac)}.wi.wi.st-bahw .lx-cd div span{font-size:14px;color:var(--ink)}
  .wi.wi.st-bahw h2.bh-h{margin:0 auto 6px;padding:0;border:0;background:none;box-shadow:none}
  .wi.wi.st-bahw section.bh-free>.wrap{padding:0}
  .wi.wi.st-bahw .bh-ev{margin-top:6px;padding:18px 10px 26px}
  .st-bahw .bh-ev h3{font-family:var(--fs);font-weight:400;font-size:clamp(28px,8.4cqi,36px);margin:4px 0 6px}
  .st-bahw .bh-ev .sti{display:block;width:44px;height:44px;margin:0 auto 8px;color:var(--ac)}
  .st-bahw .bh-ev p{margin:4px 0}.st-bahw .bh-ev p.m{color:var(--mu);font-size:14.5px}
  /* photos: arched windows in a row, the middle one in front */
  .st-bahw .bh-gal{position:relative;width:min(62cqi,300px);aspect-ratio:3/4;margin:22px auto 26px;touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none}
  .st-bahw .bh-gal figure{position:absolute;inset:0;margin:0;padding:7px;border-radius:999px 999px 18px 18px;background:linear-gradient(150deg,color-mix(in srgb,var(--rim) 45%,#fff),var(--rim) 45%,color-mix(in srgb,var(--rim) 72%,#402010));box-shadow:0 16px 24px -16px var(--shade);transform:translateX(calc(var(--o)*74%)) scale(calc(1 - var(--a)*.34)) rotate(calc(var(--o)*9deg));opacity:calc(1.9 - var(--a));transition:transform .7s cubic-bezier(.3,.9,.35,1),opacity .5s;pointer-events:none}
  .st-bahw .bh-gal.drag figure{transition:none}
  .st-bahw .bh-gal img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 30%;border-radius:999px 999px 12px 12px;border:3px solid var(--card);box-sizing:border-box;pointer-events:none}
  .wi.wi.st-bahw section>.wrap.bh-pan{overflow-x:clip;overflow-y:visible}
  .st-bahw .bh-nav{position:relative;display:flex;justify-content:center;align-items:center;gap:14px;direction:ltr;z-index:30}
  .st-bahw .bh-nav button{width:48px;height:48px;border:1px solid var(--hl);border-radius:50%;background:var(--card);color:var(--ink);cursor:pointer;display:grid;place-items:center}
  .st-bahw .bh-nav button[disabled]{opacity:.4;cursor:default}
  .st-bahw .bh-nav svg{width:20px;height:20px}.st-bahw .bh-nav span{min-width:64px;text-align:center;color:var(--ink);font-size:15px}
  /* closing */
  .wi.wi.st-bahw .bh-end{margin-top:calc(112svh*var(--gp,1))}
  .wi.in-frame.in-frame.st-bahw .bh-end{min-height:588px;margin-top:calc(640px*var(--gp,1));padding-top:46px!important}
  .wi.st-bahw .bh-end .wrap{padding:0;position:static}
  /* once the live picture is up, the names shine in gold inside the wreath; the written ones stay for readers */
  .wi.wi.st-bahw.b3 :is(.names,.bh-end .nm){opacity:0!important}
  .wi.st-bahw .bh-end .by{position:absolute;bottom:max(2.6svh,20px);left:50%;translate:-50% 0;width:max-content;margin:0;color:#FFF8EA;font-weight:500;text-shadow:0 1px 2px rgba(38,20,8,.95),0 0 3px rgba(38,20,8,.9),0 0 7px rgba(38,20,8,.9),0 0 12px rgba(38,20,8,.85),0 0 24px rgba(38,20,8,.75),0 0 44px rgba(38,20,8,.5);font-size:13px}.wi.st-bahw .bh-end .by a{color:inherit}
  .wi.in-frame.st-bahw .bh-end .by{bottom:14px}
  @media(prefers-reduced-motion:no-preference){.st-bahw .bh-tap svg{animation:bhTap 1.9s ease-in-out infinite}.wi.wi.st-bahw .bh-ic.rv{opacity:1;transform:none}}
  @media(prefers-reduced-motion:reduce){.st-bahw .bh-gal figure{transition:none}}
  @keyframes bhTap{50%{transform:translateY(3px)}}
  @media(orientation:landscape){@container (min-width:560px){
    W.st-bahw .st-hero,W.st-bahw .bh-end{width:48%;margin-inline-end:auto;justify-content:center;padding:0 3cqi 4svh!important}
    W.st-bahw :is(.names,.bh-dt,.bh-end .nm,.bh-end .bh-at){position:static;translate:none;width:auto;max-width:none}W.st-bahw.b3 :is(.names,.bh-end .nm){display:none}W.st-bahw:not(.b3) :is(.lx-to,.bh-hl,.bh-dt,.bh-tap,.bh-end .sc,.bh-end .bh-at,.bh-end .by){color:var(--ink);text-shadow:none}W.st-bahw .names{font-size:clamp(38px,8.6cqi,150px)}W.st-bahw .bh-tap{position:static;translate:none;margin-top:20px}W.st-bahw .bh-end .nm{font-size:clamp(34px,7.4cqi,120px)}W.st-bahw .bh-end .by{position:static;translate:none;margin-top:22px}}}
  @container (min-width:1000px){
    W.st-bahw .lx-to{font-size:22px}W.st-bahw :is(.bh-hl,.bh-dt,.bh-end .bh-at,.bh-end .sc){font-size:clamp(26px,2.3cqi,38px)}W.st-bahw .bh-tap{font-size:17px}W.st-bahw.b3 :is(.lx-to,.bh-hl,.bh-dt,.bh-tap,.bh-end .sc,.bh-end .bh-at,.bh-end .by){font-weight:700;text-shadow:0 1px 3px rgba(46,26,12,.95),0 0 8px rgba(46,26,12,.9),0 0 18px rgba(46,26,12,.8),0 0 40px rgba(46,26,12,.6)}
    W.st-bahw section:not(.bh-free)>.wrap{max-width:860px;padding:30px 60px 50px}
    W.st-bahw [data-s=rsvp] .lx-card{padding:0}
    W.st-bahw [data-s=letter]>.wrap:has(.bh-ph){max-width:980px;display:grid;grid-template-columns:350px 1fr;gap:0 58px;align-items:center;padding:40px 58px 54px}W.st-bahw [data-s=letter]>.wrap:has(.bh-ph)>.bh-ic{grid-column:1/-1}
    W.st-bahw [data-s=faq]>.wrap>.bh-ic{grid-column:1/-1}W.st-bahw .bh-ph{margin:0}W.st-bahw .bh-band{max-width:470px}
    W.st-bahw [data-s=events]>.wrap{max-width:1000px;align-items:stretch}W.st-bahw [data-s=events]>.wrap>.bh-h{flex:0 0 auto;margin-inline:30%}
    W.st-bahw [data-s=events]>.wrap>.bh-ev{flex:0 1 calc(50% - 26px);max-width:450px;min-width:0;margin-inline:0;padding:34px 40px 46px}
    W.st-bahw .lx-cd{justify-content:center;gap:22px}W.st-bahw .lx-cd div{flex:0 1 126px}W.st-bahw .lx-cd div b{font-size:42px}W.st-bahw .lx-cd div span{font-size:16px}
    W.st-bahw .bh-gal{width:320px}
  }`.replace(/\bW(?=\.)/g, '.wi.wi.wi');
  let done = false;
  function ensureCss() { if (done) return; done = true; const s = document.createElement('style'); s.id = 'waad-bahw-css'; s.textContent = CSS; document.head.appendChild(s); }
  const poster = (tpl, small) => `img/art/bahw${tpl.va ? '-' + tpl.va : ''}${small ? '-t' : ''}.webp`;
  function vars(tpl) { const L = tpl.lux; return { '--poster': `url(${poster(tpl)})`, '--ln3': L.line || '#D2A35C', '--shade': tpl.dark ? 'rgba(4,8,28,.8)' : 'rgba(90,55,30,.42)' }; }

  // the star at the head of a card: two squares, a ring and a small rose
  const emblem = `<i class="bh-ic" data-rv aria-hidden="true"><svg viewBox="0 0 50 50" fill="none" stroke="var(--rim)" stroke-width="1.400"><path d="M10 10h30v30H10z"/><path d="M10 10h30v30H10z" transform="rotate(45 25 25)"/><circle cx="25" cy="25" r="11.500" stroke-dasharray="1 3" stroke-linecap="round"/><g stroke="currentColor" stroke-width="1.500" stroke-linecap="round"><path d="M25 25.500c-1.800-.6-1.600-3.200.4-3.200 2.700 0 3.500 3.800.6 5.200-3.600 1.700-7.200-1.700-5.900-5.200 1.500-4 7.900-4.600 10.200-.8 2.600 4.400-1 9.900-6.300 9.400"/></g></svg></i>`;

  function patch(S, c) {
    const { tpl, d, g, esc, nl, fmt, NM, events, photos, cover, T, h } = c;
    if (tpl.st !== 'bahw') return;
    ensureCss();
    const { icon, iconFor, nwords, evBtns, pair, day, where } = h;
    const gap = n => `<div class="bh-gap" data-sea="${n}" aria-hidden="true"></div>`;
    const print = (src, alt) => `<div class="bh-ph" data-rv><img src="${esc(src)}" alt="${alt}" loading="lazy"></div>`;
    const ar = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;
    Object.keys(S).forEach(n => { if (typeof S[n] === 'string' && !/hero|letter|events|band|story|gallery|closing/.test(n)) S[n] = S[n].replace('<div class="wrap">', `<div class="wrap">${emblem}`); });
    const last = events.slice().sort((a, b) => String(a.date || '').localeCompare(String(b.date || ''))).pop() || {}, dt = /^\d{4}-\d\d-\d\d/.test(last.date || '') ? last.date.slice(0, 10).split('-').reverse().join(' . ') : '', lt = last.date ? fmt(last.date, last.time, d.months) : null;
    S.hero = `<header class="lx-hero st-hero" data-d="${esc(dt)}">${g ? `<div class="lx-to" data-rv>إلى ${esc(g.name)}</div>` : ''}<p class="bh-hl" data-rv>${esc(d.headline || 'ندعوكم لحضور حفل زفافنا')}</p>
      <div class="names" data-rv role="heading" aria-level="1">${nwords(d, NM, esc, pair ? '&amp;' : '')}</div>${day ? `<p class="bh-dt" data-rv="2"><b>${esc(day.day)}، ${esc(day.greg)}</b>${where ? `<br>${esc(where)}` : ''}</p>` : ''}<div class="bh-tap" aria-hidden="true"><span>المسوا الورد</span>${ar('M6 9l6 6 6-6')}</div></header>`;
    S.letter = `<section><div class="wrap">${emblem}${cover ? print(cover, pair ? 'صورة العروسين' : 'صورة') : ''}<div><h2 class="sc" data-rv>${T('letter', esc(d.greeting || 'أحبّاءنا الأعزاء'))}</h2>${d.hosts || d.intro ? `<p class="lead" data-rv="1">${esc(d.hosts || '')} ${esc(d.intro || '')}</p>` : ''}${d.welcome ? `<p class="lead" data-rv="2" data-read>${nl(d.welcome)}</p>` : ''}</div></div></section>`;
    if (S.countdown) S.countdown = S.countdown.replace('<section>', `<section>${gap(1)}`);
    if (events.length) S.events = `<section class="bh-free"><div class="wrap"><h2 class="sc bh-h" data-rv>${T('events', 'المناسبات')}</h2>${events.map((e, i) => { const x = fmt(e.date, e.time, d.months); return `<article class="bh-ev" data-rv="${i % 2}">${icon(iconFor(e.name))}<h3>${esc(e.name)}</h3><p>${esc(x.day)}، ${esc(x.greg)}</p><p class="m">${esc(x.hijri)}</p><p>الساعة ${esc(x.time)}</p><p><b>${esc(e.venue)}</b></p>${e.address ? `<p class="m">${esc(e.address)}</p>` : ''}${evBtns(e)}</article>`; }).join('')}</div></section>`;
    const verse = d.showVerse && d.verse;
    S.band1 = verse ? `<section>${gap(2)}<div class="wrap">${emblem}<p class="lead" data-rv style="font-family:'Amiri',serif;margin:0 auto">﴿ ${esc(d.verse)} ﴾</p></div></section>` : photos[1] ? `<section class="bh-free">${gap(2)}<div class="bh-band">${print(photos[1], 'صورة')}</div></section>` : '';
    S.band2 = '';
    if (d.story) S.story = `<section>${S.band1 ? '' : gap(2)}<div class="wrap">${emblem}<h2 class="sc" data-rv>${T('story', 'ومن هنا تبدأ حكايتنا')}</h2><p class="lead" data-read>${esc(d.story).replace(/\n/g, '<br>')}</p></div></section>`;
    const gp = photos.slice(verse ? 1 : 2), N = gp.length;
    S.gallery = N ? `<section>${gap(3)}<div class="wrap bh-pan">${emblem}<h2 class="sc" data-rv>${T('gallery', 'من قصتنا')}</h2><div class="bh-gal" role="group" aria-label="صور">${gp.map((u, i) => `<figure style="--o:${i};--a:${i}"${i ? ' aria-hidden="true"' : ''}><img src="${esc(u)}" alt="صورة ${i + 1}" loading="lazy" draggable="false"></figure>`).join('')}</div>${N > 1 ? `<div class="bh-nav"><button type="button" data-go="-1" aria-label="السابق">${ar('M15 5l-7 7 7 7')}</button><span aria-live="polite" dir="ltr">1 / ${N}</span><button type="button" data-go="1" aria-label="التالي">${ar('M9 5l7 7-7 7')}</button></div>` : ''}</div></section>` : '';
    S.closing = `<footer class="lx-close bh-end"><div class="wrap"><p class="sc" data-rv>${esc(d.closing || 'نتمنى أن نراكم')}</p><p class="nm" data-rv="1">${NM(d, ' و', esc)}</p>${lt ? `<p class="bh-at" data-rv="2">${esc(lt.day)}، ${esc(lt.greg)}<br>الساعة ${esc(lt.time)}</p>` : ''}</div><p class="by">صُنعت بحب مع <b>وعد</b></p></footer>`;
  }

  // the camera walks straight on at the height of the eyes; what is high or low in the picture is set by the lens, not by tilting
  const hvOf = a => a > 1.05 ? .29 : Math.max(1.28 / (a * 6), 1.28 / 3);
  const view = (z, a, dir, side) => { const hv = hvOf(a), wide = a > 1.05; return { x: 0, y: B3.EY, z: z - 6, yaw: 0, pitch: 0, dist: 6, hv, sx: wide ? -.46 * dir * side : 0, sy: -(B3.WY - B3.EY) / (6 * hv) }; };
  // how far the walk has come: s = 0 at the first wreath, 3 near the end of the hall, 4 at the last wreath
  function setAt(S, s, v, dir) {
    const from = B3.W1 + 6, to = B3.W2 + 6, z = s < 3 ? SC.lerp(from, to + 5, s / 3) : SC.lerp(to + 5, to, 1 - (4 - s) * (4 - s)), late = s > 1.5;
    S.door = 1; S.fan = S.fly = S.day = 0; S.wz = late ? B3.W2 : B3.W1; S.nm = late ? E(s, 3.72, 3.97) : 1 - E(s, .03, .3); S.wr = late ? SC.clamp((s - 3.08) / .72, 0, 1) : 1; return view(z, v.asp, dir, late ? E(s, 3.2, 4) : 1 - E(s, .05, .5));
  }
  const fontOf = wi => (getComputedStyle(wi).getPropertyValue('--fs') || '').split(',')[0].replace(/["']/g, '').trim() || 'Aref Ruqaa';
  const ready = (font, text) => Promise.race([Promise.all([document.fonts.load(`40px "${font}"`, text || 'وعد'), document.fonts.load('600 40px "Cormorant Garamond"', '&')]), new Promise(r => setTimeout(r, 1800))]).catch(() => {});

  function mount(wi, frame, tpl, scroller) {
    if (tpl.st !== 'bahw') return;
    Object.entries(vars(tpl)).forEach(([k, v]) => wi.style.setProperty(k, v));
    const stage = document.createElement('div'); stage.className = 'bh-stage'; wi.prepend(stage); const veil = document.createElement('div'); veil.className = 'bh-veil';
    if (frame) { const x = scroller.clientHeight || 588; stage.style.height = x + 'px'; stage.style.marginBottom = -x + 'px'; }
    const latin = wi.dir === 'ltr', dir = latin ? -1 : 1, rm = SC.RM(), gaps = [...wi.querySelectorAll('.bh-gap')], end = wi.querySelector('.bh-end'), hero = wi.querySelector('.st-hero');
    let first = true, last = null, vh = 0, s = 0, sc = null, met = 0, up = false;
    // the walk follows the page from its first line to its last; the last stretch, before the closing words, gathers the wreath
    const story = ft => { const top = wi.getBoundingClientRect().top, t = ft - top; if (!end) return SC.clamp(t / Math.max(1, wi.offsetHeight - vh), 0, 1) * 4; const e = end.getBoundingClientRect().top - top, a = e - vh * 1.35; return t < a ? 3 * SC.clamp(t / Math.max(1, a), 0, 1) : 3 + SC.clamp((t - a) / (vh * 1.3), 0, 1); };
    // how much of the view is words: 0 at the open stretches, 1 in a section
    const open = [hero, ...gaps, end].filter(Boolean), words = ft => { let c = 0; open.forEach(g => { const r = g.getBoundingClientRect(); c += Math.max(0, Math.min(r.bottom - ft, vh) - Math.max(r.top - ft, 0)) / vh; }); return 1 - E(c, .3, .8); };
    gallery(wi, dir);
    const text = (wi.querySelector('.names') || wi).textContent.replace(/\s+/g, ' ').replace(/ ?& ?/, ' & ').trim(), font = fontOf(wi), th = B3.theme(tpl);
    ready(font, text).then(() => { if (!stage.isConnected) return; stage.append(veil); sc = B3.create(stage, {
      theme: th, names: () => B3.names(text, font, latin),
      skip: () => !!(frame || document).querySelector('.op:not(.gone)'),
      tick(S, now, v) {
        const ft = frame ? scroller.getBoundingClientRect().top : 0, t = ft - wi.getBoundingClientRect().top; vh = stage.clientHeight;
        const d = last == null ? 0 : t - last, snap = first || rm || Math.abs(d) > vh * 1.6, q = story(ft); first = false;
        s = snap ? q : SC.lerp(s, q, .09); if (Math.abs(s - q) < .0006) s = q; if (rm) s = Math.round(s);
        S.cam = setAt(S, s, v, dir); const w = words(ft); S.calm = snap ? w : SC.lerp(S.calm, w, .12); S.nm *= 1 - S.calm; veil.style.opacity = (S.calm * .7).toFixed(3); const k = s > 3.97 ? 2 : 0; if (k && k !== met && !rm && !snap) S.joy(1); met = k;
        if (d && sc && sc.touch) sc.touch(); last = t; if (!up) { up = true; requestAnimationFrame(() => wi.classList.add('b3')); }
      }
    }); });
    // a tap on the open stretches: petals fly from the wreath
    [hero, end, ...gaps].forEach(e => e && e.addEventListener('click', ev => { if (!ev.target.closest('a,button') && sc && sc.state && !rm) sc.state.joy(1); }));
  }

  // the photos: swipe or use the buttons; the pictures slide by
  function gallery(wi, dir) {
    wi.querySelectorAll('.bh-gal').forEach(el => {
      const F = [...el.children], nav = el.nextElementSibling, n = F.length, has = nav && nav.matches('.bh-nav'); let i = 0, x0 = null, dx = 0;
      const lay = f => F.forEach((e, j) => { const o = j - i + f, a = Math.min(3, Math.abs(o)); e.style.setProperty('--o', (o < -3 ? -3 : o > 3 ? 3 : o) * -dir); e.style.setProperty('--a', a); e.style.zIndex = 20 - Math.round(a * 5); });
      const show = k => { i = SC.clamp(k, 0, n - 1); lay(0); F.forEach((e, j) => e.toggleAttribute('aria-hidden', j !== i)); if (has) { nav.children[1].textContent = `${i + 1} / ${n}`; nav.children[dir > 0 ? 2 : 0].disabled = !i; nav.children[dir > 0 ? 0 : 2].disabled = i === n - 1; } };
      if (has) nav.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) show(i - b.dataset.go * dir); }); // in Arabic the next one waits on the left
      el.addEventListener('pointerdown', e => { x0 = e.clientX; dx = 0; el.classList.add('drag'); });
      el.addEventListener('pointermove', e => { if (x0 == null) return; dx = e.clientX - x0; lay(-dx * dir / el.clientWidth); });
      const up = e => { if (x0 == null) return; x0 = null; el.classList.remove('drag'); if (e.type === 'pointerup' && Math.abs(dx) < 6) return show(i === n - 1 ? 0 : i + 1); show(Math.abs(dx) > 36 ? i + Math.sign(dx) * dir : i); };
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => el.addEventListener(t, up)); show(0);
    });
  }

  // the «palace» opening
  const OPEN_CSS = `.op-palace .vgl{position:absolute;inset:0;background-position:center;background-size:cover}
  .op-palace .vgl-n{position:absolute;inset:41% 0 auto;text-align:center;font-size:34px}.op-palace.gl3 .vgl-n{width:1px;height:1px;overflow:hidden;clip-path:inset(50%);inset:0}
  .op-palace>.to{top:7%}.op-palace>.hint{bottom:9%}
  .op-palace>.to,.op-palace>.hint{width:max-content;max-width:84%;inset-inline:0;margin-inline:auto;background:none;border:0;box-shadow:none;color:#FFF6E4!important;text-shadow:0 1px 3px rgba(40,22,10,.75),0 0 16px rgba(40,22,10,.7)}
  @media(max-height:520px){.op-palace>.to{top:3%}.op-palace>.hint{bottom:3%}}`;
  const scene = (p, o) => ({
    wait: SC.RM() ? 50 : SC.supported() ? 7000 : 700,
    html: `<div class="vgl"></div><div class="vgl-n" style="color:${p.ink}">${o.nm}<small>${o.date || ''}</small></div>`,
    after(d) {
      if (!document.getElementById('waad-palace-css')) { const s = document.createElement('style'); s.id = 'waad-palace-css'; s.textContent = OPEN_CSS; document.head.appendChild(s); }
      const own = o.tpl && o.tpl.lux && o.tpl.lux.bahw, tpl = own ? o.tpl : window.WaadTemplates.resolve(o.tpl && o.tpl.dark ? 'bahwnight' : 'bahw', [], null);
      d.style.setProperty('--pc', p.card); d.style.setProperty('--pi', p.ink);
      const host = d.querySelector('.vgl'), nm = d.querySelector('.vgl-n .nm'), text = (nm ? nm.textContent : '').replace(/\s+/g, ' ').replace(/ ?& ?/, ' & ').trim(), font = fontOf(nm || d);
      if (!SC.supported()) { host.style.backgroundImage = `url(${poster(tpl)})`; return; } d.classList.add('gl3');
      let t0 = 0; ready(font, text).then(() => { if (!host.isConnected) return; const wi = d.parentNode && d.parentNode.querySelector && d.parentNode.querySelector('.wi'), latin = !!wi && wi.dir === 'ltr', dir = latin ? -1 : 1, th = B3.theme(tpl);
        B3.create(host, { theme: th, names: () => B3.names(text, font, latin), tick(S, now, v) {
          if (d.classList.contains('go') && !t0) t0 = now; const u = t0 ? (now - t0) * (d.pace || 1) / 1000 : 0, rm = SC.RM();
          // the door opens inwards, the light comes out, the camera goes in and the flowers fly together round the names
          const end = setAt(S, 0, v, dir), hv = end.hv, far = B3.DZ + Math.max(1.98 / (hv * v.asp), v.asp > 1.05 ? 3.1 / hv : 0), go = rm ? 1 : 0, z0 = B3.W1 + 6;
          if (go) S.cam = end; else {
            const k = u < 6.2 ? u / 6.2 : 1, z = SC.lerp(far, z0, k < .5 ? 2.2 * k * k / 1.1 * 1 : 1 - 2 * (1 - k) * (1 - k)); S.cam = view(z, v.asp, dir, E(u, 3.6, 6)); S.cam.sy = SC.lerp(v.asp > 1.05 ? -.32 : S.cam.sy, end.sy, E(u, 2.5, 5.5));
            S.door = .03 * E(u, .25, .8) + .97 * E(u, .8, 3.3); S.fan = E(u, .4, 1.6) * (1 - E(u, 3.4, 4.8)); S.fly = SC.clamp((u - .9) / 4, 0, 1); S.wr = SC.clamp((u - 3.6) / 2.5, 0, 1); S.nm = E(u, 5.5, 6.8);
          }
          if (u > 6.3 && !S.was) { S.was = 1; S.joy(1); }
        } }); });
    }
  });

  window.WaadBahw = { patch, mount, ensureCss, vars, poster, scene };
})();
