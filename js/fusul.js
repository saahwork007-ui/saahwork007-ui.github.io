/* Waad — «fusul»: the invitation around a glass globe (fusul3d.js). The page turns the globe a quarter for each season;
   every part of the invitation carries the mark of the season it stands in, the photos are small globes of their own, and
   a tap stirs what floats in the glass. Also the «snowglobe» opening: the mist clears and the small world appears. */
(function () {
  'use strict';
  const SC = window.WaadScene, F3 = window.WaadFusul3D, E = SC.ease, mixp = (a, b, t) => { const o = {}; for (const k in a) o[k] = SC.lerp(a[k], b[k] == null ? a[k] : b[k], t); return o; };
  const CSS = `
  .wi.wi.st-fusul{overflow:clip;--rim:var(--ln3,#C99A4E);--g0:#CF5F7C;--g1:#4E8A3E;--g2:#C8621C;--g3:#3F7CB0;--glass:color-mix(in srgb,var(--card) 97%,transparent)}
  .wi.wi.st-fusul.is-dark{--g0:#F2A9C6;--g1:#9CD08C;--g2:#F5A55C;--g3:#9FC6F2}
  .st-fusul .f-stage{position:sticky;top:0;height:100vh;height:100lvh;margin-bottom:-100vh;margin-bottom:-100lvh;z-index:0;overflow:hidden;background:var(--bg) var(--poster) 50% 50%/cover no-repeat;pointer-events:none}
  .st-fusul .f-stage canvas{opacity:0;transition:opacity .5s}.st-fusul .f-stage canvas[data-ready]{opacity:1}
  .st-fusul>:not(.f-stage,.mus,.wlang){position:relative;z-index:1}
  .wi.wi.st-fusul section{padding:26px 0;background:none}
  .wi.wi.st-fusul h2.sc{font-family:var(--fs);font-weight:400;font-size:clamp(30px,9cqi,42px)}
  /* a section: thick clear glass over paper */
  .wi.wi.st-fusul section:not(.f-free)>.wrap,.wi.wi.st-fusul .f-ev{position:relative;width:calc(100% - 36px);box-sizing:border-box;max-width:490px;margin-inline:auto;padding:30px 28px 44px;border-radius:38px;background:linear-gradient(150deg,var(--card),var(--glass) 40%);border:1px solid color-mix(in srgb,var(--light,#fff) 70%,transparent);box-shadow:0 0 0 6px color-mix(in srgb,var(--card) 34%,transparent),0 26px 44px -24px var(--shade)}
  .wi.st-fusul.is-dark section:not(.f-free)>.wrap,.wi.wi.st-fusul.is-dark .f-ev{border-color:rgba(190,205,255,.24)}
  .wi.wi.st-fusul section:not(.f-free)>.wrap:after,.st-fusul .f-ev:after{content:"";position:absolute;top:9px;inset-inline:34px;height:13px;border-radius:99px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.85) 22%,rgba(255,255,255,.2) 70%,transparent);pointer-events:none}
  .wi.st-fusul.is-dark section:not(.f-free)>.wrap:after,.st-fusul.is-dark .f-ev:after{opacity:.16}
  .st-fusul .f-ic{display:block;width:46px;height:46px;margin:0 auto 8px;color:var(--gs)}.st-fusul .f-ic svg{display:block;width:100%;height:100%}
  .st-fusul .s0{--gs:var(--g0)}.st-fusul .s1{--gs:var(--g1)}.st-fusul .s2{--gs:var(--g2)}.st-fusul .s3{--gs:var(--g3)}
  .wi.st-fusul .lx-card{border:0;background:none;box-shadow:none;padding:6px 0 0;margin:0}.wi.st-fusul .lx-card .lx-notch{display:none}
  .wi.wi.st-fusul .lx-card:has(>.lx-pill){margin-top:30px;padding-top:38px}
  .wi.wi.st-fusul .b{border-radius:99px}
  /* hero: the words above the globe */
  .wi.wi.st-fusul .st-hero{min-height:100svh;display:flex;flex-direction:column;justify-content:flex-start;align-items:center;padding:11svh 20px 0!important;box-sizing:border-box;background:none;text-align:center;touch-action:manipulation}
  .wi.in-frame.in-frame.st-fusul .st-hero{min-height:590px;padding-top:62px!important}
  .st-fusul .st-hero .lx-to{margin:0 0 10px;background:var(--glass);border:1px solid var(--rim);border-radius:99px;color:var(--ink)}
  .st-fusul .f-hl{margin:0;font-size:17px;color:var(--ink)}
  .st-fusul .names{font-family:var(--fs);font-size:clamp(50px,16.5cqi,94px);line-height:1.22;margin:2px 0 0;color:var(--ink)}
  .st-fusul .names i{font-style:normal;font-size:.5em;color:var(--ac);padding:0 .18em;vertical-align:.16em}
  .st-fusul .f-dt{margin:6px 0 0;font-size:17px;line-height:1.6;color:var(--ink)}.st-fusul .f-dt b{font-weight:500}
  .st-fusul .f-tap{position:absolute;bottom:max(7.6svh,66px);left:50%;translate:-50% 0;display:flex;align-items:center;gap:8px;width:max-content;padding:7px 18px;border-radius:99px;background:var(--glass);color:var(--ink);font-size:14.5px;box-shadow:0 8px 16px -8px var(--shade)}
  .wi.in-frame.st-fusul .f-tap{bottom:26px}.st-fusul .f-tap svg{width:15px;height:15px;color:var(--ac)}
  .st-fusul .f-gap{height:calc(134svh*var(--gp,1));touch-action:manipulation}.wi.in-frame.st-fusul .f-gap{height:calc(720px*var(--gp,1))}
  /* photos: framed in a rounded pane */
  .st-fusul .f-ph{position:relative;margin:0 0 26px;border-radius:28px;padding:7px;background:color-mix(in srgb,var(--card) 70%,var(--gs) 30%);box-shadow:0 18px 30px -20px var(--shade)}
  .st-fusul .f-ph img{display:block;width:100%;aspect-ratio:4/5;object-fit:cover;border-radius:22px}
  .st-fusul .f-ph:after{content:"";position:absolute;inset:7px;border-radius:22px;background:linear-gradient(125deg,rgba(255,255,255,.4),transparent 24%);pointer-events:none}
  .st-fusul .f-band{width:calc(100% - 44px);max-width:470px;margin:0 auto}.st-fusul .f-band .f-ph{margin:0}
  /* countdown: four glass balls on little stands */
  .wi.wi.st-fusul .lx-cd{gap:10px;margin-bottom:16px}.wi.wi.st-fusul .lx-cd em{display:none}
  .wi.wi.st-fusul .lx-cd div{position:relative;flex:1 1 0;min-width:0;max-width:118px;aspect-ratio:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:0;border-radius:50%;background:radial-gradient(circle at 50% 112%,color-mix(in srgb,var(--gs) 42%,transparent) 22%,transparent 52%),radial-gradient(circle at 32% 24%,rgba(255,255,255,.95) 0 7%,transparent 17%),radial-gradient(circle,var(--card) 48%,color-mix(in srgb,var(--gs) 26%,var(--card)) 100%);box-shadow:0 0 0 1px color-mix(in srgb,var(--gs) 45%,transparent)}
  .wi.wi.st-fusul.is-dark .lx-cd div{background:radial-gradient(circle at 50% 112%,color-mix(in srgb,var(--gs) 50%,transparent) 22%,transparent 52%),radial-gradient(circle at 32% 22%,rgba(255,255,255,.5) 0 5%,transparent 14%),radial-gradient(circle,var(--card) 48%,color-mix(in srgb,var(--gs) 26%,var(--card)) 100%)}
  .wi.wi.st-fusul .lx-cd div:before{content:"";position:absolute;bottom:-10px;left:20%;right:20%;height:13px;border-radius:4px 4px 7px 7px;background:linear-gradient(var(--rim) 3px,var(--wood) 3.5px)}
  .wi.wi.st-fusul .lx-cd b{font-size:clamp(24px,7.6cqi,36px);line-height:1.1;font-weight:500}.wi.wi.st-fusul .lx-cd span{font-size:12.5px}
  .wi.wi.st-fusul h2.f-h{width:max-content;max-width:88%;box-sizing:border-box;margin-inline:auto;padding:5px 34px 12px;border-radius:99px;background:var(--glass);box-shadow:0 16px 26px -18px var(--shade)}
  .wi.wi.st-fusul section.f-free>.wrap{padding:0}
  .wi.wi.st-fusul .f-ev{margin-top:26px;padding:34px 24px 36px}
  .st-fusul .f-ev .sti{width:48px;height:48px;color:var(--gs)}
  .st-fusul .f-ev h3{font-family:var(--fs);font-weight:400;font-size:clamp(28px,8.4cqi,36px);margin:8px 0 6px}
  .st-fusul .f-ev p{margin:4px 0}.st-fusul .f-ev p.m{color:var(--mu);font-size:14.5px}
  /* the photo globes */
  .st-fusul .f-gal{position:relative;width:min(66cqi,350px);aspect-ratio:1/1.2;margin:26px auto 22px;touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none}
  .wi.wi.st-fusul .f-pan{overflow:clip}
  .st-fusul .f-gal figure{position:absolute;inset:0;margin:0;transform:translateX(calc(var(--o)*92%)) scale(calc(1 - var(--a)*.3));opacity:calc(1 - max(0,var(--a) - 1));transition:transform .85s cubic-bezier(.3,.9,.3,1),opacity .5s;pointer-events:none}
  .st-fusul .f-gal.drag figure{transition:none}
  .st-fusul .f-gal figure>div{position:absolute;inset:0 0 auto;aspect-ratio:1;border-radius:50%;overflow:hidden;background:var(--soft);box-shadow:0 0 0 1px rgba(255,255,255,.7),0 0 0 7px color-mix(in srgb,var(--card) 45%,transparent)}
  .st-fusul .f-gal img{display:block;width:100%;height:100%;object-fit:cover;pointer-events:none}
  .st-fusul .f-gal figure>div:after{content:"";position:absolute;inset:0;border-radius:50%;background:radial-gradient(ellipse 22% 12% at 29% 17%,rgba(255,255,255,.75),transparent),radial-gradient(circle,transparent 58%,rgba(255,255,255,.28) 66%,rgba(40,25,30,.32) 71%);box-shadow:inset 0 -16px 34px rgba(255,255,255,.25)}
  .st-fusul .f-gal figure:before{content:"";position:absolute;bottom:0;left:15%;right:15%;height:19.5%;border-radius:8px 8px 14px 14px/6px 6px 18px 18px;background:linear-gradient(90deg,rgba(0,0,0,.34),transparent 24%,rgba(255,255,255,.16) 36%,transparent 62%,rgba(0,0,0,.36)),linear-gradient(var(--rim) 8%,var(--wood) 8.5% 100%);box-shadow:0 20px 26px -14px var(--shade)}
  .st-fusul .f-gal i{position:absolute;left:0;top:0;width:100%;height:83%;pointer-events:none;border-radius:50%;overflow:hidden;z-index:30}
  .st-fusul .f-gal i b{position:absolute;top:-6%;width:7px;height:7px;border-radius:50%;background:#fff;opacity:0}
  .st-fusul .f-gal i.go b{animation:fSnow var(--t) cubic-bezier(.3,.2,.6,1) var(--w) both}
  @keyframes fSnow{0%{opacity:0;transform:translate(0,40cqi)}25%{opacity:1;transform:translate(var(--x),0)}100%{opacity:0;transform:translate(calc(var(--x)*-.4),66cqi)}}
  .st-fusul .f-nav{position:relative;display:flex;justify-content:center;align-items:center;gap:14px;direction:ltr}
  .st-fusul .f-nav button{width:48px;height:48px;border:0;border-radius:50%;background:var(--soft);box-shadow:0 10px 16px -8px var(--shade);color:var(--ink);cursor:pointer;display:grid;place-items:center}
  .st-fusul .f-nav button[disabled]{opacity:.4;cursor:default}
  .st-fusul .f-nav svg{width:20px;height:20px}.st-fusul .f-nav span{min-width:64px;text-align:center;padding:5px 10px;border-radius:99px;background:var(--glass);color:var(--ink);font-size:15px}
  /* closing */
  .wi.wi.st-fusul .f-end{min-height:100svh;margin-top:calc(104svh*var(--gp,1));display:flex;flex-direction:column;align-items:center;padding:14svh 20px 0;background:none;box-sizing:border-box;text-align:center;touch-action:manipulation}
  .wi.in-frame.in-frame.st-fusul .f-end{min-height:588px;margin-top:calc(540px*var(--gp,1));padding-top:76px}
  .wi.st-fusul .f-end .wrap{padding:0}
  .wi.st-fusul .f-end .sc{font-family:var(--fb);font-size:18px;line-height:1.6;margin:0;color:var(--ink)}
  .wi.st-fusul .f-end .nm{font-family:var(--fs);font-size:clamp(46px,15cqi,84px);line-height:1.35;margin:0;color:var(--ink)}
  .wi.st-fusul .f-end .by{position:absolute;bottom:max(7.8svh,67px);left:50%;translate:-50% 0;width:max-content;margin:0;font-size:13px;color:var(--ink);padding:5px 16px;border-radius:99px;background:var(--glass)}
  .wi.in-frame.st-fusul .f-end .by{bottom:24px}
  @media(prefers-reduced-motion:no-preference){.st-fusul .f-tap svg{animation:fTap 1.9s ease-in-out infinite}.wi.wi.st-fusul .f-ic.rv{transform:rotate(-140deg) scale(.2)}.wi.wi.st-fusul .f-ic.rv-in.rv-in{transform:none;transition:transform 1.3s cubic-bezier(.2,1.2,.3,1),opacity .5s}}
  @media(prefers-reduced-motion:reduce){.st-fusul .f-gal figure{transition:none}.st-fusul .f-gal i{display:none}}
  @keyframes fTap{50%{transform:translateY(3px)}}
  @media(orientation:landscape){@container (min-width:560px){
    W.st-fusul .st-hero,W.st-fusul .f-end{width:48%;margin-inline-end:auto;justify-content:center;padding:0 3cqi 6svh!important}
    .st-fusul .names{font-size:clamp(38px,8.6cqi,150px)}.st-fusul .f-tap{position:static;translate:none;margin-top:20px}.wi.st-fusul .f-end .nm{font-size:clamp(34px,7.4cqi,120px)}.wi.st-fusul .f-end .by{position:static;translate:none;margin-top:22px}}}
  @container (min-width:1000px){
    W.st-fusul .f-hl{font-size:23px}W.st-fusul .f-dt{font-size:24px}W.st-fusul .f-end .sc{font-size:24px}
    W.st-fusul section:not(.f-free)>.wrap{max-width:860px;padding:44px 78px 64px}W.st-fusul .f-ic{width:58px;height:58px}
    W.st-fusul section>.wrap>.f-ic{grid-column:1/-1}
    W.st-fusul [data-s=rsvp] .lx-card{padding:0}
    W.st-fusul [data-s=letter]>.wrap:has(.f-ph){max-width:980px;display:grid;grid-template-columns:350px 1fr;gap:0 58px;align-items:center;padding:58px}
    W.st-fusul .f-ph{margin:0}W.st-fusul .f-band{max-width:470px}
    W.st-fusul [data-s=events]>.wrap{max-width:1000px;align-items:stretch}W.st-fusul [data-s=events]>.wrap>.f-h{flex:0 0 auto;margin-inline:30%}
    W.st-fusul [data-s=events]>.wrap>.f-ev{flex:0 1 calc(50% - 26px);max-width:450px;min-width:0;margin-inline:0;padding:52px 40px 50px}
    W.st-fusul .lx-cd{gap:26px}W.st-fusul .lx-cd div{flex:0 1 146px;max-width:146px}W.st-fusul .lx-cd b{font-size:52px}W.st-fusul .lx-cd span{font-size:15px}
    W.st-fusul .f-gal{width:380px}
  }`.replace(/\bW(?=\.)/g, '.wi.wi.wi');
  let done = false;
  function ensureCss() { if (done) return; done = true; const s = document.createElement('style'); s.id = 'waad-fusul-css'; s.textContent = CSS; document.head.appendChild(s); }
  const poster = (tpl, small) => `img/art/fusul${tpl.va ? '-' + tpl.va : ''}${small ? '-t' : ''}.webp`;
  function vars(tpl) { return { '--poster': `url(${poster(tpl)})`, '--ln3': (tpl.lux || {}).line || '#C99A4E', '--wood': tpl.lux.globe.wood, '--shade': tpl.dark ? 'rgba(3,6,26,.8)' : 'rgba(80,50,40,.5)' }; }

  // the marks of the seasons: a blossom, the sun, a leaf, a snowflake
  const spin = (n, f) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${i * 360 / n} 24 24)">${f}</g>`).join('');
  const MARK = [
    spin(5, '<path d="M24 21c-5-4-6-11-2.6-15.2L24 8.4l2.6-2.6C30 10 29 17 24 21Z" fill="currentColor" fill-opacity=".22"/><path d="M24 19v-6"/>') + '<circle cx="24" cy="24" r="2.6" fill="currentColor"/>',
    '<circle cx="24" cy="24" r="8" fill="currentColor" fill-opacity=".22"/>' + spin(12, '<path d="M24 11V5.5"/>'),
    '<path d="M24 43V15M24 35l-9-8M24 35l9-8M24 26l-6-6M24 26l6-6"/><path d="M24 5c9 7 14 14 13 21-1 7-7 10-13 11-6-1-12-4-13-11C10 19 15 12 24 5Z" fill="currentColor" fill-opacity=".2"/>',
    spin(6, '<path d="M24 24V5M24 12l-4.4-4M24 12l4.4-4M24 18l-3.4-3M24 18l3.4-3"/>')];
  const mark = n => `<i class="f-ic" data-rv aria-hidden="true"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${MARK[n]}</svg></i>`;

  function patch(S, c) {
    const { tpl, d, g, esc, nl, fmt, NM, events, photos, cover, T, h } = c;
    if (tpl.st !== 'fusul') return;
    ensureCss();
    const { icon, iconFor, nwords, evBtns, pair, day, where } = h;
    const gap = n => `<div class="f-gap" data-pose="turn" data-sea="${n}" aria-hidden="true"></div>`;
    const print = (src, alt) => `<div class="f-ph" data-rv><img src="${esc(src)}" alt="${alt}" loading="lazy"></div>`;
    const ar = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;
    const SEA = { countdown: 1, timeline: 1, map: 3 };
    Object.keys(S).forEach(k => { if (typeof S[k] === 'string' && !/hero|letter|events|band|story|gallery|closing/.test(k)) { const n = SEA[k] == null ? 2 : SEA[k]; S[k] = S[k].replace('<div class="wrap">', `<div class="wrap s${n}">${mark(n)}`); } });
    const first = events.map(e => e.date || '').sort().pop(), dt = /^\d{4}-\d\d-\d\d/.test(first || '') ? first.slice(0, 10).split('-').reverse().join(' . ') : '';
    S.hero = `<header class="lx-hero st-hero" data-pose="hero" data-d="${esc(dt)}">${g ? `<div class="lx-to" data-rv>إلى ${esc(g.name)}</div>` : ''}<p class="f-hl" data-rv>${esc(d.headline || 'ندعوكم لحضور حفل زفافنا')}</p>
      <div class="names" data-rv role="heading" aria-level="1">${nwords(d, NM, esc, pair ? '&amp;' : '')}</div>${day ? `<p class="f-dt" data-rv="2"><b>${esc(day.day)}، ${esc(day.greg)}</b>${where ? `<br>${esc(where)}` : ''}</p>` : ''}<div class="f-tap" aria-hidden="true"><span>المسوا الكرة</span>${ar('M6 9l6 6 6-6')}</div></header>`;
    S.letter = `<section><div class="wrap s0">${cover ? print(cover, pair ? 'صورة العروسين' : 'صورة') : ''}<div>${mark(0)}<h2 class="sc" data-rv>${T('letter', esc(d.greeting || 'أحبّاءنا الأعزاء'))}</h2>${d.hosts || d.intro ? `<p class="lead" data-rv="1">${esc(d.hosts || '')} ${esc(d.intro || '')}</p>` : ''}${d.welcome ? `<p class="lead" data-rv="2" data-read>${nl(d.welcome)}</p>` : ''}</div></div></section>`;
    if (S.countdown) S.countdown = S.countdown.replace('<section>', `<section>${gap(1)}`);
    if (events.length) S.events = `<section class="f-free"><div class="wrap s2"><h2 class="sc f-h" data-rv>${T('events', 'المناسبات')}</h2>${events.map((e, i) => { const x = fmt(e.date, e.time, d.months); return `<article class="f-ev" data-rv="${i % 2}">${icon(iconFor(e.name))}<h3>${esc(e.name)}</h3><p>${esc(x.day)}، ${esc(x.greg)}</p><p class="m">${esc(x.hijri)}</p><p>الساعة ${esc(x.time)}</p><p><b>${esc(e.venue)}</b></p>${e.address ? `<p class="m">${esc(e.address)}</p>` : ''}${evBtns(e)}</article>`; }).join('')}</div></section>`;
    const verse = d.showVerse && d.verse;
    S.band1 = verse ? `<section>${gap(2)}<div class="wrap s2">${mark(2)}<p class="lead" data-rv style="font-family:'Amiri',serif;margin:0 auto">﴿ ${esc(d.verse)} ﴾</p></div></section>` : photos[1] ? `<section class="f-free">${gap(2)}<div class="f-band s2">${print(photos[1], 'صورة')}</div></section>` : '';
    S.band2 = '';
    if (d.story) S.story = `<section>${S.band1 ? '' : gap(2)}<div class="wrap s2">${mark(2)}<h2 class="sc" data-rv>${T('story', 'ومن هنا تبدأ حكايتنا')}</h2><p class="lead" data-read>${esc(d.story).replace(/\n/g, '<br>')}</p></div></section>`;
    const gp = photos.slice(verse ? 1 : 2), N = gp.length;
    S.gallery = N ? `<section>${gap(3)}<div class="wrap s3 f-pan">${mark(3)}<h2 class="sc" data-rv>${T('gallery', 'من قصتنا')}</h2><div class="f-gal" role="group" aria-label="صور">${gp.map((u, i) => `<figure style="--o:${i};--a:${i}"${i ? ' aria-hidden="true"' : ''}><div><img src="${esc(u)}" alt="صورة ${i + 1}" loading="lazy" draggable="false"></div></figure>`).join('')}</div>${N > 1 ? `<div class="f-nav"><button type="button" data-go="-1" aria-label="السابق">${ar('M15 5l-7 7 7 7')}</button><span aria-live="polite" dir="ltr">1 / ${N}</span><button type="button" data-go="1" aria-label="التالي">${ar('M9 5l7 7-7 7')}</button></div>` : ''}</div></section>` : '';
    S.closing = `<footer class="lx-close f-end" data-pose="end"><div class="wrap"><p class="sc" data-rv>${esc(d.closing || 'نتمنى أن نراكم')}</p><p class="nm" data-rv="1">${NM(d, ' و', esc)}</p></div><p class="by">صُنعت بحب مع <b>وعد</b></p></footer>`;
  }

  // the camera for a section. v.asp: width / height, q: how far the section has passed
  function poseOf(k, v, dir, q) {
    const a = v.asp, wide = a > 1.05, hv = wide ? .28 : .34, fit = (w, part) => w / (hv * a * part), tall = part => 1.24 / (hv * part), tab = !wide && a > .6; // tab: an upright tablet
    const base = { x: 0, y: -.14, z: 0, yaw: 0, pitch: .13, dist: wide ? Math.max(fit(1.1, .46), tall(.84)) : Math.max(fit(1.1, 1), tall(tab ? .5 : .56)), hv, sx: 0, sy: wide ? .02 : tab ? -.25 : -.27 };
    if (k === 'hero' || k === 'end') return wide ? Object.assign(base, { sx: -.47 * dir }) : base;
    if (k === 'turn') { const near = Math.sin(Math.PI * SC.clamp(q, 0, 1)); return Object.assign(base, { y: -.14 + .07 * near, sy: 0, pitch: .12 + .16 * near, dist: (wide ? tall(.9) : Math.max(fit(1.08, 1), tall(.7))) * (1 - .2 * near) }); }
    return Object.assign(base, { pitch: .2, sy: -.04, dist: base.dist * 1.04 });
  }
  const dateFont = wi => (getComputedStyle(wi).getPropertyValue('--fs') || '').split(',')[0].replace(/["']/g, '').trim() || 'Aref Ruqaa';
  const ready = (font, text) => Promise.race([Promise.all([document.fonts.load(`40px "${font}"`, text || 'وعد'), document.fonts.load('30px Tajawal', '0')]), new Promise(r => setTimeout(r, 1500))]).catch(() => {});

  function mount(wi, frame, tpl, scroller) {
    if (tpl.st !== 'fusul') return;
    Object.entries(vars(tpl)).forEach(([k, v]) => wi.style.setProperty(k, v));
    const stage = document.createElement('div'); stage.className = 'f-stage'; wi.prepend(stage);
    if (frame) { const x = scroller.clientHeight || 588; stage.style.height = x + 'px'; stage.style.marginBottom = -x + 'px'; }
    const dir = wi.dir === 'ltr' ? -1 : 1, rm = SC.RM(), gaps = [...wi.querySelectorAll('.f-gap')], end = wi.querySelector('.f-end'), hero = wi.querySelector('.st-hero');
    let cur = null, last = null, vh = 0, s = 0, sc = null;
    const fol = SC.follow(wi, stage, frame, scroller, (k, v, q) => poseOf(k, v, dir, q), mixp);
    // the season changes while its empty stretch crosses the middle of the screen
    const season = ft => { let x = 0; const step = (to, p) => { x += (to - x) * SC.clamp(p, 0, 1); }; gaps.forEach(g => { const r = g.getBoundingClientRect(); step(+g.dataset.sea, (vh * .72 - (r.top - ft)) / (r.height * .56)); }); if (end) step(4, (vh * 1.35 - (end.getBoundingClientRect().top - ft)) / (vh * 1.1)); return x; };
    gallery(wi, dir);
    const text = (wi.querySelector('.names') || wi).textContent.replace(/\s+/g, ' ').replace(/ ?& ?/, ' & ').trim(), pair = text.includes('&'), font = dateFont(wi);
    ready(font, text).then(() => { if (!stage.isConnected) return; sc = F3.create(stage, {
      theme: F3.theme(tpl, pair), plate: () => F3.plate(text, hero ? hero.dataset.d : '', font),
      skip: () => !!(frame || document).querySelector('.op:not(.gone)'),
      tick(S, now, v) {
        const ft = fol.frameTop(), t = fol.top(), w = fol.want(now, t, v); vh = fol.vh;
        const snap = !cur || rm || Math.abs(t - (last == null ? t : last)) > vh * 1.6, q = season(ft);
        cur = snap ? w : mixp(cur, w, .1); S.cam = cur; s = snap ? q : SC.lerp(s, q, .12); if (Math.abs(s - q) < .0008) s = q; if (rm) s = Math.round(s);
        S.season = s; S.turn = -s * Math.PI / 2 + (rm ? 0 : Math.sin(now / 2600) * .035); if (last !== t && sc && sc.touch) sc.touch(); last = t;
      }
    }); });
    // a tap on the open stretches, or a shake of the phone, stirs the globe
    const stir = k => { if (sc && sc.state && !rm) sc.state.shake(k); }; [hero, end, ...gaps].forEach(e => e && e.addEventListener('click', ev => { if (!ev.target.closest('a,button')) stir(1); }));
    if (!frame) { let at = 0; const mo = e => { if (!wi.isConnected) return removeEventListener('devicemotion', mo); const a = e.acceleration; if (!a || a.x == null) return; if (Math.hypot(a.x, a.y, a.z) > 11 && Date.now() - at > 400) { at = Date.now(); stir(.8); } }; addEventListener('devicemotion', mo); }
  }

  // the photo globes: swipe or use the buttons; a little snow whirls in the one that arrives
  function gallery(wi, dir) {
    wi.querySelectorAll('.f-gal').forEach(el => {
      const F = [...el.children], nav = el.nextElementSibling, n = F.length, has = nav && nav.matches('.f-nav'); let i = 0, x0 = null, dx = 0;
      const snow = document.createElement('i'); snow.setAttribute('aria-hidden', 'true'); snow.innerHTML = Array.from({ length: 22 }, (_, k) => `<b style="left:${8 + (k * 37) % 84}%;--x:${((k * 53) % 70) - 35}px;--t:${1.8 + (k % 5) * .35}s;--w:${(k % 7) * .07}s;scale:${.5 + (k % 4) * .22}"></b>`).join(''); el.append(snow);
      const lay = f => F.forEach((e, j) => { const o = j - i + f, a = Math.min(2, Math.abs(o)); e.style.setProperty('--o', (o < -2 ? -2 : o > 2 ? 2 : o) * -dir); e.style.setProperty('--a', a); e.style.zIndex = 20 - Math.round(a * 5); });
      const show = (k, quiet) => { const was = i; i = SC.clamp(k, 0, n - 1); lay(0); F.forEach((e, j) => e.toggleAttribute('aria-hidden', j !== i)); if (has) { nav.children[1].textContent = `${i + 1} / ${n}`; nav.children[dir > 0 ? 2 : 0].disabled = !i; nav.children[dir > 0 ? 0 : 2].disabled = i === n - 1; } if (!quiet && was !== i) { snow.classList.remove('go'); void snow.offsetWidth; snow.classList.add('go'); } };
      if (has) nav.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) show(i - b.dataset.go * dir); }); // in Arabic the next one waits on the left
      el.addEventListener('pointerdown', e => { x0 = e.clientX; dx = 0; el.classList.add('drag'); });
      el.addEventListener('pointermove', e => { if (x0 == null) return; dx = e.clientX - x0; lay(-dx * dir / el.clientWidth); });
      const up = e => { if (x0 == null) return; x0 = null; el.classList.remove('drag'); if (e.type === 'pointerup' && Math.abs(dx) < 6) return show(i === n - 1 ? 0 : i + 1); show(Math.abs(dx) > 36 ? i + Math.sign(dx) * dir : i); };
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => el.addEventListener(t, up)); show(0, true);
    });
  }

  // the «snowglobe» opening
  const OPEN_CSS = `.op-snowglobe .fgl{position:absolute;inset:0;background-position:center;background-size:cover}
  .op-snowglobe .fgl-n{position:absolute;inset:17% 0 auto;text-align:center;font-size:34px}.op-snowglobe.gl3 .fgl-n{width:1px;height:1px;overflow:hidden;clip-path:inset(50%);inset:0}
  .op-snowglobe>.to{top:8%}.op-snowglobe>.hint{bottom:12%}
  .op-snowglobe>.to,.op-snowglobe>.hint{width:max-content;max-width:84%;inset-inline:0;margin-inline:auto;padding:7px 20px;border-radius:99px;background:var(--pc);color:var(--pi)!important;box-shadow:0 10px 16px -10px rgba(50,30,20,.5)}
  @media(orientation:landscape){.op-snowglobe>.hint{bottom:auto;top:24%}}@media(max-height:520px){.op-snowglobe>.to{top:4%}}`;
  const scene = (p, o) => ({
    wait: SC.RM() ? 50 : SC.supported() ? 3900 : 700,
    html: `<div class="fgl"></div><div class="fgl-n" style="color:${p.ink}">${o.nm}<small>${o.date || ''}</small></div>`,
    after(d) {
      if (!document.getElementById('waad-snowglobe-css')) { const s = document.createElement('style'); s.id = 'waad-snowglobe-css'; s.textContent = OPEN_CSS; document.head.appendChild(s); }
      d.style.setProperty('--pc', p.card); d.style.setProperty('--pi', p.ink);
      const own = o.tpl && o.tpl.lux && o.tpl.lux.globe, tpl = own ? o.tpl : window.WaadTemplates.resolve(o.tpl && o.tpl.dark ? 'fusulnight' : 'fusul', [], null);
      const host = d.querySelector('.fgl'), nm = d.querySelector('.fgl-n .nm'), text = (nm ? nm.textContent : '').replace(/\s+/g, ' ').trim(), font = dateFont(nm || d);
      if (!SC.supported()) { host.style.backgroundImage = `url(${poster(tpl)})`; return; } d.classList.add('gl3');
      let t0 = 0; ready(font, text).then(() => { if (!host.isConnected) return; const wi = d.parentNode && d.parentNode.querySelector && d.parentNode.querySelector('.wi'), dir = wi && wi.dir === 'ltr' ? -1 : 1;
        F3.create(host, { theme: F3.theme(tpl, text.includes('&')), plate: () => F3.plate(text, o.date || '', font), tick(S, now, v) {
          if (d.classList.contains('go') && !t0) { t0 = now; S.shake(1); } const u = t0 ? (now - t0) * (d.pace || 1) / 3700 : 0, w = poseOf('hero', v, dir, 0), wide = v.asp > 1.05;
          const a = Object.assign({}, w, { y: wide ? -.36 : -.5, pitch: .1, dist: Math.max(1.24 / (w.hv * (wide ? .98 : .8)), .74 / (w.hv * v.asp * .98)), sx: 0, sy: 0 });
          S.cam = mixp(a, w, E(u, .05, .95)); S.fog = 1 - E(u, .02, .62); S.turn = (1 - E(u, 0, .9)) * .0 + (SC.RM() ? 0 : Math.sin(now / 2600) * .035) + Math.sin(E(u, 0, .9) * Math.PI) * .5; S.season = 0;
        } }); });
    }
  });

  window.WaadFusul = { patch, mount, ensureCss, vars, poster, scene };
})();
