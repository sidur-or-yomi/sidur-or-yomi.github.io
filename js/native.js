/* אור יומי · הגשר לטלפון. נטען אחרי core.js.
   OR.native.kind = 'android' | 'ios' | '' . באתר רגיל הכול יורד בשקט ליכולות של הדפדפן.
   מהעמוד לטלפון: הודעה אחת {op,id?,...}. תשובה חוזרת דרך OR.native.reply(id,value).
     share {text} · save {name,text} > true|false · awake {on} · look {top,bottom,topLight,bottomLight}
     state > 'on'|'off'|'ask' · ask > אותו דבר · set {items,quiet,until} > כמה תזכורות נקבעו
     pin {days,quiet,until} > כמה שלבים התקבלו · marks > [{id,at}] מה שסומן בכפתור של ההתראה
   מהטלפון לעמוד: OR.native.back() לחצן החזרה, OR.native.open(path) קישור, תזכורת או קיצור,
     OR.native.marked() משהו סומן בהתראה או שהסידור חזר לחזית. */
(function(){
'use strict';
var W=window,D=document,A=W.OrAndroid,I=W.webkit&&W.webkit.messageHandlers&&W.webkit.messageHandlers.orYomi;
var kind=A&&A.post?'android':I?'ios':'',DAY=864e5,MAX=60;
var PATH=/^[a-z]{1,20}(\/[A-Za-z0-9_.:-]{1,64}){0,4}$/;
var waiting={},last=0;
function send(op,o){var m=Object.assign({op:op},o);if(A)A.post(JSON.stringify(m));else I.postMessage(m)}
function ask(op,o){return new Promise(function(ok){waiting[++last]=ok;send(op,Object.assign({id:last},o))})}
var N=OR.native={kind:kind};
N.reply=function(id,v){var ok=waiting[id];delete waiting[id];if(ok)ok(v)};
N.ok=function(p){return typeof p==='string'&&PATH.test(p)&&p.indexOf('..')<0};

/* ---------- שיתוף, שמירת קובץ ומסך דלוק ---------- */
N.share=function(t){
 t=String(t==null?'':t);if(kind)return send('share',{text:t});
 if(navigator.share)navigator.share({text:t}).catch(function(e){if(e.name!=='AbortError')OR.copy(t)});else OR.copy(t)
};
/* הבטחה: true כשהקובץ נשמר, false כשהתחרטו או כשזה לא הצליח */
N.save=function(name,t){
 if(kind)return ask('save',{name:String(name),text:String(t)});
 try{
  var a=D.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'application/json'}));a.download=name;
  D.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},6e4);return Promise.resolve(true)
 }catch(e){return Promise.resolve(false)}
};
var webAwake=OR.awake;
N.awake=function(on){if(kind)send('awake',{on:!!on});else if(webAwake)webAwake(on)};

/* ---------- תזכורות ----------
   items: [{id,at,until?,title,body,path}] הרשימה המלאה, מחליפה את הקודמת. at ו־until באלפיות שנייה.
   quiet: [[מ,עד],...] שבתות וימים טובים. מי שלא מוסר, הרשימה מחושבת כאן מהלוח.
   until: עד מתי רשימת השבתות שלמה. תזכורת שאחרי הזמן הזה לא נקבעת, כי אי אפשר לדעת שהיא ביום חול. */
function line(s,n){return String(s==null?'':s).replace(/\s+/g,' ').trim().slice(0,n)}
/* שעות המנוחה, מסודרות. בלי רשימה תקינה לא נקבע שום דבר */
function rests(p,now){
 var quiet=(p.quiet||N.notify.quiet()).map(function(q){return [Math.floor(+q[0]),Math.ceil(+q[1])]}),good=quiet.length&&quiet.every(function(q){return q[0]<q[1]});
 if(!good)quiet=[];
 quiet.sort(function(a,b){return a[0]-b[0]});
 var end=quiet.reduce(function(m,q){return Math.max(m,q[1])},0);
 return {quiet:quiet,until:Math.min(p.until?+p.until:end,now+40*DAY)}
}
function clean(p,now){
 p=Array.isArray(p)?{items:p}:p||{};
 var r=rests(p,now),quiet=r.quiet,until=r.until,seen={};
 var items=(p.items||[]).map(function(x){
  var at=Math.round(+x.at),stop=Math.round(+x.until)||at+90*6e4,next=quiet.filter(function(q){return q[0]>at})[0];
  return {id:line(x.id,64),at:at,until:next?Math.min(stop,next[0]):stop,title:line(x.title,80),body:line(x.body,240),path:x.path||'home'}
 }).filter(function(x){
  if(!(x.at>now&&x.at<=until&&x.until>x.at)||!x.id||seen[x.id]||!x.title||!N.ok(x.path))return false;
  if(quiet.some(function(q){return x.at>=q[0]&&x.at<q[1]}))return false;
  return seen[x.id]=true
 }).sort(function(a,b){return a.at-b.at}).slice(0,MAX);
 return {items:items,quiet:quiet,until:until}
}
/* ---------- ההתראה הקבועה ----------
   תוכנית של שלבים לימים הקרובים. הטלפון מציג בכל רגע שלב אחד: הראשון שעוד לא סומן ושהזמן שלו עוד לא עבר.
   plan = {days:[{iso, line?, end?:{title,body}, stages:[stage,...]}], quiet?, until?}     null מסיר את ההתראה
   stage = {id:'tefillin:2026-12-23', icon:'tefillin'|'mincha'|'arvit', from, start?, until, title, soon?, body, done?, marked?, clears?}
     from ממתי מותר להציג · start ממתי הזמן עצמו (לפניו הכותרת היא soon והשעון יורד עד start) · until הרגע שבו השעון מגיע לאפס
     done הכיתוב של הכפתור · marked מתי סומן (0 כשלא) · clears מזהים של תזכורות חד־פעמיות (set) שמתבטלות כשמסמנים
     line משפט היום · end שורת סיום שקטה אחרי שהשלב האחרון של היום סומן
   שלב שנוגע בשבת או בחג נחתך בכניסה, ושלב שמתחיל בתוכם נזרק. באייפון אין התראה קבועה: מגיעה התראה רגילה בתחילת כל שלב. */
var STAGE=/^[a-z]{1,12}:\d{4}-\d\d-\d\d$/,ICON={tefillin:1,mincha:1,arvit:1};
function cleanPin(p,now){
 p=p||{};var r=rests(p,now),quiet=r.quiet,seen={},n=0;
 var days=(p.days||[]).slice(0,16).map(function(d){
  var e=d.end&&line(d.end.title,60)?{title:line(d.end.title,60),body:line(d.end.body,120)}:null;
  var stages=(d.stages||[]).slice(0,6).map(function(x){
   var from=Math.round(+x.from),until=Math.round(+x.until),start=Math.min(Math.max(Math.round(+x.start)||from,from),until);
   quiet.forEach(function(q){if(q[0]>from&&q[0]<until)until=q[0]});
   return {id:String(x.id),icon:ICON[x.icon]?x.icon:'tefillin',from:from,start:Math.min(start,until),until:until,title:line(x.title,60),soon:line(x.soon,60),body:line(x.body,120),
    done:line(x.done,24),marked:Math.max(0,Math.round(+x.marked)||0),clears:(Array.isArray(x.clears)?x.clears:[]).slice(0,4).map(function(c){return line(c,64)})}
  }).filter(function(x){
   if(!STAGE.test(x.id)||seen[x.id]||!x.title||!(x.from<x.until)||x.until<=now||x.until>r.until)return false;
   if(quiet.some(function(q){return x.from>=q[0]&&x.from<q[1]}))return false;
   n++;return seen[x.id]=true
  });
  return {iso:line(d.iso,10),line:line(d.line,140),end:e,stages:stages}
 }).filter(function(d){return /^\d{4}-\d\d-\d\d$/.test(d.iso)&&d.stages.length});
 days.sort(function(a,b){return a.stages[0].from-b.stages[0].from});
 return {days:days,quiet:quiet,until:r.until,count:n}
}
N.notify={
 /* מציג או מעדכן את ההתראה הקבועה. null מסיר אותה. מחזיר הבטחה: כמה שלבים התקבלו */
 pin:function(p){
  if(!kind)return Promise.resolve(0);
  if(!p)return ask('pin',{days:[],quiet:[],until:0});
  var c=cleanPin(p,Date.now());delete c.count;return ask('pin',c)
 },
 /* מה שסומן בכפתור של ההתראה מאז הפעם הקודמת: [{id,at}]. הטלפון שוכח אותם אחרי שמסר */
 marks:function(){return kind?ask('marks').then(function(a){return Array.isArray(a)?a:[]}):Promise.resolve([])},
 cleanPin:cleanPin,
 state:function(){return kind?ask('state'):Promise.resolve('off')},
 /* מבקש רשות. כשהתזכורות חסומות בטלפון נפתח המסך המתאים בהגדרות, והתשובה מגיעה כשחוזרים לסידור */
 ask:function(){return kind?ask('ask'):Promise.resolve('off')},
 set:function(p){
  var c=clean(p,Date.now());
  if(!c.quiet.length&&W.console)console.warn('OR.native.notify.set: אין רשימת שבתות, ולכן לא נקבעו תזכורות');
  return kind?ask('set',c):Promise.resolve(0)
 },
 /* כל השבתות והימים הטובים מהיום והלאה, מהדלקת נרות ועד צאת, לפי העיר שנבחרה */
 quiet:function(days){
  var E=OR.engine,out=[],me,iso,end,r;if(!E||!E.rest||!OR.me)return out;
  me=OR.me();iso=OR.clock().iso;end=E.add(iso,days||45);
  while(iso<=end){r=E.rest(me,iso);out.push([r.from.at,r.to.at]);iso=E.add(r.to.iso,1)}
  return out
 },
 clean:clean
};

/* ---------- תזכורות באתר שיושב במסך הבית ----------
   המילים של התזכורות נשמרות כאן, במכשיר. לשרת הולכים רק הכתובת שהדפדפן נתן ורשימת רגעים. ברגע עצמו מגיע צלצול ריק, ו־sw.js מציג את המילים. */
var api=function(){var u=OR.config&&OR.config.api||'';return u&&u.replace(/groups\/?$/,'push')};
N.notify.web=function(){return !kind&&!OR.bundle&&!!api()&&'serviceWorker' in navigator&&'PushManager' in W&&'Notification' in W};
if(!kind){
 var perm=function(){var p=W.Notification&&Notification.permission;return p==='granted'?'on':p==='denied'?'off':'ask'},base=function(){return location.origin+location.pathname.replace(/[^\/]*$/,'')};
 var raw=function(t){t=atob(t.replace(/-/g,'+').replace(/_/g,'/'));var a=new Uint8Array(t.length);for(var i=0;i<t.length;i++)a[i]=t.charCodeAt(i);return a};
 var sub=function(){return navigator.serviceWorker.register('sw.js').then(function(){return navigator.serviceWorker.ready}).then(function(r){return r.pushManager.getSubscription().then(function(x){return x||fetch(api()).then(function(y){return y.json()}).then(function(y){return r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:raw(y.key)})})})})};
 N.notify.state=function(){return Promise.resolve(N.notify.web()?perm():'off')};
 N.notify.ask=function(){if(!N.notify.web())return Promise.resolve('off');return Promise.resolve(Notification.requestPermission()).then(function(){return perm()})};
 N.notify.set=function(p){
  if(!N.notify.web()||perm()!=='on')return Promise.resolve(0);
  var c=clean(p,Date.now()),day=new Date().toDateString(),sg=JSON.stringify(c.items);
  return caches.open('or-notes').then(function(k){return k.put(base()+'__notes',new Response(sg,{headers:{'content-type':'application/json'}}))}).then(function(){
   if(OR.store.get('push.sent','')===day+sg.length+OR.art.hash(sg))return c.items.length;
   return sub().then(function(x){return fetch(api(),{method:'POST',body:JSON.stringify({endpoint:x.endpoint,times:c.items.map(function(i){return [i.at,Math.round((i.until-i.at)/1000)]})})})}).then(function(r){if(r.ok)OR.store.set('push.sent',day+sg.length+OR.art.hash(sg));return c.items.length})})}
 /* מה שסומן בכפתור של ההתראה כשהסידור היה סגור. sw.js שומר, וכאן קוראים ומוחקים */
 N.notify.marks=function(){if(!N.notify.web())return Promise.resolve([]);var u=base()+'__marks';
  return caches.open('or-notes').then(function(k){return k.match(u).then(function(r){return r?r.json():[]}).then(function(a){return a.length?k.delete(u).then(function(){return a}):a})}).catch(function(){return []})};
 /* מורידים מהמסך התראות של שלבים שכבר סומנו: {tag:1} */
 N.notify.clear=function(gone){if(!N.notify.web())return;try{navigator.serviceWorker.ready.then(function(r){return r.getNotifications?r.getNotifications():[]}).then(function(l){l.forEach(function(n){if(gone[n.tag])n.close()})}).catch(function(){})}catch(e){}};
 try{if('serviceWorker' in navigator)navigator.serviceWorker.addEventListener('message',function(e){if(e.data==='marks'&&N.onmarks)N.onmarks()})}catch(e){}
}

/* ---------- מבחוץ פנימה ---------- */
N.marked=function(){if(N.onmarks)N.onmarks()};
N.open=function(p){if(!N.ok(p))return false;if(OR.closeSheet)OR.closeSheet();if(OR.go)OR.go(p);else location.hash=p;return true};
/* לחצן החזרה של אנדרואיד. true כשהעמוד טיפל, false כשאפשר לצאת: רק ממסך הבית, בהיכרות הראשונה ובמנוחת שבת */
N.back=function(){
 var s=D.getElementById('sheet'),p=OR.path();
 if(s&&s.open){OR.closeSheet();return true}
 if(OR.setupBack&&OR.setupBack())return true;if(OR.isResting()||!OR.me().done&&!/^(group|privacy)\b/.test(p))return false;
 if(p==='home')return false;
 return OR.back();



};

if(!kind)return;

/* ---------- רק בתוך האפליקציה ---------- */
OR.awake=N.awake;
/* כתובת השרת חייבת להיות מלאה, כי כאן אין אתר שאפשר להשלים ממנו */
var c=OR.config=OR.config||{api:'',site:''};
if(c.api)try{c.api=new URL(c.api,c.site||undefined).href;if(c.api.indexOf('https://')!==0)c.api=''}catch(e){c.api=''}
/* הצבעים שמאחורי השעון ומאחורי כפתורי הטלפון הולכים אחרי הבית שנבחר ואחרי יום ולילה */
var sent='',timer=0,shown=false,meta=D.querySelector('meta[name=theme-color]');
function hex(s){
 s=String(s||'').trim();var m=/^#([0-9a-f]{6})$/i.exec(s);if(m)return '#'+m[1].toLowerCase();
 m=/^rgba?\((\d+)[ ,]+(\d+)[ ,]+(\d+)(?:[ ,\/]+([\d.]+))?/.exec(s);if(!m||m[4]==='0')return '';
 return '#'+[1,2,3].map(function(i){return ('0'+(+m[i]).toString(16)).slice(-2)}).join('')
}
function light(h){var n=parseInt(h.slice(1),16);return (299*(n>>16)+587*(n>>8&255)+114*(n&255))/1000>150}
function look(){
 var nav=D.getElementById('nav'),page=hex(getComputedStyle(D.body).backgroundColor)||'#104240';
 var top=hex(meta&&meta.content)||page,bottom=nav&&getComputedStyle(nav).display!=='none'&&hex(getComputedStyle(nav).backgroundColor)||page;
 if(sent===top+bottom)return;sent=top+bottom;
 send('look',{top:top,bottom:bottom,topLight:light(top),bottomLight:light(bottom)})
}
function soon(){if(shown){clearTimeout(timer);timer=setTimeout(look,16)}}
/* ההודעה הראשונה אומרת לטלפון שהעמוד מוכן, והוא מסיר את מסך הפתיחה. לכן היא מחכה לתוכן הראשון */
function first(){if(!shown){shown=true;look()}}
var app=D.getElementById('app');
if(app)new MutationObserver(function(x,me){if(app.querySelector('.wait'))return;me.disconnect();setTimeout(first,30)}).observe(app,{childList:true});
setTimeout(first,1500);
var eye=new MutationObserver(soon);
eye.observe(D.documentElement,{attributes:true,attributeFilter:['data-theme','style']});
eye.observe(D.body,{attributes:true,attributeFilter:['class']});
if(meta)eye.observe(meta,{attributes:true});
})();
