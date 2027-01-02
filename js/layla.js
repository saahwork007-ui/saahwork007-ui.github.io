/* Waad — «layla»: the invitation behind the wedding gate (layla3d.js). The guest stands before a flowered gate with the first
   letters of the two names in gold; scrolling walks them in, under the chandeliers, past the tables, up the aisle to the seat of
   the couple, where the names stand inside the ring of roses. Also the «weddinggate» opening: the doors open on the lit hall. */
(function () {
  'use strict';
  const SC = window.WaadScene, L3 = window.WaadLayla3D, E = SC.ease, PI = Math.PI, mixp = (a, b, t) => { const o = {}; for (const k in a) o[k] = SC.lerp(a[k], b[k] == null ? a[k] : b[k], t); return o; };
  const CSS = `
  .wi.wi.st-layla{overflow:clip;--rim:var(--ln3,#D9A184);--hl:color-mix(in srgb,var(--rim) 55%,transparent);--glass:color-mix(in srgb,var(--card) 94%,transparent)}
  .st-layla .y-stage{position:sticky;top:0;height:100vh;height:100lvh;margin-bottom:-100vh;margin-bottom:-100lvh;z-index:0;overflow:hidden;background:var(--bg) var(--poster) 50% 50%/cover no-repeat;pointer-events:none}
  /* the still picture behind the live one, for the moment before it is ready and for devices without WebGL */
  @media(min-aspect-ratio:11/20){.st-layla .y-stage{background:var(--bg)}.st-layla .y-stage:before{content:"";position:absolute;inset:0;margin:auto;aspect-ratio:1/2;background:var(--poster) 50% 50%/100% 100% no-repeat;-webkit-mask:linear-gradient(90deg,transparent,#000 14% 86%,transparent);mask:linear-gradient(90deg,transparent,#000 14% 86%,transparent)}}
  @media(orientation:landscape){.st-layla .y-stage:before{margin:0;inset-inline-end:8%;inset-inline-start:auto}}
  .st-layla .y-stage canvas{opacity:0;transition:opacity .5s}.st-layla .y-stage canvas[data-ready]{opacity:1}
  .st-layla>:not(.y-stage,.mus,.wlang){position:relative;z-index:1}
  .wi.wi.st-layla section{padding:44px 0 30px;background:none}
  .wi.wi.st-layla h2.sc{font-family:var(--fs);font-weight:400;font-size:clamp(30px,9cqi,42px)}
  /* a section: a pearl panel with a double gold line, like the doors, and roses on its top edge */
  .wi.wi.st-layla section:not(.y-free){padding-top:104px}
  .wi.wi.st-layla section:not(.y-free)>.wrap,.wi.wi.st-layla .y-ev{position:relative;width:calc(100% - 36px);box-sizing:border-box;max-width:490px;margin-inline:auto;padding:74px 28px 40px;border:1.500px solid var(--rim);border-radius:18px;background:var(--glass);box-shadow:inset 0 0 0 7px var(--card),inset 0 0 0 8px var(--hl),0 20px 32px -22px var(--shade)}
  .wi.wi.st-layla section:not(.y-free)>.wrap:has(>.y-gap){margin-top:0}
  .st-layla .y-ic{position:absolute;display:block;top:0;left:50%;width:min(84%,340px);aspect-ratio:2.4;transform:translate(-50%,-56%);background:var(--swag) 50% 50%/contain no-repeat;pointer-events:none}
  .wi.wi.st-layla section:has(>.y-gap)>.wrap{margin-top:0}
  .wi.wi.st-layla .lx-card:before,.wi.wi.st-layla .lx-card:after{display:none}
  .wi.st-layla .lx-card{border:0;background:none;box-shadow:none;padding:6px 0 0;margin:0}.wi.st-layla .lx-card .lx-notch{display:none}
  .wi.wi.st-layla .lx-card:has(>.lx-pill){margin-top:30px;padding-top:38px}
  .wi.wi.st-layla .b{border-radius:99px}
  /* hero: the words on the wall above the gate */
  .wi.wi.st-layla .st-hero{min-height:100svh;display:flex;flex-direction:column;justify-content:flex-start;align-items:center;padding:4.2svh 16px 0!important;box-sizing:border-box;background:none;text-align:center;touch-action:manipulation}
  .wi.in-frame.in-frame.st-layla .st-hero{min-height:590px;padding-top:40px!important}
  .st-layla .st-hero .lx-to{margin:0 0 4px;background:var(--glass);border:1px solid var(--rim);border-radius:99px;color:var(--ink)}
  .st-layla .y-hl{margin:0;font-family:var(--fs);font-size:clamp(20px,5.9cqi,27px);line-height:1.7;color:var(--ink)}.st-layla .y-hl b{display:block;font-weight:400;color:var(--ac)}
  .st-layla .names{font-family:var(--fs);font-size:clamp(42px,13cqi,80px);line-height:1.5;margin:.16em 0 -.1em;color:var(--ink)}
  .st-layla .names i{font-style:normal;font-size:.5em;color:var(--ac);padding:0 .18em;vertical-align:.16em}
  .st-layla .y-dt{margin:2px 0 0;font-size:16.5px;line-height:1.55;color:var(--ink)}.st-layla .y-dt b{font-weight:500}.wi.in-frame.st-layla .y-dt{font-size:13.500px}
  .st-layla .y-tap{position:absolute;bottom:max(2.6svh,20px);left:50%;translate:-50% 0;display:flex;align-items:center;gap:8px;width:max-content;padding:6px 18px;border-radius:99px;background:var(--glass);color:var(--ink);font-size:14px;box-shadow:0 8px 16px -8px var(--shade)}
  .wi.in-frame.st-layla .y-tap{bottom:14px}.st-layla .y-tap svg{width:15px;height:15px;color:var(--ac)}
  .st-layla .y-gap{height:calc(180svh*var(--gp,1));touch-action:manipulation}.wi.in-frame.st-layla .y-gap{height:calc(960px*var(--gp,1))}
  .st-layla .y-ph{position:relative;margin:0 auto 26px;padding:7px;max-width:320px;border-radius:999px 999px 16px 16px;background:linear-gradient(150deg,color-mix(in srgb,var(--rim) 45%,#fff),var(--rim) 45%,color-mix(in srgb,var(--rim) 72%,#402010));box-shadow:0 18px 26px -18px var(--shade)}
  .st-layla .y-ph:after{content:"";position:absolute;bottom:-6%;left:50%;width:104%;aspect-ratio:2.4;transform:translateX(-50%);background:var(--swag) 50% 50%/contain no-repeat;pointer-events:none}.st-layla .y-ph{margin-bottom:44px}
  .st-layla .y-ph img{display:block;width:100%;aspect-ratio:4/5;object-fit:cover;border-radius:999px 999px 10px 10px;border:3px solid var(--card);box-sizing:border-box}
  .st-layla .y-band{width:calc(100% - 44px);max-width:470px;margin:0 auto}.st-layla .y-band .y-ph{margin:0}
  /* countdown: four gold rings, each with its stone */
  .wi.wi.st-layla .lx-cd{gap:6px;margin:14px 0 12px;background:none}.wi.wi.st-layla .lx-cd em{display:none}
  .wi.wi.st-layla .lx-cd div{position:relative;isolation:isolate;flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;gap:0;padding:0;border:0;border-radius:0;background:none;box-shadow:none;-webkit-mask:none}
  .wi.wi.st-layla .lx-cd div:before{content:"";position:absolute;z-index:-1;top:0;left:50%;translate:-50% 0;width:94%;max-width:126px;height:auto;aspect-ratio:1/1.14;border:0;opacity:1;background:var(--ht) 50% 50%/contain no-repeat;transform:none}.wi.wi.st-layla .lx-cd div:after{display:none}
  .wi.wi.st-layla .lx-cd b{display:grid;place-items:center;width:100%;max-width:126px;aspect-ratio:1/1.14;padding-top:15%;box-sizing:border-box;font-size:clamp(20px,6.4cqi,30px);line-height:1;font-weight:500;color:var(--ink)}.wi.wi.st-layla .lx-cd span{font-size:13px;margin-top:5px;color:var(--ink)}
  .wi.wi.st-layla h2.y-h{width:max-content;max-width:88%;box-sizing:border-box;margin:0 auto 12px;padding:4px 34px 11px;border-radius:99px;border:1px solid var(--rim);background:var(--glass);box-shadow:0 16px 26px -18px var(--shade)}
  .wi.wi.st-layla section.y-free>.wrap{padding:0}
  .wi.wi.st-layla .y-ev{margin-top:84px;padding:72px 24px 34px}
  .st-layla .y-ev h3{font-family:var(--fs);font-weight:400;font-size:clamp(28px,8.4cqi,36px);margin:4px 0 6px}
  .st-layla .y-ev .sti{display:block;width:44px;height:44px;margin:0 auto 10px;color:var(--ac)}
  .st-layla .y-ev p{margin:4px 0}.st-layla .y-ev p.m{color:var(--mu);font-size:14.5px}
  /* photos: a row of small gates that turn as they pass */
  .st-layla .y-gal{position:relative;width:min(56cqi,270px);aspect-ratio:.74;margin:22px auto 26px;perspective:900px;touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none}
  .st-layla .y-gal figure{position:absolute;inset:0;margin:0;padding:7px;border-radius:999px 999px 14px 14px;background:linear-gradient(150deg,color-mix(in srgb,var(--rim) 45%,#fff),var(--rim) 45%,color-mix(in srgb,var(--rim) 72%,#402010));box-shadow:0 16px 24px -16px var(--shade);transform:translateX(calc(var(--o)*72%)) translateZ(calc(var(--a)*-160px)) rotateY(calc(var(--o)*-34deg));opacity:calc(1.9 - var(--a));transition:transform .7s cubic-bezier(.3,.9,.35,1),opacity .5s;pointer-events:none}
  .st-layla .y-gal.drag figure{transition:none}
  .st-layla .y-gal img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 30%;border-radius:999px 999px 8px 8px;border:3px solid var(--card);box-sizing:border-box;pointer-events:none}
  .wi.wi.st-layla section>.wrap.y-pan{overflow-x:clip;overflow-y:visible}
  .st-layla .y-nav{position:relative;display:flex;justify-content:center;align-items:center;gap:14px;direction:ltr;z-index:30}
  .st-layla .y-nav button{width:48px;height:48px;border:1px solid var(--hl);border-radius:50%;background:var(--card);color:var(--ink);cursor:pointer;display:grid;place-items:center}
  .st-layla .y-nav button[disabled]{opacity:.4;cursor:default}
  .st-layla .y-nav svg{width:20px;height:20px}.st-layla .y-nav span{min-width:64px;text-align:center;color:var(--ink);font-size:15px}
  /* closing */
  .wi.wi.st-layla .y-end{min-height:100svh;margin-top:calc(112svh*var(--gp,1));display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0 20px 8svh;background:none;box-sizing:border-box;text-align:center;touch-action:manipulation}
  .wi.in-frame.in-frame.st-layla .y-end{min-height:588px;margin-top:calc(640px*var(--gp,1));padding:0 20px 50px}
  .wi.st-layla .y-end .wrap{padding:0}
  .wi.st-layla .y-end{--ei:#4A2A22}.wi.st-layla .y-end .wrap{max-width:250px;border:0;background:none}
  .wi.st-layla .y-end .sc{font-family:var(--fb);font-size:15px;line-height:1.5;margin:0 auto;max-width:13em;text-wrap:balance;color:var(--ei)}
  .wi.st-layla .y-end .nm{font-family:var(--fs);font-size:clamp(36px,10.5cqi,54px);line-height:1.5;margin:.2em 0 0;color:var(--ei)}
  .wi.st-layla .y-end .y-at{font-size:15px;line-height:1.5;margin:0;color:var(--ei)}
  .wi.st-layla .y-end .by{position:absolute;bottom:max(2.6svh,20px);left:50%;translate:-50% 0;width:max-content;margin:0;font-size:13px;color:var(--ink);padding:5px 16px;border-radius:99px;background:var(--glass)}
  .wi.in-frame.st-layla .y-end .by{bottom:14px}
  @media(prefers-reduced-motion:no-preference){.st-layla .y-tap svg{animation:kTap 1.9s ease-in-out infinite}.st-layla .y-ic.rv{opacity:1;transform:translate(-50%,-56%);transition:transform .9s cubic-bezier(.3,1.4,.5,1),opacity .6s}.st-layla .y-ic.rv:not(.rv-in){opacity:0;transform:translate(-50%,-40%) scale(.82)}}
  @media(prefers-reduced-motion:reduce){.st-layla .y-gal figure{transition:none}}
  @keyframes kTap{50%{transform:translateY(3px)}}
  @media(orientation:landscape){@container (min-width:560px){
    W.st-layla .st-hero{width:48%;margin-inline-end:auto;justify-content:center;padding:0 3cqi 4svh!important}
    W.st-layla .st-hero:before{content:"";position:absolute;z-index:-1;top:50%;left:50%;width:100%;height:min(90%,640px);translate:-50% -52%;background:radial-gradient(closest-side,color-mix(in srgb,var(--wl) 90%,transparent) 40%,transparent);pointer-events:none}
    .st-layla .names{font-size:clamp(36px,8cqi,132px)}.st-layla .y-hl{font-size:clamp(19px,2.7cqi,40px)}.st-layla .y-tap{position:static;translate:none;margin-top:20px}.wi.st-layla .y-end .wrap{max-width:min(62svh,600px)}.wi.st-layla .y-end .nm{font-size:min(13svh,96px);line-height:1.35}}}
  @container (min-width:1000px){
    W.st-layla .y-dt{font-size:23px}W.st-layla .y-end .y-at{font-size:min(2.700svh,21px)}W.st-layla .y-end .sc{font-size:min(3svh,24px)}
    W.st-layla section:not(.y-free)>.wrap{max-width:860px;padding:84px 78px 54px}
    W.st-layla [data-s=rsvp] .lx-card{padding:0}
    W.st-layla [data-s=letter]>.wrap:has(.y-ph){max-width:980px;display:grid;grid-template-columns:350px 1fr;gap:0 58px;align-items:center;padding:58px 58px 54px}W.st-layla [data-s=letter]>.wrap:has(.y-ph)>.y-ic{grid-column:1/-1}
    W.st-layla [data-s=faq]>.wrap>.y-ic{grid-column:1/-1}W.st-layla .y-ph{margin:0 0 20px}W.st-layla .y-band{max-width:470px}
    W.st-layla [data-s=events]>.wrap{max-width:1000px;align-items:stretch}W.st-layla [data-s=events]>.wrap>.y-h{flex:0 0 auto;margin-inline:30%}
    W.st-layla [data-s=events]>.wrap>.y-ev{flex:0 1 calc(50% - 26px);max-width:450px;min-width:0;margin-inline:0;padding:80px 40px 40px}
    W.st-layla .lx-cd{justify-content:center;gap:22px}W.st-layla .lx-cd div{flex:0 1 126px}W.st-layla .lx-cd b{font-size:38px}W.st-layla .lx-cd span{font-size:16px}
    W.st-layla .y-gal{width:300px}
  }`.replace(/\bW(?=\.)/g, '.wi.wi.wi');
  let done = false;
  function ensureCss() { if (done) return; done = true; const s = document.createElement('style'); s.id = 'waad-layla-css'; s.textContent = CSS; document.head.appendChild(s); }
  const poster = (tpl, small) => `img/art/layla${tpl.va ? '-' + tpl.va : ''}${small ? '-t' : ''}.webp`;
  function vars(tpl) { const L = tpl.lux, q = x => encodeURIComponent(x), c = L.gate.c || {}, g = c.gold || '#E0AE5C'; return { '--poster': `url(${poster(tpl)})`, '--swag': `url(img/art/layla${tpl.va ? '-' + tpl.va : ''}-swag.webp)`, '--wl': tpl.p.bg, '--ln3': L.line || '#D2A35C', '--ht': `url("data:image/svg+xml,${q(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 114'><defs><linearGradient id='a' x2='1' y2='1'><stop offset='0' stop-color='#FFF0CE'/><stop offset='.3' stop-color='${g}'/><stop offset='.55' stop-color='#9A6A2C'/><stop offset='.75' stop-color='${g}'/><stop offset='1' stop-color='#FFF0CE'/></linearGradient></defs><circle cx='50' cy='66' r='43' fill='none' stroke='url(#a)' stroke-width='6'/><g stroke='#8FA6B4' stroke-width='.8' stroke-linejoin='round'><path d='M37 9h26l7 9-20 18-20-18z' fill='#EAF4F8'/><path d='M37 9l5 9 8-9 8 9 5-9M30 18h40M42 18l8 18 8-18' fill='#fff'/></g></svg>`)}")`, '--shade': tpl.dark ? 'rgba(2,16,12,.8)' : 'rgba(90,60,30,.42)' }; }

  // the roses that lie on the top edge of a card (a still of the same flowers as on the gate)
  const emblem = `<i class="y-ic" data-rv aria-hidden="true"></i>`, only = emblem;

  function patch(S, c) {
    const { tpl, d, g, esc, nl, fmt, NM, events, photos, cover, T, h } = c;
    if (tpl.st !== 'layla') return;
    ensureCss();
    const { icon, iconFor, nwords, evBtns, pair, day, where } = h;
    const gap = n => `<div class="y-gap" data-sea="${n}" aria-hidden="true"></div>`;
    const print = (src, alt) => `<div class="y-ph" data-rv><img src="${esc(src)}" alt="${alt}" loading="lazy"></div>`;
    const ar = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;
    Object.keys(S).forEach(n => { if (typeof S[n] === 'string' && !/hero|letter|events|band|story|gallery|closing/.test(n)) S[n] = S[n].replace('<div class="wrap">', `<div class="wrap">${emblem}`); });
    const last = events.slice().sort((a, b) => String(a.date || '').localeCompare(String(b.date || ''))).pop() || {}, dt = /^\d{4}-\d\d-\d\d/.test(last.date || '') ? last.date.slice(0, 10).split('-').reverse().join(' . ') : '', lt = last.date ? fmt(last.date, last.time, d.months) : null;
    const plain = !d.headline || d.headline === 'ندعوكم لحضور حفل زفافنا', lines = plain && (d.occasion || 'wedding') === 'wedding' ? '<b>بكل الحب والفرح</b><span>ندعوكم لمشاركتنا ليلة العمر</span>' : esc(d.headline || 'ندعوكم لحضور حفل زفافنا'), hour = lt && day && lt.greg === day.greg ? ` · <span>الساعة ${esc(lt.time)}</span>` : '';
    S.hero = `<header class="lx-hero st-hero" data-d="${esc(dt)}">${g ? `<div class="lx-to" data-rv>إلى ${esc(g.name)}</div>` : ''}<p class="y-hl" data-rv>${lines}</p>
      <div class="names" data-rv role="heading" aria-level="1">${nwords(d, NM, esc, pair ? '&amp;' : '')}</div>${day ? `<p class="y-dt" data-rv="2"><b>${esc(day.day)}، ${esc(day.greg)}${hour}</b>${where ? `<br>${esc(where)}` : ''}</p>` : ''}<div class="y-tap" aria-hidden="true"><span>المسوا البوابة</span>${ar('M6 9l6 6 6-6')}</div></header>`;
    S.letter = `<section><div class="wrap">${cover ? '' : emblem}${cover ? print(cover, pair ? 'صورة العروسين' : 'صورة') : ''}<div><h2 class="sc" data-rv>${T('letter', esc(d.greeting || 'أحبّاءنا الأعزاء'))}</h2>${d.hosts || d.intro ? `<p class="lead" data-rv="1">${esc(d.hosts || '')} ${esc(d.intro || '')}</p>` : ''}${d.welcome ? `<p class="lead" data-rv="2" data-read>${nl(d.welcome)}</p>` : ''}</div></div></section>`;
    if (S.countdown) S.countdown = S.countdown.replace('<section>', `<section>${gap(1)}`);
    if (events.length) S.events = `<section class="y-free"><div class="wrap"><h2 class="sc y-h" data-rv>${T('events', 'المناسبات')}</h2>${events.map((e, i) => { const x = fmt(e.date, e.time, d.months); return `<article class="y-ev" data-rv="${i % 2}">${only}${icon(iconFor(e.name))}<h3>${esc(e.name)}</h3><p>${esc(x.day)}، ${esc(x.greg)}</p><p class="m">${esc(x.hijri)}</p><p>الساعة ${esc(x.time)}</p><p><b>${esc(e.venue)}</b></p>${e.address ? `<p class="m">${esc(e.address)}</p>` : ''}${evBtns(e)}</article>`; }).join('')}</div></section>`;
    const verse = d.showVerse && d.verse;
    S.band1 = verse ? `<section>${gap(2)}<div class="wrap">${emblem}<p class="lead" data-rv style="font-family:'Amiri',serif;margin:0 auto">﴿ ${esc(d.verse)} ﴾</p></div></section>` : photos[1] ? `<section class="y-free">${gap(2)}<div class="y-band">${print(photos[1], 'صورة')}</div></section>` : '';
    S.band2 = '';
    if (d.story) S.story = `<section>${S.band1 ? '' : gap(2)}<div class="wrap">${emblem}<h2 class="sc" data-rv>${T('story', 'ومن هنا تبدأ حكايتنا')}</h2><p class="lead" data-read>${esc(d.story).replace(/\n/g, '<br>')}</p></div></section>`;
    const gp = photos.slice(verse ? 1 : 2), N = gp.length;
    S.gallery = N ? `<section>${gap(3)}<div class="wrap y-pan">${emblem}<h2 class="sc" data-rv>${T('gallery', 'من قصتنا')}</h2><div class="y-gal" role="group" aria-label="صور">${gp.map((u, i) => `<figure style="--o:${i};--a:${i}"${i ? ' aria-hidden="true"' : ''}><img src="${esc(u)}" alt="صورة ${i + 1}" loading="lazy" draggable="false"></figure>`).join('')}</div>${N > 1 ? `<div class="y-nav"><button type="button" data-go="-1" aria-label="السابق">${ar('M15 5l-7 7 7 7')}</button><span aria-live="polite" dir="ltr">1 / ${N}</span><button type="button" data-go="1" aria-label="التالي">${ar('M9 5l7 7-7 7')}</button></div>` : ''}</div></section>` : '';
    S.closing = `<footer class="lx-close y-end"><div class="wrap"><p class="sc" data-rv>${esc(d.closing || 'نتمنى أن نراكم')}</p><p class="nm" data-rv="1">${NM(d, ' و', esc)}</p>${lt ? `<p class="y-at" data-rv="2">${esc(lt.day)}، ${esc(lt.greg)}<br><span>الساعة ${esc(lt.time)}</span></p>` : ''}</div><p class="by">صُنعت بحب مع <b>وعد</b></p></footer>`;
  }

  // the five places of the camera: 0 before the gate, 1 just inside, 2 under a chandelier, 3 by a table, 4 the couple's seat
  function places(v, dir) {
    const a = v.asp, wide = a > 1.05, need = (w, h, hv) => Math.max(w / (hv * a), h / hv), z4 = L3.KZ;
    const front = wide ? { x: 0, y: 2.42, z: 0, yaw: 0, pitch: .03, dist: need(0, 3.05, .3), hv: .3, sx: -.46 * dir, sy: 0 } : { x: 0, y: 2.4, z: 0, yaw: 0, pitch: .04, dist: need(2.3, v.frame || a > .53 ? 5.75 : 5.25, .3), hv: .3, sx: 0, sy: v.frame || a > .53 ? -.4 : -.35 };
    return [front, { x: 0, y: 2.1, z: -8, yaw: 0, pitch: .02, dist: 7.4, hv: wide ? .42 : .5, sx: 0, sy: 0 }, { x: 0, y: 4.1, z: L3.CH[1], yaw: 0, pitch: -.2, dist: wide ? 5 : 5.6, hv: .42, sx: 0, sy: 0 }, { x: 3.3 * dir, y: 1.1, z: -10.4, yaw: -.72 * dir, pitch: .17, dist: wide ? 4 : 4.4, hv: .42, sx: 0, sy: 0 }, { x: 0, y: 2.26, z: z4, yaw: 0, pitch: 0, dist: need(2.2, 2.75, .42), hv: .42, sx: 0, sy: 0 }];
  }
  // everything that depends on how far the guest has walked (s = 0..4)
  function setAt(S, s, v, dir) { const P = places(v, dir), i = Math.min(3, Math.floor(s)), f = s - i; S.open = S.lit = S.mono = 1; const cam = mixp(P[i], P[i + 1], i === 3 ? E(f, 0, 1) : E(f, .02, .9)); if (i === 0) cam.y += .25 * Math.sin(PI * E(f, .1, .9)); return cam; }
  const fontOf = wi => (getComputedStyle(wi).getPropertyValue('--fs') || '').split(',')[0].replace(/["']/g, '').trim() || 'Gulzar';
  const ready = (font, text) => Promise.race([Promise.all([document.fonts.load(`40px "${font}"`, text || 'وعد'), document.fonts.load(`40px "${font}"`, 'وعد')]), new Promise(r => setTimeout(r, 1800))]).catch(() => {});

  function mount(wi, frame, tpl, scroller) {
    if (tpl.st !== 'layla') return;
    Object.entries(vars(tpl)).forEach(([k, v]) => wi.style.setProperty(k, v));
    const stage = document.createElement('div'); stage.className = 'y-stage'; wi.prepend(stage);
    if (frame) { const x = scroller.clientHeight || 588; stage.style.height = x + 'px'; stage.style.marginBottom = -x + 'px'; }
    const latin = wi.dir === 'ltr', dir = latin ? -1 : 1, rm = SC.RM(), gaps = [...wi.querySelectorAll('.y-gap')], end = wi.querySelector('.y-end'), hero = wi.querySelector('.st-hero');
    let first = true, last = null, vh = 0, s = 0, sc = null, met = 0;
    const story = ft => { let x = 0; const step = (to, p) => { x += (to - x) * SC.clamp(p, 0, 1); }; gaps.forEach(g => { const r = g.getBoundingClientRect(); step(+g.dataset.sea, (vh * .74 - (r.top - ft)) / (r.height * .64)); }); if (end) step(4, (vh * 1.5 - (end.getBoundingClientRect().top - ft)) / (vh * 1.36)); return x; };
    gallery(wi, dir);
    const text = (wi.querySelector('.names') || wi).textContent.replace(/\s+/g, ' ').replace(/ ?& ?/, ' & ').trim(), font = fontOf(wi), th = L3.theme(tpl);
    ready(font, text).then(() => { if (!stage.isConnected) return; sc = L3.create(stage, {
      theme: th, mono: () => L3.mono(text, font, latin),
      skip: () => !!(frame || document).querySelector('.op:not(.gone)'),
      tick(S, now, v) {
        const ft = frame ? scroller.getBoundingClientRect().top : 0, t = ft - wi.getBoundingClientRect().top; vh = stage.clientHeight; v.frame = !!frame; 
        const d = last == null ? 0 : t - last, snap = first || rm || Math.abs(d) > vh * 1.6, q = story(ft); first = false;
        s = snap ? q : SC.lerp(s, q, .09); if (Math.abs(s - q) < .0006) s = q; if (rm) s = Math.round(s);
        S.cam = setAt(S, s, v, dir); const k = s > 3.93 ? 2 : s > .8 && s < 1.15 ? 1 : 0; if (k && k !== met && !rm && !snap) S.joy(.7); met = k;
        if (d && sc && sc.touch) sc.touch(); last = t;
      }
    }); });
    // a tap on the open stretches: petals fly and the lights flare
    [hero, end, ...gaps].forEach(e => e && e.addEventListener('click', ev => { if (!ev.target.closest('a,button') && sc && sc.state && !rm) sc.state.joy(1); }));
  }

  // the photos: swipe or use the buttons; the next one comes to the front
  function gallery(wi, dir) {
    wi.querySelectorAll('.y-gal').forEach(el => {
      const F = [...el.children], nav = el.nextElementSibling, n = F.length, has = nav && nav.matches('.y-nav'); let i = 0, x0 = null, dx = 0;
      const lay = f => F.forEach((e, j) => { const o = j - i + f, a = Math.min(3, Math.abs(o)); e.style.setProperty('--o', (o < -3 ? -3 : o > 3 ? 3 : o) * -dir); e.style.setProperty('--a', a); e.style.zIndex = 20 - Math.round(a * 5); });
      const show = k => { i = SC.clamp(k, 0, n - 1); lay(0); F.forEach((e, j) => e.toggleAttribute('aria-hidden', j !== i)); if (has) { nav.children[1].textContent = `${i + 1} / ${n}`; nav.children[dir > 0 ? 2 : 0].disabled = !i; nav.children[dir > 0 ? 0 : 2].disabled = i === n - 1; } };
      if (has) nav.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) show(i - b.dataset.go * dir); }); // in Arabic the next one waits on the left
      el.addEventListener('pointerdown', e => { x0 = e.clientX; dx = 0; el.classList.add('drag'); });
      el.addEventListener('pointermove', e => { if (x0 == null) return; dx = e.clientX - x0; lay(-dx * dir / el.clientWidth); });
      const up = e => { if (x0 == null) return; x0 = null; el.classList.remove('drag'); if (e.type === 'pointerup' && Math.abs(dx) < 6) return show(i === n - 1 ? 0 : i + 1); show(Math.abs(dx) > 36 ? i + Math.sign(dx) * dir : i); };
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => el.addEventListener(t, up)); show(0);
    });
  }

  // the «weddinggate» opening
  const OPEN_CSS = `.op-weddinggate .vgl{position:absolute;inset:0;background-position:center;background-size:cover}
  .op-weddinggate .vgl-n{position:absolute;inset:14% 0 auto;text-align:center;font-size:34px}.op-weddinggate.gl3 .vgl-n{width:1px;height:1px;overflow:hidden;clip-path:inset(50%);inset:0}
  .op-weddinggate>.to{top:7%}.op-weddinggate>.hint{bottom:9%}
  .op-weddinggate>.to,.op-weddinggate>.hint{width:max-content;max-width:84%;inset-inline:0;margin-inline:auto;padding:7px 22px;border-radius:99px;background:var(--pc);color:var(--pi)!important;box-shadow:0 10px 16px -10px rgba(60,20,30,.5)}
  @media(max-height:520px){.op-weddinggate>.to{top:3%}.op-weddinggate>.hint{bottom:3%}}`;
  const scene = (p, o) => ({
    wait: SC.RM() ? 50 : SC.supported() ? 4700 : 700,
    html: `<div class="vgl"></div><div class="vgl-n" style="color:${p.ink}">${o.nm}<small>${o.date || ''}</small></div>`,
    after(d) {
      if (!document.getElementById('waad-weddinggate-css')) { const s = document.createElement('style'); s.id = 'waad-weddinggate-css'; s.textContent = OPEN_CSS; document.head.appendChild(s); }
      const own = o.tpl && o.tpl.lux && o.tpl.lux.gate, tpl = own ? o.tpl : window.WaadTemplates.resolve(o.tpl && o.tpl.dark ? 'laylaemerald' : 'layla', [], null);
      d.style.setProperty('--pc', p.card); d.style.setProperty('--pi', p.ink);
      const host = d.querySelector('.vgl'), nm = d.querySelector('.vgl-n .nm'), text = (nm ? nm.textContent : '').replace(/\s+/g, ' ').replace(/ ?& ?/, ' & ').trim(), font = fontOf(nm || d);
      if (!SC.supported()) { host.style.backgroundImage = `url(${poster(tpl)})`; return; } d.classList.add('gl3');
      let t0 = 0; ready(font, text).then(() => { if (!host.isConnected) return; const wi = d.parentNode && d.parentNode.querySelector && d.parentNode.querySelector('.wi'), latin = !!wi && wi.dir === 'ltr', dir = latin ? -1 : 1, th = L3.theme(tpl);
        L3.create(host, { theme: th, mono: () => L3.mono(text, font, latin), tick(S, now, v) {
          if (d.classList.contains('go') && !t0) t0 = now; const u = t0 ? (now - t0) * (d.pace || 1) / 1000 : 0, rm = SC.RM(); v.frame = host.clientHeight < 640 && host.clientWidth < 340;
          const end = setAt(S, 0, v, dir), near = mixp(end, { dist: end.dist * .84, sy: end.sy * .5, y: end.y - .1 }, 1), go = rm ? 0 : 1;
          // the doors stand closed with a line of light between them; they open, the light comes out, then the two letters rise
          S.open = go ? Math.pow(E(u, .1, 2.5), 1.15) : 1; S.lit = go ? .75 + .25 * E(u, .2, 2) : 1; S.mono = go ? E(u, 1.5, 3.1) : 1; S.cam = mixp(near, end, go ? E(u, 1.9, 4.5) : 1); if (go) S.cam.yaw += .03 * Math.sin(now / 2600) * (1 - E(u, 2, 4.4));
          if (u > .5 && !S.was) { S.was = 1; S.joy(1.2); }
        } }); });
    }
  });

  window.WaadLayla = { gallery, fontOf, ready, patch, mount, ensureCss, vars, poster, scene };
})();
