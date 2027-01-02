/* Waad — «mahara»: the invitation around a shell and its pearl (mahara3d.js). It opens with weight and the names stand over it;
   scrolling goes down to the water, along the mother of pearl and close to the pearl, and ends when the shell half closes over its
   light. The guest can turn it. Drawn both ways: straight on the scene, or in cards (.boxed). Also the «shellopen» opening. */
(function () {
  'use strict';
  const SC = window.WaadScene, W3 = window.WaadMahara3D, E = SC.ease;
  const CSS = `
  .wi.wi.st-mahara{overflow:clip;--rim:var(--ln3,#D9A184);--hl:color-mix(in srgb,var(--rim) 55%,transparent);--glass:color-mix(in srgb,var(--card) 94%,transparent);--veil:color-mix(in srgb,var(--vl,var(--so)) 95%,transparent)}
  .st-mahara .m-stage{position:sticky;top:0;height:100vh;height:100lvh;margin-bottom:-100vh;margin-bottom:-100lvh;z-index:0;overflow:hidden;background:var(--bg) var(--poster) 50% 50%/cover no-repeat;pointer-events:none}
  /* the still picture behind the live one, for the moment before it is ready and for devices without WebGL */
  @media(min-aspect-ratio:11/20){.st-mahara .m-stage{background:var(--bg)}.st-mahara .m-stage:before{content:"";position:absolute;inset:0;margin:auto;aspect-ratio:1/2;background:var(--poster) 50% 50%/100% 100% no-repeat;-webkit-mask:linear-gradient(90deg,transparent,#000 14% 86%,transparent);mask:linear-gradient(90deg,transparent,#000 14% 86%,transparent)}}
  /* the same parts in cards, when the invitation asks for them */
  /* a section: a sheet with the edge of a scallop above, and the lines of its growth under that edge */
  .wi.wi.st-mahara.boxed section:not(.m-free)>.wrap,.wi.wi.st-mahara.boxed .m-ev{position:relative;width:calc(100% - 36px);box-sizing:border-box;max-width:490px;margin-inline:auto;padding:58px 28px 44px;border-radius:0 0 34px 34px;background:var(--card);-webkit-mask:radial-gradient(circle at 50% 100%,#000 69%,transparent 71%) 50% 0/36px 18px repeat-x,linear-gradient(#000,#000) 0 17px/100% calc(100% - 17px) no-repeat;mask:radial-gradient(circle at 50% 100%,#000 69%,transparent 71%) 50% 0/36px 18px repeat-x,linear-gradient(#000,#000) 0 17px/100% calc(100% - 17px) no-repeat}
  .wi.wi.st-mahara.boxed section:not(.m-free)>.wrap:before,.st-mahara.boxed .m-ev:before{content:"";position:absolute;inset:12px 0 auto;height:26px;background:radial-gradient(circle at 50% 100%,transparent 66%,var(--rim) 68% 71%,transparent 73%) 50% 0/36px 18px repeat-x,radial-gradient(circle at 50% 100%,transparent 66%,var(--hl) 68% 71%,transparent 73%) 50% 8px/36px 18px repeat-x;pointer-events:none}
  /* countdown: four pearls */
  .wi.wi.st-mahara.boxed .lx-cd{gap:10px;margin:14px 0 14px}.wi.wi.st-mahara.boxed .lx-cd em{display:none}
  .wi.wi.st-mahara.boxed .lx-cd div{position:relative;flex:1 1 0;min-width:0;max-width:112px;aspect-ratio:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;padding:0;border:0;border-radius:50%;background:radial-gradient(circle at 32% 24%,#fff 4%,#FFFBF6 22%,#F9EDE8 52%,#EBD9E0 78%,#D9CCE0 100%);-webkit-mask:none;box-shadow:0 12px 18px -10px var(--shade),inset 0 -6px 12px -6px rgba(150,150,200,.5)}
  .wi.wi.st-mahara.boxed .lx-cd b{font-size:clamp(20px,6.2cqi,34px);line-height:1.1;font-weight:500;color:#4A3550}.wi.wi.st-mahara.boxed .lx-cd span{font-size:12px;color:#5C4862}
  .wi.wi.st-mahara.boxed h2.m-h{width:max-content;max-width:88%;box-sizing:border-box;margin:0 auto 12px;padding:6px 38px 12px;border-radius:99px;background:var(--glass);box-shadow:0 16px 26px -18px var(--shade)}
  .wi.wi.st-mahara.boxed section.m-free>.wrap{padding:0}
  .wi.wi.st-mahara.boxed .m-ev{margin-top:22px;padding:52px 24px 38px}
  .st-mahara.boxed .m-ev h3{font-family:var(--fs);font-weight:400;font-size:clamp(28px,8.4cqi,36px);margin:4px 0 6px}
  .st-mahara.boxed .m-ev .sti{width:46px;height:46px;color:var(--ac)}
  .st-mahara.boxed .m-ev p{margin:4px 0}.st-mahara.boxed .m-ev p.m{color:var(--mu);font-size:14.5px}
  @container (min-width:1000px){
    W.st-mahara.boxed section:not(.m-free)>.wrap{max-width:860px;padding:70px 78px 60px}W.st-mahara.boxed .m-ic{width:132px;height:84px}
    W.st-mahara.boxed [data-s=letter]>.wrap:has(.m-ph){max-width:980px;display:grid;grid-template-columns:350px 1fr;gap:0 58px;align-items:center;padding:72px 58px 58px}W.st-mahara.boxed [data-s=letter]>.wrap:has(.m-ph)>.m-ic{grid-column:1/-1}
    W.st-mahara.boxed [data-s=events]>.wrap{max-width:1000px;align-items:stretch}W.st-mahara.boxed [data-s=events]>.wrap>.m-h{flex:0 0 auto;margin-inline:30%}
    W.st-mahara.boxed [data-s=events]>.wrap>.m-ev{flex:0 1 calc(50% - 26px);max-width:450px;min-width:0;margin-inline:0;padding:64px 40px 48px}
    W.st-mahara.boxed .lx-cd{gap:38px}W.st-mahara.boxed .lx-cd div{flex:0 1 136px;max-width:136px}W.st-mahara.boxed .lx-cd b{font-size:46px}W.st-mahara.boxed .lx-cd span{font-size:15px}
  }
  @media(orientation:landscape){.st-mahara .m-stage:before{margin:0;inset-inline-end:8%;inset-inline-start:auto}}
  .st-mahara .m-stage canvas{opacity:0;transition:opacity .5s}.st-mahara .m-stage canvas[data-ready]{opacity:1}
  .st-mahara>:not(.m-stage,.mus,.wlang){position:relative;z-index:1}
  .wi.wi.st-mahara section{padding:44px 0 30px;background:none}
  .wi.wi.st-mahara h2.sc{font-family:var(--fs);font-weight:400;font-size:clamp(30px,9cqi,42px)}
  /* the whole garden goes calm while there is something to read; the words lie straight on it */
  .st-mahara .m-veil{position:absolute;inset:0;background:var(--vl,var(--bg));opacity:0;z-index:2;pointer-events:none}
  .wi.wi.st-mahara:not(.boxed) :is(section,.m-end){text-shadow:0 0 12px var(--vl)}.wi.wi.st-mahara:not(.boxed) :is(p.m,.lead,.lx-card p){color:var(--ink)}
  .wi.wi.st-mahara:not(.boxed) section>.wrap{position:relative;width:100%;max-width:none;box-sizing:border-box;margin:0;padding:34px max(28px,50% - 245px) 44px;border:0;border-radius:0;box-shadow:none;background:none}
  .st-mahara .m-ic{display:block;width:104px;height:66px;margin:0 auto 8px;color:var(--ac)}.st-mahara .m-ic svg{display:block;width:100%;height:100%;overflow:visible}
  .st-mahara .m-ic .w{color:var(--rim)}.st-mahara .m-ic .s{stroke-dasharray:1}
  .wi.st-mahara .lx-card{border:0;background:none;box-shadow:none;padding:6px 0 0;margin:0}.wi.st-mahara .lx-card .lx-notch{display:none}
  .wi.wi.st-mahara .lx-card:has(>.lx-pill){margin-top:30px;padding-top:38px}
  .wi.wi.st-mahara .b{border-radius:99px}
  /* hero and closing: the words stand in the opening of the arch, the names between them */
  .wi.wi.st-mahara .st-hero,.wi.wi.st-mahara .m-end{--tg:0 0 4px var(--gl),0 0 12px var(--gl),0 0 22px var(--gl);position:relative;min-height:100svh;display:flex;flex-direction:column;justify-content:flex-start;align-items:center;padding:11svh 20px 0!important;box-sizing:border-box;background:none;text-align:center;touch-action:manipulation}
  .wi.in-frame.in-frame.st-mahara .st-hero{min-height:590px;padding-top:58px!important}.wi.in-frame.st-mahara :is(.m-hl,.m-end .sc,.lx-to){font-size:14.5px;line-height:1.4}
  .wi.wi.st-mahara :is(.st-hero .lx-to,.m-hl,.m-dt,.m-tap,.m-end .sc,.m-end .m-at,.m-end .by){color:var(--sky)!important;font-weight:500;text-shadow:var(--tg)}
  .st-mahara .st-hero .lx-to{margin:0 0 2px;padding:0;background:none;border:0;box-shadow:none;font-size:16px}
  .st-mahara .m-hl,.wi.st-mahara .m-end .sc{margin:0;font-family:var(--fb);font-size:clamp(14.5px,2.1svh,18px);line-height:1.5;max-width:min(62cqi,17em);text-wrap:balance}
  .st-mahara .names,.wi.st-mahara .m-end .nm{position:absolute;top:36svh;left:50%;translate:-50% -50%;width:60cqi;max-width:420px;font-family:var(--fs);font-size:clamp(34px,11cqi,66px);line-height:1.25;margin:0;color:var(--ac);transition:opacity .4s}
  .st-mahara .names.m-long{font-size:clamp(28px,8.5cqi,54px)}.st-mahara .names.m-xlong{font-size:clamp(24px,7cqi,46px)}
  .wi.in-frame.st-mahara :is(.names,.m-end .nm){top:212px}
  .st-mahara .names i{font-style:normal;font-size:.5em;color:inherit;padding:0 .18em;vertical-align:.16em}
  /* once the live picture is up, the names are written in gold in the water; the written ones stay for readers */
  .wi.wi.st-mahara.b3 :is(.names,.m-end .nm){opacity:0!important}
  .st-mahara .m-dt,.wi.st-mahara .m-end .m-at{position:absolute;top:49.5svh;inset-inline:0;margin:0 auto;max-width:12.5em;text-wrap:balance;font-size:18px;line-height:1.6}.st-mahara .m-dt b{font-weight:500}
  .wi.in-frame.st-mahara :is(.m-dt,.m-end .m-at){top:292px}
  .st-mahara :is(.m-dt,.m-end .m-at){isolation:isolate}.st-mahara :is(.m-dt,.m-end .m-at):before{content:"";position:absolute;inset:-34px -52px;z-index:-1;background:radial-gradient(closest-side,var(--gs) 20%,transparent);pointer-events:none}
  .st-mahara .m-tap{position:absolute;bottom:max(2.2svh,16px);left:50%;translate:-50% 0;display:flex;align-items:center;gap:8px;width:max-content;min-height:44px;padding:6px 20px;border:0;cursor:pointer;background:none;font:500 14.5px var(--fb)}
  .wi.in-frame.st-mahara .m-tap{bottom:8px}.st-mahara .m-tap svg{width:20px;height:20px;color:inherit}
  .st-mahara .m-gap{height:calc(170svh*var(--gp,1));touch-action:pan-y}.wi.in-frame.st-mahara .m-gap{height:calc(960px*var(--gp,1))}
  .st-mahara .m-ph{position:relative;margin:4px auto 28px;max-width:320px;padding:7px;border-radius:50% 50% 30px 30px/36% 36% 30px 30px;background:linear-gradient(135deg,#fff,#F6DEDC 35%,#DDE4F0 62%,#FBF0E6);box-shadow:0 18px 26px -18px var(--shade)}
  .st-mahara .m-ph img{display:block;width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:50% 50% 24px 24px/36% 36% 24px 24px}
  .st-mahara .m-band{width:calc(100% - 44px);max-width:470px;margin:0 auto}.st-mahara .m-band .m-ph{margin:0}
  /* countdown: four numbers hang from one strand, a pearl for each */
  .wi.wi.st-mahara:not(.boxed) .lx-cd{position:relative;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0;margin:26px 0 0;padding-top:46px}.wi.wi.st-mahara:not(.boxed) .lx-cd em{display:none}
  .st-mahara:not(.boxed) .lx-cd:before{content:"";position:absolute;inset:0 -30px auto;height:34px;border-bottom:1.5px solid var(--rim);border-radius:0 0 50% 50%/0 0 100% 100%}
  .wi.wi.st-mahara:not(.boxed) .lx-cd div{position:relative;display:flex;flex-direction:column;align-items:center;gap:2px;min-width:0;max-width:none;padding:14px 0 0;border:0;border-radius:0;background:none;box-shadow:none;-webkit-mask:none}
  .st-mahara:not(.boxed) .lx-cd div:before{content:"";position:absolute;top:-22px;width:20px;height:20px;border-radius:50%;background:radial-gradient(circle at 34% 28%,#fff 8%,#FBEFEA 40%,#DCC9D6 85%);box-shadow:0 4px 7px -3px var(--shade)}.st-mahara:not(.boxed) .lx-cd div:is(:nth-of-type(1),:nth-of-type(4)):before{top:-27px}
  .wi.wi.st-mahara:not(.boxed) .lx-cd b{font-family:var(--fs);font-weight:400;font-size:clamp(34px,11cqi,58px);line-height:1.15;color:var(--ac);font-variant-numeric:tabular-nums}
  .wi.wi.st-mahara:not(.boxed) .lx-cd span{font-size:14.5px;color:var(--ink)}
  .wi.wi.st-mahara:not(.boxed) h2.m-h{margin:0 0 30px}
  /* the events: in the middle of the page, between them the lines of growth */
  .wi.wi.st-mahara:not(.boxed) .m-ev{position:relative;width:100%;max-width:420px;box-sizing:border-box;margin:0 auto;padding:0 0 30px;text-align:center}
  .wi.wi.st-mahara:not(.boxed) .m-ev+.m-ev{padding-top:74px}.wi.wi.st-mahara:not(.boxed) .m-ev:last-child{padding-bottom:0}
  .st-mahara:not(.boxed) .m-ev+.m-ev:before{content:"";position:absolute;top:0;left:50%;width:190px;height:48px;translate:-50% 0;background:radial-gradient(130px 60px at 50% 0,transparent 66%,var(--rim) 67% 69%,transparent 70%),radial-gradient(98px 45px at 50% 0,transparent 66%,var(--rim) 67% 70%,transparent 71%),radial-gradient(66px 30px at 50% 0,transparent 65%,var(--rim) 67% 71%,transparent 73%)}
  .st-mahara:not(.boxed) .m-ev h3{font-family:var(--fs);font-weight:400;font-size:clamp(34px,10cqi,44px);line-height:1.3;margin:0 0 4px}
  .st-mahara:not(.boxed) .m-ev>.sti{width:38px;height:38px;color:var(--ac)}
  .st-mahara:not(.boxed) .m-ev p{margin:4px 0}.wi.wi.st-mahara:not(.boxed) .m-ev .b{background:none;border:0;border-radius:0;box-shadow:none;padding:4px 0;min-width:0;color:var(--ac);text-decoration:underline;text-underline-offset:5px}.wi.wi.st-mahara:not(.boxed) .m-ev p+div{justify-content:center;gap:22px}.st-mahara:not(.boxed) .m-ev p.m{color:var(--mu);font-size:14.5px}
  /* photos: held like the ribs of a shell, they turn round one point below */
  .st-mahara .m-gal{position:relative;width:min(56cqi,280px);aspect-ratio:4/5;margin:34px auto 40px;touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none}
  .wi.wi.st-mahara:not(.boxed) .m-pan{clip-path:inset(0)}
  .st-mahara .m-gal figure{position:absolute;inset:0;margin:0;transform-origin:50% 165%;transform:rotate(calc(var(--o)*15deg)) scale(calc(1 - var(--a)*.05));opacity:calc(2.6 - var(--a));transition:transform .75s cubic-bezier(.3,1.1,.45,1),opacity .4s;pointer-events:none}
  .st-mahara .m-gal.drag figure{transition:none}
  .st-mahara .m-gal img{display:block;width:100%;height:100%;box-sizing:border-box;object-fit:cover;padding:7px;background:linear-gradient(135deg,#fff,#F6DEDC 35%,#DDE4F0 62%,#FBF0E6);border-radius:120px 120px 26px 26px/90px 90px 26px 26px;box-shadow:0 14px 20px -14px var(--shade);pointer-events:none}
  .st-mahara .m-nav{position:relative;display:flex;justify-content:center;align-items:center;gap:14px;direction:ltr;z-index:30}
  .st-mahara .m-nav button{width:48px;height:48px;border:1px solid var(--hl);border-radius:50%;background:var(--card);color:var(--ink);cursor:pointer;display:grid;place-items:center}
  .st-mahara .m-nav button[disabled]{opacity:.4;cursor:default}
  .st-mahara .m-nav svg{width:20px;height:20px}.st-mahara .m-nav span{min-width:64px;text-align:center;color:var(--ink);font-size:15px}
  /* closing */
  .wi.wi.st-mahara .m-end{margin-top:calc(112svh*var(--gp,1))}
  .wi.in-frame.in-frame.st-mahara .m-end{min-height:588px;margin-top:calc(640px*var(--gp,1));padding-top:72px!important}
  .wi.st-mahara .m-end .wrap{padding:0;position:static}
  .wi.st-mahara .m-end .by{position:absolute;bottom:max(2.6svh,20px);left:50%;translate:-50% 0;width:max-content;margin:0;font-size:13px}.wi.st-mahara .m-end .by a{color:inherit}
  .wi.in-frame.st-mahara .m-end .by{bottom:14px}
  @media(prefers-reduced-motion:no-preference){.st-mahara .m-tap svg{animation:mTap 3.4s ease-in-out infinite}
    .wi.wi.st-mahara .m-ic.rv{opacity:1;transform:none}.st-mahara .m-ic .s{transition:stroke-dashoffset 1.6s cubic-bezier(.5,.1,.3,1) .15s}.st-mahara .m-ic.rv:not(.rv-in) .s{stroke-dashoffset:1}.st-mahara .m-ic :is(.h,.bn){transition:opacity .9s 1.1s,transform 1.1s 1.1s;transform-origin:52px 44px}.st-mahara .m-ic.rv:not(.rv-in) :is(.h,.bn){opacity:0}.st-mahara .m-ic.rv:not(.rv-in) .h{transform:scale(.3)}}
  @media(prefers-reduced-motion:reduce){.st-mahara .m-gal figure{transition:none}}
  @keyframes mTap{50%{transform:scale(1.14)}}
  .wi.wi.st-mahara #rsvp form{width:100%;box-sizing:border-box}
  .wi.wi.st-mahara #rsvp form :is(button,input,select),.wi.wi.st-mahara .wf :is(button,input){min-height:46px}.st-mahara .m-boat{display:flex;align-items:center;justify-content:center;gap:10px;margin:14px 0 0;color:var(--ac);font-size:15.5px}.st-mahara .m-boat svg{width:34px;height:34px;flex:none}
  @media(max-aspect-ratio:1/2){.wi.wi.wi.st-mahara:not(.in-frame) :is(.st-hero,.m-end){padding-top:clamp(70px,13.4svh,130px)!important}}
  @media(orientation:landscape) and (min-height:521px){.wi.wi.wi.st-mahara:not(.in-frame) :is(.st-hero,.m-end){padding-top:9.5svh!important}.wi.wi.wi.st-mahara:not(.in-frame) :is(.m-hl,.m-end .sc){max-width:min(46svh,21em)}.wi.wi.wi.st-mahara:not(.in-frame) :is(.m-dt,.m-end .m-at){max-width:44svh}}
  @media(orientation:landscape) and (max-height:520px){.wi.wi.wi.st-mahara:not(.in-frame) :is(.m-hl,.m-dt,.m-end .sc,.m-end .m-at,.lx-to){font-size:12.5px;line-height:1.35;max-width:48svh;margin-bottom:0}.wi.wi.wi.st-mahara:not(.in-frame) .m-tap{display:none}.wi.wi.wi.st-mahara:not(.in-frame) .names{font-size:30px}}
  @container (min-width:1000px){
    W.st-mahara .lx-to{font-size:20px}W.st-mahara :is(.m-hl,.m-dt,.m-end .m-at,.m-end .sc){font-size:clamp(18px,2.5svh,28px)}
    W.st-mahara:not(.boxed) section[data-s]>.wrap{max-width:900px;margin-inline:auto;padding-inline:80px}W.st-mahara:not(.boxed) .m-ic{width:132px;height:84px}
    W.st-mahara:not(.boxed) .lx-cd div:not(:first-child) b{font-size:34px}
    W.st-mahara [data-s=rsvp] .lx-card{padding:0}
    W.st-mahara:not(.boxed) [data-s=letter]>.wrap:has(.m-ph){display:grid;grid-template-columns:320px minmax(0,1fr);gap:0 54px;align-items:center}W.st-mahara:not(.boxed) [data-s=letter]>.wrap:has(.m-ph)>.m-ic{grid-column:1/-1}
    W.st-mahara [data-s=faq]>.wrap>.m-ic{grid-column:1/-1}W.st-mahara .m-ph{margin:0}W.st-mahara .m-band{max-width:470px}
    W.st-mahara .m-gal{width:320px}
  }`.replace(/\bW(?=\.)/g, '.wi.wi.wi');
  let done = false;
  function ensureCss() { if (done) return; done = true; const s = document.createElement('style'); s.id = 'waad-mahara-css'; s.textContent = CSS; document.head.appendChild(s); }
  const poster = (tpl, small) => `img/art/mahara${tpl.va ? '-' + tpl.va : ''}${small ? '-t' : ''}.webp`;
  function vars(tpl) { const k = tpl.dark, L = tpl.lux || {}; return { '--poster': `url(${poster(tpl)})`, '--ln3': L.line || '#D2A45C', '--shade': k ? 'rgba(4,8,26,.8)' : 'rgba(84,56,92,.42)', '--sky': k ? '#FFF9F0' : tpl.p.ink, '--gl': k ? 'rgba(10,16,50,.9)' : tpl.p.soft, '--gs': k ? 'rgba(10,16,50,.55)' : 'color-mix(in srgb,' + tpl.p.soft + ' 45%,transparent)', '--vl': L.veil || tpl.p.bg }; }

  // a shell drawn in one line; the pearl comes when the drawing is done
  const emblem = `<i class="m-ic" data-rv aria-hidden="true"><svg viewBox="0 0 104 66" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path class="s" pathLength="1" d="M47 54c-7-1-15-8-20-17-3-4-1-8 3-8 0-6 4-9 9-7 1-6 6-9 9-6 2-4 6-4 8 0 3-3 8 0 9 6 5-2 9 1 9 7 4 0 6 4 3 8-5 9-13 16-20 17"/><path class="s" pathLength="1" d="M46 50 31 34M48.500 48 40 26M50.500 47 48 20M53.500 47 56 20M55.500 48 64 26M58 50 73 34" opacity=".55"/><path class="s" pathLength="1" d="M44 54c3 4 13 4 16 0M44 54l-5 2 3 4c6 2 14 2 20 0l3-4-5-2"/><g class="h"><circle cx="52" cy="50" r="5.500" fill="currentColor" stroke="none"/><circle cx="50.300" cy="48.200" r="1.500" fill="#fff" stroke="none"/></g><g class="w" stroke-width="1.1"><path class="s" pathLength="1" d="M6 61c6-4 12 3 18 0M80 61c6-4 12 3 18 0"/></g></svg></i>`.replace(/(\.\d)00/g, '$1');

  function patch(S, c) {
    const { tpl, d, g, esc, nl, fmt, NM, events, photos, cover, T, h } = c;
    if (tpl.st !== 'mahara') return;
    ensureCss();
    const { icon, iconFor, nwords, evBtns, pair, day, where } = h;
    const print = (src, alt) => `<div class="m-ph" data-rv><img src="${esc(src)}" alt="${alt}" loading="lazy"></div>`;
    const ar = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;
    Object.keys(S).forEach(n => { if (typeof S[n] === 'string' && !/hero|letter|events|band|story|gallery|closing/.test(n)) S[n] = S[n].replace('<div class="wrap">', `<div class="wrap">${emblem}`); });
    if (S.countdown) S.countdown = S.countdown.replace('العدّ التنازلي<', 'باقي على الفرح<');
    const last = events.slice().sort((a, b) => String(a.date || '').localeCompare(String(b.date || ''))).pop() || {}, lt = last.date ? fmt(last.date, last.time, d.months) : null;
    const len = String(d.bride || '').length + (pair ? String(d.groom || '').length : 0), size = len > 24 ? ' m-xlong' : len > 13 ? ' m-long' : '';
    S.hero = `<header class="lx-hero st-hero" data-pair="${pair ? 1 : 0}">${g ? `<div class="lx-to" data-rv>إلى ${esc(g.name)}</div>` : ''}<p class="m-hl" data-rv>${esc(d.headline || 'ندعوكم لحضور حفل زفافنا')}</p>
      <div class="names${size}" data-rv role="heading" aria-level="1">${nwords(d, NM, esc, pair ? '&amp;' : '')}</div>${day ? `<p class="m-dt" data-rv="2"><b>${esc(day.day)}، ${esc(day.greg)}</b>${where ? `<br>${esc(where)}` : ''}</p>` : ''}<button class="m-tap" type="button">${ar('M12 19 4.500 11.500C4 8 6 6 8 6.500 9 4 11 4 12 5c1-1 3-1 4 1.500 2-.5 4 1.500 3.500 5ZM12 19V9M12 19 8 9M12 19l4-10'.replace(/\.500/g, '.5'))}<span>المسوا الماء</span></button></header>`;
    S.letter = `<section><div class="wrap">${emblem}${cover ? print(cover, pair ? 'صورة العروسين' : 'صورة') : ''}<div><h2 class="sc" data-rv>${T('letter', esc(d.greeting || 'أحبّاءنا الأعزاء'))}</h2>${d.hosts || d.intro ? `<p class="lead" data-rv="1">${esc(d.hosts || '')} ${esc(d.intro || '')}</p>` : ''}${d.welcome ? `<p class="lead" data-rv="2" data-read>${nl(d.welcome)}</p>` : ''}</div></div></section>`;
    if (events.length) S.events = `<section class="m-free"><div class="wrap"><h2 class="sc m-h" data-rv>${T('events', 'المناسبات')}</h2>${events.map((e, i) => { const x = fmt(e.date, e.time, d.months); return `<article class="m-ev" data-rv="${i % 2}">${icon(iconFor(e.name))}<h3>${esc(e.name)}</h3><p>${esc(x.day)}، ${esc(x.greg)}</p><p class="m">${esc(x.hijri)}</p><p>الساعة ${esc(x.time)}</p><p><b>${esc(e.venue)}</b></p>${e.address ? `<p class="m">${esc(e.address)}</p>` : ''}${evBtns(e)}</article>`; }).join('')}</div></section>`;
    const verse = d.showVerse && d.verse;
    S.band1 = verse ? `<section><div class="wrap">${emblem}<p class="lead" data-rv style="font-family:'Amiri',serif;margin:0 auto">﴿ ${esc(d.verse)} ﴾</p></div></section>` : photos[1] ? `<section class="m-free"><div class="m-band">${print(photos[1], 'صورة')}</div></section>` : '';
    S.band2 = '';
    if (d.story) S.story = `<section><div class="wrap">${emblem}<h2 class="sc" data-rv>${T('story', 'ومن هنا تبدأ حكايتنا')}</h2><p class="lead" data-read>${esc(d.story).replace(/\n/g, '<br>')}</p></div></section>`;
    const gp = photos.slice(verse ? 1 : 2), N = gp.length;
    S.gallery = N ? `<section><div class="wrap m-pan">${emblem}<h2 class="sc" data-rv>${T('gallery', 'من قصتنا')}</h2><div class="m-gal" role="group" aria-label="صور">${gp.map((u, i) => `<figure style="--o:${i};--a:${i}"${i ? ' aria-hidden="true"' : ''}><img src="${esc(u)}" alt="صورة ${i + 1}" loading="lazy" draggable="false"></figure>`).join('')}</div>${N > 1 ? `<div class="m-nav"><button type="button" data-go="-1" aria-label="السابق">${ar('M15 5l-7 7 7 7')}</button><span aria-live="polite" dir="ltr">1 / ${N}</span><button type="button" data-go="1" aria-label="التالي">${ar('M9 5l7 7-7 7')}</button></div>` : ''}</div></section>` : '';
    S.closing = `<footer class="lx-close m-end"><div class="wrap"><p class="sc" data-rv>${esc(d.closing || 'نتمنى أن نراكم')}</p><p class="nm" data-rv="1">${NM(d, ' و', esc)}</p>${lt ? `<p class="m-at" data-rv="2">${esc(lt.day)}، ${esc(lt.greg)} · <span>الساعة ${esc(lt.time)}</span></p>` : ''}</div><p class="by">صُنعت بحب مع <b>وعد</b></p></footer>`;
    // the open stretches, the last one first: to the water, along the mother of pearl, to the pearl. A missing section hands its place on
    const gap = (keys, n) => { const k = keys.find(k => typeof S[k] === 'string' && S[k]); if (k) S[k] = S[k].replace(/^<(section|footer)([^>]*)>/, (m, t, a) => `<div class="m-gap" data-sea="${n}" aria-hidden="true"></div>${m}`); };
    gap(['gallery', 'wishes', 'rsvp', 'closing'], 3); gap(['band1', 'story', 'gallery', 'rsvp', 'closing'], 2); gap(['countdown', 'events', 'timeline', 'band1', 'story', 'gallery', 'rsvp', 'closing'], 1);
  }

  // the camera swims straight on; the lens is chosen so that the arch fills the width of a phone, and what is high or low in the picture is
  // set by the lens too, not by tilting. The names always stand at the same place of the picture
  const FAR = 9.1, hvOf = a => a > 1.05 ? .335 : Math.max(.36, 1.73 / (9.4 * a)), sy0 = hv => .28 - (W3.NY - W3.EY) / (FAR * hv);
  const view = (z, a, up = 0, x = 0) => { const hv = hvOf(a); return { x, y: W3.EY + up, z, hv, sx: 0, sy: sy0(hv) - up * .12 }; };
  const Z0 = FAR + .3, Z4 = W3.Z2 + FAR + .3, Z3 = Z4 + 2.4;
  // how far the way has come: s = 0 at the first arch, 1 at the shell, 2 above it and into the deep, 3 among the jellyfish, 4 at the last arch
  function setAt(S, s, v, now) {
    const z = s < 3 ? SC.lerp(Z0, Z3, s / 3) : SC.lerp(Z3, Z4, 1 - (4 - s) * (4 - s)), late = s > 1.7, up = 1.02 * SC.clamp(E(-z, -.2, 3.4), 0, 1) * (1 - E(-z, 5.3, 8.2)), rm = SC.RM(), t = now / 1000;
    S.deep = E(s, 1.7, 2.6) * (1 - E(s, 3.1, 3.9)); S.day = E(s, 2.9, 3.9); S.bub = Math.sin(Math.PI * SC.clamp((s - 1.25) / 1.1, 0, 1)) + .9 * Math.sin(Math.PI * SC.clamp((s - 2.6) / .9, 0, 1)); if (rm) S.bub = 0;
    S.nz = late ? W3.Z2 + .3 : .3; S.nm = late ? E(s, 3.7, 3.97) : 1 - E(s, .03, .3); S.a2 = 1 - SC.clamp((z + 3) / 5.5, 0, 1); S.fin = E(s, 3.75, 4);
    S.hz = Math.max(W3.Z2 + 4.5, Math.min(-3.5, z - 6.9)); S.k = late ? E(s, 3.35, 3.93) : 0; return view(z, v.asp, up, rm ? 0 : .22 * Math.sin(s * 2.2) * E(s, .5, 1.5) * (1 - E(s, 2.9, 3.8)));
  }
  // the opening, u seconds after the touch: the shell gives way, the pearl rises, its light fills the picture, and behind the light lies the garden
  const hinge = t => { const x = SC.clamp(t / 2.7, 0, 1), a = x < .34 ? .10 * Math.pow(x / .34, 1.6) : .10 + .90 * (1 - Math.pow(1 - (x - .34) / .66, 2.6)); return a + (t > 2.2 ? .035 * Math.sin((t - 2.2) * 5) * Math.exp(-(t - 2.2) * 2.6) : 0) + (t > 0 && t < 1 ? .006 * Math.sin(t * 34) * (1 - t) : 0); };
  function openAt(S, u, v, now) {
    const end = setAt(S, 0, v, now); S.nm = 0;
    if (u < 3.55) { const hv = hvOf(v.asp), k = E(u, .5, 3.6); S.op = hinge(u - .15); S.pe = E(u, 1.5, 3.4); S.fl = E(u, 2.5, 3.5); S.flp = .02 + .10 * S.pe; S.cam = { x: 0, y: 1.25, z: SC.lerp(W3.ZO + (v.asp > 1.05 ? 5.2 : 5.9), W3.ZO + 2.6, k * k), hv, sx: 0, sy: SC.lerp(-.02, .12, k) }; return; }
    S.op = null; S.fl = 1 - E(u, 3.6, 4.9); S.flp = .1; S.bub = 1 - E(u, 3.8, 6); S.cam = view(SC.lerp(end.z + 4.6, end.z, E(u, 3.4, 7)), v.asp, .5 * (1 - E(u, 3.6, 6.6))); S.nm = SC.clamp((u - 5.5) / 2.1, 0, 1); if (u > 7.4 && !S.was) { S.was = 1; S.joy(); }
  }
  const fontOf = wi => (getComputedStyle(wi).getPropertyValue('--fs') || '').split(',')[0].replace(/["']/g, '').trim() || 'Aref Ruqaa';
  const ready = (font, text) => Promise.race([Promise.all([document.fonts.load(`40px "${font}"`, text || 'وعد'), document.fonts.load('600 40px "Cormorant Garamond"', '&')]), new Promise(r => setTimeout(r, 1800))]).catch(() => {});
  const textOf = e => (e ? e.textContent : '').replace(/\s+/g, ' ').replace(/ ?& ?/, ' & ').trim();

  function mount(wi, frame, tpl, scroller) {
    if (tpl.st !== 'mahara') return;
    Object.entries(vars(tpl)).forEach(([k, v]) => wi.style.setProperty(k, v));
    const stage = document.createElement('div'); stage.className = 'm-stage'; wi.prepend(stage); const veil = document.createElement('div'); veil.className = 'm-veil';
    if (frame) { const x = scroller.clientHeight || 588; stage.style.height = x + 'px'; stage.style.marginBottom = -x + 'px'; }
    const latin = wi.dir === 'ltr', dir = latin ? -1 : 1, rm = SC.RM(), gaps = [...wi.querySelectorAll('.m-gap')], end = wi.querySelector('.m-end'), hero = wi.querySelector('.st-hero'), guest = { on: false };
    let last = null, first = true, was = 0, vh = 0, s = 0, sc = null, met = 0, up = false, mine = 0;
    // the way follows the page from its first line to its last; the last stretch, before the closing words, brings the seahorses together
    const story = ft => { const top = wi.getBoundingClientRect().top, t = ft - top; if (!end) return SC.clamp(t / Math.max(1, wi.offsetHeight - vh), 0, 1) * 4; const e = end.getBoundingClientRect().top - top, a = e - vh * 1.35; return t < a ? 3 * SC.clamp(t / Math.max(1, a), 0, 1) : 3 + SC.clamp((t - a) / (vh * 1.3), 0, 1); };
    // how much of the view is words: 0 at the open stretches, 1 in a section
    const open = [hero, ...gaps, end].filter(Boolean), words = ft => { let c = 0; open.forEach(g => { const r = g.getBoundingClientRect(); c += Math.max(0, Math.min(r.bottom - ft, vh) - Math.max(r.top - ft, 0)) / vh; }); return 1 - E(c, .3, .8); };
    gallery(wi, dir); const th = W3.theme(tpl), text = textOf(wi.querySelector('.names')), font = fontOf(wi), most = wi.classList.contains('boxed') ? .28 : tpl.dark ? .62 : .72;
    if (SC.supported()) setTimeout(() => Promise.all([W3.prepare(th), ready(font, text)]).then(() => { if (!stage.isConnected) return; stage.append(veil); sc = W3.create(stage, {
      theme: th, names: () => W3.names(text, font, latin),
      skip: () => !!(frame || document).querySelector('.op:not(.gone)'),
      tick(S, now, v) {
        const ft = frame ? scroller.getBoundingClientRect().top : 0, t = ft - wi.getBoundingClientRect().top; vh = stage.clientHeight;
        const d = last == null ? 0 : t - last, snap = first || rm || Math.abs(d) > vh * 1.6, q = story(ft), ease = 1 - Math.exp(-Math.min(.12, (now - was) / 1000) * 5.6); was = now; first = false; // by the clock, so a slow phone arrives as soon as a fast one
        s = snap ? q : SC.lerp(s, q, ease); if (Math.abs(s - q) < .0006) s = q; if (rm) s = Math.round(s); stage.dataset.s = s.toFixed(2);
        S.cam = setAt(S, s, v, now); const w = words(ft); S.calm = snap ? w : SC.lerp(S.calm, w, ease * 1.3 > 1 ? 1 : ease * 1.3); S.nm *= 1 - S.calm; S.bub *= 1 - .7 * S.calm; veil.style.opacity = (S.calm * most).toFixed(3); const k = s > 3.97 ? 2 : 0; if (k && k !== met && !rm && !snap) S.joy(); met = k;
        mine = guest.on ? (rm ? 1 : Math.min(1, mine + (s > 3.3 ? .010 : 0))) : 0; S.mine = mine; if (d && sc && sc.touch) sc.touch(); last = t; if (!up) { up = true; requestAnimationFrame(() => wi.classList.add('b3')); }
      }
    }); if (!sc.ok) veil.remove(); }), 0);
    // a tap on the open stretches, or the button: the seahorses leap, the fish scatter, bubbles and light fly up
    const joy = () => { if (sc && sc.state && !rm) { sc.state.joy(); if (sc.touch) sc.touch(); } };
    [hero, end, ...gaps].forEach(e => e && e.addEventListener('click', ev => { if (!ev.target.closest('a,button:not(.m-tap)')) joy(); }));
    replies(wi, guest);
  }

  // an accepted reply lets a pearl of light down on the sand. The state is read from the form that the invitation itself fills
  const BOAT = '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="20" cy="17" r="7.5"/><path d="M16.5 15c.6-1.6 1.8-2.5 3.4-2.7"/><path d="M7 30c4-3 9 2 13 0s9 2 13 0M12 35c3-2 5 1 8 0s5 1 8 0" opacity=".7"/></svg>';
  function replies(wi, guest) {
    const form = wi.querySelector('#rsvp form'), done = form && form.querySelector('.done'); if (!done) return;
    const show = () => { const b = form.querySelector('[data-att="yes"]'), yes = !done.hidden && !!b && b.getAttribute('aria-pressed') === 'true', box = form.querySelector('.m-boat'); guest.on = yes; if (!yes) { if (box) box.remove(); return; } if (box) return; const n = document.createElement('p'); n.className = 'm-boat'; n.setAttribute('role', 'status'); n.innerHTML = BOAT + '<span>أُضيفت لؤلؤتكم إلى الماء</span>'; done.after(n); };
    show(); new MutationObserver(show).observe(done, { childList: true, attributes: true, attributeFilter: ['hidden'] });
  }

  // the photos: swipe or use the buttons
  function gallery(wi, dir) {
    wi.querySelectorAll('.m-gal').forEach(el => {
      const F = [...el.children], nav = el.nextElementSibling, n = F.length, has = nav && nav.matches('.m-nav'); let i = 0, x0 = null, dx = 0;
      const lay = f => F.forEach((e, j) => { const o = j - i + f, a = Math.min(3, Math.abs(o)); e.style.setProperty('--o', (o < -3 ? -3 : o > 3 ? 3 : o) * -dir); e.style.setProperty('--a', a); e.style.zIndex = 20 - Math.round(a * 5); });
      const show = k => { i = SC.clamp(k, 0, n - 1); lay(0); F.forEach((e, j) => e.toggleAttribute('aria-hidden', j !== i)); if (has) { nav.children[1].textContent = `${i + 1} / ${n}`; nav.children[dir > 0 ? 2 : 0].disabled = !i; nav.children[dir > 0 ? 0 : 2].disabled = i === n - 1; } };
      if (has) nav.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) show(i - b.dataset.go * dir); }); // in Arabic the next one waits on the left
      el.addEventListener('pointerdown', e => { x0 = e.clientX; dx = 0; el.classList.add('drag'); });
      el.addEventListener('pointermove', e => { if (x0 == null) return; dx = e.clientX - x0; lay(-dx * dir / el.clientWidth); });
      const upp = e => { if (x0 == null) return; x0 = null; el.classList.remove('drag'); if (e.type === 'pointerup' && Math.abs(dx) < 6) return show(i === n - 1 ? 0 : i + 1); show(Math.abs(dx) > 36 ? i + Math.sign(dx) * dir : i); };
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => el.addEventListener(t, upp)); show(0);
    });
  }

  // the «shellopen» opening: a closed shell among corals; a touch, it opens with weight, its pearl rises and floods the water with light
  const OPEN_CSS = `.op-shellopen .mgl{position:absolute;inset:0;background-position:center;background-size:cover}
  .op-shellopen .mgl-n{position:absolute;inset:11% 0 auto;text-align:center;font-size:clamp(38px,12vw,64px);line-height:1.3;z-index:2}.op-shellopen .mgl-n small{display:block;font-size:.4em}.op-shellopen.gl3 .mgl-n{width:1px;height:1px;overflow:hidden;clip-path:inset(50%);inset:0}
  .op-shellopen>.to{top:12%!important}.op-shellopen>.hint{bottom:9%}
  .op-shellopen>.to,.op-shellopen>.hint{width:max-content;max-width:84%;inset-inline:0;margin-inline:auto;padding:7px 20px;border:0;border-radius:99px;background:var(--pc);color:var(--pi)!important;box-shadow:0 10px 16px -10px rgba(20,10,50,.6)}
  @media(max-height:520px){.op-shellopen>.to{top:3%!important}.op-shellopen>.hint{bottom:3%}}`;
  const scene = (p, o) => ({
    wait: SC.RM() ? 50 : SC.supported() ? 7900 : 700,
    html: `<div class="mgl"></div><div class="mgl-n">${o.nm}<small>${o.date || ''}</small></div>`,
    after(d) {
      if (!document.getElementById('waad-shellopen-css')) { const s = document.createElement('style'); s.id = 'waad-shellopen-css'; s.textContent = OPEN_CSS; document.head.appendChild(s); }
      const own = o.tpl && o.tpl.lux && o.tpl.lux.sea && o.tpl.st === 'mahara', tpl = own ? o.tpl : window.WaadTemplates.resolve(o.tpl && o.tpl.dark ? 'maharanight' : 'mahara', [], null);
      d.style.setProperty('--pc', p.card); d.style.setProperty('--pi', p.ink);
      const host = d.querySelector('.mgl'), box = d.querySelector('.mgl-n'), nm = box.querySelector('.nm') || box, text = textOf(nm), font = fontOf(nm); box.style.color = tpl.p.ink;
      if (!SC.supported()) { host.style.backgroundImage = `url(${poster(tpl)})`; return; } d.classList.add('gl3');
      let t0 = 0; const th = W3.theme(tpl); Promise.all([W3.prepare(th), ready(font, text)]).then(() => { if (!host.isConnected) return; const wi = d.parentNode && d.parentNode.querySelector && d.parentNode.querySelector('.wi'), latin = !!wi && wi.dir === 'ltr';
        W3.create(host, { theme: th, names: () => W3.names(text, font, latin), tick(S, now, v) { if (d.classList.contains('go') && !t0) t0 = now; const rm = SC.RM(); if (rm && t0) { S.op = null; S.fl = 0; S.cam = setAt(S, 0, v, now); return; } openAt(S, t0 ? (now - t0) * (d.pace || 1) / 1000 : 0, v, now); } }); });
    }
  });

  window.WaadMahara = { patch, mount, setAt, openAt, ensureCss, vars, poster, scene };
})();
