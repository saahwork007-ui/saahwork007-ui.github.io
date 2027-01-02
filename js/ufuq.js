/* Waad — «ufuq»: the invitation around a balloon flight (ufuq3d.js). The couple drift over a valley in the morning; scrolling
   goes down to their basket, up above the clouds where their names grow in a field, through the evening when every balloon
   glows, and back to the morning. Also the «balloon» opening: it fills on the ground and lifts off. */
(function () {
  'use strict';
  const SC = window.WaadScene, U3 = window.WaadUfuq3D, E = SC.ease, PI = Math.PI, mixp = (a, b, t) => { const o = {}; for (const k in a) o[k] = SC.lerp(a[k], b[k] == null ? a[k] : b[k], t); return o; };
  const CSS = `
  .wi.wi.st-ufuq{overflow:clip;--rim:var(--ln3,#D9A184);--hl:color-mix(in srgb,var(--rim) 55%,transparent);--glass:color-mix(in srgb,var(--card) 94%,transparent)}
  .st-ufuq .u-stage{position:sticky;top:0;height:100vh;height:100lvh;margin-bottom:-100vh;margin-bottom:-100lvh;z-index:0;overflow:hidden;background:var(--bg) var(--poster) 50% 50%/cover no-repeat;pointer-events:none}
  /* the still picture behind the live one, for the moment before it is ready and for devices without WebGL */
  @media(min-aspect-ratio:11/20){.st-ufuq .u-stage{background:var(--bg)}.st-ufuq .u-stage:before{content:"";position:absolute;inset:0;margin:auto;aspect-ratio:1/2;background:var(--poster) 50% 50%/100% 100% no-repeat;-webkit-mask:linear-gradient(90deg,transparent,#000 14% 86%,transparent);mask:linear-gradient(90deg,transparent,#000 14% 86%,transparent)}}
  @media(orientation:landscape){.st-ufuq .u-stage:before{margin:0;inset-inline-end:8%;inset-inline-start:auto}}
  .st-ufuq .u-stage canvas{opacity:0;transition:opacity .5s}.st-ufuq .u-stage canvas[data-ready]{opacity:1}
  .st-ufuq>:not(.u-stage,.mus,.wlang){position:relative;z-index:1}
  .wi.wi.st-ufuq section{padding:44px 0 30px;background:none}
  .wi.wi.st-ufuq h2.sc{font-family:var(--fs);font-weight:400;font-size:clamp(30px,9cqi,42px)}
  /* a section: a flight ticket, a stub with the balloon above a torn line, notches cut out of both sides */
  .wi.wi.st-ufuq section:not(.u-free)>.wrap,.wi.wi.st-ufuq .u-ev{--nt:92px;position:relative;isolation:isolate;width:calc(100% - 36px);box-sizing:border-box;max-width:490px;margin-inline:auto;padding:14px 28px 44px}
  .wi.wi.st-ufuq section:not(.u-free)>.wrap:before,.st-ufuq .u-ev:before{content:"";position:absolute;z-index:-1;inset:0;border-radius:20px;background:linear-gradient(var(--rim),var(--rim)) 0 0/100% 4px no-repeat,var(--glass);-webkit-mask:radial-gradient(circle 12px at 0 var(--nt),transparent 11.5px,#000 12px) 0 0/51% 100% no-repeat,radial-gradient(circle 12px at 100% var(--nt),transparent 11.5px,#000 12px) 100% 0/51% 100% no-repeat;mask:radial-gradient(circle 12px at 0 var(--nt),transparent 11.5px,#000 12px) 0 0/51% 100% no-repeat,radial-gradient(circle 12px at 100% var(--nt),transparent 11.5px,#000 12px) 100% 0/51% 100% no-repeat}
  .wi.wi.st-ufuq section:not(.u-free)>.wrap:after,.st-ufuq .u-ev:after{content:"";position:absolute;inset:calc(var(--nt) - 1px) 22px auto;height:2px;background:repeating-linear-gradient(90deg,var(--rim) 0 6px,transparent 6px 13px);opacity:.75;pointer-events:none}
  .st-ufuq .u-ic{display:flex;align-items:center;justify-content:center;gap:10px;height:66px;margin:0 auto 34px;color:var(--ac)}.st-ufuq .u-ic svg{display:block;height:62px;width:auto;overflow:visible}
  .st-ufuq .u-ic:before,.st-ufuq .u-ic:after{content:"";flex:1 1 0;height:0;border-top:1px solid var(--hl)}
  .wi.wi.st-ufuq .lx-card:before,.wi.wi.st-ufuq .lx-card:after{display:none}
  .wi.st-ufuq .lx-card{border:0;background:none;box-shadow:none;padding:6px 0 0;margin:0}.wi.st-ufuq .lx-card .lx-notch{display:none}
  .wi.wi.st-ufuq .lx-card:has(>.lx-pill){margin-top:30px;padding-top:38px}
  .wi.wi.st-ufuq .b{border-radius:10px}
  /* hero: the words in the sky above the balloon */
  .wi.wi.st-ufuq .st-hero{min-height:100svh;display:flex;flex-direction:column;justify-content:flex-start;align-items:center;padding:7svh 20px 0!important;box-sizing:border-box;background:none;text-align:center;touch-action:manipulation}
  .wi.in-frame.in-frame.st-ufuq .st-hero{min-height:590px;padding-top:40px!important}
  .st-ufuq .st-hero .lx-to{margin:0 0 12px;background:var(--glass);border:1px solid var(--rim);border-radius:99px;color:var(--ink)}
  .st-ufuq .u-hl{margin:0;font-size:16.5px;color:var(--ink)}
  .st-ufuq .names{font-family:var(--fs);font-size:clamp(46px,15cqi,90px);line-height:1.25;margin:0;color:var(--ink)}
  .st-ufuq .names i{font-style:normal;font-size:.5em;color:var(--ac);padding:0 .18em;vertical-align:.16em}
  .st-ufuq .u-dt{margin:2px 0 0;font-size:16.5px;line-height:1.55;color:var(--ink)}.st-ufuq .u-dt b{font-weight:500}
  .st-ufuq .u-tap{position:absolute;bottom:max(2.6svh,20px);left:50%;translate:-50% 0;display:flex;align-items:center;gap:8px;width:max-content;padding:6px 18px;border-radius:99px;background:var(--glass);color:var(--ink);font-size:14px;box-shadow:0 8px 16px -8px var(--shade)}
  .wi.in-frame.st-ufuq .u-tap{bottom:14px}.st-ufuq .u-tap svg{width:15px;height:15px;color:var(--ac)}
  .st-ufuq .u-gap{height:calc(180svh*var(--gp,1));touch-action:manipulation}.wi.in-frame.st-ufuq .u-gap{height:calc(960px*var(--gp,1))}
  .st-ufuq .u-ph{position:relative;margin:0 0 28px;padding:9px 9px 34px;background:#fffdf8;box-shadow:0 14px 24px -16px var(--shade);rotate:-1.6deg}
  .st-ufuq .u-ph:after{content:"";position:absolute;inset:auto 0 11px;height:13px;background:radial-gradient(circle at 50% 50%,var(--ph,#B5432C) 0 3.4px,transparent 4px),linear-gradient(90deg,transparent 20%,rgba(60,40,30,.28) 20% 43%,transparent 43% 57%,rgba(60,40,30,.28) 57% 80%,transparent 80%) 50% 50%/100% 1px no-repeat}
  .st-ufuq .u-ph img{display:block;width:100%;aspect-ratio:4/5;object-fit:cover}
  .st-ufuq .u-band{width:calc(100% - 44px);max-width:470px;margin:0 auto}.st-ufuq .u-band .u-ph{margin:0}
  /* countdown: one strip like a departure board */
  .wi.wi.st-ufuq .lx-cd{gap:0;margin:12px 0 12px;border-radius:12px;background:var(--bd,var(--ink));overflow:hidden}.wi.wi.st-ufuq .lx-cd em{display:none}
  .wi.wi.st-ufuq .lx-cd div{position:relative;flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:15px 2px 12px;border-radius:0;background:none;box-shadow:none;-webkit-mask:none}
  .wi.wi.st-ufuq .lx-cd div+div{border-inline-start:1px dashed color-mix(in srgb,var(--card) 34%,transparent)}
  .wi.wi.st-ufuq .lx-cd div:before{content:"";position:absolute;inset:auto 0;top:37px;height:1px;background:color-mix(in srgb,var(--bd,var(--ink)) 70%,transparent);z-index:2}.wi.wi.st-ufuq .lx-cd div:after{display:none}
  .wi.wi.st-ufuq .lx-cd b{font-size:clamp(26px,8cqi,40px);line-height:1.15;font-weight:500;color:#FFF6E4}.wi.wi.st-ufuq .lx-cd span{font-size:12.5px;color:#F3D9A6}
  .wi.wi.st-ufuq h2.u-h{width:max-content;max-width:88%;box-sizing:border-box;margin:0 auto 12px;padding:4px 34px 11px;border-radius:12px;background:var(--glass);box-shadow:0 16px 26px -18px var(--shade)}
  .wi.wi.st-ufuq section.u-free>.wrap{padding:0}
  .wi.wi.st-ufuq .u-ev{--nt:74px;margin-top:22px;padding:14px 24px 38px}
  .st-ufuq .u-ev h3{font-family:var(--fs);font-weight:400;font-size:clamp(28px,8.4cqi,36px);margin:4px 0 6px}
  .st-ufuq .u-ev .sti{display:block;width:46px;height:46px;margin:2px auto 28px;color:var(--ac)}
  .st-ufuq .u-ev p{margin:4px 0}.st-ufuq .u-ev p.m{color:var(--mu);font-size:14.5px}
  /* photos: a small pile of prints; the top one is carried off into the air */
  .st-ufuq .u-gal{position:relative;width:min(58cqi,290px);aspect-ratio:4/5;margin:34px auto 34px;touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none}
  .st-ufuq .u-gal figure{--p:max(0,var(--o));--q:max(0,calc(var(--o)*-1));position:absolute;inset:0;margin:0;padding:8px 8px 8px;background:#fffdf8;box-shadow:0 10px 20px -12px var(--shade);transform:translate(calc(var(--q)*var(--dx)*42%),calc(var(--p)*-13px - var(--q)*72%)) rotate(calc(var(--q)*var(--dx)*16deg + var(--p)*var(--t,2)*1deg)) scale(calc(1 - var(--p)*.045 - var(--q)*.22));opacity:calc(1.02 - var(--q) - max(0,var(--p) - 2));transition:transform .75s cubic-bezier(.35,.9,.4,1),opacity .55s;pointer-events:none}
  .st-ufuq .u-gal figure:nth-child(odd){--t:-2.4}
  .st-ufuq .u-gal.drag figure{transition:none}
  .st-ufuq .u-gal img{display:block;width:100%;height:100%;object-fit:cover;pointer-events:none}
  .st-ufuq .u-nav{position:relative;display:flex;justify-content:center;align-items:center;gap:14px;direction:ltr;z-index:30}
  .st-ufuq .u-nav button{width:48px;height:48px;border:1px solid var(--hl);border-radius:50%;background:var(--card);color:var(--ink);cursor:pointer;display:grid;place-items:center}
  .st-ufuq .u-nav button[disabled]{opacity:.4;cursor:default}
  .st-ufuq .u-nav svg{width:20px;height:20px}.st-ufuq .u-nav span{min-width:64px;text-align:center;color:var(--ink);font-size:15px}
  /* closing */
  .wi.wi.st-ufuq .u-end{min-height:100svh;margin-top:calc(112svh*var(--gp,1));display:flex;flex-direction:column;align-items:center;padding:8svh 20px 0;background:none;box-sizing:border-box;text-align:center;touch-action:manipulation}
  .wi.in-frame.in-frame.st-ufuq .u-end{min-height:588px;margin-top:calc(640px*var(--gp,1));padding-top:46px}
  .wi.st-ufuq .u-end .wrap{padding:0}
  .wi.st-ufuq .u-end .sc{font-family:var(--fb);font-size:17.5px;line-height:1.6;margin:0;color:var(--ink)}
  .wi.st-ufuq .u-end .nm{font-family:var(--fs);font-size:clamp(42px,13.5cqi,80px);line-height:1.3;margin:0;color:var(--ink)}
  .wi.st-ufuq .u-end .u-at{font-size:16.5px;margin:2px 0 0;color:var(--ink)}
  .wi.st-ufuq .u-end .by{position:absolute;bottom:max(2.6svh,20px);left:50%;translate:-50% 0;width:max-content;margin:0;font-size:13px;color:var(--ink);padding:5px 16px;border-radius:99px;background:var(--glass)}
  .wi.in-frame.st-ufuq .u-end .by{bottom:14px}
  @media(prefers-reduced-motion:no-preference){.st-ufuq .u-tap svg{animation:uTap 1.9s ease-in-out infinite}.wi.wi.st-ufuq .u-ic.rv{opacity:1;transform:none}.st-ufuq .u-ic svg{transition:transform 1.8s cubic-bezier(.25,.9,.35,1) .1s,opacity .8s .1s}.st-ufuq .u-ic.rv:not(.rv-in) svg{transform:translateY(46px) rotate(-7deg);opacity:0}.st-ufuq .u-ic:before,.st-ufuq .u-ic:after{transition:transform 1.1s .3s}.st-ufuq .u-ic.rv:not(.rv-in):before,.st-ufuq .u-ic.rv:not(.rv-in):after{transform:scaleX(0)}}
  @media(prefers-reduced-motion:reduce){.st-ufuq .u-gal figure{transition:none}}
  @keyframes uTap{50%{transform:translateY(3px)}}
  @media(orientation:landscape){@container (min-width:560px){
    W.st-ufuq .st-hero,W.st-ufuq .u-end{width:48%;margin-inline-end:auto;justify-content:center;padding:0 3cqi 4svh!important}
    .wi.wi.st-ufuq :is(.st-hero,.u-end):before{content:"";position:absolute;z-index:-1;top:50%;left:50%;width:100%;height:min(86%,600px);translate:-50% -52%;background:radial-gradient(closest-side,color-mix(in srgb,var(--bg) 88%,transparent) 35%,transparent);pointer-events:none}
    .st-ufuq .names{font-size:clamp(38px,8.6cqi,150px)}.st-ufuq .u-tap{position:static;translate:none;margin-top:20px}.wi.st-ufuq .u-end .nm{font-size:clamp(34px,7.4cqi,120px)}.wi.st-ufuq .u-end .by{position:static;translate:none;margin-top:22px}}}
  @container (min-width:1000px){
    W.st-ufuq .u-hl{font-size:23px}W.st-ufuq .u-dt,W.st-ufuq .u-end .u-at{font-size:23px}W.st-ufuq .u-end .sc{font-size:24px}
    W.st-ufuq section:not(.u-free)>.wrap{max-width:860px;padding:18px 78px 60px}
    W.st-ufuq [data-s=rsvp] .lx-card{padding:0}
    W.st-ufuq [data-s=letter]>.wrap:has(.u-ph){max-width:980px;display:grid;grid-template-columns:350px 1fr;gap:0 58px;align-items:center;padding:18px 58px 54px}W.st-ufuq [data-s=letter]>.wrap:has(.u-ph)>.u-ic{grid-column:1/-1}
    W.st-ufuq [data-s=faq]>.wrap>.u-ic{grid-column:1/-1}W.st-ufuq .u-ph{margin:0}W.st-ufuq .u-band{max-width:470px}
    W.st-ufuq [data-s=events]>.wrap{max-width:1000px;align-items:stretch}W.st-ufuq [data-s=events]>.wrap>.u-h{flex:0 0 auto;margin-inline:30%}
    W.st-ufuq [data-s=events]>.wrap>.u-ev{flex:0 1 calc(50% - 26px);max-width:450px;min-width:0;margin-inline:0;padding:18px 40px 46px;--nt:78px}
    W.st-ufuq .lx-cd div{padding:24px 4px 20px}W.st-ufuq .lx-cd div:before{top:56px}W.st-ufuq .lx-cd b{font-size:54px}W.st-ufuq .lx-cd span{font-size:16px}
    W.st-ufuq .u-gal{width:330px}
  }`.replace(/\bW(?=\.)/g, '.wi.wi.wi');
  let done = false;
  function ensureCss() { if (done) return; done = true; const s = document.createElement('style'); s.id = 'waad-ufuq-css'; s.textContent = CSS; document.head.appendChild(s); }
  const poster = (tpl, small) => `img/art/ufuq${tpl.va ? '-' + tpl.va : ''}${small ? '-t' : ''}.webp`;
  function vars(tpl) { return { '--poster': `url(${poster(tpl)})`, '--ln3': (tpl.lux || {}).line || '#D2A35C', '--bd': tpl.dark ? '#0E1833' : tpl.lux.dark, '--ph': tpl.lux.btn, '--shade': tpl.dark ? 'rgba(4,8,28,.8)' : 'rgba(40,50,66,.42)' }; }

  // a balloon in line, between two threads of horizon
  const emblem = `<i class="u-ic" data-rv aria-hidden="true"><svg viewBox="0 0 48 64" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M24 2.500c11.500 0 19.500 8 19.500 18.500 0 9.500-8.500 15.500-13 23.500h-13c-4.500-8-13-14-13-23.500C4.500 10.500 12.500 2.500 24 2.500z"/><path d="M24 2.500c-5.500 3-8.500 10-8.500 18.500 0 8.500 3.500 16 5 23.500M24 2.500c5.500 3 8.500 10 8.500 18.500 0 8.500-3.500 16-5 23.500"/><path d="M19 44.500l1 7M29 44.500l-1 7M18.500 51.500h11l-1 8.500a1.500 1.500 0 0 1-1.500 1.500h-6a1.500 1.500 0 0 1-1.500-1.500z"/><path d="M24 25.500c-2.700-2-4-3.500-4-5.100 0-1.200.9-2.100 2-2.100.9 0 1.600.5 2 1.300.4-.8 1.100-1.300 2-1.300 1.100 0 2 .9 2 2.100 0 1.600-1.300 3.100-4 5.100z" fill="currentColor" stroke="none"/></svg></i>`;

  function patch(S, c) {
    const { tpl, d, g, esc, nl, fmt, NM, events, photos, cover, T, h } = c;
    if (tpl.st !== 'ufuq') return;
    ensureCss();
    const { icon, iconFor, nwords, evBtns, pair, day, where } = h;
    const gap = n => `<div class="u-gap" data-sea="${n}" aria-hidden="true"></div>`;
    const print = (src, alt) => `<div class="u-ph" data-rv><img src="${esc(src)}" alt="${alt}" loading="lazy"></div>`;
    const ar = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;
    Object.keys(S).forEach(n => { if (typeof S[n] === 'string' && !/hero|letter|events|band|story|gallery|closing/.test(n)) S[n] = S[n].replace('<div class="wrap">', `<div class="wrap">${emblem}`); });
    const last = events.slice().sort((a, b) => String(a.date || '').localeCompare(String(b.date || ''))).pop() || {}, dt = /^\d{4}-\d\d-\d\d/.test(last.date || '') ? last.date.slice(0, 10).split('-').reverse().join(' . ') : '', lt = last.date ? fmt(last.date, last.time, d.months) : null;
    S.hero = `<header class="lx-hero st-hero" data-d="${esc(dt)}">${g ? `<div class="lx-to" data-rv>إلى ${esc(g.name)}</div>` : ''}<p class="u-hl" data-rv>${esc(d.headline || 'ندعوكم لحضور حفل زفافنا')}</p>
      <div class="names" data-rv role="heading" aria-level="1">${nwords(d, NM, esc, pair ? '&amp;' : '')}</div>${day ? `<p class="u-dt" data-rv="2"><b>${esc(day.day)}، ${esc(day.greg)}</b>${where ? `<br>${esc(where)}` : ''}</p>` : ''}<div class="u-tap" aria-hidden="true"><span>المسوا المنطاد</span>${ar('M6 9l6 6 6-6')}</div></header>`;
    S.letter = `<section><div class="wrap">${emblem}${cover ? print(cover, pair ? 'صورة العروسين' : 'صورة') : ''}<div><h2 class="sc" data-rv>${T('letter', esc(d.greeting || 'أحبّاءنا الأعزاء'))}</h2>${d.hosts || d.intro ? `<p class="lead" data-rv="1">${esc(d.hosts || '')} ${esc(d.intro || '')}</p>` : ''}${d.welcome ? `<p class="lead" data-rv="2" data-read>${nl(d.welcome)}</p>` : ''}</div></div></section>`;
    if (S.countdown) S.countdown = S.countdown.replace('<section>', `<section>${gap(1)}`);
    if (events.length) S.events = `<section class="u-free"><div class="wrap"><h2 class="sc u-h" data-rv>${T('events', 'المناسبات')}</h2>${events.map((e, i) => { const x = fmt(e.date, e.time, d.months); return `<article class="u-ev" data-rv="${i % 2}">${icon(iconFor(e.name))}<h3>${esc(e.name)}</h3><p>${esc(x.day)}، ${esc(x.greg)}</p><p class="m">${esc(x.hijri)}</p><p>الساعة ${esc(x.time)}</p><p><b>${esc(e.venue)}</b></p>${e.address ? `<p class="m">${esc(e.address)}</p>` : ''}${evBtns(e)}</article>`; }).join('')}</div></section>`;
    const verse = d.showVerse && d.verse;
    S.band1 = verse ? `<section>${gap(2)}<div class="wrap">${emblem}<p class="lead" data-rv style="font-family:'Amiri',serif;margin:0 auto">﴿ ${esc(d.verse)} ﴾</p></div></section>` : photos[1] ? `<section class="u-free">${gap(2)}<div class="u-band">${print(photos[1], 'صورة')}</div></section>` : '';
    S.band2 = '';
    if (d.story) S.story = `<section>${S.band1 ? '' : gap(2)}<div class="wrap">${emblem}<h2 class="sc" data-rv>${T('story', 'ومن هنا تبدأ حكايتنا')}</h2><p class="lead" data-read>${esc(d.story).replace(/\n/g, '<br>')}</p></div></section>`;
    const gp = photos.slice(verse ? 1 : 2), N = gp.length;
    S.gallery = N ? `<section>${gap(3)}<div class="wrap u-pan">${emblem}<h2 class="sc" data-rv>${T('gallery', 'من قصتنا')}</h2><div class="u-gal" role="group" aria-label="صور">${gp.map((u, i) => `<figure style="--o:${i};--a:${i}"${i ? ' aria-hidden="true"' : ''}><img src="${esc(u)}" alt="صورة ${i + 1}" loading="lazy" draggable="false"></figure>`).join('')}</div>${N > 1 ? `<div class="u-nav"><button type="button" data-go="-1" aria-label="السابق">${ar('M15 5l-7 7 7 7')}</button><span aria-live="polite" dir="ltr">1 / ${N}</span><button type="button" data-go="1" aria-label="التالي">${ar('M9 5l7 7-7 7')}</button></div>` : ''}</div></section>` : '';
    S.closing = `<footer class="lx-close u-end"><div class="wrap"><p class="sc" data-rv>${esc(d.closing || 'نتمنى أن نراكم')}</p><p class="nm" data-rv="1">${NM(d, ' و', esc)}</p>${lt ? `<p class="u-at" data-rv="2">${esc(lt.day)}، ${esc(lt.greg)} · الساعة ${esc(lt.time)}</p>` : ''}</div><p class="by">صُنعت بحب مع <b>وعد</b></p></footer>`;
  }

  const FZ = 2.4, UP = U3.REST;
  // the five places of the camera: 0 the balloon in the morning, 1 beside the basket, 2 straight above the field, 3 the evening, 4 as 0
  function places(v, dir) {
    const a = v.asp, wide = a > 1.05, tab = !wide && a > .6, hv = .3, need = (w, h) => Math.max(w / (hv * a), h / hv);
    const front = wide ? { x: 0, y: -.6, z: 0, yaw: 0, pitch: .05, dist: need(0, 2.15), hv, sx: -.46 * dir, sy: 0 } : { x: 0, y: -.6, z: 0, yaw: 0, pitch: .05, dist: tab ? need(1.5, 3.5) : need(1.36, v.frame ? 3.95 : 3.6), hv, sx: 0, sy: v.frame ? -.4 : -.35 };
    return [front, { x: 0, y: -1.66, z: 0, yaw: .5 * dir, pitch: .2, dist: need(.62, .95), hv, sx: 0, sy: 0 }, { x: 0, y: -9, z: FZ, yaw: 0, pitch: 1.45, dist: need(3.65, 7.6), hv, sx: 0, sy: wide ? -.08 : 0 }, { x: wide ? 0 : .5 * dir, y: -.7, z: 0, yaw: -.3 * dir, pitch: .03, dist: need(2.9, 3.7), hv, sx: 0, sy: -.12 }, front];
  }
  // everything that depends on how far the story has come (s = 0..4)
  function setAt(S, s, v, dir) {
    const P = places(v, dir), i = Math.min(3, Math.floor(s)), f = s - i, e = E(f, 0, 1), cam = i === 1 ? mixp(P[1], P[2], E(f, 0, .66)) : i === 2 ? mixp(P[2], P[3], E(f, 0, .8)) : mixp(P[i], P[i + 1], e);
    if (i === 0) cam.yaw -= .5 * dir * Math.sin(PI * e) * .6; if (i === 1) cam.dist += 2.5 * Math.sin(PI * E(f, 0, .66)); if (i === 3) { cam.yaw += .7 * dir * Math.sin(PI * e); cam.dist *= 1 - .12 * Math.sin(PI * e); }
    S.day = s < 2 ? 0 : s < 3 ? E(f, .1, .85) : 1 - E(f, .1, .9); S.part = s < 1 ? 0 : s < 2 ? E(f, .2, .62) : s < 3 ? 1 - E(f, .1, .6) : 0; S.nm = s < 1 ? 0 : s < 2 ? E(f, .36, .84) : 1;
    S.alt = 0; S.inf = 1; S.fire = i === 1 ? .9 * Math.sin(PI * E(f, .02, .5)) : 0; S.face = cam.yaw * .62 * (i === 1 || i === 2 ? 1 : 1); S.cl = 1; return cam;
  }
  const fontOf = wi => (getComputedStyle(wi).getPropertyValue('--fs') || '').split(',')[0].replace(/["']/g, '').trim() || 'Aref Ruqaa';
  const ready = (font, text) => Promise.race([Promise.all([document.fonts.load(`40px "${font}"`, text || 'وعد'), document.fonts.load('600 40px "Cormorant Garamond"', '2027')]), new Promise(r => setTimeout(r, 1800))]).catch(() => {});

  function mount(wi, frame, tpl, scroller) {
    if (tpl.st !== 'ufuq') return;
    Object.entries(vars(tpl)).forEach(([k, v]) => wi.style.setProperty(k, v));
    const stage = document.createElement('div'); stage.className = 'u-stage'; wi.prepend(stage);
    if (frame) { const x = scroller.clientHeight || 588; stage.style.height = x + 'px'; stage.style.marginBottom = -x + 'px'; }
    const latin = wi.dir === 'ltr', dir = latin ? -1 : 1, rm = SC.RM(), gaps = [...wi.querySelectorAll('.u-gap')], end = wi.querySelector('.u-end'), hero = wi.querySelector('.st-hero');
    let first = true, last = null, vh = 0, s = 0, sc = null, met = false;
    const story = ft => { let x = 0; const step = (to, p) => { x += (to - x) * SC.clamp(p, 0, 1); }; gaps.forEach(g => { const r = g.getBoundingClientRect(); step(+g.dataset.sea, (vh * .74 - (r.top - ft)) / (r.height * .64)); }); if (end) step(4, (vh * 1.5 - (end.getBoundingClientRect().top - ft)) / (vh * 1.36)); return x; };
    gallery(wi, dir);
    const text = (wi.querySelector('.names') || wi).textContent.replace(/\s+/g, ' ').replace(/ ?& ?/, ' & ').trim(), font = fontOf(wi), th = U3.theme(tpl);
    ready(font, text).then(() => { if (!stage.isConnected) return; sc = U3.create(stage, {
      theme: th, band: () => U3.band(text, hero ? hero.dataset.d : '', font, latin), field: () => U3.field(text, font, latin),
      skip: () => !!(frame || document).querySelector('.op:not(.gone)'),
      tick(S, now, v) {
        const ft = frame ? scroller.getBoundingClientRect().top : 0, t = ft - wi.getBoundingClientRect().top; vh = stage.clientHeight; v.frame = !!frame; 
        const d = last == null ? 0 : t - last, snap = first || rm || Math.abs(d) > vh * 1.6, q = story(ft); first = false;
        s = snap ? q : SC.lerp(s, q, .09); if (Math.abs(s - q) < .0006) s = q; if (rm) s = Math.round(s);
        S.cam = setAt(S, s, v, dir); if (s > 3.93 && !met) { met = true; if (!rm) S.joy(.6); } else if (s < 3.5) met = false;
        if (d && sc && sc.touch) sc.touch(); last = t;
      }
    }); });
    // a tap on the open stretches: the burner roars and petals are thrown from the basket
    [hero, end, ...gaps].forEach(e => e && e.addEventListener('click', ev => { if (!ev.target.closest('a,button') && sc && sc.state && !rm) sc.state.joy(1); }));
  }

  // the photos: swipe or use the buttons; the top print flies off
  function gallery(wi, dir) {
    wi.querySelectorAll('.u-gal').forEach(el => {
      const F = [...el.children], nav = el.nextElementSibling, n = F.length, has = nav && nav.matches('.u-nav'); let i = 0, x0 = null, dx = 0;
      const lay = f => F.forEach((e, j) => { const o = j - i + f, a = Math.min(3, Math.abs(o)); e.style.setProperty('--o', o < -1.2 ? -1.2 : o > 3 ? 3 : o); e.style.setProperty('--dx', dir); e.style.zIndex = o < 0 ? 30 : 20 - Math.round(a * 5); });
      const show = k => { i = SC.clamp(k, 0, n - 1); lay(0); F.forEach((e, j) => e.toggleAttribute('aria-hidden', j !== i)); if (has) { nav.children[1].textContent = `${i + 1} / ${n}`; nav.children[dir > 0 ? 2 : 0].disabled = !i; nav.children[dir > 0 ? 0 : 2].disabled = i === n - 1; } };
      if (has) nav.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) show(i - b.dataset.go * dir); }); // in Arabic the next one waits on the left
      el.addEventListener('pointerdown', e => { x0 = e.clientX; dx = 0; el.classList.add('drag'); });
      el.addEventListener('pointermove', e => { if (x0 == null) return; dx = e.clientX - x0; lay(-dx * dir / el.clientWidth); });
      const up = e => { if (x0 == null) return; x0 = null; el.classList.remove('drag'); if (e.type === 'pointerup' && Math.abs(dx) < 6) return show(i === n - 1 ? 0 : i + 1); show(Math.abs(dx) > 36 ? i + Math.sign(dx) * dir : i); };
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => el.addEventListener(t, up)); show(0);
    });
  }

  // the «balloon» opening
  const OPEN_CSS = `.op-balloon .vgl{position:absolute;inset:0;background-position:center;background-size:cover}
  .op-balloon .vgl-n{position:absolute;inset:14% 0 auto;text-align:center;font-size:34px}.op-balloon.gl3 .vgl-n{width:1px;height:1px;overflow:hidden;clip-path:inset(50%);inset:0}
  .op-balloon>.to{top:7%}.op-balloon>.hint{bottom:9%}
  .op-balloon>.to,.op-balloon>.hint{width:max-content;max-width:84%;inset-inline:0;margin-inline:auto;padding:7px 20px;border-radius:10px;background:var(--pc);color:var(--pi)!important;box-shadow:0 10px 16px -10px rgba(30,40,60,.5)}
  @media(max-height:520px){.op-balloon>.to{top:3%}.op-balloon>.hint{bottom:3%}}`;
  const scene = (p, o) => ({
    wait: SC.RM() ? 50 : SC.supported() ? 4600 : 700,
    html: `<div class="vgl"></div><div class="vgl-n" style="color:${p.ink}">${o.nm}<small>${o.date || ''}</small></div>`,
    after(d) {
      if (!document.getElementById('waad-balloon-css')) { const s = document.createElement('style'); s.id = 'waad-balloon-css'; s.textContent = OPEN_CSS; document.head.appendChild(s); }
      const own = o.tpl && o.tpl.lux && o.tpl.lux.sky, tpl = own ? o.tpl : window.WaadTemplates.resolve(o.tpl && o.tpl.dark ? 'ufuqnight' : 'ufuq', [], null);
      d.style.setProperty('--pc', p.card); d.style.setProperty('--pi', p.ink);
      const host = d.querySelector('.vgl'), nm = d.querySelector('.vgl-n .nm'), text = (nm ? nm.textContent : '').replace(/\s+/g, ' ').replace(/ ?& ?/, ' & ').trim(), font = fontOf(nm || d);
      if (!SC.supported()) { host.style.backgroundImage = `url(${poster(tpl)})`; return; } d.classList.add('gl3');
      let t0 = 0; ready(font, text).then(() => { if (!host.isConnected) return; const wi = d.parentNode && d.parentNode.querySelector && d.parentNode.querySelector('.wi'), latin = !!wi && wi.dir === 'ltr', dir = latin ? -1 : 1, th = U3.theme(tpl);
        U3.create(host, { theme: th, band: () => U3.band(text, o.date || '', font, latin), field: () => U3.field(text, font, latin), tick(S, now, v) {
          if (d.classList.contains('go') && !t0) t0 = now; const u = t0 ? (now - t0) * (d.pace || 1) / 1000 : 0, rm = SC.RM(), wide = v.asp > 1.05; v.frame = host.clientHeight < 640 && host.clientWidth < 340;
          const end = setAt(S, 0, v, dir), up = rm ? 1 : E(u, .9, 4.3), fill = rm ? 1 : E(u, 0, 1.5);
          // it stands half full among the flowers; the burner fills it, then it rises and the valley opens below
          S.inf = .42 + .58 * fill; S.alt = UP * (1 - up); S.nm = .9; S.fire = rm ? 0 : u > 0 ? 1.1 * (1 - E(u, 2.4, 3.6)) : .22 + .14 * Math.sin(now / 700); S.part = .55 * (1 - up);
          const low = Object.assign({}, end, { y: UP - .55, pitch: .075, yaw: .34 * dir, sx: 0, sy: wide ? -.02 : -.16, dist: end.dist * (wide ? 1.15 : .98) }); S.cam = mixp(low, end, up); S.cam.y = SC.lerp(UP - .55, end.y, E(u, 1.15, 4.45)); if (rm) S.cam.y = end.y; S.face = S.cam.yaw * .75; if (wide) S.cam.sx = end.sx * E(u, 3.2, 4.6);
          if (u > 1.5 && !S.was) { S.was = 1; S.joy(1.2); }
        } }); });
    }
  });

  window.WaadUfuq = { patch, mount, ensureCss, vars, poster, scene };
})();
