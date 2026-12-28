/* לחישה: שורה אחת קטנה שמופיעה מדי פעם על הציור שבראש מסך היום, ונעלמת.
   פעם זמן שמתקרב (עוד 14 דקות אפשר להניח תפילין), פעם הילולא של היום, פעם מה שמתקרב בלוח,
   פעם דבר אישי (רצף של ימים, יום שנה במשפחה), פעם פסוק או מאמר חז"ל, פעם מילה טובה, פעם טיפ.
   אקראי, לא בכל כניסה, ומה שכבר הופיע לא חוזר עד שנגמרים כולם (wsp).
   ללמדן (OR.mine.deep) מופיעים רק זמנים. הפסוקים והמאמרים מובאים כלשונם, עם המקור. */
(function(){
'use strict';
var St=OR.store,E=OR.esc,LIFE=24000,GAP=7*60000,cur=null;
/* לאן פותח כל פסוק ומאמר: המקום המדויק בספר. נבדק מול הטקסט */
var REF={"p1":"book/t26/1/2","p2":"book/t13/31/3","p3":"book/t5/14/1","p4":"book/psalms/145/18","p5":"book/psalms/55/23","p6":"book/psalms/118/6","p7":"book/psalms/23/4","p8":"book/psalms/27/14","p9":"book/psalms/126/5","p10":"book/psalms/121/5","p11":"book/psalms/121/4","p12":"book/psalms/94/14","p13":"book/psalms/37/3","p14":"book/psalms/16/8","p15":"book/t5/30/14","p16":"book/t6/1/9","p17":"book/t13/17/7","p18":"book/t12/54/10","p19":"book/t12/41/10","p20":"book/t28/24/16","p21":"book/t28/3/6","p22":"book/t28/12/25","p23":"book/psalms/145/9","p24":"book/psalms/145/16","p26":"book/psalms/118/24","p27":"book/psalms/100/2","p28":"book/psalms/73/28","p29":"book/t28/19/21","p30":"book/psalms/91/11","z1":"book/m39/3/14","z2":"book/m39/4/2","z3":"book/m39/2/16","z4":"book/m39/1/14","z5":"book/m39/4/1","z7":"book/b6/74/15","z8":"book/b1/64/22","z9":"book/b1/118/12","z10":"book/b9/39/10","z11":"book/b1/8/13","z12":"book/b1/66/21","z13":"book/b1/17/31","z14":"book/b23/177/14","z15":"book/b2/300/13","z16":"book/b26/3/9","z17":"book/b26/3/12","z21":"book/b4/5/5","z22":"book/m39/4/2","z23":"book/m39/1/15","z24":"book/m39/4/17","z25":"book/m39/2/1","z20":"book/sa1/1/4","z26":"book/rb6/5/2","b1":"book/moharan/310/1","b2":"book/moharan/364/24","b3":"book/moharan/398/1","b4":"book/moharan/334/15"};
function en(){return OR.engine}
function T(m,f){return OR.me().g==='f'?f:m}
function seen(){return St.get('wsp',{})||{}}
function mark(id){var o=Object.assign({},seen()),k=Object.keys(o);o[id]=Date.now();if(k.length>600)k.sort(function(a,b){return o[a]-o[b]}).slice(0,200).forEach(function(x){delete o[x]});St.set('wsp',o)}
function mins(x){x=Math.max(1,Math.round(x));return x===1?'דקה':x===2?'שתי דקות':x<60?x+' דקות':OR.dur(x)}
function days(x){return x===1?'מחר':x===2?'בעוד יומיים':'בעוד '+x+' ימים'}

/* פסוקים, כלשונם */
var PAS=[['p1','אהבתי אתכם, אמר ה׳.','מלאכי א׳, ב׳'],['p2','ואהבת עולם אהבתיך.','ירמיהו ל״א, ג׳'],['p3','בנים אתם לה׳ אלוהיכם.','דברים י״ד, א׳'],['p4','קרוב ה׳ לכל קוראיו, לכל אשר יקראוהו באמת.','תהילים קמ״ה, י״ח'],['p5','השלך על ה׳ יהבך, והוא יכלכלך.','תהילים נ״ה, כ״ג'],['p6','ה׳ לי, לא אירא.','תהילים קי״ח, ו׳'],['p7','גם כי אלך בגיא צלמוות לא אירא רע, כי אתה עמדי.','תהילים כ״ג, ד׳'],['p8','קווה אל ה׳, חזק ויאמץ ליבך, וקווה אל ה׳.','תהילים כ״ז, י״ד'],['p9','הזורעים בדמעה, ברינה יקצורו.','תהילים קכ״ו, ה׳'],['p10','ה׳ שומרך, ה׳ צילך על יד ימינך.','תהילים קכ״א, ה׳'],['p11','הנה לא ינום ולא יישן שומר ישראל.','תהילים קכ״א, ד׳'],['p12','כי לא ייטוש ה׳ עמו, ונחלתו לא יעזוב.','תהילים צ״ד, י״ד'],['p13','בטח בה׳ ועשה טוב.','תהילים ל״ז, ג׳'],['p14','שיוויתי ה׳ לנגדי תמיד.','תהילים ט״ז, ח׳'],['p15','כי קרוב אליך הדבר מאוד, בפיך ובלבבך לעשותו.','דברים ל׳, י״ד'],['p16','חזק ואמץ, אל תערוץ ואל תיחת, כי עמך ה׳ אלוהיך בכל אשר תלך.','יהושע א׳, ט׳'],['p17','ברוך הגבר אשר יבטח בה׳, והיה ה׳ מבטחו.','ירמיהו י״ז, ז׳'],['p18','כי ההרים ימושו והגבעות תמוטינה, וחסדי מאיתך לא ימוש.','ישעיהו נ״ד, י׳'],['p19','אל תירא, כי עמך אני.','ישעיהו מ״א, י׳'],['p20','כי שבע ייפול צדיק וקם.','משלי כ״ד, ט״ז'],['p21','בכל דרכיך דעהו, והוא יישר אורחותיך.','משלי ג׳, ו׳'],['p22','דאגה בלב איש ישחנה, ודבר טוב ישמחנה.','משלי י״ב, כ״ה'],['p23','טוב ה׳ לכול, ורחמיו על כל מעשיו.','תהילים קמ״ה, ט׳'],['p24','פותח את ידך, ומשביע לכל חי רצון.','תהילים קמ״ה, ט״ז'],['p26','זה היום עשה ה׳, נגילה ונשמחה בו.','תהילים קי״ח, כ״ד'],['p27','עבדו את ה׳ בשמחה.','תהילים ק׳, ב׳'],['p28','ואני, קרבת אלוהים לי טוב.','תהילים ע״ג, כ״ח'],['p29','רבות מחשבות בלב איש, ועצת ה׳ היא תקום.','משלי י״ט, כ״א'],['p30','כי מלאכיו יצווה לך, לשמורך בכל דרכיך.','תהילים צ״א, י״א']];
/* מאמרי חז"ל, כלשונם */
var CHZ=[['z1','חביבין ישראל שנקראו בנים למקום.','אבות ג׳, י״ד'],['z2','מצווה גוררת מצווה.','אבות ד׳, ב׳'],['z3','לא עליך המלאכה לגמור, ולא אתה בן חורין להיבטל ממנה.','אבות ב׳, ט״ז'],['z4','אם לא עכשיו, אימתי?','אבות א׳, י״ד'],['z5','איזהו עשיר? השמח בחלקו.','אבות ד׳, א׳'],['z7','הבא ליטהר, מסייעין אותו.','יומא ל״ח ע״ב'],['z8','הכול בידי שמיים, חוץ מיראת שמיים.','ברכות ל״ג ע״ב'],['z9','כל מה דעביד רחמנא, לטב עביד.','ברכות ס׳ ע״ב'],['z10','גם זו לטובה.','תענית כ״א ע״א'],['z11','אחד המרבה ואחד הממעיט, ובלבד שיכוון ליבו לשמיים.','ברכות ה׳ ע״ב'],['z12','במקום שבעלי תשובה עומדים, צדיקים גמורים אינם עומדים.','ברכות ל״ד ע״ב'],['z13','אפילו חרב חדה מונחת על צווארו של אדם, אל ימנע עצמו מן הרחמים.','ברכות י׳ ע״א'],['z14','כל ישראל יש להם חלק לעולם הבא.','סנהדרין צ׳ ע״א'],['z15','כל המרחם על הבריות, מרחמין עליו מן השמיים.','שבת קנ״א ע״ב'],['z16','מי שטרח בערב שבת, יאכל בשבת.','עבודה זרה ג׳ ע״א'],['z17','אין הקדוש ברוך הוא בא בטרוניא עם בריותיו.','עבודה זרה ג׳ ע״א'],['z20','טוב מעט תחנונים בכוונה מהרבות בלא כוונה.','שולחן ערוך, אורח חיים א׳, ד׳'],['z21','זריזין מקדימין למצוות.','פסחים ד׳ ע״א'],['z22','שכר מצווה, מצווה.','אבות ד׳, ב׳'],['z23','הווי מקבל את כל האדם בסבר פנים יפות.','אבות א׳, ט״ו'],['z24','יפה שעה אחת בתשובה ומעשים טובים בעולם הזה מכל חיי העולם הבא.','אבות ד׳, י״ז'],['z25','דע מה למעלה ממך: עין רואה ואוזן שומעת.','אבות ב׳, א׳'],['z26','פתחו לי פתח אחד של תשובה כחודה של מחט.','שיר השירים רבה ה׳, ב׳']];
/* ליקוטי מוהר"ן, כלשונו. לא למי שבחר נוסח אשכנז */
var BRS=[['b1','מצווה גדולה להיות בשמחה תמיד.','ליקוטי מוהר״ן תניינא, כ״ד'],['b2','אין שום ייאוש בעולם כלל.','ליקוטי מוהר״ן תניינא, ע״ח'],['b3','אם אתה מאמין שיכולים לקלקל, תאמין שיכולים לתקן.','ליקוטי מוהר״ן תניינא, קי״ב'],['b4','האדם צריך לעבור על גשר צר מאוד מאוד, והכלל והעיקר שלא יתפחד כלל.','ליקוטי מוהר״ן תניינא, מ״ח']];
/* מילה טובה, בקול של הסידור. בלי לייחס לאיש */
function love(){return [['l1',(OR.name()?OR.name()+', ':'')+'ה׳ אוהב אותך. '+T('תדע','תדעי')+'.'],['l2','גם היום הזה הוא מתנה.'],['l4','לא צריך הכול. צריך להתחיל.'],['l5','מה שעשית אתמול לא הולך לאיבוד.'],['l7','תפילה קצרה מכל הלב נשמעת.'],['l8','את התפילה שלך אף אחד לא יכול להתפלל במקומך.'],['l9','יהודי אף פעם לא לבד.'],['l10','גם דקה אחת של תורה היא תורה.'],['l11','ברכה אחת בכוונה, וזה כבר הרבה.'],['l12','טוב שבאת'+(OR.name()?', '+OR.name():'')+'.']]}
/* טיפים: מה שיש בסידור ואולי לא ראית */
var TIP=[['t1','אפשר להגדיל את האותיות בכל דף: הכפתור א+ למעלה.',''],['t2','כותבים "חזן" בחיפוש, והתפילה של עכשיו נפתחת כמו לשליח ציבור.','search'],['t3','מחשבון המעשר זוכר כמה כבר נתת.','maaser'],['t4','אפשר לחלק ספר תהילים בין כל המשפחה ולשלוח בוואטסאפ.','together'],['t5','ב"עץ שלי" רושמים את ימי השנה של המשפחה, והסידור מזכיר.','tree'],['t6','פרק שירה, איגרת הרמב״ן ועוד מחכים בלשונית "עוד".','extras'],['t7','בסוף כל פרק יש "קראתי". ברשימת הפרקים נשאר וי.',''],['t8','"כל המזכה את הרבים, אין חטא בא על ידו" (אבות ה׳, י״ח). אפשר לשתף את הסידור מלשונית "עוד".','extras']];

function fam(me){var f={};try{f=Object.assign({},OR.family(me.father),me.mother?OR.family(me.mother):{})}catch(e){}return f}
function has(k){try{return OR.did.has(k)}catch(e){return false}}
/* כמה ימי חול ברצף, עד אתמול, סומן הדבר */
function streak(k){var e=en(),iso=OR.did.iso(),c=0,i,d,x;for(i=1;i<60;i++){x=e.add(iso,-i);d=e.day(x);if(d.shabbat||d.yomtov)continue;if(St.get('did.'+x,{})[k])c++;else break}return c}

function cands(n,d,me,deep){
 var e=en(),z=n.z,m=n.min,f=me.g==='f',u=[],s=[],iso=n.iso,week=!d.shabbat&&!d.yomtov,x,i,q;
 var warm=function(a,b){return OR.say?OR.say({plain:a,short:a,warm:b,hasid:b}):a};
 /* --- זמנים שמתקרבים --- */
 if(week&&!f&&!d.chol&&!d.tisha&&!has('tefillin')&&(x=z.misheyakir-m)>0&&x<=30)u.push({id:'tef-'+iso,t:'עוד '+mins(x)+' אפשר להניח תפילין.'+(deep?'':' זריזין מקדימין למצוות.'+warm('',' יאללה, מתחילים את היום בקדושה, נסיך.')),to:St.get('wsp.tefg',0)?'':'guide/tefillin'});
 if(week&&!has('shacharit')&&(x=z.netz-m)>0&&x<=20)u.push({id:'netz-'+iso,t:'עוד '+mins(x)+' הזריחה. הזמן המובחר לתפילת העמידה.',to:'pray/shacharit'});
 if(week&&!f&&!has('shacharit')&&m>z.netz&&(x=z.shmaGRA-m)>0&&x<=40)u.push({id:'shma-'+iso,t:'קריאת שמע של הבוקר: נשארו '+mins(x)+'.'+(deep?'':' "גדול הקורא קריאת שמע בעונתה יותר מהעוסק בתורה".'),src:deep?'':'ברכות י׳ ע״ב',to:'pray/shacharit'});
 if(week&&!has('mincha')&&(x=z.shkia-m)>0&&x<=45&&!d.erev)u.push({id:'min-'+iso,t:'נשארו '+mins(x)+' למנחה.'+(deep?'':' "לעולם יהא אדם זהיר בתפילת המנחה".'),src:deep?'':'ברכות ו׳ ע״ב',to:'pray/mincha'});
 if(d.erev&&z.candles&&(x=z.candles-m)>0&&x<=150)u.push({id:'cand-'+iso,t:'עוד '+OR.dur(x)+' הדלקת נרות.'+(deep?'':' '+(e.day(e.add(iso,1)).shabbat?'שבת שלום':'חג שמח')+'.'),to:f?'pray/candles':''});
 if(deep)return {u:u,s:[]};
 /* --- הבוקר והלילה, במילה אחת --- */
 if(week&&m>=z.alot&&m<z.chatzot-60&&!has('shacharit')&&!has('wake')){var dn=Math.floor(Date.parse(iso)/864e5),A=['מתחילים את היום ב"מודה אני".','יום חדש. נטילת ידיים וברכות השחר.','בוקר טוב. קודם כול "מודה אני".','יום חדש, דף חדש.'],B=T(['יאללה, מתחילים את היום בקדושה, נסיך.','בוקר טוב, צדיק. "מודה אני", ויוצאים לדרך.','קמת? כבר הרווחת. עכשיו "מודה אני".','בוקר של אור. נטילת ידיים, ומתחילים.','יום חדש, דף חדש. מתחילים בתודה.'],['בוקר של ברכה. מתחילים את היום בקדושה, מלכה.','בוקר טוב, צדקת. "מודה אני", ויוצאים לדרך.','קמת? כבר הרווחת. עכשיו "מודה אני".','בוקר של אור. נטילת ידיים, ומתחילים.','יום חדש, דף חדש. מתחילים בתודה.']);
  s.push({id:'am-'+iso,w:1.2,t:warm(A[dn%A.length],B[dn%B.length]),to:'pray/morning'})}
 if(m>=z.tzet+90&&has('arvit')&&!has('bed'))s.push({id:'pm-'+iso,w:2,t:warm('לפני השינה: קריאת שמע שעל המיטה.',T('עוד יום עבר בשלום, תודה לה׳. קריאת שמע, ולישון כמו מלך.','עוד יום עבר בשלום, תודה לה׳. קריאת שמע, ולישון כמו מלכה.')),to:'pray/bed'});
 /* --- מה מתקרב בלוח. אחרי צאת הכוכבים היום העברי כבר התחלף, ולכן ״מחר״ נהיה ״הלילה״ --- */
 var night=m>=z.tzet,hd=night?e.day(e.add(iso,1),{walled:me.walled}):d,got=false;
 for(i=1;i<=9;i++){q=e.day(e.add(iso,i),{walled:me.walled});
  if(q.omer===1){s.push({id:'omer-'+q.iso,w:3,t:i===1?'הלילה מתחילים לספור את העומר.':'עוד '+(i-1===1?'יום אחד':i-1===2?'יומיים':(i-1)+' ימים')+' מתחילים לספור את העומר.',to:'pray/omer'})}
  if(got||(night&&i===1&&0))continue;
  x=(q.events||[]).filter(function(v){return !/^שבת מברכים/.test(v)&&(d.events||[]).indexOf(v)<0&&(hd.events||[]).indexOf(v)<0||(night&&i===1&&!/^שבת מברכים/.test(v)&&(d.events||[]).indexOf(v)<0)})[0];
  if(x){got=true;x=x.replace(/ · יום א׳$/,'');s.push({id:'ev-'+q.iso,w:3,t:(i===1?(night?'הלילה מתחיל: ':'מחר: '):i===2?'עוד יומיים: ':'עוד '+i+' ימים: ')+x+'.',to:'day/'+q.iso})}}
 /* --- הילולא: של היום (מהערב), ושל הימים הקרובים בבית שלי --- */
 var H=OR.sets.hilulot,P=OR.sets.people,F=fam(me);
 if(H&&!St.get('hil.off',false)){
  H.on(hd).filter(function(r){return r.sure!==false&&(!(r.c||[]).length||(r.c||[]).some(function(k){return F[k]}))}).slice(0,2).forEach(function(r){var p=P&&P.byId[r.p];s.push({id:'hil-'+r.p+'-'+hd.year,w:4,t:(night?'הלילה ומחר':'היום')+' ההילולא של '+(p?p.s||p.n:r.n)+'.',to:'person/'+r.p})});
  for(i=1;i<=3;i++){q=e.day(e.add(hd.iso,i));x=H.on(q).filter(function(r){return r.sure!==false&&(r.c||[]).some(function(k){return F[k]})})[0];if(x){var p2=P&&P.byId[x.p];s.push({id:'hil-'+x.p+'-'+q.year+'-'+i,w:2,t:(i===1?(night?'מחר בערב מתחילה':'הערב מתחילה'):i===2?'בעוד יומיים':'בעוד '+i+' ימים')+' ההילולא של '+(p2?p2.s||p2.n:x.n)+'.',to:'person/'+x.p});break}}}
 /* --- אישי: יום שנה במשפחה (רק במכשיר), רצף, תהילים --- */
 try{(OR.treeDays?OR.treeDays(d):[]).slice(0,1).forEach(function(y){s.push({id:'yz-'+y.to+'-'+iso,w:5,t:y.t+': '+String(y.s).split(' · ')[0]+'.',to:y.to})})}catch(er){}
 if(!f&&(x=streak('tefillin'))>=3)s.push({id:'stk-tef-'+x,w:3,t:x+' ימים ברצף הנחת תפילין. '+warm('יישר כוח.','חזק וברוך, צדיק.')});
 else if((x=Math.max(streak('shacharit'),streak('wake')))>=3)s.push({id:'stk-day-'+x,w:3,t:x+' ימים ברצף '+T('פתחת','פתחת')+' את הבוקר בתפילה. יישר כוח.'});
 try{var r=St.get('rc',{})||{},np=Object.keys(r).filter(function(k){return k.indexOf('ps/')===0}).length;if(np>=5&&np<150)s.push({id:'ps-'+Math.floor(np/10),w:2,t:'קראת כבר '+np+' מזמורי תהילים. נשארו '+(150-np)+' לספר שלם.',to:'psalms'})}catch(er){}
 /* --- פסוק, מאמר, מילה טובה, טיפ --- */
 var pool=function(a,w,src){a.forEach(function(v){s.push({id:v[0],w:w,ever:1,t:(src?'"'+v[1].replace(/\.$/,'')+'".':v[1]),src:src?v[2]:'',to:src?REF[v[0]]||'':v[2]||''})})};
 pool(PAS,1.2,1);pool(CHZ,1.2,1);if(me.rite!=='ash'||(OR.mine&&OR.mine.level()==='light'))pool(BRS,1.2,1);pool(love(),1.6,0);pool(TIP,.7,0);
 return {u:u,s:s}}

function choose(n,d){
 var me=OR.me(),deep=!!(OR.mine&&OR.mine.deep&&OR.mine.deep()),c=cands(n,d,me,deep),sn=seen(),now=Date.now(),last=+St.get('wsp.at',0)||0;
 var p=c.u.filter(function(x){return !sn[x.id]})[0];if(p)return p;
 if(now-last<GAP)return null;
 /* לא תמיד: בערך שלוש פעמים מתוך ארבע */
 if(Math.random()>.76){St.set('wsp.at',now-GAP/2);return null}
 var dated=c.s.filter(function(x){return !x.ever&&!sn[x.id]}),ever=c.s.filter(function(x){return x.ever}),fresh=ever.filter(function(x){return !sn[x.id]});
 if(ever.length&&!fresh.length){var o=Object.assign({},sn);ever.forEach(function(x){delete o[x.id]});St.set('wsp',o);fresh=ever}
 /* מה ששייך ליום הזה קודם ברוב הפעמים, אבל לא תמיד: לפעמים סתם מילה טובה */
 var l=dated.length&&Math.random()<.62?dated:fresh.length?fresh:dated;if(!l.length)return null;
 var sum=l.reduce(function(a,x){return a+(x.w||1)},0),r=Math.random()*sum,i;for(i=0;i<l.length;i++){r-=l[i].w||1;if(r<=0)return l[i]}return l[l.length-1]}

function html(x,age){var st=' style="animation-delay:-'+(age/1000).toFixed(1)+'s"',b='<span class="wt">'+E(x.t)+(x.src?'<small>'+E(x.src)+'</small>':'')+'</span>';
 return x.to?'<a href="#'+E(x.to)+'" class="wsp"'+st+'>'+b+OR.i('next',14)+'</a>':'<span class="wsp" role="status"'+st+'>'+b+'</span>'}
/* מה מוצג עכשיו בראש מסך היום. נקרא בכל ציור של המסך: לחישה חיה ממשיכה מאיפה שהייתה */
OR.whisper=function(n,d){
 try{var me=OR.me();if(!me.done||St.get('wsp.off',false))return '';var now=Date.now();
  if(cur&&now-cur.at<LIFE)return html(cur,now-cur.at);cur=null;
  var x=choose(n,d);if(!x)return '';mark(x.id);if(x.to==='guide/tefillin')St.set('wsp.tefg',1);St.set('wsp.at',now);cur={id:x.id,t:x.t,src:x.src||'',to:x.to||'',at:now};
  setTimeout(function(){var el=OR.$('.hero .wsp');if(el&&cur&&Date.now()-cur.at>=LIFE-200)el.remove()},LIFE+300);
  return html(cur,0)}catch(e){return ''}};
/* לבדיקות ולמסך ההגדרות */
OR.whisper.all=function(n,d){var me=OR.me();return cands(n,d,me,!!(OR.mine&&OR.mine.deep&&OR.mine.deep()))};
})();
