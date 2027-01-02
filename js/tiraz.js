/* Waad — «tiraz»: the invitation embroidered on linen (tiraz3d.js, tiraz-art.js). The needle of a sewing machine sews the date and a
   heart in close-up, then the camera draws back and the whole card is there: the frame, the two letters, the names, a garden
   pavilion. Scrolling goes forward over the cloth; three more pieces are sewn on the way, and at the end a wreath of roses closes
   round the names. The words of the sections stand on the cloth itself, with no cards. Also the «needle» opening. */
(function () {
  'use strict';
  const SC = window.WaadScene, B3 = window.WaadTiraz3D, AR = window.WaadTirazArt, E = SC.ease, PI = Math.PI, mixp = (a, b, t) => { const o = {}; for (const k in a) o[k] = SC.lerp(a[k], b[k] == null ? a[k] : b[k], t); return o; };
  const CSS = `
  .wi.wi.st-tiraz{overflow:clip;--rim:var(--ln3,#D9A184);--hl:color-mix(in srgb,var(--rim) 55%,transparent);--glass:color-mix(in srgb,var(--card) 94%,transparent)}
  .st-tiraz .tz-stage{position:sticky;top:0;height:100vh;height:100lvh;margin-bottom:-100vh;margin-bottom:-100lvh;z-index:0;overflow:hidden;background:var(--bg) var(--poster) 50% 50%/cover no-repeat;pointer-events:none}
  /* the still picture behind the live one, for the moment before it is ready and for devices without WebGL */
  @media(min-aspect-ratio:11/20){.st-tiraz .tz-stage{background:var(--bg)}.st-tiraz .tz-stage:before{content:"";position:absolute;inset:0;margin:auto;aspect-ratio:1/2;background:var(--poster) 50% 50%/100% 100% no-repeat;-webkit-mask:linear-gradient(90deg,transparent,#000 14% 86%,transparent);mask:linear-gradient(90deg,transparent,#000 14% 86%,transparent)}}
  .st-tiraz .tz-stage canvas{opacity:0;transition:opacity .5s}.st-tiraz .tz-stage canvas[data-ready]{opacity:1}
  .st-tiraz>:not(.tz-stage,.mus,.wlang){position:relative;z-index:1}
  .wi.wi.st-tiraz section{padding:44px 0 30px;background:none}
  .wi.wi.st-tiraz h2.sc{font-family:var(--fs);font-weight:400;font-size:clamp(30px,9cqi,42px)}
  /* the whole hall goes calm while there is something to read */
  .st-tiraz .tz-veil{position:absolute;inset:0;background:var(--bg);opacity:0;z-index:2;pointer-events:none}
  /* a section: only its words */
  .wi.wi.st-tiraz section:not(.tz-free)>.wrap,.wi.wi.st-tiraz .tz-ev{position:relative;width:calc(100% - 36px);box-sizing:border-box;max-width:490px;margin-inline:auto;padding:26px 14px 34px;border:0;background:none;box-shadow:none}
  .wi.wi.st-tiraz :is(section,.tz-end){text-shadow:0 0 12px var(--bg)}.wi.wi.st-tiraz :is(p.m,.lead,.lx-card p){color:var(--ink)}
  .wi.wi.st-tiraz .lx-pill{border:0;background:none;box-shadow:none;color:var(--ac)}
  .wi.wi.st-tiraz .lx-card:before,.wi.wi.st-tiraz .lx-card:after{display:none}
  .wi.st-tiraz .lx-card{border:0;background:none;box-shadow:none;padding:6px 0 0;margin:0}.wi.st-tiraz .lx-card .lx-notch{display:none}
  .wi.wi.st-tiraz .lx-card:has(>.lx-pill){margin-top:30px;padding-top:38px}
  .wi.wi.st-tiraz .b{border-radius:99px}
  /* hero: the words stand in the opening of the arch, the names between them */
  .wi.wi.st-tiraz .st-hero,.wi.wi.st-tiraz .tz-end{position:relative;min-height:100svh;display:flex;flex-direction:column;justify-content:flex-start;align-items:center;padding:23svh 20px 0!important;box-sizing:border-box;background:none;text-align:center;touch-action:manipulation}
  .wi.in-frame.in-frame.st-tiraz .st-hero{min-height:590px;padding-top:58px!important}.wi.in-frame.st-tiraz :is(.tz-hl,.tz-end .sc,.lx-to){font-size:14.500px;line-height:1.4}
  .st-tiraz .st-hero .lx-to{margin:0 0 2px;padding:0;background:none;border:0;box-shadow:none;color:var(--ink);font-weight:500;text-shadow:0 0 4px var(--bg),0 0 12px var(--bg),0 0 22px var(--bg);font-size:16px}
  .st-tiraz .tz-hl,.wi.st-tiraz .tz-end .sc{margin:0;font-family:var(--fb);font-size:18px;line-height:1.6;max-width:min(62cqi,17em);text-wrap:balance;color:var(--ink);font-weight:500;text-shadow:0 0 4px var(--bg),0 0 12px var(--bg),0 0 22px var(--bg)}
  .st-tiraz .names,.wi.st-tiraz .tz-end .nm{position:absolute;top:38.500svh;left:50%;translate:-50% -50%;width:60cqi;max-width:420px;font-family:var(--fs);font-size:clamp(34px,11cqi,66px);line-height:1.25;margin:0;color:var(--ac);transition:opacity .4s}
  .wi.in-frame.st-tiraz :is(.names,.tz-end .nm){top:212px}
  .st-tiraz .names i{font-style:normal;font-size:.5em;padding:0 .18em;vertical-align:.16em}
  .st-tiraz .tz-dt,.wi.st-tiraz .tz-end .tz-at{position:absolute;top:46svh;inset-inline:0;margin:0 auto;max-width:12.5em;text-wrap:balance;font-size:18px;line-height:1.6;color:var(--ink);font-weight:500;text-shadow:0 0 4px var(--bg),0 0 12px var(--bg),0 0 22px var(--bg)}.st-tiraz .tz-dt b{font-weight:500}
  .wi.in-frame.st-tiraz :is(.tz-dt,.tz-end .tz-at){top:292px}
  .st-tiraz .tz-tap{position:absolute;bottom:max(2.6svh,20px);left:50%;translate:-50% 0;display:flex;align-items:center;gap:8px;width:max-content;color:var(--ink);font-weight:500;text-shadow:0 0 4px var(--bg),0 0 12px var(--bg),0 0 22px var(--bg);font-size:14px}
  .wi.in-frame.st-tiraz .tz-tap{bottom:14px}.st-tiraz .tz-tap svg{width:15px;height:15px;color:var(--ac)}
  .st-tiraz .tz-gap{height:calc(180svh*var(--gp,1));touch-action:manipulation}.wi.in-frame.st-tiraz .tz-gap{height:calc(960px*var(--gp,1))}
  .st-tiraz .tz-ph{position:relative;margin:0 auto 26px;padding:11px;max-width:320px;border-radius:18px;background:var(--card);box-shadow:0 14px 24px -16px var(--shade),0 1px 3px var(--shade)}
  .st-tiraz :is(.tz-ph,.tz-gal figure):after{content:"";position:absolute;inset:4px;border:2px dashed var(--rim);border-radius:14px;pointer-events:none}
  .st-tiraz .tz-ph img{display:block;width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:10px;box-sizing:border-box}
  .st-tiraz .tz-band{width:calc(100% - 44px);max-width:470px;margin:0 auto}.st-tiraz .tz-band .tz-ph{margin:0}
  /* countdown: four numbers */
  .wi.wi.st-tiraz .lx-cd{gap:8px;margin:14px 0 12px;background:none;border:0;box-shadow:none}.wi.wi.st-tiraz .lx-cd em{display:none}
  .wi.wi.st-tiraz .lx-cd div{flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 0;border:0;border-radius:0;background:none;box-shadow:none;-webkit-mask:none}.wi.wi.st-tiraz .lx-cd div:is(:before,:after){display:none}
  .wi.wi.st-tiraz .lx-cd div b{font-size:clamp(32px,10.5cqi,46px);line-height:1.1;font-weight:500;color:var(--ac)}.wi.wi.st-tiraz .lx-cd div span{font-size:14px;color:var(--ink)}
  .wi.wi.st-tiraz h2.tz-h{margin:0 auto 6px;padding:0;border:0;background:none;box-shadow:none}
  .wi.wi.st-tiraz section.tz-free>.wrap{padding:0}
  .wi.wi.st-tiraz .tz-ev{margin-top:6px;padding:18px 10px 26px}
  .st-tiraz .tz-ev h3{font-family:var(--fs);font-weight:400;font-size:clamp(28px,8.4cqi,36px);margin:4px 0 6px}
  .st-tiraz .tz-ch{display:block;width:88px;margin:0 auto 4px;overflow:visible}.st-tiraz .tz-ch+p{margin-top:2px}.st-tiraz .tz-ln{display:block;width:1px;height:30px;margin:10px auto 6px;background:linear-gradient(transparent,var(--rim) 25%,var(--rim) 75%,transparent);position:relative}.st-tiraz .tz-ln:after{content:"";position:absolute;top:50%;left:50%;width:8px;height:8px;translate:-50% -50%;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff 10%,#F3E6DA 45%,#C9AE96)}
  .st-tiraz .tz-ev p.d{font-size:19px;color:var(--ink)}
  .st-tiraz .tz-ev p{margin:4px 0}.st-tiraz .tz-ev p.m{color:var(--mu);font-size:14.5px}
  /* photos: arched windows in a row, the middle one in front */
  .st-tiraz .tz-gal{position:relative;width:min(62cqi,300px);aspect-ratio:3/4;margin:22px auto 26px;touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none}
  .st-tiraz .tz-gal figure{position:absolute;inset:0;margin:0;padding:11px;border-radius:18px;background:var(--card);box-shadow:0 16px 24px -16px var(--shade);transform:translateX(calc(var(--o)*74%)) scale(calc(1 - var(--a)*.34)) rotate(calc(var(--o)*9deg));opacity:calc(1.9 - var(--a));transition:transform .7s cubic-bezier(.3,.9,.35,1),opacity .5s;pointer-events:none}
  .st-tiraz .tz-gal.drag figure{transition:none}
  .st-tiraz .tz-gal img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 30%;border-radius:10px;box-sizing:border-box;pointer-events:none}
  .wi.wi.st-tiraz section>.wrap.tz-pan{overflow-x:clip;overflow-y:visible}
  .st-tiraz .tz-nav{position:relative;display:flex;justify-content:center;align-items:center;gap:14px;direction:ltr;z-index:30}
  .st-tiraz .tz-nav button{width:48px;height:48px;border:1px solid var(--hl);border-radius:50%;background:var(--card);color:var(--ink);cursor:pointer;display:grid;place-items:center}
  .st-tiraz .tz-nav button[disabled]{opacity:.4;cursor:default}
  .st-tiraz .tz-nav svg{width:20px;height:20px}.st-tiraz .tz-nav span{min-width:64px;text-align:center;color:var(--ink);font-size:15px}
  /* closing */
  .wi.wi.st-tiraz .tz-end{margin-top:calc(112svh*var(--gp,1))}
  .wi.in-frame.in-frame.st-tiraz .tz-end{min-height:588px;margin-top:calc(640px*var(--gp,1));padding-top:72px!important}
  .wi.st-tiraz .tz-end .wrap{padding:0;position:static}
  /* once the live cloth is up, the words of both cards are sewn on it; the written ones stay for readers */
  .wi.wi.st-tiraz.b3 :is(.lx-to,.tz-hl,.names,.tz-dt,.tz-end .sc,.tz-end .nm,.tz-at){opacity:0!important}
  .wi.st-tiraz .tz-end .by{position:absolute;bottom:max(2.6svh,20px);left:50%;translate:-50% 0;width:max-content;margin:0;color:var(--ink);font-weight:500;text-shadow:0 0 4px var(--bg),0 0 12px var(--bg),0 0 22px var(--bg);font-size:13px}.wi.st-tiraz .tz-end .by a{color:inherit}
  .wi.in-frame.st-tiraz .tz-end .by{bottom:14px}
  @media(prefers-reduced-motion:no-preference){.st-tiraz .tz-tap svg{animation:tzTap 1.9s ease-in-out infinite}}
  @media(prefers-reduced-motion:reduce){.st-tiraz .tz-gal figure{transition:none}}
  @keyframes tzTap{50%{transform:translateY(3px)}}
  @media(max-aspect-ratio:1/2){.wi.wi.wi.st-tiraz:not(.in-frame) :is(.st-hero,.tz-end){padding-top:24svh!important}}
  @media(orientation:landscape) and (min-height:521px){.wi.wi.wi.st-tiraz:not(.in-frame) :is(.st-hero,.tz-end){padding-top:23svh!important}.wi.wi.wi.st-tiraz:not(.in-frame) :is(.tz-hl,.tz-end .sc){max-width:min(46svh,21em)}.wi.wi.wi.st-tiraz:not(.in-frame) :is(.tz-dt,.tz-end .tz-at){max-width:44svh}}
  @media(orientation:landscape) and (max-height:520px){.wi.wi.wi.st-tiraz:not(.in-frame) :is(.tz-hl,.tz-dt,.tz-end .sc,.tz-end .tz-at,.lx-to){font-size:12.500px;line-height:1.35;max-width:48svh;margin-bottom:0}.wi.wi.wi.st-tiraz:not(.in-frame) .tz-tap{display:none}.wi.wi.wi.st-tiraz:not(.in-frame) .names{font-size:30px}}
  @container (min-width:1000px){
    W.st-tiraz .lx-to{font-size:20px}W.st-tiraz :is(.tz-hl,.tz-dt,.tz-end .tz-at,.tz-end .sc){font-size:clamp(18px,2.5svh,28px)}
    W.st-tiraz section:not(.tz-free)>.wrap{max-width:860px;padding:30px 60px 50px}
    W.st-tiraz [data-s=rsvp] .lx-card{padding:0}
    W.st-tiraz [data-s=letter]>.wrap:has(.tz-ph){max-width:980px;display:grid;grid-template-columns:350px 1fr;gap:0 58px;align-items:center;padding:40px 58px 54px}
    W.st-tiraz .tz-ph{margin:0}W.st-tiraz .tz-band{max-width:470px}
    W.st-tiraz [data-s=events]>.wrap{max-width:1000px;align-items:stretch}W.st-tiraz [data-s=events]>.wrap>.tz-h{flex:0 0 auto;margin-inline:30%}
    W.st-tiraz [data-s=events]>.wrap>.tz-ev{flex:0 1 calc(50% - 26px);max-width:450px;min-width:0;margin-inline:0;padding:34px 40px 46px}
    W.st-tiraz .lx-cd{justify-content:center;gap:22px}W.st-tiraz .lx-cd div{flex:0 1 126px}W.st-tiraz .lx-cd div b{font-size:42px}W.st-tiraz .lx-cd div span{font-size:16px}
    W.st-tiraz .tz-gal{width:320px}
  }`.replace(/\bW(?=\.)/g, '.wi.wi.wi');
  let done = false;
  function ensureCss() { if (done) return; done = true; const s = document.createElement('style'); s.id = 'waad-tiraz-css'; s.textContent = CSS; document.head.appendChild(s); }
  const poster = (tpl, small) => `img/art/tiraz${tpl.va ? '-' + tpl.va : ''}${small ? '-t' : ''}.webp`;
  function vars(tpl) { const L = tpl.lux; return { '--poster': `url(${poster(tpl)})`, '--ln3': L.line || '#D2A35C', '--shade': tpl.dark ? 'rgba(4,8,28,.8)' : 'rgba(90,55,30,.42)' }; }

  // three small jewels: the day, the hour, the place — gold lines with pearls
  let uid = 0;
  const jewel = kind => { const g = 'tzg' + (++uid), pr = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${g}p)" stroke="none"/>`, ring = (cx, cy, R, n, r) => Array.from({ length: n }, (_, i) => pr((cx + R * Math.cos(i / n * 2 * PI)).toFixed(1), (cy + R * Math.sin(i / n * 2 * PI)).toFixed(1), r)).join('');
    const art = { day: `<path d="M15 20h34v31a3 3 0 0 1-3 3H18a3 3 0 0 1-3-3zM15 29h34"/><path d="M24 14v10M40 14v10" stroke-width="2.600"/><path d="M32 47.500c-6-4-7.500-6.600-7.500-9 0-4 5.500-4.700 7.500-1 2-3.700 7.500-3 7.500 1 0 2.400-1.500 5-7.500 9z" fill="url(#${g})" stroke="none"/>${pr(24, 13, 2.600)}${pr(40, 13, 2.600)}${pr(15, 54, 1.900)}${pr(49, 54, 1.900)}`,
      hour: `<circle cx="32" cy="34" r="17"/><circle cx="32" cy="34" r="13.500" stroke-width=".8"/><path d="M32 25v9l6 4.500" stroke-width="2.200"/>${ring(32, 34, 20.500, 24, 1.500)}${pr(32, 34, 2)}`,
      place: `<path d="M32 56C21 43 16 36 16 28a16 16 0 0 1 32 0c0 8-5 15-16 28z"/><path d="M25 35v-7a7 7 0 0 1 14 0v7M22.500 35h19M28.500 35v-6.500a3.500 3.500 0 0 1 7 0V35" stroke-width="1.500"/>${pr(32, 10.500, 2.600)}${pr(32, 57, 2.200)}${pr(15.500, 28, 1.700)}${pr(48.500, 28, 1.700)}` }[kind];
    return `<svg class="tz-ch" viewBox="0 6 64 54" fill="none" stroke="url(#${g})" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><defs><linearGradient id="${g}" gradientUnits="userSpaceOnUse" x1="14" y1="12" x2="50" y2="56"><stop stop-color="#E9C88E"/><stop offset=".45" stop-color="#B07A38"/><stop offset=".62" stop-color="#F0D6A2"/><stop offset="1" stop-color="#9A6428"/></linearGradient><radialGradient id="${g}p" cx=".35" cy=".3" r=".8"><stop offset=".1" stop-color="#fff"/><stop offset=".5" stop-color="#F4E8DC"/><stop offset="1" stop-color="#BFA38A"/></radialGradient></defs>${art}</svg>`; };

  function patch(S, c) {
    const { tpl, d, g, esc, nl, fmt, NM, events, photos, cover, T, h } = c;
    if (tpl.st !== 'tiraz') return;
    ensureCss();
    const { nwords, evBtns, pair, day, where } = h;
    const gap = n => `<div class="tz-gap" data-sea="${n}" aria-hidden="true"></div>`;
    const print = (src, alt) => `<div class="tz-ph" data-rv><img src="${esc(src)}" alt="${alt}" loading="lazy"></div>`;
    const ar = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;
    const last = events.slice().sort((a, b) => String(a.date || '').localeCompare(String(b.date || ''))).pop() || {}, dt = /^\d{4}-\d\d-\d\d/.test(last.date || '') ? last.date.slice(0, 10).split('-').reverse().join(' . ') : '', lt = last.date ? fmt(last.date, last.time, d.months) : null;
    const cd = { to: g ? `إلى ${g.name}` : '', hl: d.headline || 'ندعوكم لحضور حفل زفافنا', names: NM(d, '\u0001', x => x).split('\u0001').map(x => x.trim()).filter(Boolean), date: dt.replace(/ /g, ''), at: [day ? `${day.day}، ${day.greg}` : '', where || ''].filter(Boolean), closing: d.closing || 'نتمنى أن نراكم', end: lt ? [`${lt.day}، ${lt.greg}`, `الساعة ${lt.time}`] : [] };
    S.hero = `<header class="lx-hero st-hero" data-card="${esc(JSON.stringify(cd))}">${g ? `<div class="lx-to" data-rv>إلى ${esc(g.name)}</div>` : ''}<p class="tz-hl" data-rv>${esc(d.headline || 'ندعوكم لحضور حفل زفافنا')}</p>
      <div class="names" data-rv role="heading" aria-level="1">${nwords(d, NM, esc, pair ? '&amp;' : '')}</div>${day ? `<p class="tz-dt" data-rv="2"><b>${esc(day.day)}، ${esc(day.greg)}</b>${where ? `<br>${esc(where)}` : ''}</p>` : ''}<div class="tz-tap" aria-hidden="true"><span>المسوا القماش</span>${ar('M6 9l6 6 6-6')}</div></header>`;
    S.letter = `<section><div class="wrap">${cover ? print(cover, pair ? 'صورة العروسين' : 'صورة') : ''}<div><h2 class="sc" data-rv>${T('letter', esc(d.greeting || 'أحبّاءنا الأعزاء'))}</h2>${d.hosts || d.intro ? `<p class="lead" data-rv="1">${esc(d.hosts || '')} ${esc(d.intro || '')}</p>` : ''}${d.welcome ? `<p class="lead" data-rv="2" data-read>${nl(d.welcome)}</p>` : ''}</div></div></section>`;
    if (S.countdown) S.countdown = S.countdown.replace('<section>', `<section>${gap(1)}`);
    if (events.length) S.events = `<section class="tz-free"><div class="wrap"><h2 class="sc tz-h" data-rv>${T('events', 'المناسبات')}</h2>${events.map((e, i) => { const x = fmt(e.date, e.time, d.months); return `<article class="tz-ev" data-rv="${i % 2}"><h3>${esc(e.name)}</h3>${jewel('day')}<p class="d">${esc(x.day)}، ${esc(x.greg)}</p><p class="m">${esc(x.hijri)}</p><i class="tz-ln"></i>${jewel('hour')}<p class="d">الساعة ${esc(x.time)}</p><i class="tz-ln"></i>${jewel('place')}<p class="d"><b>${esc(e.venue)}</b></p>${e.address ? `<p class="m">${esc(e.address)}</p>` : ''}${evBtns(e)}</article>`; }).join('')}</div></section>`;
    const verse = d.showVerse && d.verse;
    S.band1 = verse ? `<section>${gap(2)}<div class="wrap"><p class="lead" data-rv style="font-family:'Amiri',serif;margin:0 auto">﴿ ${esc(d.verse)} ﴾</p></div></section>` : photos[1] ? `<section class="tz-free">${gap(2)}<div class="tz-band">${print(photos[1], 'صورة')}</div></section>` : '';
    S.band2 = '';
    if (d.story) S.story = `<section>${S.band1 ? '' : gap(2)}<div class="wrap"><h2 class="sc" data-rv>${T('story', 'ومن هنا تبدأ حكايتنا')}</h2><p class="lead" data-read>${esc(d.story).replace(/\n/g, '<br>')}</p></div></section>`;
    const gp = photos.slice(verse ? 1 : 2), N = gp.length;
    S.gallery = N ? `<section>${gap(3)}<div class="wrap tz-pan"><h2 class="sc" data-rv>${T('gallery', 'من قصتنا')}</h2><div class="tz-gal" role="group" aria-label="صور">${gp.map((u, i) => `<figure style="--o:${i};--a:${i}"${i ? ' aria-hidden="true"' : ''}><img src="${esc(u)}" alt="صورة ${i + 1}" loading="lazy" draggable="false"></figure>`).join('')}</div>${N > 1 ? `<div class="tz-nav"><button type="button" data-go="-1" aria-label="السابق">${ar('M15 5l-7 7 7 7')}</button><span aria-live="polite" dir="ltr">1 / ${N}</span><button type="button" data-go="1" aria-label="التالي">${ar('M9 5l7 7-7 7')}</button></div>` : ''}</div></section>` : '';
    S.closing = `<footer class="lx-close tz-end"><div class="wrap"><p class="sc" data-rv>${esc(d.closing || 'نتمنى أن نراكم')}</p><p class="nm" data-rv="1">${NM(d, ' و', esc)}</p>${lt ? `<p class="tz-at" data-rv="2">${esc(lt.day)}، ${esc(lt.greg)}<br>الساعة ${esc(lt.time)}</p>` : ''}</div><p class="by">صُنعت بحب مع <b>وعد</b></p></footer>`;
  }

  // the camera: straight above a card; over the pieces on the way it leans forward, and in between it glides low over the cloth
  const HV = .3, above = (S, y, a, h) => ({ x: 0, y: y - .035, d: Math.max((h + .20) / 2, 1.10 / 2 / a) / HV, th: 0, ph: 0, hv: HV }), over = (S, i, a) => ({ x: 0, y: S.YC[i] - .04, d: Math.max(.92 / 2 / a, .50) / HV, th: .66, ph: i % 2 ? .2 : -.2, hv: HV });
  const close = (x, y) => ({ x, y, d: .71, th: .86, ph: .40, hv: HV, sx: 0, sy: -.12 });
  // one prick of the needle for every whole number of f: down, the thread pulled tight, up and on to the next place
  const prick = f => { const k = Math.floor(f), r = f - k; return [k + SC.clamp(r * 2.6, 0, 1), k + E(r, .3, .95), .5 - .5 * Math.cos(r * 2 * PI)]; };
  // how far the way has come: s = 0 at the first card, 1..3 at the three pieces, 4 at the last card
  function setAt(S, s, v, now) {
    const i = Math.min(3, Math.floor(s)), f = s - i, a = v.asp, P = k => k === 0 ? above(S, 0, a, S.H) : k === 4 ? above(S, S.YE, a, S.H) : over(S, k, a), g = i < 3 ? SC.lerp(f, E(f, 0, 1), .5) : E(f, 0, .72), b = Math.sin(PI * g), c = mixp(P(i), P(i + 1), g);
    if (i === 3) { c.th = SC.lerp(.66, .5, E(f, 0, .6)) * (1 - E(f, .6, 1)); c.ph = -.0 + .2 * (1 - E(f, .3, 1)); }
    c.th += b * (i ? .22 : .5); c.d *= 1 - .34 * b * (i === 3 ? .5 : 1); S.mac = .35 * Math.min(1, c.th / .7); S.date = 2; S.mach = null; S.spark = .55 * E(s, 3.86, 4); S.swp = S.E > 0 ? c.y + c.d * HV * (1.5 - 3 * (1 - S.E)) : -9;
    for (let k = 1; k < 5; k++) { const q = SC.RM() ? 1 : k < 4 ? SC.clamp((s - k + .27) / .42, 0, 1) : SC.clamp((s - 3.3) / .5, 0, 1); S.sewn[k] = q; if (SC.RM() || s < k - (k < 4 ? .5 : .85) || s > k + .5) continue;
      const n = k < 4 ? 46 : 60, [w, m, z] = prick(q * n), A = S.point(k, 0, SC.clamp(m / n, 0, 1)); S.sewn[k] = Math.min(1, w / n); if (!A) continue; const u = k < 4 ? Math.max(1 - E(s, k - .42, k - .26), E(s, k + .13, k + .32)) : Math.max(1 - E(s, 3.16, 3.3), E(s, 3.8, 3.92)); if (u > .98) continue;
      const O = S.hold && S.hold.k === k ? S.hold : (S.hold = { k, x: A[0], y: A[1] }); O.x = SC.lerp(O.x, A[0], .35); O.y = SC.lerp(O.y, A[1], .35); S.mach = { x: O.x, y: O.y, z: .13 * (q > 0 && q < 1 ? z : 1), s: c.d * .40, a: 1 - u, up: u * 1.5 }; }
    return c;
  }
  const textsOf = (el, font) => { let c = null; try { c = JSON.parse(el.dataset.card); } catch (e) {} c = c || {}; const L = x => (String(x || '').replace(/[^\p{L}\s]/gu, '').trim()[0] || ''); const el2 = el.closest && el.closest('.wi') || el, tx = q => { const e = el2.querySelector(q); return e ? [...e.childNodes].map(n => n.textContent.trim()).filter(Boolean) : []; }; if (c.names) { c.to = tx('.lx-to').join(' '); c.hl = tx('.tz-hl').join(' ') || c.hl; const a = tx('.tz-dt'), b = tx('.tz-at'), z = tx('.tz-end .sc'); if (a.length) c.at = a; if (b.length) c.end = b; if (z.length) c.closing = z.join(' '); } c.ini = (c.names || []).slice(0, 2).map(L); c.f = font; return c; };
  const pieces = c => ({ card: (H, w) => AR.card(c, H, w), last: (H, w) => AR.last(c, H, w) });
  const fontOf = wi => (getComputedStyle(wi).getPropertyValue('--fs') || '').split(',')[0].replace(/["']/g, '').trim() || 'Aref Ruqaa';
  const ready = (font, c) => { const t = JSON.stringify(c) + '0123456789.&'; return Promise.race([Promise.all([document.fonts.load(`40px "${font}"`, t), document.fonts.load('700 40px "Noto Naskh Arabic"', t), document.fonts.load('400 40px "Amiri"', t)]), new Promise(r => setTimeout(r, 2200))]).catch(() => {}); };

  function mount(wi, frame, tpl, scroller) {
    if (tpl.st !== 'tiraz') return;
    Object.entries(vars(tpl)).forEach(([k, v]) => wi.style.setProperty(k, v));
    const stage = document.createElement('div'); stage.className = 'tz-stage'; wi.prepend(stage); const veil = document.createElement('div'); veil.className = 'tz-veil';
    if (frame) { const x = scroller.clientHeight || 588; stage.style.height = x + 'px'; stage.style.marginBottom = -x + 'px'; }
    const latin = wi.dir === 'ltr', dir = latin ? -1 : 1, rm = SC.RM(), gaps = [...wi.querySelectorAll('.tz-gap')], end = wi.querySelector('.tz-end'), hero = wi.querySelector('.st-hero');
    let first = true, last = null, vh = 0, s = 0, sc = null, met = 0, up = false;
    // the way follows the page from its first line to its last; a piece is sewn while its open stretch goes by, and the last stretch closes the wreath
    const story = ft => { const top = wi.getBoundingClientRect().top, t = ft - top, at = e => e.getBoundingClientRect().top - top, K = [[0, 0]]; gaps.forEach(g => { const n = +g.dataset.sea, y = at(g); K.push([y - vh * .8, n - .3], [y + g.offsetHeight - vh * .3, n + .3]); }); const z = end ? at(end) : wi.offsetHeight - vh; K.push([z - vh * 1.3, 3.2], [z, 4]);
      let a = K[0]; for (let i = 1; i < K.length; i++) { const b = [Math.max(K[i][0], a[0] + 1), Math.max(K[i][1], a[1])]; if (t <= b[0]) return SC.lerp(a[1], b[1], SC.clamp((t - a[0]) / (b[0] - a[0]), 0, 1)); a = b; } return 4; };
    // how much of the view is words: 0 at the open stretches, 1 in a section
    const open = [hero, ...gaps, end].filter(Boolean), words = ft => { let c = 0; open.forEach(g => { const r = g.getBoundingClientRect(), top = r.top - ft - (g === end ? vh : 0); c += Math.max(0, Math.min(r.bottom - ft, vh) - Math.max(top, 0)) / vh; }); return 1 - E(c, .3, .8); };
    gallery(wi, dir);
    const font = fontOf(wi), words0 = textsOf(hero || wi, font), th = B3.theme(tpl);
    ready(font, words0).then(() => { if (!stage.isConnected) return; stage.append(veil); sc = B3.create(stage, {
      theme: th, ...pieces(textsOf(hero || wi, font)),
      skip: () => !!(frame || document).querySelector('.op:not(.gone)'),
      tick(S, now, v) {
        const ft = frame ? scroller.getBoundingClientRect().top : 0, t = ft - wi.getBoundingClientRect().top; vh = stage.clientHeight;
        const d = last == null ? 0 : t - last, snap = first || rm || Math.abs(d) > vh * 1.6, q = story(ft); first = false;
        s = snap ? q : SC.lerp(s, q, .09); if (Math.abs(s - q) < .0006) s = q; if (rm) s = Math.round(s);
        S.cam = setAt(S, s, v, now); const w = words(ft); S.calm = snap ? w : SC.lerp(S.calm, w, .12); veil.style.opacity = (S.calm * .76).toFixed(3); const k = s > 3.97 ? 2 : 0; if (k && k !== met && !rm && !snap) S.joy(1); met = k;
        if (d && sc && sc.touch) sc.touch(); last = t; if (!up) { up = true; requestAnimationFrame(() => wi.classList.add('b3')); }
      }
    }); });
    // a tap on the open stretches: light runs over the threads
    [hero, end, ...gaps].forEach(e => e && e.addEventListener('click', ev => { if (!ev.target.closest('a,button') && sc && sc.state && !rm) sc.state.joy(1); }));
  }

  // the photos: swipe or use the buttons; the pictures slide by
  function gallery(wi, dir) {
    wi.querySelectorAll('.tz-gal').forEach(el => {
      const F = [...el.children], nav = el.nextElementSibling, n = F.length, has = nav && nav.matches('.tz-nav'); let i = 0, x0 = null, dx = 0;
      const lay = f => F.forEach((e, j) => { const o = j - i + f, a = Math.min(3, Math.abs(o)); e.style.setProperty('--o', (o < -3 ? -3 : o > 3 ? 3 : o) * -dir); e.style.setProperty('--a', a); e.style.zIndex = 20 - Math.round(a * 5); });
      const show = k => { i = SC.clamp(k, 0, n - 1); lay(0); F.forEach((e, j) => e.toggleAttribute('aria-hidden', j !== i)); if (has) { nav.children[1].textContent = `${i + 1} / ${n}`; nav.children[dir > 0 ? 2 : 0].disabled = !i; nav.children[dir > 0 ? 0 : 2].disabled = i === n - 1; } };
      if (has) nav.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) show(i - b.dataset.go * dir); }); // in Arabic the next one waits on the left
      el.addEventListener('pointerdown', e => { x0 = e.clientX; dx = 0; el.classList.add('drag'); });
      el.addEventListener('pointermove', e => { if (x0 == null) return; dx = e.clientX - x0; lay(-dx * dir / el.clientWidth); });
      const up = e => { if (x0 == null) return; x0 = null; el.classList.remove('drag'); if (e.type === 'pointerup' && Math.abs(dx) < 6) return show(i === n - 1 ? 0 : i + 1); show(Math.abs(dx) > 36 ? i + Math.sign(dx) * dir : i); };
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => el.addEventListener(t, up)); show(0);
    });
  }

  // the «needle» opening: the machine waits over the first figure of the date; a tap starts it
  const OPEN_CSS = `.op-needle .vgl{position:absolute;inset:0;background-position:center;background-size:cover}
  .op-needle .vgl-n{position:absolute;inset:34% 0 auto;text-align:center;font-size:34px}.op-needle.gl3 .vgl-n{width:1px;height:1px;overflow:hidden;clip-path:inset(50%);inset:0}
  .op-needle>.to,.op-needle>.hint{left:8%!important;right:8%!important;width:auto;margin:0 auto;translate:none;transform:none;box-sizing:border-box;text-align:center;text-wrap:balance;background:none;border:0;box-shadow:none;padding:0;color:var(--pi)!important;font-weight:600;text-shadow:0 0 6px var(--pc),0 0 14px var(--pc),0 0 26px var(--pc);line-height:1.5}
  .op-needle>.to{top:auto;bottom:13.500%}.op-needle>.hint{top:auto;bottom:7.500%}`;
  const scene = (p, o) => ({
    wait: SC.RM() ? 50 : SC.supported() ? 8500 : 700,
    html: `<div class="vgl"></div><div class="vgl-n" style="color:${p.ink}">${o.nm}<small>${o.date || ''}</small></div>`,
    after(d) {
      if (!document.getElementById('waad-needle-css')) { const s = document.createElement('style'); s.id = 'waad-needle-css'; s.textContent = OPEN_CSS; document.head.appendChild(s); }
      const own = o.tpl && o.tpl.lux && o.tpl.lux.tiraz, tpl = own ? o.tpl : window.WaadTemplates.resolve('tiraz', [], null);
      d.style.setProperty('--pc', tpl.p.card); d.style.setProperty('--pi', tpl.p.ink);
      const host = d.querySelector('.vgl'), nm = d.querySelector('.vgl-n .nm'), font = fontOf(nm || d);
      if (!SC.supported()) { host.style.backgroundImage = `url(${poster(tpl)})`; return; } d.classList.add('gl3');
      const c = {}, read = () => { const src = (d.parentNode && d.parentNode.querySelector && d.parentNode.querySelector('[data-card]')) || document.querySelector('.wi [data-card]'); Object.assign(c, textsOf(src || d, font)); if (!src) { c.names = (nm ? nm.textContent : '').replace(/\s+/g, ' ').split(/ ?& ?/).map(x => x.trim()).filter(Boolean); c.ini = c.names.map(x => x[0]).slice(0, 2); c.at = [o.date || '']; } if (!c.date) c.date = c.ini && c.ini.length > 1 ? c.ini.join(' & ') : (c.names || [''])[0]; }; read();
      let t0 = 0; ready(font, c).then(() => { if (!host.isConnected) return; read();
        B3.create(host, { theme: B3.theme(tpl), only: true, ...pieces(c), tick(S, now, v) {
          if (d.classList.contains('go') && !t0) t0 = now; const u = t0 ? (now - t0) * (d.pace || 1) / 1000 : 0, rm = SC.RM(), end = above(S, 0, v.asp, S.H);
          if (rm && t0) { S.cam = end; S.date = 2; S.mach = null; S.mac = 0; return; }
          // the date, figure by figure; then the heart; then the needle lifts and the camera draws back
          const N = 26, q = SC.clamp((u - .3) / 3.6, 0, 1), h = SC.clamp((u - 4.05) / .75, 0, 1), [w, m, z] = prick(q * N), [w2, m2, z2] = prick(h * 5), A = S.point(0, 0, m / N) || [0, S.yd], B = S.point(0, 1, m2 / 5) || [0, S.yh], go = E(u, 3.85, 4.08), k = E(u, 4.95, 8.3), idle = u ? 0 : .04 * Math.sin(now / 900);
          const x0 = (S.point(0, 0, 0) || [0])[0], x1 = (S.point(0, 0, 1) || [0])[0], cx = SC.lerp(SC.lerp(x0, x1, q), 0, go), cy = SC.lerp(S.yd, S.yh, go), O = S.hold || (S.hold = { x: A[0], y: A[1] }); O.x = SC.lerp(O.x, SC.lerp(A[0], B[0], go), .45); O.y = SC.lerp(O.y, SC.lerp(A[1], B[1], go), .45);
          S.date = h > 0 ? 1 + w2 / 5 : Math.min(1, w / N); S.mac = 1 - E(u, 5.2, 8); S.cam = mixp(close(cx, cy), end, k); S.cam.d = .71 * Math.pow(end.d / .71, k); S.cam.sy = -.12 * (1 - k); S.cam.sx = 0; S.cam.th = .86 * (1 - E(u, 5.1, 8.2)); S.cam.ph = .40 * (1 - E(u, 5, 7.6));
          const up = E(u, 4.75, 5.9); S.mach = up < .99 ? { x: O.x, y: O.y, z: .125 * (u < .3 ? 1 - E(u, 0, .3) : h > 0 ? (h < 1 ? z2 : up) : q < 1 ? z : 1 - go * 0) + idle, s: .5, a: 1 - up, up: up * 1.5 } : null;
          S.swp = S.E > 0 ? S.cam.d * HV * (1.5 - 3 * (1 - S.E)) : -9; if (u > 7.5 && !S.was) { S.was = 1; S.joy(1); }
        } }); });
    }
  });

  window.WaadTiraz = { patch, mount, ensureCss, vars, poster, scene };
})();
