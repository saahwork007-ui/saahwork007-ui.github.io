/* Waad — «ahd»: the invitation around a love lock (ahd3d.js). A heart hangs on a bridge at sunset, a name on each half; scrolling
   brings the key, the heart opens on its roses, closes again, the key is thrown in the river, and the two of them stand on the
   bridge in the lights of the evening. Also the «lovelock» opening: two halves close into one heart and the key turns. */
(function () {
  'use strict';
  const SC = window.WaadScene, A3 = window.WaadAhd3D, E = SC.ease, PI = Math.PI, mixp = (a, b, t) => { const o = {}; for (const k in a) o[k] = SC.lerp(a[k], b[k] == null ? a[k] : b[k], t); return o; };
  const CSS = `
  .wi.wi.st-ahd{overflow:clip;--rim:var(--ln3,#D9A184);--hl:color-mix(in srgb,var(--rim) 55%,transparent);--glass:color-mix(in srgb,var(--card) 94%,transparent)}
  .st-ahd .k-stage{position:sticky;top:0;height:100vh;height:100lvh;margin-bottom:-100vh;margin-bottom:-100lvh;z-index:0;overflow:hidden;background:var(--bg) var(--poster) 50% 50%/cover no-repeat;pointer-events:none}
  /* the still picture behind the live one, for the moment before it is ready and for devices without WebGL */
  @media(min-aspect-ratio:11/20){.st-ahd .k-stage{background:var(--bg)}.st-ahd .k-stage:before{content:"";position:absolute;inset:0;margin:auto;aspect-ratio:1/2;background:var(--poster) 50% 50%/100% 100% no-repeat;-webkit-mask:linear-gradient(90deg,transparent,#000 14% 86%,transparent);mask:linear-gradient(90deg,transparent,#000 14% 86%,transparent)}}
  @media(orientation:landscape){.st-ahd .k-stage:before{margin:0;inset-inline-end:8%;inset-inline-start:auto}}
  .st-ahd .k-stage canvas{opacity:0;transition:opacity .5s}.st-ahd .k-stage canvas[data-ready]{opacity:1}
  .st-ahd>:not(.k-stage,.mus,.wlang){position:relative;z-index:1}
  .wi.wi.st-ahd section{padding:44px 0 30px;background:none}
  .wi.wi.st-ahd h2.sc{font-family:var(--fs);font-weight:400;font-size:clamp(30px,9cqi,42px)}
  /* a section: a padlock, its shackle standing above the card and a keyhole at the top of the card */
  .wi.wi.st-ahd section:not(.k-free){padding-top:104px}
  .wi.wi.st-ahd section:not(.k-free)>.wrap,.wi.wi.st-ahd .k-ev{position:relative;isolation:isolate;width:calc(100% - 36px);box-sizing:border-box;max-width:490px;margin-inline:auto;padding:26px 28px 46px;border:1px solid var(--rim);border-radius:34px;background:var(--glass);box-shadow:inset 0 0 0 5px var(--card),inset 0 0 0 6px var(--hl),0 18px 30px -22px var(--shade)}
  .wi.wi.st-ahd section:not(.k-free)>.wrap:has(>.k-gap){margin-top:0}
  .st-ahd .k-ic{position:relative;display:block;width:46px;height:46px;margin:0 auto 14px;color:var(--ac)}.st-ahd .k-ic svg{position:absolute;overflow:visible}
  .wi.wi.st-ahd .k-ic svg.sh{z-index:-2;max-width:none;width:132px;height:84px;left:50%;margin-left:-66px;bottom:calc(100% + 18px)}.wi.wi.st-ahd .k-ic svg.kh{inset:0;width:100%;height:100%}
  .wi.wi.st-ahd .lx-card:before,.wi.wi.st-ahd .lx-card:after{display:none}
  .wi.st-ahd .lx-card{border:0;background:none;box-shadow:none;padding:6px 0 0;margin:0}.wi.st-ahd .lx-card .lx-notch{display:none}
  .wi.wi.st-ahd .lx-card:has(>.lx-pill){margin-top:30px;padding-top:38px}
  .wi.wi.st-ahd .b{border-radius:99px}
  /* hero: the words in the sky above the lock */
  .wi.wi.st-ahd .st-hero{min-height:100svh;display:flex;flex-direction:column;justify-content:flex-start;align-items:center;padding:7svh 20px 0!important;box-sizing:border-box;background:none;text-align:center;touch-action:manipulation}
  .wi.in-frame.in-frame.st-ahd .st-hero{min-height:590px;padding-top:40px!important}
  .st-ahd .st-hero .lx-to{margin:0 0 12px;background:var(--glass);border:1px solid var(--rim);border-radius:99px;color:var(--ink)}
  .st-ahd .k-hl{margin:0;font-size:16.5px;color:var(--ink)}
  .st-ahd .names{font-family:var(--fs);font-size:clamp(46px,15cqi,90px);line-height:1.25;margin:0;color:var(--ink)}
  .st-ahd .names i{font-style:normal;font-size:.5em;color:var(--ac);padding:0 .18em;vertical-align:.16em}
  .st-ahd .k-dt{margin:2px 0 0;font-size:16.5px;line-height:1.55;color:var(--ink)}.st-ahd .k-dt b{font-weight:500}
  .st-ahd .k-tap{position:absolute;bottom:max(2.6svh,20px);left:50%;translate:-50% 0;display:flex;align-items:center;gap:8px;width:max-content;padding:6px 18px;border-radius:99px;background:var(--glass);color:var(--ink);font-size:14px;box-shadow:0 8px 16px -8px var(--shade)}
  .wi.in-frame.st-ahd .k-tap{bottom:14px}.st-ahd .k-tap svg{width:15px;height:15px;color:var(--ac)}
  .st-ahd .k-gap{height:calc(180svh*var(--gp,1));touch-action:manipulation}.wi.in-frame.st-ahd .k-gap{height:calc(960px*var(--gp,1))}
  .st-ahd .k-ph{position:relative;margin:0 auto 26px;padding:7px;max-width:330px;border-radius:50% 50% 24px 24px/40% 40% 24px 24px;background:linear-gradient(150deg,color-mix(in srgb,var(--rim) 45%,#fff),var(--rim) 45%,color-mix(in srgb,var(--rim) 72%,#402010));box-shadow:0 18px 26px -18px var(--shade)}
  .st-ahd .k-ph img{display:block;width:100%;aspect-ratio:4/5;object-fit:cover;border-radius:50% 50% 18px 18px/40% 40% 18px 18px;border:3px solid var(--card);box-sizing:border-box}
  .st-ahd .k-band{width:calc(100% - 44px);max-width:470px;margin:0 auto}.st-ahd .k-band .k-ph{margin:0}
  /* countdown: four small hearts */
  .wi.wi.st-ahd .lx-cd{gap:6px;margin:14px 0 12px;background:none}.wi.wi.st-ahd .lx-cd em{display:none}
  .wi.wi.st-ahd .lx-cd div{position:relative;isolation:isolate;flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;gap:0;padding:0;border:0;border-radius:0;background:none;box-shadow:none;-webkit-mask:none}
  .wi.wi.st-ahd .lx-cd div:before{content:"";position:absolute;z-index:-1;top:0;left:50%;translate:-50% 0;width:100%;max-width:126px;height:auto;aspect-ratio:1/.92;border:0;opacity:1;background:var(--ht) 50% 50%/contain no-repeat;transform:none}.wi.wi.st-ahd .lx-cd div:after{display:none}
  .wi.wi.st-ahd .lx-cd b{display:grid;place-items:center;width:100%;max-width:126px;aspect-ratio:1/.92;padding-bottom:9%;box-sizing:border-box;font-size:clamp(20px,6.4cqi,30px);line-height:1;font-weight:500;color:var(--hn)}.wi.wi.st-ahd .lx-cd span{font-size:13px;margin-top:5px;color:var(--ink)}
  .wi.wi.st-ahd h2.k-h{width:max-content;max-width:88%;box-sizing:border-box;margin:0 auto 12px;padding:4px 34px 11px;border-radius:99px;border:1px solid var(--rim);background:var(--glass);box-shadow:0 16px 26px -18px var(--shade)}
  .wi.wi.st-ahd section.k-free>.wrap{padding:0}
  .wi.wi.st-ahd .k-ev{margin-top:96px;padding:24px 24px 38px}
  .st-ahd .k-ev h3{font-family:var(--fs);font-weight:400;font-size:clamp(28px,8.4cqi,36px);margin:4px 0 6px}
  .st-ahd .k-ev .sti{display:block;width:44px;height:44px;margin:0 auto 10px;color:var(--ac)}.wi.wi.st-ahd .k-ev .k-ic{height:0;margin:0 auto}.wi.wi.st-ahd .k-ev .k-ic svg.sh{bottom:16px}
  .st-ahd .k-ev p{margin:4px 0}.st-ahd .k-ev p.m{color:var(--mu);font-size:14.5px}
  /* photos: round lockets in a row, the middle one in front */
  .st-ahd .k-gal{position:relative;width:min(62cqi,300px);aspect-ratio:1;margin:22px auto 26px;touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none}
  .st-ahd .k-gal figure{position:absolute;inset:0;margin:0;padding:7px;border-radius:50%;background:linear-gradient(150deg,color-mix(in srgb,var(--rim) 45%,#fff),var(--rim) 45%,color-mix(in srgb,var(--rim) 72%,#402010));box-shadow:0 16px 24px -16px var(--shade);transform:translateX(calc(var(--o)*74%)) scale(calc(1 - var(--a)*.34)) rotate(calc(var(--o)*9deg));opacity:calc(1.9 - var(--a));transition:transform .7s cubic-bezier(.3,.9,.35,1),opacity .5s;pointer-events:none}
  .st-ahd .k-gal.drag figure{transition:none}
  .st-ahd .k-gal img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 30%;border-radius:50%;border:3px solid var(--card);box-sizing:border-box;pointer-events:none}
  .wi.wi.st-ahd section>.wrap.k-pan{overflow-x:clip;overflow-y:visible}
  .st-ahd .k-nav{position:relative;display:flex;justify-content:center;align-items:center;gap:14px;direction:ltr;z-index:30}
  .st-ahd .k-nav button{width:48px;height:48px;border:1px solid var(--hl);border-radius:50%;background:var(--card);color:var(--ink);cursor:pointer;display:grid;place-items:center}
  .st-ahd .k-nav button[disabled]{opacity:.4;cursor:default}
  .st-ahd .k-nav svg{width:20px;height:20px}.st-ahd .k-nav span{min-width:64px;text-align:center;color:var(--ink);font-size:15px}
  /* closing */
  .wi.wi.st-ahd .k-end{min-height:100svh;margin-top:calc(112svh*var(--gp,1));display:flex;flex-direction:column;align-items:center;padding:8svh 20px 0;background:none;box-sizing:border-box;text-align:center;touch-action:manipulation}
  .wi.in-frame.in-frame.st-ahd .k-end{min-height:588px;margin-top:calc(640px*var(--gp,1));padding-top:46px}
  .wi.st-ahd .k-end .wrap{padding:0}
  .wi.st-ahd .k-end .sc{font-family:var(--fb);font-size:17.5px;line-height:1.6;margin:0;color:var(--ink)}
  .wi.st-ahd .k-end .nm{font-family:var(--fs);font-size:clamp(42px,13.5cqi,80px);line-height:1.3;margin:0;color:var(--ink)}
  .wi.st-ahd .k-end .k-at{font-size:16.5px;margin:2px 0 0;color:var(--ink)}
  .wi.st-ahd .k-end .by{position:absolute;bottom:max(2.6svh,20px);left:50%;translate:-50% 0;width:max-content;margin:0;font-size:13px;color:var(--ink);padding:5px 16px;border-radius:99px;background:var(--glass)}
  .wi.in-frame.st-ahd .k-end .by{bottom:14px}
  @media(prefers-reduced-motion:no-preference){.st-ahd .k-tap svg{animation:kTap 1.9s ease-in-out infinite}.wi.wi.st-ahd .k-ic.rv{opacity:1;transform:none}.st-ahd .k-ic svg.sh{transition:transform .7s cubic-bezier(.5,1.5,.5,1) .35s;transform-origin:88% 100%}.st-ahd .k-ic.rv:not(.rv-in) svg.sh{transform:translateY(-16px) rotate(16deg)}.st-ahd .k-ic svg.kh g{transition:transform .8s cubic-bezier(.4,0,.2,1) .7s;transform-origin:50% 50%}.st-ahd .k-ic.rv:not(.rv-in) svg.kh g{transform:rotate(-90deg)}}
  @media(prefers-reduced-motion:reduce){.st-ahd .k-gal figure{transition:none}}
  @keyframes kTap{50%{transform:translateY(3px)}}
  @media(orientation:landscape){@container (min-width:560px){
    W.st-ahd .st-hero,W.st-ahd .k-end{width:48%;margin-inline-end:auto;justify-content:center;padding:0 3cqi 4svh!important}
    .wi.wi.st-ahd :is(.st-hero,.k-end):before{content:"";position:absolute;z-index:-1;top:50%;left:50%;width:100%;height:min(86%,600px);translate:-50% -52%;background:radial-gradient(closest-side,color-mix(in srgb,var(--bg) 88%,transparent) 35%,transparent);pointer-events:none}
    .st-ahd .names{font-size:clamp(38px,8.6cqi,150px)}.st-ahd .k-tap{position:static;translate:none;margin-top:20px}.wi.st-ahd .k-end .nm{font-size:clamp(34px,7.4cqi,120px)}.wi.st-ahd .k-end .by{position:static;translate:none;margin-top:22px}}}
  @container (min-width:1000px){
    W.st-ahd .k-hl{font-size:23px}W.st-ahd .k-dt,W.st-ahd .k-end .k-at{font-size:23px}W.st-ahd .k-end .sc{font-size:24px}
    W.st-ahd section:not(.k-free)>.wrap{max-width:860px;padding:30px 78px 60px}
    W.st-ahd [data-s=rsvp] .lx-card{padding:0}
    W.st-ahd [data-s=letter]>.wrap:has(.k-ph){max-width:980px;display:grid;grid-template-columns:350px 1fr;gap:0 58px;align-items:center;padding:30px 58px 54px}W.st-ahd [data-s=letter]>.wrap:has(.k-ph)>.k-ic{grid-column:1/-1}
    W.st-ahd [data-s=faq]>.wrap>.k-ic{grid-column:1/-1}W.st-ahd .k-ph{margin:0}W.st-ahd .k-band{max-width:470px}
    W.st-ahd [data-s=events]>.wrap{max-width:1000px;align-items:stretch}W.st-ahd [data-s=events]>.wrap>.k-h{flex:0 0 auto;margin-inline:30%}
    W.st-ahd [data-s=events]>.wrap>.k-ev{flex:0 1 calc(50% - 26px);max-width:450px;min-width:0;margin-inline:0;padding:26px 40px 46px}
    W.st-ahd .lx-cd{justify-content:center;gap:22px}W.st-ahd .lx-cd div{flex:0 1 126px}W.st-ahd .lx-cd b{font-size:38px}W.st-ahd .lx-cd span{font-size:16px}
    W.st-ahd .k-gal{width:340px}
  }`.replace(/\bW(?=\.)/g, '.wi.wi.wi');
  let done = false;
  function ensureCss() { if (done) return; done = true; const s = document.createElement('style'); s.id = 'waad-ahd-css'; s.textContent = CSS; document.head.appendChild(s); }
  const poster = (tpl, small) => `img/art/ahd${tpl.va ? '-' + tpl.va : ''}${small ? '-t' : ''}.webp`;
  const HP = 'M50 88C20 64 4 48 4 28 4 13 15 4 28 4c9 0 17 5 22 14C55 9 63 4 72 4c13 0 24 9 24 24 0 20-16 36-46 60z';
  function vars(tpl) { const L = tpl.lux, e = L.lock.enamel, q = x => encodeURIComponent(x), gold = (L.lock.c || {}).gold || '#E2AE5E'; return { '--poster': `url(${poster(tpl)})`, '--ln3': L.line || '#D2A35C', '--hn': L.lock.ink || '#FFF1DC', '--ht': `url("data:image/svg+xml,${q(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 92'><defs><radialGradient id='a' cx='.4' cy='.25' r='.9'><stop offset='0' stop-color='${e[1]}'/><stop offset='1' stop-color='${e[0]}'/></radialGradient></defs><path d='${HP}' fill='url(#a)' stroke='${gold}' stroke-width='4'/></svg>`)}")`, '--shade': tpl.dark ? 'rgba(4,8,28,.8)' : 'rgba(80,30,44,.42)' }; }

  // the shackle above a card, and the keyhole at its top
  const shackle = `<svg class="sh" viewBox="0 0 132 84" fill="none"><path d="M24 84V52a42 42 0 0 1 84 0v32" stroke="#7F8590" stroke-width="15"/><path d="M24 84V52a42 42 0 0 1 84 0v32" stroke="#C6CAD2" stroke-width="10.500"/><path d="M21.500 84V52a44.500 44.500 0 0 1 50-44" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>`;
  const emblem = `<i class="k-ic" data-rv aria-hidden="true">${shackle}<svg class="kh" viewBox="0 0 46 46" fill="none"><circle cx="23" cy="23" r="21.500" stroke="var(--rim)" stroke-width="1.500"/><circle cx="23" cy="23" r="17.500" stroke="var(--rim)" stroke-width="1" stroke-dasharray="1 3.580" stroke-linecap="round"/><g fill="currentColor"><path d="M23 19.500c-1.500-3.900-7.600-3.500-7.600 1.100 0 3.300 3.600 5 5.700 7.200L19.800 34h6.400l-1.300-6.200c2.100-2.200 5.700-3.900 5.700-7.200 0-4.600-6.100-5-7.600-1.100z"/></g></svg></i>`;
  const only = `<i class="k-ic" data-rv aria-hidden="true">${shackle}</i>`;

  function patch(S, c) {
    const { tpl, d, g, esc, nl, fmt, NM, events, photos, cover, T, h } = c;
    if (tpl.st !== 'ahd') return;
    ensureCss();
    const { icon, iconFor, nwords, evBtns, pair, day, where } = h;
    const gap = n => `<div class="k-gap" data-sea="${n}" aria-hidden="true"></div>`;
    const print = (src, alt) => `<div class="k-ph" data-rv><img src="${esc(src)}" alt="${alt}" loading="lazy"></div>`;
    const ar = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;
    Object.keys(S).forEach(n => { if (typeof S[n] === 'string' && !/hero|letter|events|band|story|gallery|closing/.test(n)) S[n] = S[n].replace('<div class="wrap">', `<div class="wrap">${emblem}`); });
    const last = events.slice().sort((a, b) => String(a.date || '').localeCompare(String(b.date || ''))).pop() || {}, dt = /^\d{4}-\d\d-\d\d/.test(last.date || '') ? last.date.slice(0, 10).split('-').reverse().join(' . ') : '', lt = last.date ? fmt(last.date, last.time, d.months) : null;
    S.hero = `<header class="lx-hero st-hero" data-d="${esc(dt)}">${g ? `<div class="lx-to" data-rv>إلى ${esc(g.name)}</div>` : ''}<p class="k-hl" data-rv>${esc(d.headline || 'ندعوكم لحضور حفل زفافنا')}</p>
      <div class="names" data-rv role="heading" aria-level="1">${nwords(d, NM, esc, pair ? '&amp;' : '')}</div>${day ? `<p class="k-dt" data-rv="2"><b>${esc(day.day)}، ${esc(day.greg)}</b>${where ? `<br>${esc(where)}` : ''}</p>` : ''}<div class="k-tap" aria-hidden="true"><span>المسوا القلب</span>${ar('M6 9l6 6 6-6')}</div></header>`;
    S.letter = `<section><div class="wrap">${emblem}${cover ? print(cover, pair ? 'صورة العروسين' : 'صورة') : ''}<div><h2 class="sc" data-rv>${T('letter', esc(d.greeting || 'أحبّاءنا الأعزاء'))}</h2>${d.hosts || d.intro ? `<p class="lead" data-rv="1">${esc(d.hosts || '')} ${esc(d.intro || '')}</p>` : ''}${d.welcome ? `<p class="lead" data-rv="2" data-read>${nl(d.welcome)}</p>` : ''}</div></div></section>`;
    if (S.countdown) S.countdown = S.countdown.replace('<section>', `<section>${gap(1)}`);
    if (events.length) S.events = `<section class="k-free"><div class="wrap"><h2 class="sc k-h" data-rv>${T('events', 'المناسبات')}</h2>${events.map((e, i) => { const x = fmt(e.date, e.time, d.months); return `<article class="k-ev" data-rv="${i % 2}">${only}${icon(iconFor(e.name))}<h3>${esc(e.name)}</h3><p>${esc(x.day)}، ${esc(x.greg)}</p><p class="m">${esc(x.hijri)}</p><p>الساعة ${esc(x.time)}</p><p><b>${esc(e.venue)}</b></p>${e.address ? `<p class="m">${esc(e.address)}</p>` : ''}${evBtns(e)}</article>`; }).join('')}</div></section>`;
    const verse = d.showVerse && d.verse;
    S.band1 = verse ? `<section>${gap(2)}<div class="wrap">${emblem}<p class="lead" data-rv style="font-family:'Amiri',serif;margin:0 auto">﴿ ${esc(d.verse)} ﴾</p></div></section>` : photos[1] ? `<section class="k-free">${gap(2)}<div class="k-band">${print(photos[1], 'صورة')}</div></section>` : '';
    S.band2 = '';
    if (d.story) S.story = `<section>${S.band1 ? '' : gap(2)}<div class="wrap">${emblem}<h2 class="sc" data-rv>${T('story', 'ومن هنا تبدأ حكايتنا')}</h2><p class="lead" data-read>${esc(d.story).replace(/\n/g, '<br>')}</p></div></section>`;
    const gp = photos.slice(verse ? 1 : 2), N = gp.length;
    S.gallery = N ? `<section>${gap(3)}<div class="wrap k-pan">${emblem}<h2 class="sc" data-rv>${T('gallery', 'من قصتنا')}</h2><div class="k-gal" role="group" aria-label="صور">${gp.map((u, i) => `<figure style="--o:${i};--a:${i}"${i ? ' aria-hidden="true"' : ''}><img src="${esc(u)}" alt="صورة ${i + 1}" loading="lazy" draggable="false"></figure>`).join('')}</div>${N > 1 ? `<div class="k-nav"><button type="button" data-go="-1" aria-label="السابق">${ar('M15 5l-7 7 7 7')}</button><span aria-live="polite" dir="ltr">1 / ${N}</span><button type="button" data-go="1" aria-label="التالي">${ar('M9 5l7 7-7 7')}</button></div>` : ''}</div></section>` : '';
    S.closing = `<footer class="lx-close k-end"><div class="wrap"><p class="sc" data-rv>${esc(d.closing || 'نتمنى أن نراكم')}</p><p class="nm" data-rv="1">${NM(d, ' و', esc)}</p>${lt ? `<p class="k-at" data-rv="2">${esc(lt.day)}، ${esc(lt.greg)} · الساعة ${esc(lt.time)}</p>` : ''}</div><p class="by">صُنعت بحب مع <b>وعد</b></p></footer>`;
  }

  // the five places of the camera: 0 the lock at sunset, 1 the open heart, 2 above the water, 3 the two on the bridge, 4 as 0
  function places(v, dir) {
    const a = v.asp, wide = a > 1.05, hv = .3, need = (w, h) => Math.max(w / (hv * a), h / hv);
    const front = wide ? { x: 0, y: .42, z: 0, yaw: 0, pitch: .16, dist: need(0, 1.62), hv, sx: -.46 * dir, sy: 0 } : { x: 0, y: 0, z: 0, yaw: 0, pitch: v.frame || a > .53 ? .14 : .19, dist: need(1.5, v.frame ? 3.2 : 3.05), hv, sx: 0, sy: v.frame ? -.4 : -.42 };
    return [front, { x: 0, y: .12, z: 0, yaw: .2 * dir, pitch: .2, dist: need(1.72, 1.65), hv, sx: 0, sy: 0 }, { x: 0, y: A3.WY, z: A3.WZ + .3, yaw: 0, pitch: .8, dist: need(5.1, 5.2), hv, sx: 0, sy: 0 }, { x: 7.2, y: .3, z: 3, yaw: -.42, pitch: .05, dist: need(8, wide ? 13.5 : 15), hv, sx: 0, sy: 0 }, front];
  }
  // on the way: over the railing looking down, and high above the bridge coming back
  const OVER = { x: 0, y: -12, z: -20, yaw: 0, pitch: .9, dist: 24 }, BACK = { x: 0, y: -8, z: -40, yaw: 0, pitch: .9, dist: 42 };
  // everything that depends on how far the story has come (s = 0..4)
  function setAt(S, s, v, dir) {
    const P = places(v, dir), i = Math.min(3, Math.floor(s)), f = s - i, via = (a, m, b, p, q, r, t) => { const h = { hv: a.hv, sx: 0, sy: 0 }; return mixp(mixp(a, Object.assign({}, m, h), E(f, p, q)), b, E(f, r, t)); };
    const cam = i === 0 ? mixp(P[0], P[1], E(f, .02, .72)) : i === 1 ? via(P[1], OVER, P[2], .14, .5, .4, .84) : i === 2 ? via(P[2], BACK, P[3], 0, .5, .3, .86) : mixp(P[3], P[4], E(f, 0, 1)); if (i === 0) { const z = Math.sin(PI * E(f, .02, .62)); cam.dist *= 1 - .3 * z; cam.yaw -= .42 * dir * z; }
    const back = i ? 1 : E(f, .54, .74); S.kin = i ? 0 : E(f, .03, .36) - back; S.turn = i ? 0 : E(f, .35, .48) * (1 - back); S.fire = i ? 0 : Math.sin(PI * E(f, .34, .62));
    S.open = i === 0 ? E(f, .5, .92) : i === 1 ? 1 - E(f, .01, .2) : 0; S.bloom = i === 0 ? E(f, .52, 1) : i === 1 ? 1 - E(f, 0, .17) : 0;
    S.fall = i === 0 ? 0 : i === 1 ? SC.clamp((f - .2) / .56, 0, 1) : 1; S.rip = i === 1 ? E(f, .72, 1) : i === 2 ? 1 - E(f, .15, .45) : 0;
    S.day = s < 2 ? 0 : s < 3 ? E(f, .1, .85) : 1 - E(f, .1, .9); S.blur = i === 0 ? 1 : i === 1 ? 1 - E(f, .14, .5) : i === 2 ? .12 * E(f, .3, .8) : SC.lerp(.12, 1, E(f, .2, .9)); S.clear = v.asp > 1.05 ? dir : 0; S.pair = (i === 2 && f > .3) || (i === 3 && f < .86); return cam;
  }
  const fontOf = wi => (getComputedStyle(wi).getPropertyValue('--fs') || '').split(',')[0].replace(/["']/g, '').trim() || 'Aref Ruqaa';
  const ready = (font, text) => Promise.race([Promise.all([document.fonts.load(`40px "${font}"`, text || 'وعد'), document.fonts.load('600 40px "Cormorant Garamond"', '2027')]), new Promise(r => setTimeout(r, 1800))]).catch(() => {});

  function mount(wi, frame, tpl, scroller) {
    if (tpl.st !== 'ahd') return;
    Object.entries(vars(tpl)).forEach(([k, v]) => wi.style.setProperty(k, v));
    const stage = document.createElement('div'); stage.className = 'k-stage'; wi.prepend(stage);
    if (frame) { const x = scroller.clientHeight || 588; stage.style.height = x + 'px'; stage.style.marginBottom = -x + 'px'; }
    const latin = wi.dir === 'ltr', dir = latin ? -1 : 1, rm = SC.RM(), gaps = [...wi.querySelectorAll('.k-gap')], end = wi.querySelector('.k-end'), hero = wi.querySelector('.st-hero');
    let first = true, last = null, vh = 0, s = 0, sc = null, met = 0;
    const story = ft => { let x = 0; const step = (to, p) => { x += (to - x) * SC.clamp(p, 0, 1); }; gaps.forEach(g => { const r = g.getBoundingClientRect(); step(+g.dataset.sea, (vh * .74 - (r.top - ft)) / (r.height * .64)); }); if (end) step(4, (vh * 1.5 - (end.getBoundingClientRect().top - ft)) / (vh * 1.36)); return x; };
    gallery(wi, dir);
    const text = (wi.querySelector('.names') || wi).textContent.replace(/\s+/g, ' ').replace(/ ?& ?/, ' & ').trim(), font = fontOf(wi), th = A3.theme(tpl);
    ready(font, text).then(() => { if (!stage.isConnected) return; sc = A3.create(stage, {
      theme: th, face: () => A3.face(text, hero ? hero.dataset.d : '', font, latin),
      skip: () => !!(frame || document).querySelector('.op:not(.gone)'),
      tick(S, now, v) {
        const ft = frame ? scroller.getBoundingClientRect().top : 0, t = ft - wi.getBoundingClientRect().top; vh = stage.clientHeight; v.frame = !!frame; 
        const d = last == null ? 0 : t - last, snap = first || rm || Math.abs(d) > vh * 1.6, q = story(ft); first = false;
        s = snap ? q : SC.lerp(s, q, .09); if (Math.abs(s - q) < .0006) s = q; if (rm) s = Math.round(s);
        S.cam = setAt(S, s, v, dir); const k = s > 3.93 ? 2 : s > .74 && s < 1.1 ? 1 : 0; if (k && k !== met && !rm && !snap) S.joy(.7); met = k;
        if (d && sc && sc.touch) sc.touch(); last = t;
      }
    }); });
    // a tap on the open stretches: the heart glows and petals fly
    [hero, end, ...gaps].forEach(e => e && e.addEventListener('click', ev => { if (!ev.target.closest('a,button') && sc && sc.state && !rm) sc.state.joy(1); }));
  }

  // the photos: swipe or use the buttons; the lockets slide by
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

  // the «lovelock» opening
  const OPEN_CSS = `.op-lovelock .vgl{position:absolute;inset:0;background-position:center;background-size:cover}
  .op-lovelock .vgl-n{position:absolute;inset:14% 0 auto;text-align:center;font-size:34px}.op-lovelock.gl3 .vgl-n{width:1px;height:1px;overflow:hidden;clip-path:inset(50%);inset:0}
  .op-lovelock>.to{top:7%}.op-lovelock>.hint{bottom:9%}
  .op-lovelock>.to,.op-lovelock>.hint{width:max-content;max-width:84%;inset-inline:0;margin-inline:auto;padding:7px 22px;border-radius:99px;background:var(--pc);color:var(--pi)!important;box-shadow:0 10px 16px -10px rgba(60,20,30,.5)}
  @media(max-height:520px){.op-lovelock>.to{top:3%}.op-lovelock>.hint{bottom:3%}}`;
  const scene = (p, o) => ({
    wait: SC.RM() ? 50 : SC.supported() ? 4700 : 700,
    html: `<div class="vgl"></div><div class="vgl-n" style="color:${p.ink}">${o.nm}<small>${o.date || ''}</small></div>`,
    after(d) {
      if (!document.getElementById('waad-lovelock-css')) { const s = document.createElement('style'); s.id = 'waad-lovelock-css'; s.textContent = OPEN_CSS; document.head.appendChild(s); }
      const own = o.tpl && o.tpl.lux && o.tpl.lux.lock, tpl = own ? o.tpl : window.WaadTemplates.resolve(o.tpl && o.tpl.dark ? 'ahdnight' : 'ahd', [], null);
      d.style.setProperty('--pc', p.card); d.style.setProperty('--pi', p.ink);
      const host = d.querySelector('.vgl'), nm = d.querySelector('.vgl-n .nm'), text = (nm ? nm.textContent : '').replace(/\s+/g, ' ').replace(/ ?& ?/, ' & ').trim(), font = fontOf(nm || d);
      if (!SC.supported()) { host.style.backgroundImage = `url(${poster(tpl)})`; return; } d.classList.add('gl3');
      let t0 = 0; ready(font, text).then(() => { if (!host.isConnected) return; const wi = d.parentNode && d.parentNode.querySelector && d.parentNode.querySelector('.wi'), latin = !!wi && wi.dir === 'ltr', dir = latin ? -1 : 1, th = A3.theme(tpl);
        A3.create(host, { theme: th, face: () => A3.face(text, o.date || '', font, latin), tick(S, now, v) {
          if (d.classList.contains('go') && !t0) t0 = now; const u = t0 ? (now - t0) * (d.pace || 1) / 1000 : 0, rm = SC.RM(); v.frame = host.clientHeight < 640 && host.clientWidth < 340;
          const end = setAt(S, 0, v, dir), P = places(v, dir)[1], go = rm ? 0 : 1;
          // the two halves stand apart with the roses between them; they close into one heart, the key turns and goes back to its ribbon
          S.open = go * (.8 + .035 * Math.sin(now / 900)) * (1 - E(u, .25, 1.5)); S.bloom = go * (1 - E(u, .1, 1.15)); S.kin = E(u, 1.35, 2.45) - E(u, 3.1, 4); S.turn = E(u, 2.4, 2.85) * (1 - E(u, 3.1, 3.7)); S.fire = Math.sin(PI * E(u, 2.5, 3.7)) * 1.1;
          S.cam = mixp(Object.assign({}, P, { yaw: .12 * dir + .05 * Math.sin(now / 2600) }), end, go ? E(u, 2.5, 4.45) : 1); if (u > 1.4 && go) S.cam.dist *= 1 - .24 * Math.sin(PI * E(u, 1.4, 4.2));
          if (u > 0 && !S.was) { S.was = 1; S.joy(.4); } if (u > 2.75 && S.was === 1) { S.was = 2; S.joy(1.2); }
        } }); });
    }
  });

  window.WaadAhd = { patch, mount, ensureCss, vars, poster, scene };
})();
