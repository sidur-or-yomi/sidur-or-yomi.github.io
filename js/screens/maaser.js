/* מחשבון מעשר כספים: הכנסות, הוצאות של ההכנסה, מעשר או חומש, וכמה כבר ניתן החודש. הכול נשמר רק במכשיר (maaser) */
(function(){
'use strict';
var ui=OR.ui,E=OR.esc,St=OR.store,MON=['ינואר','פברואר','מרץ','אפריל','מאי','יוני','יולי','אוגוסט','ספטמבר','אוקטובר','נובמבר','דצמבר'],cur='';
/* {part:10|5, m:{'2026-12':{inc:[[שם,סכום]],exp:[[שם,סכום]],gave:סכום}}}. הסכומים באגורות, כדי שהחשבון יהיה מדויק */
function now(){return OR.clock().iso.slice(0,7)}
function step(k,n){var y=+k.slice(0,4),m=+k.slice(5)-1+n;y+=Math.floor(m/12);m=(m+12)%12;return y+'-'+('0'+(m+1)).slice(-2)}
function name(k){return MON[+k.slice(5)-1]+' '+k.slice(0,4)}
function all(){var a=St.get('maaser',null)||{};return {part:a.part===5?5:10,m:Object.assign({},a.m)}}
function month(k){var x=all().m[k]||{};return {inc:x.inc&&x.inc.length?x.inc.map(function(r){return r.slice()}):[['',0]],exp:(x.exp||[]).map(function(r){return r.slice()}),gave:x.gave||0,log:(x.log||[]).map(function(r){return r.slice()})}}
function save(k,x){var a=all();a.m[k]=x;St.set('maaser',a)}
function sum(l){return l.reduce(function(s,r){return s+(r[1]||0)},0)}
function calc(x){var i=sum(x.inc),e=sum(x.exp),net=Math.max(0,i-e),due=Math.round(net/all().part);return {inc:i,exp:e,net:net,due:due,gave:x.gave,left:due-x.gave}}
function num(v){var s=String(v||'').replace(/[^\d.]/g,''),p=s.split('.');return Math.min(1e11,Math.round((parseFloat(p[0]+(p.length>1?'.'+p.slice(1).join(''):''))||0)*100))}
function fmt(a){return (a/100).toLocaleString('en-US',{minimumFractionDigits:a%100?2:0,maximumFractionDigits:2})}
function nis(a){return '<bdi class="nis" dir="rtl">'+fmt(a)+' ₪</bdi>'}
function money(id,v,label){return '<span class="mz-m"><input type="text" inputmode="decimal" autocomplete="off" maxlength="13" dir="ltr" data-m="'+id+'" value="'+(v?fmt(v):'')+'" placeholder="0" aria-label="'+E(label)+'"><i>₪</i></span>'}
function line(k,r,i,n){var inc=k==='inc';return '<div class="mz-r"><input type="text" maxlength="40" data-n="'+k+'.'+i+'" value="'+E(r[0])+'" placeholder="'+(inc?i?'עוד הכנסה':'משכורת':'נסיעות, ציוד')+'" aria-label="'+(inc?'שם ההכנסה':'שם ההוצאה')+'">'+money(k+'.'+i,r[1],inc?'סכום ההכנסה בשקלים':'סכום ההוצאה בשקלים')+(n>1||!inc?ui.b('mzdel:'+k+'.'+i,OR.i('close',17),'ib','להוריד את השורה'):'<span class="ib"></span>')+'</div>'}
function out(x){var c=calc(x),p=all().part;
 return '<small>'+(p===5?'חומש להפריש':'מעשר להפריש')+'</small><b>'+nis(c.due)+'</b><p>'+(c.inc?c.exp>c.inc?'ההוצאות גדולות מההכנסה, ולכן אין ממה לחשב.':(p===5?'חמישית':'עשירית')+' מתוך '+nis(c.net)+(c.exp?', אחרי ההוצאות':''):'כותבים למעלה כמה נכנס, והסכום מופיע כאן מיד.')+'</p>'}
function rest(x){var c=calc(x);if(!c.due&&!c.gave)return '';var w=c.due?Math.min(100,100*c.gave/c.due):100;
 return '<div class="mz-bar" aria-hidden="true"><i style="width:'+w.toFixed(1)+'%"></i></div><p class="mz-left">'+(c.left>0?'נשאר לתת <b>'+nis(c.left)+'</b>':c.left===0?'<b>הכול ניתן.</b> תזכו למצוות':'<b>הכול ניתן</b>, ועוד '+nis(-c.left))+'</p>'}
function html(){
 var x=month(cur),p=all().part,pv=all().m[step(cur,-1)],bare=!sum(x.inc)&&!sum(x.exp)&&!x.gave,last=pv&&cur===now()?calc(month(step(cur,-1))):null;
 return '<div class="mz-mo">'+ui.b('mzmo:-1',OR.i('back',18),'ib','החודש הקודם')+'<b>'+name(cur)+'</b>'+(cur<now()?ui.b('mzmo:1',OR.i('next',18),'ib','החודש הבא'):'<span class="ib"></span>')+'</div>'+
  (pv&&bare&&pv.inc&&sum(pv.inc)?'<p class="mz-cp">'+ui.b('mzcopy','להעתיק את ההכנסות וההוצאות של '+name(step(cur,-1)),'chipb')+'</p>':'')+
  '<h2>כמה נכנס החודש?</h2>'+x.inc.map(function(r,i){return line('inc',r,i,x.inc.length)}).join('')+ui.b('mzadd:inc','+ עוד הכנסה','more')+
  '<h2>הוצאות לצורך ההכנסה</h2><p class="sub">מה שהוצאת כדי להרוויח, למשל נסיעות לעבודה או ציוד. לא חובה למלא.</p>'+x.exp.map(function(r,i){return line('exp',r,i,2)}).join('')+ui.b('mzadd:exp','+ '+(x.exp.length?'עוד הוצאה':'להפחית הוצאה'),'more')+
  '<div class="mz-seg">'+ui.seg('mzpart',[['10','מעשר, עשירית'],['5','חומש, חמישית']],String(p))+'</div>'+
  '<div class="mz-out" id="mzo" aria-live="polite">'+out(x)+'</div>'+
  '<div class="mz-g"><label for="mzg"><b>כבר נתתי החודש</b></label>'+money('gave',x.gave,'כבר נתתי החודש, בשקלים').replace('<input ','<input id="mzg" ')+'</div>'+
  '<div class="mz-p">'+ui.b('mzplus','+ נתתי עכשיו עוד','chipb')+'</div><div id="mzr" aria-live="polite">'+rest(x)+'</div>'+(x.log.length?'<h2>מה נתתי החודש</h2><div class="mz-log">'+x.log.map(function(r,i){return '<p><span>'+(+r[0].slice(8))+'.'+(+r[0].slice(5,7))+'</span><b>'+E(r[2]||'צדקה')+'</b>'+nis(r[1])+ui.b('mzlog:'+i,OR.i('close',15),'ib','להסיר את השורה')+'</p>'}).join('')+'</div>':'')+
  (last&&last.left>0?'<p class="mz-last">מ'+name(step(cur,-1))+' נשאר לתת '+nis(last.left)+'. הסכום הזה לא נכלל בחשבון של החודש.</p>':'')+
  OR.keepNote()+(bare?'':ui.b('mzclear','לנקות את החודש','more'))}
function draw(){var e=OR.$('#mz');if(e)e.innerHTML=html()}
function live(){var x=month(cur),o=OR.$('#mzo'),r=OR.$('#mzr');if(o)o.innerHTML=out(x);if(r)r.innerHTML=rest(x)}
function set(id,v){var x=month(cur),a=id.split('.');if(a[0]==='gave')x.gave=v;else if(x[a[0]][+a[1]])x[a[0]][+a[1]][typeof v==='string'?0:1]=v;save(cur,x)}
OR.act.mzadd=function(k){var x=month(cur);x[k].push(['',0]);save(cur,x);draw();var l=document.querySelectorAll('#mz [data-n^="'+k+'"]');if(l.length)l[l.length-1].focus()};
OR.act.mzlog=function(i){var x=month(cur),r=x.log.splice(+i,1)[0];if(!r)return;x.gave=Math.max(0,x.gave-r[1]);save(cur,x);draw()};
OR.act.mzdel=function(v){var a=v.split('.'),x=month(cur);x[a[0]].splice(+a[1],1);save(cur,x);draw()};
OR.act.mzpart=function(v){var a=all();a.part=+v===5?5:10;St.set('maaser',a);draw()};
OR.act.mzmo=function(v){var k=step(cur,+v);if(k>now())return;cur=k;draw()};
OR.act.mzcopy=function(){var p=month(step(cur,-1));save(cur,{inc:p.inc,exp:p.exp,gave:0,log:[]});draw()};
var was=null;
OR.act.mzclear=function(){was=[cur,month(cur)];var a=all();delete a.m[cur];St.set('maaser',a);draw();OR.toast('החודש נוקה',['ביטול','mzundo'])};
OR.act.mzundo=function(){OR.$('#toast').className='';if(was){save(was[0],was[1]);was=null;draw()}};
OR.act.mzplus=function(){OR.sheet('כמה נתתי עכשיו?','<div class="mz-sh">'+money('plus',0,'כמה נתתי עכשיו, בשקלים')+ui.b('mzput','להוסיף','btn')+'</div><input type="text" id="mzto" maxlength="60" autocomplete="off" placeholder="למי? לא חובה" aria-label="למי נתתי" style="width:100%;margin-top:10px"><p class="sub">הסכום מתווסף ל״כבר נתתי החודש״, והפירוט נשמר ברשימה.</p>',{after:function(s){var i=OR.$('input',s);i.focus();i.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();OR.act.mzput()}})}})};
OR.act.mzput=function(){var i=OR.$('#sheet [data-m=plus]'),v=i?num(i.value):0;if(!v){if(i)i.focus();return}var x=month(cur),to=OR.$('#mzto');x.gave+=v;x.log.push([OR.clock().iso,v,to?to.value.trim().slice(0,60):'']);save(cur,x);OR.closeSheet();draw();OR.toast('נוסף. תזכו למצוות')};
OR.screen('maaser',function(){return OR.need('communities').catch(function(){}).then(function(){cur=now();
 return {t:'מחשבון מעשר כספים',tab:'home',html:ui.top('מחשבון מעשר כספים')+OR.trail.html()+'<div class="sec mz" id="mz">'+html()+'</div>'+
  '<div class="sec">'+ui.rows([ui.row({to:'guide/maaser-kesafim',icon:ui.pi('gift',46),t:'מה זה מעשר כספים?',s:'המדריך, עם המקורות'})])+'<p class="mz-note">בשאלות של הלכה למעשה, כמו מה נחשב הכנסה, חובות, ומה מותר לתת מכספי מעשר, שואלים רב.</p></div>',
  after:function(root){var m=OR.$('#mz',root);
   m.addEventListener('input',function(e){var t=e.target;if(t.dataset.m){set(t.dataset.m,num(t.value));live()}else if(t.dataset.n)set(t.dataset.n,t.value)});
   m.addEventListener('focusout',function(e){var t=e.target;if(t.dataset.m){var v=num(t.value);t.value=v?fmt(v):''}});
   m.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.tagName==='INPUT')e.target.blur()})}}})});
})();
