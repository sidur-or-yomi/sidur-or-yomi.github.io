/* מילה במילה, פתיחת ראשי תיבות, התאמת פירוש לקטע, ושמות בתוך פסוק. בלי מסך: רץ גם בבדיקות.
   המילון: data-src/pardes/gloss-src.json -> app/data/gloss.js (node data-src/pardes/build/gloss.cjs)

   OR.gloss.ready()            -> Promise, טוען את המילון
   OR.gloss.line(text,mode)    -> [{t,g}]  כל מילה או צירוף, ומה שהמילון יודע עליו. מה שלא ידוע נשאר בלי פירוש. mode: 'zohar' או כלום
   OR.gloss.html(text,mode)    -> שורה עם הפירוש מתחת לכל מילה
   OR.gloss.count(text,mode)   -> {words,hit}
   OR.gloss.expand(text,kind)  -> פותח ראשי תיבות. kind: 'halacha' | 'commentary' | 'label'. לא לטקסט מקודש.
   OR.gloss.align(segs,coms)   -> {map,hit} לכל פירוש, לאיזה קטע הוא שייך לפי דיבור המתחיל
   OR.gloss.verse(s,marks,fmt,wrap) -> פסוק עם שמות. marks: [[id,from,to]] על הטקסט המקורי */
(function(){
'use strict';
var G=OR.gloss={},D=null,NIK=/[\u0591-\u05c7]/g,E=function(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
function q(s){return String(s).replace(/["”“]/g,'״').replace(/['’]/g,'׳').replace(NIK,'')}
G.q=q;
OR.prep=OR.prep||{};
OR.prep.gloss=function(d){
 function idx(o){var ph={},k,a;for(k in o)if(k.indexOf(' ')>0){a=k.split(' ');(ph[a[0]]=ph[a[0]]||[]).push([a,o[k]])}for(k in ph)ph[k].sort(function(x,y){return y[0].length-x[0].length});return ph}
 d.pw=idx(d.w);d.pz=idx(d.z);d.blk={};d.block.forEach(function(x){d.blk[x]=1});d.cn={};d.counters.forEach(function(x){d.cn[x]=1});d.un={};d.units.forEach(function(x){d.un[x]=1});D=d;return d};
G.ready=function(){return OR.need('gloss')};

/* ---------- מילה במילה ---------- */
function core(t){var a=/^[(\[.,:;!?\-–—]*/.exec(t)[0],b=/[)\].,:;!?\-–—]*$/.exec(t.slice(a.length))[0],c=t.slice(a.length,t.length-b.length);
 if(/^["״“]/.test(c)&&/["״”]$/.test(c)&&c.length>2)c=c.slice(1,-1);return {c:q(c),end:/[.:;!?]/.test(b)}}
function one(k,z){var e=z&&D.z[k];if(e)return e[0]?e:null;return D.w[k]||null}
function single(g){return !/ או |[,(]/.test(g)}
function join(pre,e,p){var g=e[0],t=e[1];
 if(p==='ק')return g;
 if(p==='ד'){if(t==='n')return single(g)?'של '+g:'של־ ('+g+')';if(t==='v'||t==='p')return single(g)?'ש'+g:'ש־ ('+g+')';return 'ש־/של־ ('+g+')'}
 return single(g)?pre+g:pre+'־ ('+g+')'}
var ONE='ודלבכמק',TWO=['וד','ול','וב','וכ','ומ','וק','דל','דב','דכ','דמ','דק'];
function ok(p,e,abbr){if(p==='ו'||p==='ד')return true;if(abbr)return false;return p==='ק'?e[1]==='v':e[1]==='n'||e[1]==='p'}
function derive(k,z){
 if(D.blk[k]||k.length<4)return null;var p=k.charAt(0),b,e,i;
 if(ONE.indexOf(p)>=0){b=k.slice(1);e=!D.blk[b]&&one(b,z);if(e&&ok(p,e,/[״׳]/.test(b)))return join(p,e,p)}
 if(k.length>=5)for(i=0;i<TWO.length;i++)if(k.slice(0,2)===TWO[i]){b=k.slice(2);e=!D.blk[b]&&one(b,z);if(e&&ok(TWO[i].charAt(1),e,/[״׳]/.test(b))){var g=join(TWO[i].charAt(1),[e[0],e[1]],TWO[i].charAt(1));return TWO[i].charAt(0)==='ו'?(/^ש־|^של־|־ \(/.test(g)?'ו־ '+g:'ו'+g):'ש־ ('+g+')'}}
 return null}
G.word=function(w,mode){if(!D)return '';var k=core(w).c,z=mode==='zohar';if(!k||D.blk[k])return '';var e=one(k,z);return e?e[0]:derive(k,z)||''};
G.line=function(text,mode){
 if(!D)return [];var z=mode==='zohar',ws=String(text).split(/\s+/).filter(Boolean),cs=ws.map(core),out=[],i=0,j,k,c,l,m,e;
 while(i<ws.length){k=cs[i].c;m=null;
  if(k){c=(z&&D.pz[k]||[]).concat(D.pw[k]||[]);
   for(j=0;j<c.length&&!m;j++){l=c[j][0];if(i+l.length>ws.length)continue;for(e=1;e<l.length;e++)if(cs[i+e].c!==l[e]||cs[i+e-1].end)break;if(e===l.length)m=c[j]}}
  if(m){out.push({t:ws.slice(i,i+m[0].length).join(' '),g:m[1][0],n:m[0].length});i+=m[0].length}
  else{out.push({t:ws[i],g:k?G.word(ws[i],mode):'',n:1});i++}}
 return out};
G.count=function(text,mode){var a=G.line(text,mode),w=0,h=0;a.forEach(function(x){w+=x.n;if(x.g)h+=x.n});return {words:w,hit:h}};
G.html=function(text,mode){return '<span class="gl">'+G.line(text,mode).map(function(x){return '<span class="gw'+(x.g?' k':'')+'"><b>'+E(x.t)+'</b>'+(x.g?'<i>'+E(x.g)+'</i>':'')+'</span>'}).join(' ')+'</span>'};

/* ---------- ראשי תיבות ---------- */
var VAL={א:1,ב:2,ג:3,ד:4,ה:5,ו:6,ז:7,ח:8,ט:9,י:10,כ:20,ל:30,מ:40,נ:50,ס:60,ע:70,פ:80,צ:90,ק:100,ר:200,ש:300,ת:400};
/* מספר באותיות: ל״ז, קכ״ח, ב׳ */
function isGem(c){if(!/[״׳]/.test(c))return false;var s=c.replace(/[״׳]/g,''),i,v,last=1e4;if(!/^[א-ת]{1,4}$/.test(s))return false;if(s==='טו'||s==='טז')return true;for(i=0;i<s.length;i++){v=VAL[s.charAt(i)];if(!v||v>last||(v===last&&v<400))return false;last=v}return true}
G.isGem=isGem;
function gem(s){return s.length>1?s.slice(0,-1)+'״'+s.slice(-1):s+'׳'}
var PRE1='ודשבלכמה',PRE2=['וב','ול','וה','וש','וד','וכ','ומ','שב','שה','דב','דה','של','שמ','מה','בה','לה','כה'];
function bare1(c){return c.length>2&&PRE1.indexOf(c.charAt(0))>=0?c.slice(1):c}
function find(c,kind){
 var e=D.ab[c],p='',i;
 if(!e&&c.length>2&&PRE1.indexOf(c.charAt(0))>=0){e=D.ab[c.slice(1)];p=c.charAt(0)}
 if(!e&&c.length>3)for(i=0;i<PRE2.length&&!e;i++)if(c.slice(0,2)===PRE2[i]){e=D.ab[c.slice(2)];p=PRE2[i]}
 if(!e)return null;
 if(e[1]&&e[1]!==kind.charAt(0))return null;
 if(p&&e[2]&&!/^(ו|ד|ש|וד|וש)$/.test(p))return null;      /* מילות חיבור מקבלות רק ו, ד, ש */
 if(p&&/^ר׳$/.test(c.slice(p.length))&&/ה/.test(p))return null;
 return {e:e,p:p}}
G.expand=function(text,kind){
 if(kind==='label')return String(text||'').replace(/(דף )?([א-ת]{1,3}[׳״][א-ת]?) ע״([אב])/g,function(a,d,n,s){return 'דף '+n+' עמוד '+s+'׳'});
 if(!D||!text)return text||'';kind=kind||'commentary';
 var ts=String(text).split(/(\s+)/),cs=[],i;
 for(i=0;i<ts.length;i+=2){var t=ts[i],a=/^[(\[*]*/.exec(t)[0],b=/[)\]*.,:;!?]*$/.exec(t.slice(a.length))[0];cs.push({a:a,b:b,c:q(t.slice(a.length,t.length-b.length)),raw:t})}
 function prev(n){return n>0?cs[n-1]:null}function next(n){return n<cs.length-1?cs[n+1]:null}
 function numctx(n,sec){var p=prev(n),x=next(n),pc=p&&!/[.:]/.test(p.b)?p.c:'';
  if(pc&&(D.cn[pc]||D.cn[bare1(pc)]||!sec&&(isGem(pc)||isGem(bare1(pc))||/\d/.test(pc))))return true;
  if(x&&!/[.:]/.test(cs[n].b)&&(D.un[x.c]||D.un[bare1(x.c)]))return true;return false}
 var out=cs.map(function(o,n){
  var c=o.c,m,r=null;if(!/[״׳]/.test(c))return o.raw;
  if(kind==='halacha'&&(m=/^([ובלדשמכה]{0,2})סק״([א-ת]{1,3})$/.exec(c)))r=m[1]+'סעיף קטן '+gem(m[2]);
  else if(m=/^ע״([אב])$/.exec(c)){var p=prev(n);if(p&&isGem(p.c)&&!/[.:]/.test(p.b))r='עמוד '+m[1]+'׳'}
  else if(c==='ע״כ'||c==='וע״כ'){if(c==='ע״כ'&&(/[.:]/.test(o.b)||n===cs.length-1))r='עד כאן'}
  else if(c==='וז״ל')r='וזה לשונו';
  else if(c==='ר״ל'){var pp=prev(n);if(!(pp&&/אמר$|^דברי$|^לדעת$/.test(pp.c)))r='רוצה לומר'}
  else{var f=find(c,kind);
   if(f&&(f.e[3]||/ר׳$/.test(c))&&numctx(n,/^ס״[אבג]$/.test(c.slice(f.p.length))))f=null;
   if(f&&c.slice(f.p.length)==='ר״ח'&&/ה/.test(f.p))f=null;
   if(f&&c.slice(f.p.length)==='ז״ל'&&f.p)f=null;
   if(f)r=f.p+f.e[0]}
  return r==null?o.raw:o.a+r+o.b});
 for(i=0;i<out.length;i++)ts[i*2]=out[i];
 return ts.join('')};

/* ---------- פירוש שהולך לפי דיבור המתחיל (רש״י על הגמרא, משנה ברורה) ---------- */
function N(s){return String(s).replace(NIK,'').replace(/["'׳״.,:;?!()\[\]*\-–—]/g,' ').replace(/\s+/g,' ').trim()}
G.dh=function(s){s=String(s).replace(/^\(\S{1,4}\)\s*/,'');var m=/\s[–\-—]\s/.exec(s),d=m?s.slice(0,m.index):s.split(/[.:]/)[0];return N(d).split(' ').filter(function(w){return w&&!/^(ו?כו|וגו)$/.test(w)}).slice(0,6)};
/* הפירוש בנוי לפי סדר הקטעים. כל דיבור מחפשים מהמקום האחרון והלאה; מה שלא נמצא נשאר עם קודמו. */
G.align=function(segs,coms){
 var S=segs.map(function(s){return ' '+N(s)+' '}),cur=0,hit=0;
 var map=coms.map(function(c){var d=G.dh(c),tr,i,j,x;if(!d.length)return cur;
  tr=[[d.join(' '),S.length],[d.slice(0,3).join(' '),4],[d.slice(0,2).join(' '),3]];if(d[0].length>=3)tr.push([d[0],2]);
  for(i=0;i<tr.length;i++){x=tr[i][0];if(!x)continue;for(j=cur;j<Math.min(S.length,cur+tr[i][1]);j++)if(S[j].indexOf(' '+x+' ')>=0||(x.indexOf(' ')>0&&S[j].indexOf(' '+x)>=0)){cur=j;hit++;return j}}
  return cur});
 return {map:map,hit:coms.length?hit/coms.length:0}};

/* ---------- שמות בתוך פסוק ----------
   המקומות נמדדו על הטקסט המקורי עם הניקוד והטעמים. חותכים קודם, ורק אז מעבדים כל חתיכה. */
G.verse=function(s,marks,fmt,wrap){
 s=String(s);var out='',at=0;(marks||[]).slice().sort(function(a,b){return a[1]-b[1]}).forEach(function(m){
  if(m[1]<at||m[2]>s.length||m[2]<=m[1])return;out+=fmt(s.slice(at,m[1]))+wrap(m[0],fmt(s.slice(m[1],m[2])));at=m[2]});
 return out+fmt(s.slice(at))};
})();
