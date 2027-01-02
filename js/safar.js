/* Waad — «safar»: a train to the wedding night (safar3d.js). It stands in its own steam on a viaduct; a touch sounds the whistle and it
   runs, over the sea, past fields of roses seen from a compartment, through a tunnel into the night, to the station where the couple wait
   under a sign with their names. The words are the things of a journey: tickets, a departure board, stops along a line, a window for the
   photos. Straight on the scene or in cards (.boxed). Also the «traindepart» opening. */
(function () {
  'use strict';
  const SC = window.WaadScene, W3 = window.WaadSafar3D, E = SC.ease, sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mixp = (a, b, t) => { const o = {}; for (const k in a) o[k] = SC.lerp(a[k], b[k] == null ? a[k] : b[k], t); return o; };
  const CSS = `
  .wi.wi.st-safar{overflow:clip;--sheen:color-mix(in srgb,var(--rim) 13%,transparent);--rim:var(--ln3,#D9A184);--hl:color-mix(in srgb,var(--rim) 55%,transparent);--glass:color-mix(in srgb,var(--card) 94%,transparent);--veil:color-mix(in srgb,var(--vl,var(--so)) 95%,transparent)}
  .st-safar .tn-stage{position:sticky;top:0;height:100vh;height:100lvh;margin-bottom:-100vh;margin-bottom:-100lvh;z-index:0;overflow:hidden;background:var(--bg) var(--poster) 50% 50%/cover no-repeat;pointer-events:none}
  /* the still picture behind the live one, for the moment before it is ready and for devices without WebGL */
  @media(min-aspect-ratio:11/20){.st-safar .tn-stage{background:var(--bg)}.st-safar .tn-stage:before{content:"";position:absolute;inset:0;margin:auto;aspect-ratio:1/2;background:var(--poster) 50% 50%/100% 100% no-repeat;-webkit-mask:linear-gradient(90deg,transparent,#000 14% 86%,transparent);mask:linear-gradient(90deg,transparent,#000 14% 86%,transparent)}}
  /* the same parts in cards: a ticket with two notches, a printed frame, a tear-off line at its head */
  .wi.wi.st-safar.boxed section:not(.tn-free)>.wrap,.wi.wi.st-safar.boxed .tn-ev{--ny:78px;position:relative;width:calc(100% - 44px);box-sizing:border-box;max-width:440px;margin-inline:auto;padding:104px 30px 46px;border-radius:14px;background:radial-gradient(circle at 0 var(--ny),transparent 12px,var(--card) 12.6px) 0 0/51% 100% no-repeat,radial-gradient(circle at 100% var(--ny),transparent 12px,var(--card) 12.6px) 100% 0/51% 100% no-repeat;box-shadow:none;filter:drop-shadow(0 16px 18px var(--shade2))}
  .wi.wi.st-safar.boxed section:not(.tn-free)>.wrap:before,.st-safar.boxed .tn-ev:before{content:"";position:absolute;inset:9px;border:1px solid var(--hl);border-radius:8px;pointer-events:none;-webkit-mask:linear-gradient(#000 0 0) 0 0/100% 46px no-repeat,linear-gradient(#000 0 0) 0 100%/100% calc(100% - 94px) no-repeat;mask:linear-gradient(#000 0 0) 0 0/100% 46px no-repeat,linear-gradient(#000 0 0) 0 100%/100% calc(100% - 94px) no-repeat}
  .wi.wi.st-safar.boxed section:not(.tn-free)>.wrap:after,.st-safar.boxed .tn-ev:after{content:"";position:absolute;inset:77px 20px auto;border-top:2px dashed var(--hl);pointer-events:none}
  .wi.wi.st-safar.boxed section:not(.tn-free)>.wrap>.tn-ic{position:absolute;top:15px;left:50%;translate:-50% 0;margin:0}
  .wi.wi.st-safar.boxed .lx-cd{margin:16px auto 8px}
  .wi.wi.st-safar.boxed h2.tn-h{width:max-content;max-width:88%;box-sizing:border-box;margin:0 auto 12px;padding:8px 36px 12px;border-radius:8px;background:var(--glass);box-shadow:0 0 0 1.5px var(--hl)}
  .wi.wi.st-safar.boxed section.tn-free>.wrap{padding:0}
  .wi.wi.st-safar.boxed .tn-ev{margin-top:22px;padding:14px 28px 38px}.st-safar.boxed .tn-ev h3{font-family:var(--fs);font-weight:400;font-size:clamp(28px,8.4cqi,36px);margin:34px 0 6px}.st-safar.boxed .tn-lamp{margin:0 auto}
  .st-safar.boxed .tn-ev p{margin:4px 0}.st-safar.boxed .tn-ev p.m{color:var(--mu);font-size:14.5px}
  @container (min-width:1000px){
    W.st-safar.boxed section:not(.tn-free)>.wrap{max-width:860px;padding:112px 82px 64px}
    W.st-safar.boxed [data-s=letter]>.wrap:has(.tn-ph){max-width:980px;display:grid;grid-template-columns:350px 1fr;gap:0 58px;align-items:center;padding:112px 62px 62px}W.st-safar.boxed [data-s=letter]>.wrap:has(.tn-ph)>.tn-ic{grid-column:1/-1}
    W.st-safar.boxed [data-s=events]>.wrap{max-width:1000px;align-items:stretch}W.st-safar.boxed [data-s=events]>.wrap>.tn-h{flex:0 0 auto;margin-inline:30%}
    W.st-safar.boxed [data-s=events]>.wrap>.tn-ev{flex:0 1 calc(50% - 26px);max-width:450px;min-width:0;margin-inline:0;padding:14px 44px 46px}
  }
  
  .st-safar .tn-stage canvas{opacity:0;transition:opacity .5s}.st-safar .tn-stage canvas[data-ready]{opacity:1}
  .st-safar>:not(.tn-stage,.mus,.wlang){position:relative;z-index:1}
  .wi.wi.st-safar section{padding:44px 0 30px;background:none}
  .wi.wi.st-safar h2.sc{font-family:var(--fs);font-weight:400;font-size:clamp(30px,9cqi,42px)}
  /* no boxes: the words lie straight on the scene, on a soft veil of its own colour that fades away above and below */
  .wi.wi.st-safar:not(.boxed) section>.wrap{position:relative;width:100%;max-width:none;box-sizing:border-box;margin:0;padding:72px max(28px,50% - 245px) 80px;border:0;border-radius:0;box-shadow:none;background:none}
  .st-safar .tn-veil{position:absolute;inset:0;background:var(--vl,var(--bg));opacity:0;z-index:2;pointer-events:none}
  .wi.wi.st-safar:not(.boxed) :is(section,.tn-end){text-shadow:0 0 12px var(--vl)}.wi.wi.st-safar:not(.boxed) :is(p.m,.lead,.lx-card p){color:var(--ink)}
  .st-safar .tn-ic{display:block;width:96px;height:48px;margin:0 auto 8px;color:var(--ac)}.st-safar .tn-ic svg{display:block;width:100%;height:100%;overflow:visible}
  .st-safar .tn-ic .w{color:var(--rim)}.st-safar .tn-ic .s{stroke-dasharray:1}
  .wi.st-safar .lx-card{border:0;background:none;box-shadow:none;padding:6px 0 0;margin:0}.wi.st-safar .lx-card .lx-notch{display:none}
  .wi.wi.st-safar .lx-card:has(>.lx-pill){margin-top:30px;padding-top:38px}
  .wi.wi.st-safar .b{border-radius:5px}
  /* hero and closing: the words stand in the opening of the arch, the names between them */
  .wi.wi.st-safar .st-hero,.wi.wi.st-safar .tn-end{--tg:0 0 4px var(--gl),0 0 12px var(--gl),0 0 22px var(--gl);position:relative;min-height:100svh;display:flex;flex-direction:column;justify-content:flex-start;align-items:center;padding:11svh 20px 0!important;box-sizing:border-box;background:none;text-align:center;touch-action:manipulation}
  .wi.in-frame.in-frame.st-safar .st-hero{min-height:590px;padding-top:58px!important}.wi.in-frame.st-safar :is(.tn-hl,.tn-end .sc,.lx-to){font-size:14.5px;line-height:1.4}
  .wi.wi.st-safar :is(.st-hero .lx-to,.tn-hl,.tn-dt,.tn-tap,.tn-end .sc,.tn-end .tn-at,.tn-end .by){color:var(--sky)!important;font-weight:500;text-shadow:var(--tg)}
  .st-safar .st-hero .lx-to{margin:0 0 2px;padding:0;background:none;border:0;box-shadow:none;font-size:16px}
  .st-safar .tn-hl,.wi.st-safar .tn-end .sc{margin:0;font-family:var(--fb);font-size:clamp(14.5px,2.1svh,18px);line-height:1.5;max-width:min(62cqi,17em);text-wrap:balance}
  .st-safar .names,.wi.st-safar .tn-end .nm{position:absolute;top:36svh;left:50%;translate:-50% -50%;width:60cqi;max-width:420px;font-family:var(--fs);font-size:clamp(34px,11cqi,66px);line-height:1.25;margin:0;color:var(--ac);transition:opacity .4s}
  .st-safar .names.tn-long{font-size:clamp(28px,8.5cqi,54px)}.st-safar .names.tn-xlong{font-size:clamp(24px,7cqi,46px)}
  .wi.in-frame.st-safar :is(.names,.tn-end .nm){top:212px}
  .st-safar .names i{font-style:normal;font-size:.5em;color:inherit;padding:0 .18em;vertical-align:.16em}
  /* once the live picture is up, the names are written in gold in the water; the written ones stay for readers */
  .wi.wi.st-safar.b3 :is(.names,.tn-end .nm){opacity:0!important}
  .st-safar .tn-dt,.wi.st-safar .tn-end .tn-at{position:absolute;top:49.5svh;inset-inline:0;margin:0 auto;max-width:12.5em;text-wrap:balance;font-size:18px;line-height:1.6}.st-safar .tn-dt b{font-weight:500}
  .wi.in-frame.st-safar :is(.tn-dt,.tn-end .tn-at){top:292px}
  .wi.wi.wi.st-safar .lx-cd div:first-child :is(b,span),.st-safar .tn-lamp{text-shadow:none!important}
  .wi.wi.st-safar .st-hero .lx-to{margin-bottom:4px}
  .wi.wi.st-safar :is(.tn-tap,.tn-end .by){background:var(--card);border-radius:99px;text-shadow:none!important}.wi.wi.st-safar .tn-tap{box-shadow:0 10px 18px -10px var(--shade)}.wi.wi.st-safar .tn-end .by{padding:4px 16px 6px}
  /* on the sign of the station there is nothing behind the words */
  .wi.wi.st-safar :is(.tn-end .sc,.tn-end .tn-at,.tn-end .nm){text-shadow:none!important;color:var(--sgn,var(--sky))!important}.wi.wi.st-safar :is(.tn-end .sc,.tn-end .tn-at):before{display:none!important}
  .wi.wi.wi.st-safar.st-safar:not(.in-frame) .tn-end{padding-top:20.5svh!important}.wi.wi.wi.st-safar:not(.in-frame) .tn-end .nm{top:41svh}.wi.wi.wi.st-safar:not(.in-frame) .tn-end .tn-at{top:54.5svh}.wi.in-frame.in-frame.st-safar .tn-end{padding-top:122px!important}.wi.in-frame.st-safar .tn-end .nm{top:241px}.wi.in-frame.st-safar .tn-end .tn-at{top:321px}
  /* the brightest part of the sky lies behind the date: a soft dusk with no edge under it */
  .st-safar :is(.tn-dt,.tn-hl,.tn-end .tn-at,.tn-end .sc){isolation:isolate}.st-safar :is(.tn-dt,.tn-hl,.tn-end .tn-at,.tn-end .sc):before{content:"";position:absolute;inset:-26px -34px;z-index:-1;background:radial-gradient(closest-side,var(--gs),transparent);pointer-events:none}.st-safar :is(.tn-hl,.tn-end .sc){position:relative}
  .st-safar .tn-tap{position:absolute;bottom:max(2.2svh,16px);left:50%;translate:-50% 0;display:flex;align-items:center;gap:8px;width:max-content;min-height:44px;padding:6px 20px;border:0;cursor:pointer;background:none;font:500 14.5px var(--fb)}
  .wi.in-frame.st-safar .tn-tap{bottom:8px}.st-safar .tn-tap svg{width:20px;height:20px;color:inherit}
  .st-safar .tn-gap{height:calc(170svh*var(--gp,1));touch-action:pan-y}.wi.in-frame.st-safar .tn-gap{height:calc(960px*var(--gp,1))}
  .st-safar .tn-ph{position:relative;margin:4px auto 30px;max-width:340px;padding:0;background:none}
  .st-safar .tn-ph img{display:block;width:100%;aspect-ratio:4/5;object-fit:cover;border-radius:26px;box-shadow:0 0 0 7px var(--card),0 0 0 9px var(--gd),0 22px 30px -14px var(--shade)}
  .st-safar .tn-band{width:calc(100% - 44px);max-width:470px;margin:0 auto}.st-safar .tn-band .tn-ph{margin:0}
  /* countdown: the departure board of a station, two leaves to every number */
  .wi.wi.st-safar .lx-cd{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;max-width:318px;margin:18px auto 0;padding:16px 14px 14px;border-radius:12px;background:linear-gradient(#2A2226,#171216);box-shadow:inset 0 0 0 2px var(--gd),inset 0 2px 10px rgba(0,0,0,.6),0 18px 26px -16px var(--shade)}.wi.wi.st-safar .lx-cd em{display:none}
  .wi.wi.st-safar .lx-cd div{display:flex;flex-direction:column;align-items:center;gap:5px;max-width:none;min-width:0;padding:0;border:0;background:none;box-shadow:none;-webkit-mask:none}
  .wi.wi.st-safar .lx-cd b{position:relative;display:block;width:100%;box-sizing:border-box;padding:.30em 0 .04em;border-radius:7px;font-family:var(--fb);font-weight:500;font-size:36px;line-height:1.25;color:#FFF3DC;text-align:center;font-variant-numeric:tabular-nums;text-shadow:none!important;background:linear-gradient(#4A3E43 0 calc(50% - 1px),#0D0A0C calc(50% - 1px) calc(50% + 1px),#393035 calc(50% + 1px));box-shadow:inset 0 1px 0 rgba(255,255,255,.16),0 2px 3px rgba(0,0,0,.5)}
  .wi.wi.st-safar .lx-cd b:before,.wi.wi.st-safar .lx-cd b:after{content:"";position:absolute;top:calc(50% - 6px);width:4px;height:12px;border-radius:2px;background:var(--gd);left:0}.wi.wi.st-safar .lx-cd b:after{left:auto;right:0}
  .wi.wi.st-safar .lx-cd span{font-size:14.5px;color:#EBD9BC;text-shadow:none!important}
  .wi.wi.st-safar .lx-cd div:first-child{grid-column:1/-1}.wi.wi.st-safar .lx-cd div:first-child b{font-size:clamp(68px,20cqi,88px);line-height:1.12}.wi.wi.st-safar .lx-cd div:first-child span{font-size:17px}
  .wi.wi.st-safar:not(.boxed) h2.tn-h{margin:0 0 30px}
  /* the events: stops on a line, the day of the month on a round sign */
  .st-safar .tn-lamp{position:relative;isolation:isolate;display:grid;place-items:center;width:64px;height:64px;border-radius:50%;font:500 27px/1 var(--fb);color:#FFF9EC;font-style:normal;font-variant-numeric:lining-nums;background:var(--tl);box-shadow:inset 0 0 0 3px var(--tl),inset 0 0 0 4.5px var(--gd),0 0 0 3px var(--gd),0 8px 14px -8px var(--shade);text-shadow:none!important}.st-safar .tn-ev:nth-of-type(even) .tn-lamp{background:var(--t2);box-shadow:inset 0 0 0 3px var(--t2),inset 0 0 0 4.5px var(--gd),0 0 0 3px var(--gd),0 8px 14px -8px var(--shade)}
  .wi.wi.st-safar:not(.boxed) .tn-ev{position:relative;display:grid;grid-template-columns:auto minmax(0,1fr);gap:0 24px;width:100%;max-width:430px;box-sizing:border-box;margin:0 auto;padding:0 0 46px;text-align:start}.st-safar:not(.boxed) .tn-ev>:not(.tn-lamp){grid-column:2}.st-safar:not(.boxed) .tn-lamp{grid-row:1/span 9}
  .st-safar:not(.boxed) .tn-ev:before{content:"";position:absolute;top:60px;bottom:-6px;inset-inline-start:23px;width:18px;background:var(--rail) 0 0/18px 14px repeat-y}.st-safar:not(.boxed) .tn-ev:last-child:before{bottom:46px;-webkit-mask:linear-gradient(#000 40%,transparent);mask:linear-gradient(#000 40%,transparent)}
  .st-safar:not(.boxed) .tn-ev h3{font-family:var(--fs);font-weight:400;font-size:clamp(30px,9cqi,40px);line-height:1.3;margin:0 0 4px}
  .st-safar .tn-ev>.sti{display:none}
  .st-safar:not(.boxed) .tn-ev p{margin:3px 0}.wi.wi.st-safar:not(.boxed) .tn-ev p+div{justify-content:flex-start}.st-safar:not(.boxed) .tn-ev p.m{color:var(--mu);font-size:14.5px}
  /* photos: they pass like the country in the window of a carriage */
  .st-safar .tn-gal{position:relative;width:min(76cqi,340px);aspect-ratio:4/5;margin:26px auto 34px;overflow:hidden;border-radius:26px;box-shadow:0 0 0 8px var(--card),0 0 0 10.5px var(--gd),0 24px 34px -14px var(--shade);touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none}
  .st-safar .tn-gal:after{content:"";position:absolute;inset:0;z-index:20;border-radius:inherit;pointer-events:none;box-shadow:inset 0 3px 12px rgba(0,0,0,.45);background:linear-gradient(112deg,rgba(255,255,255,.20) 8%,transparent 8.4% 14%,rgba(255,255,255,.12) 14.4% 24%,transparent 24.4%)}
  .st-safar .tn-gal figure{position:absolute;inset:0;margin:0;transform:translateX(calc(var(--q)*100%));visibility:var(--v);transition:transform .8s cubic-bezier(.55,.05,.2,1),visibility 0s var(--vd,0s);pointer-events:none}
  .st-safar .tn-gal.drag figure{transition:none}
  .st-safar .tn-gal img{display:block;width:100%;height:100%;object-fit:cover;pointer-events:none}
  .st-safar .tn-nav{position:relative;display:flex;justify-content:center;align-items:center;gap:14px;direction:ltr;z-index:30}
  .st-safar .tn-nav button{width:48px;height:48px;border:1px solid var(--hl);border-radius:50%;background:var(--card);color:var(--ink);cursor:pointer;display:grid;place-items:center}
  .st-safar .tn-nav button[disabled]{opacity:.4;cursor:default}
  .st-safar .tn-nav svg{width:20px;height:20px}.st-safar .tn-nav span{min-width:64px;text-align:center;color:var(--ink);font-size:15px}
  /* closing */
  .wi.wi.st-safar .tn-end{margin-top:calc(112svh*var(--gp,1))}
  .wi.in-frame.in-frame.st-safar .tn-end{min-height:588px;margin-top:calc(640px*var(--gp,1));padding-top:72px!important}
  .wi.st-safar .tn-end .wrap{padding:0;position:static}
  .wi.st-safar .tn-end .by{position:absolute;bottom:max(2.6svh,20px);left:50%;translate:-50% 0;width:max-content;margin:0;font-size:13px}.wi.st-safar .tn-end .by a{color:inherit}
  .wi.in-frame.st-safar .tn-end .by{bottom:14px}
  @media(prefers-reduced-motion:no-preference){.st-safar .tn-tap svg{animation:tnTap 3.4s ease-in-out infinite}
    .wi.wi.st-safar .tn-ic.rv{opacity:1;transform:none}.st-safar .tn-ic .s{transition:stroke-dashoffset 1.6s cubic-bezier(.5,.1,.3,1) .15s}.st-safar .tn-ic.rv:not(.rv-in) .s{stroke-dashoffset:1}.st-safar .tn-ic :is(.h,.bn){transition:opacity .9s 1.1s,transform 1.1s 1.1s;transform-origin:48px 25px}.st-safar .tn-ic.rv:not(.rv-in) :is(.h,.bn){opacity:0}.st-safar .tn-ic.rv:not(.rv-in) .h{transform:rotate(-150deg)}}
  @media(prefers-reduced-motion:reduce){.st-safar .tn-gal figure{transition:none}}
  @keyframes tnTap{50%{transform:translateY(-3px)}}
  .wi.wi.st-safar #rsvp form{width:100%;box-sizing:border-box}
  .wi.wi.st-safar #rsvp form :is(button,input,select),.wi.wi.st-safar .wf :is(button,input){min-height:46px}.st-safar .tn-boat{display:flex;align-items:center;justify-content:center;gap:10px;margin:14px 0 0;color:var(--ac);font-size:15.5px}.st-safar .tn-boat svg{width:30px;height:30px;flex:none}
  @media(max-aspect-ratio:1/2){.wi.wi.wi.st-safar:not(.in-frame) :is(.st-hero,.tn-end){padding-top:clamp(52px,8.2svh,84px)!important}}
  @media(orientation:landscape) and (min-height:521px){.wi.wi.wi.st-safar:not(.in-frame) :is(.st-hero,.tn-end){padding-top:9.5svh!important}.wi.wi.wi.st-safar:not(.in-frame) :is(.tn-hl,.tn-end .sc){max-width:min(46svh,21em)}.wi.wi.wi.st-safar:not(.in-frame) :is(.tn-dt,.tn-end .tn-at){max-width:44svh}}
  @media(orientation:landscape) and (max-height:520px){.wi.wi.wi.st-safar:not(.in-frame) :is(.tn-hl,.tn-dt,.tn-end .sc,.tn-end .tn-at,.lx-to){font-size:12.5px;line-height:1.35;max-width:48svh;margin-bottom:0}.wi.wi.wi.st-safar:not(.in-frame) .tn-tap{display:none}.wi.wi.wi.st-safar:not(.in-frame) .names{font-size:30px}}
  @container (min-width:1000px){
    W.st-safar .lx-to{font-size:20px}W.st-safar :is(.tn-hl,.tn-dt,.tn-end .tn-at,.tn-end .sc){font-size:clamp(18px,2.5svh,28px)}
    W.st-safar:not(.boxed) section[data-s]>.wrap{max-width:900px;padding-inline:80px}
    W.st-safar .lx-cd{max-width:360px}
    W.st-safar [data-s=rsvp] .lx-card{padding:0}
    W.st-safar:not(.boxed) [data-s=letter]>.wrap:has(.tn-ph){display:grid;grid-template-columns:320px minmax(0,1fr);gap:0 54px;align-items:center}W.st-safar:not(.boxed) [data-s=letter]>.wrap:has(.tn-ph)>.tn-ic{grid-column:1/-1}
    W.st-safar [data-s=faq]>.wrap>.tn-ic{grid-column:1/-1}W.st-safar .tn-ph{margin:0}W.st-safar .tn-band{max-width:470px}
    W.st-safar .tn-gal{width:320px}
  }`.replace(/\bW(?=\.)/g, '.wi.wi.wi');
  let done = false;
  function ensureCss() { if (done) return; done = true; const s = document.createElement('style'); s.id = 'waad-safar-css'; s.textContent = CSS; document.head.appendChild(s); }
  const poster = (tpl, small) => `img/art/safar${tpl.va ? '-' + tpl.va : ''}${small ? '-t' : ''}.webp`;
  const svg = (w, h, x) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}' preserveAspectRatio='none'>${x}</svg>`)}")`;
  const RAIL = svg(18, 14, "<path d='M3.500 0v14M14.500 0v14' stroke='COL' stroke-width='2'/><path d='M0 7h18' stroke='COL' stroke-width='3'/>");
  function vars(tpl) { const k = tpl.dark, L = tpl.lux || {}; return { '--poster': `url(${poster(tpl)})`, '--rail': RAIL.replace(/COL/g, encodeURIComponent(L.gd || '#B98842')), '--shade2': k ? 'rgba(4,4,20,.55)' : 'rgba(70,30,24,.28)', '--sgn': L.sgn || tpl.p.ink, '--tl': L.tile || '#7A1626', '--t2': L.tile2 || '#2F4A66', '--gd': L.gd || '#B98842', '--ln3': L.line || '#B98842', '--shade': k ? 'rgba(4,8,30,.7)' : 'rgba(70,30,24,.40)', '--sky': L.sky || tpl.p.ink, '--sh': k ? '0 1px 16px rgba(6,10,40,.8)' : '0 0 14px rgba(255,243,236,.9)', '--gs': L.gs || (k ? 'rgba(20,14,50,.50)' : 'rgba(255,240,232,.42)'), '--gl': L.gl || (k ? 'rgba(10,16,50,.9)' : 'rgba(255,243,236,.95)'), '--vl': L.veil || tpl.p.bg }; }

  // a driving wheel on its rail, with the rod and a breath of steam
  const emblem = `<i class="tn-ic" data-rv aria-hidden="true"><svg viewBox="0 0 96 48" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path class="w s" pathLength="1" d="M4 44h88"/><path class="w" d="M12 44v3M24 44v3M36 44v3M48 44v3M60 44v3M72 44v3M84 44v3"/><circle class="s" pathLength="1" cx="48" cy="25" r="18.500"/><g class="h"><circle cx="48" cy="25" r="15.500"/><circle cx="48" cy="25" r="3.600" fill="currentColor" stroke="none"/>${Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5; return `<path d="M${(48 + 4.6 * Math.cos(a)).toFixed(1)} ${(25 + 4.6 * Math.sin(a)).toFixed(1)}L${(48 + 15 * Math.cos(a)).toFixed(1)} ${(25 + 15 * Math.sin(a)).toFixed(1)}"/>`; }).join('')}</g><path class="w s" pathLength="1" d="M22 36c-5 0-7-4-4-7-4-1-4-7 1-7-1-5 5-7 8-4"/><path class="w s" pathLength="1" d="M74 36c5 0 7-4 4-7 4-1 4-7-1-7 1-5-5-7-8-4"/></svg></i>`;

  function patch(S, c) {
    const { tpl, d, g, esc, nl, fmt, NM, events, photos, cover, T, h } = c;
    if (tpl.st !== 'safar') return;
    ensureCss();
    const { nwords, evBtns, pair, day, where } = h;
    const print = (src, alt) => `<div class="tn-ph" data-rv><img src="${esc(src)}" alt="${alt}" loading="lazy"></div>`;
    const ar = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;
    Object.keys(S).forEach(n => { if (typeof S[n] === 'string' && !/hero|letter|events|band|story|gallery|closing/.test(n)) S[n] = S[n].replace('<div class="wrap">', `<div class="wrap">${emblem}`); });
    if (S.countdown) S.countdown = S.countdown.replace('العدّ التنازلي<', 'باقي على يومنا<');
    const last = events.slice().sort((a, b) => String(a.date || '').localeCompare(String(b.date || ''))).pop() || {}, lt = last.date ? fmt(last.date, last.time, d.months) : null;
    const len = String(d.bride || '').length + (pair ? String(d.groom || '').length : 0), size = len > 24 ? ' tn-xlong' : len > 13 ? ' tn-long' : '';
    S.hero = `<header class="lx-hero st-hero" data-pair="${pair ? 1 : 0}" data-at="${esc(last.time || '')}">${g ? `<div class="lx-to" data-rv>إلى ${esc(g.name)}</div>` : ''}<p class="tn-hl" data-rv>${esc(d.headline || 'ندعوكم لحضور حفل زفافنا')}</p>
      <div class="names${size}" data-rv role="heading" aria-level="1">${nwords(d, NM, esc, pair ? '&amp;' : '')}</div>${day ? `<p class="tn-dt" data-rv="2"><b>${esc(day.day)}، ${esc(day.greg)}</b>${where ? `<br>${esc(where)}` : ''}</p>` : ''}<button class="tn-tap" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12h9a4.5 4.5 0 1 1-4.3 6H3Z"/><path d="M8 12V9M7 5.5c0-1 1-1 1-2M11.500 5.500c0-1 1-1 1-2M16 6.500c0-1 1-1 1-2"/></svg><span>أطلقوا الصافرة</span></button></header>`;
    S.letter = `<section><div class="wrap">${emblem}${cover ? print(cover, pair ? 'صورة العروسين' : 'صورة') : ''}<div><h2 class="sc" data-rv>${T('letter', esc(d.greeting || 'أحبّاءنا الأعزاء'))}</h2>${d.hosts || d.intro ? `<p class="lead" data-rv="1">${esc(d.hosts || '')} ${esc(d.intro || '')}</p>` : ''}${d.welcome ? `<p class="lead" data-rv="2" data-read>${nl(d.welcome)}</p>` : ''}</div></div></section>`;
    if (events.length) S.events = `<section class="tn-free"><div class="wrap"><h2 class="sc tn-h" data-rv>${T('events', 'المناسبات')}</h2>${events.map((e, i) => { const x = fmt(e.date, e.time, d.months); return `<article class="tn-ev" data-rv="${i % 2}">${e.date ? `<i class="tn-lamp" aria-hidden="true">${+String(e.date).slice(8, 10)}</i>` : ''}<h3>${esc(e.name)}</h3><p>${esc(x.day)}، ${esc(x.greg)}</p><p class="m">${esc(x.hijri)}</p><p>الساعة ${esc(x.time)}</p><p><b>${esc(e.venue)}</b></p>${e.address ? `<p class="m">${esc(e.address)}</p>` : ''}${evBtns(e)}</article>`; }).join('')}</div></section>`;
    const verse = d.showVerse && d.verse;
    S.band1 = verse ? `<section><div class="wrap">${emblem}<p class="lead" data-rv style="font-family:'Amiri',serif;margin:0 auto">﴿ ${esc(d.verse)} ﴾</p></div></section>` : photos[1] ? `<section class="tn-free"><div class="tn-band">${print(photos[1], 'صورة')}</div></section>` : '';
    S.band2 = '';
    if (d.story) S.story = `<section><div class="wrap">${emblem}<h2 class="sc" data-rv>${T('story', 'ومن هنا تبدأ حكايتنا')}</h2><p class="lead" data-read>${esc(d.story).replace(/\n/g, '<br>')}</p></div></section>`;
    const gp = photos.slice(verse ? 1 : 2), N = gp.length;
    S.gallery = N ? `<section><div class="wrap tn-pan">${emblem}<h2 class="sc" data-rv>${T('gallery', 'من قصتنا')}</h2><div class="tn-gal" role="group" aria-label="صور">${gp.map((u, i) => `<figure style="--q:${i ? 1 : 0};z-index:${i + 1}"${i ? ' aria-hidden="true"' : ''}><img src="${esc(u)}" alt="صورة ${i + 1}" loading="lazy" draggable="false"></figure>`).join('')}</div>${N > 1 ? `<div class="tn-nav"><button type="button" data-go="-1" aria-label="السابق">${ar('M15 5l-7 7 7 7')}</button><span aria-live="polite" dir="ltr">1 / ${N}</span><button type="button" data-go="1" aria-label="التالي">${ar('M9 5l7 7-7 7')}</button></div>` : ''}</div></section>` : '';
    S.closing = `<footer class="lx-close tn-end"><div class="wrap"><p class="sc" data-rv>${esc(d.closing || 'نتمنى أن نراكم')}</p><p class="nm" data-rv="1">${NM(d, ' و', esc)}</p>${lt ? `<p class="tn-at" data-rv="2">${esc(lt.day)}، ${esc(lt.greg)}<br><span>الساعة ${esc(lt.time)}</span></p>` : ''}</div><p class="by">صُنعت بحب مع <b>وعد</b></p></footer>`;
    // the open stretches, the last one first: to the tie, past the cloth, to the couple. A missing section hands its place on
    const gap = (keys, n) => { const k = keys.find(k => typeof S[k] === 'string' && S[k]); if (k) S[k] = S[k].replace(/^<(section|footer)([^>]*)>/, (m, t, a) => `<div class="tn-gap" data-sea="${n}" aria-hidden="true"></div>${m}`); };
    gap(['gallery', 'wishes', 'rsvp', 'closing'], 3); gap(['band1', 'story', 'gallery', 'rsvp', 'closing'], 2); gap(['countdown', 'events', 'timeline', 'band1', 'story', 'gallery', 'rsvp', 'closing'], 1);
  }

  const HV = .42, CX = W3.C0, PX = W3.PX, [CUT1, CUT2, CUT3] = W3.CUT, hvOf = a => a > 1.05 ? .335 : Math.max(.36, 1.80 / (9.4 * a));
  // the way of the camera, [place of the story, pose]: 0 before the viaduct, 1 in the compartment, 2 before the engine among the roses, then the tunnel, 3 by night over the water, 4 under the sign of the station
  function way(v) {
    const a = v.asp, wide = a > 1.05, hv = hvOf(a), P = (x, y, z, yaw, pitch, hv, sy) => ({ x, y, z, yaw, pitch, hv, sx: 0, sy });
    const hero = wide ? P(27, 5.0, 50, .52, -.02, hv, -.26) : P(37, 5.5, 41, .80, -.05, hv, -.20), end = P(PX, 2.55, W3.ZS + W3.FAR, 0, 0, hv, .18 - (W3.NY - 2.55) / (W3.FAR * hv));
    return [[0, hero], [.36, P(wide ? 2 : 4, 4.2, 24, .62, .02, HV, -.10)], [.58, P(CX + .5, 2.5, 5.8, .06, 0, HV, -.02)], [.76, P(CX, 2.42, 3.5, 0, .02, .46, 0)], [1, P(CX, 2.42, wide ? 2.5 : 2.95, 0, .07, wide ? .42 : .60, .02)], [1.28, P(CX + .5, 2.42, 3.6, -.06, .02, .50, 0)], [1.52, P(-5, 2.3, 9.5, .10, 0, .46, -.06)], [1.8, P(9.5, 1.5, 9.4, .80, -.05, HV, -.10)], [2, P(wide ? 11.5 : 13.2, .95, wide ? 6.4 : 5.6, wide ? .98 : 1.06, -.10, HV, -.12)], [2.36, P(15, 2.0, 2.6, 1.36, -.03, HV, -.06)], [2.58, P(16, 2.6, 3.0, 1.32, .0, HV, -.06)], [2.78, P(27, .5, 22, .86, -.04, HV, -.06)],
      [3, wide ? P(20, -9, 44, .55, -.14, HV, -.10) : P(35, -13, 45, .80, -.13, HV, -.02)], [3.42, P(16, -3, 28, .66, -.10, HV, -.08)], [3.5, P(PX + 2.6, 2.0, 15.6, .13, -.10, HV, -.06)], [3.74, P(PX + 1.4, 2.2, 14.6, .07, -.05, lerpHv(hv), -.12)], [4, end]];
  }
  const lerpHv = hv => (hv + HV) / 2;
  // a smooth line through the poses; between the night and the station it is cut, in the steam
  function along(L, s) {
    let i = 0; while (i < L.length - 2 && s > L[i + 1][0]) i++; const cut = k => L[k] && L[k][0] < CUT3 !== L[i][0] < CUT3; const n = L.length - 1; if (cut(i + 1)) return Object.assign({}, s < CUT3 ? L[i][1] : L[i + 1][1]);
    const A = L[i], B = L[i + 1], h = B[0] - A[0], t = SC.clamp((s - A[0]) / h, 0, 1), o = {}, Z = i > 0 && !cut(i - 1) ? L[i - 1] : null, Y = i + 1 < n && !cut(i + 2) ? L[i + 2] : null, t2 = t * t, t3 = t2 * t;
    for (const k in A[1]) { const p = A[1][k], q = B[1][k], d = (q - p) / h, lim = m => d === 0 ? 0 : m, m0 = Z ? ((p - Z[1][k]) / (A[0] - Z[0]) + d) / 2 : 0, m1 = Y ? ((Y[1][k] - q) / (Y[0] - B[0]) + d) / 2 : 0, f = (m, e) => e * d <= 0 ? 0 : Math.sign(d) * Math.min(Math.abs(m), 3 * Math.abs(d), 3 * Math.abs(e)); const M0 = Z ? f(m0, (p - Z[1][k]) / (A[0] - Z[0])) : 0, M1 = Y ? f(m1, (Y[1][k] - q) / (Y[0] - B[0])) : 0; o[k] = (2 * t3 - 3 * t2 + 1) * p + (t3 - 2 * t2 + t) * h * M0 + (3 * t2 - 2 * t3) * q + (t3 - t2) * h * M1; } return o;
  }
  // everything that depends on how far the story has come (s = 0..4)
  function setAt(S, s, v) {
    const L = way(v), cam = along(L, s); S.s = s; S.at = s < CUT3 ? L[0][1] : L[L.length - 1][1]; S.nm = s > 2 ? E(s, 3.74, 3.98) : 1 - E(s, .03, .2); S.bk = .0026 * (s < 1 ? 1 - E(s, .08, .5) : E(s, 2.5, 2.9)); S.op = s < 1.15 ? E(s, .60, .84) : 1 - E(s, 1.24, 1.46);
    S.tn = s < 2.06 || s > 2.95 ? -999 : SC.lerp(16 + W3.TL + 4, -150, (s - 2.06) / .74); S.mi = E(s, 3.24, 3.43) * (1 - E(s, 3.50, 3.72)); S.v = s > 3.46 ? 0 : 9; S.ps = s > 3.5 ? .0 : 0; S.wind = 1; S.fy = (v.asp > 1.05 ? .52 : .42) - 1.2 * E(s, .02, .22); S.focus = s > .6 && s < 1.35 ? 3.6 : s >= CUT3 ? 9.1 : s > 1.7 && s < 2.5 ? 9 : 30; S.blur = s > .6 && s < 1.35 ? .004 : 0; return cam;
  }

  const fontOf = wi => (getComputedStyle(wi).getPropertyValue('--fs') || '').split(',')[0].replace(/["']/g, '').trim() || 'El Messiri';
  const ready = (font, text) => Promise.race([Promise.all([document.fonts.load(`40px "${font}"`, text || 'وعد'), document.fonts.load('600 40px "Cormorant Garamond"', '&')]), new Promise(r => setTimeout(r, 1800))]).catch(() => {});
  const hourOf = t => { const m = /^(\d+):(\d+)/.exec(t || ''); return m ? +m[1] + m[2] / 60 : null; };
  const textOf = e => (e ? e.textContent : '').replace(/\s+/g, ' ').replace(/ ?& ?/, ' & ').trim();

  function mount(wi, frame, tpl, scroller) {
    if (tpl.st !== 'safar') return;
    Object.entries(vars(tpl)).forEach(([k, v]) => wi.style.setProperty(k, v));
    const stage = document.createElement('div'); stage.className = 'tn-stage'; wi.prepend(stage); const veil = document.createElement('div'); veil.className = 'tn-veil';
    if (frame) { const x = scroller.clientHeight || 588; stage.style.height = x + 'px'; stage.style.marginBottom = -x + 'px'; }
    const dir = wi.dir === 'ltr' ? -1 : 1, rm = SC.RM(), gaps = [...wi.querySelectorAll('.tn-gap')], end = wi.querySelector('.tn-end'), hero = wi.querySelector('.st-hero');
    let last = null, was = 0, vh = 0, s = 0, sc = null, hold = 0, turn = 0, to = 0, mine = 0, met = 0, seen = false; const guest = { on: false };
    // the first scroll already leads through the arch; every open stretch then takes the way on
    const story = ft => { let x = .30 * SC.clamp((ft - wi.getBoundingClientRect().top) / Math.max(1, vh * 1.25), 0, 1); const step = (to, p) => { x += (to - x) * SC.clamp(p, 0, 1); }; gaps.forEach(g => { const r = g.getBoundingClientRect(); step(+g.dataset.sea, (vh * .80 - (r.top - ft)) / (r.height * .74)); }); if (end) step(4, (vh * 1.5 - (end.getBoundingClientRect().top - ft)) / (vh * 1.36)); return x; };
    const open = [hero, ...gaps, end].filter(Boolean), words = ft => { let c = 0; open.forEach(g => { const r = g.getBoundingClientRect(); c += Math.max(0, Math.min(r.bottom - ft, vh) - Math.max(r.top - ft, 0)) / vh; }); return 1 - E(c, .3, .8); };
    gallery(wi, dir); const hour = hourOf(wi.dataset.at || (hero && hero.dataset.at)), text = textOf(wi.querySelector('.names')), font = fontOf(wi), most = wi.classList.contains('boxed') ? .28 : tpl.dark ? .62 : .78;
    const start = () => { if (!stage.isConnected) return; stage.append(veil); sc = W3.create(stage, {
      theme: th, solo, hour, names: () => W3.names(text, font, dir < 0), still: rm,
      skip: () => { if ((frame || document).querySelector('.op:not(.gone)')) return true; const r = stage.getBoundingClientRect(); return r.bottom <= 0 || r.top >= innerHeight; },
      tick(S, now, v) {
        const ft = frame ? scroller.getBoundingClientRect().top : 0, t = ft - wi.getBoundingClientRect().top; vh = stage.clientHeight; v.frame = !!frame;
        const d = last == null ? 0 : t - last, snap = last == null || rm || Math.abs(d) > vh * 1.6, q = story(ft);
        const ease = 1 - Math.exp(-Math.min(.12, (now - was) / 1000) * 5.6); was = now; // by the clock, so a slow phone arrives as soon as a fast one
        s = snap ? q : SC.lerp(s, q, ease); if (Math.abs(s - q) < .0006) s = q; if (rm) s = Math.round(s);
        stage.dataset.s = s.toFixed(2); S.cam = setAt(S, s, v); if (hold && now > hold) { hold = 0; to = 0; } turn += (to - turn) * ease * (hold ? 1 : .5); S.cam.yaw -= turn * .16; S.cam.x += turn * (s > .6 && s < 1.35 ? .25 : .8);
        const w = words(ft); S.soft = snap ? w : SC.lerp(S.soft, w, Math.min(1, ease * 1.3)); S.nm *= 1 - S.soft; veil.style.opacity = (S.soft * most).toFixed(3); const k = s > 3.97 ? 2 : 0; if (k && k !== met && !rm && !snap) S.joy(); met = k; if (!seen) { seen = true; requestAnimationFrame(() => wi.classList.add('b3')); }
        mine = guest.on ? (rm ? 1 : Math.min(1, mine + (s > 3.3 ? .012 : 0))) : 0; S.mine = mine; if (d && sc && sc.touch) sc.touch(); last = t;
      }
    }); }; const th = W3.theme(tpl), solo = !!hero && hero.dataset.pair === '0'; setTimeout(() => { if (SC.supported()) Promise.all([W3.prepare(th, solo), ready(font, text)]).then(start); }, 0);
    // a touch sounds the whistle; a sideways drag looks round, and the view comes back by itself
    const wake = () => { if (!sc || !sc.state || rm) return; sc.state.joy(); if (sc.touch) sc.touch(); }, look = x => { if (!sc || !sc.state || rm) return; if (!hold) sc.state.gust = .8; to = SC.clamp(x, -1, 1); hold = performance.now() + 1800; if (sc.touch) sc.touch(); };
    [hero, end, ...gaps].forEach(el => { if (!el) return; let p = null;
      el.addEventListener('pointerdown', e => { if (!e.target.closest('a,button')) p = { x: e.clientX, y: e.clientY, side: false, t: to }; });
      el.addEventListener('pointermove', e => { if (!p) return; const dx = Math.abs(e.clientX - p.x), dy = Math.abs(e.clientY - p.y); if (!p.side) { if (dy > 10 && dy > dx) { p = null; return; } if (dx < 8) return; p.side = true; try { el.setPointerCapture(e.pointerId); } catch (x) {} } look(p.t + (e.clientX - p.x) / stage.clientWidth * 2.2); });
      el.addEventListener('pointerup', e => { if (p && !p.side) wake(); p = null; }); el.addEventListener('pointercancel', () => { p = null; });
    });
    // the button and the arrow keys do the same
    const tap = hero && hero.querySelector('.tn-tap');
    if (tap) { tap.addEventListener('click', wake); tap.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); look(to + (e.key === 'ArrowLeft' ? -.4 : .4)); } }); }
    replies(wi, guest);
  }

  // an accepted reply stamps the ticket, and a case more stands on the platform. The state is read from the form that the invitation itself fills
  const BOAT = '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" aria-hidden="true"><path d="M4 11h32v6a3.5 3.5 0 0 0 0 7v6H4v-6a3.5 3.5 0 0 0 0-7Z"/><path d="M14 21l4 4 8-9"/></svg>';
  function replies(wi, guest) {
    const form = wi.querySelector('#rsvp form'), done = form && form.querySelector('.done'); if (!done) return;
    const show = () => { const b = form.querySelector('[data-att="yes"]'), yes = !done.hidden && !!b && b.getAttribute('aria-pressed') === 'true', box = form.querySelector('.tn-boat'); guest.on = yes; if (!yes) { if (box) box.remove(); return; } if (box) return; const n = document.createElement('p'); n.className = 'tn-boat'; n.setAttribute('role', 'status'); n.innerHTML = BOAT + '<span>خُتمت تذكرتكم، ومقعدكم محجوز</span>'; done.after(n); };
    show(); new MutationObserver(show).observe(done, { childList: true, attributes: true, attributeFilter: ['hidden'] });
  }

  // the photos: swipe or use the buttons
  function gallery(wi, dir) {
    wi.querySelectorAll('.tn-gal').forEach(el => {
      const F = [...el.children], nav = el.nextElementSibling, n = F.length, has = nav && nav.matches('.tn-nav'); let i = 0, x0 = null, dx = 0;
      const lay = f => F.forEach((e, j) => { const o = j - i + f, a = Math.min(3, Math.abs(o)); e.style.setProperty('--q', (SC.clamp(o, -1, 1) * -dir).toFixed(3)); e.style.setProperty('--v', a <= 1.02 ? 'visible' : 'hidden'); e.style.setProperty('--vd', a <= 1.02 ? '0s' : '.9s'); e.style.zIndex = j + 1; });
      const show = k => { i = SC.clamp(k, 0, n - 1); lay(0); F.forEach((e, j) => e.toggleAttribute('aria-hidden', j !== i)); if (has) { nav.children[1].textContent = `${i + 1} / ${n}`; nav.children[dir > 0 ? 2 : 0].disabled = !i; nav.children[dir > 0 ? 0 : 2].disabled = i === n - 1; } };
      if (has) nav.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) show(i - b.dataset.go * dir); }); // in Arabic the next one waits on the left
      el.addEventListener('pointerdown', e => { x0 = e.clientX; dx = 0; el.classList.add('drag'); });
      el.addEventListener('pointermove', e => { if (x0 == null) return; dx = e.clientX - x0; lay(-dx * dir / el.clientWidth); });
      const upp = e => { if (x0 == null) return; x0 = null; el.classList.remove('drag'); if (e.type === 'pointerup' && Math.abs(dx) < 6) return show(i === n - 1 ? 0 : i + 1); show(Math.abs(dx) > 36 ? i + Math.sign(dx) * dir : i); };
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => el.addEventListener(t, upp)); show(0);
    });
  }

  // the «traindepart» opening
  const OPEN_CSS = `.op-traindepart .hgl{position:absolute;inset:0;background-position:center;background-size:cover}
  .op-traindepart .hgl-n{position:absolute;inset:11% 0 auto;text-align:center;font-size:clamp(38px,12vw,64px);line-height:1.3;z-index:2;text-shadow:var(--sh)}.op-traindepart .hgl-n small{display:block;font-size:.4em}.op-traindepart.gl3 .hgl-n{width:1px;height:1px;overflow:hidden;clip-path:inset(50%);inset:0}
  .op-traindepart>.to{top:12%!important}.op-traindepart>.hint{bottom:9%}
  .op-traindepart>.to,.op-traindepart>.hint{width:max-content;max-width:84%;inset-inline:0;margin-inline:auto;padding:7px 20px;border-radius:99px;background:var(--pc);color:var(--pi)!important;box-shadow:0 10px 16px -10px rgba(20,10,50,.6)}
  @media(max-height:520px){.op-traindepart>.to{top:3%}.op-traindepart>.hint{bottom:3%}}`;
  // u seconds after the touch: the whistle, steam at the wheels, the rods begin to move; the camera rises along the engine and stays behind until the whole train is seen
  function openAt(S, u, v) {
    const L = way(v), hero = L[0][1], wide = v.asp > 1.05, P = (x, y, z, yaw, pitch, hv, sy) => ({ x, y, z, yaw, pitch, hv, sx: 0, sy }), K = [[0, P(6.6, 1.15, wide ? 4.6 : 5.2, wide ? .92 : .80, -.10, .42, -.04)], [1.7, P(6.9, 1.25, wide ? 4.9 : 5.5, .84, -.10, .42, -.04)], [3.6, P(10.5, 3.3, 9.5, .86, .0, .42, -.05)], [6.4, hero], [99, hero]];
    setAt(S, 0, v); S.cam = along(K.map(q => [q[0] - 50, q[1]]), Math.max(0, u) - 50); S.v = 9 * sm(1.0, 5.6, u); S.ps = .55 + .75 * sm(0, .5, u) * (1 - sm(1.6, 4.6, u)) - .55 * sm(2.5, 5, u); S.fy -= 1.6 * (1 - sm(4.6, 6.6, u)); S.nm = SC.clamp((u - 6.1) / 1.9, 0, 1); S.focus = u < 3 ? 7 : 30; if (u > .05 && !S.was) { S.was = 1; S.joy(); }
  }
  const scene = (p, o) => ({
    wait: SC.RM() ? 50 : SC.supported() ? 8000 : 700,
    html: `<div class="hgl"></div><div class="hgl-n">${o.nm}<small>${o.date || ''}</small></div>`,
    after(d) {
      if (!document.getElementById('waad-traindepart-css')) { const s = document.createElement('style'); s.id = 'waad-traindepart-css'; s.textContent = OPEN_CSS; document.head.appendChild(s); }
      const own = o.tpl && o.tpl.lux && o.tpl.lux.sea, tpl = own ? o.tpl : window.WaadTemplates.resolve(o.tpl && o.tpl.dark ? 'safarnight' : 'safar', [], null), V = vars(tpl);
      d.style.setProperty('--pc', p.card); d.style.setProperty('--pi', p.ink); d.style.setProperty('--sh', V['--sh']);
      const host = d.querySelector('.hgl'), nm = d.querySelector('.hgl-n'), ne = nm.querySelector('.nm') || nm, text = textOf(ne), font = (o.tpl && o.tpl.f && o.tpl.f.s) || fontOf(ne); nm.style.color = V['--sky'];
      if (!SC.supported()) { host.style.backgroundImage = `url(${poster(tpl)})`; return; } d.classList.add('gl3');
      const dir = (o.data && o.data.lang === 'en') || document.documentElement.dir === 'ltr' ? -1 : 1; let t0 = 0;
      const th = W3.theme(tpl), O = window.WaadCore.OCC[(o.data || {}).occasion], solo = !!O && !O.pair; Promise.all([W3.prepare(th, solo), ready(font, text)]).then(() => { if (!host.isConnected) return; W3.create(host, { theme: th, names: () => W3.names(text, font, dir < 0), solo, still: true, tick(S, now, v) {
        if (d.classList.contains('go') && !t0) t0 = now; const u = t0 ? (now - t0) * (d.pace || 1) / 1000 : 0, rm = SC.RM(); v.frame = host.clientHeight < 640 && host.clientWidth < 340;
        if (rm) { S.cam = setAt(S, 0, v); S.nm = t0 ? 1 : 0; return; } openAt(S, u, v);
      } }); });
    }
  });

  window.WaadSafar = { patch, mount, setAt, openAt, ensureCss, vars, poster, scene };
})();
