/* Waad — «rawda»: the invitation in a garden on the water (rawda3d.js). An envelope of embroidered satin opens, curtains part, and
   the names are written in gold under an arch in blossom, with two swans, cypresses and a fountain behind. Scrolling only goes
   forward, through the arch and over the water, from a soft morning to a golden evening; at the last arch the swans close their
   necks into a heart and the names return. The words stand on the scene itself, with no cards or frames. Also the «satin» opening. */
(function () {
  'use strict';
  const SC = window.WaadScene, B3 = window.WaadRawda3D, E = SC.ease, PI = Math.PI, mixp = (a, b, t) => { const o = {}; for (const k in a) o[k] = SC.lerp(a[k], b[k] == null ? a[k] : b[k], t); return o; };
  const CSS = `
  .wi.wi.st-rawda{overflow:clip;--rim:var(--ln3,#D9A184);--hl:color-mix(in srgb,var(--rim) 55%,transparent);--glass:color-mix(in srgb,var(--card) 94%,transparent)}
  .st-rawda .rd-stage{position:sticky;top:0;height:100vh;height:100lvh;margin-bottom:-100vh;margin-bottom:-100lvh;z-index:0;overflow:hidden;background:var(--bg) var(--poster) 50% 50%/cover no-repeat;pointer-events:none}
  /* the still picture behind the live one, for the moment before it is ready and for devices without WebGL */
  @media(min-aspect-ratio:11/20){.st-rawda .rd-stage{background:var(--bg)}.st-rawda .rd-stage:before{content:"";position:absolute;inset:0;margin:auto;aspect-ratio:1/2;background:var(--poster) 50% 50%/100% 100% no-repeat;-webkit-mask:linear-gradient(90deg,transparent,#000 14% 86%,transparent);mask:linear-gradient(90deg,transparent,#000 14% 86%,transparent)}}
  @media(orientation:landscape){.st-rawda .rd-stage:before{margin:0;inset-inline-end:8%;inset-inline-start:auto}}
  .st-rawda .rd-stage canvas{opacity:0;transition:opacity .5s}.st-rawda .rd-stage canvas[data-ready]{opacity:1}
  .st-rawda>:not(.rd-stage,.mus,.wlang){position:relative;z-index:1}
  .wi.wi.st-rawda section{padding:44px 0 30px;background:none}
  .wi.wi.st-rawda h2.sc{font-family:var(--fs);font-weight:400;font-size:clamp(30px,9cqi,42px)}
  /* the whole hall goes calm while there is something to read */
  .st-rawda .rd-veil{position:absolute;inset:0;background:var(--bg);opacity:0;z-index:2;pointer-events:none}
  /* a section: only its words */
  .wi.wi.st-rawda section:not(.rd-free)>.wrap,.wi.wi.st-rawda .rd-ev{position:relative;width:calc(100% - 36px);box-sizing:border-box;max-width:490px;margin-inline:auto;padding:26px 14px 34px;border:0;background:none;box-shadow:none}
  .wi.wi.st-rawda :is(section,.rd-end){text-shadow:0 0 12px var(--bg)}.wi.wi.st-rawda :is(p.m,.lead,.lx-card p){color:var(--ink)}
  .wi.wi.st-rawda .lx-pill{border:0;background:none;box-shadow:none;color:var(--ac)}
  .wi.wi.st-rawda .lx-card:before,.wi.wi.st-rawda .lx-card:after{display:none}
  .wi.st-rawda .lx-card{border:0;background:none;box-shadow:none;padding:6px 0 0;margin:0}.wi.st-rawda .lx-card .lx-notch{display:none}
  .wi.wi.st-rawda .lx-card:has(>.lx-pill){margin-top:30px;padding-top:38px}
  .wi.wi.st-rawda .b{border-radius:99px}
  /* hero: the words stand in the opening of the arch, the names between them */
  .wi.wi.st-rawda .st-hero,.wi.wi.st-rawda .rd-end{position:relative;min-height:100svh;display:flex;flex-direction:column;justify-content:flex-start;align-items:center;padding:11svh 20px 0!important;box-sizing:border-box;background:none;text-align:center;touch-action:manipulation}
  .wi.in-frame.in-frame.st-rawda .st-hero{min-height:590px;padding-top:58px!important}.wi.in-frame.st-rawda :is(.rd-hl,.rd-end .sc,.lx-to){font-size:14.500px;line-height:1.4}
  .st-rawda .st-hero .lx-to{margin:0 0 2px;padding:0;background:none;border:0;box-shadow:none;color:var(--ink);font-weight:500;text-shadow:0 0 4px var(--bg),0 0 12px var(--bg),0 0 22px var(--bg);font-size:16px}
  .st-rawda .rd-hl,.wi.st-rawda .rd-end .sc{margin:0;font-family:var(--fb);font-size:18px;line-height:1.6;max-width:min(62cqi,17em);text-wrap:balance;color:var(--ink);font-weight:500;text-shadow:0 0 4px var(--bg),0 0 12px var(--bg),0 0 22px var(--bg)}
  .st-rawda .names,.wi.st-rawda .rd-end .nm{position:absolute;top:36svh;left:50%;translate:-50% -50%;width:60cqi;max-width:420px;font-family:var(--fs);font-size:clamp(34px,11cqi,66px);line-height:1.25;margin:0;color:var(--ac);transition:opacity .4s}
  .wi.in-frame.st-rawda :is(.names,.rd-end .nm){top:212px}
  .st-rawda .names i{font-style:normal;font-size:.5em;padding:0 .18em;vertical-align:.16em}
  .st-rawda .rd-dt,.wi.st-rawda .rd-end .rd-at{position:absolute;top:49.5svh;inset-inline:0;margin:0 auto;max-width:12.5em;text-wrap:balance;font-size:18px;line-height:1.6;color:var(--ink);font-weight:500;text-shadow:0 0 4px var(--bg),0 0 12px var(--bg),0 0 22px var(--bg)}.st-rawda .rd-dt b{font-weight:500}
  .wi.in-frame.st-rawda :is(.rd-dt,.rd-end .rd-at){top:292px}
  .st-rawda .rd-tap{position:absolute;bottom:max(2.6svh,20px);left:50%;translate:-50% 0;display:flex;align-items:center;gap:8px;width:max-content;color:var(--ink);font-weight:500;text-shadow:0 0 4px var(--bg),0 0 12px var(--bg),0 0 22px var(--bg);font-size:14px}
  .wi.in-frame.st-rawda .rd-tap{bottom:14px}.st-rawda .rd-tap svg{width:15px;height:15px;color:var(--ac)}
  .st-rawda .rd-gap{height:calc(180svh*var(--gp,1));touch-action:manipulation}.wi.in-frame.st-rawda .rd-gap{height:calc(960px*var(--gp,1))}
  .st-rawda .rd-ph{position:relative;margin:0 auto 26px;padding:7px;max-width:320px;border-radius:999px 999px 20px 20px;background:linear-gradient(150deg,color-mix(in srgb,var(--rim) 45%,#fff),var(--rim) 45%,color-mix(in srgb,var(--rim) 72%,#402010));box-shadow:0 18px 26px -18px var(--shade)}
  .st-rawda .rd-ph img{display:block;width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:999px 999px 14px 14px;border:3px solid var(--card);box-sizing:border-box}
  .st-rawda .rd-band{width:calc(100% - 44px);max-width:470px;margin:0 auto}.st-rawda .rd-band .rd-ph{margin:0}
  /* countdown: four numbers */
  .wi.wi.st-rawda .lx-cd{gap:8px;margin:14px 0 12px;background:none;border:0;box-shadow:none}.wi.wi.st-rawda .lx-cd em{display:none}
  .wi.wi.st-rawda .lx-cd div{flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 0;border:0;border-radius:0;background:none;box-shadow:none;-webkit-mask:none}.wi.wi.st-rawda .lx-cd div:is(:before,:after){display:none}
  .wi.wi.st-rawda .lx-cd div b{font-size:clamp(32px,10.5cqi,46px);line-height:1.1;font-weight:500;color:var(--ac)}.wi.wi.st-rawda .lx-cd div span{font-size:14px;color:var(--ink)}
  .wi.wi.st-rawda h2.rd-h{margin:0 auto 6px;padding:0;border:0;background:none;box-shadow:none}
  .wi.wi.st-rawda section.rd-free>.wrap{padding:0}
  .wi.wi.st-rawda .rd-ev{margin-top:6px;padding:18px 10px 26px}
  .st-rawda .rd-ev h3{font-family:var(--fs);font-weight:400;font-size:clamp(28px,8.4cqi,36px);margin:4px 0 6px}
  .st-rawda .rd-ch{display:block;width:88px;margin:0 auto 4px;overflow:visible}.st-rawda .rd-ch+p{margin-top:2px}.st-rawda .rd-ln{display:block;width:1px;height:30px;margin:10px auto 6px;background:linear-gradient(transparent,var(--rim) 25%,var(--rim) 75%,transparent);position:relative}.st-rawda .rd-ln:after{content:"";position:absolute;top:50%;left:50%;width:8px;height:8px;translate:-50% -50%;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff 10%,#F3E6DA 45%,#C9AE96)}
  .st-rawda .rd-ev p.d{font-size:19px;color:var(--ink)}
  .st-rawda .rd-ev p{margin:4px 0}.st-rawda .rd-ev p.m{color:var(--mu);font-size:14.5px}
  /* photos: arched windows in a row, the middle one in front */
  .st-rawda .rd-gal{position:relative;width:min(62cqi,300px);aspect-ratio:3/4;margin:22px auto 26px;touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none}
  .st-rawda .rd-gal figure{position:absolute;inset:0;margin:0;padding:7px;border-radius:999px 999px 18px 18px;background:linear-gradient(150deg,color-mix(in srgb,var(--rim) 45%,#fff),var(--rim) 45%,color-mix(in srgb,var(--rim) 72%,#402010));box-shadow:0 16px 24px -16px var(--shade);transform:translateX(calc(var(--o)*74%)) scale(calc(1 - var(--a)*.34)) rotate(calc(var(--o)*9deg));opacity:calc(1.9 - var(--a));transition:transform .7s cubic-bezier(.3,.9,.35,1),opacity .5s;pointer-events:none}
  .st-rawda .rd-gal.drag figure{transition:none}
  .st-rawda .rd-gal img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 30%;border-radius:999px 999px 12px 12px;border:3px solid var(--card);box-sizing:border-box;pointer-events:none}
  .wi.wi.st-rawda section>.wrap.rd-pan{overflow-x:clip;overflow-y:visible}
  .st-rawda .rd-nav{position:relative;display:flex;justify-content:center;align-items:center;gap:14px;direction:ltr;z-index:30}
  .st-rawda .rd-nav button{width:48px;height:48px;border:1px solid var(--hl);border-radius:50%;background:var(--card);color:var(--ink);cursor:pointer;display:grid;place-items:center}
  .st-rawda .rd-nav button[disabled]{opacity:.4;cursor:default}
  .st-rawda .rd-nav svg{width:20px;height:20px}.st-rawda .rd-nav span{min-width:64px;text-align:center;color:var(--ink);font-size:15px}
  /* closing */
  .wi.wi.st-rawda .rd-end{margin-top:calc(112svh*var(--gp,1))}
  .wi.in-frame.in-frame.st-rawda .rd-end{min-height:588px;margin-top:calc(640px*var(--gp,1));padding-top:72px!important}
  .wi.st-rawda .rd-end .wrap{padding:0;position:static}
  /* once the live picture is up, the names are written in gold in the air; the written ones stay for readers */
  .wi.wi.st-rawda.b3 :is(.names,.rd-end .nm){opacity:0!important}
  .wi.st-rawda .rd-end .by{position:absolute;bottom:max(2.6svh,20px);left:50%;translate:-50% 0;width:max-content;margin:0;color:var(--ink);font-weight:500;text-shadow:0 0 4px var(--bg),0 0 12px var(--bg),0 0 22px var(--bg);font-size:13px}.wi.st-rawda .rd-end .by a{color:inherit}
  .wi.in-frame.st-rawda .rd-end .by{bottom:14px}
  @media(prefers-reduced-motion:no-preference){.st-rawda .rd-tap svg{animation:rdTap 1.9s ease-in-out infinite}}
  @media(prefers-reduced-motion:reduce){.st-rawda .rd-gal figure{transition:none}}
  @keyframes rdTap{50%{transform:translateY(3px)}}
  @media(max-aspect-ratio:1/2){.wi.wi.wi.st-rawda:not(.in-frame) :is(.st-hero,.rd-end){padding-top:14.500svh!important}}
  @media(orientation:landscape) and (min-height:521px){.wi.wi.wi.st-rawda:not(.in-frame) :is(.st-hero,.rd-end){padding-top:9.500svh!important}.wi.wi.wi.st-rawda:not(.in-frame) :is(.rd-hl,.rd-end .sc){max-width:min(46svh,21em)}.wi.wi.wi.st-rawda:not(.in-frame) :is(.rd-dt,.rd-end .rd-at){max-width:44svh}}
  @media(orientation:landscape) and (max-height:520px){.wi.wi.wi.st-rawda:not(.in-frame) :is(.rd-hl,.rd-dt,.rd-end .sc,.rd-end .rd-at,.lx-to){font-size:12.500px;line-height:1.35;max-width:48svh;margin-bottom:0}.wi.wi.wi.st-rawda:not(.in-frame) .rd-tap{display:none}.wi.wi.wi.st-rawda:not(.in-frame) .names{font-size:30px}}
  @container (min-width:1000px){
    W.st-rawda .lx-to{font-size:20px}W.st-rawda :is(.rd-hl,.rd-dt,.rd-end .rd-at,.rd-end .sc){font-size:clamp(18px,2.5svh,28px)}
    W.st-rawda section:not(.rd-free)>.wrap{max-width:860px;padding:30px 60px 50px}
    W.st-rawda [data-s=rsvp] .lx-card{padding:0}
    W.st-rawda [data-s=letter]>.wrap:has(.rd-ph){max-width:980px;display:grid;grid-template-columns:350px 1fr;gap:0 58px;align-items:center;padding:40px 58px 54px}
    W.st-rawda .rd-ph{margin:0}W.st-rawda .rd-band{max-width:470px}
    W.st-rawda [data-s=events]>.wrap{max-width:1000px;align-items:stretch}W.st-rawda [data-s=events]>.wrap>.rd-h{flex:0 0 auto;margin-inline:30%}
    W.st-rawda [data-s=events]>.wrap>.rd-ev{flex:0 1 calc(50% - 26px);max-width:450px;min-width:0;margin-inline:0;padding:34px 40px 46px}
    W.st-rawda .lx-cd{justify-content:center;gap:22px}W.st-rawda .lx-cd div{flex:0 1 126px}W.st-rawda .lx-cd div b{font-size:42px}W.st-rawda .lx-cd div span{font-size:16px}
    W.st-rawda .rd-gal{width:320px}
  }`.replace(/\bW(?=\.)/g, '.wi.wi.wi');
  let done = false;
  function ensureCss() { if (done) return; done = true; const s = document.createElement('style'); s.id = 'waad-rawda-css'; s.textContent = CSS; document.head.appendChild(s); }
  const poster = (tpl, small) => `img/art/rawda${tpl.va ? '-' + tpl.va : ''}${small ? '-t' : ''}.webp`;
  function vars(tpl) { const L = tpl.lux; return { '--poster': `url(${poster(tpl)})`, '--ln3': L.line || '#D2A35C', '--shade': tpl.dark ? 'rgba(4,8,28,.8)' : 'rgba(90,55,30,.42)' }; }

  // three small jewels: the day, the hour, the place — gold lines with pearls
  let uid = 0;
  const jewel = kind => { const g = 'rdg' + (++uid), pr = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${g}p)" stroke="none"/>`, ring = (cx, cy, R, n, r) => Array.from({ length: n }, (_, i) => pr((cx + R * Math.cos(i / n * 2 * PI)).toFixed(1), (cy + R * Math.sin(i / n * 2 * PI)).toFixed(1), r)).join('');
    const art = { day: `<path d="M15 20h34v31a3 3 0 0 1-3 3H18a3 3 0 0 1-3-3zM15 29h34"/><path d="M24 14v10M40 14v10" stroke-width="2.600"/><path d="M32 47.500c-6-4-7.500-6.600-7.500-9 0-4 5.500-4.700 7.500-1 2-3.700 7.500-3 7.500 1 0 2.400-1.500 5-7.500 9z" fill="url(#${g})" stroke="none"/>${pr(24, 13, 2.600)}${pr(40, 13, 2.600)}${pr(15, 54, 1.900)}${pr(49, 54, 1.900)}`,
      hour: `<circle cx="32" cy="34" r="17"/><circle cx="32" cy="34" r="13.500" stroke-width=".8"/><path d="M32 25v9l6 4.500" stroke-width="2.200"/>${ring(32, 34, 20.500, 24, 1.500)}${pr(32, 34, 2)}`,
      place: `<path d="M32 56C21 43 16 36 16 28a16 16 0 0 1 32 0c0 8-5 15-16 28z"/><path d="M25 35v-7a7 7 0 0 1 14 0v7M22.500 35h19M28.500 35v-6.500a3.500 3.500 0 0 1 7 0V35" stroke-width="1.500"/>${pr(32, 10.500, 2.600)}${pr(32, 57, 2.200)}${pr(15.500, 28, 1.700)}${pr(48.500, 28, 1.700)}` }[kind];
    return `<svg class="rd-ch" viewBox="0 6 64 54" fill="none" stroke="url(#${g})" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><defs><linearGradient id="${g}" gradientUnits="userSpaceOnUse" x1="14" y1="12" x2="50" y2="56"><stop stop-color="#E9C88E"/><stop offset=".45" stop-color="#B07A38"/><stop offset=".62" stop-color="#F0D6A2"/><stop offset="1" stop-color="#9A6428"/></linearGradient><radialGradient id="${g}p" cx=".35" cy=".3" r=".8"><stop offset=".1" stop-color="#fff"/><stop offset=".5" stop-color="#F4E8DC"/><stop offset="1" stop-color="#BFA38A"/></radialGradient></defs>${art}</svg>`; };

  function patch(S, c) {
    const { tpl, d, g, esc, nl, fmt, NM, events, photos, cover, T, h } = c;
    if (tpl.st !== 'rawda') return;
    ensureCss();
    const { nwords, evBtns, pair, day, where } = h;
    const gap = n => `<div class="rd-gap" data-sea="${n}" aria-hidden="true"></div>`;
    const print = (src, alt) => `<div class="rd-ph" data-rv><img src="${esc(src)}" alt="${alt}" loading="lazy"></div>`;
    const ar = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;
    const last = events.slice().sort((a, b) => String(a.date || '').localeCompare(String(b.date || ''))).pop() || {}, dt = /^\d{4}-\d\d-\d\d/.test(last.date || '') ? last.date.slice(0, 10).split('-').reverse().join(' . ') : '', lt = last.date ? fmt(last.date, last.time, d.months) : null;
    S.hero = `<header class="lx-hero st-hero" data-d="${esc(dt)}">${g ? `<div class="lx-to" data-rv>إلى ${esc(g.name)}</div>` : ''}<p class="rd-hl" data-rv>${esc(d.headline || 'ندعوكم لحضور حفل زفافنا')}</p>
      <div class="names" data-rv role="heading" aria-level="1">${nwords(d, NM, esc, pair ? '&amp;' : '')}</div>${day ? `<p class="rd-dt" data-rv="2"><b>${esc(day.day)}، ${esc(day.greg)}</b>${where ? `<br>${esc(where)}` : ''}</p>` : ''}<div class="rd-tap" aria-hidden="true"><span>المسوا الماء</span>${ar('M6 9l6 6 6-6')}</div></header>`;
    S.letter = `<section><div class="wrap">${cover ? print(cover, pair ? 'صورة العروسين' : 'صورة') : ''}<div><h2 class="sc" data-rv>${T('letter', esc(d.greeting || 'أحبّاءنا الأعزاء'))}</h2>${d.hosts || d.intro ? `<p class="lead" data-rv="1">${esc(d.hosts || '')} ${esc(d.intro || '')}</p>` : ''}${d.welcome ? `<p class="lead" data-rv="2" data-read>${nl(d.welcome)}</p>` : ''}</div></div></section>`;
    if (S.countdown) S.countdown = S.countdown.replace('<section>', `<section>${gap(1)}`);
    if (events.length) S.events = `<section class="rd-free"><div class="wrap"><h2 class="sc rd-h" data-rv>${T('events', 'المناسبات')}</h2>${events.map((e, i) => { const x = fmt(e.date, e.time, d.months); return `<article class="rd-ev" data-rv="${i % 2}"><h3>${esc(e.name)}</h3>${jewel('day')}<p class="d">${esc(x.day)}، ${esc(x.greg)}</p><p class="m">${esc(x.hijri)}</p><i class="rd-ln"></i>${jewel('hour')}<p class="d">الساعة ${esc(x.time)}</p><i class="rd-ln"></i>${jewel('place')}<p class="d"><b>${esc(e.venue)}</b></p>${e.address ? `<p class="m">${esc(e.address)}</p>` : ''}${evBtns(e)}</article>`; }).join('')}</div></section>`;
    const verse = d.showVerse && d.verse;
    S.band1 = verse ? `<section>${gap(2)}<div class="wrap"><p class="lead" data-rv style="font-family:'Amiri',serif;margin:0 auto">﴿ ${esc(d.verse)} ﴾</p></div></section>` : photos[1] ? `<section class="rd-free">${gap(2)}<div class="rd-band">${print(photos[1], 'صورة')}</div></section>` : '';
    S.band2 = '';
    if (d.story) S.story = `<section>${S.band1 ? '' : gap(2)}<div class="wrap"><h2 class="sc" data-rv>${T('story', 'ومن هنا تبدأ حكايتنا')}</h2><p class="lead" data-read>${esc(d.story).replace(/\n/g, '<br>')}</p></div></section>`;
    const gp = photos.slice(verse ? 1 : 2), N = gp.length;
    S.gallery = N ? `<section>${gap(3)}<div class="wrap rd-pan"><h2 class="sc" data-rv>${T('gallery', 'من قصتنا')}</h2><div class="rd-gal" role="group" aria-label="صور">${gp.map((u, i) => `<figure style="--o:${i};--a:${i}"${i ? ' aria-hidden="true"' : ''}><img src="${esc(u)}" alt="صورة ${i + 1}" loading="lazy" draggable="false"></figure>`).join('')}</div>${N > 1 ? `<div class="rd-nav"><button type="button" data-go="-1" aria-label="السابق">${ar('M15 5l-7 7 7 7')}</button><span aria-live="polite" dir="ltr">1 / ${N}</span><button type="button" data-go="1" aria-label="التالي">${ar('M9 5l7 7-7 7')}</button></div>` : ''}</div></section>` : '';
    S.closing = `<footer class="lx-close rd-end"><div class="wrap"><p class="sc" data-rv>${esc(d.closing || 'نتمنى أن نراكم')}</p><p class="nm" data-rv="1">${NM(d, ' و', esc)}</p>${lt ? `<p class="rd-at" data-rv="2">${esc(lt.day)}، ${esc(lt.greg)}<br>الساعة ${esc(lt.time)}</p>` : ''}</div><p class="by">صُنعت بحب مع <b>وعد</b></p></footer>`;
  }

  // the camera goes straight on at the height of the eyes; the lens is chosen so that the arch fills the width of a phone, and what
  // is high or low in the picture is set by the lens too, not by tilting. The names always stand at the same place of the picture
  const FAR = 9.1, hvOf = a => a > 1.05 ? .335 : Math.max(.36, 1.73 / (9.4 * a));
  const view = (z, a) => { const hv = hvOf(a); return { x: 0, y: B3.EY, z, hv, sx: 0, sy: .28 - (B3.NY - B3.EY) / (FAR * hv) }; };
  // how far the way has come: s = 0 at the first arch, 3 out on the water, 4 at the last arch
  function setAt(S, s, v, now) {
    const z0 = FAR + .3, z2 = B3.Z2 + FAR + .3, z1 = z2 + 4, z = s < 3 ? SC.lerp(z0, z1, s / 3) : SC.lerp(z1, z2, 1 - (4 - s) * (4 - s)), late = s > 1.5, t = now / 1000;
    S.day = E(s, 1.4, 3.6); S.nz = late ? B3.Z2 + .3 : .3; S.nm = late ? E(s, 3.7, 3.97) : 1 - E(s, .03, .3); S.a2 = 1 - SC.clamp((z - 1) / 5.5, 0, 1); S.fin = E(s, 3.75, 4);
    S.sw = Math.min(-5.2, z - 8.3); S.spd = late ? .35 * (1 - E(s, 3.5, 4)) : .2; S.k = late ? E(s, 3.25, 3.9) : SC.RM() ? 1 : E(.5 - .5 * Math.cos(t * .32), .1, .9); return view(z, v.asp);
  }
  const fontOf = wi => (getComputedStyle(wi).getPropertyValue('--fs') || '').split(',')[0].replace(/["']/g, '').trim() || 'Aref Ruqaa';
  const ready = (font, text) => Promise.race([Promise.all([document.fonts.load(`40px "${font}"`, text || 'وعد'), document.fonts.load('600 40px "Cormorant Garamond"', '&')]), new Promise(r => setTimeout(r, 1800))]).catch(() => {});

  function mount(wi, frame, tpl, scroller) {
    if (tpl.st !== 'rawda') return;
    Object.entries(vars(tpl)).forEach(([k, v]) => wi.style.setProperty(k, v));
    const stage = document.createElement('div'); stage.className = 'rd-stage'; wi.prepend(stage); const veil = document.createElement('div'); veil.className = 'rd-veil';
    if (frame) { const x = scroller.clientHeight || 588; stage.style.height = x + 'px'; stage.style.marginBottom = -x + 'px'; }
    const latin = wi.dir === 'ltr', dir = latin ? -1 : 1, rm = SC.RM(), gaps = [...wi.querySelectorAll('.rd-gap')], end = wi.querySelector('.rd-end'), hero = wi.querySelector('.st-hero');
    let first = true, last = null, vh = 0, s = 0, sc = null, met = 0, up = false;
    // the way follows the page from its first line to its last; the last stretch, before the closing words, brings the swans together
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
        S.cam = setAt(S, s, v, now); const w = words(ft); S.calm = snap ? w : SC.lerp(S.calm, w, .12); S.nm *= 1 - S.calm; veil.style.opacity = (S.calm * .7).toFixed(3); const k = s > 3.97 ? 2 : 0; if (k && k !== met && !rm && !snap) S.joy(1); met = k;
        if (d && sc && sc.touch) sc.touch(); last = t; if (!up) { up = true; requestAnimationFrame(() => wi.classList.add('b3')); }
      }
    }); });
    // a tap on the open stretches: the swans beat their wings and petals fly
    [hero, end, ...gaps].forEach(e => e && e.addEventListener('click', ev => { if (!ev.target.closest('a,button') && sc && sc.state && !rm) sc.state.joy(1); }));
  }

  // the photos: swipe or use the buttons; the pictures slide by
  function gallery(wi, dir) {
    wi.querySelectorAll('.rd-gal').forEach(el => {
      const F = [...el.children], nav = el.nextElementSibling, n = F.length, has = nav && nav.matches('.rd-nav'); let i = 0, x0 = null, dx = 0;
      const lay = f => F.forEach((e, j) => { const o = j - i + f, a = Math.min(3, Math.abs(o)); e.style.setProperty('--o', (o < -3 ? -3 : o > 3 ? 3 : o) * -dir); e.style.setProperty('--a', a); e.style.zIndex = 20 - Math.round(a * 5); });
      const show = k => { i = SC.clamp(k, 0, n - 1); lay(0); F.forEach((e, j) => e.toggleAttribute('aria-hidden', j !== i)); if (has) { nav.children[1].textContent = `${i + 1} / ${n}`; nav.children[dir > 0 ? 2 : 0].disabled = !i; nav.children[dir > 0 ? 0 : 2].disabled = i === n - 1; } };
      if (has) nav.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) show(i - b.dataset.go * dir); }); // in Arabic the next one waits on the left
      el.addEventListener('pointerdown', e => { x0 = e.clientX; dx = 0; el.classList.add('drag'); });
      el.addEventListener('pointermove', e => { if (x0 == null) return; dx = e.clientX - x0; lay(-dx * dir / el.clientWidth); });
      const up = e => { if (x0 == null) return; x0 = null; el.classList.remove('drag'); if (e.type === 'pointerup' && Math.abs(dx) < 6) return show(i === n - 1 ? 0 : i + 1); show(Math.abs(dx) > 36 ? i + Math.sign(dx) * dir : i); };
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => el.addEventListener(t, up)); show(0);
    });
  }

  // the «satin» opening: before the tap the words lie on the bare satin of the left flap
  const OPEN_CSS = `.op-satin .vgl{position:absolute;inset:0;background-position:center;background-size:cover}
  .op-satin .vgl-n{position:absolute;inset:30% 0 auto;text-align:center;font-size:34px}.op-satin.gl3 .vgl-n{width:1px;height:1px;overflow:hidden;clip-path:inset(50%);inset:0}
  .op-satin.gl3>.to,.op-satin.gl3>.hint{left:3%!important;right:auto!important;width:37%;font-size:clamp(13px,3.9vw,20px);max-width:340px;margin:0;translate:none;transform:none;box-sizing:border-box;text-align:center;text-wrap:balance;background:none;border:0;box-shadow:none;padding:0;color:var(--pi)!important;text-shadow:0 0 8px var(--pc);line-height:1.5}
  .op-satin.gl3>.to{top:auto;bottom:51%}.op-satin.gl3>.hint{top:51%;bottom:auto}
  .op-satin:not(.gl3)>.to,.op-satin:not(.gl3)>.hint{background:none;border:0;box-shadow:none;color:var(--pi)!important;text-shadow:0 0 8px var(--pc),0 0 16px var(--pc)}.op-satin:not(.gl3)>.to{top:17%}`;
  const first = text => text.split(' & ').map(n => (n.replace(/[^\p{L}\s]/gu, '').trim()[0] || '')).filter(Boolean).slice(0, 2).join(' ');
  const scene = (p, o) => ({
    wait: SC.RM() ? 50 : SC.supported() ? 7400 : 700,
    html: `<div class="vgl"></div><div class="vgl-n" style="color:${p.ink}">${o.nm}<small>${o.date || ''}</small></div>`,
    after(d) {
      if (!document.getElementById('waad-satin-css')) { const s = document.createElement('style'); s.id = 'waad-satin-css'; s.textContent = OPEN_CSS; document.head.appendChild(s); }
      const own = o.tpl && o.tpl.lux && o.tpl.lux.rawda, tpl = own ? o.tpl : window.WaadTemplates.resolve('rawda', [], null);
      d.style.setProperty('--pc', tpl.p.card); d.style.setProperty('--pi', tpl.p.ink);
      const host = d.querySelector('.vgl'), nm = d.querySelector('.vgl-n .nm'), text = (nm ? nm.textContent : '').replace(/\s+/g, ' ').replace(/ ?& ?/, ' & ').trim(), font = fontOf(nm || d);
      if (!SC.supported()) { host.style.backgroundImage = `url(${poster(tpl)})`; return; } d.classList.add('gl3');
      let t0 = 0; ready(font, text).then(() => { if (!host.isConnected) return; const wi = d.parentNode && d.parentNode.querySelector && d.parentNode.querySelector('.wi'), latin = !!wi && wi.dir === 'ltr';
        B3.create(host, { theme: B3.theme(tpl), initials: first(text), font, names: () => B3.names(text, font, latin), tick(S, now, v) {
          if (d.classList.contains('go') && !t0) t0 = now; const u = t0 ? (now - t0) * (d.pace || 1) / 1000 : 0, rm = SC.RM(), end = setAt(S, 0, v, now);
          if (rm && t0) { S.cam = end; S.env = S.cur = null; return; }
          // the flaps turn back one after the other, the curtains part, the camera goes in and the names are written
          const k = E(u, .9, 6.2); S.cam = view(SC.lerp(end.z + 5.2, end.z, k), v.asp); S.env = SC.clamp((u - .15) / 3.7, 0, 1); S.cur = E(u, 1.7, 4.6); S.nm = SC.clamp((u - 4.9) / 2.1, 0, 1); S.k = E(u, 3.6, 7) * .001;
          if (u > 7 && !S.was) { S.was = 1; S.joy(1); }
        } }); });
    }
  });

  window.WaadRawda = { patch, mount, ensureCss, vars, poster, scene };
})();
