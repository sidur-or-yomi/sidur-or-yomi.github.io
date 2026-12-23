/* OR.engine 1/9 · calendar
 * The fixed Hebrew calendar, kept as in the Land of Israel. Pure arithmetic: no clock,
 * no time zone, no storage, no network. An ISO date means its DAYTIME Hebrew date.
 * For an evening pass the ISO date of the following day.
 * Checked day by day against @hebcal/core for 1900-2126 (tests/engine). */
(() => {
  'use strict';
  const OR = globalThis.OR = globalThis.OR || {};
  const E = OR.engine = OR.engine || {};
  const MS = 86400000;
  const mod = (x, n) => ((x % n) + n) % n;
  const weekdayOf = n => mod(n + 4, 7);
  const isoOf = n => new Date(n * MS).toISOString().slice(0, 10);
  function serial(iso) {
    const n = Date.parse(iso + 'T00:00:00Z') / MS;
    if (!Number.isInteger(n) || isoOf(n) !== iso) throw new RangeError('תאריך לא תקין: ' + iso);
    return n;
  }
  const add = (iso, count) => isoOf(serial(iso) + count);
  const leap = y => mod(7 * y + 1, 19) < 7;

  // Molad tohu, mean lunations and the four postponements. Sunday = 0, 1080 parts to the hour.
  function elapsed(y) {
    const months = Math.floor((235 * y - 234) / 19);
    const total = 5 * 1080 + 204 + months * (12 * 1080 + 793);
    const time = total % 25920;
    let date = 1 + 29 * months + Math.floor(total / 25920);
    if (time >= 18 * 1080 ||
        (date % 7 === 2 && time >= 9 * 1080 + 204 && !leap(y)) ||
        (date % 7 === 1 && time >= 15 * 1080 + 589 && leap(y - 1))) date++;
    if ([0, 3, 5].includes(date % 7)) date++;
    return date;
  }
  const anchor = serial('2026-09-12') - elapsed(5787);
  const newYear = y => anchor + elapsed(y);
  const names = ['', 'ניסן', 'אייר', 'סיוון', 'תמוז', 'אב', 'אלול', 'תשרי', 'חשוון', 'כסלו', 'טבת', 'שבט', 'אדר', 'אדר ב׳'];
  const monthName = (m, l) => (m === 12 && l ? 'אדר א׳' : names[m]);
  const years = new Map();
  function yearInfo(year) {
    if (years.has(year)) return years.get(year);
    const start = newYear(year), end = newYear(year + 1), len = end - start, l = leap(year);
    const order = [7, 8, 9, 10, 11, 12, ...(l ? [13] : []), 1, 2, 3, 4, 5, 6];
    const sizes = [0, 30, 29, 30, 29, 30, 29, 30, len % 10 === 5 ? 30 : 29, len % 10 === 3 ? 29 : 30, 29, 30, l ? 30 : 29, 29];
    const starts = [];
    let pos = start;
    for (const m of order) { starts[m] = pos; pos += sizes[m]; }
    const info = { start, end, order, starts, sizes, leap: l };
    years.set(year, info);
    return info;
  }

  // Hebrew numerals. 15 and 16 are written ט״ו and ט״ז.
  function num(n) {
    if (!Number.isInteger(n) || n < 1 || n > 9999) return String(n);
    const thousands = n >= 1000 ? num(Math.floor(n / 1000)) : '';
    n %= 1000;
    if (!n) return thousands;
    let s = 'ת'.repeat(Math.floor(n / 400));
    n %= 400;
    s += n >= 100 ? 'קרש'[Math.floor(n / 100) - 1] : '';
    n %= 100;
    s += n === 15 ? 'טו' : n === 16 ? 'טז' : ' יכלמנסעפצ'[Math.floor(n / 10)].trim() + ' אבגדהוזחט'[n % 10].trim();
    return thousands + (s.length === 1 ? s + '׳' : s.slice(0, -1) + '״' + s.slice(-1));
  }

  const portions = ('בראשית|נח|לך לך|וירא|חיי שרה|תולדות|ויצא|וישלח|וישב|מקץ|ויגש|ויחי|' +
    'שמות|וארא|בא|בשלח|יתרו|משפטים|תרומה|תצוה|כי תשא|ויקהל|פקודי|' +
    'ויקרא|צו|שמיני|תזריע|מצורע|אחרי מות|קדושים|אמור|בהר|בחוקותי|' +
    'במדבר|נשא|בהעלותך|שלח לך|קרח|חקת|בלק|פינחס|מטות|מסעי|' +
    'דברים|ואתחנן|עקב|ראה|שופטים|כי תצא|כי תבוא|ניצבים|וילך|האזינו').split('|');
  // A cycle begins on the Shabbat after Simchat Torah and ends before the next Sukkot.
  function portionOn(n, year) {
    const info = yearInfo(n < newYear(year) + 22 ? year - 1 : year);
    if (!info.readings) {
      const { start, end, starts, leap: l } = info;
      const passover = starts[1] + 14, av9 = starts[5] + 8;
      info.readings = new Map();
      let i = 0;
      for (let s = start + 22 + mod(6 - weekdayOf(start + 22), 7); s < end + 14; s += 7) {
        if ((s >= passover && s < passover + 7) || s === starts[3] + 5 || s === end || s === end + 1 || s === end + 9) continue;
        const pair = (i === 21 && passover - 1 - s < 21) || ((i === 26 || i === 28) && !l) ||
          (i === 31 && !l && weekdayOf(passover) !== 6) || (i === 41 && av9 - s < 14) || (i === 50 && weekdayOf(end) >= 4);
        info.readings.set(s, portions[i++] + (pair ? '־' + portions[i++] : ''));
      }
    }
    return info.readings.get(n) || '';
  }

  const ones = ['', 'אחד', 'שניים', 'שלושה', 'ארבעה', 'חמישה', 'שישה', 'שבעה', 'שמונה', 'תשעה', 'עשרה'];
  function omerText(n) {
    if (!Number.isInteger(n) || n < 1 || n > 49) return '';
    const small = (v, unit) => v === 1 ? (unit === 'ימים' ? 'יום אחד' : 'שבוע אחד') : (v === 2 ? 'שני' : ones[v]) + ' ' + unit;
    const part = n % 10 === 2 ? 'שנים' : ones[n % 10];
    const count = n <= 10 ? small(n, 'ימים') : n < 20 ? part + ' עשר יום' :
      (part ? part + ' ו' : '') + ['', '', 'עשרים', 'שלושים', 'ארבעים'][Math.floor(n / 10)] + ' יום';
    const breakdown = n < 7 ? '' : ', שהם ' + small(Math.floor(n / 7), 'שבועות') + (n % 7 ? ' ו' + small(n % 7, 'ימים') : '');
    return 'היום ' + count + ' לעומר' + breakdown + '.';
  }

  const weekdays = ['יום ראשון', 'יום שני', 'יום שלישי', 'יום רביעי', 'יום חמישי', 'יום שישי', 'שבת'];
  const festivalOn = (m, d) => m === 7 ? (d <= 2 ? 'roshHashana' : d === 10 ? 'kippur' : d >= 15 && d <= 21 ? 'sukkot' : d === 22 ? 'atzeret' : '') :
    m === 1 && d >= 15 && d <= 21 ? 'pesach' : m === 3 && d === 6 ? 'shavuot' : '';

  function build(iso, walled) {
    const n = serial(iso);
    let year = Number(iso.slice(0, 4)) + 3760;
    while (newYear(year + 1) <= n) year++;
    while (newYear(year) > n) year--;
    const { order, starts: s, sizes, leap: l, start: t } = yearInfo(year);
    const m = order.find(k => n < s[k] + sizes[k]);
    const d = n - s[m] + 1, w = weekdayOf(n);
    const shabbat = w === 6, month = monthName(m, l);
    const rosh = d === 30 || (d === 1 && m !== 7);
    const nextMonth = order[order.indexOf(m) + 1];
    const roshMonth = rosh ? monthName(d === 30 ? nextMonth : m, l) : '';
    const roshDay = !rosh ? 0 : d === 1 && sizes[order[order.indexOf(m) - 1]] === 30 ? 2 : 1;
    const roshDays = !rosh ? 0 : d === 30 || roshDay === 2 ? 2 : 1;
    const chan = n - s[9] - 23;
    const chanukah = chan >= 1 && chan <= 8 ? chan : 0;
    // Orach Chayim 688:1-6, 693:2 and Mishnah Berurah 688:18. In a walled city Al Hanissim
    // stays on 15 Adar even when the reading moves to Friday. Adar I never gets these flags.
    const adar = s[l ? 13 : 12];
    const purim = n === adar + (walled ? 14 : 13);
    const purimMeshulash = walled && weekdayOf(adar + 14) === 6 && n >= adar + 13 && n <= adar + 15 ? d : 0;
    const megillah = purimMeshulash ? purimMeshulash === 14 : purim;
    const passover = s[1] + 14;
    const omer = n > passover && n < passover + 50 ? n - passover : 0;
    const tenDays = m === 7 && d <= 10;
    const festival = festivalOn(m, d);
    const chol = (festival === 'pesach' && d > 15 && d < 21) || (festival === 'sukkot' && d > 15);
    const yomtov = !!festival && !chol;
    const weekdayAmida = !shabbat && !yomtov;
    const afterYomtov = (m === 7 && [3, 11, 16, 23].includes(d)) || (m === 1 && [16, 22].includes(d)) || (m === 3 && d === 7);
    const havdala = weekdayAmida && (w === 0 || afterYomtov);
    const hallel = chanukah || ['sukkot', 'atzeret', 'shavuot'].includes(festival) || n === passover
      ? 'full' : rosh || festival === 'pesach' ? 'half' : '';
    const winter = n >= t + 21 && n < passover;
    const winterMorning = n > t + 21 && n <= passover;
    const rain = n >= s[8] + 6 && n < passover;
    const postponed = k => k + (weekdayOf(k) === 6 ? 1 : 0);
    const early = k => k - (weekdayOf(k) === 6 ? 2 : 0);
    const tisha = n === postponed(s[5] + 8);
    const fast = n === postponed(t + 2) ? 'צום גדליה' : n === t + 9 ? 'יום הכיפורים' :
      n === s[10] + 9 ? 'עשרה בטבת' : n === early(adar + 12) ? 'תענית אסתר' :
      n === postponed(s[4] + 16) ? 'צום י״ז בתמוז' : tisha ? 'תשעה באב' : '';
    const events = [], national = [];
    if (rosh) events.push('ראש חודש ' + roshMonth + (roshDays === 2 ? ' · יום ' + num(roshDay) : ''));
    if (fast) events.push(fast + ((tisha && d === 10) || (m === 4 && d === 18) || (m === 7 && d === 4)
      ? ' (נדחה)' : fast === 'תענית אסתר' && d === 11 ? ' (מוקדמת)' : ''));
    if (festival === 'roshHashana') events.push('ראש השנה · יום ' + num(d));
    if (n === t + 8) events.push('ערב יום הכיפורים');
    if (n === t + 13) events.push('ערב סוכות');
    if (festival === 'sukkot') events.push(d === 15 ? 'סוכות' : d === 21 ? 'הושענא רבה' : 'חול המועד סוכות');
    if (festival === 'atzeret') events.push('שמיני עצרת ושמחת תורה');
    if (n === s[9] + 23) events.push('ערב חנוכה · נר ראשון');
    if (chanukah) events.push('חנוכה · יום ' + num(chanukah));
    if (n === s[11] + 14) events.push('ט״ו בשבט');
    if (l && m === 12 && d === 14) events.push('פורים קטן');
    if (l && m === 12 && d === 15) events.push('שושן פורים קטן');
    if (purimMeshulash) {
      events.push('פורים משולש · ' + ({ 14: 'מגילה ומתנות לאביונים', 15: 'על הניסים', 16: 'סעודה ומשלוח מנות' })[purimMeshulash]);
    } else {
      if (n === adar + 13) events.push(walled ? 'פורים בערי הפרזות' : 'פורים');
      if (n === adar + 14) events.push(walled ? 'פורים בערים מוקפות' : 'שושן פורים');
    }
    if (n === early(passover - 1)) events.push('תענית בכורות');
    if (n === passover - 1) events.push('ערב פסח');
    if (festival === 'pesach') events.push(d === 15 ? 'פסח' : d === 21 ? 'שביעי של פסח' : 'חול המועד פסח');
    if (n === s[2] + 13) events.push('פסח שני');
    if (omer === 33) events.push('ל״ג בעומר');
    if (omer === 49) events.push('ערב שבועות');
    if (festival === 'shavuot') events.push('שבועות');
    if (n === s[5] + 14) events.push('ט״ו באב');
    if (m === 6 && d === 29) events.push('ערב ראש השנה');
    // National dates never touch the prayer flags. They are kept apart for the interface to decide.
    const shoah = s[1] + 26, independence = s[2] + 4;
    const observed = independence + (weekdayOf(independence) === 6 ? -2 : weekdayOf(independence) === 5 ? -1 :
      weekdayOf(independence) === 1 && year >= 5764 ? 1 : 0);
    if (year >= 5711 && n === shoah + (weekdayOf(shoah) === 5 ? -1 : weekdayOf(shoah) === 0 && year >= 5757 ? 1 : 0)) national.push('יום השואה');
    if (year >= 5711 && n === observed - 1) national.push('יום הזיכרון');
    if (year >= 5709 && n === observed) national.push('יום העצמאות');
    if (year >= 5728 && n === s[2] + 27) national.push('יום ירושלים');

    // The portion of this week's Shabbat. Empty when a festival reading replaces it.
    const saturday = n + mod(6 - w, 7);
    let sy = year;
    while (newYear(sy + 1) <= saturday) sy++;
    const parasha = portionOn(saturday, sy);
    // The new month is blessed on the last Shabbat before it. Tishrei is not announced.
    const blessMonth = shabbat && d >= 23 && d <= 29 && m !== 6 ? monthName(nextMonth, l) : '';
    if (shabbat) {
      const onOrBefore = k => k - mod(weekdayOf(k) + 1, 7);
      if (d > 2 && tenDays && d < 10) events.push('שבת שובה');
      if (parasha === 'בשלח') events.push('שבת שירה');
      if (n === onOrBefore(adar)) events.push('שבת שקלים');
      if (n === onOrBefore(adar + 12)) events.push('שבת זכור');
      if (n === onOrBefore(s[1]) - 7) events.push('שבת פרה');
      if (n === onOrBefore(s[1])) events.push('שבת החודש');
      if (n === onOrBefore(passover - 1)) events.push('שבת הגדול');
      if (parasha === 'דברים') events.push('שבת חזון');
      if (parasha === 'ואתחנן') events.push('שבת נחמו');
      if (blessMonth) events.push('שבת מברכים · חודש ' + blessMonth);
    }
    // Tonight opens a holy day.
    const eveOfFestival = (m === 6 && d === 29) || (m === 7 && [9, 14, 21].includes(d)) || (m === 1 && [14, 20].includes(d)) || (m === 3 && d === 5) || (m === 7 && d === 1);
    const erev = w === 5 ? (eveOfFestival ? 'both' : 'shabbat') : eveOfFestival ? 'yomtov' : '';
    const hebrew = { d: num(d), m: month, y: num(year % 1000) };
    hebrew.full = hebrew.d + ' ב' + month + ' ' + hebrew.y;
    return Object.freeze({
      iso, weekday: w, weekdayName: weekdays[w], hebrew: Object.freeze(hebrew), moonAge: d,
      day: d, month, monthNum: m, year, leap: l, monthLength: sizes[m],
      events: Object.freeze(events), national: Object.freeze(national), parasha, blessMonth,
      rosh, roshMonth, roshDay, roshDays, chanukah, purim, megillah, purimMeshulash, walled: !!walled,
      shabbat, festival, yomtov, chol, erev, fast, tisha, omer, omerText: omerText(omer),
      rain, winter, winterMorning, tenDays, yaale: rosh || !!festival, weekdayAmida, havdala, hallel
    });
  }
  const seen = new Map();
  function day(iso, opts) {
    const walled = !!(opts && opts.walled), key = iso + (walled ? 'w' : '');
    let d = seen.get(key);
    if (!d) {
      d = build(iso, walled);
      if (seen.size > 900) seen.clear();
      seen.set(key, d);
    }
    return d;
  }

  // Calendar reasons alone for leaving out Tachanun (Yalkut Yosef, Orach Chayim 131:36-38, 132:1).
  // A groom, a circumcision or a house of mourning are not on a calendar.
  function festive(d) {
    const m = d.monthNum, n = d.day;
    return !!(d.shabbat || d.yomtov || d.rosh || d.chanukah || d.tisha || d.purimMeshulash || m === 1 ||
      (m === 2 && [14, 18].includes(n)) || (m === 3 && n <= 12) || (m === 5 && n === 15) ||
      (m === 6 && n === 29) || (m === 7 && n >= 9) || (m === 11 && n === 15) || (m >= 12 && [14, 15].includes(n)));
  }
  function tachanun(d, service) {
    if (festive(d) || !['shacharit', 'mincha'].includes(service)) return false;
    if (service === 'shacharit') return true;
    const t = day(add(d.iso, 1), d);
    if (t.shabbat) return false;
    return !festive(t) || (t.monthNum === 6 && t.day === 29) || (t.monthNum === 7 && t.day === 9) || (t.monthNum === 2 && t.day === 14);
  }

  Object.assign(E, { day, add, num, weekdays, tachanun });
  E._ = Object.assign(E._ || {}, { serial, festive, omerText, portions, mod });
})();
