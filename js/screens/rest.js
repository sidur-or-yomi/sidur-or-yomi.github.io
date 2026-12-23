/* מסך שבת: הסידור נח בשבת ובחג. מי שרוצה משאיר את המסך דולק עם "שבת שלום" ושעת צאת השבת.
   מפעילים מראש, לפני כניסת השבת, והמסך נשאר כמו שהוא בלי שנוגעים בו. */
(function(){
'use strict';
var ui=OR.ui,E=OR.esc,A=OR.art,St=OR.store,timer=null;
function left(ms){var m=Math.max(0,Math.round(ms/60000)),h=Math.floor(m/60);m=m%60;return h?(h===1?'שעה':h===2?'שעתיים':h+' שעות')+(m?' ו־'+m+' דקות':''):(m<=1?'דקה':m+' דקות')}
function body(){
 var n=OR.clock(),me=OR.me(),r=OR.engine.rest(me,n.iso),c=OR.sets.communities?OR.community(me.father):null,
  sh=OR.engine.day(n.focusIso).weekday===6||OR.engine.day(n.iso).weekday===5,keep=St.get('rest.keep',false),count=keep&&St.get('rest.count',false),
  hello=sh?(c&&c.hello&&c.hello.shabbat||'שבת שלום'):(c&&c.hello&&c.hello.hag||'חג שמח'),out=OR.engine.clock(r.to.t,'exit'),
  dd=Math.round((Date.parse(r.to.iso)-Date.parse(n.iso))/864e5),ms=((dd*1440+r.to.t)-n.min)*60000;
 return '<h1>'+E(OR.withName?OR.withName(hello):hello)+'</h1>'+
  '<p class="rsout">צאת '+(sh?'השבת':'החג')+' ב־'+E(out)+'</p>'+
  (count&&ms>0?'<p class="rsleft">עוד '+E(left(ms))+'</p>':'')+
  (keep?'':'<p>הסידור נח עד צאת '+(sh?'השבת':'החג')+'. מתפללים היום מסידור מודפס.</p>')
}
OR.screen('rest',function(){
 var keep=St.get('rest.keep',false);
 return {t:'שבת שלום',bare:true,trail:false,
  html:'<div class="rest'+(keep?' keep':'')+'">'+A.pic('shabbat',{eager:1})+'<div class="rs"><div id="rsb">'+body()+'</div>'+(keep?'':ui.b('notrest','במקום שלי כבר לא שבת או חג',''))+'</div></div>',
  after:function(){
   clearInterval(timer);
   if(!keep){OR.awake&&OR.awake(false);return}
   OR.awake&&OR.awake(true);
   /* פעם בדקה: מעדכנים את הזמן שנשאר ומזיזים מעט את הכיתוב, כדי שלא ייצרב במסך */
   var k=0;timer=setInterval(function(){var b=OR.$('#rsb');if(!b||OR.cur().path!=='rest'){clearInterval(timer);OR.awake&&OR.awake(false);return}
    if(!OR.isResting()){clearInterval(timer);OR.awake&&OR.awake(false);OR.go('home');return}
    b.innerHTML=body();k=(k+1)%6;b.style.transform='translateY('+(-k*14)+'px)'},60000)
  }}
});
/* שורה להגדרות ולמסך היום של ערב שבת */
OR.restRow=function(){var keep=St.get('rest.keep',false),count=St.get('rest.count',false);
 return ui.row({act:'restkeep',icon:ui.pi('candles',40),t:'מסך שבת',s:keep?(count?'דולק כל השבת, עם הזמן שנשאר עד צאת השבת':'דולק כל השבת, עם שעת צאת השבת'):'כבוי. הסידור נח, והמסך נכבה כרגיל',end:'<b class="bf">'+(keep?'פועל':'כבוי')+'</b>'})};
OR.act.restkeep=function(){var keep=St.get('rest.keep',false),count=St.get('rest.count',false);
 OR.sheet('מסך שבת','<p style="color:var(--ink2);margin-bottom:10px">למי שרוצה: המסך נשאר דולק כל השבת ומראה ״שבת שלום״ ואת שעת צאת השבת במקום שלך. משאירים את הסידור פתוח לפני כניסת השבת, ולא נוגעים בו עד צאתה.</p>'+
  ui.rows([ui.row({act:'restset:off',t:'כבוי',s:'המסך נכבה כרגיל',end:!keep?OR.i('check',20):''}),
   ui.row({act:'restset:time',t:'שבת שלום ושעת צאת השבת',s:'בלי שום דבר שמתחלף',end:keep&&!count?OR.i('check',20):''}),
   ui.row({act:'restset:count',t:'גם כמה זמן נשאר',s:'מתעדכן פעם בדקה',end:keep&&count?OR.i('check',20):''})])+
  '<p class="sub" style="margin-top:12px;font-size:14px;color:var(--ink2)">מסך דולק בשבת הוא שאלה הלכתית. מי שמסתפק שואל רב. כדאי לחבר את המכשיר לחשמל.</p>')};
OR.act.restset=function(v){St.set('rest.keep',v!=='off');St.set('rest.count',v==='count');OR.closeSheet&&OR.closeSheet();OR.toast(v==='off'?'מסך שבת כבוי':'מסך שבת יפעל בשבת הקרובה, אם הסידור יישאר פתוח');if(OR.tick)OR.tick();if(OR.cur().path==='settings')OR.render()};
})();
