/* Waad — «miqat»: the invitation around a pocket watch (miqat3d.js). It shows the guest's own time at the top; scrolling
   takes it apart, dives into the running movement, puts it together again and leaves the hands at the hour of the wedding.
   Also the «pocketwatch» opening: the crown is pressed and the engraved lid springs open. */
(function () {
  'use strict';
  const SC = window.WaadScene, M3 = window.WaadMiqat3D, E = SC.ease, mixp = (a, b, t) => { const o = {}; for (const k in a) o[k] = SC.lerp(a[k], b[k] == null ? a[k] : b[k], t); return o; };
  const CSS = `
  .wi.wi.st-miqat{overflow:clip;--rim:var(--ln3,#B98A48);--hl:color-mix(in srgb,var(--rim) 55%,transparent);--glass:color-mix(in srgb,var(--card) 96%,transparent)}
  .st-miqat .k-stage{position:sticky;top:0;height:100vh;height:100lvh;margin-bottom:-100vh;margin-bottom:-100lvh;z-index:0;overflow:hidden;background:var(--bg) var(--poster) 50% 50%/cover no-repeat;pointer-events:none}
  /* the still picture behind the live one, for the moment before it is ready and for devices without WebGL */
  @media(min-aspect-ratio:11/20){.st-miqat .k-stage{background:var(--bg)}.st-miqat .k-stage:before{content:"";position:absolute;inset:34px 0 -34px;margin:auto;aspect-ratio:1/2;background:var(--poster) 50% 50%/100% 100% no-repeat;-webkit-mask:linear-gradient(90deg,transparent,#000 14% 86%,transparent);mask:linear-gradient(90deg,transparent,#000 14% 86%,transparent)}}
  @media(orientation:landscape){.st-miqat .k-stage:before{inset:0;margin:0;inset-inline-end:8%;inset-inline-start:auto}}
  .st-miqat .k-stage canvas{opacity:0;transition:opacity .5s}.st-miqat .k-stage canvas[data-ready]{opacity:1}
  .st-miqat>:not(.k-stage,.mus,.wlang){position:relative;z-index:1}
  .wi.wi.st-miqat section{padding:44px 0 30px;background:none}
  .wi.wi.st-miqat h2.sc{font-family:var(--fs);font-weight:400;font-size:clamp(30px,9cqi,42px)}
  /* a section: a watchmaker's certificate, hairline frame inside, a small dial on its upper edge */
  .wi.wi.st-miqat section:not(.k-free)>.wrap,.wi.wi.st-miqat .k-ev{position:relative;width:calc(100% - 36px);box-sizing:border-box;max-width:490px;margin-inline:auto;padding:58px 30px 46px;border-radius:14px;background:var(--glass);box-shadow:0 30px 50px -26px var(--shade),0 2px 6px -2px var(--shade)}
  .wi.wi.st-miqat section:not(.k-free)>.wrap:before,.st-miqat .k-ev:before{content:"";position:absolute;inset:9px;border:1px solid var(--hl);border-radius:8px;pointer-events:none}
  .st-miqat .k-ic{position:absolute;top:-35px;left:50%;translate:-50% 0;width:72px;height:72px;border-radius:50%;background:radial-gradient(circle,var(--card) 62%,transparent 63%),conic-gradient(from 210deg,color-mix(in srgb,var(--rim) 55%,#fff),var(--rim) 18%,color-mix(in srgb,var(--rim) 70%,#3a2410) 34%,color-mix(in srgb,var(--rim) 45%,#fff) 52%,var(--rim) 70%,color-mix(in srgb,var(--rim) 72%,#3a2410) 86%,color-mix(in srgb,var(--rim) 55%,#fff));box-shadow:0 8px 16px -6px var(--shade);z-index:2}
  .st-miqat .k-ic svg{display:block;width:100%;height:100%;color:var(--ink)}.st-miqat .k-ic .mh{color:var(--ac);transform-origin:36px 36px;transform:rotate(var(--mn,0deg))}.st-miqat .k-ic .hh{color:var(--ac);transform-origin:36px 36px;transform:rotate(var(--hr,0deg))}
  .wi.st-miqat .lx-card{border:0;background:none;box-shadow:none;padding:6px 0 0;margin:0}.wi.st-miqat .lx-card .lx-notch{display:none}
  .wi.wi.st-miqat .lx-card:has(>.lx-pill){margin-top:30px;padding-top:38px}
  .wi.wi.st-miqat .b{border-radius:8px}
  /* hero: the words above the watch */
  .wi.wi.st-miqat .st-hero{min-height:100svh;display:flex;flex-direction:column;justify-content:flex-start;align-items:center;padding:5.5svh 20px 0!important;box-sizing:border-box;background:none;text-align:center;touch-action:manipulation}
  .wi.in-frame.in-frame.st-miqat .st-hero{min-height:590px;padding-top:34px!important}
  .st-miqat .st-hero .lx-to{margin:0 0 8px;background:var(--glass);border:1px solid var(--rim);border-radius:8px;color:var(--ink)}
  .st-miqat .k-hl{margin:0;font-size:16.5px;color:var(--ink)}
  .st-miqat .names{font-family:var(--fs);font-size:clamp(46px,15cqi,90px);line-height:1.2;margin:0;color:var(--ink)}
  .st-miqat .names i{font-style:normal;font-size:.5em;color:var(--ac);padding:0 .18em;vertical-align:.16em}
  .st-miqat .k-dt{margin:2px 0 0;font-size:16.5px;line-height:1.55;color:var(--ink)}.st-miqat .k-dt b{font-weight:500}
  .st-miqat .k-tap{position:absolute;bottom:max(2.6svh,20px);left:50%;translate:-50% 0;display:flex;align-items:center;gap:8px;width:max-content;padding:6px 18px;border-radius:99px;background:var(--glass);color:var(--ink);font-size:14px;box-shadow:0 8px 16px -8px var(--shade)}
  .wi.in-frame.st-miqat .k-tap{bottom:14px}.st-miqat .k-tap svg{width:15px;height:15px;color:var(--ac)}
  .st-miqat .k-gap{height:calc(168svh*var(--gp,1));touch-action:manipulation}.wi.in-frame.st-miqat .k-gap{height:calc(900px*var(--gp,1))}
  .st-miqat .k-ph{position:relative;margin:0 0 30px;padding:8px;border-radius:6px;background:linear-gradient(140deg,color-mix(in srgb,var(--rim) 50%,#fff),var(--rim) 45%,color-mix(in srgb,var(--rim) 70%,#3a2410));box-shadow:0 18px 30px -20px var(--shade)}
  .st-miqat .k-ph img{display:block;width:100%;aspect-ratio:4/5;object-fit:cover;border-radius:2px}
  .st-miqat .k-band{width:calc(100% - 44px);max-width:470px;margin:0 auto}.st-miqat .k-band .k-ph{margin:0}
  /* countdown: four small dials, each ring fills with what is left */
  .wi.wi.st-miqat .lx-cd{gap:9px;margin-bottom:8px}.wi.wi.st-miqat .lx-cd em{display:none}
  .wi.wi.st-miqat .lx-cd div{position:relative;flex:1 1 0;min-width:0;max-width:118px;aspect-ratio:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;padding:0;border-radius:50%;background:radial-gradient(circle,var(--card) 56%,transparent 57%),repeating-conic-gradient(from -2deg,var(--ink) 0 4deg,transparent 4deg 30deg) center/100% 100%;-webkit-mask:none;box-shadow:inset 0 0 0 3px var(--card),0 0 0 2px var(--rim),0 0 0 3px color-mix(in srgb,var(--rim) 50%,#3a2410),0 10px 16px -8px var(--shade)}
  .wi.wi.st-miqat .lx-cd div:before{content:"";position:absolute;inset:8.5%;border-radius:50%;background:var(--card);border:1px solid var(--hl)}
  .wi.wi.st-miqat .lx-cd div:after{content:"";position:absolute;bottom:100%;left:50%;width:11px;height:8px;margin:0 0 2px -5.5px;border-radius:3px 3px 0 0;background:repeating-linear-gradient(90deg,var(--rim) 0 2px,color-mix(in srgb,var(--rim) 60%,#3a2410) 2px 3px)}
  .wi.wi.st-miqat .lx-cd b,.wi.wi.st-miqat .lx-cd span{position:relative;z-index:1}
  .wi.wi.st-miqat .lx-cd b{font-size:clamp(20px,6.2cqi,34px);line-height:1.1;font-weight:500}.wi.wi.st-miqat .lx-cd span{font-size:12px}
  .wi.wi.st-miqat h2.k-h{width:max-content;max-width:88%;box-sizing:border-box;margin:0 auto 12px;padding:4px 34px 11px;border-radius:10px;background:var(--glass);box-shadow:0 16px 26px -18px var(--shade)}
  .wi.wi.st-miqat section.k-free>.wrap{padding:0}
  .wi.wi.st-miqat .k-ev{margin-top:54px;padding:52px 24px 38px}
  .st-miqat .k-ev h3{font-family:var(--fs);font-weight:400;font-size:clamp(28px,8.4cqi,36px);margin:4px 0 6px}
  .st-miqat .k-ev .sti{width:42px;height:42px;color:var(--ac)}
  .st-miqat .k-ev p{margin:4px 0}.st-miqat .k-ev p.m{color:var(--mu);font-size:14.5px}
  /* photos turn past like the hand of a clock */
  .st-miqat .k-gal{position:relative;width:min(60cqi,310px);aspect-ratio:4/5;margin:26px auto 30px;touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none}
  .wi.wi.st-miqat .k-pan{clip-path:inset(-60px 0 -60px 0)}
  .st-miqat .k-gal figure{position:absolute;inset:0;margin:0;padding:7px;box-sizing:border-box;border-radius:5px;background:linear-gradient(140deg,color-mix(in srgb,var(--rim) 50%,#fff),var(--rim) 45%,color-mix(in srgb,var(--rim) 70%,#3a2410));box-shadow:0 18px 26px -16px var(--shade);transform-origin:50% 330%;transform:rotate(calc(var(--o)*18deg)) scale(calc(1 - var(--a)*.04));opacity:calc(2.6 - var(--a));transition:transform .75s cubic-bezier(.3,1.5,.45,1),opacity .4s;pointer-events:none}
  .st-miqat .k-gal.drag figure{transition:none}
  .st-miqat .k-gal img{display:block;width:100%;height:100%;object-fit:cover;border-radius:2px;pointer-events:none}
  .st-miqat .k-nav{position:relative;display:flex;justify-content:center;align-items:center;gap:14px;direction:ltr;z-index:30}
  .st-miqat .k-nav button{width:48px;height:48px;border:1px solid var(--hl);border-radius:50%;background:var(--card);box-shadow:0 10px 16px -8px var(--shade);color:var(--ink);cursor:pointer;display:grid;place-items:center}
  .st-miqat .k-nav button[disabled]{opacity:.4;cursor:default}
  .st-miqat .k-nav svg{width:20px;height:20px}.st-miqat .k-nav span{min-width:64px;text-align:center;color:var(--ink);font-size:15px}
  /* closing */
  .wi.wi.st-miqat .k-end{min-height:100svh;margin-top:calc(112svh*var(--gp,1));display:flex;flex-direction:column;align-items:center;padding:7svh 20px 0;background:none;box-sizing:border-box;text-align:center;touch-action:manipulation}
  .wi.in-frame.in-frame.st-miqat .k-end{min-height:588px;margin-top:calc(640px*var(--gp,1));padding-top:46px}
  .wi.st-miqat .k-end .wrap{padding:0}
  .wi.st-miqat .k-end .sc{font-family:var(--fb);font-size:17.5px;line-height:1.6;margin:0;color:var(--ink)}
  .wi.st-miqat .k-end .nm{font-family:var(--fs);font-size:clamp(42px,13.5cqi,80px);line-height:1.3;margin:0;color:var(--ink)}
  .wi.st-miqat .k-end .k-at{font-size:16.5px;margin:2px 0 0;color:var(--ink)}
  .wi.st-miqat .k-end .by{position:absolute;bottom:max(2.6svh,20px);left:50%;translate:-50% 0;width:max-content;margin:0;font-size:13px;color:var(--ink);padding:5px 16px;border-radius:99px;background:var(--glass)}
  .wi.in-frame.st-miqat .k-end .by{bottom:14px}
  @media(prefers-reduced-motion:no-preference){.st-miqat .k-tap svg{animation:kTap 1.9s ease-in-out infinite}.wi.wi.st-miqat .k-ic.rv{opacity:1;transform:none}.st-miqat .k-ic .mh,.st-miqat .k-ic .hh{transition:transform 1.7s cubic-bezier(.3,1.35,.5,1) .15s}.st-miqat .k-ic.rv:not(.rv-in) .mh{transform:rotate(calc(var(--mn) - 320deg))}.st-miqat .k-ic.rv:not(.rv-in) .hh{transform:rotate(calc(var(--hr) - 90deg))}}
  @media(prefers-reduced-motion:reduce){.st-miqat .k-gal figure{transition:none}}
  @keyframes kTap{50%{transform:translateY(3px)}}
  @media(orientation:landscape){@container (min-width:560px){
    W.st-miqat .st-hero,W.st-miqat .k-end{width:48%;margin-inline-end:auto;justify-content:center;padding:0 3cqi 4svh!important}
    .st-miqat .names{font-size:clamp(38px,8.6cqi,150px)}.st-miqat .k-tap{position:static;translate:none;margin-top:20px}.wi.st-miqat .k-end .nm{font-size:clamp(34px,7.4cqi,120px)}.wi.st-miqat .k-end .by{position:static;translate:none;margin-top:22px}}}
  @container (min-width:1000px){
    W.st-miqat .k-hl{font-size:23px}W.st-miqat .k-dt,W.st-miqat .k-end .k-at{font-size:23px}W.st-miqat .k-end .sc{font-size:24px}
    W.st-miqat section:not(.k-free)>.wrap{max-width:860px;padding:72px 78px 64px}W.st-miqat .k-ic{width:88px;height:88px;top:-43px}
    W.st-miqat [data-s=rsvp] .lx-card{padding:0}
    W.st-miqat [data-s=letter]>.wrap:has(.k-ph){max-width:980px;display:grid;grid-template-columns:350px 1fr;gap:0 58px;align-items:center;padding:68px 58px 58px}
    W.st-miqat .k-ph{margin:0}W.st-miqat .k-band{max-width:470px}
    W.st-miqat [data-s=events]>.wrap{max-width:1000px;align-items:stretch}W.st-miqat [data-s=events]>.wrap>.k-h{flex:0 0 auto;margin-inline:30%}
    W.st-miqat [data-s=events]>.wrap>.k-ev{flex:0 1 calc(50% - 26px);max-width:450px;min-width:0;margin-inline:0;padding:66px 40px 50px}
    W.st-miqat .lx-cd{gap:30px}W.st-miqat .lx-cd div{flex:0 1 146px;max-width:146px}W.st-miqat .lx-cd b{font-size:48px}W.st-miqat .lx-cd span{font-size:15px}
    W.st-miqat .k-gal{width:330px}
  }`.replace(/\bW(?=\.)/g, '.wi.wi.wi');
  let done = false;
  function ensureCss() { if (done) return; done = true; const s = document.createElement('style'); s.id = 'waad-miqat-css'; s.textContent = CSS; document.head.appendChild(s); }
  const poster = (tpl, small) => `img/art/miqat${tpl.va ? '-' + tpl.va : ''}${small ? '-t' : ''}.webp`;
  function vars(tpl) { return { '--poster': `url(${poster(tpl)})`, '--ln3': (tpl.lux || {}).line || '#B98A48', '--shade': tpl.dark ? 'rgba(2,5,18,.85)' : 'rgba(70,48,28,.5)' }; }

  // a small dial; its hands stand at h:m
  const face = (h, m) => `<i class="k-ic" data-rv aria-hidden="true" style="--hr:${(h % 12 + m / 60) * 30}deg;--mn:${m * 6}deg"><svg viewBox="0 0 72 72" fill="none" stroke="currentColor" stroke-linecap="round">${Array.from({ length: 12 }, (_, i) => `<path d="M36 ${i % 3 ? 12.6 : 11.6}V${i % 3 ? 14.4 : 16.6}" stroke-width="${i % 3 ? 1.1 : 1.9}" transform="rotate(${i * 30} 36 36)"/>`).join('')}<path class="hh" d="M36 39V24.5" stroke-width="2.9"/><path class="mh" d="M36 40.5V17.5" stroke-width="1.8"/><circle cx="36" cy="36" r="2.6" fill="currentColor" stroke="none"/></svg></i>`;
  const clockOf = s => { const m = /^(\d{1,2}):(\d\d)/.exec(s || ''); return m ? +m[1] * 60 + +m[2] : 1200; };

  function patch(S, c) {
    const { tpl, d, g, esc, nl, fmt, NM, events, photos, cover, T, h } = c;
    if (tpl.st !== 'miqat') return;
    ensureCss();
    const { icon, iconFor, nwords, evBtns, pair, day, where } = h;
    const gap = n => `<div class="k-gap" data-sea="${n}" aria-hidden="true"></div>`;
    const print = (src, alt) => `<div class="k-ph" data-rv><img src="${esc(src)}" alt="${alt}" loading="lazy"></div>`;
    const ar = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;
    // the day moves on from section to section: each small dial is a little later than the one before
    const AT = { countdown: [1, 35], timeline: [4, 10], map: [5, 25] }; let k = 0;
    Object.keys(S).forEach(n => { if (typeof S[n] === 'string' && !/hero|letter|events|band|story|gallery|closing/.test(n)) { const a = AT[n] || [4 + (++k % 4), (k * 25) % 60]; S[n] = S[n].replace('<div class="wrap">', `<div class="wrap">${face(...a)}`); } });
    const last = events.slice().sort((a, b) => String(a.date || '').localeCompare(String(b.date || ''))).pop() || {}, dt = /^\d{4}-\d\d-\d\d/.test(last.date || '') ? last.date.slice(0, 10).split('-').reverse().join(' . ') : '', lt = last.date ? fmt(last.date, last.time, d.months) : null;
    S.hero = `<header class="lx-hero st-hero" data-d="${esc(dt)}" data-t="${clockOf(last.time)}" data-ph="${esc(cover || '')}">${g ? `<div class="lx-to" data-rv>إلى ${esc(g.name)}</div>` : ''}<p class="k-hl" data-rv>${esc(d.headline || 'ندعوكم لحضور حفل زفافنا')}</p>
      <div class="names" data-rv role="heading" aria-level="1">${nwords(d, NM, esc, pair ? '&amp;' : '')}</div>${day ? `<p class="k-dt" data-rv="2"><b>${esc(day.day)}، ${esc(day.greg)}</b>${where ? `<br>${esc(where)}` : ''}</p>` : ''}<div class="k-tap" aria-hidden="true"><span>المسوا الساعة</span>${ar('M6 9l6 6 6-6')}</div></header>`;
    S.letter = `<section><div class="wrap">${face(12, 5)}${cover ? print(cover, pair ? 'صورة العروسين' : 'صورة') : ''}<div><h2 class="sc" data-rv>${T('letter', esc(d.greeting || 'أحبّاءنا الأعزاء'))}</h2>${d.hosts || d.intro ? `<p class="lead" data-rv="1">${esc(d.hosts || '')} ${esc(d.intro || '')}</p>` : ''}${d.welcome ? `<p class="lead" data-rv="2" data-read>${nl(d.welcome)}</p>` : ''}</div></div></section>`;
    if (S.countdown) S.countdown = S.countdown.replace('<section>', `<section>${gap(1)}`);
    if (events.length) S.events = `<section class="k-free"><div class="wrap"><h2 class="sc k-h" data-rv>${T('events', 'المناسبات')}</h2>${events.map((e, i) => { const x = fmt(e.date, e.time, d.months), m = clockOf(e.time); return `<article class="k-ev" data-rv="${i % 2}">${face(Math.floor(m / 60), m % 60)}${icon(iconFor(e.name))}<h3>${esc(e.name)}</h3><p>${esc(x.day)}، ${esc(x.greg)}</p><p class="m">${esc(x.hijri)}</p><p>الساعة ${esc(x.time)}</p><p><b>${esc(e.venue)}</b></p>${e.address ? `<p class="m">${esc(e.address)}</p>` : ''}${evBtns(e)}</article>`; }).join('')}</div></section>`;
    const verse = d.showVerse && d.verse;
    S.band1 = verse ? `<section>${gap(2)}<div class="wrap">${face(3, 15)}<p class="lead" data-rv style="font-family:'Amiri',serif;margin:0 auto">﴿ ${esc(d.verse)} ﴾</p></div></section>` : photos[1] ? `<section class="k-free">${gap(2)}<div class="k-band">${print(photos[1], 'صورة')}</div></section>` : '';
    S.band2 = '';
    if (d.story) S.story = `<section>${S.band1 ? '' : gap(2)}<div class="wrap">${face(3, 50)}<h2 class="sc" data-rv>${T('story', 'ومن هنا تبدأ حكايتنا')}</h2><p class="lead" data-read>${esc(d.story).replace(/\n/g, '<br>')}</p></div></section>`;
    const gp = photos.slice(verse ? 1 : 2), N = gp.length;
    S.gallery = N ? `<section>${gap(3)}<div class="wrap k-pan">${face(6, 45)}<h2 class="sc" data-rv>${T('gallery', 'من قصتنا')}</h2><div class="k-gal" role="group" aria-label="صور">${gp.map((u, i) => `<figure style="--o:${i};--a:${i}"${i ? ' aria-hidden="true"' : ''}><img src="${esc(u)}" alt="صورة ${i + 1}" loading="lazy" draggable="false"></figure>`).join('')}</div>${N > 1 ? `<div class="k-nav"><button type="button" data-go="-1" aria-label="السابق">${ar('M15 5l-7 7 7 7')}</button><span aria-live="polite" dir="ltr">1 / ${N}</span><button type="button" data-go="1" aria-label="التالي">${ar('M9 5l7 7-7 7')}</button></div>` : ''}</div></section>` : '';
    S.closing = `<footer class="lx-close k-end"><div class="wrap"><p class="sc" data-rv>${esc(d.closing || 'نتمنى أن نراكم')}</p><p class="nm" data-rv="1">${NM(d, ' و', esc)}</p>${lt ? `<p class="k-at" data-rv="2">${esc(lt.day)}، ${esc(lt.greg)} · الساعة ${esc(lt.time)}</p>` : ''}</div><p class="by">صُنعت بحب مع <b>وعد</b></p></footer>`;
  }

  // the five places of the camera: 0 the open watch, 1 the parts in the air, 2 inside the movement, 3 and 4 whole again
  function places(v, dir) {
    const low = v.asp > .52 || v.frame, a = v.asp, wide = a > 1.05, tab = !wide && a > .6, hv = .3, need = (w, h) => Math.max(w / (hv * a), h / hv);
    const front = wide ? { x: 0, y: -.46, z: .1, yaw: .22 * dir, pitch: .16, dist: need(0, 2.45), hv, sx: -.47 * dir, sy: 0 } : { x: 0, y: -.52, z: .1, yaw: 0, pitch: .16, dist: tab ? need(1.3, 3.2) : need(1.36, low ? 3.5 : 2.95), hv, sx: 0, sy: tab ? -.33 : low ? -.5 : -.41 };
    const air = wide ? { x: 0, y: -.1, z: 1.75, yaw: -.98 * dir, pitch: -.3, dist: need(2.75, 1.75), hv, sx: 0, sy: 0 } : { x: 0, y: -.5, z: 1.6, yaw: .14 * dir, pitch: -1.02, dist: need(1.42, 2.8), hv, sx: 0, sy: 0 };
    const gears = wide ? { x: 0, y: -.02, z: .15, yaw: .42 * dir, pitch: -.3, dist: need(0, .98), hv, sx: 0, sy: 0 } : { x: .04, y: -.04, z: .15, yaw: .26 * dir, pitch: -.42, dist: need(.97, .97), hv, sx: 0, sy: 0 };
    return [front, air, gears, front, front];
  }
  const LID = [2.3, 3.5, 3.3, 2.3, 2.3];
  // everything that depends on how far the story has come (s = 0..4)
  function setAt(S, s, v, dir) {
    const P = places(v, dir), i = Math.min(3, Math.floor(s)), f = s - i, e = E(f, 0, 1);
    const cam = mixp(P[i], P[i + 1], e); if (i === 2) { cam.dist *= 1 + .16 * Math.sin(Math.PI * e); cam.yaw += .3 * dir * Math.sin(Math.PI * e); } if (i === 3) { cam.dist *= 1 - .2 * Math.sin(Math.PI * e); cam.sy += .2 * Math.sin(Math.PI * e) * (v.asp > 1.05 ? 0 : 1); }
    S.lid = SC.lerp(LID[i], LID[i + 1], e); S.ex = i === 0 ? E(f, .06, 1) : i === 1 ? 1 - .93 * E(f, .25, 1) : i === 2 ? .07 + .4 * Math.sin(Math.PI * SC.clamp(f * 1.12, 0, 1)) - .07 * E(f, .4, .98) : 0; if (S.ex < .002) S.ex = 0;
    S.side = v.asp > 1.05 && dir > 0 ? -1 : 1; S.lift = i === 1 ? E(f, 0, .62) : i === 2 ? 1 - E(f, .12, .72) : 0; return cam;
  }
  const fontOf = wi => (getComputedStyle(wi).getPropertyValue('--fs') || '').split(',')[0].replace(/["']/g, '').trim() || 'Aref Ruqaa';
  const ready = (font, text) => Promise.race([Promise.all([document.fonts.load(`40px "${font}"`, text || 'وعد'), document.fonts.load('700 40px Amiri', '١٢'), document.fonts.load('600 40px "Cormorant Garamond"', 'XII'), document.fonts.load('500 30px Tajawal', '0')]), new Promise(r => setTimeout(r, 1800))]).catch(() => {});
  const faces = (th, text, date, font, latin) => () => ({ lid: M3.lid(text, date, font), dial: M3.dial(th.dial, text, font, latin) });
  const nowMin = () => { const n = new Date(); return n.getHours() * 60 + n.getMinutes() + n.getSeconds() / 60; };
  // the second hand steps four times a second, as a lever watch does
  const secs = rm => { const n = new Date(), x = n.getSeconds() + n.getMilliseconds() / 1000; return rm ? Math.floor(x) : Math.floor(x * 4) / 4 + .25 * E(x * 4 % 1, 0, .5); };

  function mount(wi, frame, tpl, scroller) {
    if (tpl.st !== 'miqat') return;
    Object.entries(vars(tpl)).forEach(([k, v]) => wi.style.setProperty(k, v));
    const stage = document.createElement('div'); stage.className = 'k-stage'; wi.prepend(stage);
    if (frame) { const x = scroller.clientHeight || 588; stage.style.height = x + 'px'; stage.style.marginBottom = -x + 'px'; }
    const latin = wi.dir === 'ltr', dir = latin ? -1 : 1, rm = SC.RM(), gaps = [...wi.querySelectorAll('.k-gap')], end = wi.querySelector('.k-end'), hero = wi.querySelector('.st-hero');
    let cam = null, last = null, vh = 0, s = 0, sc = null, wind = 0, hit = false; const goal = +(hero && hero.dataset.t) || 1200;
    const story = ft => { let x = 0; const step = (to, p) => { x += (to - x) * SC.clamp(p, 0, 1); }; gaps.forEach(g => { const r = g.getBoundingClientRect(); step(+g.dataset.sea, (vh * .74 - (r.top - ft)) / (r.height * .6)); }); if (end) step(4, (vh * 1.5 - (end.getBoundingClientRect().top - ft)) / (vh * 1.36)); return x; };
    gallery(wi, dir);
    const text = (wi.querySelector('.names') || wi).textContent.replace(/\s+/g, ' ').replace(/ ?& ?/, ' & ').trim(), font = fontOf(wi), th = M3.theme(tpl);
    ready(font, text).then(() => { if (!stage.isConnected) return; sc = M3.create(stage, {
      theme: th, faces: faces(th, text, hero ? hero.dataset.d : '', font, latin), photo: hero && hero.dataset.ph,
      skip: () => !!(frame || document).querySelector('.op:not(.gone)'),
      tick(S, now, v) {
        const ft = frame ? scroller.getBoundingClientRect().top : 0, t = ft - wi.getBoundingClientRect().top; vh = stage.clientHeight; v.frame = !!frame;
        const d = last == null ? 0 : t - last, snap = !cam || rm || Math.abs(d) > vh * 1.6, q = story(ft);
        s = snap ? q : SC.lerp(s, q, .1); if (Math.abs(s - q) < .0006) s = q; if (rm) s = Math.round(s);
        const w = setAt(S, s, v, dir); if (s > 1 && s < 3) w.x += .12 * Math.sin(t / vh * .7) * Math.min(1, Math.min(s - 1, 3 - s) * 2); cam = w; S.cam = w;
        // scrolling winds the movement; from 3 to 4 the hands run from now to the hour of the wedding, once round the dial and on
        if (!rm && !snap) wind += d / vh * .5; S.wind += (wind - S.wind) * .08;
        const n = nowMin(), k = SC.ease(s, 3.04, 3.94), far = ((goal - n) % 720 + 720) % 720 + 720; S.tm = n + far * k; S.sec = k > .5 && s > 3.9 ? secs(rm) : secs(rm) + (k > 0 ? far * k * 1.5 : 0);
        if (s > 3.93 && !hit) { hit = true; if (!rm) S.shake(.6); } else if (s < 3.5) hit = false;
        S.press = Math.max(0, S.press - .06); if (d && sc && sc.touch) sc.touch(); last = t;
      }
    }); });
    // a tap on the open stretches winds the crown: the wheels run faster and a little gold dust flies
    [hero, end, ...gaps].forEach(e => e && e.addEventListener('click', ev => { if (!ev.target.closest('a,button') && sc && sc.state && !rm) { sc.state.press = 1; sc.state.shake(1); } }));
  }

  // the photos: swipe or use the buttons; they turn past one notch at a time
  function gallery(wi, dir) {
    wi.querySelectorAll('.k-gal').forEach(el => {
      const F = [...el.children], nav = el.nextElementSibling, n = F.length, has = nav && nav.matches('.k-nav'); let i = 0, x0 = null, dx = 0;
      const lay = f => F.forEach((e, j) => { const o = j - i + f, a = Math.min(3, Math.abs(o)); e.style.setProperty('--o', (o < -3 ? -3 : o > 3 ? 3 : o) * -dir); e.style.setProperty('--a', a); e.style.zIndex = 20 - Math.round(a * 5); });
      const show = k => { i = SC.clamp(k, 0, n - 1); lay(0); F.forEach((e, j) => e.toggleAttribute('aria-hidden', j !== i)); if (has) { nav.children[1].textContent = `${i + 1} / ${n}`; nav.children[dir > 0 ? 2 : 0].disabled = !i; nav.children[dir > 0 ? 0 : 2].disabled = i === n - 1; } };
      if (has) nav.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) show(i - b.dataset.go * dir); }); // in Arabic the next one waits on the left
      el.addEventListener('pointerdown', e => { x0 = e.clientX; dx = 0; el.classList.add('drag'); });
      el.addEventListener('pointermove', e => { if (x0 == null) return; dx = e.clientX - x0; lay(-dx * dir / el.clientWidth); });
      const up = e => { if (x0 == null) return; x0 = null; el.classList.remove('drag'); if (e.type === 'pointerup' && Math.abs(dx) < 6) return show(i === n - 1 ? 0 : i + 1); show(Math.abs(dx) > 36 ? i + Math.sign(dx) * dir : i); };
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => el.addEventListener(t, up)); show(0);
    });
  }

  // the «pocketwatch» opening
  const OPEN_CSS = `.op-pocketwatch .kgl{position:absolute;inset:0;background-position:center;background-size:cover}
  .op-pocketwatch .kgl-n{position:absolute;inset:14% 0 auto;text-align:center;font-size:34px}.op-pocketwatch.gl3 .kgl-n{width:1px;height:1px;overflow:hidden;clip-path:inset(50%);inset:0}
  .op-pocketwatch>.to{top:7%}.op-pocketwatch>.hint{bottom:9%}
  .op-pocketwatch>.to,.op-pocketwatch>.hint{width:max-content;max-width:84%;inset-inline:0;margin-inline:auto;padding:7px 20px;border-radius:99px;background:var(--pc);color:var(--pi)!important;box-shadow:0 10px 16px -10px rgba(50,30,20,.5)}
  @media(max-height:520px){.op-pocketwatch>.to{top:3%}.op-pocketwatch>.hint{bottom:3%}}`;
  const scene = (p, o) => ({
    wait: SC.RM() ? 50 : SC.supported() ? 3500 : 700,
    html: `<div class="kgl"></div><div class="kgl-n" style="color:${p.ink}">${o.nm}<small>${o.date || ''}</small></div>`,
    after(d) {
      if (!document.getElementById('waad-pocketwatch-css')) { const s = document.createElement('style'); s.id = 'waad-pocketwatch-css'; s.textContent = OPEN_CSS; document.head.appendChild(s); }
      d.style.setProperty('--pc', p.card); d.style.setProperty('--pi', p.ink);
      const own = o.tpl && o.tpl.lux && o.tpl.lux.watch, tpl = own ? o.tpl : window.WaadTemplates.resolve(o.tpl && o.tpl.dark ? 'miqatnight' : 'miqat', [], null);
      const host = d.querySelector('.kgl'), nm = d.querySelector('.kgl-n .nm'), text = (nm ? nm.textContent : '').replace(/\s+/g, ' ').replace(/ ?& ?/, ' & ').trim(), font = fontOf(nm || d);
      if (!SC.supported()) { host.style.backgroundImage = `url(${poster(tpl)})`; return; } d.classList.add('gl3');
      let t0 = 0; ready(font, text).then(() => { if (!host.isConnected) return; const wi = d.parentNode && d.parentNode.querySelector && d.parentNode.querySelector('.wi'), latin = !!wi && wi.dir === 'ltr', dir = latin ? -1 : 1, th = M3.theme(tpl);
        M3.create(host, { theme: th, faces: faces(th, text, o.date || '', font, latin), photo: o.cover, tick(S, now, v) {
          if (d.classList.contains('go') && !t0) { t0 = now; S.bu = 1; } const u = t0 ? (now - t0) * (d.pace || 1) / 1000 : 0, w = setAt(S, 0, v, dir), wide = v.asp > 1.05, rm = SC.RM(), sway = rm ? 0 : Math.sin(now / 2300);
          const a = Object.assign({}, w, { y: .22, z: 0, yaw: .16 * sway, pitch: .06 + .05 * Math.cos(now / 3100), dist: Math.max((wide ? 1.75 : 2.1) / w.hv, 1.2 / (w.hv * v.asp)), sx: 0, sy: 0 });
          S.cam = mixp(a, w, E(u, .25, 3.2)); S.press = E(u, 0, .22) * (1 - E(u, .4, .8));
          // a spring: quick at first, past its stop, back again
          const q = Math.max(0, u - .3); S.lid = q ? 2.3 * (1 - Math.exp(-q * 2.6) * (Math.cos(q * 4.6) + .35 * Math.sin(q * 4.6))) : 0; if (u > .45 && !S.was) { S.was = 1; S.shake(.8); }
          S.tm = nowMin(); S.sec = secs(rm);
        } }); });
    }
  });

  window.WaadMiqat = { patch, mount, ensureCss, vars, poster, scene };
})();
