/* קוראים יחד: פותחים קריאה (together), ומה שרואה מי שקיבל קישור (group/<קוד>/<חלק>).
   כל הכללים והסנכרון נמצאים ב־OR.groups. כאן רק המסכים. */
(function(){
'use strict';
var ui=OR.ui,E=OR.esc,G=OR.gem,Gr=OR.groups,St=OR.store;
var PIC={psalms:'harpblossom',tikun:'lakeharp',brit:'elijah',mishna:'candlebook',letter:'letter',house:'newhome',text:'threebooks'};
var ICON={psalms:'harp',tikun:'lyre',brit:'chair',mishna:'books',letter:'letter',house:'gate',text:'siddur'};
var about=function(m){return m===1?'בערך דקה':m===2?'בערך שתי דקות':m<60?'בערך '+m+' דקות':'בערך '+OR.dur(m)};
var say=function(e){OR.toast(e&&e.message&&/[א-ת]/.test(e.message)?e.message:'משהו לא הסתדר. אפשר לנסות שוב.')};
var online=function(){return Gr.online()};
var one=function(g){return g.type==='psalms'||g.type==='tikun'||(g.type==='mishna'&&g.split==='chapter')?'פרק':'חלק'};
var harpy=function(g){return g.type==='psalms'&&g.split==='unit'&&g.total===150};
function wa(text){return '<a class="btn g-wa" target="_blank" rel="noopener" href="'+E(OR.whats(text))+'">'+OR.i('chat',18)+'לשלוח בוואטסאפ</a>'}

/* =================== פותחים קריאה =================== */
var T={type:'psalms',purpose:'',name:'',mode:'link',n:0,letters:'',book:'m1',list:null,topic:''},troot=null,busy=false;
var TYPES=[['psalms','תהילים'],['brit','ברית יצחק'],['mishna','משניות'],['tikun','התיקון הכללי'],['letter','איגרת הרמב״ן'],['house','חנוכת הבית']];
/* כל קריאה מדברת על עצמה: שם, משפט אחד, והקדשות שמתאימות לה. מתהילים מגיעים רק לתהילים, ומהסידור ומהחיפוש לכל השאר */
var ABOUT={psalms:'מחלקים את הספר בין כולם, ומשלימים אותו יחד.',brit:'הלימוד של הלילה שלפני הברית. מחלקים אותו בין כולם, וכל אחד קורא חלק.',mishna:'לומדים משניות יחד, לעילוי נשמה או לכל זכות. כל אחד לוקח חלק.',tikun:'עשרת המזמורים שתיקן רבי נחמן מברסלב. מחלקים אותם בין כולם.',letter:'המכתב של הרמב״ן לבנו. כל אחד קורא חלק קצר.',house:'הלימוד לכבוד הבית החדש. מחלקים אותו בין כולם.'};
var FITS={brit:['','honor','success','thanks'],mishna:['','ilui','refua','success','honor'],house:['','honor','success','thanks'],letter:['','success','refua','ilui','honor']};
var TABOF=function(t){return t==='psalms'?'psalms':'siddur'},pathOf=function(t){return t==='psalms'||!ABOUT[t]?'together':'together/'+t},nameOf=function(t){return t==='psalms'?'קוראים תהילים יחד':(TYPES.filter(function(x){return x[0]===t})[0]||['','קוראים יחד'])[1]};
var FOR=[['','בלי הקדשה'],['refua','לרפואת'],['ilui','לעילוי נשמת'],['success','להצלחת'],['shiduch','לזיווג של'],['birth','ללידה קלה של'],['thanks','להודות על'],['honor','לכבוד']];
function opts(){
 var o={type:T.type,purpose:T.purpose,name:T.purpose?T.name:''};
 if(T.type==='psalms'&&T.list)o.list=T.list;
 if(T.type==='mishna'){if(/[א-ת]/.test(T.letters)){o.letters=T.letters;o.soul=true}else o.book=T.book}
 if(T.mode==='fixed'){o.mode='fixed';o.readers=T.n||1}else o.mode='open';
 /* ברית יצחק: כל קורא מקבל פרקים שלמים של הלימוד. רק כשיש יותר מ־14 קוראים חותכים בתוך פרק */
 if(T.type==='brit'&&(T.mode!=='fixed'||T.n<=14)){o.whole=true;if(T.mode!=='fixed')o.size=520}
 if(T.mode==='self')o.local=true;
 return o
}
function mineRows(){
 var l=Gr.mine().filter(function(x){return x.code!==Gr.ALL&&x.type===T.type});
 return l.slice(0,6).map(function(x){return ui.row({to:'group/'+x.code,icon:ui.pi(ICON[x.type]||'envelopes',46),t:x.heading,s:x.line+(x.local?' · במכשיר הזה':'')+(x.boss&&!x.local?' · פתחת אותה':'')})})
}
function allRow(){
 var g=Gr.state(Gr.ALL);
 return ui.row({to:online()?'group/'+Gr.ALL:'psalms',icon:ui.pi('crownharp',50),t:'תהילים של כל ישראל',s:online()?(g?(g.books?(g.books===1?'ספר אחד הושלם':g.books+' ספרים הושלמו')+' · ':'')+'נקראו '+g.done+' מתוך 150':'כולם קוראים ספר אחד, פרק אחרי פרק. אפשר להצטרף גם לבד'):'ייפתח בקרוב. בינתיים קוראים כאן לבד'})
}
function form(){
 /* בלי שרת אין קישור משותף, ומציעים רק מה שעובד: לבד, או חלוקה שנשלחת בהודעה */
 if(!online()&&T.mode==='link')T.mode='fixed';
 var mine=mineRows(),fx=T.mode==='fixed',ms=T.type==='mishna';
 var fits=FOR.filter(function(x){return !FITS[T.type]||FITS[T.type].indexOf(x[0])>=0}),top=(T.type==='psalms'&&online()?[allRow()]:[]).concat(mine);
 return ui.top(nameOf(T.type),{sub:T.type==='psalms'?'':'לחלק בין כולם ולשלוח'})+'<div class="ph g-ph">'+OR.art.pic(PIC[T.type]||'harpblossom',{eager:1})+'</div>'+ui.band()+
 '<p class="tg-ab in">'+E(ABOUT[T.type])+'</p>'+
 (top.length?ui.sec('כבר פתוח אצלך',ui.rows(top)):'')+
 (T.list&&T.type==='psalms'?'<p class="g-note in">'+E(T.topic)+': '+T.list.length+' פרקים. '+ui.b('tgall','כל הספר','more')+'</p>':'')+
  (ms?ui.sec('מה לומדים?','<div class="tg-f"><label>לפי אותיות השם<input type="text" data-k="letters" maxlength="30" autocomplete="off" placeholder="למשל אברהם" value="'+E(T.letters)+'"></label><label>או מסכת שלמה<select data-k="book">'+Gr.core.mishna().map(function(m){return '<option value="'+m.b+'"'+(m.b===T.book?' selected':'')+'>'+E(m.name)+'</option>'}).join('')+'</select></label></div><p class="g-note">לפי השם: פרק לכל אות, ובסוף המשניות של אותיות נשמה.</p>'):'')+
 ui.sec('איך מחלקים?',ui.seg('tgm',(online()?[['link','קישור אחד לכולם']]:[]).concat([['fixed','יודעים כמה קוראים'],['self','לבד']]),T.mode)+
  '<p class="g-note">'+(T.mode==='self'?'הקריאה נשמרת במכשיר הזה, עד שמסיימים.':T.mode==='link'?'לא צריך לדעת כמה אנשים. שולחים את הקישור לכל הקבוצות, וכל מי שנכנס מקבל '+(T.type==='psalms'||T.type==='tikun'||T.type==='mishna'?'פרק':'חלק')+' פנוי.'+(T.type==='psalms'&&!T.list?' כשהספר נגמר מתחיל ספר חדש, וכולם רואים כמה ספרים הסתיימו.':''):online()?'כל קורא מקבל חלק משלו וקישור משלו. אפשר להוסיף קורא גם באמצע.':'שולחים הודעה אחת, ובה כתוב לכל קורא איזה חלק הוא קורא.')+'</p>'+
  (fx?'<label class="tg-num">כמה אנשים קוראים?<span class="tg-n">'+ui.b('tgn:-1',OR.i('minus',22),'ib','פחות')+'<input type="number" inputmode="numeric" min="1" max="150" data-k="n" value="'+(T.n||'')+'" placeholder="?" aria-label="מספר הקוראים">'+ui.b('tgn:1',OR.i('plus',22),'ib','יותר')+'</span></label>':'')+
  '<p class="tg-pv" role="status"></p>')+
 ui.sec('למי מקדישים?','<div class="chips">'+fits.map(function(x){return ui.chip({act:'tgp:'+x[0],t:x[1],on:T.purpose===x[0]})}).join('')+'</div>'+
  (T.purpose?'<div class="tg-f"><input type="text" data-k="name" maxlength="60" autocomplete="off" aria-label="השם" placeholder="'+(T.purpose==='thanks'?'על מה מודים':T.purpose==='honor'?'לכבוד מי':'השם, ושם האם או האב')+'" value="'+E(T.name)+'"></div>':''))+
 '<div class="in tg-go">'+ui.b('tgo',T.mode==='self'?'להתחיל לקרוא':T.mode==='link'?'לפתוח ולשלוח קישור':'לחלק ולשלוח','btn')+
 (!online()&&T.mode!=='self'?'<p class="g-note">הסימון של מי שקרא נשמר בינתיים רק במכשיר הזה.</p>':'')+
 (T.type==='psalms'?'':ui.a(READ[T.type],'רק לקרוא, בלי לחלק','more'))+'</div>'+(T.type==='brit'?inside():'')
}
/* מה יש בלימוד של ברית יצחק: 22 הפרקים שבספר, בחמש קבוצות */
var BRIT=[['תורה','ברית אברהם, לידת יצחק, ויקרא י״ב, יהושע ה׳',1,'torah'],['משנה וגמרא','שבת, נדרים וקידושין: מצוות המילה',5,'books'],['רמב״ם','הלכות מילה, שלושה פרקים',10,'greenbook'],['זוהר','פרשת לך לך: כיסא אליהו והברית',13,'lampbook'],['תהילים וברכה','קכ״א, קכ״ז, קכ״ח וברכת יעקב',19,'harp']];
function inside(){return ui.sec('מה לומדים',ui.rows(BRIT.map(function(x){return ui.row({to:'book/brit/'+x[2],icon:ui.pi(x[3],44),t:x[0],s:x[1]})})))}
var READ={brit:'book/brit',mishna:'pardes/mishna',tikun:'psalms/for/tikun',letter:'book/letter',house:'book/house'};
function pv(){
 var el=troot&&OR.$('.tg-pv',troot);if(!el)return;if(T.mode==='fixed'&&!T.n){el.textContent='כותבים מספר, ומיד רואים כמה יקרא כל אחד.';return}var o=opts(),k=JSON.stringify(o);
 Gr.preview(o).then(function(p){if(!troot||k!==JSON.stringify(opts()))return;
  if(!o.whole){T.max=p.max;if(T.mode==='fixed'&&T.n>p.max){T.n=p.max;return redo()}}
  var all=Math.max(1,Math.round(p.minutes*p.total)),w=T.type==='psalms'||T.type==='tikun'?'פרקים':'חלקים';
  el.textContent=T.mode==='fixed'?(p.total===1?'קורא אחד, ':p.total+' חלקים, כל אחד ')+about(p.minutes)+'.':T.mode==='self'?p.total+' '+w+', בסך הכול '+about(all)+'.':p.total+' '+w+', כל אחד '+about(p.minutes)+'.'
 },function(e){el.textContent=e.message;if(e.code==='text'&&!pv.again)pv.again=setTimeout(function(){pv.again=0;pv()},2500)})
}
function redo(){if(!troot)return;var y=scrollY,a=document.activeElement,k=a&&a.dataset&&a.dataset.k;if(k==='n')k=null;troot.innerHTML=form();scrollTo(0,y);if(k){var f=OR.$('[data-k='+k+']',troot);if(f){f.focus();try{f.setSelectionRange(f.value.length,f.value.length)}catch(e){}}}pv()}
OR.act.tgp=function(v){T.purpose=v;redo();var f=OR.$('[data-k=name]',troot);if(f&&v)f.focus()};
OR.act.tgm=function(v){T.mode=v;redo()};OR.act.tgall=function(){T.list=null;redo()};
OR.act.tgn=function(v){T.n=Math.max(1,Math.min(150,(T.n||(+v>0?0:2))+ +v));redo()};
OR.act.tgo=function(_v,e){
 if(busy)return;if(T.mode==='fixed'&&!T.n){var nf=OR.$('[data-k=n]',troot);if(nf){nf.focus();nf.scrollIntoView({block:'center'})}return OR.toast('כמה אנשים קוראים?')}if(T.purpose&&!T.name.trim()&&T.purpose!=='israel'){var f=OR.$('[data-k=name]',troot);if(f){f.focus();return OR.toast('כותבים את השם, או בוחרים בלי הקדשה')}}
 busy=true;e.disabled=true;Gr.create(opts()).then(function(g){busy=false;V.ask=T.mode!=='self';OR.go('group/'+g.code)},function(x){busy=false;e.disabled=false;say(x)})
};
OR.screen('together',function(a){
 var ty=TYPES.some(function(x){return x[0]===a[0]})?a[0]:'psalms';if(ty!==T.type){T.purpose='';T.name=''}T.type=ty;T.list=null;
 var pre=a[1]&&T.type==='psalms'?OR.need('psalmnotes').then(function(N){var t=N.topic&&N.topic[a[1]];if(t){T.list=t.list.map(function(x){return x.n});T.topic=t.t;T.purpose={refua:'refua',zivug:'shiduch',leida:'birth',neshama:'ilui',hodaya:'thanks'}[a[1]]||''}},function(){}):Promise.resolve();
 if(online()&&!Gr.state(Gr.ALL)&&!OR.isResting())Gr.everyone().then(function(){if(troot)redo()},function(){});
 return pre.then(function(){return {t:nameOf(ty),tab:TABOF(ty),trail:false,html:form(),after:function(r){troot=r;pv();
  r.oninput=function(ev){var k=ev.target.dataset&&ev.target.dataset.k;if(!k)return;if(k==='n'){T.n=Math.max(0,Math.min(150,parseInt(ev.target.value,10)||0));return pv()}T[k]=ev.target.value;if(k!=='name')pv()}},leave:function(){troot=null}}})
});

/* =================== הקריאה עצמה =================== */
var V={code:'',slot:0,root:null,off:null,key:'',board:false,done:null,ask:false,fest:0};
function clean(s){return String(s).replace(/<[^>]*>/g,'').replace(/\u034f/g,'').replace(/\s+/g,' ').trim()}
function prog(g){
 var u=one(g)==='פרק'?'פרקים':'חלקים';
 return '<div class="g-prog"><div><i style="width:'+g.percent+'%"></i></div><p>'+(g.complete?'הכול נקרא':(g.done?'נקראו <b>'+g.done+'</b>, ':'')+'נשארו <b>'+(g.total-g.done)+'</b> '+u)+(g.readers>1?' · '+g.readers+' קוראים':'')+(g.books&&!g.complete?' · '+(harpy(g)?(g.books===1?'ספר אחד הסתיים':g.books+' ספרים הסתיימו'):(g.books===1?'סבב אחד הושלם':g.books+' סבבים הושלמו')):'')+(g.pending?' · ממתין לרשת':'')+'</p></div>'
}
function hero(g,small){
 return '<div class="g-hero'+(small?' sm':'')+'">'+OR.art.pic(OR.isDark()&&g.type==='psalms'?'harpnight':PIC[g.type]||'harpblossom',{eager:1})+'<div>'+(g.code===Gr.ALL||g.title||g.dedication?'<small>'+E(g.code===Gr.ALL?'תהילים של כל ישראל':g.title&&g.dedication?g.dedication:g.typeName)+'</small>':'')+'<h1>'+E(g.code===Gr.ALL?'לישועת כלל ישראל':g.title||g.dedication||g.typeName)+'</h1></div></div>'+ui.band()
}
function bar(g){return ui.top(g.typeName,{sub:g.local?'במכשיר הזה':'קוראים יחד',back:OR.me().done?undefined:false,tools:(V.board||!g.my?'':OR.read.tools())+ui.b('gshare',OR.i('share',21),'ib','לשתף')+(g.boss?ui.b('gmenu',OR.i('settings',21),'ib','ניהול'):'')})}
var STATE={free:'פנוי',reading:'בקריאה',stopped:'עצר באמצע',done:'נקרא'};
function partRow(g,p){
 var st=p.state==='done'?(p.mine?'קראת':'נקרא'):p.mine?(p.state==='stopped'?'עצרת כאן':'אצלך'):STATE[p.state];
 return ui.row({act:'gpart:'+p.slot,icon:'<span class="ps-n'+(p.state==='done'?' on':'')+'">'+(p.slot<1000?OR.gem(p.slot,true):'+')+'</span>',t:p.label,s:(p.label!==p.title?p.title+' · ':'')+about(p.minutes).replace('בערך ',''),end:'<span class="g-st '+p.state+(p.mine?' me':'')+'">'+st+(p.percent&&p.state!=='done'&&p.state!=='free'?' '+p.percent+'%':'')+'</span>'})
}
function board(g){
 var my=g.my,want=V.slot&&g.parts.filter(function(p){return p.slot===V.slot})[0],o=one(g),act;
 if(g.complete)act='<h2>'+(g.type==='psalms'&&harpy(g)?'ספר התהילים הושלם':'הקריאה הושלמה')+'</h2><p class="u">'+(g.books>1?g.books+' סבבים. ':'')+'תודה לכל מי שקרא.</p><div class="ps-two">'+(g.closed?'':ui.b('gnext','סבב נוסף','btn'))+ui.b('gshare','לבשר לכולם','btn lite')+'</div>';
 else if(g.closed)act='<h2>הקריאה נסגרה</h2><p class="u">תודה לכל מי שקרא.</p>';
 else if(my)act='<span class="k">'+(my.state==='stopped'?'עצרת באמצע':'אצלך עכשיו')+'</span><h2>'+E(my.title)+'</h2><div class="ps-two">'+ui.b('gread','להמשיך לקרוא','btn g-big')+'</div>';
 else if(want&&want.state==='free')act='<span class="k">'+(want.name?'שלום '+E(want.name):'החלק שלך')+'</span><h2>'+E(want.title)+'</h2><p class="u">'+about(want.minutes)+'</p><div class="ps-two">'+ui.b('gtake:'+want.slot,'להתחיל לקרוא','btn g-big')+'</div>';
 else if(g.mode==='fixed')act='<h2>בוחרים חלק</h2><p class="u">נוגעים בחלק פנוי ברשימה, וקוראים.</p>'+(g.free?'':'<p class="u">כל החלקים כבר אצל קוראים. '+ui.b('gadd','יש עוד קורא','more')+'</p>');
 else act='<h2>'+(g.free?OR.T('רוצה לקרוא '+o+'?','רוצה לקרוא '+o+'?'):'כל מה שנשאר נמצא בקריאה')+'</h2><p class="u">'+(g.free?(o==='פרק'&&g.type==='psalms'?'פרק לוקח דקה או שתיים.':'כל '+o+' קצר.'):'בעוד כמה דקות אולי יתפנה '+o+'.')+'</p><div class="ps-two">'+(g.free?ui.b('gget','לקבל '+o,'btn g-big'):'')+'</div>'+(g.myRead?'<p class="u">קראת כאן '+g.myRead+'. יישר כוח.</p>':'');
 var list=harpy(g)?OR.harp({label:'מצב הקריאה',state:function(n){var p=g.parts[n-1];return p.state==='done'?'on'+(V.lit&&V.lit[n]?' lit':''):p.mine?'me':p.state!=='free'?'rd':''}})+'<p class="g-note">זהב: נקרא. מהבהב: מישהו קורא עכשיו. נוגעים במיתר כדי לבחור פרק.</p>'+'<div class="ps-key">'+OR.harpSound()+'</div>':ui.rows(g.parts.map(function(p){return partRow(g,p)}));
 return bar(g)+hero(g)+prog(g)+'<section class="now g-now">'+act+'</section>'+
 ui.sec(harpy(g)?'כל הספר':'מי קורא מה',list,{end:g.mode==='fixed'&&!g.complete&&!g.closed?ui.b('gadd','יש עוד קורא','more'):''})+
 (g.type==='house'?'<p class="g-note in">את הפתיחה ואת הבקשה שבסוף אומרים כולם יחד. קדיש רק במניין.</p>':'')+
 (g.local&&g.mode!=='open'||g.local&&!online()&&g.total>1?'<p class="g-note in">הקריאה הזאת שמורה במכשיר הזה. כשהקריאה המשותפת תיפתח, קישור אחד יסנכרן את כולם.</p>':'')+
 '<div class="in tg-go">'+ui.b('gshare',OR.i('chat',18)+(g.local?'לשלוח את החלוקה':'להזמין עוד קוראים'),'btn lite')+'</div>'+invite()
}
function invite(){return OR.me().done?'':'<a class="g-inv" href="#home">'+ui.pi('siddur',54)+'<span><b>הסידור היומי שלי</b><small>תפילות, תהילים וכל ספרי הקודש, לפי המנהג של הבית. חינם, בלי פרסומות.</small></span>'+OR.i('next',16,'go')+'</a>'}
/* הטקסט של החלק שלי */
function textOf(g){
 var my=g.my,books={};my.units.forEach(function(u){books[u.book]=1});
 return Promise.all(Object.keys(books).map(function(b){return OR.pack(b).then(function(r){books[b]=r})})).then(function(){
  var s='',last='';my.units.forEach(function(u,i){
   if(u.book==='psalms'||u.book==='tikun'&&!u.from){
    var n=u.book==='psalms'?u.c:0;
    if(n){if(last!=='p'+n)s+='<header class="ps-h"><span class="ps-n">'+OR.gem(n,true)+'</span><span><h2>פרק '+G(n)+'</h2></span></header>';last='p'+n;s+=OR.psalmHtml(n,{from:u.to?u.from:0,to:u.to,id:i})}
    else{s+='<header class="ps-h"><span><h2>'+E(u.t)+'</h2></span></header><div class="txt">'+books[u.book][u.c-1].map(function(x,j){return '<p class="l" data-l="'+i+'-'+u.c+'.'+(j+1)+'"><span class="vn">'+OR.gem(j+1,true)+'</span>'+OR.txt(clean(x).replace(/\{[^}]*\}|\([^)]*\)|[[\]]/g,''),{teamim:true})+'</p>'}).join('')+'</div>'}
    return}
   var rows=books[u.book][u.c-1]||[],k=u.book+'/'+u.c,t=u.t||(/^m\d+$/.test(u.book)?Gr.core.mishna()[u.book.slice(1)-1].name+' פרק '+G(u.c):'');
   if(k!==last&&t){s+='<header class="ps-h g-h"><span><h2>'+E(t)+'</h2></span></header>';last=k}
   s+='<div class="txt">'+rows.slice(u.from-1,u.to||rows.length).map(function(x,j){return '<p class="l" data-l="'+i+'-'+u.c+'.'+(u.from+j)+'">'+(u.to?'<span class="vn">'+OR.gem(u.from+j,true)+'</span>':'')+OR.txt(clean(x))+'</p>'}).join('')+'</div>'});
  return s})
}
function reading(g){
 var my=g.my,o=one(g),open=g.mode==='open'&&g.split!=='week'&&g.split!=='month',ps=harpy(g);
 return textOf(g).then(function(text){
  return bar(g)+OR.read.bar+'<div class="g7-head">'+(g.dedication?'<b>'+E(g.dedication)+'</b>':g.title?'<b>'+E(g.title)+'</b>':'')+'<small>'+about(my.minutes)+' · <span class="g7-count">'+gProgress(g)+'</span></small></div>'+text+
   '<div class="g7-end"><div class="g7-choices">'+ui.b(open?'gdone:next':'gdone:','✓ קראתי','g7-yes')+(open?ui.b('gswap:short','אני ממהר, משהו קצר','g7-short'):'')+ui.b('gback','לא עכשיו','g7-no')+'</div>'+
   (open?'<small>אחרי ״קראתי״ ייפתח ה'+o+' הבא.</small>':'')+'<div>'+ui.b('gboard','מצב הקריאה המשותפת','more')+'</div></div>'+invite()})
}
function gProgress(g){
 var full=harpy(g),n=g.my?g.my.round:g.round,r=g.rounds.find(x=>x.n===n);
 return (full?'ספר '+n+' · ':'')+'נקראו '+(r?r.parts.filter(x=>x.state==='done').length:g.done)+' · נשארו '+((r?r.parts.length:g.total)-(r?r.parts.filter(x=>x.state==='done').length:g.done))+(g.books?' · '+g.books+(full?' ספרים הושלמו':' סבבים הושלמו'):'')
}
function gReceipt(v,g,yes){
 if(v!==V||!v.root)return;
 v.paused=true;v.key='';OR.read.detach();var pending=g.pending;
 v.root.innerHTML=bar(g)+'<div class="g7-end" role="status"><h2>'+(yes?'תודה על הקריאה':'החלק לא סומן כנקרא')+'</h2><p>'+(pending?'נשמר במכשיר. השינוי יישלח עם חזרת החיבור.':yes?(g.complete?'כולם סיימו את הקריאה.':'הקריאה שלך נשמרה.'):'החלק חזר לקוראים.')+'</p>'+
 (!g.closed&&!g.complete&&!pending&&g.mode==='open'?ui.b('gget','להמשיך לקרוא','btn'):'')+ui.b('gboard','מצב הקריאה המשותפת','more')+'</div>'+invite();scrollTo(0,0)
}
function unitOf(l){return Math.max(0,parseInt(l,10)||0)}
function paint(g){
 var r=V.root;if(!r)return;
 if(!g){r.innerHTML=ui.top('קוראים יחד')+ui.empty('הקריאה הזאת לא נמצאה','אולי היא הסתיימה, או שהקישור לא הועתק עד הסוף.',ui.a('together','לפתוח קריאה חדשה','btn'));return}
 if(V.paused)return; if(V.direct&&g.closed&&!g.complete){OR.read.detach();V.key='';r.innerHTML=bar(g)+'<div class="g7-end"><h2>הקריאה נסגרה</h2></div>'+invite();return} /* מיתרים שנדלקו עכשיו */
 var d={},lit={};g.parts.forEach(function(p,i){if(p.state==='done')d[p.round+':'+p.slot]=1;if(p.state==='done'&&V.done&&!V.done[p.round+':'+p.slot])lit[i+1]=1});V.lit=V.done?lit:{};V.done=d;
 if(!V.direct&&g.complete&&V.fest!==g.books&&V.fest!==0){V.fest=g.books;fest(g)}else if(!V.fest||!g.complete)V.fest=g.complete?g.books:-1;
 var my=g.my,key=my&&!V.board?[my.round,my.slot,my.a,my.b].join(':'):'';
 if(key){
  if(key===V.key){const el=r.querySelector('.g7-count');if(el)el.textContent=gProgress(g);return}
  V.key=key;OR.read.detach();
  return reading(g).then(function(h){if(V.root!==r||V.key!==key)return;r.innerHTML=h;scrollTo(0,0);
   OR.read.attach(r,{key:'group/'+g.code+'/'+key,title:my.title,resume:true,hours:72,
    online:function(l){Gr.at(g.code,my.slot,unitOf(l))},
    onstop:function(l){if(l==null)return Gr.resume(g.code,my.slot).catch(say);Gr.stop(g.code,my.slot,unitOf(l)).then(function(){OR.toast('נשמר, עצרת כאן.',['למסור הלאה','ghand:'+unitOf(l)])},say)}})},function(e){V.key='';V.board=true;r.innerHTML=board(g);say(e)})
 }
 if(V.key){OR.read.detach();V.key=''}
 var y=scrollY;r.innerHTML=board(g);scrollTo(0,y);
 if(harpy(g))OR.harpPlay(r,function(n){OR.act.gpart(String(g.parts[n-1].slot))},function(n){var p=g.parts[n-1];return p.state==='done'?'נקרא':p.mine?'אצלך':p.state==='free'?'פנוי':'בקריאה'});
 if(V.ask){V.ask=false;OR.act.gshare()}
}
function now(){return Gr.state(V.code)}
function run(p,then){return p.then(function(g){if(then)then(g);paint(now());return g},function(e){say(e);paint(now())})}
function fest(g){
 OR.sheet('ברוך ה׳','<div class="ps-done">'+OR.art.pic(OR.isDark()?'harpnight':PIC[g.type]||'harpblossom')+'<h3>'+(harpy(g)?(g.books>1?'הושלם ספר התהילים, בפעם ה־'+g.books:'הושלם ספר תהילים שלם'):'כל הקריאה הושלמה')+'</h3>'+(g.dedication?'<p class="g-ded">'+E(g.dedication)+'</p>':'')+'<p>'+E(OR.say({plain:'שכל התפילות יתקבלו ברחמים וברצון.',short:'יישר כוח לכולם.',warm:'שה׳ ימלא את כל משאלות הלב לטובה ולברכה.',hasid:'שנזכה לישועות ולבשורות טובות.'}))+(g.readers>1?' קראו יחד '+g.readers+' קוראים.':'')+'</p><div class="ps-two">'+(g.local?'':wa(Gr.shareText(g.code)))+(g.closed?'':ui.b('gnext','סבב נוסף','btn lite'))+'</div></div>')
}
OR.act.gagain=function(){location.reload()};OR.act.gget=function(){V.paused=false;var g=now();V.board=false;run(Gr.draw(V.code,harpy(g)?'random':'next'))};
OR.act.gtake=function(v){OR.closeSheet();V.board=false;run(Gr.claim(V.code,+v))};
OR.act.gread=function(){V.board=false;paint(now())};OR.act.gboard=function(){V.paused=false;V.board=true;paint(now());scrollTo(0,0)};
async function gWork(kind,how){
 var v=V,g=now(),o=one(g);if(v.acting||!g||!g.my||v.paused||v.board)return;v.acting=true;
 var buttons=v.root.querySelectorAll('.g7-choices button');buttons.forEach(x=>x.disabled=true);
 try{
  var n=await(kind==='back'?Gr.release(v.code,g.my.slot,0):kind==='swap'?Gr.swap(v.code,how):how?Gr.finishAndNext(v.code,'next'):Gr.finish(v.code));
  if(v!==V||!v.root||!n)return;
  if(kind==='back'){gReceipt(v,n,false);return}
  if(kind==='done'&&!n.my){gReceipt(v,n,true);return}
  if(kind==='done'&&n.my&&g.my.round===n.my.round&&g.my.slot===n.my.slot){OR.toast('הפרק עדיין פתוח. בסיום לוחצים על קראתי.');return}
  paint(n);scrollTo(0,0);OR.toast(n.noteText||((kind==='swap')?'הוחלף. ה'+o+' הקודם חזר לכולם.':n.books>g.books?'הושלם ספר תהילים! ממשיכים לספר הבא.':'הקריאה נשמרה. הנה ה'+o+' הבא.'))
 }catch(e){if(v===V&&v.root){say(e);paint(now())}}
 finally{buttons.forEach(x=>x.disabled=false);v.acting=false}
}
OR.act.gdone=function(how){return gWork('done',how)};
OR.act.gswap=function(how){return gWork('swap',how)};
OR.act.gback=function(){return gWork('back')};

OR.act.ghand=function(u){V.board=true;run(Gr.handover(V.code,(now().my||{}).slot,+u),function(){OR.toast('ההמשך פנוי למי שרוצה. מה שקראת נספר.')})};
OR.act.gnext=function(){OR.closeSheet();V.board=true;run(Gr.nextRound(V.code))};
OR.act.gadd=function(){OR.sheet('יש עוד קורא','<p class="g-note" style="margin:0 0 12px">מה שעוד לא נקרא מתחלק מחדש. מי שכבר קורא נשאר במקומו.</p><form class="ps-form" data-gadd><input type="text" name="n" maxlength="24" autocomplete="off" aria-label="שם הקורא" placeholder="שם הקורא, אם רוצים"><button class="btn" type="submit">להוסיף</button></form><div class="ps-two">'+ui.b('gaddme','החלק הזה בשבילי','btn lite')+'</div>')};
OR.act.gaddme=function(){OR.closeSheet();V.board=false;run(Gr.addReader(V.code,'',true))};
/* חלק אחד: לקרוא, לשלוח, ולמארגן גם שם והסרה */
OR.act.gpart=function(v){
 var g=now(),p=g&&g.parts.filter(function(x){return x.slot===+v})[0];if(!p)return;
 var b='<p class="g-note" style="margin:0 0 12px">'+E(p.label!==p.title?p.title+' · ':'')+about(p.minutes)+' · '+(p.mine&&p.state!=='done'?'אצלך':STATE[p.state])+'</p><div class="g-col">';
 if(p.state==='free'&&!g.closed)b+=ui.b('gtake:'+p.slot,'לקרוא את ה'+one(g)+' הזה','btn');
 if(p.mine&&p.state!=='done')b+=ui.b('gread','להמשיך לקרוא','btn');
 if(p.mine&&p.state==='done')b+=ui.b('gundo:'+p.slot,'סימנתי בטעות','btn lite');
 if(g.mode==='fixed'&&p.state!=='done')b+=g.local?ui.b('gcopy:'+p.slot,'להעתיק את החלק כהודעה','btn lite'):wa(Gr.shareText(g.code,p.slot));
 if(g.boss&&p.state!=='done'&&!p.mine&&p.state!=='free')b+=ui.b('gfree:'+p.slot,'לשחרר את החלק','btn lite');
 if(g.boss&&g.local&&p.state!=='done')b+=ui.b('gmark:'+p.slot,'לסמן שנקרא','btn lite');
 if(g.boss&&g.mode==='fixed'&&p.state!=='done')b+='<form class="ps-form" data-gname="'+p.slot+'"><input type="text" name="n" maxlength="24" autocomplete="off" aria-label="שם הקורא" placeholder="שם הקורא" value="'+E(p.name)+'"><button class="btn lite" type="submit">לשמור</button></form>'+(g.total>1?ui.b('gdrop:'+p.slot,'הקורא לא יגיע, לחלק מחדש','more'):'');
 OR.sheet(p.label,b+'</div>')
};
OR.act.gundo=function(v){OR.closeSheet();run(Gr.undo(V.code,+v))};OR.act.gfree=function(v){OR.closeSheet();run(Gr.release(V.code,+v))};
OR.act.gdrop=function(v){OR.closeSheet();run(Gr.removeReader(V.code,+v))};OR.act.gmark=function(v){OR.closeSheet();V.board=true;run(Gr.finish(V.code,+v))};
OR.act.gcopy=function(v){OR.copy(Gr.shareText(V.code,+v))};
document.addEventListener('submit',function(e){
 var f=e.target.closest('form[data-gadd],form[data-gname],form[data-gedit]');if(!f)return;e.preventDefault();OR.closeSheet();
 if(f.dataset.gadd!=null)run(Gr.addReader(V.code,f.n.value));else if(f.dataset.gname)run(Gr.setName(V.code,+f.dataset.gname,f.n.value));else run(Gr.rename(V.code,{name:f.n.value,title:f.t.value}))
});
/* לשתף */
OR.act.gshare=function(){
 var g=now();if(!g)return;var t=Gr.shareText(g.code);
 OR.sheet(g.complete?'לבשר לכולם':'להזמין לקרוא','<pre class="g-msg">'+E(t)+'</pre><div class="g-col">'+wa(t)+ui.b('gcp','להעתיק את ההודעה','btn lite')+'</div>'+
 (g.local?'<p class="g-note">'+(online()?'זו קריאה של המכשיר הזה. כדי שכולם יסמנו יחד, פותחים קריאה עם קישור.':'ההודעה כוללת את כל החלוקה. הסימון של מי שקרא נשמר בינתיים רק במכשיר הזה.')+'</p>':'<p class="g-note">מי שמקבל את ההודעה פותח, קורא ולוחץ ״קראתי״. בלי הרשמה.</p>'))
};
OR.act.gcp=function(){OR.copy(Gr.shareText(V.code))};
/* ניהול */
OR.act.gmenu=function(){
 var g=now();if(!g||!g.boss)return;
 OR.sheet('ניהול הקריאה','<form class="g-col" data-gedit><input type="text" name="n" maxlength="60" autocomplete="off" aria-label="שם ההקדשה" placeholder="השם שבהקדשה" value="'+E(g.name)+'"><input type="text" name="t" maxlength="60" autocomplete="off" aria-label="כותרת" placeholder="כותרת, למשל הברית של משפחת לוי" value="'+E(g.title)+'"><button class="btn lite" type="submit">לשמור</button></form><div class="g-col" style="margin-top:14px">'+
 (g.closed?ui.b('gopen','לפתוח שוב','btn lite'):ui.b('gclose','לסגור את הקריאה','btn lite'))+ui.b('gdel','למחוק לכולם','more')+'</div>')
};
OR.act.gclose=function(){OR.closeSheet();run(Gr.close(V.code))};OR.act.gopen=function(){OR.closeSheet();run(Gr.reopen(V.code))};
OR.act.gdel=function(){OR.sheet('למחוק לכולם?','<p style="margin-bottom:16px">הקישור יפסיק לעבוד אצל כל הקוראים, ואי אפשר להחזיר.</p><div class="ps-two">'+ui.b('gdel2','למחוק','btn')+ui.b('sheet:x','להשאיר','btn lite')+'</div>')};
OR.act.gdel2=function(){var g=now(),to=pathOf(g?g.type:'psalms');OR.closeSheet();Gr.remove(V.code).then(function(){OR.go(to,true)},say)};

OR.screen('group',function(a){
 var p=Gr.parse(a[0]||''),me=OR.me();if(!p)return {t:'קוראים יחד',html:ui.top('קוראים יחד')+ui.empty('הקישור לא שלם','כדאי להעתיק אותו שוב מההודעה.',ui.a('together','לפתוח קריאה חדשה','btn'))};
 var code=p.code,slot=+a[1]||0,direct=a[a.length-1]==='read'||!Gr.state(code),ask=!!V.ask;
 var first=async function(){
   var g=Gr.state(code);
   try{
    if(!g||direct)g=await (code===Gr.ALL?Gr.everyone():Gr.join(code));
    if(!g||g.closed||g.complete||ask||(!direct&&(g.local||g.boss)))return;
    if(slot){let part=g.parts.find(x=>x.slot===slot);
     if(part&&part.state==='free'&&!g.my)await Gr.claim(code,slot);
    }else if(g.mode==='open'&&g.split!=='week'&&g.split!=='month'&&!g.my)await Gr.draw(code,'next');
   }catch(e){if(!Gr.state(code))throw e}
 };
 return Promise.all([first(),OR.pack('psalms').catch(function(){})]).then(function(){
  var g=Gr.state(code);
  V={code:code,slot:slot,root:null,off:null,key:'',direct:direct||!!(g&&!g.boss&&!g.local),board:ask||!!slot&&!(g&&g.my&&g.my.slot===slot),done:null,ask:ask,fest:0,lit:{}};
  var v=V;
  return {t:g?g.heading:'קוראים יחד',tab:g?TABOF(g.type):'psalms',trail:false,bare:!me.done,html:ui.wait(),after:function(r){v.root=r;v.off=Gr.on(code,paint);if(!Gr.state(code))paint(null)},leave:function(){if(v.off)v.off();OR.read.detach();v.root=null;v.key=''}};
 },function(){return {t:'קוראים יחד',bare:!me.done,html:ui.top('קוראים יחד')+ui.empty('לא הצלחנו לפתוח את הקריאה','בדקו שהקישור שלם ושהמכשיר מחובר לרשת.',ui.b('gagain','ניסיון נוסף','btn'))}})

});
})();
