/* סיפורים: מעשה אחד, מקור אחד, ומשהו לקחת הביתה. */
(function(){
'use strict';
var ui=OR.ui,A=OR.art,E=OR.esc;
OR.prep.stories=function(a){var o={list:a,byId:{}};a.forEach(function(s){o.byId[s.id]=s});
 /* בחירה יומית: קודם מהבית, ולאישה קודם סיפורי נשים */
 o.pick=function(me,d,n,moment){var f=OR.family(me.father),m=me.mother?OR.family(me.mother):{},seen=OR.store.get('read',{}),seed=d.iso;
  return a.filter(function(s){return (!s.who||s.who==='all'||s.who===me.g)&&(!moment||(s.tags||[]).indexOf(moment)>=0)}).map(function(s){var h=(s.c||[]).some(function(c){return f[c]})?26:(s.c||[]).some(function(c){return m[c]})?18:0,w=(s.who===me.g?12:0)+OR.nearHeart(s);return [h+w-(seen[s.id]?60:0)+OR.shuffle(s.id,seed)%40,s]}).sort(function(x,y){return y[0]-x[0]}).slice(0,n).map(function(x){return x[1]})};return o};
/* אמונה וביטחון: לפי הנושאים שכתובים על הסיפור עצמו */
var FAITH=['ביטחון','אמונה','תקווה','כשקשה','חיזוק','נחמה','השגחה','הודיה','תפילה','פרנסה','מסירות נפש'];
function has(s,l){return (s.tags||[]).some(function(t){return l.indexOf(t)>=0})}
function forMe(s,me){return !s.who||s.who==='all'||s.who===me.g}
function fresh(l,seen){return l.filter(function(s){return !seen[s.id]}).concat(l.filter(function(s){return seen[s.id]}))}
/* סיפורי צדיקים: ההמשך של דור דור. בוחרים אדם, וכל הסיפורים עליו במקום אחד */
var BYC=null;
function byPeople(S,P){if(BYC)return BYC;var m={};S.list.forEach(function(s){(s.people||[]).forEach(function(id){if(P.byId[id])(m[id]=m[id]||[]).push(s)})});return BYC=m}
function manyOf(n){return n===1?'סיפור אחד':n===2?'שני סיפורים':n+' סיפורים'}
/* ---------- כרטיסים, שלושה בשורה, כמו בפרדס ובדור דור ----------
   ציור לא חוזר בתוך תשעה כרטיסים סמוכים. taleGrid לסיפורים, sageGrid לצדיקים */
function near(used,make){var k,i;for(i=0;i<9;i++){k=make(i);if(used.slice(-9).indexOf(k)<0)break}used.push(k);return k}
var taken=[];
OR.taleCard=function(s,sub){var P=OR.sets.people,w=P&&P.byId[s.from||(s.people||[])[0]];
 var k=near(taken,function(i){return i?A.tell(s.t+' '+(s.tags||[]).join(' '),w,s.id+i,taken.slice(-9)):s.pic||A.scene(s.scene,s.id,1)});
 return ui.a('story/'+s.id,A.pic(k,{small:1,eager:taken.length<13})+'<b>'+E(s.t)+'</b>'+(sub?'<small>'+E(sub)+'</small>':''),'tc')};
OR.taleGrid=function(l,sub){taken=[];return '<div class="tg">'+l.map(function(s){return OR.taleCard(s,sub?sub(s):s.who1)}).join('')+'</div>'};
OR.sageGrid=function(l,sub,to){var used=[];return '<div class="tg">'+l.map(function(p){var k=near(used,function(i){return A.paint(p,i||'',1).k}),x=sub?sub(p):'';
 return ui.a((to||'person/')+p.id,'<span class="tp">'+A.pic(k,{small:1,eager:used.length<13})+OR.seal(p,{size:40})+'</span><b>'+E(p.s||p.n)+'</b>'+(x?'<small>'+E(x)+'</small>':''),'tc')}).join('')+'</div>'};
function byScreen(S,P,era){
 var m=byPeople(S,P),me=OR.me(),ids=Object.keys(m).sort(function(a,b){return m[b].length-m[a].length||(P.byId[b].lvl||0)-(P.byId[a].lvl||0)}),f=OR.family(me.father),g=OR.family(me.mother),pp=function(id){return P.byId[id]},grid=function(l){return OR.sageGrid(l.map(pp),function(p){return manyOf(m[p.id].length)},'stories/of/')};
 if(era){var el=ids.filter(function(id){return pp(id).era===era}),n=30;if(!el.length)return {t:'',html:ui.top('')+ui.empty('אין כאן עדיין סיפורים','',ui.a('stories/by','לכל הצדיקים','btn'))};
  return {t:'סיפורי צדיקים · '+A.ERA_NAMES[era],tab:'extras',html:ui.top(A.ERA_NAMES[era],{sub:el.length+' צדיקים עם סיפורים'})+A.hero(OR.eraPic[era])+ui.band()+'<div class="sec" id="seg">'+grid(el.slice(0,n))+(el.length>n?ui.b('semore','עוד צדיקים','btn lite st-more'):'')+'</div>',
   after:function(){OR.act.semore=function(v,e){var t=document.createElement('div');t.innerHTML=grid(el.slice(n,n+=30));var G=OR.$('#seg .tg');[].slice.call(t.firstChild.children).forEach(function(x){G.appendChild(x)});if(n>=el.length)e.remove()}}}}
 var mine=ids.filter(function(id){return (pp(id).c||[]).some(function(c){return f[c]||g[c]})}).slice(0,9),no={};mine.forEach(function(x){no[x]=1});var top=ids.filter(function(id){return !no[id]&&!/^(adam|avot|egypt|judges|kings|prophets|return)$/.test(pp(id).era)}).slice(0,9),cnt={};ids.forEach(function(id){cnt[pp(id).era]=(cnt[pp(id).era]||0)+1});
 return {t:'סיפורי צדיקים',tab:'extras',html:ui.top('סיפורי צדיקים',{sub:'בוחרים צדיק, וכל הסיפורים עליו'})+
  '<div class="in" style="padding-top:12px"><input type="search" id="sbq" placeholder="שם הצדיק או כינוי" aria-label="חיפוש צדיק" autocomplete="off" enterkeyhint="search"></div><div id="sbr" class="in" style="padding-top:14px"></div><div id="sbm">'+
  (mine.length?ui.sec('מהבית שלי',grid(mine)):'')+ui.sec('עם הרבה סיפורים',grid(top))+
  ui.sec('לפי הדורות',OR.ages.slice().reverse().map(function(g){var l=g[1].filter(function(e){return cnt[e]});return l.length?'<h3 class="age"><span>'+g[0]+'</span></h3><div class="eras">'+l.map(function(e,i){return ui.a('stories/era/'+e,A.pic(OR.eraPic[e],{small:i||l.length%3!==1})+'<b>'+A.ERA_NAMES[e]+'</b><small>'+cnt[e]+' צדיקים</small>','era')}).join('')+'</div>':''}).join(''),{cls:'ages'})+
  '<div class="sec">'+ui.a('stories','כל הסיפורים לפי נושא','btn lite st-more')+'</div></div>',
  after:function(root){var q=OR.$('#sbq',root),o=OR.$('#sbr',root),mm=OR.$('#sbm',root);q.addEventListener('input',function(){var k=OR.norm(q.value.trim());mm.hidden=!!k;if(!k){o.innerHTML='';return}var l=ids.filter(function(id){var p=pp(id);return [p.n,p.s].concat(p.aka||[],p.kin||[]).some(function(x){return x&&OR.norm(x).indexOf(k)>=0})}).slice(0,30);o.innerHTML=l.length?grid(l):'<p class="sub">לא מצאנו סיפור על השם הזה.</p>'})}}}
function ofScreen(S,P,id){var p=P.byId[id],l=p&&byPeople(S,P)[id];if(!l)return {t:'',html:ui.top('')+ui.empty('אין כאן עדיין סיפורים','',ui.a('stories/by','לכל הצדיקים','btn'))};
 var seen=OR.store.get('read',{}),nm=p.s||p.n;l=l.slice().sort(function(a,b){return (seen[a.id]?1:0)-(seen[b.id]?1:0)});var rd=l.filter(function(s){return seen[s.id]}).length;
 return {t:'סיפורים על '+nm,tab:'extras',html:ui.top('סיפורים על '+nm,{sub:manyOf(l.length)+(rd?', קראת '+rd:'')})+'<div class="in" style="padding-top:10px">'+ui.rows([ui.row({to:'person/'+id,icon:OR.seal(p,{size:56}),t:p.n,s:[OR.ago(p),p.lead].filter(Boolean).join(' · ')})])+'</div><div class="sec" style="padding-top:10px">'+OR.taleGrid(l,function(s){return seen[s.id]?'קראת':''})+'</div><p class="in st-end" style="padding-top:22px">'+ui.a('stories/by','לצדיקים נוספים','btn lite')+'</p>'}}
/* הנושאים בדף הסיפורים: [תגית, שם, ציור]. תגית ריקה: לילדים. עדיף כפולה של שלוש */
var TOPIC=[['','לילדים','story-father-son'],['נשים','נשים צדקניות','story-mother-candles'],['תפילה','תפילה','shul'],['צדקה','צדקה','story-tzedaka'],['חסד','חסד','caravan'],['שבת','שבת','story-shabbat-table'],['שמחה','שמחה','story-wedding'],['פרנסה','פרנסה','oven'],['ענווה','ענווה','path'],['לימוד תורה','לימוד תורה','lectern'],['חז״ל','חז״ל','b-bavli'],['חסידות','חסידות','tish']];
OR.screen('stories',function(a){if(/^(by|of|era)$/.test(a[0]||''))return Promise.all([OR.need('stories'),OR.need('people'),OR.need('communities')]).then(function(r){return a[0]==='of'?ofScreen(r[0],r[1],a[1]):byScreen(r[0],r[1],a[0]==='era'?a[1]:'')});
 return Promise.all([OR.need('stories'),OR.need('communities'),OR.need('people').catch(function(){})]).then(function(r){
 var S=r[0],me=OR.me(),d=OR.engine.day(OR.clock().focusIso),mode=a[0]||'',k=a[1]?decodeURIComponent(a[1]):'',l,t='סיפורים',seen=OR.store.get('read',{}),tags={},em=mode==='emuna',mix=function(l){return l.map(function(s){return [OR.shuffle(s.id,d.iso),s]}).sort(function(x,y){return x[0]-y[0]}).map(function(x){return x[1]})};
 S.list.forEach(function(s){(s.tags||[]).forEach(function(x){tags[x]=(tags[x]||0)+1})});
 var F=S.list.filter(function(s){return forMe(s,me)&&has(s,FAITH)});
 if(mode==='house'){var f=OR.family(k);l=S.list.filter(function(s){return (s.c||[]).some(function(c){return f[c]})});t='סיפורים מ'+OR.houseName(OR.community(k))}
 else if(mode==='tag'){l=S.list.filter(function(s){return (s.tags||[]).indexOf(k)>=0});t=k}
 else if(mode==='kids'){l=S.list.filter(function(s){return s.kids});t='לספר לילדים'}
 else if(em){t='סיפורי אמונה וביטחון';if(FAITH.indexOf(k)<0)k='';l=mix(k?F.filter(function(s){return has(s,[k])}):F)}
 else l=S.pick(me,d,S.list.length);
 l=fresh(l,seen);
 var main=!mode,shown=main?9:24,rd=l.filter(function(s){return seen[s.id]}).length,
  sub=function(s){return seen[s.id]?'קראת':s.who1||''},
  chips=em?ui.chip({to:'stories/emuna',t:'הכול',on:!k})+FAITH.map(function(x){return ui.chip({to:'stories/emuna/'+encodeURIComponent(x),t:x,on:k===x})}).join(''):'',
  door=!main?'':ui.a('stories/emuna',A.pic('sunrise',{eager:1})+'<span><b>סיפורי אמונה וביטחון</b><small>'+F.length+' סיפורים קצרים שמחזקים את הלב</small></span>','sdoor'),
  topics=!main?'':ui.sec('לפי נושא','<div class="eras">'+[ui.a('stories/by',A.pic('story-study-night')+'<b>סיפורי צדיקים</b><small>בוחרים צדיק, וכל הסיפורים עליו</small>','era')].concat(TOPIC.map(function(x){var n=x[0]?tags[x[0]]||0:S.list.filter(function(s){return s.kids}).length;return n?ui.a(x[0]?'stories/tag/'+encodeURIComponent(x[0]):'stories/kids',A.pic(x[2],{small:1})+'<b>'+x[1]+'</b><small>'+n+' סיפורים</small>','era'):''})).join('')+'</div>'),
  end=function(){return '<div class="sec st-end">'+(!main?ui.a('stories','לכל הנושאים','btn lite'):ui.a('stories/emuna','סיפורי אמונה וביטחון','btn lite'))+ui.a('moment','רגע של אמונה','btn lite')+'</div>'};
 var pl=OR.store.get('place',{}),cont=!main?[]:Object.keys(pl).filter(function(x){return /^(story|person)\//.test(x)}).sort(function(a,b){return pl[b].at-pl[a].at}).slice(0,3).map(function(x){return ui.row({to:x,icon:ui.pi('redribbon',44),t:pl[x].t,s:/^person/.test(x)?'דף של צדיק':'סיפור'})});
 return {t:t,tab:'home',html:ui.top(t,{sub:l.length.toLocaleString('he')+' סיפורים'+(rd?', קראת '+rd:', לכל אחד מקור')})+(cont.length?ui.sec('להמשיך מאיפה שעצרתי',ui.rows(cont)):'')+door+topics+'<div class="sec"'+(chips?' style="padding-top:12px"':'')+'>'+(main?'<h2>בשבילך היום</h2>':'')+(chips?'<div class="chips line">'+chips+'</div>':'')+(l.length?'':'<p class="sub" style="padding-top:16px">אין כאן עדיין סיפורים.</p>')+'<div id="sl" style="margin-top:14px">'+OR.taleGrid(l.slice(0,shown),sub)+'</div>'+(l.length>shown?ui.b('smore','עוד סיפורים','btn lite st-more'):'')+'</div>'+(l.length>shown?'<div id="sle"></div>':end()),
 after:function(root){var c=OR.$('.chips .on',root);if(c&&c.scrollIntoView&&k)c.parentNode.scrollLeft+=c.getBoundingClientRect().left-c.parentNode.getBoundingClientRect().left-c.parentNode.clientWidth/2+c.offsetWidth/2;
  OR.act.smore=function(v,e){OR.$('#sl .tg').insertAdjacentHTML('beforeend',l.slice(shown,shown+=24).map(function(s){return OR.taleCard(s,sub(s))}).join(''));if(shown>=l.length){e.remove();var z=OR.$('#sle');if(z)z.outerHTML=end()}}}}})});
/* סיפור אחד, מכל מקום: מסיפורי הצדיקים, או מהדף של אדם ב״דור דור״ (from, ומזהה כמו levi-2) */
OR.storyOf=function(id){return Promise.all([OR.need('stories'),OR.need('storytext'),OR.need('people').catch(function(){}),OR.need('bedtime').catch(function(){})]).then(function(r){
 var s=r[0].byId[id],P=r[2],m=/^(.+)-(\d+)$/.exec(id),pid=s?s.from:m&&P&&P.byId[m[1]]?m[1]:'',p=pid&&P&&P.byId[pid];
 if(s&&!pid)return r[1][id]?{s:s,x:r[1][id]}:null;if(!p)return null;
 return OR.need('bio-'+p.era).then(function(B){var b=B[pid]||{},n=m?+m[2]:0,l=b.stories||[],y=l.filter(function(q){return q.id===id})[0]||(n===1?b.story:l[n-2]);if(!y||!(y.b||[]).length)return null;
  var o=Object.assign({id:id,t:y.t,people:[pid],c:p.c||[],tags:[],from:pid},s||{},y.scene?{scene:y.scene}:{},y.pic?{pic:y.pic}:{}),src=typeof y.src==='string'?y.src:'',done=function(l){return {s:o,x:{b:y.b,home:y.home||'',src:src?[[l,src]]:[],all:b.src||[],key:src,pardes:y.pardes||(n===1?b.pardes:null)}}};
  if(Array.isArray(y.src))return {s:o,x:{b:y.b,home:y.home||'',src:y.src,all:b.src||[],pardes:y.pardes}};
  var l1=(b.src||[]).filter(function(q){return q[1]===src})[0];if(!src||l1)return done(l1?l1[0]:'');return OR.pardes.label(src).then(function(t){return done(OR.gloss&&OR.gloss.expand?OR.gloss.expand(t,'label'):t)}).catch(function(){return done('המקור')})})})};
/* הסיפור הבא: אחד, שעוד לא נקרא. קודם אותו אדם, אחר כך אותו נושא, אחר כך אותו בית. כשהכול נקרא חוזרים אל מה שנקרא מזמן */
var WIDE=/^(moment|חז״ל|אחרונים|ראשונים|ילדים|בוקר|בדרך|לפני .*|אחרי תפילה)$/;
function words(t){return OR.bare(t).replace(/[^א-ת ]/g,'').split(' ').filter(function(w){return w.length>2})}
function nextOf(s,S,me,rd,who,not){
 var old=Object.keys(rd),l=S.list.filter(function(y){return y.id!==s.id&&y.id!==not&&forMe(y,me)}),un=l.filter(function(y){return !rd[y.id]}),w=words(s.t),cnt={},best=null,top=-1;
 if(!un.length){var half={};old.slice(0,Math.ceil(old.length/2)).forEach(function(i){half[i]=1});un=l.filter(function(y){return half[y.id]})}
 S.list.forEach(function(y){(y.tags||[]).forEach(function(t){cnt[t]=(cnt[t]||0)+1})});
 un.forEach(function(y){
  var p=(y.people||[]).filter(function(i){return (s.people||[]).indexOf(i)>=0})[0],g=(y.tags||[]).filter(function(t){return !WIDE.test(t)&&(s.tags||[]).indexOf(t)>=0}).sort(function(a,b){return (FAITH.indexOf(b)>=0)-(FAITH.indexOf(a)>=0)||cnt[a]-cnt[b]}),c=(y.c||[]).filter(function(i){return (s.c||[]).indexOf(i)>=0})[0];
  if(p&&words(y.t).filter(function(x){return w.indexOf(x)>=0}).length>1)return; /* אותו סיפור בנוסח אחר */
  var v=(p?60:0)+Math.min(45,g.reduce(function(n,t){return n+(FAITH.indexOf(t)>=0?16:12)+(cnt[t]<20?5:0)},0))+(c?14:0)+OR.shuffle(y.id,s.id)%12;
  if(v>top){top=v;best={s:y,p:p,g:g[0],c:c}}});
 if(!best)return null;var q=best.p&&who.filter(function(x){return x.id===best.p})[0],h=best.c&&OR.community(best.c);
 return {s:best.s,why:q?'עוד סיפור על '+(q.s||q.n):best.g?'גם הוא על '+best.g:h?'עוד סיפור מ'+OR.houseName(h):'עוד סיפור טוב להמשיך איתו'}}
OR.screen('story',function(a,cv){return Promise.all([OR.storyOf(a[0]),OR.need('communities')]).then(function(r){
 var z=r[0],bed=a[1]==='bed'&&OR.sets.bedtime&&OR.sets.bedtime.byId[a[0]];if(!z)return {t:'',html:ui.top('')+ui.empty('הסיפור לא נמצא','',ui.a('stories','לכל הסיפורים','btn'))};
 var s=z.s,x=z.x,S=OR.sets.stories,P=OR.sets.people,who=(s.people||[]).map(function(i){return P&&P.byId[i]}).filter(Boolean),me=OR.me(),d=OR.engine.day(OR.clock().focusIso),rd=Object.assign({},OR.store.get('read',{})),
  hs=OR.houseAfter?OR.houseAfter(s)||'':'',hid=(/#story\/([^"\/]+)/.exec(hs)||[])[1],nx=nextOf(s,S,me,rd,who,hid);
 var src=x.src.length?x.src:x.all||[],paint=s.pic||(s.scene?A.scene(s.scene,s.id):A.tell(s.t+' '+x.b.join(' '),who[0],s.id));
 return OR.related('story/'+s.id,14).then(function(l){var no={};who.forEach(function(p){no['person/'+p.id]=1});if(nx)no['story/'+nx.s.id]=1;if(hid)no['story/'+hid]=1;
  /* זה לא נגמר כאן: מי עוד קשור, ולמה. הספרים עצמם כבר בפרדס שלמעלה */
  return Promise.all([OR.pardesPart({pardes:x.pardes,src:src,key:x.key,chips:[],back:cv&&cv.back}),OR.threadBox(l.filter(function(y){return !no[y.to]&&/^(person|maase|tefila|luach|more)$/.test(y.role)}).slice(0,5))])}).then(function(o){var pd=o[0];
 return {t:s.t,tab:'home',kind:'text',html:ui.top('סיפור',{sub:who.map(function(p){return p.s||p.n}).join(', '),tools:ui.b('sharest:'+s.id,OR.i('share',21),'ib','שיתוף')+OR.read.tools()})+OR.trail.html()+A.hero(paint,'psty')+(who[0]?A.strip(who[0]):ui.band())+
  '<article class="prose st" style="font-size:calc(var(--fs)*.79)"><h1>'+E(s.t)+'</h1>'+ui.paras(x.b,{p:x.p||s.people,c:s.c,e:x.p||(s.people||[]).length?[]:OR.erasOf(x.src)})+'</article>'+
  (x.src.length?'<p class="in stsrc">'+x.src.slice(0,3).map(function(y){return OR.refLink(y)}).join('')+'</p>':'')+
  (bed&&bed.ask?'<div class="homeb"><small>'+(me.kids?'לשאול את הילדים':'לחשוב על זה')+'</small><p>'+E(bed.ask)+'</p></div>':'')+(x.home?'<div class="homeb"><small>נקודה למחשבה</small><p>'+E(x.home)+'</p></div>':'')+(OR.toolRow?OR.toolRow(s.t+' '+(s.tags||[]).join(' ')):'')+(OR.rc?OR.rc.end('story/'+s.id,{next:nx&&'story/'+nx.s.id}):'')+
  hs+
  (who.length?ui.sec('מי בסיפור','<div class="rows">'+who.map(function(p){return ui.person(p,{size:52})}).join('')+'</div>'):'')+pd.html+o[1]+
  (nx?'<section class="sec snext"><h2>הסיפור הבא</h2><p class="sub">'+E(nx.why)+'</p>'+OR.tale(nx.s,{cls:'big',sub:[nx.s.who1,nx.s.mins===1?'דקה':nx.s.mins?nx.s.mins+' דק׳':''].filter(Boolean).join(' · ')})+ui.a('stories/emuna','עוד סיפורי אמונה וביטחון','more')+'</section>':''),
  after:function(root){delete rd[s.id];rd[s.id]=1;OR.store.set('read',rd);if(OR.did.has('moment')===false)OR.did.set('moment');pd.after(root);OR.read.prose(root,'story/'+s.id,s.t)},leave:OR.read.detach}})})});
OR.act.sharest=function(id){OR.storyOf(id).then(function(z){if(!z)return;var s=z.s,x=z.x;OR.share('*'+s.t+'*\n\n'+x.b.join('\n\n')+(x.home?'\n\nנקודה למחשבה: '+x.home:'')+(x.src.length?'\n\nמקור: '+x.src.map(function(y){return y[0]}).slice(0,2).join(', '):'')+'\nהסידור היומי שלי'+(OR.config.site?' · '+OR.config.site+'/#story/'+id:''))})};
/* רגע של אמונה: ציור רגוע של נוף, משפט אחד, וסיפור אחד קצר. "עוד רגע" מביא אחר. מה שהופיע לא חוזר עד שהכול מוצה */
var CALM={day:['sunrise','stream','birches','path','blossom','b-t5','sahel','fieldgate','b-t20','hills','b-t26','b-t13','skywindow'],eve:['b-t14','sunrise','b-t33','path','b-t1','b-t13'],night:['nightgrove','b-t1','nightwindow','b-t33']},
 SAY=['parnasa','alone','fell','nopray','loss','fear','load','worth','despair','zivug'],TOUCH=['כשקשה','חיזוק','תקווה','נחמה','ביטחון','אמונה','השגחה'],mom=null;
function nextMoment(){
 var S=OR.sets.stories,C=OR.sets.chizuk,me=OR.me(),n=OR.clock(),w=n.min<n.z.netz||n.min>n.z.tzet?'night':n.min>n.z.shkia-70?'eve':'day',i=OR.store.get('moment.i',0),seen=OR.store.get('read',{}),
  l=S.list.filter(function(s){return forMe(s,me)&&!s.from&&(s.mins||1)<2&&has(s,TOUCH)}),un=l.filter(function(s){return !seen[s.id]}),s=OR.fresh.pick('moment',un.length?un:l,1,n.iso)[0],q=C?SAY.map(function(x){return C.byId[x]}).filter(function(x){return x&&x.say&&(!x.who||x.who==='all'||x.who===me.g)}):[];
 if(!s)return null;OR.fresh.mark('moment',s.id);OR.store.set('moment.i',i+1);var pics=CALM[w],day=A.hash(n.iso);
 return mom={id:s.id,pic:s.pic||pics[(day+i)%pics.length],say:q.length?q[(day+i)%q.length].say:null}}
OR.screen('moment',function(a,cv){return Promise.all([OR.need('stories'),OR.need('chizuk').catch(function(){}),OR.need('communities').catch(function(){})]).then(function(){
 var m=cv&&cv.back&&mom||nextMoment();OR.did.set('moment');if(!m)return {t:'',html:ui.top('')+ui.empty('אין כרגע סיפור','')};
 return OR.storyOf(m.id).then(function(z){if(!z)return OR.goStory(m.id);var s=z.s,x=z.x;
  return {t:'רגע של אמונה',tab:'home',html:ui.top('רגע של אמונה',{tools:ui.b('sharest:'+s.id,OR.i('share',21),'ib','שיתוף')+OR.read.size()})+
   '<div class="mo-pic">'+A.pic(m.pic,{eager:1})+'</div>'+(m.say?'<blockquote class="mo-say"><p>'+E(m.say.t)+'</p><footer>'+OR.refLink(m.say.src)+'</footer></blockquote>':'')+
   '<article class="prose st mo-st" style="font-size:calc(var(--fs)*.79)"><h2>'+E(s.t)+'</h2>'+ui.paras(x.b,{p:x.p||s.people,c:s.c,e:x.p||(s.people||[]).length?[]:OR.erasOf(x.src)})+'</article>'+
   (x.home?'<div class="homeb"><small>נקודה למחשבה</small><p>'+E(x.home)+'</p></div>':'')+(x.src.length?'<p class="in stsrc">'+x.src.slice(0,2).map(function(y){return OR.refLink(y)}).join('')+'</p>':'')+
   '<div class="mo-go" id="moe">'+ui.b('momore','עוד רגע','btn')+OR.later.btn('story/'+s.id)+ui.a('stories/emuna','לכל סיפורי האמונה','btn lite')+'</div><p class="mo-hard">'+ui.a('hard','קשה לי עכשיו')+'</p>',
   after:function(root){var e=OR.$('#moe',root),done=function(){var o=Object.assign({},OR.store.get('read',{}));o[s.id]=1;OR.store.set('read',o)};if(!e||!window.IntersectionObserver)return done();var io=new IntersectionObserver(function(v){if(v[0].isIntersecting){io.disconnect();if(OR.path()==='moment')done()}});io.observe(e)}}})})});
OR.act.momore=function(){OR.render()};
OR.goStory=function(id){setTimeout(function(){OR.go('story/'+id,true)},0);return {t:'',trail:false,html:ui.wait()}};
})();
