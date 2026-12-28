/* להוריד למסך הבית: עד שהסידור בחנויות, האתר עצמו יושב בטלפון כמו אפליקציה, עם הסמל שלו ובלי שורת הדפדפן.
   אנדרואיד ומחשב: הדפדפן שואל ומתקין. אייפון: אין לאתר רשות להתקין לבד, ולכן מראים שלושה צעדים קצרים.
   באייפון לאפליקציה שבמסך הבית יש זיכרון נפרד מספארי. כדי לא למלא הכול שוב, הבחירות נוסעות בכתובת של הסמל עצמו, אחרי הסימן #. החלק הזה של הכתובת לא נשלח לשום שרת. */
(function(){
'use strict';
var W=window,D=document,ui=OR.ui,St=OR.store,ev=null,UA=navigator.userAgent||'';
var ios=/iPhone|iPad|iPod/.test(UA)||(/Macintosh/.test(UA)&&navigator.maxTouchPoints>1),android=/Android/.test(UA),inapp=/FBAN|FBAV|Instagram|Line\/|; wv\)/.test(UA);
function inside(){try{return navigator.standalone===true||W.matchMedia('(display-mode: standalone)').matches}catch(e){return false}}
W.addEventListener('beforeinstallprompt',function(e){e.preventDefault();ev=e;if(OR.tick&&OR.cur().path==='home')OR.tick()});
W.addEventListener('appinstalled',function(){ev=null;St.set('installed',1);OR.toast('הסידור במסך הבית. בהצלחה!');if(OR.tick)OR.tick()});
/* יש מה להציע: בטלפון תמיד, במחשב רק כשהדפדפן מוכן להתקין */
OR.canInstall=function(){if(inside()||OR.bundle||OR.native&&OR.native.kind||St.get('installed',0)&&!ev)return false;return !!ev||ios||android};
OR.installed=inside;
/* ---------- הבחירות של האדם, לדרך ---------- */
var SKIP=/^(g\.|group|gr|tree|read|rc|place|pos|backup|installed|did\.|fresh|moment|dayused)/;
function pack(){
 var o={},n=0;try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i),v;if(k.indexOf('or3.')!==0)continue;k=k.slice(4);v=localStorage.getItem('or3.'+k);if(SKIP.test(k)||v.length>700||n+v.length>2400)continue;n+=v.length;o[k]=v}}catch(e){}
 return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
OR.screen('in',function(a){
 try{if(!OR.me().done&&a[0]){var o=JSON.parse(decodeURIComponent(escape(atob(a[0].replace(/-/g,'+').replace(/_/g,'/')))));Object.keys(o).forEach(function(k){if(!SKIP.test(k)&&/^[\w.]{1,30}$/.test(k)&&typeof o[k]==='string'){JSON.parse(o[k]);localStorage.setItem('or3.'+k,o[k])}})}}catch(e){}
 setTimeout(function(){OR.go('home',true)},0);return {t:'',trail:false,html:ui.wait()}});
function carry(){
 try{var b=location.origin+location.pathname.replace(/[^\/]*$/,''),m=D.querySelector('link[rel=manifest]');
  if(!m)return;var x={name:'הסידור היומי שלי',short_name:'הסידור היומי',lang:'he',dir:'rtl',id:b,start_url:b+'#in/'+pack(),scope:b,display:'standalone',background_color:'#0f5a58',theme_color:'#0f5a58',icons:[{src:b+'icons/icon-192.png',sizes:'192x192',type:'image/png'},{src:b+'icons/icon-512.png',sizes:'512x512',type:'image/png'}]};
  m.href='data:application/manifest+json;charset=utf-8,'+encodeURIComponent(JSON.stringify(x))}catch(e){}}
/* ---------- הצעדים ---------- */
var SH='<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M8 6.5 12 3l4 3.5M8 10H6v11h12V10h-2"/></svg>',
 PL='<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.5v7M8.5 12h7"/></svg>',
 DT='<svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="12" cy="19" r="1.9"/></svg>',
 OK='<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
function steps(l){return '<ol class="ins">'+l.map(function(x){return '<li>'+x[0]+'<span><b>'+x[1]+'</b>'+(x[2]?'<small>'+x[2]+'</small>':'')+'</span></li>'}).join('')+'</ol>'}
OR.act.install=function(){
 if(ev){var e=ev;ev=null;e.prompt();return}
 var top='<div class="insh">'+ui.pi('logo-main',56)+'<p>הסידור יושב במסך הבית כמו אפליקציה. נפתח בלחיצה, וגם בלי אינטרנט.</p></div>',b;
 if(inapp)b=steps([[DT,'פותחים בדפדפן',ios?'בתפריט: פתיחה בספארי':'בתפריט: פתיחה בכרום'],[PL,'ושם לוחצים שוב ״להוריד״']]);
 else if(ios){carry();b=steps([[SH,'לוחצים על כפתור השיתוף','הריבוע עם החץ, בשורה של הדפדפן'],[PL,'בוחרים ״הוספה למסך הבית״','אם לא רואים, גוללים קצת למטה'],[OK,'לוחצים ״הוספה״']])}
 else b=steps([[DT,'לוחצים על שלוש הנקודות','למעלה בפינה של הדפדפן'],[PL,'בוחרים ״הוספה למסך הבית״','או ״התקנת האפליקציה״'],[OK,'לוחצים ״התקנה״']]);
 OR.sheet('להוריד למסך הבית',top+b)};
OR.installBtn=function(){return OR.canInstall()?'<button type="button" class="shf inb" data-do="install">'+OR.i('download',17)+'<span>להוריד</span></button>':''};
})();
