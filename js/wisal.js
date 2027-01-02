/* Waad — «wisal»: the invitation around a lake at evening (wisal3d.js). Two swans stand with their necks closed into a heart;
   scrolling takes them apart, lets them draw a heart of candles on the water around the names, sends the lanterns up and
   brings them together again. Also the «swans» opening: they swim towards each other from both sides. */
(function () {
  'use strict';
  const SC = window.WaadScene, W3 = window.WaadWisal3D, E = SC.ease, PI = Math.PI, mixp = (a, b, t) => { const o = {}; for (const k in a) o[k] = SC.lerp(a[k], b[k] == null ? a[k] : b[k], t); return o; };
  const CSS = `
  .wi.wi.st-wisal{overflow:clip;--rim:var(--ln3,#D9A184);--hl:color-mix(in srgb,var(--rim) 55%,transparent);--glass:color-mix(in srgb,var(--card) 94%,transparent)}
  .st-wisal .v-stage{position:sticky;top:0;height:100vh;height:100lvh;margin-bottom:-100vh;margin-bottom:-100lvh;z-index:0;overflow:hidden;background:var(--bg) var(--poster) 50% 50%/cover no-repeat;pointer-events:none}
  /* the still picture behind the live one, for the moment before it is ready and for devices without WebGL */
  @media(min-aspect-ratio:11/20){.st-wisal .v-stage{background:var(--bg)}.st-wisal .v-stage:before{content:"";position:absolute;inset:0;margin:auto;aspect-ratio:1/2;background:var(--poster) 50% 50%/100% 100% no-repeat;-webkit-mask:linear-gradient(90deg,transparent,#000 14% 86%,transparent);mask:linear-gradient(90deg,transparent,#000 14% 86%,transparent)}}
  @media(orientation:landscape){.st-wisal .v-stage:before{margin:0;inset-inline-end:8%;inset-inline-start:auto}}
  .st-wisal .v-stage canvas{opacity:0;transition:opacity .5s}.st-wisal .v-stage canvas[data-ready]{opacity:1}
  .st-wisal>:not(.v-stage,.mus,.wlang){position:relative;z-index:1}
  .wi.wi.st-wisal section{padding:44px 0 30px;background:none}
  .wi.wi.st-wisal h2.sc{font-family:var(--fs);font-weight:400;font-size:clamp(30px,9cqi,42px)}
  /* a section: a card with an arched head, like a window on the lake; two swans drawn in one line sit in the arch */
  .wi.wi.st-wisal section:not(.v-free)>.wrap,.wi.wi.st-wisal .v-ev{position:relative;width:calc(100% - 36px);box-sizing:border-box;max-width:490px;margin-inline:auto;padding:34px 30px 46px;border-radius:min(24cqi,120px) min(24cqi,120px) 26px 26px;background:var(--glass);box-shadow:0 30px 50px -26px var(--shade),0 2px 6px -2px var(--shade)}
  .wi.wi.st-wisal section:not(.v-free)>.wrap:before,.st-wisal .v-ev:before{content:"";position:absolute;inset:9px;border:1px solid var(--hl);border-radius:calc(min(24cqi,120px) - 9px) calc(min(24cqi,120px) - 9px) 18px 18px;pointer-events:none}
  .st-wisal .v-ic{display:block;width:104px;height:66px;margin:0 auto 8px;color:var(--ac)}.st-wisal .v-ic svg{display:block;width:100%;height:100%;overflow:visible}
  .st-wisal .v-ic .w{color:var(--rim)}.st-wisal .v-ic .s{stroke-dasharray:1}
  .wi.st-wisal .lx-card{border:0;background:none;box-shadow:none;padding:6px 0 0;margin:0}.wi.st-wisal .lx-card .lx-notch{display:none}
  .wi.wi.st-wisal .lx-card:has(>.lx-pill){margin-top:30px;padding-top:38px}
  .wi.wi.st-wisal .b{border-radius:99px}
  /* hero: the words in the sky above the swans */
  .wi.wi.st-wisal .st-hero{min-height:100svh;display:flex;flex-direction:column;justify-content:flex-start;align-items:center;padding:7svh 20px 0!important;box-sizing:border-box;background:none;text-align:center;touch-action:manipulation}
  .wi.in-frame.in-frame.st-wisal .st-hero{min-height:590px;padding-top:40px!important}
  .st-wisal .st-hero .lx-to{margin:0 0 12px;background:var(--glass);border:1px solid var(--rim);border-radius:99px;color:var(--ink)}
  .st-wisal .v-hl{margin:0;font-size:16.5px;color:var(--ink)}
  .st-wisal .names{font-family:var(--fs);font-size:clamp(46px,15cqi,90px);line-height:1.25;margin:0;color:var(--ink)}
  .st-wisal .names i{font-style:normal;font-size:.5em;color:var(--ac);padding:0 .18em;vertical-align:.16em}
  .st-wisal .v-dt{margin:2px 0 0;font-size:16.5px;line-height:1.55;color:var(--ink)}.st-wisal .v-dt b{font-weight:500}
  .st-wisal .v-tap{position:absolute;bottom:max(2.6svh,20px);left:50%;translate:-50% 0;display:flex;align-items:center;gap:8px;width:max-content;padding:6px 18px;border-radius:99px;background:var(--glass);color:var(--ink);font-size:14px;box-shadow:0 8px 16px -8px var(--shade)}
  .wi.in-frame.st-wisal .v-tap{bottom:14px}.st-wisal .v-tap svg{width:15px;height:15px;color:var(--ac)}
  .st-wisal .v-gap{height:calc(180svh*var(--gp,1));touch-action:manipulation}.wi.in-frame.st-wisal .v-gap{height:calc(960px*var(--gp,1))}
  .st-wisal .v-ph{position:relative;margin:4px 0 28px;padding:7px;border:1px solid var(--rim);border-radius:min(21cqi,104px) min(21cqi,104px) 16px 16px;background:var(--card)}
  .st-wisal .v-ph img{display:block;width:100%;aspect-ratio:4/5;object-fit:cover;border-radius:calc(min(21cqi,104px) - 7px) calc(min(21cqi,104px) - 7px) 10px 10px}
  .st-wisal .v-band{width:calc(100% - 44px);max-width:470px;margin:0 auto}.st-wisal .v-band .v-ph{margin:0}
  /* countdown: four drops on still water, rings widening around them */
  .wi.wi.st-wisal .lx-cd{gap:12px;margin:14px 0 14px}.wi.wi.st-wisal .lx-cd em{display:none}
  .wi.wi.st-wisal .lx-cd div{position:relative;flex:1 1 0;min-width:0;max-width:112px;aspect-ratio:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;padding:0;border-radius:50%;border:1px solid var(--rim);background:var(--card);-webkit-mask:none;box-shadow:none}
  .wi.wi.st-wisal .lx-cd div:before,.wi.wi.st-wisal .lx-cd div:after{content:"";position:absolute;inset:-1px;border-radius:50%;border:1px solid var(--rim);opacity:.35;transform:scale(1.13);pointer-events:none}
  .wi.wi.st-wisal .lx-cd div:after{opacity:.18;transform:scale(1.26)}
  .wi.wi.st-wisal .lx-cd b,.wi.wi.st-wisal .lx-cd span{position:relative;z-index:1}
  .wi.wi.st-wisal .lx-cd b{font-size:clamp(20px,6.2cqi,34px);line-height:1.1;font-weight:500}.wi.wi.st-wisal .lx-cd span{font-size:12px}
  .wi.wi.st-wisal h2.v-h{width:max-content;max-width:88%;box-sizing:border-box;margin:0 auto 12px;padding:4px 34px 11px;border-radius:99px;background:var(--glass);box-shadow:0 16px 26px -18px var(--shade)}
  .wi.wi.st-wisal section.v-free>.wrap{padding:0}
  .wi.wi.st-wisal .v-ev{margin-top:22px;padding:34px 24px 38px}
  .st-wisal .v-ev h3{font-family:var(--fs);font-weight:400;font-size:clamp(28px,8.4cqi,36px);margin:4px 0 6px}
  .st-wisal .v-ev .sti{width:46px;height:46px;color:var(--ac)}
  .st-wisal .v-ev p{margin:4px 0}.st-wisal .v-ev p.m{color:var(--mu);font-size:14.5px}
  /* photos float on the water, each with its own mirror image */
  .st-wisal .v-gal{position:relative;width:min(58cqi,290px);aspect-ratio:4/5;margin:26px auto calc(min(58cqi,290px)*.4);touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none}
  .wi.wi.st-wisal .v-pan{clip-path:inset(0 round min(24cqi,120px) min(24cqi,120px) 26px 26px)}
  .st-wisal .v-gal figure{position:absolute;inset:0;margin:0;transform:translateX(calc(var(--o)*82%)) scale(calc(1 - var(--a)*.15));transform-origin:50% 100%;opacity:calc(2.3 - var(--a));transition:transform .7s cubic-bezier(.3,1.2,.45,1),opacity .4s;pointer-events:none}
  .st-wisal .v-gal.drag figure{transition:none}
  .st-wisal .v-gal img{display:block;width:100%;height:100%;object-fit:cover;border-radius:14px;pointer-events:none}
  .st-wisal .v-gal img+img{position:absolute;top:calc(100% + 5px);left:0;transform:scaleY(-1);-webkit-mask:linear-gradient(0deg,rgba(0,0,0,.42),transparent 34%);mask:linear-gradient(0deg,rgba(0,0,0,.42),transparent 34%)}
  .st-wisal .v-nav{position:relative;display:flex;justify-content:center;align-items:center;gap:14px;direction:ltr;z-index:30}
  .st-wisal .v-nav button{width:48px;height:48px;border:1px solid var(--hl);border-radius:50%;background:var(--card);color:var(--ink);cursor:pointer;display:grid;place-items:center}
  .st-wisal .v-nav button[disabled]{opacity:.4;cursor:default}
  .st-wisal .v-nav svg{width:20px;height:20px}.st-wisal .v-nav span{min-width:64px;text-align:center;color:var(--ink);font-size:15px}
  /* closing */
  .wi.wi.st-wisal .v-end{min-height:100svh;margin-top:calc(112svh*var(--gp,1));display:flex;flex-direction:column;align-items:center;padding:8svh 20px 0;background:none;box-sizing:border-box;text-align:center;touch-action:manipulation}
  .wi.in-frame.in-frame.st-wisal .v-end{min-height:588px;margin-top:calc(640px*var(--gp,1));padding-top:46px}
  .wi.st-wisal .v-end .wrap{padding:0}
  .wi.st-wisal .v-end .sc{font-family:var(--fb);font-size:17.5px;line-height:1.6;margin:0;color:var(--ink)}
  .wi.st-wisal .v-end .nm{font-family:var(--fs);font-size:clamp(42px,13.5cqi,80px);line-height:1.3;margin:0;color:var(--ink)}
  .wi.st-wisal .v-end .v-at{font-size:16.5px;margin:2px 0 0;color:var(--ink)}
  .wi.st-wisal .v-end .by{position:absolute;bottom:max(2.6svh,20px);left:50%;translate:-50% 0;width:max-content;margin:0;font-size:13px;color:var(--ink);padding:5px 16px;border-radius:99px;background:var(--glass)}
  .wi.in-frame.st-wisal .v-end .by{bottom:14px}
  @media(prefers-reduced-motion:no-preference){.st-wisal .v-tap svg{animation:vTap 1.9s ease-in-out infinite}.wi.wi.st-wisal .v-ic.rv{opacity:1;transform:none}.st-wisal .v-ic .s{transition:stroke-dashoffset 1.9s cubic-bezier(.5,.1,.3,1) .15s}.st-wisal .v-ic.rv:not(.rv-in) .s{stroke-dashoffset:1}.st-wisal .v-ic .h{transition:opacity .6s 1.5s,transform .6s cubic-bezier(.3,1.8,.5,1) 1.5s;transform-origin:52px 25px}.st-wisal .v-ic.rv:not(.rv-in) .h{opacity:0;transform:scale(.2)}
    .wi.wi.st-wisal .lx-cd div:before{animation:vRing 3.4s ease-out infinite}.wi.wi.st-wisal .lx-cd div:after{animation:vRing 3.4s ease-out 1.7s infinite}}
  @media(prefers-reduced-motion:reduce){.st-wisal .v-gal figure{transition:none}}
  @keyframes vTap{50%{transform:translateY(3px)}}@keyframes vRing{0%{transform:scale(1);opacity:.55}100%{transform:scale(1.32);opacity:0}}
  @media(orientation:landscape){@container (min-width:560px){
    W.st-wisal .st-hero,W.st-wisal .v-end{width:48%;margin-inline-end:auto;justify-content:center;padding:0 3cqi 4svh!important}
    .wi.wi.st-wisal :is(.st-hero,.v-end):before{content:"";position:absolute;z-index:-1;top:50%;left:50%;width:100%;height:min(86%,600px);translate:-50% -52%;background:radial-gradient(closest-side,color-mix(in srgb,var(--bg) 88%,transparent) 35%,transparent);pointer-events:none}
    .st-wisal .names{font-size:clamp(38px,8.6cqi,150px)}.st-wisal .v-tap{position:static;translate:none;margin-top:20px}.wi.st-wisal .v-end .nm{font-size:clamp(34px,7.4cqi,120px)}.wi.st-wisal .v-end .by{position:static;translate:none;margin-top:22px}}}
  @container (min-width:1000px){
    W.st-wisal .v-hl{font-size:23px}W.st-wisal .v-dt,W.st-wisal .v-end .v-at{font-size:23px}W.st-wisal .v-end .sc{font-size:24px}
    W.st-wisal section:not(.v-free)>.wrap{max-width:860px;padding:44px 78px 64px}W.st-wisal .v-ic{width:132px;height:84px}
    W.st-wisal [data-s=rsvp] .lx-card{padding:0}
    W.st-wisal [data-s=letter]>.wrap:has(.v-ph){max-width:980px;display:grid;grid-template-columns:350px 1fr;gap:0 58px;align-items:center;padding:52px 58px 58px}W.st-wisal [data-s=letter]>.wrap:has(.v-ph)>.v-ic{grid-column:1/-1}
    W.st-wisal [data-s=faq]>.wrap>.v-ic{grid-column:1/-1}W.st-wisal .v-ph{margin:0}W.st-wisal .v-band{max-width:470px}
    W.st-wisal [data-s=events]>.wrap{max-width:1000px;align-items:stretch}W.st-wisal [data-s=events]>.wrap>.v-h{flex:0 0 auto;margin-inline:30%}
    W.st-wisal [data-s=events]>.wrap>.v-ev{flex:0 1 calc(50% - 26px);max-width:450px;min-width:0;margin-inline:0;padding:44px 40px 50px}
    W.st-wisal .lx-cd{gap:38px}W.st-wisal .lx-cd div{flex:0 1 136px;max-width:136px}W.st-wisal .lx-cd b{font-size:46px}W.st-wisal .lx-cd span{font-size:15px}
    W.st-wisal .v-gal{width:320px;margin-bottom:128px}
  }`.replace(/\bW(?=\.)/g, '.wi.wi.wi');
  let done = false;
  function ensureCss() { if (done) return; done = true; const s = document.createElement('style'); s.id = 'waad-wisal-css'; s.textContent = CSS; document.head.appendChild(s); }
  const poster = (tpl, small) => `img/art/wisal${tpl.va ? '-' + tpl.va : ''}${small ? '-t' : ''}.webp`;
  function vars(tpl) { return { '--poster': `url(${poster(tpl)})`, '--ln3': (tpl.lux || {}).line || '#D9A184', '--shade': tpl.dark ? 'rgba(4,6,28,.8)' : 'rgba(96,44,58,.42)' }; }

  // two swans in one line each, with the heart between them
  const half = '<path class="s" pathLength="1" d="M4 49.5c5 5.6 13 8 22 8 12.500 0 20-5.600 21-13.200.900-7-6-11-10.400-17.600-4.800-7.200-3.600-17 4-18.800 4.600-1 8 2.200 8.600 6.300l2 5.400M46.800 41.500C40 35.500 27 35.600 18.500 41 13.600 44.200 9 47.600 4 49.500c8.600.9 16-.3 22.600-3.200"/><circle cx="45.600" cy="13.400" r=".9" fill="currentColor" stroke="none"/>';
  const emblem = `<i class="v-ic" data-rv aria-hidden="true"><svg viewBox="0 0 104 66" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><g>${half}</g><g transform="matrix(-1 0 0 1 104 0)">${half}</g><g class="w" stroke-width="1.1"><path class="s" pathLength="1" d="M14 62.500c6-2 12 2 18 0s12-2 18 0 12 2 18 0 12-2 18 0"/></g><path class="h" d="M52 33.500c-3.800-2.900-5.600-4.900-5.600-7.100 0-1.700 1.200-2.900 2.800-2.900 1.200 0 2.200.7 2.800 1.800.6-1.100 1.600-1.800 2.800-1.800 1.600 0 2.800 1.200 2.800 2.900 0 2.200-1.800 4.200-5.600 7.100z" fill="currentColor" stroke="none"/></svg></i>`;

  function patch(S, c) {
    const { tpl, d, g, esc, nl, fmt, NM, events, photos, cover, T, h } = c;
    if (tpl.st !== 'wisal') return;
    ensureCss();
    const { icon, iconFor, nwords, evBtns, pair, day, where } = h;
    const gap = n => `<div class="v-gap" data-sea="${n}" aria-hidden="true"></div>`;
    const print = (src, alt) => `<div class="v-ph" data-rv><img src="${esc(src)}" alt="${alt}" loading="lazy"></div>`;
    const ar = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;
    Object.keys(S).forEach(n => { if (typeof S[n] === 'string' && !/hero|letter|events|band|story|gallery|closing/.test(n)) S[n] = S[n].replace('<div class="wrap">', `<div class="wrap">${emblem}`); });
    const last = events.slice().sort((a, b) => String(a.date || '').localeCompare(String(b.date || ''))).pop() || {}, dt = /^\d{4}-\d\d-\d\d/.test(last.date || '') ? last.date.slice(0, 10).split('-').reverse().join(' . ') : '', lt = last.date ? fmt(last.date, last.time, d.months) : null;
    S.hero = `<header class="lx-hero st-hero" data-d="${esc(dt)}">${g ? `<div class="lx-to" data-rv>إلى ${esc(g.name)}</div>` : ''}<p class="v-hl" data-rv>${esc(d.headline || 'ندعوكم لحضور حفل زفافنا')}</p>
      <div class="names" data-rv role="heading" aria-level="1">${nwords(d, NM, esc, pair ? '&amp;' : '')}</div>${day ? `<p class="v-dt" data-rv="2"><b>${esc(day.day)}، ${esc(day.greg)}</b>${where ? `<br>${esc(where)}` : ''}</p>` : ''}<div class="v-tap" aria-hidden="true"><span>المسوا البجعتين</span>${ar('M6 9l6 6 6-6')}</div></header>`;
    S.letter = `<section><div class="wrap">${emblem}${cover ? print(cover, pair ? 'صورة العروسين' : 'صورة') : ''}<div><h2 class="sc" data-rv>${T('letter', esc(d.greeting || 'أحبّاءنا الأعزاء'))}</h2>${d.hosts || d.intro ? `<p class="lead" data-rv="1">${esc(d.hosts || '')} ${esc(d.intro || '')}</p>` : ''}${d.welcome ? `<p class="lead" data-rv="2" data-read>${nl(d.welcome)}</p>` : ''}</div></div></section>`;
    if (S.countdown) S.countdown = S.countdown.replace('<section>', `<section>${gap(1)}`);
    if (events.length) S.events = `<section class="v-free"><div class="wrap"><h2 class="sc v-h" data-rv>${T('events', 'المناسبات')}</h2>${events.map((e, i) => { const x = fmt(e.date, e.time, d.months); return `<article class="v-ev" data-rv="${i % 2}">${icon(iconFor(e.name))}<h3>${esc(e.name)}</h3><p>${esc(x.day)}، ${esc(x.greg)}</p><p class="m">${esc(x.hijri)}</p><p>الساعة ${esc(x.time)}</p><p><b>${esc(e.venue)}</b></p>${e.address ? `<p class="m">${esc(e.address)}</p>` : ''}${evBtns(e)}</article>`; }).join('')}</div></section>`;
    const verse = d.showVerse && d.verse;
    S.band1 = verse ? `<section>${gap(2)}<div class="wrap">${emblem}<p class="lead" data-rv style="font-family:'Amiri',serif;margin:0 auto">﴿ ${esc(d.verse)} ﴾</p></div></section>` : photos[1] ? `<section class="v-free">${gap(2)}<div class="v-band">${print(photos[1], 'صورة')}</div></section>` : '';
    S.band2 = '';
    if (d.story) S.story = `<section>${S.band1 ? '' : gap(2)}<div class="wrap">${emblem}<h2 class="sc" data-rv>${T('story', 'ومن هنا تبدأ حكايتنا')}</h2><p class="lead" data-read>${esc(d.story).replace(/\n/g, '<br>')}</p></div></section>`;
    const gp = photos.slice(verse ? 1 : 2), N = gp.length;
    S.gallery = N ? `<section>${gap(3)}<div class="wrap v-pan">${emblem}<h2 class="sc" data-rv>${T('gallery', 'من قصتنا')}</h2><div class="v-gal" role="group" aria-label="صور">${gp.map((u, i) => `<figure style="--o:${i};--a:${i}"${i ? ' aria-hidden="true"' : ''}><img src="${esc(u)}" alt="صورة ${i + 1}" loading="lazy" draggable="false"><img src="${esc(u)}" alt="" aria-hidden="true" loading="lazy" draggable="false"></figure>`).join('')}</div>${N > 1 ? `<div class="v-nav"><button type="button" data-go="-1" aria-label="السابق">${ar('M15 5l-7 7 7 7')}</button><span aria-live="polite" dir="ltr">1 / ${N}</span><button type="button" data-go="1" aria-label="التالي">${ar('M9 5l7 7-7 7')}</button></div>` : ''}</div></section>` : '';
    S.closing = `<footer class="lx-close v-end"><div class="wrap"><p class="sc" data-rv>${esc(d.closing || 'نتمنى أن نراكم')}</p><p class="nm" data-rv="1">${NM(d, ' و', esc)}</p>${lt ? `<p class="v-at" data-rv="2">${esc(lt.day)}، ${esc(lt.greg)} · الساعة ${esc(lt.time)}</p>` : ''}</div><p class="by">صُنعت بحب مع <b>وعد</b></p></footer>`;
  }

  const NEAR = .78, Z1 = 2.4;
  // the five places of the camera: 0 the heart against the sun, 1 close beside them, 2 above the lake, 3 far off under the lanterns, 4 as 0
  function places(v, dir) {
    const a = v.asp, wide = a > 1.05, tab = !wide && a > .6, hv = .3, need = (w, h) => Math.max(w / (hv * a), h / hv);
    const front = z => wide ? { x: 0, y: .75, z, yaw: 0, pitch: .02, dist: need(0, 1.55), hv, sx: -.46 * dir, sy: -.28 } : { x: 0, y: .75, z, yaw: 0, pitch: .02, dist: tab ? need(1.5, 2.5) : need(1.34, v.frame ? 2.9 : 2.6), hv, sx: 0, sy: v.frame ? -.46 : -.42 };
    return [front(0), { x: wide ? 0 : .1 * dir, y: .72, z: 0, yaw: .62 * dir, pitch: .1, dist: need(1.02, .98), hv, sx: 0, sy: 0 }, { x: 0, y: 0, z: 1.2, yaw: 0, pitch: .98, dist: need(2.5, 2.75), hv, sx: 0, sy: 0 }, { x: 0, y: .9, z: Z1, yaw: -.1 * dir, pitch: .045, dist: need(2.3, 3.1), hv, sx: 0, sy: wide ? -.38 : -.45 }, front(Z1)];
  }
  // one swan on its half of the heart: t from 0.2 (beside the notch) to 0.78 (beside the tip)
  const T0 = .2, T1 = .685, on = t => { const p = W3.heart(t), q = W3.heart(t + .004); return { x: -p[0], z: p[1], yaw: Math.atan2(-(q[1] - p[1]), -(q[0] - p[0])) }; };
  // everything that depends on how far the story has come (s = 0..4)
  function setAt(S, s, v, dir) {
    const P = places(v, dir), i = Math.min(3, Math.floor(s)), f = s - i, e = E(f, 0, 1); let cam;
    if (i === 1) { cam = mixp(P[1], P[2], E(f, 0, .5)); } else cam = mixp(P[i], P[i + 1], e); if (i === 0) cam.dist *= 1 + .1 * Math.sin(PI * e); if (i === 3) cam.yaw += .35 * dir * Math.sin(PI * e);
    S.day = s < 1 ? .25 * E(s, .2, 1) : s < 2 ? SC.lerp(.25, 1, E(f, 0, .6)) : s < 3 ? 1 : 1 - E(f, .2, .95);
    S.lan = s < 2 ? (S.l0 || .2) : s < 3 ? SC.lerp(S.l0 || .2, 1, E(f, .1, .9)) : SC.lerp(1, S.l0 || .2, E(f, .1, .9));
    // between 1 and 2: they turn away from each other, swim down the two sides of the heart and meet again at its tip
    const A = { x: -NEAR, z: 0, yaw: 0, k: 1, lean: 0, open: 0 }; let tr = 0; S.spd = 0; S.nm = s < 1 ? 0 : s < 2 ? E(f, .62, 1) : s < 3 ? 1 - E(f, .05, .5) : 0;
    if (s >= 2) tr = 1; if (i === 0) { A.k = 1 - .1 * Math.sin(PI * f); A.open = .9 * Math.sin(PI * SC.clamp(f * 1.1, 0, 1)); }
    if (s > 1 && s < 2) {
      const out = E(f, .04, .3), q = E(f, .18, .92), t = SC.lerp(T0, T1, q), h = on(t), yaw = (h.yaw + 2 * PI) % (2 * PI); // left by way of the far shore, then round
      A.x = SC.lerp(-NEAR, h.x, out); A.z = SC.lerp(0, h.z, out); A.yaw = yaw * out; A.k = 1 - .85 * E(f, 0, .2); S.spd = Math.sin(PI * SC.clamp((f - .08) / .86, 0, 1)); tr = f < .18 ? 0 : SC.clamp(t - .05 - .15 * (1 - E(f, .18, .5)), 0, 1) + (1 - T1 + .08) * E(f, .8, 1);
    }
    if (s >= 2) { const h = on(T1), o = E(s - 2, 0, .4); A.x = SC.lerp(h.x, -NEAR, o); A.z = SC.lerp(h.z, Z1, o); A.yaw = h.yaw * (1 - o); A.k = .15 + .85 * E(s - 2, .05, .5); if (s > 3) A.open = .8 * Math.sin(PI * (s - 3)); }
    S.tr = SC.clamp(tr, 0, 1); S.A = A; S.B = { x: -A.x, z: A.z, yaw: PI - A.yaw, k: A.k, open: A.open, lean: 0 }; return cam;
  }
  const fontOf = wi => (getComputedStyle(wi).getPropertyValue('--fs') || '').split(',')[0].replace(/["']/g, '').trim() || 'Aref Ruqaa';
  const ready = (font, text) => Promise.race([Promise.all([document.fonts.load(`40px "${font}"`, text || 'وعد'), document.fonts.load('500 40px "Cormorant Garamond"', '2027')]), new Promise(r => setTimeout(r, 1800))]).catch(() => {});

  function mount(wi, frame, tpl, scroller) {
    if (tpl.st !== 'wisal') return;
    Object.entries(vars(tpl)).forEach(([k, v]) => wi.style.setProperty(k, v));
    const stage = document.createElement('div'); stage.className = 'v-stage'; wi.prepend(stage);
    if (frame) { const x = scroller.clientHeight || 588; stage.style.height = x + 'px'; stage.style.marginBottom = -x + 'px'; }
    const latin = wi.dir === 'ltr', dir = latin ? -1 : 1, rm = SC.RM(), gaps = [...wi.querySelectorAll('.v-gap')], end = wi.querySelector('.v-end'), hero = wi.querySelector('.st-hero');
    let first = true, last = null, vh = 0, s = 0, sc = null, met = false;
    const story = ft => { let x = 0; const step = (to, p) => { x += (to - x) * SC.clamp(p, 0, 1); }; gaps.forEach(g => { const r = g.getBoundingClientRect(); step(+g.dataset.sea, (vh * .74 - (r.top - ft)) / (r.height * .64)); }); if (end) step(4, (vh * 1.5 - (end.getBoundingClientRect().top - ft)) / (vh * 1.36)); return x; };
    gallery(wi, dir);
    const text = (wi.querySelector('.names') || wi).textContent.replace(/\s+/g, ' ').replace(/ ?& ?/, ' & ').trim(), font = fontOf(wi), th = W3.theme(tpl);
    ready(font, text).then(() => { if (!stage.isConnected) return; sc = W3.create(stage, {
      theme: th, words: () => W3.words(text, hero ? hero.dataset.d : '', font, latin),
      skip: () => !!(frame || document).querySelector('.op:not(.gone)'),
      tick(S, now, v) {
        const ft = frame ? scroller.getBoundingClientRect().top : 0, t = ft - wi.getBoundingClientRect().top; vh = stage.clientHeight; v.frame = !!frame; S.l0 = th.lamps;
        const d = last == null ? 0 : t - last, snap = first || rm || Math.abs(d) > vh * 1.6, q = story(ft); first = false;
        s = snap ? q : SC.lerp(s, q, .09); if (Math.abs(s - q) < .0006) s = q; if (rm) s = Math.round(s);
        S.cam = setAt(S, s, v, dir); if (s > 3.93 && !met) { met = true; if (!rm) S.joy(.6); } else if (s < 3.5) met = false;
        if (d && sc && sc.touch) sc.touch(); last = t;
      }
    }); });
    // a tap on the open stretches: the swans lift their wings and petals fly
    [hero, end, ...gaps].forEach(e => e && e.addEventListener('click', ev => { if (!ev.target.closest('a,button') && sc && sc.state && !rm) sc.state.joy(1); }));
  }

  // the photos: swipe or use the buttons; they drift past on the water
  function gallery(wi, dir) {
    wi.querySelectorAll('.v-gal').forEach(el => {
      const F = [...el.children], nav = el.nextElementSibling, n = F.length, has = nav && nav.matches('.v-nav'); let i = 0, x0 = null, dx = 0;
      const lay = f => F.forEach((e, j) => { const o = j - i + f, a = Math.min(3, Math.abs(o)); e.style.setProperty('--o', (o < -3 ? -3 : o > 3 ? 3 : o) * -dir); e.style.setProperty('--a', a); e.style.zIndex = 20 - Math.round(a * 5); });
      const show = k => { i = SC.clamp(k, 0, n - 1); lay(0); F.forEach((e, j) => e.toggleAttribute('aria-hidden', j !== i)); if (has) { nav.children[1].textContent = `${i + 1} / ${n}`; nav.children[dir > 0 ? 2 : 0].disabled = !i; nav.children[dir > 0 ? 0 : 2].disabled = i === n - 1; } };
      if (has) nav.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) show(i - b.dataset.go * dir); }); // in Arabic the next one waits on the left
      el.addEventListener('pointerdown', e => { x0 = e.clientX; dx = 0; el.classList.add('drag'); });
      el.addEventListener('pointermove', e => { if (x0 == null) return; dx = e.clientX - x0; lay(-dx * dir / el.clientWidth); });
      const up = e => { if (x0 == null) return; x0 = null; el.classList.remove('drag'); if (e.type === 'pointerup' && Math.abs(dx) < 6) return show(i === n - 1 ? 0 : i + 1); show(Math.abs(dx) > 36 ? i + Math.sign(dx) * dir : i); };
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => el.addEventListener(t, up)); show(0);
    });
  }

  // the «swans» opening
  const OPEN_CSS = `.op-swans .vgl{position:absolute;inset:0;background-position:center;background-size:cover}
  .op-swans .vgl-n{position:absolute;inset:15% 0 auto;text-align:center;font-size:40px;z-index:2}.op-swans.gl3 .vgl-n{opacity:0;translate:0 14px;transition:opacity 1s 1.9s,translate 1.2s 1.9s cubic-bezier(.2,.8,.3,1)}.op-swans.gl3.go .vgl-n{opacity:1;translate:0}
  .op-swans>.to{top:7%}.op-swans>.hint{bottom:9%}
  .op-swans>.to,.op-swans>.hint{width:max-content;max-width:84%;inset-inline:0;margin-inline:auto;padding:7px 20px;border-radius:99px;background:var(--pc);color:var(--pi)!important;box-shadow:0 10px 16px -10px rgba(50,30,20,.5)}
  @media(orientation:landscape){.op-swans .vgl-n{inset:9% 0 auto;font-size:34px}}
  @media(max-height:520px){.op-swans>.to{top:3%}.op-swans>.hint{bottom:3%}}`;
  const scene = (p, o) => ({
    wait: SC.RM() ? 50 : SC.supported() ? 4100 : 700,
    html: `<div class="vgl"></div><div class="vgl-n" style="color:${p.ink}">${o.nm}<small>${o.date || ''}</small></div>`,
    after(d) {
      if (!document.getElementById('waad-swans-css')) { const s = document.createElement('style'); s.id = 'waad-swans-css'; s.textContent = OPEN_CSS; document.head.appendChild(s); }
      const own = o.tpl && o.tpl.lux && o.tpl.lux.lake, tpl = own ? o.tpl : window.WaadTemplates.resolve(o.tpl && o.tpl.dark ? 'wisalnight' : 'wisal', [], null);
      d.style.setProperty('--pc', p.card); d.style.setProperty('--pi', p.ink);
      const host = d.querySelector('.vgl'), nm = d.querySelector('.vgl-n'); nm.style.color = tpl.p.ink;
      if (!SC.supported()) { host.style.backgroundImage = `url(${poster(tpl)})`; return; } d.classList.add('gl3');
      let t0 = 0; const wi = d.parentNode && d.parentNode.querySelector && d.parentNode.querySelector('.wi'), dir = wi && wi.dir === 'ltr' ? -1 : 1, th = W3.theme(tpl);
      setTimeout(() => { if (!host.isConnected) return; W3.create(host, { theme: th, tick(S, now, v) {
        if (d.classList.contains('go') && !t0) t0 = now; const u = t0 ? (now - t0) * (d.pace || 1) / 1000 : 0, rm = SC.RM(), wide = v.asp > 1.05; v.frame = host.clientHeight < 640 && host.clientWidth < 340; S.l0 = th.lamps;
        const end = setAt(S, 0, v, dir), m = rm ? 1 : E(u, 0, 2.5), idle = rm ? 0 : Math.sin(now / 2100), far = SC.lerp(wide ? 2.3 : 1.62, NEAR, m);
        // they wait at a distance, looking at each other, then glide together; the necks bow as they arrive
        S.A.x = -far - (1 - m) * .04 * idle; S.B.x = far - (1 - m) * .04 * idle; S.A.k = S.B.k = E(u, 1.2, 2.9) + (rm ? 1 : 0); S.spd = rm ? 0 : Math.sin(PI * SC.clamp(u / 2.6, 0, 1)); S.A.open = S.B.open = 0;
        const a = Object.assign({}, end, { sx: 0, sy: wide ? -.4 : end.sy, dist: end.dist * (wide ? 1.32 : 1.42) }); S.cam = mixp(a, Object.assign({}, end, wide ? { sx: 0 } : {}), E(u, .2, 3.1)); if (wide) S.cam.sx = end.sx * E(u, 2.9, 4.1);
        if (u > 2.55 && !S.was) { S.was = 1; S.joy(2); }
      } }); }, 0);
    }
  });

  window.WaadWisal = { patch, mount, ensureCss, vars, poster, scene };
})();
