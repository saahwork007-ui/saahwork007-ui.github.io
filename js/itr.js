/* Waad — «itr»: a flask of scent in two colours that never mix by themselves, his and hers, on a turning plinth. The guest's touch turns it, the
   colours swirl into one, and the label comes round with the two names: two who became one scent. The ground is a film (film.js): the opening is a
   video, the way down the page follows the finger from the rings to the swirl, the flowers and back, and the flask can be turned by hand.
   Straight on the scene or in cards like the box of a perfume (.boxed). Also the «perfumemist» opening. */
(function () {
  'use strict';
  const SC = window.WaadScene, FM = window.WaadFilm, E = SC.ease, sm = FM.sm;
  const CSS = `
  .wi.wi.st-itr{overflow:clip;--sheen:color-mix(in srgb,var(--rim) 13%,transparent);--rim:var(--ln3,#D9A184);--hl:color-mix(in srgb,var(--rim) 55%,transparent);--glass:color-mix(in srgb,var(--card) 94%,transparent);--veil:color-mix(in srgb,var(--vl,var(--so)) 95%,transparent)}
  .st-itr .it-stage{position:sticky;top:0;height:100vh;height:100lvh;margin-bottom:-100vh;margin-bottom:-100lvh;z-index:0;overflow:hidden;background:var(--bg) var(--poster) 50% 50%/cover no-repeat;pointer-events:none}
  /* the still picture behind the live one, for the moment before it is ready and for devices without WebGL */
  @media(min-aspect-ratio:31/50){.st-itr .it-stage{background-image:var(--wide)}.st-itr.it-bare .it-stage{background-image:var(--poster);background-size:auto 100%}}
  @media(min-aspect-ratio:16/9) and (min-height:540px){.wi.wi.st-itr:not(.in-frame) :is(.st-hero,.it-end){--fh:56.25vw;--fo:calc(28.125vw - 50lvh)}}
  /* a phone on its side: the film comes nearer (film.js, near), so that the label can be read */
  @media(min-aspect-ratio:6/5) and (max-height:539px){.wi.st-itr:not(.in-frame) .it-stage{background-size:auto 160%;background-position:50% 62.7%}.wi.wi.st-itr:not(.in-frame) :is(.st-hero,.it-end){--fh:160lvh;--fo:37.6lvh}.wi.wi.wi.st-itr:not(.in-frame) .st-hero .lx-to{top:10px}}
  .st-itr .it-stage canvas{position:absolute;inset:0;width:100%;height:100%}
  /* the same parts in cards: the box of the perfume, thick board with a pressed golden line and cut corners */
  .wi.wi.st-itr.boxed section:not(.it-free)>.wrap,.wi.wi.st-itr.boxed .it-ev,.wi.wi.st-itr.boxed h2.it-h{position:relative;isolation:isolate;box-sizing:border-box;margin-inline:auto;background:none;border-radius:0;box-shadow:none}
  .wi.wi.st-itr.boxed section:not(.it-free)>.wrap,.wi.wi.st-itr.boxed .it-ev{width:calc(100% - 40px);max-width:440px;padding:50px 34px 48px;filter:drop-shadow(0 16px 18px var(--shade2))}
  .wi.wi.st-itr.boxed section:not(.it-free)>.wrap:before,.st-itr.boxed .it-ev:before{content:"";position:absolute;inset:0;z-index:-2;pointer-events:none;background:linear-gradient(160deg,color-mix(in srgb,var(--card) 80%,#fff),var(--card) 40%,color-mix(in srgb,var(--card) 93%,var(--gd)));clip-path:polygon(20px 0,calc(100% - 20px) 0,100% 20px,100% calc(100% - 20px),calc(100% - 20px) 100%,20px 100%,0 calc(100% - 20px),0 20px)}
  .wi.wi.st-itr.boxed section:not(.it-free)>.wrap:after,.st-itr.boxed .it-ev:after{content:"";position:absolute;inset:11px;z-index:-1;pointer-events:none;border:20px solid transparent;border-image:var(--box) 30 stretch}
  .wi.wi.st-itr.boxed .lx-cd{margin:16px auto 8px}
  .wi.wi.st-itr.boxed h2.it-h{width:max-content;max-width:88%;margin:0 auto 12px;padding:8px 36px 12px;background:var(--card);border-radius:4px;box-shadow:inset 0 0 0 5px var(--card),inset 0 0 0 6px var(--gd),0 12px 20px -12px var(--shade2)}
  .wi.wi.st-itr.boxed section.it-free>.wrap{padding:0}
  .wi.wi.st-itr.boxed .it-ev{margin-top:26px;padding:42px 32px 44px}.st-itr.boxed .it-ev h3{font-family:var(--fs);font-weight:400;font-size:clamp(28px,8.4cqi,36px);margin:14px 0 6px}.st-itr.boxed .it-lamp{margin:0 auto 6px}
  .st-itr.boxed .it-ev p{margin:4px 0}.st-itr.boxed .it-ev p.m{color:var(--mu);font-size:14.5px}
  @container (min-width:1000px){
    W.st-itr.boxed section:not(.it-free)>.wrap{max-width:860px;padding:74px 82px 64px}
    W.st-itr.boxed [data-s=letter]>.wrap:has(.it-ph){max-width:980px;display:grid;grid-template-columns:350px 1fr;gap:0 58px;align-items:center;padding:70px 62px 62px}W.st-itr.boxed [data-s=letter]>.wrap:has(.it-ph)>.it-ic{grid-column:1/-1}
    W.st-itr.boxed [data-s=events]>.wrap{max-width:1000px;align-items:stretch}W.st-itr.boxed [data-s=events]>.wrap>.it-h{flex:0 0 auto;margin-inline:30%}
    W.st-itr.boxed [data-s=events]>.wrap>.it-ev{flex:0 1 calc(50% - 26px);max-width:450px;min-width:0;margin-inline:0;padding:32px 44px 46px}
  }
  
  .st-itr .it-stage canvas{opacity:0;transition:opacity .5s}.st-itr .it-stage canvas[data-ready]{opacity:1}
  .st-itr>:not(.it-stage,.mus,.wlang){position:relative;z-index:1}
  .wi.wi.st-itr section{padding:44px 0 30px;background:none}
  .wi.wi.st-itr h2.sc{font-family:var(--fs);font-weight:400;font-size:clamp(30px,9cqi,42px)}
  /* no boxes: the words lie straight on the scene, on a soft veil of its own colour that fades away above and below */
  .wi.wi.st-itr:not(.boxed) section>.wrap{position:relative;width:100%;max-width:none;box-sizing:border-box;margin:0;padding:72px max(28px,50% - 245px) 80px;border:0;border-radius:0;box-shadow:none;background:none}
  .st-itr .it-veil{position:absolute;inset:0;background:var(--vl,var(--bg));opacity:0;z-index:2;pointer-events:none}.st-itr .it-veil.it-flat{-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px)}
  .wi.wi.st-itr:not(.boxed) :is(section,.it-end){text-shadow:0 0 12px var(--vl)}.wi.wi.st-itr:not(.boxed) :is(p.m,.lead,.lx-card p){color:var(--ink)}
  .st-itr .it-ic{display:block;width:112px;height:64px;margin:0 auto 10px;color:var(--ac)}.st-itr .it-ic svg{display:block;width:100%;height:100%;overflow:visible}
  .st-itr .it-ic .w{color:var(--rim)}.st-itr .it-ic .s{stroke-dasharray:1}
  .wi.st-itr .lx-card{border:0;background:none;box-shadow:none;padding:6px 0 0;margin:0}.wi.st-itr .lx-card .lx-notch{display:none}
  .wi.wi.st-itr .lx-card:has(>.lx-pill){margin-top:30px;padding-top:38px}
  .wi.wi.st-itr .b{border-radius:5px}
  /* hero and closing: the words stand on the label of the flask. The canvas draws them there; these lie in the same place for readers and for devices without the film */
  .wi.wi.st-itr .st-hero,.wi.wi.st-itr .it-end{position:relative;min-height:100svh;display:block;padding:0!important;box-sizing:border-box;background:none;text-align:center;touch-action:pan-y;--fh:100lvh}
  .wi.in-frame.in-frame.st-itr .st-hero{min-height:590px;--fh:588px}.wi.in-frame.in-frame.st-itr .it-end{--fh:588px}
  .wi.wi.st-itr .st-hero .lx-to{position:absolute;top:calc(var(--fh)*.030);inset-inline:0;width:max-content;max-width:86cqi;margin:0 auto;padding:4px 18px 6px;border:0;border-radius:99px;background:var(--glass);box-shadow:none;color:var(--ink)!important;font-size:15.5px;text-shadow:none}
  .st-itr :is(.it-hl,.names,.it-dt),.wi.st-itr .it-end :is(.sc,.nm,.it-at){position:absolute;left:50%;translate:-50% -50%;width:calc(var(--fh)*.235);margin:0;box-sizing:border-box;color:var(--li)!important;text-shadow:none!important}
  .st-itr .it-hl,.wi.st-itr .it-end .sc{top:calc(var(--fh)*.495 - var(--fo,0px));width:calc(var(--fh)*.19);font-family:var(--fb);font-size:14px;line-height:1.35;text-wrap:balance}
  .st-itr .names,.wi.st-itr .it-end .nm{top:calc(var(--fh)*.585 - var(--fo,0px));font-family:var(--fs);font-weight:500;font-size:calc(var(--fh)*.040);line-height:1.3;color:var(--la)!important;transition:none}
  .st-itr .names.it-long,.wi.st-itr .it-end .nm.it-long{font-size:calc(var(--fh)*.030)}.st-itr .names.it-xlong,.wi.st-itr .it-end .nm.it-xlong{font-size:calc(var(--fh)*.025)}
  .st-itr .names i{font-style:normal;font-size:.6em;color:inherit;padding:0 .18em}
  .st-itr .it-dt,.wi.st-itr .it-end .it-at{top:calc(var(--fh)*.672 - var(--fo,0px));font-size:14px;line-height:1.45;text-wrap:balance}.st-itr .it-dt b{font-weight:500}
  .wi.st-itr .it-end :is(.sc,.nm,.it-at){margin-top:0}
  .wi.wi.st-itr.b3 :is(.it-hl,.names,.it-dt,.it-end .sc,.it-end .nm,.it-end .it-at){opacity:0!important}
  .wi.wi.wi.st-itr .lx-cd div:first-child :is(b,span),.st-itr .it-lamp{text-shadow:none!important}
  .wi.wi.st-itr :is(.it-tap,.it-end .by){background:var(--glass);border-radius:99px;color:var(--ink)!important;text-shadow:none!important}.wi.wi.st-itr .it-end .by{padding:4px 16px 6px}
  .st-itr .it-tap{position:absolute;bottom:max(1.8svh,12px);left:50%;translate:-50% 0;display:flex;align-items:center;gap:8px;width:max-content;min-height:44px;padding:6px 20px;border:0;cursor:pointer;background:none;font:500 14.5px var(--fb)}
  .wi.in-frame.st-itr .it-tap{bottom:8px}.st-itr .it-tap svg{width:20px;height:20px;color:inherit}
  .st-itr .it-gap{height:calc(195svh*var(--gp,1));touch-action:pan-y}.wi.in-frame.st-itr .it-gap{height:calc(1130px*var(--gp,1))}
  .st-itr .it-ph{position:relative;margin:4px auto 30px;max-width:340px;padding:0;background:none}
  .st-itr .it-ph img{display:block;width:100%;aspect-ratio:4/5;object-fit:cover;border-radius:170px 170px 4px 4px;box-shadow:0 0 0 1.500px var(--gd),0 0 0 9px var(--card),0 0 0 10px var(--gd),0 22px 30px -14px var(--shade)}
  .st-itr .it-band{width:calc(100% - 44px);max-width:470px;margin:0 auto}.st-itr .it-band .it-ph{margin:0}
  /* countdown: the days in a flask, the rest in three vials; the liquid stands as high as the time that is left, the last vial empties every minute */
  .wi.wi.st-itr .lx-cd{display:grid;grid-template-columns:repeat(3,1fr);gap:20px 14px;max-width:290px;margin:18px auto 0;padding:0;border:0;background:none;box-shadow:none}.wi.wi.st-itr .lx-cd em{display:none}
  .wi.wi.st-itr .lx-cd div{position:relative;isolation:isolate;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:7px;max-width:none;min-width:0;padding:0;border:0;background:none;box-shadow:none;-webkit-mask:none}
  .wi.wi.st-itr .lx-cd b{position:relative;display:grid;place-items:center;width:78px;height:112px;box-sizing:border-box;padding:34px 0 0;border-radius:0;font-family:var(--fb);font-weight:500;font-size:28px;line-height:1;color:var(--cdi);text-align:center;font-variant-numeric:tabular-nums;text-shadow:none!important;background:var(--vial) 50%/100% 100% no-repeat;box-shadow:none}
  .wi.wi.st-itr .lx-cd span{font-size:14.5px;color:var(--ink);text-shadow:none!important}
  .wi.wi.st-itr .lx-cd div:first-child{grid-column:1/-1;margin:0 auto;gap:8px}.wi.wi.st-itr .lx-cd div:first-child b{width:190px;height:236px;padding:76px 0 0;font-size:60px;background-image:var(--flask)}.wi.wi.st-itr .lx-cd div:first-child span{font-size:17px}
  .wi.wi.wi.st-itr .lx-cd div:not(:first-child) b{font-size:28px!important}
  /* the liquid behind the number: cut to the inside of the glass, its surface a slow small wave */
  .st-itr .lx-cd .it-lv{position:absolute;top:0;left:50%;translate:-50% 0;width:78px;height:112px;z-index:-1;text-decoration:none}.st-itr .lx-cd div:first-child .it-lv{width:190px;height:236px}.st-itr .lx-cd .it-lv i{position:absolute;inset:0;overflow:hidden;clip-path:inset(33.500% 14% 5% 14% round 9px)}.st-itr .lx-cd div:first-child .it-lv i{clip-path:path("M23 215V126C23 78 58 60 95 60S167 78 167 126V215Q167 222 160 222H30Q23 222 23 215Z")}
  .st-itr .lx-cd .it-lv i:before{content:"";position:absolute;left:-60%;width:330%;height:100%;top:calc(95% - var(--lv,.6)*56%);background:var(--wave) 0 0/33.3333% 100% repeat-x;transition:top .9s cubic-bezier(.4,.1,.3,1)}.st-itr .lx-cd div:first-child .it-lv i:before{top:calc(94% - var(--lv,.6)*66%)}
  /* the events: beside each a paper strip dipped in the scent, with the day of the month; above it the note it plays in the perfume */
  .st-itr .it-lamp{position:relative;isolation:isolate;display:grid;place-items:center;width:62px;height:128px;padding:0 0 34px;box-sizing:border-box;font:500 29px/1 var(--fb);color:#4A2430;font-style:normal;font-variant-numeric:lining-nums;background:var(--mark) 50%/100% 100% no-repeat;text-shadow:none!important;rotate:-4deg}
  .st-itr .it-ev:nth-of-type(even) .it-lamp{rotate:4deg}.st-itr .it-ev .it-note{margin:0 0 2px;color:var(--ac);font-size:14.5px;font-weight:500}
  .wi.wi.st-itr:not(.boxed) .it-ev{position:relative;display:grid;grid-template-columns:auto minmax(0,1fr);gap:0 22px;width:100%;max-width:430px;box-sizing:border-box;margin:0 auto;padding:0 0 46px;text-align:start}.st-itr:not(.boxed) .it-ev>:not(.it-lamp){grid-column:2}.st-itr:not(.boxed) .it-lamp{grid-row:1/span 9}
  .st-itr:not(.boxed) .it-ev h3{font-family:var(--fs);font-weight:400;font-size:clamp(30px,9cqi,40px);line-height:1.3;margin:0 0 4px}
  .st-itr .it-ev>.sti{display:none}
  .st-itr:not(.boxed) .it-ev p{margin:3px 0}.wi.wi.st-itr:not(.boxed) .it-ev p+div{justify-content:flex-start}.st-itr:not(.boxed) .it-ev p.m{color:var(--mu);font-size:14.5px}
  /* photos: the pages of a campaign, a white margin and a fine golden line */
  .st-itr .it-gal{position:relative;width:min(74cqi,330px);aspect-ratio:4/5;margin:34px auto 40px;overflow:visible;touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none;clip-path:inset(-18px -18px -44px)}
  .st-itr .it-gal:before{content:"";position:absolute;inset:-14px;z-index:-1;background:var(--card);box-shadow:0 20px 26px -16px var(--shade)}.st-itr .it-gal:after{content:"";position:absolute;inset:9px;z-index:40;border:1px solid rgba(255,255,255,.8);pointer-events:none}
  .st-itr .it-gal figure{position:absolute;inset:0;margin:0;clip-path:inset(0);transform:translateX(calc(var(--q)*0%));opacity:calc(1 - min(1,var(--a)));visibility:var(--v);transition:opacity .8s,visibility 0s var(--vd,0s);pointer-events:none}
  .st-itr .it-gal.drag figure{transition:none}
  .st-itr .it-gal img{display:block;width:100%;height:100%;object-fit:cover;pointer-events:none}
  .st-itr .it-nav{position:relative;display:flex;justify-content:center;align-items:center;gap:14px;direction:ltr;z-index:30}
  .st-itr .it-nav button{width:48px;height:48px;border:1px solid var(--hl);border-radius:50%;background:var(--card);color:var(--ink);cursor:pointer;display:grid;place-items:center}
  .st-itr .it-nav button[disabled]{opacity:.4;cursor:default}
  .st-itr .it-nav svg{width:20px;height:20px}.st-itr .it-nav span{min-width:64px;text-align:center;color:var(--ink);font-size:15px}
  /* closing */
  .wi.wi.st-itr .it-end{margin-top:calc(112svh*var(--gp,1))}
  .wi.in-frame.in-frame.st-itr .it-end{min-height:588px;margin-top:calc(640px*var(--gp,1))}
  .wi.st-itr .it-end .wrap{padding:0;position:static}
  .wi.st-itr .it-end .by{position:absolute;bottom:max(2.6svh,20px);left:50%;translate:-50% 0;width:max-content;margin:0;font-size:13px}.wi.st-itr .it-end .by a{color:inherit}
  .wi.in-frame.st-itr .it-end .by{bottom:14px}
  .wi.wi.st-itr .lx-cd b.tk{animation:none} /* the glass must not fly in every second */
  @media(prefers-reduced-motion:no-preference){.st-itr .it-tap svg{animation:itTap 3.4s ease-in-out infinite}.st-itr .lx-cd .it-lv i:before{animation:itWave 7s linear infinite}
    .wi.wi.st-itr .it-ic.rv{opacity:1;transform:none}.st-itr .it-ic .s{transition:stroke-dashoffset 1.6s cubic-bezier(.5,.1,.3,1) .15s}.st-itr .it-ic.rv:not(.rv-in) .s{stroke-dashoffset:1}.st-itr .it-ic :is(.h,.bn){transition:opacity .9s 1.1s,transform 1.1s 1.1s;transform-origin:56px 0}.st-itr .it-ic.rv:not(.rv-in) :is(.h,.bn){opacity:0}.st-itr .it-ic.rv:not(.rv-in) .h{transform:translateY(-14px)}}
  @media(prefers-reduced-motion:reduce){.st-itr .it-gal figure{transition:none}}
  @keyframes itWave{to{transform:translateX(-33.3333%)}}
  @keyframes itTap{50%{transform:translateY(-3px)}}
  .wi.wi.st-itr #rsvp form{width:100%;box-sizing:border-box}
  .wi.wi.st-itr #rsvp form :is(button,input,select),.wi.wi.st-itr .wf :is(button,input){min-height:46px}.st-itr .it-boat{display:flex;align-items:center;justify-content:center;gap:10px;margin:14px 0 0;color:var(--ac);font-size:15.5px}.st-itr .it-boat svg{width:30px;height:30px;flex:none}
  @media(orientation:landscape) and (max-height:539px){.wi.wi.wi.st-itr:not(.in-frame) .it-tap{display:none}}
  @container (min-width:1000px){
    W.st-itr .lx-to{font-size:20px}
    W.st-itr:not(.boxed) section[data-s]>.wrap{max-width:900px;padding-inline:80px}
    W.st-itr .lx-cd{max-width:330px}
    W.st-itr [data-s=rsvp] .lx-card{padding:0}
    W.st-itr:not(.boxed) [data-s=letter]>.wrap:has(.it-ph){display:grid;grid-template-columns:320px minmax(0,1fr);gap:0 54px;align-items:center}W.st-itr:not(.boxed) [data-s=letter]>.wrap:has(.it-ph)>.it-ic{grid-column:1/-1}
    W.st-itr [data-s=faq]>.wrap>.it-ic{grid-column:1/-1}W.st-itr .it-ph{margin:0}W.st-itr .it-band{max-width:470px}
    W.st-itr .it-gal{width:320px}
  }`.replace(/\bW(?=\.)/g, '.wi.wi.wi');
  let done = false;
  function ensureCss() { if (done) return; done = true; const s = document.createElement('style'); s.id = 'waad-itr-css'; s.textContent = CSS; document.head.appendChild(s); }
  const poster = (tpl, small) => `img/art/itr${tpl.va ? '-' + tpl.va : ''}${small ? '-t' : ''}.webp`;
  const svg = (w, h, x) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}' preserveAspectRatio='none'>${x}</svg>`)}")`;
  // the flask and the vial of the countdown, the dipped strip, the pressed line of the box, a wave
  const GL = "fill='#FFFFFF' fill-opacity='.30' stroke='KK3' stroke-width='1.600'";
  const FLASK = svg(190, 236, `<path d='M12 226V124C12 66 52 47 95 47s83 19 83 77v102q0 8-8 8H20q-8 0-8-8Z' ${GL}/><path d='M23 215V126C23 78 58 60 95 60s72 18 72 66v89q0 7-7 7H30q-7 0-7-7Z' fill='none' stroke='KK3' stroke-opacity='.55'/><path d='M80 47V31h30v16Z' fill='KK2'/><path d='M84 31v16M90 31v16M96 31v16M102 31v16' stroke='#FFFFFF' stroke-opacity='.5'/><path d='M76 29h38v4H76Z' fill='KK2'/><path d='M95 2 111 9 116 18 107 28H83L74 18 79 9Z' ${GL}/><path d='M79 9l16 9 16-9M74 18l21 0h21M83 28l12-10 12 10M95 2v16' fill='none' stroke='KK3' stroke-opacity='.6'/><path d='M30 206v-78c0-26 12-42 30-51' fill='none' stroke='#FFFFFF' stroke-width='4' stroke-linecap='round' stroke-opacity='.75'/>`);
  const VIAL = svg(78, 112, `<path d='M7 38q0-6 6-6h52q6 0 6 6v66q0 6-6 6H13q-6 0-6-6Z' ${GL}/><path d='M29 32v-9h20v9Z' fill='KK2'/><path d='M26 20h26v4H26Z' fill='KK2'/><path d='M39 2 49 8 51 15 46 20H32L27 15 29 8Z' ${GL}/><path d='M29 8l10 6 10-6M27 15h24M39 2v12' fill='none' stroke='KK3' stroke-opacity='.6'/><path d='M14 98V44' stroke='#FFFFFF' stroke-width='2.500' stroke-linecap='round' stroke-opacity='.8'/>`);
  const STRIP = svg(62, 128, `<defs><linearGradient id='g' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='KK1' stop-opacity='0'/><stop offset='.45' stop-color='KK1' stop-opacity='.75'/><stop offset='1' stop-color='KK2'/></linearGradient></defs><path d='M13 7Q13 2 18 2H44Q49 2 49 7V112L31 126 13 112Z' fill='#FFFDF8' stroke='#000000' stroke-opacity='.10'/><path d='M13 82Q20 77 27 82T41 81T49 80V112L31 126 13 112Z' fill='url(#g)'/><path d='M24 11h14' stroke='KK3' stroke-width='1.500' stroke-linecap='round'/>`);
  const LINE = svg(90, 90, `<path d='M30 6h30l0 0 14 0 10 10v14 30 14l-10 10h-14-30-14L6 74V60 30 16L16 6Z' fill='none' stroke='KK3' stroke-width='1.500'/><path d='M22 12h46l10 10v46L68 78H22L12 68V22Z' fill='none' stroke='KK3' stroke-width='.8' stroke-opacity='.6'/>`);
  const WAVE = svg(200, 100, `<defs><linearGradient id='g' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='KK1'/><stop offset='1' stop-color='KK2'/></linearGradient></defs><path d='M0 3Q25 0 50 3T100 3T150 3T200 3V100H0Z' fill='url(#g)' fill-opacity='.92'/><path d='M0 3Q25 0 50 3T100 3T150 3T200 3' fill='none' stroke='#FFFFFF' stroke-opacity='.7' stroke-width='1.200'/>`);
  function vars(tpl) { const k = tpl.dark, L = tpl.lux || {}; return { '--poster': `url(${poster(tpl)})`, '--wide': `url(img/film/itr${tpl.va ? '-' + tpl.va : ''}-w0.webp)`, ...(() => { const fill = (t, L2) => L2.reduce((q, c, i) => q.replace(new RegExp('KK' + (i + 1), 'g'), encodeURIComponent(c)), t), gd = L.gd || '#C39A4C'; const Q = L.liq || ['#F6B48E', '#E77A86', '#A9606A'], K = [Q[0], Q[1], gd]; return { '--flask': fill(FLASK, ['', gd, Q[2]]), '--vial': fill(VIAL, ['', gd, Q[2]]), '--wave': fill(WAVE, K), '--mark': fill(STRIP, K), '--box': fill(LINE, K), '--cdi': L.cdi || '#4A1A28', '--li': L.li || '#4A2A30', '--la': L.la || tpl.p.accent }; })(), '--shade2': k ? 'rgba(4,4,20,.55)' : 'rgba(30,44,34,.28)', '--sgn': L.sgn || tpl.p.ink, '--tl': L.tile || '#1F5A4C', '--t2': L.tile2 || '#2F6A5C', '--gd': L.gd || '#B98842', '--ln3': L.line || '#B98842', '--shade': k ? 'rgba(4,8,30,.7)' : 'rgba(30,44,34,.40)', '--sky': L.sky || tpl.p.ink, '--sh': k ? '0 1px 16px rgba(6,10,40,.8)' : '0 0 14px rgba(240,245,242,.9)', '--gs': L.gs || (k ? 'rgba(8,20,34,.50)' : 'rgba(236,242,240,.60)'), '--gl': L.gl || (k ? 'rgba(10,16,50,.9)' : 'rgba(240,245,242,.95)'), '--vl': L.veil || tpl.p.bg }; }

  // the flask, a heart in it
  const emblem = `<i class="it-ic" data-rv aria-hidden="true"><svg viewBox="0 0 112 64" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path class="s" pathLength="1" d="M34 58V36c0-13 10-17 22-17s22 4 22 17v22q0 3-3 3H37q-3 0-3-3Z"/><path class="s" pathLength="1" d="M50 19v-6h12v6"/><path class="w s" pathLength="1" d="M56 1l6 4 1 4-3 4h-8l-3-4 1-4Z"/><path class="w s" pathLength="1" d="M39 40c5-4 9 3 17 0s11-3 17 0"/><path class="w s" pathLength="1" d="M8 61h18M86 61h18"/><path class="h" d="M56 56c-4.500-3.200-6.800-5.400-6.800-8.100A3.600 3.600 0 0 1 56 46a3.600 3.600 0 0 1 6.800 1.900c0 2.700-2.300 4.900-6.800 8.100Z" fill="currentColor" stroke="none"/></svg></i>`;

  function patch(S, c) {
    const { tpl, d, g, esc, nl, fmt, NM, events, photos, cover, T, h } = c;
    if (tpl.st !== 'itr') return;
    ensureCss();
    const { nwords, evBtns, pair, day, where } = h;
    const print = (src, alt) => `<div class="it-ph" data-rv><img src="${esc(src)}" alt="${alt}" loading="lazy"></div>`;
    const ar = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;
    Object.keys(S).forEach(n => { if (typeof S[n] === 'string' && !/hero|letter|events|band|story|gallery|closing/.test(n)) S[n] = S[n].replace('<div class="wrap">', `<div class="wrap">${emblem}`); });
    if (S.countdown) S.countdown = S.countdown.replace('العدّ التنازلي<', 'ما بقي على يومنا<');
    const last = events.slice().sort((a, b) => String(a.date || '').localeCompare(String(b.date || ''))).pop() || {}, lt = last.date ? fmt(last.date, last.time, d.months) : null;
    const len = String(d.bride || '').length + (pair ? String(d.groom || '').length : 0), size = len > 24 ? ' it-xlong' : len > 13 ? ' it-long' : '';
    S.hero = `<header class="lx-hero st-hero" data-pair="${pair ? 1 : 0}">${g ? `<div class="lx-to" data-rv>إلى ${esc(g.name)}</div>` : ''}<p class="it-hl" data-rv>${esc(d.headline || 'ندعوكم لحضور حفل زفافنا')}</p>
      <div class="names${size}" data-rv role="heading" aria-level="1">${nwords(d, NM, esc, pair ? '&amp;' : '')}</div>${day ? `<p class="it-dt" data-rv="2"><b>${esc(day.day)}، ${esc(day.greg)}</b>${where ? `<br>${esc(where)}` : ''}</p>` : ''}<button class="it-tap" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12c0-2.500 3.600-4.500 8-4.500s8 2 8 4.500-3.600 4.500-8 4.500c-1.200 0-2.300-.1-3.300-.4"/><path d="m11 13-2.600 3L11.500 19"/></svg><span>أديروا القارورة</span></button></header>`;
    S.letter = `<section><div class="wrap">${emblem}${cover ? print(cover, pair ? 'صورة العروسين' : 'صورة') : ''}<div><h2 class="sc" data-rv>${T('letter', esc(d.greeting || 'أحبّاءنا الأعزاء'))}</h2>${d.hosts || d.intro ? `<p class="lead" data-rv="1">${esc(d.hosts || '')} ${esc(d.intro || '')}</p>` : ''}${d.welcome ? `<p class="lead" data-rv="2" data-read>${nl(d.welcome)}</p>` : ''}</div></div></section>`;
    if (events.length) S.events = `<section class="it-free"><div class="wrap"><h2 class="sc it-h" data-rv>${T('events', 'المناسبات')}</h2>${events.map((e, i) => { const x = fmt(e.date, e.time, d.months); return `<article class="it-ev" data-rv="${i % 2}">${e.date ? `<i class="it-lamp" aria-hidden="true">${+String(e.date).slice(8, 10)}</i>` : ''}<p class="it-note">${['النوتة الأولى', 'نوتة القلب', 'نوتة القاعدة'][Math.min(i, 2)]}</p><h3>${esc(e.name)}</h3><p>${esc(x.day)}، ${esc(x.greg)}</p><p class="m">${esc(x.hijri)}</p><p>الساعة ${esc(x.time)}</p><p><b>${esc(e.venue)}</b></p>${e.address ? `<p class="m">${esc(e.address)}</p>` : ''}${evBtns(e)}</article>`; }).join('')}</div></section>`;
    const verse = d.showVerse && d.verse;
    S.band1 = verse ? `<section><div class="wrap">${emblem}<p class="lead" data-rv style="font-family:'Amiri',serif;margin:0 auto">﴿ ${esc(d.verse)} ﴾</p></div></section>` : photos[1] ? `<section class="it-free"><div class="it-band">${print(photos[1], 'صورة')}</div></section>` : '';
    S.band2 = '';
    if (d.story) S.story = `<section><div class="wrap">${emblem}<h2 class="sc" data-rv>${T('story', 'ومن هنا تبدأ حكايتنا')}</h2><p class="lead" data-read>${esc(d.story).replace(/\n/g, '<br>')}</p></div></section>`;
    const gp = photos.slice(verse ? 1 : 2), N = gp.length;
    S.gallery = N ? `<section><div class="wrap it-pan">${emblem}<h2 class="sc" data-rv>${T('gallery', 'من قصتنا')}</h2><div class="it-gal" role="group" aria-label="صور">${gp.map((u, i) => `<figure style="--q:${i ? 1 : 0};z-index:${i + 1}"${i ? ' aria-hidden="true"' : ''}><img src="${esc(u)}" alt="صورة ${i + 1}" loading="lazy" draggable="false"></figure>`).join('')}</div>${N > 1 ? `<div class="it-nav"><button type="button" data-go="-1" aria-label="السابق">${ar('M15 5l-7 7 7 7')}</button><span aria-live="polite" dir="ltr">1 / ${N}</span><button type="button" data-go="1" aria-label="التالي">${ar('M9 5l7 7-7 7')}</button></div>` : ''}</div></section>` : '';
    S.closing = `<footer class="lx-close it-end"><div class="wrap"><p class="sc" data-rv>${esc(d.closing || 'نتمنى أن نراكم')}</p><p class="nm${size}" data-rv="1">${NM(d, ' و', esc)}</p>${lt ? `<p class="it-at" data-rv="2">${esc(lt.day)}، ${esc(lt.greg)}<br><span>الساعة ${esc(lt.time)}</span></p>` : ''}</div><p class="by">صُنعت بحب مع <b>وعد</b></p></footer>`;
    // the open stretches, the last one first: to the tie, past the cloth, to the couple. A missing section hands its place on
    const gap = (keys, n) => { const k = keys.find(k => typeof S[k] === 'string' && S[k]); if (k) S[k] = S[k].replace(/^<(section|footer)([^>]*)>/, (m, t, a) => `<div class="it-gap" data-sea="${n}" aria-hidden="true"></div>${m}`); };
    gap(['gallery', 'wishes', 'rsvp', 'closing'], 3); gap(['band1', 'story', 'gallery', 'rsvp', 'closing'], 2); gap(['countdown', 'events', 'timeline', 'band1', 'story', 'gallery', 'rsvp', 'closing'], 1);
  }

  // s, the place of the story: 0 the flask, 1 the rings, 2 the two colours in the glass, 3 what the scent is made of, 4 the flask among more flowers
  const filmOf = (M, s) => M.open + (M.end - M.open) * SC.clamp(s, 0, 4) / 4;
  // the words of the label, drawn once for each of the two: the invitation and the farewell
  function label(o) {
    const c = document.createElement('canvas'); c.width = 720; c.height = 792; const g = c.getContext('2d'), rtl = o.rtl !== false; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.direction = rtl ? 'rtl' : 'ltr';
    const wrap = (txt, w) => { const L = ['']; String(txt).split(/\s+/).forEach(x => { const q = (L[L.length - 1] + ' ' + x).trim(); if (g.measureText(q).width > w && L[L.length - 1]) L.push(x); else L[L.length - 1] = q; }); return L; };
    // short lines above the names: they follow the arch, so the first one is the shorter
    g.fillStyle = o.li; let fs = 44; const fits = (txt, w, max, from, to) => { let L; for (fs = from; fs >= to; fs -= 1) { g.font = `500 ${fs}px "${o.fb}"`; L = wrap(txt, w); if (L.length <= max && L.every(x => g.measureText(x).width <= w)) return L; } fs = to; return null; };
    // nothing is ever cut off: first smaller, then one line more, and in the end as small as it has to be
    const small = (txt, w, max, more) => fits(txt, w, max, 45, 34) || fits(txt, w * (more > 2 ? .92 : 1), more, 34, 24) || fits(txt, w, more, 24, 9) || [txt];
    const H = small(o.top, 430, 2, 3), n0 = String(o.names[0] || ''); let y0 = 200; { const f0 = g.font; g.font = `600 74px ${/[A-Za-z]/.test(n0) ? '"Cormorant Garamond"' : `"${o.fs}"`}`; if (o.names.length > 1 && /\s/.test(n0) && g.measureText(n0).width > 560) y0 = 184; g.font = f0; } H.forEach((x, i) => g.fillText(x, 360, y0 + (i - (H.length - 1)) * fs * 1.25));
    const N = o.names, F = (x, z, w) => { const la = /[A-Za-z]/.test(x), f = la ? '"Cormorant Garamond"' : `"${o.fs}"`; let q = z; for (; q > 14; q -= 2) { g.font = `600 ${q}px ${f}`; if (g.measureText(x).width <= w) break; } return q; };
    const two = x => { const W = x.split(/\s+/); let b = null, m = 1e9; for (let i = 1; i < W.length; i++) { const L = [W.slice(0, i).join(' '), W.slice(i).join(' ')], k = Math.max(g.measureText(L[0]).width, g.measureText(L[1]).width); if (k < m) { m = k; b = L; } } return b; };
    // a name that would become too small on one line stands on two
    const put = (x, z, y, up) => { if (F(x, 122, 560) < 74 && /\s/.test(x)) { const L = two(x), z2 = up ? 66 : 54, q = Math.min(F(L[0], z2, 540), F(L[1], z2, 540)); L.forEach((t, i) => { F(t, q, 540); g.fillText(t, 360, up ? y + (i - 1) * q * 1.02 : 469 + i * q * .94); }); } else { F(x, z, 560); g.fillText(x, 360, y); } };
    g.fillStyle = o.la; if (N.length > 1) { const z = Math.min(F(N[0], 122, 560), F(N[1], 122, 560)), za = Math.max(z, F(N[0], 122, 560) * .86), zb = Math.max(z, F(N[1], 122, 560) * .86); put(N[0], za, 334, true); put(N[1], zb, 496, false); g.fillStyle = o.gd; const am = rtl && !/[A-Za-z]/.test(N[0]) ? 'و' : '&'; g.font = am === '&' ? '500 62px "Cormorant Garamond"' : `500 50px "${o.fs}"`; g.fillText(am, 360, 404); g.strokeStyle = o.gd; g.lineWidth = 2.5; [-1, 1].forEach(d => { g.beginPath(); g.moveTo(360 + d * 52, 389); g.lineTo(360 + d * 150, 389); g.stroke(); }); }
    else { const L = N[0].length > 9 && /\s/.test(N[0]) ? wrap2(N[0]) : [N[0]]; L.forEach((x, i) => { F(x, L.length > 1 ? 120 : 160, 560); g.fillText(x, 360, L.length > 1 ? 352 + i * 138 : 420); }); }
    g.fillStyle = o.gd; g.save(); g.translate(360, 548); g.rotate(Math.PI / 4); g.fillRect(-6, -6, 12, 12); g.restore(); g.strokeStyle = o.gd; g.lineWidth = 2.5; [-1, 1].forEach(d => { g.beginPath(); g.moveTo(360 + d * 22, 548); g.lineTo(360 + d * 110, 548); g.stroke(); });
    g.fillStyle = o.li; const D = o.date ? small(o.date, 560, 1, 1) : [], A = o.at ? small(o.at, 520, 1, 2) : [], fa = fs, up = A.length > 1 ? 8 : 0; A.forEach((x, i) => g.fillText(x, 360, A.length > 1 ? 634 + i * fa * 1.18 : 658)); if (D.length) { small(o.date, 560, 1, 1); g.fillText(D[0], 360, 606 - up); }
    c.dataset.v = String(++stamp); return c;
  }
  let stamp = 0; const wrap2 = x => { const w = x.split(/\s+/); return [w[0], w.slice(1).join(' ')]; };
  const splitNames = t => t.split(/\s*&\s*/).map(x => x.trim()).filter(Boolean);

  const fontOf = wi => (getComputedStyle(wi).getPropertyValue('--fs') || '').split(',')[0].replace(/["']/g, '').trim() || 'El Messiri';
  const fontOf2 = wi => (getComputedStyle(wi).getPropertyValue('--fb') || '').split(',')[0].replace(/["']/g, '').trim() || 'Tajawal';
  const ready = (font, text) => Promise.race([Promise.all([document.fonts.load(`40px "${font}"`, text || 'وعد'), document.fonts.load('600 40px "Cormorant Garamond"', '&'), document.fonts.load('500 40px "Tajawal"', 'وعد')]), new Promise(r => setTimeout(r, 1800))]).catch(() => {});
  const textOf = e => (e ? e.textContent : '').replace(/\s+/g, ' ').replace(/ ?& ?/, ' & ').trim();

  // the two labels of an invitation, from its own words
  function artOf(wi, tpl, dir, f) { // f: the two fonts, for a page that is not on the screen
    const A = [], V = vars(tpl), txt = q => textOf(wi.querySelector(q)), look = { fs: f ? f.s : fontOf(wi), fb: f ? f.b : fontOf2(wi), li: V['--li'], la: V['--la'], gd: V['--gd'], rtl: dir > 0 };
    const two = q => { const e = wi.querySelector(q), p = e ? e.innerHTML.split(/<br\s*\/?>/).map(x => { const n = document.createElement('i'); n.innerHTML = x; return textOf(n); }) : []; return { date: p[0] || '', at: p[1] || '' }; };
    return k => { if (!A[k]) { const n = splitNames(txt('.st-hero .names')); A[k] = label(Object.assign({}, look, { names: n.length ? n : [''] }, k ? { top: txt('.it-end .sc') } : { top: txt('.it-hl') }, two(k ? '.it-end .it-at' : '.it-dt'))); } return A[k]; };
  }

  function mount(wi, frame, tpl, scroller) {
    if (tpl.st !== 'itr') return;
    Object.entries(vars(tpl)).forEach(([k, v]) => wi.style.setProperty(k, v));
    const stage = document.createElement('div'); stage.className = 'it-stage'; wi.prepend(stage); const veil = document.createElement('div'); veil.className = 'it-veil';
    if (frame) { const x = scroller.clientHeight || 588; stage.style.height = x + 'px'; stage.style.marginBottom = -x + 'px'; }
    const guest = { on: false }, dir = wi.dir === 'ltr' ? -1 : 1, rm = SC.RM(), gaps = [...wi.querySelectorAll('.it-gap')], end = wi.querySelector('.it-end'), hero = wi.querySelector('.st-hero');
    let last = null, was = 0, vh = 0, s = 0, fl = null, seen = false, vel = 0, grab = false, tw = null;
    // the first scroll already leads through the arch; every open stretch then takes the way on
    const story = ft => { let x = .34 * SC.clamp((ft - wi.getBoundingClientRect().top) / Math.max(1, vh * 1.25), 0, 1); const step = (to, p) => { x += (to - x) * SC.clamp(p, 0, 1); }; gaps.forEach(g => { const r = g.getBoundingClientRect(); step(+g.dataset.sea, (vh * .80 - (r.top - ft)) / (r.height * .74)); }); if (end) step(4, (vh * 1.5 - (end.getBoundingClientRect().top - ft)) / (vh * 1.36)); return x; };
    const open = [hero, ...gaps, end].filter(Boolean), words = ft => { const h = stage.clientHeight || 1, H = frame ? h : Math.min(h, innerHeight); let c = 0, m = 0; open.forEach(g => { const r = g.getBoundingClientRect(), v = Math.max(0, Math.min(r.bottom - ft, H) - Math.max(r.top - ft, 0)); c += v / H; if (g === hero || g === end) m = Math.max(m, v / r.height); }); return 1 - E(Math.max(c, m), .84, .99); }; // the veil stays until the last line of the page has left
    // the words of the label step back while a line of the page still stands over them
    const clear = ft => { const h = hero ? hero.getBoundingClientRect() : null, a = h ? E((h.bottom - ft) / vh, .25, .55) : 0; let c = 0; [...gaps, end].filter(Boolean).forEach(g => { const r = g.getBoundingClientRect(); const v = Math.min(r.bottom - ft, vh) - Math.max(r.top - ft, 0); c = Math.max(c, v / (g === end ? Math.min(vh, r.height) : vh)); }); return Math.max(a, E(c, .86, .99)); };
    gallery(wi, dir); drain(wi); const font = fontOf(wi), most = wi.classList.contains('boxed') ? .18 : tpl.dark ? .76 : .74;
    const art = artOf(wi, tpl, dir);
    // the film did not come: its poster stays behind the page, blurred and veiled wherever there are words
    const flat = () => { stage.append(veil); veil.classList.add('it-flat'); wi.classList.add('it-bare'); const on = frame ? scroller : window, set = () => { if (!wi.isConnected) { on.removeEventListener('scroll', set); window.removeEventListener('resize', set); return; } veil.style.opacity = (words(frame ? scroller.getBoundingClientRect().top : 0) * (most > .5 ? .90 : .45)).toFixed(3); }; on.addEventListener('scroll', set, { passive: true }); window.addEventListener('resize', set); set(); };
    const start = () => { if (!stage.isConnected) return; stage.append(veil); fl = FM.create(stage, { near: .585,
      id: 'itr', va: tpl.va || '', poster: poster(tpl), art, petals: true, fail: flat, still: rm, from: 120, bg: tpl.p.bg, ready: () => requestAnimationFrame(() => wi.classList.add('b3')),
      skip: () => { if (fl && fl.ready() && (frame || document).querySelector('.op:not(.gone)')) return true; const r = stage.getBoundingClientRect(); return r.bottom <= 0 || r.top >= innerHeight; },
      tick(S, now, dt) {
        const ft = frame ? scroller.getBoundingClientRect().top : 0, t = ft - wi.getBoundingClientRect().top; vh = stage.clientHeight; seen = true;
        const d = last == null ? 0 : t - last, snap = last == null || rm || Math.abs(d) > vh * 1.6, q = story(ft), k = 1 - Math.exp(-Math.min(.12, (now - was) / 1000) * 6.5); was = now;
        const s0 = s; s = snap ? q : SC.lerp(s, q, k); if (Math.abs(s - q) < .0006) s = q; if (rm) s = Math.round(s); if (s !== s0) S.v = s - s0; stage.dataset.s = s.toFixed(2);
        S.f = filmOf(fl.meta(), s); S.art = s > 2 ? 1 : 0; const w = words(ft); S.words = Math.round((snap ? clear(ft) : SC.lerp(S.words == null ? 1 : S.words, clear(ft), Math.min(1, k * 1.6))) * 50) / 50; S.soft = snap ? w : SC.lerp(S.soft, w, Math.min(1, k * 1.3)); veil.style.opacity = (S.soft * most).toFixed(3); S.petals = (1 - S.soft) * (1 - sm(.12, .5, s) * (1 - sm(3.5, 3.9, s))); if (d) S.gust = SC.clamp(S.gust + d / vh * .5, -.6, .6); last = t;
        turning(S, dt, now);
      }
    }); };
    // turned by hand: it follows the finger, runs on, slows down by friction and comes to rest with the label in front
    const turning = (S, dt, now) => {
      if (S.spin == null) return; if (s > .10 && !grab) { S.spin = null; vel = 0; tw = null; return; }
      if (tw) { const x = Math.min(1, (now - tw.t) / 3000), e = x < .25 ? x * x * 2.2857 : 1 - Math.pow(1 - x, 2.2) * 1.6147 * (1 - .0) ; S.spin = tw.a + (tw.b - tw.a) * sm(0, 1, Math.pow(x, .72)); if (x >= 1) { S.spin = null; tw = null; } return; }
      if (grab) return; const home = Math.round(S.spin + vel * .35); vel += ((home - S.spin) * 9 - vel * 4.2) * dt; vel = SC.clamp(vel, -2.2, 2.2); S.spin += vel * dt; if (Math.abs(S.spin - Math.round(S.spin)) < .0012 && Math.abs(vel) < .02) { S.spin = null; vel = 0; }
    };
    const can = () => fl && fl.ready() && !rm && s < .10, spinTo = () => { if (!can() || tw) return; fl.turn(); const S = fl.state, a = S.spin == null ? 0 : S.spin % 1; S.spin = a; tw = { a, b: Math.ceil(a + .5), t: performance.now() }; S.gust = .35; };
    // the film waits behind the opening until the guest has touched it, so the opening has the line for itself
    const go = () => ready(font, textOf(wi.querySelector('.names'))).then(start);
    // the opening is laid over the page only after this has run, so look for it a moment later
    setTimeout(() => { const op = (frame || document).querySelector('.op:not(.gone)'); if (!op || op.classList.contains('go') || rm) return go(); let on = false; const g1 = () => { if (on) return; on = true; mo.disconnect(); clearInterval(iv); go(); }, mo = new MutationObserver(() => { if (op.classList.contains('gone')) g1(); else if (op.classList.contains('go')) setTimeout(g1, 900); }), iv = setInterval(() => { if (!op.isConnected) g1(); }, 700); mo.observe(op, { attributes: true, attributeFilter: ['class'] }); }, 0);
    if (hero) { let p = null; hero.addEventListener('pointerdown', e => { if (!e.target.closest('a,button')) { p = { x: e.clientX, y: e.clientY, side: false, a: 0, lx: e.clientX, lt: e.timeStamp }; if (can()) fl.turn(); } });
      hero.addEventListener('pointermove', e => { if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; if (!p.side) { if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { p = null; return; } if (Math.abs(dx) < 8 || !can()) return; p.side = true; grab = true; tw = null; vel = 0; p.a = fl.state.spin == null ? 0 : fl.state.spin; p.x = e.clientX; try { hero.setPointerCapture(e.pointerId); } catch (x) {} } const dt = Math.max(8, e.timeStamp - p.lt) / 1000; vel = SC.lerp(vel, (e.clientX - p.lx) / stage.clientWidth * .62 / dt, .4); p.lx = e.clientX; p.lt = e.timeStamp; fl.state.spin = p.a + (e.clientX - p.x) / stage.clientWidth * .62; });
      const off = e => { if (p && !p.side && e.type === 'pointerup') spinTo(); if (p && p.side && e.timeStamp - p.lt > 90) vel = 0; p = null; grab = false; }; hero.addEventListener('pointerup', off); hero.addEventListener('pointercancel', off); }
    if (end) end.addEventListener('pointerup', e => { if (fl && !rm && !e.target.closest('a,button')) fl.state.gust = .5; });
    const tap = hero && hero.querySelector('.it-tap'); if (tap) tap.addEventListener('click', spinTo);
    replies(wi, guest);
  }

  // the level of the flask and the vials: what is left of the days (of a hundred), the hours, the minutes, the seconds
  function drain(wi) {
    const L = [...wi.querySelectorAll('.lx-cd b')], of = [100, 24, 60, 60]; if (!L.length) return; const set = () => { if (!wi.isConnected && set.n++ > 3) return clearInterval(id); L.forEach((b, i) => { let x = b.parentElement.querySelector('i'); if (!x) return; x.style.setProperty('--lv', Math.min(1, Math.max(.06, (+b.dataset.lvv || 0) / of[i])).toFixed(3)); }); };
    L.forEach(b => { const w = document.createElement('i'); w.setAttribute('aria-hidden', 'true'); const h = document.createElement('u'); h.className = 'it-lv'; h.append(w); b.before(h); }); set.n = 0;
    const read = () => { L.forEach(b => { b.dataset.lvv = String(b.textContent || '0').replace(/[٠-٩]/g, x => x.charCodeAt(0) - 1632); }); set(); }; read(); const id = setInterval(read, 1000);
  }

  // an accepted reply hangs a tag on the flask, kept for the guest. The state is read from the form that the invitation itself fills
  const BOAT = '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 36V23c0-7 4-9 10-9s10 2 10 9v13q0 1-1 1H11q-1 0-1-1ZM17 14v-4h6v4M20 3l4 3-1 4h-6l-1-4Z"/><path d="M20 32c-3-2-4.500-3.600-4.500-5.400A2.400 2.400 0 0 1 20 25.300a2.400 2.400 0 0 1 4.500 1.300C24.500 28.400 23 30 20 32Z" fill="currentColor" stroke="none"/></svg>';
  function replies(wi, guest) {
    const form = wi.querySelector('#rsvp form'), done = form && form.querySelector('.done'); if (!done) return;
    const show = () => { const b = form.querySelector('[data-att="yes"]'), yes = !done.hidden && !!b && b.getAttribute('aria-pressed') === 'true', box = form.querySelector('.it-boat'); guest.on = yes; if (!yes) { if (box) box.remove(); return; } if (box) return; const n = document.createElement('p'); n.className = 'it-boat'; n.setAttribute('role', 'status'); n.innerHTML = BOAT + '<span>حُفظت لكم قارورة من عطرهما</span>'; done.after(n); };
    show(); new MutationObserver(show).observe(done, { childList: true, attributes: true, attributeFilter: ['hidden'] });
  }

  // the photos: swipe or use the buttons
  function gallery(wi, dir) {
    wi.querySelectorAll('.it-gal').forEach(el => {
      const F = [...el.children], nav = el.nextElementSibling, n = F.length, has = nav && nav.matches('.it-nav'); let i = 0, x0 = null, dx = 0;
      const lay = f => F.forEach((e, j) => { const o = j - i + f, a = Math.min(3, Math.abs(o)); e.style.setProperty('--q', (SC.clamp(o, -1, 1) * -dir).toFixed(3)); e.style.setProperty('--a', Math.min(2.4, a).toFixed(3)); e.style.setProperty('--v', a <= 1.02 ? 'visible' : 'hidden'); e.style.setProperty('--vd', a <= 1.02 ? '0s' : '.9s'); e.style.zIndex = 20 - Math.round(a * 4); });
      const show = k => { i = SC.clamp(k, 0, n - 1); lay(0); F.forEach((e, j) => e.toggleAttribute('aria-hidden', j !== i)); if (has) { nav.children[1].textContent = `${i + 1} / ${n}`; nav.children[dir > 0 ? 2 : 0].disabled = !i; nav.children[dir > 0 ? 0 : 2].disabled = i === n - 1; } };
      if (has) nav.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) show(i - b.dataset.go * dir); }); // in Arabic the next one waits on the left
      el.addEventListener('pointerdown', e => { x0 = e.clientX; dx = 0; el.classList.add('drag'); });
      el.addEventListener('pointermove', e => { if (x0 == null) return; dx = e.clientX - x0; lay(-dx * dir / el.clientWidth); });
      const upp = e => { if (x0 == null) return; x0 = null; el.classList.remove('drag'); if (e.type === 'pointerup' && Math.abs(dx) < 6) return show(i === n - 1 ? 0 : i + 1); show(Math.abs(dx) > 36 ? i + Math.sign(dx) * dir : i); };
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => el.addEventListener(t, upp)); show(0);
    });
  }

  // the «perfumemist» opening: the back of the flask, two colours lying one on the other; a touch, and it turns until the names stand in front
  const OPEN_CSS = `.op-perfumemist .hgl{position:absolute;inset:0;background-position:center;background-size:cover}.op-perfumemist .hgl canvas{position:absolute;inset:0;width:100%;height:100%}
  .op-perfumemist .hgl-n{position:absolute;inset:54% 0 auto;text-align:center;font-size:clamp(30px,8vw,52px);line-height:1.3;z-index:2}.op-perfumemist .hgl-n small{display:block;font-size:.4em}.op-perfumemist.gl3 .hgl-n{width:1px;height:1px;overflow:hidden;clip-path:inset(50%);inset:0}
  .op-perfumemist>.to{top:3%!important}.op-perfumemist>.hint{bottom:2.5%!important}
  .op-perfumemist>.to,.op-perfumemist>.hint{width:max-content;max-width:84%;inset-inline:0;margin-inline:auto;padding:7px 20px;border-radius:99px;background:color-mix(in srgb,var(--pc) 94%,transparent);color:var(--pi)!important}`;
  const scene = (p, o) => ({
    wait: SC.RM() ? 50 : 10500,
    html: `<div class="hgl"></div><div class="hgl-n">${o.nm}<small>${o.date || ''}</small></div>`,
    after(d) {
      if (!document.getElementById('waad-perfumemist-css')) { const s = document.createElement('style'); s.id = 'waad-perfumemist-css'; s.textContent = OPEN_CSS; document.head.appendChild(s); }
      const own = o.tpl && o.tpl.st === 'itr', tpl = own ? o.tpl : window.WaadTemplates.resolve(o.tpl && o.tpl.dark && window.WaadTemplates.byId('itroud') ? 'itroud' : 'itr', [], null), V = vars(tpl); d.style.setProperty('--pc', p.card); d.style.setProperty('--pi', p.ink);
      const host = d.querySelector('.hgl'), nm = d.querySelector('.hgl-n'), ne = nm.querySelector('.nm') || nm, font = (tpl.f && tpl.f.s) || fontOf(ne), dir = (o.data && o.data.lang === 'en') || document.documentElement.dir === 'ltr' ? -1 : 1; nm.style.color = V['--la']; let a = null;
      // the same words as on the page underneath; alone (in the picture of the openings) only the names and the date
      const art = () => { if (a) return a; const wi = (d.parentNode && d.parentNode.querySelector('.wi.st-itr')) || document.querySelector('.wi.st-itr'); if (wi && wi.querySelector('.st-hero')) return (a = artOf(wi, tpl, wi.dir === 'ltr' ? -1 : 1)(0)); return (a = label({ names: splitNames(textOf(ne)), top: '', date: o.date || '', at: '', fs: font, fb: (tpl.f && tpl.f.b) || 'Tajawal', li: V['--li'], la: V['--la'], gd: V['--gd'], rtl: dir > 0 })); };
      let fl = null, hold = 0, fade = 0, done = null, broke = false; ready(font, textOf(ne)).then(() => { if (!host.isConnected) return; fl = FM.create(host, { id: 'itr', va: tpl.va || '', poster: poster(tpl), from: 0, way: false, near: .585, art, bg: tpl.p.bg, fail: () => { host.style.backgroundImage = `url(${poster(tpl)})`; broke = true; if (done) { const e = done; done = null; setTimeout(e, 500); } }, ready: () => d.classList.add('gl3'), tick(S, now) { if (hold) { S.hold = Math.min(1, (now - hold) / fade); if (S.hold >= 1 && done) { const e = done; done = null; setTimeout(e, 1000); } } } }); fl.cue(); if (d._go) d._go(); });
      d._until = end => { const run = () => broke ? setTimeout(end, 500) : (fl.cue().playbackRate = d.pace || 1, fl.play()).then(ok => { hold = performance.now(); fade = ok ? 420 : 1100; done = end; }); if (fl) run(); else d._go = run; };
      const gone = new MutationObserver(() => { if (d.classList.contains('gone')) { gone.disconnect(); setTimeout(() => fl && fl.stop(), 900); } }); gone.observe(d, { attributes: true, attributeFilter: ['class'] });
    }
  });

  window.WaadItr = { patch, mount, filmOf, label, artOf, ready, ensureCss, vars, poster, scene };
})();
