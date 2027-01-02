/* Waad — «manara»: the invitation around a lighthouse (manara3d.js). The light passes over the names; scrolling follows the couple's
   boat to the shore, goes up the winding stairs to the great lens, and ends high over a bay full of lanterns. The guest can turn
   the beam. Drawn both ways: straight on the scene, or in cards (.boxed). Also the «lightbeam» opening. */
(function () {
  'use strict';
  const SC = window.WaadScene, W3 = window.WaadManara3D, E = SC.ease, mixp = (a, b, t) => { const o = {}; for (const k in a) o[k] = SC.lerp(a[k], b[k] == null ? a[k] : b[k], t); return o; };
  const CSS = `
  .wi.wi.st-manara{overflow:clip;--rim:var(--ln3,#D9A184);--hl:color-mix(in srgb,var(--rim) 55%,transparent);--glass:color-mix(in srgb,var(--card) 94%,transparent);--veil:color-mix(in srgb,var(--vl,var(--so)) 95%,transparent)}
  .st-manara .n-stage{position:sticky;top:0;height:100vh;height:100lvh;margin-bottom:-100vh;margin-bottom:-100lvh;z-index:0;overflow:hidden;background:var(--bg) var(--poster) 50% 50%/cover no-repeat;pointer-events:none}
  /* the still picture behind the live one, for the moment before it is ready and for devices without WebGL */
  @media(min-aspect-ratio:11/20){.st-manara .n-stage{background:var(--bg)}.st-manara .n-stage:before{content:"";position:absolute;inset:0;margin:auto;aspect-ratio:1/2;background:var(--poster) 50% 50%/100% 100% no-repeat;-webkit-mask:linear-gradient(90deg,transparent,#000 14% 86%,transparent);mask:linear-gradient(90deg,transparent,#000 14% 86%,transparent)}}
  /* the same parts in cards, when the invitation asks for them */
  /* a section: a white sheet with a brass line, as on the chart table of a keeper */
  .wi.wi.st-manara.boxed section:not(.n-free)>.wrap,.wi.wi.st-manara.boxed .n-ev{position:relative;width:calc(100% - 36px);box-sizing:border-box;max-width:490px;margin-inline:auto;padding:34px 30px 46px;border-radius:26px;background:var(--glass);box-shadow:0 30px 50px -26px var(--shade),0 2px 6px -2px var(--shade)}
  .wi.wi.st-manara.boxed section:not(.n-free)>.wrap:before,.st-manara.boxed .n-ev:before{content:"";position:absolute;inset:9px;border:1px solid var(--rim);border-radius:18px;pointer-events:none}
  /* countdown: four lenses, their rings cut as in the great one */
  .wi.wi.st-manara.boxed .lx-cd{gap:12px;margin:14px 0 14px}.wi.wi.st-manara.boxed .lx-cd em{display:none}
  .wi.wi.st-manara.boxed .lx-cd div{position:relative;flex:1 1 0;min-width:0;max-width:112px;aspect-ratio:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;padding:0;border-radius:50%;border:2px solid var(--rim);background:radial-gradient(circle,var(--card) 56%,transparent 57%),repeating-radial-gradient(circle,color-mix(in srgb,var(--rim) 34%,var(--card)) 0 1px,var(--card) 4px 6px);-webkit-mask:none;box-shadow:0 0 22px -4px color-mix(in srgb,var(--rim) 70%,transparent)}
  .wi.wi.st-manara.boxed .lx-cd b,.wi.wi.st-manara.boxed .lx-cd span{position:relative;z-index:1}
  .wi.wi.st-manara.boxed .lx-cd b{font-size:clamp(20px,6.2cqi,34px);line-height:1.1;font-weight:500}.wi.wi.st-manara.boxed .lx-cd span{font-size:12px}
  .wi.wi.st-manara.boxed h2.n-h{width:max-content;max-width:88%;box-sizing:border-box;margin:0 auto 12px;padding:4px 34px 11px;border-radius:99px;background:var(--glass);box-shadow:0 16px 26px -18px var(--shade)}
  .wi.wi.st-manara.boxed section.n-free>.wrap{padding:0}
  .wi.wi.st-manara.boxed .n-ev{margin-top:22px;padding:34px 24px 38px}
  .st-manara.boxed .n-ev h3{font-family:var(--fs);font-weight:400;font-size:clamp(28px,8.4cqi,36px);margin:4px 0 6px}
  .st-manara.boxed .n-ev .sti{width:46px;height:46px;color:var(--ac)}
  .st-manara.boxed .n-ev p{margin:4px 0}.st-manara.boxed .n-ev p.m{color:var(--mu);font-size:14.5px}
  @container (min-width:1000px){
    W.st-manara.boxed section:not(.n-free)>.wrap{max-width:860px;padding:44px 78px 64px}W.st-manara.boxed .n-ic{width:132px;height:84px}
    W.st-manara.boxed [data-s=letter]>.wrap:has(.n-ph){max-width:980px;display:grid;grid-template-columns:350px 1fr;gap:0 58px;align-items:center;padding:52px 58px 58px}W.st-manara.boxed [data-s=letter]>.wrap:has(.n-ph)>.n-ic{grid-column:1/-1}
    W.st-manara.boxed [data-s=events]>.wrap{max-width:1000px;align-items:stretch}W.st-manara.boxed [data-s=events]>.wrap>.n-h{flex:0 0 auto;margin-inline:30%}
    W.st-manara.boxed [data-s=events]>.wrap>.n-ev{flex:0 1 calc(50% - 26px);max-width:450px;min-width:0;margin-inline:0;padding:44px 40px 50px}
    W.st-manara.boxed .lx-cd{gap:38px}W.st-manara.boxed .lx-cd div{flex:0 1 136px;max-width:136px}W.st-manara.boxed .lx-cd b{font-size:46px}W.st-manara.boxed .lx-cd span{font-size:15px}
  }
  @media(orientation:landscape){.st-manara .n-stage:before{margin:0;inset-inline-end:8%;inset-inline-start:auto}}
  .st-manara .n-stage canvas{opacity:0;transition:opacity .5s}.st-manara .n-stage canvas[data-ready]{opacity:1}
  .st-manara>:not(.n-stage,.mus,.wlang){position:relative;z-index:1}
  .wi.wi.st-manara section{padding:44px 0 30px;background:none}
  .wi.wi.st-manara h2.sc{font-family:var(--fs);font-weight:400;font-size:clamp(30px,9cqi,42px)}
  /* the whole garden goes calm while there is something to read; the words lie straight on it */
  .st-manara .n-veil{position:absolute;inset:0;background:var(--vl,var(--bg));opacity:0;z-index:2;pointer-events:none}
  .wi.wi.st-manara:not(.boxed) :is(section,.n-end){text-shadow:0 0 12px var(--vl)}.wi.wi.st-manara:not(.boxed) :is(p.m,.lead,.lx-card p){color:var(--ink)}
  .wi.wi.st-manara:not(.boxed) section>.wrap{position:relative;width:100%;max-width:none;box-sizing:border-box;margin:0;padding:34px max(28px,50% - 245px) 44px;border:0;border-radius:0;box-shadow:none;background:none}
  .st-manara .n-ic{display:block;width:104px;height:66px;margin:0 auto 8px;color:var(--ac)}.st-manara .n-ic svg{display:block;width:100%;height:100%;overflow:visible}
  .st-manara .n-ic .w{color:var(--rim)}.st-manara .n-ic .s{stroke-dasharray:1}
  .wi.st-manara .lx-card{border:0;background:none;box-shadow:none;padding:6px 0 0;margin:0}.wi.st-manara .lx-card .lx-notch{display:none}
  .wi.wi.st-manara .lx-card:has(>.lx-pill){margin-top:30px;padding-top:38px}
  .wi.wi.st-manara .b{border-radius:99px}
  /* hero and closing: the words stand in the opening of the arch, the names between them */
  .wi.wi.st-manara .st-hero,.wi.wi.st-manara .n-end{--tg:0 0 4px var(--gl),0 0 12px var(--gl),0 0 22px var(--gl);position:relative;min-height:100svh;display:flex;flex-direction:column;justify-content:flex-start;align-items:center;padding:11svh 20px 0!important;box-sizing:border-box;background:none;text-align:center;touch-action:manipulation}
  .wi.in-frame.in-frame.st-manara .st-hero{min-height:590px;padding-top:58px!important}.wi.in-frame.st-manara :is(.n-hl,.n-end .sc,.lx-to){font-size:14.5px;line-height:1.4}
  .wi.wi.st-manara :is(.st-hero .lx-to,.n-hl,.n-dt,.n-tap,.n-end .sc,.n-end .n-at,.n-end .by){color:var(--sky)!important;font-weight:500;text-shadow:var(--tg)}
  .st-manara .st-hero .lx-to{margin:0 0 2px;padding:0;background:none;border:0;box-shadow:none;font-size:16px}
  .st-manara .n-hl,.wi.st-manara .n-end .sc{margin:0;font-family:var(--fb);font-size:clamp(14.5px,2.1svh,18px);line-height:1.5;max-width:min(62cqi,17em);text-wrap:balance}
  .st-manara .names,.wi.st-manara .n-end .nm{position:absolute;top:36svh;left:50%;translate:-50% -50%;width:60cqi;max-width:420px;font-family:var(--fs);font-size:clamp(34px,11cqi,66px);line-height:1.25;margin:0;color:var(--ac);transition:opacity .4s}
  .st-manara .names.n-long{font-size:clamp(28px,8.5cqi,54px)}.st-manara .names.n-xlong{font-size:clamp(24px,7cqi,46px)}
  .wi.in-frame.st-manara :is(.names,.n-end .nm){top:212px}
  .st-manara .names i{font-style:normal;font-size:.5em;color:inherit;padding:0 .18em;vertical-align:.16em}
  /* once the live picture is up, the names are written in gold in the water; the written ones stay for readers */
  .wi.wi.st-manara.b3 :is(.names,.n-end .nm){opacity:0!important}
  .st-manara .n-dt,.wi.st-manara .n-end .n-at{position:absolute;top:49.5svh;inset-inline:0;margin:0 auto;max-width:12.5em;text-wrap:balance;font-size:18px;line-height:1.6}.st-manara .n-dt b{font-weight:500}
  .wi.in-frame.st-manara :is(.n-dt,.n-end .n-at){top:292px}
  /* the brightest part of the sky lies behind the date: a soft dusk with no edge under it */
  .st-manara :is(.n-dt,.n-hl,.n-end .n-at,.n-end .sc){isolation:isolate}.st-manara :is(.n-dt,.n-hl,.n-end .n-at,.n-end .sc):before{content:"";position:absolute;inset:-26px -34px;z-index:-1;background:radial-gradient(closest-side,var(--gs),transparent);pointer-events:none}.st-manara :is(.n-hl,.n-end .sc){position:relative}
  .st-manara .n-tap{position:absolute;bottom:max(2.2svh,16px);left:50%;translate:-50% 0;display:flex;align-items:center;gap:8px;width:max-content;min-height:44px;padding:6px 20px;border:0;cursor:pointer;background:none;font:500 14.5px var(--fb)}
  .wi.in-frame.st-manara .n-tap{bottom:8px}.st-manara .n-tap svg{width:20px;height:20px;color:inherit}
  .st-manara .n-gap{height:calc(170svh*var(--gp,1));touch-action:pan-y}.wi.in-frame.st-manara .n-gap{height:calc(960px*var(--gp,1))}
  .st-manara .n-ph{position:relative;margin:4px auto 28px;max-width:320px;padding:7px;border:2px solid var(--rim);border-radius:999px 999px 14px 14px;background:var(--card)}
  .st-manara .n-ph img{display:block;width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:999px 999px 8px 8px}
  .st-manara .n-band{width:calc(100% - 44px);max-width:470px;margin:0 auto}.st-manara .n-band .n-ph{margin:0}
  /* countdown: the days fill the page, the rest is a single quiet line under them */
  .wi.wi.st-manara:not(.boxed) .lx-cd{display:flex;flex-wrap:wrap;justify-content:center;align-items:baseline;gap:4px 16px;margin:0}.wi.wi.st-manara:not(.boxed) .lx-cd em{display:none}
  .wi.wi.st-manara:not(.boxed) .lx-cd div{display:flex;align-items:baseline;gap:5px;flex:0 0 auto;min-width:0;max-width:none;padding:0;border:0;border-radius:0;background:none;box-shadow:none;-webkit-mask:none}
  .wi.wi.st-manara:not(.boxed) .lx-cd div:first-child{flex:0 0 100%;flex-direction:column;align-items:center;gap:6px;margin-bottom:12px}
  .wi.wi.st-manara:not(.boxed) .lx-cd b{font-family:var(--fs);font-weight:400;font-size:26px;line-height:1.2;min-width:1.4em;color:var(--ink);font-variant-numeric:tabular-nums}
  .wi.wi.st-manara:not(.boxed) .lx-cd span{font-size:14.5px;color:var(--mu)}
  .wi.wi.st-manara:not(.boxed) .lx-cd div:first-child b{font-size:clamp(120px,44cqi,230px);line-height:1;color:color-mix(in srgb,var(--ac) 72%,var(--ink))}
  .wi.wi.st-manara:not(.boxed) .lx-cd div:first-child span{font-size:18px;color:var(--ink)}
  .wi.wi.st-manara:not(.boxed) h2.n-h{margin:0 0 30px}
  /* the events: a line of light, a lamp for each */
  .wi.wi.st-manara:not(.boxed) .n-ev{position:relative;width:100%;max-width:420px;box-sizing:border-box;margin:0 auto;padding:0;padding-inline-start:30px;padding-bottom:44px;text-align:start;border-inline-start:2px solid var(--rim)}
  .wi.wi.st-manara:not(.boxed) .n-ev:last-child{padding-bottom:0}
  .st-manara:not(.boxed) .n-ev:before{content:"";position:absolute;top:17px;inset-inline-start:-8px;width:14px;height:14px;border-radius:50%;background:radial-gradient(circle,#fff 25%,var(--rim) 60%);box-shadow:0 0 14px 3px color-mix(in srgb,var(--rim) 65%,transparent)}
  .st-manara:not(.boxed) .n-ev h3{font-family:var(--fs);font-weight:400;font-size:clamp(34px,10cqi,44px);line-height:1.3;margin:0 0 4px}
  .st-manara:not(.boxed) .n-ev>.sti{display:none}
  .st-manara:not(.boxed) .n-ev p{margin:4px 0}.wi.wi.st-manara:not(.boxed) .n-ev .b{background:none;border:0;border-radius:0;box-shadow:none;padding:4px 0;min-width:0;color:var(--ac);text-decoration:underline;text-underline-offset:5px}.wi.wi.st-manara:not(.boxed) .n-ev p+div{justify-content:flex-start;gap:20px}.st-manara:not(.boxed) .n-ev p.m{color:var(--mu);font-size:14.5px}
  /* photos: arched windows, one above the other as on the stairs */
  .st-manara .n-gal{position:relative;width:min(58cqi,290px);aspect-ratio:4/5;margin:26px auto 34px;touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none}
  .wi.wi.st-manara .n-pan{clip-path:inset(0 round 20px)}
  .st-manara .n-gal figure{position:absolute;inset:0;margin:0;transform:translate(calc(var(--o)*88%),calc(var(--o)*-9%)) scale(calc(1 - var(--a)*.14));opacity:calc(2.3 - var(--a));transition:transform .7s cubic-bezier(.3,1.2,.45,1),opacity .4s;pointer-events:none}
  .st-manara .n-gal.drag figure{transition:none}
  .st-manara .n-gal img{display:block;width:100%;height:100%;box-sizing:border-box;object-fit:cover;padding:6px;border:2px solid var(--rim);background:var(--card);border-radius:999px 999px 10px 10px;pointer-events:none}
  .st-manara .n-nav{position:relative;display:flex;justify-content:center;align-items:center;gap:14px;direction:ltr;z-index:30}
  .st-manara .n-nav button{width:48px;height:48px;border:1px solid var(--hl);border-radius:50%;background:var(--card);color:var(--ink);cursor:pointer;display:grid;place-items:center}
  .st-manara .n-nav button[disabled]{opacity:.4;cursor:default}
  .st-manara .n-nav svg{width:20px;height:20px}.st-manara .n-nav span{min-width:64px;text-align:center;color:var(--ink);font-size:15px}
  /* closing */
  .wi.wi.st-manara .n-end{margin-top:calc(112svh*var(--gp,1))}
  .wi.in-frame.in-frame.st-manara .n-end{min-height:588px;margin-top:calc(640px*var(--gp,1));padding-top:72px!important}
  .wi.st-manara .n-end .wrap{padding:0;position:static}
  .wi.st-manara .n-end .by{position:absolute;bottom:max(2.6svh,20px);left:50%;translate:-50% 0;width:max-content;margin:0;font-size:13px}.wi.st-manara .n-end .by a{color:inherit}
  .wi.in-frame.st-manara .n-end .by{bottom:14px}
  @media(prefers-reduced-motion:no-preference){.st-manara .n-tap svg{animation:nTap 3.4s ease-in-out infinite}
    .wi.wi.st-manara .n-ic.rv{opacity:1;transform:none}.st-manara .n-ic .s{transition:stroke-dashoffset 1.6s cubic-bezier(.5,.1,.3,1) .15s}.st-manara .n-ic.rv:not(.rv-in) .s{stroke-dashoffset:1}.st-manara .n-ic :is(.h,.bn){transition:opacity .9s 1.1s,transform 1.1s 1.1s;transform-origin:52px 17px}.st-manara .n-ic.rv:not(.rv-in) :is(.h,.bn){opacity:0}.st-manara .n-ic.rv:not(.rv-in) .h{transform:scaleX(.1)}}
  @media(prefers-reduced-motion:reduce){.st-manara .n-gal figure{transition:none}}
  @keyframes nTap{25%{transform:rotate(-14deg)}75%{transform:rotate(14deg)}}
  .wi.wi.st-manara #rsvp form{width:100%;box-sizing:border-box}
  .wi.wi.st-manara #rsvp form :is(button,input,select),.wi.wi.st-manara .wf :is(button,input){min-height:46px}.st-manara .n-boat{display:flex;align-items:center;justify-content:center;gap:10px;margin:14px 0 0;color:var(--ac);font-size:15.5px}.st-manara .n-boat svg{width:34px;height:34px;flex:none}
  @media(max-aspect-ratio:1/2){.wi.wi.wi.st-manara:not(.in-frame) :is(.st-hero,.n-end){padding-top:clamp(70px,13.4svh,130px)!important}}
  @media(orientation:landscape) and (min-height:521px){.wi.wi.wi.st-manara:not(.in-frame) :is(.st-hero,.n-end){padding-top:9.5svh!important}.wi.wi.wi.st-manara:not(.in-frame) :is(.n-hl,.n-end .sc){max-width:min(46svh,21em)}.wi.wi.wi.st-manara:not(.in-frame) :is(.n-dt,.n-end .n-at){max-width:44svh}}
  @media(orientation:landscape) and (max-height:520px){.wi.wi.wi.st-manara:not(.in-frame) :is(.n-hl,.n-dt,.n-end .sc,.n-end .n-at,.lx-to){font-size:12.5px;line-height:1.35;max-width:48svh;margin-bottom:0}.wi.wi.wi.st-manara:not(.in-frame) .n-tap{display:none}.wi.wi.wi.st-manara:not(.in-frame) .names{font-size:30px}}
  @container (min-width:1000px){
    W.st-manara .lx-to{font-size:20px}W.st-manara :is(.n-hl,.n-dt,.n-end .n-at,.n-end .sc){font-size:clamp(18px,2.5svh,28px)}
    W.st-manara:not(.boxed) section[data-s]>.wrap{max-width:900px;margin-inline:auto;padding-inline:80px}W.st-manara:not(.boxed) .n-ic{width:132px;height:84px}
    W.st-manara:not(.boxed) .lx-cd div:not(:first-child) b{font-size:34px}
    W.st-manara [data-s=rsvp] .lx-card{padding:0}
    W.st-manara:not(.boxed) [data-s=letter]>.wrap:has(.n-ph){display:grid;grid-template-columns:320px minmax(0,1fr);gap:0 54px;align-items:center}W.st-manara:not(.boxed) [data-s=letter]>.wrap:has(.n-ph)>.n-ic{grid-column:1/-1}
    W.st-manara [data-s=faq]>.wrap>.n-ic{grid-column:1/-1}W.st-manara .n-ph{margin:0}W.st-manara .n-band{max-width:470px}
    W.st-manara .n-gal{width:320px}
  }`.replace(/\bW(?=\.)/g, '.wi.wi.wi');
  let done = false;
  function ensureCss() { if (done) return; done = true; const s = document.createElement('style'); s.id = 'waad-manara-css'; s.textContent = CSS; document.head.appendChild(s); }
  const poster = (tpl, small) => `img/art/manara${tpl.va ? '-' + tpl.va : ''}${small ? '-t' : ''}.webp`;
  function vars(tpl) { const day = tpl.va === 'day', L = tpl.lux || {}; return { '--poster': `url(${poster(tpl)})`, '--ln3': L.line || '#D2A45C', '--shade': tpl.dark ? 'rgba(4,6,28,.8)' : day ? 'rgba(20,60,84,.35)' : 'rgba(52,24,70,.45)', '--sky': day ? tpl.p.ink : '#FFF9F0', '--sh': day ? '0 0 14px rgba(255,255,255,.75)' : '0 1px 16px rgba(34,18,70,.6),0 0 3px rgba(34,18,70,.35)', '--gs': day ? 'rgba(236,248,252,.62)' : tpl.dark ? 'rgba(10,16,48,.5)' : 'rgba(50,20,84,.74)', '--gl': day ? 'rgba(240,250,253,.95)' : tpl.dark ? 'rgba(10,16,48,.9)' : 'rgba(58,28,92,.85)', '--vl': L.veil || tpl.p.bg }; }

  // a lighthouse drawn in one line; its light opens when the drawing is done
  const emblem = `<i class="n-ic" data-rv aria-hidden="true"><svg viewBox="0 0 104 66" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><g class="h"><path d="M48 15 14 6v18ZM56 15 90 6v18Z" fill="currentColor" stroke="none" opacity=".26"/></g><path class="s" pathLength="1" d="M45 54 47.6 24h8.8L59 54"/><path class="s" pathLength="1" d="M45.500 24h13M48 24v-10h8v10M46.500 14c1-5 3-6.500 5.500-7.500 2.500 1 4.500 2.500 5.500 7.500ZM52 6.500V2.500"/><path class="bn" d="M47 31h10l.6 7H46.300ZM45.700 45h12.600l.5 6H45.200Z" fill="currentColor" stroke="none"/><path class="s" pathLength="1" d="M34 55c5-3 9-3 11-1h14c3-2 7-1 11 1"/><g class="w" stroke-width="1.1"><path class="s" pathLength="1" d="M10 60c7-5 14 5 21 0s14 5 21 0 14 5 21 0 14 5 21 0"/></g></svg></i>`.replace(/(\.\d)00/g, '$1');

  function patch(S, c) {
    const { tpl, d, g, esc, nl, fmt, NM, events, photos, cover, T, h } = c;
    if (tpl.st !== 'manara') return;
    ensureCss();
    const { icon, iconFor, nwords, evBtns, pair, day, where } = h;
    const print = (src, alt) => `<div class="n-ph" data-rv><img src="${esc(src)}" alt="${alt}" loading="lazy"></div>`;
    const ar = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;
    Object.keys(S).forEach(n => { if (typeof S[n] === 'string' && !/hero|letter|events|band|story|gallery|closing/.test(n)) S[n] = S[n].replace('<div class="wrap">', `<div class="wrap">${emblem}`); });
    if (S.countdown) S.countdown = S.countdown.replace('العدّ التنازلي<', 'باقي على الفرح<');
    const last = events.slice().sort((a, b) => String(a.date || '').localeCompare(String(b.date || ''))).pop() || {}, lt = last.date ? fmt(last.date, last.time, d.months) : null;
    const len = String(d.bride || '').length + (pair ? String(d.groom || '').length : 0), size = len > 24 ? ' n-xlong' : len > 13 ? ' n-long' : '';
    S.hero = `<header class="lx-hero st-hero" data-pair="${pair ? 1 : 0}">${g ? `<div class="lx-to" data-rv>إلى ${esc(g.name)}</div>` : ''}<p class="n-hl" data-rv>${esc(d.headline || 'ندعوكم لحضور حفل زفافنا')}</p>
      <div class="names${size}" data-rv role="heading" aria-level="1">${nwords(d, NM, esc, pair ? '&amp;' : '')}</div>${day ? `<p class="n-dt" data-rv="2"><b>${esc(day.day)}، ${esc(day.greg)}</b>${where ? `<br>${esc(where)}` : ''}</p>` : ''}<button class="n-tap" type="button">${ar('M4 12h3M17 12h3M12 4v3M12 17v3M8.500 12a3.500 3.500 0 1 0 7 0 3.500 3.500 0 1 0-7 0'.replace(/\.500/g, '.5'))}<span>المسوا السماء</span></button></header>`;
    S.letter = `<section><div class="wrap">${emblem}${cover ? print(cover, pair ? 'صورة العروسين' : 'صورة') : ''}<div><h2 class="sc" data-rv>${T('letter', esc(d.greeting || 'أحبّاءنا الأعزاء'))}</h2>${d.hosts || d.intro ? `<p class="lead" data-rv="1">${esc(d.hosts || '')} ${esc(d.intro || '')}</p>` : ''}${d.welcome ? `<p class="lead" data-rv="2" data-read>${nl(d.welcome)}</p>` : ''}</div></div></section>`;
    if (events.length) S.events = `<section class="n-free"><div class="wrap"><h2 class="sc n-h" data-rv>${T('events', 'المناسبات')}</h2>${events.map((e, i) => { const x = fmt(e.date, e.time, d.months); return `<article class="n-ev" data-rv="${i % 2}">${icon(iconFor(e.name))}<h3>${esc(e.name)}</h3><p>${esc(x.day)}، ${esc(x.greg)}</p><p class="m">${esc(x.hijri)}</p><p>الساعة ${esc(x.time)}</p><p><b>${esc(e.venue)}</b></p>${e.address ? `<p class="m">${esc(e.address)}</p>` : ''}${evBtns(e)}</article>`; }).join('')}</div></section>`;
    const verse = d.showVerse && d.verse;
    S.band1 = verse ? `<section><div class="wrap">${emblem}<p class="lead" data-rv style="font-family:'Amiri',serif;margin:0 auto">﴿ ${esc(d.verse)} ﴾</p></div></section>` : photos[1] ? `<section class="n-free"><div class="n-band">${print(photos[1], 'صورة')}</div></section>` : '';
    S.band2 = '';
    if (d.story) S.story = `<section><div class="wrap">${emblem}<h2 class="sc" data-rv>${T('story', 'ومن هنا تبدأ حكايتنا')}</h2><p class="lead" data-read>${esc(d.story).replace(/\n/g, '<br>')}</p></div></section>`;
    const gp = photos.slice(verse ? 1 : 2), N = gp.length;
    S.gallery = N ? `<section><div class="wrap n-pan">${emblem}<h2 class="sc" data-rv>${T('gallery', 'من قصتنا')}</h2><div class="n-gal" role="group" aria-label="صور">${gp.map((u, i) => `<figure style="--o:${i};--a:${i}"${i ? ' aria-hidden="true"' : ''}><img src="${esc(u)}" alt="صورة ${i + 1}" loading="lazy" draggable="false"></figure>`).join('')}</div>${N > 1 ? `<div class="n-nav"><button type="button" data-go="-1" aria-label="السابق">${ar('M15 5l-7 7 7 7')}</button><span aria-live="polite" dir="ltr">1 / ${N}</span><button type="button" data-go="1" aria-label="التالي">${ar('M9 5l7 7-7 7')}</button></div>` : ''}</div></section>` : '';
    S.closing = `<footer class="lx-close n-end"><div class="wrap"><p class="sc" data-rv>${esc(d.closing || 'نتمنى أن نراكم')}</p><p class="nm" data-rv="1">${NM(d, ' و', esc)}</p>${lt ? `<p class="n-at" data-rv="2">${esc(lt.day)}، ${esc(lt.greg)} · <span>الساعة ${esc(lt.time)}</span></p>` : ''}</div><p class="by">صُنعت بحب مع <b>وعد</b></p></footer>`;
    // the open stretches, the last one first: to the boat, up the stairs, to the lens. A missing section hands its place on
    const gap = (keys, n) => { const k = keys.find(k => typeof S[k] === 'string' && S[k]); if (k) S[k] = S[k].replace(/^<(section|footer)([^>]*)>/, (m, t, a) => `<div class="n-gap" data-sea="${n}" aria-hidden="true"></div>${m}`); };
    gap(['gallery', 'wishes', 'rsvp', 'closing'], 3); gap(['band1', 'story', 'gallery', 'rsvp', 'closing'], 2); gap(['countdown', 'events', 'timeline', 'band1', 'story', 'gallery', 'rsvp', 'closing'], 1);
  }

  const HV = .42, REST = -.95, FAR = 9.1, hvOf = a => a > 1.05 ? .335 : Math.max(.36, 1.73 / (9.4 * a));
  // the places of the camera: 0 the whole bay, 1 behind the boat, 3 beside the lens, 4 far and high above the bay. 2 is inside
  function places(v, dir) {
    const a = v.asp, wide = a > 1.05, fr = v.frame;
    const hv0 = hvOf(a), hero = { x: 0, y: W3.EY, z: W3.ZA + FAR + .3, yaw: 0, pitch: 0, hv: hv0, sx: 0, sy: .28 - (W3.NY - W3.EY) / (FAR * hv0) };
    const boat = { x: wide ? -3.4 : -1.2, y: 1.75, z: wide ? 24 : 21.5, yaw: .02, pitch: wide ? .13 : .10, hv: HV, sx: 0, sy: wide ? -.30 : -.36 };
    const door = { x: -.5, y: 4.1, z: 4.4, yaw: 0, pitch: .02, hv: HV, sx: 0, sy: 0 };
    const near = { x: -.25, y: 14.5, z: 4.4, yaw: 0, pitch: -.03, hv: HV, sx: 0, sy: 0 };
    const top = { x: wide ? -.1 : -.12, y: 15.1, z: wide ? 7.0 : clampZ(3.55 / (HV * 2 * a)), yaw: 0, pitch: -.09, hv: HV, sx: 0, sy: -.02 };
    const end = hero;
    return { hero, boat, door, near, top, end };
  }
  const clampZ = z => SC.clamp(z, 7, 9.6);
  // everything that depends on how far the story has come (s = 0..4); up is how far the page has run past the foot of the stairs
  function setAt(S, s, v, dir, up) {
    const P = places(v, dir), dark = [.012, .008, .03]; let cam;
    S.set = 0; S.at = s > 3.45 ? 'quay' : s > 2 ? 'top' : 'boat'; S.nm = s > 2 ? E(s, 3.74, 3.98) : 1 - E(s, .03, .2); S.fw = E(s, 3.6, 3.9); S.boat = s < 1 ? SC.lerp(-1, .80, E(s, -.25, 1)) : SC.lerp(.80, 1, E(s, 1, 1.5)); S.fade.k = 0;
    if (s <= 1) { const k = SC.lerp(s, E(s, 0, 1), .75); cam = mixp(P.hero, P.boat, k); cam.y += 1.9 * Math.sin(Math.PI * SC.clamp((s - .28) / .66, 0, 1)); cam.x += 1.1 * Math.sin((s - .25) * 5) * E(s, .25, .45) * (1 - E(s, .75, 1)); }
    else if (s < 1.52) { cam = mixp(P.boat, P.door, E(s, 1, 1.52)); S.fade.c = dark; S.fade.k = E(s, 1.38, 1.51); }
    else if (s < 2.56) { const f = E(s, 1.52, 2), k = E(s, 2, 2.56), y = 1.2 + .5 * f + up * .8 + k * 4.4, q = .5 + .7 * f + up * .5 + k * 2.2; S.set = 1; cam = { x: W3.IX + .25 * Math.sin(q), y: Math.min(9.6, y), z: .25 * Math.cos(q), yaw: q, pitch: SC.lerp(1.05, 1.30, f), hv: v.asp > 1.05 ? .62 : .80, sx: 0, sy: 0 }; if (s < 2) { S.fade.c = dark; S.fade.k = 1 - E(s, 1.53, 1.68); } else { S.fade.c = W3.GLOW; S.fade.k = E(s, 2.40, 2.55); } }
    else if (s <= 3) { cam = mixp(P.near, P.top, E(s, 2.56, 3)); S.fade.c = W3.GLOW; S.fade.k = 1 - E(s, 2.57, 2.74); }
    else { cam = mixp(P.top, P.end, E(s, 3, 4)); cam.y += 1.6 * Math.sin(Math.PI * E(s, 3, 3.8)); }
    S.day = s < 1 ? .15 * s : s < 2 ? SC.lerp(.15, .5, s - 1) : s < 3 ? SC.lerp(.5, .72, s - 2) : SC.lerp(.72, 1, E(s, 3, 4)); S.prism = E(s, 2.5, 2.8) * (1 - E(s, 3.3, 3.9)); S.bay = E(s, 2.9, 3.85); S.calm = Math.max(1 - E(s, .1, .7), E(s, 3.3, 3.9));
    return cam;
  }

  const fontOf = wi => (getComputedStyle(wi).getPropertyValue('--fs') || '').split(',')[0].replace(/["']/g, '').trim() || 'Aref Ruqaa';
  const ready = (font, text) => Promise.race([Promise.all([document.fonts.load(`40px "${font}"`, text || 'وعد'), document.fonts.load('600 40px "Cormorant Garamond"', '&')]), new Promise(r => setTimeout(r, 1800))]).catch(() => {});
  const textOf = e => (e ? e.textContent : '').replace(/\s+/g, ' ').replace(/ ?& ?/, ' & ').trim();

  function mount(wi, frame, tpl, scroller) {
    if (tpl.st !== 'manara') return;
    Object.entries(vars(tpl)).forEach(([k, v]) => wi.style.setProperty(k, v));
    const stage = document.createElement('div'); stage.className = 'n-stage'; wi.prepend(stage); const veil = document.createElement('div'); veil.className = 'n-veil';
    if (frame) { const x = scroller.clientHeight || 588; stage.style.height = x + 'px'; stage.style.marginBottom = -x + 'px'; }
    const dir = wi.dir === 'ltr' ? -1 : 1, rm = SC.RM(), gaps = [...wi.querySelectorAll('.n-gap')], end = wi.querySelector('.n-end'), hero = wi.querySelector('.st-hero'), foot = gaps.find(g => g.dataset.sea === '2');
    let last = null, was = 0, vh = 0, s = 0, up = 0, sc = null, hold = 0, mine = 0, met = 0, seen = false; const guest = { on: false };
    // the first scroll already leads through the arch; every open stretch then takes the way on
    const story = ft => { let x = .30 * SC.clamp((ft - wi.getBoundingClientRect().top) / Math.max(1, vh * 1.25), 0, 1); const step = (to, p) => { x += (to - x) * SC.clamp(p, 0, 1); }; gaps.forEach(g => { const r = g.getBoundingClientRect(); step(+g.dataset.sea, (vh * .80 - (r.top - ft)) / (r.height * .74)); }); if (end) step(4, (vh * 1.5 - (end.getBoundingClientRect().top - ft)) / (vh * 1.36)); return x; };
    const open = [hero, ...gaps, end].filter(Boolean), words = ft => { let c = 0; open.forEach(g => { const r = g.getBoundingClientRect(); c += Math.max(0, Math.min(r.bottom - ft, vh) - Math.max(r.top - ft, 0)) / vh; }); return 1 - E(c, .3, .8); };
    gallery(wi, dir); const text = textOf(wi.querySelector('.names')), font = fontOf(wi), most = wi.classList.contains('boxed') ? .28 : tpl.dark ? .62 : .74;
    const start = () => { if (!stage.isConnected) return; stage.append(veil); sc = W3.create(stage, {
      theme: th, solo, names: () => W3.names(text, font, dir < 0), ang: REST, still: rm,
      skip: () => { if ((frame || document).querySelector('.op:not(.gone)')) return true; const r = stage.getBoundingClientRect(); return r.bottom <= 0 || r.top >= innerHeight; },
      tick(S, now, v) {
        const ft = frame ? scroller.getBoundingClientRect().top : 0, t = ft - wi.getBoundingClientRect().top; vh = stage.clientHeight; v.frame = !!frame;
        const d = last == null ? 0 : t - last, snap = last == null || rm || Math.abs(d) > vh * 1.6, q = story(ft), climb = foot ? SC.clamp((vh * .3 - (foot.getBoundingClientRect().bottom - ft)) / vh, 0, 5) : 0;
        const ease = 1 - Math.exp(-Math.min(.12, (now - was) / 1000) * 5.6); was = now; // by the clock, so a slow phone arrives as soon as a fast one
        s = snap ? q : SC.lerp(s, q, ease); if (Math.abs(s - q) < .0006) s = q; if (rm) s = Math.round(s); up = snap ? climb : SC.lerp(up, climb, ease);
        stage.dataset.s = s.toFixed(2); S.cam = setAt(S, s, v, dir, up); if (hold && now > hold) { hold = 0; S.aim = null; }
        const w = words(ft); S.soft = snap ? w : SC.lerp(S.soft, w, Math.min(1, ease * 1.3)); S.nm *= 1 - S.soft; veil.style.opacity = (S.soft * most).toFixed(3); const k = s > 3.97 ? 2 : 0; if (k && k !== met && !rm && !snap) S.joy(); met = k; if (!seen) { seen = true; requestAnimationFrame(() => wi.classList.add('b3')); }
        mine = guest.on ? (rm ? 1 : Math.min(1, mine + (s > 3.3 ? .012 : 0))) : 0; S.mine = mine; if (d && sc && sc.touch) sc.touch(); last = t;
      }
    }); }; const th = W3.theme(tpl), solo = !!hero && hero.dataset.pair === '0'; setTimeout(() => { if (SC.supported()) Promise.all([W3.prepare(th, solo), ready(font, text)]).then(start); }, 0);
    // a sideways drag turns the light: it follows the finger at once and goes its own way again a little later
    const point = x => { if (!sc || !sc.state || rm) return; const r = stage.getBoundingClientRect(); if (s < .4 || s > 3.8) sc.state.joy(); sc.state.aim = SC.clamp((x - r.left) / r.width * 2 - 1, -1, 1) * 1.25; hold = performance.now() + 2600; if (sc.touch) sc.touch(); };
    [hero, end, ...gaps].forEach(el => { if (!el) return; let p = null;
      el.addEventListener('pointerdown', e => { if (!e.target.closest('a,button')) p = { x: e.clientX, y: e.clientY, side: false }; });
      el.addEventListener('pointermove', e => { if (!p) return; const dx = Math.abs(e.clientX - p.x), dy = Math.abs(e.clientY - p.y); if (!p.side) { if (dy > 10 && dy > dx) { p = null; return; } if (dx < 8) return; p.side = true; try { el.setPointerCapture(e.pointerId); } catch (x) {} } point(e.clientX); });
      el.addEventListener('pointerup', e => { if (p && !p.side) point(e.clientX); p = null; }); el.addEventListener('pointercancel', () => { p = null; });
    });
    // the button and the arrow keys do the same
    const tap = hero && hero.querySelector('.n-tap'), STOPS = [-.7, .75, -.25, .35]; let k = 0;
    if (tap) { const go = x => { const r = stage.getBoundingClientRect(); point(r.left + r.width * (x + 1) / 2); }; tap.addEventListener('click', () => go(STOPS[k++ % 4])); tap.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); go(e.key === 'ArrowLeft' ? -.75 : .75); } }); }
    replies(wi, guest);
  }

  // an accepted reply lights a boat of its own in the bay. The state is read from the form that the invitation itself fills
  const BOAT = '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 24h28c-2 6-6 9-10 9h-8c-4 0-8-3-10-9Z"/><path d="M20 24V11"/><circle cx="20" cy="8" r="3" fill="currentColor"/><path d="M12 7 9 5M28 7l3-2M12 11l-3 1M28 11l3 1" opacity=".6"/></svg>';
  function replies(wi, guest) {
    const form = wi.querySelector('#rsvp form'), done = form && form.querySelector('.done'); if (!done) return;
    const show = () => { const b = form.querySelector('[data-att="yes"]'), yes = !done.hidden && !!b && b.getAttribute('aria-pressed') === 'true', box = form.querySelector('.n-boat'); guest.on = yes; if (!yes) { if (box) box.remove(); return; } if (box) return; const n = document.createElement('p'); n.className = 'n-boat'; n.setAttribute('role', 'status'); n.innerHTML = BOAT + '<span>أُضيء قاربكم في الخليج</span>'; done.after(n); };
    show(); new MutationObserver(show).observe(done, { childList: true, attributes: true, attributeFilter: ['hidden'] });
  }

  // the photos: swipe or use the buttons
  function gallery(wi, dir) {
    wi.querySelectorAll('.n-gal').forEach(el => {
      const F = [...el.children], nav = el.nextElementSibling, n = F.length, has = nav && nav.matches('.n-nav'); let i = 0, x0 = null, dx = 0;
      const lay = f => F.forEach((e, j) => { const o = j - i + f, a = Math.min(3, Math.abs(o)); e.style.setProperty('--o', (o < -3 ? -3 : o > 3 ? 3 : o) * -dir); e.style.setProperty('--a', a); e.style.zIndex = 20 - Math.round(a * 5); });
      const show = k => { i = SC.clamp(k, 0, n - 1); lay(0); F.forEach((e, j) => e.toggleAttribute('aria-hidden', j !== i)); if (has) { nav.children[1].textContent = `${i + 1} / ${n}`; nav.children[dir > 0 ? 2 : 0].disabled = !i; nav.children[dir > 0 ? 0 : 2].disabled = i === n - 1; } };
      if (has) nav.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) show(i - b.dataset.go * dir); }); // in Arabic the next one waits on the left
      el.addEventListener('pointerdown', e => { x0 = e.clientX; dx = 0; el.classList.add('drag'); });
      el.addEventListener('pointermove', e => { if (x0 == null) return; dx = e.clientX - x0; lay(-dx * dir / el.clientWidth); });
      const upp = e => { if (x0 == null) return; x0 = null; el.classList.remove('drag'); if (e.type === 'pointerup' && Math.abs(dx) < 6) return show(i === n - 1 ? 0 : i + 1); show(Math.abs(dx) > 36 ? i + Math.sign(dx) * dir : i); };
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => el.addEventListener(t, upp)); show(0);
    });
  }

  // the «lightbeam» opening: a dark tower, a touch lights the lens, the beam goes once round and leaves the names in the sky
  const OPEN_CSS = `.op-lightbeam .ngl{position:absolute;inset:0;background-position:center;background-size:cover}
  .op-lightbeam .ngl-n{position:absolute;inset:11% 0 auto;text-align:center;font-size:clamp(38px,12vw,64px);line-height:1.3;z-index:2;text-shadow:var(--sh)}.op-lightbeam .ngl-n small{display:block;font-size:.4em}.op-lightbeam.gl3 .ngl-n{width:1px;height:1px;overflow:hidden;clip-path:inset(50%);inset:0}
  .op-lightbeam>.to{top:12%!important}.op-lightbeam>.hint{bottom:9%}
  .op-lightbeam>.to,.op-lightbeam>.hint{width:max-content;max-width:84%;inset-inline:0;margin-inline:auto;padding:7px 20px;border-radius:99px;background:var(--pc);color:var(--pi)!important;box-shadow:0 10px 16px -10px rgba(20,10,50,.6)}
  @media(max-height:520px){.op-lightbeam>.to{top:3%}.op-lightbeam>.hint{bottom:3%}}`;
  // u seconds after the touch: the lens wakes, its light goes round, the camera flies back over the avenue while lantern after lantern
  // is lit, comes in through the arch, and the names are written
  function openAt(S, u, v, dir) {
    const hero = setAt(S, 0, v, dir, 0), wide = v.asp > 1.05, near = Object.assign({}, hero, { y: 9.4, z: 27, pitch: .06, hv: HV, sy: -.24 }), k = E(u, 1.3, 7), z = SC.lerp(near.z, hero.z, k);
    S.cam = mixp(near, hero, E(u, 1.3, 6.4)); S.cam.z = z; S.cam.y += 2.2 * Math.sin(Math.PI * E(u, 1.8, 6)); S.cam.x = 1.6 * Math.sin(Math.PI * 2 * E(u, 1.6, 6.4)); S.boat = SC.lerp(-.62, -1, E(u, 1.3, 7)); S.day = 0; S.calm = E(u, 4, 6);
    S.on = E(u, .25, 1.5) * (u < 1 ? .8 + .2 * Math.sin(u * 23) : 1); S.lit = .15 + .95 * E(u, 1.6, 5.4); S.fade.c = [.02, .012, .06]; S.fade.k = .60 * (1 - E(u, .3, 2.6)); S.nm = SC.clamp((u - 6.1) / 2.1, 0, 1); S.ang = REST - Math.PI * 2 * (1 - E(u, .7, 7)); if (u > 8 && !S.was) { S.was = 1; S.joy(); }
  }
  const scene = (p, o) => ({
    wait: SC.RM() ? 50 : SC.supported() ? 8600 : 700,
    html: `<div class="ngl"></div><div class="ngl-n">${o.nm}<small>${o.date || ''}</small></div>`,
    after(d) {
      if (!document.getElementById('waad-lightbeam-css')) { const s = document.createElement('style'); s.id = 'waad-lightbeam-css'; s.textContent = OPEN_CSS; document.head.appendChild(s); }
      const own = o.tpl && o.tpl.lux && o.tpl.lux.sea, tpl = own ? o.tpl : window.WaadTemplates.resolve(o.tpl && o.tpl.dark ? 'manaranight' : 'manara', [], null), V = vars(tpl);
      d.style.setProperty('--pc', p.card); d.style.setProperty('--pi', p.ink); d.style.setProperty('--sh', V['--sh']);
      const host = d.querySelector('.ngl'), nm = d.querySelector('.ngl-n'), ne = nm.querySelector('.nm') || nm, text = textOf(ne), font = fontOf(ne); nm.style.color = V['--sky'];
      if (!SC.supported()) { host.style.backgroundImage = `url(${poster(tpl)})`; return; } d.classList.add('gl3');
      const dir = (o.data && o.data.lang === 'en') || document.documentElement.dir === 'ltr' ? -1 : 1; let t0 = 0;
      const th = W3.theme(tpl), O = window.WaadCore.OCC[(o.data || {}).occasion], solo = !!O && !O.pair; Promise.all([W3.prepare(th, solo), ready(font, text)]).then(() => { if (!host.isConnected) return; W3.create(host, { theme: th, names: () => W3.names(text, font, dir < 0), solo, ang: REST, still: true, tick(S, now, v) {
        if (d.classList.contains('go') && !t0) t0 = now; const u = t0 ? (now - t0) * (d.pace || 1) / 1000 : 0, rm = SC.RM(); v.frame = host.clientHeight < 640 && host.clientWidth < 340;
        if (rm) { S.cam = setAt(S, 0, v, dir, 0); S.nm = t0 ? 1 : 0; return; } openAt(S, u, v, dir);
      } }); });
    }
  });

  window.WaadManara = { patch, mount, setAt: (S, s, v, now, d) => setAt(S, s, v, 1, 0), openAt: (S, u, v) => openAt(S, u, v, 1), ensureCss, vars, poster, scene };
})();
