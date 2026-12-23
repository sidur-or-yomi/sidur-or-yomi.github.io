/* OR.engine 5/9 · public
 * What is added when praying with a minyan: who says what, line by line, from the siddur of the rite.
 * A line is {role, text, ref, label?}. Rows are read in place, so vowels and wording stay the printed ones. */
(() => {
  'use strict';
  const E = globalThis.OR.engine, _ = E._, T = _.text;
  const LEADER = 'שליח הציבור', PEOPLE = 'הקהל', ALL = 'הקהל ושליח הציבור', MOURNER = 'אומר הקדיש', CALLED = 'העולה לתורה', NOTE = 'הנחיה', AMEN = 'אָמֵן.';

  function voices(S) {
    const { d, ten, e, a, s: sf, r } = S, pick = (x, y, z) => e ? x : a ? y : z;
    const holy = d.shabbat || d.yomtov;
    const addr = spec => { const [c, n] = T.spots(spec)[0]; return 'book/' + S.rite + '/' + c + '/' + n; };
    const say = (role, text, ref) => ({ role, text: text.replace(/,$/, '.'), ref });
    const line = (role, spec, o) => say(role, r(spec, o), addr(spec));
    const amen = ref => say(PEOPLE, AMEN, ref);
    const with_ = (role, spec, o) => [line(role, spec, o), amen(addr(spec))];
    const note = (text, ref) => say(NOTE, text, ref);

    /* kind: half, full (titkabal), mourner, scholars, torah, closing (full without titkabal) */
    function kaddish(kind) {
      const role = kind === 'torah' ? (e ? 'העולה האחרון' : 'קורא התורה') : kind === 'mourner' || kind === 'scholars' ? MOURNER : LEADER, out = [];
      const short = kind === 'half' || kind === 'torah';
      if (e) {
        const [body, more, end] = { half: ['14:23'], torah: ['18:21'], full: ['20:5', '20:6', ['20:7', '20:8']], closing: ['20:5', '', ['20:7', '20:8']], mourner: ['22:29', '', ['22:30']], scholars: ['12:33', '12:34', ['12:35']] }[kind];
        const parts = spec => S.raw(spec)[0][1].split(/\s*\[אָמֵן\]\s*/).map(x => T.say(x, S.st, [])).filter(Boolean), ref = addr(body);
        const [first, world, life, great, above] = parts(body);
        if (!above) throw new Error('קדיש חסר: ' + body);
        out.push(say(role, first, ref), amen(ref), say(role, world, ref), amen(ref), say(role, life, ref),
          say(PEOPLE, 'אָמֵן. ' + great + ' ' + T.cut(above, { upto: 'דאמירן בעלמא' }) + '.', ref), say(role, great, ref), amen(ref), say(role, above, ref), amen(ref));
        if (more) for (const x of parts(more)) out.push(say(role, x, addr(more)), amen(addr(more)));
        for (const spec of end || []) for (const x of parts(spec)) out.push(say(role, x, addr(spec)), amen(addr(spec)));
        return out;
      }
      if (a) {
        out.push(line(role, '42:2', { paren: 'drop' }), amen(addr('42:2')), line(role, '42:3'), amen(addr('42:3')), line('הקהל ואומר הקדיש', '42:4'), line(role, '42:5'), say(PEOPLE, 'בְּרִיךְ הוּא.', addr('42:5')),
          say(role, ten ? r('42:6', { from: 'לעלא לעלא מכל' }).replace(/\)/, '') : r('42:6'), addr('42:6')), amen(addr('42:6')));
      } else {
        const head = r('12:6', { paren: 'drop' });
        out.push(say(role, T.cut(head, { before: 'בעלמא' }) + '.', addr('12:6')), amen(addr('12:6')), say(role, T.cut(head, { from: 'בעלמא' }), addr('12:6')), amen(addr('12:6')),
          line('הקהל ואומר הקדיש', '12:7'), line(role, '12:8'), say(PEOPLE, 'בְּרִיךְ הוּא.', addr('12:8')),
          say(role, ten ? r('12:9', { drop: 'מן כל' }) : r('12:9'), addr('12:9')), amen(addr('12:9')));
      }
      if (short) return out;
      const [ch, n] = a ? [93, 6] : [19, 21];
      if (kind === 'full') out.push(...with_(role, ch + ':' + n));
      if (kind === 'scholars') out.push(...with_(role, a ? '23:7' : '10:7', { paren: 'plain' }));
      const peace = !a && kind === 'scholars' ? [10, 8] : [ch, n + 1], ose = peace[0] + ':' + (peace[1] + 1);
      out.push(...with_(role, peace.join(':')));
      out.push(say(role, ten ? r(ose, { upto: 'עושה' }) + ' ' + r(ose, { from: 'השלום', upto: 'השלום', paren: 'plain' }) + ' ' + r(ose, { from: 'במרומיו' }) : r(ose), addr(ose)), amen(addr(ose)));
      return out;
    }

    function barchu(last) {
      const [x, y, z] = pick(last ? ['23:17', '23:18', '23:19'] : ['14:24', '14:25', '14:26'], ['43:3', '43:5', '43:5'], ['13:3', '13:5', '13:5']);
      return [line(LEADER, x), line(PEOPLE, y), line(LEADER, z)];
    }

    /* The seal of the third blessing, with the wording of the ten days where it applies. */
    function crown(spec) {
      const sk = T.skeleton(T.spots(spec).map(([c, n]) => S.raw(c + ':' + n)[0][1]).join('\n')).s;
      if (!sk.includes('המלך')) return r(spec);
      if (!sk.includes('האל')) return r(spec);
      if (sk.includes('ברוך אתה ה׳ המלך הקדוש')) return r(spec, { drop: ten ? 'ברוך אתה ה׳ האל הקדוש' : 'ברוך אתה ה׳ המלך הקדוש' });
      if (sk.includes('האל הקדוש')) return r(spec, { drop: ten ? 'האל הקדוש' : 'המלך הקדוש' });
      return ten ? r(spec, { drop: 'האל' }) : /\(/.test(sk) ? r(spec) : r(spec, { drop: 'המלך' });
    }
    const parts = [['קדוש קדוש', ALL], ['קדוש, קדוש', ALL], ['אז בקול', LEADER], ['אז. בקול', LEADER], ['כבודו מלא', LEADER], ['לעמתם', LEADER], ['ברוך כבוד', ALL], ['ממקומו הוא', LEADER], ['ממקומך', LEADER],
      ['שמע ישראל', ALL], ['הוא אלהינו', LEADER], ['אני ה׳', ALL], ['ובדברי', LEADER], ['ימלך', ALL], ['אדיר אדירנו', ALL]];
    function kedusha(service) {
      const musaf = service === 'musaf', mincha = service === 'mincha';
      const chol = d.chol && !d.shabbat && d.day !== 21, feast = d.yomtov || (musaf && d.chol);
      let body, end;
      if (e) {
        body = feast ? (musaf ? (chol ? '99:10' : '99:8') : '98:8') : d.shabbat ? { shacharit: '59:8', mincha: '76:8', musaf: '69:11' }[service] : musaf ? '88:8' : mincha ? '28:8' : '16:9';
        end = feast ? (musaf ? '99:11' : '98:9') : d.shabbat ? { shacharit: '59:9', mincha: '76:9', musaf: '69:12' }[service] : musaf ? '88:9' : mincha ? '28:9' : '16:10';
      } else if (a) {
        body = feast ? (musaf ? (chol ? '403:13-18' : '403:2-9;403:21-22') : mincha ? '394:11-16' : '394:3-8') : d.shabbat ? { shacharit: '279:2', mincha: '357:2-8', musaf: '314:2-11' }[service] : musaf ? '385:2-7' : mincha ? '110:2,4,6,8,10,12' : '51:2,4,6,8,10,12';
        end = feast ? (musaf ? '403:23-24' : '51:14') : d.shabbat ? { shacharit: '279:3', mincha: '357:9-10', musaf: '314:12-13' }[service] : musaf ? '385:9-10' : mincha ? '110:14' : '51:14';
      } else {
        body = feast ? (musaf ? (chol ? '145:12' : '145:10') : mincha ? '141:16' : '141:14') : d.shabbat ? { shacharit: '104:12-15', mincha: '123:14-16', musaf: '118:12-16' }[service] : musaf ? '138:10' : mincha ? '35:23,25,27,29,31,33' : '14:23,25,27,29,31,33';
        end = feast ? (musaf ? '145:13' : '141:17') : d.shabbat ? { shacharit: '104:16', mincha: '123:17', musaf: '118:17' }[service] : musaf ? '138:11' : mincha ? '35:35-36' : '14:35-36';
        if (ten && !d.shabbat) end = mincha ? '35:35,38' : '14:35,38';
      }
      // The print of the eastern Shabbat musaf has an instruction inside the verse, half of it with points.
      let text = r(body, { glue: ' ', paren: 'plain', drop: body === '69:11' ? 'בתיבת אחד יכוון…קידוש השם' : [] }).replace(/\n/g, ' ');
      const ref = addr(body), out = [];
      const cuts = [];
      for (const [w, role] of parts) { const i = T.skeleton(text).s.indexOf(w); if (i >= 0) cuts.push([T.locate(text, w)[0], role]); }
      cuts.sort((x, y) => x[0] - y[0]);
      out.push(say(ALL, text.slice(0, cuts[0][0]).trim(), ref));
      cuts.forEach(([at, role], i) => {
        const t = text.slice(at, i + 1 < cuts.length ? cuts[i + 1][0] : undefined).trim(), last = out[out.length - 1];
        if (last.role === role && role === LEADER) last.text += ' ' + t; else out.push(say(role, t, ref));
      });
      out.push(say(LEADER, crown(end), addr(end)), amen(addr(end)));
      return out;
    }

    const modim = A => [note('כששליח הציבור מגיע למודים, הקהל שוחה ואומר מודים דרבנן.', 'book/sa1/127/1'), line(PEOPLE, A.derab, { from: 'מודים אנחנו' })];

    /* Birkat kohanim, or the verses said by the reader when there are no kohanim. */
    function kohanim(A, service) {
      const out = [], fastMincha = service === 'mincha';
      if (fastMincha) out.push(note('במנחה של תענית אומרים ברכת כוהנים רק סמוך לשקיעה, לפי מנהג המקום.', 'book/sa1/129/1'));
      if (d.tisha && service === 'shacharit') out.push(note('בשחרית של תשעה באב יש קהילות שמדלגות על ברכת כוהנים. נוהגים כמנהג המקום.', 'book/kaf1/552/30'));
      const [bless, x, y, z, end] = e ? A.duchan : a ? ['408:12', '67:4', '67:5', '67:6', '408:19'] : ['208:6', '14:111', '14:112', '14:113', ''];
      out.push({ ...say('הקורא לכוהנים', 'כֹּהֲנִים.', 'book/sa1/128/10'), label: 'כשכוהנים עולים לדוכן', choice: 'kohanim' });
      out.push({ ...line('הכוהנים', bless, { from: 'ברוך אתה', upto: 'באהבה' }), choice: 'kohanim' }, { ...amen('book/sa1/128/13'), choice: 'kohanim' });
      const three = e && T.skeleton(S.raw(x)[0][1]).s.includes('יאר') ? null : [x, y, z];
      (three || []).forEach(spec => out.push({ ...line('המקריא והכוהנים, מילה במילה', spec, e ? { before: 'ועונים' } : null), choice: 'kohanim' }, { ...amen(addr(spec)), choice: 'kohanim' }));
      if (end) out.push({ ...line('הכוהנים, כשמתחילים שים שלום', end, { from: a ? 'רבונו' : 'רבון העולמים' }), choice: 'kohanim' });
      else out.push({ ...note('כשמתחילים שים שלום הכוהנים אומרים רבונו של עולם. הנוסח לא נדפס בסידור הזה.', 'book/sa1/128/15'), choice: 'kohanim' });
      const [intro, k1, k2, k3] = A.koh || (e ? _.EDOT.shacharit.koh : ['14:110', '14:111', '14:112', '14:113']);
      out.push({ ...line(LEADER, intro, { from: 'אלהינו ואלהי' }), label: 'כשאין כוהנים', choice: 'none' });
      for (const spec of [k1, k2, k3]) out.push({ ...line(LEADER, spec, e ? { before: 'ועונים' } : null), choice: 'none' }, { ...say(PEOPLE, 'כֵּן יְהִי רָצוֹן.', 'book/sa1/127/2'), choice: 'none' });
      if (e) out.push({ ...line(LEADER, k3, { from: 'ושמו את' }), choice: 'none' });
      return out;
    }

    /* The repetition: the amida once more, aloud, with the answers of the congregation. */
    function repetition(service) {
      const A = _.table(S, service);
      const sheet = S.sheet(() => _.amida(S, service, { loud: true }));
      const out = [note('שליח הציבור חוזר על העמידה בקול. מקשיבים ועונים אמן בסוף כל ברכה.', 'book/sa1/124/4')];
      const middle = /^(chon|yaale|avoda-end|al-hanisim|hodaa-end|nachem|vetodienu|kedushat-hayom|musaf|vehasienu)/;
      const groups = [];
      for (const b of sheet) {
        const same = groups.length && (middle.test(b.id) && b.id !== 'kedushat-hayom' && b.id !== 'musaf' && b.id !== 'vehasienu' && b.id !== 'vetodienu' && b.id !== 'yaale' || (groups[groups.length - 1].feast && /^(vetodienu|kedushat-hayom|yaale|musaf|vehasienu)$/.test(b.id)) || (b.id === 'yaale' && groups[groups.length - 1].ids.includes('avoda')));
        if (same) { const g = groups[groups.length - 1]; g.text += '\n' + b.text; g.ids.push(b.id); }
        else groups.push({ t: b.t, text: b.text, ref: b.ref, ids: [b.id], feast: b.id === 'bachartanu' });
      }
      for (const g of groups) {
        const id = g.ids[0];
        if (id === 'kedushat-hashem') { const k = kedusha(service); k[0].label = 'קדושה'; out.push(...k); continue; }
        if (id === 'shalom' && (service !== 'mincha' || (d.fast && !holy))) out.push(...kohanim(A, service));
        if (id === 'hodaa') { const m = modim(A); m[1].label = 'מודים דרבנן'; out.push(...m); }
        out.push({ ...say(LEADER, g.text, g.ref), label: g.t }, amen(g.ref));
        if (id === 'geula' && d.fast && !holy && service !== 'musaf') {
          const f = e ? [r(A.fast.replace(/-\d+$/, ''), { from: 'עננו אבינו' }), r(A.fast.replace(/\d+-/, ''))].join('\n') : sf ? r('35:49') : r('123:3') + '\nבָּרוּךְ אַתָּה ה׳ הָעוֹנֶה לְעַמּוֹ יִשְׂרָאֵל בְּעֵת צָרָה.';
          out.push({ ...say(LEADER, f, addr(e ? A.fast : sf ? '35:49' : '123:3')), label: 'עננו, כשיש מניין של מתענים' }, amen('book/sa1/566/1'));
        }
      }
      return out;
    }

    const attributes = () => {
      const rows = pick([['17:3', ALL], ['17:4', ALL], ['17:5', ALL]], [['70:5', ALL], ['70:7', ALL], ['70:8', ALL], ['70:9', ALL]], [['15:6', ALL], ['15:8', ALL], ['15:9', ALL], ['15:10', ALL]]);
      return [note('י״ג מידות אומרים בציבור. ביחיד אין אומרים אותן כתפילה.', 'book/sa1/565/5'), ...rows.map(([x, role]) => line(role, x))];
    };

    /* ---------- Torah ---------- */
    function torahOut(service) {
      const mincha = service === 'mincha', tach = E.tachanun(d, 'shacharit'), regular = !mincha && [1, 4].includes(d.weekday), out = [];
      if (mincha && d.shabbat) {
        if (e) return ['75:9', '75:11', '75:13', '75:14'].map(x => line(ALL, x));
        if (a) return [line(ALL, '344:1-3'), line(ALL, '345:1'), line(LEADER, '346:1'), line(PEOPLE, '346:2'), line(PEOPLE, '347:1-3'), line(ALL, '348:1'), line(LEADER, '349:1', { names: true }), line(PEOPLE, '349:2')];
        return [line(ALL, '122:23'), line(ALL, '122:24'), line(LEADER, '122:25'), line(PEOPLE, '122:26'), line(ALL, '122:27'), line(LEADER, '122:28', { names: true }), line(PEOPLE, '122:29')];
      }
      if (holy && !mincha) {
        if (e) {
          if (d.shabbat) out.push(line(ALL, '60:3'));
          out.push(line(ALL, '60:4'), line(ALL, '60:7'), line(LEADER, '60:9'), line(ALL, '60:10'), line(LEADER, '60:12'), line(PEOPLE, '60:13'), line(ALL, '60:14'), line(LEADER, '60:15'));
        } else if (a) {
          out.push(line(ALL, '287:1', { from: 'אין כמוך' }), line(ALL, '287:2'), line(ALL, '288:1', { from: 'ויהי בנסע' }));
          if (d.yomtov && !d.shabbat) out.push(line(ALL, '288:2', { from: 'ה׳ ה׳' }), line(ALL, '288:3', { from: 'רבונו' }), line(ALL, '288:4'), line(ALL, '288:5'));
          out.push(line(ALL, '289:1'), line(ALL, '290:1'), line(ALL, '290:2', { drop: 'ונורא' }), line(LEADER, '290:3'), line(PEOPLE, '291:1'), line(LEADER, '292:1', { from: 'ויעזר ויגן' }), line(PEOPLE, '82:4'));
        } else {
          out.push(line(ALL, '105:2'), line(ALL, '105:3'), line(ALL, '105:5'));
          if (d.yomtov && !d.shabbat) out.push(line(ALL, '105:7'), line(ALL, '105:11'));
          out.push(line(ALL, '105:17'), line(ALL, '105:18'), line(ALL, '105:19'), line(LEADER, '105:20'), line(PEOPLE, '105:21'), line(ALL, '105:23'), line(LEADER, '105:25'), line(PEOPLE, '105:26'));
        }
        return out;
      }
      if (e) {
        if (!mincha && (d.rosh || d.chol)) out.push(line(ALL, '85:36'), line(ALL, '60:7', { paren: 'keep' }));
        else if (!mincha) out.push(...(tach ? [line(ALL, '18:3'), line(ALL, '18:4')] : [line(ALL, '18:6')]));
        out.push(line(ALL, '18:7', { from: 'ברוך המקום' }));
        return out;
      }
      if (regular && tach && !d.tisha) out.push(note('בשני ובחמישי יש שמקדימים אל ארך אפיים.', addr(a ? '77:1' : '18:1')), line(ALL, a ? '77:2' : '18:2'));
      if (a) out.push(line(ALL, '78:3'), line(ALL, '79:2'), line(LEADER, '80:2'), line(PEOPLE, '80:3'), line(ALL, '81:1'));
      else out.push(line(ALL, '18:5'), line(ALL, '18:7'), line(LEADER, '18:9'), line(PEOPLE, '18:11'), line(ALL, '18:12'));
      const v = a ? '82:2' : '18:14';
      out.push(line(LEADER, v, { names: true }), line(PEOPLE, a ? '82:4' : '18:16'));
      return out;
    }
    const aliyaBefore = () => {
      const [h, x, y, z, b] = e ? ['18:10', '18:12', '18:13', '18:14', '18:16'] : a ? ['', '83:2', '83:4', '83:4', '83:6'] : ['', '18:18', '18:20', '18:20', '18:22'];
      return [h && line(CALLED, h), h && line(PEOPLE, '18:11'), line(CALLED, x), line(PEOPLE, y), line(CALLED, z), ...with_(CALLED, b)].filter(Boolean);
    };
    const aliyaAfter = () => with_(CALLED, pick('18:18', '83:8', '18:24'));
    const lifting = () => e ? [line(PEOPLE, holy ? '60:17' : '18:9')] : [line(PEOPLE, a ? '86:2' : '18:33'), line(PEOPLE, a ? '86:3' : '18:34')];
    function haftara() {
      const before = e ? '64:2' : a ? '302:1' : '114:2', fast = !holy, out = [{ ...line('המפטיר', before, { from: 'ברוך אתה' }), label: 'לפני ההפטרה' }, amen(addr(before))];
      if (e) {
        out.push({ ...line('המפטיר', '64:5'), label: 'אחרי ההפטרה' }, ...with_('המפטיר', '64:7'), ...with_('המפטיר', '64:8'), ...with_('המפטיר', '64:9'));
        if (d.shabbat && !d.yomtov) out.push(...with_('המפטיר', '64:10', { before: '~אמן' }));
        else if (!fast) out.push(note('את סיום ברכות ההפטרה של יום טוב אומרים מסידור החג. הוא לא נדפס בסידור הזה.', 'book/edot/64/10'));
        return out;
      }
      if (a) {
        out.push({ ...line('המפטיר', '302:2', { from: 'ברוך אתה' }), label: 'אחרי ההפטרה' }, ...with_('המפטיר', '302:3'), line('המפטיר', '302:4'), ...with_('המפטיר', '302:5'), ...with_('המפטיר', '302:6', { upto: '~מגן דוד' }));
        const feast = d.yomtov || (d.chol && d.festival === 'sukkot');
        if (!fast && !feast) out.push(...with_('המפטיר', '302:7', { from: 'על התורה' }));
        else if (!fast) {
          const names = ['חג המצות', 'חג השבועות', 'חג הסכות', 'השמיני חג העצרת'], i = ['pesach', 'shavuot', 'sukkot', 'atzeret'].indexOf(d.festival);
          out.push(...with_('המפטיר', '302:8', { from: 'על התורה', glue: ' ', drop: [...names.filter((_x, n) => n !== i), ...(d.shabbat ? [] : ['ועל יום השבת הזה', 'לקדשה ולמנוחה', 'השבת ו'])] }).map(l => ({ ...l, text: l.text.replace(/\s*\n\s*/g, ' ') })));
        }
        return out;
      }
      out.push({ ...line('המפטיר', '114:4'), label: 'אחרי ההפטרה' }, amen(addr('114:4')), ...with_('המפטיר', '114:5'), ...with_('המפטיר', '114:6'));
      if (!fast && !d.yomtov && !d.chol) out.push(...with_('המפטיר', '114:8'));
      else if (!fast) {
        const i = { pesach: 0, shavuot: 1, sukkot: 2, atzeret: 3 }[d.festival];
        out.push(say('המפטיר', r('114:10').replace(/[:.]$/, '') + ' ' + r('114:' + (11 + i)).replace(/:$/, '') + ' ' + r('114:15', { paren: d.shabbat ? 'plain' : 'drop' }), addr('114:10')), amen(addr('114:10')));
      }
      return out;
    }
    const rolling = () => { const [c, n] = a ? [86, 5] : [18, 36]; return e ? [] : [0, 1, 2, 3, 4].map(i => with_(LEADER, c + ':' + (n + i))).flat(); };
    function torahBack(service) {
      if (service === 'mincha' && d.shabbat) {
        if (e) return [line(ALL, '75:18'), line(LEADER, '75:20', { before: 'הודו על' }), line(PEOPLE, '75:20', { from: 'הודו על' })];
        if (a) return [line(LEADER, '352:2'), line(PEOPLE, '352:3-4'), line(ALL, '353:1-10'), line(ALL, '354:2-9', { from: 'ובנחה' })];
        return [line(LEADER, '122:44', { from: 'יהללו' }), line(PEOPLE, '122:45', { from: 'הודו' }), line(ALL, '122:46'), line(ALL, '122:47', { from: 'ובנחה' })];
      }
      if (e) {
        if (holy) return [line(LEADER, '68:6'), line(ALL, '68:8'), line(LEADER, '68:10')];
        const spec = d.rosh ? '87:16' : '20:10';
        return [line(LEADER, spec, { before: 'הודו על' }), line(PEOPLE, spec, { from: 'הודו על' })];
      }
      if (a) return holy ? [line(LEADER, '310:2'), line(PEOPLE, '310:3'), line(ALL, d.shabbat ? '310:4' : '310:5', { from: d.shabbat ? 'מזמור לדוד' : 'לדוד מזמור' }), line(ALL, '310:6', { from: 'ובנחה' })]
        : [line(LEADER, '87:2'), line(PEOPLE, '87:3'), line(ALL, '88:1'), line(ALL, '89:1')];
      if (holy) return [line(LEADER, '117:5'), line(PEOPLE, '117:6'), line(ALL, d.shabbat ? '117:8' : '117:10'), line(ALL, '117:12')];
      const [c, n] = d.rosh ? [137, 6] : [19, 25];
      return [line(LEADER, c + ':' + n), line(PEOPLE, c + ':' + (n + 2)), line(ALL, c + ':' + (n + 3)), line(ALL, c + ':' + (n + 5))];
    }
    /* Blessing of the coming month, with the name of the month and the day of the week filled in. */
    const MONTHS = { ניסן: 'נִיסָן', אייר: 'אִיָּר', סיוון: 'סִיוָן', תמוז: 'תַּמּוּז', אב: 'אָב', אלול: 'אֱלוּל', חשוון: 'מַרְחֶשְׁוָן', כסלו: 'כִּסְלֵו', טבת: 'טֵבֵת', שבט: 'שְׁבָט', אדר: 'אֲדָר', 'אדר א׳': 'אֲדָר רִאשׁוֹן', 'אדר ב׳': 'אֲדָר שֵׁנִי' };
    const DAYS = ['רִאשׁוֹן', 'שֵׁנִי', 'שְׁלִישִׁי', 'רְבִיעִי', 'חֲמִישִׁי', 'שִׁשִּׁי', 'שַׁבַּת קֹדֶשׁ'], AND = ['וְרִאשׁוֹן', 'וְשֵׁנִי', 'וּשְׁלִישִׁי', 'וּרְבִיעִי', 'וַחֲמִישִׁי', 'וְשִׁשִּׁי', 'וְשַׁבַּת קֹדֶשׁ'];
    const plainDay = n => n === 6 ? 'שבת' : E.weekdays[n].replace('יום ', '');
    function newMonth() {
      if (!d.blessMonth) return [];
      const name = d.blessMonth, first = E.day(E.add(d.iso, (d.monthLength - d.day) + 1)), two = d.monthLength === 30, y = first.weekday, x = (y + 6) % 7;
      const says = note('ראש חודש ' + name + ' יחול ביום ' + (two ? plainDay(x) + ' וביום ' : '') + plainDay(y) + '. את רגע המולד שומעים בבית הכנסת.', 'day/' + (two ? E.add(first.iso, -1) : first.iso));
      const seal = spec => r(spec, { drop: e ? [first.winter ? 'ולטללי ברכה' : 'ולגשמים בעתם'] : first.winter ? [] : ['ולגשמים בעתם'], paren: 'plain' });
      if (e) {
        const spec = '65:7', month = 'רֹאשׁ חֹדֶשׁ ' + MONTHS[name] + ' בְּיוֹם ' + (two ? DAYS[x] + ' ' + AND[y] : DAYS[y]) + '.';
        const text = r(spec, { upto: 'יהא לנו' }) + ' ' + month + ' ' + T.cut(seal(spec), { from: 'יחדשהו' });
        return [says, ...['65:3', '65:4', '65:5', '65:6'].map(q => with_(LEADER, q)).flat(), say(LEADER, text, addr(spec)), amen(addr(spec))];
      }
      const [c, n] = a ? [307, 2] : [115, 2], p = k => c + ':' + (n + k), at = a ? 2 : 3;
      const month = 'רֹאשׁ חֹדֶשׁ ' + MONTHS[name] + ' יִהְיֶה בְּיוֹם ' + (two ? DAYS[x] + ' וּבְיוֹם ' : '') + DAYS[y] + ' ' + r(p(at), { from: 'הבא עלינו' });
      return [says, line(ALL, p(0), a ? null : { paren: 'plain' }), line(LEADER, a ? p(1) : p(2)), say(LEADER, month, addr(p(at))), say(ALL, seal(p(at + 1)), addr(p(at + 1)))];
    }
    /* The siddur of the eastern communities announces two of the fasts on the Shabbat before them. */
    function fastCall() {
      if (!e || !d.shabbat) return [];
      for (let i = 1; i < 8; i++) {
        const f = E.day(E.add(d.iso, i)), tamuz = f.fast === 'צום י״ז בתמוז';
        if (tamuz || f.fast === 'עשרה בטבת') return [say(LEADER, r('66:3', { drop: tamuz ? 'לעשרה בטבת העשירי' : 'לי״ז בתמוז הרביעי' }).replace(/(יִהְיֶה יוֹם)/, '$1 ' + DAYS[f.weekday]), addr('66:3'))];
      }
      return [];
    }

    return { line, say, amen, note, with_, addr, crown, kaddish, barchu, kedusha, modim, kohanim, repetition, attributes, torahOut, aliyaBefore, aliyaAfter, lifting, haftara, rolling, torahBack, newMonth, fastCall };
  }
  Object.assign(_, { voices, roles: { LEADER, PEOPLE, ALL, MOURNER, CALLED, NOTE } });
})();
