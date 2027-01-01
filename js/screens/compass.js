/* לאן מתפללים: מצפן לירושלים. החישוב כולו במכשיר, לפי העיר שנבחרה. מי שרוצה מדויק נותן מיקום, והוא לא נשמר ולא נשלח */
(function(){
'use strict';
var ui=OR.ui,E=OR.esc,HB=[31.778,35.2354],R=Math.PI/180;   /* הר הבית */
var DIR=['צפון','צפון־מזרח','מזרח','דרום־מזרח','דרום','דרום־מערב','מערב','צפון־מערב'];
function city(){var id=OR.me().city,l=OR.engine.cities;return l.find(function(x){return x.id===id})||l[0]}
function norm(x){return (x%360+360)%360}
OR.toJerusalem=function(lat,lon){
 var a=lat*R,b=HB[0]*R,d=(HB[1]-lon)*R,y=Math.sin(d)*Math.cos(b),x=Math.cos(a)*Math.sin(b)-Math.sin(a)*Math.cos(b)*Math.cos(d);
 var h=Math.pow(Math.sin((b-a)/2),2)+Math.cos(a)*Math.cos(b)*Math.pow(Math.sin(d/2),2);
 return {deg:norm(Math.atan2(y,x)/R),km:12742*Math.asin(Math.min(1,Math.sqrt(h)))}};
var WAIT='נוגעים ב״להפעיל״ שבאמצע העיגול, ואז מסתובבים לאט עם הטלפון.',NOPE='המצפן החי עובד בטלפון. כאן החץ מראה את הכיוון על המפה, כשהצפון למעלה.',NOS='בטלפון הזה אין מצפן. החץ מראה את הכיוון על המפה, כשהצפון למעלה.';
var here=null,off=null,turn=0,was=false,smooth=null,live=false;
/* המחט המגנטית סוטה מן הצפון. בארץ כחמש מעלות מזרחה */
function decl(p){return p.lat>29&&p.lat<34&&p.lon>34&&p.lon<36.5?5:0}
function place(){if(here)return here;var c=city();return {lat:c.lat,lon:c.lon,n:c.n}}

function dial(p,q){
 var t='',i;for(i=0;i<24;i++)t+='<line x1="150" y1="20" x2="150" y2="'+(i%6?27:32)+'" transform="rotate('+i*15+' 150 150)" stroke="#b98f45" stroke-width="'+(i%6?1.5:3)+'" stroke-linecap="round"/>';
 var n=[['צפון',0],['מזרח',90],['דרום',180],['מערב',270]].map(function(x){return '<b class="cd" style="--a:'+x[1]+'deg"><span>'+x[0]+'</span></b>'}).join('');
 return '<div class="cmf" aria-hidden="true">הכיוון שהטלפון פונה אליו<i class="cmt"></i></div><div class="cmp" role="img" aria-label="ירושלים בכיוון '+DIR[Math.round(q.deg/45)%8]+'"><div class="cmr"><svg viewBox="0 0 300 300" aria-hidden="true"><defs><linearGradient id="cmo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbe6a6"/><stop offset=".45" stop-color="#c8923a"/><stop offset=".6" stop-color="#f3d081"/><stop offset="1" stop-color="#8f5f1c"/></linearGradient></defs>'+
  '<circle cx="150" cy="150" r="144" fill="#fffaf0" stroke="url(#cmo)" stroke-width="10"/>'+t+'<path class="cma" transform="rotate('+q.deg.toFixed(1)+' 150 150)" d="M150 76L192 138L166 130L166 196Q150 206 134 196L134 130L108 138Z"/></svg>'+n+
  '<b class="cmk" style="--a:'+q.deg.toFixed(1)+'deg"><span>'+ui.pi('city',54)+'<em>ירושלים</em></span></b></div>'+ui.b('cmgo','<b>להפעיל</b><small>את המצפן</small>','cmgo','להפעיל את המצפן')+'</div>'}
function body(){
 var p=place(),q=OR.toJerusalem(p.lat,p.lon),jer=!here&&city().id==='jerusalem',d=DIR[Math.round(q.deg/45)%8],geo=!!navigator.geolocation&&!(OR.native&&OR.native.kind);
 var top=jer?'<h2>בירושלים מכוונים אל מקום המקדש</h2><p>הכיוון משתנה משכונה לשכונה.'+(geo?' כדי לדעת אותו מהמקום שלך, נוגעים ב״מדויק מהמקום שלי״.':' מי שיודע היכן הר הבית פונה אליו.')+'</p>':
  '<h2>'+(here?'מהמקום שלך':'מ'+E(p.n))+' פונים ל'+d+'</h2><p>'+(q.km<1.5?'הר הבית קרוב מאוד':(q.km<20?q.km.toFixed(1):Math.round(q.km).toLocaleString('he-IL'))+' ק״מ עד הר הבית')+'</p>';
 var ph=phone();
 return '<div class="cmh">'+top+'</div>'+(jer?'':'<p class="cms" role="status" aria-live="polite">'+(ph?WAIT:NOPE)+'</p>'+dial(p,q))+'<div class="cmb">'+
  (geo?ui.b('cmgeo',here?'לחזור לעיר שלי':'מדויק מהמקום שלי','btn ghost'):'')+'</div>'+(jer?'<p class="cms" role="status"></p>':'')+
  (jer||!ph?'':'<p class="cmn">מחזיקים את הטלפון שטוח, רחוק ממתכת.</p>')+
  '<div class="prose cmp-t"><h3>מה כתוב על זה</h3><p>מי שבחוץ לארץ מכוון את ליבו אל ארץ ישראל, מי שבארץ אל ירושלים, ומי שבירושלים אל בית המקדש. ומי שלא יודע לכוון את הרוחות, מכוון את ליבו לאביו שבשמיים.</p><p>'+ui.a('book/b1/57/9','ברכות ל׳ ע״א','lnk')+'</p><p>בבית כנסת מתפללים לצד ארון הקודש, כמו הקהל.</p></div>'}
function say(t){var e=OR.$('.cms');if(e&&e.textContent!==t)e.textContent=t}
function phone(){return matchMedia('(pointer:coarse)').matches}
/* מצב המסך: wait לפני ההפעלה (בלי חץ, כדי שלא יטעה), on כשהמצפן חי, וריק כשהחץ מראה כיוון על המפה */
function mode(m){var e=OR.$('.cmw');if(e)e.className='cmw'+(m?' '+m:'')}
var target=null,raf=0,bad=false;
function stop(){if(off){off();off=null}if(raf){cancelAnimationFrame(raf);raf=0}target=null;live=false}
/* פעם בכל ציור של המסך: החוגה מתקרבת בעדינות לכיוון שהטלפון מדווח, והחץ לא קופץ */
function frame(){
 raf=0;var r=OR.$('.cmr');if(target==null||!r){stop();return}
 var p=place(),q=OR.toJerusalem(p.lat,p.lon),v=norm(target+decl(p));
 if(smooth==null)smooth=v;else{var dd=((v-smooth+540)%360)-180;smooth=norm(smooth+dd*.3)}
 var t=-smooth,k=((t-turn+540)%360)-180;turn+=k;r.style.setProperty('--t',turn.toFixed(1)+'deg');
 var diff=((q.deg-smooth+540)%360)-180,ok=Math.abs(diff)<(was?10:6),b=r.parentNode;
 if(ok!==was||!live){b.classList.toggle('ok',ok);if(ok&&!was&&navigator.vibrate)try{navigator.vibrate(35)}catch(e){}}
 was=ok;
 if(!live){live=true;mode('on')}
 OR.$('.cmw').classList.toggle('good',ok);
 say(bad&&!ok?'המצפן עוד לא מדויק. מציירים עם הטלפון באוויר את הספרה 8.':ok?'זה הכיוון לירושלים!':(Math.abs(diff)<25?'עוד קצת ':'להסתובב ')+(diff>0?'ימינה':'שמאלה'));
 raf=requestAnimationFrame(frame)}
/* שני האירועים יחד: אייפון נותן webkitCompassHeading, ואנדרואיד נותן alpha באירוע המוחלט */
function listen(quiet){
 stop();smooth=null;var got=false;
 var f=function(e){var h=null,s=(screen.orientation&&screen.orientation.angle)||window.orientation||0;
  if(typeof e.webkitCompassHeading==='number'&&e.webkitCompassHeading>=0){h=e.webkitCompassHeading;bad=e.webkitCompassAccuracy<0||e.webkitCompassAccuracy>35}
  else if((e.type==='deviceorientationabsolute'||e.absolute)&&e.alpha!=null){h=360-e.alpha;bad=false}
  if(h==null)return;got=true;target=norm(h+s);if(!raf)raf=requestAnimationFrame(frame)};
 addEventListener('deviceorientationabsolute',f);addEventListener('deviceorientation',f);
 off=function(){removeEventListener('deviceorientationabsolute',f);removeEventListener('deviceorientation',f)};
 setTimeout(function(){if(got||!off||!OR.$('.cmr'))return;var D=window.DeviceOrientationEvent;if(quiet&&D&&D.requestPermission)return;stop();mode('');say(NOS)},quiet?2500:4000)}
OR.act.cmgo=function(){var D=window.DeviceOrientationEvent;if(!D){mode('');say(NOS);return}
 say('רגע...');
 if(D.requestPermission){var pr;try{pr=D.requestPermission()}catch(e){pr=Promise.reject(e)}
  pr.then(function(r){if(r==='granted'){say('מסתובבים לאט עם הטלפון');listen()}else say('האייפון לא אישר את המצפן. סוגרים את הסידור לגמרי, פותחים שוב, נוגעים ב״להפעיל״ ובוחרים ״אפשר״.')},function(){mode('');say(NOS)})}
 else{say('מסתובבים לאט עם הטלפון');listen()}};
function start(){stop();turn=0;was=false;bad=false;var jer=!here&&city().id==='jerusalem';mode(phone()&&!jer?'wait':'');
 /* מי שלא צריך אישור, המצפן נדלק אצלו לבד. באייפון חובה לגעת קודם בכפתור */
 if(window.DeviceOrientationEvent&&OR.$('.cmr')&&phone())listen(true)}
function draw(){var e=OR.$('.cmw');if(!e)return;e.innerHTML=body();start()}
OR.act.cmgeo=function(){if(here){here=null;draw();return}say('מחפש את המקום...');navigator.geolocation.getCurrentPosition(function(p){here={lat:p.coords.latitude,lon:p.coords.longitude};draw()},function(){say('לא קיבלנו מיקום. הכיוון נשאר לפי העיר שלך.')},{enableHighAccuracy:true,timeout:12000,maximumAge:60000})};
/* מצפן קטן בעמוד התפילה, למי שהדליק אותו בהגדרות. בלי חיישן חי אין חץ, רק שם הכיוון, כדי שלא יטעה */
var moff=null;
function mstop(){if(moff){moff();moff=null}}
function mlisten(){mstop();var f=function(e){var h=null,s=(screen.orientation&&screen.orientation.angle)||window.orientation||0;
  if(typeof e.webkitCompassHeading==='number'&&e.webkitCompassHeading>=0)h=e.webkitCompassHeading;
  else if((e.type==='deviceorientationabsolute'||e.absolute)&&e.alpha!=null)h=360-e.alpha;
  var b=OR.$('.mc');if(h==null||!b)return;here=null;var p=place(),q=OR.toJerusalem(p.lat,p.lon),v=norm(h+s+decl(p)),diff=((q.deg-v+540)%360)-180;
  b.classList.add('live');b.classList.toggle('ok',Math.abs(diff)<10);b.style.setProperty('--m',diff.toFixed(0)+'deg')};
 addEventListener('deviceorientationabsolute',f);addEventListener('deviceorientation',f);
 moff=function(){removeEventListener('deviceorientationabsolute',f);removeEventListener('deviceorientation',f)}}
function mjer(){return city().id==='jerusalem'}
OR.mini={
 html:function(){if(!OR.store.get('cmp.mini',false))return '';var c=city(),d=mjer()?'הר הבית':DIR[Math.round(OR.toJerusalem(c.lat,c.lon).deg/45)%8];
  return ui.b('minicmp','<i aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M12 2.5 18.5 20 12 16.2 5.5 20Z" fill="currentColor"/></svg></i><span>'+(mjer()?'':'<small>ירושלים</small>')+d+'</span>','mc','מצפן לירושלים: '+d)},
 start:function(){mstop();var D=window.DeviceOrientationEvent;if(OR.$('.mc')&&D&&!D.requestPermission&&phone()&&!mjer())mlisten()},
 stop:mstop};
OR.act.minicmp=function(){var D=window.DeviceOrientationEvent,b=OR.$('.mc');
 /* באייפון חובה אישור בנגיעה. נגיעה ראשונה מדליקה כאן, הבאה פותחת את המצפן הגדול */
 if(D&&D.requestPermission&&phone()&&!mjer()&&b&&!b.classList.contains('live')&&!moff){D.requestPermission().then(function(r){if(r==='granted')mlisten();else OR.go('compass')},function(){OR.go('compass')});return}
 OR.go('compass')};
OR.screen('compass',function(){here=null;return {t:'לאן מתפללים',tab:'siddur',html:ui.top('לאן מתפללים',{sub:'מצפן לירושלים'})+'<div class="cmw">'+body()+'</div>',after:start}});
})();
