/* היום: כרטיס אחד של עכשיו, קיצורים, מה מיוחד היום, הדרך של היום, לימוד, סיפור אחד, הבית שלי. כל דבר פעם אחת. */
(function(){
'use strict';
var ui=OR.ui,A=OR.art,E=function(){return OR.engine},S={shacharit:'שחרית',mincha:'מנחה',arvit:'ערבית'};
OR.SVC=S;
/* כל חלק במסך היום אפשר לכבות ולהדליק בהגדרות. כבוי הוא כבוי לגמרי, גם לא ב״עוד להיום״ */
function off(id){return !!(OR.store.get('home.off',{})||{})[id]}
OR.homeOff=off;
OR.homeSet=function(id,on){var o=Object.assign({},OR.store.get('home.off',{}));if(on)delete o[id];else o[id]=1;OR.store.set('home.off',o)};
function hello(n,d){
 var h=Math.floor(n.min/60),p=n.min<n.z.alot||h>=22?3:h<12?0:n.min<n.z.shkia-60?1:2,c=OR.community(OR.me().father),q=c&&c.hello||{};
 if(d.erev&&n.min>n.z.chatzot&&!n.after)return q.shabbat&&d.weekday===5?q.shabbat:d.weekday===5?'שבת שלום':q.hag||'חג שמח';
 if(d.weekday===6&&n.after)return q.motzash||'שבוע טוב';
 return OR.say({plain:['בוקר טוב','צהריים טובים','ערב טוב','לילה טוב'][p],short:['בוקר טוב','צהריים טובים','ערב טוב','לילה טוב'][p],
  warm:['בוקר אור ומבורך','צהריים טובים ומבורכים','ערב טוב ומבורך','לילה טוב ומבורך'][p],hasid:['א גוטן מארגן','א גוטן טאג','א גוטן אוונט','א גוטע נאכט'][p]})
}
/* קו היום */
/* מה אומרת השעה הבאה, במילים של יום יום. השם המסורתי מופיע לידה בקטן */
function plain(k,f,d){
 return {alot:'הבוקר מתחיל. זמן ברכות השחר',misheyakir:f?'מכאן קריאת שמע של הבוקר':'מכאן טלית, תפילין וקריאת שמע',netz:'הזריחה. הזמן המובחר לשחרית',shmaMGA:'כדאי לקרוא שמע עד כאן',shmaGRA:'סוף זמן קריאת שמע של הבוקר',tefila:'סוף זמן שחרית',chatzot:'אמצע היום',minchaGedola:'מכאן אפשר להתפלל מנחה',minchaKetana:'הזמן המובחר למנחה',plag:d&&d.erev?'מכאן אפשר לקבל שבת':'פלג המנחה',candles:'הדלקת נרות',shkia:f?'השקיעה. סוף זמן מנחה':'השקיעה. סוף זמן מנחה ותפילין',tzet:'לילה. מכאן ערבית',exit:'השבת יוצאת',tzet85:'לילה למחמירים',chatzotLayla:'חצות הלילה. עדיף שמע של ערבית עד כאן'}[k]||''}
var DONE={wake:'ברכות השחר',tefillin:'תפילין',shacharit:'שחרית',mincha:'מנחה',arvit:'ערבית',bed:'קריאת שמע',tehillim:'תהילים',learn:'לימוד'};
/* השמיים של היום: פס אחד מחצות עד חצות, מימין לשמאל. שמש ביום, ירח בלילה, כוכבים בחושך. לוחצים: כל הזמנים. גוררים באצבע: רואים מה קורה בכל שעה */
var sky=null;
function hhmm(m){m=Math.round(m);return ('0'+Math.floor(m/60)%24).slice(-2)+':'+('0'+m%60).slice(-2)}
function pct(m){return Math.max(0,Math.min(100,100*m/1440))}
/* איפה השמש או הירח: קשת עדינה מזריחה לשקיעה, ומשקיעה לזריחה */
function orbAt(m,z){var day=m>=z.netz&&m<z.shkia,f=day?(m-z.netz)/(z.shkia-z.netz):((m-z.shkia+1440)%1440)/(z.netz+1440-z.shkia);return {day:day,y:(9+Math.sin(Math.PI*Math.max(0,Math.min(1,f)))*25).toFixed(1)}}
function skyText(m,s){var z=s.z,f=s.f;
 if(m<z.alot)return 'לילה, לפני עלות השחר';
 if(m<z.misheyakir)return 'עלות השחר. זמן ברכות השחר';
 if(m<z.netz)return f||s.holy?'אפשר לקרוא קריאת שמע':'טלית, תפילין וקריאת שמע';
 if(m<z.shmaGRA)return 'שחרית וקריאת שמע';
 if(m<z.tefila)return 'עבר זמן קריאת שמע. עוד זמן תפילה';
 if(m<z.chatzot)return 'עבר זמן תפילה. עד חצות עוד מתפללים';
 if(m<z.minchaGedola)return 'אמצע היום';
 if(s.candles&&m>=s.candles&&m<z.tzet)return 'אחרי הדלקת נרות';
 if(m<z.shkia)return 'זמן מנחה';
 if(m<z.tzet)return 'בין השמשות';
 return 'לילה. זמן ערבית'}
function arc(n){
 /* מה שהאדם סימן היום (התפללתי, הנחתי) מופיע על השמיים כנקודה ירוקה, בשעה שבה נעשה. */
 var z=n.z,cl=E().clock,nx=n.next[0],me=OR.me(),f=me.g==='f',dn=E().day(n.iso),marks='',said=[];
 var p=function(m){return pct(m).toFixed(1)},now=p(n.min);
 var g='linear-gradient(to left,#0d1438 0%,#1c2060 '+p(z.alot-40)+'%,#7a4a9c '+p(z.alot)+'%,#ff9a76 '+p((z.alot+z.netz)/2)+'%,#ffd36e '+p(z.netz)+'%,#9adcff '+p(z.netz+80)+'%,#3fa9f5 '+p(z.chatzot)+'%,#8fd3ff '+p(z.shkia-130)+'%,#ffc257 '+p(z.shkia-40)+'%,#ff6b5e '+p(z.shkia)+'%,#8a4fa0 '+p(z.tzet)+'%,#1c2060 '+p(z.tzet+50)+'%,#0d1438 100%)';
 var stars='',i,x,seed=7;for(i=0;i<60&&stars.length<2600;i++){seed=(seed*137+43)%1009;x=seed/10.09;if(!(x<pct(z.alot-15)||x>pct(z.tzet+10)))continue;seed=(seed*137+43)%1009;stars+='<u class="'+(i%5?'':'tw')+(i%3?'':' bg')+'" style="right:'+x.toFixed(1)+'%;top:'+(4+seed%30)+'px"></u>'}
 try{if(OR.did.iso()===n.iso)OR.did.times().forEach(function(t){if(DONE[t[0]]&&t[1]<=1440){marks+='<s style="right:'+p(t[1])+'%"></s>';said.push(DONE[t[0]]+' '+hhmm(t[1]))}})}catch(e){}
 var pl=nx?plain(nx.k,f,dn):'',o=orbAt(n.min,z),edge=n.min<150?' r':n.min>1290?' l':'';
 sky={z:z,f:f,holy:!!(dn.shabbat||dn.yomtov),candles:dn.erev?z.candles:null,min:n.min};
 return ui.b('times','<span class="skw"><em class="nw'+edge+'" style="right:'+now+'%">עכשיו '+hhmm(n.min)+'</em><span class="sky" style="background:'+g+'">'+stars+
   '<svg class="hill" viewBox="0 0 400 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 20V12C40 4 70 14 110 11S180 2 225 9s80 8 110 2 45-3 65 1v8Z"/></svg>'+marks+
   '<b class="orb '+(o.day?'sun':'moon')+'" style="right:'+now+'%;bottom:'+o.y+'px"></b></span>'+
   '<span class="skl"><span style="right:'+p(z.netz)+'%">זריחה '+cl(z.netz,'netz')+'</span><span style="right:'+p(z.shkia)+'%">שקיעה '+cl(z.shkia,'shkia')+'</span></span></span>'+
  '<span class="tx2">'+(nx?'<b>'+cl(nx.t,nx.k)+'</b><span>'+OR.esc(pl||nx.n)+'</span>':'<span></span>')+'</span>','arc','זמני היום: עכשיו '+hhmm(n.min)+(nx?'. '+cl(nx.t,nx.k)+' '+(pl||nx.n):'')+(said.length?'. נעשה היום: '+said.join(', '):''))
}
/* גרירה על השמיים. לחיצה רגילה נשארת לחיצה ופותחת את זמני היום */
(function(){
 var drag=null,back=0,eat=false;
 function put(a,m){var o=orbAt(m,sky.z),orb=a.querySelector('.orb'),nw=a.querySelector('.nw'),x=pct(m).toFixed(1)+'%';
  orb.className='orb '+(o.day?'sun':'moon');orb.style.right=x;orb.style.bottom=o.y+'px';
  nw.style.right=x;nw.className='nw'+(m<150?' r':m>1290?' l':'');nw.textContent=hhmm(m)}
 function home(a){if(!a.isConnected||!sky)return;put(a,sky.min);a.querySelector('.nw').textContent='עכשיו '+hhmm(sky.min);var t=a.querySelector('.tx2');if(t&&a._tx!=null){t.innerHTML=a._tx;a._tx=null}a.classList.remove('scrub');OR.skyBusy=false;if(OR.tick)OR.tick()}
 document.addEventListener('pointerdown',function(e){var k=e.target.closest&&e.target.closest('.sky'),a=k&&k.closest('.arc');if(!a||!sky)return;drag={a:a,k:k,x:e.clientX,on:false,id:e.pointerId}});
 document.addEventListener('pointermove',function(e){if(!drag||e.pointerId!==drag.id)return;
  if(!drag.on){if(Math.abs(e.clientX-drag.x)<7)return;drag.on=true;clearTimeout(back);OR.skyBusy=true;var t=drag.a.querySelector('.tx2');if(drag.a._tx==null)drag.a._tx=t.innerHTML;drag.a.classList.add('scrub');try{drag.k.setPointerCapture(e.pointerId)}catch(x){}}
  var r=drag.k.getBoundingClientRect(),m=Math.max(0,Math.min(1439,(r.right-e.clientX)/r.width*1440));
  put(drag.a,m);drag.a.querySelector('.tx2').innerHTML='<b>'+hhmm(m)+'</b><span>'+skyText(m,sky)+'</span>'});
 function end(e){if(!drag||e.pointerId!==drag.id)return;var d=drag;drag=null;if(!d.on)return;eat=true;setTimeout(function(){eat=false},350);back=setTimeout(function(){home(d.a)},3500)}
 document.addEventListener('pointerup',end);document.addEventListener('pointercancel',end);
 document.addEventListener('click',function(e){if(eat&&e.target.closest&&e.target.closest('.arc')){e.stopPropagation();e.preventDefault()}},true);
})();
/* ---------- עכשיו: כרטיס אחד ----------
   התפילה של עכשיו, התפילין כל עוד לא הונחו, ומה מיוחד בתפילה היום. כל דבר פעם אחת.
   מה שכבר נאמר לא נשאר כאן: עוברים לבא אחריו, ובסוף היום לקריאת שמע שעל המיטה.
   השעון היורד בא מהתזכורת הקבועה (OR.tefillin.state): תפילין, אחריה מנחה, אחריה ערבית. */
function nowOf(n){
 var z=n.z,early=n.min<z.alot,k=n.svc,from=n.svcFrom,till=n.svcUntil,open=n.svcOpen,after=false,rest=false,tom=E().day(E().add(n.iso,1));
 var did=function(x){return OR.did.has(x)};
 if(k==='shacharit'&&did(k)){k='mincha';from=z.minchaGedola;till=z.candles||z.shkia;after=true}
 if(k==='mincha'&&did(k)&&!tom.shabbat&&!tom.yomtov){k='arvit';from=z.tzet;till=null;after=true}
 /* אחרי ערבית: קריאת שמע שעל המיטה. ואחריה כבר מראים את שחרית של הבוקר. אף פעם לא נשארים על תפילה שנאמרה. */
 if(k==='arvit'&&did(k)){if(!OR.did.has('bed')&&!(early&&OR.store.get('did.'+E().add(n.iso,-1),{}).bed)){k='bed';from=-1;till=null}else{k='shacharit';from=early?z.netz:z.netz+1440;till=null;rest=!early&&(tom.shabbat||tom.yomtov)}after=true}
 if(k==='mincha'&&did(k)){rest=true}
 if(after)open=n.min>=from;
 var T=OR.tefillin,ts=null;try{ts=T&&T.state?T.state():null}catch(e){}
 var live=ts&&!ts.soon&&ts.id?ts:null,dn=did(k)&&k!=='shacharit'||rest;if(k==='shacharit'&&after&&!rest)dn=false;
 return {rest:rest,k:k,from:from,till:till,open:open,dn:dn,ts:ts,tef:live&&live.k==='tefillin'?live:null,same:live&&live.k===k&&open&&!dn?live:null}
}
/* התפילין בראש העמוד, מעל הכותרת, עד שלוחצים ״הנחתי״. לפני הזמן: שורה שקטה שאומרת מתי */
function tefTop(st){
 var T=OR.tefillin,e=OR.esc,f=st.tef,x=f;
 if(!x){if(!T||!T.days)return '';var n=OR.clock(),o=T.opt();if(!o.on||!o.tef||n.resting)return '';
  var d=T.days(OR.me(),o,n.iso,0,1)[0],s=d&&d.stages[0];if(!s||s.k!=='tefillin'||s.marked||T.now()<s.from0||T.now()>=s.until)return '';x={title:s.soon}}
 return '<div class="tefr top tefbar'+(x.last?' last':'')+'">'+ui.pi('tefillin',40)+ui.a('guide/tefillin','<b>'+e(x.last?x.title:'תפילין')+'</b><small>'+e(f?x.small||'':x.title||'')+'</small>','tt','תפילין: איך מניחים')+
  (f&&x.left!=null&&T.cdOn()?'<span class="cd2" data-tef role="timer" aria-live="off">'+T.fmt(x.left)+'</span>':'')+(f?ui.b('remdone:'+x.id,'הנחתי','btn sm'):'')+'</div>'}
/* התפילה של עכשיו, לכל מסך שצריך לדעת (החיפוש: ״העלו אותך חזן?״). k: shacharit, mincha, arvit או bed */
OR.nowPrayer=function(){var n=OR.clock(),s=nowOf(n);return {k:s.k,open:s.open,from:s.from,till:s.till,rest:s.rest,done:s.dn}};
function now(n,d,st){
 var cl=E().clock,e=OR.esc,T=OR.tefillin,k=st.k,dn=st.dn,open=st.open,left=st.till!=null?st.till-n.min:0,t=S[k]||'לפני השינה',u='',acts='',pl=null;
 if(dn)u='';
 else if(k==='bed')u='קריאת שמע שעל המיטה';
 else if(!open)u='אפשר מ־'+cl(st.from,k==='mincha'?'minchaGedola':k==='shacharit'?'netz':'tzet');
 else if(st.same)u=e(st.same.small||'')+(st.same.left!=null&&T.cdOn()?'<span class="cdl">נשארו <b class="cd" data-tef role="timer" aria-live="off">'+T.fmt(st.same.left)+'</b></span>':'');
 else u=st.till==null?'':'עד '+cl(st.till,'tefila')+(left<=180?' · נשארו '+OR.dur(left):'');
 if(k==='bed')acts=ui.b('did:bed',OR.i('check',15)+'קראתי','chipb');
 else if(!dn&&open)acts=ui.b(st.same?'remdone:'+st.same.id:'did:'+k,OR.i('check',15)+'התפללתי','chipb');
 try{pl=OR.prayLine?OR.prayLine(n,d):null}catch(x){}
 var endl=st.ts&&st.ts.k==='end'&&(dn||k==='bed')?'<p class="nend">'+e(st.ts.title||'')+(st.ts.small?' · '+e(st.ts.small):'')+'</p>':'';
 var plh=pl?ui.a(pl.to,'<b>בתפילה היום</b><span>'+e(pl.t)+(pl.s?'<small>'+e(pl.s)+'</small>':'')+'</span>'+OR.i('next',14),'pline'+(pl.plain?'':' sp'),'בתפילה היום: '+pl.t):'';
 /* מה שנאמר לא מוצג שוב. כשאין עוד תפילה היום (ערב שבת וחג), הכרטיס נח: ברכה, ובלי כפתור. */
 var tomw=k==='shacharit'&&st.from>=1440,from=tomw?st.from-1440:st.from;
 if(k==='shacharit'&&!open&&!dn)u=(tomw?'מחר בבוקר, ':'')+'אפשר מ־'+cl(from,'netz');
 var mw=null;if(!dn&&!open&&k!=='bed'){try{mw=OR.learnNext?OR.learnNext():null}catch(x){}}
 var go=dn?'':mw?ui.a(mw.to,'<small>בינתיים</small>'+e(mw.t),'btn lite mw','בינתיים, עד התפילה: '+mw.t):ui.a('pray/'+k,k==='bed'?'לקריאה':OR.say({plain:'להתפלל',short:'לתפילה'}),'btn');
 var tm=E().day(E().add(n.iso,1)),restT=st.ts&&st.ts.k==='end'&&st.ts.title?st.ts.title:OR.withName(E().day(n.focusIso).shabbat||tm.shabbat?'שבת שלום':tm.yomtov?'חג שמח':'יישר כוח');
 var head=dn?'<div class="nl">'+ui.pi(n.night||n.min<n.z.alot?'bed':'candles',54)+'<div class="nt"><span class="k">'+e(OR.withName('יישר כוח'))+'</span><h2 class="sm">'+e(restT)+'</h2>'+(st.ts&&st.ts.k==='end'&&st.ts.small?'<p class="u">'+e(st.ts.small)+'</p>':'<p class="u">התפילות של היום נאמרו.</p>')+'</div></div>':
  '<div class="nrow">'+ui.a('pray/'+k,ui.pi({shacharit:'morning',mincha:'mincha',arvit:'arvit',bed:'bed'}[k],54)+'<span class="nt"><span class="k">'+(k==='bed'?'לפני השינה':open?'עכשיו':'התפילה הבאה')+'</span><h2'+(k==='bed'?' class="sm"':'')+'>'+(k==='bed'?'קריאת שמע שעל המיטה':t)+'</h2>'+(u&&k!=='bed'?'<span class="u">'+u+'</span>':'')+'</span>','nl','לפתוח: '+(k==='bed'?'קריאת שמע שעל המיטה':t))+'<div class="na">'+go+acts+'</div></div>';
 if(dn)endl='';
 var body=safe(function(){return OR.hil?OR.hil.rows(n,d):''})+(off('now')?'':head+endl)+(off('pline')?'':plh)+(off('arc')?'':arc(n));
 return body?'<section class="now n2" aria-label="עכשיו">'+body+'</section>':''
}
/* קיצורים: שלושה שצריך כל היום, בסדר שבו פוגשים אותם (לפני האוכל, אחריו, ואשר יצר),
   והרביעי משתנה לפי השעה והיום: הבדלה במוצאי שבת, נרות בערב שבת, נרות חנוכה, ספירת העומר, הלל.
   כשאין משהו מיוחד, הרביעי הוא מה שהאדם עצמו פותח הכי הרבה, ואם אין: תפילת הדרך. */
function quick(n){
 var me=OR.me(),f=me.g==='f',z=n.z,dn=E().day(n.iso),tom=E().day(E().add(n.iso,1)),night=n.min>=z.tzet,c=null;
 var q=[['bless','fig','מה מברכים'],['pray/birkat','bread','ברכת המזון'],['pray/asher','wash','אשר יצר']];
 if(dn.weekday===6&&night&&!tom.yomtov)c=['pray/havdala','havdala','הבדלה'];
 else if(dn.erev&&n.min>=z.chatzot&&(f||/^(single|widowed|divorced)$/.test(me.life||'')))c=['pray/candles','candles','הדלקת נרות'];
 else if(dn.weekday===5&&f&&!dn.yomtov)c=['pray/challah','challah','הפרשת חלה'];
 else if((dn.chanukah&&n.min>=z.minchaKetana||tom.chanukah&&night)&&dn.weekday!==6)c=['pray/chanukah','candle2','נרות חנוכה'];
 else if(night&&tom.omer)c=['pray/omer','sheaf','ספירת העומר'];
 else if((dn.rosh||dn.chanukah||dn.chol)&&n.min>=z.alot&&n.min<z.chatzot&&!dn.shabbat)c=['pray/hallel','crownharp','הלל'];
 var live=!!c;if(!c&&OR.use){var u=OR.use.top(q.map(function(x){return x[0]}));if(u)c=['pray/'+u.k,OR.prayIcon?OR.prayIcon(u.k):'siddur',u.t]}
 q.push(c||['pray/way','road','תפילת הדרך']);
 return '<nav class="quick q2" aria-label="קיצורים">'+q.map(function(x,i){return ui.a(x[0],ui.pi(x[1],40)+'<span>'+OR.esc(x[2])+'</span>',i===3&&live?'now':'')}).join('')+'</nav>'
}
/* ---------- הדרך של היום ---------- */
/* הדרך הולכת לפי היום של האדם (OR.did.iso): גם אחרי השקיעה, וגם אחרי חצות, זה עדיין אותו יום עד השינה */
OR.dayPath=function(n){
 var iso=OR.did.iso(),d=E().day(iso,{walled:OR.me().walled}),m=iso===n.iso?n.min:n.min+1440,me=OR.me(),f=me.g==='f',look=A.lookKey(me.father),t=OR.tone(),z=n.z,cl=E().clock,a=[],holy=d.shabbat||d.yomtov,sd=OR.studyLine?OR.studyLine(n,d):null;
 var add=function(k,i,t,s,to,at,till){a.push({k:k,i:i,t:t,s:s,to:to,at:at,till:till})};
 add('wake','dawnbook',f?'מודה אני וברכות השחר':'מודה אני וברכות השחר',f?'לפתוח את היום בתודה':'נטילת ידיים, אשר יצר וברכות התורה','pray/morning',z.alot,z.chatzot);
 if(!f&&!holy&&!d.chol&&!d.tisha)add('tefillin','tefillin',(me.life==='single'&&me.rite!=='edot'&&me.father!=='yekke'?'תפילין':'טלית ותפילין'),'מ־'+cl(z.misheyakir,'misheyakir'),'pray/prep',z.misheyakir,z.shkia);
 add('shacharit','morning',f?'תפילת הבוקר':'שחרית',f?'לפי המנהג שלך, קצרה או מלאה':'שמע עד '+cl(z.shmaGRA,'shmaGRA')+' · תפילה עד '+cl(z.tefila,'tefila'),'pray/shacharit',z.netz,z.chatzot);
 add('learn','books',look==='chabad'?'חומש, תהילים ותניא':look==='lita'?'סדר לימוד':f?'הלכה אחת לבית':'הלימוד של היום',sd?sd.s:look==='chabad'?'השיעור היומי של חב״ד':f?'דקה שמחזיקה יום שלם':'הלכה, משנה ודף',look==='chabad'?'learn/chitas':f?'halacha':'learn',z.netz+70);
 if(d.weekday===5&&f)add('challah','challah','הפרשת חלה','עם תפילה על הבית','pray/challah',z.netz+120);
 add('moment','lampbook',t==='short'?'רגע של מוסר':'רגע של אמונה',t==='short'?'סיפור קצר, דקה':'סיפור קצר לפני שממשיכים','moment',z.netz+150);
 if(f||me.life){var hl=OR.heartLine();add('home','heart',hl[0],hl[1],'petitions',z.chatzot-60)}
 add('mincha','mincha','מנחה','עד '+cl(z.shkia,'shkia'),'pray/mincha',z.minchaGedola,z.tzet);
 if(d.erev&&d.weekday===5)add('candles','candles','הדלקת נרות',f?'והתפילה שאחרי הנרות':'לפני כניסת השבת','pray/candles',z.candles,z.shkia);
 if(look==='breslov')add('hitbodedut','olive','התבודדות','לדבר עם בורא עולם במילים שלי','guide/hitbodedut',z.minchaKetana);
 add('tehillim','harp','תהילים של היום',sd&&sd.ps||'לפי ימי החודש','psalms/today',z.minchaKetana+20);
 if(OR.mine&&(OR.mine.get()||{}).tikun)add('tikun','crownharp','התיקון הכללי','עשרת המזמורים, ברצף','psalms/tikun',z.minchaKetana+21);
 add('arvit','arvit','ערבית','מ־'+cl(z.tzet,'tzet'),'pray/arvit',z.tzet);
 add('bed','bed','קריאת שמע שעל המיטה',t==='short'?'וחשבון נפש קצר':'לסגור את היום בשלום','pray/bed',z.tzet+150);
 /* רק מה שהאדם קיבל על עצמו (OR.mine). מי שעוד לא בחר רואה הזמנה לבחור, לא רשימה שאחרים קבעו לו */
 if(OR.mine&&OR.mine.get()){a=a.filter(function(x){return OR.mine.has(x.k)});if(OR.mine.has('hitbodedut')&&!a.some(function(x){return x.k==='hitbodedut'}))a.push({k:'hitbodedut',i:'olive',t:'התבודדות',s:'לדבר עם בורא עולם במילים שלי',to:'guide/hitbodedut',at:z.minchaKetana});a.sort(function(x,y){return x.at-y.at})}
 a.forEach(function(x){x.done=OR.did.has(x.k);x.gone=!x.done&&x.till!=null&&m>x.till;x.past=m>x.at});
 var i=a.findIndex(function(x){return x.k===n.svc}),cur=-1,j;for(j=0;j<a.length;j++)if(!a[j].done&&!a[j].gone&&a[j].at<=m+20)cur=j;if(i>=0&&!a[i].done&&n.svcOpen&&!(n.min<z.alot&&iso===n.iso))cur=i;if(cur<0)cur=a.findIndex(function(x){return !x.done&&!x.gone});if(cur>=0)a[cur].is=true;
 return a
};
/* הדבר הבא בדרך, אחרי מה שסיימנו עכשיו */
OR.dayNext=function(k){var p=OR.dayPath(OR.clock()),i=p.findIndex(function(x){return x.k===({morning:'wake',prep:'tefillin'}[k]||k)}),l=p.filter(function(x,j){return j>i&&!x.done&&!x.gone&&x.past});return l[0]||null};
function day(n,st){
 /* מה שנעשה יורד מהדרך, ומה שמופיע בכרטיס "עכשיו" לא חוזר כאן. "כל היום" מראה הכול, ושם אפשר לבטל סימון. */
 var hide={};if(st){if(!off('now'))hide[st.k]=1;if(st.tef)hide.tefillin=1}
 if(OR.mine&&!OR.mine.get()&&!OR.mine.deep())return OR.mineInvite();
 var p=OR.dayPath(n),done=p.filter(function(x){return x.done}).length,all=OR.store.get('dayopen',false),rest=p.filter(function(x){return !x.done&&!x.gone}),left=rest.filter(function(x){return !hide[x.k]}),ci=left.findIndex(function(x){return x.is}),show=all?p:left.length<=4||ci<=2?left.slice(0,4):left.slice(0,2).concat(left.slice(ci-1,ci+1));
 var row=function(x){return '<div class="st'+(x.done?' done':'')+(x.is&&!hide[x.k]?' is':'')+'" data-k="'+x.k+'">'+ui.a(x.to,ui.pi(x.i,46)+'<span class="rt"><b>'+OR.esc(x.t)+'</b><small>'+OR.esc(x.s)+'</small></span>'+(x.past?'':'<span class="re">'+E().clock(x.at,x.k==='candles'?'candles':x.k==='arvit'?'tzet':x.k==='mincha'?'minchaGedola':undefined)+'</span>'),'sa')+ui.b('did:'+x.k,OR.i('check',17),'dt',(x.done?'לבטל סימון: ':'לסמן שנעשה: ')+x.t,' aria-pressed="'+!!x.done+'"')+'</div>'};
 var fin=!rest.length&&done?'<p class="dayfin">'+ui.pi('bed',40)+'<span>'+OR.esc(OR.withName?OR.withName('הדרך של היום הושלמה'):'הדרך של היום הושלמה')+'. יישר כוח.</span></p>':'';
 return ui.sec('הדרך של היום','<div class="day">'+show.map(row).join('')+'</div>'+(all?'':fin),
 {end:ui.b('mine','קיבלתי על עצמי','more')+(p.length>4?ui.b('dayopen',all?'רק מה שנשאר':'כל היום','more'):''),sub:!p.length?'עוד לא נבחר כלום. לוחצים על ״קיבלתי על עצמי״ ובוחרים.':!show.length&&rest.length?'מה שקיבלת על עצמך מחכה למעלה, בכרטיס.':done&&rest.length?(done===1?'נעשה דבר אחד מתוך ':'נעשו '+done+' מתוך ')+p.length+'.':!done&&show.length&&!OR.store.get('dayused',false)?'כשמסיימים, לוחצים על העיגול והשורה יורדת מהרשימה.':''})
}
OR.act.did=function(k){var was=OR.did.has(k),x=(OR.dayPath(OR.clock()).filter(function(y){return y.k===k})[0]||{}).t||'';
 var el=document.querySelector('.day .st[data-k="'+k+'"]');
 var go=function(){OR.did.set(k,was?false:1);OR.store.set('dayused',true);redo();if(!was)OR.toast('נעשה'+(x?': '+x:''),['ביטול','undid:'+k]);if(!was&&k==='shacharit'&&OR.askTef)OR.askTef()};
 if(!was&&el&&!OR.store.get('dayopen',false)&&!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)){el.classList.add('going');setTimeout(go,260)}else go()};
OR.act.undid=function(k){OR.did.set(k,false);OR.$('#toast').className='';redo()};
OR.act.dayopen=function(){OR.store.set('dayopen',!OR.store.get('dayopen',false));redo()};

/* ---------- הבית שלי ---------- */
var side='father';
function hilulot(d,ids){var h=OR.sets.hilulot;if(!h)return [];var out=[],i;for(i=0;i<9&&out.length<4;i++){var x=E().day(E().add(d.iso,i));h.on(x).forEach(function(r){if(ids&&!(r.c||[]).some(function(c){return ids[c]}))return;out.push({r:r,in:i,d:x})})}return out}
/* הבית של אבא כולל גם את החסידות שנבחרה בנפרד (me.court) */
OR.family=function(id){var c=OR.sets.communities,o={},me=OR.me();function add(i){var x=c&&c.byId[i];if(!x)return;o[i]=1;c.list.forEach(function(y){if(y.parent===i)o[y.id]=1});if(x.parent)o[x.parent]=1;if(x.group==='hasidut')o.hasid=1}
 add(id);if(id&&id===me.father&&me.court)add(me.court);return o};
/* גדולי הבית: רק מי שבאמת מהבית, לפי הרשימה של הקהילה. רבותינו שכל ישראל לומדים מהם אינם נספרים לבית אחד */
OR.greats=function(id){var c=OR.community(id),P=OR.sets.people,s={},o=[];if(!c||!P)return o;function add(p){if(p&&!s[p.id]){s[p.id]=1;o.push(p)}}(c.greats||c.sages||[]).forEach(function(i){add(P.byId[i])});P.list.forEach(function(p){if(p.lvl>1&&/^(acharonim|recent)$/.test(p.era)&&(p.c||[]).indexOf(id)>=0&&(p.c||[]).length<5)add(p)});return o};
function house(n,d){
 var me=OR.me(),two=!!me.mother&&me.mother!==me.father,id=side==='mother'&&two?me.mother:me.father,c=OR.community(id);if(!c)return '';
 var hs=OR.store.get('hil.off',false)?[]:hilulot(d,OR.family(id)),se=OR.sets.seasons?OR.sets.seasons.now(d,id,me.g):[],P=OR.sets.people;
 var rows=hs.slice(0,2).map(function(x){var p=P&&P.byId[x.r.p]||{id:x.r.p,n:x.r.n,s:x.r.n,era:'acharonim',c:x.r.c};return ui.row({to:'person/'+x.r.p,icon:OR.seal(p,{size:44}),over:'הילולא (יום הפטירה) '+(x.in===0?'היום':x.in===1?'מחר':x.in===2?'בעוד יומיים':'בעוד '+x.in+' ימים')+' · '+OR.gem(x.r.d)+' ב'+x.r.m,t:p.n||x.r.n,s:who(p,x.r,c,id)})});
 /* מי שחיבר קרוב בעץ שלו: כל יום צדיק אחר מהמשפחה, אם אין כזה כבר בשורות */
 var K=P&&OR.myKin?OR.myKin():{},kf=Object.keys(K).filter(function(i){return K[i].fam&&!hs.slice(0,2).some(function(x){return x.r.p===i})});
 if(kf.length){var kp=P.byId[kf[Math.floor(Date.parse(d.iso)/864e5)%kf.length]];rows.push(ui.row({to:'person/'+kp.id,icon:OR.seal(kp,{size:44}),over:'מהמשפחה שלך',t:kp.s||kp.n,s:kp.lead}))}
 if(rows.length<2)se.slice(0,1).forEach(function(x){rows.push(ui.row({to:x.path||'community/'+id,icon:ui.pi('grape',44),over:'לימוד לעונה',t:x.t,s:x.b}))});
 return ui.sec('הבית שלי',ui.a('community/'+id,A.houseSeal(id,58)+'<span class="ht2"><b>'+OR.esc(houseName(c))+'</b><small>'+OR.esc(c.line||c.intro&&c.intro.split('.')[0]+'.'||'')+'</small></span>'+OR.i('next',16),'hn3','לעמוד '+c.n)+ui.rows(rows),
  {cls:'hs2',end:two?ui.seg('side',[['father','בית אבא'],['mother','בית אמא']],side):''})
}
/* מי הצדיק, ומה הקשר שלו לבית */
function who(p,r,c,id){
 var t=r.c||[],a=[];if(p.s&&p.n&&p.n.indexOf(p.s)<0)a.push((p.g==='f'?'נקראת ':'נקרא ')+p.s);
 if(c.group==='hasidut'&&t.indexOf('edot')<0){if(id!=='hasid'&&t.indexOf(id)>=0)a.push('מצדיקי '+c.n);else if(t.indexOf('hasid')>=0)a.push('מצדיקי החסידות')}
 return [a.join(', '),p.lead||''].filter(Boolean).join('. ').replace(/\.\. /g,'. ')
}
function houseName(c){return c.home||(c.group==='hasidut'?'חצר '+c.n:'הבית מ'+c.n)}OR.houseName=houseName;
OR.act.side=function(v){side=v;redo()};
/* ---------- עוד בשבילך: שלושה דברים שתמיד שם, בשורה אחת כל אחד ---------- */
function more(lv){
 var g=OR.groups&&OR.groups.mine?OR.groups.mine():[],rows=g.slice(0,1).map(function(x){return ui.row({to:'group/'+x.code,icon:ui.pi('envelopes',44),t:x.heading||x.title,s:x.line||''})});
 rows.push(ui.row({to:'together',icon:ui.pi('circle',44),t:g.length?'לחלק עוד תהילים':'קוראים תהילים יחד',s:'מחלקים את הספר בין כולם, ושולחים בוואטסאפ'}));
 if(OR.treeDays)rows.push(ui.row({to:'tree',icon:ui.pi('olive',44),t:'העץ שלי',s:'המשפחה, וימי האזכרה של יקירינו. נשמר רק אצלך'}));
 if(lv==='light')rows.unshift(ui.row({to:'moment',icon:ui.pi('lampbook',44),t:'רגע של אמונה',s:'ציור שקט, משפט חיזוק וסיפור קצר'}));
 if(lv!=='deep')rows.push(ui.row({to:'hard',icon:ui.pi('heart',44),t:'כשקשה לי',s:'מילה טובה, פרק תהילים וסיפור'}));

 return ui.sec('עוד בשבילך',ui.rows(rows))
}
/* ---------- סיפור ---------- */
OR.tale=function(s,o){o=o||{};return ui.a('story/'+s.id,A.pic(s.pic||A.scene(s.scene,s.id,1),{small:1})+'<span><b>'+OR.esc(s.t)+'</b><small>'+OR.esc(o.sub||[s.who1,s.mins?s.mins+' דק׳':''].filter(Boolean).join(' · '))+'</small></span>','tale '+(o.cls||''))};
function tale(d){
 var s=OR.sets.stories;if(!s)return '';var a=s.pick(OR.me(),d,1);if(!a.length)return '';
 return ui.sec(OR.say({plain:'סיפור להיום',short:'מעשה קצר',warm:'סיפור שמחמם את הלב',hasid:'מעשה של צדיקים'}),OR.tale(a[0],{cls:'big'}),{more:['stories','עוד סיפורים']})
}

/* מי שקיבל על עצמו מעט מקבל קודם חיזוק: שני סיפורי אמונה וביטחון, ולא רשימת לימוד */
var FAITH=['ביטחון','אמונה','תקווה','כשקשה','חיזוק','נחמה','השגחה','הודיה'];
/* ללמדן: סוגיה אחת במקומה בגמרא, הדף היומי והלכה עם המקור. בלי סיפורים */
function iyun(n,d){
 var I=OR.sets.iyun,H=OR.sets.halacha,rows=[],st=null,x;try{st=E().studyDays(OR.did.iso())}catch(e){}
 if(I&&I.list.length){var rc=OR.store.get('rc',{})||{},key=function(y){return y.to.split('/').slice(0,3).join('/')},l=I.list.filter(function(y){return !rc[key(y)]});if(!l.length)l=I.list;
  x=l.map(function(y){return [OR.shuffle?OR.shuffle(y.to,d.iso):y.to,y]}).sort(function(a,b){return a[0]<b[0]?-1:1})[0][1];
  rows.push(ui.row({to:x.to,icon:ui.pi('books',46),over:'סוגיה להיום · '+x.s,t:x.t,s:x.q||''}))}
 if(st&&st.daf)rows.push(ui.row({to:st.daf.path,icon:ui.pi('scroll',46),over:'הדף היומי',t:st.daf.t,s:'עם רש״י ומילה במילה'}));
 var h=H&&H.today(d.iso);if(h)rows.push(ui.row({to:'halacha/'+h.id,icon:ui.pi('greenbook',46),over:'הלכה'+(h.topic?' · '+h.topic:''),t:h.t,s:OR.halHint?OR.halHint(h):''}));
 return rows.length?ui.sec('סוגיה, דף והלכה להיום',ui.rows(rows),{more:I&&I.list.length?['iyun','כל הסוגיות']:['learn','הלימוד של היום']}):''
}
function faith(d){
 var S=OR.sets.stories;if(!S)return '';var me=OR.me(),seen=OR.store.get('read',{});
 var l=S.list.filter(function(s){return (!s.who||s.who==='all'||s.who===me.g)&&(s.tags||[]).some(function(t){return FAITH.indexOf(t)>=0})}),fr=l.filter(function(s){return !seen[s.id]});if(fr.length>=2)l=fr;
 /* הראשון מהבית שלי כשיש, השני מכל ישראל: ברסלב, חב״ד, כל העדות. שום דבר לא חסום למי שמתחזק */
 var F={};try{F=Object.assign({},OR.family(me.father),me.mother?OR.family(me.mother):{})}catch(e){}
 var own=function(s){return (s.c||[]).some(function(k){return F[k]})};
 l=l.map(function(s){return [OR.shuffle?OR.shuffle(s.id,d.iso):s.id,s]}).sort(function(a,b){return a[0]<b[0]?-1:1}).map(function(x){return x[1]});
 var a1=l.filter(own)[0]||l[0],a2=l.filter(function(s){return s!==a1&&!own(s)})[0]||l.filter(function(s){return s!==a1})[0];l=[a1,a2].filter(Boolean);if(!l.length)return '';
 return ui.sec('סיפורי אמונה וביטחון',l.map(function(s,i){return OR.tale(s,{cls:i?'':'big'})}).join(''),{sub:'צעד אחד ביום, והלב מתחזק.',more:['stories/emuna','עוד סיפורים']})
}
/* ההקדשה של הסידור כולו, בנוסח המקורי שלו */
OR.dedication=function(){return '<section class="ded"><b>בשם ה׳ נעשה ונצליח · הכול לשם שמיים</b><p>לרפואה, להצלחה ולזרע של קיימא לכלל עמך ישראל</p><p>ובפרט לרפואתם ולהצלחתם של מו״ר אבי,<br><strong>רבי יצחק בן מרגלית לוי הי״ו</strong><br>ושל אמי מורתי, <strong>מרת תמר בת עזיזה הי״ו</strong></p><i class="dl"></i><b>לעילוי נשמת ולזכות יקירינו</b><ul>'+
 ['רבי עזרא אברהם בן בהיה בוליסה','עזיזה בת אישה','חדווה בת מיכל מסעודה','רבי חיים בן חממה','שלמה בן מרגלית','זוהרה בת אסתר','דוד בן סולטנה','אתי בת זוהרה','ניסים בן איווט פורטונה'].map(function(x){return '<li>'+x+'</li>'}).join('')+'</ul><small>בשאר כל נפטרי עמך ישראל</small></section>'};
var body=null;
/* כל אחד בוחר מה יופיע בעמוד הבית ובאיזה סדר. מה שלא נבחר מחכה ב״עוד להיום״, ולא נעלם */
var DEFP=['quick','points','day','story'],EXTRA=['compass','psalms/today','shira','book/letter','psalms/tikun','maaser','bless','dreams','learn','guides','moment','tree','mitzvot'],pickRe=null;
function picked(){return OR.store.get('homepick',null)||defs()}
/* ברסלב: התיקון הכללי נאמר אצל רבים כל יום, ולכן הוא מחכה בעמוד הבית */
function defs(){var l=DEFP.slice(),me=OR.me();if(OR.ilui&&OR.ilui.on())l.splice(1,0,'ilui');if([me.father,me.mother,me.court].some(function(c){return c&&A.lookKey(c)==='breslov'})&&!(OR.mine&&(OR.mine.get()||{}).tikun))l.splice(1,0,'to:psalms/tikun');return l}
function tool(id){return id==='psalms/today'?['psalms/today','harp','תהילים של היום','לפי יום בחודש']:(OR.tools||[]).filter(function(y){return y[0]===id})[0]}
function secs(n,d,st,lv,deep){
 var o={quick:['קיצורים: ברכת המזון, אשר יצר ועוד',function(){return quick(n)}],points:['מה מיוחד היום',function(){return OR.pointsBox&&OR.pointsBox(n,d)}],
  day:['הדרך של היום: מה שקיבלתי על עצמי',function(){return OR.mine&&(OR.mine.get()||deep)?day(n,st):''}],
  story:[deep?'לימוד בעיון':'סיפור',function(){return deep?iyun(n,d):lv==='light'?faith(d):tale(d)}],
  ilui:['משנה לעילוי נשמה',function(){return OR.ilui&&OR.ilui.card()}],
  daily:['הלכה ושאלה',function(){return deep?'':OR.dailyBox&&OR.dailyBox(n,d)}],house:['הצדיקים של הבית',function(){return house(n,d)}],
  more:['תהילים יחד ועוד',function(){return more(deep?'deep':lv)}]};
 return o}
var names={};
function secHtml(o,id){if(off(id))return '';if(o[id])return safe(o[id][1]);var t=id.indexOf('to:')===0&&tool(id.slice(3));return t?'<div class="in hpin">'+ui.row({to:t[0],icon:ui.pi(t[1],46),t:t[2],s:t[3],end:t[0]==='psalms/tikun'&&OR.did.has('tikun')?OR.i('check',18):null})+'</div>':''}
function hrest(o,n,deep,list){
 var left=['daily','house','story','points','quick','day','more'].filter(function(k){return list.indexOf(k)<0&&!off(k)}),on=OR.store.get('homeopen','')===n.iso;
 if(!left.some(function(k){return secHtml(o,k)}))return '';
 return ui.b('homeopen','<span><b>'+(on?'להסתיר':'עוד להיום')+'</b>'+(on?'':'<small>'+['daily','house','story','more'].filter(function(k){return left.indexOf(k)>=0&&!(k==='daily'&&deep)}).map(function(k){return o[k][0]}).slice(0,3).join(', ')+'</small>')+'</span>'+OR.i('next',18),'hmore'+(on?' on':''),null,' aria-expanded="'+on+'"')+
 (on?'<div class="hrest">'+left.map(function(k){return secHtml(o,k)}).join('')+(OR.mine&&!OR.mine.get()&&!deep?safe(function(){return OR.mineInvite()}):'')+safe(function(){return OR.askMe()})+'</div>':'')
}
function pickName(id){if(names[id])return names[id];var t=id.indexOf('to:')===0&&tool(id.slice(3));return t?t[2]:''}
function shown(){return picked().filter(function(id){return pickName(id)&&!off(id)})}
function pickBody(){var p=shown(),chip=function(id){return p.indexOf(id)<0&&pickName(id)?ui.b('hpadd:'+id,'+ '+OR.esc(pickName(id)),'chip'):''};
 return '<p class="sub" style="margin-bottom:8px">התפילה של עכשיו תמיד ראשונה. כאן בוחרים מה בא אחריה.</p>'+p.map(function(id,i){return OR.arr.item(pickName(id),'hpmv',i,p.length,true)}).join('')+
 '<h3 class="arrh">להוסיף לעמוד הבית</h3><div class="chips">'+Object.keys(names).map(chip).join('')+EXTRA.map(function(x){return chip('to:'+x)}).join('')+'</div>'+(OR.store.get('homepick',null)?'<p style="margin-top:14px">'+ui.b('hpreset','לחזור לעמוד הרגיל','more')+'</p>':'')+'<p style="margin-top:14px">'+ui.b('hpall','להדליק ולכבות כל דבר בהגדרות','more')+'</p>'}
OR.act.hpall=function(){OR.closeSheet();OR.go('settings/show')};
OR.act.homepick=function(){pickRe=OR.arr.open('מה יופיע בעמוד הבית',pickBody)};
OR.act.hpadd=function(id){OR.homeSet(id,true);var p=picked().slice();if(p.indexOf(id)<0)p.push(id);OR.store.set('homepick',p);if(pickRe)pickRe()};
OR.act.hpmv=function(v){var a=v.split(':'),p=shown(),i=+a[0];if(a[1]==='x')p.splice(i,1);else{var j=i+ +a[1];if(j<0||j>=p.length)return;var x=p[i];p[i]=p[j];p[j]=x}OR.store.set('homepick',p.concat(picked().filter(function(id){return off(id)&&p.indexOf(id)<0})));if(pickRe)pickRe()};
OR.act.hpreset=function(){OR.store.del('homepick');if(pickRe)pickRe()};
OR.act.homeopen=function(){var i=OR.clock().iso;OR.store.set('homeopen',OR.store.get('homeopen','')===i?'':i);redo()};
/* חלק אחד שנכשל לא מפיל את כל הבית */
function safe(f){try{return f()||''}catch(e){console.error(e.stack||e);return ''}}
function html(){
 var me=OR.me(),n=OR.clock(),d=E().day(n.focusIso,{walled:me.walled}),L=A.look(me.father),lt=A.light(n.min,n.z),ev=d.events.slice(0,2),city=E().cities.find(function(c){return c.id===me.city})||{n:''};
 var st=nowOf(n),lv=OR.mine?OR.mine.level():'steady',deep=!!(OR.mine&&OR.mine.deep());
 var sub=[d.weekday===6?'':'יום '+['ראשון','שני','שלישי','רביעי','חמישי','שישי'][d.weekday],ev.length?ev.join(' · '):d.parasha?'פרשת '+d.parasha:'',city.n].filter(Boolean).join(' · ');
 var o=secs(n,d,st,lv,deep),list=picked();names={};Object.keys(o).forEach(function(k){names[k]=o[k][0]});var hs=list.map(function(k){return secHtml(o,k)}).filter(Boolean),k=!OR.store.get('homepick',null)?hs.length-1:Math.ceil(hs.length/2),ca=hs.slice(0,k),cb=hs.slice(k);
 return '<div class="homepage">'+safe(function(){return tefTop(st)})+'<div class="hero h3" style="--lt:'+lt.top+';--ln:'+(lt.n*.62).toFixed(2)+';--lg:'+lt.g+'">'+A.pic(A.today(me,d,n),{eager:1})+'<i class="lt"></i><i class="lg"></i><i class="sh"></i>'+
 '<div class="ht"><span class="logo">'+ui.pi('logo-main',26)+'הסידור היומי שלי</span><span class="hi">'+ui.bg(22)+ui.a('search',OR.i('search',22),'ib','חיפוש')+(off('cal')?'':ui.a('calendar',OR.i('calendar',22),'ib','לוח'))+'</span></div>'+
 '<div class="hd"><div class="hello">'+OR.esc(OR.withName(hello(n,E().day(n.iso))))+'</div><h1>'+(n.after?'ליל ':'')+OR.esc(d.hebrew.d+' ב'+d.month)+'</h1><p>'+OR.esc(sub)+'</p><div class="hbtns">'+ui.b('times',OR.i('clock',18)+'<span>זמני היום</span>','hb','כל זמני היום')+ui.a('settings',OR.i('settings',18)+'<span>הגדרות</span>','hb','הגדרות: מה יופיע בעמוד, תזכורות ותפילה')+'</div></div></div><div class="band"></div>'+
 '<div class="homegrid"><div class="ca">'+safe(function(){return now(n,d,st)})+safe(function(){var w=OR.whisper&&OR.whisper(n,E().day(n.iso,{walled:me.walled}));return w?'<div class="whl">'+w+'</div>':''})+safe(function(){return off('later')?'':OR.later.home()})+ca.join('')+safe(function(){return OR.askPush&&OR.askPush()||''})+'</div><div class="cb">'+cb.join('')+hrest(o,n,deep,list)+'</div></div><p class="in arrl">'+ui.b('homepick',OR.i('settings',16)+'לבחור מה יופיע כאן','more')+'</p>'+(off('share')?'':'<a class="shin" target="_blank" rel="noopener" aria-label="לשתף את הסידור בוואטסאפ" href="https://wa.me/?text='+encodeURIComponent('הסידור היומי שלי: תפילות היום, תהילים, מה מברכים ועוד. בחינם, בלי פרסומות, לשם שמיים.\n'+((OR.config&&OR.config.site)||'https://sidur-or-yomi.github.io'))+'">'+OR.i('share',17)+'<span>לשתף את הסידור</span></a>')+safe(OR.dedication)+'</div>'+safe(function(){return !off('install')&&OR.installBtn&&OR.installBtn()})
}
function redo(){if(!body)return;var t=document.createElement(body.nodeName);t.innerHTML=html();[].slice.call(body.attributes).forEach(function(x){t.setAttribute(x.name,x.value)});OR.arr.morph(body,t)}
OR.tick=function(){if(OR.cur().path==='home'&&body&&!OR.$('#sheet').open&&!OR.skyBusy)redo()};
/* המסך עולה מיד. מה שעוד יורד מהרשת (סיפורים, הלכה, גדולי העדה) מצטרף למטה כשהוא מגיע */
OR.screen('home',function(){var full=false,rest=Promise.all(['hilulot','seasons','people','stories','halacha','qa','bedtime','iyun'].map(function(x){return OR.need(x).catch(function(){})})).then(function(){full=true});
 return OR.need('communities').then(function(){return Promise.race([rest,new Promise(function(ok){setTimeout(ok,450)})])}).then(function(){if(!full)rest.then(function(){if(body)redo()});return {t:'היום',tab:'home',html:html(),trail:false,after:function(r){body=r;if(!OR.sets.housestudy)OR.need('housestudy').then(function(){if(OR.tick)OR.tick()}).catch(function(){})},leave:function(){body=null}}})});
})();
