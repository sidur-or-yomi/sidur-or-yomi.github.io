/* אור יומי · מנוע · 9/9 · build: needs, build, catalog, adds.
   Classic script, no DOM, no storage. Loads after calendar, zmanim, text, amida, public, prayers, singles, study. */
(function () {
  'use strict';
  const OR = globalThis.OR = globalThis.OR || {}, E = OR.engine = OR.engine || {}, _ = E._ = E._ || {};
  const SERVICES = { shacharit: 'שחרית', mincha: 'מנחה', arvit: 'ערבית', musaf: 'מוסף' };
  const HIGH = ['roshHashana', 'kippur'];
  const have = rite => _.HAVE.includes(rite);
  // Rites whose siddur is read in printed order (linear.js). They hold only what their own pack holds.
  const lin = rite => (_.linear && _.linear.RITES[rite]) || null;
  const riteOf = c => (c && c.rite) || 'edot';
  const woman = c => !!c && (c.gender === 'f' || c.g === 'f');
  const dayOf = c => E.day(c.iso, { walled: !!c.walled });
  const noRite = rite => 'נוסח ' + (_.RITES[rite] || rite) + ' עוד לא נמצא כאן. כדי שלא יוצג נוסח של עדה אחרת, אין כאן טקסט. אפשר לבחור בהגדרות נוסח אחר, או להתפלל מהסידור שבבית.';
  const HIGH_NOTE = 'את תפילות ראש השנה ויום הכיפורים מתפללים מהמחזור. הן עוד לא נמצאות כאן.';

  function serviceTitle(key, d) {
    const both = d.shabbat && d.yomtov;
    if (key === 'arvit') return 'ערבית' + (both ? ' לליל שבת ויום טוב' : d.yomtov ? ' לליל יום טוב' : d.shabbat ? ' לליל שבת' : d.havdala ? ' למוצאי שבת' : '');
    if (key === 'musaf') return 'מוסף' + (both ? ' לשבת ויום טוב' : d.yomtov ? ' ליום טוב' : d.chol ? ' לחול המועד' : d.shabbat && d.rosh ? ' לשבת ראש חודש' : d.shabbat ? ' לשבת' : d.rosh ? ' לראש חודש' : '');
    return SERVICES[key] + (both ? ' לשבת ויום טוב' : d.yomtov ? ' ליום טוב' : d.shabbat ? ' לשבת' : '');
  }

  // Books beside the siddur itself: the Haggadah and the machzor, the Sefard siddur for texts proven equal in all rites, and the Torah for verses.
  const MORE = {
    ash: { kiddush: ['haggadah', 'rh_ash', 'ws_ash'], kiddushDay: ['ws_ash', 't3'], candles: ['rh_ash', 'sf', 'ws_ash'], eruv: ['rh_ash', 'ws_ash'], megilla: ['ws_ash'], chametz: ['ws_ash'], sheva: ['ws_ash'], brit: ['ws_ash'],
      pidyon: ['ws_ash'], sukkah: ['ws_ash'], manna: ['t2'], simanim: ['ws_ash'], chatzot: ['ws_ash'], zemirot: ['ws_ash'], zemirotDay: ['ws_ash'], shlishit: ['ws_ash'], melave: ['ws_ash'], yizkor: ['ws_ash'], tal: ['ws_ash'], geshem: ['ws_ash'] },
    edot: { lulav: ['sf'], chametz: ['sf'], eruv: ['sf'], mezuza: ['sf'], zechirot: ['t5', 't2'], manna: ['t2'] },
    sf: { kiddush: ['haggadah'], kiddushDay: ['haggadah'], chatzot: ['ws_sf'], zemirot: ['ws_sf'], zemirotDay: ['ws_sf'] }
  };
  /* The books a prayer reads. Only books that ship with the app are listed. */
  function needs(key, ctx) {
    ctx = ctx || {};
    const rite = riteOf(ctx);
    if (lin(rite)) return SERVICES[key] || (_.singles || {})[key] ? [lin(rite).pack].concat((lin(rite).more && lin(rite).more[key]) || []) : [];
    if (!have(rite) || (!SERVICES[key] && !(_.singles || {})[key])) return [];
    const out = [rite, 'psalms'];
    for (const id of (MORE[rite] && MORE[rite][key]) || []) out.push(id);
    if ((key === 'shacharit' || key === 'mincha') && ctx.minyan && ctx.iso) {
      try {
        const d = dayOf(ctx);
        if (!d.shabbat && !d.yomtov) {
          const R = E.leyning(ctx.iso, { walled: !!ctx.walled, service: key, rite });
          if (R) for (const x of [...R.aliyot, R.maftir, ...(R.haftara || [])]) if (x && x.ref && /^t\d+$/.test(x.ref[0]) && !out.includes(x.ref[0])) out.push(x.ref[0]);
        }
      } catch (e) { /* a reading is never a reason to fail */ }
    }
    return out;
  }

  /* A printed instruction of the siddur becomes a guide block right after its prayer. */
  const HOW_SKIP = /תפילין|תפלין|ציצי|טלית|ש"ץ|ש״ץ|חזן/;
  // Only an instruction that tells what to do with the body or with an object is shown. Conditions and intentions are not.
  const HOW_ACT = /ימשמש|ינשק|מנשק|יסתכל|מסתכל|יעמוד|עומד|מעומד|מיושב|יפסע|פוסע|כורע|יכרע|ישחה|שוחה|זוקף|יזקוף|יכסה|מכסה|יושב|ישב|נופל|יפול|יטה|מטה|בלחש|בקול|יכה|מכה|אוחז|יאחז|נוטל|יטול|מדליק|ידליק|שותה|ישתה|מריח|יריח|מביט|יביט|מוזג|ימזוג|טועם|יטעם|בוצע|יבצע|יגביה|מגביה|פותח|יפתח|סוגר|מחזיר|יקפוץ|מרכין|ירכין|משתחו|ינענע|מנענע|מקיף|יקיף|חובט|יחבוט/;
  const HOW_START = /^(כש\S+ (\S+ ){0,2})?(ימשמש|ינשק|מנשק|יסתכל|יעביר|יעמוד|עומדים|יפסע|פוסע|כורע|יכרע|ישחה|זוקף|יכסה|מכסה|יגביה|מגביה|נופל|יטה|מטה|יכה|מכה|מנענע|ינענע)/;
  const HOW_COND = /(אומרים|אומר|מוסיפים|מוסיף|מדלגים|מדלג)[.:]?$|^(ר״ת|ראשי תיבות|יכוין|יכון|מזמור ל)/;
  function howOf(b, S) {
    const list = (b.notes || []).filter(n => n && !n.aside && !n.unknown && n.t && n.t.trim().split(/\s+/).length >= 3 && !/["״׳'][א-ת]?$|[A-Za-z0-9]/.test(n.t.trim()));
    const keep = list.filter(n => HOW_START.test(n.t.trim()) && HOW_ACT.test(n.t) && !HOW_COND.test(n.t.trim()) && !(HOW_SKIP.test(n.t) && (S.f || S.d.shabbat || S.d.yomtov || S.d.tisha)));
    if (!keep.length) return null;
    const text = [...new Set(keep.map(n => n.t.trim().replace(/[:\s]+$/, '').replace(/יהוה/g, 'ה׳') + '.'))].join('\n').replace(/\.\.+/g, '.');
    return { id: b.id + '-how', t: '', k: 'guide', special: false, tag: 'מהסידור', text, ref: b.ref };
  }

  function shape(S, key) {
    const out = [], seen = new Set();
    for (const b of S.blocks) {
      let id = b.id; while (seen.has(id)) id += '-2'; seen.add(id);
      const x = { id, t: b.t || '', k: b.k, special: !!b.special };
      if (b.tag) x.tag = b.tag;
      if (b.k === 'public') { x.lines = b.lines.map(l => { const y = { role: l.role, text: l.text }; if (l.label) y.label = l.label; if (l.ref) y.ref = l.ref; return y; }); x.text = x.lines.map(l => l.text).join('\n'); }
      else x.text = b.text || '';
      if (b.ref) x.ref = b.ref;
      out.push(x);
      if (S.full && b.k !== 'guide') { const h = howOf(b, S); if (h && !seen.has(h.id)) { seen.add(h.id); out.push(h); } }
    }
    return out;
  }

  function build(key, ctx) {
    ctx = Object.assign({ rite: 'edot', mode: 'full', opts: {}, meal: [] }, ctx || {});
    if (!ctx.gender && ctx.g) ctx.gender = ctx.g;
    const rite = ctx.rite, single = (_.singles || {})[key], base = SERVICES[key] || (single && single[0]) || 'תפילה';
    const res = { key, title: base, iso: ctx.iso, blocks: [] };
    const stop = (notice, why) => Object.assign(res, { unsupported: true, notice, blocks: [] }, why ? { why } : null);
    if (!SERVICES[key] && !single) return stop('הסדר הזה לא נמצא בסידור.', 'key');
    if (!have(rite) && !lin(rite)) return stop(noRite(rite), 'rite');
    let d;
    try { d = dayOf(ctx); } catch (e) { return stop('התאריך לא נקרא.', 'date'); }
    if (lin(rite)) {
      if (SERVICES[key]) res.title = serviceTitle(key, d);
      try {
        const out = _.linearBuild(key, ctx, d);
        if (out.unsupported) return stop(out.notice, 'part');
        res.blocks = shape(out.S, key);
        if (out.title) res.title = out.title;
        if (out.notice) res.notice = out.notice;
        if (out.options && out.options.length) res.options = out.options;
      } catch (e) {
        return Object.assign(stop('הסדר הזה לא נפתח ליום הזה. אפשר להתפלל מהסידור שבבית.', 'error'), { error: String(e && e.message || e) });
      }
      if (!res.blocks.length && !res.notice) res.notice = 'אין היום סדר כזה.';
      return res;
    }
    try {
      if (SERVICES[key]) {
        res.title = serviceTitle(key, d);
        if (HIGH.includes(d.festival)) return stop(HIGH_NOTE, 'machzor');
        if (!_.supported(d, key)) return stop('ביום הזה אין תפילת מוסף.', 'day');
        const S = _.scribe(ctx);
        const out = _.services[key](S) || {};
        res.blocks = shape(S, key);
        if (out.notice) res.notice = out.notice;
      } else {
        const S = _.scribe(ctx);
        const out = single[1](S) || {};
        if (out.title) res.title = out.title;
        if (out.notice) res.notice = out.notice;
        if (out.iso) res.iso = out.iso;
        if (out.options && out.options.length && key !== 'mein') res.options = out.options;
        res.blocks = shape(S, key);
      }
    } catch (e) {
      return Object.assign(stop('הסדר הזה לא נפתח ליום הזה. אפשר להתפלל מהסידור שבבית.', 'error'), { error: String(e && e.message || e) });
    }
    if (!res.blocks.length && !res.notice) res.notice = 'אין היום סדר כזה.';
    return res;
  }

  /* ---------- what changes today ---------- */
  function changes(d, rite, f) {
    const known = have(rite) || !!(lin(rite) && lin(rite).known), a = [], e = rite === 'edot', put = (k, t, where) => a.push({ k, t, where });
    const high = HIGH.includes(d.festival);
    if (d.havdala) put('chonantanu', 'אתה חוננתנו', 'arvit');
    if (d.chanukah) put('candles', 'נר ' + E.num(d.chanukah) + ' של חנוכה', 'all');
    if (d.megillah) put('megilla', 'מקרא מגילה, בלילה וביום', 'all');
    if (d.omer) put('omer', 'ספירת העומר, יום ' + E.num(d.omer), 'arvit');
    if (d.yaale && !d.yomtov) put('yaale', 'יעלה ויבוא', 'amida');
    if (d.chanukah || d.purim) put('nisim', 'על הניסים', 'amida');
    if (d.tenDays && !high) put('ten', d.weekdayAmida ? 'המלך הקדוש והמלך המשפט' : 'המלך הקדוש', 'amida');
    if (d.fast && d.festival !== 'kippur') {
      put('anenu', 'עננו', !known ? 'all' : e ? 'amida' : 'mincha');
      if (d.tisha) put('nachem', 'נחם', !known ? 'all' : e ? 'amida' : 'mincha');
    }
    if (d.hallel && !high) put('hallel', d.hallel === 'full' ? 'הלל שלם' : 'הלל בדילוג', 'shacharit');
    if (d.festival === 'sukkot' && !d.shabbat) put('lulav', 'נטילת לולב', 'shacharit');
    if (_.supported(d, 'musaf')) put('musaf', serviceTitle('musaf', d), 'shacharit');
    if (d.blessMonth) put('month', 'ברכת החודש, חודש ' + d.blessMonth, 'shacharit');
    if (d.winter !== d.winterMorning) put('turn', 'ממוסף אומרים ״' + (d.winter ? 'משיב הרוח ומוריד הגשם' : 'מוריד הטל') + '״', 'amida');
    if (known && d.monthNum === 8 && d.day === 7 && d.weekdayAmida) put('rain-start', 'מתחילים לבקש גשם: ״' + (e ? 'ברך עלינו' : 'ותן טל ומטר לברכה') + '״', 'amida');
    if (d.weekdayAmida && !d.fast && !d.rosh && !d.chol && !d.chanukah && !d.purim) {
      if (!E.tachanun(d, 'shacharit')) put('tachanun', 'בלי תחנון', 'all');
      else if (!E.tachanun(d, 'mincha')) put('tachanun', 'בלי תחנון', 'mincha');
    } else if (d.weekdayAmida && (!d.fast || d.tisha)) put('tachanun', 'בלי תחנון', 'all');
    if (d.shabbat) put('retze', 'רצה והחליצנו', 'meal');
    if (d.yaale) put('yaale-meal', 'יעלה ויבוא', 'meal');
    if (d.chanukah || d.purim) put('nisim-meal', 'על הניסים', 'meal');
    if (!high && !d.tisha) {
      if (d.winterMorning) put('season', 'משיב הרוח ומוריד הגשם', 'amida');
      else if (known) put('season', 'מוריד הטל', 'amida');
      if (known && d.weekdayAmida) put('year', d.rain ? (e ? 'ברך עלינו' : 'ותן טל ומטר לברכה') : (e ? 'ברכנו' : 'ותן ברכה'), 'amida');
    }
    return a;
  }

  function adds(d, me) {
    me = me || {};
    if (typeof d === 'string') d = E.day(d, { walled: !!me.walled });
    const rite = riteOf(me), f = woman(me);
    const day = changes(d, rite, f).map(x => Object.assign(x, { when: 'day' }));
    const t = E.day(E.add(d.iso, 1), d);
    const evening = [];
    const ev = (k, text, where) => evening.push({ k, t: text, where, when: 'evening' });
    if (t.shabbat && !t.yomtov) ev('shabbat', 'כניסת שבת', 'arvit');
    if (t.yomtov) ev('yomtov', 'ליל ' + (t.events.find(v => !/שבת/.test(v)) || 'יום טוב'), 'arvit');
    if (t.tisha) ev('fast', 'הצום נכנס בשקיעה', 'all');
    else if (t.fast && !t.yomtov) ev('fast', 'מחר ' + t.fast + '. הצום מתחיל בעלות השחר', 'all');
    for (const x of changes(t, rite, f)) if (['chonantanu', 'candles', 'megilla', 'omer', 'yaale', 'nisim', 'ten', 'rain-start'].includes(x.k) && !(x.k === 'ten' && d.tenDays)) {
      const same = day.find(y => y.k === x.k && y.t === x.t);
      if (!same || x.k === 'omer' || x.k === 'candles') ev(x.k, x.t, x.where === 'amida' ? 'arvit' : x.where);
    }
    if ((d.yaale && !d.yomtov) && !t.yaale) ev('yaale-end', 'בערבית כבר בלי יעלה ויבוא', 'arvit');
    if ((d.chanukah || d.purim) && !t.chanukah && !t.purim) ev('nisim-end', 'בערבית כבר בלי על הניסים', 'arvit');
    const out = day.slice();
    out.day = day; out.evening = evening;
    return out;
  }

  /* ---------- the list of prayers of a day ---------- */
  function catalog(ctx) {
    ctx = ctx || {};
    const rite = riteOf(ctx), ok = have(rite), f = woman(ctx), d = dayOf(ctx), t = E.day(E.add(d.iso, 1), d);
    const high = HIGH.includes(d.festival), T = _.singles || {};
    const it = (key, sub, title) => {
      const x = { key, title: title || SERVICES[key] && serviceTitle(key, d) || (T[key] && T[key][0]) || key, sub: sub || '' };
      if (lin(rite)) { if (!_.linearHas(rite, key, d, ctx)) { x.unsupported = true; x.sub = 'עוד לא בסידור'; } }
      else if (!ok) { x.unsupported = true; x.sub = 'הנוסח עוד לא כאן'; }
      else if (SERVICES[key] && high) { x.unsupported = true; x.sub = 'מהמחזור'; }
      return x;
    };
    const holy = d.shabbat || d.yomtov, eve = !holy && (t.shabbat || t.yomtov);
    const today = [it('morning', 'מודה אני, נטילת ידיים, ברכות התורה')];
    if (!f) today.push(it('prep', holy ? 'עטיפת הטלית' : d.chol ? 'טלית. תפילין לפי מנהג הבית' : d.tisha ? 'היום במנחה' : 'לפני שחרית'));
    today.push(it('shacharit', d.hallel && !high ? (d.hallel === 'full' ? 'עם הלל שלם' : 'עם הלל בדילוג') : ''));
    if (_.supported(d, 'musaf') || high) today.push(it('musaf', ''));
    today.push(it('mincha', d.fast && !high ? 'עם עננו' : ''), it('arvit', d.havdala ? 'עם אתה חוננתנו' : ''), it('shema', 'שלוש הפרשיות'));
    if (d.hallel && !high) today.push(it('hallel', d.hallel === 'full' ? 'הלל שלם' : 'הלל בדילוג'));
    if (d.omer || t.omer) today.push(it('omer', d.omer ? 'יום ' + E.num(d.omer) + ' לעומר' : 'מתחילים הלילה'));
    const night = [it('bed', 'לפני השינה'), it('way', 'ביציאה מהעיר')];
    const bless = ['birkat:אחרי סעודה עם לחם', 'mein:אחרי מזונות, יין ופירות שבעת המינים', 'nefashot:אחרי שאר מאכלים ומשקים', 'asher:אחרי השירותים', 'food:לפני האכילה',
      'gomel:אחרי סכנה, מחלה או דרך ארוכה', 'challah:בלישת בצק', 'kelim:כלי חדש לפני השימוש', 'maaser:פירות וירקות מהארץ', 'mezuza:בקביעת המזוזה', 'maakeh:בבניית מעקה',
      'sheva:בחופה ובשבעת ימי המשתה', 'brit:סדר הברית', 'pidyon:לבכור ביום השלושים ואחד', 'eliyahu:לפני התפילה', 'zechirot:אחרי שחרית', 'ikkarim:אחרי שחרית', 'manna:סגולה לפרנסה', 'chatzot:בחצות הלילה']
      .map(s => s.split(':')).filter(([k]) => T[k]).map(([k, s]) => it(k, s));
    const shabbat = [];
    if (eve || !holy) shabbat.push(it('candles', eve ? 'הערב, לפני השקיעה' : 'לערב שבת'));
    if (eve && T.table) shabbat.push(it('table', 'שלום עליכם ואשת חיל'));
    shabbat.push(it('kiddush', holy ? 'קידוש הלילה' : eve ? 'הערב' : 'לליל שבת'), it('kiddushDay', holy ? 'בסעודת היום' : t.yomtov ? 'ליום החג' : 'ליום השבת'));
    shabbat.push(it('havdala', holy ? 'בצאת היום' : d.havdala ? 'למי שעוד לא הבדיל' : 'למוצאי שבת'));
    if ((holy || d.havdala) && T.vayiten) shabbat.push(it('vayiten', 'אחרי ההבדלה'));
    const got = k => !!(_.has && _.has[k] && _.has[k].includes(rite));
    if (got('zemirot')) shabbat.push(it('zemirot', 'בסעודת הלילה'));
    if (got('zemirotDay')) shabbat.push(it('zemirotDay', 'בסעודת היום'));
    if (got('shlishit')) shabbat.push(it('shlishit', 'מזמור לדוד, ידיד נפש'));
    if (got('melave')) shabbat.push(it('melave', 'במוצאי שבת'));
    const special = [];
    const sp = (k, sub) => { if (T[k]) special.push(it(k, sub)); };
    if (d.moonAge >= 3 && d.moonAge <= 15) sp('levana', d.moonAge < 7 ? 'יש שממתינים עד ז׳ בחודש' : 'עד ליל ט״ו בחודש');
    if (d.chanukah || t.chanukah) sp('chanukah', t.chanukah ? 'הערב נר ' + E.num(t.chanukah) : 'נר ' + E.num(d.chanukah));
    if (d.megillah || t.megillah) sp('megilla', 'לפני הקריאה ואחריה');
    if (d.festival === 'sukkot') { if (!d.shabbat) sp('lulav', 'ביום, לפני ההלל'); sp('sukkah', 'בסעודה בסוכה'); }
    if (t.festival === 'sukkot' && d.festival !== 'sukkot') sp('sukkah', 'מהערב');
    if (d.monthNum === 1) sp('ilanot', 'פעם בשנה, בימי ניסן');
    if (d.monthNum === 1 && (d.day === 13 || d.day === 14)) sp('chametz', d.day === 13 ? 'בדיקה הערב' : 'ביעור בבוקר');
    if (!holy && t.yomtov && (t.weekday === 5 || (t.weekday === 4 && E.day(E.add(d.iso, 2), d).yomtov))) sp('eruv', 'יום טוב נכנס לשבת');
    if (t.festival === 'roshHashana' || d.festival === 'roshHashana') sp('simanim', 'בסעודת ליל ראש השנה');
    const yizkorDay = x => x.festival === 'kippur' || x.festival === 'atzeret' || x.festival === 'shavuot' || (x.festival === 'pesach' && x.day === 21);
    if (got('yizkor') && (yizkorDay(d) || yizkorDay(t))) sp('yizkor', yizkorDay(d) ? 'אחרי קריאת התורה' : 'מחר, אחרי קריאת התורה');
    if (got('tal') && ((d.festival === 'pesach' && d.day === 15) || (t.festival === 'pesach' && t.day === 15))) sp('tal', 'במוסף של יום ראשון של פסח');
    if (got('geshem') && (d.festival === 'atzeret' || t.festival === 'atzeret')) sp('geshem', 'במוסף של שמיני עצרת');
    const out = { iso: d.iso, rite, today, night, bless, shabbat, special };
    if (!ok && !lin(rite)) { out.unsupported = true; out.notice = noRite(rite); }
    return out;
  }

  Object.assign(E, { needs, build, catalog, adds });
})();
