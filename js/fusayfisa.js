/* Waad — «fusayfisa»: a house that puts itself together (fusayfisa3d.js). Glazed tiles hang in the air, a touch sends every one to its
   place round a golden star that carries the names; scrolling opens the star and leads through it into a courtyard whose floor is laid
   before the guest, past the fountain and the orange trees, to the iwan where the couple stand. The words are set in the same tiles:
   the days in an eight-pointed star, the events on star inlays, the photos open like one. Straight on the scene or in cards (.boxed).
   Also the «tilegather» opening. */
(function () {
  'use strict';
  const SC = window.WaadScene, W3 = window.WaadFusayfisa3D, E = SC.ease, sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mixp = (a, b, t) => { const o = {}; for (const k in a) o[k] = SC.lerp(a[k], b[k] == null ? a[k] : b[k], t); return o; };
  const CSS = `
  .wi.wi.st-fusayfisa{overflow:clip;--sheen:color-mix(in srgb,var(--rim) 13%,transparent);--rim:var(--ln3,#D9A184);--hl:color-mix(in srgb,var(--rim) 55%,transparent);--glass:color-mix(in srgb,var(--card) 94%,transparent);--veil:color-mix(in srgb,var(--vl,var(--so)) 95%,transparent)}
  .st-fusayfisa .fs-stage{position:sticky;top:0;height:100vh;height:100lvh;margin-bottom:-100vh;margin-bottom:-100lvh;z-index:0;overflow:hidden;background:var(--bg) var(--poster) 50% 50%/cover no-repeat;pointer-events:none}
  /* the still picture behind the live one, for the moment before it is ready and for devices without WebGL */
  @media(min-aspect-ratio:11/20){.st-fusayfisa .fs-stage{background:var(--bg)}.st-fusayfisa .fs-stage:before{content:"";position:absolute;inset:0;margin:auto;aspect-ratio:1/2;background:var(--poster) 50% 50%/100% 100% no-repeat;-webkit-mask:linear-gradient(90deg,transparent,#000 14% 86%,transparent);mask:linear-gradient(90deg,transparent,#000 14% 86%,transparent)}}
  /* the same parts in cards: a slab of ivory glaze in a golden line, a star in every corner */
  .wi.wi.st-fusayfisa.boxed section:not(.fs-free)>.wrap,.wi.wi.st-fusayfisa.boxed .fs-ev{position:relative;width:calc(100% - 52px);box-sizing:border-box;max-width:440px;margin-inline:auto;padding:46px 28px 48px;border-radius:6px;background:var(--glass);box-shadow:inset 0 1px 0 var(--sheen),0 26px 44px -26px var(--shade),0 1px 3px var(--shade)}
  .wi.wi.st-fusayfisa.boxed section:not(.fs-free)>.wrap:before,.st-fusayfisa.boxed .fs-ev:before{content:"";position:absolute;inset:14px;border:1.5px solid var(--hl);pointer-events:none}
  .wi.wi.st-fusayfisa.boxed section:not(.fs-free)>.wrap:after,.st-fusayfisa.boxed .fs-ev:after{content:"";position:absolute;inset:2px;background:var(--ac);pointer-events:none;-webkit-mask:var(--star) 0 0/26px 26px no-repeat,var(--star) 100% 0/26px 26px no-repeat,var(--star) 0 100%/26px 26px no-repeat,var(--star) 100% 100%/26px 26px no-repeat;mask:var(--star) 0 0/26px 26px no-repeat,var(--star) 100% 0/26px 26px no-repeat,var(--star) 0 100%/26px 26px no-repeat,var(--star) 100% 100%/26px 26px no-repeat}
  .wi.wi.st-fusayfisa.boxed .lx-cd{gap:0;margin:16px 0 8px}
  .wi.wi.st-fusayfisa.boxed h2.fs-h{width:max-content;max-width:88%;box-sizing:border-box;margin:0 auto 12px;padding:8px 36px 12px;border-radius:6px;background:var(--glass);box-shadow:0 0 0 1.5px var(--hl)}
  .wi.wi.st-fusayfisa.boxed section.fs-free>.wrap{padding:0}
  .wi.wi.st-fusayfisa.boxed .fs-ev{margin-top:20px;padding:40px 28px 42px}.st-fusayfisa.boxed .fs-ev h3{font-family:var(--fs);font-weight:400;font-size:clamp(28px,8.4cqi,36px);margin:8px 0 6px}.st-fusayfisa.boxed .fs-lamp{margin:0 auto}
  .st-fusayfisa.boxed .fs-ev p{margin:4px 0}.st-fusayfisa.boxed .fs-ev p.m{color:var(--mu);font-size:14.5px}
  @container (min-width:1000px){
    W.st-fusayfisa.boxed section:not(.fs-free)>.wrap{max-width:860px;padding:62px 82px 64px}W.st-fusayfisa.boxed .fs-ic{width:132px;height:84px}
    W.st-fusayfisa.boxed [data-s=letter]>.wrap:has(.fs-ph){max-width:980px;display:grid;grid-template-columns:350px 1fr;gap:0 58px;align-items:center;padding:62px}W.st-fusayfisa.boxed [data-s=letter]>.wrap:has(.fs-ph)>.fs-ic{grid-column:1/-1}
    W.st-fusayfisa.boxed [data-s=events]>.wrap{max-width:1000px;align-items:stretch}W.st-fusayfisa.boxed [data-s=events]>.wrap>.fs-h{flex:0 0 auto;margin-inline:30%}
    W.st-fusayfisa.boxed [data-s=events]>.wrap>.fs-ev{flex:0 1 calc(50% - 26px);max-width:450px;min-width:0;margin-inline:0;padding:46px 44px 48px}
  }
  
  .st-fusayfisa .fs-stage canvas{opacity:0;transition:opacity .5s}.st-fusayfisa .fs-stage canvas[data-ready]{opacity:1}
  .st-fusayfisa>:not(.fs-stage,.mus,.wlang){position:relative;z-index:1}
  .wi.wi.st-fusayfisa section{padding:44px 0 30px;background:none}
  .wi.wi.st-fusayfisa h2.sc{font-family:var(--fs);font-weight:400;font-size:clamp(30px,9cqi,42px)}
  /* no boxes: the words lie straight on the scene, on a soft veil of its own colour that fades away above and below */
  .wi.wi.st-fusayfisa:not(.boxed) section>.wrap{position:relative;width:100%;max-width:none;box-sizing:border-box;margin:0;padding:72px max(28px,50% - 245px) 80px;border:0;border-radius:0;box-shadow:none;background:none}
  .st-fusayfisa .fs-veil{position:absolute;inset:0;background:var(--vl,var(--bg));opacity:0;z-index:2;pointer-events:none}
  .wi.wi.st-fusayfisa:not(.boxed) :is(section,.fs-end){text-shadow:0 0 12px var(--vl)}.wi.wi.st-fusayfisa:not(.boxed) :is(p.m,.lead,.lx-card p){color:var(--ink)}
  .st-fusayfisa .fs-ic{display:block;width:104px;height:66px;margin:0 auto 8px;color:var(--ac)}.st-fusayfisa .fs-ic svg{display:block;width:100%;height:100%;overflow:visible}
  .st-fusayfisa .fs-ic .w{color:var(--rim)}.st-fusayfisa .fs-ic .s{stroke-dasharray:1}
  .wi.st-fusayfisa .lx-card{border:0;background:none;box-shadow:none;padding:6px 0 0;margin:0}.wi.st-fusayfisa .lx-card .lx-notch{display:none}
  .wi.wi.st-fusayfisa .lx-card:has(>.lx-pill){margin-top:30px;padding-top:38px}
  .wi.wi.st-fusayfisa .b{border-radius:5px}
  /* hero and closing: the words stand in the opening of the arch, the names between them */
  .wi.wi.st-fusayfisa .st-hero,.wi.wi.st-fusayfisa .fs-end{--tg:0 0 4px var(--gl),0 0 12px var(--gl),0 0 22px var(--gl);position:relative;min-height:100svh;display:flex;flex-direction:column;justify-content:flex-start;align-items:center;padding:11svh 20px 0!important;box-sizing:border-box;background:none;text-align:center;touch-action:manipulation}
  .wi.in-frame.in-frame.st-fusayfisa .st-hero{min-height:590px;padding-top:58px!important}.wi.in-frame.st-fusayfisa :is(.fs-hl,.fs-end .sc,.lx-to){font-size:14.5px;line-height:1.4}
  .wi.wi.st-fusayfisa :is(.st-hero .lx-to,.fs-hl,.fs-dt,.fs-tap,.fs-end .sc,.fs-end .fs-at,.fs-end .by){color:var(--sky)!important;font-weight:500;text-shadow:var(--tg)}
  .st-fusayfisa .st-hero .lx-to{margin:0 0 2px;padding:0;background:none;border:0;box-shadow:none;font-size:16px}
  .st-fusayfisa .fs-hl,.wi.st-fusayfisa .fs-end .sc{margin:0;font-family:var(--fb);font-size:clamp(14.5px,2.1svh,18px);line-height:1.5;max-width:min(62cqi,17em);text-wrap:balance}
  .st-fusayfisa .names,.wi.st-fusayfisa .fs-end .nm{position:absolute;top:36svh;left:50%;translate:-50% -50%;width:60cqi;max-width:420px;font-family:var(--fs);font-size:clamp(34px,11cqi,66px);line-height:1.25;margin:0;color:var(--ac);transition:opacity .4s}
  .st-fusayfisa .names.fs-long{font-size:clamp(28px,8.5cqi,54px)}.st-fusayfisa .names.fs-xlong{font-size:clamp(24px,7cqi,46px)}
  .wi.in-frame.st-fusayfisa :is(.names,.fs-end .nm){top:212px}
  .st-fusayfisa .names i{font-style:normal;font-size:.5em;color:inherit;padding:0 .18em;vertical-align:.16em}
  /* once the live picture is up, the names are written in gold in the water; the written ones stay for readers */
  .wi.wi.st-fusayfisa.b3 :is(.names,.fs-end .nm){opacity:0!important}
  .st-fusayfisa .fs-dt,.wi.st-fusayfisa .fs-end .fs-at{position:absolute;top:49.5svh;inset-inline:0;margin:0 auto;max-width:12.5em;text-wrap:balance;font-size:18px;line-height:1.6}.st-fusayfisa .fs-dt b{font-weight:500}
  .wi.in-frame.st-fusayfisa :is(.fs-dt,.fs-end .fs-at){top:292px}
  .wi.wi.wi.st-fusayfisa .lx-cd div:first-child :is(b,span),.st-fusayfisa .fs-lamp{text-shadow:none!important}
  /* the words over the tiling stand on a small plaque of glaze */
  .wi.wi.st-fusayfisa :is(.fs-hl,.fs-end .sc){padding:6px 20px 8px;background:var(--card);border:1.5px solid var(--gd);border-radius:5px;box-shadow:0 10px 18px -10px var(--shade)}.wi.wi.st-fusayfisa :is(.fs-hl,.fs-end .sc):before{display:none}
  .wi.wi.st-fusayfisa .st-hero .lx-to{position:relative;z-index:1;margin:0 0 -5px;padding:2px 16px 4px;background:var(--tl);color:#FFF9EC!important;border-radius:5px 5px 0 0;text-shadow:none}
  .wi.wi.st-fusayfisa .fs-tap,.wi.wi.st-fusayfisa .fs-end .by{background:var(--card);border-radius:5px;text-shadow:none!important}.wi.wi.st-fusayfisa .fs-end .by{padding:4px 14px 6px}
  /* the brightest part of the sky lies behind the date: a soft dusk with no edge under it */
  .st-fusayfisa :is(.fs-dt,.fs-hl,.fs-end .fs-at,.fs-end .sc){isolation:isolate}.st-fusayfisa :is(.fs-dt,.fs-hl,.fs-end .fs-at,.fs-end .sc):before{content:"";position:absolute;inset:-26px -34px;z-index:-1;background:radial-gradient(closest-side,var(--gs),transparent);pointer-events:none}.st-fusayfisa :is(.fs-hl,.fs-end .sc){position:relative}
  .st-fusayfisa .fs-tap{position:absolute;bottom:max(2.2svh,16px);left:50%;translate:-50% 0;display:flex;align-items:center;gap:8px;width:max-content;min-height:44px;padding:6px 20px;border:0;cursor:pointer;background:none;font:500 14.5px var(--fb)}
  .wi.in-frame.st-fusayfisa .fs-tap{bottom:8px}.st-fusayfisa .fs-tap svg{width:20px;height:20px;color:inherit}
  .st-fusayfisa .fs-gap{height:calc(170svh*var(--gp,1));touch-action:pan-y}.wi.in-frame.st-fusayfisa .fs-gap{height:calc(960px*var(--gp,1))}
  .st-fusayfisa .fs-ph{position:relative;margin:4px auto 30px;max-width:340px;padding:0;background:none}
  .st-fusayfisa .fs-ph img{display:block;width:100%;aspect-ratio:4/5;object-fit:cover;border-radius:0;clip-path:polygon(22% 0,78% 0,100% 17.6%,100% 82.4%,78% 100%,22% 100%,0 82.4%,0 17.6%)}
  .st-fusayfisa .fs-band{width:calc(100% - 44px);max-width:470px;margin:0 auto}.st-fusayfisa .fs-band .fs-ph{margin:0}
  /* countdown: the days in an eight-pointed star of glaze, the rest in small squares */
  .wi.wi.st-fusayfisa .lx-cd{display:grid;grid-template-columns:repeat(3,1fr);gap:10px 12px;max-width:310px;margin:14px auto 0}.wi.wi.st-fusayfisa .lx-cd em{display:none}
  .wi.wi.st-fusayfisa .lx-cd div{position:relative;isolation:isolate;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;max-width:none;min-width:0;padding:10px 0 11px;border:0;border-radius:4px;background:var(--card);box-shadow:inset 0 0 0 1.5px var(--hl),0 10px 16px -12px var(--shade);-webkit-mask:none}
  .wi.wi.st-fusayfisa .lx-cd b{font-family:var(--fs);font-weight:400;font-size:32px;line-height:1.25;color:var(--ink);font-variant-numeric:tabular-nums}.wi.wi.st-fusayfisa .lx-cd span{font-size:14.5px;color:var(--mu)}
  .wi.wi.st-fusayfisa .lx-cd div:first-child{grid-column:1/-1;justify-self:center;width:232px;height:232px;padding:0;background:none;box-shadow:none;margin-bottom:6px}.wi.wi.st-fusayfisa .lx-cd div:first-child:before,.wi.wi.st-fusayfisa .lx-cd div:first-child:after{content:"";position:absolute;inset:0;z-index:-2;background:var(--gd);clip-path:polygon(50.0% 0.0%,64.6% 14.6%,85.4% 14.6%,85.4% 35.4%,100.0% 50.0%,85.4% 64.6%,85.4% 85.4%,64.6% 85.4%,50.0% 100.0%,35.4% 85.4%,14.6% 85.4%,14.6% 64.6%,0.0% 50.0%,14.6% 35.4%,14.6% 14.6%,35.4% 14.6%)}.wi.wi.st-fusayfisa .lx-cd div:first-child:after{inset:5px;z-index:-1;background:radial-gradient(circle at 34% 24%,color-mix(in srgb,var(--tl) 91%,#fff),var(--tl) 52%)}
  .wi.wi.st-fusayfisa .lx-cd div:first-child b{font-size:clamp(62px,19cqi,84px);line-height:1.1;color:#FFF9EC}.wi.wi.st-fusayfisa .lx-cd div:first-child span{font-size:18px;color:#FFF9EC}
  .wi.wi.st-fusayfisa:not(.boxed) h2.fs-h{margin:0 0 30px}
  /* the events: each on its own star inlay with the day of the month, a line of little squares between them */
  .st-fusayfisa .fs-lamp{position:relative;isolation:isolate;display:grid;place-items:center;width:92px;height:92px;font:400 36px/1 var(--fs);color:#FFF9EC;font-style:normal;font-variant-numeric:lining-nums}.st-fusayfisa .fs-lamp:before,.st-fusayfisa .fs-lamp:after{content:"";position:absolute;inset:0;z-index:-2;background:var(--gd);clip-path:polygon(50.0% 0.0%,64.6% 14.6%,85.4% 14.6%,85.4% 35.4%,100.0% 50.0%,85.4% 64.6%,85.4% 85.4%,64.6% 85.4%,50.0% 100.0%,35.4% 85.4%,14.6% 85.4%,14.6% 64.6%,0.0% 50.0%,14.6% 35.4%,14.6% 14.6%,35.4% 14.6%)}.st-fusayfisa .fs-lamp:after{inset:3px;z-index:-1;background:radial-gradient(circle at 34% 24%,color-mix(in srgb,var(--tl) 91%,#fff),var(--tl) 52%)}.st-fusayfisa .fs-ev:nth-of-type(even) .fs-lamp:after{background:radial-gradient(circle at 34% 24%,color-mix(in srgb,var(--t2) 91%,#fff),var(--t2) 52%)}
  .wi.wi.st-fusayfisa:not(.boxed) .fs-ev{display:grid;grid-template-columns:auto minmax(0,1fr);gap:0 20px;width:100%;max-width:430px;box-sizing:border-box;margin:0 auto;padding:0 0 56px;text-align:start}.st-fusayfisa:not(.boxed) .fs-ev>:not(.fs-lamp){grid-column:2}.st-fusayfisa:not(.boxed) .fs-lamp{grid-row:1/span 9}
  .st-fusayfisa:not(.boxed) .fs-ev{position:relative}.st-fusayfisa:not(.boxed) .fs-ev:not(:last-child):after{content:"";position:absolute;inset:auto 0 22px;height:12px;background:var(--gd);-webkit-mask:var(--sq) 50% 50%/24px 12px repeat-x;mask:var(--sq) 50% 50%/24px 12px repeat-x}
  .st-fusayfisa:not(.boxed) .fs-ev h3{font-family:var(--fs);font-weight:400;font-size:clamp(30px,9cqi,40px);line-height:1.3;margin:0 0 4px}
  .st-fusayfisa .fs-ev>.sti{display:none}
  .st-fusayfisa:not(.boxed) .fs-ev p{margin:3px 0}.wi.wi.st-fusayfisa:not(.boxed) .fs-ev p+div{justify-content:flex-start}.st-fusayfisa:not(.boxed) .fs-ev p.m{color:var(--mu);font-size:14.5px}
  /* photos: the next one opens like the star in the wall */
  .st-fusayfisa .fs-gal{position:relative;width:min(76cqi,340px);aspect-ratio:4/5;margin:26px auto 30px;overflow:hidden;border-radius:4px;touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none}
  .st-fusayfisa .fs-gal figure{position:absolute;inset:0;margin:0;clip-path:polygon(calc(50% + 0.0%*(1 - var(--q))) calc(50% + -120.0%*(1 - var(--q))),calc(50% + 43.9%*(1 - var(--q))) calc(50% + -84.9%*(1 - var(--q))),calc(50% + 106.1%*(1 - var(--q))) calc(50% + -84.9%*(1 - var(--q))),calc(50% + 106.1%*(1 - var(--q))) calc(50% + -35.1%*(1 - var(--q))),calc(50% + 150.0%*(1 - var(--q))) calc(50% + -0.0%*(1 - var(--q))),calc(50% + 106.1%*(1 - var(--q))) calc(50% + 35.1%*(1 - var(--q))),calc(50% + 106.1%*(1 - var(--q))) calc(50% + 84.9%*(1 - var(--q))),calc(50% + 43.9%*(1 - var(--q))) calc(50% + 84.9%*(1 - var(--q))),calc(50% + 0.0%*(1 - var(--q))) calc(50% + 120.0%*(1 - var(--q))),calc(50% + -43.9%*(1 - var(--q))) calc(50% + 84.9%*(1 - var(--q))),calc(50% + -106.1%*(1 - var(--q))) calc(50% + 84.9%*(1 - var(--q))),calc(50% + -106.1%*(1 - var(--q))) calc(50% + 35.1%*(1 - var(--q))),calc(50% + -150.0%*(1 - var(--q))) calc(50% + 0.0%*(1 - var(--q))),calc(50% + -106.1%*(1 - var(--q))) calc(50% + -35.1%*(1 - var(--q))),calc(50% + -106.1%*(1 - var(--q))) calc(50% + -84.9%*(1 - var(--q))),calc(50% + -43.9%*(1 - var(--q))) calc(50% + -84.9%*(1 - var(--q))));visibility:var(--v);transition:clip-path .9s cubic-bezier(.6,.05,.2,1),visibility 0s var(--vd,0s);pointer-events:none}
  .st-fusayfisa .fs-gal.drag figure{transition:none}
  .st-fusayfisa .fs-gal img{display:block;width:100%;height:100%;object-fit:cover;pointer-events:none}
  .st-fusayfisa .fs-nav{position:relative;display:flex;justify-content:center;align-items:center;gap:14px;direction:ltr;z-index:30}
  .st-fusayfisa .fs-nav button{width:48px;height:48px;border:1px solid var(--hl);border-radius:50%;background:var(--card);color:var(--ink);cursor:pointer;display:grid;place-items:center}
  .st-fusayfisa .fs-nav button[disabled]{opacity:.4;cursor:default}
  .st-fusayfisa .fs-nav svg{width:20px;height:20px}.st-fusayfisa .fs-nav span{min-width:64px;text-align:center;color:var(--ink);font-size:15px}
  /* closing */
  .wi.wi.st-fusayfisa .fs-end{margin-top:calc(112svh*var(--gp,1))}
  .wi.in-frame.in-frame.st-fusayfisa .fs-end{min-height:588px;margin-top:calc(640px*var(--gp,1));padding-top:72px!important}
  .wi.st-fusayfisa .fs-end .wrap{padding:0;position:static}
  .wi.st-fusayfisa .fs-end .by{position:absolute;bottom:max(2.6svh,20px);left:50%;translate:-50% 0;width:max-content;margin:0;font-size:13px}.wi.st-fusayfisa .fs-end .by a{color:inherit}
  .wi.in-frame.st-fusayfisa .fs-end .by{bottom:14px}
  @media(prefers-reduced-motion:no-preference){.st-fusayfisa .fs-tap svg{animation:fsTap 3.4s ease-in-out infinite}
    .wi.wi.st-fusayfisa .fs-ic.rv{opacity:1;transform:none}.st-fusayfisa .fs-ic .s{transition:stroke-dashoffset 1.6s cubic-bezier(.5,.1,.3,1) .15s}.st-fusayfisa .fs-ic.rv:not(.rv-in) .s{stroke-dashoffset:1}.st-fusayfisa .fs-ic :is(.h,.bn){transition:opacity .9s 1.1s,transform 1.1s 1.1s;transform-origin:52px 33px}.st-fusayfisa .fs-ic.rv:not(.rv-in) :is(.h,.bn){opacity:0}.st-fusayfisa .fs-ic.rv:not(.rv-in) .h{transform:scale(.3)}}
  @media(prefers-reduced-motion:reduce){.st-fusayfisa .fs-gal figure{transition:none}}
  @keyframes fsTap{50%{transform:translateY(-3px)}}
  .wi.wi.st-fusayfisa #rsvp form{width:100%;box-sizing:border-box}
  .wi.wi.st-fusayfisa #rsvp form :is(button,input,select),.wi.wi.st-fusayfisa .wf :is(button,input){min-height:46px}.st-fusayfisa .fs-boat{display:flex;align-items:center;justify-content:center;gap:10px;margin:14px 0 0;color:var(--ac);font-size:15.5px}.st-fusayfisa .fs-boat svg{width:30px;height:30px;flex:none}
  @media(max-aspect-ratio:1/2){.wi.wi.wi.st-fusayfisa:not(.in-frame) :is(.st-hero,.fs-end){padding-top:clamp(52px,8.2svh,84px)!important}}
  @media(orientation:landscape) and (min-height:521px){.wi.wi.wi.st-fusayfisa:not(.in-frame) :is(.st-hero,.fs-end){padding-top:9.5svh!important}.wi.wi.wi.st-fusayfisa:not(.in-frame) :is(.fs-hl,.fs-end .sc){max-width:min(46svh,21em)}.wi.wi.wi.st-fusayfisa:not(.in-frame) :is(.fs-dt,.fs-end .fs-at){max-width:44svh}}
  @media(orientation:landscape) and (max-height:520px){.wi.wi.wi.st-fusayfisa:not(.in-frame) :is(.fs-hl,.fs-dt,.fs-end .sc,.fs-end .fs-at,.lx-to){font-size:12.5px;line-height:1.35;max-width:48svh;margin-bottom:0}.wi.wi.wi.st-fusayfisa:not(.in-frame) .fs-tap{display:none}.wi.wi.wi.st-fusayfisa:not(.in-frame) .names{font-size:30px}}
  @container (min-width:1000px){
    W.st-fusayfisa .lx-to{font-size:20px}W.st-fusayfisa :is(.fs-hl,.fs-dt,.fs-end .fs-at,.fs-end .sc){font-size:clamp(18px,2.5svh,28px)}
    W.st-fusayfisa:not(.boxed) section[data-s]>.wrap{max-width:900px;padding-inline:80px}W.st-fusayfisa:not(.boxed) .fs-ic{width:132px;height:84px}
    W.st-fusayfisa .lx-cd{max-width:360px}
    W.st-fusayfisa [data-s=rsvp] .lx-card{padding:0}
    W.st-fusayfisa:not(.boxed) [data-s=letter]>.wrap:has(.fs-ph){display:grid;grid-template-columns:320px minmax(0,1fr);gap:0 54px;align-items:center}W.st-fusayfisa:not(.boxed) [data-s=letter]>.wrap:has(.fs-ph)>.fs-ic{grid-column:1/-1}
    W.st-fusayfisa [data-s=faq]>.wrap>.fs-ic{grid-column:1/-1}W.st-fusayfisa .fs-ph{margin:0}W.st-fusayfisa .fs-band{max-width:470px}
    W.st-fusayfisa .fs-gal{width:320px}
  }`.replace(/\bW(?=\.)/g, '.wi.wi.wi');
  let done = false;
  function ensureCss() { if (done) return; done = true; const s = document.createElement('style'); s.id = 'waad-fusayfisa-css'; s.textContent = CSS; document.head.appendChild(s); }
  const poster = (tpl, small) => `img/art/fusayfisa${tpl.va ? '-' + tpl.va : ''}${small ? '-t' : ''}.webp`;
  const svg = (w, h, x) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}' preserveAspectRatio='none'>${x}</svg>`)}")`;
  const poly = (R, x, y, k = .7654) => Array.from({ length: 16 }, (_, i) => { const r = i & 1 ? R * k : R, a = i * Math.PI / 8; return `${(x + r * Math.sin(a)).toFixed(1)} ${(y - r * Math.cos(a)).toFixed(1)}`; }).join(' '), STAR = svg(26, 26, `<polygon points='${poly(12, 13, 13)}'/>`), SQ = svg(24, 12, "<path d='M12 0l6 6-6 6-6-6Z'/>");
  function vars(tpl) { const k = tpl.dark, L = tpl.lux || {}; return { '--poster': `url(${poster(tpl)})`, '--star': STAR, '--sq': SQ, '--tl': L.tile || '#0F6B4F', '--t2': L.tile2 || '#1F4F9C', '--gd': L.gd || '#C9973E', '--ln3': L.line || '#C9973E', '--shade': k ? 'rgba(4,8,30,.7)' : 'rgba(70,52,24,.40)', '--sky': L.sky || tpl.p.ink, '--sh': k ? '0 1px 16px rgba(6,10,40,.8)' : '0 0 14px rgba(255,250,238,.9)', '--gs': L.gs || (k ? 'rgba(14,20,58,.72)' : 'rgba(255,250,238,.80)'), '--gl': L.gl || (k ? 'rgba(10,16,50,.9)' : 'rgba(255,250,238,.95)'), '--vl': L.veil || tpl.p.bg }; }

  // a star between two crosses, drawn in one line
  const emblem = `<i class="fs-ic" data-rv aria-hidden="true"><svg viewBox="0 0 104 66" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><polygon class="s" pathLength="1" points="52.0 9.0 59.0 16.0 69.0 16.0 69.0 26.0 76.0 33.0 69.0 40.0 69.0 50.0 59.0 50.0 52.0 57.0 45.0 50.0 35.0 50.0 35.0 40.0 28.0 33.0 35.0 26.0 35.0 16.0 45.0 16.0"/><path class="w s" pathLength="1" d="M4 33h12l6-6 6 6-6 6-6-6M100 33H88l-6-6-6 6 6 6 6-6"/><g class="h"><polygon points="52.0 22.0 55.2 25.2 59.8 25.2 59.8 29.8 63.0 33.0 59.8 36.2 59.8 40.8 55.2 40.8 52.0 44.0 48.8 40.8 44.2 40.8 44.2 36.2 41.0 33.0 44.2 29.8 44.2 25.2 48.8 25.2" fill="currentColor" stroke="none"/></g></svg></i>`;

  function patch(S, c) {
    const { tpl, d, g, esc, nl, fmt, NM, events, photos, cover, T, h } = c;
    if (tpl.st !== 'fusayfisa') return;
    ensureCss();
    const { nwords, evBtns, pair, day, where } = h;
    const print = (src, alt) => `<div class="fs-ph" data-rv><img src="${esc(src)}" alt="${alt}" loading="lazy"></div>`;
    const ar = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;
    Object.keys(S).forEach(n => { if (typeof S[n] === 'string' && !/hero|letter|events|band|story|gallery|closing/.test(n)) S[n] = S[n].replace('<div class="wrap">', `<div class="wrap">${emblem}`); });
    if (S.countdown) S.countdown = S.countdown.replace('العدّ التنازلي<', 'باقي على يومنا<');
    const last = events.slice().sort((a, b) => String(a.date || '').localeCompare(String(b.date || ''))).pop() || {}, lt = last.date ? fmt(last.date, last.time, d.months) : null;
    const len = String(d.bride || '').length + (pair ? String(d.groom || '').length : 0), size = len > 24 ? ' fs-xlong' : len > 13 ? ' fs-long' : '';
    S.hero = `<header class="lx-hero st-hero" data-pair="${pair ? 1 : 0}">${g ? `<div class="lx-to" data-rv>إلى ${esc(g.name)}</div>` : ''}<p class="fs-hl" data-rv>${esc(d.headline || 'ندعوكم لحضور حفل زفافنا')}</p>
      <div class="names${size}" data-rv role="heading" aria-level="1">${nwords(d, NM, esc, pair ? '&amp;' : '')}</div>${day ? `<p class="fs-dt" data-rv="2"><b>${esc(day.day)}، ${esc(day.greg)}</b>${where ? `<br>${esc(where)}` : ''}</p>` : ''}<button class="fs-tap" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><polygon points="12.0 2.0 14.9 4.9 19.1 4.9 19.1 9.1 22.0 12.0 19.1 14.9 19.1 19.1 14.9 19.1 12.0 22.0 9.1 19.1 4.9 19.1 4.9 14.9 2.0 12.0 4.9 9.1 4.9 4.9 9.1 4.9"/></svg><span>المسوا الزليج</span></button></header>`;
    S.letter = `<section><div class="wrap">${emblem}${cover ? print(cover, pair ? 'صورة العروسين' : 'صورة') : ''}<div><h2 class="sc" data-rv>${T('letter', esc(d.greeting || 'أحبّاءنا الأعزاء'))}</h2>${d.hosts || d.intro ? `<p class="lead" data-rv="1">${esc(d.hosts || '')} ${esc(d.intro || '')}</p>` : ''}${d.welcome ? `<p class="lead" data-rv="2" data-read>${nl(d.welcome)}</p>` : ''}</div></div></section>`;
    if (events.length) S.events = `<section class="fs-free"><div class="wrap"><h2 class="sc fs-h" data-rv>${T('events', 'المناسبات')}</h2>${events.map((e, i) => { const x = fmt(e.date, e.time, d.months); return `<article class="fs-ev" data-rv="${i % 2}">${e.date ? `<i class="fs-lamp" aria-hidden="true">${+String(e.date).slice(8, 10)}</i>` : ''}<h3>${esc(e.name)}</h3><p>${esc(x.day)}، ${esc(x.greg)}</p><p class="m">${esc(x.hijri)}</p><p>الساعة ${esc(x.time)}</p><p><b>${esc(e.venue)}</b></p>${e.address ? `<p class="m">${esc(e.address)}</p>` : ''}${evBtns(e)}</article>`; }).join('')}</div></section>`;
    const verse = d.showVerse && d.verse;
    S.band1 = verse ? `<section><div class="wrap">${emblem}<p class="lead" data-rv style="font-family:'Amiri',serif;margin:0 auto">﴿ ${esc(d.verse)} ﴾</p></div></section>` : photos[1] ? `<section class="fs-free"><div class="fs-band">${print(photos[1], 'صورة')}</div></section>` : '';
    S.band2 = '';
    if (d.story) S.story = `<section><div class="wrap">${emblem}<h2 class="sc" data-rv>${T('story', 'ومن هنا تبدأ حكايتنا')}</h2><p class="lead" data-read>${esc(d.story).replace(/\n/g, '<br>')}</p></div></section>`;
    const gp = photos.slice(verse ? 1 : 2), N = gp.length;
    S.gallery = N ? `<section><div class="wrap fs-pan">${emblem}<h2 class="sc" data-rv>${T('gallery', 'من قصتنا')}</h2><div class="fs-gal" role="group" aria-label="صور">${gp.map((u, i) => `<figure style="--q:${i ? 1 : 0};z-index:${i + 1}"${i ? ' aria-hidden="true"' : ''}><img src="${esc(u)}" alt="صورة ${i + 1}" loading="lazy" draggable="false"></figure>`).join('')}</div>${N > 1 ? `<div class="fs-nav"><button type="button" data-go="-1" aria-label="السابق">${ar('M15 5l-7 7 7 7')}</button><span aria-live="polite" dir="ltr">1 / ${N}</span><button type="button" data-go="1" aria-label="التالي">${ar('M9 5l7 7-7 7')}</button></div>` : ''}</div></section>` : '';
    S.closing = `<footer class="lx-close fs-end"><div class="wrap"><p class="sc" data-rv>${esc(d.closing || 'نتمنى أن نراكم')}</p><p class="nm" data-rv="1">${NM(d, ' و', esc)}</p>${lt ? `<p class="fs-at" data-rv="2">${esc(lt.day)}، ${esc(lt.greg)}<br><span>الساعة ${esc(lt.time)}</span></p>` : ''}</div><p class="by">صُنعت بحب مع <b>وعد</b></p></footer>`;
    // the open stretches, the last one first: to the tie, past the cloth, to the couple. A missing section hands its place on
    const gap = (keys, n) => { const k = keys.find(k => typeof S[k] === 'string' && S[k]); if (k) S[k] = S[k].replace(/^<(section|footer)([^>]*)>/, (m, t, a) => `<div class="fs-gap" data-sea="${n}" aria-hidden="true"></div>${m}`); };
    gap(['gallery', 'wishes', 'rsvp', 'closing'], 3); gap(['band1', 'story', 'gallery', 'rsvp', 'closing'], 2); gap(['countdown', 'events', 'timeline', 'band1', 'story', 'gallery', 'rsvp', 'closing'], 1);
  }

  const HV = .42, FAR = 9.1, hvOf = a => a > 1.05 ? .335 : Math.max(.36, 1.80 / (9.4 * a));
  // the places of the camera: 0 before the wall, 1 through the star into the court, 2 by the water, 3 under the orange trees, 4 before the iwan
  function places(v) {
    const a = v.asp, wide = a > 1.05, hv = hvOf(a), sy = .28 - (W3.NY - W3.EY) / (FAR * hv), P = (x, y, z, yaw, pitch, hv, sy) => ({ x, y, z, yaw, pitch, hv, sx: 0, sy });
    return [P(0, W3.EY, W3.ZN + FAR, 0, 0, hv, sy), P(0, 2.75, -1.6, 0, .16, HV, -.06), P(-1.0, 1.75, -7.4, wide ? -.12 : -.20, .06, HV, -.10), P(.75, 1.62, -14.6, wide ? .52 : .62, -.03, HV, -.12), P(0, W3.EY, W3.ZF + FAR, 0, 0, hv, sy)];
  }
  // everything that depends on how far the story has come (s = 0..4)
  function setAt(S, s, v, dir) {
    const L = places(v), i = Math.min(3, Math.floor(s)), k = SC.lerp(s - i, E(s, i, i + 1), .75), cam = mixp(L[i], L[i + 1], k);
    if (!i) { cam.y = SC.lerp(W3.EY, W3.CY - .05, sm(.05, .62, k)) - .55 * sm(.84, 1, k); cam.sy = SC.lerp(L[0].sy, L[1].sy, sm(0, .6, k)); cam.pitch = .16 * sm(.7, 1, k); } if (i === 2) cam.x = SC.lerp(cam.x, -2.55, Math.sin(Math.PI * sm(.05, .95, k)) * .9); if (dir < 0) { cam.x *= -1; cam.yaw *= -1; }
    S.nm = s > 2 ? E(s, 3.74, 3.98) : 1 - E(s, .03, .2); S.day = s / 4; S.op = E(s, .10, .46); S.put = 1; S.put2 = s < 3 ? .68 : SC.lerp(.68, 1, E(s, 3.0, 3.9)); S.fl = s > 2.6 ? SC.lerp(cam.z - 6, -40, E(s, 2.6, 3.4)) : Math.min(-.6, cam.z - 6); S.wind = 1; S.shine = -9; return cam;
  }

  const fontOf = wi => (getComputedStyle(wi).getPropertyValue('--fs') || '').split(',')[0].replace(/["']/g, '').trim() || 'El Messiri';
  const ready = (font, text) => Promise.race([Promise.all([document.fonts.load(`40px "${font}"`, text || 'وعد'), document.fonts.load('600 40px "Cormorant Garamond"', '&')]), new Promise(r => setTimeout(r, 1800))]).catch(() => {});
  const textOf = e => (e ? e.textContent : '').replace(/\s+/g, ' ').replace(/ ?& ?/, ' & ').trim();

  function mount(wi, frame, tpl, scroller) {
    if (tpl.st !== 'fusayfisa') return;
    Object.entries(vars(tpl)).forEach(([k, v]) => wi.style.setProperty(k, v));
    const stage = document.createElement('div'); stage.className = 'fs-stage'; wi.prepend(stage); const veil = document.createElement('div'); veil.className = 'fs-veil';
    if (frame) { const x = scroller.clientHeight || 588; stage.style.height = x + 'px'; stage.style.marginBottom = -x + 'px'; }
    const dir = wi.dir === 'ltr' ? -1 : 1, rm = SC.RM(), gaps = [...wi.querySelectorAll('.fs-gap')], end = wi.querySelector('.fs-end'), hero = wi.querySelector('.st-hero');
    let last = null, was = 0, vh = 0, s = 0, sc = null, hold = 0, turn = 0, to = 0, mine = 0, met = 0, seen = false; const guest = { on: false };
    // the first scroll already leads through the arch; every open stretch then takes the way on
    const story = ft => { let x = .30 * SC.clamp((ft - wi.getBoundingClientRect().top) / Math.max(1, vh * 1.25), 0, 1); const step = (to, p) => { x += (to - x) * SC.clamp(p, 0, 1); }; gaps.forEach(g => { const r = g.getBoundingClientRect(); step(+g.dataset.sea, (vh * .80 - (r.top - ft)) / (r.height * .74)); }); if (end) step(4, (vh * 1.5 - (end.getBoundingClientRect().top - ft)) / (vh * 1.36)); return x; };
    const open = [hero, ...gaps, end].filter(Boolean), words = ft => { let c = 0; open.forEach(g => { const r = g.getBoundingClientRect(); c += Math.max(0, Math.min(r.bottom - ft, vh) - Math.max(r.top - ft, 0)) / vh; }); return 1 - E(c, .3, .8); };
    gallery(wi, dir); const text = textOf(wi.querySelector('.names')), font = fontOf(wi), most = wi.classList.contains('boxed') ? .28 : tpl.dark ? .62 : .78;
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
    // a touch sends a handful of tiles up and home again; a sideways drag looks round, and the view comes back by itself
    const wake = () => { if (!sc || !sc.state || rm) return; sc.state.joy(); if (sc.touch) sc.touch(); }, look = x => { if (!sc || !sc.state || rm) return; if (!hold) sc.state.gust = .8; to = SC.clamp(x, -1, 1); hold = performance.now() + 1800; if (sc.touch) sc.touch(); };
    [hero, end, ...gaps].forEach(el => { if (!el) return; let p = null;
      el.addEventListener('pointerdown', e => { if (!e.target.closest('a,button')) p = { x: e.clientX, y: e.clientY, side: false, t: to }; });
      el.addEventListener('pointermove', e => { if (!p) return; const dx = Math.abs(e.clientX - p.x), dy = Math.abs(e.clientY - p.y); if (!p.side) { if (dy > 10 && dy > dx) { p = null; return; } if (dx < 8) return; p.side = true; try { el.setPointerCapture(e.pointerId); } catch (x) {} } look(p.t + (e.clientX - p.x) / stage.clientWidth * 2.2); });
      el.addEventListener('pointerup', e => { if (p && !p.side) wake(); p = null; }); el.addEventListener('pointercancel', () => { p = null; });
    });
    // the button and the arrow keys do the same
    const tap = hero && hero.querySelector('.fs-tap');
    if (tap) { tap.addEventListener('click', wake); tap.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); look(to + (e.key === 'ArrowLeft' ? -.4 : .4)); } }); }
    replies(wi, guest);
  }

  // an accepted reply sets one more tile. The state is read from the form that the invitation itself fills
  const BOAT = '<svg viewBox="0 0 40 40" fill="currentColor" aria-hidden="true"><polygon points="20.0 3.0 25.0 8.0 32.0 8.0 32.0 15.0 37.0 20.0 32.0 25.0 32.0 32.0 25.0 32.0 20.0 37.0 15.0 32.0 8.0 32.0 8.0 25.0 3.0 20.0 8.0 15.0 8.0 8.0 15.0 8.0"/></svg>';
  function replies(wi, guest) {
    const form = wi.querySelector('#rsvp form'), done = form && form.querySelector('.done'); if (!done) return;
    const show = () => { const b = form.querySelector('[data-att="yes"]'), yes = !done.hidden && !!b && b.getAttribute('aria-pressed') === 'true', box = form.querySelector('.fs-boat'); guest.on = yes; if (!yes) { if (box) box.remove(); return; } if (box) return; const n = document.createElement('p'); n.className = 'fs-boat'; n.setAttribute('role', 'status'); n.innerHTML = BOAT + '<span>وُضعت قطعتكم في الفسيفساء</span>'; done.after(n); };
    show(); new MutationObserver(show).observe(done, { childList: true, attributes: true, attributeFilter: ['hidden'] });
  }

  // the photos: swipe or use the buttons
  function gallery(wi, dir) {
    wi.querySelectorAll('.fs-gal').forEach(el => {
      const F = [...el.children], nav = el.nextElementSibling, n = F.length, has = nav && nav.matches('.fs-nav'); let i = 0, x0 = null, dx = 0;
      const lay = f => F.forEach((e, j) => { const o = j - i + f, a = Math.min(3, Math.abs(o)); e.style.setProperty('--q', SC.clamp(o, 0, 1).toFixed(3)); e.style.setProperty('--v', a <= 1.02 ? 'visible' : 'hidden'); e.style.setProperty('--vd', a <= 1.02 ? '0s' : '.9s'); e.style.zIndex = j + 1; });
      const show = k => { i = SC.clamp(k, 0, n - 1); lay(0); F.forEach((e, j) => e.toggleAttribute('aria-hidden', j !== i)); if (has) { nav.children[1].textContent = `${i + 1} / ${n}`; nav.children[dir > 0 ? 2 : 0].disabled = !i; nav.children[dir > 0 ? 0 : 2].disabled = i === n - 1; } };
      if (has) nav.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) show(i - b.dataset.go * dir); }); // in Arabic the next one waits on the left
      el.addEventListener('pointerdown', e => { x0 = e.clientX; dx = 0; el.classList.add('drag'); });
      el.addEventListener('pointermove', e => { if (x0 == null) return; dx = e.clientX - x0; lay(-dx * dir / el.clientWidth); });
      const upp = e => { if (x0 == null) return; x0 = null; el.classList.remove('drag'); if (e.type === 'pointerup' && Math.abs(dx) < 6) return show(i === n - 1 ? 0 : i + 1); show(Math.abs(dx) > 36 ? i + Math.sign(dx) * dir : i); };
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => el.addEventListener(t, upp)); show(0);
    });
  }

  // the «tilegather» opening
  const OPEN_CSS = `.op-tilegather .hgl{position:absolute;inset:0;background-position:center;background-size:cover}
  .op-tilegather .hgl-n{position:absolute;inset:11% 0 auto;text-align:center;font-size:clamp(38px,12vw,64px);line-height:1.3;z-index:2;text-shadow:var(--sh)}.op-tilegather .hgl-n small{display:block;font-size:.4em}.op-tilegather.gl3 .hgl-n{width:1px;height:1px;overflow:hidden;clip-path:inset(50%);inset:0}
  .op-tilegather>.to{top:12%!important}.op-tilegather>.hint{bottom:9%}
  .op-tilegather>.to,.op-tilegather>.hint{width:max-content;max-width:84%;inset-inline:0;margin-inline:auto;padding:7px 20px;border-radius:99px;background:var(--pc);color:var(--pi)!important;box-shadow:0 10px 16px -10px rgba(20,10,50,.6)}
  @media(max-height:520px){.op-tilegather>.to{top:3%}.op-tilegather>.hint{bottom:3%}}`;
  // u seconds after the touch: every tile turns home, from the edges to the star; a wave of light runs over the glaze, the names are left
  function openAt(S, u, v, dir) {
    const hero = setAt(S, 0, v, dir), k = E(u, .2, 5.6), near = Object.assign({}, hero, { x: 1.0 * dir, y: 2.7, z: hero.z - 2.7, yaw: .13 * dir, pitch: -.04, sy: -.05 });
    S.cam = mixp(near, hero, k); S.cam.x -= .5 * dir * Math.sin(Math.PI * k); S.put = SC.clamp((u - .15) / 5.0, 0, 1) * .97 + .03 * (u > 5.1 ? 1 : 0); S.shine = u > 4.9 ? -5 + (u - 4.9) * 7.5 : -9; S.nm = SC.clamp((u - 5.6) / 1.9, 0, 1); S.wind = 1 + .6 * (1 - k); if (u > 7.1 && !S.was) { S.was = 1; S.gust = 1; }
  }
  const scene = (p, o) => ({
    wait: SC.RM() ? 50 : SC.supported() ? 8000 : 700,
    html: `<div class="hgl"></div><div class="hgl-n">${o.nm}<small>${o.date || ''}</small></div>`,
    after(d) {
      if (!document.getElementById('waad-tilegather-css')) { const s = document.createElement('style'); s.id = 'waad-tilegather-css'; s.textContent = OPEN_CSS; document.head.appendChild(s); }
      const own = o.tpl && o.tpl.lux && o.tpl.lux.sea, tpl = own ? o.tpl : window.WaadTemplates.resolve(o.tpl && o.tpl.dark ? 'fusayfisanight' : 'fusayfisa', [], null), V = vars(tpl);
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

  window.WaadFusayfisa = { patch, mount, setAt: (S, s, v, now, d) => setAt(S, s, v, 1), openAt: (S, u, v) => openAt(S, u, v, 1), ensureCss, vars, poster, scene };
})();
