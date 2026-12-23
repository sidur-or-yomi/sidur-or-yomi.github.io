/* OR.engine 10/10 · linear: the rites whose siddur is read in the order it is printed (Chabad, Yemen Baladi).
   A plan is a list of steps. A step names rows of the pack of that rite and the days on which they are said.
   No text of another rite is ever read here. What the pack does not hold is not shown: build() says so.
   Packs are built by data-src/siddur-src/build-siddurim.cjs. Classic script, no DOM, no storage. Loads after build.js. */
(function () {
  'use strict';
  const OR = globalThis.OR = globalThis.OR || {}, E = OR.engine, _ = E._, T = _.text;
  const LEADER = (_.roles && _.roles.LEADER) || 'שליח ציבור';
  const bare = s => String(s).replace(/־/g, ' ').replace(/[\u0591-\u05c7]/g, '').replace(/\s+/g, ' ').trim();
  const lead = raw => { const w = raw.split(/\s+/); let i = 0; while (i < w.length && 'ux'.includes(T.kind(w[i]))) i++; return bare(w.slice(0, i).join(' ')); };

  /* ---------- the day, as flags ---------- */
  function flags(S, service) {
    const d = S.d, c = S.ctx, fastDay = !!d.fast && d.festival !== 'kippur';
    const sv = service === 'mincha' ? 'mincha' : 'shacharit';
    let reading = false;
    try { reading = !!E.leyning(d.iso, { walled: d.walled, service: sv, rite: S.rite }); } catch (e) { reading = false; }
    const tach = E.tachanun(d, sv) && !d.tisha;
    const F = {
      service, minyan: !!c.minyan, alone: !c.minyan, full: S.full, brief: !S.full, man: !S.f, woman: S.f,
      ten: d.tenDays, rosh: d.rosh, chol: d.chol, yaale: d.yaale && !d.yomtov, chan: !!d.chanukah, purim: d.purim, nisim: !!d.chanukah || d.purim,
      fastDay, fast: fastDay && S.fasting, tisha: d.tisha, monThu: d.weekday === 1 || d.weekday === 4, reading, tach,
      cold: service === 'mincha' || service === 'musaf' ? d.winter : d.winterMorning, rain: d.rain, motzash: d.havdala,
      hallel: !!d.hallel, half: d.hallel === 'half', whole: d.hallel === 'full', omer: !!d.omer, shabbat: d.shabbat, yomtov: d.yomtov,
      sukkot: d.festival === 'sukkot', elul: d.monthNum === 6 || (d.monthNum === 7 && d.day <= 21), avinu: (d.tenDays || fastDay) && tach,
      toda: !(d.monthNum === 1 && d.day >= 14 && d.day <= 21) && !(d.monthNum === 7 && d.day === 9),
      shoes: !d.tisha && d.festival !== 'kippur', mincha: service === 'mincha', morning: service === 'shacharit', night: service === 'arvit'
    };
    for (let i = 0; i < 7; i++) F['w' + i] = d.weekday === i;
    return F;
  }
  const test = (cond, F) => !cond || cond.split('|').some(a => a.split('&').every(x => x[0] === '!' ? !F[x.slice(1)] : !!F[x]));

  /* ---------- words ---------- */
  // In the ten days a word in brackets takes the place of the word before it.
  const SWAP = [['האל', 'המלך הקדוש'], ['מלך אוהב צדקה ומשפט', 'המלך המשפט'], ['שלום', 'השלום']];
  function tenSwap(text) {
    for (const [prev, next] of SWAP) {
      for (let guard = 0; guard < 6; guard++) {
        const { s, at } = T.skeleton(text);
        let hit = -1, from = 0;
        for (let j = s.indexOf(next, from); j >= 0; j = s.indexOf(next, j + 1)) {
          const before = s.slice(0, j).replace(/[\s.,:;]+$/, '');
          if (before.endsWith(prev) && (before.length === prev.length || /[\s.,:;]/.test(before[before.length - prev.length - 1]))) { hit = j; from = before.length - prev.length; break; }
        }
        if (hit < 0) break;
        text = text.slice(0, at[from]) + text.slice(at[hit]);
      }
    }
    return text;
  }
  const first = spec => { const [c, n] = T.spots(String(spec).replace(/^.*\//, ''))[0]; return c + '/' + n; };
  function words(S, F, spec, o) {
    const parts = Array.isArray(spec) ? spec : [[spec, o]];
    let text = parts.map(p => Array.isArray(p) ? S.r(p[0], p[1]) : S.r(p, o)).filter(Boolean).join('\n');
    if (F.ten) text = tenSwap(text);
    return T.tidy(text);
  }

  /* ---------- the amida of a rite that prints it as one run of rows ---------- */
  function amida(S, F, at, R) {
    const [ch, from, to] = at, rite = S.rite, ref = n => 'book/' + rite + '/' + ch + '/' + n;
    let cur = null, n2 = 1;
    const flush = () => { if (cur && cur.parts.length) S.add(cur.id, cur.t, cur.parts, { ref: ref(cur.n) }); cur = null; };
    const open = (id, t, n) => { flush(); cur = { id, t, n, parts: [] }; };
    // A lone "ו" that ends an inserted row belongs to the first word of the next row.
    let vav = '';
    const put = (n, text, now) => {
      if (!cur) open('amida-' + (n2++), '', n);
      if (vav) { text = vav + text; vav = ''; }
      const m = /\s(ו[\u05b0-\u05bc]*)$/.exec(text);
      if (m) { vav = m[1]; text = text.slice(0, m.index); }
      cur.parts.push(now ? { s: text, now: true } : text);
    };
    const said = (n, o) => { let t = words(S, F, ch + ':' + n, o); if (o && o.colon && !/[:.]$/.test(t)) t += ':'; return t; };
    for (let n = from; n <= to; n++) {
      const raw = S.raw(ch + ':' + n)[0][1], L = lead(raw), B = bare(raw.slice(0, 400)), W = B.replace(/[.,:;!?]/g, '').replace(/\s+/g, ' ').replace(/^[^א-ת]+/, '');
      const start = !L && R.starts.find(x => W.startsWith(x[0]));
      let act = R.act(L, B, F, S);
      if (act === null && !start && !R.cont.some(x => W.startsWith(x))) act = undefined;
      if (act === undefined) throw new Error('הוראה לא מוכרת בעמידה: ' + (L || B.slice(0, 30)) + ' (' + ch + ':' + n + ')');
      if (act === false) continue;
      if (act && act.pub) { if (F.minyan && act.on !== false) { const keep = cur; flush(); S.pub(act.pub, act.t, [{ role: LEADER, text: said(n, act.o), ref: ref(n) }], { tag: 'בחזרת שליח הציבור' }); if (keep) cur = { id: keep.id + '-2', t: '', n: n + 1, parts: [] }; } continue; }
      if (start) open(start[1], start[2], n);
      if (act && act.block) { const keep = cur; flush(); S.add(act.block, act.t, said(n, act.o), { special: true, ref: ref(n), tag: act.tag }); if (keep) cur = { id: keep.id + '-2', t: '', n: n + 1, parts: [] }; continue; }
      put(n, said(n, act && act.o), !!(act && act.now));
    }
    flush();
  }

  /* ---------- running a plan ---------- */
  function run(S, F, steps) {
    for (const st of steps) {
      if (!st) continue;
      const [kind, id, t, spec, cond, o] = st;
      if (!test(cond, F)) continue;
      if (kind === 'A') { amida(S, F, spec, o); continue; }
      if (kind === 'F') { spec(S, F); continue; }
      if (kind === 'S') { sections(S, F, spec, o); continue; }
      if (kind === 'G') { S.guide(id, t, spec, o && o.ref, o && o.tag ? { tag: o.tag, special: !!o.special } : null); continue; }
      const text = words(S, F, spec, o && o.cut);
      if (kind === 'K') S.pub(id, t, [{ role: (o && o.role) || LEADER, text, ref: 'book/' + S.rite + '/' + first(Array.isArray(spec) ? (Array.isArray(spec[0]) ? spec[0][0] : spec[0]) : spec) }], o && o.tag ? { tag: o.tag } : null);
      else S.add(id, t, text, o && (o.tag || o.special) ? { tag: o.tag, special: !!o.special } : null);
    }
  }
  // The Torah reading of the day, as a list. The words themselves are read from the scroll.
  function reading(S, F) {
    let R = null;
    try { R = E.leyning(S.d.iso, { walled: S.d.walled, service: F.mincha ? 'mincha' : 'shacharit', rite: S.rite }); } catch (e) { R = null; }
    if (!R) return;
    const lines = R.aliyot.map(x => ({ role: 'בעל הקורא', label: x.name, text: x.label, ref: x.path }));
    if (R.maftir) lines.push({ role: 'בעל הקורא', label: 'מפטיר', text: R.maftir.label, ref: R.maftir.path });
    for (const h of R.haftara || []) lines.push({ role: 'המפטיר', label: 'הפטרה', text: h.label, ref: h.path });
    S.pub('reading', 'קריאת התורה', lines, { tag: R.title });
  }

  /* ---------- a siddur printed with headings and with a condition in front of what is not said every day ----------
     A row that begins with "§" is a heading: it opens a block. Words without points are the printer's: R.says(words) tells what they mean:
     true or false (a condition), 'note' (a remark, a role or a source: left out), or undefined (not known: the build stops). */
  function resolve(S, F, raw, head, R) {
    const lines = raw.split('\n'), out = [];
    let unit = true, skipNext = null;
    lines.forEach(line => {
      const w = line.split(/\s+/).filter(Boolean), seg = [];
      let cur = null, on = true, lone = true;
      const close = () => {
        if (!cur) return;
        const words = bare(cur.join(' ')), v = R.says(words, F, S, head);
        if (v === undefined) throw new Error('הוראה לא מוכרת: ' + words + ' (' + head + ')');
        if (v && typeof v === 'object') { if ('next' in v) { skipNext = !v.next; seg.wasSet = true; } } else if (v !== 'note') { on = !!v; cur.cond = true; }
        cur = null;
      };
      for (const x of w) {
        const k = T.kind(x);
        if (k === 'u' || (k === 'x' && cur)) {
          if (!cur) { cur = []; while (seg.length && /^[(\[–\-]+$/.test(seg[seg.length - 1])) cur.unshift(seg.pop()); }
          cur.push(x); continue;
        }
        if (cur) close();
        lone = false;
        if (on) seg.push(x);
      }
      let lastCond = false;
      if (cur) { const c = cur; close(); lastCond = !!c.cond; }
      // A condition that stands alone on its line holds for the rest of the row.
      if (lone && w.length && lastCond) unit = on;
      else if (!lone && skipNext !== null && !seg.wasSet) { const sk = skipNext; skipNext = null; if (!sk && unit && seg.length) out.push(seg.join(' ')); }
      else if (unit && seg.length) out.push(seg.join(' '));
    });
    return { text: out.join('\n'), skipNext };
  }
  function sections(S, F, at, R) {
    // at = [chapter, first row, last row, pack]. The pack is the siddur of the rite unless another book of the same rite is named.
    const [ch, from, to, pid] = at, rite = pid || S.rite, pack = S.ctx.packs, P = typeof pack === 'function' ? pack(rite) : pack[rite];
    if (!P) throw new Error('הספר עוד לא נטען: ' + rite);
    const end = Math.min(to || 1e9, P[ch - 1].length), seen = S.seen || (S.seen = {});
    let head = '', rule = R.heads[''] || {}, parts = [], first = from, skip = null;
    const flush = () => {
      if (parts.length) {
        // A row that ends with "word…" points at the next row, which begins with that word: the two are read as one.
        for (let i = 0; i + 1 < parts.length; i++) {
          const m = /(\S+)…\s*$/.exec(parts[i]), w1 = parts[i + 1].split(/\s+/)[0];
          if (m && bare(m[1]).replace(/^ו/, '') === bare(w1).replace(/[.,:]/g, '')) { parts[i] = parts[i].replace(/…\s*$/, '') + ' ' + parts[i + 1].slice(w1.length).trim(); parts.splice(i + 1, 1); }
        }
        let text = parts.join('\n');
        const notes = [];
        text = T.say(text, S.st || {}, notes, 'plain');
        if (notes.some(x => x.unknown)) throw new Error('תנאי לא מוכר: ' + notes.filter(x => x.unknown).map(x => x.t).join(' / ') + ' (' + head + ')');
        if (F.ten) text = tenSwap(text);
        text = T.tidy(text);
        if (text.trim()) {
          let id = rule.id || (R.prefix || 'part') + '-' + first; seen[id] = (seen[id] || 0) + 1; if (seen[id] > 1) id += '-' + seen[id];
          const t = rule.t != null ? rule.t : head, ref = 'book/' + rite + '/' + ch + '/' + first;
          if (rule.k === 'K') S.pub(id, t, [{ role: rule.role || LEADER, text, ref }], rule.tag ? { tag: rule.tag } : null);
          else S.add(id, t, text, { ref, tag: rule.tag || R.tag, special: !!rule.special });
        }
      }
      parts = [];
    };
    for (let n = from; n <= end; n++) {
      const raw = T.row(P, rite, ch, n);
      if (raw.startsWith('§')) { flush(); head = bare(raw.slice(1)); rule = R.heads[head] || {}; first = n + 1; skip = null; continue; }
      if (rule.skip || !test(rule.c, F)) continue;
      if (rule.pick && !rule.pick(n, F, bare(raw.slice(0, 60)))) continue;
      if (skip !== null) { const s = skip; skip = null; if (s) continue; }
      if (rule.split && parts.length) { const keep = rule, base = keep.base || keep.id || 'part'; flush(); rule = Object.assign({}, keep, { id: base + '-' + n, base, t: '' }); first = n; }
      const r = resolve(S, F, R.edit ? R.edit(raw, F) : raw, head, R);
      if (r.skipNext !== null) skip = r.skipNext;
      if (r.text.trim()) { if (!parts.length) first = n; parts.push(r.text); }
    }
    flush();
  }

  const RITES = {};
  const P = (id, t, spec, cond, o) => ['P', id, t, spec, cond, o], K = (id, t, spec, cond, o) => ['K', id, t, spec, cond, o];
  const G = (id, t, text, cond, o) => ['G', id, t, text, cond, o];
  Object.assign(_, { linear: { RITES, flags, test, run, amida, sections, resolve, reading, words, tenSwap, bare, lead, P, K, G } });

  /* ---------- what build.js asks ---------- */
  E._.linearBuild = function (key, ctx, d) {
    const R = RITES[ctx.rite];
    if (!R) return null;
    const service = /^(shacharit|mincha|arvit|musaf)$/.test(key);
    const why = R.cannot(key, d, ctx);
    if (why) return { unsupported: true, notice: why, blocks: [] };
    const S = _.scribe(ctx), F = flags(S, service ? key : 'shacharit');
    const plan = service ? R.services[key] : R.singles[key] && R.singles[key][1];
    if (!plan) return { unsupported: true, notice: R.absent(key), blocks: [] };
    const out = plan(S, F) || {};
    if (Array.isArray(out)) { run(S, F, out); return { S }; }
    if (out.steps) run(S, F, out.steps);
    return { S, title: out.title, notice: out.notice, options: out.options };
  };
  E._.linearHas = (rite, key, d, ctx) => { const R = RITES[rite]; if (!R) return false; if (R.cannot(key, d, ctx || {})) return false; return !!(R.services[key] || R.singles[key]); };
})();
