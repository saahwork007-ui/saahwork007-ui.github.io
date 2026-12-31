/* Waad core: all data rules in one place.
   Runs in the browser (demo mode, data in localStorage) and in Node (server.js, data in data/db.json).
   Every operation takes the whole db object, changes it in place and returns plain JSON. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.WaadCore = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const uid = (n = 10) => {
    const a = 'abcdefghijkmnpqrstuvwxyz23456789'; let s = '';
    for (let i = 0; i < n; i++) s += a[Math.floor(Math.random() * a.length)];
    return s;
  };
  const now = () => new Date().toISOString();
  const clip = (v, n) => String(v == null ? '' : v).slice(0, n);
  const clone = o => JSON.parse(JSON.stringify(o));
  const err = (code, msg) => { const e = new Error(msg); e.code = code; throw e; };

  // ---------- default content of a new invitation ----------
  function blankInvite(template) {
    return {
      template: template || 'garden',
      occasion: 'wedding',
      lang: 'ar',
      bride: 'لين', groom: 'كريم',
      hosts: 'تتشرف عائلتا الحسيني والخطيب',
      intro: 'بدعوتكم لمشاركتنا فرحتنا بحفل زفاف',
      welcome: 'لا تكتمل فرحتنا إلا بوجودكم. يسعدنا أن تشاركونا أجمل أيام عمرنا.',
      verse: 'وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا',
      showVerse: true,
      events: [
        { id: 'e1', name: 'حفل الزفاف', date: '2027-05-14', time: '19:30', venue: 'قاعة الزيزفون', address: 'عمّان، شارع الملكة رانيا', map: 'https://www.google.com/maps/search/?api=1&query=Amman', rsvp: true }
      ],
      schedule: [
        { time: '19:30', text: 'استقبال الضيوف' },
        { time: '20:30', text: 'زفّة العروسين' },
        { time: '21:30', text: 'العشاء' },
        { time: '23:00', text: 'قالب الحلوى والختام' }
      ],
      dress: { text: 'رسمي. يسعدنا إذا كانت ألوانكم من ألوان الحفل.', colors: ['#E9DCC7', '#C9A56A', '#6E7F5E'] },
      questions: [
        { id: 'q1', label: 'هل عندكم أي حساسية من طعام معيّن؟', type: 'text' }
      ],
      contact: { name: 'منسقة الحفل: سلمى', phone: '+962 7 9000 0000' },
      // short answers guests often ask before the day
      faq: [
        { q: 'هل الأطفال مدعوون؟', a: 'نحبّ أطفالكم كثيراً، وهذه الليلة خصّصناها للكبار.' },
        { q: 'وين نصفّ السيارة؟', a: 'في موقف القاعة، وفي خدمة صفّ سيارات عند المدخل.' },
        { q: 'متى نوصل؟', a: 'يسعدنا وصولكم قبل الموعد بربع ساعة.' }
      ],
      rsvpDeadline: '2027-05-01',
      maxSeats: 6,
      music: '',
      photos: [],
      pin: '',
      wishesOn: true,
      showFlora: true,
      closing: 'بانتظاركم لنصنع معاً ذكرى لا تُنسى',
      overrides: {}      // colours / fonts / effects chosen in the builder
    };
  }

  // ---------- occasions: each one has its own wording, programme and (for graduation / newborn) a single name ----------
  const OCC = {
    wedding: { label: 'زفاف', word: 'حفل زفاف', pair: true, to: 'للعروسين', who: 'العروسان' },
    engagement: { label: 'خطوبة', word: 'حفل خطوبة', pair: true, to: 'للخطيبين', who: 'الخطيبان', intro: 'بدعوتكم لمشاركتنا فرحتنا بحفل خطوبة', headline: 'ندعوكم لحضور حفل خطوبتنا', event: 'حفل الخطوبة',
      schedule: [['19:00', 'استقبال الضيوف'], ['19:45', 'دخول الخطيبين'], ['20:15', 'لبس الخواتم'], ['21:00', 'العشاء والحلوى']], closing: 'بحضوركم تكتمل فرحتنا' },
    katb: { label: 'كتب كتاب', word: 'عقد قران', pair: true, to: 'للعروسين', who: 'العروسان', intro: 'بدعوتكم لحضور عقد قران', headline: 'ندعوكم لحضور عقد قراننا', event: 'كتب الكتاب',
      schedule: [['17:30', 'استقبال الضيوف'], ['18:00', 'عقد القران'], ['18:30', 'التهاني والضيافة']], closing: 'على بركة الله، وبانتظار دعواتكم' },
    henna: { label: 'حنّة', word: 'ليلة حنّة', pair: true, to: 'للعروسين', who: 'العروسان', intro: 'بدعوتكم لمشاركتنا فرحتنا بليلة الحنّة', headline: 'ندعوكم لليلة حنّتنا', event: 'ليلة الحنّة',
      schedule: [['19:00', 'الاستقبال'], ['19:30', 'الزفّة والأهازيج'], ['20:30', 'نقش الحنّة'], ['21:30', 'العشاء']], dress: 'لباس تراثي أو سهرة بألوان الحنّة.', closing: 'ليلة حنّة تحلى بوجودكم' },
    graduation: { label: 'تخرّج', word: 'حفل تخرّج', pair: false, to: 'لأصحاب الفرحة', who: 'أصحاب الفرحة', name: 'سارة', hosts: 'تتشرف عائلة الخطيب', intro: 'بدعوتكم لمشاركتنا فرحة تخرّج ابنتنا', headline: 'ندعوكم لحفل تخرّجي', event: 'حفل التخرّج', welcome: 'لا تكتمل فرحتي إلا بوجودكم، فأنتم جزء من هذا النجاح.',
      verse: 'وَقُل رَّبِّ زِدْنِي عِلْمًا', schedule: [['18:00', 'الاستقبال'], ['18:30', 'كلمة الخرّيجة'], ['19:00', 'قصّ الكيك'], ['19:30', 'العشاء']], dress: 'لباس أنيق مريح.', closing: 'شكراً لأنكم كنتم جزءاً من الطريق' },
    project: { label: 'مناقشة مشروع', word: 'مناقشة مشروع تخرّج', pair: false, to: 'لفريق المشروع', who: 'فريق المشروع', name: 'آية الخطيب', hosts: 'يتشرّف فريق المشروع', intro: 'بدعوتكم لحضور مناقشة مشروع التخرّج', headline: 'ندعوكم لمناقشة مشروع التخرّج', event: 'مناقشة المشروع', welcome: 'سنوات من السهر والمسودات تصل إلى منصة المناقشة، وحضوركم جزء من هذا الإنجاز.',
      verse: 'وَقُل رَّبِّ زِدْنِي عِلْمًا', schedule: [['11:00', 'استقبال الحضور'], ['11:15', 'عرض المشروع'], ['11:45', 'أسئلة اللجنة'], ['12:30', 'إعلان النتيجة والتهاني']], dress: 'لباس رسمي.', closing: 'حضوركم أجمل ختام لسنوات الدراسة',
      place: { time: '11:00', venue: 'مدرّج الكلية', address: 'الحرم الجامعي، عمّان' }, contact: { name: 'آية الخطيب', phone: '+962 7 9000 0000' }, questions: [],
      faq: [{ q: 'كيف نصل إلى المدرّج؟', a: 'في الطابق الأول من مبنى الكلية، ولوحات الإرشاد تبدأ من البوابة الرئيسية.' }, { q: 'كم تستغرق المناقشة؟', a: 'حوالي ساعة ونصف، وبعدها نلتقط الصور معاً.' }] },
    baby: { label: 'مولود', word: 'استقبال مولود', pair: false, to: 'لأصحاب الفرحة', who: 'أصحاب الفرحة', name: 'جود', hosts: 'يتشرف كريم ولين', intro: 'بدعوتكم لمشاركتنا فرحتنا بقدوم مولودتنا', headline: 'أهلاً بالصغيرة', event: 'حفل استقبال المولودة', welcome: 'وصلت فرحتنا الصغيرة، ولا تكتمل إلا بوجودكم ودعواتكم.',
      verse: 'الْمَالُ وَالْبَنُونَ زِينَةُ الْحَيَاةِ الدُّنْيَا', schedule: [['17:00', 'الاستقبال'], ['17:30', 'توزيع السّبوع والحلوى'], ['18:30', 'العشاء']], dress: 'لباس مريح بألوان ناعمة.', closing: 'دعواتكم لجود بالصحة والسعادة' },
    // an iftar or suhoor in Ramadan: one family invites; no verses, and the host types the time of the meal
    ramadan: { label: 'رمضان', word: 'دعوة إفطار', pair: false, to: 'لأصحاب الدعوة', who: 'أصحاب الدعوة', name: 'عائلة الخطيب', hosts: 'يسعدنا أن تشاركونا', intro: 'بدعوتكم إلى مائدة الإفطار في رمضان', headline: 'رمضان كريم', event: 'إفطار رمضان', welcome: 'أجمل ما في رمضان أن نجتمع على مائدة واحدة. مكانكم بيننا محفوظ.', verse: '', schedule: [['17:45', 'استقبال الضيوف'], ['18:25', 'أذان المغرب والإفطار'], ['19:10', 'القهوة والقطايف'], ['19:50', 'صلاة العشاء والتراويح']], dress: 'لباس محتشم ومريح.', colors: ['#1B2A4A', '#C9A56A', '#F3E6CF'], closing: 'بحضوركم تعمر مائدتنا', contact: { name: 'سلمى', phone: '+962 7 9000 0000' },
      // the sample evening: the date is inside Ramadan 1448, the time is the sunset of that day in Amman
      place: { date: '2027-02-17', time: '18:25', venue: 'بيت العائلة', address: 'عمّان، جبل اللويبدة' }, faq: [{ q: 'متى الحضور؟', a: 'قبل أذان المغرب بنحو نصف ساعة.' }, { q: 'هل الأطفال مدعوون؟', a: 'طبعاً، رمضان أحلى معهم.' }, { q: 'هل يوجد مكان للصلاة؟', a: 'نعم، نصلي المغرب جماعة، والمصلّى جاهز للنساء والرجال.' }],
      // a design made for the last meal before dawn says so itself
      byTemplate: { hilalsahar: { word: 'دعوة سحور', intro: 'بدعوتكم إلى مائدة السحور في رمضان', event: 'سحور رمضان', welcome: 'ليلة هادئة ومائدة خفيفة ورفقة نحبها. مكانكم بيننا محفوظ.', schedule: [['02:30', 'استقبال الضيوف'], ['03:00', 'جلسة وأحاديث'], ['03:30', 'السحور'], ['05:55', 'أذان الفجر']], closing: 'تقبّل الله صيامكم، وننتظركم على السحور', place: { date: '2027-02-17', time: '03:30', venue: 'بيت العائلة', address: 'عمّان، جبل اللويبدة' }, faq: [{ q: 'متى الحضور؟', a: 'قبل السحور بساعة، حتى نجلس معاً.' }, { q: 'هل الأطفال مدعوون؟', a: 'طبعاً، رمضان أحلى معهم.' }, { q: 'هل يوجد مكان للصلاة؟', a: 'نعم، نصلي الفجر جماعة، والمصلّى جاهز للنساء والرجال.' }] } } },
    eid: { label: 'عيد', word: 'لمّة عيد', pair: false, to: 'لأهل البيت', who: 'أهل البيت', name: 'عائلة الخطيب', hosts: 'كل عام وأنتم بخير', intro: 'والعيد يكمل بلمّتكم في بيتنا', headline: 'عيدكم مبارك', event: 'لمّة العيد', welcome: 'القهوة على النار والمعمول جاهز، والأولاد ينتظرون العيدية. لا ينقصنا إلا أنتم.', verse: '', schedule: [['11:00', 'استقبال المهنئين'], ['11:30', 'القهوة والمعمول'], ['12:30', 'العيدية وألعاب الأطفال'], ['13:30', 'غداء العيد']], dress: 'ثياب العيد، والأطفال نجوم اليوم.', colors: ['#F7D58C', '#B0361F', '#17404A'], closing: 'عيدكم مبارك، وبيتنا مفتوح لكم', contact: { name: 'أم سامر', phone: '+962 7 9000 0000' },
      // 1 Shawwal 1448 in the Umm al-Qura calendar, the one the page prints; the sighting decides
      place: { date: '2027-03-09', time: '11:00', venue: 'بيت العائلة', address: 'عمّان، عبدون' }, questions: [{ id: 'kids', label: 'كم طفلاً معكم؟ نجهّز لهم العيدية.', type: 'text' }], faq: [{ q: 'هل الأطفال مدعوون؟', a: 'العيد عيدهم، والعيدية بانتظارهم.' }, { q: 'هل يمكن أن نمرّ ونسلّم فقط؟', a: 'أهلاً بكم في أي وقت من الموعد، ولو لفنجان قهوة.' }, { q: 'وإن تغيّر يوم العيد؟', a: 'نعدّل الموعد هنا في الرابط نفسه بعد ثبوت الهلال.' }] },
    // the names are the parents'. The answer is not stored anywhere until they announce it (hostReveal)
    reveal: { label: 'تحديد جنس المولود', word: 'حفل تحديد جنس مولود', pair: true, to: 'للوالدين', who: 'الوالدان', hosts: 'يتشرف لين وكريم', intro: 'بدعوتكم لمشاركتنا لحظة كشف السر', headline: 'بنت أم ولد؟', event: 'حفل كشف السر', welcome: 'في بيتنا سر صغير ينتظر لحظته. خمّنوا معنا، وكونوا أول من يعرف.',
      verse: 'يَهَبُ لِمَن يَشَاءُ إِنَاثًا وَيَهَبُ لِمَن يَشَاءُ الذُّكُورَ', schedule: [['17:30', 'استقبال الضيوف'], ['18:00', 'جولة التوقعات'], ['18:30', 'كشف السر'], ['19:00', 'الحلوى والعشاء']], dress: 'البسوا لون توقّعكم: وردي أو أزرق.', colors: ['#F2A7BC', '#FFFFFF', '#9CC4EA'], closing: 'السر يكبر كل يوم، وموعدنا يوم نكشفه معاً',
      place: { time: '17:30', venue: 'بيت العائلة', address: 'عمّان، عبدون' }, questions: [{ id: 'guess', label: 'برأيكم، بنت أم ولد؟', type: 'choice', options: ['بنت', 'ولد'] }],
      faq: [{ q: 'هل الأطفال مدعوون؟', a: 'طبعاً، ولهم رأي في التوقعات أيضاً.' }, { q: 'متى يُكشف السر؟', a: 'بعد ساعة من الاستقبال، فلا تتأخروا.' }, { q: 'ماذا نهدي؟', a: 'وجودكم ودعاؤكم أجمل هدية.' }] }
  };
  // a parent has announced it: the same invitation becomes the announcement
  const REVEALS = { girl: { word: 'بنت', headline: 'إنها بنت!', en: 'It\u2019s a girl!', closing: 'الحمد لله على نعمته. ننتظر بنتنا، وننتظركم معها', enClosing: 'Thank God for this gift. We are waiting for our girl, and for you' }, boy: { word: 'ولد', headline: 'إنه ولد!', en: 'It\u2019s a boy!', closing: 'الحمد لله على نعمته. ننتظر ولدنا، وننتظركم معه', enClosing: 'Thank God for this gift. We are waiting for our boy, and for you' } };
  function announce(d) {
    const r = d && d.occasion === 'reveal' && Object.prototype.hasOwnProperty.call(REVEALS, d.reveal) ? REVEALS[d.reveal] : null; if (!r) { if (d) delete d.reveal; return d; }
    d.headline = r.headline; if (!d.closing || d.closing === OCC.reveal.closing) d.closing = r.closing; if (d.en) { d.en.headline = r.en; d.en.closing = r.enClosing; }
    d.questions = (d.questions || []).filter(q => q.id !== 'guess'); return d;
  }
  // how the guests guess: one voice for each reply
  function votes(inv) { const o = { girl: 0, boy: 0 }; inv.rsvps.forEach(r => { const a = (r.answers || {}).guess; if (a === REVEALS.girl.word) o.girl++; else if (a === REVEALS.boy.word) o.boy++; }); return o; }
  // a question of the reply form: free text, or a choice between two or more words (kept in Arabic, whatever the language of the page)
  const isChoice = q => q && q.type === 'choice' && Array.isArray(q.options) && q.options.length > 1;
  function askHtml(q, esc) {
    const id = esc(q.id); if (!isChoice(q)) return `<label for="wiQ_${id}">${esc(q.label)}</label><input id="wiQ_${id}" data-q="${id}" autocomplete="off">`;
    return `<label id="wiQ_${id}">${esc(q.label)}</label><div class="seg choice" role="group" aria-labelledby="wiQ_${id}" data-q="${id}" data-choice>${q.options.map(o => `<button type="button" data-v="${esc(o)}" aria-pressed="false">${esc(o)}</button>`).join('')}</div>`;
  }
  // the field of study decides which 3D model stands on the desk; each one comes with a sample project
  const MAJORS = {
    arch: { label: 'عمارة وهندسة مدنية', title: 'مبنى يتنفّس: واجهات ذكية توفّر الطاقة', uni: 'كلية العمارة والتصميم', summary: 'مبنى تتحرّك واجهاته مع الشمس، فيدخله الضوء وتبقى الحرارة خارجه، ويستهلك طاقة أقل.' },
    code: { label: 'برمجة وذكاء اصطناعي', title: 'مرشد: مساعد ذكي لطلاب الجامعة', uni: 'كلية تكنولوجيا المعلومات', summary: 'تطبيق يجيب عن أسئلة الطالب اليومية، ويرتّب جدوله، ويذكّره بمواعيده قبل أن تفوته.' },
    mech: { label: 'ميكانيك وروبوت', title: 'يد ثالثة: ذراع آلية للورش الصغيرة', uni: 'كلية الهندسة', summary: 'ذراع آلية خفيفة تحمل القطع وتثبّتها، فيعمل الحرفي بأمان وبكلتا يديه.' },
    med: { label: 'طب وعلوم صحية', title: 'نبض: كشف مبكر لاضطراب القلب', uni: 'كلية الطب', summary: 'جهاز صغير يقرأ نبض المريض في بيته، وينبّه الطبيب عندما يتغيّر الإيقاع.' },
    gen: { label: 'تخصّص آخر', title: 'فكرة تكبر: مشروع يخدم حيّنا', uni: 'كلية الأعمال', summary: 'مشروع صغير بدأ بسؤال من أهل الحي، وانتهى بخطة عمل جاهزة للتنفيذ.' }
  };
  const PFIELDS = { title: 160, uni: 100, summary: 600, team: 600, supervisor: 100, committee: 600, idea: 200, research: 200, build: 200, result: 200 };
  const sampleProject = m => { const x = MAJORS[m] ? m : 'arch', q = MAJORS[x]; return { major: x, title: q.title, uni: q.uni, summary: q.summary, team: 'آية الخطيب\nعمر حدّاد\nليان منصور', supervisor: 'د. سامر النجار', committee: 'أ. د. هالة الزعبي\nد. فادي عيسى', idea: 'سؤال بسيط كتبناه على ورقة.', research: 'مراجع ومقابلات وتجارب لم تنجح كلها.', build: 'ليالٍ طويلة حتى وقف النموذج على قدميه.', result: 'نتيجة نفخر بعرضها أمامكم.' }; };
  // another field of study: texts still showing a sample follow it, what the student wrote stays
  function setMajor(d, m) { if (!MAJORS[m]) return d; const p = d.project = d.project || sampleProject(m), was = MAJORS[p.major] || {}; ['title', 'uni', 'summary'].forEach(k => { if (!p[k] || p[k] === was[k]) p[k] = MAJORS[m][k]; }); p.major = m; return d; }
  function cleanProject(x) { if (!x || typeof x !== 'object') return null; const o = { major: Object.prototype.hasOwnProperty.call(MAJORS, x.major) ? x.major : 'gen' }; Object.keys(PFIELDS).forEach(k => { o[k] = clip(typeof x[k] === 'string' ? x[k] : '', PFIELDS[k]); }); return o; }
  const occOf = d => OCC[(d && d.occasion) || 'wedding'] ? (d && d.occasion) || 'wedding' : 'wedding';
  // the names as one string: "لين & كريم", or just "سارة" for single-name occasions
  const namesOf = (d, sep) => { const a = (d && d.bride) || '', b = (d && d.groom) || ''; return OCC[occOf(d)].pair && b ? a + (sep == null ? ' & ' : sep) + b : a; };
  // switch a (sample or fresh) invite to an occasion: fills its wording, keeps anything the couple already changed
  function applyOccasion(d, occ) {
    if (!OCC[occ]) return d; const kind = id => { const x = OCC[id]; return x.byTemplate && x.byTemplate[d.template] ? Object.assign({}, x, x.byTemplate[d.template]) : x; };
    const o = kind(occ), w = kind(occOf(d)); const base = blankInvite(d.template);
    const was = (k, v) => d[k] === undefined || d[k] === '' || d[k] === v || d[k] === base[k];
    d.occasion = occ;
    if (was('intro', w.intro)) d.intro = o.intro || base.intro;
    if (was('headline', w.headline)) d.headline = o.headline || '';
    if (was('verse', w.verse)) d.verse = o.verse != null ? o.verse : base.verse;
    if (was('welcome', w.welcome)) d.welcome = o.welcome || base.welcome;
    if (was('closing', w.closing)) d.closing = o.closing || base.closing;
    if (was('hosts', w.hosts)) d.hosts = o.hosts || base.hosts;
    if (!o.pair) { if (was('bride', w.name)) d.bride = o.name; d.groom = ''; } else if (!d.groom) { if (was('bride', w.name)) d.bride = base.bride; d.groom = base.groom; }
    const ev = (d.events || [])[0]; if (ev && (!ev.name || ev.name === base.events[0].name || ev.name === w.event)) ev.name = o.event || base.events[0].name;
    // the place, the questions and the contact of a defence are not those of a party
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    if (ev) { const bp = base.events[0], wp = w.place || bp, op = o.place || bp; ['time', 'venue', 'address'].forEach(k => { if (!ev[k] || ev[k] === wp[k]) ev[k] = op[k]; });
      // an occasion with a season starts on a day inside it, and replies close two days before
      const was0 = ev.date, from = wp.date || bp.date, to = op.date || bp.date; if (!ev.date || ev.date === from) ev.date = to;
      const before = x => new Date(Date.parse(x + 'T12:00:00Z') - 2 * 864e5).toISOString().slice(0, 10);
      if (ev.date !== was0 && (!d.rsvpDeadline || d.rsvpDeadline === base.rsvpDeadline || (wp.date && d.rsvpDeadline === before(wp.date)))) d.rsvpDeadline = o.place && o.place.date ? before(op.date) : base.rsvpDeadline; }
    ['faq', 'questions', 'contact'].forEach(k => { if ((o[k] || w[k]) && same(d[k], w[k] || base[k])) d[k] = clone(o[k] || base[k]); });
    if (occ === 'project' && !d.project) d.project = sampleProject();
    if (d.dress && occ === 'project' && same(d.dress.colors, base.dress.colors)) d.dress.colors = []; else if (d.dress && w === OCC.project && same(d.dress.colors, [])) d.dress.colors = clone(base.dress.colors);
    if (o.schedule) d.schedule = o.schedule.map(([time, text]) => ({ time, text })); else if (w.schedule) d.schedule = clone(base.schedule);
    if (d.dress && (o.colors || w.colors) && same(d.dress.colors, w.colors || base.dress.colors)) d.dress.colors = clone(o.colors || (occ === 'project' ? [] : base.dress.colors));
    if (d.dress && (o.dress || w.dress)) d.dress.text = o.dress || base.dress.text;
    return d;
  }

  function emptyDb() {
    return { v: 1, settings: { brand: 'وعد', whatsapp: '', currency: '$', packages: [
      { id: 'date', name: 'احجز التاريخ', price: 19 }, { id: 'invite', name: 'الدعوة', price: 49 }, { id: 'custom', name: 'على ذوقكم', price: 119 }] },
      invites: [], orders: [], templates: [] };
  }

  // ---------- helpers ----------
  const findBySlug = (db, slug) => db.invites.find(i => i.slug === slug);
  function slugify(s) {
    const map = { 'ا': 'a', 'أ': 'a', 'إ': 'e', 'آ': 'a', 'ب': 'b', 'ت': 't', 'ث': 'th', 'ج': 'j', 'ح': 'h', 'خ': 'kh', 'د': 'd', 'ذ': 'th', 'ر': 'r', 'ز': 'z', 'س': 's', 'ش': 'sh', 'ص': 's', 'ض': 'd', 'ط': 't', 'ظ': 'z', 'ع': 'a', 'غ': 'gh', 'ف': 'f', 'ق': 'q', 'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n', 'ه': 'h', 'ة': 'a', 'و': 'w', 'ي': 'y', 'ى': 'a', 'ء': '', 'ئ': 'e', 'ؤ': 'o' };
    const out = String(s).toLowerCase().split('').map(c => map[c] !== undefined ? map[c] : c).join('')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30);
    return out || 'invite';
  }
  function uniqueSlug(db, base, selfId) {
    let s = base, n = 2;
    while (db.invites.some(i => i.slug === s && i.id !== selfId)) s = base + '-' + n++;
    return s;
  }
  function stats(inv) {
    const yes = inv.rsvps.filter(r => r.att === 'yes');
    return {
      guests: inv.guests.length,
      invitedSeats: inv.guests.reduce((a, g) => a + (+g.seats || 0), 0),
      yes: yes.length, no: inv.rsvps.length - yes.length,
      seats: yes.reduce((a, r) => a + (+r.seats || 0), 0),
      views: inv.views || 0,
      opened: inv.guests.filter(g => g.views > 0).length,
      pending: inv.guests.filter(g => !inv.rsvps.some(r => r.guestId === g.id)).length,
      wishes: inv.wishes.length
    };
  }

  // ---------- public operations (anyone with the link) ----------
  function publicInvite(db, { slug, token, pin, preview }) {
    const inv = findBySlug(db, slug);
    if (!inv) err(404, 'الدعوة غير موجودة');
    if (inv.status !== 'live' && !preview) err(403, 'الدعوة غير منشورة بعد');
    const guest = token ? inv.guests.find(g => g.token === token) : null;
    const tpl = db.templates.find(t => t.id === inv.data.template) || null;
    if (inv.data.pin && pin !== inv.data.pin && !preview) return { locked: true, slug, names: namesOf(inv.data), template: inv.data.template, overrides: inv.data.overrides, tpl: clone(tpl) };
    if (!preview) {
      inv.views = (inv.views || 0) + 1;
      if (guest) { guest.views = (guest.views || 0) + 1; guest.lastView = now(); }
    }
    const data = announce(clone(inv.data)); delete data.pin;
    const mine = guest ? inv.rsvps.find(r => r.guestId === guest.id) : null;
    return {
      slug, data, tpl: clone(tpl),
      guest: guest ? { name: guest.name, seats: guest.seats, table: guest.table || '', token: guest.token } : null,
      myRsvp: mine ? clone(mine) : null,
      wishes: data.wishesOn ? inv.wishes.filter(w => w.approved).slice(-30).map(w => ({ name: w.name, text: w.text })) : [],
      votes: occOf(data) === 'reveal' ? votes(inv) : undefined
    };
  }

  function rsvp(db, { slug, token, name, att, seats, events, answers, msg }) {
    const inv = findBySlug(db, slug);
    if (!inv || inv.status !== 'live') err(404, 'الدعوة غير متاحة');
    name = clip(name, 80).trim();
    if (!name) err(400, 'الاسم مطلوب');
    const guest = token ? inv.guests.find(g => g.token === token) : null;
    const max = guest ? (+guest.seats || 1) : (+inv.data.maxSeats || 6);
    const entry = {
      id: uid(), guestId: guest ? guest.id : null, name,
      att: att === 'no' ? 'no' : 'yes',
      seats: att === 'no' ? 0 : Math.min(Math.max(parseInt(seats) || 1, 1), max),
      events: {}, answers: {}, msg: clip(msg, 500), at: now()
    };
    (inv.data.events || []).forEach(e => { if (e.rsvp) entry.events[e.id] = events && events[e.id] === 'no' ? 'no' : (entry.att === 'yes' ? 'yes' : 'no'); });
    (inv.data.questions || []).forEach(q => { if (answers && answers[q.id] && (!isChoice(q) || q.options.includes(answers[q.id]))) entry.answers[q.id] = clip(answers[q.id], 300); });
    // one reply per guest link, or per name on the open link
    inv.rsvps = inv.rsvps.filter(r => guest ? r.guestId !== guest.id : !(r.guestId === null && r.name === name));
    inv.rsvps.push(entry);
    return { ok: true, rsvp: entry, votes: occOf(inv.data) === 'reveal' ? votes(inv) : undefined };
  }

  function addWish(db, { slug, name, text }) {
    const inv = findBySlug(db, slug);
    if (!inv || inv.status !== 'live' || !inv.data.wishesOn) err(404, 'التهاني غير متاحة');
    name = clip(name, 60).trim(); text = clip(text, 400).trim();
    if (!name || !text) err(400, 'الاسم والتهنئة مطلوبان');
    inv.wishes.push({ id: uid(), name, text, approved: false, at: now() });
    return { ok: true };
  }

  // the design a customer made on the customise page: only known fields, clipped, no scripts
  const HEX = /^#[0-9a-f]{6}$/i;
  function cleanDesign(x) {
    if (!x || typeof x !== 'object') return null;
    const s = (v, n) => clip(v, n), arr = v => Array.isArray(v) ? v : [], g = (o, k) => (o && typeof o === 'object' ? o[k] : '');
    const out = { occasion: OCC[x.occasion] ? x.occasion : 'wedding', bride: s(x.bride, 60), groom: s(x.groom, 60), showVerse: x.showVerse !== false, rsvpDeadline: s(x.rsvpDeadline, 20) };
    ['hosts', 'intro', 'welcome', 'verse', 'closing', 'headline'].forEach(k => { out[k] = s(x[k], 400); });
    out.story = s(x.story, 1500); if (x.project) out.project = cleanProject(x.project);
    out.events = arr(x.events).slice(0, 5).map(e => ({ id: 'e' + uid(4), name: s(g(e, 'name'), 60), date: s(g(e, 'date'), 20), time: s(g(e, 'time'), 10), venue: s(g(e, 'venue'), 100), address: s(g(e, 'address'), 160), map: /^https:\/\//.test(g(e, 'map') || '') ? s(g(e, 'map'), 400) : '', rsvp: true }));
    out.faq = arr(x.faq).slice(0, 8).map(v => ({ q: s(g(v, 'q'), 120), a: s(g(v, 'a'), 400) })).filter(v => v.q && v.a);
    out.schedule = arr(x.schedule).slice(0, 12).map(v => ({ time: s(g(v, 'time'), 10), text: s(g(v, 'text'), 80) })).filter(v => v.text);
    out.dress = { text: s(g(x.dress, 'text'), 300), men: s(g(x.dress, 'men'), 200), women: s(g(x.dress, 'women'), 200), colors: arr(g(x.dress, 'colors')).filter(c => HEX.test(c)).slice(0, 6) };
    out.contact = { name: s(g(x.contact, 'name'), 60), phone: s(g(x.contact, 'phone'), 40) };
    out.photos = arr(x.photos).filter(u => typeof u === 'string' && /^(\/uploads\/[a-f0-9]{16}\.(jpg|png|webp)|data:image\/(jpeg|png|webp);base64,[\w+/=]+)$/.test(u)).slice(0, 6);
    const ov = x.overrides || {}, oo = {};
    if (ov.p && typeof ov.p === 'object') { const p = {}; ['accent', 'bg'].forEach(k => { if (HEX.test(ov.p[k] || '')) p[k] = ov.p[k]; }); if (Object.keys(p).length) oo.p = p; }
    if (ov.f && /^[\w ]{2,30}$/.test(ov.f.s || '')) oo.f = { s: ov.f.s };
    if (/^[\w-]{2,20}$/.test(ov.opening || '')) oo.opening = ov.opening;
    if (typeof ov.boxed === 'boolean') oo.boxed = ov.boxed;
    out.overrides = oo;
    return out;
  }

  function createOrder(db, o) {
    const names = clip(o.names, 100).trim(), phone = clip(o.phone, 40).trim();
    if (!names || !phone) err(400, 'الأسماء ورقم التواصل مطلوبة');
    const order = { id: uid(8), at: now(), status: 'new', names, phone, date: clip(o.date, 20), package: clip(o.package, 20),
      template: clip(o.template, 40), city: clip(o.city, 60), notes: clip(o.notes, 1000), occasion: OCC[o.occasion] ? o.occasion : 'wedding', inviteId: null };
    const dz = cleanDesign(o.design); if (dz) { dz.occasion = order.occasion; order.design = dz; }
    db.orders.push(order);
    return { ok: true, id: order.id };
  }

  function listTemplatesPublic(db) { return db.templates.filter(t => t.published).map(clone); }

  // ---------- host operations (the couple, with their secret key) ----------
  function hostCheck(db, slug, key) {
    const inv = findBySlug(db, slug);
    if (!inv || !key || inv.hostKey !== key) err(403, 'رابط غير صالح');
    return inv;
  }
  function hostView(db, { slug, key }) {
    const inv = hostCheck(db, slug, key);
    return { slug, status: inv.status, data: clone(inv.data), guests: clone(inv.guests), rsvps: clone(inv.rsvps), wishes: clone(inv.wishes), stats: stats(inv), votes: occOf(inv.data) === 'reveal' ? votes(inv) : undefined };
  }
  function cleanGuest(g, old) {
    return { id: old ? old.id : uid(), token: old ? old.token : uid(8), name: clip(g.name, 80).trim(), seats: Math.min(Math.max(parseInt(g.seats) || 1, 1), 20),
      side: clip(g.side, 20), table: clip(g.table, 20), phone: clip(g.phone, 30), views: old ? old.views || 0 : 0, lastView: old ? old.lastView || null : null };
  }
  // the couple's share picture for link previews (an uploaded file on this server only)
  function hostSetShare(db, { slug, key, url }) {
    const inv = hostCheck(db, slug, key);
    if (!/^\/uploads\/[a-f0-9]{16}\.(jpg|png|webp)$/.test(String(url || ''))) err(400, 'صورة غير صالحة');
    inv.data.shareImg = url; return { ok: true };
  }
  // the couple's photos: new ones are uploaded files (or inline pictures in the local demo); ones already there may stay
  function hostSetPhotos(db, { slug, key, photos }) {
    const inv = hostCheck(db, slug, key);
    const had = new Set(inv.data.photos || []);
    const list = (Array.isArray(photos) ? photos : []).filter(u => typeof u === 'string' && (had.has(u) || /^(\/uploads\/[a-f0-9]{16}\.(jpg|png|webp)|data:image\/(jpeg|png|webp);base64,[\w+/=]+)$/.test(u))).slice(0, 7);
    inv.data.photos = list;
    if (inv.data.cover && !list.includes(inv.data.cover)) inv.data.cover = '';
    inv.updatedAt = now();
    return { ok: true, photos: list.slice() };
  }
  // girl, boy, or nothing yet. Before this call the server itself does not know the answer
  function hostReveal(db, { slug, key, reveal }) {
    const inv = hostCheck(db, slug, key);
    if (occOf(inv.data) !== 'reveal') err(400, 'هذه الدعوة ليست لتحديد جنس المولود');
    if (reveal && !Object.prototype.hasOwnProperty.call(REVEALS, reveal)) err(400, 'اختيار غير صالح');
    if (reveal) inv.data.reveal = reveal; else delete inv.data.reveal; inv.updatedAt = now(); return { ok: true, reveal: reveal || '' };
  }
  function hostSaveGuests(db, { slug, key, guests }) {
    const inv = hostCheck(db, slug, key);
    return saveGuests(inv, guests);
  }
  function saveGuests(inv, guests) {
    const byId = new Map(inv.guests.map(g => [g.id, g]));
    inv.guests = (guests || []).filter(g => g && String(g.name || '').trim()).slice(0, 2000).map(g => cleanGuest(g, byId.get(g.id)));
    const ids = new Set(inv.guests.map(g => g.id));
    inv.rsvps.forEach(r => { if (r.guestId && !ids.has(r.guestId)) r.guestId = null; });
    return { ok: true, guests: clone(inv.guests) };
  }
  function hostWish(db, { slug, key, id, approved, remove }) {
    const inv = hostCheck(db, slug, key);
    return setWish(inv, id, approved, remove);
  }
  function setWish(inv, id, approved, remove) {
    if (remove) inv.wishes = inv.wishes.filter(w => w.id !== id);
    else { const w = inv.wishes.find(w => w.id === id); if (w) w.approved = !!approved; }
    return { ok: true, wishes: clone(inv.wishes) };
  }

  // ---------- admin operations (the Waad team) ----------
  function summary(db) {
    const live = db.invites.filter(i => i.status === 'live');
    const s = db.invites.map(stats);
    const prices = Object.fromEntries((db.settings.packages || []).map(p => [p.id, +p.price || 0]));
    return {
      invites: db.invites.length, live: live.length,
      ordersNew: db.orders.filter(o => o.status === 'new').length, orders: db.orders.length,
      revenue: db.orders.filter(o => o.status === 'done').reduce((a, o) => a + (prices[o.package] || 0), 0),
      rsvps: s.reduce((a, x) => a + x.yes + x.no, 0), seats: s.reduce((a, x) => a + x.seats, 0), views: s.reduce((a, x) => a + x.views, 0),
      templates: db.templates.length, currency: db.settings.currency
    };
  }
  function listInvites(db) {
    return db.invites.map(i => ({ id: i.id, slug: i.slug, hostKey: i.hostKey, status: i.status, template: i.data.template, names: namesOf(i.data),
      date: (i.data.events[0] || {}).date || '', updatedAt: i.updatedAt, stats: stats(i) })).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }
  function getInvite(db, { id }) {
    const i = db.invites.find(x => x.id === id); if (!i) err(404, 'غير موجودة');
    return clone(i);
  }
  function saveInvite(db, { id, data, status, slug }) {
    let inv = id ? db.invites.find(x => x.id === id) : null;
    if (!inv) {
      inv = { id: uid(), slug: '', hostKey: uid(14), status: 'draft', createdAt: now(), updatedAt: now(), views: 0, data: blankInvite(), guests: [], rsvps: [], wishes: [] };
      db.invites.push(inv);
    }
    if (data) inv.data = Object.assign(blankInvite(), clone(data));
    if (status) inv.status = status === 'live' ? 'live' : 'draft';
    const want = slug ? slugify(slug) : (inv.slug || slugify(namesOf(inv.data, '-')));
    inv.slug = uniqueSlug(db, want, inv.id);
    inv.updatedAt = now();
    return { ok: true, id: inv.id, slug: inv.slug, hostKey: inv.hostKey };
  }
  function deleteInvite(db, { id }) { db.invites = db.invites.filter(i => i.id !== id); db.orders.forEach(o => { if (o.inviteId === id) o.inviteId = null; }); return { ok: true }; }
  function duplicateInvite(db, { id }) {
    const src = db.invites.find(i => i.id === id); if (!src) err(404, 'غير موجودة');
    const data = clone(src.data); delete data.reveal; const r = saveInvite(db, { data, slug: src.slug + '-copy' });
    return r;
  }
  function adminGuests(db, { id, guests }) { const inv = db.invites.find(i => i.id === id); if (!inv) err(404, 'غير موجودة'); return saveGuests(inv, guests); }
  function adminWish(db, { id, wishId, approved, remove }) { const inv = db.invites.find(i => i.id === id); if (!inv) err(404, 'غير موجودة'); return setWish(inv, wishId, approved, remove); }
  function adminInviteFull(db, { id }) { const inv = db.invites.find(i => i.id === id); if (!inv) err(404, 'غير موجودة'); return Object.assign(clone(inv), { stats: stats(inv) }); }

  function listOrders(db) { return clone(db.orders).sort((a, b) => b.at.localeCompare(a.at)); }
  function updateOrder(db, { id, status, notes }) {
    const o = db.orders.find(x => x.id === id); if (!o) err(404, 'غير موجود');
    if (status && ['new', 'in_progress', 'done', 'cancelled'].includes(status)) o.status = status;
    if (notes !== undefined) o.notes = clip(notes, 1000);
    return { ok: true };
  }
  function orderToInvite(db, { id }) {
    const o = db.orders.find(x => x.id === id); if (!o) err(404, 'غير موجود');
    if (o.inviteId && db.invites.some(i => i.id === o.inviteId)) return { ok: true, id: o.inviteId };
    const d = applyTemplateDefaults(db, blankInvite(o.template || 'garden'));
    if (o.occasion && o.occasion !== 'wedding') applyOccasion(d, o.occasion);
    const g = o.design;
    if (g) {
      // the customer already designed it: take their words, dates, photos and look
      ['bride', 'groom', 'hosts', 'intro', 'welcome', 'verse', 'story', 'closing', 'headline', 'rsvpDeadline'].forEach(k => { if (g[k]) d[k] = g[k]; });
      if (!OCC[d.occasion].pair) d.groom = '';
      d.showVerse = g.showVerse; if (g.project && d.occasion === 'project') d.project = clone(g.project);
      if (g.events.length) d.events = clone(g.events);
      if (g.schedule.length) d.schedule = clone(g.schedule);
      d.faq = clone(g.faq || []);
      d.dress = Object.assign({}, d.dress, g.dress.text ? { text: g.dress.text } : {}, g.dress.men ? { men: g.dress.men } : {}, g.dress.women ? { women: g.dress.women } : {}, g.dress.colors.length ? { colors: g.dress.colors.slice() } : {});
      if (g.contact.name || g.contact.phone) d.contact = clone(g.contact);
      if (g.photos.length) d.photos = g.photos.slice();
      d.overrides = clone(g.overrides || {});
    } else {
      const parts = OCC[d.occasion] && !OCC[d.occasion].pair ? [o.names.trim()] : o.names.split(/\s*(?:&|\+|،|,)\s*|\s+(?:و|and)\s*/).filter(Boolean);
      if (parts[0]) d.bride = parts[0]; if (parts[1]) d.groom = parts[1];
      if (o.date) d.events[0].date = o.date;
      if (o.city) d.events[0].address = o.city;
    }
    const r = saveInvite(db, { data: d });
    o.inviteId = r.id; if (o.status === 'new') o.status = 'in_progress';
    return r;
  }

  function listTemplates(db) { return clone(db.templates); }
  function saveTemplate(db, t) {
    let x = t.id ? db.templates.find(y => y.id === t.id) : null;
    if (!x) { x = { id: 'c-' + uid(6), createdAt: now() }; db.templates.push(x); }
    x.name = clip(t.name || 'قالب جديد', 60); x.base = clip(t.base || 'ivory', 40);
    x.overrides = clone(t.overrides || {}); x.published = !!t.published; x.updatedAt = now();
    x.sections = Array.isArray(t.sections) ? clone(t.sections).slice(0, 40) : undefined;
    x.defaults = t.defaults && typeof t.defaults === 'object' ? clone(t.defaults) : undefined;
    if (JSON.stringify(x).length > 6e6) err(413, 'القالب كبير جداً: صغّروا الصور');
    return { ok: true, id: x.id };
  }
  function deleteTemplate(db, { id }) { db.templates = db.templates.filter(t => t.id !== id); return { ok: true }; }
  function getSettings(db) { return clone(db.settings); }
  function saveSettings(db, s) {
    db.settings.brand = clip(s.brand || 'وعد', 40); db.settings.whatsapp = clip(s.whatsapp, 30); db.settings.currency = clip(s.currency || '$', 5);
    if (Array.isArray(s.packages)) db.settings.packages = s.packages.slice(0, 6).map(p => ({ id: clip(p.id, 20), name: clip(p.name, 40), price: +p.price || 0, feats: Array.isArray(p.feats) ? p.feats.slice(0, 20).map(x => clip(x, 120)) : undefined }));
    if (Array.isArray(s.cards)) db.settings.cards = s.cards.filter(x => /^[a-z]{2,20}$/.test(x)).slice(0, 60);
    if (s.site !== undefined) {
      if (s.site && JSON.stringify(s.site).length > 8e6) err(413, 'محتوى الموقع كبير جداً: صغّروا الصور');
      db.settings.site = s.site ? clone(s.site) : null;
    }
    return { ok: true };
  }
  function exportDb(db) { return clone(db); }
  function publicSettings(db) { return { brand: db.settings.brand, whatsapp: db.settings.whatsapp, currency: db.settings.currency, packages: clone(db.settings.packages), cards: db.settings.cards ? db.settings.cards.slice() : null, site: db.settings.site ? clone(db.settings.site) : null }; }
  // a factory template may bring default texts, photos and sections into a new invitation
  function applyTemplateDefaults(db, d) {
    const t = db.templates.find(x => x.id === d.template);
    if (!t) return d;
    if (t.defaults) Object.keys(t.defaults).forEach(k => { const v = t.defaults[k]; if (v !== '' && v != null && !(Array.isArray(v) && !v.length)) d[k] = clone(v); });
    if (t.sections) d.sections = clone(t.sections);
    return d;
  }

  // ---------- demo content ----------
  function seed(db) {
    if (db.invites.length) return db;
    const r = saveInvite(db, { data: blankInvite('garden'), status: 'live', slug: 'lina-karim' });
    const inv = db.invites.find(i => i.id === r.id);
    inv.hostKey = 'demo-host-key';
    inv.data.events.unshift({ id: 'e0', name: 'كتب الكتاب', date: '2027-05-07', time: '18:00', venue: 'بيت العائلة', address: 'عمّان، عبدون', map: 'https://www.google.com/maps/search/?api=1&query=Abdoun+Amman', rsvp: true });
    saveGuests(inv, [
      { name: 'عائلة أبو خالد', seats: 4, side: 'العريس', table: '3' },
      { name: 'خالة سعاد', seats: 2, side: 'العروس', table: '5' },
      { name: 'سامر ونور', seats: 2, side: 'الأصدقاء', table: '8' }
    ]);
    inv.guests[0].token = 'abu-khaled';
    inv.rsvps.push({ id: uid(), guestId: inv.guests[1].id, name: 'خالة سعاد', att: 'yes', seats: 2, events: { e0: 'yes', e1: 'yes' }, answers: {}, msg: 'ألف مبروك يا حبايب', at: now() });
    inv.wishes.push({ id: uid(), name: 'خالة سعاد', text: 'الله يتمم عليكم بخير ويجعل أيامكم كلها فرح', approved: true, at: now() });
    const r2 = saveInvite(db, { data: Object.assign(blankInvite('royal'), { bride: 'سارة', groom: 'عبدالله', hosts: 'يتشرف آل المحمود وآل السالم' }), status: 'live', slug: 'sara-abdullah' });
    db.orders.push({ id: uid(8), at: now(), status: 'new', names: 'ريم و فهد', phone: '+966 5 0000 0000', date: '2027-03-20', package: 'invite', template: 'night', city: 'الرياض', notes: 'نحب دعوة نساء منفصلة', inviteId: null });
    return db;
  }

  const ops = {
    // public
    publicInvite, rsvp, addWish, createOrder, listTemplatesPublic, publicSettings,
    // host (key checked inside)
    hostView, hostSaveGuests, hostWish, hostSetShare, hostSetPhotos, hostReveal,
    // admin (server checks the session first)
    summary, listInvites, getInvite, saveInvite, deleteInvite, duplicateInvite, adminGuests, adminWish, adminInviteFull,
    listOrders, updateOrder, orderToInvite, listTemplates, saveTemplate, deleteTemplate, getSettings, saveSettings, exportDb
  };
  const PUBLIC_OPS = ['publicInvite', 'rsvp', 'addWish', 'createOrder', 'listTemplatesPublic', 'publicSettings', 'hostView', 'hostSaveGuests', 'hostWish', 'hostSetShare', 'hostSetPhotos', 'hostReveal'];
  const WRITE_OPS = ['hostReveal', 'hostSetShare', 'hostSetPhotos', 'publicInvite', 'rsvp', 'addWish', 'createOrder', 'hostSaveGuests', 'hostWish', 'saveInvite', 'deleteInvite', 'duplicateInvite', 'adminGuests', 'adminWish', 'updateOrder', 'orderToInvite', 'saveTemplate', 'deleteTemplate', 'saveSettings'];

  return { ops, PUBLIC_OPS, WRITE_OPS, emptyDb, seed, blankInvite, slugify, uid, OCC, occOf, namesOf, applyOccasion, MAJORS, setMajor, announce, askHtml, isChoice, REVEALS };
}));

;
/* Waad templates: 18 ready designs. A template = palette + fonts + opening + ambient effect + ornament + layout.
   Custom templates from the factory are {base, overrides} on top of one of these. */
(function () {
  'use strict';
  const T = [
    { id: 'garden', name: 'الحديقة', tag: 'ربيعي', desc: 'عصافير وفراشات تطير فوق حديقة هادئة، وافتتاح بظرف يُفتح.',
      p: { bg: '#F3F1E7', card: '#FFFDF6', ink: '#2F3B2B', accent: '#7C8F5A', soft: '#DCE3C8', light: '#FFFFFF', muted: '#66705C' },
      f: { d: 'Aref Ruqaa', b: 'Tajawal' }, opening: 'bloom', opv: {flower: 'daisy', burst: 'butterflies', label: 'أقحوانة تتفتّح وتطير منها الفراشات', for: 'bloom'}, ambient: 'birds', orn: 'floral', hero: 'frame' },
    { id: 'royal', name: 'ملكي', tag: 'فاخر', desc: 'كحلي وذهبي مع غبار ذهبي يتلألأ وختم شمع.',
      p: { bg: '#14213D', card: '#1B2A4A', ink: '#F5EBD7', accent: '#D4AF6A', soft: '#2A3B60', light: '#F5EBD7', muted: '#BFB49E' },
      f: { d: 'El Messiri', b: 'Tajawal' }, opening: 'gates', opv: {style: 'iron', burst: 'gold', label: 'بوابة حديد مذهّبة تنفتح على النور', for: 'gates'}, ambient: 'gold', orn: 'geometric', hero: 'arch', dark: true },
    { id: 'night', name: 'ليلة النجوم', tag: 'ليلي', desc: 'سماء ليلية بنجوم تلمع وشهب تعبر.',
      p: { bg: '#0E1430', card: '#151D42', ink: '#EEF0FF', accent: '#E8C766', soft: '#24306B', light: '#FFFFFF', muted: '#AEB4D6' },
      f: { d: 'Reem Kufi', b: 'Tajawal' }, opening: 'sky', opv: {moon: 'crescent', label: 'هلال وشهب ترسم كوكبة قلب', for: 'sky'}, ambient: 'stars', orn: 'stars', hero: 'circle', dark: true },
    { id: 'jasmine', name: 'ياسمين شامي', tag: 'شامي', desc: 'زهر الياسمين يتساقط برفق، وباب قوس دمشقي يُفتح.',
      p: { bg: '#F7F7F2', card: '#FFFFFF', ink: '#24402F', accent: '#3E7B57', soft: '#E1ECE3', light: '#FFFFFF', muted: '#5E7466' },
      f: { d: 'Amiri', b: 'Tajawal' }, opening: 'bloom', opv: {flower: 'jasmine', burst: 'jasmine', label: 'زهرة ياسمين تتفتّح', for: 'bloom'}, ambient: 'jasmine', orn: 'floral', hero: 'arch' },
    { id: 'rose', name: 'ورد جوري', tag: 'رومانسي', desc: 'بتلات الورد تتساقط على خلفية وردية ناعمة.',
      p: { bg: '#FBF0EE', card: '#FFFAF8', ink: '#4A2228', accent: '#B5485A', soft: '#F2D3D3', light: '#FFFFFF', muted: '#86595F' },
      f: { d: 'Aref Ruqaa', b: 'Tajawal' }, opening: 'bloom', opv: {flower: 'rose', burst: 'petals', label: 'وردة جوري تتفتّح طبقة طبقة', for: 'bloom'}, ambient: 'petals', orn: 'floral', hero: 'frame' },
    { id: 'doves', name: 'حمام السلام', tag: 'نقي', desc: 'حمام أبيض يطير في سماء زرقاء صافية.',
      p: { bg: '#E8F1F8', card: '#FFFFFF', ink: '#1F3A52', accent: '#5B8DB8', soft: '#CFE0EE', light: '#FFFFFF', muted: '#557089' },
      f: { d: 'El Messiri', b: 'Tajawal' }, opening: 'giftbox', opv: {burst: 'doves', label: 'صندوق هدية يطير منه الحمام', for: 'giftbox'}, ambient: 'doves', orn: 'line', hero: 'circle' },
    { id: 'lanterns', name: 'فوانيس', tag: 'دافئ', desc: 'فوانيس مضيئة ترتفع في ليلة دافئة.',
      p: { bg: '#2A1B2E', card: '#36243B', ink: '#FBEFDF', accent: '#E2A04A', soft: '#4A3150', light: '#FFF4E0', muted: '#CDB8B0' },
      f: { d: 'Reem Kufi', b: 'Tajawal' }, opening: 'lantern', opv: {label: 'فانوس يتأرجح ثم يضيء', for: 'lantern'}, ambient: 'lanterns', orn: 'geometric', hero: 'arch', dark: true },
    { id: 'desert', name: 'رمال', tag: 'خليجي', desc: 'ألوان الصحراء مع حبات رمل ذهبية تطير، وستارة تُفتح.',
      p: { bg: '#F1E6D6', card: '#FBF5EC', ink: '#4B3424', accent: '#B9733F', soft: '#E6D2B8', light: '#FFF8EE', muted: '#74593F' },
      f: { d: 'El Messiri', b: 'Tajawal' }, opening: 'sand', opv: {label: 'ريح الصحراء تكشف الأسماء', for: 'sand'}, ambient: 'sand', orn: 'geometric', hero: 'plain' },
    { id: 'autumn', name: 'خريف', tag: 'دافئ', desc: 'أوراق خريفية تتطاير بألوان النحاس والذهب.',
      p: { bg: '#F5ECE1', card: '#FFF9F1', ink: '#432C1E', accent: '#A8542A', soft: '#EBD3BC', light: '#FFFFFF', muted: '#7A5B47' },
      f: { d: 'Amiri', b: 'Tajawal' }, opening: 'leaves', opv: {label: 'كومة أوراق تطيّرها الريح', for: 'leaves'}, ambient: 'leaves', orn: 'floral', hero: 'frame' },
    { id: 'hearts', name: 'قلوب', tag: 'مرح', desc: 'قلوب صغيرة ترتفع، ألوان فرحة وخفيفة.',
      p: { bg: '#FFF1F4', card: '#FFFFFF', ink: '#5A1F35', accent: '#E05780', soft: '#FFD5E0', light: '#FFFFFF', muted: '#8E5468' },
      f: { d: 'Marhey', b: 'Tajawal' }, opening: 'env2', opv: {seal: 'heart', liner: 'dots', flap: 'round', burst: 'hearts', label: 'ظرف بختم قلب تتطاير منه القلوب', for: 'env2'}, ambient: 'hearts', orn: 'line', hero: 'circle' },
    { id: 'sea', name: 'بحر', tag: 'صيفي', desc: 'فقاعات ترتفع بألوان البحر، لعرس على الشاطئ.',
      p: { bg: '#E3F3F2', card: '#FFFFFF', ink: '#0F3D43', accent: '#18797A', soft: '#BFE3E0', light: '#FFFFFF', muted: '#4A7276' },
      f: { d: 'Reem Kufi', b: 'Tajawal' }, opening: 'shell', opv: {label: 'صدفة تنفتح على لؤلؤة', for: 'shell'}, ambient: 'bubbles', orn: 'line', hero: 'plain' },
    { id: 'andalus', name: 'أندلسي', tag: 'تراثي', desc: 'زخارف هندسية بالزمردي والذهبي وباب قوس.',
      p: { bg: '#0F3B33', card: '#134A40', ink: '#F4ECD8', accent: '#D6B25E', soft: '#1E5C50', light: '#F4ECD8', muted: '#BFC9B8' },
      f: { d: 'Amiri', b: 'Tajawal' }, opening: 'gates', opv: {style: 'lattice', burst: 'gold', label: 'باب مشربية خشبي', for: 'gates'}, ambient: 'gold', orn: 'geometric', hero: 'arch', dark: true },
    { id: 'waad', name: 'وعد', tag: 'بسيط', desc: 'بساطة الهوية: دائرتان تتباعدان لتفتحا الدعوة.',
      p: { bg: '#F4EFE6', card: '#FFFDF8', ink: '#1E1C1A', accent: '#8C6A2E', soft: '#E8DECD', light: '#FFFFFF', muted: '#5C544A' },
      f: { d: 'Changa', b: 'Tajawal' }, opening: 'circles', opv: {label: 'دائرتا وعد تلتقيان', for: 'circles'}, ambient: 'none', orn: 'line', hero: 'plain' },
    { id: 'butterfly', name: 'فراشات', tag: 'ربيعي', desc: 'فراشات ملوّنة ترفرف حول الدعوة بلون الخزامى.',
      p: { bg: '#F3EEF8', card: '#FFFFFF', ink: '#352A4D', accent: '#8166B0', soft: '#E0D6EE', light: '#FFFFFF', muted: '#6A5E80' },
      f: { d: 'Aref Ruqaa', b: 'Tajawal' }, opening: 'giftbox', opv: {burst: 'butterflies', ribbon: '', label: 'صندوق تطير منه الفراشات', for: 'giftbox'}, ambient: 'butterflies', orn: 'floral', hero: 'circle' },
    // ---- «luxe» editorial layout (photo-led, script names, outlined cards) ----
    { id: 'amalfi', name: 'شرفة الورد', tag: 'فاخر', layout: 'luxe', desc: 'لوحة زيتية لعريشة تطل على البحر، وورود ريدوتيه الحمراء تتمايل حول الأسماء.',
      p: { bg: '#FBF6EF', card: '#FFFFFF', ink: '#4A1F26', accent: '#8C2433', soft: '#F3E4DE', light: '#FFFFFF', muted: '#6E5A55' },
      f: { d: 'Noto Naskh Arabic', b: 'Noto Naskh Arabic', s: 'Aref Ruqaa' }, opening: 'env2', opv: {seal: 'round', liner: 'damask', flap: 'point', burst: 'petals', label: 'ظرف دمشقي بختم شمع', for: 'env2'}, ambient: 'petals', density: 'low', orn: 'floral', hero: 'plain',
      art: { bg: 'pergola', pos: '62% 50%', top: 'rose-red', bottom: 'rose-crimson' },
      lux: { btn: '#8C2433', dark: '#3A1219', leaf: ['#3F5A3A', '#6E8A5A', '#A3B98A'], petal: '#F2C4C8', center: '#C9A55A', ring: '#8C2433' } },
    { id: 'coastrose', name: 'ساحل وردي', tag: 'رومانسي', layout: 'luxe', desc: 'لوحة لساحل أمالفي بألوان ناعمة، وورود مرجانية ووردية.',
      p: { bg: '#FBF7F2', card: '#FFFFFF', ink: '#3E3445', accent: '#B4697A', soft: '#F2E6E4', light: '#FFFFFF', muted: '#6C6070' },
      f: { d: 'Noto Naskh Arabic', b: 'Noto Naskh Arabic', s: 'Aref Ruqaa' }, opening: 'env2', opv: {seal: 'scallop', liner: 'stripes', flap: 'scallop', burst: 'petals', label: 'ظرف مموّج بختم صدفي', for: 'env2'}, ambient: 'petals', density: 'low', orn: 'floral', hero: 'plain',
      art: { bg: 'coast', pos: '30% 50%', top: 'rose-coral', bottom: 'rose-blush' },
      lux: { btn: '#B4697A', dark: '#3E3445', leaf: ['#4F6B55', '#7F9A82', '#B3C6B2'], petal: '#F7D6D6', center: '#E2B98A', ring: '#B4697A' } },
    { id: 'goldcliff', name: 'منحدر الذهب', tag: 'فاخر', layout: 'luxe', desc: 'منحدرات وبحر صافٍ في لوحة من القرن التاسع عشر، مع ورود صفراء وعنقود وردي.',
      p: { bg: '#FBF8F0', card: '#FFFDF8', ink: '#3B3324', accent: '#A07A2C', soft: '#F2EAD6', light: '#FFFFFF', muted: '#6B6150' },
      f: { d: 'Noto Naskh Arabic', b: 'Noto Naskh Arabic', s: 'Aref Ruqaa' }, opening: 'postcard', opv: {city: 'أمالفي', caption: 'منحدر الذهب', label: 'بطاقة بريدية تنقلب على اللوحة', for: 'postcard'}, ambient: 'gold', density: 'low', orn: 'floral', hero: 'plain',
      art: { bg: 'cliffs', pos: '70% 50%', top: 'rose-yellow', bottom: 'rose-cluster' },
      lux: { btn: '#A07A2C', dark: '#3B3324', leaf: ['#5A6B3A', '#8A9A5A', '#C2CB98'], petal: '#FFF4D6', center: '#C9A55A', ring: '#A07A2C' } },
    { id: 'amalfinight', name: 'ليلة أمالفي', tag: 'ليلي', layout: 'luxe', desc: 'العريشة نفسها في ليلة كحلية، ورود حمراء ونجوم ذهبية تلمع فوق البحر.',
      p: { bg: '#141A2E', card: '#1B2238', ink: '#F4EADB', accent: '#D7B46A', soft: '#232B46', light: '#F4EADB', muted: '#BDB3A2' },
      f: { d: 'Noto Naskh Arabic', b: 'Noto Naskh Arabic', s: 'Aref Ruqaa' }, opening: 'env2', opv: {seal: 'octagon', liner: 'geo', flap: 'point', burst: 'stars', label: 'ظرف ليلي بختم مثمّن ونجوم', for: 'env2'}, ambient: 'stars', density: 'low', orn: 'floral', hero: 'plain', dark: true,
      art: { bg: 'pergola', pos: '70% 50%', top: 'rose-crimson', bottom: 'rose-red', dim: true },
      lux: { btn: '#D7B46A', dark: '#0B0F1E', leaf: ['#B8954F', '#D7B46A', '#EAD39A'], petal: '#F4EADB', center: '#D7B46A', line: 'rgba(0,0,0,.25)', ring: '#D7B46A' } },
    { id: 'sunsetcoast', name: 'غروب الساحل', tag: 'رومانسي', layout: 'luxe', desc: 'ساحل أمالفي بدفء الغروب، وردة قرمزية ووردة مرجانية.',
      p: { bg: '#FCF4EC', card: '#FFFFFF', ink: '#4A2A22', accent: '#C0623F', soft: '#F6E2D4', light: '#FFFFFF', muted: '#7A5A4E' },
      f: { d: 'Noto Naskh Arabic', b: 'Noto Naskh Arabic', s: 'Aref Ruqaa' }, opening: 'env2', opv: {seal: 'flower', liner: 'floral', flap: 'round', burst: 'petals', label: 'ظرف بختم على شكل زهرة', for: 'env2'}, ambient: 'petals', density: 'low', orn: 'floral', hero: 'plain',
      art: { bg: 'coast', pos: '62% 50%', top: 'rose-crimson', bottom: 'rose-coral' },
      lux: { btn: '#C0623F', dark: '#3A1E16', leaf: ['#4F6B45', '#7F9A70', '#B3C6A2'], petal: '#F6C9B4', center: '#E2B98A', ring: '#C0623F' } },
    { id: 'springcliff', name: 'ربيع المنحدر', tag: 'ربيعي', layout: 'luxe', desc: 'أخضر ربيعي هادئ فوق منحدرات البحر، عنقود ورد وردي وورود صفراء.',
      p: { bg: '#F6F7F0', card: '#FFFFFF', ink: '#2F3A2C', accent: '#6E7F4A', soft: '#E6EBDA', light: '#FFFFFF', muted: '#5F6A58' },
      f: { d: 'Noto Naskh Arabic', b: 'Noto Naskh Arabic', s: 'Aref Ruqaa' }, opening: 'scroll', opv: {label: 'لفافة رقّ تنفرد بشريطة وختم', for: 'scroll'}, ambient: 'leaves', density: 'low', orn: 'floral', hero: 'plain',
      art: { bg: 'cliffs', pos: '40% 50%', top: 'rose-cluster', bottom: 'rose-yellow' },
      lux: { btn: '#6E7F4A', dark: '#2F3A2C', leaf: ['#3F5A35', '#6E8A5A', '#A3B98A'], petal: '#F7D6DA', center: '#E2C97A', ring: '#6E7F4A' } },
    { id: 'alhambra', name: 'أقواس الحمراء', tag: 'تراث', layout: 'luxe', desc: 'أقواس أندلسية منقوشة بألوان الطين الوردي، ورود مرجانية وزنبق برتقالي.',
      p: { bg: '#FBF3EC', card: '#FFFFFF', ink: '#4A2C24', accent: '#A8574A', soft: '#F3E1D6', light: '#FFFFFF', muted: '#7A5B50' },
      f: { d: 'Noto Naskh Arabic', b: 'Noto Naskh Arabic', s: 'Aref Ruqaa' }, opening: 'gates', opv: {style: 'zellige', burst: 'jasmine', label: 'باب زليج تحت قوس أندلسي', for: 'gates'}, ambient: 'jasmine', density: 'low', orn: 'floral', hero: 'plain',
      art: { bg: 'alhambra', pos: '50% 40%', top: 'rose-coral', bottom: 'lily-orange' },
      lux: { btn: '#A8574A', dark: '#3A1F18', leaf: ['#4F6B45', '#7F9A70', '#B3C6A2'], petal: '#F3C9B8', center: '#E2B98A', ring: '#A8574A' } },
    { id: 'moonbosphorus', name: 'قمر البوسفور', tag: 'ليلي', layout: 'luxe', desc: 'بدر فوق البحر وقباب المدينة، كحلي عميق وذهب وورود صفراء.',
      p: { bg: '#101828', card: '#172236', ink: '#F4EADB', accent: '#D9B36C', soft: '#1F2B42', light: '#F4EADB', muted: '#BDB3A2' },
      f: { d: 'Noto Naskh Arabic', b: 'Noto Naskh Arabic', s: 'Aref Ruqaa' }, opening: 'sky', opv: {moon: 'full', label: 'بدر يطلع من البحر', for: 'sky'}, ambient: 'stars', density: 'low', orn: 'floral', hero: 'plain', dark: true,
      art: { bg: 'moonlight', pos: '30% 50%', top: 'rose-yellow', bottom: 'lily-red' },
      lux: { btn: '#D9B36C', dark: '#0A1020', leaf: ['#B8954F', '#D9B36C', '#EAD39A'], petal: '#F4EADB', center: '#D9B36C', line: 'rgba(0,0,0,.25)', ring: '#D9B36C' } },
    { id: 'lakevilla', name: 'فيلا البحيرة', tag: 'صيفي', layout: 'luxe', desc: 'فيلا بين أشجار السرو على بحيرة هادئة، أزرق مخضرّ وزهر الأغابانثوس.',
      p: { bg: '#F3F7F6', card: '#FFFFFF', ink: '#22383A', accent: '#3F7C85', soft: '#DDEBEA', light: '#FFFFFF', muted: '#55696A' },
      f: { d: 'Noto Naskh Arabic', b: 'Noto Naskh Arabic', s: 'Aref Ruqaa' }, opening: 'postcard', opv: {city: 'البحيرة', caption: 'فيلا البحيرة', value: 'بريد', label: 'بطاقة بريدية من البحيرة', for: 'postcard'}, ambient: 'butterflies', density: 'low', orn: 'floral', hero: 'plain',
      art: { bg: 'villa', pos: '55% 50%', top: 'rose-blush', bottom: 'agapanthus' },
      lux: { btn: '#3F7C85', dark: '#18292B', leaf: ['#3F5A45', '#6E8A70', '#A3B9A2'], petal: '#C9D8EE', center: '#E2C97A', ring: '#3F7C85' } },
    { id: 'venicesunset', name: 'غروب البندقية', tag: 'رومانسي', layout: 'luxe', desc: 'سماء عسلية فوق القباب والقوارب، ذهب دافئ وزنبق برتقالي.',
      p: { bg: '#FCF6EA', card: '#FFFFFF', ink: '#4A3519', accent: '#B7862F', soft: '#F4E6C8', light: '#FFFFFF', muted: '#7A6648' },
      f: { d: 'Noto Naskh Arabic', b: 'Noto Naskh Arabic', s: 'Aref Ruqaa' }, opening: 'velvet', opv: {label: 'ستارة مسرح مخملية تنفرج', for: 'velvet'}, ambient: 'gold', density: 'low', orn: 'floral', hero: 'plain',
      art: { bg: 'venice', pos: '64% 50%', top: 'rose-yellow', bottom: 'lily-orange' },
      lux: { btn: '#B7862F', dark: '#3A2A12', leaf: ['#4F6B45', '#7F9A70', '#B3C6A2'], petal: '#F6DCA8', center: '#E2B98A', ring: '#B7862F' } },
    { id: 'comoterrace', name: 'شرفة كومو', tag: 'ربيعي', layout: 'luxe', desc: 'شرفة حجرية وتمثال فوق البحيرة والجبال، أخضر وحجري وعنقود ورد.',
      p: { bg: '#F4F5EE', card: '#FFFFFF', ink: '#2D3A2A', accent: '#5E7A4C', soft: '#E3E8D8', light: '#FFFFFF', muted: '#5F6A58' },
      f: { d: 'Noto Naskh Arabic', b: 'Noto Naskh Arabic', s: 'Aref Ruqaa' }, opening: 'postcard', opv: {city: 'كومو', caption: 'شرفة كومو', value: '١٩١٤', label: 'بطاقة بريدية من الشرفة', for: 'postcard'}, ambient: 'petals', density: 'low', orn: 'floral', hero: 'plain',
      art: { bg: 'como', pos: '22% 50%', top: 'rose-cluster', bottom: 'agapanthus' },
      lux: { btn: '#5E7A4C', dark: '#2D3A2A', leaf: ['#3F5A35', '#6E8A5A', '#A3B98A'], petal: '#F7D6DA', center: '#E2C97A', ring: '#5E7A4C' } },
    { id: 'olive', name: 'زيتون', tag: 'فاخر', layout: 'luxe', desc: 'تصميم تحريري فاخر: إكليل زهور يفتح الدعوة، صور تذوب في الصفحة، وحمامة تطير.',
      p: { bg: '#FFFFFF', card: '#FFFFFF', ink: '#2E2E2E', accent: '#5C6B4A', soft: '#F4EEE7', light: '#FFFFFF', muted: '#616161' },
      f: { d: 'Noto Naskh Arabic', b: 'Noto Naskh Arabic', s: 'Aref Ruqaa' }, opening: 'wreath', opv: {label: 'إكليل زيتون', for: 'wreath'}, ambient: 'none', orn: 'floral', hero: 'plain',
      lux: { btn: '#76624F', dark: '#3C4435', leaf: ['#3C4435', '#66724F', '#9CA884'], ring: '#3C4435' } },
    { id: 'champagne', name: 'شمبانيا', tag: 'فاخر', layout: 'luxe', desc: 'عاجي وذهبي هادئ، أغصان ذهبية وغبار لامع خفيف.',
      p: { bg: '#FBF7F0', card: '#FFFDF9', ink: '#3A3128', accent: '#9C7A3C', soft: '#F1E6D2', light: '#FFFFFF', muted: '#6B5E50' },
      f: { d: 'Noto Naskh Arabic', b: 'Noto Naskh Arabic', s: 'Aref Ruqaa' }, opening: 'ribbon', opv: {label: 'شريطة ساتان ذهبية تنحلّ', for: 'ribbon'}, ambient: 'gold', density: 'low', orn: 'floral', hero: 'plain',
      lux: { btn: '#9C7A3C', dark: '#3A3128', leaf: ['#8A6B30', '#B89654', '#D9C08A'], petal: '#FFFDF6', center: '#C9A55A', ring: '#9C7A3C' } },
    { id: 'blush', name: 'بودرة', tag: 'رومانسي', layout: 'luxe', desc: 'وردي بودرة وأوراق أوكالبتوس، وبتلات تتساقط ببطء.',
      p: { bg: '#FDF8F6', card: '#FFFFFF', ink: '#4A3236', accent: '#A0566A', soft: '#F6E3E1', light: '#FFFFFF', muted: '#7A5E62' },
      f: { d: 'Noto Naskh Arabic', b: 'Noto Naskh Arabic', s: 'Aref Ruqaa' }, opening: 'trifold', opv: {burst: 'petals', label: 'بطاقة ثلاثية بختم زهرة', for: 'trifold'}, ambient: 'petals', density: 'low', orn: 'floral', hero: 'plain',
      lux: { btn: '#B07C84', dark: '#4A3236', leaf: ['#5F7A70', '#86A096', '#B5C9C0'], petal: '#F9DCDD', center: '#E2B9A0', ring: '#A0566A' } },
    { id: 'midnight', name: 'كحلي ملكي', tag: 'ليلي', layout: 'luxe', desc: 'كحلي عميق مع أغصان ذهبية ونجوم، لفرح المساء.',
      p: { bg: '#101828', card: '#16213A', ink: '#F3EBDD', accent: '#D7B46A', soft: '#1F2C4A', light: '#F3EBDD', muted: '#BDB3A2' },
      f: { d: 'Noto Naskh Arabic', b: 'Noto Naskh Arabic', s: 'Aref Ruqaa' }, opening: 'wreath', opv: {label: 'إكليل ليلي', for: 'wreath'}, ambient: 'stars', density: 'low', orn: 'floral', hero: 'plain', dark: true,
      lux: { btn: '#D7B46A', dark: '#0B1220', leaf: ['#B8954F', '#D7B46A', '#EAD39A'], petal: '#F3EBDD', center: '#D7B46A', line: 'rgba(0,0,0,.25)', ring: '#D7B46A' } },
    { id: 'sage', name: 'مريمية', tag: 'ربيعي', layout: 'luxe', desc: 'أخضر مريمية ناعم مع عصافير تطير فوق الصور.',
      p: { bg: '#F6F7F2', card: '#FFFFFF', ink: '#2E3A30', accent: '#4F6B55', soft: '#E3E9DE', light: '#FFFFFF', muted: '#5D6A5F' },
      f: { d: 'Noto Naskh Arabic', b: 'Noto Naskh Arabic', s: 'Aref Ruqaa' }, opening: 'book', opv: {title: 'كتاب حكايتنا', label: 'كتاب مجلّد بالذهب يُفتح', for: 'book'}, ambient: 'birds', density: 'low', orn: 'floral', hero: 'plain',
      lux: { btn: '#4F6B55', dark: '#2E3A30', leaf: ['#3F5A45', '#6E8A72', '#A3B9A2'], ring: '#4F6B55' } },
    // ---- «painted» designs (v0.10): artwork painted for Waad, see painted.js ----
    // ---- «almas»: real-time 3D scene behind the page (scene3d.js, almas.js) ----
    { id: 'almas', name: 'ألماس', tag: 'ثلاثي الأبعاد', layout: 'luxe', st: 'almas', theme: 'none', flora: false, desc: 'خاتمان وألماسة ولآلئ ثلاثية الأبعاد تتحرك مع التمرير، وصوركم في حلقة تدور. تُفتح من علبة خاتم مخملية.',
      p: { bg: '#F3E1DF', card: '#FFFAF7', ink: '#4A1F2E', accent: '#97405A', soft: '#F3DCDA', light: '#FFFFFF', muted: '#7A5560' },
      f: { d: 'Aref Ruqaa', b: 'Tajawal', s: 'Aref Ruqaa' }, opening: 'ringbox', ambient: 'none', orn: 'line', hero: 'plain', dark: false,
      lux: { btn: '#8A3350', dark: '#4A1F2E', leaf: ['#97405A', '#D9A0A8', '#E3BE82'], ring: '#B98A48', silk: ['#B77F8A', '#ECCBCB', '#FFF3EC'], box: '#7A1F3A', satin: '#F7E6DA' } },
    // ---- «injaz»: a graduation project, from the desk to the hall, real-time 3D (injaz3d.js, injaz.js) ----
    { id: 'injaz', name: 'إنجاز', tag: 'تخرّج', layout: 'luxe', st: 'injaz', theme: 'none', flora: false, dark: true, occ: ['project', 'graduation'], desc: 'دعوة لمناقشة مشروع التخرّج: مجلّد المشروع يُفتح على مكتبك ليلاً فيرتفع منه مخطط مضيء، ومع التمرير يصير مجسّماً حقيقياً حسب تخصّصك، ثم يقف على منصة الجامعة وتطير القبعات.',
      p: { bg: '#131F3F', card: '#17264C', ink: '#F7EFDD', accent: '#EBC071', soft: '#22345F', light: '#9FB6DE', muted: '#C3CBDD' },
      f: { d: 'El Messiri', b: 'Tajawal', s: 'El Messiri' }, opening: 'projectfolder', ambient: 'none', orn: 'line', hero: 'plain',
      lux: { btn: '#EBC071', dark: '#0C152D', leaf: ['#EBC071', '#8FD0FF', '#F7EFDD'], ring: '#EBC071', line: '#B9975C', desk: {} } },
    // ---- «layla»: a flowered gate open on a wedding hall, real-time 3D (layla3d.js, layla.js) ----
    { id: 'layla', name: 'ليلة العمر', tag: 'فاخر', layout: 'luxe', st: 'layla', theme: 'none', flora: false, desc: 'بوابة لؤلؤية كبيرة مزينة بالورد الأبيض والوردي تُفتح على قاعة زفاف مضاءة بالثريات، وفي المقدمة حرفا اسميكما بالذهب مع خاتمين وقلب كريستال. مع التمرير يدخل الضيف القاعة ويمشي على الممر الوردي حتى الكوشة.',
      p: { bg: '#F4ECDF', card: '#FFFDF8', ink: '#4A3520', accent: '#8F5F1F', soft: '#F8F1E6', light: '#FFFFFF', muted: '#7A6650' },
      f: { d: 'Gulzar', b: 'Tajawal', s: 'Gulzar' }, opening: 'weddinggate', ambient: 'none', orn: 'line', hero: 'plain', dark: false,
      lux: { btn: '#8F5F1F', dark: '#4A3520', leaf: ['#E9A5AE', '#D9A850', '#8AA377'], ring: '#D9A850', line: '#DDB878', gate: {} } },
    // ---- «ahd»: a heart-shaped love lock on a bridge, real-time 3D (ahd3d.js, ahd.js) ----
    { id: 'ahd', name: 'عَهد', tag: 'رومانسي', layout: 'luxe', st: 'ahd', theme: 'none', flora: false, desc: 'قفل حب على شكل قلب معلّق على جسر وقت الغروب، على كل نصف منه اسم. يفتحه المفتاح فيزهر الورد داخله، ثم يُقفل ويُرمى المفتاح في النهر، وتقفان معاً على الجسر تحت أضواء المساء.',
      p: { bg: '#F7D9D2', card: '#FFFAF6', ink: '#431722', accent: '#A01F3A', soft: '#FBEAE4', light: '#FFFFFF', muted: '#7A525A' },
      f: { d: 'Aref Ruqaa', b: 'Tajawal', s: 'Aref Ruqaa' }, opening: 'lovelock', ambient: 'none', orn: 'line', hero: 'plain', dark: false,
      lux: { btn: '#A01F3A', dark: '#431722', leaf: ['#A01F3A', '#E8A07E', '#D7A04E'], ring: '#D9A04A', line: '#DBA670', lock: { enamel: ['#7E0A22', '#E5263F'],
        a: { sky: ['#FFC9A6', '#F9BDB8', '#E6B4CC'], hill: '#A66F86', sun: '#FFD9A0', key: [.82, .64, .52], amb: [.5, .43, .47] },
        b: { sky: ['#EE8F72', '#8E5590', '#3A2B66'], hill: '#4A2F5C', sun: '#FFB878', key: [.34, .25, .28], amb: [.25, .21, .33], star: .8, night: .95 } } } },
    // ---- «wamid»: a theatre under glitter, two who dance on a stage of light, real-time 3D (wamid3d.js, wamid-models.js, wamid.js) ----
    { id: 'wamid', name: 'وَميض', tag: 'ملكي', layout: 'luxe', st: 'wamid', theme: 'none', flora: false, desc: 'دعوة مخبأة تحت البريق: ينفخ الضيف على الهاتف أو يمسح بإصبعه فيتطاير البريق الأحمر، وتنفتح ستارة مخمل على مسرح بحلقة من الضوء يرقص عليه العروسان، ويُكتب اسماكما بخط من نور. وتحت المسرح ساتان أحمر يحمل تفاصيل الدعوة، وفي النهاية يضيء قلب من النيون حولهما.',
      p: { bg: '#140405', card: '#2A0A0D', ink: '#FBE9E4', accent: '#FFB4A2', soft: '#3A1014', light: '#FFD9CE', muted: '#E6BFB6' },
      f: { d: 'Aref Ruqaa', b: 'Tajawal', s: 'Aref Ruqaa' }, opening: 'breath', opv: { for: 'breath', hint: 'انفخوا على البريق' }, ambient: 'none', orn: 'line', hero: 'plain', dark: true,
      lux: { btn: '#FFB4A2', dark: '#140405', leaf: ['#E0120E', '#FFB09C', '#FBE9E4'], ring: '#FFB4A2', line: '#C97F72', wamid: {} } },
    // ---- «hadil»: two doves fly from a marble terrace to the card, real-time 3D (hadil3d.js, hadil-models.js, hadil.js) ----
    { id: 'hadil', name: 'هَديل', tag: 'ملكي', layout: 'luxe', st: 'hadil', theme: 'none', flora: false, desc: 'شرفة رخام عند الغروب: يطلق العروسان حمامتين من تحت قوس الورد، فتتبع الكاميرا إحداهما إلى بطاقة بإطار بارز وشريط ساتان وختم وردة، وتُكتب الدعوة عليها كلمة كلمة. ومع التمرير تمشون على جسر البحيرة حتى قوس الورد، حيث ترسم الحمامتان قلباً حول الاسمين.',
      p: { bg: '#F3E3D6', card: '#FBF3EC', ink: '#4F2F1C', accent: '#84481F', soft: '#EBD5C4', light: '#FFFFFF', muted: '#6C4E3B' },
      f: { d: 'Aref Ruqaa', b: 'Tajawal', s: 'Aref Ruqaa' }, opening: 'dove', opv: { for: 'dove', hint: 'اضغطوا لإطلاق الحمام' }, ambient: 'none', orn: 'line', hero: 'plain', dark: false,
      lux: { btn: '#84481F', dark: '#4F2F1C', leaf: ['#8E8F4C', '#F6E6DA', '#D69A62'], ring: '#C9A36E', line: '#D2A98A', hadil: {} } },
    // ---- «waraq»: a palace of cut paper in an arched niche, real-time 3D (waraq3d.js, waraq-sheets.js, waraq.js) ----
    { id: 'waraq', name: 'وَرَق', tag: 'ملكي', layout: 'luxe', st: 'waraq', theme: 'none', flora: false, desc: 'قصر من الورق المقصوص والألوان المائية: تنفكّ صفحة مختومة بالشمع فيقف القصر قطعة قطعة، ويُفتح بابه على العروسين، ويهبط شريط اسميكما مع اللؤلؤ وعلبة الخاتمين. ومع التمرير تدخلون من الباب إلى القاعة فالحديقة فجسر البحيرة، حتى جوسق الورد في النهاية.',
      p: { bg: '#F1E7DE', card: '#FDF9F5', ink: '#4A3527', accent: '#8A5229', soft: '#F0E4DA', light: '#FFFFFF', muted: '#6B5545' },
      f: { d: 'Aref Ruqaa', b: 'Tajawal', s: 'Aref Ruqaa' }, opening: 'niche', ambient: 'none', orn: 'line', hero: 'plain', dark: false,
      lux: { btn: '#8A5229', dark: '#4A3527', leaf: ['#A3A896', '#F1CDB9', '#D69A62'], ring: '#C9A36E', line: '#CFA27C', waraq: {} } },
    // ---- «tiraz»: an invitation embroidered on linen by a sewing machine, real-time 3D (tiraz3d.js, tiraz.js) ----
    { id: 'tiraz', name: 'طِراز', tag: 'ملكي', layout: 'luxe', st: 'tiraz', theme: 'none', flora: false, desc: 'دعوة مطرّزة على الكتّان: إبرة ماكينة الخياطة تطرّز تاريخكم رقماً رقماً بلقطة قريبة ثم قلباً، وترجع الكاميرا فتظهر البطاقة كاملة بإطارها واسميكما وجوسق الحديقة. ومع التمرير تُطرَّز خاتمان وحمامتان وباقة، وفي النهاية يكتمل إكليل الورد حول اسميكما.',
      p: { bg: '#DDD4CA', card: '#FBF7F1', ink: '#46331F', accent: '#7A4E26', soft: '#EBE3DA', light: '#FFFFFF', muted: '#66513D' },
      f: { d: 'Aref Ruqaa', b: 'Tajawal', s: 'Aref Ruqaa' }, opening: 'needle', ambient: 'none', orn: 'line', hero: 'plain', dark: false,
      lux: { btn: '#7A4E26', dark: '#46331F', leaf: ['#B08D67', '#E6C3AB', '#D6C6A4'], ring: '#C9A36E', line: '#C2A07A', tiraz: {} } },
    // ---- «rawda»: a garden on the water behind an embroidered envelope, real-time 3D (rawda3d.js, rawda.js) ----
    { id: 'rawda', name: 'رَوْضة', tag: 'ملكي', layout: 'luxe', st: 'rawda', theme: 'none', flora: false, desc: 'ظرف من الساتان مطرّز بالأغصان واللؤلؤ وعليه حرفا اسميكما، تنفتح أطرافه واحداً بعد الآخر وتنزاح الستائر، فتظهر حديقة على الماء: قوس مورّد ونافورة وسرو وبجعتان، ويُكتب اسماكما بالذهب في السماء. مع التمرير نعبر القوس لقدّام من الصباح إلى الغروب، وفي النهاية تلتقي البجعتان بقلب.',
      p: { bg: '#F3E6D9', card: '#FFFAF4', ink: '#54381F', accent: '#94602B', soft: '#F9F0E6', light: '#FFFFFF', muted: '#7E6650' },
      f: { d: 'Aref Ruqaa', b: 'Tajawal', s: 'Aref Ruqaa' }, opening: 'satin', ambient: 'none', orn: 'line', hero: 'plain', dark: false,
      lux: { btn: '#94602B', dark: '#54381F', leaf: ['#C28E4C', '#EBD3B4', '#8A8A70'], ring: '#D9AE74', line: '#D6B48A', rawda: { a: { top: '#EAD9C8', hz: '#F3E3D2', key: '#FFE8D2', sun: 0.95, amb: '#F3E6DC', fill: 0.62, gnd: '#D9BFA6', deep: '#CDB59C' }, b: { top: '#E6C8A8', hz: '#F6D8B4', key: '#FFD3A2', sun: 1.05, amb: '#EBD3BE', fill: 0.6, gnd: '#C69B74', deep: '#B98F68' }, c: { stone: '#F2E2D5', stone2: '#EAD6C6', cyp: '#737A5C', tree: '#D3AE92' } } } },
    // ---- «bahw»: a palace hall with a wreath of roses round the names, real-time 3D (bahw3d.js, bahw.js) ----
    { id: 'bahw', name: 'بَهْو', tag: 'ملكي', layout: 'luxe', st: 'bahw', theme: 'none', flora: false, desc: 'باب قصر مذهّب يُفتح فيفيض منه النور، وندخل بهواً من الأقواس والورد الأبيض، فيجتمع الورد إكليلاً حول اسميكما بحروف من ذهب. مع التمرير نعبر الإكليل ونمشي لقدّام بين الورد والشموع، وفي آخر القاعة يجتمع الإكليل حول اسميكما من جديد.',
      p: { bg: '#F4E7D3', card: '#FFFBF4', ink: '#4A3320', accent: '#8F5E1C', soft: '#FAF1E2', light: '#FFFFFF', muted: '#7C6650' },
      f: { d: 'Aref Ruqaa', b: 'Tajawal', s: 'Aref Ruqaa' }, opening: 'palace', ambient: 'none', orn: 'line', hero: 'plain', dark: false,
      lux: { btn: '#8F5E1C', dark: '#4A3320', leaf: ['#B98535', '#E9C88C', '#7E9468'], ring: '#D9A650', line: '#D6AC66', bahw: {
        a: { key: '#FFDFB8', sun: 1.75, amb: '#F4D8BC', fill: .68, fog: '#E9C096', sky: '#FFF3E0', shine: 1, lit: .16, end: .42 },
        b: { key: '#8A78A0', sun: .5, amb: '#9C8A8C', fill: .5, fog: '#A9805E', sky: '#6A6494', shine: .6, lit: .62, end: .5 } } } },
    // ---- «ufuq»: a balloon flight over a valley, real-time 3D (ufuq3d.js, ufuq.js) ----
    { id: 'ufuq', name: 'أُفُق', tag: 'ثلاثي الأبعاد', layout: 'luxe', st: 'ufuq', theme: 'none', flora: false, desc: 'منطاد مكتوب عليه اسماكما يطير بكما فوق وادٍ وقت الصباح. مع التمرير يعلو فوق الغيوم فتظهر أسماؤكما مزروعة ورداً في الأرض، ثم يحلّ المساء وتضيء المناطيد في السماء.',
      p: { bg: '#D5E6EE', card: '#FFFCF6', ink: '#1B3247', accent: '#A63A24', soft: '#EAF2F4', light: '#FFFFFF', muted: '#586A78' },
      f: { d: 'Aref Ruqaa', b: 'Tajawal', s: 'Aref Ruqaa' }, opening: 'balloon', ambient: 'none', orn: 'line', hero: 'plain', dark: false,
      lux: { btn: '#B5432C', dark: '#1E3549', leaf: ['#B5432C', '#F3A43C', '#3F86B4'], ring: '#D9A04A', line: '#D2A35C', sky: { env: ['#D9503A', '#F2A33A', '#FFF6E6', '#D69A34', '#1E3A56'],
        a: { sky: ['#F6E8D8', '#B4D8EB', '#8FC4E2'], hill: '#7E9DB6', sun: '#FFE9BE', key: [.78, .66, .5], amb: [.46, .52, .6] },
        b: { sky: ['#E08C78', '#5E5C9C', '#1E2D60'], hill: '#333B68', sun: '#FFC088', key: [.2, .17, .26], amb: [.17, .19, .34], star: .9, night: .95 } } } },
    // ---- «wisal»: two swans on a lake whose necks close into a heart, real-time 3D (wisal3d.js, wisal.js) ----
    { id: 'wisal', name: 'وِصال', tag: 'ثلاثي الأبعاد', layout: 'luxe', st: 'wisal', theme: 'none', flora: false, desc: 'بجعتان على بحيرة وقت الغروب، تقتربان حتى يرسم عنقاهما قلباً أمام الشمس. ومع التمرير تسبحان وترسمان على الماء قلباً من الشموع حول اسميكما، وترتفع الفوانيس في السماء.',
      p: { bg: '#F7DDD6', card: '#FFFBF8', ink: '#4B2735', accent: '#A8435F', soft: '#FBEAE5', light: '#FFFFFF', muted: '#7A5A62' },
      f: { d: 'Aref Ruqaa', b: 'Tajawal', s: 'Aref Ruqaa' }, opening: 'swans', ambient: 'none', orn: 'line', hero: 'plain', dark: false,
      lux: { btn: '#93384F', dark: '#4B2735', leaf: ['#A8435F', '#E9A6B2', '#E6B56A'], ring: '#D29A6A', line: '#D9A184', lake: {
        a: { sky: ['#FFB98C', '#F8BDB4', '#F6DAD6'], hill: '#A05C74', sun: '#FFD7A0', deep: '#B9798C', key: [.5, .42, .4], amb: [.5, .45, .48] },
        b: { sky: ['#F59A78', '#A85C86', '#453468'], hill: '#3C2A54', sun: '#FFC98C', deep: '#3A2A55', key: [.5, .36, .38], amb: [.3, .25, .36], star: .5 } } } },
    // ---- «miraat»: a wedding; a mirror that shows the evening before it comes, real-time (miraat-hall.js, miraat3d.js, miraat.js) ----
    { id: 'miraat', name: 'مِرآة', tag: 'زفاف', layout: 'luxe', st: 'miraat', theme: 'none', flora: false, dark: false, occ: ['wedding'], desc: 'في النهار فستان ينتظر على حامله أمام مرآة مذهّبة. المسوها فتتموّج، وتُريكم الليلة قبل موعدها: القاعة نفسها بثرياتها وشموعها، والعروس بالفستان نفسه إلى جانب العريس. ثم يدخل الضيف من الزجاج إلى الحفل. وضوء الغرفة يصير ذهبياً كلما اقترب الموعد.',
      p: { bg: '#EFE0D2', card: '#FFFCF7', ink: '#3A2720', accent: '#8B5626', soft: '#F7EDE3', light: '#FFFFFF', muted: '#6E5B50' },
      f: { d: 'Aref Ruqaa', b: 'Tajawal', s: 'Aref Ruqaa' }, opening: 'mirrorgate', opv: { for: 'mirrorgate', hint: 'المسوا المرآة', label: 'مرآة عادية تعكس الغرفة، ولمسة واحدة تُريكم ليلة الزفاف' }, ambient: 'none', orn: 'line', hero: 'plain',
      lux: { btn: '#8B5626', dark: '#3A2720', leaf: ['#D9B36A', '#F6E7D2', '#C48F84'], ring: '#8B5626', line: '#D9B36A', gd: '#D9B36A', veil: '#24140B', c1: '#FFFDF9', c2: '#F8EEE2', c3: '#F1E3D2', hall: {} } },
    // ---- «finjan»: an engagement, a signing; the cup that waits for the answer, with two rings on its ground, real-time (finjan-kit.js, finjan3d.js, finjan.js) ----
    { id: 'finjan', name: 'فِنجان', tag: 'خطوبة', layout: 'luxe', st: 'finjan', theme: 'none', flora: false, dark: true, occ: ['engagement', 'katb'], desc: 'في الجاهة يوضع الفنجان ولا يُشرب حتى يأتي الجواب. تميل الدلّة وتصبّ القهوة أمام الضيف، وكلما نزل في الدعوة نزلت القهوة معه وصفا لونها، حتى يلمع في القاع خاتمان: «والجواب: نعم». ثم تعود الدلّة وتُصبّ القهوة للجميع. واسما الخطيبين منقوشان على الصينية.',
      p: { bg: '#1B0D06', card: '#33190D', ink: '#FFF1DB', accent: '#F0C078', soft: '#452414', light: '#FFF6E8', muted: '#E2C8A8' },
      f: { d: 'Aref Ruqaa', b: 'Tajawal', s: 'Aref Ruqaa' }, opening: 'finjanpour', opv: { for: 'finjanpour', hint: 'المسوا الدلّة', label: 'دلّة تميل وتصبّ القهوة في فنجان، ثم تظهر الأسماء' }, ambient: 'none', orn: 'geometric', hero: 'plain',
      lux: { btn: '#F0C078', dark: '#1B0D06', leaf: ['#D2A24A', '#FFF1DB', '#8E2B2B'], ring: '#D2A24A', line: '#A87A3A', gd: '#D2A24A', veil: '#1D0E07', c1: '#3B1E10', c2: '#26120A', c3: '#1B0C06', cup: {} } },
    // ---- «mukhattat»: a graduation project; one drawing that folds along its own lines and stands up, real-time (mukhattat-sheet.js, mukhattat3d.js, mukhattat.js) ----
    { id: 'mukhattat', name: 'مُخطّط', tag: 'مشروع تخرّج', layout: 'luxe', st: 'mukhattat', theme: 'none', flora: false, dark: true, occ: ['project', 'graduation'], desc: 'مخطط مشروعك على ورقة زرقاء واحدة: يكمل القلم رسمها، ثم تنطوي من خطوطها فيقوم المشروع واقفاً من الورقة نفسها، ويضيء من نوافذه. لكل تخصص ورقته: عمارة، برمجة، ميكانيك، طب، وفكرة. ويمكن لضيوفك تنزيل الورقة وطباعتها وطيّها فعلاً.',
      p: { bg: '#141A26', card: '#17355F', ink: '#F2F6FD', accent: '#A9CBF7', soft: '#1D3F70', light: '#FFFFFF', muted: '#C4D3E8' },
      f: { d: 'Reem Kufi', b: 'Tajawal', s: 'Reem Kufi' }, opening: 'popsheet', opv: { for: 'popsheet', hint: 'المسوا المخطط', label: 'القلم يكمل المخطط، ثم تنطوي الورقة فيقوم المشروع منها' }, ambient: 'none', orn: 'line', hero: 'plain',
      lux: { btn: '#A9CBF7', dark: '#10233F', leaf: ['#A9CBF7', '#F2F6FD', '#F3C66B'], ring: '#A9CBF7', line: '#8FB4E8', gd: '#8FB4E8', veil: '#101724', hv: 'rgba(10,14,24,.92)', hs: 'rgba(14,18,28,.92)', gl2: '#F6CF8E', c1: '#1B4379', c2: '#163763', room: {} } },
    // ---- «hilal»: an iftar or suhoor in Ramadan; the crescent over an old town, real-time (hilal3d.js, hilal.js) ----
    { id: 'hilal', name: 'هِلال', tag: 'رمضان', layout: 'luxe', st: 'hilal', theme: 'none', flora: false, dark: true, occ: ['ramadan'], desc: 'على سطوح مدينة قديمة ناس يتحرّون الهلال. تنزّلون ضوء الغروب فيبين رفيعاً في الغرب، ثم يمر السحور والنهار حتى أذان المغرب، ومع ومضة المدفع تُفرش مائدة واحدة على طول الحارة. لدعوات الإفطار والسحور.',
      p: { bg: '#1B2A4A', card: '#17264A', ink: '#F6EEDD', accent: '#F2C879', soft: '#243660', light: '#FFF6E6', muted: '#C9CDE0' },
      f: { d: 'Reem Kufi', b: 'Tajawal', s: 'Reem Kufi' }, opening: 'crescentsight', opv: { for: 'crescentsight', hint: 'نزّلوا ضوء الغروب', label: 'تعتم السماء فيبين الهلال رفيعاً في الغرب، وتضيء النوافذ بيتاً بعد بيت' }, ambient: 'none', orn: 'geometric', hero: 'plain',
      lux: { btn: '#F2C879', dark: '#101A33', leaf: ['#F2C879', '#3FB0A0', '#E8603C'], ring: '#F2C879', line: '#B9863C', gd: '#F2C879', veil: '#101A36', vl: '#0D1630', glass: 'rgba(16,28,58,.86)', sky: { top: '#0A1638', mid: '#1F3263', hor: '#4A4F7C' } } },
    // ---- «eidiyya»: an Eid morning; the coin of the children's gift rolls through the lane, real-time (eidiyya3d.js, eidiyya.js) ----
    { id: 'eidiyya', name: 'عيديّة', tag: 'عيد', layout: 'luxe', st: 'eidiyya', theme: 'none', flora: false, dark: false, occ: ['eid'], desc: 'تشدّون طرف منديل الجدة فتنفلت قطعة العيدية وتتدحرج في حارة العيد، وتمشي الكاميرا خلفها على الأرض: التاريخ بالطبشور، وكعك العيد، والمراجيح، ثم تقفز عن الدرجة وتستقر وعليها اسم العائلة. للعيد والمعايدة ولمّة الأهل.',
      p: { bg: '#F7D58C', card: '#FFFDF6', ink: '#17404A', accent: '#B0361F', soft: '#FDF1D3', light: '#FFFDF6', muted: '#4F6A70' },
      f: { d: 'Reem Kufi', b: 'Tajawal', s: 'Reem Kufi' }, opening: 'coinroll', opv: { for: 'coinroll', hint: 'اسحبوا طرف المنديل', label: 'تلين العقدة فتقع القطعة على البلاط وترن، ثم تتدحرج نحو الباب إلى شمس العيد' }, ambient: 'none', orn: 'geometric', hero: 'plain',
      lux: { btn: '#B0361F', dark: '#17404A', leaf: ['#B0361F', '#F4B63A', '#2F97A0'], ring: '#B0361F', line: '#C78A2F', gd: '#B0361F', veil: '#FDF1D3', vl: '#FDF1D3', glass: '#FFFDF6' } },
    // ---- «fanoos»: a Ramadan evening; a brass sheet punched into a lantern that lights one room, real-time (fanoos3d.js, fanoos.js) ----
    { id: 'fanoos', name: 'فانوس', tag: 'رمضان', layout: 'luxe', st: 'fanoos', theme: 'none', flora: false, dark: true, occ: ['ramadan'], desc: 'تطرقون صفيحة نحاس بالمسمار فتلتف فانوساً، وترمي ثقوبه الحكاية على جدران المجلس. يديره الضيف بإصبعه، وفي الختام يجتمع الضوء المبعثر على الحائط فتُقرأ الدعوة. لدعوات رمضان والغبقة والسهرة.',
      p: { bg: '#3A1F2E', card: '#4A2A3B', ink: '#FFF1E2', accent: '#F0B46A', soft: '#54303F', light: '#FFF8EC', muted: '#E0C4C4' },
      f: { d: 'Reem Kufi', b: 'Tajawal', s: 'Reem Kufi' }, opening: 'tinpunch', opv: { for: 'tinpunch', hint: 'اطرقوا على النحاس', label: 'كل طرقة تفتح ثقوباً يخرج منها الضوء، ثم تلتف الصفيحة فانوساً وترتفع' }, ambient: 'none', orn: 'geometric', hero: 'plain',
      lux: { btn: '#F0B46A', dark: '#241018', leaf: ['#F0B46A', '#2E9E7A', '#C23B55'], ring: '#F0B46A', line: '#A8642A', gd: '#F0B46A', veil: '#241018', vl: '#1C0C14', glass: 'rgba(38,18,28,.86)', room: {} } },
    // ---- «sirr»: a gender reveal; two inks in a globe of water, real-time (sirr3d.js, sirr.js) ----
    { id: 'sirr', name: 'السِّر', tag: 'مواليد', layout: 'luxe', st: 'sirr', theme: 'none', flora: false, dark: false, occ: ['reveal'], desc: 'كرة زجاج في غرفة الطفل، فيها حبر وردي وحبر أزرق يلتفان ولا يغلب أحدهما. يلمس الضيف مكعب «بنت» أو «ولد» فتدخل سحابة من لونه، ولون الكرة هو رأي الضيوف كلهم. ويوم يعلن الوالدان تمتلئ الكرة والغرفة بلون النتيجة. لتحديد جنس المولود.',
      p: { bg: '#F6EBDD', card: '#FFFCF7', ink: '#45303B', accent: '#A33E60', soft: '#FBF1E6', light: '#FFFFFF', muted: '#715B64' },
      f: { d: 'Marhey', b: 'Tajawal', s: 'Marhey' }, opening: 'inkglobe', opv: { for: 'inkglobe', hint: 'المسوا الكرة', label: 'خيط وردي وخيط أزرق يلتفان في كرة الزجاج، والسؤال فوقها' }, ambient: 'none', orn: 'geometric', hero: 'plain',
      lux: { btn: '#A33E60', dark: '#45303B', leaf: ['#F28BA9', '#74B6EC', '#E9D3B4'], ring: '#D9A95C', line: '#C99C5E', gd: '#C4934A', veil: '#FBF3E8', hv: 'rgba(255,250,242,.92)', hs: 'rgba(255,250,241,.92)', room: {} } },
    // ---- «kusoof»: an engagement; the eclipsed sun is the stone of the ring, real-time (kusoof3d.js, kusoof.js) ----
    { id: 'kusoof', name: 'كُسوف', tag: 'خطوبة', layout: 'luxe', st: 'kusoof', theme: 'none', flora: false, dark: true, occ: ['engagement', 'katb'], desc: 'خاتم بلا حجر على شاطئ مبلل. يلمس الضيف فيغطي القمر الشمس، وتبقى نقطة ضوء واحدة على حلقة رقيقة: الشمس صارت ألماسة الخاتم، والاسمان داخله. القمر يتحرك بالإصبع فيتغير ضوء المكان كله. للخطوبة وكتب الكتاب.',
      p: { bg: '#2B1D47', card: '#2A1B42', ink: '#FFF1DC', accent: '#F7BE74', soft: '#3B2653', light: '#FBE9D6', muted: '#DCCBDD' },
      f: { d: 'Ruwudu', b: 'Tajawal', s: 'Ruwudu' }, opening: 'diamondring', opv: { for: 'diamondring', hint: 'المسوا الشمس', label: 'القمر يغطي الشمس فتصير ألماسة الخاتم، والاسمان داخله' }, ambient: 'none', orn: 'geometric', hero: 'plain',
      lux: { btn: '#F7BE74', dark: '#1B1130', leaf: ['#F7BE74', '#C77BA8', '#FFF1DC'], ring: '#E2A54E', line: '#C98A35', gd: '#E8B45C', veil: '#1D1233', cor: '#DCE6FF', moon: '#130B24', sun: '#FFE7B0', li: '#FFE9CB', la: '#FFF6E6', hv: 'rgba(40,18,62,.85)', hs: 'rgba(18,10,22,.9)', c1: '#33204F', c2: '#21143A', sea: {} } },
    // ---- «itr»: a flask of scent in two colours that become one, a film rendered beforehand (film.js, itr.js) ----
    { id: 'itr', name: 'عِطر', tag: 'فيلم', layout: 'luxe', st: 'itr', theme: 'none', flora: false, desc: 'قارورة عطر من لونين لا يمتزجان وحدهما. يلمسها الضيف فتدور، ويلتف اللونان ويصيران لونًا واحدًا، ويصل الملصق وعليه الاسمان: اثنان صارا عطرًا واحدًا. فيلم حقيقي يتبع الإصبع إلى الخاتمين، ثم إلى داخل الزجاج، ثم إلى الورد والعود والياسمين. للعرس وللخطوبة.',
      p: { bg: '#E6BBB4', card: '#FFFBF6', ink: '#4A2229', accent: '#96304C', soft: '#FBEBE6', light: '#FFFFFF', muted: '#643F4A' },
      f: { d: 'Reem Kufi', b: 'Tajawal', s: 'Reem Kufi' }, opening: 'perfumemist', opv: { for: 'perfumemist', hint: 'المسوا القارورة', label: 'قارورة عطر تدور فيمتزج لوناها، ويصل الملصق وعليه الاسمان' }, ambient: 'none', orn: 'geometric', hero: 'plain', dark: false,
      lux: { btn: '#96304C', dark: '#4A2229', leaf: ['#96304C', '#C39A4C', '#E08A9A'], ring: '#C39A4C', line: '#D9A090', gd: '#B98440', veil: '#FBECE7', liq: ['#F4B06A', '#EA7690', '#A0525F'], cdi: '#4A1524', li: '#4A2A30', la: '#8A2843' } },
    // ---- «tabaqat»: a wedding cake to climb, real-time 3D (tabaqat3d.js, tabaqat.js) ----
    { id: 'tabaqat', name: 'طبقات', tag: 'ثلاثي الأبعاد', layout: 'luxe', st: 'tabaqat', theme: 'none', flora: false, desc: 'كعكة عرس تحت غطاء زجاجي. يرتفع الغطاء، ويصعد الضيف حولها طبقة بعد طبقة: حديقة من المرينغ والورد، ثم بحيرة من سكر فيها قارب، ثم قاعة بنجفة ذهبية، حتى يصل إلى العروسين على القمة أمام حلقة ذهبية تحمل اسميهما.',
      p: { bg: '#F3D9D3', card: '#FFFCF8', ink: '#4B2530', accent: '#9A3652', soft: '#FBECE9', light: '#FFFFFF', muted: '#73515B' },
      f: { d: 'Aref Ruqaa', b: 'Tajawal', s: 'Aref Ruqaa' }, opening: 'cakedome', ambient: 'none', orn: 'geometric', hero: 'plain', dark: false,
      lux: { btn: '#9A3652', dark: '#4B2530', leaf: ['#9A3652', '#C39A4C', '#D98FA0'], ring: '#C39A4C', line: '#D98FA0', gd: '#C39A4C', veil: '#FBEDE8', sea: {
        a: { key: [.98, .88, .80], amb: [.42, .38, .39], hz: '#F6DCD6', md: '#EFC6C2', tp: '#D9A3A8', sunc: [1.1, .85, .70] },
        b: { key: [1.02, .84, .66], amb: [.42, .36, .35], hz: '#FBE0CC', md: '#F2C2B4', tp: '#D79A9C', sunc: [1.25, .90, .60] } } } },
    // ---- «ghaith»: a glasshouse in the rain, then the sun and everything opens, real-time 3D (ghaith3d.js, ghaith.js) ----
    { id: 'ghaith', name: 'غيث', tag: 'ثلاثي الأبعاد', layout: 'luxe', st: 'ghaith', theme: 'none', flora: false, desc: 'لوح زجاج يغطيه البخار والمطر. تمسحه يد فيظهر بيت زجاج مضيء وسط حديقة رمادية، والأسماء على زجاجه. ينفتح بابه ويدخل الضيف بين الأصص والورد، ثم يتوقف المطر وتدخل الشمس ويتفتح كل شيء حتى مائدة العرس وحلقة الورد.',
      p: { bg: '#CBD5D4', card: '#FFFEF9', ink: '#22362F', accent: '#8E3A50', soft: '#EDF1EE', light: '#FFFFFF', muted: '#4C6058' },
      f: { d: 'Aref Ruqaa', b: 'Tajawal', s: 'Aref Ruqaa' }, opening: 'rainpane', ambient: 'none', orn: 'geometric', hero: 'plain', dark: false,
      lux: { btn: '#8E3A50', dark: '#22362F', leaf: ['#8E3A50', '#B9954F', '#5E8A6E'], ring: '#B9954F', line: '#5E8A6E', gd: '#B9954F', veil: '#EFF3F0', sea: {
        a: { key: [.26, .30, .34], amb: [.30, .35, .39], hz: '#C6D2D6', md: '#93A5AF', tp: '#6F838F', sunc: [.2, .2, .2] },
        b: { key: [1.22, .98, .72], amb: [.38, .39, .38], hz: '#FFF0D2', md: '#BFDCEA', tp: '#7FB2D8', sunc: [1.3, 1.0, .65] } } } },
    // ---- «taous»: a peacock opens its train round the names, still water, a heart of feathers, real-time 3D (taous3d.js, taous.js) ----
    { id: 'taous', name: 'طاووس', tag: 'ثلاثي الأبعاد', layout: 'luxe', st: 'taous', theme: 'none', flora: false, desc: 'طاووس أبيض في حديقة قصر عند الصباح. لمسة ترفع ذيله فينفتح ريشةً ريشة حول الاسمين، ثم ينشق الريش ويدخل منه الضيف: ماء ساكن بين السرو، طواويس على الرخام، وفي الآخر قلب من الريش يقف العروسان تحته.',
      p: { bg: '#E3E6D8', card: '#FFFEF8', ink: '#1E332B', accent: '#1F5A4C', soft: '#F1F1E6', light: '#FFFFFF', muted: '#4F6258' },
      f: { d: 'Aref Ruqaa', b: 'Tajawal', s: 'Aref Ruqaa' }, opening: 'trainopen', ambient: 'none', orn: 'geometric', hero: 'plain', dark: false,
      lux: { btn: '#1F5A4C', dark: '#1E332B', leaf: ['#1F5A4C', '#C39A4C', '#E3B0AC'], ring: '#C39A4C', line: '#C39A4C', gd: '#C39A4C', veil: '#F3F3E8', sea: {
        a: { key: [1.08, 1.0, .87], amb: [.37, .39, .41], hz: '#FBEFD6', md: '#CFE0DC', tp: '#93B9CC', sunc: [1.2, 1.0, .7] },
        b: { key: [1.12, .86, .62], amb: [.35, .34, .36], hz: '#FFDDB8', md: '#E3CFCB', tp: '#9DB2CF', sunc: [1.3, .9, .6] } } } },
    // ---- «safar»: a train over a viaduct at sunset, fields of roses from a compartment, a tunnel, the night, a station, real-time 3D (safar3d.js, safar.js) ----
    { id: 'safar', name: 'سفر', tag: 'ثلاثي الأبعاد', layout: 'luxe', st: 'safar', theme: 'none', flora: false, desc: 'قطار عنابي بخطوط ذهب يعبر جسرًا فوق البحر عند الغروب. تطلقون الصافرة فينطلق. مع التمرير تدخلون مقصورته، تمر حقول الورد في النافذة، ثم نفق وليل مضيء، حتى محطة زجاجية ينتظر فيها العروسان تحت لافتة باسميهما.',
      p: { bg: '#F0D3C6', card: '#FFFAF4', ink: '#42181F', accent: '#7E1C2E', soft: '#FAEBE2', light: '#FFFFFF', muted: '#6B4A4E' },
      f: { d: 'Aref Ruqaa', b: 'Tajawal', s: 'Aref Ruqaa' }, opening: 'traindepart', ambient: 'none', orn: 'geometric', hero: 'plain', dark: false,
      lux: { btn: '#7E1C2E', dark: '#42181F', leaf: ['#7E1C2E', '#B98842', '#D98A96'], ring: '#B98842', line: '#B98842', veil: '#F9E9DF', sea: {
        a: { key: [1.20, .82, .60], amb: [.36, .32, .37], hz: '#FFD2B4', md: '#DDA6BC', tp: '#8E9CCB', sunc: [1.3, .8, .5], gr: '#6E7C9C' },
        b: { key: [.34, .34, .52], amb: [.17, .165, .25], hz: '#5E4A78', md: '#2C2A5E', tp: '#10143A', sunc: [.3, .3, .4], gr: '#2A3560' } } } },
    // ---- «fusayfisa»: a wall of glazed tiles that puts itself together, a golden star that opens on a courtyard, real-time 3D (fusayfisa3d.js, fusayfisa.js) ----
    { id: 'fusayfisa', name: 'فسيفساء', tag: 'ثلاثي الأبعاد', layout: 'luxe', st: 'fusayfisa', theme: 'none', flora: false, desc: 'قطع زليج معلقة في الهواء. تلمسونها فتطير كل قطعة إلى مكانها حول نجمة ذهبية تحمل اسميكما. مع التمرير تنفتح النجمة ونعبر منها إلى صحن دار: ماء يجري، نافورة، أشجار برتقال، وإيوان يقف فيه العروسان.',
      p: { bg: '#EFE6D5', card: '#FFFCF4', ink: '#15362B', accent: '#0E6148', soft: '#F8F1E3', light: '#FFFFFF', muted: '#4B6157' },
      f: { d: 'Aref Ruqaa', b: 'Tajawal', s: 'Aref Ruqaa' }, opening: 'tilegather', ambient: 'none', orn: 'geometric', hero: 'plain', dark: false,
      lux: { btn: '#0E6148', dark: '#15362B', leaf: ['#0E6148', '#C9973E', '#1F4F9C'], ring: '#C9973E', line: '#C9973E', veil: '#F4ECDD', sea: {
        a: { key: [1.10, .96, .74], amb: [.33, .345, .375], hz: '#FBE9C8', md: '#BFE0E8', tp: '#5FA6D2', sunc: [1.2, 1.0, .7] },
        b: { key: [1.12, .82, .52], amb: [.33, .315, .345], hz: '#FFDDA6', md: '#D8CFC8', tp: '#6E9CC8', sunc: [1.3, .9, .5] } } } },
    // ---- «sura»: a walk by night through the desert, from a gate of palms along a trail of lanterns to a tent, real-time 3D (sura3d.js, sura.js) ----
    { id: 'sura', name: 'سُرى', tag: 'ثلاثي الأبعاد', layout: 'luxe', st: 'sura', theme: 'none', flora: false, desc: 'رحلة ليلية في الصحراء. تبدأ الكاميرا قرب الرمل، تصعد ظهر الكثيب، ثم يظهر الأفق: درب فوانيس نحاسية يضاء واحدًا بعد الآخر حتى خيمة مضاءة. مع التمرير تمر قافلة، وواحة تعكس النجوم، ومجلس حول النار ينتظر عنده العروسان.',
      p: { bg: '#141B3E', card: '#182046', ink: '#FBF1DF', accent: '#F2C178', soft: '#232C58', light: '#F6DDB0', muted: '#CBCBE0' },
      f: { d: 'Aref Ruqaa', b: 'Tajawal', s: 'Aref Ruqaa' }, opening: 'dunerise', ambient: 'none', orn: 'line', hero: 'plain', dark: true,
      lux: { btn: '#F2C178', dark: '#0C1230', leaf: ['#F2C178', '#B9714A', '#FBF1DF'], ring: '#E0AC64', line: '#D9A25E', veil: '#111838', foot: 'rgba(6,8,30,.5)', sea: { dark: 1,
        a: { key: [.50, .58, .98], amb: [.115, .125, .24], hz: '#6A4A70', md: '#2A2F68', tp: '#0B1236', sunc: [.95, .95, 1.0] },
        b: { key: [.44, .52, .95], amb: [.10, .11, .23], hz: '#54406E', md: '#20265C', tp: '#080D2A', sunc: [.95, .95, 1.0] } } } },
    // ---- «hareer»: a silk way through a garden to a pavilion by a lake, set like a fashion magazine, real-time 3D (hareer3d.js, hareer.js) ----
    { id: 'hareer', name: 'حرير', tag: 'ثلاثي الأبعاد', layout: 'luxe', st: 'hareer', theme: 'none', flora: false, desc: 'ستارة حرير مغلقة ينفذ منها ضوء الغروب. تلمسونها فتنفتح طبقة بعد طبقة، ويطير شريط يترك اسميكما بالذهب. مع التمرير نمشي تحت الستائر بين الورد والشموع وريش البامباس، حتى سرادق على بحيرة يقف فيه العروسان عند المساء.',
      p: { bg: '#F1E4D0', card: '#FFFCF6', ink: '#3B2A1E', accent: '#7E5330', soft: '#FAF2E5', light: '#FFFFFF', muted: '#6B5646' },
      f: { d: 'El Messiri', b: 'Tajawal', s: 'El Messiri' }, opening: 'silkdraw', ambient: 'none', orn: 'line', hero: 'plain', dark: false,
      lux: { btn: '#7E5330', dark: '#3B2A1E', leaf: ['#7E5330', '#E2C79E', '#C99A5C'], ring: '#B98A54', line: '#B98A54', sea: {
        a: { key: [1.75, 1.06, .62], amb: [.50, .40, .38], hz: '#FBB878', md: '#E59A86', tp: '#8391C0', sunc: [1.3, .70, .34] },
        b: { key: [1.15, .62, .44], amb: [.36, .32, .46], hz: '#F2A07A', md: '#A97098', tp: '#454C86', sunc: [1.1, .5, .30] } } } },
    // ---- «mahara»: a shell on quiet water, a pearl that mirrors it, two rings and a strand, real-time 3D (mahara3d.js, mahara.js) ----
    { id: 'mahara', name: 'مَحارة', tag: 'ثلاثي الأبعاد', layout: 'luxe', st: 'mahara', theme: 'none', flora: false, desc: 'صدفة مغلقة بين المرجان تلمسونها فتنفتح، وترتفع لؤلؤتها ويغمر ضوؤها الشاشة، فتظهر حديقة تحت الماء: قوس من المرجان والأزهار بينه اسماكما بالذهب. مع التمرير نسبح لقدّام فوق صدفة الخاتمين إلى الأعماق بين قناديل مضيئة، وفي النهاية يلتقي فرسا البحر تحت القوس الأخير.',
      p: { bg: '#F3DACF', card: '#FFFBF7', ink: '#46294A', accent: '#8A3F66', soft: '#FBEDE6', light: '#FFFFFF', muted: '#6C5570' },
      f: { d: 'Aref Ruqaa', b: 'Tajawal', s: 'Aref Ruqaa' }, opening: 'shellopen', ambient: 'none', orn: 'line', hero: 'plain', dark: false,
      lux: { btn: '#8A3F66', dark: '#46294A', leaf: ['#8A3F66', '#E9B4BE', '#D9AE62'], ring: '#D2A072', line: '#D2A072', sea: { a: { top: '#E9BDBB', hz: '#F8DFD2', key: '#FFEBDA', sun: .98, amb: '#F6DEDC', fill: .60, gnd: '#D9A9A2', sand: '#F6DFCD' },
        b: { top: '#A98AA8', hz: '#F0B9A2', key: '#FFCFAE', sun: .82, amb: '#D9B6C8', fill: .52, gnd: '#A87488', sand: '#EBC4AC' },
        m: { top: '#3E3A78', hz: '#8E7FB6', key: '#CFC6F6', sun: .50, amb: '#A99AD0', fill: .50, gnd: '#5E4E8C', sand: '#B7A2C8' },
        c: { stone: '#F8EBE3' } } } },
    // ---- «manara»: a lighthouse whose beam writes the names, a boat, a winding stair and the great lens, real-time 3D (manara3d.js, manara.js) ----
    { id: 'manara', name: 'مَنارة', tag: 'ثلاثي الأبعاد', layout: 'luxe', st: 'manara', theme: 'none', flora: false, desc: 'شرفة على البحر وقت الغروب، قوسها مغطى بالورود وبينه اسماكما بالذهب. نعبر القوس فوق ممر من الفوانيس بين أشرعة ودلافين، خلف قارب العروسين إلى المنارة، ونصعد الدرج الحلزوني إلى الضوء، ثم نعود ليلاً إلى القوس والعروسان تحته والألعاب النارية فوق الخليج.',
      p: { bg: '#F2C4B4', card: '#FFFAF5', ink: '#2B2B4A', accent: '#8E384D', soft: '#F9E5DC', light: '#FFFFFF', muted: '#5F5974' },
      f: { d: 'Aref Ruqaa', b: 'Tajawal', s: 'Aref Ruqaa' }, opening: 'lightbeam', ambient: 'none', orn: 'line', hero: 'plain', dark: false,
      lux: { btn: '#8E384D', dark: '#2B2B4A', leaf: ['#8E384D', '#E7A0A8', '#D9AE62'], ring: '#D2A45C', line: '#D2A45C', sea: {
        a: { sky: ['#FFBE98', '#C97BAE', '#4A4794'], deep: '#2A2A5E', sun: '#FFB583', key: [.98, .62, .5], amb: [.3, .27, .46], star: .25 },
        b: { sky: ['#C9789A', '#5D4C9A', '#1E2156'], deep: '#151A44', sun: '#E98A8E', key: [.44, .36, .56], amb: [.2, .2, .4], star: .9, pw: 1.15 } } } },
    // ---- «lahn»: a music box that is wound, opens, and whose porcelain couple come to life, real-time 3D (lahn3d.js, lahn.js) ----
    { id: 'lahn', name: 'لحن', tag: 'ثلاثي الأبعاد', layout: 'luxe', st: 'lahn', theme: 'none', flora: false, desc: 'صندوق موسيقى من المينا الوردية يُلف بمفتاحه فينفتح على عروسين من الخزف. ومع التمرير تدخلون قاعتهما، فيصيران حقيقيين ويرقصان الفالس.',
      p: { bg: '#F2D8D3', card: '#FFFAF7', ink: '#47202D', accent: '#9B3F5C', soft: '#F9E8E5', light: '#FFFFFF', muted: '#78575F' },
      f: { d: 'Aref Ruqaa', b: 'Tajawal', s: 'Aref Ruqaa' }, opening: 'musicbox', ambient: 'none', orn: 'line', hero: 'plain', dark: false,
      lux: { btn: '#8A3450', dark: '#47202D', leaf: ['#9B3F5C', '#E9A2AE', '#D9AA62'], ring: '#C99A62', line: '#C99A62', box: {} } },
    { id: 'lahnteal', name: 'لحن الفيروزي', tag: 'ثلاثي الأبعاد', layout: 'luxe', st: 'lahn', va: 'teal', theme: 'none', flora: false, desc: 'صندوق الموسيقى بمينا فيروزية وذهب فاتح وبطانة عاجية. لفّوا المفتاح فينفتح على عروسين من الخزف يصيران حقيقيين في قاعتهما.',
      p: { bg: '#C9DEDA', card: '#FBFEFD', ink: '#173B3C', accent: '#1F6B69', soft: '#E4F0ED', light: '#FFFFFF', muted: '#4F6A69' },
      f: { d: 'Aref Ruqaa', b: 'Tajawal', s: 'Aref Ruqaa' }, opening: 'musicbox', ambient: 'none', orn: 'line', hero: 'plain', dark: false,
      lux: { btn: '#1F6B69', dark: '#173B3C', leaf: ['#1F6B69', '#8CC5BF', '#D9BC7A'], ring: '#C9A866', line: '#C9A866', box: { enamel: '#4FB0AA', edge: '#1B6663', velvet: '#E9DCC4', wall: '#B5D4CF', deep: '#06262A', gold: '#E8CB8C', petals: ['#F2C9BC', '#E39E92', '#FBEFE2'] } } },
    { id: 'lahnnight', name: 'لحن منتصف الليل', tag: 'ثلاثي الأبعاد', layout: 'luxe', st: 'lahn', va: 'night', theme: 'none', flora: false, desc: 'مينا كحلي مرصّع تحت ضوء الشموع. صندوق موسيقى ينفتح ليلاً على عروسين من الخزف ثم يرقصان الفالس في قاعتهما.',
      p: { bg: '#1C1838', card: '#FFF9F1', ink: '#2C2149', accent: '#8A3F68', soft: '#ECE4EC', light: '#FFFFFF', muted: '#655A78' },
      f: { d: 'Aref Ruqaa', b: 'Tajawal', s: 'Aref Ruqaa' }, opening: 'musicbox', ambient: 'none', orn: 'line', hero: 'plain', dark: false,
      lux: { btn: '#8A3F68', dark: '#2C2149', leaf: ['#8A3F68', '#C78BB4', '#D9AA62'], ring: '#D2AC6C', line: '#D2AC6C', box: { night: true, enamel: '#2C3478', edge: '#0F1238', velvet: '#3B1650', wall: '#2A2450', deep: '#120A26', gold: '#DDB672', petals: ['#C98FBC', '#9F5A8C', '#EBD9EA'] } } },
    // ---- «mashrabiya»: a carved walnut screen that turns aside onto a Damascene courtyard, real-time 3D (mashrabiya3d.js, mashrabiya.js) ----
    { id: 'mashrabiya', name: 'مشربيّة', tag: 'ثلاثي الأبعاد', layout: 'luxe', st: 'mashrabiya', theme: 'none', flora: false, desc: 'باب من خشب الجوز المحفور تتسلقه الورود، تلمسونه فتدور ألواحه ويطير الحمام وتُكتب الأسماء بالذهب. مع التمرير تدخلون الدار: بحرة وحمام، ثم ممر من أقواس الحجر الأبلق تملؤه الفوانيس والياسمين، ثم حديقة في الليل يقف فيها العروسان تحت قوس الورد والقمر.',
      p: { bg: '#E8D6BC', card: '#FBF4E8', ink: '#3B2112', accent: '#8A4A22', soft: '#F3E7D4', light: '#FFF8EC', muted: '#6B5440' },
      f: { d: 'Amiri', b: 'Tajawal', s: 'Reem Kufi' }, opening: 'latticeturn', ambient: 'none', orn: 'line', hero: 'plain', dark: false,
      lux: { btn: '#5C3219', dark: '#3B2112', leaf: ['#3F5C2C', '#B98A4A', '#8A4A22'], ring: '#B98A4A', line: '#B98A4A', frame: '#5C3219', box: {} } },
    { id: 'mashrabiyapearl', name: 'مشربيّة الصَّدَف', tag: 'ثلاثي الأبعاد', layout: 'luxe', st: 'mashrabiya', va: 'pearl', theme: 'none', flora: false, desc: 'الدار نفسها بخشب بلون العسل وحجر أبيض بخطوط وردية تحت ضوء الضحى، وورود بيضاء ووردية حول الباب.',
      p: { bg: '#DCE3E2', card: '#FDFCF9', ink: '#27343A', accent: '#2F6670', soft: '#EBF0EE', light: '#FFFFFF', muted: '#566669' },
      f: { d: 'Amiri', b: 'Tajawal', s: 'Reem Kufi' }, opening: 'latticeturn', ambient: 'none', orn: 'line', hero: 'plain', dark: false,
      lux: { btn: '#2F6670', dark: '#27343A', leaf: ['#41663A', '#9DBFC2', '#2F6670'], ring: '#A9925F', line: '#A9925F', frame: '#8B6440', name: '#22363C', halo: 'rgba(255,250,240,.9)', amp: '#2F6670', box: { wood: '#B08354', wood2: '#8E653D', stone: '#EDE6DA', stone2: '#C4968A', voussoir: '#F4EFE6', mortar: '#C9BEAD', floor: '#E6E0D4', marble: '#F6F3EC', tile: '#2E6F93', plaster: '#EFE3D0', pot: '#3F7188', sun: [1.72, 1.52, 1.2], sky: [.52, .62, .78], top: [.2, .44, .74], hor: [.82, .86, .88] } } },
    { id: 'mashrabiyanight', name: 'مشربيّة الليل', tag: 'ثلاثي الأبعاد', layout: 'luxe', st: 'mashrabiya', va: 'night', theme: 'none', flora: false, desc: 'الدار في ليلة مقمرة: حجر أزرق وجوز داكن، والفوانيس تضيء الممر من الباب حتى الحديقة.',
      p: { bg: '#141B33', card: '#FBF6EC', ink: '#232A49', accent: '#7A5320', soft: '#EFE8DA', light: '#FFFFFF', muted: '#5B5F74' },
      f: { d: 'Amiri', b: 'Tajawal', s: 'Reem Kufi' }, opening: 'latticeturn', ambient: 'none', orn: 'line', hero: 'plain', dark: false,
      lux: { btn: '#2C355C', dark: '#232A49', leaf: ['#2F4A3A', '#C9A35C', '#7A5320'], ring: '#C9A35C', line: '#C9A35C', frame: '#3A2416', name: '#FFEBC4', halo: 'rgba(24,14,32,.85)', amp: '#F0C77E', box: { night: 1, wood: '#6A3B1F', wood2: '#4A2814', stone: '#B9B4C4', stone2: '#6E6A8C', voussoir: '#C8C2D0', mortar: '#8C879C', floor: '#A9A4B6', marble: '#D8D6E4', tile: '#27507A', plaster: '#8E7A92', leaf: '#2C4A33', leaf2: '#40623F', glass: '#FFBE66' } } },
    // ---- «madd»: a beach at sunset, a bottle, and a wave that leaves the names in the sand, real-time 3D (madd3d.js, madd.js) ----
    { id: 'madd', name: 'مَدّ', tag: 'ثلاثي الأبعاد', layout: 'luxe', st: 'madd', theme: 'none', flora: false, desc: 'زجاجة على الشاطئ وقت الغروب وفيها الدعوة. مع التمرير تنفتح الزجاجة، وتصعد موجة على الرمل، وحين ترجع تترك اسميكما محفورين فيه.',
      p: { bg: '#F6E3D3', card: '#FFFAF3', ink: '#3E2B2A', accent: '#9C4F38', soft: '#FBEEE2', light: '#FFFFFF', muted: '#75605A' },
      f: { d: 'Aref Ruqaa', b: 'Tajawal', s: 'Aref Ruqaa' }, opening: 'tide', ambient: 'none', orn: 'line', hero: 'plain', dark: false,
      lux: { btn: '#8A4430', dark: '#3E2B2A', leaf: ['#9C4F38', '#E8A98E', '#7FBFB6'], ring: '#C99A68', line: '#D3A884', beach: {
        a: { sky: ['#FFD2A6', '#F2B3A8', '#A9BEDD'], sun: '#FFE0AE', deep: '#2E6B7C', shal: '#6FB7AE', sand: '#E3C29A', amb: [.46, .46, .54], key: [.82, .62, .44] },
        b: { sky: ['#FF9E68', '#C9678A', '#3D3A73'], sun: '#FFC27E', deep: '#1D3A58', shal: '#4C7F8C', sand: '#C79B7C', amb: [.3, .28, .42], key: [.66, .4, .3], star: .4 } } } },
    // ---- «miqat»: a pocket watch that opens and comes apart, real-time 3D (miqat3d.js, miqat.js) ----
    { id: 'miqat', name: 'ميقات', tag: 'ثلاثي الأبعاد', layout: 'luxe', st: 'miqat', theme: 'none', flora: false, desc: 'ساعة جيب ذهبية محفور عليها اسماكما. يُفتح غطاؤها على صورتكما، وتتباعد طبقاتها مع التمرير فتظهر تروسها وهي تعمل، ثم تجتمع وتقف عقاربها على موعد الفرح.',
      p: { bg: '#EBDDC6', card: '#FFFBF3', ink: '#2E2620', accent: '#8A5A1E', soft: '#F4EADA', light: '#FFFFFF', muted: '#6E6153' },
      f: { d: 'Aref Ruqaa', b: 'Tajawal', s: 'Aref Ruqaa' }, opening: 'pocketwatch', ambient: 'none', orn: 'line', hero: 'plain', dark: false,
      lux: { btn: '#22305A', dark: '#2E2620', leaf: ['#8A5A1E', '#C99A4E', '#22305A'], ring: '#B98A48', line: '#B98A48', watch: { c: { gold: '#E9B26A', steel: '#D8DADF', plate: '#D9CDB8', bridge: '#E6DFD2', wheel: '#E2AA5C', blue: '#2C4CB0', hand: '#24409C', second: '#24409C', ruby: '#D2143C' },
        dial: { face: '#FFFCF4', edge: '#F3E9D6', ink: '#2A2430', gold: '#B98A48' }, back: ['#F6EBD8', '#D9C3A0'], env0: '#4A3420', env1: '#FFEFD6', bok: '#FFF6E0', bokk: .16, dust: '#C08A34' } } },
    // ---- «fusul»: a glass globe whose season changes, real-time 3D (fusul3d.js, fusul.js) ----
    { id: 'fusul', name: 'فصول', tag: 'ثلاثي الأبعاد', layout: 'luxe', st: 'fusul', theme: 'none', flora: false, desc: 'كرة زجاجية على قاعدة خشب فيها عالم صغير: شجرة وبيت وبحيرة وعروسان. تدور مع التمرير ويتبدّل فصلها من ربيع إلى شتاء، والمسوها ليتطاير الورد. اسماكما محفوران على لوحتها.',
      p: { bg: '#F6E6E0', card: '#FFFDFA', ink: '#3D3029', accent: '#B4546A', soft: '#F8ECE6', light: '#FFFFFF', muted: '#75655C' },
      f: { d: 'Aref Ruqaa', b: 'Tajawal', s: 'Aref Ruqaa' }, opening: 'snowglobe', ambient: 'none', orn: 'line', hero: 'plain', dark: false,
      lux: { btn: '#7A4A2E', dark: '#3D3029', leaf: ['#B4546A', '#5F9A48', '#E07A2C'], ring: '#C99A4E', line: '#C99A4E', globe: { c: { wall: '#FFF1DC', roof: '#B8563E', brick: '#C98A6B', door: '#4F7F86', f1: '#E0567E', f2: '#F6A93B', dress: '#FFFDF8', veil: '#FFF6F2', suit: '#2F3A55', pine: '#3F7358', pine2: '#4F8562' }, fl: ['#E0567E', '#FFF6E2', '#F6A93B'],
        leaf: ['#F29BB5', '#5F9A48', '#E07A2C', '#FFFFFF'], ground: ['#86B35C', '#5E9645', '#B39A4E', '#93A06A'], sky: ['#F6BFCB', '#9FD3EA', '#F5BF7E', '#9DBEDF'], sky2: ['#FCE6DC', '#DFF2EC', '#FCE3BC', '#D9E6F2'], wall: ['#F6E3DE', '#E6EDE2', '#F3E0C8', '#E1E8EF'],
        table: '#E6D3C2', wood: '#7A4A2E', gold: '#E9BC6A', bok: '#FFE9C8', bokk: .12 } } },
    // ---- «hikaya»: a pop-up book in real-time 3D (hikaya3d.js, hikaya-art.js, hikaya.js) ----
    { id: 'hikaya', name: 'حكاية', tag: 'ثلاثي الأبعاد', layout: 'luxe', st: 'hikaya', theme: 'none', flora: false, desc: 'كتاب منبثق تنقلب صفحاته مع التمرير، ومن كل صفحة يقف مشهد من ورق مقصوص: حديقة ومدينة وشجرة قلوب ومائدة الفرح. اسماكما مطبوعان بالذهب على الغلاف.',
      p: { bg: '#F6E2D5', card: '#FFFBF4', ink: '#4A2230', accent: '#B0415C', soft: '#FAE8DF', light: '#FFFFFF', muted: '#7D5860' },
      f: { d: 'Aref Ruqaa', b: 'Tajawal', s: 'Aref Ruqaa' }, opening: 'popbook', ambient: 'none', orn: 'line', hero: 'plain', dark: false,
      lux: { btn: '#9C3450', dark: '#4A2230', leaf: ['#B0415C', '#E89AA0', '#D2A254'], ring: '#D2A254', line: '#D2A254', paper: { page: '#FBF3E6', cast: 'rgba(70,25,35,.38)', sun: '#F6C667', cloud: '#FFF6EC', hill: '#B9C4A0', hill2: '#E8C3B5', leaf: '#5F7D55', leaf2: '#84A071', leaf3: '#A9BE8E', rose: '#C8506A', rose2: '#E89AA0', rose3: '#F5D0C4', gold: '#D2A254', wall: '#FFF3E1', wall2: '#F1D9C0', roof: '#C8775C', window: '#FFE3A0', lit: .6, dove: '#FFFFFF', car: '#B23A55', veil: '#FBE6DD', wing: '#E48E7E', table: '#E9CBBB', backdrop: '#F8E6DA', cloth: '#8C2F49' } } },
    // ---- «riwaq»: a walk through stone arches over the sea, real-time 3D (riwaq3d.js, riwaq.js) ----
    { id: 'riwaq', name: 'رِواق', tag: 'ثلاثي الأبعاد', layout: 'luxe', st: 'riwaq', theme: 'none', flora: false, desc: 'ممر أقواس حجرية على البحر وقت الغروب، يمشي فيه الضيف مع التمرير بين الورد والستائر حتى حلقة الورد في آخره. يُفتح بباب خشبي منقوش.',
      p: { bg: '#F3D9C6', card: '#FFFAF3', ink: '#4B2430', accent: '#A3453F', soft: '#F8E6D9', light: '#FFFFFF', muted: '#7C5A58' },
      f: { d: 'Aref Ruqaa', b: 'Tajawal', s: 'Aref Ruqaa' }, opening: 'portal', ambient: 'none', orn: 'line', hero: 'plain', dark: false,
      lux: { btn: '#8E3A3C', dark: '#4B2430', leaf: ['#A3453F', '#E0A08E', '#C99A55'], ring: '#B98A48', line: '#C99A55', world: { sky: ['#8FA6CF', '#F3C3B4', '#FFDDB4'], sun: '#FFC98A', power: 1.15, disk: '#FFF6DC', hill: '#B58A9C', cloud: ['#FFEBDD', '#E2A3A6'], sea: ['#6E88A6', '#A9A7B4'], stone: '#F3E2D0', roses: ['#F4C4BE', '#E78C92', '#FFF1E4', '#C9505F'], leaf: '#5E7A4A', veil: '#FFF8F0', door: '#7A4426', lamp: .5 } } },
    { id: 'nada', name: 'ندى', tag: 'ألوان مائية', layout: 'luxe', st: 'nada', theme: 'none', flora: false, desc: 'باقات فاوانيا وكينا مرسومة بالألوان المائية، وصوركم بحواف ضربات الفرشاة.',
      p: { bg: '#FFFDFA', card: '#FFFFFF', ink: '#4A3A3E', accent: '#A8485A', soft: '#FBEDEA', light: '#FFFFFF', muted: '#75636A' },
      f: { d: 'Amiri', b: 'Tajawal', s: 'Aref Ruqaa' }, opening: 'bouquet', ambient: 'petals', density: 'low', orn: 'floral', hero: 'plain',
      lux: { btn: '#A8485A', dark: '#4A3A3E', leaf: ['#5F8573', '#93A56F', '#9DB8A6'], petal: '#F7D3D0', center: '#C98B3A', ring: '#A8485A' } },
    { id: 'qurtuba', name: 'قرطبة', tag: 'أندلسي', layout: 'luxe', st: 'qurtuba', theme: 'none', flora: false, desc: 'جدار زليج أندلسي وأقواس حمراء وعاجية على أعمدة رخام، والأسماء بالخط الكوفي.',
      p: { bg: '#FAF4E6', card: '#FFFDF7', ink: '#16294A', accent: '#1B4B86', soft: '#EFE4CC', light: '#FFFDF7', muted: '#5C5A58' },
      f: { d: 'Reem Kufi', b: 'Tajawal', s: 'Reem Kufi' }, opening: 'riad', ambient: 'none', orn: 'geometric', hero: 'plain',
      lux: { btn: '#1B4B86', dark: '#14365F', leaf: ['#1E7F7B', '#1B4B86', '#D59A34'], ring: '#C8922F' } },
    { id: 'kanoon', name: 'كانون', tag: 'شتوي', layout: 'luxe', st: 'kanoon', theme: 'none', flora: false, desc: 'ليلة ثلج وبيت دافئ ودرب فوانيس، وصورتكم خلف شبّاك مضيء. لأعراس الشتاء.',
      p: { bg: '#EEF2F9', card: '#FFFFFF', ink: '#1B2A48', accent: '#8F5717', soft: '#DDE5F2', light: '#FFFFFF', muted: '#546180' },
      f: { d: 'El Messiri', b: 'Tajawal', s: 'Amiri' }, opening: 'frost', ambient: 'snow', orn: 'stars', hero: 'plain', dark: false,
      lux: { btn: '#8F5717', dark: '#14213F', leaf: ['#35506B', '#5A7392', '#A9BBD6'], ring: '#8F5717' } },
    // ---- «studio» editorial designs (v0.9): own hero, events and sections on the luxe engine ----
    { id: 'bustan', name: 'بستان', tag: 'تحريري', layout: 'luxe', st: 'bustan', theme: 'none', stArt: 'pergola', desc: 'واجهة مقسومة بين الأسماء والصورة، أخضر زيتوني وكريمي، وكل مناسبة صورة كاملة فوقها بطاقة.',
      p: { bg: '#F3EADF', card: '#FBF6EF', ink: '#2D3A2A', accent: '#4A5A3C', soft: '#E9DFD0', light: '#FBF6EF', muted: '#5E5F52' },
      f: { d: 'Amiri', b: 'Tajawal', s: 'Amiri' }, opening: 'env2', ambient: 'none', orn: 'line', hero: 'plain',
      lux: { btn: '#2D3A2A', dark: '#2D3A2A', leaf: ['#2D3A2A', '#4A5A3C', '#8C9A76'], ring: '#2D3A2A' } },
    { id: 'qamaria', name: 'قمرية', tag: 'رومانسي', layout: 'luxe', st: 'qamaria', theme: 'none', stArt: 'coast', desc: 'دائرة شفافة بالأسماء فوق صورتكم، فواصل مسنّنة، وصور بإطار على شكل قلب.',
      p: { bg: '#FFFFFF', card: '#FFFFFF', ink: '#3A3436', accent: '#D9535A', soft: '#FBEDEC', light: '#FFFFFF', muted: '#6E6467' },
      f: { d: 'El Messiri', b: 'Tajawal', s: 'Aref Ruqaa' }, opening: 'clock', opv: {burst: 'hearts', label: 'ساعة تدور عقاربها حتى موعد الفرح', for: 'clock'}, ambient: 'petals', density: 'low', orn: 'floral', hero: 'plain',
      lux: { btn: '#D9535A', dark: '#1F1A1E', leaf: ['#9A9194', '#D9535A', '#F2B8BB'], ring: '#D9535A' } },
    { id: 'lilac', name: 'ليلك', tag: 'فاخر', layout: 'luxe', st: 'lilac', theme: 'none', desc: 'صورة كاملة بالأسماء، إطار ذهبي مزاح مع ختم يدور، وبرنامج بأرقام كبيرة مفرّغة.',
      p: { bg: '#F8F3F1', card: '#FFFFFF', ink: '#4B4141', accent: '#A9824E', soft: '#EFE6E2', light: '#FFFFFF', muted: '#70625F' },
      f: { d: 'Amiri', b: 'Noto Naskh Arabic', s: 'Aref Ruqaa' }, opening: 'letter', ambient: 'none', orn: 'line', hero: 'plain',
      lux: { btn: '#A9824E', dark: '#3A302E', leaf: ['#A9824E', '#C9A97A', '#E6D3B6'], ring: '#A9824E' } },
    { id: 'ghusn', name: 'غصن', tag: 'ربيعي', layout: 'luxe', st: 'ghusn', theme: 'none', stArt: 'villa', desc: 'صورة مقوّسة بخطوط بيضاء وصورتين دائريتين، بقع لونية ناعمة، ومناسبات على شكل دفتر.',
      p: { bg: '#F2F4EE', card: '#FFFFFF', ink: '#2F3329', accent: '#66724F', soft: '#E3E8DA', light: '#FFFFFF', muted: '#646A5C' },
      f: { d: 'Ruwudu', b: 'Tajawal', s: 'Ruwudu' }, opening: 'shutters', opv: {burst: 'leaves', label: 'شبّاك مقوّس تنفتح درفتاه على الربيع', for: 'shutters'}, ambient: 'none', orn: 'floral', hero: 'plain',
      lux: { btn: '#66724F', dark: '#3F4A33', leaf: ['#3F4A33', '#66724F', '#A3AE8C'], ring: '#66724F' } }
  ];

  const OPENINGS = { coinroll: 'تشدّون طرف المنديل فتقع العيدية وتتدحرج إلى الحارة', tinpunch: 'تطرقون صفيحة النحاس فتلتف فانوساً وترمي ضوءها على الجدران', crescentsight: 'تنزّلون ضوء الغروب فيبين هلال رمضان وتضيء المدينة', finjanpour: 'الفنجان: تميل الدلّة وتصبّ القهوة، ثم تظهر الأسماء', perfumemist: 'قارورة عطر من لونين، تدور فيمتزجان ويصل الملصق وعليه الاسمان', mirrorgate: 'المرآة: تعكس الغرفة، ثم تتموّج باللمس وتُريكم ليلة الزفاف', popsheet: 'ورقة المخطط: يكمل القلم رسمها ثم تنطوي فيقوم المشروع منها', inkglobe: 'كرة السر: خيط وردي وخيط أزرق يلتفان في الزجاج', diamondring: 'كسوف: القمر يغطي الشمس فتصير ألماسة خاتم', cakedome: 'كعكة عرس تحت غطاء زجاجي، يرتفع الغطاء عنها وتُكتب الأسماء داخل حلقتها الذهبية', rainpane: 'لوح زجاج يغطيه البخار وقطرات المطر، تمسحه يد فيظهر بيت الزجاج مضيئًا وتُكتب الأسماء عليه', trainopen: 'طاووس يرفع ذيله ويفتحه ريشةً ريشة، ثم يسري الضوء فيه وتُكتب الأسماء وسطه', traindepart: 'قطار بخاري يطلق صافرته ويتحرك، والكاميرا ترتفع حتى يظهر كله على الجسر، ثم تُكتب الأسماء في السماء', tilegather: 'قطع زليج تطير وتجد مكانها حول نجمة ذهبية، ثم تلمع وتظهر الأسماء', dunerise: 'صعود فوق كثيب في الليل، ثم درب فوانيس يضاء حتى الخيمة، وشهاب يترك الأسماء بالذهب', silkdraw: 'ستارة حرير تنسحب طبقة بعد طبقة، ويطير شريط يكتب الأسماء بالذهب', shellopen: 'صدفة بين المرجان تنفتح، وترتفع لؤلؤتها ويغمر ضوؤها الشاشة، وتُكتب الأسماء بالذهب', latticeturn: 'مشربية تدور ألواحها، ويطير الحمام من البحرة، وتُكتب الأسماء بالذهب', lightbeam: 'منارة تضيء، ونطير فوق ممر من الفوانيس إلى قوس الورود، وتُكتب الأسماء بالذهب', tide: 'زجاجة على الشاطئ، بلمسة تطير سدادتها وتخرج الدعوة', breath: 'بريق يغطي الشاشة، يطير بالنفخ أو بالإصبع فتنفتح ستارة المسرح', dove: 'العروسان يطلقان حمامتين، وتتبعهما الكاميرا إلى البطاقة', niche: 'صفحة مختومة تنطوي فيقف خلفها قصر من الورق قطعة قطعة', needle: 'إبرة تطرّز التاريخ وقلباً على الكتّان', satin: 'ظرف ساتان مطرّز باللؤلؤ يُفتح على حديقة', palace: 'باب قصر يُفتح ويجتمع الورد حول اسميكما', projectfolder: 'مجلّد مشروع يُفتح ويرتفع منه المخطط', weddinggate: 'بوابة مورّدة تُفتح على قاعة الزفاف', lovelock: 'نصفا قلب يجتمعان ويُقفلان بمفتاح', balloon: 'منطاد عليه اسماكما يُقلع', swans: 'بجعتان يرسم عنقاهما قلباً', pocketwatch: 'ساعة جيب محفور عليها اسماكما', snowglobe: 'كرة زجاجية محفور عليها اسماكما', popbook: 'كتاب منبثق بأسماء العروسين', portal: 'باب منقوش يُفتح على البحر', ringbox: 'علبة خاتم ثلاثية الأبعاد', env2: 'ظرف فاخر بختم مشكّل', clock: 'ساعة تدور حتى موعد الفرح', bouquet: 'باقات مائية تنفرج', riad: 'باب خشبي بقوس أندلسي', frost: 'زجاج متجمّد يذوب', shutters: 'شبّاك بدرفتين ينفتح', postcard: 'بطاقة بريدية', gates: 'بوابة تنفتح', bloom: 'زهرة تتفتّح', giftbox: 'صندوق هدية', sky: 'سماء الليل', lantern: 'فانوس يضيء', sand: 'كثبان الصحراء', shell: 'صدفة ولؤلؤة', leaves: 'أوراق الخريف', scroll: 'لفافة رقّ', book: 'كتاب يُفتح', trifold: 'بطاقة ثلاثية', ribbon: 'شريطة ساتان', velvet: 'ستارة مسرح مخملية', letter: 'ظرف فاخر بختم شمع', wreath: 'إكليل زهور', envelope: 'ظرف يُفتح', seal: 'ختم شمع', curtain: 'ستارة', arch: 'باب قوس', circles: 'دائرتا وعد', fade: 'ميدالية ذهبية بأول حرفين', none: 'بدون' };
  const AMBIENTS = { none: 'بدون', birds: 'عصافير تطير', doves: 'حمام', butterflies: 'فراشات', petals: 'بتلات ورد', jasmine: 'ياسمين', leaves: 'أوراق خريف', hearts: 'قلوب', lanterns: 'فوانيس', stars: 'نجوم وشهب', gold: 'غبار ذهبي', sand: 'رمل', bubbles: 'فقاعات', snow: 'ثلج ناعم' };
  const ORNS = { floral: 'زهري', geometric: 'هندسي', line: 'خطوط ناعمة', stars: 'نجوم' };
  const HEROS = { frame: 'إطار', arch: 'قوس', circle: 'دائرة', plain: 'بسيط' };
  // colour versions of the painted designs: same layout and opening, artwork re-coloured (va)
  [['almas', { id: 'almasnight', name: 'ألماس ليلي', va: 'night', dark: true, desc: 'حرير كحلي وذهب وألماسة تلمع، مشهد ثلاثي الأبعاد يتحرك مع التمرير.',
      p: { bg: '#141C42', card: '#1A234E', ink: '#F6EFE2', accent: '#EBC583', soft: '#2A3568', light: '#8E9CD0', muted: '#BFC5DE' }, lux: { btn: '#EBC583', dark: '#0E1534', leaf: ['#EBC583', '#8E9CD0', '#F6EFE2'], ring: '#EBC583', silk: ['#0D1126', '#222A50', '#64709C'], box: '#22306E', satin: '#E9E2D6', ext: ['#B98A48', '#6E4E22'], shade: 'rgba(2,5,22,.7)' } }],
    ['almas', { id: 'almasgreen', name: 'ألماس زمرّدي', va: 'green', dark: true, desc: 'حرير زمرّدي وذهب وألماسة تلمع، مشهد ثلاثي الأبعاد يتحرك مع التمرير.',
      p: { bg: '#0E382E', card: '#113F34', ink: '#F7F0E0', accent: '#E9C888', soft: '#1D5646', light: '#7FB09C', muted: '#BED0C5' }, lux: { btn: '#E9C888', dark: '#0A2A22', leaf: ['#E9C888', '#7FB09C', '#F7F0E0'], ring: '#E9C888', silk: ['#06261E', '#135242', '#3F9078'], box: '#10503F', satin: '#EFE6D4', ext: ['#B98A48', '#6E4E22'], shade: 'rgba(1,16,11,.7)' } }],
    ['injaz', { id: 'injazivory', name: 'إنجاز العاجي', va: 'ivory', dark: false, desc: 'مكتب فاتح عند الصباح ومجلّد بلون أخضر الجامعة، يرتفع منه المخطط ويصير مجسّم مشروعك، ثم تنتقل الدعوة إلى قاعة المناقشة.',
      p: { bg: '#F1EBDC', card: '#FFFDF6', ink: '#1E3A2E', accent: '#1F6A4C', soft: '#E6EADB', light: '#FFFFFF', muted: '#57695D' }, lux: { btn: '#1F6A4C', dark: '#1E3A2E', leaf: ['#1F6A4C', '#C89B4A', '#8DB39B'], ring: '#C89B4A', line: '#C2A469', desk: { holo: [.1, .62, .4], wire: .9, star: 0, amb: [.46, .45, .42], warm: [.8, .62, .4], hamb: [.5, .49, .46], night: '#D9E4E2', hz: '#F3E3C6', dawn: '#FFE2B8', conf: ['#D9A850', '#FFFFFF', '#2E7D5B', '#E7C98A'], c: { desk: '#C79A68', wall: '#EFE8D8', frame: '#FBF7EC', cover: '#1F5A43', lamp: '#1F5A43', holo: '#4FC79A', holo2: '#7CC0A2', dark: '#24463A', paint: '#2E7D5B', hwall: '#EFE7D4', slat: '#DCCFB2', ceil: '#F5EFE2', stage: '#C69A68', carpet: '#2B5A48', curtain: '#1F5A43', wood: '#A87445', seat: '#2B6B52', cap: '#1B3D30', ribbon: '#1F6A4C' } } } }],
    ['injaz', { id: 'injazneon', name: 'إنجاز المضيء', va: 'neon', dark: true, desc: 'مكتب أسود وخطوط زرقاء مضيئة لمشاريع التقنية والبرمجة والروبوت، من المخطط إلى المجسّم إلى منصة المناقشة.',
      p: { bg: '#0A0E16', card: '#101722', ink: '#EAF6FF', accent: '#4FD2FF', soft: '#172332', light: '#7FA9C4', muted: '#A9BDCB' }, lux: { btn: '#4FD2FF', dark: '#05080D', leaf: ['#4FD2FF', '#EAF6FF', '#8B7BFF'], ring: '#4FD2FF', line: '#3C7F9E', desk: { holo: [.08, .78, 1.35], wire: 1.15, amb: [.05, .065, .09], warm: [.62, .72, 1], hamb: [.1, .125, .17], night: '#04070F', hz: '#14405C', dawn: '#6FB6DC', conf: ['#4FD2FF', '#FFFFFF', '#8B7BFF', '#BFD3E0'], c: { gold: '#C6D6E2', desk: '#23282F', wall: '#121924', frame: '#0A0E15', cork: '#1E2A38', cover: '#0C1119', lamp: '#151C27', holo: '#4FD2FF', holo2: '#8B7BFF', mug: '#1B2430', note: '#4FD2FF', note2: '#8B7BFF', dark: '#0E141D', paint: '#E8EEF4', books: ['#1E2C3C', '#2B4A63', '#4B4480', '#16202C', '#9FB6C6', '#2A3646'], hwall: '#121A27', slat: '#0C121C', ceil: '#070A10', stage: '#2A313B', carpet: '#0C121B', curtain: '#1B2740', plinth: '#1A222E', wood: '#1C2430', seat: '#1F3350', cap: '#10151E', ribbon: '#2FA8DA' } } } }],
    ['layla', { id: 'laylarose', name: 'ليلة العمر الوردية', va: 'rose', desc: 'البوابة بلون الورد الفاتح والذهب الوردي، وخلفها القاعة والثريات والممر الأبيض، مع حرفي اسميكما بالذهب في المقدمة.',
      p: { bg: '#F5DDD9', card: '#FFFBF9', ink: '#4E2830', accent: '#9B4453', soft: '#FBEDEA', light: '#FFFFFF', muted: '#7F5C62' }, lux: { btn: '#9B4453', dark: '#4E2830', leaf: ['#9B4453', '#E5A98E', '#A9B79A'], ring: '#DE9C80', line: '#E0AC96', gate: { c: { gold: '#EDAA88', wall: '#F4D8D3', wall2: '#FBEAE5', door: '#F9E4DF', hall: '#F6DFD0', aisle: '#FBF1EA', aisle2: '#F3B9BC', drape: '#FCEBE6', sofa: '#F3C9C8', floor: '#F0DDD6' }, rose: ['#FFFFFF', '#FFF1EE', '#FAD3D3', '#E88D9C', '#FFE3DE'] } } }],
    ['layla', { id: 'laylaemerald', name: 'ليلة العمر الملكية', va: 'emerald', dark: true, desc: 'بوابة خضراء زمردية بنقوش ذهبية في ليلة الزفاف، والضوء الدافئ يخرج من القاعة على الورد الأبيض، وحرفا اسميكما بالذهب في المقدمة.',
      p: { bg: '#12352E', card: '#143A32', ink: '#FAF1DE', accent: '#EBC27C', soft: '#1F4A40', light: '#A8D2C2', muted: '#C9D6C8' }, lux: { btn: '#EBC27C', dark: '#0B2620', leaf: ['#EBC27C', '#FAF1DE', '#7FAF93'], ring: '#EBC27C', line: '#C7A260', gate: { c: { wall: '#154A3D', wall2: '#1F5A4A', door: '#1A5445', hall: '#F0DDB8', aisle: '#B2394F', aisle2: '#E9C9B4', sofa: '#1F5D4D', floor: '#4C625A', leaf: '#86A878' }, key: [.56, .54, .48], amb: [.6, .59, .56], warm: [1.22, .82, .44], rose: ['#FFFDF6', '#FFF6EA', '#FBE3DC', '#FFFFFF', '#F3C0BE'] } } }],
    ['wamid', { id: 'wamidemerald', name: 'وَميض زمردي', va: 'emerald', dark: true, desc: 'المسرح نفسه بستارة زمردية وبريق أخضر وذهبي، وضوء دافئ بلون الشمع حول العروسين.',
      p: { bg: '#04100C', card: '#0A241B', ink: '#FBF1DD', accent: '#F2CE8C', soft: '#10342A', light: '#F6E2B8', muted: '#D6CDB2' }, lux: { btn: '#F2CE8C', dark: '#04100C', leaf: ['#0E8A5C', '#F2CE8C', '#FBF1DD'], ring: '#F2CE8C', line: '#BFA067', words: '#FFF6E2', halo: 'rgba(255,196,104,.7)', wamid: { velvet: '#0A9A62', dark: '#0B1F18', smoke: '#B98F55', light: '#FFCF8E', satin: '#067A4C', spark: '#FFEFC8', satinS: '#1C231D', step: '#E9DCC0' } } }],
    ['wamid', { id: 'wamidnight', name: 'وَميض ليلي', va: 'night', dark: true, desc: 'ستارة بلون الياقوت الأزرق وبريق فضي، وضوء وردي بارد على المسرح كأنه ليلة مقمرة.',
      p: { bg: '#060818', card: '#10163A', ink: '#EEF0FF', accent: '#D9C2FF', soft: '#1A2150', light: '#DCE2FF', muted: '#C3C8E8' }, lux: { btn: '#D9C2FF', dark: '#060818', leaf: ['#2B49D8', '#D9C2FF', '#EEF0FF'], ring: '#D9C2FF', line: '#8E90CC', words: '#F2F3FF', halo: 'rgba(160,140,255,.8)', wamid: { velvet: '#1C3FE0', dark: '#101534', smoke: '#7F78C8', light: '#D3BEFF', satin: '#1B2FA8', spark: '#EAF0FF', satinS: '#191B2C', step: '#CFCDEB' } } }],
    ['hadil', { id: 'hadilrose', name: 'هَديل وردي', va: 'rose', desc: 'الشرفة نفسها في صباح وردي: ورد زهري ورخام أبيض وشريط وردي، وسماء صافية فوق البحيرة.',
      p: { bg: '#F6E6E6', card: '#FDF5F4', ink: '#56262F', accent: '#8F3A4B', soft: '#EFD6D7', light: '#FFFFFF', muted: '#74474F' }, lux: { btn: '#8F3A4B', dark: '#56262F', leaf: ['#7F9468', '#F3C6CA', '#D98E99'], ring: '#D3A08E', line: '#DBA6A6', hadil: { c: { stone: '#F3E9E4', stone2: '#E8DAD4', floor: '#E9DAD4', petal: '#F6C9CB', ribbon: '#EBB9BD', seal: '#A5616A', paper: '#FFF1EE', ink: '#6E2C39', leaf: '#4C6236', leaf2: '#8BA062', veil: '#FFF8F6' }, a: { top: '#86A2C4', mid: '#C3CAD8', hz: '#F2CDC4', key: '#FFF0E6', sun: .92, amb: '#CBC9D2', fill: .64, gnd: '#B89A90', warm: '#FFC9B0', glow: .55, hill: '#93A0AE', hill2: '#586A62' }, b: { top: '#93A0C8', mid: '#DDBFC9', hz: '#F8C3B4', glow: .7 }, gold: '#8A2F44', sh: '#FFF3F0' } } }],
    ['hadil', { id: 'hadilnight', name: 'هَديل ليلي', va: 'night', dark: true, desc: 'الشرفة تحت القمر: نجوم وفوانيس مضاءة على الجسر، وحمامتان بيضاوان فوق بحيرة هادئة.',
      p: { bg: '#1E2742', card: '#26304F', ink: '#F8EFE2', accent: '#F0CB94', soft: '#313D62', light: '#AEB9DC', muted: '#CFD5E8' }, lux: { btn: '#F0CB94', dark: '#141B32', leaf: ['#F0CB94', '#AEB9DC', '#F8EFE2'], ring: '#F0CB94', line: '#BFA377', hadil: { night: 1, c: { stone: '#C3C7D8', stone2: '#ABB0C6', floor: '#8C93B0', leaf: '#3E5348', leaf2: '#748E7C', ribbon: '#E3CFA8', seal: '#A8834E', paper: '#FFE7C8', ink: '#4A2F22', skin: '#CFA08A' }, a: { top: '#18223F', mid: '#2B3A62', hz: '#4E5F8C', key: '#D5DDFA', sun: .62, amb: '#7D8BB8', fill: .62, gnd: '#4C5274', warm: '#B9C6EE', glow: .42, hill: '#2A3657', hill2: '#151D33' }, b: { top: '#1A2245', mid: '#34406E', hz: '#5E6A9A', glow: .5 }, gold: '#FFE2A8', sh: '#1A2140' } } }],
    ['waraq', { id: 'waraqsage', name: 'وَرَق أخضر', va: 'sage', desc: 'القصر الورقي نفسه بأخضر المريمية: سماء ربيعية وأشجار خضراء وباب زيتوني وستائر عاجية، وورد أبيض من الدرج حتى جوسق البحيرة.',
      p: { bg: '#E8ECE0', card: '#FBFCF8', ink: '#2E3B2A', accent: '#6A4E1E', soft: '#E1E7D8', light: '#FFFFFF', muted: '#53604B' }, lux: { btn: '#4F6747', dark: '#2E3B2A', leaf: ['#8FA682', '#EFE6D2', '#C9A868'], ring: '#C9A868', line: '#B6AE85', waraq: { wall: '#D3D9CB', sky: '#E6ECE2', sky2: '#F1F3EA', cloud: '#E9D3B4', stone: '#F2EFE4', stone2: '#D3D3BF', roof: '#8B9A8C', wood: '#6E7A5A', tree: '#8FA46E', ink: '#4A4A38', gold: '#A98A4A', rose: '#FDFBF4', rose2: '#F0E3CB', leaf: '#93A684', suit: '#6C6F5E', drape: '#DCD3B4', hill: '#BFC9AF', water: '#D3DED8', wax: '#49613F', glow: '#FFD08A', glass: '#F6DDB0', key: '#FFFBF0', shade: '#6F7A60' } } }],
    ['waraq', { id: 'waraqnight', name: 'وَرَق ليلي', va: 'night', dark: true, desc: 'القصر الورقي في ليلة زرقاء: نوافذ مضاءة وفوانيس وذهب على ورق كحلي، وقمر كبير خلف الجوسق في النهاية.',
      p: { bg: '#222B49', card: '#28335A', ink: '#F7EEDF', accent: '#F0C98A', soft: '#33406C', light: '#A9B4DA', muted: '#CDD2E6' }, lux: { btn: '#F0C98A', dark: '#161D36', leaf: ['#F0C98A', '#A9B4DA', '#F7EEDF'], ring: '#F0C98A', line: '#C0A06A', waraq: { dark: true, wall: '#454D6E', sky: '#36405F', sky2: '#525D82', cloud: '#7C86A8', stone: '#A0A6BE', stone2: '#6E7593', roof: '#3C4462', wood: '#7A4B3A', tree: '#B98A5A', ink: '#1B2140', gold: '#E7BC77', rose: '#EFEAF4', rose2: '#D9B9C6', leaf: '#6F83A0', suit: '#2B3250', dress: '#EEF0FA', drape: '#7A4A62', hill: '#3D4C7A', water: '#3C4F86', wax: '#7A2436', lip: '#DCE1F4', glow: '#FFC774', glass: '#FFD593', key: '#EDEBF5', sun: .95, shade: '#4A4A5C', name: '#8A5A22', box: '#E9E6F2', word: '#F6E3BC' } } }],
    ['tiraz', { id: 'tirazsage', name: 'طِراز أخضر', va: 'sage', desc: 'التطريز نفسه على كتّان بأخضر المريمية: خيوط عاجية وذهبية، وإكليل من الورد الأبيض يكتمل حول اسميكما في النهاية.',
      p: { bg: '#CFD6C5', card: '#FAFBF5', ink: '#2B3A27', accent: '#5E4A1E', soft: '#E3E8DB', light: '#FFFFFF', muted: '#4E5C47' }, lux: { btn: '#4A6446', dark: '#2B3A27', leaf: ['#6F8C66', '#E9DCC0', '#CFAE72'], ring: '#C9A868', line: '#A9A57C', tiraz: { cloth: '#B9C4AE', cloth2: '#A9B59D', ivory: '#F6EEDC', gold: '#DDBE85', ink: '#86693A', word: '#33452D', rose: '#FBF4EA', leaf: '#8FA682', warm: '#8E9C78' } } }],
    ['tiraz', { id: 'tiraznight', name: 'طِراز كحلي', va: 'night', dark: true, desc: 'خيوط ذهب على قماش كحلي: الإبرة تطرّز التاريخ باللمعة الذهبية، ثم يظهر الإطار واسماكما والورد كلها بالذهب والعاجي.',
      p: { bg: '#1A2342', card: '#202B50', ink: '#F7EEDC', accent: '#EBC583', soft: '#2A3764', light: '#9AA8D6', muted: '#C9CDE0' }, lux: { btn: '#EBC583', dark: '#111832', leaf: ['#EBC583', '#9AA8D6', '#F7EEDC'], ring: '#EBC583', line: '#B99A62', tiraz: { dark: true, cloth: '#2A355E', cloth2: '#222C50', ivory: '#EBCB92', gold: '#E2B566', ink: '#F4DDAC', word: '#FFF3D6', rose: '#F0D9C0', leaf: '#C2A063', white: '#FBF0DA', warm: '#5A5670', sun: 1.15 } } }],
    ['rawda', { id: 'rawdasage', name: 'رَوْضة خضراء', va: 'sage', desc: 'الحديقة بأخضر المريمية الهادئ: ظرف ساتان أخضر بتطريز كريمي ولؤلؤ، وقوس بأوراق خضراء وورد أبيض، وبجعتان تلتقيان بقلب وقت الغروب.',
      p: { bg: '#E6E9DA', card: '#FBFCF6', ink: '#2F3F2B', accent: '#7A5A22', soft: '#F0F2E7', light: '#FFFFFF', muted: '#5E6B55' }, lux: { btn: '#4F6B4C', dark: '#2F3F2B', leaf: ['#6F8C66', '#C9D6B8', '#D9AE74'], ring: '#CFAE72', line: '#C3B88A', rawda: { a: { top: '#D5DDCB', hz: '#EBEBDB', key: '#FFF1DC', sun: 0.95, amb: '#E9EEE2', fill: 0.62, gnd: '#B9BFA2', deep: '#A9B39A' }, b: { top: '#CDCFA8', hz: '#F5E3BA', key: '#FFDCA6', sun: 1.05, amb: '#DFE0CC', fill: 0.6, gnd: '#A9A67C', deep: '#98A07C' }, c: { stone: '#F1EEE4', stone2: '#E6E3D4', cyp: '#4F6B4C', tree: '#9DB08C', hedge: '#B9C6A4', leaf: '#6F8C66', leaf2: '#B4C6A0', stem: '#8A8562', sat: '#DDE4D3', sat2: '#C6D0BA', thread: '#F0EBD8', cloth: '#E3E6D8', petal: '#FFFBF3', heart: '#E6CF96' } } } }],
    ['rawda', { id: 'rawdasky', name: 'رَوْضة سماوية', va: 'sky', desc: 'الحديقة بأزرق الصباح: ظرف ساتان سماوي بتطريز عاجي ولؤلؤ، وسماء صافية فوق الماء والنافورة، وغروب ورديّ تلتقي فيه البجعتان بقلب.',
      p: { bg: '#DFE7F0', card: '#FBFDFF', ink: '#2B3A52', accent: '#805A24', soft: '#ECF1F7', light: '#FFFFFF', muted: '#58667C' }, lux: { btn: '#3F5B82', dark: '#2B3A52', leaf: ['#7F96A8', '#DCE5EE', '#D9AE74'], ring: '#CFAE7C', line: '#B9BFC6', rawda: { a: { top: '#B9CBDF', hz: '#E6EBF0', key: '#FFF0DF', sun: 0.95, amb: '#E6EDF6', fill: 0.64, gnd: '#AEBACB', deep: '#8FA5BE' }, b: { top: '#9FB2D2', hz: '#F6D8C6', key: '#FFD2B0', sun: 1, amb: '#D6DCEC', fill: 0.62, gnd: '#9FA4BE', deep: '#7F90B2' }, c: { stone: '#F2F2F2', stone2: '#E3E6EA', cyp: '#5C7480', tree: '#A9BACB', hedge: '#C3CFDB', leaf: '#7F96A8', leaf2: '#C3D1DC', stem: '#8C8F96', sat: '#D5E0EC', sat2: '#B9C9DB', thread: '#F3F3F0', cloth: '#E2E9F1', petal: '#FFFFFF', heart: '#B9CBE2' } } } }],
    ['bahw', { id: 'bahwrose', name: 'بَهْو وردي', va: 'rose', desc: 'البهو بحجر ورديّ هادئ وورد جوري بدرجات الخوخ والوردي: يُفتح الباب المذهّب ويجتمع الإكليل حول اسميكما، ثم نمشي بين الورد والشموع إلى آخر القاعة.',
      p: { bg: '#F6E0DA', card: '#FFFAF7', ink: '#54292F', accent: '#A2465A', soft: '#FBEDE8', light: '#FFFFFF', muted: '#835F62' }, lux: { btn: '#A2465A', dark: '#54292F', leaf: ['#C56A7C', '#F0B9AE', '#8A9B78'], ring: '#DDA27E', line: '#DFAF96', bahw: { c: { wall: '#F5DAD2', stone: '#FBE9E2', stone2: '#EBC7BC', floor: '#F3DDD4', band: '#B27468', gold: '#E0A27C', name: '#D08A4A', door: '#FAE8E2', out: '#EBD2CE', sofa: '#F3CFC9', drape: '#FDEBE6', rose: ['#FBD5CE', '#F3A9A9', '#FFF0E8', '#E98795'] }, out: '#A68AA0',
        a: { key: '#FFD9BC', sun: 2, amb: '#EED0C4', fill: .58, fog: '#E3AE98', sky: '#FFEBDD', shine: 1, lit: .16, end: .42 },
        b: { key: '#8A6C94', sun: .5, amb: '#9C7F88', fill: .5, fog: '#A8766A', sky: '#6E5C90', shine: .6, lit: .62, end: .5 } } } }],
    ['bahw', { id: 'bahwnight', name: 'بَهْو ليلي', va: 'night', dark: true, desc: 'بهو أزرق ليلي مذهّب، يدخله ضوء القمر وتضيئه الشموع والثريات: يُفتح الباب ويجتمع الورد الأبيض حول اسميكما بالذهب، ثم نمشي لقدّام إلى آخر القاعة.',
      p: { bg: '#141C38', card: '#1A2444', ink: '#F8EFDF', accent: '#EBC07C', soft: '#24305A', light: '#AFBCEB', muted: '#C4C9E0' }, lux: { btn: '#EBC07C', dark: '#0B1128', leaf: ['#EBC07C', '#F8EFDF', '#7E90CE'], ring: '#EBC07C', line: '#C39B5E', bahw: { c: { wall: '#31406F', stone: '#46568A', stone2: '#33427A', floor: '#3A466F', band: '#141C38', gold: '#EDB763', name: '#F2C274', door: '#26356A', out: '#2B3966', sofa: '#6C2A44', drape: '#E9DFD2', leaf: '#4F6E54' }, out: '#4A5590',
        a: { key: '#A9BEFF', sun: 1.5, amb: '#7C8AC0', fill: .6, fog: '#33406F', sky: '#93A8EC', shine: .9, lit: .85, end: .7 },
        b: { key: '#6F84D0', sun: .7, amb: '#6470A4', fill: .5, fog: '#4C4468', sky: '#5668B0', shine: .6, lit: 1.25, end: 1.1 } } } }],
    ['ahd', { id: 'ahdpearl', name: 'عَهد لؤلؤي', va: 'pearl', desc: 'قلب من المينا اللؤلؤية والذهب الوردي على جسر وقت الصباح: يفتحه المفتاح فتزهر الورود البيضاء، ثم يُرمى المفتاح في النهر ويحلّ المساء.',
      p: { bg: '#DDE8EC', card: '#FFFDFA', ink: '#3A2B33', accent: '#9A4A52', soft: '#F3F1EF', light: '#FFFFFF', muted: '#6D5F66' }, lux: { btn: '#9A4A52', dark: '#3A2B33', leaf: ['#9A4A52', '#E5B5A0', '#8FA9B5'], ring: '#D99C80', line: '#DDAA94', lock: { enamel: ['#D9A9A4', '#FFF3EC'], ink: '#8C3A44', c: { gold: '#E9A688', ink: '#A8434C', ribbon: '#D98C94', rail: '#8B8F98', net: '#9DA3AC', deck: '#B9A894', satin: '#F7E4DC' }, rose: ['#FFF4EC', '#FBD3CC', '#F3A9A6'], pet: ['#FFF1EA', '#FBD0CA', '#F5B4B2'],
        a: { sky: ['#FBE9D8', '#CBE0EA', '#A9CDE2'], hill: '#93A7B8', sun: '#FFEFCF', key: [.74, .66, .58], amb: [.52, .54, .58] },
        b: { sky: ['#E9A08C', '#7C6BA4', '#2E3468'], hill: '#3E3A66', sun: '#FFC792', key: [.32, .26, .3], amb: [.24, .23, .36], star: .8, night: .95 } } } }],
    ['ahd', { id: 'ahdnight', name: 'عَهد ليلي', va: 'night', dark: true, desc: 'قلب أزرق ملكي وذهب على جسر تحت القمر، وأضواء المدينة تلمع على النهر: يفتحه المفتاح فيزهر الورد الأحمر داخله، ثم يُرمى المفتاح في الماء.',
      p: { bg: '#182047', card: '#1C2552', ink: '#F9F0E3', accent: '#F2BF7A', soft: '#283264', light: '#A9B4EE', muted: '#C6CAE6' }, lux: { btn: '#F2BF7A', dark: '#0D1330', leaf: ['#F2BF7A', '#E0566C', '#F9F0E3'], ring: '#F2BF7A', line: '#C9A46E', lock: { moon: 1, enamel: ['#0A1C66', '#3D6BE0'], c: { rail: '#5A5670', net: '#6A6684', deck: '#7A6A70', ribbon: '#C92A48' },
        a: { sky: ['#6F78B8', '#38458C', '#1A2354'], hill: '#1B2350', sun: '#FFF0D4', key: [.5, .47, .52], amb: [.3, .31, .46], star: .9, night: .9 },
        b: { sky: ['#5560A4', '#26306C', '#10173C'], hill: '#131A40', sun: '#FFEBCB', key: [.32, .3, .42], amb: [.2, .21, .36], star: 1, night: 1 } } } }],
    ['ufuq', { id: 'ufuqsunset', name: 'أُفُق الغروب', va: 'sunset', desc: 'المنطاد فوق الوادي وقت الغروب الذهبي، واسماكما على قماشه ومزروعان ورداً في الأرض، ثم تضيء المناطيد مع المساء.',
      p: { bg: '#F8E2CC', card: '#FFFBF4', ink: '#43261C', accent: '#8C2F3E', soft: '#FBEEDF', light: '#FFFFFF', muted: '#77594C' }, lux: { btn: '#8C2F3E', dark: '#43261C', leaf: ['#8C2F3E', '#E9A03C', '#C4683E'], ring: '#D69A34', line: '#D8A466', sky: { env: ['#8C2F45', '#E58B4E', '#FFF2DE', '#D69A34', '#5A1F2E'], c: { fl: ['#B23A52', '#FFD2B8', '#F0A24A', '#FFF1E2'] }, land: ['#F0BC94', '#C87C62', '#A9A268', '#CDB676'], field: ['#B54A70', '#E68A8E', '#FFF6E4'],
        a: { sky: ['#FFCB92', '#F8C2A6', '#EEC4BC'], hill: '#AE7478', sun: '#FFDDA0', key: [.86, .56, .36], amb: [.52, .46, .5] },
        b: { sky: ['#DE7A5E', '#7A4478', '#2A2150'], hill: '#382A52', sun: '#FFB070', key: [.24, .16, .22], amb: [.2, .17, .32], star: .8, night: .95 } } } }],
    ['ufuq', { id: 'ufuqnight', name: 'أُفُق ليلي', va: 'night', dark: true, desc: 'رحلة ليلية بالمنطاد تحت القمر والنجوم: اسماكما على قماش مضاء من الداخل، وبيوت الوادي منوّرة، ومناطيد تلمع حولكما.',
      p: { bg: '#17264A', card: '#1B2C54', ink: '#F8F1E4', accent: '#F4C483', soft: '#263B69', light: '#A9C0EE', muted: '#C3CDE6' }, lux: { btn: '#F4C483', dark: '#0E1833', leaf: ['#F4C483', '#E98A6A', '#F8F1E4'], ring: '#F4C483', line: '#C9A778', sky: { moon: 1, env: ['#C2405A', '#3C5AA8', '#FFF0D6', '#E8B45C', '#2A2350'], land: ['#B9A6B4', '#8A7893', '#6E8C82', '#8A9C8C'],
        a: { sky: ['#6C82BC', '#2F4684', '#152350'], hill: '#1C2A58', sun: '#FFF2D8', key: [.36, .42, .62], amb: [.24, .3, .48], star: .9, night: .8 },
        b: { sky: ['#4C5C9C', '#1F2E62', '#0C1636'], hill: '#131D42', sun: '#FFEBCB', key: [.28, .32, .5], amb: [.19, .23, .4], star: 1, night: 1 } } } }],
    ['miraat', { id: 'miraatruby', name: 'مِرآة ياقوتية', va: 'ruby', dark: true, desc: 'جدران بنقش دمشقي ياقوتي، وستائر مخمل حمراء، وذهب عتيق.',
      p: { bg: '#3A1020', card: '#FFF8F3', ink: '#401523', accent: '#97293F', soft: '#F4E1DF', light: '#FFFFFF', muted: '#765259' }, lux: { btn: '#97293F', dark: '#401523', leaf: ['#C98A3E', '#97293F', '#F4E1DF'], ring: '#97293F', line: '#D3A04E', gd: '#D3A04E', veil: '#25060F', c1: '#FFFAF6', c2: '#F8E9E6', c3: '#F0D8D4', metal4: ['#FFE7AE', '#D3A04E', '#94612A', '#643C16'], li: '#FFF1DF', hv: 'rgba(52,8,20,.92)', la: '#FFF1DF', ls: '#FFE9D2', hs: 'rgba(38,6,14,.88)', na: '#F6C98A', nmu: '#E8C6BC', nc: '#4A1524', ns: '#5A1C2D',
        hall: { c: { gold: '#D5A24E', wall: '#7A2233', trim: '#EFE0CC', silk: '#8E1B2E', ceil: '#EFE2CF', wood: '#5E3420', linen: '#D9C8B0', cloth: '#F3E6D6', rose: '#B3203A', rose2: '#D8596A', heart: '#7E1226', marble: '#8E3B45', dress: '#F8EFE4' }, panel: '#7E1F32', panel2: '#93303F', fresco: ['#8FA6C4', '#F2D8BE', '#D98E86'], day: { env: [.95, .82, .76] }, golden: { env: [.98, .72, .52] }, night: { env: [.62, .50, .42] }, pet: '#C22A44' } } }],
    ['miraat', { id: 'miraatsilver', name: 'مِرآة فضية', va: 'silver', dark: false, desc: 'زرقة ثلجية وفضة مصقولة وأرض من رماد البلوط.',
      p: { bg: '#D8DEE8', card: '#FFFFFF', ink: '#252F42', accent: '#435C8A', soft: '#ECF0F6', light: '#FFFFFF', muted: '#59647A' }, lux: { btn: '#435C8A', dark: '#252F42', leaf: ['#B9C4D6', '#435C8A', '#F1F4F9'], ring: '#435C8A', line: '#A9B6CA', gd: '#A9B6CA', veil: '#0F1626', c1: '#FFFFFF', c2: '#EFF3F8', c3: '#DEE6F0', metal4: ['#FFFFFF', '#C3CCDA', '#8390A6', '#525E74'], li: '#252F42', hv: 'rgba(246,249,253,.92)', la: '#F8FBFF', ls: '#EDF3FC', hs: 'rgba(16,24,42,.86)', gl2: '#DDE6F4', na: '#C9D8F2', nmu: '#C3CEE0', nc: '#1D2942', ns: '#283654', ni: '#F3F7FD',
        hall: { c: { gold: '#C9CED6', wall: '#D9E0EA', trim: '#F6F8FB', silk: '#8FA5C6', ceil: '#EEF2F7', wood: '#6E6A66', linen: '#DDE1E6', cloth: '#F2F5F9', rose: '#F4F6FA', rose2: '#C9D7EC', heart: '#DCE6C8', marble: '#C6CFDC', dress: '#F9FAFC', leaf: '#5C6B58', leaf2: '#8FA08A' }, panel: '#C3D0E2', panel2: '#D3DDEB', fresco: ['#93AED2', '#EEF2F8', '#D6CFE4'], day: { sky: [.74, .83, .94], bnc: [1.8, 1.55, 1.4], sun: [2.9, 2.6, 2.2], env: [.90, .95, 1.04] }, golden: { sky: [.76, .69, .72], env: [.95, .82, .70] }, night: { ngt: [.72, .62, .53], env: [.50, .60, .75] }, pet: '#EDF1F8' } } }],
    ['finjan', { id: 'finjanfiruz', name: 'فِنجان الفيروز', va: 'firuz', dark: true, desc: 'خزف فيروزي وفضة مؤكسدة، ومجلس بلون الليل.',
      p: { bg: '#0A1220', card: '#132A3C', ink: '#EDF7FA', accent: '#8ADBDA', soft: '#1B3A50', light: '#FFFFFF', muted: '#BFD3DE' }, lux: { btn: '#8ADBDA', dark: '#0A1220', leaf: ['#C6CED8', '#2FA8A8', '#EDF7FA'], ring: '#C6CED8', line: '#5F7F92', gd: '#C6CED8', veil: '#08111E', c1: '#173247', c2: '#0E2030', c3: '#0A1826', metal4: ['#FFFFFF', '#C3CBD6', '#7C8898', '#2E3846'], wood3: ['#1C2A38', '#2C4052', '#0C141E'], li: '#CFEDEE', la: '#F3FAFF', ls: '#DCEAF4', hv: 'rgba(6,14,26,.88)', hs: 'rgba(6,14,26,.88)', gl2: '#A8E4E2', ni: '#EDF7FA', na: '#8ADBDA', nmu: '#BFD3DE', nc: '#132A3C', ns: '#1B3A50',
        cup: { c: { wood: '#3E3A3A', brass: '#C2C8D0', copper: '#8C95A0' }, out: '#138C8C', lip: '#D8B05A', ink: '#F4E6C2', ink2: '#D8B05A', ring: '#E6BE6A', ring2: '#EEF2F6', eve: { win: [.50, .60, .86], wrm: [1.45, 1.14, .84] } } } }],
    ['finjan', { id: 'finjansabah', name: 'فِنجان الصباح', va: 'sabah', dark: false, desc: 'نور صباح دافئ، وخزف عاجي بورد صغير، ونحاس أحمر.',
      p: { bg: '#EBDCC8', card: '#FFFAF2', ink: '#43281A', accent: '#96472A', soft: '#F6EADB', light: '#FFFFFF', muted: '#5A4333' }, lux: { btn: '#96472A', dark: '#43281A', leaf: ['#C98A5E', '#C2556A', '#F6EADB'], ring: '#96472A', line: '#D9B08E', gd: '#C98A5E', veil: '#F6EADB', c1: '#FFFCF6', c2: '#F8EDDE', c3: '#F0E0CC', metal4: ['#FFE3CC', '#CF8E62', '#94562F', '#5E3116'], wood3: ['#8A5C3C', '#A87450', '#5A3520'], li: '#6A2F1A', la: '#3E2215', ls: '#4A2A1A', hv: 'rgba(255,248,238,.92)', hs: 'rgba(255,246,234,.92)', gl2: '#B0603C', ni: '#43281A', na: '#8E4126', nmu: '#4E382A', nc: '#FFFAF2', ns: '#F6EADB',
        cup: { c: { wood: '#9A6A44', brass: '#D79A70', copper: '#B56E48', china: '#FBF4E6' }, dusk: .06, dim: .74, ink: '#C24A62', ink2: '#5F8458', day: { win: [1.62, 1.55, 1.44], wrm: [.42, .30, .20] } } } }],
    ['mukhattat', { id: 'mukhattatabyad', name: 'مُخطّط أبيض', va: 'abyad', dark: false, desc: 'ورق أبيض وحبر كحلي على طاولة خشب في ضوء الصباح.',
      p: { bg: '#E3DFD6', card: '#FBF9F4', ink: '#1C2C4A', accent: '#28508F', soft: '#F1EDE4', light: '#FFFFFF', muted: '#51607A' }, lux: { btn: '#28508F', dark: '#1C2C4A', leaf: ['#28508F', '#C9A15A', '#8FA9CC'], ring: '#28508F', line: '#8AA3C8', gd: '#8AA3C8', veil: '#F3F0E9', hv: 'rgba(248,246,240,.92)', hs: 'rgba(246,243,236,.92)', gl2: '#28508F', c1: '#FDFCF8', c2: '#F3F0E8', fr: 'rgba(40,80,143,.55)', gln: 'rgba(40,80,143,.085)', tape: 'rgba(214,196,150,.78)', caps: [['#22365C', '#F4F1EA', '#1A2A48', '#C9A15A'], ['#FBF9F4', '#22365C', '#E3DCCB', '#C9A15A']],
        room: { night: 0, pap: '#DAD6CC', papL: '#F4F1EA', ink: '#16305F', core: '#FFFFFF', d1: '#7C6B59', d2: '#A8957E', bg1: '#C3CCD3', bg2: '#E9EBE8', lc: '#FFEBD0', am: '#AFC0D4', ak: .55, lk: .95, tr: .5, pen: '#20365F', con: .45 } } }],
    ['mukhattat', { id: 'mukhattatdahab', name: 'مُخطّط ذهبي', va: 'dahab', dark: true, desc: 'ورق أسود وخطوط من رقائق الذهب تلمع مع الضوء.',
      p: { bg: '#15120F', card: '#1E1C1B', ink: '#F8F0E2', accent: '#E9C587', soft: '#2A2725', light: '#FFF6E6', muted: '#D2C6B4' }, lux: { btn: '#E9C587', dark: '#1A1714', leaf: ['#E9C587', '#F8F0E2', '#9C8A6C'], ring: '#E9C587', line: '#BF9A5C', gd: '#BF9A5C', veil: '#12100E', hv: 'rgba(12,10,8,.92)', hs: 'rgba(14,12,10,.92)', gl2: '#E9C587', c1: '#222020', c2: '#181717', fr: 'rgba(233,197,135,.62)', gln: 'rgba(233,197,135,.06)', tape: 'rgba(160,140,104,.72)', caps: [['#1B1A1A', '#E9C587', '#111010', '#E9C587'], ['#E9C587', '#1B1A1A', '#B8924F', '#1B1A1A']],
        room: { pap: '#121315', papL: '#24262B', ink: '#E8C27A', foil: 1, core: '#4A4B50', d1: '#26211E', d2: '#40362F', bg1: '#17130F', bg2: '#0A0908', lc: '#FFE6C8', am: '#8A8580', ak: .6, lk: 2.2, pen: '#E6B45A' } } }],
    ['hilal', { id: 'hilalmaghrib', name: 'هِلال المغرب', va: 'maghrib', desc: 'ساعة الإفطار: سماء نحاسية وبيوت دافئة.',
      p: { bg: '#3A2140', card: '#3D2443', ink: '#FFF1DC', accent: '#FFC978', soft: '#533153', light: '#FFF6E6', muted: '#E2CBD0' }, lux: { btn: '#FFC978', dark: '#2A1630', leaf: ['#FFC978', '#3FB0A0', '#E8603C'], ring: '#FFC978', line: '#C58A45', gd: '#FFC978', veil: '#2A1632', vl: '#24122C', glass: 'rgba(52,30,58,.86)', sky: { top: '#2A1B4C', mid: '#7A3A5E', hor: '#D8743F', moon: [.42, .36, .5], amb: [.11, .075, .13] } } }],
    ['hilal', { id: 'hilalsahar', name: 'هِلال السَّحَر', va: 'sahar', desc: 'قبل الفجر: سماء خضراء هادئة ونوافذ السحور.',
      p: { bg: '#0F2C34', card: '#123038', ink: '#EEF6EE', accent: '#E9D58C', soft: '#1C414A', light: '#FFFFF2', muted: '#BFD4D0' }, lux: { btn: '#E9D58C', dark: '#0A2027', leaf: ['#E9D58C', '#4FC0A8', '#E8603C'], ring: '#E9D58C', line: '#9C8A45', gd: '#E9D58C', veil: '#0B2229', vl: '#081C23', glass: 'rgba(12,40,48,.86)', sky: { top: '#04161F', mid: '#0E3B45', hor: '#2F6E6A', moon: [.3, .5, .56], amb: [.045, .1, .12] } } }],
    ['eidiyya', { id: 'eidiyyamint', name: 'عيديّة نعناعية', va: 'mint', desc: 'حارة بلون النعناع والقشطة.',
      p: { bg: '#CFE8D6', card: '#FDFFF8', ink: '#163F3A', accent: '#9C3A22', soft: '#EAF5E4', light: '#FDFFF8', muted: '#4C6A62' }, lux: { btn: '#9C3A22', dark: '#163F3A', leaf: ['#9C3A22', '#F4B63A', '#2F97A0'], ring: '#9C3A22', line: '#8A9A55', gd: '#9C3A22', veil: '#EAF5E4', vl: '#EAF5E4', glass: '#FDFFF8' } }],
    ['eidiyya', { id: 'eidiyyarose', name: 'عيديّة ورديّة', va: 'rose', desc: 'صباح وردي وجدران بلون المشمش.',
      p: { bg: '#F6CFC4', card: '#FFFBF8', ink: '#47243E', accent: '#A12F55', soft: '#FCE7DF', light: '#FFFBF8', muted: '#75516A' }, lux: { btn: '#A12F55', dark: '#47243E', leaf: ['#A12F55', '#F4B63A', '#6A4A8C'], ring: '#A12F55', line: '#C78A5F', gd: '#A12F55', veil: '#FCE7DF', vl: '#FCE7DF', glass: '#FFFBF8' } }],
    ['fanoos', { id: 'fanoosfayrouz', name: 'فانوس فيروزي', va: 'fayrouz', desc: 'زجاج فيروزي ونيلي على جدران خضراء هادئة.',
      p: { bg: '#10302F', card: '#173E3C', ink: '#F2F7EE', accent: '#F2C46E', soft: '#1F4A47', light: '#FFFFF2', muted: '#BFD6D0' }, lux: { btn: '#F2C46E', dark: '#08201F', leaf: ['#F2C46E', '#2E9E9A', '#3A6FC4'], ring: '#F2C46E', line: '#9C7A35', gd: '#F2C46E', veil: '#08201F', vl: '#061918', glass: 'rgba(12,44,42,.86)', room: { wall: '#9DB8A8', ceil: '#4E6E66', glass: ['#22B8A8', '#3A78D0', '#8FD0A0', '#2A5AA8'], cloth: ['#14505A', '#7A3348', '#C9A04A', '#1F6A5A', '#2A3C7A'] } } }],
    ['fanoos', { id: 'fanoosrumman', name: 'فانوس رمّاني', va: 'rumman', desc: 'زجاج أحمر وكهرماني وجدران بيضاء دافئة.',
      p: { bg: '#3E1418', card: '#4E1D21', ink: '#FFF2E8', accent: '#FFC07A', soft: '#5C2629', light: '#FFF8EC', muted: '#E8C6BE' }, lux: { btn: '#FFC07A', dark: '#2A0C10', leaf: ['#FFC07A', '#C23B55', '#E8842A'], ring: '#FFC07A', line: '#B0682E', gd: '#FFC07A', veil: '#2A0C10', vl: '#22090D', glass: 'rgba(54,18,22,.86)', room: { wall: '#D8C3AA', ceil: '#9A7662', glass: ['#D8323C', '#F09A2A', '#A8204A', '#F2C040'], cloth: ['#7A1F2A', '#2A2A46', '#C08A3C', '#5A1830', '#1F4A4A'] } } }],
    ['sirr', { id: 'sirrlayl', name: 'السِّر ليلاً', va: 'layl', dark: true, desc: 'غرفة الطفل قبل النوم: قمر في النافذة ومصابيح صغيرة دافئة.',
      p: { bg: '#2A2346', card: '#2F274F', ink: '#FDF1E4', accent: '#F9B9C9', soft: '#3A3160', light: '#FFF6EC', muted: '#D5C8DC' }, lux: { btn: '#F9B9C9', dark: '#231C3D', leaf: ['#F28BA9', '#74B6EC', '#F6D9A8'], ring: '#E3B565', line: '#C99C5E', gd: '#E3B565', veil: '#221B3C', hv: 'rgba(34,24,62,.92)', hs: 'rgba(40,28,66,.92)', tg: '#FFB3C8', tb: '#A6D6FF', c1: '#382E5E', c2: '#282046', inn: 'rgba(255,255,255,.12)', wood: ['#E9CFA9', '#B98F60', '#7E5A38', '#D3AC7B'],
        room: { night: 1, wall: '#3A3558', wal2: '#262446', flo: '#1C1A33', lamp: '#FFB765', sky0: '#101A44', sky1: '#33407A', lk: 1.6, t1: '#7A6A78', t2: '#54465A', lc: [.62, .66, .86], lum: 1.05, con: .2 } } }],
    ['sirr', { id: 'sirrwaraq', name: 'السِّر بين الورق', va: 'waraq', desc: 'صباح أخضر هادئ وخشب أدفأ.',
      p: { bg: '#E6ECDD', card: '#FCFDF8', ink: '#2F3D33', accent: '#3F6B4F', soft: '#EFF4E8', light: '#FFFFFF', muted: '#586659' }, lux: { btn: '#3F6B4F', dark: '#2F3D33', leaf: ['#F28BA9', '#74B6EC', '#A9BC9C'], ring: '#C99C5E', line: '#B58A54', gd: '#B58A54', veil: '#F1F5EA', hv: 'rgba(249,252,243,.92)', hs: 'rgba(252,249,238,.92)', wood: ['#F7E7CD', '#DDBD90', '#B28A5A', '#EACFA6'],
        room: { wall: '#A9BC9C', wal2: '#D2DCC4', t1: '#EAD9BF', t2: '#C2A27C', sky0: '#A9D2E6', sky1: '#FFF4E0' } } }],
    ['kusoof', { id: 'kusoofblue', name: 'كُسوف البلاتين', va: 'blue', desc: 'بلاتين وليل أزرق وهالة باردة.',
      p: { bg: '#10203F', card: '#13244A', ink: '#EFF5FF', accent: '#B4D2F5', soft: '#1D3560', light: '#E6F0FF', muted: '#C3D2E9' }, lux: { btn: '#B4D2F5', dark: '#0A1630', leaf: ['#B4D2F5', '#8FA9D6', '#FFFFFF'], ring: '#C9D6E8', line: '#8FA6C4', gd: '#CBD9EC', veil: '#0B1833', cor: '#D6E6FF', moon: '#070F22', sun: '#F4F9FF', li: '#E4EEFF', la: '#FFFFFF', hv: 'rgba(10,24,56,.88)', hs: 'rgba(10,14,24,.9)', c1: '#1A3060', c2: '#0E1C3C', metal: ['#FFFFFF', '#93A5BD', '#4E5F78', '#D3DEEC'],
        sea: { k0: '#5E86A8', k1: '#27406B', k2: '#0B1430', g0: .5, gold: [.90, .92, .97], sea: '#16384C', sand: '#A9A29A', cor: [.80, .90, 1] } } }],
    ['kusoof', { id: 'kusoofrose', name: 'كُسوف الورد', va: 'rose', dark: false, desc: 'ذهب وردي وكسوف حلقي عند الفجر: حلقة نور كاملة في سماء مضيئة.',
      p: { bg: '#D8B0AA', card: '#FFF7F1', ink: '#4A2230', accent: '#96384F', soft: '#F8E3DB', light: '#FFFFFF', muted: '#74505B' }, lux: { btn: '#96384F', dark: '#4A2230', leaf: ['#96384F', '#D99A7C', '#E8B9B0'], ring: '#D08E74', line: '#C98873', gd: '#B9705A', veil: '#F6E2D8', cor: '#FFF3DA', moon: '#EFD3CB', gem: '#FFFDF8', sun: '#C9744F', dim: 'rgba(120,50,50,.16)', li: '#43202C', la: '#6E1F38', ls: '#3A1722', hv: 'rgba(250,232,218,.85)', hs: 'rgba(240,205,195,.85)', c1: '#FFFBF7', c2: '#FBE9E0', inn: 'rgba(255,255,255,.8)', cdi: '#4A1526', metal: ['#FFE9DD', '#D48E74', '#98513F', '#F2BBA2'],
        sea: { moon: .93, d0: '#F2C9AE', d1: '#D9A7A6', d2: '#8F7FA6', gold: [1, .66, .52], sea: '#5B6E7E', sand: '#CDA48E', sun: [1, .84, .62] } } }],
    ['itr', { id: 'itroud', name: 'عِطر العود', va: 'oud', dark: true, desc: 'عنبر وعود وورد جوري داكن، وضوء شمعة خلف الحرير.',
      p: { bg: '#2B140B', card: '#3B1E12', ink: '#FFF0DC', accent: '#F2BE74', soft: '#47271A', light: '#F6E3CC', muted: '#DEC5AA' }, lux: { btn: '#F2BE74', dark: '#1E0D07', leaf: ['#F2BE74', '#B3262E', '#FFF0DC'], ring: '#D9A650', line: '#B8803E', gd: '#C68F42', veil: '#210F08', liq: ['#7E3A0C', '#5C1A08', '#D9A268'], cdi: '#FFF6E6', li: '#46261A', la: '#7A2416' } }],
    ['itr', { id: 'itryasmin', name: 'عِطر الياسمين', va: 'yasmin', desc: 'ياسمين أبيض وشاي أخضر، وحرير بلون المريمية.',
      p: { bg: '#B4C7AB', card: '#FDFEF9', ink: '#22372A', accent: '#2C5E40', soft: '#ECF3E6', light: '#FFFFFF', muted: '#4B6151' }, lux: { btn: '#2C5E40', dark: '#22372A', leaf: ['#2C5E40', '#C39A4C', '#A6CC86'], ring: '#C39A4C', line: '#9DB88F', gd: '#AE8638', veil: '#EEF4E9', liq: ['#F0DC8C', '#A3CB88', '#5E8862'], cdi: '#1E3A26', li: '#2C3F33', la: '#275A3C' } }],
    ['tabaqat', { id: 'tabaqatcocoa', name: 'طبقات الشوكولا', va: 'cocoa', dark: true, desc: 'شوكولا داكنة وذهب وتوت أحمر، والشموع مضاءة حولها.',
      p: { bg: '#2E1A14', card: '#3F261C', ink: '#FFF3E2', accent: '#F0C67E', soft: '#4A2E23', light: '#F6E3CC', muted: '#DCC6B0' }, lux: { btn: '#F0C67E', dark: '#1E100B', leaf: ['#F0C67E', '#C4203F', '#FFF3E2'], ring: '#D9A650', line: '#D9A650', gd: '#D9AE5C', veil: '#2A1711', doily: ['#6B4431', '#E3B768', '#3F261C'], pipe: ['#8A5A40', '#6A412D', '#3C2217'], sea: { dark: 1, gold: '#F6CC78', ink: '#4E2A10', tints: [[1, .90, .80, .45], [.88, .16, .24, .35], [1, .62, .56, .20]], mer: ['#6A3F2C', '#F3E2CE', '#B0344A'], lan: [[1.9, 1.1, .56], [1.8, 1.05, .52]], c: { t1: '#5A3222', t2: '#7A4A33', t3: '#4A2719', t4: '#6A3E2A', cream: '#F1DEC6', path: '#C99B66', china: '#E9DFD2', cloth: '#5B3A2E', sponge: '#5A3222', hall: '#7A4A33', tile2: '#4A2719', hill: '#7A6A4A', sky: ['#E8B48A', '#B8748A', '#5C5A8C'] },
        a: { key: [.92, .72, .54], amb: [.27, .21, .19], hz: '#6E4634', md: '#4A2C22', tp: '#2A1812', sunc: [1.5, .90, .45] },
        b: { key: [.98, .74, .50], amb: [.28, .21, .18], hz: '#7A4C34', md: '#4E2C20', tp: '#2A1812', sunc: [1.7, 1.0, .48] } } } }],
    ['tabaqat', { id: 'tabaqatmint', name: 'طبقات النعناع', va: 'mint', desc: 'نعناعي فاتح وأبيض وورد صغير، ومائدة شاي بعد الظهر.',
      p: { bg: '#D3E6DB', card: '#FDFFFC', ink: '#23413A', accent: '#1F5F4F', soft: '#EAF4EE', light: '#FFFFFF', muted: '#4C665D' }, lux: { btn: '#1F5F4F', dark: '#23413A', leaf: ['#1F5F4F', '#C39A4C', '#D98FA0'], ring: '#C39A4C', line: '#8FBCA8', gd: '#C39A4C', veil: '#EDF6F0', doily: ['#FFFFFF', '#7FB59F', '#F6FBF7'], pipe: ['#FFFFFF', '#F1F6EC', '#B4CDBE'], sea: { gold: '#1F5F4F', ink: '#0E332A', tints: [[1, .97, .94, .50], [1, .78, .80, .30], [1, .90, .78, .20]], lan: [[1.25, 1.08, .88], [1.22, 1.03, .80]], mer: ['#BFE0CF', '#FFF8EE', '#F6D3D3'], c: { t1: '#BCDCCB', t2: '#F3F0E6', t3: '#B4D6C6', t4: '#F6F2EA', path: '#E4DCC4', cloth: '#D5E3D8', hall: '#E3EADB', tile2: '#6FA48F', drape: '#3F7F6B', sky: ['#FBE3CC', '#F3CFC6', '#A4CBD2'], berry: '#D0405A' },
        a: { key: [.94, .88, .80], amb: [.40, .42, .41], hz: '#E3F0E6', md: '#C2DFD0', tp: '#93C0AF', sunc: [1.0, .95, .75] },
        b: { key: [1.0, .86, .68], amb: [.40, .40, .37], hz: '#F6F0DA', md: '#CFE3CC', tp: '#98C2AE', sunc: [1.2, 1.0, .65] } } } }],
    ['ghaith', { id: 'ghaithviolet', name: 'غيث البنفسج', va: 'wisteria', desc: 'وستارية بنفسجية تتدلى من كل السقف، وورد أبيض وليلكي، والشمس تدخل بينها بعد المطر.',
      p: { bg: '#D3D0E2', card: '#FFFDFF', ink: '#2F2746', accent: '#5E4090', soft: '#F0EDF7', light: '#FFFFFF', muted: '#5A5273' }, lux: { btn: '#5E4090', dark: '#2F2746', leaf: ['#5E4090', '#B9954F', '#9A86C8'], ring: '#B9954F', line: '#9A86C8', gd: '#B9954F', veil: '#F1EFF8', drop: ['#CFC7EA', '#7560AC', '#47367C', '#C79AC9'], sea: { wis: 2.6, gold: '#5E4090', ink: '#2A1850', tints: [[.80, .70, 1, .40], [1, .97, 1, .40], [.66, .50, .92, .20]], c: { wis: ['#E9DCFA', '#8E6CCB'], door: '#8C82B0', runner: '#A99ACB', tile2: '#5C5480', clay: '#B8806A' },
        a: { key: [.27, .28, .36], amb: [.31, .33, .42], hz: '#CFD0E0', md: '#9C9EBB', tp: '#767A9C', sunc: [.2, .2, .2] },
        b: { key: [1.18, .96, .80], amb: [.38, .37, .42], hz: '#FFEBDD', md: '#CFCFEE', tp: '#8FA2DC', sunc: [1.2, .95, .75] } } } }],
    ['ghaith', { id: 'ghaithnight', name: 'غيث المساء', va: 'night', dark: true, desc: 'مطر ليلي وبيت ذهبي من الداخل، أضواء معلقة وشموع، ثم تنقشع الغيوم عن النجوم.',
      p: { bg: '#142434', card: '#1C3245', ink: '#FFF6E2', accent: '#F2C36E', soft: '#223A4E', light: '#D6E6EE', muted: '#C6D3DA' }, lux: { btn: '#F2C36E', dark: '#0C1824', leaf: ['#F2C36E', '#C46A5A', '#FFF6E2'], ring: '#D9A650', line: '#D9A650', gd: '#D9AE5C', ac0: '#4A1408', veil: '#122130', drop: ['#A9C6D4', '#3F6680', '#1C3C54', '#F2B66A'], sea: { dark: 1, star: 1, sun: .16, bow: 0, gold: '#F8CE78', gold0: '#4A1408', ink: '#4E2A10', tints: [[1, .62, .50, .45], [1, .90, .74, .35], [.92, .34, .30, .20]], lan: [[1.55, .90, .40], [1.45, .84, .38]], c: { wis: ['#FBE3CC', '#E8A070'], door: '#4E7480', runner: '#A8543E', tile2: '#3C4E5A', iron: '#D9D6CC' },
        a: { key: [.16, .20, .30], amb: [.13, .17, .24], hz: '#3E566C', md: '#24384C', tp: '#142434', sunc: [.1, .1, .1] },
        b: { key: [.34, .40, .60], amb: [.17, .20, .28], hz: '#34507A', md: '#172C54', tp: '#0A1634', sunc: [.3, .4, .6] } } } }],
    ['taous', { id: 'taousemerald', name: 'طاووس الزمرد', va: 'emerald', dark: true, desc: 'الطاووس بألوانه الطبيعية: عنق أزرق، وريش أخضر ذهبي تلمع عيونه بضوء الفوانيس في مساء عميق.',
      p: { bg: '#0C2A2C', card: '#0F3436', ink: '#FBF6E4', accent: '#F0C868', soft: '#164244', light: '#CFEDE2', muted: '#BFD8CF' }, lux: { btn: '#F0C868', dark: '#071C1E', leaf: ['#F0C868', '#3FA694', '#FBF6E4'], ring: '#E0B24E', line: '#D9A83E', gd: '#DDB04E', tile: '#0E4A66', eyes: ['#3E9A5C', '#C9A23C', '#1E8C8C', '#14245E'], veil: '#092325', sea: { dark: 1, star: 1, ir: 1, dim: 1, lan: [1.5, .82, .34], gold: '#FFD676', ink: '#6E4A14', tints: [[1, .70, .72, .40], [1, .92, .80, .40], [.90, .40, .48, .20]], eye: ['#4E7A3A', '#6FA04A', '#9A9A40', '#B8963A', '#17A08E', '#1A2A8C'], c: { neck: '#1440A8', body: '#12587E', wing: '#6E5236', wing2: '#2C6E5C', edge: '#4FA070', cheek: '#F2EFE4', beak: '#8E8474', crest: '#2C4E8C', tip: '#1C78A8', leg: '#8A7460', marble: '#C9CEC8', wall: '#B9BDB2', wall2: '#9CA69C', roof: '#5E6A64', roof2: '#6E7A72' },
        a: { key: [.52, .56, .68], amb: [.20, .24, .28], hz: '#5C8C86', md: '#1F4E5C', tp: '#0C2440', sunc: [.4, .5, .5] },
        b: { key: [.40, .44, .60], amb: [.17, .20, .26], hz: '#3E6A74', md: '#15364E', tp: '#081A34', sunc: [.3, .4, .5] } } } }],
    ['taous', { id: 'taousrose', name: 'طاووس الورد', va: 'rose', desc: 'ريش أبيض بعيون وردية وذهبية، وحديقة ورد في ضوء دافئ.',
      p: { bg: '#F2DAD6', card: '#FFFBF8', ink: '#46222B', accent: '#94394F', soft: '#F9ECE8', light: '#FFFFFF', muted: '#6E4D54' }, lux: { btn: '#94394F', dark: '#46222B', leaf: ['#94394F', '#C6954F', '#E7A6AC'], ring: '#C6954F', line: '#C6954F', gd: '#C6954F', tile: '#94394F', eyes: ['#EDB9B6', '#F8DFD0', '#CF9C55', '#94394F'], veil: '#F9ECE7', sea: { ir: .10, gold: '#94394F', ink: '#4A1424', tints: [[1, .62, .70, .45], [.93, .36, .48, .25], [1, .90, .86, .30]], eye: ['#F3DAD6', '#FFF1EC', '#F7CFC8', '#DDAA62', '#F0AEB4', '#C2506A'], c: { neck: '#E3D2CB', body: '#E8D9D2', wing: '#DFC2B8', wing2: '#E6D2CA', edge: '#E2A79C', cheek: '#F2C3BC', crest: '#EFC9C0', tip: '#D26C80', marble: '#DCCAC3', wall: '#F6DDD4', wall2: '#E9C6BC', roof: '#B9786A', roof2: '#CB8E7E' },
        a: { key: [1.14, .90, .78], amb: [.38, .35, .38], hz: '#FFE0D0', md: '#F0C6CC', tp: '#B4AED2', sunc: [1.2, .8, .6] },
        b: { key: [1.12, .78, .62], amb: [.36, .32, .37], hz: '#FFCDB6', md: '#E6B0C0', tp: '#A79FCC', sunc: [1.3, .8, .6] } } } }],
    ['safar', { id: 'safarnight', name: 'سفر المساء', va: 'night', dark: true, desc: 'الرحلة كلها بعد الغروب: قطار أخضر داكن، نوافذ مضيئة، شرر وبخار، وسماء بنفسجية فيها قمر.',
      p: { bg: '#241F47', card: '#2C2654', ink: '#FFF4E4', accent: '#F4C67E', soft: '#363064', light: '#DCD4F4', muted: '#D2C8E4' }, lux: { btn: '#F4C67E', dark: '#17122F', leaf: ['#F4C67E', '#B08CD0', '#FFF4E4'], ring: '#E0B060', line: '#D9A650', gd: '#DDAE58', tile: '#1F5148', tile2: '#6E2A4C', veil: '#1E1A3E', sgn: '#FFF4E4', foot: 'rgba(8,6,30,.5)', sea: { dark: 1, star: [1, 1], ni: [.85, 1], gold: '#F8CC74', ink: '#7E4E1C', ld: [.55, .50, .68], tints: [[1, .72, .84, .45], [.78, .50, .92, .20], [1, .94, .90, .35]], c: { body: '#143F38', body2: '#1A4E45', wheel: '#7A1F2C', band: '#E4D6BC', roof: '#C9C2B8', board: '#1D2C55', velvet: '#2A4E48', carpet: '#1E3532', silk: '#8E7AA8', brick: '#A08C98', brick2: '#B8A2A8' },
        a: { key: [.50, .44, .68], amb: [.20, .19, .30], hz: '#A8688E', md: '#4E3F86', tp: '#1C1C50', sunc: [.5, .4, .5], gr: '#33386A' },
        b: { key: [.30, .32, .52], amb: [.15, .15, .24], hz: '#4C3F78', md: '#23245A', tp: '#0C1034', sunc: [.3, .3, .4], gr: '#222C58' } } } }],
    ['safar', { id: 'safarsnow', name: 'سفر الثلج', va: 'snow', desc: 'القطار أزرق بين جبال بيضاء، وثلج خفيف يمر بالنافذة، والمقصورة دافئة بضوء المصباح.',
      p: { bg: '#D9E4EE', card: '#FDFEFF', ink: '#1B2C44', accent: '#274F7C', soft: '#EDF3F8', light: '#FFFFFF', muted: '#4A5C72' }, lux: { btn: '#274F7C', dark: '#1B2C44', leaf: ['#274F7C', '#B08A4A', '#A83A4C'], ring: '#B08A4A', line: '#B08A4A', gd: '#B58B45', tile: '#274F7C', tile2: '#96303F', veil: '#EAF1F7', sea: { snow: 1, ni: [.35, 1], gold: '#274F7C', ink: '#12253F', tints: [[1, .97, .97, .50], [.92, .20, .30, .30], [1, .78, .82, .20]], c: { body: '#1D4470', body2: '#24517F', wheel: '#8E2230', band: '#F2ECDF', roof: '#F6F9FC', velvet: '#8E2636', carpet: '#5A1A26', brick: '#A9A6A8', brick2: '#C6C4C6', ballast: '#D5DCE4', rock: '#8A8E98', leaf: '#3C5E50', leaf2: '#8FA89E', slab: '#A9ABB0' },
        a: { key: [1.02, .92, .84], amb: [.38, .42, .50], hz: '#F6E4DC', md: '#C6D6E8', tp: '#7FA2CC', sunc: [1.1, .9, .7], gr: '#7F95AE' },
        b: { key: [.36, .40, .58], amb: [.18, .19, .28], hz: '#4E5C8C', md: '#23346A', tp: '#0C1838', sunc: [.3, .3, .4], gr: '#33466E' } } } }],
    ['fusayfisa', { id: 'fusayfisanight', name: 'فسيفساء الليل', va: 'night', dark: true, desc: 'الدار نفسها ليلًا: زليج كوبالت ولازورد يلمع بضوء الفوانيس، وسماء فيها نجوم فوق النافورة.',
      p: { bg: '#141D47', card: '#1B2656', ink: '#FBF3E2', accent: '#F2C67C', soft: '#26326A', light: '#CFDCF6', muted: '#C6CEE6' }, lux: { btn: '#F2C67C', dark: '#0C1230', leaf: ['#F2C67C', '#3F6FC4', '#FBF3E2'], ring: '#E0B060', line: '#D9A650', gd: '#DDAE58', tile: '#1D3F94', tile2: '#0F6A74', veil: '#121A40', foot: 'rgba(6,10,34,.5)', sea: { dark: 1, star: 1, gold: '#F6C66A', ink: '#7A4A18', lan: [2.9, 1.55, .62], tile: ['#D9DDEA', '#17348A', '#0E6E7C', '#6E94D6', '#E0AE4E', '#25479E'], tints: [[1, .97, .98, .50], [.94, .44, .72, .30], [1, .86, .70, .20]], c: { joint: '#8E94B0', panel: '#1C2C6C', wall: '#C9CBE0', wall2: '#A9ADCA', niche: '#39488C', niche2: '#2C3A7C', roof: '#1E3F94', roof2: '#2B52B0', marble: '#DADDEC' },
        a: { key: [.34, .42, .70], amb: [.125, .14, .24], hz: '#5A5C9A', md: '#2A3478', tp: '#0D143E', sunc: [.7, .75, .95] },
        b: { key: [.32, .40, .68], amb: [.12, .135, .235], hz: '#4C4E8E', md: '#20296A', tp: '#0A1034', sunc: [.7, .75, .95] } } } }],
    ['fusayfisa', { id: 'fusayfisarose', name: 'فسيفساء الورد', va: 'rose', desc: 'زليج بلون الورد والرمّان والفيروز في ضوء الأصيل، وجهنمية وردية فوق السبيل.',
      p: { bg: '#F3E0D6', card: '#FFFAF5', ink: '#46201F', accent: '#963A38', soft: '#FAEEE6', light: '#FFFFFF', muted: '#74514A' }, lux: { btn: '#963A38', dark: '#46201F', leaf: ['#963A38', '#D79A5A', '#2F8C8A'], ring: '#C98A54', line: '#C98A54', gd: '#C98F48', tile: '#A2403F', tile2: '#1F7C7C', veil: '#F8E9DF', sea: { gold: '#9A3434', ink: '#E0A860', tile: ['#F7EADF', '#A8413F', '#1F7F80', '#EDB8A4', '#DDA04A', '#C9665A'], tints: [[1, .52, .62, .50], [1, .82, .80, .30], [.90, .24, .42, .20]], c: { joint: '#E2C6B4', panel: '#FBEFE4', wall: '#F6DCCB', wall2: '#E8C4B0', niche: '#F6DECF', niche2: '#FCEDE1', roof: '#A8513F', roof2: '#BC664E' },
        a: { key: [1.14, .84, .62], amb: [.33, .30, .33], hz: '#FFDCC0', md: '#F2C0B4', tp: '#8FA6D0', sunc: [1.3, .86, .58] },
        b: { key: [1.10, .66, .45], amb: [.31, .265, .325], hz: '#FFC79C', md: '#E2A2A0', tp: '#7A86BC', sunc: [1.3, .72, .42] } } } }],
    ['sura', { id: 'suramoon', name: 'سُرى البدر', va: 'moon', desc: 'الرحلة نفسها تحت بدر كامل: رمال فضية بنفسجية، وبوغانفيليا بيضاء، وفوانيس بلون العنبر.',
      p: { bg: '#262344', card: '#2B284C', ink: '#F7F2FB', accent: '#F0CBA0', soft: '#383460', light: '#E6DCF4', muted: '#D2CCE2' }, lux: { btn: '#F0CBA0', dark: '#1A1834', leaf: ['#F0CBA0', '#9C8CC4', '#F7F2FB'], ring: '#D8B48C', line: '#BFA3B8', veil: '#211E3E', foot: 'rgba(14,10,36,.5)', sea: { dark: 1, full: 1, star: .7, sa: '#B79CA0', sa2: '#DCC6C4', tints: [[1, .97, .98, .66], [.86, .74, .96, .20], [1, .90, .78, .14]], c: { drape: '#EFE6F2', tent: '#3A3044' }, lan: [1.8, 1.0, .46],
        a: { key: [.80, .80, 1.12], amb: [.18, .18, .30], hz: '#8C7AA6', md: '#474682', tp: '#1A1B46', sunc: [1.1, 1.06, 1.05] },
        b: { key: [.76, .77, 1.12], amb: [.16, .16, .28], hz: '#77689A', md: '#3A3A76', tp: '#14153A', sunc: [1.1, 1.06, 1.05] } } } }],
    ['sura', { id: 'suradawn', name: 'سُرى الفجر', va: 'dawn', desc: 'الدرب نفسه قبيل الشروق: سماء وردية وزرقاء، وآخر النجوم، ورمال دافئة. لمن يحب النور أكثر من الليل.',
      p: { bg: '#4A3350', card: '#523A59', ink: '#FFF4E8', accent: '#FFD29C', soft: '#614868', light: '#FFE3C4', muted: '#EBD6DA' }, lux: { btn: '#FFD29C', dark: '#35233C', leaf: ['#FFD29C', '#E08A78', '#FFF4E8'], ring: '#F0B884', line: '#E6A482', veil: '#38233F', foot: 'rgba(40,18,44,.5)', gs: 'rgba(56,28,64,.80)', gl: 'rgba(54,28,64,.9)', sea: { dark: 1, star: .35, ld: [-.22, .17, -1], sa: '#D29468', sa2: '#F0C498', tints: [[1, .56, .50, .46], [1, .80, .70, .30], [1, .96, .90, .24]], c: { tent: '#4A3430' }, lan: [1.6, .84, .36],
        a: { key: [1.05, .66, .62], amb: [.27, .23, .36], hz: '#F2A488', md: '#A0709E', tp: '#3E4486', sunc: [1.1, .74, .56] },
        b: { key: [1.30, .78, .60], amb: [.31, .27, .38], hz: '#FFB98C', md: '#C28098', tp: '#5262A4', sunc: [1.25, .78, .52] } } } }],
    ['hareer', { id: 'hareerwine', name: 'حرير عنّابي', va: 'wine', dark: true, desc: 'الطريق نفسه عند الغسق: حرير عنّابي ونحاسي، ورد أحمر، وشموع تضيء الممر حتى السرادق على البحيرة.',
      p: { bg: '#3A0F1C', card: '#481624', ink: '#FBF0E4', accent: '#EFC49A', soft: '#54202E', light: '#F3D9C0', muted: '#E2C6BC' }, lux: { btn: '#EFC49A', dark: '#2A0912', leaf: ['#EFC49A', '#B5485C', '#FBF0E4'], ring: '#E0A878', line: '#C08A62', veil: '#451422', foot: 'rgba(30,6,12,.55)', sea: { dark: 1, gold: '#F0BC74', ink: '#7A3C1A', silk: ['#8E2540', '#5E1529', '#E9B7A6', '#C98A5C'], car: '#8A2A40', gr: '#3A4030', gr2: '#6E6A48', tints: [[1, .86, .80, .34], [.86, .20, .28, .42], [.55, .06, .14, .24]], c: { wood: '#4A2A22', step: '#A58A80', plume: '#E8C4AE', plume2: '#C48E78', leaf: '#5E6E4C', leaf2: '#8C946C', suit: '#1A161E' },
        a: { key: [1.45, .74, .52], amb: [.40, .32, .46], hz: '#F09A78', md: '#8E4A74', tp: '#33305E', sunc: [1.25, .52, .30] },
        b: { key: [.66, .40, .46], amb: [.30, .27, .44], hz: '#B8607A', md: '#4E3068', tp: '#171B42', sunc: [.7, .30, .28] } } } }],
    ['hareer', { id: 'hareersage', name: 'حرير زيتوني', va: 'sage', desc: 'حرير زيتوني وشيفون أبيض في ضوء الصباح، وورد أبيض على جانبي الممر. مناسب لحفلات الحديقة والنهار.',
      p: { bg: '#E3E6D8', card: '#FDFDF8', ink: '#2B3728', accent: '#4C6040', soft: '#F1F3E8', light: '#FFFFFF', muted: '#566052' }, lux: { btn: '#4C6040', dark: '#2B3728', leaf: ['#4C6040', '#B4C09E', '#C2A468'], ring: '#A98C50', line: '#A98C50', veil: '#EEF1E4', foot: 'rgba(28,38,24,.48)', sea: { gold: '#C99A3E', ink: '#4F3A10', silk: ['#B9C6A4', '#93A67E', '#F8FAF0', '#DCC58E'], car: '#F3F2E4', gr: '#4E6B2E', gr2: '#92A850', tints: [[1, 1, .95, .62], [.93, .95, .78, .22], [1, .84, .70, .16]], c: { wood: '#FBF8EE', plume: '#F6EFD8', plume2: '#E0D3AC', leaf: '#5E7A48', leaf2: '#9DB37E', grass: '#4E6E30', grass2: '#A0B45C', suit: '#2A3140' },
        a: { key: [1.65, 1.32, .86], amb: [.48, .50, .48], hz: '#FFEBC0', md: '#CFDDD2', tp: '#7FAACB', sunc: [1.2, .95, .58] },
        b: { key: [1.5, .98, .56], amb: [.40, .40, .44], hz: '#FFD49A', md: '#D3B7A4', tp: '#7C8CB4', sunc: [1.2, .72, .38] } } } }],
    ['mahara', { id: 'maharanight', name: 'مَحارة الليل', va: 'night', dark: true, desc: 'الحديقة نفسها في ليل كحلي: مرجان بنفسجي وقناديل زرقاء مضيئة، واسماكما بالذهب.',
      p: { bg: '#141E40', card: '#1D2851', ink: '#F8F0EA', accent: '#F1C9B4', soft: '#26315F', light: '#B9C4EC', muted: '#C6CBE4' }, lux: { btn: '#F1C9B4', dark: '#0E1532', leaf: ['#F1C9B4', '#A9B6E6', '#F8F0EA'], ring: '#E9BFA6', line: '#C99F8C', veil: '#172148', foot: 'rgba(8,12,38,.45)', sea: { warm: '#FFC890', lamp: '#FFE2BC', gold: '#F6CF8C', ink: '#8A5230', t1: '#E9A9C6', t2: '#B9BDF4', cau: .8, a: { top: '#0B1440', hz: '#33498A', key: '#B9C9FF', sun: .62, amb: '#7C8FD0', fill: .50, gnd: '#26336C', sand: '#8E97C4' },
        b: { top: '#080E30', hz: '#2A3A78', key: '#A9B8F4', sun: .50, amb: '#7080C4', fill: .46, gnd: '#202C60', sand: '#7F88B8' },
        m: { top: '#040822', hz: '#182560', key: '#8FA4F0', sun: .34, amb: '#5668B4', fill: .40, gnd: '#141E4C', sand: '#6670A8' },
        c: { stone: '#DCE0F4', stone2: '#B9C1E4', coral: '#C2688E', coral2: '#FFC4C8', pipe: '#6F68B8', pipe2: '#B9B6F0', petal: '#F6F0FF', heart: '#F0B08C', leaf: '#4F7C9A', leaf2: '#9CC8DC', jelly: '#DDE6FF', jelly2: '#9FB2FF', lampj: '#A9BCFF', fan: '#9A5A92', fan2: '#5F62B0', kelp: '#3F6A8E', far: '#4E62A8' } } } }],
    ['mahara', { id: 'maharasea', name: 'مَحارة الفيروز', va: 'sea', desc: 'الحديقة في ماء فيروزي صافٍ: مرجان مشمشي وأزهار بيضاء وعشب بحري وذهب.',
      p: { bg: '#D3EAE6', card: '#FFFFFF', ink: '#163F46', accent: '#17686C', soft: '#EAF6F3', light: '#FFFFFF', muted: '#486A6C' }, lux: { btn: '#17686C', dark: '#163F46', leaf: ['#17686C', '#9FD3CC', '#DDB872'], ring: '#C59A54', line: '#C59A54', foot: 'rgba(10,44,62,.50)', sea: { ink: '#7A5018', t1: '#FFC2AE', t2: '#FFE0A0', a: { top: '#4FA9B4', hz: '#C4E8E0', key: '#FFF6E0', sun: .98, amb: '#CDEBE6', fill: .60, gnd: '#8FC0B4', sand: '#F6EAD2' },
        b: { top: '#2F6E88', hz: '#F2C6A4', key: '#FFD8AE', sun: .84, amb: '#A9CCD0', fill: .52, gnd: '#6F9A98', sand: '#E9CFAE' },
        m: { top: '#0F3F5E', hz: '#3F8E9E', key: '#B8ECEA', sun: .50, amb: '#7FBCC6', fill: .48, gnd: '#2E6E7C', sand: '#9CC4BC' },
        c: { stone: '#FBF6EC', stone2: '#EADFCB', coral: '#F0806E', coral2: '#FFDCC8', pipe: '#3F9AA0', pipe2: '#BFE9DE', brain: '#F2B98E', petal: '#FFFDF6', leaf: '#4E9A84', leaf2: '#BDE6C8', fan: '#E8806E', fan2: '#4E9EA8', kelp: '#4E9A80', far: '#6FB4B4' } } } }],
    ['manara', { id: 'manaranight', name: 'مَنارة الليل', va: 'night', dark: true, desc: 'الشرفة نفسها في ليلة كحلية: ممر من الضوء على الماء، وشعاع ذهبي يدور في السماء، وفوانيس طائرة وألعاب نارية في الختام.',
      p: { bg: '#131E3F', card: '#1B2850', ink: '#F7F1E6', accent: '#F0C98A', soft: '#22315F', light: '#A9BDEB', muted: '#C2CBE4' }, lux: { btn: '#F0C98A', dark: '#0C1430', leaf: ['#F0C98A', '#9FB6E8', '#F7F1E6'], ring: '#F0C98A', line: '#C9A468', veil: '#16224A', sea: { lamp: '#FFD48C', c: { band: '#22397A', roof: '#1E3066', door: '#22356E', wall: '#EFF0F6', rock: '#4E5674', rock2: '#6C7390', boat: '#7A4B34', boat2: '#4C2E26', petal: ['#F1D9E4', '#A98FC4'] },
        a: { sky: ['#4F6AA8', '#26397A', '#0D1640'], deep: '#0B1536', sun: '#8FA6DC', key: [.40, .48, .74], amb: [.17, .21, .40], star: 1, pw: 1.1 },
        b: { sky: ['#33488A', '#182458', '#070D2A'], deep: '#070F2A', sun: '#7488C4', key: [.32, .39, .64], amb: [.14, .17, .34], star: 1, pw: 1.2 } } } }],
    ['manara', { id: 'manaraday', name: 'مَنارة النهار', va: 'day', desc: 'الشرفة تحت شمس المتوسط: ماء فيروزي وأشرعة بيضاء ونوارس ودلافين، وورود على القوس الأبيض.',
      p: { bg: '#CFE6EE', card: '#FFFFFF', ink: '#17384A', accent: '#1C6686', soft: '#E8F4F7', light: '#FFFFFF', muted: '#4A6472' }, lux: { btn: '#1C6686', dark: '#17384A', leaf: ['#1C6686', '#8CC4D8', '#E3B46E'], ring: '#C99B52', line: '#C99B52', sea: { day: 1, gold: '#D2933A', ink: '#66390C', beam: .22, lamp: '#FFF3D6', c: { band: '#2A6E98', roof: '#24648E', door: '#1F5F88', wall: '#FFFFFF', rock: '#8A8078', rock2: '#B3A898', boat: '#F1EBDD', boat2: '#3F86A8', petal: ['#F06F9A', '#B92C63'], leaf: '#4B7A3E', leaf2: '#8CB05A' },
        a: { sky: ['#D8EFF4', '#8CCBE8', '#3E8FCB'], deep: '#0C6A8C', sun: '#FFF6E0', key: [1.02, .94, .80], amb: [.50, .60, .72], pw: .35 },
        b: { sky: ['#FBE2C8', '#A9CDE6', '#4F8CC4'], deep: '#125F84', sun: '#FFE3B4', key: [1.0, .80, .60], amb: [.42, .50, .64], pw: .8 } } } }],
    ['madd', { id: 'maddnight', name: 'مَدّ ليلي', va: 'night', dark: true, desc: 'الشاطئ تحت البدر والنجوم: زجاجة على الرمل، وموجة فضية تترك اسميكما خلفها.',
      p: { bg: '#141F3A', card: '#1B2848', ink: '#F6F0E6', accent: '#EFC98E', soft: '#24345C', light: '#A9BDEB', muted: '#BFC8E0' }, lux: { btn: '#EFC98E', dark: '#0C1430', leaf: ['#EFC98E', '#9FC9D8', '#F6F0E6'], ring: '#EFC98E', line: '#B99B72', beach: { moon: 1,
        a: { sky: ['#5C73AC', '#283B70', '#101A40'], sun: '#FFF1D4', deep: '#0F2744', shal: '#2F6478', sand: '#B9AE9E', amb: [.24, .3, .46], key: [.42, .5, .72], star: .9 },
        b: { sky: ['#40538C', '#1A2854', '#080F2A'], sun: '#FFEBC8', deep: '#091B36', shal: '#234F68', sand: '#A79D90', amb: [.2, .25, .4], key: [.36, .43, .66], star: 1 } } } }],
    ['madd', { id: 'maddmorning', name: 'مَدّ الصباح', va: 'morning', desc: 'صباح صافٍ على شاطئ فيروزي: زجاجة على رمل أبيض، وموجة تترك اسميكما خلفها.',
      p: { bg: '#E2F1F0', card: '#FDFFFE', ink: '#17414A', accent: '#1C7480', soft: '#EAF6F4', light: '#FFFFFF', muted: '#4F6F74' }, lux: { btn: '#17626D', dark: '#17414A', leaf: ['#1C7480', '#8FD0CA', '#E8B989'], ring: '#C9A36C', line: '#8FC3BF', beach: { dir: [-.55, .5, -.75],
        a: { sky: ['#D9F0F2', '#A9DCEE', '#5FA8DA'], sun: '#FFF6DC', deep: '#0E6E8C', shal: '#59D0C2', sand: '#F0DDBB', amb: [.55, .62, .68], key: [.8, .74, .62] },
        b: { sky: ['#FBE3CF', '#C3D8EE', '#6E93CC'], sun: '#FFEBC2', deep: '#14607F', shal: '#4FBBB4', sand: '#E9CDA8', amb: [.48, .52, .62], key: [.8, .66, .5] } } } }],
    ['wisal', { id: 'wisalnight', name: 'وِصال ليلي', va: 'night', dark: true, desc: 'البجعتان على بحيرة هادئة والبدر خلف القلب الذي يرسمه عنقاهما، وقلب من الشموع على الماء وفوانيس ترتفع بين النجوم.',
      p: { bg: '#1B2450', card: '#1F2957', ink: '#F8F1E6', accent: '#F2C88E', soft: '#2C3870', light: '#AFC0F2', muted: '#C6CDE8' }, lux: { btn: '#F2C88E', dark: '#10173A', leaf: ['#F2C88E', '#E7A0B8', '#F8F1E6'], ring: '#F2C88E', line: '#C9A778', lake: { moon: 1, lamps: .22, c: { leaf: '#3F6C66', leaf2: '#5F8C7C', reed: '#7C83A0' },
        a: { sky: ['#7F8FD0', '#37478F', '#18204C'], hill: '#151C46', sun: '#FFF1D2', deep: '#141C48', key: [.5, .54, .72], amb: [.27, .31, .5], star: .8 },
        b: { sky: ['#5A5FA8', '#262C66', '#0E1335'], hill: '#0D1232', sun: '#FFE9C4', deep: '#0C1233', key: [.44, .46, .62], amb: [.22, .24, .42], star: 1 } } } }],
    ['wisal', { id: 'wisallilac', name: 'وِصال ليلكي', va: 'lilac', desc: 'البجعتان على بحيرة ليلكية مع أول الفجر، يرسم عنقاهما قلباً أمام الشمس، وترسمان على الماء قلباً من الشموع حول اسميكما.',
      p: { bg: '#E6DDF2', card: '#FDFBFF', ink: '#362B52', accent: '#7A4FA0', soft: '#F0EAF8', light: '#FFFFFF', muted: '#665C7C' }, lux: { btn: '#5D4487', dark: '#362B52', leaf: ['#7A4FA0', '#C9A9E0', '#E3B98A'], ring: '#C7A06E', line: '#B79BD0', lake: { c: { petal: ['#C39BE0', '#E3CDF3', '#FBF3FF'] }, pet: ['#C79BE6', '#E4CCF5', '#FFF2FA'],
        a: { sky: ['#FFD5C2', '#DCCBEC', '#E8E0F4'], hill: '#84709F', sun: '#FFE6CC', deep: '#8F82B8', key: [.48, .44, .46], amb: [.46, .45, .55] },
        b: { sky: ['#E79BB4', '#7462AE', '#322E6C'], hill: '#2C2858', sun: '#FFD3A6', deep: '#2D2A60', key: [.46, .38, .48], amb: [.28, .27, .44], star: .6 } } } }],
    ['miqat', { id: 'miqatnight', name: 'ميقات ليلية', va: 'night', dark: true, desc: 'ساعة جيب من الفولاذ والذهب بميناء أزرق كليلة العرس، تُفتح على صورتكما وتنكشف تروسها مع التمرير.',
      p: { bg: '#101A33', card: '#17233F', ink: '#F4EEE1', accent: '#E4BE7C', soft: '#223154', light: '#9FB2DC', muted: '#BCC6DC' }, lux: { btn: '#E4BE7C', dark: '#0B1226', leaf: ['#E4BE7C', '#9FB2DC', '#F4EEE1'], ring: '#E4BE7C', line: '#CFA761', watch: { c: { gold: '#E3E6EC', steel: '#EBC07A', plate: '#8E97AE', bridge: '#AEB6C8', wheel: '#E0AE70', blue: '#3F6BE0', hand: '#F0CE92', second: '#F0CE92', ruby: '#E01645' },
        dial: { face: '#27478F', edge: '#0E1B42', ink: '#F3E9D2', gold: '#E4BE7C' }, back: ['#2A3C6B', '#0B1228'], env0: '#0C1226', env1: '#8FA3D0', light: [.95, .95, 1], amb: [.34, .37, .48], bok: '#7F9BE0', bokk: .1, line: .6, dust: '#F0CE92', sun: 1, dark: 1 } } }],
    ['miqat', { id: 'miqatrose', name: 'ميقات وردية', va: 'rose', desc: 'ساعة جيب من الذهب الوردي بميناء عنّابي، تُفتح على صورتكما وتنكشف تروسها مع التمرير.',
      p: { bg: '#F2DDD8', card: '#FFFAF8', ink: '#43232B', accent: '#93304A', soft: '#F8E9E5', light: '#FFFFFF', muted: '#7C5C60' }, lux: { btn: '#7A2138', dark: '#43232B', leaf: ['#93304A', '#E3A58C', '#D9A0A8'], ring: '#C98B72', line: '#C98B72', watch: { c: { gold: '#EDA88E', steel: '#E2DCDC', plate: '#DCCBC6', bridge: '#EBDDD8', wheel: '#F0B08E', blue: '#8C1F3E', hand: '#F7D2BE', second: '#F7D2BE', ruby: '#D2143C' },
        dial: { face: '#8E2540', edge: '#48101F', ink: '#FBE6DA', gold: '#F2B79C' }, back: ['#FBEAE5', '#DDB3AC'], env0: '#4C2624', env1: '#FFE9E2', bok: '#FFF4F0', bokk: .18, dust: '#C0705A', sun: 1 } } }],
    ['fusul', { id: 'fusulnight', name: 'فصول ليلية', va: 'night', dark: true, desc: 'الكرة الزجاجية في ليل دافئ: شبابيك البيت مضاءة والفوانيس مشتعلة، وفصولها تتبدّل مع التمرير.',
      p: { bg: '#20264F', card: '#272E5C', ink: '#F8F1E4', accent: '#F0C77E', soft: '#363F74', light: '#B9C4EE', muted: '#C9CEE8' }, lux: { btn: '#F0C77E', dark: '#161B3C', leaf: ['#F0C77E', '#E7A0C4', '#F8F1E4'], ring: '#F0C77E', line: '#E2B562', globe: { c: { wall: '#E9DCC8', roof: '#8A4A5A', brick: '#C98A6B', door: '#4F7F86', f1: '#E0567E', f2: '#F6A93B', dress: '#FFFDF8', veil: '#FFF6F2', suit: '#20284A', pine: '#3F7358', pine2: '#4F8562' }, fl: ['#E0567E', '#FFF6E2', '#F6A93B'],
        leaf: ['#E7A0C4', '#4E8A66', '#D9823F', '#FFFFFF'], ground: ['#5C8F62', '#437A55', '#8A7A4A', '#7F8FA8'], sky: ['#5A4F8E', '#2E5A86', '#7A4A68', '#3F5C92'], sky2: ['#8A78B0', '#4F86A0', '#B0706A', '#7A96C2'], wall: ['#262A57', '#1C3350', '#33284E', '#1F2E57'],
        table: '#33395F', wood: '#4A2E2A', gold: '#F0C77E', bok: '#FFC772', bokk: .15, light: [.62, .62, .78], amb: [.3, .32, .48], night: 1, lamp: 1, rim: '#BFD0FF' } } }],
    ['fusul', { id: 'fusulrose', name: 'فصول وردية', va: 'rose', desc: 'الكرة الزجاجية على قاعدة بيضاء بلوحة ذهب وردي، بألوان الورد الهادئة وفصول تتبدّل مع التمرير.',
      p: { bg: '#F6E8EA', card: '#FFFFFF', ink: '#4A3038', accent: '#A8506A', soft: '#FAEFF0', light: '#FFFFFF', muted: '#7E636B' }, lux: { btn: '#A8506A', dark: '#4A3038', leaf: ['#A8506A', '#F2B7C6', '#E3A58C'], ring: '#D99A82', line: '#D99A82', globe: { c: { wall: '#FFF1DC', roof: '#A65D74', brick: '#C98A6B', door: '#8A5068', f1: '#C9486F', f2: '#F2B7C6', dress: '#FFFDF8', veil: '#FFF6F2', suit: '#5A4552', pine: '#3F7358', pine2: '#4F8562' }, fl: ['#C9486F', '#FFF6E2', '#F2B7C6'],
        leaf: ['#F6B9CB', '#8FB27E', '#D9694F', '#FFFFFF'], ground: ['#A9C08A', '#86AC74', '#C09C70', '#A9AE98'], sky: ['#F4C6D3', '#C4DFE6', '#F3C4AE', '#BDC3E2'], sky2: ['#FBE9EC', '#EAF3F0', '#FBE6D9', '#E4E7F5'], wall: ['#F5E6E8', '#EEEDE8', '#F4E4DC', '#EAE8F0'],
        table: '#EFE4E2', wood: '#EADFD8', gold: '#E3A58C', bok: '#FFFFFF', bokk: .16 } } }],
    ['hikaya', { id: 'hikayanight', name: 'حكاية ليلية', va: 'night', dark: true, desc: 'كتاب منبثق بألوان الليل: قمر ونجوم معلّقة وشبابيك مضاءة، تنقلب صفحاته مع التمرير.',
      p: { bg: '#1B2350', card: '#222B5E', ink: '#F7F0E2', accent: '#F0C77E', soft: '#313C78', light: '#A9B2DC', muted: '#C6CBE6' }, lux: { btn: '#F0C77E', dark: '#141A40', leaf: ['#F0C77E', '#B9A3E0', '#F7F0E2'], ring: '#F0C77E', line: '#E2B562', paper: { night: 1, page: '#E9E4EE', cast: 'rgba(8,10,40,.5)', sun: '#FFF1C4', cloud: '#A9B2DC', hill: '#3F5A78', hill2: '#5A669E', leaf: '#3B6A68', leaf2: '#5A8A80', leaf3: '#8DB0A0', rose: '#B4577E', rose2: '#D89AB6', rose3: '#F1D6DC', gold: '#E2B562', wall: '#D9D4EA', wall2: '#B4B2DA', roof: '#5A5FA4', window: '#FFDC8A', lit: .85, dove: '#FFFFFF', car: '#7E3B6E', veil: '#CFC9E6', wing: '#B9A3E0', table: '#39447E', backdrop: '#1B2350', cloth: '#1E2A66', light: [.5, .5, .68], amb: [.36, .37, .56] } } }],
    ['hikaya', { id: 'hikayaspring', name: 'حكاية الربيع', va: 'spring', desc: 'كتاب منبثق بألوان الربيع: أخضر ومشمشي وسماء صافية، تنقلب صفحاته مع التمرير.',
      p: { bg: '#E6F0E1', card: '#FFFFFA', ink: '#24463B', accent: '#C65A42', soft: '#EEF4E6', light: '#FFFFFF', muted: '#587066' }, lux: { btn: '#2C6152', dark: '#24463B', leaf: ['#2C6152', '#F4B183', '#CFA04C'], ring: '#CFA04C', line: '#CFA04C', paper: { page: '#FBF8EC', cast: 'rgba(30,50,35,.34)', sun: '#F7D173', cloud: '#FFFFFF', hill: '#A9C79A', hill2: '#BFDDE0', leaf: '#3F7653', leaf2: '#6FA06F', leaf3: '#A8C98F', rose: '#E0765E', rose2: '#F4B183', rose3: '#FBE3C0', gold: '#CFA04C', wall: '#FFF8EA', wall2: '#EADFC6', roof: '#4E8F87', window: '#FFE9A8', lit: .5, dove: '#FFFFFF', car: '#2F7F78', veil: '#F3F1DE', wing: '#F0A35E', table: '#CFE0CC', backdrop: '#EEF5E9', cloth: '#2C6152' } } }],
    ['riwaq', { id: 'riwaqnight', name: 'رِواق ليلي', va: 'night', dark: true, desc: 'ممر الأقواس تحت القمر: بحر ساكن ونجوم وفوانيس مضاءة وورد أبيض.',
      p: { bg: '#141B3C', card: '#182146', ink: '#F7EFDF', accent: '#F0C77E', soft: '#273364', light: '#8E9CD0', muted: '#C3C9E2' }, lux: { btn: '#F0C77E', dark: '#0E1534', leaf: ['#F0C77E', '#8E9CD0', '#F7EFDF'], ring: '#F0C77E', line: '#D7A95C', world: { sky: ['#0B1230', '#1D2A5C', '#4A5A96'], sun: '#A9BCEB', power: .62, disk: '#FFF9EA', hill: '#1B2650', cloud: ['#7F8EC4', '#2A3668'], sea: ['#0E1838', '#1D2C5C'], stone: '#C9CCE0', roses: ['#FFFFFF', '#F3E3DC', '#E9C9CE', '#FFF6E2'], leaf: '#4F7268', veil: '#EEF0FF', door: '#5A3420', lamp: 1.25, night: 1, el: .24 } } }],
    ['riwaq', { id: 'riwaqsea', name: 'رِواق البحر', va: 'sea', desc: 'ممر أقواس بيضاء في نهار صافٍ على البحر، مع ورد أبيض وأزرق.',
      p: { bg: '#DDECF3', card: '#FFFFFF', ink: '#1F3F57', accent: '#2C6E97', soft: '#E6F1F6', light: '#FFFFFF', muted: '#55707F' }, lux: { btn: '#235F86', dark: '#1F3F57', leaf: ['#2C6E97', '#9CC3DA', '#D9B36A'], ring: '#C99A55', line: '#C99A55', world: { sky: ['#5C9FD3', '#A9D3EA', '#E6F3F4'], sun: '#FFF0CF', power: 1.0, disk: '#FFFFFF', hill: '#8FB4C8', cloud: ['#FFFFFF', '#CFE1EC'], sea: ['#2E86A8', '#57AFC2'], stone: '#FFFDF8', roses: ['#FFFFFF', '#A9C4EA', '#6E93D2', '#FDF0E2'], leaf: '#5F8A5A', veil: '#FFFFFF', door: '#3D7392', lamp: .25, el: .24 } } }],
    ['nada', { id: 'nadablue', name: 'ندى أزرق', va: 'blue', desc: 'باقات زرقاء بالألوان المائية، وصوركم بحواف ضربات الفرشاة.',
      p: { bg: '#FCFDFF', ink: '#2E3A52', accent: '#35629E', soft: '#E8F0FA', muted: '#5F6B82', petal: '#97B8E2' }, lux: { btn: '#35629E', dark: '#2E3A52', petal: '#D3E2F5', ring: '#35629E' } }],
    ['nada', { id: 'nadalilac', name: 'ندى ليلكي', va: 'lilac', desc: 'باقات ليلكية ووردية بالألوان المائية، وصوركم بحواف ضربات الفرشاة.',
      p: { bg: '#FEFCFF', ink: '#42345A', accent: '#7A4A9E', soft: '#F3EAF9', muted: '#6E6280', petal: '#C5A5DE' }, lux: { btn: '#7A4A9E', dark: '#42345A', petal: '#E9DBF3', ring: '#7A4A9E' } }],
    ['qurtuba', { id: 'qurtubawine', name: 'قرطبة عنّابي', va: 'wine', desc: 'زليج عنّابي ورملي، وأقواس عنّابية وعاجية على أعمدة رخام.',
      p: { bg: '#FBF4E8', ink: '#3E171D', accent: '#7F2834', soft: '#F1E0D0', muted: '#6B5652' }, lux: { btn: '#7F2834', dark: '#5C1823', leaf: ['#7F2834', '#C08A6A', '#D59A34'] } }],
    ['qurtuba', { id: 'qurtubagreen', name: 'قرطبة زمرّدي', va: 'emerald', desc: 'زليج زمرّدي وأخضر فستقي، وأقواس خضراء وعاجية على أعمدة رخام.',
      p: { bg: '#F8F6E9', ink: '#12332A', accent: '#14654F', soft: '#E2EAD8', muted: '#55625A' }, lux: { btn: '#14654F', dark: '#0C4A3B', leaf: ['#14654F', '#86AD92', '#D59A34'] } }],
    ['kanoon', { id: 'kanoonsunset', name: 'كانون الغروب', va: 'sunset', desc: 'غروب بنفسجي وذهبي فوق الثلج، وصورتكم خلف شبّاك مضيء.',
      p: { bg: '#FBF1EC', ink: '#3A2A4E', accent: '#A2432F', soft: '#F5DFD8', muted: '#74607A' }, lux: { btn: '#A2432F', dark: '#2A2352', leaf: ['#553F63', '#8A5C7C', '#E6B3B0'], ring: '#A2432F' } }],
    ['kanoon', { id: 'kanoonaurora', name: 'كانون الشفق', va: 'aurora', desc: 'شفق قطبي أخضر فوق الثلج، وصورتكم خلف شبّاك مضيء.',
      p: { bg: '#EDF6F3', ink: '#12333A', accent: '#17685E', soft: '#D6EAE4', muted: '#4F6A6C' }, lux: { btn: '#17685E', dark: '#0B2C38', leaf: ['#24504F', '#3F7374', '#9FC6BF'], ring: '#17685E' } }]
  ].forEach(([base, v]) => { const i = T.findIndex(t => t.id === base), b = T[i]; let at = i + 1; while (T[at] && T[at].st === b.st) at++; T.splice(at, 0, Object.assign({}, b, v, { p: Object.assign({}, b.p, v.p), lux: Object.assign({}, b.lux, v.lux) })); });

  const FONTS_D = ['Noto Naskh Arabic', 'Aref Ruqaa', 'Amiri', 'El Messiri', 'Reem Kufi', 'Changa', 'Marhey', 'Tajawal'];
  const FONTS_B = ['Tajawal', 'El Messiri', 'Changa', 'Amiri', 'Noto Naskh Arabic'];
  const FONTS_S = ['Aref Ruqaa', 'Ruwudu', 'Amiri', 'El Messiri', 'Reem Kufi'];
  const LAYOUTS = { classic: 'كلاسيكي (بطاقة)', luxe: 'فاخر تحريري (صور وخط ديواني)' };
  const FONT_URL = 'https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Aref+Ruqaa:wght@400;700&family=Changa:wght@500;600;700&family=El+Messiri:wght@500;700&family=Marhey:wght@500;600&family=Reem+Kufi:wght@500;600&family=Tajawal:wght@400;500;700&family=Cormorant+Garamond:wght@500;600&family=Jost:wght@500&family=Ruwudu:wght@400;600&family=Noto+Naskh+Arabic:wght@400;600&display=swap';

  const byId = id => T.find(t => t.id === id);
  // merge base + overrides ({p:{...}, f:{...}, opening, ambient, density, orn, hero})
  // invitation sections, in their default order. Each invitation (or template) may reorder, hide, rename or add its own.
  const SECTIONS = [
    { id: 'hero', name: 'الواجهة: الأسماء والغلاف' },
    { id: 'letter', name: 'الترحيب', title: 'أحبّاءنا الأعزاء' },
    { id: 'project', name: 'المشروع', title: 'عن المشروع' },
    { id: 'countdown', name: 'العدّ التنازلي', title: 'العدّ التنازلي' },
    { id: 'timeline', name: 'برنامج اليوم', title: 'برنامج اليوم' },
    { id: 'band1', name: 'صورة فاصلة (الصورة 2)' },
    { id: 'events', name: 'المناسبات', title: 'المناسبات' },
    { id: 'team', name: 'فريق المشروع واللجنة', title: 'فريق المشروع' },
    { id: 'dress', name: 'اللباس', title: 'اللباس' },
    { id: 'story', name: 'حكايتنا', title: 'ومن هنا تبدأ حكايتنا' },
    { id: 'faq', name: 'أسئلة الضيوف', title: 'قبل ما تجون' },
    { id: 'rsvp', name: 'تأكيد الحضور', title: 'نرجو تأكيد الحضور' },
    { id: 'wishes', name: 'حائط التهاني', title: 'تهاني الأحباب' },
    { id: 'contact', name: 'التواصل', title: 'للتنسيق والاستفسار' },
    { id: 'band2', name: 'صورة فاصلة (الصورة 5)' },
    { id: 'gallery', name: 'معرض الصور', title: 'من قصتنا' },
    { id: 'map', name: 'الموقع والخريطة', title: 'الموقع' },
    { id: 'closing', name: 'الختام' }
  ];
  const CUSTOM_KINDS = { text: 'نص وصورة', photo: 'صورة كاملة', quote: 'عبارة أو آية' };
  // the final ordered list: the invitation's own list, else the template's, else the default; sections added later slot in at their default place
  function sectionOrder(d, tpl) {
    const src = d && d.sections && d.sections.length ? d.sections : tpl && tpl.sections && tpl.sections.length ? tpl.sections : [];
    const out = src.filter(s => s && (s.custom ? CUSTOM_KINDS[s.custom] : SECTIONS.some(x => x.id === s.id))).map(s => Object.assign({}, s));
    SECTIONS.forEach((x, i) => {
      if (out.some(s => s.id === x.id)) return;
      const prev = SECTIONS.slice(0, i).reverse().find(p => out.some(s => s.id === p.id));
      const at = prev ? out.findIndex(s => s.id === prev.id) + 1 : 0;
      out.splice(at, 0, { id: x.id, on: true });
    });
    return out;
  }

  // texts, photos and sections a factory template brings into an invitation
  function applyDefaults(d, t) {
    if (!t) return d;
    const df = t.defaults || {};
    Object.keys(df).forEach(k => { const v = df[k]; if (v !== '' && v != null && !(Array.isArray(v) && !v.length)) d[k] = JSON.parse(JSON.stringify(v)); });
    if (t.sections && t.sections.length) d.sections = JSON.parse(JSON.stringify(t.sections));
    return d;
  }

  // designs that draw their countdown and events both ways: their own layout, or cards
  const CARD_STS = ['eidiyya', 'hilal', 'fanoos', 'finjan', 'itr', 'miraat', 'mukhattat', 'sirr', 'kusoof', 'tabaqat', 'ghaith', 'taous', 'safar', 'fusayfisa', 'sura', 'hareer', 'mahara', 'mashrabiya', 'manara', 'madd', 'almas', 'layla', 'ahd', 'ufuq', 'wisal', 'miqat', 'fusul', 'hikaya', 'riwaq', 'nada', 'qurtuba', 'kanoon', 'qamaria', 'injaz', 'bustan', 'ghusn', 'lilac'];
  const hasCards = t => CARD_STS.includes(t.st);
  // which of them open with cards: the site's default, and what the owner chose in the dashboard
  const DEFAULT_CARDS = [];
  let cardSts = DEFAULT_CARDS;
  const setCards = list => { cardSts = Array.isArray(list) ? list : DEFAULT_CARDS; };

  function resolve(id, custom, overrides) {
    let base = byId(id), extra = null, cust = null;
    if (!base && custom) { const c = custom.find(x => x.id === id); if (c) { base = byId(c.base) || T[0]; extra = c.overrides; cust = c; } }
    base = base || T[0];
    const out = JSON.parse(JSON.stringify(base));
    if (cardSts.includes(out.st)) out.boxed = true;
    [extra, overrides].forEach(o => {
      if (!o) return;
      if (o.p) Object.assign(out.p, o.p);
      if (o.f) Object.assign(out.f, o.f);
      ['opening', 'ambient', 'density', 'orn', 'hero', 'layout'].forEach(k => { if (o[k]) out[k] = o[k]; });
      if (o.dark !== undefined) out.dark = o.dark;
      if (o.boxed !== undefined) out.boxed = !!o.boxed;
      if (o.lux) out.lux = Object.assign({}, out.lux, o.lux);
    });
    // dark is guessed from the background when not set
    if (out.dark === undefined) out.dark = lum(out.p.bg) < .35;
    out.layout = out.layout || 'classic';
    out.f.s = out.f.s || out.f.d;
    // a factory template carries its own default sections, texts and photos
    if (cust) { if (cust.sections) out.sections = JSON.parse(JSON.stringify(cust.sections)); if (cust.defaults) out.defaults = JSON.parse(JSON.stringify(cust.defaults)); }
    return out;
  }
  function lum(hex) {
    const m = /^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})/i.exec(hex || ''); if (!m) return 1;
    const c = [1, 2, 3].map(i => { const v = parseInt(m[i], 16) / 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); });
    return .2126 * c[0] + .7152 * c[1] + .0722 * c[2];
  }
  function contrast(a, b) { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }

  // colour family of a template, from its accent (dark templates are their own family)
  function colorFam(t) {
    if (t.dark) return 'dark';
    const m = /^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})/i.exec((t.p && t.p.accent) || ''); if (!m) return 'neutral';
    const [r, g, b] = [m[1], m[2], m[3]].map(x => parseInt(x, 16) / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
    if (d < .08) return 'neutral';
    let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360;
    if (h >= 330 || h < 15) return l > .45 ? 'pink' : 'red';
    if (h < 70) return 'gold'; if (h < 170) return 'green'; if (h < 250) return 'blue'; if (h < 300) return 'purple'; return 'pink';
  }
  // two hand-painted flowers (img/art) for a template: its painting's own, else chosen by colour family
  const FLORA = { red: ['rose-red', 'rose-crimson'], pink: ['rose-cluster', 'rose-blush'], gold: ['rose-yellow', 'lily-orange'], green: ['rose-cluster', 'agapanthus'], blue: ['rose-blush', 'agapanthus'], purple: ['rose-cluster', 'agapanthus'], dark: ['rose-yellow', 'rose-red'], neutral: ['rose-coral', 'rose-blush'] };
  function flora(t) {
    if (!t || t.flora === false) return null;
    if (t.art && t.art.top) return { top: t.art.top, bottom: t.art.bottom || t.art.top };
    const [top, bottom] = FLORA[colorFam(t)] || FLORA.neutral; return { top, bottom };
  }
  // designs: templates that share one composition are shown as one design with colour versions
  const FAMILIES = [
    { id: 'almas', name: 'ألماس', members: ['almas', 'almasnight', 'almasgreen'] },
    { id: 'injaz', name: 'إنجاز', members: ['injaz', 'injazivory', 'injazneon'] },
    { id: 'wamid', name: 'وَميض', members: ['wamid', 'wamidemerald', 'wamidnight'] },
    { id: 'hadil', name: 'هَديل', members: ['hadil', 'hadilrose', 'hadilnight'] },
    { id: 'waraq', name: 'وَرَق', members: ['waraq', 'waraqsage', 'waraqnight'] },
    { id: 'tiraz', name: 'طِراز', members: ['tiraz', 'tirazsage', 'tiraznight'] },
    { id: 'rawda', name: 'رَوْضة', members: ['rawda', 'rawdasage', 'rawdasky'] },
    { id: 'bahw', name: 'بَهْو', members: ['bahw', 'bahwrose', 'bahwnight'] },
    { id: 'layla', name: 'ليلة العمر', members: ['layla', 'laylarose', 'laylaemerald'] },
    { id: 'ahd', name: 'عَهد', members: ['ahd', 'ahdpearl', 'ahdnight'] },
    { id: 'ufuq', name: 'أُفُق', members: ['ufuq', 'ufuqsunset', 'ufuqnight'] },
    { id: 'miraat', name: 'مِرآة', members: ['miraat', 'miraatruby', 'miraatsilver'] },
    { id: 'finjan', name: 'فِنجان', members: ['finjan', 'finjanfiruz', 'finjansabah'] },
    { id: 'mukhattat', name: 'مُخطّط', members: ['mukhattat', 'mukhattatabyad', 'mukhattatdahab'] },
    { id: 'hilal', name: 'هِلال', members: ['hilal', 'hilalmaghrib', 'hilalsahar'] },
    { id: 'eidiyya', name: 'عيديّة', members: ['eidiyya', 'eidiyyamint', 'eidiyyarose'] },
    { id: 'fanoos', name: 'فانوس', members: ['fanoos', 'fanoosfayrouz', 'fanoosrumman'] },
    { id: 'sirr', name: 'السِّر', members: ['sirr', 'sirrlayl', 'sirrwaraq'] },
    { id: 'kusoof', name: 'كُسوف', members: ['kusoof', 'kusoofblue', 'kusoofrose'] },
    { id: 'itr', name: 'عِطر', members: ['itr', 'itroud', 'itryasmin'] },
    { id: 'tabaqat', name: 'طبقات', members: ['tabaqat', 'tabaqatcocoa', 'tabaqatmint'] },
    { id: 'ghaith', name: 'غيث', members: ['ghaith', 'ghaithviolet', 'ghaithnight'] },
    { id: 'taous', name: 'طاووس', members: ['taous', 'taousemerald', 'taousrose'] },
    { id: 'safar', name: 'سفر', members: ['safar', 'safarnight', 'safarsnow'] },
    { id: 'fusayfisa', name: 'فسيفساء', members: ['fusayfisa', 'fusayfisanight', 'fusayfisarose'] },
    { id: 'sura', name: 'سُرى', members: ['sura', 'suramoon', 'suradawn'] },
    { id: 'hareer', name: 'حرير', members: ['hareer', 'hareerwine', 'hareersage'] },
    { id: 'mahara', name: 'مَحارة', members: ['mahara', 'maharanight', 'maharasea'] },
    { id: 'manara', name: 'مَنارة', members: ['manara', 'manaranight', 'manaraday'] },
    { id: 'lahn', name: 'لحن', members: ['lahn', 'lahnteal', 'lahnnight'] },
    { id: 'mashrabiya', name: 'مشربيّة', members: ['mashrabiya', 'mashrabiyapearl', 'mashrabiyanight'] },
    { id: 'madd', name: 'مَدّ', members: ['madd', 'maddnight', 'maddmorning'] },
    { id: 'wisal', name: 'وِصال', members: ['wisal', 'wisalnight', 'wisallilac'] },
    { id: 'miqat', name: 'ميقات', members: ['miqat', 'miqatnight', 'miqatrose'] },
    { id: 'fusul', name: 'فصول', members: ['fusul', 'fusulnight', 'fusulrose'] },
    { id: 'hikaya', name: 'حكاية', members: ['hikaya', 'hikayanight', 'hikayaspring'] },
    { id: 'riwaq', name: 'رِواق', members: ['riwaq', 'riwaqnight', 'riwaqsea'] },
    { id: 'nada', name: 'ندى', members: ['nada', 'nadablue', 'nadalilac'] },
    { id: 'qurtuba', name: 'قرطبة', members: ['qurtuba', 'qurtubawine', 'qurtubagreen'] },
    { id: 'kanoon', name: 'كانون', members: ['kanoon', 'kanoonsunset', 'kanoonaurora'] },
    { id: 'bustan', name: 'بستان', members: ['bustan'] },
    { id: 'qamaria', name: 'قمرية', members: ['qamaria'] },
    { id: 'ghusn', name: 'غصن', members: ['ghusn'] },
    { id: 'lilac', name: 'ليلك', members: ['lilac'] },
    { id: 'coast', name: 'الساحل الإيطالي', members: ['amalfi', 'coastrose', 'goldcliff', 'sunsetcoast', 'springcliff', 'amalfinight'] },
    { id: 'palaces', name: 'قصور وبحيرات', members: ['alhambra', 'venicesunset', 'comoterrace', 'lakevilla', 'moonbosphorus'] },
    { id: 'seal', name: 'صورة وختم', members: ['olive', 'champagne', 'blush', 'sage', 'midnight'] },
    { id: 'arch', name: 'القوس', members: ['royal', 'jasmine', 'andalus', 'lanterns'] },
    { id: 'circle', name: 'الدائرة', members: ['night', 'doves', 'hearts', 'butterfly'] },
    { id: 'frame', name: 'إطار الورد', members: ['garden', 'rose', 'autumn'] },
    { id: 'plain', name: 'البسيط', members: ['waad', 'sea', 'desert'] }
  ];
  // the design a template belongs to (a factory template or an unknown id is a design of its own)
  function familyOf(id, name) {
    const f = FAMILIES.find(x => x.members.includes(id));
    return f || { id, name: name || (byId(id) || {}).name || id, members: [id] };
  }
  // group a template list into designs, keeping the list's order of first appearance
  function families(list) {
    const out = [], seen = {};
    list.forEach(t => {
      const f = familyOf(t.id, t.name);
      if (!seen[f.id]) { seen[f.id] = { id: f.id, name: f.name, members: [] }; out.push(seen[f.id]); }
      seen[f.id].members.push(t);
    });
    // members follow the design's own order
    out.forEach(f => { const ord = (FAMILIES.find(x => x.id === f.id) || { members: [] }).members; f.members.sort((a, b) => (ord.indexOf(a.id) + 1 || 99) - (ord.indexOf(b.id) + 1 || 99)); });
    return out;
  }

  function photoRole(t, i, d) {
    if (t.layout !== 'luxe') return 'معرض الصور';
    if (t.st === 'injaz') return 'صور المشروع';
    if (t.st) return i === 0 ? 'الغلاف' : 'داخل الدعوة';
    const dr = (d && d.dress) || {};
    if (i === 2) return dr.men ? 'بجانب لباس الرجال' : 'بجانب لباس الرجال (تظهر مع ملاحظة لباس الرجال)';
    if (i === 3) return dr.women ? 'بجانب لباس السيدات' : 'بجانب لباس السيدات (تظهر مع ملاحظة لباس السيدات)';
    return ['الغلاف', 'بين الأقسام', '', '', 'بين الأقسام'][i] || 'معرض الصور';
  }
  // designs that are still being worked on: not in the shop, and their files are not loaded (see index.html)
  // a design by its st, or one colour version by its id
  const HOLD = [];
  for (let i = T.length - 1; i >= 0; i--) if (HOLD.includes(T[i].st) || HOLD.includes(T[i].id)) T.splice(i, 1);
  if (HOLD.includes('fanoos')) delete OPENINGS.tinpunch;
  for (let i = FAMILIES.length - 1; i >= 0; i--) { if (HOLD.includes(FAMILIES[i].id)) FAMILIES.splice(i, 1); else FAMILIES[i].members = FAMILIES[i].members.filter(m => !HOLD.includes(m)); }
  window.WaadTemplates = { applyDefaults, photoRole, FAMILIES, familyOf, families, colorFam, flora, SECTIONS, CUSTOM_KINDS, sectionOrder, list: T, byId, resolve, contrast, OPENINGS, hasCards, CARD_STS, setCards, AMBIENTS, ORNS, HEROS, LAYOUTS, FONTS_D, FONTS_B, FONTS_S, FONT_URL };
})();

;
/* Waad effects: opening animations + ambient motion (birds, petals, stars...).
   All DOM + CSS, no libraries. Everything stops under prefers-reduced-motion. */
(function () {
  'use strict';
  const RM = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];

  // ---------- shapes ----------
  const SHAPES = {
    bird: c => `<svg viewBox="0 0 60 30" aria-hidden="true"><g fill="${c}"><path class="wl" d="M30 16 C24 6 14 2 2 6 C12 8 20 12 28 18Z"/><path class="wr" d="M30 16 C36 6 46 2 58 6 C48 8 40 12 32 18Z"/><ellipse cx="30" cy="18" rx="5" ry="3"/></g></svg>`,
    dove: c => `<svg viewBox="0 0 80 50" aria-hidden="true"><g fill="${c}"><path class="wl" d="M36 24 C30 8 18 2 4 4 C14 10 22 18 32 28Z"/><path d="M20 30 C30 24 46 22 58 26 C64 22 70 22 74 26 C70 27 66 29 64 32 C56 40 40 42 28 38 C22 36 18 34 20 30Z"/><path class="wr" d="M40 24 C46 6 58 0 72 2 C62 10 54 18 44 28Z" opacity=".85"/></g></svg>`,
    petal: c => `<svg viewBox="0 0 20 24" aria-hidden="true"><path fill="${c}" d="M10 0 C17 5 20 13 15 20 C12 24 8 24 5 20 C0 13 3 5 10 0Z"/><path d="M10 3 C9 9 9 15 10 21" stroke="rgba(0,0,0,.12)" fill="none"/></svg>`,
    jasmine: c => `<svg viewBox="0 0 40 40" aria-hidden="true"><g fill="${c}">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="20" cy="10" rx="5.5" ry="9" transform="rotate(${a} 20 20)"/>`).join('')}</g><circle cx="20" cy="20" r="3.2" fill="#E8C766"/></svg>`,
    leaf: c => `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="${c}" d="M2 22 C2 10 10 2 22 2 C22 14 14 22 2 22Z"/><path d="M3 21 L20 4" stroke="rgba(0,0,0,.18)" stroke-width="1"/></svg>`,
    heart: c => `<svg viewBox="0 0 24 22" aria-hidden="true"><path fill="${c}" d="M12 21 C5 15 0 11 0 6 C0 2.5 2.7 0 6 0 C8.5 0 10.6 1.4 12 3.5 C13.4 1.4 15.5 0 18 0 C21.3 0 24 2.5 24 6 C24 11 19 15 12 21Z"/></svg>`,
    butterfly: c => `<svg viewBox="0 0 40 32" aria-hidden="true"><g fill="${c}"><path class="bl" d="M19 16 C14 2 2 0 2 8 C2 14 10 16 19 17Z"/><path class="bl" d="M19 17 C10 18 4 24 8 29 C12 32 17 25 19 18Z" opacity=".8"/><path class="br" d="M21 16 C26 2 38 0 38 8 C38 14 30 16 21 17Z"/><path class="br" d="M21 17 C30 18 36 24 32 29 C28 32 23 25 21 18Z" opacity=".8"/></g><rect x="19" y="8" width="2" height="18" rx="1" fill="#3a2f2a"/></svg>`,
    lantern: c => `<svg viewBox="0 0 30 46" aria-hidden="true"><path d="M15 0 V6" stroke="${c}" stroke-width="1.5"/><path fill="${c}" d="M8 6 H22 L25 12 H5Z"/><path fill="${c}" opacity=".35" d="M5 12 H25 L23 36 H7Z"/><path fill="#FFE3A3" d="M10 15 H20 L19 33 H11Z" opacity=".9"/><path fill="${c}" d="M7 36 H23 L20 42 H10Z"/></svg>`,
    star: c => `<svg viewBox="0 0 20 20" aria-hidden="true"><path fill="${c}" d="M10 0 L12 8 L20 10 L12 12 L10 20 L8 12 L0 10 L8 8Z"/></svg>`
  };

  const CSS = `
  .fx{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:3}
  .fx i{position:absolute;display:block;will-change:transform}
  .fx svg{width:100%;height:100%;display:block}
  .fx .fly{animation:fxFly linear forwards}
  .fx .fly .wl{transform-origin:50% 60%;animation:fxFlapL .32s ease-in-out infinite alternate}
  .fx .fly .wr{transform-origin:50% 60%;animation:fxFlapR .32s ease-in-out infinite alternate}
  .fx .fall{animation:fxFall linear forwards}
  .fx .fall svg{animation:fxSway ease-in-out infinite alternate}
  .fx .rise{animation:fxRise linear forwards}
  .fx .tw{animation:fxTw ease-in-out infinite alternate}
  .fx .shoot{width:140px;height:2px;background:linear-gradient(90deg,transparent,#fff);transform:rotate(-25deg);animation:fxShoot 1.2s ease-out forwards}
  .fx .bf .bl{transform-origin:100% 50%;animation:fxBfL .18s ease-in-out infinite alternate}
  .fx .bf .br{transform-origin:0 50%;animation:fxBfR .18s ease-in-out infinite alternate}
  .fx .dot{border-radius:50%}
  @keyframes fxFly{from{transform:translate(var(--x0),0)}to{transform:translate(var(--x1),var(--dy))}}
  @keyframes fxFlapL{from{transform:scaleY(1)}to{transform:scaleY(-.25)}}
  @keyframes fxFlapR{from{transform:scaleY(1)}to{transform:scaleY(-.25)}}
  @keyframes fxFall{from{transform:translate(0,calc(var(--H,100vh)*-.08)) rotate(0)}to{transform:translate(var(--dx),calc(var(--H,100vh)*1.08)) rotate(var(--rot))}}
  @keyframes fxSway{from{transform:translateX(-14px) rotate(-12deg)}to{transform:translateX(14px) rotate(12deg)}}
  @keyframes fxRise{from{transform:translate(0,calc(var(--H,100vh)*1.08));opacity:0}10%{opacity:var(--op,1)}to{transform:translate(var(--dx),calc(var(--H,100vh)*-.12));opacity:0}}
  @keyframes fxTw{from{opacity:.15;transform:scale(.6)}to{opacity:1;transform:scale(1)}}
  @keyframes fxShoot{from{opacity:0;translate:0 0}15%{opacity:1}to{opacity:0;translate:-60vw 28vw}}
  @keyframes fxBfL{from{transform:scaleX(1)}to{transform:scaleX(.2)}}
  @keyframes fxBfR{from{transform:scaleX(1)}to{transform:scaleX(.2)}}
  @media(prefers-reduced-motion:reduce){.fx{display:none}}

  .op{position:fixed;inset:0;z-index:60;display:grid;place-items:center;cursor:pointer;-webkit-tap-highlight-color:transparent}
  .op .hint{position:absolute;bottom:12%;inset-inline:0;text-align:center;font-size:17px;opacity:.9;animation:opPulse 1.6s ease-in-out infinite}
  .op .to{position:absolute;top:14%;inset-inline:0;text-align:center;font-size:20px}
  @keyframes opPulse{50%{opacity:.45}}
  .op.gone{animation:opOut .7s ease forwards}
  .op .op-skip{position:absolute;z-index:9;bottom:calc(16px + env(safe-area-inset-bottom));inset-inline-end:16px;min-width:64px;min-height:44px;padding:4px 18px 6px;border:1px solid rgba(255,255,255,.55);border-radius:99px;background:rgba(24,20,18,.62);color:#fff;font:500 15px/1.4 Tajawal,sans-serif;cursor:pointer;opacity:0;visibility:hidden;transition:opacity .4s .5s}.op.go .op-skip,.op-musicbox .op-skip{opacity:1;visibility:visible}.op.gone .op-skip{visibility:hidden}
  @keyframes opOut{to{opacity:0;visibility:hidden}}
  /* circles */
  .op-circles svg{width:min(260px,62vw);overflow:visible}
  .op-circles .l,.op-circles .r{transition:transform 1.1s cubic-bezier(.7,0,.2,1)}
  .op-circles.go .l{transform:translateX(-120px)}.op-circles.go .r{transform:translateX(120px)}
  /* envelope */
  .op-envelope .env{position:relative;width:min(320px,80vw);aspect-ratio:1.45;perspective:900px}
  .op-envelope .back,.op-envelope .front,.op-envelope .flap,.op-envelope .card{position:absolute;inset:0}
  .op-envelope .back{border-radius:10px}
  .op-envelope .card{inset:8% 7% 10%;border-radius:8px;display:grid;place-items:center;text-align:center;transition:transform 1s .55s cubic-bezier(.6,0,.2,1);box-shadow:0 2px 10px rgba(0,0,0,.12)}
  .op-envelope .front{clip-path:polygon(0 30%,50% 64%,100% 30%,100% 100%,0 100%);border-radius:0 0 10px 10px}
  .op-envelope .flap{clip-path:polygon(0 0,100% 0,50% 62%);transform-origin:50% 0;transition:transform .7s ease;z-index:3;border-radius:10px 10px 0 0}
  .op-envelope .sealdot{position:absolute;left:50%;top:56%;width:46px;height:46px;margin:-23px;border-radius:50%;z-index:4;transition:opacity .3s;display:grid;place-items:center}
  .op-envelope .card>div{opacity:0;transition:opacity .5s .7s}
  .op-envelope.go .card>div{opacity:1}
  .op-envelope.go .flap{transform:rotateX(180deg);z-index:0}
  .op-envelope.go .sealdot{opacity:0}
  .op-envelope.go .card{transform:translateY(-58%);z-index:2}
  /* curtain */
  .op-curtain .cl,.op-curtain .cr{position:absolute;top:0;bottom:0;width:51%;transition:transform 1.4s cubic-bezier(.7,0,.25,1)}
  .op-curtain .cl{left:0}.op-curtain .cr{right:0}
  .op-curtain.go .cl{transform:translateX(-102%)}.op-curtain.go .cr{transform:translateX(102%)}
  .op-curtain .mid{position:relative;z-index:2;text-align:center;transition:opacity .4s}
  .op-curtain.go .mid{opacity:0}
  /* letter: full-screen envelope with a wax seal (v0.6) */
  .op-letter{perspective:1400px;overflow:hidden;transition:background-color .9s 1.25s ease}
  .op-letter.go{background-color:transparent!important}
  .op-letter .lt{position:absolute;inset:0;transition:transform 1s 1.15s cubic-bezier(.7,0,.3,1)}
  .op-letter.go .lt{transform:translateY(108%)}
  .op-letter .lt>i{position:absolute;inset:0;display:block}
  .op-letter .lt .fl{clip-path:polygon(0 0,51% 50%,0 100%)}
  .op-letter .lt .fr{clip-path:polygon(100% 0,49% 50%,100% 100%)}
  .op-letter .lt .fb{clip-path:polygon(0 100%,50% 47%,100% 100%)}
  .op-letter .flap{position:absolute;inset:0 0 auto;height:56%;transform-origin:50% 0;z-index:3;filter:drop-shadow(0 10px 14px rgba(0,0,0,.18));transition:transform 1s .4s cubic-bezier(.5,0,.2,1)}
  .op-letter .flap i{position:absolute;inset:0;clip-path:polygon(0 0,100% 0,50% 100%);display:block}
  .op-letter.go .flap{transform:rotateX(178deg)}
  .op-letter .sl{position:absolute;left:50%;top:56%;width:min(150px,40vw);aspect-ratio:1;translate:-50% -50%;z-index:5;filter:drop-shadow(0 8px 10px rgba(0,0,0,.35));animation:ltBeat 2.4s ease-in-out infinite}
  .op-letter .sl svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;transition:transform .8s cubic-bezier(.5,0,.3,1),opacity .6s .25s}
  .op-letter .sl .h1{clip-path:polygon(0 0,54% 0,46% 38%,55% 60%,47% 100%,0 100%)}
  .op-letter .sl .h2{clip-path:polygon(54% 0,100% 0,100% 100%,47% 100%,55% 60%,46% 38%)}
  .op-letter.go .sl{animation:none}
  .op-letter.go .sl .h1{transform:translate(-38%,24%) rotate(-28deg);opacity:0}
  .op-letter.go .sl .h2{transform:translate(38%,30%) rotate(24deg);opacity:0}
  .op-letter .to{z-index:6;top:16%;font-size:22px;transition:opacity .4s}
  .op-letter .hint{z-index:6;bottom:14%}
  .op-letter.go .to,.op-letter.go .hint{opacity:0;animation:none}
  @keyframes ltBeat{50%{scale:1.05}}
  /* seal */
  .op-seal .paper{position:absolute;top:0;bottom:0;width:50.5%;transition:transform 1.2s .35s cubic-bezier(.7,0,.25,1)}
  .op-seal .pl{left:0}.op-seal .pr{right:0}
  .op-seal.go .pl{transform:translateX(-102%)}.op-seal.go .pr{transform:translateX(102%)}
  .op-seal .wax{position:relative;z-index:2;width:min(150px,38vw);transition:transform .5s ease,opacity .5s ease}
  .op-seal.go .wax{transform:scale(1.25) rotate(-12deg);opacity:0}
  /* arch doors */
  .op-arch .doors{position:relative;width:min(300px,74vw);aspect-ratio:.68;perspective:1100px}
  .op-arch .dl,.op-arch .dr{position:absolute;top:0;bottom:0;width:50%;transition:transform 1.3s cubic-bezier(.6,0,.2,1)}
  .op-arch .dl{left:0;transform-origin:0 50%;border-radius:150px 0 0 0}
  .op-arch .dr{right:0;transform-origin:100% 50%;border-radius:0 150px 0 0}
  .op-arch.go .dl{transform:rotateY(-105deg)}.op-arch.go .dr{transform:rotateY(105deg)}
  .op-arch .frame{position:absolute;inset:-10px;border-radius:160px 160px 4px 4px;pointer-events:none}
  /* fade monogram */
  .op-fade .mono{transition:transform 1.1s ease,opacity 1.1s ease;text-align:center}
  .op-fade.go .mono{transform:scale(1.6);opacity:0}
  @media(prefers-reduced-motion:reduce){.op *{transition-duration:.01s!important;transition-delay:0s!important}.op.gone{animation-duration:.01s}}
  `;
  let cssDone = false;
  function ensureCss() { if (cssDone) return; cssDone = true; const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); }

  // ---------- ambient ----------
  const AMB = {
    birds: { every: 2200, max: 6, make: (p, W) => fly(SHAPES.bird(p.ink), rnd(34, 58), rnd(5, 40), false, W) },
    doves: { every: 3200, max: 4, make: (p, W) => fly(SHAPES.dove(p.light || '#fff'), rnd(60, 90), rnd(8, 45), false, W) },
    petals: { every: 380, max: 26, make: (p) => fall(SHAPES.petal(pick([p.accent, p.soft, p.petal || '#E9A6A6'])), rnd(12, 22)) },
    jasmine: { every: 520, max: 20, make: () => fall(SHAPES.jasmine('#FFFDF7'), rnd(16, 26)) },
    leaves: { every: 520, max: 20, make: (p) => fall(SHAPES.leaf(pick(['#C7772E', '#D9A441', '#8A9A5B', p.accent])), rnd(14, 24)) },
    hearts: { every: 600, max: 18, make: (p) => rise(SHAPES.heart(pick([p.accent, p.soft])), rnd(10, 20), .8) },
    butterflies: { every: 2000, max: 6, make: (p, W) => fly(SHAPES.butterfly(pick([p.accent, p.soft, '#B39DDB'])), rnd(26, 40), rnd(10, 80), true, W) },
    lanterns: { every: 1300, max: 10, make: (p) => rise(SHAPES.lantern(p.accent), rnd(22, 36), .95) },
    gold: { every: 160, max: 50, make: (p) => dust(p.accent) },
    sand: { every: 200, max: 40, make: (p) => dust(p.accent, true) },
    snow: { every: 170, max: 46, make: () => { const s = Math.pow(rnd(0, 1), 2) * 9 + 4; return fall('<svg viewBox="0 0 10 10"><circle cx="5" cy="5" r="4.4" fill="#fff" stroke="#9fb3d6" stroke-opacity=".45" stroke-width=".7"/></svg>', s); } },
    bubbles: { every: 500, max: 20, make: () => bubble() },
    stars: { init: (layer, p) => { for (let i = 0; i < 60; i++) { const s = el('tw dot', rnd(1.5, 3.5)); s.style.left = rnd(0, 100) + '%'; s.style.top = rnd(0, 100) + '%'; s.style.background = '#fff'; s.style.animationDuration = rnd(1.2, 3.5) + 's'; s.style.animationDelay = -rnd(0, 3) + 's'; layer.appendChild(s); } for (let i = 0; i < 8; i++) { const s = el('tw', rnd(10, 16)); s.innerHTML = SHAPES.star(p.accent); s.style.left = rnd(0, 100) + '%'; s.style.top = rnd(0, 70) + '%'; s.style.animationDuration = rnd(1.5, 3) + 's'; layer.appendChild(s); } },
      every: 5200, max: 2, make: () => { const s = document.createElement('i'); s.className = 'shoot'; s.style.left = rnd(40, 100) + '%'; s.style.top = rnd(0, 30) + '%'; return { node: s, life: 1300 }; } }
  };
  function el(cls, size) { const i = document.createElement('i'); i.className = cls; i.style.width = i.style.height = size + 'px'; return i; }
  function fly(svg, size, topPct, flutter, W) {
    const i = el('fly' + (flutter ? ' bf' : ''), size); i.style.height = size / 2 + 'px'; i.innerHTML = svg;
    const rtl = Math.random() < .5, w = W || innerWidth;
    i.style.top = topPct + '%'; i.style.left = '0';
    i.style.setProperty('--x0', (rtl ? w + 60 : -80) + 'px'); i.style.setProperty('--x1', (rtl ? -100 : w + 80) + 'px');
    i.style.setProperty('--dy', rnd(-60, 60) + 'px');
    if (!rtl) i.querySelector('svg').style.transform = 'scaleX(-1)';
    const dur = rnd(9, 15); i.style.animationDuration = dur + 's';
    if (flutter) { i.style.height = size * .8 + 'px'; }
    return { node: i, life: dur * 1000 + 200 };
  }
  function fall(svg, size) {
    const i = el('fall', size); i.innerHTML = svg; i.style.left = rnd(0, 100) + '%'; i.style.top = '0';
    i.style.setProperty('--dx', rnd(-80, 80) + 'px'); i.style.setProperty('--rot', rnd(-360, 360) + 'deg');
    const dur = rnd(7, 13); i.style.animationDuration = dur + 's'; i.querySelector('svg').style.animationDuration = rnd(1.4, 2.6) + 's';
    i.style.opacity = rnd(.7, 1);
    return { node: i, life: dur * 1000 + 200 };
  }
  function rise(svg, size, op) {
    const i = el('rise', size); i.innerHTML = svg; i.style.left = rnd(0, 100) + '%'; i.style.top = '0'; i.style.height = size * 1.4 + 'px';
    i.style.setProperty('--dx', rnd(-60, 60) + 'px'); i.style.setProperty('--op', op);
    const dur = rnd(10, 17); i.style.animationDuration = dur + 's';
    return { node: i, life: dur * 1000 + 200 };
  }
  function dust(color, sideways) {
    const s = rnd(2, 5); const i = el('rise dot', s); i.style.background = color; i.style.left = rnd(0, 100) + '%'; i.style.top = '0';
    i.style.boxShadow = `0 0 ${s * 2}px ${color}`; i.style.setProperty('--dx', (sideways ? rnd(-200, 200) : rnd(-40, 40)) + 'px'); i.style.setProperty('--op', rnd(.5, 1));
    const dur = rnd(8, 16); i.style.animationDuration = dur + 's';
    return { node: i, life: dur * 1000 + 200 };
  }
  function bubble() {
    const s = rnd(8, 26); const i = el('rise dot', s); i.style.left = rnd(0, 100) + '%'; i.style.top = '0';
    i.style.border = '1.5px solid rgba(255,255,255,.75)'; i.style.background = 'radial-gradient(circle at 30% 30%,rgba(255,255,255,.7),rgba(255,255,255,.08) 60%)';
    i.style.setProperty('--dx', rnd(-50, 50) + 'px'); i.style.setProperty('--op', .9);
    const dur = rnd(9, 16); i.style.animationDuration = dur + 's';
    return { node: i, life: dur * 1000 + 200 };
  }

  // root: element to draw in (default: whole page). A root with `transform` contains the fixed layer.
  const runs = new Map();
  function ambient(name, palette, density, root) {
    root = root || document.body;
    stopAmbient(root);
    ensureCss();
    if (!name || name === 'none' || RM() || !AMB[name]) return;
    const cfg = AMB[name];
    const layer = document.createElement('div'); layer.className = 'fx'; layer.setAttribute('aria-hidden', 'true');
    root.appendChild(layer);
    const W = root === document.body ? 0 : root.clientWidth;
    if (W) layer.style.setProperty('--H', root.clientHeight + 'px');
    if (cfg.init) cfg.init(layer, palette);
    const k = density === 'low' ? .5 : density === 'high' ? 1.7 : 1;
    let live = 0;
    const spawn = () => {
      if (document.hidden || live >= Math.round(cfg.max * k)) return;
      if (!layer.isConnected) { stopAmbient(root); return; }
      const { node, life } = cfg.make(palette, W); layer.appendChild(node); live++;
      setTimeout(() => { node.remove(); live--; }, life);
    };
    for (let n = 0; n < Math.min(3, cfg.max); n++) setTimeout(spawn, n * 300);
    const t = setInterval(spawn, cfg.every / k);
    runs.set(root, { layer, t });
  }
  function stopAmbient(root) {
    const list = root ? [root] : [...runs.keys()];
    list.forEach(r => { const x = runs.get(r); if (x) { clearInterval(x.t); x.layer.remove(); runs.delete(r); } });
  }

  // ---------- openings ----------
  const hex = c => { c = String(c || '#888').replace('#', ''); if (c.length === 3) c = c.replace(/./g, x => x + x); const n = parseInt(c.slice(0, 6), 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const mix = (a, b, t) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  // irregular wax blob around (50,50), same shape every time
  const BLOB = (() => { const P = []; for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, r = 44 + Math.sin(i * 2.7) * 2.6 + Math.cos(i * 1.3) * 1.8; P.push([50 + Math.cos(a) * r, 50 + Math.sin(a) * r]); } const m = (p, q) => ((p[0] + q[0]) / 2).toFixed(1) + ' ' + ((p[1] + q[1]) / 2).toFixed(1); return 'M' + m(P[17], P[0]) + P.map((p, i) => ' Q' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ' ' + m(p, P[(i + 1) % 18])).join('') + 'Z'; })();
  function letterHtml(p, o, to, hint) {
    const paper = p.card || '#f7f1e6', ink = p.ink || '#333', wax = p.accent || '#8a1c2b';
    const dot = mix(paper, wax, .14);
    const pat = `radial-gradient(circle,${dot} 1.1px,transparent 1.6px) 0 0/26px 26px`;
    const seal = cls => `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="wx${cls}" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="${mix(wax, '#fff', .38)}"/><stop offset=".45" stop-color="${wax}"/><stop offset="1" stop-color="${mix(wax, '#000', .5)}"/></radialGradient></defs><path d="${BLOB}" fill="url(#wx${cls})"/><circle cx="50" cy="50" r="30" fill="none" stroke="${mix(wax, '#000', .35)}" stroke-width="2.2"/><circle cx="50" cy="50" r="30" fill="none" stroke="${mix(wax, '#fff', .3)}" stroke-width=".8" transform="translate(-.8 -.8)"/><text x="50" y="50" text-anchor="middle" dominant-baseline="central" font-size="25" style="font-family:var(--fd)" fill="${mix(wax, '#fff', .72)}" stroke="${mix(wax, '#000', .45)}" stroke-width=".5" paint-order="stroke">${o.mono || ''}</text></svg>`;
    return `<div class="lt"><i style="background:${pat},${paper}"></i><i class="fl" style="background:${mix(paper, ink, .035)}"></i><i class="fr" style="background:${mix(paper, ink, .035)}"></i><i class="fb" style="background:${pat},${mix(paper, ink, .07)}"></i></div><div class="flap"><i style="background:${pat},${mix(paper, '#fff', .25)}"></i></div><div class="sl">${seal('h1')}${seal('h2')}</div>${to}${hint.replace('اضغطوا لفتح الدعوة', 'اضغطوا على الختم لفتح الدعوة')}`;
  }
  // p: palette, o: {to, names, mono, hint}
  function opening(type, p, o, done, root) {
    ensureCss();
    if (!type || type === 'none') { done && done(); return null; }
    const d = document.createElement('div');
    d.className = 'op op-' + type; d.setAttribute('role', 'button'); d.tabIndex = 0; d.setAttribute('aria-label', 'افتح الدعوة');
    d.style.background = p.bg; d.style.color = p.ink;
    const to = o.to ? `<div class="to">${o.to}</div>` : '';
    const hint = `<div class="hint">${o.hint || 'اضغطوا لفتح الدعوة'}</div>`;
    const lens = 'M128 69.43A66 66 0 0 1 128 182.57A66 66 0 0 1 128 69.43Z';
    let waitX = 0;
    if (window.WaadOpen && window.WaadOpen.has(type)) waitX = window.WaadOpen.build(type, d, p, o, to, hint);
    else if (type === 'wreath' && window.WaadLuxe && o.tpl) { window.WaadLuxe.ensureCss(); d.innerHTML = window.WaadLuxe.openingHtml(o.tpl, o, o.cover); }
    else if (type === 'wreath') { d.className = 'op op-fade'; d.innerHTML = `${to}<div class="mono"><div style="font-family:var(--fd);font-size:min(120px,30vw);line-height:1;color:${p.accent}">${o.mono}</div><div style="font-family:var(--fd);font-size:26px;margin-top:10px">${o.names}</div></div>${hint}`; }
    else if (type === 'circles') d.innerHTML = `${to}<svg viewBox="28 56 200 140" aria-hidden="true"><path class="l" fill="${p.ink}" fill-rule="evenodd" d="M28 126a66 66 0 1 0 132 0a66 66 0 1 0 -132 0Z${lens}"/><path class="r" fill="${p.accent}" fill-rule="evenodd" d="M96 126a66 66 0 1 0 132 0a66 66 0 1 0 -132 0Z${lens}"/></svg>${hint}`;
    else if (type === 'envelope') d.innerHTML = `${to}<div class="env"><div class="back" style="background:${p.soft}"></div><div class="card" style="background:${p.card};color:${p.ink}"><div style="font:inherit;font-family:var(--fd);font-size:28px;line-height:1.3">${o.names}</div></div><div class="front" style="background:${p.soft};filter:brightness(.96)"></div><div class="flap" style="background:${p.soft};filter:brightness(.9)"></div><div class="sealdot" style="background:${p.accent};color:${p.card};font-family:var(--fd);font-size:22px">${o.mono}</div></div>${hint}`;
    else if (type === 'curtain') { const g = `repeating-linear-gradient(90deg,${p.accent} 0 14px,color-mix(in srgb,${p.accent} 78%,#000) 14px 28px)`; d.innerHTML = `<div class="cl" style="background:${g}"></div><div class="cr" style="background:${g}"></div><div class="mid" style="color:${p.light || '#fff'}">${to.replace('class="to"', 'class="to" style="position:static;margin-bottom:18px"')}<div style="font-family:var(--fd);font-size:40px;line-height:1.2;text-shadow:0 2px 12px rgba(0,0,0,.4)">${o.names}</div></div>${hint.replace('class="hint"', `class="hint" style="color:${p.light || '#fff'};z-index:2"`)}`; }
    else if (type === 'letter') d.innerHTML = letterHtml(p, o, to, hint);
    else if (type === 'seal') d.innerHTML = `<div class="paper pl" style="background:${p.card}"></div><div class="paper pr" style="background:${p.card}"></div>${to.replace('class="to"', 'class="to" style="z-index:2"')}<svg class="wax" viewBox="0 0 100 100" aria-hidden="true"><path fill="${p.accent}" d="M50 4 C58 4 62 9 69 10 C77 11 83 15 86 22 C89 29 95 34 95 42 C96 50 92 55 93 62 C94 70 90 77 84 82 C78 87 73 92 65 94 C57 96 53 93 46 95 C38 96 31 93 25 88 C19 83 12 79 9 71 C6 63 8 57 6 50 C4 42 7 36 11 29 C15 22 20 15 28 11 C35 7 42 4 50 4Z"/><circle cx="50" cy="50" r="32" fill="none" stroke="rgba(0,0,0,.22)" stroke-width="2.5"/><text x="50" y="62" text-anchor="middle" font-size="34" fill="${p.card}" style="font-family:var(--fd)">${o.mono}</text></svg>${hint.replace('class="hint"', 'class="hint" style="z-index:2"')}`;
    else if (type === 'arch') d.innerHTML = `${to}<div class="doors"><div class="frame" style="border:3px solid ${p.accent}"></div><div class="dl" style="background:${p.soft};box-shadow:inset -2px 0 0 ${p.accent}"></div><div class="dr" style="background:${p.soft};box-shadow:inset 2px 0 0 ${p.accent}"></div><div style="position:absolute;inset:0;display:grid;place-items:center;z-index:-1;font-family:var(--fd);font-size:30px;text-align:center">${o.names}</div></div>${hint}`;
    else d.innerHTML = `${to}<div class="mono"><div style="font-family:var(--fd);font-size:min(120px,30vw);line-height:1;color:${p.accent}">${o.mono}</div><div style="font-family:var(--fd);font-size:26px;margin-top:10px">${o.names}</div></div>${hint}`;
    (root || document.body).appendChild(d);
    let opened = false, fin = () => {};
    const go = () => {
      if (opened) return; opened = true;
      d.classList.add('go'); if (d._onOpen) d._onOpen();
      const wait = RM() ? 50 : waitX ? waitX : (type === 'letter' ? 2150 : type === 'envelope' ? 1700 : 1300);
      let over = false; const end = () => { if (over) return; over = true; d.classList.add('gone'); done && done(); setTimeout(() => d.remove(), 800); }; fin = end;
      if (d._until && !RM()) d._until(end); // a film says itself when it is over; the wait is then the longest it may take
      setTimeout(end, wait);
    };
    d.addEventListener('click', go);
    // whoever does not want to wait: a button while the opening plays, and Escape at any time
    const cut = e => { e.preventDefault(); e.stopPropagation(); if (!opened) go(); fin(); };
    if (!d.querySelector('.mbo-skip')) { const b = document.createElement('button'); b.type = 'button'; b.className = 'op-skip'; b.textContent = (o.data && o.data.lang === 'en') || document.documentElement.dir === 'ltr' ? 'Skip' : 'تخطّي'; b.addEventListener('click', cut); b.addEventListener('keydown', e => e.stopPropagation()); d.appendChild(b); }
    d.addEventListener('keydown', e => { if (e.key === 'Escape') cut(e); });
    d.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    if (!root) setTimeout(() => { try { d.focus({ preventScroll: true }); } catch (e) {} }, 50);
    return d;
  }

  // scroll reveal (fade-up, staggered) like the best template sites
  function reveal(root) {
    if (RM() || !('IntersectionObserver' in window)) return;
    const items = root.querySelectorAll('[data-rv]');
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('rv-in'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    items.forEach((n, i) => { n.classList.add('rv'); n.style.transitionDelay = (n.dataset.rv ? +n.dataset.rv : 0) * 90 + 'ms'; io.observe(n); });
    return io;
  }

  // a full-page opening lives on <body>: take it away when the visitor leaves before opening it
  function closeOpening() { document.querySelectorAll('body > .op').forEach(n => n.remove()); }

  window.WaadFX = { ambient, stopAmbient, opening, closeOpening, reveal, SHAPES, list: Object.keys(AMB) };
})();

;
/* Waad openings v2: fifteen hand-built opening scenes, each with per-template variants (tpl.opv).
   WaadFX.opening() asks WaadOpen.has(type); if so, WaadOpen.build() fills the overlay and returns the wait (ms)
   before the invitation shows. Everything is CSS/SVG; no images except the template's own art and flowers. */
(function () {
  'use strict';
  const hex = c => { c = String(c || '#888').replace('#', ''); if (c.length === 3) c = c.split('').map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(c.substr(i, 2), 16) || 0); };
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const R = (a, b) => a + Math.random() * (b - a);
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  let uid = 0;

  // ---------- shared pieces ----------
  // wax seal in several shapes; split into two halves that fall apart on open
  const SEAL = {
    round: 'M50 6C62 5 70 12 80 16C90 22 94 32 95 44C97 56 93 66 88 76C80 88 68 95 54 95C40 96 28 92 18 84C9 75 5 63 5 50C5 37 10 25 20 16C28 9 39 6 50 6Z',
    heart: 'M50 92C38 82 6 62 6 34C6 18 18 7 31 7C40 7 46 12 50 19C54 12 60 7 69 7C82 7 94 18 94 34C94 62 62 82 50 92Z',
    scallop: (() => { let s = ''; for (let i = 0; i < 12; i++) { const a0 = i / 12 * Math.PI * 2, a1 = (i + .5) / 12 * Math.PI * 2, a2 = (i + 1) / 12 * Math.PI * 2; const p = (a, r) => (50 + Math.cos(a) * r).toFixed(1) + ' ' + (50 + Math.sin(a) * r).toFixed(1); s += (i ? '' : 'M' + p(a0, 40)) + 'Q' + p(a1, 52) + ' ' + p(a2, 40); } return s + 'Z'; })(),
    octagon: (() => { let s = 'M'; for (let i = 0; i < 8; i++) { const a = (i / 8 + 1 / 16) * Math.PI * 2; s += (i ? 'L' : '') + (50 + Math.cos(a) * 46).toFixed(1) + ' ' + (50 + Math.sin(a) * 46).toFixed(1); } return s + 'Z'; })(),
    flower: (() => { let s = ''; for (let i = 0; i < 5; i++) { const a0 = (i / 5 - .25) * Math.PI * 2, a2 = ((i + 1) / 5 - .25) * Math.PI * 2, am = (a0 + a2) / 2; const p = (a, r) => (50 + Math.cos(a) * r).toFixed(1) + ' ' + (50 + Math.sin(a) * r).toFixed(1); s += (i ? '' : 'M' + p(a0, 30)) + 'C' + p(a0 + .25, 62) + ' ' + p(am - .05, 62) + ' ' + p(am, 50) + 'C' + p(am + .05, 62) + ' ' + p(a2 - .25, 62) + ' ' + p(a2, 30); } return s + 'Z'; })()
  };
  function seal(shape, wax, mono, cls) {
    const id = 'sx' + (++uid), d = SEAL[shape] || SEAL.round;
    const body = h => `<svg class="sh ${h}" viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="${id}" cx="36%" cy="30%" r="80%"><stop offset="0" stop-color="${mix(wax, '#fff', .35)}"/><stop offset=".5" stop-color="${wax}"/><stop offset="1" stop-color="${mix(wax, '#000', .4)}"/></radialGradient></defs><path d="${d}" fill="url(#${id})"/><path d="${d}" fill="none" stroke="${mix(wax, '#000', .25)}" stroke-width="1.2" transform="translate(50 50) scale(.78) translate(-50 -50)" opacity=".7"/><text x="50" y="58" text-anchor="middle" font-size="24" fill="${mix(wax, '#fff', .55)}" style="font-family:var(--fd,serif)" opacity=".95">${mono}</text></svg>`;
    return `<div class="seal ${cls || ''}">${body('s1')}${body('s2')}</div>`;
  }
  // particles that burst out when the scene opens
  function burst(host, kind, p, n, from) {
    if (RM() || !kind || kind === 'none') return;
    const S = (window.WaadFX && window.WaadFX.SHAPES) || {};
    const col = i => kind === 'gold' ? mix(p.accent, '#fff', i % 3 * .25) : kind === 'dove' ? '#fff' : i % 2 ? p.accent : mix(p.accent, '#fff', .45);
    const shape = { petals: 'petal', hearts: 'heart', stars: 'star', gold: 'star', leaves: 'leaf', butterflies: 'butterfly', doves: 'dove', jasmine: 'jasmine' }[kind] || 'petal';
    const [fx, fy] = from || [50, 50];
    for (let i = 0; i < n; i++) {
      const e = document.createElement('i'); e.className = 'bp' + (kind === 'doves' || kind === 'butterflies' ? ' wing' : '');
      const big = kind === 'doves' ? R(40, 70) : kind === 'butterflies' ? R(24, 40) : R(9, 22);
      const a = R(0, Math.PI * 2), dist = R(30, 75);
      const dx = kind === 'doves' || kind === 'butterflies' ? R(-55, 55) : Math.cos(a) * dist, dy = kind === 'doves' || kind === 'butterflies' ? R(-95, -60) : Math.sin(a) * dist - 10;
      e.style.cssText = `left:${fx}%;top:${fy}%;width:${big}px;height:${big}px;--dx:${dx}cqw;--dy:${dy}cqh;--r:${R(-540, 540)}deg;--t:${R(1.3, 2.4)}s;--dl:${R(0, .35)}s`;
      e.innerHTML = (S[shape] || S.petal || (() => ''))(col(i));
      host.appendChild(e);
    }
  }
  const names = o => `<div class="nm">${o.names}</div>`;
  const flora = (o) => { const T = window.WaadTemplates; const f = T && o.tpl ? T.flora(o.tpl) : null; return f || { top: 'rose-red', bottom: 'rose-blush' }; };

  // ---------- the scenes ----------
  // each returns { html, wait, after(d, p, o) }  (after: called on open, e.g. for particle bursts)
  const PAT = {
    damask: (c, b) => `radial-gradient(circle at 50% 50%,${c} 2px,transparent 2.5px) 0 0/22px 22px,radial-gradient(circle at 50% 50%,${c} 1px,transparent 1.5px) 11px 11px/22px 22px,${b}`,
    stripes: (c, b) => `repeating-linear-gradient(135deg,${c} 0 6px,transparent 6px 16px),${b}`,
    dots: (c, b) => `radial-gradient(circle,${c} 1.4px,transparent 1.9px) 0 0/16px 16px,${b}`,
    geo: (c, b) => `conic-gradient(from 45deg,${c} 0 25%,transparent 0 50%,${c} 0 75%,transparent 0) 0 0/26px 26px,${b}`,
    floral: (c, b) => `radial-gradient(circle at 50% 30%,${c} 3px,transparent 3.5px) 0 0/28px 28px,radial-gradient(ellipse 3px 6px at 50% 60%,${c} 90%,transparent) 14px 14px/28px 28px,${b}`
  };
  const FLAP = { point: 'M0 0H100L50 60Z', round: 'M0 0H100C100 32 72 62 50 62C28 62 0 32 0 0Z', scallop: 'M0 0H100V4Q92 26 78 34Q66 56 50 62Q34 56 22 34Q8 26 0 4Z' };

  const SC = {};

  // 1) luxury envelope with a shaped wax seal, liner, rising card
  SC.env2 = (p, o, v) => {
    const paper = p.card || '#fbf6ee', wax = v.wax || p.accent, liner = (PAT[v.liner] || PAT.damask)(mix(p.accent, paper, .55), mix(p.accent, paper, .82));
    const flap = FLAP[v.flap] || FLAP.point;
    return { wait: 2700, burst: [v.burst || 'petals', 26, [50, 44]], html: `
      <div class="e2" style="--paper:${paper};--edge:${mix(paper, p.ink, .1)}">
        <div class="e2-back" style="background:${liner}"></div>
        <div class="e2-card" style="background:${paper};color:${p.ink}"><small>${v.kicker || 'دعوة زفاف'}</small>${names(o)}<i style="background:${p.accent}"></i></div>
        <div class="e2-front"><svg viewBox="0 0 100 70" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0L50 40L100 0V70H0Z" fill="${paper}"/><path d="M0 70L50 34L100 70" fill="none" stroke="${mix(paper, p.ink, .12)}" stroke-width=".4"/></svg></div>
        <div class="e2-flap"><svg class="ff" viewBox="0 0 100 62" preserveAspectRatio="none" aria-hidden="true"><path d="${flap}" fill="${mix(paper, p.ink, .04)}" stroke="${mix(paper, p.ink, .12)}" stroke-width=".4"/></svg><svg class="fb" viewBox="0 0 100 62" preserveAspectRatio="none" aria-hidden="true"><defs><clipPath id="fc${++uid}"><path d="${flap}"/></clipPath></defs><foreignObject width="100" height="62" clip-path="url(#fc${uid})"><div xmlns="http://www.w3.org/1999/xhtml" style="width:100%;height:100%;background:${liner}"></div></foreignObject></svg></div>
        ${seal(v.seal || 'round', wax, o.mono, 'e2-seal')}
      </div>` };
  };

  // 2) postcard: message side first, flips to the painting, then dives into it (painted templates)
  SC.postcard = (p, o, v) => {
    const art = (o.tpl && o.tpl.art) || {}, img = art.bg ? `img/art/${art.bg}.webp` : '';
    const stamp = img ? `<div class="pc-stamp" style="--sc:${p.accent}"><div style="background:url(${img}) ${art.pos || '50% 50%'}/cover"></div><b>${v.value || '٢٠٢٧'}</b></div>` : '';
    return { wait: 2600, html: `
      <div class="pc" style="--ink:${p.ink};--ac:${p.accent}">
        <div class="pc-in">
          <div class="pc-face pc-back" style="background:${p.card || '#fffdf8'}">
            ${stamp}
            <svg class="pc-pm" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="44" fill="none" stroke="${p.accent}" stroke-width="2.4" stroke-dasharray="3 2"/><circle cx="60" cy="60" r="34" fill="none" stroke="${p.accent}" stroke-width="1.2"/><text x="60" y="56" text-anchor="middle" font-size="12" fill="${p.accent}" style="font-family:var(--fd,serif)">${v.city || 'وعد'}</text><text x="60" y="73" text-anchor="middle" font-size="10" fill="${p.accent}" letter-spacing="1">${o.date || ''}</text><path d="M0 104q15-8 30 0t30 0t30 0t30 0" fill="none" stroke="${p.accent}" stroke-width="1.6" opacity=".7"/></svg>
            <div class="pc-msg"><small>${v.kicker || 'تحيّة من هنا…'}</small>${names(o)}<p>${o.to || 'يسعدنا أن تكونوا معنا'}</p></div>
            <div class="pc-lines"><i></i><i></i><i></i></div>
          </div>
          <div class="pc-face pc-front" style="background:#eee url(${img}) ${art.pos || '50% 50%'}/cover"><span>${v.caption || ''}</span></div>
        </div>
      </div>` };
  };

  // 3) gates: iron filigree, mashrabiya lattice or a Moorish horseshoe arch, swinging open onto light
  SC.gates = (p, o, v) => {
    const id = 'gp' + (++uid), c = v.metal || p.accent, wood = v.wood || mix(p.accent, '#2a1a10', .55);
    const pat = {
      iron: `<pattern id="${id}" width="40" height="40" patternUnits="userSpaceOnUse"><g fill="none" stroke="${c}" stroke-width="2"><path d="M20 0v40M0 20h40"/><circle cx="20" cy="20" r="9"/><path d="M20 11c-6-6-14-4-14 3M20 11c6-6 14-4 14 3M20 29c-6 6-14 4-14-3M20 29c6 6 14 4 14-3"/></g></pattern>`,
      lattice: `<pattern id="${id}" width="36" height="36" patternUnits="userSpaceOnUse"><rect width="36" height="36" fill="${wood}"/><g fill="none" stroke="${mix(wood, '#000', .35)}" stroke-width="3"><path d="M18 2l5 11 11 5-11 5-5 11-5-11-11-5 11-5z"/></g><g fill="${mix(wood, '#fff', .15)}"><circle cx="18" cy="18" r="3"/><circle cx="0" cy="0" r="3"/><circle cx="36" cy="0" r="3"/><circle cx="0" cy="36" r="3"/><circle cx="36" cy="36" r="3"/></g></pattern>`,
      zellige: `<pattern id="${id}" width="44" height="44" patternUnits="userSpaceOnUse"><rect width="44" height="44" fill="${wood}"/><path d="M22 4l5 13 13 5-13 5-5 13-5-13-13-5 13-5z" fill="${mix(p.accent, '#fff', .2)}"/><path d="M22 12l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="${mix(wood, '#000', .2)}"/><circle cx="0" cy="0" r="6" fill="${p.accent}"/><circle cx="44" cy="44" r="6" fill="${p.accent}"/><circle cx="44" cy="0" r="6" fill="${p.accent}"/><circle cx="0" cy="44" r="6" fill="${p.accent}"/></pattern>`
    }[v.style || 'iron'];
    const door = side => `<div class="gt-d gt-${side}"><svg viewBox="0 0 100 200" preserveAspectRatio="none" aria-hidden="true"><defs>${pat}</defs><rect width="100" height="200" fill="${v.style === 'iron' ? 'rgba(0,0,0,.25)' : wood}"/><rect x="6" y="6" width="88" height="188" fill="url(#${id})"/><rect x="6" y="6" width="88" height="188" fill="none" stroke="${c}" stroke-width="3"/></svg><i class="gt-ring" style="border-color:${c}"></i></div>`;
    const arch = v.style === 'zellige' ? `<svg class="gt-arch" viewBox="0 0 100 160" preserveAspectRatio="none" aria-hidden="true"><path fill-rule="evenodd" fill="${mix(p.bg, p.ink, .08)}" d="M0 0H100V160H0Z M14 160V70C14 30 30 14 50 14C70 14 86 30 86 70V160Z"/><path d="M14 160V70C14 30 30 14 50 14C70 14 86 30 86 70V160" fill="none" stroke="${p.accent}" stroke-width="1.2"/><path d="M10 160V70C10 26 28 9 50 9C72 9 90 26 90 70V160" fill="none" stroke="${p.accent}" stroke-width=".5" stroke-dasharray="1.5 1.5"/></svg>` : '';
    return { wait: 2300, burst: [v.burst || 'gold', 18, [50, 50]], html: `
      <div class="gt ${v.style === 'zellige' ? 'gt-in-arch' : ''}" style="--gl:${mix(p.accent, '#fff', .7)}">
        <div class="gt-light"><div class="gt-rays"></div>${names(o)}</div>
        <div class="gt-doors">${door('l')}${door('r')}</div>${arch}
      </div>` };
  };

  // 4) bloom: a bud of layered petals that opens, then the flower lets the invitation through
  SC.bloom = (p, o, v) => {
    const kind = v.flower || 'rose';
    const cfg = { rose: { rings: [[5, 44, 30, 0], [6, 62, 40, 30], [8, 80, 46, 12]], fill: [mix(p.accent, '#fff', .15), mix(p.accent, '#fff', .35), mix(p.accent, '#fff', .55)], center: mix(p.accent, '#000', .2) },
      jasmine: { rings: [[5, 88, 34, 0]], fill: ['#fffdf7'], center: '#f2d27a' },
      daisy: { rings: [[16, 84, 13, 0], [16, 70, 12, 11]], fill: ['#ffffff', '#f6f2ea'], center: '#e9b84a' } }[kind];
    let g = '';
    cfg.rings.forEach(([n, len, w, off], ri) => { for (let i = 0; i < n; i++) { const a = off + i * 360 / n; g += `<g class="bp${ri}" style="--a:${a}deg;--d:${(ri * .12 + i * .025).toFixed(3)}s"><path d="M0 0C${-w} ${-len * .35} ${-w * .8} ${-len * .85} 0 ${-len}C${w * .8} ${-len * .85} ${w} ${-len * .35} 0 0Z" fill="${cfg.fill[ri]}" stroke="${mix(cfg.fill[ri], '#000', .12)}" stroke-width=".6"/></g>`; } });
    return { wait: 2300, burst: [v.burst || 'petals', 22, [50, 46]], html: `
      <div class="bl"><svg viewBox="-110 -110 220 220" aria-hidden="true">${g}<circle class="bl-c" r="${kind === 'rose' ? 16 : 13}" fill="${cfg.center}"/></svg><div class="bl-mono" style="color:${p.accent}">${o.mono}</div></div>
      <div class="bl-nm">${names(o)}</div>` };
  };

  // 5) gift box: the bow unties, the lid flies off and doves or butterflies take off
  SC.giftbox = (p, o, v) => {
    const box = v.box || p.soft || mix(p.accent, '#fff', .75), rib = v.ribbon || p.accent;
    return { wait: 2500, burst: [v.burst || 'doves', v.burst === 'butterflies' ? 14 : 9, [50, 48]], html: `
      <div class="gb" style="--box:${box};--rib:${rib};--boxd:${mix(box, '#000', .12)}">
        <div class="gb-glow"></div>
        <div class="gb-body"><i class="gb-v"></i><span class="gb-tag" style="color:${p.ink}">${o.mono}</span></div>
        <div class="gb-lid"><i class="gb-v"></i><svg class="gb-bow" viewBox="0 0 120 60" aria-hidden="true"><path d="M60 34C40 8 8 6 10 28C12 48 44 42 60 34Z" fill="${rib}"/><path d="M60 34C80 8 112 6 110 28C108 48 76 42 60 34Z" fill="${rib}"/><path d="M60 34C40 8 8 6 10 28" fill="none" stroke="${mix(rib, '#fff', .35)}" stroke-width="2"/><path d="M60 34C80 8 112 6 110 28" fill="none" stroke="${mix(rib, '#fff', .35)}" stroke-width="2"/><ellipse cx="60" cy="34" rx="9" ry="8" fill="${mix(rib, '#000', .15)}"/></svg></div>
      </div>${names(o).replace('class="nm"', 'class="nm gb-nm"')}` };
  };

  // 6) night sky: a crescent with shooting stars drawing a heart constellation, or a full moon rising over water
  SC.sky = (p, o, v) => {
    const stars = Array.from({ length: 46 }, () => `<i style="left:${R(2, 98)}%;top:${R(2, v.moon === 'full' ? 62 : 96)}%;--s:${R(1, 3).toFixed(1)}px;--tw:${R(1.5, 4).toFixed(1)}s;--dl:-${R(0, 4).toFixed(1)}s"></i>`).join('');
    const heart = [[50, 78], [30, 58], [22, 40], [30, 26], [42, 26], [50, 36], [58, 26], [70, 26], [78, 40], [70, 58]];
    const cons = v.moon === 'full' ? '' : `<svg class="sk-con" viewBox="0 0 100 100" aria-hidden="true"><path d="M${heart.map(q => q.join(' ')).join('L')}Z" fill="none" stroke="${mix(p.accent, '#fff', .3)}" stroke-width=".5" pathLength="100"/>${heart.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="1.3" fill="#fff" style="--i:${i}"/>`).join('')}</svg>`;
    const moon = v.moon === 'full' ? `<div class="sk-full" style="--mc:${mix(p.accent, '#fff', .75)}"></div><div class="sk-sea" style="--sea:${mix(p.bg, '#000', .3)}"><i style="--mc:${mix(p.accent, '#fff', .6)}"></i></div>` : `<div class="sk-cres" style="--mc:${mix(p.accent, '#fff', .55)};--bgc:${p.bg}"></div>`;
    return { wait: v.moon === 'full' ? 2500 : 2600, burst: [v.moon === 'full' ? 'none' : 'stars', 14, [50, 50]], html: `
      <div class="sk ${v.moon === 'full' ? 'sk-f' : 'sk-c'}" style="background:radial-gradient(ellipse at 50% 110%,${mix(p.bg, p.accent, .22)},${p.bg} 60%,${mix(p.bg, '#000', .35)})">
        <div class="sk-stars">${stars}</div>${moon}${cons}
        <i class="sk-shoot" style="--y:18%;--dl:.1s"></i><i class="sk-shoot" style="--y:32%;--dl:.5s"></i><i class="sk-shoot" style="--y:10%;--dl:.9s"></i>
        <div class="sk-nm">${names(o)}</div><div class="sk-flood" style="background:radial-gradient(circle,${mix(p.accent, '#fff', .85)},${p.bg} 70%)"></div>
      </div>` };
  };

  // 7) lantern: a fanous swings in the dark; on tap it lights and its glow floods the screen
  SC.lantern = (p, o, v) => {
    const metal = p.accent, glass = mix(p.accent, '#ffd27a', .5);
    return { wait: 2300, burst: ['gold', 20, [50, 44]], html: `
      <div class="ln" style="background:radial-gradient(ellipse at 50% 40%,${mix(p.bg, '#000', .35)},${mix(p.bg, '#000', .7)})">
        <div class="ln-hang"><i class="ln-chain" style="background:${metal}"></i>
          <svg class="ln-l" viewBox="0 0 80 150" aria-hidden="true"><defs><radialGradient id="lg${++uid}" cx="50%" cy="55%" r="55%"><stop offset="0" stop-color="#fff6d8"/><stop offset=".5" stop-color="${glass}"/><stop offset="1" stop-color="${mix(glass, '#000', .4)}"/></radialGradient></defs>
            <path d="M40 2l10 14H30z" fill="${metal}"/><path d="M24 16h32l8 14H16z" fill="${metal}"/><path class="ln-glass" d="M18 30h44l6 58-28 30-28-30z" fill="url(#lg${uid})"/>
            <path d="M18 30h44l6 58-28 30-28-30z M40 30v88 M18 30l22 58 22-58 M12 88h56" fill="none" stroke="${metal}" stroke-width="3"/><path d="M28 118h24l-6 14h-12z" fill="${metal}"/><circle cx="40" cy="140" r="5" fill="${metal}"/></svg></div>
        <div class="ln-glow" style="background:radial-gradient(circle,#fff8e2,${glass} 30%,transparent 65%)"></div>
        <div class="ln-nm" style="color:${mix(p.accent, '#fff', .6)}">${names(o)}</div>
      </div>` };
  };

  // 8) sand: dunes cover the names; a desert wind carries the sand away
  SC.sand = (p, o, v) => {
    const s1 = mix(p.accent, '#e9c99a', .4), s2 = mix(s1, '#000', .12), s3 = mix(s1, '#fff', .2);
    const dune = (c, d, cls) => `<svg class="sd-du ${cls}" viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="${c}"/></svg>`;
    return { wait: 2400, html: `
      <div class="sd" style="background:linear-gradient(180deg,${mix(p.accent, '#f6d8a8', .5)},${mix(p.bg, '#fff', .2)} 60%)">
        <div class="sd-sun" style="background:radial-gradient(circle,#fff6dc,${mix(p.accent, '#f3b860', .5)} 60%,transparent 70%)"></div>
        <div class="sd-nm" style="color:${mix(p.accent, '#3a2410', .45)}">${names(o)}</div>
        ${dune(s3, 'M0 120C80 70 160 90 220 110S340 80 400 100V200H0Z', 'd1')}${dune(s1, 'M0 140C60 110 140 100 200 130S330 150 400 120V200H0Z', 'd2')}${dune(s2, 'M0 170C90 140 170 150 250 165S360 160 400 150V200H0Z', 'd3')}
        <div class="sd-grains"></div>
      </div>`, after: d => { if (RM()) return; const h = d.querySelector('.sd-grains'); for (let i = 0; i < 90; i++) { const e = document.createElement('i'); e.style.cssText = `left:${R(0, 100)}%;top:${R(40, 100)}%;--dx:${R(40, 120)}cqw;--dy:${R(-40, 5)}cqh;--t:${R(.9, 1.8)}s;--dl:${R(0, .5)}s;background:${i % 3 ? s1 : s3}`; h.appendChild(e); } } };
  };

  // 9) seashell: the shell opens on a glowing pearl
  SC.shell = (p, o, v) => {
    const sh = mix(p.accent, '#fff', .55), shd = mix(p.accent, '#fff', .25);
    let ribs = ''; for (let i = 0; i <= 10; i++) { const a = Math.PI * (1 + i / 10); ribs += `<path d="M60 60L${(60 + Math.cos(a) * 54).toFixed(1)} ${(60 + Math.sin(a) * 54).toFixed(1)}" stroke="${shd}" stroke-width="1.6"/>`; }
    return { wait: 2400, burst: ['none', 0], html: `
      <div class="ss" style="background:linear-gradient(180deg,${mix(p.bg, '#bfe3ee', .4)},${p.bg})">
        <div class="ss-waves" style="--w1:${mix(p.accent, '#fff', .55)};--w2:${mix(p.accent, '#fff', .3)}"><i></i><i></i></div>
        <div class="ss-box">
          <svg class="ss-bot" viewBox="0 0 120 70" aria-hidden="true"><path d="M8 10Q60 80 112 10Q60 30 8 10Z" fill="${shd}"/></svg>
          <div class="ss-pearl" style="--pc:${mix(p.accent, '#fff', .9)}"><span style="color:${p.accent}">${o.mono}</span></div>
          <svg class="ss-top" viewBox="0 0 120 66" aria-hidden="true"><path d="M6 62A54 54 0 0 1 114 62Z" fill="${sh}" stroke="${shd}" stroke-width="1.5"/>${ribs}<path d="M48 62h24l-4 4h-16z" fill="${shd}"/></svg>
        </div>
        <div class="ss-nm">${names(o)}</div>
      </div>` };
  };

  // 10) autumn leaves: a pile of leaves over the card blows away in a gust
  SC.leaves = (p, o, v) => ({ wait: 2300, html: `
      <div class="lv"><div class="lv-card" style="background:${p.card};color:${p.ink};outline-color:${p.accent}"><small>دعوة زفاف</small>${names(o)}</div><div class="lv-pile"></div></div>`,
    after: (d, pp, oo, open) => { const S = (window.WaadFX && window.WaadFX.SHAPES) || {}; const h = d.querySelector('.lv-pile'); if (!open) { const cs = [p.accent, mix(p.accent, '#c86b2a', .5), mix(p.accent, '#e0a640', .5), mix(p.accent, '#7a3b1c', .4)]; for (let i = 0; i < 64; i++) { const e = document.createElement('i'); e.style.cssText = `left:${R(14, 86)}%;top:${R(24, 76)}%;width:${R(26, 48)}px;height:${R(26, 48)}px;rotate:${R(0, 360)}deg;--dx:${R(60, 140)}cqw;--dy:${R(-80, 10)}cqh;--r:${R(200, 720)}deg;--t:${R(.9, 1.7)}s;--dl:${R(0, .45)}s`; e.innerHTML = S.leaf ? S.leaf(cs[i % 4]) : ''; h.appendChild(e); } } } });

  // 11) scroll: parchment on two rods, tied with a ribbon and seal; it unrolls downwards
  SC.scroll = (p, o, v) => {
    const fl = flora(o), parch = v.paper || mix(p.card || '#fbf3e2', '#e8d6b0', .35), rod = v.rod || mix(p.accent, '#3a2410', .4);
    return { wait: 2500, html: `
      <div class="sr" style="--parch:${parch};--rod:${rod};--rib:${p.accent}">
        <div class="sr-paper"><img src="img/art/${fl.top}.webp" alt="" class="sr-fl">${names(o)}<p>${o.date || ''}</p></div>
        <i class="sr-rod sr-t"></i><i class="sr-rod sr-b"></i>
        <div class="sr-tie"><i></i>${seal(v.seal || 'round', p.accent, o.mono, 'sr-seal')}</div>
      </div>` };
  };

  // 12) book: a cloth-bound book with a gold-tooled cover opens (Arabic way, from the right)
  SC.book = (p, o, v) => {
    const fl = flora(o), cloth = v.cloth || mix(p.accent, '#000', .2), gold = v.gold || mix(p.accent, '#f2d78f', .6);
    return { wait: 2500, burst: ['petals', 14, [50, 50]], html: `
      <div class="bk" style="--cloth:${cloth};--gold:${gold};--pg:${p.card || '#fffdf7'};--ink:${p.ink}">
        <div class="bk-page"><img src="img/art/${fl.bottom}.webp" alt="">${names(o)}<small>${o.date || ''}</small></div>
        <div class="bk-leaf l1"></div><div class="bk-leaf l2"></div>
        <div class="bk-cover"><div class="bk-front"><div class="bk-frame"><span>${o.mono}</span><small>${v.title || 'كتاب حكايتنا'}</small></div></div><div class="bk-inside"></div></div>
      </div>` };
  };

  // 13) tri-fold card: two side panels held by a sticker seal, unfolding to the centre
  SC.trifold = (p, o, v) => {
    const fl = flora(o), paper = p.card || '#fff', pat = PAT.floral(mix(p.accent, paper, .6), mix(p.accent, paper, .86));
    return { wait: 2400, burst: [v.burst || 'petals', 20, [50, 50]], html: `
      <div class="tf" style="--paper:${paper};--pat:${pat.replace(/"/g, "'")}">
        <div class="tf-mid" style="color:${p.ink}"><img src="img/art/${fl.top}.webp" alt="">${names(o)}<small>${o.date || ''}</small></div>
        <div class="tf-p tf-l"><div class="tf-o" style="background:${pat}"></div><div class="tf-i"></div></div>
        <div class="tf-p tf-r"><div class="tf-o" style="background:${pat}"></div><div class="tf-i"></div></div>
        ${seal('flower', p.accent, o.mono, 'tf-seal')}
      </div>` };
  };

  // 14) satin ribbon: wrapping with a bow; the bow lets go and the paper splits
  SC.ribbon = (p, o, v) => {
    const rib = v.ribbon || p.accent, wrap = v.wrap || p.card || '#fffaf0';
    return { wait: 2300, burst: ['gold', 26, [50, 50]], html: `
      <div class="rb" style="--rib:${rib};--ribl:${mix(rib, '#fff', .35)};--ribd:${mix(rib, '#000', .25)};--wrap:${wrap};--wpat:${mix(rib, wrap, .82)}">
        <div class="rb-in">${names(o)}</div>
        <div class="rb-w rb-wl"></div><div class="rb-w rb-wr"></div>
        <i class="rb-h"></i><i class="rb-v"></i>
        <svg class="rb-bow" viewBox="0 0 200 120" aria-hidden="true"><path class="lp1" d="M100 60C70 10 14 8 18 46C22 82 74 74 100 60Z" fill="var(--rib)"/><path class="lp2" d="M100 60C130 10 186 8 182 46C178 82 126 74 100 60Z" fill="var(--rib)"/><path class="t1" d="M96 64L62 118L74 116L80 128L100 66Z" fill="var(--ribd)"/><path class="t2" d="M104 64L138 118L126 116L120 128L100 66Z" fill="var(--ribd)"/><path d="M100 60C70 10 14 8 18 46" fill="none" stroke="var(--ribl)" stroke-width="3"/><path d="M100 60C130 10 186 8 182 46" fill="none" stroke="var(--ribl)" stroke-width="3"/><ellipse cx="100" cy="60" rx="14" ry="12" fill="var(--ribd)"/></svg>
      </div>` };
  };

  // 15) velvet theatre curtain with valance, tassels and a spotlight
  SC.velvet = (p, o, v) => {
    const vc = v.velvet || mix(p.accent, '#5a0f1a', .55), gold = mix(p.accent, '#f2d78f', .5);
    const folds = `repeating-linear-gradient(90deg,${mix(vc, '#000', .35)} 0,${vc} 4%,${mix(vc, '#fff', .12)} 7%,${vc} 10%,${mix(vc, '#000', .35)} 14%)`;
    return { wait: 2400, burst: ['petals', 18, [50, 30]], html: `
      <div class="vt" style="--folds:${folds};--gold:${gold}">
        <div class="vt-stage" style="background:radial-gradient(ellipse 60% 50% at 50% 55%,${mix(p.bg, '#fff', .35)},${mix(p.bg, '#000', .5)})"><div class="vt-spot"></div>${names(o)}</div>
        <div class="vt-c vt-l"><i class="vt-tassel"></i></div><div class="vt-c vt-r"><i class="vt-tassel"></i></div>
        <div class="vt-val"></div>
      </div>` };
  };

  // 16) clock: a frosted dial over the couple's photo, a live second hand; on tap the hands race
  //     round to the wedding hour and the dial opens out into the invitation
  SC.clock = (p, o, v) => {
    const bg = o.cover ? `url('${String(o.cover).replace(/"/g, '%22').replace(/'/g, '%27')}') center/cover` : `radial-gradient(circle at 50% 40%,${mix(p.accent, '#fff', .75)},${mix(p.accent, p.bg, .35)})`;
    const heart = '<path d="M24 41C18 36 5 28 5 17C5 11 10 6 16 6C20 6 22.5 8 24 11C25.5 8 28 6 32 6C38 6 43 11 43 17C43 28 30 36 24 41Z"/>';
    return { wait: 2600, burst: [v.burst || 'hearts', 22, [50, 48]], html: `
      <div class="ck" style="--ac:${p.accent};--ink:${hex(p.ink).reduce((t, c) => t + c, 0) > 380 ? '#2f2a2c' : p.ink}">
        <div class="ck-bg" style="background:${bg}"></div>
        <div class="ck-disc">
          <i class="ck-ticks"></i>
          <small class="ck-k">${v.kicker || 'حان الموعد'}</small>
          <i class="ck-h ck-hh"></i><i class="ck-h ck-mh"></i><i class="ck-h ck-sh"></i>
          <svg class="ck-hub" viewBox="0 0 48 48" aria-hidden="true">${heart}</svg>
          <div class="ck-txt">${names(o)}<small>${o.date || ''}</small></div>
        </div>
      </div>` };
  };

  // 17) shutters: an arched window with painted louvred shutters and a branch drawn across them;
  //     the shutters swing open on a sunlit view and the window opens into the invitation
  SC.shutters = (p, o, v) => {
    const paint = v.paint || p.accent, view = o.cover ? `url('${String(o.cover).replace(/"/g, '%22').replace(/'/g, '%27')}') center/cover` : `linear-gradient(${mix(p.accent, '#fff', .7)},${mix(p.accent, '#fff', .4)})`;
    const slats = `repeating-linear-gradient(180deg,${mix(paint, '#fff', .12)} 0 7px,${mix(paint, '#000', .22)} 7px 9px,${paint} 9px 12px)`;
    const leaf = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="3.2" transform="rotate(${r} ${x} ${y})"/>`;
    return { wait: 2500, burst: [v.burst || 'leaves', 22, [50, 42]], html: `
      <div class="swn" style="--paint:${paint};--frame:${mix(paint, '#000', .3)};--paper:${p.card || '#fff'}">
        <div class="swn-win">
          <div class="swn-view" style="background:${view}"><i class="swn-sun"></i></div>
          <div class="swn-s swn-l" style="background:${slats}"><i class="swn-k"></i></div>
          <div class="swn-s swn-r" style="background:${slats}"><i class="swn-k"></i></div>
          <svg class="swn-br" viewBox="0 0 200 120" aria-hidden="true">
            <path pathLength="1" d="M-6 96C34 86 58 66 92 62S150 40 206 16" />
            <path pathLength="1" d="M70 68C74 52 70 44 64 36M128 50C140 58 152 58 164 54" />
            <g class="lv">${leaf(30, 86, -30)}${leaf(52, 74, 30)}${leaf(64, 34, -70)}${leaf(110, 52, -20)}${leaf(146, 40, 40)}${leaf(166, 54, -10)}${leaf(186, 24, -40)}</g>
          </svg>
        </div>
        <div class="swn-txt" style="color:${p.ink}">${names(o)}<small>${o.date || ''}</small></div>
      </div>` };
  };

  // 18) riad: carved wooden doors in a Cordoba arch on a zellige wall; they swing in and the names are behind them
  SC.riad = (p, o) => {
    const door = (x, w, y, H, s) => { const c = x + w / 2; let k = `<rect x="${x}" y="${y}" width="${w}" height="${H}" fill="#6B3F24"/><rect x="${x + 5}" y="${y}" width="${w - 10}" height="${H - 8}" fill="#7E4D2C" stroke="#4A2916" stroke-width="1.4"/>`;
      for (let i = 0; i < 6; i++) { const cy = y + 74 + i * 66; k += `<g fill="none" stroke="#C8922F" stroke-width="1.3"><rect x="${c - 19}" y="${cy - 19}" width="38" height="38"/><rect x="${c - 19}" y="${cy - 19}" width="38" height="38" transform="rotate(45 ${c} ${cy})"/><circle cx="${c}" cy="${cy}" r="9"/></g><circle cx="${c}" cy="${cy}" r="3.4" fill="#E2B659"/>`; }
      return `<g class="rd-l ${s}">${k}<circle cx="${s === 'a' ? x + w - 9 : x + 9}" cy="${y + 272}" r="6.5" fill="none" stroke="#E9C46E" stroke-width="2.6"/></g>`; };
    const A = window.WaadPainted.arch('', false, (x0, x1, y, H) => `<rect x="30" y="${y}" width="240" height="${H}" fill="#FFF3D2"/>${door(44, 106, y, H, 'a')}${door(150, 106, y, H, 'b')}`);
    return { wait: 2700, burst: [(o.v && o.v.burst) || 'stars', 16, [50, 46]], html: `<div class="rd" style="${window.WaadPainted.varStyle(o.tpl)}"><div class="rd-a">${A}<div class="rd-n" style="color:${p.ink}">${names(o)}<small>${o.date || ''}</small></div></div></div>` };
  };
  // 19) frost: a cabin window covered in frost; a warm hand clears the glass and the snowy night appears
  const fern = (() => { // ice ferns, grown once
    let s = 7, d = ''; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const grow = (x, y, a, l, n) => { for (let i = 0; i < 9; i++) { const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; d += `M${x.toFixed(1)} ${y.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`; x = x2; y = y2; a += (r() - .5) * .22; if (n) [-1, 1].forEach(k => grow(x, y, a + k * 1.02, l * .52 * (1 - i / 11), n - 1)); l *= .93; } };
    return () => { if (!d) [[0, 0, .6], [0, 0, 1.1], [400, 0, 2.2], [400, 0, 2.7], [0, 700, -.5], [0, 700, -1.1], [400, 700, -2.1], [400, 700, -2.7]].forEach(q => grow(q[0], q[1], q[2], 21, 2)); return d; };
  })();
  SC.frost = (p, o) => ({ wait: 2700, burst: ['stars', 12, [50, 44]], html: `<div class="fz" style="${window.WaadPainted.varStyle(o.tpl)}"><i class="fz-bg"></i><div class="fz-ice"><svg viewBox="0 0 400 700" preserveAspectRatio="none" aria-hidden="true"><path d="${fern()}" fill="none" stroke="#fff" stroke-width="1.1" stroke-linecap="round"/></svg><div class="fz-n">${names(o)}<small>${o.date || ''}</small></div></div><i class="fz-v"></i><i class="fz-h"></i><i class="fz-f"></i></div>` });

  // 20) bouquet: watercolour bouquets meet over the names; a tap parts them
  SC.bouquet = (p, o) => ({ wait: 2500, burst: ['petals', 20, [50, 50]], html: `<div class="bq" style="${window.WaadPainted.varStyle(o.tpl)}"><div class="bq-n" style="color:${p.ink}">${names(o)}<small style="color:${p.accent}">${o.date || ''}</small></div>${['a', 'b', 'c', 'd'].map(k => `<i class="bq-w ${k}"><img src="${o.tpl && o.tpl.st === 'nada' ? window.WaadPainted.art(o.tpl, 'nada-corner') : 'img/art/nada-corner.webp'}" alt=""></i>`).join('')}</div>` });

  // 21) ringbox: a velvet box in real 3D (almas.js, scene3d.js)
  SC.ringbox = (p, o) => window.WaadAlmas.scene(p, Object.assign({}, o, { nm: names(o) }));

  // 22) portal: carved doors open on the arches of «riwaq» in real 3D (riwaq.js, riwaq3d.js)
  SC.projectfolder = (p, o) => window.WaadInjaz.scene(p, Object.assign({}, o, { nm: names(o) })); // 30) project folder: it opens and the blueprint rises (injaz.js)
  SC.dove = (p, o) => window.WaadHadil.scene(p, Object.assign({}, o, { nm: names(o) })); // 35) dove: the two of them let two doves fly to the card (hadil.js)
  SC.breath = (p, o) => window.WaadWamid.scene(p, o); // 36) breath: glitter that a breath or a finger takes away, and a curtain behind it (wamid.js)
  SC.niche = (p, o) => window.WaadWaraq.scene(p, Object.assign({}, o, { nm: names(o) })); // 34) niche: the first page rolls down and a paper palace stands up (waraq.js)
  SC.needle = (p, o) => window.WaadTiraz.scene(p, Object.assign({}, o, { nm: names(o) })); // 33) needle: a sewing machine embroiders the date, then the whole card is seen (tiraz.js)
  SC.satin = (p, o) => window.WaadRawda.scene(p, Object.assign({}, o, { nm: names(o) })); // 32) satin: the embroidered envelope opens on a garden and the names are written in gold (rawda.js)
  SC.palace = (p, o) => window.WaadBahw.scene(p, Object.assign({}, o, { nm: names(o) })); // 31) palace: the gilded door opens on the lit hall and a wreath gathers round the names (bahw.js)
  SC.weddinggate = (p, o) => window.WaadLayla.scene(p, Object.assign({}, o, { nm: names(o) })); // 29) wedding gate: the doors open on the lit hall (layla.js)
  SC.lovelock = (p, o) => window.WaadAhd.scene(p, Object.assign({}, o, { nm: names(o) })); // 28) love lock: two halves of a heart close and the key turns (ahd.js)
  SC.balloon = (p, o) => window.WaadUfuq.scene(p, Object.assign({}, o, { nm: names(o) })); // 27) balloon: it fills, lifts off and rises over the valley (ufuq.js)
  SC.latticeturn = (p, o) => window.WaadMashrabiya.scene(p, Object.assign({}, o, { nm: names(o) })); // 29) latticeturn: the walnut leaves of «mashrabiya» turn (mashrabiya.js)
  SC.lightbeam = (p, o) => window.WaadManara.scene(p, Object.assign({}, o, { nm: names(o) })); // 29) lightbeam: a touch lights the lighthouse of «manara» (manara.js)
  SC.silkdraw = (p, o) => window.WaadHareer.scene(p, Object.assign({}, o, { nm: names(o) })); // 32) silkdraw: the curtain of «hareer» is drawn aside, a ribbon writes the names (hareer.js)
  SC.dunerise = (p, o) => window.WaadSura.scene(p, Object.assign({}, o, { nm: names(o) })); // 33) dunerise: up a dune by night, lanterns are lit as far as the tent (sura.js)
  SC.mirrorgate = (p, o) => window.WaadMiraat.scene(p, Object.assign({}, o, { nm: names(o) })); // 43) mirrorgate: a mirror that shows the evening before it comes (miraat.js)
  SC.finjanpour = (p, o) => window.WaadFinjan.scene(p, Object.assign({}, o, { nm: names(o) })); // 44) finjanpour: a pot that leans and fills a cup (finjan.js)
  SC.popsheet = (p, o) => window.WaadMukhattat.scene(p, Object.assign({}, o, { nm: names(o) })); // 42) popsheet: a drawing that folds along its lines and stands up (mukhattat.js)
  SC.crescentsight = (p, o) => window.WaadHilal.scene(p, Object.assign({}, o, { nm: names(o) })); // crescentsight: the evening light is drawn down and the crescent shows (hilal.js)
  SC.coinroll = (p, o) => window.WaadEidiyya.scene(p, Object.assign({}, o, { nm: names(o) })); // coinroll: the handkerchief gives and the coin rolls out of the door (eidiyya.js)
  SC.tinpunch = (p, o) => window.WaadFanoos.scene(p, Object.assign({}, o, { nm: names(o) })); // tinpunch: blows on a brass sheet, which rolls into a lantern (fanoos.js)
  SC.inkglobe = (p, o) => window.WaadSirr.scene(p, Object.assign({}, o, { nm: names(o) })); // 41) inkglobe: two inks fall into a globe of water, the question above (sirr.js)
  SC.diamondring = (p, o) => window.WaadKusoof.scene(p, Object.assign({}, o, { nm: names(o) })); // 40) diamondring: the moon closes over the sun, the stone of a ring (kusoof.js)
  SC.perfumemist = (p, o) => window.WaadItr.scene(p, Object.assign({}, o, { nm: names(o) })); // 39) perfumemist: a flask turns and its two colours become one (itr.js)
  SC.cakedome = (p, o) => window.WaadTabaqat.scene(p, Object.assign({}, o, { nm: names(o) })); // 38) cakedome: the glass is lifted off a wedding cake (tabaqat.js)
  SC.rainpane = (p, o) => window.WaadGhaith.scene(p, Object.assign({}, o, { nm: names(o) })); // 37) rainpane: a hand wipes the mist from a pane (ghaith.js)
  SC.trainopen = (p, o) => window.WaadTaous.scene(p, Object.assign({}, o, { nm: names(o) })); // 36) trainopen: a peacock raises its train and opens it (taous.js)
  SC.traindepart = (p, o) => window.WaadSafar.scene(p, Object.assign({}, o, { nm: names(o) })); // 35) traindepart: a steam train whistles and leaves (safar.js)
  SC.tilegather = (p, o) => window.WaadFusayfisa.scene(p, Object.assign({}, o, { nm: names(o) })); // 34) tilegather: glazed tiles fly to their places round a golden star (fusayfisa.js)
  SC.shellopen = (p, o) => window.WaadMahara.scene(p, Object.assign({}, o, { nm: names(o) })); // 30) shellopen: the shell of «mahara» opens on its pearl (mahara.js)
  SC.musicbox = (p, o) => window.WaadLahn.scene(p, Object.assign({}, o, { nm: names(o) })); // 28) musicbox: the key is wound and the box of «lahn» opens (lahn.js)
  SC.tide = (p, o) => window.WaadMadd.scene(p, Object.assign({}, o, { nm: names(o) })); // 27) tide: a bottle on the beach (madd.js)
  SC.swans = (p, o) => window.WaadWisal.scene(p, Object.assign({}, o, { nm: names(o) })); // 26) swans: two necks close into a heart (wisal.js)
  SC.pocketwatch = (p, o) => window.WaadMiqat.scene(p, Object.assign({}, o, { nm: names(o) })); // 25) pocketwatch: the engraved lid of «miqat» springs open (miqat.js)
  SC.snowglobe = (p, o) => window.WaadFusul.scene(p, Object.assign({}, o, { nm: names(o) })); // 24) snowglobe: the mist clears inside the globe of «fusul» (fusul.js)
  SC.popbook = (p, o) => window.WaadHikaya.scene(p, Object.assign({}, o, { nm: names(o) })); // 23) popbook: the cover of «hikaya» opens (hikaya.js)
  SC.portal = (p, o) => window.WaadRiwaq.scene(p, Object.assign({}, o, { nm: names(o) }));

  const CSS = `
  /* 20 bouquet */
  .bq{position:absolute;inset:0;overflow:hidden;background:#FFFDFA}
  .bq:before{content:'';position:absolute;inset:50% auto auto 50%;translate:-50% -50%;width:min(130cqw,820px);aspect-ratio:4/3;background:var(--wash,url(img/art/nada-wash.webp)) center/contain no-repeat;opacity:0;scale:.5;transition:opacity 1.2s ease .3s,scale 1.6s cubic-bezier(.2,.8,.2,1) .3s}
  .bq-n{position:absolute;inset:50% 0 auto;translate:0 -50%;text-align:center;opacity:0;filter:blur(8px);transition:opacity 1s ease .7s,filter 1s ease .7s}
  .bq-n .nm{font-size:min(14cqmin,72px)}.bq-n small{display:block;margin-top:6px;font-size:15px}
  .bq-w{position:absolute;width:max(58cqh,92cqw);max-width:130cqh;transition:transform 1.9s cubic-bezier(.55,0,.2,1)}
  .bq-w img{display:block;width:100%;animation:bqSway 6s ease-in-out infinite alternate;transform-origin:100% 0}
  .bq-w.a{top:0;right:0;transform:translate(26%,-2%) rotate(-8deg)}.bq-w.b{bottom:0;left:0;transform:translate(-26%,2%) rotate(172deg)}
  .bq-w.c{top:0;left:0;transform:translate(-30%,4%) scaleX(-1) rotate(-6deg)}.bq-w.d{bottom:0;right:0;transform:translate(30%,-4%) scaleX(-1) rotate(174deg)}
  .opx.go .bq-w.a{transform:translate(60%,-46%) rotate(14deg)}.opx.go .bq-w.b{transform:translate(-60%,46%) rotate(194deg)}
  .opx.go .bq-w.c{transform:translate(-95%,-50%) scaleX(-1) rotate(20deg)}.opx.go .bq-w.d{transform:translate(95%,50%) scaleX(-1) rotate(200deg)}
  .opx.go .bq-n{opacity:1;filter:none}.opx.go .bq:before{opacity:.8;scale:1}
  @keyframes bqSway{from{transform:rotate(-1.5deg)}to{transform:rotate(1.5deg)}}
  .op-bouquet>:is(.to,.hint){background:rgba(255,253,250,.94);color:#4A3A3E;border:1px solid rgba(168,72,90,.35);padding:7px 20px;border-radius:99px;opacity:1;width:max-content;max-width:80%;margin-inline:auto;animation:none}
  /* 18 riad */
  .rd{position:absolute;inset:0;display:grid;place-items:end center;background:var(--tile,url(img/art/qurtuba-tile.webp)) 50% 0/440px;perspective:900px}
  .rd-a{position:relative;height:min(84cqh,170cqw);aspect-ratio:300/560;transition:transform 1.5s cubic-bezier(.6,0,.3,1) 1.15s,opacity .7s ease 1.9s;transform-origin:50% 45%}
  .rd-a svg{display:block;height:100%;width:100%;filter:drop-shadow(0 14px 22px rgba(6,12,28,.5))}
  .rd-l{transform-box:fill-box;transition:transform 1.3s cubic-bezier(.55,0,.25,1),filter 1.3s}
  .rd-l.a{transform-origin:0 50%}.rd-l.b{transform-origin:100% 50%}
  .rd-n{position:absolute;inset:26% 20% auto;text-align:center;opacity:0;transition:opacity .7s ease .55s}
  .rd-n small{display:block;font-size:13px;margin-top:6px}
  .opx.go .rd-l.a{transform:scaleX(.1) skewY(9deg);filter:brightness(.6)}.opx.go .rd-l.b{transform:scaleX(.1) skewY(-9deg);filter:brightness(.6)}
  .opx.go .rd-n{opacity:1}.opx.go .rd-a{transform:scale(3.2);opacity:0}
  .op-riad>:is(.to,.hint){background:#FAF4E6;color:#16294A;padding:7px 20px;border-radius:2px;border:1px solid #C8922F;opacity:1;width:max-content;max-width:80%;margin-inline:auto;animation:none}
  .op-riad>.to{top:3.5%}
  /* 19 frost */
  @property --fzm{syntax:'<percentage>';inherits:false;initial-value:-30%}
  .fz{position:absolute;inset:0;overflow:hidden;background:var(--n1,#0c1530)}
  .fz-bg{position:absolute;inset:0;background:var(--sky,url(img/art/kanoon.webp)) 50% 100%/cover;transition:transform 2.2s cubic-bezier(.4,0,.2,1) .2s;transform:scale(1.08)}
  @container (min-width:700px){.fz-bg{background-image:var(--skyw,url(img/art/kanoon-wide.webp));background-position:30% 45%}}
  .fz-ice{position:absolute;inset:0;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 46%,rgba(232,240,252,.62),rgba(236,243,253,.9) 75%);-webkit-backdrop-filter:blur(9px);backdrop-filter:blur(9px);-webkit-mask:radial-gradient(circle at 50% 46%,transparent var(--fzm),#000 calc(var(--fzm) + 26%));mask:radial-gradient(circle at 50% 46%,transparent var(--fzm),#000 calc(var(--fzm) + 26%));transition:--fzm 1.7s cubic-bezier(.4,0,.5,1) .1s}
  .fz-ice svg{position:absolute;inset:0;width:100%;height:100%;filter:drop-shadow(0 1px 1px rgba(90,120,175,.55))}
  .fz-n{position:relative;text-align:center;color:#1B2A48;margin-top:-16cqh}.fz-n .nm{font-size:min(13cqmin,58px)}.fz-n small{display:block;margin-top:6px;font-size:15px}
  .fz-v,.fz-h,.fz-f{position:absolute;transition:transform 1.2s ease 1s,opacity .8s ease 1.2s}
  .fz-v{inset:0 calc(50% - 6px);background:linear-gradient(90deg,#4a3225,#7a563f 40%,#4a3225)}
  .fz-h{inset:64% 0 auto;height:12px;background:linear-gradient(180deg,#f4f7fd 0 4px,#7a563f 4px,#4a3225)}
  .fz-v{clip-path:inset(64% 0 0)}
  .fz-f{inset:0;border:16px solid #654735;box-shadow:inset 0 0 0 2px #3f2a20,inset 0 0 40px rgba(20,30,60,.35)}
  .opx.go .fz-ice{--fzm:130%}.opx.go .fz-bg{transform:scale(1)}
  .opx.go :is(.fz-v,.fz-h,.fz-f){opacity:0;transform:scale(1.15)}
  .op-frost>:is(.to,.hint){color:#1B2A48;opacity:1;background:rgba(255,255,255,.82);padding:6px 18px;border-radius:99px;width:max-content;max-width:80%;margin-inline:auto;animation:none}
  /* 16 clock */
  .ck{position:absolute;inset:0;display:grid;place-items:center}
  .ck-bg{position:absolute;inset:-4%;filter:blur(10px) saturate(1.05);transform:scale(1.08);transition:filter 1.6s ease 1s,transform 2s ease .8s}
  .ck-bg::after{content:'';position:absolute;inset:0;background:rgba(255,255,255,.18)}
  .ck-disc{position:relative;width:min(80cqmin,350px);aspect-ratio:1;border-radius:50%;background:rgba(255,255,255,.8);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);box-shadow:0 30px 80px -30px rgba(60,30,40,.55),inset 0 0 0 1px rgba(255,255,255,.7);animation:ckIn 1.3s cubic-bezier(.16,1,.3,1) backwards;transition:transform 1.1s cubic-bezier(.7,0,.3,1) 1.5s,opacity .7s ease 1.85s}
  .ck-ticks{position:absolute;inset:4%;border-radius:50%;opacity:.55;background:repeating-conic-gradient(from -1deg,var(--ac) 0 2deg,transparent 2deg 30deg);-webkit-mask:radial-gradient(circle closest-side,transparent calc(100% - 10px),#000 calc(100% - 9px));mask:radial-gradient(circle closest-side,transparent calc(100% - 10px),#000 calc(100% - 9px))}
  .ck-k{position:absolute;top:19%;left:0;right:0;text-align:center;font-size:11px;letter-spacing:3px;color:var(--ac)}
  .op-clock>.to,.op-clock>.hint{background:rgba(255,255,255,.82);color:#2f2a2c;opacity:1;width:max-content;max-width:86%;margin-inline:auto;padding:8px 20px;border-radius:99px}
  .ck-h{position:absolute;left:50%;bottom:50%;transform-origin:50% 100%;border-radius:4px;translate:-50% 0}
  .ck-hh{width:4px;height:22%;background:var(--ink);rotate:-60deg;transition:rotate 2s cubic-bezier(.65,0,.25,1)}
  .ck-mh{width:3px;height:33%;background:var(--ink);rotate:60deg;transition:rotate 2s cubic-bezier(.65,0,.25,1)}
  .ck-sh{width:1.5px;height:38%;background:var(--ac);animation:ckSec 60s steps(60) infinite}
  .ck-hub{position:absolute;left:50%;top:50%;width:26px;height:26px;translate:-50% -50%;fill:var(--ac);filter:drop-shadow(0 2px 3px rgba(0,0,0,.2));animation:ckBeat 1s ease-out infinite}
  .ck-txt{position:absolute;left:8%;right:8%;top:60%;text-align:center;color:var(--ink)}
  .ck-txt .nm{font-size:min(8cqmin,34px)}
  .ck-txt small{display:block;margin-top:4px;font-size:12px;letter-spacing:2px;opacity:.7}
  .opx.go .ck-mh{rotate:1140deg}.opx.go .ck-hh{rotate:120deg}
  .opx.go .ck-sh{animation:none;opacity:0;transition:opacity .3s}
  .opx.go .ck-hub{animation:ckBeat .4s ease-out 5}
  .opx.go .ck-disc{transform:scale(5);opacity:0}
  .opx.go .ck-bg{filter:blur(0);transform:scale(1)}
  @keyframes ckIn{from{opacity:0;transform:scale(.86)}}
  @keyframes ckSec{to{rotate:360deg}}
  @keyframes ckBeat{0%{scale:1.22}40%,100%{scale:1}}

  /* 17 shutters */
  .swn{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px}
  .swn-win{position:relative;width:min(60cqmin,250px);aspect-ratio:3/4.4;perspective:900px;animation:ckIn 1.2s cubic-bezier(.16,1,.3,1) backwards;transition:transform 1.1s cubic-bezier(.7,0,.3,1) 1.35s,opacity .7s ease 1.7s}
  .swn-win::before{content:'';position:absolute;inset:-9px;border:7px solid var(--frame);border-radius:50% 50% 4px 4px/34% 34% 4px 4px;box-shadow:0 26px 50px -24px rgba(0,0,0,.45);z-index:3;pointer-events:none}
  .swn-view{position:absolute;inset:0;border-radius:50% 50% 0 0/34% 34% 0 0;overflow:hidden}
  .swn-sun{position:absolute;inset:0;background:radial-gradient(circle at 50% 30%,rgba(255,250,225,.95),rgba(255,240,200,.35) 45%,transparent 70%);opacity:0;transition:opacity 1s ease .4s}
  .swn-s{position:absolute;top:0;bottom:0;width:50%;box-shadow:inset 0 0 0 5px var(--frame),inset 0 0 0 7px rgba(255,255,255,.15);transition:transform 1.4s cubic-bezier(.55,0,.25,1)}
  .swn-l{left:0;border-top-left-radius:100% 34%;transform-origin:0 50%}
  .swn-r{right:0;border-top-right-radius:100% 34%;transform-origin:100% 50%}
  .swn-k{position:absolute;top:56%;width:8px;height:8px;border-radius:50%;background:#d8c38f;box-shadow:0 1px 2px rgba(0,0,0,.4)}
  .swn-l .swn-k{right:10px}.swn-r .swn-k{left:10px}
  .swn-br{position:absolute;left:-14%;top:30%;width:128%;z-index:4;overflow:visible;fill:none;stroke:var(--paper);stroke-width:2.2;stroke-linecap:round;filter:drop-shadow(0 1px 1px rgba(0,0,0,.25));transition:opacity .35s}
  .swn-br path{stroke-dasharray:1;stroke-dashoffset:1;animation:swDraw 2.2s cubic-bezier(.65,0,.35,1) .5s forwards}
  .swn-br path+path{animation-delay:1.3s}
  .swn-br .lv{fill:var(--paper);stroke:none;opacity:0;animation:swFade .9s 2s forwards}
  .swn-txt{text-align:center;animation:swFade 1s .6s backwards;transition:opacity .4s}
  .swn-txt small{display:block;margin-top:4px;font-size:12px;letter-spacing:2px;opacity:.7}
  .opx.go .swn-br{opacity:0}
  .opx.go .swn-l{transform:rotateY(-112deg)}.opx.go .swn-r{transform:rotateY(112deg)}
  .opx.go .swn-sun{opacity:1}
  .opx.go .swn-win{transform:scale(3.4);opacity:0}
  .opx.go .swn-txt{opacity:0;transition:opacity .4s}
  @keyframes swDraw{to{stroke-dashoffset:0}}
  @keyframes swFade{from{opacity:0}to{opacity:1}}
  /* a phone held sideways: names and hint stand beside the clock / window instead of over it */
  @container (max-height:520px) and (orientation:landscape){
    .op-clock>.to,.op-shutters>.to{inset-inline:4% auto;top:34%;width:26%;margin:0;text-align:center}
    .op-clock>.hint,.op-shutters>.hint{inset-inline:auto 4%;bottom:auto;top:34%;width:26%;margin:0}
    .ck-disc{width:68cqh;margin-bottom:12cqh}.ck-txt .nm{font-size:6.6cqh}.ck-txt small{font-size:10px}.ck-k{font-size:9px}
    .swn{gap:10px;padding-bottom:14cqh}.swn-win{width:36cqh}.swn-txt .nm{font-size:7cqh}.swn-txt small{display:none}
  }
  .op.opx{container-type:size;overflow:hidden}
  .opx .to{z-index:5;transition:opacity .4s}.op-lantern .to{top:auto;bottom:26%}.opx .hint{z-index:5;transition:opacity .4s}
  .opx.go .to,.opx.go .hint{opacity:0;animation:none}
  .opx .nm{font-family:var(--fd,serif);font-size:min(9cqmin,40px);line-height:1.25}
  .opx .bp{position:absolute;z-index:6;pointer-events:none;translate:-50% -50%;animation:opBp var(--t) cubic-bezier(.2,.7,.3,1) var(--dl) forwards;opacity:0}
  .opx .bp svg{width:100%;height:100%;display:block}
  .opx .bp.wing{filter:drop-shadow(0 3px 5px rgba(0,0,0,.35))}
  .opx .bp.wing svg{animation:opWing .35s ease-in-out infinite alternate}
  @keyframes opBp{0%{opacity:0;transform:translate(0,0) scale(.3) rotate(0)}12%{opacity:1}80%{opacity:1}100%{opacity:0;transform:translate(var(--dx),var(--dy)) scale(1) rotate(var(--r))}}
  @keyframes opWing{to{transform:scaleY(.55)}}
  .opx .seal{position:absolute;width:min(22cqmin,96px);aspect-ratio:1;z-index:4;filter:drop-shadow(0 6px 8px rgba(0,0,0,.35));animation:opSealIdle 2.4s ease-in-out infinite}
  .opx .seal .sh{position:absolute;inset:0;width:100%;height:100%}
  .opx .seal .s1{clip-path:polygon(0 0,54% 0,46% 40%,56% 62%,44% 100%,0 100%)}
  .opx .seal .s2{clip-path:polygon(54% 0,100% 0,100% 100%,44% 100%,56% 62%,46% 40%)}
  .opx.go .seal{animation:none}
  .opx.go .seal .s1{animation:opSealL .9s cubic-bezier(.5,0,.7,.4) forwards}
  .opx.go .seal .s2{animation:opSealR .9s cubic-bezier(.5,0,.7,.4) forwards}
  @keyframes opSealIdle{50%{transform:scale(1.05);filter:drop-shadow(0 6px 14px rgba(0,0,0,.4))}}
  @keyframes opSealL{30%{transform:translate(-4%,0) rotate(-6deg)}100%{transform:translate(-40%,160%) rotate(-50deg);opacity:0}}
  @keyframes opSealR{30%{transform:translate(4%,0) rotate(6deg)}100%{transform:translate(40%,170%) rotate(55deg);opacity:0}}
  .opx.go>:not(.bp){animation-play-state:running}
  .op.opx.gone{animation:opxOut .8s ease forwards}
  @keyframes opxOut{to{opacity:0;filter:blur(6px);transform:scale(1.06)}}

  /* 1 envelope */
  .opx .e2{position:relative;width:min(84cqw,440px);aspect-ratio:1.45;perspective:1400px;animation:e2Float 4s ease-in-out infinite;margin-top:4cqh}
  .opx .e2>*{position:absolute}
  .opx .e2-back{inset:0;border-radius:6px;box-shadow:0 30px 50px -24px rgba(0,0,0,.45)}
  .opx .e2-card{z-index:1;inset:6% 6% 8%;border-radius:4px;display:grid;place-content:start center;padding-top:7%;text-align:center;gap:6px;box-shadow:0 4px 18px rgba(0,0,0,.12);transition:transform 1s cubic-bezier(.3,0,.2,1) 1.1s}
  .opx .e2-card small{letter-spacing:.2em;font-size:12px;opacity:.7}.opx .e2-card i{width:40px;height:2px;margin:6px auto 0;border-radius:2px}
  .opx .e2-front{inset:0;z-index:2}.opx .e2-front svg{width:100%;height:100%;display:block;filter:drop-shadow(0 -2px 3px rgba(0,0,0,.06))}
  .opx .e2-flap{inset:0 0 auto;height:62%;z-index:3;transform-origin:50% 0;transform-style:preserve-3d;transition:transform .9s cubic-bezier(.5,0,.3,1) .55s,z-index 0s 1s}
  .opx .e2-flap svg{position:absolute;inset:0;width:100%;height:100%;backface-visibility:hidden}
  .opx .e2-flap .fb{transform:rotateX(180deg)}
  .opx .e2-seal{left:50%;top:62%;translate:-50% -50%}
  .opx.go .e2{animation:e2Out .9s cubic-bezier(.6,0,.4,1) 1.9s forwards}
  .opx.go .e2-flap{transform:rotateX(180deg);z-index:0}
  .opx.go .e2-card{transform:translateY(-80%)}
  @keyframes e2Float{50%{transform:translateY(-8px) rotate(-.6deg)}}
  @keyframes e2Out{to{transform:scale(2.6) translateY(-8%);opacity:0}}

  /* 2 postcard */
  .opx .pc{width:min(86cqw,460px);aspect-ratio:1.5;perspective:1600px;animation:pcIdle 5s ease-in-out infinite}
  .opx .pc-in{position:relative;width:100%;height:100%;transform-style:preserve-3d;transition:transform 1.1s cubic-bezier(.5,0,.3,1)}
  .opx .pc-face{position:absolute;inset:0;border-radius:6px;backface-visibility:hidden;box-shadow:0 30px 50px -22px rgba(0,0,0,.45);overflow:hidden}
  .opx .pc-back{display:grid;grid-template-columns:1fr 1fr;padding:6%;gap:5%;color:var(--ink);direction:ltr}
  .opx .pc-msg{direction:rtl;grid-column:2;grid-row:1/3;display:flex;flex-direction:column;justify-content:center;text-align:center;gap:6px;border-inline-start:1px solid color-mix(in srgb,var(--ink) 18%,transparent);padding-inline-start:8%}
  .opx .pc-msg small{opacity:.7;font-size:12px}.opx .pc-msg p{margin:0;font-size:13px;opacity:.8}
  .opx .pc-msg .nm{font-size:min(7cqmin,30px)}
  .opx .pc-stamp{grid-column:1;width:42%;aspect-ratio:.8;background:#fff;padding:5px;position:relative;rotate:-4deg;box-shadow:0 2px 6px rgba(0,0,0,.2);-webkit-mask:radial-gradient(circle 3.2px at 3.2px 3.2px,transparent 98%,#000) -3.2px -3.2px/9px 9px;mask:radial-gradient(circle 3.2px at 3.2px 3.2px,transparent 98%,#000) -3.2px -3.2px/9px 9px}
  .opx .pc-stamp div{width:100%;height:100%}.opx .pc-stamp b{position:absolute;bottom:8px;inset-inline:0;text-align:center;color:#fff;font-size:11px;text-shadow:0 1px 3px rgba(0,0,0,.6)}
  .opx .pc-pm{position:absolute;width:24%;left:25%;top:5%;rotate:-14deg;opacity:.8}
  .opx .pc-lines{grid-column:1;align-self:end;display:grid;gap:14px}.opx .pc-lines i{height:1px;background:color-mix(in srgb,var(--ink) 25%,transparent)}
  .opx .pc-front{transform:rotateY(180deg)}
  .opx .pc-front span{position:absolute;bottom:10px;inset-inline:0;text-align:center;color:#fff;font-family:var(--fd,serif);text-shadow:0 2px 8px rgba(0,0,0,.6)}
  .opx.go .pc{animation:pcDive 1.2s cubic-bezier(.7,0,.3,1) 1.4s forwards}
  .opx.go .pc-in{transform:rotateY(180deg)}
  @keyframes pcIdle{0%,100%{transform:rotate(-3deg) translateY(0)}50%{transform:rotate(-1deg) translateY(-10px)}}
  @keyframes pcDive{to{transform:scale(4.2);opacity:0}}

  /* 3 gates */
  .opx .gt{position:absolute;inset:0;perspective:1200px}
  .opx .gt-light{position:absolute;inset:0;display:grid;place-content:center;text-align:center;background:radial-gradient(circle,var(--gl),transparent 70%)}
  .opx .gt-rays{position:absolute;inset:-50%;background:repeating-conic-gradient(from 0deg,rgba(255,255,255,.35) 0 4deg,transparent 4deg 16deg);animation:gtSpin 30s linear infinite;-webkit-mask:radial-gradient(circle,#000,transparent 60%);mask:radial-gradient(circle,#000,transparent 60%)}
  .opx .gt-light .nm{position:relative;opacity:0;transform:scale(.8);transition:1s .9s}
  .opx .gt-doors{position:absolute;inset:0;display:flex;direction:ltr}
  .opx .gt-in-arch .gt-doors{inset:9% 14% 0}
  .opx .gt-d{position:relative;flex:1;transition:transform 1.3s cubic-bezier(.45,0,.2,1) .2s;box-shadow:0 0 30px rgba(0,0,0,.4)}
  .opx .gt-d svg{width:100%;height:100%;display:block}
  .opx .gt-l{transform-origin:0 50%}.opx .gt-r{transform-origin:100% 50%}
  .opx .gt-ring{position:absolute;top:50%;width:min(7cqmin,30px);aspect-ratio:1;border:3px solid;border-radius:50%;translate:0 -50%;transition:transform .4s}
  .opx .gt-l .gt-ring{right:8%}.opx .gt-r .gt-ring{left:8%}
  .opx .gt-arch{position:absolute;inset:0;width:100%;height:100%;z-index:2;pointer-events:none}
  .opx.go .gt-ring{transform:rotate(90deg)}
  .opx.go .gt-l{transform:rotateY(-105deg)}.opx.go .gt-r{transform:rotateY(105deg)}
  .opx.go .gt-light .nm{opacity:1;transform:none}
  .opx.go .gt{animation:gtPush 1.4s cubic-bezier(.6,0,.3,1) 1s forwards}
  @keyframes gtSpin{to{rotate:360deg}}
  @keyframes gtPush{to{transform:scale(1.25)}}

  /* 4 bloom */
  .opx .bl{position:relative;width:min(86cqmin,460px);aspect-ratio:1}
  .opx .bl svg{width:100%;height:100%;overflow:visible;animation:blBreath 3s ease-in-out infinite}
  .opx .bl g{transform:rotate(var(--a)) scale(.45,.62);transition:transform 1.1s cubic-bezier(.3,1.3,.4,1) var(--d)}
  .opx .bl .bl-c{transition:transform .8s}
  .opx .bl-mono{position:absolute;inset:0;display:grid;place-items:center;font-family:var(--fd,serif);font-size:min(6cqmin,26px);opacity:0;transition:opacity .6s .9s}
  .opx .bl-nm{position:absolute;bottom:16%;inset-inline:0;text-align:center;opacity:0;transform:translateY(16px);transition:1s 1.1s}
  .opx.go .bl svg{animation:blOut 1s cubic-bezier(.6,0,.4,1) 1.5s forwards}
  .opx.go .bl g{transform:rotate(calc(var(--a) + 14deg)) scale(1)}
  .opx.go .bl-mono{opacity:1}.opx.go .bl-nm{opacity:1;transform:none}
  @keyframes blBreath{50%{transform:scale(1.04) rotate(3deg)}}
  @keyframes blOut{to{transform:scale(3.2) rotate(40deg);opacity:0}}

  /* 5 gift box */
  .opx .gb{position:relative;width:min(56cqmin,300px);aspect-ratio:1;margin-top:10cqh;animation:gbWiggle 3.2s ease-in-out infinite}
  .opx .gb-body{position:absolute;inset:22% 4% 0;background:var(--box);border-radius:4px;box-shadow:inset 0 -18px 30px -18px var(--boxd),0 30px 40px -24px rgba(0,0,0,.45);overflow:hidden}
  .opx .gb-v{position:absolute;inset:0 auto 0 50%;width:16%;translate:-50%;background:var(--rib)}
  .opx .gb-tag{position:absolute;bottom:12%;inset-inline-start:8%;background:#fff;padding:4px 10px;border-radius:3px;font-family:var(--fd,serif);rotate:-6deg;box-shadow:0 2px 6px rgba(0,0,0,.15)}
  .opx .gb-lid{position:absolute;inset:10% 0 auto;height:16%;background:var(--box);border-radius:4px;box-shadow:0 6px 10px -4px var(--boxd);z-index:2;transition:transform .9s cubic-bezier(.4,0,.4,1) .3s,opacity .5s .8s}
  .opx .gb-bow{position:absolute;width:62%;left:19%;bottom:74%;transition:transform .5s}
  .opx .gb-glow{position:absolute;inset:-60% -40% 30%;background:radial-gradient(circle at 50% 70%,rgba(255,250,230,.95),transparent 55%);opacity:0;transition:opacity .8s .7s}
  .opx .gb-nm{position:absolute;top:20%;inset-inline:0;text-align:center;opacity:0;transform:translateY(20px);transition:1s 1.2s}
  .opx.go .gb{animation:gbOut 1s ease 1.7s forwards}
  .opx.go .gb-bow{transform:scale(.2) rotate(30deg)}
  .opx.go .gb-lid{transform:translate(30%,-220%) rotate(28deg);opacity:0}
  .opx.go .gb-glow{opacity:1}.opx.go .gb-nm{opacity:1;transform:none}
  @keyframes gbWiggle{0%,80%,100%{transform:rotate(0)}84%{transform:rotate(-3deg)}88%{transform:rotate(3deg)}92%{transform:rotate(-2deg)}}
  @keyframes gbOut{to{transform:translateY(40%) scale(.9);opacity:0}}

  /* 6 night sky */
  .opx .sk{position:absolute;inset:0;color:#fff}
  .opx .sk-stars i{position:absolute;width:var(--s);height:var(--s);border-radius:50%;background:#fff;animation:skTw var(--tw) ease-in-out var(--dl) infinite alternate}
  .opx .sk-cres{position:absolute;width:min(34cqmin,170px);aspect-ratio:1;top:12%;left:50%;translate:-50%;border-radius:50%;box-shadow:inset min(-8cqmin,-40px) 0 0 0 var(--mc);rotate:-25deg;filter:drop-shadow(0 0 18px var(--mc));transition:transform 1.4s cubic-bezier(.6,0,.3,1) .6s}
  .opx .sk-full{position:absolute;width:min(38cqmin,190px);aspect-ratio:1;left:50%;top:58%;translate:-50% -50%;border-radius:50%;background:radial-gradient(circle at 40% 38%,#fff,var(--mc) 60%,color-mix(in srgb,var(--mc) 80%,#000));box-shadow:0 0 60px 10px color-mix(in srgb,var(--mc) 60%,transparent);transition:top 1.6s cubic-bezier(.4,0,.2,1),transform 1.6s}
  .opx .sk-sea{position:absolute;inset:62% 0 0;background:linear-gradient(var(--sea),color-mix(in srgb,var(--sea) 60%,#000));overflow:hidden}
  .opx .sk-sea i{position:absolute;left:50%;top:0;width:min(30cqmin,150px);height:100%;translate:-50%;background:repeating-linear-gradient(180deg,var(--mc) 0 3px,transparent 3px 11px);-webkit-mask:linear-gradient(#000,transparent);mask:linear-gradient(#000,transparent);opacity:.7;animation:skShim 1.6s ease-in-out infinite alternate}
  .opx .sk-con{position:absolute;width:min(70cqmin,380px);left:50%;top:44%;translate:-50% -50%}
  .opx .sk-con path{stroke-dasharray:100;stroke-dashoffset:100;transition:stroke-dashoffset 1.4s .4s}
  .opx .sk-con circle{opacity:.35;transform-box:fill-box;transform-origin:center}
  .opx .sk-shoot{position:absolute;top:var(--y);right:-20%;width:120px;height:2px;background:linear-gradient(90deg,#fff,transparent);opacity:0;rotate:-20deg}
  .opx .sk-nm{position:absolute;inset-inline:0;bottom:20%;text-align:center;opacity:0;transform:translateY(14px);transition:1s 1s}
  .opx .sk-f .sk-nm{bottom:auto;top:22%}
  .opx .sk-flood{position:absolute;inset:0;opacity:0;transition:opacity .9s 1.7s}
  .opx.go .sk-con path{stroke-dashoffset:0}
  .opx.go .sk-con circle{opacity:1;animation:skPop .5s calc(.3s + var(--i) * .1s) both}
  .opx.go .sk-shoot{animation:skShoot .9s ease-out var(--dl) forwards}
  .opx.go .sk-nm{opacity:1;transform:none}
  .opx.go .sk-cres{transform:translateY(-30%) scale(.8)}
  .opx.go .sk-full{top:36%;transform:scale(1.25)}
  .opx.go .sk-flood{opacity:1}
  @keyframes skTw{to{opacity:.25}}
  @keyframes skShim{to{transform:scaleX(1.3)}}
  @keyframes skPop{0%{transform:scale(0)}60%{transform:scale(2.4)}100%{transform:scale(1)}}
  @keyframes skShoot{0%{opacity:0;transform:translateX(0)}20%{opacity:1}100%{opacity:0;transform:translateX(-140cqw) translateY(40cqh)}}

  /* 7 lantern */
  .opx .ln{position:absolute;inset:0}
  .opx .ln-hang{position:absolute;left:50%;top:0;width:min(30cqmin,150px);translate:-50%;transform-origin:50% 0;animation:lnSwing 3.4s ease-in-out infinite;display:flex;flex-direction:column;align-items:center}
  .opx .ln-chain{width:2px;height:16cqh}
  .opx .ln-l{width:100%;filter:drop-shadow(0 10px 20px rgba(0,0,0,.5))}
  .opx .ln-glass{opacity:.35;transition:opacity .5s .2s}
  .opx .ln-glow{position:absolute;width:min(40cqmin,200px);aspect-ratio:1;left:50%;top:calc(16cqh + min(16cqmin,80px));translate:-50% -50%;border-radius:50%;opacity:0;transition:opacity .5s .2s,transform 1.5s cubic-bezier(.5,0,.3,1) .7s}
  .opx .ln-nm{position:absolute;inset-inline:0;bottom:22%;text-align:center;opacity:0;transform:translateY(12px);transition:1s .6s;text-shadow:0 0 20px rgba(255,220,150,.6)}
  .opx.go .ln-glass{opacity:1;animation:lnFlick .15s steps(2) 3}
  .opx.go .ln-glow{opacity:1;transform:scale(9)}
  .opx.go .ln-nm{opacity:1;transform:none}
  .opx.go .ln-hang{animation:lnRise 1.6s cubic-bezier(.6,0,.3,1) .6s forwards}
  @keyframes lnSwing{0%,100%{rotate:-5deg}50%{rotate:5deg}}
  @keyframes lnFlick{50%{opacity:.5}}
  @keyframes lnRise{to{transform:translateY(-60%);opacity:0}}

  /* 8 sand */
  .opx .sd{position:absolute;inset:0;overflow:hidden}
  .opx .sd-sun{position:absolute;width:min(46cqmin,230px);aspect-ratio:1;left:50%;top:20%;translate:-50%;border-radius:50%}
  .opx .sd-nm{position:absolute;inset-inline:0;top:52%;text-align:center;opacity:.15;filter:blur(1px);transition:1s .7s}
  .opx .sd-du{position:absolute;left:-5%;width:110%;bottom:0;height:62%;transition:transform 1.1s cubic-bezier(.6,0,.3,1)}
  .opx .sd-du.d1{transition-delay:.25s}.opx .sd-du.d2{transition-delay:.12s}.opx .sd-du.d3{transition-delay:0s}
  .opx .sd-grains i{position:absolute;width:4px;height:4px;border-radius:50%;opacity:0;animation:sdG var(--t) ease-out var(--dl) forwards;animation-play-state:paused}
  .opx.go .sd-grains i{animation-play-state:running}
  .opx.go .sd-du{transform:translate(120%,10%) skewX(-20deg)}
  .opx.go .sd-nm{opacity:1;filter:none;transform:translateY(-6%)}
  @keyframes sdG{0%{opacity:0;transform:none}15%{opacity:1}100%{opacity:0;transform:translate(var(--dx),var(--dy))}}

  /* 9 seashell */
  .opx .ss{position:absolute;inset:0;display:grid;place-items:center}
  .opx .ss-waves{position:absolute;inset:auto 0 0;height:24%}
  .opx .ss-waves i{position:absolute;inset:0;background:radial-gradient(ellipse 30px 16px at 50% 0,transparent 96%,var(--w1)) 0 0/60px 100%;animation:ssWave 4s linear infinite;opacity:.7}
  .opx .ss-waves i+i{background:radial-gradient(ellipse 30px 16px at 50% 0,transparent 96%,var(--w2)) 30px 12px/60px 100%;animation-duration:6s;animation-direction:reverse}
  .opx .ss-box{position:relative;width:min(64cqmin,320px);aspect-ratio:1.2;perspective:900px}
  .opx .ss-bot{position:absolute;left:0;width:100%;top:50%}
  .opx .ss-top{position:absolute;left:0;width:100%;bottom:44%;transform-origin:6% 100%;transition:transform 1.2s cubic-bezier(.5,0,.3,1.3) .2s;filter:drop-shadow(0 -4px 8px rgba(0,0,0,.15))}
  .opx .ss-pearl{position:absolute;left:50%;top:50%;width:26%;aspect-ratio:1;translate:-50% -50%;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,var(--pc) 45%,color-mix(in srgb,var(--pc) 70%,#9aa));box-shadow:0 0 0 rgba(255,255,255,0);display:grid;place-items:center;font-family:var(--fd,serif);transition:box-shadow 1s .8s,transform 1s 1.4s}
  .opx .ss-pearl span{opacity:0;transition:opacity .6s 1s}
  .opx .ss-nm{position:absolute;inset-inline:0;top:18%;text-align:center;opacity:0;transition:1s 1.1s}
  .opx.go .ss-top{transform:rotate(-38deg) translate(-6%,-14%)}
  .opx.go .ss-pearl{box-shadow:0 0 60px 26px rgba(255,255,255,.8);transform:scale(1.6)}
  .opx.go .ss-pearl span{opacity:1}.opx.go .ss-nm{opacity:1}
  @keyframes ssWave{to{background-position:60px 0}}

  /* 10 leaves */
  .opx .lv{position:absolute;inset:0;display:grid;place-items:center}
  .opx .lv-card{width:min(70cqw,340px);aspect-ratio:.75;display:grid;place-content:center;text-align:center;gap:8px;outline:1.5px solid;outline-offset:-10px;box-shadow:0 30px 50px -24px rgba(0,0,0,.4);transition:transform 1s 1.3s,opacity 1s 1.3s}
  .opx .lv-card small{letter-spacing:.2em;opacity:.7}
  .opx .lv-pile{position:absolute;inset:0}
  .opx .lv-pile i{position:absolute;translate:-50% -50%;filter:drop-shadow(0 3px 3px rgba(0,0,0,.25))}
  .opx .lv-pile i svg{width:100%;height:100%;display:block}
  .opx:not(.go) .lv-pile{animation:lvRustle 3s ease-in-out infinite}
  .opx.go .lv-pile i{animation:lvGo var(--t) cubic-bezier(.4,0,.6,1) var(--dl) forwards}
  .opx.go .lv-card{transform:scale(1.15);opacity:0}
  @keyframes lvRustle{50%{transform:translateX(3px) rotate(.4deg)}}
  @keyframes lvGo{to{transform:translate(var(--dx),var(--dy)) rotate(var(--r));opacity:0}}

  /* 11 scroll */
  .opx .sr{position:relative;width:min(72cqw,360px);height:min(78cqh,560px);display:flex;justify-content:center}
  .opx .sr-paper{position:absolute;top:10px;inset-inline:6%;height:0;background:linear-gradient(90deg,rgba(0,0,0,.06),transparent 8%,transparent 92%,rgba(0,0,0,.06)),var(--parch);overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:10px;transition:height 1.4s cubic-bezier(.5,0,.3,1) .6s;box-shadow:0 20px 40px -20px rgba(0,0,0,.4)}
  .opx .sr-paper p{margin:0;opacity:.7;letter-spacing:.2em}
  .opx .sr-fl{width:44%;rotate:170deg}
  .opx .sr-rod{position:absolute;left:0;right:0;height:22px;border-radius:11px;background:linear-gradient(180deg,color-mix(in srgb,var(--rod) 70%,#fff),var(--rod) 50%,color-mix(in srgb,var(--rod) 60%,#000));box-shadow:0 6px 10px rgba(0,0,0,.3)}
  .opx .sr-rod:before,.opx .sr-rod:after{content:'';position:absolute;top:-5px;width:20px;height:32px;border-radius:50%;background:var(--rod)}
  .opx .sr-rod:before{left:-8px}.opx .sr-rod:after{right:-8px}
  .opx .sr-t{top:0;z-index:2}.opx .sr-b{top:24px;z-index:2;transition:top 1.4s cubic-bezier(.5,0,.3,1) .6s}
  .opx .sr-tie{position:absolute;top:-6px;left:50%;translate:-50%;width:40px;height:60px;z-index:3;transition:opacity .4s .3s,transform .6s .1s}
  .opx .sr-tie>i{position:absolute;left:50%;top:0;width:10px;height:100%;translate:-50%;background:var(--rib)}
  .opx .sr-tie .seal{left:50%;top:50%;translate:-50% -50%;width:min(16cqmin,70px)}
  .opx.go .sr-tie{transform:translateY(30px)}.opx.go .sr-tie>i{opacity:0;transition:.3s}
  .opx.go .sr-paper{height:calc(100% - 20px)}
  .opx.go .sr-b{top:calc(100% - 22px)}
  .opx.go .sr{animation:srOut .8s ease 2s forwards}
  @keyframes srOut{to{transform:scale(1.5);opacity:0}}

  /* 12 book */
  .opx .bk{position:relative;width:min(62cqw,300px);aspect-ratio:.72;perspective:1600px;animation:bkIdle 4s ease-in-out infinite}
  .opx .bk-page,.opx .bk-leaf{position:absolute;inset:2% 2% 2% 0;background:var(--pg);border-radius:2px 6px 6px 2px;box-shadow:inset 8px 0 14px -8px rgba(0,0,0,.25)}
  .opx .bk-page{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:8px;color:var(--ink);box-shadow:inset 8px 0 14px -8px rgba(0,0,0,.25),0 30px 50px -24px rgba(0,0,0,.45)}
  .opx .bk-page img{width:46%}.opx .bk-page small{opacity:.7;letter-spacing:.2em}
  .opx .bk-leaf{transform-origin:100% 50%;transition:transform 1s cubic-bezier(.5,0,.3,1)}
  .opx .bk-leaf.l1{transition-delay:1.05s}.opx .bk-leaf.l2{transition-delay:1.25s}
  .opx .bk-cover{position:absolute;inset:0;transform-origin:100% 50%;transform-style:preserve-3d;transition:transform 1.2s cubic-bezier(.5,0,.3,1) .2s;z-index:3}
  .opx .bk-front,.opx .bk-inside{position:absolute;inset:0;border-radius:4px 8px 8px 4px;backface-visibility:hidden}
  .opx .bk-front{background:radial-gradient(circle at 30% 20%,rgba(255,255,255,.12),transparent 60%),var(--cloth);box-shadow:inset -10px 0 12px -8px rgba(0,0,0,.5),0 30px 50px -24px rgba(0,0,0,.5);display:grid;place-items:center}
  .opx .bk-frame{width:76%;height:82%;border:2px solid var(--gold);outline:1px solid var(--gold);outline-offset:5px;display:grid;place-content:center;text-align:center;gap:12px;color:var(--gold)}
  .opx .bk-frame span{font-family:var(--fd,serif);font-size:min(10cqmin,46px)}.opx .bk-frame small{letter-spacing:.15em}
  .opx .bk-inside{transform:rotateY(180deg);background:var(--pg)}
  .opx.go .bk{animation:bkOut 1s cubic-bezier(.6,0,.4,1) 1.7s forwards}
  .opx.go .bk-cover{transform:rotateY(165deg)}
  .opx.go .bk-leaf{transform:rotateY(160deg)}
  @keyframes bkIdle{50%{transform:translateY(-8px) rotate(1deg)}}
  @keyframes bkOut{to{transform:scale(2.6);opacity:0}}

  /* 13 tri-fold */
  .opx .tf{position:relative;width:min(46cqw,240px);aspect-ratio:.62;perspective:1600px;animation:bkIdle 4s ease-in-out infinite}
  .opx .tf-mid{position:absolute;inset:0;background:var(--paper);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;text-align:center;box-shadow:0 30px 50px -24px rgba(0,0,0,.45)}
  .opx .tf-mid img{width:62%;rotate:160deg}.opx .tf-mid small{opacity:.7;letter-spacing:.2em}
  .opx .tf-p{position:absolute;top:0;bottom:0;width:50%;transform-style:preserve-3d;transition:transform 1.2s cubic-bezier(.5,0,.3,1) .5s}
  .opx .tf-l{left:0;transform-origin:0 50%}.opx .tf-r{right:0;transform-origin:100% 50%}
  .opx .tf-o,.opx .tf-i{position:absolute;inset:0;backface-visibility:hidden}
  .opx .tf-i{transform:rotateY(180deg);background:var(--paper);box-shadow:inset 0 0 20px rgba(0,0,0,.06)}
  .opx .tf-l .tf-o{box-shadow:inset -6px 0 10px -6px rgba(0,0,0,.25)}.opx .tf-r .tf-o{box-shadow:inset 6px 0 10px -6px rgba(0,0,0,.25)}
  .opx .tf-seal{left:50%;top:50%;translate:-50% -50%}
  .opx.go .tf-l{transform:rotateY(-170deg)}.opx.go .tf-r{transform:rotateY(170deg)}
  .opx.go .tf{animation:bkOut 1s cubic-bezier(.6,0,.4,1) 1.7s forwards}

  /* 14 ribbon */
  .opx .rb{position:absolute;inset:0;overflow:hidden}
  .opx .rb-in{position:absolute;inset:0;display:grid;place-content:center;text-align:center}
  .opx .rb-w{position:absolute;top:0;bottom:0;width:50.5%;background:repeating-linear-gradient(45deg,var(--wpat) 0 2px,transparent 2px 22px),repeating-linear-gradient(-45deg,var(--wpat) 0 2px,transparent 2px 22px),var(--wrap);transition:transform 1.2s cubic-bezier(.7,0,.3,1) .8s;box-shadow:0 0 30px rgba(0,0,0,.15)}
  .opx .rb-wl{left:0}.opx .rb-wr{right:0}
  .opx .rb-h,.opx .rb-v{position:absolute;background:linear-gradient(var(--ribd),var(--rib) 30%,var(--ribl) 50%,var(--rib) 70%,var(--ribd));z-index:2;transition:transform .9s cubic-bezier(.6,0,.3,1) .35s}
  .opx .rb-h{left:0;right:0;top:50%;height:min(9cqmin,46px);translate:0 -50%}
  .opx .rb-v{top:0;bottom:0;left:50%;width:min(9cqmin,46px);translate:-50%;background:linear-gradient(90deg,var(--ribd),var(--rib) 30%,var(--ribl) 50%,var(--rib) 70%,var(--ribd))}
  .opx .rb-bow{position:absolute;left:50%;top:50%;width:min(56cqmin,280px);translate:-50% -46%;z-index:3;filter:drop-shadow(0 8px 10px rgba(0,0,0,.3));animation:rbIdle 2.6s ease-in-out infinite;overflow:visible}
  .opx .rb-bow path,.opx .rb-bow ellipse{transform-box:fill-box;transition:transform .6s cubic-bezier(.5,0,.3,1),opacity .5s .2s}
  .opx .rb-bow .lp1{transform-origin:100% 80%}.opx .rb-bow .lp2{transform-origin:0 80%}
  .opx.go .rb-bow{animation:none}
  .opx.go .rb-bow .lp1{transform:rotate(-40deg) scale(.3);opacity:0}.opx.go .rb-bow .lp2{transform:rotate(40deg) scale(.3);opacity:0}
  .opx.go .rb-bow .t1,.opx.go .rb-bow .t2,.opx.go .rb-bow ellipse,.opx.go .rb-bow path:not([class]){opacity:0}
  .opx.go .rb-h{transform:scaleX(0)}.opx.go .rb-v{transform:scaleY(0)}
  .opx.go .rb-wl{transform:translateX(-102%)}.opx.go .rb-wr{transform:translateX(102%)}
  @keyframes rbIdle{50%{transform:scale(1.04) rotate(-2deg)}}

  /* 15 velvet curtain */
  .opx .vt{position:absolute;inset:0;overflow:hidden}
  .opx .vt-stage{position:absolute;inset:0;display:grid;place-content:center;text-align:center;color:#fff}
  .opx .vt-stage .nm{opacity:0;transform:scale(.9);transition:1.2s .9s;text-shadow:0 2px 20px rgba(0,0,0,.4)}
  .opx .vt-spot{position:absolute;left:50%;top:-10%;width:70%;height:120%;translate:-50%;background:linear-gradient(180deg,rgba(255,245,220,.5),transparent 80%);clip-path:polygon(40% 0,60% 0,100% 100%,0 100%);opacity:0;transition:opacity 1s .7s}
  .opx .vt-c{position:absolute;top:0;bottom:0;width:51%;background:var(--folds);box-shadow:inset 0 -60px 80px -40px rgba(0,0,0,.6);transition:transform 1.6s cubic-bezier(.6,0,.2,1) .2s}
  .opx .vt-l{left:0;transform-origin:0 0}.opx .vt-r{right:0;transform-origin:100% 0}
  .opx .vt-tassel{position:absolute;top:58%;width:16px;height:60px;background:linear-gradient(var(--gold),color-mix(in srgb,var(--gold) 60%,#000));border-radius:40% 40% 6px 6px;opacity:0;transition:opacity .4s 1.2s}
  .opx .vt-l .vt-tassel{right:22%}.opx .vt-r .vt-tassel{left:22%}
  .opx .vt-val{position:absolute;inset:0 0 auto;height:13%;background:var(--folds);background-size:40% 100%;-webkit-mask:radial-gradient(circle at 50% 100%,transparent 18px,#000 19px) 0 0/48px 100%;mask:radial-gradient(circle at 50% 100%,transparent 18px,#000 19px) 0 0/48px 100%;border-bottom:3px solid var(--gold);box-shadow:0 6px 12px rgba(0,0,0,.4);transition:transform 1s .9s;z-index:2}
  .opx:not(.go) .vt-c{animation:vtSway 5s ease-in-out infinite}
  .opx.go .vt-l{transform:scaleX(.18) skewY(4deg)}.opx.go .vt-r{transform:scaleX(.18) skewY(-4deg)}
  .opx.go .vt-tassel{opacity:1}.opx.go .vt-spot{opacity:1}.opx.go .vt-stage .nm{opacity:1;transform:none}
  .opx.go .vt-val{transform:translateY(-100%)}
  @keyframes vtSway{50%{transform:skewX(.6deg)}}

  @media (prefers-reduced-motion:reduce){.opx *,.opx{animation:none!important;transition-duration:.01s!important;transition-delay:0s!important}}
  `;
  let cssDone = false;
  function ensureCss() { if (cssDone) return; cssDone = true; const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); }

  // build into overlay d; returns wait in ms; wires the "open" hook
  function build(type, d, p, o, to, hint) {
    ensureCss();
    const v = (o.tpl && o.tpl.opv && o.tpl.opv.for === type && o.tpl.opv) || {};
    const in3d = window.WaadOpen3D ? window.WaadOpen3D.build(type, d, p, o, to, hint, v) : 0; // real 3D where the device can show it (open3d.js)
    if (in3d) { d.classList.add('opx'); return in3d; }
    if (!SC[type]) return 0;
    const sc = SC[type](p, o, v);
    d.classList.add('opx');
    d.innerHTML = `${to}${sc.html}${hint.replace('اضغطوا لفتح الدعوة', v.hint || 'اضغطوا لفتح الدعوة')}`;
    if (sc.after) sc.after(d, p, o, false);
    d._onOpen = () => { if (sc.burst) burst(d, sc.burst[0], p, sc.burst[1], sc.burst[2]); };
    return sc.wait;
  }
  window.WaadOpen = { has: t => !!SC[t] || !!(window.WaadOpen3D && window.WaadOpen3D.has(t)), build, types: Object.keys(SC) };
})();

;
/* Waad invitation body themes (v0.7). Each opening scene has a matching body style, so the whole
   invitation changes with it: headings, cards, countdown, programme, buttons, dividers and backgrounds.
   Applied as .th-<name> on .wi; works on both layouts (classic .card / luxe .lx-card). Colours come from the
   template's CSS variables (--ac accent, --ink, --card, --bg, --soft, --mu, --fd display font). */
(function () {
  'use strict';
  const BY_OPENING = { env2: 'letter', postcard: 'travel', gates: 'palace', bloom: 'garden', giftbox: 'giftwrap', sky: 'celestial', lantern: 'lantern', sand: 'dunes', shell: 'coastal', leaves: 'kraft', scroll: 'parchment', book: 'storybook', trifold: 'folded', ribbon: 'satin', velvet: 'theatre' };
  const NAMES = { letter: 'ورق رسائل وأختام', travel: 'دفتر رحلات وطوابع', palace: 'أقواس القصر', garden: 'حديقة وبتلات', giftwrap: 'أشرطة وهدايا', celestial: 'سماء ونجوم', lantern: 'ليالي الفوانيس', dunes: 'كثبان ذهبية', coastal: 'أمواج ولآلئ', kraft: 'ورق كرافت ودبابيس', parchment: 'رقّ ومخطوطات', storybook: 'فصول كتاب', folded: 'بطاقات مطويّة', satin: 'ساتان ولمعة', theatre: 'تذاكر ومسرح' };
  const svg = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
  // masks (shape only; colour comes from background-color so it follows the template)
  const M = {
    seal: svg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><path d="M20 2c5 0 7 3 11 4s6 5 6 10-2 7-1 11-3 8-8 9-6 2-10 2-6-3-10-4-5-5-6-9 1-7 0-11 3-8 8-9 5-3 10-3z"/></svg>'),
    leaf: svg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 24"><path d="M60 12C45 2 25 2 4 12C25 22 45 22 60 12Z M60 12C75 2 95 2 116 12C95 22 75 22 60 12Z"/><circle cx="60" cy="12" r="4"/></svg>'),
    wave: svg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 20" preserveAspectRatio="none"><path d="M0 10Q15 0 30 10T60 10T90 10T120 10V20H0Z"/></svg>'),
    dune: svg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 40" preserveAspectRatio="none"><path d="M0 30C80 4 150 10 220 26S340 34 400 14V40H0Z"/></svg>'),
    star8: svg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><path d="M20 0l5 9 10-3-3 10 8 4-8 4 3 10-10-3-5 9-5-9-10 3 3-10-8-4 8-4-3-10 10 3z"/></svg>'),
    lantern: svg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 50"><path d="M15 0l4 6h-8z M8 6h14l3 6H5z M5 12h20l3 22-13 10L2 34z M11 44h8l-2 6h-4z"/></svg>'),
    crescent: svg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><path d="M26 4A17 17 0 1 0 36 30 14 14 0 1 1 26 4z"/></svg>'),
    bow: svg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 40"><path d="M40 20C28 2 4 2 6 16S30 28 40 20ZM40 20C52 2 76 2 74 16S50 28 40 20Z M36 22L24 40h7l3 -6 6 -12z M44 22L56 40h-7l-3-6-6-12z"/><circle cx="40" cy="20" r="6"/></svg>'),
    shell: svg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 34"><path d="M20 34L2 16A18 18 0 0 1 38 16Z"/></svg>'),
    pin: svg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><circle cx="10" cy="10" r="8"/></svg>'),
    flourish: svg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 20"><path d="M80 10c-10-8-20-8-30 0s-26 6-46 0c20 2 34-2 46-6s24 0 30 6zM80 10c10-8 20-8 30 0s26 6 46 0c-20 2-34-2-46-6s-24 0-30 6z"/><circle cx="80" cy="10" r="3"/></svg>')
  };
  // T(name, S, C) : S = theme scope selector, C = any card, H = section heading
  const css = (n, f) => { const S = `.wi.wi.th-${n}`; return f(S, `${S} .card,${S} .lx-card`, `${S} h2`, `${S} .cd>div`, `${S} .tl li,${S} .lx-tl li`); };
  const T = {
    // 1 stationery: laid paper, deckled cards with a wax seal, envelope-shaped countdown
    letter: css('letter', (S, C, H, CD) => `
      ${S}{background:repeating-linear-gradient(0deg,color-mix(in srgb,var(--ac) 6%,transparent) 0 1px,transparent 1px 7px),var(--bg)}
      ${C}{border-radius:4px!important;border:0!important;box-shadow:0 14px 30px -20px rgba(0,0,0,.4),0 0 0 1px color-mix(in srgb,var(--ink) 8%,transparent)!important;outline:1px dashed color-mix(in srgb,var(--ac) 55%,transparent);outline-offset:-9px;padding-top:44px!important}
      ${C}{position:relative}
      ${S} .card::before,${S} .lx-card::after{content:'';position:absolute;top:-14px;left:50%;width:34px;height:34px;translate:-50%;background:radial-gradient(circle at 35% 30%,color-mix(in srgb,var(--ac) 50%,#fff),var(--ac) 55%,color-mix(in srgb,var(--ac) 60%,#000));-webkit-mask:${M.seal} center/contain no-repeat;mask:${M.seal} center/contain no-repeat;z-index:2}
      ${S} .lx-card{overflow:visible}
      ${H}{position:relative;padding-bottom:16px}
      ${H}::after{content:'';position:absolute;bottom:0;left:50%;width:120px;height:12px;translate:-50%;background:var(--ac);-webkit-mask:${M.flourish} center/contain no-repeat;mask:${M.flourish} center/contain no-repeat;opacity:.8}
      ${CD}{background:linear-gradient(160deg,transparent 48%,color-mix(in srgb,var(--ac) 22%,transparent) 49% 51%,transparent 52%) top/100% 50% no-repeat,linear-gradient(200deg,transparent 48%,color-mix(in srgb,var(--ac) 22%,transparent) 49% 51%,transparent 52%) top/100% 50% no-repeat,var(--card)!important;border-radius:3px!important;box-shadow:0 8px 18px -12px rgba(0,0,0,.4)!important;padding:20px 8px 12px!important}
      ${S} .b{border-radius:4px;letter-spacing:.04em}`),
    // 2 travel journal: postcards with stamps and airmail edges, luggage-tag countdown
    travel: css('travel', (S, C, H, CD) => `
      ${S}{background:linear-gradient(color-mix(in srgb,var(--ink) 5%,transparent) 1px,transparent 1px) 0 0/34px 34px,linear-gradient(90deg,color-mix(in srgb,var(--ink) 5%,transparent) 1px,transparent 1px) 0 0/34px 34px,var(--bg)}
      ${C}{border-radius:2px!important;border:8px solid transparent!important;border-image:repeating-linear-gradient(45deg,var(--ac) 0 10px,var(--card) 10px 20px,color-mix(in srgb,var(--ink) 70%,#2a4d8a) 20px 30px,var(--card) 30px 40px) 8!important;box-shadow:0 18px 30px -18px rgba(0,0,0,.45)!important;position:relative}
      ${S} section:nth-of-type(odd) .card,${S} section:nth-of-type(odd) .lx-card{rotate:-1.2deg}
      ${S} section:nth-of-type(even) .card,${S} section:nth-of-type(even) .lx-card{rotate:1deg}
      ${S} .card::after,${S} .lx-card::before{content:'';position:absolute;top:10px;inset-inline-end:10px;width:38px;height:46px;background:radial-gradient(circle at 50% 40%,color-mix(in srgb,var(--ac) 40%,#fff),var(--ac));-webkit-mask:radial-gradient(circle 2.6px at 2.6px 2.6px,transparent 98%,#000) -2.6px -2.6px/7px 7px;mask:radial-gradient(circle 2.6px at 2.6px 2.6px,transparent 98%,#000) -2.6px -2.6px/7px 7px;rotate:4deg;opacity:.9}
      ${H}{display:inline-block;position:relative;padding:14px 26px}
      ${H}::before{content:'';position:absolute;inset:0;border:2px dashed color-mix(in srgb,var(--ac) 60%,transparent);border-radius:50%;rotate:-6deg}
      ${CD}{border-radius:10px 10px 10px 10px!important;position:relative;padding-top:26px!important;background:var(--card)!important;border:1.5px solid color-mix(in srgb,var(--ac) 50%,transparent)}
      ${CD}::before{content:'';position:absolute;top:8px;left:50%;width:10px;height:10px;translate:-50%;border-radius:50%;background:var(--bg);box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--ac) 60%,transparent)}
      ${S} .b{border-radius:3px;border-style:dashed}`),
    // 3 palace: arched cards with double gold rules, star lattice background, arched countdown windows
    palace: css('palace', (S, C, H, CD) => `
      ${S}{background:conic-gradient(from 45deg at 50% 50%,color-mix(in srgb,var(--ac) 7%,transparent) 0 25%,transparent 0 50%,color-mix(in srgb,var(--ac) 7%,transparent) 0 75%,transparent 0) 0 0/44px 44px,var(--bg)}
      ${C}{border-radius:200px 200px 10px 10px!important;border:1.5px solid var(--ac)!important;outline:1px solid color-mix(in srgb,var(--ac) 60%,transparent);outline-offset:5px;padding-top:70px!important;position:relative;margin-top:40px!important}
      ${S} .card::before,${S} .lx-card::after{content:'';position:absolute;top:22px;left:50%;width:26px;height:26px;translate:-50%;background:var(--ac);-webkit-mask:${M.star8} center/contain no-repeat;mask:${M.star8} center/contain no-repeat}
      ${H}{display:flex;align-items:center;justify-content:center;gap:14px}
      ${H}::before,${H}::after{content:'';flex:0 0 46px;height:12px;background:var(--ac);-webkit-mask:${M.star8} center/12px no-repeat,linear-gradient(#000,#000) center/100% 1px no-repeat;mask:${M.star8} center/12px no-repeat,linear-gradient(#000,#000) center/100% 1px no-repeat}
      ${CD}{border-radius:60px 60px 6px 6px!important;border:1.5px solid var(--ac);padding-top:26px!important;background:var(--card)!important}
      ${S} .b{border-radius:30px 30px 6px 6px}`),
    // 4 garden: organic petal cards, leaf dividers, flower-like countdown
    garden: css('garden', (S, C, H, CD) => `
      ${S}{background:radial-gradient(circle at 20% 10%,color-mix(in srgb,var(--ac) 10%,transparent),transparent 40%),radial-gradient(circle at 90% 60%,color-mix(in srgb,var(--ac) 9%,transparent),transparent 40%),var(--bg)}
      ${C}{border-radius:46px 12px 46px 12px!important;border:0!important;background:linear-gradient(160deg,var(--card),color-mix(in srgb,var(--ac) 8%,var(--card)))!important;box-shadow:0 20px 40px -26px color-mix(in srgb,var(--ac) 70%,#000)!important}
      ${H}{position:relative;padding-top:30px}
      ${H}::before{content:'';position:absolute;top:0;left:50%;width:110px;height:22px;translate:-50%;background:color-mix(in srgb,var(--ac) 70%,#4a6b3a);-webkit-mask:${M.leaf} center/contain no-repeat;mask:${M.leaf} center/contain no-repeat}
      ${CD}{border-radius:50%!important;aspect-ratio:1;display:grid!important;place-content:center;min-width:74px;background:var(--card)!important;box-shadow:0 0 0 6px color-mix(in srgb,var(--ac) 14%,transparent),0 0 0 12px color-mix(in srgb,var(--ac) 7%,transparent)!important}
      ${S} .b{border-radius:22px 6px 22px 6px}`),
    // 5 gift wrap: ribbon banner headings, cards with a corner ribbon and bow, gift-box countdown
    giftwrap: css('giftwrap', (S, C, H, CD) => `
      ${S}{background:radial-gradient(circle,color-mix(in srgb,var(--ac) 14%,transparent) 2px,transparent 2.5px) 0 0/26px 26px,var(--bg)}
      ${C}{position:relative;overflow:hidden;border-radius:14px!important;border:0!important;padding-top:44px!important;box-shadow:0 18px 34px -22px rgba(0,0,0,.4)!important}
      ${S} .card::before,${S} .lx-card::after{content:'';position:absolute;top:8px;inset-inline-end:-30px;width:100px;height:12px;background:linear-gradient(var(--ac),color-mix(in srgb,var(--ac) 70%,#fff),var(--ac));rotate:45deg;box-shadow:0 2px 6px rgba(0,0,0,.2)}
      ${S} .lx-card{overflow:hidden}
      ${H}{display:inline-block;position:relative;background:var(--ac);color:var(--onbtn,#fff)!important;padding:8px 34px;clip-path:polygon(0 0,100% 0,94% 50%,100% 100%,0 100%,6% 50%);font-size:clamp(22px,7cqi,30px)!important}
      ${CD}{border-radius:6px!important;background:linear-gradient(90deg,transparent 44%,var(--ac) 44% 56%,transparent 56%) top/100% 16px no-repeat,linear-gradient(var(--ac),var(--ac)) 0 16px/100% 3px no-repeat,color-mix(in srgb,var(--ac) 10%,var(--card))!important;padding-top:26px!important;color:var(--ink)}
      ${CD} b,${CD}{text-shadow:0 0 6px var(--card),0 0 2px var(--card)}
      ${S} .b{border-radius:99px;border-width:2px}`),
    // 6 celestial: star field, glass cards, glowing headings, moon-disc countdown
    celestial: css('celestial', (S, C, H, CD) => `
      ${S}{background:radial-gradient(1px 1px at 10% 20%,#fff,transparent),radial-gradient(1px 1px at 70% 30%,#fff,transparent),radial-gradient(1.5px 1.5px at 40% 70%,#fff,transparent),radial-gradient(1px 1px at 85% 80%,#fff,transparent),radial-gradient(1px 1px at 25% 90%,#fff,transparent) 0 0/240px 240px,radial-gradient(ellipse at 50% 0,color-mix(in srgb,var(--ac) 18%,var(--bg)),var(--bg) 60%)}
      ${C}{background:color-mix(in srgb,var(--card) 55%,transparent)!important;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);border:1px solid color-mix(in srgb,var(--ac) 40%,transparent)!important;border-radius:22px!important;box-shadow:0 0 40px -10px color-mix(in srgb,var(--ac) 40%,transparent)!important}
      ${H}{text-shadow:0 0 18px color-mix(in srgb,var(--ac) 70%,transparent);position:relative;padding-top:34px}
      ${H}::before{content:'';position:absolute;top:0;left:50%;width:26px;height:26px;translate:-50%;background:var(--ac);-webkit-mask:${M.crescent} center/contain no-repeat;mask:${M.crescent} center/contain no-repeat;filter:drop-shadow(0 0 6px var(--ac))}
      ${CD}{border-radius:50%!important;aspect-ratio:1;display:grid!important;place-content:center;min-width:74px;background:radial-gradient(circle at 35% 30%,color-mix(in srgb,var(--ac) 35%,var(--card)),var(--card) 70%)!important;box-shadow:0 0 24px -4px color-mix(in srgb,var(--ac) 60%,transparent)!important}
      ${S} .b{box-shadow:0 0 16px -4px var(--ac)}`),
    // 7 lantern nights: warm glows, window-arched cards, lantern above headings
    lantern: css('lantern', (S, C, H, CD) => `
      ${S}{background:radial-gradient(circle at 15% 12%,color-mix(in srgb,var(--ac) 22%,transparent),transparent 30%),radial-gradient(circle at 85% 45%,color-mix(in srgb,var(--ac) 16%,transparent),transparent 30%),radial-gradient(circle at 30% 85%,color-mix(in srgb,var(--ac) 14%,transparent),transparent 30%),var(--bg)}
      ${C}{border-radius:120px 120px 16px 16px / 70px 70px 16px 16px!important;border:2px solid color-mix(in srgb,var(--ac) 70%,transparent)!important;box-shadow:inset 0 0 40px -10px color-mix(in srgb,var(--ac) 50%,transparent),0 20px 40px -24px rgba(0,0,0,.6)!important;padding-top:54px!important}
      ${H}{position:relative;padding-top:58px}
      ${H}::before{content:'';position:absolute;top:0;left:50%;width:26px;height:46px;translate:-50%;background:linear-gradient(var(--ac),color-mix(in srgb,var(--ac) 60%,#ffd27a));-webkit-mask:${M.lantern} center/contain no-repeat;mask:${M.lantern} center/contain no-repeat;filter:drop-shadow(0 0 10px var(--ac));animation:thSwing 3s ease-in-out infinite;transform-origin:50% 0}
      ${CD}{clip-path:polygon(50% 0,100% 18%,100% 82%,50% 100%,0 82%,0 18%);border-radius:0!important;padding:22px 8px!important;background:linear-gradient(color-mix(in srgb,var(--ac) 25%,var(--card)),var(--card))!important}
      ${S} .b{border-radius:30px 30px 8px 8px}`),
    // 8 dunes: sand gradients, dune dividers between sections, sun-disc countdown
    dunes: css('dunes', (S, C, H, CD) => `
      ${S}{background:linear-gradient(180deg,var(--bg),color-mix(in srgb,var(--ac) 12%,var(--bg)))}
      ${S} section{position:relative}
      ${S} section+section::before{content:'';position:absolute;top:-1px;left:0;right:0;height:28px;background:color-mix(in srgb,var(--ac) 18%,var(--bg));-webkit-mask:${M.dune} 0 0/100% 100%;mask:${M.dune} 0 0/100% 100%;rotate:180deg}
      ${C}{border-radius:30px!important;border:0!important;background:linear-gradient(180deg,var(--card),color-mix(in srgb,var(--ac) 10%,var(--card)))!important;box-shadow:0 24px 40px -28px color-mix(in srgb,var(--ac) 80%,#000)!important}
      ${H}{position:relative;z-index:0}
      ${H}::before{content:'';position:absolute;z-index:-1;left:50%;top:50%;width:70px;height:70px;translate:-50% -50%;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--ac) 35%,transparent),transparent 70%)}
      ${CD}{border-radius:50%!important;aspect-ratio:1;display:grid!important;place-content:center;min-width:74px;background:radial-gradient(circle at 50% 40%,color-mix(in srgb,var(--ac) 30%,#fff6dc),var(--card) 75%)!important;box-shadow:none!important}
      ${S} .b{border-radius:99px 99px 99px 0}`),
    // 9 coastal: wave dividers, pebble cards, pearl countdown
    coastal: css('coastal', (S, C, H, CD) => `
      ${S}{background:linear-gradient(180deg,color-mix(in srgb,var(--ac) 8%,var(--bg)),var(--bg) 30%)}
      ${S} section{position:relative}
      ${S} section+section::before{content:'';position:absolute;top:-6px;left:0;right:0;height:14px;background:color-mix(in srgb,var(--ac) 30%,transparent);-webkit-mask:${M.wave} 0 0/60px 100% repeat-x;mask:${M.wave} 0 0/60px 100% repeat-x}
      ${C}{border-radius:60px 18px 60px 18px!important;border:0!important;background:linear-gradient(135deg,var(--card),color-mix(in srgb,var(--ac) 10%,var(--card)))!important}
      ${H}{position:relative;padding-top:34px}
      ${H}::before{content:'';position:absolute;top:0;left:50%;width:32px;height:26px;translate:-50%;background:var(--ac);-webkit-mask:${M.shell} center/contain no-repeat;mask:${M.shell} center/contain no-repeat}
      ${CD}{border-radius:50%!important;aspect-ratio:1;display:grid!important;place-content:center;min-width:74px;background:radial-gradient(circle at 32% 28%,#fff,color-mix(in srgb,var(--ac) 14%,#fff) 45%,color-mix(in srgb,var(--ac) 30%,var(--card)))!important}
      ${S} .b{border-radius:99px}`),
    // 10 kraft: brown paper texture, stitched borders, washi tape and pins
    kraft: css('kraft', (S, C, H, CD) => `
      ${S}{background:repeating-radial-gradient(circle at 30% 30%,color-mix(in srgb,var(--ac) 5%,transparent) 0 1px,transparent 1px 4px),color-mix(in srgb,var(--ac) 10%,var(--bg))}
      ${C}{border-radius:6px!important;border:0!important;outline:2px dashed color-mix(in srgb,var(--ac) 50%,transparent);outline-offset:-10px;position:relative;box-shadow:2px 4px 0 color-mix(in srgb,var(--ac) 25%,transparent)!important}
      ${S} .card::before,${S} .lx-card::after{content:'';position:absolute;top:-12px;left:50%;width:90px;height:24px;translate:-50%;rotate:-3deg;background:repeating-linear-gradient(90deg,color-mix(in srgb,var(--ac) 45%,transparent) 0 8px,color-mix(in srgb,var(--ac) 30%,transparent) 8px 16px);opacity:.85}
      ${S} .lx-card{overflow:visible}
      ${H}{display:inline-block;padding:0 10px;background:linear-gradient(transparent 62%,color-mix(in srgb,var(--ac) 25%,transparent) 62% 90%,transparent 90%)}
      ${CD}{border-radius:4px!important;border:2px dashed color-mix(in srgb,var(--ac) 50%,transparent);box-shadow:none!important;position:relative}
      ${CD}::before{content:'';position:absolute;top:-6px;left:50%;width:12px;height:12px;translate:-50%;border-radius:50%;background:var(--ac);box-shadow:0 2px 2px rgba(0,0,0,.3)}
      ${S} .b{border-radius:4px;border-style:dashed}`),
    // 11 parchment: aged paper, scroll-rod cards, illuminated headings
    parchment: css('parchment', (S, C, H, CD) => `
      ${S}{background:radial-gradient(ellipse at center,transparent 50%,color-mix(in srgb,var(--ac) 14%,transparent)),color-mix(in srgb,#e9d9b4 22%,var(--bg))}
      ${C}{border-radius:2px!important;border:0!important;background:linear-gradient(90deg,color-mix(in srgb,#8a6a3a 12%,transparent),transparent 6% 94%,color-mix(in srgb,#8a6a3a 12%,transparent)),color-mix(in srgb,#f1e3c2 40%,var(--card))!important;position:relative;margin:30px 0!important;box-shadow:none!important}
      ${C}{border-top:10px solid color-mix(in srgb,var(--ac) 70%,#3a2410)!important;border-bottom:10px solid color-mix(in srgb,var(--ac) 70%,#3a2410)!important;border-radius:6px!important}
      ${H}{position:relative;padding-bottom:18px}
      ${H}::after{content:'❦';position:absolute;bottom:-6px;left:50%;translate:-50%;color:var(--ac);font-size:20px}
      ${CD}{border-radius:50%!important;aspect-ratio:1;display:grid!important;place-content:center;min-width:74px;background:radial-gradient(circle at 35% 30%,color-mix(in srgb,var(--ac) 50%,#fff),var(--ac) 60%,color-mix(in srgb,var(--ac) 60%,#000))!important;color:#fff!important}
      ${CD} b,${CD} span{color:#fff!important}
      ${S} .b{border-radius:2px;border-width:2px}`),
    // 12 storybook: numbered chapters, page cards with folio numbers, drop caps
    storybook: css('storybook', (S, C, H, CD) => `
      ${S}{counter-reset:chap pg;background:linear-gradient(90deg,transparent 49.6%,color-mix(in srgb,var(--ink) 6%,transparent) 50%,transparent 50.4%),var(--bg)}
      ${S} section{counter-increment:chap}
      ${H}::before{content:'الفصل ' counter(chap, arabic-indic);display:block;font-family:var(--fb,inherit);font-size:13px;letter-spacing:.3em;color:var(--ac);margin-bottom:6px;text-shadow:none}
      ${C}{counter-increment:pg;border-radius:2px 10px 10px 2px!important;border:0!important;box-shadow:inset 10px 0 16px -12px rgba(0,0,0,.35),0 16px 30px -20px rgba(0,0,0,.4)!important;position:relative;padding-bottom:40px!important}
      ${S} .card::after,${S} .lx-card::before{content:'— ' counter(pg, arabic-indic) ' —';position:absolute;bottom:12px;left:0;right:0;text-align:center;font-size:12px;color:var(--mu);border:0;background:none;width:auto;height:auto;inset-inline:0;top:auto}
      ${S} .story::first-letter,${S} .lead::first-letter{font-family:var(--fd);font-size:2.4em;color:var(--ac);float:right;line-height:1;margin-inline-end:6px}
      ${CD}{border-radius:2px 8px 8px 2px!important;box-shadow:inset 6px 0 8px -6px rgba(0,0,0,.3)!important;background:var(--card)!important}
      ${S} .b{border-radius:4px}`),
    // 13 folded cards: crease shading, folded-corner headings, panel countdown
    folded: css('folded', (S, C, H, CD) => `
      ${S}{background:linear-gradient(135deg,color-mix(in srgb,var(--ac) 6%,var(--bg)),var(--bg))}
      ${C}{border-radius:4px!important;border:0!important;background:linear-gradient(90deg,transparent 32.8%,rgba(0,0,0,.06) 33.3%,rgba(255,255,255,.5) 33.8%,transparent 36%,transparent 64%,rgba(0,0,0,.06) 66.3%,rgba(255,255,255,.5) 66.8%,transparent 69%),var(--card)!important;box-shadow:0 20px 36px -24px rgba(0,0,0,.45)!important;position:relative}
      ${S} .card::before,${S} .lx-card::after{content:'';position:absolute;top:0;inset-inline-start:0;width:34px;height:34px;background:linear-gradient(135deg,var(--bg) 50%,color-mix(in srgb,var(--ac) 35%,var(--card)) 50%);box-shadow:2px 2px 4px rgba(0,0,0,.12)}
      ${H}{display:inline-block;position:relative;padding:6px 20px;border:1.5px solid var(--ac);border-radius:2px;box-shadow:4px 4px 0 color-mix(in srgb,var(--ac) 30%,transparent)}
      ${CD}{border-radius:3px!important;background:linear-gradient(90deg,var(--card) 50%,color-mix(in srgb,var(--ac) 10%,var(--card)) 50%)!important;box-shadow:0 10px 16px -12px rgba(0,0,0,.4)!important}
      ${S} .b{border-radius:3px;box-shadow:3px 3px 0 color-mix(in srgb,var(--ac) 35%,transparent)}`),
    // 14 satin: glossy ribbon behind headings, bows on cards, pearl-sheen countdown pills
    satin: css('satin', (S, C, H, CD) => `
      ${S}{background:linear-gradient(115deg,transparent 40%,color-mix(in srgb,var(--ac) 8%,transparent) 50%,transparent 60%) 0 0/300% 100%,var(--bg)}
      ${H}{position:relative;z-index:0;padding:6px 0}
      ${H}::before{content:'';position:absolute;z-index:-1;left:-30px;right:-30px;top:50%;height:24px;translate:0 -50%;background:linear-gradient(color-mix(in srgb,var(--ac) 60%,#000),var(--ac) 30%,color-mix(in srgb,var(--ac) 40%,#fff) 50%,var(--ac) 70%,color-mix(in srgb,var(--ac) 60%,#000));opacity:.22}
      ${C}{position:relative;border-radius:18px!important;border:1px solid color-mix(in srgb,var(--ac) 40%,transparent)!important;margin-top:36px!important}
      ${S} .card::before,${S} .lx-card::after{content:'';position:absolute;top:-22px;left:50%;width:72px;height:36px;translate:-50%;background:linear-gradient(var(--ac),color-mix(in srgb,var(--ac) 55%,#fff),var(--ac));-webkit-mask:${M.bow} center/contain no-repeat;mask:${M.bow} center/contain no-repeat;filter:drop-shadow(0 3px 3px rgba(0,0,0,.2))}
      ${S} .lx-card{overflow:visible}
      ${CD}{border-radius:99px!important;background:linear-gradient(160deg,#fff,var(--card) 40%,color-mix(in srgb,var(--ac) 12%,var(--card)))!important;border:1px solid color-mix(in srgb,var(--ac) 35%,transparent)}
      ${S} .b{background:linear-gradient(color-mix(in srgb,var(--ac) 30%,#fff),var(--ac));color:var(--onbtn,#fff);border-color:transparent}`),
    // 15 theatre: velvet bands, ticket cards with notches and perforation, marquee-bulb headings
    theatre: css('theatre', (S, C, H, CD) => `
      ${S}{background:linear-gradient(90deg,color-mix(in srgb,var(--ac) 30%,transparent),transparent 8% 92%,color-mix(in srgb,var(--ac) 30%,transparent)),var(--bg)}
      ${C}{border-radius:10px!important;border:0!important;position:relative;overflow:visible!important;background:linear-gradient(90deg,transparent 18px,color-mix(in srgb,var(--ac) 35%,transparent) 18px 19px,transparent 19px) 0 0/100% 100%,var(--card)!important;box-shadow:none!important}
      ${H}{display:inline-block;padding:10px 26px;border-radius:8px;background:radial-gradient(circle,color-mix(in srgb,var(--ac) 60%,#ffe9a8) 2.5px,transparent 3px) 0 0/14px 14px;background-clip:border-box;box-shadow:inset 0 0 0 7px var(--bg),inset 0 0 0 9px color-mix(in srgb,var(--ac) 60%,transparent)}
      ${CD}{border-radius:6px!important;border-inline-start:2px dashed color-mix(in srgb,var(--ac) 50%,transparent);background:var(--card)!important;box-shadow:0 10px 18px -12px rgba(0,0,0,.4)!important}
      ${S} .b{border-radius:6px;text-transform:none}
      ${S} .card::before,${S} .card::after,${S} .lx-card::before,${S} .lx-card::after{content:'';position:absolute;top:50%;width:28px;height:28px;margin-top:-14px;border-radius:50%;background:var(--bg);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--ac) 30%,transparent)}
      ${S} .card::before,${S} .lx-card::before{left:-14px}${S} .card::after,${S} .lx-card::after{right:-14px}`)
  };
  const COMMON = `.wi.wi.lx:is(.th-garden,.th-celestial,.th-dunes,.th-coastal,.th-parchment) .lx-cd{gap:6px}
  .wi.wi.lx:is(.th-garden,.th-celestial,.th-dunes,.th-coastal,.th-parchment) .lx-cd>div{min-width:0;flex:0 1 74px}
  .wi.wi.lx:is(.th-garden,.th-celestial,.th-dunes,.th-coastal,.th-parchment,.th-lantern) .lx-cd b{font-size:clamp(22px,7cqi,30px)}
  .wi.wi.lx:is(.th-garden,.th-celestial,.th-dunes,.th-coastal,.th-parchment,.th-lantern) .lx-cd em{display:none}
  .wi.wi:is(.th-letter,.th-palace,.th-satin,.th-kraft) .lx-card:has(.lx-pill)::after{display:none}
  @keyframes thSwing{0%,100%{rotate:-6deg}50%{rotate:6deg}}
  @media (prefers-reduced-motion:reduce){.wi[class*="th-"] *{animation:none!important}}`;
  let done = false;
  function ensureCss() { if (done) return; done = true; const s = document.createElement('style'); s.id = 'waad-themes'; s.textContent = Object.values(T).join('\n') + COMMON; document.head.appendChild(s); }
  function themeOf(tpl) { if (!tpl) return ''; if (tpl.theme === 'none') return ''; const t = tpl.theme || BY_OPENING[tpl.opening]; return T[t] ? t : ''; }
  function apply(wi, tpl) { const t = themeOf(tpl); [...wi.classList].filter(c => c.startsWith('th-')).forEach(c => wi.classList.remove(c)); if (!t) return; ensureCss(); const s = document.getElementById('waad-themes'); if (s && s.nextSibling) document.head.appendChild(s); wi.classList.add('th-' + t); }
  window.WaadThemes = { apply, themeOf, NAMES, BY_OPENING };
})();

;
/* Waad — scroll-driven motion for invitations.
   Word-by-word heading reveal, text that "reads itself" while scrolling,
   photos that open from a framed card to full width, a slowly turning name seal,
   and depth (parallax) on the hero flowers. No libraries; all off under reduced motion. */
(function () {
  'use strict';
  const RM = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  const CSS = `
  .wi .mw{display:inline-block;opacity:0;filter:blur(8px);translate:0 .35em;transition:opacity .8s ease,filter .9s ease,translate 1s cubic-bezier(.16,1,.3,1);transition-delay:calc(var(--i,0) * 75ms + var(--d0,0ms))}
  .wi .mws.rv-in .mw,.wi .mws:not(.rv) .mw{opacity:1;filter:none;translate:0 0}
  .wi h2.mws.rv,.wi .closing.mws.rv,.wi .mws.rv{clip-path:none!important;opacity:1!important;transform:none;filter:none}
  .wi .mnw.rv{clip-path:none!important;opacity:1!important;filter:none!important;transform:none!important}
  .wi .mnw .nw:not(.amp):not(i){display:inline-block}
  .wi .mnw .nw{opacity:0;filter:blur(10px);translate:0 .25em;transition:opacity 1s ease,filter 1.1s ease,translate 1.2s cubic-bezier(.16,1,.3,1);transition-delay:calc(var(--i,0) * 220ms + .15s)}
  .wi .mnw.rv-in .nw{opacity:1;filter:none;translate:0 0}
  .wi .names.mnw.rv-in{background:none!important;-webkit-text-fill-color:currentColor!important;animation:none!important}
  .wi .mdraw .mdl{stroke-dasharray:1;stroke-dashoffset:1;transition:stroke-dashoffset 1.8s cubic-bezier(.65,0,.35,1) .2s}
  .wi .rv-in .mdraw .mdl,.wi .mdraw.rv-in .mdl{stroke-dashoffset:0}
  .wi .mrd .mr{opacity:.16;transition:opacity .45s ease,color .45s ease}
  .wi .mrd .mr.on{opacity:1}
  .wi .mexp{clip-path:inset(calc(var(--xp,0) * 10%) calc(var(--xp,0) * 9%) calc(var(--xp,0) * 10%) calc(var(--xp,0) * 9%) round calc(var(--xp,0) * 34px + 2px))!important;transition:opacity 1s ease!important}
  .wi .mexp img,.wi img.mexp{scale:calc(1 + var(--xp,0) * .16)}
  .wi .lx-photo.band.mexp img{transition:none!important}
  .wi .mseal{position:absolute;z-index:5;width:clamp(96px,30cqi,128px);aspect-ratio:1;pointer-events:none;color:var(--ac,#b08d57);filter:drop-shadow(0 6px 14px rgba(0,0,0,.18))}
  .wi .mseal svg{width:100%;height:100%;display:block;animation:mSeal 28s linear infinite}
  .wi .mseal .core{position:absolute;inset:31%;border-radius:50%;background:var(--card,#fff);display:grid;place-items:center;font-family:var(--fd,serif);font-size:clamp(17px,5.4cqi,22px);color:var(--ink,#333);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--ac,#b08d57) 55%,transparent)}
  .wi .mseal text{font-size:12.5px;letter-spacing:1.5px;fill:currentColor;font-family:var(--fb,sans-serif)}
  .wi .mseal circle.bg{fill:var(--card,#fff);opacity:.92}
  .wi .lx-photo>.mseal{bottom:24%;inset-inline-end:6%}
  .wi .gal{position:relative}
  .wi .gal.mgal{padding-bottom:26px}
  .wi .gal>.mseal{top:-34px;inset-inline-start:-10px}
  @keyframes mSeal{to{rotate:-360deg}}
  /* living details, for every design */
  .wi .b::after{content:'';position:absolute;inset:0;z-index:-1;pointer-events:none;background:linear-gradient(105deg,transparent 35%,rgba(255,255,255,.5) 50%,transparent 65%);animation:mShine 5.5s ease-in-out infinite 2s}
  .wi .malive{animation:mSway 7s ease-in-out infinite;transform-origin:50% 50%}
  .wi .mbeat{animation:mBeat 2.4s ease-in-out infinite;transform-origin:50% 55%}
  .wi .mfloat{animation:mFloat 6s ease-in-out infinite}
  .wi .cd div:nth-child(1){--fd:0s}.wi .cd div:nth-child(2){--fd:.4s}.wi .cd div:nth-child(3){--fd:.8s}.wi .cd div:nth-child(4){--fd:1.2s}
  .wi .cd.malive2 div{animation:mFloat 5s ease-in-out infinite;animation-delay:var(--fd,0s)}
  @keyframes mShine{0%,62%{translate:0 0}100%{translate:260% 0}}
  @keyframes mSway{0%,100%{rotate:0deg;scale:1}50%{rotate:1.5deg;scale:1.03}}
  @keyframes mBeat{0%,70%,100%{scale:1}10%{scale:1.16}20%{scale:.97}32%{scale:1.1}}
  @keyframes mFloat{0%,100%{translate:0 0}50%{translate:0 -5px}}
  @media(prefers-reduced-motion:reduce){.wi .b::after,.wi .malive,.wi .mbeat,.wi .mfloat,.wi .cd.malive2 div{animation:none}.wi .mw{opacity:1;filter:none;translate:0 0;transition:none}.wi .mrd .mr{opacity:1}.wi .mseal svg{animation:none}.wi .mexp{clip-path:none!important}}
  `;
  function ensureCss() {
    if (document.getElementById('waad-motion-css')) return;
    const s = document.createElement('style'); s.id = 'waad-motion-css'; s.textContent = CSS; document.head.appendChild(s);
  }

  // wrap every word of an element's text nodes, keeping <br>, <span class=amp>, etc. in place
  function words(el, cls) {
    const out = [];
    const walk = n => {
      [...n.childNodes].forEach(c => {
        if (c.nodeType === 3) {
          if (!c.nodeValue.trim()) return;
          const f = document.createDocumentFragment();
          c.nodeValue.split(/(\s+)/).forEach(p => {
            if (!p) return;
            if (/^\s+$/.test(p)) { f.appendChild(document.createTextNode(p)); return; }
            const s = document.createElement('span'); s.className = cls; s.textContent = p; f.appendChild(s); out.push(s);
          });
          c.replaceWith(f);
        } else if (c.nodeType === 1 && !/^(BR|SVG|IMG|BUTTON|INPUT)$/i.test(c.nodeName) && !c.classList.contains('amp')) walk(c);
      });
    };
    walk(el);
    return out;
  }

  const ring = (text, id) => {
    // repeat the phrase until it fills the circle, then draw it on a path
    let t = text; while (t.length < 46) t += ' · ' + text;
    return `<svg viewBox="0 0 120 120" aria-hidden="true"><circle class="bg" cx="60" cy="60" r="58"/><circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" stroke-width=".8" opacity=".5"/><defs><path id="${id}" d="M60 60 m-45 0 a45 45 0 1 1 90 0 a45 45 0 1 1 -90 0"/></defs><text direction="ltr"><textPath href="#${id}" textLength="281" lengthAdjust="spacingAndGlyphs">${t} ·</textPath></text></svg>`;
  };
  let sealN = 0;
  function seal(host, text, mono) {
    if (!host || host.querySelector(':scope > .mseal')) return;
    const d = document.createElement('div'); d.className = 'mseal'; d.setAttribute('aria-hidden', 'true');
    d.innerHTML = ring(text, 'msp' + (++sealN)) + `<span class="core">${mono}</span>`;
    host.appendChild(d);
  }

  /* wi: the invitation root, frame: the scrolling preview frame (or null for the page),
     o: { names, mono } plain text for the seal */
  function init(wi, frame, o) {
    ensureCss();
    if (RM()) return;
    o = o || {};
    // 1) headings, closing line and hero hosts: word-by-word blur-in
    wi.querySelectorAll('h2, .closing, .hero .hosts, .lx-hero .hosts').forEach(el => {
      if (el.classList.contains('mws')) return;
      const ws = words(el, 'mw'); if (!ws.length) return;
      ws.forEach((w, i) => w.style.setProperty('--i', i));
      el.classList.add('mws');
    });
    // 1b) the couple's names arrive one by one, out of a soft blur (studio designs do this themselves)
    if (!wi.classList.contains('st')) wi.querySelectorAll('.hero .names, .lx-hero .names').forEach(el => {
      if (el.classList.contains('mnw')) return;
      let i = 0;
      words(el, 'nw').forEach(w => w.style.setProperty('--i', i++));
      el.querySelectorAll('.amp, i').forEach(a => { a.classList.add('nw'); a.style.setProperty('--i', .5); });
      el.classList.add('mnw');
    });
    // 1c) ornaments, arrows and hearts are drawn in line by line when their block appears
    wi.querySelectorAll('svg.orn, svg.lx-arrow, svg.lx-heart, .lx-notch, svg.sti').forEach(s => {
      if (!s.closest('.rv, .rv-in')) return; // nothing would ever reveal it
      s.classList.add('mdraw');
      s.querySelectorAll('path, circle, line, ellipse, rect, polyline').forEach(p => { p.setAttribute('pathLength', '1'); p.classList.add('mdl'); });
    });
    // 1d) small living details: ornaments breathe, hearts beat, the countdown boxes float
    wi.querySelectorAll('svg.orn, .sw, .lx-notch, .l-heart').forEach(s => s.classList.add('malive'));
    wi.querySelectorAll('svg.lx-heart, .b svg, .ev .ic, .lx-ev .ic').forEach(s => { if (!s.closest('.q-nm')) s.classList.add('mbeat'); });
    wi.querySelectorAll('.cd').forEach(c => c.classList.add('malive2'));
    // 2) long text that lights up word by word while it scrolls through the screen
    const reads = [...wi.querySelectorAll('.wi-story .story, .lx-letter .lead, [data-read]')].map(el => {
      const ws = words(el, 'mr'); el.classList.add('mrd'); return { el, ws };
    }).filter(r => r.ws.length > 3);
    // 3) photos that open from a framed card to full width
    const exps = [...wi.querySelectorAll('.lx-photo.band, img.cimg, [data-exp]')];
    // a line of hearts that fills with colour, one heart at a time, as the guest scrolls down
    const hearts = [...wi.querySelectorAll('.q-dots')].map(e => ({ e, hs: [...e.children] }));
    exps.forEach(e => e.classList.add('mexp'));
    // 4) a turning seal with the names on the cover photo (or the gallery)
    if (o.names) {
      const host = wi.querySelector('.st-frame') || wi.querySelector('.lx-photo:not(.band)') || wi.querySelector('.gal');
      seal(host, o.names, o.mono || '');
    }
    // 5) hero flowers drift at different speeds
    const fl = [...wi.querySelectorAll('.wfl1, .wfl2, .wfl3')].map(e => ({ e, k: e.classList.contains('wfl2') ? 34 : -48 }));

    // 6) gallery columns slide at two speeds, like a scrapbook
    const gal = [...wi.querySelectorAll('.gal > img')].map((e, i) => ({ e, k: i % 2 ? -26 : 10 }));
    if (gal.length > 2) wi.querySelector('.gal').classList.add('mgal');

    if (!reads.length && !exps.length && !fl.length && !gal.length && !hearts.length) return;
    let q = 0;
    const upd = () => {
      if (!wi.isConnected) { document.removeEventListener('scroll', on, true); removeEventListener('resize', on); return; }
      const ref = frame ? frame.getBoundingClientRect() : { top: 0, height: innerHeight };
      const vh = ref.height;
      reads.forEach(r => {
        const b = r.el.getBoundingClientRect(), top = b.top - ref.top;
        if (top > vh * 1.2 || top + b.height < -vh * .2) return;
        const p = Math.min(1, Math.max(0, (vh * .88 - top) / (b.height + vh * .38)));
        const n = Math.round(p * 1.12 * r.ws.length);
        r.ws.forEach((w, i) => w.classList.toggle('on', i < n));
      });
      hearts.forEach(h => {
        // from when the line enters the lower screen until it reaches the upper third
        const top = h.e.getBoundingClientRect().top - ref.top, p = Math.min(1, Math.max(0, (vh * .86 - top) / (vh * .5)));
        const n = Math.round(p * h.hs.length);
        h.hs.forEach((x, i) => x.classList.toggle('on', i < n));
        h.e.classList.toggle('full', n === h.hs.length);
      });
      exps.forEach(e => {
        const b = e.getBoundingClientRect(), top = b.top - ref.top;
        const p = Math.min(1, Math.max(0, (vh - top) / (vh * .7)));
        e.style.setProperty('--xp', (1 - p).toFixed(3));
      });
      if (gal.length > 2) gal.forEach(g => { const b = g.e.getBoundingClientRect(), c = (b.top - ref.top + b.height / 2 - vh / 2) / vh; if (c > -1.5 && c < 1.5) g.e.style.translate = `0 ${(c * g.k).toFixed(1)}px`; });
      fl.forEach(f => {
        const b = f.e.parentNode.getBoundingClientRect(), c = (b.top - ref.top) / vh;
        if (c > -1.5 && c < 1.5) f.e.style.translate = `0 ${(c * f.k).toFixed(1)}px`;
      });
    };
    const on = () => { if (!q) q = requestAnimationFrame(() => { q = 0; upd(); }); };
    document.addEventListener('scroll', on, { capture: true, passive: true }); addEventListener('resize', on); upd();
  }

  /* the same language on the site's home page (root = #app). Uses the site's own
     reveal ([data-r] → .on) as the trigger. */
  const SITE_CSS = `
  .hm .mw{display:inline-block;opacity:0;filter:blur(8px);translate:0 .35em;transition:opacity .8s ease,filter .9s ease,translate 1s cubic-bezier(.16,1,.3,1);transition-delay:calc(var(--i,0) * 70ms)}
  .hm .mws.on .mw{opacity:1;filter:none;translate:0 0}
  .hm .wipe.mws[data-r]{clip-path:none!important;opacity:1!important;filter:none;transform:none}
  .hm .mrd .mr{opacity:.2;transition:opacity .45s ease}
  .hm .mrd .mr.on{opacity:1}
  .hm .mexp{clip-path:inset(calc(var(--xp,0) * 8%) calc(var(--xp,0) * 7%) round calc(var(--xp,0) * 40px + 24px))}
  .hm .cwide img.mexp{clip-path:inset(calc(var(--xp,0) * 10%) calc(var(--xp,0) * 8%) round calc(var(--xp,0) * 40px))}
  .hm .hseal{position:absolute;z-index:3;top:4%;left:2%;width:118px;aspect-ratio:1;pointer-events:none;color:#B08D57;filter:drop-shadow(0 8px 18px rgba(30,28,26,.16))}
  .hm .hseal svg{width:100%;height:100%;display:block;animation:mSeal 30s linear infinite}
  .hm .hseal circle.bg{fill:#FFFDF8}
  .hm .hseal text{font-size:12px;letter-spacing:1.4px;fill:currentColor;font-family:inherit}
  .hm .hseal .core{position:absolute;inset:30%;border-radius:50%;display:grid;place-items:center;background:#1E1C1A;color:#F3EBDD;font-family:var(--fd,serif);font-size:22px}
  @media(max-width:900px){.hm .hseal{width:92px;top:1%;left:1%}}
  @keyframes mSeal{to{rotate:-360deg}}
  @media(prefers-reduced-motion:reduce){.hm .mw{opacity:1;filter:none;translate:0 0;transition:none}.hm .mrd .mr{opacity:1}.hm .hseal svg{animation:none}.hm .mexp{clip-path:none}}
  `;
  function site(root, o) {
    if (!document.getElementById('waad-motion-site')) { const s = document.createElement('style'); s.id = 'waad-motion-site'; s.textContent = SITE_CSS; document.head.appendChild(s); }
    root.classList.add('hm');
    if (RM()) return;
    o = o || {};
    // 1) section titles: word by word
    root.querySelectorAll('.head h2, .band h2, .cwide .cap h2').forEach(el => {
      const ws = words(el, 'mw'); if (!ws.length) return;
      ws.forEach((w, i) => w.style.setProperty('--i', i)); el.classList.add('mws');
      if (!el.hasAttribute('data-r')) { const p = el.closest('[data-r]'); if (p) new MutationObserver((_, ob) => { if (p.classList.contains('on')) { el.classList.add('on'); ob.disconnect(); } }).observe(p, { attributes: true, attributeFilter: ['class'] }); else el.classList.add('on'); }
    });
    // 2) longer lines read themselves while scrolling
    const reads = [...root.querySelectorAll('.head > p.muted, .band p, blockquote.cq p, .csec .head p')]
      .filter(el => el.textContent.trim().split(/\s+/).length >= 7)
      .map(el => { const ws = words(el, 'mr'); el.classList.add('mrd'); return { el, ws }; });
    // 3) the dark band and wide pictures open from a framed card
    const exps = [...root.querySelectorAll('.band, .cwide img, .csec img')];
    exps.forEach(e => e.classList.add('mexp'));
    // 4) a turning seal by the hero
    const stage = root.querySelector('.shero .stage');
    if (stage && o.seal && !stage.querySelector('.hseal')) {
      const d = document.createElement('div'); d.className = 'hseal'; d.setAttribute('aria-hidden', 'true');
      d.innerHTML = ring(o.seal, 'hsp' + (++sealN)) + `<span class="core">${o.mono || ''}</span>`;
      stage.appendChild(d);
    }
    // 5) depth: hero blobs drift slower than the page; template cards in two speeds
    const par = [...root.querySelectorAll('.shero .blob')].map((e, i) => ({ e, k: i ? 90 : 160, self: false }));
    const cards = matchMedia('(min-width: 901px)').matches ? [...root.querySelectorAll('#templates .grid.g4 > div')].map((e, i) => ({ e, k: i % 2 ? -34 : 14, self: true })) : [];
    const probe = root.firstElementChild;
    if (!probe) return;
    let q = 0;
    const upd = () => {
      if (!probe.isConnected) { off(); return; }
      const vh = innerHeight;
      reads.forEach(r => {
        const b = r.el.getBoundingClientRect(); if (b.top > vh * 1.2 || b.bottom < -vh * .2) return;
        const p = Math.min(1, Math.max(0, (vh * .9 - b.top) / (b.height + vh * .4)));
        const n = Math.round(p * 1.15 * r.ws.length); r.ws.forEach((w, i) => w.classList.toggle('on', i < n));
      });
      exps.forEach(e => { const b = e.getBoundingClientRect(); const p = Math.min(1, Math.max(0, (vh - b.top) / (vh * .7))); e.style.setProperty('--xp', (1 - p).toFixed(3)); });
      par.forEach(f => { const y = scrollY; if (y < vh * 1.5) f.e.style.translate = `0 ${(y / vh * f.k).toFixed(1)}px`; });
      cards.forEach(f => { const b = f.e.getBoundingClientRect(), c = (b.top + b.height / 2 - vh / 2) / vh; if (c > -1.5 && c < 1.5) f.e.style.translate = `0 ${(c * f.k).toFixed(1)}px`; });
    };
    const on = () => { if (!q) q = requestAnimationFrame(() => { q = 0; upd(); }); };
    const off = () => { removeEventListener('scroll', on); removeEventListener('resize', on); };
    if (site._off) site._off();
    site._off = off;
    addEventListener('scroll', on, { passive: true }); addEventListener('resize', on); upd();
  }

  window.WaadMotion = { init, site, words, ensureCss };
})();

;
/* Waad «luxe» layout: an editorial, photo-led invitation in the spirit of premium wedding sites.
   Script names, date | place bar, photos that melt into the page, outlined cards with notched ornaments,
   polaroids, underlined form fields, botanical wreaths drawn in SVG (no image files needed).
   build(pl, tpl, h) returns the HTML; invite.js binds the same behaviour as the classic layout. */
(function () {
  'use strict';

  // ---------- seeded random so drawings stay the same between renders ----------
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

  // ---------- botanical drawing ----------
  function leaf(x, y, ang, len, col, vein) {
    const w = len * 0.36;
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(1)})"><path d="M0 0C${(len * .28).toFixed(1)} ${(-w).toFixed(1)} ${(len * .78).toFixed(1)} ${(-w * .9).toFixed(1)} ${len.toFixed(1)} 0C${(len * .78).toFixed(1)} ${(w * .9).toFixed(1)} ${(len * .28).toFixed(1)} ${w.toFixed(1)} 0 0Z" fill="${col}"/>${vein ? `<path d="M${(len * .08).toFixed(1)} 0L${(len * .86).toFixed(1)} 0" stroke="${vein}" stroke-width=".7" opacity=".55"/>` : ''}</g>`;
  }
  function flower(x, y, r, petal, center, line) {
    let s = `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">`;
    for (let i = 0; i < 5; i++) s += `<ellipse cx="0" cy="${(-r * .62).toFixed(1)}" rx="${(r * .46).toFixed(1)}" ry="${(r * .62).toFixed(1)}" transform="rotate(${i * 72})" fill="${petal}" stroke="${line}" stroke-width=".6"/>`;
    return s + `<circle r="${(r * .26).toFixed(1)}" fill="${center}"/></g>`;
  }
  // a branch along an arc of a circle (cx,cy,R) from angle a0 to a1 (degrees)
  function arcBranch(cx, cy, R, a0, a1, L, rnd) {
    const rad = d => d * Math.PI / 180;
    const pt = a => [cx + R * Math.cos(rad(a)), cy + R * Math.sin(rad(a))];
    const [x0, y0] = pt(a0), [x1, y1] = pt(a1);
    let s = `<path d="M${x0.toFixed(1)} ${y0.toFixed(1)}A${R} ${R} 0 0 ${a1 > a0 ? 1 : 0} ${x1.toFixed(1)} ${y1.toFixed(1)}" fill="none" stroke="${L.stem}" stroke-width="1.6" stroke-linecap="round"/>`;
    const n = Math.max(4, Math.round(Math.abs(a1 - a0) / 7));
    const dir = a1 > a0 ? 1 : -1;
    for (let i = 0; i <= n; i++) {
      const t = i / n, a = a0 + (a1 - a0) * t;
      const [x, y] = pt(a);
      const tang = a + 90 * dir;
      const size = (L.size || 26) * (1 - Math.abs(t - .45) * .9) * (.8 + rnd() * .35);
      const side = i % 2 ? 1 : -1;
      const col = L.leaf[(i + (rnd() * 3 | 0)) % L.leaf.length];
      s += leaf(x, y, tang + side * (38 + rnd() * 18), size, col, L.vein);
    }
    // blooms and baby's-breath
    const fl = [.18, .5, .82];
    fl.forEach((t, k) => {
      const a = a0 + (a1 - a0) * t, [x, y] = pt(a);
      const off = k % 2 ? 9 : -9;
      const [fx, fy] = [x + Math.cos(rad(a)) * off, y + Math.sin(rad(a)) * off];
      s += flower(fx, fy, (L.flower || 9) * (k === 1 ? 1.25 : .9), L.petal, L.center, L.line);
      for (let j = 0; j < 5; j++) {
        const da = (rnd() - .5) * 10, dr = (rnd() - .2) * 26;
        const [bx, by] = pt(a + da); const ux = Math.cos(rad(a + da)), uy = Math.sin(rad(a + da));
        s += `<circle cx="${(bx + ux * dr).toFixed(1)}" cy="${(by + uy * dr).toFixed(1)}" r="${(1.6 + rnd() * 1.8).toFixed(1)}" fill="${L.petal}" stroke="${L.line}" stroke-width=".5"/>`;
      }
    });
    return s;
  }
  function leafSet(tpl) {
    const L = tpl.lux || {};
    return {
      leaf: L.leaf || ['#3F4A33', '#6E7D55', '#9AA982'],
      stem: L.stem || (L.leaf ? L.leaf[0] : '#3F4A33'),
      vein: L.vein || 'rgba(255,255,255,.6)',
      petal: L.petal || '#FFFFFF', center: L.center || '#E5C77A', line: L.line || 'rgba(0,0,0,.18)',
      size: 26, flower: 9
    };
  }
  // circular wreath with branches on two opposite sides (like a hand-tied floral frame)
  function wreath(tpl, size, seed) {
    const L = leafSet(tpl), r = rng(seed || 7), c = 200, R = 156; L.size = 34; L.flower = 12;
    return `<svg class="lx-wreath" viewBox="0 0 400 400" width="${size}" height="${size}" aria-hidden="true">
      <circle cx="200" cy="200" r="${R - 10}" fill="none" stroke="${tpl.lux && tpl.lux.ring || L.stem}" stroke-width="1.2" opacity=".75"/>
      ${arcBranch(c, c, R, 105, 235, L, r)}${arcBranch(c, c, R + 4, 110, 200, L, r)}${arcBranch(c, c, R, 290, 410, L, r)}${arcBranch(c, c, R + 4, 300, 380, L, r)}</svg>`;
  }
  // a hanging branch for corners of photos and sections
  function sprig(tpl, w, flip, seed) {
    const L = leafSet(tpl); L.size = 22; L.flower = 7;
    const r = rng(seed || 3);
    return `<svg class="lx-sprig${flip ? ' flip' : ''}" viewBox="0 0 200 90" width="${w}" aria-hidden="true">${arcBranch(100, -190, 250, 66, 92, L, r)}${arcBranch(100, -190, 250, 114, 88, L, r)}</svg>`;
  }
  // flying dove, line style
  function dove(col, fill) {
    return `<svg class="lx-dove" viewBox="0 0 140 90" aria-hidden="true"><g fill="${fill}" stroke="${col}" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round">
      <path class="w1" d="M70 44C62 28 50 14 30 6c-3 8 0 16 6 22-6-2-12-2-16 0 8 8 20 14 34 18z"/>
      <path d="M22 58c6-6 14-8 22-8l20-4c10-2 22-2 32 2 6-6 14-8 20-6 4 1 6 4 6 6l8 2-8 3c-2 6-8 10-16 12-14 4-30 4-44 2l-18 10c-6 3-12 4-18 3l8-8c-6 0-12-2-16-4 6-3 10-6 16-8z"/>
      <path class="w2" d="M74 44c4-18 14-32 32-40 4 10 2 22-6 30 6-2 12 0 16 2-10 8-24 12-38 12z"/></g>
      <circle cx="117" cy="49" r="1.6" fill="${col}"/></svg>`;
  }
  // ornament that sits in the notch of an outlined card
  function notch(c) { return `<svg class="lx-notch" viewBox="0 0 90 16" aria-hidden="true"><path d="M0 8H32M58 8H90" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/><circle cx="45" cy="8" r="2.4" fill="${c}"/><path d="M38 8h-3M55 8h-3" stroke="${c}" stroke-width="2" stroke-linecap="round"/></svg>`; }
  function heartLine(c) { return `<svg class="lx-heart" viewBox="0 0 40 36" aria-hidden="true"><path d="M20 33S3 22 3 11.5A8.5 8.5 0 0 1 20 7a8.5 8.5 0 0 1 17 4.5C37 22 20 33 20 33z" fill="none" stroke="${c}" stroke-width="1.4"/></svg>`; }
  function arrow(c, flip) { return `<svg class="lx-arrow${flip ? ' flip' : ''}" viewBox="0 0 80 50" aria-hidden="true"><path d="M6 6c4 22 22 34 60 32" fill="none" stroke="${c}" stroke-width="1.4" stroke-linecap="round"/><path d="M58 31l9 7-10 5" fill="none" stroke="${c}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`; }

  // illustrated scene used when the couple has no photos: arch window, hanging greenery, monogram, doves
  const OW = d => { const C = window.WaadCore; return (C && C.OCC[C.occOf(d)]) || { to: 'للعروسين', who: 'العروسان' }; };
  const NM = (d, mid, e) => { const f = e || (x => x); const C = window.WaadCore; return C ? (C.OCC[C.occOf(d)].pair && d.groom ? f(d.bride) + mid + f(d.groom) : f(d.bride)) : f(d.bride) + mid + f(d.groom || ''); };
  function scene(tpl, d, seed) {
    const p = tpl.p, L = leafSet(tpl), r = rng(seed || 11);
    L.size = 24; L.flower = 8;
    const ini = NM(d, ' ', x => (x || ' ')[0]);
    return `<div class="lx-scene" aria-hidden="true"><svg viewBox="0 0 400 520" preserveAspectRatio="xMidYMid slice">
      <defs><linearGradient id="lxSky${seed}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.soft}"/><stop offset="1" stop-color="${p.bg}"/></linearGradient>
      <radialGradient id="lxGlow${seed}" cx=".5" cy=".42" r=".55"><stop offset="0" stop-color="${p.light || '#fff'}" stop-opacity=".95"/><stop offset="1" stop-color="${p.light || '#fff'}" stop-opacity="0"/></radialGradient></defs>
      <rect width="400" height="520" fill="url(#lxSky${seed})"/>
      <rect width="400" height="520" fill="url(#lxGlow${seed})"/>
      <path d="M70 520V230a130 130 0 0 1 260 0V520" fill="${p.card}" fill-opacity=".55" stroke="${p.accent}" stroke-width="1.4"/>
      <path d="M86 520V232a114 114 0 0 1 228 0V520" fill="none" stroke="${p.accent}" stroke-width=".8" opacity=".6"/>
      <g opacity=".95">${arcBranch(200, 230, 132, 182, 250, L, r)}${arcBranch(200, 230, 132, 358, 290, L, r)}</g>
      <g transform="translate(200 300)"><circle cx="24" r="40" fill="none" stroke="${p.ink}" stroke-width="1.4"/><circle cx="-24" r="40" fill="none" stroke="${p.accent}" stroke-width="1.4"/>
      <text x="30" y="11" text-anchor="middle" font-size="30" fill="${p.ink}" style="font-family:var(--fd)">${ini[0].replace(/[<&>]/g, '')}</text><text x="-30" y="11" text-anchor="middle" font-size="30" fill="${p.accent}" style="font-family:var(--fd)">${ini[2].replace(/[<&>]/g, '')}</text></g>
    </svg><div class="lx-birds">${dove(p.ink, p.light || '#fff')}${dove(p.ink, p.light || '#fff')}</div></div>`;
  }

  // landscape: sun as the two Waad circles, layered hills in the leaf colours, hanging greenery, birds
  function landscape(tpl, seed) {
    const p = tpl.p, L = leafSet(tpl), r = rng(seed * 97 || 5);
    L.size = 26; L.flower = 9;
    const hill = (base, amp, col, op) => { let d = `M0 520V${base}`; for (let x = 0; x <= 400; x += 50) { const y = base - amp * (.4 + r() * .8); d += ` Q${x + 25} ${(y - amp * .4).toFixed(0)} ${x + 50} ${y.toFixed(0)}`; } return `<path d="${d}V520Z" fill="${col}" opacity="${op}"/>`; };
    const sunY = seed % 2 ? 190 : 230;
    return `<div class="lx-scene" aria-hidden="true"><svg viewBox="0 0 400 520" preserveAspectRatio="xMidYMid slice">
      <defs><linearGradient id="lxL${seed}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.bg}"/><stop offset=".55" stop-color="${p.soft}"/><stop offset="1" stop-color="${p.bg}"/></linearGradient></defs>
      <rect width="400" height="520" fill="url(#lxL${seed})"/>
      <g opacity=".9"><circle cx="186" cy="${sunY}" r="46" fill="${p.light || '#fff'}" opacity=".85"/><circle cx="186" cy="${sunY}" r="46" fill="none" stroke="${p.accent}" stroke-width="1.3"/><circle cx="222" cy="${sunY}" r="46" fill="none" stroke="${p.ink}" stroke-width="1.3" opacity=".7"/></g>
      ${hill(330, 40, L.leaf[2], .55)}${hill(370, 34, L.leaf[1], .6)}${hill(420, 28, L.leaf[0], .55)}
      <g>${arcBranch(-40, -60, 150, 20, 80, L, r)}${arcBranch(440, -60, 150, 160, 100, L, r)}</g>
    </svg><div class="lx-birds">${dove(p.ink, p.light || '#fff')}${dove(p.ink, p.light || '#fff')}</div></div>`;
  }
  // used instead of the cover photo: a quiet tinted field with the wreath, initials and date
  function crest(tpl, d, date) {
    const ini = NM(d, '<i>&amp;</i>', x => (x || ' ')[0].replace(/[<&>]/g, ''));
    return `<div class="lx-crest" aria-hidden="true"><div class="cw">${wreath(tpl, 340, 33)}<div class="cf"><span class="ci">${ini}</span><span class="cd2">${date}</span></div></div></div>`;
  }
  // used instead of a photo band: a script line between two sprigs
  function quoteBand(tpl, text) {
    return `<div class="lx-quote">${sprig(tpl, 180, 0, 13)}<p class="sc" data-rv>${text}</p>${sprig(tpl, 180, 1, 17)}</div>`;
  }
  // a drawn map card used when no exact map embed is wanted
  function mapArt(tpl) {
    const p = tpl.p, r = rng(42);
    let roads = '';
    for (let i = 0; i < 7; i++) { const y = 30 + i * 48 + r() * 20; roads += `<path d="M-10 ${y.toFixed(0)}C120 ${(y + r() * 40 - 20).toFixed(0)} 260 ${(y + r() * 40 - 20).toFixed(0)} 410 ${(y + r() * 30).toFixed(0)}" stroke="${p.card}" stroke-width="${i % 3 ? 5 : 10}" fill="none"/>`; }
    for (let i = 0; i < 6; i++) { const x = 20 + i * 70 + r() * 20; roads += `<path d="M${x.toFixed(0)} -10L${(x + r() * 60 - 30).toFixed(0)} 350" stroke="${p.card}" stroke-width="${i % 2 ? 4 : 8}"/>`; }
    return `<svg viewBox="0 0 400 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%"><rect width="400" height="340" fill="${p.soft}"/>${roads}<path d="M250 0C230 90 300 160 260 340" stroke="${leafSet(tpl).leaf[2]}" stroke-width="26" fill="none" opacity=".5"/><g transform="translate(200 150)"><circle r="26" fill="${p.accent}" opacity=".18"><animate attributeName="r" values="14;34;14" dur="2.6s" repeatCount="indefinite"/></circle><path d="M0 14C-10 2-14-6-14-12a14 14 0 0 1 28 0c0 6-4 14-14 26z" fill="${p.accent}" transform="translate(0 -14)"/><circle cy="-26" r="5" fill="${p.card}"/></g></svg>`;
  }

  const CSS = `
  .wi.lx{--fs:var(--fd);text-align:center;background:var(--bg)}
  .wi.lx .wrap{max-width:520px;padding:0 22px}
  .wi.lx section{padding:30px 0}
  .wi.lx .sc{font-family:var(--fs);font-weight:400;color:var(--ink);line-height:1.35}
  .wi.lx h2.sc{font-size:clamp(30px,9.5cqi,44px);margin:0 0 14px}
  .wi.lx .lead{font-size:clamp(17px,5.2cqi,21px);line-height:1.7}
  .lx-top{display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:22px 22px 14px;max-width:520px;margin:0 auto;border-bottom:1px solid color-mix(in srgb,var(--ink) 30%,transparent)}
  .lx-top b{display:block;font-family:var(--fd);font-weight:400;font-size:clamp(19px,6cqi,24px);line-height:1.2;direction:ltr}
  .lx-top span{font-size:13px;color:var(--mu)}
  .lx-hero{position:relative;padding-top:10px;overflow:hidden}
  .lx-hero .names{font-family:var(--fs);font-size:clamp(36px,12cqi,60px);font-weight:400;line-height:1.3;margin:18px 0 6px;color:var(--ink)}
  .lx-hero .names i{font-style:normal;padding:0 .2em;font-size:.8em}
  .lx-hero h1{font-family:var(--fd);font-weight:500;font-size:clamp(24px,8cqi,36px);line-height:1.35;margin:4px auto 10px;max-width:16ch;color:var(--ink)}
  .lx-hero .sub{max-width:26ch;margin:0 auto;color:var(--mu);font-size:clamp(15px,4.6cqi,18px)}
  .lx-to{display:inline-block;margin:18px 0 0;padding:6px 18px;border:1px solid color-mix(in srgb,var(--ink) 30%,transparent);border-radius:99px;font-size:15px}
  .lx-photo{position:relative;height:clamp(380px,118cqi,620px);margin-top:-20px;overflow:hidden;-webkit-mask-image:linear-gradient(180deg,transparent 0,#000 26%,#000 84%,transparent);mask-image:linear-gradient(180deg,transparent 0,#000 26%,#000 84%,transparent)}
  .lx-photo img,.lx-photo .lx-scene{position:absolute;inset:-6% 0;width:100%;height:112%;object-fit:cover;will-change:transform}
  .lx-photo img{animation:lxKen 24s ease-in-out infinite alternate}
  .lx-photo.band{height:clamp(320px,100cqi,540px);-webkit-mask-image:linear-gradient(180deg,transparent 0,#000 22%,#000 78%,transparent);mask-image:linear-gradient(180deg,transparent 0,#000 22%,#000 78%,transparent)}
  @keyframes lxKen{from{transform:scale(1.04)}to{transform:scale(1.14) translateY(-2%)}}
  .lx-scene svg{width:100%;height:100%;display:block}
  .lx-birds{position:absolute;inset:0;pointer-events:none}
  .lx-birds .lx-dove{position:absolute;width:74px;filter:drop-shadow(0 6px 8px rgba(0,0,0,.12));top:22%;left:-80px;animation:lxFly 16s linear infinite}
  .lx-birds .lx-dove+.lx-dove{width:46px;top:34%;animation-delay:-7s;animation-duration:19s}
  .lx-dove .w1,.lx-dove .w2{transform-box:fill-box;animation:lxFlap .5s ease-in-out infinite alternate}
  .lx-dove .w1{transform-origin:100% 100%}.lx-dove .w2{transform-origin:0 100%}.lx-dove .w2{animation-delay:-.05s}
  @keyframes lxFlap{to{transform:scaleY(.35)}}
  @keyframes lxFly{0%{transform:translate(0,0)}50%{transform:translate(calc(50cqi + 40px),-30px)}100%{transform:translate(calc(100cqi + 160px),10px)}}
  .lx-letter{position:relative}
  .lx-letter .lx-dv{position:absolute;width:104px;left:4px;bottom:-30px}.lx-dv .lx-dove{width:100%;display:block}
  .lx-letter .lx-dove .w1,.lx-letter .lx-dove .w2{animation-duration:.9s}
  .lx-letter p{margin:0 0 14px}
  .lx-card{position:relative;border:1.4px solid color-mix(in srgb,var(--ink) 55%,transparent);border-radius:26px;padding:36px 22px 30px;margin:34px 0 18px;background:var(--card);text-align:start}
  .lx-card>.lx-notch{position:absolute;left:50%;bottom:-8px;width:90px;transform:translateX(-50%);background:var(--bg);padding:0 8px;box-sizing:content-box}
  .lx-card.top>.lx-notch.t{top:-8px;bottom:auto}
  .lx-pill{position:absolute;top:0;left:50%;transform:translate(-50%,-50%);background:var(--bg);border:1.4px solid color-mix(in srgb,var(--ink) 55%,transparent);border-radius:12px;padding:6px 24px;font-family:var(--fd);font-size:19px;white-space:nowrap}
  .lx-tl{list-style:none;margin:0;padding:0}
  .lx-tl li{padding:7px 0}
  .lx-tl .ds{font-style:normal}
  .lx-tl b{font-family:var(--fd);font-weight:500;font-size:clamp(17px,5.4cqi,21px);display:block}
  .lx-tl b time{direction:ltr;unicode-bidi:isolate;display:inline-block;min-width:3.2em}
  .lx-tl small{display:block;color:var(--mu);font-size:14px;padding-inline-start:3.6em;line-height:1.5}
  .lx-ev{text-align:center}
  .lx-ev h3{font-family:var(--fs);font-weight:400;font-size:clamp(26px,8cqi,34px);margin:4px 0 6px;color:var(--ink)}
  .lx-ev .when{font-size:17px}
  .lx-ev .hj{font-size:14px;color:var(--mu)}
  .lx-ev .where{margin:12px 0 16px}
  .lx-cd{display:flex;justify-content:center;align-items:flex-start;gap:4px;direction:rtl;margin-top:6px}
  .wi.lx .lx-cd{flex-wrap:nowrap}.wi.lx .lx-cd div{min-width:0;flex:0 1 72px;padding:0;background:none;box-shadow:none;border-radius:0}
  .wi.lx .lx-cd b{color:var(--ink);display:block;font-family:var(--fd);font-weight:400;font-size:clamp(34px,11cqi,48px);line-height:1.1;font-variant-numeric:tabular-nums}
  .lx-cd span{font-size:13px;color:var(--mu)}
  .lx-cd em{font-style:normal;font-family:var(--fd);font-size:34px;opacity:.4;line-height:1.2}
  .lx-sw{display:flex;gap:12px;justify-content:center;margin:20px 0 26px}
  .lx-sw i{width:clamp(52px,16cqi,68px);aspect-ratio:1;border-radius:12px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.06)}
  .lx-faq{max-width:520px;margin:0 auto;text-align:start;border-top:1px solid color-mix(in srgb,var(--ink) 18%,transparent)}
  .lx-faq details{border-bottom:1px solid color-mix(in srgb,var(--ink) 18%,transparent)}
  .lx-faq summary{list-style:none;cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:14px;padding:16px 2px;font-family:var(--fd);font-size:19px;line-height:1.4}
  .lx-faq summary::-webkit-details-marker{display:none}
  .lx-faq summary:after{content:"+";flex:none;font-family:var(--fb, inherit);font-size:24px;line-height:1;color:var(--ac);transition:transform .35s}
  .lx-faq details[open] summary:after{transform:rotate(45deg)}
  .lx-faq summary:focus-visible{outline:2px solid var(--ac);outline-offset:2px}
  .lx-faq p{margin:0 2px 18px;font-size:15px;line-height:1.75;opacity:.85}
  .lx-dress{display:grid;grid-template-columns:1fr 1.2fr;gap:12px;align-items:center;margin:14px 0 24px;text-align:start}
  .lx-dress.rev{grid-template-columns:1.2fr 1fr}
  .lx-dress.rev .tx{order:2;text-align:end}
  .lx-dress .tx b{display:block;font-family:var(--fd);font-weight:500;font-size:19px}
  .lx-dress .tx p{margin:2px 0 6px;font-size:15px;line-height:1.55}
  .lx-pol{background:#fff;padding:9px 9px 34px;box-shadow:0 14px 30px -14px rgba(0,0,0,.35),0 0 0 1px rgba(0,0,0,.05);transform:rotate(-3deg)}
  .lx-dress.rev .lx-pol{transform:rotate(4deg)}
  .lx-pol img,.lx-pol .ph{display:block;width:100%;aspect-ratio:4/4.6;object-fit:cover}
  .lx-pol .ph{display:grid;place-items:center}
  .lx-arrow{width:64px;display:block;margin-top:4px}
  .lx-arrow.flip{transform:scaleX(-1);margin-inline-start:auto}
  .wi.lx .lx-card form{text-align:start}
  .wi.lx .lx-form h2{text-align:center}
  .wi.lx .lx-form label{font-family:var(--fd);font-weight:500;font-size:17px;margin:20px 0 4px}
  .wi.lx .lx-form input,.wi.lx .lx-form textarea,.wi.lx .lx-form select{border:0;border-bottom:1.4px solid color-mix(in srgb,var(--ink) 45%,transparent);border-radius:0;background:transparent;padding:10px 2px}
  .wi.lx .lx-form textarea{min-height:70px}
  .wi.lx .lx-form .seg{display:flex;flex-direction:column;gap:2px}
  .wi.lx .lx-form .seg button{display:flex;align-items:center;gap:12px;min-height:44px;border:0;background:none;padding:0;text-align:start;font-size:16px;color:var(--ink)}
  .wi.lx .lx-form .seg button:before{content:"";width:20px;height:20px;border:1.4px solid var(--ink);border-radius:3px;flex:none;transition:background .2s,box-shadow .2s}
  .wi.lx .lx-form .seg button[aria-pressed=true]{background:none;color:var(--ink);font-weight:600}
  .wi.lx .lx-form .seg button[aria-pressed=true]:before{background:var(--ac);border-color:var(--ac);box-shadow:inset 0 0 0 3px var(--card)}
  .wi.lx .lx-form .evrow .seg{flex-direction:row;gap:18px}
  .wi.lx .b{border-radius:12px;min-height:50px;letter-spacing:.02em}
  .wi.lx .b.pri{background:var(--btn);border-color:var(--btn);color:var(--onbtn);box-shadow:0 10px 24px -14px var(--btn)}
  .wi.lx .lx-form .b.pri{display:flex;width:62%;margin:26px auto 0}
  .wi.lx .phone-big{font-family:var(--fs);font-size:clamp(28px,9cqi,40px);direction:ltr;display:inline-block;margin:6px 0 10px;color:var(--ink);text-decoration:none}
  .lx-map{border-radius:18px;overflow:hidden;border:1px solid color-mix(in srgb,var(--ink) 18%,transparent);aspect-ratio:4/3.4;background:var(--soft);position:relative;margin:10px 0 14px}
  .lx-map iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
  .lx-map .fb{position:absolute;left:50%;bottom:16px;transform:translateX(-50%);width:min(86%,320px);display:grid;gap:4px;padding:14px 16px;background:var(--card);border-radius:14px;box-shadow:0 14px 30px -16px rgba(0,0,0,.4);text-align:center;z-index:1}.lx-map .fb .b{margin-top:6px}
  .lx-close .sc{font-size:clamp(28px,9cqi,40px)}
  .lx-close .nm{font-family:var(--fd);font-size:clamp(26px,8cqi,34px);margin:2px 0 14px}
  .lx-heart{width:34px;display:block;margin:0 auto;animation:lxBeat 2.4s ease-in-out infinite}
  @keyframes lxBeat{0%,100%{transform:scale(1)}12%{transform:scale(1.14)}24%{transform:scale(1)}}
  .lx-sprig{display:block;margin:0 auto -6px;max-width:60%}
  .lx-sprig.flip{transform:scaleX(-1)}
  .wi.lx .wish{background:transparent;border-bottom:1px solid color-mix(in srgb,var(--ink) 18%,transparent);border-radius:0;box-shadow:none;padding:14px 4px}
  .wi.lx .wish b{font-family:var(--fd);font-weight:500;font-size:16px;color:var(--ink)}
  .wi.lx .mus{left:auto;right:18px;background:var(--dk);color:#fff;width:52px;height:52px}
  .wi.lx .mus.on{animation:none}
  .wi.lx .mus .pz{display:none}.wi.lx .mus.on .pz{display:block}.wi.lx .mus.on .pl{display:none}
  .wi.lx footer{padding:10px 0 100px}
  .wi .lx-photo.band.rv{opacity:1;filter:none;transform:none;clip-path:inset(9% 7% 9% 7% round 28px);transition:clip-path 1.6s cubic-bezier(.65,0,.35,1)}
  .wi .lx-photo.band.rv-in{clip-path:inset(0 0 0 0 round 0)}
  .wi .lx-photo.band.rv img{scale:1.18;transition:scale 2.2s cubic-bezier(.16,1,.3,1)}
  .wi .lx-photo.band.rv-in img{scale:1}
  /* painted flowers on non-painted luxe heroes (v0.6) */
  .lx-hero>.lx-fl{position:absolute;z-index:2;pointer-events:none;width:min(36%,200px);filter:drop-shadow(0 10px 14px rgba(40,20,20,.3));animation:lxRose 9s ease-in-out infinite alternate}
  .lx-hero>.lx-fl1{top:96px;inset-inline-start:-62px;rotate:150deg;width:min(30%,170px)}
  .lx-hero>.lx-fl2{bottom:-20px;inset-inline-end:-60px;rotate:24deg;animation-delay:-4s}
  .lx-hero>.lx-top,.lx-hero>.wrap{position:relative;z-index:1}
  @media (prefers-reduced-motion:reduce){.lx-hero>.lx-fl{animation:none}}
  /* story band (v0.6) */
  .lx-story{position:relative;overflow:hidden;background:radial-gradient(ellipse at 50% 0,color-mix(in srgb,var(--ac) 55%,var(--dk,#2a1418)),var(--dk,#2a1418) 75%);color:#fff;text-align:center;padding:clamp(80px,24cqi,120px) 0}
  .wi.lx .lx-story .sc{color:color-mix(in srgb,var(--ac) 35%,#f6e7c8);font-size:clamp(30px,9cqi,42px)}
  .wi.lx .lx-story .lead{color:rgba(255,255,255,.88);max-width:28ch;margin:0 auto;font-size:clamp(17px,5cqi,20px);line-height:2}
  .lx-story-dt{margin-top:22px;letter-spacing:.3em;direction:ltr;color:color-mix(in srgb,var(--ac) 35%,#f6e7c8);font-family:var(--fd)}
  .lx-story-rose{position:absolute;width:min(34%,180px);top:-60px;inset-inline-start:-46px;rotate:150deg;opacity:.9;filter:drop-shadow(0 10px 14px rgba(0,0,0,.5))}
  /* painted hero (v0.6) */
  .lx-art{min-height:max(560px,168cqi);display:grid;align-content:center;padding:40px 0 70px;isolation:isolate}
  .lx-art .lx-scene{position:absolute;inset:0;z-index:-2;overflow:hidden}
  .lx-art .lx-scene img{width:100%;height:115%;object-fit:cover;display:block;animation:lxKen 30s ease-in-out infinite alternate}
  .lx-art:before{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(ellipse 62% 40% at 50% 46%,color-mix(in srgb,var(--bg) 82%,transparent),color-mix(in srgb,var(--bg) 35%,transparent) 70%,transparent),linear-gradient(180deg,color-mix(in srgb,var(--bg) 30%,transparent),transparent 30%,transparent 62%,var(--bg) 97%)}
  .wi.is-dark .lx-art.dim .lx-scene img{filter:brightness(.42) saturate(.75) sepia(.15) hue-rotate(185deg) saturate(1.4)}
  .lx-art .wrap{position:relative;z-index:1}
  .lx-art .lx-to{display:inline-block;background:color-mix(in srgb,var(--bg) 82%,transparent);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);border:1px solid color-mix(in srgb,var(--ac) 35%,transparent);border-radius:99px;padding:6px 18px;color:var(--ink);margin-bottom:10px}
  .lx-hero.lx-art .names{color:var(--ink);font-size:clamp(46px,16cqi,80px);line-height:1.15;margin:6px 0;text-shadow:0 2px 18px color-mix(in srgb,var(--bg) 85%,transparent)}
  .lx-hero.lx-art .names i{display:block;font-size:.45em;color:var(--ac);padding:2px 0}
  .lx-art .lx-basm{font-family:'Amiri',serif;font-size:clamp(15px,4.6cqi,19px);color:var(--scr);margin:0 0 4px}
  .lx-art .lx-date{display:inline-block;margin:10px auto 8px;padding:7px 22px;border-radius:99px;background:var(--ac);color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.25);font-family:var(--fd);letter-spacing:.18em;direction:ltr;box-shadow:0 10px 24px -14px rgba(0,0,0,.5)}
  .lx-art .sub{color:var(--ink);font-weight:500;text-shadow:0 1px 10px var(--bg)}
  .lx-rose{position:absolute;z-index:0;width:min(46%,250px);pointer-events:none}
  .lx-rose img{width:100%;display:block;filter:drop-shadow(0 12px 16px rgba(40,20,20,.28));animation:lxRose 7s ease-in-out infinite alternate}
  .lx-rose.r1{top:-4%;inset-inline-end:-10%}.lx-rose.r1 img{rotate:165deg;transform-origin:50% 50%}
  .lx-rose.r2{bottom:-4%;inset-inline-start:-14%}.lx-rose.r2 img{rotate:28deg;transform-origin:50% 95%;animation-duration:8.5s;animation-delay:-3s}
  @keyframes lxRose{from{transform:rotate(-2.5deg)}to{transform:rotate(2.5deg)}}
  .lx-rose.rv{transform:scale(.85)}
  .lx-rose.rv.r1{translate:30% -30%}.lx-rose.rv.r2{translate:-30% 30%}
  .lx-rose.rv-in{transform:none;translate:0 0;transition:opacity 1.2s ease,transform 1.6s cubic-bezier(.16,1,.3,1),translate 1.6s cubic-bezier(.16,1,.3,1),filter 1s}
  @media(prefers-reduced-motion:reduce){.lx-rose img,.lx-art .lx-scene img{animation:none}}
  .rv-r{opacity:0;transform:translateX(-90px);transition:opacity 1s ease,transform 1.1s cubic-bezier(.2,.7,.2,1)}
  .rv-l{opacity:0;transform:translateX(90px);transition:opacity 1s ease,transform 1.1s cubic-bezier(.2,.7,.2,1)}
  .rv-r.rv-in,.rv-l.rv-in{opacity:1;transform:none}
  .lx-pol.rv-r.rv-in{transform:rotate(-3deg)}.lx-dress.rev .lx-pol.rv-l.rv-in{transform:rotate(4deg)}
  /* wreath opening */
  .op-wreath{background:transparent!important}
  .op-wreath .bk{position:absolute;inset:0;background:var(--dk);opacity:.94;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
  .op-wreath .bk.img{background-size:cover;background-position:center;filter:blur(6px) brightness(.35);transform:scale(1.1);opacity:1}
  .op-wreath .disc{position:relative;width:min(340px,86vw);aspect-ratio:1;display:grid;place-items:center;transition:transform 1.1s cubic-bezier(.7,0,.2,1),opacity .9s}
  .op-wreath .disc>.lx-wreath{position:absolute;left:50%;top:50%;width:124%;height:124%;translate:-50% -50%;z-index:1;pointer-events:none;animation:lxSway 7s ease-in-out infinite alternate}
  .op-wreath .face{position:relative;width:88%;aspect-ratio:1;overflow:hidden;border-radius:50%;display:grid;place-content:center;gap:8px;padding:10%;text-align:center;box-shadow:0 30px 70px -20px rgba(0,0,0,.6)}
  .op-wreath .face .t{font-family:var(--fs);font-size:clamp(30px,9vw,40px);line-height:1.25;white-space:nowrap}
  .op-wreath .face p{margin:0;font-size:16px;line-height:1.6}
  .op-wreath .face .go{margin-top:8px;justify-self:center;padding:12px 22px;border-radius:12px;font:inherit;font-weight:700;font-size:15px;border:0;cursor:pointer}
  .op-wreath .to{color:#fff;z-index:2}
  .op-wreath.go .disc{transform:scale(2.6);opacity:0}
  .op-wreath.go .bk{transition:opacity .9s .3s;opacity:0}
  .op-wreath .hint{display:none}
  .in-frame .op-wreath .disc,.phone .op-wreath .disc{width:min(300px,86%)}
  @keyframes lxSway{from{rotate:-4deg}to{rotate:4deg}}
  /* ---- v2 refinement: quieter type, more air, editorial rhythm ---- */
  .wi.lx{--gap:clamp(56px,16cqi,84px);--line:color-mix(in srgb,var(--ink) 38%,transparent);--scr:color-mix(in srgb,var(--ink) 78%,var(--bg));font-size:17px;line-height:1.85;color:var(--ink);-webkit-font-smoothing:antialiased}
  .wi.lx section{padding:calc(var(--gap) / 2) 0}
  .wi.lx .wrap{padding:0 26px}
  .wi.lx .sc{color:var(--scr);font-weight:400;letter-spacing:0}
  .wi.lx h2.sc{font-size:clamp(28px,8.6cqi,38px);margin:0 0 18px}
  .wi.lx .lead{font-size:clamp(16px,4.6cqi,18px);line-height:1.9;color:var(--mu);max-width:30ch;margin-inline:auto}
  .lx-top{padding:26px 26px 16px;border-bottom:1px solid var(--line);margin:0 26px;max-width:none}
  .lx-top b{font-family:var(--fb);font-weight:400;font-size:clamp(18px,5.4cqi,22px);letter-spacing:.02em;color:var(--ink)}
  .lx-top span{font-size:13px;letter-spacing:.02em}
  .lx-hero .names{color:var(--scr);font-size:clamp(34px,10.5cqi,52px);margin:26px 0 14px}
  .lx-hero h1{font-family:var(--fb);font-weight:400;font-size:clamp(24px,7.2cqi,34px);line-height:1.45;max-width:13em;margin:0 auto 12px}
  .lx-hero .sub{font-size:clamp(15px,4.4cqi,17px);max-width:24em;line-height:1.8}
  .lx-to{font-size:14px;padding:5px 16px;border-color:var(--line);color:var(--mu);margin-top:22px}
  .lx-crest{position:relative;margin-top:28px;padding:34px 0 40px;background:linear-gradient(180deg,var(--bg),var(--soft) 38%,var(--soft) 70%,var(--bg));display:grid;place-items:center}
  .lx-crest .cw{position:relative;width:min(300px,78cqi);aspect-ratio:1;display:grid;place-items:center}
  .lx-crest .lx-wreath{position:absolute;left:50%;top:50%;width:124%;height:124%;translate:-50% -50%;animation:lxSway 9s ease-in-out infinite alternate}
  .lx-crest .cf{width:88%;aspect-ratio:1;border-radius:50%;background:var(--card);display:grid;place-content:center;gap:4px;box-shadow:0 30px 60px -34px rgba(0,0,0,.45)}
  .lx-crest .ci{font-family:var(--fs);font-size:clamp(44px,15cqi,64px);line-height:1.1;color:var(--scr)}
  .lx-crest .ci i{font-style:normal;font-size:.55em;padding:0 .25em;vertical-align:middle}
  .lx-crest .cd2{font-size:14px;letter-spacing:.06em;color:var(--mu);direction:ltr}
  .lx-quote{padding:calc(var(--gap) / 2) 26px;background:linear-gradient(180deg,var(--bg),var(--soft) 30%,var(--soft) 70%,var(--bg))}
  .lx-quote .sc{font-family:'Amiri',serif;font-size:clamp(20px,6cqi,26px);line-height:1.9;max-width:20em;margin:10px auto}
  .lx-quote .lx-sprig{max-width:150px;opacity:.9}
  .lx-card{border:1px solid var(--line);border-radius:28px;padding:40px 24px 34px;margin:30px 0 22px;box-shadow:none}
  .lx-pill{border:1px solid var(--line);border-radius:10px;font-family:var(--fb);font-size:17px;padding:4px 22px;color:var(--ink)}
  .lx-tl li{padding:9px 0}
  .lx-tl b{font-family:var(--fb);font-weight:400;font-size:clamp(17px,5cqi,19px)}
  .lx-tl small{font-size:14px;color:var(--mu)}
  .lx-ev h3{color:var(--scr);font-size:clamp(26px,7.6cqi,32px)}
  .lx-ev .when{font-size:16px}
  .wi.lx .b{font-family:var(--fb);font-size:15px;border:1px solid var(--line);color:var(--ink);background:transparent;min-height:46px;padding:8px 22px;border-radius:10px}
  .wi.lx .b.pri{border:0;font-weight:600;letter-spacing:.02em}
  .wi.lx .lx-cd b{font-family:var(--fb);font-weight:400;color:var(--ink)}
  .wi.lx .lx-cd{gap:10px}.wi.lx .lx-cd em{opacity:.25}
  .lx-sw i{border-radius:14px}
  .wi.lx .lx-form label{font-family:var(--fb);font-weight:600;font-size:16px;margin-top:22px}
  .wi.lx .lx-form input,.wi.lx .lx-form textarea,.wi.lx .lx-form select{border-bottom:1px solid var(--line);font-size:16px}
  .wi.lx .lx-form .seg button:before{border:1px solid var(--ink);border-radius:2px;width:18px;height:18px}
  .wi.lx .phone-big{color:var(--scr)}
  .lx-close{padding-top:calc(var(--gap) / 2)}
  .lx-close .nm{font-family:var(--fb);color:var(--ink)}
  .lx-map{border-radius:22px;border-color:var(--line)}
  @media(prefers-reduced-motion:reduce){.lx-photo img,.lx-crest .lx-wreath,.lx-birds .lx-dove,.lx-dove .w1,.lx-dove .w2,.lx-heart,.op-wreath .disc>.lx-wreath{animation:none}.rv-r,.rv-l{opacity:1;transform:none}.lx-birds{display:none}}
  `;
  let cssDone = false;
  function ensureCss() { if (cssDone) return; cssDone = true; const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); }

  function place(d) {
    if (d.city) return d.city;
    const e = (d.events || [])[0]; if (!e) return '';
    return String(e.address || e.venue || '').split(/[،,]/)[0].trim();
  }
  function dmy(s) { const [y, m, dd] = String(s || '').split('-'); return y ? `${dd} . ${m} . ${y}` : ''; }

  // returns HTML; uses the same hooks (.cd b[data-k], #rsvp form, .wf, .mus, [data-att], [data-ev]) as the classic layout
  function build(pl, tpl, H) {
    ensureCss();
    const { esc, nl, fmt, gcal } = H;
    const p = tpl.p, d = pl.data, g = pl.guest;
    const events = d.events || [];
    const first = events.find(e => e.rsvp) || events[0];
    // the main day (the latest event, usually the wedding) leads the date bar, timeline and map
    const main = events.slice().sort((a, b) => String(b.date + b.time).localeCompare(String(a.date + a.time)))[0] || first;
    const f0 = first ? fmt(first.date, first.time, d.months) : null;
    const photos = (d.photos || []).filter(Boolean);
    const cover = d.cover || photos[0];
    const rsvpEvents = events.filter(e => e.rsvp);
    const max = g ? (+g.seats || 1) : (+d.maxSeats || 6);
    const deadline = d.rsvpDeadline ? fmt(d.rsvpDeadline, '12:00', d.months) : null;
    const lineC = p.ink;
    const order = window.WaadTemplates.sectionOrder(d, tpl);
    const titles = {}; order.forEach(s => { if (s.title) titles[s.id] = s.title; });
    const T = (id, def) => esc(titles[id] || def);
    const S = {};
    let h = '';

    // hero: a painted scene with Redouté roses when the template has artwork (v0.6)
    const art = tpl.art;
    const fl = d.showFlora === false ? null : window.WaadTemplates.flora(tpl);
    const flimg = (k, c) => fl ? `<img class="${c}" src="img/art/${fl[k]}.webp" alt="" aria-hidden="true" loading="lazy" decoding="async">` : '';

    const rose = (src, cls, i) => src ? `<div class="lx-rose ${cls}" data-rv="${i}" aria-hidden="true"><img src="img/art/${src}.webp" alt="" decoding="async"></div>` : '';
    if (art) S.hero = `<header class="lx-hero lx-art${art.dim ? ' dim' : ''}">
      <div class="lx-scene" data-par><img src="img/art/${art.bg}.webp" alt="" fetchpriority="high" style="object-position:${art.pos || '50% 50%'}"></div>
      ${rose(art.top, 'r1', 2)}${rose(art.bottom, 'r2', 3)}
      <div class="wrap">
        ${g ? `<div class="lx-to" data-rv="1">إلى ${esc(g.name)}</div>` : ''}
        ${d.showVerse !== false ? `<p class="lx-basm" data-rv>بسم الله الرحمن الرحيم</p>` : ''}
        <div class="names" data-rv="1" role="heading" aria-level="1">${NM(d, '<i>&amp;</i>', esc)}</div>
        <div class="lx-date" data-rv="2">${esc(main ? dmy(main.date) : '')}</div>
        <p class="sub" data-rv="3">${esc(d.headline || 'ندعوكم لحضور حفل زفافنا')}</p>
      </div>
    </header>`;
    else S.hero = `<header class="lx-hero">${flimg('top', 'lx-fl lx-fl1')}${flimg('bottom', 'lx-fl lx-fl2')}
      <div class="lx-top" data-rv><div><b>${esc(main ? dmy(main.date) : '')}</b><span>التاريخ</span></div><div><b>${esc(place(d))}</b><span>المكان</span></div></div>
      <div class="wrap">
        ${g ? `<div class="lx-to" data-rv="1">إلى ${esc(g.name)}</div>` : ''}
        <div class="names" data-rv="1" role="heading" aria-level="1">${NM(d, '<i>&amp;</i>', esc)}</div>
        <h1 data-rv="2">${esc(d.headline || 'ندعوكم لحضور حفل زفافنا')}</h1>
        <p class="sub" data-rv="3">${esc(d.intro)}</p>
      </div>
      ${cover ? `<div class="lx-photo" data-par><img src="${esc(cover)}" alt="${OW(d).pair === false ? 'صورة' : 'صورة العروسين'}"></div>` : crest(tpl, d, esc(main ? dmy(main.date) : ''))}
    </header>`;

    // letter
    if (d.welcome || d.hosts) S.letter = `<section class="lx-letter"><div class="wrap">
      <h2 class="sc" data-rv>${T('letter', d.greeting || 'أحبّاءنا الأعزاء')}</h2>
      ${d.hosts ? `<p class="lead" data-rv="1">${esc(d.hosts)} ${esc(d.intro || '')}</p>` : ''}
      ${d.welcome ? `<p class="lead" data-rv="2">${nl(d.welcome)}</p>` : ''}
      ${d.showVerse && d.verse && photos[1] ? `<p data-rv="3" style="font-family:'Amiri',serif;font-size:18px;color:var(--mu)">﴿ ${esc(d.verse)} ﴾</p>` : ''}
    </div><div class="lx-dv rv-r" data-rv>${dove(lineC, p.light || '#fff')}</div></section>`;

    // countdown
    if (f0 && f0.date > new Date()) S.countdown = `<section><div class="wrap"><h2 class="sc" data-rv>${T('countdown', 'العدّ التنازلي')}</h2><div class="lx-cd cd" data-rv="1" aria-live="off"><div><b data-k="d">0</b><span>يوم</span></div><em>:</em><div><b data-k="h">0</b><span>ساعة</span></div><em>:</em><div><b data-k="m">0</b><span>دقيقة</span></div><em>:</em><div><b data-k="s">0</b><span>ثانية</span></div></div></div></section>`;
    else if (f0) S.countdown = `<section><div class="wrap"><h2 class="sc" data-rv>${T('countdown_done', 'تمّ الفرح')}</h2><p class="cd-done" data-rv="1">شكراً لكل من شاركنا فرحتنا، ودعواتكم كانت أجمل هدية.</p></div></section>`;

    // timeline card (first event + schedule)
    if (main) {
      const x = fmt(main.date, main.time, d.months);
      const sched = d.schedule || [];
      S.timeline = `<section><div class="wrap"><h2 class="sc" data-rv>${T('timeline', 'برنامج اليوم')}</h2>
        <div class="lx-card" data-rv="1"><div class="lx-pill">${esc(x.greg.replace(/\s*\d{4}$/, ''))}</div>
          <ol class="lx-tl">
          ${sched.map((s, i) => `<li><b><time>${esc(s.time)}</time><i class="ds"> - </i><span>${esc(s.text)}</span></b>${i === 0 ? `<small>${esc(main.venue)}${main.address ? '، ' + esc(main.address) : ''}</small>` : ''}</li>`).join('')}</ol>
          ${notch(lineC)}</div></div></section>`;
    }

    // a photo band between sections
    if (photos[1]) S.band1 = `<div class="lx-photo band" data-par data-rv><img src="${esc(photos[1])}" alt="صورة" loading="lazy"></div>`;
    else if (d.showVerse && d.verse) S.band1 = quoteBand(tpl, '﴿ ' + esc(d.verse) + ' ﴾');

    // events: one card each with map + calendar
    if (events.length) {
      S.events = `<section><div class="wrap">${titles.events ? `<h2 class="sc" data-rv>${T('events', '')}</h2>` : ''}${events.map((e, i) => {
        const x = fmt(e.date, e.time, d.months);
        return `<div class="lx-card lx-ev" data-rv="${i % 2}"><h3>${esc(e.name)}</h3><div class="when">${esc(x.day)}، ${esc(x.greg)}</div><div class="hj">${esc(x.hijri)}</div><div class="when">الساعة ${esc(x.time)}</div><div class="where"><b>${esc(e.venue)}</b><br><span class="muted">${esc(e.address)}</span></div><div class="btns">${e.map ? `<a class="b" href="${esc(e.map)}" target="_blank" rel="noopener">الخريطة</a>` : ''}<a class="b" href="${esc(gcal(e, d))}" target="_blank" rel="noopener">أضف للتقويم</a></div>${notch(lineC)}</div>`;
      }).join('')}</div></section>`;
    }

    // dress code
    const dr = d.dress || {};
    if (dr.text || (dr.colors || []).length || dr.men || dr.women) {
      const pol = (src, i) => `<div class="lx-pol ${i ? 'rv-l' : 'rv-r'}" data-rv>${src ? `<img src="${esc(src)}" alt="" loading="lazy">` : `<div class="ph" style="background:linear-gradient(160deg,${esc((dr.colors || [])[i] || p.soft)},${esc((dr.colors || [])[i + 1] || p.bg)})">${sprig(tpl, 120, i, 5 + i)}</div>`}</div>`;
      S.dress = `<section><div class="wrap"><h2 class="sc" data-rv>${T('dress', 'اللباس')}</h2>${dr.text ? `<p class="lead" data-rv="1">${esc(dr.text)}</p>` : ''}
        ${(dr.colors || []).length ? `<div class="lx-sw" data-rv="2">${dr.colors.map(c => `<i style="background:${esc(c)}" title="${esc(c)}"></i>`).join('')}</div>` : ''}
        ${dr.men ? `<div class="lx-dress"><div class="tx" data-rv><b>الرجال:</b><p>${esc(dr.men)}</p>${arrow(lineC, 1)}</div>${pol(photos[2], 0)}</div>` : ''}
        ${dr.women ? `<div class="lx-dress rev"><div class="tx" data-rv><b>السيدات:</b><p>${esc(dr.women)}</p>${arrow(lineC)}</div>${pol(photos[3], 1)}</div>` : ''}
        ${dr.note ? `<p data-rv>${esc(dr.note)}</p>` : ''}</div></section>`;
    }


    const faqs = (d.faq || []).filter(f => f && f.q && f.a);
    if (faqs.length) {
      S.faq = `<section><div class="wrap"><h2 class="sc" data-rv>${T('faq', 'قبل ما تجون')}</h2><div class="lx-faq" data-rv="1">${faqs.map((f, i) => `<details${i ? '' : ' open'}><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</div></div></section>`;
    }

    // RSVP
    S.rsvp = `<section id="rsvp"><div class="wrap"><div class="lx-card top" data-rv><svg class="lx-notch t" viewBox="0 0 90 16" aria-hidden="true" style="position:absolute;left:50%;top:-8px;width:90px;transform:translateX(-50%);background:var(--bg);padding:0 8px;box-sizing:content-box"><path d="M0 8H32M58 8H90" stroke="${lineC}" stroke-width="2.4" stroke-linecap="round"/><circle cx="45" cy="8" r="2.4" fill="${lineC}"/></svg>
      <form class="lx-form" novalidate><h2 class="sc">${T('rsvp', 'نرجو تأكيد الحضور')}</h2>${deadline ? `<p class="muted" style="text-align:center;margin:-6px 0 0">قبل ${esc(deadline.greg)}</p>` : ''}
        <div class="fa"><label for="wiName">الاسم</label><input id="wiName" name="name" autocomplete="name" value="${esc(g ? g.name : '')}" required>
        <label id="wiAttL">هل ستحضرون؟</label>
        <div class="seg" role="group" aria-labelledby="wiAttL"><button type="button" data-att="yes" aria-pressed="true">نعم، بكل سرور</button><button type="button" data-att="no" aria-pressed="false">للأسف، لن أستطيع</button></div></div>
        <div class="ifyes">
          <label for="wiSeats">عدد الحضور${g ? ` (محجوز لكم ${max})` : ''}</label>
          <select id="wiSeats" name="seats">${Array.from({ length: max }, (_, i) => `<option value="${i + 1}">${i + 1}</option>`).join('')}</select>
          ${rsvpEvents.length > 1 ? `<label>أي المناسبات ستحضرون؟</label>${rsvpEvents.map(e => `<div class="evrow"><span>${esc(e.name)}</span><div class="seg" data-ev="${esc(e.id)}"><button type="button" data-v="yes" aria-pressed="true">نعم</button><button type="button" data-v="no" aria-pressed="false">لا</button></div></div>`).join('')}` : ''}
          ${(d.questions || []).filter(q => !window.WaadCore.isChoice(q)).map(q => window.WaadCore.askHtml(q, esc)).join('')}
        </div>
        <div class="fc">${(d.questions || []).filter(q => window.WaadCore.isChoice(q)).map(q => window.WaadCore.askHtml(q, esc)).join('')}<label for="wiMsg">رسالة ${OW(d).to}</label><textarea id="wiMsg" name="msg" maxlength="500"></textarea></div>
        <div class="err" role="alert"></div>
        <button class="b pri">إرسال</button>
        <div class="done" role="status" hidden></div>
      </form>${notch(lineC)}</div></div></section>`;

    // wishes
    if (d.wishesOn) {
      S.wishes = `<section><div class="wrap"><h2 class="sc" data-rv>${T('wishes', 'تهاني الأحباب')}</h2><div class="wishes">${(pl.wishes || []).map(w => `<div class="wish" data-rv><b>${esc(w.name)}</b>${esc(w.text)}</div>`).join('') || '<p class="muted" data-rv>كونوا أول من يكتب تهنئة</p>'}</div>
        <form class="lx-card lx-form wf" data-rv="1" novalidate><label for="wiWN">اسمكم</label><input id="wiWN" maxlength="60" required><label for="wiWT">التهنئة</label><textarea id="wiWT" maxlength="400" required></textarea><div class="err" role="alert"></div><button class="b pri">أرسلوا التهنئة</button><div class="done" role="status" hidden></div>${notch(lineC)}</form></div></section>`;
    }

    // organiser
    if (d.contact && (d.contact.name || d.contact.phone)) {
      const ph = String(d.contact.phone || '').replace(/[^\d+]/g, '');
      S.contact = `<section><div class="wrap"><h2 class="sc" data-rv>${T('contact', 'للتنسيق والاستفسار')}</h2><p class="lead" data-rv="1">إذا كان عندكم أي سؤال، تواصلوا مع ${esc(d.contact.name)}</p>${ph ? `<a class="phone-big" data-rv="2" href="tel:${esc(ph)}">${esc(d.contact.phone)}</a><div class="btns" data-rv="2"><a class="b" href="https://wa.me/${esc(ph.replace('+', ''))}" target="_blank" rel="noopener">واتساب</a></div>` : ''}</div></section>`;
    }

    // photo band 2
    if (photos[4]) S.band2 = `<div class="lx-photo band" data-par data-rv><img src="${esc(photos[4])}" alt="صورة" loading="lazy"></div>`;

    // gallery (remaining photos as polaroids)
    const rest = photos.slice(5);
    if (rest.length) S.gallery = `<section><div class="wrap"><h2 class="sc" data-rv>${T('gallery', 'من قصتنا')}</h2>${rest.map((u, i) => `<div class="lx-pol ${i % 2 ? 'rv-l' : 'rv-r'}" data-rv style="width:78%;margin:${i ? '-20px' : '0'} ${i % 2 ? '0 0 0 auto' : 'auto 0 0'}"><img src="${esc(u)}" alt="" loading="lazy"></div>`).join('')}</div></section>`;

    // location map
    const loc = main && (main.address || main.venue);
    if (loc) {
      const q = encodeURIComponent([main.venue, main.address].filter(Boolean).join(' '));
      S.map = `<section><div class="wrap"><h2 class="sc" data-rv>${T('map', 'الموقع')}</h2><div class="lx-map" data-rv="1"><div class="fb"><b>${esc(main.venue)}</b><span class="muted">${esc(main.address)}</span>${main.map ? `<a class="b" href="${esc(main.map)}" target="_blank" rel="noopener">افتح الخريطة</a>` : ''}</div>${main.lat || d.mapEmbed === true ? `<iframe loading="lazy" title="خريطة ${esc(main.venue)}" referrerpolicy="no-referrer" src="https://maps.google.com/maps?q=${main.lat ? encodeURIComponent(main.lat) : q}&z=15&output=embed"></iframe>` : mapArt(tpl)}</div></div></section>`;
    }

    // closing
    if (window.WaadInjaz) window.WaadInjaz.base(S, d, T, esc, 'sc');
    if (d.story) S.story = `<section class="lx-story">${flimg('top', 'lx-story-rose')}<div class="wrap"><h2 class="sc" data-rv>${T('story', 'ومن هنا تبدأ حكايتنا')}</h2><p class="lead" data-rv="1">${esc(d.story).replace(/\n/g, '<br>')}</p><div class="lx-story-dt" data-rv="2">${esc(main ? dmy(main.date) : '')}</div></div></section>`;
    S.closing = `<footer class="lx-close"><div class="wrap">${sprig(tpl, 200, 0, 9).replace('class="lx-sprig"', 'class="lx-sprig" data-rv')}<p class="sc" data-rv="1">${esc(d.closing || 'نتمنى أن نراكم')}</p><p class="nm" data-rv="2">${NM(d, ' و', esc)}</p><div data-rv="3">${heartLine(lineC)}</div><p class="muted" style="margin-top:34px;font-size:13px">صُنعت بحب مع <b>وعد</b></p></div></footer>`;
    // custom sections added by the team
    const custom = s => {
      const ti = s.title ? `<h2 class="sc" data-rv>${esc(s.title)}</h2>` : '';
      if (s.custom === 'photo') return s.img ? `${s.title ? `<section style="padding-bottom:18px"><div class="wrap">${ti}</div></section>` : ''}<div class="lx-photo band" data-par data-rv><img src="${esc(s.img)}" alt="${esc(s.title || '')}" loading="lazy"></div>${s.text ? `<section style="padding-top:18px"><div class="wrap"><p class="lead" data-rv>${nl(s.text)}</p></div></section>` : ''}` : '';
      if (s.custom === 'quote') return s.text ? (s.title ? `<section style="padding-bottom:0"><div class="wrap">${ti}</div></section>` : '') + quoteBand(tpl, nl(s.text)) : '';
      return (ti || s.text || s.img) ? `<section><div class="wrap">${ti}${s.text ? `<p class="lead" data-rv="1">${nl(s.text)}</p>` : ''}${s.img ? `<div class="lx-pol rv-r" data-rv style="width:86%;margin:22px auto 0"><img src="${esc(s.img)}" alt="" loading="lazy"></div>` : ''}</div></section>` : '';
    };
    if (tpl.st && window.WaadStudio) window.WaadStudio.patch(S, { pl, tpl, d, g, esc, nl, fmt, gcal, NM, OW, dmy, place, main, first, events, photos, cover, T, titles });
    h = order.filter(s => s.on !== false).map(s => window.WaadWide.mark(s.custom ? 'custom' : s.id, s.custom ? custom(s) : S[s.id])).join('\n');
    if (d.music) h += `<button class="mus" type="button" aria-label="تشغيل الموسيقى" aria-pressed="false"><svg class="pl" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg><svg class="pz" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg></button>`;
    return h;
  }

  // gentle parallax on photo bands, scoped to the scrolling container
  function parallax(wi, scroller) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const els = [...wi.querySelectorAll('[data-par]')].map(b => b.querySelector('img,.lx-scene')).filter(Boolean);
    if (!els.length) return;
    const sc = scroller || window;
    let raf = 0;
    const run = () => {
      raf = 0;
      const vh = scroller ? scroller.clientHeight : innerHeight;
      const top0 = scroller ? scroller.getBoundingClientRect().top : 0;
      els.forEach(el => { const r = el.parentNode.getBoundingClientRect(); const c = (r.top - top0 + r.height / 2 - vh / 2) / vh; if (Math.abs(c) < 1.5) el.style.translate = `0 ${(c * -7).toFixed(2)}%`; });
    };
    const on = () => { if (!wi.isConnected) { sc.removeEventListener('scroll', on); return; } if (!raf) raf = requestAnimationFrame(run); };
    sc.addEventListener('scroll', on, { passive: true }); run();
  }

  // the «wreath» opening: a floral ring over a darkened photo, button «اكتشفوا التفاصيل»
  function openingHtml(tpl, o, coverUrl) {
    const p = tpl.p;
    return `<div class="bk${coverUrl ? ' img' : ''}"${coverUrl ? ` style="background-image:url('${String(coverUrl).replace(/['"()\\]/g, '')}')"` : ''}></div>${o.to ? `<div class="to">${o.to}</div>` : ''}
      <div class="disc"><div class="face" style="background:${p.card};color:${p.ink}"><div class="t">أنتم مدعوون!</div><p>شاركونا لنجعل هذا اليوم<br>لا يُنسى</p><button type="button" class="go" style="background:var(--dk);color:#fff">اكتشفوا التفاصيل</button></div>${wreath(tpl, 400, 21)}</div>`;
  }

  window.WaadLuxe = { build, parallax, openingHtml, wreath, sprig, scene, ensureCss };
})();

;
/* Waad — «studio» designs: four editorial layouts built on the luxe engine.
   bustan (split hero, olive & cream, photo events), qamaria (frosted circle, zigzag bands, heart frames),
   lilac (full-photo hero, gold frame, numbered programme), ghusn (arch photo, soft blobs, notebook events).
   Each replaces some of the luxe sections; RSVP, wishes, contact, map and dress keep the luxe hooks. */
(function () {
  'use strict';

  // ---------- line icons (original, 48×48, stroke = currentColor) ----------
  const I = {
    cal: '<rect x="8" y="11" width="32" height="29" rx="4"/><path d="M8 19h32M16 7v8M32 7v8"/><path d="M15 26h4M22 26h4M29 26h4M15 32h4M22 32h4"/>',
    pin: '<path d="M24 42s-12-11.5-12-21a12 12 0 0 1 24 0c0 9.5-12 21-12 21z"/><circle cx="24" cy="21" r="4.5"/>',
    suit: '<path d="M17 8l7 7 7-7M17 8l-7 5v27h28V13l-7-5"/><path d="M24 15v25M20 40l4-13 4 13"/><path d="M17 8l-1 12 8-5M31 8l1 12-8-5"/>',
    rings: '<circle cx="19" cy="28" r="10"/><circle cx="29" cy="28" r="10"/><path d="M21 14l3-5 3 5-3 3z"/>',
    glass: '<path d="M12 8h9l-1 10a3.5 3.5 0 0 1-7 0zM27 8h9l-1 10a3.5 3.5 0 0 1-7 0z"/><path d="M16.5 22v14M31.5 22v14M12 37h9M27 37h9"/><path d="M22 6l2-2 2 2"/>',
    plate: '<ellipse cx="24" cy="30" rx="17" ry="7"/><path d="M13 29c0-7 5-12 11-12s11 5 11 12"/><path d="M24 12v5M21 12h6"/>',
    cake: '<path d="M10 40h28V30H10zM13 30v-7h22v7M17 23v-6h14v6"/><path d="M24 17v-5M24 9a1.5 1.5 0 0 1 0-3"/>',
    music: '<path d="M18 34V12l18-4v22"/><circle cx="14" cy="34" r="4"/><circle cx="32" cy="30" r="4"/>',
    heart: '<path d="M24 39S8 29.5 8 18.5A8 8 0 0 1 24 15a8 8 0 0 1 16 3.5C40 29.5 24 39 24 39z"/>',
    bouquet: '<circle cx="18" cy="14" r="5"/><circle cx="30" cy="14" r="5"/><circle cx="24" cy="9" r="5"/><circle cx="24" cy="19" r="4"/><path d="M19 22l5 20 5-20M16 26l8 4 8-4"/>',
    leaf: '<path d="M8 40C14 26 26 14 40 8"/><path d="M16 31c-4-1-6-5-5-9 4 0 7 3 5 9zM22 25c-1-4 1-8 5-9 1 4-1 8-5 9zM28 19c-1-4 1-7 5-8 1 4-1 7-5 8zM20 33c3-2 8-2 10 1-3 3-7 2-10-1zM26 27c3-2 7-2 9 1-3 2-7 2-9-1z"/>'
  };
  const icon = (k, cls) => `<svg class="sti${cls ? ' ' + cls : ''}" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[k] || I.heart}</svg>`;
  const iconFor = t => /كتاب|عقد|ملكة|خطوب/.test(t) ? 'rings' : /حلو|كيك|قالب|ختام/.test(t) ? 'cake' : /عشاء|غداء|طعام|عزيمة/.test(t) ? 'plate' : /زف|رقص|سهرة|حفل|استقبال/.test(t) ? 'glass' : /موسيق|دبك/.test(t) ? 'music' : 'heart';

  // a swirl with a small heart, drawn for «قمرية» titles (encoded once for CSS)
  const SWIRL = c => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 40"><g fill="none" stroke="${c}" stroke-width="1.5" stroke-linecap="round"><path d="M100 26C80 26 70 12 52 14S30 34 16 28 12 12 22 12 30 24 22 26"/><path d="M100 26C120 26 130 12 148 14S170 34 184 28 188 12 178 12 170 24 178 26"/></g><path d="M100 22s-7-4.5-7-9a3.6 3.6 0 0 1 7-1.2A3.6 3.6 0 0 1 107 13c0 4.5-7 9-7 9z" fill="#E35D63"/></svg>`;
  const uri = s => 'url("data:image/svg+xml,' + encodeURIComponent(s) + '")';
  const HEARTM = uri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 92"><path d="M50 92S0 60 0 27A25 25 0 0 1 50 14a25 25 0 0 1 50 13c0 33-50 65-50 65z"/></svg>');
  const ZIG = uri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 10" preserveAspectRatio="none"><path d="M0 10L10 0L20 10Z"/></svg>');
  const ZIGD = uri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 10" preserveAspectRatio="none"><path d="M0 0L10 10L20 0Z"/></svg>');

  const CSS = `
  /* ===== shared ===== */
  .wi.st .sti{width:46px;height:46px;display:block;margin:0 auto}
  .wi.st .names.rv{clip-path:none!important;opacity:1!important;filter:none!important;transform:none!important}
  .wi.st .nw{display:inline-block;opacity:0;filter:blur(10px);translate:0 .25em;transition:opacity 1s ease,filter 1.1s ease,translate 1.2s cubic-bezier(.16,1,.3,1);transition-delay:calc(var(--i,0) * 180ms + .15s)}
  .wi.st .rv-in .nw{opacity:1;filter:none;translate:0 0}
  .wi.st .st-btns{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:14px}
  .wi.st [data-exp]{overflow:hidden}
  @media(prefers-reduced-motion:reduce){.wi.st .nw{opacity:1;filter:none;translate:0 0;transition:none}}

  /* ===== بستان ===== */
  .st-bustan{--olv:var(--dk)}
  .st-bustan .st-nav{display:flex;align-items:center;gap:16px;padding:16px 22px;border-bottom:1px solid color-mix(in srgb,var(--ink) 22%,transparent);font-size:13px}
  .st-bustan .st-nav .mono{font-family:var(--fs);font-size:22px;margin-inline-end:auto;direction:rtl}
  .st-bustan .st-nav a{color:var(--ink);text-decoration:none;opacity:.8}
  .st-bustan .st-split{display:grid;grid-template-columns:1fr;align-items:stretch}
  .st-bustan .st-tx{padding:46px 22px 40px;display:flex;flex-direction:column;align-items:center;justify-content:center}
  .st-bustan .names{font-family:var(--fs);font-size:clamp(46px,15cqi,78px);line-height:1.15;color:var(--ink);margin:6px 0 12px}
  .st-bustan .names i{font-style:normal;display:block;font-size:.55em;opacity:.7}
  .st-bustan .st-date{font-family:var(--fd);font-size:clamp(18px,5.4cqi,22px);margin:0 0 18px}
  .st-bustan .st-out{display:inline-block;border:1px solid var(--ink);color:var(--ink);padding:9px 22px;font-size:14px;letter-spacing:.5px;text-decoration:none;transition:background .3s,color .3s}
  .st-bustan .st-out:hover{background:var(--ink);color:var(--bg)}
  .st-bustan .st-ph{position:relative;min-height:clamp(420px,125cqi,640px);overflow:hidden}
  .st-bustan .st-ph img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;animation:stUp 1.6s cubic-bezier(.16,1,.3,1) both .3s}
  @keyframes stUp{from{transform:translateY(14%) scale(1.06);opacity:0}}
  @container (min-width:760px){.st-bustan .st-split{grid-template-columns:1fr 1fr;min-height:640px}.st-bustan .st-ph{min-height:0}}
  .st-bustan .st-dark{background:var(--olv);color:#F3EADF;padding:64px 0}
  .st-bustan .st-dark h2.sc{color:#F3EADF}
  .st-bustan .st-quote{font-family:var(--fd);font-size:clamp(23px,7cqi,32px);line-height:1.55;margin:0 0 34px}
  .st-bustan .st-rows{list-style:none;margin:0;padding:0;text-align:start}
  .st-bustan .st-rows li{display:flex;align-items:center;gap:16px;padding:16px 4px;border-bottom:1px solid rgba(243,234,223,.3);font-size:15px}
  .st-bustan .st-rows li .sti{width:40px;height:40px;margin:0;flex:none;opacity:.9}
  .st-bustan .st-rows li span{margin-inline-start:auto;text-align:end}
  .st-bustan .st-evs{background:var(--olv);padding:0 0 30px}
  .st-bustan .st-evs>.wrap>h2.sc{color:#F3EADF;padding-top:10px}
  .st-bustan .st-ev{position:relative;min-height:clamp(480px,140cqi,640px);display:grid;place-items:center;padding:40px 18px;margin:0 0 4px;isolation:isolate}
  .st-bustan .st-ev>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-1}
  .st-bustan .st-ev.noimg{background:color-mix(in srgb,var(--olv) 82%,#000)}
  .st-bustan .st-evc{background:var(--olv);color:#F3EADF;width:min(330px,88%);padding:22px 20px 24px;box-shadow:0 30px 60px -30px rgba(0,0,0,.6)}
  .st-bustan .st-evc .t{font-family:var(--fd);font-size:clamp(24px,7cqi,30px);padding-bottom:12px;border-bottom:1px solid rgba(243,234,223,.35);margin-bottom:16px;direction:rtl}
  .st-bustan .st-evc h3{font-family:var(--fb);font-weight:600;font-size:17px;margin:12px 0 6px;color:#F3EADF}
  .st-bustan .st-evc p{margin:2px 0;font-size:14px;color:rgba(243,234,223,.85)}
  .st-bustan .st-evc .b{border-color:rgba(243,234,223,.6);color:#F3EADF;background:transparent}
  .st-bustan .st-steps{display:flex;flex-direction:column;align-items:center}
  .st-bustan .st-step b{display:block;font-family:var(--fd);font-weight:400;font-size:clamp(22px,6.6cqi,28px);direction:rtl}
  .st-bustan .st-step span{color:var(--mu);font-size:15px}
  .st-bustan .st-vl{display:block;width:1px;height:70px;background:var(--ink);margin:14px 0;transform-origin:top;scale:1 0;transition:scale 1.2s cubic-bezier(.65,0,.35,1)}
  .st-bustan .st-vl.rv-in{scale:1 1}
  .st-bustan .st-story{padding:60px 0}
  .st-bustan .st-story .lead{font-family:var(--fd);font-size:clamp(20px,6cqi,26px)}
  .st-bustan .st-band{position:relative;height:clamp(380px,110cqi,560px)}
  .st-bustan .st-band img{width:100%;height:100%;object-fit:cover;display:block}
  .st-bustan .st-close{position:relative;padding:70px 18px;isolation:isolate}
  .st-bustan .st-close>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-1;filter:saturate(.8)}
  .st-bustan .st-close .c{background:var(--olv);color:#F3EADF;max-width:460px;margin:auto;padding:34px 22px 22px}
  .st-bustan .st-close .c small{display:block;font-size:13px;opacity:.85;margin:14px 0 4px}
  .st-bustan .st-close .nm{font-family:var(--fs);font-size:clamp(34px,10cqi,46px);line-height:1.25;margin:0 0 20px}
  .st-bustan .st-close nav{display:flex;justify-content:space-between;gap:10px;border-top:1px solid rgba(243,234,223,.35);padding-top:16px;font-size:14px}
  .st-bustan .st-close nav a{color:#F3EADF;text-decoration:none}
  .st-bustan .st-close .mk{font-size:12px;opacity:.7;margin-top:18px}
  .st-bustan .lx-card{border-radius:0}
  .st-bustan .b,.st-bustan .lx-form input,.st-bustan .lx-form select,.st-bustan .lx-form textarea{border-radius:0}

  /* ===== قمرية ===== */
  .st-qamaria h2.sc{padding-top:44px;background:${uri(SWIRL('#9A9194'))} top center/150px auto no-repeat}
  .st-qamaria .st-hero{position:relative;min-height:min(100svh,860px);display:grid;place-items:center;padding:40px 16px;overflow:hidden;isolation:isolate}
  .st-qamaria .st-hero>img{position:absolute;inset:-6% 0;width:100%;height:112%;object-fit:cover;z-index:-2}
  .st-qamaria .st-hero:after{content:"";position:absolute;inset:0;background:linear-gradient(rgba(255,255,255,.12),rgba(255,255,255,.28));z-index:-1}
  .st-qamaria .q-disc{position:relative;width:min(88cqi,430px);aspect-ratio:1;border-radius:50%;background:rgba(255,255,255,.76);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);display:grid;place-items:center;box-shadow:0 30px 80px -30px rgba(80,40,50,.45);animation:qIn 1.4s cubic-bezier(.16,1,.3,1) both .2s}
  @keyframes qIn{from{scale:.7;opacity:0}}
  .st-qamaria .q-disc .sw{position:absolute;left:50%;width:72%;translate:-50% 0;color:#9A9194}
  .st-qamaria .q-disc .sw.t{top:9%}.st-qamaria .q-disc .sw.bm{bottom:9%}
  .st-qamaria .q-nm{position:relative;width:74%;height:42%;font-family:var(--fs);color:var(--ink)}
  .st-qamaria .q-nm .a,.st-qamaria .q-nm .c{position:absolute;font-size:clamp(30px,10cqi,48px);line-height:1}
  .st-qamaria .q-nm .a{top:4%;right:4%}.st-qamaria .q-nm .c{bottom:4%;left:4%}
  .st-qamaria .q-nm .amp{position:absolute;top:2%;left:30%;color:var(--ac);font-size:clamp(34px,11cqi,52px);font-family:Georgia,serif}
  .st-qamaria .q-nm .ln{position:absolute;left:16%;right:16%;top:50%;height:1.4px;background:var(--ac);rotate:-32deg;transform-origin:center}
  .st-qamaria .q-disc::after{content:'';position:absolute;inset:3.5%;border-radius:50%;pointer-events:none;opacity:.5;background:repeating-conic-gradient(from -1deg,var(--ac) 0 2deg,transparent 2deg 30deg);-webkit-mask:radial-gradient(circle closest-side,transparent calc(100% - 9px),#000 calc(100% - 8px));mask:radial-gradient(circle closest-side,transparent calc(100% - 9px),#000 calc(100% - 8px))}
  .st-qamaria .q-nm .ln{animation:qHand 60s steps(60) infinite 1.6s}
  .st-qamaria .q-nm .hrt{animation:qTick 1s ease-out infinite 1.6s}
  @keyframes qHand{from{rotate:-32deg}to{rotate:328deg}}
  @keyframes qTick{0%{scale:1.18}35%,100%{scale:1}}
  @media (prefers-reduced-motion:reduce){.st-qamaria .q-nm .ln,.st-qamaria .q-nm .hrt{animation:none}}
  .st-qamaria .q-nm .hrt{position:absolute;left:50%;top:50%;translate:-50% -50%;width:22px;height:20px;color:var(--ac);background:var(--bg);border-radius:50%;padding:3px}
  .st-qamaria .q-nm small{position:absolute;font-size:10px;letter-spacing:1.5px;color:var(--mu);font-family:var(--fb)}
  .st-qamaria .q-nm small.l{top:48%;right:6%}.st-qamaria .q-nm small.r{top:48%;left:6%}
  .st-qamaria .q-to{position:absolute;top:22px;left:50%;translate:-50% 0;background:rgba(255,255,255,.86);padding:5px 16px;border-radius:30px;font-size:14px}
  .st-qamaria .q-cpl{display:grid;grid-template-columns:1fr 46px 1fr;align-items:start;gap:4px;margin:8px 0 22px}
  .st-qamaria .q-cpl figure{margin:0}
  .st-qamaria .q-cpl img{width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:999px 999px 14px 14px;display:block}
  .st-qamaria .q-cpl figcaption{font-family:var(--fd);font-size:19px;margin-top:10px}
  .st-qamaria .q-cpl figcaption small{display:block;color:var(--ac);font-size:11px;letter-spacing:2px;font-family:var(--fb)}
  .st-qamaria .q-dots{display:flex;flex-direction:column;align-items:center;gap:9px;padding-top:30px;color:var(--ac)}
  .st-qamaria .q-dots i{width:9px;height:8px;background:currentColor;-webkit-mask:${HEARTM} center/contain no-repeat;mask:${HEARTM} center/contain no-repeat;opacity:.35}
  .st-qamaria .q-dots i:first-child{width:26px;height:24px;opacity:1}
  .st-qamaria .q-dots i{color:color-mix(in srgb,var(--ac) 45%,#fff);transition:opacity .45s ease,color .45s ease,transform .5s cubic-bezier(.34,1.8,.64,1)}
  .st-qamaria .q-dots i.on{opacity:1;color:var(--ac);transform:scale(1.35)}
  .st-qamaria .q-dots i:first-child{color:color-mix(in srgb,var(--ac) 55%,#fff);transform:none}
  .st-qamaria .q-dots.full i:first-child{color:var(--ac);animation:qBeat 1.3s ease-in-out infinite}
  @keyframes qBeat{0%,60%,100%{transform:scale(1)}15%{transform:scale(1.22)}30%{transform:scale(.96)}45%{transform:scale(1.12)}}
  @media (prefers-reduced-motion:reduce){.st-qamaria .q-dots i{transition:none}.st-qamaria .q-dots i.on{transform:none}.st-qamaria .q-dots.full i:first-child{animation:none}}
  .st-qamaria .q-band{position:relative;color:#fff;padding:70px 0;isolation:isolate;-webkit-mask:${ZIG} top left/22px 11px repeat-x,${ZIGD} bottom left/22px 11px repeat-x,linear-gradient(#000,#000) center/100% calc(100% - 20px) no-repeat;mask:${ZIG} top left/22px 11px repeat-x,${ZIGD} bottom left/22px 11px repeat-x,linear-gradient(#000,#000) center/100% calc(100% - 20px) no-repeat}
  .st-qamaria .q-band>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-2}
  .st-qamaria .q-band:after{content:"";position:absolute;inset:0;background:rgba(24,18,24,.72);z-index:-1}
  .st-qamaria .q-band.plain{background:#1F1A1E}
  .st-qamaria .q-band h2.sc{color:#fff;letter-spacing:1px;background-image:none;padding-top:0}
  .st-qamaria .q-band h2.sc:after{content:"";display:block;width:40px;height:2px;background:#fff;margin:12px auto 0}
  .st-qamaria .q-band .cd b,.st-qamaria .q-band .cd span,.st-qamaria .q-band .cd em{color:#fff}
  .st-qamaria .q-band .verse{font-family:var(--fd);font-style:normal;font-size:clamp(18px,5.6cqi,23px);line-height:1.8;margin:0}
  .st-qamaria .q-boxes{display:grid;gap:14px}
  @container (min-width:640px){.st-qamaria .q-boxes{grid-template-columns:repeat(2,1fr)}}
  .st-qamaria .q-box{border:1px solid color-mix(in srgb,var(--ink) 16%,transparent);padding:22px 16px;background:var(--card)}
  .st-qamaria .q-box h3{color:var(--ac);font-family:var(--fd);font-size:18px;letter-spacing:.5px;margin:0 0 8px}
  .st-qamaria .q-box p{margin:2px 0;font-size:14px;color:var(--mu)}
  .st-qamaria .q-box b{color:var(--ink)}
  .st-qamaria .q-hearts{display:grid;grid-template-columns:repeat(2,1fr);gap:18px 12px}
  .st-qamaria .q-hearts figure{margin:0;filter:drop-shadow(0 10px 16px rgba(120,60,70,.25))}
  .st-qamaria .q-hearts img{width:100%;aspect-ratio:100/92;object-fit:cover;display:block;-webkit-mask:${HEARTM} center/contain no-repeat;mask:${HEARTM} center/contain no-repeat}
  .st-qamaria .q-hearts figure:nth-child(3n){grid-column:span 2;width:62%;margin:auto}
  .st-qamaria .b.pri{border-radius:30px}
  .st-qamaria .q-end .nm{font-family:var(--fs);font-size:clamp(34px,10cqi,46px);margin:6px 0}

  /* ===== ليلك ===== */
  .st-lilac .st-hero{position:relative;min-height:min(100svh,880px);display:grid;place-items:center;color:#fff;isolation:isolate;overflow:hidden;padding:60px 18px}
  .st-lilac .st-hero>img{position:absolute;inset:-5% 0;width:100%;height:110%;object-fit:cover;z-index:-2;animation:lxKen 26s ease-in-out infinite alternate}
  .st-lilac .st-hero:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(30,20,20,.25),rgba(30,20,20,.5));z-index:-1}
  .st-lilac .st-hero.noimg{background:linear-gradient(160deg,var(--ac),var(--dk))}
  .st-lilac .names{font-family:var(--fs);color:#fff;font-size:clamp(48px,16cqi,84px);line-height:1.2;text-shadow:0 4px 30px rgba(0,0,0,.25);margin:0}
  .st-lilac .names i{font-style:normal;font-size:.6em;opacity:.85}
  .st-lilac .l-cap{letter-spacing:4px;font-size:clamp(12px,3.6cqi,15px);margin-top:12px;opacity:.95}
  .st-lilac .l-to{display:inline-block;border:1px solid rgba(255,255,255,.6);padding:4px 16px;border-radius:30px;font-size:14px;margin-bottom:16px}
  .st-lilac .l-heart{position:absolute;bottom:34px;left:50%;translate:-50% 0;width:26px;color:#fff;animation:lBeat 1.8s ease-in-out infinite}
  @keyframes lBeat{50%{scale:1.18}}
  .st-lilac .l-scr{font-family:var(--fs);color:var(--ac);font-size:clamp(22px,7cqi,30px);line-height:1.4;margin:0}
  .wi.st-lilac h2.sc,.wi.st-lilac .l-ttl{line-height:1.5;font-family:var(--fd);letter-spacing:2px;font-size:clamp(22px,6.6cqi,28px)!important;margin:4px 0 18px}
  .st-lilac .l-intro{padding:56px 0 30px}
  .st-lilac .l-intro .l-scr{font-size:clamp(28px,9cqi,40px)}
  .st-lilac .st-frame{position:relative;width:78%;margin:10px auto 40px}
  .st-lilac .st-frame:before{content:"";position:absolute;inset:-18px -18px auto auto;width:70%;height:70%;background:radial-gradient(color-mix(in srgb,var(--ac) 55%,transparent) 1.3px,transparent 1.6px) 0 0/12px 12px;z-index:0}
  .st-lilac .st-frame:after{content:"";position:absolute;inset:16px -16px -16px 16px;border:3px solid var(--ac);z-index:0}
  .st-lilac .st-frame img{position:relative;z-index:1;width:100%;aspect-ratio:4/5;object-fit:cover;display:block}
  .st-lilac .st-frame>.mseal{top:auto;bottom:-30px;inset-inline-start:auto;inset-inline-end:-30px;z-index:3}
  .st-lilac .l-band{position:relative;color:#fff;padding:70px 18px;isolation:isolate;overflow:hidden}
  .st-lilac .l-band>img{position:absolute;inset:-8% 0;width:100%;height:116%;object-fit:cover;z-index:-2}
  .st-lilac .l-band:after{content:"";position:absolute;inset:0;background:rgba(40,28,26,.5);z-index:-1}
  .st-lilac .l-band.noimg{background:var(--dk)}
  .st-lilac .l-band .l-scr{color:#fff;font-size:clamp(28px,9cqi,40px);margin-bottom:12px}
  .st-lilac .l-band .cd b,.st-lilac .l-band .cd span,.st-lilac .l-band .cd em{color:#fff}
  .st-lilac .l-band .big{font-family:var(--fb);font-weight:700;font-size:clamp(30px,9cqi,42px);letter-spacing:2px;direction:ltr}
  .st-lilac .l-band .sti{color:#fff;width:30px;height:30px}
  .st-lilac .l-org{display:grid;grid-template-columns:repeat(2,1fr);gap:1px;background:color-mix(in srgb,var(--ink) 12%,transparent);border:1px solid color-mix(in srgb,var(--ink) 12%,transparent);text-align:start}
  .st-lilac .l-org>div{background:var(--card);padding:22px 16px}
  .st-lilac .l-org .n{font-family:var(--fd);font-size:clamp(40px,12cqi,54px);line-height:1;color:transparent;-webkit-text-stroke:1.2px var(--ac);display:block;margin-bottom:10px}
  .st-lilac .l-org h3{font-family:var(--fd);font-size:16px;letter-spacing:1px;margin:0 0 6px}
  .st-lilac .l-org p{margin:2px 0;font-size:13.5px;color:var(--mu)}
  .st-lilac .l-org a{color:var(--ac);font-size:13px}
  .st-lilac .lx-card{border-radius:2px}

  /* ===== غصن ===== */
  .st-ghusn .st-hero{position:relative;overflow:hidden;padding:30px 0 40px;isolation:isolate}
  .st-ghusn .g-blob{position:absolute;z-index:-1;color:color-mix(in srgb,var(--ac) 40%,#C9CEC2)}
  .st-ghusn .g-blob.ba{top:-12%;inset-inline-start:-34%;width:82%;opacity:.5}
  .st-ghusn .g-blob.bb{bottom:-10%;inset-inline-end:-36%;width:76%;opacity:.45}
  .st-ghusn .g-art{position:relative;width:min(76%,340px);margin:10px auto 0}
  .st-ghusn .g-arch{position:relative;border-radius:50% 50% 26px 26px/34% 34% 26px 26px;overflow:hidden;aspect-ratio:3/4.1;box-shadow:0 30px 60px -36px rgba(40,50,30,.6)}
  .st-ghusn .g-arch img{width:100%;height:100%;object-fit:cover;display:block}
  .st-ghusn .g-arch .wv{position:absolute;inset:0;width:100%;height:100%;color:#fff}
  .st-ghusn .g-arch .wv path{stroke-dasharray:900;stroke-dashoffset:900;animation:gDraw 3s ease forwards 1s}
  @keyframes gDraw{to{stroke-dashoffset:0}}
  .st-ghusn .g-sm{position:absolute;z-index:2;width:34%;height:auto!important;aspect-ratio:1;border-radius:50%;object-fit:cover;border:5px solid var(--bg);box-shadow:0 12px 26px -14px rgba(0,0,0,.4)}
  .st-ghusn .g-sm.sa{top:6%;inset-inline-end:-14%}.st-ghusn .g-sm.sb{bottom:8%;inset-inline-start:-14%}
  .st-ghusn .g-line{position:absolute;top:-6%;inset-inline-start:-22%;width:48%;color:var(--ac);opacity:.7}
  .st-ghusn .g-tag{display:inline-block;border:1px solid color-mix(in srgb,var(--ink) 30%,transparent);padding:4px 18px;font-family:var(--fs);font-size:clamp(20px,6cqi,26px);margin-top:26px}
  .st-ghusn .g-save{font-family:var(--fs);font-size:clamp(40px,13cqi,62px);line-height:1.2;margin:10px 0 4px;color:var(--ink)}
  .st-ghusn .g-sub{color:var(--mu);margin:0}
  .st-ghusn .g-sprig{width:110px;color:#B98C8C;margin:12px auto 0}
  .st-ghusn h2.sc{font-family:var(--fs)}
  .st-ghusn .g-eye{display:block;color:#B98C8C;font-size:14px;margin-bottom:-4px}
  .st-ghusn .g-blobcard{position:relative;background:var(--soft);border-radius:58% 42% 52% 48%/44% 52% 48% 56%;padding:46px 30px;margin:8px 0}
  .st-ghusn .g-book{display:grid;grid-template-columns:1fr;background:var(--card);margin:0 0 26px;box-shadow:0 24px 50px -34px rgba(40,50,30,.5);text-align:start;position:relative}
  .st-ghusn .g-book img{width:100%;aspect-ratio:4/3;object-fit:cover;display:block;padding:12px 12px 0;box-sizing:border-box}
  .st-ghusn .g-book .pg{position:relative;padding:26px 22px 24px}
  .st-ghusn .g-book .pg:before{content:"";position:absolute;top:-7px;left:16px;right:16px;height:14px;background:radial-gradient(circle at 7px 7px,transparent 3.5px,color-mix(in srgb,var(--ink) 55%,transparent) 3.8px,color-mix(in srgb,var(--ink) 55%,transparent) 5px,transparent 5.3px) 0 0/18px 14px repeat-x}
  .st-ghusn .g-book h3{font-family:var(--fs);font-weight:400;font-size:clamp(24px,7cqi,30px);margin:0 0 6px}
  .st-ghusn .g-book p{margin:2px 0;color:var(--mu);font-size:14px}
  .st-ghusn .g-note{position:absolute;top:-16px;inset-inline-end:16px;background:#F4E3DF;padding:12px 12px 8px;font-family:var(--fs);font-size:15px;line-height:1.2;text-align:center;rotate:-8deg;box-shadow:0 6px 12px -8px rgba(0,0,0,.4);z-index:2}
  .st-ghusn .g-note:before{content:"";position:absolute;top:-12px;left:50%;width:10px;height:24px;border:1.6px solid #9AA08F;border-radius:6px;translate:-50% 0}
  .st-ghusn .g-book .sti{width:64px;height:64px;color:var(--ac);opacity:.55;margin:12px 0 0}
  @container (min-width:700px){.st-ghusn .g-book{grid-template-columns:1fr 1fr}.st-ghusn .g-book img{aspect-ratio:auto;height:100%;padding:12px}}
  .st-ghusn .gal{display:grid;grid-template-columns:repeat(2,1fr);gap:12px}
  .st-ghusn .gal img{width:100%;aspect-ratio:3/4;object-fit:cover;border:8px solid #fff;box-sizing:border-box;box-shadow:0 14px 28px -20px rgba(0,0,0,.45)}
  .st-ghusn .gal img:nth-child(even){margin-top:40px}
  .st-ghusn .b,.st-ghusn .lx-card{border-radius:22px}

  /* ===== opening «sketch»: a line drawing traces itself ===== */
  .op-sketch{display:grid;place-items:center;text-align:center}
  .op-sketch svg{width:min(150px,40vw);overflow:visible}
  .op-sketch svg path,.op-sketch svg circle{fill:none;stroke-width:1.4;stroke-linecap:round;stroke-dasharray:600;stroke-dashoffset:600;animation:gDraw 2.6s cubic-bezier(.65,0,.35,1) forwards}
  .op-sketch svg .r2{animation-delay:.5s}.op-sketch svg .r3{animation-delay:1s}.op-sketch svg .r4{animation-delay:1.4s}
  .op-sketch .nm{font-family:var(--fs);font-size:min(44px,11vw);margin-top:18px;opacity:0;animation:fadeIn 1s 2s forwards}
  .op-sketch .hint{opacity:0;animation:fadeIn 1s 2.6s forwards}
  .op-sketch.go{animation:opOut .9s ease forwards}
  @keyframes opOut{to{opacity:0;visibility:hidden}}
  @keyframes fadeIn{to{opacity:1}}
  @media(prefers-reduced-motion:reduce){.op-sketch svg path,.op-sketch svg circle{animation:none;stroke-dashoffset:0}.op-sketch .nm,.op-sketch .hint{animation:none;opacity:1}}
  `;
  let cssDone = false;
  function ensureCss() { if (cssDone) return; cssDone = true; const s = document.createElement('style'); s.id = 'waad-studio-css'; s.textContent = CSS; document.head.appendChild(s); }

  const BLOB = ['M60 8C96 -6 150 12 160 52S138 130 96 140 8 132 4 88 24 22 60 8Z', 'M48 14C84 0 152 6 164 48S150 128 104 142 14 140 6 96 12 28 48 14Z'];
  const blob = (k, i) => `<svg class="g-blob b${k}" viewBox="0 0 170 150" aria-hidden="true"><path fill="currentColor" opacity=".55" d="${BLOB[i]}"/><circle cx="${i ? 150 : 24}" cy="${i ? 20 : 132}" r="12" fill="currentColor" opacity=".7"/></svg>`;
  const waves = '<svg class="wv" viewBox="0 0 300 410" preserveAspectRatio="none" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M-10 120C40 90 80 150 130 120S220 70 310 110"/><path d="M-10 136C40 106 80 166 130 136S220 86 310 126" stroke-width="1.4"/><path d="M-10 380C60 330 120 400 190 350S270 330 310 340"/></svg>';
  const lineFlower = '<svg class="g-line" viewBox="0 0 120 160" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M60 160C58 110 66 70 90 30"/><path d="M90 30c-10-14-4-26 6-28 8 6 6 20-6 28zM90 30c14-6 26 0 28 10-8 8-22 4-28-10zM74 70c-16-4-22-16-18-26 12 0 20 12 18 26zM68 104c14-10 28-8 32 2-8 10-24 8-32-2z"/></svg>';

  // names word by word (each name its own span) for the hero reveal
  const nwords = (d, NM, esc, amp) => {
    let i = 0;
    return NM(d, `\u0001`, x => esc(x)).split('\u0001').map(n => `<span class="nw" style="--i:${i++}">${n}</span>`).join(amp ? `<i class="nw" style="--i:${i++}">${amp}</i>` : ' ');
  };

  // replace sections of the luxe set S with the studio design of tpl.st
  function patch(S, c) {
    ensureCss();
    const { tpl, d, g, esc, nl, fmt, gcal, NM, OW, dmy, place, main, events, photos, T, titles } = c;
    const st = tpl.st;
    const cover = c.cover;
    const day = main ? fmt(main.date, main.time, d.months) : null;
    const where = main ? [main.venue, place(d)].filter(Boolean).join('، ') : place(d);
    const ph = i => photos[i] || '';
    const art = ['pergola', 'coast', 'como', 'villa', 'cliffs', 'venice'];
    const pic = (i, alt) => ph(i) ? `<img src="${esc(ph(i))}" alt="${alt || ''}" loading="lazy">` : '';
    const evBtns = e => `<div class="st-btns">${e.map ? `<a class="b" href="${esc(e.map)}" target="_blank" rel="noopener">الخريطة</a>` : ''}<a class="b" href="${esc(gcal(e, d))}" target="_blank" rel="noopener">أضف للتقويم</a></div>`;
    const pair = OW(d).pair !== false && d.groom;
    const dr = d.dress || {};

    if (st === 'bustan') {
      const mono = esc(NM(d, ' & ', x => (x || ' ')[0]));
      S.hero = `<header class="lx-hero st-hero" style="padding:0">
        <nav class="st-nav" aria-label="أقسام الدعوة"><span class="mono">${mono}</span><a href="#st-day">الموعد</a>${d.story ? '<a href="#st-story">حكايتنا</a>' : ''}<a href="#rsvp">الحضور</a></nav>
        <div class="st-split"><div class="st-tx">
          ${g ? `<div class="lx-to" data-rv>إلى ${esc(g.name)}</div>` : ''}
          <div class="names" data-rv role="heading" aria-level="1">${nwords(d, NM, esc, pair ? '&amp;' : '')}</div>
          ${day ? `<p class="st-date" data-rv="2">${esc(day.day)}، ${esc(day.greg)}</p>` : ''}
          <a class="st-out" href="#rsvp" data-rv="3">أكّدوا حضوركم</a>
        </div><div class="st-ph">${cover ? `<img src="${esc(cover)}" alt="${pair ? 'صورة العروسين' : 'صورة'}" fetchpriority="high">` : `<img src="img/art/${tpl.stArt || 'pergola'}.webp" alt="" fetchpriority="high">`}</div></div>
      </header>`;
      const rows = [day ? ['cal', `${esc(day.day)}، ${esc(day.greg)}`] : null, where ? ['pin', esc(where)] : null, dr.text ? ['suit', esc(dr.text)] : null].filter(Boolean);
      if (d.welcome || rows.length) S.letter = `<section class="st-dark"><div class="wrap">
        ${d.welcome ? `<p class="st-quote" data-rv data-read>${nl(d.welcome)}</p>` : ''}
        ${rows.length ? `<ul class="st-rows">${rows.map((r, i) => `<li data-rv="${i}">${icon(r[0])}<span>${r[1]}</span></li>`).join('')}</ul>` : ''}
      </div></section>`;
      if (events.length) S.events = `<section class="st-evs" id="st-day"><div class="wrap"><h2 class="sc" data-rv>${T('events', 'الموعد')}</h2></div>
        ${events.map((e, i) => { const x = fmt(e.date, e.time, d.months); const im = ph(i + 1); return `<div class="st-ev${im ? '' : ' noimg'}" ${im ? 'data-exp' : ''}>${im ? `<img src="${esc(im)}" alt="" loading="lazy">` : ''}
          <div class="st-evc" data-rv><div class="t">${esc(x.time)}</div>${icon(iconFor(e.name))}<h3>${esc(e.name)}</h3><p>${esc(x.day)}، ${esc(x.greg)}</p><p>${esc(x.hijri)}</p><p>${esc(e.venue)}${e.address ? ' — ' + esc(e.address) : ''}</p>${evBtns(e)}</div></div>`; }).join('')}</section>`;
      const sch = d.schedule || [];
      if (sch.length) S.timeline = `<section><div class="wrap"><h2 class="sc" data-rv>${T('timeline', 'برنامج اليوم')}</h2><div class="st-steps">${sch.map((s, i) => `${i ? '<i class="st-vl" data-rv aria-hidden="true"></i>' : ''}<div class="st-step" data-rv><b>${esc(s.time)}</b><span>${esc(s.text)}</span></div>`).join('')}</div></div></section>`;
      if (d.story) S.story = `<section class="st-story" id="st-story"><div class="wrap"><h2 class="sc" data-rv>${T('story', 'حكايتنا')}</h2><p class="lead" data-read>${esc(d.story).replace(/\n/g, '<br>')}</p></div></section>`;
      S.band1 = ph(events.length + 1) ? `<div class="st-band" data-exp><img src="${esc(ph(events.length + 1))}" alt="صورة" loading="lazy"></div>` : '';
      S.band2 = '';
      const bg = ph(photos.length - 1) || cover;
      S.closing = `<footer class="st-close">${bg ? `<img src="${esc(bg)}" alt="" loading="lazy">` : ''}<div class="c" data-rv>${icon('bouquet')}<small>${day ? esc(day.greg) : ''}${where ? ' • ' + esc(where) : ''}</small><p class="nm">${NM(d, ' و', esc)}</p><p style="margin:0 0 18px">${esc(d.closing || 'نتمنى أن نراكم')}</p><nav><a href="#st-day">الموعد</a><a href="#rsvp">الحضور</a>${d.story ? '<a href="#st-story">حكايتنا</a>' : ''}</nav><p class="mk">صُنعت بحب مع <b>وعد</b></p></div></footer>`;
    }

    if (st === 'qamaria') {
      const sw = `<svg class="sw t" viewBox="0 0 200 40" aria-hidden="true">${SWIRL('currentColor').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`;
      const [b, gr] = [esc(d.bride || ''), esc(d.groom || '')];
      const hbg = cover || `img/art/${tpl.stArt || 'coast'}.webp`;
      S.hero = `<header class="lx-hero st-hero" style="padding:0"><img src="${esc(hbg)}" alt="" fetchpriority="high">
        ${g ? `<div class="q-to" data-rv>إلى ${esc(g.name)}</div>` : ''}
        <div class="q-disc">${sw}${sw.replace('sw t', 'sw bm')}
          <div class="q-nm names" role="heading" aria-level="1" aria-label="${pair ? b + ' و ' + gr : b}">${pair ? `<span class="a">${b}</span><span class="amp">&amp;</span><span class="ln"></span><svg class="hrt" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3">${I.heart}</svg><small class="l">يتهيأان</small><small class="r">للزفاف</small><span class="c">${gr}</span>` : `<span class="a" style="right:0;left:0;top:30%">${b}</span>`}</div>
        </div></header>`;
      const cpl = pair && ph(2) && ph(3);
      S.letter = `<section><div class="wrap"><h2 class="sc" data-rv>${T('letter', pair ? 'العروسان' : (d.greeting || 'أحبّاءنا الأعزاء'))}</h2>
        ${cpl ? `<div class="q-cpl"><figure data-rv><img src="${esc(ph(3))}" alt="" loading="lazy"><figcaption>${b}<small>العروس</small></figcaption></figure><div class="q-dots" aria-hidden="true">${'<i></i>'.repeat(9)}</div><figure data-rv="1"><img src="${esc(ph(2))}" alt="" loading="lazy"><figcaption>${gr}<small>العريس</small></figcaption></figure></div>` : ''}
        ${d.hosts ? `<p class="lead" data-rv="1">${esc(d.hosts)} ${esc(d.intro || '')}</p>` : ''}${d.welcome ? `<p class="lead" data-rv="2" data-read>${nl(d.welcome)}</p>` : ''}</div></section>`;
      const zb = (inner, im) => `<section class="q-band${im ? '' : ' plain'}">${im ? `<img src="${esc(im)}" alt="" loading="lazy">` : ''}<div class="wrap">${inner}</div></section>`;
      if (S.countdown) S.countdown = zb(S.countdown.replace(/^<section><div class="wrap">|<\/div><\/section>$/g, ''), ph(1));
      if (events.length) S.events = `<section><div class="wrap"><h2 class="sc" data-rv>${T('events', 'حفل الزفاف')}</h2><div class="q-boxes">${events.map((e, i) => { const x = fmt(e.date, e.time, d.months); return `<div class="q-box" data-rv="${i % 2}"><h3>${esc(e.name)}</h3><p><b>${esc(x.day)}، ${esc(x.greg)}</b></p><p>${esc(x.hijri)}</p><p>الساعة <b>${esc(x.time)}</b></p><p>${esc(e.venue)}${e.address ? '، ' + esc(e.address) : ''}</p>${evBtns(e)}</div>`; }).join('')}</div></div></section>`;
      S.band1 = d.showVerse && d.verse ? zb(`<p class="verse" data-rv>﴿ ${esc(d.verse)} ﴾</p>`, ph(4)) : '';
      S.band2 = '';
      const hs = photos.slice(1, 7);
      if (hs.length >= 2) S.gallery = `<section><div class="wrap"><h2 class="sc" data-rv>${T('gallery', 'من قصتنا')}</h2><div class="q-hearts">${hs.map((u, i) => `<figure data-rv="${i % 2}"><img src="${esc(u)}" alt="صورة" loading="lazy"></figure>`).join('')}</div></div></section>`;
      if (d.story) S.story = zb(`<h2 class="sc" data-rv>${T('story', 'ومن هنا تبدأ حكايتنا')}</h2><p class="verse" data-rv="1" data-read>${esc(d.story).replace(/\n/g, '<br>')}</p>`, ph(5));
      S.closing = `<footer class="lx-close q-end"><div class="wrap"><h2 class="sc" data-rv>${esc(d.closing || 'نتمنى أن نراكم')}</h2><p class="nm" data-rv="1">${NM(d, ' و', esc)}</p><p class="muted" style="margin-top:30px;font-size:13px">صُنعت بحب مع <b>وعد</b></p></div></footer>`;
    }

    if (st === 'lilac') {
      const hb = cover || '';
      S.hero = `<header class="lx-hero st-hero${hb ? '' : ' noimg'}" style="padding:60px 18px">${hb ? `<img src="${esc(hb)}" alt="" fetchpriority="high">` : ''}
        <div>${g ? `<div class="l-to" data-rv>إلى ${esc(g.name)}</div>` : ''}<div class="names" data-rv role="heading" aria-level="1">${nwords(d, NM, esc, pair ? '&amp;' : '')}</div>
        <div class="l-cap" data-rv="2">${day ? esc(day.greg) : ''}${place(d) ? ' — ' + esc(place(d)) : ''}</div></div>
        <svg class="l-heart" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">${I.heart}</svg></header>`;
      S.letter = `<section class="l-intro"><div class="wrap"><p class="l-scr" data-rv>${esc(d.headline || 'ندعوكم لحضور حفل زفافنا')}</p><p class="muted" data-rv="1" style="margin:6px 0 30px">${day ? esc(day.greg) : ''}${where ? ' — ' + esc(where) : ''}</p>
        ${ph(1) ? `<div class="st-frame" data-rv><img src="${esc(ph(1))}" alt="" loading="lazy"></div>` : ''}
        <p class="l-scr" data-rv style="font-size:24px">${T('letter', d.greeting || 'أحبّاءنا')}</p><h2 class="sc" data-rv="1">${esc(d.hosts || '')}</h2>
        ${d.welcome ? `<p class="lead" data-rv="2" data-read>${nl(d.welcome)}</p>` : ''}</div></section>`;
      const band = (inner, im) => `<section class="l-band${im ? '' : ' noimg'}">${im ? `<img src="${esc(im)}" alt="" loading="lazy">` : ''}<div class="wrap">${inner}</div></section>`;
      if (S.countdown) S.countdown = band(S.countdown.replace(/^<section><div class="wrap">|<\/div><\/section>$/g, '').replace(/<h2 class="sc"([^>]*)>[^<]*<\/h2>/, `<p class="l-scr"$1>${T('countdown', 'سنصبح عائلة بعد')}</p>`), ph(2));
      if (events.length) S.events = `<section><div class="wrap"><p class="l-scr" data-rv>المناسبة</p><h2 class="sc" data-rv="1">${T('events', 'التنظيم')}</h2><div class="l-org">${events.map((e, i) => { const x = fmt(e.date, e.time, d.months); return `<div data-rv="${i % 2}"><span class="n">0${i + 1}</span><h3>${esc(e.name)}</h3><p>${esc(x.day)}، ${esc(x.greg)}</p><p>الساعة ${esc(x.time)}</p><p>${esc(e.venue)}</p>${e.map ? `<a href="${esc(e.map)}" target="_blank" rel="noopener">الخريطة ←</a>` : ''}</div>`; }).join('')}${(d.schedule || []).map((s, i) => `<div data-rv="${(events.length + i) % 2}"><span class="n">0${events.length + i + 1}</span><h3>${esc(s.text)}</h3><p>الساعة ${esc(s.time)}</p></div>`).join('')}</div></div></section>`;
      S.timeline = '';
      S.band1 = '';
      S.band2 = band(`<svg class="sti" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">${I.heart}</svg><p class="l-scr" data-rv>نترقّب لقاءكم</p><div class="big" data-rv="1">${main ? esc(dmy(main.date)).replace(/ /g, '') : ''}</div>`, ph(4) || ph(3));
    }

    if (st === 'ghusn') {
      S.hero = `<header class="lx-hero st-hero" style="padding:30px 0 40px">
        <div class="g-art">${blob('a', 0)}${blob('b', 1)}${lineFlower}<div class="g-arch">${cover ? `<img src="${esc(cover)}" alt="${pair ? 'صورة العروسين' : 'صورة'}" fetchpriority="high">` : `<img src="img/art/${tpl.stArt || 'villa'}.webp" alt="">`}${waves}</div>
        ${ph(1) ? `<img class="g-sm sa" src="${esc(ph(1))}" alt="" data-rv="2">` : ''}${ph(2) ? `<img class="g-sm sb" src="${esc(ph(2))}" alt="" data-rv="3">` : ''}</div>
        <div class="wrap">${g ? `<div class="lx-to" data-rv style="margin-top:18px">إلى ${esc(g.name)}</div>` : ''}
        <div class="g-tag names" data-rv role="heading" aria-level="1">${NM(d, ' &amp; ', esc)}</div>
        <p class="g-save" data-rv="1">احفظوا التاريخ</p><p class="g-sub" data-rv="2">${esc(d.headline || 'ندعوكم لحضور حفل زفافنا')}${day ? ' — ' + esc(day.greg) : ''}</p>
        <div data-rv="3">${icon('leaf', 'g-sprig')}</div></div></header>`;
      S.letter = `<section><div class="wrap"><span class="g-eye" data-rv>${esc(d.greeting || 'أحبّاءنا')}</span><h2 class="sc" data-rv="1">${T('letter', esc(d.hosts || 'أهلاً بكم'))}</h2>
        <div class="g-blobcard" data-rv="2">${d.hosts ? `<p class="lead" style="margin-top:0">${esc(d.intro || '')}</p>` : ''}${d.welcome ? `<p class="lead" data-read style="margin-bottom:0">${nl(d.welcome)}</p>` : ''}</div></div></section>`;
      if (events.length) S.events = `<section><div class="wrap"><span class="g-eye" data-rv>المناسبات</span><h2 class="sc" data-rv="1">${T('events', 'كيف سيكون يومنا')}</h2>${events.map((e, i) => { const x = fmt(e.date, e.time, d.months); const [yy, mm, dd] = String(e.date || '').split('-'); return `<article class="g-book" data-rv>${ph(i + 3) ? `<img src="${esc(ph(i + 3))}" alt="" loading="lazy">` : ''}<div class="pg"><div class="g-note">${esc(dd || '')}<br>${esc(x.greg.replace(/^\d+\s*|\s*\d{4}$/g, ''))}</div><h3>${esc(e.name)}</h3><p>${esc(x.day)}، الساعة ${esc(x.time)}</p><p>${esc(x.hijri)}</p><p>${esc(e.venue)}${e.address ? '، ' + esc(e.address) : ''}</p>${evBtns(e)}${icon(iconFor(e.name))}</div></article>`; }).join('')}</div></section>`;
      S.band1 = '';
      S.band2 = '';
      const gp = photos.slice(1, 7);
      if (gp.length >= 3) S.gallery = `<section><div class="wrap"><span class="g-eye" data-rv>ألبومنا</span><h2 class="sc" data-rv="1">${T('gallery', 'لحظات من قصتنا')}</h2><div class="gal">${gp.map(u => `<img src="${esc(u)}" alt="صورة" loading="lazy">`).join('')}</div></div></section>`;
      else S.gallery = '';
    }
    const more = Object.assign({}, c, { h: { icon, iconFor, nwords, evBtns, pair, day, where } });
    if (window.WaadPainted) window.WaadPainted.patch(S, more);
    if (window.WaadAlmas) window.WaadAlmas.patch(S, more);
    if (window.WaadRiwaq) window.WaadRiwaq.patch(S, more);
    if (window.WaadHikaya) window.WaadHikaya.patch(S, more);
    if (window.WaadInjaz) window.WaadInjaz.patch(S, more);
    if (window.WaadHadil) window.WaadHadil.patch(S, more);
    if (window.WaadWamid) window.WaadWamid.patch(S, more);
    if (window.WaadWaraq) window.WaadWaraq.patch(S, more);
    if (window.WaadTiraz) window.WaadTiraz.patch(S, more);
    if (window.WaadRawda) window.WaadRawda.patch(S, more);
    if (window.WaadBahw) window.WaadBahw.patch(S, more);
    if (window.WaadLayla) window.WaadLayla.patch(S, more);
    if (window.WaadAhd) window.WaadAhd.patch(S, more);
    if (window.WaadUfuq) window.WaadUfuq.patch(S, more);
    if (window.WaadWisal) window.WaadWisal.patch(S, more);
    if (window.WaadMadd) window.WaadMadd.patch(S, more);
    if (window.WaadMiqat) window.WaadMiqat.patch(S, more);
    if (window.WaadManara) window.WaadManara.patch(S, more);
    if (window.WaadHareer) window.WaadHareer.patch(S, more);
    if (window.WaadSura) window.WaadSura.patch(S, more);
    if (window.WaadMiraat) window.WaadMiraat.patch(S, more);
    if (window.WaadFinjan) window.WaadFinjan.patch(S, more);
    if (window.WaadMukhattat) window.WaadMukhattat.patch(S, more);
    if (window.WaadHilal) window.WaadHilal.patch(S, more);
    if (window.WaadFanoos) window.WaadFanoos.patch(S, more);
    if (window.WaadEidiyya) window.WaadEidiyya.patch(S, more);
    if (window.WaadSirr) window.WaadSirr.patch(S, more);
    if (window.WaadKusoof) window.WaadKusoof.patch(S, more);
    if (window.WaadItr) window.WaadItr.patch(S, more);
    if (window.WaadTabaqat) window.WaadTabaqat.patch(S, more);
    if (window.WaadGhaith) window.WaadGhaith.patch(S, more);
    if (window.WaadTaous) window.WaadTaous.patch(S, more);
    if (window.WaadSafar) window.WaadSafar.patch(S, more);
    if (window.WaadFusayfisa) window.WaadFusayfisa.patch(S, more);
    if (window.WaadMahara) window.WaadMahara.patch(S, more);
    if (window.WaadLahn) window.WaadLahn.patch(S, more);
    if (window.WaadMashrabiya) window.WaadMashrabiya.patch(S, more);
    if (window.WaadFusul) window.WaadFusul.patch(S, more);
  }

  // the «sketch» opening (registered next to the other openings)
  function sketchHtml(p, o) {
    const c = p.accent;
    return `<svg viewBox="0 0 120 120" aria-hidden="true"><circle class="r1" cx="60" cy="60" r="56" stroke="${c}"/><circle class="r2" cx="48" cy="66" r="20" stroke="${p.ink}"/><circle class="r3" cx="72" cy="66" r="20" stroke="${p.ink}"/><path class="r4" stroke="${c}" d="M60 40s-9-6-9-12a4.6 4.6 0 0 1 9-1.6A4.6 4.6 0 0 1 69 28c0 6-9 12-9 12zM34 92c8-10 18-12 26-6s18 4 26-6"/></svg><div class="nm">${o.names || ''}</div>`;
  }
  function hookOpen() {
    const O = window.WaadOpen;
    if (!O || O._studio) return;
    const has = O.has, build = O.build;
    O.has = t => t === 'sketch' || has(t);
    O.build = (t, d, p, o, to, hint) => {
      if (t !== 'sketch' || (window.WaadOpen3D && window.WaadOpen3D.has(t))) return build(t, d, p, o, to, hint);
      ensureCss();
      d.classList.add('op-sketch');
      d.innerHTML = `${to}<div>${sketchHtml(p, o)}${hint}</div>`;
      return 900;
    };
    O._studio = true;
  }
  hookOpen();
  if (window.WaadTemplates && window.WaadTemplates.OPENINGS) window.WaadTemplates.OPENINGS.sketch = 'خاتمان يتعانقان وقلب';

  window.WaadStudio = { patch, ensureCss, icon };
})();

;
/* Waad — «painted» designs: original artwork made for Waad (see tools/art/paint.js), on the luxe engine.
   nada (watercolour bouquets, brush-stroke photos), qurtuba (zellige and striped Cordoba arches),
   kanoon (snowy night, cabin and lanterns, snow-capped cards).
   Like studio.js, each replaces some of the luxe sections; RSVP, wishes, contact, map and dress keep the luxe hooks. */
(function () {
  'use strict';
  const uri = s => 'url("data:image/svg+xml,' + encodeURIComponent(s) + '")';
  const star8 = (r, q) => Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8, k = i % 2 ? q : r; return (50 + Math.cos(a) * k).toFixed(2) + '% ' + (50 + Math.sin(a) * k).toFixed(2) + '%'; }).join(',');
  const STAR = star8(50, 41);
  const STAR_SVG = c => uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 24"><g fill="none" stroke="${c}" stroke-width="1.2"><path d="M0 12H42M78 12H120"/><rect x="53" y="5" width="14" height="14"/><rect x="53" y="5" width="14" height="14" transform="rotate(45 60 12)"/></g><circle cx="60" cy="12" r="2.4" fill="${c}"/><circle cx="42" cy="12" r="1.6" fill="${c}"/><circle cx="78" cy="12" r="1.6" fill="${c}"/></svg>`);
  // a snowdrift lying along the top of a box (stretched to its width)
  const DRIFT = c => uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 34" preserveAspectRatio="none"><path fill="${c}" d="M0 20C14 4 40 6 62 9S108 1 140 4s52 8 86 3 58-5 90 0 62-5 78 4 8 12 2 15-18-3-26 1-12 9-20 5-14-8-30-4-22 8-38 4-20-6-34-2-18 12-28 6-18-9-34-6-26 8-42 4-22-8-36-4-16 14-26 7-18-8-30-4S20 30 10 29 0 24 0 20z"/></svg>`);
  const EDGE = c => uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 60" preserveAspectRatio="none"><path fill="${c}" d="M0 60V34C120 6 250 4 400 24S700 52 860 28 1100 6 1200 26V60z"/></svg>`);

  const CSS = `
  /* ================= nada ================= */
  .st-nada .st-hero{position:relative;min-height:min(100svh,880px);display:grid;place-items:center;overflow:hidden;isolation:isolate;padding:0}
  .st-nada .n-c{position:absolute;z-index:-1;pointer-events:none;transform-origin:100% 0}
  .st-nada .n-c.n1{top:-8px;right:-14px;width:min(84%,560px)}
  .st-nada .n-c.n2{bottom:-8px;left:-14px;width:min(66%,440px);rotate:180deg;transform-origin:50% 50%}
  .st-nada .n-tx{position:relative;padding:250px 22px 200px;width:100%;box-sizing:border-box}
  .st-nada .n-tx:before{content:"";position:absolute;z-index:-1;inset:50% auto auto 50%;translate:-50% -50%;width:min(118%,760px);aspect-ratio:4/3;background:var(--wash,url(img/art/nada-wash.webp)) center/contain no-repeat;opacity:.7}
  .st-nada .names{font-family:var(--fs);font-size:clamp(50px,16cqi,78px);line-height:1.25;margin:6px 0}
  .st-nada .names i{font-style:normal;font-size:.62em;color:var(--ac);padding:0 .16em}
  .st-nada .n-hl{margin:12px 0 0;color:var(--mu);font-size:17px}
  .st-nada .n-dt{display:inline-flex;align-items:center;gap:14px;margin-top:6px;font-family:var(--fd);font-size:clamp(17px,5cqi,21px);color:var(--ac)}
  .st-nada .n-dt:before,.st-nada .n-dt:after{content:"";width:34px;height:1px;background:currentColor;opacity:.5}
  .st-nada .n-pl{color:var(--mu);font-size:15px;margin:4px 0 0}
  .st-nada .n-brush{position:relative;margin:0 auto;width:min(88%,420px);filter:drop-shadow(0 18px 22px rgba(120,70,80,.16))}
  .st-nada .n-brush img{display:block;width:100%;aspect-ratio:4/5;object-fit:cover;-webkit-mask:url(img/art/nada-mask.webp) center/100% 100% no-repeat;mask:url(img/art/nada-mask.webp) center/100% 100% no-repeat}
  .st-nada .n-brush.w{width:100%;max-width:980px}.st-nada .n-brush.w img{aspect-ratio:3/2}
  .st-nada .n-sprig{height:auto;display:block;width:min(64%,300px);margin:0 auto -6px}
  .st-nada h2.sc{font-family:var(--fs);color:var(--ink)}
  .st-nada .lx-cd{gap:0}
  .wi.st-nada .lx-cd div{flex:1 1 0;max-width:120px;aspect-ratio:1;display:grid;place-content:center;background:var(--wash,url(img/art/nada-wash.webp)) center/128% auto no-repeat}
  .wi.st-nada .lx-cd em{display:none}
  .st-nada .n-ev{position:relative;background:var(--card);border:1px solid color-mix(in srgb,var(--ac) 32%,transparent);outline:1px solid color-mix(in srgb,var(--ac) 18%,transparent);outline-offset:-9px;border-radius:4px;padding:96px 24px 34px;margin:96px 0 0;box-shadow:0 26px 50px -38px rgba(120,60,74,.55)}
  .st-nada .n-ev>img{height:auto;position:absolute;top:-76px;left:50%;translate:-50% 0;width:min(86%,370px)}
  .st-nada .n-ev h3{font-family:var(--fs);font-weight:400;font-size:clamp(26px,8cqi,32px);color:var(--ac);margin:0 0 6px}
  .st-nada .n-ev p{margin:3px 0}
  .st-nada .n-ev p.m{color:var(--mu);font-size:14.5px}
  .wi.wi.st-nada .n-story{position:relative;isolation:isolate;overflow:hidden;padding:90px 0}
  .st-nada .n-story:before{content:"";position:absolute;z-index:-1;inset:-8% -14%;background:var(--wash,url(img/art/nada-wash.webp)) center/100% 100% no-repeat;opacity:.9}
  .st-nada .n-story .lead{font-family:var(--fd);font-size:clamp(20px,5.8cqi,26px);line-height:2}
  .st-nada .n-gal{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .st-nada .n-gal .n-brush{width:100%}.st-nada .n-gal .n-brush:nth-child(even){margin-top:34px}
  .st-nada .n-gal .n-brush:only-child{grid-column:1/-1;width:min(88%,420px)}
  .wi.wi.st-nada .n-end{position:relative;overflow:hidden;padding:70px 0 0;text-align:center}
  .st-nada .n-end .nm{font-family:var(--fs);font-size:clamp(34px,11cqi,52px);margin:8px 0 18px;color:var(--ac)}
  .st-nada .n-ft{display:flex;justify-content:center;margin:-6px 0 -10px}
  .st-nada .n-ft img{height:auto;flex:none;width:min(124%,860px);max-width:none}
  .st-nada .lx-card{border-radius:6px}

  /* ================= qurtuba ================= */
  .st-qurtuba .st-hero{position:relative;overflow:hidden;min-height:min(100svh,900px);display:grid;place-items:end center;padding:34px 0 0;box-sizing:border-box;background:var(--tile,url(img/art/qurtuba-tile.webp)) 50% 0/440px;isolation:isolate}
  .st-qurtuba .st-hero:before{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(ellipse at 50% 45%,rgba(10,20,40,0) 30%,rgba(8,16,34,.5))}
  .st-qurtuba .z-row{display:flex;justify-content:center;align-items:flex-end;gap:0;width:100%}
  .st-qurtuba .z-arch{position:relative;width:min(100%,470px);flex:none}
  .st-qurtuba .z-arch svg{display:block;width:100%;height:auto;filter:drop-shadow(0 16px 22px rgba(6,12,28,.45))}
  .st-qurtuba .z-arch.sd{display:none}
  .st-qurtuba .z-in{position:absolute;inset:16% 17% 3%;display:flex;flex-direction:column;align-items:center;text-align:center}
  .st-qurtuba .z-in .lx-to{margin:0 0 4px;background:none;font-size:13.5px}
  .st-qurtuba .z-hl{font-size:14px;color:var(--mu);margin:4px 0 0;max-width:15em}
  .st-qurtuba .names{font-family:var(--fs);font-weight:500;color:var(--ink);font-size:clamp(40px,12.6cqi,60px);line-height:1.25;margin:4px 0 0}
  .st-qurtuba .names .nw{display:block}
  .st-qurtuba .names i.nw{font-style:normal;font-size:.5em;line-height:1;color:var(--v1,#A8472E)}
  .st-qurtuba .z-dt{margin-top:auto;font-family:var(--fd);font-size:clamp(15px,4.4cqi,19px);line-height:1.7;color:var(--ink)}
  .st-qurtuba .z-dt b{display:block;font-size:1.9em;line-height:1.2;color:var(--v1,#A8472E);font-weight:600}
  .st-qurtuba .z-dt small{font-family:var(--fb);font-size:.82em}
  .st-qurtuba .z-star{width:120px;height:24px;margin:clamp(14px,4cqi,26px) auto 10px;background:${STAR_SVG('#B07A22')} center/contain no-repeat}
  .st-qurtuba .z-strip{height:40px;background:var(--tile,url(img/art/qurtuba-tile.webp)) 50% 50%/240px;border-block:3px solid #C8922F;box-shadow:inset 0 0 0 2px var(--bg)}
  .wi.st-qurtuba h2.sc{font-family:var(--fs);font-weight:500;font-size:clamp(26px,7.6cqi,34px)}
  .st-qurtuba h2.sc:after{content:"";display:block;width:120px;height:24px;margin:8px auto 0;background:${STAR_SVG('#B07A22')} center/contain no-repeat}
  .st-qurtuba .z-ph{width:min(84%,360px);margin:0 auto 30px}
  .st-qurtuba .z-ph svg{display:block;width:100%;height:auto}
  .wi.wi.st-qurtuba .z-cd{background:var(--d1,#14365F);color:#FAF4E6;padding:56px 0;position:relative;isolation:isolate}
  .st-qurtuba .z-cd:before{content:"";position:absolute;inset:0;z-index:-1;background:var(--tile,url(img/art/qurtuba-tile.webp)) 50% 50%/300px;opacity:.13;mix-blend-mode:luminosity}
  .wi.st-qurtuba .z-cd h2.sc{color:#FAF4E6}
  .st-qurtuba .z-cd .lx-cd{gap:6px}
  .wi.st-qurtuba .z-cd .lx-cd div{flex:1 1 0;max-width:120px;aspect-ratio:1;display:grid;place-content:center;background:#FAF4E6;clip-path:polygon(${STAR})}
  .wi.st-qurtuba .z-cd .lx-cd b{color:var(--d1,#14365F);font-size:clamp(24px,7.4cqi,38px)}
  .st-qurtuba .z-cd .lx-cd span{color:#7A3B26;font-size:12px}
  .st-qurtuba .z-cd .lx-cd em{display:none}
  .st-qurtuba .z-ev{position:relative;background:var(--card);border:1px solid #C8922F;margin:0 0 30px;padding:0 0 28px;box-shadow:0 26px 50px -36px rgba(20,40,80,.6)}
  .st-qurtuba .z-ev .tb{height:92px;background:var(--tile,url(img/art/qurtuba-tile.webp)) 50% 50%/260px;border-bottom:3px solid #C8922F}
  .st-qurtuba .z-ev .md{width:92px;height:92px;margin:-48px auto 8px;display:grid;place-items:center;background:#C8922F;clip-path:polygon(${STAR})}
  .st-qurtuba .z-ev .md i{width:84px;height:84px;display:grid;place-items:center;background:var(--card);clip-path:polygon(${STAR});color:var(--ac)}
  .st-qurtuba .z-ev .sti{width:38px;height:38px}
  .st-qurtuba .z-ev h3{font-family:var(--fs);font-weight:500;font-size:clamp(23px,6.6cqi,28px);margin:0 0 6px}
  .st-qurtuba .z-ev p{margin:3px 20px}.st-qurtuba .z-ev p.m{color:var(--mu);font-size:14.5px}
  .wi.wi.st-qurtuba .z-band{background:var(--tile,url(img/art/qurtuba-tile.webp)) 50% 50%/440px;padding:56px 18px}
  .st-qurtuba .z-pl{position:relative;max-width:620px;margin:0 auto;background:var(--bg);padding:44px 26px;text-align:center;border:3px solid #C8922F;outline:1px solid #C8922F;outline-offset:-12px;box-shadow:0 22px 40px -20px rgba(6,12,28,.7)}
  .st-qurtuba .z-pl .verse{font-family:'Amiri',serif;font-size:clamp(20px,5.8cqi,26px);line-height:2;margin:0 auto}
  .st-qurtuba .z-pl .nm{font-family:var(--fs);font-size:clamp(32px,10cqi,48px);margin:8px 0;color:var(--ac)}
  .wi.wi.st-qurtuba .z-story{background:var(--d2,#1A5F61);color:#FAF4E6;padding:70px 0;text-align:center}
  .wi.st-qurtuba .z-story h2.sc{color:#FAF4E6}
  .st-qurtuba .z-story .lead{color:#FAF4E6;font-size:clamp(18px,5.2cqi,22px);line-height:2.1}
  .st-qurtuba .lx-card,.st-qurtuba .b{border-radius:2px}
  .st-qurtuba .lx-card{border-color:#C8922F}

  /* ================= kanoon ================= */
  .st-kanoon .st-hero{position:relative;min-height:min(100svh,920px);overflow:hidden;isolation:isolate;color:#FBF6EA;padding:0;text-align:center}
  .st-kanoon .k-sky{position:absolute;inset:0;z-index:-1;background:var(--n1,#0c1530) var(--sky,url(img/art/kanoon.webp)) 50% 100%/cover no-repeat;transform-origin:50% 78%}
  .st-kanoon .st-hero:before{content:"";position:absolute;inset:0 0 35%;z-index:-1;background:linear-gradient(180deg,rgba(8,14,34,.35),rgba(8,14,34,.4) 60%,transparent)}
  @container (min-width:700px){.st-kanoon .k-sky,.st-kanoon .k-end .k-sky{background-image:var(--skyw,url(img/art/kanoon-wide.webp));background-position:30% 45%}.st-kanoon .k-dt{display:inline-block;padding:3px 20px 5px;border-radius:99px;background:color-mix(in srgb,var(--n1,#0c1530) 62%,transparent)}}
  @media(max-height:500px) and (orientation:landscape){.st-nada .n-tx{padding:54px 22px}.st-nada .n-c.n1{width:38%}.st-nada .n-c.n2{width:30%}.st-kanoon .k-tx{padding-top:26px}}
  .wi.in-frame:is(.st-nada,.st-qurtuba,.st-kanoon) .st-hero{min-height:196cqi}
  .wi.in-frame.st-nada .n-tx{padding:62cqi 22px 40cqi}
  .st-kanoon .st-hero:after{content:"";position:absolute;inset:auto 0 0;height:15%;background:linear-gradient(180deg,transparent,var(--bg));z-index:-1}
  .st-kanoon .k-tx{padding:min(15svh,130px) 20px 0}
  .st-kanoon .st-hero .lx-to{color:#FBF6EA;border-color:rgba(251,246,234,.5);margin:0 0 12px;background:color-mix(in srgb,var(--n1,#0c1530) 45%,transparent)}
  .st-kanoon .st-hero .names{font-family:var(--fs);color:#FBF6EA;font-size:clamp(54px,17cqi,88px);line-height:1.2;margin:0;text-shadow:0 2px 24px rgba(6,12,32,.75)}
  .st-kanoon .names i{font-style:normal;font-size:.56em;color:#FFD58A;padding:0 .14em}
  .st-kanoon .k-hl{margin:0 0 4px;font-size:16px;color:#E3E8F4;text-shadow:0 1px 10px rgba(6,12,32,.9)}
  .st-kanoon .k-dt{margin:8px 0 0;font-family:var(--fd);font-size:clamp(17px,5cqi,21px);color:#FFE2AE;text-shadow:0 1px 10px rgba(6,12,32,.9)}
  .wi.st-kanoon h2.sc{font-family:var(--fs);font-weight:700}
  .st-kanoon .k-win{position:relative;width:min(80%,340px);margin:26px auto 40px;padding:12px;background:linear-gradient(90deg,#5d4030,#75523d 30%,#5d4030);box-shadow:0 0 0 2px #3f2a20,0 0 70px 6px rgba(255,186,96,.45),0 30px 50px -24px rgba(20,30,60,.7)}
  .st-kanoon .k-win img{display:block;width:100%;aspect-ratio:4/5;object-fit:cover}
  .st-kanoon .k-win i{position:absolute;background:#654735;box-shadow:0 1px 3px rgba(0,0,0,.35)}
  .st-kanoon .k-win i.v{inset:12px auto 12px calc(50% - 4px);width:8px}
  .st-kanoon .k-win i.h{inset:calc(30% - 4px) 12px auto;height:8px}
  .st-kanoon .k-win:before{content:"";position:absolute;z-index:2;inset:auto -16px -20px;height:34px;background:${DRIFT('#FFFFFF')} center/100% 100% no-repeat;filter:drop-shadow(0 4px 5px rgba(60,80,130,.25))}
  .st-kanoon .k-win:after{content:"";position:absolute;z-index:2;inset:-16px -12px auto;height:26px;background:${DRIFT('#FFFFFF')} center/100% 100% no-repeat;filter:drop-shadow(0 4px 5px rgba(60,80,130,.25))}
  .wi.wi.st-kanoon .k-night{position:relative;color:#FBF6EA;padding:100px 0 110px;isolation:isolate;overflow:hidden;background:linear-gradient(0deg,var(--bg) 5px,transparent 5px),linear-gradient(180deg,var(--n1,#0c1530),var(--n2,#1d3157) 70%,var(--n3,#4d678f))}
  .st-kanoon .k-night:before{content:"";position:absolute;z-index:-1;inset:0;background:var(--skyw,url(img/art/kanoon-wide.webp)) 0 0/max(100%,1300px) auto no-repeat;opacity:.9;-webkit-mask:linear-gradient(#000 45%,transparent 72%);mask:linear-gradient(#000 45%,transparent 72%);background-position:36% 0}
  .st-kanoon .k-night:after{content:"";position:absolute;inset:auto 0 -2px;height:54px;background:var(--edge) center/100% 100% no-repeat}
  .wi.st-kanoon .k-night h2.sc{color:#FBF6EA;text-shadow:0 1px 12px rgba(6,12,32,.8)}
  .wi.st-kanoon .k-night .lx-cd b{color:#FFE2AE;text-shadow:0 0 22px rgba(255,200,110,.45)}
  .st-kanoon .k-night .lx-cd span,.st-kanoon .k-night .lx-cd em{color:#DCE4F4}
  .st-kanoon .k-night .lead{color:#FBF6EA;font-family:var(--fd);font-size:clamp(19px,5.6cqi,25px);line-height:2;text-shadow:0 1px 12px rgba(6,12,32,.8)}
  .st-kanoon .k-ev{position:relative;background:#fff;border-radius:14px;padding:48px 24px 32px;margin:34px 0 0;box-shadow:0 24px 44px -30px rgba(30,50,100,.55),0 0 0 1px rgba(90,115,165,.16)}
  .st-kanoon .k-ev:before,.st-kanoon .lx-card:before{content:"";position:absolute;inset:-15px -7px auto;height:36px;background:${DRIFT('#FFFFFF')} center/100% 100% no-repeat;filter:drop-shadow(0 4px 5px rgba(60,85,140,.28));pointer-events:none;z-index:1}
  .st-kanoon .k-ev .sti{color:var(--ac);margin-bottom:6px}
  .st-kanoon .k-ev h3{font-family:var(--fs);font-weight:700;font-size:clamp(25px,7.4cqi,31px);margin:0 0 6px}
  .st-kanoon .k-ev p{margin:3px 0}.st-kanoon .k-ev p.m{color:var(--mu);font-size:14.5px}
  .st-kanoon .lx-card{border:0;border-radius:14px;background:#fff;box-shadow:0 24px 44px -30px rgba(30,50,100,.55),0 0 0 1px rgba(90,115,165,.16)}
  .st-kanoon .lx-card .lx-notch{display:none}
  .st-kanoon .lx-card .lx-pill{z-index:2}
  .wi.wi.st-kanoon .k-end{position:relative;isolation:isolate;overflow:hidden;min-height:620px;padding:100px 0 0;text-align:center;color:#FBF6EA;background:var(--bg)}
  .st-kanoon .k-end .k-sky{background-position:50% 100%;top:6px}
  .st-kanoon .k-end .sc{color:#FBF6EA;text-shadow:0 1px 12px rgba(6,12,32,.9);font-size:clamp(20px,6cqi,28px);margin:0}
  .st-kanoon .k-end .nm{font-family:var(--fs);font-size:clamp(40px,13cqi,64px);margin:6px 0;color:#FFE2AE;text-shadow:0 2px 20px rgba(6,12,32,.8)}
  .st-kanoon .k-end .mk{margin:10px 0 0;font-size:13px;color:#DCE4F4;text-shadow:0 1px 8px rgba(6,12,32,.9)}
  .st-kanoon .k-end>div.wrap:before{content:"";position:absolute;inset:-1px 0 auto;height:52px;rotate:180deg;background:var(--edge) center/100% 100% no-repeat}

  @media(prefers-reduced-motion:no-preference){
    .st-nada .n-c.n1 img{animation:nSway 9s ease-in-out infinite alternate;transform-origin:100% 0}
    .st-nada .n-c.n2 img{animation:nSway 11s ease-in-out -4s infinite alternate;transform-origin:100% 0}
    .st-nada .n-ev>img,.st-nada .n-sprig{animation:nBreath 7s ease-in-out infinite alternate}
    .st-nada .n-tx:before{animation:nPool 12s ease-in-out infinite alternate}
    .st-qurtuba .st-hero .z-arch:not(.sd) .vs path{opacity:0;animation:zIn .5s ease forwards;animation-delay:calc(var(--i)*70ms + .3s)}
    .st-qurtuba .st-hero:after{content:"";position:absolute;z-index:-1;inset:0;background:linear-gradient(105deg,transparent 42%,rgba(255,250,225,.42) 50%,transparent 58%) 0 0/250% 100%;animation:zGlint 9s ease-in-out infinite}
    .st-qurtuba .z-strip{animation:zSlide 40s linear infinite}
    .st-qurtuba .z-ev .md{animation:zTurn 60s linear infinite}.st-qurtuba .z-ev .md i{animation:zTurn 60s linear infinite reverse}
    .st-kanoon .k-sky{animation:kZoom 24s ease-in-out infinite alternate}
    .st-kanoon .k-win{animation:kGlow 5s ease-in-out infinite alternate}
    .st-kanoon .st-hero .names{animation:kBreath 5s ease-in-out infinite alternate}
  }
  @keyframes nSway{from{transform:rotate(-1.4deg)}to{transform:rotate(1.6deg) scale(1.015)}}
  @keyframes nBreath{from{transform:scale(.985)}to{transform:scale(1.02)}}
  @keyframes nPool{from{transform:scale(.96) rotate(-2deg)}to{transform:scale(1.05) rotate(2deg)}}
  @keyframes zIn{to{opacity:1}}
  @keyframes zGlint{0%,35%{background-position:120% 0}85%,100%{background-position:-60% 0}}
  @keyframes zSlide{to{background-position:calc(50% + 480px) 50%}}
  @keyframes zTurn{to{transform:rotate(360deg)}}
  @keyframes kZoom{from{transform:scale(1)}to{transform:scale(1.06)}}
  @keyframes kGlow{from{box-shadow:0 0 0 2px #3f2a20,0 0 46px 2px rgba(255,186,96,.3),0 30px 50px -24px rgba(20,30,60,.7)}to{box-shadow:0 0 0 2px #3f2a20,0 0 84px 10px rgba(255,186,96,.55),0 30px 50px -24px rgba(20,30,60,.7)}}
  @keyframes kBreath{from{text-shadow:0 2px 24px rgba(6,12,32,.75)}to{text-shadow:0 2px 24px rgba(6,12,32,.75),0 0 40px rgba(255,213,138,.45)}}

  @container (min-width:1000px){
    W [data-s=events]>.wrap>:is(.n-ev,.z-ev,.k-ev){flex:0 1 calc(50% - 17px);max-width:480px;min-width:0;box-sizing:border-box}
    W.st-nada .st-hero{min-height:min(100svh,940px)}
    W.st-nada .n-c.n1{width:min(46%,760px)}W.st-nada .n-c.n2{width:min(38%,620px)}
    W.st-nada .n-tx{padding:150px 20px}
    W.st-nada .n-tx:before{width:1000px}
    W.st-nada .names{font-size:124px}
    W.st-nada .n-hl{font-size:22px}W.st-nada .n-dt{font-size:26px}W.st-nada .n-pl{font-size:18px}
    W.st-nada [data-s=letter]>.wrap:has(.n-brush){display:grid;grid-template-columns:1fr 1fr;gap:0 70px;align-items:center}
    W.st-nada [data-s=letter]>.wrap>.n-brush{width:100%;max-width:460px}
    W.st-nada .n-ev{padding:120px 34px 42px;margin-top:110px}
    W.st-nada .n-brush.w img{aspect-ratio:16/9}
    W.st-nada .n-gal{grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:22px}
    W.st-nada .n-story{padding:170px 0}W.st-nada .n-story .lead{font-size:30px;max-width:30em}
    W.st-nada .lx-cd div{flex:0 1 190px;max-width:190px}
    W.st-qurtuba .st-hero{min-height:min(100svh,940px)}
    W.st-qurtuba .z-arch{width:min(47svh*1.2,540px)}
    W.st-qurtuba .z-arch.sd{display:block;width:min(36svh*1.2,400px)}
    W.st-qurtuba .z-row{gap:2%}
    W.st-qurtuba .names{font-size:min(7.6svh,68px)}
    W.st-qurtuba .z-dt{font-size:20px}W.st-qurtuba .z-hl{font-size:16px}
    W.st-qurtuba [data-s=letter]>.wrap:has(.z-ph){display:grid;grid-template-columns:380px 1fr;gap:0 80px;align-items:center}
    W.st-qurtuba .z-ph{width:100%;margin:0}
    W.st-qurtuba .z-cd .lx-cd{gap:26px}W.st-qurtuba .z-cd .lx-cd div{flex:0 1 160px;max-width:160px}
    W.st-qurtuba .z-cd .lx-cd b{font-size:48px}W.st-qurtuba .z-cd .lx-cd span{font-size:15px}
    W.st-qurtuba .z-band{padding:96px 18px}W.st-qurtuba .z-pl{max-width:860px;padding:70px 60px}W.st-qurtuba .z-pl .verse{font-size:32px}
    W.st-qurtuba .z-story{padding:120px 0}W.st-qurtuba .z-story .lead{font-size:26px}
    W.st-kanoon .st-hero{min-height:min(100svh,980px)}
    W.st-kanoon .k-tx{padding-top:min(13svh,130px)}
    W.st-kanoon .st-hero .names{font-size:min(15svh,128px)}W.st-kanoon .k-hl{font-size:20px}W.st-kanoon .k-dt{font-size:26px}
    W.st-kanoon [data-s=letter]>.wrap:has(.k-win){display:grid;grid-template-columns:400px 1fr;gap:0 90px;align-items:center}
    W.st-kanoon .k-win{width:100%;box-sizing:border-box}
    W.st-kanoon .k-night{padding:140px 0 160px}W.st-kanoon .k-night:before{background-size:100% auto}W.st-kanoon .k-night:after{height:90px}
    W.st-kanoon .k-night .lead{font-size:30px}
    W.st-kanoon .k-ev{padding:58px 34px 42px}
    W.st-kanoon .k-end{min-height:820px;padding-top:130px}
  }`.replace(/\bW(?=[ .[])/g, '.wi.wi.wi');

  let cssDone = false;
  function ensureCss() { if (cssDone) return; cssDone = true; const s = document.createElement('style'); s.id = 'waad-painted-css'; s.textContent = CSS; document.head.appendChild(s); }

  // colour versions (tpl.va): the same paintings re-coloured (tools/art/paint.js) plus the few colours that are not in the palette
  const VA = { wine: { v1: '#8C2433', v2: '#A03443', d1: '#5C1823', d2: '#234766' }, emerald: { v1: '#14654F', v2: '#1F7A61', d1: '#0C4A3B', d2: '#1D4F6E' },
    sunset: { n1: '#2a2352', n2: '#6d3a72', n3: '#c9657a' }, aurora: { n1: '#06141f', n2: '#0b2c38', n3: '#1f5a5c' } };
  const art = (tpl, name) => `img/art/${name}${tpl && tpl.va ? '-' + tpl.va : ''}.webp`;
  // the same as CSS variables, for the invitation, its opening and the template card
  function vars(tpl) {
    const o = {}; if (!tpl || !['nada', 'qurtuba', 'kanoon'].includes(tpl.st)) return o;
    const u = n => `url(${art(tpl, n)})`;
    if (tpl.st === 'nada') o['--wash'] = u('nada-wash');
    if (tpl.st === 'qurtuba') o['--tile'] = u('qurtuba-tile');
    if (tpl.st === 'kanoon') { o['--sky'] = u('kanoon'); o['--skyw'] = u('kanoon-wide'); o['--edge'] = EDGE(tpl.p.bg); }
    Object.entries(VA[tpl.va] || {}).forEach(([k, v]) => { o['--' + k] = v; });
    return o;
  }
  const varStyle = tpl => Object.entries(vars(tpl)).filter(([k]) => k !== '--edge').map(([k, v]) => `${k}:${v}`).join(';');

  // a horseshoe arch with red and ivory voussoirs on marble columns. inner: what shows through the opening.
  let uid = 0;
  function arch(inner, short, leaves) {
    const H = short ? 400 : 560, N = 17, cx = 150, cy = 158, r = 106, q = 142, id = 'zA' + (++uid);
    const P = (R, a) => (cx + R * Math.cos(a)).toFixed(1) + ' ' + (cy + R * Math.sin(a)).toFixed(1);
    const A0 = Math.PI - .56, A1 = 2 * Math.PI + .56, st = (A1 - A0) / N; // springs a little below the centre
    let v = ''; for (let i = 0; i < N; i++) { const a = A0 + i * st, b = a + st; v += `<path style="--i:${Math.abs(i - 8)}${i % 2 ? '' : i % 4 ? ';fill:var(--v1,#A8472E)' : ';fill:var(--v2,#B5533A)'}" fill="#F3E8D0" stroke="#F8F0DE" stroke-width="1.2" d="M${P(r, a)}L${P(q, a)}A${q} ${q} 0 0 1 ${P(q, b)}L${P(r, b)}A${r} ${r} 0 0 0 ${P(r, a)}Z"/>`; }
    const x0 = cx - r * Math.cos(.56), x1 = cx + r * Math.cos(.56), y = cy + r * Math.sin(.56);
    const open = `M${x0.toFixed(1)} ${H}V${y.toFixed(1)}A${r} ${r} 0 1 1 ${x1.toFixed(1)} ${y.toFixed(1)}V${H}Z`;
    const col = (x, w) => `<g><rect x="${x}" y="${y + 24}" width="${w}" height="${H - y - 40}" fill="url(#${id}m)"/><path d="M${x - 5} ${y + 24}l3-17h${w + 4}l3 17z" fill="#D9B56A"/><path d="M${x - 2} ${y + 15}h${w + 4}M${x - 3} ${y + 20}h${w + 6}" stroke="#A97E2E" stroke-width="1"/><rect x="${x - 7}" y="${y - 1}" width="${w + 14}" height="8" fill="#EBD7A6"/><path d="M${x - 5} ${H}v-9h3v-7h${w + 4}v7h3v9z" fill="#D9B56A"/></g>`;
    return `<svg viewBox="0 0 300 ${H}" aria-hidden="true"><defs><linearGradient id="${id}m"><stop offset="0" stop-color="#B9AE9C"/><stop offset=".35" stop-color="#FBF6EA"/><stop offset="1" stop-color="#A89C88"/></linearGradient><clipPath id="${id}"><path d="${open}"/></clipPath></defs>
      <path d="${open}" fill="#FAF4E6"/>${inner ? `<image href="${inner}" x="${cx - r}" y="${cy - r}" width="${2 * r}" height="${H - cy + r}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id})"/>` : ''}
      ${leaves ? `<g clip-path="url(#${id})">${leaves(x0, x1, cy - r, H)}</g>` : ''}<g class="vs">${v}</g><path d="${open}" fill="none" stroke="#C8922F" stroke-width="2.4"/><circle cx="${cx}" cy="${cy}" r="${q + 2}" fill="none" stroke="#C8922F" stroke-width="3" pathLength="100" stroke-dasharray="${(100 * (A1 - A0) / 2 / Math.PI).toFixed(1)} 100" transform="rotate(${(A0 * 180 / Math.PI).toFixed(1)} ${cx} ${cy})"/>${col(x0 - 25, 22)}${col(x1 + 3, 22)}</svg>`;
  }

  // replace sections of the luxe set S; c is studio.js's context plus its helpers
  function patch(S, c) {
    const { tpl, d, g, esc, nl, fmt, NM, place, main, events, photos, cover, T, h } = c, st = tpl.st;
    if (!['nada', 'qurtuba', 'kanoon'].includes(st)) return;
    ensureCss();
    const { icon, iconFor, nwords, evBtns, pair, day, where } = h;
    const ph = i => photos[i] || '';
    const im = (src, alt) => `<img src="${esc(src)}" alt="${alt || ''}" loading="lazy">`;
    const to = g ? `<div class="lx-to" data-rv>إلى ${esc(g.name)}</div>` : '';
    const names = `<div class="names" data-rv role="heading" aria-level="1">${nwords(d, NM, esc, pair ? '&amp;' : '')}</div>`;
    const hl = esc(d.headline || 'ندعوكم لحضور حفل زفافنا');
    const greet = `<h2 class="sc" data-rv>${T('letter', esc(d.greeting || 'أحبّاءنا الأعزاء'))}</h2>${d.hosts || d.intro ? `<p class="lead" data-rv="1">${esc(d.hosts || '')} ${esc(d.intro || '')}</p>` : ''}${d.welcome ? `<p class="lead" data-rv="2" data-read>${nl(d.welcome)}</p>` : ''}`;
    const inner = s => String(s || '').replace(/^\s*<section[^>]*>|<\/section>\s*$/g, '');
    const evs = (cls, top) => events.map((e, i) => { const x = fmt(e.date, e.time, d.months); return `<article class="${cls}" data-rv="${i % 2}">${top(e, i)}<h3>${esc(e.name)}</h3><p>${esc(x.day)}، ${esc(x.greg)}</p><p class="m">${esc(x.hijri)}</p><p>الساعة ${esc(x.time)}</p><p><b>${esc(e.venue)}</b></p>${e.address ? `<p class="m">${esc(e.address)}</p>` : ''}${evBtns(e)}</article>`; }).join('');
    const story = esc(d.story || '').replace(/\n/g, '<br>');
    const verse = d.showVerse && d.verse ? `﴿ ${esc(d.verse)} ﴾` : '';
    const end = esc(d.closing || 'نتمنى أن نراكم'), made = 'صُنعت بحب مع <b>وعد</b>';

    if (st === 'nada') {
      const foot = '<img src="' + art(tpl, 'nada-foot') + '" width="1000" height="413" alt="" loading="lazy">';
      const brush = (src, cls, rv) => `<div class="n-brush ${cls || ''}" data-rv="${rv || 0}">${im(src, 'صورة')}</div>`;
      S.hero = `<header class="lx-hero st-hero" style="padding:0"><div class="n-c n1"><img src="${art(tpl, 'nada-corner')}" alt="" style="width:100%;display:block" fetchpriority="high"></div><div class="n-c n2"><img src="${art(tpl, 'nada-corner')}" alt="" style="width:100%;display:block"></div>
        <div class="n-tx">${to}<p class="n-hl" data-rv>${hl}</p>${names}${day ? `<div class="n-dt" data-rv="2">${esc(day.day)}، ${esc(day.greg)}</div>` : ''}${where ? `<p class="n-pl" data-rv="3">${esc(where)}</p>` : ''}</div></header>`;
      S.letter = `<section><div class="wrap">${cover ? brush(cover) : ''}<div>${greet}</div></div></section>`;
      if (events.length) S.events = `<section><div class="wrap"><h2 class="sc" data-rv>${T('events', 'المناسبات')}</h2>${evs('n-ev', () => foot)}</div></section>`;
      if (d.story) S.story = `<section class="n-story"><div class="wrap"><h2 class="sc" data-rv>${T('story', 'ومن هنا تبدأ حكايتنا')}</h2><p class="lead" data-read>${story}</p></div></section>`;
      S.band1 = verse ? `<section class="n-story"><div class="wrap">${foot.replace('<img', '<img class="n-sprig"')}<p class="lead" data-rv style="font-family:'Amiri',serif">${verse}</p></div></section>` : ph(1) ? `<section><div class="wrap">${brush(ph(1), 'w')}</div></section>` : '';
      S.band2 = ph(4) ? `<section><div class="wrap">${brush(ph(4), 'w')}</div></section>` : '';
      const gp = photos.slice(verse ? 1 : 5).filter((u, i) => !verse || ![1, 2, 3].includes(i));
      S.gallery = gp.length ? `<section><div class="wrap"><h2 class="sc" data-rv>${T('gallery', 'من قصتنا')}</h2><div class="n-gal">${gp.map((u, i) => brush(u, '', i % 2)).join('')}</div></div></section>` : '';
      S.closing = `<footer class="lx-close n-end"><div class="wrap"><p class="lead" data-rv>${end}</p><p class="nm" data-rv="1">${NM(d, ' و', esc)}</p><p class="muted" style="font-size:13px;margin:0">${made}</p></div><div class="n-ft">${foot}</div></footer>`;
    }

    if (st === 'qurtuba') {
      const strip = '<div class="z-strip" aria-hidden="true"></div>';
      const side = (i, art) => `<div class="z-arch sd" aria-hidden="true">${arch(esc(ph(i) || `img/art/${art}.webp`))}</div>`;
      const [dd, ...rest] = day ? String(day.greg).split(' ') : [''];
      S.hero = `<header class="lx-hero st-hero" style="padding:34px 0 0"><div class="z-row">${side(1, 'alhambra')}<div class="z-arch">${arch('')}<div class="z-in">${to}<p class="z-hl" data-rv>${hl}</p>${names}<div class="z-star" aria-hidden="true"></div>${day ? `<div class="z-dt" data-rv="2" style="margin-top:0">${esc(day.day)}<b>${esc(dd)}</b>${esc(rest.join(' '))}${where ? `<br><small>${esc(where)}</small>` : ''}</div>` : ''}</div></div>${side(4, 'villa')}</div></header>`;
      S.letter = `<section><div class="wrap">${cover ? `<div class="z-ph" data-rv>${arch(esc(cover), true)}</div>` : ''}<div>${greet}</div></div></section>`;
      if (S.countdown) S.countdown = `<section class="z-cd">${inner(S.countdown)}</section>`;
      if (events.length) S.events = `<section><div class="wrap"><h2 class="sc" data-rv>${T('events', 'المناسبات')}</h2>${evs('z-ev', e => `<div class="tb" aria-hidden="true"></div><div class="md"><i>${icon(iconFor(e.name))}</i></div>`)}</div></section>`;
      S.band1 = verse ? `<section class="z-band"><div class="z-pl" data-rv><p class="verse">${verse}</p></div></section>` : ph(1) ? `<div>${strip}${S.band1}${strip}</div>` : '';
      if (d.story) S.story = `<div>${strip}<section class="z-story"><div class="wrap"><h2 class="sc" data-rv>${T('story', 'ومن هنا تبدأ حكايتنا')}</h2><p class="lead" data-read>${story}</p></div></section>${strip}</div>`;
      S.closing = `<footer class="lx-close z-band" style="padding-block:80px 110px"><div class="z-pl" data-rv><p style="margin:0">${end}</p><p class="nm">${NM(d, ' و', esc)}</p><p class="muted" style="font-size:13px;margin:14px 0 0">${made}</p></div></footer>`;
    }

    if (st === 'kanoon') {
      const night = x => `<section class="k-night">${x}</section>`;
      S.hero = `<header class="lx-hero st-hero" style="padding:0"><div class="k-sky" aria-hidden="true"></div><div class="k-tx">${to}<p class="k-hl" data-rv>${hl}</p>${names}${day ? `<p class="k-dt" data-rv="2">${esc(day.day)}، ${esc(day.greg)}${place(d) ? ' — ' + esc(place(d)) : ''}</p>` : ''}</div></header>`;
      S.letter = `<section><div class="wrap">${cover ? `<div class="k-win" data-rv>${im(cover, pair ? 'صورة العروسين' : 'صورة')}<i class="v"></i><i class="h"></i></div>` : ''}<div>${greet}</div></div></section>`;
      if (S.countdown) S.countdown = night(inner(S.countdown));
      if (events.length) S.events = `<section><div class="wrap"><h2 class="sc" data-rv>${T('events', 'المناسبات')}</h2>${evs('k-ev', e => icon(iconFor(e.name)))}</div></section>`;
      if (verse) S.band1 = night(`<div class="wrap"><p class="lead" data-rv style="font-family:'Amiri',serif">${verse}</p></div>`);
      if (d.story) S.story = night(`<div class="wrap"><h2 class="sc" data-rv>${T('story', 'ومن هنا تبدأ حكايتنا')}</h2><p class="lead" data-read>${story}</p></div>`);
      S.closing = `<footer class="lx-close k-end"><div class="k-sky" aria-hidden="true"></div><div class="wrap"><p class="sc" data-rv>${end}</p><p class="nm" data-rv="1">${NM(d, ' و', esc)}</p><p class="mk">${made}</p></div></footer>`;
    }
  }

  window.WaadPainted = { patch, ensureCss, arch, art, vars, varStyle };
})();

;
/* Waad — the invitation on wide screens.
   Phones and the phone previews keep the single column; from 1000px of invitation width each section
   uses the room: cards side by side, the programme as a horizontal line, forms in two columns.
   Sections are addressed by their id through data-s (added in mark()). */
(function () {
  'use strict';
  const CSS = `
  @container (min-width:760px) and (max-width:999px){W section>.wrap{max-width:680px}}
  @container (min-width:1000px){
    W section,W footer{--gap:132px}
    W:not(.lx) section:not(.hero){padding:68px 0}
    W section:not(.hero)>.wrap{max-width:1080px}
    W:not(.lx) section:not(.hero) h2{font-size:42px;margin-bottom:28px}
    W.lx h2.sc{font-size:50px;margin-bottom:30px}
    W.lx .lead{max-width:52ch;font-size:19px}

    /* letter + story: larger reading text */
    W [data-s=letter] .lead,W [data-s=letter] p[data-read]{font-size:22px!important;max-width:34em!important}
    W .wi-story .story,W.lx .lx-story .lead{font-size:26px;max-width:34em}
    W.lx .lx-story{padding:130px 0}

    /* countdown */
    W:not(.lx) .cd{gap:20px}
    W:not(.lx) .cd div{min-width:128px;padding:26px 10px}
    W:not(.lx) .cd b{font-size:54px}
    W.lx .lx-cd{gap:26px}
    W.lx .lx-cd div{flex:0 1 120px}
    W.lx .lx-cd b{font-size:76px}
    W.lx .lx-cd em{font-size:54px}
    W .cd span{font-size:16px}

    /* programme: one horizontal line (up to six items; longer ones stay a centred list) */
    W .lx-card:has(.lx-tl),W .tl{max-width:none}
    W .lx-tl:has(li:nth-child(7)),W .tl:has(li:nth-child(7)){max-width:560px;margin-inline:auto}
    W :is(.tl,.lx-tl):not(:has(li:nth-child(7))){display:flex;align-items:flex-start;padding-top:44px}
    W .lx-tl:not(:has(li:nth-child(7))){padding-inline:0;margin-top:8px}
    W .tl:not(:has(li:nth-child(7))){padding:86px 60px 44px;--tlx:60px}
    W :is(.tl,.lx-tl):not(:has(li:nth-child(7)))>li{flex:1 1 0;min-width:0;display:block;text-align:center;border:0;padding:0 12px}
    W .tl:not(:has(li:nth-child(7))) time{display:block;text-align:center;font-size:26px;margin-bottom:4px}
    W .lx-tl:not(:has(li:nth-child(7))) .ds{display:none}
    W .lx-tl:not(:has(li:nth-child(7))) b time{display:block;font-size:28px;font-family:var(--fd);margin-bottom:2px}
    W .lx-tl:not(:has(li:nth-child(7))) b span{font-size:18px}
    W .lx-tl:not(:has(li:nth-child(7))) small{padding:0}
    W .tlx:not(:has(li:nth-child(7))):before,W .tlx:not(:has(li:nth-child(7))):after{top:18px;bottom:auto;height:2px;width:auto;inset-inline:var(--tlx)}
    W .lx-tl.tlx:not(:has(li:nth-child(7))){--tlx:0px}
    W .tlx:not(:has(li:nth-child(7))):after{transform:scaleX(var(--tp,0));transform-origin:100% 50%}
    W[lang=en] .tlx:not(:has(li:nth-child(7))):after{transform-origin:0 50%}
    W .tlx:not(:has(li:nth-child(7)))>li:before{top:-30px;inset-inline-start:calc(50% - 5px)}
    W .tl.tlx:not(:has(li:nth-child(7))):before,W .tl.tlx:not(:has(li:nth-child(7))):after{top:60px}
    W .tl.tlx:not(:has(li:nth-child(7))) .tlm{top:55px}
    W .lx-tl.tlx:not(:has(li:nth-child(7))) .tlm{top:13px}
    W .tlx:not(:has(li:nth-child(7))) .tlm{margin:0;inset-inline-start:calc(var(--tlx) - 6px + var(--tp,0) * (100% - 2 * var(--tlx)))}

    /* events, dress code: side by side */
    W [data-s=events]>.wrap,W.lx [data-s=dress]>.wrap{display:flex;flex-wrap:wrap;justify-content:center;gap:0 34px}
    W [data-s=events]>.wrap>*,W.lx [data-s=dress]>.wrap>*{flex:0 0 100%}
    W [data-s=events]>.wrap>:is(.card,.lx-card,.g-book){flex:0 1 calc(50% - 17px);max-width:480px;min-width:0}
    W [data-s=events] :is(.card,.lx-card){padding:44px 34px}
    W.lx [data-s=dress]>.wrap>.lx-dress{flex:0 1 calc(50% - 17px);max-width:480px;min-width:0;margin-top:20px}
    W.lx [data-s=dress]>.wrap>.lx-dress.rev{margin-top:80px}

    /* questions: heading beside the list */
    W [data-s=faq]>.wrap{display:grid;grid-template-columns:1fr 1.7fr;gap:60px;align-items:center}
    W [data-s=faq] h2{margin:0}
    W [data-s=faq] :is(.lx-faq,.wfaq){max-width:none;width:100%;margin:0}
    W .lx-faq p,W .wfaq p{font-size:17px}

    /* reply form in two columns */
    W section[data-s=rsvp]:not(.hero)>.wrap{max-width:960px}
    W [data-s=rsvp] .lx-card{padding:56px 60px 48px}
    W:not(.lx) [data-s=rsvp] form{padding:36px 44px 40px}
    W [data-s=rsvp] form{width:100%;max-width:none;display:grid;grid-template-columns:1fr 1fr;column-gap:56px;align-items:start}
    W [data-s=rsvp] form>*{grid-column:1/-1}
    W [data-s=rsvp] form>.fa{grid-column:1}
    W [data-s=rsvp] form>.ifyes{grid-column:2;grid-row:span 2}
    W [data-s=rsvp] form>.fc{grid-column:1}
    W [data-s=rsvp] form:has([data-att=no][aria-pressed=true])>:is(.fa,.fc){grid-column:1/-1}
    W.lx [data-s=rsvp] form>.b{width:320px}

    /* wishes: what others wrote | your wish */
    W [data-s=wishes]>.wrap{display:grid;grid-template-columns:1fr 1fr;gap:0 60px;align-items:start}
    W [data-s=wishes]>.wrap>:not(.wishes,form){grid-column:1/-1}
    W [data-s=wishes] form{margin:0}

    /* photos */
    W.lx .lx-photo{height:min(76vh,720px)}
    W.lx .lx-photo.band{height:min(80vh,720px)}
    W .gal{grid-template-columns:repeat(4,1fr);gap:16px}
    W:not(.st-ghusn) .gal img:first-child{grid-column:span 2;grid-row:span 2;aspect-ratio:auto;height:100%}
    W .gal img:only-of-type{grid-column:1/-1!important;aspect-ratio:16/9!important}
    W.lx [data-s=gallery]>.wrap:has(>.lx-pol){display:flex;flex-wrap:wrap;justify-content:center;gap:26px}
    W footer:not(.st-close)>.wrap{max-width:1080px}
    W.lx [data-s=gallery]>.wrap>h2{flex:0 0 100%;margin-bottom:0}
    W.lx [data-s=gallery]>.wrap>.lx-pol{width:300px!important;margin:0!important}
    W.lx [data-s=gallery]>.wrap>.lx-pol:only-of-type{width:440px!important}
    W.lx [data-s=custom] .lx-pol{width:560px!important}
    W.lx .lx-map{aspect-ratio:auto;height:460px}

    /* painted hero: one screen, names on one line */
    W .lx-hero.lx-art{min-height:clamp(640px,100svh,980px)}
    W .lx-hero.lx-art .names{font-size:108px}
    W .lx-hero.lx-art .names i{display:inline;padding:0 .3em}
    W .lx-hero.lx-art .sub{font-size:21px}

    /* bustan */
    W .st-split{min-height:min(92svh,860px)}
    W.st-bustan .st-split{min-height:min(92svh,860px)}
    W.st-bustan .names{font-size:104px}
    W.st-bustan .st-quote{font-size:34px;max-width:24em;margin-inline:auto}
    W.st-bustan .st-rows{display:flex;gap:50px}
    W.st-bustan .st-rows li{flex:1;flex-direction:column;border:0;border-top:1px solid rgba(243,234,223,.3);padding:26px 10px 0;font-size:17px}
    W.st-bustan .st-rows li span{margin:0;text-align:center}
    W.st-bustan .st-evs{display:grid;grid-template-columns:1fr 1fr;gap:4px}
    W.st-bustan .st-evs>.wrap{grid-column:1/-1;width:100%;padding-top:60px}
    W.st-bustan .st-evs>.wrap+.st-ev:last-child{grid-column:1/-1}
    W.st-bustan .st-ev{margin:0}
    W.st-bustan .st-steps:not(:has(>:nth-child(14))){flex-direction:row;justify-content:center;align-items:flex-start}
    W.st-bustan .st-steps:not(:has(>:nth-child(14))) .st-step{flex:0 1 170px}
    W.st-bustan .st-steps:not(:has(>:nth-child(14))) .st-vl{flex:1 1 30px;width:auto;height:1px;margin:24px 0 0;transform-origin:100% 50%;scale:0 1}
    W.st-bustan .st-steps:not(:has(>:nth-child(14))) .st-vl.rv-in{scale:1 1}
    W.st-bustan .st-step b{font-size:34px}
    W.st-bustan .st-step span{font-size:17px}
    W.st-bustan .st-band{height:min(80vh,720px)}

    /* qamaria */
    W.st-qamaria .q-disc{width:480px}
    W.st-qamaria .q-cpl{max-width:780px;margin-inline:auto;grid-template-columns:1fr 90px 1fr}
    W.st-qamaria .q-cpl figcaption{font-size:26px}
    W.st-qamaria .q-dots{gap:22px;padding-top:70px}
    W.st-qamaria .q-band .verse{font-size:28px;max-width:30em;margin:auto}
    W.st-qamaria .q-boxes{gap:28px}
    W.st-qamaria .q-box{padding:40px 24px}
    W.st-qamaria .q-box h3{font-size:24px}.st-qamaria .q-box p{font-size:16px}
    W.st-qamaria .q-hearts{display:flex;flex-wrap:wrap;justify-content:center;gap:26px}
    W.st-qamaria .q-hearts{padding-top:16px}
    W.st-qamaria .q-hearts figure{width:290px!important;margin:0!important}
    W.st-qamaria .q-hearts:has(>:nth-child(4):last-child) figure{width:235px!important}

    /* lilac */
    W.st-lilac .names{font-size:120px}
    W.wi.st-lilac h2.sc{font-size:34px!important}
    W.st-lilac .l-scr{font-size:36px!important}
    W.st-lilac .l-band{padding:110px 18px}
    W.st-lilac .l-intro>.wrap:has(.st-frame){display:grid;grid-template-columns:420px 1fr;grid-template-rows:1fr auto auto auto 1fr;column-gap:100px}
    W.st-lilac .l-intro>.wrap>*{grid-column:2}
    W.st-lilac .l-intro>.wrap>:first-child{align-self:end}
    W.st-lilac .l-intro>.wrap>.st-frame{grid-column:1;grid-row:1/6;width:100%;margin:0 0 20px;align-self:center}
    W.st-lilac .l-org{grid-template-columns:repeat(3,1fr)}
    W.st-lilac .l-org>div{padding:36px 30px}
    W.st-lilac .l-org>div:last-child:nth-child(3n+1){grid-column:span 3}
    W.st-lilac .l-org>div:last-child:nth-child(3n+2){grid-column:span 2}
    W.st-lilac .l-org h3{font-size:20px}.st-lilac .l-org p{font-size:15.5px}

    /* ghusn */
    W.st-ghusn .st-hero{display:grid;grid-template-columns:1fr 1fr;align-items:center;min-height:min(96svh,900px)}
    W.st-ghusn .g-art{width:min(400px,58vh);margin:0 auto}
    W.st-ghusn .st-hero>.wrap{max-width:none;margin:0}
    W.st-ghusn .g-save{font-size:88px}
    W.st-ghusn .g-tag{font-size:36px}
    W.st-ghusn .g-sub{font-size:20px}
    W.st-ghusn .g-blobcard{max-width:860px;margin:8px auto;padding:70px 90px}
    W.st-ghusn .g-book{grid-template-columns:1fr;align-content:start}
    W.st-ghusn .g-book img{height:auto;aspect-ratio:4/3;padding:12px 12px 0}
    W.st-ghusn .g-book .pg{padding:34px 34px 30px}
    W.st-ghusn .gal{grid-template-columns:repeat(3,1fr);gap:24px}
    W.st-ghusn .gal img{grid-column:auto;aspect-ratio:3/4;margin:0}
    W.st-ghusn .gal img:nth-child(3n+2){margin-top:50px;margin-bottom:-50px}
    W.st-ghusn [data-s=gallery]{padding-bottom:110px}
  }
  `.replace(/\bW(?=[ :.[])/g, '.wi.wi.wi');
  let done = false;
  function ensureCss() { if (done) return; done = true; const s = document.createElement('style'); s.id = 'waad-wide-css'; s.textContent = CSS; document.head.appendChild(s); }
  // name the section's outer element, so the layout can address it
  const mark = (id, html) => String(html || '').replace(/^\s*<(section|header|footer|div)\b/, `<$1 data-s="${id}"`);
  window.WaadWide = { ensureCss, mark };
})();

;
/* Waad invitation in English. The couple's own words come from data.en (filled in the editor);
   the invitation's fixed wording is translated here from a dictionary, also for text that changes later
   (countdown end, RSVP answers, toasts), through a MutationObserver on the invitation. */
(function () {
  'use strict';
  const D = {
    'بسم الله الرحمن الرحيم': 'In the name of God, the Most Gracious, the Most Merciful',
    'أنتم مدعوون!': 'You are invited!', 'أنتم مدعوون': 'You are invited', 'أحبّاءنا الأعزاء': 'Dear loved ones',
    'شاركونا لنجعل هذا اليوم': 'Join us to make this day', 'لا يُنسى': 'unforgettable',
    'اكتشفوا التفاصيل': 'Discover the details', 'فتح الدعوة': 'Open the invitation', 'اضغطوا لفتح الدعوة': 'Tap to open the invitation',
    'التاريخ': 'Date', 'المكان': 'Place', 'يوم': 'Days', 'ساعة': 'Hours', 'دقيقة': 'Minutes', 'ثانية': 'Seconds',
    'العدّ التنازلي': 'Countdown', 'باقي على الفرح': 'Counting down to the big day', 'باقي على ليلتنا': 'Until our night', 'تمّ الفرح': 'The big day has come',
    'مبروك! اليوم يومنا، وننتظركم بكل حب.': 'Today is the day! We are waiting for you with love.',
    'شكراً لكل من شاركنا فرحتنا، ودعواتكم كانت أجمل هدية.': 'Thank you for sharing our joy. Your prayers were the most beautiful gift.',
    'برنامج الحفل': 'Programme', 'برنامج اليوم': 'The day\'s programme', 'المناسبات': 'Events', 'موعدنا': 'Save the date',
    'أضف للتقويم': 'Add to calendar', 'الخريطة': 'Map', 'الموقع على الخريطة': 'Open in maps', 'افتح الخريطة': 'Open the map', 'الموقع': 'Location',
    'صورة 1': 'Photo 1', 'صورة 2': 'Photo 2', 'صورة 3': 'Photo 3', 'صورة 4': 'Photo 4', 'صورة 5': 'Photo 5', 'صورة 6': 'Photo 6', 'صورة 7': 'Photo 7', 'صورة 8': 'Photo 8', 'صورة 9': 'Photo 9', 'صورة 10': 'Photo 10', 'صورة 11': 'Photo 11', 'صورة 12': 'Photo 12', 'صور': 'Photos', 'السابق': 'Previous', 'التالي': 'Next', 'قبل ما تجون': 'Good to know', 'اللباس': 'Dress code', 'الرجال:': 'Men:', 'السيدات:': 'Women:', 'من قصتنا': 'Our moments', 'المسوا الماء': 'Touch the water', 'المسوا السماء': 'Touch the sky', 'المسوا لينطلق الحمام': 'Touch to free the doves', 'أطلقوا الحمام': 'Free the doves', 'المسوا الصندوق': 'Touch the box', 'المسوا اللؤلؤة': 'Touch the pearl', 'المسوا الحرير': 'Touch the silk', 'بنت': 'Girl', 'ما بقي على أذان المغرب': 'Until the Maghrib call to prayer', 'ما بقي على السحور': 'Until suhoor', 'ما بقي على الغبقة': 'Until the ghabga', 'رسالة لأصحاب الدعوة': 'A message for your hosts', 'رسالة لأصحاب الدعوة (اختياري)': 'A message for your hosts (optional)', 'ما بقي على العيد': 'Until Eid', 'رسالة لأهل البيت': 'A message for the family', 'رسالة لأهل البيت (اختياري)': 'A message for the family (optional)', 'عيد': 'Eid', 'ولد': 'Boy', 'رسالة للوالدين': 'A message for the parents', 'رسالة للوالدين (اختياري)': 'A message for the parents (optional)', 'المسوا المرآة': 'Touch the mirror', 'ما بقي على ليلتنا': 'Until our night', 'المرآة تراكم في تلك الليلة': 'The mirror already shows you there that night', 'ليلتنا تكتمل بكم': 'Our night is complete with you', 'المسوا الدلّة': 'Touch the coffee pot', 'المسوا القهوة': 'Touch the coffee', 'وُضع الفنجان، والجواب في قاعه': 'The cup is set down; the answer lies at its bottom', 'والجواب: نعم': 'And the answer is: yes', 'فلتُشرب القهوة': 'Now let the coffee be poured', 'فنجانكم محفوظ على الصينية': 'Your cup is waiting on the tray', 'دامت أفراحكم': 'May your joys last', 'المسوا المخطط': 'Touch the drawing', 'اطووا المخطط': 'Fold it flat', 'أقيموا المشروع': 'Stand it up', 'المشروع على مكتبكم': 'The project on your desk', 'ورقة القص والطي': 'The page to cut and fold', 'اطبعوا الورقة، قصّوا الخطوط المتصلة، واطووا المتقطعة، فيقف المشروع أمامكم.': 'Print the page, cut the solid lines, fold the dashed ones, and the project stands up in front of you.', 'تنزيل الورقة': 'Download the page', 'المسوا الكرة': 'Touch the globe', 'ما بقي على كشف السر': 'Until the secret is out', 'ما بقي على لقائنا': 'Until we meet', 'يوم السر': 'The day of the secret', 'بعد السر': 'After the secret', 'فرحة أكبر': 'A bigger joy', 'الموعد': 'The date', 'المواعيد': 'The dates', 'حرّكوا القمر': 'Move the moon', 'المسوا الشمس': 'Touch the sun', 'أول اللقاء': 'First touch', 'لحظة الخاتم': 'The diamond ring', 'تمام الفرح': 'Full joy', 'أُضيء لكم نجم في سمائهما': 'A star is lit for you in their sky', 'أديروا القارورة': 'Turn the flask', 'المسوا القارورة': 'Touch the flask', 'ما بقي على يومنا': 'Until our day', 'النوتة الأولى': 'Top note', 'نوتة القلب': 'Heart note', 'نوتة القاعدة': 'Base note', 'حُفظت لكم قارورة من عطرهما': 'A flask of their scent is kept for you', 'انثروا السكّر': 'Throw some sugar', 'وُضعت لكم شريحة قرب العروسين': 'A slice was set for you beside the couple', 'هزّوا الغصن': 'Shake the bough', 'زُرعت لكم وردة على المائدة': 'A rose was planted for you on the table', 'المسوا الريش': 'Touch the feathers', 'سقطت لكم ريشة، ومكانكم بيننا': 'A feather fell for you, your place is with us', 'أطلقوا الصافرة': 'Sound the whistle', 'خُتمت تذكرتكم، ومقعدكم محجوز': 'Your ticket is stamped, your seat is kept', 'المسوا الزليج': 'Touch the tiles', 'باقي على يومنا': 'Until our day', 'وُضعت قطعتكم في الفسيفساء': 'Your tile is set in the mosaic', 'أطلقوا فانوسًا': 'Send up a lantern', 'أُضيفت وردتكم إلى الورد': 'Your rose is now with the others', 'أُضيء فانوسكم على الدرب': 'Your lantern is lit on the trail', 'أُضيفت لؤلؤتكم إلى الماء': 'Your pearl is now on the water', 'مرّروا لتدخلوا الدار': 'Scroll to step inside', 'افتحوا الدعوة': 'Open the invitation', 'تخطّي': 'Skip', 'وجّهوا الضوء': 'Steer the light', 'أُضيء قاربكم في الخليج': 'Your boat is now lit in the bay', 'لفّوا المفتاح': 'Wind the key', 'اعزفوا نغمة': 'Play a note', 'أضفنا نغمتكم إلى اللحن': 'Your note has joined the tune', 'كتم اللحن': 'Mute the tune', 'تشغيل اللحن': 'Play the tune', 'المسوا القماش': 'Touch the cloth', 'مرّروا للدخول': 'Scroll to come in', 'دعوة مخبأة تحت البريق': 'An invitation is waiting under the glitter', 'انفخوا على البريق': 'Blow on the glitter', 'المسوا هنا لتشغيل النفخ': 'Touch here to turn on blowing', 'أو امسحوه بإصبعكم': 'or wipe it with a finger', 'امسحوا البريق بإصبعكم': 'Wipe the glitter with a finger', 'انفخوا الآن': 'Now blow', 'ادخلوا': 'Come in', 'مرّروا للأسفل': 'Scroll down', 'بكل الحب والفرح': 'With love and joy', 'اضغطوا لإطلاق الحمام': 'Tap to let the doves fly', 'المسوا الماء': 'Touch the water', 'المسوا الورد': 'Touch the roses', 'المسوا البوابة': 'Touch the gate', 'المسوا المجسّم': 'Touch the model', 'عن المشروع': 'About the project', 'فريق المشروع': 'The project team', 'الفريق': 'Team', 'المشرف': 'Supervisor', 'لجنة المناقشة': 'Defence committee', 'الفكرة': 'The idea', 'البحث': 'The research', 'التنفيذ': 'The making', 'النتيجة': 'The result', 'صور المشروع': 'Project photos', 'صور من المشروع': 'Photos of the project', 'باقي على المناقشة': 'Until the defence', 'مناقشة مشروع تخرّج': 'Graduation project defence', 'رسالة لفريق المشروع': 'A note for the team', 'رسالة لفريق المشروع (اختياري)': 'A note for the team (optional)', 'بكل الحب والفرح': 'With love and joy', 'ندعوكم لمشاركتنا ليلة العمر': 'we invite you to share the night of our lives', 'المسوا القلب': 'Touch the heart', 'المسوا المنطاد': 'Touch the balloon', 'المسوا البجعتين': 'Touch the swans', 'افتحوا الزجاجة': 'Open the bottle', 'المسوا الكرة': 'Touch the globe', 'المسوا الساعة': 'Touch the watch', 'ومن هنا تبدأ حكايتنا': 'Our story',
    'تأكيد الحضور': 'RSVP', 'نرجو تأكيد الحضور': 'Kindly confirm your attendance', 'هل ستحضرون؟': 'Will you attend?',
    'نعم، بكل سرور': 'Joyfully accept', 'بكل سرور': 'Joyfully accept', 'للأسف، لن أستطيع': 'Regretfully decline', 'نعتذر': 'Regretfully decline', 'نعم': 'Yes', 'لا': 'No',
    'أي المناسبات ستحضرون؟': 'Which events will you attend?', 'اسمكم': 'Your name', 'الاسم': 'Name', 'عدد الحضور': 'Number of guests',
    'رسالة للعروسين (اختياري)': 'A note for the couple (optional)', 'رسالة للعروسين': 'A note for the couple', 'إرسال الرد': 'Send reply', 'إرسال': 'Send',
    'وصلنا ردكم، شكراً!': 'Thank you, we got your reply!', 'وصلنا اعتذاركم.': 'We received your apology.', 'نشكركم ونتمنى نشوفكم قريباً.': 'Thank you, we hope to see you soon.',
    'تقدرون تعدّلون ردكم في أي وقت من نفس الرابط.': 'You can change your reply any time from the same link.',
    'اكتبوا الاسم لو سمحتم': 'Please write your name', 'ما وصل الرد، جربوا مرة ثانية': 'Your reply did not go through, please try again',
    'تهاني الأحباب': 'Wishes', 'كونوا أول من يكتب تهنئة': 'Be the first to leave a wish', 'التهنئة': 'Your wish', 'أرسلوا التهنئة': 'Send your wish',
    'اكتبوا الاسم والتهنئة': 'Please write your name and wish', 'ما وصلت التهنئة': 'Your wish did not go through',
    'شكراً! ستظهر تهنئتكم بعد أن يراها العروسان.': 'Thank you! Your wish will appear once the couple sees it.',
    'للتنسيق والاستفسار': 'Questions & coordination', 'إذا كان عندكم أي سؤال، تواصلوا مع': 'For any questions, contact', 'للاستفسار': 'Questions', 'اتصال': 'Call', 'واتساب': 'WhatsApp',
    'نتمنى أن نراكم': 'We hope to see you', 'صُنعت بحب مع': 'Made with love by', 'وعد': 'Waad',
    'الرمز': 'Code', 'هذه الدعوة خاصة. أدخلوا الرمز المكتوب في رسالة الدعوة.': 'This invitation is private. Enter the code from your invitation message.',
    'تشغيل الموسيقى': 'Play music', 'إيقاف الموسيقى': 'Pause music', 'صورة العروسين': 'The couple', 'صورة للعروسين': 'A photo of the couple',
    'هذه معاينة: الرد لا يُحفظ': 'Preview: the reply is not saved', 'هذه معاينة': 'This is a preview'
  };
  // patterns for text with a value inside
  const P = [
    [/^إذا كان عندكم أي سؤال[,،] تواصلوا مع (.+)$/, 'For any questions, contact $1'], [/^إلى (.+)$/, 'To $1'], [/^الساعة (.+)$/, 'at $1'], [/^الفصل (.+)$/, 'Chapter $1'], [/^خريطة (.+)$/, 'Map of $1'], [/^صورة (\d+) للعروسين$/, 'Photo $1 of the couple'],
    [/^نرجو تأكيد الحضور قبل (.+)$/, 'Kindly reply before $1'], [/^نرجو الرد قبل (.+)$/, 'Kindly reply before $1'], [/^(\d+) مقاعد?$/, '$1 seats'], [/^طاولة (.+)$/, 'Table $1'], [/^عدد الحضور \(محجوز لكم (\d+)\)$/, 'Number of guests ($1 seats reserved for you)'], [/^إذا كان عندكم أي سؤال، تواصلوا مع (.+)$/, 'For any questions, contact $1'], [/^قبل (.*\d.*)$/, 'Before $1'], [/^رسالة (للعروسين|للخطيبين|لأصحاب الفرحة)( \(اختياري\))?$/, 'A note for the hosts$2'], [/^شكراً! ستظهر تهنئتكم بعد أن يراها .+\.$/, 'Thank you! Your wish will appear once they see it.']
  ];
  const tr = s => {
    let t = s.trim(); if (!t || !/[؀-ۿ]/.test(t)) return null;
    if (/[A-Za-z]/.test(t)) { const u = t.replace(/،\s*/g, ', ').replace(/ و(?=[A-Za-z])/g, ' & '); if (u !== t) { s = s.replace(t, u); t = u; if (!/[؀-ۿ]/.test(t)) return s; } }
    if (D[t]) return s.replace(t, D[t]);
    for (const [re, to] of P) if (re.test(t)) return s.replace(t, t.replace(re, to));
    return null;
  };
  function walk(root) {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentNode && /^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.nodeName) || n.parentNode.closest('[data-own]') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    const todo = []; while (w.nextNode()) todo.push(w.currentNode);
    todo.forEach(n => { const v = tr(n.nodeValue); if (v != null) n.nodeValue = v; });
    (root.querySelectorAll ? [root, ...root.querySelectorAll('[placeholder],[aria-label],[alt],[title]')] : []).forEach(el => ['placeholder', 'aria-label', 'alt', 'title'].forEach(a => { if (el.getAttribute && el.getAttribute(a)) { const v = tr(el.getAttribute(a)); if (v != null) el.setAttribute(a, v); } }));
  }
  function apply(wi) {
    if (wi.parentNode && wi.parentNode._i18n) wi.parentNode._i18n.disconnect();
    walk(wi);
    if (wi._i18n) wi._i18n.disconnect();
    const mo = new MutationObserver(ms => { mo.disconnect(); ms.forEach(m => { if (m.type === 'characterData') { const v = tr(m.target.nodeValue); if (v != null) m.target.nodeValue = v; } else m.addedNodes.forEach(n => n.nodeType === 1 ? walk(n) : n.nodeType === 3 && (v => v != null && (n.nodeValue = v))(tr(n.nodeValue))); }); mo.observe(wi, { childList: true, subtree: true, characterData: true }); });
    mo.observe(wi, { childList: true, subtree: true, characterData: true }); wi._i18n = mo; if (wi.parentNode) wi.parentNode._i18n = mo;
  }
  // the invitation data in English: English fields override, the rest stays (names, verse…)
  function enData(d) {
    const e = d.en || {}, o = JSON.parse(JSON.stringify(d));
    ['bride', 'groom', 'hosts', 'intro', 'welcome', 'headline', 'greeting', 'closing', 'story', 'city'].forEach(k => { if (e[k]) o[k] = e[k]; });
    (o.events || []).forEach((ev, i) => { const x = (e.events || [])[i] || {}; ['name', 'venue', 'address'].forEach(k => { if (x[k]) ev[k] = x[k]; }); });
    (o.schedule || []).forEach((s, i) => { const x = (e.schedule || [])[i]; if (x) s.text = x; });
    if (o.dress && e.dress) o.dress.text = e.dress;
    if (o.dress && e.dressMen) o.dress.men = e.dressMen;
    if (o.dress && e.dressWomen) o.dress.women = e.dressWomen;
    if (e.contact && o.contact) o.contact.name = e.contact;
    if (o.project && e.project) Object.keys(e.project).forEach(k => { if (e.project[k] && k !== 'major') o.project[k] = e.project[k]; });
    (o.faq || []).forEach((f, i) => { const x = (e.faq || [])[i] || {}; if (x.q) f.q = x.q; if (x.a) f.a = x.a; });
    (o.questions || []).forEach((q, i) => { const x = (e.questions || [])[i]; if (x) q.label = x; });
    o.months = 'en'; o.showVerse = e.verse === false ? false : o.showVerse;
    return o;
  }
  window.WaadI18n = { apply, enData, tr, D };
})();

;
/* Waad invitation renderer. render(root, payload, tpl, opts) draws a full invitation.
   payload: {slug, data, guest, myRsvp, wishes} from Core.publicInvite.
   opts: {frame, preview, skipOpening, onRsvp(args)->Promise, onWish(args)->Promise, onPin(pin)} */
(function () {
  'use strict';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nl = s => esc(s).replace(/\n/g, '<br>');

  // ---------- dates ----------
  function toDate(d, t) { const [y, m, dd] = String(d || '2027-01-01').split('-').map(Number); const [h, mi] = String(t || '19:00').split(':').map(Number); return new Date(y, (m || 1) - 1, dd || 1, h || 0, mi || 0); }
  function fmt(d, t, months) {
    const x = toDate(d, t); const loc = months === 'gulf' ? 'ar-EG-u-nu-latn' : 'ar-JO-u-nu-latn';
    let greg = '', hijri = '', time = '', day = '';
    if (months === 'en') {
      try {
        day = new Intl.DateTimeFormat('en-GB', { weekday: 'long' }).format(x);
        greg = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(x);
        hijri = new Intl.DateTimeFormat('en-GB-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).format(x).replace(/\s*AH$/, '') + ' AH';
        time = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' }).format(x);
      } catch (e) { greg = d; time = t; }
      return { day, greg, hijri, time, date: x };
    }
    try {
      day = new Intl.DateTimeFormat(loc, { weekday: 'long' }).format(x);
      greg = new Intl.DateTimeFormat(loc, { day: 'numeric', month: 'long', year: 'numeric' }).format(x);
      hijri = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }).format(x).replace(/\s*هـ$/, '') + ' هـ';
      const h = x.getHours(), mi = String(x.getMinutes()).padStart(2, '0');
      time = (h % 12 || 12) + ':' + mi + (h < 12 ? ' صباحاً' : h < 17 ? ' ظهراً' : ' مساءً');
    } catch (e) { greg = d; time = t; }
    return { day, greg, hijri, time, date: x };
  }
const OW = d => { const C = window.WaadCore; return (C && C.OCC[C.occOf(d)]) || { to: 'للعروسين', who: 'العروسان' }; };
const NM = (d, mid, e) => { const f = e || (x => x); const C = window.WaadCore; return C ? (C.OCC[C.occOf(d)].pair && d.groom ? f(d.bride) + mid + f(d.groom) : f(d.bride)) : f(d.bride) + mid + f(d.groom || ''); };
  function gcal(ev, data) {
    const s = toDate(ev.date, ev.time), e = new Date(s.getTime() + 4 * 3600e3);
    const f = x => x.getFullYear() + String(x.getMonth() + 1).padStart(2, '0') + String(x.getDate()).padStart(2, '0') + 'T' + String(x.getHours()).padStart(2, '0') + String(x.getMinutes()).padStart(2, '0') + '00';
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(ev.name + ': ' + NM(data, ' و')) +
      '&dates=' + f(s) + '/' + f(e) + '&location=' + encodeURIComponent((ev.venue || '') + '، ' + (ev.address || ''));
  }

  // ---------- ornaments ----------
  function orn(type, c, w) {
    w = w || 220;
    if (type === 'geometric') return `<svg class="orn" width="${w}" height="34" viewBox="0 0 220 34" aria-hidden="true"><g fill="none" stroke="${c}" stroke-width="1.4"><path d="M0 17H80M140 17H220"/><path d="M110 3l4.1 9.9 9.9 4.1-9.9 4.1-4.1 9.9-4.1-9.9-9.9-4.1 9.9-4.1z" fill="${c}"/><rect x="100" y="7" width="20" height="20" transform="rotate(45 110 17)"/><path d="M86 17l5-5 5 5-5 5zM124 17l5-5 5 5-5 5z" fill="${c}"/></g></svg>`;
    if (type === 'stars') return `<svg class="orn" width="${w}" height="30" viewBox="0 0 220 30" aria-hidden="true"><path d="M0 15H88M132 15H220" stroke="${c}" stroke-width="1.2"/><g fill="${c}"><path d="M110 3l2.6 9.4 9.4 2.6-9.4 2.6-2.6 9.4-2.6-9.4-9.4-2.6 9.4-2.6z"/><path d="M95 10l1.2 3.8 3.8 1.2-3.8 1.2-1.2 3.8-1.2-3.8-3.8-1.2 3.8-1.2zM125 10l1.2 3.8 3.8 1.2-3.8 1.2-1.2 3.8-1.2-3.8-3.8-1.2 3.8-1.2z"/></g></svg>`;
    if (type === 'line') return `<svg class="orn" width="${w}" height="24" viewBox="0 0 220 24" aria-hidden="true"><path d="M0 12H92M128 12H220" stroke="${c}" stroke-width="1.2"/><circle cx="104" cy="12" r="8" fill="none" stroke="${c}" stroke-width="1.4"/><circle cx="116" cy="12" r="8" fill="none" stroke="${c}" stroke-width="1.4"/></svg>`;
    // floral
    return `<svg class="orn" width="${w}" height="40" viewBox="0 0 220 40" aria-hidden="true"><g fill="none" stroke="${c}" stroke-width="1.3" stroke-linecap="round"><path d="M96 20C80 20 66 12 48 14S16 26 0 20M124 20c16 0 30-8 48-6s32 12 48 6"/></g><g fill="${c}"><path d="M60 13c-4-6-1-10 4-11-1 5-1 8-4 11zM160 13c4-6 1-10-4-11 1 5 1 8 4 11zM36 17c-5-3-5-8-1-11 1 4 2 7 1 11zM184 17c5-3 5-8 1-11-1 4-2 7-1 11z"/>${[0, 72, 144, 216, 288].map(a => `<ellipse cx="110" cy="13" rx="3.4" ry="6" transform="rotate(${a} 110 20)"/>`).join('')}</g><circle cx="110" cy="20" r="2.6" fill="${c}" stroke="#fff" stroke-width="1"/></svg>`;
  }

  // ---------- styles ----------
  const CSS = `
  .wi{container-type:inline-size;--r:18px;background:var(--bg);color:var(--ink);font-family:var(--fb);line-height:1.75;min-height:100%;text-align:center;position:relative;overflow-x:hidden}
  .wi *{box-sizing:border-box}
  .wi a{color:inherit}
  .wi .wrap{max-width:560px;margin:0 auto;padding:0 18px}
  .wi section{padding:44px 0}
  .wi .fd{font-family:var(--fd)}
  .wi h2{font-family:var(--fd);font-weight:600;font-size:30px;line-height:1.3;margin:6px 0 18px;color:var(--ink)}
  .wi .muted{color:var(--mu)}
  .wi .orn{display:block;margin:0 auto;max-width:72%;height:auto}
  .wi .hero{min-height:94vh;display:flex;align-items:center;justify-content:center;padding:36px 0}
  .wi.in-frame .hero{min-height:640px}
  .wi .hcard{position:relative;padding:44px 24px;width:100%}
  .wi .h-frame .hcard{background:var(--card);border-radius:6px;outline:1.5px solid var(--ac);outline-offset:-12px;box-shadow:0 20px 60px -30px rgba(0,0,0,.35)}
  .wi .h-arch .hcard{background:var(--card);border-radius:240px 240px 10px 10px;border:1.5px solid var(--ac);padding-top:80px;box-shadow:0 20px 60px -30px rgba(0,0,0,.35)}
  .wi .h-arch .hcard:before{content:"";position:absolute;inset:10px;border-radius:230px 230px 6px 6px;border:1px solid var(--ac);opacity:.45;pointer-events:none}
  .wi .h-circle .hcard:before{content:"";position:absolute;left:50%;top:50%;width:min(420px,92cqi);aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;background:var(--soft);opacity:.7;z-index:-1}
  .wi .h-circle .hcard{z-index:0;isolation:isolate}
  .wi .to{display:inline-block;font-size:15px;padding:6px 16px;border-radius:99px;background:var(--soft);margin-bottom:18px}
  .wi .hosts{font-size:16px;margin:16px 0 4px}
  .wi .names{font-family:var(--fd);font-size:clamp(40px,14cqi,76px);line-height:1.15;margin:14px 0;color:var(--ink);font-weight:600}
  .wi .names .amp{display:block;font-size:.5em;color:var(--ac);line-height:1.3}
  .wi .hdate{font-size:18px;margin-top:14px}
  .wi .hdate b{font-family:var(--fd);font-size:24px;display:block;color:var(--ac);font-weight:600}
  .wi .verse{font-family:'Amiri',serif;font-size:18px;margin:20px auto 0;max-width:420px;opacity:.9}
  .wi .cd{display:flex;gap:10px;justify-content:center;direction:rtl;flex-wrap:wrap}
  .wi .cd div{min-width:72px;padding:14px 6px;background:var(--card);border-radius:var(--r);box-shadow:0 8px 24px -16px rgba(0,0,0,.35)}
  .wi .cd b{display:block;font-family:var(--fd);font-size:32px;line-height:1.1;color:var(--ac);font-variant-numeric:tabular-nums}
  .wi .cd span{font-size:13px}
  .wi .wfaq{padding:6px 20px;text-align:start}
  .wi .wfaq details+details{border-top:1px solid color-mix(in srgb,var(--ink) 14%,transparent)}
  .wi .wfaq summary{list-style:none;cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:12px;padding:15px 0;font-weight:700;font-size:16px}
  .wi .wfaq summary::-webkit-details-marker{display:none}
  .wi .wfaq summary:after{content:"+";flex:none;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:var(--ac);color:var(--on,#fff);font-size:18px;line-height:1;transition:transform .35s}
  .wi .wfaq details[open] summary:after{transform:rotate(45deg)}
  .wi .wfaq summary:focus-visible{outline:2px solid var(--ac);outline-offset:2px}
  .wi .wfaq p{margin:0 0 16px;line-height:1.75;opacity:.85}
  .wi .card{background:var(--card);border-radius:var(--r);padding:26px 20px;margin:0 0 16px;box-shadow:0 10px 30px -18px rgba(0,0,0,.3)}
  .wi .ev h3{font-family:var(--fd);font-size:24px;margin:0 0 8px;color:var(--ac);font-weight:600}
  .wi .ev .when{font-size:17px}
  .wi .ev .hj{font-size:14px}
  .wi .ev .where{margin:12px 0 16px;font-size:16px}
  .wi .btns{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
  .wi .b{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:46px;padding:10px 20px;border-radius:99px;border:1.5px solid var(--ac);background:transparent;color:var(--ink);font:inherit;font-size:15px;font-weight:500;text-decoration:none;cursor:pointer;transition:transform .2s,background .2s}
  .wi .b:hover{transform:translateY(-2px)}
  .wi .b.pri{background:var(--ac);color:var(--on);border-color:var(--ac)}
  .wi .b:focus-visible,.wi input:focus-visible,.wi textarea:focus-visible,.wi select:focus-visible{outline:3px solid var(--ac);outline-offset:2px}
  .wi .tl{list-style:none;padding:0;margin:0 auto;max-width:380px;text-align:start}
  .wi .tl li{display:flex;gap:16px;align-items:baseline;padding:12px 0;border-bottom:1px dashed color-mix(in srgb,var(--ac) 45%,transparent)}
  .wi .tl li:last-child{border:0}
  .wi .tl time{font-family:var(--fd);color:var(--ac);font-size:18px;min-width:58px;direction:ltr;text-align:end}
  .wi .dots{display:flex;gap:10px;justify-content:center;margin-top:14px}
  .wi .dots i{width:34px;height:34px;border-radius:50%;border:2px solid var(--card);box-shadow:0 0 0 1px var(--ac)}
  .wi .gal{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}
  .wi .gal img{width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:14px;display:block}
  .wi .gal img:first-child{grid-column:1/-1;aspect-ratio:4/3}
  .wi form{text-align:start}
  .wi label{display:block;font-size:15px;font-weight:500;margin:14px 0 6px}
  .wi input,.wi textarea,.wi select{width:100%;font:inherit;font-size:16px;padding:12px 14px;border-radius:12px;border:1.5px solid color-mix(in srgb,var(--ink) 22%,transparent);background:var(--bg);color:var(--ink)}
  .wi textarea{min-height:90px;resize:vertical}
  .wi .seg{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .wi .seg button{min-height:52px;border-radius:12px;border:1.5px solid color-mix(in srgb,var(--ink) 22%,transparent);background:var(--bg);color:var(--ink);font:inherit;font-size:16px;cursor:pointer}
  .wi .seg button[aria-pressed=true]{background:var(--ac);border-color:var(--ac);color:var(--on);font-weight:700}
  .wi .evrow{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 0}
  .wi .seg.choice{margin-bottom:6px}.wi.lx .lx-form .seg.choice{flex-direction:row;flex-wrap:wrap;gap:4px 26px}
  .wi .evrow .seg{grid-template-columns:auto auto;gap:6px}
  .wi .evrow .seg button{min-height:44px;min-width:44px;padding:0 14px;font-size:14px}
  .wi .done{padding:12px;border-radius:12px;background:var(--soft);margin-top:14px;text-align:center}
  .wi .err{color:#B3261E;font-size:14px;min-height:20px;margin-top:8px}
  .wi .wish{background:var(--card);border-radius:14px;padding:14px 16px;margin-bottom:10px;text-align:start;box-shadow:0 6px 18px -14px rgba(0,0,0,.3)}
  .wi .wish b{display:block;font-size:14px;color:var(--ac)}
  .wi footer{padding:30px 0 90px;font-size:13px}
  .wi .closing{font-family:var(--fd);font-size:26px;line-height:1.5;margin:10px 0 18px}
  .wi .mus{position:fixed;bottom:18px;left:18px;z-index:6;width:48px;height:48px;border-radius:50%;border:0;background:var(--ac);color:var(--on);cursor:pointer;box-shadow:0 8px 20px -8px rgba(0,0,0,.5);display:grid;place-items:center}
  .wi .mus svg{width:22px;height:22px}
  .wi .wlang{position:fixed;top:14px;left:14px;z-index:6;min-width:46px;height:44px;padding:0 12px;border-radius:99px;border:1px solid color-mix(in srgb,var(--ac) 60%,transparent);background:color-mix(in srgb,var(--card) 88%,transparent);color:var(--ink);font:600 14px/1 var(--fb);cursor:pointer;box-shadow:0 6px 16px -8px rgba(0,0,0,.4);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
  .wi[lang=en] .cd,.wi[lang=en] .lx-cd{direction:ltr}
  .wi[lang=en]{letter-spacing:0}
  .wi .mus.on{animation:wiSpin 4s linear infinite}
  @keyframes wiSpin{to{transform:rotate(360deg)}}
  .wi .lock{min-height:100vh;display:grid;place-items:center;padding:24px}
  .wi .lock form{max-width:320px;width:100%;text-align:center}
  .rv{opacity:0;transform:translateY(26px);transition:opacity .9s ease,transform .9s cubic-bezier(.2,.7,.2,1)}
  .rv-in{opacity:1;transform:none}
  .wi .hero .rv{transition-duration:1.1s}
  /* v0.5 motion: rise + unblur, script headings written in from the right, cards tip up in 3D, staggered timeline, ticking countdown, gold shine */
  .rv{opacity:0;transform:translateY(30px) scale(.98);filter:blur(5px);transition:opacity 1s ease,transform 1.15s cubic-bezier(.16,1,.3,1),filter 1s ease,clip-path 1.6s cubic-bezier(.65,0,.35,1)}
  .rv-in{opacity:1;transform:none;filter:none}
  .wi h2.rv,.wi .sc.rv,.wi .names.rv,.wi .closing.rv{transform:none;filter:none;opacity:1;clip-path:inset(calc(-45% - 40px) -12% calc(-45% - 40px) 86%);opacity:.0001}
  .wi h2.rv-in,.wi .sc.rv-in,.wi .names.rv-in,.wi .closing.rv-in{clip-path:inset(calc(-45% - 40px) -12%);opacity:1}
  .wi .card.rv,.wi .lx-card.rv,.wi form.rv{transform:perspective(900px) rotateX(14deg) translateY(46px);transform-origin:50% 100%}
  .wi .card.rv-in,.wi .lx-card.rv-in,.wi form.rv-in{transform:none}
  .wi .tl li,.wi .lx-tl li{opacity:0;translate:-26px 0;transition:opacity .7s ease,translate .9s cubic-bezier(.16,1,.3,1)}
  .wi .tl.rv-in li,.wi .rv-in .lx-tl li{opacity:1;translate:0 0}
  .wi .tl li:nth-child(2),.wi .lx-tl li:nth-child(2){transition-delay:.12s}.wi .tl li:nth-child(3),.wi .lx-tl li:nth-child(3){transition-delay:.24s}.wi .tl li:nth-child(4),.wi .lx-tl li:nth-child(4){transition-delay:.36s}.wi .tl li:nth-child(5),.wi .lx-tl li:nth-child(5){transition-delay:.48s}.wi .tl li:nth-child(n+6),.wi .lx-tl li:nth-child(n+6){transition-delay:.6s}
  .wi .cd b.tk{animation:wiTk .55s cubic-bezier(.16,1,.3,1)}
  @keyframes wiTk{from{transform:translateY(-48%);opacity:0;filter:blur(2px)}}
  .wi .cd-done{font-family:var(--fd);font-size:clamp(20px,6cqi,28px);line-height:1.6;color:var(--ac);max-width:420px;margin:0 auto}
  /* programme drawn along a gold line as the guest scrolls (v0.6) */
  .wi .tl.tlx,.wi .lx-tl.tlx{--tlx:9px;--tlpad:30px;position:relative;padding-inline-start:var(--tlpad)}
  .wi .tl.card.tlx{--tlx:22px;--tlpad:48px}
  .wi .tlx:before,.wi .tlx:after{content:"";position:absolute;top:8px;bottom:8px;inset-inline-start:var(--tlx);width:2px;border-radius:2px;background:color-mix(in srgb,var(--ac) 22%,transparent)}
  .wi .tlx:after{background:linear-gradient(var(--ac),color-mix(in srgb,var(--ac) 55%,#fff));transform:scaleY(var(--tp,0));transform-origin:50% 0}
  .wi .tlx>li{position:relative}
  .wi .tlx>li:before{content:"";position:absolute;inset-inline-start:calc(var(--tlx) - 4px - var(--tlpad));top:calc(50% - 5px);width:10px;height:10px;border-radius:50%;border:2px solid color-mix(in srgb,var(--ac) 45%,transparent);background:var(--bg);box-sizing:border-box;transition:background .4s,border-color .4s,scale .4s cubic-bezier(.34,1.56,.64,1)}
  .wi .tlx>li.past:before{background:var(--ac);border-color:var(--ac);scale:1.2}
  .wi .tlx .tlm{position:absolute;inset-inline-start:calc(var(--tlx) - 5px);top:calc(8px + var(--tp,0) * (100% - 16px));width:12px;height:12px;margin-top:-6px;border-radius:50%;background:var(--ac);box-shadow:0 0 0 5px color-mix(in srgb,var(--ac) 22%,transparent),0 0 14px var(--ac);z-index:1;pointer-events:none}
  /* hand-painted flowers on every template (v0.6) */
  .wi .hero,.wi .wi-story{position:relative;overflow:hidden}
  .wi .hero>.wrap,.wi .wi-story>.wrap{position:relative;z-index:1}
  .wi .wfl{position:absolute;z-index:2;pointer-events:none;width:min(34%,190px);filter:drop-shadow(0 10px 14px rgba(40,20,20,.28));animation:wfIn 1.6s cubic-bezier(.16,1,.3,1) both,wfSway 9s ease-in-out 1.6s infinite alternate}
  .wi .wfl1{top:-40px;inset-inline-start:-44px;rotate:165deg}
  .wi .wfl2{bottom:-24px;inset-inline-end:-48px;rotate:28deg;transform-origin:50% 100%;animation-delay:.25s,1.85s}
  .wi .wfl3{top:-60px;inset-inline-end:-50px;rotate:200deg;width:min(30%,170px);opacity:.95}
  @keyframes wfIn{from{opacity:0;transform:scale(.85) rotate(-8deg)}to{opacity:1;transform:none}}
  @keyframes wfSway{to{transform:rotate(4deg)}}
  @media (prefers-reduced-motion:reduce){.wi .wfl{animation:none}}
  .wi .wi-story{background:color-mix(in srgb,var(--ac) 14%,var(--bg));text-align:center}
  .wi .wi-story .story{font-family:var(--fd);font-size:clamp(19px,5.6cqi,24px);line-height:1.9;max-width:30ch;margin:0 auto}
  .wi .cd div{transition:transform .4s cubic-bezier(.34,1.56,.64,1)}
  .wi .cd div:hover{transform:translateY(-4px)}
  .wi:not(.lx) .names.rv-in{background:linear-gradient(105deg,var(--ink) 40%,color-mix(in srgb,var(--ac) 75%,#fff) 50%,var(--ink) 60%) 100% 0/300% 100% no-repeat;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;animation:wiShine 2.4s 1.5s ease-in-out forwards}
  .wi:not(.lx) .names.rv-in .amp{-webkit-text-fill-color:var(--ac)}
  @keyframes wiShine{to{background-position:0 0}}
  .wi .b{position:relative;overflow:hidden;isolation:isolate}
  .wi .b:after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(100deg,transparent 25%,rgba(255,255,255,.3) 50%,transparent 75%);transform:translateX(-130%);transition:transform .9s cubic-bezier(.2,.8,.2,1);pointer-events:none}
  .wi .b:hover:after{transform:translateX(130%)}
  .wi .wish.rv-in{animation:wiPop .7s cubic-bezier(.34,1.56,.64,1) both}
  @keyframes wiPop{from{scale:.9}}
  @media(prefers-reduced-motion:reduce){.rv{opacity:1;transform:none;transition:none;filter:none;clip-path:none!important}.wi .tl li,.wi .lx-tl li{opacity:1;translate:0 0}.wi .cd b.tk,.wi .names.rv-in,.wi .wish.rv-in{animation:none}.wi .mus.on{animation:none}.wi .b:hover{transform:none}}
  `;
  let cssDone = false;
  function ensureCss() { if (cssDone) return; cssDone = true; const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); }
  function onColor(hex) { const C = window.WaadTemplates.contrast; return C(hex, '#FFFFFF') >= C(hex, '#1E1C1A') ? '#FFFFFF' : '#1E1C1A'; }

  function applyVars(el, tpl) {
    const p = tpl.p;
    el.style.setProperty('--bg', p.bg); el.style.setProperty('--card', p.card); el.style.setProperty('--ink', p.ink);
    el.style.setProperty('--ac', p.accent); el.style.setProperty('--soft', p.soft); el.style.setProperty('--mu', p.muted || p.ink);
    el.style.setProperty('--on', onColor(p.accent));
    el.style.setProperty('--fd', `'${tpl.f.d}', 'Amiri', serif`); el.style.setProperty('--fb', `'${tpl.f.b}', 'Tajawal', system-ui, sans-serif`);
    el.style.setProperty('--fs', `'${tpl.f.s || tpl.f.d}', '${tpl.f.d}', 'Amiri', serif`);
    const L = tpl.lux || {}, btn = L.btn || p.accent;
    el.style.setProperty('--btn', btn); el.style.setProperty('--onbtn', onColor(btn)); el.style.setProperty('--dk', L.dark || (tpl.dark ? p.card : p.ink));
  }

  // The code of a design is loaded the first time it is drawn. Until then the page keeps what it showed before.
  function render(root, pl, tpl, opts) {
    const L = window.WaadLoad, d0 = pl && pl.data, work = !!(d0 && d0.occasion === 'project' && d0.project), turn = root._wiTurn = {};
    if (!L || !L.missing(tpl, work).length) return draw(root, pl, tpl, opts);
    if (!root.firstElementChild) root.innerHTML = `<div class="wi-wait wl-w" role="status" style="min-height:100vh;display:grid;place-content:center;background:${tpl.p.bg};color:${tpl.p.ink}"><span style="font:500 17px/1.7 Tajawal,sans-serif;opacity:.8">نفتح الدعوة…</span></div>`;
    L.design(tpl, work).then(() => { if (root._wiTurn === turn && root.isConnected) draw(root, pl, tpl, opts); }, () => {
      if (root._wiTurn === turn && root.isConnected) root.innerHTML = '<div class="err-page"><div><p>تعذّر تحميل الدعوة. تأكدوا من الاتصال.</p><button type="button" class="btn pri" onclick="location.reload()">حاولوا مرة أخرى</button></div></div>';
    });
  }

  function draw(root, pl, tpl, opts) {
    opts = opts || {};
    const pl0 = pl, I18 = window.WaadI18n;
    const hasEn = !!(I18 && !pl.locked && pl.data && pl.data.en && pl.data.en.on);
    const EN = hasEn && opts.lang === 'en';
    if (EN) pl = Object.assign({}, pl, { data: I18.enData(pl.data) });
    ensureCss(); window.WaadWide.ensureCss();
    if (root._wiTimer) clearInterval(root._wiTimer);
    if (root._wiAudio) { try { root._wiAudio.pause(); } catch (e) {} root._wiAudio = null; }
    const frame = opts.frame || null;
    window.WaadFX.stopAmbient(frame || undefined);
    const p = tpl.p;
    const luxe = tpl.layout === 'luxe' && window.WaadLuxe;
    const wi = document.createElement('div'); wi.className = 'wi' + (luxe ? ' lx' : '') + (frame ? ' in-frame' : '') + (tpl.dark ? ' is-dark' : '') + (luxe && tpl.st ? ' st st-' + tpl.st : '') + (tpl.boxed ? ' boxed' : '');
    if (window.WaadThemes) window.WaadThemes.apply(wi, tpl); wi.dir = EN ? 'ltr' : 'rtl'; wi.lang = EN ? 'en' : 'ar';
    applyVars(wi, tpl);
    if (luxe && window.WaadPainted) Object.entries(window.WaadPainted.vars(tpl)).forEach(([k, v]) => wi.style.setProperty(k, v));
    root.innerHTML = ''; root.appendChild(wi);

    // locked with a PIN
    if (pl.locked) {
      wi.innerHTML = `<div class="lock"><form class="card"><div class="names" style="font-size:40px">${esc(pl.names)}</div><p class="muted">هذه الدعوة خاصة. أدخلوا الرمز المكتوب في رسالة الدعوة.</p><label for="wiPin">الرمز</label><input id="wiPin" inputmode="numeric" autocomplete="off" required><div class="err" role="alert"></div><button class="b pri" style="width:100%;margin-top:8px">فتح الدعوة</button></form></div>`;
      wi.querySelector('form').addEventListener('submit', e => { e.preventDefault(); opts.onPin && opts.onPin(wi.querySelector('#wiPin').value.trim(), msg => { wi.querySelector('.err').textContent = msg; }); });
      return;
    }

    const d = pl.data, g = pl.guest;
    const events = d.events || [];
    const first = events.find(e => e.rsvp) || events[0];
    const f0 = first ? fmt(first.date, first.time, d.months) : null;
    const O = (w) => orn(tpl.orn, p.accent, w);
    const rsvpEvents = events.filter(e => e.rsvp);
    const max = g ? (+g.seats || 1) : (+d.maxSeats || 6);
    const deadline = d.rsvpDeadline ? fmt(d.rsvpDeadline, '12:00', d.months) : null;

    const my = pl.myRsvp;
    let h = '';
    if (luxe) h = window.WaadLuxe.build(pl, tpl, { esc, nl, fmt, gcal });
    else {
    const order = window.WaadTemplates.sectionOrder(d, tpl);
    const titles = {}; order.forEach(s => { if (s.title) titles[s.id] = s.title; });
    const T = (id, def) => esc(titles[id] || def);
    const S = {};
const fl = d.showFlora === false ? null : window.WaadTemplates.flora(tpl);
    const flimg = (k, c) => fl ? `<img class="${c}" src="img/art/${fl[k]}.webp" alt="" aria-hidden="true" loading="lazy" decoding="async">` : '';
    S.hero = `<section class="hero h-${tpl.hero}">${flimg('top', 'wfl wfl1')}${flimg('bottom', 'wfl wfl2')}<div class="wrap"><div class="hcard">
      ${g ? `<div class="to" data-rv>إلى ${esc(g.name)}</div>` : ''}
      <div data-rv="1">${O()}</div>
      <p class="hosts" data-rv="2">${esc(d.hosts)}</p>
      <p class="muted" data-rv="2">${esc(d.intro)}</p>
      <div class="names" data-rv="3" role="heading" aria-level="1">${NM(d, '<span class="amp">&amp;</span>', esc)}</div>
      ${f0 ? `<div class="hdate" data-rv="4"><b>${esc(f0.day)}</b>${esc(f0.greg)}<div class="muted" style="font-size:15px">${esc(f0.hijri)}</div></div>` : ''}
      <div data-rv="5" style="margin-top:18px">${O(160)}</div>
      ${d.showVerse && d.verse ? `<p class="verse" data-rv="5">﴿ ${esc(d.verse)} ﴾</p>` : ''}
    </div></div></section>`;

    if (f0 && f0.date > new Date()) S.countdown = `<section><div class="wrap"><h2 data-rv>${T('countdown', 'باقي على الفرح')}</h2><div class="cd" data-rv="1" aria-live="off"><div><b data-k="d">0</b><span>يوم</span></div><div><b data-k="h">0</b><span>ساعة</span></div><div><b data-k="m">0</b><span>دقيقة</span></div><div><b data-k="s">0</b><span>ثانية</span></div></div></div></section>`;
    else if (f0) S.countdown = `<section><div class="wrap"><h2 data-rv>${T('countdown_done', 'تمّ الفرح')}</h2><p class="cd-done" data-rv="1">شكراً لكل من شاركنا فرحتنا، ودعواتكم كانت أجمل هدية.</p></div></section>`;

    if (d.welcome) S.letter = `<section><div class="wrap">${titles.letter ? `<h2 data-rv>${T('letter', '')}</h2>` : `<div data-rv>${O(140)}</div>`}<p data-rv="1" data-read style="font-size:18px;max-width:440px;margin:16px auto 0">${nl(d.welcome)}</p></div></section>`;

    if (events.length) {
      let eh = `<section><div class="wrap"><h2 data-rv>${T('events', events.length > 1 ? 'المناسبات' : 'موعدنا')}</h2>`;
      events.forEach((e, i) => {
        const x = fmt(e.date, e.time, d.months);
        eh += `<div class="card ev" data-rv="${i % 3}"><h3>${esc(e.name)}</h3><div class="when">${esc(x.day)}، ${esc(x.greg)}</div><div class="hj muted">${esc(x.hijri)}</div><div class="when" style="margin-top:4px">الساعة ${esc(x.time)}</div>
          <div class="where"><b>${esc(e.venue)}</b><br><span class="muted">${esc(e.address)}</span></div>
          <div class="btns">${e.map ? `<a class="b" href="${esc(e.map)}" target="_blank" rel="noopener">الموقع على الخريطة</a>` : ''}<a class="b" href="${esc(gcal(e, d))}" target="_blank" rel="noopener">أضف للتقويم</a></div></div>`;
      });
      S.events = eh + `</div></section>`;
    }

    if (d.schedule && d.schedule.length) {
      S.timeline = `<section><div class="wrap"><h2 data-rv>${T('timeline', 'برنامج الحفل')}</h2><ol class="tl card" data-rv="1">${d.schedule.map(s => `<li><time>${esc(s.time)}</time><span>${esc(s.text)}</span></li>`).join('')}</ol></div></section>`;
    }

    if (d.dress && (d.dress.text || (d.dress.colors || []).length)) {
      S.dress = `<section><div class="wrap"><h2 data-rv>${T('dress', 'اللباس')}</h2><p data-rv="1">${esc(d.dress.text)}</p>${(d.dress.colors || []).length ? `<div class="dots" data-rv="2">${d.dress.colors.map(c => `<i style="background:${esc(c)}" title="${esc(c)}"></i>`).join('')}</div>` : ''}</div></section>`;
    }

    if (d.photos && d.photos.length) {
      S.gallery = `<section><div class="wrap"><h2 data-rv>${T('gallery', 'من قصتنا')}</h2><div class="gal">${d.photos.slice(0, 7).map((u, i) => `<img data-rv="${i % 3}" src="${esc(u)}" alt="صورة ${i + 1} للعروسين" loading="lazy">`).join('')}</div></div></section>`;
    }


    const faqs = (d.faq || []).filter(f => f && f.q && f.a);
    if (faqs.length) {
      S.faq = `<section><div class="wrap"><h2  data-rv>${T('faq', 'قبل ما تجون')}</h2><div class="wfaq card" data-rv="1">${faqs.map((f, i) => `<details${i ? '' : ' open'}><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</div></div></section>`;
    }

    // RSVP
    S.rsvp = `<section id="rsvp"><div class="wrap"><h2 data-rv>${T('rsvp', 'تأكيد الحضور')}</h2>${deadline ? `<p class="muted" data-rv="1">نرجو الرد قبل ${esc(deadline.greg)}</p>` : ''}
      <form class="card" data-rv="2" novalidate>
        <div class="fa"><label for="wiName">الاسم</label><input id="wiName" name="name" autocomplete="name" value="${esc(g ? g.name : '')}" required>
        <label id="wiAttL">هل ستحضرون؟</label>
        <div class="seg" role="group" aria-labelledby="wiAttL"><button type="button" data-att="yes" aria-pressed="true">بكل سرور</button><button type="button" data-att="no" aria-pressed="false">نعتذر</button></div></div>
        <div class="ifyes">
          <label for="wiSeats">عدد الحضور${g ? ` (محجوز لكم ${max})` : ''}</label>
          <select id="wiSeats" name="seats">${Array.from({ length: max }, (_, i) => `<option value="${i + 1}">${i + 1}</option>`).join('')}</select>
          ${rsvpEvents.length > 1 ? `<label>أي المناسبات ستحضرون؟</label>${rsvpEvents.map(e => `<div class="evrow"><span>${esc(e.name)}</span><div class="seg" data-ev="${esc(e.id)}"><button type="button" data-v="yes" aria-pressed="true">نعم</button><button type="button" data-v="no" aria-pressed="false">لا</button></div></div>`).join('')}` : ''}
          ${(d.questions || []).filter(q => !window.WaadCore.isChoice(q)).map(q => window.WaadCore.askHtml(q, esc)).join('')}
        </div>
        <div class="fc">${(d.questions || []).filter(q => window.WaadCore.isChoice(q)).map(q => window.WaadCore.askHtml(q, esc)).join('')}<label for="wiMsg">رسالة ${OW(d).to} (اختياري)</label><textarea id="wiMsg" name="msg" maxlength="500"></textarea></div>
        <div class="err" role="alert"></div>
        <button class="b pri" style="width:100%;margin-top:6px">إرسال الرد</button>
        <div class="done" role="status" hidden></div>
      </form></div></section>`;

    if (d.wishesOn) {
      S.wishes = `<section><div class="wrap"><h2 data-rv>${T('wishes', 'تهاني الأحباب')}</h2><div class="wishes">${(pl.wishes || []).map(w => `<div class="wish" data-rv><b>${esc(w.name)}</b>${esc(w.text)}</div>`).join('') || '<p class="muted" data-rv>كونوا أول من يكتب تهنئة</p>'}</div>
        <form class="card wf" data-rv="1" novalidate><label for="wiWN">اسمكم</label><input id="wiWN" maxlength="60" required><label for="wiWT">التهنئة</label><textarea id="wiWT" maxlength="400" required></textarea><div class="err" role="alert"></div><button class="b pri" style="width:100%">أرسلوا التهنئة</button><div class="done" role="status" hidden></div></form></div></section>`;
    }

    if (d.contact && (d.contact.name || d.contact.phone)) {
      const ph = String(d.contact.phone || '').replace(/[^\d+]/g, '');
      S.contact = `<section><div class="wrap"><h2 data-rv>${T('contact', 'للاستفسار')}</h2><p data-rv="1">${esc(d.contact.name)}</p><div class="btns" data-rv="2">${ph ? `<a class="b" href="tel:${esc(ph)}">اتصال</a><a class="b" href="https://wa.me/${esc(ph.replace('+', ''))}" target="_blank" rel="noopener">واتساب</a>` : ''}</div></div></section>`;
    }

    const custom = s => {
      const ti = s.title ? `<h2 data-rv>${esc(s.title)}</h2>` : '';
      if (s.custom === 'photo') return s.img ? `<section><div class="wrap">${ti}<img class="cimg" data-rv="1" src="${esc(s.img)}" alt="${esc(s.title || '')}" loading="lazy" style="width:100%;border-radius:18px;display:block">${s.text ? `<p data-rv="2" style="margin-top:14px">${nl(s.text)}</p>` : ''}</div></section>` : '';
      if (s.custom === 'quote') return s.text ? `<section><div class="wrap">${ti}<div data-rv>${O(140)}</div><p class="verse" data-rv="1">${nl(s.text)}</p></div></section>` : '';
      return (ti || s.text || s.img) ? `<section><div class="wrap">${ti}${s.text ? `<p data-rv="1" style="font-size:18px;max-width:440px;margin:0 auto">${nl(s.text)}</p>` : ''}${s.img ? `<img data-rv="2" src="${esc(s.img)}" alt="" loading="lazy" style="width:100%;border-radius:18px;margin-top:18px;display:block">` : ''}</div></section>` : '';
    };
    if (d.story) S.story = `<section class="wi-story">${flimg('top', 'wfl wfl3')}<div class="wrap"><div data-rv>${O()}</div><h2 data-rv="1">${T('story', 'ومن هنا تبدأ حكايتنا')}</h2><p class="story" data-rv="2">${esc(d.story).replace(/\n/g, '<br>')}</p></div></section>`;
    if (window.WaadInjaz) window.WaadInjaz.base(S, d, T, esc, '');
    S.closing = `<footer><div class="wrap"><div data-rv>${O()}</div><p class="closing" data-rv="1">${esc(d.closing)}</p><p class="names" data-rv="2" style="font-size:34px">${NM(d, ' &amp; ', esc)}</p><p class="muted" style="margin-top:30px">صُنعت بحب مع <b>وعد</b></p></div></footer>`;
    h = order.filter(s => s.on !== false).map(s => window.WaadWide.mark(s.custom ? 'custom' : s.id, s.custom ? custom(s) : S[s.id])).join('\n');
    if (d.music) h += `<button class="mus" type="button" aria-label="تشغيل الموسيقى" aria-pressed="false"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9 17.5a2.5 2.5 0 1 1-2.5-2.5c.3 0 .6 0 .9.1V5l11-2v12.5a2.5 2.5 0 1 1-2.5-2.5c.3 0 .6 0 .9.1V7.2L9 8.4z"/></svg></button>`;
    }
    if (hasEn) h += `<button class="wlang" type="button" data-own lang="${EN ? 'ar' : 'en'}" aria-label="${EN ? 'عرض الدعوة بالعربية' : 'View in English'}">${EN ? 'عربي' : 'EN'}</button>`;
    wi.innerHTML = h;
    const wl = wi.querySelector('.wlang');
    if (wl) wl.addEventListener('click', () => { render(root, pl0, tpl, Object.assign({}, opts, { lang: EN ? 'ar' : 'en', skipOpening: true })); const w2 = root.querySelector('.wi'); if (w2 && !opts.frame) w2.scrollIntoView(); });
    if (EN) I18.apply(wi);

    // countdown
    const cd = wi.querySelector('.cd');
    if (cd && f0) {
      const tick = () => {
        let s = Math.max(0, Math.floor((f0.date - new Date()) / 1000));
        if (s === 0 && !cd._done) { cd._done = true; clearInterval(root._wiTimer); const sec = cd.closest('.wrap'); const h = sec && sec.querySelector('h2'); if (h) h.textContent = 'تمّ الفرح'; cd.outerHTML = '<p class="cd-done rv rv-in">مبروك! اليوم يومنا، وننتظركم بكل حب.</p>'; return; }
        const v = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
        cd.querySelectorAll('b').forEach(b => { const x = String(v[b.dataset.k]); if (b.textContent === x) return; const first = b.textContent === '0' && !b._ran; b.textContent = x; b._ran = true; if (first) return; b.classList.remove('tk'); void b.offsetWidth; b.classList.add('tk'); });
        if (!wi.isConnected) clearInterval(root._wiTimer);
      };
      tick(); root._wiTimer = setInterval(tick, 1000);
    }

    // music
    const mb = wi.querySelector('.mus');
    let audio = null;
    if (mb) {
      audio = new Audio(d.music); audio.loop = true; root._wiAudio = audio;
      const set = on => { mb.classList.toggle('on', on); mb.setAttribute('aria-pressed', on); mb.setAttribute('aria-label', on ? 'إيقاف الموسيقى' : 'تشغيل الموسيقى'); };
      mb.addEventListener('click', () => { if (audio.paused) audio.play().then(() => set(true)).catch(() => {}); else { audio.pause(); set(false); } });
      audio._set = set;
    }

    // RSVP form
    const form = wi.querySelector('#rsvp form');
    let att = 'yes';
    const setAtt = v => { att = v; form.querySelectorAll('[data-att]').forEach(b => b.setAttribute('aria-pressed', b.dataset.att === v)); form.querySelector('.ifyes').hidden = v === 'no'; };
    form.querySelectorAll('[data-att]').forEach(b => b.addEventListener('click', () => setAtt(b.dataset.att)));
    form.querySelectorAll('[data-ev]').forEach(sg => sg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => sg.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)))));
    form.querySelectorAll('[data-choice]').forEach(sg => sg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { sg.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); sg.dispatchEvent(new CustomEvent('choose', { bubbles: true, detail: b.dataset.v })); })));
    const showDone = r => {
      const box = form.querySelector('.done'); box.hidden = false;
      box.innerHTML = r.att === 'yes' ? `<b>وصلنا ردكم، شكراً!</b><br>بانتظاركم${r.seats > 1 ? ` (${r.seats} أشخاص)` : ''}. ${g && g.table ? `طاولتكم رقم <b>${esc(g.table)}</b>.` : ''}<br><span class="muted">تقدرون تعدّلون ردكم في أي وقت من نفس الرابط.</span>` : '<b>وصلنا اعتذاركم.</b> نشكركم ونتمنى نشوفكم قريباً.';
    };
    if (my) {
      setAtt(my.att);
      const sel = form.querySelector('#wiSeats'); if (sel && my.seats) sel.value = String(Math.min(my.seats, max));
      form.querySelector('#wiMsg').value = my.msg || '';
      Object.entries(my.events || {}).forEach(([k, v]) => { const sg = form.querySelector(`[data-ev="${k}"]`); if (sg) sg.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); });
      Object.entries(my.answers || {}).forEach(([k, v]) => { const i = form.querySelector(`[data-q="${k}"]`); if (!i) return; if (i.dataset.choice === undefined) i.value = v; else i.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); });
      showDone(my);
    }
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const er = form.querySelector('.err'); er.textContent = '';
      const name = form.querySelector('#wiName').value.trim();
      if (!name) { er.textContent = 'اكتبوا الاسم لو سمحتم'; form.querySelector('#wiName').focus(); return; }
      const events = {}; form.querySelectorAll('[data-ev]').forEach(sg => { const on = sg.querySelector('[aria-pressed=true]'); events[sg.dataset.ev] = on ? on.dataset.v : 'yes'; });
      const answers = {}; form.querySelectorAll('[data-q]').forEach(i => { if (i.dataset.choice !== undefined) { const b = i.querySelector('[aria-pressed=true]'); if (b) answers[i.dataset.q] = b.dataset.v; } else if (i.value.trim()) answers[i.dataset.q] = i.value.trim(); });
      const args = { slug: pl.slug, token: g ? g.token : '', name, att, seats: +(form.querySelector('#wiSeats') || {}).value || 1, events, answers, msg: form.querySelector('#wiMsg').value };
      const btn = form.querySelector('button.pri'); btn.disabled = true;
      try { const r = opts.onRsvp ? await opts.onRsvp(args) : { rsvp: Object.assign({}, args) }; showDone(r.rsvp || args); }
      catch (x) { er.textContent = x.message || 'ما وصل الرد، جربوا مرة ثانية'; }
      btn.disabled = false;
    });

    // wishes
    const wf = wi.querySelector('.wf');
    if (wf) wf.addEventListener('submit', async e => {
      e.preventDefault();
      const er = wf.querySelector('.err'); er.textContent = '';
      const name = wf.querySelector('#wiWN').value.trim(), text = wf.querySelector('#wiWT').value.trim();
      if (!name || !text) { er.textContent = 'اكتبوا الاسم والتهنئة'; return; }
      try { if (opts.onWish) await opts.onWish({ slug: pl.slug, name, text }); wf.querySelector('.done').hidden = false; wf.querySelector('.done').textContent = 'شكراً! ستظهر تهنئتكم بعد أن يراها ' + OW(pl.data).who + '.'; wf.querySelector('#wiWT').value = ''; }
      catch (x) { er.textContent = x.message || 'ما وصلت التهنئة'; }
    });

    // opening + motion
    const start = () => { window.WaadFX.ambient(tpl.ambient, p, tpl.density, frame || undefined); if (audio) audio.play().then(() => audio._set(true)).catch(() => {}); };
    window.WaadFX.reveal(wi);
    if (window.WaadMotion) { const e0 = (d.events || [])[0]; window.WaadMotion.init(wi, frame || null, { names: esc(NM(d, ' و ', x => x)) + (e0 && e0.date ? ' · ' + e0.date.split('-').reverse().join('.') : ''), mono: esc(NM(d, ' ', x => (x || ' ')[0])) }); }
    // programme line: fills and lights each item as it passes 60% of the screen
    const tls = [...wi.querySelectorAll('.tl, .lx-tl')];
    if (tls.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      tls.forEach(t => { t.classList.add('tlx'); const m = document.createElement('i'); m.className = 'tlm'; m.setAttribute('aria-hidden', 'true'); t.appendChild(m); });
      let q = 0;
      const upd = () => {
        if (!wi.isConnected) { document.removeEventListener('scroll', on, true); removeEventListener('resize', on); return; }
        const ref = frame ? frame.getBoundingClientRect() : { top: 0, height: innerHeight };
        const mid = ref.top + ref.height * .6;
        tls.forEach(t => {
          const r = t.getBoundingClientRect();
          const lis = [...t.querySelectorAll(':scope > li')];
          // wide screens lay the programme out sideways: fill it over a stretch of scrolling instead of by height
          const side = lis.length > 1 && getComputedStyle(t).display === 'flex';
          const tp = Math.min(1, Math.max(0, side ? (ref.top + ref.height * .85 - r.top) / (ref.height * .45) : (mid - r.top) / Math.max(1, r.height)));
          t.style.setProperty('--tp', tp.toFixed(3));
          lis.forEach((li, i) => { const b = li.getBoundingClientRect(); li.classList.toggle('past', side ? tp > (i + .5) / lis.length : b.top + b.height / 2 < mid); });
        });
      };
      const on = () => { if (!q) q = requestAnimationFrame(() => { q = 0; upd(); }); };
      document.addEventListener('scroll', on, true); addEventListener('resize', on); upd();
    }
    if (luxe) window.WaadLuxe.parallax(wi, frame ? root : null);
    if (luxe && window.WaadAlmas) window.WaadAlmas.mount(wi, frame, tpl, root);
    if (luxe && window.WaadRiwaq) window.WaadRiwaq.mount(wi, frame, tpl, root);
    if (luxe && window.WaadHikaya) window.WaadHikaya.mount(wi, frame, tpl, root);
    if (luxe && window.WaadInjaz) window.WaadInjaz.mount(wi, frame, tpl, root, d);
    if (luxe && window.WaadHadil) window.WaadHadil.mount(wi, frame, tpl, root);
    if (luxe && window.WaadWamid) window.WaadWamid.mount(wi, frame, tpl, root);
    if (luxe && window.WaadWaraq) window.WaadWaraq.mount(wi, frame, tpl, root);
    if (luxe && window.WaadTiraz) window.WaadTiraz.mount(wi, frame, tpl, root);
    if (luxe && window.WaadRawda) window.WaadRawda.mount(wi, frame, tpl, root);
    if (luxe && window.WaadBahw) window.WaadBahw.mount(wi, frame, tpl, root);
    if (luxe && window.WaadLayla) window.WaadLayla.mount(wi, frame, tpl, root);
    if (luxe && window.WaadAhd) window.WaadAhd.mount(wi, frame, tpl, root);
    if (luxe && window.WaadUfuq) window.WaadUfuq.mount(wi, frame, tpl, root);
    if (luxe && window.WaadWisal) window.WaadWisal.mount(wi, frame, tpl, root);
    if (luxe && window.WaadMadd) window.WaadMadd.mount(wi, frame, tpl, root);
    if (luxe && window.WaadMiqat) window.WaadMiqat.mount(wi, frame, tpl, root);
    if (luxe && window.WaadManara) window.WaadManara.mount(wi, frame, tpl, root);
    if (luxe && window.WaadHareer) window.WaadHareer.mount(wi, frame, tpl, root);
    if (luxe && window.WaadSura) window.WaadSura.mount(wi, frame, tpl, root);
    if (luxe && window.WaadMiraat) window.WaadMiraat.mount(wi, frame, tpl, root);
    if (luxe && window.WaadFinjan) window.WaadFinjan.mount(wi, frame, tpl, root);
    if (luxe && window.WaadMukhattat) window.WaadMukhattat.mount(wi, frame, tpl, root);
    if (luxe && window.WaadHilal) window.WaadHilal.mount(wi, frame, tpl, root);
    if (luxe && window.WaadFanoos) window.WaadFanoos.mount(wi, frame, tpl, root);
    if (luxe && window.WaadEidiyya) window.WaadEidiyya.mount(wi, frame, tpl, root);
    if (luxe && window.WaadSirr) window.WaadSirr.mount(wi, frame, tpl, root);
    if (luxe && window.WaadKusoof) window.WaadKusoof.mount(wi, frame, tpl, root);
    if (luxe && window.WaadItr) window.WaadItr.mount(wi, frame, tpl, root);
    if (luxe && window.WaadTabaqat) window.WaadTabaqat.mount(wi, frame, tpl, root);
    if (luxe && window.WaadGhaith) window.WaadGhaith.mount(wi, frame, tpl, root);
    if (luxe && window.WaadTaous) window.WaadTaous.mount(wi, frame, tpl, root);
    if (luxe && window.WaadSafar) window.WaadSafar.mount(wi, frame, tpl, root);
    if (luxe && window.WaadFusayfisa) window.WaadFusayfisa.mount(wi, frame, tpl, root);
    if (luxe && window.WaadMahara) window.WaadMahara.mount(wi, frame, tpl, root);
    if (luxe && window.WaadLahn) window.WaadLahn.mount(wi, frame, tpl, root);
    if (luxe && window.WaadMashrabiya) window.WaadMashrabiya.mount(wi, frame, tpl, root);
    if (luxe && window.WaadFusul) window.WaadFusul.mount(wi, frame, tpl, root);
    if (opts.skipOpening || tpl.opening === 'none') start();
    else {
      const op = window.WaadFX.opening(tpl.opening, p, { to: g ? 'إلى ' + esc(g.name) : '', names: NM(d, ' &amp; ', esc), mono: esc(NM(d, ' ', x => (x || ' ')[0])), date: esc(String((luxe ? (d.events || []).map(e => e.date || '').sort().pop() : ((d.events || [])[0] || {}).date) || '').split('-').reverse().join(' . ')), tpl, data: d, cover: d.cover || (d.photos || [])[0] }, start, frame || undefined);
      if (op) { ['--fs', '--dk', '--btn'].forEach(k => op.style.setProperty(k, wi.style.getPropertyValue(k))); op.style.setProperty('--fd', `'${tpl.f.d}', 'Amiri', serif`); op.style.fontFamily = `'${tpl.f.b}', 'Tajawal', sans-serif`; }
    }
  }

  window.WaadInvite = { render, fmt, orn, applyVars, esc };
})();

;
/* Waad API client. Server mode: talks to server.js. Local mode (file://, artifact preview, no server):
   runs the same core.js rules in the browser, data kept in localStorage (or memory). */
(function () {
  'use strict';
  const Core = window.WaadCore;
  const KEY = 'waad-db-v1';
  let mode = 'local', db = null, admin = false;
  const clone = o => o === undefined ? o : JSON.parse(JSON.stringify(o));

  function loadLocal() {
    try { const v = JSON.parse(localStorage.getItem(KEY)); if (v && v.invites) return v; } catch (e) {}
    return Core.seed(Core.emptyDb());
  }
  function saveLocal() { try { localStorage.setItem(KEY, JSON.stringify(db)); return true; } catch (e) { return false; } }

  // Static build (GitHub Pages): set by tools/build-pages.js. There is no server, so skip the ping.
  const STATIC = window.WAAD_STATIC || null;

  async function init() {
    if (STATIC) { mode = 'local'; db = loadLocal(); admin = true; saveLocal(); return mode; }
    if (location.protocol === 'http:' || location.protocol === 'https:') {
      try {
        const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 1200);
        const r = await fetch('api/ping', { cache: 'no-store', signal: ctl.signal }); clearTimeout(t);
        const j = r.ok ? await r.json() : null;
        if (j && j.server) { mode = 'server'; admin = !!j.admin; return mode; }
      } catch (e) {}
    }
    mode = 'local'; db = loadLocal(); admin = true; saveLocal();
    return mode;
  }

  async function call(op, args) {
    if (mode === 'server') {
      const r = await fetch('api/rpc', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ op, args: args || {} }) });
      const j = await r.json().catch(() => ({ error: 'خطأ في الاتصال' }));
      if (!r.ok) { const e = new Error(j.error || 'خطأ'); e.status = r.status; throw e; }
      return j;
    }
    const fn = Core.ops[op]; if (!fn) throw new Error('عملية غير معروفة');
    try {
      const out = fn(db, clone(args || {}));
      if (Core.WRITE_OPS.includes(op)) saveLocal();
      return clone(out);
    } catch (e) { const x = new Error(e.message); x.status = e.code; throw x; }
  }

  async function login(password) {
    if (mode !== 'server') { admin = true; return true; }
    const r = await fetch('api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) });
    if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Error(j.error || 'تعذّر الدخول'); }
    admin = true; return true;
  }
  async function logout() { if (mode === 'server') await fetch('api/logout'); admin = mode !== 'server'; }

  // shrink images before upload / storage
  function readFile(file) { return new Promise((ok, bad) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => bad(new Error('تعذّرت قراءة الملف')); r.readAsDataURL(file); }); }
  async function shrinkImage(file, max) {
    const url = await readFile(file);
    const img = await new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => bad(new Error('الصورة غير صالحة')); i.src = url; });
    const k = Math.min(1, max / Math.max(img.width, img.height));
    const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', .82);
  }
  async function upload(file, ctx) {
    const isImg = /^image\//.test(file.type), isAud = /^audio\//.test(file.type);
    if (!isImg && !isAud) throw new Error('اختاروا صورة أو ملف صوت');
    let dataUrl = isImg ? await shrinkImage(file, mode === 'server' ? 1800 : 1100) : await readFile(file);
    if (mode === 'server') {
      if (dataUrl.length > 11e6) throw new Error('الملف أكبر من 8 ميغا');
      const r = await fetch('api/upload', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ name: file.name, dataUrl }, ctx || {})) });
      const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'تعذّر الرفع');
      return j.url;
    }
    if (dataUrl.length > 2.2e6) throw new Error('في النسخة التجريبية الحد 1.5 ميغا للملف. على الخادم الحد 8 ميغا.');
    return dataUrl;
  }

  function resetLocal() { if (mode !== 'local') return; db = Core.seed(Core.emptyDb()); saveLocal(); }
  function exportLocal() { return JSON.stringify(db, null, 1); }

  window.WaadAPI = { init, call, login, logout, upload, shrinkImage, resetLocal, exportLocal, get mode() { return mode; }, get admin() { return admin; }, get isStatic() { return !!STATIC; }, get staticConfig() { return STATIC; } };
})();

;
/* Waad site content: every text, image and section of the home page, editable from the dashboard (#/admin/site).
   DEFAULT is the built-in content; settings.site holds the team's edits. SCHEMA describes the editor fields. */
(function () {
  'use strict';
  const clone = o => JSON.parse(JSON.stringify(o));

  const DEFAULT = {
    nav: { cta: 'اطلبوا دعوتكم' },
    footer: { text: 'دعوات أعراس رقمية بالعربي' },
    sections: [
      { id: 'hero', type: 'hero', on: true, eyebrow: 'دعوات أعراس رقمية · عربي من الأساس', title: 'دعوة عرسكم\nتُفتح على الجوال', em: 'مثل ظرف حقيقي',
        lead: 'قوالب متحركة مصممة بذوق عربي: عصافير تطير، وورد يتساقط، وافتتاح يفاجئ ضيوفكم. ومعها تأكيد حضور ولوحة تعرفون منها كل شيء.',
        cta1: 'شوفوا القوالب', cta2: 'جرّبوا دعوة حيّة', ticks: ['جاهزة خلال 48 ساعة', 'ضيوف بلا حد', 'تعديلات مجانية'], badge: 'هكذا يصلكم تأكيد الحضور', img: '' },
      { id: 'templates', type: 'templates', on: true, eyebrow: 'القوالب', title: 'اختاروا الإحساس، ونحن نكمّل الباقي', text: 'كل قالب فيه افتتاح خاص وحركة خاصة. اضغطوا «معاينة حيّة» وشوفوه كما سيراه ضيوفكم.', count: 8 },
      { id: 'steps', type: 'steps', on: true, eyebrow: 'كيف تشتغل', title: 'ثلاث خطوات، وتوصل الدعوة لكل الضيوف', items: [
        { t: 'اختاروا القالب وصمّموا', x: 'اكتبوا الأسماء والموعد والمكان، وأضيفوا صوركم، واختاروا الألوان والخط، وشوفوا الدعوة تتغير أمامكم.' },
        { t: 'نراجع ونرسل لكم', x: 'نراجع كل التفاصيل معكم، وخلال 48 ساعة توصلكم الدعوة مع رابط للوحة العروسين. التعديلات علينا.' },
        { t: 'أرسلوها وتابعوا', x: 'كل ضيف برابطه. الردود والأعداد توصل للوحتكم أولاً بأول.' }] },
      { id: 'guestname', type: 'guestname', on: true, eyebrow: 'مجاناً مع كل دعوة', title: 'كل ضيف يشوف اسمه', text: 'اسم الضيف يُكتب على الظرف، ويرحّب به داخل الدعوة، ويظهر في تأكيد حضوره مع عدد مقاعده. جرّبوا اكتبوا اسماً:', names: 'عائلة أبو خالد\nخالة سعاد\nآل الحسيني\nسامر ورنا' },
      { id: 'features', type: 'features', on: true, eyebrow: 'المزايا', title: 'كل ما تحتاجونه في دعوة واحدة', items: [
        { ic: 'bird', t: 'افتتاح وحركة', x: 'أنواع افتتاح (ظرف، ختم، ستارة، قوس، إكليل…) وعصافير وورود ونجوم تتحرك فوق الدعوة.' },
        { ic: 'users', t: 'رابط باسم كل ضيف', x: 'كل عائلة يوصلها رابط باسمها وبعدد المقاعد المحجوزة لها.' },
        { ic: 'rsvp', t: 'تأكيد حضور ذكي', x: 'لكل مناسبة على حدة: كتب الكتاب، الحنّة، والزفاف. وأسئلة تختارونها.' },
        { ic: 'eye', t: 'مين فتح الدعوة', x: 'تعرفون مين شاف الدعوة ومين لسا، وتذكّرون غير المؤكدين برسالة جاهزة.' },
        { ic: 'moon', t: 'هجري وميلادي', x: 'التاريخ بالتقويمين، وعدّاد تنازلي للفرح، وإضافة للتقويم بضغطة.' },
        { ic: 'seat', t: 'الطاولات', x: 'رقم طاولة لكل ضيف يظهر له بعد تأكيد حضوره.' },
        { ic: 'qr', t: 'QR للطباعة', x: 'رمز للدعوة العامة ولكل ضيف، للطباعة على كرت أو على باب القاعة.' },
        { ic: 'heart', t: 'حائط التهاني', x: 'الضيوف يكتبون تهانيهم، وتظهر بعد موافقتكم.' },
        { ic: 'music', t: 'موسيقى وصور', x: 'أغنيتكم تشتغل مع فتح الدعوة، ومعرض صور من قصتكم.' },
        { ic: 'lock', t: 'دعوة خاصة', x: 'قفل برمز للدعوات العائلية، ونسخة منفصلة للنساء أو الرجال.' },
        { ic: 'wa', t: 'إرسال واتساب', x: 'رسالة الدعوة جاهزة لكل ضيف، تُرسل من رقمكم بضغطة.' },
        { ic: 'cal', t: 'لوحة للعروسين', x: 'كل الردود والأعداد في مكان واحد، مع تصدير لملف Excel.' }] },
      { id: 'compare', type: 'compare', on: true, eyebrow: 'المقارنة', title: 'ليش وعد؟', c1: 'وعد', c2: 'دعوة PDF أو صورة', c3: 'كرت ورقي', rows: [
        { t: 'افتتاح متحرك وموسيقى', a: true, b: false, c: false }, { t: 'تأكيد حضور وأعداد', a: true, b: false, c: false },
        { t: 'رابط باسم كل ضيف', a: true, b: false, c: true }, { t: 'معرفة من فتح الدعوة', a: true, b: false, c: false },
        { t: 'تعديل بعد الإرسال', a: true, b: false, c: false }, { t: 'هجري وميلادي', a: true, b: true, c: true },
        { t: 'خريطة وتقويم بضغطة', a: true, b: false, c: false }, { t: 'بدون طباعة وتوزيع', a: true, b: true, c: false }] },
      { id: 'pricing', type: 'pricing', on: true, eyebrow: 'الأسعار', title: 'سعر واحد، وضيوف بلا حد', text: 'الأسعار مبدئية للنسخة الأولى.', per: 'مرة واحدة', hot: 2, feats: [
        'صفحة «احجزوا التاريخ»\nافتتاح متحرك\nعدّاد تنازلي\nمشاركة واتساب',
        'كل شيء في الباقة الأولى\nتأكيد حضور لكل مناسبة\nروابط بأسماء الضيوف\nلوحة العروسين + Excel\nQR للطباعة\nموسيقى وصور',
        'كل شيء في «الدعوة»\nألوان وخطوط على ذوقكم\nحركة أو افتتاح خاص\nطاولات وتذكيرات\nنسخة نساء/رجال'] },
      { id: 'faq', type: 'faq', on: true, eyebrow: 'أسئلة', title: 'أسئلة تتكرر', items: [
        { q: 'كم ضيفاً نستطيع أن ندعو؟', a: 'بلا حد. رابط واحد للجميع أو رابط لكل ضيف، والسعر نفسه.' },
        { q: 'هل يحتاج الضيف إلى تطبيق؟', a: 'لا. الدعوة صفحة تُفتح في متصفح أي جوال.' },
        { q: 'هل نستطيع التعديل بعد الإرسال؟', a: 'نعم. أي تعديل يظهر فوراً على الرابط نفسه.' },
        { q: 'كيف نعرف من أكّد حضوره؟', a: 'من لوحة العروسين: كل الردود والأعداد، ومن فتح الدعوة ومن لم يفتحها بعد.' },
        { q: 'هل توجد دعوة منفصلة للنساء؟', a: 'نعم. نعدّ نسختين من الدعوة، وتتابعونهما من الحساب نفسه.' },
        { q: 'أين تُحفظ بيانات ضيوفنا؟', a: 'لا نشاركها مع أحد، ونحذفها بعد المناسبة بفترة تتفقون عليها معنا.' }] },
      { id: 'band', type: 'band', on: true, title: 'جاهزين نبدأ دعوتكم؟', text: 'اختاروا قالب، وخلال 48 ساعة تكون الدعوة جاهزة.', cta1: 'اطلبوا الآن', cta2: 'القوالب', img: '' }
    ]
  };

  const ICONS = { bird: 'عصفور', users: 'أشخاص', rsvp: 'صح', eye: 'عين', moon: 'هلال', seat: 'كرسي', qr: 'QR', heart: 'قلب', music: 'موسيقى', lock: 'قفل', wa: 'رسالة', cal: 'تقويم' };

  // editor fields per section type: [key, label, kind, sub-fields for lists]
  const SCHEMA = {
    hero: { name: 'الواجهة الرئيسية', fields: [['eyebrow', 'السطر الصغير فوق العنوان', 'text'], ['title', 'العنوان (كل سطر في سطر)', 'area'], ['em', 'السطر المميز بالذهبي', 'text'], ['lead', 'الفقرة', 'area'], ['cta1', 'الزر الأول (القوالب)', 'text'], ['cta2', 'الزر الثاني (دعوة حيّة)', 'text'], ['ticks', 'نقاط تحت الأزرار (كل نقطة في سطر)', 'lines'], ['badge', 'نص الشارة على الجوال', 'text'], ['img', 'صورة بدل الجوال المتحرك (اختياري)', 'img']] },
    templates: { name: 'معرض القوالب', fields: [['eyebrow', 'السطر الصغير', 'text'], ['title', 'العنوان', 'text'], ['text', 'الوصف', 'area'], ['count', 'عدد القوالب المعروضة', 'num']] },
    steps: { name: 'كيف تشتغل', fields: [['eyebrow', 'السطر الصغير', 'text'], ['title', 'العنوان', 'text'], ['items', 'الخطوات', 'list', [['t', 'العنوان', 'text'], ['x', 'الشرح', 'area']]]] },
    features: { name: 'المزايا', fields: [['eyebrow', 'السطر الصغير', 'text'], ['title', 'العنوان', 'text'], ['items', 'المزايا', 'list', [['ic', 'الأيقونة', 'icon'], ['t', 'العنوان', 'text'], ['x', 'الشرح', 'area']]]] },
    guestname: { name: 'الدعوة باسم الضيف', fields: [['eyebrow', 'السطر الصغير', 'text'], ['title', 'العنوان', 'text'], ['text', 'الشرح', 'area'], ['names', 'أسماء الأمثلة (كل اسم في سطر)', 'area']] },
    compare: { name: 'جدول المقارنة', fields: [['eyebrow', 'السطر الصغير', 'text'], ['title', 'العنوان', 'text'], ['c1', 'العمود 1', 'text'], ['c2', 'العمود 2', 'text'], ['c3', 'العمود 3', 'text'], ['rows', 'الصفوف', 'list', [['t', 'الميزة', 'text'], ['a', 'العمود 1', 'bool'], ['b', 'العمود 2', 'bool'], ['c', 'العمود 3', 'bool']]]] },
    pricing: { name: 'الأسعار', fields: [['eyebrow', 'السطر الصغير', 'text'], ['title', 'العنوان', 'text'], ['text', 'ملاحظة', 'text'], ['per', 'بجانب السعر', 'text'], ['hot', 'رقم الباقة المميزة (1، 2، 3)', 'num'], ['feats', 'مزايا كل باقة', 'pkgfeats']], note: 'أسماء الباقات وأسعارها من صفحة الإعدادات.' },
    faq: { name: 'الأسئلة', fields: [['eyebrow', 'السطر الصغير', 'text'], ['title', 'العنوان', 'text'], ['items', 'الأسئلة', 'list', [['q', 'السؤال', 'text'], ['a', 'الجواب', 'area']]]] },
    band: { name: 'الدعوة للطلب (أسفل الصفحة)', fields: [['title', 'العنوان', 'text'], ['text', 'النص', 'area'], ['cta1', 'زر الطلب', 'text'], ['cta2', 'زر القوالب', 'text'], ['img', 'صورة خلفية (اختياري)', 'img']] },
    // sections the team adds
    text: { name: 'قسم نص وصورة', custom: true, fields: [['eyebrow', 'السطر الصغير', 'text'], ['title', 'العنوان', 'text'], ['text', 'النص', 'area'], ['img', 'صورة', 'img'], ['side', 'الصورة على اليسار', 'bool'], ['btn', 'نص الزر (اختياري)', 'text'], ['href', 'رابط الزر', 'text'], ['alt', 'خلفية ملونة', 'bool']] },
    gallery: { name: 'معرض صور', custom: true, fields: [['eyebrow', 'السطر الصغير', 'text'], ['title', 'العنوان', 'text'], ['text', 'وصف', 'area'], ['imgs', 'الصور', 'list', [['img', 'صورة', 'img'], ['cap', 'تعليق', 'text']]]] },
    image: { name: 'صورة عريضة', custom: true, fields: [['img', 'الصورة', 'img'], ['title', 'عنوان فوق الصورة', 'text'], ['text', 'سطر تحت العنوان', 'text']] },
    quotes: { name: 'آراء العملاء', custom: true, fields: [['eyebrow', 'السطر الصغير', 'text'], ['title', 'العنوان', 'text'], ['items', 'الآراء', 'list', [['x', 'النص', 'area'], ['n', 'الاسم', 'text']]]], note: 'اكتبوا آراء عملاء حقيقيين فقط وبموافقتهم.' }
  };
  const NEW = {
    text: { eyebrow: '', title: 'عنوان القسم', text: 'اكتبوا هنا نص القسم.', img: '', side: false, btn: '', href: '', alt: false },
    gallery: { eyebrow: '', title: 'من أعمالنا', text: '', imgs: [] },
    image: { img: '', title: '', text: '' },
    quotes: { eyebrow: 'قالوا عنّا', title: 'آراء العرسان', items: [] }
  };
  const BLANK_ITEM = { steps: { t: '', x: '' }, features: { ic: 'heart', t: '', x: '' }, compare: { t: '', a: true, b: false, c: false }, faq: { q: '', a: '' }, gallery: { img: '', cap: '' }, quotes: { x: '', n: '' } };

  // team edits laid over the defaults: built-in sections keep any field the edit leaves out
  function merge(site) {
    const out = clone(DEFAULT);
    if (!site || typeof site !== 'object') return out;
    if (site.nav) Object.assign(out.nav, site.nav);
    if (site.footer) Object.assign(out.footer, site.footer);
    if (Array.isArray(site.sections)) {
      const list = site.sections.filter(s => s && SCHEMA[s.type]).map(s => {
        const def = DEFAULT.sections.find(d => d.id === s.id);
        return def ? Object.assign(clone(def), s) : Object.assign(clone(NEW[s.type] || {}), s);
      });
      DEFAULT.sections.forEach((d, i) => { if (!list.some(s => s.id === d.id)) list.splice(Math.min(i, list.length), 0, clone(d)); });
      out.sections = list;
    }
    return out;
  }

  window.WaadSite = { DEFAULT, SCHEMA, NEW, BLANK_ITEM, ICONS, merge };
})();

;
/* Waad app: router, shared helpers, public site (home, templates, demo, order, invitation). */
(function () {
  'use strict';
  const API = window.WaadAPI, TP = window.WaadTemplates, FX = window.WaadFX, INV = window.WaadInvite, Core = window.WaadCore;
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const esc = INV.esc;
  const app = document.getElementById('app');

  // ---------- helpers ----------
  let toastT;
  function toast(msg) { let t = $('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); } t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); toast('تم النسخ'); return; } catch (e) {}
    const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); toast('تم النسخ'); } catch (e) { toast('انسخوا الرابط يدوياً'); } ta.remove();
  }
  let dl = null;
  if (window.claude && window.claude.use) window.claude.use('downloads').then(d => { dl = d; }).catch(() => {});
  async function download(filename, data, type) {
    if (dl) { try { await dl.save({ filename, data }); return; } catch (e) { toast('تعذّر التنزيل'); return; } }
    try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: type || 'text/plain' })); a.download = filename; document.body.appendChild(a); a.click(); a.remove(); } catch (e) { toast('تعذّر التنزيل'); }
  }
  function qrSvg(text) {
    const q = window.qrcode(0, 'M'); q.addData(text); q.make();
    const n = q.getModuleCount(); let d = '';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
    return `<svg viewBox="-2 -2 ${n + 4} ${n + 4}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="رمز QR"><rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#fff"/><path d="${d}" fill="#1E1C1A"/></svg>`;
  }
  function modal(html, onOpen) {
    const m = document.createElement('div'); m.className = 'modal'; m.innerHTML = `<div class="box" role="dialog" aria-modal="true">${html}<div style="margin-top:16px"><button class="btn sm ghost" data-close>إغلاق</button></div></div>`;
    const close = () => { m.remove(); document.removeEventListener('keydown', k); };
    const k = e => { if (e.key === 'Escape') close(); };
    m.addEventListener('click', e => { if (e.target === m || e.target.closest('[data-close]')) close(); });
    document.addEventListener('keydown', k); document.body.appendChild(m); onOpen && onOpen(m, close);
    const f = m.querySelector('button,a,input'); if (f) f.focus();
    return close;
  }
  function showQr(link, title) {
    const svg = qrSvg(link);
    modal(`<h3>${esc(title || 'رمز QR')}</h3><div class="qr">${svg}</div><p class="muted" style="font-size:13px;word-break:break-all;direction:ltr">${esc(link)}</p><button class="btn sm pri" data-dl>تنزيل الرمز (SVG)</button>`, m => {
      m.querySelector('[data-dl]').addEventListener('click', () => download('waad-qr.svg', svg, 'image/svg+xml'));
    });
  }
  const base = () => location.href.split('#')[0];
  const inviteLink = (slug, token) => base() + '#/i/' + slug + (token ? '/' + token : '');
  const shareLink = (slug, token) => API.mode === 'server' ? base().replace(/[?].*$/, '').replace(/\/?$/, '/') + 's/' + encodeURIComponent(slug) + (token ? '/' + encodeURIComponent(token) : '') : inviteLink(slug, token);
  const hostLink = (slug, key) => base() + '#/h/' + slug + '/' + key;
  const waLink = (phone, text) => 'https://wa.me/' + String(phone || '').replace(/[^\d]/g, '') + '?text=' + encodeURIComponent(text);
  const fmtDate = s => { if (!s) return ''; try { return new Intl.DateTimeFormat('ar-JO-u-nu-latn', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(s.length <= 10 ? s + 'T12:00' : s)); } catch (e) { return s; } };
  const LOGO = (ink, ac) => `<svg viewBox="28 56 200 140" aria-hidden="true"><path fill="${ink || 'currentColor'}" fill-rule="evenodd" d="M28 126a66 66 0 1 0 132 0a66 66 0 1 0 -132 0ZM128 69.43A66 66 0 0 1 128 182.57A66 66 0 0 1 128 69.43Z"/><path fill="${ac || '#C9A56A'}" fill-rule="evenodd" d="M96 126a66 66 0 1 0 132 0a66 66 0 1 0 -132 0ZM128 69.43A66 66 0 0 1 128 182.57A66 66 0 0 1 128 69.43Z"/></svg>`;

  let customTpls = [];   // published custom templates (from the factory)
  let settings = { packages: [], currency: '$', whatsapp: '', brand: 'وعد' };
  const allTemplates = () => TP.list.map(t => ({ id: t.id, name: t.name, tag: t.tag, desc: t.desc })).concat(customTpls.map(c => { const b = TP.byId(c.base) || TP.list[0]; return { id: c.id, name: c.name, tag: 'جديد', desc: 'قالب من استوديو وعد مبني على «' + b.name + '».' }; }));
  const tplOf = (id, ov) => TP.resolve(id, customTpls, ov);

  // which colour families suit each occasion (all designs suit weddings, engagements and katb kitab)
  const OCC_FIT = { henna: ['red', 'gold', 'green', 'pink', 'purple'], graduation: ['blue', 'dark', 'gold', 'neutral', 'green', 'purple'], baby: ['pink', 'blue', 'neutral', 'purple', 'green'], project: ['blue', 'dark', 'neutral', 'green'], reveal: ['pink', 'blue', 'neutral', 'purple', 'green'] };
  // a design made for certain occasions shows only for them, and opens with the first one
  const homeOcc = id => (tplOf(id).occ || [])[0] || '';
  const LOVE = ['finjan', 'itr', 'miraat', 'kusoof', 'lahn', 'tabaqat', 'ghaith', 'taous', 'safar', 'fusayfisa', 'sura', 'hareer', 'mahara', 'manara', 'madd', 'wamid', 'hadil', 'waraq', 'tiraz', 'rawda', 'bahw', 'layla', 'ahd', 'wisal', 'almas', 'hikaya', 'ufuq', 'fusul']; // scenes about a couple: rings, swans, a love lock, two figures
  const fitsOcc = (id, occ) => ['project', 'reveal', 'graduation', 'baby', 'ramadan', 'eid'].includes(occ) && (LOVE.includes(tplOf(id).st) || ['hearts', 'doves'].includes(id)) ? false : tplOf(id).occ ? tplOf(id).occ.includes(occ) : !OCC_FIT[occ] || OCC_FIT[occ].includes(colorFam(tplOf(id)));
  const occNames = occ => { const o = Core.OCC[occ]; return o && !o.pair ? [o.name, ''] : ['لين', 'كريم']; };
  // sample photos per template (Unsplash License, see img/demo/CREDITS.txt): the cover comes first,
  // so colour versions of one design do not all show the same couple
  const DEMO = { olive: [1, 2, 3, 4, 5, 6], champagne: [7, 12, 3, 2, 5, 13], blush: [11, 13, 2, 12, 5, 3], sage: [9, 12, 3, 4, 2, 13], midnight: [10, 13, 2, 12, 5, 3],
    bustan: [11, 12, 3, 9, 5, 13], qamaria: [1, 8, 3, 12, 7, 13], lilac: [8, 2, 12, 3, 9, 13], ghusn: [9, 3, 12, 1, 5, 13], nada: [1, 12, 2, 3, 9, 13], qurtuba: [11, 8, 2, 3, 12, 13], kanoon: [7, 12, 8, 3, 9, 13],
    almas: [12, 1, 2, 3, 8, 13, 9], almasnight: [7, 12, 2, 8, 3, 13, 9], almasgreen: [9, 1, 2, 3, 12, 13, 8],
    wamid: [12, 8, 3, 1, 13, 11, 2], wamidemerald: [8, 12, 11, 1, 3, 13, 2], wamidnight: [1, 12, 8, 13, 3, 11, 2],
    hadil: [8, 12, 1, 3, 11, 13, 2], hadilrose: [1, 8, 12, 11, 3, 13, 2], hadilnight: [12, 8, 1, 3, 11, 13, 2],
    waraq: [12, 1, 8, 3, 11, 13, 2], waraqsage: [1, 12, 8, 11, 3, 13, 2], waraqnight: [8, 12, 1, 3, 11, 13, 2],
    tiraz: [8, 1, 12, 3, 11, 13, 2], tirazsage: [1, 8, 12, 11, 3, 13, 2], tiraznight: [12, 1, 8, 3, 11, 13, 2],
    rawda: [1, 12, 8, 3, 11, 13, 2], rawdasage: [12, 8, 1, 11, 3, 13, 2], rawdasky: [8, 1, 3, 12, 11, 13, 2],
    bahw: [12, 1, 8, 11, 3, 13, 2], bahwrose: [1, 8, 12, 11, 3, 13, 2], bahwnight: [8, 12, 10, 1, 3, 13, 2],
    layla: [1, 11, 10, 12, 3, 13, 2], laylarose: [12, 1, 11, 8, 3, 13, 2], laylaemerald: [10, 11, 12, 1, 3, 13, 2],
    ahd: [11, 10, 1, 12, 3, 13, 2], ahdpearl: [1, 12, 11, 8, 3, 13, 2], ahdnight: [12, 10, 8, 1, 3, 13, 2],
    ufuq: [1, 12, 8, 9, 3, 13, 2], ufuqsunset: [12, 8, 1, 11, 3, 13, 2], ufuqnight: [10, 12, 1, 8, 3, 13, 2],
    kusoof: [1, 6, 10, 13, 3, 12], kusoofblue: [10, 6, 1, 3, 13, 12], kusoofrose: [1, 13, 6, 3, 12, 10],
    itr: [7, 1, 9, 4, 12, 6, 3], itroud: [3, 10, 5, 13, 8, 2, 6], itryasmin: [9, 2, 11, 6, 1, 13, 4],
    tabaqat: [2, 8, 1, 10, 3, 6, 9], tabaqatcocoa: [4, 13, 6, 2, 9, 1, 12], tabaqatmint: [6, 9, 3, 1, 8, 10, 2],
    ghaith: [10, 1, 6, 3, 9, 2, 8], ghaithviolet: [3, 6, 8, 10, 1, 12, 9], ghaithnight: [13, 4, 2, 1, 6, 9, 12],
    taous: [9, 2, 4, 1, 12, 6, 8], taousemerald: [4, 13, 9, 1, 2, 12, 6], taousrose: [1, 6, 10, 2, 9, 3, 8],
    safar: [2, 9, 6, 1, 8, 12, 3], safarnight: [13, 4, 1, 9, 6, 2, 12], safarsnow: [8, 3, 10, 6, 2, 1, 9],
    fusayfisa: [6, 1, 12, 8, 3, 10, 2], fusayfisanight: [12, 9, 6, 1, 4, 13, 2], fusayfisarose: [1, 8, 12, 3, 6, 2, 10],
    sura: [4, 12, 1, 9, 6, 10, 2], suramoon: [9, 1, 12, 3, 6, 13, 2], suradawn: [10, 12, 6, 1, 4, 2, 9],
    hareer: [12, 1, 11, 8, 3, 13, 9], hareerwine: [8, 2, 12, 10, 3, 13, 1], hareersage: [9, 12, 1, 3, 8, 2, 13],
    mahara: [9, 11, 3, 12, 2, 8, 13], maharanight: [2, 11, 10, 3, 12, 1, 8], maharasea: [12, 9, 1, 13, 8, 3, 2],
    mashrabiya: [1, 12, 8, 2, 3, 13, 9], mashrabiyapearl: [2, 9, 12, 8, 1, 3, 13], mashrabiyanight: [8, 2, 1, 12, 3, 13, 9], lahn: [1, 12, 2, 8, 3, 13, 9],     manara: [11, 12, 1, 8, 3, 13, 9], manaranight: [8, 12, 2, 10, 3, 13, 1], manaraday: [9, 12, 8, 1, 2, 3, 13],
    madd: [11, 12, 1, 8, 3, 13, 9], maddnight: [8, 12, 2, 10, 3, 13, 1], maddmorning: [9, 12, 8, 1, 2, 3, 13],
    wisal: [11, 12, 1, 8, 3, 13, 9], wisalnight: [8, 12, 2, 10, 3, 13, 1], wisallilac: [9, 12, 8, 1, 2, 3, 13],
    miqat: [1, 12, 2, 8, 3, 13, 9], miqatnight: [8, 12, 2, 10, 3, 13, 1], miqatrose: [12, 8, 1, 2, 3, 9, 13],
    fusul: [12, 2, 8, 1, 13, 3, 9], fusulnight: [10, 12, 2, 8, 3, 13, 1], fusulrose: [3, 8, 12, 2, 1, 9, 13],
    hikaya: [2, 12, 1, 8, 3, 13, 9], hikayanight: [10, 8, 12, 3, 1, 13, 2], hikayaspring: [9, 12, 1, 2, 13, 3, 8],
    riwaq: [8, 1, 12, 2, 3, 9, 13], riwaqnight: [10, 12, 8, 2, 3, 13, 9], riwaqsea: [1, 9, 12, 2, 3, 8, 13],
    nadablue: [8, 12, 2, 3, 7, 13], nadalilac: [12, 1, 2, 3, 8, 13], qurtubawine: [1, 11, 2, 3, 8, 13], qurtubagreen: [9, 12, 2, 3, 11, 13], kanoonsunset: [10, 12, 8, 3, 2, 13], kanoonaurora: [12, 7, 8, 3, 9, 13] };
  const demoSet = id => (DEMO[id] || [1, 2, 3, 4, 5, 6]).map(n => 'img/demo/' + n + '.jpg');
  const demoCover = (id, k) => 'img/demo/' + (DEMO[id] || [1, 2, 3])[k || 0] + '-t.jpg';
  // the sample of a project defence, with its English text; the pictures are stills of our own 3D model
  function projectSample(tplId, data, major) {
    if (major) Core.setMajor(data, major);
    data.dress = { text: data.dress.text, colors: [] };
    if (data.project.major === 'arch') data.photos = ['a', 'b', 'c', 'd'].map(x => 'img/art/injaz-p' + x + '.webp');
    const EN = { arch: ['A building that breathes: smart facades that save energy', 'Faculty of Architecture and Design', 'A building whose facades move with the sun: light comes in, heat stays out, and it uses less energy.'], code: ['Murshid: a smart assistant for students', 'Faculty of Information Technology', 'An app that answers daily questions, plans the week and reminds students before a deadline passes.'], mech: ['A third hand: a robot arm for small workshops', 'Faculty of Engineering', 'A light robot arm that holds and fixes parts, so the maker works safely with both hands.'], med: ['Pulse: early detection of heart rhythm problems', 'Faculty of Medicine', 'A small device that reads the pulse at home and alerts the doctor when the rhythm changes.'], gen: ['A growing idea: a project for our neighbourhood', 'Faculty of Business', 'A small project that began with a question from neighbours and ended as a plan ready to run.'] }[data.project.major];
    data.en = { on: true, bride: 'Aya Al-Khatib', hosts: 'The project team', intro: 'invites you to the defence of their graduation project', headline: 'You are invited to our project defence', greeting: 'Dear friends and family', welcome: 'Years of late nights and drafts arrive at the stage, and having you there is part of this achievement.', closing: 'Your presence is the best ending to our student years',
      events: [{ name: 'Project defence', venue: 'Faculty auditorium', address: 'University campus, Amman' }], schedule: ['Guests arrive', 'Project presentation', 'Committee questions', 'Result and congratulations'], dress: 'Formal.', contact: 'Aya Al-Khatib', faq: [{ q: 'How do we reach the auditorium?', a: 'First floor of the faculty building; follow the signs from the main gate.' }, { q: 'How long does it take?', a: 'About an hour and a half, then we take photos together.' }],
      project: { title: EN[0], uni: EN[1], summary: EN[2], team: 'Aya Al-Khatib\nOmar Haddad\nLayan Mansour', supervisor: 'Dr. Samer Al-Najjar', committee: 'Prof. Hala Al-Zoubi\nDr. Fadi Issa', idea: 'A simple question we wrote on paper.', research: 'References, interviews and trials that did not all work.', build: 'Long nights until the model stood on its feet.', result: 'A result we are proud to show you.' } };
  }
  // the English side of the samples of the two occasions of a couple before the wedding
  const EN_OCC = {
    engagement: { intro: 'invite you to share our joy at our engagement', headline: 'Join us for our engagement', event: 'Engagement party', closing: 'Our joy is complete with you', schedule: ['Guests arrive', 'The couple\u2019s entrance', 'Exchange of rings', 'Dinner and sweets'] },
    ramadan: { name: 'The Khatib family', hosts: 'We would be happy to share it with you', intro: 'we invite you to our iftar table this Ramadan', welcome: 'The best of Ramadan is gathering round one table. Your place with us is kept.', headline: 'Ramadan Kareem', event: 'Ramadan iftar', venue: 'The family home', address: 'Jabal al-Weibdeh, Amman', closing: 'Our table is complete with you', schedule: ['Guests arrive', 'Maghrib and iftar', 'Coffee and qatayef', 'Isha and Taraweeh'], dress: 'Modest and comfortable.', contact: 'Coordinator: Salma', faq: [{ q: 'When should we come?', a: 'About half an hour before Maghrib.' }, { q: 'Are children welcome?', a: 'Of course, Ramadan is nicer with them.' }, { q: 'Is there a place to pray?', a: 'Yes. We pray Maghrib together, with space ready for women and men.' }] },
    suhoor: { name: 'The Khatib family', hosts: 'We would be happy to share it with you', intro: 'we invite you to our suhoor table this Ramadan', welcome: 'A quiet night, a light table and company we love. Your place with us is kept.', headline: 'Ramadan Kareem', event: 'Ramadan suhoor', venue: 'The family home', address: 'Jabal al-Weibdeh, Amman', closing: 'May your fast be accepted. We await you at suhoor', schedule: ['Guests arrive', 'Time together', 'Suhoor', 'Fajr prayer'], dress: 'Modest and comfortable.', contact: 'Coordinator: Salma', faq: [{ q: 'When should we come?', a: 'An hour before suhoor, so we can sit together.' }, { q: 'Are children welcome?', a: 'Of course, Ramadan is nicer with them.' }, { q: 'Is there a place to pray?', a: 'Yes. We pray Fajr together, with space ready for women and men.' }] },
    eid: { name: 'The Khatib family', hosts: 'Eid Mubarak', intro: 'our Eid is complete when you join us at home', welcome: 'The coffee is on, the maamoul is ready and the children are waiting for their eidiyya. All we need is you.', headline: 'Eid Mubarak', event: 'Eid gathering', venue: 'The family home', address: 'Abdoun, Amman', closing: 'A blessed Eid to you. Our door is open', schedule: ['Guests arrive', 'Coffee and maamoul', 'Eidiyya and games', 'Eid lunch'], dress: 'Your Eid best. The children are the stars today.', contact: 'Umm Samer', questions: ['How many children are coming? We will have their eidiyya ready.'], faq: [{ q: 'Are children invited?', a: 'Eid is theirs, and their eidiyya is waiting.' }, { q: 'Can we just drop by to say hello?', a: 'Any time during the gathering, even for one cup of coffee.' }, { q: 'What if the day of Eid changes?', a: 'We will update the date on this same link once the moon is sighted.' }] },
    reveal: { hosts: 'Leen and Karim', intro: 'invite you to share the moment the secret is out', welcome: 'There is a little secret in our home, waiting for its moment. Take a guess with us, and be the first to know.', headline: 'Girl or boy?', event: 'Gender reveal party', venue: 'The family home', address: 'Abdoun, Amman', closing: 'The secret grows every day. See you when we open it together', schedule: ['Guests arrive', 'Guessing round', 'The secret is out', 'Sweets and dinner'], dress: 'Wear the colour of your guess: pink or blue.', questions: ['What do you think, girl or boy?'], faq: [{ q: 'Are children invited?', a: 'Of course, and they get a vote too.' }, { q: 'When will we know?', a: 'One hour after the start, so do not be late.' }, { q: 'What should we bring?', a: 'Your company and your prayers are the best gift.' }] },
    katb: { intro: 'invite you to our Katb al-Kitab', headline: 'Join us for our Katb al-Kitab', event: 'Katb al-Kitab', closing: 'With God\u2019s blessing, we await your prayers', schedule: ['Guests arrive', 'The marriage contract', 'Congratulations and refreshments'] }
  };
  const enSample = (occ, data) => { const e = EN_OCC[occ === 'ramadan' && data.template === 'hilalsahar' ? 'suhoor' : occ]; return { on: true, bride: e.name || 'Leen', groom: e.name ? '' : 'Karim', hosts: e.hosts || 'The Husseini and Khatib families', intro: e.intro, welcome: e.welcome || 'Our joy is only complete with you. We would love you to share this day with us.', headline: e.headline, greeting: 'Dear loved ones', closing: e.closing, story: 'Of all the roads life could have taken us on,\nit chose to bring ours together.', city: 'Amman',
    events: (data.events || []).map((x, i) => i ? { name: 'Wedding reception', venue: 'Al Zayzafoon Hall', address: 'Queen Rania St, Amman' } : { name: e.event, venue: e.venue || 'Al Zayzafoon Hall', address: e.address || 'Queen Rania St, Amman' }), faq: e.faq, schedule: (data.schedule || []).map((x, i) => e.schedule[i] || ''), dress: e.dress || 'Formal. We would love it if you wear the colours of the day.', dressMen: 'A formal suit in calm tones: beige, grey or navy.', dressWomen: 'Evening dresses in soft tones: champagne, powder pink or olive.', contact: e.contact || 'Our coordinator: Salma', questions: e.questions || ['Do you have any food allergies?'] }; };
  function samplePayload(tplId, occ, major) {
    occ = occ || homeOcc(tplId);
    const data = Core.blankInvite(tplId);
    // sample photos (Unsplash License, see img/demo/CREDITS.txt) so the photo-led designs show as intended
    if (tplOf(tplId).layout === 'luxe') {
      data.photos = demoSet(tplId);
      data.dress.men = 'بدلة رسمية بألوان هادئة: بيج، رمادي أو كحلي.';
      data.dress.women = 'فساتين سهرة بألوان ناعمة: شمبانيا، وردي بودرة أو أخضر زيتي.';
    }
    data.story = data.story || 'من بين كل الطرق التي كان يمكن أن تأخذنا إليها الحياة،\nاختارت أن تجمع طريقينا معاً.';
    TP.applyDefaults(data, tplOf(tplId));
    const votes = occ === 'reveal' ? { girl: 14, boy: 11 } : undefined;
    if (occ && occ !== 'wedding' && Core.OCC[occ]) { Core.applyOccasion(data, occ); if (EN_OCC[occ]) data.en = enSample(occ, data); if (!Core.OCC[occ].pair || occ === 'reveal') { data.story = ''; data.photos = []; data.cover = ''; } if (occ === 'ramadan' || occ === 'eid') { data.dress.men = data.dress.women = ''; if (data.en) { data.en.dressMen = data.en.dressWomen = ''; } } if (occ === 'reveal') { data.dress.men = data.dress.women = ''; if (data.en) { data.en.dressMen = data.en.dressWomen = ''; } } if (occ === 'project') projectSample(tplId, data, major); if (votes && Core.REVEALS[major]) { data.reveal = major; Core.announce(data); } return { slug: 'demo', data, votes, guest: { name: 'عائلة أبو خالد', seats: 4, table: '3', token: 'demo' }, myRsvp: null, wishes: occ === 'eid' ? [{ name: 'خالة سعاد', text: 'كل عام وأنتم بخير، وعيدكم مبارك' }, { name: 'سامر', text: 'تقبّل الله منا ومنكم، والمعمول علينا' }] : occ === 'ramadan' ? [{ name: 'خالة سعاد', text: 'رمضان كريم، وتقبّل الله صيامكم وقيامكم' }, { name: 'سامر', text: 'الله يديم لمّتكم ويعمر بيتكم بالخير' }] : [{ name: 'خالة سعاد', text: 'ألف مبروك، الله يتمم فرحتكم ويديمها' }, { name: 'سامر', text: 'مبروك من القلب، تستاهلوا كل الخير' }] }; }
    const SCH = { 'استقبال الضيوف': 'Guests arrive', 'زفّة العروسين': 'The couple\u2019s entrance', 'العشاء': 'Dinner', 'قالب الحلوى والختام': 'Cake and farewell' };
    data.en = { on: true, bride: 'Leen', groom: 'Karim', hosts: 'The Husseini and Khatib families', intro: 'invite you to share our joy at our wedding', welcome: 'Our joy is only complete with you. We would love you to share the most beautiful day of our lives.', headline: 'Join us as we say I do', greeting: 'Dear loved ones', closing: 'We look forward to making memories with you', story: 'Of all the roads life could have taken us on,\nit chose to bring ours together.', city: 'Amman',
      events: [{ name: 'Katb al-Kitab', venue: 'The family home', address: 'Abdoun, Amman' }, { name: 'Wedding reception', venue: 'Al Zayzafoon Hall', address: 'Queen Rania St, Amman' }], schedule: (data.schedule || []).map(x => SCH[x.text] || ''), dress: 'Formal. We would love it if you wear the colours of the day.', dressMen: 'A formal suit in calm tones: beige, grey or navy.', dressWomen: 'Evening dresses in soft tones: champagne, powder pink or olive.', contact: 'Our coordinator: Salma', questions: ['Do you have any food allergies?'] };
    data.events.unshift({ id: 'e0', name: 'كتب الكتاب', date: '2027-05-07', time: '18:00', venue: 'بيت العائلة', address: 'عمّان، عبدون', map: 'https://www.google.com/maps/search/?api=1&query=Abdoun+Amman', rsvp: true });
    return { slug: 'demo', data, guest: { name: 'عائلة أبو خالد', seats: 4, table: '3', token: 'demo' }, myRsvp: null,
      wishes: [{ name: 'خالة سعاد', text: 'الله يتمم عليكم بخير ويجعل أيامكم كلها فرح' }, { name: 'سامر', text: 'ألف مبروك يا كريم، تستاهلون كل الخير' }] };
  }

  // phone preview: a frame that contains fixed effects
  function phone(el, small) {
    el.innerHTML = `<div class="phone${small ? ' sm' : ''}"><div class="scr"></div></div>`;
    const ph = el.firstChild, scr = ph.firstChild;
    return {
      ph, scr,
      show(pl, tpl, o) { scr.scrollTop = 0; INV.render(scr, pl, tpl, Object.assign({ frame: ph, preview: true }, o || {})); },
      open() { const op = ph.querySelector('.op'); if (op) op.click(); }
    };
  }

  // static thumbnail of a template (cheap, for grids)
  const AMB_SHAPE = { birds: 'bird', doves: 'dove', petals: 'petal', jasmine: 'jasmine', leaves: 'leaf', hearts: 'heart', butterflies: 'butterfly', lanterns: 'lantern', stars: 'star', gold: 'star', sand: 'star', bubbles: 'heart' };
  const poster = t => `img/art/${t.st}${t.va ? '-' + t.va : ''}-t.webp`; // the small picture of a design; its code is not needed for it
  function thumb(id, names) {
    const t = tplOf(id); const p = t.p;
    const nm = names || occNames(homeOcc(id) || 'wedding');
    if (t.art) {
      const a = t.art;
      return `<div class="thumb artt" style="background:${p.bg}"><img class="artt-bg" src="img/art/${esc(a.bg)}-t.webp" style="object-position:${esc(a.pos || '50% 50%')}${a.dim ? ';filter:brightness(.42) saturate(.75) sepia(.15) hue-rotate(185deg) saturate(1.4)' : ''}" alt="" loading="lazy" decoding="async"><i class="artt-wash" style="--tb:${p.bg}"></i>${a.top ? `<img class="artt-r1" src="img/art/${esc(a.top)}.webp" alt="" loading="lazy">` : ''}${a.bottom ? `<img class="artt-r2" src="img/art/${esc(a.bottom)}.webp" alt="" loading="lazy">` : ''}<div class="artt-tx" style="color:${p.ink}"><small>بسم الله الرحمن الرحيم</small><div class="nm" style="font-family:'${t.f.s || t.f.d}',serif">${esc(nm[0])}${nm[1] ? `<b style="color:${p.accent}">&amp;</b>${esc(nm[1])}` : ''}</div><span class="artt-dt" style="background:${p.accent}">14 . 05 . 2027</span></div></div>`;
    }
    if (t.st) {
      const A = `<span class="amp" style="color:${p.accent}">&amp;</span>`, N = `${esc(nm[0])}${nm[1] ? A + esc(nm[1]) : ''}`, ph = n => n === 3 ? 'img/demo/3-t.jpg' : demoCover(t.id);
      const fd = `font-family:'${t.f.s || t.f.d}',serif`;
      if (t.st === 'bustan') return `<div class="thumb stt stb" style="background:${p.bg};color:${p.ink}"><div class="tx"><div class="nm" style="${fd}">${N}</div><div class="dt">14 أيار 2027</div><i class="bt" style="border-color:${p.ink}">أكّدوا حضوركم</i></div><img src="${ph(1)}" alt="" loading="lazy"><i class="bar" style="background:${p.ink}"></i></div>`;
      if (t.st === 'qamaria') return `<div class="thumb stt stq" style="color:${p.ink}"><img src="${ph(1)}" alt="" loading="lazy"><div class="disc"><div class="nm" style="${fd}">${N}</div><div class="dt" style="color:${p.accent}">♥</div></div></div>`;
      if (t.st === 'lilac') return `<div class="thumb stt stl"><img src="${ph(1)}" alt="" loading="lazy"><div class="tx"><div class="nm" style="${fd}">${N.replace(p.accent, '#fff')}</div><div class="dt">14 . 05 . 2027</div></div></div>`;
      if (t.st === 'nada') return `<div class="thumb stt stn" style="background:${p.bg};color:${p.ink}"><img class="a" src="${window.WaadPainted.art(t, 'nada-t')}" alt="" loading="lazy"><img class="b" src="${window.WaadPainted.art(t, 'nada-t')}" alt="" loading="lazy"><div class="tx"><div class="nm" style="${fd}">${N}</div><div class="dt" style="color:${p.accent}">14 أيار 2027</div></div></div>`;
      if (t.st === 'qurtuba') return `<div class="thumb stt stz" style="color:${p.ink};background:url(${window.WaadPainted.art(t, 'qurtuba-t')}) 50% 0/150px;${window.WaadPainted.varStyle(t)}">${window.WaadPainted.arch('')}<div class="tx"><div class="nm" style="${fd}">${N}</div><div class="dt">14 . 05 . 2027</div></div></div>`;
      if (t.st === 'injaz') return `<div class="thumb stt sta sth" style="background:${p.bg};color:${p.ink}"><img src="${poster(t)}" alt="" loading="lazy"><div class="tx"><div class="nm" style="${fd};font-size:30px">${N}</div><div class="dt">14 أيار 2027</div></div><i class="d3">3D</i></div>`;
      if (t.st === 'wamid') return `<div class="thumb stt sta sth" style="background:${p.bg};color:${p.ink}"><img src="${poster(t)}" alt="" loading="lazy"><div class="tx" style="inset:12% 0 auto"><div class="nm" style="${fd};font-size:30px;color:#fff;text-shadow:0 0 12px ${t.lux.halo || 'rgba(255,120,104,.75)'}">${N}</div><div class="dt" style="color:${p.ink}">14 أيار 2027</div></div><i class="d3">3D</i></div>`;
      if (t.st === 'hadil') return `<div class="thumb stt sta sth" style="background:${p.bg};color:${p.ink}"><img src="${poster(t)}" alt="" loading="lazy"><div class="tx" style="inset:37% 0 auto"><div class="nm" style="${fd};font-size:15px;color:#6B3F24">${N}</div></div><i class="d3">3D</i></div>`;
      if (t.st === 'waraq') return `<div class="thumb stt sta sth" style="background:${p.bg};color:${p.ink}"><img src="${poster(t)}" alt="" loading="lazy"><div class="tx" style="inset:29.500% 0 auto"><div class="nm" style="${fd};font-size:15px;color:#5A3A22">${N}</div></div><i class="d3">3D</i></div>`;
      if (t.st === 'tiraz') return `<div class="thumb stt sta sth" style="background:${p.bg};color:${p.ink}"><img src="${poster(t)}" alt="" loading="lazy"><div class="tx" style="inset:32% 0 auto"><div class="nm" style="${fd}">${N}</div><div class="dt">14 أيار 2027</div></div><i class="d3">3D</i></div>`;
      if (t.st === 'rawda') return `<div class="thumb stt sta sth" style="background:${p.bg};color:${p.ink}"><img src="${poster(t)}" alt="" loading="lazy"><div class="tx" style="inset:24% 0 auto"><div class="nm" style="${fd}">${N}</div><div class="dt">14 أيار 2027</div></div><i class="d3">3D</i></div>`;
      if (t.st === 'bahw') return `<div class="thumb stt sta sth" style="background:${p.bg};color:${p.ink}"><img src="${poster(t)}" alt="" loading="lazy"><div class="tx" style="inset:39% 0 auto"><div class="nm" style="${fd}">${N}</div><div class="dt">14 أيار 2027</div></div><i class="d3">3D</i></div>`;
      if (t.st === 'layla') return `<div class="thumb stt sta sth" style="background:${p.bg};color:${p.ink}"><img src="${poster(t)}" alt="" loading="lazy"><div class="tx"><div class="nm" style="${fd}">${N}</div><div class="dt">14 أيار 2027</div></div><i class="d3">3D</i></div>`;
      if (t.st === 'ahd') return `<div class="thumb stt sta sth" style="background:${p.bg};color:${p.ink}"><img src="${poster(t)}" alt="" loading="lazy"><div class="tx"><div class="nm" style="${fd}">${N}</div><div class="dt">14 أيار 2027</div></div><i class="d3">3D</i></div>`;
      if (t.st === 'ufuq') return `<div class="thumb stt sta sth" style="background:${p.bg};color:${p.ink}"><img src="${poster(t)}" alt="" loading="lazy"><div class="tx"><div class="nm" style="${fd}">${N}</div><div class="dt">14 أيار 2027</div></div><i class="d3">3D</i></div>`;
      if (t.st === 'miraat') return `<div class="thumb stt sta sth" style="background:${p.bg};color:${p.ink}"><img src="${poster(t)}" style="object-position:50% 22%" alt="" loading="lazy"><div class="tx"${t.dark ? ' style="color:#fff"' : ''}><div class="nm" style="${fd}">${N}</div><div class="dt">14 أيار 2027</div></div><i class="d3">3D</i></div>`;
      if (t.st === 'finjan') return `<div class="thumb stt sta sth" style="background:${p.bg};color:${p.ink}"><img src="${poster(t)}" style="object-position:50% 22%" alt="" loading="lazy"><div class="tx"${t.dark ? ' style="color:#fff"' : ''}><div class="nm" style="${fd}">${N}</div><div class="dt">14 أيار 2027</div></div><i class="d3">3D</i></div>`;
      if (t.st === 'mukhattat') return `<div class="thumb stt sta sth" style="background:${p.bg};color:${p.ink}"><img src="${poster(t)}" style="object-position:50% 22%" alt="" loading="lazy"><div class="tx"${t.dark ? ' style="color:#fff"' : ''}><div class="nm" style="${fd}">${N}</div><div class="dt">14 أيار 2027</div></div><i class="d3">مشروع تخرّج</i></div>`;
      if (t.st === 'hilal') return `<div class="thumb stt sta sth" style="background:${p.bg};color:${p.ink}"><img src="${poster(t)}" alt="" loading="lazy"><div class="tx" style="inset:5% 0 auto;color:#fff"><div class="nm" style="${fd}">${N}</div><div class="dt">${t.va === 'sahar' ? 'سحور' : 'إفطار'} 17 شباط 2027</div></div><i class="d3">رمضان كريم</i></div>`;
      if (t.st === 'eidiyya') return `<div class="thumb stt sta sth" style="background:${p.bg};color:${p.ink}"><img src="${poster(t)}" alt="" loading="lazy"><div class="tx" style="inset:6% 0 auto;color:${p.ink}"><div class="nm" style="font-family:'Reem Kufi';color:${p.accent}">عائلة الخطيب</div><div class="dt" style="color:${p.ink};font-weight:700;text-shadow:0 0 8px #FFFDF6,0 0 3px #FFFDF6">عيد الفطر 2027</div></div></div>`;
      if (t.st === 'fanoos') return `<div class="thumb stt sta sth" style="background:${p.bg};color:${p.ink}"><img src="${poster(t)}" alt="" loading="lazy"><div class="tx" style="inset:5% 0 auto;color:#fff"><div class="nm" style="${fd}">${N}</div><div class="dt">سهرة 17 شباط 2027</div></div><i class="d3">رمضان كريم</i></div>`;
      if (t.st === 'sirr') return `<div class="thumb stt sta sth" style="background:${p.bg};color:${p.ink}"><img src="${poster(t)}" alt="" loading="lazy"><div class="tx"${t.dark ? ' style="color:#fff"' : ''}><div class="nm" style="${fd}">${N}</div><div class="dt">14 أيار 2027</div></div><i class="d3">بنت أم ولد؟</i></div>`;
      if (t.st === 'kusoof') return `<div class="thumb stt sta sth" style="background:${p.bg};color:${p.ink}"><img src="${poster(t)}" alt="" loading="lazy"><div class="tx"${t.dark ? ' style="color:#fff"' : ''}><div class="nm" style="${fd}">${N}</div><div class="dt">14 أيار 2027</div></div><i class="d3">خطوبة</i></div>`;
      if (t.st === 'itr') return `<div class="thumb stt sta sth" style="background:${p.bg};color:${p.ink}"><img src="${poster(t)}" alt="" loading="lazy"><div class="tx"${t.dark ? ' style="color:#fff"' : ''}><div class="nm" style="${fd}">${N}</div><div class="dt">14 أيار 2027</div></div><i class="d3">فيلم</i></div>`;
      if (t.st === 'tabaqat') return `<div class="thumb stt sta sth" style="background:${p.bg};color:${p.ink}"><img src="${poster(t)}" alt="" loading="lazy"><div class="tx"${t.dark ? ' style="color:#fff"' : ''}><div class="nm" style="${fd}">${N}</div><div class="dt">14 أيار 2027</div></div><i class="d3">3D</i></div>`;
      if (t.st === 'ghaith') return `<div class="thumb stt sta sth" style="background:${p.bg};color:${p.ink}"><img src="${poster(t)}" alt="" loading="lazy"><div class="tx"${t.dark ? ' style="color:#fff"' : ''}><div class="nm" style="${fd}">${N}</div><div class="dt">14 أيار 2027</div></div><i class="d3">3D</i></div>`;
      if (t.st === 'taous') return `<div class="thumb stt sta sth" style="background:${p.bg};color:${p.ink}"><img src="${poster(t)}" alt="" loading="lazy"><div class="tx"${t.dark ? ' style="color:#fff"' : ''}><div class="nm" style="${fd}">${N}</div><div class="dt">14 أيار 2027</div></div><i class="d3">3D</i></div>`;
      if (t.st === 'safar') return `<div class="thumb stt sta sth" style="background:${p.bg};color:${p.ink}"><img src="${poster(t)}" alt="" loading="lazy"><div class="tx"${t.dark ? ' style="color:#fff"' : ''}><div class="nm" style="${fd}">${N}</div><div class="dt">14 أيار 2027</div></div><i class="d3">3D</i></div>`;
      if (t.st === 'fusayfisa') return `<div class="thumb stt sta sth" style="background:${p.bg};color:${p.ink}"><img src="${poster(t)}" alt="" loading="lazy"><div class="tx"${t.dark ? ' style="color:#fff"' : ''}><div class="nm" style="${fd}">${N}</div><div class="dt">14 أيار 2027</div></div><i class="d3">3D</i></div>`;
      if (t.st === 'sura') return `<div class="thumb stt sta sth" style="background:${p.bg};color:${p.ink}"><img src="${poster(t)}" alt="" loading="lazy"><div class="tx"${t.dark ? ' style="color:#fff"' : ''}><div class="nm" style="${fd}">${N}</div><div class="dt">14 أيار 2027</div></div><i class="d3">3D</i></div>`;
      if (t.st === 'hareer') return `<div class="thumb stt sta sth" style="background:${p.bg};color:${p.ink}"><img src="${poster(t)}" alt="" loading="lazy"><div class="tx"${t.dark ? ' style="color:#fff"' : ''}><div class="nm" style="${fd}">${N}</div><div class="dt">14 أيار 2027</div></div><i class="d3">3D</i></div>`;
      if (t.st === 'mahara') return `<div class="thumb stt sta sth" style="background:${p.bg};color:${p.ink}"><img src="${poster(t)}" alt="" loading="lazy"><div class="tx"${t.dark ? ' style="color:#fff"' : ''}><div class="nm" style="${fd}">${N}</div><div class="dt">14 أيار 2027</div></div><i class="d3">3D</i></div>`;
      if (t.st === 'mashrabiya') return `<div class="thumb stt sta sth" style="background:${p.bg};color:${p.ink}"><img src="${poster(t)}" alt="" loading="lazy"><div class="tx" style="inset:43% 26% auto;container-type:inline-size"><div class="nm" style="${fd};font-weight:700;margin:0;font-size:min(24cqi,30px);line-height:1.2;color:${(t.lux || {}).name || '#3B1E0E'}">${N}</div></div><i class="d3">3D</i></div>`;
      if (t.st === 'manara') return `<div class="thumb stt sta sth" style="background:${p.bg};color:${p.ink}"><img src="${poster(t)}" alt="" loading="lazy"><div class="tx"${t.va === 'day' ? '' : ' style="color:#fff"'}><div class="nm" style="${fd}">${N}</div><div class="dt">14 أيار 2027</div></div><i class="d3">3D</i></div>`;
      if (t.st === 'lahn') return `<div class="thumb stt sta sth" style="background:${p.bg};color:${p.ink}"><img src="${poster(t)}" alt="" loading="lazy"><div class="tx"${t.va === 'night' ? ' style="color:#fff"' : ''}><div class="nm" style="${fd}">${N}</div><div class="dt">14 أيار 2027</div></div><i class="d3">3D</i></div>`;
      if (t.st === 'madd') return `<div class="thumb stt sta sth" style="background:${p.bg};color:${p.ink}"><img src="${poster(t)}" alt="" loading="lazy"><div class="tx"><div class="nm" style="${fd}">${N}</div><div class="dt">14 أيار 2027</div></div><i class="d3">3D</i></div>`;
      if (t.st === 'wisal') return `<div class="thumb stt sta sth" style="background:${p.bg};color:${p.ink}"><img src="${poster(t)}" alt="" loading="lazy"><div class="tx"><div class="nm" style="${fd}">${N}</div><div class="dt">14 أيار 2027</div></div><i class="d3">3D</i></div>`;
      if (t.st === 'miqat') return `<div class="thumb stt sta sth" style="background:${p.bg};color:${p.ink}"><img src="${poster(t)}" alt="" loading="lazy"><div class="tx"><div class="nm" style="${fd}">${N}</div><div class="dt">14 أيار 2027</div></div><i class="d3">3D</i></div>`;
      if (t.st === 'fusul') return `<div class="thumb stt sta sth" style="background:${p.bg};color:${p.ink}"><img src="${poster(t)}" alt="" loading="lazy"><div class="tx"><div class="nm" style="${fd}">${N}</div><div class="dt">14 أيار 2027</div></div><i class="d3">3D</i></div>`;
      if (t.st === 'hikaya') return `<div class="thumb stt sta sth" style="background:${p.bg};color:${p.ink}"><img src="${poster(t)}" alt="" loading="lazy"><div class="tx"><div class="nm" style="${fd}">${N}</div><div class="dt">14 أيار 2027</div></div><i class="d3">3D</i></div>`;
      if (t.st === 'riwaq') return `<div class="thumb stt sta str" style="background:${p.bg};color:${p.ink};--h:${t.dark ? 'rgba(12,18,48,.8)' : 'rgba(255,246,236,.9)'}"><img src="${poster(t)}" alt="" loading="lazy"><div class="tx"><div class="nm" style="${fd}">${N}</div><div class="dt">14 أيار 2027</div></div><i class="d3">3D</i></div>`;
      if (t.st === 'almas') return `<div class="thumb stt sta" style="background:${p.bg};color:${p.ink}"><img src="${poster(t)}" alt="" loading="lazy"><div class="tx"><div class="nm" style="${fd}">${N}</div><div class="dt">14 أيار 2027</div></div><i class="d3">3D</i></div>`;
      if (t.st === 'kanoon') return `<div class="thumb stt stk"><img src="${window.WaadPainted.art(t, 'kanoon-t')}" alt="" loading="lazy"><div class="tx"><div class="nm" style="${fd}">${N.replace(p.accent, '#FFD58A')}</div><div class="dt">14 . 05 . 2027</div></div></div>`;
      return `<div class="thumb stt stg" style="background:${p.bg};color:${p.ink}"><i class="bl" style="background:${p.soft}"></i><div class="ar"><img src="${ph(1)}" alt="" loading="lazy"></div><img class="sm" src="${ph(3)}" alt="" loading="lazy"><div class="tg" style="${fd}">${N}</div><div class="sv" style="${fd}">احفظوا التاريخ</div></div>`;
    }
    if (t.layout === 'luxe' && !t.art && TP.familyOf(t.id).id === 'seal') {
      // photo design: date bar, names, headline, then the couple's photo with a round seal
      const pair = nm[1], mono = esc(String(nm[0]).charAt(0)) + (pair ? ' ' + esc(String(nm[1]).charAt(0)) : '');
      return `<div class="thumb sts" style="background:${p.bg};color:${p.ink}"><div class="sbar" style="border-color:${p.ink}22"><span dir="ltr">14 . 05 . 2027</span><span>عمّان</span></div><div class="nm" style="font-family:'${t.f.s || t.f.d}',serif">${esc(nm[0])}${pair ? `<span class="amp" style="color:${p.accent}">&amp;</span>${esc(nm[1])}` : ''}</div><div class="hl" style="font-family:'${t.f.d}',serif">ندعوكم لحضور حفل ${pair ? 'زفافنا' : 'الفرح'}</div><div class="ph${pair ? '' : ' nop'}" style="background:${p.soft}">${pair ? `<img src="${demoCover(t.id)}" alt="" loading="lazy">` : ''}<i class="seal" style="background:${p.bg};color:${p.ink};border-color:${p.accent}">${mono}</i></div></div>`;
    }
    if (t.layout === 'luxe' && window.WaadLuxe) {
      const fl = TP.flora(t);
      return `<div class="thumb lxt" style="background:${p.bg};color:${p.ink}">${fl ? `<img class="thf f1" src="img/art/${fl.top}.webp" alt="" loading="lazy"><img class="thf f2" src="img/art/${fl.bottom}.webp" alt="" loading="lazy">` : ''}<div class="lxt-top" style="border-color:${p.ink}33"><span>14.05.27</span><span>عمّان</span></div><div class="lxt-nm" style="font-family:'${t.f.s || t.f.d}',serif">${esc(nm[0])}${nm[1] ? ` <b style="color:${p.accent}">&amp;</b> ${esc(nm[1])}` : ''}</div><div class="lxt-w"><i style="background:${p.card};font-family:'${t.f.s || t.f.d}',serif">أنتم مدعوون</i>${window.WaadLuxe.wreath(t, 150, 21)}</div></div>`;
    }
    const fl = TP.flora(t), flw = fl ? `<img class="thf f1" src="img/art/${fl.top}.webp" alt="" loading="lazy"><img class="thf f2" src="img/art/${fl.bottom}.webp" alt="" loading="lazy">` : '';
    const sh = AMB_SHAPE[t.ambient];
    const spots = [[12, 14, 30], [78, 10, 22], [86, 62, 26], [8, 72, 20], [60, 86, 18]];
    const mini = sh ? spots.map(([x, y, s], i) => `<i class="float" style="left:${x}%;top:${y}%;width:${s}px;height:${s}px;animation-delay:-${i * 1.3}s;opacity:.85">${FX.SHAPES[sh](sh === 'bird' ? p.ink : sh === 'dove' ? '#fff' : i % 2 ? p.soft : p.accent)}</i>`).join('') : '';
    const card = t.hero === 'arch' ? `border-radius:200px 200px 8px 8px;border:1.5px solid ${p.accent};background:${p.card};padding-top:46px` : t.hero === 'frame' ? `background:${p.card};outline:1.5px solid ${p.accent};outline-offset:-7px` : t.hero === 'circle' ? `background:${p.soft};border-radius:50%;aspect-ratio:1;display:grid;place-content:center` : '';
    return `<div class="thumb" style="background:${p.bg};color:${p.ink}">${flw}<div class="mini" aria-hidden="true">${mini}</div><div class="in" style="${card}">${INV.orn(t.orn, p.accent, 120)}<div class="nm" style="font-family:'${t.f.d}',serif">${esc(nm[0])}${nm[1] ? `<span class="amp" style="color:${p.accent}">&amp;</span>${esc(nm[1])}` : ''}</div><div class="dt" style="color:${p.muted}">14 . 05 . 2027</div></div></div>`;
  }
  // colour family for the gallery filter, from the template's accent and background
  const FAMS = { red: ['أحمر وخمري', '#8C2433'], pink: ['وردي', '#D98FA0'], gold: ['ذهبي وبني', '#A07A2C'], green: ['أخضر', '#5C6B4A'], blue: ['أزرق وسماوي', '#4A7BA8'], purple: ['بنفسجي وموف', '#7A5A8C'], dark: ['ليلي داكن', '#16213A'], neutral: ['محايد', '#9A938A'] };
  const colorFam = t => TP.colorFam(t);
  // a design card: one composition, with its colour versions as dots under the picture
  // the cards carry a wedding date; a Ramadan card needs a day in Ramadan (10 Ramadan 1448), an Eid card the first day of Eid
  const OCC_DAY = { ramadan: ['17 شباط 2027', '17 . 02 . 2027'], eid: ['9 آذار 2027', '09 . 03 . 2027'] };
  const occDay = (h, occ) => OCC_DAY[occ] ? h.replace(/14 أيار 2027/g, OCC_DAY[occ][0]).replace(/14 \. 0?5 \. 2027/g, OCC_DAY[occ][1]) : h;
  function tcard(t, fam, occ) {
    const x = tplOf(t.id), sfx = occ && occ !== 'wedding' ? occ : '';
    fam = fam || TP.families([t])[0];
    const many = fam.members.length > 1;
    const vers = many ? `<div class="vers" role="radiogroup" aria-label="نسخ ${esc(fam.name)} اللونية">${fam.members.map(m => { const p = tplOf(m.id).p; return `<button type="button" role="radio" aria-checked="${m.id === t.id}" data-v="${esc(m.id)}" title="${esc(m.name)}" aria-label="${esc(m.name)}" style="--a:${esc(p.accent)};--b:${esc(p.bg)}"></button>`; }).join('')}</div>` : '';
    return `<article class="tcard" data-tag="${esc(t.tag)}"><a class="tlink" href="#/demo/${esc(t.id)}${sfx ? '?o=' + sfx : ''}" aria-label="معاينة ${esc(fam.name)}" tabindex="-1">${occDay(thumb(t.id, occ ? occNames(occ) : null), occ)}</a><div class="meta"><h3>${esc(fam.name)} <span class="chip">${esc(t.tag)}</span></h3>${many ? `<p class="vname">النسخة: <b>${esc(t.name)}</b> · ${fam.members.length} نسخ لونية</p>${vers}` : `<div class="sws" aria-label="ألوان القالب">${[x.p.bg, x.p.accent, x.p.soft, x.p.ink].map(c => `<i style="background:${esc(c)}"></i>`).join('')}</div>`}<p class="tdesc">${esc(t.desc)}</p><p class="topen" style="font-size:13px">الافتتاح: ${esc((x.opv && x.opv.for === x.opening && x.opv.label) || TP.OPENINGS[x.opening] || '')} · الحركة: ${esc(TP.AMBIENTS[x.ambient] || '')}</p><div class="acts"><a class="btn sm ghost" href="#/demo/${esc(t.id)}${sfx ? '?o=' + sfx : ''}">معاينة<span class="wd"> حيّة</span></a><a class="btn sm pri" href="#/customize/${esc(t.id)}${sfx ? '?o=' + sfx : ''}">اختيار</a></div></div></article>`;
  }
  // switching a colour version inside a card
  function bindVersions(root, getOcc) {
    root.addEventListener('click', e => {
      const b = e.target.closest('.vers button'); if (!b) return;
      const box = b.closest('[data-fam]'); if (!box) return;
      const all = allTemplates(), fam = TP.families(all).find(f => f.id === box.dataset.fam), t = all.find(x => x.id === b.dataset.v);
      if (!fam || !t) return;
      box.dataset.id = t.id; box.dataset.tag = t.tag;
      box.innerHTML = tcard(t, fam, getOcc ? getOcc() : '');
      const nb = box.querySelector(`.vers button[data-v="${CSS.escape(t.id)}"]`); if (nb) nb.focus();
    });
  }


  // reveal for site pages
  let io = null;
  function revealSite(root) {
    if (io) io.disconnect();
    const items = $$('[data-r]', root);
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) { items.forEach(n => n.classList.add('on')); return; }
    io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }), { threshold: .1 });
    items.forEach(n => { n.style.transitionDelay = (+n.dataset.r || 0) * 80 + 'ms'; io.observe(n); });
  }

  const safeHref = u => /^(https?:|#|\/|mailto:|tel:)/i.test(String(u || '').trim()) ? String(u).trim() : '#/order';
  const NAV = (S) => `<header class="nav"><div class="wrap"><a class="logo" href="#/">${LOGO('#1E1C1A')}<span>${esc(settings.brand || 'وعد')}</span></a><nav id="nvLinks" aria-label="الأقسام"><a href="#/templates">القوالب</a><a href="#/#features">المزايا</a><a href="#/#pricing">الأسعار</a><a href="#/#faq">الأسئلة</a></nav><a class="btn pri sm" href="#/order">${esc(((S || window.WaadSite.merge(settings.site)).nav || {}).cta || 'اطلبوا دعوتكم')}</a><button type="button" class="nv-menu" aria-label="القائمة" aria-expanded="false" aria-controls="nvLinks"><i></i><i></i><i></i></button></div></header>`;
  const FOOT = (S) => `<footer class="site"><div class="wrap"><a class="logo" href="#/" style="font-size:20px">${LOGO('#1E1C1A')}<span>${esc(settings.brand || 'وعد')}</span></a><span>${esc(((S || window.WaadSite.merge(settings.site)).footer || {}).text || '')} · ${new Date().getFullYear()}</span><span><a href="#/admin">دخول الفريق</a></span></div></footer>`;
  const IC = {
    rsvp: '<path d="M4 12l5 5L20 6" fill="none" stroke="currentColor" stroke-width="2"/>', users: '<circle cx="9" cy="8" r="3.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M2 20c1-4 4-6 7-6s6 2 7 6M16 4a3.5 3.5 0 0 1 0 7M18 14c2 1 3.5 3 4 6" fill="none" stroke="currentColor" stroke-width="2"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 10h18M8 3v4M16 3v4" stroke="currentColor" stroke-width="2"/>', moon: '<path d="M20 15A8 8 0 1 1 9 4a6.5 6.5 0 0 0 11 11z" fill="none" stroke="currentColor" stroke-width="2"/>',
    qr: '<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM18 18h3v3h-3z" fill="none" stroke="currentColor" stroke-width="2"/>', wa: '<path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z" fill="none" stroke="currentColor" stroke-width="2"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="currentColor"/>', heart: '<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z" fill="none" stroke="currentColor" stroke-width="2"/>',
    seat: '<path d="M6 11V5h12v6M4 11h16v4H4zM6 15v5M18 15v5" fill="none" stroke="currentColor" stroke-width="2"/>', music: '<path d="M9 18V5l11-2v13" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="6.5" cy="18" r="2.5" fill="currentColor"/><circle cx="17.5" cy="16" r="2.5" fill="currentColor"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2"/>', bird: '<path d="M3 12c4-5 8-5 9-1 1-4 5-4 9 1-4-1-6 0-9 4-3-4-5-5-9-4z" fill="currentColor"/>'
  };
  const ic = k => `<div class="ic"><svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg></div>`;

  // ---------- pages ----------
  let heroTimer = null;
  function stopPage() { clearInterval(heroTimer); heroTimer = null; if (heroOff) { heroOff(); heroOff = null; } FX.stopAmbient(); FX.closeOpening(); document.title = 'وعد — دعوات أعراس رقمية'; }

  // hero motion: everything is cleaned up when the page changes (stopPage)
  let heroOff = null;
  // home: the guest's name typed on the envelope, inside the invitation and on the RSVP, in a loop until the visitor types their own
  function guestNameDemo() {
    const g = $('.gn'); if (!g) return;
    const names = (g.dataset.names || 'عائلة أبو خالد').split('|'), inp = g.querySelector('input'), outs = g.querySelectorAll('.gn-n');
    const show = v => outs.forEach(o => { o.textContent = v; });
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let k = 0, own = false, tm = 0;
    const play = () => {
      if (own || !document.body.contains(g)) return;
      const nm = names[k++ % names.length]; let i = 0;
      g.classList.remove('gn-go'); void g.offsetWidth; g.classList.add('gn-go');
      if (still) { show(nm); tm = setTimeout(play, 4000); return; }
      const step = () => { if (own) return; show(nm.slice(0, ++i)); if (i < nm.length) tm = setTimeout(step, 90); else tm = setTimeout(play, 2600); };
      step();
    };
    inp.addEventListener('input', () => { own = true; clearTimeout(tm); show(inp.value.trim() || names[0]); g.classList.remove('gn-go'); void g.offsetWidth; g.classList.add('gn-go'); });
    const io2 = new IntersectionObserver(es => { if (es[0].isIntersecting) { io2.disconnect(); play(); } }); io2.observe(g);
  }
  function heroMotion() {
    const hero = $('.shero'); if (!hero) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stage = $('.stage', hero), text = $('.htext', hero), tilt = $('.tilt', hero);
    const fit = () => {
      if (!stage) return;
      const wide = innerWidth > 900;
      const ps = wide ? Math.max(.62, Math.min(1, (innerHeight - 68 - 90) / 640)) : Math.min(1, (innerWidth - 32) / 330) * (innerHeight < 700 ? .62 : .7);
      stage.style.setProperty('--ps', ps.toFixed(3));
    };
    fit();
    // count-up numbers on the badges
    $$('[data-count]', hero).forEach(b => {
      const to = +b.dataset.count, pre = b.textContent.startsWith('+') ? '+' : '';
      if (still) { b.textContent = pre + to; return; }
      const t0 = performance.now() + 900;
      const step = t => { const k = Math.min(1, Math.max(0, (t - t0) / 1400)); b.textContent = pre + Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1 && b.isConnected) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
    if (still) { addEventListener('resize', fit); heroOff = () => removeEventListener('resize', fit); return; }
    // pointer: phone tilts, badges and glow move at different depths (eased)
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    const fine = matchMedia('(pointer:fine)').matches;
    const loop = () => {
      cx += (tx - cx) * .08; cy += (ty - cy) * .08;
      if (tilt) tilt.style.transform = `rotateY(${(cx * 9).toFixed(2)}deg) rotateX(${(-cy * 7).toFixed(2)}deg)`;
      hero.style.setProperty('--mx', cx.toFixed(3)); hero.style.setProperty('--my', cy.toFixed(3));
      raf = Math.abs(tx - cx) + Math.abs(ty - cy) > .001 ? requestAnimationFrame(loop) : 0;
    };
    const move = e => { const r = hero.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width * 2 - 1; ty = (e.clientY - r.top) / r.height * 2 - 1; if (!raf) raf = requestAnimationFrame(loop); };
    const leave = () => { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(loop); };
    if (fine) { hero.addEventListener('pointermove', move); hero.addEventListener('pointerleave', leave); }
    // scroll: text drifts up and fades, phone lags behind; thin progress line under the nav
    const scroll = () => {
      const y = scrollY, h = hero.offsetHeight || 1;
      document.documentElement.style.setProperty('--sp', Math.min(1, y / Math.max(1, document.documentElement.scrollHeight - innerHeight)).toFixed(4));
      if (y > h) return;
      if (text) { text.style.translate = `0 ${(y * -.12).toFixed(1)}px`; text.style.opacity = Math.max(0, 1 - y / (h * .85)).toFixed(3); }
      if (stage) stage.style.translate = `0 ${(y * .08).toFixed(1)}px`;
    };
    addEventListener('scroll', scroll, { passive: true }); scroll();
    // magnetic buttons
    const mags = $$('.mag', hero);
    const mm = e => { const b = e.currentTarget, r = b.getBoundingClientRect(); b.style.translate = `${((e.clientX - r.left - r.width / 2) * .22).toFixed(1)}px ${((e.clientY - r.top - r.height / 2) * .3).toFixed(1)}px`; };
    const ml = e => { e.currentTarget.style.translate = ''; };
    if (fine) mags.forEach(b => { b.addEventListener('pointermove', mm); b.addEventListener('pointerleave', ml); });
    addEventListener('resize', fit);
    heroOff = () => { removeEventListener('scroll', scroll); removeEventListener('resize', fit); cancelAnimationFrame(raf); document.documentElement.style.setProperty('--sp', 0); };
  }

  function pageHome(anchor) {
    const pk = settings.packages || [];
    const cur = settings.currency || '$';
    const SITE = window.WaadSite.merge(settings.site);
    const T = allTemplates();
    const br = s => esc(s || '').replace(/\n/g, '<br>');
    const head = (s, c) => `<div class="head${c ? ' c' : ''}">${s.eyebrow ? `<span class="eyebrow" data-r>${esc(s.eyebrow)}</span>` : ''}${s.title ? `<h2 class="wipe" data-r="1">${br(s.title)}</h2>` : ''}${s.text ? `<p class="muted" data-r="2">${br(s.text)}</p>` : ''}</div>`;
    let alt = true;
    // bg: undefined alternates plain/tinted, 'alt' tinted, '' plain
    const sec = (s, inner, id, bg, extra) => { const a = bg === undefined ? (alt = !alt) : bg === 'alt'; return `<section class="sec${a ? ' alt' : ''}${extra ? ' ' + extra : ''}"${id ? ` id="${id}"` : ''}><div class="wrap">${inner}</div></section>`; };
    const R = {
      hero: s => {
        const lines = String(s.title || '').split('\n').filter(x => x.trim());
        const n = lines.length;
        return `<section class="shero"><span class="blob b1"></span><span class="blob b2"></span><div class="wrap">
        <div class="htext">
          ${s.eyebrow ? `<span class="eyebrow pill" data-r><i aria-hidden="true"></i>${esc(s.eyebrow)}</span>` : ''}
          <h1 aria-label="${esc(lines.concat(s.em ? [s.em] : []).join(' '))}">${lines.map((l, i) => `<span class="ln" aria-hidden="true"><span style="--i:${i}">${esc(l)}</span></span>`).join('')}${s.em ? `<span class="ln last" aria-hidden="true"><span style="--i:${n}"><em>${esc(s.em)}<svg class="brush" viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M6 15C60 6 120 5 180 8s90 6 114 2"/></svg></em></span></span>` : ''}</h1>
          ${s.lead ? `<p class="lead" data-r="2">${br(s.lead)}</p>` : ''}
          <div class="ctas" data-r="3">${s.cta1 ? `<a class="btn pri mag" href="#/templates">${esc(s.cta1)}</a>` : ''}${s.cta2 ? `<a class="btn mag" href="#/demo/olive">${esc(s.cta2)}</a>` : ''}</div>
          ${(s.ticks || []).filter(Boolean).length ? `<div class="ticks" data-r="4">${s.ticks.filter(Boolean).map(t => `<span>${esc(t)}</span>`).join('')}</div>` : ''}
        </div>
        ${s.img ? `<div class="stage"><div class="glow" aria-hidden="true"></div><div class="enter"><img class="hero-img" src="${esc(s.img)}" alt=""></div></div>` : `<div class="stage">
          <div class="glow" aria-hidden="true"></div>
          <svg class="orbit" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="96" fill="none" stroke="#C9A56A" stroke-width=".6" stroke-dasharray="1 5" stroke-linecap="round"/><circle cx="100" cy="4" r="2.4" fill="#C9A56A"/></svg>
          <div class="henv" aria-hidden="true"><img class="hrose" src="img/art/rose-red.webp" alt="" decoding="async"><i class="eb"></i><i class="efl"></i><div class="ecard"><small>دعوة زفاف</small><b>لين &amp; كريم</b><span>٧ · ٥ · ٢٠٢٧</span></div><i class="ef"></i><svg class="wax" viewBox="0 0 100 100"><defs><radialGradient id="hwx" cx="36%" cy="30%" r="78%"><stop offset="0" stop-color="#c0566a"/><stop offset=".45" stop-color="#7d2633"/><stop offset="1" stop-color="#3d0f17"/></radialGradient></defs><path fill="url(#hwx)" d="M94 50Q94 58 90 64Q88 72 82 77Q76 84 68 86Q60 92 50 94Q41 92 33 88Q24 85 19 79Q12 72 9 63Q6 56 7 49Q7 40 10 33Q14 24 21 19Q28 13 36 9Q43 6 51 7Q60 7 67 11Q75 15 81 21Q87 28 90 36Q94 43 94 50Z"/><circle cx="50" cy="50" r="29" fill="none" stroke="#4a131c" stroke-width="2.2"/><circle cx="49.2" cy="49.2" r="29" fill="none" stroke="#d98b99" stroke-width=".7" opacity=".6"/><text x="50" y="52" text-anchor="middle" dominant-baseline="central" font-size="30" font-family="Aref Ruqaa, Amiri, serif" fill="#f1d9a6" stroke="#3d0f17" stroke-width=".6" paint-order="stroke">و</text><ellipse cx="36" cy="28" rx="13" ry="7" fill="#fff" opacity=".28" transform="rotate(-30 36 28)"/><ellipse cx="66" cy="76" rx="8" ry="3" fill="#fff" opacity=".12" transform="rotate(-30 66 76)"/></svg></div>
          <div class="hset" aria-hidden="true"><i class="hsun"></i><svg class="hsilk" viewBox="0 0 600 260" preserveAspectRatio="none"><defs><linearGradient id="hsk1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7ebe3"/><stop offset=".55" stop-color="#ecd3c7"/><stop offset="1" stop-color="#e2c1b3"/></linearGradient><linearGradient id="hsk2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><linearGradient id="hsk3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9b4a5"/><stop offset="1" stop-color="#c99c8c"/></linearGradient></defs><path class="f1" fill="url(#hsk3)" d="M0 120C90 70 170 150 260 110S420 40 600 96V260H0Z" opacity=".55"/><path class="f2" fill="url(#hsk1)" d="M0 150C110 104 190 190 300 140S470 70 600 128V260H0Z"/><path class="f3" fill="none" stroke="url(#hsk2)" stroke-width="7" stroke-linecap="round" d="M40 160C130 128 200 196 300 152S460 92 580 138"/><path class="f3" fill="none" stroke="url(#hsk2)" stroke-width="3" stroke-linecap="round" opacity=".7" d="M10 200C120 168 210 226 320 188S480 140 600 176"/></svg><svg class="hrib" viewBox="0 0 400 160"><defs><linearGradient id="hrg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b8894a"/><stop offset=".35" stop-color="#ecd08f"/><stop offset=".6" stop-color="#c79a55"/><stop offset="1" stop-color="#f1dca4"/></linearGradient></defs><path d="M6 120C70 40 130 150 200 92S320 30 394 70" fill="none" stroke="url(#hrg)" stroke-width="13" stroke-linecap="round"/><path d="M6 120C70 40 130 150 200 92S320 30 394 70" fill="none" stroke="#fff6dc" stroke-width="2" stroke-linecap="round" opacity=".7" transform="translate(0 -3)"/></svg><img class="hr1" src="img/art/rose-blush.webp" alt="" decoding="async"><img class="hr2" src="img/art/rose-cluster.webp" alt="" decoding="async"><div class="hrsvp"><small>نرجو تأكيد الحضور</small><b>قبل ١ أيار</b><i></i><span>بكل سرور &nbsp;·&nbsp; نعتذر</span></div><i class="hshadow"></i></div>
          <div class="fit"><div class="enter"><div class="tilt"><div id="heroPhone" class="float"></div></div></div></div>
          <div class="hfront" aria-hidden="true"><img class="hr3" src="img/art/rose-coral.webp" alt="" decoding="async"><i class="hp p1"><svg viewBox="0 0 20 26"><path d="M10 0C19 6 19 19 10 26C1 19 1 6 10 0Z"/></svg></i><i class="hp p2"><svg viewBox="0 0 20 26"><path d="M10 0C19 6 19 19 10 26C1 19 1 6 10 0Z"/></svg></i><i class="hp p3"><svg viewBox="0 0 20 26"><path d="M10 0C19 6 19 19 10 26C1 19 1 6 10 0Z"/></svg></i><i class="hp p4"><svg viewBox="0 0 20 26"><path d="M10 0C19 6 19 19 10 26C1 19 1 6 10 0Z"/></svg></i><i class="hp p5"><svg viewBox="0 0 20 26"><path d="M10 0C19 6 19 19 10 26C1 19 1 6 10 0Z"/></svg></i><i class="hp p6"><svg viewBox="0 0 20 26"><path d="M10 0C19 6 19 19 10 26C1 19 1 6 10 0Z"/></svg></i></div>
          ${s.badge ? `<div class="badge a" data-depth="1.4"><i></i><div>${esc(s.badge)}</div></div>` : ''}
          <div class="badge b" data-depth="-1"><div><b data-count="${TP.families(T).length}">0</b> تصميماً متحركاً</div></div>
          <div class="tplname" aria-live="polite"></div>
        </div>`}
      </div><div class="scrollhint" aria-hidden="true"><i></i></div></section>
      <div class="marq" aria-hidden="true"><div>${[...T, ...T].map(t => `<span>${esc(t.name)}</span>`).join('')}</div></div>`;
      },
      templates: s => sec(s, head(s) + `<div class="grid g4 mswipe" id="hgrid">${TP.families(showcase(T)).slice(0, Math.max(1, +s.count || 8)).map((f, i) => `<div data-r="${i % 4}" data-fam="${esc(f.id)}" data-id="${esc(f.members[0].id)}">${tcard(f.members[0], f)}</div>`).join('')}</div>
        <p style="text-align:center;margin-top:30px" data-r><a class="btn" href="#/templates">كل التصاميم (${TP.families(T).length}) بـ${T.length} نسخة لونية</a></p>`, 'templates'),
      steps: s => sec(s, head(s, 1) + `<div class="grid g3 steps">${(s.items || []).map((x, i) => `<div class="step" data-r="${i % 3}"><h3>${esc(x.t)}</h3><p class="muted">${br(x.x)}</p></div>`).join('')}</div>`),
      guestname: s => sec(s, head(s, 1) + `<div class="gn" data-names="${esc((s.names || '').split('\n').map(x => x.trim()).filter(Boolean).join('|'))}">
        <label class="gn-in" data-r="1"><span>اسم الضيف</span><input class="in" maxlength="28" placeholder="اكتبوا اسماً…" aria-label="جرّبوا اسم ضيف"></label>
        <div class="grid g3 gn-steps">
          <div class="gn-c gn-env" data-r="0"><small class="gn-k">١ · على الظرف</small><div class="gn-envb" aria-hidden="true"><i class="gn-flap"></i><i class="gn-seal"></i></div><p class="gn-to">إلى <b class="gn-n"></b></p></div>
          <div class="gn-c gn-card" data-r="1"><small class="gn-k">٢ · داخل الدعوة</small><p class="gn-hi">أهلاً وسهلاً</p><p class="gn-big"><b class="gn-n"></b></p><p class="muted gn-sm">يسعدنا حضوركم حفل زفاف لين وكريم</p></div>
          <div class="gn-c gn-rsvp" data-r="2"><small class="gn-k">٣ · تأكيد الحضور</small><p class="gn-ok"><i aria-hidden="true">✓</i> تم تأكيد حضور</p><p class="gn-big"><b class="gn-n"></b></p><p class="muted gn-sm">٤ مقاعد محجوزة · طاولة ٣</p></div>
        </div></div>`, 'guestname'),
      features: s => sec(s, head(s) + `<div class="grid g4 mfeat">${(s.items || []).map((f, i) => `<div class="feat" data-r="${i % 4}">${ic(IC[f.ic] ? f.ic : 'heart')}<h3>${esc(f.t)}</h3><p>${br(f.x)}</p></div>`).join('')}</div>`, 'features'),
      compare: s => sec(s, head(s, 1) + `<div class="tblw" data-r="1"><table class="cmp"><thead><tr><th>الميزة</th><th>${esc(s.c1)}</th><th>${esc(s.c2)}</th><th>${esc(s.c3)}</th></tr></thead><tbody>
        ${(s.rows || []).map(r => `<tr><td>${esc(r.t)}</td>${[r.a, r.b, r.c].map(v => `<td class="${v ? 'yes' : 'no'}">${v ? '✓' : '—'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`),
      pricing: s => sec(s, head(s, 1) + `<div class="grid g3 mswipe mprice">${pk.map((x, i) => `<div class="price${i === (+s.hot || 0) - 1 ? ' hot' : ''}" data-r="${i}"><h3>${esc(x.name)}</h3><div class="amt">${esc(cur)}${esc(x.price)} <small>${esc(s.per || '')}</small></div><ul>${String((s.feats || [])[i] || '').split('\n').filter(Boolean).map(l => `<li>${esc(l)}</li>`).join('')}</ul><a class="btn ${i === (+s.hot || 0) - 1 ? 'pri' : ''}" href="#/order?p=${esc(x.id)}">اطلبوا ${esc(x.name)}</a></div>`).join('')}</div>`, 'pricing'),
      faq: s => sec(s, `<div style="max-width:820px;margin:auto">${head(s, 1)}${(s.items || []).map(q => `<details data-r><summary>${esc(q.q)}</summary><p>${br(q.a)}</p></details>`).join('')}</div>`, 'faq', undefined, 'faq'),
      band: s => `<section class="sec"><div class="wrap"><div class="band${s.img ? ' has-img' : ''}" data-r${s.img ? ` style="background-image:linear-gradient(rgba(30,28,26,.62),rgba(30,28,26,.62)),url('${esc(s.img).replace(/'/g, '%27')}')"` : ''}><h2>${br(s.title)}</h2>${s.text ? `<p>${br(s.text)}</p>` : ''}<div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-top:18px">${s.cta1 ? `<a class="btn gold" href="#/order">${esc(s.cta1)}</a>` : ''}${s.cta2 ? `<a class="btn" style="border-color:#fff;color:#fff" href="#/templates">${esc(s.cta2)}</a>` : ''}</div></div></div></section>`,
      // sections the team adds
      text: s => sec(s, `<div class="csec${s.img ? ' has-img' : ''}${s.side ? ' side' : ''}"><div>${head(s)}${s.btn ? `<a class="btn pri" data-r="3" href="${esc(safeHref(s.href))}">${esc(s.btn)}</a>` : ''}</div>${s.img ? `<img data-r="1" src="${esc(s.img)}" alt="" loading="lazy">` : ''}</div>`, s.id, s.alt ? 'alt' : ''),
      gallery: s => sec(s, head(s, 1) + `<div class="cgal">${(s.imgs || []).filter(x => x.img).map((x, i) => `<figure data-r="${i % 4}"><img src="${esc(x.img)}" alt="${esc(x.cap || '')}" loading="lazy">${x.cap ? `<figcaption>${esc(x.cap)}</figcaption>` : ''}</figure>`).join('')}</div>`, s.id, ''),
      image: s => s.img ? `<section class="cwide" id="${esc(s.id)}"><img src="${esc(s.img)}" alt="${esc(s.title || '')}" loading="lazy">${s.title || s.text ? `<div class="cap"><h2>${esc(s.title)}</h2>${s.text ? `<p>${esc(s.text)}</p>` : ''}</div>` : ''}</section>` : '',
      quotes: s => (s.items || []).length ? sec(s, head(s, 1) + `<div class="grid g3">${s.items.map((q, i) => `<blockquote class="cq" data-r="${i % 3}"><p>${br(q.x)}</p><cite>${esc(q.n)}</cite></blockquote>`).join('')}</div>`, s.id, '') : ''
    };
    app.innerHTML = NAV(SITE) + SITE.sections.filter(s => s.on !== false && R[s.type]).map(s => R[s.type](s)).join('\n') + FOOT(SITE);
    revealSite(app);
    heroMotion();
    if (window.WaadMotion) window.WaadMotion.site(app, { seal: esc(settings.brand || 'وعد') + ' · دعوات رقمية متحركة', mono: esc(settings.brand || 'وعد') });
    guestNameDemo();
    { const hg = $('#hgrid'); if (hg) bindVersions(hg); }
    // hero phone: cycle through templates, each opening by itself
    const box = $('#heroPhone');
    if (anchor) setTimeout(() => { const a = document.getElementById(anchor); if (a) a.scrollIntoView(); }, 60);
    if (!box) return;
    const P = phone(box);
    const ids = showcase(TP.list).map(t => t.id); let i = 0;
    const cycle = () => {
      const t = tplOf(ids[i % ids.length]); $('.tplname').textContent = 'قالب «' + t.name + '»';
      P.show(samplePayload(t.id), t); setTimeout(() => P.open(), 1400); i++;
    };
    cycle();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) heroTimer = setInterval(() => { if (!document.hidden) cycle(); }, 8000);
  }

  // home showcase: a mix of the different designs, newest first, so the gallery does not repeat one look
  const SHOWCASE = ['finjan', 'itr', 'miraat', 'mukhattat', 'sirr', 'kusoof', 'tabaqat', 'ghaith', 'taous', 'safar', 'fusayfisa', 'sura', 'hareer', 'mahara', 'mashrabiya', 'manara', 'lahn', 'madd', 'wamid', 'hadil', 'waraq', 'tiraz', 'rawda', 'bahw', 'layla', 'ahd', 'ufuq', 'wisal', 'miqat', 'fusul', 'hikaya', 'riwaq', 'almas', 'injaz', 'nada', 'qurtuba', 'kanoon', 'bustan', 'qamaria', 'ghusn', 'lilac', 'amalfi', 'olive', 'night', 'alhambra', 'midnight', 'andalus', 'blush', 'royal', 'hilal', 'fanoos', 'eidiyya'];
  function showcase(T) { const pick = SHOWCASE.map(id => T.find(t => t.id === id)).filter(Boolean); return pick.concat(T.filter(t => !pick.includes(t))); }

  // the gallery keeps its filters in the address, and coming back from a design returns to the same place
  const GAL = 'waad-gallery';
  const galleryBack = () => { try { return JSON.parse(sessionStorage.getItem(GAL)) || {}; } catch (e) { return {}; } };

  function pageTemplates(q) {
    const T = showcase(allTemplates()), FS = TP.families(T), tags = [...new Set(T.map(t => t.tag))];
    app.innerHTML = NAV() + `<section class="sec" style="padding-top:50px"><div class="wrap"><div class="head"><span class="eyebrow pill" data-r><i aria-hidden="true"></i>القوالب</span><h1 class="wipe" data-r="1" style="font-size:clamp(32px,5vw,52px)">${FS.length} تصميماً متحركاً</h1><p class="muted" data-r="2">لكل تصميم نسخ لونية جاهزة (${T.length} نسخة)، وتقدرون تغيّرون اللون والخط كما تحبون. اضغطوا «معاينة» لتشوفوا الافتتاح والحركة.</p></div>
      <div class="filters ofil" data-r="3" role="group" aria-label="تصفية حسب المناسبة"><span class="fl-l">المناسبة</span>${Object.entries(Core.OCC).map(([k, o]) => `<button aria-pressed="${k === 'wedding'}" data-o="${k}">${esc(o.label)}</button>`).join('')}</div>
      <div class="filters" data-r="3" role="group" aria-label="تصفية حسب الطابع"><span class="fl-l">الطابع</span><button aria-pressed="true" data-f="">الكل</button>${tags.map(t => `<button aria-pressed="false" data-f="${esc(t)}">${esc(t)}</button>`).join('')}</div>
      <div class="filters cfil" data-r="3" role="group" aria-label="تصفية حسب اللون"><span class="fl-l">اللون</span><button aria-pressed="true" data-c="">كل الألوان</button>${Object.entries(FAMS).filter(([k]) => T.some(t => colorFam(tplOf(t.id)) === k)).map(([k, [n, c]]) => `<button aria-pressed="false" data-c="${k}"><i style="background:${c}"></i>${n}</button>`).join('')}</div>
      <p class="muted fcount" aria-live="polite"></p>
      <div class="grid g4" id="tgrid">${FS.map((f, i) => `<div class="tc" data-r="${i % 4}" data-fam="${esc(f.id)}" data-id="${esc(f.members[0].id)}">${tcard(f.members[0], f)}</div>`).join('')}</div></div></section>` + FOOT();
    revealSite(app);
    const ask = k => (q && q.get(k)) || '';
    const st = { f: tags.includes(ask('f')) ? ask('f') : '', c: FAMS[ask('c')] ? ask('c') : '', o: Core.OCC[ask('o')] ? ask('o') : 'wedding' };
    const keep = () => {
      const p = new URLSearchParams(); if (st.o !== 'wedding') p.set('o', st.o); if (st.f) p.set('f', st.f); if (st.c) p.set('c', st.c);
      const s = p.toString(); history.replaceState(history.state, '', '#/templates' + (s ? '?' + s : ''));
    };
    const fits = t => (!st.f || t.tag === st.f) && (!st.c || colorFam(tplOf(t.id)) === st.c) && fitsOcc(t.id, st.o);
    const apply = () => {
      let k = 0, n = 0;
      $$('#tgrid .tc').forEach(c => {
        const f = FS.find(x => x.id === c.dataset.fam), ok = f.members.filter(fits);
        const show = ok.length > 0; c.style.display = show ? '' : 'none';
        if (!show) return;
        // show a colour version that matches the filters
        const cur = ok.find(m => m.id === c.dataset.id) || ok[0];
        c.style.order = tplOf(cur.id).occ ? -1 : 0; // the design made for this occasion comes first
        c.dataset.id = cur.id; c.innerHTML = tcard(cur, f, st.o);
        c.classList.remove('pop'); void c.offsetWidth; c.style.animationDelay = (k++ % 8) * 45 + 'ms'; c.classList.add('pop'); n += ok.length;
      });
      $('.fcount').textContent = k ? k + ' تصميم · ' + n + ' نسخة لونية' : 'لا يوجد تصميم بهذا الطابع وهذا اللون معاً. جرّبوا لوناً آخر.';
    };
    bindVersions($('#tgrid'), () => st.o);
    $$('.filters button').forEach(b => b.addEventListener('click', () => {
      const key = 'o' in b.dataset ? 'o' : 'f' in b.dataset ? 'f' : 'c';
      b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
      st[key] = b.dataset[key]; keep(); apply();
    }));
    if (st.f || st.c || st.o !== 'wedding') {
      $$('.filters button').forEach(b => b.setAttribute('aria-pressed', ['o', 'f', 'c'].some(k => k in b.dataset && b.dataset[k] === st[k])));
      $$('.filters [aria-pressed=true]').forEach(b => b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'instant' }));
    }
    apply(); // also for the first visit: «زفاف» is chosen, so only wedding designs are shown
    $('#tgrid').addEventListener('click', e => {
      if (e.target.closest('a')) try { sessionStorage.setItem(GAL, JSON.stringify({ h: location.hash, y: scrollY })); } catch (err) { /* private mode: start at the top */ }
    });
    const was = galleryBack();
    if (was.y && was.h === location.hash) {
      sessionStorage.setItem(GAL, '{}');
      $$('[data-r]').forEach(n => n.classList.add('on')); scrollTo({ top: was.y, behavior: 'instant' });
    }
  }


  // الاسمان المكتوبان في الرئيسية يظهران على الدعوة نفسها بدل اسمي المثال
  function withNames(pl) {
    let n; try { n = JSON.parse(sessionStorage.getItem('tw-names')); } catch (e) { /* لا أسماء */ }
    if (!Array.isArray(n) || !n[0]) return pl; const d = pl.data, two = Core.occOf(d) && Core.OCC[Core.occOf(d)].pair;
    if (two ? !n[1] : n[1]) return pl;
    const set = o => { o.bride = String(n[0]).slice(0, 40); if (two) o.groom = String(n[1]).slice(0, 40); };
    set(d); if (d.en) set(d.en); return pl;
  }
  function pageDemo(id, occ, major, still) {
    const t = tplOf(id); occ = Core.OCC[occ] ? occ : '';
    document.title = 'معاينة قالب ' + t.name + ' — وعد'; const sec = (occ || homeOcc(id)) === 'reveal', said = !!Core.REVEALS[major]; // a gender reveal has two faces: before and after
    app.innerHTML = `<div class="inv-root"></div><div class="pbar">${sec ? `<a class="btn" href="#/demo/${esc(id)}?${occ ? 'o=' + occ : ''}${said ? '' : (occ ? '&' : '') + 'm=' + (t.dark ? 'boy' : 'girl')}">${said ? 'قبل الإعلان' : 'بعد الإعلان'}</a>` : `<span>معاينة «${esc(t.name)}»</span>`}<a class="btn" href="${esc(galleryBack().h || '#/templates')}">رجوع</a><a class="btn gold" href="#/customize/${esc(id)}${occ ? '?o=' + occ : ''}">اختيار وتخصيص</a></div>`;
    if (still) $('.pbar').remove(); INV.render($('.inv-root'), withNames(samplePayload(id, occ, major)), t, { preview: true, skipOpening: !!still, onRsvp: async a => { toast('هذه معاينة: الرد لا يُحفظ'); return { rsvp: a }; }, onWish: async () => { toast('هذه معاينة'); } });
  }

  function pageOrder(q) {
    const T = showcase(allTemplates()); const pk = settings.packages || [];
    app.innerHTML = NAV() + `<section class="sec" style="padding-top:50px"><div class="wrap" style="display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:40px;align-items:start" id="ordWrap">
      <form class="form" data-r novalidate><h1 class="wipe" style="font-size:34px">اطلبوا دعوتكم</h1><p class="muted">املؤوا التفاصيل ونتواصل معكم خلال يوم عمل. ما في دفع الآن.</p>
        <label class="fl" for="oO">المناسبة</label><select class="in" id="oO">${Object.entries(Core.OCC).map(([k, o]) => `<option value="${k}"${(q.get('o') || 'wedding') === k ? ' selected' : ''}>${esc(o.label)}</option>`).join('')}</select>
        <label class="fl" for="oN">الأسماء</label><input class="in" id="oN" placeholder="مثلاً: لين و كريم" required>
        <div class="row"><div><label class="fl" for="oP">رقم واتساب للتواصل</label><input class="in" id="oP" type="tel" inputmode="tel" dir="ltr" placeholder="+962 7…" required></div><div><label class="fl" for="oD">تاريخ المناسبة</label><input class="in" id="oD" type="date"></div></div>
        <div class="row"><div><label class="fl" for="oK">الباقة</label><select class="in" id="oK">${pk.map(x => `<option value="${esc(x.id)}"${(q.get('p') || 'invite') === x.id ? ' selected' : ''}>${esc(x.name)} · ${esc(settings.currency)}${esc(x.price)}</option>`).join('')}</select></div>
        <div><label class="fl" for="oT">القالب</label><select class="in" id="oT">${T.map(t => `<option value="${esc(t.id)}"${q.get('t') === t.id ? ' selected' : ''}>${esc(t.name)}</option>`).join('')}</select></div></div>
        <label class="fl" for="oC">المدينة</label><input class="in" id="oC" placeholder="عمّان، الرياض، دبي…">
        <label class="fl" for="oX">ملاحظات (مناسبات، دعوة نساء، ألوان…)</label><textarea class="in" id="oX"></textarea>
        <p class="note">بإرسال الطلب توافقون على أن نتواصل معكم على هذا الرقم بخصوص الدعوة فقط.</p>
        <div class="err" role="alert"></div><button class="btn pri" style="width:100%">إرسال الطلب</button></form>
      <div data-r="2"><div id="oThumb"></div></div></div></section>` + FOOT();
    revealSite(app);
    if (innerWidth < 860) $('#ordWrap').style.gridTemplateColumns = '1fr';
    const upd = () => { const oc = $('#oO').value, pair = Core.OCC[oc].pair, dn = occNames(oc); $('#oN').placeholder = pair ? 'مثلاً: لين و كريم' : 'مثلاً: ' + dn[0]; $('#oThumb').innerHTML = `<div class="tcard">${thumb($('#oT').value, pair ? ($('#oN').value || 'لين و كريم').split(/\s*(?:&|\+)\s*|\s+و\s*/).concat(['', '']).slice(0, 2).map((x, i) => x || dn[i]) : [$('#oN').value.trim() || dn[0], ''])}<div class="meta"><a class="btn sm ghost" href="#/demo/${esc($('#oT').value)}">معاينة حيّة</a></div></div>`; };
    $('#oT').addEventListener('change', upd); $('#oO').addEventListener('change', upd); $('#oN').addEventListener('input', upd); upd();
    $('form').addEventListener('submit', async e => {
      e.preventDefault(); const er = $('.err'); er.textContent = '';
      const o = { names: $('#oN').value, phone: $('#oP').value, date: $('#oD').value, package: $('#oK').value, template: $('#oT').value, city: $('#oC').value, notes: $('#oX').value, occasion: $('#oO').value };
      if (!o.names.trim() || !o.phone.trim()) { er.textContent = 'اكتبوا الأسماء ورقم التواصل'; return; }
      if (o.phone.replace(/\D/g, '').length < 8) { er.textContent = 'رقم الهاتف قصير، اكتبوه مع رمز الدولة'; return; }
      if (API.isStatic && settings.whatsapp) {
        // No server on the published site: the order goes straight to the team on WhatsApp.
        const pkg = pk.find(x => x.id === o.package), tpl = T.find(t => t.id === o.template);
        const msg = ['مرحبا وعد، بدي أطلب دعوة:', 'المناسبة: ' + Core.OCC[o.occasion].label, 'الأسماء: ' + o.names.trim(), 'واتساب: ' + o.phone.trim(),
          o.date && 'تاريخ المناسبة: ' + o.date, 'الباقة: ' + (pkg ? pkg.name + ' (' + settings.currency + pkg.price + ')' : o.package),
          'القالب: ' + (tpl ? tpl.name : o.template), o.city.trim() && 'المدينة: ' + o.city.trim(), o.notes.trim() && 'ملاحظات: ' + o.notes.trim()].filter(Boolean).join('\n');
        const url = waLink(settings.whatsapp, msg);
        window.open(url, '_blank', 'noopener');
        $('form').innerHTML = `<h1 style="font-size:32px">خطوة أخيرة 🤍</h1><p>فتحنا لكم واتساب ورسالة الطلب جاهزة فيه. اضغطوا «إرسال» هناك ليوصلنا طلبكم.</p><p class="muted">ما انفتح واتساب؟ اضغطوا الزر:</p><a class="btn pri" href="${esc(url)}" target="_blank" rel="noopener">أرسلوا الطلب على واتساب</a> <a class="btn" href="#/templates">رجوع للقوالب</a>`;
        return;
      }
      try {
        const r = await API.call('createOrder', o);
        const msg = `مرحبا وعد، أرسلت طلب دعوة رقم ${r.id} باسم ${o.names}.`;
        if (API.isStatic) {
          // no server and no WhatsApp number: the order is only in this browser, so never say that it arrived
          const pkg = pk.find(x => x.id === o.package), tpl = T.find(t => t.id === o.template);
          const text = ['مرحبا وعد، بدي أطلب دعوة:', 'المناسبة: ' + Core.OCC[o.occasion].label, 'الأسماء: ' + o.names.trim(), 'واتساب: ' + o.phone.trim(), o.date && 'تاريخ المناسبة: ' + o.date, pkg && 'الباقة: ' + pkg.name, 'القالب: ' + (tpl ? tpl.name : o.template), o.city.trim() && 'المدينة: ' + o.city.trim(), o.notes.trim() && 'ملاحظات: ' + o.notes.trim()].filter(Boolean).join('\n');
          $('form').innerHTML = `<h1 style="font-size:32px">طلبكم جاهز، ولم يصلنا بعد</h1><p>استقبال الطلبات من الموقع غير مفعّل حالياً. انسخوا التفاصيل وأرسلوها لنا حيث تتواصلون معنا.</p><button type="button" class="btn pri" id="oCopy">انسخوا تفاصيل الطلب</button> <a class="btn" href="#/templates">رجوع للقوالب</a>`;
          $('#oCopy').addEventListener('click', () => copy(text));
          $('form').scrollIntoView({ block: 'center' });
          return;
        }
        $('form').innerHTML = `<h1 style="font-size:32px">وصلنا طلبكم 🤍</h1><p>رقم الطلب: <b dir="ltr">${esc(r.id)}</b></p><p class="muted">نتواصل معكم على ${esc(o.phone)} خلال يوم عمل لنأخذ التفاصيل.</p>${settings.whatsapp ? `<a class="btn pri" href="${esc(waLink(settings.whatsapp, msg))}" target="_blank" rel="noopener">راسلونا على واتساب الآن</a>` : ''} <a class="btn" href="#/templates">رجوع للقوالب</a>`;
      } catch (x) { er.textContent = x.message; }
    });
  }

  async function pageInvite(slug, token) {
    app.innerHTML = '<div class="inv-root"></div>';
    const root = $('.inv-root');
    const load = async pin => {
      try {
        const pl = await API.call('publicInvite', { slug, token, pin });
        if (!pl.locked) document.title = 'دعوة ' + Core.OCC[Core.occOf(pl.data)].word + ' ' + Core.namesOf(pl.data, ' و');
        const t = TP.resolve(pl.template || (pl.data && pl.data.template), pl.tpl ? [pl.tpl] : customTpls, pl.overrides || (pl.data && pl.data.overrides));
        INV.render(root, pl, t, {
          skipOpening: !!pin,
          onPin: (p, fail) => { load(p).then(ok => { if (!ok) fail('الرمز غير صحيح'); }); },
          onRsvp: a => API.call('rsvp', Object.assign(a, { pin })),
          onWish: a => API.call('addWish', a)
        });
        return !pl.locked || !pin;
      } catch (e) {
        root.innerHTML = `<div class="err-page"><div><div style="width:90px;margin:0 auto 16px">${LOGO('#1E1C1A')}</div><h1>${esc(e.message || 'الدعوة غير متاحة')}</h1><p class="muted">تأكدوا من الرابط، أو تواصلوا مع أصحاب الدعوة.</p><a class="btn" href="#/">موقع وعد</a></div></div>`;
        return true;
      }
    };
    await load();
  }

  // ---------- router ----------
  async function route() {
    stopPage();
    const raw = location.hash.replace(/^#/, '');
    const [pathPart, qs] = raw.split('?');
    const parts = pathPart.split('/').filter(Boolean).map(decodeURIComponent);
    const q = new URLSearchParams(qs || '');
    scrollTo(0, 0);
    if (raw === 'invite' || raw === 'dashboard') { location.replace('#/demo/waad'); return; }
    const [a, b, c] = parts;
    // pages that need more than an invitation does (js/load.js)
    const L = window.WaadLoad, more = [...(/^(order|customize|h)$/.test(a) ? ['dress'] : []), ...(/^(admin|customize|h)$/.test(a) ? ['desk'] : [])];
    if (more.length) {
      const here = location.hash; app.innerHTML = '<div class="err-page wl-w"><p>جاري التحميل…</p></div>';
      try { await Promise.all(more.map(L.group)); if (a === 'customize' && b) await L.design(tplOf(b)); }
      catch (e) { app.innerHTML = '<div class="err-page"><div><p>تعذّر تحميل الصفحة. تأكدوا من الاتصال.</p><button type="button" class="btn pri" onclick="location.reload()">حاولوا مرة أخرى</button></div></div>'; return; }
      if (location.hash !== here) return;
    }
    if (a === 'templates') return pageTemplates(q);
    if (a === 'demo') return pageDemo(b || 'garden', q.get('o'), q.get('m'), q.get('still'));
    if (a === 'order') return pageOrder(q);
    if (a === 'customize' && b) return window.WaadCustomize.page(app, b, q);
    if (a === 'i' && b) return pageInvite(b, c || '');
    if (a === 'h' && b) return window.WaadHost.page(app, b, c || '');
    if (a === 'admin') return window.WaadAdmin.page(app, parts.slice(1), q);
    return pageHome(a && a.startsWith('#') ? a.slice(1) : '');
  }

  window.Waad = { homeOcc, ICONS: IC, NAV, FOOT, revealSite, occNames, $, $$, esc, toast, copy, download, qrSvg, showQr, modal, inviteLink, shareLink, hostLink, waLink, fmtDate, LOGO, phone, thumb, samplePayload, tplOf, allTemplates,
    get customTpls() { return customTpls; }, set customTpls(v) { customTpls = v; }, get settings() { return settings; }, set settings(v) { settings = v; }, reloadPublic, route };

  async function reloadPublic() {
    try { customTpls = await API.call('listTemplatesPublic', {}); } catch (e) { customTpls = []; }
    try { settings = await API.call('publicSettings', {}); } catch (e) {}
    TP.setCards(settings.cards);
    if (API.isStatic && API.staticConfig.whatsapp) settings = Object.assign({}, settings, { whatsapp: API.staticConfig.whatsapp });
  }
  addEventListener('message', e => {
    if (e.origin !== location.origin || !e.data || e.data.type !== 'waad-site') return;
    settings = Object.assign({}, settings, { site: e.data.site }, e.data.packages ? { packages: e.data.packages } : {});
    const h = location.hash.replace(/^#\/?/, '');
    if (!h || h.startsWith('#')) { const y = scrollY; stopPage(); pageHome(); document.body.classList.add('still'); $$('[data-r]').forEach(n => n.classList.add('on')); scrollTo(0, y); }
  });
  async function boot() {
    await API.init();
    await reloadPublic();
    addEventListener('hashchange', route);
    // the phone menu: open and close it, and close it after choosing a link
    const closeMenu = () => { const n = document.querySelector('.nav.open'); if (!n) return; n.classList.remove('open'); const b = n.querySelector('.nv-menu'); if (b) b.setAttribute('aria-expanded', 'false'); };
    document.addEventListener('click', e => {
      const b = e.target.closest('.nv-menu');
      if (b) { const n = b.closest('.nav'), o = !n.classList.contains('open'); n.classList.toggle('open', o); b.setAttribute('aria-expanded', String(o)); return; }
      if (!e.target.closest('.nav nav') || e.target.closest('a')) closeMenu();
    });
    addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
    addEventListener('hashchange', closeMenu);
    addEventListener('scroll', () => { const n = $('.nav'); if (n) n.classList.toggle('scrolled', scrollY > 10); }, { passive: true });
    route();
  }
  boot();
})();

;