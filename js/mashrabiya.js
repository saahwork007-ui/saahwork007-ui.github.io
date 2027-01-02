/* Waad — «mashrabiya»: the invitation around a carved walnut screen and the Damascene house behind it (mashrabiya3d.js). The scene
   stands behind the page; scrolling leads in by the door, past the fountain, along the gallery of lanterns and out into the garden
   at night, and going up again leads back. The names are gold letters in the scene; the page keeps them as text for readers and
   for devices without WebGL. Also the «latticeturn» opening. */
(function () {
  'use strict';
  const SC = window.WaadScene, E = SC.ease, L3 = window.WaadMashrabiya3D;
  // an eight-pointed star and a strip of small ones, for the date and the dividers
  const star = (cx, cy, r, k = .765) => Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2, q = i % 2 ? r * k : r; return `${(cx + Math.sin(a) * q).toFixed(1)} ${(cy - Math.cos(a) * q).toFixed(1)}`; }).join('L');
  const strip = col => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='${col}' stroke-width='1.4'><path d='M${star(12, 12, 11.6)}Z'/><circle cx='12' cy='12' r='3'/><path d='M0 0L4 4M24 0L20 4M0 24L4 20M24 24L20 20'/></svg>`)}")`;
  const CSS = `
  .wi.wi.st-mashrabiya{overflow:clip;--wd:var(--mb-wood,#5C3219);--gold:var(--mb-line,#B98A4A)}
  .st-mashrabiya .mb-stage{position:sticky;top:0;height:100vh;height:100lvh;margin-bottom:-100vh;margin-bottom:-100lvh;z-index:0;overflow:hidden;background:var(--bg) var(--poster) 50% 50%/cover no-repeat;pointer-events:none}
  .st-mashrabiya .mb-stage canvas{opacity:0;transition:opacity .6s}.st-mashrabiya .mb-stage canvas[data-ready]{opacity:1}
  @media(min-aspect-ratio:3/4){.st-mashrabiya .mb-stage{background-size:auto 100%}}
  .st-mashrabiya>:not(.mb-stage,.mus,.wlang){position:relative;z-index:1}
  .wi.wi.st-mashrabiya section{padding:34px 0 22px;background:none}
  /* two looks, chosen in the dashboard or by the customer. Without cards: the words stand straight on the scene, under a strip of the lattice, while the whole scene goes calm. With cards: each section is a stone tablet in a walnut frame */
  .wi.wi.st-mashrabiya section>.wrap{width:100%;max-width:640px;margin-inline:auto;box-sizing:border-box;padding:72px 26px 52px;position:relative;isolation:isolate;text-align:center}
  .wi.wi.st-mashrabiya section>.wrap:before{content:'';position:absolute;top:38px;left:50%;translate:-50% 0;width:192px;height:24px;background:var(--strip) center/24px 24px repeat-x}
  .st-mashrabiya .mb-veil{position:absolute;inset:0;background:var(--vl,var(--bg));opacity:0;z-index:2;pointer-events:none}
  .wi.wi.st-mashrabiya:not(.boxed) :is(section,.mb-end){text-shadow:0 0 12px var(--vl)}.wi.wi.st-mashrabiya:not(.boxed) :is(p.m,.lead,.lx-card p){color:var(--ink)}
  .wi.wi.wi.st-mashrabiya:not(.boxed) section .lx-card{background:none;border:0;box-shadow:none;padding-inline:0}
  .wi.wi.wi.st-mashrabiya:not(.boxed) section .lx-card:before,.wi.wi.wi.st-mashrabiya:not(.boxed) section .lx-card:after{display:none}
  /* the card look keeps clear of the picture: narrow tablets, light frames, the court seen at their sides and between
     them, and on a wide screen they stand to one side of the doorway */
  .wi.wi.st-mashrabiya.boxed section{padding:11svh 0}
  .wi.wi.st-mashrabiya.boxed section>.wrap{width:calc(100% - 64px);max-width:390px;padding:52px 18px 26px;border:3px solid var(--wd);border-radius:120px 120px 6px 6px/54px 54px 6px 6px;background:color-mix(in srgb,var(--card) 91%,transparent);box-shadow:inset 0 0 0 1px var(--gold),0 18px 34px -24px rgba(30,14,4,.7)}
  .wi.wi.st-mashrabiya.boxed section>.wrap:before{top:18px;width:120px}
  .wi.wi.st-mashrabiya.boxed h2.sc{font-size:clamp(23px,6.4cqi,30px)}
  .wi.wi.wi.st-mashrabiya.boxed section .lx-card{background:none;border:0;box-shadow:none;padding-inline:0}
  .wi.wi.wi.st-mashrabiya.boxed section .lx-card:before,.wi.wi.wi.st-mashrabiya.boxed section .lx-card:after{display:none}
  .wi.wi.wi.st-mashrabiya.boxed section>.wrap{max-width:390px!important}
  .wi.wi.wi.st-mashrabiya.boxed [data-s=rsvp] form,.wi.wi.wi.st-mashrabiya.boxed #rsvp form{display:block!important;max-width:100%!important}
  .wi.wi.wi.st-mashrabiya.boxed .lx-cd{gap:5px}.wi.wi.wi.st-mashrabiya.boxed .lx-cd b{font-size:26px}.wi.wi.wi.st-mashrabiya.boxed .lx-cd div{flex:1 1 0}
  @media(orientation:landscape){@container (min-width:900px){.wi.wi.wi.st-mashrabiya.boxed:not(.in-frame) section>.wrap{margin-inline:4cqi auto}}}
  .wi.wi.st-mashrabiya h2.sc{font-family:var(--fs);font-weight:600;font-size:clamp(25px,7.4cqi,34px);color:var(--ink);line-height:1.5}
  /* hero and closing: the words stand in the opening of the arch, the names between them */
  .wi.wi.st-mashrabiya .st-hero,.wi.wi.st-mashrabiya .mb-end{--tg:0 0 4px var(--gl),0 0 12px var(--gl),0 0 22px var(--gl);position:relative;min-height:100svh;display:flex;flex-direction:column;justify-content:flex-start;align-items:center;padding:11svh 20px 0!important;box-sizing:border-box;background:none;text-align:center;touch-action:manipulation}
  .wi.in-frame.in-frame.st-mashrabiya .st-hero{min-height:590px;padding-top:58px!important}.wi.in-frame.st-mashrabiya :is(.mb-hl,.mb-end .sc,.lx-to){font-size:14.5px;line-height:1.4}
  .wi.wi.st-mashrabiya :is(.st-hero .lx-to,.mb-hl,.mb-dt,.mb-tap,.mb-end .sc,.mb-end .mb-at,.mb-end .by){color:var(--mb-w)!important;font-weight:500;text-shadow:var(--tg)}
  .st-mashrabiya .st-hero .lx-to{margin:0 0 2px;padding:0;background:none;border:0;box-shadow:none;font-size:16px}
  .st-mashrabiya .mb-hl,.wi.st-mashrabiya .mb-end .sc{margin:0;font-family:var(--fb);font-size:clamp(14.5px,2.1svh,18px);line-height:1.5;max-width:min(62cqi,17em);text-wrap:balance}
  .st-mashrabiya .names,.wi.st-mashrabiya .mb-end .nm{position:absolute;top:36svh;left:50%;translate:-50% -50%;width:60cqi;max-width:420px;font-family:var(--fs);font-size:clamp(34px,11cqi,66px);line-height:1.25;margin:0;color:var(--ac);transition:opacity .4s}
  .st-mashrabiya .names.mb-long{font-size:clamp(28px,8.5cqi,54px)}.st-mashrabiya .names.mb-xlong{font-size:clamp(24px,7cqi,46px)}
  .wi.in-frame.st-mashrabiya :is(.names,.mb-end .nm){top:212px}
  .st-mashrabiya .names i{font-style:normal;font-size:.5em;color:inherit;padding:0 .18em;vertical-align:.16em}
  /* once the live picture is up, the names are written in gold in the water; the written ones stay for readers */
  .wi.wi.st-mashrabiya.b3 :is(.names,.mb-end .nm){opacity:0!important}
  .st-mashrabiya .mb-dt,.wi.st-mashrabiya .mb-end .mb-at{position:absolute;top:49.5svh;inset-inline:0;margin:0 auto;max-width:12.5em;text-wrap:balance;font-size:18px;line-height:1.6}.st-mashrabiya .mb-dt b{font-weight:500}
  .wi.in-frame.st-mashrabiya :is(.mb-dt,.mb-end .mb-at){top:292px}
  /* a soft dusk behind the words over the brightest part of the court, with no edge */
  .st-mashrabiya :is(.mb-dt,.mb-hl){isolation:isolate}.st-mashrabiya .mb-hl{position:relative}.st-mashrabiya :is(.mb-dt,.mb-hl):before{content:"";position:absolute;inset:-34px -52px;z-index:-1;background:radial-gradient(closest-side,var(--gs) 20%,transparent);pointer-events:none}.st-mashrabiya .mb-hl:before{background:radial-gradient(closest-side,var(--gs) 52%,transparent)}
  .st-mashrabiya .mb-tap{position:absolute;bottom:max(2.2svh,16px);left:50%;translate:-50% 0;display:flex;align-items:center;gap:8px;width:max-content;min-height:44px;padding:6px 20px;border:0;cursor:pointer;background:none;font:500 14.5px var(--fb)}
  .wi.in-frame.st-mashrabiya .mb-tap{bottom:8px}.st-mashrabiya .mb-tap svg{width:20px;height:20px;color:inherit}
  /* at the door the words stand lower than under the arch: over them is the carved lattice */
  .wi.wi.wi.st-mashrabiya:not(.in-frame) .st-hero{padding-top:21svh!important}.st-mashrabiya .names{top:41.8svh}.st-mashrabiya .mb-dt{top:54.5svh}
  .wi.in-frame.in-frame.in-frame.st-mashrabiya .st-hero{padding-top:124px!important}.wi.in-frame.st-mashrabiya .names{top:236px}.wi.in-frame.st-mashrabiya .mb-dt{top:310px}
  .st-mashrabiya .mb-gap{height:calc(170svh*var(--gp,1))}.wi.in-frame.st-mashrabiya .mb-gap{height:calc(960px*var(--gp,1))}
  /* the scene has its own doves and its own carving: the drawn ones stay away */
  .wi.wi.st-mashrabiya .lx-dv,.wi.wi.st-mashrabiya .lx-notch{display:none}
  /* the date inside a star */
  .st-mashrabiya .mb-date{display:flex;justify-content:center;margin:2px 0 20px}.st-mashrabiya .mb-date svg{width:min(210px,62cqi);height:auto}
  .st-mashrabiya .mb-date path{fill:none;stroke:var(--gold)}.st-mashrabiya .mb-date text{fill:var(--ink);text-anchor:middle;font-family:var(--fb);direction:rtl}
  .wi.wi.st-mashrabiya .lx-cd{gap:6px}.wi.wi.st-mashrabiya .lx-cd em{display:none}
  .wi.wi.st-mashrabiya .lx-cd div{flex:0 1 72px;aspect-ratio:4/5;display:flex;flex-direction:column;justify-content:center;border:1px solid var(--gold);border-radius:40px 40px 4px 4px;background:var(--soft)}
  .wi.wi.st-mashrabiya .lx-cd b{font-family:var(--fs);font-size:clamp(24px,8cqi,34px)}.wi.wi.st-mashrabiya .lx-cd span{color:var(--ink)}
  /* photographs behind pointed arches, like the windows of a court */
  .st-mashrabiya .mb-gal{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:14px}
  .st-mashrabiya .mb-gal figure{margin:0;aspect-ratio:3/4.3;padding:5px 5px 6px;background:var(--wd);clip-path:polygon(0 100%,0 34%,3% 25%,10% 17%,22% 9%,36% 4%,50% 0,64% 4%,78% 9%,90% 17%,97% 25%,100% 34%,100% 100%)}
  .st-mashrabiya .mb-gal img{display:block;width:100%;height:100%;object-fit:cover;clip-path:polygon(0 100%,0 34%,3% 25%,10% 17%,22% 9%,36% 4%,50% 0,64% 4%,78% 9%,90% 17%,97% 25%,100% 34%,100% 100%)}
  .st-mashrabiya .mb-gal figure:first-child:nth-last-child(odd){grid-column:1/-1;width:72%;justify-self:center}
  .wi.wi.st-mashrabiya #rsvp :is(input,select,textarea){min-height:46px;border:1px solid color-mix(in srgb,var(--wd) 45%,transparent);border-radius:4px;background:#fff;color:#2E1B0E}
  .wi.wi.st-mashrabiya #rsvp button,.wi.wi.st-mashrabiya .wf :is(button,input){min-height:46px}
  .wi.wi.wi.st-mashrabiya .lx-form .seg button{min-height:46px;min-width:44px}
  .wi.wi.wi.st-mashrabiya .wlang{min-height:44px;min-width:46px;color:#2E1B0E}
  .wi.wi.st-mashrabiya .mb-end{margin-top:calc(112svh*var(--gp,1))}
  .wi.in-frame.in-frame.st-mashrabiya .mb-end{min-height:588px;margin-top:calc(640px*var(--gp,1));padding-top:72px!important}
  .wi.st-mashrabiya .mb-end .wrap{padding:0;position:static}
  .wi.st-mashrabiya .mb-end .by{position:absolute;bottom:max(2.6svh,20px);left:50%;translate:-50% 0;width:max-content;margin:0;font-size:13px}.wi.st-mashrabiya .mb-end .by a{color:inherit}
  .wi.in-frame.st-mashrabiya .mb-end .by{bottom:14px}
  @media(prefers-reduced-motion:no-preference){.st-mashrabiya .mb-tap svg{animation:mbTap 3.4s ease-in-out infinite}}@keyframes mbTap{25%{transform:rotate(-14deg)}75%{transform:rotate(14deg)}}
  @media(max-aspect-ratio:1/2){.wi.wi.wi.st-mashrabiya:not(.in-frame) .mb-end{padding-top:clamp(70px,13.4svh,130px)!important}}
  @media(orientation:landscape) and (min-height:521px){.wi.wi.wi.st-mashrabiya:not(.in-frame) .mb-end{padding-top:9.5svh!important}.wi.wi.wi.st-mashrabiya:not(.in-frame) :is(.mb-hl,.mb-end .sc){max-width:min(46svh,21em)}.wi.wi.wi.st-mashrabiya:not(.in-frame) :is(.mb-dt,.mb-end .mb-at){max-width:44svh}}
  @media(orientation:landscape) and (max-height:520px){.wi.wi.wi.st-mashrabiya:not(.in-frame) :is(.mb-hl,.mb-dt,.mb-end .sc,.mb-end .mb-at,.lx-to){font-size:12.5px;line-height:1.35;max-width:48svh;margin-bottom:0}.wi.wi.wi.st-mashrabiya:not(.in-frame) .mb-tap{display:none}.wi.wi.wi.st-mashrabiya:not(.in-frame) .names{font-size:30px}}
  @media(orientation:landscape) and (max-height:520px){.st-mashrabiya .names{top:41svh}.st-mashrabiya .mb-dt{top:55svh}}
  @container (min-width:1000px){.wi.wi.wi.st-mashrabiya .lx-to{font-size:20px}.wi.wi.wi.st-mashrabiya :is(.mb-hl,.mb-dt,.mb-end .mb-at,.mb-end .sc){font-size:clamp(18px,2.4svh,27px)}}
  @media(prefers-reduced-motion:reduce){.st-mashrabiya .mb-stage canvas{transition:none}}`;
  let done = false;
  function ensureCss() { if (done) return; done = true; const s = document.createElement('style'); s.id = 'waad-mashrabiya-css'; s.textContent = CSS; document.head.appendChild(s); }
  const poster = (tpl, small) => `img/art/mashrabiya${tpl && tpl.va ? '-' + tpl.va : ''}${small ? '-t' : ''}.webp`;
  function vars(tpl) { const L = tpl.lux || {}; return { '--poster': `url(${poster(tpl)})`, '--mb-wood': L.frame || '#5C3219', '--mb-line': L.line || '#B98A4A', '--mb-w': '#FFF3DF', '--ac': tpl.p.accent, '--gl': L.glow || 'rgba(52,22,8,.95)', '--gs': tpl.dark ? 'rgba(20,14,34,.55)' : 'rgba(58,26,10,.82)', '--vl': tpl.p.bg, '--strip': strip(L.line || '#B98A4A') }; }

  function patch(S, c) {
    const { tpl, d, g, esc, NM, events, photos, T, h } = c;
    if (tpl.st !== 'mashrabiya') return;
    ensureCss();
    const { nwords, pair, day, where } = h, fmt = c.fmt;
    const last = events.slice().sort((a, b) => String(a.date || '').localeCompare(String(b.date || ''))).pop() || {}, lt = last.date ? fmt(last.date, last.time, d.months) : null;
    const len = Math.max(...NM(d, '|', x => x).split('|').map(x => x.trim().length));
    S.hero = `<header class="lx-hero st-hero mb-hero" data-pair="${pair ? 1 : 0}">
      ${g ? `<div class="lx-to" data-rv>إلى ${esc(g.name)}</div>` : ''}<p class="mb-hl" data-rv>${esc(d.headline || 'ندعوكم لحضور حفل زفافنا')}</p>
      <div class="names${len > 14 ? ' mb-xlong' : len > 8 ? ' mb-long' : ''}" role="heading" aria-level="1">${nwords(d, NM, esc, pair ? '&' : '')}</div>
      ${day ? `<p class="mb-dt" data-rv="2"><b>${esc(day.day)}، ${esc(day.greg)}</b>${where ? `<br>${esc(where)}` : ''}</p>` : ''}
      <button type="button" class="mb-tap" aria-label="أطلقوا الحمام"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 13c4 0 6-1 8-4 1.500-3 4-5 8-5-1 4-2 6-4 8l5 1-4 3c-2 3-5 4-9 3"/><path d="M3 13l4 2-2 4"/></svg><span>المسوا لينطلق الحمام</span></button></header>`;
    if (photos.length && S.gallery) S.gallery = `<section><div class="wrap"><h2 class="sc" data-rv>${T('gallery', 'من قصتنا')}</h2><div class="mb-gal">${photos.slice(0, 7).map((u, i) => `<figure data-rv="${i % 3}"><img src="${esc(u)}" alt="صورة ${i + 1}" loading="lazy"></figure>`).join('')}</div></div></section>`;
    S.closing = `<footer class="lx-close mb-end"><div class="wrap"><p class="sc" data-rv>${esc(d.closing || 'نتمنى أن نراكم')}</p><p class="nm" data-rv="1">${NM(d, ' & ', esc)}</p>${lt ? `<p class="mb-at" data-rv="2">${esc(lt.day)}، ${esc(lt.greg)} · <span>الساعة ${esc(lt.time)}</span></p>` : ''}</div><p class="by">صُنعت بحب مع <b>وعد</b></p></footer>`;
    // the date in a star, at the head of whichever comes first: the countdown or the events. The same day the hero names
    const first = day;
    if (first) { const k = ['countdown', 'events'].find(k => S[k]); if (k) { const words = String(first.greg).split(/\s+/); S[k] = S[k].replace(/<h2/, `<div class="mb-date" data-rv><svg viewBox="0 0 200 200" role="img" aria-label="${esc(first.day)} ${esc(first.greg)}"><path d="M${star(100, 100, 98)}Z" stroke-width="2"/><path d="M${star(100, 100, 89)}Z" stroke-width=".8"/><text x="100" y="66" font-size="17">${esc(first.day)}</text><text x="100" y="116" font-size="48" font-weight="700">${esc(words[0])}</text><text x="100" y="146" font-size="17">${esc(words.slice(1).join(' '))}</text></svg></div><h2`); } }
    // the open stretches where the scene is seen: the leaves turn, the court opens, the jasmine (the last one first)
    const before = (keys, n) => { const k = keys.find(k => typeof S[k] === 'string' && S[k]); if (k) S[k] = `<div class="mb-gap" data-sea="${n}" aria-hidden="true"></div>` + S[k]; };
    before(['gallery', 'wishes', 'rsvp'], 3);
    before(['events', 'timeline', 'story', 'gallery', 'rsvp'], 2);
    before(['letter', 'countdown', 'events', 'story', 'gallery', 'rsvp'], 1);
  }

  // ---------- where the camera stands ----------
  const FAR = 9.1, hvOf = a => a > 1.05 ? .335 : Math.max(.36, 1.73 / (9.4 * a)), mixp = (a, b, t) => { const o = {}; for (const k in a) o[k] = SC.lerp(a[k], b[k], t); return o; };
  function places(a, dir) {
    const hv = hvOf(a), wide = a > 1.05, at = (y, z, yn, up) => ({ x: 0, y, z: z + FAR + .3, yaw: 0, pitch: 0, hv, sx: 0, sy: up - (yn - y) / (FAR * hv) }), h2 = wide ? .40 : .46;
    return {
      wood: { x: .12, y: 1.9, z: 2.1, yaw: 0, pitch: 0, hv: .40, sx: 0, sy: 0 }, hero: at(L3.EY, 0, L3.NY, .165), end: at(1.5, L3.ZG, L3.NZ, .28),
      court: { x: .62 * dir, y: 1.95, z: 2.2, yaw: .13 * dir, pitch: .13, hv: h2, sx: 0, sy: 0 },
      hall: { x: -.10 * dir, y: 1.7, z: -4.5, yaw: -.05 * dir, pitch: -.12, hv: h2 + .02, sx: 0, sy: 0 },
      far: { x: .20 * dir, y: 1.62, z: -9.9, yaw: .04 * dir, pitch: -.13, hv: h2, sx: 0, sy: 0 }
    };
  }
  // a leaf that goes a little past its stop and settles
  const settle = q => { if (q <= 0) return 0; if (q >= 1) return 1; const k = 1.4; return q < .5 ? 2 * q * q * ((k + 1) * 2 * q - k) * (q < k / (2 * k + 2) ? .25 : 1) : ((2 * q - 2) ** 2 * ((k + 1) * (2 * q - 2) + k) + 2) / 2; };
  // everything that follows from how far the story has come (s = 0..4)
  function setAt(S, s, v, now, dir) {
    const Q = places(v.asp, dir); let c;
    if (s <= 1) { c = mixp(Q.hero, Q.court, SC.lerp(s, E(s, 0, 1), .6)); c.y += .25 * Math.sin(Math.PI * s); }
    else if (s <= 2) { const k = E(s, 1, 2); c = mixp(Q.court, Q.hall, k); c.y += .30 * Math.sin(Math.PI * k); }
    else if (s <= 3) { const k = E(s, 2, 3); c = mixp(Q.hall, Q.far, k); c.x += .5 * dir * Math.sin(Math.PI * k); c.yaw += .10 * dir * Math.sin(Math.PI * k); }
    else { const k = E(s, 3, 4); c = mixp(Q.far, Q.end, k); c.y += .7 * Math.sin(Math.PI * k); }
    for (let j = 0; j < 6; j++) S.open[j] = 1 - .16 * Math.sin(Math.PI * E(s, .1 + (j >> 1) * .05, .8));
    S.cam = c; S.reveal = 1; S.eve = E(s, .7, 3); S.drop = 12; S.nm = s > 2 ? E(s, 3.74, 3.98) : 1 - E(s, .03, .2); S.blur = s < .1 || s > 3.9 ? .003 : .006;
    return c;
  }
  // u seconds after the touch: the leaves turn from the middle outwards while the camera goes back, doves fly up from the fountain and
  // over us, the lanterns light one after another into the depth, and the names are written
  function openAt(S, u, v, now, dir) {
    const Q = places(v.asp, dir), k = E(u, .5, 5.2), c = mixp(Q.wood, Q.hero, k); c.x += .55 * dir * Math.sin(Math.PI * k); c.yaw += .07 * dir * Math.sin(Math.PI * k);
    if (!u) { c.x += .10 * Math.sin(now / 2600); c.yaw += .03 * Math.sin(now / 3300); }
    S.cam = c; S.blur = SC.lerp(.016, .003, E(u, 1, 3)); S.focus = SC.lerp(2.1, 9.1, E(u, .8, 3));
    for (let j = 0; j < 6; j++) S.open[j] = settle((u - .1 - (j >> 1) * .10) / 2.9);
    S.reveal = E(u, .6, 3.2) * .75 + .25; S.eve = .55 * (1 - E(u, 1.2, 5)); S.lit = E(u, 1.2, 4.6); S.drop = u > 3.6 ? u - 3.6 : -1; S.nm = SC.clamp((u - 4.7) / 2.1, 0, 1);
    if (u > 1.5 && !S.f1) { S.f1 = 1; S.joy(); } if (u > 6.5 && !S.f2) { S.f2 = 1; S.joy(); }
    return c;
  }

  const fontOf = wi => (getComputedStyle(wi).getPropertyValue('--fs') || '').split(',')[0].replace(/["']/g, '').trim() || 'Aref Ruqaa';
  const ready = (font, text) => Promise.race([Promise.all([document.fonts.load(`40px "${font}"`, text || 'وعد'), document.fonts.load('600 40px "Cormorant Garamond"', '&')]), new Promise(r => setTimeout(r, 1800))]).catch(() => {});
  const textOf = e => (e ? e.textContent : '').replace(/\s+/g, ' ').replace(/ ?& ?/, ' & ').trim();

  function mount(wi, frame, tpl, scroller) {
    if (tpl.st !== 'mashrabiya') return;
    Object.entries(vars(tpl)).forEach(([k, v]) => wi.style.setProperty(k, v));
    // at night, without cards, the words lie on a dark court: they turn light
    if (tpl.va === 'night' && !wi.classList.contains('boxed')) Object.entries({ '--ink': '#FBF3E2', '--mu': '#DDD6E6', '--ac': '#F3CB86', '--so': '#2A3158', '--soft': 'rgba(38,46,88,.8)', '--gold': '#E3BC74' }).forEach(([k, v]) => wi.style.setProperty(k, v));
    wi.classList.toggle('is-night', tpl.va === 'night');
    const stage = document.createElement('div'); stage.className = 'mb-stage'; wi.prepend(stage); const veil = document.createElement('div'); veil.className = 'mb-veil';
    if (frame) { const x = scroller.clientHeight || 588; stage.style.height = x + 'px'; stage.style.marginBottom = -x + 'px'; }
    const dir = wi.dir === 'ltr' ? -1 : 1, rm = SC.RM(), gaps = [...wi.querySelectorAll('.mb-gap')], end = wi.querySelector('.mb-end'), hero = wi.querySelector('.st-hero');
    let last = null, was = 0, vh = 0, s = 0, sc = null, met = 0, seen = false; const fly = () => { if (!rm && sc && sc.state) { sc.state.joy(); if (sc.touch) sc.touch(); } };
    // the first scroll already leads through the arch; every open stretch then takes the way on
    const story = ft => { let x = .30 * SC.clamp((ft - wi.getBoundingClientRect().top) / Math.max(1, vh * 1.25), 0, 1); const step = (to, p) => { x += (to - x) * SC.clamp(p, 0, 1); }; gaps.forEach(g => { const r = g.getBoundingClientRect(); step(+g.dataset.sea, (vh * .80 - (r.top - ft)) / (r.height * .74)); }); if (end) step(4, (vh * 1.5 - (end.getBoundingClientRect().top - ft)) / (vh * 1.36)); return x; };
    const open = [hero, ...gaps, end].filter(Boolean), words = ft => { let c = 0; open.forEach(g => { const r = g.getBoundingClientRect(); c += Math.max(0, Math.min(r.bottom - ft, vh) - Math.max(r.top - ft, 0)) / vh; }); return 1 - E(c, .3, .8); };
    const text = textOf(wi.querySelector('.names')), font = fontOf(wi), most = wi.classList.contains('boxed') ? .28 : tpl.dark ? .62 : .74;
    const start = () => { if (!stage.isConnected) return; stage.append(veil); sc = L3.create(stage, {
      theme: th, solo, names: () => L3.names(text, font, dir < 0), still: rm,
      skip: () => { if ((frame || document).querySelector('.op:not(.gone)')) return true; const r = stage.getBoundingClientRect(); return r.bottom <= 0 || r.top >= innerHeight; },
      tick(S, now, v) {
        const ft = frame ? scroller.getBoundingClientRect().top : 0, t = ft - wi.getBoundingClientRect().top; vh = stage.clientHeight; v.frame = !!frame;
        const d = last == null ? 0 : t - last, snap = last == null || rm || Math.abs(d) > vh * 1.6, q = story(ft);
        const ease = 1 - Math.exp(-Math.min(.12, (now - was) / 1000) * 5.6); was = now; // by the clock, so a slow phone arrives as soon as a fast one
        s = snap ? q : SC.lerp(s, q, ease); if (Math.abs(s - q) < .0006) s = q; if (rm) s = Math.round(s);
        stage.dataset.s = s.toFixed(2); setAt(S, s, v, now, dir); S.lit = 1;
        const w = words(ft); S.soft = snap ? w : SC.lerp(S.soft, w, Math.min(1, ease * 1.3)); S.nm *= 1 - S.soft; veil.style.opacity = (S.soft * most).toFixed(3); const k = s > 3.97 ? 2 : 0; if (k && k !== met && !rm && !snap) S.joy(); met = k; if (!seen) { seen = true; requestAnimationFrame(() => wi.classList.add('b3')); }
        if (d && sc && sc.touch) sc.touch(); last = t;
      }
    }); }; const th = L3.theme(tpl), solo = !!hero && hero.dataset.pair === '0'; setTimeout(() => { if (SC.supported()) Promise.all([L3.prepare(th), ready(font, text)]).then(start); }, 0);
    // a touch on the open picture lets the doves fly
    [hero, end, ...gaps].forEach(el => { if (!el) return; let p = null; el.addEventListener('pointerdown', e => { p = e.target.closest('a,button') ? null : [e.clientX, e.clientY]; }); el.addEventListener('pointerup', e => { if (p && Math.hypot(e.clientX - p[0], e.clientY - p[1]) < 10) fly(); p = null; }); });
    const tap = hero && hero.querySelector('.mb-tap'); if (tap) tap.addEventListener('click', fly);
  }

  // ---------- the «latticeturn» opening: close on the walnut, the leaves turn from the middle outwards, the court appears ----------
  const OPEN_CSS = `.op-latticeturn{overflow:hidden}.op-latticeturn .mbo{position:absolute;inset:0;background-position:center;background-size:cover}
  .op-latticeturn .mbo canvas{opacity:0;transition:opacity .6s}.op-latticeturn .mbo canvas[data-ready]{opacity:1}
  .op-latticeturn .mbo-n{position:absolute;inset:30% 0 auto;text-align:center;font:400 clamp(38px,12vw,64px)/1.3 var(--fs,serif);color:#FFF3DF;text-shadow:0 0 6px #341608,0 0 18px #341608;opacity:0;transition:opacity .9s ease;pointer-events:none}.op-latticeturn .mbo-n small{display:block;font-size:.4em}
  .op-latticeturn.named .mbo-n{opacity:1}
  .op-latticeturn>.to{position:absolute;top:calc(max(1.6svh,10px) + 56px);left:0;right:0;margin-inline:auto;width:max-content;max-width:84%;padding:6px 20px;border-radius:99px;background:#FBEBD2;color:#3B1E0E;opacity:1;animation:none;z-index:2}
  .op-latticeturn>.hint{display:none}
  .op-latticeturn .mbo-go{position:absolute;left:50%;bottom:max(9svh,58px);translate:-50% 0;min-height:52px;padding:12px 34px;border:1px solid #D9B066;border-radius:4px;background:#4A2813;color:#FBEBD2;font:700 17px/1.4 var(--fb,Tajawal),sans-serif;white-space:nowrap;cursor:pointer;box-shadow:0 0 0 4px rgba(74,40,19,.55),0 14px 26px -10px #000;transition:opacity .35s}
  .op-latticeturn .mbo-skip{position:absolute;inset-inline-end:12px;top:max(1.6svh,10px);z-index:3;min-width:64px;min-height:44px;padding:6px 16px;border:1px solid rgba(251,235,210,.55);border-radius:99px;background:rgba(30,14,4,.62);color:#FBEBD2;font:500 14px var(--fb,Tajawal),sans-serif;cursor:pointer}
  .op-latticeturn .mbo-go:focus-visible,.op-latticeturn .mbo-skip:focus-visible{outline:3px solid #FFD58A;outline-offset:3px}
  .op-latticeturn.turning .mbo-go{opacity:0;pointer-events:none}
  @media(prefers-reduced-motion:reduce){.op-latticeturn .mbo-n,.op-latticeturn .mbo canvas{transition:none}}`;
  const END = 8.2;
  const scene = (p, o) => ({
    wait: 60,
    html: `<div class="mbo"></div><div class="mbo-n">${o.nm}</div><button type="button" class="mbo-go">افتحوا الدعوة</button><button type="button" class="mbo-skip">تخطّي</button>`,
    after(d) {
      if (!document.getElementById('waad-latticeturn-css')) { const s = document.createElement('style'); s.id = 'waad-latticeturn-css'; s.textContent = OPEN_CSS; document.head.appendChild(s); }
      ensureCss();
      const own = o.tpl && o.tpl.st === 'mashrabiya', tpl = own ? o.tpl : window.WaadTemplates.resolve('mashrabiya', [], null), rm = SC.RM();
      Object.entries(vars(tpl)).forEach(([k, v]) => d.style.setProperty(k, v)); d.classList.toggle('is-night', tpl.va === 'night');
      d.style.background = p.bg; d.removeAttribute('role'); d.setAttribute('aria-label', 'دعوة زفاف');
      const host = d.querySelector('.mbo'), nm = d.querySelector('.mbo-n'), go = d.querySelector('.mbo-go'), skip = d.querySelector('.mbo-skip');
      const wi = () => d.parentNode && d.parentNode.querySelector && d.parentNode.querySelector('.wi');
      const en = () => { const w = wi(); return !!w && w.dir === 'ltr'; };
      setTimeout(() => { if (en()) { go.textContent = 'Open the invitation'; skip.textContent = 'Skip'; } }, 0);
      let t0 = 0, asked = false, fired = false, timer = 0, sc = null;
      const fire = () => { if (fired) return; fired = true; clearTimeout(timer); d.click(); setTimeout(() => sc && sc.destroy && sc.destroy(), 900); };
      const start = () => {
        if (asked || fired) return; asked = true; d.classList.add('turning'); skip.focus({ preventScroll: true });
        const live = host.querySelector('canvas[data-ready]');
        // without a live picture, or with reduced motion, the poster and the names are shown at once
        if (rm || !live) { if (!live) d.classList.add('named'); if (!live) host.style.backgroundImage = `url(${poster(tpl)})`; timer = setTimeout(fire, rm ? 900 : 1600); return; }
        timer = setTimeout(fire, 15000); // a stalled tab must not trap the guest
      };
      d.addEventListener('click', e => { if (fired) return; e.stopImmediatePropagation(); if (e.target.closest('.mbo-skip')) fire(); else start(); }, true);
      d.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); fire(); } else if (e.key === 'Enter' || e.key === ' ') e.stopImmediatePropagation(); }, true);
      setTimeout(() => go.isConnected && go.focus({ preventScroll: true }), 120);
      if (!SC.supported()) { host.style.backgroundImage = `url(${poster(tpl)})`; return; }
      const ne = nm.querySelector('.nm') || nm, text = textOf(ne), font = (o.tpl && o.tpl.f && o.tpl.f.s) || fontOf(ne), th = L3.theme(tpl), solo = !/&/.test(text);
      setTimeout(() => Promise.all([L3.prepare(th), ready(font, text)]).then(() => {
        if (!host.isConnected || fired) return; const dir = en() ? -1 : 1;
        sc = L3.create(host, { theme: th, solo, names: () => L3.names(text, font, dir < 0), tick(S, now, v) {
          if (asked && !t0) t0 = now; const u = rm ? (asked ? 9 : 0) : t0 ? (now - t0) * (d.pace || 1) / 1000 : 0;
          if (rm && asked) { setAt(S, 0, v, now, dir); return; } openAt(S, u, v, now, dir); if (u >= END) fire();
        } });
      }), 30);
    }
  });

  window.WaadMashrabiya = { patch, mount, ensureCss, vars, poster, scene, places, setAt, openAt };
})();
