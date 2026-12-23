/* OR.engine 2/9 · zmanim
 * Times of the day for towns in the Land of Israel. Every value is a decimal number of minutes
 * from local midnight of the date it belongs to, so it may pass 1440 during the night.
 * Solar position: NOAA / Meeus (gml.noaa.gov/grad/solcalc/calcdetails.html).
 * Estimates for a flat horizon. The local printed calendar always comes first.
 * Coordinates: the first group from the former app, the rest from GeoNames. */
(() => {
  'use strict';
  const E = globalThis.OR.engine;
  const { sin, cos, tan, acos, asin, floor, ceil, max, PI } = Math, deg = PI / 180;

  // id, name, latitude, longitude, candle minutes before sunset, elevation used for the horizon
  const cities = ('jerusalem,ירושלים,31.778,35.22,40|netivot,נתיבות,31.42305,34.58911,20,151|telaviv,תל אביב,32.08,34.78,20|' +
    'haifa,חיפה,32.8,34.99,30|sheva,באר שבע,31.25,34.79,20|bnei,בני ברק,32.087,34.833,20|ashdod,אשדוד,31.802,34.652,20|' +
    'shemesh,בית שמש,31.75,34.99,40|petah,פתח תקווה,32.085,34.887,40|netanya,נתניה,32.322,34.854,20|rishon,ראשון לציון,31.971,34.792,20|' +
    'ashkelon,אשקלון,31.671,34.575,20|elad,אלעד,32.051,34.953,20|tzfat,צפת,32.966,35.495,30|eilat,אילת,29.557,34.952,20|' +
    'ofakim,אופקים,31.314,34.621,20|sderot,שדרות,31.525,34.596,20|' +
    'afula,עפולה,32.609,35.289,20|akko,עכו,32.928,35.076,20|arad,ערד,31.259,35.213,20|ariel,אריאל,32.106,35.184,20|' +
    'batyam,בת ים,32.024,34.752,20|beitshean,בית שאן,32.497,35.496,20|dimona,דימונה,31.071,35.033,20|efrat,אפרת,31.653,35.15,20|' +
    'gedera,גדרה,31.815,34.78,20|givatayim,גבעתיים,32.072,34.813,20|givatzeev,גבעת זאב,31.861,35.169,20|hadera,חדרה,32.442,34.904,20|' +
    'hebron,חברון,31.529,35.094,20|herzliya,הרצליה,32.166,34.825,20|hodhasharon,הוד השרון,32.159,34.893,20|holon,חולון,32.01,34.779,20|' +
    'karmiel,כרמיאל,32.917,35.305,20|kfarchabad,כפר חב״ד,31.988,34.852,20|kfarsaba,כפר סבא,32.175,34.907,20|kiryatata,קריית אתא,32.811,35.113,20|' +
    'kiryatgat,קריית גת,31.61,34.764,20|kiryatshmona,קריית שמונה,33.207,35.572,20|lod,לוד,31.947,34.89,20|migdal,מגדל העמק,32.676,35.24,20|' +
    'mitzpe,מצפה רמון,30.609,34.801,20|modiin,מודיעין,31.894,35.015,20|modiinilit,מודיעין עילית,31.932,35.044,20|nahariya,נהריה,33.009,35.098,20|' +
    'nesziona,נס ציונה,31.929,34.799,20|nofhagalil,נוף הגליל,32.708,35.325,20|raanana,רעננה,32.184,34.874,20|ramatgan,רמת גן,32.082,34.811,20|' +
    'ramla,רמלה,31.929,34.866,20|rechasim,רכסים,32.749,35.099,20|rehovot,רחובות,31.894,34.812,20|roshhaayin,ראש העין,32.096,34.957,20|' +
    'shoham,שוהם,31.999,34.946,20|tveria,טבריה,32.792,35.531,20|yavne,יבנה,31.878,34.74,20|yeruham,ירוחם,30.988,34.932,20')
    .split('|').map(line => {
      const [id, n, lat, lon, lead, el] = line.split(',');
      return Object.freeze({ id, n, lat: +lat, lon: +lon, lead: +lead, el: +(el || 0), walled: id === 'jerusalem' });
    });
  const byId = new Map(cities.map(c => [c.id, c]));
  function town(p) {
    const c = p && p.city;
    const base = c && typeof c === 'object' ? { el: 0, lead: 20, ...c } : byId.get(c) || cities[0];
    const lead = Number(p && p.lead) || base.lead;
    if (!(base.lat > 29 && base.lat < 34 && base.lon > 34 && base.lon < 36.5)) throw new RangeError('המקום מחוץ לתחום החישוב');
    return { ...base, lead };
  }
  const isWalled = p => p && typeof p.walled === 'boolean' ? p.walled : !!town(p).walled;

  function sun(jd) {
    const t = (jd - 2451545) / 36525;
    const lon = ((280.46646 + t * (36000.76983 + t * .0003032)) % 360) * deg;
    const m = (357.52911 + t * (35999.05029 - t * .0001537)) * deg;
    const ecc = .016708634 - t * (.000042037 + t * .0000001267);
    const omega = (125.04 - 1934.136 * t) * deg;
    const center = sin(m) * (1.914602 - t * (.004817 + t * .000014)) + sin(2 * m) * (.019993 - t * .000101) + sin(3 * m) * .000289;
    const app = lon + deg * (center - .00569 - .00478 * sin(omega));
    const obliq = (23 + (26 + (21.448 - t * (46.815 + t * (.00059 - .001813 * t))) / 60) / 60 + .00256 * cos(omega)) * deg;
    const y = tan(obliq / 2) ** 2;
    const eq = 4 / deg * (y * sin(2 * lon) - 2 * ecc * sin(m) + 4 * ecc * y * sin(m) * cos(2 * lon) - y * y * sin(4 * lon) / 2 - 1.25 * ecc * ecc * sin(2 * m));
    return { declination: asin(sin(obliq) * sin(app)), eq };
  }

  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jerusalem', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
    hourCycle: 'h23', numberingSystem: 'latn'
  });
  function local(ms) {
    const p = Object.fromEntries(parts.formatToParts(ms).map(i => [i.type, i.value]));
    return { iso: p.year + '-' + p.month + '-' + p.day, min: +p.hour * 60 + +p.minute + p.second / 60 };
  }
  const midnight = iso => E._.serial(iso) * 86400000;
  // On a day the clocks change every solar event falls after the change. Noon UTC gives its offset.
  const offsets = new Map();
  function offsetOf(iso) {
    if (!offsets.has(iso)) {
      if (offsets.size > 900) offsets.clear();
      offsets.set(iso, Math.round(local(midnight(iso) + 43200000).min - 720));
    }
    return offsets.get(iso);
  }

  const cache = new Map();
  function solar(iso, c) {
    const key = iso + c.lat + ',' + c.lon + ',' + c.el;
    if (cache.has(key)) return cache.get(key);
    const jd = midnight(iso) / 86400000 + 2440587.5, offset = offsetOf(iso);
    const dip = acos(6371000 / (6371000 + max(0, c.el || 0)));
    const event = (side, zenith) => {
      const horizon = cos(zenith);
      let utc = 720 - 4 * c.lon + side * 360;
      for (let i = 0; i < 3; i++) {
        const { declination: d, eq } = sun(jd + utc / 1440);
        const a = acos((horizon - sin(c.lat * deg) * sin(d)) / (cos(c.lat * deg) * cos(d)));
        utc = 720 - 4 * c.lon - eq + side * 4 * a / deg;
      }
      return utc + offset;
    };
    const seen = (90 + 50 / 60) * deg + dip;
    const netz = event(-1, seen), shkia = event(1, seen), hour = (shkia - netz) / 12, alot = netz - 1.2 * hour, noon = (netz + shkia) / 2;
    const r = Object.freeze({
      alot, misheyakir: event(-1, 101 * deg), netz,
      shmaMGA: alot + 3 * 1.2 * hour, shmaGRA: netz + 3 * hour, tefilaMGA: alot + 4 * 1.2 * hour, tefila: netz + 4 * hour,
      chatzot: noon, minchaGedola: noon + max(hour / 2, 30), minchaKetana: shkia - 2.5 * hour, plag: shkia - 1.25 * hour,
      shkia, bein: shkia + 13.5 / 60 * hour, tzet: event(1, 96.2 * deg), tzet85: event(1, 98.5 * deg), rt: shkia + 1.2 * hour, hour
    });
    if (cache.size > 1500) cache.clear();
    cache.set(key, r);
    return r;
  }
  // Midpoint of the night, by absolute time, so that a change of clocks tonight does not matter.
  function midnightOfNight(iso, c) {
    const next = E.add(iso, 1), a = solar(iso, c), b = solar(next, c);
    const set = midnight(iso) + (a.shkia - offsetOf(iso)) * 60000, rise = midnight(next) + (b.netz - offsetOf(next)) * 60000;
    const at = local((set + rise) / 2);
    return at.min + (at.iso === iso ? 0 : 1440);
  }
  const holy = iso => { const d = E.day(iso); return d.shabbat || d.yomtov; };

  /* All times of one date. candles is null when no candles are lit that day before sunset.
   * exit (sunset and 30 minutes) is null unless a Shabbat, a festival or a fast ends that evening. */
  function times(iso, p) {
    const c = town(p), z = solar(iso, c), today = holy(iso), tomorrow = holy(E.add(iso, 1)), d = E.day(iso);
    const lights = tomorrow && (!today || d.weekday === 5);
    const ends = today && !tomorrow || !!d.fast && !tomorrow;
    return {
      ...z, chatzotLayla: midnightOfNight(iso, c),
      candles: lights ? z.shkia - c.lead : null,
      exit: ends ? z.shkia + 30 : null
    };
  }

  // k, name, method, true when it closes a time (rounded down) rather than opens one (rounded up)
  const methods = Object.freeze({
    alot: ['עלות השחר', '72 דקות זמניות לפני הנץ', true],
    misheyakir: ['משיכיר', 'השמש 11 מעלות מתחת לאופק', false],
    netz: ['הנץ', 'קצה השמש נראה באופק', false],
    shmaMGA: ['סוף זמן שמע, מגן אברהם', 'רבע היום, מעלות השחר עד צאת הכוכבים של 72 דקות זמניות', true],
    shmaGRA: ['סוף זמן שמע, הגר״א', 'רבע היום, מהנץ עד השקיעה', true],
    tefilaMGA: ['סוף זמן תפילה, מגן אברהם', 'שליש היום, מעלות השחר עד צאת הכוכבים של 72 דקות זמניות', true],
    tefila: ['סוף זמן תפילה, הגר״א', 'שליש היום, מהנץ עד השקיעה', true],
    chatzot: ['חצות היום', 'האמצע שבין הנץ לשקיעה', true],
    minchaGedola: ['מנחה גדולה', 'חצי שעה זמנית אחרי חצות, ולא פחות מ־30 דקות', false],
    minchaKetana: ['מנחה קטנה', 'שעתיים וחצי זמניות לפני השקיעה', false],
    plag: ['פלג המנחה', 'שעה ורבע זמנית לפני השקיעה, לפי הגר״א', false],
    candles: ['הדלקת נרות', 'לפי מנהג העיר, לפני השקיעה', true],
    shkia: ['שקיעה', 'קצה השמש יורד מתחת לאופק', true],
    bein: ['סוף בין השמשות', '13.5 דקות זמניות אחרי השקיעה', true],
    tzet: ['צאת הכוכבים', 'השמש 6.2 מעלות מתחת לאופק', false],
    exit: ['צאת השבת, החג או הצום', '30 דקות אחרי השקיעה', false],
    tzet85: ['צאת הכוכבים המאוחר', 'השמש 8.5 מעלות מתחת לאופק', false],
    rt: ['צאת הכוכבים, רבנו תם', '72 דקות זמניות אחרי השקיעה', false],
    chatzotLayla: ['חצות הלילה', 'האמצע שבין השקיעה לנץ שאחריה', true]
  });
  // One clock label. Pass a key of methods to round the careful way.
  function clock(t, key) {
    if (!Number.isFinite(t)) return '';
    const n = ((methods[key] ? (methods[key][2] ? floor(t) : ceil(t)) : Math.round(t)) % 1440 + 1440) % 1440;
    return String(floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');
  }
  const stamp = (iso, t) => midnight(iso) + (t - offsetOf(iso)) * 60000;

  /* The run of holy days around a date or after it: entry, lights and end. */
  function rest(p, iso) {
    const c = town(p), walled = isWalled(p);
    let first = iso;
    while (!holy(first)) first = E.add(first, 1);
    while (holy(E.add(first, -1))) first = E.add(first, -1);
    const days = [];
    for (let i = first; holy(i); i = E.add(i, 1)) days.push(i);
    const eve = E.add(first, -1), last = days[days.length - 1];
    const lights = days.map((i, k) => {
      const before = E.add(i, -1), z = solar(before, c), d = E.day(i);
      // A festival that follows a holy day is lit after nightfall, from an existing flame.
      if (k && !d.shabbat) return { iso: before, t: z.shkia + 30, before: false, flame: true };
      return { iso: before, t: z.shkia - c.lead, before: true, flame: k > 0 };
    });
    const z = solar(last, c);
    const names = [];
    for (const i of days) {
      const d = E.day(i, { walled });
      if (d.shabbat) names.push(d.parasha ? 'שבת פרשת ' + d.parasha : 'שבת');
      if (d.festival) {
        const n = { roshHashana: 'ראש השנה', kippur: 'יום הכיפורים', sukkot: 'סוכות', atzeret: 'שמיני עצרת ושמחת תורה', shavuot: 'שבועות' }[d.festival] ||
          (d.day === 21 ? 'שביעי של פסח' : 'פסח');
        if (!names.includes(n) && !(d.chol && d.shabbat)) names.push(n);
      }
    }
    const start = lights[0].t;
    return {
      days, names, lights,
      from: { iso: eve, t: start, at: stamp(eve, floor(start)) },
      to: { iso: last, t: z.shkia + 30, t85: z.tzet85, rt: z.rt, at: stamp(last, ceil(z.shkia + 30)) }
    };
  }

  const roster = ['alot', 'misheyakir', 'netz', 'shmaMGA', 'shmaGRA', 'tefilaMGA', 'tefila', 'chatzot', 'minchaGedola', 'minchaKetana', 'plag', 'candles', 'shkia', 'tzet', 'exit', 'tzet85', 'chatzotLayla'];
  /* p = {city, rite, gender, walled, lead}. date is a Date or milliseconds.
   * iso and min are the civil date and clock. focusIso is the date of the Hebrew day now running. */
  function now(p, date) {
    p = p || {};
    const ms = date == null ? Date.now() : +date, { iso, min } = local(ms);
    const z = times(iso, p), tomorrow = E.add(iso, 1);
    const after = min >= z.shkia, early = min < z.alot, night = after || early;
    const focusIso = after ? tomorrow : iso;
    if (early) z.chatzotLayla = midnightOfNight(E.add(iso, -1), town(p)) - 1440;
    const next = [];
    const push = (k, t, base) => { if (t != null && t > min) next.push({ k, n: methods[k][0], t, at: stamp(base, base === iso ? t : t - 1440) }); };
    for (const k of roster) push(k, z[k], iso);
    if (after || min > z.tzet - 60) {
      const b = times(tomorrow, p);
      for (const k of ['alot', 'misheyakir', 'netz', 'shmaMGA', 'shmaGRA']) push(k, b[k] + 1440, tomorrow);
    }
    next.sort((a, b) => a.t - b.t);

    // Which service is on now, or the next one that opens. svcIso is the date to give build().
    let svc, svcFrom, svcUntil, svcIso = iso;
    if (early) {
      const y = solar(E.add(iso, -1), town(p));
      svc = 'arvit'; svcFrom = y.tzet - 1440; svcUntil = z.alot;
    } else if (min < z.chatzot) {
      svc = 'shacharit'; svcFrom = z.netz; svcUntil = min < z.tefila ? z.tefila : z.chatzot;
    } else if (min < z.shkia) {
      svc = 'mincha'; svcFrom = z.minchaGedola; svcUntil = z.candles || z.shkia;
    } else {
      svc = 'arvit'; svcIso = tomorrow; svcFrom = z.tzet; svcUntil = solar(tomorrow, town(p)).alot + 1440;
    }
    const todayHoly = holy(iso), nextHoly = holy(tomorrow);
    const lead = town(p).lead;
    const resting = todayHoly ? nextHoly || min < ceil(z.shkia + 30) : nextHoly && min >= floor(z.shkia - lead);
    return { iso, min, focusIso, night, after, z, svc, svcIso, svcFrom, svcUntil, svcOpen: min >= svcFrom && min < svcUntil, next, resting };
  }

  Object.assign(E, { cities: Object.freeze(cities), times, now, rest, methods, clock });
  Object.assign(E._, { town, isWalled, local, stamp, holy });
})();
