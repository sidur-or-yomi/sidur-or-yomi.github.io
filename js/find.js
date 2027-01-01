/* אינדקס הטקסטים של החיפוש: נושאים, קטעי תפילה, מילים בתנ״ך. הממשק: OR.find
   הקבצים app/data/find-*.js נבנים ב-tools/build-find.cjs, שמשתמש בקריאת המילים שכאן. */
(function(){'use strict';
var F=OR.find={},_=F._={};
/* ---------- קריאת מילה מנוקדת ---------- */
var FIN={'ם':'מ','ן':'נ','ץ':'צ','ף':'פ','ך':'כ'},GUT=/[אהחער]/;
var plain=_.plain=function(s){return String(s==null?'':s).replace(/[\u0591-\u05BD\u05BF-\u05C5\u05C7\u034F]/g,'')};
var nf=_.nf=function(s){return plain(s).replace(/[^א-ת]/g,'').replace(/[םןץףך]/g,function(c){return FIN[c]})};
/* הניקוד בלי הטעמים */
_.clean=function(s){return String(s).replace(/[\u0591-\u05AF\u05BD\u05BF\u05C0\u05C3-\u05C6\u034F]/g,'')};
/* אותיות: c אות, v תנועות (כמו שהן), d דגש, m אם קריאה */
function parse(w){
 var L=[],i,x,o;w=String(w);
 for(i=0;i<w.length;i++){x=w[i];if(/[א-ת]/.test(x))L.push(o={c:x,v:'',d:0,s:'',r:x});else if(o){if(/[\u05B0-\u05BC\u05C1\u05C2\u05C7]/.test(x)&&x!=='\u05BD')o.r+=x;if(x==='\u05BC')o.d=1;else if(x==='\u05C1'||x==='\u05C2')o.s=x;else if(/[\u05B0-\u05BB\u05C7]/.test(x))o.v+=x}}
 for(i=0;i<L.length;i++){o=L[i];var p=L[i-1];
  /* ירושלם: פתח וחיריק באות אחת הם יו״ד שאינה כתובה */
  if(o.v.length>1&&/[\u05B7\u05B8]/.test(o.v)&&/\u05B4/.test(o.v)){o.v=o.v.replace('\u05B4','');L.splice(i+1,0,{c:'י',v:'\u05B4',d:0,s:'',x:1,r:''})}
  else if(o.v.length>1&&/[\u05B7\u05B8]/.test(o.v)&&/\u05B0/.test(o.v)){o.v=o.v.replace('\u05B0','');L.splice(i+1,0,{c:'י',v:'\u05B0',d:0,s:'',x:1,r:''})}
  if(o.v.length>1)o.v=o.v[0];
  if(!p||p.m&&!p.v&&o.c!=='י')continue;
  if(o.c==='ו'&&!p.v&&!p.m&&o.v==='\u05B9'){o.m=1;p.v='\u05B9';o.v=''}
  else if(o.c==='ו'&&!p.v&&!p.m&&o.d&&!o.v){o.m=1;p.v='\u05BB'}
  else if(o.c==='י'&&!o.v&&!o.d&&/[\u05B4\u05B5\u05B6]/.test(p.v))o.m=1}
 return L}
_.parse=parse;
var CL={'\u05B1':'','\u05B2':'','\u05B3':'','\u05B0':'','\u05B4':'i','\u05B5':'e','\u05B6':'e','\u05B7':'a','\u05B8':'a','\u05B9':'o','\u05BA':'o','\u05BB':'u','\u05C7':'o'};
/* מפתח הקריאה: אותה מילה בכתיב חסר ומלא, בנסמך ובהפסק, מקבלת מפתח אחד. מילה אחרת באותן אותיות מקבלת מפתח אחר */
function key(L,pause){
 var l=L.filter(function(o){return !o.m}),n=l.length,s=l.map(function(o){return FIN[o.c]||o.c}).join('');
 if(s==='יהוה')return s;
 var v=l.map(function(o){return CL[o.v]||''}),raw=l.map(function(o){return o.v}),full=v.filter(Boolean).length,i;
 if(n>2&&l[n-1].c!=='ה'&&!v[n-1]&&raw[n-2]==='\u05B6'&&v[n-3]==='a')v[n-3]='e',raw[n-3]='';                /* אָרֶץ, אֶרֶץ */
 if(n===3&&pause&&raw[0]==='\u05B8'&&raw[1]==='\u05B7'&&/[חע]/.test(l[2].c))v[0]='e',raw[0]=''; /* פָּסַח בהפסק */
 var drop=-1;if(n>2&&l[n-2].c==='י'&&v[n-2]==='i'&&v[n-3]==='a'&&!v[n-1]){v[n-3]='e';raw[n-3]='';drop=n-2;full--}      /* בַּיִת, בֵּית */
 if(n>2&&/[חע]/.test(l[n-1].c)&&raw[n-1]==='\u05B7'){v[n-1]='';full--;if(v[n-2]==='e')v[n-2]='a'}                                  /* מִזְבֵּחַ, מִזְבַּח */
 if(raw[0]==='\u05B8'&&full>1&&(v[1]||/[\u05B1-\u05B3]/.test(raw[1])))v[0]='';                                                             /* שָׁלוֹם, שְׁלוֹם */
 var o='';for(i=0;i<n;i++){if(i===drop)continue;var c=FIN[l[i].c]||l[i].c;o+=c+(l[i].s==='\u05C2'?'*':'')+(i&&l[i].d&&CL[(l[i-1]||{}).v]?'.':'')+v[i]}
 return o}
_.key=key;
/* האם האות הראשונה יכולה להיות תחילית, לפי הניקוד שלה ושל האות שאחריה */
function pre(L){
 var a=L[0],b=L[1],c=a.c,v=a.v;if(!b||L.length<3)return false;
 var bare=!b.v&&!(b.m&&b.c==='י'&&v!=='\u05B4'),shva=b.v==='\u05B0',hat=/[\u05B1-\u05B3]/.test(b.v),g=GUT.test(b.c);
 if(c==='ו')return b.c!=='ו'&&(a.d&&!v||/[\u05B0\u05B4\u05B6\u05B7\u05B8]/.test(v)||v==='\u05B5'&&b.c==='א'&&bare);
 if(c==='ה')return v==='\u05B7'&&(b.d||/[החע]/.test(b.c)||shva)||v==='\u05B8'&&g||v==='\u05B6'&&/[החע]/.test(b.c)||v==='\u05B2'&&!b.d;
 if(c==='ב'||c==='כ'||c==='ל')return v==='\u05B0'||v==='\u05B4'&&(shva&&!(b.d&&/[^בגדכפת]/.test(b.c))||b.c==='י'&&bare)||v==='\u05B7'&&(b.d||/[החע]/.test(b.c)||shva||b.c==='א'&&bare||b.v==='\u05B2'||b.c==='י'&&bare)||v==='\u05B8'&&(g||c==='ל'&&!bare&&!shva)||v==='\u05B6'&&(b.v==='\u05B1'||/[חה]/.test(b.c)&&!shva&&b.v!=='\u05B6')||v==='\u05B5'&&b.c==='א'&&bare||/[\u05C7\u05B8]/.test(v)&&/[\u05B3]/.test(b.v);
 if(c==='מ')return v==='\u05B4'&&(b.d||b.c==='י'&&bare||/[חה]/.test(b.c)||shva&&/[קסנטלמיוצש]/.test(b.c))||v==='\u05B5'&&GUT.test(b.c);
 if(c==='ש')return a.s!=='\u05C2'&&(v==='\u05B6'&&(b.d||g||shva)||v==='\u05B7'&&b.d);
 return false}
/* כל הדרכים לחתוך תחיליות: [המילה כולה, בלי אות אחת, ...] */
_.cuts=function(w,pause){
 var L=parse(w),out=[],n=0;function add(l,p){out.push({k:key(l,pause),s:l.filter(function(o){return !o.x}).map(function(o){return o.c}).join(''),pre:p,pt:l.map(function(o){return o.r}).join('')})}
 add(L,'');var p='';while(n<4&&L.length>2&&pre(L)){p+=L[0].c;var y=L[1];L=L.slice(1);if(y.m&&y.c==='י'&&L.length>3){L[0]={c:'י',v:'',d:0,s:'',r:'י'}}else if(y.m)break;add(L,p);n++}
 return out};
/* ה״א המגמה: ירושלימה, מצרימה, הביתה. הטעם נמצא לפני ההברה האחרונה, ולא עליה (טובָה היא מילה אחרת). מחזיר את המילה שבלעדיה */
_.dirs=function(w){
 w=String(w);if(!/\u05B8[\u0591-\u05AF\u05BD\u05BF]*ה[\u0591-\u05AF\u05BD]*$/.test(w))return [];
 var g=w.match(/[א-ת][^א-ת]*/g)||[],n=g.length;if(n<4)return [];
 /* טעם מפורש על ההברה האחרונה: זו לא ה״א המגמה. טעם שמקומו תמיד בתחילת המילה או בסופה אינו מעיד */
 if(/[\u0591\u0593-\u0598\u059B-\u059F\u05A1-\u05A8\u05AA-\u05AC]/.test(g[n-2]))return [];
 var L=parse(w),out=[],p='',c=0;L.pop();
 function add(l){l=l.map(function(o){return {c:o.c,v:o.v,d:o.d,m:o.m,s:o.s,r:o.r}});var e=l[l.length-1],b=l[l.length-2],x=l.filter(function(o){return !o.m});e.v=/[חע]/.test(e.c)?'\u05B7':'';
  if(b&&b.c==='י'&&b.v==='\u05B0'&&!b.m)b.v='\u05B4';
  var s=l.filter(function(o){return !o.x}).map(function(o){return o.c}).join(''),pt=l.map(function(o){return o.r}).join('');out.push({k:key(l),s:s,pre:p,pt:pt,dir:1});
  if(x.length===3&&/^[\u05B0-\u05B3]?$/.test(x[1].v)){x[1].v='\u05B6';x[2].d=0;x[1].d=0;if(x[0].v!=='\u05B9')x[0].v='\u05B6';out.push({k:key(l),s:s,pre:p,pt:pt,dir:1})}}
 add(L);while(c<3&&L.length>3&&pre(L)){p+=L[0].c;var y=L[1];L=L.slice(1);if(y.m&&y.c==='י')L[0]={c:'י',v:'',d:0,s:'',r:'י'};else if(y.m)break;add(L);c++}
 return out};
_.skel=function(s){s=nf(s);return s.charAt(0)+s.slice(1).replace(/[וי]/g,'')};
_.shard=function(s){return ('0'+('אבגדהוזחטיכלמנסעפצקרשת'.indexOf(nf(s).charAt(0))+1)).slice(-2)};

/* ---------- באיזה יום אומרים ----------
   [מפתח, איך אומרים את זה, בדיקה על היום של הלוח]. הכלי בוחר לכל קטע את הכלל שמתאים לימים שבהם המנוע באמת מציג אותו */
var hol=function(d){return d.shabbat||d.yomtov},wd=function(d){return !hol(d)};
var PR=_.PREDS=[
 ['all','',function(){return true}],['wd','בימות החול',wd],
 ['tach','בימים שאומרים תחנון',function(d,k,E){return wd(d)&&!!E.tachanun&&(k==='shacharit'||k==='mincha')&&!!E.tachanun(d,k)}],
 ['sh','בשבת',function(d){return d.shabbat}],['sho','בשבת שאינה יום טוב',function(d){return d.shabbat&&!d.yomtov&&!d.chol}],
 ['yt','ביום טוב',function(d){return !!d.yomtov}],['hol','בשבת וביום טוב',hol],
 ['mt','בשני ובחמישי',function(d){return wd(d)&&(d.weekday===1||d.weekday===4)}],['mtt','בשני ובחמישי',function(d,k,E){return wd(d)&&(d.weekday===1||d.weekday===4)&&!!E.tachanun&&!!E.tachanun(d,'shacharit')}],
 ['rosh','בראש חודש',function(d){return d.rosh}],['chol','בחול המועד',function(d){return d.chol}],['yaale','בראש חודש ובמועד',function(d){return d.yaale}],['yaw','בראש חודש ובחול המועד',function(d){return d.yaale&&wd(d)}],
 ['ch','בחנוכה',function(d){return !!d.chanukah}],['pu','בפורים',function(d){return !!d.purim}],['meg','בפורים',function(d){return !!d.megillah}],['nis','בחנוכה ובפורים',function(d){return !!(d.chanukah||d.purim)}],
 ['fast','בתענית ציבור',function(d){return !!d.fast&&d.festival!=='kippur'}],['tisha','בתשעה באב',function(d){return !!d.tisha}],
 ['ten','בעשרת ימי תשובה',function(d){return !!d.tenDays}],['tenw','בעשרת ימי תשובה',function(d){return !!d.tenDays&&wd(d)}],
 ['tenx','בעשרת ימי תשובה',function(d,k){return !!d.tenDays&&wd(d)&&d.day!==9&&(k!=='mincha'||d.weekday!==5)}],['roshw','בראש חודש',function(d){return d.rosh&&!d.shabbat}],['shro','בשבת שהיא ראש חודש',function(d){return d.rosh&&d.shabbat}],
 ['hal','בימים שאומרים הלל',function(d){return !!d.hallel}],['halw','בחנוכה ובמועדים',function(d){return d.hallel==='full'}],
 ['omer','בימי ספירת העומר',function(d){return !!d.omer}],['mot','במוצאי שבת',function(d){return !!d.havdala}],
 ['month','בשבת שמברכים בה את החודש',function(d){return !!d.blessMonth}],
 ['win','בימות הגשמים',function(d){return d.winter&&d.winterMorning}],['sum','בימות הקיץ',function(d){return !d.winter&&!d.winterMorning}],
 ['suk','בסוכות',function(d){return d.festival==='sukkot'}],['sukw','בסוכות',function(d){return d.festival==='sukkot'&&!d.shabbat}],['pes','בפסח',function(d){return d.festival==='pesach'}],
 ['elul','באלול ובתחילת תשרי',function(d){return (d.monthNum===6||d.monthNum===7&&d.day<21&&d.day>10)&&wd(d)}]];
var PM={};PR.forEach(function(p){PM[p[0]]=p});

/* ---------- טעינה ---------- */
var B=null,wait=null;
function un(o){var raw=atob(o.z),u=new Uint8Array(raw.length),i;for(i=0;i<u.length;i++)u[i]=raw.charCodeAt(i);return JSON.parse(new TextDecoder().decode(fflate.gunzipSync(u)))}
F.ready=function(){if(B)return Promise.resolve();return wait=wait||OR.need('find-base').then(function(o){B=un(o);B.t=B.t.map(function(x){return {kind:x[0],t:x[1],s:x[2],to:x[3],icon:x[5],k:[x[1]].concat(x[4]).map(fold).filter(Boolean)}});B.h=(B.h||[]).map(function(x){return {b:x[0],n:x[1],t:x[2],k:[fold(x[2])]}});B.it=index(B.t);B.ih=index(B.h);B.pr={}}).catch(function(){wait=null})};

/* ---------- התאמה סלחנית ---------- */
var STOP={'הלכות':1,'הלכה':1,'דיני':1,'דינ':1,'לא':1,'שלא':1,'על':1,'של':1,'את':1,'מה':1,'זה':1,'עם':1,'אל':1,'או':1,'לי':1,'אני':1,'איך':1,'איפה':1,'מתי':1,'כתוב':1,'אומר':0};
/* מילה בלי אם קריאה באמצע: רימון ורמון, אפיים ואפים */
var sm={};function sk(w){return sm[w]||(sm[w]=sk0(w))}
function sk0(w){return w.length<4?w.replace(/(.)[וי](?=.)/g,function(m,a){return a+m.charAt(1)}):w.charAt(0)+w.slice(1,-1).replace(/[וי]/g,'')+w.slice(-1)}
function fold(s){s=plain(s).replace(/[׳״'"`’“”]/g,'').replace(/[^א-תa-z0-9]+/gi,' ').replace(/[םןץףך]/g,function(c){return FIN[c]}).trim();if(!s)return null;
 var w=s.split(' ');return {s:s,w:w,k:w.map(sk)}}
_.fold=fold;
/* מילה מול מילה: 3 זהה, 2 אותה מילה בכתיב אחר או עם תחילית, 1 תחילת מילה. אף פעם לא באמצע מילה */
var cm={};function cut(w){return cm[w]||(cm[w]=cut0(w))}
function cut0(w){var o=[w],m=/^(ו?(?:כש|מה|ש)?)([הבלמכ]?)(.{3,})$/.exec(w),i;if(!m)return o;var full=m[1]+m[2];for(i=1;i<=full.length;i++)if(i===m[1].length||i===full.length||i===1)if(w.length-i>2&&o.indexOf(w.slice(i))<0)o.push(w.slice(i));return o}
function word(a,ak,b,bk,last){if(a===b)return 3;if(ak===bk&&a.length>3)return 2.8;
 var x=cut(a).filter(function(z,k){return !k||z.length>3||/^[והבל]+$/.test(a.slice(0,a.length-z.length))}),y=cut(b),i,j;for(i=0;i<x.length;i++)for(j=0;j<y.length;j++)if((i||j)&&(x[i]===y[j]||x[i].length>3&&sk(x[i])===sk(y[j])))return i&&j?2.2:2.5;
 if(last&&a.length>1&&b.indexOf(a)===0)return a.length>2?1.6:1.2;
 return 0}
/* ציון 0 עד 100 בין מה שכתבו לבין ניסוח אחד */
function match(q,k){
 if(q.s===k.s)return 100;
 var i,j,used={},got=0,hit=0,qn=0,kn=0,miss=0;
 for(i=0;i<q.w.length;i++){if(STOP[q.w[i]]&&q.w.length>1)continue;qn++;var best=0,at=-1;
  for(j=0;j<k.w.length;j++){if(used[j])continue;var s=word(q.w[i],q.k[i],k.w[j],k.k[j],i===q.w.length-1);if(s>best){best=s;at=j}}
  if(!best){if(++miss>1)return 0;continue}used[at]=1;got+=best;hit++}
 if(!hit||miss&&(qn<4||hit<3))return 0;for(j=0;j<k.w.length;j++)if(!STOP[k.w[j]]||k.w.length===1)kn++;
 var full=got/(3*qn),cover=Math.min(1,hit/Math.max(1,kn));
 return Math.round(97*full*(.62+.38*cover)-(used[0]?0:3))}
/* מפה מוכנה: כל מילה, בלי תחיליות ובשלד שלה, אל הניסוחים שהיא נמצאת בהם. מחפשים רק בהם */
function index(list){var M=new Map(),W=new Map();list.forEach(function(e,i){e.k.forEach(function(k){if(!k)return;k.w.forEach(function(w){vars(w).forEach(function(v){var a=M.get(v);if(!a)M.set(v,a=new Set());a.add(i)});var b=W.get(w);if(!b)W.set(w,b=new Set());b.add(i)})})});
 return {l:list,M:M,W:Array.from(W).sort(function(a,b){return a[0]<b[0]?-1:1})}}
function vars(w){var o=[];cut(w).forEach(function(x){o.push(x);var y=sk(x);if(y!==x)o.push(y)});return o}
function near(q,I){
 var n={},real=0,out=[];q.w.forEach(function(w,j){if(STOP[w]&&q.w.length>1)return;real++;var hit=new Set();vars(w).forEach(function(v){var a=I.M.get(v);if(a)a.forEach(function(i){hit.add(i)})});
  if(j===q.w.length-1&&w.length>1){var lo=0,hi=I.W.length;while(lo<hi){var m=(lo+hi)>>1;if(I.W[m][0]<w)lo=m+1;else hi=m}for(;lo<I.W.length&&I.W[lo][0].indexOf(w)===0;lo++)I.W[lo][1].forEach(function(i){hit.add(i)})}
  hit.forEach(function(i){n[i]=(n[i]||0)+1})});
 var need=real>3?real-1:real;for(var i in n)if(n[i]>=need){var s=bestOf(q,I.l[i].k);if(s>=45)out.push([s,I.l[i]])}return out}
function bestOf(q,ks){var b=0,i;for(i=0;i<ks.length;i++){var s=match(q,ks[i]);if(s>b)b=s}return b}

/* ---------- קטעי תפילה, בנוסח של המשתמש ---------- */
var SV={shacharit:'שחרית',mincha:'מנחה',arvit:'ערבית',musaf:'מוסף',morning:'ברכות השחר',bed:'קריאת שמע שעל המיטה',birkat:'ברכת המזון',omer:'ספירת העומר',hallel:'הלל',mein:'ברכה מעין שלוש',prep:'טלית ותפילין'},ORD=Object.keys(SV);
var dayMemo={};function day(iso){return dayMemo[iso]=dayMemo[iso]||OR.engine.day(iso,{walled:!!OR.me().walled})}
function isoOf(k,n){return /^(shacharit|mincha|arvit)$/.test(k)?k===n.svc?n.svcIso:k==='arvit'&&!n.night?OR.engine.add(n.iso,1):n.focusIso:n.focusIso}
function on(P,iso,k){var f=PM[P];try{return !!f&&!!f[2](day(iso),k,OR.engine)}catch(e){return false}}
function weekOnly(k){var w=B.p.w&&B.p.w[OR.me().rite];return !!w&&w.indexOf(k)>=0}
var SUP=function(k,iso){var d=day(iso),f=d.festival;if(ORD.indexOf(k)>3)return true;if(hol(d)&&weekOnly(k))return false;if(f==='roshHashana'||f==='kippur')return false;return k!=='musaf'||!!(d.shabbat||d.yomtov||d.rosh||d.chol)};
/* היום הקרוב שבו הקטע נאמר, עד שנה ומעט קדימה */
var nx={};function next(P,k,iso){var key=OR.me().rite+P+k+iso;if(key in nx)return nx[key];var x=iso,i;for(i=0;i<400;i++){x=OR.engine.add(x,1);if(SUP(k,x)&&on(P,x,k))return nx[key]=x}return nx[key]=''}
function prayList(){
 var me=OR.me(),r=B.p.r[me.rite]?me.rite:'edot';if(B.pr[r])return B.pr[r];
 var l=B.p.r[r].map(function(x){var g=typeof x[0]==='number'?B.p.g[x[0]]:[x[0],[]],k=[g[0]].concat(g[1]);x[1].forEach(function(y){if(y[5]&&k.indexOf(y[5])<0)k.push(y[5])});return {t:g[0],k:k.map(fold).filter(Boolean),at:x[1]}});
 /* קדיש יתום לפני חצי קדיש: הסדר שבקובץ השמות */
 l.forEach(function(e,i){e.o=B.p.g.findIndex(function(g){return g[0]===e.t});if(e.o<0)e.o=900+i});l.sort(function(a,b){return a.o-b.o});
 ['shacharit','mincha','arvit'].forEach(function(k){l.unshift({t:SV[k],one:k,k:[SV[k],'תפילת '+SV[k]].map(fold)})});
 Object.keys(B.p.s).forEach(function(k){var x=B.p.s[k];if(x[1]&&x[1].indexOf(r)<0)return;l.push({t:x[0],one:k,k:[x[0]].concat(x[2]).map(fold).filter(Boolean)})});
 return B.pr[r]=index(l)}
function place(e,me,n,np){
 var rite=OR.rites&&OR.rites[B.p.r[me.rite]?me.rite:'edot']||'',nus=rite?', נוסח '+rite:'';
 if(e.one)return {t:e.t,s:(SV[e.one]&&ORD.indexOf(e.one)<3?'תפילת '+SV[e.one]:'הסדר כולו')+nus,to:'pray/'+e.one};
 var bit=1<<((me.g==='f'?4:0)+(me.mode==='full'?1:0)+(me.minyan&&me.g!=='f'?2:0)),L=e.at.map(function(y){var iso=isoOf(y[0],n),t=SUP(y[0],iso)&&on(y[3],iso,y[0]);return {k:y[0],id:y[1],see:!!(y[2]&bit),m:y[2],P:y[3],ref:y[4],t:y[5],now:t,iso:iso,o:y[0]===np?-1:ORD.indexOf(y[0])}});
 L.sort(function(a,b){return (b.now-a.now)||((b.see||!!b.ref)-(a.see||!!a.ref))||a.o-b.o});
 var x=L[0],to,s,w=PM[x.P]&&PM[x.P][1]||'',svc=SV[x.k],same=x.t&&fold(x.t).s!==fold(e.t).s&&!/עלינו|אשרי|אבות|שירת|הודו|ובא|הודאה|נפילת|תחנון|קווה|ברכת|ברכות|פיטום|פטום|קרבן|פרשת|לדוד|רפואה|חזרת|וידוי|אין כא/.test(x.t)&&/קדיש/.test(x.t)?' (״'+x.t+'״)':'';
 if(!x.now){var d=next(x.P,x.k,x.iso);if(!d)return null;x.d=d}
 s=(x.now?'בתוך '+svc:(w||(weekOnly(x.k)?'בימות החול':'לא היום'))+', בתוך '+svc)+nus+same;
 if(x.see)to='pray/'+x.k+'/'+(x.now?x.id:x.d);
 else{if(!x.ref)return null;
  var full=me.mode==='full'||!!(x.m&(bit<<1)),min=me.g!=='f'&&!me.minyan&&!full;
  s+=/קדיש|ברכו|קדושה|חזרת|ברכת כהנים|מודים דרבנן|תורה|הגבהה/.test(e.t)||min?'. נאמר במניין':'. בסדר המלא';
  to=x.ref}
 return {t:e.t,s:s,to:to}}

/* ---------- הממשק ---------- */
var SAN=['אורח חיים','יורה דעה','אבן העזר','חושן משפט'];
var ICO={dream:'night',bless:'rainbow',sugya:'book',halacha:'scroll',pray:'siddur'};
F.topics=function(q){
 try{if(!B||!q)return [];var f=fold(q);if(!f||f.s.length<2)return [];
  var out=[],seen={},me=OR.me(),n=null,np='';
  near(f,B.it).forEach(function(y){var x=y[1];out.push({score:y[0],kind:x.kind,t:x.t,s:x.s,to:x.to,icon:x.icon||ICO[x.kind]})});
  near(f,prayList()).sort(function(a,b){return b[0]-a[0]}).slice(0,10).forEach(function(y){if(!n){n=OR.clock();np=OR.nowPrayer?OR.nowPrayer().k:n.svc}var p=place(y[1],me,n,np);if(p)out.push({score:y[0],kind:'pray',t:p.t,s:p.s,to:p.to,icon:ICO.pray})});
  var hl=f.s.length>2?near(f,B.ih).map(function(y){var x=y[1];return {score:Math.round(y[0]*.85),kind:'halacha',t:x.t,s:'שולחן ערוך '+SAN[x.b]+', סימן '+OR.gem(x.n)+'. למעשה שואלים רב',to:'book/sa'+(x.b+1)+'/'+x.n+'/1',icon:ICO.halacha}}):[];
  out=out.concat(hl.sort(function(a,b){return b.score-a.score}).slice(0,6));
  /* בציון שווה: קודם מה ששמו הוא בדיוק מה שכתבו */
  out.forEach(function(x,i){var z=fold(x.t);x._o=i+(z&&z.s===f.s?-1e4:0)});
  return out.sort(function(a,b){return b.score-a.score||a._o-b._o}).filter(function(x){var k=x.to+'|'+x.t;if(seen[k])return false;return seen[k]=1}).slice(0,24).map(function(x){delete x._o;return x})
 }catch(e){if(window.console)console.warn(e);return []}};

/* ---------- מילים בתנ״ך ---------- */
var SH={},MAP=null;
function shardOf(w){var k='find-w'+_.shard(w);if(SH[k])return Promise.resolve(SH[k]);return OR.need(k).then(function(o){delete OR.sets[k];return SH[k]=un(o)},function(){return []})}
function map(){return MAP?Promise.resolve(MAP):OR.need('find-map').then(function(o){var a=[],i=0;o.lens.forEach(function(b,bi){b.forEach(function(c,ci){a.push([i,bi+1,ci+1]);i+=c})});return MAP=a})}
/* איזה כתיב מתקבל למילה המנוקדת: כל האותיות שכתובות בתנ״ך, ורק תוספות של הכתיב המלא של היום לאותו ניקוד ממש (תפילה, שולחן, מצווה).
   אם קריאה שכתובה אינה נשמטת (אבא אינו אבוא), וצירי אינו נעשה יו״ד (קדיש אינו קדש) */
function spell(P){var L=parse(P),o='',i;for(i=0;i<L.length;i++){var x=L[i],c=FIN[x.c]||x.c,y=L[i+1],m=y&&y.m;
  if(x.x)o+='י?';else if(x.m)o+=c;else o+=i&&(c==='ו'||c==='י')&&y?c+'{1,2}':c;
  if(!m&&y){if(/[\u05B9\u05BA\u05BB\u05C7]/.test(x.v))o+='ו?';else if(x.v==='\u05B4'&&!y.x&&y.c!=='י'&&(y.d||y.v&&y.v!=='\u05B0'))o+='י?'}}
 return new RegExp('^'+o+'$')}
function total(e){return e[2].reduce(function(a,f){return a+f[1].split(',').length},0)}
/* כמה פעמים כתובה המילה בדיוק באותיות האלה, עם תחילית או בלעדיה */
function exact(e,n){return e[2].reduce(function(a,f){var w=nf(f[0]),i=w.length-n.length;return a+(i>=0&&w.slice(i)===n&&/^[והבלמשכ]*$/.test(w.slice(0,i))?f[1].split(',').length:0)},0)}
function look(w){
 var pt=/[\u05B0-\u05BC\u05C7]/.test(w),n=nf(w),s=_.skel(n);
 return shardOf(n).then(function(l){
  var c=l.filter(function(e){return e[1]===s||e[1].charAt(0)===s.charAt(0)&&e[1].replace(/[וי]/g,'')===s.replace(/[וי]/g,'')}).map(function(e){var ex=exact(e,n),t=total(e);var own=spell(e[0]).test(n)||e[2].some(function(f){return nf(f[0])===n})&&n.length>=nf(e[0]).length&&_.skel(e[0])===s;return ex||own?{e:e,x:ex,t:t,own:own,pt:pt&&_.clean(e[0])===_.clean(w)}:null}).filter(Boolean);
  c=c.filter(function(y){return y.own});if(!c.length)return null;var top=Math.max.apply(null,c.map(function(y){return y.t}));
  c.forEach(function(y){y.r=(y.pt?1e9:0)+(y.x&&y.t*20>=top?1e6:0)+y.t});
  c.sort(function(a,b){return b.r-a.r});return {n:n,c:c}})}
var memo={};
function find(q){
 var w=String(q||'').trim().replace(/[?!.,:;"״׳']/g,'');if(!w||/[\s־]/.test(w))return Promise.resolve(null);var n=nf(w);
 if(n.length<2||n.length>14||/[^\u0590-\u05FF]/.test(w)||n==='יהוה')return Promise.resolve(null);
 if(memo[w])return memo[w];
 return memo[w]=look(w).then(function(r){if(r)return {w:w,r:r};
  /* כתבו עם תחילית: בירושלים. מחפשים את המילה שבלעדיה, רק אם הצורה הזאת באמת כתובה */
  function dir(){if(!/ה$/.test(n)||n.length<4)return null;return look(plain(w).slice(0,-1)).then(function(r){if(!r)return null;r.c=r.c.filter(function(y){return y.own&&y.e[2].some(function(f){return nf(f[0])===n})});return r.c.length?{w:plain(w).slice(0,-1),r:r}:null})}
  function strip(i){if(i>3||n.length-i<(/^ו?ה$/.test(n.slice(0,i))?3:4)||!/^[והבלמשכ]+$/.test(n.slice(0,i)))return null;return look(plain(w).slice(i)).then(function(r){if(r){r.c=r.c.filter(function(y){return y.t>1&&y.e[2].some(function(f){return nf(f[0])===n||f[0].charAt(0)===n.charAt(0)&&spell(y.e[0]).test(n.slice(i))})});if(r.c.length)return {w:plain(w).slice(i),r:r}}return strip(i+1)})}
  return /[\u05B0-\u05BC]/.test(w)?null:Promise.resolve(dir()).then(function(x){return x||strip(1)})}).catch(function(){delete memo[w];return null})}
function fin(s){return s.replace(/[מנצפכ]$/,function(c){return {'מ':'ם','נ':'ן','צ':'ץ','פ':'ף','כ':'ך'}[c]})}
var ID=function(i){return i===27?'psalms':'t'+i};
function spots(e){var a=[];e[2].forEach(function(f){var p=0;f[1].split(',').forEach(function(d){p+=parseInt(d,36);a.push(p)})});return a.sort(function(x,y){return x-y})}
function where(v){var lo=0,hi=MAP.length-1;while(lo<hi){var m=(lo+hi+1)>>1;if(MAP[m][0]<=v)lo=m;else hi=m-1}return [MAP[lo][1],MAP[lo][2],v-MAP[lo][0]+1]}
F.tanakh=function(q){
 return find(q).then(function(f){if(!f)return null;return map().then(function(){
  var c=f.r.c[0],word=fin(plain(c.own?f.w:c.e[0])),by={},b=[],pos=spots(c.e).map(where);pos.forEach(function(h){by[h[0]]=(by[h[0]]||0)+1});
  for(var i=1;i<40;i++)if(by[i])b.push({id:ID(i),t:OR.TNK[i],n:by[i]});
  return {word:word,count:pos.length,forms:c.e[2].map(function(x){return [x[0],x[1].split(',').length]}),books:b,to:'verses/'+(c.pt?_.clean(f.w):word),
   pointed:c.e[0],other:f.r.c.slice(1).filter(function(y){return y.x}).map(function(y){return {pointed:y.e[0],count:y.t,to:'verses/'+y.e[0]}}),at:pos,_e:c.e}})}).catch(function(){return null})};
/* ---------- המסך: כל הפסוקים של מילה ---------- */
var ui=OR.ui,E=OR.esc;
function times(n){return n===1?'פעם אחת':n===2?'פעמיים':n.toLocaleString('he-IL')+' פעמים'}
function verse(h,x,keys){
 var bk=ID(h[0]),p=OR.packNow(bk),t=p&&p[h[1]-1]&&p[h[1]-1][h[2]-1]||'';
 var T=String(t).replace(/\([^)]*\)\s*/g,'').replace(/\{[^}]*\}/g,'').replace(/[\[\]׃׆—\u034F]/g,'').replace(/[־׀]/g,' ').split(/\s+/).filter(Boolean),hit=[];
 T.forEach(function(w,i){if(!keys.f[nf(w)])return;var c=_.cuts(w,false).concat(_.cuts(w,true),_.dirs(w));if(c.some(function(y){return keys.k[y.k]}))hit.push(i)});
 if(!hit.length)T.forEach(function(w,i){if(keys.f[nf(w)])hit.push(i)});
 var a=Math.max(0,(hit[0]||0)-14),z=Math.min(T.length,(hit.length?hit[hit.length-1]:0)+18);if(a<4)a=0;if(T.length-z<4)z=T.length;
 var o=T.slice(a,z).map(function(w,i){var s=E(OR.bare(w)).replace(/יהוה/g,'ה׳');return hit.indexOf(i+a)>=0?'<mark>'+s+'</mark>':s}).join(' ');
 return ui.a('book/'+bk+'/'+h[1]+'/'+h[2],'<small>'+E(OR.TNK[h[0]]+' '+OR.gem(h[1])+', '+OR.gem(h[2]))+'</small><p>'+(a?'…':'')+o+(z<T.length?'…':'')+'</p>','vs')}
var STEP=30;
OR.screen('verses',function(a){
 var q=a[0]||'',only=a[1]||'';
 return F.tanakh(q).then(function(r){
  if(!r)return {t:q||'מילים בתנ״ך',tab:'pardes',trail:false,html:ui.top(q||'מילים בתנ״ך')+ui.empty('המילה הזאת לא נמצאה בתנ״ך','אפשר לנסות כתיב אחר, או מילה אחת בלי תוספות.',ui.a('search','לחיפוש','btn'))};
  var w=r.to.slice(7),PART={torah:['תורה',1,5],neviim:['נביאים',6,26],ketuvim:['כתובים',27,39]}[only],book=r.books.filter(function(b){return b.id===only})[0];
  if(PART){var inPart=function(i){return i>=PART[1]&&i<=PART[2]};book={t:PART[0],n:r.at.filter(function(h){return inPart(h[0])}).length}}else if(!book)only='';
  var seen={},list=r.at.filter(function(h){var k=h.join('/');if(seen[k]||only&&(PART?h[0]<PART[1]||h[0]>PART[2]:ID(h[0])!==only))return false;return seen[k]=1}),keys={f:{},k:{}};
  r.forms.forEach(function(f){keys.f[nf(f[0])]=1});[false,true].forEach(function(p){_.cuts(r.pointed,p).slice(0,1).forEach(function(y){keys.k[y.k]=1})});
  var G=[['תורה',1,5],['נביאים',6,26],['כתובים',27,39]].map(function(g){var l=r.books.filter(function(b){var i=b.id==='psalms'?27:+b.id.slice(1);return i>=g[1]&&i<=g[2]}),n=l.reduce(function(s,b){return s+b.n},0);
   return l.length?'<div class="fam"><h3>'+g[0]+' <small>'+n.toLocaleString('he-IL')+'</small></h3><div class="chips">'+l.map(function(b){return ui.chip({to:'verses/'+w+(b.id===only?'':'/'+b.id),t:b.t+' '+b.n,on:b.id===only})}).join('')+'</div></div>':''}).join('');
  var fm=r.forms.slice(0,40).map(function(f){return E(f[0])+' '+f[1]}).join(', ')+(r.forms.length>40?' ועוד':''),pr=r.forms.filter(function(f){return nf(f[0])!==nf(r.word)}).slice(0,2).map(function(f){return f[0]});
  var note='נזכרת '+times(r.count)+' בתנ״ך (בנוסח שבסידור'+(pr.length?', כולל צורות כמו '+pr.join(', '):'')+').';
  return {t:r.word+' בתנ״ך',tab:'pardes',kind:'text',html:ui.top(r.word,{sub:only?book.t+': '+(book.n?times(book.n):'לא נמצאה'):times(r.count)+' בתנ״ך'})+OR.trail.html()+'<div class="sec" style="padding-top:10px"><p class="sub">'+E(note)+'</p>'+G+
   '<details class="fold"><summary>איך ספרנו</summary><p class="sub" style="padding:0 0 10px;margin:0">הצורות: '+fm+'. נספרת כל היקרות, גם כשהמילה באה פעמיים בפסוק. כתיב חסר ומלא נספרים יחד. כשהכתיב והקרי שונים, נספר הקרי. צורות כמו ירושלימה, שפירושן אל ירושלים, נספרות. צורות עם סיומת אחרת, או ברבים, אינן בפנים.</p></details>'+
   (r.other.length?'<div class="fam"><h3>אותן אותיות, מילה אחרת</h3><div class="chips">'+r.other.slice(0,8).map(function(o){return ui.chip({to:o.to,t:o.pointed+' '+o.count})}).join('')+'</div></div>':'')+
   '</div><div class="sec"><h2>'+(only?'ב'+(PART?PART[0]:only==='psalms'?'תהילים':'ספר '+E(book.t)):'הפסוקים')+'</h2><div id="vl">'+ui.wait()+'</div></div>',
   after:function(root,o){var box=OR.$('#vl',root),mem='v:'+w+'/'+only,n0=o&&o.back&&more[mem]||STEP;fill(box,list,keys,0,n0,mem)}}})});
var more={};
function fill(box,l,keys,from,to,mem){
 var part=l.slice(from,to),need={};part.forEach(function(h){need[ID(h[0])]=1});
 return Promise.all(Object.keys(need).map(function(b){return OR.pack(b).catch(function(){return null})})).then(function(){
  if(!from)box.innerHTML='';box.insertAdjacentHTML('beforeend',part.map(function(h){return verse(h,0,keys)}).join(''));more[mem]=to;
  if(to<l.length){var b=document.createElement('button');b.type='button';b.className='btn lite sm';b.style.marginTop='12px';b.textContent='עוד פסוקים, נשארו '+(l.length-to);b.onclick=function(){b.remove();fill(box,l,keys,to,to+STEP,mem)};box.appendChild(b)}
 }).catch(function(e){box.innerHTML='<p class="sub">'+E(e.message)+'</p>'})}
})();
