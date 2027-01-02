/* Waad — «injaz»: the invitation to the defence of a graduation project (injaz3d.js). The guest meets an open folder on a desk at
   night with the project standing over it in lines of light; scrolling goes through the drafts, builds the model piece by piece
   while the day breaks, then puts it on the stage of the hall, where the caps fly. Also the «projectfolder» opening, and the plain
   «project» and «team» sections that every other design shows for a project defence. */
(function () {
  'use strict';
  const SC = window.WaadScene, I3 = window.WaadInjaz3D, LY = window.WaadLayla, E = SC.ease, mixp = (a, b, t) => { const o = {}; for (const k in a) o[k] = SC.lerp(a[k], b[k] == null ? a[k] : b[k], t); return o; };
  const STAGES = [['idea', 'الفكرة'], ['research', 'البحث'], ['build', 'التنفيذ'], ['result', 'النتيجة']];
  const isP = d => !!d && (d.occasion || 'wedding') === 'project' && !!d.project, lines = s => String(s || '').split('\n').map(x => x.trim()).filter(Boolean);

  // ---------- the plain sections, for any design ----------
  const BASE_CSS = `.pj-t{font-family:var(--fs,var(--fd));font-size:clamp(22px,6.4cqi,32px);line-height:1.45;margin:6px 0 4px;text-wrap:balance}.pj-u{opacity:.85;margin:0 0 12px}.pj-st{list-style:none;margin:24px auto 0;padding:0;max-width:440px;display:grid;gap:14px;text-align:start}.pj-st b{display:block;color:var(--ac,currentColor)}
  .pj-g{display:grid;gap:22px;max-width:640px;margin:10px auto 0}.pj-g h3{margin:0 0 6px;font-size:17px;color:var(--ac,currentColor)}.pj-g ul{list-style:none;margin:0;padding:0}.pj-g li{font-size:19px;line-height:1.75}@container (min-width:640px){.pj-g{grid-auto-columns:minmax(0,1fr);grid-auto-flow:column}}`;
  const people = (p, esc) => [['الفريق', lines(p.team)], ['المشرف', lines(p.supervisor)], ['لجنة المناقشة', lines(p.committee)]].filter(x => x[1].length).map(([t, L]) => `<div><h3>${t}</h3><ul>${L.map(n => `<li>${esc(n)}</li>`).join('')}</ul></div>`).join('');
  function base(S, d, T, esc, cls) {
    if (!isP(d)) return; const p = d.project, c = cls ? ` class="${cls}"` : '';
    if (!document.getElementById('waad-project-css')) { const s = document.createElement('style'); s.id = 'waad-project-css'; s.textContent = BASE_CSS; document.head.appendChild(s); }
    const st = STAGES.filter(([k]) => p[k]);
    if (p.title || p.summary) S.project = `<section><div class="wrap"><h2${c} data-rv>${T('project', 'عن المشروع')}</h2>${p.title ? `<p class="pj-t" data-rv>${esc(p.title)}</p>` : ''}${p.uni ? `<p class="pj-u" data-rv>${esc(p.uni)}</p>` : ''}${p.summary ? `<p class="lead" data-rv="1">${esc(p.summary)}</p>` : ''}${st.length ? `<ol class="pj-st" data-rv="1">${st.map(([k, l]) => `<li><b>${l}</b><span>${esc(p[k])}</span></li>`).join('')}</ol>` : ''}</div></section>`;
    const g = people(p, esc); if (g) S.team = `<section><div class="wrap"><h2${c} data-rv>${T('team', 'فريق المشروع')}</h2><div class="pj-g" data-rv="1">${g}</div></div></section>`;
  }

  // ---------- the design ----------
  const corner = (x, y) => `linear-gradient(var(--rim),var(--rim)) ${x} ${y}/18px 2px no-repeat,linear-gradient(var(--rim),var(--rim)) ${x} ${y}/2px 18px no-repeat`, FAR = 'calc(100% - 10px)';
  const CSS = `
  .wi.wi.st-injaz{overflow:clip;--rim:var(--ln3);--hl:color-mix(in srgb,var(--rim) 50%,transparent);--glass:color-mix(in srgb,var(--card) 97%,transparent);--gr:color-mix(in srgb,var(--light) 11%,transparent)}
  .st-injaz .j-stage{position:sticky;top:0;height:100vh;height:100lvh;margin-bottom:-100vh;margin-bottom:-100lvh;z-index:0;overflow:hidden;background:var(--bg) var(--poster) 50% 50%/cover no-repeat;pointer-events:none}
  @media(min-aspect-ratio:11/20){.st-injaz .j-stage{background:var(--bg)}.st-injaz .j-stage:before{content:"";position:absolute;inset:0;margin:auto;aspect-ratio:1/2;background:var(--poster) 50% 50%/100% 100% no-repeat;-webkit-mask:linear-gradient(90deg,transparent,#000 14% 86%,transparent);mask:linear-gradient(90deg,transparent,#000 14% 86%,transparent)}}
  @media(orientation:landscape){.st-injaz .j-stage:before{margin:0;inset-inline-end:8%;inset-inline-start:auto}}
  .st-injaz .j-stage canvas{opacity:0;transition:opacity .5s}.st-injaz .j-stage canvas[data-ready]{opacity:1}
  .st-injaz>:not(.j-stage,.mus,.wlang){position:relative;z-index:1}
  .wi.wi.st-injaz section{padding:44px 0 30px;background:none}
  .wi.wi.st-injaz h2.sc{font-family:var(--fs);font-weight:700;font-size:clamp(25px,7.4cqi,34px);line-height:1.45}
  /* a section: a drawing sheet with a fine grid, register marks in its corners and a clip on top */
  .wi.wi.st-injaz section:not(.j-free)>.wrap,.wi.wi.st-injaz .j-ev{position:relative;width:calc(100% - 36px);box-sizing:border-box;max-width:490px;margin-inline:auto;padding:50px 28px 38px;border:1px solid var(--hl);border-radius:6px;background:${corner('10px', '10px')},${corner(FAR, '10px')},${corner('10px', FAR)},${corner(FAR, FAR)},linear-gradient(var(--gr) 1px,transparent 1px) 0 0/22px 22px,linear-gradient(90deg,var(--gr) 1px,transparent 1px) 0 0/22px 22px,var(--glass);box-shadow:0 20px 32px -22px var(--shade)}
  .st-injaz .j-ic{position:absolute;display:block;top:-17px;inset-inline-start:34px;width:21px;height:54px;background:var(--clip) 50% 50%/contain no-repeat;pointer-events:none;z-index:2}
  .wi.wi.st-injaz .lx-card:before,.wi.wi.st-injaz .lx-card:after{display:none}
  .wi.st-injaz .lx-card{border:0;background:none;box-shadow:none;padding:6px 0 0;margin:0}.wi.st-injaz .lx-card .lx-notch{display:none}
  .wi.wi.st-injaz .lx-card:has(>.lx-pill){margin-top:30px;padding-top:38px}
  .wi.wi.st-injaz .b{border-radius:6px}.wi.wi.st-injaz .b.pri{color:var(--dk0)}
  /* hero */
  .wi.wi.st-injaz .st-hero{min-height:100svh;display:flex;flex-direction:column;justify-content:flex-start;align-items:center;padding:5svh 18px 0!important;box-sizing:border-box;background:none;text-align:center;touch-action:manipulation}
  .st-injaz .st-hero:before{content:"";position:absolute;z-index:-1;inset:-40px 0 auto;height:76%;background:linear-gradient(color-mix(in srgb,var(--wl) 88%,transparent) 50%,transparent);pointer-events:none}
  .wi.in-frame.in-frame.st-injaz .st-hero{min-height:590px;padding-top:40px!important}
  .st-injaz .st-hero .lx-to{margin:0 0 8px;background:var(--glass);border:1px solid var(--hl);border-radius:6px;color:var(--ink)}
  .st-injaz .j-hl{margin:0;font-size:clamp(16px,4.5cqi,20px);line-height:1.6;color:var(--ac);font-weight:500}
  .st-injaz .names{font-family:var(--fs);font-weight:700;font-size:clamp(36px,11cqi,64px);line-height:1.4;margin:.1em 0 0;color:var(--ink);text-wrap:balance}
  .st-injaz .names i{font-style:normal;font-size:.55em;color:var(--ac);padding:0 .2em}
  .st-injaz .j-tt{margin:4px auto 0;max-width:17em;font-family:var(--fs);font-weight:500;font-size:clamp(17px,5cqi,23px);line-height:1.55;color:var(--ink);text-wrap:balance}
  .st-injaz .j-dt{margin:10px 0 0;font-size:16px;line-height:1.6;color:var(--ink)}.wi.in-frame.st-injaz .j-dt{font-size:13px}
  .st-injaz .j-tap{position:absolute;bottom:max(2.6svh,20px);left:50%;translate:-50% 0;display:flex;align-items:center;gap:8px;width:max-content;padding:7px 18px;border-radius:6px;background:var(--glass);border:1px solid var(--hl);color:var(--ink);font-size:14px}
  .wi.in-frame.st-injaz .j-tap{bottom:14px}.st-injaz .j-tap svg{width:15px;height:15px;color:var(--ac)}
  .st-injaz .y-gap{height:calc(170svh*var(--gp,1));touch-action:manipulation}.wi.in-frame.st-injaz .y-gap{height:calc(900px*var(--gp,1))}
  /* the long stretch where the model is built, one caption for each stage */
  .st-injaz .y-gap.j-build{position:relative;height:400svh}.wi.in-frame.st-injaz .y-gap.j-build{height:2200px}
  .st-injaz .j-cap{position:absolute;left:50%;translate:-50% 0;width:min(82%,370px);box-sizing:border-box;padding:12px 20px 15px;border-radius:6px;border:1px solid var(--hl);border-top:3px solid var(--ac);background:var(--glass);text-align:center;color:var(--ink);box-shadow:0 14px 22px -18px var(--shade)}
  .st-injaz .j-cap b{display:block;font-family:var(--fs);font-size:23px;line-height:1.5;color:var(--ac)}.st-injaz .j-cap span{font-size:16px;line-height:1.6}
  /* about the project, the team, the committee */
  .st-injaz .pj-t{font-weight:700;color:var(--ink);margin-bottom:6px}.st-injaz .pj-u{color:var(--ac)}
  .wi.wi.st-injaz .pj-g{display:block}.st-injaz .pj-g>div{padding:16px 0}.st-injaz .pj-g>div+div{border-top:1px dashed var(--hl)}
  /* countdown: four squares of drawing paper */
  .wi.wi.st-injaz .lx-cd{gap:9px;margin:16px 0 8px;background:none}.wi.wi.st-injaz .lx-cd em{display:none}
  .wi.wi.st-injaz .lx-cd div{position:relative;flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;gap:0;padding:0;border:0;border-radius:0;background:none;box-shadow:none;-webkit-mask:none}.wi.wi.st-injaz .lx-cd div:before,.wi.wi.st-injaz .lx-cd div:after{display:none}
  .wi.wi.st-injaz .lx-cd b{display:grid;place-items:center;width:100%;max-width:120px;aspect-ratio:1;box-sizing:border-box;border:1.5px solid var(--rim);border-radius:4px;background:linear-gradient(var(--gr) 1px,transparent 1px) 0 0/11px 11px,linear-gradient(90deg,var(--gr) 1px,transparent 1px) 0 0/11px 11px,var(--card);font-size:clamp(22px,7.4cqi,34px);line-height:1;font-weight:700;color:var(--ink)}.wi.wi.st-injaz .lx-cd span{font-size:13px;margin-top:7px;color:var(--ink)}
  .wi.wi.st-injaz h2.j-h{width:max-content;max-width:88%;box-sizing:border-box;margin:0 auto 12px;padding:6px 30px 8px;border-radius:6px;border:1px solid var(--hl);background:var(--glass)}
  .wi.wi.st-injaz section.j-free>.wrap{padding:0}
  .wi.wi.st-injaz .j-ev{margin-top:38px;padding:46px 24px 32px}
  .st-injaz .j-ev h3{font-family:var(--fs);font-weight:700;font-size:clamp(23px,6.8cqi,30px);margin:4px 0 6px}
  .st-injaz .j-ev .sti{display:block;width:46px;height:46px;margin:0 auto 8px;color:var(--ac)}
  .st-injaz .j-ev p{margin:4px 0}.st-injaz .j-ev p.m{color:var(--mu);font-size:14.5px}
  /* photos: prints that turn as they pass */
  .st-injaz .y-gal{position:relative;width:min(58cqi,290px);aspect-ratio:.8;margin:18px auto 22px;perspective:900px;touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none}
  .st-injaz .y-gal figure{position:absolute;inset:0;margin:0;padding:8px;border-radius:5px;background:#fff;box-shadow:0 16px 24px -16px var(--shade),0 0 0 1px rgba(0,0,0,.08);transform:translateX(calc(var(--o)*70%)) translateZ(calc(var(--a)*-160px)) rotateY(calc(var(--o)*-30deg)) rotate(calc(var(--o)*2deg));opacity:calc(1.9 - var(--a));transition:transform .7s cubic-bezier(.3,.9,.35,1),opacity .5s;pointer-events:none}
  .st-injaz .y-gal.drag figure{transition:none}
  .st-injaz .y-gal img{display:block;width:100%;height:100%;object-fit:cover;border-radius:2px;pointer-events:none}
  .wi.wi.st-injaz section>.wrap.y-pan{overflow-x:clip;overflow-y:visible}
  .st-injaz .y-nav{position:relative;display:flex;justify-content:center;align-items:center;gap:14px;direction:ltr;z-index:30}
  .st-injaz .y-nav button{width:48px;height:48px;border:1px solid var(--hl);border-radius:6px;background:var(--card);color:var(--ink);cursor:pointer;display:grid;place-items:center}
  .st-injaz .y-nav button[disabled]{opacity:.4;cursor:default}.st-injaz .y-nav svg{width:20px;height:20px}.st-injaz .y-nav span{min-width:64px;text-align:center;color:var(--ink);font-size:15px}
  /* closing: the words stand on the screen of the hall */
  .wi.wi.st-injaz .j-end{min-height:100svh;margin-top:calc(120svh*var(--gp,1));display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding:13svh 20px 8svh;background:none;box-sizing:border-box;text-align:center;touch-action:manipulation}
  .wi.in-frame.in-frame.st-injaz .j-end{min-height:588px;margin-top:calc(640px*var(--gp,1));padding:78px 16px 50px}
  .wi.st-injaz .j-end .wrap{padding:16px 22px 20px;max-width:340px;border:0;border-radius:8px;background:color-mix(in srgb,var(--wl) 74%,transparent)}
  .wi.st-injaz .j-end .sc{font-family:var(--fb);font-weight:500;font-size:17px;line-height:1.6;margin:0 auto;max-width:16em;text-wrap:balance;color:var(--ink)}
  .wi.st-injaz .j-end .nm{font-family:var(--fs);font-weight:700;font-size:clamp(30px,9cqi,48px);line-height:1.45;margin:.1em 0 0;color:var(--ac)}
  .wi.st-injaz .j-end .j-at{font-size:15.5px;line-height:1.6;margin:4px 0 0;color:var(--ink)}
  .wi.st-injaz .j-end .by{position:absolute;bottom:max(2.6svh,20px);left:50%;translate:-50% 0;width:max-content;margin:0;font-size:13px;color:var(--ink);padding:5px 16px;border-radius:6px;background:var(--glass)}.wi.in-frame.st-injaz .j-end .by{bottom:14px}
  @media(prefers-reduced-motion:no-preference){.st-injaz .j-tap svg{animation:kTap 1.9s ease-in-out infinite}.st-injaz .j-ic.rv{opacity:1;transform:none;transition:transform .6s cubic-bezier(.3,1.5,.5,1),opacity .4s}.st-injaz .j-ic.rv:not(.rv-in){opacity:0;transform:translateY(-26px)}}
  @media(prefers-reduced-motion:reduce){.st-injaz .y-gal figure{transition:none}}
  @keyframes kTap{50%{transform:translateY(3px)}}
  @media(orientation:landscape){@container (min-width:560px){
    W.st-injaz .st-hero{width:50%;margin-inline-end:auto;justify-content:center;padding:0 3.5cqi 3svh!important}
    W.st-injaz .st-hero:before{top:50%;left:50%;right:auto;bottom:auto;width:116%;height:min(96%,680px);translate:-50% -50%;background:radial-gradient(closest-side,color-mix(in srgb,var(--wl) 84%,transparent) 45%,transparent)}
    .st-injaz .names{font-size:clamp(30px,5.6cqi,88px)}.st-injaz .j-tt{font-size:clamp(17px,2.3cqi,32px)}.st-injaz .j-hl{font-size:clamp(15px,1.7cqi,23px)}.st-injaz .j-tap{position:static;translate:none;margin-top:20px}.wi.wi.st-injaz .j-end{padding-top:9svh}.wi.st-injaz .j-end .wrap{max-width:min(90svh,640px)}.st-injaz .j-cap{left:auto;translate:none;inset-inline-start:7%;width:min(38%,400px)}}}
  @container (min-width:1000px){
    W.st-injaz .j-dt{font-size:20px}W.st-injaz .j-end .nm{font-size:min(8svh,58px)}W.st-injaz .j-end .sc{font-size:21px}W.st-injaz .j-cap{padding:20px 28px 24px}W.st-injaz .j-cap b{font-size:32px}W.st-injaz .j-cap span{font-size:19px}
    W.st-injaz section:not(.j-free)>.wrap{max-width:860px;padding:64px 70px 52px}W.st-injaz [data-s=rsvp] .lx-card{padding:0}
    W.st-injaz [data-s=team] .pj-g{display:flex;max-width:none;justify-content:center}W.st-injaz [data-s=team] .pj-g>div{flex:1 1 0;padding:4px 20px}W.st-injaz [data-s=team] .pj-g>div+div{border-top:0;border-inline-start:1px dashed var(--hl)}
    W.st-injaz [data-s=events]>.wrap{max-width:1000px;align-items:stretch}W.st-injaz [data-s=events]>.wrap>.j-h{flex:0 0 auto;margin-inline:30%}
    W.st-injaz [data-s=events]>.wrap>.j-ev{flex:0 1 calc(50% - 26px);max-width:450px;min-width:0;margin-inline:0;padding:54px 40px 40px}
    W.st-injaz .lx-cd{justify-content:center;gap:22px}W.st-injaz .lx-cd div{flex:0 1 120px}W.st-injaz .lx-cd b{font-size:42px}W.st-injaz .lx-cd span{font-size:16px}W.st-injaz .y-gal{width:330px}
  }`.replace(/\bW(?=\.)/g, '.wi.wi.wi');
  let done = false;
  function ensureCss() { if (done) return; done = true; const s = document.createElement('style'); s.id = 'waad-injaz-css'; s.textContent = CSS; document.head.appendChild(s); }
  const poster = (tpl, small) => `img/art/injaz${tpl.va ? '-' + tpl.va : ''}${small ? '-t' : ''}.webp`;
  function vars(tpl) { const L = tpl.lux, g = L.ring; return { '--poster': `url(${poster(tpl)})`, '--wl': tpl.p.bg, '--light': tpl.dark ? tpl.p.light : tpl.p.accent, '--ln3': L.line, '--dk0': tpl.dark ? L.dark : '#fff', '--shade': tpl.dark ? 'rgba(2,6,16,.85)' : 'rgba(50,60,40,.42)', '--clip': `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 21 54" fill="none" stroke-linecap="round"><path d="M16 14v28a6 6 0 0 1-12 0V10a4 4 0 0 1 8 0v29" stroke="#00000040" stroke-width="3" transform="translate(1 1)"/><path d="M16 14v28a6 6 0 0 1-12 0V10a4 4 0 0 1 8 0v29" stroke="${g}" stroke-width="2.4"/></svg>`).replace(/\(/g, '%28').replace(/\)/g, '%29')}")` }; }
  const clip = '<i class="j-ic" data-rv aria-hidden="true"></i>', CAP = '<svg class="sti" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M24 10 4 19l20 9 20-9z"/><path d="M12 23v10c0 3 24 3 24 0V23M44 19v12"/><circle cx="44" cy="34" r="2"/></svg>';

  function patch(S, c) {
    const { tpl, d, g, esc, nl, fmt, NM, events, photos, T, h } = c;
    if (tpl.st !== 'injaz') return;
    ensureCss();
    const { icon, iconFor, nwords, evBtns, pair, day, where } = h, p = isP(d) ? d.project : null, school = p || d.occasion === 'graduation';
    const gap = n => `<div class="y-gap" data-sea="${n}" aria-hidden="true"></div>`, ar = q => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${q}"/></svg>`;
    // the stages are told while the model is built, so the project sheet itself stays short
    if (S.project && p) S.project = S.project.replace(/<ol class="pj-st"[\s\S]*?<\/ol>/, '');
    S.story = d.story ? `<section><div class="wrap"><h2 class="sc" data-rv>${T('story', 'ومن هنا تبدأ حكايتنا')}</h2><p class="lead" data-read>${esc(d.story).replace(/\n/g, '<br>')}</p></div></section>` : '';
    const last = events.slice().sort((a, b) => String(a.date || '').localeCompare(String(b.date || ''))).pop() || {}, lt = last.date ? fmt(last.date, last.time, d.months) : null, dt = /^\d{4}-\d\d-\d\d/.test(last.date || '') ? last.date.slice(0, 10).split('-').reverse().join(' . ') : '', hour = lt && day && lt.greg === day.greg ? ` · <span>الساعة ${esc(lt.time)}</span>` : '';
    S.hero = `<header class="lx-hero st-hero" data-d="${esc(dt)}">${g ? `<div class="lx-to" data-rv>إلى ${esc(g.name)}</div>` : ''}<p class="j-hl" data-rv>${esc(d.headline || 'ندعوكم لحضور حفل زفافنا')}</p>
      <div class="names" data-rv role="heading" aria-level="1">${nwords(d, NM, esc, pair ? '&amp;' : '')}</div>${p && p.title ? `<p class="j-tt" data-rv="1">${esc(p.title)}</p>` : ''}${day ? `<p class="j-dt" data-rv="2"><b>${esc(day.day)}، ${esc(day.greg)}${hour}</b>${where ? `<br>${esc(where)}` : ''}</p>` : ''}<div class="j-tap" aria-hidden="true"><span>المسوا المجسّم</span>${ar('M6 9l6 6 6-6')}</div></header>`;
    S.letter = `<section><div class="wrap"><h2 class="sc" data-rv>${T('letter', esc(d.greeting || 'أحبّاءنا الأعزاء'))}</h2>${d.hosts || d.intro ? `<p class="lead" data-rv="1">${esc(d.hosts || '')} ${esc(d.intro || '')}</p>` : ''}${d.welcome ? `<p class="lead" data-rv="2" data-read>${nl(d.welcome)}</p>` : ''}</div></section>`;
    if (S.countdown && p) S.countdown = S.countdown.replace('>العدّ التنازلي<', '>باقي على المناقشة<');
    const verse = d.showVerse && d.verse, caps = p ? STAGES.map(([k, l], i) => `<div class="j-cap" style="top:${[14, 35, 56, 77][i]}%"><b>${l}</b>${p[k] ? `<span>${esc(p[k])}</span>` : ''}</div>`).join('') : '';
    S.band1 = `<section class="${verse ? '' : 'j-free'}"><div class="y-gap${p ? ' j-build' : ''}" data-sea="2"${p ? '' : ' aria-hidden="true"'}>${caps}</div>${verse ? `<div class="wrap"><p class="lead" data-rv style="font-family:'Amiri',serif;margin:0 auto;font-size:21px">﴿ ${esc(d.verse)} ﴾</p></div>` : ''}</section>`;
    S.band2 = '';
    if (events.length) S.events = `<section class="j-free"><div class="wrap"><h2 class="sc j-h" data-rv>${T('events', events.length > 1 ? 'المناسبات' : 'موعدنا')}</h2>${events.map((e, i) => { const x = fmt(e.date, e.time, d.months); return `<article class="j-ev" data-rv="${i % 2}">${clip}${school ? CAP : icon(iconFor(e.name))}<h3>${esc(e.name)}</h3><p>${esc(x.day)}، ${esc(x.greg)}</p><p class="m">${esc(x.hijri)}</p><p>الساعة ${esc(x.time)}</p><p><b>${esc(e.venue)}</b></p>${e.address ? `<p class="m">${esc(e.address)}</p>` : ''}${evBtns(e)}</article>`; }).join('')}</div></section>`;
    const N = photos.length;
    S.gallery = N ? `<section><div class="wrap y-pan"><h2 class="sc" data-rv>${T('gallery', p ? 'صور من المشروع' : 'من قصتنا')}</h2><div class="y-gal" role="group" aria-label="صور">${photos.map((u, i) => `<figure style="--o:${i};--a:${i}"${i ? ' aria-hidden="true"' : ''}><img src="${esc(u)}" alt="صورة ${i + 1}" loading="lazy" draggable="false"></figure>`).join('')}</div>${N > 1 ? `<div class="y-nav"><button type="button" data-go="-1" aria-label="السابق">${ar('M15 5l-7 7 7 7')}</button><span aria-live="polite" dir="ltr">1 / ${N}</span><button type="button" data-go="1" aria-label="التالي">${ar('M9 5l7 7-7 7')}</button></div>` : ''}</div></section>` : '';
    // every sheet has its clip; then the empty stretches where the scene tells its part
    Object.keys(S).forEach(n => { if (typeof S[n] === 'string' && !/hero|events|closing/.test(n)) S[n] = S[n].replace(/<div class="wrap( y-pan)?">/, m => m + clip); });
    if (S.countdown) S.countdown = S.countdown.replace(/<section([^>]*)>/, m => m + gap(1));
    const hall = ['team', 'dress', 'faq', 'rsvp'].find(k => S[k]); if (hall) S[hall] = S[hall].replace(/<section([^>]*)>/, m => m + gap(3));
    S.closing = `<footer class="lx-close j-end"><div class="wrap"><p class="sc" data-rv>${esc(d.closing || 'نتمنى أن نراكم')}</p><p class="nm" data-rv="1">${NM(d, ' و', esc)}</p>${lt ? `<p class="j-at" data-rv="2">${esc(lt.day)}، ${esc(lt.greg)}<br><span>الساعة ${esc(lt.time)}</span></p>` : ''}</div><p class="by">صُنعت بحب مع <b>وعد</b></p></footer>`;
  }

  // the places of the camera: 0 the open folder, 1 among the drafts, 2 close to the model, 3 the hall, 4 under the caps
  function places(v, dir) {
    const a = v.asp, wide = a > 1.05, need = (w, h, hv) => Math.max(w / (hv * a), h / hv), tall = a < .62;
    const front = wide ? { x: 0, y: 1.35, z: 0, yaw: 0, pitch: .2, dist: need(0, 2.35, .3), hv: .3, sx: -.46 * dir, sy: -.12 } : { x: 0, y: 1.3, z: 0, yaw: 0, pitch: .24, dist: need(2.25, tall ? 4.9 : 4.3, .3), hv: .3, sx: 0, sy: tall ? -.47 : -.42 };
    return [front, { x: 1.9 * dir, y: 1.5, z: -1, yaw: -.35 * dir, pitch: .16, dist: wide ? 8 : 9.5, hv: .42, sx: 0, sy: 0 }, { x: 0, y: wide ? 1.25 : 1.35, z: 0, yaw: .3 * dir, pitch: .14, dist: wide ? 6.4 : need(1.75, 2.9, .36), hv: .36, sx: wide ? -.36 * dir : 0, sy: wide ? 0 : -.12 }, { x: 0, y: 2.1, z: 0, yaw: 0, pitch: .06, dist: wide ? 11 : 15, hv: .42, sx: 0, sy: 0 }, { x: 0, y: wide ? 1.75 : 1.6, z: 0, yaw: 0, pitch: .09, dist: wide ? 10.4 : need(2.3, 5, .42), hv: .42, sx: 0, sy: wide ? -.3 : -.36 }];
  }
  // everything that depends on how far the guest has come (s = 0..4)
  function setAt(S, s, v, dir) {
    const P = places(v, dir), i = Math.min(3, Math.floor(s)), f = s - i;
    S.open = S.wire = 1; S.papers = i === 0 ? E(f, .2, 1) : i === 1 ? 1 - E(f, .1, .6) : 0; S.day = i === 0 ? .3 * E(f, .3, 1) : i === 1 ? .3 + .7 * E(f, .1, 1) : 1;
    S.solid = i === 1 ? SC.clamp((f - .04) / .9, 0, 1) * 4 : i > 1 ? 4 : 0; S.hall = i < 2 ? 0 : i === 2 ? E(f, .12, .88) : 1; S.toss = i === 3 ? SC.clamp((f - .15) / .85, 0, 1) : 0; S.scr = i === 3 ? 1 - E(f, .35, .8) : 1;
    if (i === 1) return mixp(P[1], P[2], E(f, 0, .22)); // close to the model while its parts come together
    if (i === 2) return S.hall < .5 ? mixp(P[2], { sx: 0, sy: 0, dist: P[2].dist * .72, yaw: 0, y: 1.2 }, E(f, 0, .5)) : mixp(mixp(P[3], { dist: P[3].dist * .7, y: 1.7, pitch: .1 }, 1), P[3], E(f, .5, 1));
    return mixp(P[i], P[i + 1], E(f, .02, .95));
  }
  const wordsOf = (d, nm, font, latin) => { const p = isP(d) ? d.project : null, occ = window.WaadCore.OCC[(d && d.occasion) || 'wedding'] || {}, dt = (((d && d.events) || [])[0] || {}).date || ''; return () => I3.words({ title: p ? p.title : '', name: nm, top: latin ? (p ? 'Graduation project' : '') : p ? 'مشروع تخرّج' : occ.word || '', date: dt.slice(0, 4), font, latin }); };
  const kindOf = d => isP(d) ? d.project.major : 'gen', load = font => Promise.race([document.fonts.load(`700 60px "${font}"`, 'وعد Aa'), new Promise(r => setTimeout(r, 1800))]).catch(() => {});

  function mount(wi, frame, tpl, scroller, d) {
    if (tpl.st !== 'injaz') return;
    Object.entries(vars(tpl)).forEach(([k, v]) => wi.style.setProperty(k, v));
    const stage = document.createElement('div'); stage.className = 'j-stage'; wi.prepend(stage);
    if (frame) { const x = scroller.clientHeight || 588; stage.style.height = x + 'px'; stage.style.marginBottom = -x + 'px'; }
    const latin = wi.dir === 'ltr', dir = latin ? -1 : 1, rm = SC.RM(), gaps = [...wi.querySelectorAll('.y-gap')], end = wi.querySelector('.j-end'), hero = wi.querySelector('.st-hero');
    let first = true, last = null, vh = 0, s = 0, sc = null, met = 0;
    const story = ft => { let x = 0; const step = (to, p) => { x += (to - x) * SC.clamp(p, 0, 1); }; gaps.forEach(g => { const r = g.getBoundingClientRect(), b = g.classList.contains('j-build'); step(+g.dataset.sea, b ? (vh * .9 - (r.top - ft)) / (r.height - vh * .25) : (vh * .74 - (r.top - ft)) / (r.height * .64)); }); if (end) step(4, (vh * 1.5 - (end.getBoundingClientRect().top - ft)) / (vh * 1.36)); return x; };
    LY.gallery(wi, dir);
    const nm = (wi.querySelector('.names') || wi).textContent.replace(/\s+/g, ' ').trim(), font = LY.fontOf(wi);
    load(font).then(() => { if (!stage.isConnected) return; sc = I3.create(stage, {
      theme: I3.theme(tpl), kind: kindOf(d), words: wordsOf(d, nm, font, latin), mirror: latin,
      skip: () => !!(frame || document).querySelector('.op:not(.gone)'),
      tick(S, now, v) {
        const ft = frame ? scroller.getBoundingClientRect().top : 0, t = ft - wi.getBoundingClientRect().top; vh = stage.clientHeight;
        const dy = last == null ? 0 : t - last, snap = first || rm || Math.abs(dy) > vh * 1.6, q = story(ft); first = false;
        s = snap ? q : SC.lerp(s, q, .1); if (Math.abs(s - q) < .0006) s = q; if (rm) s = Math.round(s);
        S.cam = setAt(S, s, v, dir); const k = s > 3.9 ? 2 : s > 1.97 && s < 2.1 ? 1 : 0; if (k && k !== met && !rm && !snap) S.joy(.9); met = k;
        if (dy && sc && sc.touch) sc.touch(); last = t;
      }
    }); });
    // a tap on the open stretches: the model flares and throws confetti
    [hero, end, ...gaps].forEach(e => e && e.addEventListener('click', ev => { if (!ev.target.closest('a,button') && sc && sc.state && !rm) sc.state.joy(1); }));
  }

  // ---------- the «projectfolder» opening ----------
  const OPEN_CSS = `.op-projectfolder .jgl{position:absolute;inset:0;background-position:center;background-size:cover}
  .op-projectfolder .jgl-n{position:absolute;inset:14% 0 auto;text-align:center;font-size:34px}.op-projectfolder.gl3 .jgl-n{width:1px;height:1px;overflow:hidden;clip-path:inset(50%);inset:0}
  .op-projectfolder>.to{top:7%}.op-projectfolder>.hint{bottom:8%}
  .op-projectfolder>.to,.op-projectfolder>.hint{width:max-content;max-width:84%;inset-inline:0;margin-inline:auto;padding:8px 22px;border-radius:6px;background:var(--pc);color:var(--pi)!important}
  @media(max-height:520px){.op-projectfolder>.to{top:3%}.op-projectfolder>.hint{bottom:3%}}`;
  const scene = (p, o) => ({
    wait: SC.RM() ? 50 : SC.supported() ? 4600 : 700,
    html: `<div class="jgl"></div><div class="jgl-n" style="color:${p.ink}">${o.nm}<small>${o.date || ''}</small></div>`,
    after(el) {
      if (!document.getElementById('waad-projectfolder-css')) { const s = document.createElement('style'); s.id = 'waad-projectfolder-css'; s.textContent = OPEN_CSS; document.head.appendChild(s); }
      const own = o.tpl && o.tpl.lux && o.tpl.lux.desk, tpl = own ? o.tpl : window.WaadTemplates.resolve(o.tpl && !o.tpl.dark ? 'injazivory' : 'injaz', [], null);
      el.style.setProperty('--pc', p.card); el.style.setProperty('--pi', p.ink);
      const host = el.querySelector('.jgl'), n0 = el.querySelector('.jgl-n .nm'), nm = (n0 ? n0.textContent : '').replace(/\s+/g, ' ').trim(), font = own ? tpl.f.s : 'El Messiri';
      if (!SC.supported()) { host.style.backgroundImage = `url(${poster(tpl)})`; return; } el.classList.add('gl3');
      let t0 = 0; load(font).then(() => { if (!host.isConnected) return; const wi = el.parentNode && el.parentNode.querySelector && el.parentNode.querySelector('.wi'), latin = !!wi && wi.dir === 'ltr', dir = latin ? -1 : 1;
        I3.create(host, { theme: I3.theme(tpl), kind: kindOf(o.data), words: wordsOf(o.data, nm, font, latin), mirror: latin, tick(S, now, v) {
          if (el.classList.contains('go') && !t0) t0 = now; const u = t0 ? (now - t0) * (el.pace || 1) / 1000 : 0, go = !SC.RM(), end = setAt(S, 0, v, dir);
          // the folder lies closed under the lamp, the cover turns, the lines climb out of the paper and the camera sits down at the desk
          const top = { x: -1.1 * dir, y: .1, z: 0, yaw: 0, pitch: 1.02, dist: Math.max(1.75 / (.3 * v.asp), 2.45 / .3), hv: .3, sx: 0, sy: 0 };
          S.open = go ? E(u, .1, 1.9) : 1; S.wire = go ? E(u, 1.3, 3.9) : 1; S.cam = mixp(top, end, go ? E(u, .7, 4.2) : 1); if (go && !u) { S.cam.yaw = .05 * Math.sin(now / 2400); S.cam.pitch += .03 * Math.sin(now / 3100); }
          if (u > 2 && !S.was) { S.was = 1; S.joy(1.1); }
        } }); });
    }
  });

  window.WaadInjaz = { base, patch, mount, ensureCss, vars, poster, scene };
})();
