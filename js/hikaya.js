/* Waad — «hikaya»: the invitation as a pop-up book. The page turns the leaves of hikaya3d.js; sections are stacked sheets
   of paper that unfold as they arrive, and the photos are an album whose leaves turn. Also the «popbook» opening: the
   names are printed in foil on the cover, which opens on the first scene. */
(function () {
  'use strict';
  const SC = window.WaadScene, H3 = window.WaadHikaya3D, E = SC.ease, mixp = (a, b, t) => { const o = {}; for (const k in a) o[k] = SC.lerp(a[k], b[k] == null ? a[k] : b[k], t); return o; };
  const CSS = `
  .wi.wi.st-hikaya{overflow:clip;--rim:var(--ln3,#D2A254);--s1:color-mix(in srgb,var(--card) 60%,var(--ac) 22%);--s2:color-mix(in srgb,var(--card) 72%,var(--rim) 28%)}
  .st-hikaya .h-stage{position:sticky;top:0;height:100vh;height:100lvh;margin-bottom:-100vh;margin-bottom:-100lvh;z-index:0;overflow:hidden;background:var(--bg) var(--poster) 50% 50%/cover no-repeat;pointer-events:none}
  .st-hikaya .h-stage canvas{opacity:0;transition:opacity .5s}.st-hikaya .h-stage canvas[data-ready]{opacity:1}
  .st-hikaya>:not(.h-stage,.mus,.wlang){position:relative;z-index:1}
  .wi.wi.st-hikaya section{padding:34px 0;background:none;perspective:1300px}
  .wi.wi.st-hikaya h2.sc{font-family:var(--fs);font-weight:400;font-size:clamp(30px,9cqi,42px)}
  /* a section: three sheets of paper, the top one stitched */
  .wi.wi.st-hikaya section:not(.h-free)>.wrap,.wi.wi.st-hikaya .h-ev{position:relative;width:calc(100% - 46px);box-sizing:border-box;max-width:490px;margin-inline:auto;padding:54px 28px 46px;border-radius:5px;background:var(--card);box-shadow:0 1px 0 rgba(255,255,255,.6) inset,0 22px 34px -22px var(--shade)}
  .wi.wi.st-hikaya section:not(.h-free)>.wrap:before,.wi.wi.st-hikaya section:not(.h-free)>.wrap:after,.st-hikaya .h-ev:before,.st-hikaya .h-ev:after{content:"";position:absolute;inset:0;border-radius:5px;z-index:-1;pointer-events:none;box-shadow:0 16px 26px -16px var(--shade)}
  .wi.wi.st-hikaya section:not(.h-free)>.wrap:before,.st-hikaya .h-ev:before{background:var(--s2);transform:rotate(1.5deg) translate(4px,3px)}
  .wi.wi.st-hikaya section:not(.h-free)>.wrap:after,.st-hikaya .h-ev:after{background:var(--s1);transform:rotate(-1.9deg) translate(-4px,5px);z-index:-2}
  .wi.wi.st-hikaya section:not(.h-free)>.wrap,.st-hikaya .h-ev{isolation:isolate}
  .wi.wi.st-hikaya section:not(.h-free)>.wrap{background:none;box-shadow:none}
  .st-hikaya .h-top{position:absolute;inset:0;z-index:-1;border-radius:5px;background:var(--card);box-shadow:0 14px 22px -14px var(--shade);pointer-events:none}
  .st-hikaya .h-top:after{content:"";position:absolute;inset:10px;border:1.5px dashed var(--rim);border-radius:3px;opacity:.75}
  .wi.wi.wi.wi.st-hikaya .h-top{grid-area:auto;width:auto;max-width:none;margin:0;inset:0}
  .wi.wi.st-hikaya .h-ev{background:none;box-shadow:none}
  .wi.st-hikaya .lx-card{border:0;background:none;box-shadow:none;padding:6px 0 0;margin:0}
  .wi.st-hikaya .lx-card .lx-notch{display:none}
  .wi.wi.st-hikaya .lx-card:has(>.lx-pill){margin-top:36px;padding-top:38px}
  .wi.wi.st-hikaya .b{border-radius:6px}
  /* hero: the words above the open book */
  .wi.wi.st-hikaya .st-hero{min-height:100svh;display:flex;flex-direction:column;justify-content:flex-start;align-items:center;padding:13svh 20px 0!important;box-sizing:border-box;background:none;text-align:center}
  .wi.in-frame.in-frame.st-hikaya .st-hero{min-height:590px;padding-top:74px!important}
  .st-hikaya .st-hero .lx-to{margin:0 0 10px;background:var(--card);border:0;border-radius:4px;color:var(--ink);rotate:-1.5deg;box-shadow:0 8px 14px -8px var(--shade)}
  .st-hikaya .h-hl{margin:0;font-size:17px;color:var(--ink)}
  .st-hikaya .names{font-family:var(--fs);font-size:clamp(52px,17.5cqi,96px);line-height:1.22;margin:2px 0 0;color:var(--ink);text-shadow:0 1px 0 var(--card),0 3px 0 var(--s2),0 10px 14px var(--shade)}
  .st-hikaya .names i{font-style:normal;font-size:.5em;color:var(--ac);padding:0 .18em;vertical-align:.16em}
  .st-hikaya .h-dt{margin:8px 0 0;font-size:17px;line-height:1.65;color:var(--ink)}.st-hikaya .h-dt b{font-weight:500}
  .st-hikaya .h-go{position:absolute;bottom:max(12svh,98px);left:50%;translate:-50% 0;display:grid;place-items:center;width:52px;height:34px;border-radius:5px;background:var(--card);box-shadow:0 10px 16px -8px var(--shade);color:var(--ac)}
  .wi.in-frame.st-hikaya .h-go{bottom:34px}.st-hikaya .h-go svg{width:18px;height:18px}
  .st-hikaya .h-gap{height:calc(128svh*var(--gp,1))}.wi.in-frame.st-hikaya .h-gap{height:calc(700px*var(--gp,1))}
  /* photos: printed, held by paper corners */
  .st-hikaya .h-ph{position:relative;margin:-14px -4px 30px;padding:9px;border-radius:3px;background:#fff;box-shadow:0 12px 20px -12px var(--shade);rotate:-1.2deg}
  .wi.is-dark.st-hikaya .h-ph{background:#F3EEE4}
  .st-hikaya .h-ph img{display:block;width:100%;aspect-ratio:4/5;object-fit:cover;border-radius:2px}
  .st-hikaya .h-ph:before,.st-hikaya .h-ph:after{content:"";position:absolute;width:46px;height:46px;background:linear-gradient(135deg,var(--ac) 50%,transparent 50.5%);filter:drop-shadow(0 2px 2px rgba(0,0,0,.2))}
  .st-hikaya .h-ph:before{top:-5px;left:-5px}.st-hikaya .h-ph:after{bottom:-5px;right:-5px;transform:rotate(180deg)}
  .st-hikaya .h-band{width:calc(100% - 56px);max-width:470px;margin:0 auto}.st-hikaya .h-band .h-ph{margin:0}
  /* countdown: tear-off calendar leaves */
  .wi.wi.st-hikaya .lx-cd{gap:9px}.wi.wi.st-hikaya .lx-cd em{display:none}
  .wi.wi.st-hikaya .lx-cd div{position:relative;flex:1 1 0;min-width:0;max-width:112px;padding:24px 2px 11px;border-radius:5px;background:linear-gradient(180deg,var(--ac) 13px,var(--soft) 13.5px);box-shadow:0 3px 0 -1px var(--card),0 4px 0 -1px var(--rim),0 12px 14px -8px var(--shade)}
  .wi.wi.st-hikaya .lx-cd div:before{content:"";position:absolute;top:4px;left:22%;right:22%;height:5px;background:radial-gradient(circle at 3px 50%,var(--card) 2.5px,transparent 3px) 0 0/100% 100% no-repeat,radial-gradient(circle at calc(100% - 3px) 50%,var(--card) 2.5px,transparent 3px)}
  .wi.wi.st-hikaya .lx-cd b{font-size:clamp(27px,8.6cqi,40px);font-weight:500;transform-origin:50% -20%}
  .wi.st-hikaya .cd b.tk{animation:hTear .5s cubic-bezier(.3,1.3,.5,1)}
  @keyframes hTear{from{transform:rotate(-14deg) translateY(-14px);opacity:0}}
  .wi.wi.st-hikaya h2.h-h{width:max-content;max-width:88%;box-sizing:border-box;margin-inline:auto;padding:6px 30px 13px;border-radius:4px;background:var(--card);rotate:-1.2deg;box-shadow:3px 4px 0 -1px var(--s2),0 16px 20px -14px var(--shade)}
  .wi.wi.st-hikaya section.h-free>.wrap{padding:0}
  .wi.wi.st-hikaya .h-ev{margin-top:34px}
  .st-hikaya .h-ev .sti{width:48px;height:48px;color:var(--ac)}
  .st-hikaya .h-ev h3{font-family:var(--fs);font-weight:400;font-size:clamp(28px,8.4cqi,36px);margin:8px 0 6px}
  .st-hikaya .h-ev p{margin:4px 0}.st-hikaya .h-ev p.m{color:var(--mu);font-size:14.5px}
  /* the album */
  .st-hikaya .h-alb{position:relative;width:min(76cqi,380px);aspect-ratio:4/5;margin:34px auto 22px;perspective:1600px;touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none}
  .st-hikaya .h-alb:before{content:"";position:absolute;inset:-11px -11px -13px;border-radius:7px;background:var(--cloth);box-shadow:0 34px 44px -26px var(--shade),0 2px 0 rgba(255,255,255,.18) inset}
  .st-hikaya .h-alb figure{position:absolute;inset:0;margin:0;padding:12px;border-radius:3px;background:#FFFDF8;box-shadow:0 0 0 1px rgba(60,30,30,.08),-2px 1px 4px rgba(60,20,30,.14);transform-origin:100% 50%;transform:translate(calc(var(--k)*-1.6px),calc(var(--k)*1.6px));transition:transform .95s cubic-bezier(.5,.05,.25,1),opacity .25s .62s,filter .9s;backface-visibility:visible}
  .wi[dir=ltr].st-hikaya .h-alb figure{transform-origin:0 50%}
  .st-hikaya .h-alb figure.off{transform:rotateY(calc(var(--d,1)*158deg)) skewY(calc(var(--d,1)*-3deg));opacity:0;filter:brightness(.8);pointer-events:none}
  .st-hikaya .h-alb img{display:block;width:100%;height:100%;object-fit:cover;border-radius:2px;pointer-events:none}
  .st-hikaya .h-nav{position:relative;display:flex;justify-content:center;align-items:center;gap:16px;direction:ltr}
  .st-hikaya .h-nav button{width:48px;height:48px;border:0;border-radius:6px;background:var(--card);box-shadow:0 10px 16px -8px var(--shade);color:var(--ink);cursor:pointer;display:grid;place-items:center}
  .st-hikaya .h-nav button[disabled]{opacity:.4;cursor:default}
  .st-hikaya .h-nav svg{width:20px;height:20px}.st-hikaya .h-nav span{min-width:64px;text-align:center;padding:5px 10px;border-radius:5px;background:var(--card);color:var(--ink);font-size:15px}
  /* closing */
  .wi.wi.st-hikaya .h-end{min-height:100svh;margin-top:calc(96svh*var(--gp,1));display:flex;flex-direction:column;align-items:center;padding:17svh 20px 0;background:none;box-sizing:border-box;text-align:center}
  .wi.in-frame.in-frame.st-hikaya .h-end{min-height:588px;margin-top:calc(520px*var(--gp,1));padding-top:90px}
  .wi.st-hikaya .h-end .wrap{padding:0}
  .wi.st-hikaya .h-end .sc{font-family:var(--fb);font-size:18px;line-height:1.6;margin:0;color:var(--ink)}
  .wi.st-hikaya .h-end .nm{font-family:var(--fs);font-size:clamp(46px,15cqi,84px);line-height:1.35;margin:0;color:var(--ink);text-shadow:0 1px 0 var(--card),0 3px 0 var(--s2),0 10px 14px var(--shade)}
  .wi.st-hikaya .h-end .by{position:absolute;bottom:max(12svh,94px);left:50%;translate:-50% 0;width:max-content;margin:0;font-size:13px;color:var(--ink);padding:5px 16px;border-radius:4px;background:var(--card);box-shadow:0 8px 14px -8px var(--shade)}
  .wi.in-frame.st-hikaya .h-end .by{bottom:28px}
  @media(prefers-reduced-motion:no-preference){.st-hikaya .h-go svg{animation:hGo 1.7s ease-in-out infinite}
    .wi .h-ev.rv{transform:perspective(1100px) rotateX(-58deg);transform-origin:50% 0}.wi .h-ev.rv-in.rv-in{transform:none}}
  @media(prefers-reduced-motion:reduce){.st-hikaya .h-alb figure{transition:opacity .2s}}
  @keyframes hGo{50%{translate:0 4px}}
  @media(orientation:landscape){@container (min-width:560px){
    W.st-hikaya .st-hero,W.st-hikaya .h-end{width:48%;margin-inline-end:auto;justify-content:center;padding:0 3cqi 6svh!important}
    .st-hikaya .names{font-size:clamp(38px,8.8cqi,156px)}.st-hikaya .h-go{display:none!important}.wi.st-hikaya .h-end .nm{font-size:clamp(34px,7.4cqi,120px)}.wi.st-hikaya .h-end .by{position:static;translate:none;margin-top:22px}}}
  @container (min-width:1000px){
    W.st-hikaya .h-hl{font-size:23px}W.st-hikaya .h-dt{font-size:24px}W.st-hikaya .h-end .sc{font-size:24px}
    W.st-hikaya section:not(.h-free)>.wrap{max-width:860px;padding:78px 78px 68px}
    W.st-hikaya [data-s=rsvp] .lx-card{padding:0}
    W.st-hikaya [data-s=letter]>.wrap:has(.h-ph){max-width:980px;display:grid;grid-template-columns:350px 1fr;gap:0 58px;align-items:center}
    W.st-hikaya .h-ph{margin:0}W.st-hikaya .h-band{max-width:470px}
    W.st-hikaya [data-s=events]>.wrap{max-width:1000px;align-items:stretch}W.st-hikaya [data-s=events]>.wrap>.h-h{flex:0 0 auto;margin-inline:30%}
    W.st-hikaya [data-s=events]>.wrap>.h-ev{flex:0 1 calc(50% - 26px);max-width:450px;min-width:0;margin-inline:0;padding:64px 40px 54px}
    W.st-hikaya .lx-cd{gap:22px}W.st-hikaya .lx-cd div{flex:0 1 136px;max-width:136px;padding:36px 8px 18px}W.st-hikaya .lx-cd b{font-size:56px}
    W.st-hikaya .h-alb{width:430px}
  }`.replace(/\bW(?=\.)/g, '.wi.wi.wi');
  let done = false;
  function ensureCss() { if (done) return; done = true; const s = document.createElement('style'); s.id = 'waad-hikaya-css'; s.textContent = CSS; document.head.appendChild(s); }
  const poster = (tpl, small) => `img/art/hikaya${tpl.va ? '-' + tpl.va : ''}${small ? '-t' : ''}.webp`;
  function vars(tpl) { return { '--poster': `url(${poster(tpl)})`, '--ln3': (tpl.lux || {}).line || '#D2A254', '--cloth': tpl.lux.paper.cloth, '--shade': tpl.dark ? 'rgba(3,6,26,.8)' : 'rgba(80,40,40,.5)' }; }

  function patch(S, c) {
    const { tpl, d, g, esc, nl, fmt, NM, events, photos, cover, T, h } = c;
    if (tpl.st !== 'hikaya') return;
    ensureCss();
    const { icon, iconFor, nwords, evBtns, pair, day, where } = h, top = '<i class="h-top" aria-hidden="true"></i>';
    const gap = n => `<div class="h-gap" data-pose="turn" data-open="${n}" aria-hidden="true"></div>`;
    const print = (src, alt) => `<div class="h-ph" data-rv><img src="${esc(src)}" alt="${alt}" loading="lazy"></div>`;
    const ar = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;
    Object.keys(S).forEach(k => { if (typeof S[k] === 'string' && !/hero|letter|events|band|story|gallery|closing/.test(k)) S[k] = S[k].replace('<div class="wrap">', '<div class="wrap">' + top); });
    S.hero = `<header class="lx-hero st-hero" data-pose="hero">${g ? `<div class="lx-to" data-rv>إلى ${esc(g.name)}</div>` : ''}<p class="h-hl" data-rv>${esc(d.headline || 'ندعوكم لحضور حفل زفافنا')}</p>
      <div class="names" data-rv role="heading" aria-level="1">${nwords(d, NM, esc, pair ? '&amp;' : '')}</div>${day ? `<p class="h-dt" data-rv="2"><b>${esc(day.day)}، ${esc(day.greg)}</b>${where ? `<br>${esc(where)}` : ''}</p>` : ''}<div class="h-go" aria-hidden="true">${ar('M6 9l6 6 6-6')}</div></header>`;
    S.letter = `<section><div class="wrap h3">${top}${cover ? print(cover, pair ? 'صورة العروسين' : 'صورة') : ''}<div><h2 class="sc" data-rv>${T('letter', esc(d.greeting || 'أحبّاءنا الأعزاء'))}</h2>${d.hosts || d.intro ? `<p class="lead" data-rv="1">${esc(d.hosts || '')} ${esc(d.intro || '')}</p>` : ''}${d.welcome ? `<p class="lead" data-rv="2" data-read>${nl(d.welcome)}</p>` : ''}</div></div></section>`;
    if (S.countdown) S.countdown = S.countdown.replace('<section>', `<section>${gap(1)}`);
    if (events.length) S.events = `<section class="h-free"><div class="wrap"><h2 class="sc h-h" data-rv>${T('events', 'المناسبات')}</h2>${events.map((e, i) => { const x = fmt(e.date, e.time, d.months); return `<article class="h-ev" data-rv="${i % 2}">${top}${icon(iconFor(e.name))}<h3>${esc(e.name)}</h3><p>${esc(x.day)}، ${esc(x.greg)}</p><p class="m">${esc(x.hijri)}</p><p>الساعة ${esc(x.time)}</p><p><b>${esc(e.venue)}</b></p>${e.address ? `<p class="m">${esc(e.address)}</p>` : ''}${evBtns(e)}</article>`; }).join('')}</div></section>`;
    const verse = d.showVerse && d.verse;
    S.band1 = verse ? `<section>${gap(2)}<div class="wrap h3">${top}<p class="lead" data-rv style="font-family:'Amiri',serif;margin:0 auto">﴿ ${esc(d.verse)} ﴾</p></div></section>` : photos[1] ? `<section class="h-free">${gap(2)}<div class="h-band">${print(photos[1], 'صورة')}</div></section>` : '';
    S.band2 = '';
    if (d.story) S.story = `<section>${S.band1 ? '' : gap(2)}<div class="wrap h3">${top}<h2 class="sc" data-rv>${T('story', 'ومن هنا تبدأ حكايتنا')}</h2><p class="lead" data-read>${esc(d.story).replace(/\n/g, '<br>')}</p></div></section>`;
    const gp = photos.slice(verse ? 1 : 2), N = gp.length;
    S.gallery = N ? `<section class="h-free">${gap(3)}<h2 class="sc h-h" data-rv>${T('gallery', 'من قصتنا')}</h2><div class="h-alb" role="group" aria-label="ألبوم الصور">${gp.map((u, i) => `<figure style="z-index:${N - i};--k:${Math.min(i, 5)}"${i ? ' aria-hidden="true"' : ''}><img src="${esc(u)}" alt="صورة ${i + 1}" loading="lazy" draggable="false"></figure>`).join('')}</div>${N > 1 ? `<div class="h-nav"><button type="button" data-go="-1" aria-label="اقلبوا الصفحة إلى اليسار">${ar('M15 5l-7 7 7 7')}</button><span aria-live="polite" dir="ltr">1 / ${N}</span><button type="button" data-go="1" aria-label="اقلبوا الصفحة إلى اليمين">${ar('M9 5l7 7-7 7')}</button></div>` : ''}</section>` : '';
    S.closing = `<footer class="lx-close h-end" data-pose="end"><div class="wrap"><p class="sc" data-rv>${esc(d.closing || 'نتمنى أن نراكم')}</p><p class="nm" data-rv="1">${NM(d, ' و', esc)}</p></div><p class="by">صُنعت بحب مع <b>وعد</b></p></footer>`;
  }

  // the camera for a section. v.asp: width / height, q: how far the section has passed
  function poseOf(k, v, dir, q) {
    const a = v.asp, wide = a > 1.05, hv = wide ? .3 : .4, fit = (w, part) => w / (hv * a * part), low = a < 1 ? SC.clamp((a - .5) * .35, 0, .12) : 0; // fit: distance at which w half-units fill that part of the width
    const base = { x: 0, y: .5, z: 0, yaw: 0, pitch: .4, dist: wide ? Math.max(fit(1.12, .48), 4.2) : Math.max(fit(1.1, 1), 4.1), hv, sx: 0, sy: wide ? 0 : -.36 - low };
    if (k === 'hero') return wide ? Object.assign(base, { sx: -.46 * dir, y: .62, yaw: .14 * dir }) : base;
    if (k === 'end') return wide ? Object.assign(base, { sx: -.46 * dir, y: .62, yaw: .1 * dir, pitch: .34 }) : Object.assign(base, { pitch: .34 });
    if (k === 'turn') return Object.assign(base, { pitch: .5 - .16 * q, yaw: (.3 - q * .5) * dir, sy: wide ? -.04 : -.1, y: .55, dist: wide ? 4.7 : Math.max(fit(1.12, 1), 4.1) });
    return Object.assign(base, { pitch: .62, sy: wide ? -.1 : -.24, dist: base.dist * 1.1 });
  }

  function mount(wi, frame, tpl, scroller) {
    if (tpl.st !== 'hikaya') return;
    Object.entries(vars(tpl)).forEach(([k, v]) => wi.style.setProperty(k, v));
    const stage = document.createElement('div'); stage.className = 'h-stage'; wi.prepend(stage);
    if (frame) { const x = scroller.clientHeight || 588; stage.style.height = x + 'px'; stage.style.marginBottom = -x + 'px'; }
    const dir = wi.dir === 'ltr' ? -1 : 1, rm = SC.RM(), gaps = [...wi.querySelectorAll('.h-gap')], end = wi.querySelector('.h-end'), cards = [...wi.querySelectorAll('.h3')];
    let cur = null, last = null, vh = 0, P = 0;
    const fol = SC.follow(wi, stage, frame, scroller, (k, v, q) => poseOf(k, v, dir, q), mixp);
    // a leaf turns while its empty stretch crosses the middle of the screen
    const leaf = ft => { let p = 0; gaps.forEach(g => { const r = g.getBoundingClientRect(); p += SC.clamp((vh * .62 - (r.top - ft)) / (r.height * .54), 0, 1); }); if (end) { const r = end.getBoundingClientRect(); p += SC.clamp((vh * 1.25 - (r.top - ft)) / (vh * .95), 0, 1); } return p; };
    const unfold = ft => cards.forEach(e => { const r = e.getBoundingClientRect(), a = r.top - ft, b = r.bottom - ft; if (b < -300 || a > vh + 300) return; const k = Math.min(1, 560 / r.height), inn = SC.clamp((a - vh * .46) / (vh * .54), 0, 1), x = -inn * 52 * k; e.style.rotate = x < -.1 ? `x ${x.toFixed(2)}deg` : ''; e.style.transformOrigin = '50% 0'; });
    album(wi, dir, rm);
    const sc = H3.create(stage, {
      theme: H3.theme(tpl), dir, order: [0].concat(gaps.map(g => +g.dataset.open), end ? [4] : []),
      warm: () => !!(frame || document).querySelector('.op:not(.gone):not(.go)'),
      skip: () => !!(frame || document).querySelector('.op:not(.gone)'),
      tick(S, now, v) {
        const ft = fol.frameTop(), t = fol.top(), w = fol.want(now, t, v); vh = fol.vh;
        const snap = !cur || rm || Math.abs(t - (last == null ? t : last)) > vh * 1.6, q = leaf(ft);
        cur = snap ? w : mixp(cur, w, .1); S.cam = cur; P = snap ? q : SC.lerp(P, q, .16); if (Math.abs(P - q) < .001) P = q; if (rm) P = Math.round(P); S.P = P;
        if (last !== t && sc && sc.touch) sc.touch(); last = t; if (!rm) unfold(ft);
      }
    });
  }

  // the photo album: a swipe or the buttons turn its leaves
  function album(wi, dir, rm) {
    wi.querySelectorAll('.h-alb').forEach(el => {
      const F = [...el.children], nav = el.nextElementSibling, n = F.length; let i = 0, x0 = null; el.style.setProperty('--d', dir);
      const show = k => { i = SC.clamp(k, 0, n - 1); F.forEach((f, j) => { f.classList.toggle('off', j < i); f.style.setProperty('--k', SC.clamp(j - i, 0, 5)); f.toggleAttribute('aria-hidden', j !== i); }); if (nav && nav.matches('.h-nav')) { nav.children[1].textContent = `${i + 1} / ${n}`; const back = nav.children[dir > 0 ? 0 : 2], fwd = nav.children[dir > 0 ? 2 : 0]; back.disabled = !i; fwd.disabled = i === n - 1; } };
      // the spine is on the right in Arabic: the leaf goes towards the right
      if (nav && nav.matches('.h-nav')) nav.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) show(i + b.dataset.go * dir); });
      el.addEventListener('pointerdown', e => { x0 = e.clientX; }); const up = e => { if (x0 == null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 34) show(i + Math.sign(dx) * dir); else if (e.type === 'pointerup' && Math.abs(dx) < 6) show(i === n - 1 ? 0 : i + 1); }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
      show(0);
    });
  }

  // the «popbook» opening
  const OPEN_CSS = `.op-popbook .pbk{position:absolute;inset:0;background-position:center;background-size:cover}
  .op-popbook .pbk-n{position:absolute;inset:19% 0 auto;text-align:center;font-size:34px}.op-popbook.gl3 .pbk-n{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);inset:0}
  .op-popbook>.to{top:8%}.op-popbook>.hint{bottom:12%}
  .op-popbook>.to,.op-popbook>.hint{width:max-content;max-width:84%;inset-inline:0;margin-inline:auto;padding:7px 20px;border-radius:5px;background:var(--pc);color:var(--pi)!important;box-shadow:0 10px 16px -10px rgba(50,20,30,.5)}
  @media(max-height:520px){.op-popbook>.hint{bottom:4%}.op-popbook>.to{top:4%}}`;
  const scene = (p, o) => ({
    wait: SC.RM() ? 50 : SC.supported() ? 3900 : 700,
    html: `<div class="pbk"></div><div class="pbk-n" style="color:${p.ink}">${o.nm}<small>${o.date || ''}</small></div>`,
    after(d) {
      if (!document.getElementById('waad-popbook-css')) { const s = document.createElement('style'); s.id = 'waad-popbook-css'; s.textContent = OPEN_CSS; document.head.appendChild(s); }
      d.style.setProperty('--pc', p.card); d.style.setProperty('--pi', p.ink);
      const own = o.tpl && o.tpl.lux && o.tpl.lux.paper, tpl = own ? o.tpl : window.WaadTemplates.resolve(o.tpl && o.tpl.dark ? 'hikayanight' : 'hikaya', [], null);
      const host = d.querySelector('.pbk'), nm = d.querySelector('.pbk-n .nm'), text = (nm ? nm.textContent : '').trim(), font = (getComputedStyle(nm || d).getPropertyValue('--fs') || '').split(',')[0].replace(/["']/g, '').trim() || 'Aref Ruqaa';
      if (!SC.supported()) { host.style.backgroundImage = `url(${poster(tpl)})`; return; } d.classList.add('gl3');
      let t0 = 0, dir = 0; const wiOf = () => d.parentNode && d.parentNode.querySelector && d.parentNode.querySelector('.wi');
      const go = () => { if (!host.isConnected) return; const wi = wiOf(); dir = wi && wi.dir === 'ltr' ? -1 : 1; H3.create(host, { dir, order: [0], theme: H3.theme(tpl), cover: () => window.WaadPaper.foil(text, o.date || '', font), tick(S, now, v) {
        if (d.classList.contains('go') && !t0) t0 = now; const u = t0 ? (now - t0) * (d.pace || 1) / 3700 : 0, wide = v.asp > 1.05, hv = wide ? .3 : .4;
        const a = { x: -.525 * dir, y: .1, z: .02, yaw: 0, pitch: 1.12, dist: Math.max(.62 / (hv * v.asp * .74), .98 / (hv * (wide ? .72 : .62))), hv, sx: 0, sy: 0 }, w = poseOf('hero', v, dir, 0);
        const idle = SC.RM() ? 0 : Math.sin(now / 1400) * .03; a.yaw = idle; S.cam = mixp(a, w, E(u, .08, .8)); S.P = -1 + E(u, .04, 1) * 1; S.P = u >= 1 ? 0 : -1 + Math.min(1, Math.pow(SC.clamp((u - .04) / .9, 0, 1), .9));
      } }); };
      Promise.race([Promise.all([document.fonts.load(`40px "${font}"`, text || 'وعد'), document.fonts.load('30px Tajawal', '0')]), new Promise(r => setTimeout(r, 1500))]).then(go, go); // the names are printed once their font is here
    }
  });

  window.WaadHikaya = { patch, mount, ensureCss, vars, poster, scene };
})();
