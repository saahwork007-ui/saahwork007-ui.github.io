/* Waad — «taous»: a peacock opens its train round the names (taous3d.js). The feathers part, the way leads along still water, past birds on
   the marble, to a heart of feathers where the couple stand. The words borrow from the feather: the days stand in its eye, the events
   beside smaller ones, the photos open like the train. Straight on the scene or in cards (.boxed). Also the «trainopen» opening. */
(function () {
  'use strict';
  const SC = window.WaadScene, W3 = window.WaadTaous3D, E = SC.ease, sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mixp = (a, b, t) => { const o = {}; for (const k in a) o[k] = SC.lerp(a[k], b[k] == null ? a[k] : b[k], t); return o; };
  const CSS = `
  .wi.wi.st-taous{overflow:clip;--sheen:color-mix(in srgb,var(--rim) 13%,transparent);--rim:var(--ln3,#D9A184);--hl:color-mix(in srgb,var(--rim) 55%,transparent);--glass:color-mix(in srgb,var(--card) 94%,transparent);--veil:color-mix(in srgb,var(--vl,var(--so)) 95%,transparent)}
  .st-taous .tw-stage{position:sticky;top:0;height:100vh;height:100lvh;margin-bottom:-100vh;margin-bottom:-100lvh;z-index:0;overflow:hidden;background:var(--bg) var(--poster) 50% 50%/cover no-repeat;pointer-events:none}
  /* the still picture behind the live one, for the moment before it is ready and for devices without WebGL */
  @media(min-aspect-ratio:11/20){.st-taous .tw-stage{background:var(--bg)}.st-taous .tw-stage:before{content:"";position:absolute;inset:0;margin:auto;aspect-ratio:1/2;background:var(--poster) 50% 50%/100% 100% no-repeat;-webkit-mask:linear-gradient(90deg,transparent,#000 14% 86%,transparent);mask:linear-gradient(90deg,transparent,#000 14% 86%,transparent)}}
  /* the same parts in cards: a fine double line, and a small open train standing on the upper edge */
  .wi.wi.st-taous.boxed section:not(.tw-free)>.wrap,.wi.wi.st-taous.boxed .tw-ev{position:relative;width:calc(100% - 44px);box-sizing:border-box;max-width:440px;margin-inline:auto;padding:64px 30px 46px;border-radius:120px 120px 22px 22px;background:var(--card);box-shadow:0 0 0 1.5px var(--gd),0 20px 30px -16px var(--shade2)}
  .wi.wi.st-taous.boxed section:not(.tw-free)>.wrap:before,.st-taous.boxed .tw-ev:before{content:"";position:absolute;inset:8px;border:1px solid var(--hl);border-radius:112px 112px 15px 15px;pointer-events:none}
  .wi.wi.st-taous.boxed .lx-cd{margin:16px auto 8px}
  .wi.wi.st-taous.boxed h2.tw-h{width:max-content;max-width:88%;box-sizing:border-box;margin:0 auto 12px;padding:8px 36px 12px;border-radius:99px;background:var(--card);box-shadow:0 0 0 1.5px var(--gd)}
  .wi.wi.st-taous.boxed section.tw-free>.wrap{padding:0}
  .wi.wi.st-taous.boxed .tw-ev{margin-top:26px;padding:30px 28px 38px}.st-taous.boxed .tw-ev h3{font-family:var(--fs);font-weight:400;font-size:clamp(28px,8.4cqi,36px);margin:14px 0 6px}.st-taous.boxed .tw-lamp{margin:0 auto}
  .st-taous.boxed .tw-ev p{margin:4px 0}.st-taous.boxed .tw-ev p.m{color:var(--mu);font-size:14.5px}
  @container (min-width:1000px){
    W.st-taous.boxed section:not(.tw-free)>.wrap{max-width:860px;padding:74px 82px 64px}
    W.st-taous.boxed [data-s=letter]>.wrap:has(.tw-ph){max-width:980px;display:grid;grid-template-columns:350px 1fr;gap:0 58px;align-items:center;padding:70px 62px 62px}W.st-taous.boxed [data-s=letter]>.wrap:has(.tw-ph)>.tw-ic{grid-column:1/-1}
    W.st-taous.boxed [data-s=events]>.wrap{max-width:1000px;align-items:stretch}W.st-taous.boxed [data-s=events]>.wrap>.tw-h{flex:0 0 auto;margin-inline:30%}
    W.st-taous.boxed [data-s=events]>.wrap>.tw-ev{flex:0 1 calc(50% - 26px);max-width:450px;min-width:0;margin-inline:0;padding:32px 44px 46px}
  }
  
  .st-taous .tw-stage canvas{opacity:0;transition:opacity .5s}.st-taous .tw-stage canvas[data-ready]{opacity:1}
  .st-taous>:not(.tw-stage,.mus,.wlang){position:relative;z-index:1}
  .wi.wi.st-taous section{padding:44px 0 30px;background:none}
  .wi.wi.st-taous h2.sc{font-family:var(--fs);font-weight:400;font-size:clamp(30px,9cqi,42px)}
  /* no boxes: the words lie straight on the scene, on a soft veil of its own colour that fades away above and below */
  .wi.wi.st-taous:not(.boxed) section>.wrap{position:relative;width:100%;max-width:none;box-sizing:border-box;margin:0;padding:72px max(28px,50% - 245px) 80px;border:0;border-radius:0;box-shadow:none;background:none}
  .st-taous .tw-veil{position:absolute;inset:0;background:var(--vl,var(--bg));opacity:0;z-index:2;pointer-events:none}
  .wi.wi.st-taous:not(.boxed) :is(section,.tw-end){text-shadow:0 0 12px var(--vl)}.wi.wi.st-taous:not(.boxed) :is(p.m,.lead,.lx-card p){color:var(--ink)}
  .st-taous .tw-ic{display:block;width:112px;height:64px;margin:0 auto 10px;color:var(--ac)}.st-taous .tw-ic svg{display:block;width:100%;height:100%;overflow:visible}
  .st-taous .tw-ic .w{color:var(--rim)}.st-taous .tw-ic .s{stroke-dasharray:1}
  .wi.st-taous .lx-card{border:0;background:none;box-shadow:none;padding:6px 0 0;margin:0}.wi.st-taous .lx-card .lx-notch{display:none}
  .wi.wi.st-taous .lx-card:has(>.lx-pill){margin-top:30px;padding-top:38px}
  .wi.wi.st-taous .b{border-radius:5px}
  /* hero and closing: the words stand in the opening of the arch, the names between them */
  .wi.wi.st-taous .st-hero,.wi.wi.st-taous .tw-end{--tg:0 0 4px var(--gl),0 0 12px var(--gl),0 0 22px var(--gl);position:relative;min-height:100svh;display:flex;flex-direction:column;justify-content:flex-start;align-items:center;padding:11svh 20px 0!important;box-sizing:border-box;background:none;text-align:center;touch-action:manipulation}
  .wi.in-frame.in-frame.st-taous .st-hero{min-height:590px;padding-top:58px!important}.wi.in-frame.st-taous :is(.tw-hl,.tw-end .sc,.lx-to){font-size:14.5px;line-height:1.4}
  .wi.wi.st-taous :is(.st-hero .lx-to,.tw-hl,.tw-dt,.tw-tap,.tw-end .sc,.tw-end .tw-at,.tw-end .by){color:var(--sky)!important;font-weight:500;text-shadow:var(--tg)}
  .st-taous .st-hero .lx-to{margin:0 0 2px;padding:0;background:none;border:0;box-shadow:none;font-size:16px}
  .st-taous .tw-hl,.wi.st-taous .tw-end .sc{margin:0;font-family:var(--fb);font-size:clamp(14.5px,2.1svh,18px);line-height:1.5;max-width:min(62cqi,17em);text-wrap:balance}
  .st-taous .names,.wi.st-taous .tw-end .nm{position:absolute;top:36svh;left:50%;translate:-50% -50%;width:60cqi;max-width:420px;font-family:var(--fs);font-size:clamp(34px,11cqi,66px);line-height:1.25;margin:0;color:var(--ac);transition:opacity .4s}
  .st-taous .names.tw-long{font-size:clamp(28px,8.5cqi,54px)}.st-taous .names.tw-xlong{font-size:clamp(24px,7cqi,46px)}
  .wi.in-frame.st-taous :is(.names,.tw-end .nm){top:212px}
  .st-taous .names i{font-style:normal;font-size:.5em;color:inherit;padding:0 .18em;vertical-align:.16em}
  /* once the live picture is up, the names are written in gold in the water; the written ones stay for readers */
  .wi.wi.st-taous.b3 :is(.names,.tw-end .nm){opacity:0!important}
  .st-taous .tw-dt,.wi.st-taous .tw-end .tw-at{position:absolute;top:49.5svh;inset-inline:0;margin:0 auto;max-width:12.5em;text-wrap:balance;font-size:18px;line-height:1.6}.st-taous .tw-dt b{font-weight:500}
  .wi.in-frame.st-taous :is(.tw-dt,.tw-end .tw-at){top:292px}
  .wi.wi.wi.st-taous .lx-cd div:first-child :is(b,span),.st-taous .tw-lamp{text-shadow:none!important}
  .wi.wi.st-taous .st-hero .lx-to{margin-bottom:4px}
  .wi.wi.st-taous :is(.tw-tap,.tw-end .by){background:var(--card);border-radius:99px;text-shadow:none!important}.wi.wi.st-taous .tw-tap{box-shadow:0 10px 18px -10px var(--shade)}.wi.wi.st-taous .tw-end .by{padding:4px 16px 6px}
  /* the last picture: the sentence over the dark green, the names in the heart, the date on the pale floor */
  .wi.wi.st-taous .tw-end .sc{color:#FFFBEF!important;text-shadow:0 0 6px rgba(8,28,18,.9),0 0 14px rgba(8,28,18,.8)!important}.wi.wi.st-taous .tw-end .sc:before{display:none!important}
  .wi.wi.wi.st-taous.st-taous:not(.in-frame) .tw-end{padding-top:5svh!important}.wi.wi.wi.st-taous:not(.in-frame) .tw-end .tw-at{top:78svh}.wi.in-frame.in-frame.st-taous .tw-end{padding-top:28px!important}.wi.in-frame.st-taous .tw-end .tw-at{top:462px}
  /* the brightest part of the sky lies behind the date: a soft dusk with no edge under it */
  .st-taous :is(.tw-dt,.tw-hl,.tw-end .tw-at,.tw-end .sc){isolation:isolate}.st-taous :is(.tw-dt,.tw-hl,.tw-end .tw-at,.tw-end .sc):before{content:"";position:absolute;inset:-26px -34px;z-index:-1;background:radial-gradient(closest-side,var(--gs),transparent);pointer-events:none}.st-taous :is(.tw-hl,.tw-end .sc){position:relative}
  .st-taous .tw-tap{position:absolute;bottom:max(2.2svh,16px);left:50%;translate:-50% 0;display:flex;align-items:center;gap:8px;width:max-content;min-height:44px;padding:6px 20px;border:0;cursor:pointer;background:none;font:500 14.5px var(--fb)}
  .wi.in-frame.st-taous .tw-tap{bottom:8px}.st-taous .tw-tap svg{width:20px;height:20px;color:inherit}
  .st-taous .tw-gap{height:calc(170svh*var(--gp,1));touch-action:pan-y}.wi.in-frame.st-taous .tw-gap{height:calc(960px*var(--gp,1))}
  .st-taous .tw-ph{position:relative;margin:4px auto 30px;max-width:340px;padding:0;background:none}
  .st-taous .tw-ph img{display:block;width:100%;aspect-ratio:4/5;object-fit:cover;border-radius:160px 160px 22px 22px;box-shadow:0 0 0 7px var(--card),0 0 0 9px var(--gd),0 22px 30px -14px var(--shade)}
  .st-taous .tw-band{width:calc(100% - 44px);max-width:470px;margin:0 auto}.st-taous .tw-band .tw-ph{margin:0}
  /* countdown: the days in the eye of a feather, the rest in three small ones */
  .wi.wi.st-taous .lx-cd{display:grid;grid-template-columns:repeat(3,1fr);gap:16px 12px;max-width:310px;margin:18px auto 0;padding:0;border:0;background:none;box-shadow:none}.wi.wi.st-taous .lx-cd em{display:none}
  .wi.wi.st-taous .lx-cd div{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;max-width:none;min-width:0;padding:0;border:0;background:none;box-shadow:none;-webkit-mask:none}
  .wi.wi.st-taous .lx-cd b{display:grid;place-items:center;width:72px;height:72px;box-sizing:border-box;padding-top:.22em;border-radius:50% 50% 50% 50%/58% 58% 42% 42%;font-family:var(--fb);font-weight:500;font-size:29px;line-height:1;color:#FFFBEF;text-align:center;font-variant-numeric:tabular-nums;text-shadow:none!important;background:var(--tl);box-shadow:inset 0 0 0 2px var(--gd),0 0 0 4px var(--card),0 0 0 5px var(--gd),0 10px 16px -8px var(--shade)}
  .wi.wi.st-taous .lx-cd span{font-size:14.5px;color:var(--ink);text-shadow:none!important}
  .wi.wi.st-taous .lx-cd div:first-child{grid-column:1/-1;position:relative;width:262px;height:300px;margin:0 auto;padding:26px 0 0;box-sizing:border-box;gap:0;background:var(--eye) 50%/100% 100% no-repeat}.wi.wi.st-taous .lx-cd div:first-child b{width:auto;height:auto;padding:0;background:none;box-shadow:none;font-size:62px;line-height:1.15}.wi.wi.st-taous .lx-cd div:first-child span{font-size:17px;color:#FFF3D6}
  .wi.wi.st-taous:not(.boxed) h2.tw-h{margin:0 0 30px}
  /* the events: beside each the eye of a feather with the day of the month */
  .st-taous .tw-lamp{position:relative;isolation:isolate;display:grid;place-items:center;width:84px;height:97px;padding:14px 0 0;box-sizing:border-box;font:500 25px/1 var(--fb);color:#FFFBEF;font-style:normal;font-variant-numeric:lining-nums;background:var(--eye) 50%/100% 100% no-repeat;text-shadow:none!important}
  .wi.wi.st-taous:not(.boxed) .tw-ev{position:relative;display:grid;grid-template-columns:auto minmax(0,1fr);gap:0 18px;width:100%;max-width:430px;box-sizing:border-box;margin:0 auto;padding:0 0 46px;text-align:start}.st-taous:not(.boxed) .tw-ev>:not(.tw-lamp){grid-column:2}.st-taous:not(.boxed) .tw-lamp{grid-row:1/span 9}
  .st-taous:not(.boxed) .tw-ev:before{content:"";position:absolute;top:92px;bottom:34px;inset-inline-start:41px;width:2px;background:linear-gradient(var(--gd),transparent)}
  .st-taous:not(.boxed) .tw-ev h3{font-family:var(--fs);font-weight:400;font-size:clamp(30px,9cqi,40px);line-height:1.3;margin:0 0 4px}
  .st-taous .tw-ev>.sti{display:none}
  .st-taous:not(.boxed) .tw-ev p{margin:3px 0}.wi.wi.st-taous:not(.boxed) .tw-ev p+div{justify-content:flex-start}.st-taous:not(.boxed) .tw-ev p.m{color:var(--mu);font-size:14.5px}
  /* photos: they stand behind one another like the feathers of an open train */
  .st-taous .tw-gal{position:relative;width:min(66cqi,300px);aspect-ratio:4/5;margin:52px auto 44px;touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none}
  .st-taous .tw-gal figure{position:absolute;inset:0;margin:0;overflow:hidden;border-radius:140px 140px 20px 20px;box-shadow:0 0 0 6px var(--card),0 0 0 8px var(--gd),0 18px 28px -14px var(--shade);transform-origin:50% 135%;transform:rotate(calc(var(--q)*12deg)) scale(calc(1 - .05*var(--a)));visibility:var(--v);transition:transform .8s cubic-bezier(.35,.05,.2,1),visibility 0s var(--vd,0s);pointer-events:none}
  .st-taous .tw-gal.drag figure{transition:none}
  .st-taous .tw-gal img{display:block;width:100%;height:100%;object-fit:cover;pointer-events:none}
  .st-taous .tw-nav{position:relative;display:flex;justify-content:center;align-items:center;gap:14px;direction:ltr;z-index:30}
  .st-taous .tw-nav button{width:48px;height:48px;border:1px solid var(--hl);border-radius:50%;background:var(--card);color:var(--ink);cursor:pointer;display:grid;place-items:center}
  .st-taous .tw-nav button[disabled]{opacity:.4;cursor:default}
  .st-taous .tw-nav svg{width:20px;height:20px}.st-taous .tw-nav span{min-width:64px;text-align:center;color:var(--ink);font-size:15px}
  /* closing */
  .wi.wi.st-taous .tw-end{margin-top:calc(112svh*var(--gp,1))}
  .wi.in-frame.in-frame.st-taous .tw-end{min-height:588px;margin-top:calc(640px*var(--gp,1));padding-top:72px!important}
  .wi.st-taous .tw-end .wrap{padding:0;position:static}
  .wi.st-taous .tw-end .by{position:absolute;bottom:max(2.6svh,20px);left:50%;translate:-50% 0;width:max-content;margin:0;font-size:13px}.wi.st-taous .tw-end .by a{color:inherit}
  .wi.in-frame.st-taous .tw-end .by{bottom:14px}
  @media(prefers-reduced-motion:no-preference){.st-taous .tw-tap svg{animation:twTap 3.4s ease-in-out infinite}
    .wi.wi.st-taous .tw-ic.rv{opacity:1;transform:none}.st-taous .tw-ic .s{transition:stroke-dashoffset 1.6s cubic-bezier(.5,.1,.3,1) .15s}.st-taous .tw-ic.rv:not(.rv-in) .s{stroke-dashoffset:1}.st-taous .tw-ic :is(.h,.bn){transition:opacity .9s 1.1s,transform 1.1s 1.1s;transform-origin:56px 56px}.st-taous .tw-ic.rv:not(.rv-in) :is(.h,.bn){opacity:0}.st-taous .tw-ic.rv:not(.rv-in) .h{transform:scale(.3)}}
  @media(prefers-reduced-motion:reduce){.st-taous .tw-gal figure{transition:none}}
  @keyframes twTap{50%{transform:translateY(-3px)}}
  .wi.wi.st-taous #rsvp form{width:100%;box-sizing:border-box}
  .wi.wi.st-taous #rsvp form :is(button,input,select),.wi.wi.st-taous .wf :is(button,input){min-height:46px}.st-taous .tw-boat{display:flex;align-items:center;justify-content:center;gap:10px;margin:14px 0 0;color:var(--ac);font-size:15.5px}.st-taous .tw-boat svg{width:30px;height:30px;flex:none}
  @media(max-aspect-ratio:1/2){.wi.wi.wi.st-taous:not(.in-frame) :is(.st-hero,.tw-end){padding-top:clamp(52px,8.2svh,84px)!important}}
  @media(orientation:landscape) and (min-height:521px){.wi.wi.wi.st-taous:not(.in-frame) :is(.st-hero,.tw-end){padding-top:9.5svh!important}.wi.wi.wi.st-taous:not(.in-frame) :is(.tw-hl,.tw-end .sc){max-width:min(46svh,21em)}.wi.wi.wi.st-taous:not(.in-frame) :is(.tw-dt,.tw-end .tw-at){max-width:44svh}}
  @media(orientation:landscape) and (max-height:520px){.wi.wi.wi.st-taous:not(.in-frame) :is(.tw-hl,.tw-dt,.tw-end .sc,.tw-end .tw-at,.lx-to){font-size:12.5px;line-height:1.35;max-width:48svh;margin-bottom:0}.wi.wi.wi.st-taous:not(.in-frame) .tw-tap{display:none}.wi.wi.wi.st-taous:not(.in-frame) .names{font-size:30px}}
  @container (min-width:1000px){
    W.st-taous .lx-to{font-size:20px}W.st-taous :is(.tw-hl,.tw-dt,.tw-end .tw-at,.tw-end .sc){font-size:clamp(18px,2.5svh,28px)}
    W.st-taous:not(.boxed) section[data-s]>.wrap{max-width:900px;padding-inline:80px}
    W.st-taous .lx-cd{max-width:360px}
    W.st-taous [data-s=rsvp] .lx-card{padding:0}
    W.st-taous:not(.boxed) [data-s=letter]>.wrap:has(.tw-ph){display:grid;grid-template-columns:320px minmax(0,1fr);gap:0 54px;align-items:center}W.st-taous:not(.boxed) [data-s=letter]>.wrap:has(.tw-ph)>.tw-ic{grid-column:1/-1}
    W.st-taous [data-s=faq]>.wrap>.tw-ic{grid-column:1/-1}W.st-taous .tw-ph{margin:0}W.st-taous .tw-band{max-width:470px}
    W.st-taous .tw-gal{width:320px}
  }`.replace(/\bW(?=\.)/g, '.wi.wi.wi');
  let done = false;
  function ensureCss() { if (done) return; done = true; const s = document.createElement('style'); s.id = 'waad-taous-css'; s.textContent = CSS; document.head.appendChild(s); }
  const poster = (tpl, small) => `img/art/taous${tpl.va ? '-' + tpl.va : ''}${small ? '-t' : ''}.webp`;
  const svg = (w, h, x) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}' preserveAspectRatio='none'>${x}</svg>`)}")`;
  // the eye of a feather: barbs all round, then ring in ring
  const EYE = svg(262, 300, (() => { let o = '', k = 84; for (let i = 0; i < k; i++) { const a = (i / (k - 1) - .5) * 5.1, x = 131 + 96 * Math.sin(a), y = 158 - 104 * Math.cos(a), r = 1.20 + .045 * ((i * 7) % 5) / 2; o += `<path d='M${x.toFixed(1)} ${y.toFixed(1)}Q${(131 + 112 * Math.sin(a * .97)).toFixed(1)} ${(158 - 122 * Math.cos(a * .97)).toFixed(1)} ${(131 + 100 * r * Math.sin(a * .93)).toFixed(1)} ${(156 - 119 * r * Math.cos(a * .93)).toFixed(1)}'/>`; } return `<g transform='translate(131 150) scale(.94) translate(-131 -158)'><g stroke='C1' stroke-width='2.6' stroke-linecap='round' fill='none'>${o}</g><path d='M131 262V298' stroke='C1' stroke-width='5'/>`; })() + "<ellipse cx='131' cy='158' rx='103' ry='112' fill='C2'/><ellipse cx='131' cy='161' rx='91' ry='99' fill='C3'/><ellipse cx='131' cy='164' rx='82' ry='89' fill='C4'/><ellipse cx='131' cy='164' rx='82' ry='89' fill='none' stroke='#FFFFFF' stroke-opacity='.25' stroke-width='1.5'/></g>");
  function vars(tpl) { const k = tpl.dark, L = tpl.lux || {}; return { '--poster': `url(${poster(tpl)})`, '--eye': (L.eyes || ['#B79A5C', '#F3E3B8', '#C99A45', '#1F5A4C']).reduce((a, c, i) => a.replace(new RegExp('C' + (i + 1), 'g'), encodeURIComponent(c)), EYE), '--shade2': k ? 'rgba(4,4,20,.55)' : 'rgba(30,44,34,.28)', '--sgn': L.sgn || tpl.p.ink, '--tl': L.tile || '#1F5A4C', '--t2': L.tile2 || '#2F6A5C', '--gd': L.gd || '#B98842', '--ln3': L.line || '#B98842', '--shade': k ? 'rgba(4,8,30,.7)' : 'rgba(30,44,34,.40)', '--sky': L.sky || tpl.p.ink, '--sh': k ? '0 1px 16px rgba(6,10,40,.8)' : '0 0 14px rgba(250,248,236,.9)', '--gs': L.gs || (k ? 'rgba(4,26,26,.50)' : 'rgba(250,248,236,.62)'), '--gl': L.gl || (k ? 'rgba(10,16,50,.9)' : 'rgba(250,248,236,.95)'), '--vl': L.veil || tpl.p.bg }; }

  // a small open train: nine feathers with their eyes over a drop
  const emblem = `<i class="tw-ic" data-rv aria-hidden="true"><svg viewBox="0 0 112 64" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round">${Array.from({ length: 9 }, (_, i) => { const a = (i - 4) * .36, l = 44 - .5 * Math.abs(i - 4), x = 56 + l * Math.sin(a), y = 56 - l * Math.cos(a); return `<path class="w s" pathLength="1" d="M56 56Q${(56 + l * .5 * Math.sin(a * .8)).toFixed(1)} ${(56 - l * .5 * Math.cos(a * .8)).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}"/><g class="h"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5.400"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.400" fill="currentColor" stroke="none"/></g>`; }).join('')}<path d="M56 62c-4-3-4-8 0-13 4 5 4 10 0 13Z" fill="currentColor" stroke="none"/></svg></i>`;

  function patch(S, c) {
    const { tpl, d, g, esc, nl, fmt, NM, events, photos, cover, T, h } = c;
    if (tpl.st !== 'taous') return;
    ensureCss();
    const { nwords, evBtns, pair, day, where } = h;
    const print = (src, alt) => `<div class="tw-ph" data-rv><img src="${esc(src)}" alt="${alt}" loading="lazy"></div>`;
    const ar = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;
    Object.keys(S).forEach(n => { if (typeof S[n] === 'string' && !/hero|letter|events|band|story|gallery|closing/.test(n)) S[n] = S[n].replace('<div class="wrap">', `<div class="wrap">${emblem}`); });
    if (S.countdown) S.countdown = S.countdown.replace('العدّ التنازلي<', 'باقي على يومنا<');
    const last = events.slice().sort((a, b) => String(a.date || '').localeCompare(String(b.date || ''))).pop() || {}, lt = last.date ? fmt(last.date, last.time, d.months) : null;
    const len = String(d.bride || '').length + (pair ? String(d.groom || '').length : 0), size = len > 24 ? ' tw-xlong' : len > 13 ? ' tw-long' : '';
    S.hero = `<header class="lx-hero st-hero" data-pair="${pair ? 1 : 0}">${g ? `<div class="lx-to" data-rv>إلى ${esc(g.name)}</div>` : ''}<p class="tw-hl" data-rv>${esc(d.headline || 'ندعوكم لحضور حفل زفافنا')}</p>
      <div class="names${size}" data-rv role="heading" aria-level="1">${nwords(d, NM, esc, pair ? '&amp;' : '')}</div>${day ? `<p class="tw-dt" data-rv="2"><b>${esc(day.day)}، ${esc(day.greg)}</b>${where ? `<br>${esc(where)}` : ''}</p>` : ''}<button class="tw-tap" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21V11M12 21C9 17 7 14 5 12M12 21c3-4 5-7 7-9"/><circle cx="12" cy="6.500" r="3"/><circle cx="4" cy="9.500" r="2.200"/><circle cx="20" cy="9.500" r="2.200"/></svg><span>المسوا الريش</span></button></header>`;
    S.letter = `<section><div class="wrap">${emblem}${cover ? print(cover, pair ? 'صورة العروسين' : 'صورة') : ''}<div><h2 class="sc" data-rv>${T('letter', esc(d.greeting || 'أحبّاءنا الأعزاء'))}</h2>${d.hosts || d.intro ? `<p class="lead" data-rv="1">${esc(d.hosts || '')} ${esc(d.intro || '')}</p>` : ''}${d.welcome ? `<p class="lead" data-rv="2" data-read>${nl(d.welcome)}</p>` : ''}</div></div></section>`;
    if (events.length) S.events = `<section class="tw-free"><div class="wrap"><h2 class="sc tw-h" data-rv>${T('events', 'المناسبات')}</h2>${events.map((e, i) => { const x = fmt(e.date, e.time, d.months); return `<article class="tw-ev" data-rv="${i % 2}">${e.date ? `<i class="tw-lamp" aria-hidden="true">${+String(e.date).slice(8, 10)}</i>` : ''}<h3>${esc(e.name)}</h3><p>${esc(x.day)}، ${esc(x.greg)}</p><p class="m">${esc(x.hijri)}</p><p>الساعة ${esc(x.time)}</p><p><b>${esc(e.venue)}</b></p>${e.address ? `<p class="m">${esc(e.address)}</p>` : ''}${evBtns(e)}</article>`; }).join('')}</div></section>`;
    const verse = d.showVerse && d.verse;
    S.band1 = verse ? `<section><div class="wrap">${emblem}<p class="lead" data-rv style="font-family:'Amiri',serif;margin:0 auto">﴿ ${esc(d.verse)} ﴾</p></div></section>` : photos[1] ? `<section class="tw-free"><div class="tw-band">${print(photos[1], 'صورة')}</div></section>` : '';
    S.band2 = '';
    if (d.story) S.story = `<section><div class="wrap">${emblem}<h2 class="sc" data-rv>${T('story', 'ومن هنا تبدأ حكايتنا')}</h2><p class="lead" data-read>${esc(d.story).replace(/\n/g, '<br>')}</p></div></section>`;
    const gp = photos.slice(verse ? 1 : 2), N = gp.length;
    S.gallery = N ? `<section><div class="wrap tw-pan">${emblem}<h2 class="sc" data-rv>${T('gallery', 'من قصتنا')}</h2><div class="tw-gal" role="group" aria-label="صور">${gp.map((u, i) => `<figure style="--q:${i ? 1 : 0};z-index:${i + 1}"${i ? ' aria-hidden="true"' : ''}><img src="${esc(u)}" alt="صورة ${i + 1}" loading="lazy" draggable="false"></figure>`).join('')}</div>${N > 1 ? `<div class="tw-nav"><button type="button" data-go="-1" aria-label="السابق">${ar('M15 5l-7 7 7 7')}</button><span aria-live="polite" dir="ltr">1 / ${N}</span><button type="button" data-go="1" aria-label="التالي">${ar('M9 5l7 7-7 7')}</button></div>` : ''}</div></section>` : '';
    S.closing = `<footer class="lx-close tw-end"><div class="wrap"><p class="sc" data-rv>${esc(d.closing || 'نتمنى أن نراكم')}</p><p class="nm" data-rv="1">${NM(d, ' و', esc)}</p>${lt ? `<p class="tw-at" data-rv="2">${esc(lt.day)}، ${esc(lt.greg)}<br><span>الساعة ${esc(lt.time)}</span></p>` : ''}</div><p class="by">صُنعت بحب مع <b>وعد</b></p></footer>`;
    // the open stretches, the last one first: to the tie, past the cloth, to the couple. A missing section hands its place on
    const gap = (keys, n) => { const k = keys.find(k => typeof S[k] === 'string' && S[k]); if (k) S[k] = S[k].replace(/^<(section|footer)([^>]*)>/, (m, t, a) => `<div class="tw-gap" data-sea="${n}" aria-hidden="true"></div>${m}`); };
    gap(['gallery', 'wishes', 'rsvp', 'closing'], 3); gap(['band1', 'story', 'gallery', 'rsvp', 'closing'], 2); gap(['countdown', 'events', 'timeline', 'band1', 'story', 'gallery', 'rsvp', 'closing'], 1);
  }

  const HV = .42, hvOf = a => a > 1.05 ? .335 : Math.max(.36, 1.80 / (9.4 * a));
  // the way of the camera, [place of the story, pose]: 0 before the open train, through it when it parts, 1 over the still water, 2 beside the bird on the marble, 3 before the one with its train open, 4 before the heart
  function way(v) {
    const a = v.asp, wide = a > 1.05, hv = hvOf(a), P = (x, y, z, yaw, pitch, hv, sy) => ({ x, y, z, yaw, pitch, hv, sx: 0, sy }), sy = (Y, y, d) => .28 - (Y - y) / (d * hv);
    return [[0, P(0, W3.EY, W3.FH + .14, 0, 0, hv, sy(W3.NH, W3.EY, W3.FH))], [.46, P(0, 2.15, .9, 0, .04, HV, -.10)], [.66, P(0, 2.1, -1.4, 0, .03, HV, -.10)], [1, P(0, 1.6, -3.2, 0, .02, HV, -.06)], [1.5, P(-.3, 1.35, -4.6, -.22, .03, HV, -.05)], [2, P(-.55, 1.05, -6.1, wide ? -.62 : -.55, .02, HV, .02)], [2.5, P(-.1, 1.4, -8.9, .10, 0, HV, -.04)], [3, P(wide ? .8 : .65, 1.15, wide ? -11.6 : -11.1, wide ? .66 : .57, 0, HV, -.06)], [3.45, P(.3, 1.8, -13.4, .12, 0, HV, -.06)], [4, P(0, 2.1, W3.ZF + W3.FAR + .1, 0, 0, hv, sy(W3.NY, 2.1, W3.FAR))]];
  }
  // a smooth line through the poses
  function along(L, s) {
    let i = 0; while (i < L.length - 2 && s > L[i + 1][0]) i++; const n = L.length - 1, A = L[i], B = L[i + 1], h = B[0] - A[0], t = SC.clamp((s - A[0]) / h, 0, 1), o = {}, Z = i > 0 ? L[i - 1] : null, Y = i + 1 < n ? L[i + 2] : null, t2 = t * t, t3 = t2 * t;
    for (const k in A[1]) { const p = A[1][k], q = B[1][k], d = (q - p) / h, f = e => e * d <= 0 ? 0 : Math.sign(d) * Math.min(Math.abs(d + e) / 2, 3 * Math.abs(d), 3 * Math.abs(e)), M0 = Z ? f((p - Z[1][k]) / (A[0] - Z[0])) : 0, M1 = Y ? f((Y[1][k] - q) / (Y[0] - B[0])) : 0; o[k] = (2 * t3 - 3 * t2 + 1) * p + (t3 - 2 * t2 + t) * h * M0 + (3 * t2 - 2 * t3) * q + (t3 - t2) * h * M1; } return o;
  }
  // everything that depends on how far the story has come (s = 0..4)
  function setAt(S, s, v) {
    S.s = s; S.last = s > 2; S.nm = s > 2 ? E(s, 3.78, 3.98) : 1 - E(s, .03, .18); S.pt = E(s, .10, .44); S.op = 1; S.up = 1; S.hr = E(s, 3.35, 3.88); S.day = E(s, 1.1, 3.6); S.wind = 1; S.focus = s < .4 ? 4.6 : s > 1.7 && s < 2.3 ? 3.2 : s > 2.7 && s < 3.3 ? 4.1 : s > 3.6 ? 9.1 : 8; S.blur = s > 1.7 && s < 3.3 ? .0022 : 0; return along(way(v), s);
  }

  const fontOf = wi => (getComputedStyle(wi).getPropertyValue('--fs') || '').split(',')[0].replace(/["']/g, '').trim() || 'El Messiri';
  const ready = (font, text) => Promise.race([Promise.all([document.fonts.load(`40px "${font}"`, text || 'وعد'), document.fonts.load('600 40px "Cormorant Garamond"', '&')]), new Promise(r => setTimeout(r, 1800))]).catch(() => {});
  const textOf = e => (e ? e.textContent : '').replace(/\s+/g, ' ').replace(/ ?& ?/, ' & ').trim();

  function mount(wi, frame, tpl, scroller) {
    if (tpl.st !== 'taous') return;
    Object.entries(vars(tpl)).forEach(([k, v]) => wi.style.setProperty(k, v));
    const stage = document.createElement('div'); stage.className = 'tw-stage'; wi.prepend(stage); const veil = document.createElement('div'); veil.className = 'tw-veil';
    if (frame) { const x = scroller.clientHeight || 588; stage.style.height = x + 'px'; stage.style.marginBottom = -x + 'px'; }
    const dir = wi.dir === 'ltr' ? -1 : 1, rm = SC.RM(), gaps = [...wi.querySelectorAll('.tw-gap')], end = wi.querySelector('.tw-end'), hero = wi.querySelector('.st-hero');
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
    // a touch sends light over the feathers; a sideways drag looks round, and the view comes back by itself
    const wake = () => { if (!sc || !sc.state || rm) return; sc.state.joy(); if (sc.touch) sc.touch(); }, look = x => { if (!sc || !sc.state || rm) return; if (!hold) sc.state.gust = .8; to = SC.clamp(x, -1, 1); hold = performance.now() + 1800; if (sc.touch) sc.touch(); };
    [hero, end, ...gaps].forEach(el => { if (!el) return; let p = null;
      el.addEventListener('pointerdown', e => { if (!e.target.closest('a,button')) p = { x: e.clientX, y: e.clientY, side: false, t: to }; });
      el.addEventListener('pointermove', e => { if (!p) return; const dx = Math.abs(e.clientX - p.x), dy = Math.abs(e.clientY - p.y); if (!p.side) { if (dy > 10 && dy > dx) { p = null; return; } if (dx < 8) return; p.side = true; try { el.setPointerCapture(e.pointerId); } catch (x) {} } look(p.t + (e.clientX - p.x) / stage.clientWidth * 2.2); });
      el.addEventListener('pointerup', e => { if (p && !p.side) wake(); p = null; }); el.addEventListener('pointercancel', () => { p = null; });
    });
    // the button and the arrow keys do the same
    const tap = hero && hero.querySelector('.tw-tap');
    if (tap) { tap.addEventListener('click', wake); tap.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); look(to + (e.key === 'ArrowLeft' ? -.4 : .4)); } }); }
    replies(wi, guest);
  }

  // an accepted reply lets a feather fall for the guest. The state is read from the form that the invitation itself fills
  const BOAT = '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 36C13 27 17 22 22 17"/><path d="M20 24c-4-8 0-17 13-20 2 12-4 21-13 20Z"/><circle cx="25.500" cy="13" r="3.200" fill="currentColor"/></svg>';
  function replies(wi, guest) {
    const form = wi.querySelector('#rsvp form'), done = form && form.querySelector('.done'); if (!done) return;
    const show = () => { const b = form.querySelector('[data-att="yes"]'), yes = !done.hidden && !!b && b.getAttribute('aria-pressed') === 'true', box = form.querySelector('.tw-boat'); guest.on = yes; if (!yes) { if (box) box.remove(); return; } if (box) return; const n = document.createElement('p'); n.className = 'tw-boat'; n.setAttribute('role', 'status'); n.innerHTML = BOAT + '<span>سقطت لكم ريشة، ومكانكم بيننا</span>'; done.after(n); };
    show(); new MutationObserver(show).observe(done, { childList: true, attributes: true, attributeFilter: ['hidden'] });
  }

  // the photos: swipe or use the buttons
  function gallery(wi, dir) {
    wi.querySelectorAll('.tw-gal').forEach(el => {
      const F = [...el.children], nav = el.nextElementSibling, n = F.length, has = nav && nav.matches('.tw-nav'); let i = 0, x0 = null, dx = 0;
      const lay = f => F.forEach((e, j) => { const o = j - i + f, a = Math.min(3, Math.abs(o)); e.style.setProperty('--q', (SC.clamp(o, -2.4, 2.4) * -dir).toFixed(3)); e.style.setProperty('--a', Math.min(2.4, a).toFixed(3)); e.style.setProperty('--v', a <= 2.02 ? 'visible' : 'hidden'); e.style.setProperty('--vd', a <= 2.02 ? '0s' : '.9s'); e.style.zIndex = 20 - Math.round(a * 4); });
      const show = k => { i = SC.clamp(k, 0, n - 1); lay(0); F.forEach((e, j) => e.toggleAttribute('aria-hidden', j !== i)); if (has) { nav.children[1].textContent = `${i + 1} / ${n}`; nav.children[dir > 0 ? 2 : 0].disabled = !i; nav.children[dir > 0 ? 0 : 2].disabled = i === n - 1; } };
      if (has) nav.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) show(i - b.dataset.go * dir); }); // in Arabic the next one waits on the left
      el.addEventListener('pointerdown', e => { x0 = e.clientX; dx = 0; el.classList.add('drag'); });
      el.addEventListener('pointermove', e => { if (x0 == null) return; dx = e.clientX - x0; lay(-dx * dir / el.clientWidth); });
      const upp = e => { if (x0 == null) return; x0 = null; el.classList.remove('drag'); if (e.type === 'pointerup' && Math.abs(dx) < 6) return show(i === n - 1 ? 0 : i + 1); show(Math.abs(dx) > 36 ? i + Math.sign(dx) * dir : i); };
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => el.addEventListener(t, upp)); show(0);
    });
  }

  // the «trainopen» opening
  const OPEN_CSS = `.op-trainopen .hgl{position:absolute;inset:0;background-position:center;background-size:cover}
  .op-trainopen .hgl-n{position:absolute;inset:11% 0 auto;text-align:center;font-size:clamp(38px,12vw,64px);line-height:1.3;z-index:2;text-shadow:var(--sh)}.op-trainopen .hgl-n small{display:block;font-size:.4em}.op-trainopen.gl3 .hgl-n{width:1px;height:1px;overflow:hidden;clip-path:inset(50%);inset:0}
  .op-trainopen>.to{top:12%!important}.op-trainopen>.hint{bottom:9%}
  .op-trainopen>.to,.op-trainopen>.hint{width:max-content;max-width:84%;inset-inline:0;margin-inline:auto;padding:7px 20px;border-radius:99px;background:var(--pc);color:var(--pi)!important;box-shadow:0 10px 16px -10px rgba(20,10,50,.6)}
  @media(max-height:520px){.op-trainopen>.to{top:3%}.op-trainopen>.hint{bottom:3%}}`;
  // u seconds after the touch: the train rises behind the bird, opens from the middle outwards, trembles, and light runs over it
  function openAt(S, u, v) {
    const hero = way(v)[0][1], P = (x, y, z, yaw, pitch, hv, sy) => ({ x, y, z, yaw, pitch, hv, sx: 0, sy }), K = [[0, P(3.1, 1.42, -.25, 1.55, .09, .42, -.04)], [1.2, P(2.95, 1.45, -.10, 1.50, .09, .42, -.04)], [2.7, P(2.2, 1.75, 2.6, .72, .06, .42, -.06)], [4.4, hero], [99, hero]];
    setAt(S, 0, v); S.cam = along(K, Math.max(0, u)); S.up = E(u, .35, 2.1); S.op = E(u, 1.3, 4.3); S.shake = .8 * sm(3.6, 4.2, u) * (1 - sm(4.8, 5.8, u)); S.shine = u < 4.2 || u > 6.4 ? -9 : (u - 4.2) * 1.5; S.nm = SC.clamp((u - 4.9) / 1.6, 0, 1); S.focus = lerpF(2.7, 4.6, sm(1, 4, u));
  }
  const lerpF = (a, b, t) => a + (b - a) * t;
  const scene = (p, o) => ({
    wait: SC.RM() ? 50 : SC.supported() ? 8000 : 700,
    html: `<div class="hgl"></div><div class="hgl-n">${o.nm}<small>${o.date || ''}</small></div>`,
    after(d) {
      if (!document.getElementById('waad-trainopen-css')) { const s = document.createElement('style'); s.id = 'waad-trainopen-css'; s.textContent = OPEN_CSS; document.head.appendChild(s); }
      const own = o.tpl && o.tpl.lux && o.tpl.lux.sea, tpl = own ? o.tpl : window.WaadTemplates.resolve(o.tpl && o.tpl.dark ? 'taousemerald' : 'taous', [], null), V = vars(tpl);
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

  window.WaadTaous = { patch, mount, setAt, openAt, ensureCss, vars, poster, scene };
})();
