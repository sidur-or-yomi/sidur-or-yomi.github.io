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
var NOPE='המצפן החי עובד בטלפון. כאן החץ מראה את הכיוון על המפה, כשהצפון למעלה.',NOS='בטלפון הזה אין מצפן. החץ מראה את הכיוון על המפה, כשהצפון למעלה.';
var here=null,off=null,turn=0,was=false,smooth=null,live=false;
/* המחט המגנטית סוטה מן הצפון. בארץ כחמש מעלות מזרחה */
function decl(p){return p.lat>29&&p.lat<34&&p.lon>34&&p.lon<36.5?5:0}
function place(){if(here)return here;var c=city();return {lat:c.lat,lon:c.lon,n:c.n}}
function stop(){if(off){off();off=null}live=false}
function dial(p,q){
 var t='',i;for(i=0;i<24;i++)t+='<line x1="150" y1="20" x2="150" y2="'+(i%6?27:32)+'" transform="rotate('+i*15+' 150 150)" stroke="#b98f45" stroke-width="'+(i%6?1.5:3)+'" stroke-linecap="round"/>';
 var n=[['צפון',0],['מזרח',90],['דרום',180],['מערב',270]].map(function(x){return '<b class="cd" style="--a:'+x[1]+'deg"><span>'+x[0]+'</span></b>'}).join('');
 return '<div class="cmf" aria-hidden="true">הכיוון שהטלפון פונה אליו<i class="cmt"></i></div><div class="cmp" role="img" aria-label="ירושלים בכיוון '+DIR[Math.round(q.deg/45)%8]+'"><div class="cmr"><svg viewBox="0 0 300 300" aria-hidden="true"><defs><linearGradient id="cmo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbe6a6"/><stop offset=".45" stop-color="#c8923a"/><stop offset=".6" stop-color="#f3d081"/><stop offset="1" stop-color="#8f5f1c"/></linearGradient></defs>'+
  '<circle cx="150" cy="150" r="144" fill="#fffaf0" stroke="url(#cmo)" stroke-width="10"/>'+t+'<path class="cma" transform="rotate('+q.deg.toFixed(1)+' 150 150)" d="M150 76L192 138L166 130L166 196Q150 206 134 196L134 130L108 138Z"/></svg>'+n+
  '<b class="cmk" style="--a:'+q.deg.toFixed(1)+'deg"><span>'+ui.pi('city',54)+'<em>ירושלים</em></span></b></div></div>'}
function body(){
 var p=place(),q=OR.toJerusalem(p.lat,p.lon),jer=!here&&city().id==='jerusalem',d=DIR[Math.round(q.deg/45)%8],geo=!!navigator.geolocation&&!(OR.native&&OR.native.kind);
 var top=jer?'<h2>בירושלים מכוונים אל מקום המקדש</h2><p>הכיוון משתנה משכונה לשכונה.'+(geo?' כדי לדעת אותו מהמקום שלך, נוגעים ב״מדויק מהמקום שלי״.':' מי שיודע היכן הר הבית פונה אליו.')+'</p>':
  '<h2>'+(here?'מהמקום שלך':'מ'+E(p.n))+' פונים ל'+d+'</h2><p>'+(q.km<1.5?'הר הבית קרוב מאוד':(q.km<20?q.km.toFixed(1):Math.round(q.km).toLocaleString('he-IL'))+' ק״מ עד הר הבית')+'</p>';
 var ph=matchMedia('(pointer:coarse)').matches;
 return '<div class="cmh">'+top+'</div>'+(jer?'':'<p class="cms" role="status" aria-live="polite">'+(ph?'נוגעים בכפתור, ומסתובבים עם הטלפון עד שהחץ מצביע ישר קדימה.':NOPE)+'</p>'+(ph?ui.b('cmgo','להפעיל את המצפן','btn cmgo'):'')+dial(p,q))+'<div class="cmb">'+
  (geo?ui.b('cmgeo',here?'לחזור לעיר שלי':'מדויק מהמקום שלי','btn ghost'):'')+'</div>'+(jer?'<p class="cms" role="status"></p>':'')+
  (jer||!ph?'':'<p class="cmn">מחזיקים את הטלפון שטוח, רחוק ממתכת. החץ קופץ? מציירים איתו באוויר את הספרה 8.</p>')+
  '<div class="prose cmp-t"><h3>מה כתוב על זה</h3><p>מי שבחוץ לארץ מכוון את ליבו אל ארץ ישראל, מי שבארץ אל ירושלים, ומי שבירושלים אל בית המקדש. ומי שלא יודע לכוון את הרוחות, מכוון את ליבו לאביו שבשמיים.</p><p>'+ui.a('book/b1/57/9','ברכות ל׳ ע״א','lnk')+'</p><p>בבית כנסת מתפללים לצד ארון הקודש, כמו הקהל.</p></div>'}
function say(t){var e=OR.$('.cms');if(e&&e.textContent!==t)e.textContent=t}
function show(h){
 var r=OR.$('.cmr');if(!r){stop();return}
 var p=place(),q=OR.toJerusalem(p.lat,p.lon),v=norm(h+decl(p));
 if(smooth==null)smooth=v;else{var dd=((v-smooth+540)%360)-180;smooth=norm(smooth+dd*.25)}
 var t=-smooth,k=((t-turn+540)%360)-180;turn+=k;r.style.setProperty('--t',turn.toFixed(1)+'deg');
 var diff=((q.deg-smooth+540)%360)-180,ok=Math.abs(diff)<(was?9:6),b=r.parentNode;b.classList.toggle('ok',ok);b.parentNode.classList.toggle('good',ok);
 if(ok&&!was&&navigator.vibrate)try{navigator.vibrate(35)}catch(e){}
 was=ok;say(ok?'זה הכיוון לירושלים!':(Math.abs(diff)<25?'עוד קצת ':'להסתובב ')+(diff>0?'ימינה':'שמאלה'));
 if(!live){live=true;b.parentNode.classList.add('on');var g=OR.$('.cmgo');if(g)g.hidden=true}}
function listen(quiet){
 stop();smooth=null;var got=false,abs='ondeviceorientationabsolute' in window,ev=abs?'deviceorientationabsolute':'deviceorientation';
 var f=function(e){var h=null,s=(screen.orientation&&screen.orientation.angle)||window.orientation||0;if(typeof e.webkitCompassHeading==='number'&&e.webkitCompassHeading>=0)h=e.webkitCompassHeading;else if((abs||e.absolute)&&e.alpha!=null)h=360-e.alpha;if(h==null)return;got=true;show(norm(h+s))};
 addEventListener(ev,f);off=function(){removeEventListener(ev,f)};
 setTimeout(function(){if(!got&&off&&OR.$('.cmr')){stop();if(quiet&&window.DeviceOrientationEvent&&DeviceOrientationEvent.requestPermission)return;var g=OR.$('.cmgo');if(g)g.hidden=true;say(NOS)}},3000)}
OR.act.cmgo=function(){var D=window.DeviceOrientationEvent;if(!D){say(NOS);return}
 if(D.requestPermission)D.requestPermission().then(function(r){if(r==='granted')listen();else say('המצפן לא קיבל אישור. אפשר לסגור את הסידור, לפתוח שוב ולאשר.')},function(){say('המצפן לא נפתח. נוגעים שוב בכפתור.')});else listen()};
function draw(){var e=OR.$('.cmw');if(!e)return;stop();e.classList.remove('on');turn=0;was=false;e.innerHTML=body();auto()}
OR.act.cmgeo=function(){if(here){here=null;draw();return}say('מחפש את המקום...');navigator.geolocation.getCurrentPosition(function(p){here={lat:p.coords.latitude,lon:p.coords.longitude};draw()},function(){say('לא קיבלנו מיקום. הכיוון נשאר לפי העיר שלך.')},{enableHighAccuracy:true,timeout:12000,maximumAge:60000})};
/* מי שלא צריך אישור, המצפן נדלק אצלו לבד. באייפון חובה לגעת קודם בכפתור */
function auto(){if(window.DeviceOrientationEvent&&OR.$('.cmr')&&matchMedia('(pointer:coarse)').matches)listen(true)}
OR.screen('compass',function(){here=null;return {t:'לאן מתפללים',tab:'siddur',html:ui.top('לאן מתפללים',{sub:'מצפן לירושלים'})+'<div class="cmw">'+body()+'</div>',after:function(){turn=0;was=false;auto()}}});
})();
