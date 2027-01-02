/* Waad — «madd»: the invitation on a beach at sunset (madd3d.js). A bottle lies on the sand; scrolling opens it, then a wave
   runs up the shore and, drawing back, leaves the names pressed into the wet sand. Also the «tide» opening. */
(function () {
  'use strict';
  const SC = window.WaadScene, W3 = window.WaadMadd3D, E = SC.ease, PI = Math.PI, mixp = (a, b, t) => { const o = {}; for (const k in a) o[k] = SC.lerp(a[k], b[k] == null ? a[k] : b[k], t); return o; };
  const CSS = `
  .wi.wi.st-madd{overflow:clip;--rim:var(--ln3,#D9A184);--hl:color-mix(in srgb,var(--rim) 55%,transparent);--glass:color-mix(in srgb,var(--card) 94%,transparent);--veil:color-mix(in srgb,var(--bg) 94%,transparent)}
  .st-madd .v-stage{position:sticky;top:0;height:100vh;height:100lvh;margin-bottom:-100vh;margin-bottom:-100lvh;z-index:0;overflow:hidden;background:var(--bg) var(--poster) 50% 50%/cover no-repeat;pointer-events:none}
  /* the still picture behind the live one, for the moment before it is ready and for devices without WebGL */
  @media(min-aspect-ratio:11/20){.st-madd .v-stage{background:var(--bg)}.st-madd .v-stage:before{content:"";position:absolute;inset:0;margin:auto;aspect-ratio:1/2;background:var(--poster) 50% 50%/100% 100% no-repeat;-webkit-mask:linear-gradient(90deg,transparent,#000 14% 86%,transparent);mask:linear-gradient(90deg,transparent,#000 14% 86%,transparent)}}
  /* the same parts in cards, when the invitation asks for them */
  /* a section: a sheet of letter paper with a shell drawn at its head */
  .wi.wi.st-madd.boxed section:not(.v-free)>.wrap,.wi.wi.st-madd.boxed .v-ev{position:relative;width:calc(100% - 36px);box-sizing:border-box;max-width:490px;margin-inline:auto;padding:34px 30px 46px;border-radius:20px;background:var(--glass);box-shadow:0 30px 50px -26px var(--shade),0 2px 6px -2px var(--shade)}
  .wi.wi.st-madd.boxed section:not(.v-free)>.wrap:before,.st-madd.boxed .v-ev:before{content:"";position:absolute;inset:9px;border:1px solid var(--hl);border-radius:13px;pointer-events:none}
  /* countdown: four drops on still water, rings widening around them */
  .wi.wi.st-madd.boxed .lx-cd{gap:12px;margin:14px 0 14px}.wi.wi.st-madd.boxed .lx-cd em{display:none}
  .wi.wi.st-madd.boxed .lx-cd div{position:relative;flex:1 1 0;min-width:0;max-width:112px;aspect-ratio:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;padding:0;border-radius:50%;border:1px solid var(--rim);background:var(--card);-webkit-mask:none;box-shadow:none}
  .wi.wi.st-madd.boxed .lx-cd div:before,.wi.wi.st-madd.boxed .lx-cd div:after{content:"";position:absolute;inset:-1px;border-radius:50%;border:1px solid var(--rim);opacity:.35;transform:scale(1.13);pointer-events:none}
  .wi.wi.st-madd.boxed .lx-cd div:after{opacity:.18;transform:scale(1.26)}
  .wi.wi.st-madd.boxed .lx-cd b,.wi.wi.st-madd.boxed .lx-cd span{position:relative;z-index:1}
  .wi.wi.st-madd.boxed .lx-cd b{font-size:clamp(20px,6.2cqi,34px);line-height:1.1;font-weight:500}.wi.wi.st-madd.boxed .lx-cd span{font-size:12px}
  .wi.wi.st-madd.boxed h2.v-h{width:max-content;max-width:88%;box-sizing:border-box;margin:0 auto 12px;padding:4px 34px 11px;border-radius:99px;background:var(--glass);box-shadow:0 16px 26px -18px var(--shade)}
  .wi.wi.st-madd.boxed section.v-free>.wrap{padding:0}
  .wi.wi.st-madd.boxed .v-ev{margin-top:22px;padding:34px 24px 38px}
  .st-madd.boxed .v-ev h3{font-family:var(--fs);font-weight:400;font-size:clamp(28px,8.4cqi,36px);margin:4px 0 6px}
  .st-madd.boxed .v-ev .sti{width:46px;height:46px;color:var(--ac)}
  .st-madd.boxed .v-ev p{margin:4px 0}.st-madd.boxed .v-ev p.m{color:var(--mu);font-size:14.5px}
  @media(prefers-reduced-motion:no-preference){.wi.wi.st-madd.boxed .lx-cd div:before{animation:vRing 3.4s ease-out infinite}.wi.wi.st-madd.boxed .lx-cd div:after{animation:vRing 3.4s ease-out 1.7s infinite}}
  @keyframes vRing{0%{transform:scale(1);opacity:.55}100%{transform:scale(1.32);opacity:0}}
  @container (min-width:1000px){
    W.st-madd.boxed section:not(.v-free)>.wrap{max-width:860px;padding:44px 78px 64px}W.st-madd.boxed .v-ic{width:132px;height:84px}
    W.st-madd.boxed [data-s=letter]>.wrap:has(.v-ph){max-width:980px;display:grid;grid-template-columns:350px 1fr;gap:0 58px;align-items:center;padding:52px 58px 58px}W.st-madd.boxed [data-s=letter]>.wrap:has(.v-ph)>.v-ic{grid-column:1/-1}
    W.st-madd.boxed [data-s=events]>.wrap{max-width:1000px;align-items:stretch}W.st-madd.boxed [data-s=events]>.wrap>.v-h{flex:0 0 auto;margin-inline:30%}
    W.st-madd.boxed [data-s=events]>.wrap>.v-ev{flex:0 1 calc(50% - 26px);max-width:450px;min-width:0;margin-inline:0;padding:44px 40px 50px}
    W.st-madd.boxed .lx-cd{gap:38px}W.st-madd.boxed .lx-cd div{flex:0 1 136px;max-width:136px}W.st-madd.boxed .lx-cd b{font-size:46px}W.st-madd.boxed .lx-cd span{font-size:15px}
  }
  @media(orientation:landscape){.st-madd .v-stage:before{margin:0;inset-inline-end:8%;inset-inline-start:auto}}
  .st-madd .v-stage canvas{opacity:0;transition:opacity .5s}.st-madd .v-stage canvas[data-ready]{opacity:1}
  .st-madd>:not(.v-stage,.mus,.wlang){position:relative;z-index:1}
  .wi.wi.st-madd section{padding:44px 0 30px;background:none}
  .wi.wi.st-madd h2.sc{font-family:var(--fs);font-weight:400;font-size:clamp(30px,9cqi,42px)}
  /* no boxes: the words lie straight on the scene, on a soft veil of its own colour that fades away above and below */
  .wi.wi.st-madd:not(.boxed) section>.wrap{position:relative;width:100%;max-width:none;box-sizing:border-box;margin:0;padding:72px max(28px,50% - 245px) 80px;border:0;border-radius:0;box-shadow:none;background:linear-gradient(transparent,var(--veil) 78px,var(--veil) calc(100% - 78px),transparent)}
  .st-madd .v-ic{display:block;width:104px;height:66px;margin:0 auto 8px;color:var(--ac)}.st-madd .v-ic svg{display:block;width:100%;height:100%;overflow:visible}
  .st-madd .v-ic .w{color:var(--rim)}.st-madd .v-ic .s{stroke-dasharray:1}
  .wi.st-madd .lx-card{border:0;background:none;box-shadow:none;padding:6px 0 0;margin:0}.wi.st-madd .lx-card .lx-notch{display:none}
  .wi.wi.st-madd .lx-card:has(>.lx-pill){margin-top:30px;padding-top:38px}
  .wi.wi.st-madd .b{border-radius:99px}
  /* hero: the words in the sky above the sea */
  .wi.wi.st-madd .st-hero{min-height:100svh;display:flex;flex-direction:column;justify-content:flex-start;align-items:center;padding:7svh 20px 0!important;box-sizing:border-box;background:none;text-align:center;touch-action:manipulation}
  .wi.in-frame.in-frame.st-madd .st-hero{min-height:590px;padding-top:40px!important}
  .st-madd .st-hero .lx-to{margin:0 0 12px;background:var(--glass);border:1px solid var(--rim);border-radius:99px;color:var(--ink)}
  .st-madd .v-hl{margin:0;font-size:16.5px;color:var(--ink)}
  .st-madd .names{font-family:var(--fs);font-size:clamp(46px,15cqi,90px);line-height:1.25;margin:0;color:var(--ink)}
  .st-madd .names i{font-style:normal;font-size:.5em;color:var(--ac);padding:0 .18em;vertical-align:.16em}
  .st-madd .v-dt{margin:2px 0 0;font-size:16.5px;line-height:1.55;color:var(--ink)}.st-madd .v-dt b{font-weight:500}
  .st-madd .v-tap{position:absolute;bottom:max(2.6svh,20px);left:50%;translate:-50% 0;display:flex;align-items:center;gap:8px;width:max-content;padding:6px 18px;border-radius:99px;background:var(--glass);color:var(--ink);font-size:14px;box-shadow:0 8px 16px -8px var(--shade)}
  .wi.in-frame.st-madd .v-tap{bottom:14px}.st-madd .v-tap svg{width:15px;height:15px;color:var(--ac)}
  .st-madd .v-gap{height:calc(180svh*var(--gp,1));touch-action:manipulation}.wi.in-frame.st-madd .v-gap{height:calc(960px*var(--gp,1))}
  .st-madd .v-ph{position:relative;margin:4px 0 28px;padding:7px;border:1px solid var(--rim);border-radius:8px;background:var(--card)}
  .st-madd .v-ph img{display:block;width:100%;aspect-ratio:4/5;object-fit:cover;border-radius:4px}
  .st-madd .v-band{width:calc(100% - 44px);max-width:470px;margin:0 auto}.st-madd .v-band .v-ph{margin:0}
  /* countdown: the days fill the page, the rest is a single quiet line under them */
  .wi.wi.st-madd:not(.boxed) .lx-cd{display:flex;flex-wrap:wrap;justify-content:center;align-items:baseline;gap:4px 16px;margin:0}.wi.wi.st-madd:not(.boxed) .lx-cd em{display:none}
  .wi.wi.st-madd:not(.boxed) .lx-cd div{display:flex;align-items:baseline;gap:5px;flex:0 0 auto;min-width:0;max-width:none;padding:0;border:0;border-radius:0;background:none;box-shadow:none;-webkit-mask:none}
  .wi.wi.st-madd:not(.boxed) .lx-cd div:first-child{flex:0 0 100%;flex-direction:column;align-items:center;gap:6px;margin-bottom:12px}
  .wi.wi.st-madd:not(.boxed) .lx-cd b{font-family:var(--fs);font-weight:400;font-size:26px;line-height:1.2;min-width:1.4em;color:var(--ink);font-variant-numeric:tabular-nums}
  .wi.wi.st-madd:not(.boxed) .lx-cd span{font-size:14.5px;color:var(--mu)}
  .wi.wi.st-madd:not(.boxed) .lx-cd div:first-child b{font-size:clamp(120px,44cqi,230px);line-height:1;color:var(--ac)}
  .wi.wi.st-madd:not(.boxed) .lx-cd div:first-child span{font-size:18px;color:var(--ink)}
  .wi.wi.st-madd:not(.boxed) h2.v-h{margin:0 0 30px}
  /* the events: one line of time, a dot for each */
  .wi.wi.st-madd:not(.boxed) .v-ev{position:relative;width:100%;max-width:420px;box-sizing:border-box;margin:0 auto;padding:0;padding-inline-start:30px;padding-bottom:44px;text-align:start;border-inline-start:1px solid var(--rim)}
  .wi.wi.st-madd:not(.boxed) .v-ev:last-child{padding-bottom:0}
  .st-madd:not(.boxed) .v-ev:before{content:"";position:absolute;top:19px;inset-inline-start:-5px;width:9px;height:9px;border-radius:50%;background:var(--ac)}
  .st-madd:not(.boxed) .v-ev h3{font-family:var(--fs);font-weight:400;font-size:clamp(34px,10cqi,44px);line-height:1.3;margin:0 0 4px}
  .st-madd:not(.boxed) .v-ev>.sti{display:none}
  .st-madd:not(.boxed) .v-ev p{margin:4px 0}.wi.wi.st-madd:not(.boxed) .v-ev .b{background:none;border:0;border-radius:0;box-shadow:none;padding:4px 0;min-width:0;color:var(--ac);text-decoration:underline;text-underline-offset:5px}.wi.wi.st-madd:not(.boxed) .v-ev p+div{justify-content:flex-start;gap:20px}.st-madd:not(.boxed) .v-ev p.m{color:var(--mu);font-size:14.5px}
  /* photos on the water, each with its own mirror image */
  .st-madd .v-gal{position:relative;width:min(58cqi,290px);aspect-ratio:4/5;margin:26px auto calc(min(58cqi,290px)*.4);touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none}
  .wi.wi.st-madd .v-pan{clip-path:inset(0 round 20px)}
  .st-madd .v-gal figure{position:absolute;inset:0;margin:0;transform:translateX(calc(var(--o)*82%)) scale(calc(1 - var(--a)*.15));transform-origin:50% 100%;opacity:calc(2.3 - var(--a));transition:transform .7s cubic-bezier(.3,1.2,.45,1),opacity .4s;pointer-events:none}
  .st-madd .v-gal.drag figure{transition:none}
  .st-madd .v-gal img{display:block;width:100%;height:100%;object-fit:cover;border-radius:14px;pointer-events:none}
  .st-madd .v-gal img+img{position:absolute;top:calc(100% + 5px);left:0;transform:scaleY(-1);-webkit-mask:linear-gradient(0deg,rgba(0,0,0,.42),transparent 34%);mask:linear-gradient(0deg,rgba(0,0,0,.42),transparent 34%)}
  .st-madd .v-nav{position:relative;display:flex;justify-content:center;align-items:center;gap:14px;direction:ltr;z-index:30}
  .st-madd .v-nav button{width:48px;height:48px;border:1px solid var(--hl);border-radius:50%;background:var(--card);color:var(--ink);cursor:pointer;display:grid;place-items:center}
  .st-madd .v-nav button[disabled]{opacity:.4;cursor:default}
  .st-madd .v-nav svg{width:20px;height:20px}.st-madd .v-nav span{min-width:64px;text-align:center;color:var(--ink);font-size:15px}
  /* closing */
  .wi.wi.st-madd .v-end{min-height:100svh;margin-top:calc(112svh*var(--gp,1));display:flex;flex-direction:column;align-items:center;padding:8svh 20px 0;background:none;box-sizing:border-box;text-align:center;touch-action:manipulation}
  .wi.in-frame.in-frame.st-madd .v-end{min-height:588px;margin-top:calc(640px*var(--gp,1));padding-top:46px}
  .wi.st-madd .v-end .wrap{padding:0}
  .wi.st-madd .v-end .sc{font-family:var(--fb);font-size:17.5px;line-height:1.6;margin:0;color:var(--ink)}
  .wi.st-madd .v-end .nm{font-family:var(--fs);font-size:clamp(42px,13.5cqi,80px);line-height:1.3;margin:0;color:var(--ink)}
  .wi.st-madd .v-end .v-at{font-size:16.5px;margin:2px 0 0;color:var(--ink)}
  .wi.st-madd .v-end .by{position:absolute;bottom:max(2.6svh,20px);left:50%;translate:-50% 0;width:max-content;margin:0;font-size:13px;color:var(--ink);padding:5px 16px;border-radius:99px;background:var(--glass)}
  .wi.in-frame.st-madd .v-end .by{bottom:14px}
  @media(prefers-reduced-motion:no-preference){.st-madd .v-tap svg{animation:vTap 1.9s ease-in-out infinite}.wi.wi.st-madd .v-ic.rv{opacity:1;transform:none}.st-madd .v-ic .s{transition:stroke-dashoffset 1.9s cubic-bezier(.5,.1,.3,1) .15s}.st-madd .v-ic.rv:not(.rv-in) .s{stroke-dashoffset:1}.st-madd .v-ic .h{transition:opacity .6s 1.5s,transform .6s cubic-bezier(.3,1.8,.5,1) 1.5s;transform-origin:52px 25px}.st-madd .v-ic.rv:not(.rv-in) .h{opacity:0;transform:scale(.2)}}}
  @media(prefers-reduced-motion:reduce){.st-madd .v-gal figure{transition:none}}
  @keyframes vTap{50%{transform:translateY(3px)}}
  @media(orientation:landscape){@container (min-width:560px){
    W.st-madd .st-hero,W.st-madd .v-end{width:48%;margin-inline-end:auto;justify-content:center;padding:0 3cqi 4svh!important}
    .wi.wi.st-madd :is(.st-hero,.v-end):before{content:"";position:absolute;z-index:-1;top:50%;left:50%;width:100%;height:min(86%,600px);translate:-50% -52%;background:radial-gradient(closest-side,color-mix(in srgb,var(--bg) 88%,transparent) 35%,transparent);pointer-events:none}
    .st-madd .names{font-size:clamp(38px,8.6cqi,150px)}.st-madd .v-tap{position:static;translate:none;margin-top:20px}.wi.st-madd .v-end .nm{font-size:clamp(34px,7.4cqi,120px)}.wi.st-madd .v-end .by{position:static;translate:none;margin-top:22px}}}
  /* on wider screens the veil is a soft column: it fades at its sides too */
  @container (min-width:560px){
    W.st-madd:not(.boxed) section>.wrap{max-width:700px;margin-inline:auto;padding-inline:64px;-webkit-mask:linear-gradient(90deg,transparent,#000 56px calc(100% - 56px),transparent);mask:linear-gradient(90deg,transparent,#000 56px calc(100% - 56px),transparent)}}
  @container (min-width:1000px){
    W.st-madd .v-hl{font-size:23px}W.st-madd .v-dt,W.st-madd .v-end .v-at{font-size:23px}W.st-madd .v-end .sc{font-size:24px}
    W.st-madd:not(.boxed) section[data-s]>.wrap{max-width:900px;padding-inline:80px}W.st-madd:not(.boxed) .v-ic{width:132px;height:84px}
    W.st-madd:not(.boxed) .lx-cd div:not(:first-child) b{font-size:34px}
    W.st-madd [data-s=rsvp] .lx-card{padding:0}
    W.st-madd:not(.boxed) [data-s=letter]>.wrap:has(.v-ph){display:grid;grid-template-columns:320px minmax(0,1fr);gap:0 54px;align-items:center}W.st-madd:not(.boxed) [data-s=letter]>.wrap:has(.v-ph)>.v-ic{grid-column:1/-1}
    W.st-madd [data-s=faq]>.wrap>.v-ic{grid-column:1/-1}W.st-madd .v-ph{margin:0}W.st-madd .v-band{max-width:470px}
    W.st-madd .v-gal{width:320px;margin-bottom:128px}
  }`.replace(/\bW(?=\.)/g, '.wi.wi.wi');
  let done = false;
  function ensureCss() { if (done) return; done = true; const s = document.createElement('style'); s.id = 'waad-madd-css'; s.textContent = CSS; document.head.appendChild(s); }
  const poster = (tpl, small) => `img/art/madd${tpl.va ? '-' + tpl.va : ''}${small ? '-t' : ''}.webp`;
  function vars(tpl) { return { '--poster': `url(${poster(tpl)})`, '--ln3': (tpl.lux || {}).line || '#D9A184', '--shade': tpl.dark ? 'rgba(4,6,28,.8)' : 'rgba(96,44,58,.42)' }; }

  // a shell drawn in one line, over a wave
  const emblem = `<i class="v-ic" data-rv aria-hidden="true"><svg viewBox="0 0 104 66" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path class="s" pathLength="1" d="M45 47C34 40 27 31 28 22c4-3 8-4 11-2 1-6 6-9 13-9s12 3 13 9c3-2 7-1 11 2 1 9-6 18-17 25l1 5H44Z"/><path class="s" pathLength="1" d="M48 46 39 20M52 46V11M56 46l9-26"/><g class="w" stroke-width="1.1"><path class="s" pathLength="1" d="M10 60c7-5 14 5 21 0s14 5 21 0 14 5 21 0 14 5 21 0"/></g><circle class="h" cx="52" cy="52" r="2.6" fill="currentColor" stroke="none"/></svg></i>`;

  function patch(S, c) {
    const { tpl, d, g, esc, nl, fmt, NM, events, photos, cover, T, h } = c;
    if (tpl.st !== 'madd') return;
    ensureCss();
    const { icon, iconFor, nwords, evBtns, pair, day, where } = h;
    const gap = n => `<div class="v-gap" data-sea="${n}" aria-hidden="true"></div>`;
    const print = (src, alt) => `<div class="v-ph" data-rv><img src="${esc(src)}" alt="${alt}" loading="lazy"></div>`;
    const ar = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;
    Object.keys(S).forEach(n => { if (typeof S[n] === 'string' && !/hero|letter|events|band|story|gallery|closing/.test(n)) S[n] = S[n].replace('<div class="wrap">', `<div class="wrap">${emblem}`); });
    if (S.countdown) S.countdown = S.countdown.replace('العدّ التنازلي<', 'باقي على الفرح<');
    const last = events.slice().sort((a, b) => String(a.date || '').localeCompare(String(b.date || ''))).pop() || {}, dt = /^\d{4}-\d\d-\d\d/.test(last.date || '') ? last.date.slice(0, 10).split('-').reverse().join(' . ') : '', lt = last.date ? fmt(last.date, last.time, d.months) : null;
    S.hero = `<header class="lx-hero st-hero" data-d="${esc(dt)}">${g ? `<div class="lx-to" data-rv>إلى ${esc(g.name)}</div>` : ''}<p class="v-hl" data-rv>${esc(d.headline || 'ندعوكم لحضور حفل زفافنا')}</p>
      <div class="names" data-rv role="heading" aria-level="1">${nwords(d, NM, esc, pair ? '&amp;' : '')}</div>${day ? `<p class="v-dt" data-rv="2"><b>${esc(day.day)}، ${esc(day.greg)}</b>${where ? `<br>${esc(where)}` : ''}</p>` : ''}<div class="v-tap" aria-hidden="true"><span>افتحوا الزجاجة</span>${ar('M6 9l6 6 6-6')}</div></header>`;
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

  const HV = .42;
  // the four places of the camera: 0 standing on the beach, 1 over the bottle, 2 over the names in the sand, 3 facing the open sea
  function places(v) {
    const a = v.asp, wide = a > 1.05, names = Math.max(1.2 / (HV * a), 2.05 / HV), p = .98;
    const hero = { x: 0, y: 1.5, z: 8, yaw: 0, pitch: -.1, hv: HV, sx: wide ? -.3 : 0, sy: v.frame ? -.16 : -.1 };
    const bottle = { x: .35, y: wide ? 1.6 : 1.95, z: wide ? 5.9 : 6.4, yaw: 0, pitch: -.56, hv: HV, sx: 0, sy: -.06 };
    const sand = { x: 0, y: names * Math.sin(p), z: .65 + names * Math.cos(p), yaw: 0, pitch: -p, hv: HV, sx: 0, sy: 0 };
    const sea = { x: 0, y: 2.1, z: 6.5, yaw: 0, pitch: -.12, hv: HV, sx: 0, sy: -.16 };
    return [hero, bottle, sand, sea, Object.assign({}, hero, { y: 2.6, pitch: -.27, sy: v.frame ? -.1 : 0 })];
  }
  // everything that depends on how far the story has come (s = 0..4)
  function setAt(S, s, v) {
    const P = places(v), i = Math.min(3, Math.floor(s)), f = s - i, cam = mixp(P[i], P[i + 1], E(f, 0, 1));
    S.cork = E(s, .45, 1.05);
    // the wave waits far out, runs over the sand between 1 and 2, and draws back to show what it wrote
    S.run = s < 1 ? .3 : s < 2 ? (f < .66 ? SC.lerp(.3, 1.15, E(f, .1, .66)) : SC.lerp(1.15, .42, E(f, .66, 1))) : .42;
    S.nm = E(s, 1.6, 1.72);
    S.day = s < 2 ? .18 * E(s, 0, 2) : s < 3 ? SC.lerp(.18, 1, E(f, 0, .8)) : 1 - .35 * E(f, 0, 1);
    return cam;
  }
  const fontOf = wi => (getComputedStyle(wi).getPropertyValue('--fs') || '').split(',')[0].replace(/["']/g, '').trim() || 'Aref Ruqaa';
  const ready = (font, text) => Promise.race([Promise.all([document.fonts.load(`40px "${font}"`, text || 'وعد'), document.fonts.load('500 40px "Cormorant Garamond"', '2027')]), new Promise(r => setTimeout(r, 1800))]).catch(() => {});

  function mount(wi, frame, tpl, scroller) {
    if (tpl.st !== 'madd') return;
    Object.entries(vars(tpl)).forEach(([k, v]) => wi.style.setProperty(k, v));
    const stage = document.createElement('div'); stage.className = 'v-stage'; wi.prepend(stage);
    if (frame) { const x = scroller.clientHeight || 588; stage.style.height = x + 'px'; stage.style.marginBottom = -x + 'px'; }
    const latin = wi.dir === 'ltr', rm = SC.RM(), gaps = [...wi.querySelectorAll('.v-gap')], end = wi.querySelector('.v-end'), hero = wi.querySelector('.st-hero');
    let first = true, last = null, vh = 0, s = 0, sc = null;
    const story = ft => { let x = 0; const step = (to, p) => { x += (to - x) * SC.clamp(p, 0, 1); }; gaps.forEach(g => { const r = g.getBoundingClientRect(); step(+g.dataset.sea, (vh * .74 - (r.top - ft)) / (r.height * .64)); }); if (end) step(4, (vh * 1.5 - (end.getBoundingClientRect().top - ft)) / (vh * 1.36)); return x; };
    gallery(wi, latin ? -1 : 1);
    const text = (wi.querySelector('.names') || wi).textContent.replace(/\s+/g, ' ').replace(/ ?& ?/, ' & ').trim(), font = fontOf(wi), th = W3.theme(tpl);
    ready(font, text).then(() => { if (!stage.isConnected) return; sc = W3.create(stage, {
      theme: th, words: () => W3.words(text, hero ? hero.dataset.d : '', font, latin),
      skip: () => !!(frame || document).querySelector('.op:not(.gone)'),
      tick(S, now, v) {
        const ft = frame ? scroller.getBoundingClientRect().top : 0, t = ft - wi.getBoundingClientRect().top; vh = stage.clientHeight; v.frame = !!frame;
        const d = last == null ? 0 : t - last, snap = first || rm || Math.abs(d) > vh * 1.6, q = story(ft); first = false;
        s = snap ? q : SC.lerp(s, q, .09); if (Math.abs(s - q) < .0006) s = q; if (rm) s = Math.round(s);
        S.cam = setAt(S, s, v); if (d && sc && sc.touch) sc.touch(); last = t;
      }
    }); });
    // a tap on the open stretches: a larger wave
    [hero, end, ...gaps].forEach(e => e && e.addEventListener('click', ev => { if (!ev.target.closest('a,button') && sc && sc.state && !rm) sc.state.joy(); }));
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

  // the «tide» opening
  const OPEN_CSS = `.op-tide .vgl{position:absolute;inset:0;background-position:center;background-size:cover}
  .op-tide .vgl-n{position:absolute;inset:15% 0 auto;text-align:center;font-size:40px;z-index:2}.op-tide.gl3 .vgl-n{opacity:0;translate:0 14px;transition:opacity 1s 1.9s,translate 1.2s 1.9s cubic-bezier(.2,.8,.3,1)}.op-tide.gl3.go .vgl-n{opacity:1;translate:0}
  .op-tide>.to{top:7%}.op-tide>.hint{bottom:9%}
  .op-tide>.to,.op-tide>.hint{width:max-content;max-width:84%;inset-inline:0;margin-inline:auto;padding:7px 20px;border-radius:99px;background:var(--pc);color:var(--pi)!important;box-shadow:0 10px 16px -10px rgba(50,30,20,.5)}
  @media(orientation:landscape){.op-tide .vgl-n{inset:9% 0 auto;font-size:34px}}
  @media(max-height:520px){.op-tide>.to{top:3%}.op-tide>.hint{bottom:3%}}`;
  const scene = (p, o) => ({
    wait: SC.RM() ? 50 : SC.supported() ? 3600 : 700,
    html: `<div class="vgl"></div><div class="vgl-n" style="color:${p.ink}">${o.nm}<small>${o.date || ''}</small></div>`,
    after(d) {
      if (!document.getElementById('waad-tide-css')) { const s = document.createElement('style'); s.id = 'waad-tide-css'; s.textContent = OPEN_CSS; document.head.appendChild(s); }
      const own = o.tpl && o.tpl.lux && o.tpl.lux.beach, tpl = own ? o.tpl : window.WaadTemplates.resolve(o.tpl && o.tpl.dark ? 'maddnight' : 'madd', [], null);
      d.style.setProperty('--pc', p.card); d.style.setProperty('--pi', p.ink);
      const host = d.querySelector('.vgl'), nm = d.querySelector('.vgl-n'); nm.style.color = tpl.p.ink;
      if (!SC.supported()) { host.style.backgroundImage = `url(${poster(tpl)})`; return; } d.classList.add('gl3');
      let t0 = 0; const th = W3.theme(tpl);
      setTimeout(() => { if (!host.isConnected) return; W3.create(host, { theme: th, tick(S, now, v) {
        if (d.classList.contains('go') && !t0) t0 = now; const u = t0 ? (now - t0) * (d.pace || 1) / 1000 : 0, rm = SC.RM(); v.frame = host.clientHeight < 640 && host.clientWidth < 340;
        const P = places(v), near = Object.assign({}, P[1], { sy: -.16 }), m = rm ? 1 : E(u, 1.5, 3.4);
        S.cam = mixp(near, P[0], m); S.cork = rm ? 1 : E(u, 0, 1.4); S.run = .3 + .45 * Math.sin(PI * E(u, .8, 3.4)); S.nm = 0; S.day = 0;
      } }); }, 0);
    }
  });

  window.WaadMadd = { patch, mount, ensureCss, vars, poster, scene };
})();
