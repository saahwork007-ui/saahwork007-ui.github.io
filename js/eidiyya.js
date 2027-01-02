/* Waad — «eidiyya»: an Eid invitation that follows the coin of the children's gift. The guest pulls the end of grandmother's
   handkerchief; the coin drops, rings and rolls out of the door. Going down the page the eye follows it at the height of a
   hand: the date chalked on the stones, once round the tray of feast cakes, up with the swing to see the lane, and off the
   step where it lies with the family's name up and the paper crackers go off. The guest who accepts gets a coin with their
   name. Drawn live by eidiyya3d.js. Straight on the scene or on handkerchief cards (.boxed). Also the «coinroll» opening. */
(function () {
  'use strict';
  const SC = window.WaadScene, E = window.WaadEidiyya3D, RL = window.WaadRoll, sm = (a, b, x) => { const t = SC.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const CSS = `
  .wi.wi.st-eidiyya .ei-end .by a{display:inline-block;min-width:44px;padding:15px 8px;margin:-15px -8px;text-align:center}
  .wi.wi.st-eidiyya{overflow:clip;--gold:#B0361F;--gold2:#B0361F;--veil:color-mix(in srgb,var(--vl) 74%,transparent)}
  .st-eidiyya .ei-stage{position:sticky;top:0;height:100vh;height:100lvh;margin-bottom:-100vh;margin-bottom:-100lvh;z-index:0;overflow:hidden;background:var(--vl) var(--poster) 50% 50%/cover no-repeat;pointer-events:none}
  .st-eidiyya .ei-stage canvas{position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity .5s}.st-eidiyya .ei-stage canvas[data-ready]{opacity:1}
  .st-eidiyya>:not(.ei-stage,.mus,.wlang){position:relative;z-index:1}
  .st-eidiyya .ei-veil{position:absolute;inset:0;background:var(--vl);opacity:0;pointer-events:none}
  .wi.wi.st-eidiyya section{padding:46px 0 34px;background:none}
  .wi.wi.st-eidiyya h2.sc{font-family:var(--fs);font-weight:600;font-size:clamp(28px,8.4cqi,40px);color:var(--gold);line-height:1.45}
  /* no boxes: the words stand on the night itself */
  .wi.wi.st-eidiyya:not(.boxed) section>.wrap{width:100%;max-width:none;box-sizing:border-box;margin:0;padding:56px max(24px,50% - 235px) 60px;border:0;border-radius:0;box-shadow:none;background:none}
  .wi.wi.st-eidiyya:not(.boxed) section:not(.ei-free)>.wrap{background:linear-gradient(transparent,color-mix(in srgb,var(--vl) 66%,transparent) 62px,color-mix(in srgb,var(--vl) 66%,transparent) calc(100% - 62px),transparent)}
  .st-eidiyya .lx-dv,.st-eidiyya .lx-fl{display:none}.wi.wi.st-eidiyya .lx-pill{position:relative;display:inline-block;margin:0 0 14px;padding:4px 18px 6px;translate:none;transform:none;top:auto;left:auto;background:color-mix(in srgb,var(--vl) 80%,transparent);border:1px solid color-mix(in srgb,var(--gold) 50%,transparent);color:var(--gold)}
  .wi.wi.st-eidiyya .lx-tl small,.wi.wi.st-eidiyya .muted{color:var(--mu)!important}.wi.wi.st-eidiyya section .btn{border-color:color-mix(in srgb,var(--gold) 55%,transparent);color:var(--ink);background:color-mix(in srgb,var(--vl) 70%,transparent);min-height:44px}
  .wi.wi.st-eidiyya:not(.boxed) section{text-shadow:0 0 12px var(--vl),0 1px 3px var(--vl)}
  .wi.wi.st-eidiyya :is(p,p.lead,p.m,.lx-card p,.lx-cd span,.lx-card label,.when,.hj,.hdate,details p,.muted,.faq p){color:var(--ink)!important}
  /* cards: a narrow sheet of the same brass, its edge pricked with holes */
  .wi.wi.st-eidiyya.boxed section:not(.ei-free)>.wrap{position:relative;width:calc(100% - 44px);max-width:384px;box-sizing:border-box;margin:0 auto;padding:44px 26px 40px;background:var(--glass);border:1px solid color-mix(in srgb,var(--gold) 55%,transparent);border-radius:30px;box-shadow:0 24px 40px -22px rgba(0,0,0,.8)}
  .wi.wi.st-eidiyya.boxed section:not(.ei-free)>.wrap:before{content:"";position:absolute;inset:9px;border:3px dotted color-mix(in srgb,var(--gold) 55%,transparent);border-radius:22px;pointer-events:none}
  @container (min-width:1000px){ .wi.wi.wi.st-eidiyya.boxed section:not(.ei-free)>.wrap{margin-inline:7% auto;max-width:430px} .wi.wi.wi.st-eidiyya:not(.boxed) section:not(.ei-free)>.wrap{padding-inline:max(24px,50% - 280px)} }
  .wi.st-eidiyya .lx-card{border:0;background:none;box-shadow:none;padding:4px 0 0;margin:0 0 20px}.wi.st-eidiyya .lx-card .lx-notch{display:none}
  .wi.wi.st-eidiyya .lx-cd{gap:8px;margin:14px auto 4px}.wi.wi.st-eidiyya .lx-cd em{display:none}
  .wi.wi.st-eidiyya .lx-cd div{display:flex;flex-direction:column;align-items:center;gap:4px;flex:0 1 74px;padding:14px 4px 10px;border:1px solid color-mix(in srgb,var(--gold) 55%,transparent);border-radius:14px;background:color-mix(in srgb,var(--vl) 72%,transparent)}
  .wi.wi.st-eidiyya .lx-cd b{color:var(--gold);font-size:clamp(28px,9cqi,40px)}
  .st-eidiyya .ei-gap{height:calc(118svh*var(--gp,1));touch-action:pan-y}.wi.in-frame.st-eidiyya .ei-gap{height:calc(680px*var(--gp,1))}.wi.wi.st-eidiyya .ei-gap[data-sea="4"]{height:calc(250svh*var(--gp,1))}.wi.wi.in-frame.st-eidiyya .ei-gap[data-sea="4"]{height:calc(1470px*var(--gp,1))}
  /* the first and the last view: everything stands on the sky and the town; lengths follow the screen */
  .wi.wi.st-eidiyya .st-hero,.wi.wi.st-eidiyya .ei-end{position:relative;height:100svh;min-height:560px;display:block;padding:0!important;box-sizing:border-box;background:none;text-align:center;touch-action:pan-y;overflow:visible}
  .wi.in-frame.in-frame.st-eidiyya .st-hero,.wi.in-frame.in-frame.st-eidiyya .ei-end{min-height:588px;height:588px}
  .st-eidiyya :is(.ei-top,.ei-bot){position:absolute;left:0;right:0;padding:0 18px;pointer-events:none}
  .wi.wi.st-eidiyya .ei-bot:before{inset:-44px 0 -40px;background:linear-gradient(transparent,color-mix(in srgb,var(--vl) 84%,transparent) 40px,color-mix(in srgb,var(--vl) 84%,transparent))}
  .st-eidiyya .ei-top{top:max(52px,5%)}.st-eidiyya .ei-bot{bottom:max(18px,4%)}
  .st-eidiyya :is(.ei-top,.ei-bot)>*{position:relative;pointer-events:auto}
  .st-eidiyya :is(.ei-top,.ei-bot):before{content:"";position:absolute;inset:-22px 0;background:radial-gradient(closest-side,color-mix(in srgb,var(--vl) 68%,transparent),transparent);z-index:0}
  .st-eidiyya .ei-kicker,.op-coinroll .ei-kicker{margin:0 0 2px;font:600 clamp(19px,5.6cqi,26px)/1.6 var(--fs);color:var(--gold)!important;text-shadow:0 1px 8px var(--vl)}
  .wi.wi.st-eidiyya .names,.op-coinroll .names{margin:0;font:700 clamp(36px,11.5cqi,62px)/1.45 var(--fs);color:var(--gold)!important;background:linear-gradient(178deg,#FFF0D2 18%,#B0361F 48%,#B0361F 66%,#FFE0AE 92%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 2px 0 #3A1A08) drop-shadow(0 0 14px rgba(8,12,30,.9));text-wrap:balance}
  .wi.wi.st-eidiyya .names.ei-long,.op-coinroll .names.ei-long{font-size:clamp(30px,8.8cqi,48px)}.wi.wi.st-eidiyya .names.ei-xlong,.op-coinroll .names.ei-xlong{font-size:clamp(25px,7cqi,38px)}
  .wi.wi.st-eidiyya .names i,.op-coinroll .names i{font-style:normal;font-size:.62em;padding:0 .18em}
  .st-eidiyya .ei-hl{margin:2px auto 0;max-width:22ch;font:500 clamp(16px,4.6cqi,20px)/1.7 var(--fb);color:var(--ink);text-wrap:balance;text-shadow:0 0 10px var(--vl),0 1px 3px var(--vl)}
  .st-eidiyya .ei-dt{margin:0 auto;font:500 clamp(15px,4.3cqi,18px)/1.75 var(--fb);color:var(--ink);text-shadow:0 0 10px var(--vl),0 1px 3px var(--vl);text-wrap:balance}.st-eidiyya .ei-dt b{display:block;font-weight:700;color:var(--gold)}
  .wi.wi.st-eidiyya .lx-to{margin:0 0 6px;padding:3px 16px 5px;border-color:color-mix(in srgb,var(--gold) 55%,transparent);background:color-mix(in srgb,var(--vl) 74%,transparent);color:var(--ink)!important;text-shadow:none}
  .st-eidiyya .ei-tap{display:inline-flex;align-items:center;gap:8px;margin:12px 0 0;padding:6px 18px 8px;border-radius:99px;background:color-mix(in srgb,var(--vl) 80%,transparent);border:1px solid color-mix(in srgb,var(--gold) 40%,transparent);font:500 14.5px/1.6 var(--fb);color:var(--ink)}
  .wi.wi.st-eidiyya .st-hero .rv{opacity:1;transform:none;filter:none;transition:none}
  .wi.wi.st-eidiyya .names .nw,.op-coinroll .names .nw{display:inline-block;opacity:1;filter:none;translate:none}
  .st-eidiyya .ei-end .sc{margin:0;font:600 clamp(22px,6.4cqi,32px)/1.7 var(--fs);color:var(--gold);text-wrap:balance;text-shadow:0 0 12px var(--vl)}
  .wi.wi.st-eidiyya .ei-end .nm{margin:2px 0 8px;font:700 clamp(28px,8.6cqi,42px)/1.5 var(--fs);color:var(--gold);text-shadow:0 2px 0 #3A1A08,0 0 14px var(--vl)}
  .wi.wi.st-eidiyya .ei-end .by{position:absolute;inset-inline:0;bottom:4px;width:max-content;margin:0 auto;padding:2px 14px 4px;border-radius:99px;background:color-mix(in srgb,var(--vl) 80%,transparent);color:var(--ink);font-size:13px;text-shadow:none}.st-eidiyya .ei-end .by a{color:inherit}
  .st-eidiyya .ei-guest{display:flex;align-items:center;justify-content:center;gap:10px;margin:14px 0 0;color:var(--gold);font-size:15.5px}
  .wi.wi.st-eidiyya #rsvp form{width:100%;max-width:400px;box-sizing:border-box;margin-inline:auto;display:block!important}
  .wi.wi.st-eidiyya #rsvp form :is(input,select,textarea){background:color-mix(in srgb,var(--vl) 82%,transparent);color:var(--ink);border-color:color-mix(in srgb,var(--gold) 45%,transparent)}
  .wi.wi.wi.st-eidiyya .lx-form .seg button{min-height:46px;min-width:44px}.wi.wi.wi.st-eidiyya #rsvp form :is(select,input:not([type=checkbox],[type=radio])){min-height:46px}.wi.wi.st-eidiyya #rsvp form button.pri,.wi.wi.st-eidiyya .wf button{min-height:48px;background:var(--gold);color:#FFFDF6;border-color:var(--gold)}
  .wi.wi.st-eidiyya .wlang{min-height:44px;min-width:46px}
  @media(orientation:landscape) and (max-height:520px){.wi.wi.wi.st-eidiyya:not(.in-frame) .ei-tap,.wi.wi.wi.st-eidiyya:not(.in-frame) .lx-to{display:none}.wi.wi.wi.st-eidiyya:not(.in-frame) .ei-top{top:14px;right:44%}.wi.wi.wi.st-eidiyya:not(.in-frame) .ei-bot{left:52%}.wi.wi.wi.st-eidiyya:not(.in-frame) :is(.st-hero,.ei-end){min-height:100svh}}
    .wi.wi.st-eidiyya .ei-say{margin:0}.st-eidiyya .ei-top:before{background:radial-gradient(closest-side,color-mix(in srgb,var(--vl) 88%,transparent),color-mix(in srgb,var(--vl) 60%,transparent) 60%,transparent)!important;inset:-34px -10px!important}
  .st-eidiyya .ei-gap{cursor:grab}
  /* daylight: dark words on morning cream */
  .wi.wi.st-eidiyya{--gold:#B0361F;--gold2:#8E2A18}
  .wi.wi.st-eidiyya .names,.op-coinroll .names{background:none;color:#8E2A18!important;-webkit-text-fill-color:currentColor;filter:none;text-shadow:0 1px 0 #FFFDF6,0 0 14px #FDF1D3,0 0 6px #FDF1D3}
  .wi.wi.st-eidiyya .fn-x{display:none}
  .wi.wi.st-eidiyya .ei-end .nm{color:#8E2A18;text-shadow:0 1px 0 #FFFDF6,0 0 14px #FDF1D3}
  .wi.wi.st-eidiyya .ei-end .sc{color:#17404A;text-shadow:0 0 12px #FDF1D3,0 0 5px #FDF1D3}
  .wi.wi.st-eidiyya .ei-end .ei-bot{bottom:max(22px,5%)}.wi.wi.st-eidiyya .ei-end .by{position:relative;bottom:auto;margin-top:10px}
  .wi.wi.st-eidiyya .st-hero .ei-top>:is(.names,.ei-kicker){width:fit-content;max-width:100%;margin-inline:auto}
  /* morning haze behind the hero's words: the lane under them differs from one colourway to the next */
  .wi.wi.st-eidiyya .st-hero .ei-top{isolation:isolate}
  .wi.wi.st-eidiyya .st-hero .ei-top:before{content:'';position:absolute;z-index:-1;inset:-24px -4px -18px;background:radial-gradient(closest-side,var(--vl) 45%,color-mix(in srgb,var(--vl) 75%,transparent) 68%,transparent);pointer-events:none}
  /* without cards: a narrow morning haze behind the column of words only, the lane stays clear around it */
  .wi.wi.wi.wi.st-eidiyya:not(.boxed) section:not(.ei-free)>.wrap{width:calc(100% - 44px);max-width:440px;margin-inline:auto;padding-inline:14px;box-sizing:border-box;border-radius:34px;background:color-mix(in srgb,var(--vl) 88%,transparent);box-shadow:0 0 26px 18px color-mix(in srgb,var(--vl) 88%,transparent)}
  .wi.wi.st-eidiyya .ei-end .ei-bot:before{inset:-120px 0 -40px;background:linear-gradient(transparent,color-mix(in srgb,var(--vl) 55%,transparent) 90px,color-mix(in srgb,var(--vl) 82%,transparent) 150px)}
  @media(orientation:landscape) and (max-height:520px){.wi.wi.wi.wi.st-eidiyya:not(.in-frame) .ei-end .ei-top{padding-inline:76px}.wi.wi.wi.wi.st-eidiyya:not(.in-frame) .ei-end .ei-bot:before{inset:-30px -20px;background:radial-gradient(closest-side,color-mix(in srgb,var(--vl) 88%,transparent) 55%,transparent)}}
  .wi.wi.wi.wi.st-eidiyya section:not(.ei-free)>.wrap :is(details p,.faq p){color:var(--ink)}
  /* a card is a cotton handkerchief with a red thread sewn round it */
  .wi.wi.st-eidiyya.boxed section:not(.ei-free)>.wrap{background:#FFFDF6;border:0;border-radius:18px;box-shadow:0 18px 34px -18px rgba(60,30,10,.5)}
  .wi.wi.st-eidiyya.boxed section:not(.ei-free)>.wrap:before{border:1.6px dashed #B0361F;border-radius:12px;inset:8px}
`;
  // the models are half of this template's weight: fetched only when an eidiyya is opened, not with every visit
  let kitting = null;
  const load = () => kitting || (kitting = window.WaadEidiyyaKit ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'img/kit/eidiyyakit.js'; s.onload = ok; s.onerror = () => { kitting = null; s.remove(); no(); }; document.head.appendChild(s); }));
  let done = false;
  function ensureCss() { if (done) return; done = true; const s = document.createElement('style'); s.id = 'waad-eidiyya-css'; s.textContent = CSS; document.head.appendChild(s); }
  const poster = (tpl, small) => `img/art/eidiyya${tpl.va ? '-' + tpl.va : ''}${small ? '-t' : ''}.webp`;
  function vars(tpl) {
    const L = tpl.lux || {};
    return { '--poster': `url(${poster(tpl)})`, '--vl': L.vl || tpl.p.bg, '--glass': L.glass || '#FFFDF6', '--gold': L.gold || '#B0361F', '--ink': tpl.p.ink, '--mu': tpl.p.muted };
  }
  const HAND = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V11m0-.5V9a1.5 1.5 0 0 1 3 0v2m0-.8a1.5 1.5 0 0 1 3 0V15c0 3.6-2.4 6-6 6-2.6 0-4-1.2-5.4-3.4L4 14.4a1.6 1.6 0 0 1 2.6-1.8L9 15"/></svg>';
  const sizeOf = d => { const n = String(d.bride || '').length + String(d.groom || '').length; return n > 24 ? ' ei-xlong' : n > 14 ? ' ei-long' : ''; };

  function patch(S, c) {
    const { tpl, d, g, esc, NM, events, fmt, h } = c;
    if (tpl.st !== 'eidiyya') return;
    ensureCss();
    const { nwords, pair, day, where } = h, en = d.months === 'en';
    if (S.countdown) S.countdown = S.countdown.replace('العدّ التنازلي<', 'ما بقي على العيد<');
    const first = events[0] || {}, ft = first.date ? fmt(first.date, first.time, d.months) : null;
    S.hero = `<header class="lx-hero st-hero" data-date="${esc([first.date || '', first.time || '', d.months || ''].join('|'))}"><div class="ei-top">${g ? `<div class="lx-to">إلى ${esc(g.name)}</div>` : ''}<p class="ei-kicker">${esc(d.headline || 'عيدكم مبارك')}</p><div class="names${sizeOf(d)}" role="heading" aria-level="1">${nwords(d, NM, esc, pair ? (en ? '&amp;' : 'و') : '')}</div></div>
      <div class="ei-bot">${day ? `<p class="ei-dt"><b>${esc(day.day)}، ${esc(day.greg)}</b>${ft && ft.time ? (en ? 'at ' : 'الساعة ') + esc(ft.time) : ''}${where ? `<br>${esc(where)}` : ''}</p>` : ''}<p class="ei-tap">${HAND}<span>${en ? 'Scroll and follow the coin' : 'مرّروا ولحقوا القطعة'}</span></p></div></header>`;
    const last = events.slice().sort((a, b) => String(a.date || '').localeCompare(String(b.date || ''))).pop() || {}, lt = last.date ? fmt(last.date, last.time, d.months) : null;
    S.closing = `<footer class="lx-close ei-end"><div class="ei-top"><div class="ei-say"><p class="sc">${esc(d.closing || 'عيدكم مبارك، وبيتنا مفتوح لكم')}</p><p class="nm">${NM(d, ' و', esc)}</p></div></div><div class="ei-bot">${lt ? `<p class="ei-dt">${esc(lt.day)}، ${esc(lt.greg)}${lt.time ? '<br>' + (en ? 'at ' : 'الساعة ') + esc(lt.time) : ''}</p>` : ''}<p class="by">${en ? 'Made with' : 'صُممت بـ'} <a href="#/">وعد</a></p></div></footer>`;
    const gap = (keys, n) => { const k = keys.find(k => typeof S[k] === 'string' && S[k]); if (k) S[k] = S[k].replace(/^<(section|footer)([^>]*)>/, m => `<div class="ei-gap" data-sea="${n}" aria-hidden="true"></div>${m}`); };
    gap(['rsvp', 'wishes', 'closing'], 4); gap(['band1', 'story', 'gallery', 'dress', 'rsvp'], 3); gap(['events', 'timeline', 'story', 'gallery'], 2); gap(['countdown', 'events', 'letter'], 1);
  }

  // ---------- where the coin is, and the eye behind it ----------
  const W = E.WAY, R = .02, END = W.length - .001;
  let KEYS = null;
  const keys = () => KEYS || (KEYS = [[0, E.near(-.36, .0)], [1, E.near(.6, .03)], [1.5, E.near(1.85, .27, 0, .45)], [2.5, E.near(2.5, .25, .4, 1)], [3, E.near(3.05, .0, .5, 1)], [3.62, E.near(3.85, .02, .6, 1)], [3.8, END], [5, END]]);
  const distAt = s => { const K = keys(); let i = 0; while (i < K.length - 2 && s > K[i + 1][0]) i++; const [a, x] = K[i], [b, y] = K[i + 1]; return x + (y - x) * SC.clamp((s - a) / (b - a), 0, 1); };
  const add = (a, b, k = 1) => a.map((x, i) => x + b[i] * k), mix = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
  // behind the coin at the height of a hand
  function behind(d, c) {
    const b = W.at(Math.max(0, d - .24)).touch, h = Math.atan2(c[2] - b[2], c[0] - b[0]);
    // a little to one side, so that the face of the coin shows and it reads as a coin, not as a line
    const sx = Math.sin(h), sz = -Math.cos(h);
    return { eye: [c[0] - Math.cos(h) * .23 + sx * .066, c[1] + .042, c[2] - Math.sin(h) * .23 + sz * .066], at: [c[0] + sx * .012, c[1] + .032, c[2] + sz * .012] };
  }
  const fovOf = box => box.clientWidth > box.clientHeight * 1.05 ? 34 : 46;
  // since: seconds after the coin reached the step (-1: not yet). It rocks and jumps into the little purse on the stones
  // below while the shadow of a child's hand reaches over it; half a second of nothing; the paper crackers. Then the eye
  // leaves the purse and rises to the lane. joy: the guest's coin has come
  const turnZ = (a, m) => { const c = Math.cos(a), n = Math.sin(a), r = []; for (let i = 0; i < 3; i++) { const x = m[i * 3], y = m[i * 3 + 1]; r.push(c * x - n * y, n * x + c * y, m[i * 3 + 2]); } return r; };
  const turnX = (a, m) => { const c = Math.cos(a), n = Math.sin(a), r = []; for (let i = 0; i < 3; i++) { const y = m[i * 3 + 1], z = m[i * 3 + 2]; r.push(m[i * 3], c * y - n * z, n * y + c * z); } return r; };
  let FLAT = null;
  const flat = () => { if (!FLAT) { const m = RL.rest(R, TS, TS * .9995, -Math.PI / 2, 1.25).m; FLAT = [m[0], m[1], m[2], -m[3], -m[4], -m[5], -m[6], -m[7], -m[8]]; } return FLAT; };
  const TS = 1.5, LANDED = .8, POP = 1.35;
  const spot = () => { const e = W.at(END); return [e.p[0] + .2, -E.DROP, e.p[2]]; };
  function climax(S, s, box, since, joy) {
    const e = W.at(END), H = spot(), wide = box.clientWidth > box.clientHeight * 1.05, inside = [H[0], H[1] + .0095, H[2]], jj = sm(0, 1, joy || 0);
    const mine = add(inside, [0, 0, -.022], jj);
    let p = e.p, m = e.m;
    if (since < .35) m = turnX(.2 * Math.sin(since * 34) * (1 - since / .35), e.m);
    else if (since < LANDED) { const u = (since - .35) / (LANDED - .35); p = add(mix(e.p, mine, u), [0, .17, 0], Math.sin(Math.PI * u)); m = turnZ((1 - u) * Math.PI * 4, flat()); }
    else { p = mine; m = flat(); }
    S.coin = { p, m }; S.bag = H; if (S.kid) S.kid = [S.kid[0], S.kid[1], S.kid[2] + .8 * sm(0, .5, since)];
    S.guest = jj > 0 && since >= LANDED ? { p: add(inside, [0, 0, SC.lerp(.16, .022, jj)]), m: flat() } : null;
    // the shadow of the hand comes over the purse (the sun is low: what is h above the stones falls 1.6h before it)
    const come = sm(.1, LANDED - .05, since), up = .24;
    S.hand = [H[0] + up * 1.61 + .17 + .4 * (1 - come), H[1] + up, H[2] + up * .37 - .02];
    const from = behind(END, e.p), A = { eye: [H[0] - .24, H[1] + .62, .12], at: [H[0] - .02, H[1] + .02, 0] }, B = { eye: [H[0] - .34, H[1] + .76, .17], at: [H[0] + .01, H[1] + .03, 0] }, C = { eye: [H[0] - .17, H[1] + (wide ? .28 : .36), .05], at: [H[0] + .015, H[1], 0] };
    const k1 = sm(0, .55, since), k2 = sm(POP - .05, POP + .7, since), k3 = sm(2.3, 3.3, since);
    let eye = mix(mix(mix(from.eye, A.eye, k1), B.eye, k2), C.eye, k3), at = mix(mix(mix(from.at, A.at, k1), B.at, k2), C.at, k3), fov = wide ? 36 : 46;
    // and up: for the first time the whole lane is there, and nothing big stays behind the words that follow
    const r = Math.max(sm(4.4, 6.2, since), sm(4.05, 4.7, s));
    if (r > 0) { eye = mix(eye, [H[0] + .8, H[1] + 1.3, .05], r); at = mix(at, [H[0] - .8, .05, 0], r); fov = SC.lerp(fov, wide ? 46 : 58, r); }
    S.cam = { eye, at, fov }; S.land = [H[0], H[1] + .002, H[2]]; S.pop = since >= POP ? since - POP : -1;
    S.sh = { at: [mix([H[0]], [H[0] - 1], r)[0], -E.DROP, 0], r: 1.2 + 1.3 * r };
  }
  function setAt(S, s, box, since = -1, joy = 0) {
    const d = distAt(s), w = W.at(d), fov = fovOf(box), END_ = W.at(END);
    S.coin = { p: w.p, m: w.m }; const b = behind(d, w.p); S.cam = { eye: b.eye, at: b.at, fov }; S.hanky = 1; S.pop = -1; S.guest = null; S.hand = null; S.bag = s > 3.2 ? spot() : null;
    // the child walks up: the shadow reaches the coin before the hand does
    S.kid = s > 3.2 ? [END_.p[0] + .95 + 1.4 * (1 - sm(3.3, 3.78, s)), -E.DROP, .26] : null;
    // over the chalk the eye lifts and comes behind the coin, so that the whole date can be read on the stones
    const ck = sm(.45, .85, s) * (1 - sm(1.15, 1.4, s));
    if (ck > 0) { S.cam.eye = add(S.cam.eye, [-.1, .32, 0], ck); S.cam.at = add(S.cam.at, [.24, -.03, 0], ck); S.cam.eye[2] = SC.lerp(S.cam.eye[2], w.p[2], ck * .75); S.cam.at[2] = SC.lerp(S.cam.at[2], .05, ck * .9); }
    // round the tray: the eye steps out of the circle and looks in at the cakes and what is pressed on them
    const tr = sm(1.35, 1.75, s) * (1 - sm(2.3, 2.65, s));
    if (tr > 0) { const T = E.TRAY; S.cam.eye = mix(S.cam.eye, [T[0] - .27, .34, T[2] + .02], tr); S.cam.at = mix(S.cam.at, [T[0] + .02, .0, T[2]], tr); }
    // the swing throws the eye up: the lane from above with both boats in it, then down again
    const up = sm(2.7, 3.05, s) * (1 - sm(3.3, 3.62, s));
    if (up > 0) { const wide = box.clientWidth > box.clientHeight * 1.05; S.cam.eye = add(S.cam.eye, [wide ? -.9 : -1.75, wide ? 1.55 : .92, 0], up); S.cam.eye[2] *= 1 - up * .9; S.cam.at = add(S.cam.at, [.95, .22, 0], up); S.cam.at[2] *= 1 - up * .8; S.cam.fov = fov + (wide ? 6 : 19) * up; }
    S.near = .012 + up * up * .6; // high over the lane, what comes close to the eye (a flag, a boat) is cut away
    S.sh = { at: add(w.p, [.3 + up * .6, -w.p[1], 0]), r: 1.15 + up * 1.6 };
    if (since >= 0) climax(S, s, box, since, joy);
  }

  // ---------- the pictures drawn with letters ----------
  const fontOf = wi => (getComputedStyle(wi).getPropertyValue('--fs') || '').split(',')[0].replace(/["']/g, '').trim() || 'Reem Kufi';
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  function nameCanvas(name, font) {
    const c = canvas(512, 512), x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 512, 512); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = /[\u0600-\u06FF]/.test(name) ? 'rtl' : 'ltr';
    const words = String(name || '').trim().split(/\s+/), lines = words.length > 1 && name.length > 9 ? [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')] : [words.join(' ')];
    let f = lines.length > 1 ? 130 : 200; const fit = () => { x.font = `700 ${f}px "${font}", serif`; return Math.max(...lines.map(l => x.measureText(l).width)); }; while (f > 30 && fit() > 370) f -= 4;
    lines.forEach((l, i) => x.fillText(l, 256, 262 + (i - (lines.length - 1) / 2) * f * 1.15)); x.lineWidth = 8; x.strokeStyle = '#fff'; x.beginPath(); x.arc(256, 256, 232, 0, 7); x.stroke(); return c;
  }
  // chalk on the stones: the greeting, the day and the month, and the squares of a hopping game. Up on the screen is +x
  function chalkCanvas(parts, font) {
    const c = canvas(512, 400), g = c.getContext('2d'); g.translate(256, 200); g.rotate(Math.PI / 2); g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillStyle = g.strokeStyle = '#fffaf0'; g.lineWidth = 6; g.lineCap = 'round';
    const put = (t, y, f, col) => { g.fillStyle = col || '#fffaf0'; g.font = `700 ${f}px "${font}", serif`; while (f > 20 && g.measureText(t).width > 260) g.font = `700 ${f -= 4}px "${font}", serif`; g.fillText(t, 0, y); };
    put(parts.num, -96, 150, '#0F3A66'); put(parts.month, 6, 76, '#B0361F'); put(parts.greet, 92, 64, '#1F6F55');
    g.strokeStyle = '#B5651D'; [[-150, 140, 60], [-84, 140, 60], [-18, 140, 60], [48, 140, 60], [114, 140, 60]].forEach(([x, y, s], i) => { g.strokeRect(x + (i % 2) * 3, y + (i % 3) * 3, s, s); });
    return c;
  }
  // the pieces of the date on the tops of the cakes (places as in the engine's CAKES)
  function cakeCanvas(parts, font) {
    const c = canvas(280, 360), g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 280, 360); g.fillStyle = g.strokeStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.lineWidth = 3.4;
    [[0, 0, parts.num, 62], [-.1, -.066, parts.week, 36], [-.1, .072, parts.month, 44], [.1, -.066, parts.time, 36], [.1, .072, parts.year, 34], [0, -.132, 'عيد', 46], [0, .132, 'مبارك', 36]].forEach(([x, z, t, f]) => {
      g.save(); g.translate((x + .14) / .28 * 280, (z + .18) / .36 * 360); g.rotate(Math.PI / 2); g.font = `700 ${f}px "${font}", serif`; while (f > 12 && g.measureText(t).width > 66) g.font = `700 ${f -= 2}px "${font}", serif`; g.fillText(t, 0, 0); g.strokeText(t, 0, 0); g.restore(); });
    return c;
  }
  function partsOf(date, time, months, greet) {
    const x = new Date((date || '2027-03-09') + 'T12:00:00Z'), f = o => new Intl.DateTimeFormat(months === 'en' ? 'en-GB' : months === 'ar' ? 'ar-EG-u-nu-latn' : 'ar-JO-u-nu-latn', Object.assign({ timeZone: 'UTC' }, o)).format(x);
    return { num: String(x.getUTCDate()), month: f({ month: 'long' }), week: f({ weekday: 'long' }), year: String(x.getUTCFullYear()), time: String(time || '11:00').replace(/^0/, ''), greet };
  }

  // the ring of the coin on the stone, made on the spot
  let ac = null;
  function ring(k = 1) { try { const A = window.AudioContext || window.webkitAudioContext; if (!A || (navigator.userActivation && !navigator.userActivation.hasBeenActive)) return; ac = ac || new A(); ac.resume(); const t = ac.currentTime; [3150, 4720, 6900].forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.setValueAtTime(.05 * k / (i + 1), t); g.gain.exponentialRampToValueAtTime(.0001, t + .55); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .6); }); } catch (e) {} }
  function crack() { try { const A = window.AudioContext || window.webkitAudioContext; if (!A || !ac) return; const t = ac.currentTime, b = ac.createBuffer(1, ac.sampleRate * .18, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 4); [0, .12].forEach(at => { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.value = .22; s.connect(g).connect(ac.destination); s.start(t + at); }); } catch (e) {} }

  const guestName = wi => { const i = wi.querySelector('#rsvp form input[name=name]') || wi.querySelector('#rsvp form input:not([type=checkbox]):not([type=radio])'), to = wi.querySelector('.st-hero .lx-to'); return ((i && i.value) || (to && to.textContent.replace(/^(إلى|To)\s+/, '')) || 'ضيفنا').trim(); };

  function mount(wi, frame, tpl, scroller) {
    if (tpl.st !== 'eidiyya') return;
    Object.entries(vars(tpl)).forEach(([k, v]) => wi.style.setProperty(k, v));
    const stage = document.createElement('div'); stage.className = 'ei-stage'; wi.prepend(stage); const veil = document.createElement('div'); veil.className = 'ei-veil';
    if (frame) { const x = scroller.clientHeight || 588; stage.style.height = x + 'px'; stage.style.marginBottom = -x + 'px'; }
    const rm = SC.RM(), gaps = [...wi.querySelectorAll('.ei-gap')], end = wi.querySelector('.ei-end'), hero = wi.querySelector('.st-hero');
    const boxed = () => wi.classList.contains('boxed');
    let last = null, was = 0, vh = 0, s = 0, sc = null, fired = 0, popped = 0, joy = 0, made = '';
    const story = top => { let x = 0; const step = (to, p) => { x += (to - x) * SC.clamp(p, 0, 1); }; gaps.forEach(g => { const r = g.getBoundingClientRect(); step(+g.dataset.sea, (vh * .86 - (r.top - top)) / (r.height * .72)); }); if (end) step(5, (vh - (end.getBoundingClientRect().top - top)) / (vh * .85)); return x; };
    const open = [hero, ...gaps, end].filter(Boolean), words = top => { let c = 0; open.forEach(g => { const r = g.getBoundingClientRect(); c += Math.max(0, Math.min(r.bottom - top, vh) - Math.max(r.top - top, 0)) / vh; }); return 1 - SC.ease(c, .3, .85); };
    // the pictures with letters are drawn again when the words or the language change
    const say = () => {
      if (!sc || !sc.ok) return;
      const who = end && end.querySelector('.nm'), dt = (hero && hero.dataset.date) || '', name = who ? who.textContent.trim() : '', en = wi.dir === 'ltr', key = name + dt + en; if (key === made) return; made = key;
      const font = fontOf(wi), [date, time, months] = dt.split('|'), parts = partsOf(date, time, months, en ? 'Eid Mubarak' : 'عيد مبارك');
      const draw = () => { sc.picture('name', nameCanvas(name, font)); sc.picture('chalk', chalkCanvas(parts, font)); sc.picture('cake', cakeCanvas(parts, font)); };
      draw(); if (document.fonts) document.fonts.load(`700 64px "${font}"`, name + parts.month + 'عيد').then(draw, () => {});
    };
    const build = () => {
      if (!stage.isConnected) return; stage.append(veil);
      sc = E.create(stage, {
        theme: E.theme(tpl), still: rm,
        ready: () => requestAnimationFrame(() => { wi.classList.add('b3', 'ei-live'); }),
        skip: () => { if (sc && sc.state && sc.state.ready && (frame || document).querySelector('.op:not(.gone)')) return true; const r = stage.getBoundingClientRect(); return r.bottom <= 0 || r.top >= innerHeight; },
        tick(S, now) {
          const top = frame ? scroller.getBoundingClientRect().top : 0, t = top - wi.getBoundingClientRect().top; vh = stage.clientHeight;
          const d = last == null ? 0 : t - last, snap = last == null || rm || Math.abs(d) > vh * 1.6, q = story(top), k = 1 - Math.exp(-Math.min(.12, (now - was) / 1000) * 4.6); was = now;
          s = snap ? q : SC.lerp(s, q, k); if (Math.abs(s - q) < .0006) s = q; stage.dataset.s = s.toFixed(2);
          say(); S.world = rm ? 3 : now / 2000;
          // the step: once the coin is over it, it falls in its own time
          if (s < 3.6) fired = popped = 0; else if (!fired && s >= 3.8) fired = now;
          const since = rm ? (s >= 3.8 ? 12 : -1) : fired ? (now - fired) / 1000 : -1;
          if (joy) joy = Math.min(9, joy + Math.min(.05, k / 4.6));
          setAt(S, rm ? Math.round(s) : s, stage, since, rm && joy ? 1 : joy);
          if (rm && since >= 0) S.pop = 9;
          if (!rm && S.pop >= 0 && !popped) { popped = 1; ring(.6); crack(); }
          const w = words(top); S.soft = snap ? w : SC.lerp(S.soft || 0, w, Math.min(1, k * 1.3)); veil.style.opacity = (S.soft * (boxed() ? .1 : .2)).toFixed(3);
          last = t;
        }
      });
      if (!sc.ok) stage.append(veil);
    };
    const start = () => { stage.append(veil); if (can3d()) load().then(build, () => {}); };
    const op = (frame || document).querySelector('.op'), go = () => start();
    if (op && !op.classList.contains('go') && !rm) { let on = false; const g1 = () => { if (on) return; on = true; mo.disconnect(); go(); }, mo = new MutationObserver(() => { if (op.classList.contains('go')) setTimeout(g1, 3000); }); mo.observe(op, { attributes: true, attributeFilter: ['class'] }); } else go();
    // an accepted reply sends a coin with the guest's name
    const form = wi.querySelector('#rsvp form'), ok = form && form.querySelector('.done');
    if (ok) { const show = () => { const box = form.querySelector('.ei-guest'), yes = !ok.hidden && !form.querySelector('[data-att="no"][aria-pressed="true"]'); if (!yes) { if (box) box.remove(); joy = 0; return; } if (sc && sc.ok) { sc.picture('guest', nameCanvas(guestName(wi), fontOf(wi))); sc.touch(); } joy = joy || .001; ring(); if (box) return; const n = document.createElement('p'); n.className = 'ei-guest'; n.setAttribute('role', 'status'); n.textContent = wi.dir === 'ltr' ? 'A coin with your name is waiting beside ours' : 'صارت لكم عيدية باسمكم جنب عيديتنا'; form.append(n); }; show(); new MutationObserver(show).observe(ok, { childList: true, attributes: true, attributeFilter: ['hidden'] }); }
  }

  // ---------- the «coinroll» opening: the handkerchief on grandmother's knee; the guest pulls its end ----------
  const OPEN_CSS = `.op-coinroll{touch-action:none}.op-coinroll .egl{position:absolute;inset:0;background:var(--vl) 50% 50%/cover no-repeat}.op-coinroll .egl canvas{position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity .5s}.op-coinroll .egl canvas[data-ready]{opacity:1}
  .op-coinroll .ei-top{position:absolute;left:0;right:0;top:max(52px,5%);padding:0 18px;text-align:center;z-index:2;opacity:0;transition:opacity 1.2s 3.4s}.op-coinroll.go .ei-top,.op-coinroll .ei-top.now{opacity:1}
  .op-coinroll .names :is(span,i){display:inline-block}.op-coinroll .to~.ei-top{top:calc(max(52px,5%) + 40px)}
  .op.op-coinroll .op-skip{opacity:1;visibility:visible;transition:none}
  .op-coinroll>.to,.op-coinroll>.hint{position:absolute;inset-inline:0;width:max-content;max-width:86%;margin-inline:auto;padding:7px 20px 9px;border-radius:99px;background:rgba(255,253,246,.92);border:1px solid rgba(176,54,31,.5);color:#17404A!important;z-index:5}
  .op-coinroll>.to{top:max(16px,4%)!important;bottom:auto!important}.op-coinroll>.hint{bottom:max(26px,8%)!important;top:auto!important}`;
  function openAt(S, u, box, pull) {
    setAt(S, 0, box, -1); const wide = box.clientWidth > box.clientHeight * 1.05, knee = { eye: [-1.42, .57, .04], at: [-1.19, .405, -.2], fov: wide ? 28 : 40 };
    S.hanky = u <= 0 ? .22 * pull : SC.lerp(.22 * pull, 1, sm(0, 1.2, u));
    const d0 = keys()[0][1], rolled = d0 * sm(2.3, 4.8, u), w = W.at(rolled), from = [-1.11, .41, -.09];
    let p = w.p, m = w.m;
    if (u < 1.0) p = [-1.2, .36, -.2];
    else if (u < 1.75) { const k = (u - 1) / .42; if (k < 1) p = [SC.lerp(from[0], w.p[0], k), SC.lerp(from[1], R, k * k), SC.lerp(from[2], w.p[2], k)]; else { const b = Math.min(1, (u - 1.42) / .33); p = [w.p[0], R + .055 * Math.sin(b * Math.PI), w.p[2]]; } }
    S.coin = { p, m: m };
    const b = behind(rolled, p), k = sm(.9, 2.1, u); S.cam = { eye: mix(knee.eye, b.eye, k), at: mix(knee.at, b.at, k), fov: SC.lerp(knee.fov, fovOf(box), k) };
    S.sh = { at: [SC.lerp(-1.1, p[0] + .2, k), 0, -.05], r: SC.lerp(.8, 1.15, k) };
  }
  const can3d = () => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; } };
  const scene = (p, o) => ({
    wait: SC.RM() || !can3d() ? 50 : 5200,
    html: '<div class="egl"></div><div class="ei-top"><p class="ei-kicker"></p><div class="names" role="heading" aria-level="1"></div></div>',
    after(d) {
      ensureCss(); if (!document.getElementById('waad-coinroll-css')) { const s = document.createElement('style'); s.id = 'waad-coinroll-css'; s.textContent = OPEN_CSS; document.head.appendChild(s); }
      const own = o.tpl && o.tpl.st === 'eidiyya', tpl = own ? o.tpl : window.WaadTemplates.resolve('eidiyya', [], null), V = vars(tpl);
      ['--vl', '--gold', '--ink'].forEach(k => d.style.setProperty(k, V[k])); d.style.setProperty('--fs', `'${tpl.f.s}', serif`);
      const host = d.querySelector('.egl'), top = d.querySelector('.ei-top'), kick = top.firstChild, nm = top.querySelector('.names');
      const same = () => {
        const wi = d.parentNode && d.parentNode.querySelector('.wi'), page = own && wi && wi.querySelector('.st-hero');
        if (page) { const a = page.querySelector('.names'); nm.innerHTML = a.innerHTML; nm.className = a.className; kick.textContent = page.querySelector('.ei-kicker').textContent; top.dir = wi.dir || 'rtl'; }
        else { nm.innerHTML = o.nm; kick.textContent = 'عيدكم مبارك'; const n = nm.textContent.trim().length; nm.classList.toggle('ei-long', n > 16 && n <= 27); nm.classList.toggle('ei-xlong', n > 27); }
      };
      same(); if (SC.RM() || !can3d()) { top.classList.add('now'); host.style.backgroundImage = `url(${poster(tpl)})`; }
      let t0 = 0, sc = null, pull = 0, y0 = null, rung = 0;
      // the end of the handkerchief follows the finger; far enough, or a touch, and the knot gives
      d.addEventListener('pointerdown', e => { y0 = e.clientY; });
      d.addEventListener('pointermove', e => { if (y0 == null || d.classList.contains('go')) return; pull = SC.clamp((e.clientY - y0) / (d.clientHeight * .24), 0, 1); if (sc && sc.ok) sc.touch(); if (pull >= 1) { y0 = null; d.click(); } });
      ['pointerup', 'pointercancel'].forEach(t => d.addEventListener(t, () => { y0 = null; }));
      if (can3d()) load().then(() => requestAnimationFrame(() => {
        if (!host.isConnected || d.classList.contains('gone')) return; same();
        sc = E.create(host, {
          theme: E.theme(tpl), warm: 24,
          tick(S, now) {
            if (d.classList.contains('go') && !t0) t0 = now; const u = SC.RM() ? (t0 ? 99 : 0) : t0 ? (now - t0) * (d.pace || 1) / 1000 : 0;
            if (!t0 && y0 == null) pull *= .9; S.world = now / 2000; openAt(S, u, host, pull);
            if (u > 1.42 && !rung) { rung = 1; ring(); }
          }
        });
      }), () => {});
      const gone = new MutationObserver(() => { if (d.classList.contains('gone')) { gone.disconnect(); setTimeout(() => sc && sc.ok && sc.destroy(), 900); } }); gone.observe(d, { attributes: true, attributeFilter: ['class'] });
    }
  });

  window.WaadEidiyya = { patch, mount, setAt, openAt, ensureCss, vars, poster, scene, nameCanvas };
})();
