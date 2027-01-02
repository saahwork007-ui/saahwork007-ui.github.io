/* Waad — «sura»: a walk by night through the desert (sura3d.js). The eye starts a hand above the sand, climbs the back of a dune, and the
   land opens: lanterns are lit one after the other as far as a tent. Scrolling follows them past a caravan and a pool full of stars to the
   fire where the couple stand. A touch sends lanterns and a shooting star up. The words lie between lines like a horizon, the events
   follow one another down a trail of lights; straight on the scene or in cards (.boxed). Also the «dunerise» opening. */
(function () {
  'use strict';
  const SC = window.WaadScene, W3 = window.WaadSura3D, E = SC.ease, sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mixp = (a, b, t) => { const o = {}; for (const k in a) o[k] = SC.lerp(a[k], b[k] == null ? a[k] : b[k], t); return o; };
  const CSS = `
  .wi.wi.st-sura{overflow:clip;--sheen:color-mix(in srgb,var(--rim) 13%,transparent);--rim:var(--ln3,#D9A184);--hl:color-mix(in srgb,var(--rim) 55%,transparent);--glass:color-mix(in srgb,var(--card) 94%,transparent);--veil:color-mix(in srgb,var(--vl,var(--so)) 95%,transparent)}
  .st-sura .sr-stage{position:sticky;top:0;height:100vh;height:100lvh;margin-bottom:-100vh;margin-bottom:-100lvh;z-index:0;overflow:hidden;background:var(--bg) var(--poster) 50% 50%/cover no-repeat;pointer-events:none}
  /* the still picture behind the live one, for the moment before it is ready and for devices without WebGL */
  @media(min-aspect-ratio:11/20){.st-sura .sr-stage{background:var(--bg)}.st-sura .sr-stage:before{content:"";position:absolute;inset:0;margin:auto;aspect-ratio:1/2;background:var(--poster) 50% 50%/100% 100% no-repeat;-webkit-mask:linear-gradient(90deg,transparent,#000 14% 86%,transparent);mask:linear-gradient(90deg,transparent,#000 14% 86%,transparent)}}
  /* the same parts in cards: a pane of night air, dunes along its foot */
  .wi.wi.st-sura.boxed section:not(.sr-free)>.wrap,.wi.wi.st-sura.boxed .sr-ev{position:relative;width:calc(100% - 52px);box-sizing:border-box;max-width:440px;margin-inline:auto;padding:36px 24px 72px;border:1px solid var(--hl);border-radius:26px;overflow:hidden;background:linear-gradient(180deg,var(--sheen),transparent 34%),var(--glass);box-shadow:0 26px 44px -26px var(--shade)}
  .wi.wi.st-sura.boxed section:not(.sr-free)>.wrap:after,.st-sura.boxed .sr-ev:after{content:"";position:absolute;inset:auto 0 0;height:46px;background:var(--rim);opacity:.42;pointer-events:none;-webkit-mask:var(--dune) 50% 100%/100% 100% no-repeat;mask:var(--dune) 50% 100%/100% 100% no-repeat}
  .wi.wi.st-sura.boxed .lx-cd{gap:0;margin:16px 0 8px}
  .wi.wi.st-sura.boxed h2.sr-h{width:max-content;max-width:88%;box-sizing:border-box;margin:0 auto 12px;padding:6px 34px 12px;border-radius:99px;background:var(--glass);border:1px solid var(--hl)}
  .wi.wi.st-sura.boxed section.sr-free>.wrap{padding:0}
  .wi.wi.st-sura.boxed .sr-ev{margin-top:20px;padding:32px 24px 66px}.st-sura.boxed .sr-ev h3{font-family:var(--fs);font-weight:400;font-size:clamp(28px,8.4cqi,36px);margin:2px 0 6px}.st-sura.boxed .sr-lamp{margin:0 auto}
  .st-sura.boxed .sr-ev p{margin:4px 0}.st-sura.boxed .sr-ev p.m{color:var(--mu);font-size:14.5px}
  @container (min-width:1000px){
    W.st-sura.boxed section:not(.sr-free)>.wrap{max-width:860px;padding:56px 78px 84px}W.st-sura.boxed .sr-ic{width:132px;height:84px}
    W.st-sura.boxed [data-s=letter]>.wrap:has(.sr-ph){max-width:980px;display:grid;grid-template-columns:350px 1fr;gap:0 58px;align-items:center;padding:58px 58px 84px}W.st-sura.boxed [data-s=letter]>.wrap:has(.sr-ph)>.sr-ic{grid-column:1/-1}
    W.st-sura.boxed [data-s=events]>.wrap{max-width:1000px;align-items:stretch}W.st-sura.boxed [data-s=events]>.wrap>.sr-h{flex:0 0 auto;margin-inline:30%}
    W.st-sura.boxed [data-s=events]>.wrap>.sr-ev{flex:0 1 calc(50% - 26px);max-width:450px;min-width:0;margin-inline:0;padding:40px 40px 76px}
  }
  
  .st-sura .sr-stage canvas{opacity:0;transition:opacity .5s}.st-sura .sr-stage canvas[data-ready]{opacity:1}
  .st-sura>:not(.sr-stage,.mus,.wlang){position:relative;z-index:1}
  .wi.wi.st-sura section{padding:44px 0 30px;background:none}
  .wi.wi.st-sura h2.sc{font-family:var(--fs);font-weight:400;font-size:clamp(30px,9cqi,42px)}
  /* no boxes: the words lie straight on the scene, on a soft veil of its own colour that fades away above and below */
  .wi.wi.st-sura:not(.boxed) section>.wrap{position:relative;width:100%;max-width:none;box-sizing:border-box;margin:0;padding:72px max(28px,50% - 245px) 80px;border:0;border-radius:0;box-shadow:none;background:none}
  .st-sura .sr-veil{position:absolute;inset:0;background:var(--vl,var(--bg));opacity:0;z-index:2;pointer-events:none}
  .wi.wi.st-sura:not(.boxed) :is(section,.sr-end){text-shadow:0 0 12px var(--vl)}.wi.wi.st-sura:not(.boxed) :is(p.m,.lead,.lx-card p){color:var(--ink)}
  .st-sura .sr-ic{display:block;width:104px;height:66px;margin:0 auto 8px;color:var(--ac)}.st-sura .sr-ic svg{display:block;width:100%;height:100%;overflow:visible}
  .st-sura .sr-ic .w{color:var(--rim)}.st-sura .sr-ic .s{stroke-dasharray:1}
  .wi.st-sura .lx-card{border:0;background:none;box-shadow:none;padding:6px 0 0;margin:0}.wi.st-sura .lx-card .lx-notch{display:none}
  .wi.wi.st-sura .lx-card:has(>.lx-pill){margin-top:30px;padding-top:38px}
  .wi.wi.st-sura .b{border-radius:99px}
  /* hero and closing: the words stand in the opening of the arch, the names between them */
  .wi.wi.st-sura .st-hero,.wi.wi.st-sura .sr-end{--tg:0 0 4px var(--gl),0 0 12px var(--gl),0 0 22px var(--gl);position:relative;min-height:100svh;display:flex;flex-direction:column;justify-content:flex-start;align-items:center;padding:11svh 20px 0!important;box-sizing:border-box;background:none;text-align:center;touch-action:manipulation}
  .wi.in-frame.in-frame.st-sura .st-hero{min-height:590px;padding-top:58px!important}.wi.in-frame.st-sura :is(.sr-hl,.sr-end .sc,.lx-to){font-size:14.5px;line-height:1.4}
  .wi.wi.st-sura :is(.st-hero .lx-to,.sr-hl,.sr-dt,.sr-tap,.sr-end .sc,.sr-end .sr-at,.sr-end .by){color:var(--sky)!important;font-weight:500;text-shadow:var(--tg)}
  .st-sura .st-hero .lx-to{margin:0 0 2px;padding:0;background:none;border:0;box-shadow:none;font-size:16px}
  .st-sura .sr-hl,.wi.st-sura .sr-end .sc{margin:0;font-family:var(--fb);font-size:clamp(14.5px,2.1svh,18px);line-height:1.5;max-width:min(62cqi,17em);text-wrap:balance}
  .st-sura .names,.wi.st-sura .sr-end .nm{position:absolute;top:36svh;left:50%;translate:-50% -50%;width:60cqi;max-width:420px;font-family:var(--fs);font-size:clamp(34px,11cqi,66px);line-height:1.25;margin:0;color:var(--ac);transition:opacity .4s}
  .st-sura .names.sr-long{font-size:clamp(28px,8.5cqi,54px)}.st-sura .names.sr-xlong{font-size:clamp(24px,7cqi,46px)}
  .wi.in-frame.st-sura :is(.names,.sr-end .nm){top:212px}
  .st-sura .names i{font-style:normal;font-size:.5em;color:inherit;padding:0 .18em;vertical-align:.16em}
  /* once the live picture is up, the names are written in gold in the water; the written ones stay for readers */
  .wi.wi.st-sura.b3 :is(.names,.sr-end .nm){opacity:0!important}
  .st-sura .sr-dt,.wi.st-sura .sr-end .sr-at{position:absolute;top:49.5svh;inset-inline:0;margin:0 auto;max-width:12.5em;text-wrap:balance;font-size:18px;line-height:1.6}.st-sura .sr-dt b{font-weight:500}
  .wi.in-frame.st-sura :is(.sr-dt,.sr-end .sr-at){top:292px}
  /* the brightest part of the sky lies behind the date: a soft dusk with no edge under it */
  .st-sura :is(.sr-dt,.sr-hl,.sr-end .sr-at,.sr-end .sc){isolation:isolate}.st-sura :is(.sr-dt,.sr-hl,.sr-end .sr-at,.sr-end .sc):before{content:"";position:absolute;inset:-26px -34px;z-index:-1;background:radial-gradient(closest-side,var(--gs),transparent);pointer-events:none}.st-sura :is(.sr-hl,.sr-end .sc){position:relative}
  .st-sura .sr-tap{position:absolute;bottom:max(2.2svh,16px);left:50%;translate:-50% 0;display:flex;align-items:center;gap:8px;width:max-content;min-height:44px;padding:6px 20px;border:0;cursor:pointer;background:none;font:500 14.5px var(--fb)}
  .wi.in-frame.st-sura .sr-tap{bottom:8px}.st-sura .sr-tap svg{width:20px;height:20px;color:inherit}
  .st-sura .sr-gap{height:calc(170svh*var(--gp,1));touch-action:pan-y}.wi.in-frame.st-sura .sr-gap{height:calc(960px*var(--gp,1))}
  .st-sura .sr-ph{position:relative;margin:4px auto 30px;max-width:340px;padding:0;background:none}
  .st-sura .sr-ph img{display:block;width:100%;aspect-ratio:4/5;object-fit:cover;border-radius:170px 170px 14px 14px}
  .st-sura .sr-band{width:calc(100% - 44px);max-width:470px;margin:0 auto}.st-sura .sr-band .sr-ph{margin:0}
  /* countdown: the days as large as a moon over a line of dunes, the rest under it */
  .wi.wi.st-sura .lx-cd{display:grid;grid-template-columns:repeat(3,1fr);gap:0;max-width:340px;margin:10px auto 0}.wi.wi.st-sura .lx-cd em{display:none}
  .wi.wi.st-sura .lx-cd div{position:relative;display:flex;flex-direction:column;align-items:center;gap:0;max-width:none;min-width:0;padding:6px 0;border:0;border-radius:0;background:none;box-shadow:none;-webkit-mask:none}
  .wi.wi.st-sura .lx-cd b{font-family:var(--fs);font-weight:400;font-size:38px;line-height:1.25;color:var(--ink);font-variant-numeric:tabular-nums}.wi.wi.st-sura .lx-cd span{font-size:15px;color:var(--mu)}
  .wi.wi.st-sura .lx-cd div:first-child{grid-column:1/-1;padding:0 0 44px;margin-bottom:8px}.wi.wi.st-sura .lx-cd div:first-child b{font-size:clamp(84px,27cqi,132px);line-height:1.12;color:var(--ac)}.wi.wi.st-sura .lx-cd div:first-child span{font-size:19px;color:var(--ink)}
  .wi.wi.st-sura .lx-cd div:first-child:after{content:"";position:absolute;inset:auto -10% 0;height:34px;background:var(--rim);-webkit-mask:var(--ridge) 50%/100% 100% no-repeat;mask:var(--ridge) 50%/100% 100% no-repeat}
  .wi.wi.st-sura:not(.boxed) h2.sr-h{margin:0 0 30px}
  /* the events: a trail that winds down the page, a lantern at every stop */
  .st-sura .sr-lamp{display:block;width:44px;height:66px;color:var(--ac)}.st-sura .sr-lamp svg{display:block;width:100%;height:100%;overflow:visible}.st-sura .sr-lamp .f{color:var(--fl)}
  .wi.wi.st-sura:not(.boxed) .sr-ev{position:relative;width:100%;max-width:400px;box-sizing:border-box;margin:0 auto;padding:0 74px 46px 0;text-align:start}[dir=ltr].wi.wi.st-sura:not(.boxed) .sr-ev{padding:0 0 46px 74px}
  .st-sura:not(.boxed) .sr-lamp{position:absolute;inset-inline-start:4px;top:-6px}.st-sura:not(.boxed) .sr-ev:before{content:"";position:absolute;inset-inline-start:12px;top:70px;bottom:14px;width:28px;background:var(--rim);-webkit-mask:var(--trail) 50% 0/28px 72px repeat-y;mask:var(--trail) 50% 0/28px 72px repeat-y}
  .st-sura:not(.boxed) .sr-ev h3{font-family:var(--fs);font-weight:400;font-size:clamp(30px,9cqi,40px);line-height:1.3;margin:0 0 4px}
  .st-sura .sr-ev>.sti{display:none}
  .st-sura:not(.boxed) .sr-ev p{margin:3px 0}.wi.wi.st-sura:not(.boxed) .sr-ev p+div{justify-content:flex-start}.st-sura:not(.boxed) .sr-ev p.m{color:var(--mu);font-size:14.5px}
  /* photos: the next one opens like a rising moon */
  .st-sura .sr-gal{position:relative;width:min(76cqi,340px);aspect-ratio:4/5;margin:26px auto 30px;overflow:hidden;border-radius:16px;touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none}
  .st-sura .sr-gal figure{position:absolute;inset:0;margin:0;clip-path:circle(calc((1 - var(--q))*76%) at 50% calc(50% + var(--q)*42%));visibility:var(--v);transition:clip-path .9s cubic-bezier(.6,.05,.2,1),visibility 0s var(--vd,0s);pointer-events:none}
  .st-sura .sr-gal.drag figure{transition:none}
  .st-sura .sr-gal img{display:block;width:100%;height:100%;object-fit:cover;pointer-events:none}
  .st-sura .sr-nav{position:relative;display:flex;justify-content:center;align-items:center;gap:14px;direction:ltr;z-index:30}
  .st-sura .sr-nav button{width:48px;height:48px;border:1px solid var(--hl);border-radius:50%;background:var(--card);color:var(--ink);cursor:pointer;display:grid;place-items:center}
  .st-sura .sr-nav button[disabled]{opacity:.4;cursor:default}
  .st-sura .sr-nav svg{width:20px;height:20px}.st-sura .sr-nav span{min-width:64px;text-align:center;color:var(--ink);font-size:15px}
  /* closing */
  .wi.wi.st-sura .sr-end{margin-top:calc(112svh*var(--gp,1))}
  .wi.in-frame.in-frame.st-sura .sr-end{min-height:588px;margin-top:calc(640px*var(--gp,1));padding-top:72px!important}
  .wi.st-sura .sr-end .wrap{padding:0;position:static}
  .wi.st-sura .sr-end .by{position:absolute;bottom:max(2.6svh,20px);left:50%;translate:-50% 0;width:max-content;margin:0;font-size:13px}.wi.st-sura .sr-end .by a{color:inherit}
  .wi.in-frame.st-sura .sr-end .by{bottom:14px}
  @media(prefers-reduced-motion:no-preference){.st-sura .sr-tap svg{animation:srTap 3.4s ease-in-out infinite}
    .wi.wi.st-sura .sr-ic.rv{opacity:1;transform:none}.st-sura .sr-ic .s{transition:stroke-dashoffset 1.6s cubic-bezier(.5,.1,.3,1) .15s}.st-sura .sr-ic.rv:not(.rv-in) .s{stroke-dashoffset:1}.st-sura .sr-ic :is(.h,.bn){transition:opacity .9s 1.1s,transform 1.1s 1.1s;transform-origin:52px 24px}.st-sura .sr-ic.rv:not(.rv-in) :is(.h,.bn){opacity:0}.st-sura .sr-ic.rv:not(.rv-in) .h{transform:scale(.3)}}
  @media(prefers-reduced-motion:reduce){.st-sura .sr-gal figure{transition:none}}
  @keyframes srTap{50%{transform:translateY(-3px)}}
  .wi.wi.st-sura #rsvp form{width:100%;box-sizing:border-box}
  .wi.wi.st-sura #rsvp form :is(button,input,select),.wi.wi.st-sura .wf :is(button,input){min-height:46px}.st-sura .sr-boat{display:flex;align-items:center;justify-content:center;gap:10px;margin:14px 0 0;color:var(--ac);font-size:15.5px}.st-sura .sr-boat .sr-lamp{position:static;width:26px;height:39px;flex:none}
  @media(max-aspect-ratio:1/2){.wi.wi.wi.st-sura:not(.in-frame) :is(.st-hero,.sr-end){padding-top:clamp(70px,13.4svh,130px)!important}}
  @media(orientation:landscape) and (min-height:521px){.wi.wi.wi.st-sura:not(.in-frame) :is(.st-hero,.sr-end){padding-top:9.5svh!important}.wi.wi.wi.st-sura:not(.in-frame) :is(.sr-hl,.sr-end .sc){max-width:min(46svh,21em)}.wi.wi.wi.st-sura:not(.in-frame) :is(.sr-dt,.sr-end .sr-at){max-width:44svh}}
  @media(orientation:landscape) and (max-height:520px){.wi.wi.wi.st-sura:not(.in-frame) :is(.sr-hl,.sr-dt,.sr-end .sc,.sr-end .sr-at,.lx-to){font-size:12.5px;line-height:1.35;max-width:48svh;margin-bottom:0}.wi.wi.wi.st-sura:not(.in-frame) .sr-tap{display:none}.wi.wi.wi.st-sura:not(.in-frame) .names{font-size:30px}}
  @container (min-width:1000px){
    W.st-sura .lx-to{font-size:20px}W.st-sura :is(.sr-hl,.sr-dt,.sr-end .sr-at,.sr-end .sc){font-size:clamp(18px,2.5svh,28px)}
    W.st-sura:not(.boxed) section[data-s]>.wrap{max-width:900px;padding-inline:80px}W.st-sura:not(.boxed) .sr-ic{width:132px;height:84px}
    W.st-sura .lx-cd{max-width:440px}
    W.st-sura [data-s=rsvp] .lx-card{padding:0}
    W.st-sura:not(.boxed) [data-s=letter]>.wrap:has(.sr-ph){display:grid;grid-template-columns:320px minmax(0,1fr);gap:0 54px;align-items:center}W.st-sura:not(.boxed) [data-s=letter]>.wrap:has(.sr-ph)>.sr-ic{grid-column:1/-1}
    W.st-sura [data-s=faq]>.wrap>.sr-ic{grid-column:1/-1}W.st-sura .sr-ph{margin:0}W.st-sura .sr-band{max-width:470px}
    W.st-sura .sr-gal{width:320px}
  }`.replace(/\bW(?=\.)/g, '.wi.wi.wi');
  let done = false;
  function ensureCss() { if (done) return; done = true; const s = document.createElement('style'); s.id = 'waad-sura-css'; s.textContent = CSS; document.head.appendChild(s); }
  const poster = (tpl, small) => `img/art/sura${tpl.va ? '-' + tpl.va : ''}${small ? '-t' : ''}.webp`;
  const svg = (w, h, x) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}' preserveAspectRatio='none'>${x}</svg>`)}")`;
  const DUNE = svg(400, 46, "<path d='M0 34C60 30 110 6 168 8c30 1 40 20 82 20 50 0 96-22 150-14V46H0Z' opacity='.55'/><path d='M0 44C80 44 150 26 216 26c50 0 70 14 184 8V46H0Z'/>"), RIDGE = svg(400, 34, "<g fill='none' stroke='#000' stroke-width='1.6'><path d='M0 30C70 30 120 4 178 5c34 1 44 21 92 21 46 0 80-10 130-9'/><path d='M178 5c-10 8-14 16-34 25' opacity='.6'/><path d='M60 33C130 33 200 30 260 26' opacity='.5'/></g>"), TRAIL = svg(28, 72, "<path d='M14 0C26 18 26 24 14 36S2 54 14 72' fill='none' stroke='#000' stroke-width='2.4' stroke-linecap='round' stroke-dasharray='.1 7.6'/>");
  function vars(tpl) { const k = !tpl.day, L = tpl.lux || {}; return { '--poster': `url(${poster(tpl)})`, '--dune': DUNE, '--ridge': RIDGE, '--trail': TRAIL, '--fl': L.flame || '#FFC46B', '--ln3': L.line || '#D2A45C', '--shade': 'rgba(4,6,24,.7)', '--sky': L.sky || '#FFF6E6', '--sh': '0 1px 16px rgba(6,8,34,.8),0 0 3px rgba(6,8,34,.5)', '--gs': L.gs || 'rgba(10,12,44,.60)', '--gl': L.gl || 'rgba(8,10,38,.9)', '--vl': L.veil || tpl.p.bg }; }

  // dunes under a crescent, drawn in one line; and the lantern of the trail
  const emblem = `<i class="sr-ic" data-rv aria-hidden="true"><svg viewBox="0 0 104 66" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path class="s" pathLength="1" d="M4 56C20 55 32 36 48 36c10 0 12 12 24 13 11 1 18-6 28-4"/><path class="s" pathLength="1" d="M48 36c-3 6-4 12-12 20"/><path class="w s" pathLength="1" d="M22 62c22 0 40-3 62-7"/><g class="h"><path d="M57 10a11 11 0 1 0 5 17 9.500 9.500 0 0 1-5-17Z" fill="currentColor" stroke="none"/><path d="M76 14v5M73.500 16.500h5M30 12v4M28 14h4M88 28v3M86.500 29.500h3"/></g></svg></i>`.replace(/(\.\d)00/g, '$1');
  const lamp = `<i class="sr-lamp" aria-hidden="true"><svg viewBox="0 0 44 66" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="22" cy="5" r="3.200"/><path d="M22 8v4M12 22c1-6 5-9 10-10 5 1 9 4 10 10ZM12 22v28M32 22v28M9 50h26l3 6H6ZM18 22v28M26 22v28"/><path class="f" d="M22 30c4 5 4 7 4 9a4 4 0 0 1-8 0c0-2 0-4 4-9Z" fill="currentColor" stroke="none"/></svg></i>`.replace(/(\.\d)00/g, '$1');

  function patch(S, c) {
    const { tpl, d, g, esc, nl, fmt, NM, events, photos, cover, T, h } = c;
    if (tpl.st !== 'sura') return;
    ensureCss();
    const { nwords, evBtns, pair, day, where } = h;
    const print = (src, alt) => `<div class="sr-ph" data-rv><img src="${esc(src)}" alt="${alt}" loading="lazy"></div>`;
    const ar = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;
    Object.keys(S).forEach(n => { if (typeof S[n] === 'string' && !/hero|letter|events|band|story|gallery|closing/.test(n)) S[n] = S[n].replace('<div class="wrap">', `<div class="wrap">${emblem}`); });
    if (S.countdown) S.countdown = S.countdown.replace('العدّ التنازلي<', 'باقي على ليلتنا<');
    const last = events.slice().sort((a, b) => String(a.date || '').localeCompare(String(b.date || ''))).pop() || {}, lt = last.date ? fmt(last.date, last.time, d.months) : null;
    const len = String(d.bride || '').length + (pair ? String(d.groom || '').length : 0), size = len > 24 ? ' sr-xlong' : len > 13 ? ' sr-long' : '';
    S.hero = `<header class="lx-hero st-hero" data-pair="${pair ? 1 : 0}">${g ? `<div class="lx-to" data-rv>إلى ${esc(g.name)}</div>` : ''}<p class="sr-hl" data-rv>${esc(d.headline || 'ندعوكم لحضور حفل زفافنا')}</p>
      <div class="names${size}" data-rv role="heading" aria-level="1">${nwords(d, NM, esc, pair ? '&amp;' : '')}</div>${day ? `<p class="sr-dt" data-rv="2"><b>${esc(day.day)}، ${esc(day.greg)}</b>${where ? `<br>${esc(where)}` : ''}</p>` : ''}<button class="sr-tap" type="button">${ar('M12 3v3M7 10c0-3 2-4 5-4s5 1 5 4l-1 8H8ZM9 21h6M12 11c1 2 1.500 2.500 1.500 3.500a1.500 1.500 0 0 1-3 0c0-1 .5-1.500 1.500-3.500Z'.replace(/\.500/g, '.5'))}<span>أطلقوا فانوسًا</span></button></header>`;
    S.letter = `<section><div class="wrap">${emblem}${cover ? print(cover, pair ? 'صورة العروسين' : 'صورة') : ''}<div><h2 class="sc" data-rv>${T('letter', esc(d.greeting || 'أحبّاءنا الأعزاء'))}</h2>${d.hosts || d.intro ? `<p class="lead" data-rv="1">${esc(d.hosts || '')} ${esc(d.intro || '')}</p>` : ''}${d.welcome ? `<p class="lead" data-rv="2" data-read>${nl(d.welcome)}</p>` : ''}</div></div></section>`;
    if (events.length) S.events = `<section class="sr-free"><div class="wrap"><h2 class="sc sr-h" data-rv>${T('events', 'المناسبات')}</h2>${events.map((e, i) => { const x = fmt(e.date, e.time, d.months); return `<article class="sr-ev" data-rv="${i % 2}">${lamp}<h3>${esc(e.name)}</h3><p>${esc(x.day)}، ${esc(x.greg)}</p><p class="m">${esc(x.hijri)}</p><p>الساعة ${esc(x.time)}</p><p><b>${esc(e.venue)}</b></p>${e.address ? `<p class="m">${esc(e.address)}</p>` : ''}${evBtns(e)}</article>`; }).join('')}</div></section>`;
    const verse = d.showVerse && d.verse;
    S.band1 = verse ? `<section><div class="wrap">${emblem}<p class="lead" data-rv style="font-family:'Amiri',serif;margin:0 auto">﴿ ${esc(d.verse)} ﴾</p></div></section>` : photos[1] ? `<section class="sr-free"><div class="sr-band">${print(photos[1], 'صورة')}</div></section>` : '';
    S.band2 = '';
    if (d.story) S.story = `<section><div class="wrap">${emblem}<h2 class="sc" data-rv>${T('story', 'ومن هنا تبدأ حكايتنا')}</h2><p class="lead" data-read>${esc(d.story).replace(/\n/g, '<br>')}</p></div></section>`;
    const gp = photos.slice(verse ? 1 : 2), N = gp.length;
    S.gallery = N ? `<section><div class="wrap sr-pan">${emblem}<h2 class="sc" data-rv>${T('gallery', 'من قصتنا')}</h2><div class="sr-gal" role="group" aria-label="صور">${gp.map((u, i) => `<figure style="--q:${i ? 1 : 0};z-index:${i + 1}"${i ? ' aria-hidden="true"' : ''}><img src="${esc(u)}" alt="صورة ${i + 1}" loading="lazy" draggable="false"></figure>`).join('')}</div>${N > 1 ? `<div class="sr-nav"><button type="button" data-go="-1" aria-label="السابق">${ar('M15 5l-7 7 7 7')}</button><span aria-live="polite" dir="ltr">1 / ${N}</span><button type="button" data-go="1" aria-label="التالي">${ar('M9 5l7 7-7 7')}</button></div>` : ''}</div></section>` : '';
    S.closing = `<footer class="lx-close sr-end"><div class="wrap"><p class="sc" data-rv>${esc(d.closing || 'نتمنى أن نراكم')}</p><p class="nm" data-rv="1">${NM(d, ' و', esc)}</p>${lt ? `<p class="sr-at" data-rv="2">${esc(lt.day)}، ${esc(lt.greg)}<br><span>الساعة ${esc(lt.time)}</span></p>` : ''}</div><p class="by">صُنعت بحب مع <b>وعد</b></p></footer>`;
    // the open stretches, the last one first: to the tie, past the cloth, to the couple. A missing section hands its place on
    const gap = (keys, n) => { const k = keys.find(k => typeof S[k] === 'string' && S[k]); if (k) S[k] = S[k].replace(/^<(section|footer)([^>]*)>/, (m, t, a) => `<div class="sr-gap" data-sea="${n}" aria-hidden="true"></div>${m}`); };
    gap(['gallery', 'wishes', 'rsvp', 'closing'], 3); gap(['band1', 'story', 'gallery', 'rsvp', 'closing'], 2); gap(['countdown', 'events', 'timeline', 'band1', 'story', 'gallery', 'rsvp', 'closing'], 1);
  }

  const HV = .42, FAR = 9.1, hvOf = a => a > 1.05 ? .335 : Math.max(.36, 1.80 / (9.4 * a)), Zs = [3, -8.5, -17, -25];
  // the places of the camera: 0 before the gate, 1 on the trail with the caravan, 2 by the pool, 3 at the fire, 4 before the tent, under the sky
  function places(v) {
    const a = v.asp, wide = a > 1.05, hv = hvOf(a), sy = .28 - (W3.NY - W3.EY) / (FAR * hv), P = (x, y, z, yaw, pitch, hv, sy) => ({ x, y, z, yaw, pitch, hv, sx: 0, sy });
    return [P(0, W3.EY, .55 + FAR, 0, 0, hv, sy), P(-.1, 1.75, -.8, wide ? .30 : .36, -.05, HV, -.10), P(.3, 1.65, -8.2, wide ? -.46 : -.56, .03, HV, -.14), P(wide ? 1.1 : 1.62, W3.HG + 1.62, W3.ZG + 9.2, .03, .15, HV, -.12), P(0, W3.HG + W3.EY, W3.ZN + FAR, 0, 0, hv, sy)];
  }
  // everything that depends on how far the story has come (s = 0..4)
  function setAt(S, s, v, dir) {
    const L = places(v), i = Math.min(3, Math.floor(s)), k = SC.lerp(s - i, E(s, i, i + 1), .75), cam = mixp(L[i], L[i + 1], k), w = Math.sin(Math.PI * SC.clamp(s - i, 0, 1));
    if (i < 3) cam.x += W3.px(cam.z) * sm(1, -4, cam.z) * (1 - (i === 2 ? k : 0)) * .8; cam.y += (i ? .15 : .4) * w; cam.y = Math.max(cam.y, W3.land(cam.x, cam.z) + 1.1); if (dir < 0) cam.sx *= -1;
    S.nm = s > 2 ? E(s, 3.74, 3.98) : 1 - E(s, .03, .2); S.day = s / 4; S.lz = SC.lerp(-19, -27, E(s, .1, 1.6)); S.sky = E(s, 3.2, 3.9); S.wind = 1; S.st = [0, 0, 0, 0]; return cam;
  }

  const fontOf = wi => (getComputedStyle(wi).getPropertyValue('--fs') || '').split(',')[0].replace(/["']/g, '').trim() || 'El Messiri';
  const ready = (font, text) => Promise.race([Promise.all([document.fonts.load(`40px "${font}"`, text || 'وعد'), document.fonts.load('600 40px "Cormorant Garamond"', '&')]), new Promise(r => setTimeout(r, 1800))]).catch(() => {});
  const textOf = e => (e ? e.textContent : '').replace(/\s+/g, ' ').replace(/ ?& ?/, ' & ').trim();

  function mount(wi, frame, tpl, scroller) {
    if (tpl.st !== 'sura') return;
    Object.entries(vars(tpl)).forEach(([k, v]) => wi.style.setProperty(k, v));
    const stage = document.createElement('div'); stage.className = 'sr-stage'; wi.prepend(stage); const veil = document.createElement('div'); veil.className = 'sr-veil';
    if (frame) { const x = scroller.clientHeight || 588; stage.style.height = x + 'px'; stage.style.marginBottom = -x + 'px'; }
    const dir = wi.dir === 'ltr' ? -1 : 1, rm = SC.RM(), gaps = [...wi.querySelectorAll('.sr-gap')], end = wi.querySelector('.sr-end'), hero = wi.querySelector('.st-hero');
    let last = null, was = 0, vh = 0, s = 0, sc = null, hold = 0, turn = 0, to = 0, mine = 0, met = 0, seen = false; const guest = { on: false };
    // the first scroll already leads through the arch; every open stretch then takes the way on
    const story = ft => { let x = .30 * SC.clamp((ft - wi.getBoundingClientRect().top) / Math.max(1, vh * 1.25), 0, 1); const step = (to, p) => { x += (to - x) * SC.clamp(p, 0, 1); }; gaps.forEach(g => { const r = g.getBoundingClientRect(); step(+g.dataset.sea, (vh * .80 - (r.top - ft)) / (r.height * .74)); }); if (end) step(4, (vh * 1.5 - (end.getBoundingClientRect().top - ft)) / (vh * 1.36)); return x; };
    const open = [hero, ...gaps, end].filter(Boolean), words = ft => { let c = 0; open.forEach(g => { const r = g.getBoundingClientRect(); c += Math.max(0, Math.min(r.bottom - ft, vh) - Math.max(r.top - ft, 0)) / vh; }); return 1 - E(c, .3, .8); };
    gallery(wi, dir); const text = textOf(wi.querySelector('.names')), font = fontOf(wi), most = wi.classList.contains('boxed') ? .28 : tpl.dark ? .60 : .70;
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
    // a touch sends lanterns and a shooting star up; a sideways drag looks round, and the view comes back by itself
    const wake = () => { if (!sc || !sc.state || rm) return; sc.state.joy(); if (sc.touch) sc.touch(); }, look = x => { if (!sc || !sc.state || rm) return; if (!hold) sc.state.gust = .8; to = SC.clamp(x, -1, 1); hold = performance.now() + 1800; if (sc.touch) sc.touch(); };
    [hero, end, ...gaps].forEach(el => { if (!el) return; let p = null;
      el.addEventListener('pointerdown', e => { if (!e.target.closest('a,button')) p = { x: e.clientX, y: e.clientY, side: false, t: to }; });
      el.addEventListener('pointermove', e => { if (!p) return; const dx = Math.abs(e.clientX - p.x), dy = Math.abs(e.clientY - p.y); if (!p.side) { if (dy > 10 && dy > dx) { p = null; return; } if (dx < 8) return; p.side = true; try { el.setPointerCapture(e.pointerId); } catch (x) {} } look(p.t + (e.clientX - p.x) / stage.clientWidth * 2.2); });
      el.addEventListener('pointerup', e => { if (p && !p.side) wake(); p = null; }); el.addEventListener('pointercancel', () => { p = null; });
    });
    // the button and the arrow keys do the same
    const tap = hero && hero.querySelector('.sr-tap');
    if (tap) { tap.addEventListener('click', wake); tap.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); look(to + (e.key === 'ArrowLeft' ? -.4 : .4)); } }); }
    replies(wi, guest);
  }

  // an accepted reply lights a lantern by the fire. The state is read from the form that the invitation itself fills
  const BOAT = lamp;
  function replies(wi, guest) {
    const form = wi.querySelector('#rsvp form'), done = form && form.querySelector('.done'); if (!done) return;
    const show = () => { const b = form.querySelector('[data-att="yes"]'), yes = !done.hidden && !!b && b.getAttribute('aria-pressed') === 'true', box = form.querySelector('.sr-boat'); guest.on = yes; if (!yes) { if (box) box.remove(); return; } if (box) return; const n = document.createElement('p'); n.className = 'sr-boat'; n.setAttribute('role', 'status'); n.innerHTML = BOAT + '<span>أُضيء فانوسكم على الدرب</span>'; done.after(n); };
    show(); new MutationObserver(show).observe(done, { childList: true, attributes: true, attributeFilter: ['hidden'] });
  }

  // the photos: swipe or use the buttons
  function gallery(wi, dir) {
    wi.querySelectorAll('.sr-gal').forEach(el => {
      const F = [...el.children], nav = el.nextElementSibling, n = F.length, has = nav && nav.matches('.sr-nav'); let i = 0, x0 = null, dx = 0;
      const lay = f => F.forEach((e, j) => { const o = j - i + f, a = Math.min(3, Math.abs(o)); e.style.setProperty('--q', SC.clamp(o, 0, 1).toFixed(3)); e.style.setProperty('--v', a <= 1.02 ? 'visible' : 'hidden'); e.style.setProperty('--vd', a <= 1.02 ? '0s' : '.9s'); e.style.zIndex = j + 1; });
      const show = k => { i = SC.clamp(k, 0, n - 1); lay(0); F.forEach((e, j) => e.toggleAttribute('aria-hidden', j !== i)); if (has) { nav.children[1].textContent = `${i + 1} / ${n}`; nav.children[dir > 0 ? 2 : 0].disabled = !i; nav.children[dir > 0 ? 0 : 2].disabled = i === n - 1; } };
      if (has) nav.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) show(i - b.dataset.go * dir); }); // in Arabic the next one waits on the left
      el.addEventListener('pointerdown', e => { x0 = e.clientX; dx = 0; el.classList.add('drag'); });
      el.addEventListener('pointermove', e => { if (x0 == null) return; dx = e.clientX - x0; lay(-dx * dir / el.clientWidth); });
      const upp = e => { if (x0 == null) return; x0 = null; el.classList.remove('drag'); if (e.type === 'pointerup' && Math.abs(dx) < 6) return show(i === n - 1 ? 0 : i + 1); show(Math.abs(dx) > 36 ? i + Math.sign(dx) * dir : i); };
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => el.addEventListener(t, upp)); show(0);
    });
  }

  // the «dunerise» opening
  const OPEN_CSS = `.op-dunerise .hgl{position:absolute;inset:0;background-position:center;background-size:cover}
  .op-dunerise .hgl-n{position:absolute;inset:11% 0 auto;text-align:center;font-size:clamp(38px,12vw,64px);line-height:1.3;z-index:2;text-shadow:var(--sh)}.op-dunerise .hgl-n small{display:block;font-size:.4em}.op-dunerise.gl3 .hgl-n{width:1px;height:1px;overflow:hidden;clip-path:inset(50%);inset:0}
  .op-dunerise>.to{top:12%!important}.op-dunerise>.hint{bottom:9%}
  .op-dunerise>.to,.op-dunerise>.hint{width:max-content;max-width:84%;inset-inline:0;margin-inline:auto;padding:7px 20px;border-radius:99px;background:var(--pc);color:var(--pi)!important;box-shadow:0 10px 16px -10px rgba(20,10,50,.6)}
  @media(max-height:520px){.op-dunerise>.to{top:3%}.op-dunerise>.hint{bottom:3%}}`;
  // u seconds after the touch: a hand above the sand, up the back of the dune, over the crest; then the lanterns catch one after the
  // other as far as the tent, a star falls, and the names are left in gold
  function openAt(S, u, v, dir) {
    const hero = setAt(S, 0, v, dir), k = E(u, .15, 4.7), up = sm(2.0, 4.6, u), z = SC.lerp(20.6, hero.z, k), x = .5 * Math.sin(Math.PI * k) * dir, low = W3.land(x, z) + .30 + .4 * sm(.2, 2.4, u);
    S.cam = mixp({ x, y: 0, z, yaw: .10 * dir, pitch: -.05, hv: .46, sx: 0, sy: .02 }, hero, up); S.cam.z = z; S.cam.x = x; S.cam.y = Math.max(SC.lerp(low, hero.y, sm(3.4, 4.9, u)), low); S.cam.pitch += .16 * Math.sin(Math.PI * sm(2.2, 4.8, u));
    S.lz = SC.lerp(6, -27, sm(3.5, 6.4, u)); S.wind = 1 + 1.6 * (1 - sm(1, 4, u)); S.focus = SC.lerp(2.2, 9.1, sm(1.5, 3.6, u)); S.nm = SC.clamp((u - 5.4) / 2, 0, 1); const f = SC.clamp((u - 4.9) / 1.3, 0, 1); S.st = [.42, .98, f, Math.sin(Math.PI * f)]; if (u > 7.1 && !S.was) { S.was = 1; S.joy(); }
  }
  const scene = (p, o) => ({
    wait: SC.RM() ? 50 : SC.supported() ? 8000 : 700,
    html: `<div class="hgl"></div><div class="hgl-n">${o.nm}<small>${o.date || ''}</small></div>`,
    after(d) {
      if (!document.getElementById('waad-dunerise-css')) { const s = document.createElement('style'); s.id = 'waad-dunerise-css'; s.textContent = OPEN_CSS; document.head.appendChild(s); }
      const own = o.tpl && o.tpl.lux && o.tpl.lux.sea, tpl = own ? o.tpl : window.WaadTemplates.resolve(o.tpl && o.tpl.dark ? 'suramoon' : 'sura', [], null), V = vars(tpl);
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

  window.WaadSura = { patch, mount, setAt: (S, s, v, now, d) => setAt(S, s, v, 1), openAt: (S, u, v) => openAt(S, u, v, 1), ensureCss, vars, poster, scene };
})();
