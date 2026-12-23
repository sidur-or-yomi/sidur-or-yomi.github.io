/* הלימוד של היום: המסלולים שהלומד בחר. לכל מסלול כתוב מה לומדים היום ולפי איזה סדר, "ללמוד" פותח, "למדתי" מסמן.
   כשכל מה שנבחר סומן, השורה "הלימוד של היום" יורדת מהדרך של היום (OR.did learn). הבחירה נשמרת ב learn.mine */
(function(){
'use strict';
var ui=OR.ui,E=OR.esc,St=OR.store,opened='';
/* k המפתח בסימוני היום, n השם, how לפי מה זה מתקדם, get מה יש היום */
var TR=[
 {id:'daf',k:'learn.daf',n:'הדף היומי',i:'books',how:function(s){return 'דף גמרא אחד ביום, לפי סדר הש״ס, באותו קצב שלומדים בכל העולם.'+(s.st.daf?' עכשיו לומדים את המחזור ה־'+s.st.daf.cycle+'.':'')},get:function(s){var x=s.st.daf;return x&&{t:x.t,s:'עם רש״י ומילה במילה',to:x.path}}},
 {id:'mishna',k:'learn.mishna',n:'משנה יומית',i:'scroll',how:function(){return 'שתי משניות ביום, לפי סדר המשניות מהתחלה ועד הסוף, וחוזר חלילה.'},get:function(s){var x=s.st.mishna&&s.st.mishna.pair;return x&&{t:x.t,s:'עם פירוש ברטנורא',to:x.path}}},
 {id:'halacha',k:'learn.halacha',n:'הלכה יומית',i:'greenbook',how:function(){return 'הלכה אחת ביום, לפי המנהג שלך והתקופה בשנה, ולא לפי סדר של ספר. מה שקראת לא חוזר עד שנגמרות כולן.'},get:function(s){var h=hal(s.iso);return h&&{t:h.t,s:'הלכה קצרה, עם המקור',to:'halacha/'+h.id}}},
 {id:'mikra',k:'learn.mikra',n:'שניים מקרא ואחד תרגום',i:'torah',how:function(){return 'עלייה אחת ביום מפרשת השבוע, ובשבת מסיימים את כולה. קוראים כל פסוק פעמיים, ופעם אחת תרגום.'},get:function(s){var m=s.st.mikra;return m&&{t:m.t+(m.aliya?', '+m.part:''),s:m.label||m.part||'',to:m.aliya?m.path:'learn/mikra'}}},
 {id:'tehillim',k:'tehillim',n:'תהילים יומי',i:'harp',how:function(){return 'לפי הימים בחודש העברי. בכל חודש מסיימים את כל הספר.'},get:function(s){var x=s.ps;return x&&{t:x.t,s:'',to:'psalms/today'}}},
 {id:'avot',k:'learn.avot',n:'פרקי אבות',i:'lampbook',how:function(){return 'פרק אחד בכל שבת שבין פסח לשבועות. בשאר השנה המסלול נח.'},get:function(s){var x=s.st.avot;return x&&{t:x.t,s:'',to:x.path}}}
];
function track(id){return TR.filter(function(t){return t.id===id})[0]}
function mine(){return St.get('learn.mine',{})||{}}
function chosen(){var m=mine();return TR.filter(function(t){return m[t.id]})}
/* הלכת היום נקבעת פעם אחת ליום, כדי שלא תתחלף אחרי שפתחו אותה */
function hal(iso){var H=OR.sets.halacha,p=St.get('learn.hal',null),h=H&&p&&p.iso===iso&&H.byId[p.id];if(h||!H)return h||null;try{h=H.today(iso)}catch(e){}if(h)St.set('learn.hal',{iso:iso,id:h.id});return h||null}
function state(){var iso=OR.did.iso();return {iso:iso,st:OR.engine.studyDays(iso),ps:OR.engine.studyDays(OR.clock().focusIso).psalms}}
function today(s){return chosen().map(function(t){return {t:t,x:t.get(s)}}).filter(function(y){return y.x})}
/* כל מה שנבחר סומן: הלימוד של היום נעשה */
/* גם מסך אחר (דף ההלכה) יכול לעדכן אם הלימוד של היום הושלם */
OR.learnSync=function(back){return OR.need('halacha').then(function(){return sync(back)}).catch(function(){})};
function sync(back){var l=today(state()),all=l.length&&l.every(function(y){return OR.did.has(y.t.k)});if(all)OR.did.set('learn');else if(back&&l.length&&OR.did.has('learn'))OR.did.set('learn',false);return !!all}
/* מה ללמוד בינתיים, עד התפילה הבאה: הלימוד הראשון שנבחר ועוד לא נעשה היום. אם אין: הלכה קצרה, ואחריה משנה */
OR.learnNext=function(){var s=state(),me=OR.me(),l=[];try{l=today(s).filter(function(y){return !OR.did.has(y.t.k)&&y.t.id!=='tehillim'&&y.x.to})}catch(e){}
 if(l[0])return {t:l[0].t.n.replace(' ואחד תרגום',''),to:l[0].x.to};
 var h=null;try{h=hal(s.iso)}catch(e){}if(h&&!OR.did.has('learn.halacha'))return {t:'הלכה קצרה',to:'halacha/'+h.id};
 if(me.g==='f')return {t:'פרק תהילים',to:'psalms/today'};
 var m=s.st.mishna&&s.st.mishna.pair;if(m&&m.path&&!OR.did.has('learn.mishna'))return {t:'משנה אחת',to:m.path};
 return {t:'פרק תהילים',to:'psalms/today'}};
/* ״קראתי״ בסוף פרק שהוא הלימוד של היום (הדף, המשנה, העלייה) מסמן גם את המסלול */
if(OR.rc)OR.rc.on(function(key,n,dir){if(key.indexOf('book/')!==0)return;var s=state(),hit=false;TR.forEach(function(t){var x=null;try{x=t.get(s)}catch(e){}var to=x&&x.to?String(x.to):'';if(to&&(to===key||to.indexOf(key+'/')===0)){OR.did.set(t.k,dir>0?1:false);hit=true}});if(hit)sync(dir<0)});
/* השורה שבדרך של היום אומרת מה בחרתי ומה נשאר */
OR.studyLine=function(){var me=OR.me();if(me.g==='f'||OR.art.lookKey(me.father)==='chabad')return null;var l=chosen().filter(function(t){return t.id!=='avot'}),r=l.filter(function(t){return !OR.did.has(t.k)}),n=function(a){return a.slice(0,3).map(function(t){return t.n.replace(' ואחד תרגום','')}).join(', ')+(a.length>3?' ועוד':'')};
 return {s:!l.length?'לבחור מה ללמוד בכל יום':r.length&&r.length<l.length?'נשאר: '+n(r):n(l)}};

function card(y){var t=y.t,x=y.x,was=opened===t.id;
 return '<article class="lc'+(was?' was':'')+'" data-t="'+t.id+'"><div class="lc-h">'+ui.pi(t.i,48)+'<div><h3>'+E(t.n)+'</h3><b>'+E(x.t)+'</b>'+(x.s?'<small>'+E(x.s)+'</small>':'')+'</div></div><p class="lc-w"><b>לפי מה?</b> '+E(t.how(y.s||state()))+'</p>'+
  (was?'<p class="lc-b">סיימת? לחיצה על ״למדתי״ מסמנת להיום.</p>':'')+
  '<div class="lc-a">'+ui.b('lopen:'+t.id,'ללמוד','btn'+(was?' lite':''),'ללמוד: '+t.n)+ui.b('ldone:'+t.id,OR.i('check',17)+'למדתי','btn '+(was?'':'lite'),'למדתי: '+t.n)+'</div></article>'}
function doneRow(y){return '<div class="ld" data-t="'+y.t.id+'"><i>'+OR.i('check',16)+'</i>'+ui.b('lopen:'+y.t.id,'<b>'+E(y.t.n)+'</b><small>'+E(y.x.t)+'</small>','ld-t','לפתוח שוב: '+y.t.n)+ui.b('ldone:'+y.t.id,'ביטול','more','לבטל את הסימון: '+y.t.n)+'</div>'}
function cards(){
 var s=state(),ch=chosen(),l=today(s),left=l.filter(function(y){return !OR.did.has(y.t.k)}),done=l.filter(function(y){return OR.did.has(y.t.k)});l.forEach(function(y){y.s=s});
 if(!ch.length)return '<p class="lrn-in">עוד לא בחרת מה ללמוד. מדליקים כאן למטה את מה שמתאים לך, אפשר גם רק אחד, ומחר זה כבר יחכה לך.</p>';
 return (left.length?'<p class="lrn-in">'+(done.length?'נשאר'+(left.length===1?' עוד לימוד אחד':'ו עוד '+left.length+' לימודים')+' להיום.':'הלימוד הקבוע של היום, מה שבחרת ללמוד. לומדים, לוחצים ״למדתי״, והכרטיס יורד.')+'</p>'+left.map(card).join(''):
   l.length?'<div class="lfin">'+ui.pi('lampbook',54)+'<div><b>'+E(OR.withName?OR.withName('יישר כוח'):'יישר כוח')+'</b><p>סיימת את הלימוד של היום. מחר יחכה כאן הלימוד הבא.</p>'+ui.a('home','חזרה למסך היום','btn sm')+'</div></div>':
   '<p class="lrn-in">היום אין לימוד במסלול שבחרת. אפשר להוסיף עוד מסלול כאן למטה.</p>')+
  (done.length?'<div class="ldn"><h3>למדתי היום</h3>'+done.map(doneRow).join('')+'</div>':'')}
function chooser(){var m=mine(),s=state(),n=chosen().length,sw=TR.map(function(t){return '<label class="sw"><span><b>'+E(t.n)+'</b><small>'+E(t.how(s))+'</small></span><input type="checkbox" data-track="'+t.id+'"'+(m[t.id]?' checked':'')+'></label>'}).join('');
 return '<details class="fold lmy" id="lmy"'+(n?'':' open')+'><summary><span>המסלולים שלי<small id="lmyn">'+count(n)+'</small></span></summary><p class="sub">רק מה שדולק מופיע ונספר. אפשר לשנות בכל יום.</p>'+sw+ui.b('lpicked','סיימתי לבחור','btn lite lpk')+'</details>'}
function count(n){return n===0?'לבחור מה ללמוד':n===1?'נבחר מסלול אחד. אפשר להוסיף או להוריד':'נבחרו '+n+' מסלולים. אפשר להוסיף או להוריד'}
function draw(){var e=OR.$('#lrnc');if(e)e.innerHTML=cards();var c=OR.$('#lmyn');if(c)c.textContent=count(chosen().length)}

OR.act.lopen=function(id){var t=track(id),x=t&&t.get(state());if(!x)return;opened=id;OR.go(x.to)};
/* מסך אחר יכול לסמן מסלול ולחזור לכאן: ldone:mikra,back */
OR.act.ldone=function(v){var a=v.split(','),t=track(a[0]);if(!t)return;var on=!OR.did.has(t.k)||a[1]==='back',el=OR.$('.lc[data-t="'+t.id+'"]');OR.did.set(t.k,on?1:false);if(on&&opened===t.id)opened='';
 var all=sync(!on),fin=function(){if(a[1]==='back'){if(OR.path()!=='learn')OR.go('learn')}else draw();
  if(on)OR.toast(all?'סיימת את הלימוד של היום':OR.say({plain:'יישר כוח',short:'יישר כוח',warm:'יישר כוח, תזכו למצוות',hasid:'יישר כוח, בשמחה'}),['ביטול','lundo:'+t.id])};
 if(on&&el&&!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)){el.classList.add('going');setTimeout(fin,240)}else fin()};
OR.act.lundo=function(id){var t=track(id);OR.$('#toast').className='';if(!t)return;OR.did.set(t.k,false);sync(1);draw();if(OR.tick)OR.tick()};
OR.act.lpicked=function(){var e=OR.$('#lmy');if(e)e.open=false;window.scrollTo(0,0)};
OR.act.lchitas=function(){OR.did.set('learn');OR.toast('הלימוד של היום סומן');OR.go('home')};

function aliyot(m){ /* הפרשה לפי העולים. list: ['t1',פרק,פסוק,פרק,פסוק] או מקום מוכן */
 return (m.list||[]).map(function(r,i){var p=typeof r==='string'?r:r&&r.path?r.path:Array.isArray(r)?'book/'+r[0]+'/'+r[1]+'/'+r[2]:'',l=Array.isArray(r)&&r.length>=5?OR.gem(r[1])+', '+OR.gem(r[2])+' עד '+(r[3]!==r[1]?OR.gem(r[3])+', ':'')+OR.gem(r[4]):r&&r.label||'';
  return p?{to:p,t:['ראשון','שני','שלישי','רביעי','חמישי','שישי','שביעי','מפטיר'][i]||'',s:l,on:m.aliya===i+1}:null}).filter(Boolean)}
function alRows(al){return '<div class="rows lrn-al">'+al.map(function(x){return ui.row({to:x.to,over:x.on?'של היום':'',t:x.t,s:x.s})}).join('')+'</div>'}
OR.screen('learn',function(a){return Promise.all([OR.need('shelf'),OR.need('halacha').catch(function(){}),OR.need('communities').catch(function(){})]).then(function(r){
 var iso=OR.did.iso(),d=OR.engine.day(iso),st=OR.engine.studyDays(iso),what=a[0]||'',m=st.mikra,at=St.get('bookat',{});
 if(what==='daf'&&st.daf)return OR.goTo(st.daf.path);
 if(what==='mishna'&&st.mishna&&st.mishna.pair)return OR.goTo(st.mishna.pair.path);
 var al=m?aliyot(m):[];
 if(what==='mikra'||what==='chitas'){
  var mk=m?ui.sec('שניים מקרא ואחד תרגום',(m.aliya?'':'<p class="sub">'+E(m.part||'')+'</p>')+alRows(al),{sub:m.t+'. בכל פסוק נפתחים התרגום ורש״י בנגיעה.'}):'',
  ch=what==='chitas'?ui.sec('תהילים ותניא',ui.rows([st.psalms&&ui.row({to:'psalms/today',icon:ui.pi('harp',44),over:'תהילים של היום',t:state().ps.t}),r[0].byId.tanya&&ui.row({to:at.tanya?'book/tanya/'+at.tanya.c:'book/tanya',icon:ui.pi('greenbook',44),over:'תניא',t:at.tanya?'להמשיך מאיפה שעצרתי':'לפתוח את הספר'})])):'';
  return {t:what==='chitas'?'חומש, תהילים ותניא':'שניים מקרא',tab:'pardes',html:ui.top(what==='chitas'?'חומש, תהילים ותניא':'שניים מקרא ואחד תרגום',{sub:m?m.t:''})+OR.trail.html()+'<div class="lrn">'+mk+ch+
   '<div class="sec lrn-ok">'+(what==='chitas'?ui.b('lchitas',OR.i('check',17)+'למדתי','btn')+'<small>מסמן את הלימוד של היום, וחוזר למסך היום.</small>':ui.b('ldone:mikra,back',OR.i('check',17)+'למדתי','btn')+'<small>מסמן את שניים מקרא להיום, וחוזר ללימוד של היום.</small>')+'</div></div>'}}
 var keep=Object.keys(at).filter(function(id){return r[0].byId[id]}).sort(function(x,y){return at[y].at-at[x].at}).slice(0,3);
 return Promise.all(keep.map(function(id){return OR.pardes.label('book/'+id+'/'+at[id].c)})).then(function(L){
  return {t:'הלימוד של היום',tab:'pardes',html:ui.top('הלימוד של היום',{sub:d.hebrew?'יום '+['ראשון','שני','שלישי','רביעי','חמישי','שישי','שבת'][d.weekday].replace(/^שבת$/,'השבת')+', '+d.hebrew.d+' ב'+d.month:''})+OR.trail.html()+
   '<div class="lrn"><div class="sec lrn-t"><div id="lrnc" aria-live="polite">'+cards()+'</div>'+chooser()+'</div>'+
   (m&&al.length&&mine().mikra?ui.sec('הפרשה לפי העולים',alRows(al),{sub:m.t}):'')+
   ui.sec('ללמוד עוד',ui.rows(keep.map(function(id,i){return ui.row({to:'book/'+id+'/'+at[id].c+(at[id].u>1?'/'+at[id].u:''),icon:ui.pi('redribbon',44),over:'להמשיך מאיפה שעצרתי',t:OR.gloss?OR.gloss.expand(L[i],'label'):L[i]})}).concat([OR.shiurRow&&OR.shiurRow(),ui.row({to:'pardes',icon:ui.pi('books',44),t:'לכל הספרים'})])))+'</div>',
   after:function(root){root.querySelector('#lmy').addEventListener('change',function(e){var id=e.target.dataset.track;if(!id)return;var o=Object.assign({},mine()),y=e.target.getBoundingClientRect().top;if(e.target.checked)o[id]=1;else delete o[id];St.set('learn.mine',o);sync(1);draw();window.scrollBy(0,e.target.getBoundingClientRect().top-y)}); /* המתג נשאר מתחת לאצבע גם כשנוסף כרטיס למעלה */
    var w=OR.$('.lc.was',root);if(w)w.scrollIntoView({block:'center'})}}})})});
/* ---------- סוגיות בעיון: כל אחת במקומה בגמרא, ועם וי על מה שנלמד ---------- */
OR.prep.iyun=function(o){return {list:(o&&o.items)||[]}};
OR.screen('iyun',function(){return OR.need('iyun').then(function(I){var rc=St.get('rc',{})||{},g={},ks=[];I.list.forEach(function(x){var k=x.tag||x.seder||'עוד';if(!g[k]){g[k]=[];ks.push(k)}g[k].push(x)});
 return {t:'סוגיות בעיון',tab:'pardes',html:ui.top('סוגיות בעיון',{sub:I.list.length+' סוגיות, כל אחת במקומה בגמרא'})+OR.trail.html()+ks.map(function(k){return ui.sec(k,ui.rows(g[k].map(function(x){var n=rc[x.to.split('/').slice(0,3).join('/')]||0;return ui.row({to:x.to,t:x.t,s:x.s+(x.q?' · '+x.q:''),end:n&&OR.rc?OR.rc.mark(n):null})})))}).join('')}})});
})();
