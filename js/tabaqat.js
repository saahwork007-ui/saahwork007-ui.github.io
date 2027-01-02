/* Waad — «tabaqat»: a wedding cake to climb (tabaqat3d.js). A glass dome is lifted off; the guest winds once round the cake and up, past the
   garden, the lake and the ballroom of its tiers, to the couple on the top. The words borrow from the table: the days lie on a lace doily,
   the events on biscuits, the photos in a piped frame. Straight on the scene or in cards (.boxed). Also the «cakedome» opening. */
(function () {
  'use strict';
  const SC = window.WaadScene, W3 = window.WaadTabaqat3D, E = SC.ease, sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mixp = (a, b, t) => { const o = {}; for (const k in a) o[k] = SC.lerp(a[k], b[k] == null ? a[k] : b[k], t); return o; };
  const CSS = `
  .wi.wi.st-tabaqat{overflow:clip;--sheen:color-mix(in srgb,var(--rim) 13%,transparent);--rim:var(--ln3,#D9A184);--hl:color-mix(in srgb,var(--rim) 55%,transparent);--glass:color-mix(in srgb,var(--card) 94%,transparent);--veil:color-mix(in srgb,var(--vl,var(--so)) 95%,transparent)}
  .st-tabaqat .tb-stage{position:sticky;top:0;height:100vh;height:100lvh;margin-bottom:-100vh;margin-bottom:-100lvh;z-index:0;overflow:hidden;background:var(--bg) var(--poster) 50% 50%/cover no-repeat;pointer-events:none}
  /* the still picture behind the live one, for the moment before it is ready and for devices without WebGL */
  @media(min-aspect-ratio:11/20){.st-tabaqat .tb-stage{background:var(--bg)}.st-tabaqat .tb-stage:before{content:"";position:absolute;inset:0;margin:auto;aspect-ratio:1/2;background:var(--poster) 50% 50%/100% 100% no-repeat;-webkit-mask:linear-gradient(90deg,transparent,#000 14% 86%,transparent);mask:linear-gradient(90deg,transparent,#000 14% 86%,transparent)}}
  /* the same parts in cards: icing with a string of pearls along the edge */
  .wi.wi.st-tabaqat.boxed section:not(.tb-free)>.wrap,.wi.wi.st-tabaqat.boxed .tb-ev,.wi.wi.st-tabaqat.boxed h2.tb-h{position:relative;isolation:isolate;box-sizing:border-box;background:var(--card);margin-inline:auto;border-radius:30px;box-shadow:0 20px 30px -16px var(--shade2)}
  .wi.wi.st-tabaqat.boxed section:not(.tb-free)>.wrap,.wi.wi.st-tabaqat.boxed .tb-ev{width:calc(100% - 44px);max-width:440px;padding:46px 32px 44px}
  .wi.wi.st-tabaqat.boxed section:not(.tb-free)>.wrap:before,.st-tabaqat.boxed .tb-ev:before{content:"";position:absolute;inset:11px;z-index:-1;pointer-events:none;border:9px solid transparent;border-radius:22px;border-image:var(--beads) 27 round;opacity:.95}
  .wi.wi.st-tabaqat.boxed .lx-cd{margin:16px auto 8px}
  .wi.wi.st-tabaqat.boxed h2.tb-h{width:max-content;max-width:88%;margin:0 auto 12px;padding:8px 36px 12px;border-radius:99px;box-shadow:inset 0 0 0 1.500px var(--gd),0 12px 20px -12px var(--shade2)}
  .wi.wi.st-tabaqat.boxed section.tb-free>.wrap{padding:0}
  .wi.wi.st-tabaqat.boxed .tb-ev{margin-top:26px;padding:34px 30px 40px}.st-tabaqat.boxed .tb-ev h3{font-family:var(--fs);font-weight:400;font-size:clamp(28px,8.4cqi,36px);margin:14px 0 6px}.st-tabaqat.boxed .tb-lamp{margin:0 auto}
  .st-tabaqat.boxed .tb-ev p{margin:4px 0}.st-tabaqat.boxed .tb-ev p.m{color:var(--mu);font-size:14.5px}
  @container (min-width:1000px){
    W.st-tabaqat.boxed section:not(.tb-free)>.wrap{max-width:860px;padding:74px 82px 64px}
    W.st-tabaqat.boxed [data-s=letter]>.wrap:has(.tb-ph){max-width:980px;display:grid;grid-template-columns:350px 1fr;gap:0 58px;align-items:center;padding:70px 62px 62px}W.st-tabaqat.boxed [data-s=letter]>.wrap:has(.tb-ph)>.tb-ic{grid-column:1/-1}
    W.st-tabaqat.boxed [data-s=events]>.wrap{max-width:1000px;align-items:stretch}W.st-tabaqat.boxed [data-s=events]>.wrap>.tb-h{flex:0 0 auto;margin-inline:30%}
    W.st-tabaqat.boxed [data-s=events]>.wrap>.tb-ev{flex:0 1 calc(50% - 26px);max-width:450px;min-width:0;margin-inline:0;padding:32px 44px 46px}
  }
  
  .st-tabaqat .tb-stage canvas{opacity:0;transition:opacity .5s}.st-tabaqat .tb-stage canvas[data-ready]{opacity:1}
  .st-tabaqat>:not(.tb-stage,.mus,.wlang){position:relative;z-index:1}
  .wi.wi.st-tabaqat section{padding:44px 0 30px;background:none}
  .wi.wi.st-tabaqat h2.sc{font-family:var(--fs);font-weight:400;font-size:clamp(30px,9cqi,42px)}
  /* no boxes: the words lie straight on the scene, on a soft veil of its own colour that fades away above and below */
  .wi.wi.st-tabaqat:not(.boxed) section>.wrap{position:relative;width:100%;max-width:none;box-sizing:border-box;margin:0;padding:72px max(28px,50% - 245px) 80px;border:0;border-radius:0;box-shadow:none;background:none}
  .st-tabaqat .tb-veil{position:absolute;inset:0;background:var(--vl,var(--bg));opacity:0;z-index:2;pointer-events:none}
  .wi.wi.st-tabaqat:not(.boxed) :is(section,.tb-end){text-shadow:0 0 12px var(--vl)}.wi.wi.st-tabaqat:not(.boxed) :is(p.m,.lead,.lx-card p){color:var(--ink)}
  .st-tabaqat .tb-ic{display:block;width:112px;height:64px;margin:0 auto 10px;color:var(--ac)}.st-tabaqat .tb-ic svg{display:block;width:100%;height:100%;overflow:visible}
  .st-tabaqat .tb-ic .w{color:var(--rim)}.st-tabaqat .tb-ic .s{stroke-dasharray:1}
  .wi.st-tabaqat .lx-card{border:0;background:none;box-shadow:none;padding:6px 0 0;margin:0}.wi.st-tabaqat .lx-card .lx-notch{display:none}
  .wi.wi.st-tabaqat .lx-card:has(>.lx-pill){margin-top:30px;padding-top:38px}
  .wi.wi.st-tabaqat .b{border-radius:5px}
  /* hero and closing: the words stand in the opening of the arch, the names between them */
  .wi.wi.st-tabaqat .st-hero,.wi.wi.st-tabaqat .tb-end{--tg:0 0 4px var(--gl),0 0 12px var(--gl),0 0 22px var(--gl);position:relative;min-height:100svh;display:flex;flex-direction:column;justify-content:flex-start;align-items:center;padding:11svh 20px 0!important;box-sizing:border-box;background:none;text-align:center;touch-action:manipulation}
  .wi.in-frame.in-frame.st-tabaqat .st-hero{min-height:590px;padding-top:58px!important}.wi.in-frame.st-tabaqat :is(.tb-hl,.tb-end .sc,.lx-to){font-size:14.5px;line-height:1.4}
  .wi.wi.st-tabaqat :is(.st-hero .lx-to,.tb-hl,.tb-dt,.tb-tap,.tb-end .sc,.tb-end .tb-at,.tb-end .by){color:var(--sky)!important;font-weight:500;text-shadow:var(--tg)}
  .st-tabaqat .st-hero .lx-to{margin:0 0 2px;padding:0;background:none;border:0;box-shadow:none;font-size:16px}
  .st-tabaqat .tb-hl,.wi.st-tabaqat .tb-end .sc{margin:0;font-family:var(--fb);font-size:clamp(14.5px,2.1svh,18px);line-height:1.5;max-width:min(62cqi,17em);text-wrap:balance}
  .st-tabaqat .names,.wi.st-tabaqat .tb-end .nm{position:absolute;top:36svh;left:50%;translate:-50% -50%;width:60cqi;max-width:420px;font-family:var(--fs);font-size:clamp(34px,11cqi,66px);line-height:1.25;margin:0;color:var(--ac);transition:opacity .4s}
  .st-tabaqat .names.tb-long{font-size:clamp(28px,8.5cqi,54px)}.st-tabaqat .names.tb-xlong{font-size:clamp(24px,7cqi,46px)}
  .wi.in-frame.st-tabaqat :is(.names,.tb-end .nm){top:212px}
  .st-tabaqat .names i{font-style:normal;font-size:.5em;color:inherit;padding:0 .18em;vertical-align:.16em}
  /* once the live picture is up, the names are written in gold in the water; the written ones stay for readers */
  .wi.wi.st-tabaqat.b3 :is(.names,.tb-end .nm){opacity:0!important}
  .st-tabaqat .tb-dt,.wi.st-tabaqat .tb-end .tb-at{position:absolute;top:49.5svh;inset-inline:0;margin:0 auto;max-width:12.5em;text-wrap:balance;font-size:18px;line-height:1.6}.st-tabaqat .tb-dt b{font-weight:500}
  .wi.in-frame.st-tabaqat :is(.tb-dt,.tb-end .tb-at){top:292px}
  .wi.wi.wi.st-tabaqat .lx-cd div:first-child :is(b,span),.st-tabaqat .tb-lamp{text-shadow:none!important}
  .wi.wi.st-tabaqat .st-hero .lx-to{margin-bottom:4px}
  .wi.wi.st-tabaqat :is(.tb-tap,.tb-end .by){background:var(--card);border-radius:99px;text-shadow:none!important}.wi.wi.st-tabaqat .tb-tap{box-shadow:0 10px 18px -10px var(--shade)}.wi.wi.st-tabaqat .tb-end .by{padding:4px 16px 6px}
  .wi.wi.st-tabaqat .tb-end .nm{color:var(--sky)!important}.wi.wi.st-tabaqat .st-hero .names{color:var(--ac0,var(--ac))}
  /* the date: a plaque of icing on the second tier, and again before the couple */
  .wi.wi.wi.st-tabaqat :is(.tb-dt,.tb-end .tb-at){width:max-content;max-width:min(74cqi,17em);padding:9px 26px 12px;box-sizing:border-box;border-radius:99px;background:var(--card);color:var(--ink)!important;text-shadow:none!important;box-shadow:inset 0 0 0 1.500px var(--gd),inset 0 0 0 5px var(--card),0 10px 18px -8px var(--shade);line-height:1.5}
  .wi.wi.wi.st-tabaqat :is(.tb-dt,.tb-end .tb-at):before{display:none}
  .wi.wi.wi.st-tabaqat.st-tabaqat:not(.in-frame) .tb-end{padding-top:5svh!important}.wi.wi.wi.st-tabaqat:not(.in-frame) .tb-dt{top:68svh}.wi.wi.wi.st-tabaqat:not(.in-frame) .tb-end .tb-at{top:80svh}.wi.in-frame.in-frame.st-tabaqat .tb-end{padding-top:28px!important}.wi.wi.in-frame.st-tabaqat .tb-end .tb-at{top:468px;font-size:14.5px}.wi.wi.in-frame.st-tabaqat .tb-dt{top:400px;font-size:14.5px}
  /* the brightest part of the sky lies behind the date: a soft dusk with no edge under it */
  .st-tabaqat :is(.tb-dt,.tb-hl,.tb-end .tb-at,.tb-end .sc){isolation:isolate}.st-tabaqat :is(.tb-dt,.tb-hl,.tb-end .tb-at,.tb-end .sc):before{content:"";position:absolute;inset:-26px -34px;z-index:-1;background:radial-gradient(closest-side,var(--gs),transparent);pointer-events:none}.st-tabaqat :is(.tb-hl,.tb-end .sc){position:relative}
  .st-tabaqat .tb-tap{position:absolute;bottom:max(2.2svh,16px);left:50%;translate:-50% 0;display:flex;align-items:center;gap:8px;width:max-content;min-height:44px;padding:6px 20px;border:0;cursor:pointer;background:none;font:500 14.5px var(--fb)}
  .wi.in-frame.st-tabaqat .tb-tap{bottom:8px}.st-tabaqat .tb-tap svg{width:20px;height:20px;color:inherit}
  .st-tabaqat .tb-gap{height:calc(170svh*var(--gp,1));touch-action:pan-y}.wi.in-frame.st-tabaqat .tb-gap{height:calc(960px*var(--gp,1))}
  .st-tabaqat .tb-ph{position:relative;margin:4px auto 30px;max-width:340px;padding:0;background:none}
  .st-tabaqat .tb-ph img{display:block;width:100%;aspect-ratio:4/5;object-fit:cover;border-radius:170px 170px 12px 12px;box-shadow:0 0 0 8px var(--card),0 0 0 9px var(--gd),0 22px 30px -14px var(--shade)}
  .st-tabaqat .tb-band{width:calc(100% - 44px);max-width:470px;margin:0 auto}.st-tabaqat .tb-band .tb-ph{margin:0}
  /* countdown: the days on a lace doily, the rest on three small ones */
  .wi.wi.st-tabaqat .lx-cd{display:grid;grid-template-columns:repeat(3,1fr);gap:14px 12px;max-width:310px;margin:18px auto 0;padding:0;border:0;background:none;box-shadow:none}.wi.wi.st-tabaqat .lx-cd em{display:none}
  .wi.wi.st-tabaqat .lx-cd div{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;max-width:none;min-width:0;padding:0;border:0;background:none;box-shadow:none;-webkit-mask:none}
  .wi.wi.st-tabaqat .lx-cd b{display:grid;place-items:center;width:88px;height:88px;box-sizing:border-box;padding:0;border-radius:0;font-family:var(--fb);font-weight:500;font-size:28px;line-height:1;color:var(--dri);text-align:center;font-variant-numeric:tabular-nums;text-shadow:none!important;background:var(--doily) 50%/100% 100% no-repeat;box-shadow:none}
  .wi.wi.st-tabaqat .lx-cd span{font-size:14.5px;color:var(--ink);text-shadow:none!important}
  .wi.wi.st-tabaqat .lx-cd div:first-child{grid-column:1/-1;position:relative;width:236px;height:236px;margin:0 auto;padding:0;box-sizing:border-box;gap:0;background:var(--doily) 50%/100% 100% no-repeat}.wi.wi.st-tabaqat .lx-cd div:first-child b{width:auto;height:auto;padding:0;background:none;font-size:62px;line-height:1.15}.wi.wi.st-tabaqat .lx-cd div:first-child span{font-size:17px;color:var(--dri)}
  .wi.wi.wi.st-tabaqat .lx-cd div:not(:first-child) b{font-size:28px!important}
  /* the events: beside each a biscuit with the day of the month */
  .st-tabaqat .tb-lamp{position:relative;isolation:isolate;display:grid;place-items:center;width:84px;height:84px;padding:0;box-sizing:border-box;font:500 27px/1 var(--fb);color:#5A3016;font-style:normal;font-variant-numeric:lining-nums;background:var(--mark) 50%/100% 100% no-repeat;text-shadow:none!important}
  .wi.wi.st-tabaqat:not(.boxed) .tb-ev{position:relative;display:grid;grid-template-columns:auto minmax(0,1fr);gap:0 22px;width:100%;max-width:430px;box-sizing:border-box;margin:0 auto;padding:0 0 46px;text-align:start}.st-tabaqat:not(.boxed) .tb-ev>:not(.tb-lamp){grid-column:2}.st-tabaqat:not(.boxed) .tb-lamp{grid-row:1/span 9}
  .st-tabaqat:not(.boxed) .tb-ev h3{font-family:var(--fs);font-weight:400;font-size:clamp(30px,9cqi,40px);line-height:1.3;margin:0 0 4px}
  .st-tabaqat .tb-ev>.sti{display:none}
  .st-tabaqat:not(.boxed) .tb-ev p{margin:3px 0}.wi.wi.st-tabaqat:not(.boxed) .tb-ev p+div{justify-content:flex-start}.st-tabaqat:not(.boxed) .tb-ev p.m{color:var(--mu);font-size:14.5px}
  /* photos: in a frame piped with cream */
  .st-tabaqat .tb-gal{position:relative;width:min(74cqi,330px);aspect-ratio:4/5;margin:34px auto 40px;overflow:visible;touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none;clip-path:inset(-24px -24px -40px round 40px)}
  .st-tabaqat .tb-gal:before{content:"";position:absolute;inset:-20px;z-index:20;pointer-events:none;border:26px solid transparent;border-image:var(--pipe) 60 round;filter:drop-shadow(0 5px 6px var(--shade))}
  .st-tabaqat .tb-gal figure{position:absolute;inset:0;margin:0;clip-path:inset(0 round 10px);transform:translateX(calc(var(--q)*0%));opacity:calc(1 - min(1,var(--a)));visibility:var(--v);transition:opacity .8s,visibility 0s var(--vd,0s);pointer-events:none}
  .st-tabaqat .tb-gal.drag figure{transition:none}
  .st-tabaqat .tb-gal img{display:block;width:100%;height:100%;object-fit:cover;pointer-events:none}
  .st-tabaqat .tb-nav{position:relative;display:flex;justify-content:center;align-items:center;gap:14px;direction:ltr;z-index:30}
  .st-tabaqat .tb-nav button{width:48px;height:48px;border:1px solid var(--hl);border-radius:50%;background:var(--card);color:var(--ink);cursor:pointer;display:grid;place-items:center}
  .st-tabaqat .tb-nav button[disabled]{opacity:.4;cursor:default}
  .st-tabaqat .tb-nav svg{width:20px;height:20px}.st-tabaqat .tb-nav span{min-width:64px;text-align:center;color:var(--ink);font-size:15px}
  /* closing */
  .wi.wi.st-tabaqat .tb-end{margin-top:calc(112svh*var(--gp,1))}
  .wi.in-frame.in-frame.st-tabaqat .tb-end{min-height:588px;margin-top:calc(640px*var(--gp,1));padding-top:72px!important}
  .wi.st-tabaqat .tb-end .wrap{padding:0;position:static}
  .wi.st-tabaqat .tb-end .by{position:absolute;bottom:max(2.6svh,20px);left:50%;translate:-50% 0;width:max-content;margin:0;font-size:13px}.wi.st-tabaqat .tb-end .by a{color:inherit}
  .wi.in-frame.st-tabaqat .tb-end .by{bottom:14px}
  @media(prefers-reduced-motion:no-preference){.st-tabaqat .tb-tap svg{animation:tbTap 3.4s ease-in-out infinite}
    .wi.wi.st-tabaqat .tb-ic.rv{opacity:1;transform:none}.st-tabaqat .tb-ic .s{transition:stroke-dashoffset 1.6s cubic-bezier(.5,.1,.3,1) .15s}.st-tabaqat .tb-ic.rv:not(.rv-in) .s{stroke-dashoffset:1}.st-tabaqat .tb-ic :is(.h,.bn){transition:opacity .9s 1.1s,transform 1.1s 1.1s;transform-origin:56px 0}.st-tabaqat .tb-ic.rv:not(.rv-in) :is(.h,.bn){opacity:0}.st-tabaqat .tb-ic.rv:not(.rv-in) .h{transform:translateY(-14px)}}
  @media(prefers-reduced-motion:reduce){.st-tabaqat .tb-gal figure{transition:none}}
  @keyframes tbTap{50%{transform:translateY(-3px)}}
  .wi.wi.st-tabaqat #rsvp form{width:100%;box-sizing:border-box}
  .wi.wi.st-tabaqat #rsvp form :is(button,input,select),.wi.wi.st-tabaqat .wf :is(button,input){min-height:46px}.st-tabaqat .tb-boat{display:flex;align-items:center;justify-content:center;gap:10px;margin:14px 0 0;color:var(--ac);font-size:15.5px}.st-tabaqat .tb-boat svg{width:30px;height:30px;flex:none}
  @media(max-aspect-ratio:1/2){.wi.wi.wi.st-tabaqat:not(.in-frame) :is(.st-hero,.tb-end){padding-top:clamp(52px,8.2svh,84px)!important}}
  @media(orientation:landscape) and (min-height:521px){.wi.wi.wi.st-tabaqat:not(.in-frame) :is(.st-hero,.tb-end){padding-top:9.5svh!important}.wi.wi.wi.st-tabaqat:not(.in-frame) :is(.tb-hl,.tb-end .sc){max-width:min(46svh,21em)}.wi.wi.wi.st-tabaqat:not(.in-frame) :is(.tb-dt,.tb-end .tb-at){max-width:44svh}}
  @media(orientation:landscape) and (max-height:520px){.wi.wi.wi.st-tabaqat:not(.in-frame) :is(.tb-hl,.tb-dt,.tb-end .sc,.tb-end .tb-at,.lx-to){font-size:12.5px;line-height:1.35;max-width:48svh;margin-bottom:0}.wi.wi.wi.st-tabaqat:not(.in-frame) .tb-tap{display:none}.wi.wi.wi.st-tabaqat:not(.in-frame) .names{font-size:30px}}
  @container (min-width:1000px){
    W.st-tabaqat .lx-to{font-size:20px}W.st-tabaqat :is(.tb-hl,.tb-dt,.tb-end .tb-at,.tb-end .sc){font-size:clamp(18px,2.5svh,28px)}
    W.st-tabaqat:not(.boxed) section[data-s]>.wrap{max-width:900px;padding-inline:80px}
    W.st-tabaqat .lx-cd{max-width:360px}
    W.st-tabaqat [data-s=rsvp] .lx-card{padding:0}
    W.st-tabaqat:not(.boxed) [data-s=letter]>.wrap:has(.tb-ph){display:grid;grid-template-columns:320px minmax(0,1fr);gap:0 54px;align-items:center}W.st-tabaqat:not(.boxed) [data-s=letter]>.wrap:has(.tb-ph)>.tb-ic{grid-column:1/-1}
    W.st-tabaqat [data-s=faq]>.wrap>.tb-ic{grid-column:1/-1}W.st-tabaqat .tb-ph{margin:0}W.st-tabaqat .tb-band{max-width:470px}
    W.st-tabaqat .tb-gal{width:320px}
  }`.replace(/\bW(?=\.)/g, '.wi.wi.wi');
  let done = false;
  function ensureCss() { if (done) return; done = true; const s = document.createElement('style'); s.id = 'waad-tabaqat-css'; s.textContent = CSS; document.head.appendChild(s); }
  const poster = (tpl, small) => `img/art/tabaqat${tpl.va ? '-' + tpl.va : ''}${small ? '-t' : ''}.webp`;
  const svg = (w, h, x) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}' preserveAspectRatio='none'>${x}</svg>`)}")`;
  // a lace doily, a biscuit, beads for the cards, a rope of cream for the photos (3 x 3 pieces of a frame)
  const ring = (n, r, f) => [...Array(n)].map((_, i) => { const a = i / n * Math.PI * 2; return f((100 + r * Math.sin(a)).toFixed(1), (100 - r * Math.cos(a)).toFixed(1), i, a); }).join('');
  const DOILY = svg(200, 200, `<g fill='KK1'>${ring(20, 84, (x, y) => `<circle cx='${x}' cy='${y}' r='13.500'/>`)}<circle cx='100' cy='100' r='86'/></g><g fill='KK2'>${ring(20, 88, (x, y) => `<circle cx='${x}' cy='${y}' r='4.200'/>`)}${ring(20, 75, (x, y, i, a) => `<ellipse cx='${x}' cy='${y}' rx='2.600' ry='6' transform='rotate(${(a * 57.3).toFixed(0)} ${x} ${y})'/>`)}${ring(40, 65, (x, y) => `<circle cx='${x}' cy='${y}' r='1.700'/>`)}</g><circle cx='100' cy='100' r='58' fill='KK3' stroke='KK2' stroke-width='1.500'/>`);
  const BISC = svg(200, 200, `<g fill='#C98F4E'>${ring(18, 84, (x, y) => `<circle cx='${x}' cy='${y}' r='14'/>`)}<circle cx='100' cy='100' r='86'/></g><g fill='#E9BE82'>${ring(18, 82, (x, y) => `<circle cx='${x}' cy='${y}' r='11.500'/>`)}<circle cx='100' cy='98' r='84'/></g>${ring(18, 76, (x, y) => `<circle cx='${x}' cy='${y}' r='3.200' fill='#A86E34'/>`)}<circle cx='100' cy='100' r='62' fill='#FFF6E8' stroke='#D9A968' stroke-width='3'/>`);
  const BEADS = svg(81, 81, [0, 1, 2].map(i => [0, 1, 2].map(j => i === 1 && j === 1 ? '' : `<circle cx='${13.5 + i * 27}' cy='${13.5 + j * 27}' r='9' fill='KK2'/><circle cx='${11 + i * 27}' cy='${10.5 + j * 27}' r='4' fill='#FFFFFF' fill-opacity='.65'/>`).join('')).join(''));
  const PIPE = svg(180, 180, "<defs><radialGradient id='g' cx='.40' cy='.32' r='.75'><stop offset='0' stop-color='KK1'/><stop offset='.6' stop-color='KK2'/><stop offset='1' stop-color='KK3'/></radialGradient></defs>" + [0, 1, 2].map(i => [0, 1, 2].map(j => { if (i === 1 && j === 1) return ''; const x = 30 + i * 60, y = 30 + j * 60; return `<circle cx='${x}' cy='${y}' r='30.500' fill='url(#g)'/><path d='M${x - 20} ${y + 9}C${x - 14} ${y - 18} ${x + 14} ${y - 18} ${x + 17} ${y}C${x + 17} ${y + 14} ${x - 5} ${y + 15} ${x - 6} ${y + 2}C${x - 4} ${y - 6} ${x + 6} ${y - 5} ${x + 5} ${y + 2}' fill='none' stroke='KK3' stroke-width='4' stroke-linecap='round'/>`; }).join('')).join(''));
  function vars(tpl) { const k = tpl.dark, L = tpl.lux || {}; return { '--poster': `url(${poster(tpl)})`, ...(() => { const fill = (t, L2) => L2.reduce((q, c, i) => q.replace(new RegExp('KK' + (i + 1), 'g'), encodeURIComponent(c)), t), gd = L.gd || '#C39A4C'; return { '--doily': fill(DOILY, L.doily || ['#FFFFFF', '#D98FA0', '#FFF7F2']), '--dri': L.dri || tpl.p.ink, '--ac0': tpl.p.accent, '--mark': BISC, '--beads': fill(BEADS, ['', gd]), '--pipe': fill(PIPE, L.pipe || ['#FFFFFF', '#FBEFE2', '#DDBFAE']) }; })(), '--shade2': k ? 'rgba(4,4,20,.55)' : 'rgba(30,44,34,.28)', '--sgn': L.sgn || tpl.p.ink, '--tl': L.tile || '#1F5A4C', '--t2': L.tile2 || '#2F6A5C', '--gd': L.gd || '#B98842', '--ln3': L.line || '#B98842', '--shade': k ? 'rgba(4,8,30,.7)' : 'rgba(30,44,34,.40)', '--sky': L.sky || tpl.p.ink, '--sh': k ? '0 1px 16px rgba(6,10,40,.8)' : '0 0 14px rgba(240,245,242,.9)', '--gs': L.gs || (k ? 'rgba(8,20,34,.50)' : 'rgba(236,242,240,.60)'), '--gl': L.gl || (k ? 'rgba(10,16,50,.9)' : 'rgba(240,245,242,.95)'), '--vl': L.veil || tpl.p.bg }; }

  // a cake of three tiers, a heart on it
  const emblem = `<i class="tb-ic" data-rv aria-hidden="true"><svg viewBox="0 0 112 64" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path class="s" pathLength="1" d="M28 56V43h56v13M37 43V31h38v12M45 31V20h22v11"/><path class="w s" pathLength="1" d="M28 45c3 5 7 5 9.300 0 2.300 5 7 5 9.300 0 2.300 5 7 5 9.400 0 2.300 5 7 5 9.300 0 2.300 5 7 5 9.300 0 2.300 5 6 5 9.400 0M37 33c2.500 4 7 4 9.500 0 2.500 4 7 4 9.500 0 2.500 4 7 4 9.500 0 2.500 4 7 4 9.500 0"/><path class="w s" pathLength="1" d="M16 56h80M50 56l-3 7h18l-3-7"/><path class="h" d="M56 17c-5-3.500-7.500-6-7.500-9A4 4 0 0 1 56 6a4 4 0 0 1 7.500 2c0 3-2.500 5.500-7.500 9Z" fill="currentColor" stroke="none"/></svg></i>`;

  function patch(S, c) {
    const { tpl, d, g, esc, nl, fmt, NM, events, photos, cover, T, h } = c;
    if (tpl.st !== 'tabaqat') return;
    ensureCss();
    const { nwords, evBtns, pair, day, where } = h;
    const print = (src, alt) => `<div class="tb-ph" data-rv><img src="${esc(src)}" alt="${alt}" loading="lazy"></div>`;
    const ar = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;
    Object.keys(S).forEach(n => { if (typeof S[n] === 'string' && !/hero|letter|events|band|story|gallery|closing/.test(n)) S[n] = S[n].replace('<div class="wrap">', `<div class="wrap">${emblem}`); });
    if (S.countdown) S.countdown = S.countdown.replace('العدّ التنازلي<', 'باقي على يومنا<');
    const last = events.slice().sort((a, b) => String(a.date || '').localeCompare(String(b.date || ''))).pop() || {}, lt = last.date ? fmt(last.date, last.time, d.months) : null;
    const len = String(d.bride || '').length + (pair ? String(d.groom || '').length : 0), size = len > 24 ? ' tb-xlong' : len > 13 ? ' tb-long' : '';
    S.hero = `<header class="lx-hero st-hero" data-pair="${pair ? 1 : 0}">${g ? `<div class="lx-to" data-rv>إلى ${esc(g.name)}</div>` : ''}<p class="tb-hl" data-rv>${esc(d.headline || 'ندعوكم لحضور حفل زفافنا')}</p>
      <div class="names${size}" data-rv role="heading" aria-level="1">${nwords(d, NM, esc, pair ? '&amp;' : '')}</div>${day ? `<p class="tb-dt" data-rv="2"><b>${esc(day.day)}، ${esc(day.greg)}</b>${where ? `<br>${esc(where)}` : ''}</p>` : ''}<button class="tb-tap" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.500 2.500M15.500 15.500 18 18M18 6l-2.500 2.500M8.500 15.500 6 18"/></svg><span>انثروا السكّر</span></button></header>`;
    S.letter = `<section><div class="wrap">${emblem}${cover ? print(cover, pair ? 'صورة العروسين' : 'صورة') : ''}<div><h2 class="sc" data-rv>${T('letter', esc(d.greeting || 'أحبّاءنا الأعزاء'))}</h2>${d.hosts || d.intro ? `<p class="lead" data-rv="1">${esc(d.hosts || '')} ${esc(d.intro || '')}</p>` : ''}${d.welcome ? `<p class="lead" data-rv="2" data-read>${nl(d.welcome)}</p>` : ''}</div></div></section>`;
    if (events.length) S.events = `<section class="tb-free"><div class="wrap"><h2 class="sc tb-h" data-rv>${T('events', 'المناسبات')}</h2>${events.map((e, i) => { const x = fmt(e.date, e.time, d.months); return `<article class="tb-ev" data-rv="${i % 2}">${e.date ? `<i class="tb-lamp" aria-hidden="true">${+String(e.date).slice(8, 10)}</i>` : ''}<h3>${esc(e.name)}</h3><p>${esc(x.day)}، ${esc(x.greg)}</p><p class="m">${esc(x.hijri)}</p><p>الساعة ${esc(x.time)}</p><p><b>${esc(e.venue)}</b></p>${e.address ? `<p class="m">${esc(e.address)}</p>` : ''}${evBtns(e)}</article>`; }).join('')}</div></section>`;
    const verse = d.showVerse && d.verse;
    S.band1 = verse ? `<section><div class="wrap">${emblem}<p class="lead" data-rv style="font-family:'Amiri',serif;margin:0 auto">﴿ ${esc(d.verse)} ﴾</p></div></section>` : photos[1] ? `<section class="tb-free"><div class="tb-band">${print(photos[1], 'صورة')}</div></section>` : '';
    S.band2 = '';
    if (d.story) S.story = `<section><div class="wrap">${emblem}<h2 class="sc" data-rv>${T('story', 'ومن هنا تبدأ حكايتنا')}</h2><p class="lead" data-read>${esc(d.story).replace(/\n/g, '<br>')}</p></div></section>`;
    const gp = photos.slice(verse ? 1 : 2), N = gp.length;
    S.gallery = N ? `<section><div class="wrap tb-pan">${emblem}<h2 class="sc" data-rv>${T('gallery', 'من قصتنا')}</h2><div class="tb-gal" role="group" aria-label="صور">${gp.map((u, i) => `<figure style="--q:${i ? 1 : 0};z-index:${i + 1}"${i ? ' aria-hidden="true"' : ''}><img src="${esc(u)}" alt="صورة ${i + 1}" loading="lazy" draggable="false"></figure>`).join('')}</div>${N > 1 ? `<div class="tb-nav"><button type="button" data-go="-1" aria-label="السابق">${ar('M15 5l-7 7 7 7')}</button><span aria-live="polite" dir="ltr">1 / ${N}</span><button type="button" data-go="1" aria-label="التالي">${ar('M9 5l7 7-7 7')}</button></div>` : ''}</div></section>` : '';
    S.closing = `<footer class="lx-close tb-end"><div class="wrap"><p class="sc" data-rv>${esc(d.closing || 'نتمنى أن نراكم')}</p><p class="nm" data-rv="1">${NM(d, ' و', esc)}</p>${lt ? `<p class="tb-at" data-rv="2">${esc(lt.day)}، ${esc(lt.greg)}<br><span>الساعة ${esc(lt.time)}</span></p>` : ''}</div><p class="by">صُنعت بحب مع <b>وعد</b></p></footer>`;
    // the open stretches, the last one first: to the tie, past the cloth, to the couple. A missing section hands its place on
    const gap = (keys, n) => { const k = keys.find(k => typeof S[k] === 'string' && S[k]); if (k) S[k] = S[k].replace(/^<(section|footer)([^>]*)>/, (m, t, a) => `<div class="tb-gap" data-sea="${n}" aria-hidden="true"></div>${m}`); };
    gap(['gallery', 'wishes', 'rsvp', 'closing'], 3); gap(['band1', 'story', 'gallery', 'rsvp', 'closing'], 2); gap(['countdown', 'events', 'timeline', 'band1', 'story', 'gallery', 'rsvp', 'closing'], 1);
  }

  const HV = .42, hvOf = a => a > 1.05 ? .335 : Math.max(.36, 1.80 / (9.4 * a));
  // the way of the camera, [place of the story, pose]: once round the cake and up. 0 the whole cake, 1 the garden on the first tier, 2 the lake, 3 the ballroom, 4 the couple on the top
  function way(v) {
    const a = v.asp, wide = a > 1.05, hv = hvOf(a), P = (th, r, y, pitch, h, sy, off = 0) => ({ th, r, y, pitch, hv: h, sx: 0, sy, off }), sy = (y, d) => .28 - (W3.NY - y) / (d * hv), k = wide ? .92 : 1;
    return [[0, P(0, W3.FH, 5.4, 0, hv, sy(5.4, W3.FH))], [.45, P(.45, 9.4 * k, 4.2, .10, HV, .0)], [1, P(1.32, 6.1 * k, 3.35, .22, HV, .04, .08)], [1.5, P(1.95, 6.2 * k, 3.6, .14, HV, .0)], [2, P(W3.AL, 6.4 * k, 3.02, .05, HV, .02)], [2.5, P(3.2, 6.3 * k, 4.6, .10, HV, .02)], [3, P(W3.AH, 5.3 * k, 5.10, .06, HV, .02)], [3.45, P(5.1, 6.4 * k, 7.0, .08, HV, .0)], [4, P(Math.PI * 2, W3.FAR, 8.1, 0, hv, sy(8.1, W3.FAR))]];
  }
  // on the circle, always looking to the axis
  const round = p => ({ x: p.r * Math.sin(p.th), y: p.y, z: p.r * Math.cos(p.th), yaw: p.th + (p.off || 0), pitch: p.pitch, hv: p.hv, sx: p.sx, sy: p.sy });
  // a smooth line through the poses
  function along(L, s) {
    let i = 0; while (i < L.length - 2 && s > L[i + 1][0]) i++; const n = L.length - 1, A = L[i], B = L[i + 1], h = B[0] - A[0], t = SC.clamp((s - A[0]) / h, 0, 1), o = {}, Z = i > 0 ? L[i - 1] : null, Y = i + 1 < n ? L[i + 2] : null, t2 = t * t, t3 = t2 * t;
    for (const k in A[1]) { const p = A[1][k], q = B[1][k], d = (q - p) / h, f = e => e * d <= 0 ? 0 : Math.sign(d) * Math.min(Math.abs(d + e) / 2, 3 * Math.abs(d), 3 * Math.abs(e)), M0 = Z ? f((p - Z[1][k]) / (A[0] - Z[0])) : 0, M1 = Y ? f((Y[1][k] - q) / (Y[0] - B[0])) : 0; o[k] = (2 * t3 - 3 * t2 + 1) * p + (t3 - 2 * t2 + t) * h * M0 + (3 * t2 - 2 * t3) * q + (t3 - t2) * h * M1; } return o;
  }
  // everything that depends on how far the story has come (s = 0..4)
  function setAt(S, s, v) {
    const p = along(way(v), s); S.s = s; S.last = s > 2; S.nm = s > 2 ? E(s, 3.80, 3.98) : 1 - E(s, .04, .20); S.lid = 1; S.day = E(s, .4, 3.6); S.wind = 1; S.focus = s < .3 || s > 3.85 ? p.r - .2 : s > 1.7 && s < 2.3 ? 4.8 : s > 2.75 && s < 3.25 ? 4.4 : p.r - 2.4; S.blur = s < .3 ? .0012 : s > 3.85 ? .0022 : .0034; return round(p);
  }

  const fontOf = wi => (getComputedStyle(wi).getPropertyValue('--fs') || '').split(',')[0].replace(/["']/g, '').trim() || 'El Messiri';
  const ready = (font, text) => Promise.race([Promise.all([document.fonts.load(`40px "${font}"`, text || 'وعد'), document.fonts.load('600 40px "Cormorant Garamond"', '&')]), new Promise(r => setTimeout(r, 1800))]).catch(() => {});
  const textOf = e => (e ? e.textContent : '').replace(/\s+/g, ' ').replace(/ ?& ?/, ' & ').trim();

  function mount(wi, frame, tpl, scroller) {
    if (tpl.st !== 'tabaqat') return;
    Object.entries(vars(tpl)).forEach(([k, v]) => wi.style.setProperty(k, v));
    const stage = document.createElement('div'); stage.className = 'tb-stage'; wi.prepend(stage); const veil = document.createElement('div'); veil.className = 'tb-veil';
    if (frame) { const x = scroller.clientHeight || 588; stage.style.height = x + 'px'; stage.style.marginBottom = -x + 'px'; }
    const dir = wi.dir === 'ltr' ? -1 : 1, rm = SC.RM(), gaps = [...wi.querySelectorAll('.tb-gap')], end = wi.querySelector('.tb-end'), hero = wi.querySelector('.st-hero');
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
    // a touch throws sugar; a sideways drag looks round, and the view comes back by itself
    const wake = () => { if (!sc || !sc.state || rm) return; sc.state.joy(); if (sc.touch) sc.touch(); }, look = x => { if (!sc || !sc.state || rm) return; if (!hold) sc.state.gust = .8; to = SC.clamp(x, -1, 1); hold = performance.now() + 1800; if (sc.touch) sc.touch(); };
    [hero, end, ...gaps].forEach(el => { if (!el) return; let p = null;
      el.addEventListener('pointerdown', e => { if (!e.target.closest('a,button')) p = { x: e.clientX, y: e.clientY, side: false, t: to }; });
      el.addEventListener('pointermove', e => { if (!p) return; const dx = Math.abs(e.clientX - p.x), dy = Math.abs(e.clientY - p.y); if (!p.side) { if (dy > 10 && dy > dx) { p = null; return; } if (dx < 8) return; p.side = true; try { el.setPointerCapture(e.pointerId); } catch (x) {} } look(p.t + (e.clientX - p.x) / stage.clientWidth * 2.2); });
      el.addEventListener('pointerup', e => { if (p && !p.side) wake(); p = null; }); el.addEventListener('pointercancel', () => { p = null; });
    });
    // the button and the arrow keys do the same
    const tap = hero && hero.querySelector('.tb-tap');
    if (tap) { tap.addEventListener('click', wake); tap.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); look(to + (e.key === 'ArrowLeft' ? -.4 : .4)); } }); }
    replies(wi, guest);
  }

  // an accepted reply sets a slice beside the couple. The state is read from the form that the invitation itself fills
  const BOAT = '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 32h28M9 32V21l22-6v17M9 26.500l22-3M9 21c-1-5 6-9 13-9 5 0 9 1.500 9 3"/><circle cx="20" cy="8" r="3" fill="currentColor"/></svg>';
  function replies(wi, guest) {
    const form = wi.querySelector('#rsvp form'), done = form && form.querySelector('.done'); if (!done) return;
    const show = () => { const b = form.querySelector('[data-att="yes"]'), yes = !done.hidden && !!b && b.getAttribute('aria-pressed') === 'true', box = form.querySelector('.tb-boat'); guest.on = yes; if (!yes) { if (box) box.remove(); return; } if (box) return; const n = document.createElement('p'); n.className = 'tb-boat'; n.setAttribute('role', 'status'); n.innerHTML = BOAT + '<span>وُضعت لكم شريحة قرب العروسين</span>'; done.after(n); };
    show(); new MutationObserver(show).observe(done, { childList: true, attributes: true, attributeFilter: ['hidden'] });
  }

  // the photos: swipe or use the buttons
  function gallery(wi, dir) {
    wi.querySelectorAll('.tb-gal').forEach(el => {
      const F = [...el.children], nav = el.nextElementSibling, n = F.length, has = nav && nav.matches('.tb-nav'); let i = 0, x0 = null, dx = 0;
      const lay = f => F.forEach((e, j) => { const o = j - i + f, a = Math.min(3, Math.abs(o)); e.style.setProperty('--q', (SC.clamp(o, -1, 1) * -dir).toFixed(3)); e.style.setProperty('--a', Math.min(2.4, a).toFixed(3)); e.style.setProperty('--v', a <= 1.02 ? 'visible' : 'hidden'); e.style.setProperty('--vd', a <= 1.02 ? '0s' : '.9s'); e.style.zIndex = 20 - Math.round(a * 4); });
      const show = k => { i = SC.clamp(k, 0, n - 1); lay(0); F.forEach((e, j) => e.toggleAttribute('aria-hidden', j !== i)); if (has) { nav.children[1].textContent = `${i + 1} / ${n}`; nav.children[dir > 0 ? 2 : 0].disabled = !i; nav.children[dir > 0 ? 0 : 2].disabled = i === n - 1; } };
      if (has) nav.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) show(i - b.dataset.go * dir); }); // in Arabic the next one waits on the left
      el.addEventListener('pointerdown', e => { x0 = e.clientX; dx = 0; el.classList.add('drag'); });
      el.addEventListener('pointermove', e => { if (x0 == null) return; dx = e.clientX - x0; lay(-dx * dir / el.clientWidth); });
      const upp = e => { if (x0 == null) return; x0 = null; el.classList.remove('drag'); if (e.type === 'pointerup' && Math.abs(dx) < 6) return show(i === n - 1 ? 0 : i + 1); show(Math.abs(dx) > 36 ? i + Math.sign(dx) * dir : i); };
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => el.addEventListener(t, upp)); show(0);
    });
  }

  // the «cakedome» opening
  const OPEN_CSS = `.op-cakedome .hgl{position:absolute;inset:0;background-position:center;background-size:cover}
  .op-cakedome .hgl-n{position:absolute;inset:11% 0 auto;text-align:center;font-size:clamp(38px,12vw,64px);line-height:1.3;z-index:2;text-shadow:var(--sh)}.op-cakedome .hgl-n small{display:block;font-size:.4em}.op-cakedome.gl3 .hgl-n{width:1px;height:1px;overflow:hidden;clip-path:inset(50%);inset:0}
  .op-cakedome>.to{top:12%!important}.op-cakedome>.hint{bottom:9%}
  .op-cakedome>.to,.op-cakedome>.hint{width:max-content;max-width:84%;inset-inline:0;margin-inline:auto;padding:7px 20px;border-radius:99px;background:var(--pc);color:var(--pi)!important;box-shadow:0 10px 16px -10px rgba(20,10,50,.6)}
  @media(max-height:520px){.op-cakedome>.to{top:3%}.op-cakedome>.hint{bottom:3%}}`;
  // u seconds after the touch: the glass is lifted off the cake, the eye comes nearer, the names are written in the ring
  function openAt(S, u, v) {
    const hero = way(v)[0][1], K = [[0, Object.assign({}, hero, { r: hero.r * 1.42, th: -.55, y: 6.6, sy: hero.sy * .55 })], [1.0, Object.assign({}, hero, { r: hero.r * 1.38, th: -.50, y: 6.6, sy: hero.sy * .55 })], [4.6, hero], [99, hero]];
    setAt(S, 0, v); const p = along(K, Math.max(0, u)); S.cam = round(p); S.focus = p.r - .2; S.lid = E(u, .25, 3.1); S.nm = SC.clamp((u - 4.1) / 1.6, 0, 1);
  }
  const scene = (p, o) => ({
    wait: SC.RM() ? 50 : SC.supported() ? 8000 : 700,
    html: `<div class="hgl"></div><div class="hgl-n">${o.nm}<small>${o.date || ''}</small></div>`,
    after(d) {
      if (!document.getElementById('waad-cakedome-css')) { const s = document.createElement('style'); s.id = 'waad-cakedome-css'; s.textContent = OPEN_CSS; document.head.appendChild(s); }
      const own = o.tpl && o.tpl.lux && o.tpl.lux.sea, tpl = own ? o.tpl : window.WaadTemplates.resolve(o.tpl && o.tpl.dark ? 'tabaqatcocoa' : 'tabaqat', [], null), V = vars(tpl);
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

  window.WaadTabaqat = { patch, mount, setAt, openAt, ensureCss, vars, poster, scene };
})();
