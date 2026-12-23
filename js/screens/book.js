/* ספר: תוכן העניינים, ודף הקריאה. מתחת לכל פסוק רש״י ותרגום בנגיעה; בגמרא ובזוהר "מילה במילה" מהמילון שלנו.
   הטקסט המקודש לא משתנה אף פעם. ראשי תיבות נפתחים רק במפרשים ובהלכה, ואפשר לחזור לכתיב המקוצר. */
(function(){
'use strict';
var ui=OR.ui,A=OR.art,E=OR.esc,St=OR.store,P=OR.pardes,G=OR.gloss,gem=function(n){return P.gem(n)};
var LN={'Public Domain':'נחלת הכלל','CC0':'נחלת הכלל (CC0)'};
function lab(s){return G.expand(s,'label')}
function seenSet(id){var o={};(St.get('seenb',{})[id]||[]).forEach(function(c){o[c]=1});return o}
function markSeen(id,c){var o=Object.assign({},St.get('seenb',{})),a=(o[id]||[]).slice();if(a.indexOf(c)<0){a.push(c);o[id]=a;St.set('seenb',o)}}
function setAt(id,c,u){var o=Object.assign({},St.get('bookat',{})),k;o[id]={c:c,u:u||1,at:Date.now()};k=Object.keys(o);if(k.length>40)k.sort(function(a,b){return o[a].at-o[b].at}).slice(0,k.length-40).forEach(function(x){delete o[x]});St.set('bookat',o)}
function miss(t,s){return {t:'',tab:'pardes',html:ui.top('')+ui.empty(t,s||'',ui.a('pardes','לפרדס','btn'))}}
function editions(id){var l=OR.editions?OR.editions(id):[];if(!l.length)return '';
 return '<details class="fold bk-ed"><summary>על המהדורה</summary><div class="srcs">'+l.map(function(e){return '<span class="srcx">'+E(e[0])+' · '+E(LN[e[2]]||e[2]||'')+'</span>'}).join('')+ui.a('credits','כל המהדורות והרישיונות')+'</div></details>'}

/* ---------- איזה ספר זה ---------- */
var SACRED=/^(tanakh|mishnah|tosefta|bavli|yerushalmi_talmud|minor|ein_yaakov|zohar|bahir|rabbah|tanchuma|halachic|shocher_tov|pirkei_dre|pesikta|yalkut_shimoni|siddur|selichot|seder|onkelos|yonatan|ketuvim|megillot|tyonatan|yerushalmi)$/;
function kindOf(b){return b.series==='tanakh'?'tanakh':b.series==='mishnah'?'mishna':b.series==='bavli'?'bavli':b.series==='zohar'?'zohar':b.series==='shulchan_aruch'?'sa':'plain'}
/* באיזה ספרים פותחים ראשי תיבות */
function abbrKind(S,b){if(SACRED.test(b.series))return '';var g=S.series[b.series].group;return g==='halacha'?'halacha':'commentary'}
function glossMode(b){return b.series==='zohar'?'zohar':/^(bavli|yerushalmi_talmud|minor|ein_yaakov)$/.test(b.series)?'talmud':''}
function eras(b){return /^(mishnah|tosefta)$/.test(b.series)?['zugot','tannaim']:/^(bavli|yerushalmi_talmud|minor|ein_yaakov|rabbah|tanchuma|halachic|shocher_tov|pirkei_dre|pesikta|yalkut_shimoni|zohar)$/.test(b.series)?['tannaim','amoraim']:OR.erasOf([[0,'book/'+b.id]])}
/* הפירושים שנפתחים מתחת לכל קטע. unit: שורה מול שורה. dh: לפי דיבור המתחיל */
var AUX={tanakh:[['rashi','רש״י',['rashi'],'unit'],['targum','תרגום',['onkelos','yonatan','ketuvim','megillot'],'unit']],
 mishna:[['bart','ברטנורא',['bartenura'],'unit'],['pm','רמב״ם',['pm'],'unit']],
 bavli:[['biur','ביאור',['steinsaltz'],'same'],['rashi','רש״י',['rashi_talmud'],'dh']],
 sa:[['mb','משנה ברורה',['mishna_berura'],'dh']]};
function auxOf(S,b){return (AUX[kindOf(b)]||[]).map(function(a){var x=a[2][0]==='steinsaltz'?S.byId['st'+b.id]:S.books.filter(function(y){return y.base===b.id&&a[2].indexOf(y.series)>=0})[0];
 return x?{k:a[0],t:a[1],id:x.id,mode:a[3],book:x}:null}).filter(Boolean)}

/* ================= תוכן העניינים ================= */
var NUM=/^(פרק|סימן|פרשה|מזמור|רמז|פיסקה|פיסקא|מצווה|הלכה|אות|שער|מאמר|תורה|דרוש|כלל|שורש) ([א-ת]{1,4}[׳״][א-ת]?)$/,DAF=/^דף ([א-ת״׳]+) ע״([אב])$/;
var PL={'פרק':'פרקים','סימן':'סימנים','פרשה':'פרשות','מזמור':'מזמורים','רמז':'רמזים','פיסקה':'פסקאות','פיסקא':'פסקאות','מצווה':'מצוות','הלכה':'הלכות','אות':'אותיות','שער':'שערים','מאמר':'מאמרים','תורה':'תורות','דרוש':'דרושים','כלל':'כללים','שורש':'שורשים'};
var PARASHA='בראשית,1,1,1|נח,1,6,9|לך לך,1,12,1|וירא,1,18,1|חיי שרה,1,23,1|תולדות,1,25,19|ויצא,1,28,10|וישלח,1,32,4|וישב,1,37,1|מקץ,1,41,1|ויגש,1,44,18|ויחי,1,47,28|שמות,2,1,1|וארא,2,6,2|בא,2,10,1|בשלח,2,13,17|יתרו,2,18,1|משפטים,2,21,1|תרומה,2,25,1|תצוה,2,27,20|כי תשא,2,30,11|ויקהל,2,35,1|פקודי,2,38,21|ויקרא,3,1,1|צו,3,6,1|שמיני,3,9,1|תזריע,3,12,1|מצורע,3,14,1|אחרי מות,3,16,1|קדושים,3,19,1|אמור,3,21,1|בהר,3,25,1|בחוקותי,3,26,3|במדבר,4,1,1|נשא,4,4,21|בהעלותך,4,8,1|שלח,4,13,1|קרח,4,16,1|חוקת,4,19,1|בלק,4,22,2|פינחס,4,25,10|מטות,4,30,2|מסעי,4,33,1|דברים,5,1,1|ואתחנן,5,3,23|עקב,5,7,12|ראה,5,11,26|שופטים,5,16,18|כי תצא,5,21,10|כי תבוא,5,26,1|ניצבים,5,29,9|וילך,5,31,1|האזינו,5,32,1|וזאת הברכה,5,33,1'.split('|').map(function(x){return x.split(',')});
function contents(S,b,se,nx){var rc=OR.rc?OR.rc.book(b.id):{};
 var h=S.heads(b.id),blocks=[],cur=null,i,x,k,pre,lastp,m,parts=[],lastPre='';
 function cls(n){return (rc[n]?'d':se[n]?'r':'')+(n===nx?' nx':'')}
 for(i=0;i<h.length;i++){x=h[i];k=x.lastIndexOf(' · ');pre=k<0?'':x.slice(0,k);lastp=k<0?x:x.slice(k+3);
  var d=DAF.exec(lastp),n=!d&&NUM.exec(lastp),type=d?'daf':n?'grid:'+n[1]:'rows';
  if(b.series==='tanakh'){type='grid:'+(b.id==='psalms'?'מזמור':'פרק');n=[0,0,gem(i+1)]}
  if(!cur||cur.pre!==pre||cur.type!==type){cur={pre:pre,type:type,it:[]};blocks.push(cur)}
  cur.it.push(d?[i+1,d[1],d[2]]:n?[i+1,n[2]]:[i+1,lastp])}
 blocks.forEach(function(B){var head='',kind=B.type.slice(5);
  if(B.pre!==lastPre){head='<h3 class="ch-h">'+E(B.pre)+'</h3>';lastPre=B.pre}
  if(B.type==='daf'){var by=[],q=null;B.it.forEach(function(y){if(!q||q.d!==y[1]){q={d:y[1],a:0,b:0};by.push(q)}q[y[2]==='א'?'a':'b']=y[0]});
   parts.push(head+'<div class="dafs">'+by.map(function(q){return '<div class="df"><b>'+E(q.d)+'</b>'+(q.a?ui.a('book/'+b.id+'/'+q.a,'א׳'+(rc[q.a]?OR.rc.mark(rc[q.a]):''),cls(q.a),'דף '+q.d+' עמוד א׳'+(rc[q.a]?', '+OR.rc.times(rc[q.a],'למדת'):'')):'<i></i>')+(q.b?ui.a('book/'+b.id+'/'+q.b,'ב׳'+(rc[q.b]?OR.rc.mark(rc[q.b]):''),cls(q.b),'דף '+q.d+' עמוד ב׳'+(rc[q.b]?', '+OR.rc.times(rc[q.b],'למדת'):'')):'<i></i>')+'</div>'}).join('')+'</div>')}
  else if(B.type!=='rows'){parts.push(head+(blocks.length>1||B.it.length>1?'<p class="ch-k">'+E(PL[kind]||'')+'</p>':'')+'<div class="cells">'+B.it.map(function(y){return ui.a('book/'+b.id+'/'+y[0],E(y[1])+(rc[y[0]]?OR.rc.mark(rc[y[0]]):''),cls(y[0]),kind+' '+y[1]+(rc[y[0]]?', '+OR.rc.times(rc[y[0]]):''))}).join('')+'</div>')}
  else for(m=0;m<B.it.length;m+=60)parts.push((m?'':head)+'<div class="rows ch-r">'+B.it.slice(m,m+60).map(function(y){return ui.a('book/'+b.id+'/'+y[0],'<span class="rt"><b>'+E(lab(y[1]))+'</b></span>'+(rc[y[0]]?'<span class="re rd">'+OR.rc.mark(rc[y[0]])+E(OR.rc.times(rc[y[0]]))+'</span>':se[y[0]]?'<span class="re">נפתח</span>':'')+OR.i('next',16,'go'),'row '+cls(y[0]))}).join('')+'</div>')});
 return parts}

function bookPage(S,b){
 var id=b.id,h=S.heads(id),se=seenSet(id),at=(St.get('bookat',{})[id])||null,mx=0,nx=0,k=A.book(id),g=OR.pd&&OR.pd.gateOf(S,b),c;
 for(c in se)mx=Math.max(mx,+c);nx=mx&&mx<h.length?mx+1:0;
 if(h.length===1)return OR.goTo('book/'+id+'/1');
 var parts=contents(S,b,se,nx),first=[],n=0,rest;
 while(parts.length&&n<5200){n+=parts[0].length/40;first.push(parts.shift())}rest=parts;
 var go=at?ui.a('book/'+id+'/'+at.c+(at.u>1?'/'+at.u:''),'להמשיך: '+E(lab(tailOf(h[at.c-1]||''))),'btn'):ui.a('book/'+id+'/1',OR.T('להתחיל מההתחלה','להתחיל מההתחלה'),'btn');
 var chips=b.shelf==='tanakh'&&b.sub==='torah'&&!b.base?'<div class="chips line bk-par">'+PARASHA.filter(function(p){return 't'+p[1]===id}).map(function(p){return ui.chip({to:'book/'+id+'/'+p[2]+(p[3]>1?'/'+p[3]:''),t:p[0]})}).join('')+'</div>':'';
 return OR.need('credits').catch(function(){}).then(function(){return {t:b.t,tab:'pardes',html:ui.top(b.t,{sub:[g&&g.t,OR.pd.size(S,id)].filter(Boolean).join(' · ')})+OR.trail.html()+
  (k?'<div class="ph" style="height:132px">'+A.pic(k,{eager:1})+'</div>'+ui.band():'')+
  '<div class="sec bk-top"><div class="bk-go">'+go+(nx&&(!at||at.c!==nx)?ui.a('book/'+id+'/'+nx,'הבא שעוד לא נפתח','btn lite'):'')+'</div>'+(chips?'<p class="ch-k">לפי פרשה</p>'+chips:'')+'</div>'+
  '<div class="sec bk-toc" id="toc">'+first.join('')+(rest.length?'<div class="bk-more">'+ui.wait('עוד רגע')+'</div>':'')+'</div><div class="sec">'+editions(id)+'</div>',
  after:function(root){if(!rest.length)return;var box=OR.$('.bk-more',root),io;
   function more(){var s='',m=0;while(rest.length&&m<4000){m+=rest[0].length/40;s+=rest.shift()}box.insertAdjacentHTML('beforebegin',s);if(!rest.length){box.remove();if(io)io.disconnect()}}
   if(window.IntersectionObserver){io=new IntersectionObserver(function(e){if(e[0].isIntersecting)more()},{rootMargin:'600px'});io.observe(box)}else while(rest.length)more()}}})}
function tailOf(h){var a=h.split(' · ');return a.length>2?a.slice(-2).join(' · '):h}
OR.goTo=function(p){setTimeout(function(){OR.go(p,true)},0);return {t:'',trail:false,tab:'pardes',html:ui.wait()}};

/* ================= דף הקריאה ================= */
var R=null; /* הדף הפתוח: {S,b,id,c,rows,kind,aux:{k:{t,id,rows|map}},abbr,gm} */
function body(s,kind,plain){ /* פירוש: דיבור המתחיל מודגש, ראשי תיבות פתוחים */
 s=String(s==null?'':s);if(kind&&R.abbrOn)s=G.expand(s,kind);
 return s.split('\n').filter(Boolean).map(function(l){var m=plain?null:/^(\([א-ת]{1,4}\) )?([^.:–\-]{2,60}?)(\.| [–\-] )/.exec(OR.bare(l)),t=OR.txt(l);
  if(m&&m[2].split(' ').length<=9){var cut=cutAt(l,m[0].length-m[3].length);t='<b class="dh">'+OR.txt(l.slice(0,cut))+'</b>'+OR.txt(l.slice(cut))}
  return '<p>'+t+'</p>'}).join('')}
/* מקום בטקסט המנוקד שמתאים למקום בטקסט בלי ניקוד */
function cutAt(s,n){var i=0,k=0;while(i<s.length&&k<n){if(!/[\u0591-\u05BD\u05BF\u05C1\u05C2\u05C4\u05C5\u05C7]/.test(s.charAt(i)))k++;i++}while(i<s.length&&/[\u0591-\u05BD\u05BF\u05C1\u05C2\u05C4\u05C5\u05C7]/.test(s.charAt(i)))i++;return i}
function unitText(i){
 var s=String(R.rows[i]==null?'':R.rows[i]),b=R.b,h;
 if(R.kind==='tanakh'){var seenN=R.seenN;
  return G.verse(s,OR.namesAt?OR.namesAt(R.id,R.c,i+1):[],function(x){return OR.txt(x,{teamim:true})},function(pid,x){var q=seenN[pid];seenN[pid]=1;return '<a class="nm'+(q?' q':'')+'" href="#person/'+E(pid)+'" data-do="peek:'+E(pid)+'">'+x+'</a>'})}
 if(R.kind==='sa'&&!i&&s.indexOf('\n')>0)s=s.slice(s.indexOf('\n')+1);
 if(R.abbr&&R.abbrOn)s=G.expand(s,R.abbr);
 h=OR.txt(s).replace(/\n/g,'<br>');
 return OR.linkNames&&R.ctx?OR.linkNames(h,R.ctx):h}
function btn(k,t,on){return ui.b('ux:'+k,E(t),'ubt'+(on?' on':''),'',' aria-expanded="'+!!on+'"')}
function has(k,i){var a=R.aux[k];if(!a)return false;if(a.map)return !!(a.by[i]&&a.by[i].length);var x=a.rows&&a.rows[i];return !!(x&&String(x).trim())}
function panel(k,i){
 var a=R.aux[k],h='',t='';
 if(k==='gloss'){t='מילה במילה';h='<div class="glw">'+G.html(OR.bare(String(R.rows[i])),R.gm==='zohar'?'zohar':'')+'</div><p class="ux-n">פירוש של כל מילה לעצמה, מהמילון של הסידור. מילה שאין עליה פירוש נשארת כמו שהיא.</p>'}
 else if(a){t=a.t;
  if(k==='targum')h='<div class="ux-tg">'+OR.txt(String(a.rows[i]))+'</div>';
  else h=a.map?a.by[i].map(function(j){return body(a.rows[j],a.kind)}).join(''):body(a.rows[i],a.kind,k==='biur');
  if(OR.linkNames&&k!=='targum')h=OR.linkNames(h,{e:k==='biur'||R.kind==='bavli'||R.kind==='mishna'?['tannaim','amoraim']:['tannaim','amoraim','rishonim']});
  h+='<p class="ux-n">'+ui.a('book/'+a.id+'/'+(a.c+1)+(a.map?'':'/'+(i+1)),E(a.book.t)+' · לדף המלא')+'</p>'}
 return '<div class="ux" data-k="'+k+'"><h4>'+E(t)+'</h4>'+h+'</div>'}
function unit(i){
 var c=R.c,u=i+1,k=R.kind,bs='',open='',gl=false,s=String(R.rows[i]==null?'':R.rows[i]);
 Object.keys(R.aux).forEach(function(x){if(has(x,i))bs+=btn(x,R.aux[x].t)});
 if(R.gm){var n=G.count(OR.bare(s),R.gm==='zohar'?'zohar':'');gl=n.hit>=2&&n.hit/n.words>=.08||n.hit===1&&n.words<=6;if(gl){bs+=btn('gloss','מילה במילה',R.glossAll);if(R.glossAll)open=panel('gloss',i)}}
 if(R.more)bs+=btn('more','עוד');
 var hd='';if(k==='sa'&&!i&&s.indexOf('\n')>0){hd='<h2 class="sa-h">'+OR.txt(R.abbrOn?G.expand(s.slice(0,s.indexOf('\n')),'halacha'):s.slice(0,s.indexOf('\n'))).replace(/:$/,'')+'</h2>';R.cut0=s.indexOf('\n')+1}
 return hd+'<p class="l" data-l="'+c+'.'+u+'">'+(k==='tanakh'||k==='mishna'||k==='sa'?'<span class="vn">'+gem(u)+'</span>':'')+unitText(i)+'</p>'+(bs?'<div class="ub" data-u="'+i+'">'+bs+'</div>':'')+open}
OR.act.ux=function(k,el){
 if(!R)return;var row=el.closest('.ub'),i=+row.dataset.u,x,n;
 if(k==='more')return more(i);
 for(n=row.nextElementSibling;n&&n.classList.contains('ux');n=n.nextElementSibling)if(n.dataset.k===k)x=n;
 if(x){x.remove();el.classList.remove('on');el.setAttribute('aria-expanded','false');return}
 var bs=[].map.call(row.querySelectorAll('.ubt'),function(e){return e.dataset.do.slice(3)}),ref=row;
 for(n=row.nextElementSibling;n&&n.classList.contains('ux');n=n.nextElementSibling)if(bs.indexOf(n.dataset.k)<bs.indexOf(k))ref=n;
 ref.insertAdjacentHTML('afterend',panel(k,i));el.classList.add('on');el.setAttribute('aria-expanded','true')};

/* ---------- "עוד": ארבעת השערים, באיזו תפילה, ואיפה עוד זה מובא ---------- */
function more(i){
 var path='book/'+R.id+'/'+R.c+'/'+(i+1),S=R.S,me=OR.me();var r0=R;
 OR.sheet('עוד על המקום הזה',ui.wait(),{cls:'bk-sh'});
 Promise.all([P.of(path,{all:true}),P.label(path)]).then(function(r){
  if(R!==r0)return;
  var o=r[0],sec=[],g,seenK={};
  if(R.kind==='tanakh'){for(g in P.gates)if(o.gates[g].length)sec.push({t:P.gates[g],it:o.gates[g],n:o.totals[g]});
   var pr=o.inPrayer.filter(function(x){return x.rite===me.rite});if(!pr.length)pr=o.inPrayer;pr=pr.filter(function(x){var key=x.rite+'-'+(x.key==='other'?x.label:x.key);if(seenK[key])return false;return seenK[key]=1});
   if(pr.length)sec.push({t:'בתפילה',full:'באיזו תפילה אומרים את זה',it:pr.map(function(x){return {path:x.path,label:OR.rites[x.rite]+' · '+x.label,snippetPath:x.path,at:x.at}})});
   if(o.cited.length)sec.push({t:'מובא גם',full:'איפה עוד זה מובא',it:o.cited,n:o.totals.cited})}
  else{
   var cm=S.books.filter(function(x){return x.base===R.id&&!Object.keys(R.aux).some(function(k){return R.aux[k].id===x.id})}).map(function(x){var ci=S.heads(x.id).indexOf(S.heads(R.id)[R.c-1]);return ci<0?null:{path:'book/'+x.id+'/'+(ci+1)+(R.kind==='mishna'?'/'+(i+1):''),label:x.t,snippetPath:R.kind==='mishna'?'book/'+x.id+'/'+(ci+1)+'/'+(i+1):'',at:0,need:R.kind==='mishna'}}).filter(Boolean);
   if(cm.length)sec.push({t:'מפרשים',it:cm});
   if(o.verses.length)sec.push({t:'פסוקים',full:'הפסוקים שמובאים כאן',it:o.verses});
   if(o.sources.length)sec.push({t:'מקורות',full:'המקורות שנזכרים כאן',it:o.sources});
   if(o.cited.length)sec.push({t:'מובא גם',full:'איפה עוד זה מובא',it:o.cited})}
  if(!sec.length&&R.kind==='tanakh'){var context=P.pardesChapterContext(S,path);if(context)sec.push(context)}
  if(!sec.length)return OR.sheet(lab(r[1]),'<p class="sub">עוד לא מצאנו לזה קישורים.</p>');
  var on=0;
  function list(){var s=sec[on],show=s.it.slice(0,s.shown||(s.shown=10));
   return '<div class="chips line">'+sec.map(function(x,j){return ui.chip({act:'mgate:'+j,t:x.t,on:j===on})}).join('')+'</div>'+(s.full?'<p class="sub" style="margin:10px 0 0">'+E(s.full)+'</p>':'')+
    '<div class="ml">'+show.map(function(x,j){return ui.a(x.path,'<small>'+E(lab(x.label))+'</small><p data-s="'+j+'"></p>','vs')}).join('')+'</div>'+(s.it.length>show.length?ui.b('mmore','עוד '+(s.it.length-show.length),'btn lite sm'):'')}
  function fill(root){var s=sec[on],my=on,q=Promise.resolve();s.it.slice(0,s.shown).forEach(function(x,j){
    q=q.then(function(){if(on!==my||x.sn!=null)return;var p=P.parse(x.snippetPath||x.path);if(!p||!p.c){x.sn='';return}
     return OR.pack(p.id).then(function(rows){var t=(rows[p.c-1]||[]),v=p.u?t[p.u-1]:Array.isArray(t)?t[0]:t,w=OR.bare(String(v||'')).replace(/\n/g,' ').split(/\s+/);x.sn=(x.at?'… ':'')+w.slice(x.at||0,(x.at||0)+24).join(' ')+(w.length>(x.at||0)+24?' …':'')},function(){x.sn=''})})
     .then(function(){var e=root.querySelector('[data-s="'+j+'"]');if(on!==my||!e)return;if(x.sn)e.textContent=x.sn;else if(x.need)e.closest('a').remove();else e.remove()})})}
  var sh=OR.sheet(lab(r[1]),list(),{cls:'bk-sh'}),sb=OR.$('.sb',sh);fill(sb);
  OR.act.mgate=function(v){on=+v;sb.innerHTML=list();fill(sb)};OR.act.mmore=function(){sec[on].shown+=12;sb.innerHTML=list();fill(sb)}
 }).catch(function(){if(R!==r0)return;OR.sheet('עוד על המקום הזה','<p class="sub">לא הצלחנו לפתוח. אפשר לנסות שוב.</p>')})}

/* ---------- תפריט הדף ---------- */
OR.act.rdmenu=function(){
 if(!R)return;var ch=false;
 function sw(k,t,v){return '<label class="sw"><span>'+t+'</span><input type="checkbox" data-set="'+k+'"'+(v?' checked':'')+'></label>'}
 var links=[ui.row({to:'book/'+R.id,icon:OR.i('list',22),t:'תוכן הספר',s:R.b.t})].concat(Object.keys(R.aux).map(function(k){var a=R.aux[k];return ui.row({to:'book/'+a.id+'/'+(a.c+1),icon:OR.i('book',22),t:a.book.t,s:'כל הדף ברצף'})}));
 R.tops.forEach(function(a){links.push(ui.row({to:'book/'+a.id+'/'+(a.c+1),icon:OR.i('book',22),t:a.book.t,s:'כל הדף ברצף'}))});
 var s=OR.sheet('הדף הזה','<div class="rdset">'+(R.abbr?sw('abbr','כתיב מקוצר, כמו בדפוס',!R.abbrOn):'')+(R.gm?sw('glossall','מילה במילה בכל הדף',R.glossAll):'')+'</div>'+ui.rows(links),{close:function(){s.onchange=null;if(ch)OR.render(true)}});
 s.onchange=function(e){var k=e.target.dataset.set;if(k==='abbr')St.set('abbr',!e.target.checked);else if(k==='glossall')St.set('glossall',e.target.checked);else return;ch=true}};

function reader(S,b,c,u){
 var id=b.id,heads=S.heads(id),kind=kindOf(b),aux=auxOf(S,b),tnk=kind==='tanakh';
 if(!(c>=1&&c<=heads.length))return miss('המקום הזה לא נמצא','',0);
 var loads=aux.map(function(a){return OR.pack(a.id).catch(function(){return null})});
 return Promise.all([OR.pack(id),G.ready().catch(function(){}),OR.need('people').catch(function(){}),tnk?OR.need('names').catch(function(){}):0,OR.need('credits').catch(function(){}),Promise.all(loads)]).then(function(r){
  var rows=r[0][c-1];if(rows==null)return miss('המקום הזה לא נמצא');if(!Array.isArray(rows))rows=[rows];
  R={S:S,b:b,id:id,c:c,rows:rows,kind:kind,aux:{},tops:[],seenN:{},abbr:abbrKind(S,b),abbrOn:St.get('abbr',true)!==false,gm:OR.sets.gloss?glossMode(b):'',glossAll:!!St.get('glossall',false),more:/^(tanakh|mishna|bavli|sa)$/.test(kind)};
  aux.forEach(function(a,i){var p=r[5][i],ci,x;if(!p)return;ci=S.heads(a.id).indexOf(heads[c-1]);x=ci<0?null:p[ci];if(!x||!x.length)return;
   a.c=ci;a.rows=x;a.kind=OR.sets.gloss?abbrKind(S,a.book):'';
   if(a.mode==='same'&&x.length!==rows.length)return;
   if(a.mode==='dh'){var al=G.align(rows,x);if(al.hit<.6){R.tops.push(a);return}a.map=al.map;a.by=rows.map(function(){return []});al.map.forEach(function(s,j){a.by[s].push(j)})}
   R.aux[a.k]=a});
  var all=rows.join(' ');R.ctx=!tnk&&OR.nameScan&&OR.sets.people?OR.nameScan(OR.bare(all).slice(0,60000),{e:eras(b)}):null;if(R.ctx)R.ctx.seen={};
  var title=b.t,sub=lab(tailOf(heads[c-1])),key='book/'+id+'/'+c,last=u||1,html='',i;
  for(i=0;i<rows.length;i++)html+=unit(i);
  var prev=c>1?ui.a('book/'+id+'/'+(c-1),OR.i('next',16)+'<span><small>הקודם</small>'+E(lab(tailOf(heads[c-2])))+'</span>','pv'):'<span></span>',next=c<heads.length?ui.a('book/'+id+'/'+(c+1),'<span><small>הבא</small>'+E(lab(tailOf(heads[c])))+'</span>'+OR.i('next',16),'nx'):'<span></span>';
  return {t:title+(sub&&sub!==title?' · '+sub:''),tab:'pardes',kind:'text',cls:St.get('nikud',true)===false?'nonikud':'',
   html:ui.top(title,{sub:sub===title?'':sub,tools:OR.read.tools()+ui.b('rdmenu',OR.i('list',21),'ib','הדף הזה')})+OR.read.bar+OR.trail.html()+
    (R.tops.length?'<div class="bk-tops">'+R.tops.map(function(a){return ui.a('book/'+a.id+'/'+(a.c+1),E(a.book.t)+OR.i('next',14),'more')}).join('')+'</div>':'')+
    '<div class="txt rd rd-'+kind+(tnk?'':' rd-p')+'">'+html+'</div>'+(OR.rc?OR.rc.end(key,{verb:/^(mishna|bavli|sa)$/.test(kind)?'למדתי':'קראתי'}):'')+'<nav class="pn">'+prev+next+'</nav><div class="bk-th"></div><div class="sec">'+editions(id)+'</div>',
   after:function(root){
    var ready=!(u>1);markSeen(id,c);setAt(id,c,u);
    OR.read.attach(root,{key:key,title:title+(sub?' '+sub:''),fresh:!!u,resume:true,online:function(l){if(ready)last=+String(l).split('.')[1]||1}});
    if(u){var t=root.querySelector('.l[data-l="'+c+'.'+u+'"]');if(t&&u>1)setTimeout(function(){t.scrollIntoView({block:'start'});t.classList.add('here');setTimeout(function(){t.classList.remove('here')},2600);setTimeout(function(){ready=true},250)},60);else ready=true}
    thread(root,S,b,c,u)},
   leave:function(){setAt(id,c,last);OR.read.detach();R=null}}})}
function roleOf(S,id){var b=S.byId[id],g=b&&S.series[b.series].group;return {tanakh:'mikra',mefarshim:'pshat',mishnah:'chazal',talmud:'chazal',rishonim:'chazal',midrash:'chazal',halacha:'halacha',kabbala:'sod',hasidut:'sod',prayer:'tefila'}[g]||'more'}
/* החוט: ההמשך המעניין, הפסוק שמתחת לפירוש, ומה שקשור */
function thread(root,S,b,c,u){
 var path='book/'+b.id+'/'+c+(u||b.series==='tanakh'?'/'+(u||1):''),was=OR.trail.list().map(function(x){return x.p});
 Promise.all([P.next(path,was).catch(function(){return null}),b.base?P.base('book/'+b.id+'/'+c).catch(function(){return null}):null]).then(function(r){
  var nx=r[0],first=[];
  if(r[1])first.push({role:roleOf(S,b.base),t:OR.bookName(b.base)+' · '+lab(tailOf(S.heads(b.id)[c-1])),s:'הטקסט שעליו נכתב הפירוש',to:r[1]});
  if(nx&&nx.path&&nx.path.indexOf('book/'+b.id+'/')!==0)first.push({role:roleOf(S,nx.path.split('/')[1]),t:lab(nx.label||''),s:nx.why||'',to:nx.path});
  return OR.threadOf('book/'+b.id+'/'+c,first,{max:5,skip:[path]})}).then(function(h){var e=OR.$('.bk-th',root);if(e&&h)e.innerHTML=h}).catch(function(){})}

OR.screen('book',function(a){
 return OR.need('shelf').then(function(S){var b=S.byId[a[0]];if(!b)return miss('הספר לא נמצא','');
  if(!a[1])return G.ready().catch(function(){}).then(function(){return bookPage(S,b)});
  return reader(S,b,+a[1],a[2]?+a[2]:0)})});
})();
