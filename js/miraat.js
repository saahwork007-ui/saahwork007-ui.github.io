/* Waad — «miraat»: for a wedding. By day the dress stands on its stand before a tall gilded mirror; at a touch rings run over the glass and the mirror shows the
   evening of the wedding: the same hall with its chandeliers lit, and the bride in that dress beside the groom. The guest walks through the glass into the evening,
   and from there the mirror shows the morning, with the stand bare. The day in the room grows golden as the date comes near, and on the day its chandeliers are lit.
   Drawn live by miraat-hall.js and miraat3d.js. Straight on the scene, or in tall gilded mirrors (.boxed). Also the «mirrorgate» opening. */
(function () {
  'use strict';
  const SC = window.WaadScene, W3 = window.WaadMiraat3D, E = SC.ease, sm = W3.sm, PI = Math.PI;
  const CSS = `
  .wi.wi.st-miraat{overflow:clip;--u:min(100vw,50lvh);--rim:var(--gd);--hl:color-mix(in srgb,var(--gd) 60%,transparent);--glass:color-mix(in srgb,var(--c1) 94%,transparent)}
  .wi.wi.in-frame.st-miraat{--u:294px}
  /* shorter screens: the eye stands a little further back (setAt), so that the line above the crown has room */
  .wi.wi.st-miraat.mr-far{--u:calc(min(100vw,50lvh)*.92)}.wi.wi.in-frame.st-miraat.mr-far{--u:270.5px}
  .st-miraat .mr-stage{position:sticky;top:0;height:100vh;height:100lvh;margin-bottom:-100vh;margin-bottom:-100lvh;z-index:0;overflow:hidden;background:var(--bg) var(--poster) 50% 50%/auto calc(var(--u)*2.164) no-repeat;pointer-events:none}
  /* the still picture behind the live one, for the moment before it is ready and for devices without WebGL */
  .st-miraat .mr-stage canvas{position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity .5s}.st-miraat .mr-stage canvas[data-ready]{opacity:1}
  .wi:not(.in-frame).st-miraat.mr-far .mr-stage{background-image:var(--wide);background-size:cover}
  .st-miraat>:not(.mr-stage,.mus,.wlang){position:relative;z-index:1}
  .wi.wi.st-miraat section{padding:44px 0 30px;background:none}
  .wi.wi.st-miraat h2.sc{font-family:var(--fs);font-weight:700;font-size:clamp(29px,8.6cqi,40px);line-height:1.45}
  /* in cards: tall mirrors in carved gilt frames. The arch, a string of beads inside it, a crown of leaves on top; now and then light runs over the glass */
  .wi.wi.st-miraat.boxed section:not(.mr-free)>.wrap,.wi.wi.st-miraat.boxed .mr-ev{position:relative;isolation:isolate;box-sizing:border-box;width:calc(100% - 34px);max-width:440px;margin-inline:auto;padding:104px 36px 58px;border:12px solid transparent;border-radius:min(44cqi,196px) min(44cqi,196px) 20px 20px/min(36cqi,160px) min(36cqi,160px) 20px 20px;background:linear-gradient(176deg,var(--c1),var(--c2)) padding-box,var(--gilt) border-box;box-shadow:0 26px 34px -18px var(--shade),0 0 0 1px var(--gd2),inset 0 0 0 1px var(--gd2),inset 0 8px 18px -8px var(--in)}
  .wi.wi.st-miraat.boxed section:not(.mr-free)>.wrap:before,.wi.wi.st-miraat.boxed .mr-ev:before{content:"";position:absolute;inset:7px;z-index:-1;pointer-events:none;border:3px dotted var(--gd);opacity:.62;border-radius:min(41cqi,182px) min(41cqi,182px) 13px 13px/min(33cqi,147px) min(33cqi,147px) 13px 13px}
  .wi.wi.st-miraat.boxed section:not(.mr-free)>.wrap:after,.wi.wi.st-miraat.boxed .mr-ev:after{content:"";position:absolute;left:50%;top:-52px;width:206px;height:88px;translate:-50% 0;pointer-events:none;background:var(--crown) 50%/100% 100% no-repeat;filter:drop-shadow(0 7px 6px var(--shade))}
  .wi.wi.st-miraat.boxed section[data-s]{padding-top:84px}
  .wi.wi.st-miraat.boxed .lx-cd{margin:8px auto}
  .wi.wi.st-miraat.boxed h2.mr-h{position:relative;width:max-content;max-width:88%;box-sizing:border-box;margin:0 auto 92px;padding:8px 40px 13px;border:8px solid transparent;border-radius:99px;background:linear-gradient(var(--c1),var(--c2)) padding-box,var(--gilt) border-box;box-shadow:0 16px 22px -12px var(--shade),0 0 0 1px var(--gd2),inset 0 0 0 1px var(--gd2)}
  .wi.wi.st-miraat.boxed section.mr-free>.wrap{padding:0;width:100%;max-width:none;border:0;background:none;box-shadow:none}
  .wi.wi.st-miraat.boxed .mr-ev{margin-top:104px;padding:78px 34px 52px}.st-miraat.boxed .mr-ev h3{font-family:var(--fs);font-weight:700;font-size:clamp(28px,8.2cqi,36px);line-height:1.4;margin:14px 0 6px}.st-miraat.boxed .mr-lamp{margin:0 auto 4px}
  .st-miraat.boxed .mr-ev p{margin:4px 0}.st-miraat.boxed .mr-ev p.m{color:var(--mu);font-size:14.5px}
  .st-miraat.boxed .mr-ic{display:none}
  /* no cards: the words stand in the hall itself, on a veil of its evening; light words, also where the day before the mirror has dark ones */
  .wi.wi.st-miraat:not(.boxed){--ink:var(--ni)!important;--ac:var(--na)!important;--mu:var(--nm)!important;--card:var(--nc)!important;--soft:var(--ns)!important;color:var(--ni)}
  .wi.wi.st-miraat:not(.boxed) section>.wrap{position:relative;width:100%;max-width:none;box-sizing:border-box;margin:0;padding:72px max(28px,50% - 245px) 80px;border:0;border-radius:0;box-shadow:none;background:none}
  .st-miraat .mr-veil{position:absolute;inset:0;background:var(--vl);opacity:0;z-index:2;pointer-events:none}.st-miraat .mr-veil.mr-flat{-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px)}
  .wi.wi.st-miraat:not(.boxed) :is(section,.mr-end){text-shadow:0 0 12px var(--vl)}.wi.wi.st-miraat:not(.boxed) :is(p.m,.lead,.lx-card p){color:var(--ink)}
  .st-miraat .mr-ic{display:block;width:104px;height:84px;margin:0 auto 12px;color:var(--ac)}.st-miraat .mr-ic svg{display:block;width:100%;height:100%;overflow:visible}.st-miraat .mr-ic .s{stroke-dasharray:1}
  .wi.st-miraat .lx-card{border:0;background:none;box-shadow:none;padding:6px 0 0;margin:0}.wi.st-miraat .lx-card .lx-notch{display:none}
  .wi.wi.st-miraat .lx-pill{background:var(--glass);color:var(--pw)!important;text-shadow:none}.wi.wi.st-miraat .lx-card:has(>.lx-pill){margin-top:30px;padding-top:38px}
  .wi.wi.st-miraat .b{border-radius:99px}
  /* hero and closing. All lengths follow the picture (--u): a line on the wall above the crown, the names and the day on the empty floor */
  .wi.wi.st-miraat .st-hero,.wi.wi.st-miraat .mr-end{position:relative;height:100svh;min-height:100svh;display:block;padding:0!important;box-sizing:border-box;background:none;text-align:center;touch-action:pan-y;--mid:50lvh}
  .wi.in-frame.in-frame.st-miraat .st-hero{min-height:590px;height:590px;--mid:294px}.wi.in-frame.in-frame.st-miraat .mr-end{--mid:294px}
  .wi.wi.st-miraat .st-hero .lx-to{position:absolute;top:max(6px,calc(var(--mid) - var(--u)*1.080));inset-inline:0;width:max-content;max-width:min(66cqi,360px);margin:0 auto;padding:2px 18px 4px;border:0;border-radius:99px;background:var(--glass);box-shadow:none;color:var(--pw)!important;font-size:15px;text-shadow:none}
  .st-miraat :is(.mr-hl,.names,.mr-dt),.wi.st-miraat .mr-end :is(.sc,.nm,.mr-at),.op-mirrorgate .mr-hl,.op-mirrorgate .names{position:absolute;left:50%;translate:-50% -50%;margin:0;box-sizing:border-box;text-align:center}
  .st-miraat .mr-hl,.op-mirrorgate .mr-hl{top:calc(var(--mid) - var(--u)*.905);width:calc(var(--u)*.90);font-family:var(--fs);font-weight:700;font-size:max(12.5px,calc(var(--u)*.056));line-height:1.5;text-wrap:balance;color:var(--li)!important;text-shadow:0 0 10px var(--hv),0 0 4px var(--hv)!important}.st-miraat .mr-hl.mr-long{font-size:max(12px,calc(var(--u)*.047))}
  .st-miraat .names,.wi.st-miraat .mr-end .nm,.op-mirrorgate .names{top:calc(var(--mid) + var(--u)*.610);width:calc(var(--u)*.96);font-family:var(--fs);font-weight:700;font-size:calc(var(--u)*.142);line-height:1.3;color:var(--la)!important;text-shadow:0 2px 16px var(--hs),0 0 5px var(--hs),0 1px 2px var(--hs)!important;transition:none}
  .st-miraat .names.mr-long,.op-mirrorgate .names.mr-long{font-size:calc(var(--u)*.104)}.st-miraat .names.mr-xlong,.op-mirrorgate .names.mr-xlong{font-size:calc(var(--u)*.074)}.st-miraat .names.mr-xxl,.op-mirrorgate .names.mr-xxl{font-size:calc(var(--u)*.054);line-height:1.25}.wi.wi.st-miraat .mr-end .nm.mr-xxl{font-size:calc(var(--u)*.052);line-height:1.25}
  .wi.wi.st-miraat .names i,.op-mirrorgate .names i{display:inline-block;font-style:normal;font-size:.62em;color:var(--gl2);padding:0 .18em}
  .st-miraat .mr-dt,.wi.st-miraat .mr-end .mr-at{top:calc(var(--mid) + var(--u)*.812);width:calc(var(--u)*.92);font-family:var(--fb);font-size:max(14px,calc(var(--u)*.041));line-height:1.55;text-wrap:balance;color:var(--ls)!important;text-shadow:0 0 12px var(--hs),0 0 4px var(--hs),0 1px 2px var(--hs)!important}.st-miraat .mr-dt b{font-weight:500}
  .st-miraat :is(.mr-dt,.names,.mr-end .sc,.mr-end .nm,.mr-end .mr-at):before{content:"";position:absolute;inset:-26px -2%;z-index:-1;background:radial-gradient(closest-side,var(--hs) 34%,transparent);opacity:var(--ho)}
  .wi.st-miraat .mr-end .sc{top:calc(var(--mid) + var(--u)*.435);width:calc(var(--u)*.86);font-family:var(--fs);font-weight:700;font-size:max(20px,calc(var(--u)*.064));line-height:1.6;text-wrap:balance;color:var(--la)!important;text-shadow:0 0 12px var(--hs),0 0 4px var(--hs)!important}
  .wi.st-miraat .mr-end .nm{top:calc(var(--mid) + var(--u)*.645);font-size:calc(var(--u)*.120)}.wi.st-miraat .mr-end .nm.mr-long{font-size:calc(var(--u)*.094)}.wi.st-miraat .mr-end .nm.mr-xlong{font-size:calc(var(--u)*.068)}
  .wi.wi.st-miraat :is(.mr-tap,.mr-end .by){background:var(--glass);border-radius:99px;color:var(--pw)!important;text-shadow:none!important}.wi.wi.st-miraat .mr-end .by{padding:3px 14px 5px}
  .st-miraat .mr-tap{position:absolute;top:min(calc(100svh - 50px),calc(var(--mid) + var(--u)*.945));left:50%;translate:-50% 0;display:flex;align-items:center;gap:8px;width:max-content;min-height:44px;margin:0;padding:3px 18px 6px;border:0;font:500 14.5px/1.5 var(--fb);cursor:pointer;-webkit-tap-highlight-color:transparent}.st-miraat .mr-tap:focus-visible{outline:3px solid var(--la);outline-offset:2px}
  .wi.in-frame.st-miraat .mr-tap{top:545px}.st-miraat .mr-tap svg{width:19px;height:19px;flex:none}
  /* the opening has just shown these two in the same place */
  .wi.wi.st-miraat .st-hero :is(.mr-hl,.names).rv{opacity:1;transform:none;filter:none;transition:none}
  .wi.wi.st-miraat.mr-still .mr-end .sc{width:max-content;max-width:86%;padding:6px 22px 12px;border-radius:26px;background:rgba(36,18,8,.80);color:#FFF1DB!important;text-shadow:none!important}.st-miraat.mr-still .mr-end .sc:before{content:none}
  .wi.wi.st-miraat .phone-big{white-space:nowrap;display:inline-flex;align-items:center;justify-content:center;min-height:46px;box-sizing:border-box;font-size:clamp(20px,6.6cqi,30px)}
  .st-miraat .mr-gap{height:calc(165svh*var(--gp,1));touch-action:pan-y}.wi.in-frame.st-miraat .mr-gap{height:calc(960px*var(--gp,1))}
  /* a photo hangs in a frame of its own */
  .st-miraat .mr-ph{position:relative;width:min(100%,300px);margin:6px auto 30px;padding:11px;box-sizing:border-box;border-radius:150px 150px 14px 14px;background:var(--gilt);box-shadow:0 24px 32px -16px var(--shade),0 0 0 1px var(--gd2)}
  .st-miraat .mr-ph img{display:block;width:100%;aspect-ratio:4/5;object-fit:cover;object-position:50% 30%;border-radius:139px 139px 6px 6px;box-shadow:0 0 0 1px var(--gd2)}.st-miraat .mr-ph:after{content:"";position:absolute;left:50%;top:-34px;width:150px;height:64px;translate:-50% 0;background:var(--crown) 50%/100% 100% no-repeat;filter:drop-shadow(0 5px 4px var(--shade))}
  .wi.wi.st-miraat.boxed .wrap>.mr-ph{margin-top:16px}
  .st-miraat .mr-band{width:calc(100% - 44px);max-width:470px;margin:0 auto}.st-miraat .mr-band .mr-ph{margin:44px auto 0}
  /* countdown: four oval mirrors; every number stands on the polished floor and is seen in it */
  .wi.wi.st-miraat .lx-cd{display:grid;grid-template-columns:repeat(3,1fr);gap:20px 10px;max-width:320px;margin:18px auto 0;padding:0;border:0;background:none;box-shadow:none}.wi.wi.st-miraat .lx-cd em{display:none}
  .wi.wi.st-miraat .lx-cd div{position:relative;isolation:isolate;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:10px;max-width:none;min-width:0;padding:0;border:0;background:none;box-shadow:none;-webkit-mask:none}
  .wi.wi.st-miraat .lx-cd b.tk{animation:none} /* the figure is in the piece: it must not fly in with it every second */
  .wi.wi.st-miraat .lx-cd b{position:relative;display:grid;place-items:start center;width:84px;height:108px;box-sizing:border-box;padding:24px 0 0;overflow:hidden;border:7px solid transparent;border-radius:50%;font-family:var(--fb);font-weight:700;font-size:28px;line-height:1.15;color:var(--pw);text-align:center;text-shadow:none!important;font-variant-numeric:tabular-nums;background:linear-gradient(178deg,var(--c1) 0 50%,var(--c3) 50.5%,var(--c2)) padding-box,var(--gilt) border-box;box-shadow:0 0 0 1px var(--gd2),inset 0 0 0 1px var(--gd2),0 12px 16px -8px var(--shade)}
  .wi.wi.st-miraat .lx-cd b:after{content:attr(data-n);position:absolute;inset-inline:0;top:calc(24px + 1.12em);line-height:1.15;transform:scaleY(-1);opacity:.42;-webkit-mask:linear-gradient(0deg,#000,transparent 72%);mask:linear-gradient(0deg,#000,transparent 72%)}
  .wi.wi.st-miraat .lx-cd span{font-size:14.5px;color:var(--ink)}
  .wi.wi.st-miraat .lx-cd div:first-child{grid-column:1/-1;margin:0 auto;gap:12px}.wi.wi.st-miraat .lx-cd div:first-child b{width:172px;height:220px;padding-top:44px;border-width:12px;font-size:64px}.wi.wi.st-miraat .lx-cd div:first-child b:after{top:calc(44px + 1.12em)}.wi.wi.st-miraat .lx-cd div:first-child span{font-size:17px}
  .wi.wi.wi.st-miraat .lx-cd div:not(:first-child) b{font-size:28px!important}
  .wi.wi.st-miraat .lx-cd div:first-child:before{content:"";position:absolute;left:50%;top:-32px;width:146px;height:62px;translate:-50% 0;z-index:1;background:var(--crown) 50%/100% 100% no-repeat;filter:drop-shadow(0 5px 4px var(--shade))}.wi.wi.st-miraat .lx-cd{padding-top:30px}
  /* the events: the day of the month in a little hand mirror */
  .st-miraat .mr-lamp{position:relative;display:grid;place-items:center;width:78px;height:92px;box-sizing:border-box;border:7px solid transparent;border-radius:50%;background:linear-gradient(168deg,var(--c1),var(--c3)) padding-box,var(--gilt) border-box;box-shadow:0 0 0 1px var(--gd2),inset 0 0 0 1px var(--gd2),0 10px 14px -8px var(--shade);font:700 28px/1 var(--fb);color:var(--pw);font-style:normal;font-variant-numeric:lining-nums;text-shadow:none}
  .st-miraat .mr-ev .mr-note{margin:0 0 2px;color:var(--ac);font-size:14.5px;font-weight:500}
  .wi.wi.st-miraat:not(.boxed) .mr-ev{position:relative;display:grid;grid-template-columns:auto minmax(0,1fr);gap:0 24px;width:100%;max-width:430px;box-sizing:border-box;margin:0 auto;padding:0 0 46px;text-align:start}.st-miraat:not(.boxed) .mr-ev>:not(.mr-lamp){grid-column:2}.st-miraat:not(.boxed) .mr-lamp{grid-row:1/span 9}
  .st-miraat:not(.boxed) .mr-ev h3{font-family:var(--fs);font-weight:700;font-size:clamp(28px,8.2cqi,38px);line-height:1.4;margin:0 0 4px}
  .st-miraat .mr-ev>.sti{display:none}
  .st-miraat:not(.boxed) .mr-ev p{margin:3px 0}.wi.wi.st-miraat:not(.boxed) .mr-ev p+div{justify-content:flex-start}.st-miraat:not(.boxed) .mr-ev p.m{color:var(--mu);font-size:14.5px}
  .st-miraat .mr-gal{position:relative;width:min(74cqi,310px);aspect-ratio:4/5;margin:34px auto 40px;overflow:visible;touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none;clip-path:inset(-18px -18px -44px)}
  .st-miraat .mr-gal:before{content:"";position:absolute;inset:-11px;z-index:-1;border-radius:16px;background:var(--gilt);box-shadow:0 22px 30px -16px var(--shade),0 0 0 1px var(--gd2)}
  .st-miraat .mr-gal figure{position:absolute;inset:0;margin:0;clip-path:inset(0 round 8px);transform:translateX(calc(var(--q)*0%));opacity:calc(1 - min(1,var(--a)));visibility:var(--v);transition:opacity .8s,visibility 0s var(--vd,0s);pointer-events:none}
  .st-miraat .mr-gal.drag figure{transition:none}
  .st-miraat .mr-gal img{display:block;width:100%;height:100%;object-fit:cover;pointer-events:none}
  .st-miraat .mr-nav{position:relative;display:flex;justify-content:center;align-items:center;gap:14px;direction:ltr;z-index:30}
  .st-miraat .mr-nav button{width:48px;height:48px;border:1px solid var(--hl);border-radius:50%;background:var(--card);color:var(--ink);cursor:pointer;display:grid;place-items:center}
  .st-miraat .mr-nav button[disabled]{opacity:.4;cursor:default}
  .st-miraat .mr-nav svg{width:20px;height:20px}.st-miraat .mr-nav span{min-width:64px;text-align:center;color:var(--ink);font-size:15px}
  /* closing */
  .wi.wi.st-miraat .mr-end{margin-top:calc(118svh*var(--gp,1))}
  .wi.in-frame.in-frame.st-miraat .mr-end{min-height:588px;margin-top:calc(640px*var(--gp,1))}
  .wi.st-miraat .mr-end .wrap{padding:0;position:static}
  .wi.st-miraat .mr-end .by{position:absolute;top:min(calc(100svh - 38px),calc(var(--mid) + var(--u)*.965));left:50%;translate:-50% 0;width:max-content;margin:0;font-size:13px}.wi.st-miraat .mr-end .by a{color:inherit}
  .wi.in-frame.st-miraat .mr-end .by{top:554px}
  @media(prefers-reduced-motion:no-preference){.st-miraat .mr-tap svg{animation:mrTap 3.4s ease-in-out infinite}
    .wi.wi.st-miraat .mr-ic.rv{opacity:1;transform:none}.st-miraat .mr-ic .s{transition:stroke-dashoffset 1.6s cubic-bezier(.5,.1,.3,1) .15s}.st-miraat .mr-ic.rv:not(.rv-in) .s{stroke-dashoffset:1}.st-miraat .mr-ic .h{transition:opacity .9s 1.1s}.st-miraat .mr-ic.rv:not(.rv-in) .h{opacity:0}
    .wi.wi.st-miraat .lx-cd b{background:linear-gradient(112deg,transparent 42%,var(--shine) 48%,transparent 54%) 130% 0/320% 100% padding-box no-repeat,linear-gradient(178deg,var(--c1) 0 50%,var(--c3) 50.5%,var(--c2)) padding-box,var(--gilt) border-box;animation:mrShine 9s ease-in-out infinite}.wi.wi.st-miraat .lx-cd div:nth-child(2) b{animation-delay:.5s}.wi.wi.st-miraat .lx-cd div:nth-child(3) b{animation-delay:.9s}.wi.wi.st-miraat .lx-cd div:nth-child(4) b{animation-delay:1.3s}}
  @media(prefers-reduced-motion:reduce){.st-miraat .mr-gal figure{transition:none}}
  @keyframes mrTap{50%{transform:translateY(-3px)}}
  @keyframes mrShine{0%,62%{background-position:130% 0,0 0,0 0}80%,100%{background-position:-40% 0,0 0,0 0}}
  .wi.wi.st-miraat #rsvp form{width:100%;box-sizing:border-box}
  .wi.wi.st-miraat #rsvp form :is(button,input,select),.wi.wi.st-miraat .wf :is(button,input){min-height:46px}.st-miraat .mr-boat{display:flex;align-items:center;justify-content:center;gap:10px;margin:14px 0 0;color:var(--ac);font-size:15.5px}.st-miraat .mr-boat svg{width:30px;height:30px;flex:none}
  @media(orientation:landscape) and (max-height:520px){.wi.wi.wi.st-miraat:not(.in-frame) :is(.mr-tap,.lx-to){display:none}}
  @container (min-width:1000px){
    W.st-miraat .lx-to{font-size:17px}
    W.st-miraat:not(.boxed) section[data-s]>.wrap{max-width:900px;padding-inline:80px;margin-inline:auto}
    W.st-miraat .lx-cd{max-width:340px}
    W.st-miraat [data-s=rsvp] .lx-card{padding:0}
    W.st-miraat:not(.boxed) [data-s=letter]>.wrap:has(.mr-ph){display:grid;grid-template-columns:320px minmax(0,1fr);gap:0 54px;align-items:center}W.st-miraat:not(.boxed) [data-s=letter]>.wrap:has(.mr-ph)>.mr-ic,W.st-miraat [data-s=faq]>.wrap>.mr-ic{grid-column:1/-1}W.st-miraat:not(.boxed) .mr-ph{margin:34px 0 0}W.st-miraat .mr-band{max-width:470px}
    W.st-miraat.boxed section:not(.mr-free)>.wrap{max-width:820px;padding:116px 92px 70px;border-radius:300px 300px 22px 22px/170px 170px 22px 22px}W.st-miraat.boxed section:not(.mr-free)>.wrap:before{border-radius:288px 288px 14px 14px/158px 158px 14px 14px}
    W.st-miraat.boxed [data-s=letter]>.wrap:has(.mr-ph){max-width:980px;display:grid;grid-template-columns:320px 1fr;gap:0 58px;align-items:center}
    W.st-miraat.boxed [data-s=events]>.wrap{max-width:1000px;align-items:stretch;padding:0;margin-inline:auto}W.st-miraat.boxed [data-s=events]>.wrap>.mr-h{flex:0 0 auto;margin-inline:30%}
    W.st-miraat.boxed [data-s=events]>.wrap>.mr-ev{flex:0 1 calc(50% - 26px);max-width:450px;min-width:0;margin-inline:0}
    W.st-miraat .mr-gal{width:320px}
  }`.replace(/\bW(?=\.)/g, '.wi.wi.wi');
  let done = false;
  function ensureCss() { if (done) return; done = true; const s = document.createElement('style'); s.id = 'waad-miraat-css'; s.textContent = CSS; document.head.appendChild(s); }
  const poster = (tpl, small) => `img/art/miraat${tpl.va ? '-' + tpl.va : ''}${small ? '-t' : ''}.webp`;
  // the crown of a frame: a rose in an oval between two sprays of leaves, cut in the metal of the design
  const CROWN = m => { const L = (x, y, a, s, w = 1) => `<path transform='translate(${x} ${y}) rotate(${a}) scale(${s} ${s * w})' d='M0 0C6-9 18-10 27-2 20 1 16 6 8 6 4 6 1 4 0 0Z' fill='url(#m)' stroke='${m[3]}' stroke-width='.7'/><path transform='translate(${x} ${y}) rotate(${a}) scale(${s} ${s * w})' d='M2 0Q13-5 24-2' fill='none' stroke='${m[0]}' stroke-width='.9' opacity='.8'/>`, side = [[86, 50, 200, 1.1], [80, 46, 168, 1.15], [66, 52, 196, 1.05], [60, 45, 160, 1.05], [47, 53, 190, .95], [41, 47, 156, .9], [30, 56, 188, .8], [25, 51, 160, .7], [90, 38, 218, 1.1], [92, 30, 238, 1]].map(q => L(...q)).join('');
    return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='206' height='88' viewBox='0 0 206 88'><defs><linearGradient id='m' x1='0' y1='0' x2='.4' y2='1'><stop offset='0' stop-color='${m[0]}'/><stop offset='.45' stop-color='${m[1]}'/><stop offset='1' stop-color='${m[2]}'/></linearGradient><radialGradient id='o' cx='.38' cy='.3' r='.8'><stop offset='0' stop-color='${m[0]}'/><stop offset='.5' stop-color='${m[1]}'/><stop offset='1' stop-color='${m[2]}'/></radialGradient></defs><g><path d='M96 56C72 44 44 66 18 55' fill='none' stroke='${m[1]}' stroke-width='3.4' stroke-linecap='round'/>${side}<circle cx='16' cy='55' r='4.4' fill='url(#o)' stroke='${m[3]}' stroke-width='.7'/></g><g transform='translate(206 0) scale(-1 1)'><path d='M96 56C72 44 44 66 18 55' fill='none' stroke='${m[1]}' stroke-width='3.4' stroke-linecap='round'/>${side}<circle cx='16' cy='55' r='4.4' fill='url(#o)' stroke='${m[3]}' stroke-width='.7'/></g>${[-36, -18, 0, 18, 36].map(a => L(103, 30, a - 90, .95 - Math.abs(a) * .006, 1.2)).join('')}<ellipse cx='103' cy='46' rx='20' ry='24' fill='url(#m)' stroke='${m[3]}' stroke-width='1'/><ellipse cx='103' cy='46' rx='14.500' ry='18.500' fill='url(#o)' stroke='${m[3]}' stroke-width='.8'/><path d='M96 39c-5-6 3-12 7-6 4-6 12 0 7 6-1 7-13 7-14 0Zm3 2c1 5 7 5 8 0M103 48c-2 3-2 7 0 10 2-3 2-7 0-10Zm0 5c-4-1-7 0-8 3 4 1 6 0 8-3Zm0 0c4-1 7 0 8 3-4 1-6 0-8-3Z' fill='none' stroke='${m[3]}' stroke-width='1.100'/></svg>`)}")`; };
  function vars(tpl) {
    const L = tpl.lux || {}, m = L.metal4 || ['#FFF0C2', '#DDB264', '#A8752F', '#7A4F1C'];
    return { '--poster': `url(${poster(tpl)})`, '--wide': `url(${poster(tpl).replace('.webp', '-w.webp')})`, '--crown': CROWN(m), '--gilt': `linear-gradient(152deg,${m[2]},${m[0]} 14%,${m[1]} 26%,${m[2]} 42%,${m[1]} 54%,${m[0]} 66%,${m[1]} 80%,${m[2]})`, '--gd': m[1], '--gd2': m[3], '--c1': L.c1 || tpl.p.card, '--c2': L.c2 || tpl.p.soft, '--c3': L.c3 || tpl.p.soft, '--in': 'rgba(70,40,10,.30)', '--shine': L.shine || 'rgba(255,255,255,.85)', '--pw': tpl.p.ink,
      '--li': L.li || tpl.p.ink, '--hv': L.hv || 'rgba(255,250,242,.9)', '--la': L.la || '#FFF6E6', '--ls': L.ls || '#FFF1DC', '--hs': L.hs || 'rgba(46,24,10,.86)', '--ho': '.82', '--gl2': L.gl2 || m[0], '--shade': 'rgba(24,10,2,.62)', '--vl': L.veil || '#2A170D', '--ni': L.ni || '#FFF3E0', '--na': L.na || '#F2CC8C', '--nm': L.nmu || '#E4CFB4', '--nc': L.nc || '#3A2316', '--ns': L.ns || '#4A2E1D' };
  }
  // a tall mirror with a light in it
  const emblem = `<i class="mr-ic" data-rv aria-hidden="true"><svg viewBox="0 0 104 84" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path class="s" pathLength="1" d="M34 78V34a18 18 0 0 1 36 0V78Z"/><path class="s" pathLength="1" d="M39 73V35a13 13 0 0 1 26 0V73Z"/><path class="s" pathLength="1" d="M28 78h48M34 82h36"/><path class="s" pathLength="1" d="M52 12c-4-5 2-9 0-11 6 3 5 8 0 11Zm-3 1c-8-3-15 1-19 7M55 13c8-3 15 1 19 7M36 15c-3-3-7-2-9 1 4 2 7 1 9-1ZM68 15c3-3 7-2 9 1-4 2-7 1-9-1Z"/><path class="h" d="M52 38c.9 5.400 2.700 7.200 8 8-5.300.8-7.100 2.600-8 8-.9-5.400-2.700-7.200-8-8 5.300-.8 7.100-2.600 8-8Z" fill="currentColor" stroke="none"/><path class="h" d="M43 68L56 30M49 70l6-17" opacity=".55"/></svg></i>`;

  function patch(S, c) {
    const { tpl, d, g, esc, nl, fmt, NM, events, photos, cover, T, h } = c;
    if (tpl.st !== 'miraat') return;
    ensureCss();
    const { nwords, evBtns, pair, day, where } = h;
    const print = (src, alt) => `<div class="mr-ph" data-rv><img src="${esc(src)}" alt="${alt}" loading="lazy"></div>`;
    const ar = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;
    Object.keys(S).forEach(n => { if (typeof S[n] === 'string' && !/hero|letter|events|band|story|gallery|closing/.test(n)) S[n] = S[n].replace('<div class="wrap">', `<div class="wrap">${emblem}`); });
    if (S.countdown) S.countdown = S.countdown.replace('العدّ التنازلي<', 'ما بقي على ليلتنا<');
    const last = events.slice().sort((a, b) => String(a.date || '').localeCompare(String(b.date || ''))).pop() || {}, lt = last.date ? fmt(last.date, last.time, d.months) : null;
    const len = String(d.bride || '').length + (pair ? String(d.groom || '').length : 0), size = len > 34 ? ' mr-xlong mr-xxl' : len > 24 ? ' mr-xlong' : len > 13 ? ' mr-long' : '', hl = d.headline || 'ندعوكم لحضور حفل زفافنا';
    S.hero = `<header class="lx-hero st-hero" data-pair="${pair ? 1 : 0}" data-date="${esc(String(last.date || ''))}">${g ? `<div class="lx-to" data-rv>إلى ${esc(g.name)}</div>` : ''}<p class="mr-hl${hl.length > 34 ? ' mr-long' : ''}" data-rv>${esc(hl)}</p>
      <div class="names${size}" data-rv role="heading" aria-level="1">${nwords(d, NM, esc, pair ? '&amp;' : '')}</div>${day ? `<p class="mr-dt" data-rv="2"><b>${esc(day.day)}، ${esc(day.greg)}</b>${where ? `<br>${esc(where)}` : ''}</p>` : ''}<button class="mr-tap" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.500 21V10a5.500 5.500 0 0 1 11 0v11ZM4.500 21h15M12 2v1"/><path d="M12 10c.4 2.300 1.200 3.100 3.400 3.500-2.200.4-3 1.200-3.400 3.500-.4-2.300-1.200-3.100-3.400-3.500 2.200-.4 3-1.200 3.400-3.500Z" fill="currentColor" stroke="none"/></svg><span>المسوا المرآة</span></button></header>`;
    S.letter = `<section><div class="wrap">${emblem}${cover ? print(cover, pair ? 'صورة العروسين' : 'صورة') : ''}<div><h2 class="sc" data-rv>${T('letter', esc(d.greeting || 'أحبّاءنا الأعزاء'))}</h2>${d.hosts || d.intro ? `<p class="lead" data-rv="1">${esc(d.hosts || '')} ${esc(d.intro || '')}</p>` : ''}${d.welcome ? `<p class="lead" data-rv="2" data-read>${nl(d.welcome)}</p>` : ''}</div></div></section>`;
    if (events.length) S.events = `<section class="mr-free"><div class="wrap"><h2 class="sc mr-h" data-rv>${T('events', 'المناسبات')}</h2>${events.map((e, i) => { const x = fmt(e.date, e.time, d.months); return `<article class="mr-ev" data-rv="${i % 2}">${e.date ? `<i class="mr-lamp" aria-hidden="true">${+String(e.date).slice(8, 10)}</i>` : ''}<h3>${esc(e.name)}</h3><p>${esc(x.day)}، ${esc(x.greg)}</p><p class="m">${esc(x.hijri)}</p><p>الساعة ${esc(x.time)}</p><p><b>${esc(e.venue)}</b></p>${e.address ? `<p class="m">${esc(e.address)}</p>` : ''}${evBtns(e)}</article>`; }).join('')}</div></section>`;
    const verse = d.showVerse && d.verse;
    S.band1 = verse ? `<section><div class="wrap">${emblem}<p class="lead" data-rv style="font-family:'Amiri',serif;margin:0 auto">﴿ ${esc(d.verse)} ﴾</p></div></section>` : photos[1] ? `<section class="mr-free"><div class="mr-band">${print(photos[1], 'صورة')}</div></section>` : '';
    S.band2 = '';
    if (d.story) S.story = `<section><div class="wrap">${emblem}<h2 class="sc" data-rv>${T('story', 'ومن هنا تبدأ حكايتنا')}</h2><p class="lead" data-read>${esc(d.story).replace(/\n/g, '<br>')}</p></div></section>`;
    const gp = photos.slice(verse ? 1 : 2), N = gp.length;
    S.gallery = N ? `<section><div class="wrap mr-pan">${emblem}<h2 class="sc" data-rv>${T('gallery', 'من قصتنا')}</h2><div class="mr-gal" role="group" aria-label="صور">${gp.map((u, i) => `<figure style="--q:${i ? 1 : 0};z-index:${i + 1}"${i ? ' aria-hidden="true"' : ''}><img src="${esc(u)}" alt="صورة ${i + 1}" loading="lazy" draggable="false"></figure>`).join('')}</div>${N > 1 ? `<div class="mr-nav"><button type="button" data-go="-1" aria-label="السابق">${ar('M15 5l-7 7 7 7')}</button><span aria-live="polite" dir="ltr">1 / ${N}</span><button type="button" data-go="1" aria-label="التالي">${ar('M9 5l7 7-7 7')}</button></div>` : ''}</div></section>` : '';
    S.closing = `<footer class="lx-close mr-end"><div class="wrap"><p class="sc" data-rv>${esc(d.closing || 'ليلتنا تكتمل بكم')}</p><p class="nm${size}" data-rv="1">${NM(d, ' و', esc)}</p>${lt ? `<p class="mr-at" data-rv="2">${esc(lt.day)}، ${esc(lt.greg)}<br><span>الساعة ${esc(lt.time)}</span></p>` : ''}</div><p class="by">صُنعت بحب مع <b>وعد</b></p></footer>`;
    // the open stretches: through the glass, back to the two before it. A missing section hands its place on
    const gap = (keys, n) => { const k = keys.find(k => typeof S[k] === 'string' && S[k]); if (k) S[k] = S[k].replace(/^<(section|footer)([^>]*)>/, (m, t, a) => `<div class="mr-gap" data-sea="${n}" aria-hidden="true"></div>${m}`); };
    gap(['band1', 'story', 'gallery', 'wishes', 'rsvp', 'closing'], 3); gap(['letter', 'countdown', 'events', 'timeline', 'band1', 'story', 'gallery', 'rsvp', 'closing'], 2);
  }

  // the way of the eye, [place of the story, pose] in metres: 0 the room by day, 1.4 the glass, 2 the hall in the evening, 3 back to the two before the mirror, 4 the whole hall.
  // ax ay: where the middle of the picture lies on it. A wide screen stands nearer
  const WAY = v => { const w = SC.clamp((v.asp - .50) / .9, 0, 1), z0 = SC.lerp(8, 8.4, w), x0 = SC.lerp(.80, 1.5, w); return [
    [0, { x: x0, y: 1.60, z: z0, yaw: 0, pitch: 0, sx: 1, sy: .080 }], [.55, { x: x0 * .90, y: 1.62, z: z0 * .66, yaw: 0, pitch: 0, sx: .8, sy: .05 }], [1, { x: .68, y: 1.66, z: 2.3, yaw: .05, pitch: 0, sx: .2, sy: 0 }], [1.4, { x: .74, y: 1.68, z: .10, yaw: .02, pitch: -.01, sx: 0, sy: 0 }], [2, { x: .34, y: 1.75, z: -3.0, yaw: .03, pitch: -.16, sx: 0, sy: 0 }],
    [2.45, { x: .62, y: 1.85, z: -5.9, yaw: -1.25, pitch: -.10, sx: 0, sy: 0 }], [3, { x: .58, y: 1.62, z: -6.6, yaw: -PI - .156, pitch: -.02, sx: 0, sy: .06 }], [3.5, { x: .40, y: 1.9, z: -9.2, yaw: -PI - .06, pitch: -.04, sx: 0, sy: .10 }], [4, { x: 0, y: 2.05, z: -13.1, yaw: -PI, pitch: 0, sx: 0, sy: .20 }]]; };
  // a smooth line through the poses, never past them
  function along(L, s) {
    let i = 0; while (i < L.length - 2 && s > L[i + 1][0]) i++; const n = L.length - 1, A = L[i], B = L[i + 1], h = B[0] - A[0], t = SC.clamp((s - A[0]) / h, 0, 1), o = {}, Z = i > 0 ? L[i - 1] : null, Y = i + 1 < n ? L[i + 2] : null, t2 = t * t, t3 = t2 * t;
    for (const k in A[1]) { const p = A[1][k], q = B[1][k], d = (q - p) / h, f = e => e * d <= 0 ? 0 : Math.sign(d) * Math.min(Math.abs(d + e) / 2, 3 * Math.abs(d), 3 * Math.abs(e)), M0 = Z ? f((p - Z[1][k]) / (A[0] - Z[0])) : 0, M1 = Y ? f((Y[1][k] - q) / (Y[0] - B[0])) : 0; o[k] = (2 * t3 - 3 * t2 + 1) * p + (t3 - 2 * t2 + t) * h * M0 + (3 * t2 - 2 * t3) * q + (t3 - t2) * h * M1; } return o;
  }
  // FAR: from this shape of the screen on the eye stands further back, and the words are set for it (.mr-far)
  const FAR = .47, far = (el, box) => { const f = () => { if (box.clientHeight) el.classList.toggle('mr-far', box.clientWidth / box.clientHeight >= FAR); }; f(); if (window.ResizeObserver) new ResizeObserver(f).observe(box); };
  // the picture is composed for a width of half its height: a taller screen sees more floor and ceiling, a wider one more of the hall
  function setAt(S, s, v, th) { const p = along(WAY(v), s), hv = (v.asp < .5 ? .268 / v.asp : .536) / (v.asp < FAR ? 1 : .92), w = SC.clamp((v.asp - .50) / .9, 0, 1); S.cam = { x: p.x, y: p.y, z: p.z, yaw: p.yaw, pitch: p.pitch, hv: hv * (1 - .02 * w), sx: p.sx * (p.x / Math.max(.3, p.z)) / (hv * (1 - .02 * w) * v.asp), sy: p.sy }; if (p.z < .4) S.cam.sx = 0; const near = Math.abs(p.z); S.focus = s < 1.2 ? near + 2 : s < 2.4 ? 9 : near - 2.15; S.blur = .004; S.magic = Math.exp(-Math.pow((s - 1.36) / .10, 2)); S.bare = s > 1.6; S.day = th.when.day; S.lit = th.when.lit; }
  // the light in the room by day: morning while the wedding is far, golden in the last weeks; on the day itself the chandeliers burn there too
  const when = date => { const n = date ? Math.round((new Date(date + 'T12:00:00') - Date.now()) / 864e5) : 90; return { day: n >= 90 ? 0 : n <= 0 ? 1 : 1 - n / 90, lit: n <= 0 ? 1 : 0 }; };
  const fontOf = wi => (getComputedStyle(wi).getPropertyValue('--fs') || '').split(',')[0].replace(/["']/g, '').trim() || 'Aref Ruqaa';
  const ready = (font, text) => Promise.race([Promise.all([document.fonts.load(`40px "${font}"`, text || 'وعد'), document.fonts.load('600 40px "Cormorant Garamond"', '&'), document.fonts.load('500 40px "Tajawal"', 'وعد')]), new Promise(r => setTimeout(r, 1800))]).catch(() => {});
  const textOf = e => (e ? e.textContent : '').replace(/\s+/g, ' ').replace(/ ?& ?/, ' & ').trim();
  const pic = (wi, d) => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), n = d.map(x => x.trim()[0] || '').filter(Boolean); g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.font = `700 ${n.length > 1 ? 104 : 150}px "${wi}"`; if (n.length > 1) { g.fillText(n[0], 176, 118); g.fillText(n[1], 80, 118); g.font = `700 60px "${wi}"`; g.fillText('و', 128, 176); } else g.fillText(n[0] || '', 128, 128); return c; };

  function mount(wi, frame, tpl, scroller) {
    if (tpl.st !== 'miraat') return;
    Object.entries(vars(tpl)).forEach(([k, v]) => wi.style.setProperty(k, v));
    const stage = document.createElement('div'); stage.className = 'mr-stage'; wi.prepend(stage); const veil = document.createElement('div'); veil.className = 'mr-veil'; stage.append(veil);
    if (frame) { const x = scroller.clientHeight || 588; stage.style.height = x + 'px'; stage.style.marginBottom = -x + 'px'; } far(wi, stage);
    const dir = wi.dir === 'ltr' ? -1 : 1, rm = SC.RM(), gaps = [...wi.querySelectorAll('.mr-gap')], end = wi.querySelector('.mr-end'), hero = wi.querySelector('.st-hero');
    let last = null, was = 0, vh = 0, s = 0, sc = null, seen = false, drop = 0;
    // the first scroll walks towards the mirror; every open stretch then takes the way on
    const story = ft => { let x = .55 * SC.clamp((ft - wi.getBoundingClientRect().top) / Math.max(1, vh * 1.05), 0, 1); const step = (to, p) => { x += (to - x) * SC.clamp(p, 0, 1); }; gaps.forEach(g => { const r = g.getBoundingClientRect(); step(+g.dataset.sea, (vh * .92 - (r.top - ft)) / (r.height * .80)); }); if (end) step(4, (vh * 1.5 - (end.getBoundingClientRect().top - ft)) / (vh * 1.36)); return x; };
    const open = [hero, ...gaps, end].filter(Boolean), words = ft => { const h = stage.clientHeight || 1, H = frame ? h : Math.min(h, innerHeight); let c = 0, m = 0; open.forEach(g => { const r = g.getBoundingClientRect(), v = Math.max(0, Math.min(r.bottom - ft, H) - Math.max(r.top - ft, 0)); c += v / H; if (g === hero || g === end) m = Math.max(m, v / r.height); }); return 1 - E(Math.max(c, m), .84, .99); }; // the veil stays until the last line of the page has left
    gallery(wi, dir); echo(wi); const text = textOf(wi.querySelector('.names')), font = fontOf(wi), most = wi.classList.contains('boxed') ? .30 : .74, th = W3.theme(tpl); th.when = when(hero && hero.dataset.date);
    const start = () => { if (!stage.isConnected) return; sc = W3.create(stage, {
      theme: th, still: rm, letters: () => pic(font, text.split(' & ')),
      skip: () => { if ((frame || document).querySelector('.op:not(.gone)')) return true; const r = stage.getBoundingClientRect(); return r.bottom <= 0 || r.top >= innerHeight; },
      tick(S, now, v) {
        const ft = frame ? scroller.getBoundingClientRect().top : 0, t = ft - wi.getBoundingClientRect().top; vh = stage.clientHeight;
        const d = last == null ? 0 : t - last, snap = last == null || rm || Math.abs(d) > vh * 1.6, q = story(ft), ease = 1 - Math.exp(-Math.min(.12, (now - was) / 1000) * 5.2); was = now; // by the clock, so a slow phone arrives as soon as a fast one
        s = snap ? q : SC.lerp(s, q, ease); if (Math.abs(s - q) < .0006) s = q; if (rm) s = Math.round(s); stage.dataset.s = s.toFixed(2);
        setAt(S, s, v, th); const w = words(ft); S.soft = snap ? w : SC.lerp(S.soft || 0, w, Math.min(1, ease * 1.3)); veil.style.opacity = (S.soft * most).toFixed(3); S.blur += .010 * S.soft;
        if (!rm && s < .7 && now > drop) { if (drop) S.touch(-.5 + Math.random(), 1.4 + Math.random() * 1.6, .34); drop = now + 7000 + 5000 * Math.random(); }
        if (!seen) { seen = true; requestAnimationFrame(() => wi.classList.add('b3')); } if (d && sc && sc.touch) sc.touch(); last = t; cam = S.cam; view = v;
      }
    }); if (sc.ok) stage.append(veil); else flat(); }; let cam = null, view = null;
    // no live picture: the still one stays behind the page, blurred and dark wherever there are words
    const flat = () => { stage.append(veil); veil.classList.add('mr-flat'); wi.classList.add('mr-still'); const set = () => { if (!wi.isConnected) { (frame ? scroller : window).removeEventListener('scroll', set); window.removeEventListener('resize', set); return; } const ft = frame ? scroller.getBoundingClientRect().top : 0; veil.style.opacity = (words(ft) * (most > .5 ? .90 : .45)).toFixed(3); }; (frame ? scroller : window).addEventListener('scroll', set, { passive: true }); window.addEventListener('resize', set); set(); wi.classList.add('b3'); };
    const go = () => { if (SC.supported()) Promise.all([W3.prepare(th), ready(font, text)]).then(start).catch(flat); else flat(); }; setTimeout(go, 0);
    // a touch on the glass sends rings over it, from the very place; elsewhere they start in the middle. In the evening, petals fall with them
    const at = (x, y) => { if (!cam || !view) return null; const r = stage.getBoundingClientRect(), n = [((x - r.left) / r.width * 2 - 1 - cam.sx) * cam.hv * view.asp, (1 - (y - r.top) / r.height * 2 - cam.sy) * cam.hv]; if (cam.z < .1) return null; return { x: cam.x + n[0] * cam.z, y: cam.y + n[1] * cam.z }; };
    const wave = p => { if (!sc || !sc.state || rm) return; const S = sc.state, on = p && Math.abs(p.x) < W3.MW && p.y > W3.M0 && p.y < W3.MS + W3.MW; if (cam && cam.z > .1) S.touch(on ? p.x : -.1, on ? p.y : 2.1, 1); else { S.touch(0, 2, 1); S.joy(); } if (sc.touch) sc.touch(); };
    [hero, end, ...gaps].forEach(el => { if (!el) return; let p = null; el.addEventListener('pointerdown', e => { if (!e.target.closest('a,button')) p = [e.clientX, e.clientY]; }); el.addEventListener('pointerup', e => { if (p && Math.hypot(e.clientX - p[0], e.clientY - p[1]) < 10) wave(at(e.clientX, e.clientY)); p = null; }); el.addEventListener('pointercancel', () => { p = null; }); });
    const tap = hero && hero.querySelector('.mr-tap'); if (tap) tap.addEventListener('click', () => wave(null));
    replies(wi, () => { if (sc && sc.state && !rm) sc.state.joy(); });
  }

  // the numbers of the countdown are seen again in the floor below them
  function echo(wi) { const L = [...wi.querySelectorAll('.lx-cd b')]; if (!L.length) return; const set = () => L.forEach(b => { if (b.dataset.n !== b.textContent) b.dataset.n = b.textContent; }); set(); const mo = new MutationObserver(set); L.forEach(b => mo.observe(b, { childList: true, characterData: true, subtree: true })); }

  // an accepted reply: petals fall in the hall. The state is read from the form that the invitation itself fills
  const BOAT = '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 37V17a9 9 0 0 1 18 0v20ZM8 37h24"/><path d="M20 17c.8 4.700 2.400 6.300 7 7-4.600.7-6.200 2.300-7 7-.8-4.700-2.400-6.300-7-7 4.600-.7 6.200-2.300 7-7Z" fill="currentColor" stroke="none"/><path d="M20 3v2"/></svg>';
  function replies(wi, joy) {
    const form = wi.querySelector('#rsvp form'), done = form && form.querySelector('.done'); if (!done) return; let first = true;
    const show = () => { const b = form.querySelector('[data-att="yes"]'), yes = !done.hidden && !!b && b.getAttribute('aria-pressed') === 'true', box = form.querySelector('.mr-boat'); if (!yes) { if (box) box.remove(); return; } if (box) return; const n = document.createElement('p'); n.className = 'mr-boat'; n.setAttribute('role', 'status'); n.innerHTML = BOAT + '<span>المرآة تراكم في تلك الليلة</span>'; done.after(n); if (!first) joy(); };
    show(); first = false; new MutationObserver(show).observe(done, { childList: true, attributes: true, attributeFilter: ['hidden'] });
  }

  // the photos: swipe or use the buttons
  function gallery(wi, dir) {
    wi.querySelectorAll('.mr-gal').forEach(el => {
      const F = [...el.children], nav = el.nextElementSibling, n = F.length, has = nav && nav.matches('.mr-nav'); let i = 0, x0 = null, dx = 0;
      const lay = f => F.forEach((e, j) => { const o = j - i + f, a = Math.min(3, Math.abs(o)); e.style.setProperty('--q', (SC.clamp(o, -1, 1) * -dir).toFixed(3)); e.style.setProperty('--a', Math.min(2.4, a).toFixed(3)); e.style.setProperty('--v', a <= 1.02 ? 'visible' : 'hidden'); e.style.setProperty('--vd', a <= 1.02 ? '0s' : '.9s'); e.style.zIndex = 20 - Math.round(a * 4); });
      const show = k => { i = SC.clamp(k, 0, n - 1); lay(0); F.forEach((e, j) => e.toggleAttribute('aria-hidden', j !== i)); if (has) { nav.children[1].textContent = `${i + 1} / ${n}`; nav.children[dir > 0 ? 2 : 0].disabled = !i; nav.children[dir > 0 ? 0 : 2].disabled = i === n - 1; } };
      if (has) nav.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) show(i - b.dataset.go * dir); }); // in Arabic the next one waits on the left
      el.addEventListener('pointerdown', e => { x0 = e.clientX; dx = 0; el.classList.add('drag'); });
      el.addEventListener('pointermove', e => { if (x0 == null) return; dx = e.clientX - x0; lay(-dx * dir / el.clientWidth); });
      const upp = e => { if (x0 == null) return; x0 = null; el.classList.remove('drag'); if (e.type === 'pointerup' && Math.abs(dx) < 6) return show(i === n - 1 ? 0 : i + 1); show(Math.abs(dx) > 36 ? i + Math.sign(dx) * dir : i); };
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => el.addEventListener(t, upp)); show(0);
    });
  }

  // the «mirrorgate» opening: an ordinary mirror that shows the room as it is. A touch: rings run from the finger, and where they have passed the mirror shows the evening
  const OPEN_CSS = `.op-mirrorgate{--u:min(100vw,50lvh);--mid:50lvh}.op-mirrorgate.mr-far{--u:calc(min(100vw,50lvh)*.92)}.phone .op-mirrorgate,.in-frame .op-mirrorgate{--u:294px;--mid:294px}.phone .op-mirrorgate.mr-far,.in-frame .op-mirrorgate.mr-far{--u:270.5px}.op-mirrorgate .hgl{position:absolute;inset:0;background-position:50% 50%;background-size:auto calc(var(--u)*2.164)}.op-mirrorgate .hgl canvas{position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity .5s}.op-mirrorgate .hgl canvas[data-ready]{opacity:1}
  .op-mirrorgate :is(.names,.mr-hl){z-index:2;opacity:0;transition:opacity 1.2s 3.9s}.op-mirrorgate.go :is(.names,.mr-hl),.op-mirrorgate .now{opacity:1}
  .op-mirrorgate>.to{top:max(6px,calc(var(--mid) - var(--u)*1.080))!important}.op-mirrorgate>.hint{top:min(calc(100svh - 64px),calc(var(--mid) + var(--u)*.72))!important;bottom:auto!important}
  .op-mirrorgate>.to,.op-mirrorgate>.hint{width:max-content;max-width:84%;inset-inline:0;margin-inline:auto;padding:7px 20px;border-radius:99px;background:color-mix(in srgb,var(--pc) 94%,transparent);color:var(--pi)!important}`;
  // u seconds after the touch: the rings carry the evening over the glass, then the eye steps back until the whole room is there
  function openAt(S, u, v, th) { setAt(S, 0, v, th); const e = 1 - E(u, .9, 4.6), c = S.cam; if (e > 0) { const z = c.z; c.z = SC.lerp(z, z * .56, e); c.x = SC.lerp(c.x, c.x * .66, e); c.y = SC.lerp(c.y, 1.95, e); c.sy = SC.lerp(c.sy, -.02, e); c.sx = c.x / c.z / (c.hv * v.asp); S.focus = c.z + 2 * (1 - e); } S.turn = SC.clamp((u - .05) / 2.3, 0, 1); S.blur = .004; }
  const scene = (p, o) => ({
    wait: SC.RM() ? 50 : SC.supported() ? 6400 : 700,
    html: `<div class="hgl"></div><p class="mr-hl"></p><div class="names">${o.nm}</div>`,
    after(d) {
      ensureCss(); if (!document.getElementById('waad-mirrorgate-css')) { const s = document.createElement('style'); s.id = 'waad-mirrorgate-css'; s.textContent = OPEN_CSS; document.head.appendChild(s); }
      const own = o.tpl && o.tpl.st === 'miraat', tpl = own ? o.tpl : window.WaadTemplates.resolve(o.tpl && o.tpl.dark ? 'miraatruby' : 'miraat', [], null), V = vars(tpl), th = W3.theme(tpl); ['--la', '--li', '--hv', '--hs', '--gl2'].forEach(k => d.style.setProperty(k, V[k])); d.style.setProperty('--pc', tpl.p.card); d.style.setProperty('--pi', tpl.p.ink); d.style.setProperty('--fs', `'${tpl.f.s}',serif`);
      const host = d.querySelector('.hgl'), nm = d.querySelector('.names'), hl = d.querySelector('.mr-hl'), pg = d.parentNode && d.parentNode.querySelector('.wi.st-miraat'), a = pg && pg.querySelector('.names'), b = pg && pg.querySelector('.mr-hl'); host.style.backgroundImage = `url(${poster(tpl)})`; far(d, host);
      // the same words as on the page underneath, in the same place, so nothing jumps when the opening goes
      if (a) { nm.innerHTML = a.innerHTML; nm.className = a.className.replace(/\brv\S*/g, ''); if (b) { hl.textContent = b.textContent; hl.className = b.className.replace(/\brv\S*/g, ''); } } else { const ne = nm.querySelector('.nm') || nm, n = textOf(ne).split(/\s*&\s*/).filter(Boolean); nm.textContent = ''; n.forEach((x, i) => { if (i) { const q = document.createElement('i'); q.textContent = '&'; nm.append(q); } nm.append(x); }); const l = n.join('').length; nm.classList.toggle('mr-long', l > 13 && l <= 24); nm.classList.toggle('mr-xlong', l > 24); nm.classList.toggle('mr-xxl', l > 34); }
      if (SC.RM()) [nm, hl].forEach(x => x.classList.add('now')); const hd = pg && pg.querySelector('.st-hero'); th.when = when(hd && hd.dataset.date); let t0 = 0, sc = null, fx = null, at = null; if (!SC.supported()) return; const text = textOf(nm);
      d.addEventListener('pointerdown', e => { const r = host.getBoundingClientRect(); fx = [(e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2]; });
      Promise.all([W3.prepare(th), ready(tpl.f.s, text)]).then(() => { if (!host.isConnected) return; sc = W3.create(host, { theme: th, still: true, letters: () => pic(tpl.f.s, text.split(' & ')), tick(S, now, v) { if (d.classList.contains('go') && !t0) { t0 = now; const c = S.cam, q = fx ? { x: c.x + (fx[0] - c.sx) * c.hv * v.asp * c.z, y: c.y + (fx[1] - c.sy) * c.hv * c.z } : null; at = q && Math.abs(q.x) < W3.MW && q.y > W3.M0 && q.y < W3.MS + W3.MW ? q : { x: 0, y: 2 }; S.touch(at.x, at.y, 1.25); S.at = at; } const u = t0 ? (now - t0) * (d.pace || 1) / 1000 : 0; openAt(S, SC.RM() ? 9 : u, v, th); if (sc && sc.touch) sc.touch(); } }); if (sc.ok) d.classList.add('gl3'); }, () => {});
    }
  });

  window.WaadMiraat = { patch, mount, setAt, openAt, ensureCss, vars, poster, scene };
})();
