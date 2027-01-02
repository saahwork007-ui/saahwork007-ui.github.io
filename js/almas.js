/* Waad — «almas»: the invitation around the live 3D scene (scene3d.js). The canvas stays behind the page while the
   sections scroll over it; each section tells the rings where to be (data-pose), panels and photos tilt in depth,
   and the photos stand in a turning 3D ring. Also the «ringbox» opening. */
(function () {
  'use strict';
  const SC = window.WaadScene, E = SC.ease, mixp = (a, b, t) => { const o = {}; for (const k in a) o[k] = SC.lerp(a[k], b[k] == null ? a[k] : b[k], t); return o; };
  const CSS = `
  .wi.wi.st-almas{overflow:clip;--glass:color-mix(in srgb,var(--card) 80%,transparent);--edge:color-mix(in srgb,var(--light,#fff) 70%,transparent);--lift:0 1px 0 var(--edge) inset,0 0 0 1px color-mix(in srgb,var(--light,#fff) 26%,transparent) inset,0 34px 60px -34px var(--shade,rgba(80,30,45,.5))}
  .st-almas .a-stage{position:sticky;top:0;height:100vh;height:100lvh;margin-bottom:-100vh;margin-bottom:-100lvh;z-index:0;overflow:hidden;background:var(--bg) var(--poster) 50% 50%/cover no-repeat;pointer-events:none}
  .st-almas .a-stage canvas{opacity:0;transition:opacity .5s}.st-almas .a-stage canvas[data-ready]{opacity:1}
  .st-almas>:not(.a-stage,.mus,.wlang){position:relative;z-index:1}
  .wi.wi.st-almas section{padding:26px 0;background:none;perspective:1200px}
  .wi.wi.st-almas h2.sc{font-family:var(--fs);font-weight:400;font-size:clamp(30px,9cqi,42px)}
  .wi.wi.st-almas section:not(.a-free)>.wrap{width:calc(100% - 28px);box-sizing:border-box;max-width:520px;padding:44px 22px 40px;border-radius:30px;background:var(--glass);-webkit-backdrop-filter:blur(16px) saturate(1.25);backdrop-filter:blur(16px) saturate(1.25);box-shadow:var(--lift)}
  @media(pointer:coarse){.wi.wi.st-almas section:not(.a-free)>.wrap,.st-almas .a-ev{--glass:color-mix(in srgb,var(--card) 90%,transparent);-webkit-backdrop-filter:none;backdrop-filter:none}}
  .wi.st-almas .lx-card{border:0;background:none;box-shadow:none;padding:6px 0 0;margin:0}
  .wi.st-almas .lx-card .lx-notch{display:none}
  .wi.wi.st-almas .lx-card:has(>.lx-pill){margin-top:36px;padding-top:38px}
  .wi.wi.st-almas .b{border-radius:99px}
  .wi.wi.st-almas .b.pri{background:linear-gradient(180deg,color-mix(in srgb,var(--btn) 82%,#fff),var(--btn) 46%,color-mix(in srgb,var(--btn) 84%,#000));box-shadow:0 1px 0 rgba(255,255,255,.45) inset,0 14px 24px -12px var(--btn)}
  /* hero */
  .wi.wi.st-almas .st-hero{min-height:100svh;display:flex;flex-direction:column;justify-content:flex-end;padding:0 20px max(11svh,86px)!important;box-sizing:border-box;perspective:1000px;background:none}
  .wi.in-frame.in-frame.st-almas .st-hero{min-height:590px;padding-bottom:64px!important}
  .st-almas .st-hero .lx-to{align-self:center;margin:0 0 10px;background:var(--glass);border:0;box-shadow:var(--lift);color:var(--ink)}
  .st-almas .a-hl{margin:0;font-size:16.5px;color:var(--ink)}
  .st-almas .names{font-family:var(--fs);font-size:clamp(56px,18cqi,92px);line-height:1.25;margin:0;color:var(--ink);will-change:rotate;
    text-shadow:0 1px 0 var(--x1),0 2px 0 var(--x1),0 3px 0 var(--x2),0 4px 0 var(--x2),0 5px 1px var(--x2),0 14px 16px var(--shade)}
  .st-almas .names i{font-style:normal;font-size:.5em;color:var(--ac);padding:0 .18em;vertical-align:.16em;text-shadow:none}
  .st-almas .a-dt{margin:10px 0 0;font-size:17.5px;color:var(--ink)}.st-almas .a-dt b{font-weight:500}
  .st-almas .a-dn{position:absolute;bottom:22px;left:50%;width:22px;height:34px;margin-left:-11px;border:1.5px solid var(--ink);border-radius:12px;opacity:.55}
  .st-almas .a-dn:before{content:"";position:absolute;left:50%;top:6px;width:3px;height:7px;margin-left:-1.5px;border-radius:2px;background:var(--ink)}
  /* empty stretches where the scene has the screen */
  .st-almas .a-gap{height:calc(74svh*var(--gp,1))}.wi.in-frame.st-almas .a-gap{height:calc(430px*var(--gp,1))}
  /* cover photo: a thick glass plate */
  .st-almas .a-ph{position:relative;margin:-20px -6px 30px;border-radius:22px;padding:8px;background:linear-gradient(145deg,rgba(255,255,255,.9),rgba(255,255,255,.25) 40%,rgba(255,255,255,.7));box-shadow:0 1px 0 #fff inset,0 -2px 0 var(--x1) inset,0 30px 46px -26px var(--shade)}
  .st-almas .a-ph img{display:block;width:100%;aspect-ratio:4/5;object-fit:cover;border-radius:16px}
  .st-almas .a-ph.w img{aspect-ratio:4/3}
  .st-almas .a-ph:after{content:"";position:absolute;inset:8px;border-radius:16px;background:linear-gradient(115deg,transparent 35%,rgba(255,255,255,.5) 48%,rgba(255,255,255,.08) 56%,transparent 64%) var(--gl,50%) 0/260% 100%;pointer-events:none}
  .wi.wi.st-almas section.a-free>.wrap{padding:0 20px}
  .st-almas .a-band{margin:0 auto;max-width:560px}
  /* countdown tiles turn over */
  .wi.wi.st-almas .lx-cd{gap:8px;perspective:700px}
  .wi.wi.st-almas .lx-cd em{display:none}
  .wi.wi.st-almas .lx-cd div{flex:1 1 0;max-width:110px;padding:14px 4px 10px;border-radius:18px;background:linear-gradient(180deg,color-mix(in srgb,var(--card) 60%,#fff),var(--card) 49%,color-mix(in srgb,var(--card) 92%,var(--ink)) 50%,var(--card));box-shadow:0 1px 0 var(--edge) inset,0 3px 0 var(--x1),0 5px 0 var(--x2),0 18px 22px -12px var(--shade)}
  .wi.is-dark.st-almas .lx-cd div{background:linear-gradient(180deg,color-mix(in srgb,var(--card) 84%,#fff),var(--card) 49%,color-mix(in srgb,var(--card) 80%,#000) 50%,var(--card))}
  .wi.wi.st-almas .lx-cd b{font-size:clamp(28px,9cqi,42px);font-weight:500;backface-visibility:hidden}
  .wi.st-almas .cd b.tk{animation:aFlip .6s cubic-bezier(.3,1.4,.5,1)}
  @keyframes aFlip{from{transform:rotateX(-100deg) translateY(-8px);opacity:0}}
  /* events */
  .wi.wi.st-almas section.a-evs>.wrap{perspective:1100px}
  .st-almas .a-ev{position:relative;margin:26px 0 0;padding:40px 22px 30px;border-radius:30px;background:var(--glass);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);box-shadow:var(--lift)}
  .st-almas .a-ev .sti{width:64px;height:64px;padding:14px;box-sizing:border-box;border-radius:50%;color:var(--ac);background:radial-gradient(circle at 34% 26%,#fff,var(--soft) 55%,color-mix(in srgb,var(--soft) 70%,var(--ac)));box-shadow:0 14px 18px -10px var(--shade),0 -3px 6px color-mix(in srgb,var(--ac) 30%,transparent) inset}
  .wi.is-dark.st-almas .a-ev .sti{background:radial-gradient(circle at 34% 26%,color-mix(in srgb,var(--soft) 60%,#fff),var(--soft) 55%,var(--card))}
  .st-almas .a-ev h3{font-family:var(--fs);font-weight:400;font-size:clamp(27px,8cqi,34px);margin:10px 0 4px}
  .st-almas .a-ev p{margin:3px 0}.st-almas .a-ev p.m{color:var(--mu);font-size:14.5px}
  .wi.wi.st-almas h2.a-evh{width:max-content;max-width:90%;box-sizing:border-box;margin-inline:auto;padding:4px 30px 10px;border-radius:99px;background:var(--glass);box-shadow:var(--lift)}
  /* photo ring */
  .st-almas .a-car{position:relative;height:calc(var(--cw)*1.34 + 70px);--cw:clamp(150px,46cqi,250px);perspective:1100px;touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none}
  .st-almas .a-car:active{cursor:grabbing}
  .st-almas .a-rg{position:absolute;left:50%;top:30px;width:var(--cw);margin-left:calc(var(--cw)/-2);aspect-ratio:3/4;transform-style:preserve-3d;transform:translateZ(calc(var(--rr)*-1)) rotateX(-5deg) rotateY(var(--a,0deg))}
  .st-almas .a-rg figure{position:absolute;inset:0;margin:0;border-radius:18px;padding:6px;background:linear-gradient(145deg,#fff,#eee3de);box-shadow:0 24px 34px -20px var(--shade);transform:rotateY(calc(var(--i)*var(--st))) translateZ(var(--rr))}
  .st-almas .a-rg img{display:block;width:100%;height:100%;object-fit:cover;border-radius:13px;pointer-events:none}
  .st-almas .a-nav{display:flex;justify-content:center;gap:14px;margin-top:12px}
  .st-almas .a-nav button{width:48px;height:48px;border:0;border-radius:50%;background:var(--glass);box-shadow:var(--lift);color:var(--ink);cursor:pointer;display:grid;place-items:center}
  .st-almas .a-nav svg{width:20px;height:20px}
  /* closing */
  .wi.wi.st-almas .a-end{min-height:100svh;display:flex;flex-direction:column;justify-content:flex-end;padding:0 0 max(12svh,96px);background:none;box-sizing:border-box}
  .wi.in-frame.in-frame.st-almas .a-end{min-height:560px}
  .wi.st-almas .a-end .sc{font-family:var(--fb);font-size:18px;margin:0;color:var(--ink)}
  .wi.st-almas .a-end .nm{font-family:var(--fs);font-size:clamp(44px,14cqi,72px);line-height:1.35;margin:0;color:var(--ink)}
  @media(prefers-reduced-motion:no-preference){.st-almas .a-dn:before{animation:aDn 1.8s ease-in-out infinite}
    .wi .a-ev.rv{transform:rotateY(var(--ry,-34deg)) translateZ(-120px)}.wi .a-ev.rv:nth-of-type(even){--ry:34deg}.wi .a-ev.rv-in.rv-in{transform:none}
    .wi .a-ph.rv{transform:perspective(1100px) rotateX(38deg) translateY(60px) scale(.9)}.wi .a-ph.rv-in.rv-in{transform:none}}
  @keyframes aDn{60%,100%{translate:0 10px;opacity:0}}
  @container (min-width:760px){.st-almas .a-car{--cw:270px}}
  @media(orientation:landscape){@container (min-width:700px){.wi.wi.wi.st-almas .st-hero{padding:0 6cqi 0!important;justify-content:center;width:56%;margin-inline-end:auto}.st-almas .a-dn{display:none}.st-almas .names{font-size:clamp(40px,9.6cqi,168px)}}}
  @media(orientation:landscape) and (max-height:520px){@container (min-width:560px){.wi.wi.wi.st-almas .a-end{width:56%;margin-inline-end:auto;justify-content:center;padding:0}.wi.st-almas .a-ph:not(.w) img{aspect-ratio:16/10;object-position:50% 30%}}}
  @container (min-width:1000px){
    W.st-almas .a-hl{font-size:22px}W.st-almas .a-dt{font-size:23px}
    W.st-almas section:not(.a-free)>.wrap{max-width:920px;padding:70px 64px 62px;border-radius:40px}
    W.st-almas [data-s=rsvp] .lx-card{padding:0}
    W.st-almas [data-s=letter]>.wrap:has(.a-ph){display:grid;grid-template-columns:380px 1fr;gap:0 64px;align-items:center}
    W.st-almas .a-ph{margin:0}W.st-almas .a-band{max-width:860px}W.st-almas .a-ph.w img{aspect-ratio:16/9}
    W.st-almas [data-s=events]>.wrap{max-width:1000px;align-items:stretch}
    W.st-almas [data-s=events]>.wrap>.a-evh{flex:0 0 auto;margin-inline:30%}
    W.st-almas [data-s=events]>.wrap>.a-ev{flex:0 1 calc(50% - 17px);max-width:480px;min-width:0;box-sizing:border-box;padding:54px 34px 42px}
    W.st-almas .lx-cd{gap:22px}W.st-almas .lx-cd div{flex:0 1 150px;max-width:150px;padding:24px 8px 18px;border-radius:26px}W.st-almas .lx-cd b{font-size:60px}
    W.st-almas .a-car{--cw:330px;perspective:1500px}
    W.st-almas .a-end .nm{font-size:104px}W.st-almas .a-end .sc{font-size:24px}
  }`.replace(/\bW(?=\.)/g, '.wi.wi.wi');
  let done = false;
  function ensureCss() { if (done) return; done = true; const s = document.createElement('style'); s.id = 'waad-almas-css'; s.textContent = CSS; document.head.appendChild(s); }
  const poster = (tpl, small) => `img/art/almas${tpl.va ? '-' + tpl.va : ''}${small ? '-t' : ''}.webp`;
  function vars(tpl) { const L = tpl.lux || {}, x = L.ext || ['#E3BE82', '#B98A48']; return { '--poster': `url(${poster(tpl)})`, '--light': tpl.p.light || '#fff', '--x1': x[0], '--x2': x[1], '--shade': L.shade || 'rgba(90,40,50,.45)' }; }

  function patch(S, c) {
    const { tpl, d, g, esc, nl, fmt, NM, events, photos, cover, T, h } = c;
    if (tpl.st !== 'almas') return;
    ensureCss();
    const { icon, iconFor, nwords, evBtns, pair, day, where } = h;
    const gap = p => `<div class="a-gap" data-pose="${p}" aria-hidden="true"></div>`;
    const plate = (src, cls, alt) => `<div class="a-ph ${cls || ''}" data-rv><img src="${esc(src)}" alt="${alt || 'صورة'}" loading="lazy"></div>`;
    S.hero = `<header class="lx-hero st-hero" data-pose="hero">${g ? `<div class="lx-to" data-rv>إلى ${esc(g.name)}</div>` : ''}<p class="a-hl" data-rv>${esc(d.headline || 'ندعوكم لحضور حفل زفافنا')}</p>
      <div class="names" data-rv role="heading" aria-level="1">${nwords(d, NM, esc, pair ? '&amp;' : '')}</div>${day ? `<p class="a-dt" data-rv="2"><b>${esc(day.day)}، ${esc(day.greg)}</b>${where ? `<br>${esc(where)}` : ''}</p>` : ''}<i class="a-dn" aria-hidden="true"></i></header>`;
    S.letter = `<section><div class="wrap a3">${cover ? plate(cover, '', pair ? 'صورة العروسين' : 'صورة') : ''}<div><h2 class="sc" data-rv>${T('letter', esc(d.greeting || 'أحبّاءنا الأعزاء'))}</h2>${d.hosts || d.intro ? `<p class="lead" data-rv="1">${esc(d.hosts || '')} ${esc(d.intro || '')}</p>` : ''}${d.welcome ? `<p class="lead" data-rv="2" data-read>${nl(d.welcome)}</p>` : ''}</div></div></section>`;
    if (S.countdown) S.countdown = S.countdown.replace('<section>', `<section>${gap('gem')}`);
    if (events.length) S.events = `<section class="a-free a-evs"><div class="wrap"><h2 class="sc a-evh" data-rv>${T('events', 'المناسبات')}</h2>${events.map((e, i) => { const x = fmt(e.date, e.time, d.months); return `<article class="a-ev" data-rv="${i % 2}">${icon(iconFor(e.name))}<h3>${esc(e.name)}</h3><p>${esc(x.day)}، ${esc(x.greg)}</p><p class="m">${esc(x.hijri)}</p><p>الساعة ${esc(x.time)}</p><p><b>${esc(e.venue)}</b></p>${e.address ? `<p class="m">${esc(e.address)}</p>` : ''}${evBtns(e)}</article>`; }).join('')}</div></section>`;
    const verse = d.showVerse && d.verse;
    S.band1 = verse ? `<section>${gap('pair')}<div class="wrap a3"><p class="lead" data-rv style="font-family:'Amiri',serif;margin:0 auto">﴿ ${esc(d.verse)} ﴾</p></div></section>` : photos[1] ? `<section class="a-free"><div class="wrap"><div class="a-band">${plate(photos[1], 'w')}</div></div></section>` : '';
    S.band2 = '';
    if (d.story) S.story = `<section>${verse ? '' : gap('pair')}<div class="wrap a3"><h2 class="sc" data-rv>${T('story', 'ومن هنا تبدأ حكايتنا')}</h2><p class="lead" data-read>${esc(d.story).replace(/\n/g, '<br>')}</p></div></section>`;
    const gp = photos.slice(verse ? 1 : 2);
    S.gallery = '';
    if (gp.length) {
      const rows = []; for (let i = 0; i < gp.length; i += 10) rows.push(gp.slice(i, i + 10));
      const ar = r => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${r ? 'M9 5l7 7-7 7' : 'M15 5l-7 7 7 7'}"/></svg>`;
      S.gallery = `<section class="a-free"><h2 class="sc a-evh" data-rv>${T('gallery', 'من قصتنا')}</h2>${rows.map(r => {
        const n = r.length; let l = r.slice(); while (l.length < 6) l = l.concat(r); const N = l.length; // few photos repeat so the ring closes
        return `<div class="a-car" data-n="${N}"><div class="a-rg" style="--st:${(360 / N).toFixed(3)}deg;--rr:calc(var(--cw)*${(.56 / Math.tan(Math.PI / N)).toFixed(3)})">${l.map((u, i) => `<figure style="--i:${i}"${i >= n ? ' aria-hidden="true"' : ''}><img src="${esc(u)}" alt="${i < n ? 'صورة ' + (i + 1) : ''}" loading="lazy" draggable="false"></figure>`).join('')}</div></div><div class="a-nav" dir="ltr"><button type="button" data-go="1" aria-label="الصورة السابقة">${ar(0)}</button><button type="button" data-go="-1" aria-label="الصورة التالية">${ar(1)}</button></div>`;
      }).join('')}</section>`;
    }
    S.closing = `<footer class="lx-close a-end" data-pose="end"><div class="wrap"><p class="sc" data-rv>${esc(d.closing || 'نتمنى أن نراكم')}</p><p class="nm" data-rv="1">${NM(d, ' و', esc)}</p><p style="font-size:13px;margin:6px 0 0">صُنعت بحب مع <b>وعد</b></p></div></footer>`;
  }

  // where the rings are while a section is on screen; q: how far the section has passed (0..1)
  function poseOf(k, v, dir, q, h) {
    const wide = v.wv > v.hv * 1.05;
    if (k === 'hero' || k === 'end' && wide && h < 520) return SC.hero(v, dir);
    if (k === 'gem') return { x: 0, y: .02, s: Math.min(v.wv * 1.15, v.hv * .78) * (1 + q * .25), ax: .62 - q * .2, ay: -.5 + q * .9, az: .3, gem: 1 };
    if (k === 'pair') return { x: 0, y: .02, s: Math.min(v.wv * .52, v.hv * .5), ax: .2, ay: -.35 + q * Math.PI * 2, az: .5, gem: 0 };
    if (k === 'end') return wide ? { x: 0, y: .3, s: v.hv * .4, ax: .1, ay: -.3, az: .62, gem: 0 } : { x: 0, y: .26, s: Math.min(v.wv * .54, v.hv * .34), ax: .1, ay: -.3, az: .62, gem: 0 };
    return wide ? { x: -.94 * dir, y: .1, s: v.hv * .3, ax: .3, ay: .4, az: .9, gem: 0 } : { x: 2.1, y: .55, s: v.wv * .42, ax: .3, ay: .5, az: 1, gem: 0 };
  }

  function mount(wi, frame, tpl, scroller) {
    if (tpl.st !== 'almas') return;
    Object.entries(vars(tpl)).forEach(([k, v]) => wi.style.setProperty(k, v));
    const stage = document.createElement('div'); stage.className = 'a-stage'; wi.prepend(stage);
    if (frame) { const x = scroller.clientHeight || 588; stage.style.height = x + 'px'; stage.style.marginBottom = -x + 'px'; }
    const dir = wi.dir === 'ltr' ? -1 : 1, rm = SC.RM();
    let cur = null, vh = 0, lastTop = null;
    const fol = SC.follow(wi, stage, frame, scroller, (k, v, q, h) => poseOf(k, v, dir, q, h), mixp);
    const tilts = [...wi.querySelectorAll('.a3')], plates = [...wi.querySelectorAll('.a-ph')], nm = wi.querySelector('.names');
    const depth = (ft, px, py) => { // panels lean back as they enter and leave, and lie flat while they are read
      tilts.forEach(e => { const r = e.getBoundingClientRect(), a = r.top - ft, b = r.bottom - ft; if (b < -200 || a > vh + 200) return; const k = Math.min(1, 620 / r.height), inn = SC.clamp((a - vh * .5) / (vh * .5), 0, 1), out = SC.clamp((vh * .42 - b) / (vh * .42), 0, 1), ang = (inn - out) * 24 * k; e.style.rotate = Math.abs(ang) > .05 ? `x ${ang.toFixed(2)}deg` : ''; e.style.transformOrigin = inn ? '50% 0' : '50% 100%'; });
      plates.forEach(e => { const r = e.getBoundingClientRect(); if (r.bottom - ft < 0 || r.top - ft > vh + 100) return; e.style.setProperty('--gl', (100 - (r.top - ft + r.height / 2) / vh * 100).toFixed(1) + '%'); });
      if (nm) { const m = Math.hypot(px, py); nm.style.rotate = m > .004 ? `${(-py / m).toFixed(3)} ${(px / m).toFixed(3)} 0 ${(m * 13).toFixed(2)}deg` : ''; }
    };
    const cars = carousels(wi, rm);
    const sc = SC.create(stage, {
      theme: SC.theme(tpl),
      skip: () => !!(frame || document).querySelector('.op:not(.gone)'), // the opening covers the page and draws its own scene
      tick(S, now, v) {
        const ft = fol.frameTop(), top = fol.top(), w = fol.want(now, top, v); vh = fol.vh;
        const snap = !cur || rm || Math.abs(top - (lastTop == null ? top : lastTop)) > vh * 1.6;
        if (cur && Math.abs(w.ay - cur.ay) > Math.PI) cur.ay += Math.sign(w.ay - cur.ay) * Math.PI * 2; // a full turn is the same pose
        cur = snap ? w : mixp(cur, w, .12); S.pose = cur; S.scroll = SC.lerp(S.scroll, top / Math.max(1, vh) * 2.2, snap ? 1 : .2);
        if (lastTop !== top && sc && sc.touch) sc.touch(); lastTop = top;
        if (!rm) depth(ft, v.px, v.py); cars(now);
      }
    });
    if (!sc.ok) { const step = now => { if (!wi.isConnected) return; requestAnimationFrame(step); cars(now); }; requestAnimationFrame(step); } // no WebGL2: the still picture stays behind the page
  }

  // turning photo rings: drift slowly, follow the finger, keep their spin
  function carousels(wi, rm) {
    const base = rm ? 0 : -.12;
    const L = [...wi.querySelectorAll('.a-car')].map(el => {
      const o = { el, rg: el.firstElementChild, a: 0, v: base, to: null, st: 360 / +el.dataset.n, hold: -1e9, drag: false }; let x0 = 0;
      el.addEventListener('pointerdown', e => { o.drag = true; x0 = e.clientX; o.to = null; o.hold = -1e9; try { el.setPointerCapture(e.pointerId); } catch (x) {} });
      el.addEventListener('pointermove', e => { if (!o.drag) return; const dx = e.clientX - x0; x0 = e.clientX; o.a += dx * .28; o.v = dx * .28; });
      ['pointerup', 'pointercancel'].forEach(k => el.addEventListener(k, () => { o.drag = false; }));
      el.nextElementSibling.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (!b) return; o.to = (Math.round((o.to == null ? o.a : o.to) / o.st) + +b.dataset.go) * o.st; if (rm) { o.a = o.to; o.to = null; } });
      return o;
    });
    let t0 = 0;
    return now => { const dt = Math.min(4, (now - t0) / 16.7); t0 = now; L.forEach(o => {
      const r = o.el.getBoundingClientRect(); if (r.bottom < -50 || r.top > innerHeight + 50) return;
      if (o.to != null) { o.a += (o.to - o.a) * Math.min(1, .12 * dt); o.v = 0; if (Math.abs(o.to - o.a) < .05) { o.hold = now; o.a = o.to; o.to = null; } }
      else if (!o.drag && now - o.hold > 5000) { o.v += (base - o.v) * .03 * dt; o.a += o.v * dt; }
      o.rg.style.setProperty('--a', o.a.toFixed(2) + 'deg');
    }); };
  }

  // the «ringbox» opening: a velvet box opens, the rings rise out of it and fly to their place in the invitation
  const OPEN_CSS = `.op-ringbox .rxb{position:absolute;inset:0;background-position:center;background-size:cover}
  .op-ringbox .rxb-n{position:absolute;inset:auto 0 20%;text-align:center;z-index:2;transition:opacity .5s}.op-ringbox .rxb-n .nm{font-family:var(--fs);font-size:min(13cqmin,60px)}.op-ringbox .rxb-n small{display:block;font-size:15px;letter-spacing:1px;margin-top:2px}
  .op-ringbox.go .rxb-n{opacity:0}.op-ringbox>.to{top:9%}.op-ringbox>.hint{bottom:10%}
  @container (max-height:520px) and (orientation:landscape){.op-ringbox .rxb-n{inset:34% 5% auto auto;width:34%}.op-ringbox>.hint{inset-inline:auto;right:5%;width:34%;bottom:14%}.op-ringbox>.to{inset-inline:auto;right:5%;width:34%;top:16%}}`;
  const scene = (p, o) => ({
    wait: SC.RM() ? 50 : SC.supported() ? 3500 : 700,
    html: `<div class="rxb"></div><div class="rxb-n" style="color:${p.ink}">${o.nm}<small>${o.date || ''}</small></div>`,
    after(d) {
      if (!document.getElementById('waad-ringbox-css')) { const s = document.createElement('style'); s.id = 'waad-ringbox-css'; s.textContent = OPEN_CSS; document.head.appendChild(s); }
      const host = d.querySelector('.rxb'), tpl = o.tpl || { p }; let t0 = 0, dir = 0; if (!SC.supported() && tpl.st === 'almas') host.style.backgroundImage = `url(${poster(tpl)})`;
      requestAnimationFrame(() => { if (!host.isConnected) return; SC.create(host, { box: true, theme: SC.theme(tpl, p), tick(S, now, v) {
        if (!dir) { const wi = (d.parentNode && d.parentNode.querySelector && d.parentNode.querySelector('.wi')); dir = wi && wi.dir === 'ltr' ? -1 : 1; }
        if (d.classList.contains('go') && !t0) t0 = now; const u = t0 ? (now - t0) * (d.pace || 1) / 3300 : 0, land = v.wv > v.hv * 1.05 && host.clientHeight < 520;
        const wide = v.wv > v.hv * 1.05, b = Math.min(v.wv * .52, v.hv * (wide ? .3 : .34)) * (land ? 1.6 : 1), y = land ? -.15 : v.hv * (wide ? .2 : .1), idle = SC.RM() ? 0 : Math.sin(now / 900) * .02, out = E(u, .52, .86);
        S.box = { hide: u < .07, x: land ? -v.wv * .25 : 0, y: y + idle - out * v.hv * 2.6, z: 0, s: b, tilt: .52 - v.py * .06, turn: -.5 + v.px * .2 + E(u, 0, .5) * .3, lid: E(u, 0, .34) * 1.95, glow: E(u, .05, .25) * (1 - E(u, .5, .8)) };
        const up = E(u, .1, .5), low = { x: S.box.x / v.wv, y: SC.lerp((y - b * .35) / v.hv, (y + b * 1.05) / v.hv, up), s: b * SC.lerp(.2, .46, up), ax: .25, ay: -2.2 + up * 1.8, az: .62, gem: 0 };
        S.pose = mixp(low, SC.hero(v, dir), E(u, .46, .96));
      } }); });
    }
  });

  window.WaadAlmas = { patch, mount, ensureCss, vars, poster, scene };
})();
