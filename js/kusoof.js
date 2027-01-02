/* Waad — «kusoof»: for an engagement. A gold ring without a stone stands in the wash of a beach; the moon covers the sun, one point of light is left on
   a thin circle, and the sun sits in the claws of the ring: its diamond. The two names stand inside the ring. The guest moves the moon by hand and the
   light of the whole place follows. The story goes through the ring to the sea, up to the stars, and back to two rings. Drawn live by kusoof3d.js.
   Straight on the scene or in cards framed like the band, with the sun set on top (.boxed). Also the «diamondring» opening. */
(function () {
  'use strict';
  const SC = window.WaadScene, W3 = window.WaadKusoof3D, E = SC.ease, sm = W3.sm;
  const CSS = `
  .wi.wi.st-kusoof{overflow:clip;--u:min(100vw,50lvh);--sheen:color-mix(in srgb,var(--rim) 13%,transparent);--rim:var(--ln3,#D9A184);--hl:color-mix(in srgb,var(--rim) 55%,transparent);--glass:color-mix(in srgb,var(--card) 94%,transparent);--veil:color-mix(in srgb,var(--vl,var(--so)) 95%,transparent)}
  .wi.wi.in-frame.st-kusoof{--u:294px}
  .st-kusoof .ks-stage{position:sticky;top:0;height:100vh;height:100lvh;margin-bottom:-100vh;margin-bottom:-100lvh;z-index:0;overflow:hidden;background:var(--bg) var(--poster) 50% 50%/auto calc(var(--u)*2.164) no-repeat;pointer-events:none}
  /* the still picture behind the live one, for the moment before it is ready and for devices without WebGL */
  .st-kusoof .ks-stage canvas{position:absolute;inset:0;width:100%;height:100%}
  @media(min-aspect-ratio:31/50){.wi:not(.in-frame).st-kusoof .ks-stage{background-image:var(--wide);background-size:cover}}
  /* the same parts in cards: the band of the ring runs round the words, and the covered sun sits on top of it like its stone */
  .wi.wi.st-kusoof.boxed section:not(.ks-free)>.wrap,.wi.wi.st-kusoof.boxed .ks-ev,.wi.wi.st-kusoof.boxed h2.ks-h{position:relative;isolation:isolate;box-sizing:border-box;margin-inline:auto;background:none;border-radius:0;box-shadow:none}
  .wi.wi.st-kusoof.boxed section:not(.ks-free)>.wrap,.wi.wi.st-kusoof.boxed .ks-ev{width:calc(100% - 36px);max-width:440px;padding:64px 32px 46px}
  .wi.wi.st-kusoof.boxed section:not(.ks-free)>.wrap:before,.st-kusoof.boxed .ks-ev:before{content:"";position:absolute;inset:0;z-index:-2;pointer-events:none;border:4px solid transparent;border-radius:34px;background:linear-gradient(170deg,var(--c1),var(--c2)) padding-box,var(--metal) border-box;box-shadow:0 22px 34px -18px var(--shade),inset 0 0 0 1px var(--in)}
  .wi.wi.st-kusoof.boxed section:not(.ks-free)>.wrap:after,.st-kusoof.boxed .ks-ev:after{content:"";position:absolute;left:50%;top:-45px;width:132px;height:88px;translate:-50% 0;z-index:-1;pointer-events:none;background:var(--stone) 50%/100% 100% no-repeat}
  .wi.wi.st-kusoof.boxed section[data-s]{padding-top:64px}
  /* one covered sun in each place is enough */
  .st-kusoof.boxed section:not(.ks-free) .ks-ic,.st-kusoof .wrap:has(.ks-ph)>.ks-ic,.st-kusoof.boxed .wrap>.ks-ph:after{display:none}.wi.wi.st-kusoof.boxed .wrap>.ks-ph{margin-top:0}
  .wi.wi.st-kusoof.boxed .lx-cd{margin:16px auto 8px}
  .wi.wi.st-kusoof.boxed h2.ks-h{width:max-content;max-width:88%;margin:0 auto 58px;padding:8px 36px 12px;border:3px solid transparent;border-radius:99px;background:linear-gradient(var(--c1),var(--c1)) padding-box,var(--metal) border-box;box-shadow:0 12px 20px -12px var(--shade)}
  .wi.wi.st-kusoof.boxed section.ks-free>.wrap{padding:0}
  .wi.wi.st-kusoof.boxed .ks-ev{margin-top:66px;padding:62px 30px 40px}.st-kusoof.boxed .ks-ev h3{font-family:var(--fs);font-weight:400;font-size:clamp(28px,8.4cqi,36px);margin:14px 0 6px}.st-kusoof.boxed .ks-lamp{margin:0 auto 6px}
  .st-kusoof.boxed .ks-ev p{margin:4px 0}.st-kusoof.boxed .ks-ev p.m{color:var(--mu);font-size:14.5px}
  @container (min-width:1000px){
    W.st-kusoof.boxed section:not(.ks-free)>.wrap{max-width:860px;padding:74px 82px 64px}
    W.st-kusoof.boxed [data-s=letter]>.wrap:has(.ks-ph){max-width:980px;display:grid;grid-template-columns:350px 1fr;gap:0 58px;align-items:center;padding:70px 62px 62px}W.st-kusoof.boxed [data-s=letter]>.wrap:has(.ks-ph)>.ks-ic{grid-column:1/-1}
    W.st-kusoof.boxed [data-s=events]>.wrap{max-width:1000px;align-items:stretch}W.st-kusoof.boxed [data-s=events]>.wrap>.ks-h{flex:0 0 auto;margin-inline:30%}
    W.st-kusoof.boxed [data-s=events]>.wrap>.ks-ev{flex:0 1 calc(50% - 26px);max-width:450px;min-width:0;margin-inline:0;padding:64px 44px 46px}
  }
  
  .st-kusoof .ks-stage canvas{opacity:0;transition:opacity .5s}.st-kusoof .ks-stage canvas[data-ready]{opacity:1}
  .st-kusoof>:not(.ks-stage,.mus,.wlang){position:relative;z-index:1}
  .wi.wi.st-kusoof section{padding:44px 0 30px;background:none}
  .wi.wi.st-kusoof h2.sc{font-family:var(--fs);font-weight:400;font-size:clamp(30px,9cqi,42px)}
  /* no boxes: the words lie straight on the scene, on a soft veil of its own colour that fades away above and below */
  .wi.wi.st-kusoof:not(.boxed) section>.wrap{position:relative;width:100%;max-width:none;box-sizing:border-box;margin:0;padding:72px max(28px,50% - 245px) 80px;border:0;border-radius:0;box-shadow:none;background:none}
  .st-kusoof .ks-veil{position:absolute;inset:0;background:var(--vl,var(--bg));opacity:0;z-index:2;pointer-events:none}
  .wi.wi.st-kusoof:not(.boxed) :is(section,.ks-end){text-shadow:0 0 12px var(--vl)}.wi.wi.st-kusoof:not(.boxed) :is(p.m,.lead,.lx-card p){color:var(--ink)}
  .st-kusoof .ks-ic{display:block;width:112px;height:64px;margin:0 auto 10px;color:var(--ac)}.st-kusoof .ks-ic svg{display:block;width:100%;height:100%;overflow:visible}
  .st-kusoof .ks-ic .w{color:var(--rim)}.st-kusoof .ks-ic .s{stroke-dasharray:1}
  .wi.st-kusoof .lx-card{border:0;background:none;box-shadow:none;padding:6px 0 0;margin:0}.wi.st-kusoof .lx-card .lx-notch{display:none}
  .wi.wi.st-kusoof .lx-card:has(>.lx-pill){margin-top:30px;padding-top:38px}
  .wi.wi.st-kusoof .b{border-radius:5px}
  /* hero and closing: the call above the sun, the names inside the ring, the date on the dark wet sand. All lengths follow the picture (--u) */
  .wi.wi.st-kusoof .st-hero,.wi.wi.st-kusoof .ks-end{position:relative;height:100svh;min-height:100svh;display:block;padding:0!important;box-sizing:border-box;background:none;text-align:center;touch-action:pan-y;--mid:50lvh}
  .wi.in-frame.in-frame.st-kusoof .st-hero{min-height:590px;height:590px;--mid:294px}.wi.in-frame.in-frame.st-kusoof .ks-end{--mid:294px}
  .wi.wi.st-kusoof .st-hero .lx-to{position:absolute;top:max(14px,calc(var(--mid) - var(--u)*1.02));inset-inline:0;width:max-content;max-width:min(66cqi,360px);margin:0 auto;padding:4px 18px 6px;border:0;border-radius:99px;background:var(--glass);box-shadow:none;color:var(--ink)!important;font-size:15px;text-shadow:none}
  .st-kusoof :is(.ks-hl,.names,.ks-dt),.wi.st-kusoof .ks-end :is(.sc,.nm,.ks-at){position:absolute;left:50%;translate:-50% -50%;margin:0;box-sizing:border-box;color:var(--li)!important;text-shadow:0 0 14px var(--hv),0 1px 4px var(--hv)!important}
  .st-kusoof .ks-hl,.wi.st-kusoof .ks-end .sc{top:calc(var(--mid) - var(--u)*.815);width:calc(var(--u)*.80);font-family:var(--fb);font-weight:500;font-size:max(15px,calc(var(--u)*.047));line-height:1.5;text-wrap:balance}
  .st-kusoof .names,.wi.st-kusoof .ks-end .nm{top:calc(var(--mid) - var(--u)*.150);width:calc(var(--u)*.54);font-family:var(--fs);font-weight:600;font-size:calc(var(--u)*.122);line-height:1.32;color:var(--la)!important;transition:none}
  .st-kusoof .names.ks-long{font-size:calc(var(--u)*.090)}.st-kusoof .names.ks-xlong{font-size:calc(var(--u)*.068)}
  .wi.wi.st-kusoof .names i{display:inline;font-style:normal;font-size:.6em;color:var(--gl2);padding:0 .16em}
  .st-kusoof .ks-dt,.wi.st-kusoof .ks-end .ks-at{top:calc(var(--mid) + var(--u)*.785);width:calc(var(--u)*.86);font-size:max(14px,calc(var(--u)*.043));line-height:1.6;text-wrap:balance;color:var(--ls)!important;text-shadow:0 0 12px var(--hs),0 1px 4px var(--hs)!important}.st-kusoof .ks-dt b{font-weight:500}
  .st-kusoof :is(.ks-dt,.ks-end .ks-at):before{content:"";position:absolute;inset:-40px -10%;z-index:-1;background:radial-gradient(closest-side,var(--hs) 10%,transparent);opacity:.62;transition:background .4s}
  /* the moon held aside: it is day, so the words are written in ink */
  .st-kusoof :is(.ks-hl,.names,.ks-dt),.st-kusoof .ks-end :is(.sc,.nm,.ks-at){transition:color .35s,text-shadow .35s}
  .wi.wi.wi.st-kusoof.ks-day{--li:var(--dk)!important;--la:var(--dk)!important;--ls:var(--dk)!important;--gl2:#7A4A14!important;--hv:rgba(255,250,242,.8)!important;--hs:rgba(255,246,234,.8)!important}
  .wi.st-kusoof .ks-end :is(.sc,.nm,.ks-at){margin-top:0}.wi.st-kusoof .ks-end .nm{top:calc(var(--mid) - var(--u)*.125);font-size:calc(var(--u)*.092);width:calc(var(--u)*.5)}
  .wi.wi.wi.st-kusoof .lx-cd div:first-child :is(b,span),.st-kusoof .ks-lamp{text-shadow:none!important}
  .wi.wi.st-kusoof :is(.ks-tap,.ks-end .by){background:var(--glass);border-radius:99px;color:var(--ink)!important;text-shadow:none!important}.wi.wi.st-kusoof .ks-end .by{padding:3px 14px 5px}
  .st-kusoof .ks-tap{position:absolute;top:min(calc(100svh - 58px),calc(var(--mid) + var(--u)*.915));left:50%;translate:-50% 0;display:flex;align-items:center;gap:8px;width:max-content;min-height:44px;padding:6px 20px;border:0;cursor:pointer;background:none;font:500 14.5px var(--fb)}
  .wi.in-frame.st-kusoof .ks-tap{top:538px}.st-kusoof .ks-tap svg{width:20px;height:20px;color:inherit}
  .st-kusoof .ks-gap{height:calc(165svh*var(--gp,1));touch-action:pan-y}.wi.in-frame.st-kusoof .ks-gap{height:calc(960px*var(--gp,1))}
  .st-kusoof .ks-ph{position:relative;margin:44px auto 34px;width:min(100%,320px);padding:0;background:none}
  .st-kusoof .ks-ph:before{content:"";position:absolute;inset:0;border-radius:50%;background:var(--metal);box-shadow:0 24px 34px -16px var(--shade)}.st-kusoof .ks-ph:after{content:"";position:absolute;left:50%;top:-45px;width:132px;height:88px;translate:-50% 0;background:var(--stone) 50%/100% 100% no-repeat}
  .st-kusoof .ks-ph img{position:relative;display:block;width:calc(100% - 22px);margin:0 auto;aspect-ratio:1;object-fit:cover;object-position:50% 30%;border-radius:50%;border:11px solid transparent;box-sizing:content-box;margin:0;box-shadow:inset 0 0 0 1px var(--gd)}
  .st-kusoof .ks-band{width:calc(100% - 44px);max-width:470px;margin:0 auto}.st-kusoof .ks-band .ks-ph{margin:44px auto 0}
  /* countdown: the covered sun; the ring of light round it is as long as the time that is left, with one bright point at its end */
  .wi.wi.st-kusoof .lx-cd{display:grid;grid-template-columns:repeat(3,1fr);gap:22px 12px;max-width:300px;margin:18px auto 0;padding:0;border:0;background:none;box-shadow:none}.wi.wi.st-kusoof .lx-cd em{display:none}
  .wi.wi.st-kusoof .lx-cd div{position:relative;isolation:isolate;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:9px;max-width:none;min-width:0;padding:0;border:0;background:none;box-shadow:none;-webkit-mask:none}
  .wi.wi.st-kusoof .lx-cd b{position:relative;display:grid;place-items:center;width:84px;height:84px;box-sizing:border-box;padding:0;border-radius:50%;font-family:var(--fb);font-weight:500;font-size:27px;line-height:1;color:var(--cdi);text-align:center;font-variant-numeric:tabular-nums;text-shadow:none!important;background:none;box-shadow:none}
  .wi.wi.st-kusoof .lx-cd span{font-size:14.5px;color:var(--ink);text-shadow:none!important}
  .wi.wi.st-kusoof .lx-cd div:first-child{grid-column:1/-1;margin:0 auto;gap:12px}.wi.wi.st-kusoof .lx-cd div:first-child b{width:206px;height:206px;font-size:68px}.wi.wi.st-kusoof .lx-cd div:first-child span{font-size:17px}
  .wi.wi.wi.st-kusoof .lx-cd div:not(:first-child) b{font-size:27px!important}
  .st-kusoof .ks-lv{position:absolute;inset:0 0 auto;margin:auto;width:84px;height:84px;z-index:-1;text-decoration:none}.st-kusoof .lx-cd div:first-child .ks-lv{width:206px;height:206px}
  .st-kusoof .ks-lv:before{content:"";position:absolute;inset:-34%;background:var(--cor) 50%/100% 100% no-repeat;opacity:var(--co,.9)}.st-kusoof .lx-cd div:not(:first-child) .ks-lv:before{inset:-20%;opacity:.45}
  .st-kusoof .ks-lv:after{content:"";position:absolute;inset:0;border-radius:50%;background:var(--moon)}
  .st-kusoof .ks-lv i{position:absolute;inset:-1px;z-index:1;rotate:calc(var(--lv,1)*360deg)}
  .st-kusoof .ks-lv i:before{content:"";position:absolute;inset:0;border-radius:50%;padding:var(--w,3px);background:conic-gradient(var(--dim) calc(360deg - var(--lv,1)*360deg),var(--sun) 0);-webkit-mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);box-sizing:border-box}.st-kusoof .lx-cd div:first-child .ks-lv i:before{--w:5px}
  .st-kusoof .ks-lv i:after{content:"";position:absolute;left:50%;top:0;width:15px;height:15px;translate:-50% -40%;border-radius:50%;background:radial-gradient(#fff 22%,var(--sun) 34%,transparent 70%)}.st-kusoof .lx-cd div:first-child .ks-lv i:after{width:34px;height:34px}
  /* the events: beside each one the sun as it is covered, step by step, with the day of the month in the dark of the moon */
  .st-kusoof .ks-lamp{position:relative;isolation:isolate;display:grid;place-items:center;width:78px;height:78px;padding:0;box-sizing:border-box;font:500 27px/1 var(--fb);color:var(--cdi);font-style:normal;font-variant-numeric:lining-nums;text-shadow:none!important}
  .st-kusoof .ks-lamp:before{content:"";position:absolute;inset:-26%;z-index:-1;background:var(--ph1) 50%/100% 100% no-repeat}.st-kusoof .ks-ev:nth-of-type(2) .ks-lamp:before{background-image:var(--ph2)}.st-kusoof .ks-ev:nth-of-type(n+3) .ks-lamp:before{background-image:var(--ph3)}
  .st-kusoof .ks-ev .ks-note{margin:0 0 2px;color:var(--ac);font-size:14.5px;font-weight:500}
  .wi.wi.st-kusoof:not(.boxed) .ks-ev{position:relative;display:grid;grid-template-columns:auto minmax(0,1fr);gap:0 26px;width:100%;max-width:430px;box-sizing:border-box;margin:0 auto;padding:0 0 46px;text-align:start}.st-kusoof:not(.boxed) .ks-ev>:not(.ks-lamp){grid-column:2}.st-kusoof:not(.boxed) .ks-lamp{grid-row:1/span 9}
  .st-kusoof:not(.boxed) .ks-ev h3{font-family:var(--fs);font-weight:400;font-size:clamp(30px,9cqi,40px);line-height:1.3;margin:0 0 4px}
  .st-kusoof .ks-ev>.sti{display:none}
  .st-kusoof:not(.boxed) .ks-ev p{margin:3px 0}.wi.wi.st-kusoof:not(.boxed) .ks-ev p+div{justify-content:flex-start}.st-kusoof:not(.boxed) .ks-ev p.m{color:var(--mu);font-size:14.5px}
  /* photos: in a frame of the same metal */
  .st-kusoof .ks-gal{position:relative;width:min(74cqi,330px);aspect-ratio:4/5;margin:34px auto 40px;overflow:visible;touch-action:pan-y;cursor:grab;user-select:none;-webkks-user-select:none;clip-path:inset(-18px -18px -44px)}
  .st-kusoof .ks-gal:before{content:"";position:absolute;inset:-7px;z-index:-1;border-radius:27px;background:var(--metal);box-shadow:0 22px 30px -16px var(--shade)}
  .st-kusoof .ks-gal figure{position:absolute;inset:0;margin:0;clip-path:inset(0 round 20px);transform:translateX(calc(var(--q)*0%));opacity:calc(1 - min(1,var(--a)));visibility:var(--v);transition:opacity .8s,visibility 0s var(--vd,0s);pointer-events:none}
  .st-kusoof .ks-gal.drag figure{transition:none}
  .st-kusoof .ks-gal img{display:block;width:100%;height:100%;object-fit:cover;pointer-events:none}
  .st-kusoof .ks-nav{position:relative;display:flex;justify-content:center;align-items:center;gap:14px;direction:ltr;z-index:30}
  .st-kusoof .ks-nav button{width:48px;height:48px;border:1px solid var(--hl);border-radius:50%;background:var(--card);color:var(--ink);cursor:pointer;display:grid;place-items:center}
  .st-kusoof .ks-nav button[disabled]{opacity:.4;cursor:default}
  .st-kusoof .ks-nav svg{width:20px;height:20px}.st-kusoof .ks-nav span{min-width:64px;text-align:center;color:var(--ink);font-size:15px}
  /* closing */
  .wi.wi.st-kusoof .ks-end{margin-top:calc(118svh*var(--gp,1))}
  .wi.in-frame.in-frame.st-kusoof .ks-end{min-height:588px;margin-top:calc(640px*var(--gp,1))}
  .wi.st-kusoof .ks-end .wrap{padding:0;position:static}
  .wi.st-kusoof .ks-end .by{position:absolute;top:min(calc(100svh - 34px),calc(var(--mid) + var(--u)*.965));left:50%;translate:-50% 0;width:max-content;margin:0;font-size:13px}.wi.st-kusoof .ks-end .by a{color:inherit}
  .wi.in-frame.st-kusoof .ks-end .by{top:554px}
  @media(prefers-reduced-motion:no-preference){.st-kusoof .ks-tap svg{animation:ksTap 3.4s ease-in-out infinite}.st-kusoof .ks-lv:before{animation:ksWave 9s ease-in-out infinite}
    .wi.wi.st-kusoof .ks-ic.rv{opacity:1;transform:none}.st-kusoof .ks-ic .s{transition:stroke-dashoffset 1.6s cubic-bezier(.5,.1,.3,1) .15s}.st-kusoof .ks-ic.rv:not(.rv-in) .s{stroke-dashoffset:1}.st-kusoof .ks-ic :is(.h,.bn){transition:opacity .9s 1.1s,transform 1.1s 1.1s;transform-origin:56px 0}.st-kusoof .ks-ic.rv:not(.rv-in) :is(.h,.bn){opacity:0}.st-kusoof .ks-ic.rv:not(.rv-in) .h{transform:translateY(-14px)}}
  @media(prefers-reduced-motion:reduce){.st-kusoof .ks-gal figure{transition:none}}
  @keyframes ksWave{50%{transform:scale(1.05) rotate(2deg);opacity:calc(var(--co,.9)*.8)}}
  @keyframes ksTap{50%{transform:translateX(4px)}}
  .wi.wi.st-kusoof #rsvp form{width:100%;box-sizing:border-box}
  .wi.wi.st-kusoof #rsvp form :is(button,input,select),.wi.wi.st-kusoof .wf :is(button,input){min-height:46px}.st-kusoof .ks-boat{display:flex;align-items:center;justify-content:center;gap:10px;margin:14px 0 0;color:var(--ac);font-size:15.5px}.st-kusoof .ks-boat svg{width:30px;height:30px;flex:none}
  @media(orientation:landscape) and (max-height:520px){.wi.wi.wi.st-kusoof:not(.in-frame) .ks-tap{display:none}.wi.wi.wi.st-kusoof:not(.in-frame) .lx-to{display:none}}
  @container (min-width:1000px){
    W.st-kusoof .lx-to{font-size:17px}
    W.st-kusoof:not(.boxed) section[data-s]>.wrap{max-width:900px;padding-inline:80px}
    W.st-kusoof .lx-cd{max-width:330px}
    W.st-kusoof [data-s=rsvp] .lx-card{padding:0}
    W.st-kusoof:not(.boxed) [data-s=letter]>.wrap:has(.ks-ph){display:grid;grid-template-columns:320px minmax(0,1fr);gap:0 54px;align-items:center}W.st-kusoof:not(.boxed) [data-s=letter]>.wrap:has(.ks-ph)>.ks-ic{grid-column:1/-1}
    W.st-kusoof [data-s=faq]>.wrap>.ks-ic{grid-column:1/-1}W.st-kusoof .ks-ph{margin:44px 0 0}W.st-kusoof .ks-band{max-width:470px}
    W.st-kusoof .ks-gal{width:320px}
  }`.replace(/\bW(?=\.)/g, '.wi.wi.wi');
  let done = false;
  function ensureCss() { if (done) return; done = true; const s = document.createElement('style'); s.id = 'waad-kusoof-css'; s.textContent = CSS; document.head.appendChild(s); }
  const poster = (tpl, small) => `img/art/kusoof${tpl.va ? '-' + tpl.va : ''}${small ? '-t' : ''}.webp`;
  const svg = (w, h, x) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}' preserveAspectRatio='none'>${x}</svg>`)}")`;
  // the corona round the moon; the covered sun in the claws; the sun covered in three steps
  const COR = (() => { let r = 7, L = ''; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 74; i++) { const a = i / 74 * 6.2832 + rnd() * .06, eq = Math.pow(Math.abs(Math.cos(a - .35)), 2), l = 52 + (10 + 30 * eq) * (.35 + rnd() * .75), w = .030 + rnd() * .035, p = (R, t) => `${(100 + R * Math.cos(t)).toFixed(1)} ${(100 + R * Math.sin(t)).toFixed(1)}`; L += `M${p(48, a - w)}L${p(l, a)}L${p(48, a + w)}Z`; } return `<defs><radialGradient id='g' cx='100' cy='100' r='100' gradientUnits='userSpaceOnUse'><stop offset='.46' stop-color='KK1' stop-opacity='.95'/><stop offset='.56' stop-color='KK1' stop-opacity='.42'/><stop offset='.75' stop-color='KK1' stop-opacity='.12'/><stop offset='1' stop-color='KK1' stop-opacity='0'/></radialGradient></defs><circle cx='100' cy='100' r='100' fill='url(#g)'/><path d='${L}' fill='url(#g)' fill-opacity='.8'/>`; })();
  const CORONA = svg(200, 200, COR);
  const claw = (x, k) => `<path d='M66 ${78}C${66 + x * .5} 74 ${66 + x} 66 ${66 + x * 1.02} 52' fill='none' stroke='KK3' stroke-width='${k}' stroke-linecap='round'/><circle cx='${66 + x * 1.02}' cy='51' r='${k * .72}' fill='KK3'/>`;
  const STONE = svg(132, 88, `<defs><radialGradient id='g' cx='66' cy='44' r='46' gradientUnits='userSpaceOnUse'><stop offset='.40' stop-color='KK1'/><stop offset='.52' stop-color='KK1' stop-opacity='.45'/><stop offset='1' stop-color='KK1' stop-opacity='0'/></radialGradient><radialGradient id='b' cx='50' cy='32' r='15' gradientUnits='userSpaceOnUse'><stop offset='.14' stop-color='#fff'/><stop offset='.32' stop-color='KK4' stop-opacity='.8'/><stop offset='1' stop-color='KK4' stop-opacity='0'/></radialGradient></defs><circle cx='66' cy='44' r='46' fill='url(#g)'/><circle cx='66' cy='44' r='19.500' fill='KK2' stroke='KK4' stroke-width='1.600'/>${claw(-19, 4)}${claw(19, 4)}${claw(-7, 3.6)}${claw(7, 3.6)}<circle cx='50' cy='32' r='15' fill='url(#b)'/><path d='M50 12V52M30 32H70' stroke='#fff' stroke-opacity='.75' stroke-width='.9'/>`);
  const phase = (dx, bead) => svg(120, 120, `<defs><radialGradient id='g' cx='60' cy='60' r='60' gradientUnits='userSpaceOnUse'><stop offset='.62' stop-color='KK1' stop-opacity='.75'/><stop offset='1' stop-color='KK1' stop-opacity='0'/></radialGradient><radialGradient id='b' cx='31' cy='38' r='17' gradientUnits='userSpaceOnUse'><stop offset='.16' stop-color='#fff'/><stop offset='.34' stop-color='KK4' stop-opacity='.8'/><stop offset='1' stop-color='KK4' stop-opacity='0'/></radialGradient><clipPath id='c'><circle cx='60' cy='60' r='40'/></clipPath></defs><circle cx='60' cy='60' r='60' fill='url(#g)'/><circle cx='60' cy='60' r='40' fill='KK4'/><circle cx='${60 + dx}' cy='60' r='${dx ? 40 : 37.5}' fill='KK2' clip-path='url(#c)'/>${bead ? `<circle cx='31' cy='38' r='17' fill='url(#b)'/><path d='M31 14V62M7 38H55' stroke='#fff' stroke-opacity='.7' stroke-width='1'/>` : ''}`);
  const PH = [phase(9, 0), phase(3, 1), phase(0, 0)];
  function vars(tpl) { const k = tpl.dark, L = tpl.lux || {}; return { '--poster': `url(${poster(tpl)})`, '--wide': `url(${poster(tpl).replace('.webp', '-w.webp')})`, ...(() => { const fill = (t, L2) => L2.reduce((q, c, i) => q.replace(new RegExp('KK' + (i + 1), 'g'), encodeURIComponent(c)), t), gd = L.gd || '#C39A4C', K = [L.cor || '#DCE6FF', L.moon || '#120C22', gd, L.sun || '#FFE9B8'], m = L.metal || ['#FFF0C0', '#C98A35', '#7A4A1C', '#E8B45C']; return { '--cor': fill(CORONA, K), '--stone': fill(STONE, [K[0], L.gem || K[1], K[2], L.gem ? gd : K[3]]), '--ph1': fill(PH[0], K), '--ph2': fill(PH[1], K), '--ph3': fill(PH[2], K), '--moon': K[1], '--sun': K[3], '--dim': L.dim || 'rgba(255,255,255,.16)', '--metal': `conic-gradient(from 210deg,${m[1]},${m[0]} 9%,${m[3]} 17%,${m[2]} 30%,${m[1]} 41%,${m[0]} 50%,${m[1]} 58%,${m[2]} 74%,${m[3]} 86%,${m[0]} 93%,${m[1]})`, '--c1': L.c1 || tpl.p.card, '--c2': L.c2 || tpl.p.soft, '--in': L.inn || 'rgba(255,255,255,.10)', '--cdi': L.cdi || '#FFF6E2', '--li': L.li || '#FFF1D6', '--la': L.la || '#FFF6E6', '--ls': L.ls || L.li || '#FFF1D6', '--hv': L.hv || 'rgba(24,12,40,.85)', '--hs': L.hs || L.hv || 'rgba(24,12,40,.85)', '--gl2': L.gl2 || gd, '--dk': tpl.dark ? (L.dark || '#1B1130') : (L.li || '#3A1722') }; })(), '--shade2': k ? 'rgba(4,4,20,.55)' : 'rgba(30,44,34,.28)', '--sgn': L.sgn || tpl.p.ink, '--tl': L.tile || '#1F5A4C', '--t2': L.tile2 || '#2F6A5C', '--gd': L.gd || '#B98842', '--ln3': L.line || '#B98842', '--shade': k ? 'rgba(4,8,30,.7)' : 'rgba(30,44,34,.40)', '--sky': L.sky || tpl.p.ink, '--sh': k ? '0 1px 16px rgba(6,10,40,.8)' : '0 0 14px rgba(240,245,242,.9)', '--gs': L.gs || (k ? 'rgba(8,20,34,.50)' : 'rgba(236,242,240,.60)'), '--gl': L.gl || (k ? 'rgba(10,16,50,.9)' : 'rgba(240,245,242,.95)'), '--vl': L.veil || tpl.p.bg }; }

  // the ring with the covered sun in its claws
  const emblem = `<i class="ks-ic" data-rv aria-hidden="true"><svg viewBox="0 0 112 64" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle class="s" pathLength="1" cx="56" cy="44" r="17.500"/><circle class="s" pathLength="1" cx="56" cy="44" r="13.500"/><path class="s" pathLength="1" d="M50 27c-2-3-3-6-2.500-10M62 27c2-3 3-6 2.500-10M54 26l-1.500-8M58 26l1.500-8"/><circle class="h" cx="56" cy="14" r="7.200" fill="currentColor" stroke="none"/><path class="w s" pathLength="1" d="M56 2V-3M66 5l4-4M46 5l-4-4M70 14h6M42 14h-6"/><path class="w s" pathLength="1" d="M6 61q8-4 16 0t16 0M74 61q8-4 16 0t16 0"/></svg></i>`;

  function patch(S, c) {
    const { tpl, d, g, esc, nl, fmt, NM, events, photos, cover, T, h } = c;
    if (tpl.st !== 'kusoof') return;
    ensureCss();
    const { nwords, evBtns, pair, day, where } = h;
    const print = (src, alt) => `<div class="ks-ph" data-rv><img src="${esc(src)}" alt="${alt}" loading="lazy"></div>`;
    const ar = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;
    Object.keys(S).forEach(n => { if (typeof S[n] === 'string' && !/hero|letter|events|band|story|gallery|closing/.test(n)) S[n] = S[n].replace('<div class="wrap">', `<div class="wrap">${emblem}`); });
    if (S.countdown) S.countdown = S.countdown.replace('العدّ التنازلي<', 'ما بقي على يومنا<');
    const last = events.slice().sort((a, b) => String(a.date || '').localeCompare(String(b.date || ''))).pop() || {}, lt = last.date ? fmt(last.date, last.time, d.months) : null;
    const len = String(d.bride || '').length + (pair ? String(d.groom || '').length : 0), size = len > 24 ? ' ks-xlong' : len > 13 ? ' ks-long' : '';
    S.hero = `<header class="lx-hero st-hero" data-pair="${pair ? 1 : 0}">${g ? `<div class="lx-to" data-rv>إلى ${esc(g.name)}</div>` : ''}<p class="ks-hl" data-rv>${esc(d.headline || 'ندعوكم لحضور حفل خطوبتنا')}</p>
      <div class="names${size}" data-rv role="heading" aria-level="1">${nwords(d, NM, esc, pair ? '&amp;' : '')}</div>${day ? `<p class="ks-dt" data-rv="2"><b>${esc(day.day)}، ${esc(day.greg)}</b>${where ? `<br>${esc(where)}` : ''}</p>` : ''}<button class="ks-tap" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 14.500A7.500 7.500 0 1 1 11 4.500a6 6 0 0 0 8 10Z"/><path d="M16 5h5M18.500 2.500V7.500"/></svg><span>حرّكوا القمر</span></button></header>`;
    S.letter = `<section><div class="wrap">${emblem}${cover ? print(cover, pair ? 'صورة الخطيبين' : 'صورة') : ''}<div><h2 class="sc" data-rv>${T('letter', esc(d.greeting || 'أحبّاءنا الأعزاء'))}</h2>${d.hosts || d.intro ? `<p class="lead" data-rv="1">${esc(d.hosts || '')} ${esc(d.intro || '')}</p>` : ''}${d.welcome ? `<p class="lead" data-rv="2" data-read>${nl(d.welcome)}</p>` : ''}</div></div></section>`;
    if (events.length) S.events = `<section class="ks-free"><div class="wrap"><h2 class="sc ks-h" data-rv>${T('events', 'المناسبات')}</h2>${events.map((e, i) => { const x = fmt(e.date, e.time, d.months); return `<article class="ks-ev" data-rv="${i % 2}">${e.date ? `<i class="ks-lamp" aria-hidden="true">${+String(e.date).slice(8, 10)}</i>` : ''}<p class="ks-note">${['أول اللقاء', 'لحظة الخاتم', 'تمام الفرح'][Math.min(i, 2)]}</p><h3>${esc(e.name)}</h3><p>${esc(x.day)}، ${esc(x.greg)}</p><p class="m">${esc(x.hijri)}</p><p>الساعة ${esc(x.time)}</p><p><b>${esc(e.venue)}</b></p>${e.address ? `<p class="m">${esc(e.address)}</p>` : ''}${evBtns(e)}</article>`; }).join('')}</div></section>`;
    const verse = d.showVerse && d.verse;
    S.band1 = verse ? `<section><div class="wrap">${emblem}<p class="lead" data-rv style="font-family:'Amiri',serif;margin:0 auto">﴿ ${esc(d.verse)} ﴾</p></div></section>` : photos[1] ? `<section class="ks-free"><div class="ks-band">${print(photos[1], 'صورة')}</div></section>` : '';
    S.band2 = '';
    if (d.story) S.story = `<section><div class="wrap">${emblem}<h2 class="sc" data-rv>${T('story', 'ومن هنا تبدأ حكايتنا')}</h2><p class="lead" data-read>${esc(d.story).replace(/\n/g, '<br>')}</p></div></section>`;
    const gp = photos.slice(verse ? 1 : 2), N = gp.length;
    S.gallery = N ? `<section><div class="wrap ks-pan">${emblem}<h2 class="sc" data-rv>${T('gallery', 'من قصتنا')}</h2><div class="ks-gal" role="group" aria-label="صور">${gp.map((u, i) => `<figure style="--q:${i ? 1 : 0};z-index:${i + 1}"${i ? ' aria-hidden="true"' : ''}><img src="${esc(u)}" alt="صورة ${i + 1}" loading="lazy" draggable="false"></figure>`).join('')}</div>${N > 1 ? `<div class="ks-nav"><button type="button" data-go="-1" aria-label="السابق">${ar('M15 5l-7 7 7 7')}</button><span aria-live="polite" dir="ltr">1 / ${N}</span><button type="button" data-go="1" aria-label="التالي">${ar('M9 5l7 7-7 7')}</button></div>` : ''}</div></section>` : '';
    S.closing = `<footer class="lx-close ks-end"><div class="wrap"><p class="sc" data-rv>${esc(d.closing || 'نتمنى أن نراكم')}</p><p class="nm" data-rv="1">${NM(d, ' و', esc)}</p>${lt ? `<p class="ks-at" data-rv="2">${esc(lt.day)}، ${esc(lt.greg)}<br><span>الساعة ${esc(lt.time)}</span></p>` : ''}</div><p class="by">صُنعت بحب مع <b>وعد</b></p></footer>`;
    // the open stretches, the last one first: to the stars, to the water, through the ring. A missing section hands its place on
    const gap = (keys, n) => { const k = keys.find(k => typeof S[k] === 'string' && S[k]); if (k) S[k] = S[k].replace(/^<(section|footer)([^>]*)>/, (m, t, a) => `<div class="ks-gap" data-sea="${n}" aria-hidden="true"></div>${m}`); };
    gap(['gallery', 'wishes', 'rsvp', 'closing'], 3); gap(['band1', 'story', 'gallery', 'rsvp', 'closing'], 2); gap(['countdown', 'events', 'timeline', 'band1', 'story', 'gallery', 'rsvp', 'closing'], 1);
  }

  // the way of the eye, [place of the story, pose]: 0 before the ring, 1 at its opening, 2 over the running water, 3 up at the stars, 4 before two rings. It goes and comes back through the ring
  const WAY = [[0, 0, W3.HY, 0, .06], [.5, 1.7, .56, 0, .05], [1, 3.0, .74, 0, .045], [1.45, 4.7, 1.0, 0, -.02], [2, 6.4, .80, 0, -.13], [2.5, 7.4, 1.0, 0, .16], [3, 7.8, 1.25, 0, .46], [3.4, 5.4, 1.10, 0, .26], [3.7, 2.4, .95, 0, .06], [4, -.62, .80, 0, -.01]].map(a => [a[0], { z: a[1], y: a[2], x: a[3], pitch: a[4] }]);
  // a smooth line through the poses, never past them
  function along(L, s) {
    let i = 0; while (i < L.length - 2 && s > L[i + 1][0]) i++; const n = L.length - 1, A = L[i], B = L[i + 1], h = B[0] - A[0], t = SC.clamp((s - A[0]) / h, 0, 1), o = {}, Z = i > 0 ? L[i - 1] : null, Y = i + 1 < n ? L[i + 2] : null, t2 = t * t, t3 = t2 * t;
    for (const k in A[1]) { const p = A[1][k], q = B[1][k], d = (q - p) / h, f = e => e * d <= 0 ? 0 : Math.sign(d) * Math.min(Math.abs(d + e) / 2, 3 * Math.abs(d), 3 * Math.abs(e)), M0 = Z ? f((p - Z[1][k]) / (A[0] - Z[0])) : 0, M1 = Y ? f((Y[1][k] - q) / (Y[0] - B[0])) : 0; o[k] = (2 * t3 - 3 * t2 + 1) * p + (t3 - 2 * t2 + t) * h * M0 + (3 * t2 - 2 * t3) * q + (t3 - t2) * h * M1; } return o;
  }
  // everything that depends on how far the story has come. `box` is the stage: the picture is composed for a width of half its height
  const focal = box => 1.5 * Math.min(1, box.clientHeight / 2 / Math.max(1, box.clientWidth));
  function setAt(S, s, box, th) { const p = along(WAY, s); S.cam = { x: p.x, y: p.y, z: p.z, yaw: 0, pitch: p.pitch, F: focal(box) }; S.two = s > 2.5 ? 1 : 0; S.quiet = 1 - sm(.3, .9, s) + sm(3.6, 4, s); const e = sm(3.55, 3.98, s); S.moon = th.moon < 1 ? [-.030 * e, .008 * e] : [-.0345 * e, .013 * e]; S.stars = 1 + sm(2.2, 3, s) * .8 * (1 - e); }

  const fontOf = wi => (getComputedStyle(wi).getPropertyValue('--fs') || '').split(',')[0].replace(/["']/g, '').trim() || 'El Messiri';
  const ready = (font, text) => Promise.race([Promise.all([document.fonts.load(`40px "${font}"`, text || 'وعد'), document.fonts.load('600 40px "Cormorant Garamond"', '&'), document.fonts.load('500 40px "Tajawal"', 'وعد')]), new Promise(r => setTimeout(r, 1800))]).catch(() => {});
  const textOf = e => (e ? e.textContent : '').replace(/\s+/g, ' ').replace(/ ?& ?/, ' & ').trim();

  function mount(wi, frame, tpl, scroller) {
    if (tpl.st !== 'kusoof') return;
    Object.entries(vars(tpl)).forEach(([k, v]) => wi.style.setProperty(k, v));
    const stage = document.createElement('div'); stage.className = 'ks-stage'; wi.prepend(stage); const veil = document.createElement('div'); veil.className = 'ks-veil';
    if (frame) { const x = scroller.clientHeight || 588; stage.style.height = x + 'px'; stage.style.marginBottom = -x + 'px'; }
    const guest = { on: false }, dir = wi.dir === 'ltr' ? -1 : 1, rm = SC.RM(), gaps = [...wi.querySelectorAll('.ks-gap')], end = wi.querySelector('.ks-end'), hero = wi.querySelector('.st-hero');
    let last = null, was = 0, vh = 0, s = 0, sc = null, drag = null, pull = 0, vel = 0, wink = 0, own = 0, day = -1;
    // the first scroll already leads through the arch; every open stretch then takes the way on
    const story = ft => { let x = .55 * SC.clamp((ft - wi.getBoundingClientRect().top) / Math.max(1, vh * 1.25), 0, 1); const step = (to, p) => { x += (to - x) * SC.clamp(p, 0, 1); }; gaps.forEach(g => { const r = g.getBoundingClientRect(); step(+g.dataset.sea, (vh * .80 - (r.top - ft)) / (r.height * .74)); }); if (end) step(4, (vh * 1.5 - (end.getBoundingClientRect().top - ft)) / (vh * 1.36)); return x; };
    const open = [hero, ...gaps, end].filter(Boolean), words = ft => { let c = 0; open.forEach(g => { const r = g.getBoundingClientRect(); c += Math.max(0, Math.min(r.bottom - ft, vh) - Math.max(r.top - ft, 0)) / vh; }); return 1 - E(c, .3, .8); };
    gallery(wi, dir); drain(wi); const font = fontOf(wi), most = wi.classList.contains('boxed') ? .22 : tpl.dark ? .58 : .70, th = W3.theme(tpl);
    // the moon in the guest's hand: it follows the finger, and when it is let go it swings back over the sun, where it belongs
    const moving = (S, now, dt) => {
      if (drag) { pull += (drag.to - pull) * (1 - Math.exp(-dt * 14)); }
      else if (wink) { const u = (now - wink) / 1000; pull = -1.15 * sm(0, 1.5, u) * (1 - sm(1.7, 4.4, u)); if (u > 4.5) { wink = 0; pull = 0; vel = 0; } }
      else if (pull) { vel += (-pull * 7 - vel * 5.2) * dt; pull += vel * dt; if (Math.abs(pull) < .0008 && Math.abs(vel) < .003) { pull = 0; vel = 0; } }
      S.moon[0] += pull; S.moon[1] += pull * .10; const L = W3.light(S.moon[0], S.moon[1], th.moon).a, d = th.moon < 1 ? 0 : sm(.10, .34, L); if (Math.abs(d - day) > .01) { day = d; wi.style.setProperty('--day', d.toFixed(2)); wi.classList.toggle('ks-day', d > .5); }
    };
    const start = () => { if (!stage.isConnected) return; stage.append(veil); sc = W3.create(stage, {
      theme: th, still: rm, ready: () => requestAnimationFrame(() => wi.classList.add('b3')),
      skip: () => { if (sc && sc.ready() && (frame || document).querySelector('.op:not(.gone)')) return true; const r = stage.getBoundingClientRect(); return r.bottom <= 0 || r.top >= innerHeight; },
      tick(S, now, dt) {
        const ft = frame ? scroller.getBoundingClientRect().top : 0, t = ft - wi.getBoundingClientRect().top; vh = stage.clientHeight;
        const d = last == null ? 0 : t - last, snap = last == null || rm || Math.abs(d) > vh * 1.6, q = story(ft), k = 1 - Math.exp(-Math.min(.12, (now - was) / 1000) * 5.6); was = now;
        s = snap ? q : SC.lerp(s, q, k); if (Math.abs(s - q) < .0006) s = q; if (rm) s = Math.round(s); stage.dataset.s = s.toFixed(2);
        setAt(S, s, stage, th); moving(S, now, dt); const w = words(ft); S.soft = snap ? w : SC.lerp(S.soft, w, Math.min(1, k * 1.3)); veil.style.opacity = (S.soft * most).toFixed(3); S.rest = S.soft > .9 && Math.abs(s - q) < .002; if (rm) S.t = 25;
        own = guest.on ? (rm ? 1 : Math.min(1, own + dt * .5)) : 0; S.own = own; last = t;
      }
    }); if (!sc) stage.append(veil); };
    // the scene starts with the page itself; the opening draws its own until the guest has touched it
    const op = (frame || document).querySelector('.op'), go = () => ready(font, textOf(wi.querySelector('.names'))).then(start); if (op && !op.classList.contains('go') && !rm) { let on = false; const g1 = () => { if (on) return; on = true; mo.disconnect(); go(); }, mo = new MutationObserver(() => { if (op.classList.contains('go')) setTimeout(g1, 1200); }); mo.observe(op, { attributes: true, attributeFilter: ['class'] }); setTimeout(g1, 4200); } else setTimeout(go, 0);
    const can = () => sc && sc.ready() && !rm, pass = () => { if (can() && !wink && !drag) { wink = performance.now(); vel = 0; } };
    [hero, end].forEach(el => { if (!el) return; let p = null;
      el.addEventListener('pointerdown', e => { if (!e.target.closest('a,button')) p = { x: e.clientX, y: e.clientY, side: false, a: 0 }; });
      el.addEventListener('pointermove', e => { if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; if (!p.side) { if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { p = null; return; } if (Math.abs(dx) < 8 || !can()) return; p.side = true; wink = 0; p.a = pull; p.x = e.clientX; try { el.setPointerCapture(e.pointerId); } catch (x) {} } const x = p.a + (e.clientX - p.x) / Math.min(stage.clientWidth, stage.clientHeight / 2) * 4.2; drag = { to: SC.clamp(x, -2.2, 2.2) }; });
      const off = e => { if (p && !p.side && e.type === 'pointerup') pass(); p = null; drag = null; }; el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); });
    const tap = hero && hero.querySelector('.ks-tap'); if (tap) { tap.addEventListener('click', pass); tap.addEventListener('keydown', e => { if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && can()) { e.preventDefault(); wink = 0; vel = e.key === 'ArrowLeft' ? -5 : 5; pull += Math.sign(vel) * .02; } }); }
    replies(wi, guest);
  }

  // how much of each ring of light is left: of the days (of a hundred), the hours, the minutes, the seconds
  function drain(wi) {
    const L = [...wi.querySelectorAll('.lx-cd b')], of = [100, 24, 60, 60]; if (!L.length) return; const set = () => { if (!wi.isConnected && set.n++ > 3) return clearInterval(id); L.forEach((b, i) => { let x = b.parentElement.querySelector('i'); if (!x) return; x.style.setProperty('--lv', Math.min(1, Math.max(.06, (+b.dataset.lvv || 0) / of[i])).toFixed(3)); }); };
    L.forEach(b => { const w = document.createElement('i'); w.setAttribute('aria-hidden', 'true'); const h = document.createElement('u'); h.className = 'ks-lv'; h.append(w); b.before(h); }); set.n = 0;
    const read = () => { L.forEach(b => { b.dataset.lvv = String(b.textContent || '0').replace(/[٠-٩]/g, x => x.charCodeAt(0) - 1632); }); set(); }; read(); const id = setInterval(read, 1000);
  }

  // an accepted reply lights a star beside the covered sun. The state is read from the form that the invitation itself fills
  const BOAT = '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6c1.500 8 4.500 11.500 13 13-8.500 1.500-11.500 5-13 14-1.500-9-4.500-12.500-13-14 8.500-1.500 11.500-5 13-13Z" fill="currentColor"/><path d="M33 5v6M30 8h6M7 30v5M4.500 32.500h5"/></svg>';
  function replies(wi, guest) {
    const form = wi.querySelector('#rsvp form'), done = form && form.querySelector('.done'); if (!done) return;
    const show = () => { const b = form.querySelector('[data-att="yes"]'), yes = !done.hidden && !!b && b.getAttribute('aria-pressed') === 'true', box = form.querySelector('.ks-boat'); guest.on = yes; if (!yes) { if (box) box.remove(); return; } if (box) return; const n = document.createElement('p'); n.className = 'ks-boat'; n.setAttribute('role', 'status'); n.innerHTML = BOAT + '<span>أُضيء لكم نجم في سمائهما</span>'; done.after(n); };
    show(); new MutationObserver(show).observe(done, { childList: true, attributes: true, attributeFilter: ['hidden'] });
  }

  // the photos: swipe or use the buttons
  function gallery(wi, dir) {
    wi.querySelectorAll('.ks-gal').forEach(el => {
      const F = [...el.children], nav = el.nextElementSibling, n = F.length, has = nav && nav.matches('.ks-nav'); let i = 0, x0 = null, dx = 0;
      const lay = f => F.forEach((e, j) => { const o = j - i + f, a = Math.min(3, Math.abs(o)); e.style.setProperty('--q', (SC.clamp(o, -1, 1) * -dir).toFixed(3)); e.style.setProperty('--a', Math.min(2.4, a).toFixed(3)); e.style.setProperty('--v', a <= 1.02 ? 'visible' : 'hidden'); e.style.setProperty('--vd', a <= 1.02 ? '0s' : '.9s'); e.style.zIndex = 20 - Math.round(a * 4); });
      const show = k => { i = SC.clamp(k, 0, n - 1); lay(0); F.forEach((e, j) => e.toggleAttribute('aria-hidden', j !== i)); if (has) { nav.children[1].textContent = `${i + 1} / ${n}`; nav.children[dir > 0 ? 2 : 0].disabled = !i; nav.children[dir > 0 ? 0 : 2].disabled = i === n - 1; } };
      if (has) nav.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) show(i - b.dataset.go * dir); }); // in Arabic the next one waits on the left
      el.addEventListener('pointerdown', e => { x0 = e.clientX; dx = 0; el.classList.add('drag'); });
      el.addEventListener('pointermove', e => { if (x0 == null) return; dx = e.clientX - x0; lay(-dx * dir / el.clientWidth); });
      const upp = e => { if (x0 == null) return; x0 = null; el.classList.remove('drag'); if (e.type === 'pointerup' && Math.abs(dx) < 6) return show(i === n - 1 ? 0 : i + 1); show(Math.abs(dx) > 36 ? i + Math.sign(dx) * dir : i); };
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => el.addEventListener(t, upp)); show(0);
    });
  }

  // the «diamondring» opening: the moon already covers a part of the sun. A touch, and it closes: the light falls, beads, one point on a thin circle, and the names stand in the ring
  const OPEN_CSS = `.op-diamondring{--u:min(100vw,50lvh);--mid:50lvh}.phone .op-diamondring,.in-frame .op-diamondring{--u:294px;--mid:294px}.op-diamondring .hgl{position:absolute;inset:0;background-position:50% 50%;background-size:auto calc(var(--u)*2.164)}.op-diamondring .hgl canvas{position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity .5s}.op-diamondring .hgl canvas[data-ready]{opacity:1}
  .op-diamondring .hgl-n{position:absolute;left:50%;top:calc(var(--mid) - var(--u)*.150);width:calc(var(--u)*.54);translate:-50% -50%;text-align:center;font-family:var(--of);font-weight:600;font-size:calc(var(--u)*.122);line-height:1.32;color:var(--la)!important;text-shadow:0 0 14px var(--hv),0 1px 4px var(--hv);z-index:2;opacity:0;transition:opacity 1.3s 4.5s}.op-diamondring.go .hgl-n,.op-diamondring .hgl-n.now{opacity:1}
  .op-diamondring .hgl-n.long{font-size:calc(var(--u)*.090)}.op-diamondring .hgl-n.xlong{font-size:calc(var(--u)*.068)}.op-diamondring .hgl-n i{display:inline;font-style:normal;font-size:.6em;color:var(--gl2);padding:0 .16em}.op-diamondring .hgl-n small{display:none}
  .op-diamondring>.to{top:max(14px,calc(var(--mid) - var(--u)*1.02))!important}.op-diamondring>.hint{top:min(calc(100svh - 64px),calc(var(--mid) + var(--u)*.88))!important;bottom:auto!important}
  .op-diamondring>.to,.op-diamondring>.hint{width:max-content;max-width:84%;inset-inline:0;margin-inline:auto;padding:7px 20px;border-radius:99px;background:color-mix(in srgb,var(--pc) 92%,transparent);color:var(--pi)!important}`;
  // u seconds after the touch: the moon comes from the right, slower as it closes, and holds its breath at the last point of light
  const cover = (u, th) => { const a = .92 + .02 * Math.sin(Math.min(0, u)), K = th.moon < 1 ? 0 : .036; if (u <= 0) return a; if (u < 3.2) { const t = u / 3.2; return SC.lerp(a, K, 1 - Math.pow(1 - t, 2.1)); } if (u < 4.3) return K - .004 * (u - 3.2); return (K - .0044) * (1 - sm(4.3, 5.0, u)); };
  function openAt(S, u, box, th) { setAt(S, 0, box, th); const k = 1 - sm(.2, 4.6, u); S.cam.z = -.55 * k; S.cam.y += .10 * k; S.cam.pitch -= .012 * k; const m = cover(u, th); S.moon = [m, m * .34]; }
  const scene = (p, o) => ({
    wait: SC.RM() ? 50 : 6800,
    html: `<div class="hgl"></div><div class="hgl-n">${o.nm}<small>${o.date || ''}</small></div>`,
    after(d) {
      if (!document.getElementById('waad-diamondring-css')) { const s = document.createElement('style'); s.id = 'waad-diamondring-css'; s.textContent = OPEN_CSS; document.head.appendChild(s); }
      const own = o.tpl && o.tpl.st === 'kusoof', tpl = own ? o.tpl : window.WaadTemplates.resolve(o.tpl && !o.tpl.dark ? 'kusoofrose' : 'kusoof', [], null), V = vars(tpl), th = W3.theme(tpl); ['--la', '--hv', '--gl2'].forEach(k => d.style.setProperty(k, V[k])); d.style.setProperty('--pc', tpl.p.card); d.style.setProperty('--pi', tpl.p.ink); d.style.setProperty('--of', `'${tpl.f.s}',serif`);
      const host = d.querySelector('.hgl'), nm = d.querySelector('.hgl-n'), ne = nm.querySelector('.nm') || nm, wi = d.parentNode && d.parentNode.querySelector('.wi.st-kusoof .names'); host.style.backgroundImage = `url(${poster(tpl)})`;
      // the same words as on the page underneath, in the same place, so nothing jumps when the opening goes
      if (wi) { nm.innerHTML = wi.innerHTML; nm.classList.toggle('long', wi.classList.contains('ks-long')); nm.classList.toggle('xlong', wi.classList.contains('ks-xlong')); } else { const n = textOf(ne).split(/\s*&\s*/).filter(Boolean); nm.textContent = ''; n.forEach((x, i) => { if (i) { const a = document.createElement('i'); a.textContent = '&'; nm.append(a); } nm.append(x); }); const l = n.join('').length; nm.classList.toggle('long', l > 13 && l <= 24); nm.classList.toggle('xlong', l > 24); }
      if (SC.RM()) nm.classList.add('now'); let t0 = 0, sc = null; ready(tpl.f.s, textOf(nm)).then(() => { if (!host.isConnected) return; sc = W3.create(host, { theme: th, tick(S, now) { if (d.classList.contains('go') && !t0) t0 = now; const rm = SC.RM(); openAt(S, rm ? 9 : t0 ? (now - t0) * (d.pace || 1) / 1000 : -now / 2600 % 6.283, host, th); } }); if (sc) d.classList.add('gl3'); });
      const gone = new MutationObserver(() => { if (d.classList.contains('gone')) { gone.disconnect(); setTimeout(() => sc && sc.stop(), 900); } }); gone.observe(d, { attributes: true, attributeFilter: ['class'] });
    }
  });

  window.WaadKusoof = { patch, mount, setAt, openAt, ensureCss, vars, poster, scene };
})();
