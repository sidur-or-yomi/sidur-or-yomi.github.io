/* אור יומי · הלב: זיכרון, הבית שלי, ניווט, טעינה ורכיבים. בלי שרת, בלי מעקב. */
(function(){
'use strict';
var W=window,D=document;OR.version='3.0.0';OR.config=OR.config||{api:'',site:''};
var $=OR.$=function(q,r){return (r||D).querySelector(q)};
var esc=OR.esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};

/* ---------- זיכרון במכשיר ---------- */
var mem={},listeners={};
OR.store={
 get:function(k,d){if(k in mem)return mem[k];try{var v=localStorage.getItem('or3.'+k);if(v!=null)return mem[k]=JSON.parse(v)}catch(e){}return d},
 set:function(k,v){mem[k]=v;try{localStorage.setItem('or3.'+k,JSON.stringify(v))}catch(e){}(listeners[k]||[]).forEach(function(fn){fn(v)})},
 del:function(k){delete mem[k];try{localStorage.removeItem('or3.'+k)}catch(e){}},
 on:function(k,fn){(listeners[k]=listeners[k]||[]).push(fn)},
 all:function(){var o={};try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k.indexOf('or3.')===0)o[k.slice(4)]=JSON.parse(localStorage.getItem(k))}}catch(e){}return o}
};

/* ---------- הבית שלי ---------- */
var DEF={g:'m',father:'eretz',mother:'',rite:'edot',city:'netivot',mode:'brief',minyan:false,walled:false,done:false};
OR.me=function(){return Object.assign({},DEF,OR.store.get('me',{}))};
OR.setMe=function(o){OR.store.set('me',Object.assign(OR.me(),o));OR.theme()};
OR.T=function(m,f){return OR.me().g==='f'?f:m};
OR.community=function(id){var c=OR.sets.communities;return c?c.byId[id]:null};
OR.tone=function(id){var c=OR.community(id||OR.me().father);return c&&c.tone||'plain'};
/* אותה משמעות, כל בית בלשונו */
OR.say=function(o){var t=OR.tone();var v=o[t]!=null?o[t]:o.plain!=null?o.plain:o.short;return typeof v==='object'&&v?OR.T(v[0],v[1]):v};

/* ---------- טעינת ידע וספרים ---------- */
OR.sets={};var waiting={},loading={};
function script(src,n){return script1(src).catch(function(e){if((n||0)>=2)throw e;return new Promise(function(ok){setTimeout(ok,n?1500:500)}).then(function(){return script(src,(n||0)+1)})})}
function script1(src){return new Promise(function(ok,no){var s=D.createElement('script');s.src=src;s.async=true;s.onload=function(){s.remove();ok()};s.onerror=function(){s.remove();no(Error('הקובץ לא נטען'))};D.head.appendChild(s)})}
OR.data=function(name,value){if(OR.prep[name])value=OR.prep[name](value);OR.sets[name]=value;if(waiting[name]){waiting[name](value);delete waiting[name]}};
OR.prep={};
OR.need=function(name){
 /* מאגר שההכנה שלו נמצאת בקובץ המאוחר מחכה לקובץ הזה, אחרת הוא נכנס לזיכרון בלי הכנה */
 if(OR.lateSrc&&!OR.prep[name]&&!OR.sets[name])return OR.lateLoad().then(function(){return OR.need(name)});
 if(name==='halacha'&&!OR.sets.guides)return OR.need('guides').then(function(){return OR.need(name)});
 if(OR.sets[name])return Promise.resolve(OR.sets[name]);
 if(loading[name])return loading[name];
 return loading[name]=script('data/'+name+'.js').then(function(){delete loading[name];if(!OR.sets[name])throw Error('חסר '+name);return OR.sets[name]},function(e){delete loading[name];throw e})
};
OR.needAll=function(a){return Promise.all(a.map(OR.need))};
var packs={},packWait={},order=[];
W.OrPack=function(id,b64){var w=packWait[id];if(!w)return;try{var raw=atob(b64),u=new Uint8Array(raw.length),i;for(i=0;i<u.length;i++)u[i]=raw.charCodeAt(i);w(JSON.parse(new TextDecoder().decode(fflate.gunzipSync(u))))}catch(e){w(null)}};
OR.pack=function(id){
 if(packs[id])return Promise.resolve(packs[id]);
 if(loading['p:'+id])return loading['p:'+id];
 return loading['p:'+id]=new Promise(function(ok,no){
  var t=setTimeout(function(){fin();no(Error('הספר עוד לא נשמר במכשיר. כשיש רשת אפשר לנסות שוב.'))},40000);
  function fin(){clearTimeout(t);delete packWait[id];delete loading['p:'+id]}
  packWait[id]=function(v){fin();if(!v)return no(Error('הספר לא נפתח'));packs[id]=v;order.push(id);if(order.length>40){var x=order.shift();if(x!==id&&!KEEP[x])delete packs[x]}ok(v)};
  script('packs/'+id+'.js').catch(function(){if(packWait[id]){fin();no(Error('הספר עוד לא נשמר במכשיר. כשיש רשת אפשר לנסות שוב.'))}})
 })
};
var KEEP={psalms:1,edot:1,ash:1,sf:1};
OR.packNow=function(id){return packs[id]};

/* ---------- צבעי הבית ---------- */
function setVars(o){var s=D.documentElement.style;for(var k in o)s.setProperty('--'+k,o[k])}
/* רקעים בהירים: דף, כרטיס, קו, גוון, חם, ודיו. כולם צבעים בלבד, בלי תמונות ובלי משקל */
var TINT={sepia:['#f8f0de','#fdf8ec','#dccfb0','#efe4cb','#fbf1d9'],sky:['#ecf4fb','#f8fbfe','#c3d7ea','#dfecf8','#fff4dc'],
 sage:['#eef4e6','#f9fbf4','#cbd9b8','#e1ebd3','#fbf3da'],rose:['#fbeeee','#fef8f8','#e6c8ca','#f5dfe0','#fcf0da']};
/* צבע שהאדם בחר: לוקחים רק את הגוון, ומשאירים את הדף בהיר כדי שהאותיות תמיד ייקראו */
function tintOf(p){if(p==='mine'){var c=OR.store.get('paper.c','');if(!/^#[0-9a-f]{6}$/i.test(c))c='#d9b8ff';var m=OR.art.mix;return [m(c,'#ffffff',.83),m(c,'#ffffff',.93),m(c,'#d8d4cc',.6),m(c,'#f4f2ee',.72),m(c,'#fff6e2',.85)]}return TINT[p]}
OR.paperNow=function(){var t=OR.store.get('theme','sepia');if(t==='auto')return 'sepia';return t==='mine'||TINT[t]?t:''};
OR.palette=function(id,dark,paper){
 var A=OR.art,m=A.mix,L=A.look(id),v={c1:L.c1,c2:L.c2,c3:L.c3};
 if(!dark){
  v.bg='#ffffff';v.card='#ffffff';v.ink=m(L.c1,'#10141c',.72);v.ink2=m(L.c1,'#4b5563',.62);v.ink3=m(L.c1,'#8a93a0',.7);
  v.line=m(L.c1,L.paper,.86);v.tint=m(L.c1,L.paper,.92);v.brand=L.c1;v.onbrand='#ffffff';v.link=A.lum(L.c1)>.16?m(L.c1,'#000',.25):L.c1;
  v.spark=m(L.c3,'#5a2c00',.34);v.warm=m(L.c3,'#ffffff',.84);v.s2=L.c3;v.shade='rgba(16,24,40,.08)';
  /* קלף: אותו דף בהיר, על נייר חם ורך לעיניים */
  var T=paper&&tintOf(paper===true?'sepia':paper);
  if(T){v.bg=T[0];v.card=T[1];v.ink=m(L.c1,'#1c160d',.78);v.ink2=m(L.c1,'#4f4a40',.74);v.ink3=m(L.c1,'#6f695c',.8);
   v.line=T[2];v.tint=T[3];v.warm=T[4];v.shade='rgba(40,34,20,.1)'}
 }else{
  /* כהה רך: אפור־כחול ולא שחור, ואותיות בהירות וחדות */
  v.bg=m(L.c1,'#222734',.92);v.card=m(L.c1,'#2c3242',.9);v.ink='#f8f3e6';v.ink2='#dfdbd0';v.ink3='#bcb9b2';
  v.line='#485064';v.tint=m(L.c1,'#30374a',.86);v.brand=m(L.c3,'#f6e2ad',.22);v.onbrand='#1b1306';v.link=m(L.c2,'#ffffff',.36);
  v.spark=m(L.c3,'#ffe6b0',.4);v.warm=m(L.c3,'#322f33',.86);v.s2=L.c3;v.shade='rgba(0,0,0,.28)'
 }
 return v
};
OR.isDark=function(){var t=OR.store.get('theme','sepia');if(t==='dark')return true;if(t!=='auto')return false;
 try{var n=OR.clock();return n.min<n.z.netz||n.min>n.z.shkia}catch(e){return false}};
OR.theme=function(tmp){
 var me=Object.assign(OR.me(),tmp||{}),dark=OR.isDark(),paper=dark?'':OR.paperNow(),L=OR.art.look(me.father),r=D.documentElement;
 setVars(OR.palette(me.father,dark,paper));
 r.dataset.theme=dark?'dark':'light';r.dataset.paper=paper;r.dataset.g=me.g;r.dataset.look=L.key;r.dataset.script=L.script||'';
 setVars({band:'url("'+new URL(OR.url('img/band/'+L.key+(me.g==='f'?'-f':'')+'.webp'),D.baseURI).href+'")'});
 var tc=$('meta[name=theme-color]');if(tc)tc.content=dark?OR.palette(me.father,true).bg:L.c1;
 /* א+ מגדיל את כל הסידור, לא רק את נוסח התפילה: המסך כולו מוגדל ב־z, והנוסח נשאר בדיוק בגודל שנבחר. במסך צר ההגדלה קטנה יותר */
 var fs=OR.store.get('font',24),z=Math.max(1,Math.min(1+Math.max(0,fs-24)*.022,(innerWidth||390)/330,1.25));setVars({fs:(fs/z).toFixed(2)+'px',z:z.toFixed(3),zn:Math.min(z,1.1).toFixed(3)});r.dataset.big=fs>=34?'2':fs>=29?'1':'0';r.dataset.face=OR.store.get('face','frank')
};

/* ---------- שעון ---------- */
OR.clock=function(){return OR.engine.now(OR.me(),OR.testNow?new Date(OR.testNow):new Date())};
OR.isResting=function(){try{return !!OR.clock().resting&&!OR.store.get('awake','')}catch(e){return false}};
OR.hm=function(m){m=Math.round(m);m=(m+1440)%1440;return ('0'+Math.floor(m/60)).slice(-2)+':'+('0'+m%60).slice(-2)};
OR.dur=function(m){m=Math.max(0,Math.round(m));var h=Math.floor(m/60),r=m%60;return h?(h===1?'שעה':h===2?'שעתיים':h+' שעות')+(r?' ו־'+r+' דק׳':''):r===1?'דקה':r+' דק׳'};
var LET=['','א','ב','ג','ד','ה','ו','ז','ח','ט'],TEN=['','י','כ','ל','מ','נ','ס','ע','פ','צ'],HUN=['','ק','ר','ש','ת'];
OR.gem=function(n,plain){var s='';while(n>=400){s+='ת';n-=400}s+=HUN[Math.floor(n/100)];n%=100;if(n===15)s+='טו';else if(n===16)s+='טז';else s+=TEN[Math.floor(n/10)]+LET[n%10];if(plain)return s;return s.length>1?s.slice(0,-1)+'״'+s.slice(-1):s+'׳'};

/* ---------- רכיבים ---------- */
var ico=OR.i=function(k,s,c){return OR.ico?OR.ico.svg(k,{size:s||20,cls:c||''}):''};
/* שנה לועזית בתוך סיפור: מוסיפים לפני כמה שנים זה היה */
function agoIn(h){var now=new Date().getFullYear();return h.replace(/((?:שנת |ב־)(1\d{3}|20[0-2]\d))(?![\d–\-־])/g,function(m,a,y){var n=now-y;return n<5?m:a+' <span class="agi">(לפני '+(n<11?n+' שנים':n+' שנה')+')</span>'})}
var ui=OR.ui={
 pi:function(k,s){return OR.art.pi(k,s)},
 a:function(path,body,cls,label){var g=/^book\/(\w+)/.exec(path||'');if(g&&OR.gone&&OR.gone[g[1]])return '<span class="srcx">'+body+'</span>';return '<a href="#'+esc(path)+'"'+(cls?' class="'+cls+'"':'')+(label?' aria-label="'+esc(label)+'"':'')+'>'+body+'</a>'},
 b:function(act,body,cls,label,extra){return '<button type="button" data-do="'+esc(act)+'"'+(cls?' class="'+cls+'"':'')+(label?' aria-label="'+esc(label)+'"':'')+(extra||'')+'>'+body+'</button>'},
 /* שורה: סמל, כותרת, תיאור, חץ */
 row:function(o){var body=(o.icon?'<span class="ri">'+o.icon+'</span>':'')+'<span class="rt">'+(o.over?'<small class="ov">'+esc(o.over)+'</small>':'')+'<b>'+(o.html||esc(o.t))+'</b>'+(o.s?'<small>'+esc(o.s)+'</small>':'')+(OR.kinTag&&o.to?OR.kinTag(o.to):'')+'</span>'+(o.end!=null?'<span class="re">'+o.end+'</span>':'')+(o.to&&o.arrow!==false?ico('next',16,'go'):'');
  return o.to?ui.a(o.to,body,'row '+(o.cls||'')):o.act?ui.b(o.act,body,'row '+(o.cls||'')):'<div class="row '+(o.cls||'')+'">'+body+'</div>'},
 rows:function(a,cls){return '<div class="rows '+(cls||'')+'">'+a.filter(Boolean).join('')+'</div>'},
 sec:function(t,body,o){o=o||{};return '<section class="sec '+(o.cls||'')+'"'+(o.id?' id="'+o.id+'"':'')+'><header><h2>'+esc(t)+'</h2>'+(o.more?ui.a(o.more[0],esc(o.more[1])+ico('next',14),'more'):o.end||'')+'</header>'+(o.sub?'<p class="sub">'+esc(o.sub)+'</p>':'')+body+'</section>'},
 chip:function(o){return o.to?ui.a(o.to,(o.icon||'')+esc(o.t),'chip '+(o.on?'on ':'')+(o.cls||'')):ui.b(o.act,(o.icon||'')+esc(o.t),'chip '+(o.on?'on ':'')+(o.cls||''),'',o.on!=null?' aria-pressed="'+!!o.on+'"':'')},
 seg:function(name,opts,val){return '<div class="seg" role="group">'+opts.map(function(x){return ui.b(name+':'+x[0],esc(x[1]),x[0]===val?'on':'','',' aria-pressed="'+(x[0]===val)+'"')}).join('')+'</div>'},
 /* כפתור הרקע: קבוע בראש כל מסך. לבן, קלף, כהה, או לפי השעה */
 bg:function(s){return OR.homeOff&&OR.homeOff('bg')?'':ui.b('paper',ico('paper',s||21),'ib pg','צבע הרקע')},
 top:function(t,o){o=o||{};return '<header class="bar">'+(o.back===false?'':ui.b('back',ico('back',22),'ib','חזרה'))+'<h1>'+esc(t)+(o.sub?'<small>'+esc(o.sub)+'</small>':'')+'</h1><div class="ba">'+(o.tools||'')+ui.bg()+'</div></header>'},
 head:function(t,sub,o){o=o||{};return '<header class="tabhead"><div class="band" aria-hidden="true"></div><div class="th">'+(OR.path()!=='home'&&/^(siddur|pardes|psalms|people)$/.test(OR.path())?ui.b('back',ico('back',22),'ib','חזרה'):'')+'<div><h1>'+esc(t)+'</h1>'+(sub?'<p>'+esc(sub)+'</p>':'')+'</div><div class="ha">'+(o.tools||'')+ui.bg()+ui.a('search',ico('search',21),'ib','חיפוש')+'</div></div></header>'},
 wait:function(t){return '<div class="wait" role="status"><i></i><span>'+esc(t||'רגע')+'</span></div>'},
 empty:function(t,s,act){return '<div class="empty"><b>'+esc(t)+'</b>'+(s?'<p>'+esc(s)+'</p>':'')+(act||'')+'</div>'},
 band:function(){return '<div class="band" aria-hidden="true"></div>'},
 person:function(p,o){o=o||{};return p?ui.row({to:'person/'+p.id,icon:OR.seal(p,{size:o.size||44}),t:p.s||p.n,s:o.s!=null?o.s:p.lead,over:o.over,end:o.end}):''},
 /* כל שם מקבל קישור פעם אחת בטקסט, לפי ההקשר של הטקסט כולו */
 paras:function(a,ctx){a=a||[];if(OR.nameScan){ctx=OR.nameScan(a.join(' '),ctx);ctx.seen={}}return a.map(function(x){return '<p>'+agoIn(OR.names(esc(x),ctx))+'</p>'}).join('')}
};
OR.names=function(html,ctx){return OR.linkNames?OR.linkNames(html,ctx):html};
/* הודעה קטנה וגיליון תחתון */
var tt;OR.toast=function(t,act){var e=$('#toast');e.innerHTML='<span>'+esc(t)+'</span>'+(act?ui.b(act[1],esc(act[0])):'');e.className='on';clearTimeout(tt);tt=setTimeout(function(){e.className=''},act?6000:2600)};
var sheet=null,lastFocus=null;
OR.sheet=function(t,html,o){
 o=o||{};var s=$('#sheet');lastFocus=D.activeElement;s.className=o.cls||'';
 s.innerHTML='<div class="sg"></div><header><h2>'+esc(t)+'</h2>'+ui.b('sheet:x',ico('close',20),'ib','סגירה')+'</header><div class="sb">'+html+'</div>';
 if(!s.open)s.showModal();sheet=o;s.scrollTop=0;if(o.after)o.after(s);return s};
/* סדר אישי של מסך: כל חלק אפשר להעלות או להוריד, והסדר נשמר במכשיר */
OR.arr={last:{},
 order:function(k,ids){var s=OR.store.get('arr.'+k,null);if(!s)return ids;var out=s.filter(function(i){return ids.indexOf(i)>=0});ids.forEach(function(id,i){if(out.indexOf(id)<0)out.splice(i?out.indexOf(ids[i-1])+1:0,0,id)});return out},
 html:function(k,secs){secs=secs.filter(function(s){return s&&s[2]});var by={};secs.forEach(function(s){by[s[0]]=s});var o=OR.arr.order(k,secs.map(function(s){return s[0]}));OR.arr.last[k]=o.map(function(i){return [i,by[i][1]]});return o.map(function(i){return by[i][2]}).join('')},
 link:function(k){return (OR.arr.last[k]||[]).length>1?'<p class="in arrl">'+ui.b('arr:'+k,ico('settings',16)+'לסדר את המסך','more')+'</p>':''},
 /* שורה ברשימת סידור: שם, למעלה, למטה, ואם צריך גם להסיר */
 item:function(t,act,i,n,rm){return '<div class="arri"><b>'+esc(t)+'</b>'+ui.b(act+':'+i+':-1',ico('next',18),'ib up','להעלות את '+t,i?'':' disabled')+ui.b(act+':'+i+':1',ico('next',18),'ib dn','להוריד את '+t,i<n-1?'':' disabled')+(rm?ui.b(act+':'+i+':x',ico('close',18),'ib','להסיר את '+t):'')+'</div>'},
 /* מעדכן רק מה שהשתנה, כדי שהציורים לא יהבהבו */
 morph:function(a,b){if(a.isEqualNode(b))return;if(a.nodeName!==b.nodeName){a.replaceWith(b);return}if(a.nodeType!==1){a.data=b.data;return}
  if(a.nodeName!=='IMG'||a.getAttribute('src')!==b.getAttribute('src')){[].slice.call(a.attributes).forEach(function(x){if(!b.hasAttribute(x.name))a.removeAttribute(x.name)});[].forEach.call(b.attributes,function(x){if(a.getAttribute(x.name)!==x.value)a.setAttribute(x.name,x.value)})}
  var p=[].slice.call(a.childNodes),q=[].slice.call(b.childNodes);q.forEach(function(x,i){if(p[i])OR.arr.morph(p[i],x);else a.appendChild(x)});p.slice(q.length).forEach(function(x){x.remove()})},
 /* חלון שמתעדכן במקום, והמסך שמאחוריו מצטייר מחדש כשסוגרים */
 open:function(title,body){var dirty=false,s=OR.sheet(title,'<div class="arrb">'+body()+'</div><p style="margin-top:16px">'+ui.b('sheet:x','סיימתי','btn')+'</p>');s.addEventListener('close',function(){if(dirty)setTimeout(function(){OR.render(true)},0)},{once:true});
  return function(){dirty=true;var b=$('.arrb',s);if(b)b.innerHTML=body()}}};
var arrRe=null;
function arrBody(k){return function(){var l=OR.arr.last[k]||[];return '<p class="sub" style="margin-bottom:8px">מה שלמעלה כאן, יופיע למעלה במסך.</p>'+l.map(function(x,i){return OR.arr.item(x[1],'arrmv:'+k,i,l.length)}).join('')+(OR.store.get('arr.'+k,null)?'<p style="margin-top:12px">'+ui.b('arrmv:'+k+':0:0','לחזור לסדר הרגיל','more')+'</p>':'')}}
OR.closeSheet=function(){var s=$('#sheet');if(s.open){s.close();if(sheet&&sheet.close)sheet.close();sheet=null;if(lastFocus&&lastFocus.focus)try{lastFocus.focus({preventScroll:true})}catch(e){}}};

/* ---------- ניווט ----------
   כל מסך: OR.screen('name',function(args){return {t,tab,html,after,bare}}) או הבטחה */
var screens={},TABS=[['home','home','היום','tab-today'],['siddur','siddur','סידור','tab-siddur'],['psalms','psalms','תהילים','tab-psalms'],['pardes','torah','פרדס','tab-pardes','כל הספרים'],['people','toldot','דור דור','lampscroll'],['extras','more','עוד','tab-more']];
OR.screen=function(n,fn){screens[n]=fn};
try{history.scrollRestoration='manual'}catch(e){}
var idx=0,pos={},seq=0,cur={path:'',tab:'home'};OR.cur=function(){return cur};
try{pos=JSON.parse(sessionStorage.getItem('or3.pos')||'{}')}catch(e){}
function nav(){
 var h='<div class="nb">'+TABS.map(function(t){return '<a href="#'+t[0]+'" class="'+(cur.tab===t[0]?'on':'')+'"'+(cur.tab===t[0]?' aria-current="page"':'')+'>'+'<img class="tbi" src="'+(OR.url?OR.url('img/i/'+t[3]+'.webp'):'img/i/'+t[3]+'.webp')+'" width="28" height="28" alt="">'+'<span>'+t[2]+(t[4]?'<small>'+t[4]+'</small>':'')+'</span></a>'}).join('')+'</div>',e=$('#nav');
 /* הסרגל נשאר במקומו, ורק הסימון של הלשונית זז. כך הסמלים לא מהבהבים במעבר */
 if(!e.firstChild)e.innerHTML=h;else{var t=e.cloneNode(false);t.innerHTML=h;OR.arr.morph(e,t)}
}
OR.path=function(){return decodeURIComponent((location.hash||'').replace(/^#/,''))||'home'};
OR.go=function(p,replace){if(replace)history.replaceState(history.state,'','#'+p),render();else if(OR.path()===p)render();else location.hash=p};
function savePos(){if(cur.key!=null){pos[cur.key]=W.scrollY;try{sessionStorage.setItem('or3.pos',JSON.stringify(pos))}catch(e){}}}
W.addEventListener('scroll',function(){if(cur.key!=null&&!cur.busy)pos[cur.key]=W.scrollY},{passive:true});
var retried='';
function render(back){
 var my=++seq,path=OR.path(),a=path.split('/'),name=a.shift(),fn=screens[name];
 /* קישור ששלחו לך (פרק תהילים, סיפור, צדיק, קריאה משותפת) נפתח ישר, גם לפני שבחרו משהו */
 var open=/^(group|privacy|in|story|person)$/.test(name)||(name==='psalms'&&a[0]==='ch');
 var st=history.state&&history.state.k;if(st==null){st=++idx+'.'+Date.now()%1e6;history.replaceState({k:st,orPrevious:cur.key||null},'',location.hash||'#home')}
 /* באתר: מסך הכניסה עולה מהחלק הראשון של הקוד. כל מסך אחר מחכה רגע לחלק השני */
 if(OR.lateSrc&&(OR.me().done||open||!screens.welcome)){$('#app').innerHTML=ui.wait();OR.lateLoad().then(function(){if(my===seq)render(back)},function(){if(my===seq){$('#app').innerHTML=ui.top('')+ui.empty('אין כרגע חיבור','כשהרשת חוזרת אפשר לנסות שוב.',ui.b('again','ניסיון נוסף','btn'))}});return}
 var y=back?pos[st]||0:0;if(cur.leave)try{cur.leave()}catch(e){}
 OR.closeSheet();
 if(OR.isResting&&OR.engine&&OR.isResting()&&screens.rest){fn=screens.rest;a=[]}
 else if(!OR.me().done&&!open&&name!=='welcome'&&screens.welcome){fn=screens.welcome;a=[]}
 if(!fn){fn=screens.lost;a=[path]}
 if(TABS.some(function(t){return t[0]===path}))OR.trail.clear();else if(back)OR.trail.trim(path);
 cur={path:path,key:st,tab:cur.tab,busy:true};
 var root=$('#app'),t=setTimeout(function(){if(my===seq){root.innerHTML=ui.wait();W.scrollTo(0,0)}},180);
 Promise.resolve().then(function(){return fn(a,{back:back})}).then(function(s){
  if(my!==seq)return;clearTimeout(t);
  cur.tab=s.tab||cur.tab;cur.t=s.t;cur.leave=s.leave;D.body.className=(s.bare?'bare ':'')+(s.cls||'');D.body.setAttribute('data-bg',fn===screens.welcome?'':BG[path.split('/')[0]]||'');
  root.innerHTML=s.html;if(OR.rc){OR.rc.top(root);OR.later.foot(root)}D.title=(s.t?s.t+' · ':'')+'הסידור היומי שלי';nav();
  W.scrollTo(0,y);if(s.after)s.after(root,{y:y,back:back});
  if(s.mark!==false&&s.t&&s.trail!==false)OR.trail.add(path,s.t,s.kind);
  requestAnimationFrame(function(){if(back&&y&&Math.abs(W.scrollY-y)>4)W.scrollTo(0,y);cur.busy=false});
  if(!back){var h=$('h1',root);if(h){h.tabIndex=-1;try{h.focus({preventScroll:true})}catch(e){}}}
 retried='';
 }).catch(function(e){if(my!==seq)return;clearTimeout(t);cur.busy=false;if(W.console)console.error(e);
  /* ניסיון שני שקט לפני שמראים שמשהו לא נפתח */
  if(retried!==path){retried=path;setTimeout(function(){if(my===seq)render(back)},400);return}
  root.innerHTML=ui.top('')+ui.empty('משהו לא נפתח',e&&e.message&&/[א-ת]/.test(e.message)?e.message:'אפשר לנסות שוב.',ui.b('again','ניסיון נוסף','btn'));nav()})
}
OR.render=render;
var popped=false;W.addEventListener('popstate',function(){popped=true});
W.addEventListener('hashchange',function(){var b=popped&&history.state&&history.state.k!=null;popped=false;render(b)});
/* אווירה: לכל חלק ציור חלש משלו מאחורי הדף. מסך היום נשאר לבן */
var BG={};[['psalms','psalms together group'],['siddur','siddur pray bless moments petitions maaser'],['pardes','pardes book verses halacha q learn iyun guides guide mitzvot'],['dordor','people person community roots tree mentions house-study'],['stories','stories story moment hard shira shiurim shiur']].forEach(function(x){x[1].split(' ').forEach(function(k){BG[k]=x[0]})});
OR.back=function(){if($('#sheet').open){OR.closeSheet();return true}if(OR.setupBack&&OR.setupBack())return true;if(history.state&&history.state.orPrevious&&history.length>1){history.back();return true}var tab=cur.tab||'home';if(tab===OR.path())tab='home';if(OR.path()===tab)return false;OR.go(tab,true);return true};

/* ---------- החוט: מאיפה באתי ---------- */
var trail=[];try{trail=JSON.parse(sessionStorage.getItem('or3.trail')||'[]')}catch(e){}
OR.trail={add:function(p,t,k){var i=trail.findIndex(function(x){return x.p===p});if(i>=0)trail.length=i+1;else trail.push({p:p,t:t,k:k});if(trail.length>24)trail.shift();try{sessionStorage.setItem('or3.trail',JSON.stringify(trail))}catch(e){}},
 /* בחזרה אחורה: מה שנפתח אחרי הדף הזה כבר אינו ״מאיפה באתי״ */
 trim:function(p){var i=trail.findIndex(function(x){return x.p===p});if(i>=0)trail.length=i+1},
 /* מסך ראשי הוא התחלה חדשה */
 clear:function(){trail.length=0;try{sessionStorage.removeItem('or3.trail')}catch(e){}},
 can:function(){return trail.length>1},list:function(){return trail.slice()},
 html:function(){var l=trail.filter(function(x){return x.k==='text'&&x.p!==OR.path()}).slice(-3);return l.length?'<nav class="trail" aria-label="מאיפה באתי">'+l.map(function(x){return ui.a(x.p,esc(x.t))}).join('<i></i>')+'</nav>':''}};

/* ---------- לחיצות ---------- */
var acts=OR.act={};
OR.act.arr=function(k){arrRe=OR.arr.open('לסדר את המסך',arrBody(k))};
OR.act.arrmv=function(v){var a=v.split(':'),k=a[0],i=+a[1],d=+a[2],l=(OR.arr.last[k]||[]).slice();
 if(!d){OR.store.del('arr.'+k);OR.closeSheet();OR.render(true);return}
 if(i+d<0||i+d>=l.length)return;var x=l[i];l[i]=l[i+d];l[i+d]=x;OR.arr.last[k]=l;OR.store.set('arr.'+k,l.map(function(y){return y[0]}));if(arrRe)arrRe()};

D.addEventListener('click',function(ev){
 var e=ev.target.closest('[data-do]');if(!e)return;var d=e.dataset.do,i=d.indexOf(':'),n=i<0?d:d.slice(0,i),v=i<0?'':d.slice(i+1);
 if(acts[n]){ev.preventDefault();acts[n](v,e,ev)}
});
/* מקורות בשקט: שורות קישורים ארוכות מעייפות את העין. כל שורת מקורות, בכל מסך ובכל חלון,
   נהיית סימן קטן אחד (״מקור״ או ״3 מקורות״), והקישורים עצמם נפתחים רק בנגיעה. */
OR.quietSrc=function(root){var l=(root||document).querySelectorAll('p.srcl,p.stsrc'),i;for(i=0;i<l.length;i++){var p=l[i],it=[].slice.call(p.querySelectorAll('a,.srcx'));if(!it.length)continue;
  var d=document.createElement('details'),s=document.createElement('summary'),box=document.createElement('div');d.className='srcq'+(p.classList.contains('in')?' in':'');
  s.innerHTML=ico('book',14)+'<span>'+(it.length>1?it.length+' מקורות':'מקור')+'</span>';it.forEach(function(a){box.appendChild(a)});d.appendChild(s);d.appendChild(box);p.parentNode.replaceChild(d,p)}};
try{new MutationObserver(function(){OR.quietSrc(document)}).observe(document.documentElement,{childList:true,subtree:true})}catch(e){}
acts.back=function(){OR.back()};acts.again=function(){render()};acts.go=function(v){OR.closeSheet();$('#toast').className='';OR.go(v)};
acts.sheet=function(){OR.closeSheet()};
$('#sheet').addEventListener('click',function(e){if(e.target===this)OR.closeSheet();else if(e.target.closest('a[href^="#"]'))OR.closeSheet()});
$('#sheet').addEventListener('cancel',function(e){e.preventDefault();OR.closeSheet()});
var PAPERS=[['sepia','קלף'],['light','לבן'],['sky','תכלת'],['sage','ירוק'],['rose','ורוד'],['dark','כהה'],['auto','לפי השעה']];
function paperNote(v){return v==='auto'?'קלף ביום, וכהה מהשקיעה עד הזריחה.':'נשמר לכל הסידור.'}
OR.papers=function(){var v=OR.store.get('theme','sepia');return '<div class="pps" role="group" aria-label="צבע הרקע">'+PAPERS.map(function(x){return ui.b('paperset:'+x[0],'<i class="pp-'+x[0]+'"></i><span>'+x[1]+'</span>',x[0]===v?'on':'','',' aria-pressed="'+(x[0]===v)+'"')}).join('')+'<label class="ppm'+(v==='mine'?' on':'')+'"><input type="color" value="'+OR.store.get('paper.c','#d9b8ff')+'" aria-label="לבחור צבע משלי" onchange="OR.paperMine(this.value)"><span>צבע משלי</span></label></div><p class="ppn">'+paperNote(v)+'</p>'};
OR.paperMine=function(c){OR.store.set('paper.c',c);acts.paperset('mine');[].forEach.call(D.querySelectorAll('.ppm'),function(l){l.classList.add('on')})};
acts.paper=function(){OR.sheet('צבע הרקע',OR.papers())};
acts.paperset=function(v){OR.store.set('theme',v);OR.theme();
 [].forEach.call(D.querySelectorAll('.pps button'),function(b){var on=b.dataset.do==='paperset:'+v;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
 [].forEach.call(D.querySelectorAll('.ppm'),function(l){l.classList.toggle('on',v==='mine')});
 [].forEach.call(D.querySelectorAll('.ppn'),function(n){n.textContent=paperNote(v)})};
acts.theme=function(v){OR.store.set('theme',v||(OR.isDark()?'sepia':'dark'));OR.theme();if(!v)OR.toast(OR.isDark()?'תצוגת לילה':'תצוגת יום')};

/* ---------- שיתוף והעתקה ---------- */
OR.copy=function(t){function fb(){var x=D.createElement('textarea');x.value=t;x.style.cssText='position:fixed;opacity:.01;top:0';($('#sheet').open?$('#sheet'):D.body).appendChild(x);x.select();try{D.execCommand('copy');OR.toast('הועתק')}catch(e){OR.toast('לא הצלחנו להעתיק')}x.remove()}
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(function(){OR.toast('הועתק')},fb);else fb()};
OR.share=function(t){if(W.OrAndroid&&W.OrAndroid.share)return W.OrAndroid.share(t);if(W.webkit&&W.webkit.messageHandlers&&W.webkit.messageHandlers.orYomi)return W.webkit.messageHandlers.orYomi.postMessage({op:'share',text:t});
 if(navigator.share)navigator.share({text:t}).catch(function(e){if(e.name!=='AbortError')OR.copy(t)});else OR.copy(t)};
OR.whats=function(t){return 'https://wa.me/?text='+encodeURIComponent(t)};
/* המסך נשאר דלוק בזמן תפילה */
var lock=null;OR.awake=function(on){try{if(on&&navigator.wakeLock&&!lock)navigator.wakeLock.request('screen').then(function(l){lock=l;l.addEventListener('release',function(){lock=null})}).catch(function(){});else if(!on&&lock){lock.release();lock=null}}catch(e){}};

/* ---------- מה כבר נעשה היום ---------- */
/* היום של האדם: מהקימה עד השינה. השקיעה לא מוחקת סימונים, וערבית של הלילה לא נראית מחר כאילו כבר נאמרה */
OR.did={iso:function(){var n=OR.clock();return n.min<Math.min(n.z.alot,210)?OR.engine.add(n.iso,-1):n.iso},key:function(){return 'did.'+OR.did.iso()},
 /* ערבית שייכת ללילה, עד עלות השחר. היא מסומנת בשתי דרכים: מהכרטיס (דקות, ביום שבו הלילה התחיל) ומהתזכורת (חותמת זמן, ביום העברי שלמחרת).
    סימון של אמש לא נחשב לערבית של הערב */
 night:function(){var n=OR.clock(),E=OR.engine,D=n.min<n.z.alot?E.add(n.iso,-1):n.iso,a=+OR.store.get('did.'+D,{}).arvit||0,b=+OR.store.get('did.'+E.add(D,1),{}).arvit||0;return {D:D,next:E.add(D,1),a:a&&a<1e6?a:0,b:b>=1e6?b:0}},
 has:function(k){if(k==='arvit'){var x=this.night();return !!(x.a||x.b)}return !!(OR.store.get(this.key(),{})[k])},
 set:function(k,v){
  if(k==='arvit'){var x=this.night(),o=Object.assign({},OR.store.get('did.'+x.D,{})),p;
   if(v===false){if(x.a){delete o.arvit;OR.store.set('did.'+x.D,o)}if(x.b){p=Object.assign({},OR.store.get('did.'+x.next,{}));delete p.arvit;OR.store.set('did.'+x.next,p)}return}
   var c=OR.clock();o.arvit=Math.max(1,Math.round(c.min+(x.D!==c.iso?1440:0)));OR.store.set('did.'+x.D,o);return}
  var d=Object.assign({},OR.store.get(this.key(),{}));if(v===false)delete d[k];else{var at=1;try{var n=OR.clock();at=Math.max(1,Math.round(n.min+(this.iso()!==n.iso?1440:0)))}catch(e){}d[k]=v&&v!==1&&v!==true?v:at}OR.store.set(this.key(),d)},
 /* מה נעשה היום, ומתי: [[מפתח, דקות מחצות]] */
 times:function(){var d=OR.store.get(this.key(),{});return Object.keys(d).filter(function(k){return typeof d[k]==='number'&&d[k]>1}).map(function(k){return [k,d[k]]})}};

/* מכינים מראש, בשקט, את מה שנפתח הכי הרבה, אחד אחרי השני. כשנכנסים לדף הכול כבר כאן. מי שביקש לחסוך בגלישה לא מקבל הכנה */
var warmed=false;function warm(){if(warmed||!OR.me().done)return;warmed=true;var c=navigator.connection||{};if(c.saveData||/2g/.test(c.effectiveType||''))return;
 var l=['names','gloss','psalmnotes','links','shelf','guides','storytext','bio-recent','bio-acharonim','p:psalms','p:'+OR.me().rite,'bio-rishonim','bio-tannaim','bio-amoraim','praypardes','foods','credits'];
 (function next(){if(!l.length)return;if(D.hidden||cur.busy){setTimeout(next,700);return}var x=l.shift(),go=function(){setTimeout(next,140)};(x.indexOf('p:')?OR.need(x):OR.pack(x.slice(2))).then(go,go)})()}
var lateP=null;OR.lateLoad=function(){return lateP||(lateP=script(OR.lateSrc).then(function(){OR.lateSrc=''},function(e){lateP=null;throw e}))};
OR.start=function(){
 /* מבקשים מהדפדפן לא למחוק את מה שהאדם שמר (סימונים, בחירות, העץ שלי). בפיירפוקס זה פותח שאלה, ולכן שם לא מבקשים לבד. */
 try{if(navigator.storage&&navigator.storage.persist&&!/Firefox/.test(navigator.userAgent)&&OR.store.get('me',{}).done)navigator.storage.persisted().then(function(y){if(!y)navigator.storage.persist()}).catch(function(){})}catch(e){}
 try{if('serviceWorker' in navigator&&location.protocol==='https:'&&!(OR.native&&OR.native.kind)&&!OR.bundle){var reg=function(){navigator.serviceWorker.register('sw.js').catch(function(){})};
  /* בכניסה הראשונה קודם רואים את הסידור. השמירה לשימוש בלי אינטרנט מתחילה רק אחרי שהאדם סיים לבחור והכול שקט, כדי לא להתחרות בציורים על הרשת */
  if(navigator.serviceWorker.controller)reg();else{var tries=0,iv=setInterval(function(){tries++;if((OR.store.get('me',{}).done&&tries>3)||tries>30){clearInterval(iv);reg()}},4000)}}
  /* גרסה חדשה: מתחלפת לפני שהאדם נגע במסך, או בשקט כשהוא עובר לאפליקציה אחרת. אף פעם לא מול העיניים. מה שהאדם שמר לא נוגעים בו. */
  /* ארבע שניות אחרי הפתיחה: הציורים הקטנים יורדים פעם אחת ונשארים במכשיר. לא כשמבקשים לחסוך בנתונים */
  if('serviceWorker' in navigator&&!OR.bundle){var cn=navigator.connection||{};if(!cn.saveData&&!/2g/.test(cn.effectiveType||''))navigator.serviceWorker.ready.then(function(r){setTimeout(function(){if(r.active)r.active.postMessage('warm')},4000)})}
  if('serviceWorker' in navigator&&navigator.serviceWorker.controller&&location.protocol==='https:'){var t0=Date.now(),once=false,touched=false,wait=false,go=function(){try{if(Date.now()-(+sessionStorage.getItem('or3.upd')||0)<60000)return;sessionStorage.setItem('or3.upd',Date.now())}catch(e){return}location.reload()};
   ['pointerdown','keydown','scroll'].forEach(function(x){W.addEventListener(x,function(){touched=true},{once:true,passive:true,capture:true})});
   navigator.serviceWorker.addEventListener('controllerchange',function(){if(once)return;once=true;if(!touched&&Date.now()-t0<2500)go();else wait=true});
   D.addEventListener('visibilitychange',function(){if(D.hidden&&wait&&!OR.$('#sheet').open&&TABS.some(function(t){return t[0]===cur.path})){wait=false;go()}})}
 }catch(e){}try{var gm=location.pathname.match(/\/g\/([\w]{16})(?:\/(\d+))?\/?$/);if(gm)location.replace(location.pathname.replace(/g\/.*$/,'')+'#group/'+gm[1]+(gm[2]?'/'+gm[2]:'')+'/read')}catch(e){}
 OR.theme();nav();render(!!(history.state&&history.state.k));setTimeout(warm,OR.bundle?1200:1800);
 if(OR.lateSrc){var lt=function(){setTimeout(function(){if(OR.lateSrc)OR.lateLoad().catch(function(){})},60)};if(D.readyState==='complete')lt();else W.addEventListener('load',lt)}
 setInterval(function(){if(D.hidden)return;if(OR.store.get('theme')==='auto'&&(OR.isDark()?'dark':'light')!==D.documentElement.dataset.theme)OR.theme();if(OR.tick)OR.tick()},30000);
 D.addEventListener('visibilitychange',function(){if(D.hidden)savePos();else if(OR.tick)OR.tick()});W.addEventListener('pagehide',savePos)
};
})();
/* הכנת המאגרים בזיכרון */
(function(){
OR.prep.communities=function(a){var o={list:a,byId:{}};a.forEach(function(c){if(c.parent===c.id)c.parent=null;o.byId[c.id]=c});return o};
OR.prep.hilulot=function(a){var by={};a.forEach(function(r){(by[r.mn+'/'+r.d]=by[r.mn+'/'+r.d]||[]).push(r)});
 return {list:a,on:function(d){var m=d.monthNum,k=[];if(m===12&&d.leap)k=['12/'+d.day];else if(m===13)k=['13/'+d.day,'12/'+d.day];else k=[m+'/'+d.day];var r=[];k.forEach(function(x){(by[x]||[]).forEach(function(y){if(m===12&&d.leap&&y.leap!==1)return;if(r.indexOf(y)<0)r.push(y)})});if(m===12&&!d.leap)(by['13/'+d.day]||[]).forEach(function(y){r.push(y)});return r}}};
OR.prep.seasons=function(a){var v=function(mn,d){return ((mn+5)%13)*31+d};return {list:a,now:function(d,id,g){var x=v(d.monthNum,d.day),f=OR.family(id);return a.filter(function(s){if(s.who&&s.who!=='all'&&s.who!==g)return false;if(s.c!=='all'&&!s.c.some(function(c){return f[c]}))return false;var p=v(s.from.mn,s.from.d),q=v(s.to.mn,s.to.d);return p<=q?x>=p&&x<=q:x>=p||x<=q})}}};
})();

/* ציור שעוד לא הגיע לא מראה סימן שבור */
document.addEventListener('error',function(e){var i=e.target;if(i&&i.tagName==='IMG')i.style.visibility='hidden'},true);document.addEventListener('load',function(e){var i=e.target;if(i&&i.tagName==='IMG'&&i.style.visibility==='hidden')i.style.visibility=''},true);
document.addEventListener('load',function(e){var i=e.target;if(i&&i.tagName==='IMG')i.style.visibility=''},true);
