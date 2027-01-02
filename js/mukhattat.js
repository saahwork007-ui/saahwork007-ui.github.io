/* Waad — «mukhattat»: for a graduation project. One drawing on one page lies on the desk; the pen finishes it, the page folds along its own lines and the project
   stands up out of the paper it was drawn on (mukhattat-sheet.js, mukhattat3d.js). Five pages for five fields of study. The guest folds it flat and lets it rise,
   turns it with a finger, and can print the same page, cut it out and stand it on a desk.
   Straight on the scene or on drawing sheets held with tape (.boxed). Also the «popsheet» opening. */
(function () {
  'use strict';
  const SC = window.WaadScene, W3 = window.WaadMukhattat3D, PS = window.WaadMukhattatSheet, E = SC.ease, sm = W3.sm, UP = Math.PI / 2, FLAT = Math.PI - .012;
  const CSS = `
  .wi.wi.st-mukhattat{overflow:clip;--u:min(100vw,50lvh);--sheen:color-mix(in srgb,var(--rim) 13%,transparent);--rim:var(--ln3,#D9A184);--hl:color-mix(in srgb,var(--rim) 55%,transparent);--glass:color-mix(in srgb,var(--card) 94%,transparent);--veil:color-mix(in srgb,var(--vl,var(--so)) 95%,transparent)}
  .wi.wi.in-frame.st-mukhattat{--u:294px}
  .st-mukhattat .mk-stage{position:sticky;top:0;height:100vh;height:100lvh;margin-bottom:-100vh;margin-bottom:-100lvh;z-index:0;overflow:hidden;background:var(--bg) var(--poster) 50% 50%/auto calc(var(--u)*2.164) no-repeat;pointer-events:none}
  /* the still picture behind the live one, for the moment before it is ready and for devices without WebGL */
  .st-mukhattat .mk-stage canvas{position:absolute;inset:0;width:100%;height:100%}
  @media(min-aspect-ratio:31/50){.wi:not(.in-frame).st-mukhattat .mk-stage{background-image:var(--wide);background-size:cover}}
  /* the same parts in cards: a drawing sheet with its frame and its fine grid, held on the desk with a strip of tape */
  .wi.wi.st-mukhattat.boxed section:not(.mk-free)>.wrap,.wi.wi.st-mukhattat.boxed .mk-ev,.wi.wi.st-mukhattat.boxed h2.mk-h{position:relative;isolation:isolate;box-sizing:border-box;margin-inline:auto;background:none;border-radius:0;box-shadow:none}
  .wi.wi.st-mukhattat.boxed section:not(.mk-free)>.wrap,.wi.wi.st-mukhattat.boxed .mk-ev{width:calc(100% - 36px);max-width:440px;padding:64px 32px 46px}
  .wi.wi.st-mukhattat.boxed section:not(.mk-free)>.wrap:before,.st-mukhattat.boxed .mk-ev:before{content:"";position:absolute;inset:0;z-index:-2;pointer-events:none;border-radius:2px;background:var(--grid),linear-gradient(170deg,var(--c1),var(--c2));outline:1.500px solid var(--fr);outline-offset:-13px;box-shadow:0 26px 34px -20px var(--shade),0 2px 5px -1px var(--shade)}
  .wi.wi.st-mukhattat.boxed section:not(.mk-free)>.wrap:after,.st-mukhattat.boxed .mk-ev:after{content:"";position:absolute;left:50%;top:-13px;width:108px;height:27px;translate:-50% 0;rotate:-1.600deg;z-index:-1;pointer-events:none;background:linear-gradient(90deg,rgba(255,255,255,.18),transparent 12% 88%,rgba(255,255,255,.18)),var(--tape);clip-path:polygon(0 0,2% 12%,0 25%,2% 38%,0 50%,2% 62%,0 75%,2% 88%,0 100%,100% 100%,98% 88%,100% 75%,98% 62%,100% 50%,98% 38%,100% 25%,98% 12%,100% 0)}.st-mukhattat.boxed .mk-ev:nth-of-type(2n):after{rotate:1.800deg}
  .wi.wi.st-mukhattat.boxed section[data-s]{padding-top:64px}
  /* one covered sun in each place is enough */
  .st-mukhattat .wrap:has(.mk-ph)>.mk-ic,.st-mukhattat .mk-ic+.mk-ic{display:none}.wi.wi.st-mukhattat.boxed .wrap>.mk-ph{margin-top:0}
  .wi.wi.st-mukhattat.boxed .lx-cd{margin:16px auto 8px}
  .wi.wi.st-mukhattat.boxed h2.mk-h{width:max-content;max-width:88%;margin:0 auto 46px;padding:12px 40px 15px;border-radius:2px;background:linear-gradient(170deg,var(--c1),var(--c2));outline:1.500px solid var(--fr);outline-offset:-7px;box-shadow:0 14px 20px -12px var(--shade)}
  .wi.wi.st-mukhattat.boxed section.mk-free>.wrap{padding:0}
  .wi.wi.st-mukhattat.boxed .mk-ev{margin-top:52px;padding:50px 34px 44px}.st-mukhattat.boxed .mk-ev h3{font-family:var(--fs);font-weight:600;font-size:clamp(24px,7.2cqi,32px);margin:12px 0 6px}.st-mukhattat.boxed .mk-lamp{margin:0 auto 6px}
  .st-mukhattat.boxed .mk-ev p{margin:4px 0}.st-mukhattat.boxed .mk-ev p.m{color:var(--mu);font-size:14.5px}
  @container (min-width:1000px){
    W.st-mukhattat.boxed section:not(.mk-free)>.wrap{max-width:860px;padding:74px 82px 64px}
    W.st-mukhattat.boxed [data-s=letter]>.wrap:has(.mk-ph){max-width:980px;display:grid;grid-template-columns:350px 1fr;gap:0 58px;align-items:center;padding:70px 62px 62px}W.st-mukhattat.boxed [data-s=letter]>.wrap:has(.mk-ph)>.mk-ic{grid-column:1/-1}
    W.st-mukhattat.boxed [data-s=events]>.wrap{max-width:1000px;align-items:stretch}W.st-mukhattat.boxed [data-s=events]>.wrap>.mk-h{flex:0 0 auto;margin-inline:30%}
    W.st-mukhattat.boxed [data-s=events]>.wrap>.mk-ev{flex:0 1 calc(50% - 26px);max-width:450px;min-width:0;margin-inline:0;padding:64px 44px 46px}
  }
  
  .st-mukhattat .mk-stage canvas{opacity:0;transition:opacity .5s}.st-mukhattat .mk-stage canvas[data-ready]{opacity:1}
  .st-mukhattat>:not(.mk-stage,.mus,.wlang){position:relative;z-index:1}
  .wi.wi.st-mukhattat section{padding:44px 0 30px;background:none}
  .wi.wi.st-mukhattat h2.sc{font-family:var(--fs);font-weight:600;font-size:clamp(25px,7.4cqi,35px)}
  /* no boxes: the words lie straight on the scene, on a soft veil of its own colour that fades away above and below */
  .wi.wi.st-mukhattat:not(.boxed) section>.wrap{position:relative;width:100%;max-width:none;box-sizing:border-box;margin:0;padding:72px max(28px,50% - 245px) 80px;border:0;border-radius:0;box-shadow:none;background:none}
  .st-mukhattat .mk-veil{position:absolute;inset:0;background:var(--vl,var(--bg));opacity:0;z-index:2;pointer-events:none}
  .wi.wi.st-mukhattat:not(.boxed) :is(section,.mk-end){text-shadow:0 0 12px var(--vl)}.wi.wi.st-mukhattat:not(.boxed) :is(p.m,.lead,.lx-card p){color:var(--ink)}
  .st-mukhattat .mk-ic{display:block;width:112px;height:64px;margin:0 auto 10px;color:var(--ac)}.st-mukhattat .mk-ic svg{display:block;width:100%;height:100%;overflow:visible}
  .st-mukhattat .mk-ic .w{color:var(--rim)}.st-mukhattat .mk-ic .s{stroke-dasharray:1}
  .wi.st-mukhattat .lx-card{border:0;background:none;box-shadow:none;padding:6px 0 0;margin:0}.wi.st-mukhattat .lx-card .lx-notch{display:none}
  .wi.wi.st-mukhattat .lx-card:has(>.lx-pill){margin-top:30px;padding-top:38px}
  .wi.wi.st-mukhattat .b{border-radius:5px}
  /* hero and closing: the name of the project over the page, who made it and the day on the empty desk before it. All lengths follow the picture (--u) */
  .wi.wi.st-mukhattat .st-hero,.wi.wi.st-mukhattat .mk-end{position:relative;height:100svh;min-height:100svh;display:block;padding:0!important;box-sizing:border-box;background:none;text-align:center;touch-action:pan-y;--mid:50lvh}
  .wi.in-frame.in-frame.st-mukhattat .st-hero{min-height:590px;height:590px;--mid:294px}.wi.in-frame.in-frame.st-mukhattat .mk-end{--mid:294px}
  .wi.wi.st-mukhattat .st-hero .lx-to{position:absolute;top:max(14px,calc(var(--mid) - var(--u)*1.00));inset-inline:0;width:max-content;max-width:min(66cqi,360px);margin:0 auto;padding:4px 18px 6px;border:0;border-radius:4px;background:var(--glass);box-shadow:none;color:var(--ink)!important;font-size:15px;text-shadow:none}
  .st-mukhattat :is(.mk-hl,.names,.mk-dt),.wi.st-mukhattat .mk-end :is(.sc,.nm,.mk-at),.op-popsheet .mk-hl,.op-popsheet .names{position:absolute;left:50%;translate:-50% -50%;margin:0;box-sizing:border-box;color:var(--li)!important;text-shadow:0 0 14px var(--hv),0 1px 4px var(--hv)!important;text-align:center}
  .st-mukhattat .mk-hl,.op-popsheet .mk-hl{top:calc(var(--mid) - var(--u)*.700);width:calc(var(--u)*.90);font-family:var(--fs);font-weight:600;font-size:calc(var(--u)*.084);line-height:1.35}.mk-hl p{margin:0;font:inherit;text-wrap:balance;color:inherit}.mk-hl small{display:block;margin:0 0 .35em;font:500 max(14px,calc(var(--u)*.039))/1.4 var(--fb);color:var(--gl2)}
  .st-mukhattat .mk-hl.mk-long,.op-popsheet .mk-hl.mk-long{font-size:calc(var(--u)*.069)}.st-mukhattat .mk-hl.mk-xlong,.op-popsheet .mk-hl.mk-xlong{font-size:calc(var(--u)*.052)}
  .st-mukhattat .names,.wi.st-mukhattat .mk-end .nm,.op-popsheet .names{top:calc(var(--mid) + var(--u)*.590);width:calc(var(--u)*.94);font-family:var(--fs);font-weight:600;font-size:calc(var(--u)*.090);line-height:1.35;color:var(--la)!important;transition:none}
  .st-mukhattat .names.mk-long,.op-popsheet .names.mk-long{font-size:calc(var(--u)*.074)}.st-mukhattat .names.mk-xlong,.op-popsheet .names.mk-xlong{font-size:calc(var(--u)*.054)}
  .wi.wi.st-mukhattat .names i,.op-popsheet .names i{display:inline-block;font-style:normal;font-size:.7em;color:var(--gl2);padding:0 .16em}
  .st-mukhattat .mk-dt,.wi.st-mukhattat .mk-end .mk-at{top:calc(var(--mid) + var(--u)*.735);width:calc(var(--u)*.90);font-family:var(--fb);font-size:max(14px,calc(var(--u)*.041));line-height:1.55;text-wrap:balance;color:var(--ls)!important;text-shadow:0 0 12px var(--hs),0 0 4px var(--hs)!important}.st-mukhattat .mk-dt b{font-weight:500}
  .st-mukhattat :is(.mk-hl,.mk-dt,.names,.mk-end .sc,.mk-end .nm,.mk-end .mk-at):before,.op-popsheet .mk-hl:before{content:"";position:absolute;inset:-34px -3%;z-index:-1;background:radial-gradient(closest-side,var(--hs) 30%,transparent);opacity:var(--ho,.7)}
  .wi.st-mukhattat .mk-end :is(.sc,.nm,.mk-at){margin-top:0}.wi.st-mukhattat .mk-end .sc{top:calc(var(--mid) - var(--u)*.690);width:calc(var(--u)*.80);font-family:var(--fs);font-weight:500;font-size:max(19px,calc(var(--u)*.060));line-height:1.6;text-wrap:balance}
  .wi.wi.st-mukhattat :is(.mk-tap,.mk-end .by){background:var(--glass);border-radius:4px;color:var(--ink)!important;text-shadow:none!important}.wi.wi.st-mukhattat .mk-end .by{padding:3px 14px 5px}
  .st-mukhattat .mk-tap{position:absolute;top:min(calc(100svh - 56px),calc(var(--mid) + var(--u)*.865));left:50%;translate:-50% 0;display:flex;align-items:center;gap:9px;width:max-content;min-height:44px;margin:0;padding:6px 20px 8px;border:1px solid var(--hl);font:500 14.5px/1.4 var(--fb);cursor:pointer}
  .wi.in-frame.st-mukhattat .mk-tap{top:534px}.st-mukhattat .mk-tap svg{width:21px;height:21px;flex:none}.st-mukhattat .mk-tap:focus-visible{outline:3px solid var(--ink);outline-offset:3px}
  /* the opening has just shown these two in the same place */
  .wi.wi.st-mukhattat .st-hero :is(.mk-hl,.names).rv{opacity:1;transform:none;filter:none;transition:none}
  .st-mukhattat .mk-caps{position:absolute;inset:0;width:100%;height:100%;opacity:1!important}
  /* the page to keep: it lies there as it comes out of the printer */
  .st-mukhattat .mk-page{width:min(70%,250px);aspect-ratio:1/1.4142;margin:26px auto 30px;background:#fff;rotate:-2.200deg;box-shadow:0 26px 34px -18px var(--shade),0 1px 4px var(--shade)}.st-mukhattat .mk-page canvas{display:block;width:100%;height:100%}
  .st-mukhattat .mk-dl{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:48px;margin-top:20px}.st-mukhattat .mk-dl svg{width:20px;height:20px}
  /* the steps of the work, lettered like the revisions of a drawing */
  .st-mukhattat .pj-st{counter-reset:rv;gap:0!important;border-top:1px solid var(--hl)}.st-mukhattat .pj-st li{position:relative;padding:13px 0 13px;padding-inline-start:52px;border-bottom:1px solid var(--hl)}.st-mukhattat .pj-st li:before{content:"أ";position:absolute;inset-inline-start:4px;top:16px;display:grid;place-items:center;width:32px;height:32px;box-sizing:border-box;border:1.500px solid var(--ac);border-radius:50%;color:var(--ac);font:600 16px/1 var(--fs)}.st-mukhattat .pj-st li:nth-child(2):before{content:"ب"}.st-mukhattat .pj-st li:nth-child(3):before{content:"ج"}.st-mukhattat .pj-st li:nth-child(4):before{content:"د"}
  .wi[lang=en].st-mukhattat .pj-st li:before{content:"A"}.wi[lang=en].st-mukhattat .pj-st li:nth-child(2):before{content:"B"}.wi[lang=en].st-mukhattat .pj-st li:nth-child(3):before{content:"C"}.wi[lang=en].st-mukhattat .pj-st li:nth-child(4):before{content:"D"}
  .st-mukhattat .mk-gap{height:calc(165svh*var(--gp,1));touch-action:pan-y}.wi.in-frame.st-mukhattat .mk-gap{height:calc(960px*var(--gp,1))}
  .st-mukhattat .mk-ph{position:relative;margin:44px auto 34px;width:min(100%,320px);padding:0;background:none}
  .st-mukhattat .mk-ph:before{content:"";position:absolute;inset:0;border-radius:2px;background:var(--grid),linear-gradient(170deg,var(--c1),var(--c2));outline:1.500px solid var(--fr);outline-offset:-6px;box-shadow:0 24px 34px -16px var(--shade);rotate:-1.200deg}.st-mukhattat .mk-ph:after{content:"";position:absolute;left:50%;top:-14px;width:96px;height:26px;translate:-50% 0;rotate:-2deg;background:var(--tape)}
  .st-mukhattat .mk-ph img{position:relative;display:block;width:100%;margin:0;aspect-ratio:1;object-fit:cover;object-position:50% 30%;border:15px solid transparent;border-radius:0;box-sizing:border-box;rotate:-1.200deg}
  .st-mukhattat .mk-band{width:calc(100% - 44px);max-width:470px;margin:0 auto}.st-mukhattat .mk-band .mk-ph{margin:44px auto 0}
  /* countdown: four measures of the drawing. The line of each is drawn as long as the time that is left */
  .wi.wi.st-mukhattat .lx-cd{display:grid;grid-template-columns:repeat(3,1fr);gap:30px 20px;max-width:330px;margin:20px auto 0;padding:0;border:0;background:none;box-shadow:none}.wi.wi.st-mukhattat .lx-cd em{display:none}
  .wi.wi.st-mukhattat .lx-cd div{position:relative;isolation:isolate;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:0;max-width:none;min-width:0;padding:0;border:0;background:none;box-shadow:none;-webkit-mask:none}
  .wi.wi.st-mukhattat .lx-cd b{order:1;display:block;width:auto;height:auto;padding:0;font-family:Jost,var(--fb);font-weight:500;font-size:33px;line-height:1.15;color:var(--ink);text-align:center;font-variant-numeric:tabular-nums;background:none;box-shadow:none}
  .wi.wi.st-mukhattat .lx-cd span{order:3;margin-top:8px;font-size:14.5px;color:var(--ink)}
  .wi.wi.st-mukhattat .lx-cd div:first-child{grid-column:1/-1}.wi.wi.st-mukhattat .lx-cd div:first-child b{font-size:104px;line-height:1}.wi.wi.st-mukhattat .lx-cd div:first-child span{font-size:17px;margin-top:10px}
  .wi.wi.wi.st-mukhattat .lx-cd div:not(:first-child) b{font-size:33px!important}
  .st-mukhattat .mk-lv{order:2;position:relative;display:block;width:100%;height:19px;margin-top:7px;color:var(--ac);text-decoration:none;border-inline:1.500px solid currentColor;box-sizing:border-box;background:repeating-linear-gradient(90deg,currentColor 0 5px,transparent 5px 10px) 50% 50%/100% 1px no-repeat}
  .st-mukhattat .mk-lv i{position:absolute;inset-block:0;inset-inline-start:0;width:calc(var(--lv,1)*100%);transition:width .5s;background:linear-gradient(currentColor,currentColor) 50% 50%/100% 2px no-repeat}
  .st-mukhattat .mk-lv i:before,.st-mukhattat .mk-lv i:after{content:"";position:absolute;top:50%;width:11px;height:8px;margin-top:-4px;background:currentColor;clip-path:polygon(0 50%,100% 0,100% 100%)}.st-mukhattat .mk-lv i:before{left:0}.st-mukhattat .mk-lv i:after{right:0;scale:-1 1}
  /* the events: the day of the month stands up out of a small folded sheet */
  .st-mukhattat .mk-lamp{position:relative;display:block;width:86px;height:98px;font-style:normal;perspective:300px;perspective-origin:50% 0}
  .st-mukhattat .mk-lamp b{position:absolute;inset:0 7px auto;height:62px;display:grid;place-items:center;background:linear-gradient(175deg,var(--pw) 45%,color-mix(in srgb,var(--pw) 80%,var(--pg)));outline:1px solid color-mix(in srgb,var(--pt) 45%,transparent);outline-offset:-5px;color:var(--pt);font:600 30px/1 Jost,var(--fb);font-variant-numeric:lining-nums;text-shadow:none!important}
  .st-mukhattat .mk-lamp:after{content:"";position:absolute;top:62px;left:7px;right:7px;height:50px;background:linear-gradient(rgba(0,0,0,.34),transparent 55%),var(--pw);outline:1px solid color-mix(in srgb,var(--pt) 45%,transparent);outline-offset:-5px;transform:rotateX(58deg);transform-origin:50% 0;box-shadow:0 18px 16px -8px var(--shade)}
  .wi.wi.st-mukhattat:not(.boxed) .mk-ev{position:relative;display:grid;grid-template-columns:auto minmax(0,1fr);gap:0 24px;width:100%;max-width:430px;box-sizing:border-box;margin:0 auto;padding:0 0 46px;text-align:start}.st-mukhattat:not(.boxed) .mk-ev>:not(.mk-lamp){grid-column:2}.st-mukhattat:not(.boxed) .mk-lamp{grid-row:1/span 9}
  .st-mukhattat:not(.boxed) .mk-ev h3{font-family:var(--fs);font-weight:600;font-size:clamp(25px,7.4cqi,34px);line-height:1.35;margin:0 0 4px}
  .st-mukhattat .mk-ev>.sti{display:none}
  .st-mukhattat:not(.boxed) .mk-ev p{margin:3px 0}.wi.wi.st-mukhattat:not(.boxed) .mk-ev p+div{justify-content:flex-start}.st-mukhattat:not(.boxed) .mk-ev p.m{color:var(--mu);font-size:14.5px}
  /* photos: in a frame of the same metal */
  .st-mukhattat .mk-gal{position:relative;width:min(74cqi,330px);aspect-ratio:4/5;margin:34px auto 40px;overflow:visible;touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none;clip-path:inset(-18px -18px -44px)}
  .st-mukhattat .mk-gal:before{content:"";position:absolute;inset:-12px;z-index:-1;border-radius:2px;background:var(--grid),linear-gradient(170deg,var(--c1),var(--c2));outline:1.500px solid var(--fr);outline-offset:-5px;box-shadow:0 22px 30px -16px var(--shade)}
  .st-mukhattat .mk-gal figure{position:absolute;inset:0;margin:0;clip-path:inset(0 round 1px);transform:translateX(calc(var(--q)*0%));opacity:calc(1 - min(1,var(--a)));visibility:var(--v);transition:opacity .8s,visibility 0s var(--vd,0s);pointer-events:none}
  .st-mukhattat .mk-gal.drag figure{transition:none}
  .st-mukhattat .mk-gal img{display:block;width:100%;height:100%;object-fit:cover;pointer-events:none}
  .st-mukhattat .mk-nav{position:relative;display:flex;justify-content:center;align-items:center;gap:14px;direction:ltr;z-index:30}
  .st-mukhattat .mk-nav button{width:48px;height:48px;border:1px solid var(--hl);border-radius:4px;background:var(--card);color:var(--ink);cursor:pointer;display:grid;place-items:center}
  .st-mukhattat .mk-nav button[disabled]{opacity:.4;cursor:default}
  .st-mukhattat .mk-nav svg{width:20px;height:20px}.st-mukhattat .mk-nav span{min-width:64px;text-align:center;color:var(--ink);font-size:15px}
  /* closing */
  .wi.wi.st-mukhattat .mk-end{margin-top:calc(118svh*var(--gp,1))}
  .wi.in-frame.in-frame.st-mukhattat .mk-end{min-height:588px;margin-top:calc(640px*var(--gp,1))}
  .wi.st-mukhattat .mk-end .wrap{padding:0;position:static}
  .wi.st-mukhattat .mk-end .by{position:absolute;top:min(calc(100svh - 38px),calc(var(--mid) + var(--u)*.905));left:50%;translate:-50% 0;width:max-content;margin:0;font-size:13px}.wi.st-mukhattat .mk-end .by a{color:inherit}
  .wi.in-frame.st-mukhattat .mk-end .by{top:554px}
  @media(prefers-reduced-motion:no-preference){.st-mukhattat .mk-tap svg{animation:mkTap 3.4s ease-in-out infinite}
    .wi.wi.st-mukhattat .mk-ic.rv{opacity:1;transform:none}.st-mukhattat .mk-ic .s{transition:stroke-dashoffset 1.6s cubic-bezier(.5,.1,.3,1) .15s}.st-mukhattat .mk-ic.rv:not(.rv-in) .s{stroke-dashoffset:1}.st-mukhattat .mk-ic :is(.h,.bn){transition:opacity .9s 1.1s,transform 1.1s 1.1s;transform-origin:56px 0}.st-mukhattat .mk-ic.rv:not(.rv-in) :is(.h,.bn){opacity:0}.st-mukhattat .mk-ic.rv:not(.rv-in) .h{transform:translateY(-14px)}}
  @media(prefers-reduced-motion:reduce){.st-mukhattat .mk-gal figure{transition:none}}

  @keyframes mkTap{50%{transform:translateY(-3px)}}
  .wi.wi.st-mukhattat #rsvp form{width:100%;box-sizing:border-box}
  .wi.wi.st-mukhattat #rsvp form :is(button,input,select),.wi.wi.st-mukhattat .wf :is(button,input){min-height:46px}.st-mukhattat .mk-boat{display:flex;align-items:center;justify-content:center;gap:10px;margin:14px 0 0;color:var(--ac);font-size:15.5px}.st-mukhattat .mk-boat svg{width:30px;height:30px;flex:none}
  @media(orientation:landscape) and (max-height:520px){.wi.wi.wi.st-mukhattat:not(.in-frame) .mk-tap{display:none}.wi.wi.wi.st-mukhattat:not(.in-frame) .lx-to{display:none}}
  @container (min-width:1000px){
    W.st-mukhattat .lx-to{font-size:17px}
    W.st-mukhattat:not(.boxed) section[data-s]>.wrap{max-width:900px;padding-inline:80px}
    W.st-mukhattat .lx-cd{max-width:330px}
    W.st-mukhattat [data-s=rsvp] .lx-card{padding:0}
    W.st-mukhattat:not(.boxed) [data-s=letter]>.wrap:has(.mk-ph){display:grid;grid-template-columns:320px minmax(0,1fr);gap:0 54px;align-items:center}W.st-mukhattat:not(.boxed) [data-s=letter]>.wrap:has(.mk-ph)>.mk-ic{grid-column:1/-1}
    W.st-mukhattat [data-s=faq]>.wrap>.mk-ic{grid-column:1/-1}W.st-mukhattat .mk-ph{margin:44px 0 0}W.st-mukhattat .mk-band{max-width:470px}
    W.st-mukhattat .mk-gal{width:320px}
  }`.replace(/\bW(?=\.)/g, '.wi.wi.wi');
  let done = false;
  function ensureCss() { if (done) return; done = true; const s = document.createElement('style'); s.id = 'waad-mukhattat-css'; s.textContent = CSS; document.head.appendChild(s); }
  const poster = (tpl, small) => `img/art/mukhattat${tpl.va ? '-' + tpl.va : ''}${small ? '-t' : ''}.webp`;
  function vars(tpl) {
    const k = tpl.dark, L = tpl.lux || {}, ln = L.gln || 'rgba(255,255,255,.07)';
    return { '--poster': `url(${poster(tpl)})`, '--wide': `url(${poster(tpl).replace('.webp', '-w.webp')})`, '--c1': L.c1 || tpl.p.card, '--c2': L.c2 || tpl.p.soft, '--fr': L.fr || 'rgba(255,255,255,.75)', '--grid': `linear-gradient(${ln} 1px,transparent 1px) 0 0/100% 22px,linear-gradient(90deg,${ln} 1px,transparent 1px) 50% 0/22px 100%`, '--tape': L.tape || 'rgba(236,220,180,.82)', '--pw': tpl.p.ink, '--pg': tpl.p.accent, '--pt': tpl.p.card,
      '--li': L.li || tpl.p.ink, '--la': L.la || tpl.p.ink, '--ls': L.ls || tpl.p.ink, '--hv': L.hv || 'rgba(8,14,30,.9)', '--hs': L.hs || L.hv || 'rgba(8,14,30,.9)', '--ho': k ? '.62' : '.80', '--gl2': L.gl2 || tpl.p.accent, '--gd': L.gd || '#C4934A', '--ln3': L.line || '#8FB4E8', '--shade': k ? 'rgba(2,5,14,.8)' : 'rgba(60,54,44,.38)', '--vl': L.veil || tpl.p.bg };
  }

  // the page as it folds: its ground, its wall, and a small house that rises between them
  const emblem = `<i class="mk-ic" data-rv aria-hidden="true"><svg viewBox="0 0 112 64" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path class="s" pathLength="1" d="M33 4h46v33H33ZM33 37L21 58h70L79 37"/><path class="h" d="M45 48V23h22v25ZM45 23l3-6h16l3 6M52.500 48v-8.500a3.500 3.500 0 0 1 7 0V48"/><path class="w s" pathLength="1" d="M2 58h13M97 58h13M8 53v10M104 53v10"/></svg></i>`;
  const FOLD = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 4h12v9H6ZM6 13l-3 7h18l-3-7"/><path d="M12 10.500v-4M10 8.200l2-1.900 2 1.900"/></svg>', DOWN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7.500 11l4.500 4.500L16.500 11M5 20h14"/></svg>';
  const isP = d => !!d && (d.occasion || 'wedding') === 'project' && !!d.project;

  function patch(S, c) {
    const { tpl, d, g, esc, nl, fmt, NM, events, photos, cover, T, h } = c;
    if (tpl.st !== 'mukhattat') return;
    ensureCss();
    const { nwords, evBtns, pair, day, where } = h, p = isP(d) ? d.project : null;
    const print = (src, alt) => `<div class="mk-ph" data-rv><img src="${esc(src)}" alt="${alt}" loading="lazy"></div>`;
    const ar = q => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${q}"/></svg>`;
    // the page to print and fold, after the project itself. Every guest can have the model
    if (S.project && p) S.project += `<section class="mk-keep"><div class="wrap"><h2 class="sc" data-rv>المشروع على مكتبكم</h2><div class="mk-page" data-rv role="img" aria-label="ورقة القص والطي"></div><p class="lead" data-rv="1">اطبعوا الورقة، قصّوا الخطوط المتصلة، واطووا المتقطعة، فيقف المشروع أمامكم.</p><button type="button" class="b pri mk-dl" data-rv="2">${DOWN}<span>تنزيل الورقة</span></button></div></section>`;
    Object.keys(S).forEach(n => { if (typeof S[n] === 'string' && !/hero|letter|events|band|story|gallery|closing/.test(n)) S[n] = S[n].replace(/<div class="wrap">/g, `<div class="wrap">${emblem}`); });
    if (S.countdown && p) S.countdown = S.countdown.replace('العدّ التنازلي<', 'باقي على المناقشة<');
    const last = events.slice().sort((a, b) => String(a.date || '').localeCompare(String(b.date || ''))).pop() || {}, lt = last.date ? fmt(last.date, last.time, d.months) : null;
    const len = String(d.bride || '').length + (pair ? String(d.groom || '').length + 3 : 0), size = len > 26 ? ' mk-xlong' : len > 15 ? ' mk-long' : '';
    const head = d.headline || 'ندعوكم لمناقشة مشروع التخرّج', title = p && p.title ? p.title : head, tl = title.length;
    S.hero = `<header class="lx-hero st-hero" data-kind="${p ? esc(p.major) : 'gen'}" data-title="${p ? esc(p.title || '') : ''}" data-sup="${p ? esc(String(p.supervisor || '').split('\n')[0]) : ''}" data-day="${esc(String((events[0] || {}).date || '').slice(0, 4))}" data-prj="${p ? 1 : 0}">${g ? `<div class="lx-to" data-rv>إلى ${esc(g.name)}</div>` : ''}<div class="mk-hl${tl > 58 ? ' mk-xlong' : tl > 30 ? ' mk-long' : ''}" data-rv>${title === head ? '' : `<small>${esc(head)}</small>`}<p>${esc(title)}</p></div>
      <div class="names${size}" data-rv role="heading" aria-level="1">${nwords(d, NM, esc, pair ? '&amp;' : '')}</div>${day ? `<p class="mk-dt" data-rv="2"><b>${esc(day.day)}، ${esc(day.greg)}</b>${where ? `<br>${esc(where)}` : ''}</p>` : ''}<button type="button" class="mk-tap" aria-pressed="false">${FOLD}<span>اطووا المخطط</span></button></header>`;
    S.letter = `<section><div class="wrap">${emblem}${cover ? print(cover, 'صورة') : ''}<div><h2 class="sc" data-rv>${T('letter', esc(d.greeting || 'أحبّاءنا الأعزاء'))}</h2>${d.hosts || d.intro ? `<p class="lead" data-rv="1">${esc(d.hosts || '')} ${esc(d.intro || '')}</p>` : ''}${d.welcome ? `<p class="lead" data-rv="2" data-read>${nl(d.welcome)}</p>` : ''}</div></div></section>`;
    if (events.length) S.events = `<section class="mk-free"><div class="wrap"><h2 class="sc mk-h" data-rv>${T('events', events.length > 1 ? 'المواعيد' : 'الموعد')}</h2>${events.map((e, i) => { const x = fmt(e.date, e.time, d.months); return `<article class="mk-ev" data-rv="${i % 2}">${e.date ? `<i class="mk-lamp" aria-hidden="true"><b>${+String(e.date).slice(8, 10)}</b></i>` : ''}<h3>${esc(e.name)}</h3><p>${esc(x.day)}، ${esc(x.greg)}</p><p class="m">${esc(x.hijri)}</p><p>الساعة ${esc(x.time)}</p><p><b>${esc(e.venue)}</b></p>${e.address ? `<p class="m">${esc(e.address)}</p>` : ''}${evBtns(e)}</article>`; }).join('')}</div></section>`;
    const verse = d.showVerse && d.verse;
    S.band1 = verse ? `<section><div class="wrap">${emblem}<p class="lead" data-rv style="font-family:'Amiri',serif;margin:0 auto">﴿ ${esc(d.verse)} ﴾</p></div></section>` : '';
    S.band2 = '';
    if (d.story) S.story = `<section><div class="wrap">${emblem}<h2 class="sc" data-rv>${T('story', 'ومن هنا تبدأ حكايتنا')}</h2><p class="lead" data-read>${esc(d.story).replace(/\n/g, '<br>')}</p></div></section>`;
    const gp = photos.slice(cover && photos[0] === cover ? 1 : 0), N = gp.length;
    S.gallery = N ? `<section><div class="wrap mk-pan">${emblem}<h2 class="sc" data-rv>${T('gallery', p ? 'صور من المشروع' : 'من قصتنا')}</h2><div class="mk-gal" role="group" aria-label="صور">${gp.map((u, i) => `<figure style="--q:${i ? 1 : 0};z-index:${i + 1}"${i ? ' aria-hidden="true"' : ''}><img src="${esc(u)}" alt="صورة ${i + 1}" loading="lazy" draggable="false"></figure>`).join('')}</div>${N > 1 ? `<div class="mk-nav"><button type="button" data-go="-1" aria-label="السابق">${ar('M15 5l-7 7 7 7')}</button><span aria-live="polite" dir="ltr">1 / ${N}</span><button type="button" data-go="1" aria-label="التالي">${ar('M9 5l7 7-7 7')}</button></div>` : ''}</div></section>` : '';
    S.closing = `<footer class="lx-close mk-end"><div class="wrap"><p class="sc" data-rv>${esc(d.closing || 'حضوركم أجمل ختام لسنوات الدراسة')}</p><p class="nm" data-rv="1">${NM(d, ' و', esc)}</p>${lt ? `<p class="mk-at" data-rv="2">${esc(lt.day)}، ${esc(lt.greg)}<br><span>الساعة ${esc(lt.time)}</span></p>` : ''}</div><p class="by">صُنعت بحب مع <b>وعد</b></p></footer>`;
    // the open stretches, the last one first: the lights in the windows, close to the walls, the flat drawing. A missing section hands its place on
    const gap = (keys, n) => { const k = keys.find(k => typeof S[k] === 'string' && S[k]); if (k) S[k] = S[k].replace(/^<(section|footer)([^>]*)>/, (m, t, a) => `<div class="mk-gap" data-sea="${n}" aria-hidden="true"></div>${m}`); };
    gap(['rsvp', 'wishes', 'closing'], 3); gap(['gallery', 'timeline', 'band1', 'story', 'dress', 'closing'], 2); gap(['project', 'countdown', 'events', 'band1', 'closing'], 1);
  }

  // where the graduate stands on each page
  const GX = { arch: .51, code: .62, mech: .79, med: .62, gen: .62 };
  // the way: [place of the story, {what the eye looks at, how far, from which side, from how high, the fold, the lamp, the light behind the page}]
  const way = kind => [[0, 0, .42, -.05, 3.95, 0, -.53, 1, 1, .30], [.45, 0, .22, .02, 3.70, 0, -.95, .45, 1, .10], [1, 0, 0, .14, 3.62, 0, -1.36, 0, 1, 0], [1.4, 0, .10, .10, 3.3, .20, -1.05, .30, 1, .12], [2, -.14, .55, -.22, 2.75, .62, -.42, 1, .92, .50], [2.5, .12, .48, -.30, 2.70, .05, -.40, 1, .45, .85], [3, GX[kind] - .20, .33, -.62, 2.05, -.34, -.34, 1, .13, 1], [3.5, .10, .42, -.20, 3.3, -.16, -.46, 1, .40, .95], [4, 0, .42, -.05, 3.95, 0, -.53, 1, .74, .75]].map(a => [a[0], { x: a[1], y: a[2], z: a[3], r: a[4], yaw: a[5], pitch: a[6], f: a[7], lamp: a[8], back: a[9] }]);
  // a smooth line through the poses, never past them
  function along(L, s) {
    let i = 0; while (i < L.length - 2 && s > L[i + 1][0]) i++; const n = L.length - 1, A = L[i], B = L[i + 1], h = B[0] - A[0], t = SC.clamp((s - A[0]) / h, 0, 1), o = {}, Z = i > 0 ? L[i - 1] : null, Y = i + 1 < n ? L[i + 2] : null, t2 = t * t, t3 = t2 * t;
    for (const k in A[1]) { const p = A[1][k], q = B[1][k], d = (q - p) / h, f = e => e * d <= 0 ? 0 : Math.sign(d) * Math.min(Math.abs(d + e) / 2, 3 * Math.abs(d), 3 * Math.abs(e)), M0 = Z ? f((p - Z[1][k]) / (A[0] - Z[0])) : 0, M1 = Y ? f((Y[1][k] - q) / (Y[0] - B[0])) : 0; o[k] = (2 * t3 - 3 * t2 + 1) * p + (t3 - 2 * t2 + t) * h * M0 + (3 * t2 - 2 * t3) * q + (t3 - t2) * h * M1; } return o;
  }

  // everything that depends on how far the story has come. `box` is the stage: the picture is composed for a width of half its height
  const focal = box => 1.5 * Math.min(1, box.clientHeight / 2 / Math.max(1, box.clientWidth));
  const eye = (S, p, box) => { const F = focal(box), c = Math.cos(p.pitch), d = [Math.sin(p.yaw) * c, Math.sin(p.pitch), Math.cos(p.yaw) * c]; S.cam = { x: p.x - d[0] * p.r, y: p.y - d[1] * p.r, z: p.z - d[2] * p.r, yaw: p.yaw, pitch: p.pitch, F, sh: [0, (p.up || 0) * F / 1.5] }; };
  function setAt(S, s, box, o = {}) { const p = along(S.way || (S.way = way(S.kind || 'gen')), s); p.yaw += o.turn || 0; eye(S, p, box); S.f = SC.lerp(FLAT, UP, clampf(p.f - (o.fold || 0))); S.lamp = p.lamp; S.back = p.back * (S.day ? .55 : 1); S.amb = .55 + .45 * p.lamp; return p; }
  const clampf = x => Math.max(-.002, Math.min(1.06, x));

  const fontOf = wi => (getComputedStyle(wi).getPropertyValue('--fs') || '').split(',')[0].replace(/["']/g, '').trim() || 'Reem Kufi';
  const ready = (font, text) => Promise.race([Promise.all([document.fonts.load(`600 40px "${font}"`, text || 'مشروع'), document.fonts.load(`500 40px "${font}"`, text || 'مشروع'), document.fonts.load('500 40px "Tajawal"', 'وعد'), document.fonts.load('500 40px "Jost"', '100')]), new Promise(r => setTimeout(r, 1800))]).catch(() => {});
  const textOf = e => (e ? e.textContent : '').replace(/\s+/g, ' ').trim();
  // what is written on the page itself
  const wordsOf = (hero, font, latin) => { const q = hero ? hero.dataset : {}, prj = q.prj !== '0'; return { title: q.title || textOf(hero && hero.querySelector('.mk-hl p')) || (latin ? 'Graduation project' : 'مشروع التخرّج'), name: textOf(hero && hero.querySelector('.names')), sup: q.sup || '', date: q.day || '', top: prj ? latin ? 'Graduation project' : 'مشروع تخرّج' : latin ? 'Graduation' : 'حفل تخرّج', font, latin }; };

  // the caps go up: thrown from the page, slowed by gravity alone, turning as they come down
  function caps(stage, C) {
    if (SC.RM()) return; const old = stage.querySelector('.mk-caps'); if (old) old.remove(); const cv = document.createElement('canvas'), w = stage.clientWidth, h = stage.clientHeight, q = Math.min(2, devicePixelRatio || 1), x = cv.getContext('2d'); cv.className = 'mk-caps'; cv.width = w * q; cv.height = h * q; x.scale(q, q); stage.append(cv);
    // they leave the page where it folds and fall back on it, so they never cross the words above and below
    const u = Math.min(w, h / 2), mid = h / 2, G = u * 1.55, T0 = mid - u * .46, B0 = mid + u * .40;
    const P = Array.from({ length: 22 }, (_, i) => { const x = w / 2 + (Math.random() - .5) * u * .62, y = mid + u * (.04 + .24 * Math.random()), up = Math.min(y - T0, u * (.34 + .40 * Math.random())), s = u * (.034 + .026 * Math.random()); return { x, y, vx: (Math.random() - .5) * u * .34, vy: -Math.sqrt(2 * G * up), s, r: (Math.random() - .5) * .6, vr: (Math.random() - .5) * 3.2, a: Math.random() * 6.3, va: 2 + Math.random() * 3, t: -Math.random() * .8, c: C[i % C.length] }; }).sort((a, b) => a.s - b.s); let was = 0;
    const fly = now => { if (!cv.isConnected) return; const dt = was ? Math.min(.05, (now - was) / 1000) : 0; was = now; x.clearRect(0, 0, w, h); let on = 0; P.forEach(p => { p.t += dt; if (p.t < 0) { on++; return; } p.vy += G * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; p.a += p.va * dt; if (p.vy > 0 && p.y > B0) return; on++; const f = .30 + .22 * Math.sin(p.a), s = p.s * E(p.t, 0, .28); x.save(); x.globalAlpha = p.vy > 0 ? 1 - E(p.y, B0 - u * .16, B0) : 1; x.translate(p.x, p.y); x.rotate(p.r); x.lineJoin = 'round'; x.lineWidth = Math.max(1, s * .055); x.strokeStyle = p.c[1]; x.fillStyle = p.c[2]; x.beginPath(); x.moveTo(-s * .52, s * f * .30); x.quadraticCurveTo(0, s * .95, s * .52, s * f * .30); x.lineTo(s * .52, 0); x.lineTo(-s * .52, 0); x.closePath(); x.fill(); x.stroke(); x.fillStyle = p.c[0]; x.beginPath(); x.moveTo(-s, 0); x.lineTo(0, -s * f); x.lineTo(s, 0); x.lineTo(0, s * f); x.closePath(); x.fill(); x.stroke(); x.strokeStyle = p.c[3]; x.lineWidth = Math.max(1.200, s * .085); const sw = s * .22 * Math.sin(p.a * 1.7) - p.vx * .0004 * s; x.beginPath(); x.moveTo(0, 0); x.lineTo(s * .74, s * .10); x.quadraticCurveTo(s * .78 + sw * .5, s * .45, s * .76 + sw, s * .82); x.stroke(); x.restore(); }); if (on) requestAnimationFrame(fly); else cv.remove(); }; requestAnimationFrame(fly);
  }

  function mount(wi, frame, tpl, scroller) {
    if (tpl.st !== 'mukhattat') return;
    Object.entries(vars(tpl)).forEach(([k, v]) => wi.style.setProperty(k, v));
    const stage = document.createElement('div'); stage.className = 'mk-stage'; wi.prepend(stage); const veil = document.createElement('div'); veil.className = 'mk-veil';
    if (frame) { const x = scroller.clientHeight || 588; stage.style.height = x + 'px'; stage.style.marginBottom = -x + 'px'; }
    const en = wi.dir === 'ltr', dir = en ? -1 : 1, rm = SC.RM(), gaps = [...wi.querySelectorAll('.mk-gap')], end = wi.querySelector('.mk-end'), hero = wi.querySelector('.st-hero'), tap = hero && hero.querySelector('.mk-tap'), kind = hero ? hero.dataset.kind : 'gen', L = tpl.lux || {}, CC = L.caps || [['#1F4E8F', '#EAF2FF', '#173C70', '#F3C66B'], ['#F4F8FF', '#1F4E8F', '#D3E0F4', '#F3C66B']];
    let last = null, was = 0, vh = 0, s = 0, sc = null, met = false;
    const story = ft => { let x = .40 * SC.clamp((ft - wi.getBoundingClientRect().top) / Math.max(1, vh * 1.25), 0, 1); const step = (to, p) => { x += (to - x) * SC.clamp(p, 0, 1); }; gaps.forEach(g => { const r = g.getBoundingClientRect(); step(+g.dataset.sea, (vh * .80 - (r.top - ft)) / (r.height * .74)); }); if (end) step(4, (vh * 1.5 - (end.getBoundingClientRect().top - ft)) / (vh * 1.36)); return x; };
    const open = [hero, ...gaps, end].filter(Boolean), words = ft => { let c = 0; open.forEach(g => { const r = g.getBoundingClientRect(); c += Math.max(0, Math.min(r.bottom - ft, vh) - Math.max(r.top - ft, 0)) / vh; }); return 1 - E(c, .3, .8); };
    gallery(wi, dir); drain(wi); const font = fontOf(wi), most = wi.classList.contains('boxed') ? .24 : tpl.dark ? .80 : .82, th = W3.theme(tpl), W = wordsOf(hero, font, en); keep(wi, kind, W);
    // the fold and the turn are springs: paper has little weight and much air to push, so it swings past its place once and rests
    const spring = (k, c) => ({ x: 0, v: 0, to: 0, step(dt) { for (let i = 0, n = Math.max(1, Math.ceil(dt / .012)), h = dt / n; i < n; i++) { this.v += (k * (this.to - this.x) - c * this.v) * h; this.x += this.v * h; } if (Math.abs(this.v) < .0004 && Math.abs(this.x - this.to) < .0004) { this.x = this.to; this.v = 0; } return this.x; } }), fold = spring(16, 5.4), turn = spring(12, 5); let held = false, back = 0;
    const flat = on => { fold.to = on ? 1 : 0; if (rm) fold.x = fold.to; if (tap) { tap.setAttribute('aria-pressed', String(on)); tap.lastElementChild.textContent = on ? (en ? 'Stand it up' : 'أقيموا المشروع') : en ? 'Fold it flat' : 'اطووا المخطط'; } if (sc) sc.touch(); if (!on && !rm) setTimeout(() => stage.isConnected && caps(stage, CC), 420); };
    if (tap) tap.addEventListener('click', () => flat(fold.to < .5));
    const start = () => { if (!stage.isConnected) return; stage.append(veil); sc = W3.create(stage, {
      theme: th, still: rm, kind, words: W, init: S => { S.kind = kind; S.day = !tpl.dark; }, ready: () => requestAnimationFrame(() => wi.classList.add('b3')),
      skip: () => { if (sc && sc.ready() && (frame || document).querySelector('.op:not(.gone)')) return true; const r = stage.getBoundingClientRect(); return r.bottom <= 0 || r.top >= innerHeight; },
      tick(S, now, dt) {
        const ft = frame ? scroller.getBoundingClientRect().top : 0, t = ft - wi.getBoundingClientRect().top; vh = stage.clientHeight;
        const d = last == null ? 0 : t - last, snap = last == null || rm || Math.abs(d) > vh * 1.6, q = story(ft), k = 1 - Math.exp(-Math.min(.12, (now - was) / 1000) * 5.6); was = now;
        s = snap ? q : SC.lerp(s, q, k); if (Math.abs(s - q) < .0006) s = q; if (rm) s = Math.round(s); stage.dataset.s = s.toFixed(2);
        // away from the first picture the page unfolds its own way again
        const near = 1 - sm(.12, .42, s) + sm(3.7, 3.95, s); if (near < .02 && fold.to) flat(false); if (!held && back && now > back) { turn.to = 0; back = 0; } fold.step(dt); turn.step(dt);
        setAt(S, s, stage, { fold: fold.x * near, turn: turn.x * near }); if (!rm) S.f += .005 * Math.sin(now / 1100) * (1 - fold.x * near); const w = words(ft); S.soft = snap ? w : SC.lerp(S.soft || 0, w, Math.min(1, k * 1.3)); veil.style.opacity = (S.soft * most).toFixed(3); S.rest = S.soft > .9; last = t;
        if (s > 3.93 && !met && !snap) { met = true; caps(stage, CC); } else if (s < 3) met = false;
      }
    }); if (!sc) { stage.append(veil); if (tap) tap.style.display = 'none'; } };
    // the scene starts with the page itself; the opening draws its own until the guest has touched it
    const op = (frame || document).querySelector('.op'), go = () => ready(font, textOf(hero)).then(start); if (op && !op.classList.contains('go') && !rm) { let on = false; const g1 = () => { if (on) return; on = true; mo.disconnect(); go(); }, mo = new MutationObserver(() => { if (op.classList.contains('go')) setTimeout(g1, 1600); }); mo.observe(op, { attributes: true, attributeFilter: ['class'] }); setTimeout(g1, 4200); } else setTimeout(go, 0);
    // a finger sideways turns the model; up and down still moves the page
    [hero, end].forEach(el => { if (!el) return; let p = null;
      el.addEventListener('pointerdown', e => { if (sc && !rm && !e.target.closest('a,button')) p = { x: e.clientX, y: e.clientY, side: false, a: turn.x }; });
      el.addEventListener('pointermove', e => { if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; if (!p.side) { if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { p = null; return; } if (Math.abs(dx) < 7) return; p.side = true; held = true; try { el.setPointerCapture(e.pointerId); } catch (x) {} } turn.to = SC.clamp(p.a + dx / stage.clientWidth * 1.9, -.85, .85); });
      const off = e => { if (p && !p.side && e.type === 'pointerup' && sc) { const r = stage.getBoundingClientRect(), u = Math.min(r.width, r.height / 2), x = Math.abs(e.clientX - r.left - r.width / 2) / u, y = Math.abs(e.clientY - r.top - r.height / 2) / u; if (x < .5 && y < .5) flat(fold.to < .5); } if (held) back = performance.now() + 1300; held = false; p = null; }; el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); });
    replies(wi, en, () => caps(stage, CC));
  }

  // the page to keep: the same cuts and folds in black on white, as large as a sheet of A4
  function keep(wi, kind, W) {
    const box = wi.querySelector('.mk-page'), b = wi.querySelector('.mk-dl'); if (!box || !b) return; let cv = null; const make = () => cv || (cv = PS.paint(PS.design(kind), W, true));
    const show = () => { if (box.firstChild || !box.isConnected) return; const c = document.createElement('canvas'), a = make(); c.width = 540; c.height = Math.round(540 * Math.SQRT2); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(a, 0, 0, c.width, c.height); box.append(c); };
    if (window.IntersectionObserver) { const io = new IntersectionObserver(L => { if (L.some(e => e.isIntersecting)) { io.disconnect(); ready(W.font, W.title + W.name).then(show); } }, { rootMargin: '600px' }); io.observe(box); } else setTimeout(show, 2500);
    b.addEventListener('click', () => ready(W.font, W.title + W.name).then(() => make().toBlob(f => { if (!f) return; const u = URL.createObjectURL(f), a = document.createElement('a'); a.href = u; a.download = W.latin ? 'project-to-fold.png' : 'مجسم-المشروع.png'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 20000); b.dataset.done = '1'; }, 'image/png')));
  }

  function drain(wi) {
    const L = [...wi.querySelectorAll('.lx-cd b')], of = [100, 24, 60, 60]; if (!L.length) return; const set = () => { if (!wi.isConnected && set.n++ > 3) return clearInterval(id); L.forEach((b, i) => { let x = b.parentElement.querySelector('i'); if (!x) return; x.style.setProperty('--lv', Math.min(1, Math.max(.06, (+b.dataset.lvv || 0) / of[i])).toFixed(3)); }); };
    L.forEach(b => { const w = document.createElement('i'); w.setAttribute('aria-hidden', 'true'); const h = document.createElement('u'); h.className = 'mk-lv'; h.append(w); b.before(h); }); set.n = 0;
    const read = () => { L.forEach(b => { b.dataset.lvv = String(b.textContent || '0').replace(/[٠-٩]/g, x => x.charCodeAt(0) - 1632); }); set(); }; read(); const id = setInterval(read, 1000);
  }


  // an accepted reply: a seat is drawn on the plan. The state is read from the form that the invitation itself fills
  function replies(wi, en, joy) {
    const form = wi.querySelector('#rsvp form'), done = form && form.querySelector('.done'); if (!done) return;
    const show = () => { const on = form.querySelector('[data-att="yes"][aria-pressed="true"]'), yes = !done.hidden && !!on, box = form.querySelector('.mk-boat'); if (!yes) { if (box) box.remove(); return; } if (box) return; joy(); const n = document.createElement('p'); n.className = 'mk-boat'; n.setAttribute('role', 'status'); n.innerHTML = '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 8L4 15l16 7 16-7ZM11 18.500V27c0 3 18 3 18 0v-8.500M35 15.500V26"/></svg><span></span>'; n.lastChild.textContent = en ? 'Your seat is on the plan' : 'مقعدكم مرسوم على المخطط'; done.after(n); };
    show(); new MutationObserver(show).observe(done, { childList: true, attributes: true, attributeFilter: ['hidden'] });
  }

  // the photos: swipe or use the buttons
  function gallery(wi, dir) {
    wi.querySelectorAll('.mk-gal').forEach(el => {
      const F = [...el.children], nav = el.nextElementSibling, n = F.length, has = nav && nav.matches('.mk-nav'); let i = 0, x0 = null, dx = 0;
      const lay = f => F.forEach((e, j) => { const o = j - i + f, a = Math.min(3, Math.abs(o)); e.style.setProperty('--q', (SC.clamp(o, -1, 1) * -dir).toFixed(3)); e.style.setProperty('--a', Math.min(2.4, a).toFixed(3)); e.style.setProperty('--v', a <= 1.02 ? 'visible' : 'hidden'); e.style.setProperty('--vd', a <= 1.02 ? '0s' : '.9s'); e.style.zIndex = 20 - Math.round(a * 4); });
      const show = k => { i = SC.clamp(k, 0, n - 1); lay(0); F.forEach((e, j) => e.toggleAttribute('aria-hidden', j !== i)); if (has) { nav.children[1].textContent = `${i + 1} / ${n}`; nav.children[dir > 0 ? 2 : 0].disabled = !i; nav.children[dir > 0 ? 0 : 2].disabled = i === n - 1; } };
      if (has) nav.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) show(i - b.dataset.go * dir); }); // in Arabic the next one waits on the left
      el.addEventListener('pointerdown', e => { x0 = e.clientX; dx = 0; el.classList.add('drag'); });
      el.addEventListener('pointermove', e => { if (x0 == null) return; dx = e.clientX - x0; lay(-dx * dir / el.clientWidth); });
      const upp = e => { if (x0 == null) return; x0 = null; el.classList.remove('drag'); if (e.type === 'pointerup' && Math.abs(dx) < 6) return show(i === n - 1 ? 0 : i + 1); show(Math.abs(dx) > 36 ? i + Math.sign(dx) * dir : i); };
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => el.addEventListener(t, upp)); show(0);
    });
  }


  // the «popsheet» opening: the drawing lies on the desk and the pen is at work on it. A touch, and it draws the rest at once, leaves, and the page folds itself: the project stands up
  const OPEN_CSS = `.op-popsheet{--u:min(100vw,50lvh);--mid:50lvh}.phone .op-popsheet,.in-frame .op-popsheet{--u:294px;--mid:294px}.op-popsheet .kgl{position:absolute;inset:0;background-position:50% 50%;background-size:auto calc(var(--u)*2.164)}.op-popsheet .kgl canvas{position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity .5s}.op-popsheet .kgl canvas[data-ready]{opacity:1}
  .op-popsheet .names :is(span,i){display:inline-block}
  .op-popsheet .mk-hl,.op-popsheet .names{z-index:2;opacity:0;transition:opacity 1s 3.1s}.op-popsheet .names{transition-delay:3.6s}.op-popsheet.go .mk-hl,.op-popsheet.go .names,.op-popsheet .now{opacity:1}
  .op-popsheet>.to{top:max(14px,calc(var(--mid) - var(--u)*1.00))!important}.op-popsheet>.hint{top:min(calc(100svh - 64px),calc(var(--mid) + var(--u)*.80))!important;bottom:auto!important}
  .op-popsheet>.to,.op-popsheet>.hint{width:max-content;max-width:84%;inset-inline:0;margin-inline:auto;padding:7px 20px;border-radius:4px;background:color-mix(in srgb,var(--pc) 94%,transparent);color:var(--pi)!important}`;
  // t seconds since the page came, u since the touch
  const PEN = [.36, .80, -.48], penAt = (S, g) => { let a = S.path[0]; for (const q of S.path) { if (q[0] > g) break; a = q; } const k = SC.clamp((g - a[0]) / Math.max(.0001, a[2] - a[0]), 0, 1); return W3.place(SC.lerp(a[1][0], a[3][0], k), SC.lerp(a[1][1], a[3][1], k), FLAT); };
  function openAt(S, t, u, box, dt) {
    const way0 = S.way || (S.way = way(S.kind || 'gen')), A = way0[2][1], B = way0[0][1], g0 = u > 0 ? S.g0 : .06 + .40 * (1 - Math.exp(-t / 7)); if (!(u > 0)) S.g0 = g0;
    const g = u > 0 ? g0 + (1.03 - g0) * sm(0, 1.35, u) : g0, k = u > 0 ? sm(1.15, 3.3, u) : 0, e = {}; for (const q in A) e[q] = SC.lerp(A[q], B[q], k); eye(S, e, box);
    // the fold: let go at 1.35 s, a damped swing that passes the right angle a little and settles
    const w = Math.max(0, u - 1.35), y = w > 0 ? 1 - Math.exp(-2.1 * w) * (Math.cos(2.5 * w) + .84 * Math.sin(2.5 * w)) : 0; S.f = SC.lerp(FLAT, UP, y); S.prog = Math.min(1, g); S.lamp = 1; S.back = B.back * (S.day ? .55 : 1) * sm(2.4, 3.8, u); S.amb = 1;
    const at = penAt(S, Math.min(g, .97)), off = sm(1.0, 1.75, u), p = S.pp || (S.pp = at.slice()), f = 1 - Math.exp(-dt * 26); for (let i = 0; i < 3; i++) p[i] += (at[i] - p[i]) * f; const far = Math.hypot(at[0] - p[0], at[2] - p[2]); S.pen = off >= 1 ? null : { at: [p[0] + off * 1.7, .010 + Math.min(.16, far * .30) + off * 1.5, p[2] - off * 1.5], dir: PEN };
  }
  const scene = (p, o) => ({
    wait: SC.RM() ? 50 : 5300,
    html: '<div class="kgl"></div><div class="mk-hl"></div><div class="names"></div>',
    after(d) {
      ensureCss(); if (!document.getElementById('waad-popsheet-css')) { const s = document.createElement('style'); s.id = 'waad-popsheet-css'; s.textContent = OPEN_CSS; document.head.appendChild(s); }
      const own = o.tpl && o.tpl.st === 'mukhattat', tpl = own ? o.tpl : window.WaadTemplates.resolve(o.tpl && !o.tpl.dark ? 'mukhattatabyad' : 'mukhattat', [], null), Q = vars(tpl), th = W3.theme(tpl); ['--li', '--la', '--hv', '--hs', '--gl2', '--ho'].forEach(k => d.style.setProperty(k, Q[k])); d.style.setProperty('--pc', tpl.p.card); d.style.setProperty('--pi', tpl.p.ink); d.style.setProperty('--fs', `'${tpl.f.s}',serif`); d.style.setProperty('--fb', `'${tpl.f.b}',sans-serif`);
      const host = d.querySelector('.kgl'), hl = d.querySelector('.mk-hl'), nm = d.querySelector('.names'); let H = null;
      host.style.backgroundImage = `url(${poster(tpl)})`; host.style.backgroundColor = tpl.p.bg;
      // the same words as on the page underneath, in the same place, so nothing jumps when the opening goes
      const same = () => {
        const wi = d.parentNode && d.parentNode.querySelector('.wi'), page = own && wi && wi.querySelector('.st-hero'); if (page) { H = page; [[hl, '.mk-hl'], [nm, '.names']].forEach(([a, q]) => { const b = page.querySelector(q); a.innerHTML = b.innerHTML; a.dir = wi.dir || 'rtl'; ['mk-long', 'mk-xlong'].forEach(c => a.classList.toggle(c, b.classList.contains(c))); }); }
        else { nm.innerHTML = o.nm; const x = nm.textContent.trim().length; nm.classList.toggle('mk-long', x > 17 && x <= 28); nm.classList.toggle('mk-xlong', x > 28); } return !!(wi && wi.dir === 'ltr');
      };
      if (SC.RM()) [hl, nm].forEach(e => e.classList.add('now')); let t0 = 0, b0 = 0, sc = null; ready(tpl.f.s, 'مشروع' + textOf(d)).then(() => { if (!host.isConnected) return; const en = same(), kind = H ? H.dataset.kind : 'gen', W = wordsOf(H, tpl.f.s, en); if (!H) W.name = textOf(nm); sc = W3.create(host, { theme: th, kind, words: W, init: S => { S.kind = kind; S.day = !tpl.dark; }, tick(S, now, dt) { if (!b0) b0 = now; if (d.classList.contains('go') && !t0) t0 = now; openAt(S, SC.RM() ? 99 : (now - b0) / 1000, SC.RM() ? 99 : t0 ? Math.max(.001, (now - t0) * (d.pace || 1) / 1000) : 0, host, dt); } }); if (sc) d.classList.add('gl3'); });
      const gone = new MutationObserver(() => { if (d.classList.contains('gone')) { gone.disconnect(); setTimeout(() => sc && sc.stop(), 900); } }); gone.observe(d, { attributes: true, attributeFilter: ['class'] });
    }
  });

  window.WaadMukhattat = { patch, mount, setAt, openAt, ensureCss, vars, poster, scene };
})();
