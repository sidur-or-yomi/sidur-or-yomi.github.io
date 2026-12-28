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
var here=null,off=null,turn=0,was=false,smooth=null,live=false;
/* המחט המגנטית סוטה מן הצפון. בארץ כחמש מעלות מזרחה */
function decl(p){return p.lat>29&&p.lat<34&&p.lon>34&&p.lon<36.5?5:0}
function place(){if(here)return here;var c=city();return {lat:c.lat,lon:c.lon,n:c.n}}
function stop(){if(off){off();off=null}live=false}
function dial(p,q){
 var t='',i,a;for(i=0;i<72;i++){a=i*5;t+='<line x1="150" y1="'+(i%18?26:20)+'" x2="150" y2="'+(i%6?32:38)+'" transform="rotate('+a+' 150 150)" stroke="'+(i%6?'#c9a45c':'#8a6424')+'" stroke-width="'+(i%6?1.4:2.6)+'" stroke-linecap="round"/>'}
 var n=[['צפון',150,68],['מזרח',236,156],['דרום',150,246],['מערב',64,156]].map(function(x,i){return '<text x="'+x[1]+'" y="'+x[2]+'" text-anchor="middle" class="cd'+(i?'':' n')+'">'+x[0]+'</text>'}).join('');
 return '<div class="cmp" role="img" aria-label="ירושלים בכיוון '+DIR[Math.round(q.deg/45)%8]+'"><i class="cmt" aria-hidden="true"></i><div class="cmr"><svg viewBox="0 0 300 300" aria-hidden="true"><defs><radialGradient id="cmg" cx=".42" cy=".34" r=".8"><stop offset="0" stop-color="#fffdf6"/><stop offset="1" stop-color="#f3e3bf"/></radialGradient><linearGradient id="cmo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbe6a6"/><stop offset=".45" stop-color="#c8923a"/><stop offset=".6" stop-color="#f3d081"/><stop offset="1" stop-color="#8f5f1c"/></linearGradient><linearGradient id="cmn" x1="0" x2="1"><stop offset=".5" stop-color="#a01f47"/><stop offset=".5" stop-color="#6d1230"/></linearGradient></defs>'+
  '<circle cx="150" cy="150" r="143" fill="url(#cmg)" stroke="url(#cmo)" stroke-width="13"/><circle cx="150" cy="150" r="112" fill="none" stroke="#d9bd80" stroke-width="1.2"/>'+t+n+
  '<g transform="rotate('+q.deg.toFixed(1)+' 150 150)"><path d="M150 46L165 150L150 142L136 150Z" fill="url(#cmn)"/><path d="M150 214L158 152L150 158L142 152Z" fill="#c9a45c"/></g><circle cx="150" cy="150" r="9" fill="url(#cmo)" stroke="#7a5018" stroke-width="1"/></svg>'+
  '<span class="cmk" style="transform:rotate('+q.deg.toFixed(1)+'deg)">'+ui.pi('city',58)+'</span></div></div>'}
function body(){
 var p=place(),q=OR.toJerusalem(p.lat,p.lon),jer=!here&&city().id==='jerusalem',d=DIR[Math.round(q.deg/45)%8],geo=!!navigator.geolocation&&!(OR.native&&OR.native.kind);
 var top=jer?'<h2>בירושלים מכוונים אל מקום המקדש</h2><p>הכיוון משתנה משכונה לשכונה.'+(geo?' כדי לדעת אותו מהמקום שלך, נוגעים ב״מדויק מהמקום שלי״.':' מי שיודע היכן הר הבית פונה אליו.')+'</p>':
  '<h2>'+(here?'מהמקום שלך':'מ'+E(p.n))+' פונים ל'+d+'</h2><p>'+(q.km<1.5?'הר הבית קרוב מאוד':(q.km<20?q.km.toFixed(1):Math.round(q.km).toLocaleString('he-IL'))+' ק״מ עד הר הבית')+'</p>';
 return '<div class="cmh">'+top+'</div>'+(jer?'':dial(p,q))+'<p class="cms" role="status" aria-live="polite"></p><div class="cmb">'+
  (jer?'':ui.b('cmgo','להפעיל את המצפן','btn cmgo'))+(geo?ui.b('cmgeo',here?'לחזור לעיר שלי':'מדויק מהמקום שלי','btn ghost'):'')+'</div>'+
  (jer?'':'<p class="cmn">מחזיקים את הטלפון שטוח ביד, רחוק ממתכת וממגנטים. אם החץ קופץ, מציירים איתו באוויר את הספרה 8.</p>')+
  '<div class="prose cmp-t"><h3>מה כתוב על זה</h3><p>מי שבחוץ לארץ מכוון את ליבו אל ארץ ישראל, מי שבארץ אל ירושלים, ומי שבירושלים אל בית המקדש. ומי שלא יודע לכוון את הרוחות, מכוון את ליבו לאביו שבשמיים.</p><p>'+ui.a('book/b1/57/9','ברכות ל׳ ע״א','lnk')+'</p><p>בבית כנסת מתפללים לצד ארון הקודש, כמו הקהל.</p></div>'}
function say(t){var e=OR.$('.cms');if(e&&e.textContent!==t)e.textContent=t}
function show(h){
 var r=OR.$('.cmr');if(!r){stop();return}
 var p=place(),q=OR.toJerusalem(p.lat,p.lon),v=norm(h+decl(p));
 if(smooth==null)smooth=v;else{var dd=((v-smooth+540)%360)-180;smooth=norm(smooth+dd*.25)}
 var t=-smooth,k=((t-turn+540)%360)-180;turn+=k;r.style.transform='rotate('+turn.toFixed(1)+'deg)';
 var diff=((q.deg-smooth+540)%360)-180,ok=Math.abs(diff)<(was?9:6),b=r.parentNode;b.classList.toggle('ok',ok);
 if(ok&&!was&&navigator.vibrate)try{navigator.vibrate(35)}catch(e){}
 was=ok;say(ok?'זה הכיוון לירושלים':diff>0?'להסתובב ימינה':'להסתובב שמאלה');
 if(!live){live=true;var g=OR.$('.cmgo');if(g)g.hidden=true}}
function listen(quiet){
 stop();smooth=null;var got=false,abs='ondeviceorientationabsolute' in window,ev=abs?'deviceorientationabsolute':'deviceorientation';
 var f=function(e){var h=null,s=(screen.orientation&&screen.orientation.angle)||window.orientation||0;if(typeof e.webkitCompassHeading==='number'&&e.webkitCompassHeading>=0)h=e.webkitCompassHeading;else if((abs||e.absolute)&&e.alpha!=null)h=360-e.alpha;if(h==null)return;got=true;show(norm(h+s))};
 addEventListener(ev,f);off=function(){removeEventListener(ev,f)};
 setTimeout(function(){if(!got&&off&&OR.$('.cmr')){stop();if(quiet&&window.DeviceOrientationEvent&&DeviceOrientationEvent.requestPermission)return;var g=OR.$('.cmgo');if(g)g.hidden=true;say('במכשיר הזה אין מצפן. החץ מראה את הכיוון כשהצפון למעלה.')}},3000)}
OR.act.cmgo=function(){var D=window.DeviceOrientationEvent;if(!D){say('במכשיר הזה אין מצפן. החץ מראה את הכיוון כשהצפון למעלה.');return}
 if(D.requestPermission)D.requestPermission().then(function(r){if(r==='granted')listen();else say('המצפן לא קיבל אישור. אפשר לסגור את הסידור, לפתוח שוב ולאשר.')},function(){say('המצפן לא נפתח. נוגעים שוב בכפתור.')});else listen()};
function draw(){var e=OR.$('.cmw');if(!e)return;stop();turn=0;was=false;e.innerHTML=body();auto()}
OR.act.cmgeo=function(){if(here){here=null;draw();return}say('מחפש את המקום...');navigator.geolocation.getCurrentPosition(function(p){here={lat:p.coords.latitude,lon:p.coords.longitude};draw()},function(){say('לא קיבלנו מיקום. הכיוון נשאר לפי העיר שלך.')},{enableHighAccuracy:true,timeout:12000,maximumAge:60000})};
/* מי שלא צריך אישור, המצפן נדלק אצלו לבד. באייפון חובה לגעת קודם בכפתור */
function auto(){if(window.DeviceOrientationEvent&&OR.$('.cmr')&&matchMedia('(pointer:coarse)').matches)listen(true)}
OR.screen('compass',function(){here=null;return {t:'לאן מתפללים',tab:'siddur',html:ui.top('לאן מתפללים',{sub:'מצפן לירושלים'})+'<div class="cmw">'+body()+'</div>',after:function(){turn=0;was=false;auto()}}});
})();
