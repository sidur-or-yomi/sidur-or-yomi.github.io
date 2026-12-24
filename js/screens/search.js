/* חיפוש אחד לכל הסידור.
   1. ״כנראה חיפשת״: מה האדם רוצה עכשיו (הטבלה ב-find-intents.js)
   2. קטגוריות: כל אחת עם מספר, שלוש שורות, ו״עוד״ שנפתח במקום
   3. סולחים על כתיב: קודם התאמה מדויקת, אחר כך תחילת מילה, ורק בסוף ניחוש
   נשמר במכשיר: find.recent (חיפושים אחרונים), find.pick (מה נבחר לכל שאילתה) */
(function(){
'use strict';
var ui=OR.ui,E=OR.esc,St=OR.store,N=OR.intents,q0='',open={},view=null,seq=0;

/* ================= מילים ================= */
function nz(s){return OR.norm(String(s||'').replace(/[־\-–\/]/g,' ').replace(/[^\u0590-\u05ffa-zA-Z0-9 .:]/g,' '))}
var STOP={};'את של על עמ אני אנחנו רוצה איכ כיצד מה זה זו יש לי לנו כל אפשר לעשות למצוא איפה עוד נא גמ הוא היא אמ כי צריכ צריכה מתי כמה מי היה היתה הייתה קישור לינק בבקשה תראה תביא לחפש חיפוש או אצל בשביל פעמימ מוזכר מוזכרת מופיע מופיעה נזכר נזכרת אומר אומרימ אומרת'.split(' ').forEach(function(x){STOP[x]=1});
var TITLE={'רבי':1,'הרב':1,'רב':1,'מרנ':1,'חכמ':1,'רבנו':1,'רבינו':1,'האדמור':1,'ר':1,'רבנ':1};
function toks(k){var w=k.split(' ').filter(function(x){return x}),c=w.filter(function(x){return !STOP[x]&&x.length>1});if(!c.length)c=w.filter(function(x){return x.length>1});if(!c.length)c=w;var d=c.filter(function(x){return !TITLE[x]});return d.length?d:c}
/* שלד: בלי אם קריאה בתוך המילה. ״ציצת״ ו״ציצית״ אותו שלד */
function skel(w){return w.charAt(0)+w.slice(1).replace(/[יו]/g,'').replace(/אה?$/,'ה')}
var SND={'ט':'ת','ק':'כ','ח':'כ','ע':'א','ש':'ס','ו':'ב'};
function sound(w){return skel(w.replace(/ו/g,function(c,i){return i?'':c})).replace(/[טקחעשו]/g,function(c){return SND[c]})}
/* כל האותיות של א׳ נמצאות בב׳ לפי הסדר */
function sub(a,b){for(var i=0,j=0;j<b.length&&i<a.length;j++)if(a[i]===b[j])i++;return i===a.length}
function tail(a,i,b,j){if(a.length-i!==b.length-j)return false;for(;i<a.length;i++,j++)if(a.charCodeAt(i)!==b.charCodeAt(j))return false;return true}
function off1(a,b){var d=a.length-b.length,i=0;if(d>1||d<-1)return false;while(i<a.length&&i<b.length&&a.charCodeAt(i)===b.charCodeAt(i))i++;
 return d>0?tail(a,i+1,b,i):d<0?tail(a,i,b,i+1):tail(a,i+1,b,i+1)||a[i]===b[i+1]&&a[i+1]===b[i]&&tail(a,i+2,b,i+2)}
var PRE=/^[ובלמשכ]/;

/* ================= אינדקס ================= */
/* מסמך: {g קבוצה, t שם, k [ניסוחים], p דירוג, row() שורה}. כל מילה מצביעה על המסמכים שהיא מופיעה בהם */
function Ix(){this.words=[];this.at={};this.post={};this.sk={};this.sn={};this.sorted=null;this.docs=[]}
Ix.prototype.word=function(w){if(!this.post[w]){this.post[w]=[];this.words.push(w);var s=skel(w),p=sound(w);(this.sk[s]=this.sk[s]||[]).push(w);(this.sn[p]=this.sn[p]||[]).push(w);this.sorted=null}return this.post[w]};
Ix.prototype.add=function(d,body){
 var me=this,i=this.docs.length,seen={};d.k=d.k.map(nz).filter(function(x,j,a){return x&&a.indexOf(x)===j});d.i=i;this.docs.push(d);
 d.k.forEach(function(f,j){f.split(' ').forEach(function(w){if(w.length>1&&!seen[w]){seen[w]=1;me.word(w).push(i*3+(j&&!d.eq?1:0))}})});
 (body||[]).forEach(function(b){nz(b).split(' ').forEach(function(w){if(w.length>2&&!seen[w]&&!STOP[w]){seen[w]=1;me.word(w).push(i*3+2)}})})};
/* כל המילים שמתאימות למילה אחת, עם ציון. 100 זהה, 84 תחילת מילה, מתחת ל־72 ניחוש */
Ix.prototype.match=function(q,fz){
 var me=this,o={},put=function(w,s){if(me.post[w]&&!(o[w]>=s))o[w]=s},L=q.length,a,lo,hi,m,i,w,b,strong=false;
 if(!this.sorted){this.sorted=this.words.slice().sort();this.len={};this.fst={};this.sorted.forEach(function(w){(me.len[w.length]=me.len[w.length]||[]).push(w);(me.fst[w[0]]=me.fst[w[0]]||[]).push(w)})}a=this.sorted;
 function starts(p,s,ex){lo=0;hi=a.length;while(lo<hi){m=lo+hi>>1;if(a[m]<p)lo=m+1;else hi=m}for(;lo<a.length&&a[lo].indexOf(p)===0;lo++)if(a[lo]!==p||ex)put(a[lo],s+6*p.length/a[lo].length)}
 if(me.post[q]){o[q]=100;strong=true}
 put('ה'+q,95);if(q[0]==='ה'&&L>3)put(q.slice(1),93);
 if(L>1)starts(q,84);
 if(L>2){'ובלמשכ'.split('').forEach(function(c){put(c+q,80);put(c+'ה'+q,79);put('ו'+c+q,79);starts(c+q,73.5)});starts('ה'+q,77)}
 if(L>3&&PRE.test(q)){b=q.slice(1);put(b,78);put('ה'+b,70);if(b[0]==='ה'&&b.length>3)put(b.slice(1),78);if(b.length>4&&/^[ושכ]/.test(q)&&/^[ובלמשכה]/.test(b))put(b.slice(1),75);if(!o[b]&&b.length>3)starts(b,72)}
 if(q[0]==='ה'&&L>4)starts(q.slice(1),75);
 b=skel(q);if(b.length>2){(me.sk[b]||[]).forEach(function(w){if(Math.abs(w.length-L)<3)put(w,sub(q,w)||sub(w,q)?75.5:74)});if(/^[הבלמשוכ]/.test(q)&&b.length>3){(me.sk[skel(q.slice(1))]||[]).forEach(function(w){if(w.length>2)put(w,70)})}(me.sk['ה'+q[0]+b.slice(1)]||[]).forEach(function(w){put(w,71)})}
 if(L>3){if(/[אה]$/.test(q))put(q.slice(0,-1)+(q[L-1]==='א'?'ה':'א'),79);for(i=1;i<L-1;i++)if(/[אויה]/.test(q[i])&&L===4)put(q.slice(0,i)+q.slice(i+1),66)}
 if(!fz&&strong||L<4)return o;
 function near(x,cb){for(var z=x.length-1;z<=x.length+1;z++){var l=z>3&&me.len[z]||[],y;for(y=0;y<l.length;y++)if(off1(x,l[y]))cb(l[y])}}
 near(q,function(w){if(L>4||w[0]===q[0]||w[0]===q[1])put(w,w[0]===q[0]?68:66)});
 if(L>4){lo=me.fst[q[0]]||[];for(i=0;i<lo.length;i++){w=lo[i];if(w.length>L&&w.charCodeAt(1)===q.charCodeAt(1)&&(off1(q,w.slice(0,L))||off1(q,w.slice(0,L+1))))put(w,60)}}
 if(L>5&&/^[הבלמשוכ]/.test(q)){b=q.slice(1);near(b,function(w){if(w[0]===b[0])put(w,62)})}
 b=sound(q);if(b.length>2){(me.sn[b]||[]).forEach(function(w){if(Math.abs(w.length-L)<3)put(w,56)});if(q[0]==='ה')(me.sn[sound(q.slice(1))]||[]).forEach(function(w){put(w,54)})}
 return o};
/* ציון לניסוח שלם, מעל ציון המילים */
function whole(k,j,sj,f,fx){if(f===k)return 130;if(k.length<2)return 0;var fj=f.replace(/ /g,'');if(fj===j&&j.length>3)return 126;if(f==='ה'+k||'ה'+f===k&&f.length>2)return 124;if(f.indexOf(k)===0)return (f[k.length]===' '?116:k.length<4&&!fx?94:108)-Math.min(9,(f.length-k.length)*.35);
 if((' '+f+' ').indexOf(' '+k+' ')>0)return (fx?97:104)-Math.min(6,(f.length-k.length)*.2);if(j.length>4&&j!==k&&fj.indexOf(j)===0)return 103;if(j.length>5&&fj[0]===j[0]&&skel(fj)===sj)return 101;return 0}
Ix.prototype.find=function(k,o){
 o=o||{};var me=this,T=toks(k),n=T.length,sc={},hit={},i,j=k.replace(/ /g,''),sj=skel(j),out=[],W=[1,.985,.62],M=[];if(!n)return out;
 T.forEach(function(q){var m=me.match(q,o.fuzzy),b={},w,l,s;M.push(m);for(w in m){l=me.post[w];for(i=0;i<l.length;i++){var f=l[i]%3,id=(l[i]-f)/3;if(f===2&&m[w]<90)continue;s=m[w]*W[f];if(!(b[id]>=s))b[id]=s}}
  for(w in b){sc[w]=(sc[w]||0)+b[w];hit[w]=(hit[w]||0)+1}});
 var need=n>2?n-1:n,ids=Object.keys(sc);for(i=0;i<ids.length;i++){var h=hit[ids[i]];if(h<need&&!o.some)continue;var d=me.docs[ids[i]],s=sc[ids[i]]/n-(n-h)*4,b=0;if(s>40||o.some)d.k.forEach(function(f,x){var v=whole(k,j,sj,f,o.inside);if(v){if(x&&!d.eq)v-=2;if(v>b)b=v}});
  /* ליעדים: הניסוח הקרוב ביותר. ״תפלין״ קרוב ל״תפילין״ יותר מאשר ל״זמן תפילין״ */
  if(o.inside&&!b){s=0;d.k.forEach(function(f){var fw=toks(f),z=0,c=0;T.forEach(function(q,i){var y=0;fw.forEach(function(w){if(M[i][w]>y)y=M[i][w]});if(y)c++;z+=y});if(c<need)return;z=z/n-(n-c)*4-Math.min(3,Math.abs(fw.length-n))*2.5;if(z>s)s=z});if(!s)s=sc[ids[i]]/n-(n-h)*4-12}
  if(b)s=o.inside?b:Math.max(s,b);if(h<need&&!b)continue;out.push([s+(d.p||0),d,s])}
 /* מילים שנכתבו בלי רווח, או עם רווח מיותר */
 if(j.length>4&&(!out.length||o.fuzzy))me.docs.forEach(function(d){if(sc[d.i]&&hit[d.i]>=need)return;var b=0,J=d.j||(d.j=d.k.map(function(f){return f.replace(/ /g,'')}));d.k.forEach(function(f,x){var fj=J[x];if(fj[0]!==j[0]&&fj[1]!==j[1]||fj.length<j.length-1||f.length===fj.length&&k.length===j.length)return;var v=fj===j?126:fj.indexOf(j)===0?103:fj.length>5&&off1(fj,j)?67:j.length>6&&fj.length>=j.length&&off1(j,fj.slice(0,j.length))?61:0;if(v>b)b=v});if(b)out.push([b+(d.p||0),d,b])});
 /* שאילתה ארוכה שיש בה ניסוח מוכר: ״איך מברכים ברכת המזון בבית״ */
 if(o.inside&&k.indexOf(' ')>0)me.docs.forEach(function(d){d.k.forEach(function(f){if(f.length>3&&f!==k&&(' '+k+' ').indexOf(' '+f+' ')>=0&&!STOP[f])out.push([70+28*f.length/k.length+(d.p||0),d,70+28*f.length/k.length])})});
 var best={},r=[];out.forEach(function(x){var i=x[1].i;if(!best[i]){best[i]=x;r.push(x)}else if(x[0]>best[i][0]){best[i][0]=x[0];best[i][2]=x[2]}});
 return r.sort(function(a,b){return b[0]-a[0]||a[1].i-b[1].i})};

/* ================= מה מחפשים ================= */
var GROUPS={near:'לחלק ולשלוח',dest:'בסידור',see:'ברכות הראייה וחלומות',tanakh:'בתנ״ך',kings:'',tz:'',sugya:'בגמרא ובמדרש',people:'אנשים וצדיקים',stories:'סיפורים',how:'הלכה ואיך עושים',houses:'עדות ובתים',foods:'מה מברכים',books:'ספרים',shira:'פרק שירה',qa:'שאלות'};
var ORDER=['dest','see','tanakh','kings','tz','how','stories','people','sugya','houses','foods','books','shira','qa'],PLACE={tanakh:0,kings:1,tz:2,stories:3,dest:4,houses:5};
var fixed=new Ix(),big=new Ix(),done={},DATA=['communities','guides','moments','petitions','chizuk','people','foods','names','stories','qa','shiurim','shelf','mitzvot','halacha','psalmnotes','shir','housestudy'];
function icon(i){return /^i:/.test(i||'')?OR.i(i.slice(2),22):ui.pi(i||'siddur',44)}
function dest(x){return x[0].indexOf('act:')===0?{act:x[0].slice(4),t:x[1],s:x[2],i:x[3]}:{to:x[0],t:x[1],s:x[2],i:x[3]}}
N.dest.forEach(function(x){fixed.add({g:'dest',eq:0,r:dest(x),k:[x[1]].concat(x[4].split('|'))})});
N.list.forEach(function(x){fixed.add({g:'intent',eq:1,x:x,p:1.5,k:x.w.split('|')})});
var who=function(w){return !w||w==='all'||w===OR.me().g};
var fo=function(p,t){return {act:'fopen:'+p+'|'+t,t:t}};
/* כל מאגר נכנס לאינדקס פעם אחת */
var LOAD={
 communities:function(S){S.list.forEach(function(c){big.add({g:'houses',p:c.main?2:0,k:[OR.houseName(c),c.n].concat((N.houseAka[c.id]||'').split('|')),r:{to:'community/'+c.id,t:OR.houseName(c),s:c.line||'',ic:function(){return OR.art.houseSeal(c.id,42)}}});
  (c.customs||[]).concat(c.moments||[]).forEach(function(m){if(m&&m.t&&m.sure!==false)big.add({g:'houses',p:-6+(c.id===OR.me().father||c.id===OR.me().mother?3:0),k:[m.t],r:{to:'community/'+c.id,t:m.t,s:'מתוך מנהגי הבית: '+c.n,uq:m.t,ic:function(){return OR.art.houseSeal(c.id,42)}}},[].concat(m.b||[]))})})},
 guides:function(S){S.list.forEach(function(g){big.add({g:'how',p:who(g.who)?4:-6,k:[g.t,g.group],r:{to:'guide/'+g.id,t:g.t,s:'מדריך. '+(g.q||g.group||''),i:'letter'}},(g.steps||[]).map(function(s){return s.t}).concat(g.q||''))})},
 moments:function(S){(S.items||S).forEach(function(m){if(!who(m.who))return;big.add({g:'how',p:3,k:[m.t].concat(m.t.split(/ או |, | ו(?=[א-ת]{3})/),m.cat),r:Object.assign(fo('moments',m.t),{s:'ברכות של רגע. '+(m.when||''),i:'rainbow'})},[m.when])})},
 petitions:function(S){(S.items||S).forEach(function(m){if(!N.petOk(m))return;big.add({g:'how',p:1,k:[m.t,'תפילה '+m.t],r:Object.assign(fo('petitions',m.t),{t:/^תפיל/.test(m.t)?m.t:'תפילה: '+m.t,s:'תפילות אישיות',i:'heart'})})})},
 chizuk:function(S){S.list.forEach(function(m){big.add({g:'how',p:1,k:[m.t],r:{to:'hard/'+m.id,t:m.t,s:'כשקשה לי',i:'heart'}})})},
 people:function(S){var me=OR.me(),f=[me.father,me.mother];S.list.forEach(function(p){var sh=p.s||p.n;big.add({g:'people',id:p.id,p:(p.lvl||1)*1.6+((p.c||[]).some(function(c){return f.indexOf(c)>=0})?1:0),k:[sh,p.n].concat(p.aka||[],p.kin||[]),r:{to:'person/'+p.id,t:sh,s:p.lead||(p.pl?p.pl.join(', '):OR.art.ERA_NAMES[p.era]||''),ic:function(){return OR.seal(p,{size:44})}}})});tzPlaces()},
 names:function(S){var P=OR.sets.people,same={};S.list.forEach(function(x){same[x.n]=(same[x.n]||0)+1});S.list.forEach(function(x){if(P&&P.byId[x.id])return;var as=N.nameAs[x.id],o=N.nameOrder.indexOf(x.id),dad=x.par.length&&S.by[x.par[0][0]],n=x.at.length,f=x.g==='f';
  big.add({g:'people',id:x.id,p:(as&&o>=0?6-o*.8:0)+Math.min(1.5,n/40)-(as||n>11?2:30),minor:!as&&n<12,k:[x.n].concat(x.aka||[],as?[as[0]]:[]),r:{to:'person/'+x.id,t:as?as[0]:x.n+(same[x.n]>1&&dad?(f?' בת ':' בן ')+dad.n:''),s:as?as[1]:(f?'נזכרת':'נזכר')+' '+(n===1?'פעם אחת':n===2?'פעמיים':n+' פעמים')+' בתנ״ך. לראשונה ב'+OR.TNK[x.at[0][0]]+' '+OR.gem(x.at[0][1]),ic:function(){return OR.nameSeal(x.id,44)}}})})},
 foods:function(S){S.list.forEach(function(f){big.add({g:'foods',p:-f.n.length*.05,k:[f.n].concat(f.aka||[]),r:{act:'food:'+f.id,t:f.n,food:f}})})},
 stories:function(S){var P=OR.sets.people;S.list.forEach(function(s){big.add({g:'stories',id:s.id,p:who(s.who)?1:-3,k:[s.t].concat(s.who1||[],s.tags||[],(s.people||[]).map(function(i){return P&&P.byId[i]?P.byId[i].s||P.byId[i].n:''})),r:{to:'story/'+s.id,t:s.t,tale:s}})})},
 qa:function(S){S.list.forEach(function(q){big.add({g:'qa',k:[q.q,q.topic],r:{to:'q/'+q.id,t:q.q,s:q.topic,i:'letter'}},q.a)})},
 shiurim:function(S){S.items.forEach(function(x){big.add({g:'how',p:-1,k:[x.t,x.topic||'',(S.group[x.id]||{}).t||''],r:{to:'shiur/'+x.id,t:x.t,s:'מסלול לימוד'+(x.topic?'. '+x.topic:''),i:'lampbook'}})})},
 shelf:function(S){S.books.forEach(function(b){if(b.base)return;big.add({g:'books',p:b.series==='tanakh'||b.series==='bavli'?3:b.series==='mishnah'?2:0,k:[b.t],r:{to:'book/'+b.id,t:(b.series==='mishnah'?'משנה ':b.series==='yerushalmi_talmud'?'ירושלמי ':'')+b.t,s:(S.groups||{})[(S.shelves.filter(function(x){return x.id===b.shelf})[0]||{}).id]||'',i:'books'}})})},
 mitzvot:function(S){S.forEach(function(m){big.add({g:'how',p:-2,minor:1,k:[OR.bare(m.t)],r:{act:'fopen:mitzvot/'+(m.topics&&m.topics[0]||'now')+'|'+OR.bare(m.t),t:OR.bare(m.t),s:'תרי״ג מצוות. '+(m.short||''),i:'scroll'}},[m.short])})},
 halacha:function(S){S.list.forEach(function(h){if(!who(h.who))return;big.add({g:'how',p:-1,k:[h.t,h.topic,'הלכות '+h.topic],r:{to:'halacha/'+h.id,t:h.t,s:'הלכה. '+h.topic,i:'greenbook'}},h.b)})},
 psalmnotes:function(S){Object.keys(S.by).forEach(function(n){var x=S.by[n];big.add({g:'dest',p:-3,k:['תהילים '+OR.gem(+n),x.title||'',x.theme||''],r:{to:'psalms/ch/'+n,t:'תהילים '+OR.gem(+n)+': '+(x.title||''),s:x.says||'',i:'harp'}})})},
 housestudy:function(S){S.list.forEach(function(x){big.add({g:'houses',p:-4,k:[x.t],r:{to:'house-study/'+x.id,t:x.t,s:'לימוד מהבית. '+(x.lead||x.place||''),i:'lampbook'}},[x.lead])})},
 shir:function(S){S.items.forEach(function(x){big.add({g:'shira',p:-22,k:[x.n],r:Object.assign(fo('shira',x.n),{s:'מה הוא אומר בפרק שירה'.replace('הוא אומר','אומרים'),i:'lyre'})})})}
};
var whoAmI='';
function load(on){
 var i=0,m=OR.me(),me=[m.g,m.father,m.mother,m.life,m.kids].join();if(whoAmI&&whoAmI!==me){big=new Ix();var f=done.find;done={};if(f)done.find=f;tan={}}whoAmI=me;if(OR.find&&OR.find.ready&&!done.find){done.find=1;try{OR.find.ready().then(function(){done.find=2;on('find')},function(){})}catch(e){}}
 function next(){if(i>=DATA.length)return;var n=DATA[i++];if(done[n])return next();
  OR.need(n).then(function(S){if(!done[n]){done[n]=1;try{LOAD[n](S)}catch(e){if(window.console)console.error(n,e)}}on(n);setTimeout(next,0)},function(){next()})}
 /* הקבצים מתחילים לרדת יחד, ונכנסים לאינדקס אחד אחד כדי שההקלדה לא תיתקע */
 DATA.forEach(function(n){if(!done[n])OR.need(n).catch(function(){})});next()}
OR.findReady=function(){return DATA.every(function(n){return done[n]})};

/* ---------- מקומות ---------- */
var plc={},plcSk={};
function tzPlaces(){var c={};OR.sets.people.list.forEach(function(p){(p.pl||[]).forEach(function(x){c[x]=(c[x]||0)+1})});
 N.places.forEach(function(x){x.w.split('|').concat(x.n).forEach(function(w){plc[nz(w)]=x})});
 Object.keys(c).forEach(function(n){var k=nz(n);if(!plc[k]&&c[n]>1)plc[k]={n:n}});for(var k in plc)if(k.length>3)plcSk[skel(k)]=plc[k]}
function place(k,sure){var a=[k],i;if(PRE.test(k))a.push(k.slice(1));if(k[0]==='מ'&&k[1]==='ה')a.push(k.slice(2));for(i=0;i<a.length;i++)if(plc[a[i]])return plc[a[i]];if(sure)return null;if(k.length>3&&plcSk[skel(k)]&&!big.post[k])return plcSk[skel(k)];
 if(k.length>4)for(i in plc)if(plc[i].w&&i.length>3&&off1(k,i))return plc[i];return null}
var ERA=['adam','avot','egypt','judges','kings','prophets','return','zugot','tannaim','amoraim','savoraim','geonim','rishonim','acharonim','recent'];
function perRow(id){var p=OR.sets.people.byId[id];return p&&{to:'person/'+id,t:p.s||p.n,s:p.lead||'',ic:function(){return OR.seal(p,{size:44})}}}
function placeGroups(x,add){
 var P=OR.sets.people,S=OR.sets.stories,names=(x.pl||x.n).split('|'),here=function(p){return (p.pl||[]).some(function(y){return names.indexOf(y)>=0})},kings={};
 if(x.k&&P){x.k[1].forEach(function(i){kings[i]=1});add('kings',x.k[1].map(perRow).filter(Boolean),{t:x.k[0]})}
 if(P){var l=P.list.filter(function(p){return here(p)&&!N.notTz[p.id]}),eras=ERA.map(function(e){return [e,l.filter(function(p){return p.era===e}).sort(function(a,b){return (b.lvl||1)-(a.lvl||1)})]}).filter(function(y){return y[1].length});
  if(l.length>1)add('tz',eras.map(function(y){var n=y[1].length;return {era:y[0],t:OR.art.ERA_NAMES[y[0]],s:y[1].slice(0,3).map(function(p){return p.s||p.n}).join(', ')+(n>3?' ועוד':''),list:y[1].map(function(p){return perRow(p.id)}),ic:function(){return OR.seal(y[1][0],{size:44})}}}),{t:'צדיקי '+x.n+' מכל הדורות',n:l.length,first:4})
  else if(l.length)add('people',l.map(function(p){return perRow(p.id)}))}
 if(S&&P){var re=names.concat(x.w?x.w.split('|'):[]).map(nz),r=[];S.list.forEach(function(s){var t=' '+nz(s.t)+' ',g=(s.tags||[]).map(nz),v=re.some(function(n){return t.indexOf(n+' ')>=0})?4:g.some(function(n){return re.indexOf(n)>=0})?3:x.scene&&s.scene===x.scene?2:(s.people||[]).some(function(i){var p=P.byId[i];return p&&p.pl&&names.indexOf(p.pl[0])>=0&&!(x.th&&/avot|adam/.test(p.era))})?1:0;if(v)r.push([v,s])});
  r.sort(function(a,b){return b[0]-a[0]});if(!x.th)add('stories',r.map(function(y){return tale(y[1])}),{t:'סיפורי '+x.n})}
 if(x.rows)add('dest',x.rows);if(x.c&&OR.community(x.c)){var c=OR.community(x.c);add('houses',[{to:'community/'+c.id,t:OR.houseName(c),s:c.line||'',ic:function(){return OR.art.houseSeal(c.id,42)}}])}}
function tale(s){return {to:'story/'+s.id,t:s.t,tale:s}}

/* ---------- מנסחים את השאלה ---------- */
var FACET=[['stories',/^(ה?סיפורי?מ?|סיפור על|מעשיות|מעשה|מעשיות על) (על |של )?/],['people',/^(ה?צדיקי|ה?צדיקימ (של|מ)|חכמי|רבני|גדולי|מי היה|מי הייתה|מי היתה|מי זה|מי זאת|תולדות) (של |על )?/],['tanakh',/^(כמה פעמימ|איפה כתוב|פסוקימ על|פסוקימ עמ|איפה מוזכר|איפה מוזכרת) /],['foods',/^(מה מברכימ על|מה הברכה על|מה מברכימ אחרי|מה אומרימ על|מה אומרימ אחרי|מה מברכימ לפני|איזו ברכה על|מה מברכ על|ברכה על|מברכימ על) /],['how',/^(הלכות|הלכה|הלכה על|דיני|דינ|איכ עושימ|מנהגי) /],['books',/^(ספר|מסכת|גמרא|תלמוד) /],['kings',/^מלכי /]];
function frame(k){var f='',b=k.replace(/ (מוזכרת?|נזכרת?|מופיעה?|כתובה?)?( )?(בתנכ|בתורה)$/,function(){f='tanakh';return ''}).trim(),i,m;for(i=0;i<FACET.length;i++)if(m=FACET[i][1].exec(b+' ')){var r=b.slice(m[0].length).trim();if(r.length>1){f=f||FACET[i][0];b=r;break}}
 b=b.replace(/^(למה|מתי|איפה|מה זה|הרואה) (?=.)/,function(x){if(/הרואה/.test(x))f=f||'see';return ''}).replace(/ (בחלומ)$/,function(){f=f||'see';return ''});return {f:f,b:b||k}}
function chapter(v){var pm=/^(?:ספר )?(?:(תהילים|תהלים|תילים|מזמור|פרק|פרק תהילים|תהילים פרק|תהלים פרק|פרק תהלים) )?([א-ת״׳"']{1,5}|\d{1,3})$/.exec(v.trim()),pn=0,i,p;if(!pm)return null;p=pm[2].replace(/[״׳"']/g,'');if(/^\d+$/.test(p))pn=+p;else for(i=1;i<=150;i++)if(OR.gem(i,true)===p){pn=i;break}
 if(pn<1||pn>150||!(pm[1]||/[״׳"'\d]/.test(pm[2])))return null;return {to:'psalms/ch/'+pn,t:'תהילים '+OR.gem(pn),s:'הפרק, מה הוא אומר ומתי אומרים אותו',i:'harp'}}
function parsha(k,c){var m=/^פרשת? (.+)$/.exec(k),b=m?m[1]:k,i,l=OR.PARSHA||[];for(i=0;i<l.length;i++)if(nz(l[i])===b||m&&skel(nz(l[i]))===skel(b)){var iso=N.when(c,'parsha-'+(i+1)),mk;if(!iso)return null;try{mk=OR.engine.studyDays(iso).mikra}catch(e){}
  var a=[];if(mk&&mk.list&&mk.list[0]){var p=mk.list[0],to=typeof p==='string'?p:p.path||'book/'+p[0]+'/'+p[1]+'/'+p[2];a.push({to:to,t:'פרשת '+l[i],s:'לקרוא בחומש, עם המפרשים',i:'torah'})}
  a.push({to:'day/'+iso,t:'שבת פרשת '+l[i],s:OR.greg(iso)+'. ההפטרה, הזמנים ומה קשור ליום',i:'candles'});a[a.length-1].s=OR.greg(iso)+'. הזמנים, ומה קשור ליום';return {sure:!!m,rows:a}}return null}

/* ---------- החיפוש עצמו ---------- */
function key(r){return r.to?r.to+(r.uq?'|'+r.uq:''):'!'+r.act}
function search(v,o){
 var k=nz(v),c=N.ctx(v,k),top=[],G={},seen={},fr=frame(k),b=fr.b,best=0,sure=false;o=o||{};if(k.length<2)return null;
 function add(g,rows,x){var y=G[g]||(G[g]={id:g,t:GROUPS[g],rows:[],s:0,first:3});if(x){if(x.t)y.t=x.t;if(x.n)y.n=x.n;if(x.first)y.first=x.first;if(x.s>y.s)y.s=x.s}rows.forEach(function(r){var q=key(r);if(r.era){y.rows.push(r);return}if(!r||seen[q])return;seen[q]=1;y.rows.push(r)});return y}
 function first(r){var q=key(r);if(top.length>1||seen[q])return;seen[q]=1;top.push(r)}
 /* מה שנבחר בפעם הקודמת לאותה שאילתה */
 var pk=picked(k),pr=null;
 /* 1. כוונות ויעדים */
 var ch=chapter(v),F=fixed.find(k,{fuzzy:1,inside:1}),pa=parsha(k,c),lead=F.length?F[0][2]:0,pl=null,t;
 var R=big.find(k);if(b!==k){var h={};R.forEach(function(x){h[x[1].i]=1});big.find(b).forEach(function(x){if(!h[x[1].i])R.push([x[0]-1,x[1],x[2]-1])});R.sort(function(x,y){return y[0]-x[0]})}
 if(OR.sets.people){var sr=R.some(function(x){return x[2]>=123&&!x[1].minor});pl=place(b,sr)||place(k,sr)}
 var mx=R.slice(0,40).reduce(function(a,x){return Math.max(a,x[2])},0),byG={};
 /* ״הרואה פיל״: המילה שאחרי ״הרואה״ היא העיקר */
 if(fr.f==='see'&&mx>=95){F=F.filter(function(x){return x[2]>=100});lead=F.length?F[0][2]:0}
 /* ניחוש ליעד לא דוחק שם שנכתב במדויק */
 var sharp=R.some(function(x){return !x[1].minor&&x[2]>=95&&x[1].g!=='qa'}),exact=R.some(function(x){return !x[1].minor&&x[1].g!=='qa'&&(x[2]>=123||x[2]>=106&&lead<100)});
 if(lead<74&&sharp||exact&&lead<80)F=[];
 if(lead>=78)F=F.filter(function(x){return x[2]>=(lead>=100?84:74)});else F=F.filter(function(x){return x[2]>=lead-6}).slice(0,5);
 if(ch){first(ch);best=130}
 if(pa&&pa.sure){pa.rows.forEach(first);best=130}
 var ints=F.filter(function(x){return x[1].g==='intent'}),more=[],dests=F.filter(function(x){return x[1].g==='dest'}),usedInt=0;
 if(exact&&lead<123&&!pl){dests=dests.concat(ints.map(function(x){var r;try{r=x[1].x.get(c)}catch(e){}return r&&r.top&&r.top[0]?[x[0],{g:'dest',r:r.top[0]},Math.min(x[2],80)]:null}).filter(Boolean)).slice(0,4);ints=[];lead=Math.min(lead,77)}
 if(ints.length&&(!dests.length||ints[0][0]>=dests[0][0]-(lead>=100?2:-.5)||ints[0][2]>=100&&ints[0][2]>=dests[0][2])){ints.some(function(x){if(usedInt&&(x[2]<100&&k.length>3||usedInt>1))return true;if(x[2]<lead-14)return true;c.i=x[1].x.id;var r;try{r=x[1].x.get(c)}catch(e){if(window.console)console.error(x[1].x.id,e)}if(!r||!(r.top||[]).length)return false;usedInt++;best=Math.max(best,x[2]);(usedInt===1?r.top:r.top.slice(0,1)).forEach(function(y){if(top.length<2)first(y);else more.push(y)});more=more.concat(r.more||[]);return false})}
 /* יעד בשם המדויק תמיד בראש */
 if(!top.length&&dests.length&&!pl&&!(exact&&lead<=77)){first(dests[0][1].r);best=Math.max(best,dests[0][2])}
 else if(top.length===1&&dests.length&&!pl&&dests[0][2]>=(k.length>3?115:128))first(dests[0][1].r);
 /* נושאים וקטעי תפילה מאינדקס הטקסטים */
 var tp=N.topics(v),tb=!tp.length&&b!==k?N.topics(b):tp;tb=tb.filter(function(x){return x.score==null||x.score>=(pl?70:exact||lead>=100?90:60)});
 function tRow(x){return {to:x.to,t:x.t,s:x.s||'',i:tIcon(x)}}
 /* מה שעולה לראש: ברכה על מה שרואים, חלום, או קטע תפילה. סוגיה רק כשאין אדם או ספר בשם הזה */
 var named=R.some(function(x){return !x[1].minor&&x[2]>=106&&/^(people|books)$/.test(x[1].g)}),th=tb.filter(function(x){return (x.score==null?80:x.score)>=(sharp?95:88)&&!(x.kind==='sugya'&&named)});
 if(th.length&&!pl&&(best<100||fr.f==='see')){
  var see=/bless|dream/.test(th[0].kind),mo=see&&R.filter(function(x){return x[2]>=90&&/^fopen:moments/.test(x[1].r.act||'')})[0],put=th.slice(0,2).map(tRow);
  /* שתי ברכות על אותו דבר: במקום השנייה, הברכה עצמה לאמירה */
  if(mo&&th[0].kind==='bless'&&!(th[1]&&th[1].kind==='dream'))put=[mo[1].r,tRow(th[0])];
  if(fr.f==='see'||best<74){var keep=top;top=[];keep.forEach(function(r){delete seen[key(r)]});put.forEach(first);keep.forEach(function(r){if(top.length<2)first(r);else more.unshift(r)})}else put.slice(0,2-Math.min(top.length,1)).forEach(first);best=Math.max(best,105)}
 add('dest',more.filter(function(x){return !x.see}),{s:best});add('see',more.filter(function(x){return x.see}),{s:best});tb.forEach(function(x){add(x.kind==='bless'||x.kind==='dream'?'see':x.kind==='halacha'?'how':x.kind==='sugya'?'sugya':'dest',[tRow(x)],{s:x.score||80})});
 if(pa&&!pa.sure)add('dest',pa.rows,{s:90});
 add('dest',dests.map(function(x){return x[1].r}),{s:lead});
 /* 2. מקום, ונושא שיש לו סיפורים */
 if(pl)placeGroups(pl,add);
 for(t in N.themes){var tt=N.themes[t];if(tt.w.split('|').some(function(w){w=nz(w);return w===k||w===b||'ה'+w===k})&&OR.sets.stories)add('stories',tt.ids.map(function(i){return OR.sets.stories.byId[i]}).filter(Boolean).map(tale),{t:tt.t,s:100})}
 /* 3. כל המאגרים */
 R.forEach(function(x){if(mx>=88&&x[2]<72&&x[1].g!=='dest'||mx>=74&&x[2]<58&&x[2]<mx-14)return;(byG[x[1].g]=byG[x[1].g]||[]).push(x)});
 for(t in byG){var l=byG[t],s=l[0][2];if(s>=100&&t!=='how'&&t!=='qa')l=l.filter(function(x){return x[2]>=78});else if(s>=90)l=l.filter(function(x){return x[2]>=60});/* מילה קצרה שנמצאה במדויק: לא מוסיפים כל מה שרק מתחיל כמוה */
  if(b.length<4&&mx>=100)l=l.filter(function(x){return x[2]>=(t==='qa'||t==='stories'?97:95)});if(!l.length)continue;if(l[0][1].minor)s-=14;if(lead>=100&&s<78)continue;l=l.slice(0,60);
  /* דף של אדם: ההתאמה המדויקת עולה לראש כשאין יעד בסידור */
  add(t,l.map(function(x){return x[1].r}),{s:s});G[t].bs=l[0][0];G[t].x=l[0][1].minor?0:l[0][2]}
 if(OR.findBooks&&OR.sets.shelf){var bk=OR.findBooks(v,8).filter(function(x){return k.length>3||nz(x.t).split(' ').some(function(w){return w.indexOf(k)===0})}).map(function(x){return {to:x.path,t:x.t,s:x.s||'',i:'books'}});if(bk.length){var yb=add('books',[]),old=yb.rows;yb.rows=[];bk.forEach(function(r){delete seen[key(r)]});old=old.filter(function(r){return !bk.some(function(z){return z.to===r.to})});top.forEach(function(r){seen[key(r)]=1});add('books',bk,{s:/\s/.test(v.trim())&&/\d|\s[א-ת״׳'"]{1,4}$/.test(v.trim())&&/\/\d/.test(bk[0].to)?125:Math.max(yb.s,82)});yb.rows=yb.rows.concat(old);if(yb.s===125&&best<116){best=125;var z=yb.rows.shift();if(z){delete seen[key(z)];top.unshift(z);seen[key(z)]=1;top=top.slice(0,2)}}}}
 /* תאריך ההילולא */
 if(/הילול|יארצייט|יומ השנה|אזכרה|פטיר/.test(k)&&OR.sets.people){var hp=big.find(k.replace(/^(ה?הילול[אהת]|יארצייט|יומ השנה|אזכרה|יומ הפטירה|פטירת?)( של)? /,'')).filter(function(x){return x[1].g==='people'&&x[2]>=95})[0],p=hp&&OR.sets.people.byId[hp[1].id];if(p&&p.h&&k.indexOf(' ')>0){top.unshift({to:'calendar/h/'+p.id,t:'הילולת '+(p.s||p.n),s:OR.gem(p.h.d)+' ב'+p.h.m+'. נפתח היום בלוח',i:'sundial'});seen['calendar/h/'+p.id]=1;top=top.slice(0,2);best=125}}
 /* אין יעד, ויש התאמה מדויקת אחת ברורה: היא הראשונה */
 var bg,gs=ORDER.map(function(x){return G[x]}).filter(function(x){return x&&x.rows.length});
 if((best<84&&mx>=95&&(!R[0][1].minor||best<60)||!top.length&&mx>=84)&&!pl&&gs.length){bg=gs.slice().sort(function(a,b){return (b.bs||b.s)-(a.bs||a.s)})[0];if(fr.f&&G[fr.f]&&G[fr.f].rows.length)bg=G[fr.f];if(bg.s>=84&&!bg.rows[0].era){var r0=bg.rows.shift();if(top.length){var ol=top;top=[r0];ol.forEach(function(r){G.dest?G.dest.rows.unshift(r):add('dest',[r]);if(G.dest)G.dest.s=Math.max(G.dest.s,60)})}else top=[r0];best=mx}}
 gs=ORDER.map(function(x){return G[x]}).filter(function(x){return x&&x.rows.length});
 /* סדר הקטגוריות: מה שביקשו במפורש, אחר כך מקום, ואחר כך לפי ההתאמה */
 gs.forEach(function(x){var i=ORDER.indexOf(x.id);x.o=pl&&x.id in PLACE&&x.id!==fr.f&&!(fr.f==='people'&&x.id==='tz')?PLACE[x.id]-90:(x.id===(pl&&fr.f==='people'?'tz':fr.f)?-200:0)-(x.id==='dest'&&lead>=66?55:0)-Math.min(x.s,104)*.4-(x.id==='people'&&x.s>=104?6:0)+i*.5});
 gs.sort(function(a,b){return a.o-b.o});
 /* אותה מילה היא גם שם של אדם: ״הלל״, ״אסתר״. שניהם למעלה */
 if(top.length===1&&!/^person/.test(top[0].to||'')&&G.people&&G.people.rows.length&&G.people.x>=123)top.push(G.people.rows.shift());
 if(!top.length&&!pl&&gs.length){bg=gs.filter(function(x){return /^(people|foods|houses|books|dest)$/.test(x.id)}).sort(function(a,b){return (b.bs||b.s)-(a.bs||a.s)})[0]||(mx<84?null:gs[0]);if(bg&&bg.rows.length&&!bg.rows[0].era)top.push(bg.rows.shift())}
 gs=gs.filter(function(x){return x.rows.length});
 /* הבחירה הקודמת */
 if(pk){pr=find1(pk,top,gs);if(!pr&&pk.to&&!/^(day|calendar|learn|halacha|pray\/\w+\/|book\/\w+\/)/.test(pk.to))pr={to:pk.to,t:pk.t,s:pk.s,i:pk.i||'redribbon'};if(pr){var q=key(pr);top=[Object.assign({},pr,{last:1})].concat(top.filter(function(r){return key(r)!==q})).slice(0,2)}}
 return {k:k,b:b,w:pl&&!pl.pl?pl.n:pl&&pl.pl?pl.n:fr.f?word(v,b):v.trim(),f:fr.f,place:pl,top:top,groups:gs,best:Math.max(best,mx)}}
/* המילה כמו שנכתבה, אחרי שהורדנו את ״כמה פעמים״ ואת ״סיפורי״ */
function word(v,b){var l=v.trim().split(/\s+/),n=b.split(' ').length,i;for(i=0;i+n<=l.length;i++)if(nz(l.slice(i,i+n).join(' '))===b)return l.slice(i,i+n).join(' ');return b}
function tIcon(x){return x.icon&&/^[\w-]+$/.test(x.icon)&&PI[x.icon]?x.icon:N.kindIcon[x.kind]||'siddur'}
var PI={};'almond arvit banana bed books bread cake candle2 candles chair challah circle city citygate crownharp cup dawnbook envelopes fig gate gift grape greenbook harp havdala heart ink kotel lampbook lampscroll letter lyre mincha moon morning mount myrtle night olive parchment perfume pomegranate quill rainbow redribbon road scroll sheaf ship shul siddur storm sundial tablebread tea tefillin torah wash washcup watch water'.split(' ').forEach(function(x){PI[x]=1});
function find1(p,top,gs){var r=null,q=p.to||'!'+p.act;function f(x){if(!r&&key(x)===q)r=x}top.forEach(f);gs.forEach(function(g){g.rows.forEach(function(x){f(x)})});return r}

/* ================= זוכרים את האדם ================= */
function picked(k){var p=St.get('find.pick',{}),x=p[k],b,i;if(x)return x;if(k.length<3)return null;for(i in p)if(i.indexOf(k)===0&&(!b||p[i].n>b.n))b=p[i];return b&&b.n>1?b:null}
function remember(r){var k=nz(q0),p,ks;if(k.length<2)return;recent(q0);if(!r)return;p=Object.assign({},St.get('find.pick',{}));p[k]={to:r.to||'',act:r.act||'',t:r.t,s:r.to&&/^(pray|day|book\/b\d)/.test(r.to)?'':r.s||'',i:r.i||'',n:(p[k]&&key(p[k])===key(r)?p[k].n:0)+1,at:Date.now()};
 /* תפילת החזן משתנה לפי השעה, ולכן היא לא נשמרת כשורה קבועה */
 if(/^chazan|^times/.test(r.act||''))delete p[k];ks=Object.keys(p);if(ks.length>80)ks.sort(function(a,b){return p[a].at-p[b].at}).slice(0,ks.length-80).forEach(function(x){delete p[x]});St.set('find.pick',p)}
function recent(v){v=String(v).trim().slice(0,40);if(nz(v).length<2)return;var l=St.get('find.recent',[]).filter(function(x){return nz(x)!==nz(v)&&!(nz(v).indexOf(nz(x))===0&&nz(x).length<4)});l.unshift(v);St.set('find.recent',l.slice(0,8))}

/* ================= מסך ================= */
var REG=[];
function row(r,big1){
 var i=REG.push(r)-1,h;
 if(r.food)h=OR.foodRow(r.food);
 else if(r.tale)h=big1?ui.row({to:r.to,icon:ui.pi('lampbook',48),t:r.t,s:'סיפור'+(r.tale.who1?' על '+r.tale.who1:'')}):OR.tale(r.tale,{cls:'sm'});
 else if(r.era)h='<details class="fs-era" data-era="'+i+'"><summary><span class="ri">'+r.ic()+'</span><span class="rt"><b>'+E(r.t)+'</b><small>'+E(r.s)+'</small></span><span class="fs-n">'+r.list.length+'</span></summary><div></div></details>';
 else h=ui.row({to:r.to,act:r.act,icon:r.ic?r.ic():icon(r.i),over:r.last?'בחרת בפעם הקודמת':'',t:r.t,s:r.s,end:r.act?OR.i('next',16,'go'):null});
 return '<div class="fs-r" data-f="'+i+'">'+h+'</div>'}
function groupHtml(g){var n=g.n||g.rows.length,sh=open[g.id]||g.first,rest=g.rows.length-sh;
 return '<section class="fs-g" data-g="'+g.id+'" aria-label="'+E(g.t)+'"><h2>'+E(g.t)+(n>1?' <span class="fs-n">'+n+'</span>':'')+'</h2><div class="fs-l">'+g.rows.slice(0,sh).map(function(r){return row(r)}).join('')+'</div>'+(rest>0?ui.b('fmore:'+g.id,'עוד '+rest+OR.i('next',13),'fs-more','עוד '+rest+': '+g.t):'')+'</section>'}
function tanRow(x){return {to:x.to||'verses/'+encodeURIComponent(x.word),t:'״'+x.word+'״ בתנ״ך: '+(x.count===1?'פעם אחת':x.count===2?'פעמיים':x.count.toLocaleString('he')+' פעמים'),s:(x.books||[]).slice().sort(function(a,b){return b.n-a.n}).slice(0,3).map(function(b){return b.t+' '+b.n}).join(', ')+((x.books||[]).length>3?' ועוד':''),i:'parchment'}}
var tan={},tanT=0;
/* כמה פעמים המילה נזכרת בתנ״ך. מגיע רגע אחרי השאר, בלי להזיז את מה שלמעלה */
function askTan(R){var w=R.w;if(!OR.find||!OR.find.tanakh||w.length<2||w.split(' ').length>3||w in tan)return;clearTimeout(tanT);tanT=setTimeout(function(){var p;try{p=OR.find.tanakh(w)}catch(e){return}Promise.resolve(p).then(function(x){tan[w]=x&&x.count&&sameWord(w,x)?Object.assign(tanRow(x),{cnt:x.count}):null;if(tan[w]&&view&&nz(q0)===R.k)paint(true)},function(){tan[w]=null})},60)}
/* רק אם זו באמת המילה: לא ״קדש״ כשחיפשו קדיש, ולא ״אבוא״ כשחיפשו אבא */
function sameWord(w,x){var k=nz(w),n=nz(x.word),pt=x.pointed||'',ex=0;if(n!==k&&'ה'+n!==k)return false;(x.forms||[]).forEach(function(f){var y=nz(f[0]),i=y.length-n.length;if(i>=0&&y.slice(i)===n&&/^[והבלמשכ]*$/.test(y.slice(0,i)))ex+=f[1]});if(!x.forms||ex*2>=x.count)return true;
 var f0=nz(x.forms[0][0]);if(f0.length>=n.length&&ex<x.count*.3&&f0!==n&&!/[\u05b4\u05b9\u05bb]/.test(pt))return false;var y=(n.match(/י/g)||[]).length>(nz(pt).match(/י/g)||[]).length,v=(n.match(/ו/g)||[]).length>(nz(pt).match(/ו/g)||[]).length;if(nz(pt).length>n.length)return false;return !(y&&!/\u05b4/.test(pt))&&!(v&&!/[\u05b9\u05ba\u05bb\u05c7\u05d5]/.test(pt))}
function likely(rows){return rows.length?'<section class="fs-top" aria-label="כנראה חיפשת"><h2>כנראה חיפשת</h2><div class="fs-l">'+rows.map(function(r){return row(r,1)}).join('')+'</div></section>':''}
var last={k:'',top:[],order:[]};
/* late: הגיעו עוד נתונים לאותה שאילתה. מה שכבר על המסך נשאר במקומו */
function paint(late){
 var box=OR.$('#r');if(!box)return;var v=q0.trim();REG=[];
 if(nz(v).length<2){last={k:'',top:[],order:[]};box.innerHTML=start();say('');return}
 var R=search(v);if(!R)return;
 if(tan[R.w]){var tg={id:'tanakh',t:GROUPS.tanakh,rows:[tan[R.w]],first:3,o:0};/* מקום שנזכר הרבה בתנ״ך (ירושלים, חברון): הספירה ראשונה. מקום של עדה ששמו במקרה דומה למילה במקרא (יזד): הבית ראשון, והמקרא בסוף */
  var big=(tan[R.w].cnt||0)>=10&&(!R.place||R.place.k||R.place.th||!R.place.c),at=R.place&&!R.f&&big||R.f==='tanakh'?0:-1;if(R.f==='tanakh'&&(!R.top.length||R.best<130)){R.top=[tan[R.w]].concat(R.top).slice(0,2)}else if(at===0)R.groups.unshift(tg);else if(R.place&&!R.f)R.groups.push(tg);else R.groups.splice(Math.min(R.groups.length,3),0,tg)}
 if(R.place&&R.place.c&&!R.f&&!(tan[R.w]&&tan[R.w].cnt>=10&&(R.place.k||R.place.th))){var hi=-1;R.groups.forEach(function(g,i){if(g.id==='houses')hi=i});if(hi>0)R.groups.unshift(R.groups.splice(hi,1)[0])}
 if(late&&last.k===R.k){
  if(last.top.length){var had=last.top.map(key),nw=R.top.filter(function(r){return had.indexOf(key(r))<0});if(R.best<=last.best+1||had.every(function(q){return R.top.some(function(r){return key(r)===q})})){R.top=last.top.concat(nw).slice(0,2)}}
  var o=last.order;R.groups.forEach(function(g,i){g.z=o.indexOf(g.id)<0?100+i:o.indexOf(g.id)});if(!R.place)R.groups.sort(function(a,b){return a.z-b.z})}
 else if(last.k!==R.k)open={};
 last={k:R.k,top:R.top,order:R.groups.map(function(g){return g.id}),best:R.best};view=R;
 var ready=OR.findReady(),n=R.top.length+R.groups.reduce(function(a,g){return a+(g.n||g.rows.length)},0);
 box.innerHTML=likely(R.top)+R.groups.map(groupHtml).join('')+(!n?ready?none(R):ui.wait('עוד רגע'):ready&&R.best<72?maybe(R):'');
 if(ready||n)say(n?'נמצאו '+n+' תוצאות':'לא נמצאו תוצאות');askTan(R)}
function say(t){var e=OR.$('#fsay');if(e&&e.textContent!==t)e.textContent=t}
/* ---------- אין תוצאה: הקרוב ביותר, והקטגוריות ---------- */
function lev(a,b,m){if(Math.abs(a.length-b.length)>m)return 9;var p=[],i,j,x,y;for(j=0;j<=b.length;j++)p[j]=j;for(i=1;i<=a.length;i++){x=p[0];p[0]=i;for(j=1;j<=b.length;j++){y=p[j];p[j]=Math.min(p[j]+1,p[j-1]+1,x+(a[i-1]===b[j-1]?0:1));x=y}}return p[b.length]}
var FIN={'כ':'ך','מ':'ם','נ':'ן','פ':'ף','צ':'ץ'};
function close(R){var k=R.k,c=[],seen={};fixed.docs.concat(big.docs).forEach(function(d){if(d.g==='qa'||d.g==='how')return;d.k.slice(0,4).forEach(function(f,i){if(f.length<3||seen[f]||i&&(d.g==='people'||d.g==='stories'))return;var m=Math.min(4,Math.max(2,Math.ceil(k.length/2.5))),v=lev(k,f,m);if(v<=m){seen[f]=1;c.push([v+(d.x?0:.2)+(d.g==='people'?.6:0)-(d.p||0)*.02,d.r&&!i&&!d.r.food&&f===nz(d.r.t)?d.r.t:f.replace(/[כמנפצ](?= |$)/g,function(x){return FIN[x]})])}})});
 c.sort(function(a,b){return a[0]-b[0]});return c.slice(0,4).map(function(x){return x[1]})}
function cats(){return '<nav class="fs-cats" aria-label="הקטגוריות הראשיות"><p>או ישר אל:</p><div class="chips">'+N.cats.map(function(x){return ui.chip({to:x[0],t:x[1]})}).join('')+'</div></nav>'}
function mean(l){return l.length?'<section class="fs-mean"><p>'+OR.T('התכוונת ל','התכוונת ל')+'...?</p><div class="chips">'+l.map(function(x){return ui.b('try:'+E(x),E(x),'chip')}).join('')+'</div></section>':''}
function none(R){return '<div class="fs-none"><b>לא מצאנו ״'+E(q0.trim().slice(0,30))+'״</b><p>אפשר לכתוב מילה אחת, גם בלי דיוק בכתיב.</p></div>'+mean(close(R))+cats()}
function maybe(R){var l=close(R).filter(function(x){return nz(x)!==R.k});return mean(l.slice(0,3))+cats()}
/* ---------- השדה ריק ---------- */
function start(){var c=N.ctx('',''),l=St.get('find.recent',[]);
 return (l.length?'<section class="fs-rec" aria-label="חיפושים אחרונים"><h2>חיפשת לאחרונה '+ui.b('fclear','לנקות','more','לנקות את כל החיפושים האחרונים')+'</h2><div class="chips">'+l.map(function(x,i){return '<span class="chip fs-ch">'+ui.b('try:'+x,E(x))+ui.b('fdel:'+i,OR.i('close',13),'fx','למחוק את '+x)+'</span>'}).join('')+'</div></section>':'')+
 '<section class="fs-g fs-now" aria-label="מתאים לעכשיו"><h2>מתאים לעכשיו</h2><div class="fs-l">'+N.suggest(c).map(function(r){return row(r)}).join('')+'</div></section>'+
 '<section class="fs-ex" aria-label="דוגמאות"><p>כותבים כמו שמדברים, למשל:</p><div class="chips">'+N.examples(c).map(function(x){return ui.b('try:'+x,E(x),'chip')}).join('')+'</div></section>'+cats()}
OR.screen('search',function(a,o){return Promise.resolve().then(function(){
 if(!o.back){q0=a[0]?decodeURIComponent(a.join('/')):'';open={}}last={k:'',top:[],order:[]};
 return {t:'חיפוש',trail:false,cls:'fsearch',html:'<header class="bar fs-bar">'+ui.b('back',OR.i('back',22),'ib','חזרה')+'<div class="fs-q" role="search"><input type="search" id="q" placeholder="תפילה, צדיק, מאכל או שאלה" aria-label="חיפוש בכל הסידור" aria-controls="r" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search" value="'+E(q0)+'">'+ui.b('fempty',OR.i('close',18),'ib fs-x','לנקות את השדה')+'</div></header><p id="fsay" class="fs-say" role="status" aria-live="polite"></p><div id="r"></div>',
 after:function(root,x){
  var q=OR.$('#q'),box=OR.$('#r'),my=++seq,lt=0;view=null;OR.$('.fs-x').hidden=!q0;
  if(o.back&&Object.keys(open).length){var keep=open;paint();open=keep;paint(true)}else paint();if(o.back&&x&&x.y)scrollTo(0,x.y);
  q.addEventListener('input',function(){q0=q.value;OR.$('.fs-x').hidden=!q0;paint();if(scrollY>0)scrollTo(0,0)});
  q.addEventListener('keydown',function(e){if(e.key==='Enter'){recent(q0);var f=links()[0];if(f&&!matchMedia('(pointer:coarse)').matches)f.focus();else q.blur()}else if(e.key==='ArrowDown'){var g=links()[0];if(g){e.preventDefault();g.focus()}}else if(e.key==='Escape'&&q0){e.preventDefault();OR.act.fempty()}});
  function links(){return [].slice.call(box.querySelectorAll('a[href],button,summary'))}
  box.addEventListener('keydown',function(e){if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;var l=links(),i=l.indexOf(document.activeElement);if(i<0)return;e.preventDefault();i+=e.key==='ArrowDown'?1:-1;(i<0?q:l[Math.min(i,l.length-1)]).focus()});
  /* מה שנבחר נשמר, כדי שבפעם הבאה יהיה ראשון */
  box.addEventListener('click',function(e){var a=e.target.closest('a[href],button[data-do]'),w=a&&a.closest('[data-f]');if(w&&REG[w.dataset.f])remember(REG[w.dataset.f])},true);
  box.addEventListener('toggle',function(e){var d=e.target,r=d.dataset&&REG[d.dataset.era];if(!r||!d.open||d.dataset.ok)return;d.dataset.ok=1;var l=r.list,n=0,el=d.lastElementChild;(function more(b){if(b)b.remove();el.insertAdjacentHTML('beforeend',l.slice(n,n+=12).map(function(y){return row(y)}).join(''));if(n<l.length){b=document.createElement('button');b.type='button';b.className='fs-more';b.textContent='עוד '+(l.length-n);b.onclick=function(){more(b)};el.appendChild(b)}})()},true);
  load(function(){if(my!==seq||!q.isConnected)return;clearTimeout(lt);lt=setTimeout(function(){if(OR.findReady()){big.match('אבגדה',1);N.topics('חימום')}if(q.isConnected&&nz(q0).length>1&&!box.contains(document.activeElement))paint(true)},OR.findReady()?0:120)});
  if(!q0)q.focus({preventScroll:true})},
 leave:function(){view=null}}})});
OR.act.try=function(v){var q=OR.$('#q');if(!q)return;q.value=q0=v;recent(v);OR.$('.fs-x').hidden=false;paint();q.focus({preventScroll:true});scrollTo(0,0)};
OR.act.fempty=function(){var q=OR.$('#q');q.value=q0='';OR.$('.fs-x').hidden=true;paint();q.focus({preventScroll:true})};
OR.act.fdel=function(i){var l=St.get('find.recent',[]).slice();l.splice(+i,1);St.set('find.recent',l);paint();OR.$('#q').focus({preventScroll:true})};
OR.act.fclear=function(){St.set('find.recent',[]);St.set('find.pick',{});paint();OR.$('#q').focus({preventScroll:true})};
OR.act.fmore=function(id){var g=view&&view.groups.filter(function(x){return x.id===id})[0],el=OR.$('[data-g="'+id+'"]');if(!g||!el)return;var was=open[id]||g.first,now=open[id]=was+12,l=OR.$('.fs-l',el),b=OR.$(':scope>.fs-more',el),rest=g.rows.length-now;l.insertAdjacentHTML('beforeend',g.rows.slice(was,now).map(function(r){return row(r)}).join(''));if(rest>0)b.innerHTML='עוד '+rest+OR.i('next',13);else b.remove();var f=l.children[was]&&l.children[was].querySelector('a,button,summary');if(f)f.focus({preventScroll:true})};
/* ״העלו אותך חזן?״: התפילה של עכשיו, במניין ובסדר המלא */
OR.act.chazan=function(k){OR.asChazan=k;OR.go('pray/'+k)};
/* פותחים עמוד של רשימה ישר על השורה הנכונה */
OR.act.fopen=function(v){var i=v.indexOf('|'),p=v.slice(0,i),t=OR.norm(v.slice(i+1)),n=0;OR.go(p.split('/').map(encodeURIComponent).join('/'));(function look(){if(++n>60)return;var l=location.hash.indexOf('#'+p.split('/')[0])===0?[].slice.call(document.querySelectorAll('#app details')):[],d=l.filter(function(x){var s=x.querySelector('summary b')||x.querySelector('summary');return s&&OR.norm(s.textContent)===t})[0];
 if(!d){var m=l.length&&OR.$('[data-do=mzmore]');if(m)m.click();return setTimeout(look,50)}d.open=true;var s=d.querySelector('summary');setTimeout(function(){scrollTo(0,Math.max(0,d.getBoundingClientRect().top+scrollY-80));s.focus({preventScroll:true})},60)})()};
OR.finder={search:search,nz:nz};
})();
