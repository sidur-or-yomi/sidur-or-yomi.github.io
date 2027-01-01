/* נר להילולא: צדיקים שביקשתי לזכור, הילולות הבית, וימי השנה מהעץ שלי.
   במסך היום הם למעלה, עד שלוחצים ״הדלקתי נר״. ההתראה מגיעה בערב שבו היום מתחיל. הכול נשמר במכשיר.
   hil.f = {מזהה:1} מי שביקשתי · hil.lit = {מזהה-תאריך: מתי} מה שכבר הודלק · hil.rem = להזכיר או לא */
(function(){
'use strict';
var ui=OR.ui,St=OR.store,X=OR.hil={},MIN=6e4,esc=OR.esc;
/* מי שמוצע בהגדרות. כל אחד אחר: מהעמוד שלו */
var NAME={meir:'רבי מאיר בעל הנס',rashbi:'רבי שמעון בר יוחאי','ah-babasali':'הבבא סאלי',rambam:'הרמב״ם','ah-ari':'האר״י הקדוש','ah-orhachaim':'אור החיים הקדוש','ah-benish':'הבן איש חי','ah-hida':'החיד״א','ah-maran':'מרן הבית יוסף','ah-abiryakov':'רבי יעקב אבוחצירא','ah-besht':'הבעל שם טוב','ah-nachman':'רבי נחמן מברסלב','ah-pinto':'רבי חיים פינטו','ah-davidumoshe':'רבי דוד ומשה','ah-chafetz':'החפץ חיים','ah-chazonish':'החזון איש','ah-kanievsky':'הרב חיים קניבסקי','ah-chatamsofer':'החת״ם סופר',moshe:'משה רבנו',rachel:'רחל אמנו',david:'דוד המלך'};
X.GREAT=Object.keys(NAME);
function PB(){return OR.sets.people?OR.sets.people.byId:null}
X.name=function(id){var p=(PB()||{})[id]||{};return NAME[id]||p.s||p.n||''};
X.has=function(id){return !!(St.get('hil.f',{})||{})[id]};
X.list=function(){var f=St.get('hil.f',{})||{};return Object.keys(f).filter(function(i){return f[i]})};
/* האם יום ההילולא h חל ביום העברי q. אדר: בשנה פשוטה אדר אחד, ובשנה מעוברת אדר סתם נזכר באדר ב׳. אותו כלל של לוח ההילולות */
X.hits=function(h,q){if(!h||q.day!==h.d)return false;var m=q.monthNum;if(m===12&&q.leap)return h.mn===12&&h.leap===1;if(m===13)return h.mn===13||h.mn===12;if(m===12)return h.mn===12||h.mn===13;return h.mn===m};
/* של מי מציגים: all כל הצדיקים, מכל העדות (כך מתחילים) · home הבית שלי ומי שבחרתי · off בלי */
X.mode=function(){return St.get('hil.off',false)?'off':St.get('hil.only',false)?'home':'all'};
/* מי שיום ההילולא שלו ביום הזה: קודם מי שביקשתי, אחריו הבית שלי, ואחריו שאר צדיקי ישראל. נר להילולא אינו שייך לעדה אחת */
X.today=function(d){
 var pb=PB(),out=[],seen={},mode=X.mode();if(!pb)return out;
 X.list().forEach(function(i){var p=pb[i];if(p&&X.hits(p.h,d)){seen[i]=1;out.push({id:i,mine:1})}});
 if(mode!=='off'&&OR.sets.hilulot&&OR.family){
  var me=OR.me(),f=OR.family(me.father),m=me.mother?OR.family(me.mother):{},rest=[];
  OR.sets.hilulot.on(d).forEach(function(r){var p=pb[r.p];if(!p||seen[r.p])return;var home=(r.c||[]).some(function(c){return f[c]||m[c]});if(home||mode==='all'&&p.lvl>=2){seen[r.p]=1;rest.push({id:r.p,home:home,lvl:p.lvl||1})}});
  rest.sort(function(a,b){return (b.home?8:0)+b.lvl-(a.home?8:0)-a.lvl});out=out.concat(rest)}
 return out};
/* ראש מסך היום: כרטיס אחד ״נרות היום״, וכל שם כפתור לעמוד שלו */
var SHOW=4;
X.rows=function(n,d){
 var pb=PB(),lit=St.get('hil.lit',{})||{},h='';
 if(OR.treeDays)OR.treeDays(d).forEach(function(y){var now=/^היום/.test(y.s),key='yz-'+String(y.to).split('/').pop()+'-'+d.iso;if(now&&lit[key])return;
  h+='<div class="tefr top hilr">'+ui.pi('candle2',44)+ui.a(y.to,'<b>'+esc(y.t)+'</b><small>'+esc(y.s)+'</small>','tt',y.t)+(now?ui.b('hillit:'+key,'הדלקתי נר','btn sm'):'')+'</div>'});
 if(!pb)return h;
 /* בשבת ובחג לא מדליקים: הכרטיס מופיע בלי כפתור. ובערב שבת מקדימים, ומזכירים להדליק לפני כניסת השבת */
 var holy=!!(d.shabbat||d.yomtov),E=OR.engine,tm=!n.after&&!holy?E.day(E.add(d.iso,1),{walled:OR.me().walled}):null;if(tm&&!(tm.shabbat||tm.yomtov))tm=null;
 function block(q,title,note,btn){
  var l=X.today(q).filter(function(x){return !lit[x.id+'-'+q.iso]});if(lit['all-'+q.iso]||!l.length)return '';
  var chip=function(x){return ui.a('person/'+x.id,esc(X.name(x.id)),'hilc'+(x.mine||x.home?' me':''),'ההילולא של '+X.name(x.id))};
  return '<div class="hilk"><div class="hilt">'+ui.pi('candle2',44)+'<span><b>'+title+'</b><small>'+note+'</small></span>'+ui.b('hilpick',OR.i('settings',18),'hils','',' aria-label="של מי להראות נרות"')+'</div>'+
   '<div class="hilcs">'+l.slice(0,SHOW).map(chip).join('')+(l.length>SHOW?'<span class="hilm" hidden>'+l.slice(SHOW).map(chip).join('')+'</span>'+ui.b('hilmore','ועוד '+(l.length-SHOW),'hilc more'):'')+'</div>'+
   (btn?ui.b('hillit:all-'+q.iso,'הדלקתי נר','btn sm'):'')+'</div>'}
 h+=block(d,(n.after?'נרות הלילה':'נרות היום'),'יום ההילולא · '+OR.gem(d.day)+' ב'+esc(d.month),!holy);
 if(tm)h+=block(tm,'נרות ל'+(tm.shabbat?'שבת':'חג'),'מדליקים לפני כניסת '+(tm.shabbat?'השבת':'החג'),true);
 return h};
OR.act.hilmore=function(_v,e){var m=e.parentNode.querySelector('.hilm');if(m){m.hidden=false;e.remove()}};
OR.act.hilpick=function(){
 var m=X.mode(),o=function(v,t,s){return ui.row({act:'hilmode:'+v,icon:ui.pi(v==='off'?'moon':'candle2',40),t:t+(m===v?' ✓':''),s:s})};
 OR.sheet('של מי להראות נרות?',ui.rows([o('all','כל הצדיקים','מכל העדות, לפי יום ההילולא'),o('home','הבית שלי ומי שבחרתי','אפשר להחזיר בהגדרות'),o('off','להפסיק','אפשר להחזיר בהגדרות')]))};
OR.act.hilmode=function(v){if(v==='off')St.set('hil.off',true);else{St.del('hil.off');St.set('hil.only',v==='home')}OR.closeSheet();if(OR.tick)OR.tick();OR.render(true)};
OR.act.hillit=function(v){
 var a=v.split(':'),l=Object.assign({},St.get('hil.lit',{})),ks;l[a[0]]=Date.now();ks=Object.keys(l).sort(function(x,y){return l[y]-l[x]});ks.slice(60).forEach(function(k){delete l[k]});St.set('hil.lit',l);
 if(OR.tick)OR.tick();OR.toast(/^yz-/.test(a[0])?'לעילוי הנשמה.':'זכותם תגן עלינו.')};
/* הכפתור שבעמוד של צדיק */
X.bell=function(id){var on=X.has(id);return '<p class="hilb">'+ui.b('hilf:'+id,OR.i(on?'check':'candle',17)+'<span>'+(on?'מזכירים לי בהילולא':'להזכיר לי בהילולא')+'</span>','btn lite sm'+(on?' on':''),'',' aria-pressed="'+on+'"')+'</p>'};
OR.act.hilf=function(id,el){
 if(!/^[\w-]{1,40}$/.test(id))return;var f=Object.assign({},St.get('hil.f',{})),on=!f[id];if(on)f[id]=1;else delete f[id];St.set('hil.f',f);
 var b=el&&el.closest&&el.closest('.hilb');if(b)b.outerHTML=X.bell(id);else if(el&&el.classList){el.classList.toggle('on',on);el.setAttribute('aria-pressed',on)}
 OR.toast(on?'נזכיר בערב ההילולא, להדליק נר':'ההזכרה הוסרה');var T=OR.tefillin;if(T){if(on&&T.allow)T.allow();else T.arm()}};
/* ---------- התראות: חודש קדימה. בערב שבו היום מתחיל, ובערב שבת לפני הדלקת הנרות ---------- */
var asked=0;
X.items=function(){
 var out=[],E=OR.engine,me=OR.me(),now=Date.now(),ids=X.list(),pb=PB();if(!me.done||!St.get('hil.rem',true))return out;
 if(ids.length&&!pb){ids=[];if(!asked){asked=1;OR.need('people').then(function(){if(OR.tefillin)OR.tefillin.arm()}).catch(function(){})}}
 if(!ids.length&&!(OR.treeNames&&OR.treeNames().length))return out;
 var iso=OR.clock().iso,i;
 for(i=0;i<=30;i++){
  var day=E.add(iso,i),q=E.day(day,{walled:me.walled}),l=[];
  ids.forEach(function(id){var p=pb[id];if(p&&X.hits(p.h,q))l.push({t:'הילולת '+X.name(id),to:'person/'+id})});
  (OR.treeOn?OR.treeOn(q):[]).forEach(function(x){l.push({t:'יום השנה של '+x.n,to:'tree/day/'+x.id})});
  if(!l.length)continue;
  var eve=E.add(day,-1),z=E.times(eve,me),holy=E._.holy(day),eveHoly=E._.holy(eve),at,body='הערב מדליקים נר.';
  if(holy&&eveHoly)continue;
  if(holy){at=E._.stamp(eve,Math.floor(z.candles)-75);body='מדליקים נר לפני כניסת '+(q.weekday===6?'השבת':'החג')+'.'}
  else at=E._.stamp(eve,eveHoly?Math.ceil(z.exit)+5:Math.ceil(z.tzet)+10);
  if(at>now)out.push({id:'ner-'+day,at:at,until:at+5*60*MIN,title:l.map(function(x){return x.t}).join(' · '),body:body,path:l[0].to})}
 return out};
OR.reminders=(OR.reminders||[]).concat([X.items]);
/* החלק של ההגדרות, בתוך ״התזכורת הקבועה״ */
X.settings=function(sw){
 return '<h3>נר ביום הילולא</h3>'+sw('hil','להזכיר להדליק נר','בערב ההילולא, וביום השנה מהעץ שלי',St.get('hil.rem',true))+
  '<p style="margin:12px 0 8px;color:var(--ink2)">של מי להזכיר?</p><div class="chips">'+X.GREAT.map(function(id){return ui.chip({act:'hilf:'+id,t:NAME[id],on:X.has(id)})}).join('')+'</div>'+
  '<p class="sub" style="margin-top:12px;color:var(--ink2)">צדיק אחר: נכנסים לעמוד שלו ב״דור דור״, ונוגעים ב״להזכיר לי בהילולא״.</p>'};
})();
