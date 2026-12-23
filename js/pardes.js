/* פרדס · המנוע. לכל פסוק ארבעה שערים, איפה עוד הוא כתוב, ובאיזו תפילה אומרים אותו.
   הנתונים בחבילות pd_* (נבנות ב־data-src/pardes/build). אין כאן מסך ואין DOM.

   OR.pardes.of(path,{all})  -> Promise<{gates:{pshat,remez,drash,sod},cited,inPrayer,totals,verses,sources}>
     path: book/t1/1/1 (פסוק), book/b1/9/3 או book/b1/9 (קטע או עמוד בגמרא), book/m39/2/4, book/sa1/158/2, וכל מקום אחר בספרייה
     פריט בשער: {path,book,snippetPath,at,label,group,open,story,parable}   at: ממילה איזו להתחיל את הקטע (split לפי רווחים)
     cited: {path,group,label,at}   inPrayer: {path,key,label,rite,at}
     כל מקום מופיע פעם אחת: או בשער או ב־cited. בלי all מוחזרים הטובים ביותר, וב־totals המספר המלא.
   OR.pardes.next(path,seen) -> Promise<{path,why,at}>  ההמשך המעניין ביותר. seen: מקומות שכבר היו
   OR.pardes.label(path) -> Promise<string>             שם המקום בלשון לומדים */
(function(){
'use strict';
var P=OR.pardes={},GATES={pshat:'פשט',remez:'רמז',drash:'דרש',sod:'סוד'},G=['','remez','drash','sod'],RITE=['edot','ash','sf'];
P.gates=GATES;
/* ---------- מספרים כתובים בתווים ---------- */
var DEC=[],i,n=0;for(i=33;i<127;i++)if(i!==34&&i!==92)DEC[i]=n++;
function reader(s){var p=0;return {n:function(){var a=DEC[s.charCodeAt(p++)];if(a<64)return a;if(a<88)return 64+(a-64)*92+DEC[s.charCodeAt(p++)];var b=DEC[s.charCodeAt(p++)];return 2272+(a-88)*8464+b*92+DEC[s.charCodeAt(p++)]},raw:function(k){var o=[];while(k-->0)o.push(DEC[s.charCodeAt(p++)]);return o},end:function(){return p>=s.length}}}

/* ---------- הקטלוג ---------- */
var LT=['','א','ב','ג','ד','ה','ו','ז','ח','ט'],TN=['','י','כ','ל','מ','נ','ס','ע','פ','צ'],HN=['','ק','ר','ש'];
function gem(n){var s='';while(n>=400){s+='ת';n-=400}s+=HN[Math.floor(n/100)];n%=100;if(n===15)s+='טו';else if(n===16)s+='טז';else s+=TN[Math.floor(n/10)]+LT[n%10];return s.length>1?s.slice(0,-1)+'״'+s.slice(-1):s+'׳'}
P.gem=gem;
function pre(h){var k=h.lastIndexOf(' · ');return k<0?'':h.slice(0,k+3)}
function openHeads(s){
 var out=[],last='';
 s.split('|').forEach(function(x){var i,a,y,k,p;
  if(x.slice(0,2)==='D~'){a=x.slice(2).split('-');for(i=+a[0];i<=+a[1];i++)out.push('דף '+gem(i>>1)+' ע״'+(i&1?'ב':'א'));return}
  if(x.slice(0,2)==='P~'){y=x.slice(2);if(y.charAt(0)==='^')y=last+y.slice(1);k=y.lastIndexOf('~');p=y.slice(0,k);a=y.slice(k+1).split('-');if(pre(p))last=pre(p);for(i=+a[0];i<=+a[1];i++)out.push(p+gem(i));return}
  if(x.charAt(0)==='^')x=last+x.slice(1);if(pre(x))last=pre(x);out.push(x)});
 return out
}
OR.prep=OR.prep||{};
OR.prep.shelf=function(d){
 var o={groups:d.groups,shelves:d.shelves,mishna:d.mishna,byId:{},books:[],series:{}},cache=[];
 d.series.forEach(function(s){o.series[s[0]]={id:s[0],n:s[1],gate:s[2]||null,group:s[3],order:s[4],weight:s[5],books:[]}});
 d.shelves.forEach(function(s,i){s.i=i;s.books=[];s.subs=s.subs.map(function(x){return {id:x[0],t:x[1],s:x[2],books:[]}})});
 d.books.forEach(function(r){if(OR.gone&&OR.gone[r[0]])return;var s=d.shelves[r[1]],b={id:r[0],shelf:s.id,sub:s.subs[r[2]].id,t:r[3],h:r[4],n:r[5],series:d.series[r[6]][0],base:r[7]||null};
  o.byId[b.id]=b;o.books.push(b);s.books.push(b);s.subs[r[2]].books.push(b);o.series[b.series].books.push(b)});
 o.shelf=function(id){return d.shelves.filter(function(s){return s.id===id})[0]};
 o.heads=function(id){var b=o.byId[id];if(!b)return [];return cache[b.h]||(cache[b.h]=openHeads(d.heads[b.h]))};
 return o
};
function shelf(){return OR.need('shelf')}
function index(){return OR.pack('pd_index')}
function parse(path){var a=String(path||'').replace(/^#/,'').split('/');if(a[0]!=='book'||!a[1])return null;return {id:a[1],c:a[2]?+a[2]:0,u:a[3]?+a[3]:0}}
P.parse=parse;
function mk(id,c,u){return 'book/'+id+'/'+(c+1)+(u==null?'':'/'+(u+1))}

/* ---------- שמות מקומות ---------- */
var SHORT={yy:'ילקוט יוסף',kaf1:'כף החיים',kaf2:'כף החיים, יורה דעה',kitzur:'קיצור שולחן ערוך',psmid:'מדרש תהילים',yal:'ילקוט שמעוני',edot:'סידור עדות המזרח',sf:'סידור ספרד',mitzvot:'ספר המצוות',chastales:'סיפורי מעשיות'};
var OUTER=/^(?:(?:ספר )?(?:בראשית|שמות|ויקרא|במדבר|דברים)|על התורה|דברי אמת על התורה|הלכות .*|ימי חול|שבת|חגים)$/;
/* "ספר ויקרא · קדושים" -> "קדושים": מה שכבר ברור לא חוזר */
function tail(h){var a=h.split(' · ');if(a.length>2)a=a.slice(-2);if(a.length>1&&OUTER.test(a[0]))a=a.slice(1);return a.join(' · ').replace(/^(סימן [א-ת״׳]+) – .*$/,'$1')}
function name(S,id,c,u){
 var b=S.byId[id];if(!b)return '';var h=S.heads(id)[c]||'',t=SHORT[id]||b.t,sh=b.shelf,ch=h.replace(/^(?:פרק|סימן|דף|פרשה|מזמור|רמז|פיסקה|פיסקא|מצווה) (?=[א-ת]+[׳״])/,''),short=ch!==h,v=u==null?'':gem(u+1);
 if(b.series==='bavli')return t+' '+ch;
 if(b.series==='steinsaltz'||b.series==='rashi_talmud'||b.series==='tosafot')return t+' '+ch;
 if(b.series==='zohar')return 'זוהר '+t.replace(/^.*חלק /,'חלק ')+' '+ch;
 if(b.series==='tanakh')return t+' '+ch+(v?', '+v:'');
 if(b.series==='mishnah')return 'משנה '+t+' '+ch+(v?', '+v:'');
 if(b.series==='yerushalmi_talmud')return 'ירושלמי '+t+' · '+h;
 if(b.series==='shulchan_aruch')return 'שולחן ערוך, '+t+' '+ch+(v?', '+v:'');
 if(b.series==='rambam')return 'רמב״ם, '+t+(h===t?'':' '+ch)+(v?(h===t?' ':', ')+v:'');
 if(b.series==='rabbah'||b.series==='shocher_tov')return t+' '+ch+(v?', '+v:'');
 if(b.base&&S.byId[b.base]&&S.byId[b.base].shelf!=='talmud'&&short)return t+' '+ch+(v?', '+v:'');
 h=tail(h);return t+(h&&h!==t?' · '+h:'')
}
P.label=function(path){var p=parse(path);if(!p)return Promise.resolve('');return shelf().then(function(S){return p.c?name(S,p.id,p.c-1,p.u?p.u-1:null):(S.byId[p.id]||{}).t||''})};
/* הפסוק שהמפרש יושב עליו: book/cm1/1/5 -> book/t1/1/5 */
function baseOf(S,p){var b=S.byId[p.id],x;if(!b||!b.base||!p.c)return null;x=S.heads(b.base).indexOf(S.heads(p.id)[p.c-1]);return x<0?null:{id:b.base,c:x+1,u:p.u}}
P.base=function(path){var p=parse(path);return shelf().then(function(S){var b=p&&baseOf(S,p);return b?mk(b.id,b.c-1,b.u?b.u-1:null):null})};

/* ---------- פסוק ---------- */
function verse(S,p,opt){
 return OR.pack('pd_'+p.id).then(function(D){
  var c=p.c-1,u=p.u-1,s=(D.c[c]||[])[u],out=empty();if(!s)return null;
  var r=reader(s),L=D.a.length,bits=r.raw(Math.ceil(L/6)),k,m,x,y,list=[],g;
  for(k=0;k<L;k++)if(bits[k/6|0]>>k%6&1){
   var a=D.a[k],id=D.b[a[0]],b=S.byId[id],row=typeof a[1]==='number'?c+a[1]:a[1][c];
   var it={path:mk(id,row,u),book:id,snippetPath:mk(id,row,u),at:0,label:name(S,id,row,u),group:'mefarshim',series:b.series,own:true};
   list[k]=it;var se=S.series[b.series];out.gates[se.gate||'pshat'].push(it)}
  for(g in out.gates)out.gates[g].sort(function(x,y){return S.series[x.series].order-S.series[y.series].order});
  /* המחבר עצמו עובר לדרך אחרת: "על דרך האמת", "בגימטריא" */
  m=r.n();while(m-->0){k=r.n();g=G[r.n()];y=r.n();x=list[k];if(x)out.gates[g].push({path:x.path,book:x.book,snippetPath:x.path,at:y,label:x.label,group:x.group,series:x.series,own:true,part:true})}
  [['remez'],['drash'],['sod'],['cited']].forEach(function(w){var n=r.n(),to=w[0]==='cited'?out.cited:out.gates[w[0]];
   while(n-->0){var bi=r.n(),cc=r.n(),uu=r.n(),at=r.n(),f=r.n(),id=D.b[bi],b=S.byId[id],se=S.series[b.series];
    var o={path:mk(id,cc,uu),book:id,snippetPath:mk(id,cc,uu),at:at,label:name(S,id,cc,uu),group:se.group,series:b.series};
    if(f&1)o.open=true;if(f&2){o.story=true;if(f>>4)o.path=mk(id,cc,uu-(f>>4))}if(f&4)o.parable=true;if(f&8)o.quote=true;to.push(o)}});
  var all=r.n();n=r.n();while(n-->0){x=D.p[r.n()];u=r.n();y=r.n();id=RITE[x[0]];out.inPrayer.push({path:mk(id,x[1],u),key:D.k[x[2]],rite:id,at:y,label:S.heads(id)[x[1]]})}
  totals(out,all);if(!opt.all)trim(out);return out
 })
}
function empty(){return {gates:{pshat:[],remez:[],drash:[],sod:[]},cited:[],inPrayer:[],verses:[],sources:[],totals:{}}}
function totals(o,pr){var t=o.totals={groups:{}},g;for(g in o.gates){t[g]=o.gates[g].length;o.gates[g].forEach(cnt)}t.cited=o.cited.length;o.cited.forEach(cnt);t.inPrayer=pr||0;function cnt(x){t.groups[x.group]=(t.groups[x.group]||0)+1}}
var MAX={remez:8,drash:14,sod:12,cited:18};
function trim(o){for(var g in o.gates)if(MAX[g])o.gates[g]=o.gates[g].slice(0,MAX[g]);o.cited=o.cited.slice(0,MAX.cited)}

/* ---------- מה כתוב בקטע הזה: פסוקים, ומקורות בש״ס ובהלכה ---------- */
var ST=null; /* פסוק מספר n מתחילת התנ״ך */
function starts(I){if(ST)return ST;var n=0;ST=[];for(var b in I.verses)I.verses[b].forEach(function(x,c){ST.push([n,b,c]);n+=x});ST.n=n;return ST}
function vpath(I,v){var a=starts(I),lo=0,hi=a.length-1,m;while(lo<hi){m=(lo+hi+1)>>1;if(a[m][0]<=v)lo=m;else hi=m-1}return [a[lo][1],a[lo][2],v-a[lo][0]]}
function quoted(S,p){
 return index().then(function(I){if(!I.r[p.id])return {v:[],o:[]};
  return OR.pack(I.r[p.id]).then(function(D){var s=((D.b[p.id]||{})[p.c-1])||'',r=reader(s),u=0,V=[],O=[],k,v,x;
   while(!r.end()){u+=r.n();var hit=!p.u||u===p.u-1;k=r.n();v=0;while(k-->0){v+=r.n();if(hit)V.push(v)}k=r.n();while(k-->0){x=[D.o[r.n()],r.n(),r.n()];if(hit)O.push(x)}}
   var seen={};return {v:V.filter(function(v){return seen[v]?0:seen[v]=1}).map(function(v){x=vpath(I,v);return {path:mk(x[0],x[1],x[2]),label:name(S,x[0],x[1],x[2]),n:v}}),
    o:O.map(function(x){return {path:mk(x[0],x[1],x[2]?x[2]-1:null),label:name(S,x[0],x[1],x[2]?x[2]-1:null),group:S.series[S.byId[x[0]].series].group}})}})})
}
/* מי מביא את העמוד, המשנה או הסעיף הזה */
function citing(S,p){
 var pk=/^sa\d$/.test(p.id)?'pd_law':/^[bm]\d+$/.test(p.id)?'pd_talmud':'';if(!pk)return Promise.resolve([]);
 return OR.pack(pk).then(function(D){var s=(D.t[p.id]||{})[p.c-1],a=[],b=[];if(!s)return a;var r=reader(s);
  while(!r.end()){var tu=r.n(),n=r.n();while(n-->0){var id=D.b[r.n()],c=r.n(),u=r.n(),at=r.n(),f=r.n(),o={path:mk(id,c,u),book:id,group:S.series[S.byId[id].series].group,series:S.byId[id].series,label:name(S,id,c,u),at:at};if(f&1)o.own=true;if(!p.u||tu===p.u)a.push(o);else if(!tu){o.page=true;b.push(o)}}}
  return a.concat(b)})
}


/* הקשר בפרק – קישור לפסוקים הכתובים עצמם, בנפרד משערי הפירוש. */
P.pardesChapterContext=function(S,path){
 var p=parse(path),a=p&&({
  't36/2':[[35,'מי עלה עם זרובבל משבי הגולה?',1,2],[39,'מכאן מתחילה רשימת הכוהנים שעלו.',36,1],[54,'כאן מתחילה רשימת הנתינים.',43,1],[60,'מי היו בני עבדי שלמה שנמנו כאן?',55,58],[67,'לאחר מניין הקהל נמנים גם בעלי החיים שהביאו.',64,66]],
  't36/7':[[4,'שלשלת היוחסין של עזרא מתחילה כאן ומגיעה עד אהרן הכהן.',1,5]],
  't36/8':[[12,'מי עלה עם עזרא מבבל?',1],[32,'מאין יצאו העולים לירושלים, ומה עשו ביום הרביעי להגעתם?',31,33]],
  't36/10':[[43,'בפתיחת הרשימה ובסופה מוסבר מדוע נמנו השמות האלה.',18,44]],
  't37/3':[[22,'מי השתתף בתיקון החומה לפני הכוהנים ואחריהם?',21,23]],
  't37/7':[[38,'היכן מצא נחמיה את רשימת העולים?',5,6],[42,'מכאן מתחילה רשימת הכוהנים שעלו.',39,6],[44,'הלויים והמשוררים נמנים בין העולים עם זרובבל.',43,6],[56,'כאן מתחילה רשימת הנתינים.',46,6],[60,'מניין בני עבדי שלמה והנתינים.',57,60],[62,'מה התקשו העולים האלה לברר על משפחותיהם?',61],[68,'אחרי מניין הקהל מפורטים גם המשרתים ובעלי החיים.',66,67]],
  't37/10':[[8,'מי חתם על האמנה? בסוף הרשימה הזאת נזכרים הכוהנים.',1,9],[14,'כאן מתחילה רשימת הלויים שחתמו על האמנה.',1,10],[28,'כאן מתחילה רשימת ראשי העם שחתמו על האמנה.',1,15]],
  't37/11':[[18,'מניין הלויים בירושלים חותם את הרשימה שנפתחה כאן.',15,17],[30,'באילו יישובים ישבו בני יהודה?',25],[35,'באילו יישובים ישבו בני בנימין?',31]],
  't37/12':[[6,'מי עלה עם זרובבל וישוע?',1,7],[11,'תחילת סדר הדורות מישוע.',10],[21,'ראשי בתי האבות של הכוהנים בימי יויקים.',12]]
 })[p.id+'/'+p.c];
 if(!a)return null;
 for(var i=0;i<a.length;i++)if(p.u<=a[i][0]){
  var links=a[i].slice(2).filter(function(v){return v!==p.u}).map(function(v){
   return {path:mk(p.id,p.c-1,v-1),label:name(S,p.id,p.c-1,v-1),at:0};
  });
  return links.length?{t:'הקשר בפרק',full:a[i][1],it:links}:null;
 }
 return null;
};
P.of=function(path,opt){
 opt=opt||{};var p=parse(path);if(!p||!p.c)return Promise.resolve(empty());
 return shelf().then(function(S){
  var b=S.byId[p.id];if(!b)return empty();
  if(b.series==='tanakh'){if(!p.u)p.u=1;return verse(S,p,opt).then(function(o){return o||empty()})}
  return Promise.all([citing(S,p),quoted(S,p)]).then(function(a){var o=empty();o.cited=a[0];o.verses=a[1].v;o.sources=a[1].o;totals(o,0);if(!opt.all)o.cited=o.cited.slice(0,40);return o})
 })
};
P.groups=null;shelfGroups();function shelfGroups(){P.groupName=function(g){var S=OR.sets&&OR.sets.shelf;return S?S.groups[g]||'':''}}

/* ---------- ההמשך ---------- */
var CH=/^(talmud|midrash|mishnah)$/;
function charm(o){var x=0;
 if(o.story&&CH.test(o.group))x=100+(o.path===o.snippetPath?6:0);else if(o.story)x=72;
 else if(o.parable&&CH.test(o.group))x=84;else if(o.open&&o.group==='midrash')x=64;else if(o.group==='talmud'&&o.series!=='steinsaltz')x=58;else if(o.group==='midrash')x=54;else if(o.open)x=46;else if(o.group==='mishnah')x=44;else if(o.group==='kabbala')x=40;else if(o.group==='hasidut')x=34;else if(o.group==='musar')x=30;else x=16;
 return x}
function why(o){var where={talmud:'בגמרא',midrash:'במדרש',mishnah:'במשנה',kabbala:'בזוהר',hasidut:'בספר חסידות'}[o.group]||'';
 if(o.story)return 'מעשה'+(where?' '+where:'')+', והפסוק הזה מובא בו.';
 if(o.parable)return 'משל'+(where?' '+where:'')+', והפסוק הזה מובא בו.';
 if(o.open&&o.group==='midrash')return 'המדרש פותח בפסוק הזה.';
 if(o.group==='talmud')return 'הגמרא מביאה את הפסוק הזה.';if(o.group==='midrash')return 'המדרש מביא את הפסוק הזה.';if(o.group==='mishnah')return 'המשנה מביאה את הפסוק הזה.';
 if(o.group==='kabbala')return o.open?'הזוהר פותח בפסוק הזה.':'ספרי הסוד מביאים את הפסוק הזה.';if(o.group==='hasidut')return 'תורה חסידית על הפסוק הזה.';
 if(o.group==='musar')return 'ספר מוסר לומד מהפסוק הזה.';if(o.group==='halacha')return 'ההלכה נלמדת מהפסוק הזה.';if(o.group==='tanakh')return 'פסוק אחר מדבר באותן מילים.';return 'גם כאן מביאים את הפסוק הזה.'}
P.next=function(path,seen){
 var p=parse(path),was={};(seen||[]).forEach(function(x){was[typeof x==='string'?x:x.path]=1});was[path]=1;if(!p||!p.c)return Promise.resolve(null);
 return shelf().then(function(S){var b=S.byId[p.id];if(!b)return null;
  if(b.series!=='tanakh'){
   return quoted(S,p).then(function(q){
    var free=q.v.filter(function(v){return !was[v.path]});
    if(free.length)return best(free.slice(0,6),S,was);
    var src=q.o.filter(function(o){return !was[o.path]})[0];if(src)return {path:src.path,label:src.label,why:src.group==='halacha'?'לכאן מפנים להלכה.':'מכאן זה נלמד.'};
    var x=baseOf(S,p);if(x&&S.byId[x.id].series==='tanakh'){var y=mk(x.id,x.c-1,x.u-1);return was[y]?P.next(y,Object.keys(was)):{path:y,label:name(S,x.id,x.c-1,x.u-1),why:'הפסוק עצמו.'}}
    return follow(S,p,'ההמשך.')})
  }
  if(!p.u)p.u=1;
  return verse(S,p,{all:true}).then(function(o){if(!o)return follow(S,p,'הפסוק הבא.');
   var a=[].concat(o.gates.drash,o.gates.sod,o.gates.remez.filter(function(x){return !x.own}),o.cited).filter(function(x){return !x.own&&!was[x.path]&&!was[x.snippetPath]}),k,m=null,mx=0;
   for(k=0;k<a.length;k++){var c=charm(a[k])-Math.min(9,k*.15);if(c>mx){mx=c;m=a[k]}}
   if(m)return {path:m.path,why:why(m),label:m.label,at:m.path===m.snippetPath?m.at:0,story:!!m.story};
   return follow(S,p,'הפסוק הבא.')})
 })
};
/* הפסוק שיש לו הכי הרבה מה לספר */
function best(list,S,was){
 return Promise.all(list.map(function(v){var q=parse(v.path);return verse(S,q,{all:true}).then(function(o){var s=0;if(o)[].concat(o.gates.drash,o.gates.sod).forEach(function(x){if(!was[x.path])s=Math.max(s,charm(x))});return {v:v,s:s+(o?Math.min(20,o.totals.drash):0)}})})).then(function(a){a.sort(function(x,y){return y.s-x.s});return {path:a[0].v.path,label:a[0].v.label,why:'הפסוק שמובא כאן.'}})
}
function follow(S,p,w){return OR.pack(p.id).then(function(R){var c=p.c-1,u=p.u,to=function(c,u,w){return {path:mk(p.id,c,u),why:w,label:name(S,p.id,c,u)}};if(p.id==='baladi'&&R[c])while(u<R[c].length&&!R[c][u].trim())u++;if(p.id==='t6'&&R[c])while(u<R[c].length&&R[c][u]==='—')u++;if(R[c]&&u<R[c].length)return to(c,u,w);if(R[c+1])return to(c+1,0,'ממשיכים הלאה.');return to(0,0,'חוזרים להתחלה.')})}
})();
