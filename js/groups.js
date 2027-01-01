/* OR.groups · קוראים יחד
 * Tehillim, ברית יצחק, Mishna and every other text of the siddur, shared between people who hold one link.
 * One classic script, no DOM, three layers:
 *   1. The texts        which units a text has, and how they are divided between any number of readers
 *   2. The rules        api(request, store, ctx) = one atomic step on one group record.
 *                       The Worker in or/server imports this very file, so phone and server run the same code
 *   3. The client       OR.groups: server or this device alone, queue for bad reception, polling, WhatsApp text
 *
 * Privacy: no accounts. The code in the link, the manager key and the device key are random, and the store
 * sees only their hashes. Names are encrypted with the code, and the code lives only in the link itself.
 *
 * A group record
 *   m hash of the manager key · type · split unit|chapter|size|week|month|readers · seats planned readers
 *   x title and dedication, encrypted · purpose · target books, 0 = no end · until · made · hold minutes · closed
 *   text null = the whole Tehillim, else runs [{b book, c chapter, u first unit, s verses in a unit, w [words], t title}]
 *   open rounds being read [{n, p:[part]}] · last number of the newest round · past {books, read} of finished rounds
 *   seen devices that read, each one as its tag and the key of its last reading · extra readings that found no place
 *   log keys of the last requests. A request that comes twice, even hours later, is recognised by its key and counted once
 * A part
 *   i id · a..b units · h holder · s since · e kept for him until · p units surely read · v units passed on his screen
 *   z stopped · d done · f first reading of this device · n name given by the manager · w name given by the reader
 *   o the part it was cut from
 * The parts of a round always cover the text exactly once, and one unit has one owner. Totals are derived
 * from the parts, never counted on the side. That is why nothing is lost and nothing is counted twice. */
(function (root) {
'use strict';
const app = typeof OR !== 'undefined' && OR ? OR : (root.OR = root.OR || {});
const MIN = 60000, DAY = 1440, CUT = 1000;      // ms in a minute · minutes in a day · ids of parts that were cut off start here

/* ================= 1 · the texts ================= */

// one: what a part is called · bit: what a unit inside a chapter is called · pace: words a minute, for "about N minutes" ·
// names: the chapters of the text, by the order of its pack
const TYPES = {
  psalms: { t: 'תהילים', one: 'פרק', pace: 100, split: 'unit' },
  brit:   { t: 'ברית יצחק', one: 'חלק', bit: ['קטע', 'קטעים'], pace: 85, split: 'size', size: 250,
    names: 'בראשית י״ז · ברית אברהם|בראשית כ״א · לידת יצחק|ויקרא י״ב|יהושע ה׳|משנה שבת · פרק י״ט|משנה נדרים · ג׳, י״א|קידושין כ״ט · מצוות האב|נדרים ל״א · גדולה מילה|נדרים ל״ב · ההמשך|' +
      'רמב״ם · הלכות מילה א׳|רמב״ם · הלכות מילה ב׳|רמב״ם · הלכות מילה ג׳|זוהר לך לך · כיסא אליהו|זוהר לך לך · דברי החברים|זוהר לך לך · המשך הלימוד|זוהר לך לך · הברית|זוהר לך לך · דרשות|זוהר לך לך · סיום|' +
      'תהילים קכ״א|תהילים קכ״ז|תהילים קכ״ח|ברכת יעקב · בראשית מ״ח' },
  mishna: { t: 'משניות', one: 'פרק', bit: ['משנה', 'משניות'], pace: 60, split: 'chapter' },
  letter: { t: 'איגרת הרמב״ן', one: 'חלק', bit: ['פסקה', 'פסקאות'], pace: 85, split: 'size', size: 130 },
  // The opening and the closing request are said by everyone and the kaddish only with a minyan. They are not divided
  house:  { t: 'חנוכת הבית', one: 'חלק', bit: ['קטע', 'קטעים'], pace: 85, split: 'chapter', from: 2, to: 26, before: [1], after: [27], minyan: [28, 29],
    names: '|ברכות א׳|ברכות ב׳|ברכות ג׳|ברכות ד׳|ברכות ה׳|ברכות ו׳|ברכות ז׳|ברכות ח׳|ברכות ט׳|ביצה א׳|ביצה ב׳|ביצה ג׳|ביצה ד׳|ביצה ה׳|תמיד א׳|תמיד ב׳|תמיד ג׳|תמיד ד׳|תמיד ה׳|תמיד ו׳|תמיד ז׳|' +
      'זוהר · חלק ג׳, דף נ׳|בבא מציעא · דף ק״ז|רמב״ם · הלכות דעות ה׳|רמב״ם · הלכות בית הבחירה א׳' },
  tikun:  { t: 'התיקון הכללי', one: 'פרק', pace: 100, split: 'unit' },
  text:   { t: 'לימוד משותף', one: 'חלק', bit: ['קטע', 'קטעים'], pace: 85, split: 'size', size: 200 }
};
// Words in each chapter of Tehillim, and in each letter of chapter 119, by countWords() on packs/psalms
const PSALMS = '67,92,70,77,111,84,142,77,165,163,68,79,55,73,55,97,124,397,126,70,104,253,57,89,159,85,149,96,91,97,220,110,161,165,229,100,298,168,129,185,119,132,59,197,160,100,77,111,167,178,153,90,77,62,193,120,105,100,156,113,68,117,93,82,109,154,53,310,291,47,203,162,193,195,87,90,154,530,132,141,125,61,130,116,96,147,54,142,384,140,112,112,45,169,89,112,95,75,83,43,83,212,167,271,294,331,278,98,227,65,74,79,60,52,135,131,17,198,1064,51,56,62,42,57,49,50,60,47,54,54,33,131,40,25,167,166,84,76,177,116,95,75,117,130,152,85,141,111,63,37'.split(',').map(Number);
const LETTERS = '48,45,50,42,48,49,47,49,54,51,50,49,54,49,46,49,50,42,44,51,48,49'.split(',').map(Number);
const ALEF = 'אבגדהוזחטיכלמנסעפצקרשת', FINALS = { ך: 'כ', ם: 'מ', ן: 'נ', ף: 'פ', ץ: 'צ' };
const WEEK = [0, 29, 50, 72, 89, 106, 119, 150];
const MONTH = [0, 9, 17, 22, 28, 34, 38, 43, 48, 54, 59, 65, 68, 71, 76, 78, 82, 87, 89, 96, 103, 105, 107, 112, 118, 118.5, 119, 134, 139, 144, 150];
const DAYS = ['יום ראשון', 'יום שני', 'יום שלישי', 'יום רביעי', 'יום חמישי', 'יום שישי', 'שבת'];
const TIKUN = [16, 32, 41, 42, 59, 77, 90, 105, 137, 150];
const SEDER = [0, 11, 23, 30, 40, 51, 63];
// Every tractate, packs m1 to m63: name | first letter of each chapter | words in each chapter
const MISHNA = `ברכות|מהמתאכשאה|286 280 162 206 172 278 232 218 322
פאה|אומהגבכמ|175 263 305 296 304 390 330 404
דמאי|הומהההה|165 187 216 250 369 352 344
כלאים|הכעקכאהכא|264 464 391 388 281 380 261 203 297
שביעית|עעמבבשככהש|273 339 410 356 313 153 312 367 364 317
תרומות|חאההסההההבא|314 299 314 438 347 240 251 440 213 354 362
מעשרות|כהההה|319 326 385 211 266
מעשר שני|ממלהכ|248 395 540 453 617
חלה|חפאש|312 250 295 384
ערלה|ההב|273 517 212
ביכורים|יהכא|397 338 369 197
שבת|יבכבבבכהאהההרשאככמררנחשמ|372 277 227 110 157 338 224 299 283 224 236 251 165 157 140 325 227 158 271 177 121 231 230 171
עירובין|מעבמכהחככה|329 300 461 444 378 381 342 450 163 551
פסחים|אכאמתאכהמע|275 270 324 390 395 406 417 328 531 424
שקלים|במבהאשמכ|301 258 207 393 306 360 263 303
יומא|שבאטהשבי|283 262 466 371 466 422 282 330
סוכה|סהללה|347 408 505 410 489
ביצה|ביאהמ|382 304 296 251 259
ראש השנה|אארי|325 519 303 415
תענית|מססב|283 579 423 498
מגילה|מהבה|406 198 281 394
מועד קטן|ממו|307 145 309
חגיגה|האח|280 262 315
יבמות|חכאהרהאהיהנמבחהה|250 418 506 523 253 288 372 331 376 579 398 287 604 376 555 499
כתובות|בהאנאמהההמאהש|338 427 372 470 540 261 426 462 555 283 253 226 452
נדרים|כואאהההקרנו|165 323 569 415 335 386 343 450 541 348 472
נזיר|כהממבשכשה|274 381 304 370 358 578 293 269 277
סוטה|הההאכמאמע|485 322 406 186 311 186 501 543 850
גיטין|ההכהההמהה|277 297 385 451 398 435 524 483 493
קידושין|הההע|367 413 682 745
בבא קמא|אכהששהמההה|190 345 602 428 417 344 405 486 551 454
בבא מציעא|שאההאההההה|357 653 532 572 605 299 473 455 503 352
בבא בתרא|הלחההההימג|354 585 497 500 557 401 211 484 492 619
סנהדרין|דכדאהנאבוכא|377 360 538 486 369 513 696 397 424 587 394
מכות|כאו|653 617 811
שבועות|שיששששכא|404 213 533 558 384 459 488 364
עדיות|שרכאררהה|678 498 500 565 515 442 314 358
עבודה זרה|לאכרה|405 406 596 439 476
אבות|מרעבבש|411 711 819 698 917 957
הוריות|ההכ|471 296 234
זבחים|כככבאקחכהכדטהפ|254 327 275 276 346 456 368 553 375 304 323 259 435 448
מנחות|כהההכאהכשרשהה|397 299 341 339 442 262 379 464 410 479 598 333 515
חולין|ההאבאכגכההרש|309 499 346 380 390 265 192 317 359 240 164 243
בכורות|הההעכעמימ|352 400 230 389 338 492 353 664 472
ערכין|האיההשאהה|123 301 198 271 260 268 277 445 437
תמורה|היאוככי|361 206 355 234 246 226 211
כריתות|שאאסדה|465 280 707 304 485 504
מעילה|קחוקהה|264 297 390 226 231 363
תמיד|בראלאהב|334 177 453 428 251 130 356
מדות|בההפכ|411 576 530 528 255
קינים|חקב|221 290 403
כלים|אכשהתהההמאכטהככככההההההשכסהשנכ|427 394 270 177 474 199 270 441 404 316 357 322 339 324 286 376 763 370 316 313 119 278 128 319 366 368 522 400 231 146
אהלות|שאכמתאהיכאהנההסכהכ|319 322 440 144 258 385 325 263 638 371 365 307 288 261 425 277 230 435
נגעים|מבהיכגאהההככעכ|436 200 326 482 265 281 275 437 164 538 474 473 507 578
פרה|ררשפההחשצכצה|258 243 537 161 334 167 403 345 286 235 384 487
טהרות|שההההמההזה|454 260 296 504 418 403 379 370 309 368
מקואות|שהרהמכיאאכ|304 461 241 269 220 427 373 214 276 359
נדה|שכהביבדההת|246 228 236 268 412 354 218 214 502 393
מכשירין|כזשהמה|285 399 360 351 301 471
זבים|הההרה|305 207 214 365 481
טבול יום|המכא|226 367 282 238
ידים|מנהב|180 295 365 741
עוקצים|כזי|275 342 401`;
let tractates;
const mishna = () => tractates || (tractates = MISHNA.split('\n').map((line, i) => {
  const [name, first, words] = line.split('|');
  return { b: 'm' + (i + 1), name, first, w: words.split(' ').map(Number) };
}));

// One rule for every text: only what is said aloud. Not the marks of paragraphs, the ketiv, or citations in brackets
const countWords = s => Math.max(1, String(s).replace(/<[^>]*>|\{[^}]*\}|\([^)]*\)/g, ' ')
  .split(/[\s\u05be\u2013\u2014-]+/).filter(w => /[\u05d0-\u05ea]/.test(w)).length);

// Runs opened into flat lists. head marks a unit that begins a chapter, where a cut is welcome
function spread(runs, fine) {
  const T = { runs, fine: !!fine, w: [], head: [], run: [], k: [], sum: [0], n: 0 };
  runs.forEach((r, x) => r.w.forEach((w, k) => {
    T.w.push(w); T.head.push(!r.u || k === 0); T.run.push(x); T.k.push(k); T.sum.push(T.sum[T.n++] + w);
  }));
  return T;
}
let whole, fine;
const chapters = () => whole || (whole = spread([{ b: 'psalms', c: 1, w: PSALMS }]));
const letters = () => fine || (fine = spread([{ b: 'psalms', c: 1, w: PSALMS.slice(0, 118) },
  { b: 'psalms', c: 119, u: 1, s: 8, w: LETTERS }, { b: 'psalms', c: 120, w: PSALMS.slice(119) }], true));
const textOf = g => g.text ? spread(g.text) : g.split === 'unit' ? chapters() : letters();
const wordsIn = (T, p) => T.sum[p.b] - T.sum[p.a];

// k contiguous parts of units a..b, as even as possible by words. Exact, by dynamic programming.
// A cut in the middle of a chapter costs a little, so a small imbalance is preferred to a torn chapter
function balance(T, a, b, k) {
  const n = b - a, S = T.sum, avg = (S[b] - S[a]) / k, back = [];
  if (k <= 1) return [a, b];
  let prev = new Float64Array(n + 1).fill(Infinity);
  prev[0] = 0;
  for (let part = 1; part <= k; part++) {
    const next = new Float64Array(n + 1).fill(Infinity), from = new Int32Array(n + 1);
    for (let j = part === k ? n : part; j <= n - (k - part); j++) {
      let best = Infinity;
      for (let i = j - 1; i >= part - 1; i--) {
        const off = (S[a + j] - S[a + i]) / avg - 1, cost = off * off;
        if (off > 0 && cost >= best) break;
        if (prev[i] + cost < best) { best = prev[i] + cost; from[j] = i; }
      }
      next[j] = best + (j < n && !T.head[a + j] ? 0.02 : 0);
    }
    prev = next; back.push(from);
  }
  const cuts = [b];
  for (let part = k - 1, j = n; part >= 0; part--) cuts.unshift(a + (j = back[part][j]));
  return cuts;
}
const inFine = ch => ch < 118.5 ? ch : ch === 118.5 ? 130 : ch + 21;     // the end of a chapter, in the list that opens chapter 119
function layout(rec, T) {
  if (rec.split === 'week') return WEEK.map(inFine);
  if (rec.split === 'month') return MONTH.map(inFine);
  if (rec.split === 'unit') return T.sum.map((_, i) => i);
  if (rec.split === 'chapter') return T.head.map((h, i) => h ? i : -1).filter(i => i >= 0).concat(T.n);
  const k = rec.split === 'readers' ? rec.seats : Math.round(T.sum[T.n] / rec.size);
  return balance(T, 0, T.n, Math.max(1, Math.min(k, T.n)));
}

/* ================= tools ================= */

const utf8 = s => new TextEncoder().encode(s);
const K256 = ('428a2f9871374491b5c0fbcfe9b5dba53956c25b59f111f1923f82a4ab1c5ed5d807aa9812835b01243185be550c7dc372be5d7480deb1fe9bdc06a7c19bf174' +
  'e49b69c1efbe47860fc19dc6240ca1cc2de92c6f4a7484aa5cb0a9dc76f988da983e5152a831c66db00327c8bf597fc7c6e00bf3d5a7914706ca635114292967' +
  '27b70a852e1b21384d2c6dfc53380d13650a7354766a0abb81c2c92e92722c85a2bfe8a1a81a664bc24b8b70c76c51a3d192e819d6990624f40e3585106aa070' +
  '19a4c1161e376c082748774c34b0bcb5391c0cb34ed8aa4a5b9cca4f682e6ff3748f82ee78a5636f84c878148cc7020890befffaa4506cebbef9a3f7c67178f2').match(/.{8}/g).map(x => parseInt(x, 16) | 0);
// SHA-256 in plain JavaScript: crypto.subtle is missing where a page is not served over https, as inside some app shells
function sha(bytes) {
  const n = bytes.length, m = new Uint8Array((n + 72 >> 6) << 6), view = new DataView(m.buffer), w = new Int32Array(64);
  const h = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  const r = (x, by) => x >>> by | x << 32 - by;
  m.set(bytes); m[n] = 128; view.setUint32(m.length - 4, n * 8);
  for (let at = 0; at < m.length; at += 64) {
    for (let i = 0; i < 64; i++) w[i] = i < 16 ? view.getInt32(at + i * 4)
      : w[i - 16] + (r(w[i - 15], 7) ^ r(w[i - 15], 18) ^ w[i - 15] >>> 3) + w[i - 7] + (r(w[i - 2], 17) ^ r(w[i - 2], 19) ^ w[i - 2] >>> 10) | 0;
    let [a, b, c, d, e, f, g, z] = h;
    for (let i = 0; i < 64; i++) {
      const x = z + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + (e & f ^ ~e & g) + K256[i] + w[i] | 0;
      const y = (r(a, 2) ^ r(a, 13) ^ r(a, 22)) + (a & b ^ a & c ^ b & c) | 0;
      z = g; g = f; f = e; e = d + x | 0; d = c; c = b; b = a; a = x + y | 0;
    }
    [a, b, c, d, e, f, g, z].forEach((x, i) => { h[i] = h[i] + x | 0; });
  }
  const out = new Uint8Array(32), end = new DataView(out.buffer);
  h.forEach((x, i) => end.setInt32(i * 4, x));
  return out;
}
const pack64 = b => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const open64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), x => x.charCodeAt(0));
const hash = s => pack64(sha(utf8(s)));
// Letters that cannot be confused, and nothing that WhatsApp could cut off the end of a link or read as formatting
const SAFE = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
function token(n) {
  let s = '';
  while (s.length < n) for (const x of crypto.getRandomValues(new Uint8Array(n * 2))) if (x < 232 && s.length < n) s += SAFE[x % 58];
  return s;
}
// Names: SHA-256 as a key stream. The key is the code in the link, the salt is new each time
const stream = (bytes, code, salt) => {
  let pad;
  return bytes.map((x, i) => { if (i % 32 === 0) pad = sha(utf8(code + ':names:' + salt + ':' + i)); return x ^ pad[i % 32]; });
};
const seal = (s, code) => { if (!s) return ''; const salt = token(8); return salt + pack64(stream(utf8(s), code, salt)); };
const unseal = (s, code) => s ? new TextDecoder().decode(stream(open64(s.slice(8)), code, s.slice(0, 8))) : '';
// A label for people to read: no control or direction marks, no markup, no WhatsApp formatting, no links
const clean = (s, max) => typeof s !== 'string' ? '' : Array.from(s.slice(0, 500).normalize('NFC')
  .replace(/(?:https?:\/\/|www\.)\S*/gi, ' ')
  .replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff<>*_~`]/g, ' ')
  .replace(/\s+/g, ' ').trim()).slice(0, max).join('').trim();
function num(n) {
  let s = 'ת'.repeat(n / 400 | 0) + ['', 'ק', 'ר', 'ש'][(n % 400) / 100 | 0];
  n %= 100;
  s += n === 15 ? 'טו' : n === 16 ? 'טז' : ' יכלמנסעפצ'[n / 10 | 0].trim() + ' אבגדהוזחט'[n % 10].trim();
  return s.length > 1 ? s.slice(0, -1) + '״' + s.slice(-1) : s + '׳';
}

/* ================= 2 · the rules ================= */

const idle = p => !p.h;                         // after sweep(): nobody holds it and nobody read it
const full = R => R.p.every(p => p.d);
const anyFree = rec => rec.open.some(R => R.p.some(idle));
const find = (rec, n, id) => { const R = rec.open.find(r => r.n === n); return [R, R && R.p.find(p => p.i === id)]; };
const holding = (rec, me) => rec.open.flatMap(R => R.p.filter(p => p.h === me && !p.d).map(p => [R, p]));
const many = rec => rec.split === 'readers' || rec.hold >= DAY;      // may keep a few parts at once
const minutes = (c, p) => c.ctx.hold || c.rec.hold || 20 + wordsIn(c.T, p) / 25;
const TAG = 10, SEEN = TAG + 4;                 // a device tag, and with it the first letters of the key of its last reading
const sawAt = (rec, me) => { for (let i = 0; i < rec.seen.length; i += SEEN) if (rec.seen.startsWith(me, i)) return i; return -1; };
function saw(rec, me, key) {                    // true when this device is new here
  const i = sawAt(rec, me), row = me + (key || '----').slice(0, SEEN - TAG);
  if (i < 0) {
    rec.seen += row;
    if (rec.seen.length > 3000 * SEEN) { rec.seen = rec.seen.slice(SEEN); rec.gone = (rec.gone || 0) + 1; }      // a reading of the whole country: the list stays small, the number stays
    return true;
  }
  if (key) rec.seen = rec.seen.slice(0, i) + row + rec.seen.slice(i + SEEN);
  return false;
}
const twice = (rec, me, k) => rec.log.includes(k) || rec.seen.startsWith(k.slice(0, SEEN - TAG), sawAt(rec, me) + TAG) && sawAt(rec, me) >= 0;

// What was read in a round. In the list that opens chapter 119, its 22 letters are one chapter
function tally(T, R) {
  let n = 0, bits = 0;
  for (const p of R.p) if (p.d) for (let i = p.a; i < p.b; i++) if (T.fine && T.run[i] === 1) bits++; else n++;
  return n + (bits === 22 ? 1 : 0);
}
const booksOf = rec => rec.past.books + rec.open.filter(full).length;
const readOf = (rec, T) => rec.past.read + rec.open.reduce((n, R) => n + tally(T, R), 0);

// The left piece keeps the id. The right piece is named after its first unit, so every phone gives it the same id
function cut(R, p, x) {
  const q = Object.assign({}, p, { i: CUT + x, a: x, o: p.o || p.i }), gone = x - p.a;
  delete q.f; delete q.n;
  for (const k of ['p', 'v']) if (p[k]) { q[k] = Math.max(0, p[k] - gone); p[k] = Math.min(p[k], gone); }
  p.b = x;
  R.p.splice(R.p.indexOf(p) + 1, 0, q);
  return q;
}
const drop = p => { for (const k of ['h', 's', 'e', 'p', 'v', 'z', 'w']) delete p[k]; };
function done(rec, p, who, name) {
  for (const k of ['s', 'e', 'p', 'v', 'z']) delete p[k];
  p.h = who; p.d = 1; if (name) p.w = name;
  if (saw(rec, who)) p.f = 1;
}
function take(c, p) {
  p.h = c.me; p.s = c.now; p.e = c.now + Math.round(minutes(c, p) * MIN);
  if (c.name) p.w = c.name;
}
function renew(c, p) {                          // written only when half of the time is gone
  const ms = Math.round(minutes(c, p) * MIN);
  if (p.e - c.now > ms / 2) return false;
  p.e = c.now + ms; return true;
}
// The reader leaves. What he surely read stays his, the rest is free
function letGo(rec, R, p) {
  if (!p.p) { drop(p); return p; }
  const rest = cut(R, p, p.a + p.p);
  done(rec, p, p.h); drop(rest); return rest;
}
function sweep(rec, now) {
  for (const R of rec.open) for (const p of R.p.slice()) if (p.h && !p.d && p.e <= now) letGo(rec, R, p);
}
// Units a..b were read by this device. Counts only what is free or in its own hands
function read(c, R, a, b) {
  let got = 0, lost = 0;
  for (let p of R.p.slice()) {
    const from = Math.max(a, p.a), to = Math.min(b, p.b);
    if (from >= to) continue;
    if (p.h && p.h !== c.me) { lost += to - from; continue; }
    if (p.d) continue;
    if (p.a < from) p = cut(R, p, from);
    if (p.b > to) cut(R, p, to);
    done(c.rec, p, c.me, c.name); got += to - from;
  }
  return [got, lost];
}
const deal = (cuts, names) => cuts.slice(1).map((b, k) => Object.assign({ i: k + 1, a: cuts[k], b }, names[k] ? { n: names[k] } : {}));
// A finished round leaves the table once another one is open. Its totals stay
function tidy(rec, T, all) {
  rec.open = rec.open.filter(R => {
    if (!full(R) || !all && rec.open.length === 1) return true;
    rec.past.books++; rec.past.read += tally(T, R); return false;
  });
}
function fresh(c) {
  const { rec, T } = c, last = rec.open[rec.open.length - 1];
  const names = last && rec.split === 'readers' ? last.p.filter(p => p.i < CUT).sort((x, y) => x.i - y.i).map(p => p.n) : [];
  tidy(rec, T, true);
  rec.open.push({ n: ++rec.last, p: deal(layout(rec, T), names) });
  return rec.open[rec.open.length - 1];
}
// The next book may open while the last chapters of this one are still being read, so nobody waits.
// Not where parts belong to people by name
const more = rec => !rec.closed && rec.open.length < 5 && (!rec.target || rec.last < rec.target) &&
  (rec.split !== 'readers' || rec.open.every(full));

const HOW = ['random', 'short', 'long', 'next'];
function pick(c, how, o) {
  const w = p => wordsIn(c.T, p);
  for (const R of c.rec.open) {
    let pool = R.p.filter(p => idle(p) && p !== o.not && (!o.fit || o.fit(w(p))));
    if (!pool.length) continue;
    const plain = pool.filter(p => !p.n);       // a part that waits for somebody by name is given last
    if (plain.length) pool = plain;
    if (how === 'next') return pool.find(p => p.a >= (o.after || 0)) || pool[0];
    if (how !== 'random') { const best = Math[how === 'short' ? 'min' : 'max'](...pool.map(w)); pool = pool.filter(p => w(p) === best); }
    return pool[Math.floor(c.ctx.random() * pool.length)];
  }
}
function draw(c, how, after) {
  const { rec } = c, held = holding(rec, c.me)[0];
  if (held) return renew(c, held[1]);           // one at a time. Also what makes a repeated request harmless
  if (rec.closed) return 'closed';
  let p = pick(c, how, { after });
  if (!p && more(rec)) { fresh(c); p = pick(c, how, {}); }
  if (!p) return rec.open.every(full) ? 'complete' : 'wait';
  take(c, p); return true;
}

// How far a reader may have got: what he told, what passed on his screen, and what a quick reader does in that time
function reached(c, p) {
  if (p.z) return p.a + (p.p || 0);
  let n = Math.max(p.p || 0, p.v || 0);
  if (c.rec.hold < DAY) {
    const words = (c.now - p.s) / MIN * 120;
    while (p.a + n < p.b && c.T.sum[p.a + n + 1] - c.T.sum[p.a] <= words) n++;
  }
  return Math.min(p.b, p.a + n + 1);
}
const nextId = R => 1 + Math.max(0, ...R.p.map(p => p.i < CUT ? p.i : 0));
// Free parts in a row, k of them from index i, are divided again into m
function redeal(T, R, i, k, m, without) {
  const row = R.p.slice(i, i + k), cuts = balance(T, row[0].a, row[k - 1].b, m), keep = row.filter(p => p !== without);
  let id = nextId(R);
  const made = deal(cuts, keep.map(p => p.n));
  made.forEach((p, j) => { p.i = keep[j] && keep[j].i < CUT ? keep[j].i : id++; });
  R.p.splice(i, k, ...made);
  return made[m - 1];
}
// One more part: out of the free ones if possible, else the far half of the longest part in somebody's hands
function widen(c, R) {
  const { T } = c, P = R.p;
  let top = 0, act = null;
  for (let i = 0; i < P.length; i++) {
    if (!idle(P[i])) continue;
    let j = i;
    while (j + 1 < P.length && idle(P[j + 1])) j++;
    const k = j - i + 1, size = 1.5 * (T.sum[P[j].b] - T.sum[P[i].a]) / (k + 1), at = i;
    if (P[j].b - P[i].a > k && size > top) { top = size; act = () => redeal(T, R, at, k, k + 1); }
    i = j;
  }
  for (const p of P) {
    if (!p.h || p.d) continue;
    const from = reached(c, p), left = p.b - from;
    if (left < (p.z ? 2 : 1)) continue;
    const x = left > 1 ? balance(T, from, p.b, 2)[1] : from, size = T.sum[p.b] - T.sum[x];
    if (size > top) { top = size; act = () => { const id = nextId(R), q = cut(R, p, x); drop(q); delete q.o; q.i = id; return q; }; }
  }
  return act && act();
}
function readers(c) {
  const { rec, T, q } = c, R = rec.open.find(r => !full(r)), byName = rec.split === 'readers';
  if (rec.closed) return 'closed';
  if (!R) return 'complete';
  if (q.drop === undefined && q.n === undefined) {                    // "יש עוד קורא"
    if (q.mine && holding(rec, c.me).length) return false;
    let p;
    if (byName && R.p.every(idle)) {
      if (R.p.length >= Math.min(T.n, 150)) return 'readers';
      rec.seats = R.p.length + 1;
      R.p = deal(layout(rec, T), R.p.map(x => x.n));
      p = R.p[R.p.length - 1];
    } else {
      if (q.mine && !byName) p = pick(c, 'next', {});
      p = p || widen(c, R);
      if (!p) return 'nosplit';
      if (byName) rec.seats++;
    }
    if (c.name) p.n = c.name;
    if (q.mine) take(c, p);
    c.slot = p.i; return true;
  }
  if (!c.boss) return 'boss';
  if (q.drop !== undefined) {                                         // a reader who will not come, or had to leave
    let p = R.p.find(x => x.i === q.drop);
    if (!p) return 'moved';
    if (p.d) return false;
    if (p.h) p = letGo(rec, R, p);
    delete p.n;
    let i = R.p.indexOf(p), j = i;
    while (i && idle(R.p[i - 1])) i--;
    while (j + 1 < R.p.length && idle(R.p[j + 1])) j++;
    if (j > i) redeal(T, R, i, j - i + 1, j - i, p);
    if (byName) rec.seats = Math.max(1, rec.seats - 1);
    return true;
  }
  if (!byName || q.n > T.n) return 'readers';
  if (R.p.every(idle)) { const names = R.p.map(p => p.n); rec.seats = q.n; R.p = deal(layout(rec, T), names); return true; }
  let did = false;                                                    // some have begun: only what is still free moves
  while (rec.seats < q.n && widen(c, R)) { rec.seats++; did = true; }
  while (rec.seats > q.n) {
    const spare = R.p.filter(idle), p = spare.filter(x => !x.n).pop() || spare.pop();
    if (!p) break;
    readers(Object.assign({}, c, { q: { drop: p.i } })); did = true;
  }
  return did || (rec.seats === q.n ? false : 'nosplit');
}

function shut(c, on) {
  if (!c.boss) return 'boss';
  if (!!c.rec.closed === on) return false;
  if (on) c.rec.closed = 1; else delete c.rec.closed;
  return true;
}
// Every rule returns true (changed), false (nothing to do) or a short word that says why not
const RULES = {
  draw: c => draw(c, c.q.how),
  claim(c) {
    const { rec, q, me } = c;
    let [R, p] = find(rec, q.round, q.slot);
    if (q.op === 'resume' && R && !(p && p.h === me && !p.d)) p = R.p.find(x => x.o === q.slot && idle(x)) || p;
    if (!p) return 'moved';
    if (p.h === me && !p.d) { const was = p.z; delete p.z; return renew(c, p) || !!was; }
    if (p.d && !anyFree(rec) && more(rec)) { R = fresh(c); p = R.p.find(x => x.i === q.slot) || R.p[0]; }
    if (p.h) return p.h === me ? false : 'taken';
    if (rec.closed) return 'closed';
    const held = holding(rec, me);
    if (many(rec)) { if (held.length >= 30) return 'many'; } else held.forEach(([r, x]) => letGo(rec, r, x));
    take(c, p); return true;
  },
  finish(c) {
    const { rec, T, q } = c, [R, p] = find(rec, q.round, q.slot);
    let { a, b } = q, moved = false;
    if (a === undefined) { if (!p) return 'moved'; a = p.a; b = p.b; }
    if (a >= b || b > T.n) return 'input';
    let [got, lost] = R ? read(c, R, a, b) : [0, b - a];
    if (lost && !got && !many(rec)) {                                 // too late for this book. If the next one is open, the reading goes there
      for (const N of rec.open) if (N !== R && lost) { const [more] = read(c, N, a, b); if (more) { got += more; lost -= more; c.note = 'ahead'; } }
    }
    if (lost) { rec.extra += lost; if (!got) c.note = 'late'; }
    if (got || lost) saw(rec, c.me, q.k);
    tidy(rec, T);
    if (q.then) {
      const r = draw(c, q.then, b);
      if (typeof r === 'string') c.note = c.note || r; else moved = r;
    }
    return !!(got || lost || moved);
  },
  swap(c) {
    const { rec, q, me } = c, [R, p] = find(rec, q.round, q.slot), how = q.how;
    if (rec.closed) return 'closed';
    if (!p || p.h !== me || p.d) return holding(rec, me).length ? false : draw(c, how);
    const w = wordsIn(c.T, p);
    const to = pick(c, how, { not: p, after: p.b, fit: how === 'short' ? x => x < w : how === 'long' ? x => x > w : null });
    if (!to) return how === 'short' ? 'shortest' : how === 'long' ? 'longest' : 'only';     // he keeps what he has
    letGo(rec, R, p); take(c, to); return true;
  },
  release(c) {                                                        // החזרה, and with "at" also מסירת ההמשך
    const { rec, q } = c, [R, p] = find(rec, q.round, q.slot);
    if (!p || p.d || !p.h) return false;
    if (p.h !== c.me) {
      if (!c.boss) return 'mine';
      if (q.e && q.e !== p.e) return 'moved';                         // it changed hands since the manager looked
    } else if (q.at !== undefined) p.p = Math.min(q.at, p.b - p.a);
    if (p.p >= p.b - p.a) { done(rec, p, p.h); tidy(rec, c.T); } else letGo(rec, R, p);
    return true;
  },
  stop(c) {
    const { rec, q } = c, [, p] = find(rec, q.round, q.slot);
    if (!p) return 'moved';
    if (p.h && p.h !== c.me) return 'taken';
    if (p.d) return false;
    if (!p.h) take(c, p);
    if (q.at >= p.b - p.a) { done(rec, p, c.me, c.name); tidy(rec, c.T); return true; }
    p.p = p.v = q.at; p.z = 1; p.e = c.now + Math.round(Math.max(minutes(c, p), c.ctx.hold || 180) * MIN);
    return true;
  },
  at(c) {                                                             // where the screen is. A sign of life, never counted as read
    const { rec, q } = c, [, p] = find(rec, q.round, q.slot);
    if (!p || p.d || p.h && p.h !== c.me || !p.h && rec.closed) return false;
    const back = !p.h, to = Math.min(q.at, p.b - p.a - 1);
    if (back) take(c, p);                                             // his time ran out, but he is still reading and nobody took it
    const on = to > (p.v || 0);
    if (on) { p.v = to; delete p.z; }
    return renew(c, p) || on || back;
  },
  undo(c) {
    const { rec, q, me } = c, [, p] = find(rec, q.round, q.slot);
    if (!p) return 'past';
    if (!p.d) return false;
    if (p.h !== me) return 'mine';
    if (p.f) {                                                        // his only reading: he is not one of the readers any more
      const other = rec.open.flatMap(R => R.p).find(x => x !== p && x.d && x.h === me), i = sawAt(rec, me);
      if (other) other.f = 1; else if (i >= 0) rec.seen = rec.seen.slice(0, i) + rec.seen.slice(i + SEEN);
      delete p.f;
    }
    delete p.d;
    if (many(rec) || holding(rec, me).length < 2) take(c, p); else drop(p);
    return true;
  },
  next(c) {
    const { rec, q } = c;
    if (rec.closed) return 'closed';
    if (rec.split === 'readers' && !c.boss) return 'boss';
    if (anyFree(rec) || rec.split === 'readers' && !rec.open.every(full)) return 'early';
    if (rec.open.length > 4) return 'wait';
    if (rec.target) rec.target = Math.max(rec.target, rec.last + 1);
    fresh(c);
    if (q.then) draw(c, q.then);
    return true;
  },
  readers,
  edit(c) {
    const { rec, q } = c;
    if (q.slot !== undefined) {                                       // the name on one part
      const [, p] = find(rec, q.round, q.slot);
      if (!p) return 'moved';
      if (!c.boss && p.h !== c.me) return 'mine';
      if (c.boss) delete p.w;
      const k = c.boss ? 'n' : 'w';
      if (c.name) p[k] = c.name; else delete p[k];
      return true;
    }
    if (!c.boss) return 'boss';
    const x = JSON.parse(unseal(rec.x, c.code));
    if (q.name !== undefined) x[0] = clean(q.name, 60);
    if (q.title !== undefined) x[1] = clean(q.title, 60);
    rec.x = seal(JSON.stringify(x), c.code);
    if (q.purpose !== undefined) rec.purpose = q.purpose;
    if (q.until !== undefined) rec.until = q.until;
    if (q.target !== undefined) rec.target = q.target && Math.max(q.target, rec.last);
    return true;
  },
  close: c => shut(c, true),
  open: c => shut(c, false)
};
RULES.resume = RULES.claim;

/* ---------- the one entry: a request in, an answer out ---------- */

const PURPOSES = [
  ['refua', 'לרפואת'], ['ilui', 'לעילוי נשמת'], ['success', 'להצלחת'], ['shiduch', 'לזיווג הגון של'],
  ['children', 'לזרע של קיימא של'], ['birth', 'ללידה קלה של'], ['livelihood', 'לפרנסה טובה של'], ['protect', 'לשמירה על'],
  ['thanks', 'להודות לה׳ על'], ['honor', 'לכבוד'], ['israel', 'לישועת כלל ישראל'], ['other', '']
].map(([id, t]) => ({ id, t }));
const LIFE = 120 * DAY * MIN;                   // a group that nobody touched for 120 days is gone
const CODE = /^[1-9A-HJ-NP-Za-km-z]{16}$/, KEY = /^[1-9A-HJ-NP-Za-km-z]{22}$/, RID = /^[1-9A-HJ-NP-Za-km-z]{8}$/;
const int = (min, max) => x => Number.isInteger(x) && x >= min && x <= max;
const oneOf = list => x => list.includes(x);
const label = x => typeof x === 'string' && x.length <= 300;
const isDate = (x, now) => x === '' || typeof x === 'string' && /^20\d\d-[01]\d-[0-3]\d$/.test(x) && !!Date.parse(x) &&
  new Date(x).toISOString().slice(0, 10) === x && Date.parse(x) > now - 2 * DAY * MIN && Date.parse(x) < now + 400 * DAY * MIN;
const FIELDS = {
  since: int(0, 1e9), have: oneOf([0, 1]), how: oneOf(HOW), then: oneOf(HOW), round: int(1, 1e6), slot: int(1, 3000),
  a: int(0, 1000), b: int(1, 1000), at: int(0, 1000), e: int(0, 1e14), drop: int(1, 3000), n: int(1, 150), mine: oneOf([0, 1]),
  who: label, name: label, title: label, purpose: oneOf(['', ...PURPOSES.map(p => p.id)]), target: int(0, 1000),
  type: oneOf(Object.keys(TYPES)), split: oneOf(['unit', 'chapter', 'size', 'week', 'month', 'readers']), size: int(40, 5000),
  seats: int(1, 150), hold: int(5, 60 * DAY), names: x => Array.isArray(x) && x.length <= 150 && x.every(label)
};
const NEEDS = { draw: ['how'], claim: ['round', 'slot'], resume: ['round', 'slot'], finish: ['round', 'slot'], swap: ['round', 'slot', 'how'],
  release: ['round', 'slot'], stop: ['round', 'slot', 'at'], at: ['round', 'slot', 'at'], undo: ['round', 'slot'], create: ['type'] };
const OPS = ['get', 'create', 'delete', ...Object.keys(RULES)];

const goodText = runs => Array.isArray(runs) && runs.length > 0 && runs.length <= 700 &&
  runs.every(r => r && Array.isArray(r.w) && r.w.length > 0 && r.w.every(int(1, 30000)) && /^[a-z0-9_]{1,24}$/.test(r.b) && int(1, 5000)(r.c) &&
    (r.u === undefined || int(1, 9999)(r.u)) && (r.s === undefined || int(1, 50)(r.s)) && (r.t === undefined || label(r.t))) &&
  runs.reduce((n, r) => n + r.w.length, 0) <= 1000;

// What is read and how it is divided. The same answer for a new group and for the preview before it
function shape(q) {
  const K = TYPES[q.type];
  let text = null;
  if (q.text) {
    if (!goodText(q.text)) return 'text';
    text = q.text.map(r => { const x = { b: r.b, c: r.c }, t = clean(r.t, 80); if (r.u) x.u = r.u; if (r.s > 1) x.s = r.s; x.w = r.w; if (t) x.t = t; return x; });
  } else if (q.type !== 'psalms') return 'text';
  const seats = q.seats || (q.names || []).length, split = q.split || (seats ? 'readers' : K.split);
  if ((split === 'week' || split === 'month') && (text || q.type !== 'psalms')) return 'text';
  if (split === 'readers' ? !seats : seats) return 'input';
  const g = { type: q.type, split };
  if (seats) g.seats = seats;
  if (split === 'size') g.size = q.size || K.size || 200;
  // How long a part is kept for a reader. 0 = 20 minutes and more for a long one, right for people who read now, together
  g.hold = q.hold || (split === 'week' ? 8 * DAY : q.type === 'mishna' ? (seats ? 14 : 7) * DAY :
    split === 'month' || q.type === 'psalms' && seats ? 36 * 60 : seats ? 180 : 0);
  if (text) g.text = text;
  return seats > textOf(g).n || (q.names || []).length > (seats || 0) ? 'readers' : g;
}
function build(c) {
  const { q, code } = c, g = shape(q);
  if (typeof g === 'string') return g;
  c.rec = Object.assign({ v: 1, m: c.key }, g, { purpose: q.purpose || '', x: seal(JSON.stringify([clean(q.name, 60), clean(q.title, 60)]), code),
    target: q.target === undefined ? 1 : q.target, until: q.until || '', made: c.now,
    open: [], last: 0, past: { books: 0, read: 0 }, extra: 0, seen: '', log: [] });
  c.T = textOf(c.rec);
  const R = fresh(c);
  (q.names || []).forEach((x, i) => { x = clean(x, 24); if (x) R.p[i].n = seal(x, code); });
  return '';
}

// What a phone may see: never a hash, never a tag. A part = [id, a, b, state, units, until, name, cut from], zeros at the end left out
function look(c, rev) {
  const { rec, T, q, code } = c;
  const out = { v: 1, rev, now: c.now, type: rec.type, split: rec.split, purpose: rec.purpose, target: rec.target, until: rec.until, made: rec.made,
    books: booksOf(rec), read: readOf(rec, T), extra: rec.extra, readers: rec.seen.length / SEEN + (rec.gone || 0), boss: c.boss ? 1 : 0, more: more(rec) ? 1 : 0 };
  [out.name, out.title] = JSON.parse(unseal(rec.x, code));
  if (rec.seats) out.seats = rec.seats;
  if (rec.closed) out.closed = 1;
  if (rec.text && !q.have) out.text = rec.text;
  if (c.note) out.note = c.note;
  if (c.slot) out.slot = c.slot;
  out.rounds = rec.open.map(R => [R.n, R.p.map(p => {
    const held = p.h && !p.d, state = (p.d ? 3 : !p.h ? 0 : p.z ? 2 : 1) + (p.h === c.me ? 4 : 0);
    const x = [p.i, p.a, p.b, state, !held ? 0 : p.z ? p.p || 0 : Math.max(p.p || 0, p.v || 0), held ? p.e : 0, unseal(p.w || p.n, code), p.o || 0];
    while (!x[x.length - 1]) x.pop();
    return x;
  })]);
  return out;
}

/* store: { get(id, since) -> null | {rev, record}      record is a fresh copy, or null when rev === since
 *          put(id, record, expectedRevision, note)     true when stored as expectedRevision + 1. 0 = must be new
 *          delete(id, expectedRevision) }              all may return promises
 * note.books: {key, n} says that n rounds of a text were completed (or taken back) by this very write
 * ctx:   { now(), random(), pause(ms), hold minutes, gate(id, tag, op) -> true when it is too fast } */
async function api(q, store, ctx) {
  const say = (status, error, state) => ({ status, body: state ? { error, state } : { error } });
  ctx = Object.assign({ now: Date.now, random: Math.random, pause: ms => new Promise(r => setTimeout(r, ms)) }, ctx);
  if (!q || typeof q !== 'object' || !OPS.includes(q.op)) return say(400, 'input');
  if (!CODE.test(q.code)) return say(400, 'link');
  if (!KEY.test(q.device) || q.admin !== undefined && !KEY.test(q.admin) || q.op !== 'get' && !RID.test(q.k)) return say(400, 'input');
  if ((NEEDS[q.op] || []).some(k => q[k] === undefined) || (q.a === undefined) !== (q.b === undefined)) return say(400, 'input');
  for (const k in q) if (FIELDS[k] && q[k] !== undefined && !FIELDS[k](q[k])) return say(400, 'input');
  if (q.until !== undefined && !isDate(q.until, ctx.now())) return say(400, 'date');

  const id = hash('group:' + q.code), me = hash(q.code + ':device:' + q.device).slice(0, TAG), key = q.admin ? hash(q.code + ':manage:' + q.admin) : '';
  if (ctx.gate && await ctx.gate(id, me, q.op)) return say(429, 'slow');
  const c = { q, code: q.code, me, key, ctx, name: q.who ? seal(clean(q.who, 24), q.code) : '' };

  if (q.op === 'create') {
    c.now = ctx.now(); c.boss = true;
    if (!key) return say(400, 'input');
    const why = build(c);
    if (why) return say(400, why);
    if (await store.put(id, c.rec, 0, {})) return { status: 201, body: look(c, 1) };
  }
  for (let turn = 1; turn <= 16; turn++) {
    const row = await store.get(id, q.op === 'get' ? q.since : undefined);
    if (!row) return say(404, 'gone');
    c.now = ctx.now();
    if (q.op === 'get' && row.rev === q.since) return { status: 200, body: { same: 1, rev: row.rev, now: c.now } };
    const rec = c.rec = row.record;
    c.boss = !!key && rec.m === key; c.note = c.slot = undefined;
    if (q.op === 'create' && !c.boss) return say(409, 'exists');
    if (q.op === 'delete') {
      if (!c.boss) return say(403, 'boss');
      if (await store.delete(id, row.rev)) return { status: 200, body: { deleted: 1 } };
    } else {
      c.T = textOf(rec);
      const books = booksOf(rec);
      sweep(rec, c.now);
      if (q.op === 'get' || q.op === 'create' || twice(rec, me, q.k)) return { status: 200, body: look(c, row.rev) };
      const r = RULES[q.op](c);
      if (typeof r === 'string') {                                    // a rule may stop half way: answer from a clean copy
        const now = await store.get(id);
        if (now) { c.rec = now.record; c.T = textOf(c.rec); sweep(c.rec, c.now); c.note = c.slot = undefined; }
        return say(r === 'boss' || r === 'mine' ? 403 : r === 'input' ? 400 : 409, r, now ? look(c, now.rev) : undefined);
      }
      if (!r) return { status: 200, body: q.since === row.rev ? { same: 1, rev: row.rev, now: c.now } : look(c, row.rev) };
      rec.log.push(q.k);
      if (rec.log.length > 200) rec.log.splice(0, rec.log.length - 200);
      const n = booksOf(rec) - books, counts = rec.type !== 'text' && (rec.type !== 'psalms' || !rec.text);   // a list of chapters is not a book
      if (await store.put(id, rec, row.rev, n && counts ? { books: { key: rec.type, n } } : {})) return { status: 200, body: look(c, row.rev + 1) };
    }
    await ctx.pause(ctx.random() * Math.min(30 * turn, 200));         // somebody was a moment earlier: look again
  }
  return say(503, 'busy');
}

/* ================= words for people ================= */

const range = (a, b) => a === b ? num(a) : num(a) + '–' + num(b);
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' ו' + a[a.length - 1];
function psalmName(T, a, b) {
  const seg = [];                                                     // stretches of chapters, or of letters inside 119
  const add = (l, n) => { const x = seg[seg.length - 1]; if (x && x.l === l && x.to === n - 1) x.to = n; else seg.push({ l, from: n, to: n }); };
  for (let i = a; i < b; i++) {
    const r = T.runs[T.run[i]];
    if (r.s !== 8) add(false, r.c + T.k[i]);
    else if (T.k[i] === 0 && r.w.length === 22 && i + 22 <= b) { add(false, 119); i += 21; }
    else add(true, (r.u - 1) / 8 + T.k[i]);
  }
  return list(seg.map(x => !x.l ? (x.from === x.to ? 'פרק ' : 'פרקים ') + range(x.from, x.to) :
    'פרק קי״ט, ' + (x.from === x.to ? 'אות ' + ALEF[x.from] + '׳' : 'אותיות ' + ALEF[x.from] + '׳–' + ALEF[x.to] + '׳')));
}
function sectionName(T, K, a, b) {
  const seg = [];                                                     // stretches of whole chapters, with a first or a last unit where one is cut
  for (let i = a; i < b; i++) {
    const r = T.runs[T.run[i]], k = T.k[i], u = r.u ? r.u + k : 0, x = seg[seg.length - 1], c = r.u ? r.c : r.c + k;
    const end = !u || r.u === 1 && k === r.w.length - 1 ? 0 : u;
    if (x && x.r === r && r.u) { x.end = end; x.last = u; }
    else if (x && x.r.b === r.b && x.c1 === c - 1 && !x.end && u < 2) Object.assign(x, { r, c1: c, end, last: u });
    else seg.push({ r, first: r, c0: c, c1: c, from: u > 1 ? u : 0, end, last: u });
  }
  const m = r => /^m\d+$/.test(r.b) ? mishna()[r.b.slice(1) - 1] : null, bits = (x, y) => K.bit[x === y ? 0 : 1] + ' ' + range(x, y);
  const names = seg.map(x => {
    const M = m(x.r);
    if (!M) {
      if (!x.r.t || !x.first.t) return '';
      if (x.c0 === x.c1) return x.r.t + (x.from || x.end ? ', ' + bits(x.from || 1, x.last) : '');
      return x.first.t + (x.from ? ', מ' + K.bit[0] + ' ' + num(x.from) : '') + ' עד ' + x.r.t + (x.end ? ', ' + K.bit[0] + ' ' + num(x.end) : '');
    }
    if (!x.from && !x.end) return x.c0 === 1 && x.c1 === M.w.length ? 'מסכת ' + M.name : M.name + (x.c0 === x.c1 ? ' פרק ' : ' פרקים ') + range(x.c0, x.c1);
    if (x.c0 === x.c1) return M.name + ' פרק ' + num(x.c0) + ', ' + bits(x.from || 1, x.last);
    return M.name + ', פרק ' + num(x.c0) + (x.from ? ' משנה ' + num(x.from) : '') + ' עד פרק ' + num(x.c1) + (x.end ? ' משנה ' + num(x.end) : '');
  });
  if (names.some(x => !x)) return K.bit ? bits(a + 1, b) : 'חלק';      // no names of chapters: count the units of the whole text
  return names.length < 5 ? list(names) : names[0] + ' עד ' + names[names.length - 1];
}
const nameOf = (T, K, a, b) => K === TYPES.psalms ? psalmName(T, a, b) : sectionName(T, K, a, b);
// Addresses in the app: book/<id>/<chapter>/<unit>. A unit that is a whole chapter has no unit number
function unitsOf(T, a, b) {
  const out = [];
  for (let i = a; i < b; i++) {
    const r = T.runs[T.run[i]], u = r.u ? r.u + T.k[i] * (r.s || 1) : 0, c = r.u ? r.c : r.c + T.k[i];
    out.push({ path: 'book/' + r.b + '/' + c + (u ? '/' + u : ''), book: r.b, c, t: r.t || '', first: !r.u || T.k[i] === 0, from: u || 1, to: u ? u + (r.s || 1) - 1 : 0, words: T.w[i] });
  }
  return out;
}
const dedicate = (purpose, name) => {
  const t = (PURPOSES.find(p => p.id === purpose) || { t: '' }).t;
  return purpose === 'israel' ? t : name ? (t ? t + ' ' : '') + name : '';
};
function dateText(iso) {
  const E = app.engine, at = new Date(iso + 'T12:00:00Z');
  try { if (E && E.day) { const d = E.day(iso); return d.weekdayName + ', ' + d.hebrew.d + ' ב' + d.hebrew.m; } } catch (e) { /* the engine is not there yet */ }
  const x = new Intl.DateTimeFormat('he-u-ca-hebrew', { day: 'numeric', month: 'long', timeZone: 'UTC' }).formatToParts(at), get = k => (x.find(p => p.type === k) || {}).value;
  return [...DAYS][at.getUTCDay()] + ', ' + num(parseInt(get('day'), 10) || 1) + ' ב' + get('month');
}
const TROUBLE = {
  link: () => 'הקישור לא שלם. כדאי להעתיק אותו שוב מההודעה.',
  gone: () => 'החלוקה הזאת לא נמצאה. אולי המארגן סיים אותה, או שהקישור לא הועתק במלואו.',
  input: () => 'משהו לא הסתדר בבקשה הזאת. אפשר לנסות שוב.',
  date: () => 'התאריך לא מתאים. בוחרים יום מהיום והלאה, עד שנה.',
  text: () => 'הספר עוד לא ירד לטלפון. בודקים שיש אינטרנט ומנסים שוב.',
  readers: () => 'יש יותר קוראים מקטעים. כדאי לבחור מספר קטן יותר.',
  taken: x => 'ה' + x + ' הזה כבר אצל קורא אחר. אפשר לבחור ' + x + ' פנוי.',
  moved: () => 'החלוקה השתנתה בינתיים. הנה המצב עכשיו.',
  wait: x => 'כל מה שנשאר נמצא עכשיו בקריאה. בעוד כמה דקות אולי יתפנה ' + x + '.',
  complete: () => 'הכול נקרא. אפשר לפתוח סבב נוסף.',
  closed: () => 'המארגן סגר את החלוקה. תודה לכל מי שקרא.',
  shortest: x => 'זה כבר ה' + x + ' הקצר ביותר שפנוי עכשיו.',
  longest: x => 'זה כבר ה' + x + ' הארוך ביותר שפנוי עכשיו.',
  only: x => 'אין עכשיו ' + x + ' אחר פנוי. ה' + x + ' שלך נשאר שמור.',
  mine: x => 'רק מי שקורא את ה' + x + ', או המארגן, יכולים לשנות אותו.',
  past: () => 'הסבב הזה כבר הסתיים, ואי אפשר לשנות בו סימון.',
  boss: () => 'רק מי שפתח את החלוקה יכול לעשות את זה.',
  early: () => 'בסבב הזה עוד נשאר מה לקרוא.',
  nosplit: () => 'נשאר מעט מאוד לקרוא, ואין מה לחלק.',
  many: () => 'יש אצלך כבר הרבה חלקים. קודם מסיימים אחד.',
  ahead: x => 'בסבב הזה ה' + x + ' כבר נקרא, ולכן הקריאה שלך נכנסה לסבב הבא.',
  late: x => 'ה' + x + ' כבר נספר אצל קורא אחר. הקריאה שלך נוספה לזכות כולם.',
  exists: () => 'הקישור הזה כבר תפוס. אפשר לפתוח חלוקה חדשה.',
  slow: () => 'הרבה פעולות ברגע אחד. ממשיכים בעוד רגע.',
  busy: () => 'הרבה קוראים יחד ברגע הזה. אפשר לנסות שוב.',
  offline: () => 'אין עכשיו חיבור לרשת. אפשר להמשיך לקרוא, ולנסות שוב בעוד רגע.',
  noserver: () => 'הקישור יעבוד כשהקריאה המשותפת תיפתח. בינתיים אפשר לפתוח חלוקה במכשיר הזה.',
  resting: () => 'בשבת ובחג החלוקה נחה. ממשיכים אחרי צאת השבת או החג.',
  origin: () => 'את החלוקה פותחים מתוך הסידור.',
  update: () => 'כדי לפתוח את החלוקה הזאת צריך לעדכן את הסידור.'
};
const trouble = (code, g) => (TROUBLE[code] || TROUBLE.input)(g && (g.split === 'unit' || g.split === 'chapter') ? TYPES[g.type].one : 'חלק');

/* ================= 3 · the client ================= */

/* make(env) builds an independent client. OR.groups is make({}) and reads everything from OR when it is needed:
 *   env.api, env.site      else OR.config.api, OR.config.site. No api = divisions live on this device only
 *   env.store              else OR.store, {get(key, default), set(key, value), del(key)}
 *   env.adapter            else a store for local groups inside OR.store: {get(id), put(id, record, expectedRevision), delete(id)}.
 *                          With shared: true it is one store for many phones and stands in the place of the server
 *   env.pack               else OR.pack(id), the text of a book as rows[chapter][unit]
 *   env.resting            else OR.isResting(): on Shabbat and Yom Tov nothing is asked, drawn or sent
 *   env.now, random, later, never, fetch, doc, win, dwell    for tests */
function make(env) {
  env = Object.assign({}, env);
  const memory = {};
  const now = () => (env.now || Date.now)(), rnd = () => (env.random || Math.random)();
  const later = (fn, ms) => env.later ? env.later(fn, ms) : setTimeout(fn, ms), never = x => env.never ? env.never(x) : clearTimeout(x);
  const pause = ms => new Promise(r => later(r, ms));
  const conf = k => env[k] != null ? env[k] : (app.config || {})[k] || '';
  const doc = () => env.doc || (typeof document !== 'undefined' ? document : null), hidden = () => !!(doc() || {}).hidden;
  const resting = () => { try { return !!(env.resting ? env.resting() : app.isResting && app.isResting()); } catch (e) { return false; } };
  const box = () => env.store || app.store || { get: (k, d) => k in memory ? memory[k] : d, set: (k, v) => { memory[k] = v; }, del: k => { delete memory[k]; } };
  const load = (k, d) => { const v = box().get('groups.' + k, d); return v == null ? d : v; };
  const save = (k, v) => box().set('groups.' + k, v);
  const wipe = k => box().del ? box().del('groups.' + k) : box().set('groups.' + k, null);
  const fail = (code, g) => { const e = new Error(trouble(code, g)); e.code = code; Object.defineProperty(e, 'group', { value: g || null }); return e; };

  /* ---------- what this device remembers ---------- */
  const device = () => { let d = load('device', ''); if (!KEY.test(d)) save('device', d = token(22)); return d; };
  const rows = () => load('mine', []), rowOf = code => rows().find(r => r.code === code) || { code };
  function setRow(code, change) {
    const old = rows().find(r => r.code === code), row = Object.assign({ code }, old, change);
    save('mine', [row].concat(rows().filter(r => r.code !== code)).slice(0, 200));
    return row;
  }
  const queue = () => load('queue', []), queued = code => queue().filter(x => x.code === code);
  const unqueue = k => save('queue', queue().filter(x => x.q.k !== k));
  const cells = {}, spots = {};                                       // the last answer of each group · where the screen is
  const cell = code => cells[code] || (cells[code] = load('of.' + code, null) || {});
  function keep(code, s) {
    const c = cell(code);
    if (c.s && s.rev < c.s.rev) return;                               // an older answer that came late
    if (c.s && c.s.text && !s.text) s.text = c.s.text;
    save('of.' + code, cells[code] = { s, skew: s.now - now(), at: now() });
    tell(code);
  }
  function lost(code) {                                               // the group is not there any more
    delete cells[code]; delete spots[code]; wipe('of.' + code);
    save('queue', queue().filter(x => x.code !== code));
    save('mine', rows().filter(r => r.code !== code));
    tell(code);
  }

  /* ---------- the picture a screen draws ---------- */
  function view(x) {
    const code = codeOf(x), c = cell(code), s = c.s, K = s && s.v === 1 && TYPES[s.type];
    if (!K) return null;
    const T = textOf(s), row = rowOf(code), t = now() + (c.skew || 0);
    const rounds = s.rounds.map(([n, parts]) => {
      const list = parts.map(p => partOf(T, K, s, n, p, t));
      for (const p of list) if (!p.label) { const from = p.after && list.find(o => o.slot === p.after); p.label = from ? 'המשך של ' + from.label : 'חלק ' + num(p.slot < CUT ? p.slot : list.indexOf(p) + 1); }
      return { n, parts: list };
    });
    const R = rounds.find(r => r.parts.some(p => p.state !== 'done')) || rounds[rounds.length - 1], all = R.parts, count = f => all.filter(f).length;
    const mine = rounds.flatMap(r => r.parts).filter(p => p.mine && (p.state === 'reading' || p.state === 'stopped'));
    let my = mine[0] || null, passed = null;
    if (!my && row.cur) {                                             // his time ran out. If nobody took it, it is still in front of him
      const { round, a, b } = row.cur, r = rounds.find(o => o.n === round), over = r ? r.parts.filter(p => p.a < b && p.b > a) : [];
      if (over.length && over.every(p => p.state === 'free')) my = Object.assign({}, over[0], { lapsed: true }, over.length > 1 ? part0(T, K, a, b) : {});
      else passed = row.cur;
    }
    if (my) my = Object.assign({}, my, { units: unitsOf(T, my.a, my.b) });
    const words = T.sum[T.n], seen = all.reduce((n, p) => n + (p.state === 'done' ? p.words : p.state === 'free' ? 0 : p.words * p.percent / 100), 0);
    const g = { code, local: !!row.local, boss: !!s.boss, type: s.type, typeName: K.t, split: s.split, mode: s.split === 'readers' ? 'fixed' : 'open',
      purpose: s.purpose, name: s.name, title: s.title, dedication: dedicate(s.purpose, s.name), target: s.target, until: s.until, made: s.made, closed: !!s.closed, seats: s.seats || 0,
      books: s.books, read: s.read, extra: s.extra, readers: s.readers, round: R.n, rounds, parts: all, total: all.length,
      done: count(p => p.state === 'done'), free: count(p => p.state === 'free'), reading: count(p => p.state === 'reading' || p.state === 'stopped'),
      words, my, mine, passed, myRead: row.n || 0, pending: queued(code).length, at: c.at || 0, rev: s.rev, together: { before: K.before || [], after: K.after || [], minyan: K.minyan || [] } };
    g.percent = g.done === g.total ? 100 : Math.min(99, Math.floor(seen / words * 100));
    g.complete = g.done === g.total && !s.more;
    g.heading = g.title || (g.dedication ? K.t + ' ' + g.dedication : K.t);
    g.link = link(code);
    g.line = g.complete ? 'הושלם' : 'נקראו ' + g.done + ' מתוך ' + g.total;
    return g;
  }
  const part0 = (T, K, a, b) => { const words = T.sum[b] - T.sum[a]; return { a, b, count: b - a, words, minutes: Math.max(1, Math.round(words / K.pace)), title: nameOf(T, K, a, b), path: unitsOf(T, a, a + 1)[0].path }; };
  function partOf(T, K, s, n, x, t) {
    const [slot, a, b, code = 0, at = 0, until = 0, name = '', after = 0] = x, is = code % 4, live = is === 3 || until > t;
    const p = Object.assign(part0(T, K, a, b), { round: n, slot, state: live ? ['free', 'reading', 'stopped', 'done'][is] : 'free', mine: live && code > 3, name, after, at: is === 3 ? b - a : live ? at : 0, until: live && is < 3 ? until : 0 });
    p.percent = p.state === 'done' ? 100 : Math.floor((T.sum[a + p.at] - T.sum[a]) / p.words * 100);
    p.label = name || (after ? '' : s.split === 'week' ? DAYS[slot - 1] : s.split === 'month' ? 'יום ' + num(slot) : s.split !== 'readers' && K.one === 'פרק' ? p.title : '');
    return p;
  }

  /* ---------- the way out: the server, or the same rules on this device ---------- */
  const local = {
    get(id) { const x = load('db.' + id, null); return x ? { rev: x.rev, record: JSON.parse(x.rec) } : null; },
    put(id, record, rev) { if ((load('db.' + id, null) || { rev: 0 }).rev !== rev) return false; save('db.' + id, { rev: rev + 1, rec: JSON.stringify(record) }); return true; },
    delete(id) { wipe('db.' + id); return true; }
  };
  const resolve = a => { try { const u = new URL(a, typeof location !== 'undefined' ? location.href : undefined); return /^https?:$/.test(u.protocol) ? u : null; } catch (e) { return null; } };
  const server = () => { const a = conf('api'), u = a && resolve(a); return u ? u.href : ''; };
  const shared = () => !!(env.adapter && env.adapter.shared), alone = row => !!row.local && !shared();     // alone = this device only
  // One request. Null when no real answer came. Asking again is safe, every request carries its own key
  async function once(row, q) {
    const body = Object.assign({}, q, { code: row.code, device: device() }, row.admin ? { admin: row.admin } : {});
    if (row.local || shared()) { const r = await api(body, env.adapter || local, { now, random: rnd, pause, hold: alone(row) ? 60 * DAY : 0 }); return r.status >= 500 ? null : r; }
    const url = server();
    if (!url) throw fail('noserver');
    const ctrl = new AbortController(), t = later(() => ctrl.abort(), 12000);
    try {
      // text/plain, so that a phone app does not have to send a second request before each one
      const res = await (env.fetch || fetch)(url, { method: 'POST', mode: 'cors', credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer',
        headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: JSON.stringify(body), signal: ctrl.signal });
      const data = await res.json();
      return res.status === 429 || res.status >= 500 || !data || typeof data !== 'object' ? null : { status: res.status, body: data };
    } catch (e) { return null; } finally { never(t); }
  }
  async function ask(row, q, tries) {
    for (let t = 1, wait = 400; ; t++, wait *= 3) {
      if (resting()) throw fail('resting', view(row.code));
      const r = await once(row, cell(row.code).s ? Object.assign({ have: 1 }, q) : q);
      if (r) return r;
      if (t >= tries) throw fail('offline', view(row.code));
      await pause(wait * (0.7 + 0.6 * rnd()));
    }
  }
  const lanes = {}, flying = {};
  const lane = (code, fn) => { const p = (lanes[code] || Promise.resolve()).then(fn); lanes[code] = p.catch(() => {}); return p; };
  // What this device already read goes out first, in order
  async function flush(code, but) {
    for (const x of queued(code)) {
      if (x.q.k === but) continue;
      const r = await ask(rowOf(code), x.q, 2);
      unqueue(x.q.k); take1(code, r);
      if (r.body.error === 'gone') { lost(code); throw fail('gone'); }
    }
  }
  const take1 = (code, r) => { const s = r.body.error ? r.body.state : r.body; if (s && s.rounds) keep(code, s); };
  /* report: something the reader did (finish, stop, release). Kept in the queue until the server has it, so bad
   * reception loses nothing. Everything else needs an answer now. The same action tapped twice is one action */
  function act(code, q, o) {
    o = o || {};
    const id = code + JSON.stringify(q);
    return flying[id] || (flying[id] = lane(code, async () => {
      if (resting()) throw fail('resting', view(code));
      const item = Object.assign({}, q, { k: token(8) });
      if (o.report) save('queue', queue().concat({ code, q: item }));
      let r;
      try { await flush(code, item.k); r = await ask(rowOf(code), Object.assign({}, item, o.also), 3); }
      catch (e) {
        if (!o.report || e.code !== 'offline') { unqueue(item.k); throw e; }
        mark(code, item); settle(code, q); mineToo(code, o.count); nudge(); return view(code);
      }
      const { note, slot } = r.body;                                  // said once, about this action. Not part of the picture
      delete r.body.note; delete r.body.slot; unqueue(item.k); take1(code, r);
      if (r.body.error) { if (r.body.error === 'gone') lost(code); throw fail(r.body.error, view(code)); }
      if (r.body.deleted) return null;
      settle(code, q); quicken(code);
      if (note !== 'late') mineToo(code, o.count);
      const g = view(code);
      if (g && note) { g.note = note; g.noteText = trouble(note, g); }
      if (g && slot) g.slot = slot;
      return g;
    }).finally(() => { delete flying[id]; }));
  }
  const mineToo = (code, n) => { if (n) setRow(code, { n: Math.max(0, (rowOf(code).n || 0) + n) }); };      // how much this device read here
  // Remember which part is in front of the reader, also after its time ran out
  function settle(code, q) {
    const s = cell(code).s, old = rowOf(code).cur;
    if (!s) return;
    let cur = null;
    for (const [round, parts] of s.rounds) for (const p of parts) if (!cur && (p[3] === 5 || p[3] === 6)) cur = { round, slot: p[0], a: p[1], b: p[2] };
    if (cur) cur.t = old && old.round === cur.round && old.slot === cur.slot ? old.t : now();
    else if (old && !/finish|release|swap|undo/.test(q ? q.op : '')) return;
    if (JSON.stringify(cur) !== JSON.stringify(old || null)) setRow(code, { cur });
  }
  // Shown at once on this device, before the server knows
  function mark(code, q) {
    const c = cell(code), R = c.s && c.s.rounds.find(r => r[0] === q.round);
    if (!R) return;
    const s = JSON.parse(JSON.stringify(c.s)), to = q.op === 'finish' ? 7 : q.op === 'stop' ? 6 : 0;
    for (const p of s.rounds.find(r => r[0] === q.round)[1]) {
      if (!(q.a === undefined ? p[0] === q.slot : p[1] >= q.a && p[2] <= q.b) || p[3] === 3) continue;
      p[3] = to; p[4] = q.op === 'stop' ? q.at : 0; p[5] = to === 6 ? now() + (c.skew || 0) + 180 * MIN : 0;
      for (let i = 4; i < 8; i++) if (p[i] === undefined) p[i] = i === 6 ? '' : 0;
    }
    cells[code] = Object.assign({}, c, { s }); save('of.' + code, cells[code]); tell(code);
  }

  /* ---------- keeping all phones together ---------- */
  const watch = {}, FAST = 15000, SLOW = 120000;
  const base = code => Math.max((cell(code).s || {}).wait * 1000 || FAST, (rowOf(code).cur ? 45000 : 0));
  function tell(code) {
    const w = watch[code];
    if (!w) return;
    const g = view(code);
    for (const cb of [...w.subs]) try { cb(g); } catch (e) { if (typeof console !== 'undefined') console.error(e); }
  }
  function on(x, cb) {
    const code = codeOf(x), w = watch[code] || (watch[code] = { subs: new Set(), timer: 0, gap: 0, fails: 0 });
    w.subs.add(cb); listen();
    const g = view(code);
    if (g) cb(g);
    tick(code, 0);
    return () => { w.subs.delete(cb); if (!w.subs.size && watch[code] === w) { never(w.timer); delete watch[code]; } };
  }
  function tick(code, ms) { const w = watch[code]; if (!w || alone(rowOf(code))) return; never(w.timer); w.timer = later(() => beat(code), ms); }
  function quicken(code) { const w = watch[code]; if (w) { w.gap = base(code); tick(code, w.gap); } }
  async function beat(code) {
    const w = watch[code];
    if (!w || hidden()) return;                                       // coming back to the screen starts it again
    if (resting()) return tick(code, MIN);                            // asks only this device whether the rest is over
    const rev = (cell(code).s || {}).rev;
    try {
      await sync(code); w.fails = 0;
      w.gap = (cell(code).s || {}).rev !== rev || !w.gap ? base(code) : Math.min(w.gap * 1.6, SLOW);
    } catch (e) {
      if (e.code === 'gone') return;
      w.gap = Math.min(base(code) * Math.pow(2, ++w.fails), 300000);
    }
    if (watch[code] === w) tick(code, w.gap * (0.9 + 0.2 * rnd()));
  }
  // Asks only what changed. When nothing did, the answer is a few bytes
  const sync = code => lane(code, async () => {
    await flush(code);
    const spot = spots[code], s = cell(code).s, q = spot ? Object.assign({ op: 'at', k: token(8) }, spot) : { op: 'get' };
    if (s) q.since = s.rev;
    const r = await ask(rowOf(code), q, 1);
    if (spot && spots[code] === spot) delete spots[code];
    if (r.body.error === 'gone') lost(code); else if (r.body.same) { const c = cell(code); c.at = now(); c.skew = r.body.now - now(); } else take1(code, r);
    if (r.body.error) throw fail(r.body.error);
    settle(code); return view(code);
  });
  let nudger = 0, gap = 0, listening = false;
  function nudge(ms) {                                                // the queue is not empty: try again, less and less often
    never(nudger);
    if (!queue().length) { gap = 0; return; }
    gap = ms || Math.min(gap * 2 || 15000, 600000);
    nudger = later(async () => {
      if (!hidden() && !resting()) await send().catch(() => {});
      nudge();
    }, gap);
  }
  const send = async () => { for (const code of new Set(queue().map(x => x.code))) await lane(code, () => flush(code)); };
  function wake() { for (const code in watch) tick(code, 300 * rnd()); if (queue().length) nudge(500); }
  function listen() {
    if (listening) return;
    listening = true;
    const d = doc(), w = env.win || (typeof window !== 'undefined' ? window : null);
    if (d && d.addEventListener) d.addEventListener('visibilitychange', () => { if (!d.hidden) wake(); });
    if (w && w.addEventListener) w.addEventListener('online', wake);
  }
  if (doc()) { listen(); later(() => { if (queue().length) nudge(500); }, 3000); }

  /* ---------- links ---------- */
  function parse(x) {
    const m = /(?:group|\/g)\/([1-9A-HJ-NP-Za-km-z]{16})(?:\/(\d{1,4}))?(?![\w-])/.exec(String(x)) || /^\s*([1-9A-HJ-NP-Za-km-z]{16})(?:\/(\d{1,4}))?\s*$/.exec(String(x));
    return m ? { code: m[1], slot: m[2] ? Number(m[2]) : 0 } : null;
  }
  const codeOf = x => x && typeof x === 'object' ? x.code : (parse(x) || { code: String(x) }).code;
  function site() {
    const u = resolve(conf('site') || (server() ? new URL('/', server()).href : ''));
    return u ? u.href.replace(/[?#].*$/, '') : '';
  }
  const link = (x, slot) => { const s = site(), code = codeOf(x); return s && !alone(rowOf(code)) ? s.replace(/\/?$/, '/') + (/\.github\.io\//.test(s) ? '#group/' : 'g/') + code + (slot ? '/' + slot : '') : ''; };

  /* ---------- what to read ---------- */
  const rowsOf = async id => { const get = env.pack || app.pack; if (!get) throw fail('text'); try { return await get(id); } catch (e) { throw fail('text'); } };
  const total = a => a.reduce((n, x) => n + x, 0);
  const plainLetters = s => Array.from(String(s)).map(x => FINALS[x] || x).filter(x => ALEF.includes(x));
  // Chapters of the Mishna that begin with a letter, the shortest first: [{book, name, c, words}]
  const mishnaBy = l => mishna().flatMap(m => m.w.map((words, i) => ({ book: m.b, name: m.name, c: i + 1, words })).filter((_, i) => m.first[i] === (FINALS[l] || l))).sort((x, y) => x.words - y.words);
  async function mishnaRuns(o) {
    let list, used = {};
    if (o.chapters) list = o.chapters.map(([b, c]) => ({ book: b, c }));
    else if (o.letters) list = plainLetters(o.letters).map(l => { const a = mishnaBy(l), n = used[l] = (used[l] || 0) + 1; return a[(n - 1) % a.length]; });
    else {
      const [x, y] = o.seder ? [SEDER[o.seder - 1], SEDER[o.seder]] : [0, 63], books = o.books || (o.book ? [o.book] : mishna().slice(x, y).map(m => m.b));
      list = books.flatMap(b => { const m = mishna()[b.slice(1) - 1]; if (!m) throw fail('text'); return m.w.map((_, i) => ({ book: b, c: i + 1 })); });
    }
    if (list.some(x => !mishna()[x.book.slice(1) - 1] || !mishna()[x.book.slice(1) - 1].w[x.c - 1])) throw fail('text');
    if (list.length + (o.soul ? 1 : 0) > 40) {                        // much to learn: whole chapters
      const runs = [];
      for (const x of list) { const m = mishna()[x.book.slice(1) - 1], r = runs[runs.length - 1]; if (r && r.b === x.book && r.c + r.w.length === x.c) r.w.push(m.w[x.c - 1]); else runs.push({ b: x.book, c: x.c, w: [m.w[x.c - 1]] }); }
      return runs;
    }
    const runs = [];                                                  // a little: single mishnayot, so any number of readers can share them
    for (const x of list) { const rows = await rowsOf(x.book); runs.push({ b: x.book, c: x.c, u: 1, w: rows[x.c - 1].map(countWords) }); }
    if (o.soul) { const rows = await rowsOf('m57'); runs.push({ b: 'm57', c: 7, u: 4, w: rows[6].slice(3, 7).map(countWords) }); }     // מקוואות ז׳, ד–ז: the four mishnayot that begin with נ ש מ ה
    return runs;
  }
  async function material(o) {
    const type = o.type || 'psalms', K = TYPES[type];
    if (!K) throw fail('input');
    if (o.units) {                                                    // any other text: [{path, words, title}] in reading order
      const runs = [];
      for (const x of o.units) {
        const m = /^book\/([a-z0-9_]+)\/(\d+)(?:\/(\d+))?$/.exec(x.path);
        if (!m) throw fail('text');
        const c = Number(m[2]), u = Number(m[3] || 0), r = runs[runs.length - 1], w = Math.max(1, Math.round(x.words) || 1);
        if (r && r.b === m[1] && (!x.title || x.title === r.t) && (u ? r.u && r.c === c && r.u + r.w.length === u : !r.u && r.c + r.w.length === c)) r.w.push(w);
        else runs.push(Object.assign({ b: m[1], c }, u ? { u } : {}, { w: [w] }, x.title ? { t: x.title } : {}));
      }
      return { type, text: runs };
    }
    if (type === 'psalms') {
      const list = o.letters ? plainLetters(o.letters) : o.list;      // chapters by number, letters of chapter 119 by letter
      if (!list) return { type };
      return { type, text: list.map(x => { const i = ALEF.indexOf(FINALS[x] || x); return typeof x === 'number' ? { b: 'psalms', c: x, w: [PSALMS[x - 1]] } : { b: 'psalms', c: 119, u: 1 + 8 * i, s: 8, w: [LETTERS[i]] }; }) };
    }
    if (type === 'mishna') return { type, text: await mishnaRuns(o) };
    const rows = type === 'text' ? [] : await rowsOf(type), text = [];
    for (let c = K.from || 1; c <= Math.min(K.to || 1e4, rows.length); c++) {
      const w = rows[c - 1].map(countWords);
      const t = K.names ? K.names.split('|')[c - 1] : K.t;
      // o.whole: a section is one unit, so it is never torn between two readers
      text.push(type === 'tikun' ? { b: type, c, w: [total(w)], t: 'תהילים ' + num(TIKUN[c - 1]) } : o.whole ? { b: type, c, w: [total(w)], t } : { b: type, c, u: 1, w, t });
    }
    return { type, text };
  }
  async function request(o) {
    const m = await material(o), names = (o.names || []).slice(), fixed = o.mode ? o.mode === 'fixed' : !!(o.readers || names.length);
    const q = { op: 'create', type: m.type, text: m.text, split: fixed ? 'readers' : o.split === 'readers' ? undefined : o.split, size: o.size, hold: o.hold, target: o.target==null&&!fixed&&!o.local&&m.type==='psalms'&&!m.text&&(!o.split||o.split==='unit')?0:o.target, until: o.until || undefined, title: o.title };
    if (fixed) { q.seats = o.readers || names.length; q.names = names.length ? names.slice(0, q.seats) : undefined; }
    const f = o.for;                                                  // 'refua', or {purpose, name}, or free words
    q.purpose = o.purpose || (f && typeof f === 'object' ? f.purpose : PURPOSES.some(p => p.id === f) ? f : undefined) || (typeof f === 'string' && f || o.name ? 'other' : '');
    q.name = o.name || (f && typeof f === 'object' ? f.name : typeof f === 'string' && !PURPOSES.some(p => p.id === f) ? f : undefined);
    return JSON.parse(JSON.stringify(q));
  }
  // How it would look, before anything is opened: {parts:[{title, words, minutes}], total, words, minutes, max}
  async function preview(o) {
    const q = await request(o || {}), g = shape(q);
    if (typeof g === 'string') throw fail(g);
    const T = textOf(g), K = TYPES[g.type], cuts = layout(g, T), parts = cuts.slice(1).map((b, i) => Object.assign({ slot: i + 1 }, part0(T, K, cuts[i], b)));
    return { split: g.split, parts, total: parts.length, words: T.sum[T.n], minutes: Math.max(1, Math.round(T.sum[T.n] / parts.length / K.pace)), max: Math.min(150, T.n) };
  }

  /* ---------- actions ---------- */
  let draft = null;
  async function create(o) {
    o = o || {};
    if (resting()) throw fail('resting');
    const q = await request(o), here = !shared() && (!!o.local || !server()), sig = JSON.stringify(q) + here;
    if (!draft || draft.sig !== sig) draft = { sig, code: token(16), admin: token(22) };       // pressed again after bad reception: the same group
    const row = { code: draft.code, admin: draft.admin, local: here }, r = await ask(row, Object.assign(q, { k: token(8) }), 3);
    if (r.body.error) throw fail(r.body.error);
    draft = null; setRow(row.code, row); keep(row.code, r.body);
    return view(row.code);
  }
  // Opens a link. With how ('random' ...) the reader gets a part in the same request
  async function join(x, how, o) {
    const p = parse(x);
    if (!p) throw fail('link');
    const { code } = p;
    if (!how) { await refresh(code); setRow(code, {}); return view(code); }
    try { const g = await draw(code, how, o); setRow(code, {}); return g; }
    catch (e) {
      if (!/^(wait|complete|closed)$/.test(e.code)) throw e;
      setRow(code, {}); const g = view(code); g.note = e.code; g.noteText = e.message; return g;
    }
  }
  function refresh(x) { const code = codeOf(x); return sync(code); }
  const who = o => o && o.name ? { who: clean(o.name, 24) } : {};
  // Which part is meant: the one in front of the reader, also after it passed to somebody else, or any part on the board
  function at0(g, slot) {
    if (!g) return null;
    for (const p of [g.my, g.passed]) if (p && (!slot || p.slot === slot)) return p;
    const all = slot ? g.rounds.flatMap(r => r.parts).filter(p => p.slot === slot) : [];
    return all.find(p => p.mine && p.state !== 'done') || all.find(p => p.state !== 'done') || all[all.length - 1] || null;
  }
  const draw = (x, how, o) => act(codeOf(x), Object.assign({ op: 'draw', how: how || 'random' }, who(o)));
  const claim = (x, slot, o) => { const code = codeOf(x), g = view(code); return act(code, Object.assign({ op: 'claim', round: o && o.round || g && g.round || 1, slot }, who(o))); };
  const resume = (x, slot) => { const code = codeOf(x), g = view(code), p = at0(g, slot); return act(code, { op: 'resume', round: p ? p.round : 1, slot: slot || p.slot }); };
  function swap(x, how) {
    const code = codeOf(x), p = at0(view(code));
    return p ? act(code, { op: 'swap', round: p.round, slot: p.slot, how: how || 'random' }) : draw(code, how);
  }
  function finish(x, slot, how, o) {
    const code = codeOf(x), g = view(code), p = at0(g, slot), cur = rowOf(code).cur;
    if (!p) return g ? Promise.resolve(g) : Promise.reject(fail('gone'));       // a second tap after the first was already counted
    if (p.state === 'done') return how ? draw(code, how) : Promise.resolve(g);
    if (cur && cur.slot === p.slot && now() - cur.t < (env.dwell == null ? 450 : env.dwell)) return Promise.resolve(g);    // a double tap that landed on the next part
    return act(code, Object.assign({ op: 'finish', round: p.round, slot: p.slot, a: p.a, b: p.b }, who(o)), { report: true, also: how ? { then: how } : null, count: countOf(g, p) });
  }
  const countOf = (g, p) => g.type === 'psalms' && !cell(g.code).s.text && g.split !== 'unit' ? (p.b - p.a) - [...Array(p.b - p.a)].filter((_, i) => p.a + i >= 118 && p.a + i < 139).length : p.b - p.a;
  const finishAndNext = (x, how, slot, o) => finish(x, slot, how || 'random', o);
  function stop(x, slot, unit) {
    const code = codeOf(x), p = at0(view(code), slot);
    if (!p) return Promise.resolve(view(code));
    delete spots[code];
    return act(code, { op: 'stop', round: p.round, slot: p.slot, at: Math.max(0, Math.floor(unit) || 0) }, { report: true });
  }
  // Gives back. handover also says how many units were read, and those stay counted
  function release(x, slot, unit) {
    const code = codeOf(x), p = at0(view(code), slot);
    if (!p) return Promise.resolve(view(code));
    delete spots[code];
    const q = { op: 'release', round: p.round, slot: p.slot };
    if (unit != null) q.at = Math.max(0, Math.floor(unit) || 0);
    if (!p.mine && p.until) q.e = p.until;
    return act(code, q, { report: p.mine || p.lapsed });
  }
  const undo = (x, slot) => {
    const code = codeOf(x), g = view(code), p = g && g.rounds.flatMap(r => r.parts).find(o => o.slot === slot && o.mine && o.state === 'done');
    if (!p) return Promise.reject(fail('past', g));
    return act(code, { op: 'undo', round: p.round, slot }, { count: -countOf(g, p) });
  };
  // Where the screen is now. Nothing is sent at once, it rides on the next regular request
  function at(x, slot, unit) {
    const code = codeOf(x), p = at0(view(code), slot), c = cell(code);
    if (!p || !p.mine && !p.lapsed || p.state === 'done' || !(unit > p.at)) return;
    spots[code] = { round: p.round, slot: p.slot, at: Math.floor(unit) };
    const y = c.s.rounds.find(r => r[0] === p.round)[1].find(o => o[0] === p.slot);
    if (y && y[3] > 3) { y[4] = Math.min(Math.floor(unit), p.count - 1); tell(code); }
    if (!watch[code] && !alone(rowOf(code))) { watch[code] = { subs: new Set(), timer: 0, gap: 0, fails: 0 }; later(() => { const w = watch[code]; if (w && !w.subs.size) delete watch[code]; if (spots[code] && !resting()) sync(code).catch(() => {}); }, 45000); }
  }
  const addReader = (x, name, mine) => act(codeOf(x), Object.assign({ op: 'readers' }, mine ? { mine: 1 } : {}, who({ name })));
  const removeReader = (x, slot) => act(codeOf(x), { op: 'readers', drop: slot });
  const setReaders = (x, n) => act(codeOf(x), { op: 'readers', n });
  const setName = (x, slot, name) => { const code = codeOf(x), p = at0(view(code), slot); return act(code, Object.assign({ op: 'edit', round: p ? p.round : 1, slot }, who({ name }))); };
  const nextRound = (x, how) => act(codeOf(x), Object.assign({ op: 'next' }, how ? { then: how } : {}));
  const close = x => act(codeOf(x), { op: 'close' }), reopen = x => act(codeOf(x), { op: 'open' });
  const rename = (x, o) => { const q = { op: 'edit' }; for (const k of ['purpose', 'name', 'title', 'until', 'target']) if (o[k] !== undefined) q[k] = o[k]; return act(codeOf(x), q); };
  const remove = x => { const code = codeOf(x); return act(code, { op: 'delete' }).then(() => { lost(code); return true; }); };
  async function forget(x) {                                          // leaves quietly: what he held goes back to the others
    const code = codeOf(x), g = view(code);
    if (g && !g.local) for (const p of g.mine) await release(code, p.slot).catch(() => {});
    if (g && g.local) return remove(code);
    lost(code); return true;
  }
  // תהילים של כל ישראל: one reading for everybody, book after book. Whoever comes first opens it, and nobody manages it
  const ALL = 'KoLYisraeLTehiL1';
  async function everyone(how) {
    try { return await join(ALL, how); } catch (e) { if (e.code !== 'gone') throw e; }
    const r = await ask({ code: ALL, admin: token(22) }, { op: 'create', type: 'psalms', target: 0, purpose: 'israel', k: token(8) }, 3);
    if (r.body.error && r.body.error !== 'exists') throw fail(r.body.error);
    return join(ALL, how);
  }
  const mine = () => rows().map(r => view(r.code)).filter(Boolean);
  // Books completed by everybody, anonymous: {psalms: 12, brit: 3}
  let books;
  async function totals() {
    if (books && now() - books.at < 600000) return books.n;
    const url = server();
    if (!url || resting()) return books ? books.n : load('totals', {});
    try { const r = await (env.fetch || fetch)(url, { credentials: 'omit', referrerPolicy: 'no-referrer' }), n = (await r.json()).books; if (n) { books = { n, at: now() }; save('totals', n); } } catch (e) { /* the last known numbers */ }
    return books ? books.n : load('totals', {});
  }

  /* ---------- the message for WhatsApp ---------- */
  const tone = o => { try { return app.say ? app.say(o) : o.plain; } catch (e) { return o.plain; } };
  const about = n => n === 1 ? 'בערך דקה' : n === 2 ? 'בערך שתי דקות' : 'בערך ' + n + ' דקות';
  function shareText(x, slot) {
    const g = view(x);
    if (!g) return '';
    const K = TYPES[g.type], url = link(g.code, slot), out = [];
    if (slot) {                                                       // for one reader: his own part and his own link
      const p = at0(g, slot);
      if (!p) return '';
      if (p.name) out.push('שלום ' + p.name + ',');
      out.push('זה החלק שלך ב' + (g.title ? 'קריאה המשותפת, ' + g.title : g.heading) + ':', '*' + p.title + '*', about(p.minutes) + '.', '', (url?'בסוף לוחצים ״קראתי״, וכולם רואים.':'בסוף כותבים כאן שקראתם.'), 'אפשר לעצור באמצע ולהמשיך אחר כך מאותו מקום.');
    } else if (g.complete) {
      out.push('*' + g.heading + '*', 'ברוך ה׳, סיימנו!', '', doneText(g), tone({ plain: 'תודה לכל מי שקרא.', short: 'תודה לכולם.', warm: 'תזכו למצוות, כל אחד ואחת מכם.', hasid: 'שנזכה לבשר בשורות טובות.' }));
    } else {
      out.push('*' + g.heading + '*');
      if (g.title && g.dedication) out.push(g.dedication);
      out.push(...intro(g), '');
      if (g.mode === 'fixed') out.push(...g.parts.filter(p => p.state !== 'done' && !p.after).map(p => (p.name ? p.name : 'חלק ' + num(p.slot)) + ' · ' + p.title), '');
      // no link in the message: say who reads what, and that is all
      if (!url) out.push(g.mode === 'fixed' ? 'כל אחד בוחר חלק, כותב כאן שלקח אותו, וקורא.' : 'כל אחד כותב כאן מה הוא קורא.');
      else out.push(...(g.mode === 'fixed' || g.split === 'week' || g.split === 'month' ? ['פותחים את הקישור, בוחרים את החלק וקוראים.'] : ['פותחים את הקישור ומקבלים ' + (K.one === 'פרק' ? 'פרק.' : 'חלק.')]), 'בסוף לוחצים ״קראתי״, וכולם רואים.');
      if (g.type === 'psalms' && g.split === 'unit' && g.mode==='open') out.push('ממהרים? אפשר להחליף לפרק קצר.');
      if (g.done || g.books) out.push('', progress(g));
      if (g.until) out.push('מסיימים עד ' + dateText(g.until) + '.');
    }
    if (url && !slot && !g.complete && !g.target && g.type==='psalms' && !cell(g.code).s.text) out.push('בסיום הספר ממשיכים באותו קישור לספר הבא.'); if (url) {if(app.config?.previewLAN)out.push('קישור בדיקה זמני ברשת הביתית בלבד.');out.push('', 'הסידור היומי שלי', url);}
    if (!slot && !g.complete) out.push('', 'בלי הרשמה ובלי פרסומות.');
    return out.join('\n');
  }
  const intro = g => {
    if (g.type === 'psalms') return [g.split === 'week' ? 'הספר מחולק לשבעת ימי השבוע. כל אחד בוחר יום.' : g.split === 'month' ? 'הספר מחולק לשלושים חלקים, כמו בימי החודש.' : g.mode === 'fixed' ? 'הספר מחולק ל־' + g.seats + ' קוראים.' :
      cell(g.code).s.text ? 'כל אחד קורא פרק, ויחד משלימים את כולם.' : 'כל אחד קורא פרק, ויחד מסיימים ספר שלם.'];
    if (g.mode === 'fixed') return [(g.type === 'mishna' ? 'הלימוד מחולק ל־' : 'הקריאה מחולקת ל־') + g.seats + ' קוראים.'];
    return [g.type === 'mishna' ? 'לומדים משניות יחד. כל אחד לוקח פרק.' : 'הקריאה מחולקת לחלקים קצרים. כל אחד לוקח חלק.'];
  };
  const progress = g => {
    const one = TYPES[g.type].one === 'פרק' && g.mode === 'open' && g.split !== 'week' && g.split !== 'month', sum = g.done + ' מתוך ' + g.total;
    return (g.books ? (g.books === 1 ? 'סבב אחד כבר הושלם. ' : g.books + ' סבבים כבר הושלמו. ') : '') + (g.done && g.done < g.total ? 'נקראו ' + sum + (one ? ' פרקים.' : ' חלקים.') : '');
  };
  const doneText = g => (g.type === 'psalms' && !cell(g.code).s.text ? (g.books === 1 ? 'הושלם ספר תהילים שלם.' : 'הושלמו ' + g.books + ' ספרי תהילים.') : g.books === 1 ? 'כל הקריאה הושלמה.' : 'הושלמו ' + g.books + ' סבבים.') + (g.readers > 1 ? ' קראו יחד ' + g.readers + ' קוראים.' : '');

  return {
    setup: o => { Object.assign(env, o); }, types: Object.keys(TYPES).map(id => ({ id, t: TYPES[id].t })), purposes: PURPOSES,
    create, preview, join, state: view, on, refresh, draw, claim, swap, finish: (x, slot, o) => finish(x, slot, '', o), finishAndNext, release, handover: release,
    stop, resume, at, undo, addReader, removeReader, setReaders, setName, nextRound, close, reopen, rename, remove, forget,
    everyone, ALL, mine, link: x => link(x), linkFor: link, parse, shareText, units: (x, slot) => { const g = view(x), p = at0(g, slot); return p ? unitsOf(textOf(cell(g.code).s), p.a, p.b) : []; },
    totals, books: async () => (await totals()).psalms || 0, pending: x => x ? queued(codeOf(x)).length : queue().length, flush: send, online: () => !!server() || shared(),
    mishnaBy, message: trouble, dateText
  };
}

app.groups = Object.assign(make(), { make, core: { api, LIFE, TYPES, countWords, hash, seal, unseal, clean, token, num, layout, textOf, balance, spread, unitsOf, nameOf, mishna, PSALMS, LETTERS } });
})(typeof globalThis !== 'undefined' ? globalThis : self);
