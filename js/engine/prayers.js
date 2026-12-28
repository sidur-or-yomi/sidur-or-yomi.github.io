/* OR.engine 6/9 · prayers
 * The order of every prayer in the three bundled rites, needs() and build().
 * brief: the prayer itself. full: with everything around it. minyan: with what is said in public. */
(() => {
  'use strict';
  const E = globalThis.OR.engine, _ = E._, T = _.text;
  const pick = (S, e, a, s) => S.e ? e : S.a ? a : s;
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_x, i) => a + i);
  const L = n => E.num(n);

  /* A reader that knows the day, the person and the place of prayer. */
  function desk(S, service) {
    const { d, r, add, ps, full, min } = S, V = min ? _.voices(S) : null;
    const k = {
      V, service, holy: d.shabbat || d.yomtov, morning: service === 'shacharit',
      tach: !S.opts.noTachanun && E.tachanun(d, service),
      pub(id, t, fn, o) { if (min) S.pub(id, t, fn(V), o); },
      half: id => k.pub('half-' + id, 'חצי קדיש', v => v.kaddish('half')),
      titkabal: () => k.pub('titkabal', 'קדיש תתקבל', v => v.kaddish('full')),
      mourner: id => k.pub('mourner-' + id, S.e ? 'קדיש יהא שלמא' : 'קדיש יתום', v => v.kaddish('mourner')),
      scholars: id => k.pub('scholars-' + id, S.e ? 'קדיש על ישראל' : 'קדיש דרבנן', v => v.kaddish('scholars')),
      barchu: last => k.pub(last ? 'barchu-end' : 'barchu', last ? 'ברכו למי שאיחרו' : 'ברכו', v => v.barchu(last), last ? { tag: 'לפי המנהג' } : null),
      // Blessings that women of the eastern custom do not say. With a minyan they are shown to follow.
      bless(id, t, parts, o) {
        if (S.woman && !min) { S.clear(); return; }
        add(id, t, parts, S.woman ? { ...o, tag: 'למעקב אחרי הציבור, בלי לברך' } : o);
      },
      psalm(n, id, t, o) { add(id || 'ps-' + n, t || 'תהלים ' + L(n), ps(n), o); }
    };
    return k;
  }

  const twice = s => s + '\n' + s;
  const FEAST = { pesach: [107, '94:2'], shavuot: [68, '95:2'], sukkot: [42, '96:2'], atzeret: [12, '97:2'] };

  function shortForWomen(S, k) {
    const { r, add } = S;
    S.guide('women', 'התפילה בסדר הקצר', 'נשים פטורות מקריאת שמע בזמנה. נהוג לומר את הפסוק הראשון ולקבל עול מלכות שמיים. בסדר המלא מופיעה התפילה כולה.', 'book/sa1/70/1');
    if (k.morning) add('shema', 'שמע ישראל', [r(pick(S, '15:11', '46:3', '13:20')), r(pick(S, '15:12', '46:5', '13:22'))], { tag: 'קבלת עול מלכות שמיים' });
  }

  /* ---------- Shema and its blessings ---------- */
  function shema(S, k) {
    const { r, add, min, e } = S, holy = k.holy, night = k.service === 'arvit';
    const own = !min || S.woman;
    const at = night ? (holy ? { edot: [42, '', 5, 6, 7, 8, 9], ash: [190, 1, 2, 3, 4, 5, 6], sf: [93, 3, 4, 5, 6, 7, 8] } : { edot: [32, '', 5, 6, 7, 8, 9], ash: [139, 2, 3, 5, 6, 7, 8], sf: [38, 10, 11, 13, 14, 15, 16] })
      : holy ? { edot: [58, '', 16, 17, 18, 19, 20], ash: [275, 1, 2, 3, 4, 5, 6], sf: [103, 20, 21, 22, 23, 24, 25] } : { edot: [15, '', 11, 12, 13, 14, 15], ash: [46, 2, 3, 5, 6, 7, 8], sf: [13, 19, 20, 22, 23, 24, 25] };
    const [c, king, x, y, z, w, q] = at[S.rite], p = n => c + ':' + n;
    if (own && (!e || S.woman)) add('el-melech', 'אל מלך נאמן', e ? (S.clear(), 'אֵל מֶלֶךְ נֶאֱמָן.') : r(p(king), { from: 'אל מלך', paren: 'plain' }).replace(/[()]/g, ''), { tag: 'ביחיד', ref: e ? 'book/yy/70/18' : '' });
    add('shema', 'שמע ישראל', r(p(x)));
    add('baruch-shem', 'ברוך שם', r(p(y), { from: 'ברוך' }), { tag: S.d.festival === 'kippur' ? 'בקול' : 'בלחש' });
    add('veahavta', 'ואהבת', r(p(z)));
    add('vehaya', 'והיה אם שמוע', r(p(w)));
    // "Emet" is joined to the last words of the shema. The reader repeats them aloud.
    add('vayomer', 'ויאמר', r(p(q), { upto: '~אני ה׳ אלהיכם' }) + ' אֱמֶת.');
    if (min) k.pub('emet', 'ה׳ אלוהיכם אמת', v => [v.say(_.roles.LEADER, 'ה׳ אֱלֹהֵיכֶם אֱמֶת.', 'book/sa1/61/3')]);
    else if (e || S.woman) add('emet', 'חוזרים', e ? r(holy ? '58:21' : '15:16', { from: 'ה׳ אלהיכם' }) : 'ה׳ אֱלֹהֵיכֶם אֱמֶת.', { tag: 'ביחיד' });
  }

  function morningShema(S, k) {
    const { r, e, a, d } = S, holy = k.holy, b = k.bless;
    if (!holy) {
      if (e) {
        b('yotzer', 'יוצר אור', [r('15:2'), r('15:3')]);
        b('kedushat-yotzer', 'קדושת יוצר', [r('15:5'), r('15:6')]);
        b('ahava', 'אהבת עולם', [r('15:7'), r('15:8'), r('15:9', { from: '~מהר והבא' })]);
      } else if (a) {
        b('yotzer', 'יוצר אור', r('44:1-4'));
        b('kedushat-yotzer', 'קדושת יוצר', r('44:5-8'));
        b('ahava', 'אהבה רבה', r('45:1'));
      } else {
        b('yotzer', 'יוצר אור', r('13:7-10'));
        b('kedushat-yotzer', 'קדושת יוצר', r('13:11-14', { paren: 'plain' }));
        b('ahava', 'אהבת עולם', r('13:16'));
      }
    } else if (e) {
      b('yotzer', 'יוצר אור', [r('58:2'), r('58:3')]);
      b('el-adon', 'אל אדון', [r('58:4'), d.shabbat && r('58:6'), r('58:7'), r('58:8')]);
      b('kedushat-yotzer', 'קדושת יוצר', [r('58:10'), r('58:11')]);
      b('ahava', 'אהבת עולם', [r('58:12'), r('58:13'), r('58:14', { from: '~מהר והבא' })]);
    } else if (a) {
      b('yotzer', 'יוצר אור', d.shabbat ? [r('44:1'), r('273:2')] : [r('44:1'), r('44:2')]);
      b('el-adon', d.shabbat ? 'אל אדון' : 'תתברך צורנו', d.shabbat ? [r('273:3'), r('273:4'), r('44:3'), r('44:4')] : [r('44:3'), r('44:4')]);
      b('kedushat-yotzer', 'קדושת יוצר', r('44:5-8'));
      b('ahava', 'אהבה רבה', r('45:1'));
    } else {
      b('yotzer', 'יוצר אור', d.shabbat ? [r('103:2'), r('103:4')] : [r('103:2'), r('13:8')]);
      b('el-adon', d.shabbat ? 'אל אדון' : 'תתברך צורנו', d.shabbat ? r('103:5-13') : r('103:12-13'));
      b('kedushat-yotzer', 'קדושת יוצר', [r('103:14-17')]);
      b('ahava', 'אהבת עולם', r('103:18', { paren: 'drop' }));
    }
    shema(S, k);
    b('geula-morning', 'אמת ויציב', holy ? r(pick(S, '58:22-24,26', '47:2-9', '103:27-33')) : r(pick(S, '15:17-19,21', '47:2-9', '13:31-38')));
  }

  function eveningShema(S, k) {
    const { r, d, e, a } = S, holy = k.holy, b = k.bless;
    b('maariv', 'המעריב ערבים', r(holy ? pick(S, '42:2', '188:1', '93:1') : pick(S, '32:2', '137:1', '38:7')));
    b('ahava', 'אהבת עולם', r(holy ? pick(S, '42:3', '189:1', '93:2') : pick(S, '32:3', '138:1', '38:8')));
    shema(S, k);
    b('emuna', 'אמת ואמונה', r(holy ? pick(S, '42:11', '191:1-3', '93:10-13') : pick(S, '32:10', '140:2-4', '38:22-24')));
    b('hashkivenu', 'השכיבנו', r(holy ? pick(S, '42:12', '192:1', '93:14') : pick(S, '32:11', '141:2', '38:26')));
    if (d.shabbat) S.add('veshamru', 'ושמרו', r(pick(S, '42:13', '193:1', '93:16'), a || !e ? { from: 'ושמרו' } : null), { special: true });
    if (d.yomtov) S.add('moadim', e ? 'אלה מועדי ה׳' : 'וידבר משה', r(pick(S, '97:4', '193:2', '93:18'), e ? null : { from: 'וידבר' }), { special: true });
  }

  /* ---------- Morning ---------- */
  function openingShacharit(S, k) {
    const { r, add, d, full, min, e, a } = S;
    if (e && full) {
      add('eliyahu', 'פתיחת אליהו', r('7:4-9'), { tag: 'לנוהגים' });
      // One verse of the prayer of Hannah is left out on Shabbat and festivals, as the siddur notes there.
      const verse = /בשבת ויום טוב אין אומרים פסוק זה\s*([^:]*:)/.exec(S.raw('10:2')[0][1]);
      add('chana', 'תפילת חנה', r('10:2', k.holy && verse ? { drop: T.skeleton(verse[1]).s.trim() } : null));
      add('akeda', 'פרשת העקדה', r('11:4,5,7,8,9'));
      add('leolam', 'לעולם יהא אדם', r('11:11,12,14,15,16,17'));
      add('tamid', 'קרבן התמיד', r('11:18,19'));
      add('ketoret', 'פיטום הקטורת', r('12:2-8'));
      add('abaye', 'סדר המערכה', r('12:9'));
      add('ana-bekoach', 'אנא בכוח', r('12:10-16,18'));
      add('ribon', 'רבון העולמים', r('12:19-20'));
      add('eizehu', 'איזהו מקומן', r('12:21-28'));
      add('yishmael', 'ברייתא דרבי ישמעאל', r('12:29-31'));
      k.scholars('opening');
    }
    if (!e && full) {
      add('ma-tovu', 'מה טובו', r(a ? '10:1' : '5:4'));
      add('adon-olam', 'אדון עולם', r(a ? '11:1-10' : '5:6-15'));
      add('yigdal', 'יגדל', r(a ? '12:3,5,7,9,11,13,15,17,19,21,23,25,27' : '5:18,20,22,24,26,28,30,32,34,36,38,40,42'));
      add('akeda', 'פרשת העקדה', r(a ? '14:1-3' : '8:1,2' + (E.tachanun(d, 'shacharit') ? ',4' : '')));
      add('leolam', 'לעולם יהא אדם', r(a ? '15:1-5,7-10' : '8:5-9,11-14'));
      add('kiyor', 'פרשת הכיור ותרומת הדשן', r(a ? '16:2;17:2' : '9:2,4'));
      add('tamid', 'קרבן התמיד', r(a ? '18:2-5' : '9:7-10'));
      add('ketoret', 'פיטום הקטורת', r(a ? '19:1-9' : '9:11-17,19,20'));
      add('abaye', 'סדר המערכה', r(a ? '20:1' : '9:21'));
      add('ana-bekoach', 'אנא בכוח', r(a ? '20:2' : '9:23'));
      add('ribon', 'רבון העולמים', r(a ? '20:3' : '9:24'));
      if (d.rosh) add('rosh-offering', 'ובראשי חודשיכם', r(a ? '20:5' : '9:26'), { special: true, tag: 'ראש חודש' });
      add('eizehu', 'איזהו מקומן', r(a ? '21:2-9' : '9:29,30,31,33,35,37,39,41'));
      add('yishmael', 'ברייתא דרבי ישמעאל', r(a ? '22:1-14' : '10:1,2'));
      k.scholars('opening');
    }
  }

  const isErevPesach = d => d.monthNum === 1 && d.day === 14;
  const eastHodu = (S, k) => {
    const { r, d } = S;
    return [r('13:2-6'), (d.tenDays || (d.monthNum === 7 && d.day === 21)) && S.now(twice(r('13:8'))), twice(r('13:10')), r('13:11'), r('13:12')];
  };
  function psalms(S, k) {
    const { r, add, ps, d, full, min, e, a } = S, holy = k.holy, b = k.bless;
    const toda = !(isErevPesach(d) || d.festival === 'pesach' || (d.monthNum === 7 && d.day === 9));
    if (holy) return sabbathPsalms(S, k);
    if (e) {
      if (full || min) { add('hodu', 'הודו', eastHodu(S, k)); add('ps-67', 'למנצח בנגינות', r('13:15')); }
      b('baruch-sheamar', 'ברוך שאמר', r('14:2', { from: 'ברוך שאמר והיה', upto: '~מהלל בתשבחות' }));
      add('mizmor-letoda', 'מזמור לתודה', r('14:3'));
      add('yehi-chevod', 'יהי כבוד', unmarked(r('14:5')));
      add('ashrei', 'אשרי', r('14:6,7'));
      range(8, 12).forEach((n, i) => add('ps-' + (146 + i), 'תהלים ' + L(146 + i), r('14:' + n)));
      add('baruch-leolam', 'ברוך ה׳ לעולם', r('14:13'));
      add('vayevarech', 'ויברך דוד', r('14:15'));
      add('shira', 'שירת הים', r('14:16-18'));
      b('yishtabach', 'ישתבח', r('14:19'));
      if (d.tenDays) add('ps-130', 'שיר המעלות ממעמקים', r('14:21'), { special: true, tag: 'עשרת ימי תשובה' });
      return;
    }
    if (a) {
      add('ps-30', 'מזמור שיר חנוכת הבית', r('24:2'));
      k.mourner('ps30');
      b('baruch-sheamar', 'ברוך שאמר', r('26:2'));
      add('hodu', 'הודו', r('27:1-4'));
      if (toda) add('mizmor-letoda', 'מזמור לתודה', r('28:2', { paren: 'drop' }));
      add('yehi-chevod', 'יהי כבוד', r('29:2'));
      add('ashrei', 'אשרי', r('30:2'));
      range(31, 35).forEach((c, i) => add('ps-' + (146 + i), 'תהלים ' + L(146 + i), r(c + ':1')));
      add('baruch-leolam', 'ברוך ה׳ לעולם', r('36:2'));
      add('vayevarech', 'ויברך דוד', [r('37:3'), r('38:1-2')]);
      add('shira', 'שירת הים', r('39:2-3'));
      b('yishtabach', 'ישתבח', r('40:1'));
      if (d.tenDays) add('ps-130', 'שיר המעלות ממעמקים', r('41:2'), { special: true, tag: 'עשרת ימי תשובה' });
      return;
    }
    add('hodu', 'הודו', r('11:2-6'));
    add('ps-30', 'מזמור שיר חנוכת הבית', r('11:8'));
    add('hashem-melech', 'ה׳ מלך', [r('11:9,10')]);
    add('ps-67', 'למנצח בנגינות', r('11:11'));
    b('baruch-sheamar', 'ברוך שאמר', r('11:13'));
    if (toda) add('mizmor-letoda', 'מזמור לתודה', r('11:15', { paren: 'drop' }));
    add('yehi-chevod', 'יהי כבוד', r('11:17'));
    add('ashrei', 'אשרי', r('11:19'));
    [21, 23, 25, 27, 29].forEach((n, i) => add('ps-' + (146 + i), 'תהלים ' + L(146 + i), r('11:' + n)));
    add('baruch-leolam', 'ברוך ה׳ לעולם', r('11:31'));
    add('vayevarech', 'ויברך דוד', r('11:34-36'));
    add('shira', 'שירת הים', r('11:38-39'));
    b('yishtabach', 'ישתבח', r('12:2', { paren: 'plain' }));
    if (d.tenDays) add('ps-130', 'שיר המעלות ממעמקים', r('12:4'), { special: true, tag: 'עשרת ימי תשובה' });
  }
  // The single letters printed beside the verses of "Yehi Chevod" are not read.
  const unmarked = s => s.replace(/(^|\s)[שדי](?=\s+[א-ת][\u05b0-\u05bc\u05c1\u05c2])/g, '$1').replace(/^ +/gm, '');

  function sabbathPsalms(S, k) {
    const { r, add, d, e, a } = S, b = k.bless, sat = d.shabbat;
    const each = list => list.forEach(n => k.psalm(n));
    if (e) {
      add('hodu', 'הודו', eastHodu(S, k));
      [[19, 3], [33, 4], [34, 5], [90, 6], [91, 7]].forEach(([n, row]) => add('ps-' + n, 'תהלים ' + L(n), r('56:' + row)));
      const [n, spec] = FEAST[d.festival] || [];
      if (n) add('feast-psalm', 'מזמור החג', r(spec), { special: true, tag: 'תהלים ' + L(n) });
      [[98, 9], [121, 10], [122, 11], [123, 12], [124, 13], [135, 14]].forEach(([m, row]) => add('ps-' + m, 'תהלים ' + L(m), r('56:' + row)));
      add('ps-136', 'הלל הגדול', r('56:15-40'), { tag: 'תהלים קל״ו' });
      b('baruch-sheamar', 'ברוך שאמר', r('57:2', { from: 'ברוך שאמר והיה', upto: '~מהלל בתשבחות' }));
      add('ps-92', sat ? 'מזמור שיר ליום השבת' : 'טוב להודות', r('57:3', sat ? null : { after: 'ליום השבת' }));
      add('ps-93', 'ה׳ מלך', r('57:4'));
      add('yehi-chevod', 'יהי כבוד', unmarked(r('57:5')));
      add('ashrei', 'אשרי', r('57:6,7'));
      range(8, 12).forEach((m, i) => add('ps-' + (146 + i), 'תהלים ' + L(146 + i), r('57:' + m)));
      add('baruch-leolam', 'ברוך ה׳ לעולם', r('57:13'));
      add('vayevarech', 'ויברך דוד', r('57:15'));
      add('shira', 'שירת הים', r('57:16-18'));
      b('nishmat', 'נשמת כל חי', [r('57:20-23'), r('57:24-27', { glue: ' ' }), r('57:28', { upto: 'עבדך משיחך' })]);
      b('yishtabach', 'ישתבח', [r('57:28', { from: '~ובכן' }), { s: r('57:30'), j: ' ' }]);
      if (d.tenDays) add('ps-130', 'שיר המעלות ממעמקים', r('57:32'), { special: true, tag: 'שבת שובה' });
      return;
    }
    if (a) {
      add('ps-30', 'מזמור שיר חנוכת הבית', r('24:2'));
      b('baruch-sheamar', 'ברוך שאמר', r('26:2'));
      add('hodu', 'הודו', r('27:1-4'));
      each([19, 34, 90, 91, 135]);
      k.psalm(136, 'ps-136', 'הלל הגדול', { tag: 'תהלים קל״ו' });
      each([33]);
      k.psalm(92, 'ps-92', 'מזמור שיר ליום השבת');
      k.psalm(93, 'ps-93', 'ה׳ מלך');
      add('yehi-chevod', 'יהי כבוד', r('29:2'));
      add('ashrei', 'אשרי', r('30:2'));
      range(31, 35).forEach((c, i) => add('ps-' + (146 + i), 'תהלים ' + L(146 + i), r(c + ':1')));
      add('baruch-leolam', 'ברוך ה׳ לעולם', r('36:2'));
      add('vayevarech', 'ויברך דוד', [r('37:3'), r('38:1-2')]);
      add('shira', 'שירת הים', r('39:2-3'));
      b('nishmat', 'נשמת כל חי', r('267:1'));
      b('shochen-ad', 'שוכן עד', [r('268:1', { from: 'האל בתעצמות' }), r('268:2', { from: 'שוכן עד מרום' }), r('268:3'), r('268:4')]);
      b('yishtabach', 'ישתבח', r('40:1'));
      if (d.tenDays) add('ps-130', 'שיר המעלות ממעמקים', r('41:2'), { special: true, tag: 'שבת שובה' });
      return;
    }
    add('hodu', 'הודו', r('102:2-5'));
    add('ps-30', 'מזמור שיר חנוכת הבית', r('102:6'));
    add('hashem-melech', 'ה׳ מלך', r('102:8-11'));
    [[19, 12], [33, 13], [34, 14], [90, 15], [91, 16], [98, 17], [121, 18], [122, 19], [123, 20], [124, 21], [135, 22]].forEach(([n, row]) => add('ps-' + n, 'תהלים ' + L(n), r('102:' + row)));
    add('ps-136', 'הלל הגדול', r('102:23-48'), { tag: 'תהלים קל״ו' });
    add('haaderet', 'האדרת והאמונה', r('102:49-70'));
    b('baruch-sheamar', 'ברוך שאמר', r('102:72'));
    add('ps-92', 'מזמור שיר ליום השבת', r('102:73'));
    add('ps-93', 'ה׳ מלך', r('102:74'));
    add('yehi-chevod', 'יהי כבוד', r('102:75'));
    add('ashrei', 'אשרי', r('102:76'));
    range(77, 81).forEach((n, i) => add('ps-' + (146 + i), 'תהלים ' + L(146 + i), r('102:' + n)));
    add('baruch-leolam', 'ברוך ה׳ לעולם', r('102:82'));
    add('vayevarech', 'ויברך דוד', r('102:84,86'));
    add('shira', 'שירת הים', r('102:87-88'));
    b('nishmat', 'נשמת כל חי', r('102:90'));
    b('shochen-ad', 'שוכן עד', r('102:92,94,96,97'));
    b('yishtabach', 'ישתבח', r('102:98'));
    if (d.tenDays) add('ps-130', 'שיר המעלות ממעמקים', r('102:100'), { special: true, tag: 'שבת שובה' });
  }

  /* Hallel. half: on the new month and the last days of Pesach, two passages are left out. */
  function hallel(S, k) {
    const { d, r, add, e, a, f, woman } = S;
    if (!d.hallel) return;
    const whole = d.hallel === 'full', tag = whole ? 'הלל שלם' : 'הלל בדילוג';
    // Eastern custom: no blessing on the partial Hallel. Women of that custom do not bless on either.
    const bless = !woman && (whole || !e);
    const first = pick(S, '85:5', '375:1', '132:3');
    if (bless) add('hallel-blessing', 'ברכת ההלל', r(first, { from: 'ברוך אתה' }), { special: true, tag });
    else S.guide('hallel-custom', tag, (!whole ? 'במנהג עדות המזרח אומרים את ההלל בדילוג בלי ברכה.' : 'במנהג זה נשים אומרות הלל בלי ברכה.') + ' יש קהילות שנוהגות אחרת.', whole ? 'book/yy/68/36' : 'book/sa1/422/2', { special: true });
    const part = (id, t, spec, o) => add(id, t, r(spec, o));
    if (e) {
      part('hallel-113', 'הללו עבדי ה׳', '85:6');
      part('hallel-114', 'בצאת ישראל', '85:7');
      if (whole) part('hallel-115a', 'לא לנו', '85:9');
      part('hallel-115b', 'ה׳ זכרנו', '85:10');
      if (whole) part('hallel-116a', 'אהבתי', '85:12');
      part('hallel-116b', 'מה אשיב', '85:13');
      part('hallel-117', 'הללו את ה׳', '85:14');
      part('hallel-118', 'הודו לה׳', '85:15-18');
      add('hallel-odecha', 'מן המצר', r('85:19-23'));
      // The siddur leaves the closing passage out when Hallel is not said in full.
      if (whole) add('hallel-end', 'יהללוך', r('85:25', bless ? null : { before: 'ברוך אתה' }));
    } else if (a) {
      const p = (id, t, n, x, y) => add(id, t, S.ps(n, x, y));
      p('hallel-113', 'הללו עבדי ה׳', 113);
      p('hallel-114', 'בצאת ישראל', 114);
      if (whole) p('hallel-115a', 'לא לנו', 115, 1, 11);
      p('hallel-115b', 'ה׳ זכרנו', 115, 12, 18);
      if (whole) p('hallel-116a', 'אהבתי', 116, 1, 11);
      p('hallel-116b', 'מה אשיב', 116, 12, 19);
      p('hallel-117', 'הללו את ה׳', 117);
      p('hallel-118', 'הודו לה׳', 118, 1, 20);
      const v = n => S.ps(118, n, n);
      add('hallel-odecha', 'אודך', [...[21, 22, 23, 24].map(n => twice(v(n))), ...anna(v(25)), ...[26, 27, 28, 29].map(n => twice(v(n)))]);
      add('hallel-end', 'יהללוך', r('382:1-2', bless ? null : { before: 'ברוך אתה' }));
    } else {
      part('hallel-113', 'הללו עבדי ה׳', '132:4');
      part('hallel-114', 'בצאת ישראל', '132:5');
      if (whole) part('hallel-115a', 'לא לנו', '132:7');
      part('hallel-115b', 'ה׳ זכרנו', '132:8');
      if (whole) part('hallel-116a', 'אהבתי', '132:10');
      part('hallel-116b', 'מה אשיב', '132:11');
      part('hallel-117', 'הללו את ה׳', '132:12');
      part('hallel-118', 'הודו לה׳', '132:13,15,17,19');
      part('hallel-odecha', 'מן המצר', '132:21-24');
      add('hallel-end', 'יהללוך', r('132:25', bless ? null : { before: 'ברוך אתה' }));
    }
  }
  // "אנא ה׳ הושיעה נא" twice and then "אנא ה׳ הצליחה נא" twice.
  const anna = s => { const i = T.locate(s, '~אנא'.slice(1), true)[0], x = s.slice(0, i).trim(), y = s.slice(i).trim(); return [twice(x), twice(y)]; };

  /* Avinu Malkenu. Edot in the ten days, Ashkenaz and Sefard on public fasts too. */
  function avinu(S, k) {
    const { d, r, add, e, a } = S;
    if (!d.weekdayAmida || d.tisha || !k.tach || !(d.tenDays || (!e && d.fast))) return;
    const ten = d.tenDays, tag = ten ? 'עשרת ימי תשובה' : 'תענית ציבור';
    if (e) add('avinu', 'אבינו מלכנו', r(k.morning ? '16:75-106' : '28:74-105'), { special: true, tag });
    else if (a) add('avinu', 'אבינו מלכנו', r('71:2-4,' + (ten ? 5 : 6) + ',7-20,' + (ten ? '22-26' : '28-32') + ',33-53'), { special: true, tag });
    else add('avinu', 'אבינו מלכנו', r('16:2-4,' + (ten ? 6 : 8) + ',9-22,' + (ten ? '24-28' : '30-34') + ',35-55'), { special: true, tag });
  }

  /* Tachanun with its additions for Monday and Thursday. */
  function tachanun(S, k) {
    const { d, r, add, full, min, e, a, f } = S, monday = k.morning && [1, 4].includes(d.weekday), V = k.V;
    if (!k.tach) {
      if (e && min && !d.tisha && (!d.hallel || !k.morning)) add('yehi-shem', 'יהי שם', r(k.morning ? '16:108' : '28:107', { before: 'ואחר כך אומר' }));
      return;
    }
    if (min && k.morning && d.fast && !d.tisha) {
      const i = { 'צום גדליה': 0, 'עשרה בטבת': 1, 'תענית אסתר': 2, 'צום י״ז בתמוז': 3 }[d.fast];
      const ref = e ? 'book/edot/' + (120 + i) + '/1' : a ? 'book/ash/' + (428 + i) + '/1' : ['book/sa1/566/4', 'book/sf/196/1', 'book/sf/197/1', 'book/sf/200/1'][i];
      S.guide('slichot', 'סליחות', 'ביום תענית מוסיפים סליחות. סדר הפיוטים משתנה מקהילה לקהילה, והנוסח שבסידור פתוח בקישור.', ref, { special: true, tag: d.fast });
    }
    avinu(S, k);
    if (f && !min) return;
    if (e) {
      const c = k.morning ? 17 : 29;
      add('vidui', 'וידוי', r(c + ':2'));
      if (min) S.pub('attributes', 'י״ג מידות', V.attributes());
      add('nefilat-apayim', 'נפילת אפיים', r(c + ':7'), { tag: 'תהלים כ״ה' });
      if (full || min) add('tachanun-more', 'סיום התחנון', r(c + ':8-10'));
      if (monday && (full || min)) {
        if (min) S.pub('monday', 'תחנונים לשני ולחמישי', range(15, 33).map(n => V.line(_.roles.ALL, '17:' + n)));
        else add('monday', 'תחנונים לשני ולחמישי', r('17:17,20,23-33'), { tag: 'ביחיד, בלי י״ג מידות' });
      }
      return;
    }
    if (a) {
      if (min) S.pub('attributes', 'וידוי וי״ג מידות', [V.note('בקהילות אשכנז רבות לא אומרים כאן וידוי וי״ג מידות. נוהגים כמנהג המקום.', 'book/ash/70/1'), V.line(_.roles.ALL, '70:2'), V.line(_.roles.ALL, '70:3'), V.line(_.roles.ALL, '70:4'), ...V.attributes()], { tag: 'לנוהגים' });
      if (monday) add('monday', 'והוא רחום', r('72:2-8'), { tag: 'שני וחמישי' });
      add('nefilat-apayim', 'תחנון', r('73:1-2'));
      if (monday && (full || min)) add('monday-more', 'המשך לשני ולחמישי', r('74:1-11'));
      add('shomer', 'שומר ישראל', r('75:1-5'));
      return;
    }
    add('vidui', 'וידוי', r('15:3-5'));
    if (min) S.pub('attributes', 'י״ג מידות', V.attributes());
    add('nefilat-apayim', 'תחנון', r('15:12-14'));
    if (monday && (full || min)) add('monday', 'והוא רחום', r('17:3-20', { paren: 'plain' }), { tag: 'שני וחמישי' });
    add('shomer', 'שומר ישראל', r('17:21-25'));
  }

  const readings = (S, service) => E.leyning ? E.leyning(S.d.iso, { walled: S.d.walled, service, rite: S.rite }) : null;
  /* Reading of the Torah, to follow inside the congregation. */
  function torah(S, k) {
    if (!S.min) return false;
    const { d, e, a } = S, V = k.V, R = readings(S, k.service);
    if (!R) return false;
    S.pub('torah-out', 'הוצאת ספר תורה', [V.note(R.title + '. ' + ['', '', '', 'שלושה', 'ארבעה', 'חמישה', 'שישה', 'שבעה', 'שמונה'][R.aliyot.length] + ' עולים.' + (R.note ? ' ' + R.note : ''), R.src), ...V.torahOut(k.service)]);
    if (e) S.pub('lifting', 'הגבהת ספר התורה', V.lifting());
    const lines = [{ ...V.note('העולים מברכים לפני הקריאה ואחריה. הטקסט כאן נועד למעקב. קוראים מתוך ספר התורה.', 'book/sa1/141/2') }, ...V.aliyaBefore().map((l, i) => i ? l : { ...l, label: 'ברכה לפני הקריאה' }), ...V.aliyaAfter().map((l, i) => i ? l : { ...l, label: 'ברכה אחרי הקריאה' })];
    S.pub('aliya', 'ברכות העולה לתורה', lines);
    const follow = R.aliyot.map((x, i) => ({ role: 'בעל הקורא', label: x.name, text: textOf(S, x.ref) || x.label, ref: x.path, n: i + 1 }));
    if (R.maftir) follow.push({ role: 'בעל הקורא', label: 'מפטיר', text: textOf(S, R.maftir.ref) || R.maftir.label, ref: R.maftir.path });
    S.pub('reading', 'קריאת התורה', follow, { tag: R.title });
    if (k.morning) S.pub('torah-half', 'חצי קדיש על התורה', V.kaddish('torah'));
    if (!e) S.pub('lifting', 'הגבהת ספר התורה', V.lifting());
    if (R.haftara.length) S.pub('haftara', 'הפטרה', [...V.haftara().slice(0, 2), ...R.haftara.map(x => ({ role: 'המפטיר', label: x.label, text: textOf(S, x.ref) || x.label, ref: x.path })), ...V.haftara().slice(2)], { tag: R.haftara.map(x => x.label).join(', ') });
    if (k.morning && !e && !k.holy && [1, 4].includes(d.weekday) && k.tach) S.pub('rolling', 'יהי רצון בשעת הגלילה', V.rolling());
    if (k.morning && d.shabbat && !e) S.pub('yekum-purkan', 'יקום פורקן', (a ? ['303:1', '303:2', '303:3'] : ['114:21', '114:23', '114:24']).map(x => V.line(x === '303:1' || x === '114:21' ? _.roles.ALL : _.roles.LEADER, x)));
    else if (k.morning && k.holy && e) S.pub('mi-sheberach', 'מי שברך לקהל', [V.line(_.roles.LEADER, '67:3', S.ten ? null : { drop: 'ויכתבכם האל…חיים טובים' })]);
    if (k.morning && e) S.pub('fast-call', 'הכרזת הצום', V.fastCall(), { special: true });
    if (k.morning && d.blessMonth) S.pub('new-month', 'ברכת החודש', V.newMonth(), { special: true, tag: d.blessMonth });
    return true;
  }
  // The words of a passage when its book is loaded. A missing book never stops the prayer.
  function textOf(S, ref) {
    const [id, c1, v1, c2, v2] = ref, packs = S.ctx.packs, book = typeof packs === 'function' ? quiet(() => packs(id)) : packs && packs[id];
    if (!book || (S.d.shabbat || S.d.yomtov)) return '';
    const out = [];
    for (let c = c1; c <= c2; c++) for (let v = c === c1 ? v1 : 1; v <= (c === c2 ? v2 : book[c - 1].length); v++) {
      const row = book[c - 1] && book[c - 1][v - 1];
      if (!row) return '';
      out.push(T.say(T.row(book, id, c, v), S.st, []));
    }
    return out.join('\n');
  }
  const quiet = fn => { try { return fn(); } catch (x) { return null; } };

  /* The song of the day and what follows it. */
  function dayPsalms(S, k, id) {
    const { d, r, add, e, a, full } = S, w = d.weekday;
    if (d.shabbat) {
      add(id || 'day-psalm', 'שיר של יום', e ? r('71:4') : [S.a ? '' : r('104:62'), S.a ? S.ps(92) : r('104:63')], { tag: 'שבת' });
    } else {
      const n = [24, 48, 82, 94, 81, 93][w];
      if (e) add(id || 'day-psalm', 'שיר של יום', [r('22:' + (3 + 2 * w)), r('22:' + (4 + 2 * w), w === 5 ? null : { before: 'וממשיך הושיענו' }), w !== 5 && r('22:14', { from: 'הושיענו' })], { tag: E.weekdays[w] + ' · תהלים ' + L(n) });
      else add(id || 'day-psalm', 'שיר של יום', [r(a ? '96:' + (3 + 3 * w) : '21:' + (3 + 4 * w)), r(a ? '96:' + (4 + 3 * w) : '21:' + (4 + 4 * w)), !a && r('21:25')], { tag: E.weekdays[w] + ' · תהלים ' + L(n) });
    }
    if (d.rosh) add('ps-104', 'ברכי נפשי', r(pick(S, '89:3', '97:2-8', '22:2-8')), { special: true, tag: 'ראש חודש' });
    if (e) {
      if (d.chanukah) add('ps-chanukah', 'מזמור שיר חנוכת הבית', r('22:20'), { special: true, tag: 'חנוכה' });
      else if (d.purim || d.fast === 'תענית אסתר') add('ps-22', 'על איילת השחר', r('22:22'), { special: true, tag: d.purim ? 'פורים' : d.fast });
      else if (d.fast && d.monthNum === 4) add('ps-79', 'מזמור לאסף', r('22:24'), { special: true, tag: d.fast });
      else if (d.fast && [7, 10].includes(d.monthNum) && !d.yomtov) add('ps-83', 'שיר מזמור לאסף', r('22:16'), { special: true, tag: d.fast });
      else if (d.monthNum === 7 && d.day === 11) add('ps-85', 'למנצח לבני קרח', r('22:18'), { special: true, tag: 'למחרת יום הכיפורים' });
    }
  }
  // Psalm 27 from the beginning of Elul to Hoshana Rabba.
  const season27 = d => d.monthNum === 6 || (d.monthNum === 7 && d.day <= 21) || (d.monthNum === 5 && d.day === 30);
  const ledavid = S => S.add('ps-27', 'לדוד ה׳ אורי', S.r(pick(S, '24:6', '98:2', '23:2')), { special: true, tag: 'מאלול עד הושענא רבה' });

  const aleinu = (S, k) => S.add('aleinu', 'עלינו לשבח', S.r(pick(S, { shacharit: '24:2-4', mincha: k.holy ? '77:2-3' : '30:2-4', arvit: k.holy ? '44:2-3' : '34:2-4', musaf: k.holy ? '71:2-3' : '24:2-4' }[k.service], '94:1-2', '25:2-3'), { paren: 'plain' }));
  function incense(S, k) {
    const { r, add, e, a } = S;
    if (e) { add('kave', 'קווה אל ה׳', r('23:2-3')); add('ketoret-end', 'פיטום הקטורת', r('23:5-12')); }
    else if (a) { add('kave', 'אין כאלוהינו', r('99:1-3', { paren: 'drop' })); add('ketoret-end', 'פיטום הקטורת', r('100:1-4')); }
    else { add('kave', 'אין כאלוהינו', r('24:1-2')); add('ketoret-end', 'פיטום הקטורת', r('24:3-6,8-11')); }
    k.scholars('end');
    if (!k.holy) k.barchu(true);
  }

  function uvaLetzion(S, k, spec) {
    const { r, add, d, e, a, min } = S;
    const all = spec || pick(S, d.rosh || d.chol ? '86:2-3' : '20:2-3', '92:2-11', '19:6-16');
    const V = k.V, megilla = (d.megillah != null ? d.megillah : d.purim) && min;
    if (d.tisha) {
      const text = r(all), a0 = T.cut(text, { before: 'ואני זאת' }), b0 = T.cut(text, { from: 'ואתה קדוש' });
      add('uva-letzion', 'ובא לציון', [a0, b0], { tag: 'בלי ״ואני זאת בריתי״', special: true });
      return;
    }
    if (megilla && e) {
      add('uva-letzion', 'ובא לציון', r(all, { before: 'ואתה קדוש' }));
      S.pub('megilla', 'מקרא מגילה', [V.note('שומעים את כל המגילה מתוך מגילה כשרה, בלי להחסיר מילה.', 'book/sa1/690/3')], { special: true });
      add('kedusha-desidra', 'ואתה קדוש', r(all, { from: 'ואתה קדוש' }));
      return;
    }
    add('uva-letzion', 'ובא לציון', r(all));
  }

  function shacharit(S) {
    const k = desk(S, 'shacharit'), { d, r, add, full, min, e, a, f } = S, holy = k.holy;
    const more = !!(d.rosh || holy || d.chol);
    if (f && !full && !min) { shortForWomen(S, k); _.amida(S, 'shacharit'); return; }
    if (S.woman && !min) S.guide('women', 'התפילה במנהג הבית', 'במנהג זה נשים אומרות פסוקי דזמרה ושמע בלי הברכות. לכן הברכות לא מופיעות כאן. יש קהילות שנוהגות אחרת.', 'book/yy/68/36');
    openingShacharit(S, k);
    psalms(S, k);
    if (min) { k.half('yotzer'); k.barchu(); }
    morningShema(S, k);
    _.amida(S, 'shacharit');
    if (min) S.pub('repetition', 'חזרת הש״ץ', k.V.repetition('shacharit'));
    if (d.hallel) {
      if (d.festival === 'sukkot' && !d.shabbat && !f) S.guide('lulav-now', 'נטילת לולב', 'נוטלים את ארבעת המינים לפני ההלל. סדר הברכות נמצא בתפילת ״נטילת לולב״.', 'pray/lulav', { special: true });
      hallel(S, k);
      if (min && d.festival === 'sukkot') S.guide('hoshanot', 'הושענות', 'יש קהילות שמקיפות עכשיו ויש אחרי מוסף. הנוסח של היום פתוח בקישור.', e ? 'book/edot/99/278' : a ? 'book/ash/417/1' : 'book/sf/168/1', { special: true });
    } else tachanun(S, k);
    if (f && !full && !min) return;
    if (min) more ? k.titkabal() : k.half('tachanun');
    if (!holy && more && S.s && min) { dayPsalms(S, k); k.mourner('day'); }
    const read = torah(S, k), back = () => read && S.pub('torah-back', 'החזרת ספר התורה', k.V.torahBack('shacharit'));
    if (a && !holy) back();
    if (d.tisha) S.guide('kinot', 'קינות', 'אחרי קריאת התורה יושבים ואומרים קינות. הנוסח משתנה מקהילה לקהילה.', 'book/sa1/559/5', { special: true, tag: 'תשעה באב' });
    if (min && (d.megillah != null ? d.megillah : d.purim) && !e) S.pub('megilla', 'מקרא מגילה', [k.V.note('שומעים את כל המגילה מתוך מגילה כשרה, בלי להחסיר מילה.', 'book/sa1/690/3')], { special: true });
    if (holy) {
      if (full || min) {
        if (S.full && d.shabbat && !e && !d.rosh && !d.chol && E.tachanun(day(E.add(d.iso, 1)), 'shacharit')) add('av-harachamim', 'אב הרחמים', r(a ? '308:2' : '117:2'), { tag: 'לפי מנהג המקום' });
        add('ashrei-2', 'אשרי', e ? r('68:3-4') : r(a ? '30:2' : '102:76'));
      }
      back();
      k.half('musaf');
      S.guide('to-musaf', 'ממשיכים למוסף', f ? 'תפילת מוסף נמצאת בנפרד, לנוהגות לאומרה.' : 'אחרי שחרית מתפללים מוסף.', 'pray/musaf');
      return;
    }
    add('ashrei-2', 'אשרי', e ? r('19:3-4') : r(a ? '90:1' : '19:1'));
    if (k.tach) add('lamnatzeach', 'למנצח', r(pick(S, '19:6', '91:2', '19:4')), { tag: 'תהלים כ׳' });
    uvaLetzion(S, k);
    if (more) {
      if (e && (full || min)) add('beit-yaakov', 'בית יעקב', r('86:4-5'));
      if (e && min) { dayPsalms(S, k); }
      if (!a) back();
      k.half('musaf');
      S.guide('to-musaf', 'ממשיכים למוסף', d.rosh ? (f ? 'תפילת מוסף של ראש חודש נמצאת בנפרד, לנוהגות לאומרה.' : 'חולצים את התפילין ומתפללים מוסף של ראש חודש.') : 'מתפללים מוסף של המועד.', 'pray/musaf', { special: true });
      return;
    }
    if (min) d.tisha ? k.pub('closing', 'קדיש שלם בלי תתקבל', v => v.kaddish('closing')) : k.titkabal();
    if (!a) back();
    closing(S, k);
  }
  const day = iso => E.day(iso);
  /* The end of the morning, after shacharit or after musaf. */
  function closing(S, k) {
    const { d, r, add, full, min, e, a } = S, more = full || min, holy = k.holy, musaf = k.service === 'musaf';
    if (!more || (d.tisha && k.morning)) { aleinu(S, k); if (min && !e) k.mourner('aleinu'); return; }
    if (a) {
      if (holy) { incense(S, k); aleinu(S, k); k.mourner('aleinu'); }
      else { aleinu(S, k); k.mourner('aleinu'); }
      dayPsalms(S, k);
      if (season27(d)) ledavid(S);
      k.mourner('day');
      if (!holy && full) incense(S, k);
      if (full && !holy) { add('zechirot', 'שש זכירות', r('103:2,4,6,8,10,12'), { tag: 'לנוהגים' }); }
      return;
    }
    if (!holy && !musaf) {
      if (k.tach) add('ps-86', 'תפילה לדוד', r(e ? '21:3' : '20:2'), { tag: 'תהלים פ״ו' });
      add('beit-yaakov', 'בית יעקב', r(e ? '21:4-5' : '20:3-4'));
    }
    if (!(musaf && !holy && min)) dayPsalms(S, k);
    else if (d.rosh && e) add('ps-104', 'ברכי נפשי', r('89:3'), { special: true, tag: 'ראש חודש' });
    if (musaf && e && d.chol) { const [n, spec] = FEAST[d.festival]; add('feast-psalm', 'מזמור החג', r(spec), { special: true, tag: 'תהלים ' + L(n) }); }
    if (season27(d)) ledavid(S);
    k.mourner('day');
    if (!holy) incense(S, k);
    else if (e) { add('kave', 'קווה אל ה׳', r('23:2-3')); add('ketoret-end', 'פיטום הקטורת', r('70:2-9')); k.scholars('end'); }
    else { add('kave', 'אין כאלוהינו', r('118:65-66')); add('ketoret-end', 'פיטום הקטורת', r('118:67-70')); k.scholars('end'); }
    aleinu(S, k);
    if (S.s) k.mourner('aleinu');
  }

  function musaf(S) {
    const k = desk(S, 'musaf'), { d, r, add, full, min, e } = S;
    if (d.winter !== d.winterMorning) S.guide('season', d.winter ? 'מתחילים ״משיב הרוח״' : 'מתחילים ״מוריד הטל״', 'השינוי מתחיל אחרי ההכרזה בציבור. ביחיד ממתינים לשעה שבה הציבור כבר הכריז.', 'book/sa1/114/2', { special: true });
    _.amida(S, 'musaf');
    if (min) S.pub('repetition', 'חזרת הש״ץ', k.V.repetition('musaf'));
    if (S.f && !full && !min) return;
    if (min && e) add('yehi-shem', 'יהי שם', r(k.holy ? '69:55' : '88:43'));
    if (min) k.titkabal();
    if (full && e && k.holy) add('kol-yisrael', 'כל ישראל', r('69:61-63'));
    closing(S, k);
  }

  function mincha(S) {
    const k = desk(S, 'mincha'), { d, r, add, full, min, e, a, f } = S, holy = k.holy;
    if (f && !full && !min) { _.amida(S, 'mincha'); return; }
    if (full && !holy) {
      if (e) { add('ps-84', 'למנצח על הגיתית', r('27:3')); add('tamid', 'קרבן התמיד', r('27:4')); add('ketoret', 'פיטום הקטורת', r('27:5-11')); }
      else if (!a) { add('tamid', 'קרבן התמיד', r('9:7-10')); add('ketoret', 'פיטום הקטורת', r('9:11-17,19,20')); }
    } else if (full && e) { add('ps-84', 'למנצח על הגיתית', r('27:3')); add('tamid', 'קרבן התמיד', r('27:4')); add('ketoret', 'פיטום הקטורת', r('27:5-11')); }
    add('ashrei', 'אשרי', r(e ? '27:12-13' : a ? '106:1' : '33:23'));
    if (holy) add('uva-letzion', 'ובא לציון', r(pick(S, '75:2-3', '92:2-11', '122:14')));
    if (min) {
      const R = readings(S, 'mincha');
      if (e && !holy) add('tikon', 'תיכון תפילתי', r('27:14'));
      if (R && (holy || !e)) k.half('torah');
      if (d.shabbat) add('vaani-tefilati', 'ואני תפילתי', e ? twice(r('75:7', { upto: 'ישעך' })) : r(a ? '343:1' : '122:21'));
      if (torah(S, k)) S.pub('torah-back', 'החזרת ספר התורה', k.V.torahBack('mincha'));
      k.half('amida');
    }
    _.amida(S, 'mincha');
    if (min) S.pub('repetition', 'חזרת הש״ץ', k.V.repetition('mincha'));
    if (d.monthNum === 7 && d.day === 9) S.guide('erev-kippur', 'וידוי של ערב יום הכיפורים', 'במנחה של ערב יום הכיפורים מוסיפים וידוי אחרי העמידה. אומרים אותו מהמחזור.', 'book/sa1/607/1', { special: true });
    if (holy) {
      if (d.shabbat && !d.yomtov) {
        const next = E.tachanun(day(E.add(d.iso, 1)), 'shacharit') && !d.rosh && !d.chol && !d.chanukah && !d.purim;
        if (next) add('tzidkatcha', 'צדקתך', r(pick(S, '76:37', '366:2-4', '123:51')), { tag: 'לא בימים שאין בהם תחנון' });
        else if (e) add('yehi-shem', 'יהי שם', r('76:39'));
        if (S.full && e) add('ps-111', 'הללויה אודה ה׳', r('76:45'));
      }
      k.titkabal();
    } else {
      tachanun(S, k);
      k.titkabal();
      /* המזמור שלפני עלינו נאמר גם ביחיד, ולכן הוא בסדר הקצר גם כן */
      if (e) {
        if (d.chol) add('feast-psalm', 'מזמור החג', r(FEAST[d.festival][1]), { special: true, tag: 'במקום למנצח, לנוהגים' });
        else if (d.weekday === 5) add('ps-93', 'ה׳ מלך', r('29:19'), { tag: 'ערב שבת' });
        else add('ps-67', 'למנצח בנגינות', r('29:17'));
        if (d.fast) add('ps-102', 'תפילה לעני', r('29:21'), { special: true, tag: d.fast });
        k.mourner('day');
      }
    }
    if (S.s && season27(d) && (full || min)) ledavid(S);
    aleinu(S, k);
    if (!e) k.mourner('aleinu');
  }

  function kabbalatShabbat(S, k) {
    const { r, add, d, e, a, full, min } = S;
    if (!d.shabbat) return;
    const short = d.yomtov || d.chol || day(E.add(d.iso, -1)).yomtov;
    if (!short) {
      if (e) [[95, 2], [96, 3], [97, 4], [98, 5], [99, 6]].forEach(([n, x]) => add('ps-' + n, 'תהלים ' + L(n), r('40:' + x)));
      else if (a) [[95, '174:2'], [96, '175:1'], [97, '176:1'], [98, '177:1'], [99, '178:1']].forEach(([n, x]) => add('ps-' + n, 'תהלים ' + L(n), r(x)));
      else [[95, 1], [96, 2], [97, 3], [98, 4], [99, 5]].forEach(([n, x]) => add('ps-' + n, 'תהלים ' + L(n), r('91:' + x)));
    }
    if (e) add('ps-29', 'מזמור לדוד', r('40:8', { before: 'אנא בכח' }), { tag: 'תהלים כ״ט, בעמידה' });
    else add('ps-29', 'מזמור לדוד', r(a ? '179:1' : '91:7'), { tag: 'תהלים כ״ט' });
    if (!short || e) add('ana-bekoach', 'אנא בכוח', e ? r('40:8', { from: 'אנא בכח' }) : r(a ? '180:1' : '91:8-15'));
    const refrain = s => s.replace(/:?\s*לְכָה[.:]?$/, ':');
    if (e) add('lecha-dodi', 'לכה דודי', [r('40:9'), ...range(10, 17).map(n => refrain(r('40:' + n))), r('40:18').replace(/\s*לְכָה[.:]?$/, ''), r('40:20'), r('40:21'), r('40:22'), r('40:24')]);
    else if (a) add('lecha-dodi', 'לכה דודי', r('181:1-' + S.count('181')));
    else add('lecha-dodi', 'לכה דודי', r('91:17,19,21' + (d.chol || d.yomtov ? '' : ',24,26,28,30,32') + ',34,37'));
    add('ps-92', 'מזמור שיר ליום השבת', r(pick(S, '40:25', '182:1', '91:39')));
    add('ps-93', 'ה׳ מלך', r(pick(S, '40:26', '183:1', '91:40')));
    k.mourner('kabbalat');
    const lights = !d.yomtov && !d.chol && !day(E.add(d.iso, -1)).yomtov;
    if (full && lights) {
      if (e) { add('bame', 'במה מדליקין', [r('40:27'), r('40:29')]); add('rabbi-elazar', 'אמר רבי אלעזר', r('40:30')); k.scholars('bame'); }
      else if (a) { add('bame', 'במה מדליקין', r('185:1-' + S.count('185'))); k.scholars('bame'); }
      else add('kegavna', 'כגוונא', r('92:2-3', { before: '~ולומר' }), { tag: 'במקום במה מדליקין' });
    }
  }

  function arvit(S) {
    const k = desk(S, 'arvit'), { d, r, add, full, min, e, a, f } = S, holy = k.holy;
    if (f && !full && !min) { S.guide('women', 'התפילה בסדר הקצר', 'תפילת ערבית היא רשות לנשים. בסדר המלא מופיעים גם שמע והתפילה שסביבו.', 'book/mb/108/4'); _.amida(S, 'arvit'); return; }
    if (full || min) kabbalatShabbat(S, k);
    if (!holy) {
      if (min && e) {
        if (d.rosh) add('ps-104', 'ברכי נפשי', r('31:3'), { special: true, tag: 'ליל ראש חודש, לנוהגים' });
        add('tzevaot', 'ה׳ צבאות עמנו', r('31:5'));
        k.half('barchu');
      }
      if (!S.woman || min) add('vehu-rachum', 'והוא רחום', r(pick(S, '31:8', '135:2', '38:2')));
    } else if (min && e) { add('yimloch', 'ימלוך ה׳', r('41:4')); k.half('barchu'); }
    if (min) k.barchu();
    if (S.woman && !min) S.guide('women', 'התפילה במנהג הבית', 'במנהג זה נשים קוראות שמע בלי הברכות שלפניו ואחריו. לכן הן לא מופיעות כאן. יש קהילות שנוהגות אחרת.', 'book/yy/68/36');
    eveningShema(S, k);
    if (min) k.half('amida');
    _.amida(S, 'arvit');
    const motzash = d.weekday === 0 && d.havdala && !d.tisha && !range(0, 5).some(i => day(E.add(d.iso, i)).yomtov);
    if (f && !full && !min) return;
    if (d.shabbat && (full || min)) {
      add('vayechulu', 'ויכולו', r(pick(S, '43:35', '203:2', '95:2')), { tag: 'בעמידה' });
      if (min && !(d.festival === 'pesach' && d.day === 15)) S.pub('magen-avot', 'מעין שבע', [
        k.V.line(_.roles.LEADER, pick(S, '43:37', '204:2', '95:3'), e ? { before: 'מגן אבות' } : a ? null : { from: 'ברוך אתה' }),
        { role: _.roles.ALL, text: sheva(S), ref: k.V.addr(pick(S, '43:37', '204:4', '95:4')) },
        ...k.V.with_(_.roles.LEADER, pick(S, '43:38', '204:5', '95:5'), e || a ? null : { from: 'אלהינו ואלהי' })]);
    }
    if (d.festival === 'pesach' && d.day === 15 && (full || min)) S.guide('hallel-night', 'הלל בליל הסדר', 'יש קהילות שאומרות הלל שלם אחרי ערבית, עם ברכה או בלעדיה. נוהגים כמנהג הבית.', 'book/sa1/487/4', { special: true });
    if (min && d.tisha) {
      k.titkabal();
      S.guide('eicha', 'מגילת איכה', 'יושבים על הארץ, שומעים את מגילת איכה ואומרים קינות.', 'book/sa1/559/2', { special: true, tag: 'ליל תשעה באב' });
    } else if (min && (d.megillah != null ? d.megillah : d.purim)) {
      e ? k.half('megilla') : k.titkabal();
      S.pub('megilla', 'מקרא מגילה', [k.V.note('שומעים את כל המגילה מתוך מגילה כשרה, בלי להחסיר מילה.', 'book/sa1/690/3')], { special: true });
      add('kedusha-desidra', 'ואתה קדוש', r(pick(S, '33:60-61', '165:3-11', '40:6-11')));
      k.pub('closing', e ? 'קדיש תתקבל' : 'קדיש שלם בלי תתקבל', v => v.kaddish(e ? 'full' : 'closing'));
      if (e) add('ps-124', 'שיר המעלות לדוד', S.ps(124));
    } else {
      if (motzash && min) k.half('motzash');
      if (motzash && (full || min)) add('motzash', 'ויהי נועם ואתה קדוש', r(pick(S, '33:58-61', '165:1-11', '40:4-11')), { special: true, tag: 'מוצאי שבת' });
      k.titkabal();
    }
    if (d.tisha && min) { add('kedusha-desidra', 'ואתה קדוש', r(pick(S, '33:60-61', '165:3-11', '40:6-11'))); k.pub('closing', 'קדיש שלם בלי תתקבל', v => v.kaddish('closing')); }
    if (!d.tisha && (full || min)) {
      if (e && holy) {
        if (d.shabbat) add('ps-23', 'ה׳ רועי', r('43:44'));
        if (d.yomtov) add('feast-night', 'מזמור החג', r(d.festival === 'pesach' ? '98:64' : '98:66'), { special: true });
      } else if (e) add('ps-121', 'שיר למעלות', r('33:67'));
      else if (S.s && min && !holy) add('ps-121', 'שיר למעלות', r('39:105'), { tag: 'לנוהגים' });
      if (!a) { k.mourner('day'); k.barchu(true); }
    }
    /* גם ביחיד ובסדר הקצר */
    if (e && !holy && !d.tisha && !full && !min) add('ps-121', 'שיר למעלות', r('33:67'));
    if (d.omer && (full || min)) S.guide('omer-now', 'ספירת העומר', 'אחרי צאת הכוכבים סופרים את העומר. הנוסח של הלילה נמצא בתפילת ״ספירת העומר״.', 'pray/omer', { special: true });
    aleinu(S, k);
    if (!e) k.mourner('aleinu');
    if (a && season27(d) && (full || min)) ledavid(S);
    if (full && holy) {
      if (e) add('yigdal', 'יגדל', r('44:5-19'), { tag: 'לנוהגים' });
      if (a) { add('yigdal', 'יגדל', r('210:1-' + S.count('210'))); add('adon-olam', 'אדון עולם', r('211:1-' + S.count('211'))); }
    }
  }
  function sheva(S) {
    const { r, ten, e, a } = S;
    if (e) return r('43:37', { from: 'מגן אבות', drop: ten ? 'האל' : 'המלך' });
    return holyKing(S, r(a ? '204:4' : '95:4', { drop: a ? '(המלך הקדוש)' : '(בשבת שובה: המלך)' }));
  }
  // "האל הקדוש" becomes "המלך הקדוש" on Shabbat Shuva.
  const holyKing = (S, text) => S.ten ? text.replace('הָאֵל הַקָּדוֹשׁ', 'הַמֶּלֶךְ הַקָּדוֹשׁ') : text;

  _.services = { shacharit, mincha, arvit, musaf };
  _.desk = desk;
  _.shared = { shema, hallel, pick, range, day, twice, season27, uvaLetzion };
})();
