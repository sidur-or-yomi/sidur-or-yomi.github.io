/* OR.engine · Yemen, Baladi, weekdays. Pack "yemen": Hebrew Wikisource, "סידור/נוסח תימן בלדי" (see build-siddurim.cjs).
   Chapters: 1 morning blessings 2 weekday shacharit 3 shema of the morning 4 amida 5 weekday mincha 6 weekday arvit 7 shema of the evening
   8 bedtime shema 9 birkat hamazon 10 blessings 11 kaddish 12 kiddush levana 13 chanukah 14 megilla 15 kabbalat shabbat 16 shabbat morning
   17 amida (second page) 18 kaddish de'atid. The pages are printed with headings; a heading opens a block. Loads after linear.js. */
(function () {
  'use strict';
  const E = globalThis.OR.engine, _ = E._, L = _.linear, { G, P } = L, KD = L.K;
  const NAME = 'תימן בלדי';
  const SRC = /^(תהלים|במדבר|שמות|דה״א|דה״ב|פאה|מגילה|שם|ויקרא|דברים|בראשית|ישעיה|ישעיהו|ירמיה|ירמיהו|ברכות|משלי|איוב|דניאל|נחמיה|שבת|יומא|מלכים|שמואל|יחזקאל|הושע|מיכה|זכריה|חבקוק|צפניה|עזרא|איכה|יואל|עמוס|מלאכי|קהלת|אסתר|רות)( |$)/;
  const ROLE = /^(קהל וש״ץ|קהל|חזן|ש״ץ|קהל וחזן|ויענו הקהל והוא עמהם|בלחש|מתחילים|והש״ץ חוזר על|וקורין הציבור יחד עם הש״ץ|יקום אחד מן הקהל ויפרוס על שמע, ויאמר|מכריזים|הכהנים אומרים בלחש|כשיעור משנתו יאמר|אחר שיטול ידיו יברך|עד כאן בתפילת שליח הציבור|ובתפילת הלחש מוסיפים|ואם|בליל ראש חודש|ברכת כהנים בתענית ציבור|לשני וחמישי|תחינה לשני|תחינה לחמישי|לראש חודש|לחנוכה|לתעניות ולפורים|לתענית אסתר|לבית האבל|לבית החתן|שער)[:.]?$/;
  function says(w, F, S, head) {
    const d = S.d;
    w = w.replace(/[()]/g, '').replace(/\s+/g, ' ').trim();
    if (!w || /^[א-ת]{2}״[א-ת] [א-ת]{2}״[א-ת]$/.test(w) || /^(או|המברך אומר בלחש)$/.test(w)) return 'note';
    if (SRC.test(w) || ROLE.test(w) || /^\(?[א-ת]{1,2}\)?$/.test(w) || /^סימן:/.test(w) || /^\(אמן\)$/.test(w)) return 'note';
    if (/^(בעשי״ת|בעשרת ימי תשובה|לעשרת ימי תשובה):?$/.test(w)) return F.ten;
    if (/^בקיץ:?$/.test(w)) return head === 'ברכת השנים' ? !F.rain : !F.cold;
    if (/^בחורף:?$/.test(w)) return head === 'ברכת השנים' ? F.rain : F.cold;
    if (/^בחזרת הש״ץ(, הקהל אומר)?:$/.test(w)) return F.minyan;
    if (/^בחזרת הש״ץ בתענית ציבור:$/.test(w)) return false;
    if (/^בתשעה באב אומרים במקום ״תשכון״:$/.test(w)) return F.tisha;
    if (/^בתענית ציבור:$/.test(w)) return F.fast && (!F.night || F.tisha);
    if (/^בראש חודש ובחול המועד:$/.test(w)) return F.yaale;
    if (/^בראש חודש:$/.test(w)) return d.rosh;
    if (/^בפסח:$/.test(w)) return d.festival === 'pesach';
    if (/^בסוכות:$/.test(w)) return d.festival === 'sukkot';
    if (/^בחנוכה( אומר|:)$/.test(w)) return F.chan;
    if (/^בפורים( אומר|:)$/.test(w)) return F.purim;
    if (/^בראש חדש, יום טוב, חול המועד, מוסיף$/.test(w)) return F.yaale || d.yomtov;
    if (/^בראש חדש:$/.test(w)) return d.rosh;
    if (/^בחוהמ״ע פסח:$/.test(w)) return d.chol && d.festival === 'pesach';
    if (/^בחוהמ״ע סוכות:$/.test(w)) return d.chol && d.festival === 'sukkot';
    if (/^יש המוסיפים כאן עוד תוספות/.test(w)) return false;
    // A long remark of the editor that is not a condition.
    if ((w.split(' ').length >= 8 && !/:$/.test(w)) || w.split(' ').length >= 14) return 'note';
    if (/^יש ממשיכים:$/.test(w)) return 'note';
    if (/מדלגים על הברכה הבאה\.$/.test(w)) return { next: F.shoes };
    if (/^אנשים מברכים:$/.test(w)) return F.man;
    if (/^נשים אומרות:$/.test(w)) return F.woman;
    if (/^בחול:$/.test(w)) return !d.shabbat && !d.yomtov;
    if (/^בשבת וביום טוב:$/.test(w)) return d.shabbat || d.yomtov;
    if (/^בשבת:$/.test(w)) return d.shabbat;
    if (/^ביום טוב:$/.test(w)) return d.yomtov;
    if (/^בכל הימים:$/.test(w)) return true;
    if (/^ויש חותמים:$/.test(w)) return false;
    if (/^במוצאי שבת$/.test(w)) return { next: F.motzash };
    if (/^כשאין כהנים אומר החזן:$/.test(w)) return F.minyan;
    return undefined;
  }
  // A feminine form printed in brackets after a word, as in "מודה [/מודה]", takes its place for a woman.
  // Another reading printed in brackets ("נ״א") is left out.
  const edit = (raw, F) => raw.replace(/\s*\[\s*נ״א:?[^\]]*\]/g, '').replace(/\s*\(\s*או\s+[^)]*\)/g, '').replace(/(\S+)\s*\[\/([^\]]+)\]/g, F.woman ? '$2' : '$1');
  const K = { k: 'K', c: 'minyan' };
  const AMIDA = {
    'תפילת עמידה': {}, 'עמידה': {}, 'אבות': { id: 'avot' }, 'גבורות': { id: 'gevurot' },
    'קדושת השם': { id: 'kedushat-hashem', pick: (n, F, B) => !(F.ten && /^ברוך אתה ה׳,? האל הקדוש/.test(B)) },
    'חונן הדעת': { id: 'daat' }, 'תשובה': { id: 'teshuva' }, 'סליחה': { id: 'slicha' }, 'גאולה': { id: 'geula' }, 'עננו': { id: 'anenu-leader' }, 'רפואה': { id: 'refua' },
    'ברכת השנים': { id: 'shanim' }, 'קיבוץ גלויות': { id: 'galuyot' }, 'משפט': { id: 'mishpat' }, 'ברכת המינים': { id: 'minim' }, 'על הצדיקים': { id: 'tzadikim' },
    'תשכון': { id: 'yerushalayim', t: 'בניין ירושלים', pick: (n, F, B) => !(F.tisha && /^תשכן/.test(B)) }, 'את צמח': { id: 'david' }, 'שומע תפילה': { id: 'shema-kolenu' },
    'עבודה': { id: 'avoda' }, 'הודאה': { id: 'hodaa' }, 'ברכת כהנים': { skip: true }, 'שלום': { id: 'shalom' }, 'יהיו לרצון': { id: 'netzor', t: 'אלוהי נצור' }, 'קדושת היום': { skip: true }
  };
  const day = i => ({ id: 'day-psalm', t: 'שיר של יום', c: 'w' + i });
  const HEADS = Object.assign({
    'השכמת הבוקר': {}, 'מודה אני': { id: 'modeh' }, 'על נטילת ידים': { id: 'netilat' }, 'אדון העולמים': { id: 'adon-haolamim' }, 'אשר יצר': { id: 'asher-yatzar' }, 'אלהי הנשמה': { id: 'neshama' },
    'ברכות השחר': { id: 'hashachar' }, 'ברכות התורה ופרשת התמיד': { id: 'torah-blessings', t: 'ברכות התורה' }, 'לעולם יהא אדם': { id: 'leolam' }, 'ברכות ציצית ותפילין': { id: 'tzitzit-tefillin', split: true, pick: (n, F) => n === 37 || !(F.shabbat || F.yomtov) },
    'זמירות': {}, 'המהולל': { id: 'hamehulal' }, 'ברוך שאמר': { id: 'baruch-sheamar' }, 'מזמור לתודה': { id: 'mizmor-letoda' }, 'יהי כבוד': { id: 'yehi-chevod' }, 'תהלה לדוד': { id: 'ashrei' },
    'פרקי הללויה': { id: 'haleluya', split: true }, 'ויברך דוד': { id: 'vayevarech' }, 'שירת הים': { id: 'shira' }, 'רפאני': { id: 'refaeni' }, 'ישתבח': { id: 'yishtabach' },
    'קריאת שמע וברכותיה': {}, 'חצי קדיש וברכו': Object.assign({ id: 'barchu', t: 'חצי קדיש וברכו' }, K), 'ברכו': Object.assign({ id: 'barchu' }, K),
    'ברכה ראשונה': { id: 'yotzer', t: 'ברכה ראשונה' }, 'ברכה שנייה': { id: 'ahava' }, 'ברכה שניה': { id: 'ahava' }, 'קריאת שמע': { id: 'shema', split: true }, 'ברכה שלישית': { id: 'geula-shema' },
    'ברכת יוצר אור': { id: 'yotzer' }, 'ברכת אהבת עולם': { id: 'ahava' }, 'ברכת אמת ויציב': { id: 'geula-shema' }, 'ברכת המעריב ערבים': { id: 'yotzer' }, 'ברכת אמת ואמונה': { id: 'geula-shema' }, 'ברכת השכיבנו': { id: 'hashkivenu' },
    'תחנונים': {}, 'נפילת אפים': { id: 'nefilat-apayim', c: 'tach' }, 'אבינו מלכנו': { id: 'avinu-malkenu', c: 'ten', special: true, tag: 'עשרת ימי תשובה' },
    'תחנון לשני וחמישי': {}, 'וידוי וי״ג מידות': { id: 'vidui', c: 'tach&monThu' }, 'והוא רחום': { id: 'vehu-rachum', c: 'tach&monThu' },
    'ה׳ אלהי ישראל': { id: 'elohei-yisrael', c: 'tach&monThu', pick: (n, F) => !(n === 236 && !F.w1) && !(n === 239 && !F.w4) }, 'אבינו מלכנו אבינו אתה': { id: 'avinu-ata', c: 'tach' },
    'חצי קדיש': Object.assign({ id: 'half-kaddish' }, K), 'קריאת התורה': {}, 'סדר היום': {}, 'למנצח': { id: 'lamnatzeach' }, 'קדושה דסדרא': { id: 'uva-letzion' }, 'שיר של יום': {},
    'יום ראשון': day(0), 'יום שני': day(1), 'יום שלישי': day(2), 'יום רביעי': day(3), 'יום חמישי': day(4), 'יום ששי': day(5),
    'למועדים': { id: 'moed-psalm', t: 'מזמור היום', special: true, pick: (n, F, B) => n <= 275 ? F.rosh : n <= 277 ? F.chan : n <= 279 ? (F.fastDay || F.purim) : false },
    'לכל יום': { id: 'lechol-yom', t: 'מזמור לכל יום' }, 'קדיש תתקבל': Object.assign({ id: 'titkabal' }, K), 'פטום הקטורת': { id: 'ketoret', c: 'full' }, 'קדיש דעתיד': Object.assign({ id: 'kaddish-deatid' }, K),
    'עלינו לשבח': { id: 'aleinu' }, 'קרבנות': {}, 'פרשת התמיד': { id: 'tamid', c: 'full' }, 'פרשת הקטורת': { id: 'ketoret', c: 'full' }, 'משנת הקטורת': { id: 'ketoret-mishna', c: 'full' },
    'מזמורי תהלים': { id: 'psalms-end' }, 'מזמורים': { id: 'psalms-end' }, 'תוספת בליל ראש חודש': { c: 'rosh' }, 'שער הרחמים': { id: 'shaar-harachamim', c: 'rosh', special: true, tag: 'ליל ראש חודש' },
    'ברכי נפשי': { id: 'barchi-nafshi', c: 'rosh', special: true, tag: 'ליל ראש חודש' }
  }, AMIDA);
  const Y = { heads: HEADS, says, edit };
  const BED = { says, edit, heads: Object.assign({}, HEADS, { 'קריאת שמע שעל המיטה': {}, 'המפיל': { id: 'hamapil' }, 'קריאת שמע': { id: 'shema', split: true, pick: (n, F) => n <= 7 || F.full }, 'יושב בסתר': { id: 'ps-91', c: 'full' }, 'אתה סתר לי': { id: 'ata-seter', c: 'full' },
    'אנא בכח': { id: 'ana-bekoach', c: 'full' }, 'למנצח בנגינות': { id: 'ps-67', c: 'full' }, 'ויסע ויבוא ויט': { id: 'vayisa', c: 'full' }, 'ברכת כהנים': { id: 'birkat-kohanim', c: 'full' }, 'בשלום יחדיו': { id: 'beshalom' } }) };
  const MEAL = { says, edit, heads: { 'ברכת המזון – נוסח תימני–בלדי': { id: 'birkat', t: 'ברכת המזון', pick: (n, F) => n !== 8 || F.yaale } } };
  const S_ = (ch, a, b) => ['S', '', '', [ch, a, b], '', Y];
  const reading = ['F', '', '', (S, F) => { if (F.minyan && F.reading) L.reading(S, F); }];
  function shacharit(S, F) {
    if (F.woman && F.brief && F.alone) return [S_(2, 79, 85), S_(2, 88, 156)];
    const hallel = F.hallel ? [G('hallel-missing', 'הלל', 'היום אומרים אחרי העמידה ' + (F.whole ? 'הלל שלם' : 'הלל בדילוג') + '. ההלל בנוסח תימן בלדי עוד לא בסידור שכאן. אומרים אותו מהתכלאל.')] : [];
    const musaf = F.rosh || F.chol ? [G('musaf-missing', 'מוסף', 'היום מתפללים מוסף. המוסף בנוסח תימן בלדי עוד לא בסידור שכאן. מתפללים אותו מהתכלאל.')] : [];
    return [S_(2, 30, 35), S_(2, 40, 156), ...hallel, S_(2, 157, 248), reading, S_(2, 250, 305), ...musaf, S_(2, 306, 315)];
  }
  const mincha = () => [S_(5, 1, 165)];
  const arvit = () => [S_(6, 2, 109)];

  const singles = {
    morning: ['ברכות השחר', () => [S_(2, 2, 29)]],
    prep: ['טלית ותפילין', (S, F) => F.woman ? [G('women', 'טלית ותפילין', 'נשים פטורות מטלית ומתפילין. ממשיכים לברכות השחר ולתפילה.')] : [S_(2, 36, 39)]],
    shema: ['קריאת שמע', () => [S_(2, 79, 85)]],
    asher: ['אשר יצר', () => [S_(2, 11, 12)]],
    bed: ['קריאת שמע שעל המיטה', () => [['S', '', '', [8, 1, 38], '', BED]]],
    birkat: ['ברכת המזון', () => [['S', '', '', [10, 1, 11], '', MEAL]]],
    levana: ['ברכת הלבנה', () => [P('tana', 'תנא דבי רבי ישמעאל', '12:1'), P('levana', 'ברכת הלבנה', '12:2'), P('siman-tov', 'סימן טוב', '12:3', '', { tag: 'שלוש פעמים' }), P('david', 'דוד מלך ישראל', '12:4-5'),
      P('ps-121', 'שיר למעלות', '12:6'), P('ps-150', 'הללו אל בקודשו', '12:7'), P('kol-dodi', 'קול דודי', '12:8-9'), KD('kaddish', 'קדיש', '12:10-13', 'minyan'), P('shalom-aleichem', 'שלום עליכם', '12:14', '', { tag: 'אומרים זה לזה, שלוש פעמים' })]],
    chanukah: ['נרות חנוכה', S => [P('lehadlik', 'להדליק נר חנוכה', '13:3'), P('sheasa', 'שעשה ניסים', '13:4'), (!S.d.chanukah || S.d.chanukah === 1) && P('shehecheyanu', 'שהחיינו', '13:5', '', { tag: 'בלילה הראשון' }),
      P('hanerot', 'הנרות הללו', '13:7'), P('ps-30', 'מזמור שיר חנוכת הבית', '13:8', 'full', { tag: 'יש מוסיפים' })].filter(Boolean)],
    megilla: ['ברכות המגילה', () => [P('opening', 'פתיחה', '14:3', 'full'), P('megilla', 'על מקרא מגילה', '14:5'), P('sheasa', 'שעשה ניסים', '14:6'), P('shehecheyanu', 'שהחיינו', '14:7', '', { tag: 'בלילה' }),
      P('after', 'אחרי הקריאה', '14:8'), P('arur', 'ארור המן', '14:10', '', { cut: { paren: 'plain' } }), P('ps-124', 'שיר המעלות לדוד', '14:11', 'full')]]
  };
  const R = L.RITES.yemen = {
    name: NAME, pack: 'yemen', services: { shacharit, mincha, arvit }, singles, Y,
    cannot(key, d) {
      const svc = /^(shacharit|mincha|arvit|musaf)$/.test(key);
      if (svc && ['roshHashana', 'kippur'].includes(d.festival)) return 'את תפילות ראש השנה ויום הכיפורים מתפללים מהמחזור. הן עוד לא נמצאות כאן.';
      if (svc && (d.shabbat || d.yomtov)) return 'שבת וחג בנוסח תימן בלדי עוד לא בסידור. הסידור שכאן הוא של ימות החול.';
      if (key === 'musaf') return d.rosh || d.chol ? 'מוסף בנוסח תימן בלדי עוד לא בסידור.' : 'ביום הזה אין תפילת מוסף.';
      if (key === 'birkat' && (d.shabbat || d.yomtov)) return 'ברכת המזון של שבת וחג בנוסח תימן בלדי עוד לא בסידור.';
      return '';
    },
    absent: () => 'הסדר הזה עוד לא נמצא בסידור נוסח תימן בלדי שכאן.'
  };
  void R;
})();
