/* Waad — «hareer»: a silk way through a garden (hareer3d.js). Satin, then gauze, draw aside; a ribbon flies in and leaves the names in
   gold; scrolling walks under one frame after the other, past the pampas and the candles, to the pavilion by the lake where the couple
   stand. A touch sends a breath of wind through all the silk. The words are set like the pages of a fashion magazine, straight on the
   scene or in cards (.boxed). Also the «silkdraw» opening. */
(function () {
  'use strict';
  const SC = window.WaadScene, W3 = window.WaadHareer3D, E = SC.ease, mixp = (a, b, t) => { const o = {}; for (const k in a) o[k] = SC.lerp(a[k], b[k] == null ? a[k] : b[k], t); return o; };
  const CSS = `
  .wi.wi.st-hareer{overflow:clip;--sheen:color-mix(in srgb,var(--rim) 13%,transparent);--rim:var(--ln3,#D9A184);--hl:color-mix(in srgb,var(--rim) 55%,transparent);--glass:color-mix(in srgb,var(--card) 94%,transparent);--veil:color-mix(in srgb,var(--vl,var(--so)) 95%,transparent)}
  .st-hareer .hz-stage{position:sticky;top:0;height:100vh;height:100lvh;margin-bottom:-100vh;margin-bottom:-100lvh;z-index:0;overflow:hidden;background:var(--bg) var(--poster) 50% 50%/cover no-repeat;pointer-events:none}
  /* the still picture behind the live one, for the moment before it is ready and for devices without WebGL */
  @media(min-aspect-ratio:11/20){.st-hareer .hz-stage{background:var(--bg)}.st-hareer .hz-stage:before{content:"";position:absolute;inset:0;margin:auto;aspect-ratio:1/2;background:var(--poster) 50% 50%/100% 100% no-repeat;-webkit-mask:linear-gradient(90deg,transparent,#000 14% 86%,transparent);mask:linear-gradient(90deg,transparent,#000 14% 86%,transparent)}}
  /* the same parts in cards, when the invitation asks for them */
  /* a section: a page of heavy paper, its hem stitched, a sheen across it like the light on the cloth */
  .wi.wi.st-hareer.boxed section:not(.hz-free)>.wrap,.wi.wi.st-hareer.boxed .hz-ev{position:relative;width:calc(100% - 56px);box-sizing:border-box;max-width:440px;margin-inline:auto;padding:40px 24px 44px;border-radius:3px;background:linear-gradient(104deg,transparent 30%,var(--sheen) 46%,transparent 62%),var(--card);box-shadow:0 26px 44px -26px var(--shade),0 1px 3px var(--shade)}
  .wi.wi.st-hareer.boxed section:not(.hz-free)>.wrap:before,.st-hareer.boxed .hz-ev:before{content:"";position:absolute;inset:9px;border:1.5px dashed var(--hl);border-radius:2px;pointer-events:none}
  /* countdown: four columns between hairlines */
  .wi.wi.st-hareer.boxed .lx-cd{gap:0;margin:16px 0 8px}.wi.wi.st-hareer.boxed .lx-cd em{display:none}
  .wi.wi.st-hareer.boxed .lx-cd div{position:relative;flex:1 1 0;min-width:0;max-width:112px;display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 0;border:0;border-radius:0;background:none;-webkit-mask:none;box-shadow:none}.wi.wi.st-hareer.boxed .lx-cd div+div{border-inline-start:1px solid var(--hl)}
  .wi.wi.st-hareer.boxed .lx-cd b{font-family:var(--fs);font-size:clamp(30px,9cqi,46px);line-height:1.15;font-weight:400;color:var(--ac)}.wi.wi.st-hareer.boxed .lx-cd span{font-size:12.5px}
  .wi.wi.st-hareer.boxed h2.hz-h{width:max-content;max-width:88%;box-sizing:border-box;margin:0 auto 12px;padding:6px 38px 12px;border-radius:3px;background:var(--glass);box-shadow:0 16px 26px -18px var(--shade)}
  .wi.wi.st-hareer.boxed section.hz-free>.wrap{padding:0}
  .wi.wi.st-hareer.boxed .hz-ev{margin-top:22px;padding:36px 24px 38px}
  .st-hareer.boxed .hz-ev h3{font-family:var(--fs);font-weight:400;font-size:clamp(28px,8.4cqi,36px);margin:4px 0 6px}
  .st-hareer.boxed .hz-ev .sti{width:46px;height:46px;color:var(--ac)}
  .st-hareer.boxed .hz-ev p{margin:4px 0}.st-hareer.boxed .hz-ev p.m{color:var(--mu);font-size:14.5px}
  @container (min-width:1000px){
    W.st-hareer.boxed section:not(.hz-free)>.wrap{max-width:860px;padding:56px 78px 60px}W.st-hareer.boxed .hz-ic{width:132px;height:84px}
    W.st-hareer.boxed [data-s=letter]>.wrap:has(.hz-ph){max-width:980px;display:grid;grid-template-columns:350px 1fr;gap:0 58px;align-items:center;padding:58px}W.st-hareer.boxed [data-s=letter]>.wrap:has(.hz-ph)>.hz-ic{grid-column:1/-1}
    W.st-hareer.boxed [data-s=events]>.wrap{max-width:1000px;align-items:stretch}W.st-hareer.boxed [data-s=events]>.wrap>.hz-h{flex:0 0 auto;margin-inline:30%}
    W.st-hareer.boxed [data-s=events]>.wrap>.hz-ev{flex:0 1 calc(50% - 26px);max-width:450px;min-width:0;margin-inline:0;padding:46px 40px 48px}
    W.st-hareer.boxed .lx-cd{gap:38px}W.st-hareer.boxed .lx-cd div{flex:0 1 136px;max-width:136px}W.st-hareer.boxed .lx-cd b{font-size:46px}W.st-hareer.boxed .lx-cd span{font-size:15px}
  }
  
  .st-hareer .hz-stage canvas{opacity:0;transition:opacity .5s}.st-hareer .hz-stage canvas[data-ready]{opacity:1}
  .st-hareer>:not(.hz-stage,.mus,.wlang){position:relative;z-index:1}
  .wi.wi.st-hareer section{padding:44px 0 30px;background:none}
  .wi.wi.st-hareer h2.sc{font-family:var(--fs);font-weight:400;font-size:clamp(30px,9cqi,42px)}
  /* no boxes: the words lie straight on the scene, on a soft veil of its own colour that fades away above and below */
  .wi.wi.st-hareer:not(.boxed) section>.wrap{position:relative;width:100%;max-width:none;box-sizing:border-box;margin:0;padding:72px max(28px,50% - 245px) 80px;border:0;border-radius:0;box-shadow:none;background:none}
  .st-hareer .hz-veil{position:absolute;inset:0;background:var(--vl,var(--bg));opacity:0;z-index:2;pointer-events:none}
  .wi.wi.st-hareer:not(.boxed) :is(section,.hz-end){text-shadow:0 0 12px var(--vl)}.wi.wi.st-hareer:not(.boxed) :is(p.m,.lead,.lx-card p){color:var(--ink)}
  .st-hareer .hz-ic{display:block;width:104px;height:66px;margin:0 auto 8px;color:var(--ac)}.st-hareer .hz-ic svg{display:block;width:100%;height:100%;overflow:visible}
  .st-hareer .hz-ic .w{color:var(--rim)}.st-hareer .hz-ic .s{stroke-dasharray:1}
  .wi.st-hareer .lx-card{border:0;background:none;box-shadow:none;padding:6px 0 0;margin:0}.wi.st-hareer .lx-card .lx-notch{display:none}
  .wi.wi.st-hareer .lx-card:has(>.lx-pill){margin-top:30px;padding-top:38px}
  .wi.wi.st-hareer .b{border-radius:3px}
  /* hero and closing: the words stand in the opening of the arch, the names between them */
  .wi.wi.st-hareer .st-hero,.wi.wi.st-hareer .hz-end{--tg:0 0 4px var(--gl),0 0 12px var(--gl),0 0 22px var(--gl);position:relative;min-height:100svh;display:flex;flex-direction:column;justify-content:flex-start;align-items:center;padding:11svh 20px 0!important;box-sizing:border-box;background:none;text-align:center;touch-action:manipulation}
  .wi.in-frame.in-frame.st-hareer .st-hero{min-height:590px;padding-top:58px!important}.wi.in-frame.st-hareer :is(.hz-hl,.hz-end .sc,.lx-to){font-size:14.5px;line-height:1.4}
  .wi.wi.st-hareer :is(.st-hero .lx-to,.hz-hl,.hz-dt,.hz-tap,.hz-end .sc,.hz-end .hz-at,.hz-end .by){color:var(--sky)!important;font-weight:500;text-shadow:var(--tg)}
  .st-hareer .st-hero .lx-to{margin:0 0 2px;padding:0;background:none;border:0;box-shadow:none;font-size:16px}
  .st-hareer .hz-hl,.wi.st-hareer .hz-end .sc{margin:0;font-family:var(--fb);font-size:clamp(14.5px,2.1svh,18px);line-height:1.5;max-width:min(62cqi,17em);text-wrap:balance}
  .st-hareer .names,.wi.st-hareer .hz-end .nm{position:absolute;top:36svh;left:50%;translate:-50% -50%;width:60cqi;max-width:420px;font-family:var(--fs);font-size:clamp(34px,11cqi,66px);line-height:1.25;margin:0;color:var(--ac);transition:opacity .4s}
  .st-hareer .names.hz-long{font-size:clamp(28px,8.5cqi,54px)}.st-hareer .names.hz-xlong{font-size:clamp(24px,7cqi,46px)}
  .wi.in-frame.st-hareer :is(.names,.hz-end .nm){top:212px}
  .st-hareer .names i{font-style:normal;font-size:.5em;color:inherit;padding:0 .18em;vertical-align:.16em}
  /* once the live picture is up, the names are written in gold in the water; the written ones stay for readers */
  .wi.wi.st-hareer.b3 :is(.names,.hz-end .nm){opacity:0!important}
  .st-hareer .hz-dt,.wi.st-hareer .hz-end .hz-at{position:absolute;top:49.5svh;inset-inline:0;margin:0 auto;max-width:12.5em;text-wrap:balance;font-size:18px;line-height:1.6}.st-hareer .hz-dt b{font-weight:500}
  .wi.in-frame.st-hareer :is(.hz-dt,.hz-end .hz-at){top:292px}
  /* the brightest part of the sky lies behind the date: a soft dusk with no edge under it */
  .st-hareer :is(.hz-dt,.hz-hl,.hz-end .hz-at,.hz-end .sc){isolation:isolate}.st-hareer :is(.hz-dt,.hz-hl,.hz-end .hz-at,.hz-end .sc):before{content:"";position:absolute;inset:-26px -34px;z-index:-1;background:radial-gradient(closest-side,var(--gs),transparent);pointer-events:none}.st-hareer :is(.hz-hl,.hz-end .sc){position:relative}
  .st-hareer .hz-tap{position:absolute;bottom:max(2.2svh,16px);left:50%;translate:-50% 0;display:flex;align-items:center;gap:8px;width:max-content;min-height:44px;padding:6px 20px;border:0;cursor:pointer;background:none;font:500 14.5px var(--fb)}
  .wi.in-frame.st-hareer .hz-tap{bottom:8px}.st-hareer .hz-tap svg{width:20px;height:20px;color:inherit}
  .st-hareer .hz-gap{height:calc(170svh*var(--gp,1));touch-action:pan-y}.wi.in-frame.st-hareer .hz-gap{height:calc(960px*var(--gp,1))}
  .st-hareer .hz-ph{position:relative;margin:4px auto 30px;max-width:340px;padding:0;background:none}
  .st-hareer .hz-ph img{display:block;width:100%;aspect-ratio:4/5;object-fit:cover;border-radius:0}
  .st-hareer .hz-band{width:calc(100% - 44px);max-width:470px;margin:0 auto}.st-hareer .hz-band .hz-ph{margin:0}
  /* countdown: set like the contents of a magazine, a hairline under every row */
  .wi.wi.st-hareer:not(.boxed) .lx-cd{display:block;max-width:330px;margin:18px auto 0}.wi.wi.st-hareer:not(.boxed) .lx-cd em{display:none}
  .wi.wi.st-hareer:not(.boxed) .lx-cd div{display:flex;align-items:baseline;justify-content:space-between;gap:14px;max-width:none;padding:9px 2px;border:0;border-bottom:1px solid var(--rim);border-radius:0;background:none;box-shadow:none;-webkit-mask:none}.wi.wi.st-hareer:not(.boxed) .lx-cd div:last-child{border:0}
  .wi.wi.st-hareer:not(.boxed) .lx-cd b{font-family:var(--fs);font-weight:400;font-size:36px;line-height:1.2;color:var(--ink);font-variant-numeric:tabular-nums}
  .wi.wi.st-hareer:not(.boxed) .lx-cd span{font-size:16px;color:var(--mu)}
  .wi.wi.st-hareer:not(.boxed) .lx-cd div:first-child{padding-top:0}.wi.wi.st-hareer:not(.boxed) .lx-cd div:first-child b{font-size:clamp(92px,30cqi,150px);line-height:1;color:var(--ac)}.wi.wi.st-hareer:not(.boxed) .lx-cd div:first-child span{font-size:20px;color:var(--ink)}
  .wi.wi.st-hareer:not(.boxed) h2.hz-h{margin:0 0 30px}
  /* the events: the day of the month as large as a headline, the rest beside it */
  .st-hareer .hz-no{display:block;font-family:var(--fs);font-weight:400;font-size:clamp(76px,24cqi,112px);line-height:.95;color:var(--ac);font-variant-numeric:lining-nums}
  .wi.wi.st-hareer:not(.boxed) .hz-ev{display:grid;grid-template-columns:auto minmax(0,1fr);gap:0 22px;width:100%;max-width:440px;box-sizing:border-box;margin:0 auto;padding:0 0 34px;text-align:start}.st-hareer:not(.boxed) .hz-ev>:not(.hz-no){grid-column:2}.st-hareer:not(.boxed) .hz-no{grid-row:1/span 9;min-width:1.05em;text-align:center}
  .wi.wi.st-hareer:not(.boxed) .hz-ev+.hz-ev{padding-top:34px;border-top:1px solid var(--rim)}.wi.wi.st-hareer:not(.boxed) .hz-ev:last-child{padding-bottom:0}
  .st-hareer:not(.boxed) .hz-ev h3{font-family:var(--fs);font-weight:400;font-size:clamp(30px,9cqi,40px);line-height:1.25;margin:0 0 4px}
  .st-hareer .hz-ev>.sti{display:none}
  .st-hareer:not(.boxed) .hz-ev p{margin:3px 0}.wi.wi.st-hareer:not(.boxed) .hz-ev .b{background:none;border:0;border-radius:0;box-shadow:none;padding:4px 0;min-width:0;color:var(--ac);text-decoration:underline;text-underline-offset:5px}.wi.wi.st-hareer:not(.boxed) .hz-ev p+div{justify-content:flex-start;gap:20px}.st-hareer:not(.boxed) .hz-ev p.m{color:var(--mu);font-size:14.5px}
  /* photos: the next one is drawn over the last like a curtain */
  .st-hareer .hz-gal{position:relative;width:min(76cqi,340px);aspect-ratio:4/5;margin:26px auto 30px;overflow:hidden;touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none}
  .st-hareer .hz-gal figure{position:absolute;inset:0;margin:0;clip-path:inset(0 calc(var(--q)*100%) 0 0);visibility:var(--v);transition:clip-path .9s cubic-bezier(.6,.05,.2,1),visibility 0s var(--vd,0s);pointer-events:none}[dir=ltr].st-hareer .hz-gal figure{clip-path:inset(0 0 0 calc(var(--q)*100%))}
  .st-hareer .hz-gal.drag figure{transition:none}
  .st-hareer .hz-gal img{display:block;width:100%;height:100%;object-fit:cover;pointer-events:none}
  .st-hareer .hz-nav{position:relative;display:flex;justify-content:center;align-items:center;gap:14px;direction:ltr;z-index:30}
  .st-hareer .hz-nav button{width:48px;height:48px;border:1px solid var(--hl);border-radius:50%;background:var(--card);color:var(--ink);cursor:pointer;display:grid;place-items:center}
  .st-hareer .hz-nav button[disabled]{opacity:.4;cursor:default}
  .st-hareer .hz-nav svg{width:20px;height:20px}.st-hareer .hz-nav span{min-width:64px;text-align:center;color:var(--ink);font-size:15px}
  /* closing */
  .wi.wi.st-hareer .hz-end{margin-top:calc(112svh*var(--gp,1))}
  .wi.in-frame.in-frame.st-hareer .hz-end{min-height:588px;margin-top:calc(640px*var(--gp,1));padding-top:72px!important}
  .wi.st-hareer .hz-end .wrap{padding:0;position:static}
  .wi.st-hareer .hz-end .by{position:absolute;bottom:max(2.6svh,20px);left:50%;translate:-50% 0;width:max-content;margin:0;font-size:13px}.wi.st-hareer .hz-end .by a{color:inherit}
  .wi.in-frame.st-hareer .hz-end .by{bottom:14px}
  @media(prefers-reduced-motion:no-preference){.st-hareer .hz-tap svg{animation:hzTap 3.4s ease-in-out infinite}
    .wi.wi.st-hareer .hz-ic.rv{opacity:1;transform:none}.st-hareer .hz-ic .s{transition:stroke-dashoffset 1.6s cubic-bezier(.5,.1,.3,1) .15s}.st-hareer .hz-ic.rv:not(.rv-in) .s{stroke-dashoffset:1}.st-hareer .hz-ic :is(.h,.bn){transition:opacity .9s 1.1s,transform 1.1s 1.1s;transform-origin:52px 44px}.st-hareer .hz-ic.rv:not(.rv-in) :is(.h,.bn){opacity:0}.st-hareer .hz-ic.rv:not(.rv-in) .h{transform:scale(.3)}}
  @media(prefers-reduced-motion:reduce){.st-hareer .hz-gal figure{transition:none}}
  @keyframes hzTap{50%{transform:translateX(3px)}}
  .wi.wi.st-hareer #rsvp form{width:100%;box-sizing:border-box}
  .wi.wi.st-hareer #rsvp form :is(button,input,select),.wi.wi.st-hareer .wf :is(button,input){min-height:46px}.st-hareer .hz-boat{display:flex;align-items:center;justify-content:center;gap:10px;margin:14px 0 0;color:var(--ac);font-size:15.5px}.st-hareer .hz-boat svg{width:34px;height:34px;flex:none}
  @media(max-aspect-ratio:1/2){.wi.wi.wi.st-hareer:not(.in-frame) :is(.st-hero,.hz-end){padding-top:clamp(70px,13.4svh,130px)!important}}
  @media(orientation:landscape) and (min-height:521px){.wi.wi.wi.st-hareer:not(.in-frame) :is(.st-hero,.hz-end){padding-top:9.5svh!important}.wi.wi.wi.st-hareer:not(.in-frame) :is(.hz-hl,.hz-end .sc){max-width:min(46svh,21em)}.wi.wi.wi.st-hareer:not(.in-frame) :is(.hz-dt,.hz-end .hz-at){max-width:44svh}}
  @media(orientation:landscape) and (max-height:520px){.wi.wi.wi.st-hareer:not(.in-frame) :is(.hz-hl,.hz-dt,.hz-end .sc,.hz-end .hz-at,.lx-to){font-size:12.5px;line-height:1.35;max-width:48svh;margin-bottom:0}.wi.wi.wi.st-hareer:not(.in-frame) .hz-tap{display:none}.wi.wi.wi.st-hareer:not(.in-frame) .names{font-size:30px}}
  @container (min-width:1000px){
    W.st-hareer .lx-to{font-size:20px}W.st-hareer :is(.hz-hl,.hz-dt,.hz-end .hz-at,.hz-end .sc){font-size:clamp(18px,2.5svh,28px)}
    W.st-hareer:not(.boxed) section[data-s]>.wrap{max-width:900px;padding-inline:80px}W.st-hareer:not(.boxed) .hz-ic{width:132px;height:84px}
    W.st-hareer:not(.boxed) .lx-cd div:not(:first-child) b{font-size:34px}
    W.st-hareer [data-s=rsvp] .lx-card{padding:0}
    W.st-hareer:not(.boxed) [data-s=letter]>.wrap:has(.hz-ph){display:grid;grid-template-columns:320px minmax(0,1fr);gap:0 54px;align-items:center}W.st-hareer:not(.boxed) [data-s=letter]>.wrap:has(.hz-ph)>.hz-ic{grid-column:1/-1}
    W.st-hareer [data-s=faq]>.wrap>.hz-ic{grid-column:1/-1}W.st-hareer .hz-ph{margin:0}W.st-hareer .hz-band{max-width:470px}
    W.st-hareer .hz-gal{width:320px}
  }`.replace(/\bW(?=\.)/g, '.wi.wi.wi');
  let done = false;
  function ensureCss() { if (done) return; done = true; const s = document.createElement('style'); s.id = 'waad-hareer-css'; s.textContent = CSS; document.head.appendChild(s); }
  const poster = (tpl, small) => `img/art/hareer${tpl.va ? '-' + tpl.va : ''}${small ? '-t' : ''}.webp`;
  function vars(tpl) { const k = tpl.dark, L = tpl.lux || {}; return { '--poster': `url(${poster(tpl)})`, '--ln3': L.line || '#D2A45C', '--shade': k ? 'rgba(20,2,8,.8)' : 'rgba(84,56,34,.42)', '--sky': k ? '#FFF9F0' : tpl.p.ink, '--sh': k ? '0 1px 16px rgba(36,6,16,.7),0 0 3px rgba(36,6,16,.4)' : '0 0 14px rgba(255,248,236,.85)', '--gs': L.gs || (k ? 'rgba(50,8,22,.72)' : 'rgba(255,243,226,.80)'), '--gl': k ? 'rgba(50,8,22,.9)' : 'rgba(255,247,234,.95)', '--vl': L.veil || tpl.p.bg }; }

  // two curtains and their ties, drawn in one line
  const emblem = `<i class="hz-ic" data-rv aria-hidden="true"><svg viewBox="0 0 104 66" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path class="s" pathLength="1" d="M14 6h76"/><path class="s" pathLength="1" d="M18 6v54M18 60h12c0-9-2-15-6-20C36 34 45 22 48 6M24 40h-6M25 6c0 14-2 25-4 34M33 6c-1 14-5 26-10 34M41 6c-2 14-9 27-17 34M22 42c1 6 1 12 0 18M26 44c1 5 1 11 0 16"/><path class="s" pathLength="1" d="M86 6v54M86 60H74c0-9 2-15 6-20C68 34 59 22 56 6M80 40h6M79 6c0 14 2 25 4 34M71 6c1 14 5 26 10 34M63 6c2 14 9 27 17 34M82 42c-1 6-1 12 0 18M78 44c-1 5-1 11 0 16"/><g class="h"><path d="M52 52c-4-3-7-5.500-7-8.500 0-3.500 5-4.500 7-1.500 2-3 7-2 7 1.500 0 3-3 5.500-7 8.500Z" fill="currentColor" stroke="none"/></g><path class="w s" pathLength="1" d="M38 60h28"/></svg></i>`.replace(/(\.\d)00/g, '$1');

  function patch(S, c) {
    const { tpl, d, g, esc, nl, fmt, NM, events, photos, cover, T, h } = c;
    if (tpl.st !== 'hareer') return;
    ensureCss();
    const { icon, iconFor, nwords, evBtns, pair, day, where } = h;
    const print = (src, alt) => `<div class="hz-ph" data-rv><img src="${esc(src)}" alt="${alt}" loading="lazy"></div>`;
    const ar = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;
    Object.keys(S).forEach(n => { if (typeof S[n] === 'string' && !/hero|letter|events|band|story|gallery|closing/.test(n)) S[n] = S[n].replace('<div class="wrap">', `<div class="wrap">${emblem}`); });
    if (S.countdown) S.countdown = S.countdown.replace('العدّ التنازلي<', 'باقي على الفرح<');
    const last = events.slice().sort((a, b) => String(a.date || '').localeCompare(String(b.date || ''))).pop() || {}, lt = last.date ? fmt(last.date, last.time, d.months) : null;
    const len = String(d.bride || '').length + (pair ? String(d.groom || '').length : 0), size = len > 24 ? ' hz-xlong' : len > 13 ? ' hz-long' : '';
    S.hero = `<header class="lx-hero st-hero" data-pair="${pair ? 1 : 0}">${g ? `<div class="lx-to" data-rv>إلى ${esc(g.name)}</div>` : ''}<p class="hz-hl" data-rv>${esc(d.headline || 'ندعوكم لحضور حفل زفافنا')}</p>
      <div class="names${size}" data-rv role="heading" aria-level="1">${nwords(d, NM, esc, pair ? '&amp;' : '')}</div>${day ? `<p class="hz-dt" data-rv="2"><b>${esc(day.day)}، ${esc(day.greg)}</b>${where ? `<br>${esc(where)}` : ''}</p>` : ''}<button class="hz-tap" type="button">${ar('M4 5c3 2 3 5 1 8s-1 5 1 7M10 5c3 2 3 5 1 8s-1 5 1 7M16 5c3 2 3 5 1 8s-1 5 1 7'.replace(/\.500/g, '.5'))}<span>المسوا الحرير</span></button></header>`;
    S.letter = `<section><div class="wrap">${emblem}${cover ? print(cover, pair ? 'صورة العروسين' : 'صورة') : ''}<div><h2 class="sc" data-rv>${T('letter', esc(d.greeting || 'أحبّاءنا الأعزاء'))}</h2>${d.hosts || d.intro ? `<p class="lead" data-rv="1">${esc(d.hosts || '')} ${esc(d.intro || '')}</p>` : ''}${d.welcome ? `<p class="lead" data-rv="2" data-read>${nl(d.welcome)}</p>` : ''}</div></div></section>`;
    if (events.length) S.events = `<section class="hz-free"><div class="wrap"><h2 class="sc hz-h" data-rv>${T('events', 'المناسبات')}</h2>${events.map((e, i) => { const x = fmt(e.date, e.time, d.months); return `<article class="hz-ev" data-rv="${i % 2}">${e.date ? `<b class="hz-no" aria-hidden="true">${+String(e.date).slice(8, 10)}</b>` : ''}${icon(iconFor(e.name))}<h3>${esc(e.name)}</h3><p>${esc(x.day)}، ${esc(x.greg)}</p><p class="m">${esc(x.hijri)}</p><p>الساعة ${esc(x.time)}</p><p><b>${esc(e.venue)}</b></p>${e.address ? `<p class="m">${esc(e.address)}</p>` : ''}${evBtns(e)}</article>`; }).join('')}</div></section>`;
    const verse = d.showVerse && d.verse;
    S.band1 = verse ? `<section><div class="wrap">${emblem}<p class="lead" data-rv style="font-family:'Amiri',serif;margin:0 auto">﴿ ${esc(d.verse)} ﴾</p></div></section>` : photos[1] ? `<section class="hz-free"><div class="hz-band">${print(photos[1], 'صورة')}</div></section>` : '';
    S.band2 = '';
    if (d.story) S.story = `<section><div class="wrap">${emblem}<h2 class="sc" data-rv>${T('story', 'ومن هنا تبدأ حكايتنا')}</h2><p class="lead" data-read>${esc(d.story).replace(/\n/g, '<br>')}</p></div></section>`;
    const gp = photos.slice(verse ? 1 : 2), N = gp.length;
    S.gallery = N ? `<section><div class="wrap hz-pan">${emblem}<h2 class="sc" data-rv>${T('gallery', 'من قصتنا')}</h2><div class="hz-gal" role="group" aria-label="صور">${gp.map((u, i) => `<figure style="--q:${i ? 1 : 0};z-index:${i + 1}"${i ? ' aria-hidden="true"' : ''}><img src="${esc(u)}" alt="صورة ${i + 1}" loading="lazy" draggable="false"></figure>`).join('')}</div>${N > 1 ? `<div class="hz-nav"><button type="button" data-go="-1" aria-label="السابق">${ar('M15 5l-7 7 7 7')}</button><span aria-live="polite" dir="ltr">1 / ${N}</span><button type="button" data-go="1" aria-label="التالي">${ar('M9 5l7 7-7 7')}</button></div>` : ''}</div></section>` : '';
    S.closing = `<footer class="lx-close hz-end"><div class="wrap"><p class="sc" data-rv>${esc(d.closing || 'نتمنى أن نراكم')}</p><p class="nm" data-rv="1">${NM(d, ' و', esc)}</p>${lt ? `<p class="hz-at" data-rv="2">${esc(lt.day)}، ${esc(lt.greg)}<br><span>الساعة ${esc(lt.time)}</span></p>` : ''}</div><p class="by">صُنعت بحب مع <b>وعد</b></p></footer>`;
    // the open stretches, the last one first: to the tie, past the cloth, to the couple. A missing section hands its place on
    const gap = (keys, n) => { const k = keys.find(k => typeof S[k] === 'string' && S[k]); if (k) S[k] = S[k].replace(/^<(section|footer)([^>]*)>/, (m, t, a) => `<div class="hz-gap" data-sea="${n}" aria-hidden="true"></div>${m}`); };
    gap(['gallery', 'wishes', 'rsvp', 'closing'], 3); gap(['band1', 'story', 'gallery', 'rsvp', 'closing'], 2); gap(['countdown', 'events', 'timeline', 'band1', 'story', 'gallery', 'rsvp', 'closing'], 1);
  }

  const HV = .42, FAR = 9.1, hvOf = a => a > 1.05 ? .335 : Math.max(.36, 1.80 / (9.4 * a));
  // the places of the camera on the way: 0 before the curtain, 1 2 3 under the frames, 4 before the pavilion
  function places(v) {
    const a = v.asp, wide = a > 1.05, hv = hvOf(a), sy = .28 - (W3.NY - W3.EY) / (FAR * hv), P = (x, y, z, yaw, pitch, hv, sy) => ({ x, y, z, yaw, pitch, hv, sx: 0, sy });
    return [P(0, W3.EY, .55 + FAR, 0, 0, hv, sy), P(-.22, 1.75, wide ? .2 : -.4, -.03, -.03, HV, -.12), P(.26, 1.95, -5.2, .04, -.05, HV, -.12), P(-.20, 1.70, -9.3, -.02, -.02, HV, -.16), P(0, W3.EY, W3.ZG + W3.PD + .5 + FAR, 0, 0, hv, sy)];
  }
  // everything that depends on how far the story has come (s = 0..4)
  function setAt(S, s, v, dir) {
    const L = places(v), i = Math.min(3, Math.floor(s)), k = SC.lerp(s - i, E(s, i, i + 1), .75), cam = mixp(L[i], L[i + 1], k), w = Math.sin(Math.PI * SC.clamp(s - i, 0, 1));
    cam.x += .16 * w * (i & 1 ? 1 : -1); cam.y += (i ? .22 : .5) * w; cam.yaw += .05 * w * (i & 1 ? -1 : 1); cam.x *= dir; cam.yaw *= dir;
    S.k = [1, 1, 1]; S.nm = s > 2 ? E(s, 3.74, 3.98) : 1 - E(s, .03, .2); S.day = s < 3 ? .14 * s : SC.lerp(.42, 1, E(s, 3, 4)); S.rv = E(s, .10, .35) * (1 - E(s, 3.25, 3.6)); S.wind = 1; return cam;
  }

  const fontOf = wi => (getComputedStyle(wi).getPropertyValue('--fs') || '').split(',')[0].replace(/["']/g, '').trim() || 'El Messiri';
  const ready = (font, text) => Promise.race([Promise.all([document.fonts.load(`40px "${font}"`, text || 'وعد'), document.fonts.load('600 40px "Cormorant Garamond"', '&')]), new Promise(r => setTimeout(r, 1800))]).catch(() => {});
  const textOf = e => (e ? e.textContent : '').replace(/\s+/g, ' ').replace(/ ?& ?/, ' & ').trim();

  function mount(wi, frame, tpl, scroller) {
    if (tpl.st !== 'hareer') return;
    Object.entries(vars(tpl)).forEach(([k, v]) => wi.style.setProperty(k, v));
    const stage = document.createElement('div'); stage.className = 'hz-stage'; wi.prepend(stage); const veil = document.createElement('div'); veil.className = 'hz-veil';
    if (frame) { const x = scroller.clientHeight || 588; stage.style.height = x + 'px'; stage.style.marginBottom = -x + 'px'; }
    const dir = wi.dir === 'ltr' ? -1 : 1, rm = SC.RM(), gaps = [...wi.querySelectorAll('.hz-gap')], end = wi.querySelector('.hz-end'), hero = wi.querySelector('.st-hero');
    let last = null, was = 0, vh = 0, s = 0, sc = null, hold = 0, turn = 0, to = 0, mine = 0, met = 0, seen = false; const guest = { on: false };
    // the first scroll already leads through the arch; every open stretch then takes the way on
    const story = ft => { let x = .30 * SC.clamp((ft - wi.getBoundingClientRect().top) / Math.max(1, vh * 1.25), 0, 1); const step = (to, p) => { x += (to - x) * SC.clamp(p, 0, 1); }; gaps.forEach(g => { const r = g.getBoundingClientRect(); step(+g.dataset.sea, (vh * .80 - (r.top - ft)) / (r.height * .74)); }); if (end) step(4, (vh * 1.5 - (end.getBoundingClientRect().top - ft)) / (vh * 1.36)); return x; };
    const open = [hero, ...gaps, end].filter(Boolean), words = ft => { let c = 0; open.forEach(g => { const r = g.getBoundingClientRect(); c += Math.max(0, Math.min(r.bottom - ft, vh) - Math.max(r.top - ft, 0)) / vh; }); return 1 - E(c, .3, .8); };
    gallery(wi, dir); const text = textOf(wi.querySelector('.names')), font = fontOf(wi), most = wi.classList.contains('boxed') ? .28 : tpl.dark ? .62 : .74;
    const start = () => { if (!stage.isConnected) return; stage.append(veil); sc = W3.create(stage, {
      theme: th, solo, names: () => W3.names(text, font, dir < 0), still: rm,
      skip: () => { if ((frame || document).querySelector('.op:not(.gone)')) return true; const r = stage.getBoundingClientRect(); return r.bottom <= 0 || r.top >= innerHeight; },
      tick(S, now, v) {
        const ft = frame ? scroller.getBoundingClientRect().top : 0, t = ft - wi.getBoundingClientRect().top; vh = stage.clientHeight; v.frame = !!frame;
        const d = last == null ? 0 : t - last, snap = last == null || rm || Math.abs(d) > vh * 1.6, q = story(ft);
        const ease = 1 - Math.exp(-Math.min(.12, (now - was) / 1000) * 5.6); was = now; // by the clock, so a slow phone arrives as soon as a fast one
        s = snap ? q : SC.lerp(s, q, ease); if (Math.abs(s - q) < .0006) s = q; if (rm) s = Math.round(s);
        stage.dataset.s = s.toFixed(2); S.cam = setAt(S, s, v, dir); if (hold && now > hold) { hold = 0; to = 0; } turn += (to - turn) * ease * (hold ? 1 : .5); S.cam.yaw -= turn * .20; S.cam.x += turn * .30;
        const w = words(ft); S.soft = snap ? w : SC.lerp(S.soft, w, Math.min(1, ease * 1.3)); S.nm *= 1 - S.soft; veil.style.opacity = (S.soft * most).toFixed(3); const k = s > 3.97 ? 2 : 0; if (k && k !== met && !rm && !snap) S.joy(); met = k; if (!seen) { seen = true; requestAnimationFrame(() => wi.classList.add('b3')); }
        mine = guest.on ? (rm ? 1 : Math.min(1, mine + (s > 3.3 ? .012 : 0))) : 0; S.mine = mine; if (d && sc && sc.touch) sc.touch(); last = t;
      }
    }); }; const th = W3.theme(tpl), solo = !!hero && hero.dataset.pair === '0'; setTimeout(() => { if (SC.supported()) Promise.all([W3.prepare(th, solo), ready(font, text)]).then(start); }, 0);
    // a touch sends a gust through the silk, butterflies rise; a sideways drag looks round, and the view comes back by itself
    const wake = () => { if (!sc || !sc.state || rm) return; sc.state.joy(); if (sc.touch) sc.touch(); }, look = x => { if (!sc || !sc.state || rm) return; if (!hold) sc.state.gust = .8; to = SC.clamp(x, -1, 1); hold = performance.now() + 1800; if (sc.touch) sc.touch(); };
    [hero, end, ...gaps].forEach(el => { if (!el) return; let p = null;
      el.addEventListener('pointerdown', e => { if (!e.target.closest('a,button')) p = { x: e.clientX, y: e.clientY, side: false, t: to }; });
      el.addEventListener('pointermove', e => { if (!p) return; const dx = Math.abs(e.clientX - p.x), dy = Math.abs(e.clientY - p.y); if (!p.side) { if (dy > 10 && dy > dx) { p = null; return; } if (dx < 8) return; p.side = true; try { el.setPointerCapture(e.pointerId); } catch (x) {} } look(p.t + (e.clientX - p.x) / stage.clientWidth * 2.2); });
      el.addEventListener('pointerup', e => { if (p && !p.side) wake(); p = null; }); el.addEventListener('pointercancel', () => { p = null; });
    });
    // the button and the arrow keys do the same
    const tap = hero && hero.querySelector('.hz-tap');
    if (tap) { tap.addEventListener('click', wake); tap.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); look(to + (e.key === 'ArrowLeft' ? -.4 : .4)); } }); }
    replies(wi, guest);
  }

  // an accepted reply lays a rose at the feet of the couple. The state is read from the form that the invitation itself fills
  const BOAT = '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6c4 2 6 5 6 8 0 4-3 6-6 6s-6-2-6-6c0-3 2-6 6-8Z"/><path d="M14 12c-3 0-4 2-4 4 0 5 5 8 10 8s10-3 10-8c0-2-1-4-4-4M17 14c1 2 5 2 6-1M20 24v12M20 32c-4 0-6-2-7-5 4 0 6 2 7 5Z"/></svg>';
  function replies(wi, guest) {
    const form = wi.querySelector('#rsvp form'), done = form && form.querySelector('.done'); if (!done) return;
    const show = () => { const b = form.querySelector('[data-att="yes"]'), yes = !done.hidden && !!b && b.getAttribute('aria-pressed') === 'true', box = form.querySelector('.hz-boat'); guest.on = yes; if (!yes) { if (box) box.remove(); return; } if (box) return; const n = document.createElement('p'); n.className = 'hz-boat'; n.setAttribute('role', 'status'); n.innerHTML = BOAT + '<span>أُضيفت وردتكم إلى الورد</span>'; done.after(n); };
    show(); new MutationObserver(show).observe(done, { childList: true, attributes: true, attributeFilter: ['hidden'] });
  }

  // the photos: swipe or use the buttons
  function gallery(wi, dir) {
    wi.querySelectorAll('.hz-gal').forEach(el => {
      const F = [...el.children], nav = el.nextElementSibling, n = F.length, has = nav && nav.matches('.hz-nav'); let i = 0, x0 = null, dx = 0;
      const lay = f => F.forEach((e, j) => { const o = j - i + f, a = Math.min(3, Math.abs(o)); e.style.setProperty('--q', SC.clamp(o, 0, 1).toFixed(3)); e.style.setProperty('--v', a <= 1.02 ? 'visible' : 'hidden'); e.style.setProperty('--vd', a <= 1.02 ? '0s' : '.9s'); e.style.zIndex = j + 1; });
      const show = k => { i = SC.clamp(k, 0, n - 1); lay(0); F.forEach((e, j) => e.toggleAttribute('aria-hidden', j !== i)); if (has) { nav.children[1].textContent = `${i + 1} / ${n}`; nav.children[dir > 0 ? 2 : 0].disabled = !i; nav.children[dir > 0 ? 0 : 2].disabled = i === n - 1; } };
      if (has) nav.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) show(i - b.dataset.go * dir); }); // in Arabic the next one waits on the left
      el.addEventListener('pointerdown', e => { x0 = e.clientX; dx = 0; el.classList.add('drag'); });
      el.addEventListener('pointermove', e => { if (x0 == null) return; dx = e.clientX - x0; lay(-dx * dir / el.clientWidth); });
      const upp = e => { if (x0 == null) return; x0 = null; el.classList.remove('drag'); if (e.type === 'pointerup' && Math.abs(dx) < 6) return show(i === n - 1 ? 0 : i + 1); show(Math.abs(dx) > 36 ? i + Math.sign(dx) * dir : i); };
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => el.addEventListener(t, upp)); show(0);
    });
  }

  // the «silkdraw» opening: a dark tower, a touch lights the lens, the beam goes once round and leaves the names in the sky
  const OPEN_CSS = `.op-silkdraw .hgl{position:absolute;inset:0;background-position:center;background-size:cover}
  .op-silkdraw .hgl-n{position:absolute;inset:11% 0 auto;text-align:center;font-size:clamp(38px,12vw,64px);line-height:1.3;z-index:2;text-shadow:var(--sh)}.op-silkdraw .hgl-n small{display:block;font-size:.4em}.op-silkdraw.gl3 .hgl-n{width:1px;height:1px;overflow:hidden;clip-path:inset(50%);inset:0}
  .op-silkdraw>.to{top:12%!important}.op-silkdraw>.hint{bottom:9%}
  .op-silkdraw>.to,.op-silkdraw>.hint{width:max-content;max-width:84%;inset-inline:0;margin-inline:auto;padding:7px 20px;border-radius:99px;background:var(--pc);color:var(--pi)!important;box-shadow:0 10px 16px -10px rgba(20,10,50,.6)}
  @media(max-height:520px){.op-silkdraw>.to{top:3%}.op-silkdraw>.hint{bottom:3%}}`;
  // u seconds after the touch, w since the picture is up: the satin runs aside, then the second layer, then the gauze, while the
  // camera steps back; the ribbon flies in, and where it passes the names are left in gold
  const pull = t => { const x = SC.clamp(t / 2.6, 0, 1); return x * x * (3 - 2 * x) * (.6 + .4 * x); };
  function openAt(S, u, v, dir) {
    const hero = setAt(S, 0, v, dir), near = Object.assign({}, hero, { x: .15, y: 2.2, z: 5.6, sy: -.05, hv: HV }), k = E(u, .5, 6);
    S.cam = mixp(near, hero, k); S.cam.x += .35 * Math.sin(Math.PI * k); S.k = [0, .75, 1.45].map(q => pull(u - .25 - q)); S.day = .25 * (1 - E(u, .5, 4.5)); S.wind = 1 + .5 * Math.sin(Math.PI * E(u, .2, 4)); S.rib = .6 + .32 * u;
    S.rv = E(u, 2.4, 3.6) * (1 - E(u, 6.6, 7.6)); S.nm = SC.clamp((u - 5.2) / 2.1, 0, 1); if (u > .15 && !S.was) { S.was = 1; S.gust = 1; } if (u > 7 && S.was < 2) { S.was = 2; S.joy(); }
  }
  const scene = (p, o) => ({
    wait: SC.RM() ? 50 : SC.supported() ? 8000 : 700,
    html: `<div class="hgl"></div><div class="hgl-n">${o.nm}<small>${o.date || ''}</small></div>`,
    after(d) {
      if (!document.getElementById('waad-silkdraw-css')) { const s = document.createElement('style'); s.id = 'waad-silkdraw-css'; s.textContent = OPEN_CSS; document.head.appendChild(s); }
      const own = o.tpl && o.tpl.lux && o.tpl.lux.sea, tpl = own ? o.tpl : window.WaadTemplates.resolve(o.tpl && o.tpl.dark ? 'hareerwine' : 'hareer', [], null), V = vars(tpl);
      d.style.setProperty('--pc', p.card); d.style.setProperty('--pi', p.ink); d.style.setProperty('--sh', V['--sh']);
      const host = d.querySelector('.hgl'), nm = d.querySelector('.hgl-n'), ne = nm.querySelector('.nm') || nm, text = textOf(ne), font = (o.tpl && o.tpl.f && o.tpl.f.s) || fontOf(ne); nm.style.color = V['--sky'];
      if (!SC.supported()) { host.style.backgroundImage = `url(${poster(tpl)})`; return; } d.classList.add('gl3');
      const dir = (o.data && o.data.lang === 'en') || document.documentElement.dir === 'ltr' ? -1 : 1; let t0 = 0;
      const th = W3.theme(tpl), O = window.WaadCore.OCC[(o.data || {}).occasion], solo = !!O && !O.pair; Promise.all([W3.prepare(th, solo), ready(font, text)]).then(() => { if (!host.isConnected) return; W3.create(host, { theme: th, names: () => W3.names(text, font, dir < 0), solo, still: true, tick(S, now, v) {
        if (d.classList.contains('go') && !t0) t0 = now; const u = t0 ? (now - t0) * (d.pace || 1) / 1000 : 0, rm = SC.RM(); v.frame = host.clientHeight < 640 && host.clientWidth < 340;
        if (rm) { S.cam = setAt(S, 0, v, dir); S.nm = t0 ? 1 : 0; return; } openAt(S, u, v, dir);
      } }); });
    }
  });

  window.WaadHareer = { patch, mount, setAt: (S, s, v, now, d) => setAt(S, s, v, 1), openAt: (S, u, v) => openAt(S, u, v, 1), ensureCss, vars, poster, scene };
})();
