/* Waad — «wamid»: a theatre under a layer of glitter (wamid3d.js, wamid-models.js). A breath into the phone or a finger takes the
   glitter away, the velvet curtain opens and the two dance on a round stage while their names are written in light. The stage moves up
   with the page, satin carries the words of the sections, and the stage returns in the middle and at the end. Also the «breath» opening. */
(function () {
  'use strict';
  const SC = window.WaadScene, B3 = window.WaadWamid3D, E = SC.ease, PI = Math.PI;
  const CSS = `
  .wi.wi.st-wamid{overflow:clip;--rim:var(--ln3,#D2A98A);--hl:color-mix(in srgb,var(--rim) 55%,transparent);--glass:color-mix(in srgb,var(--card) 94%,transparent)}
  .st-wamid .wm-stage{position:sticky;top:0;height:100vh;height:100lvh;margin-bottom:-100vh;margin-bottom:-100lvh;z-index:0;overflow:hidden;background:var(--bg) var(--poster) 50% 50%/cover no-repeat;pointer-events:none}
  /* the still picture behind the live one, for the moment before it is ready and for devices without WebGL */
  @media(min-aspect-ratio:11/20){.st-wamid .wm-stage{background:var(--bg)}.st-wamid .wm-stage:before{content:"";position:absolute;top:0;bottom:0;left:50%;translate:-50% 0;width:50vh;background:var(--poster) 50% 50%/100% 100% no-repeat;-webkit-mask:linear-gradient(90deg,transparent,#000 14% 86%,transparent);mask:linear-gradient(90deg,transparent,#000 14% 86%,transparent)}}
  .st-wamid .wm-stage canvas{opacity:0;transition:opacity .5s}.st-wamid .wm-stage canvas[data-ready]{opacity:1}
  .st-wamid>:not(.wm-stage,.mus,.wlang){position:relative;z-index:1}
  .wi.wi.st-wamid section{padding:44px 0 30px;background:none}
  .wi.wi.st-wamid h2.sc{font-family:var(--fs);font-weight:400;font-size:clamp(30px,9cqi,42px)}
  /* the whole picture goes calm while there is something to read */
  .st-wamid .wm-veil{position:absolute;inset:0;background:var(--bg);opacity:0;z-index:2;pointer-events:none}
  /* a section: only its words */
  .wi.wi.st-wamid section:not(.wm-free)>.wrap,.wi.wi.st-wamid .wm-ev{position:relative;width:calc(100% - 36px);box-sizing:border-box;max-width:490px;margin-inline:auto;padding:26px 14px 34px;border:0;background:none;box-shadow:none}
  .wi.wi.st-wamid :is(section,.wm-end){text-shadow:0 0 12px var(--bg)}.wi.wi.st-wamid :is(p.m,.lead,.lx-card p){color:var(--ink)}
  .wi.wi.st-wamid .lx-pill{border:0;background:none;box-shadow:none;color:var(--ac)}
  .wi.wi.st-wamid .lx-card:before,.wi.wi.st-wamid .lx-card:after{display:none}
  .wi.st-wamid .lx-card{border:0;background:none;box-shadow:none;padding:6px 0 0;margin:0}.wi.st-wamid .lx-card .lx-notch{display:none}
  .wi.wi.st-wamid .lx-card:has(>.lx-pill){margin-top:30px;padding-top:38px}
  .wi.wi.st-wamid .b{border-radius:99px}
  /* hero: the words stand in the dark over the two; the opening writes the same words in the same place */
  .wi.wi.st-wamid .st-hero,.wi.wi.st-wamid .wm-end{position:relative;min-height:100svh;padding:0!important;box-sizing:border-box;background:none;text-align:center;touch-action:manipulation}
  .wi.in-frame.in-frame.st-wamid .st-hero{min-height:590px}
  .wm-card{position:absolute;top:8.5svh;left:50%;translate:-50% 0;width:min(88cqi,560px);display:flex;flex-direction:column;align-items:center;color:var(--wl);text-align:center;text-shadow:0 0 2px var(--wd),0 0 10px var(--wd),0 0 22px var(--wd)}
  .in-frame .wm-card,.wm-card.in-frame{top:44px}
  .wm-card :is(.lx-to,.wm-hl,.wm-wh){margin:0;padding:0;background:none;border:0;box-shadow:none;color:inherit;font-family:'Amiri',serif;font-size:clamp(16px,2.15svh,21px);line-height:1.5;font-weight:400;text-wrap:balance}
  .wm-card .names{display:flex;flex-direction:column;align-items:center;font-family:var(--fs);font-size:clamp(42px,7.4svh,74px);line-height:1.22;margin:.1em 0 .12em;color:#fff;font-weight:400;text-shadow:0 0 1px #fff,0 0 12px var(--wg),0 0 30px var(--wg),0 0 4px var(--wd)}
  .wm-card .names i{font-style:normal;font-size:.46em;line-height:1.1;font-family:'Amiri',serif}
  /* names in Latin letters are written in a joined hand too */
  .wi.wi[dir=ltr] .wm-card .names>span,.wm-card[dir=ltr] .names>span,.wi.wi.wi.st-wamid[dir=ltr] .wm-end .nm{font-family:'Allura','Aref Ruqaa',cursive;font-size:1.28em;line-height:1.05;padding-inline:.12em}.wi.wi.wi.st-wamid[dir=ltr] .wm-end .nm{font-size:clamp(46px,7.4svh,78px)}
  .in-frame .wm-card .names{font-size:40px}.in-frame .wm-card :is(.lx-to,.wm-hl,.wm-wh){font-size:13.5px}
  .wm-card .wm-dt{margin:.35em 0 .1em;font-family:var(--fb,inherit);font-size:clamp(15px,2svh,19px);letter-spacing:.32em;text-indent:.32em;color:inherit;direction:ltr}.in-frame .wm-card .wm-dt{font-size:13px}
  /* the pen: each line appears from where its writing begins */
  .wm-write>*,.wm-write .names>*{--m:270deg;-webkit-mask:linear-gradient(var(--m),#000 44%,transparent 56%) 0 0/240% 100% no-repeat;mask:linear-gradient(var(--m),#000 44%,transparent 56%) 0 0/240% 100% no-repeat;animation:wmPen var(--t,1.1s) var(--w,0s) cubic-bezier(.45,.1,.5,1) both}.wm-write>.names{-webkit-mask:none;mask:none;animation:none}
  .wm-write[dir=ltr]>*,.wm-write[dir=ltr] .names>*{--m:90deg;animation-name:wmPenL}.wm-write[dir=ltr]>.names{animation:none}
  @keyframes wmPen{from{-webkit-mask-position:0 0;mask-position:0 0}to{-webkit-mask-position:100% 0;mask-position:100% 0}}@keyframes wmPenL{from{-webkit-mask-position:100% 0;mask-position:100% 0}to{-webkit-mask-position:0 0;mask-position:0 0}}
  .st-wamid .wm-tap{position:absolute;bottom:max(1.6svh,10px);left:50%;translate:-50% 0;display:flex;align-items:center;gap:8px;width:max-content;color:var(--ink);font-weight:500;text-shadow:0 0 4px var(--bg),0 0 12px var(--bg);font-size:14px}
  .wi.in-frame.st-wamid .wm-tap{bottom:6px}.st-wamid .wm-tap svg{width:15px;height:15px;color:var(--ac)}
  .st-wamid .wm-gap{height:calc(100svh*var(--gp,1));margin-bottom:24px;touch-action:manipulation}.wi.in-frame.st-wamid .wm-gap{height:calc(588px*var(--gp,1))}
  .st-wamid .wm-ph{position:relative;margin:0 auto 26px;padding:11px;max-width:320px;border-radius:18px;background:var(--card);box-shadow:0 14px 24px -16px var(--shade),0 1px 3px var(--shade)}
  .st-wamid :is(.wm-ph,.wm-gal figure):after{content:"";position:absolute;inset:4px;border:1.5px solid var(--rim);border-radius:14px;pointer-events:none}
  .st-wamid .wm-ph img{display:block;width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:10px;box-sizing:border-box}
  .st-wamid .wm-band{width:calc(100% - 44px);max-width:470px;margin:0 auto}.st-wamid .wm-band .wm-ph{margin:0}
  /* countdown: four numbers */
  .wi.wi.st-wamid .lx-cd{gap:8px;margin:14px 0 12px;background:none;border:0;box-shadow:none}.wi.wi.st-wamid .lx-cd em{display:none}
  .wi.wi.st-wamid .lx-cd div{flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 0;border:0;border-radius:0;background:none;box-shadow:none;-webkit-mask:none}.wi.wi.st-wamid .lx-cd div:is(:before,:after){display:none}
  .wi.wi.st-wamid .lx-cd div b{font-size:clamp(32px,10.5cqi,46px);line-height:1.1;font-weight:500;color:var(--ac)}.wi.wi.st-wamid .lx-cd div span{font-size:14px;color:var(--ink)}
  .wi.wi.st-wamid h2.wm-h{margin:0 auto 6px;padding:0;border:0;background:none;box-shadow:none}
  .wi.wi.st-wamid section.wm-free>.wrap{padding:0}
  .wi.wi.st-wamid .wm-ev{margin-top:6px;padding:18px 10px 26px}
  .st-wamid .wm-ev h3{font-family:var(--fs);font-weight:400;font-size:clamp(28px,8.4cqi,36px);margin:4px 0 6px}
  .st-wamid .wm-ch{display:block;width:88px;margin:0 auto 4px;overflow:visible}.st-wamid .wm-ch+p{margin-top:2px}.st-wamid .wm-ln{display:block;width:1px;height:30px;margin:10px auto 6px;background:linear-gradient(transparent,var(--rim) 25%,var(--rim) 75%,transparent);position:relative}.st-wamid .wm-ln:after{content:"";position:absolute;top:50%;left:50%;width:8px;height:8px;translate:-50% -50%;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff 10%,#F3E6DA 45%,#C9AE96)}
  .st-wamid .wm-ev p.d{font-size:19px;color:var(--ink)}
  .st-wamid .wm-ev p{margin:4px 0}.st-wamid .wm-ev p.m{color:var(--mu);font-size:14.5px}
  /* photos: arched windows in a row, the middle one in front */
  .st-wamid .wm-gal{position:relative;width:min(62cqi,300px);aspect-ratio:3/4;margin:22px auto 26px;touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none}
  .st-wamid .wm-gal figure{position:absolute;inset:0;margin:0;padding:11px;border-radius:18px;background:var(--card);box-shadow:0 16px 24px -16px var(--shade);transform:translateX(calc(var(--o)*74%)) scale(calc(1 - var(--a)*.34)) rotate(calc(var(--o)*9deg));opacity:calc(1.9 - var(--a));transition:transform .7s cubic-bezier(.3,.9,.35,1),opacity .5s;pointer-events:none}
  .st-wamid .wm-gal.drag figure{transition:none}
  .st-wamid .wm-gal img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 30%;border-radius:10px;box-sizing:border-box;pointer-events:none}
  .wi.wi.st-wamid section>.wrap.wm-pan{overflow-x:clip;overflow-y:visible}
  .st-wamid .wm-nav{position:relative;display:flex;justify-content:center;align-items:center;gap:14px;direction:ltr;z-index:30}
  .st-wamid .wm-nav button{width:48px;height:48px;border:1px solid var(--hl);border-radius:50%;background:var(--card);color:var(--ink);cursor:pointer;display:grid;place-items:center}
  .st-wamid .wm-nav button[disabled]{opacity:.4;cursor:default}
  .st-wamid .wm-nav svg{width:20px;height:20px}.st-wamid .wm-nav span{min-width:64px;text-align:center;color:var(--ink);font-size:15px}
  /* closing: the names over the heart of light, the last words under the stage */
  .wi.wi.st-wamid .wm-end{margin-top:34svh}.wi.in-frame.in-frame.st-wamid .wm-end{min-height:588px;margin-top:calc(200px*var(--gp,1))}
  .wi.wi.wi.st-wamid .wm-end .wrap{position:absolute;inset:8.5svh 0 auto;padding:0 20px;width:100%;box-sizing:border-box;max-width:none;margin:0;display:block}.wi.in-frame.in-frame.st-wamid .wm-end .wrap{top:40px}
  .wi.st-wamid .wm-end :is(.sc,.nm,.wm-at,.by){color:var(--wl);text-shadow:0 0 3px var(--bg),0 0 10px var(--bg),0 0 22px var(--bg)}
  .wi.st-wamid .wm-end .sc{margin:0 auto;font-family:'Amiri',serif;font-size:19px;line-height:1.5;max-width:min(86cqi,24em);text-wrap:balance}
  .wi.st-wamid .wm-end .nm{font-family:var(--fs);font-weight:400;font-size:clamp(34px,5.8svh,62px);line-height:1.3;margin:2px 0;color:#fff;text-shadow:0 0 1px #fff,0 0 12px var(--wg),0 0 30px var(--wg)}.in-frame.st-wamid .wm-end .nm{font-size:32px}
  .wi.st-wamid .wm-end .wm-at{margin:2px 0 0;font-size:16px;line-height:1.5}
  .wi.st-wamid .wm-end .by{position:absolute;bottom:max(1.6svh,12px);left:50%;translate:-50% 0;width:max-content;margin:0;font-weight:500;font-size:13px}.wi.st-wamid .wm-end .by a{color:inherit}
  @media(prefers-reduced-motion:no-preference){.st-wamid .wm-tap svg{animation:wmTap 1.9s ease-in-out infinite}}
  @media(prefers-reduced-motion:reduce){.st-wamid .wm-gal figure{transition:none}}
  @keyframes wmTap{50%{transform:translateY(3px)}}
  @media(orientation:landscape) and (max-height:520px){.wm-card:not(.in-frame *){top:3svh;left:auto;right:3%;translate:none;width:38%}.wm-card:not(.in-frame *) .names{font-size:30px}.wm-card:not(.in-frame *) :is(.lx-to,.wm-hl,.wm-wh,.wm-dt){font-size:12px}.wi.wi.wi.st-wamid:not(.in-frame) .wm-tap{display:none}.wi.wi.wi.st-wamid:not(.in-frame) .wm-end .wrap{inset:6svh 3% auto auto;width:36%}.wi.st-wamid:not(.in-frame) .wm-end :is(.sc,.wm-at){font-size:13px}}
  @container (min-width:1000px){
W.st-wamid .wm-end :is(.sc,.wm-at){font-size:clamp(18px,2.2svh,24px)}
    W.st-wamid section:not(.wm-free)>.wrap{max-width:860px;padding:30px 60px 50px}
    W.st-wamid [data-s=rsvp] .lx-card{padding:0}
    W.st-wamid [data-s=letter]>.wrap:has(.wm-ph){max-width:980px;display:grid;grid-template-columns:350px 1fr;gap:0 58px;align-items:center;padding:40px 58px 54px}
    W.st-wamid .wm-ph{margin:0}W.st-wamid .wm-band{max-width:470px}
    W.st-wamid [data-s=events]>.wrap{max-width:1000px;align-items:stretch}W.st-wamid [data-s=events]>.wrap>.wm-h{flex:0 0 auto;margin-inline:30%}
    W.st-wamid [data-s=events]>.wrap>.wm-ev{flex:0 1 calc(50% - 26px);max-width:450px;min-width:0;margin-inline:0;padding:34px 40px 46px}
    W.st-wamid .lx-cd{justify-content:center;gap:22px}W.st-wamid .lx-cd div{flex:0 1 126px}W.st-wamid .lx-cd div b{font-size:42px}W.st-wamid .lx-cd div span{font-size:16px}
    W.st-wamid .wm-gal{width:320px}
  }`.replace(/\bW(?=\.)/g, '.wi.wi.wi');
  let done = false;
  function ensureCss() { if (done) return; done = true; const s = document.createElement('style'); s.id = 'waad-wamid-css'; s.textContent = CSS; document.head.appendChild(s); }
  const poster = (tpl, small) => `img/art/wamid${tpl.va ? '-' + tpl.va : ''}${small ? '-t' : ''}.webp`;
  function vars(tpl) { const L = tpl.lux; return { '--poster': `url(${poster(tpl)})`, '--ln3': L.line || '#D88A7C', '--shade': 'rgba(0,0,0,.6)', ...glow(tpl) }; }

  const glow = tpl => ({ '--wl': tpl.lux.words || '#FFF1EC', '--wg': tpl.lux.halo || 'rgba(255,120,104,.75)', '--wd': tpl.p.bg });

  // three small jewels: the day, the hour, the place — gold lines with pearls
  let uid = 0;
  const jewel = kind => { const g = 'wmg' + (++uid), pr = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${g}p)" stroke="none"/>`, ring = (cx, cy, R, n, r) => Array.from({ length: n }, (_, i) => pr((cx + R * Math.cos(i / n * 2 * PI)).toFixed(1), (cy + R * Math.sin(i / n * 2 * PI)).toFixed(1), r)).join('');
    const art = { day: `<path d="M15 20h34v31a3 3 0 0 1-3 3H18a3 3 0 0 1-3-3zM15 29h34"/><path d="M24 14v10M40 14v10" stroke-width="2.600"/><path d="M32 47.500c-6-4-7.500-6.600-7.500-9 0-4 5.500-4.700 7.500-1 2-3.700 7.500-3 7.500 1 0 2.400-1.500 5-7.500 9z" fill="url(#${g})" stroke="none"/>${pr(24, 13, 2.600)}${pr(40, 13, 2.600)}${pr(15, 54, 1.900)}${pr(49, 54, 1.900)}`,
      hour: `<circle cx="32" cy="34" r="17"/><circle cx="32" cy="34" r="13.500" stroke-width=".8"/><path d="M32 25v9l6 4.500" stroke-width="2.200"/>${ring(32, 34, 20.500, 24, 1.500)}${pr(32, 34, 2)}`,
      place: `<path d="M32 56C21 43 16 36 16 28a16 16 0 0 1 32 0c0 8-5 15-16 28z"/><path d="M25 35v-7a7 7 0 0 1 14 0v7M22.500 35h19M28.500 35v-6.500a3.500 3.500 0 0 1 7 0V35" stroke-width="1.500"/>${pr(32, 10.500, 2.600)}${pr(32, 57, 2.200)}${pr(15.500, 28, 1.700)}${pr(48.500, 28, 1.700)}` }[kind];
    return `<svg class="wm-ch" viewBox="0 6 64 54" fill="none" stroke="url(#${g})" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><defs><linearGradient id="${g}" gradientUnits="userSpaceOnUse" x1="14" y1="12" x2="50" y2="56"><stop stop-color="#E9C88E"/><stop offset=".45" stop-color="#B07A38"/><stop offset=".62" stop-color="#F0D6A2"/><stop offset="1" stop-color="#9A6428"/></linearGradient><radialGradient id="${g}p" cx=".35" cy=".3" r=".8"><stop offset=".1" stop-color="#fff"/><stop offset=".5" stop-color="#F4E8DC"/><stop offset="1" stop-color="#BFA38A"/></radialGradient></defs>${art}</svg>`; };

  // the words of the hero, for the page and for the opening
  const card = (w, esc) => `${w.to ? `<div class="lx-to">${esc(w.to)}</div>` : ''}${w.hl ? `<p class="wm-hl">${esc(w.hl)}</p>` : ''}<div class="names" role="heading" aria-level="1">${w.names.map(x => `<span>${esc(x)}</span>`).join(`<i>${/[A-Za-z]/.test(w.names.join('')) ? '&amp;' : 'و'}</i>`)}</div>${w.say ? `<p class="wm-hl wm-say">${esc(w.say)}</p>` : ''}${w.date ? `<p class="wm-dt">${esc(w.date)}</p>` : ''}${w.where ? `<p class="wm-wh">${esc(w.where)}</p>` : ''}`;

  function patch(S, c) {
    const { tpl, d, g, esc, nl, fmt, NM, events, photos, cover, T, h } = c;
    if (tpl.st !== 'wamid') return;
    ensureCss();
    const { evBtns, pair, where } = h;
    const gap = () => `<div class="wm-gap" aria-hidden="true"></div>`;
    const print = (src, alt) => `<div class="wm-ph" data-rv><img src="${esc(src)}" alt="${alt}" loading="lazy"></div>`;
    const ar = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;
    const last = events.slice().sort((a, b) => String(a.date || '').localeCompare(String(b.date || ''))).pop() || {}, lt = last.date ? fmt(last.date, last.time, d.months) : null, mn = c.main || events[0] || {}, date = /^\d{4}-\d\d-\d\d/.test(mn.date || '') ? mn.date.slice(0, 10).split('-').reverse().join(' ') : '', N2 = NM(d, '\u0001', x => x).split('\u0001').map(x => x.trim()).filter(Boolean);
    S.hero = `<header class="lx-hero st-hero"><div class="wm-card">${card({ to: g ? `إلى ${g.name}` : '', hl: d.hosts || 'بكل الحب والفرح', names: N2, say: d.headline || 'نتشرف بدعوتكم لحضور حفل زفافنا', date, where: where || '' }, esc)}</div><div class="wm-tap" aria-hidden="true"><span>مرّروا للأسفل</span>${ar('M6 9l6 6 6-6')}</div></header>`;
    S.letter = `<section><div class="wrap">${cover ? print(cover, pair ? 'صورة العروسين' : 'صورة') : ''}<div><h2 class="sc" data-rv>${T('letter', esc(d.greeting || 'أحبّاءنا الأعزاء'))}</h2>${d.hosts || d.intro ? `<p class="lead" data-rv="1">${esc(d.hosts || '')} ${esc(d.intro || '')}</p>` : ''}${d.welcome ? `<p class="lead" data-rv="2" data-read>${nl(d.welcome)}</p>` : ''}</div></div></section>`;
    if (events.length) S.events = `<section class="wm-free"><div class="wrap"><h2 class="sc wm-h" data-rv>${T('events', 'المناسبات')}</h2>${events.map((e, i) => { const x = fmt(e.date, e.time, d.months); return `<article class="wm-ev" data-rv="${i % 2}"><h3>${esc(e.name)}</h3>${jewel('day')}<p class="d">${esc(x.day)}، ${esc(x.greg)}</p><p class="m">${esc(x.hijri)}</p><i class="wm-ln"></i>${jewel('hour')}<p class="d">الساعة ${esc(x.time)}</p><i class="wm-ln"></i>${jewel('place')}<p class="d"><b>${esc(e.venue)}</b></p>${e.address ? `<p class="m">${esc(e.address)}</p>` : ''}${evBtns(e)}</article>`; }).join('')}</div></section>`;
    const verse = d.showVerse && d.verse;
    S.band1 = verse ? `<section>${gap()}<div class="wrap"><p class="lead" data-rv style="font-family:'Amiri',serif;margin:0 auto">﴿ ${esc(d.verse)} ﴾</p></div></section>` : photos[1] ? `<section class="wm-free">${gap()}<div class="wm-band">${print(photos[1], 'صورة')}</div></section>` : '';
    S.band2 = '';
    if (d.story) S.story = `<section>${S.band1 ? '' : gap()}<div class="wrap"><h2 class="sc" data-rv>${T('story', 'ومن هنا تبدأ حكايتنا')}</h2><p class="lead" data-read>${esc(d.story).replace(/\n/g, '<br>')}</p></div></section>`;
    const gp = photos.slice(verse ? 1 : 2), N = gp.length;
    S.gallery = N ? `<section><div class="wrap wm-pan"><h2 class="sc" data-rv>${T('gallery', 'من قصتنا')}</h2><div class="wm-gal" role="group" aria-label="صور">${gp.map((u, i) => `<figure style="--o:${i};--a:${i}"${i ? ' aria-hidden="true"' : ''}><img src="${esc(u)}" alt="صورة ${i + 1}" loading="lazy" draggable="false"></figure>`).join('')}</div>${N > 1 ? `<div class="wm-nav"><button type="button" data-go="-1" aria-label="السابق">${ar('M15 5l-7 7 7 7')}</button><span aria-live="polite" dir="ltr">1 / ${N}</span><button type="button" data-go="1" aria-label="التالي">${ar('M9 5l7 7-7 7')}</button></div>` : ''}</div></section>` : '';
    S.closing = `<footer class="lx-close wm-end"><div class="wrap"><p class="sc" data-rv>${esc(d.closing || 'نتمنى أن نراكم')}</p><p class="nm" data-rv="1">${NM(d, ' و', esc)}</p>${lt ? `<p class="wm-at" data-rv="2">${esc(lt.day)}، ${esc(lt.greg)}<br>الساعة ${esc(lt.time)}</p>` : ''}</div><p class="by">صُنعت بحب مع <b>وعد</b></p></footer>`;
  }

  const fontOf = wi => (getComputedStyle(wi).getPropertyValue('--fs') || '').split(',')[0].replace(/["']/g, '').trim() || 'Aref Ruqaa';
  const ready = (font, t) => Promise.race([Promise.all([document.fonts.load(`40px "${font}"`, t), document.fonts.load('400 40px "Amiri"', t)]), new Promise(r => setTimeout(r, 2200))]).catch(() => {});

  function mount(wi, frame, tpl, scroller) {
    if (tpl.st !== 'wamid') return;
    Object.entries(vars(tpl)).forEach(([k, v]) => wi.style.setProperty(k, v));
    const stage = document.createElement('div'); stage.className = 'wm-stage'; wi.prepend(stage); const veil = document.createElement('div'); veil.className = 'wm-veil';
    if (frame) { const x = scroller.clientHeight || 588; stage.style.height = x + 'px'; stage.style.marginBottom = -x + 'px'; }
    const dir = wi.dir === 'ltr' ? -1 : 1, rm = SC.RM(), gaps = [...wi.querySelectorAll('.wm-gap')], end = wi.querySelector('.wm-end'), hero = wi.querySelector('.st-hero'), WN = [[hero, 0], ...gaps.map(e => [e, 1]), [end, 2]].filter(x => x[0]);
    let last = null, sc = null, t1 = 0; gallery(wi, dir);
    sc = B3.create(stage, {
      theme: B3.theme(tpl), skip: () => !!(frame || document).querySelector('.op:not(.gone)'),
      tick(S, now, v) {
        const ft = frame ? scroller.getBoundingClientRect().top : 0, vh = stage.clientHeight || 1, y = ft - wi.getBoundingClientRect().top; let best = null;
        // the scene that can be seen goes up and down with the page; between two scenes there is only satin
        WN.forEach(([e, k]) => { const r = e.getBoundingClientRect(), a = (r.top - ft) / vh, b = (r.bottom - ft) / vh, s = Math.min(b, 1) - Math.max(a, 0); if (s > 0 && (!best || s > best[0])) best = [s, k, a, b]; });
        S.win = best ? best[1] : -1; if (best) { S.top = best[2]; S.bot = best[3]; } S.pos = y / vh; const hit = best && best[1] === 2 ? best[0] : 0;
        // at the end the curtain opens once more and the heart lights up
        if (S.win === 2) { t1 = rm ? 9 : hit > .55 || t1 > 0 ? t1 + v.dt : 0; S.op = E(t1, .2, 3.2); S.fin = SC.clamp((t1 - 2.4) / 3.6, 0, 1); S.ring = .25 + .75 * E(t1, .2, 1.6); if (t1 > 5 && t1 - v.dt <= 5 && !rm) S.joy(); } else { if (!best) t1 = 0; S.op = 1; S.fin = 0; S.ring = 1; }
        const w = best ? 1 - best[0] : 1; S.calm = S.calm == null || rm ? w : SC.lerp(S.calm, w, .12); veil.style.opacity = (E(S.calm, .4, 1) * .40).toFixed(3);
        if (last != null && y !== last && sc && sc.touch) sc.touch(); last = y;
      }
    }); stage.append(veil);
    // a tap on the open stretches: a shower of sparks
    [hero, end, ...gaps].forEach(e => e && e.addEventListener('click', ev => { if (!ev.target.closest('a,button') && sc && sc.state && !rm) sc.state.joy(); }));
  }

  // the photos: swipe or use the buttons; the pictures slide by
  function gallery(wi, dir) {
    wi.querySelectorAll('.wm-gal').forEach(el => {
      const F = [...el.children], nav = el.nextElementSibling, n = F.length, has = nav && nav.matches('.wm-nav'); let i = 0, x0 = null, dx = 0;
      const lay = f => F.forEach((e, j) => { const o = j - i + f, a = Math.min(3, Math.abs(o)); e.style.setProperty('--o', (o < -3 ? -3 : o > 3 ? 3 : o) * -dir); e.style.setProperty('--a', a); e.style.zIndex = 20 - Math.round(a * 5); });
      const show = k => { i = SC.clamp(k, 0, n - 1); lay(0); F.forEach((e, j) => e.toggleAttribute('aria-hidden', j !== i)); if (has) { nav.children[1].textContent = `${i + 1} / ${n}`; nav.children[dir > 0 ? 2 : 0].disabled = !i; nav.children[dir > 0 ? 0 : 2].disabled = i === n - 1; } };
      if (has) nav.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) show(i - b.dataset.go * dir); }); // in Arabic the next one waits on the left
      el.addEventListener('pointerdown', e => { x0 = e.clientX; dx = 0; el.classList.add('drag'); });
      el.addEventListener('pointermove', e => { if (x0 == null) return; dx = e.clientX - x0; lay(-dx * dir / el.clientWidth); });
      const up = e => { if (x0 == null) return; x0 = null; el.classList.remove('drag'); if (e.type === 'pointerup' && Math.abs(dx) < 6) return show(i === n - 1 ? 0 : i + 1); show(Math.abs(dx) > 36 ? i + Math.sign(dx) * dir : i); };
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => el.addEventListener(t, up)); show(0);
    });
  }

  // the «breath» opening: glitter over the whole screen. It goes by a finger, by one tap, or by a breath into the microphone —
  // which is only asked for when the guest touches the words for it, is never recorded, and is closed as soon as the curtain opens
  const OPEN_CSS = `.op-breath{touch-action:none;container-type:inline-size;user-select:none;-webkit-user-select:none;overflow:hidden}.op-breath .vgl{position:absolute;inset:0;background-position:center;background-size:cover}
  @media(min-aspect-ratio:11/20){.op-breath .vgl{background-size:auto 100%;background-repeat:no-repeat}}
  .op-breath>.to{position:absolute;top:13%;bottom:auto;left:8%!important;right:8%!important;width:auto;margin:0;translate:none;transform:none;background:none;border:0;box-shadow:none;padding:0;text-align:center}
  .op-breath :is(.to,.wm-a,.wm-b){color:var(--wl)!important;font-family:'Amiri',serif;text-shadow:0 0 3px #000,0 0 10px #000,0 0 20px #000,0 0 34px #000;transition:opacity .7s}
  .op-breath>.to{font-size:20px}.op-breath .wm-a{position:absolute;top:17.5%;left:8%;right:8%;text-align:center;font-size:19px;line-height:1.6}.op-breath .wm-a b{display:block;font-weight:400;letter-spacing:.3em;font-size:15px}
  .op-breath .wm-b{position:absolute;bottom:13%;left:4%;right:4%;display:flex;flex-direction:column;align-items:center;gap:2px;text-align:center;font-size:18px;line-height:1.5}
  .op-breath .wm-b button{display:flex;flex-direction:column;align-items:center;gap:6px;min-height:48px;padding:6px 14px;border:0;background:none;color:#fff;font-family:var(--fs);font-size:clamp(36px,11cqi,54px);line-height:1.35;cursor:pointer;text-shadow:0 0 3px #000,0 0 14px #000,0 0 24px #000,0 0 12px var(--wg)}
  .op-breath .wm-b button span{display:inline-flex;align-items:center;gap:7px;font:400 15px/1.4 'Tajawal',sans-serif}.op-breath .wm-b svg{width:20px;height:20px}.op-breath .wm-b button:focus-visible{outline:2px solid var(--wl);outline-offset:2px;border-radius:12px}
  .op-breath.hear .wm-b svg{animation:wmHear 1s ease-in-out infinite}@keyframes wmHear{50%{scale:1.3}}
  .op-breath>.hint{display:none}.op-breath.off :is(.to,.wm-a,.wm-b){opacity:0;pointer-events:none}.op-breath:not(.off) .wm-card{visibility:hidden}
  .op-breath.flat .wm-card{visibility:visible}.op-breath.flat .wm-a{display:none}.op-breath.flat>.to{display:none}.op-breath.flat .wm-b{bottom:3%}
  @media(max-height:520px){.op-breath>.to{top:3%}.op-breath .wm-a{top:14%}.op-breath .wm-b{bottom:2%}.op-breath .wm-b button{font-size:32px}}`;
  const MIC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21"/></svg>';
  // listen(on): waits for a breath — loud, steady and toneless, so talk and music in the room do not count — and calls on(strength) while it lasts
  async function listen(on) {
    const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }), ctx = new (window.AudioContext || window.webkitAudioContext)(), an = ctx.createAnalyser(); an.fftSize = 2048; an.smoothingTimeConstant = .6; ctx.createMediaStreamSource(st).connect(an); if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const f = new Float32Array(an.frequencyBinCount), w = new Float32Array(2048), bin = Math.max(6, Math.round(500 / (ctx.sampleRate / 2048))); let calm = 0, n = 0, long = 0;
    const id = setInterval(() => {
      an.getFloatTimeDomainData(w); an.getFloatFrequencyData(f); let e = 0; for (const x of w) e += x * x; e = Math.sqrt(e / w.length); if (n++ < 6) { calm = Math.max(calm, Math.min(e, .04)); return; }
      // how even the sound is inside each 500 Hz: near 1 for air, near 0 for a voice
      let even = 0; for (let b = 0; b < 6; b++) { let g = 0, s = 0; for (let i = 0; i < bin; i++) { const d = Math.max(-140, f[4 + b * bin + i]); g += d; s += Math.pow(10, d / 10); } even += Math.pow(10, g / bin / 10) / (s / bin + 1e-14) / 6; }
      const loud = e > Math.max(.035, calm * 3) && even > .42; long = loud ? long + 1 : Math.max(0, long - 2); if (long > 4) on(Math.min(1, .35 + e * 3));
    }, 45);
    return () => { clearInterval(id); st.getTracks().forEach(t => t.stop()); ctx.close().catch(() => {}); };
  }
  const scene = (p, o) => ({
    wait: SC.RM() ? 50 : SC.supported() ? 9000 : 900,
    html: `<div class="vgl"></div>`,
    after(d) {
      if (!document.getElementById('waad-breath-css')) { const s = document.createElement('style'); s.id = 'waad-breath-css'; s.textContent = OPEN_CSS; document.head.appendChild(s); } ensureCss();
      const own = o.tpl && o.tpl.lux && o.tpl.lux.wamid, tpl = own ? o.tpl : window.WaadTemplates.resolve('wamid', [], null), rm = SC.RM(), host = d.querySelector('.vgl'); Object.entries(glow(tpl)).forEach(([k, v]) => d.style.setProperty(k, v)); d.style.background = tpl.p.bg;
      const tmp = document.createElement('div'); tmp.innerHTML = o.names || ''; const nm = tmp.textContent.split('&').map(x => x.trim()).filter(Boolean), ini = nm.map(x => [...x][0]).join(' & '), E2 = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
      const page = d.parentNode && d.parentNode.querySelector && d.parentNode.querySelector('.wi') || document.querySelector('.wi'), en = !!page && page.dir === 'ltr', I = window.WaadI18n, T = s => en && I && I.tr(s) || s;
      const box = document.createElement('div'); box.className = 'wm-ov'; box.dir = en ? 'ltr' : 'rtl'; box.innerHTML = `<div class="wm-a">${T('دعوة مخبأة تحت البريق')}<b dir="auto">${E2(ini)}</b></div><div class="wm-b"><button type="button">${T('انفخوا على البريق')}<span>${MIC}<em style="font-style:normal">${T('المسوا هنا لتشغيل النفخ')}</em></span></button><small style="font-size:16px">${T('أو امسحوه بإصبعكم')}</small></div>`; d.append(box);
      const btn = box.querySelector('button'), say = box.querySelector('em');
      // the same words as on the page, in the same place
      const words = () => { const src = (d.parentNode && d.parentNode.querySelector && d.parentNode.querySelector('.wi .wm-card')) || document.querySelector('.wi .wm-card'), c = document.createElement('div'); c.className = 'wm-card'; c.innerHTML = src ? src.innerHTML : card({ names: nm, date: (o.date || '').replace(/[. ]+/g, ' ').trim() }, E2); c.dir = src ? getComputedStyle(src).direction : 'rtl'; if (d.closest('.phone')) c.classList.add('in-frame'); return c; };
      const write = () => { const c = words(); let w = rm ? 0 : 2.5; c.querySelectorAll(':scope>*').forEach(e => { const L = e.matches('.names') ? [...e.children] : [e]; L.forEach(x => { const k = x.parentNode === c ? 1 : x.tagName === 'I' ? .4 : 1.35; x.style.setProperty('--w', w.toFixed(2) + 's'); x.style.setProperty('--t', k + 's'); w += k * .62; }); }); if (!rm) c.classList.add('wm-write'); d.append(c); };
      if (!SC.supported() || rm) { if (!SC.supported()) host.style.backgroundImage = `url(${poster(tpl)})`; d.classList.add('flat'); btn.innerHTML = T('ادخلوا'); box.querySelector('small').remove(); d.append(words()); if (!SC.supported()) return; }
      const G = B3.glitter(); let t0 = 0, stop = null, wind = 0, auto = null, pt = null, far = 0, over = false; if (rm) G.clear();
      const quiet = () => { if (stop) { stop(); stop = null; } d.classList.remove('hear'); };
      const open = () => { if (over) return; over = true; d.click(); }, off = () => d.classList.add('off'), place = e => { const r = d.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, r.width / r.height]; };
      // one click of the frame around means «open»: here it only comes when the glitter is gone
      d.addEventListener('click', e => { if (over || rm) return; if (btn.contains(e.target)) { e.stopImmediatePropagation(); if (!e.detail) { breathe([.5, .6]); return; } hear(); return; } if (e.isTrusted) { e.stopImmediatePropagation(); return; } over = true; off(); if (!auto) breathe([.45, .6]); }, true);
      d.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { if (btn === document.activeElement && e.key === ' ') return; e.preventDefault(); e.stopImmediatePropagation(); if (rm) return d.click(); breathe([.45, .6]); } }, true);
      const breathe = q => { if (!auto) auto = { x: q[0], y: q[1], u: 0 }; off(); };
      const hear = () => { if (stop) return; if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { say.textContent = T('امسحوا البريق بإصبعكم'); return; } let live = true; stop = () => { live = false; }; listen(k => { wind = Math.max(wind, k); off(); }).then(f => { if (!live || over) return f(); stop = f; const wt = setInterval(() => { if (!stop || !d.isConnected) { clearInterval(wt); quiet(); } }, 800); d.classList.add('hear'); say.textContent = T('انفخوا الآن'); }).catch(() => { stop = null; say.textContent = T('امسحوا البريق بإصبعكم'); }); };
      d.addEventListener('pointerdown', e => { if (rm || over || btn.contains(e.target)) return; pt = place(e); far = 0; try { d.setPointerCapture(e.pointerId); } catch (x) {} });
      d.addEventListener('pointermove', e => { if (!pt || over) return; const q = place(e), dx = q[0] - pt[0], dy = q[1] - pt[1], l = Math.hypot(dx * q[2], dy); far += l; if (far > .02) off(); const n = Math.max(1, Math.ceil(l / .03)); for (let i = 1; i <= n; i++) G.take(pt[0] + dx * i / n, pt[1] + dy * i / n, .115, .55, dx * 1.5, dy * 1.5, q[2]); pt = q; });
      ['pointerup', 'pointercancel'].forEach(k => d.addEventListener(k, e => { if (!pt) return; if (k === 'pointerup' && far < .02) breathe(pt); pt = null; }));
      ready(fontOf(d), nm.join('') + 'انفخوا على البريق');
      let gone = 0; B3.create(host, { theme: B3.theme(tpl), tick(S, now, v) {
        const dt = v.dt; S.G = G; S.win = 0; S.top = 0; S.bot = 1; S.pos = 0;
        if (auto && auto.u < 1.7) { auto.u += dt; const k = auto.u / 1.7; G.take(auto.x, auto.y, .12 + 1.05 * k, dt * 2.6, (Math.random() - .5) * .5, -.25, v.asp); }
        if (wind > .02) { G.take(.5 + .25 * Math.sin(now * .0013), .62 + .14 * Math.sin(now * .0021), .30 + .55 * wind, dt * 1.9 * wind, .25 * Math.sin(now * .003), -.5 * wind, v.asp); wind *= Math.pow(.05, dt); }
        if (!rm && !over && G.left < .60) open(); if (over && G.left > 0) G.fall(dt * (auto ? .55 : .75));
        if (d.classList.contains('go') && !t0) { t0 = now; over = true; off(); quiet(); write(); }
        const u = rm ? 99 : t0 ? (now - t0) * (d.pace || 1) / 1000 : 0; if (u > 1.2 && !gone) gone = 1; S.op = E(u, .9, 6.2); S.mv = E(u, .9, 1.6) * (1 - E(u, 5, 7)); S.ring = E(u, .5, 2.2); if (!d.isConnected) quiet();
      } }); const look = new MutationObserver(() => { if (d.classList.contains('gone')) { quiet(); look.disconnect(); } }); look.observe(d, { attributes: true, attributeFilter: ['class'] });
    }
  });

  window.WaadWamid = { patch, mount, ensureCss, vars, poster, scene };
})();
