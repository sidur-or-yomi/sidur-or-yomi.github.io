/* קריאה: גודל, ניקוד, מקום, "עצרתי כאן", ושמות שנלחצים. משמש את כל מסכי הטקסט. */
(function(){
'use strict';
var ui=OR.ui,St=OR.store,E=OR.esc;
/* ---------- עיבוד טקסט ---------- */
var TEAM=/[\u0591-\u05AF\u05BD\u05C0\u05C4\u05C5]/g,NIK=/[\u0591-\u05BD\u05BF\u05C1\u05C2\u05C4\u05C5\u05C7]/g;
OR.bare=function(s){return String(s).replace(NIK,'')};
/* שם ה׳: ברירת המחדל ה׳, ומי שרוצה רואה כמו בסידור מודפס */
var M='[\\u0591-\\u05BD\\u05BF\\u05C1\\u05C2\\u05C4\\u05C5\\u05C7]*',YHVH=new RegExp('י'+M+'ה'+M+'ו'+M+'ה'+M,'g');
OR.txt=function(s,o){
 o=o||{};s=String(s==null?'':s);
 /* טעמי המקרא כבויים עד שמדליקים אותם ב״תצוגה״: כך הניקוד ברור */
 if(!(o.teamim&&St.get('teamim',false)))s=s.replace(TEAM,'').replace(/\s+([:׃])/g,'$1');
 if(St.get('nikud',true)===false)s=s.replace(NIK,'');
 if(St.get('shem','short')==='short')s=s.replace(YHVH,'ה׳');
 return E(s)
};
/* ---------- שמות שנלחצים פותחים את תולדות ----------
   ״רבי נתן״ הוא תנא במשנה, ומוהרנ״ת בסיפור של ברסלב. לכן מזהים לפי ההקשר: מי נזכר בטקסט, מאיזו קהילה ומאיזה דור.
   ctx: {self, p:[מזהים], c:[קהילות], e:[תקופות]}. כשאין ודאות, אין קישור. */
var rx=null,map=null,ERA='adam avot egypt judges kings prophets return zugot tannaim amoraim savoraim geonim rishonim acharonim recent'.split(' '),TIT=/^(?:רבי|רבנו|רבינו|רבן|רב|הרב|הרבי|הרבנית|מרן|ר׳|אבא|אמא|המגיד|הסבא|הגאון|מורנו)\s+/;
var key=function(x){return x.replace(/["”“]/g,'״').replace(/['’]/g,'׳').trim()};
/* שם פרטי עם תואר בלבד. כאלה יש רבים, וצריך סימן מההקשר */
var plain=OR.plainName=function(n){var t=n;while(TIT.test(t))t=t.replace(TIT,'');if(t===n||/[״]/.test(t))return false;var w=t.split(' ');if(w.length===1)return true;if(KNOWN[n]||w.length>3||!first()[w[0]]||!w.slice(1).every(function(x){return first()[x]||x==='הלוי'||x==='הכהן'}))return false;
 /* שם כפול הוא כללי רק כשיש עוד אדם ששמו נפתח כך: רבי שמחה בונם מפשיסחה, ורבי שמחה בונם סופר */
 if(dbl[n]==null){var ids={};OR.sets.people.list.forEach(function(p){[p.n,p.s].concat(p.aka||[]).forEach(function(x){x=key(x||'');if(x===n||x.indexOf(n+' ')===0)ids[p.id]=1})});dbl[n]=Object.keys(ids).length>1}return dbl[n]},dbl={},KNOWN={'רבי יוסף חיים':1,'רבי יהודה הלוי':1,'רבי צדוק הכהן':1,'רבי משה הלוי':1,'הרב עובדיה יוסף':1,'מרן הרב עובדיה יוסף':1};
/* שמות פרטיים, כפי שהם מופיעים אצל אנשי הסידור */
var FN=null;function first(){if(FN)return FN;var P=OR.sets.people;if(!P)return {};FN={};var c={};P.list.forEach(function(p){if(p.g==='f')return;var t=key(p.n||'');if(!TIT.test(t))return;while(TIT.test(t))t=t.replace(TIT,'');var w=t.split(' ');if(/^[א-ת]{2,}$/.test(w[0])&&!/^(בן|בר|אבן|די|דון)$/.test(w[0]))c[w[0]]=(c[w[0]]||0)+1});for(var k in c)if(c[k]>1)FN[k]=1;'בונם זלמן הירש לייב ליב בער מנדל זושא אייזיק ליפא שאלתיאל נחום'.split(' ').forEach(function(x){FN[x]=1});return FN}
/* כינויים שהם גם מילים רגילות או שם של ספר: ״בעל הנס״ הוא גם מי שקרה לו נס. נלחצים רק כשהאדם עצמו נמצא בסיפור */
var LOOSE={};'בעל הנס|כנסת הגדולה|המשנה למלך|בית יעקב|ברכת שלום|קול ששון|אוהל רחל|בן אחיה|בן גבר|בן עמי|בן אוני|בן דמא|בן בבי|בן ביבאי|בן אלעשה|אביר יעקב|מדרש פנחס|לקח טוב|אור זרוע|תרומת הדשן|תוספות רי״ד|נימוקי יוסף|שיבולי הלקט|בכור שור|הבכור שור|מי השילוח|שתילי זיתים|ערך השולחן|מעשה רוקח|גינת ורדים|פחד יצחק|נהר מצרים|מחנה יהודה|אמרי נועם|ודבר שלום|להבת דוד|תפארת יוסף|תפארת שמואל|אגודת אזוב|מנהגי ארץ|שירי זמרה|עבד אל ואחד|נשיא בגדאד|ראש משביר|איש מירון|איש האלוקים|עבד מלך|צפנת פענח|יצחק הלוי|חזן בית נשיא|עטרת ראשנו|יש״א ברכה|ישא ברכה|מאור הגולה|פסיקתא זוטרתא|אבי המתרגמים|הנערה הקטנה בבית נעמן|אם שמשון|בעל המנהגים|בעל ההשגות|הלב שמחה|הצדיק הירושלמי|השקדן של ירושלים|סבא דמשפטים|אדמון|רבי משה הלוי'.split('|').forEach(function(x){LOOSE[key(x)]=1});
/* צירופים שבהם אותן מילים מדברות על משהו אחר: מה שכתוב ממש לפני השם, ומה שאחריו */
var BEF={'החפץ חיים':/האיש $/,'הר״ן':/(?:שבחי|שיחות|חיי|ליקוטי) $/,'הראב״ד':/הקבלה (?:של )?$/},AFT={'בת שבע':/^ (?:עשרה|שנים|שנה)/};
function other(n,pre,post){n=key(n);if(BEF[n]&&BEF[n].test(pre)||AFT[n]&&AFT[n].test(post))return true;
 if(/^(?:אשת|אשתו של|בת|בתו של|בנו של|אבי|אם|אמו של|אחות) (?:רבי|רב|רבן)$/.test(n))return true;                       /* ״אשת רבי חנינא״ */
 if(/ נתן$/.test(n)&&/^ (?:לו|לה|להם|לי|לך|לנו|את|ל[א-ת]+)(?![א-ת])/.test(post))return true;   /* ״רבי נתן לו לחם״ */
 return false}
function build(){
 var P=OR.sets.people;if(!P||rx)return;map={};var a=[];
 P.list.forEach(function(p){[p.n,p.s].concat(p.aka||[]).forEach(function(x){if(!x)return;x=key(x);if(x.length<4||!/[ ״]/.test(x)&&!P.solo[x])return;if(!map[x]){map[x]=[];a.push(x)}if(map[x].indexOf(p)<0)map[x].push(p)})});
 a.sort(function(x,y){return y.length-x.length});
 rx=new RegExp('(^|[^א-ת״׳])((?:ו|ש|ול|של|וש|כש|מ|ל|ב|כ|וב)?)('+a.map(function(x){return x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}).join('|')+')(?![א-ת״׳])','g')
}
OR.whoIs=function(name,ctx){
 build();var l=map&&map[key(name)];if(!l)return null;ctx=ctx||{};var P=OR.sets.people,inp={},e={},unk=false,g=plain(name),best=null,bs=-99,sec=-99,k=key(name);
 /* ״רבי יוסי״ בדף של רבי יוסי בן קיסמא הוא רבי יוסי בן קיסמא: מי שנמצא בטקסט ושמו פותח כך קודם לכולם */
 if(g){var own=[ctx.self].concat(ctx.p||[]).filter(function(i,j,a){var q=i&&P.byId[i];return q&&a.indexOf(i)===j&&[q.n,q.s].concat(q.aka||[]).some(function(x){x=key(x||'');return x===k||x.indexOf(k+' ')===0})});if(own.length>1&&ctx.self&&own.indexOf(ctx.self)>=0)own=[ctx.self];if(own.length===1)return P.byId[own[0]];if(own.length>1)return null}
 (ctx.p||[]).forEach(function(i){var q=P.byId[i];inp[i]=1;if(q)e[ERA.indexOf(q.era)]=1;else unk=true});(ctx.e||[]).forEach(function(x){e[ERA.indexOf(x)]=1});if(LOOSE[k]){l=l.filter(function(p){return inp[p.id]||ctx.self===p.id||(p.c||[]).some(function(c){return k==='רבי משה הלוי'&&(ctx.c||[]).indexOf(c)>=0})});if(!l.length)return null}var es=Object.keys(e).map(Number);
 l.forEach(function(p){
  var s=g?0:40,i=ERA.indexOf(p.era),d=es.length?Math.min.apply(null,es.map(function(x){return Math.abs(x-i)})):null;
  if(inp[p.id])s+=100;if((p.r||[]).some(function(r){return inp[r[1]]}))s+=35;
  var same=(ctx.c||[]).length&&(p.c||[]).some(function(c){return ctx.c.indexOf(c)>=0});if(same)s+=i>=12?30:8;
  /* בדורות המאוחרים שם פרטי לבד לא מספיק. צריך שיהיה בטקסט, או קרוב למי שבטקסט */
  if(g&&i>=12&&!inp[p.id]&&!(p.r||[]).some(function(r){return inp[r[1]]})&&!(same&&!(ctx.p||[]).length&&l.length===1))s-=80;
  if(d!=null)s+=d===0?25:d===1?8:d>=3?-35:0;else if(g&&!inp[p.id])s-=20;
  if(unk&&!inp[p.id]&&g)s-=60;
  if(s>bs){sec=bs;bs=s;best=p}else if(s>sec)sec=s});
 return best&&bs>=(g?25:5)&&bs-sec>=(l.length>1?8:0)?best:null
};
/* ״רבי נחמן מהורודנקה״ אינו רבי נחמן מברסלב: המילה שאחרי השם מכריעה, וגם בהמשך אותו טקסט */
var QUAL=/^ (בן|בר|ב״ר|מ[א-ת״׳]{3,}|ה[א-ת]{3,})(?: ([א-ת״׳]+))?/,VERB=/^(השיב|השיבו|הסביר|הראה|הבין|הגיע|הסתכל|החליט|הביט|הוסיף|הניח|הזכיר|התחיל|המשיך|הלכו|הלכה|הרגיש|התפלל|הקשיב|הורה|הציע|הכניס|הוציא|הביא|הרים|הודה|היתה|הייתה|התיר|התירו|אסר|מלמד|מספר|משיב|מסביר|מביא|מדבר|מבקש|מפרש|מתחיל|מוסיף|מזכיר|מגלה|מראה|מצא|מצאו|מסר|מנסה|מקשה|מתרץ|מיד|מתוך|מאוד|מעולם|מכל|מאותו|מהם|מאז|מול|ממש|מתפלל)$/;
function foreign(rest,p){var w2=/^ ([א-ת]{2,})(?![א-ת״׳])/.exec(rest);if(w2&&first()[w2[1]]&&!/^(נתן|אשר|דן|שאול|חיים)$/.test(w2[1])&&![p.n,p.s].concat(p.aka||[]).some(function(x){return key(x||'').indexOf(' '+w2[1])>=0}))return true;var m=QUAL.exec(rest);if(!m||VERB.test(m[1]))return false;var q=(m[1]==='בן'||m[1]==='בר'||m[1]==='ב״ר')?m[1]+' '+(m[2]||''):m[1];return ![p.n,p.s].concat(p.aka||[]).some(function(x){return key(x||'').indexOf(q)>=0})}
OR.nameScan=function(text,ctx){build();ctx=Object.assign({},typeof ctx==='string'?{self:ctx}:ctx||{});ctx.no={};if(!rx)return ctx;text.replace(rx,function(all,a,b,n,at){if(!plain(n))return all;var p=OR.whoIs(n,ctx);if(p&&foreign(text.slice(at+all.length,at+all.length+40),p))ctx.no[n]=1;return all});return ctx};
OR.linkNames=function(html,ctx){
 build();if(!rx)return html;if(!ctx||typeof ctx==='string'||!ctx.no)ctx=OR.nameScan(html.replace(/<[^>]+>/g,''),ctx);var seen=ctx.seen||{};if(ctx.self)seen[ctx.self]=1;
 return html.replace(/<a [\s\S]*?<\/a>|<[^>]+>|[^<]+/g,function(part){if(part.charAt(0)==='<')return part;
  return part.replace(rx,function(all,a,b,n,at){if(ctx.no[n]||other(n,part.slice(Math.max(0,at-24),at)+a+b,part.slice(at+all.length,at+all.length+24)))return all;var p=OR.whoIs(n,ctx);if(!p||seen[p.id]||plain(n)&&foreign(part.slice(at+all.length,at+all.length+40),p))return all;seen[p.id]=1;return a+b+'<a class="nm" href="#person/'+p.id+'" data-do="peek:'+p.id+'">'+n+'</a>'})})
};
/* הקשר מתוך מקורות: גמרא ומשנה הן תנאים ואמוראים, וכן הלאה */
OR.erasOf=function(src){var e={};(src||[]).forEach(function(x){var p=String(x&&x[1]||'').split('/');if(p[0]!=='book')return;var b=p[1];if(/^(b\d|y\d|rb\d|tosef|minor|avotn|mekh|sif|tan|pes|yal|einya)/.test(b)){e.tannaim=e.amoraim=1}else if(/^m\d/.test(b))e.zugot=e.tannaim=1;else if(/^(t\d|psalms)/.test(b)){}else if(/^(cm|rash|tos|ramban|mt|ibn|sforno|ralbag|chinuch|tur)/.test(b))e.rishonim=1;else e.acharonim=1});return Object.keys(e)};
/* הצצה: כרטיס קטן בלי לצאת מהמקום */
OR.act.peek=function(id){OR.need('people').then(function(P){var p=P.byId[id];if(!p)return OR.go('person/'+id);
 var kin=(p.r||[]).slice(0,5).map(function(r){return P.byId[r[1]]?ui.chip({act:'peek:'+r[1],t:r[0]+' '+(P.byId[r[1]].s||r[2]||'')}):''}).join('');
 OR.sheet(p.s||p.n,'<div style="display:flex;gap:14px;align-items:center">'+OR.seal(p,{size:92})+'<div><b style="font:700 18px/1.25 var(--hd)">'+E(p.n)+'</b><p style="color:var(--ink2)">'+E([OR.art.ERA_NAMES[p.era],OR.years?OR.years(p,true):''].filter(Boolean).join(' · '))+'</p>'+(p.h?'<p style="color:var(--spark);font-weight:650">הילולא '+OR.gem(p.h.d)+' ב'+E(p.h.m)+'</p>':'')+'</div></div><p style="margin:14px 0;font-size:17px;line-height:1.6">'+E(p.lead||'')+'</p>'+(kin?'<div class="chips" style="margin-bottom:16px">'+kin+'</div>':'')+ui.a('person/'+id,'לכל תולדותיו'.replace('תולדותיו',p.g==='f'?'תולדותיה':'תולדותיו'),'btn'))})};
/* ---------- הגדרות קריאה ---------- */
/* כמה גובה תופסים למעלה הסרגל, ובטלפון גם סימני הדרך שמתחתיו */
function headH(){var b=OR.$('#app .bar'),w=OR.$('#app .way');return (b?b.offsetHeight:0)+(w&&getComputedStyle(w).position==='sticky'?w.offsetHeight:0)}
/* שינוי שמזיז את השורות: השורה שקוראים עכשיו נשארת מול העיניים */
function keep(fn){
 var h=headH(),l=document.querySelectorAll('#app .l,#app .prose p'),e=null,r,i;
 if(scrollY>20)for(i=0;i<l.length;i++){r=l[i].getBoundingClientRect();if(r.height&&r.bottom>h+8){e=l[i];break}}
 var part=e&&r.top<h?(h-r.top)/r.height:0,gap=e&&r.top>=h?r.top-h:0,R=document.documentElement;R.style.overflowAnchor='none';fn();
 if(e){h=headH();r=e.getBoundingClientRect();scrollTo(0,scrollY+r.top+part*r.height-gap-h)}
 /* הדפדפן מתקן את הגלילה גם בעצמו. בלי זה התיקון היה נעשה פעמיים */
 setTimeout(function(){R.style.overflowAnchor=''},300)
}
var FMIN=16,FMAX=46,sheetRe=null;
/* א+ וא− שבסרגל: משנים מיד, בלי לפתוח כלום. נשמר לכל הסידור */
OR.act.fs=function(v){var a=St.get('font',24),b=Math.max(FMIN,Math.min(FMAX,a+ +v));if(a===b){OR.toast(+v>0?'זה הגודל הכי גדול':'זה הגודל הכי קטן');return}keep(function(){St.set('font',b);OR.theme()});if(sheetRe)sheetRe()};
OR.act.face=function(v){keep(function(){St.set('face',v);OR.theme()});if(sheetRe)sheetRe()};
OR.act.themeset=function(v){OR.act.theme(v);if(sheetRe)sheetRe()};
OR.act.markhere=function(){OR.act.stophere();OR.closeSheet()};
var AP='<span class="fa">א<i>+</i></span>',AM='<span class="fa s">א<i>−</i></span>';
OR.act.textsize=function(){
 var changed=false;
 function sw(k,t,s,v){return '<label class="sw"><span><b>'+t+'</b><small>'+s+'</small></span><input type="checkbox" data-set="'+k+'"'+(v?' checked':'')+'></label>'}
 function body(){return '<div class="rdset"><h3>גודל האותיות</h3><div class="fsz">'+ui.b('fs:2',AP,'','להגדיל את האותיות')+'<span class="txt" style="padding:0;font-size:'+St.get('font',24)+'px">'+OR.txt('בָּרָ֣א',{teamim:true})+'</span>'+ui.b('fs:-2',AM,'','להקטין את האותיות')+'</div>'+
  (on?ui.b('markhere',OR.i('bookmark',20)+'<span><b>עצרתי כאן</b><small>שמים סימנייה, ובפעם הבאה נפתח באותו מקום</small></span>','rdmk'):'')+
  sw('nikud','ניקוד','הנקודות והקווים שמתחת לאותיות',St.get('nikud',true))+
  sw('teamim','טעמי המקרא','סימני הניגון שמעל האותיות ומתחתן, בתנ״ך ובתהילים. בלעדיהם קל יותר לקרוא',St.get('teamim',false))+
  sw('shem','שם ה׳ מלא','כמו בסידור מודפס. כשזה כבוי כתוב ה׳',St.get('shem','short')==='full')+
  sw('marks','סימני השתחוויה והפסק','מתי כורעים, פוסעים ומפסיקים רגע בין המילים',St.get('marks',true))+
  sw('wake','המסך נשאר דולק','המכשיר לא נכבה באמצע הקריאה',St.get('wake',true))+
  '<h3>צורת האותיות</h3>'+ui.seg('face',[['frank','כמו בסידור'],['ezra','כמו בתנ״ך']],St.get('face','frank'))+
  '<h3>צבע הרקע</h3>'+OR.papers()+'</div>'}
 sheetRe=function(){OR.$('#sheet .sb').innerHTML=body()};
 OR.sheet('תצוגה',body(),{after:function(){OR.$('#sheet').onchange=function(e){var k=e.target.dataset.set;if(!k)return;St.set(k,k==='shem'?(e.target.checked?'full':'short'):e.target.checked);if(k==='wake'){if(on)OR.awake(e.target.checked)}else changed=true;sheetRe()}},
  close:function(){sheetRe=null;OR.$('#sheet').onchange=null;if(changed)OR.render(true)}})
};
/* ---------- המקום שלי ----------
   כל שורה: <p class="l" data-l="מזהה">. המקום נשמר לבד, ובנגיעה בסימנייה נשמר בדיוק כאן. */
var on=null;
OR.read={
 /* size: גודל ותצוגה בלבד, למסך בלי סימנייה. tools: גם סימנייה. הסימנייה נראית רק כשהמסך זוכר מקום ויש לה מקום בסרגל, ותמיד בתוך ״תצוגה״ */
 size:function(){return '<span class="fss" role="group" aria-label="גודל האותיות">'+ui.b('fs:2',AP,'','להגדיל את האותיות')+ui.b('fs:-2',AM,'','להקטין את האותיות')+'</span>'+ui.b('textsize','תצוגה','dsp','תצוגה: ניקוד, טעמים, צבע הדף')},
 tools:function(){return ui.b('stophere',OR.i('bookmark',21),'ib bm','עצרתי כאן')+OR.read.size()},
 head:headH,
 /* o.key לשמירת מקום, o.hours כמה זמן לזכור, o.onstop(line) לקריאה משותפת, o.done() כשהגיעו לסוף */
 attach:function(root,o){
  o=o||{};var ls=[].slice.call(root.querySelectorAll('.l')),pr=OR.$('.prog i',root),pl=OR.store.get('place',{}),me=o.key&&pl[o.key];
  on={root:root,o:o,ls:ls,at:null};
  document.documentElement.classList.add('rdon');if(St.get('wake',true))OR.awake(true);
  function top(){var i,r,h=headH()+40;for(i=0;i<ls.length;i++){r=ls[i].getBoundingClientRect();if(r.bottom>h)return ls[i]}return ls[ls.length-1]}
  on.top=top;var tm=0;
  on.scroll=function(){if(tm)return;tm=requestAnimationFrame(function(){tm=0;if(!on)return;var h=document.documentElement.scrollHeight-innerHeight,p=h>0?Math.min(1,scrollY/h):1;if(pr)pr.style.width=(p*100).toFixed(1)+'%';var t=top();if(t&&t!==on.at){on.at=t;if(o.online)o.online(t.dataset.l,t)}if(p>.985&&o.done&&!on.fin){on.fin=true;o.done()}})};
  addEventListener('scroll',on.scroll,{passive:true});on.scroll();
  if(me&&me.l&&(!o.hours||Date.now()-me.at<o.hours*36e5)&&!o.fresh){var t=root.querySelector('.l[data-l="'+me.l+'"]');
   if(t&&t!==ls[0]){if(me.m)t.classList.add('mark');var go=function(){t.scrollIntoView({block:'center'});t.classList.add('here');setTimeout(function(){t.classList.remove('here')},2600)};
    if(me.m||o.resume)setTimeout(go,60);else OR.toast('להמשיך מאיפה שעצרת?',['להמשיך','resume']);OR.act.resume=function(){OR.$('#toast').className='';go()}}}
 },
 save:function(mark){if(!on||!on.o.key)return;var t=mark||on.at||on.top();if(!t)return;var pl=Object.assign({},OR.store.get('place',{})),h=document.documentElement.scrollHeight-innerHeight;
  var end=on.o.prose&&on.ls.filter(function(x){return x.offsetParent}).pop();
  if(!mark&&(scrollY<160||h-scrollY<60||(end&&end.getBoundingClientRect().bottom<innerHeight*.6))){if(!(pl[on.o.key]||{}).m)delete pl[on.o.key]}else if(mark||!(pl[on.o.key]||{}).m)pl[on.o.key]={l:t.dataset.l,at:Date.now(),t:on.o.title||'',p:OR.path(),m:mark?1:0};
  var k=Object.keys(pl);if(k.length>60)k.sort(function(a,b){return pl[a].at-pl[b].at}).slice(0,k.length-60).forEach(function(x){delete pl[x]});OR.store.set('place',pl)},
 detach:function(){if(!on)return;OR.read.save();removeEventListener('scroll',on.scroll);OR.awake(false);document.documentElement.classList.remove('rdon');on=null},
 /* סיפורים ודפי צדיקים: הפסקאות הן המקומות, והסידור זוכר איפה עצרו */
 prose:function(root,key,title){[].forEach.call(root.querySelectorAll('.prose p'),function(p,i){p.classList.add('l');p.setAttribute('data-l','p'+i)});
  var m=(OR.store.get('place',{})[key]||{}).l,t=m&&root.querySelector('.l[data-l="'+m+'"]'),h=t&&t.closest('[hidden]');if(h){h.hidden=false;var b=root.querySelector('[data-do^="biomore"]');if(b)b.remove()}
  OR.read.attach(root,{key:key,title:title,prose:true})},
 bar:'<div class="prog" aria-hidden="true"><i></i></div>'
};
OR.act.stophere=function(){if(!on)return;var t=on.top();if(!t)return;var was=t.classList.contains('mark');[].forEach.call(on.root.querySelectorAll('.mark'),function(x){x.classList.remove('mark')});
 if(was){var pl=Object.assign({},OR.store.get('place',{}));delete pl[on.o.key];OR.store.set('place',pl);OR.toast('הסימנייה הוסרה')}else{t.classList.add('mark');OR.read.save(t);OR.toast('סימנו את המקום. בפעם הבאה נפתח כאן')}
 if(on.o.onstop)on.o.onstop(was?null:t.dataset.l)};
document.addEventListener('visibilitychange',function(){if(document.hidden&&on)OR.read.save()});
/* ---------- המשך החוט ----------
   a: [{role,t,s,to}] לפי סדר השיעור */
var ROLE={mikra:'מקרא',shela:'שאלה',pshat:'פשט',remez:'רמז',drash:'דרש',sod:'סוד',chazal:'חז״ל',maase:'מעשה',halacha:'הלכה',tefila:'תפילה',luach:'בלוח',bayit:'הביתה',person:'מי זה',more:'ועוד'};OR.ROLE=ROLE;
OR.threadBox=function(a,t){a=(a||[]).filter(Boolean);if(!a.length)return '';return '<section class="thread"><h2>'+E(t||'זה לא נגמר כאן')+'</h2><div class="rows">'+a.slice(0,8).map(function(x){return ui.a(x.to,'<span class="role">'+(ROLE[x.role]||x.role||'')+'</span><span class="rt"><b>'+E(x.t)+'</b>'+(x.s?'<small>'+E(x.s)+'</small>':'')+'</span>'+OR.i('next',16,'go'),'row')}).join('')+'</div></section>'};
/* הקשרים מהמקורות: לכל שורה סיבה. סדר השורות כמו בשיעור: מקרא, חז״ל, הלכה, מעשה, מי זה */
OR.bookRole=function(id){return /^(t\d+|psalms)$/.test(id)?'mikra':/^(zohar|tikun|zh)/.test(id)?'sod':/^(m\d|b\d|y\d|rb|tosef|minor|avot|mech|sifr|tan|yalk|pes|pirk|md|tt)/.test(id)?'chazal':/^(sa\d|mb|rm|tur|shulchan|kitzur|bih|benish|arukh|ah)/.test(id)?'halacha':'more'};
OR.prep.links=function(o){Related.init(o);return Related};
var RANK={mikra:0,chazal:1,halacha:2,sod:3,maase:4,person:5,tefila:6,luach:7,more:8};
OR.related=function(id,n){return OR.need('links').then(function(R){return R.of(id,n||8,OR.me().rite).map(function(x){return {role:x.type==='book'?OR.bookRole(x.path.split('/')[1]):{person:'person',story:'maase',prayer:'tefila',day:'luach'}[x.type]||'more',t:x.title,s:x.why,to:x.path}})}).catch(function(){return []})};
OR.threadOf=function(id,first,o){o=o||{};return OR.related(id,o.n||9).then(function(r){var seen={},out=[];(first||[]).filter(Boolean).forEach(function(x){seen[x.to]=1;out.push(x)});(o.skip||[]).forEach(function(x){seen[x]=1});
 /* לא יותר משניים מאותו סוג, כל עוד יש סוג אחר שמחכה */
 var by={},max=o.max||6;[2,9].forEach(function(cap){r.forEach(function(x){if(!seen[x.to]&&out.length<max&&(by[x.role]||0)<cap){seen[x.to]=1;by[x.role]=(by[x.role]||0)+1;out.push(x)}})});out.sort(function(a,b){return (a.last||0)-(b.last||0)||(RANK[a.role]||0)-(RANK[b.role]||0)});return OR.threadBox(out,o.t)})};
})();
