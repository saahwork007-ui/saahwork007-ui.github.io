/* Waad — «sirr»: a gender reveal. A globe of water on a brass foot stands on the table of a child's room; pink and blue ink wind round each other in it and
   neither wins. Two wooden blocks, «girl» and «boy»: the guest touches one and a cloud of its colour goes into the globe, so the colour of the globe is the
   guess of all the guests together. A finger stirs the ink. When the parents announce the answer, its colour fills the globe and the room and the same
   invitation is the announcement. The page never holds the answer before that. Drawn live by sirr3d.js.
   Straight on the scene or on boards of painted wood (.boxed). Also the «inkglobe» opening. */
(function () {
  'use strict';
  const SC = window.WaadScene, W3 = window.WaadSirr3D, E = SC.ease, sm = W3.sm;
  const CSS = `
  .wi.wi.st-sirr{overflow:clip;--u:min(100vw,50lvh);--sheen:color-mix(in srgb,var(--rim) 13%,transparent);--rim:var(--ln3,#D9A184);--hl:color-mix(in srgb,var(--rim) 55%,transparent);--glass:color-mix(in srgb,var(--card) 94%,transparent);--veil:color-mix(in srgb,var(--vl,var(--so)) 95%,transparent)}
  .wi.wi.in-frame.st-sirr{--u:294px}
  .st-sirr .sr-stage{position:sticky;top:0;height:100vh;height:100lvh;margin-bottom:-100vh;margin-bottom:-100lvh;z-index:0;overflow:hidden;background:var(--bg) var(--poster) 50% 50%/auto calc(var(--u)*2.164) no-repeat;pointer-events:none}
  /* the still picture behind the live one, for the moment before it is ready and for devices without WebGL */
  .st-sirr .sr-stage canvas{position:absolute;inset:0;width:100%;height:100%}
  @media(min-aspect-ratio:31/50){.wi:not(.in-frame).st-sirr .sr-stage{background-image:var(--wide);background-size:cover}}
  /* the same parts in cards: a board of white painted wood with round corners, like the furniture of the room, and the little globe on its edge */
  .wi.wi.st-sirr.boxed section:not(.sr-free)>.wrap,.wi.wi.st-sirr.boxed .sr-ev,.wi.wi.st-sirr.boxed h2.sr-h{position:relative;isolation:isolate;box-sizing:border-box;margin-inline:auto;background:none;border-radius:0;box-shadow:none}
  .wi.wi.st-sirr.boxed section:not(.sr-free)>.wrap,.wi.wi.st-sirr.boxed .sr-ev{width:calc(100% - 36px);max-width:440px;padding:64px 32px 46px}
  .wi.wi.st-sirr.boxed section:not(.sr-free)>.wrap:before,.st-sirr.boxed .sr-ev:before{content:"";position:absolute;inset:0;z-index:-2;pointer-events:none;border:11px solid transparent;border-radius:38px;background:linear-gradient(176deg,var(--c1),var(--c2)) padding-box,var(--wood) border-box;box-shadow:0 26px 36px -20px var(--shade),inset 0 3px 5px -2px var(--in2),inset 0 0 0 1px var(--in)}
  .wi.wi.st-sirr.boxed section:not(.sr-free)>.wrap:after,.st-sirr.boxed .sr-ev:after{content:"";position:absolute;left:50%;top:-70px;width:92px;height:92px;translate:-50% 0;z-index:-1;pointer-events:none;background:var(--ball) 50%/100% 100% no-repeat}
  .wi.wi.st-sirr.boxed section[data-s]{padding-top:92px}
  /* one covered sun in each place is enough */
  .st-sirr.boxed section:not(.sr-free) .sr-ic,.st-sirr .wrap:has(.sr-ph)>.sr-ic,.st-sirr.boxed .wrap>.sr-ph:after{display:none}.wi.wi.st-sirr.boxed .wrap>.sr-ph{margin-top:0}
  .wi.wi.st-sirr.boxed .lx-cd{margin:16px auto 8px}
  .wi.wi.st-sirr.boxed h2.sr-h{width:max-content;max-width:88%;margin:0 auto 84px;padding:9px 38px 13px;border:7px solid transparent;border-radius:99px;background:linear-gradient(var(--c1),var(--c1)) padding-box,var(--wood) border-box;box-shadow:0 14px 20px -12px var(--shade)}
  .wi.wi.st-sirr.boxed section.sr-free>.wrap{padding:0}
  .wi.wi.st-sirr.boxed .sr-ev{margin-top:92px;padding:54px 34px 44px}.st-sirr.boxed .sr-ev h3{font-family:var(--fs);font-weight:600;font-size:clamp(27px,8cqi,35px);margin:12px 0 6px}.st-sirr.boxed .sr-lamp{margin:0 auto 6px}
  .st-sirr.boxed .sr-ev p{margin:4px 0}.st-sirr.boxed .sr-ev p.m{color:var(--mu);font-size:14.5px}
  @container (min-width:1000px){
    W.st-sirr.boxed section:not(.sr-free)>.wrap{max-width:860px;padding:74px 82px 64px}
    W.st-sirr.boxed [data-s=letter]>.wrap:has(.sr-ph){max-width:980px;display:grid;grid-template-columns:350px 1fr;gap:0 58px;align-items:center;padding:70px 62px 62px}W.st-sirr.boxed [data-s=letter]>.wrap:has(.sr-ph)>.sr-ic{grid-column:1/-1}
    W.st-sirr.boxed [data-s=events]>.wrap{max-width:1000px;align-items:stretch}W.st-sirr.boxed [data-s=events]>.wrap>.sr-h{flex:0 0 auto;margin-inline:30%}
    W.st-sirr.boxed [data-s=events]>.wrap>.sr-ev{flex:0 1 calc(50% - 26px);max-width:450px;min-width:0;margin-inline:0;padding:64px 44px 46px}
  }
  
  .st-sirr .sr-stage canvas{opacity:0;transition:opacity .5s}.st-sirr .sr-stage canvas[data-ready]{opacity:1}
  .st-sirr>:not(.sr-stage,.mus,.wlang){position:relative;z-index:1}
  .wi.wi.st-sirr section{padding:44px 0 30px;background:none}
  .wi.wi.st-sirr h2.sc{font-family:var(--fs);font-weight:600;font-size:clamp(27px,8.2cqi,38px)}
  /* no boxes: the words lie straight on the scene, on a soft veil of its own colour that fades away above and below */
  .wi.wi.st-sirr:not(.boxed) section>.wrap{position:relative;width:100%;max-width:none;box-sizing:border-box;margin:0;padding:72px max(28px,50% - 245px) 80px;border:0;border-radius:0;box-shadow:none;background:none}
  .st-sirr .sr-veil{position:absolute;inset:0;background:var(--vl,var(--bg));opacity:0;z-index:2;pointer-events:none}
  .wi.wi.st-sirr:not(.boxed) :is(section,.sr-end){text-shadow:0 0 12px var(--vl)}.wi.wi.st-sirr:not(.boxed) :is(p.m,.lead,.lx-card p){color:var(--ink)}
  .st-sirr .sr-ic{display:block;width:112px;height:64px;margin:0 auto 10px;color:var(--ac)}.st-sirr .sr-ic svg{display:block;width:100%;height:100%;overflow:visible}
  .st-sirr .sr-ic .w{color:var(--rim)}.st-sirr .sr-ic .s{stroke-dasharray:1}
  .wi.st-sirr .lx-card{border:0;background:none;box-shadow:none;padding:6px 0 0;margin:0}.wi.st-sirr .lx-card .lx-notch{display:none}
  .wi.wi.st-sirr .lx-card:has(>.lx-pill){margin-top:30px;padding-top:38px}
  .wi.wi.st-sirr .b{border-radius:5px}
  /* hero and closing: the question on the soft room above the globe, the names and the day on the empty wood below the blocks. All lengths follow the picture (--u) */
  .wi.wi.st-sirr .st-hero,.wi.wi.st-sirr .sr-end{position:relative;height:100svh;min-height:100svh;display:block;padding:0!important;box-sizing:border-box;background:none;text-align:center;touch-action:pan-y;--mid:50lvh}
  .wi.in-frame.in-frame.st-sirr .st-hero{min-height:590px;height:590px;--mid:294px}.wi.in-frame.in-frame.st-sirr .sr-end{--mid:294px}
  .wi.wi.st-sirr .st-hero .lx-to{position:absolute;top:max(14px,calc(var(--mid) - var(--u)*1.00));inset-inline:0;width:max-content;max-width:min(66cqi,360px);margin:0 auto;padding:4px 18px 6px;border:0;border-radius:99px;background:var(--glass);box-shadow:none;color:var(--ink)!important;font-size:15px;text-shadow:none}
  .st-sirr :is(.sr-hl,.names,.sr-dt),.wi.st-sirr .sr-end :is(.sc,.nm,.sr-at),.op-inkglobe .sr-hl,.op-inkglobe .names{position:absolute;left:50%;translate:-50% -50%;margin:0;box-sizing:border-box;color:var(--li)!important;text-shadow:0 0 14px var(--hv),0 0 5px var(--hv)!important;text-align:center}
  .st-sirr .sr-hl,.op-inkglobe .sr-hl{top:calc(var(--mid) - var(--u)*.690);width:calc(var(--u)*.92);font-family:var(--fs);font-weight:600;font-size:calc(var(--u)*.125);line-height:1.35;text-wrap:balance}.st-sirr .sr-hl.sr-long{font-size:calc(var(--u)*.070)}
  .sr-hl :is(.sr-g,.sr-b){font-style:normal;font-weight:600;color:var(--tg)}.sr-hl .sr-b{color:var(--tb)}
  .st-sirr .names,.wi.st-sirr .sr-end .nm,.op-inkglobe .names{top:calc(var(--mid) + var(--u)*.600);width:calc(var(--u)*.94);font-family:var(--fs);font-weight:600;font-size:calc(var(--u)*.092);line-height:1.3;color:var(--la)!important;transition:none}
  .st-sirr .names.sr-long,.op-inkglobe .names.sr-long{font-size:calc(var(--u)*.074)}.st-sirr .names.sr-xlong,.op-inkglobe .names.sr-xlong{font-size:calc(var(--u)*.054)}
  .wi.wi.st-sirr .names i,.op-inkglobe .names i{display:inline-block;font-style:normal;font-size:.7em;color:var(--gl2);padding:0 .16em}
  .st-sirr .sr-dt,.wi.st-sirr .sr-end .sr-at{top:calc(var(--mid) + var(--u)*.745);width:calc(var(--u)*.90);font-family:var(--fb);font-size:max(14px,calc(var(--u)*.041));line-height:1.55;text-wrap:balance;color:var(--ls)!important;text-shadow:0 0 12px var(--hs),0 0 4px var(--hs)!important}.st-sirr .sr-dt b{font-weight:500}
  .st-sirr :is(.sr-hl,.sr-dt,.names,.sr-end .sc,.sr-end .nm,.sr-end .sr-at):before,.op-inkglobe .sr-hl:before{content:"";position:absolute;inset:-34px -3%;z-index:-1;background:radial-gradient(closest-side,var(--hs) 30%,transparent);opacity:var(--ho,.72)}
  .wi.st-sirr .sr-end :is(.sc,.nm,.sr-at){margin-top:0}.wi.st-sirr .sr-end .sc{top:calc(var(--mid) - var(--u)*.690);width:calc(var(--u)*.80);font-family:var(--fs);font-weight:500;font-size:max(19px,calc(var(--u)*.060));line-height:1.6;text-wrap:balance}
  .wi.wi.wi.st-sirr .lx-cd b,.wi.wi.wi.st-sirr .lx-cd div:first-child b,.st-sirr .sr-lamp{text-shadow:none!important}
  /* the two blocks are real buttons: the picture draws them, an invisible button lies on each */
  .st-sirr .sr-vote{position:absolute;left:0;top:0;width:44px;height:44px;padding:0;border:0;border-radius:18px;background:none;color:transparent;font-size:1px;cursor:pointer;z-index:3;-webkit-tap-highlight-color:transparent}.st-sirr .sr-vote:focus-visible{outline:3px solid var(--ink);outline-offset:2px}
  .st-sirr .sr-vote:after{content:"";position:absolute;right:-7px;top:-9px;width:27px;height:27px;border-radius:50%;background:var(--ck) 50%/100% no-repeat;scale:0;transition:scale .35s cubic-bezier(.3,1.7,.5,1)}.st-sirr .sr-vote[aria-pressed=true]:after{scale:1}
  .wi.wi.st-sirr :is(.sr-tap,.sr-end .by){background:var(--glass);border-radius:99px;color:var(--ink)!important;text-shadow:none!important}.wi.wi.st-sirr .sr-end .by{padding:3px 14px 5px}
  .st-sirr .sr-tap{position:absolute;top:min(calc(100svh - 52px),calc(var(--mid) + var(--u)*.880));left:50%;translate:-50% 0;display:flex;align-items:center;gap:8px;width:max-content;max-width:94%;margin:0;padding:6px 18px 8px;font:500 14.5px/1.5 var(--fb)}
  .wi.in-frame.st-sirr .sr-tap{top:544px}.st-sirr .sr-tap svg{width:19px;height:19px;flex:none}.st-sirr .sr-tap b{font-weight:700}.st-sirr .sr-bar{display:inline-flex;width:64px;height:9px;border-radius:9px;overflow:hidden;background:var(--b1);direction:ltr}.st-sirr .sr-bar u{display:block;width:var(--gv,50%);background:var(--a1);margin-left:auto;transition:width .8s}
  /* the opening has just shown these two in the same place */
  .wi.wi.st-sirr .st-hero :is(.sr-hl,.names).rv{opacity:1;transform:none;filter:none;transition:none}
  .st-sirr .st-hero:not([data-rvl=""]) .sr-tap svg{display:none}
  .st-sirr .sr-conf{position:absolute;inset:0;width:100%;height:100%;opacity:1!important}
  .st-sirr .sr-gap{height:calc(165svh*var(--gp,1));touch-action:pan-y}.wi.in-frame.st-sirr .sr-gap{height:calc(960px*var(--gp,1))}
  .st-sirr .sr-ph{position:relative;margin:44px auto 34px;width:min(100%,320px);padding:0;background:none}
  .st-sirr .sr-ph:before{content:"";position:absolute;inset:0;border-radius:50%;background:var(--wood);box-shadow:0 24px 34px -16px var(--shade)}.st-sirr .sr-ph:after{content:"";position:absolute;left:50%;top:-62px;width:84px;height:84px;translate:-50% 0;background:var(--ball) 50%/100% 100% no-repeat}
  .st-sirr .sr-ph img{position:relative;display:block;width:calc(100% - 22px);margin:0 auto;aspect-ratio:1;object-fit:cover;object-position:50% 30%;border-radius:50%;border:11px solid transparent;box-sizing:content-box;margin:0;box-shadow:inset 0 0 0 1px var(--gd)}
  .st-sirr .sr-band{width:calc(100% - 44px);max-width:470px;margin:0 auto}.st-sirr .sr-band .sr-ph{margin:44px auto 0}
  /* countdown: balls of glass; the two inks in each stand as high as the time that is left */
  .wi.wi.st-sirr .lx-cd{display:grid;grid-template-columns:repeat(3,1fr);gap:26px 12px;max-width:310px;margin:18px auto 0;padding:0;border:0;background:none;box-shadow:none}.wi.wi.st-sirr .lx-cd em{display:none}
  .wi.wi.st-sirr .lx-cd div{position:relative;isolation:isolate;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:12px;max-width:none;min-width:0;padding:0;border:0;background:none;box-shadow:none;-webkit-mask:none}
  .wi.wi.st-sirr .lx-cd b{position:relative;display:grid;place-items:center;width:86px;height:86px;box-sizing:border-box;padding:0;border-radius:50%;font-family:var(--fb);font-weight:700;font-size:28px;line-height:1;color:#43203A;text-align:center;font-variant-numeric:tabular-nums;background:none;box-shadow:none}
  .wi.wi.st-sirr .lx-cd span{font-size:14.5px;color:var(--ink)}
  .wi.wi.st-sirr .lx-cd div:first-child{grid-column:1/-1;margin:0 auto;gap:16px}.wi.wi.st-sirr .lx-cd div:first-child b{width:204px;height:204px;font-size:70px}.wi.wi.st-sirr .lx-cd div:first-child span{font-size:17px}
  .wi.wi.wi.st-sirr .lx-cd div:not(:first-child) b{font-size:28px!important}
  .st-sirr .sr-lv{position:absolute;inset:0 0 auto;margin:auto;width:86px;height:86px;z-index:-1;text-decoration:none}.st-sirr .lx-cd div:first-child .sr-lv{width:204px;height:204px}
  .st-sirr .sr-lv:before{content:"";position:absolute;left:4%;right:4%;bottom:-7%;height:17%;border-radius:50%;background:radial-gradient(closest-side,var(--a1),transparent) 28% 50%/70% 100% no-repeat,radial-gradient(closest-side,var(--b1),transparent) 92% 50%/70% 100% no-repeat;opacity:.75}
  .st-sirr .sr-lv i{position:absolute;inset:0;border-radius:50%;overflow:hidden;background:radial-gradient(circle at 50% 60%,#fff 40%,#EFE6EA 100%);transform:translateZ(0)}
  .st-sirr .sr-lv i:before{content:"";position:absolute;left:-45%;top:calc(96% - var(--lv,1)*84%);width:190%;height:190%;border-radius:44%;background:radial-gradient(circle at 34% 24%,var(--a1) 12%,transparent 46%),radial-gradient(circle at 74% 34%,var(--b1) 10%,transparent 48%),radial-gradient(circle at 60% 78%,var(--a1) 8%,transparent 44%),radial-gradient(circle at 22% 70%,var(--b1) 10%,transparent 50%),linear-gradient(120deg,var(--a2),var(--b2))}
  .st-sirr .sr-lv:after{content:"";position:absolute;inset:0;border-radius:50%;background:radial-gradient(ellipse 15% 9% at 31% 19%,rgba(255,255,255,.98) 40%,transparent 72%),radial-gradient(ellipse 30% 9% at 66% 90%,rgba(255,255,255,.65),transparent 75%);box-shadow:inset 0 0 0 1.500px rgba(255,255,255,.85),inset 0 -8px 18px -6px rgba(80,40,80,.26),inset 0 0 14px rgba(255,255,255,.7),0 10px 16px -10px var(--shade)}
  /* the events: a wooden block with the day of the month */
  .st-sirr .sr-lamp{position:relative;isolation:isolate;display:grid;place-items:center;width:84px;height:84px;padding:12px 14px 0 0;box-sizing:border-box;font:700 27px/1 var(--fb);color:#fff;font-style:normal;font-variant-numeric:lining-nums}
  .st-sirr .sr-lamp:before{content:"";position:absolute;inset:0;z-index:-1;background:var(--bk1) 50%/100% 100% no-repeat}.st-sirr .sr-ev:nth-of-type(2n) .sr-lamp:before{background-image:var(--bk2)}
  .st-sirr .sr-ev .sr-note{margin:0 0 2px;color:var(--ac);font-size:14.5px;font-weight:500}
  .wi.wi.st-sirr:not(.boxed) .sr-ev{position:relative;display:grid;grid-template-columns:auto minmax(0,1fr);gap:0 24px;width:100%;max-width:430px;box-sizing:border-box;margin:0 auto;padding:0 0 46px;text-align:start}.st-sirr:not(.boxed) .sr-ev>:not(.sr-lamp){grid-column:2}.st-sirr:not(.boxed) .sr-lamp{grid-row:1/span 9}
  .st-sirr:not(.boxed) .sr-ev h3{font-family:var(--fs);font-weight:600;font-size:clamp(27px,8cqi,36px);line-height:1.35;margin:0 0 4px}
  .st-sirr .sr-ev>.sti{display:none}
  .st-sirr:not(.boxed) .sr-ev p{margin:3px 0}.wi.wi.st-sirr:not(.boxed) .sr-ev p+div{justify-content:flex-start}.st-sirr:not(.boxed) .sr-ev p.m{color:var(--mu);font-size:14.5px}
  /* photos: in a frame of the same metal */
  .st-sirr .sr-gal{position:relative;width:min(74cqi,330px);aspect-ratio:4/5;margin:34px auto 40px;overflow:visible;touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none;clip-path:inset(-18px -18px -44px)}
  .st-sirr .sr-gal:before{content:"";position:absolute;inset:-7px;z-index:-1;border-radius:27px;background:var(--metal);box-shadow:0 22px 30px -16px var(--shade)}
  .st-sirr .sr-gal figure{position:absolute;inset:0;margin:0;clip-path:inset(0 round 20px);transform:translateX(calc(var(--q)*0%));opacity:calc(1 - min(1,var(--a)));visibility:var(--v);transition:opacity .8s,visibility 0s var(--vd,0s);pointer-events:none}
  .st-sirr .sr-gal.drag figure{transition:none}
  .st-sirr .sr-gal img{display:block;width:100%;height:100%;object-fit:cover;pointer-events:none}
  .st-sirr .sr-nav{position:relative;display:flex;justify-content:center;align-items:center;gap:14px;direction:ltr;z-index:30}
  .st-sirr .sr-nav button{width:48px;height:48px;border:1px solid var(--hl);border-radius:50%;background:var(--card);color:var(--ink);cursor:pointer;display:grid;place-items:center}
  .st-sirr .sr-nav button[disabled]{opacity:.4;cursor:default}
  .st-sirr .sr-nav svg{width:20px;height:20px}.st-sirr .sr-nav span{min-width:64px;text-align:center;color:var(--ink);font-size:15px}
  /* closing */
  .wi.wi.st-sirr .sr-end{margin-top:calc(118svh*var(--gp,1))}
  .wi.in-frame.in-frame.st-sirr .sr-end{min-height:588px;margin-top:calc(640px*var(--gp,1))}
  .wi.st-sirr .sr-end .wrap{padding:0;position:static}
  .wi.st-sirr .sr-end .by{position:absolute;top:min(calc(100svh - 38px),calc(var(--mid) + var(--u)*.905));left:50%;translate:-50% 0;width:max-content;margin:0;font-size:13px}.wi.st-sirr .sr-end .by a{color:inherit}
  .wi.in-frame.st-sirr .sr-end .by{top:554px}
  @media(prefers-reduced-motion:no-preference){.st-sirr .sr-tap svg{animation:srTap 3.4s ease-in-out infinite}.st-sirr .sr-lv i:before{animation:srWave 17s linear infinite}.st-sirr .lx-cd div:nth-child(2n) .sr-lv i:before{animation-duration:12s;animation-direction:reverse}
    .wi.wi.st-sirr .sr-ic.rv{opacity:1;transform:none}.st-sirr .sr-ic .s{transition:stroke-dashoffset 1.6s cubic-bezier(.5,.1,.3,1) .15s}.st-sirr .sr-ic.rv:not(.rv-in) .s{stroke-dashoffset:1}.st-sirr .sr-ic :is(.h,.bn){transition:opacity .9s 1.1s,transform 1.1s 1.1s;transform-origin:56px 0}.st-sirr .sr-ic.rv:not(.rv-in) :is(.h,.bn){opacity:0}.st-sirr .sr-ic.rv:not(.rv-in) .h{transform:translateY(-14px)}}
  @media(prefers-reduced-motion:reduce){.st-sirr .sr-gal figure{transition:none}}
  @keyframes srWave{to{rotate:360deg}}
  @keyframes srTap{50%{transform:translateY(-3px)}}
  .wi.wi.st-sirr #rsvp form{width:100%;box-sizing:border-box}
  .wi.wi.st-sirr #rsvp form :is(button,input,select),.wi.wi.st-sirr .wf :is(button,input){min-height:46px}.st-sirr .sr-boat{display:flex;align-items:center;justify-content:center;gap:10px;margin:14px 0 0;color:var(--ac);font-size:15.5px}.st-sirr .sr-boat svg{width:30px;height:30px;flex:none}
  @media(orientation:landscape) and (max-height:520px){.wi.wi.wi.st-sirr:not(.in-frame) .sr-tap{display:none}.wi.wi.wi.st-sirr:not(.in-frame) .lx-to{display:none}}
  @container (min-width:1000px){
    W.st-sirr .lx-to{font-size:17px}
    W.st-sirr:not(.boxed) section[data-s]>.wrap{max-width:900px;padding-inline:80px}
    W.st-sirr .lx-cd{max-width:330px}
    W.st-sirr [data-s=rsvp] .lx-card{padding:0}
    W.st-sirr:not(.boxed) [data-s=letter]>.wrap:has(.sr-ph){display:grid;grid-template-columns:320px minmax(0,1fr);gap:0 54px;align-items:center}W.st-sirr:not(.boxed) [data-s=letter]>.wrap:has(.sr-ph)>.sr-ic{grid-column:1/-1}
    W.st-sirr [data-s=faq]>.wrap>.sr-ic{grid-column:1/-1}W.st-sirr .sr-ph{margin:44px 0 0}W.st-sirr .sr-band{max-width:470px}
    W.st-sirr .sr-gal{width:320px}
  }`.replace(/\bW(?=\.)/g, '.wi.wi.wi');
  let done = false;
  function ensureCss() { if (done) return; done = true; const s = document.createElement('style'); s.id = 'waad-sirr-css'; s.textContent = CSS; document.head.appendChild(s); }
  const poster = (tpl, small) => `img/art/sirr${tpl.va ? '-' + tpl.va : ''}${small ? '-t' : ''}.webp`;
  const svg = (w, h, x) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${x}</svg>`)}")`;
  // the little globe for the edge of a board, a block with a painted face, the tick on a chosen block
  const BALL = (a, b, m) => svg(100, 100, `<defs><clipPath id='c'><circle cx='50' cy='42' r='35'/></clipPath><filter id='f' x='-.3' y='-.3' width='1.6' height='1.6'><feGaussianBlur stdDeviation='2.600'/></filter><radialGradient id='g' cx='.5' cy='.5' r='.5'><stop offset='.72' stop-color='#fff' stop-opacity='0'/><stop offset='.94' stop-color='#fff' stop-opacity='.55'/><stop offset='1' stop-color='#5b3350' stop-opacity='.35'/></radialGradient><linearGradient id='m' x1='0' x2='1'><stop offset='0' stop-color='${m[2]}'/><stop offset='.28' stop-color='${m[0]}'/><stop offset='.5' stop-color='${m[1]}'/><stop offset='.74' stop-color='${m[0]}'/><stop offset='1' stop-color='${m[2]}'/></linearGradient></defs><ellipse cx='50' cy='93' rx='27' ry='5' fill='url(#m)'/><path d='M29 75L25 91H75L71 75Q50 84 29 75Z' fill='url(#m)' opacity='.92'/><g clip-path='url(#c)'><rect width='100' height='90' fill='#fdf3f4'/><g filter='url(#f)'><path d='M4 18C30 2 52 26 74 14S104 40 88 50 40 34 26 50 2 60 0 40Z' fill='${a}'/><path d='M10 58C30 40 50 62 72 50S98 54 92 70 52 88 30 80 4 72 10 58Z' fill='${b}'/><path d='M34 30C46 24 60 36 70 30S80 40 66 42 42 40 34 30Z' fill='${b}' opacity='.9'/><path d='M24 66C38 58 48 72 62 66S66 80 48 80 22 76 24 66Z' fill='${a}' opacity='.9'/></g></g><circle cx='50' cy='42' r='35' fill='url(#g)'/><ellipse cx='37' cy='22' rx='7' ry='3.600' fill='#fff' transform='rotate(-32 37 22)'/>`);
  const BLOCK = (c, c2) => svg(100, 100, `<path d='M12 30Q12 26 15 24L31 9Q33 7 37 7H88Q93 7 93 12V66Q93 69 91 71L76 88Q74 90 71 90H18Q12 90 12 84Z' fill='#D9B083'/><path d='M15 25L31 10Q33 8 37 8H88Q91 8 92 10L77 25Q75 27 71 27H17Z' fill='#F6E2C4'/><path d='M24 23L35 13H83L73 23Z' fill='${c}' opacity='.85'/><rect x='12' y='27' width='64' height='63' rx='7' fill='#F0D6AF'/><rect x='18.500' y='33.500' width='51' height='50' rx='4' fill='${c2}'/><path d='M80 30L89 20V64L80 74Z' fill='${c2}' opacity='.8'/>`);
  const TICK = svg(27, 27, `<circle cx='13.500' cy='13.500' r='13' fill='#fff'/><circle cx='13.500' cy='13.500' r='11' fill='#2E7D5B'/><path d='M8 14l4 4 7.500-8' fill='none' stroke='#fff' stroke-width='2.600' stroke-linecap='round' stroke-linejoin='round'/>`);
  function vars(tpl) {
    const k = tpl.dark, L = tpl.lux || {}, w = L.wood || ['#FFF9EF', '#E9D3B4', '#C9A57A', '#F4E3CA'], a = L.a1 || '#F6AFC3', b = L.b1 || '#A5D0F2';
    return { '--poster': `url(${poster(tpl)})`, '--wide': `url(${poster(tpl).replace('.webp', '-w.webp')})`, '--ball': BALL(L.a || '#F28BA9', L.b || '#74B6EC', L.brass || ['#F9E2A6', '#C4934A', '#8A5B24']), '--bk1': BLOCK('#F4B4C4', '#B8446A'), '--bk2': BLOCK('#B4D5F2', '#2C6FA6'), '--ck': TICK,
      '--wood': `linear-gradient(168deg,${w[0]},${w[1]} 26%,${w[3]} 48%,${w[1]} 70%,${w[2]})`, '--metal': `linear-gradient(168deg,${w[0]},${w[1]} 26%,${w[3]} 48%,${w[1]} 70%,${w[2]})`, '--c1': L.c1 || tpl.p.card, '--c2': L.c2 || tpl.p.soft, '--in': L.inn || 'rgba(160,120,80,.20)', '--in2': k ? 'rgba(0,0,0,.5)' : 'rgba(120,80,50,.45)', '--a1': a, '--b1': b, '--a2': L.a2 || '#F9C9D6', '--b2': L.b2 || '#C6E1F7',
      '--li': L.li || tpl.p.ink, '--la': L.la || tpl.p.ink, '--ls': L.ls || tpl.p.ink, '--hv': L.hv || 'rgba(255,250,242,.9)', '--hs': L.hs || L.hv || 'rgba(255,250,242,.9)', '--ho': k ? '.80' : '.72', '--gl2': L.gl2 || tpl.p.accent, '--tg': L.tg || '#9A2450', '--tb': L.tb || '#17608F', '--gd': L.gd || '#C4934A', '--ln3': L.line || '#C4934A', '--shade': k ? 'rgba(6,4,24,.7)' : 'rgba(96,62,40,.38)', '--vl': L.veil || tpl.p.bg };
  }

  // a drop falls into the globe
  const emblem = `<i class="sr-ic" data-rv aria-hidden="true"><svg viewBox="0 0 112 64" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle class="s" pathLength="1" cx="56" cy="34" r="18"/><path class="s" pathLength="1" d="M40 32c6-6 11 4 17-1s11-5 15 0M44 42c5-4 9 3 13 0s8-4 12-2"/><path class="s" pathLength="1" d="M46 51l-3 9h26l-3-9"/><path class="h" d="M56 1.500c2.800 3.700 4.400 5.700 4.400 7.900a4.400 4.400 0 0 1-8.800 0c0-2.200 1.600-4.200 4.400-7.900Z" fill="currentColor" stroke="none"/><path class="w s" pathLength="1" d="M8 60h26M78 60h26M20 53h8M84 53h8"/></svg></i>`;
  const HAND = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 11V5.500a1.500 1.500 0 0 1 3 0V11m0-1.500a1.500 1.500 0 0 1 3 0V12m0-1a1.500 1.500 0 0 1 3 0v4a6 6 0 0 1-6 6c-2.500 0-3.800-1-5-3l-2.300-4a1.500 1.500 0 0 1 2.600-1.500L9 14"/></svg>';

  function patch(S, c) {
    const { tpl, d, g, pl, esc, nl, fmt, NM, events, photos, cover, T, h } = c;
    if (tpl.st !== 'sirr') return;
    ensureCss();
    const { nwords, evBtns, pair, day, where } = h, R = window.WaadCore.REVEALS[d.reveal] ? d.reveal : '', v = (pl && pl.votes) || { girl: 0, boy: 0 };
    const print = (src, alt) => `<div class="sr-ph" data-rv><img src="${esc(src)}" alt="${alt}" loading="lazy"></div>`;
    const ar = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;
    Object.keys(S).forEach(n => { if (typeof S[n] === 'string' && !/hero|letter|events|band|story|gallery|closing/.test(n)) S[n] = S[n].replace('<div class="wrap">', `<div class="wrap">${emblem}`); });
    if (S.countdown) S.countdown = S.countdown.replace('العدّ التنازلي<', R ? 'ما بقي على لقائنا<' : 'ما بقي على كشف السر<');
    const last = events.slice().sort((a, b) => String(a.date || '').localeCompare(String(b.date || ''))).pop() || {}, lt = last.date ? fmt(last.date, last.time, d.months) : null;
    const len = String(d.bride || '').length + (pair ? String(d.groom || '').length : 0), size = len > 26 ? ' sr-xlong' : len > 15 ? ' sr-long' : '';
    // the two words of the question in their two colours
    const hl = d.headline || 'بنت أم ولد؟', tint = s => esc(s).replace(/(بنتنا|بنت|Girl|girl)/, '<em class="sr-g">$1</em>').replace(/(ولدنا|ولد|Boy|boy)/, '<em class="sr-b">$1</em>');
    S.hero = `<header class="lx-hero st-hero" data-pair="${pair ? 1 : 0}" data-girl="${+v.girl || 0}" data-boy="${+v.boy || 0}" data-rvl="${R}">${g ? `<div class="lx-to" data-rv>إلى ${esc(g.name)}</div>` : ''}<p class="sr-hl${hl.length > 16 ? ' sr-long' : ''}" data-rv>${tint(hl)}</p>
      <div class="names${size}" data-rv role="heading" aria-level="1">${nwords(d, NM, esc, pair ? (d.months === 'en' ? '&amp;' : 'و') : '')}</div>${day ? `<p class="sr-dt" data-rv="2"><b>${esc(day.day)}، ${esc(day.greg)}</b>${where ? `<br>${esc(where)}` : ''}</p>` : ''}${R ? '' : '<button type="button" class="sr-vote" data-v="ولد" aria-pressed="false">ولد</button><button type="button" class="sr-vote" data-v="بنت" aria-pressed="false">بنت</button>'}<p class="sr-tap" role="status">${HAND}<span>خمّنوا: المسوا مكعباً</span></p></header>`;
    S.letter = `<section><div class="wrap">${emblem}${cover ? print(cover, 'صورة') : ''}<div><h2 class="sc" data-rv>${T('letter', esc(d.greeting || 'أحبّاءنا الأعزاء'))}</h2>${d.hosts || d.intro ? `<p class="lead" data-rv="1">${esc(d.hosts || '')} ${esc(d.intro || '')}</p>` : ''}${d.welcome ? `<p class="lead" data-rv="2" data-read>${nl(d.welcome)}</p>` : ''}</div></div></section>`;
    if (events.length) S.events = `<section class="sr-free"><div class="wrap"><h2 class="sc sr-h" data-rv>${T('events', events.length > 1 ? 'المواعيد' : 'الموعد')}</h2>${events.map((e, i) => { const x = fmt(e.date, e.time, d.months); return `<article class="sr-ev" data-rv="${i % 2}">${e.date ? `<i class="sr-lamp" aria-hidden="true">${+String(e.date).slice(8, 10)}</i>` : ''}<p class="sr-note">${['يوم السر', 'بعد السر', 'فرحة أكبر'][Math.min(i, 2)]}</p><h3>${esc(e.name)}</h3><p>${esc(x.day)}، ${esc(x.greg)}</p><p class="m">${esc(x.hijri)}</p><p>الساعة ${esc(x.time)}</p><p><b>${esc(e.venue)}</b></p>${e.address ? `<p class="m">${esc(e.address)}</p>` : ''}${evBtns(e)}</article>`; }).join('')}</div></section>`;
    const verse = d.showVerse && d.verse;
    S.band1 = verse ? `<section><div class="wrap">${emblem}<p class="lead" data-rv style="font-family:'Amiri',serif;margin:0 auto">﴿ ${esc(d.verse)} ﴾</p></div></section>` : photos[1] ? `<section class="sr-free"><div class="sr-band">${print(photos[1], 'صورة')}</div></section>` : '';
    S.band2 = '';
    if (d.story) S.story = `<section><div class="wrap">${emblem}<h2 class="sc" data-rv>${T('story', 'ومن هنا تبدأ حكايتنا')}</h2><p class="lead" data-read>${esc(d.story).replace(/\n/g, '<br>')}</p></div></section>`;
    const gp = photos.slice(verse ? 1 : 2), N = gp.length;
    S.gallery = N ? `<section><div class="wrap sr-pan">${emblem}<h2 class="sc" data-rv>${T('gallery', 'من قصتنا')}</h2><div class="sr-gal" role="group" aria-label="صور">${gp.map((u, i) => `<figure style="--q:${i ? 1 : 0};z-index:${i + 1}"${i ? ' aria-hidden="true"' : ''}><img src="${esc(u)}" alt="صورة ${i + 1}" loading="lazy" draggable="false"></figure>`).join('')}</div>${N > 1 ? `<div class="sr-nav"><button type="button" data-go="-1" aria-label="السابق">${ar('M15 5l-7 7 7 7')}</button><span aria-live="polite" dir="ltr">1 / ${N}</span><button type="button" data-go="1" aria-label="التالي">${ar('M9 5l7 7-7 7')}</button></div>` : ''}</div></section>` : '';
    S.closing = `<footer class="lx-close sr-end"><div class="wrap"><p class="sc" data-rv>${esc(d.closing || 'السر يكبر كل يوم، وموعدنا يوم نكشفه معاً')}</p><p class="nm" data-rv="1">${NM(d, ' و', esc)}</p>${lt ? `<p class="sr-at" data-rv="2">${esc(lt.day)}، ${esc(lt.greg)}<br><span>الساعة ${esc(lt.time)}</span></p>` : ''}</div><p class="by">صُنعت بحب مع <b>وعد</b></p></footer>`;
    // the open stretches, the last one first: the rabbit, the light on the wood, the wall of glass. A missing section hands its place on
    const gap = (keys, n) => { const k = keys.find(k => typeof S[k] === 'string' && S[k]); if (k) S[k] = S[k].replace(/^<(section|footer)([^>]*)>/, (m, t, a) => `<div class="sr-gap" data-sea="${n}" aria-hidden="true"></div>${m}`); };
    gap(['rsvp', 'wishes', 'closing'], 3); gap(['band1', 'story', 'gallery', 'dress', 'closing'], 2); gap(['countdown', 'events', 'timeline', 'band1', 'closing'], 1);
  }

  // the way of the eye, [place of the story, pose]: 0 before the globe, 1 at the glass, 2 above the coloured light on the wood, 3 by the rabbit, 4 the globe again
  const WAY = [[0, 0, 1.62, -5, 0, -.075, .10], [.5, 0, 1.50, -3.3, 0, -.03, .04], [1, 0, 1.34, -1.78, 0, 0, 0], [1.5, .55, 2.35, -2.75, .01, -.42, 0], [2, .95, 3.1, -3.0, .02, -.78, 0], [2.5, 1.55, 1.9, -2.75, -.08, -.32, 0], [3, 1.95, .95, -1.9, -.16, .05, 0], [3.5, 1.05, 1.25, -3.4, -.07, -.02, .05], [4, 0, 1.62, -5, 0, -.075, .10]].map(a => [a[0], { x: a[1], y: a[2], z: a[3], yaw: a[4], pitch: a[5], up: a[6] }]);
  // a smooth line through the poses, never past them
  function along(L, s) {
    let i = 0; while (i < L.length - 2 && s > L[i + 1][0]) i++; const n = L.length - 1, A = L[i], B = L[i + 1], h = B[0] - A[0], t = SC.clamp((s - A[0]) / h, 0, 1), o = {}, Z = i > 0 ? L[i - 1] : null, Y = i + 1 < n ? L[i + 2] : null, t2 = t * t, t3 = t2 * t;
    for (const k in A[1]) { const p = A[1][k], q = B[1][k], d = (q - p) / h, f = e => e * d <= 0 ? 0 : Math.sign(d) * Math.min(Math.abs(d + e) / 2, 3 * Math.abs(d), 3 * Math.abs(e)), M0 = Z ? f((p - Z[1][k]) / (A[0] - Z[0])) : 0, M1 = Y ? f((Y[1][k] - q) / (Y[0] - B[0])) : 0; o[k] = (2 * t3 - 3 * t2 + 1) * p + (t3 - 2 * t2 + t) * h * M0 + (3 * t2 - 2 * t3) * q + (t3 - t2) * h * M1; } return o;
  }

  // everything that depends on how far the story has come. `box` is the stage: the picture is composed for a width of half its height
  const focal = box => 1.5 * Math.min(1, box.clientHeight / 2 / Math.max(1, box.clientWidth));
  function setAt(S, s, box) { const p = along(WAY, s), F = focal(box); S.cam = { x: p.x, y: p.y, z: p.z, yaw: p.yaw, pitch: p.pitch, F, sh: [0, p.up * F / 1.5] }; S.bunny = 1; S.blocks = 1; }

  const fontOf = wi => (getComputedStyle(wi).getPropertyValue('--fs') || '').split(',')[0].replace(/["']/g, '').trim() || 'Marhey';
  const ready = (font, text) => Promise.race([Promise.all([document.fonts.load(`600 40px "${font}"`, text || 'بنت ولد'), document.fonts.load('500 40px "Tajawal"', 'وعد')]), new Promise(r => setTimeout(r, 1800))]).catch(() => {});
  const textOf = e => (e ? e.textContent : '').replace(/\s+/g, ' ').trim();
  // the two faces of the blocks, in the language of the page
  const faces = (en, font) => W3.words(en ? 'Girl' : 'بنت', en ? 'Boy' : 'ولد', font);
  const ROOM = { girl: [1.10, .82, .90], boy: [.80, .93, 1.12] };
  // how much of the globe is pink: as the guests guess, but the other colour never leaves it; all of it once the answer is known
  const share = (n, R) => R ? (R === 'girl' ? 1 : 0) : n.girl + n.boy ? SC.clamp(n.girl / (n.girl + n.boy), .27, .73) : .5;

  // paper confetti in the colour of the answer: thin pieces turn as they fall, the larger ones faster, all of them slowed by the air
  function confetti(stage, R) {
    if (SC.RM() || stage.querySelector('.sr-conf')) return; const cv = document.createElement('canvas'), w = stage.clientWidth, h = stage.clientHeight, q = Math.min(2, devicePixelRatio || 1), x = cv.getContext('2d'); cv.className = 'sr-conf'; cv.width = w * q; cv.height = h * q; x.scale(q, q); stage.append(cv);
    const C = R === 'girl' ? ['#F28BA9', '#F9C9D6', '#FFFFFF', '#E3B565'] : ['#74B6EC', '#C6E1F7', '#FFFFFF', '#E3B565'], P = Array.from({ length: 110 }, (_, i) => { const s = 4 + Math.random() * 6; return { x: Math.random() * w, y: -20 - Math.random() * h * .8, s, v: 46 + s * 9 + Math.random() * 26, a: Math.random() * 6.3, va: 1.6 + Math.random() * 2.6, r: Math.random() * 6.3, vr: (Math.random() - .5) * 2.4, k: .7 + Math.random() * .9, c: C[i % 4] }; }); let t0 = 0, was = 0;
    const fall = now => { if (!cv.isConnected) return; if (!t0) t0 = was = now; const dt = Math.min(.05, (now - was) / 1000); was = now; x.clearRect(0, 0, w, h); let on = 0; P.forEach(p => { p.a += p.va * dt; p.r += p.vr * dt; const f = Math.cos(p.a); p.x += Math.sin(p.a * p.k) * 34 * dt; p.y += p.v * (.62 + .38 * Math.abs(Math.sin(p.a))) * dt; if (p.y > h + 20) return; on++; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.scale(1, f); x.fillStyle = p.c; x.globalAlpha = .72 + .28 * Math.abs(f); x.fillRect(-p.s, -p.s * .62, p.s * 2, p.s * 1.24); x.restore(); }); if (on) requestAnimationFrame(fall); else cv.remove(); }; requestAnimationFrame(fall);
  }

  function mount(wi, frame, tpl, scroller) {
    if (tpl.st !== 'sirr') return;
    Object.entries(vars(tpl)).forEach(([k, v]) => wi.style.setProperty(k, v));
    const stage = document.createElement('div'); stage.className = 'sr-stage'; wi.prepend(stage); const veil = document.createElement('div'); veil.className = 'sr-veil';
    if (frame) { const x = scroller.clientHeight || 588; stage.style.height = x + 'px'; stage.style.marginBottom = -x + 'px'; }
    const en = wi.dir === 'ltr', dir = en ? -1 : 1, rm = SC.RM(), gaps = [...wi.querySelectorAll('.sr-gap')], end = wi.querySelector('.sr-end'), hero = wi.querySelector('.st-hero'), form = wi.querySelector('#rsvp form'), ask = form && form.querySelector('[data-q="guess"][data-choice]');
    const R = hero ? hero.dataset.rvl : '', base = { girl: hero ? +hero.dataset.girl : 0, boy: hero ? +hero.dataset.boy : 0 }, V = hero ? [...hero.querySelectorAll('.sr-vote')] : [], status = hero && hero.querySelector('.sr-tap span'), my = ask && ask.querySelector('[aria-pressed=true]'), was0 = my ? my.dataset.v : ''; let mine = was0;
    let last = null, was = 0, vh = 0, s = 0, sc = null, want = share(base, R), puff = 0;
    const story = ft => { let x = .55 * SC.clamp((ft - wi.getBoundingClientRect().top) / Math.max(1, vh * 1.25), 0, 1); const step = (to, p) => { x += (to - x) * SC.clamp(p, 0, 1); }; gaps.forEach(g => { const r = g.getBoundingClientRect(); step(+g.dataset.sea, (vh * .80 - (r.top - ft)) / (r.height * .74)); }); if (end) step(4, (vh * 1.5 - (end.getBoundingClientRect().top - ft)) / (vh * 1.36)); return x; };
    const open = [hero, ...gaps, end].filter(Boolean), words = ft => { let c = 0; open.forEach(g => { const r = g.getBoundingClientRect(); c += Math.max(0, Math.min(r.bottom - ft, vh) - Math.max(r.top - ft, 0)) / vh; }); return 1 - E(c, .3, .8); };
    gallery(wi, dir); drain(wi); const font = fontOf(wi), most = wi.classList.contains('boxed') ? .22 : tpl.dark ? .72 : .74, th = W3.theme(tpl);
    // the invisible buttons lie on the drawn blocks
    const lay = () => { if (!V.length || !stage.clientWidth) return; const o = {}; setAt(o, 0, stage); V.forEach(b => { const p = W3.project(o.cam, W3.BL(b.dataset.v === 'بنت' ? 1 : -1), stage.clientWidth, stage.clientHeight), z = Math.max(44, p.k * .80); b.style.width = b.style.height = z.toFixed(1) + 'px'; b.style.transform = `translate(${(p.x - z / 2).toFixed(1)}px,${(p.y - z / 2).toFixed(1)}px)`; }); };
    lay(); if (V.length && window.ResizeObserver) { const ro = new ResizeObserver(() => { if (!stage.isConnected) return ro.disconnect(); lay(); }); ro.observe(stage); }
    // the guesses so far. The guest's own one counts here at once, and reaches the parents with the reply
    const count = () => { const n = { girl: base.girl, boy: base.boy }, add = (w, k) => { if (w === 'بنت') n.girl = Math.max(0, n.girl + k); else if (w === 'ولد') n.boy = Math.max(0, n.boy + k); }; if (mine !== was0) { add(was0, -1); add(mine, 1); } return n; };
    const tell = () => {
      const n = count(), t = n.girl + n.boy, G = en ? `Girl ${n.girl} · Boy ${n.boy}` : `بنت ${n.girl} · ولد ${n.boy}`; want = share(n, R); V.forEach(b => b.setAttribute('aria-pressed', b.dataset.v === mine)); if (!status) return;
      const bar = t ? ` <i class="sr-bar" style="--gv:${Math.round(n.girl / t * 100)}%" aria-hidden="true"><u></u></i> ` : ' ', w = mine === 'بنت' ? (en ? 'girl' : 'بنت') : en ? 'boy' : 'ولد';
      status.innerHTML = R ? (t ? (en ? 'The guests guessed: ' : 'توقعات الضيوف: ') + bar + G : en ? 'The secret is out' : 'انكشف السر') : mine ? `${en ? 'Your guess' : 'توقّعكم'}: <b>${w}</b>${bar}${G}` : en ? 'Guess: touch a block' : 'خمّنوا: المسوا مكعباً';
      if (V.length) V.forEach(b => { b.setAttribute('aria-label', en ? `I guess: ${b.dataset.v === 'بنت' ? 'girl' : 'boy'}` : 'أتوقع: ' + b.dataset.v); });
    };
    const vote = (w, quiet) => { mine = w; tell(); puff = w === 'بنت' ? 1 : -1; if (sc) sc.touch(); if (!quiet && ask) { const b = [...ask.children].find(x => x.dataset.v === w); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); } };
    V.forEach(b => b.addEventListener('click', () => vote(b.dataset.v))); if (ask) ask.addEventListener('choose', e => { if (e.detail !== mine) vote(e.detail, true); }); tell();
    const start = () => { if (!stage.isConnected) return; stage.append(veil); sc = W3.create(stage, {
      theme: th, still: rm, words: faces(en, font), init: S => { S.share = want; S.hard = R ? 7 : 3; S.tint = R ? .75 : 0; S.tcol = ROOM[R]; }, ready: () => requestAnimationFrame(() => { wi.classList.add('b3'); if (R && !(frame || document).querySelector('.op:not(.gone):not(.go)')) confetti(stage, R); }),
      skip: () => { if (sc && sc.ready() && (frame || document).querySelector('.op:not(.gone)')) return true; const r = stage.getBoundingClientRect(); return r.bottom <= 0 || r.top >= innerHeight; },
      tick(S, now, dt) {
        const ft = frame ? scroller.getBoundingClientRect().top : 0, t = ft - wi.getBoundingClientRect().top; vh = stage.clientHeight;
        const d = last == null ? 0 : t - last, snap = last == null || rm || Math.abs(d) > vh * 1.6, q = story(ft), k = 1 - Math.exp(-Math.min(.12, (now - was) / 1000) * 5.6); was = now;
        s = snap ? q : SC.lerp(s, q, k); if (Math.abs(s - q) < .0006) s = q; if (rm) s = Math.round(s); stage.dataset.s = s.toFixed(2);
        setAt(S, s, stage); S.share = want; if (puff) { S.side = puff > 0; S.puff = 1; puff = 0; } if (stir) { S.stir = stir; stir = null; } const w = words(ft); S.soft = snap ? w : SC.lerp(S.soft, w, Math.min(1, k * 1.3)); veil.style.opacity = (S.soft * most).toFixed(3); S.rest = S.soft > .9 && Math.abs(s - q) < .002; last = t; cam = S.cam;
      }
    }); if (!sc) stage.append(veil); };
    // the scene starts with the page itself; the opening draws its own until the guest has touched it
    const op = (frame || document).querySelector('.op'), go = () => ready(font, 'بنت ولد Girl Boy').then(start); if (op && !op.classList.contains('go') && !rm) { let on = false; const g1 = () => { if (on) return; on = true; mo.disconnect(); go(); }, mo = new MutationObserver(() => { if (op.classList.contains('go')) setTimeout(g1, 1200); }); mo.observe(op, { attributes: true, attributeFilter: ['class'] }); setTimeout(g1, 4200); } else setTimeout(go, 0);
    // a finger across the globe drags the water with it; up and down still moves the page
    let stir = null, cam = null; [hero, end].forEach(el => { if (!el) return; let p = null;
      const at = e => { const r = stage.getBoundingClientRect(), o = W3.project(cam, W3.OC, r.width, r.height); return { x: (e.clientX - r.left - o.x) / o.k, y: -(e.clientY - r.top - o.y) / o.k, t: e.timeStamp }; };
      const flow = (a, b) => { const h = Math.max(.008, (b.t - a.t) / 1000), f = v => SC.clamp(v / h * .5, -2.4, 2.4); if (Math.hypot(b.x, b.y) < 1.1) stir = { x: b.x, y: b.y, dx: f(b.x - a.x), dy: f(b.y - a.y) }; };
      el.addEventListener('pointerdown', e => { if (sc && cam && !rm && !e.target.closest('a,button')) p = { x: e.clientX, y: e.clientY, side: false, l: at(e) }; });
      el.addEventListener('pointermove', e => { if (!sc || !cam || rm) return; if (!p) { if (e.pointerType === 'mouse') { const n = at(e); if (el._l && n.t - el._l.t < 90) flow(el._l, n); el._l = n; } return; } const dx = e.clientX - p.x, dy = e.clientY - p.y; if (!p.side) { if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { p = null; return; } if (Math.abs(dx) < 7) return; p.side = true; try { el.setPointerCapture(e.pointerId); } catch (x) {} } const n = at(e); flow(p.l, n); p.l = n; });
      const off = e => { if (p && !p.side && e.type === 'pointerup' && sc && cam) { const n = at(e); if (Math.hypot(n.x, n.y) < 1) { if (R) confetti(stage, R); stir = { x: n.x, y: n.y, dx: -n.y * 1.6, dy: n.x * 1.6 + .6 }; } } p = null; }; el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); });
    replies(wi, en, () => { if (mine) puff = mine === 'بنت' ? 1 : -1; }, () => !!mine);
  }

  function drain(wi) {
    const L = [...wi.querySelectorAll('.lx-cd b')], of = [100, 24, 60, 60]; if (!L.length) return; const set = () => { if (!wi.isConnected && set.n++ > 3) return clearInterval(id); L.forEach((b, i) => { let x = b.parentElement.querySelector('i'); if (!x) return; x.style.setProperty('--lv', Math.min(1, Math.max(.06, (+b.dataset.lvv || 0) / of[i])).toFixed(3)); }); };
    L.forEach(b => { const w = document.createElement('i'); w.setAttribute('aria-hidden', 'true'); const h = document.createElement('u'); h.className = 'sr-lv'; h.append(w); b.before(h); }); set.n = 0;
    const read = () => { L.forEach(b => { b.dataset.lvv = String(b.textContent || '0').replace(/[٠-٩]/g, x => x.charCodeAt(0) - 1632); }); set(); }; read(); const id = setInterval(read, 1000);
  }


  // an accepted reply: the globe takes the guess in. The state is read from the form that the invitation itself fills
  function replies(wi, en, cloud, has) {
    const form = wi.querySelector('#rsvp form'), done = form && form.querySelector('.done'); if (!done) return;
    const show = () => { const yes = !done.hidden, box = form.querySelector('.sr-boat'); if (!yes || !has()) { if (box) box.remove(); return; } cloud(); if (box) return; const n = document.createElement('p'); n.className = 'sr-boat'; n.setAttribute('role', 'status'); n.innerHTML = '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="20" cy="17" r="12"/><path d="M10 16c4-4 7 3 11-1s7-3 9 0M13 31h14l2 5H11Z"/></svg><span></span>'; n.lastChild.textContent = en ? 'Your guess is in the globe' : 'وصل توقّعكم، والسر في الكرة'; done.after(n); };
    show(); new MutationObserver(show).observe(done, { childList: true, attributes: true, attributeFilter: ['hidden'] });
  }

  // the photos: swipe or use the buttons
  function gallery(wi, dir) {
    wi.querySelectorAll('.sr-gal').forEach(el => {
      const F = [...el.children], nav = el.nextElementSibling, n = F.length, has = nav && nav.matches('.sr-nav'); let i = 0, x0 = null, dx = 0;
      const lay = f => F.forEach((e, j) => { const o = j - i + f, a = Math.min(3, Math.abs(o)); e.style.setProperty('--q', (SC.clamp(o, -1, 1) * -dir).toFixed(3)); e.style.setProperty('--a', Math.min(2.4, a).toFixed(3)); e.style.setProperty('--v', a <= 1.02 ? 'visible' : 'hidden'); e.style.setProperty('--vd', a <= 1.02 ? '0s' : '.9s'); e.style.zIndex = 20 - Math.round(a * 4); });
      const show = k => { i = SC.clamp(k, 0, n - 1); lay(0); F.forEach((e, j) => e.toggleAttribute('aria-hidden', j !== i)); if (has) { nav.children[1].textContent = `${i + 1} / ${n}`; nav.children[dir > 0 ? 2 : 0].disabled = !i; nav.children[dir > 0 ? 0 : 2].disabled = i === n - 1; } };
      if (has) nav.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) show(i - b.dataset.go * dir); }); // in Arabic the next one waits on the left
      el.addEventListener('pointerdown', e => { x0 = e.clientX; dx = 0; el.classList.add('drag'); });
      el.addEventListener('pointermove', e => { if (x0 == null) return; dx = e.clientX - x0; lay(-dx * dir / el.clientWidth); });
      const upp = e => { if (x0 == null) return; x0 = null; el.classList.remove('drag'); if (e.type === 'pointerup' && Math.abs(dx) < 6) return show(i === n - 1 ? 0 : i + 1); show(Math.abs(dx) > 36 ? i + Math.sign(dx) * dir : i); };
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => el.addEventListener(t, upp)); show(0);
    });
  }


  // the «inkglobe» opening: the globe is full of white mist. A touch, and a pink and a blue thread fall into it from above, wind round each other and fill it; the question stands above
  const OPEN_CSS = `.op-inkglobe{--u:min(100vw,50lvh);--mid:50lvh}.phone .op-inkglobe,.in-frame .op-inkglobe{--u:294px;--mid:294px}.op-inkglobe .hgl{position:absolute;inset:0;background-position:50% 50%;background-size:auto calc(var(--u)*2.164)}.op-inkglobe .hgl canvas{position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity .5s}.op-inkglobe .hgl canvas[data-ready]{opacity:1}
  .op-inkglobe .names :is(span,i){display:inline-block}
  .op-inkglobe .sr-hl,.op-inkglobe .names{z-index:2;opacity:0;transition:opacity 1.1s 2.9s}.op-inkglobe .names{transition-delay:3.5s}.op-inkglobe.go .sr-hl,.op-inkglobe.go .names,.op-inkglobe .now{opacity:1}
  .op-inkglobe>.to{top:max(14px,calc(var(--mid) - var(--u)*1.00))!important}.op-inkglobe>.hint{top:min(calc(100svh - 64px),calc(var(--mid) + var(--u)*.62))!important;bottom:auto!important}
  .op-inkglobe>.to,.op-inkglobe>.hint{width:max-content;max-width:84%;inset-inline:0;margin-inline:auto;padding:7px 20px;border-radius:99px;background:color-mix(in srgb,var(--pc) 92%,transparent);color:var(--pi)!important}`;
  // u seconds after the touch: the eye starts nearer to the glass and steps back while the threads fall
  function openAt(S, u, box, R) {
    setAt(S, 0, box); const k = 1 - sm(.6, 4.4, u); S.cam.z += 1.15 * k; S.cam.y -= .12 * k; S.cam.pitch += .03 * k; S.cam.sh[1] *= 1 - .55 * k;
    const on = u > 0 && u < 1.9, a = on ? 1 - sm(1.3, 1.9, u) : 0; S.inA = on && R !== 'boy' ? [R ? 0 : -.30 + .10 * Math.sin(u * 3), .80 - u * .12, a, 0] : null; S.inB = on && R !== 'girl' ? [R ? 0 : .30 + .10 * Math.sin(u * 2.6 + 1), .78 - u * .12, a, 0] : null;
    if (on) { const f = Math.floor(u * 60) % 2 ? 1 : -1; S.stir = { x: R ? 0 : f * .30, y: .55, dx: -f * .10 * Math.sin(u * 4), dy: -.55 }; } S.col = u > 1.1 ? 1 : 0; S.hard = R ? 7 : 3; S.share = R ? (R === 'girl' ? 1 : 0) : .5; S.tint = R ? .75 * sm(1.6, 3.6, u) : 0; S.tcol = ROOM[R];
  }
  const scene = (p, o) => ({
    wait: SC.RM() ? 50 : 5600,
    html: '<div class="hgl"></div><div class="sr-hl"></div><div class="names"></div>',
    after(d) {
      ensureCss(); if (!document.getElementById('waad-inkglobe-css')) { const s = document.createElement('style'); s.id = 'waad-inkglobe-css'; s.textContent = OPEN_CSS; document.head.appendChild(s); }
      const own = o.tpl && o.tpl.st === 'sirr', tpl = own ? o.tpl : window.WaadTemplates.resolve(o.tpl && o.tpl.dark ? 'sirrlayl' : 'sirr', [], null), Q = vars(tpl), th = W3.theme(tpl); ['--li', '--la', '--hv', '--hs', '--gl2', '--tg', '--tb', '--ho'].forEach(k => d.style.setProperty(k, Q[k])); d.style.setProperty('--pc', tpl.p.card); d.style.setProperty('--pi', tpl.p.ink); d.style.setProperty('--fs', `'${tpl.f.s}',serif`);
      const host = d.querySelector('.hgl'), hl = d.querySelector('.sr-hl'), nm = d.querySelector('.names'); let R = '';
      host.style.backgroundImage = `url(${poster(tpl)})`;
      // the same words as on the page underneath, in the same place, so nothing jumps when the opening goes
      const same = () => {
        const wi = d.parentNode && d.parentNode.querySelector('.wi'), page = own && wi && wi.querySelector('.st-hero'); if (page) { R = page.dataset.rvl; [[hl, '.sr-hl'], [nm, '.names']].forEach(([a, q]) => { const b = page.querySelector(q); a.innerHTML = b.innerHTML; a.dir = wi.dir || 'rtl'; ['sr-long', 'sr-xlong'].forEach(c => a.classList.toggle(c, b.classList.contains(c))); }); }
        else { nm.innerHTML = o.nm; const x = nm.textContent.trim().length; nm.classList.toggle('sr-long', x > 17 && x <= 28); nm.classList.toggle('sr-xlong', x > 28); } return !!(wi && wi.dir === 'ltr');
      };
      if (SC.RM()) [hl, nm].forEach(e => e.classList.add('now')); let t0 = 0, sc = null; ready(tpl.f.s, 'بنت ولد' + textOf(d)).then(() => { if (!host.isConnected) return; const en = same(); sc = W3.create(host, { theme: th, warm: 24, words: faces(en, tpl.f.s), init: S => { S.col = 0; S.col0 = 0; S.share = .5; }, tick(S, now) { if (d.classList.contains('go') && !t0) t0 = now; openAt(S, t0 ? (now - t0) * (d.pace || 1) / 1000 : 0, host, R); } }); if (sc) d.classList.add('gl3'); });
      const gone = new MutationObserver(() => { if (d.classList.contains('gone')) { gone.disconnect(); setTimeout(() => sc && sc.stop(), 900); } }); gone.observe(d, { attributes: true, attributeFilter: ['class'] });
    }
  });

  window.WaadSirr = { patch, mount, setAt, openAt, ensureCss, vars, poster, scene };
})();
