window.TABLE_SIZES=[["rose-wine",640,640],["rose-blush",560,560],["sprig-rose",340,510],["sprig-night",380,570],["petal-1",96,96],["petal-2",96,96],["petal-3",96,96],["rings",220,176],["env-rose-back",720,954],["env-rose-front",720,954],["env-night-back",700,927],["env-night-front",700,927],["env-plain-back",380,503],["env-plain-front",380,503],["card-rose",420,549],["card-night",420,549],["seal-rose",240,240],["seal-night",240,240],["ribbon-rose",400,1160],["ribbon-night",400,1160],["lantern",580,801],["crescent",300,300],["dates",440,440],["sheet-rose",600,600],["sheet-night",600,600],["tag-rose",460,770],["bow-rose",620,620],["bow-night",620,620],["face-rose",760,566],["face-night",760,566],["tag-night",460,770],["pen-rose",150,622],["pen-night",150,622],["tray",600,600],["candle",280,280],["cone",200,444],["cookies",460,460],["coins",380,286],["lantern-eid",540,746],["sprig-eid",380,570],["cloud",520,347],["cloud-pink",380,297],["balloon",360,620],["rattle",280,437],["feather",96,103],["cap",500,500],["ruler",150,618],["pencil",140,603],["roll",560,493],["env-henna-back",640,847],["env-henna-front",640,847],["face-henna",700,521],["ribbon-henna",360,1044],["bow-henna",560,560],["tag-henna",460,771],["seal-henna",240,240],["env-eid-back",640,847],["env-eid-front",640,847],["face-eid",700,521],["ribbon-eid",360,1044],["bow-eid",560,560],["tag-eid",460,771],["seal-eid",240,240],["env-cloud-back",640,847],["env-cloud-front",640,847],["face-cloud",700,521],["ribbon-cloud",360,1044],["bow-cloud",560,560],["tag-cloud",460,771],["seal-cloud",240,240],["env-plan-back",640,847],["env-plan-front",640,847],["face-plan",700,521],["ribbon-plan",360,1044],["bow-plan",560,560],["tag-plan",460,771],["seal-plan",240,240]];

;
/* أغراض كل ثيم وأماكنها، ومقاسات صورها. غرض جديد يضاف هنا وفي sizes.js فقط. */
(function () {
  'use strict';
  const W = window.TW = window.TW || {};
  if (W.live === undefined) W.live = '';
  // x وy مركز الغرض بالمئة من المسرح، w عرضه، r دورانه، d عمقه (كم يتحرك مع الإصبع)، z ترتيبه، fx/fy من أين يهبط
  W.THEMES = {
    rose: { name: 'ورد', sw: ['#8E2A3A', '#E9B7AE'], occ: 'wedding', w1: 'rose-wine', fall: { img: ['petal-1', 'petal-2', 'petal-3'] }, bar: '#F1E4D4', h: 'دعوة عرسكم تُفتح', b: 'مثل ظرف حقيقي', lead: 'اختاروا التصميم، واكتبوا الأسماء، وأرسلوا لكل ضيف رابطاً باسمه.',
      env: ['env-rose-back', 'env-rose-front', 'card-rose'], cards: ['<small>نرجو تأكيد الحضور</small><strong>قبل 1 أيار</strong>', '<strong>لين</strong><span>و</span><strong>كريم</strong>'], seal: 'seal-rose', ribbon: 'ribbon-rose', shows: ['itr', 'rawda', 'taous'],
      set: [['sprig-rose', 95, 34, 50, 20, 16, 3, 90, -40, [90, 26, 40]], ['rose-blush', 95, 87, 51, 12, 30, 9, 120, 40, [86, 90, 44]], ['rose-wine', 11, 88, 60, -8, 38, 9, -140, 60, [17, 88, 50]], ['rings', 64, 101, 28, 10, 46, 10, 0, 80, [56, 101, 24]]] },
    night: { name: 'ليل', sw: ['#26306A', '#F5D08A'], occ: 'ramadan', w1: 'lantern', glow: 'shade-night', sy: 20, bar: '#1B2350', h: 'ليالي رمضان', b: 'تبدأ بدعوة', lead: 'اجمعوا الأحباب على الإفطار أو السحور، واعرفوا من سيحضر قبل المغرب.',
      env: ['env-night-back', 'env-night-front', 'card-night'], cards: ['<small>نرجو تأكيد الحضور</small><strong>قبل الإفطار</strong>', '<strong>إفطار</strong><strong>العائلة</strong>'], seal: 'seal-night', ribbon: 'ribbon-night', shows: ['hilal', 'moonbosphorus', 'qurtuba'],
      set: [['sprig-night', 95, 34, 50, 18, 16, 3, 90, -40, [90, 27, 40]], ['crescent', 27, 10, 33, -14, 26, 7, -40, -120, [30, 9, 25]], ['dates', 93, 89, 46, 0, 30, 9, 120, 40, [86, 92, 40]], ['lantern', 9, 78, 66, -14, 38, 9, -160, 40, [15, 80, 56]]] }
  };
  // بقية الصفحة: وجه الظرف، والورقة، وبطاقة السعر، والعقدة، والقلم. msg ما يصل الضيف، log دفتر الحضور (أمثلة)
  const REST = k => ({ face: 'face-' + k, sheet: 'sheet-' + k, tag: 'tag-' + k, bow: 'bow-' + k, pen: 'pen-' + k, inv: ['w-' + k + '-0', 'w-' + k + '-1'] });
  Object.assign(W.THEMES.rose, REST('rose'), { from: 'لين وكريم', msg: 'يسعدنا أن تكونوا معنا. هذه دعوتكم:', link: 'دعوة زفاف لين وكريم', log: [['بيت الحدّاد', 5], ['خالتي رنا', 2], ['سامر', 0]], prop: ['rose-blush', 'rings'], names: [['لين', 'اسم العروس'], ['كريم', 'اسم العريس']] });
  Object.assign(W.THEMES.night, REST('night'), { from: 'عائلة الخطيب', msg: 'نفطر معاً هذا الأربعاء. هذه دعوتكم:', link: 'إفطار العائلة، 17 شباط', log: [['بيت الحدّاد', 5], ['خالتي رنا', 2], ['سامر', 0]], prop: ['dates', 'crescent'], names: [['إفطار العائلة', 'اسم الدعوة']] });
  // ثيمات بورق فاتح تشترك في البطاقة والورقة والقلم
  const LIGHT = { sheet: 'sheet-rose', pen: 'pen-rose' }, made = (k, o) => Object.assign(REST(k), LIGHT, { env: ['env-' + k + '-back', 'env-' + k + '-front', 'card-rose'], seal: 'seal-' + k, ribbon: 'ribbon-' + k }, o);
  W.THEMES.henna = made('henna', { name: 'حنّة', sw: ['#7A2F22', '#1F5A44'], occ: 'henna', w1: 'tray', fall: { img: ['petal-1'] }, bar: '#4A111C', h: 'ليلة الحنّة', b: 'على ضوء الشموع', lead: 'اجمعوا الأحباب على الأهازيج والنقش، وأرسلوا لكل ضيف رابطاً باسمه.',
    cards: ['<small>نرجو تأكيد الحضور</small><strong>قبل الخميس</strong>', '<strong>حنّة</strong><strong>لين</strong>'], shows: ['hareerwine', 'qurtubawine', 'sura'], prop: ['tray', 'candle'],
    set: [['sprig-rose', 95, 34, 50, 20, 16, 3, 90, -40, [90, 26, 40]], ['candle', 25, 9, 34, 0, 26, 7, -40, -120, [27, 9, 28]], ['cone', 92, 88, 30, 38, 30, 9, 120, 40, [88, 91, 27]], ['tray', 10, 84, 68, 0, 38, 9, -160, 40, [15, 84, 58]]],
    from: 'أهل لين', msg: 'نحتفل بحنّة لين ونريدكم معنا. هذه دعوتكم:', link: 'ليلة حنّة لين', log: W.THEMES.rose.log, names: W.THEMES.rose.names });
  W.THEMES.eid = made('eid', { name: 'عيد', sw: ['#4F9072', '#F0A56A'], occ: 'eid', w1: 'cookies', fall: { col: ['#E98B4E', '#5FA183', '#F3D9A4', '#C9552A'] }, bar: '#D5EAD8', h: 'كعك العيد جاهز', b: 'وأنتم مدعوون', lead: 'ادعوا العائلة إلى غداء العيد، واعرفوا كم صحناً تضعون على المائدة.',
    cards: ['<small>نرجو تأكيد الحضور</small><strong>قبل العيد</strong>', '<strong>عيدكم</strong><strong>مبارك</strong>'], shows: ['qurtubagreen', 'jasmine', 'andalus'], prop: ['cookies', 'coins'],
    set: [['sprig-eid', 95, 34, 50, 18, 16, 3, 90, -40, [90, 27, 40]], ['coins', 66, 100, 38, -8, 46, 10, 0, 80, [60, 100, 32]], ['cookies', 94, 86, 48, 0, 30, 9, 120, 40, [87, 89, 41]], ['lantern-eid', 9, 78, 66, -14, 38, 9, -160, 40, [15, 80, 56]]],
    from: 'عائلة الخطيب', msg: 'العيد أحلى بكم. هذه دعوتكم:', link: 'لمّة العيد، 9 آذار', log: W.THEMES.rose.log, names: [['لمّة العيد', 'اسم الدعوة']] });
  W.THEMES.cloud = made('cloud', { name: 'غيمة', sw: ['#7FB4D6', '#F3C4C6'], occ: 'baby', w1: 'balloon', fall: { img: ['feather'] }, bar: '#D3E7F3', h: 'في بيتنا خبر صغير', b: 'تعالوا نفرح به', lead: 'للمولود الجديد، أو لكشف السر: بنت أم ولد؟ وترسلون لكل ضيف رابطاً باسمه.',
    cards: ['<small>نرجو تأكيد الحضور</small><strong>قبل الجمعة</strong>', '<strong>بنت</strong><span>أم</span><strong>ولد؟</strong>'], shows: ['sirr', 'butterfly', 'doves'], prop: ['cloud', 'rattle'],
    set: [['cloud', 93, 28, 62, 0, 14, 3, 90, -40, [86, 24, 52]], ['cloud-pink', 93, 90, 50, 0, 34, 9, 120, 40, [86, 92, 44]], ['balloon', 9, 74, 44, -12, 44, 9, -160, 40, [13, 78, 38]], ['rattle', 60, 101, 24, 62, 46, 10, 0, 80, [55, 101, 21]]],
    from: 'لين وكريم', msg: 'عندنا سر صغير ونريدكم معنا. هذه دعوتكم:', link: 'بنت أم ولد؟', log: W.THEMES.rose.log, names: [['جود', 'اسم المولود']] });
  W.THEMES.plan = made('plan', { name: 'مخطط', sw: ['#1D4E8C', '#E3B45A'], occ: 'graduation', w1: 'cap', fall: { col: ['#1D4E8C', '#D9A441', '#FFFFFF', '#6F9BD1'] }, bar: '#DAE3EF', h: 'سهر سنين', b: 'يستحق جمهوراً', lead: 'ادعوا من ساندكم إلى المناقشة أو حفل التخرّج، واعرفوا كم مقعداً تحجزون.',
    cards: ['<small>نرجو تأكيد الحضور</small><strong>قبل الأحد</strong>', '<strong>مناقشة</strong><strong>آية</strong>'], shows: ['mukhattat', 'injaz', 'night'], prop: ['cap', 'pencil'],
    set: [['roll', 90, 30, 66, 14, 14, 3, 90, -40, [84, 26, 54]], ['pencil', 30, 6, 13, 62, 30, 7, -40, -120, [30, 6, 11]], ['ruler', 97, 78, 19, -16, 32, 9, 120, 40, [95, 82, 16]], ['cap', 11, 85, 62, -6, 42, 9, -160, 40, [17, 86, 52]]],
    from: 'آية الخطيب', msg: 'يسعدني حضوركم مناقشة مشروعي. هذه دعوتكم:', link: 'مناقشة مشروع التخرّج', log: W.THEMES.rose.log, names: [['آية الخطيب', 'اسم الخرّيج أو الخرّيجة']] });
  const src = W.src = n => 'img/t/' + n + '.webp';
  W.url = n => `url(${new URL(src(n), document.baseURI)})`; // عنوان كامل: المتغير يُقرأ من ملف CSS الذي يستعمله
  const SIZE = {}; (window.TABLE_SIZES || []).forEach(([n, w, h]) => { SIZE[n] = [w, h]; });
  const im = W.im = (n, eager) => { const s = SIZE[n] || [1, 1]; return `<img src="${src(n)}" width="${s[0]}" height="${s[1]}" alt="" decoding="async"${eager ? ' fetchpriority="high"' : ''}>`; };
})();

;
/* يلبس صفحات الطلب والتخصيص ولوحة المضيف شكل الطاولة. لا يلمس منطقها:
   يضع الصنف tawla-p على body، ويبدّل الثيم مؤقتاً مع المناسبة، ويملأ الاسمين اللذين كتبهما الزائر في الرئيسية.
   يحتاج objects.js قبله. */
(function () {
  'use strict';
  const W = window.TW, root = document.documentElement, app = document.getElementById('app'), $ = s => document.querySelector(s);
  const HERE = /^#\/(order|customize|h)([/?]|$)/, OCC = { wedding: 'rose', engagement: 'rose', katb: 'rose', ramadan: 'night', eid: 'eid', henna: 'henna', baby: 'cloud', reveal: 'cloud', graduation: 'plan', project: 'plan' };
  const mine = () => { let t; try { t = localStorage.getItem('table-theme'); } catch (e) { /* التصفح الخاص */ } return W.THEMES[t] ? t : 'rose'; };
  const dec = document.createElement('div'); dec.className = 'tawla-dec'; dec.setAttribute('aria-hidden', 'true'); document.body.prepend(dec);
  let shown = '';
  function dress(k) {
    const t = W.THEMES[k] || W.THEMES[mine()], id = W.THEMES[k] ? k : mine(); root.dataset.theme = id; if (shown === id) return; shown = id;
    const url = W.url; root.style.setProperty('--tawla-sheet', url(t.sheet)); root.style.setProperty('--tawla-seal', url(t.seal));
    dec.innerHTML = [t.set[0][0], t.w1].map(n => `<img src="${W.src(n)}" alt="" decoding="async" loading="lazy">`).join('');
  }
  // أزرار المناسبة في الخطوة الأولى وحدها، فنتذكرها بقية الخطوات
  let last = ''; const occ = () => { const s = $('#oO'), c = $('.cz-chip.on[data-occ]'); if (s) last = s.value; else if (c) last = c.dataset.occ; return last; };

  // الاسمان من ختام الرئيسية: يحلّان محل المثال فقط، ولا يلمسان ما كتبه الزائر أو مسودته
  let filled = false;
  function names() {
    if (filled) return; let n; try { n = JSON.parse(sessionStorage.getItem('tw-names')); } catch (e) { /* لا أسماء */ } if (!n || !n[0]) return;
    const put = (i, v) => { i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); };
    const o = $('#oN'), b = $('#z_bride'), g = $('#z_groom');
    if (o) { filled = true; if (!o.value) put(o, n.slice(0, 2).join(' و ')); }
    else if (b && g && n[1]) { filled = true; if (b.value === 'لين' && g.value === 'كريم') { put(b, n[0]); put($('#z_groom'), n[1]); } }
  }
  // رأس واحد في كل الصفحات: القوالب، الأسعار، الأسئلة، وزر الأجواء. app.js يبقى كما هو
  let hand = '', from = '';
  const dot = k => `<i style="--s1:${W.THEMES[k].sw[0]};--s2:${W.THEMES[k].sw[1]}"></i>`, late = W.preview ? [] : W.late || ['eid'];
  function head() {
    const nav = $('.nav .wrap'); if (!nav) return; let m = $('.tawla-mood');
    if (!m) {
      nav.querySelectorAll('nav a').forEach(a => { const h = a.getAttribute('href'); if (h === '#/#features') a.remove(); else if (h === '#/#pricing') a.href = '#tawla-pricing'; else if (h === '#/#faq') a.href = '#tawla-faqs'; });
      const cta = nav.querySelector('.btn.pri'), list = nav.querySelector('nav'); if (cta && list) { const a = document.createElement('a'); a.href = cta.getAttribute('href'); a.textContent = cta.textContent; a.className = 'tawla-only'; list.append(a); }
      m = document.createElement('div'); m.className = 'tawla-mood'; m.innerHTML = `<button type="button" data-pm aria-haspopup="true" aria-expanded="false" aria-label="أجواء الموقع"></button><div class="tawla-ml" role="radiogroup" aria-label="أجواء الموقع">${Object.keys(W.THEMES).filter(k => !late.includes(k)).map(k => `<button type="button" role="radio" data-pt="${k}">${dot(k)}<span>${W.THEMES[k].name}</span></button>`).join('')}</div>`;
      if (cta) cta.before(m); else nav.append(m);
    }
    const id = root.dataset.theme, b = m.firstChild; if (b.dataset.k !== id) { b.dataset.k = id; b.innerHTML = dot(id) + `<span>${W.THEMES[id].name}</span>`; m.querySelectorAll('[data-pt]').forEach(x => { const on = x.dataset.pt === id; x.setAttribute('aria-checked', on); x.tabIndex = on ? 0 : -1; }); }
  }
  const menu = on => { const l = $('.tawla-ml'); if (!l) return; l.classList.toggle('tawla-op', on); $('[data-pm]').setAttribute('aria-expanded', on); if (on) l.querySelector('[aria-checked=true]').focus(); };
  document.addEventListener('click', e => {
    if (e.target.closest('[data-pm]')) return menu(!$('.tawla-ml').classList.contains('tawla-op')); const b = e.target.closest('[data-pt]'); if (!b) return menu(false);
    hand = b.dataset.pt; try { localStorage.setItem('table-theme', hand); } catch (x) { /* التصفح الخاص */ } menu(false); $('[data-pm]').focus();
  });
  document.addEventListener('keydown', e => { const l = $('.tawla-ml.tawla-op'); if (!l) return; if (e.key === 'Escape') { menu(false); $('[data-pm]').focus(); } if (/^Arrow/.test(e.key) && e.target.matches('[data-pt]')) { e.preventDefault(); const a = [...l.children]; a[(a.indexOf(e.target) + (/Left|Down/.test(e.key) ? 1 : -1) + a.length) % a.length].focus(); } });

  let tick = 0;
  function sync() { tick = 0; const on = HERE.test(location.hash); document.body.classList.toggle('tawla-p', on); if (!on) return; const o = occ(); if (o !== from) { if (from) hand = ''; from = o; } dress(hand || OCC[o]); names(); head(); }
  const soon = () => { if (!tick) tick = requestAnimationFrame(sync); };
  addEventListener('hashchange', () => { filled = false; last = hand = from = ''; soon(); }); document.addEventListener('change', soon); document.addEventListener('click', soon);
  new MutationObserver(soon).observe(app || document.body, { childList: true }); sync();
})();

;