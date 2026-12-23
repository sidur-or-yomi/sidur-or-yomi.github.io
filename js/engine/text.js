/* OR.engine 3/9 · text
 * Reads a row of a bundled siddur and turns the printed page into words to say.
 * The packs stay as they are. Everything here happens on a copy, on the way to the reader:
 * cantillation off, the Name as ה׳, qere instead of ktiv, conditions of the day resolved,
 * and every printed instruction (always unpointed in these editions) taken out of the prayer. */
(() => {
  'use strict';
  const E = globalThis.OR.engine;
  const HOLAM = '\u05b9', VOWEL = /[\u05b0-\u05bb]/, MARK = /[\u05b0-\u05bc\u05c1\u05c2]/, M = '[\\u05b0-\\u05bc\\u05c1\\u05c2]*';
  const units = w => w.match(/[א-ת][^א-ת]*/g) || [];

  /* ---------- 1. Mending the Ashkenaz pack ----------
   * 159 chapters of the bundled Ashkenaz siddur lost every holam and every mark of the letter sin
   * (עולָם, שמְחָה). Both losses are regular, so both can be undone: a table of the words with a sin,
   * a table of short words that lost all their marks, and a rule for the holam.
   * Compared word by word with the same phrases in the undamaged siddurim and the Tanakh (tests/engine). */
  const damaged = ch => (ch >= 225 && ch <= 414) || [369, 370, 438, 439, 443, 444].includes(ch);
  const pairs = s => s.split(' ').filter(Boolean).map(x => x.normalize('NFC').split('='));
  const loss = w => units(w).map(x => x.includes('\u05c2') ? x[0] + (x.includes('\u05bc') ? '\u05bc' : '') : x.replace(/\u05b9/g, '')).join('').normalize('NFC');
  const sin = new Map(pairs(
    'בָּשָׂר לַעֲשׂוֹת הַמַּעֲשִׂים כַּשַּׂלְמָה יִשְׂרָאֵל יִפְרוֹשׂ נַעֲשֶׂה וְהַמִּשְׂרָה בְּיִשְׂרָאֵל לַשֶּׂכְוִי עָשַׂנִי שֶׁעָשַׂנִי שֶׁעָשָׂה ' +
    'וּבְמַעֲשִׂים מִשִּׂנְאַת וּמִשָּׂטָן וַיִּשָּׂא וַיָּשֶׂם הַשֶּׂה תַּעַשׂ חָשַׂכְתָּ עָשִׂיתָ שְׂפַת הַשְׂכֵּל מַעֲשֵׂיהֶם וּמִשִּׂמְחָתְךָ ' +
    'שֶׁשָּׂמַחְתָּ מַעֲשֵׂה תַּעֲשֶׂה עֲשֵׂה וְעָשִׂיתָ בְּשָׂרוֹ וְשָׂמוֹ כְּבָשִׂים הַכֶּבֶשׂ וַעֲשִׂירִית הָעֲשֻׂיָה לַכֶּבֶשׂ עָשָׂר שְׂרָף ' +
    'לַבְּשָׂמִים מִשְׂגָּב שַׂגְּבֵנוּ וְיִשְׂרָאֵל שְׂפָתֵינוּ שִׂיחַ שִׂפְתוֹתֵינוּ כְבָשִׂים עֶשְׂרֹנִים וְעִשָּׂרֹן עִשָּׂרוֹן וּשְׂעִיר יֵעָשֶׂה ' +
    'וְשָׂעִיר הַנִּשְׂרָפִים וּשְׂעִירִים נִשְׂרָפִין שְׂעִירֵי עֶשְׂרֵה וְיִתְנַשֵּׂא יַעֲשֶׂה שִׂמַּחְתָּ שַׂקִּי שִׂמְחָה וְעוֹשֶׂה שָׂכָר שִׂיחוּ ' +
    'יִשְׂמַח עָשָׂה לְיִשְׂרָאֵל בַּשְּׂרוּ שְׂאוּ יִשְׂמְחוּ הַשָּׂדֶה הִנָּשֵׂא וְנַשְּׂאֵם וּמַעֲשֵׂה יָשִׂישׂ מְשַׂמְּחֵי חֲשֹׂךְ וְיִשְׂמָחוּ ' +
    'וּשְׂפָתֶיךָ וַעֲשֵׂה בְּעוֹשֵׂי וְשֹׂנְאֵי שַׂבְּעֵנוּ וְנִשְׂמְחָה שַׂמְּחֵנוּ שַׂמְתָּ יִשָּׂאוּנְךָ אֲשַׂגְּבֵהוּ אַשְׂבִּיעֵהוּ נְשִׂאִים ' +
    'עֹשֵׂיהֶם לְעֹשֵׂה עָשׂוֹר מַעֲשֵׂהוּ נַעֲשׂוּ שִׂמַּחְתַּנִי בְּמַעֲשֵׂי מַעֲשֶׂיךָ עֵשֶׂב יִשְׂגֶּה בְּשֵׂיבָה נָשְׂאוּ יִשְׂאוּ בְּמַעֲשָׂיו ' +
    'אָשִׂיחָה מַעֲשָׂיו יְשַׂבֵּרוּ וּמַשְׂבִּיעַ שִׂבְרוֹ הַשָּׂם יַשְׂבִּיעֵךְ רֶמֶשׂ שָׂרִים נִשְׂגָּב בְּעֹשָׂיו וְהַמִּתְנַשֵּׂא כַּשְׂדִּים ' +
    'וְשַׂמְתָּ וַתַּעַשׂ אַשִּׂיג עֵשָׂו וְהַמֵּשִׂיחַ וְשִׂפְתוֹתֵינוּ פְרוּשׂוֹת שֶׁעָשִׂיתָ וּבְשָׂבָע וְנִשָּׂא מַעֲשֵׂי מִתְנַשְּׂאִים וּלְהַשְׂכִּיל ' +
    'וְלַעֲשׂוֹת בְּשָׂדְךָ וְשַׂמְתֶּם וְעָשׂוּ וַעֲשִׂיתֶם יָשִׂים בְּשִׂמְחָה שְׂפָתַי יִשְׂבְּעוּ לְמַעֲשֵׂה וְשַׂמְּחֵנוּ יִשָּׂא וְיָשֵׂם וּשְׂפָתַי ' +
    'כְּמַעֲשֶׂיךָ מְשַׂנְאֶיךָ מַעֲשִׂים מִמַּעֲשּים=מִמַּעֲשִׂים בִשכַר=בִּשְׂכַר בִּשְׂכַר שָׂרָה וּלְמַעֲשִׂים וּבְיִשְׂרָאֵל מְשַׂמֵּחַ לְשָׂשׂוֹן ' +
    'וּלְשִׂמְחָה וְלִבְשׂוֹרוֹת וְשִׂרְיוֹן וַיֶּחֱשֹׂף נָשָׂא וְהִנָּשְׂאוּ וּשְׂאוּ שַׂרְפֵי בְשִׂמְחָה וְעִשָּׂרוֹן שֶׁתָּשִׂים עָשָׂנוּ שָׂמָנוּ ' +
    'בָשָׂר שֵׂיבָה עָשִׂיתִי אֶשָּׂא בְּשָׂרִי וּשְׂעַר שִׂמְחָתוֹ נְשָׂאָם כִּבְשָׂמִים שִׂיחִי הַנְּשׂוּאִים שָׂדָי תִּשְׂבַּע וְעֵשֶׂב יְשַׂמַּח ' +
    'תִרְמֹשׂ לְשַׂחֶק יְשַׂבֵּרוּן יִשְׂבְּעוּן אֶשְׂמַח וּשְׂעִירֵי שׂוֹנֵא נִשְׂמַח בְּשִׂמְחַת וְעִשרון=וְעִשָּׂרוֹן שְׂרָפִים הַמַּעֲשֶׂה הַמַעֲשֶׂה ' +
    'לְשִׂמְחָה שִׂמְחָתֵנוּ וְהַשִּׂיאֵנוּ וּלְשָׂשׂוֹן וּבְשָׂשׂוֹן וְיִשְׂמְחוּ וּשְמו=וּשְׁמוֹ תַעֲשׂוּ שְׂעִירִים עֲשָׂרָה שֶׁעָשׂוּ שִׂימָהּ ' +
    'וָשׂוֹבַע שִׂימֵנוּ לְשׂוֹבַע בִּבְשׂוֹרַת וְשַׂחְתָּ דְיִשְׂרָאֵל עוֹשה=עוֹשֶׂה'
  ).map(([k, v]) => v ? [k, v] : [loss(k), k]));
  // Regular rule would miss these, or the print has a slip in them.
  const odd = new Map(pairs('יָדַיּם=יָדָיִם עָלֵינו=עָלֵינוּ קָרְאֵנו=קָרְאֵנוּ שֶׁצִּוִּיתָנו=שֶׁצִּוִּיתָנוּ מִלְזּעוק=מִלִּזְעוֹק דּורֶשְׁיךָ=דּוֹרְשֶׁיךָ ' +
    'בְחֻרות=בַחֲרוּת הגֵר=הַגֵּר וּלְאַמְטויֵי=וּלְאַמְטוּיֵי בֹּוטֵחַ=בּוֹטֵחַ הַלְלוָּיהּ=הַלְלוּיָהּ לִִרְצּות=לִרְצוֹת בּינֵינוּ=בֵּינֵינוּ הִוא=הִוא יְראוּ=יְראוּ לבּו=לִבּוֹ ' +
    'גָאה=גָאֹה גָּאה=גָּאֹה בָּאפֶל=בָּאֹפֶל אַתְקִיּנוּ=אַתְקִינוּ שׁכֹּחוֹ=שֶׁכֹּחוֹ בְשֹמִים=בְשָׂמִים עוֹשֹה=עוֹשֶׂה מַעֲשֹה=מַעֲשֵׂה שֶׁעָשֹה=שֶׁעָשָׂה יִשְֹרָאֵל=יִשְׂרָאֵל הַיום=הַיּוֹם'));
  // Words that were left with no mark at all. Mended only between pointed words.
  const bare = new Map(pairs('לא=לֹא יום=יוֹם לו=לוֹ טוב=טוֹב אותו=אוֹתוֹ עוד=עוֹד בו=בוֹ עשה=עֹשֶׂה זאת=זֹאת כל=כֹל עז=עֹז אור=אוֹר שם=שָׂם או=אוֹ אתו=אֹתוֹ קול=קוֹל הוד=הוֹד ' +
    'חון=חוֹן טובות=טוֹבוֹת עושה=עוֹשֶׂה הודו=הוֹדוֹ רוב=רוֹב אות=אוֹת שר=שַׂר סוף=סוֹף שאר=שְׂאֹר בור=בוֹר אותת=אוֹתֹת אתת=אֹתֹת עוז=עוֹז חק=חֹק חומות=חוֹמוֹת נשא=נֹשֵׂא מור=מוֹר ' +
    'אורות=אוֹרוֹת עוף=עוֹף עושי=עוֹשֵׂי ששון=שָׂשׂוֹן צאן=צֹאן שים=שִׂים עשי=עֹשֵׂי חול=חוֹל דור=דוֹר בוא=בוֹא'));
  function holam(w) {
    const u = units(w).map(x => [x[0], x.slice(1)]), n = u.length, has = i => VOWEL.test(u[i][1]);
    for (let i = 1; i < n; i++) { // a vav without any mark
      if (u[i][0] !== 'ו' || u[i][1]) continue;
      const p = u[i - 1], x = u[i + 1];
      if (x && x[0] === 'ו' && x[1] === '\u05bc') continue;            // before a shuruk
      if (i === n - 1 && p[0] === 'י' && !p[1]) continue;             // ־יו
      if (i === n - 1 && has(i - 1) && !p[1].includes('\u05b0')) continue;
      u[i][1] = HOLAM;
    }
    for (let i = 0; i < n - 1; i++) { // a letter left without a vowel
      const [c, m] = u[i];
      if (has(i) || c === 'ו') continue;
      const nx = u[i + 1];
      if (nx[0] === 'ו' && (nx[1] === HOLAM || nx[1] === '\u05bc')) continue;
      if (c === 'י' && !m && i && /[\u05b4-\u05b8]/.test(u[i - 1][1])) continue;
      if (c === 'א' && i && !u[i - 1][1].includes('\u05b0')) continue;
      u[i][1] = m + HOLAM;
    }
    return u.map(x => x.join('')).join('').normalize('NFC');
  }
  function mendWord(w) {
    if (odd.has(w)) return odd.get(w);
    const f = sin.get(w) || w;
    return odd.get(f) || holam(f);
  }
  function mend(text) {
    const parts = text.split(/([א-ת][א-ת\u05b0-\u05bc\u05c1\u05c2]*)/);
    const pointed = i => i > 0 && i < parts.length && MARK.test(parts[i]);
    return parts.map((w, i) => {
      if (!(i % 2)) return w;
      if (MARK.test(w)) return mendWord(w);
      if (!bare.has(w) || /["״׳']/.test((parts[i - 1] || '').slice(-1) + (parts[i + 1] || '').slice(0, 1))) return w;
      return pointed(i - 2) || pointed(i + 2) ? bare.get(w) : w;
    }).join('');
  }

  /* ---------- 2. One clean copy of a row ---------- */
  const PRE = '((?:[ובכלמשהד]' + M + '){0,3})', LETTER = 'א-ת\\u05b0-\\u05bc\\u05c1\\u05c2', START = '(^|[^' + LETTER + '])', END = '(?![' + LETTER + '])';
  const NAME = new RegExp(START + PRE + 'י(' + M + ')ה(' + M + ')ו(' + M + ')ה' + M + '(?![א-ת])', 'g');
  const GLUED = new RegExp('י' + M + 'ה' + M + 'ו' + M + 'ה' + M + '(?![א-ת])', 'g');
  const KAVANA = new RegExp('י' + M + 'ו' + M + 'ה' + M + 'ו' + M + 'ו' + M + 'ו' + M + 'ה' + M + 'ו' + M + '(?![א-ת])', 'g');
  const YY = new RegExp(START + PRE + 'י[\\u05b0\\u05b9]*[-\\u2011]?י\\u05b8?' + END, 'g');
  const H = new RegExp(START + '((?:[ובכלמשהד]' + M + '){0,2})ה[\'׳](?![א-ת"״])', 'g');
  // Words that lost their vowels here and there in the other two siddurim.
  const SLIP = new RegExp('(^|עַל |[^' + LETTER + '])(כ\\u05bcל|ב\\u05bcא|ראש\\u05c1)(?![' + LETTER + '])(.?.?)', 'g');
  function clean(raw, id, ch) {
    let s = String(raw).replace(/[\ufb1d-\ufb4f]/g, c => c.normalize('NFKC')).normalize('NFC')
      .replace(/[\u0591-\u05af\u05bd\u05bf\u05c0\u05c4-\u05c6\u034f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff\u00ad\u25cc|*]/g, '')
      .replace(/\u05ba/g, HOLAM).replace(/\u05c7/g, '\u05b8').replace(/\u05c3/g, ':').replace(/[\u2010-\u2012]/g, '-').replace(/\u00a0/g, ' ');
    s = s.replace(/א(\u05b1|\u05b5|\u05b8|\u05b7)?-ל/g, 'א$1ל').replace(/(א\u05b1ל\u05b9|אל)ק(?=[\u05b0-\u05bc]*[יו])/g, (m, a, i, all) => /ה\u05b8$/.test(all.slice(0, i)) ? m : a + 'ה');
    s = s.replace(KAVANA, 'ה׳').replace(NAME, (m, a, p, y, h, v) =>
      a + p + (v.includes('\u05b4') && !h.includes('\u05b4') ? (p ? 'אלֹהִים' : 'אֱלֹהִים') : 'ה׳'))
      .replace(GLUED, ' ה׳').replace(YY, '$1$2ה׳').replace(H, '$1$2ה׳').replace(/(אַתָּה )ד['׳]/g, '$1ה׳');
    // A sin dot printed over another letter is a holam that slipped.
    s = s.replace(/([א-רת][\u05b0-\u05bc]*)\u05c2/g, '$1' + HOLAM).normalize('NFC');
    if (id === 'ash' && damaged(ch)) s = mend(s);
    else s = s.replace(SLIP, (m, a, w, after) => a + (w === 'כ\u05bcל' ? (/^ [א-ת]/.test(after) && !/עַל $/.test(a) ? 'כָּל' : 'כֹּל') : w === 'ב\u05bcא' ? 'בֹּא' : 'רֹאשׁ') + after)
      .replace(/(וְלִבָּא) דכל (?=עַמָּךְ)/g, '$1 דְּכָל ');
    // Qere in square brackets, beside or after the ktiv.
    s = s.replace(/\s*\{[פס]\}/g, '').replace(/\(([^()\s]{1,26})\)\s*\[([^\]\n]+)\]/g, '$2').replace(/\[([^\]\n]+)\]\s*\(([^()\s]{1,26})\)/g, '$1')
      .replace(/(^|[\s־(])([א-ת]{2,12}) \[([^\]\n]*[\u05b0-\u05bb][^\]\n]*)\]/g, (m, a, k, q) => alike(k, bones(q)) ? a + q : m);
    return s.replace(/''/g, '״').replace(/["“”„]/g, '״').replace(/['’‘`]/g, '׳')
      .replace(/(בָּרוּךְ אַתָּה ה׳)[.:](?=\s)/g, '$1').replace(/(מֶלֶךְ הָעוֹלָם)[.:](?= \S)/g, '$1,')
      .replace(/[ \t]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/ ([,.:;!?])/g, '$1').trim();
  }
  const bones = w => w.replace(/[^א-ת]/g, '');
  function alike(a, b) {
    if (a === b || !b) return a === b;
    if (Math.abs(a.length - b.length) > 2) return false;
    const rest = b.split('');
    let hit = 0;
    for (const c of a) { const i = rest.indexOf(c); if (i >= 0) { rest.splice(i, 1); hit++; } }
    return hit >= Math.max(a.length, b.length) - 2 && hit >= 2;
  }

  /* ---------- 3. Cutting by the consonants ----------
   * An anchor is written without points and must exist, otherwise the build fails loudly. */
  const flat = new Map();
  function skeleton(text) {
    let r = flat.get(text);
    if (r) return r;
    let s = '';
    const at = [];
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (MARK.test(c)) continue;
      s += c === '־' || c === '\n' ? ' ' : c;
      at.push(i);
    }
    at.push(text.length);
    if (flat.size > 600) flat.clear();
    flat.set(text, r = { s, at });
    return r;
  }
  function locate(text, word, last) {
    const { s, at } = skeleton(text), i = last ? s.lastIndexOf(word) : s.indexOf(word);
    if (i < 0) throw new Error('חסר גבול בנוסח: ' + word);
    let end = at[i + word.length - 1] + 1;
    while (end < text.length && MARK.test(text[end])) end++;
    return [at[i], end];
  }
  /* o = {from, after, upto, before, drop, last}. "~" in front of a word means its last place. */
  function cut(text, o) {
    if (!o) return text;
    const find = w => w[0] === '~' ? locate(text, w.slice(1), true) : locate(text, w, false);
    if (o.from) text = text.slice(find(o.from)[0]);
    if (o.after) text = text.slice(find(o.after)[1]);
    if (o.upto) text = text.slice(0, find(o.upto)[1]);
    if (o.before) text = text.slice(0, find(o.before)[0]);
    for (const w of [].concat(o.drop || [])) {
      const [a, b] = w.split('…');
      const p = locate(text, a), q = b == null ? p : locate(text.slice(p[0]), b).map(x => x + p[0]);
      text = text.slice(0, p[0]) + text.slice(q[1]).replace(/^[.,:;]+/, '');
    }
    return tidy(text);
  }
  const tidy = s => s.replace(/[ \t]+/g, ' ').replace(/ ?\n[\n ]*/g, '\n').replace(/ ([,.:;!?])/g, '$1').replace(/^[\s,.:;–-]+/, '').replace(/\n[,.:;–-]+\s*/g, '\n').replace(/\s*[–-]\s*$/, '').trim();

  /* ---------- 4. From print to speech ----------
   * st holds what is true on that day. A parenthesis that opens with an unpointed condition is
   * said or left out by it. Every other unpointed run is an instruction and goes to notes. */
  const rules = [
    [/^(?:ו|וב|ב|ל)?שבת(?: (?:אומר(?:ים)?|מוסיפים?|ו))?$/, st => st.shabbat],
    [/^(?:ו?ב|ל)?(?:יום טוב|יו״ט)(?: (?:אומר(?:ים)?|מוסיפי?ם?))?$/, st => st.yomtov],
    [/^בשבת וביו״ט(?: אומר(?:ים)?)?$/, st => st.grand],
    [/^ביו״ט שחל בשבת/, st => st.shabbat && st.yomtov],
    [/^בסוכה/, st => st.sukkah],
    [/^(?:ב|לש?)?(?:עשרת ימי תשובה|עשי״ת|בשבת שובה|שבת שובה|בשבת תשובה|שבת תשובה)|^בעשרת ימי תשובה|^בעשי״ת|^בשבת (?:שובה|תשובה)/, st => st.ten],
    [/^בעשרה/, st => st.ten10],
    [/^ב?שנת העיבור|^ב?שנה מעוברת/, st => st.ibbur],
    [/חוזר בו ביום|דעתו לחזור|רוצה לחזור/, st => st.back],
    [/^(?:ב|ל)?(?:ראש חודש|ר״ח)/, st => st.rosh],
    [/^(?:ב|ל)?חנוכה/, st => st.chanukah],
    [/^(?:ב|ל)?פורים/, st => st.purim]
  ];
  function condition(words, st) {
    const w = words.replace(/[:,.\-–]+/g, ' ').replace(/\s+/g, ' ').trim();
    for (const [re, fn] of rules) if (re.test(w)) return !!fn(st);
    return null;
  }
  const NAMED = /^[^א-ת]*[ובכלמשהד]?[\u05b0-\u05bc\u05c1\u05c2]*[ובכלמשהד]?[\u05b0-\u05bc\u05c1\u05c2]*ה׳[^א-ת]*$/;
  const kind = w => !/[א-ת0-9]/.test(w) ? 'x' : NAMED.test(w) ? 'n' : MARK.test(w) ? 'p' : 'u';
  function runs(line, out) {
    const w = line.split(' ').filter(Boolean), k = w.map(kind);
    k.forEach((t, i) => { // the Name belongs to the pointed words beside it
      if (t !== 'n') return;
      let a = i - 1, b = i + 1;
      while (a >= 0 && 'xn'.includes(k[a]) && k[a] !== 'p') a--;
      while (b < k.length && 'xn'.includes(k[b])) b++;
      k[i] = (k[a] === 'p' || k[b] === 'p' || (a < 0 && b >= k.length)) ? 'P' : 'u';
    });
    const said = [];
    let note = [];
    const flush = () => { if (note.length) out.push({ t: note.join(' '), at: said.slice(-3).join(' ') }); note = []; };
    w.forEach((t, i) => {
      const c = k[i].toLowerCase();
      if (c === 'u') note.push(t);
      else if (c === 'x') { if (note.length) note.push(t); else if (said.length) said.push(t); }
      else { flush(); said.push(t); }
    });
    flush();
    return said.join(' ');
  }
  function say(text, st, notes, open) {
    let guard = 0;
    while (/\([^()]*\)/.test(text) && guard++ < 40) {
      text = text.replace(/\(([^()]*)\)/g, (m, inner) => {
        const words = inner.trim().split(/\s+/);
        if (!words.some(w => 'pn'.includes(kind(w)))) { if (/[א-ת]{3}/.test(inner)) notes.push({ t: inner.trim(), aside: true }); return ''; }
        let i = 0;
        while (i < words.length && kind(words[i]) === 'u') i++;
        if (!i) return open === 'drop' ? '' : open === 'plain' ? inner : '\u27e8' + inner + '\u27e9';
        const lead = words.slice(0, i).join(' '), rest = words.slice(i).join(' ');
        if (/^(?:נ״א|י״א|ס״א|ויש|יש|נוסח|בחלק)/.test(lead)) { notes.push({ t: inner.trim(), aside: true }); return ''; }
        const ok = condition(lead, st);
        if (ok === null) { notes.push({ t: inner.trim(), unknown: true }); return ''; }
        return ok ? rest : '';
      });
    }
    text = text.replace(/\s*\[(?:אָמֵן|אמן)[.:]?\]/g, '').replace(/\[([^\]]*)\]/g, (m, x) => VOWEL.test(x) ? x : '');
    text = text.split('\n').map(l => runs(l, notes)).join('\n').replace(/\u27e8/g, '(').replace(/\u27e9/g, ')');
    return tidy(text.replace(/(^|\s)(ו[\u05b0-\u05bc]+)\s+(?=[א-ת])/g, '$1$2').replace(/,(?:\s*,)+/g, ',').replace(/[,:]\s*([.:])/g, '$1').replace(/([.:])\s*[.:](?=\s|$)/g, '$1'));
  }

  /* ---------- 5. Addresses ---------- */
  const store = new WeakMap();
  function row(pack, id, ch, n) {
    let c = store.get(pack);
    if (!c) store.set(pack, c = new Map());
    const key = ch * 1000 + n;
    let t = c.get(key);
    if (t == null) {
      const raw = pack[ch - 1] && pack[ch - 1][n - 1];
      if (typeof raw !== 'string' || !raw.trim()) throw new Error('חסר קטע בסידור: ' + id + ' ' + ch + ':' + n);
      c.set(key, t = clean(raw, id, ch));
    }
    return t;
  }
  // '13:2-6,8;14:1' -> [[13,2],[13,3] ...]
  function spots(spec) {
    const out = [];
    for (const part of spec.split(';')) {
      const [ch, list] = part.split(':');
      for (const p of list.split(',')) {
        const [a, b] = p.split('-').map(Number);
        for (let i = a; i <= (b || a); i++) out.push([+ch, i]);
      }
    }
    return out;
  }
  Object.assign(E._ = E._ || {}, { text: { clean, mend, cut, say, tidy, row, spots, locate, skeleton, damaged, kind } });
  E.cleanRow = (raw, id, ch) => clean(raw, id, ch);
})();
