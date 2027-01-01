/* OR.engine 7/9 · singles
 * Every prayer that stands on its own: the morning blessings, the table, the home, the night,
 * and the days that have a mitzvah of their own. Words come from the siddur of the chosen rite.
 * A mitzvah blessing that this siddur did not print is joined from its own opening formula and the
 * wording of the Shulchan Aruch, and says so. Anything longer that is missing is only pointed to. */
(() => {
  'use strict';
  const E = globalThis.OR.engine, _ = E._, T = _.text, { pick, range, day, twice, hallel, shema } = _.shared;
  const L = n => E.num(n), thrice = s => [s, s, s].join('\n');
  const holy = d => d.shabbat || d.yomtov;
  const next = (d, n) => day(E.add(d.iso, n == null ? 1 : n));
  // An option of the reader: from ctx.opts or from ctx.meal.
  const on = (S, k) => !!S.opts[k] || S.meal.has(k);

  const opening = S => S.r(pick(S, '2:3', '2:1', '6:1'), { upto: 'העולם' });
  /* A text that the user's siddur lacks is taken, with its points, from the Sefard siddur only where a test proves that its words are
     the words of the Talmud or of the Shulchan Aruch (tests/engine/same.test.cjs). [row in sf, the source, opening words that the source does not spell out] */
  const SAME = {
    lulav: ['131:5', 'sa1/651/5', 10], bedika: ['149:7', 'sa1/432/1', 6], eruv: ['86:3', 'sa1/527/12', 10], mezuza: ['81:3', 'sa2/288/1', 6], candles: ['87:3', 'sa1/263/5', 10]
  };
  const same = (S, id, t, name, o) => S.add(id, t, S.r('sf/' + SAME[name][0]), { ...o, ref: 'book/' + SAME[name][1], tag: (o && o.tag ? o.tag + ' · ' : '') + 'הנוסח שווה בכל העדות' });
  /* Words of the Shulchan Aruch, quoted as they stand in the book. The test checks every quote against the book. */
  const QUOTE = {
    bitul: ['sa1/434/2', 'כל חמירא דאיתיה ברשותי דלא חזיתיה ודלא ביערתיה ליבטיל וליהוי כעפרא דארעא'],
    eruv: ['sa1/527/12', 'בדין יהא שרי לן לאפויי ולבשולי ולאטמוני ולאדלוקי שרגא ולמעבד כל צרכנא'],
    chatzerot: ['sa1/366/15', 'בהדין עירובא יהא שרי לן לאפוקי ולעיולי מן הבתים לחצר ומן החצר לבתים ומבית לבית לכל הבתים שבחצר']
  };
  const quote = (S, id, t, name, more) => S.guide(id, t, 'לשון השולחן ערוך: ״' + QUOTE[name][1] + '״.' + (more ? ' ' + more : ''), 'book/' + QUOTE[name][0]);
  const MACHZOR = { tag: 'מתוך מחזור אשכנז' };
  // An order that the bundled Ashkenaz siddur lacks, from the Ashkenaz page of Hebrew Wikisource (pack ws_ash). Never from another rite.
  const WIKI = 'ויקיטקסט';
  // A page printed with headings (zemirot, tikkun chatzot): every heading opens a block. Words without points are remarks of the page;
  // WSAYS tells a remark from a condition, and a remark it does not know stops the build.
  const WBOOK = /^(תהלים|משלי|בראשית|שמות|ויקרא|במדבר|דברים|ישעיהו|ירמיהו|איכה|דניאל|משנה)( |$)/;
  const WSAYS = (w, F, S) => {
    const d = S.d;
    w = w.replace(/[()]/g, '').replace(/\s+/g, ' ').trim();
    if (!w || WBOOK.test(w) || /^[א-ת]{1,2}$/.test(w) || /^(סימן:|מחבר:|מיוחס |בית זה אינו)/.test(w) || /^(לבן|לבת|בלחש|עוד|יום|אמן|לזכר|לנקבה):?$/.test(w) || /^״.*״$/.test(w)) return 'note';
    if (/^(נוטלים ידים, ומברכים:|כשנוטל מים אחרונים אומר:|אהרן; נשמה|פותחין הארון|סוגרין הארון)$/.test(w) || /מדלגים על המילה ״ששת״\.$/.test(w)) return 'note';
    if (/^בשבת חול המועד סוכות:$/.test(w)) return d.shabbat && d.festival === 'sukkot';
    if (/^בחול המועד סוכות$/.test(w)) return d.festival === 'sukkot';
    if (/^יש פותחים:$/.test(w)) return 'note';
    if (/^יש מוסיפים כאן( או בסוף הסדר)?:$/.test(w)) return { next: F.full };
    if (/אין אומרים ״למנצח יענך…״$/.test(w)) return F.tach;
    if (/מדלגים על (המזמור הבא|הפסוק הראשון)\.$/.test(w)) return { next: F.tach };
    if ((w.split(' ').length >= 8 && !/:$/.test(w)) || w.split(' ').length >= 14) return 'note';
    return undefined;
  };
  const WPACK = S => S.a ? 'ws_ash' : S.s ? 'ws_sf' : '';
  const wsec = (S, ch, a, b, heads, prefix) => { const L = _.linear; L.sections(S, L.flags(S, 'shacharit'), [ch, a, b, WPACK(S)], { heads: heads || {}, says: WSAYS, tag: WIKI, prefix: prefix || 'part', edit: x => x.replace(/\s*\[\s*נ״א:?[^\]]*\]/g, '').replace(/\s*\(\s*נ״א:?[^)]*\)/g, '') }); };
  const SKIP = { skip: true };
  const wiki = (S, id, t, spec, o) => S.add(id, t, S.r('ws_ash/' + spec, o && o.cut), { special: !!(o && o.special), tag: (o && o.tag ? o.tag + ' · ' : '') + WIKI });
  const ALIVE = { edot: '55:21', ash: '416:3', sf: '69:3' };
  const alive = (S, id, tag) => S.add(id || 'shehecheyanu', 'שהחיינו', S.r(ALIVE[S.rite]), tag ? { tag } : null);
  const noBless = S => S.guide('women', 'הברכה במנהג הבית', 'במנהג זה נשים מקיימות את המצווה בלי לברך עליה. יש קהילות שנוהגות אחרת.', 'book/sa1/589/6');
  // A line printed in the siddur beside the prayer, shown as it is, outside the words of the prayer.
  const print = (S, id, t, spec, o) => { const [[, text, ref]] = S.raw(spec); return S.guide(id, t, T.cut(text, o).replace(/\n/g, ' '), ref, { tag: 'מהסידור' }); };
  const wine = S => S.r(pick(S, '48:11', '214:6', '100:7'));

  /* ---------- Morning ---------- */
  function morning(S) {
    const { d, r, add, f, full, e, a } = S, all = !(d.tisha || d.festival === 'kippur');
    add('modeh', 'מודה אני', r(pick(S, '1:4', '1:1', '1:2'), e ? (f ? { after: 'האשה אומרת:' } : { drop: 'האשה אומרת:…מודה' }) : f ? { edit: s => s.replace(/^מוֹדֶה/, 'מוֹדָה') } : null));
    add('netilat', 'נטילת ידיים', r(pick(S, '2:3', '2:1', '6:1')), { tag: 'אחרי שינת הלילה' });
    add('asher-yatzar', 'אשר יצר', r(pick(S, '2:5', '3:1', '6:2')));
    const soul = s => s.replace(/מוֹדֶה \(האשה אומרת (מוֹדָה)\)/, f ? '$1' : 'מוֹדֶה').replace(/מוֹדֶה(?= אֲנִי)/, f ? 'מוֹדָה' : 'מוֹדֶה');
    add('neshama', 'אלוהי נשמה', r(pick(S, '2:7', '4:1', '6:3'), { edit: soul }));
    const torah = () => {
      add('birkat-torah', 'ברכות התורה', r(pick(S, '3:2-4', '6:1-3', '7:1-3')));
      add('kohanim', 'פסוקי ברכת כוהנים', r(pick(S, '3:5', '7:1', '7:4-6')));
      if (!e) add('elu-devarim', 'אלו דברים', r(a ? '7:3' : '7:7'));
    };
    if (!e) torah();
    if (e) {
      const own = spec => f ? r(spec, { drop: spec === '2:20' ? 'גוי: האשה אומרת:' : 'עבד: האשה אומרת:' }).replace(/[:.]?$/, ':') : r(spec, { before: 'האשה אומרת' });
      add('hashachar', 'ברכות השחר', [r('2:8-15'), all && r('2:17'), r('2:18,19'), own('2:20'), own('2:21'), r(f ? '2:25' : '2:23')], f ? { tag: '״שעשני כרצונו״ בלי שם ומלכות' } : null);
    } else if (a) add('hashachar', 'ברכות השחר', [r('13:1-3'), f ? r('13:5', { from: 'ברוך אתה', upto: 'כרצונו', edit: s => s.replace(/[()]/g, '') }) + ':' : r('13:4'), r('13:6-10'), all && r('13:11'), r('13:12-15')]);
    else add('hashachar', 'ברכות השחר', [r('7:8-10'), r(f ? '7:13' : '7:11'), r('7:14-19'), all && r('7:21'), r('7:22-24')]);
    if (!all) S.guide('no-shoes', 'שעשה לי כל צרכי', 'היום יש שלא מברכים ״שעשה לי כל צרכי״, מפני שלא נועלים נעלי עור.', e ? 'book/edot/2/16' : S.s ? 'book/sf/7/20' : undefined, { special: true });
    add('hamaavir', 'המעביר שינה', r(pick(S, '2:26', '13:16-17', '7:25')));
    add('yehi-ratzon', 'יהי רצון שתצילני', r(pick(S, '2:27', '13:18', '7:26')));
    if (e) torah();
  }

  function prep(S) {
    const { d, r, add, f, full, e, a } = S, none = d.shabbat || d.yomtov;
    if (f) { S.guide('women', 'טלית ותפילין', 'נשים פטורות מטלית ומתפילין. ממשיכים לברכות השחר ולתפילה.', 'book/sa1/38/3'); return; }
    if (d.tisha) S.guide('tisha', 'טלית ותפילין בתשעה באב', 'ברוב הקהילות מניחים היום טלית ותפילין במנחה ולא בשחרית. יש קהילות שמניחות גם בשחרית.', 'book/sa1/555/1', { special: true });
    if (!e) add('tzitzit', 'טלית קטן', r(a ? '5:1' : '1:6'), { tag: 'למי שלא לובש טלית גדול' });
    if (full && !e) add('barchi', 'לפני העטיפה', r(a ? '8:1' : '2:2'));
    add('tallit', 'טלית', r(pick(S, '8:3', '8:4', '2:4')), { tag: 'לנוהגים בטלית' });
    if (!e) add('ma-yakar', 'מה יקר חסדך', r(a ? '8:5' : '2:6'));
    if (none) { S.guide('no-tefillin', 'בלי תפילין', 'בשבת וביום טוב לא מניחים תפילין.', 'book/sa1/31/1', { special: true }); return; }
    if (d.chol) S.guide('chol', 'תפילין בחול המועד', 'במנהג ארץ ישראל לא מניחים תפילין בחול המועד. יש קהילות שמניחות בלי ברכה. נוהגים כמנהג הבית.', 'book/sa1/31/2', { special: true });
    add('tefillin-arm', 'תפילין של יד', r(pick(S, '9:3', '9:3', '3:3'), e ? { before: 'אם הפסיק' } : null));
    if (e) {
      add('tefillin-head', 'תפילין של ראש', r('9:3', { after: 'של ראש (בא״ח וירא ו׳)' }), { tag: 'רק מי שהפסיק בדיבור בין של יד לשל ראש' });
      add('verartich', 'וארשתיך לי', r('9:4', { from: '~וארשתיך לי לעולם' }), { tag: 'בכריכה על האצבע' });
    } else {
      add('tefillin-head', 'תפילין של ראש', [r(a ? '9:5' : '3:5'), r(a ? '9:7' : '3:7')]);
      if (full) add('umechochmatcha', 'ומחוכמתך', r(a ? '9:8' : '3:9'));
      add('verartich', 'וארשתיך לי', r(a ? '9:10' : '3:11'), { tag: 'בכריכה על האצבע' });
    }
    if (full) add('kadesh', 'פרשיות התפילין', [r(pick(S, '9:5', '9:12', '3:13'), e ? { from: 'וידבר ה׳' } : null), r(pick(S, '9:6', '9:13', '3:14'))]);
  }

  /* The shema by itself. */
  function onlyShema(S) {
    if (S.f) S.guide('women', 'קריאת שמע', 'נשים פטורות מקריאת שמע בזמנה. ראוי לומר את הפסוק הראשון ולקבל עול מלכות שמיים.', 'book/sa1/70/1');
    shema(S, { holy: false, service: S.opts.night ? 'arvit' : 'shacharit', V: null, pub() {} });
  }
  function onlyHallel(S) {
    if (!S.d.hallel) { S.guide('none', 'היום אין הלל', 'הלל נאמר בראש חודש, בחגים ובחנוכה.', 'book/sa1/422/2'); return { notice: 'היום לא אומרים הלל.' }; }
    hallel(S, { V: null });
  }

  /* ---------- The omer ---------- */
  function omer(S) {
    const { d, r, add, full, e, a } = S, n = d.omer;
    if (!n) { S.guide('none', 'היום אין ספירה', 'סופרים את העומר מליל שני של פסח ועד ערב שבועות.', 'book/sa1/489/1'); return { notice: 'היום לא סופרים את העומר.' }; }
    const silent = on(S, 'day') || on(S, 'missed') || S.woman;
    if (S.woman) noBless(S);
    else if (silent) S.guide('no-blessing', 'סופרים בלי ברכה', on(S, 'missed') ? 'מי ששכח יום אחד ממשיך לספור בלי ברכה.' : 'מי ששכח בלילה סופר ביום בלי ברכה.', on(S, 'missed') ? 'book/sa1/489/8' : 'book/sa1/489/7');
    else {
      S.guide('when', 'מתי סופרים', 'סופרים בעמידה אחרי צאת הכוכבים. לפני הספירה נזהרים שלא לומר את מספר היום.', 'book/sa1/489/1');
      add('omer-blessing', 'ברכת הספירה', e ? r('35:4', { before: '~היום' }) : r(a ? '167:5' : '41:4'));
    }
    const count = e ? r('35:4', { from: '~היום' }) + ' ' + r('35:' + (3 * n + 3)) : r(a ? '167:' + (5 + n) : '41:' + (4 + n), { from: 'היום', upto: a ? 'בעמר' : 'לעמר' }) + ':';
    add('omer-count', 'מניין היום', count, { special: true, tag: 'יום ' + L(n) + ' לעומר' });
    add('omer-harachaman', 'הרחמן', r(pick(S, '35:152', '167:55', '41:54')));
    if (!full) return { options: OMER };
    add('ps-67', 'למנצח בנגינות', r(pick(S, '35:153', '167:56', '41:55')));
    add('ana-bekoach', 'אנא בכוח', r(pick(S, '35:154-161', '167:57-64', '41:56-63')));
    if (!e) add('omer-prayer', 'ריבונו של עולם', r(a ? '167:65' : '41:64,65'), { names: true });
    return { options: OMER };
  }
  const OMER = [{ k: 'day', t: 'סופרים ביום' }, { k: 'missed', t: 'שכחתי יום אחד' }];

  /* ---------- Food ---------- */
  const hands = S => S.r(pick(S, '50:5', '435:1', '60:4'), S.a ? { from: 'ברוך אתה' } : null), bread = S => S.r(pick(S, '50:8', '435:2', '60:6'), S.a ? { from: 'ברוך אתה' } : null);
  const FIRST = { gefen: ['הגפן', '55:5', '435:4', '63:3'], mezonot: ['מזונות', '55:3', '435:3', '63:5'], etz: ['העץ', '55:7', '435:5', '65:3'], adama: ['האדמה', '55:9', '435:6', '66:3'], shehakol: ['שהכול', '55:11', '435:7', '67:3'] };
  const soul = S => S.r(pick(S, '55:13', '437:5', '68:3'));
  function food(S) {
    const { r, add } = S;
    add('netilat', 'נטילת ידיים', hands(S), { tag: 'לפני לחם' });
    add('hamotzi', 'המוציא', bread(S), { tag: 'על לחם' });
    const say = { gefen: 'על יין ומיץ ענבים', mezonot: 'על תבשיל ומאפה דגן', etz: 'על פירות העץ', adama: 'על ירקות ופירות האדמה', shehakol: 'על כל השאר' };
    for (const k in FIRST) add(k, FIRST[k][0], r(pick(S, ...FIRST[k].slice(1)), S.a ? { from: 'ברוך אתה' } : null), { tag: say[k] });
    add('nefashot', 'בורא נפשות', soul(S), { tag: 'אחרי האוכל' });
    S.guide('after', 'אחרי האוכל', 'אחרי לחם אומרים ברכת המזון. אחרי מיני דגן, יין ופירות של שבעת המינים אומרים ברכה מעין שלוש.', 'book/sa1/208/12');
    alive(S, 'shehecheyanu', 'על פרי חדש');
  }
  const asher = S => { S.add('asher-yatzar', 'אשר יצר', S.r(pick(S, '2:5', '3:1', '6:2'))); };
  const nefashot = S => { S.add('nefashot', 'בורא נפשות', soul(S)); };

  /* Birkat hamazon. meal / opts: guest, zimun, zimun10, brit, motzash, purim. */
  function birkat(S) {
    const { d, r, add, now, full, e, a } = S, ten = on(S, 'zimun10') || on(S, 'ten'), three = ten || on(S, 'zimun');
    const c = e ? '53:' : a ? '434:' : '61:', x = (p, q, s) => c + (e ? p : a ? q : s), rest = holy(d) || d.rosh || d.chol;
    const mem = d.rosh ? 'rosh' : d.festival;
    if (e) add('before', 'לפני הברכה', [r('53:3'), r('53:4')]);
    else add('before', rest ? 'שיר המעלות' : 'על נהרות בבל', r(a ? (rest ? '434:4' : '434:2') : rest ? '61:4' : '61:2'));
    if (three) {
      const st = { st: { ten10: ten, sukkah: d.festival === 'sukkot' } }, W = 'המזמן', Y = 'המסובים', z = e ? [[W, '53:7'], [Y, '53:9'], [W, '53:11'], [Y, '53:13'], [W, '53:15']] : (a ? [7, 9, 11, 13, 15, 19] : [9, 11, 13, 15, 17, 19]).map((n, i) => [i % 2 ? Y : W, c + n]);
      S.pub('zimun', 'זימון', z.map(([role, spec]) => ({ role, text: r(spec, st), ref: 'book/' + S.rite + '/' + spec.replace(':', '/') })), { tag: ten ? 'עשרה ויותר' : 'שלושה ויותר' });
    }
    add('hazan', 'הזן את הכול', r(x(16, 22, 37)));
    const miracle = d.chanukah || d.purim || on(S, 'purim');
    if (miracle) {
      add('haaretz', 'נודה לך', r(x(17, 24, 39)));
      add('al-hanisim', 'על הניסים', now(r(x(19, 26, 41)) + '\n' + r(d.chanukah ? x(20, 28, 43) : x(21, 30, 45))), { tag: d.chanukah ? 'חנוכה' : 'פורים' });
      add('haaretz-end', 'על הארץ', r(x(22, 31, 46)));
    } else add('haaretz', 'על הארץ', [r(x(17, 24, 39)), r(x(22, 31, 46))]);
    add('yerushalayim', 'בונה ירושלים', r(x(23, 33, 48)));
    if (d.shabbat) add('retze', 'רצה', now(r(x(25, 35, 50))), { tag: 'שבת' });
    if (mem) {
      const row = e ? { rosh: 28, pesach: 29, shavuot: 30, roshHashana: 31, sukkot: 32, atzeret: 33 }[mem] : { rosh: 0, pesach: 1, shavuot: 2, sukkot: 3, atzeret: 4, roshHashana: 5, kippur: 6 }[mem] + (a ? 38 : 53);
      const bare = s => s.replace(/[\s:.,]+$/, '');
      if (!row || Number.isNaN(row)) S.missing('yaale', 'יעלה ויבוא של יום הכיפורים');
      else add('yaale', 'יעלה ויבוא', now(bare(r(x(27, 37, 52))) + ' ' + bare(r(c + row, e && d.chol ? { drop: 'טוב' } : null)) + (!e && mem === 'shavuot' ? ' הַזֶּה' : '') + (e ? ', ' : ': ') + r(x(34, 45, 60))), { tag: d.rosh ? 'ראש חודש' : d.events[0] });
    }
    add('yerushalayim-end', 'ובנה ירושלים', r(x(35, 47, 62), e ? { before: 'ואומר בלחש' } : null) + (e ? ' ' + r('53:35', { from: '~אמן' }) : ''));
    if (full && (d.shabbat || mem)) forgot(S, x, c);
    add('hatov', 'הטוב והמטיב', r(x(42, 49, 64), e ? { paren: 'plain', before: 'יענו אמן' } : null));
    add('harachaman', 'הרחמן', r(e ? '53:43' : a ? '434:50-56' : '61:65-71'));
    if (!e) {
      if (on(S, 'guest')) add('harachaman-host', 'ברכת האורח', a ? [r('434:58', { edit: parents(S) }), r('434:63')] : r('61:78'), { tag: 'לבעלי הבית' });
      else add('harachaman-host', 'הרחמן הוא יברך', r(a ? '434:60' : '61:75', { edit: own(S) }), { tag: 'מי שאוכל על שולחנו' });
      add('harachaman-all', 'אותנו ואת כל אשר לנו', r(a ? '434:61' : '61:76'));
      add('bamarom', 'במרום', r(a ? '434:64' : '61:79'));
    }
    const extra = [];
    if (d.shabbat) extra.push(x(45, 66, 81));
    if (d.rosh) extra.push(x(47, 68, 83));
    if (d.festival === 'roshHashana') extra.push(x(49, 72, 87));
    if (d.festival === 'sukkot') extra.push(x(51, 74, 89));
    if (e && d.chol) extra.push('53:53');
    if (d.yomtov && d.festival !== 'kippur') extra.push(x(55, 70, 85));
    if (extra.length) add('harachaman-day', 'הרחמן של היום', now(extra.map(s => r(s)).join('\n')));
    if (e) {
      add('harachaman-torah', 'הרחמן הוא ייטע', r('53:56'));
      if (on(S, 'guest')) add('harachaman-host', 'ברכת האורח', r('53:57', { upto: 'אמן כן יהי רצון' }), { tag: 'לבעלי הבית' });
    }
    // Migdol: Edot on every day with musaf and at the listed meals, the others on Shabbat and holy days.
    const tower = e ? rest || on(S, 'motzash') || d.purim || on(S, 'purim') || on(S, 'brit') : rest;
    const word = s => s.replace(/מַגְדִּיל \([^)]*?(מִגְדּוֹל)[^)]*\)/, tower ? '$1' : 'מַגְדִּיל').replace(/מַגְדִּיל יְשׁוּעוֹת מַלְכּוֹ \([^)]*?(מִגְדּוֹל)[^)]*\)/, (tower ? '$1' : 'מַגְדִּיל') + ' יְשׁוּעוֹת מַלְכּוֹ');
    if (e) add('migdol', 'סיום', [r('53:58'), r('53:59', { edit: word })]);
    else add('migdol', 'סיום', [r(a ? '434:75' : '61:90', { edit: word }), r(a ? '434:76' : '61:91')]);
    return { options: [{ k: 'zimun', t: 'זימון בשלושה' }, ...(S.f ? [] : [{ k: 'zimun10', t: 'זימון בעשרה' }]), { k: 'guest', t: 'אורחים' }, ...(e && d.weekday === 0 ? [{ k: 'motzash', t: 'סעודה רביעית' }] : []), ...(e ? [{ k: 'brit', t: 'סעודת ברית' }] : [])] };
  }
  const own = S => s => s.replace(/\(וְאֶת אִשְׁתִּי\/בַּעְלִי וְאֶת זַרְעִי\)/, S.f ? 'וְאֶת בַּעְלִי וְאֶת זַרְעִי' : 'וְאֶת אִשְׁתִּי וְאֶת זַרְעִי').replace(/\(וְאֶת אִשְׁתִּי\/בַעְלִי וְאֶת זַרְעִי\)/, S.f ? 'וְאֶת בַּעְלִי וְאֶת זַרְעִי' : 'וְאֶת אִשְׁתִּי וְאֶת זַרְעִי');
  // The words "my father, my teacher" are for a child at the table of the parents.
  const parents = () => s => s.replace(/\([^)]*מוֹרִי[^)]*\)\s*/, '').replace(/\([^)]*מוֹרָתִי[^)]*\)\s*/, '');

  /* Whoever left out Retze or Yaale Veyavo and remembered before "Hatov vehametiv". */
  function forgot(S, x, c) {
    const { d, r, e, a } = S, flat = s => s.replace(/\n/g, ' ');
    const feast = { pesach: 'חַג הַמַּצּוֹת', shavuot: 'חַג הַשָּׁבוּעוֹת', sukkot: 'חַג הַסֻּכּוֹת' }[d.festival];
    let text = '';
    if (e) {
      const named = d.shabbat || (d.day === 15 && ['pesach', 'sukkot'].includes(d.festival)), sat = d.shabbat, mem = d.rosh ? 'rosh' : d.festival;
      const head = named ? r('53:37', { paren: 'plain' }) : r('53:37', { paren: 'drop' });
      const mid = mem === 'rosh' ? r('53:39', { edit: s => s.replace(/\(וְ\)/, sat ? 'וְ' : '') }) : mem === 'roshHashana' ? r('53:40', { edit: s => s.replace(/\(וְ\)/, sat ? 'וְ' : '') }) : mem && mem !== 'kippur' ? r('53:41', { before: 'ברוך', edit: s => s.replace(/\(וְ\)/, sat ? 'וְ' : ''), upto: undefined }) : '';
      if (mem === 'kippur') return;
      const names = ['חַג הַמַּצּוֹת הַזֶּה', 'חַג הַשָּׁבוּעוֹת הַזֶּה', 'חַג הַסֻּכּוֹת הַזֶּה', 'שְׁמִינִי חַג עֲצֶרֶת הַזֶּה'], i = ['pesach', 'shavuot', 'sukkot', 'atzeret'].indexOf(mem);
      let middle = mid;
      if (i >= 0) names.forEach((w, j) => { middle = middle.replace('(' + w + ')', j === i ? w : ''); });
      middle = T.tidy(middle.replace(/[():]/g, ''));
      const seal = named ? ' בָּרוּךְ אַתָּה ה׳, מְקַדֵּשׁ ' + (sat ? 'הַשַּׁבָּת' + (mem ? ' וְ' : '') : '') + (mem === 'rosh' ? 'יִשְׂרָאֵל וְרָאשֵׁי חֳדָשִׁים' : mem === 'roshHashana' ? 'יִשְׂרָאֵל וְיוֹם הַזִּכָּרוֹן' : mem ? 'יִשְׂרָאֵל וְהַזְּמַנִּים' : '') + '.' : '';
      text = head + ' ' + (sat ? r('53:38') + (mem ? ' ' : '') : '') + middle + (named ? '.' + seal : '.');
    } else {
      const s = a ? { sat: '434:79', rosh: '434:81', yt: '434:83', satyt: '434:85', rh: '434:87', satrh: '434:89' } : { sat: '61:94', rosh: '61:96', satrosh: '61:98', yt: '61:100', satyt: '61:102', rh: '61:104', satrh: '61:106' };
      const k = d.festival === 'kippur' ? '' : d.festival === 'roshHashana' ? (d.shabbat ? 'satrh' : 'rh') : d.yomtov ? (d.shabbat ? 'satyt' : 'yt') : d.shabbat && (d.rosh && !a) ? 'satrosh' : d.shabbat ? 'sat' : d.rosh || d.chol ? 'rosh' : '';
      if (!k || (d.chol && !d.shabbat)) { S.clear(); return; }
      text = r(s[k], { edit: q => q.replace(/חַג \([^)]*\)/, feast || 'שְׁמִינִי עֲצֶרֶת הַחַג') });
    }
    S.clear();
    S.guide('forgot', 'מי ששכח ״' + (d.shabbat ? 'רצה' : 'יעלה ויבוא') + '״', 'מי שנזכר אחרי ״בונה ירושלים״ ולפני שהתחיל ״הטוב והמטיב״ אומר: ' + flat(text) + ' מי שכבר התחיל שואל רב מה עושים.', c ? 'book/sa1/188/' + (d.shabbat || d.yomtov ? 6 : 7) : '', { special: true, tag: 'רק למי ששכח' });
    void x;
  }

  /* The blessing after grain, wine and the fruits of the Land. meal: grain, wine, fruit, with IL for produce of Israel. */
  function mein(S) {
    const { d, r, add, now, e, a } = S, kinds = ['grain', 'wine', 'fruit'].filter(k => on(S, k) || on(S, k + 'IL'));
    if (!kinds.length) {
      S.guide('choose', 'על מה מברכים?', 'בוחרים למעלה מה אכלנו או שתינו, והנוסח נבנה לבד. אפשר לבחור כמה דברים יחד.', 'book/sa1/208/12');
      return { options: MEIN };
    }
    const il = k => on(S, k + 'IL') || on(S, 'il'), has = k => kinds.includes(k), join = l => l.filter(Boolean).join(' ');
    const bare = s => s.replace(/[\s:.,]+$/, ''), and = (s, i) => i ? (/^וְ/.test(s) ? s : 'וְ' + s) : s.replace(/^וְ/, '');
    const words = e ? { grain: '54:3', wine: '54:4', fruit: '54:5' } : a ? { grain: '436:2', wine: '436:3', fruit: '436:4' } : { grain: '64:6', wine: '64:4', fruit: '64:5' };
    // A row opens with its own instruction, up to "יאמר", a dash or a colon. Only that is cut: cutting at a later "על ה" once dropped "על המחיה".
    const own = x => x.replace(/^[^]*?(?:יאמר|—|:(?=\s*\S))\s*/, '');
    const first = kinds.map((k, i) => { const x = own(S.raw(words[k])[0][1]).replace(/\(וְ\)/g, ''); S.clear(); return and(bare(T.say(x, S.st, [])), i); });
    const head = bare(r(e ? '54:2' : a ? '436:1' : '64:3')), body = r(e ? '54:6' : a ? '436:5' : '64:8', a ? { upto: '~ובטהרה', paren: 'drop' } : { paren: 'drop' });
    add('mein', 'ברכה מעין שלוש', head + ' ' + first.join(' ') + ' ' + body.replace(/[:.]?$/, a ? '.' : ':'));
    const mem = [];
    const feast = { pesach: 0, shavuot: 1, sukkot: 2, atzeret: 3 }[d.festival];
    if (e) {
      if (d.shabbat) mem.push(r('54:7'));
      if (d.rosh) mem.push(r('54:8'));
      if (d.festival === 'roshHashana') mem.push(r('54:9'));
      if (feast != null) mem.push(r('54:' + (10 + feast), d.chol ? { drop: 'טוב' } : null));
    } else if (a) {
      if (d.shabbat) mem.push(r('436:5', { from: 'ורצה והחליצנו', upto: 'השבת הזה' }));
      if (d.rosh) mem.push(r('436:5', { from: 'וזכרנו לטובה ביום ראש', upto: 'ראש החדש הזה' }));
      if (d.festival === 'roshHashana') mem.push(r('436:5', { from: 'וזכרנו לטובה ביום הזכרון', upto: 'הזכרון הזה' }));
      if (feast != null) mem.push(r('436:5', { from: 'ושמחנו ביום', upto: 'ושמחנו ביום' }) + ' ' + r('436:5', { from: ['חג המצות הזה', 'חג השבועות הזה', 'חג הסכות הזה', 'שמיני עצרת'][feast], upto: ['חג המצות הזה', 'חג השבועות הזה', 'חג הסכות הזה', 'החג הזה'][feast] }));
    } else {
      if (d.shabbat) mem.push(r('64:9'));
      if (d.rosh) mem.push(r('64:10'));
      if (d.festival === 'roshHashana') mem.push(r('64:11'));
      if (feast != null) mem.push(r('64:12', { edit: s => s.replace(/חַג \(פלוני\)/, ['חַג הַמַּצּוֹת', 'חַג הַשָּׁבוּעוֹת', 'חַג הַסֻּכּוֹת', 'שְׁמִינִי עֲצֶרֶת הַחַג'][feast]) }));
    }
    if (mem.length) add('mein-day', 'תוספת היום', now(mem.map(m => m.replace(/[:.,]?$/, '.')).join('\n')), { tag: d.events[0] || 'שבת' });
    // The end: for each kind, with the wording of the Land where the produce grew there.
    let close;
    if (e) {
      const cut = (spec, k) => { const s = r(spec, { edit: q => q.replace(/(?:של )?ארץ ישראל/g, '|') }), x = S.raw(spec)[0][1], i = x.indexOf('של ארץ ישראל'); void s; return bare(T.say(il(k) ? x.slice(i + 'של ארץ ישראל'.length) : x.slice(0, i), S.st, [])); };
      const a1 = { grain: '54:15', wine: '54:16', fruit: '54:17' }, a2 = { grain: '54:19', wine: '54:20', fruit: '54:21' };
      const thanks = kinds.map(k => cut(a1[k], k)), seal = kinds.map((k, i) => { const s = cut(a2[k], k); return i ? and(s.startsWith('וְעַל') ? s : 'וְעַל ' + s, 1) : s; });
      close = join([bare(r('54:14')), ...thanks]) + '. ' + join([bare(r('54:18')), ...seal]) + '.';
    } else if (a) {
      const a1 = { grain: '436:6', wine: '436:7', fruit: '436:8' }, a2 = { grain: '436:10', wine: '436:11', fruit: '436:12' };
      // Away from the Land the print gives the other wording in brackets.
      const form = (spec, k) => { const x = own(S.raw(spec)[0][1]), m = /\((?:בחו״ל|בחוץ לארץ)[^א-ת]*([^)]*)\)/.exec(x); S.clear(); return bare(T.say(m && !il(k) ? m[1] : x.replace(/\([^)]*\)/g, ''), S.st, [])); };
      const thank = bare(r('436:5', { from: '~כי אתה' }));
      close = join([thank, ...kinds.map(k => form(a1[k], k))]) + '. ' + join([bare(r('436:9')), ...kinds.map(k => form(a2[k], k))]) + '.';
    } else {
      const forms = { grain: ['הַמִּחְיָה', 'הַמִּחְיָה וְעַל הַכַּלְכָּלָה', 'הַמִּחְיָה וְעַל הַכַּלְכָּלָה'], wine: ['פְּרִי הַגָּפֶן', 'פְּרִי הַגָּפֶן', 'פְּרִי גַפְנָהּ'], fruit: ['הַפֵּרוֹת', 'הַפֵּרוֹת', 'פֵּרוֹתֶיהָ'] };
      const thank = bare(r('64:13')), seal = r('64:14', { from: 'ברוך אתה', upto: 'על הארץ' });
      close = thank + ' ' + kinds.map(k => forms[k][0]).join(' וְעַל ') + ': ' + seal + ' וְעַל ' + kinds.map(k => forms[k][il(k) ? 2 : 1]).join(' וְעַל ') + ':';
    }
    add('mein-end', 'חתימה', close, { tag: kinds.map(k => ({ grain: 'מזונות', wine: 'יין', fruit: 'פירות' })[k]).join(' · ') + (kinds.some(il) ? ' · תוצרת ארץ ישראל' : '') });
    void has;
    return { options: MEIN };
  }
  const MEIN = [{ k: 'grain', t: 'מזונות' }, { k: 'wine', t: 'יין' }, { k: 'fruit', t: 'פרי משבעת המינים' }, { k: 'il', t: 'גדל בארץ ישראל' }];

  /* ---------- Night ---------- */
  function bed(S) {
    const { d, r, add, full, e, a } = S, c = a ? '172:' : '43:', bless = !e || on(S, 'hamapilName');
    if (full) add('forgive', 'מחילה לפני השינה', r(pick(S, '37:5', '172:1', '43:1')));
    add('hamapil', 'המפיל', r(pick(S, '37:7', '172:2', '43:2'), { paren: bless ? 'plain' : 'drop' }), bless ? null : { tag: 'בלי שם ומלכות' });
    if (e && !bless) print(S, 'hamapil-how', 'ברכת המפיל', '37:6');
    if (e) {
      add('shema', 'שמע ישראל', r('37:9'));
      add('baruch-shem', 'ברוך שם', r('37:10', { from: 'ברוך' }), { tag: 'בלחש' });
      add('veahavta', 'ואהבת', r('37:11'));
      add('vehaya', 'והיה אם שמוע', r('37:12'));
      add('vayomer', 'ויאמר', [r('37:13'), { s: r('37:14', { from: '~אמת' }), j: ' ' }]);
      if (!full) { add('ana-bekoach', 'אנא בכוח', ana(S)); return { options: BED(S) }; }
      add('verses', 'פסוקים לשמירה', [r('37:15'), thrice(r('37:16', { before: 'ג׳ פעמים' })), r('37:17')]);
      add('ps-91', 'יושב בסתר', r('37:18'));
      if (!_.festive(d)) { add('vidui', 'וידוי', r('37:20'), { tag: 'בלילות שיש בהם תחנון' }); }
      add('ana-bekoach', 'אנא בכוח', ana(S));
      const line = r('37:' + (22 + d.weekday), { from: ['אנא בכח', 'קבל', 'נא גבור', 'ברכם', 'חסין', 'יחיד', 'שועתנו'][d.weekday] });
      add('night-line', 'הפסוק של הלילה', thrice(line), { tag: d.shabbat ? 'ליל שבת' : 'ליל ' + E.weekdays[d.weekday].replace('יום ', '') });
      add('beyadcha', 'בידך אפקיד רוחי', r('37:30'));
      return { options: BED(S) };
    }
    const shift = a ? 0 : -1;
    if (!S.f || full) add('el-melech', 'אל מלך נאמן', r(a ? '172:3' : '43:4'), { tag: 'ביחיד' });
    add('shema', 'שמע ישראל', r(a ? '172:4' : '43:5'));
    add('baruch-shem', 'ברוך שם', r(a ? '172:6' : '43:7'), { tag: 'בלחש' });
    add('veahavta', 'ואהבת', r(a ? '172:7' : '43:8'));
    if (a && full) { add('vehaya', 'והיה אם שמוע', r('172:8')); add('vayomer', 'ויאמר', r('172:9')); }
    if (!full) { add('hashkivenu', 'השכיבנו', r(a ? '172:13' : '43:12')); return; }
    const p = n => c + (n + shift);
    add('ps-91', 'ויהי נועם ויושב בסתר', [r(p(10)), r(p(11))]);
    add('ps-3', 'ה׳ מה רבו צרי', r(p(12)));
    add('hashkivenu', 'השכיבנו', r(p(13)));
    add('baruch-hashem', 'ברוך ה׳ ביום', [r(p(14)), r(p(15))]);
    add('hamalach', 'המלאך הגואל', [r(p(16)), r(p(17)), r(p(18)), r(p(19))]);
    add('verses', 'פסוקים לשמירה', [thrice(r(p(21))), thrice(r(p(22))), thrice(r(p(23))), thrice(r(p(24)))]);
    add('ps-128', 'שיר המעלות', r(p(25)));
    add('rigzu', 'רגזו ואל תחטאו', thrice(r(p(27))));
    add('adon-olam', 'אדון עולם', r(c + (28 + shift) + '-' + (37 + shift)));
  }
  const ana = S => S.r('37:22-29', { edit: s => s.replace(/ליל (?:שבת|[א-ו])(?= )/g, '') });
  const BED = S => S.e ? [{ k: 'hamapilName', t: 'מברכים המפיל בשם' }] : [];

  /* ---------- On the road ---------- */
  function way(S) {
    const { r, add, full, e, a } = S;
    S.guide('when', 'מתי אומרים', 'אומרים פעם אחת ביום, אחרי שיצאו מהעיר, כשהדרך היא פרסה ומעלה. בדרך קצרה מזו לא חותמים בברכה.', 'book/sa1/110/7');
    const long = !on(S, 'short'), text = e ? r('119:3', { paren: long ? 'plain' : 'drop' }) : r(a ? '441:1' : '84:3');
    add('way', 'תפילת הדרך', long || e ? text : T.cut(text, { before: '~ברוך אתה ה׳' }) + ' ' + opening(S).split(' ')[0] + ' ' + T.cut(text, { from: '~שומע' }));
    if (!e && !a && on(S, 'flight')) add('flight', 'לטסים', r('85:3'), { tag: 'תוספת בטיסה' });
    if (full) {
      if (e) add('verses', 'פסוקים לשמירה', [r('119:5'), r('119:6', { before: 'ג׳ פעמים' }), ...[7, 8, 9].map(n => thrice(r('119:' + n, { before: 'ג׳ פעמים' })))]);
      else if (a) add('verses', 'פסוקים לשמירה', [r('441:3'), r('441:2'), r('441:4-6')]);
      else add('verses', 'פסוקים לשמירה', [r('84:5'), r('84:14', { from: 'הנה אנכי' }), r('84:8', { from: 'יברכך' }), r('84:20')]);
    }
    return { options: [{ k: 'returnToday', t: 'חוזרים היום' }, { k: 'short', t: 'דרך קצרה מפרסה' }, ...(S.s ? [{ k: 'flight', t: 'בטיסה' }] : [])] };
  }

  /* ---------- Shabbat and festivals at home ---------- */
  // The holy day that this page is about: today if it is holy, otherwise the coming one.
  function feastOf(S) {
    let t = S.d;
    for (let i = 0; i < 8 && !holy(t); i++) t = day(E.add(t.iso, 1), t);
    return t;
  }
  const at = (S, d) => _.scribe({ ...S.ctx, iso: d.iso });
  // Work on the sheet of another day and bring the blocks here.
  function on2(S, d, fn) {
    if (d.iso === S.d.iso) return fn(S, d);
    const Q = at(S, d), out = fn(Q, d);
    S.blocks.push(...Q.blocks);
    return { ...out, iso: d.iso, notice: (out && out.notice) || 'הנוסח מוכן ל' + (d.shabbat && !d.yomtov ? 'שבת' : d.havdala ? (E.day(E.add(d.iso, -1), d).shabbat ? 'מוצאי שבת' : 'מוצאי יום טוב') : d.events[0] || d.weekdayName) + ', ' + d.hebrew.d + ' ב' + d.month + '.' };
  }
  const label = d => d.shabbat ? (d.yomtov ? 'שבת ו' + d.events[0] : 'שבת') : d.events[0];

  function candles(S) {
    // On a holy day that leads into another one, the candles are of the coming evening.
    const T0 = S.d.erev ? next(S.d) : holy(S.d) ? S.d : feastOf(S);
    return on2(S, T0, (Q, d) => {
      const { r, add, full, e, a } = Q, k = d.festival === 'kippur', both = d.shabbat && d.yomtov;
      const last = d.festival === 'pesach' && d.day === 21;
      const name = both && k ? ['של שבת ויום הכיפורים', 'שֶׁל שַׁבָּת וְשֶׁל יוֹם הַכִּפּוּרִים', '610/2'] : k ? ['של יום הכיפורים', 'שֶׁל יוֹם הַכִּפּוּרִים', '610/2'] : both ? ['של שבת ויום טוב', 'שֶׁל שַׁבָּת וְשֶׁל יוֹם טוֹב', '263/5'] : d.yomtov ? ['של יום טוב', 'שֶׁל יוֹם טוֹב', '514/11'] : ['של שבת', 'שֶׁל שַׁבָּת', '263/5'];
      const fromFire = d.yomtov && !d.shabbat && (E.day(E.add(d.iso, -1)).shabbat || E.day(E.add(d.iso, -1)).yomtov);
      Q.guide('when', 'מתי מדליקים', fromFire ? 'מדליקים אחרי צאת הכוכבים, מאש שכבר דולקת.' : d.yomtov && !d.shabbat && !k ? 'אפשר להדליק לפני השקיעה. מי שמדליק בחג עצמו לוקח אש מאש דולקת.' : 'מדליקים לפני השקיעה, בזמן שכתוב בלוח של העיר. קודם מדליקים או קודם מברכים? נוהגים כמנהג הבית.', fromFire ? 'book/sa1/503/1' : 'book/sa1/263/' + (d.shabbat ? 5 : 10));
      if (e && !k) add('candles', 'הדלקת נר ' + name[0], d.yomtov ? r('38:5', { edit: s => s.replace(/אם חל בשבת תוסיף: \(([^)]*)\)/, d.shabbat ? '$1' : '') }) : r('38:3', { from: 'ברוך אתה', upto: 'של שבת' }) + ':');
      else if (a && d.yomtov && !k) add('candles', 'הדלקת נר ' + name[0], r('rh_ash/3:' + (both ? 4 : 1)), MACHZOR);
      else if (a && !d.yomtov) same(Q, 'candles', 'הדלקת נר ' + name[0], 'candles');
      else if (a) wiki(Q, 'candles', 'הדלקת נר ' + name[0], '7:2', { cut: { edit: x => x.replace(/בשבת:\s+(\S+\s+\S+)\s+/, d.shabbat ? '$1 ' : '') } });
      else if (e) Q.guide('candles', 'הדלקת נר ' + name[0], 'מברכים ״להדליק נר ' + name[0] + '״. הברכה לא נדפסה בסידור שבספרייה.', 'book/sa1/610/2');
      else add('candles', 'הדלקת נר ' + name[0], r('87:' + (both && k ? 11 : k ? 9 : both ? 7 : d.yomtov ? 5 : 3)));
      if (d.yomtov && !last) alive(Q, 'shehecheyanu', e ? 'יש נשים שמברכות בהדלקה ויש שסומכות על הקידוש' : 'במנהג זה מברכות בהדלקה');
      // The prayer is printed in a wife's words. A married woman, or one who did not say, reads it as it is. A woman who said she is single, widowed or divorced reads it without the line about the husband (the brackets are dropped by the reader). A man who lights is not shown it.
      const fem = Q.woman || S.woman, life = (Q.ctx || S.ctx || {}).life || '', wed = life === 'married' || life === '';
      const NK = '[\\u0591-\\u05C7]*', nk = w => w.split('').map(c => c === ' ' ? '\\s+' : c + NK).join('');
      const husband = new RegExp('(' + nk('וגם תחוס ותרחם על בעלי') + '[^:]*?' + nk('בשלימות') + ')');
      if (e && fem) add('after', 'תפילה אחרי ההדלקה', r('38:3', { after: 'תפלה לאחר הדלקת נרות', edit: s => { s = s.replace(/\(פלוני בן פלוני\)\s*/g, ''); return wed ? s : s.replace(husband, '(נשואה מוסיפה: $1)'); } }));
      else if (e) Q.guide('after-m', 'תפילה אחרי ההדלקה', 'התפילה שנדפסה בסידור אחרי ההדלקה כתובה בלשון של אישה נשואה. מי שמדליק מוסיף בקשה במילים שלו.');
      else if (!a) add('after', 'תפילה אחרי ההדלקה', r('87:22', { paren: 'plain' }));
      if (full && !e && !a) add('children', 'תפילה על הילדים', r('87:26-31', { paren: 'drop' }));
      return { title: 'הדלקת נרות · ' + label(d) };
    });
  }

  function challah(S) {
    const { r, add, e, a } = S;
    print(S, 'amount', 'שיעור ההפרשה', pick(S, '113:5', '439:19', '82:6'), a ? { before: 'ולפני שתפריש' } : null);
    add('challah', 'הפרשת חלה', r(pick(S, '113:8', '439:21', '82:8')));
    add('this', 'בשעת ההפרשה', r(pick(S, '113:10', '439:23', '82:10'), a ? { from: 'הרי זו' } : null));
    print(S, 'burn', 'אחרי ההפרשה', pick(S, '113:3', '82:3', '82:3').replace(/^82/, a ? '439' : '82'), null);
    void e;
  }

  function table(S) {
    const { r, add, e, a } = S;
    const angels = e ? ['45:4', '45:5', '45:6', '45:7', '45:8'] : a ? ['213:2', '213:3', '213:4', '213:5'] : ['97:2', '97:3', '97:4', '97:5'];
    add('shalom-aleichem', 'שלום עליכם', angels.map(x => thrice(r(x, e || a ? { edit: s => s.replace(/\s*(?:ג׳ פעמים|ג״פ|ג׳פ)\s*$/, '') } : { edit: s => s.replace(/\(?ג״פ:?\)?/g, '') }))), { tag: 'כל פסקה שלוש פעמים' });
    add('malachav', 'כי מלאכיו', r(pick(S, '45:9', '213:6', '97:6')));
    add('eshet-chayil', 'אשת חיל', r(pick(S, '46:2', '216:1-22', '98:1-22')));
    add('sons', 'ברכת הבנים', r(pick(S, '49:4', '212:2', '96:3-4'), a ? { from: 'ישימך' } : null));
    add('daughters', 'ברכת הבנות', r(pick(S, '49:6', '212:3', '96:6-7'), a ? { from: 'ישימך' } : null));
    S.guide('to-kiddush', 'ממשיכים לקידוש', 'אחרי הברכות מקדשים על היין.', 'pray/kiddush');
  }

  /* Kiddush of the evening. */
  function kiddush(S) {
    return on2(S, holy(S.d) ? S.d : S.d.erev ? next(S.d) : feastOf(S), (Q, d) => {
      const { r, add, full, e, a, s } = Q, title = 'קידוש ליל ' + label(d), kind = d.festival, after = d.weekday === 0 && d.yomtov;
      if (kind === 'kippur') { Q.guide('none', 'אין קידוש', 'ביום הכיפורים אין קידוש על הכוס.', 'book/sa1/618/10'); return { title }; }
      const fri = () => { if (d.shabbat) add('vayechulu', 'ויכולו', e ? r('48:9') : a ? [r('214:2'), { s: r('214:4'), j: ' ' }] : r('100:4,5', { glue: ' ' })); };
      const sukkah = () => { if (kind === 'sukkot') s || e ? add('leshev', 'לישב בסוכה', r(e ? '99:232' : '139:18')) : wiki(Q, 'leshev', 'לישב בסוכה', '8:13'); };
      if (!d.yomtov) {
        if (e && full) add('ps-23', 'ה׳ רועי', r('48:8', { from: 'מזמור לדוד' }));
        fri();
        add('gafen', 'הגפן', wine(Q));
        add('mekadesh', 'מקדש השבת', r(pick(Q, '48:13', '214:7', '100:8'), { paren: 'plain' }));
        sukkah();
        return { title };
      }
      const pesach = kind === 'pesach', last = pesach && d.day === 21, rh = kind === 'roshHashana';
      if (rh && s) { Q.missing('missing', title); return { title }; }
      if (rh && a) {
        // The kiddush of Rosh Hashana stands in the Ashkenaz machzor.
        const only = { paren: d.shabbat ? 'plain' : 'drop' };
        if (d.shabbat) add('vayechulu', 'ויכולו', r('rh_ash/17:3,4', { glue: ' ' }));
        add('gafen', 'הגפן', r('rh_ash/17:8'));
        add('mekadesh', 'מקדש ישראל ויום הזיכרון', r('rh_ash/17:12', only), MACHZOR);
        if (after) { add('fire', 'בורא מאורי האש', r('rh_ash/17:15'), { special: true, tag: 'מוצאי שבת' }); add('hamavdil', 'המבדיל בין קודש לקודש', r('rh_ash/17:16'), { special: true, tag: 'מוצאי שבת' }); }
        add('shehecheyanu', 'שהחיינו', r('rh_ash/17:13'));
        return { title };
      }
      const lights = specs => { if (after) { add('fire', 'בורא מאורי האש', r(specs[0]), { special: true, tag: 'מוצאי שבת' }); add('hamavdil', 'המבדיל בין קודש לקודש', r(specs[1]), { special: true, tag: 'מוצאי שבת' }); } };
      if (a || (s && pesach)) {
        // The kiddush of Pesach stands in the Haggadah.
        const h = x => a ? 'haggadah/' + x : '153:' + x;
        if (d.shabbat) add('vayechulu', 'ויכולו', r(a ? 'haggadah/1:4' : '153:4,5', { glue: ' ' }));
        add('gafen', 'הגפן', a ? r('haggadah/1:6', { from: 'ברוך אתה' }) : r('153:8'));
        // On the other feasts the kiddush is the same one. Only the name of the feast changes, in the words of the amida of this siddur.
        const fest = a && !pesach ? T.cut(Q.raw('395:' + { shavuot: 9, sukkot: 10, atzeret: 11 }[kind])[0][1], { from: kind === 'atzeret' ? 'השמיני' : 'חג' }).replace(/[\s:.,]+$/, '') : '';
        const swap = x => { if (!fest) return x; const [i, j] = T.locate(x, 'חג המצות הזה זמן חרותנו'); return x.slice(0, i) + fest + x.slice(j); };
        add('mekadesh', 'מקדש ישראל והזמנים', a ? [r('haggadah/1:7', { edit: swap }), { s: r('haggadah/1:8'), j: ' ' }] : r('153:9'), a ? { tag: pesach ? 'מתוך ההגדה' : 'מתוך ההגדה. שם החג מעמידת החג שבסידור' } : null);
        if (after) { if (a) add('havdala', 'נר והבדלה', [r('haggadah/1:10'), { s: r('haggadah/1:11'), j: ' ' }], { special: true, tag: 'מוצאי שבת' }); else lights(['153:11', '153:12']); }
        if (a) sukkah();
        if (!last) add('shehecheyanu', 'שהחיינו', r(a ? h('1:12') : '153:13'));
        return { title };
      }
      fri();
      if (e) {
        add('verses', 'פסוקי החג', r(rh ? '99:131' : '99:220'));
        add('gafen', 'הגפן', r(rh ? '99:133' : '99:222'));
        if (rh) add('mekadesh', 'מקדש ישראל ויום הזיכרון', r('99:134', { edit: x => rhWords(x, d.shabbat) }));
        else {
          // The line of Pesach is not beside the others in the siddur. It stands in the amida of the feast.
          const line = pesach ? r('98:17') : r('99:' + { shavuot: 224, sukkot: 225, atzeret: 226 }[kind]), only = { paren: d.shabbat ? 'plain' : 'drop' };
          const lead = r('99:223', only).replace(/[\s:.,]+$/, ''), end = r('99:227', { ...only, drop: d.shabbat ? [] : 'באהבה' });
          add('mekadesh', 'מקדש ישראל והזמנים', T.tidy(lead + ' ' + line.replace(/[\s:.,]+$/, '') + ', ' + end), { ref: 'book/edot/99/223', tag: pesach ? 'שורת הפסח מהעמידה שבאותו סידור' : '' });
        }
        lights(rh ? ['99:136', '99:137'] : ['99:229', '99:230']);
        sukkah();
        if (!last) add('shehecheyanu', 'שהחיינו', r(rh ? '99:139' : '99:233'));
        return { title };
      }
      add('gafen', 'הגפן', r('139:9'));
      const line = r('139:' + { pesach: 11, shavuot: 12, sukkot: 13, atzeret: 14 }[kind], { from: { pesach: 'חג המצות', shavuot: 'חג השבועות', sukkot: 'חג הסכות', atzeret: 'שמיני עצרת' }[kind] });
      add('mekadesh', 'מקדש ישראל והזמנים', T.tidy(r('139:10').replace(/[\s:.,]+$/, '') + ' ' + line.replace(/[\s:.,]+$/, '') + ', ' + r('139:15')));
      lights(['139:20', '139:21']);
      sukkah();
      if (!last) add('shehecheyanu', 'שהחיינו', r('139:17'));
      return { title };
    });
  }
  const rhWords = (x, sat) => x.replace(/\(הַשַּׁבָּת הַזֶּה וְאֶת יוֹם\)/, sat ? 'הַשַּׁבָּת הַזֶּה וְאֶת יוֹם' : '').replace(/יוֹם תְּרוּעָה \((זִכְרוֹן תְּרוּעָה בְּאַהֲבָה)[()]/, sat ? '$1' : 'יוֹם תְּרוּעָה').replace(/\((הַשַּׁבָּת וְ)\)/, sat ? '$1' : '');

  function kiddushDay(S) {
    return on2(S, holy(S.d) ? S.d : feastOf(S), (Q, d) => {
      const { r, add, full, e, a } = Q, title = 'קידוש היום · ' + label(d), kind = d.festival, rh = kind === 'roshHashana';
      if (kind === 'kippur') { Q.guide('none', 'אין קידוש', 'ביום הכיפורים אין קידוש על הכוס.', 'book/sa1/618/10'); return { title }; }
      if (a) {
        if (d.shabbat) {
          add('veshamru', 'ושמרו', r('280:2'));
          add('zachor', 'זכור', [r('104:4', { before: '~על כן ברך' }), r('104:4', { from: '~על כן ברך' })]);
        }
        if (d.yomtov) rh ? add('verses', 'פסוקי החג', r('96:16', { from: 'תקעו בחדש', upto: 'לאלהי יעקב' }) + ':') : add('verses', 'פסוקי החג', [r('t3/23:4'), r('t3/23:44')], { tag: 'הפסוקים מהתורה' });
      } else {
        if (d.shabbat) {
          if (e) add('ps-23', 'ה׳ רועי', r(d.yomtov ? '99:266' : '73:3'));
          else if (full && !d.yomtov) add('ps-23', 'ה׳ רועי', r('120:22'));
          if (e || full) add('im-tashiv', 'אם תשיב', r(e ? (d.yomtov ? '99:267' : '73:4') : d.yomtov ? '146:2' : '120:23'));
          add('veshamru', 'ושמרו', e ? r(d.yomtov ? '99:268' : '73:5') : d.yomtov ? r('146:3') : [r('120:24'), r('120:25'), r('120:26')]);
        }
        if (d.yomtov) add('verses', 'פסוקי החג', e ? (rh ? r('99:270') : [r('99:272'), full && r('99:273')]) : r(rh ? '146:4' : '146:5'));
        if (e && d.shabbat && d.yomtov) add('al-ken', 'על כן ברך', r('99:274'));
      }
      add('gafen', 'הגפן', e || a ? wine(Q) : r(d.yomtov ? '146:7' : '120:28'));
      if (kind === 'sukkot') e ? add('leshev', 'לישב בסוכה', r('99:232')) : a ? wiki(Q, 'leshev', 'לישב בסוכה', '8:13') : add('leshev', 'לישב בסוכה', r(d.yomtov ? '146:9' : '120:30'));
      return { title };
    });
  }

  function havdala(S) {
    // The Hebrew day that opens when the holy day ends.
    let z = S.d.havdala && !holy(S.d) ? S.d : null;
    if (!z) { let t = feastOf(S); while (holy(next(t))) { if (t.shabbat && next(t).yomtov) break; t = next(t); } z = next(t); }
    return on2(S, z, (Q, d) => {
      const { r, add, full, e, a } = Q, before = day(E.add(d.iso, -1)), sat = before.shabbat, kippur = before.festival === 'kippur';
      const title = 'הבדלה · ' + (sat ? 'מוצאי שבת' : 'מוצאי ' + before.events[0]);
      const cup = () => add('gafen', 'הגפן', r(pick(Q, '80:10', '374:11', '128:5')));
      const fire = tag => add('fire', 'בורא מאורי האש', r(pick(Q, '80:14', '374:15', '128:7'), !e && !a ? { from: 'ברוך אתה' } : null), tag ? { tag } : null);
      const end = () => add('hamavdil', 'המבדיל', r(pick(Q, '80:15', '374:17', '128:8')));
      if (sat && d.yomtov) { Q.guide('yaknehaz', 'חג במוצאי שבת', 'ההבדלה נאמרת בתוך הקידוש של ליל החג, עם ברכת הנר.', 'pray/kiddush', { special: true }); return { title }; }
      if (d.tisha) {
        Q.guide('tisha', 'תשעה באב במוצאי שבת', 'במוצאי שבת מברכים רק על הנר, בלי כוס ובלי בשמים. אחרי הצום מבדילים על הכוס.', 'book/sa1/556/1', { special: true });
        fire('במוצאי שבת');
        add('gafen', 'הגפן', r(pick(Q, '80:10', '374:11', '128:5')), { tag: 'במוצאי הצום' });
        end();
        return { title };
      }
      if (e) add('verses', 'פסוקים', [full && r('80:2'), full && r('80:3'), r('80:5'), r('80:6'), r('80:7'), r('80:8')]);
      else add('verses', 'הנה אל ישועתי', r(a ? '374:1-9' : '128:3'));
      cup();
      if (sat) {
        add('besamim', 'על הבשמים', e ? r('80:12', { paren: 'drop' }) : r(a ? '374:13' : '128:6', a ? null : { from: 'ברוך אתה' }), e ? { tag: 'על ענף של עץ, כמו הדס' } : null);
        if (e) Q.guide('besamim-kinds', 'איזו ברכה על הבשמים?', 'על עשב ריחני אומרים ״עשבי בשמים״. על ריח שאינו עץ ואינו עשב, או כשמסתפקים, אומרים ״מיני בשמים״.', 'book/edot/55/14');
      }
      if (sat || kippur) fire(kippur ? 'מנר שדלק לפני הצום' : '');
      end();
      if (!sat) Q.guide('short', 'הבדלה במוצאי חג', kippur ? 'במוצאי יום הכיפורים אין ברכה על הבשמים.' : 'במוצאי יום טוב מבדילים בלי נר ובלי בשמים.', kippur ? 'book/sa1/624/3' : 'book/sa1/491/1', { special: true });
      if (full) Q.guide('after', 'אחרי הכוס', 'מי ששתה רביעית אומר ברכה אחרונה על היין.', 'pray/mein');
      return { title };
    });
  }
  function vayiten(S) {
    const { r, add, full, e, a } = S;
    if (e) add('vayiten', 'ויתן לך', r(full ? '82:3,4' : '82:3'));
    else add('vayiten', 'ויתן לך', r(a ? (full ? '166:1-' + S.count('166') : '166:1-3') : full ? '126:3-12' : '126:3-5'));
    if (e && full) { add('eliyahu', 'אליהו הנביא', r('79:3-14')); add('siman-tov', 'בסימן טוב', r('79:16-18')); }
  }

  /* ---------- Days with a mitzvah of their own ---------- */
  function lulav(S) {
    const { d, r, add, full, e, a } = S;
    if (d.festival !== 'sukkot') { S.guide('none', 'לא היום', 'נוטלים את ארבעת המינים בשבעת ימי סוכות, חוץ משבת.', 'book/sa1/658/1'); return { notice: 'היום לא נוטלים לולב.' }; }
    if (d.shabbat) { S.guide('none', 'שבת', 'בשבת לא נוטלים את ארבעת המינים.', 'book/sa1/658/2', { special: true }); return { notice: 'בשבת לא נוטלים לולב.' }; }
    S.guide('how', 'איך נוטלים', 'הלולב, ההדסים והערבות ביד ימין והאתרוג ביד שמאל. מברכים לפני שהופכים את האתרוג, ומנענעים.', 'book/sa1/651/5');
    if (full && S.s) add('before', 'לפני הנטילה', r('131:3,4'));
    if (S.woman) noBless(S);
    else {
      if (e) same(S, 'lulav', 'על נטילת לולב', 'lulav'); else add('lulav', 'על נטילת לולב', r(a ? '416:1' : '131:5'));
      const first = d.day === 15 || (d.day === 16 && day(E.add(d.iso, -1)).shabbat);
      if (first) alive(S, 'shehecheyanu', 'בפעם הראשונה');
      else S.guide('first', 'שהחיינו', 'מי שנוטל היום בפעם הראשונה השנה מוסיף ״שהחיינו״.', 'book/sa1/651/6');
    }
  }
  function sukkah(S) {
    const { d, r, add, full, e, a } = S, today = d.festival === 'sukkot';
    if (!today) S.guide('none', 'ברכת הסוכה', 'מברכים ״לישב בסוכה״ בשבעת ימי סוכות.', 'book/sa1/639/8');
    if (!e) add('ready', 'בכניסה לסוכה', r(a ? '413:1-2' : '147:3'));
    if (e || S.s) add('leshev', 'לישב בסוכה', r(e ? '99:232' : '146:9')); else wiki(S, 'leshev', 'לישב בסוכה', '8:13');
    S.guide('order', 'סדר הברכות', 'בימי חול מברכים אותה על הלחם אחרי ״המוציא״ ולפני הטעימה. בשבת וביום טוב אומרים אותה בקידוש.', 'book/sa1/643/3');
    if (today && !e) {
      const i = d.day - 15;
      add('ushpizin', 'אושפיזין', [r(a ? '414:6' : '147:7'), r(a ? '414:' + (9 + 2 * i) : '147:' + (9 + 2 * i))], { special: true, tag: 'ליל ' + L(i + 1) });
    }
    if (today && e) add('ushpizin', 'אושפיזין', [r('99:186'), r('99:' + (d.day + 172), { edit: s => s.replace(/^ליל [א-ז]׳\s*/, '').replace(/\(דהכי[^)]*\)\.?\s*/g, '') }), r('99:194')], { special: true, tag: 'ליל ' + L(d.day - 14) });
    void full;
  }

  function levana(S) {
    const { d, r, add, full, e, a } = S, n = d.moonAge;
    S.guide('when', 'מתי מברכים', 'מברכים בלילה, בחוץ, כשהלבנה נראית. ' + (e || S.s ? 'מתחילים כשעברו שבעה ימים מהמולד' : 'רבים באשכנז מתחילים כשעברו שלושה ימים מהמולד') + ' ומסיימים עד אמצע החודש.' + (n < 4 || n > 15 ? ' היום ' + d.hebrew.d + ' בחודש.' : ''), 'book/sa1/426/' + (e || S.s ? 4 : 3));
    const three = o => thrice(o);
    if (e) {
      if (full) add('ps-19', 'השמים מספרים', [r('36:2'), r('36:3')]);
      add('ps-148', 'הללו את ה׳ מן השמים', r('36:4'));
      add('ki-ereh', 'כי אראה שמיך', r('36:6'));
      add('levana', 'ברכת הלבנה', r('36:9'));
      add('siman-tov', 'בסימן טוב', [r('36:10-12'), r('36:13', { drop: 'ידלג ג״פ (בא״ח ש״ב ויקרא הכ״ה)' })], { tag: 'שלוש פעמים' });
      add('david', 'דוד מלך ישראל', [three(r('36:15', { upto: 'חי וקים' })), r('36:15', { from: 'אמן, אמן' })]);
      add('lev-tahor', 'לב טהור', r('36:16', { before: 'שבע פעמים' }), { tag: 'שבע פעמים' });
      if (full) { add('ps-121', 'שיר למעלות', r('36:17')); add('ps-150', 'הללו אל בקודשו', r('36:18')); add('tana', 'תנא דבי רבי ישמעאל', r('36:19')); }
      if (S.min) S.pub('scholars', 'קדיש על ישראל', _.voices(S).kaddish('scholars'));
      add('vehaya', 'והיה אור הלבנה', r('36:25'));
      return;
    }
    const c = a ? '171:' : '42:', q = (n1, n2) => c + (a ? n1 : n2), strip = { edit: s => s.replace(/^\(?(?:ואומר לחבירו )?ג״פ:?\)?\s*/, '').replace(/^\(ואומר לחבירו ג״פ:\)\s*/, '') };
    add('ps-148', 'הללו את ה׳ מן השמים', r(q(2, 3)));
    add('levana', 'ברכת הלבנה', r(q(4, 6)));
    add('yotzrech', 'ברוך יוצרך', three(r(q(5, 7), strip)));
    add('keshem', 'כשם שאני רוקד', three(r(q(6, 9), strip)));
    add('tipol', 'תיפול עליהם', [three(r(q(7, 10), strip)), three(r(q(8, 11), strip))]);
    add('david', 'דוד מלך ישראל', three(r(q(9, 12), strip)));
    add('shalom-aleichem', 'שלום עליכם', [r(q(10, 13), { from: 'שלום עליכם' }), r(q(11, 14), { from: 'עליכם שלום' })], { tag: 'אומרים זה לזה' });
    add('siman-tov', 'סימן טוב', three(r(q(12, 15), strip)));
    if (full) {
      add('kol-dodi', 'קול דודי', r(q(13, 16)));
      add('ps-121', 'שיר למעלות', r(q(14, 17)));
      add('ps-150', 'הללו אל בקודשו', r(q(15, 18)));
      add('tana', 'תנא דבי רבי ישמעאל', r(q(16, 19)));
      add('ps-67', 'למנצח בנגינות', r(q(17, 20)));
    }
    add('aleinu', 'עלינו לשבח', r(a ? '94:1-2' : '42:21-22', { paren: 'plain' }));
    if (S.min) S.pub('mourner', 'קדיש יתום', _.voices(S).kaddish('mourner'));
  }

  function chanukah(S) {
    const t = S.d.chanukah ? S.d : next(S.d).chanukah === 1 ? next(S.d) : null;
    if (!t) { S.guide('none', 'לא היום', 'מדליקים נרות מכ״ה בכסלו, שמונה לילות.', 'book/sa1/670/1'); return { notice: 'היום אין נרות חנוכה.' }; }
    return on2(S, t, (Q, d) => {
      const { r, add, full, e, a } = Q, n = d.chanukah, words = ['', 'נר אחד', 'שני נרות', 'שלושה נרות', 'ארבעה נרות', 'חמישה נרות', 'שישה נרות', 'שבעה נרות', 'שמונה נרות'];
      Q.guide('count', 'הלילה מדליקים ' + words[n], 'מתחילים בנר החדש, השמאלי ביותר, וממשיכים ימינה.' + (d.shabbat ? ' בערב שבת מדליקים נרות חנוכה לפני נרות שבת.' : d.weekday === 0 ? ' במוצאי שבת ההבדלה והנרות נאמרים לפי מנהג הבית.' : ''), d.shabbat ? 'book/sa1/679/1' : 'book/sa1/676/5', { special: true });
      add('lehadlik', 'להדליק נר חנוכה', a ? r('425:2,3', { glue: ' ' }) : r(e ? '100:4' : '183:7'));
      add('sheasa', 'שעשה ניסים', a ? r('425:4,5', { glue: ' ' }) : r(e ? '100:5' : '183:8'));
      if (n === 1) add('shehecheyanu', 'שהחיינו', a ? r('425:8,9', { glue: ' ' }) : r(e ? '100:7' : '183:10'), { special: true, tag: 'בלילה הראשון' });
      add('hanerot', 'הנרות הללו', r(pick(Q, '100:9', '426:1', '183:12')));
      if (e) add('ps-30', 'מזמור שיר חנוכת הבית', r('100:10'));
      const song = e ? ['100:16', '100:17', '100:18', '100:19', '100:20', '100:21'] : a ? ['427:1-4', '427:6-9', '427:11-14', '427:16-19', '427:21-24', '427:26-29'] : ['183:13', '183:14', '183:15', '183:16', '183:17', '183:18'];
      add('maoz-tzur', 'מעוז צור', (full ? song : song.slice(0, 1).concat(song.slice(4, 5))).map(x => r(x, a ? { glue: ' ' } : null)));
      return { title: 'נרות חנוכה · נר ' + ['', 'ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שביעי', 'שמיני'][n] };
    });
  }

  function megilla(S) {
    const { d, r, add, f, full, e, a } = S;
    if (!d.megillah) S.guide('none', 'מתי קוראים', 'קוראים את המגילה בליל פורים וביומו. בערים המוקפות קוראים בט״ו באדר.', 'book/sa1/688/1');
    S.guide('how', 'שמיעת המגילה', 'שומעים כל מילה מתוך מגילה כשרה. מי שקורא לעצמו קורא מהמגילה ומברך לפניה.', 'book/sa1/690/3');
    if (a) {
      wiki(S, 'megilla', 'על מקרא מגילה', '3:4');
      add('sheasa', 'שעשה ניסים', r('425:4,5', { glue: ' ' }));
    } else {
      add('megilla', 'על מקרא מגילה', r(e ? '103:4' : '187:3'));
      add('sheasa', 'שעשה ניסים', r(e ? '103:5' : '187:4'));
    }
    alive(S, 'shehecheyanu', e ? 'רק בלילה' : 'בלילה, ולמנהג אשכנז גם ביום');
    if (a) { wiki(S, 'after', 'הרב את ריבנו', '3:11', { tag: 'אחרי הקריאה, בציבור' }); if (full) wiki(S, 'asher-heni', 'אשר הניא', '3:15', { tag: 'בלילה. ביום מתחילים מ״שושנת יעקב״' }); }
    else add('after', 'הרב את ריבנו', r(e ? '103:10' : '187:19'), { tag: 'אחרי הקריאה, בציבור' });
    if (e) add('arur', 'ארור המן', [r('103:12'), r('103:13'), r('103:14', { before: 'שלש פעמים' })], { tag: 'שלוש פעמים' });
    else if (!a) {
      const rows = S.raw('187:20-' + S.count('187')), i = rows.findIndex(x => /שׁוֹשַׁנַּת/.test(x[1]));
      if (full) add('asher-heni', 'אשר הניא', r('187:21-' + (rows[i][0] - 1)), { tag: 'בלילה' });
      add('shoshanat', 'שושנת יעקב', r('187:' + rows[i][0] + '-' + rows[rows.length - 1][0]));
    }
    void f;
  }

  function ilanot(S) {
    const { d, r, add, full, e, a } = S;
    if (d.monthNum !== 1) S.guide('when', 'מתי מברכים', 'מברכים פעם בשנה, בחודש ניסן, כשרואים עצי פרי פורחים.', 'book/sa1/226/1');
    if (e && full) add('psalms', 'לפני הברכה', r('105:3,4,5'));
    add('ilanot', 'ברכת האילנות', r(pick(S, '105:9', '439:35', '78:3')));
    if (e) add('after', 'בקשה אחרי הברכה', full ? r('105:11,12,13') : r('105:11'));
  }

  function chametz(S) {
    const { d, r, add, e, a } = S, t = d.monthNum === 1 && d.day < 15 ? next(d, 14 - d.day) : null;
    const early = t && t.shabbat;
    S.guide('when', 'סדר הלילה והיום', early ? 'השנה ערב פסח חל בשבת. בודקים בליל י״ג ושורפים ביום שישי. את הביטול האחרון אומרים בשבת.' : 'בודקים לאור הנר בתחילת ליל י״ד בניסן, ומיד מבטלים. למחרת שורפים עד סוף השעה החמישית ומבטלים שוב.', early ? 'book/sa1/444/1' : 'book/sa1/431/1');
    if (S.s) {
      add('bedika', 'על ביעור חמץ', r('149:7'), { tag: 'לפני הבדיקה' });
      add('bitul-night', 'ביטול בלילה', r('149:9'), { tag: 'אחרי הבדיקה' });
      add('bitul-day', 'ביטול ביום', r('150:5'), { tag: 'אחרי השרפה' });
      if (S.full) add('after', 'יהי רצון', r('150:6'));
    } else if (a) {
      const clear = { edit: x => x.replace(/\s*\([^)]*\)\s*,?\s*/g, ' ') };
      wiki(S, 'bedika', 'על ביעור חמץ', '4:3', { tag: 'לפני הבדיקה' });
      wiki(S, 'bitul-night', 'ביטול בלילה', '4:5', { tag: 'אחרי הבדיקה', cut: clear });
      if (S.full) wiki(S, 'bitul-night-hebrew', 'בלשון הקודש', '4:7', { tag: 'מי שלא מבין ארמית', cut: clear });
      wiki(S, 'bitul-day', 'ביטול ביום', '5:3', { tag: 'אחרי השרפה' });
      if (S.full) wiki(S, 'bitul-day-hebrew', 'בלשון הקודש', '5:5', { tag: 'מי שלא מבין ארמית', cut: { edit: x => x.replace(/\s–\s/g, ' ') } });
    } else {
      same(S, 'bedika', 'על ביעור חמץ', 'bedika', { tag: 'לפני הבדיקה' });
      quote(S, 'bitul', 'נוסח הביטול', 'bitul', 'בסידורים רבים הנוסח ארוך מעט יותר. אומרים כמנהג הבית, ובלשון שמבינים.');
    }
    void e; void a;
  }
  function eruv(S) {
    const { r, add, a } = S, out = { options: [{ k: 'chatzerot', t: 'עירוב חצרות' }] };
    const bless = () => a ? add('eruv', 'על מצוות עירוב', r('rh_ash/2:2'), MACHZOR) : same(S, 'eruv', 'על מצוות עירוב', 'eruv');
    if (on(S, 'chatzerot')) {
      S.guide('when', 'מתי מערבים', 'שכנים שיש להם חצר אחת מניחים לפני שבת פת של כולם, כדי שיהיה מותר לטלטל מהבתים לחצר.', 'book/sa1/366/1');
      if (S.s) { add('eruv', 'על מצוות עירוב', r('86:14')); add('bedein', 'בהדין עירובא', r('86:15')); }
      else if (a) {
        wiki(S, 'zakke', 'זיכוי העירוב', '6:3', { cut: { edit: x => x.replace(/\s*\[\/[^\]]*\]/g, '') } });
        wiki(S, 'eruv', 'על מצוות עירוב', '6:4');
        wiki(S, 'bedein', 'בהדין עירובא', '6:5');
      } else { bless(); quote(S, 'bedein', 'בהדין עירובא', 'chatzerot'); }
      return { ...out, title: 'עירוב חצרות' };
    }
    S.guide('when', 'מתי מערבים', 'כשיום טוב חל ביום שישי מניחים לפניו פת ותבשיל, כדי שאפשר יהיה לבשל מיום טוב לשבת.', 'book/sa1/527/1');
    if (S.s) {
      add('eruv', 'על מצוות עירוב', r('86:3'));
      add('bedein', 'בדין עירובא', r('86:4'));
      add('hebrew', 'בלשון הקודש', r('86:6'), { tag: 'מי שלא מבין ארמית' });
    } else if (a) {
      bless();
      add('bedein', 'בדין עירובא', r('rh_ash/2:3'), MACHZOR);
    } else {
      bless();
      quote(S, 'bedein', 'בדין עירובא', 'eruv', 'ומסיימים: מיום טוב לשבת, לנו ולכל בני העיר הזאת.');
    }
    return out;
  }

  /* ---------- Milestones ---------- */
  const mezuza = S => {
    const { r, add, e, a } = S;
    print(S, 'where', 'איפה קובעים', pick(S, '111:2', '439:7', '81:2'), a ? { before: 'ולפני שיקבענה' } : e ? { before: 'ולפני שיקבענה' } : null);
    if (e) same(S, 'mezuza', 'לקבוע מזוזה', 'mezuza'); else add('mezuza', 'לקבוע מזוזה', r(a ? '439:9' : '81:3'));
    if (e || a) add('shaar', 'אחרי הקביעה', r(e ? '111:5' : '439:11', a ? { from: 'זה השער' } : null));
  };
  const maakeh = S => {
    const { r, add, e, a } = S;
    if (e) print(S, 'when', 'מתי חייבים', '112:2');
    if (a) { print(S, 'when', 'מתי חייבים', '439:3', { before: 'ולפני שיקבענו' }); add('maakeh', 'לעשות מעקה', r('439:5')); } else S.missing('maakeh', 'ברכת המעקה');
  };
  const kelim = S => {
    const { r, add, e, a } = S;
    print(S, 'when', 'מה טובלים', pick(S, '114:2', '439:13', '80:2'), a ? { before: 'ולפני שיטבלנו' } : null);
    const many = r(pick(S, '114:4', '439:15', '80:3'), e ? { before: 'על כלי אחד' } : a ? { upto: 'כלים' } : { edit: s => s.replace(/כְּלִי: \([^)]*(כֵּלִים)[^)]*\)/, '$1') }).replace(/[:.]?$/, ':');
    add('kelim', 'על טבילת כלים', on(S, 'one') ? many.replace(/כֵּלִים/, 'כֶּלִי').replace(/כְּלִים/, 'כְּלִי') : many, { tag: on(S, 'one') ? 'כלי אחד' : 'כמה כלים' });
    return { options: [{ k: 'one', t: 'כלי אחד' }] };
  };
  function maaser(S) {
    const { r, add, e, s } = S;
    if (e) {
      print(S, 'who', 'ממה מפרישים', '115:2');
      if (on(S, 'sure')) {
        add('bless', 'ברכת ההפרשה', r('115:9'), { tag: 'רק בטבל ודאי' });
        add('text', 'נוסח ההפרשה', r('115:10'));
        if (on(S, 'poor')) add('poor', 'מעשר עני', r('115:18', { before: 'ביותר ממין אחד' }), { tag: 'שנה שלישית ושישית לשמיטה' });
        else { add('second', 'מעשר שני', r('115:12', { before: 'ביותר ממין אחד' })); add('redeem', 'פדיון מעשר שני', [r('115:14'), r('115:16')]); }
      } else add('text', 'נוסח ההפרשה', [r('115:5'), r('115:6')], { tag: 'בלי ברכה, כשיש ספק אם הופרש' });
      return { options: [{ k: 'sure', t: 'ודאי לא הופרש' }, { k: 'poor', t: 'שנת מעשר עני' }] };
    }
    if (s) {
      print(S, 'who', 'ממה מפרישים', '83:2');
      if (on(S, 'sure')) add('bless', 'ברכת ההפרשה', r('83:6'), { tag: 'רק בטבל ודאי' });
      add('text', 'נוסח ההפרשה', r('83:7', { edit: x => x.replace(/\[/g, '(').replace(/\]/g, ')'), paren: 'plain' }));
      return { options: [{ k: 'sure', t: 'ודאי לא הופרש' }] };
    }
    S.missing('text', 'נוסח ההפרשה');
  }
  function gomel(S) {
    const { r, add, e, a } = S, note = (text, ref) => ({ role: _.roles.NOTE, text, ref });
    S.guide('who', 'מי מברך', 'מי שניצל בים, במדבר, מחולי או ממאסר מברך לפני עשרה, ורגילים לברך אחרי העלייה לתורה.', 'book/sa1/219/1');
    if (e) add('verse', 'לפני הברכה', r('61:5'));
    add('gomel', 'הגומל', r(pick(S, '61:7', '84:2', '111:2')));
    S.pub('answer', 'הקהל עונה', [{ role: _.roles.PEOPLE, text: r(pick(S, '61:9', '84:3', '111:3'), e ? null : { from: 'מי שגמלך' }), ref: 'book/' + S.rite + '/' + pick(S, '61/9', '84/3', '111/3') }, ...(e ? [{ role: 'המברך', text: r('61:11'), ref: 'book/edot/61/11' }] : [])]);
    void note; void a;
  }
  function sheva(S) {
    const { r, add, e, a } = S;
    const c = e ? '108:' : '56:', n = e ? [3, 4, 5, 6, 7, 8, 9] : [1, 3, 4, 5, 6, 7, 8], t = ['הגפן', 'שהכול ברא לכבודו', 'יוצר האדם', 'אשר יצר את האדם בצלמו', 'שוש תשיש', 'שמח תשמח', 'אשר ברא ששון ושמחה'], ids = ['gafen', 'lichvodo', 'yotzer', 'betzalmo', 'sos', 'sameach', 'asher-bara'];
    S.guide('table', 'שבעת ימי המשתה', 'אומרים אחרי ברכת המזון, כשיש עשרה ובהם פנים חדשות. את ״הגפן״ אומרים בסוף, על כוס שנייה.', 'book/kitzur/149/1');
    if (a) {
      const seven = () => [1, 2, 3, 4, 5, 6].forEach(i => wiki(S, ids[i], t[i], '11:' + (12 + i)));
      if (on(S, 'chuppah')) {
        wiki(S, 'erusin-gafen', 'הגפן', '11:9', { tag: 'ברכת האירוסין' }); wiki(S, 'erusin', 'ברכת האירוסין', '11:10'); wiki(S, 'harei-at', 'הרי את', '11:11', { tag: 'החתן לכלה' });
        wiki(S, 'gafen', 'הגפן', '11:12'); seven();
      } else { seven(); wiki(S, 'gafen', 'הגפן', '11:12'); }
      return { options: [{ k: 'chuppah', t: 'סדר החופה' }] };
    }
    const order = on(S, 'chuppah') ? [0, 1, 2, 3, 4, 5, 6] : [1, 2, 3, 4, 5, 6, 0];
    if (on(S, 'chuppah')) {
      add('erusin-gafen', 'הגפן', r(e ? '107:4' : '55:6'), { tag: 'ברכת האירוסין' });
      add('erusin', 'ברכת האירוסין', r(e ? '107:5' : '55:8'));
      add('harei-at', 'הרי את', r(e ? '107:8' : '55:10'), { tag: 'החתן לכלה' });
    }
    order.forEach(i => add(ids[i], t[i], r(c + n[i])));
    if (e && on(S, 'chuppah')) add('im-eshkachech', 'אם אשכחך', r('108:13'));
    return { options: [{ k: 'chuppah', t: 'סדר החופה' }] };
  }
  function brit(S) {
    const { r, add, e, a } = S;
    if (a) {
      wiki(S, 'welcome', 'ברוך הבא', '1:2,3');
      if (S.full) wiki(S, 'shema', 'שמע ישראל', '1:5,6,7,8,9', { tag: 'מנהג ארץ ישראל: האב אומר והקהל חוזר' });
      wiki(S, 'pinchas', 'פינחס בן אלעזר', '1:10', { tag: 'המוהל' });
      wiki(S, 'chair', 'כיסא אליהו', '1:11,12');
      wiki(S, 'father-ready', 'האב', '1:13');
      wiki(S, 'mohel', 'ברכת המוהל', '1:15');
      wiki(S, 'father', 'ברכת האב', '1:16');
      wiki(S, 'shehecheyanu', 'שהחיינו', '1:17', { tag: 'מנהג ארץ ישראל' });
      wiki(S, 'people', 'הקהל עונה', '1:18');
      wiki(S, 'cup', 'על הכוס', '1:19,20');
      wiki(S, 'name', 'קריאת השם', '1:22');
      if (S.full) wiki(S, 'mi-sheberach', 'מי שברך', '1:23', { tag: 'המוהל' });
      return;
    }
    if (e) {
      add('welcome', 'ברוך הבא', r('109:7'));
      add('father-verses', 'פסוקי האב', [r('109:9'), r('109:11'), r('109:13'), r('109:15')]);
      add('shema', 'שמע ישראל', [r('109:17'), twice(r('109:18', { before: 'ב׳ פעמים' })), twice(r('109:19', { before: 'ב׳ פעמים' })), twice(r('109:20', { before: 'ב׳ פעמים' }))]);
      add('father', 'ברכת האב', r('109:24'));
      add('people', 'הקהל עונה', r('109:26'));
      add('chair', 'כיסא אליהו', r('109:28'));
      add('mohel', 'ברכת המוהל', r('109:30'));
      S.guide('more', 'המשך הסדר', 'סדר הכוס וקריאת השם נמצא בסידור.', 'book/edot/109/31');
      return;
    }
    add('father-ready', 'האב', r('57:21'));
    add('mohel', 'ברכת המוהל', [r('57:23'), r('57:26')]);
    add('father', 'ברכת האב', [r('57:28'), r('57:29')]);
    add('people', 'הקהל עונה', r('57:31'));
    add('cup', 'על הכוס', [r('57:33'), r('57:34')]);
    add('name', 'קריאת השם', r('57:35', { edit: s => s.replace(/\(פלוני\)/g, '…') }));
  }
  function pidyon(S) {
    const { r, add, e, a } = S;
    if (a) {
      wiki(S, 'father', 'האב', '2:2');
      wiki(S, 'kohen-asks', 'הכוהן שואל', '2:3');
      wiki(S, 'father-answers', 'האב עונה', '2:4');
      wiki(S, 'pidyon', 'על פדיון הבן', '2:5');
      wiki(S, 'shehecheyanu', 'שהחיינו', '2:6');
      wiki(S, 'kohen-blessing', 'ברכת הכוהן', '2:7');
      wiki(S, 'cup', 'על הכוס', '2:8', { tag: 'הכוהן' });
      return;
    }
    if (e) add('father', 'האב', r('110:5')); else add('father', 'האב', [r('59:3'), r('59:7')]);
    add('pidyon', 'על פדיון הבן', r(e ? '110:8' : '59:9'));
    add('shehecheyanu', 'שהחיינו', r(e ? '110:9' : '59:10'));
    if (e) add('give', 'נתינת הכסף', r('110:11'));
    add('kohen', 'הכוהן', r(e ? '110:13' : '59:12'));
    add('kohen-blessing', 'ברכת הכוהן', e ? r('110:14', { edit: s => s.replace(/\s*\([^)]*\)/, ''), from: 'וידבר ה׳' }) : r('59:14'));
  }

  /* ---------- For every day ---------- */
  const one = (id, t, by, tag) => S => { const x = by[S.rite]; x ? S.add(id, t, S.r(x, { paren: 'drop' }), tag ? { tag } : null) : S.missing(id, t); };
  function zechirot(S) {
    const t = ['יציאת מצרים', 'מעמד הר סיני', 'מחיית עמלק', 'מעשה העגל', 'מעשה מרים', 'השבת'];
    if (S.e) {
      // The verses themselves, from the Torah.
      const V = [['t5/16:3', { from: 'למען תזכר' }], ['t5/4:9,10', { glue: ' ' }], ['t5/25:17,18,19', { glue: ' ' }], ['t5/9:7', { upto: 'במדבר' }], ['t5/24:9'], ['t2/20:8']];
      V.forEach((x, i) => S.add('zechira-' + (i + 1), 'זכירת ' + t[i], S.r(x[0], x[1]).replace(/[\s,;]+$/, '') .replace(/([^:.])$/, '$1:'), { tag: 'הפסוק מהתורה' }));
      return;
    }
    t.forEach((x, i) => S.add('zechira-' + (i + 1), 'זכירת ' + x, S.r(S.a ? '103:' + (2 + 2 * i) : '26:' + (3 + 2 * i))));
  }
  function chatzot(S) {
    if (!S.e) {
      // Ashkenaz and Sefard: the page of the rite. The page itself says which psalms are left out when there is no tachanun.
      S.guide('when', 'מתי אומרים', 'אומרים אחרי חצות הלילה. בשבת, ביום טוב ובימים שאין בהם תחנון יש שלא אומרים תיקון רחל. נוהגים כמנהג המקום.');
      wsec(S, S.a ? 10 : 1, 1, 115, { 'תיקון חצות': { id: 'vidui', t: 'וידוי' }, 'תקון רחל': { id: 'rachel', t: 'תיקון רחל', split: true }, 'תקון לאה': { id: 'leah', t: 'תיקון לאה', split: true } });
      return;
    }
    const { r, add, d } = S;
    print(S, 'when', 'מתי אומרים', '4:2');
    if (E.tachanun(d, 'shacharit')) add('rachel', 'תיקון רחל', r('5:2-' + S.count('5')));
    add('leah', 'תיקון לאה', r('6:2-' + S.count('6')));
  }
  function simanim(S) {
    if (S.a) { ['תמר', 'רימון', 'תפוח בדבש', 'רוביא', 'כרתי', 'קרא', 'סילקא', 'ראש דג'].forEach((x, i) => wiki(S, 'siman-' + (i + 1), x, '9:' + (16 + i))); return; }
    if (!S.e) { S.missing('simanim', 'סימני ראש השנה'); return; }
    const { r, add } = S, NAMES = ['tamar', 'rubia', 'karti', 'silka', 'kara', 'rimon', 'tapuach', 'rosh'], t = ['תמרים', 'רוביא', 'כרתי', 'סלק', 'קרא', 'רימון', 'תפוח', 'ראש'];
    add('etz', 'העץ', r('99:141'));
    add('adama', 'האדמה', r('99:142'));
    NAMES.forEach((id, i) => add(id, t[i], r('99:' + (143 + i), { from: 'יהי רצון' })));
  }

  _.sameAs = SAME; _.quotes = QUOTE;
  /* ---------- Shabbat table songs and festival orders that only the Wikisource pages hold ---------- */
  const HAS = { zemirot: ['ash', 'sf'], zemirotDay: ['ash', 'sf'], shlishit: ['ash'], melave: ['ash'], yizkor: ['ash'], tal: ['ash'], geshem: ['ash'] };
  const only = (key, t, fn) => S => { if (!HAS[key].includes(S.rite)) { S.missing(key, t); return; } return fn(S); };
  const zemirot = only('zemirot', 'זמירות ליל שבת', S => {
    if (S.a) wsec(S, 12, 76, 243, null, 'zemer');
    else { wsec(S, 2, 69, 75, null, 'zemer'); wsec(S, 2, 87, 254, null, 'zemer'); }
  });
  const zemirotDay = only('zemirotDay', 'זמירות ליום השבת', S => {
    if (S.a) { wsec(S, 13, 1, 10, null, 'zemer'); wsec(S, 13, 18, 127, null, 'zemer'); }
    else { wsec(S, 3, 1, 15, null, 'zemer'); wsec(S, 3, 23, 134, null, 'zemer'); }
  });
  const shlishit = only('shlishit', 'סעודה שלישית', S => wsec(S, 14, 2, 55, { 'מזמור לדוד': { id: 'ps-23' } }, 'zemer'));
  const melave = only('melave', 'מלווה מלכה', S => wsec(S, 15, 10, 195, { 'זמירות למלוה מלכה': {} }, 'zemer'));
  const yizkor = only('yizkor', 'הזכרת נשמות', S => {
    [['father', 'על אב', 4], ['mother', 'על אם', 5], ['relative', 'על קרוב', 6], ['relative-f', 'על קרובה', 7], ['many', 'על כמה קרובים', 8], ['martyrs', 'על הנהרגים על קידוש ה׳', 9]].forEach(x => wiki(S, 'yizkor-' + x[0], x[1], '16:' + x[2]));
    wiki(S, 'el-male', 'אל מלא רחמים', '16:11', { tag: 'לזכר' }); wiki(S, 'el-male-f', 'אל מלא רחמים', '16:12', { tag: 'לנקבה' });
    wiki(S, 'av-harachamim', 'אב הרחמים', '16:16');
  });
  const tal = only('tal', 'תפילת טל', S => wsec(S, 17, 2, 36, { '': { id: 'tal', t: 'תפילת טל' } }));
  const geshem = only('geshem', 'תפילת גשם', S => wsec(S, 18, 2, 46, { '': { id: 'geshem', t: 'תפילת גשם' } }));
  _.has = HAS;
  _.singles = {
    zemirot: ['זמירות ליל שבת', zemirot], zemirotDay: ['זמירות ליום השבת', zemirotDay], shlishit: ['סעודה שלישית', shlishit], melave: ['מלווה מלכה', melave],
    yizkor: ['הזכרת נשמות', yizkor], tal: ['תפילת טל', tal], geshem: ['תפילת גשם', geshem],
    morning: ['ברכות השחר', morning], prep: ['טלית ותפילין', prep], shema: ['קריאת שמע', onlyShema], hallel: ['הלל', onlyHallel], omer: ['ספירת העומר', omer],
    birkat: ['ברכת המזון', birkat], mein: ['ברכה מעין שלוש', mein], asher: ['אשר יצר', asher], nefashot: ['בורא נפשות', nefashot], food: ['ברכות האוכל', food],
    bed: ['קריאת שמע שעל המיטה', bed], way: ['תפילת הדרך', way], candles: ['הדלקת נרות', candles], challah: ['הפרשת חלה', challah], table: ['שולחן ליל שבת', table],
    kiddush: ['קידוש', kiddush], kiddushDay: ['קידוש היום', kiddushDay], havdala: ['הבדלה', havdala], vayiten: ['ויתן לך', vayiten],
    lulav: ['נטילת לולב', lulav], sukkah: ['ישיבה בסוכה', sukkah], levana: ['ברכת הלבנה', levana], chanukah: ['נרות חנוכה', chanukah], megilla: ['ברכות המגילה', megilla],
    ilanot: ['ברכת האילנות', ilanot], chametz: ['ביעור חמץ', chametz], eruv: ['עירוב תבשילין', eruv], simanim: ['סימני ראש השנה', simanim],
    mezuza: ['קביעת מזוזה', mezuza], maakeh: ['מעקה', maakeh], kelim: ['טבילת כלים', kelim], maaser: ['תרומות ומעשרות', maaser], gomel: ['ברכת הגומל', gomel],
    sheva: ['שבע ברכות', sheva], brit: ['ברית מילה', brit], pidyon: ['פדיון הבן', pidyon],
    eliyahu: ['פתיחת אליהו', one('eliyahu', 'פתיחת אליהו', { edot: '7:4-9', sf: '4:14-15' })], zechirot: ['שש זכירות', zechirot],
    ikkarim: ['שלושה עשר עיקרים', one('ikkarim', 'אני מאמין', { edot: '25:3', ash: '105:1-13', sf: '27:2-14' })], manna: ['פרשת המן', S => S.s ? one('manna', 'פרשת המן', { sf: '30:2-10' })(S) : S.add('manna', 'פרשת המן', S.r('t2/16:4-36', { glue: ' ' }), { tag: 'הפסוקים מהתורה' })], chatzot: ['תיקון חצות', chatzot]
  };
})();
