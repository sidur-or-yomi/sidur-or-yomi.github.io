/* OR.engine 4/9 · amida
 * The scribe, who writes one prayer block after another, and the standing prayer in the three
 * bundled rites. Every word comes from the siddur of the chosen rite. If that siddur has no text,
 * a guide block says so. Nothing is ever taken from another rite. */
(() => {
  'use strict';
  const E = globalThis.OR.engine, T = E._.text;
  const RITES = { edot: 'עדות המזרח', ash: 'אשכנז', sf: 'ספרד', chabad: 'חב״ד', yemen: 'תימן' };
  const HAVE = ['edot', 'ash', 'sf'];

  /* ctx = {iso, rite, gender, mode, minyan, city, walled, fasting, meal, opts, psak, packs} */
  function scribe(ctx) {
    const rite = ctx.rite || 'edot', opts = ctx.opts || {}, meal = new Set([].concat(ctx.meal || []));
    const walled = typeof ctx.walled === 'boolean' ? ctx.walled : ctx.city ? E._.isWalled(ctx) : false;
    const d = E.day(ctx.iso, { walled });
    const f = (ctx.gender || ctx.g) === 'f', east = ctx.psak ? ctx.psak === 'sefard' : rite === 'edot';
    const st = {
      shabbat: d.shabbat, yomtov: d.yomtov, grand: d.shabbat || d.yomtov, ten: d.tenDays, rosh: d.rosh, chanukah: !!d.chanukah, purim: d.purim,
      leap: d.leap, ibbur: d.leap && d.monthNum >= 7, sukkah: !!opts.sukkah, ten10: meal.has('zimun10') || !!opts.ten, back: !!opts.returnToday
    };
    const blocks = [], ids = new Set();
    let refs = [], notes = [];
    const pack = id => {
      const p = typeof ctx.packs === 'function' ? ctx.packs(id) : ctx.packs && ctx.packs[id];
      if (!p) throw new Error('הספר עוד לא נטען: ' + id);
      return p;
    };
    // Where a block begins in the book: the first row of the chapter that gave most of it.
    const best = list => {
      const by = new Map();
      for (const x of list) { const i = x.lastIndexOf('/'), c = x.slice(0, i); if (!by.has(c)) by.set(c, []); by.get(c).push(+x.slice(i + 1)); }
      const top = [...by].sort((a, b) => b[1].length - a[1].length)[0];
      return top ? top[0] + '/' + Math.min(...top[1]) : '';
    };
    const S = {
      ctx, d, rite, f, east, st, opts, meal, blocks,
      full: ctx.mode === 'full', min: !!ctx.minyan, ten: d.tenDays, e: rite === 'edot', a: rite === 'ash', s: rite === 'sf',
      fasting: ctx.fasting !== false, woman: opts.womenBless != null ? !opts.womenBless && f : f && east,
      // Rows of the siddur, cleaned, cut by anchors, conditions of the day resolved. "id/ch:rows" reads another book.
      r(spec, o) {
        let id = rite;
        const i = spec.indexOf('/');
        if (i > 0) { id = spec.slice(0, i); spec = spec.slice(i + 1); }
        const p = pack(id), at = T.spots(spec);
        refs.push('book/' + id + '/' + at[0][0] + '/' + at[0][1]);
        let text = at.map(([c, n]) => T.row(p, id, c, n)).join(o && o.glue != null ? o.glue : '\n');
        if (o && o.names) text = text.replace(/\(פלוני[^)]*\)/g, '…');
        if (o && o.edit) text = o.edit(text);
        return T.say(o ? T.cut(text, o) : text, o && o.st ? { ...st, ...o.st } : st, notes, o && o.paren);
      },
      // The same rows as printed: [row number, clean text, address].
      raw(spec) { const p = pack(rite); return T.spots(spec).map(([c, n]) => [n, T.row(p, rite, c, n), 'book/' + rite + '/' + c + '/' + n]); },
      // A psalm from the book of Tehillim, one verse to a line.
      ps(n, a, b) {
        const rows = pack('psalms')[n - 1];
        refs.push('book/psalms/' + n + '/' + (a || 1));
        return rows.slice((a || 1) - 1, b || rows.length).map((_, i) => T.say(T.row(pack('psalms'), 'psalms', n, (a || 1) + i), st, [])).join('\n');
      },
      now: (s, j) => s ? { s, j, now: true } : null,
      // Phrases that are said only when "on" is true. Without points, as they stand in the row.
      only(spec, phrases, on, o) { return S.r(spec, on ? o : { ...o, drop: [].concat(o && o.drop || [], phrases) }); },
      // Splits a text around the words that were added because of the day.
      mark(text, from, upto, j) {
        const a = T.locate(text, from), b = upto ? T.locate(text.slice(a[0]), upto).map(x => x + a[0]) : a;
        const end = b[1] + (/^[.,:;]+/.exec(text.slice(b[1])) || [''])[0].length;
        return [text.slice(0, a[0]).trim(), { s: text.slice(a[0], end), now: true, j }, { s: text.slice(end).trim(), j }];
      },
      // An addition of the ten days that is printed inside its row.
      ten10(spec, from, upto, o) {
        if (!T.skeleton(S.raw(spec)[0][1]).s.includes(from)) return [S.r(spec, o)];
        return d.tenDays ? S.mark(S.r(spec, o), from, upto) : [S.r(spec, { ...o, drop: [from + '…' + upto] })];
      },
      add(id, t, parts, o) {
        o = o || {};
        let text = '';
        const now = [];
        for (const p of [].concat(parts).flat(3)) {
          const s = p && (typeof p === 'string' ? p : p.s);
          if (!s) continue;
          const j = text ? p.j || o.j || '\n' : '';
          if (p.now) now.push([text.length + j.length, text.length + j.length + s.length]);
          text += j + s;
        }
        const ref = o.ref || best(refs), said = notes;
        refs = []; notes = [];
        if (!text) throw new Error('קטע ריק: ' + id + ' ' + (ref || ''));
        if (ids.has(id)) throw new Error('מזהה כפול: ' + id);
        ids.add(id);
        const b = { id, t, k: 'pray', special: !!(o.special || now.length) };
        if (o.tag) b.tag = o.tag;
        b.text = text;
        if (now.length) b.now = now;
        if (ref) b.ref = ref;
        if (said.length) Object.defineProperty(b, 'notes', { value: said });
        blocks.push(b);
        return b;
      },
      guide(id, t, text, ref, o) {
        refs = []; notes = [];
        if (ids.has(id)) throw new Error('מזהה כפול: ' + id);
        ids.add(id);
        const b = { id, t, k: 'guide', special: !!(o && o.special), text };
        if (o && o.tag) b.tag = o.tag;
        if (ref) b.ref = ref;
        blocks.push(b);
        return b;
      },
      // A rule printed in the siddur itself. Shown word for word, with its place.
      rule(id, t, spec, o) {
        if (!S.full) return null;
        const [[, text, ref]] = S.raw(spec);
        return S.guide(id, t, T.cut(text, o).replace(/[()]/g, ''), ref, { special: true, tag: 'מהסידור' });
      },
      missing(id, t, extra) {
        return S.guide(id, t, 'הקטע הזה לא נדפס בסידור נוסח ' + RITES[rite] + ' שבספרייה. אומרים אותו מסידור הקהילה.' + (extra ? ' ' + extra : ''));
      },
      pub(id, t, lines, o) {
        refs = []; notes = [];
        lines = (lines || []).flat(3).filter(Boolean);
        if (!lines.length) return null;
        if (ids.has(id)) throw new Error('מזהה כפול: ' + id);
        ids.add(id);
        const b = { id, t, k: 'public', special: !!(o && o.special), lines };
        if (o && o.tag) b.tag = o.tag;
        const ref = (lines.find(l => l.ref) || {}).ref;
        if (ref) b.ref = ref;
        blocks.push(b);
        return b;
      },
      // Runs a writer on a separate sheet and returns its blocks.
      sheet(fn) {
        const from = blocks.length, had = [...ids];
        ids.clear();
        fn();
        const out = blocks.splice(from);
        ids.clear();
        for (const x of had) ids.add(x);
        return out;
      },
      count(ch) { const c = pack(rite)[+ch - 1]; let n = c.length; while (n && !String(c[n - 1] || '').trim()) n--; return n; },
      clear() { refs = []; notes = []; }
    };
    return S;
  }

  /* ---------- Addresses of the amida ----------
   * avot: body, ten days, end. gev: opening, summer, winter, body, ten days, end.
   * holy: body, seal, seal of the ten days. yaale: opening, new month, Pesach, Sukkot, end. */
  const at = (c, o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Array.isArray(v) ? v.map(x => x && (String(x).includes(':') ? x : c + ':' + x)) : String(v).includes(':') ? v : c + ':' + v]));
  const EDOT = {
    shacharit: at(16, { open: 2, avot: 3, gev: [4, 5, 6], ked: 9, holy: 10, daat: 11, teshuva: 12, slicha: 13, geula: 14, fast: '16-17', refua: 18, dew: 20, rain: 22, galuyot: 23, mishpat: 24, minim: 25, tzadikim: 26, yeru: 27, nachem: '28:27', nachemEnd: '28:28', david: 28, kol: 29, anenu: 30, kolEnd: 32, retze: 33, yaale: [35, 36, 37, 38, 39], vate: 40, modim: 42, derab: 45, nisim: 47, chan: 48, pur: 49, veal: 50, duchan: [54, 56, 57, 58, 65], koh: [60, 61, 62, 63], sim: 66, yihyu: 67, netzor: 68, lemaan: 69, rav: 70, ose: 71, yehi: 72 }),
    mincha: at(28, { open: 2, avot: 3, gev: [4, 5, 6], ked: 8, holy: 9, daat: 10, teshuva: 11, slicha: 12, geula: 13, fast: '15-16', refua: 17, dew: 19, rain: 21, galuyot: 22, mishpat: 23, minim: 24, tzadikim: 25, yeru: 26, nachem: 27, nachemEnd: 28, yeruEnd: 29, david: 30, kol: 31, anenu: 32, kolEnd: 34, retze: 35, yaale: [37, 38, 39, 40, 41], vate: 42, modim: 44, derab: 45, nisim: 47, chan: 48, pur: 49, veal: 50, duchan: [55, '16:56', '16:57', '16:58', '16:65'], koh: [60, 61, 62, 63], sim: 64, yihyu: 65, netzor: 66, lemaan: 67, rav: 68, ose: 71, yehi: 72 }),
    arvit: at(33, { open: 2, avot: 3, gev: [4, 5, 6], holy: 7, daat: 8, chon: 10, daatEnd: 11, teshuva: 12, slicha: 13, geula: 14, refua: 15, dew: 17, rain: 19, galuyot: 20, mishpat: 21, minim: 22, tzadikim: 23, yeru: 24, nachem: '28:27', nachemEnd: '28:28', david: 25, kol: 26, anenu: 27, kolEnd: 29, retze: 30, yaale: [32, 33, 34, 35, 36], vate: 37, modim: 39, nisim: 41, chan: 42, pur: 43, veal: 44, sim: 45, yihyu: 46, netzor: 47, lemaan: 48, rav: 49, ose: 50, yehi: 51 }),
    shabbatArvit: at(43, { open: 2, avot: 3, gev: [4, 5, 6], holy: 7, day: [8, 9, 10, 11], retze: 12, yaale: [14, 15, 16, 17, 18], vate: 19, modim: 21, nisim: 23, chan: 24, pur: 25, veal: 26, sim: 27, yihyu: 28, netzor: 29, lemaan: 30, ose: 32, yehi: 33 }),
    shabbatShacharit: at(59, { open: 2, avot: 3, gev: [4, 5, 6], ked: 8, holy: 9, day: [10, 11, 12, 13, 14], retze: 15, yaale: [17, 18, 19, 20, 21], vate: 22, modim: 24, derab: 25, nisim: 27, chan: 28, pur: 29, veal: 30, duchan: [34, 36, 37, 38, 39], koh: [40, 41, 42, 43], sim: 44, yihyu: 45, netzor: 46, lemaan: 47, ose: 49, yehi: 50 }),
    shabbatMusaf: at(69, { open: 5, avot: 6, gev: [7, 8, 9], ked: 11, holy: 12, day: [14, 15, 16, 23, 24], rosh: [18, 19, 20, 21, 22, 23, 24], retze: 25, modim: 27, derab: 28, nisim: 30, chan: 31, pur: 32, veal: 33, duchan: [37, 39, 40, 41, 42], koh: [43, 44, 45, 46], sim: 47, yihyu: 48, netzor: 49, lemaan: 50, ose: 52, yehi: 53 }),
    shabbatMincha: at(76, { open: 2, avot: 3, gev: [4, 5, 6], ked: 8, holy: 9, day: [10, 11], retze: 12, yaale: [14, 15, 16, 17, 18], vate: 19, modim: 21, derab: 22, nisim: 24, chan: 25, pur: 26, veal: 27, sim: 28, yihyu: 29, netzor: 30, ose: 33, yehi: 34 }),
    roshMusaf: at(88, { open: 3, avot: 4, gev: [5, 6, 7], ked: 8, holy: 9, day: [10, 11, 12, 13], retze: 14, modim: 16, derab: 17, nisim: 19, chan: 20, veal: 21, duchan: [25, 27, 28, 29, '16:65'], koh: [31, 32, 33, 34], sim: 35, yihyu: 36, netzor: 37, ose: 40, yehi: 41 }),
    yomtov: at(98, { open: 2, avot: 3, gev: [4, 5, 6], ked: 8, holy: 9, retze: 32, modim: 34, derab: 35, veal: 36, duchan: [40, 42, 43, 44, 45], koh: [46, 47, 48, 49], sim: 50, yihyu: 51, netzor: 52, lemaan: 53, ose: 55, yehi: 56 }),
    yomtovMusaf: at(99, { open: 2, avot: 3, gev: [4, 5, 6], ked: 8, kedChol: 10, holy: 11, retze: 33, modim: 35, derab: 36, veal: 37, duchan: [41, 43, 44, 45, 46], koh: [47, 48, 49, 50], sim: 51, yihyu: 52, netzor: 53, lemaan: 54, ose: 56, yehi: 57 })
  };
  const ASH = {
    shacharit: { open: '48:2', avot: ['48:3', '48:4', '48:6'], gev: ['49:1', '49:3', '49:5', '49:7', '49:8', '49:10'], holy: ['50:1', '50:2', '50:3'], daat: '52:1', teshuva: '53:1', slicha: '54:1', geula: '55:1', refua: ['56:1', '56:4'], sick: '56:3', years: ['57:1', '57:3', '57:5', '57:6'], galuyot: '58:1', mishpat: ['59:1', '59:2'], minim: '60:1', tzadikim: '61:1', yeru: '62:1', david: '63:1', kol: '64:1', retze: '65:1', yaale: '65:3', vate: '65:5', modim: '66:2', derab: '66:4', nisim: '66:6', chan: '66:7', pur: '66:8', veal: ['66:9', '66:10', '66:12'], koh: ['67:3', '67:4', '67:5', '67:6'], sim: ['68:1', '68:2', '68:4'], yihyu: '69:1', netzor: '69:2', ose: '69:3', yehi: '69:4', rules: { ten: ['48:5', '49:9', '50:4', '59:4', '66:11', '68:3'], season: '49:6', rain: '57:7', yaale: '65:4', nisim: '66:5' } },
    mincha: { open: '107:2-3', avot: ['107:4', '107:5', '107:7'], gev: ['108:1', '108:3', '108:5', '108:7', '108:8', '108:10'], holy: ['109:1', '109:2', '109:3'], daat: '111:1', teshuva: '112:1', slicha: '113:1', geula: '114:1', refua: ['115:1', '115:4'], sick: '115:3', years: ['116:1', '116:3', '116:5', '116:6'], galuyot: '117:1', mishpat: ['118:1', '118:2'], minim: '119:1', tzadikim: '120:1', yeru: '121:1', nachem: '121:3', yeruEnd: '121:4', david: '122:1', kol: '123:1', anenu: '123:3', kolEnd: '123:4', retze: '124:1', yaale: '124:3', vate: '124:5', modim: '125:2', derab: '125:4', nisim: '125:6', chan: '125:7', pur: '125:8', veal: ['125:9', '125:10', '125:12'], koh: ['67:3', '67:4', '67:5', '67:6'], sim: ['127:2', '127:3', '127:5'], rav: ['127:1', '127:3', '127:5'], yihyu: '128:1', netzor: '128:2', ose: '128:3', yehi: '128:4', rules: { ten: ['107:6', '108:9', '109:4', '118:4', '125:11', '127:4'], season: '108:6', rain: '116:7', yaale: '124:4', nisim: '125:5' } },
    arvit: { open: '144:2', avot: ['144:3', '144:4', '144:6'], gev: ['145:1', '145:3', '145:5', '145:7', '145:8', '145:10'], holy: ['146:2', '146:3', '146:4'], daat: '147:1', chon: '147:2', daatEnd: '147:3', teshuva: '148:1', slicha: '149:1', geula: '150:1', refua: ['151:1'], years: ['152:1', '152:2', '152:3', '152:4'], galuyot: '153:1', mishpat: ['154:1', '154:2'], minim: '155:1', tzadikim: '156:1', yeru: '157:1', david: '158:1', kol: '159:1', retze: '160:1', yaale: '160:3', vate: '160:4', modim: '161:2', nisim: '161:4', chan: '161:5', pur: '161:6', veal: ['161:7', '161:8', '161:10'], rav: ['162:1', '162:2', '162:4'], yihyu: '163:1', netzor: '163:2', ose: '163:3', yehi: '163:4', rules: { ten: ['144:5', '145:9', '146:5', '154:4', '161:9', '162:3'], season: '145:6', rain: '152:5', nisim: '161:3' } },
    holyArvit: { open: '195:1', avot: ['195:2', '195:3', '195:4'], gev: ['196:1', '196:2', '196:2', '196:3', '196:4', '196:5'], holy: ['50:1', '50:2', '50:3'], day: ['198:1', '198:2', '198:3'], retze: '199:1', yaale: '199:2', vate: '199:3', modim: '200:1', nisim: '200:2', chan: '200:3', pur: '200:4', veal: ['200:5', '200:6', '200:7'], rav: ['201:1', '201:2', '201:3'], yihyu: '202:1', netzor: '202:2', ose: '202:3', yehi: '202:4' }
  };
  const SF = {
    shacharit: at(14, { open: 1, avot: [3, 5, 7], gev: [9, 11, 13, 15, 17, 19], holy: [35, 36, 38], daat: 41, teshuva: 43, slicha: 45, geula: 47, refua: [50, 53], sick: 52, years: [55, 57, 59, 60], galuyot: 63, mishpat: [65, 66, 68], minim: 71, tzadikim: 73, yeru: 75, david: 77, kol: 79, retze: 83, yaale: [85, 86, 87, 88, 89], vate: 91, modim: 94, derab: 96, nisim: 98, chan: 100, pur: 102, veal: [103, 105, 107], koh: [110, 111, 112, 113], sim: [117, 119, 121], yihyu: 122, netzor: 123, ose: 124, yehi: 125 }),
    mincha: at(35, { open: 1, avot: [3, 5, 7], gev: [9, 11, 13, 15, 17, 19], holy: [35, 36, 38], daat: 41, teshuva: 43, slicha: 45, geula: 47, fast: 49, refua: [51], sick: '14:52', years: [53, 55, 57, 58], galuyot: 60, mishpat: [62, 63, 65], minim: 68, tzadikim: 70, yeru: 72, nachem: 74, yeruEnd: 76, david: 78, kol: 80, anenu: 82, kolEnd: 83, retze: 85, yaale: [87, 88, 89, 90, 91], vate: 93, modim: 96, derab: 98, nisim: 100, chan: 102, pur: 104, veal: [105, 107, 109], koh: [112, 113, 114, 115], sim: [119, 121, 123], yihyu: 124, netzor: '125-126', ose: 127, yehi: 128 }),
    arvit: at(39, { open: 1, avot: [3, 5, 7], gev: [9, 11, 13, 15, 17, 19], holy: [21, 22, 24], daat: 27, chon: 28, daatEnd: 29, teshuva: 31, slicha: 33, geula: 35, refua: [37], years: [39, 41, 43, 44], galuyot: 47, mishpat: [49, 50, 52], minim: 55, tzadikim: 57, yeru: 59, david: 61, kol: 63, retze: 65, yaale: [67, 68, 69, 70, 71], vate: 72, modim: 75, nisim: 77, chan: 79, pur: 81, veal: [82, 84, 86], sim: [88, 90, 92], yihyu: 93, netzor: 94, ose: 95, yehi: 96 }),
    shabbatArvit: at(94, { open: 1, avot: [2, 3, 4], gev: [5, 6, 6, 7, 8, 9], holy: 10, day: [11, 12, 13, 14], retze: 15, yaale: [17, 18, 19, 20, 21], vate: 22, modim: 23, nisim: 25, chan: 26, pur: '14:102', veal: [28, 29, 30], sim: [31, 32, 33], yihyu: 34, netzor: 35, optional: 37, lemaan: 38, yihyu2: 39, ose: 40, yehi: '41-42' }),
    shabbatShacharit: at(104, { open: 1, avot: [2, 3, 4], gev: [5, 6, 6, 7, 8, 9], holy: 16, day: [17, 18, 19, 20, 21], retze: 22, yaale: [24, 25, 26, 27, 28], vate: 29, modim: 30, derab: 33, nisim: 36, chan: '14:100', pur: '14:102', veal: [39, 40, 41], koh: ['14:110', '14:111', '14:112', '14:113'], sim: [43, 44, 45], yihyu: 46, netzor: 47, optional: 49, yihyu2: 51, ose: 52, yehi: '53-54' }),
    shabbatMusaf: at(118, { open: 1, avot: [2, 3, 4], gev: [5, 6, 6, 7, 8, 9], holy: 18, day: [29, 30, 31, 32], rosh: [20, 21, 22, 23, 24, 25, 26, 27], retze: 33, vate: 34, modim: 35, derab: 38, nisim: 41, chan: 42, pur: '14:102', veal: [44, 45, 46], koh: ['14:110', '14:111', '14:112', '14:113'], sim: [48, 49, 50], yihyu: 51, netzor: 52, optional: 54, yihyu2: 56, ose: 57, yehi: '58-59' }),
    shabbatMincha: at(123, { open: '2-3', avot: [4, 5, 6], gev: [7, 8, 8, 9, 10, 11], holy: 17, day: [18, 19], retze: 20, yaale: [22, 23, 24, 25, 26], vate: 27, modim: 28, derab: 30, nisim: 32, chan: 33, pur: '14:102', veal: [35, 36, 37], sim: [38, 39, 40], yihyu: 41, netzor: 42, optional: 44, yihyu2: 46, ose: 47, yehi: '48-49' }),
    roshMusaf: at(138, { open: '3-4', avot: [5], gev: [6, 7, 7, 8], holy: 12, day: [13, 14, 15, 16], retze: 17, vate: 18, modim: 19, derab: 21, nisim: 23, chan: 24, veal: [25, null, 26], koh: ['14:110', '14:111', '14:112', '14:113'], sim: [28, null, 29], yihyu: 30, netzor: 31, optional: 33, lemaan: 34, yihyu2: 36, ose: 37, yehi: '38-39' }),
    yomtov: at(141, { open: 3, avot: [7], gev: [8, 9, 9, 10], holy: 17, retze: 34, vate: 35, modim: 36, derab: 38, veal: [39, null, 40], koh: ['14:110', '14:111', '14:112', '14:113'], sim: [42, null, 43], yihyu: 44, netzor: 45, optional: 47, lemaan: 48, yihyu2: 50, ose: 51, yehi: '52-53' }),
    yomtovMusaf: at(145, { open: '2-3', avot: [4], gev: [5, 6, 6, 7], holy: 14, retze: 78, vate: 82, modim: 83, derab: 85, veal: [86, null, 87], koh: ['14:110', '14:111', '14:112', '14:113'], sim: [89], yihyu: 90, netzor: 91, optional: 93, lemaan: 94, yihyu2: 96, ose: 97, yehi: '98-99' })
  };

  const supported = (d, service) => !['roshHashana', 'kippur'].includes(d.festival) &&
    (service !== 'musaf' || !!(d.rosh || d.shabbat || d.yomtov || d.chol));

  function table(S, service) {
    const d = S.d, musaf = service === 'musaf';
    const kind = d.yomtov || (musaf && d.chol) ? 'yomtov' : d.shabbat ? 'shabbat' : musaf ? 'rosh' : '';
    if (S.a) return service === 'arvit' && kind ? ASH.holyArvit : service === 'musaf' ? ASH.shacharit : ASH[service];
    const all = S.e ? EDOT : SF;
    if (kind === 'yomtov') return all[musaf ? 'yomtovMusaf' : 'yomtov'];
    if (kind === 'rosh') return all.roshMusaf;
    return kind ? all['shabbat' + service[0].toUpperCase() + service.slice(1)] : all[service];
  }

  /* The silent amida. how.loud writes the repetition: no opening verse and no private requests. */
  function amida(S, service, how) {
    const { d, ten, e, a, s: sf, r, now, add, only } = S, loud = !!(how && how.loud), A = table(S, service);
    const musaf = service === 'musaf', night = service === 'arvit', mincha = service === 'mincha', sat = d.shabbat;
    const cold = musaf || mincha ? d.winter : d.winterMorning, turning = d.winter !== d.winterMorning;
    const festival = d.yomtov || (musaf && d.chol), weekday = !festival && !sat && !musaf;
    const rules = !loud && S.full && A.rules || null;
    const sp = (x, o) => { const s = typeof x === 'string' && /\d:\d/.test(x) ? r(x, o) : x; return s ? { s, j: ' ' } : null; };
    const bare = s => s.replace(/[\s:.,]+$/, '');
    const has = (spec, word) => T.skeleton(S.raw(spec)[0][1]).s.includes(word);

    /* --- the first three --- */
    const open = loud ? '' : r(A.open);
    add('avot', 'אבות', e ? [open, S.ten10(A.avot, 'זכרנו לחיים', 'למענך אלהים חיים')] : [open, r(A.avot[0]), ten && A.avot[1] && now(r(A.avot[1])), A.avot[2] && r(A.avot[2])]);
    if (rules && ten) S.rule('rule-avot', 'מי ששכח ״זכרנו״', A.rules.ten[0]);

    const wind = e ? A.gev[1] : A.gev[cold ? 2 : 1], both = has(wind, 'מוריד הטל') && has(wind, 'משיב הרוח');
    const season = r(wind, both ? (cold ? { from: 'משיב הרוח', upto: 'ומוריד הגשם' } : { from: 'מוריד הטל', upto: 'מוריד הטל' }) : null).replace(/[:.]?$/, ':');
    add('gevurot', 'גבורות', [r(A.gev[0]), turning ? now(season) : season, e ? S.ten10(A.gev[2], 'מי כמוך אב הרחמן', 'ברחמים לחיים') : [r(A.gev[3]), ten && A.gev[4] && now(r(A.gev[4])), A.gev[5] && r(A.gev[5])]]);
    if (rules && ten) S.rule('rule-gevurot', 'מי ששכח ״מי כמוך״', A.rules.ten[1]);
    if (rules && d.winterMorning && d.monthNum === 7) S.rule('rule-season', 'מי ששכח ״משיב הרוח״', A.rules.season);

    if (Array.isArray(A.holy)) add('kedushat-hashem', 'קדושת השם', [r(A.holy[0]), ten ? now(r(A.holy[2])) : r(A.holy[1])]);
    else if (!ten) add('kedushat-hashem', 'קדושת השם', r(A.holy, e && has(A.holy, 'המלך הקדוש') ? { drop: 'המלך הקדוש' } : null));
    else add('kedushat-hashem', 'קדושת השם', S.mark(r(A.holy, { drop: e ? 'האל הקדוש' : 'האל' }), 'המלך הקדוש', '', ' '));
    if (rules && ten) S.rule('rule-holy', 'מי שטעה ואמר ״האל הקדוש״', A.rules.ten[2]);

    /* --- the middle of the day --- */
    if (weekday) requests();
    else if (festival) feast();
    else if (musaf && d.rosh) newMoon();
    else sabbath();

    /* --- the last three --- */
    if ((d.rosh || d.chol) && !musaf && !d.yomtov) {
      add('avoda', 'עבודה', r(A.retze));
      add('yaale', 'יעלה ויבוא', now(yaale()), { tag: d.rosh ? 'ראש חודש' : 'חול המועד' });
      if (rules && A.rules.yaale) S.rule('rule-yaale', 'מי ששכח ״יעלה ויבוא״', A.rules.yaale);
      if (e && S.full && !loud && d.rosh) S.rule('rule-yaale', 'מי ששכח ״יעלה ויבוא״', '84:2');
      add('avoda-end', 'סיום רצה', r(A.vate));
    } else add('avoda', 'עבודה', [r(A.retze), A.vate && r(A.vate)]);

    const thanks = () => e ? S.ten10(A.veal, 'וכתב לחיים', 'בני בריתך') : [r(A.veal[0]), ten && A.veal[1] && now(r(A.veal[1])), A.veal[2] && r(A.veal[2])];
    if (d.chanukah || d.purim) {
      add('hodaa', 'הודאה', r(A.modim));
      add('al-hanisim', 'על הניסים', now(r(A.nisim, a ? { from: 'על הנסים ועל הפרקן' } : null) + '\n' + r(d.chanukah ? A.chan : A.pur, { paren: 'plain' })), { tag: d.chanukah ? 'חנוכה' : 'פורים' });
      if (rules && A.rules.nisim) S.rule('rule-nisim', 'מי ששכח ״על הניסים״', A.rules.nisim, { after: 'אומרים על הנסים.' });
      add('hodaa-end', 'סיום מודים', thanks());
    } else add('hodaa', 'הודאה', [r(A.modim), thanks()]);
    if (rules && ten) S.rule('rule-modim', 'מי ששכח ״וכתוב לחיים״', A.rules.ten[4]);

    const peace = a && (night || (mincha && !d.fast && !sat));
    if (e) {
      const p = S.ten10(A.sim, 'ובספר חיים', 'לחיים טובים ולשלום'), i = p.length - 1;
      if (loud) p[i] = typeof p[i] === 'string' ? T.cut(p[i], { before: '~אמן' }) : { ...p[i], s: T.cut(p[i].s, { before: '~אמן' }) };
      add('shalom', 'שים שלום', p);
    } else {
      const P = peace ? A.rav : A.sim;
      add('shalom', peace ? 'שלום רב' : 'שים שלום', [r(P[0], { paren: 'drop' }), ten && P[1] && now(r(P[1], { paren: 'drop' })), P[2] && r(P[2])]);
    }
    if (rules && ten) S.rule('rule-shalom', 'מי ששכח ״בספר חיים״', A.rules.ten[5]);
    if (loud) return;

    const three = has(A.ose, 'השלום');
    const ose = ten && three ? [S.now(r(A.ose, { from: 'עשה', upto: 'עשה' }) + ' ' + r(A.ose, { from: 'השלום', upto: 'השלום', paren: 'plain' }).replace(/[()]/g, '')), sp(A.ose, { from: 'במרומיו' })]
      : [r(A.ose, e && three ? { drop: 'השלום' } : null)];
    add('netzor', 'אלוהי נצור', e
      ? [r(A.yihyu), r(A.netzor), A.lemaan && sp(A.lemaan, { from: 'למען יחלצון' }), r(A.yihyu), ose, r(A.yehi)]
      : [r(A.yihyu), r(A.netzor, { paren: 'drop' }), A.lemaan ? r(A.lemaan) : A.optional && r(A.optional, { from: 'עשה למען שמך' }), A.yihyu2 && r(A.yihyu2), ose, r(A.yehi)], { tag: 'בלחש' });
    if (S.full && e && A.rav) add('rav', 'תפילת רב', r(A.rav, { from: 'יהי רצון' }), { tag: 'יש אומרים, לפני עושה שלום' });
    if (S.full && sf && A.optional) add('netzor-more', 'תפילה על קנאה ושלום', r(A.optional, A.lemaan ? null : { before: 'עשה למען שמך' }), { tag: 'יש אומרים, לפני עשה למען שמך' });

    /* ----- parts ----- */
    function yaale() {
      const i = d.rosh ? 1 : d.festival === 'pesach' ? 2 : 3, y = A.yaale;
      if (!a) return bare(r(y[0])) + ' ' + r(y[i]) + ' ' + r(y[4]);
      return r(y, { from: 'אלהינו ואלהי אבותינו', drop: ['ראש החדש הזה:', 'חג המצות הזה:', 'חג הסכות הזה:'].filter((_, k) => k !== i - 1) });
    }

    function requests() {
      if (night && d.havdala) {
        // Ashkenaz and Sefard print the vav of "וחננו" at the end of the insert.
        const c = r(A.chon, { paren: 'plain' }), k = r(A.daatEnd);
        add('daat', 'חונן הדעת', [r(A.daat), now(e ? c : c.replace(/[:.]?\s*ו\u05b0?[.…]*$/, ':')), e ? k : 'וְ' + k], { tag: 'אתה חוננתנו' });
      } else add('daat', 'חונן הדעת', [r(A.daat), A.daatEnd && sp(A.daatEnd)]);
      add('teshuva', 'תשובה', r(A.teshuva));
      add('slicha', 'סליחה', r(A.slicha));
      add('geula', 'גאולה', r(A.geula));
      add('refua', 'רפואה', e ? r(A.refua) : A.refua.map((x, i) => i ? sp(x) : r(x)));
      if (S.full && !loud && A.sick) add('refua-sick', 'תפילה לחולה', r(A.sick, { names: true }), { tag: 'אפשר להוסיף לפני ״כי אל מלך״' });
      const fresh = (d.monthNum === 8 && d.day >= 7 && d.day <= 9) || (d.monthNum === 1 && d.day >= 16 && d.day <= 20);
      add('shanim', 'ברכת השנים', e ? r(d.rain ? A.rain : A.dew) : [r(A.years[0]), sp(A.years[d.rain ? 2 : 1]), sp(A.years[3])], { special: fresh, tag: fresh ? (d.rain ? 'מתחילים לבקש גשם' : 'נוסח הקיץ') : '' });
      if (rules && d.rain && d.monthNum === 8) S.rule('rule-rain', 'מי ששכח ״טל ומטר״', A.rules.rain);
      add('galuyot', 'קיבוץ גלויות', r(A.galuyot));
      if (e) add('mishpat', 'משפט', ten ? S.mark(r(A.mishpat, { drop: 'מלך אוהב צדקה ומשפט' }), 'המלך המשפט', '', ' ') : r(A.mishpat, { drop: 'המלך המשפט' }));
      else add('mishpat', 'משפט', [r(A.mishpat[0]), ten ? now(r(a ? '154:3' : A.mishpat[2])) : r(A.mishpat[1])]);
      if (rules && ten) S.rule('rule-mishpat', 'מי שטעה בברכת המשפט', A.rules.ten[3]);
      add('minim', 'ברכת המינים', r(A.minim));
      add('tzadikim', 'על הצדיקים', r(A.tzadikim));
      if (d.tisha && (e || mincha)) {
        add('yerushalayim', 'בניין ירושלים', r(A.yeru, e && !A.yeruEnd ? { before: 'ברוך אתה' } : null));
        add('nachem', 'נחם', now([r(A.nachem), A.nachemEnd && r(A.nachemEnd, { upto: 'בבנין ירושלים' })].filter(Boolean).join('\n')), { tag: 'תשעה באב' });
      } else add('yerushalayim', 'בניין ירושלים', [r(A.yeru), A.yeruEnd && r(A.yeruEnd)]);
      add('david', 'מלכות בית דוד', r(A.david));
      if (!loud && S.fasting && d.fast && A.anenu && (e ? !night || d.tisha : mincha)) {
        add('shema-kolenu', 'שומע תפילה', r(A.kol));
        add('anenu', 'עננו', now(r(A.anenu, { from: 'עננו ' + (e ? 'אבינו' : 'ה') })), { tag: 'למי שצמים' });
        add('shema-kolenu-end', 'סיום שומע תפילה', r(A.kolEnd));
      } else add('shema-kolenu', 'שומע תפילה', [r(A.kol), A.kolEnd && r(A.kolEnd)]);
      if (S.full && !loud && sf) add('kol-food', 'תפילה על הפרנסה', r('14:81'), { tag: 'אפשר להוסיף לפני ״כי אתה שומע״' });
    }

    function sabbath() {
      const name = { arvit: 'אתה קידשת', shacharit: 'ישמח משה', mincha: 'אתה אחד', musaf: 'תיכנת שבת' }[service];
      const parts = !a ? A.day.map((n, i) => r(n, e && musaf && i === 4 ? { upto: 'מקדש השבת' } : null)) : night ? A.day.map(n => r(n)) :
        musaf ? [r('316:1', { from: 'תכנת שבת' }), r('316:2'), r('316:3'), [r('316:4'), r('316:5', { upto: 'מקדש השבת' })]] :
        mincha ? [r('359:1-6'), r('360:1')] : ['280:1', '280:2', '280:3', '280:4'].map(n => r(n));
      add('kedushat-hayom', musaf ? 'מוסף לשבת' : 'קדושת השבת', parts, { tag: name });
    }

    // "ולכפרת פשע": Edot print it for a leap year, Ashkenaz and Sefard for a leap year until Nissan.
    function pardon(spec) {
      return (e ? d.leap : S.st.ibbur) ? S.mark(r(spec, { paren: 'plain', st: { ibbur: true } }).replace(/\)/g, ''), 'ולכפרת פשע', '', ' ')
        : r(spec, { drop: 'ולכפרת פשע' }).replace(/\(\s*\)|[()]/g, '');
    }
    function newMoon() {
      if (!sat) {
        const x = e ? ['88:10', '88:11', '88:12', '88:13'] : a ? ['386:1', '386:2', '386:3', '386:4', '386:5'] : ['138:13', '138:14', '138:15', '138:16'];
        add('kedushat-hayom', 'מוסף לראש חודש', [x.slice(0, -1).map(n => r(n)), pardon(x[x.length - 1]), a && r('386:6')], { special: true, tag: 'ראשי חודשים' });
        return;
      }
      const body = e ? [r('69:18'), r('69:19'), r('69:20'), r('69:21'), r('69:23'), pardon('69:22'), r('69:24', { from: 'קדשנו במצותיך', upto: 'מקדש השבת' }).replace(/[:.]?$/, ' ') + r('69:24', { from: 'וישראל וראשי' })]
        : a ? [r('317:1', { from: 'אתה יצרת' }), r('317:2'), r('317:3'), r('317:4'), sp('317:5'), r('317:6'), r('317:7'), pardon('317:8')]
        : [A.rosh.slice(0, -1).map(n => r(n)), pardon(A.rosh[7])];
      add('kedushat-hayom', 'מוסף לשבת וראש חודש', body, { special: true, tag: 'אתה יצרת' });
    }

    /* Festivals. "sat" adds the words of Shabbat, "tov" is left out on Chol Hamoed. */
    function feast() {
      const i = { pesach: 0, shavuot: 1, sukkot: 2, atzeret: 3 }[d.festival], nth = d.day - 16, special = { special: true };
      const word = ['חג המצות', 'חג השבועות', 'חג הסכות', e ? 'שמיני חג' : a ? 'השמיני חג' : 'שמיני עצרת'][i], name = 'קדושת היום';
      const tov = d.chol ? { drop: ['טוב'] } : null;
      const leaving = spec => { if (night && d.weekday === 0) add('vetodienu', 'ותודיענו', now(r(spec)), { tag: 'יום טוב במוצאי שבת' }); };
      const c = e ? (musaf ? '99' : '98') : a ? (musaf ? '405' : '395') : musaf ? '145' : '141';
      add('bachartanu', 'אתה בחרתנו', r(e ? (musaf ? '99:12' : '98:10') : a ? c + ':1' : musaf ? '145:15' : '141:18'));
      if (!musaf) leaving(e ? '98:12' : a ? '395:4' : '141:20');

      // "And You gave us, with love"
      if (e) {
        const open = musaf ? bare(r('99:13', { paren: sat ? 'plain' : 'drop' })) : bare(r('98:13')) + (sat ? ' ' + r('98:14') : '') + ' ' + r('98:15');
        const day = sat ? ' ' + r(musaf ? '99:14' : '98:16') : '', which = (musaf ? 15 : 17) + i;
        add('kedushat-hayom', name, glue(open + day + ' ' + bare(r(c + ':' + which, musaf ? tov : null)) + ', ' + r(musaf ? '99:19' : '98:21')), special);
      } else if (a) {
        const [x, y, z, w] = musaf ? [2, 3, 4, 8] : [6, 7, 8, 12];
        add('kedushat-hayom', name, bare(only(c + ':' + x, 'שבתות למנוחה ו', sat)) + (sat ? ' ' + bare(r(c + ':' + y)) : '') + ' ' + bare(r(c + ':' + (z + i), { from: word })) + ', ' + only(c + ':' + w, 'באהבה', sat), special);
      } else {
        const [x, y, z] = musaf ? [16, 17, 21] : [21, 22, 26];
        add('kedushat-hayom', name, bare(r(c + ':' + x)) + ' ' + bare(r(c + ':' + (y + i), { from: word })) + ', ' + r(c + ':' + z), special);
      }

      if (!musaf) {
        const y = e ? [bare(r('98:22')), sat && r('98:23'), bare(r('98:' + (24 + i))) + ',', r('98:28')]
          : a ? [bare(r('395:14')), r('395:' + (15 + i), { from: word, before: 'זמן' }), r('395:19')]
          : [bare(r('141:27')), bare(r('141:' + (28 + i))), r('141:32')];
        add('yaale', 'יעלה ויבוא', y.filter(Boolean).join(' '), special);
      } else if (e) {
        const entry = r('99:22', { drop: sat ? 'מוסף' : 'מוספי יום השבת הזה, ו' }) + ' ' + bare(r('99:' + (23 + i))) + ' ' + r('99:27', tov);
        add('musaf', 'מוסף לרגלים', [r('99:20'), r('99:21'), glue(entry), r('99:28')], special);
      } else if (a) {
        const entry = bare(r('405:13', { drop: sat ? 'ואת מוסף' : 'ואת מוספי יום השבת הזה ו' })) + ' ' + bare(r('405:' + (14 + i), { from: word })) + ' ' + r('405:18');
        const verses = i === 0 ? (d.day === 15 ? '405:23-26' : '405:39') : i === 1 ? '405:29-30' : i === 3 ? '405:61-62' : d.day === 15 ? '405:33-34' : '405:' + (43 + 3 * nth);
        add('musaf', 'מוסף לרגלים', [r('405:10'), r('405:11'), r('405:12'), entry, sat && [r('405:19'), r('405:20')], r(verses),
          r('405:36', { drop: i === 1 ? 'ושעיר לכפר' : 'ושני שעירים לכפר' }), sat && r('405:65'), only('405:67', 'רצה במנוחתנו', sat)], special);
      } else {
        const n = i === 0 ? (d.day === 15 ? 31 : 43) : i === 1 ? 35 : i === 3 ? 72 : d.day === 15 ? 39 : 48 + 4 * nth;
        const entry = r('145:23', sat ? { drop: 'מוסף' } : null) + ' ' + (i === 3 ? r('145:27') : bare(r('145:' + (24 + i))) + ' ' + r('145:27', { from: 'הזה, נעשה' }));
        add('musaf', 'מוסף לרגלים', [r('145:22'), glue(entry), sat && [r('145:28'), r('145:29', { paren: 'plain' })], r('145:' + n + '-' + (n + 1)), sat && r('145:75'), r('145:76')], special);
      }

      if (e) add('vehasienu', 'והשיאנו', [r(musaf ? '99:29' : '98:29'), sat && r(musaf ? '99:31' : '98:30'), only(musaf ? '99:32' : '98:31', ['באהבה וברצון', 'שבתות ו', 'השבת ו'], sat)], special);
      else if (!a) add('vehasienu', 'והשיאנו', r(musaf ? '145:77' : '141:33'), special);
      else if (!musaf) add('vehasienu', 'והשיאנו', [r('395:21'), sat && r('395:22'), only('395:23', ['באהבה וברצון', 'שבת ו'], sat), only('395:24', 'השבת ו', sat)], special);
      // The print has "רצה במנוחתנו" here for the second time (405:67 and 405:68). It is said once.
      else add('vehasienu', 'והשיאנו', [only('405:68', ['באהבה וברצון', 'שבת ו'], sat, { drop: ['אלהינו ואלהי אבותינו רצה נא במנוחתנו'] }), only('405:69', 'השבת ו', sat)], special);
    }
    function glue(s) { return s.replace(/(^|\s)(ו[\u05b0-\u05bc]+)\s+(?=[א-ת])/g, '$1$2'); }
  }

  Object.assign(E._, { scribe, amida, table, supported, RITES, HAVE, EDOT, ASH, SF });
})();
