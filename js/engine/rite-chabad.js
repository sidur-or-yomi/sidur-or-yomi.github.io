/* OR.engine · Chabad (nusach of the Alter Rebbe), weekdays. Pack "chabad": Weekday Siddur Chabad, Wikisource edition (see build-siddurim.cjs).
   Chapters: 1 arise 2 morning blessings 3 tzitzit 4 tefillin 5 morning prayer 6 kaddish derabanan 7 hodu 8 pesukei dezimra 9 shema 10 amida
   11 tachanun 12 torah 13 ashrei-uva 14 song of the day 15 mourner's kaddish 16 kaveh 17 aleinu 18 rabbenu tam 19 six remembrances 20 way
   21 various blessings 22 birkat hamazon 23 after-blessing 24 b.h. of a brit 25 sheva berachot 26 mincha korbanot 27 mincha ashrei 28 mincha amida
   29 mincha tachanun 30 mincha aleinu 31 maariv 32 omer 33 bedtime shema 34 kiddush levana 35 lulav 36 hallel 37 rosh chodesh 38 musaf of chol hamoed
   39 vows 40 kapparot 41 chanukah 42 purim 43 nassi 44 marriage 45 brit 46 pidyon 47 mishnayot. Loads after linear.js. */
(function () {
  'use strict';
  const E = globalThis.OR.engine, _ = E._, L = _.linear, { P, K, G } = L;
  const NAME = 'חב״ד';
  const STARTS = [['אדני שפתי', 'avot', 'אבות'], ['אתה גבור', 'gevurot', 'גבורות'], ['אתה קדוש', 'kedushat-hashem', 'קדושת השם'], ['אתה חונן', 'daat', 'חונן הדעת'], ['השיבנו אבינו', 'teshuva', 'תשובה'],
    ['סלח לנו', 'slicha', 'סליחה'], ['ראה נא', 'geula', 'גאולה'], ['רפאנו', 'refua', 'רפואה'], ['ברך עלינו', 'shanim', 'ברכת השנים'], ['תקע בשופר', 'galuyot', 'קיבוץ גלויות'], ['השיבה שופטינו', 'mishpat', 'השבת המשפט'],
    ['ולמלשינים', 'minim', 'ולמלשינים'], ['על הצדיקים', 'tzadikim', 'על הצדיקים'], ['ולירושלם', 'yerushalayim', 'בניין ירושלים'], ['ולירושלים', 'yerushalayim', 'בניין ירושלים'], ['את צמח', 'david', 'מלכות בית דוד'],
    ['שמע קולנו', 'shema-kolenu', 'שומע תפילה'], ['רצה ה׳', 'avoda', 'עבודה'], ['מודים אנחנו לך', 'hodaa', 'הודאה'], ['שים שלום', 'shalom', 'שלום'], ['יהיו לרצון', 'netzor', 'אלוהי נצור'],
    ['ראשי חדשים', 'kedushat-hayom', 'קדושת היום']];
  const rainEdit = rain => x => rain ? x.replace(/בקיץ\s+\S+\s+\(\s*בחורף\s+([^)]*)\)/, '$1') : x.replace(/\s*\(\s*בחורף[^)]*\)/, '');
  const DAYS = { rosh: 'ראש החדש הזה.', pesach: 'חג המצות הזה.', sukkot: 'חג הסכות הזה.' };
  function act(Ld, B, F, S) {
    const d = S.d;
    if (!Ld) {
      if (/\(\s*בחורף/.test(B)) return { o: { edit: rainEdit(F.rain) } };
      if (B.startsWith('בימי מתתיהו')) return F.chan ? { now: true } : false;
      if (B.startsWith('בימי מרדכי')) return F.purim ? { now: true } : false;
      if (B.includes('אומרים כאן נחם')) return F.tisha && F.mincha ? { o: { before: '~ברוך אתה' } } : null;
      return null;
    }
    if (/^בעשי״ת/.test(Ld)) return F.ten ? { now: true } : false;
    if (/^בקיץ/.test(Ld)) return { o: F.cold ? { from: 'משיב הרוח' } : { upto: 'מוריד הטל', colon: true } };
    if (/^כשהש״ץ חוזר/.test(Ld)) return { pub: 'kedusha', t: 'קדושה' };
    if (/^בתענית צבור אומר הש״ץ/.test(Ld)) return false;
    if (/^בתענית צבור יאמר כאן/.test(Ld)) return F.fast ? { block: 'anenu', t: 'עננו', tag: 'תענית ציבור' } : false;
    if (/^במנחת תשעה באב/.test(Ld)) return F.tisha && F.mincha ? { block: 'nachem', t: 'נחם', tag: 'תשעה באב' } : false;
    if (/^בראש חודש ובחול המועד/.test(Ld)) { const today = d.rosh ? 'rosh' : d.festival === 'sukkot' ? 'sukkot' : 'pesach'; return F.yaale ? { block: 'yaale', t: 'יעלה ויבוא', o: { drop: Object.keys(DAYS).filter(k => k !== today).map(k => DAYS[k]) } } : false; }
    if (/^מודים דרבנן/.test(Ld)) return { pub: 'modim-derabanan', t: 'מודים דרבנן' };
    if (/^בחנוכה( ופורים)? אומרים/.test(Ld)) return F.nisim ? { now: true } : false;
    if (/^לחנוכה/.test(Ld)) return F.chan ? { now: true } : false;
    if (/^לפורים/.test(Ld)) return F.purim ? { now: true } : false;
    if (/^לשליח ציבור/.test(Ld)) return { pub: 'kohanim', t: 'ברכת כוהנים', on: !F.mincha && !F.night };
    if (/^בתענית ציבור אומר השליח ציבור/.test(Ld)) return { pub: 'kohanim', t: 'ברכת כוהנים', on: F.fastDay };
    if (/^במוצאי שבת ויום טוב/.test(Ld)) return F.motzash ? { now: true, o: { paren: 'plain' } } : false;
    return undefined;
  }
  // Rows that go on with the blessing before them. A row that is neither known nor marked stops the build, so nothing slips in unseen.
  const CONT = ['ברוך אתה ה׳ אלהינו ואלהי אבותינו', 'מלך עוזר', 'מכלכל חיים', 'ונאמן אתה', 'חננו מאתך', 'כי אתה שומע', 'ותחזינה', 'ועל כלם', 'וכל החיים', 'ברוך אתה ה׳ המברך', 'אלהי נצור', 'עשה שלום', 'יהי רצון',
    'ובראשי חדשיכם', 'ומנחתם ונסכיהם', 'אלהינו ואלהי אבותינו חדש'];
  const AM = { starts: STARTS, act, cont: CONT };
  const A = (ch, a, b) => ['A', 'amida', 'עמידה', [ch, a, b], '', AM];
  // Avinu Malkenu: the lines of the ten days and the lines of a fast stand in one row.
  const avinu = F => x => {
    const out = []; let zone = '';
    for (let l of x.split('\n')) {
      if (/^בתענית ציבור ובעשי״ת/.test(l)) continue;
      if (/^בעשרת ימי תשובה/.test(l)) { zone = 'ten'; continue; }
      if (/^\[\s*בתענית ציבור/.test(l)) { zone = 'fast'; continue; }
      const last = zone === 'fast' && /\]\s*$/.test(l);
      l = l.replace(/[\[\]]/g, '');
      if (!zone || (zone === 'ten' && F.ten) || (zone === 'fast' && !F.ten)) out.push(F.ten ? l.replace(/\s*\(\s*בתענית ציבור:[^)]*\)/, '') : l.replace(/\S+\s+\(\s*בתענית ציבור:\s*([^)]*)\)/, '$1'));
      if (last) zone = '';
    }
    return out.join('\n');
  };
  const KADDISH = { half: '8:18', titkabal: '13:6-9', mourner: '15:1-3', rabanan: '16:7-10' };
  const kaddish = (id, kind, cond, tag) => K(id, { half: 'חצי קדיש', titkabal: 'קדיש תתקבל', mourner: 'קדיש יתום', rabanan: 'קדיש דרבנן' }[kind], KADDISH[kind], cond ? 'minyan&' + cond : 'minyan', tag ? { tag } : null);
  const torah = F => F.minyan && F.reading ? [
    P('el-erech', 'אל ארך אפיים', '12:2', 'tach&morning'),
    P('torah-out', 'הוצאת ספר התורה', '12:4-5'),
    K('gadlu', 'גדלו', '12:6-9'),
    K('aliya', 'ברכות העולה', ['12:10', '12:11', '12:12', '12:13', '12:15'], '', { role: 'העולה' }),
    ['F', '', '', L.reading],
    kaddish('torah-half', 'half'),
    K('lifting', 'הגבהת התורה', '12:25-26', '', { role: 'הקהל' })
  ] : [];
  const song = F => [
    P('day-psalm', 'שיר של יום', [0, 1, 2].map(i => '14:' + (7 + 4 * S_w(F) + i))),
    P('barchi-nafshi', 'ברכי נפשי', '14:32', 'rosh', { special: true, tag: 'ראש חודש' }),
    P('ledavid-ori', 'לדוד ה׳ אורי', '14:35', 'elul', { special: true, tag: 'מראש חודש אלול עד הושענא רבה' }),
    kaddish('kaddish-day', 'mourner', '', 'האבלים')
  ];
  const S_w = F => [0, 1, 2, 3, 4, 5].find(i => F['w' + i]) || 0;
  const end = () => [
    P('kaveh', 'קווה אל ה׳', '16:1-2'), P('ketoret-end', 'פיטום הקטורת', '16:3-5', 'full'), kaddish('kaddish-rabanan-end', 'rabanan'),
    P('aleinu', 'עלינו לשבח', '17:1-2'), kaddish('kaddish-end', 'mourner', '', 'האבלים'), P('al-tira', 'אל תירא', '17:7')
  ];
  const hallel = F => [
    P('hallel-blessing', 'ברכת ההלל', '36:2', '', { special: true, tag: F.whole ? 'הלל שלם' : 'הלל בדילוג' }),
    P('hallel-113', 'הללו עבדי ה׳', '36:3'), P('hallel-114', 'בצאת ישראל', '36:4'), P('hallel-115a', 'לא לנו', '36:6', 'whole'), P('hallel-115b', 'ה׳ זכרנו', '36:7'),
    P('hallel-116a', 'אהבתי', '36:9', 'whole'), P('hallel-116b', 'מה אשיב', '36:10'), P('hallel-117', 'הללו את ה׳', '36:11'), P('hallel-118', 'הודו לה׳', '36:12-15'),
    P('hallel-min-hametzar', 'מן המצר', '36:16-21'), P('hallel-end', 'יהללוך', '36:22'), P('veavraham', 'ואברהם זקן', '36:24-25', 'rosh', { tag: 'יש נוהגים, שלוש פעמים' })
  ];
  function shacharit(S, F) {
    if (F.woman && F.brief && F.alone) return [P('shema', 'שמע ישראל', '9:10'), P('baruch-shem', 'ברוך שם', '9:11', '', { tag: 'בלחש' }), P('veahavta', 'ואהבת', '9:12'), A(10, 1, 44)];
    const head = [
      P('hareini', 'הריני מקבל', '5:2'), P('ma-tovu', 'מה טובו', '5:3'), P('adon-olam', 'אדון עולם', '5:4'),
      P('akeda-before', 'לפני העקדה', '5:5', 'full&tach'), P('akeda', 'עקדה', '5:6', 'full'), P('akeda-after', 'ריבונו של עולם', '5:8', 'full&tach'),
      P('leolam', 'לעולם יהא אדם', '5:9-12'), P('shema-short', 'שמע ישראל', '5:13-15'), P('ata-hu', 'אתה הוא', '5:16-17'),
      P('deshen', 'תרומת הדשן', '5:19', 'full'), P('deshen-after', 'יהי רצון', '5:20', 'full&tach'), P('tamid', 'פרשת התמיד', '5:21-23', 'full'), P('ketoret', 'קטורת', '5:24-29', 'full'),
      P('abaye', 'סדר המערכה', '5:30', 'full'), P('ana-bekoach', 'אנא בכוח', '5:31', 'full'), P('ribon', 'ריבון העולמים', '5:32', 'full&tach'), P('eizehu', 'איזהו מקומן', '5:33-40', 'full'),
      P('yishmael', 'רבי ישמעאל', '5:41-42', 'full'), K('kaddish-rabanan', 'קדיש דרבנן', '6:1-2', 'minyan&full'),
      P('hodu', 'הודו', '7:1-4'), P('ps-30', 'מזמור שיר חנוכת הבית', '7:5'), P('hashem-melech', 'ה׳ מלך', '7:6-7'), P('ps-67', 'למנצח בנגינות', '7:8', 'full'),
      P('baruch-sheamar', 'ברוך שאמר', '8:2'), P('mizmor-letoda', 'מזמור לתודה', '8:3', 'toda'), P('yehi-chevod', 'יהי כבוד', '8:4'), P('ashrei', 'אשרי', '8:5'),
      P('ps-146', 'הללי נפשי', '8:6'), P('ps-147', 'כי טוב זמרה', '8:7'), P('ps-148', 'הללו את ה׳ מן השמים', '8:8'), P('ps-149', 'שירו לה׳ שיר חדש', '8:9'), P('ps-150', 'הללו אל בקודשו', '8:10'),
      P('baruch-leolam', 'ברוך ה׳ לעולם', '8:11'), P('vayevarech', 'ויברך דוד', '8:12-13'), P('shira', 'שירת הים', '8:14-15'), P('yishtabach', 'ישתבח', '8:16'),
      P('ps-130', 'שיר המעלות ממעמקים', '8:17', 'ten', { special: true, tag: 'עשרת ימי תשובה' }), kaddish('half-yotzer', 'half'), K('barchu', 'ברכו', '8:19-20', 'minyan'),
      P('yotzer', 'יוצר אור', '9:1-4'), P('kedushat-yotzer', 'קדושה דיוצר', '9:5-8'), P('ahava', 'אהבת עולם', '9:9'),
      P('shema', 'שמע ישראל', '9:10'), P('baruch-shem', 'ברוך שם', '9:11', '', { tag: 'בלחש' }), P('veahavta', 'ואהבת', '9:12'), P('vehaya', 'והיה אם שמוע', '9:13'), P('vayomer', 'ויאמר', '9:14'),
      P('geula-morning', 'אמת ויציב', '9:15-18'), A(10, 1, 44)
    ];
    const tach = [
      P('vidui', 'וידוי', '11:2-4', 'tach'), P('midot', 'שלוש עשרה מידות', '11:5-7', 'tach&minyan'), P('nefilat-apayim', 'נפילת אפיים', '11:8-9', 'tach'),
      P('vehu-rachum', 'והוא רחום', '11:11-31', 'tach&monThu', { tag: 'שני וחמישי' }),
      P('avinu-malkenu', 'אבינו מלכנו', '11:32', 'avinu', { special: true, cut: { edit: avinu(F) }, tag: F.ten ? 'עשרת ימי תשובה' : 'תענית ציבור' }),
      P('avinu-ata', 'אבינו מלכנו אבינו אתה', '11:33-34', 'tach')
    ];
    const uva = [P('ashrei-2', 'אשרי', '13:1'), P('lamnatzeach', 'למנצח', '13:3', 'tach'), P('uva-letzion', 'ובא לציון', '13:4')];
    const yehalelu = K('yehalelu', 'החזרת ספר התורה', '13:11-12', 'minyan&reading');
    const yaakov = [P('tefila-ledavid', 'תפילה לדוד', '14:2', 'tach'), P('beit-yaakov', 'בית יעקב', '14:3-4'), P('ps-124', 'שיר המעלות לדוד', '14:5')];
    if (F.rosh || F.chol) return [...head, ...hallel(F), kaddish('titkabal', 'titkabal'), ...song(F), ...torah(F), ...uva, yehalelu,
      G('to-musaf', 'מוסף', F.rosh ? 'מכאן מתפללים מוסף של ראש חודש. הוא נפתח בנפרד.' : 'מכאן מתפללים מוסף של חול המועד. הוא נפתח בנפרד.')];
    if (F.hallel) return [...head, ...hallel(F), kaddish('half-hallel', 'half'), ...torah(F), ...uva, kaddish('titkabal', 'titkabal'), yehalelu, ...yaakov, ...song(F), ...end()];
    return [...head, ...tach, kaddish('half-tachanun', 'half'), ...torah(F), ...uva, kaddish('titkabal', 'titkabal'), yehalelu, ...yaakov, ...song(F), ...end()];
  }
  function mincha(S, F) {
    return [
      P('tamid', 'פרשת התמיד', '26:1-3', 'full'), P('ketoret', 'קטורת', '26:4-9', 'full'), P('ana-bekoach', 'אנא בכוח', '26:10', 'full'),
      P('ashrei', 'אשרי', '27:1'), K('half-amida', 'חצי קדיש', '27:3', 'minyan'), ...(F.minyan && F.reading ? torah(F).filter(x => x[1] !== 'el-erech') : []),
      A(28, 1, 47),
      P('vidui', 'וידוי', '29:2-4', 'tach'), P('midot', 'שלוש עשרה מידות', '29:5-7', 'tach&minyan'), P('nefilat-apayim', 'נפילת אפיים', '29:8-9', 'tach'),
      P('avinu-malkenu', 'אבינו מלכנו', '29:10', 'avinu', { special: true, cut: { edit: avinu(F) }, tag: F.ten ? 'עשרת ימי תשובה' : 'תענית ציבור' }),
      P('avinu-ata', 'אבינו מלכנו אבינו אתה', '29:11-12', 'tach'),
      K('titkabal', 'קדיש תתקבל', '29:14-17', 'minyan'), P('ledavid-ori', 'לדוד ה׳ אורי', '30:1', 'elul', { special: true, tag: 'מראש חודש אלול עד הושענא רבה' }),
      P('aleinu', 'עלינו לשבח', '30:2-3'), K('kaddish-end', 'קדיש יתום', '30:5-7', 'minyan', { tag: 'האבלים' }), P('al-tira', 'אל תירא', '30:8')
    ];
  }
  function arvit(S, F) {
    return [
      P('vehu-rachum', 'והוא רחום', '31:1'), P('ps-134', 'שיר המעלות', '31:2', 'full'), K('half-open', 'חצי קדיש', '31:3', 'minyan'), K('barchu', 'ברכו', '31:4-5', 'minyan'),
      P('maariv-aravim', 'המעריב ערבים', '31:6'), P('ahava', 'אהבת עולם', '31:7'),
      P('shema', 'שמע ישראל', '31:8'), P('baruch-shem', 'ברוך שם', '31:9', '', { tag: 'בלחש' }), P('veahavta', 'ואהבת', '31:10'), P('vehaya', 'והיה אם שמוע', '31:11'), P('vayomer', 'ויאמר', '31:12'),
      P('geula-evening', 'אמת ואמונה', '31:13-14'), P('hashkivenu', 'השכיבנו', '31:15'), K('half-amida', 'חצי קדיש', '31:16', 'minyan'),
      A(31, 17, 58),
      K('titkabal', 'קדיש תתקבל', '31:60-63', 'minyan&!motzash'),
      K('half-noam', 'חצי קדיש', '31:60', 'minyan&motzash'), P('vihi-noam', 'ויהי נועם', '31:65-67', 'motzash', { special: true, tag: 'מוצאי שבת. לא אומרים כשיום טוב חל בשבוע הזה' }),
      K('titkabal-2', 'קדיש תתקבל', '31:60-63', 'minyan&motzash'),
      P('aleinu', 'עלינו לשבח', '31:68-69'), K('kaddish-end', 'קדיש יתום', '31:71-73', 'minyan', { tag: 'האבלים' }), P('al-tira', 'אל תירא', '31:74')
    ];
  }
  /* Musaf of chol hamoed, as in the Land of Israel: every day of Sukkot names the offering of that day alone.
     The siddur prints the day of chol hamoed above each offering and puts what is added abroad in brackets; the rows are chosen by those headings. */
  function cholMusaf(S) {
    const T = _.text, d = S.d, pes = d.festival === 'pesach', r = (n, o) => S.r('38:' + n, o), k = d.day - 15;
    const rows = pes ? [20, 21] : d.day === 21 ? [44, 45] : [19 + 4 * k, 20 + 4 * k];
    if (!pes && !(d.festival === 'sukkot' && d.day >= 16 && d.day <= 21)) throw new Error('מוסף חול המועד: יום לא צפוי');
    // "ומנחתם" ends with the opening words of the next paragraph, as a pointer. They are said there, not here.
    const offering = n => r(n, T.skeleton(S.raw('38:' + n)[0][1]).s.includes('אלהינו ואלהי אבותינו') ? { before: '~אלהינו ואלהי אבותינו' } : null);
    const join = (...x) => x.join(' ').replace(/\s+/g, ' ');
    return [K('half-musaf', 'חצי קדיש', '38:1', 'minyan'), A(38, 2, 8),
      ['F', '', '', () => S.add('kedushat-hayom', 'קדושת היום', [r(9), join(r(10), r(pes ? 11 : 12), r(13)), r(14), join(r(15), r(pes ? 16 : 17), r(18)), r(rows[0]), offering(rows[1]), r(46), r(47)], { ref: 'book/chabad/38/9' })],
      A(38, 48, 58), K('titkabal', 'קדיש תתקבל', '37:28-31', 'minyan'), ...end()];
  }
  function musaf(S, F) {
    if (F.chol) return cholMusaf(S);
    return [K('half-musaf', 'חצי קדיש', '37:2', 'minyan'), A(37, 3, 26), K('titkabal', 'קדיש תתקבל', '37:28-31', 'minyan'), ...end()];
  }

  /* ---------- single prayers and blessings ---------- */
  const yaaleDrop = d => { const today = d.rosh ? 'rosh' : d.festival === 'sukkot' ? 'sukkot' : 'pesach'; return Object.keys(DAYS).filter(k => k !== today).map(k => DAYS[k]); };
  const musafDay = F => x => F.rosh || F.chol ? x.replace(/\S+\s+\(\s*ביום שמתפללים בו מוסף\s*—\s*([^)]*)\)/, '$1') : x.replace(/\s*\(\s*ביום שמתפללים בו מוסף[^)]*\)/, '');
  const singles = {
    morning: ['ברכות השחר', (S, F) => [
      P('modeh', 'מודה אני', '1:2'), P('netilat', 'נטילת ידיים', '2:2'), P('asher-yatzar', 'אשר יצר', '2:4'), P('neshama', 'אלוהי נשמה', '2:5'),
      P('hashachar', 'ברכות השחר', ['2:7', '2:8', '2:9', '2:10', '2:11', '2:12', '2:13', '2:14', F.shoes && '2:16', '2:17', '2:18', '2:19', '2:20', F.man && '2:21'].filter(Boolean)),
      G('women', 'ברכה לנשים', 'בסידור הזה לא נדפסה ברכה לנשים במקום ״שלא עשני אשה״. נוהגים כמנהג הבית.', 'woman'),
      G('no-shoes', 'שעשה לי כל צרכי', 'היום לא מברכים ״שעשה לי כל צרכי״, כך נדפס בסידור.', '!shoes', { ref: 'book/chabad/2/15', tag: 'מהסידור' }),
      P('hamaavir', 'המעביר שינה', '2:22-24'), P('torah-blessings', 'ברכות התורה', '2:26-28'), P('torah-verses', 'ברכת כוהנים', '2:29-31'), P('elu-devarim', 'אלו דברים', '2:32')
    ]],
    prep: ['טלית ותפילין', (S, F) => F.woman ? [G('women', 'טלית ותפילין', 'נשים פטורות מטלית ומתפילין. ממשיכים לברכות השחר ולתפילה.')] : [
      P('tzitzit', 'טלית קטן', '3:2'), P('barchi', 'לפני העטיפה', '3:5'), P('tallit', 'טלית גדול', '3:7'), P('ma-yakar', 'מה יקר חסדך', '3:10'),
      G('no-tefillin', 'תפילין', 'בשבת, ביום טוב ובחול המועד לא מניחים תפילין.', 'shabbat|yomtov|chol'),
      G('tisha', 'תפילין בתשעה באב', 'בתשעה באב מניחים טלית ותפילין במנחה.', 'tisha'),
      P('tefillin-arm', 'תפילין של יד', '4:6', '!shabbat&!yomtov&!chol'), P('tefillin-head', 'תפילין של ראש', '4:8', '!shabbat&!yomtov&!chol', { tag: 'רק מי שהפסיק בדיבור בין של יד לשל ראש' })
    ]],
    shema: ['קריאת שמע', () => [P('shema', 'שמע ישראל', '9:10'), P('baruch-shem', 'ברוך שם', '9:11', '', { tag: 'בלחש' }), P('veahavta', 'ואהבת', '9:12'), P('vehaya', 'והיה אם שמוע', '9:13'), P('vayomer', 'ויאמר', '9:14')]],
    hallel: ['הלל', (S, F) => hallel(F.hallel ? F : Object.assign(F, { whole: true }))],
    omer: ['ספירת העומר', (S, F) => !S.d.omer ? { notice: 'היום לא סופרים את העומר.', steps: [G('none', 'היום אין ספירה', 'סופרים את העומר מליל שני של פסח ועד ערב שבועות.')] } : [
      P('omer-blessing', 'ברכת הספירה', '32:2'),
      P('omer-count', 'מניין היום', '32:' + (3 + S.d.omer), '', { special: true, tag: 'יום ' + E.num(S.d.omer) + ' לעומר', cut: { edit: x => (x.split('\n').find(l => /^\d+\.\s/.test(l)) || '').replace(/^\d+\.\s*/, '') } }),
      P('omer-harachaman', 'הרחמן', '32:53'), P('ps-67', 'למנצח בנגינות', '32:54'), P('ana-bekoach', 'אנא בכוח', '32:55'), P('omer-prayer', 'ריבונו של עולם', '32:56', 'full')
    ]],
    birkat: ['ברכת המזון', (S, F) => {
      const zimun = !!(S.opts.zimun || S.opts.zimun10 || S.meal.has('zimun') || S.meal.has('zimun10'));
      return { options: [{ k: 'zimun', t: 'זימון בשלושה' }, { k: 'zimun10', t: 'זימון בעשרה' }], steps: [
        P('before', 'לפני הברכה', F.tach ? '22:2-3' : '22:5-6', 'full', { tag: F.tach ? 'ביום שאומרים תחנון' : 'ביום שאין אומרים תחנון' }), P('avarcha', 'אברכה', '22:7', 'full'),
        P('mayim', 'מים אחרונים', ['22:9', '22:11'], 'full'),
        zimun && ['F', '', '', () => { const ten = !!(S.opts.zimun10 || S.meal.has('zimun10')), r = n => S.r('22:' + n, { st: { ten10: ten } }); S.pub('zimun', 'זימון', [13, 14, 15, 16].map((n, i) => ({ role: i % 2 ? 'המסובים' : 'המברך', text: r(n), ref: 'book/chabad/22/' + n })), { tag: ten ? 'בעשרה' : 'בשלושה' }); }],
        P('hazan', 'הזן', '22:18'), P('haaretz', 'נודה לך', '22:19'),
        P('al-hanisim', 'על הניסים', ['22:21', F.chan && '22:22', F.purim && '22:23'].filter(Boolean), 'nisim', { special: true }),
        P('al-hakol', 'ועל הכול', '22:24'), P('yerushalayim', 'רחם', '22:25'),
        P('yaale', 'יעלה ויבוא', '22:26', 'yaale', { special: true, cut: { drop: yaaleDrop(S.d) } }),
        P('yerushalayim-end', 'ובנה ירושלים', '22:27'), P('hatov', 'הטוב והמטיב', '22:28'), P('mimarom', 'ממרום', '22:29'),
        P('harachaman-rosh', 'הרחמן לראש חודש', '22:30', 'rosh', { special: true }), P('harachaman-sukkot', 'הרחמן לסוכות', '22:31', 'sukkot', { special: true }),
        P('migdol', 'הרחמן הוא יזכנו', '22:32', '', { cut: { edit: musafDay(F) } }), P('yiru', 'יראו את ה׳', '22:33')
      ].filter(Boolean) };
    }],
    mein: ['ברכה מעין שלוש', (S, F) => {
      const kinds = ['grain', 'wine', 'fruit'].filter(k => S.meal.has(k) || S.meal.has(k + 'IL') || S.opts[k]);
      if (!kinds.length) return [G('choose', 'על מה מברכים', 'בוחרים למעלה: מזונות, יין או פירות משבעת המינים.')];
      const U = { grain: [3, 12], wine: [4, 13], fruit: [5, 14] }, r = (n, o) => S.r('23:' + n, o);
      const and = ' ' + r(3).split(' ')[1] + ' ';
      const ends = kinds.map(k => r(U[k][1])), nouns = ends.map(x => x.slice(0, x.indexOf('.'))), tail = ends[0].slice(ends[0].indexOf('.') + 1), cut = tail.lastIndexOf(nouns[0]);
      if (!/על$/.test(L.bare(and.trim())) || cut < 0) throw new Error('ברכה מעין שלוש: המבנה בסידור השתנה');
      const day = F.yaale ? [r(7), r(S.d.rosh ? 8 : S.d.festival === 'sukkot' ? 10 : 9)].join(' ') : '';
      const text = [r(2) + ' ' + kinds.map(k => r(U[k][0])).join(and), r(6), day, r(11) + ' ' + nouns.join(and) + '.' + tail.slice(0, cut) + nouns.join(and) + ':'].filter(Boolean).join('\n');
      S.add('mein', 'מעין שלוש', text, { tag: kinds.map(k => ({ grain: 'מזונות', wine: 'יין', fruit: 'פירות' }[k])).join(' · '), ref: 'book/chabad/23/2' });
      return [];
    }],
    nefashot: ['בורא נפשות', () => [P('nefashot', 'בורא נפשות', '23:16')]],
    asher: ['אשר יצר', () => [P('asher-yatzar', 'אשר יצר', '2:4')]],
    food: ['ברכות האוכל', () => [P('netilat', 'נטילת ידיים', '21:2', '', { tag: 'לפני לחם' }), P('hamotzi', 'המוציא', '21:4', '', { tag: 'על לחם' }), P('mezonot', 'מזונות', '21:6', '', { tag: 'על מיני דגן שאינם לחם' }),
      P('gefen', 'הגפן', '21:8', '', { tag: 'על יין' }), P('etz', 'העץ', '21:10', '', { tag: 'על פירות האילן' }), P('adama', 'האדמה', '21:12', '', { tag: 'על פירות הארץ' }), P('shehakol', 'שהכול', '21:14', '', { tag: 'על כל השאר' }),
      P('shehecheyanu', 'שהחיינו', '21:16', '', { tag: 'על פרי חדש ועל בגד חדש' })]],
    way: ['תפילת הדרך', S => ({ options: [{ k: 'returnToday', t: 'חוזרים היום' }], steps: [P('way', 'תפילת הדרך', '20:2', '', { cut: { edit: x => S.opts.returnToday ? x.replace(/\[\s*אם דעתו לחזור מיד אומר:\s*([^\]]*)\]/, '$1') : x.replace(/\s*\[\s*אם דעתו לחזור מיד אומר:[^\]]*\]/, '') } })] })],
    kelim: ['טבילת כלים', S => ({ options: [{ k: 'one', t: 'כלי אחד' }], steps: [P('kelim', 'על טבילת כלים', '21:32', '', { cut: { edit: x => S.opts.one ? x.replace(/\s*\(\s*ואם הם שנים או יותר:[^)]*\)/, '') : x.replace(/\S+\s+\S+\s+\(\s*ואם הם שנים או יותר:\s*([^)]*)\)/, '$1') } })] })],
    bed: ['קריאת שמע שעל המיטה', (S, F) => [
      P('forgive', 'ריבונו של עולם', '33:1'), P('hashkivenu', 'השכיבנו', '33:2', 'full'), P('shema', 'שמע ישראל', '33:3'), P('baruch-shem', 'ברוך שם', '33:4', '', { tag: 'בלחש' }), P('veahavta', 'ואהבת', '33:5'),
      P('vehaya', 'והיה אם שמוע', '33:6', 'full'), P('vayomer', 'ויאמר', '33:7', 'full'), P('yaalzu', 'יעלזו חסידים', '33:8', 'full'), P('ps-91', 'יושב בסתר', '33:9', 'full'),
      P('vidui', 'וידוי', '33:10-12', 'full&tach'), P('ma-nomar', 'מה נאמר', '33:13-18', 'full&tach'), P('ana-bekoach', 'אנא בכוח', '33:19', 'full'), P('ps-51', 'למנצח מזמור לדוד', '33:20', 'full&tach'),
      P('ps-121', 'שיר למעלות', '33:21', 'full'), P('gad', 'גד גדוד', '33:22-23', 'full'), P('hamapil', 'המפיל', '33:26')
    ]],
    levana: ['ברכת הלבנה', () => [P('ps-148', 'הללו את ה׳ מן השמים', '34:2'), P('levana', 'ברכת הלבנה', '34:4'), P('baruch-osech', 'ברוך עושך', '34:6', '', { tag: 'שלוש פעמים' }), P('david', 'דוד מלך ישראל', '34:8', '', { tag: 'שלוש פעמים' }),
      P('shalom-aleichem', 'שלום עליכם', '34:9', '', { tag: 'אומרים זה לזה, שלוש פעמים' }), P('siman-tov', 'סימן טוב', '34:10', '', { tag: 'שלוש פעמים' }), P('kol-dodi', 'קול דודי', '34:11'), P('ps-121', 'שיר למעלות', '34:12'),
      P('ps-150', 'הללו אל בקודשו', '34:13'), P('tana', 'תנא דבי רבי ישמעאל', '34:14'), P('ps-67', 'למנצח בנגינות', '34:15'), P('aleinu', 'עלינו לשבח', '34:16-17'), K('kaddish-end', 'קדיש יתום', '34:19-21', 'minyan'), P('al-tira', 'אל תירא', '34:22')]],
    lulav: ['נטילת לולב', () => [P('lulav', 'על נטילת לולב', '35:7'), P('shehecheyanu', 'שהחיינו', '35:9', '', { tag: 'בפעם הראשונה' })]],
    chanukah: ['נרות חנוכה', S => [P('lehadlik', 'להדליק נר חנוכה', '41:2'), P('sheasa', 'שעשה ניסים', '41:3'), P('shehecheyanu', 'שהחיינו', '41:4', '', { tag: 'בלילה הראשון' }), P('hanerot', 'הנרות הללו', '41:5')].filter(x => x[1] !== 'shehecheyanu' || !S.d.chanukah || S.d.chanukah === 1)],
    megilla: ['ברכות המגילה', () => [P('megilla', 'על מקרא מגילה', '42:2'), P('sheasa', 'שעשה ניסים', '42:3'), P('shehecheyanu', 'שהחיינו', '42:4'), P('after', 'הרב את ריבנו', '42:6', '', { tag: 'אחרי הקריאה, בציבור' }), P('shoshanat', 'שושנת יעקב', '42:7')]],
    zechirot: ['שש זכירות', () => ['יציאת מצרים', 'מעמד הר סיני', 'מחיית עמלק', 'מעשה העגל', 'מעשה מרים', 'השבת'].map((t, i) => P('zechira-' + (i + 1), 'זכירת ' + t, '19:' + (i + 1)))],
    sheva: ['שבע ברכות', () => [P('lichvodo', 'שהכול ברא לכבודו', '25:1'), P('yotzer', 'יוצר האדם', '25:2'), P('betzalmo', 'אשר יצר את האדם בצלמו', '25:3'), P('sos', 'שוש תשיש', '25:4'), P('sameach', 'שמח תשמח', '25:5'), P('asher-bara', 'אשר ברא ששון ושמחה', '25:6'), P('gafen', 'הגפן', '25:7')]],
    brit: ['ברית מילה', () => [P('welcome', 'ברוך הבא', '45:2-3'), P('chair', 'כיסא אליהו', '45:5'), P('mohel', 'ברכת המוהל', '45:6'), P('father', 'ברכת האב', '45:8'), P('people', 'הקהל עונה', '45:9'), P('cup', 'על הכוס', '45:11-12'), P('name', 'קריאת השם', '45:13')]],
    pidyon: ['פדיון הבן', () => [P('father', 'האב', '46:3'), P('kohen-asks', 'הכוהן שואל', '46:5'), P('father-answers', 'האב עונה', '46:7'), P('pidyon', 'על פדיון הבן', '46:9'), P('shehecheyanu', 'שהחיינו', '46:10')]],
    mezuza: ['קביעת מזוזה', () => [P('mezuza', 'לקבוע מזוזה', '21:18')]],
    challah: ['הפרשת חלה', () => [P('challah', 'להפריש חלה', '21:34')]],
    ilanot: ['ברכת האילנות', () => [P('ilanot', 'ברכת האילנות', '21:36')]]
  };
  const R = L.RITES.chabad = {
    name: NAME, pack: 'chabad', known: true, services: { shacharit, mincha, arvit, musaf }, singles,
    // What this siddur does not hold. The answer is the notice shown to the reader.
    cannot(key, d) {
      const svc = /^(shacharit|mincha|arvit|musaf)$/.test(key);
      if (svc && ['roshHashana', 'kippur'].includes(d.festival)) return 'את תפילות ראש השנה ויום הכיפורים מתפללים מהמחזור. הן עוד לא נמצאות כאן.';
      if (svc && (d.shabbat || d.yomtov)) return 'שבת וחג בנוסח חב״ד עוד לא בסידור. הסידור שכאן הוא של ימות החול.';
      if (key === 'musaf' && !d.rosh && !d.chol) return 'ביום הזה אין תפילת מוסף.';
      if ((key === 'birkat' || key === 'mein') && (d.shabbat || d.yomtov)) return 'ברכת המזון וברכה מעין שלוש של שבת וחג בנוסח חב״ד עוד לא בסידור.';
      return '';
    },
    absent: () => 'הסדר הזה עוד לא נמצא בסידור נוסח חב״ד שכאן.'
  };
  R.amida = AM; R.kaddish = kaddish; R.hallel = hallel; R.A = A;
})();
