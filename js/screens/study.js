/* לימוד מהבית: קטעי לימוד, מנהג, תפילה ושיר לכל קהילה. ומסלולי לימוד: צעד אחר צעד, עם שאלה ומקור. */
(function(){
'use strict';
var ui=OR.ui,A=OR.art,E=OR.esc,St=OR.store;
var KIND={study:['לימוד','lampbook'],custom:['מנהג','tablebread'],prayer:['תפילה','siddur'],song:['שיר','lyre']},ORDER=['study','custom','prayer','song'],SEASON={elul:[6],tishrei:[7]};
var clean=function(p){return String(p||'').replace(/(\/\d+)-\d+$/,'$1')};
OR.prep.housestudy=function(a){var o={list:a,byId:{},of:{}};a.forEach(function(x){o.byId[x.id]=x;if(x.of)(o.of[x.of]=o.of[x.of]||[]).push(x)});
 o.at=function(c){return a.filter(function(x){return (x.c||[]).indexOf(c)>=0})};
 o.world=function(){return a.filter(function(x){return !(x.c||[]).length&&x.place})};
 return o};
function row(x,o){return ui.row(Object.assign({to:'house-study/'+x.id,icon:ui.pi(KIND[x.kind]?KIND[x.kind][1]:'lampbook',44),over:KIND[x.kind]?KIND[x.kind][0]:'',t:x.t,s:x.lead||''},o||{}))}
/* קישור שקט מתחת לרגע או למנהג שהקטע מעמיק בו */
OR.studyOf=function(id){var H=OR.sets.housestudy,l=H&&id&&H.of[id];return l?'<p class="hsl">'+l.map(function(x){return ui.a('house-study/'+x.id,E(x.t)+OR.i('next',14),'more')}).join('')+'</p>':''};
/* מדור בעמוד הקהילה: רק מה שלא נתלה כבר ברגע או במנהג. shown: מה שכבר מוצג למעלה */
OR.houseStudy=function(c,shown){var H=OR.sets.housestudy;if(!H)return '';var l=H.at(c.id).filter(function(x){return !x.of||!(shown||{})[x.of]});if(!l.length)return '';
 l.sort(function(x,y){return x.c.length-y.c.length});var a=l.slice(0,3),b=l.slice(3);
 return ui.sec('לימוד מהבית',ui.rows(a.map(function(x){return row(x)}))+(b.length?'<details class="fold"><summary>עוד '+b.length+'</summary>'+ORDER.map(function(k){var z=b.filter(function(x){return x.kind===k});return z.length?ui.rows(z.map(function(x){return row(x)})):''}).join('')+'</details>':''))};
/* קטע אחד ליום, מהבית של המשתמש, שעוד לא נקרא */
OR.studyToday=function(d){var H=OR.sets.housestudy,me=OR.me();if(!H)return '';var l=H.list.filter(function(x){return (x.c||[]).some(function(c){return c===me.father||c===me.mother})&&(!x.when||(SEASON[x.when]||[]).indexOf(d.monthNum)>=0)});
 if(!l.length){var c=OR.community(me.father);l=c&&c.parent?H.at(c.parent).filter(function(x){return !x.when}):[]}
 var x=OR.fresh.pick('hs',l,1,d.iso)[0];return x?row(x,{over:'לימוד מהבית'}):''};
function world(H){var g={};H.world().forEach(function(x){(g[x.place]=g[x.place]||[]).push(x)});
 return {t:'קהילות בעולם',tab:'people',html:ui.top('קהילות בעולם',{sub:'לימוד קצר מכל מקום'})+OR.trail.html()+'<div class="sec" style="padding-top:8px">'+Object.keys(g).sort(function(a,b){return a.localeCompare(b,'he')}).map(function(p){return '<h3 class="gen">'+E(p)+'</h3>'+ui.rows(g[p].map(function(x){return row(x)}))}).join('')+'</div>'}}
OR.screen('house-study',function(a){return Promise.all([OR.need('housestudy'),OR.need('communities'),OR.need('people').catch(function(){}),OR.need('stories').catch(function(){})]).then(function(r){
 var H=r[0];if(a[0]==='world')return world(H);
 var x=H.byId[a[0]];if(!x)return {t:'',html:ui.top('')+ui.empty('הקטע לא נמצא','',ui.a('houses','לכל הקהילות','btn'))};
 var P=OR.sets.people,S=OR.sets.stories,me=OR.me(),c=(x.c||[]).indexOf(me.father)>=0?me.father:(x.c||[]).indexOf(me.mother)>=0?me.mother:(x.c||[])[0],C=c&&OR.community(c),s=/^story\//.test(x.story||'')&&S&&S.byId[x.story.slice(6)],p=/^person\//.test(x.story||'')&&P&&P.byId[x.story.slice(7)],told=s||p,b=told&&x.b.length>1?x.b.slice(-1):x.b,
  of=null;if(x.of)(x.c||[]).some(function(i){var k=OR.community(i);of=k&&(k.moments||[]).concat(k.customs||[]).filter(function(m){return m.id===x.of})[0];return of});
 var text=[x.t,x.lead||''].concat(x.b).join(' '),k=KIND[x.kind]||KIND.study,read=(x.read||[]).filter(function(q){return q.path}),pool=c?H.at(c):H.world(),seen=OR.fresh.seen('hs'),nx=pool.filter(function(y){return y.id!==x.id&&!seen[y.id]})[0]||pool.filter(function(y){return y.id!==x.id})[0];
 var rel=[].concat(x.rel||[]).map(function(q){q=String(q);var y=/^story\//.test(q)&&S&&S.byId[q.slice(6)],z=/^person\//.test(q)&&P&&P.byId[q.slice(7)];return y?{t:y.t,to:q}:z?{t:z.s||z.n,to:q}:null}).filter(Boolean);
 return {t:x.t,tab:'people',kind:'text',html:ui.top(k[0]+' מהבית',{sub:C?OR.houseName(C):x.place||'',tools:OR.read.size()})+OR.trail.html()+
  A.hero(A.tell(text,{id:x.id,era:'recent',c:c?[c]:[]},x.id),'psty')+ui.band()+
  '<article class="prose st" style="font-size:calc(var(--fs)*.79)"><h1>'+E(x.t)+'</h1>'+(x.lead?'<p class="hld">'+E(x.lead)+'</p>':'')+ui.paras(b,{c:x.c||[],p:p?[p.id]:s?s.people:[]})+'</article>'+
  (x.sure===false?'<p class="in hsn">לפי מסורת הקהילה.</p>':'')+(OR.rc?OR.rc.end('hs/'+x.id,{next:nx&&'house-study/'+nx.id}):'')+
  (told?ui.sec(s?'הסיפור':'על מי מדובר','<div class="rows">'+(s?OR.tale(s):ui.person(p,{size:52}))+'</div>'):'')+
  (read.length?ui.sec('קוראים יחד','<div class="pds hrd">'+read.map(function(q){return ui.a(clean(q.path),'<span class="pdt"><b>'+E(q.t)+'</b>'+(q.ask?'<span>'+E(q.ask)+'</span>':'')+'</span>'+OR.i('next',15,'go'),'pdi')}).join('')+'</div>'):'')+
  '<div class="sec">'+OR.sources(x.src)+'</div>'+
  OR.pardesBox([],{chips:[of&&C&&{t:of.t,to:'community/'+C.id},C&&{t:OR.houseName(C),to:'community/'+C.id}].filter(function(q,i,l){return q&&!(of&&i===1&&l[0]&&l[0].to===q.to&&l[0].t===q.t)}).concat(rel,nx?[{t:'הבא: '+nx.t,to:'house-study/'+nx.id}]:[])}),
  after:function(){OR.fresh.mark('hs',x.id)}}})});

/* ---------- מסלולי לימוד ----------
   שמירה במכשיר: shiur = {מזהה:{d:{0:1}, c: הצעד הפתוח}} */
OR.prep.shiurim=function(o){o.byId={};o.items.forEach(function(x){o.byId[x.id]=x});o.group={};o.groups.forEach(function(g){g.items=g.items.filter(function(i){return o.byId[i]});g.items.forEach(function(i){o.group[i]=o.group[i]||g})});return o};
function prog(id){var p=St.get('shiur',{})[id]||{};return {d:p.d||{},c:p.c==null?null:p.c}}
function keep(id,p){var s=Object.assign({},St.get('shiur',{}));if(p)s[id]=p;else delete s[id];St.set('shiur',s)}
function count(x){var d=prog(x.id).d;return x.steps.filter(function(s,i){return d[i]}).length}
function trow(x){var k=count(x),n=x.steps.length;return ui.row({to:'shiur/'+x.id,t:x.t,s:x.topic||(n+' צעדים'),end:k===n?OR.i('check',18):k?k+' מתוך '+n:null})}
var openG=null;
OR.screen('shiurim',function(){return OR.need('shiurim').then(function(S){
 var on=S.items.filter(function(x){var k=count(x);return k&&k<x.steps.length});
 return {t:'מסלולי לימוד',tab:'pardes',html:ui.top('מסלולי לימוד',{sub:S.items.length+' מסלולים קצרים, צעד אחר צעד'})+OR.trail.html()+
  (on.length?ui.sec('להמשיך',ui.rows(on.slice(0,4).map(trow))):'')+
  '<div class="sec shg">'+S.groups.map(function(g,i){var done=g.items.filter(function(q){var x=S.byId[q];return count(x)===x.steps.length}).length;
   return '<details class="cus" data-g="'+i+'"'+(openG===i||openG==null&&!on.length&&i===1?' open':'')+'><summary><b>'+E(g.t)+'</b><small>'+(done?done+' מתוך '+g.items.length:g.items.length+'')+'</small></summary>'+ui.rows(g.items.map(function(q){return trow(S.byId[q])}))+'</details>'}).join('')+'</div>',
  after:function(r){[].forEach.call(r.querySelectorAll('.shg details'),function(d){d.addEventListener('toggle',function(){if(d.open)openG=+d.dataset.g;else if(openG===+d.dataset.g)openG=-1})})}}})});
OR.screen('shiur',function(a){return OR.need('shiurim').then(function(S){
 var x=S.byId[a[0]];if(!x)return {t:'',html:ui.top('')+ui.empty('המסלול לא נמצא','',ui.a('shiurim','לכל המסלולים','btn'))};
 var n=x.steps.length,g=S.group[x.id],box;
 function first(p){for(var i=0;i<n;i++)if(!p.d[i])return i;return -1}
 function body(){var p=prog(x.id),k=count(x),cur=p.c==null?(k===n?-1:first(p)):p.c;
  return '<div class="shp" role="img" aria-label="'+k+' מתוך '+n+' צעדים">'+x.steps.map(function(s,i){return '<i'+(p.d[i]?' class="on"':i===cur?' class="at"':'')+'></i>'}).join('')+'</div><ol class="steps shs">'+x.steps.map(function(s,i){var on=i===cur,src=typeof s.src==='string'&&s.src?s.src:Array.isArray(s.src)?(s.src[0]||[])[0]||'':'',role=s.kind||OR.ROLE[s.role]||'';
   return '<li class="'+(p.d[i]?'ok ':'')+(on?'is':'')+'"><button type="button" class="sht" data-do="shs:'+i+'" aria-expanded="'+on+'">'+(role?'<small>'+E(role)+'</small>':'')+'<b>'+E(s.t)+'</b></button>'+(on?'<div class="shb">'+(s.b?'<p>'+OR.linkNames(E(s.b),{e:OR.erasOf([['',s.path]])})+'</p>':'')+(s.ask?'<p class="shq">'+E(s.ask)+'</p>':'')+'<div class="sha">'+(s.path?ui.a(clean(s.path),E(src?'לקרוא: '+src:'לקרוא במקור'),'more'):'')+ui.b('shn:'+i,i===n-1?'סיימתי':'הבא','btn sm')+'</div></div>':'')+'</li>'}).join('')+'</ol>'+
   (k===n?'<div class="homeb"><small>המסלול הושלם</small><p>'+OR.say({plain:'יישר כוח.',short:'יישר כוח.',warm:'יישר כוח, תזכו למצוות.',hasid:'יישר כוח, בשמחה.'})+'</p></div><p class="in" style="padding-top:10px">'+ui.b('shr','ללמוד מחדש','btn lite sm')+'</p>':'')}
 function draw(focus){box.innerHTML=body();if(focus!=null){var e=box.querySelectorAll('.shs>li')[focus];if(e){var y=e.getBoundingClientRect().top;if(y<70||y>innerHeight*.6)scrollTo(0,scrollY+y-90);var b=e.querySelector('button');if(b)b.focus({preventScroll:true})}}}
 OR.act.shs=function(v){var p=prog(x.id);p.c=p.c===+v?-1:+v;keep(x.id,p);draw()};
 OR.act.shn=function(v){var p=prog(x.id),i=+v,nx;p.d=Object.assign({},p.d);p.d[i]=1;nx=i+1<n?i+1:-1;if(nx<0){nx=first(p)}p.c=nx;keep(x.id,p);OR.did.set('learn');draw(nx>=0?nx:n-1)};
 OR.act.shr=function(){keep(x.id,null);draw(0)};
 var next=g?g.items[g.items.indexOf(x.id)+1]:null,ch=[].concat(x.rel||[],next?[next]:[]).filter(function(i,k,l){return S.byId[i]&&i!==x.id&&l.indexOf(i)===k}).slice(0,4).map(function(i){return {t:S.byId[i].t,to:'shiur/'+i}});
 return {t:x.t,tab:'pardes',kind:'text',html:ui.top('מסלול לימוד',{sub:x.topic||g&&g.t||'',tools:OR.read.size()})+OR.trail.html()+'<article class="prose st" style="font-size:calc(var(--fs)*.79)"><h1>'+E(x.t)+'</h1>'+(x.intro?'<p>'+E(x.intro)+'</p>':'')+'</article><div id="shx">'+body()+'</div>'+OR.pardesBox([],{chips:ch.concat([{t:'לכל המסלולים',to:'shiurim'}])}),
  after:function(r){box=OR.$('#shx',r)}}})});
OR.shiurRow=function(){return ui.row({to:'shiurim',icon:ui.pi('road',46),t:'מסלולי לימוד',s:'נושא אחד, כמה צעדים קצרים, ושאלה בדרך'})};
})();
