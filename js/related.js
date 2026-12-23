/* סידור אור יומי | Related: what is connected to this page, and why.

   Related.init(json)              links.json, as an object or as text
   Related.of(id, limit, rite)     -> [{id, type, title, path, why}], the strongest connection first
     id     book/<book>/<chapter>, book/<book>/<chapter>/<verse>, person/<id>, story/<id>, prayer/<key>, day/<key>
     limit  optional. With a limit the first rows are also kept varied, so that one kind does not fill them all
     rite   optional, "edot" | "ash" | "sf": only prayer sections and verses that this rite has

   Every row rests on an exact reference in links.json. Two pages are also connected when both name the very same
   verse or passage; then "why" ends with that verse. No row is invented: a page without a reference returns [].
   Symmetric: when B is in of(A), then A is in of(B). A text counts as its chapter, and two tellings of one story count as one.
   ES5, no dependencies, no storage, no network. */
(function (root) {
  'use strict';
  var nodes = {}, reasons = {}, units = {}, links = {};
  var READING = { dr: 1, dm: 1, df: 1, dg: 1, ds: 1 };
  // Five pages of one kind at one verse: everybody quotes it, so it connects nobody in particular.
  var CROWD = 5;

  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function type(id) { return id.slice(0, id.indexOf('/')); }
  function place(id) {
    var p = String(id).split('/');
    if (p[0] === 'book' && p.length > 3 && !has(nodes, id)) return { page: p.slice(0, 3).join('/'), verse: Number(p[3]) || 0 };
    return { page: String(id), verse: 0 };
  }
  // "2,14-18" -> [[2,2],[14,18]]. No verses = the whole chapter = null.
  function runs(text) {
    var out = [], list, i, m;
    if (!text) return null;
    list = String(text).split(',');
    for (i = 0; i < list.length; i++) {
      m = list[i].split('-');
      out.push([Number(m[0]), Number(m[1] || m[0])]);
    }
    return out;
  }
  function amount(r) {
    var n = 0, i;
    for (i = 0; r && i < r.length; i++) n += r[i][1] - r[i][0] + 1;
    return n;
  }
  function covers(r, v) {
    for (var i = 0; i < r.length; i++) if (r[i][0] <= v && v <= r[i][1]) return true;
    return false;
  }
  // The verses that two lists share. A connection by verse needs exact verses on both sides.
  function shared(a, b) {
    var out = [], i, j, from, to;
    if (!a || !b) return out;
    for (i = 0; i < a.length; i++) for (j = 0; j < b.length; j++) {
      from = Math.max(a[i][0], b[j][0]);
      to = Math.min(a[i][1], b[j][1]);
      if (from <= to) out.push([from, to]);
    }
    return out;
  }

  // Hebrew numerals, as in the siddur: 15 = ט״ו, 16 = ט״ז.
  function numeral(n) {
    var s = '', tens = ' יכלמנסעפצ', ones = ' אבגדהוזחט';
    if (!(n > 0 && n < 1000)) return String(n);
    while (n >= 400) { s += 'ת'; n -= 400; }
    if (n >= 100) { s += 'קרש'.charAt(Math.floor(n / 100) - 1); n %= 100; }
    s += n === 15 ? 'טו' : n === 16 ? 'טז' : (tens.charAt(Math.floor(n / 10)) + ones.charAt(n % 10)).replace(/ /g, '');
    return s.length === 1 ? s + '׳' : s.slice(0, -1) + '״' + s.slice(-1);
  }
  function span(r) { return numeral(r[0]) + (r[1] > r[0] ? '–' + numeral(r[1]) : ''); }
  var PLURAL = { 'פסוק': 'פסוקים', 'משנה': 'משניות', 'הלכה': 'הלכות', 'סעיף': 'סעיפים', 'ס״ק': 'ס״ק', 'אות': 'אותיות' };
  function unit(page) { var b = page.split('/')[1]; return has(units, b) ? units[b] : ''; }
  // " · פסוק ד׳", " · פסוקים ב׳, י״ד–י״ח ועוד". Empty when people do not cite this book by number.
  function detail(page, r) {
    var u = unit(page), out = [], i;
    if (!u || !r || !r.length) return '';
    for (i = 0; i < r.length && i < 3; i++) out.push(span(r[i]));
    return ' · ' + (amount(r) > 1 ? PLURAL[u] : u) + ' ' + out.join(', ') + (r.length > 3 ? ' ועוד' : '');
  }
  function cite(page, r) { return nodes[page].n + (r && r.length === 1 && unit(page) ? ', ' + span(r[0]) : ''); }

  function init(json) {
    var i, e, k, list, id;
    if (typeof json === 'string') json = JSON.parse(json);
    nodes = json.nodes; reasons = json.reasons; units = {}; links = {};
    for (id in nodes) if (has(nodes, id) && !nodes[id].p) nodes[id].p = id;
    for (k in json.units || {}) if (has(json.units, k)) {
      list = json.units[k].split(' ');
      for (i = 0; i < list.length; i++) units[list[i]] = k;
    }
    function add(from, to, mine, theirs, edge) {
      if (!has(links, from)) links[from] = [];
      // mine = the verses on this side, theirs = the verses on the other side
      links[from].push({ to: to, mine: mine, theirs: theirs, code: edge[2], weight: edge[3], rites: edge[5] || '' });
    }
    for (i = 0; i < json.edges.length; i++) {
      e = json.edges[i];
      if (!has(nodes, e[0]) || !has(nodes, e[1]) || e[0] === e[1]) continue;
      k = runs(e[4]);
      add(e[0], e[1], null, k, e);
      add(e[1], e[0], k, null, e);
    }
    return api;
  }

  function inRite(link, rite) {
    var r;
    if (!rite) return true;
    if (link.rites && (' ' + link.rites + ' ').indexOf(' ' + rite + ' ') < 0) return false;
    r = nodes[link.to].r;
    return !r || (' ' + r + ' ').indexOf(' ' + rite + ' ') >= 0;
  }
  function telling(id) { return has(nodes, id) && nodes[id].same || id; }
  function crowded(page, kind, verse) {
    var list = links[page], seen = {}, n = 0, i;
    for (i = 0; i < list.length; i++) if (type(list[i].to) === kind && list[i].mine && covers(list[i].mine, verse) && !has(seen, list[i].to)) {
      seen[list[i].to] = 1;
      if (++n >= CROWD) return true;
    }
    return false;
  }
  // Two pages that stand at one verse: which pairs say something, and what. '' = nothing to say.
  function meeting(a, x, b, y) {
    var pair = [a, b].sort().join(' '), day = a === 'day' ? x : y, other = a === 'day' ? y : x, bible = unit(x.to) === 'פסוק' && /^book\/(?:t\d+|psalms)\//.test(x.to);
    if (pair === 'day day' || pair === 'prayer prayer' || a === 'book' || b === 'book') return '';
    // Two biographies meet only through the very deed that one of them tells.
    if (pair === 'person person') return x.code === 'bl' || y.code === 'bl' ? (bible ? 'x1' : 'x2') : '';
    if (a === 'day' || b === 'day') {
      if (pair === 'day person') return day.code === 'dr' && other.code === 'bl' && /^day\/parsha-/.test(a === 'day' ? x.from : y.to) ? 'x6' : '';
      if (day.code === 'dr' && /^day\/parsha-/.test(a === 'day' ? x.from : y.to)) return 'x7';
      return day.code === 'df' || day.code === 'dg' || day.code === 'ds' ? 'x8' : READING[day.code] ? 'x4' : bible ? 'x1' : 'x2';
    }
    if (x.code === 'pv' || y.code === 'pv') return 'x3';
    return bible ? 'x1' : 'x2';
  }

  function of(id, limit, rite) {
    var here = place(id), self = here.page, kind, list, found = {}, order = [], i, j, l, m, n, r, code, extra, out;
    if (!has(links, self)) return [];
    kind = type(self); list = links[self];

    function offer(page, score, why, verses) {
      var old, t = telling(page);
      if (page === self || t === telling(self)) return;
      old = has(found, page) ? found[page] : null;
      if (!old) { found[page] = { page: page, score: score, why: why, verses: verses, ways: 1 }; order.push(page); return; }
      old.ways++;
      if (score > old.score) { old.score = score; old.why = why; old.verses = verses; }
    }

    // 1. What is written in the data itself.
    for (i = 0; i < list.length; i++) {
      l = list[i];
      if (!inRite(l, rite) || here.verse && l.mine && !covers(l.mine, here.verse)) continue;
      n = amount(l.mine || l.theirs);
      extra = here.verse ? '' : detail(self, l.mine);
      if (l.theirs && l.theirs.length > 1) extra = detail(l.to, l.theirs);
      // Between equal references: more verses, and a person who has more pages of his own.
      m = type(l.to) === 'person' ? Math.min(4, links[l.to].length / 8) : 0;
      offer(l.to, l.weight + Math.min(4, n / 5) + m + (here.verse && l.mine ? 8 : 0), reasons[l.code] + extra, l.theirs);
    }

    // 2. Two pages that name the very same verse or passage.
    if (kind !== 'book') for (i = 0; i < list.length; i++) {
      l = list[i];
      if (!l.theirs || !inRite(l, rite)) continue;
      for (j = 0; j < links[l.to].length; j++) {
        m = links[l.to][j];
        if (m.to === self || !inRite(m, rite)) continue;
        r = shared(l.theirs, m.mine);
        if (!r.length) continue;
        code = meeting(kind, { code: l.code, to: l.to, from: self }, type(m.to), { code: m.code, to: m.to, from: l.to });
        if (!code || crowded(l.to, kind, r[0][0]) || crowded(l.to, type(m.to), r[0][0])) continue;
        n = amount(r);
        // A person of the weekly portion: the more verses of it tell about him, the higher he stands.
        offer(m.to, (code === 'x6' ? 26 + Math.min(16, 2 * n) : 18 + 0.42 * Math.min(l.weight, m.weight)), reasons[code] + ' · ' + cite(l.to, [r[0]]), null);
      }
    }

    // 3. Another story about the same person, by the person's id.
    if (kind === 'story') for (i = 0; i < list.length; i++) if (type(list[i].to) === 'person') {
      l = links[list[i].to];
      for (j = 0; j < l.length; j++) if (type(l[j].to) === 'story' && l[j].to !== self) offer(l[j].to, 42, reasons.x5 + ' · ' + nodes[list[i].to].n, null);
    }

    order = order.map(function (page) { var f = found[page]; f.score += Math.min(4, f.ways - 1); return f; });
    order.sort(function (a, b) { return b.score - a.score || (a.page < b.page ? -1 : a.page > b.page ? 1 : 0); });
    // One telling of a story is enough.
    n = {};
    order = order.filter(function (f) { var t = telling(f.page); if (has(n, t)) return false; n[t] = 1; return true; });
    if (limit >= 0) order = varied(order, Math.floor(limit));

    out = [];
    for (i = 0; i < order.length; i++) {
      l = order[i]; m = nodes[l.page]; r = l.verses;
      out.push({
        id: r && r.length === 1 && r[0][0] === r[0][1] ? l.page + '/' + r[0][0] : l.page,
        type: m.t, title: m.t === 'book' ? cite(l.page, r) : m.n,
        path: r ? m.p + '/' + r[0][0] : m.p, why: l.why
      });
    }
    return out;
  }
  // The strongest rows, but no kind takes more than half of them while another kind is waiting.
  function varied(rows, limit) {
    var top = [], rest = [], used = {}, most = Math.max(1, Math.ceil(limit / 2)), i, t;
    for (i = 0; i < rows.length; i++) {
      t = type(rows[i].page);
      if (top.length < limit && (used[t] || 0) < most) { used[t] = (used[t] || 0) + 1; top.push(rows[i]); } else rest.push(rows[i]);
    }
    top = top.concat(rest).slice(0, limit);
    top.sort(function (a, b) { return b.score - a.score || (a.page < b.page ? -1 : 1); });
    return top;
  }

  var api = { init: init, of: of };
  root.Related = api;
}(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : this));
