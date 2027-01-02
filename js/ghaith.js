/* Waad — «ghaith»: a glasshouse in the rain (ghaith3d.js). A hand wipes the mist from the pane; the house stands lit, the names on its glass.
   Its doors open, and while the guest walks through it the rain stops and everything opens. The words borrow from the place: the days
   stand in a drop of water, the events on plant markers, the photos behind panes, the date on the sign of the door.
   Straight on the scene or in cards (.boxed). Also the «rainpane» opening. */
(function () {
  'use strict';
  const SC = window.WaadScene, W3 = window.WaadGhaith3D, E = SC.ease, sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mixp = (a, b, t) => { const o = {}; for (const k in a) o[k] = SC.lerp(a[k], b[k] == null ? a[k] : b[k], t); return o; };
  const CSS = `
  .wi.wi.st-ghaith{overflow:clip;--sheen:color-mix(in srgb,var(--rim) 13%,transparent);--rim:var(--ln3,#D9A184);--hl:color-mix(in srgb,var(--rim) 55%,transparent);--glass:color-mix(in srgb,var(--card) 94%,transparent);--veil:color-mix(in srgb,var(--vl,var(--so)) 95%,transparent)}
  .st-ghaith .gh-stage{position:sticky;top:0;height:100vh;height:100lvh;margin-bottom:-100vh;margin-bottom:-100lvh;z-index:0;overflow:hidden;background:var(--bg) var(--poster) 50% 50%/cover no-repeat;pointer-events:none}
  /* the still picture behind the live one, for the moment before it is ready and for devices without WebGL */
  @media(min-aspect-ratio:11/20){.st-ghaith .gh-stage{background:var(--bg)}.st-ghaith .gh-stage:before{content:"";position:absolute;inset:0;margin:auto;aspect-ratio:1/2;background:var(--poster) 50% 50%/100% 100% no-repeat;-webkit-mask:linear-gradient(90deg,transparent,#000 14% 86%,transparent);mask:linear-gradient(90deg,transparent,#000 14% 86%,transparent)}}
  /* the same parts in cards: enamel signs on two cords, a screw in every corner */
  .wi.wi.st-ghaith.boxed section:not(.gh-free)>.wrap,.wi.wi.st-ghaith.boxed .gh-ev{position:relative;width:calc(100% - 44px);box-sizing:border-box;max-width:440px;margin-inline:auto;padding:46px 30px 44px;border-radius:20px;background:radial-gradient(circle,var(--gd) 3.500px,transparent 4px) 14px 14px/10px 10px no-repeat,radial-gradient(circle,var(--gd) 3.500px,transparent 4px) calc(100% - 14px) 14px/10px 10px no-repeat,radial-gradient(circle,var(--gd) 3.500px,transparent 4px) 14px calc(100% - 14px)/10px 10px no-repeat,radial-gradient(circle,var(--gd) 3.500px,transparent 4px) calc(100% - 14px) calc(100% - 14px)/10px 10px no-repeat,var(--card);box-shadow:inset 0 0 0 2px var(--gd),inset 0 0 0 5px var(--card),inset 0 0 0 6px var(--hl),0 20px 30px -16px var(--shade2)}
  .wi.wi.st-ghaith.boxed section:not(.gh-free)>.wrap:before,.st-ghaith.boxed .gh-ev:before{content:"";position:absolute;bottom:calc(100% - 1px);inset-inline:24%;height:34px;pointer-events:none;background:linear-gradient(transparent,var(--gd)) 0 0/2px 100% no-repeat,linear-gradient(transparent,var(--gd)) 100% 0/2px 100% no-repeat}
  .wi.wi.st-ghaith.boxed .lx-cd{margin:16px auto 8px}
  .wi.wi.st-ghaith.boxed h2.gh-h{width:max-content;max-width:88%;box-sizing:border-box;margin:0 auto 12px;padding:8px 36px 12px;border-radius:14px;background:var(--card);box-shadow:inset 0 0 0 2px var(--gd)}
  .wi.wi.st-ghaith.boxed section.gh-free>.wrap{padding:0}
  .wi.wi.st-ghaith.boxed .gh-ev{margin-top:40px;padding:30px 28px 38px}.st-ghaith.boxed .gh-ev h3{font-family:var(--fs);font-weight:400;font-size:clamp(28px,8.4cqi,36px);margin:14px 0 6px}.st-ghaith.boxed .gh-lamp{margin:0 auto}
  .st-ghaith.boxed .gh-ev p{margin:4px 0}.st-ghaith.boxed .gh-ev p.m{color:var(--mu);font-size:14.5px}
  @container (min-width:1000px){
    W.st-ghaith.boxed section:not(.gh-free)>.wrap{max-width:860px;padding:74px 82px 64px}
    W.st-ghaith.boxed [data-s=letter]>.wrap:has(.gh-ph){max-width:980px;display:grid;grid-template-columns:350px 1fr;gap:0 58px;align-items:center;padding:70px 62px 62px}W.st-ghaith.boxed [data-s=letter]>.wrap:has(.gh-ph)>.gh-ic{grid-column:1/-1}
    W.st-ghaith.boxed [data-s=events]>.wrap{max-width:1000px;align-items:stretch}W.st-ghaith.boxed [data-s=events]>.wrap>.gh-h{flex:0 0 auto;margin-inline:30%}
    W.st-ghaith.boxed [data-s=events]>.wrap>.gh-ev{flex:0 1 calc(50% - 26px);max-width:450px;min-width:0;margin-inline:0;padding:32px 44px 46px}
  }
  
  .st-ghaith .gh-stage canvas{opacity:0;transition:opacity .5s}.st-ghaith .gh-stage canvas[data-ready]{opacity:1}
  .st-ghaith>:not(.gh-stage,.mus,.wlang){position:relative;z-index:1}
  .wi.wi.st-ghaith section{padding:44px 0 30px;background:none}
  .wi.wi.st-ghaith h2.sc{font-family:var(--fs);font-weight:400;font-size:clamp(30px,9cqi,42px)}
  /* no boxes: the words lie straight on the scene, on a soft veil of its own colour that fades away above and below */
  .wi.wi.st-ghaith:not(.boxed) section>.wrap{position:relative;width:100%;max-width:none;box-sizing:border-box;margin:0;padding:72px max(28px,50% - 245px) 80px;border:0;border-radius:0;box-shadow:none;background:none}
  .st-ghaith .gh-veil{position:absolute;inset:0;background:var(--vl,var(--bg));opacity:0;z-index:2;pointer-events:none}
  .wi.wi.st-ghaith:not(.boxed) :is(section,.gh-end){text-shadow:0 0 12px var(--vl)}.wi.wi.st-ghaith:not(.boxed) :is(p.m,.lead,.lx-card p){color:var(--ink)}
  .st-ghaith .gh-ic{display:block;width:112px;height:64px;margin:0 auto 10px;color:var(--ac)}.st-ghaith .gh-ic svg{display:block;width:100%;height:100%;overflow:visible}
  .st-ghaith .gh-ic .w{color:var(--rim)}.st-ghaith .gh-ic .s{stroke-dasharray:1}
  .wi.st-ghaith .lx-card{border:0;background:none;box-shadow:none;padding:6px 0 0;margin:0}.wi.st-ghaith .lx-card .lx-notch{display:none}
  .wi.wi.st-ghaith .lx-card:has(>.lx-pill){margin-top:30px;padding-top:38px}
  .wi.wi.st-ghaith .b{border-radius:5px}
  /* hero and closing: the words stand in the opening of the arch, the names between them */
  .wi.wi.st-ghaith .st-hero,.wi.wi.st-ghaith .gh-end{--tg:0 0 4px var(--gl),0 0 12px var(--gl),0 0 22px var(--gl);position:relative;min-height:100svh;display:flex;flex-direction:column;justify-content:flex-start;align-items:center;padding:11svh 20px 0!important;box-sizing:border-box;background:none;text-align:center;touch-action:manipulation}
  .wi.in-frame.in-frame.st-ghaith .st-hero{min-height:590px;padding-top:58px!important}.wi.in-frame.st-ghaith :is(.gh-hl,.gh-end .sc,.lx-to){font-size:14.5px;line-height:1.4}
  .wi.wi.st-ghaith :is(.st-hero .lx-to,.gh-hl,.gh-dt,.gh-tap,.gh-end .sc,.gh-end .gh-at,.gh-end .by){color:var(--sky)!important;font-weight:500;text-shadow:var(--tg)}
  .st-ghaith .st-hero .lx-to{margin:0 0 2px;padding:0;background:none;border:0;box-shadow:none;font-size:16px}
  .st-ghaith .gh-hl,.wi.st-ghaith .gh-end .sc{margin:0;font-family:var(--fb);font-size:clamp(14.5px,2.1svh,18px);line-height:1.5;max-width:min(62cqi,17em);text-wrap:balance}
  .st-ghaith .names,.wi.st-ghaith .gh-end .nm{position:absolute;top:36svh;left:50%;translate:-50% -50%;width:60cqi;max-width:420px;font-family:var(--fs);font-size:clamp(34px,11cqi,66px);line-height:1.25;margin:0;color:var(--ac);transition:opacity .4s}
  .st-ghaith .names.gh-long{font-size:clamp(28px,8.5cqi,54px)}.st-ghaith .names.gh-xlong{font-size:clamp(24px,7cqi,46px)}
  .wi.in-frame.st-ghaith :is(.names,.gh-end .nm){top:212px}
  .st-ghaith .names i{font-style:normal;font-size:.5em;color:inherit;padding:0 .18em;vertical-align:.16em}
  /* once the live picture is up, the names are written in gold in the water; the written ones stay for readers */
  .wi.wi.st-ghaith.b3 :is(.names,.gh-end .nm){opacity:0!important}
  .st-ghaith .gh-dt,.wi.st-ghaith .gh-end .gh-at{position:absolute;top:49.5svh;inset-inline:0;margin:0 auto;max-width:12.5em;text-wrap:balance;font-size:18px;line-height:1.6}.st-ghaith .gh-dt b{font-weight:500}
  .wi.in-frame.st-ghaith :is(.gh-dt,.gh-end .gh-at){top:292px}
  .wi.wi.wi.st-ghaith .lx-cd div:first-child :is(b,span),.st-ghaith .gh-lamp{text-shadow:none!important}
  .wi.wi.st-ghaith .st-hero .lx-to{margin-bottom:4px}
  .wi.wi.st-ghaith :is(.gh-tap,.gh-end .by){background:var(--card);border-radius:99px;text-shadow:none!important}.wi.wi.st-ghaith .gh-tap{box-shadow:0 10px 18px -10px var(--shade)}.wi.wi.st-ghaith .gh-end .by{padding:4px 16px 6px}
  .wi.wi.st-ghaith .gh-end .nm{color:var(--sky)!important}.wi.wi.st-ghaith .st-hero .names{color:var(--ac0,var(--ac))}
  /* the date: an enamel sign on the door, and again before the couple */
  .wi.wi.wi.st-ghaith :is(.gh-dt,.gh-end .gh-at){width:max-content;max-width:min(74cqi,17em);padding:8px 24px 11px;box-sizing:border-box;border-radius:14px;background:var(--card);color:var(--ink)!important;text-shadow:none!important;box-shadow:inset 0 0 0 2px var(--gd),0 10px 16px -8px var(--shade);line-height:1.5}
  .wi.wi.wi.st-ghaith :is(.gh-dt,.gh-end .gh-at):before{inset:auto;bottom:calc(100% - 1px);left:22%;width:56%;height:18px;z-index:0;background:linear-gradient(transparent,var(--gd)) 0 0/2px 100% no-repeat,linear-gradient(transparent,var(--gd)) 100% 0/2px 100% no-repeat}.wi.wi.wi.st-ghaith .gh-end .gh-at:before{display:none}
  .wi.wi.wi.st-ghaith.st-ghaith:not(.in-frame) .gh-end{padding-top:5svh!important}.wi.wi.wi.st-ghaith:not(.in-frame) .gh-dt{top:50.5svh}.wi.wi.wi.st-ghaith:not(.in-frame) .gh-end .gh-at{top:78svh}.wi.in-frame.in-frame.st-ghaith .gh-end{padding-top:28px!important}.wi.wi.in-frame.st-ghaith .gh-end .gh-at{top:452px;font-size:14.5px}.wi.wi.in-frame.st-ghaith .gh-dt{top:312px;font-size:14.5px}
  /* the brightest part of the sky lies behind the date: a soft dusk with no edge under it */
  .st-ghaith :is(.gh-dt,.gh-hl,.gh-end .gh-at,.gh-end .sc){isolation:isolate}.st-ghaith :is(.gh-dt,.gh-hl,.gh-end .gh-at,.gh-end .sc):before{content:"";position:absolute;inset:-26px -34px;z-index:-1;background:radial-gradient(closest-side,var(--gs),transparent);pointer-events:none}.st-ghaith :is(.gh-hl,.gh-end .sc){position:relative}
  .st-ghaith .gh-tap{position:absolute;bottom:max(2.2svh,16px);left:50%;translate:-50% 0;display:flex;align-items:center;gap:8px;width:max-content;min-height:44px;padding:6px 20px;border:0;cursor:pointer;background:none;font:500 14.5px var(--fb)}
  .wi.in-frame.st-ghaith .gh-tap{bottom:8px}.st-ghaith .gh-tap svg{width:20px;height:20px;color:inherit}
  .st-ghaith .gh-gap{height:calc(170svh*var(--gp,1));touch-action:pan-y}.wi.in-frame.st-ghaith .gh-gap{height:calc(960px*var(--gp,1))}
  .st-ghaith .gh-ph{position:relative;margin:4px auto 30px;max-width:340px;padding:0;background:none}
  .st-ghaith .gh-ph img{display:block;width:100%;aspect-ratio:4/5;object-fit:cover;border-radius:170px 170px 12px 12px;box-shadow:0 0 0 8px var(--card),0 0 0 9px var(--gd),0 22px 30px -14px var(--shade)}
  .st-ghaith .gh-band{width:calc(100% - 44px);max-width:470px;margin:0 auto}.st-ghaith .gh-band .gh-ph{margin:0}
  /* countdown: the days in a drop of water, the rest in three small ones */
  .wi.wi.st-ghaith .lx-cd{display:grid;grid-template-columns:repeat(3,1fr);gap:16px 12px;max-width:310px;margin:18px auto 0;padding:0;border:0;background:none;box-shadow:none}.wi.wi.st-ghaith .lx-cd em{display:none}
  .wi.wi.st-ghaith .lx-cd div{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;max-width:none;min-width:0;padding:0;border:0;background:none;box-shadow:none;-webkit-mask:none}
  .wi.wi.st-ghaith .lx-cd b{display:grid;place-items:center;width:76px;height:94px;box-sizing:border-box;padding:.95em 0 0;border-radius:0;font-family:var(--fb);font-weight:500;font-size:28px;line-height:1;color:var(--dri);text-align:center;font-variant-numeric:tabular-nums;text-shadow:none!important;background:var(--drop) 50%/100% 100% no-repeat;box-shadow:none}
  .wi.wi.st-ghaith .lx-cd span{font-size:14.5px;color:var(--ink);text-shadow:none!important}
  .wi.wi.st-ghaith .lx-cd div:first-child{grid-column:1/-1;position:relative;width:220px;height:272px;margin:0 auto;padding:78px 0 0;box-sizing:border-box;gap:0;background:var(--drop) 50%/100% 100% no-repeat}.wi.wi.st-ghaith .lx-cd div:first-child b{width:auto;height:auto;padding:0;background:none;font-size:62px;line-height:1.15}.wi.wi.st-ghaith .lx-cd div:first-child span{font-size:17px;color:var(--dri)}
  .wi.wi.st-ghaith:not(.boxed) h2.gh-h{margin:0 0 30px}
  .wi.wi.wi.st-ghaith .lx-cd div:not(:first-child) b{font-size:28px!important}
  /* the events: beside each a plant marker with the day of the month */
  .st-ghaith .gh-lamp{position:relative;isolation:isolate;display:grid;place-items:center;width:66px;height:112px;padding:0 0 38px;box-sizing:border-box;font:500 27px/1 var(--fb);color:var(--ink);font-style:normal;font-variant-numeric:lining-nums;background:var(--mark) 50%/100% 100% no-repeat;text-shadow:none!important}
  .wi.wi.st-ghaith:not(.boxed) .gh-ev{position:relative;display:grid;grid-template-columns:auto minmax(0,1fr);gap:0 22px;width:100%;max-width:430px;box-sizing:border-box;margin:0 auto;padding:0 0 46px;text-align:start}.st-ghaith:not(.boxed) .gh-ev>:not(.gh-lamp){grid-column:2}.st-ghaith:not(.boxed) .gh-lamp{grid-row:1/span 9}
  .st-ghaith:not(.boxed) .gh-ev h3{font-family:var(--fs);font-weight:400;font-size:clamp(30px,9cqi,40px);line-height:1.3;margin:0 0 4px}
  .st-ghaith .gh-ev>.sti{display:none}
  .st-ghaith:not(.boxed) .gh-ev p{margin:3px 0}.wi.wi.st-ghaith:not(.boxed) .gh-ev p+div{justify-content:flex-start}.st-ghaith:not(.boxed) .gh-ev p.m{color:var(--mu);font-size:14.5px}
  /* photos: behind the panes of a window, drops on the glass */
  .st-ghaith .gh-gal{position:relative;width:min(74cqi,330px);aspect-ratio:4/5;margin:30px auto 36px;overflow:hidden;border-radius:150px 150px 10px 10px;box-shadow:0 0 0 9px var(--card),0 0 0 10.500px var(--gd),0 24px 34px -14px var(--shade);touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none}
  .st-ghaith .gh-gal:after{content:"";position:absolute;inset:0;z-index:20;border-radius:inherit;pointer-events:none;box-shadow:inset 0 2px 10px rgba(0,0,0,.35);background:var(--dots) 0 0/150px 190px}
  .st-ghaith .gh-gal figure{position:absolute;inset:0;margin:0;transform:translateX(calc(var(--q)*100%));visibility:var(--v);transition:transform .8s cubic-bezier(.55,.05,.2,1),visibility 0s var(--vd,0s);pointer-events:none}
  .st-ghaith .gh-gal.drag figure{transition:none}
  .st-ghaith .gh-gal img{display:block;width:100%;height:100%;object-fit:cover;pointer-events:none}
  .st-ghaith .gh-nav{position:relative;display:flex;justify-content:center;align-items:center;gap:14px;direction:ltr;z-index:30}
  .st-ghaith .gh-nav button{width:48px;height:48px;border:1px solid var(--hl);border-radius:50%;background:var(--card);color:var(--ink);cursor:pointer;display:grid;place-items:center}
  .st-ghaith .gh-nav button[disabled]{opacity:.4;cursor:default}
  .st-ghaith .gh-nav svg{width:20px;height:20px}.st-ghaith .gh-nav span{min-width:64px;text-align:center;color:var(--ink);font-size:15px}
  /* closing */
  .wi.wi.st-ghaith .gh-end{margin-top:calc(112svh*var(--gp,1))}
  .wi.in-frame.in-frame.st-ghaith .gh-end{min-height:588px;margin-top:calc(640px*var(--gp,1));padding-top:72px!important}
  .wi.st-ghaith .gh-end .wrap{padding:0;position:static}
  .wi.st-ghaith .gh-end .by{position:absolute;bottom:max(2.6svh,20px);left:50%;translate:-50% 0;width:max-content;margin:0;font-size:13px}.wi.st-ghaith .gh-end .by a{color:inherit}
  .wi.in-frame.st-ghaith .gh-end .by{bottom:14px}
  @media(prefers-reduced-motion:no-preference){.st-ghaith .gh-tap svg{animation:ghTap 3.4s ease-in-out infinite}
    .wi.wi.st-ghaith .gh-ic.rv{opacity:1;transform:none}.st-ghaith .gh-ic .s{transition:stroke-dashoffset 1.6s cubic-bezier(.5,.1,.3,1) .15s}.st-ghaith .gh-ic.rv:not(.rv-in) .s{stroke-dashoffset:1}.st-ghaith .gh-ic :is(.h,.bn){transition:opacity .9s 1.1s,transform 1.1s 1.1s;transform-origin:56px 0}.st-ghaith .gh-ic.rv:not(.rv-in) :is(.h,.bn){opacity:0}.st-ghaith .gh-ic.rv:not(.rv-in) .h{transform:translateY(-14px)}}
  @media(prefers-reduced-motion:reduce){.st-ghaith .gh-gal figure{transition:none}}
  @keyframes ghTap{50%{transform:translateY(-3px)}}
  .wi.wi.st-ghaith #rsvp form{width:100%;box-sizing:border-box}
  .wi.wi.st-ghaith #rsvp form :is(button,input,select),.wi.wi.st-ghaith .wf :is(button,input){min-height:46px}.st-ghaith .gh-boat{display:flex;align-items:center;justify-content:center;gap:10px;margin:14px 0 0;color:var(--ac);font-size:15.5px}.st-ghaith .gh-boat svg{width:30px;height:30px;flex:none}
  @media(max-aspect-ratio:1/2){.wi.wi.wi.st-ghaith:not(.in-frame) :is(.st-hero,.gh-end){padding-top:clamp(52px,8.2svh,84px)!important}}
  @media(orientation:landscape) and (min-height:521px){.wi.wi.wi.st-ghaith:not(.in-frame) :is(.st-hero,.gh-end){padding-top:9.5svh!important}.wi.wi.wi.st-ghaith:not(.in-frame) :is(.gh-hl,.gh-end .sc){max-width:min(46svh,21em)}.wi.wi.wi.st-ghaith:not(.in-frame) :is(.gh-dt,.gh-end .gh-at){max-width:44svh}}
  @media(orientation:landscape) and (max-height:520px){.wi.wi.wi.st-ghaith:not(.in-frame) :is(.gh-hl,.gh-dt,.gh-end .sc,.gh-end .gh-at,.lx-to){font-size:12.5px;line-height:1.35;max-width:48svh;margin-bottom:0}.wi.wi.wi.st-ghaith:not(.in-frame) .gh-tap{display:none}.wi.wi.wi.st-ghaith:not(.in-frame) .names{font-size:30px}}
  @container (min-width:1000px){
    W.st-ghaith .lx-to{font-size:20px}W.st-ghaith :is(.gh-hl,.gh-dt,.gh-end .gh-at,.gh-end .sc){font-size:clamp(18px,2.5svh,28px)}
    W.st-ghaith:not(.boxed) section[data-s]>.wrap{max-width:900px;padding-inline:80px}
    W.st-ghaith .lx-cd{max-width:360px}
    W.st-ghaith [data-s=rsvp] .lx-card{padding:0}
    W.st-ghaith:not(.boxed) [data-s=letter]>.wrap:has(.gh-ph){display:grid;grid-template-columns:320px minmax(0,1fr);gap:0 54px;align-items:center}W.st-ghaith:not(.boxed) [data-s=letter]>.wrap:has(.gh-ph)>.gh-ic{grid-column:1/-1}
    W.st-ghaith [data-s=faq]>.wrap>.gh-ic{grid-column:1/-1}W.st-ghaith .gh-ph{margin:0}W.st-ghaith .gh-band{max-width:470px}
    W.st-ghaith .gh-gal{width:320px}
  }`.replace(/\bW(?=\.)/g, '.wi.wi.wi');
  let done = false;
  function ensureCss() { if (done) return; done = true; const s = document.createElement('style'); s.id = 'waad-ghaith-css'; s.textContent = CSS; document.head.appendChild(s); }
  const poster = (tpl, small) => `img/art/ghaith${tpl.va ? '-' + tpl.va : ''}${small ? '-t' : ''}.webp`;
  const svg = (w, h, x) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}' preserveAspectRatio='none'>${x}</svg>`)}")`;
  // a drop of water; a plant marker on its stake; drops on a pane
  const DROP = svg(220, 272, "<defs><linearGradient id='a' x1='.3' y1='0' x2='.6' y2='1'><stop offset='0' stop-color='KK1'/><stop offset='.55' stop-color='KK2'/><stop offset='1' stop-color='KK3'/></linearGradient><radialGradient id='b' cx='.5' cy='.92' r='.62'><stop offset='0' stop-color='KK4' stop-opacity='.85'/><stop offset='1' stop-color='KK4' stop-opacity='0'/></radialGradient></defs><path id='p' d='M110 6C134 62 206 112 206 170A96 96 0 0 1 14 170C14 112 86 62 110 6Z' fill='url(#a)'/><path d='M110 6C134 62 206 112 206 170A96 96 0 0 1 14 170C14 112 86 62 110 6Z' fill='url(#b)'/><path d='M110 6C134 62 206 112 206 170A96 96 0 0 1 14 170C14 112 86 62 110 6Z' fill='none' stroke='#FFFFFF' stroke-opacity='.45' stroke-width='3'/><path d='M46 128C54 106 70 92 82 76' fill='none' stroke='#FFFFFF' stroke-width='9' stroke-linecap='round' stroke-opacity='.75'/><circle cx='37' cy='152' r='5' fill='#FFFFFF' fill-opacity='.75'/><path d='M150 246C172 238 188 220 193 198' fill='none' stroke='#FFFFFF' stroke-width='5' stroke-linecap='round' stroke-opacity='.45'/>");
  const MARK = svg(66, 112, "<path d='M28 60h10v42l-5 9-5-9Z' fill='#9A7650'/><path d='M8 16C22 14 26 8 33 2 40 8 44 14 58 16 63 17 64 20 64 24V62C64 68 60 71 55 71H11C6 71 2 68 2 62V24C2 20 3 17 8 16Z' fill='KK1' stroke='KK2' stroke-width='2'/><path d='M11 21C23 19 28 14 33 9 38 14 43 19 55 21 58 22 59 23 59 26V60C59 64 57 66 53 66H13C9 66 7 64 7 60V26C7 23 8 22 11 21Z' fill='none' stroke='KK2' stroke-opacity='.55'/><circle cx='33' cy='15' r='1.800' fill='KK2'/>");
  const DOTS = svg(150, 190, [[18, 24, 4], [60, 12, 2.4], [104, 40, 5], [134, 18, 2.6], [40, 66, 3], [84, 88, 3.6], [128, 96, 2.4], [14, 112, 2.6], [58, 130, 4.6], [106, 146, 3], [140, 160, 4], [30, 168, 3], [76, 178, 2.2]].map(([x, y, r]) => `<g><ellipse cx='${x}' cy='${y}' rx='${r}' ry='${r * 1.16}' fill='#FFFFFF' fill-opacity='.24'/><path d='M${x - r * .7} ${y + r * .35}A${r} ${r} 0 0 0 ${x + r * .7} ${y + r * .35}' stroke='#FFFFFF' stroke-opacity='.8' stroke-width='${r * .3}' fill='none'/><circle cx='${x - r * .3}' cy='${y - r * .45}' r='${r * .22}' fill='#FFFFFF' fill-opacity='.9'/></g>`).join(''));
  function vars(tpl) { const k = tpl.dark, L = tpl.lux || {}; return { '--poster': `url(${poster(tpl)})`, '--drop': (L.drop || ['#BFD6DA', '#4C7883', '#28525E', '#D98F8C']).reduce((a, c, i) => a.replace(new RegExp('KK' + (i + 1), 'g'), encodeURIComponent(c)), DROP), '--dri': L.dri || '#FFFFFF', '--ac0': L.ac0 || tpl.p.accent, '--mark': MARK.replace(/KK1/g, encodeURIComponent(tpl.p.card)).replace(/KK2/g, encodeURIComponent(L.gd || '#C39A4C')), '--dots': DOTS, '--shade2': k ? 'rgba(4,4,20,.55)' : 'rgba(30,44,34,.28)', '--sgn': L.sgn || tpl.p.ink, '--tl': L.tile || '#1F5A4C', '--t2': L.tile2 || '#2F6A5C', '--gd': L.gd || '#B98842', '--ln3': L.line || '#B98842', '--shade': k ? 'rgba(4,8,30,.7)' : 'rgba(30,44,34,.40)', '--sky': L.sky || tpl.p.ink, '--sh': k ? '0 1px 16px rgba(6,10,40,.8)' : '0 0 14px rgba(240,245,242,.9)', '--gs': L.gs || (k ? 'rgba(8,20,34,.50)' : 'rgba(236,242,240,.60)'), '--gl': L.gl || (k ? 'rgba(10,16,50,.9)' : 'rgba(240,245,242,.95)'), '--vl': L.veil || tpl.p.bg }; }

  // a glasshouse, a drop over it
  const emblem = `<i class="gh-ic" data-rv aria-hidden="true"><svg viewBox="0 0 112 64" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path class="s" pathLength="1" d="M26 60V38C26 26 42 20 56 13 70 20 86 26 86 38V60Z"/><path class="w s" pathLength="1" d="M26 38h60M41 60V24.500M71 60V24.500M49 60V44a7 7 0 0 1 14 0V60M56 13V37M56 44V60"/><path class="w s" pathLength="1" d="M6 60h100"/><path class="w s" pathLength="1" d="M16 60c-6-3-7-9-4-14 5 2 7 8 4 14ZM96 60c6-3 7-9 4-14-5 2-7 8-4 14Z"/><path class="h" d="M56 0c2 3 3.400 4.600 3.400 6.300a3.400 3.400 0 0 1-6.800 0C52.600 4.600 54 3 56 0Z" fill="currentColor" stroke="none"/></svg></i>`;

  function patch(S, c) {
    const { tpl, d, g, esc, nl, fmt, NM, events, photos, cover, T, h } = c;
    if (tpl.st !== 'ghaith') return;
    ensureCss();
    const { nwords, evBtns, pair, day, where } = h;
    const print = (src, alt) => `<div class="gh-ph" data-rv><img src="${esc(src)}" alt="${alt}" loading="lazy"></div>`;
    const ar = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;
    Object.keys(S).forEach(n => { if (typeof S[n] === 'string' && !/hero|letter|events|band|story|gallery|closing/.test(n)) S[n] = S[n].replace('<div class="wrap">', `<div class="wrap">${emblem}`); });
    if (S.countdown) S.countdown = S.countdown.replace('العدّ التنازلي<', 'باقي على يومنا<');
    const last = events.slice().sort((a, b) => String(a.date || '').localeCompare(String(b.date || ''))).pop() || {}, lt = last.date ? fmt(last.date, last.time, d.months) : null;
    const len = String(d.bride || '').length + (pair ? String(d.groom || '').length : 0), size = len > 24 ? ' gh-xlong' : len > 13 ? ' gh-long' : '';
    S.hero = `<header class="lx-hero st-hero" data-pair="${pair ? 1 : 0}">${g ? `<div class="lx-to" data-rv>إلى ${esc(g.name)}</div>` : ''}<p class="gh-hl" data-rv>${esc(d.headline || 'ندعوكم لحضور حفل زفافنا')}</p>
      <div class="names${size}" data-rv role="heading" aria-level="1">${nwords(d, NM, esc, pair ? '&amp;' : '')}</div>${day ? `<p class="gh-dt" data-rv="2"><b>${esc(day.day)}، ${esc(day.greg)}</b>${where ? `<br>${esc(where)}` : ''}</p>` : ''}<button class="gh-tap" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11Z"/><path d="M9.500 14.500a2.700 2.700 0 0 0 2.500 2.700"/></svg><span>هزّوا الغصن</span></button></header>`;
    S.letter = `<section><div class="wrap">${emblem}${cover ? print(cover, pair ? 'صورة العروسين' : 'صورة') : ''}<div><h2 class="sc" data-rv>${T('letter', esc(d.greeting || 'أحبّاءنا الأعزاء'))}</h2>${d.hosts || d.intro ? `<p class="lead" data-rv="1">${esc(d.hosts || '')} ${esc(d.intro || '')}</p>` : ''}${d.welcome ? `<p class="lead" data-rv="2" data-read>${nl(d.welcome)}</p>` : ''}</div></div></section>`;
    if (events.length) S.events = `<section class="gh-free"><div class="wrap"><h2 class="sc gh-h" data-rv>${T('events', 'المناسبات')}</h2>${events.map((e, i) => { const x = fmt(e.date, e.time, d.months); return `<article class="gh-ev" data-rv="${i % 2}">${e.date ? `<i class="gh-lamp" aria-hidden="true">${+String(e.date).slice(8, 10)}</i>` : ''}<h3>${esc(e.name)}</h3><p>${esc(x.day)}، ${esc(x.greg)}</p><p class="m">${esc(x.hijri)}</p><p>الساعة ${esc(x.time)}</p><p><b>${esc(e.venue)}</b></p>${e.address ? `<p class="m">${esc(e.address)}</p>` : ''}${evBtns(e)}</article>`; }).join('')}</div></section>`;
    const verse = d.showVerse && d.verse;
    S.band1 = verse ? `<section><div class="wrap">${emblem}<p class="lead" data-rv style="font-family:'Amiri',serif;margin:0 auto">﴿ ${esc(d.verse)} ﴾</p></div></section>` : photos[1] ? `<section class="gh-free"><div class="gh-band">${print(photos[1], 'صورة')}</div></section>` : '';
    S.band2 = '';
    if (d.story) S.story = `<section><div class="wrap">${emblem}<h2 class="sc" data-rv>${T('story', 'ومن هنا تبدأ حكايتنا')}</h2><p class="lead" data-read>${esc(d.story).replace(/\n/g, '<br>')}</p></div></section>`;
    const gp = photos.slice(verse ? 1 : 2), N = gp.length;
    S.gallery = N ? `<section><div class="wrap gh-pan">${emblem}<h2 class="sc" data-rv>${T('gallery', 'من قصتنا')}</h2><div class="gh-gal" role="group" aria-label="صور">${gp.map((u, i) => `<figure style="--q:${i ? 1 : 0};z-index:${i + 1}"${i ? ' aria-hidden="true"' : ''}><img src="${esc(u)}" alt="صورة ${i + 1}" loading="lazy" draggable="false"></figure>`).join('')}</div>${N > 1 ? `<div class="gh-nav"><button type="button" data-go="-1" aria-label="السابق">${ar('M15 5l-7 7 7 7')}</button><span aria-live="polite" dir="ltr">1 / ${N}</span><button type="button" data-go="1" aria-label="التالي">${ar('M9 5l7 7-7 7')}</button></div>` : ''}</div></section>` : '';
    S.closing = `<footer class="lx-close gh-end"><div class="wrap"><p class="sc" data-rv>${esc(d.closing || 'نتمنى أن نراكم')}</p><p class="nm" data-rv="1">${NM(d, ' و', esc)}</p>${lt ? `<p class="gh-at" data-rv="2">${esc(lt.day)}، ${esc(lt.greg)}<br><span>الساعة ${esc(lt.time)}</span></p>` : ''}</div><p class="by">صُنعت بحب مع <b>وعد</b></p></footer>`;
    // the open stretches, the last one first: to the tie, past the cloth, to the couple. A missing section hands its place on
    const gap = (keys, n) => { const k = keys.find(k => typeof S[k] === 'string' && S[k]); if (k) S[k] = S[k].replace(/^<(section|footer)([^>]*)>/, (m, t, a) => `<div class="gh-gap" data-sea="${n}" aria-hidden="true"></div>${m}`); };
    gap(['gallery', 'wishes', 'rsvp', 'closing'], 3); gap(['band1', 'story', 'gallery', 'rsvp', 'closing'], 2); gap(['countdown', 'events', 'timeline', 'band1', 'story', 'gallery', 'rsvp', 'closing'], 1);
  }

  const HV = .42, hvOf = a => a > 1.05 ? .335 : Math.max(.36, 1.80 / (9.4 * a));
  // the way of the camera, [place of the story, pose]: 0 before the house, through the doors, 1 on the way between the pots while it rains, 2 under the wisteria when the sun comes, 3 at the head of the long table, 4 before the ring
  function way(v) {
    const a = v.asp, wide = a > 1.05, hv = hvOf(a), P = (x, y, z, yaw, pitch, hv, sy) => ({ x, y, z, yaw, pitch, hv, sx: 0, sy }), sy = (Y, y, d) => .28 - (Y - y) / (d * hv);
    return [[0, P(0, W3.EY, W3.FH + .20, 0, 0, hv, sy(W3.NH, W3.EY, W3.FH))], [.36, P(0, 1.6, 4.4, 0, .02, HV, -.06)], [.62, P(0, 1.58, .3, 0, .02, HV, -.05)], [1, P(.12, 1.55, -1.7, .10, .03, HV, -.05)], [1.5, P(-.10, 1.55, -4.2, -.12, .0, HV, -.05)], [2, P(.05, 1.35, -5.6, .16, -.16, wide ? .42 : .50, -.02)], [2.5, P(.1, 1.8, -8.4, .02, .04, HV, -.04)], [3, P(wide ? .95 : .80, 1.72, -11.7, .30, .20, HV, .02)], [3.4, P(.25, 2.0, -11.4, .08, .08, HV, -.02)], [4, P(0, 2.1, W3.ZF - .55 + W3.FAR, 0, 0, hv, sy(W3.NY, 2.1, W3.FAR))]];
  }
  // a smooth line through the poses
  function along(L, s) {
    let i = 0; while (i < L.length - 2 && s > L[i + 1][0]) i++; const n = L.length - 1, A = L[i], B = L[i + 1], h = B[0] - A[0], t = SC.clamp((s - A[0]) / h, 0, 1), o = {}, Z = i > 0 ? L[i - 1] : null, Y = i + 1 < n ? L[i + 2] : null, t2 = t * t, t3 = t2 * t;
    for (const k in A[1]) { const p = A[1][k], q = B[1][k], d = (q - p) / h, f = e => e * d <= 0 ? 0 : Math.sign(d) * Math.min(Math.abs(d + e) / 2, 3 * Math.abs(d), 3 * Math.abs(e)), M0 = Z ? f((p - Z[1][k]) / (A[0] - Z[0])) : 0, M1 = Y ? f((Y[1][k] - q) / (Y[0] - B[0])) : 0; o[k] = (2 * t3 - 3 * t2 + 1) * p + (t3 - 2 * t2 + t) * h * M0 + (3 * t2 - 2 * t3) * q + (t3 - t2) * h * M1; } return o;
  }
  // everything that depends on how far the story has come (s = 0..4)
  function setAt(S, s, v) {
    S.s = s; S.last = s > 2; S.nm = s > 2 ? E(s, 3.78, 3.98) : 1 - E(s, .03, .18); S.dr = E(s, .10, .46); S.day = E(s, 1.35, 2.05); S.rn = 1 - E(s, 1.25, 1.85); S.gw = E(s, 1.3, 2.35); S.bow = E(s, 3.0, 3.9); S.pn = 0; S.wp = 0; S.wind = 1; S.focus = s < .3 ? 13 : s > 2.7 && s < 3.3 ? 2.6 : s > 3.6 ? 9.1 : 5; S.blur = s > .7 && s < 3.4 ? .0026 : 0; return along(way(v), s);
  }

  const fontOf = wi => (getComputedStyle(wi).getPropertyValue('--fs') || '').split(',')[0].replace(/["']/g, '').trim() || 'El Messiri';
  const ready = (font, text) => Promise.race([Promise.all([document.fonts.load(`40px "${font}"`, text || 'وعد'), document.fonts.load('600 40px "Cormorant Garamond"', '&')]), new Promise(r => setTimeout(r, 1800))]).catch(() => {});
  const textOf = e => (e ? e.textContent : '').replace(/\s+/g, ' ').replace(/ ?& ?/, ' & ').trim();

  function mount(wi, frame, tpl, scroller) {
    if (tpl.st !== 'ghaith') return;
    Object.entries(vars(tpl)).forEach(([k, v]) => wi.style.setProperty(k, v));
    const stage = document.createElement('div'); stage.className = 'gh-stage'; wi.prepend(stage); const veil = document.createElement('div'); veil.className = 'gh-veil';
    if (frame) { const x = scroller.clientHeight || 588; stage.style.height = x + 'px'; stage.style.marginBottom = -x + 'px'; }
    const dir = wi.dir === 'ltr' ? -1 : 1, rm = SC.RM(), gaps = [...wi.querySelectorAll('.gh-gap')], end = wi.querySelector('.gh-end'), hero = wi.querySelector('.st-hero');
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
        stage.dataset.s = s.toFixed(2); S.cam = setAt(S, s, v); if (hold && now > hold) { hold = 0; to = 0; } turn += (to - turn) * ease * (hold ? 1 : .5); S.cam.yaw -= turn * .16; S.cam.x += turn * .35;
        const w = words(ft); S.soft = snap ? w : SC.lerp(S.soft, w, Math.min(1, ease * 1.3)); S.nm *= 1 - S.soft; veil.style.opacity = (S.soft * most).toFixed(3); const k = s > 3.97 ? 2 : 0; if (k && k !== met && !rm && !snap) S.joy(); met = k; if (!seen) { seen = true; requestAnimationFrame(() => wi.classList.add('b3')); }
        mine = guest.on ? (rm ? 1 : Math.min(1, mine + (s > 3.3 ? .012 : 0))) : 0; S.mine = mine; if (d && sc && sc.touch) sc.touch(); last = t;
      }
    }); }; const th = W3.theme(tpl), solo = !!hero && hero.dataset.pair === '0'; setTimeout(() => { if (SC.supported()) Promise.all([W3.prepare(th, solo), ready(font, text)]).then(start); }, 0);
    // a touch shakes the boughs; a sideways drag looks round, and the view comes back by itself
    const wake = () => { if (!sc || !sc.state || rm) return; sc.state.joy(); if (sc.touch) sc.touch(); }, look = x => { if (!sc || !sc.state || rm) return; if (!hold) sc.state.gust = .8; to = SC.clamp(x, -1, 1); hold = performance.now() + 1800; if (sc.touch) sc.touch(); };
    [hero, end, ...gaps].forEach(el => { if (!el) return; let p = null;
      el.addEventListener('pointerdown', e => { if (!e.target.closest('a,button')) p = { x: e.clientX, y: e.clientY, side: false, t: to }; });
      el.addEventListener('pointermove', e => { if (!p) return; const dx = Math.abs(e.clientX - p.x), dy = Math.abs(e.clientY - p.y); if (!p.side) { if (dy > 10 && dy > dx) { p = null; return; } if (dx < 8) return; p.side = true; try { el.setPointerCapture(e.pointerId); } catch (x) {} } look(p.t + (e.clientX - p.x) / stage.clientWidth * 2.2); });
      el.addEventListener('pointerup', e => { if (p && !p.side) wake(); p = null; }); el.addEventListener('pointercancel', () => { p = null; });
    });
    // the button and the arrow keys do the same
    const tap = hero && hero.querySelector('.gh-tap');
    if (tap) { tap.addEventListener('click', wake); tap.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); look(to + (e.key === 'ArrowLeft' ? -.4 : .4)); } }); }
    replies(wi, guest);
  }

  // an accepted reply plants a rose on the table. The state is read from the form that the invitation itself fills
  const BOAT = '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 27h18l-2.500 10h-13ZM20 27V15"/><path d="M20 22c-5 0-7-3-7-6 4 0 7 2 7 6Zm0-2c5 0 7-3 7-6-4 0-7 2-7 6Z"/><circle cx="20" cy="8.500" r="5"/><circle cx="20" cy="8.500" r="1.600" fill="currentColor"/></svg>';
  function replies(wi, guest) {
    const form = wi.querySelector('#rsvp form'), done = form && form.querySelector('.done'); if (!done) return;
    const show = () => { const b = form.querySelector('[data-att="yes"]'), yes = !done.hidden && !!b && b.getAttribute('aria-pressed') === 'true', box = form.querySelector('.gh-boat'); guest.on = yes; if (!yes) { if (box) box.remove(); return; } if (box) return; const n = document.createElement('p'); n.className = 'gh-boat'; n.setAttribute('role', 'status'); n.innerHTML = BOAT + '<span>زُرعت لكم وردة على المائدة</span>'; done.after(n); };
    show(); new MutationObserver(show).observe(done, { childList: true, attributes: true, attributeFilter: ['hidden'] });
  }

  // the photos: swipe or use the buttons
  function gallery(wi, dir) {
    wi.querySelectorAll('.gh-gal').forEach(el => {
      const F = [...el.children], nav = el.nextElementSibling, n = F.length, has = nav && nav.matches('.gh-nav'); let i = 0, x0 = null, dx = 0;
      const lay = f => F.forEach((e, j) => { const o = j - i + f, a = Math.min(3, Math.abs(o)); e.style.setProperty('--q', (SC.clamp(o, -1, 1) * -dir).toFixed(3)); e.style.setProperty('--a', Math.min(2.4, a).toFixed(3)); e.style.setProperty('--v', a <= 1.02 ? 'visible' : 'hidden'); e.style.setProperty('--vd', a <= 1.02 ? '0s' : '.9s'); e.style.zIndex = 20 - Math.round(a * 4); });
      const show = k => { i = SC.clamp(k, 0, n - 1); lay(0); F.forEach((e, j) => e.toggleAttribute('aria-hidden', j !== i)); if (has) { nav.children[1].textContent = `${i + 1} / ${n}`; nav.children[dir > 0 ? 2 : 0].disabled = !i; nav.children[dir > 0 ? 0 : 2].disabled = i === n - 1; } };
      if (has) nav.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) show(i - b.dataset.go * dir); }); // in Arabic the next one waits on the left
      el.addEventListener('pointerdown', e => { x0 = e.clientX; dx = 0; el.classList.add('drag'); });
      el.addEventListener('pointermove', e => { if (x0 == null) return; dx = e.clientX - x0; lay(-dx * dir / el.clientWidth); });
      const upp = e => { if (x0 == null) return; x0 = null; el.classList.remove('drag'); if (e.type === 'pointerup' && Math.abs(dx) < 6) return show(i === n - 1 ? 0 : i + 1); show(Math.abs(dx) > 36 ? i + Math.sign(dx) * dir : i); };
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => el.addEventListener(t, upp)); show(0);
    });
  }

  // the «rainpane» opening
  const OPEN_CSS = `.op-rainpane .hgl{position:absolute;inset:0;background-position:center;background-size:cover}
  .op-rainpane .hgl-n{position:absolute;inset:11% 0 auto;text-align:center;font-size:clamp(38px,12vw,64px);line-height:1.3;z-index:2;text-shadow:var(--sh)}.op-rainpane .hgl-n small{display:block;font-size:.4em}.op-rainpane.gl3 .hgl-n{width:1px;height:1px;overflow:hidden;clip-path:inset(50%);inset:0}
  .op-rainpane>.to{top:12%!important}.op-rainpane>.hint{bottom:9%}
  .op-rainpane>.to,.op-rainpane>.hint{width:max-content;max-width:84%;inset-inline:0;margin-inline:auto;padding:7px 20px;border-radius:99px;background:var(--pc);color:var(--pi)!important;box-shadow:0 10px 16px -10px rgba(20,10,50,.6)}
  @media(max-height:520px){.op-rainpane>.to{top:3%}.op-rainpane>.hint{bottom:3%}}`;
  // u seconds after the touch: the hand goes over the misted pane three times, the pane clears away and the house stands there
  function openAt(S, u, v) {
    const hero = way(v)[0][1], K = [[0, Object.assign({}, hero, { z: hero.z - 3.4, y: 1.6, sy: hero.sy + .10 })], [1.2, Object.assign({}, hero, { z: hero.z - 3.2, y: 1.6, sy: hero.sy + .10 })], [4.6, hero], [99, hero]];
    setAt(S, 0, v); S.cam = along(K, Math.max(0, u)); S.wp = SC.clamp(u / 2.1, 0, 1); S.pn = 1 - sm(2.0, 3.5, u); S.nm = SC.clamp((u - 4.1) / 1.6, 0, 1);
  }
  const scene = (p, o) => ({
    wait: SC.RM() ? 50 : SC.supported() ? 8000 : 700,
    html: `<div class="hgl"></div><div class="hgl-n">${o.nm}<small>${o.date || ''}</small></div>`,
    after(d) {
      if (!document.getElementById('waad-rainpane-css')) { const s = document.createElement('style'); s.id = 'waad-rainpane-css'; s.textContent = OPEN_CSS; document.head.appendChild(s); }
      const own = o.tpl && o.tpl.lux && o.tpl.lux.sea, tpl = own ? o.tpl : window.WaadTemplates.resolve(o.tpl && o.tpl.dark ? 'ghaithnight' : 'ghaith', [], null), V = vars(tpl);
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

  window.WaadGhaith = { patch, mount, setAt, openAt, ensureCss, vars, poster, scene };
})();
