/* התזכורת הקבועה: מה עכשיו, וכמה זמן נשאר. שרשרת של יום חול: תפילין, אחריה מנחה, אחריה ערבית.
   כל שלב נסגר כשמסמנים אותו או כשהזמן שלו עבר. בשבת ובחג אין שום שלב.
   הסימונים הם הסימונים של OR.did (tefillin, mincha, arvit), אותם סימונים של ״הדרך של היום״.
   T.day יום אחד · T.what מה מוצג ברגע נתון · T.card הכרטיס במסך היום · T.plan התוכנית לטלפון (OR.native.notify.pin) */
(function(){
'use strict';
var ui=OR.ui,St=OR.store,E=OR.engine,T=OR.tefillin={},MIN=6e4,DOM=typeof document!=='undefined';
var NAME={tefillin:'תפילין',mincha:'מנחה',arvit:'ערבית'},TITLE={tefillin:'הנחת תפילין',mincha:'מנחה',arvit:'ערבית'},DONE={tefillin:'הנחתי',mincha:'התפללתי',arvit:'התפללתי'};
var LD={120:'שעתיים',60:'שעה',30:'חצי שעה',15:'רבע שעה'},ID=/^(tefillin|mincha|arvit):(\d{4}-\d\d-\d\d)$/;
/* שורה אחת ליום בהתראה הקבועה. הפסוקים הועתקו מהתהילים שבסידור (tests/native/remind.test.cjs בודק מילה במילה) */
var LINES=[
 'שִׁוִּיתִי ה׳ לְנֶגְדִּי תָמִיד · תהילים ט״ז, ח׳',
 'עֶרֶב וָבֹקֶר וְצׇהֳרַיִם אָשִׂיחָה וְאֶהֱמֶה וַיִּשְׁמַע קוֹלִי · תהילים נ״ה, י״ח',
 'תִּכּוֹן תְּפִלָּתִי קְטֹרֶת לְפָנֶיךָ מַשְׂאַת כַּפַּי מִנְחַת־עָרֶב · תהילים קמ״א, ב׳',
 'קָרוֹב ה׳ לְכׇל־קֹרְאָיו לְכֹל אֲשֶׁר יִקְרָאֻהוּ בֶאֱמֶת · תהילים קמ״ה, י״ח',
 'טוֹב לְהֹדוֹת לַה׳ וּלְזַמֵּר לְשִׁמְךָ עֶלְיוֹן · תהילים צ״ב, ב׳',
 'לְהַגִּיד בַּבֹּקֶר חַסְדֶּךָ וֶאֱמוּנָתְךָ בַּלֵּילוֹת · תהילים צ״ב, ג׳',
 'זֶה־הַיּוֹם עָשָׂה ה׳ נָגִילָה וְנִשְׂמְחָה בוֹ · תהילים קי״ח, כ״ד',
 'עִבְדוּ אֶת־ה׳ בְּשִׂמְחָה בֹּאוּ לְפָנָיו בִּרְנָנָה · תהילים ק׳, ב׳',
 'אֶשָּׂא עֵינַי אֶל־הֶהָרִים מֵאַיִן יָבֹא עֶזְרִי · תהילים קכ״א, א׳',
 'הַזֹּרְעִים בְּדִמְעָה בְּרִנָּה יִקְצֹרוּ · תהילים קכ״ו, ה׳',
 'קַוֵּה אֶל־ה׳ חֲזַק וְיַאֲמֵץ לִבֶּךָ וְקַוֵּה אֶל־ה׳ · תהילים כ״ז, י״ד',
 'סוּר מֵרָע וַעֲשֵׂה־טוֹב בַּקֵּשׁ שָׁלוֹם וְרׇדְפֵהוּ · תהילים ל״ד, ט״ו',
 'בְּטַח בַּה׳ וַעֲשֵׂה־טוֹב שְׁכׇן־אֶרֶץ וּרְעֵה אֱמוּנָה · תהילים ל״ז, ג׳',
 'נֵר־לְרַגְלִי דְבָרֶךָ וְאוֹר לִנְתִיבָתִי · תהילים קי״ט, ק״ה',
 'מִמִּזְרַח־שֶׁמֶשׁ עַד־מְבוֹאוֹ מְהֻלָּל שֵׁם ה׳ · תהילים קי״ג, ג׳',
 'ה׳ בֹּקֶר תִּשְׁמַע קוֹלִי בֹּקֶר אֶעֱרׇךְ־לְךָ וַאֲצַפֶּה · תהילים ה׳, ד׳',
 'לִמְנוֹת יָמֵינוּ כֵּן הוֹדַע וְנָבִא לְבַב חׇכְמָה · תהילים צ׳, י״ב',
 'ה׳ רֹעִי לֹא אֶחְסָר · תהילים כ״ג, א׳',
 'מָה־רַבּוּ מַעֲשֶׂיךָ ה׳ כֻּלָּם בְּחׇכְמָה עָשִׂיתָ · תהילים ק״ד, כ״ד',
 'מִמַּעֲמַקִּים קְרָאתִיךָ ה׳ · תהילים ק״ל, א׳',
 'הוֹרֵנִי ה׳ דַּרְכֶּךָ אֲהַלֵּךְ בַּאֲמִתֶּךָ · תהילים פ״ו, י״א'];
T.LINES=LINES;

/* ---------- ההגדרות ---------- */
/* נשים: אין שלב תפילין, והשרשרת כבויה עד שמדליקים אותה */
function opt(me){
 me=me||OR.me();var f=me.g==='f',at=+St.get('tef.at',480);
 return {on:!!me.done&&!!St.get('rem.on',!f),tef:!f&&!St.get('tef.off',false),mincha:!!St.get('rem.mincha',true),arvit:!!St.get('rem.arvit',true),
  at:at>=240&&at<=960?at:480,end:St.get('tef.end','shkia')==='tzet'?'tzet':'shkia',lead:LD[St.get('tef.lead',60)]?+St.get('tef.lead',60):60,pin:!!St.get('rem.pin',true)}
}
T.opt=opt;
T.hour=function(v){var m=/^\s*(\d{1,2})\s*(?:[:.\s]\s*(\d{1,2}))?\s*$/.exec(v||'')||/^\s*(\d{1,2})(\d\d)\s*$/.exec(v||'');if(!m)return null;var h=+m[1],n=+(m[2]||0);return h>23||n>59?null:h*60+n};
T.now=function(){return OR.testNow?+new Date(OR.testNow):Date.now()};
function hm(ms){var m=Math.floor(E._.local(ms).min);return ('0'+Math.floor(m/60)).slice(-2)+':'+('0'+m%60).slice(-2)}
/* הסימון של שלב, כחותמת זמן. מה שסומן בכרטיס של מסך היום שמור בדקות, וערבית שסומנה שם שמורה ביום שבו הלילה התחיל */
function mark(id){var p=ID.exec(id);if(!p)return 0;var v=+(St.get('did.'+p[2],{})||{})[p[1]]||0,y;
 if(p[1]!=='arvit')return v&&v<1e6?E._.stamp(p[2],v)||1:v;
 if(v>=1e6)return v;
 y=E.add(p[2],-1);v=+(St.get('did.'+y,{})||{}).arvit||0;return v&&v<1e6?E._.stamp(y,v)||1:0}
function setMark(id,v){var p=ID.exec(id);if(!p)return;var k='did.'+p[2],d=Object.assign({},St.get(k,{}));if(v)d[p[1]]=v;else delete d[p[1]];St.set(k,d)}

/* ---------- יום אחד ----------
   כל הזמנים באלפיות שנייה. התחלות מעוגלות למעלה וסופים למטה, כמו בלוח הזמנים.
   שלב: early ממתי הוא במסך היום (עלות השחר) · from ממתי הוא בהתראה (שעת הבוקר שנבחרה) · start ממתי הזמן עצמו · until סוף הזמן.
   התאריך שבמזהה הוא היום העברי של הסימון: ערבית של הערב שייכת כבר למחר, כמו ב־OR.did */
var memo={},kept=0;
T.day=function(iso,me,o){
 /* אותו יום נשאל כל שנייה, ולכן החישוב נשמר. מי שמקבל אותו מקבל עותק, כי הסימונים נכתבים עליו */
 var key=JSON.stringify([iso,me.city,me.lead,me.father,me.name,o,!!(OR.sets&&OR.sets.communities)]),d=memo[key];
 if(!d){if(++kept>60){memo={};kept=1}d=memo[key]=build(iso,me,o)}
 return {iso:d.iso,holy:d.holy,eve:d.eve,stages:d.stages.map(function(s){return Object.assign({},s)}),end:d.end&&Object.assign({},d.end)}
};
function build(iso,me,o){
 var z=E.times(iso,me),d=E.day(iso),next=E.add(iso,1),holy=E._.holy(iso),eve=!holy&&E._.holy(next),S=[];
 var at=function(t){return E._.stamp(iso,t)},up=Math.ceil,dn=Math.floor;
 var dawn=at(up(z.alot)),morning=at(o.at),stop=eve?at(dn(z.candles)):0,rest=d.weekday===5?'כניסת השבת':'כניסת החג';
 function add(k,did,early,from,start,until,name){
  if(stop&&until>stop){until=stop;name=rest}
  from=Math.min(from,Math.max(start,until-60*MIN));          /* שעה מאוחרת ביום קצר או בערב שבת: לכל המאוחר שעה לפני הסוף */
  if(!(start<until&&from<until))return;
  S.push({k:k,id:k+':'+did,iso:iso,early:Math.min(early,from),from:from,from0:from,start:start,until:until,endName:name,
   title:TITLE[k],soon:NAME[k]+' מ־'+hm(start),body:'עד '+name+', '+hm(until),done:DONE[k],marked:0})
 }
 if(!holy){
  if(o.tef&&!d.chol){
   var a=at(up(d.tisha?z.minchaGedola:z.misheyakir));
   add('tefillin',iso,dawn,Math.max(morning,a),a,at(dn(o.end==='tzet'?z.tzet:z.shkia)),o.end==='tzet'?'צאת הכוכבים':'השקיעה');
   if(S[0]){S[0].shma=at(dn(z.shmaGRA));S[0].clears=['tefillin-'+iso,'tefillin-am-'+iso]}
  }
  if(o.mincha)add('mincha',iso,dawn,morning,at(up(z.minchaGedola)),at(dn(z.shkia)),'השקיעה');
  if(o.arvit&&!eve)add('arvit',next,dawn,morning,at(up(z.tzet)),at(dn(z.chatzotLayla)),'חצות הלילה');
 }else if(o.arvit&&!E._.holy(next)){
  var out=at(up(z.exit));                                   /* מוצאי שבת וחג: ערבית מצאת השבת */
  add('arvit',next,out,out,out,at(dn(z.chatzotLayla)),'חצות הלילה')
 }
 /* שורת סיום שקטה אחרי השלב האחרון: בלילה אחרי ערבית, ובערב שבת אחרי מנחה */
 var last=S[S.length-1],c=OR.community&&OR.sets&&OR.sets.communities?OR.community(me.father):null,h=c&&c.hello||{},end=null;
 if(last&&last.k==='arvit')end={title:holy&&d.weekday===6?h.motzash||'שבוע טוב':'לילה טוב',body:''};
 else if(last&&last.k==='mincha'&&eve)end={title:d.weekday===5?h.shabbat||'שבת שלום':h.hag||'חג שמח',body:''};
 if(end)end.title=OR.withName?OR.withName(end.title):end.title;
 return {iso:iso,holy:holy,eve:eve,stages:S,end:end}
}
/* כמה ימים רצופים, עם הסימונים ועם ״תזכירו לי לפני השקיעה״ של היום */
T.days=function(me,o,iso,back,count){
 var out=[],i,d,wait=St.get('tef.wait','');
 for(i=-back;i<count;i++){d=T.day(E.add(iso,i),me,o);if(d.stages.length)out.push(d)}
 out.forEach(function(d,j){
  d.stages.forEach(function(s){s.marked=mark(s.id);if(s.k==='tefillin'&&wait===d.iso)s.from=s.early=Math.max(s.from,s.until-o.lead*MIN)});
  var nx=out[j+1],f=nx&&!nx.holy&&nx.iso===E.add(d.iso,1)&&nx.stages[0];
  if(d.end&&f&&!d.eve)d.end.body='מחר: '+NAME[f.k]+' מ־'+hm(Math.max(f.from0,f.start))
 });
 return out
};

/* ---------- מה מוצג ברגע נתון ----------
   השלב הראשון שעוד לא נסגר, אם כבר הגיע הזמן להציג אותו. לפני start הוא ״בקרוב״ והשעון יורד עד ההתחלה, אחר כך עד הסוף.
   o.early: לפי מסך היום (מעלות השחר). o.keep: כמה זמן נשארת שורת הסיום אחרי הסימון האחרון. בלי keep היא נשארת עד השלב הבא.
   אותם כללים בדיוק כתובים ב־Stages.java, והבדיקות משוות ביניהם */
T.what=function(days,now,o){
 o=o||{};var all=[],i,prev=null,cur;
 if((o.quiet||[]).some(function(q){return now>=q[0]&&now<q[1]}))return null;
 days.forEach(function(d){d.stages.forEach(function(s,j){all.push({s:s,d:d,last:j===d.stages.length-1})})});
 for(i=0;i<all.length;i++){if(!all[i].s.marked&&now<all[i].s.until)break;prev=all[i]}
 cur=all[i];
 if(cur&&now>=(o.early?cur.s.early:cur.s.from)){var soon=now<cur.s.start;return {s:cur.s,d:cur.d,phase:soon?'soon':'open',to:soon?cur.s.start:cur.s.until}}
 if(prev&&prev.last&&prev.s.marked&&prev.d.end&&(o.keep==null||now<prev.s.marked+o.keep))return {end:prev.d.end,d:prev.d,to:o.keep==null?0:prev.s.marked+o.keep};
 return null
};

/* ---------- הכרטיס במסך היום ---------- */
T.state=function(){
 var me=OR.me(),o=opt(me);if(!o.on)return null;
 var n=OR.clock();if(n.resting)return null;
 var now=T.now(),w=T.what(T.days(me,o,n.iso,1,2),now,{early:true});if(!w)return null;
 if(w.end)return {k:'end',cls:'end',key:'end'+w.d.iso,icon:'moon',title:w.end.title,small:w.end.body,more:''};
 var s=w.s,soon=w.phase==='soon',last=!soon&&s.k==='tefillin'&&s.until-now<=o.lead*MIN,shma=s.k==='tefillin'&&s.shma>now;
 return {k:s.k,id:s.id,cls:soon?'soon':last?'last':'open',key:s.id+w.phase+(last?'L':'')+(shma?'S':''),icon:s.k,left:Math.max(0,Math.round((w.to-now)/1000)),
  title:soon?s.soon:last?'תפילין, לפני '+s.endName:s.title,small:s.body,more:shma?'סוף זמן קריאת שמע '+hm(s.shma):'',soon:soon,last:last,s:s,lead:o.lead}
};
T.fmt=function(s){var h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60,p=function(v){return ('0'+v).slice(-2)};return (h?h+':':'')+p(m)+':'+p(x)};
T.card=function(){
 var s=T.state();if(!s)return '<div id="tefc"></div>';
 var e=OR.esc,gear=ui.b('remset',OR.i('settings',19),'tg','הגדרות התזכורת'),btn='';
 if(s.k==='tefillin'&&!s.soon)btn=ui.b('remdone:'+s.id,'הנחתי','btn sm')+(s.last?'':ui.b('tefwait','תזכירו לי לפני '+e(s.s.endName),'btn lite sm'));
 else if(s.id&&!s.soon)btn=ui.b('remdone:'+s.id,'התפללתי','btn sm');
 return '<div id="tefc"><section class="tef '+s.k+' '+s.cls+(btn?'':' nob')+'" aria-label="התזכורת הקבועה">'+ui.pi(s.icon,62)+
  '<div class="tx"><b>'+e(s.title)+'</b>'+(s.left!=null&&T.cdOn()?'<span class="cd2" data-tef role="timer" aria-live="off">'+T.fmt(s.left)+'</span>':'')+
  (s.small?'<small>'+e(s.small)+'</small>':'')+(s.more?'<small class="q2">'+e(s.more)+'</small>':'')+'</div>'+
  (btn?'<div class="tb">'+btn+gear+'</div>':gear)+'</section></div>'
};
/* פס דק מעל התפריט בשאר המסכים, רק כשהזמן של התפילין עומד להיגמר. במסכי קריאה הוא לא מופיע */
function strip(s){
 var nav=OR.$('#nav'),e=OR.$('#tefs'),p=OR.cur().path||'',show=s&&s.last&&!/^(home|pray|book|story|q|guide|psalms\/|group|welcome|rest)/.test(p)&&!document.body.classList.contains('bare');
 if(!show){if(e)e.remove();return}
 if(!e){e=document.createElement('a');e.id='tefs';e.href='#home';nav.insertBefore(e,nav.firstChild)}
 e.innerHTML=ui.pi('tefillin',24)+'<span>תפילין, עד '+OR.esc(s.s.endName)+'</span>'+(T.cdOn()?'<b data-tef>'+T.fmt(s.left)+'</b>':'')
}
var last=null,sig0='';
/* כל מה שהטלפון צריך לדעת: היום, ההגדרות והסימונים. כשמשהו מזה משתנה, התוכנית נשלחת אליו מחדש */
function sig(){
 var iso=OR.clock().iso,a=[iso,JSON.stringify(opt()),St.get('tef.wait',''),St.get('tef.morn',true)];
 [-1,0,1].forEach(function(i){var d=St.get('did.'+E.add(iso,i),{})||{};a.push([d.tefillin||0,d.mincha||0,d.arvit||0].join())});
 return a.join('|')
}
/* פעם בשנייה. כשהמצב מתחלף (שלב אחר, ״בקרוב״ שנפתח, שורת שמע שעברה): אם יש בעמוד #tefc הוא מוחלף ב־T.card(),
   ואם אין, ומסך היום פתוח, נקרא OR.tick() כדי שמי שמציג את T.state() בכרטיס משלו יצייר מחדש. בשאר השניות רק [data-tef] מתעדכן */
T.tick=function(){
 var s=T.state(),k=s?s.key:'',c=OR.$('#tefc');
 if(k!==last){var first=last===null;last=k;if(c)c.outerHTML=T.card();else if(!first&&OR.cur().path==='home'&&OR.tick)OR.tick();
  if(s&&s.last&&navigator.vibrate&&navigator.userActivation&&navigator.userActivation.hasBeenActive)try{navigator.vibrate(200)}catch(e){}}
 if(s&&s.left!=null)[].forEach.call(document.querySelectorAll('[data-tef]'),function(x){x.textContent=T.fmt(s.left)});
 strip(s);
 var g=sig();if(g!==sig0){sig0=g;T.arm()}
};
function redraw(){last=null;T.tick();if(OR.cur().path==='home'&&OR.tick)OR.tick()}

/* ---------- סימונים ---------- */
var AMEN={plain:'ישר כוח. שהתפילה תתקבל ברחמים.',short:'ישר כוח.',warm:'תזכו למצוות. שה׳ יקבל את תפילתנו ברחמים וברצון.',hasid:'א ישר כח. שתעלה התפילה לרצון.'};
OR.act.remdone=function(id){
 var p=ID.exec(id);if(!p)return;setMark(id,T.now());redraw();
 OR.toast(p[1]==='tefillin'?OR.withName(OR.say({plain:'יישר כוח',short:'יישר כוח',warm:'תזכה למצוות',hasid:'א ישר כח'})):OR.say(AMEN),['ביטול','remundo:'+id]);
 allow()
};
/* התפילין של היום, אם הן עוד מחכות */
T.today=function(){var me=OR.me(),o=opt(me);if(!o.on||!o.tef)return null;var iso=OR.clock().iso,d=T.days(me,o,iso,0,1)[0],s=d&&d.iso===iso&&d.stages.filter(function(x){return x.k==='tefillin'})[0];return s&&!s.marked&&T.now()<s.until?s:null};
/* מי שסימן שחרית נשאל פעם אחת אם הניח תפילין. ״כן״ סוגר את התזכורת של היום */
OR.askTef=function(){var s=T.today();if(!s||!DOM)return false;
 OR.sheet('עם תפילין?','<p style="margin:0 0 16px;font-size:18px">הנחת היום תפילין?</p><div class="chips">'+ui.b('tefyes:'+s.id,'כן, הנחתי','btn')+ui.b('sheet:x','עוד לא','btn lite')+'</div><p class="sub" style="margin-top:14px;color:var(--ink2)">״כן״ מוריד את התזכורת של התפילין להיום.</p>');return true};
OR.act.tefyes=function(id){OR.closeSheet();OR.act.remdone(id)};
OR.act.remundo=function(id){if(!ID.test(id))return;setMark(id,0);OR.$('#toast').className='';redraw()};
OR.act.tefdone=function(){var s=T.state();if(s&&s.k==='tefillin')OR.act.remdone(s.id)};
OR.act.tefwait=function(){
 var s=T.state();if(!s||s.k!=='tefillin')return;St.set('tef.wait',s.s.iso);if(OR.$('#sheet').open)OR.closeSheet();redraw();
 OR.toast('התזכורת תחזור כאן ב־'+hm(s.s.until-s.lead*MIN),['לשנות','teflead']);allow()
};
OR.act.teflead=function(v){
 if(v){St.set('tef.lead',+v);redraw();OR.closeSheet();OR.toast('נזכיר '+LD[v]+' לפני הסוף');return}
 OR.$('#toast').className='';
 OR.sheet('כמה זמן לפני הסוף?','<div class="chips">'+[120,60,30,15].map(function(x){return ui.chip({act:'teflead:'+x,t:LD[x],on:opt().lead===x})}).join('')+'</div><p class="sub" style="margin-top:14px;color:var(--ink2)">'+
  (OR.native&&(OR.native.kind||OR.native.notify.web())?'הטלפון ישלח התראה גם כשהסידור סגור.':OR.config&&OR.config.api&&OR.canInstall&&OR.canInstall()?'התראה כשהסידור סגור: קודם מורידים את הסידור למסך הבית.':'כאן התזכורת מופיעה כשהסידור פתוח. התראה כשהסידור סגור תגיע בקרוב.')+'</p>')
};

/* ---------- ההגדרות של התזכורת, מגלגל השיניים שבכרטיס ---------- */
/* אותו לוח משמש בגלגל השיניים (גיליון) ובדף ההגדרות (בתוך הדף) */
function panel(host,into){
 var N=OR.native,kind=K(),perm='',hour='';
 function sw(k,t,s,v){return '<label class="sw"><span><b style="font-weight:650">'+t+'</b>'+(s?'<br><small>'+s+'</small>':'')+'</span><input type="checkbox" data-rem="'+k+'"'+(v?' checked':'')+'></label>'}
 function body(){
  var me=OR.me(),o=opt(me),f=me.g==='f',t=('0'+Math.floor(o.at/60)).slice(-2)+':'+('0'+o.at%60).slice(-2),h='<div class="rdset">';
  var ts=T.state();if(ts&&ts.k==='tefillin'&&!ts.last&&ts.s)h+='<p style="margin:0 0 12px">'+ui.b('tefwait','להסתיר עכשיו, ולהזכיר לי לפני '+ts.s.endName,'btn lite sm')+'</p>';
  h+=sw('on','להציג את התזכורת','במסך היום: מה עכשיו, וכמה זמן נשאר',o.on);
  if(!o.on)return h+(OR.hil?OR.hil.settings(sw):'')+'</div>';
  h+=sw('cd','לראות את השעון היורד','כמה זמן נשאר, בדקות ובשניות',T.cdOn());
  h+='<h3>מה להזכיר</h3>'+(f?'':sw('tef','תפילין','',o.tef))+sw('mincha','מנחה','',o.mincha)+sw('arvit','ערבית','',o.arvit);
  h+='<h3>מאיזו שעה להזכיר?</h3><div class="rhour"><input type="text" inputmode="numeric" maxlength="5" autocomplete="off" enterkeyhint="done" value="'+t+'" aria-label="מאיזו שעה להזכיר"><button type="button" class="btn sm" data-do="remhour">לשמור</button></div><p class="rhs" role="status">'+(hour||'אפשר להקליד, למשל 8:30')+'</p>';
  if(o.tef)h+='<h3>השעון של התפילין יורד עד</h3>'+ui.seg('remend',[['shkia','השקיעה'],['tzet','צאת הכוכבים']],o.end)+
   '<h3>התזכורת שלפני סוף הזמן מגיעה</h3><div class="chips">'+[120,60,30,15].map(function(x){return ui.chip({act:'remlead:'+x,t:LD[x]+' לפני',on:o.lead===x})}).join('')+'</div>';
  if(kind){
   h+='<h3>בטלפון</h3>'+(kind==='ios'||kind==='web'?sw('pin','התראה בתחילת כל שלב','בתחילת כל שלב מגיעה התראה, עם שעת הסיום. גם כשהסידור סגור.',o.pin)
    :sw('pin','להשאיר התראה קבועה למעלה','עם שעון שיורד, גם כשהסידור סגור. בלי צליל.',o.pin));
   if(o.pin&&perm&&perm!=='on')h+='<p style="margin:10px 0;color:var(--ink2)">ההתראות של הסידור כבויות בטלפון.</p>'+ui.b('remask','לאשר התראות','btn sm')
  }
  if(OR.hil)h+=OR.hil.settings(sw);
  return h+'</div>'
 }
 function re(){var b=into();if(b)b.innerHTML=body();redraw()}
 function bind(){
  host.onchange=function(ev){
   var k=ev.target.dataset.rem,v=ev.target.checked;if(!k)return;
   if(k==='cd')St.set('cd.off',!v);else if(k==='on')St.set('rem.on',v);else if(k==='tef')St.set('tef.off',!v);else if(k==='mincha'||k==='arvit'||k==='pin')St.set('rem.'+k,v);else if(k==='hil'){St.set('hil.rem',v);T.arm()}
   if(k==='pin'&&v)allow();
   re()
  };
  host.onkeydown=function(ev){if(ev.key==='Enter'&&ev.target.closest('.rhour')){ev.preventDefault();OR.act.remhour()}};
  if(kind)N.notify.state().then(function(s){perm=s;re()})
 }
 /* השעה נשמרת רק בלחיצה על ״לשמור״ או באנטר. 8, 830, 8:30 ו־08.30 הם אותו דבר */
 OR.act.remhour=function(){
  var i=host.querySelector('.rhour input'),m=T.hour(i&&i.value);
  if(m==null)hour='לא הבנתי את השעה. למשל 8:30';
  else if(m<240||m>960)hour='אפשר מ־4:00 בבוקר עד 16:00';
  else{St.set('tef.at',m);hour='נשמר. נזכיר מ־'+Math.floor(m/60)+':'+('0'+m%60).slice(-2);if(i)i.blur();re();T.arm();return}
  var p=host.querySelector('.rhs');if(p)p.textContent=hour
 };
 OR.act.remend=function(v){St.set('tef.end',v==='tzet'?'tzet':'shkia');re()};
 OR.act.remlead=function(v){if(LD[v])St.set('tef.lead',+v);re()};
 OR.act.remask=function(){N.notify.ask().then(function(s){perm=s;re();T.arm()})};
 return {body:body,bind:bind}
}
OR.act.remset=function(){
 var sh=OR.$('#sheet'),p=panel(sh,function(){return OR.$('#sheet .sb')});
 OR.$('#toast').className='';
 OR.sheet('התזכורת הקבועה',p.body(),{after:p.bind,close:function(){sh.onchange=null;sh.onkeydown=null;redraw()}})
};
T.mount=function(el){var p=panel(el,function(){return el});el.innerHTML=p.body();p.bind()};
T.cdOn=function(){return !St.get('cd.off',false)};

/* ---------- לטלפון ---------- */
/* תזכורות חד־פעמיות עם צליל, לשבועיים הקרובים: בבוקר (רק כשאין התראה קבועה), ולפני סוף הזמן */
T.items=function(){
 var me=OR.me(),o=opt(me),out=[],kind=K(),now=T.now();if(!o.on||!o.tef)return out;
 T.days(me,o,OR.clock().iso,0,14).forEach(function(d){
  var s=d.stages[0];if(!s||s.k!=='tefillin'||s.marked)return;
  if(St.get('tef.morn',true)&&!(kind&&o.pin)&&s.from0>now)out.push({id:'tefillin-am-'+d.iso,at:s.from0,until:s.until,title:short(s),body:'',path:'home'});
  var at=s.until-o.lead*MIN;
  if(d.eve&&(kind==='ios'||kind==='web'))return;                              /* באייפון התראה לא נעלמת לבד, ולכן לא שולחים אותה סמוך לשבת */
  if(at>now&&at>s.start)out.push({id:'tefillin-'+d.iso,at:at,until:s.until,title:'תפילין · '+(o.lead===120?'נשארו ':'נשארה ')+LD[o.lead],body:s.body,path:'home'})
 });
 return out
};
/* הכותרת של התראה: מה, ועד מתי. בלי מילים מיותרות */
function short(s){return NAME[s.k]+' · עד '+hm(s.until)}
/* התוכנית של ההתראה הקבועה: מאתמול בערב ועד עוד שבועיים. החוזה כתוב בראש native.js */
T.plan=function(){
 var me=OR.me(),o=opt(me),ios=/^(ios|web)$/.test(K()),S=E._.serial;
 return {days:T.days(me,o,OR.clock().iso,1,14).map(function(d){
  return {iso:d.iso,line:'',end:d.end,stages:(ios&&d.eve?d.stages.slice(0,1):d.stages).map(function(s){
   return {id:s.id,icon:s.k,from:s.from,start:s.start,until:s.until,title:NAME[s.k],short:short(s),soon:s.soon,body:s.body,done:s.done,marked:s.marked,clears:s.clears||[]}})}
 })}
};
/* כל התזכורות של הסידור נשלחות יחד. כל מודול מוסיף את שלו ל־OR.reminders */
OR.reminders=(OR.reminders||[]).concat([T.items]);
/* איפה אנחנו: אפליקציה (android, ios), אתר שיודע לשלוח התראות (web), או רק מסך */
function K(){var N=OR.native;return N?N.kind||(N.notify&&N.notify.web&&N.notify.web()?'web':''):''}
var armT=0;
T.arm=function(){clearTimeout(armT);armT=setTimeout(arm,250)};
function arm(){
 var N=OR.native;if(!N||!N.notify||!N.kind&&!N.notify.web())return;
 /* קודם מה שסומן בכפתור של ההתראה כשהסידור היה סגור, ואז התוכנית המעודכנת */
 N.notify.marks().then(function(a){
  var n=0;(a||[]).forEach(function(m){if(m&&ID.test(m.id)&&!mark(m.id)){setMark(m.id,+m.at||1);n++}});
  if(n){sig0=sig();if(DOM)redraw()}
  return N.notify.state()
 }).then(function(s){
  if(s!=='on')return;var a=[],o=opt();
  OR.reminders.forEach(function(f){a=a.concat(f())});a.sort(function(x,y){return x.at-y.at});
  if(!N.kind&&o.on&&o.pin){var nw=Date.now();T.plan().days.forEach(function(d){d.stages.forEach(function(x){var at=Math.max(x.start,x.from);if(!x.marked&&at>nw)a.push({id:x.id,at:at,until:x.until,title:x.short,body:'',path:'home'})})});a.sort(function(x,y){return x.at-y.at})}
  N.notify.set(a.slice(0,60));if(N.kind)N.notify.pin(o.on&&o.pin?T.plan():null);
  /* באתר: התראה של שלב שכבר סומן יורדת מהמסך */
  else if(N.notify.clear){var gone={},any=0;T.days(OR.me(),o,OR.clock().iso,1,2).forEach(function(d){d.stages.forEach(function(x){if(x.marked){gone[x.id]=1;any=1}})});if(any)N.notify.clear(gone)}
 }).catch(function(){})
}
/* מבקשים רשות להתראות רק אחרי מעשה של המשתמש בתזכורת, לא בפתיחה */
function allow(){var N=OR.native;if(!N||!N.kind&&!N.notify.web())return;N.notify.state().then(function(s){return s==='ask'?N.notify.ask():s}).then(function(){T.arm()}).catch(function(){})}
T.allow=allow;
if(OR.native)OR.native.onmarks=T.arm;
/* הסידור כבר במסך הבית, ועוד לא נשאל אם לשלוח התראות: שאלה אחת, פעם אחת */
OR.askPush=function(){if(K()!=='web'||!OR.installed||!OR.installed()||W0()!=='default'||St.get('push.no',0))return '';
 return '<div class="ask"><b>להזכיר לך תפילות?</b><span>התראה בזמן תפילין, מנחה וערבית. בשבת ובחג שקט.</span><div class="chips">'+ui.b('pushyes','כן, להזכיר','btn sm')+ui.b('pushno','לא עכשיו','btn lite sm')+'</div></div>'};
function W0(){try{return Notification.permission}catch(e){return ''}}
OR.act.pushyes=function(){OR.native.notify.ask().then(function(s){if(s==='on'){T.arm();OR.toast('נזכיר בזמן')}else St.set('push.no',1);if(OR.tick)OR.tick()})};
OR.act.pushno=function(){St.set('push.no',1);if(OR.tick)OR.tick()};

if(!DOM)return;
var css=document.createElement('style');
css.textContent='.tef{position:relative}.tef .tg{display:grid;place-items:center;flex:none;width:40px;height:40px;margin:-4px -8px -6px;margin-inline-start:auto;border-radius:50%;color:var(--ink3)}'+
 '.tef .tb{align-items:center}.tef.nob{min-height:94px}.tef.nob .tg{position:absolute;inset-inline-end:6px;bottom:3px;margin:0}.tef.nob .tx{align-self:start;padding-top:2px}.tef.nob .cd2{align-self:start}'+
 '.tef .q2{grid-column:1;color:var(--ink3);font-size:13.5px}.tef.soon .cd2{color:var(--ink2)}'+
 '.tef.end .tx{grid-template-columns:1fr;align-self:center;padding:0;padding-inline-end:34px}.tef.end .tx b{font-size:20px}';
document.head.appendChild(css);
setInterval(function(){if(!document.hidden&&OR.cur&&OR.engine)try{T.tick()}catch(e){}},1000);
document.addEventListener('visibilitychange',function(){if(!document.hidden)T.arm()});
})();
