/* Waad — «finjan»: for an engagement and for the signing of the marriage. When a delegation asks for a bride, a cup of coffee is set before its elder and he does
   not drink until the answer is given. The pot pours it before the guest; on the way down the page the coffee goes down with him, from black to amber, until two
   rings shine on the ground of the cup: that is the answer. Then the pot comes back and pours again. Nobody reads fortunes here: a custom of welcome, no more.
   Drawn live by finjan-kit.js and finjan3d.js. Straight on the scene, or in brass trays (.boxed). Also the «finjanpour» opening. */
(function () {
  'use strict';
  const SC = window.WaadScene, W3 = window.WaadFinjan3D, E = SC.ease, sm = (a, b, x) => { x = SC.clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const CSS = `
  .wi.wi.st-finjan{overflow:clip;--u:min(100vw,50lvh);--rim:var(--gd);--hl:color-mix(in srgb,var(--gd) 60%,transparent);--glass:color-mix(in srgb,var(--c1) 94%,transparent)}
  .wi.wi.in-frame.st-finjan{--u:294px}
  /* shorter screens: the eye stands a little further back (setAt), so that the line above the crown has room */
  .wi.wi.st-finjan.fj-far{--u:calc(min(100vw,50lvh)*.92)}.wi.wi.in-frame.st-finjan.fj-far{--u:270.5px}
  .st-finjan .fj-stage{position:sticky;top:0;height:100vh;height:100lvh;margin-bottom:-100vh;margin-bottom:-100lvh;z-index:0;overflow:hidden;background:var(--bg) var(--poster) 50% 50%/auto calc(var(--u)*2.164) no-repeat;pointer-events:none}
  /* the still picture behind the live one, for the moment before it is ready and for devices without WebGL */
  .st-finjan .fj-stage canvas{position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity .5s}.st-finjan .fj-stage canvas[data-ready]{opacity:1}
  .wi:not(.in-frame).st-finjan.fj-far .fj-stage{background-image:var(--wide);background-size:cover}
  .st-finjan>:not(.fj-stage,.mus,.wlang){position:relative;z-index:1}
  .wi.wi.st-finjan section{padding:44px 0 30px;background:none}
  .wi.wi.st-finjan h2.sc{font-family:var(--fs);font-weight:700;font-size:clamp(29px,8.6cqi,40px);line-height:1.45}
  /* in cards: lacquer the colour of coffee in the scalloped, chased rim of a brass tray */
  .wi.wi.st-finjan.boxed section:not(.fj-free)>.wrap,.wi.wi.st-finjan.boxed .fj-ev{position:relative;isolation:isolate;box-sizing:border-box;width:calc(100% - 30px);max-width:440px;margin-inline:auto;padding:52px 30px 50px;border:0;border-radius:46px;background:none;filter:drop-shadow(0 18px 18px var(--shade))}
  .wi.wi.st-finjan.boxed section:not(.fj-free)>.wrap:before,.wi.wi.st-finjan.boxed .fj-ev:before{content:"";position:absolute;inset:16px;z-index:-2;pointer-events:none;border-radius:30px;background:radial-gradient(120% 70% at 30% 0,color-mix(in srgb,var(--c1) 88%,#fff) 0,var(--c1) 46%,var(--c2))}
  .wi.wi.st-finjan.boxed section:not(.fj-free)>.wrap:after,.wi.wi.st-finjan.boxed .fj-ev:after{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;border:30px solid transparent;border-image:var(--rimg) 60/30px round}
  .wi.wi.st-finjan.boxed .lx-cd{margin:8px auto}
  .wi.wi.st-finjan.boxed h2.fj-h{position:relative;width:max-content;max-width:88%;box-sizing:border-box;margin:0 auto 26px;padding:8px 40px 13px;border:3px solid var(--gd);border-radius:99px;background:linear-gradient(var(--c1),var(--c2));box-shadow:0 14px 20px -12px var(--shade),inset 0 0 0 4px var(--c1),inset 0 0 0 5px var(--gd2)}
  .wi.wi.st-finjan.boxed section.fj-free>.wrap{padding:0;width:100%;max-width:none;border:0;background:none;box-shadow:none;filter:none}.wi.wi.st-finjan.boxed section.fj-free>.wrap:is(:before,:after){display:none}
  .wi.wi.st-finjan.boxed .fj-ev{margin-top:26px;padding:50px 34px 50px}.st-finjan.boxed .fj-ev h3{font-family:var(--fs);font-weight:700;font-size:clamp(28px,8.2cqi,36px);line-height:1.4;margin:14px 0 6px}.st-finjan.boxed .fj-lamp{margin:0 auto 4px}
  .st-finjan.boxed .fj-ev p{margin:4px 0}.st-finjan.boxed .fj-ev p.m{color:var(--mu);font-size:14.5px}
  /* no cards: the words stand in the room itself, behind them its blurred dark */
  .wi.wi.st-finjan:not(.boxed){--ink:var(--ni)!important;--ac:var(--na)!important;--mu:var(--nm)!important;--card:var(--nc)!important;--soft:var(--ns)!important;color:var(--ni)}
  .wi.wi.st-finjan:not(.boxed) section>.wrap{position:relative;width:100%;max-width:none;box-sizing:border-box;margin:0;padding:72px max(28px,50% - 245px) 80px;border:0;border-radius:0;box-shadow:none;background:none}
  .st-finjan .fj-veil{position:absolute;inset:0;background:var(--vl);opacity:0;z-index:2;pointer-events:none}.st-finjan .fj-veil.fj-flat{-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px)}
  .wi.wi.st-finjan:not(.boxed) :is(section,.fj-end){text-shadow:0 0 12px var(--vl)}.wi.wi.st-finjan:not(.boxed) :is(p.m,.lead,.lx-card p){color:var(--ink)}
  .st-finjan .fj-ic{display:block;width:104px;height:84px;margin:0 auto 12px;color:var(--ac)}.st-finjan .fj-ic svg{display:block;width:100%;height:100%;overflow:visible}.st-finjan .fj-ic .s{stroke-dasharray:1}
  .wi.st-finjan .lx-card{border:0;background:none;box-shadow:none;padding:6px 0 0;margin:0}.wi.st-finjan .lx-card .lx-notch{display:none}
  .wi.wi.st-finjan .lx-pill{background:var(--glass);color:var(--pw)!important;text-shadow:none}.wi.wi.st-finjan .lx-card:has(>.lx-pill){margin-top:30px;padding-top:38px}
  .wi.wi.st-finjan .b{border-radius:99px}
  /* hero and closing. All lengths follow the picture (--u): the words stand on the dark back of the room, the cup under them */
  .wi.wi.st-finjan .st-hero,.wi.wi.st-finjan .fj-end{position:relative;height:100svh;min-height:100svh;display:block;padding:0!important;box-sizing:border-box;background:none;text-align:center;touch-action:pan-y;--mid:50lvh}
  .wi.in-frame.in-frame.st-finjan .st-hero{min-height:590px;height:590px;--mid:294px}.wi.in-frame.in-frame.st-finjan .fj-end{--mid:294px}
  .wi.wi.st-finjan .st-hero .lx-to{position:absolute;top:max(6px,calc(var(--mid) - var(--u)*1.080));inset-inline:0;width:max-content;max-width:min(66cqi,360px);margin:0 auto;padding:2px 18px 4px;border:0;border-radius:99px;background:var(--glass);box-shadow:none;color:var(--pw)!important;font-size:15px;text-shadow:none}
  .st-finjan :is(.fj-hl,.names,.fj-dt),.wi.st-finjan .fj-end :is(.sc,.nm,.fj-at),.op-finjanpour .fj-hl,.op-finjanpour .names{position:absolute;left:50%;translate:-50% -50%;margin:0;box-sizing:border-box;text-align:center}
  .st-finjan .fj-hl,.op-finjanpour .fj-hl{top:calc(var(--mid) - var(--u)*.835);width:calc(var(--u)*.90);font-family:var(--fs);font-weight:700;font-size:max(12.5px,calc(var(--u)*.056));line-height:1.5;text-wrap:balance;color:var(--li)!important;text-shadow:0 0 10px var(--hv),0 0 4px var(--hv)!important}.st-finjan .fj-hl.fj-long{font-size:max(12px,calc(var(--u)*.047))}
  .st-finjan .names,.wi.st-finjan .fj-end .nm,.op-finjanpour .names{top:calc(var(--mid) - var(--u)*.655);width:calc(var(--u)*.96);font-family:var(--fs);font-weight:700;font-size:calc(var(--u)*.142);line-height:1.3;color:var(--la)!important;text-shadow:0 2px 16px var(--hs),0 0 5px var(--hs),0 1px 2px var(--hs)!important;transition:none}
  .st-finjan .names.fj-long,.op-finjanpour .names.fj-long{font-size:calc(var(--u)*.104)}.st-finjan .names.fj-xlong,.op-finjanpour .names.fj-xlong{font-size:calc(var(--u)*.074)}.st-finjan .names.fj-xxl,.op-finjanpour .names.fj-xxl{font-size:calc(var(--u)*.054);line-height:1.25}.wi.wi.st-finjan .fj-end .nm.fj-xxl{font-size:calc(var(--u)*.052);line-height:1.25}
  .wi.wi.st-finjan .names i,.op-finjanpour .names i{display:inline-block;font-style:normal;font-size:.62em;color:var(--gl2);padding:0 .18em}
  .st-finjan .fj-dt,.wi.st-finjan .fj-end .fj-at{top:calc(var(--mid) - var(--u)*.462);width:calc(var(--u)*.92);font-family:var(--fb);font-size:max(14px,calc(var(--u)*.041));line-height:1.55;text-wrap:balance;color:var(--ls)!important;text-shadow:0 0 12px var(--hs),0 0 4px var(--hs),0 1px 2px var(--hs)!important}.st-finjan .fj-dt b{font-weight:500}
  .st-finjan :is(.fj-dt,.names,.fj-end .sc,.fj-end .nm,.fj-end .fj-at):before{content:"";position:absolute;inset:-26px -2%;z-index:-1;background:radial-gradient(closest-side,var(--hs) 34%,transparent);opacity:var(--ho)}
  .wi.st-finjan .fj-end .sc{top:calc(var(--mid) - var(--u)*.850);width:calc(var(--u)*.86);font-family:var(--fs);font-weight:700;font-size:max(20px,calc(var(--u)*.064));line-height:1.6;text-wrap:balance;color:var(--la)!important;text-shadow:0 0 12px var(--hs),0 0 4px var(--hs)!important}
  .wi.st-finjan .fj-end .nm{top:calc(var(--mid) - var(--u)*.655);font-size:calc(var(--u)*.120)}.wi.st-finjan .fj-end .nm.fj-long{font-size:calc(var(--u)*.094)}.wi.st-finjan .fj-end .nm.fj-xlong{font-size:calc(var(--u)*.068)}
  .wi.wi.st-finjan :is(.fj-tap,.fj-end .by){background:var(--glass);border-radius:99px;color:var(--pw)!important;text-shadow:none!important}.wi.wi.st-finjan .fj-end .by{padding:3px 14px 5px}
  .st-finjan .fj-tap{position:absolute;top:min(calc(100svh - 50px),calc(var(--mid) + var(--u)*.945));left:50%;translate:-50% 0;display:flex;align-items:center;gap:8px;width:max-content;min-height:44px;margin:0;padding:3px 18px 6px;border:0;font:500 14.5px/1.5 var(--fb);cursor:pointer;-webkit-tap-highlight-color:transparent}.st-finjan .fj-tap:focus-visible{outline:3px solid var(--la);outline-offset:2px}
  .wi.in-frame.st-finjan .fj-tap{top:545px}.st-finjan .fj-tap svg{width:19px;height:19px;flex:none}
  /* the opening has just shown these two in the same place */
  .wi.wi.st-finjan .st-hero :is(.fj-hl,.names).rv{opacity:1;transform:none;filter:none;transition:none}
  .wi.wi.st-finjan.fj-still .fj-end .sc{width:max-content;max-width:86%;padding:6px 22px 12px;border-radius:26px;background:rgba(36,18,8,.80);color:#FFF1DB!important;text-shadow:none!important}.st-finjan.fj-still .fj-end .sc:before{content:none}
  .wi.wi.st-finjan .phone-big{white-space:nowrap;display:inline-flex;align-items:center;justify-content:center;min-height:46px;box-sizing:border-box;font-size:clamp(20px,6.6cqi,30px)}
  .st-finjan .fj-gap{height:calc(165svh*var(--gp,1));touch-action:pan-y}.wi.in-frame.st-finjan .fj-gap{height:calc(960px*var(--gp,1))}
  .st-finjan .fj-line{position:sticky;top:calc(13svh);margin:0 auto;width:max-content;max-width:84%;padding:0 18px;text-align:center;font-family:var(--fs);font-weight:700;font-size:clamp(25px,7.6cqi,40px);line-height:1.6;color:var(--la);text-shadow:0 2px 14px var(--hs),0 0 5px var(--hs),0 1px 2px var(--hs);opacity:var(--o,0)}
  .st-finjan .fj-line:before{content:"";position:absolute;inset:-22px -34px;z-index:-1;background:radial-gradient(closest-side,var(--hs) 46%,transparent);opacity:.82}
  .st-finjan .fj-gap{position:relative}
  /* a photo: a frame of walnut set with mother of pearl */
  .st-finjan .fj-ph{position:relative;width:min(100%,290px);margin:6px auto 30px;padding:0;box-sizing:border-box;border:22px solid transparent;border-image:var(--pearl) 44/22px round;background:none;box-shadow:0 22px 30px -14px var(--shade)}
  .st-finjan .fj-ph img{display:block;width:100%;aspect-ratio:4/5;object-fit:cover;object-position:50% 30%;box-shadow:0 0 0 1px var(--gd2)}
  .st-finjan .fj-band{width:calc(100% - 44px);max-width:470px;margin:0 auto}.st-finjan .fj-band .fj-ph{margin:44px auto 0}
  /* countdown: four cups from above, the number lies on the coffee; every change sends a ring over it */
  .wi.wi.st-finjan .lx-cd{display:grid;grid-template-columns:repeat(3,1fr);gap:16px 10px;max-width:330px;margin:14px auto 0;padding:0;border:0;background:none;box-shadow:none}.wi.wi.st-finjan .lx-cd em{display:none}
  .wi.wi.st-finjan .lx-cd div{position:relative;isolation:isolate;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:9px;max-width:none;min-width:0;padding:0;border:0;background:none;box-shadow:none;-webkit-mask:none}
  .wi.wi.st-finjan .lx-cd b.tk{animation:none} /* the cup must not fly in every second */
  .wi.wi.st-finjan .lx-cd b{--s:96px;position:relative;display:grid;place-items:center;width:var(--s);height:var(--s);box-sizing:border-box;padding:0 0 2px;overflow:hidden;border:0;border-radius:50%;font-family:var(--fb);font-weight:700;font-size:28px;line-height:1.15;color:var(--cn);text-align:center;text-shadow:0 1px 2px rgba(0,0,0,.6)!important;font-variant-numeric:tabular-nums;background:var(--cup);box-shadow:0 14px 16px -8px var(--shade),inset 0 -2px 3px rgba(60,30,8,.35)}
  .wi.wi.st-finjan .lx-cd b:before{content:"";position:absolute;inset:0;border-radius:50%;background:radial-gradient(closest-side at 50% 50%,transparent 60%,rgba(255,224,180,.0) 61%),linear-gradient(128deg,rgba(214,228,255,.42),transparent 34%);-webkit-mask:radial-gradient(closest-side,#000 64%,transparent 66%);mask:radial-gradient(closest-side,#000 64%,transparent 66%)}
  .wi.wi.st-finjan .lx-cd b:after{content:"";position:absolute;left:50%;top:50%;width:66%;height:66%;margin:-33% 0 0 -33%;border-radius:50%;box-shadow:inset 0 0 0 1.5px rgba(255,214,160,.7),inset 0 0 0 4px rgba(20,8,2,.35);opacity:0;pointer-events:none}
  .wi.wi.st-finjan .lx-cd span{font-size:14.5px;color:var(--ink)}
  .wi.wi.st-finjan .lx-cd div:first-child{grid-column:1/-1;margin:0 auto;gap:11px}.wi.wi.st-finjan .lx-cd div:first-child b{--s:212px;font-size:66px}.wi.wi.st-finjan .lx-cd div:first-child span{font-size:17px}
  .wi.wi.wi.st-finjan .lx-cd div:not(:first-child) b{font-size:28px!important}
  /* the events: the day of the month on the coffee of a small cup */
  .st-finjan .fj-lamp{position:relative;display:grid;place-items:center;width:84px;height:84px;box-sizing:border-box;border-radius:50%;background:var(--cup);box-shadow:0 12px 14px -8px var(--shade),inset 0 -2px 3px rgba(60,30,8,.35);font:700 25px/1 var(--fb);color:var(--cn);font-style:normal;font-variant-numeric:lining-nums;text-shadow:0 1px 2px rgba(0,0,0,.6)}
  .st-finjan .fj-ev .fj-note{margin:0 0 2px;color:var(--ac);font-size:14.5px;font-weight:500}
  .wi.wi.st-finjan:not(.boxed) .fj-ev{position:relative;display:grid;grid-template-columns:auto minmax(0,1fr);gap:0 24px;width:100%;max-width:430px;box-sizing:border-box;margin:0 auto;padding:0 0 46px;text-align:start}.st-finjan:not(.boxed) .fj-ev>:not(.fj-lamp){grid-column:2}.st-finjan:not(.boxed) .fj-lamp{grid-row:1/span 9}
  .st-finjan:not(.boxed) .fj-ev h3{font-family:var(--fs);font-weight:700;font-size:clamp(28px,8.2cqi,38px);line-height:1.4;margin:0 0 4px}
  .st-finjan .fj-ev>.sti{display:none}
  .st-finjan:not(.boxed) .fj-ev p{margin:3px 0}.wi.wi.st-finjan:not(.boxed) .fj-ev p+div{justify-content:flex-start}.st-finjan:not(.boxed) .fj-ev p.m{color:var(--mu);font-size:14.5px}
  .st-finjan .fj-gal{position:relative;width:min(74cqi,310px);aspect-ratio:4/5;margin:34px auto 40px;overflow:visible;touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none;clip-path:inset(-24px -24px -50px)}
  .st-finjan .fj-gal:before{content:"";position:absolute;inset:-20px;z-index:-1;border:22px solid transparent;border-image:var(--pearl) 44/22px round;box-shadow:0 22px 30px -16px var(--shade)}
  .st-finjan .fj-gal figure{position:absolute;inset:0;margin:0;clip-path:inset(0);transform:translateX(calc(var(--q)*0%));opacity:calc(1 - min(1,var(--a)));visibility:var(--v);transition:opacity .8s,visibility 0s var(--vd,0s);pointer-events:none}
  .st-finjan .fj-gal.drag figure{transition:none}
  .st-finjan .fj-gal img{display:block;width:100%;height:100%;object-fit:cover;pointer-events:none}
  .st-finjan .fj-nav{position:relative;display:flex;justify-content:center;align-items:center;gap:14px;direction:ltr;z-index:30}
  .st-finjan .fj-nav button{width:48px;height:48px;border:1px solid var(--hl);border-radius:50%;background:var(--card);color:var(--ink);cursor:pointer;display:grid;place-items:center}
  .st-finjan .fj-nav button[disabled]{opacity:.4;cursor:default}
  .st-finjan .fj-nav svg{width:20px;height:20px}.st-finjan .fj-nav span{min-width:64px;text-align:center;color:var(--ink);font-size:15px}
  /* closing */
  .wi.wi.st-finjan .fj-end{margin-top:calc(118svh*var(--gp,1))}
  .wi.in-frame.in-frame.st-finjan .fj-end{min-height:588px;margin-top:calc(640px*var(--gp,1))}
  .wi.st-finjan .fj-end .wrap{padding:0;position:static}
  .wi.st-finjan .fj-end .by{position:absolute;top:min(calc(100svh - 38px),calc(var(--mid) + var(--u)*.965));left:50%;translate:-50% 0;width:max-content;margin:0;font-size:13px}.wi.st-finjan .fj-end .by a{color:inherit}
  .wi.in-frame.st-finjan .fj-end .by{top:554px}
  @media(prefers-reduced-motion:no-preference){.st-finjan .fj-tap svg{animation:fjTap 3.4s ease-in-out infinite}
    .wi.wi.st-finjan .fj-ic.rv{opacity:1;transform:none}.st-finjan .fj-ic .s{transition:stroke-dashoffset 1.6s cubic-bezier(.5,.1,.3,1) .15s}.st-finjan .fj-ic.rv:not(.rv-in) .s{stroke-dashoffset:1}.st-finjan .fj-ic .h{transition:opacity .9s 1.1s}.st-finjan .fj-ic.rv:not(.rv-in) .h{opacity:0}
    .wi.wi.st-finjan .lx-cd b.on:after{animation:fjRing 1.5s cubic-bezier(.2,.6,.4,1)}}
  @media(prefers-reduced-motion:reduce){.st-finjan .fj-gal figure{transition:none}}
  @keyframes fjTap{50%{transform:translateY(-3px)}}
  @keyframes fjRing{0%{transform:scale(.10);opacity:0}18%{opacity:.9}100%{transform:scale(1);opacity:0}}
  .wi.wi.st-finjan #rsvp form{width:100%;box-sizing:border-box}
  .wi.wi.st-finjan #rsvp form :is(button,input,select),.wi.wi.st-finjan .wf :is(button,input){min-height:46px}.st-finjan .fj-boat{display:flex;align-items:center;justify-content:center;gap:10px;margin:14px 0 0;color:var(--ac);font-size:15.5px}.st-finjan .fj-boat svg{width:30px;height:30px;flex:none}
  @media(orientation:landscape) and (max-height:520px){.wi.wi.wi.st-finjan:not(.in-frame) :is(.fj-tap,.lx-to){display:none}}
  @container (min-width:1000px){
    W.st-finjan .lx-to{font-size:17px}
    W.st-finjan:not(.boxed) section[data-s]>.wrap{max-width:900px;padding-inline:80px;margin-inline:auto}
    W.st-finjan .lx-cd{max-width:340px}
    W.st-finjan [data-s=rsvp] .lx-card{padding:0}
    W.st-finjan:not(.boxed) [data-s=letter]>.wrap:has(.fj-ph){display:grid;grid-template-columns:320px minmax(0,1fr);gap:0 54px;align-items:center}W.st-finjan:not(.boxed) [data-s=letter]>.wrap:has(.fj-ph)>.fj-ic,W.st-finjan [data-s=faq]>.wrap>.fj-ic{grid-column:1/-1}W.st-finjan:not(.boxed) .fj-ph{margin:34px 0 0}W.st-finjan .fj-band{max-width:470px}
    W.st-finjan.boxed section:not(.fj-free)>.wrap{max-width:820px;padding:74px 92px 70px}
    W.st-finjan.boxed [data-s=letter]>.wrap:has(.fj-ph){max-width:980px;display:grid;grid-template-columns:320px 1fr;gap:0 58px;align-items:center}
    W.st-finjan.boxed [data-s=events]>.wrap{max-width:1000px;align-items:stretch;padding:0;margin-inline:auto}W.st-finjan.boxed [data-s=events]>.wrap>.fj-h{flex:0 0 auto;margin-inline:30%}
    W.st-finjan.boxed [data-s=events]>.wrap>.fj-ev{flex:0 1 calc(50% - 26px);max-width:450px;min-width:0;margin-inline:0}
    W.st-finjan .fj-gal{width:320px}
  }`.replace(/\bW(?=\.)/g, '.wi.wi.wi');
  let done = false;
  function ensureCss() { if (done) return; done = true; const s = document.createElement('style'); s.id = 'waad-finjan-css'; s.textContent = CSS; document.head.appendChild(s); }
  const poster = (tpl, small) => `img/art/finjan${tpl.va ? '-' + tpl.va : ''}${small ? '-t' : ''}.webp`;
  const uri = (w, h, s) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${s}</svg>`)}")`;
  // the rim of the tray: 180 a side, corners of 60, one scallop to a tile. An outer lip, a wall in shadow, a chased cord inside
  const RIM = m => { const P = (o, w) => { let d = ''; const e = (x0, y0, x1, y1, nx, ny) => { d += `Q${(x0 + x1) / 2 + nx * w} ${(y0 + y1) / 2 + ny * w} ${x1} ${y1}`; }, a = o, b = 180 - o, L = [[60, a], [120, a], [b, 60], [b, 120], [120, b], [60, b], [a, 120], [a, 60]]; d = `M${L[0]}`; e(...L[0], ...L[1], 0, -1); d += `Q${152} ${a - w * .3} ${b - 21 + o * .2} ${a + 21 - o * .2}Q${b + w * .3} 28 ${L[2]}`; e(...L[2], ...L[3], 1, 0); d += `Q${b + w * .3} 152 ${b - 21 + o * .2} ${b - 21 + o * .2}Q152 ${b + w * .3} ${L[4]}`; e(...L[4], ...L[5], 0, 1); d += `Q28 ${b + w * .3} ${a + 21 - o * .2} ${b - 21 + o * .2}Q${a - w * .3} 152 ${L[6]}`; e(...L[6], ...L[7], -1, 0); d += `Q${a - w * .3} 28 ${a + 21 - o * .2} ${a + 21 - o * .2}Q28 ${a - w * .3} ${L[0]}Z`; return d; };
    return uri(180, 180, `<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='${m[0]}'/><stop offset='.3' stop-color='${m[1]}'/><stop offset='.62' stop-color='${m[2]}'/><stop offset='.82' stop-color='${m[1]}'/><stop offset='1' stop-color='${m[0]}'/></linearGradient></defs><path fill-rule='evenodd' d='${P(9, 12)} ${P(44, 0)}' fill='${m[2]}'/><path d='${P(9, 12)}' fill='none' stroke='url(#g)' stroke-width='9'/><path d='${P(9, 12)}' fill='none' stroke='${m[0]}' stroke-width='1.4' opacity='.85'/><path d='${P(20, 8)}' fill='none' stroke='${m[3]}' stroke-width='6' opacity='.55'/><path d='${P(30, 4)}' fill='none' stroke='url(#g)' stroke-width='11'/><path d='${P(30, 4)}' fill='none' stroke='${m[3]}' stroke-width='5' stroke-dasharray='2.5 5' opacity='.55'/><path d='${P(40, 0)}' fill='none' stroke='url(#g)' stroke-width='7'/><path d='${P(44, 0)}' fill='none' stroke='${m[3]}' stroke-width='1.6' opacity='.8'/>`); };
  // walnut with mother of pearl: lozenges between two threads of brass; the pearl changes its colour from piece to piece
  const PEARL = (w, m) => { const T = (x, y, c) => `<path d='M${x} ${y - 13}L${x + 9} ${y}L${x} ${y + 13}L${x - 9} ${y}Z' fill='${c}' stroke='${w[2]}' stroke-width='1'/><path d='M${x} ${y - 13}L${x + 9} ${y}L${x} ${y}Z' fill='#fff' opacity='.35'/>`, C = ['#F3EEE4', '#DCE9E4', '#F2DFE0', '#E3E2F0', '#F6F1DC'], side = [11, 33, 55, 77].map((d, i) => T(0, 0, C[i % 5]).replace(/d='/g, `transform='translate(${44 + d} 22)' d='`) + `<path transform='translate(${44 + d + 11} 22)' d='M0-6L4 0L0 6L-4 0Z' fill='${m[1]}'/>`).join('');
    return uri(176, 176, `<defs><linearGradient id='w' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='${w[0]}'/><stop offset='.5' stop-color='${w[1]}'/><stop offset='1' stop-color='${w[0]}'/></linearGradient></defs><path fill-rule='evenodd' d='M0 0H176V176H0ZM44 44V132H132V44Z' fill='url(#w)'/><g>${side}</g><g transform='rotate(90 88 88)'>${side}</g><g transform='rotate(180 88 88)'>${side}</g><g transform='rotate(270 88 88)'>${side}</g>${[[22, 22], [154, 22], [154, 154], [22, 154]].map(([x, y]) => `<g transform='translate(${x} ${y})'><circle r='14' fill='${w[2]}'/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a, i) => `<path transform='rotate(${a})' d='M0-14L4.4-5L0 0L-4.400-5Z' fill='${C[i % 5]}'/>`).join('')}</g>`).join('')}<path d='M3 3H173V173H3ZM42 42V134H134V42Z' fill='none' stroke='${m[1]}' stroke-width='2'/>`); };
  function vars(tpl) {
    const L = tpl.lux || {}, m = L.metal4 || ['#FBE3A8', '#D2A24A', '#8F5F22', '#54330F'], w = L.wood3 || ['#4A2A18', '#6A3F26', '#23120A'], cp = L.china3 || ['#FFFDF7', '#E9DECB', '#C9B79C'];
    return { '--poster': `url(${poster(tpl)})`, '--wide': `url(${poster(tpl).replace('.webp', '-w.webp')})`, '--rimg': RIM(m), '--pearl': PEARL(w, m), '--gd': m[1], '--gd2': m[3], '--c1': L.c1 || tpl.p.card, '--c2': L.c2 || tpl.p.soft, '--c3': L.c3 || tpl.p.soft, '--pw': tpl.p.ink, '--cn': '#FFE9C9',
      // a cup from above: coffee, the light band where it climbs the wall, china in the shadow of the window's side, the golden lip
      '--cup': `radial-gradient(closest-side,transparent 65%,#A8531A 66%,#C98A45 68.500%,transparent 70%),radial-gradient(closest-side at 46% 44%,#3A1A0A,#1C0B04 70%,transparent 71%),radial-gradient(closest-side,#1C0B04 67%,${cp[2]} 69%,${cp[1]} 78%,${cp[0]} 90%,transparent 91%),conic-gradient(from 300deg,${m[0]},${m[1]},${m[2]},${m[1]},${m[0]},${m[1]},${m[2]},${m[1]},${m[0]})`,
      '--li': L.li || '#F6D9A6', '--hv': L.hv || 'rgba(24,10,4,.86)', '--la': L.la || '#FFF0D6', '--ls': L.ls || '#FFE6C4', '--hs': L.hs || 'rgba(24,10,4,.86)', '--ho': '.42', '--gl2': L.gl2 || m[0], '--shade': 'rgba(12,5,1,.66)', '--vl': L.veil || '#1D0E07', '--ni': L.ni || '#FFF1DB', '--na': L.na || '#F0C078', '--nm': L.nmu || '#E2C8A8', '--nc': L.nc || '#331B0F', '--ns': L.ns || '#452616' };
  }
  // a cup; its vapour closes into two rings
  const emblem = `<i class="fj-ic" data-rv aria-hidden="true"><svg viewBox="0 0 104 84" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path class="s" pathLength="1" d="M32 47c.6 13 5 24 11 30h18c6-6 10.400-17 11-30"/><path class="s" pathLength="1" d="M32 47a20 5 0 1 0 40 0a20 5 0 1 0-40 0M24 82c8 2 48 2 56 0"/><path class="s" pathLength="1" d="M37 51.500a17 3.200 0 0 0 30 0"/><circle class="h" cx="46.500" cy="21" r="10.500"/><circle class="h" cx="58.500" cy="23" r="9.500"/><path class="h" d="M60.500 9.500l3-4 3.600 3.600-3 3.900Z" fill="currentColor"/><path class="h" d="M50 40c-3-3 2-5 0-8M58 41c3-3-1-5 1-7" opacity=".7"/><path class="h" d="M39 60c4 4 22 4 26 0M41 66c4 3 18 3 22 0" opacity=".5"/></svg></i>`;

  function patch(S, c) {
    const { tpl, d, g, esc, nl, fmt, NM, events, photos, cover, T, h } = c;
    if (tpl.st !== 'finjan') return;
    ensureCss();
    const { nwords, evBtns, pair, day, where } = h;
    const print = (src, alt) => `<div class="fj-ph" data-rv><img src="${esc(src)}" alt="${alt}" loading="lazy"></div>`;
    const ar = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;
    Object.keys(S).forEach(n => { if (typeof S[n] === 'string' && !/hero|letter|events|band|story|gallery|closing/.test(n)) S[n] = S[n].replace('<div class="wrap">', `<div class="wrap">${emblem}`); });
    if (S.countdown) S.countdown = S.countdown.replace('العدّ التنازلي<', 'ما بقي على يومنا<');
    const last = events.slice().sort((a, b) => String(a.date || '').localeCompare(String(b.date || ''))).pop() || {}, lt = last.date ? fmt(last.date, last.time, d.months) : null;
    const len = String(d.bride || '').length + (pair ? String(d.groom || '').length : 0), size = len > 34 ? ' fj-xlong fj-xxl' : len > 24 ? ' fj-xlong' : len > 13 ? ' fj-long' : '', hl = d.headline || 'ندعوكم لحضور حفل خطوبتنا';
    S.hero = `<header class="lx-hero st-hero" data-pair="${pair ? 1 : 0}" data-date="${esc(String(last.date || ''))}">${g ? `<div class="lx-to" data-rv>إلى ${esc(g.name)}</div>` : ''}<p class="fj-hl${hl.length > 34 ? ' fj-long' : ''}" data-rv>${esc(hl)}</p>
      <div class="names${size}" data-rv role="heading" aria-level="1">${nwords(d, NM, esc, pair ? '&amp;' : '')}</div>${day ? `<p class="fj-dt" data-rv="2"><b>${esc(day.day)}، ${esc(day.greg)}</b>${where ? `<br>${esc(where)}` : ''}</p>` : ''}<button class="fj-tap" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5.500 10c.3 5 2 8.500 4 10.500h5c2-2 3.700-5.500 4-10.500ZM5.500 10a6.500 1.800 0 0 1 13 0"/><path d="M10 5.500c-1.200-1.300.8-2 0-3.500M14 5.500c1.200-1.300-.8-2 0-3.500"/></svg><span>المسوا القهوة</span></button></header>`;
    S.letter = `<section><div class="wrap">${emblem}${cover ? print(cover, pair ? 'صورة العروسين' : 'صورة') : ''}<div><h2 class="sc" data-rv>${T('letter', esc(d.greeting || 'أحبّاءنا الأعزاء'))}</h2>${d.hosts || d.intro ? `<p class="lead" data-rv="1">${esc(d.hosts || '')} ${esc(d.intro || '')}</p>` : ''}${d.welcome ? `<p class="lead" data-rv="2" data-read>${nl(d.welcome)}</p>` : ''}</div></div></section>`;
    if (events.length) S.events = `<section class="fj-free"><div class="wrap"><h2 class="sc fj-h" data-rv>${T('events', 'المناسبات')}</h2>${events.map((e, i) => { const x = fmt(e.date, e.time, d.months); return `<article class="fj-ev" data-rv="${i % 2}">${e.date ? `<i class="fj-lamp" aria-hidden="true">${+String(e.date).slice(8, 10)}</i>` : ''}<h3>${esc(e.name)}</h3><p>${esc(x.day)}، ${esc(x.greg)}</p><p class="m">${esc(x.hijri)}</p><p>الساعة ${esc(x.time)}</p><p><b>${esc(e.venue)}</b></p>${e.address ? `<p class="m">${esc(e.address)}</p>` : ''}${evBtns(e)}</article>`; }).join('')}</div></section>`;
    const verse = d.showVerse && d.verse;
    S.band1 = verse ? `<section><div class="wrap">${emblem}<p class="lead" data-rv style="font-family:'Amiri',serif;margin:0 auto">﴿ ${esc(d.verse)} ﴾</p></div></section>` : photos[1] ? `<section class="fj-free"><div class="fj-band">${print(photos[1], 'صورة')}</div></section>` : '';
    S.band2 = '';
    if (d.story) S.story = `<section><div class="wrap">${emblem}<h2 class="sc" data-rv>${T('story', 'ومن هنا تبدأ حكايتنا')}</h2><p class="lead" data-read>${esc(d.story).replace(/\n/g, '<br>')}</p></div></section>`;
    const gp = photos.slice(verse ? 1 : 2), N = gp.length;
    S.gallery = N ? `<section><div class="wrap fj-pan">${emblem}<h2 class="sc" data-rv>${T('gallery', 'من قصتنا')}</h2><div class="fj-gal" role="group" aria-label="صور">${gp.map((u, i) => `<figure style="--q:${i ? 1 : 0};z-index:${i + 1}"${i ? ' aria-hidden="true"' : ''}><img src="${esc(u)}" alt="صورة ${i + 1}" loading="lazy" draggable="false"></figure>`).join('')}</div>${N > 1 ? `<div class="fj-nav"><button type="button" data-go="-1" aria-label="السابق">${ar('M15 5l-7 7 7 7')}</button><span aria-live="polite" dir="ltr">1 / ${N}</span><button type="button" data-go="1" aria-label="التالي">${ar('M9 5l7 7-7 7')}</button></div>` : ''}</div></section>` : '';
    S.closing = `<footer class="lx-close fj-end"><div class="wrap"><p class="sc" data-rv>${esc(d.closing || 'دامت أفراحكم')}</p><p class="nm${size}" data-rv="1">${NM(d, ' و', esc)}</p>${lt ? `<p class="fj-at" data-rv="2">${esc(lt.day)}، ${esc(lt.greg)}<br><span>الساعة ${esc(lt.time)}</span></p>` : ''}</div><p class="by">صُنعت بحب مع <b>وعد</b></p></footer>`;
    // the open stretches: the coffee goes down to the rings, then the pot fills it again. A missing section hands its place on
    const LN = { 2: ['وُضع الفنجان، والجواب في قاعه', 'والجواب: نعم'], 3: ['فلتُشرب القهوة'] };
    const gap = (keys, n) => { const k = keys.find(k => typeof S[k] === 'string' && S[k]); if (k) S[k] = S[k].replace(/^<(section|footer)([^>]*)>/, (m, t, a) => `<div class="fj-gap" data-sea="${n}" >${LN[n].map((x, i) => `<p class="fj-line" data-l="${i}">${x}</p>`).join('')}</div>${m}`); };
    gap(['band1', 'story', 'gallery', 'wishes', 'rsvp', 'closing'], 3); gap(['letter', 'countdown', 'events', 'timeline', 'band1', 'story', 'gallery', 'rsvp', 'closing'], 2);
  }

  // the way of the eye, [place of the story, pose] in units of 10 cm: 0 the full cup before the pot, 2 straight down to the ground of the cup, 3 the pot over it, 4 the whole tray.
  // near: how much of the depth of the picture stays sharp. A wide screen stands a little nearer
  const WAY = v => { const w = SC.clamp((v.asp - .50) / .9, 0, 1), k = 1 - .10 * w; return [
    [0, { x: 0, y: 1.62, z: 2.95 * k, yaw: 0, pitch: -.36, sx: 0, sy: -.42, fo: 3.0 }], [.55, { x: .06, y: 1.92, z: 2.05, yaw: .02, pitch: -.70, sx: 0, sy: -.22, fo: 2.4 }], [1.2, { x: .12, y: 1.90, z: 1.05, yaw: .06, pitch: -1.02, sx: 0, sy: -.10, fo: 1.65 }], [2, { x: .05, y: 1.72, z: .52, yaw: .10, pitch: -1.22, sx: 0, sy: -.12, fo: 1.45 }],
    [2.4, { x: -.30, y: 2.10, z: 2.1, yaw: -.10, pitch: -.62, sx: 0, sy: -.12, fo: 2.6 }], [3, { x: -.55, y: 1.95, z: 3.7, yaw: -.15, pitch: -.26, sx: 0, sy: -.22, fo: 3.8 }], [3.5, { x: 2.3, y: 4.0, z: 3.5, yaw: .60, pitch: -.72, sx: 0, sy: -.20, fo: 5.4 }], [4, { x: 3.5, y: 6.3, z: 0, yaw: 1.571, pitch: -1.06, sx: 0, sy: -.40, fo: 6.9 }]]; };
  // a smooth line through the poses, never past them
  function along(L, s) {
    let i = 0; while (i < L.length - 2 && s > L[i + 1][0]) i++; const n = L.length - 1, A = L[i], B = L[i + 1], h = B[0] - A[0], t = SC.clamp((s - A[0]) / h, 0, 1), o = {}, Z = i > 0 ? L[i - 1] : null, Y = i + 1 < n ? L[i + 2] : null, t2 = t * t, t3 = t2 * t;
    for (const k in A[1]) { const p = A[1][k], q = B[1][k], d = (q - p) / h, f = e => e * d <= 0 ? 0 : Math.sign(d) * Math.min(Math.abs(d + e) / 2, 3 * Math.abs(d), 3 * Math.abs(e)), M0 = Z ? f((p - Z[1][k]) / (A[0] - Z[0])) : 0, M1 = Y ? f((Y[1][k] - q) / (Y[0] - B[0])) : 0; o[k] = (2 * t3 - 3 * t2 + 1) * p + (t3 - 2 * t2 + t) * h * M0 + (3 * t2 - 2 * t3) * q + (t3 - t2) * h * M1; } return o;
  }
  // FAR: from this shape of the screen on the eye stands further back, and the words are set for it (.fj-far)
  const FAR = .47, far = (el, box) => { const f = () => { if (box.clientHeight) el.classList.toggle('fj-far', box.clientWidth / box.clientHeight >= FAR); }; f(); if (window.ResizeObserver) new ResizeObserver(f).observe(box); };
  // the picture is composed for a width of half its height: a taller screen sees more table and wall, a wider one more of the room.
  // the coffee follows the place in the story, up and down: full, then drunk to the rings, then poured again
  const lens = v => (v.asp < .5 ? .268 / v.asp : .536) * (1 - .12 * SC.clamp((v.asp - .50) / .9, 0, 1));
  function setAt(S, s, v) {
    const p = along(WAY(v), s), hv = lens(v); S.cam = { x: p.x, y: p.y, z: p.z, yaw: p.yaw, pitch: p.pitch, hv, sx: p.sx, sy: p.sy }; S.focus = p.fo; S.blur = .008;
    S.tilt = sm(2.35, 2.68, s) * (1 - sm(3.32, 3.6, s)); const f = SC.clamp((s - 2.68) / .56, 0, 1); S.level = s < 2.3 ? 1 - .97 * sm(.35, 1.86, s) : .03 + .97 * f; const T = S.fall || .9; S.flow = s > 2.62 && s < 3.30 ? [T * sm(3.22, 3.30, s), T * sm(2.62, 2.70, s)] : null; S.steam = .25 + .75 * S.level;
  }
  const fontOf = wi => (getComputedStyle(wi).getPropertyValue('--fs') || '').split(',')[0].replace(/["']/g, '').trim() || 'Aref Ruqaa';
  const ready = (font, text) => Promise.race([Promise.all([document.fonts.load(`40px "${font}"`, text || 'وعد'), document.fonts.load('600 40px "Cormorant Garamond"', '&'), document.fonts.load('500 40px "Tajawal"', 'وعد')]), new Promise(r => setTimeout(r, 1800))]).catch(() => {});
  const textOf = e => (e ? e.textContent : '').replace(/\s+/g, ' ').replace(/ ?& ?/, ' & ').trim();
  // the two names go round the tray
  const names2 = t => t.split(' & ').join(' و');
  function mount(wi, frame, tpl, scroller) {
    if (tpl.st !== 'finjan') return;
    Object.entries(vars(tpl)).forEach(([k, v]) => wi.style.setProperty(k, v));
    const stage = document.createElement('div'); stage.className = 'fj-stage'; wi.prepend(stage); const veil = document.createElement('div'); veil.className = 'fj-veil'; stage.append(veil);
    if (frame) { const x = scroller.clientHeight || 588; stage.style.height = x + 'px'; stage.style.marginBottom = -x + 'px'; } far(wi, stage);
    const dir = wi.dir === 'ltr' ? -1 : 1, rm = SC.RM(), gaps = [...wi.querySelectorAll('.fj-gap')], end = wi.querySelector('.fj-end'), hero = wi.querySelector('.st-hero');
    let last = null, was = 0, vh = 0, s = 0, sc = null, seen = false, drop = 0;
    // the first scroll leans over the cup; every open stretch then takes the way on
    const story = ft => { let x = .45 * SC.clamp((ft - wi.getBoundingClientRect().top) / Math.max(1, vh * 1.05), 0, 1); const step = (to, p) => { x += (to - x) * SC.clamp(p, 0, 1); }; gaps.forEach(g => { const r = g.getBoundingClientRect(); step(+g.dataset.sea, (vh * .92 - (r.top - ft)) / (r.height * .80)); }); if (end) step(4, (vh * 1.5 - (end.getBoundingClientRect().top - ft)) / (vh * 1.36)); return x; };
    const open = [hero, ...gaps, end].filter(Boolean), words = ft => { const h = stage.clientHeight || 1, H = frame ? h : Math.min(h, innerHeight); let c = 0, m = 0; open.forEach(g => { const r = g.getBoundingClientRect(), v = Math.max(0, Math.min(r.bottom - ft, H) - Math.max(r.top - ft, 0)); c += v / H; if (g === hero || g === end) m = Math.max(m, v / r.height); }); return 1 - E(Math.max(c, m), .84, .99); }; // the veil stays until the last line of the page has left
    gallery(wi, dir); echo(wi); const text = textOf(wi.querySelector('.names')), font = fontOf(wi), most = wi.classList.contains('boxed') ? .30 : .74, th = W3.theme(tpl), tray = names2(text), lines = [...wi.querySelectorAll('.fj-line')];
    const start = () => { if (!stage.isConnected) return; sc = W3.create(stage, {
      theme: th, still: rm, chase: () => W3.chase(tray, font),
      skip: () => { if ((frame || document).querySelector('.op:not(.gone)')) return true; const r = stage.getBoundingClientRect(); return r.bottom <= 0 || r.top >= innerHeight; },
      tick(S, now, v) {
        const ft = frame ? scroller.getBoundingClientRect().top : 0, t = ft - wi.getBoundingClientRect().top; vh = stage.clientHeight;
        const d = last == null ? 0 : t - last, snap = last == null || rm || Math.abs(d) > vh * 1.6, q = story(ft), ease = 1 - Math.exp(-Math.min(.12, (now - was) / 1000) * 5.2); was = now; // by the clock, so a slow phone arrives as soon as a fast one
        s = snap ? q : SC.lerp(s, q, ease); if (Math.abs(s - q) < .0006) s = q; if (rm) s = Math.round(s); stage.dataset.s = s.toFixed(2);
        setAt(S, s, v); S.eve = th.eve0; if (guest.on && s > 1.5) S.guest = rm ? 1 : Math.min(1, S.guest + v.dt / .9); else if (s < 1.2) S.guest = 0; lines.forEach(e => { const g = e.parentNode.getBoundingClientRect(), x = (vh * .92 - (g.top - ft)) / (g.height * .80), two = g.height && e.parentNode.children.length > 1, a = e.dataset.l === '1' ? sm(.86, .98, x) * (1 - sm(1.10, 1.24, x)) : sm(.10, .30, x) * (1 - (two ? sm(.62, .76, x) : sm(1.02, 1.18, x))); e.style.setProperty('--o', a.toFixed(3)); e.style.visibility = a < .01 ? 'hidden' : ''; }); const w = words(ft); S.soft = snap ? w : SC.lerp(S.soft || 0, w, Math.min(1, ease * 1.3)); veil.style.opacity = (S.soft * most).toFixed(3); S.blur += .010 * S.soft;
        if (!rm && s < 1.6 && now > drop) { if (drop) S.touch(.12 * (Math.random() - .5), .12 * (Math.random() - .5), .22); drop = now + 6000 + 5000 * Math.random(); }
        if (!seen) { seen = true; requestAnimationFrame(() => wi.classList.add('b3')); } if (d && sc && sc.touch) sc.touch(); last = t; cam = S.cam; view = v;
      }
    }); if (sc.ok) stage.append(veil); else flat(); }; let cam = null, view = null;
    // no live picture: the still one stays behind the page, blurred and dark wherever there are words
    const flat = () => { stage.append(veil); veil.classList.add('fj-flat'); wi.classList.add('fj-still'); const set = () => { if (!wi.isConnected) { (frame ? scroller : window).removeEventListener('scroll', set); window.removeEventListener('resize', set); return; } const ft = frame ? scroller.getBoundingClientRect().top : 0; veil.style.opacity = (words(ft) * (most > .5 ? .90 : .45)).toFixed(3); }; (frame ? scroller : window).addEventListener('scroll', set, { passive: true }); window.addEventListener('resize', set); set(); wi.classList.add('b3'); };
    const go = () => { if (SC.supported()) Promise.all([W3.prepare(th), ready(font, text)]).then(start).catch(flat); else flat(); }; setTimeout(go, 0);
    // a touch on the coffee sends rings over it from the very place; elsewhere, or from the button, the cup is nudged
    const at = (x, y) => { if (!cam || !view) return null; const r = stage.getBoundingClientRect(), n = [((x - r.left) / r.width * 2 - 1 - cam.sx) * cam.hv * view.asp, (1 - (y - r.top) / r.height * 2 - cam.sy) * cam.hv], cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch), cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), Y = n[1] * cp + sp, Z = n[1] * sp - cp, d = [n[0] * cy + Z * sy, Y, -n[0] * sy + Z * cy]; if (d[1] > -.05) return null; const t = (.45 - cam.y) / d[1]; return [cam.x + d[0] * t, cam.z + d[2] * t]; };
    const wave = p => { if (!sc || !sc.state || rm) return; const S = sc.state, on = p && Math.hypot(p[0], p[1]) < .30; S.touch(on ? p[0] : .10, on ? p[1] : .06, 1); if (sc.touch) sc.touch(); };
    [hero, end, ...gaps].forEach(el => { if (!el) return; let p = null; el.addEventListener('pointerdown', e => { if (!e.target.closest('a,button')) p = [e.clientX, e.clientY]; }); el.addEventListener('pointerup', e => { if (p && Math.hypot(e.clientX - p[0], e.clientY - p[1]) < 10) wave(at(e.clientX, e.clientY)); p = null; }); el.addEventListener('pointercancel', () => { p = null; }); });
    const tap = hero && hero.querySelector('.fj-tap'); if (tap) tap.addEventListener('click', () => wave(null));
    const guest = { on: false }; replies(wi, guest);
  }

  // a ring runs over the coffee when its number changes
  function echo(wi) { const L = [...wi.querySelectorAll('.lx-cd b')]; if (!L.length || SC.RM()) return; L.forEach(b => { b.addEventListener('animationend', () => b.classList.remove('on')); new MutationObserver(() => { if (!b.classList.contains('on')) b.classList.add('on'); }).observe(b, { childList: true, characterData: true, subtree: true }); }); }

  // an accepted reply: a cup is set on the tray for this guest. The state is read from the form that the invitation itself fills
  const BOAT = '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 17c.4 8 3 14 6.500 17h9c3.500-3 6.100-9 6.500-17ZM9 17a11 2.800 0 0 1 22 0"/><path d="M16.500 11c-2-2.200 1.400-3.500 0-6M23.500 11c2-2.200-1.400-3.500 0-6"/></svg>';
  function replies(wi, guest) {
    const form = wi.querySelector('#rsvp form'), done = form && form.querySelector('.done'); if (!done) return;
    const show = () => { const b = form.querySelector('[data-att="yes"]'), yes = !done.hidden && !!b && b.getAttribute('aria-pressed') === 'true', box = form.querySelector('.fj-boat'); guest.on = yes; if (!yes) { if (box) box.remove(); return; } if (box) return; const n = document.createElement('p'); n.className = 'fj-boat'; n.setAttribute('role', 'status'); n.innerHTML = BOAT + '<span>فنجانكم محفوظ على الصينية</span>'; done.after(n); };
    show(); new MutationObserver(show).observe(done, { childList: true, attributes: true, attributeFilter: ['hidden'] });
  }

  // the photos: swipe or use the buttons
  function gallery(wi, dir) {
    wi.querySelectorAll('.fj-gal').forEach(el => {
      const F = [...el.children], nav = el.nextElementSibling, n = F.length, has = nav && nav.matches('.fj-nav'); let i = 0, x0 = null, dx = 0;
      const lay = f => F.forEach((e, j) => { const o = j - i + f, a = Math.min(3, Math.abs(o)); e.style.setProperty('--q', (SC.clamp(o, -1, 1) * -dir).toFixed(3)); e.style.setProperty('--a', Math.min(2.4, a).toFixed(3)); e.style.setProperty('--v', a <= 1.02 ? 'visible' : 'hidden'); e.style.setProperty('--vd', a <= 1.02 ? '0s' : '.9s'); e.style.zIndex = 20 - Math.round(a * 4); });
      const show = k => { i = SC.clamp(k, 0, n - 1); lay(0); F.forEach((e, j) => e.toggleAttribute('aria-hidden', j !== i)); if (has) { nav.children[1].textContent = `${i + 1} / ${n}`; nav.children[dir > 0 ? 2 : 0].disabled = !i; nav.children[dir > 0 ? 0 : 2].disabled = i === n - 1; } };
      if (has) nav.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) show(i - b.dataset.go * dir); }); // in Arabic the next one waits on the left
      el.addEventListener('pointerdown', e => { x0 = e.clientX; dx = 0; el.classList.add('drag'); });
      el.addEventListener('pointermove', e => { if (x0 == null) return; dx = e.clientX - x0; lay(-dx * dir / el.clientWidth); });
      const upp = e => { if (x0 == null) return; x0 = null; el.classList.remove('drag'); if (e.type === 'pointerup' && Math.abs(dx) < 6) return show(i === n - 1 ? 0 : i + 1); show(Math.abs(dx) > 36 ? i + Math.sign(dx) * dir : i); };
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => el.addEventListener(t, upp)); show(0);
    });
  }

  // the «finjanpour» opening: an empty cup and the pot beside it. A touch: the pot leans, the coffee falls and fills the cup, then the eye steps back and the names are there
  const OPEN_CSS = `.op-finjanpour{--u:min(100vw,50lvh);--mid:50lvh}.op-finjanpour.fj-far{--u:calc(min(100vw,50lvh)*.92)}.phone .op-finjanpour,.in-frame .op-finjanpour{--u:294px;--mid:294px}.phone .op-finjanpour.fj-far,.in-frame .op-finjanpour.fj-far{--u:270.5px}.op-finjanpour .hgl{position:absolute;inset:0;background-position:50% 50%;background-size:auto calc(var(--u)*2.164)}.op-finjanpour .hgl canvas{position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity .5s}.op-finjanpour .hgl canvas[data-ready]{opacity:1}
  .op-finjanpour :is(.names,.fj-hl){z-index:2;opacity:0;transition:opacity 1.2s 5.0s}.op-finjanpour.go :is(.names,.fj-hl),.op-finjanpour .now{opacity:1}
  .op-finjanpour>.to{top:max(6px,calc(var(--mid) - var(--u)*1.080))!important}.op-finjanpour>.hint{top:min(calc(100svh - 64px),calc(var(--mid) + var(--u)*.86))!important;bottom:auto!important}
  .op-finjanpour>.to,.op-finjanpour>.hint{width:max-content;max-width:84%;inset-inline:0;margin-inline:auto;padding:7px 20px;border-radius:99px;background:color-mix(in srgb,var(--pc) 94%,transparent);color:var(--pi)!important}`;
  // u seconds after the touch: the pot comes (1.1), pours (1.2 to 4.0), stands up again; the eye was near and steps back to the first place of the page
  function openAt(S, u, v) {
    setAt(S, 0, v); const e = 1 - sm(3.6, 6.2, u), c = S.cam, L = (a, b) => SC.lerp(a, b, e); if (e > 0) { c.x = L(c.x, -.10); c.y = L(c.y, 1.62); c.z = L(c.z, 2.55); c.pitch = L(c.pitch, -.30); c.sy = L(c.sy, -.20); c.yaw = L(c.yaw, -.04); S.focus = L(S.focus, 2.7); }
    S.tilt = sm(.05, 1.35, u) * (1 - sm(4.0, 5.3, u)); const T = S.fall || .9; S.flow = u > 1.2 && u < 4.0 + T ? [Math.max(0, u - 4.0), Math.min(T, u - 1.2)] : null; const f = SC.clamp((u - 1.2 - T) / 2.8, 0, 1); S.level = f; S.steam = .15 + .85 * sm(0, .7, f);
  }
  const scene = (p, o) => ({
    wait: SC.RM() ? 50 : SC.supported() ? 7000 : 700,
    html: `<div class="hgl"></div><p class="fj-hl"></p><div class="names">${o.nm}</div>`,
    after(d) {
      ensureCss(); if (!document.getElementById('waad-finjanpour-css')) { const s = document.createElement('style'); s.id = 'waad-finjanpour-css'; s.textContent = OPEN_CSS; document.head.appendChild(s); }
      const own = o.tpl && o.tpl.st === 'finjan', tpl = own ? o.tpl : window.WaadTemplates.resolve(o.tpl && o.tpl.dark ? 'finjan' : 'finjan', [], null), V = vars(tpl), th = W3.theme(tpl); ['--la', '--li', '--hv', '--hs', '--gl2'].forEach(k => d.style.setProperty(k, V[k])); d.style.setProperty('--pc', tpl.p.card); d.style.setProperty('--pi', tpl.p.ink); d.style.setProperty('--fs', `'${tpl.f.s}',serif`);
      const host = d.querySelector('.hgl'), nm = d.querySelector('.names'), hl = d.querySelector('.fj-hl'), pg = d.parentNode && d.parentNode.querySelector('.wi.st-finjan'), a = pg && pg.querySelector('.names'), b = pg && pg.querySelector('.fj-hl'); host.style.backgroundImage = `url(${poster(tpl)})`; far(d, host);
      // the same words as on the page underneath, in the same place, so nothing jumps when the opening goes
      if (a) { nm.innerHTML = a.innerHTML; nm.className = a.className.replace(/\brv\S*/g, ''); if (b) { hl.textContent = b.textContent; hl.className = b.className.replace(/\brv\S*/g, ''); } } else { const ne = nm.querySelector('.nm') || nm, n = textOf(ne).split(/\s*&\s*/).filter(Boolean); nm.textContent = ''; n.forEach((x, i) => { if (i) { const q = document.createElement('i'); q.textContent = '&'; nm.append(q); } nm.append(x); }); const l = n.join('').length; nm.classList.toggle('fj-long', l > 13 && l <= 24); nm.classList.toggle('fj-xlong', l > 24); nm.classList.toggle('fj-xxl', l > 34); }
      if (SC.RM()) [nm, hl].forEach(x => x.classList.add('now')); let t0 = 0, sc = null; if (!SC.supported()) return; const text = textOf(nm);
      Promise.all([W3.prepare(th), ready(tpl.f.s, text)]).then(() => { if (!host.isConnected) return; sc = W3.create(host, { theme: th, still: true, chase: () => W3.chase(names2(text), tpl.f.s), tick(S, now, v) { if (d.classList.contains('go') && !t0) t0 = now; S.eve = th.eve0; openAt(S, SC.RM() ? 9 : t0 ? (now - t0) * (d.pace || 1) / 1000 : 0, v); if (sc && sc.touch) sc.touch(); } }); if (sc.ok) d.classList.add('gl3'); }, () => {});
    }
  });

  window.WaadFinjan = { patch, mount, setAt, openAt, ensureCss, vars, poster, scene };
})();
