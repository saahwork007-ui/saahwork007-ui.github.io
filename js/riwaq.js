/* Waad — «riwaq»: the invitation as a walk. The page scrolls the camera through the arches of riwaq3d.js; sections are
   paper doorways that come towards the guest, photos stand in arched frames and turn in a row, and the closing words
   sit inside the ring of flowers. Also the «portal» opening: carved doors that open on the walk. */
(function () {
  'use strict';
  const SC = window.WaadScene, R3 = window.WaadRiwaq3D, E = SC.ease, mixp = (a, b, t) => { const o = {}; for (const k in a) o[k] = SC.lerp(a[k], b[k] == null ? a[k] : b[k], t); return o; };
  const CSS = `
  .wi.wi.st-riwaq{overflow:clip;--paper:color-mix(in srgb,var(--card) 95%,transparent);--rim:var(--ln3,#C99A55);--cast:0 40px 70px -40px var(--shade),0 2px 0 rgba(255,255,255,.5) inset}
  .st-riwaq .r-stage{position:sticky;top:0;height:100vh;height:100lvh;margin-bottom:-100vh;margin-bottom:-100lvh;z-index:0;overflow:hidden;background:var(--bg) var(--poster) 50% 50%/cover no-repeat;pointer-events:none}
  .st-riwaq .r-stage canvas{opacity:0;transition:opacity .5s}.st-riwaq .r-stage canvas[data-ready]{opacity:1}
  .st-riwaq>:not(.r-stage,.mus,.wlang){position:relative;z-index:1}
  .wi.wi.st-riwaq section{padding:30px 0;background:none}
  .wi.wi.st-riwaq h2.sc{font-family:var(--fs);font-weight:400;font-size:clamp(30px,9cqi,42px)}
  /* a section is a paper doorway with a fine gold line inside */
  .wi.wi.st-riwaq section:not(.r-free)>.wrap{position:relative;width:calc(100% - 36px);box-sizing:border-box;max-width:500px;padding:124px 30px 54px;border-radius:50% 50% 22px 22px/190px 190px 22px 22px;background:var(--paper);box-shadow:var(--cast)}
  .wi.wi.st-riwaq section:not(.r-free)>.wrap:before{content:"";position:absolute;inset:9px;border:1px solid var(--rim);border-radius:50% 50% 15px 15px/182px 182px 15px 15px;opacity:.75;pointer-events:none}
  .wi.st-riwaq .lx-card{border:0;background:none;box-shadow:none;padding:6px 0 0;margin:0}
  .wi.st-riwaq .lx-card .lx-notch{display:none}
  .wi.wi.st-riwaq .lx-card:has(>.lx-pill){margin-top:36px;padding-top:38px}
  .wi.wi.st-riwaq .b{border-radius:99px}
  /* hero: the words stand in the sky inside the first arch */
  .wi.wi.st-riwaq .st-hero{min-height:100svh;display:flex;flex-direction:column;justify-content:flex-start;align-items:center;padding:29.5svh 0 0!important;box-sizing:border-box;background:none;text-align:center}
  .wi.in-frame.in-frame.st-riwaq .st-hero{min-height:590px;padding-top:176px!important}
  .st-riwaq .st-hero>*{max-width:60cqi}
  .st-riwaq .st-hero .lx-to{margin:0 0 8px;background:var(--paper);border:0;color:var(--ink);font-size:13.5px}
  .st-riwaq .r-hl{margin:0;font-size:15.5px;color:var(--ink)}
  .st-riwaq .names{font-family:var(--fs);font-size:clamp(42px,13.6cqi,92px);line-height:1.2;margin:2px 0 0;color:var(--ink);text-shadow:0 0 22px var(--halo),0 0 6px var(--halo)}
  .st-riwaq .names i{font-style:normal;font-size:.5em;color:var(--ac);padding:0 .18em;vertical-align:.16em}
  .st-riwaq .r-hl,.st-riwaq .r-dt{text-shadow:0 0 12px var(--halo),0 0 4px var(--halo)}
  .st-riwaq .r-dt{margin:6px 0 0;font-size:16px;line-height:1.6;color:var(--ink)}.st-riwaq .r-dt b{font-weight:500}
  .st-riwaq .st-hero .r-go{position:absolute;bottom:max(13svh,104px);left:50%;translate:-50% 0;max-width:none;display:grid;justify-items:center;gap:2px;font-size:14px;color:var(--ink);padding:7px 20px 8px;border-radius:99px;background:var(--paper)}
  .wi.in-frame.st-riwaq .st-hero .r-go{bottom:40px}
  .st-riwaq .r-go svg{width:18px;height:18px;color:var(--ac)}
  .st-riwaq .r-gap{height:calc(96svh*var(--gp,1))}.wi.in-frame.st-riwaq .r-gap{height:calc(520px*var(--gp,1))}
  /* arched photo */
  .st-riwaq .r-ph{position:relative;margin:-96px -2px 30px;padding:7px;border-radius:50% 50% 16px 16px/170px 170px 16px 16px;background:var(--card);box-shadow:0 0 0 1px var(--rim)}
  .st-riwaq .r-ph img{display:block;width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:50% 50% 11px 11px/164px 164px 11px 11px}
  .st-riwaq .r-band{width:calc(100% - 36px);max-width:500px;margin:0 auto}.st-riwaq .r-band .r-ph{margin:0}
  /* countdown: four small doorways */
  .wi.wi.st-riwaq .lx-cd{gap:9px}.wi.wi.st-riwaq .lx-cd em{display:none}
  .wi.wi.st-riwaq .lx-cd div{flex:1 1 0;min-width:0;max-width:112px;padding:30px 2px 13px;border-radius:50% 50% 9px 9px/44px 44px 9px 9px;background:linear-gradient(180deg,var(--soft),color-mix(in srgb,var(--soft) 30%,var(--card)));box-shadow:0 0 0 1px var(--rim)}
  .wi.wi.st-riwaq .lx-cd b{font-size:clamp(27px,8.4cqi,40px);font-weight:500}
  .wi.st-riwaq .cd b.tk{animation:rRise .5s cubic-bezier(.2,.8,.3,1)}
  @keyframes rRise{from{transform:translateY(40%);opacity:0}}
  /* events */
  .wi.wi.st-riwaq section.r-free>.wrap{padding:0 18px}
  .wi.wi.st-riwaq h2.r-h{width:max-content;max-width:90%;box-sizing:border-box;margin-inline:auto;padding:4px 34px 12px;border-radius:99px;background:var(--paper);box-shadow:var(--cast)}
  .st-riwaq .r-ev{position:relative;margin:28px auto 0;max-width:500px;box-sizing:border-box;padding:74px 24px 40px;border-radius:50% 50% 22px 22px/170px 170px 22px 22px;background:var(--paper);box-shadow:var(--cast)}
  .st-riwaq .r-ev:before{content:"";position:absolute;inset:9px;border:1px solid var(--rim);border-radius:50% 50% 15px 15px/162px 162px 15px 15px;opacity:.75;pointer-events:none}
  .st-riwaq .r-ev .sti{width:46px;height:46px;color:var(--ac)}
  .st-riwaq .r-ev h3{font-family:var(--fs);font-weight:400;font-size:clamp(28px,8.4cqi,36px);margin:8px 0 6px}
  .st-riwaq .r-ev p{margin:4px 0}.st-riwaq .r-ev p.m{color:var(--mu);font-size:14.5px}
  /* photos: a row of arched frames that turn as they pass the middle */
  .st-riwaq .r-row{--cw:clamp(190px,56cqi,300px);display:flex;gap:6px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;padding:26px calc(50% - var(--cw)/2) 40px;perspective:1000px;perspective-origin:50% 50%}
  .st-riwaq .r-row::-webkit-scrollbar{display:none}
  .st-riwaq .r-row figure{flex:0 0 var(--cw);margin:0;scroll-snap-align:center}
  .st-riwaq .r-row .r-ph{margin:0;box-shadow:0 0 0 1px var(--rim),0 30px 40px -26px var(--shade);transform:translateX(calc(var(--o,0)*-14%)) translateZ(calc(var(--m,0)*-90px)) rotateY(calc(var(--o,0)*-40deg))}
  .st-riwaq .r-nav{display:flex;justify-content:center;gap:14px}
  .st-riwaq .r-nav button{width:48px;height:48px;border:0;border-radius:50%;background:var(--paper);box-shadow:0 0 0 1px var(--rim);color:var(--ink);cursor:pointer;display:grid;place-items:center}
  .st-riwaq .r-nav svg{width:20px;height:20px}
  /* closing: inside the ring of flowers */
  .wi.wi.st-riwaq .r-end{min-height:100svh;margin-top:calc(60svh*var(--gp,1));display:grid;place-items:center;padding:0;background:none;box-sizing:border-box}
  .wi.in-frame.in-frame.st-riwaq .r-end{min-height:588px;margin-top:calc(320px*var(--gp,1))}
  .wi.st-riwaq .r-end .wrap{padding:0;max-width:41cqi;text-align:center}
  .wi.st-riwaq .r-end .sc{font-family:var(--fb);font-size:14.5px;line-height:1.6;margin:0;color:var(--ink);text-shadow:0 0 12px var(--halo),0 0 4px var(--halo)}
  .wi.st-riwaq .r-end .nm{font-family:var(--fs);font-size:clamp(32px,10cqi,64px);line-height:1.4;margin:0;color:var(--ink);text-shadow:0 0 18px var(--halo),0 0 5px var(--halo)}
  .wi.st-riwaq .r-end .by{position:absolute;inset-inline:0;bottom:max(13svh,100px);max-width:none;width:max-content;margin-inline:auto;font-size:13px;color:var(--ink);padding:5px 16px;border-radius:99px;background:var(--paper)}
  .wi.in-frame.st-riwaq .r-end .by{bottom:30px}
  @media(prefers-reduced-motion:no-preference){.st-riwaq .r-go svg{animation:rGo 1.7s ease-in-out infinite}
    .wi .r-ev.rv{transform:translateY(70px) scale(.8)}.wi .r-ev.rv-in.rv-in{transform:none}}
  @keyframes rGo{50%{translate:0 5px}}
  @media(orientation:landscape){@container (min-width:560px){
    W.st-riwaq .st-hero{width:52%;margin-inline-end:auto;justify-content:center;padding:0 4cqi 8svh!important}W.st-riwaq .st-hero>*{max-width:100%}
    .st-riwaq .names{font-size:clamp(38px,8.4cqi,150px)}.st-riwaq .r-go{display:none!important}
    W.st-riwaq .r-end .wrap{max-width:min(40cqi,42svh)}.wi.st-riwaq .r-end .nm{font-size:clamp(28px,9.5svh,96px)}.wi.st-riwaq .r-end .sc{font-size:clamp(13px,2.5svh,23px)}.wi.st-riwaq .r-end .by{bottom:24px;inset-inline:auto 24px}}}
  @container (min-width:1000px){
    W.st-riwaq .r-hl{font-size:22px}W.st-riwaq .r-dt{font-size:23px}
    W.st-riwaq section:not(.r-free)>.wrap{max-width:860px;padding:150px 84px 74px;border-radius:50% 50% 30px 30px/230px 230px 30px 30px}
    W.st-riwaq section:not(.r-free)>.wrap:before{inset:13px;border-radius:50% 50% 19px 19px/219px 219px 19px 19px}
    W.st-riwaq [data-s=rsvp] .lx-card{padding:0}
    W.st-riwaq [data-s=letter]>.wrap:has(.r-ph){max-width:1000px;display:grid;grid-template-columns:350px 1fr;gap:0 58px;align-items:center;padding:74px 84px 74px 74px;border-radius:30px}
    W.st-riwaq [data-s=letter]>.wrap:has(.r-ph):before{border-radius:19px}
    W.st-riwaq [data-s=letter] .r-ph{margin:0}W.st-riwaq .r-band{max-width:460px}
    W.st-riwaq [data-s=events]>.wrap{max-width:1000px;align-items:stretch}W.st-riwaq [data-s=events]>.wrap>.r-h{flex:0 0 auto;margin-inline:30%}
    W.st-riwaq [data-s=events]>.wrap>.r-ev{flex:0 1 calc(50% - 17px);max-width:470px;min-width:0;margin-inline:0;padding:92px 40px 54px}
    W.st-riwaq .lx-cd{gap:20px}W.st-riwaq .lx-cd div{flex:0 1 136px;max-width:136px;padding:46px 8px 20px;border-radius:50% 50% 12px 12px/66px 66px 12px 12px}W.st-riwaq .lx-cd b{font-size:54px}
    W.st-riwaq .r-row{--cw:330px;gap:20px;perspective:1500px}
  }`.replace(/\bW(?=\.)/g, '.wi.wi.wi');
  let done = false;
  function ensureCss() { if (done) return; done = true; const s = document.createElement('style'); s.id = 'waad-riwaq-css'; s.textContent = CSS; document.head.appendChild(s); }
  const poster = (tpl, small) => `img/art/riwaq${tpl.va ? '-' + tpl.va : ''}${small ? '-t' : ''}.webp`;
  function vars(tpl) { return { '--poster': `url(${poster(tpl)})`, '--ln3': (tpl.lux || {}).line || '#C99A55', '--halo': tpl.dark ? 'rgba(12,18,48,.75)' : 'rgba(255,246,236,.85)', '--shade': tpl.dark ? 'rgba(2,5,22,.8)' : 'rgba(80,40,40,.5)' }; }

  function patch(S, c) {
    const { tpl, d, g, esc, nl, fmt, NM, events, photos, cover, T, h } = c;
    if (tpl.st !== 'riwaq') return;
    ensureCss();
    const { icon, iconFor, nwords, evBtns, pair, day, where } = h;
    const gap = p => `<div class="r-gap" data-pose="${p}" aria-hidden="true"></div>`;
    const frame = (src, alt, rv) => `<div class="r-ph"${rv ? ' data-rv' : ''}><img src="${esc(src)}" alt="${alt}" loading="lazy" draggable="false"></div>`;
    const ar = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;
    S.hero = `<header class="lx-hero st-hero" data-pose="hero">${g ? `<div class="lx-to" data-rv>إلى ${esc(g.name)}</div>` : ''}<p class="r-hl" data-rv>${esc(d.headline || 'ندعوكم لحضور حفل زفافنا')}</p>
      <div class="names" data-rv role="heading" aria-level="1">${nwords(d, NM, esc, pair ? '&amp;' : '')}</div>${day ? `<p class="r-dt" data-rv="2"><b>${esc(day.day)}، ${esc(day.greg)}</b>${where ? `<br>${esc(where)}` : ''}</p>` : ''}<div class="r-go" aria-hidden="true">${ar('M6 9l6 6 6-6')}</div></header>`;
    S.letter = `<section><div class="wrap r3">${cover ? frame(cover, pair ? 'صورة العروسين' : 'صورة', 1) : ''}<div><h2 class="sc" data-rv>${T('letter', esc(d.greeting || 'أحبّاءنا الأعزاء'))}</h2>${d.hosts || d.intro ? `<p class="lead" data-rv="1">${esc(d.hosts || '')} ${esc(d.intro || '')}</p>` : ''}${d.welcome ? `<p class="lead" data-rv="2" data-read>${nl(d.welcome)}</p>` : ''}</div></div></section>`;
    if (S.countdown) S.countdown = S.countdown.replace('<section>', `<section>${gap('walk')}`);
    if (events.length) S.events = `<section class="r-free"><div class="wrap"><h2 class="sc r-h" data-rv>${T('events', 'المناسبات')}</h2>${events.map((e, i) => { const x = fmt(e.date, e.time, d.months); return `<article class="r-ev" data-rv="${i % 2}">${icon(iconFor(e.name))}<h3>${esc(e.name)}</h3><p>${esc(x.day)}، ${esc(x.greg)}</p><p class="m">${esc(x.hijri)}</p><p>الساعة ${esc(x.time)}</p><p><b>${esc(e.venue)}</b></p>${e.address ? `<p class="m">${esc(e.address)}</p>` : ''}${evBtns(e)}</article>`; }).join('')}</div></section>`;
    const verse = d.showVerse && d.verse;
    S.band1 = verse ? `<section>${gap('sea')}<div class="wrap r3"><p class="lead" data-rv style="font-family:'Amiri',serif;margin:0 auto">﴿ ${esc(d.verse)} ﴾</p></div></section>` : photos[1] ? `<section class="r-free">${gap('sea')}<div class="r-band">${frame(photos[1], 'صورة', 1)}</div></section>` : '';
    S.band2 = '';
    if (d.story) S.story = `<section>${verse || photos[1] ? '' : gap('sea')}<div class="wrap r3"><h2 class="sc" data-rv>${T('story', 'ومن هنا تبدأ حكايتنا')}</h2><p class="lead" data-read>${esc(d.story).replace(/\n/g, '<br>')}</p></div></section>`;
    const gp = photos.slice(verse ? 1 : 2);
    S.gallery = gp.length ? `<section class="r-free"><h2 class="sc r-h" data-rv>${T('gallery', 'من قصتنا')}</h2><div class="r-row" tabindex="0" role="group" aria-label="معرض الصور">${gp.map((u, i) => `<figure>${frame(u, 'صورة ' + (i + 1))}</figure>`).join('')}</div>${gp.length > 1 ? `<div class="r-nav" dir="ltr"><button type="button" data-go="-1" aria-label="الصورة على اليسار">${ar('M15 5l-7 7 7 7')}</button><button type="button" data-go="1" aria-label="الصورة على اليمين">${ar('M9 5l7 7-7 7')}</button></div>` : ''}</section>` : '';
    S.closing = `<footer class="lx-close r-end" data-pose="end"><div class="wrap"><p class="sc" data-rv>${esc(d.closing || 'نتمنى أن نراكم')}</p><p class="nm" data-rv="1">${NM(d, ' و', esc)}</p></div><p class="by">صُنعت بحب مع <b>وعد</b></p></footer>`;
  }

  // the camera for a section; z comes from the walk itself (see path). v.asp: width / height
  function poseOf(k, v, dir, q) {
    const a = v.asp, wide = a > 1.05, hv = wide ? .62 : SC.clamp(.4 / a, .74, .9), base = { x: 0, y: 1.6, yaw: 0, pitch: 0, hv, sx: 0, sy: -.3 };
    if (k === 'hero') return wide ? Object.assign(base, { sx: -.44 * dir, sy: -.36 }) : Object.assign(base, { sy: -.48 });
    if (k === 'walk') return Object.assign(base, { sy: -.2, yaw: Math.sin(q * Math.PI * 2) * .05, pitch: .02 });
    if (k === 'sea') return Object.assign(base, { x: .25 * Math.sin(q * Math.PI), yaw: Math.sin(q * Math.PI) * (wide ? .4 : .4) * dir, sy: -.22 });
    if (k === 'end') return Object.assign(base, { y: R3.RY, sy: 0, hv: wide ? .62 : SC.clamp(.42 / a, .58, .95) });
    return Object.assign(base, { sy: -.26 });
  }
  const startZ = v => v.asp > 1.05 ? 5.2 : 3, endZ = v => { const hv = v.asp > 1.05 ? .62 : SC.clamp(.42 / v.asp, .58, .95); return R3.RING + Math.max(2.15 / hv, 2.02 / (hv * v.asp)); }; // the ring fills the screen at the end

  function mount(wi, frame, tpl, scroller) {
    if (tpl.st !== 'riwaq') return;
    Object.entries(vars(tpl)).forEach(([k, v]) => wi.style.setProperty(k, v));
    const stage = document.createElement('div'); stage.className = 'r-stage'; wi.prepend(stage);
    if (frame) { const x = scroller.clientHeight || 588; stage.style.height = x + 'px'; stage.style.marginBottom = -x + 'px'; }
    const dir = wi.dir === 'ltr' ? -1 : 1, rm = SC.RM();
    let cur = null, last = null, vh = 0;
    const fol = SC.follow(wi, stage, frame, scroller, (k, v, q) => poseOf(k, v, dir, q), mixp);
    const cards = [...wi.querySelectorAll('.r3')];
    // sections come towards the guest from further down the walk, and pass by on the way out
    const approach = ft => cards.forEach(e => { const r = e.getBoundingClientRect(), a = r.top - ft, b = r.bottom - ft; if (b < -300 || a > vh + 300) return; const inn = SC.clamp((a - vh * .5) / (vh * .55), 0, 1), out = SC.clamp((vh * .3 - b) / (vh * .3), 0, 1), s = 1 - inn * .24 + out * .07; e.style.scale = Math.abs(s - 1) > .001 ? s.toFixed(4) : ''; e.style.transformOrigin = inn ? '50% 0' : '50% 100%'; });
    rows(wi, rm);
    const sc = R3.create(stage, {
      theme: R3.theme(tpl),
      skip: () => !!(frame || document).querySelector('.op:not(.gone)'),
      tick(S, now, v) {
        const ft = fol.frameTop(), top = fol.top(), w = fol.want(now, top, v); vh = fol.vh;
        w.z = SC.lerp(startZ(v), endZ(v), SC.clamp(top / fol.full, 0, 1));
        const snap = !cur || rm || Math.abs(top - (last == null ? top : last)) > vh * 1.6;
        cur = snap ? w : mixp(cur, w, .11); S.cam = cur;
        if (last !== top && sc && sc.touch) sc.touch(); last = top; if (!rm) approach(ft);
      }
    });
  }

  function rows(wi, rm) {
    wi.querySelectorAll('.r-row').forEach(el => {
      const F = [...el.children]; let q = 0;
      const upd = () => { q = 0; const r = el.getBoundingClientRect(), c = r.left + r.width / 2, w = F[0].offsetWidth || 1; F.forEach(f => { const o = SC.clamp((f.offsetLeft + w / 2 - el.scrollLeft - el.offsetLeft + r.left - c) / w, -1.6, 1.6); f.style.setProperty('--o', rm ? 0 : o.toFixed(3)); f.style.setProperty('--m', rm ? 0 : Math.abs(o).toFixed(3)); f.style.zIndex = 9 - Math.round(Math.abs(o) * 4); f.style.position = 'relative'; }); };
      const on = () => { if (!q) q = requestAnimationFrame(upd); }; el.addEventListener('scroll', on, { passive: true }); new ResizeObserver(on).observe(el);
      const nav = el.nextElementSibling; if (nav) nav.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) el.scrollBy({ left: +b.dataset.go * (F[0].offsetWidth + 6), behavior: rm ? 'auto' : 'smooth' }); });
    });
  }

  // the «portal» opening
  const OPEN_CSS = `.op-portal .ptl{position:absolute;inset:0;background-position:center;background-size:cover}
  .op-portal .ptl-n{position:absolute;left:50%;top:46%;translate:-50% -50%;z-index:2;width:min(58cqi,270px);box-sizing:border-box;padding:56px 14px 30px;text-align:center;border-radius:50% 50% 14px 14px/92px 92px 14px 14px;box-shadow:0 24px 40px -18px rgba(30,10,5,.65);transition:opacity .45s,transform .7s cubic-bezier(.5,0,.8,.4)}
  .op-portal .ptl-n:before{content:"";position:absolute;inset:7px;border:1px solid currentColor;opacity:.4;border-radius:50% 50% 9px 9px/86px 86px 9px 9px}
  .op-portal .ptl-n .nm{font-family:var(--fs);font-size:min(10.5cqmin,44px);line-height:1.3}.op-portal .ptl-n small{display:block;font-size:14px;letter-spacing:1px;margin-top:4px}
  .op-portal.go .ptl-n{opacity:0;transform:translateY(-30px) scale(1.15)}.op-portal>.to{top:7%}.op-portal>.hint{bottom:11%}
  .op-portal>.to,.op-portal>.hint{width:max-content;max-width:84%;inset-inline:0;margin-inline:auto;padding:7px 20px;border-radius:99px;background:color-mix(in srgb,var(--pc) 92%,transparent);color:var(--pi)!important}
  @media(max-height:520px){.op-portal .ptl-n{padding:34px 14px 18px;width:230px}.op-portal .ptl-n .nm{font-size:32px}.op-portal>.hint{bottom:5%}.op-portal>.to{top:4%}}`;
  const scene = (p, o) => ({
    wait: SC.RM() ? 50 : SC.supported() ? 3700 : 700,
    html: `<div class="ptl"></div><div class="ptl-n" style="color:${p.ink};background:${p.card}">${o.nm}<small>${o.date || ''}</small></div>`,
    after(d) {
      if (!document.getElementById('waad-portal-css')) { const s = document.createElement('style'); s.id = 'waad-portal-css'; s.textContent = OPEN_CSS; document.head.appendChild(s); }
      d.style.setProperty('--pc', p.card); d.style.setProperty('--pi', p.ink);
      const own = o.tpl && o.tpl.lux && o.tpl.lux.world, tpl = own ? o.tpl : window.WaadTemplates.resolve(o.tpl && o.tpl.dark ? 'riwaqnight' : 'riwaq', [], null); // other designs borrow the world that suits them
      const host = d.querySelector('.ptl'); let t0 = 0, dir = 0; if (!SC.supported()) host.style.backgroundImage = `url(${poster(tpl)})`;
      requestAnimationFrame(() => { if (!host.isConnected) return; R3.create(host, { door: true, theme: R3.theme(tpl), tick(S, now, v) {
        if (!dir) { const wi = d.parentNode && d.parentNode.querySelector && d.parentNode.querySelector('.wi'); dir = wi && wi.dir === 'ltr' ? -1 : 1; }
        if (d.classList.contains('go') && !t0) t0 = now; const u = t0 ? (now - t0) * (d.pace || 1) / 3500 : 0, wide = v.asp > 1.05;
        const far = R3.DOOR + (wide ? 5.4 : SC.clamp(1.95 / (.8 * v.asp), 3.4, 5.4)), a = { x: 0, y: 1.6, z: far, yaw: 0, pitch: 0, hv: wide ? .62 : .8, sx: 0, sy: wide ? -.42 : -.36 };
        const w = poseOf('hero', v, dir, 0); w.z = startZ(v); const m = mixp(a, w, E(u, .45, .97)); m.z = SC.lerp(far, w.z, Math.pow(E(u, .12, .99), 1.15)); S.cam = m; S.door = E(u, 0, .52); S.burst = E(u, .02, .3) * (1 - E(u, .36, .85)) * .24;
      } }); });
    }
  });

  window.WaadRiwaq = { patch, mount, ensureCss, vars, poster, scene };
})();
