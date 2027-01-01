/* סידור: כל התפילות במקום אחד, והקריאה עצמה. */
(function(){
'use strict';
var ui=OR.ui,A=OR.art,E=OR.esc,visit={};
var en=function(){return OR.engine};
OR.ctx=function(iso,x){var m=OR.me();return Object.assign({life:m.life||'',kids:!!m.kids,iso:iso,rite:m.want&&!/^(edot|ash|sf)$/.test(m.want)&&visit.strict?m.want:m.rite,gender:m.g,mode:visit.mode||m.mode,minyan:visit.minyan==null?m.minyan&&m.g!=='f':visit.minyan,city:m.city,walled:m.walled,fasting:!!visit.fasting,meal:visit.meal||[],opts:visit.opts||{},packs:OR.packNow},x||{})};
OR.prayIcon=function(k){return ICON[k]||'siddur'};
var ICON={morning:'dawnbook',prep:'tefillin',shacharit:'morning',mincha:'mincha',arvit:'arvit',musaf:'shul',birkat:'bread',mein:'cake',nefashot:'water',asher:'washgold',bed:'bed',way:'road',shema:'siddur',candles:'candles',challah:'challah',kiddush:'cup',havdala:'havdala',hallel:'crownharp',omer:'sheaf',lulav:'myrtle',food:'fig',gomel:'rainbow',kelim:'washcup',maaser:'grape',mezuza:'gate',maakeh:'city',sheva:'redribbon',brit:'chair',pidyon:'gift',eliyahu:'lampscroll',zechirot:'parchment',ikkarim:'greenbook',manna:'tablebread',chatzot:'night',levana:'moon',kiddushDay:'grape',megilla:'scroll',chanuka:'candle2',ilanot:'almond',eruv:'tablebread',chametz:'candle2',tikun:'harp',vidui:'heart',kaparot:'heart',zemirot:'lyre',zemirotDay:'harp',shlishit:'tablebread',melave:'havdala',yizkor:'candle2',tal:'water',geshem:'storm'};
OR.screen('siddur',function(){return Promise.all([OR.need('communities'),OR.need('guides').catch(function(){})]).then(function(){
 var me=OR.me(),n=OR.clock(),iso=n.svcIso,c=en().catalog?en().catalog(OR.ctx(n.focusIso)):{},G=OR.sets.guides;
 function r(x){return ui.row({to:'pray/'+x.key,icon:ui.pi(ICON[x.key]||'siddur',46),t:x.title,s:x.unsupported&&TMP[me.rite]?'בינתיים ב'+TMP[me.rite][1]:x.sub||'',end:!REP.test(x.key)&&OR.did.has(x.key)?OR.i('check',18):null})}
 var svc=['shacharit','mincha','arvit'].map(function(k){var on=k===n.svc;var did=OR.did.has(k);return ui.a('pray/'+k,ui.pi(ICON[k],64)+'<b>'+OR.SVC[k]+'</b><small>'+(k==='shacharit'?'עד '+en().clock(n.z.tefila,'tefila'):k==='mincha'?en().clock(n.z.minchaGedola,'minchaGedola')+' עד '+en().clock(n.z.shkia,'shkia'):'מ־'+en().clock(n.z.tzet,'tzet'))+'</small>'+(did?'<em class="ok">'+OR.i('check',14)+'נאמרה</em>':on?'<em>'+(n.svcOpen?'עכשיו':'בקרוב')+'</em>':''))}).join('');
 /* שלוש התפילות, מה שמתאים לשעה הזאת, וחמש קבוצות סגורות. מי שפתח קבוצה מוצא אותה פתוחה כשהוא חוזר מתפילה */
 var bl=(c.bless||[]).filter(function(x){return x.key!=='food'}),daily=function(x){return /^(birkat|mein|nefashot|asher)$/.test(x.key)},fam=function(x){return /^(gomel|challah|kelim|maaser|mezuza|maakeh|sheva|brit|pidyon)$/.test(x.key)};
 var night=(c.night||[]).concat((c.today||[]).filter(function(x){return !/^(shacharit|mincha|arvit)$/.test(x.key)})),order=['morning','prep','shema','musaf','hallel','omer','bed','way'];night.sort(function(a,b){return order.indexOf(a.key)-order.indexOf(b.key)});
 var all={};[night,c.shabbat||[],c.special||[],bl].forEach(function(l){l.forEach(function(x){all[x.key]=x})});
 var td=en().day(n.iso),z=n.z,m=n.min,dark=m>=z.tzet||m<z.alot,want=(td.weekday===6||td.yomtov)&&!dark?['musaf','kiddushDay','birkat']:td.weekday===6&&dark&&m>=z.tzet?['havdala','omer','birkat','bed']:td.erev&&m>=z.chatzot&&td.weekday===5?['candles','table','kiddush']:dark?['omer','birkat','bed']:m<z.tefila?['morning','prep','hallel','birkat']:['hallel','birkat','asher','way'];
 want=want.filter(function(k){return all[k]&&!(k==='prep'&&OR.did.has('tefillin'))&&!(k==='morning'&&(OR.did.has('morning')||OR.did.has('wake')))}).slice(0,3);
 var food=[ui.row({to:'bless',icon:ui.pi('fig',46),t:'מה מברכים?',s:'כל מאכל, לפני ואחרי'})].concat(bl.filter(daily).map(r),[ui.row({to:'moments',icon:ui.pi('rainbow',46),t:'ברכות של רגע',s:'קשת, ברק, ים, בגד חדש, בשורה טובה'})]);
 ALL=all;var pinned=OR.store.get('pins',[]).map(function(id){if(id.indexOf('pray/')===0){var x=all[id.slice(5)];return x?r(x):''}var t=tool(id);return t?(t[0].charAt(0)==='!'?ui.row({act:t[0].slice(1),icon:ui.pi(t[1],46),t:t[2],s:t[3]}):ui.row({to:t[0],icon:ui.pi(t[1],46),t:t[2],s:t[3]})):''}).filter(Boolean);
 return {t:'סידור',tab:'siddur',html:ui.head('סידור','נוסח '+OR.rites[me.rite]+' · '+(me.mode==='brief'?'סדר קצר':'סדר מלא')+'')+
 (OR.partRite(me.want)&&me.want!==me.rite?'<div class="in">'+ui.row({act:'setrite:'+me.want,icon:ui.pi('siddur',46),over:'חדש',t:'הסידור בנוסח '+OR.rites[me.want]+' הגיע',s:'התפילות של ימות החול. נגיעה, ועוברים אליו'})+'</div>':'')+
 '<div class="svc3">'+svc+'</div>'+
 OR.arr.html('siddur',[
  ['pins','הקבועים שלי',pinned.length?ui.sec('הקבועים שלי',ui.rows(pinned),{end:ui.b('pins','לשנות','more')}):''],
  ['now','מתאים לעכשיו',want.length?ui.sec('מתאים לעכשיו',ui.rows(want.map(function(k){return r(all[k])}))):''],
  ['all','כל הסידור',ui.sec('כל הסידור','<div class="sfolds">'+
  grp('day','dawnbook','בוקר, דרך ולילה','ברכות השחר, קריאת שמע, תפילת הדרך',night.map(r))+
  grp('food','bread','אוכל וברכות','ברכת המזון, אשר יצר, מה מברכים',food)+
  grp('sh','cup','שבת','נרות, קידוש, הבדלה',(c.shabbat||[]).map(r))+
  grp('fe','moon','חגים ומועדים','ההגדה, המגילות, ברכת הלבנה',(c.special||[]).map(r).concat(feasts(n)))+
  grp('fam','gate','אירועים ומצוות הבית','ברית, מזוזה, הפרשת חלה, הגומל',bl.filter(fam).map(r))+
  grp('ex','heart','תפילות נוספות','פרק שירה, תיקון הכללי, איגרת הרמב״ן, תפילה אישית',[ui.row({to:'shira',icon:ui.pi('harp',46),t:'פרק שירה'}),ui.row({to:'psalms/for/tikun',icon:ui.pi('lyre',46),t:'התיקון הכללי',s:'עשרה מזמורים'}),ui.row({to:'book/letter',icon:ui.pi('letter',46),t:'איגרת הרמב״ן'}),ui.row({to:'petitions',icon:ui.pi('heart',46),t:'תפילות אישיות',s:me.life==='single'?'על הזיווג, הפרנסה, הרפואה וההורים':me.life==='married'?(me.kids?'על הילדים, הבית, הפרנסה והרפואה':'על הבית, הפרנסה והרפואה'):'על הבית, הפרנסה, הרפואה והזיווג'})].concat(bl.filter(function(x){return !daily(x)&&!fam(x)}).map(r)))+
 '</div>')]])+
 '<div class="in" style="padding-top:18px"><div class="rows">'+ui.row({to:'compass',icon:ui.pi('tool-compass',46),t:'לאן מתפללים?',s:'מצפן לירושלים'})+(G?ui.row({to:'guides',icon:ui.pi('greenbook',46),t:'איך עושים?',s:'תפילין, ציצית, קידוש ועוד, צעד אחרי צעד'}):'')+
  (pinned.length?'':ui.row({act:'pins',icon:ui.pi('redribbon',46),t:'הקבועים שלי',s:'ברכה, פרק שירה, איגרת הרמב״ן: מה ש'+OR.T('תבחר','תבחרי')+' יחכה כאן למעלה'}))+'</div></div>'+OR.arr.link('siddur'),after:function(root){[].forEach.call(root.querySelectorAll('details[data-f]'),function(e){e.addEventListener('toggle',function(){fopen[e.dataset.f]=e.open})})}}})});
/* הקבועים שלי: כל אחד בוחר מה יחכה לו בראש הסידור, ובאיזה סדר */
var ALL={},PINX=['compass','ilui','shira','book/letter','psalms/tikun','mitzvot','maaser','bless','search/הרואה','dreams','together','moment','hard','learn'],pinRe=null;
function tool(id){return (OR.tools||[]).filter(function(y){return y[0]===id})[0]}
function pinName(id){if(id.indexOf('pray/')===0){var x=ALL[id.slice(5)];return x?x.title:''}var t=tool(id);return t?t[2]:''}
function pinBody(){var p=OR.store.get('pins',[]).filter(pinName),chip=function(id){return p.indexOf(id)<0&&pinName(id)?ui.b('pinadd:'+id,'+ '+E(pinName(id)),'chip'):''},
  sid=Object.keys(ALL).map(function(k){return chip('pray/'+k)}).join(''),ex=PINX.map(chip).join('');
 return (p.length?p.map(function(id,i){return OR.arr.item(pinName(id),'pinmv',i,p.length,true)}).join(''):'<p class="sub">עוד לא נבחר כלום. נוגעים בשם, והוא עולה לראש הסידור.</p>')+
  (sid?'<h3 class="arrh">מהסידור</h3><div class="chips">'+sid+'</div>':'')+(ex?'<h3 class="arrh">ועוד</h3><div class="chips">'+ex+'</div>':'')}
OR.act.pins=function(){pinRe=OR.arr.open('הקבועים שלי',pinBody)};
OR.act.pinadd=function(id){var p=OR.store.get('pins',[]);if(p.indexOf(id)<0)p.push(id);OR.store.set('pins',p);if(pinRe)pinRe()};
OR.act.pinmv=function(v){var a=v.split(':'),p=OR.store.get('pins',[]).filter(pinName),i=+a[0];if(a[1]==='x')p.splice(i,1);else{var d=+a[1];if(i+d<0||i+d>=p.length)return;var x=p[i];p[i]=p[i+d];p[i+d]=x}OR.store.set('pins',p);if(pinRe)pinRe()};
/* מה שנפתח נשאר פתוח כשחוזרים מתפילה */
var fopen={};function grp(k,i,t,u,rows){return rows.length?'<details class="fold" data-f="'+k+'"'+(fopen[k]?' open':'')+'><summary>'+ui.pi(i,46)+'<span class="rt"><b>'+t+'</b><small>'+u+'</small></span></summary>'+ui.rows(rows)+'</details>':''}
/* מועדים וחגים: ההגדה, המגילות ופרקי אבות. הקרוב בלוח ראשון, וכולם נשארים תחת ״עוד״.
   [מקום, שם, לאיזה מועד, ציור, חודש ויום של ההתחלה, ושל הסוף] */
var FEAST=[['book/haggadah','ההגדה של פסח','לליל הסדר','cup',1,1,1,15],['book/t30','שיר השירים','לפסח','almond',1,14,1,21],['book/m39','פרקי אבות','לשבתות שבין פסח לשבועות','greenbook',1,22,3,5],['book/t31','מגילת רות','לשבועות','sheaf',3,4,3,7],['book/t32','מגילת איכה','לתשעה באב','candle2',5,1,5,9],['book/t33','מגילת קהלת','לסוכות','grape',7,14,7,22],['book/t34','מגילת אסתר','לפורים','parchment',12,1,12,15]];
function feasts(n){var d=en().day(n.focusIso),v=function(m,x){return ((m+5)%13)*31+x},now=v(d.monthNum,d.day);
 var l=FEAST.map(function(x){var pm=function(m){return m===12&&d.leap?13:m},a=v(pm(x[4]),x[5]),b=v(pm(x[6]),x[7]);return [now>=a&&now<=b?0:(a-now+403)%403,x]}).sort(function(x,y){return x[0]-y[0]}).map(function(z){var x=z[1];return ui.row({to:x[0],icon:ui.pi(x[3],46),over:z[0]===0?'עכשיו':'',t:x[1],s:x[2]})});
 return l}
/* ---------- סימני דרך ----------
   התחנות בסרגל שליד התפילה. לתיקון: משנים שם, או מוסיפים ומורידים שורה.
   [השם בסרגל, מזהי קטעים, אפשרויות]. נבחר המזהה הראשון שנמצא בתפילה הזאת. תחנה שאין לה קטע פשוט לא מופיעה.
   הסדר בסרגל הוא תמיד הסדר שבתפילה עצמה. בלי שם: נלקח שם הקטע.
   no: לא מציגים אם הקטע הזה קיים. rx: לחפש שורה בתוך הקטע (כשכל התפילה היא קטע אחד) */
var AMIDA=['עמידה','avot'],BACK=['חזרת הש״ץ','repetition'],TACH=['תחנון','vidui attributes midot nefilat-apayim'],ALEINU=['עלינו','aleinu'],TORAH=['קריאת התורה','torah-out reading'],SHEMA=['שמע ישראל','shema'];
var WAY={
 shacharit:[['ברכות השחר','modeh'],['קורבנות','akeda-before akeda tamid'],['הודו','hodu'],['ברוך שאמר','baruch-sheamar'],['אשרי','ashrei'],['נשמת','nishmat'],['ישתבח','yishtabach'],['ברכו','barchu'],['יוצר אור','yotzer',{no:'barchu'}],SHEMA,AMIDA,BACK,TACH,['הלל','hallel-blessing'],TORAH,['אשרי ובא לציון','ashrei-2'],['שיר של יום','day-psalm'],ALEINU],
 mincha:[['קורבנות','tamid'],['אשרי','ashrei'],TORAH,AMIDA,BACK,TACH,['למנצח','ps-67'],ALEINU],
 arvit:[['לכה דודי','lecha-dodi'],['ברכו','barchu'],['המעריב ערבים','maariv maariv-aravim',{no:'barchu'}],SHEMA,['השכיבנו','hashkivenu'],AMIDA,['ויכולו','vayechulu'],['ספירת העומר','omer-now omer'],ALEINU],
 musaf:[AMIDA,['קדושת היום','kedushat-hayom'],BACK,['שיר של יום','day-psalm'],['','kave kaveh'],ALEINU],
 birkat:[['זימון','zimun'],['הזן','hazan'],['נודה לך','haaretz'],['ירושלים','yerushalayim'],['הטוב והמטיב','hatov'],['הרחמן','harachaman'],['סיום','migdol'],
  ['הזן','birkat',{rx:/הזן את העולם/}],['נודה לך','birkat',{rx:/^נודה לך/}],['ירושלים','birkat',{rx:/^רחם/}],['הטוב והמטיב','birkat',{rx:/האל,? אבינו/}],['סיום','birkat',{rx:/^מגדיל ישועות/}]],
 bed:[['מחילה','forgive'],['המפיל','hamapil'],SHEMA,['פסוקים','verses'],['יושב בסתר','ps-91'],['אנא בכוח','ana-bekoach'],['בידך אפקיד','beyadcha']],
 shema:[SHEMA,['ואהבת','veahavta'],['והיה אם שמוע','vehaya'],['ויאמר','vayomer']],
 zechirot:[['יציאת מצרים','zechira-1'],['הר סיני','zechira-2'],['עמלק','zechira-3'],['העגל','zechira-4'],['מרים','zechira-5'],['שבת','zechira-6']]
};
/* → [{t:שם, id:מזהה הקטע, l:מספר השורה או null}]. תפילה שאין לה רשימה: שמות הקטעים שלה, אם הם מעטים */
function stations(key,bs){
 var at={},out=[],seen={};bs.forEach(function(b,i){if(!(b.id in at))at[b.id]=i});
 if(!WAY[key]){var l=bs.filter(function(b){return b.t&&b.k!=='guide'});return l.length>2&&l.length<15?l.map(function(b){return {t:b.t,id:b.id,l:null}}):[]}
 WAY[key].forEach(function(w){var o=w[2]||{},id=w[1].split(' ').find(function(x){return x in at}),l=null;if(id==null||o.no in at)return;
  if(o.rx){l=String(bs[at[id]].text||'').split('\n').filter(function(x){return x.trim()}).findIndex(function(x){return o.rx.test(OR.bare(x).trim())});if(l<0)return}
  var k=id+'.'+l;if(seen[k])return;seen[k]=1;out.push({t:w[0]||bs[at[id]].t,id:id,l:l,n:at[id]+(l||0)/1000})});
 return out.sort(function(a,b){return a.n-b.n})}
var way=null;
function wayBar(st){return '<nav class="way" aria-label="סימני דרך בתפילה">'+ui.b('jump',OR.i('list',18)+'הכול','wall','דילוג לקטע: הרשימה המלאה')+'<div class="wl">'+st.map(function(x,i){return ui.b('wj:'+i,E(x.t),'','לעבור אל '+x.t)}).join('')+'</div></nav>'}
function wayEl(x){return x.l==null?document.getElementById('b-'+x.id):OR.$('.l[data-l="'+x.id+'.'+x.l+'"]')}
/* קופצים כך שהקטע מתחיל בדיוק מתחת לסרגלים */
function jumpTo(e){if(e)scrollTo(0,Math.max(0,e.getBoundingClientRect().top+scrollY-OR.read.head()-6))}
function wayOn(root,st){
 wayOff();var nav=OR.$('.way',root),bar=OR.$('.bar',root);if(!nav)return;
 var box=OR.$('.wl',nav),bs=[].slice.call(box.children),els=st.map(wayEl),w=way={at:-1,hold:null,els:els},tm=0;
 function fit(){nav.style.setProperty('--bh',bar.offsetHeight+'px')}
 function set(i,now){if(i===w.at)return;w.at=i;bs.forEach(function(b,j){b.classList.toggle('on',j===i);if(j===i)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')});
  /* מגלגלים רק את הסרגל עצמו, אף פעם לא את הדף */
  if(i<0)return;var b=bs[i].getBoundingClientRect(),x=box.getBoundingClientRect(),o={behavior:now||matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'};
  if(box.scrollWidth>box.clientWidth+2)o.left=b.left+b.width/2-x.left-x.width/2;if(box.scrollHeight>box.clientHeight+2)o.top=b.top+b.height/2-x.top-x.height/2;if(o.left!=null||o.top!=null)box.scrollBy(o)}
 function see(now){tm=0;if(way!==w)return;if(w.hold!=null&&Math.abs(scrollY-w.y)<3)return set(w.hold,now);w.hold=null;
  var h=OR.read.head()+40,i=els[0]&&els[0].id===(OR.$('.pray section',root)||{}).id?0:-1,j;for(j=0;j<els.length;j++)if(els[j]&&els[j].getBoundingClientRect().top<=h)i=j;
  set(i,now)}
 w.scroll=function(){if(!tm)tm=requestAnimationFrame(function(){see()})};w.size=function(){fit();w.scroll()};
 w.go=function(i){jumpTo(els[i]);w.hold=i;w.y=scrollY;see(true)};
 addEventListener('scroll',w.scroll,{passive:true});addEventListener('resize',w.size);if(window.ResizeObserver){w.ro=new ResizeObserver(w.size);w.ro.observe(bar)}
 fit();see(true)}
function wayOff(){if(!way)return;removeEventListener('scroll',way.scroll);removeEventListener('resize',way.size);if(way.ro)way.ro.disconnect();way=null}
OR.act.wj=function(i){if(way)way.go(+i)};
/* ---------- קריאה ---------- */
function lines(b,special){
 var o='',i=0;if(b.lines&&b.lines.length)return b.lines.map(function(x){return x.label?'<p class="say">'+E(x.label)+'</p>'+one(x):one(x)}).join('');
 function one(x){return x.role==='הנחיה'?'<p class="say">'+E(x.text)+'</p>':'<p class="l" data-l="'+b.id+'.'+(i++)+'"><span class="who">'+E(x.role)+'</span>'+OR.marks(OR.txt(x.text),b)+'</p>'}
 return String(b.text||'').split('\n').filter(function(x){return x.trim()}).map(function(x,j){return '<p class="l'+(special?' add':'')+'" data-l="'+b.id+'.'+j+'">'+OR.marks(OR.txt(x),b)+'</p>'}).join('')
}
/* המזמור בצורת המנורה (data-src/art/menorah67.py). הטקסט הרגיל תמיד נמצא מתחתיו */
var M67='<figure class="m67">'+A.pic('menorah67',{alt:'למנצח בנגינות כתוב על שבעת קני המנורה'})+'<figcaption class="say">מתחילים בקנה השמאלי, וכל קנה קוראים מן הנר ולמטה. סוף הקנה האמצעי כתוב בבסיס.</figcaption></figure>';
OR.blocks=function(bs,pd){return bs.map(function(b){var q=pd&&pd[b.id]?'<button type="button" class="pdq" data-do="ppd:'+b.id+'" aria-label="פרדס על '+E(b.t||'הקטע הזה')+'">פרדס</button>':'';
 if(b.k==='guide')return '<div class="gd" id="b-'+b.id+'">'+(b.t?'<h2>'+E(b.t)+'</h2>':'')+'<p class="say">'+E(b.text||'')+'</p></div>';
 return '<section class="bl" id="b-'+b.id+'">'+(b.t?'<h2><button type="button" data-do="onpart:'+b.id+'">'+E(b.t)+'</button>'+q+'</h2>':q?'<p class="pdr">'+q+'</p>':'')+(b.tag?'<p class="say">'+E(b.tag)+'</p>':'')+(b.id==='ps-67'?M67:'')+lines(b,b.special)+'</section>'}).join('')};
var last=null;
/* ---------- פרדס על התפילה ----------
   לכל קטע שיש לו: לחצן שקט ליד הכותרת. קודם לפי שם הקטע. לפי המילים רק כשאין לקטע שם משלו בתפילה הזאת, ופעם אחת בלבד.
   חזרת הש״ץ ומזמורי תהילים נשארים נקיים. ״אהבה רבה״ (pp-20) רק לפי שם הברכה: המילים נמצאות גם בתפילות אחרות. */
var LAY={pshat:'p',remez:'r',drash:'d',sod:'s','פשט':'p','רמז':'r','דרש':'d','סוד':'s',p:'p',r:'r',d:'d',s:'s'},pmap={};
function prayPardes(key,bs){
 var P=OR.sets.praypardes,o={},used={},birkat=key==='birkat';if(!P||!bs)return o;var bare=function(s){return OR.bare(s||'').replace(/־/g,' ').replace(/\s+/g,' ').trim()};
 var L=P.filter(function(x){return birkat?!/בעמידה/.test(x.sec):!/בברכת המזון/.test(x.sec)}),B=bs.filter(function(b){return b.k!=='guide'}).map(function(b){return {id:b.id,t:bare(b.t),x:bare(b.text||(b.lines||[]).map(function(l){return l.text}).join(' '))}});
 function rx(x,k){try{return x[k]&&(x['_'+k]=x['_'+k]||new RegExp(x[k]))}catch(e){return null}}
 B.forEach(function(b){var l=L.filter(function(x){var r=rx(x,'h');return r&&!used[x.id]&&r.test(b.t)}).slice(0,2);if(l.length){o[b.id]=l;l.forEach(function(x){used[x.id]=1})}});
 B.forEach(function(b){if(o[b.id]||/^(תהלים|תהילים|מזמור|חזרת הש)/.test(b.t))return;var l=L.filter(function(x){var r=x.id!=='pp-20'&&rx(x,'w');return r&&!used[x.id]&&r.test(b.x)});if(l.length&&l.length<3){o[b.id]=l;l.forEach(function(x){used[x.id]=1})}});
 return o}
OR.act.ppd=function(id){var l=pmap[id];if(!l)return;var b=last&&last.blocks.find(function(x){return x.id===id});OR.sheet('פרדס · '+(b&&b.t||l[0].sec),OR.pardesCards([].concat.apply([],l.map(function(x){return x.cards})).map(function(c){return {k:LAY[c.layer]||'p',t:c.t,b:c.b,src:c.src}})))};
OR.screen('pray',function(a){
 var key=a[0],part=a[1]&&!/^\d{4}-/.test(a[1])?a[1]:'',n=OR.clock(),iso=/^\d{4}-/.test(a[1]||'')?a[1]:/^(shacharit|mincha|arvit)$/.test(key)?(key===n.svc?n.svcIso:key==='arvit'&&!n.night?en().add(n.iso,1):n.focusIso):n.focusIso;
 if(!en().build)return {t:'סידור',tab:'siddur',trail:false,html:ui.top('סידור')+ui.empty('הנוסח נבדק עכשיו מילה במילה','המסך הזה נפתח בתצוגה בעדכון הבא.')};
 if(visit.key!==key||visit.iso!==iso){visit={key:key,iso:iso};howOpen=false}
 /* מהחיפוש, ״העלו אותך חזן?״: הפעם הזאת במניין ובסדר המלא. ההעדפה הקבועה לא משתנה */
 if(OR.asChazan){if(OR.asChazan===key){visit.minyan=true;visit.mode='full'}OR.asChazan=''}
 var cx=function(){return OR.ctx(iso,visit.rite?{rite:visit.rite}:null)},ctx=cx(),join=key==='shacharit',need=en().needs(key,ctx);
 /* שחרית מתחילה בברכות השחר, בסדר המלא וגם בקצר. המסך הנפרד pray/morning נשאר כמו שהיה */
 if(join)en().needs('morning',ctx).forEach(function(x){if(need.indexOf(x)<0)need=need.concat(x)});
 return Promise.all(need.map(OR.pack).concat([OR.need('communities'),OR.need('praypardes').catch(function(){})])).then(function(){
  var p=en().build(key,cx());
  /* אין הסדר הזה בנוסח של האדם (חב״ד, תימן): פותחים מיד בנוסח הקרוב, ואומרים זאת בראש הדף */
  if(p.unsupported&&TMP[ctx.rite]&&!visit.rite){visit.rite=TMP[ctx.rite][0];visit.auto=ctx.rite;setTimeout(again,0);return {t:p.title,tab:'siddur',html:ui.top(p.title)+ui.wait()}}
  if(OR.use&&!p.unsupported&&!part)OR.use.hit(key,p.title&&p.title.split(' · ')[0]);
  var d=en().day(iso,{walled:ctx.walled}),svc=/^(shacharit|mincha|arvit|musaf)$/.test(key),me=OR.me(),pre=(OR.marks.ctx=OR.marks.day(key,ctx,d),join)&&!p.unsupported?en().build('morning',cx()):null,main=p.blocks;
  if(pre&&(pre.unsupported||!pre.blocks.length))pre=null;
  if(pre){var ids={};main.forEach(function(b){ids[b.id]=1});pre=pre.blocks.map(function(b){return ids[b.id]?Object.assign({},b,{id:'morning-'+b.id}):b});p=Object.assign({},p,{blocks:pre.concat(main)})}
  last=p;pmap=p.unsupported?{}:prayPardes(key,main);
  if(pre){var used={},pm=prayPardes('morning',pre);Object.keys(pmap).forEach(function(k){pmap[k].forEach(function(x){used[x.id]=1})});Object.keys(pm).forEach(function(k){var l=pm[k].filter(function(x){return !used[x.id]});if(l.length)pmap[k]=l})}
  var st=p.unsupported?[]:stations(key,p.blocks);if(st.length<2)st=[];
  var bar=svc&&!p.unsupported?'<details class="how" data-how'+(howOpen?' open':'')+'><summary><span>'+(me.g==='f'&&!me.minyan?'':(ctx.minyan?'במניין':'ביחיד')+' · ')+(ctx.mode==='brief'?'סדר קצר':'סדר מלא')+(ctx.fasting?' · בצום':'')+'</span><em>לשנות</em></summary><div>'+(me.g==='f'&&!me.minyan?'':ui.seg('pm',[['alone','ביחיד'],['minyan','במניין']],ctx.minyan?'minyan':'alone'))+ui.seg('pl',[['brief','קצר'],['full','מלא']],ctx.mode)+(d.fast&&!d.yomtov?ui.chip({act:'pf',t:'אני בצום',on:!!ctx.fasting}):'')+(me.g!=='f'?ui.chip({act:'pchazan',t:'העלו אותי חזן',on:!!(ctx.minyan&&ctx.mode==='full')}):'')+'</div></details>':'';
  var opt=options(key,p,d),body=p.unsupported?ui.empty(p.title,(p.notice||'')+(TMP[ctx.rite]?' '+TMP[ctx.rite][2]:''),(TMP[ctx.rite]?ui.b('tmprite:'+ctx.rite,'לפתוח ב'+TMP[ctx.rite][1],'btn')+' ':'')+ui.b('setrites','לבחור נוסח אחר','btn lite')):'<div class="txt pray">'+(pre?OR.blocks(pre,pmap)+'<h2 class="part" id="main-start"><span>תפילת שחרית</span></h2>'+OR.blocks(main,pmap):OR.blocks(main,pmap))+'</div>';
  return {t:p.title,tab:'siddur',html:ui.top(p.title,{sub:(iso!==n.focusIso&&key!=='arvit'||iso!==n.svcIso&&key==='arvit'?'':'')+(visit.rite?'בינתיים, בנוסח '+OR.rites[ctx.rite]:[d.hebrew.d+' ב'+d.month,'נוסח '+OR.rites[ctx.rite]].join(' · ')),tools:p.unsupported?'':(st.length||p.blocks.length<2?'':ui.b('jump',OR.i('list',21),'ib','דילוג לקטע'))+OR.read.tools()})+OR.read.bar+(st.length?wayBar(st):'')+bar+(pre&&(OR.did.has('morning')||OR.did.has('wake'))&&!OR.did.has(key)?'<p class="skip">'+OR.i('check',16)+'<span>ברכות השחר כבר נאמרו היום.</span>'+ui.b('jmain','לעבור לשחרית')+'</p>':'')+(visit.auto&&visit.rite&&TMP[visit.auto]&&!p.unsupported?'<p class="adds" style="margin:12px var(--gut);width:auto"><b>בינתיים, '+E(TMP[visit.auto][1])+'</b><span>הסדר הזה עוד לא נמצא בסידור '+E(OR.rites[visit.auto]||'')+' שבספרייה. '+E(TMP[visit.auto][2])+'</span></p>':'')+opt+(p.notice&&!p.unsupported?'<p class="adds" style="margin:12px var(--gut);width:auto"><b>שימו לב</b><span>'+E(p.notice)+'</span></p>':'')+body+
   (p.unsupported?'':'<div class="fin">'+ui.b('amen:'+key,!REP.test(key)&&OR.did.has(key)?'נאמרה. יישר כוח':OR.say({plain:'סיימתי',short:'סיימתי',warm:'סיימתי, תודה לה׳',hasid:'סיימתי בשמחה'}),'btn')+'</div>')+(OR.mini&&!p.unsupported?OR.mini.html():''),
   after:function(r,o){var hw=r.querySelector('[data-how]');if(hw)hw.addEventListener('toggle',function(){howOpen=hw.open});var go=part&&document.getElementById('b-'+part);if(st.length)wayOn(r,st);if(!p.unsupported)if(OR.mini)OR.mini.start();OR.read.attach(r,{key:'pray/'+key+'/'+iso,title:p.title,hours:3,fresh:!!go});if(go&&!o.back)setTimeout(function(){OR.act.jt(part);go.classList.add('here');setTimeout(function(){go.classList.remove('here')},2400)},60)},leave:function(){wayOff();OR.read.detach();if(OR.mini)OR.mini.stop()}}})});
function options(key,p,d){
 if(key==='mein')return '<div class="chips pb">'+[['grain','מזונות'],['wine','יין'],['fruit','פרי משבעת המינים']].map(function(x){return ui.chip({act:'pml:'+x[0],t:x[1],on:(visit.meal||[]).some(function(m){return m.indexOf(x[0])===0})})}).join('')+((visit.meal||[]).length?ui.chip({act:'pil',t:'גדל בארץ ישראל',on:visit.il}):'')+'</div>';
 return (p.options||[]).length?'<div class="chips pb">'+p.options.map(function(o){return ui.chip({act:'po:'+o.k,t:o.t,on:!!(visit.opts||{})[o.k]})}).join('')+'</div>':''
}
var howOpen=false;
function again(){OR.read.detach();OR.render(true)}
/* הבחירה נשמרת גם לתפילה הבאה */
/* חזן: במניין ובסדר מלא, לתפילה הזאת בלבד. ההגדרה הקבועה לא משתנה */
OR.act.pchazan=function(){var on=!(visit.minyan&&visit.mode==='full');visit.minyan=on?true:null;visit.mode=on?'full':'';again();if(on)OR.toast('נפתח כמו לשליח ציבור: במניין ובסדר מלא.')};
OR.act.pm=function(v){visit.minyan=v==='minyan';if(OR.me().g!=='f')OR.setMe({minyan:visit.minyan});again()};OR.act.pl=function(v){visit.mode=v;OR.setMe({mode:v});again()};
OR.act.jmain=function(){jumpTo(document.getElementById('main-start'))};OR.act.pf=function(){visit.fasting=!visit.fasting;again()};
OR.act.po=function(k){visit.opts=Object.assign({},visit.opts);visit.opts[k]=!visit.opts[k];again()};
OR.act.pml=function(k){var m=(visit.meal||[]).map(function(x){return x.replace('IL','')}),i=m.indexOf(k);if(i<0)m.push(k);else m.splice(i,1);visit.meal=m.map(function(x){return visit.il?x+'IL':x});again()};OR.act.pil=function(){visit.il=!visit.il;visit.meal=(visit.meal||[]).map(function(x){return x.replace('IL','')+(visit.il?'IL':'')});again()};
var TMP={chabad:['sf','נוסח ספרד','אפשר לומר בינתיים מנוסח ספרד, שהוא הקרוב אליו. יש ביניהם הבדלים.'],yemen:['edot','עדות המזרח','אפשר לומר בינתיים מסידור עדות המזרח. יש ביניהם הבדלים, ומי שנוהג בלדי עדיף שיאמר מהתכלאל שבביתו.']};
OR.act.tmprite=function(r){var t=TMP[r];if(!t)return;visit.rite=t[0];again()};
OR.act.setrites=function(){OR.go('settings')};
/* מה שסיימנו בתפילה יורד גם מהדרך של היום, ומשם מציעים את הדבר הבא */
/* ברכות שחוזרות כמה פעמים ביום אינן ״נאמרו כבר״, ואחריהן חוזרים למקום שבאנו ממנו */
var REP=/^(birkat|mein|nefashot|asher|food|way|gomel|kelim|maaser|mezuza|maakeh|sheva|brit|pidyon|kiddush|kiddushDay|havdala)$/;
var PATHKEY={morning:'wake',prep:'tefillin'};
OR.act.amen=function(k){if(REP.test(k)){OR.toast(OR.withName('יישר כוח'));OR.back();return}OR.did.set(k);if(PATHKEY[k])OR.did.set(PATHKEY[k]);if(k==='shacharit')OR.did.set('wake');var nx=OR.dayNext&&/^(morning|prep|shacharit|mincha|arvit|challah|candles)$/.test(k)?OR.dayNext(k):null,t=OR.say({plain:'יישר כוח. שהתפילה תתקבל ברחמים.',short:'יישר כוח.',warm:'תזכו למצוות. שה׳ יקבל את תפילתנו ברחמים וברצון.',hasid:'א ישר כח. שתעלה התפילה לרצון.'});OR.toast(t,nx?['הלאה: '+nx.t,'go:'+nx.to]:null);OR.go('home');if(k==='shacharit'&&OR.askTef)setTimeout(OR.askTef,450)};
OR.act.jump=function(){if(!last)return;OR.sheet('לאן לעבור?','<div class="rows">'+last.blocks.filter(function(b){return b.t}).map(function(b){return ui.row({act:'jt:'+b.id,t:b.t,s:b.k==='public'?'עם הציבור':b.special?'תוספת של היום':'',cls:'jr'})}).join('')+'</div>')};
OR.act.jt=function(id){OR.closeSheet();var e=document.getElementById('b-'+id);jumpTo(e)};
/* על הקטע הזה: מאיפה הוא, ומה לומדים ממנו */
OR.act.onpart=function(id){var b=last&&last.blocks.find(function(x){return x.id===id});if(!b)return;
 OR.sheet(b.t,ui.wait());Promise.all([OR.need('qa').catch(function(){}),OR.related('prayer/'+b.id,6)]).then(function(r){var Q=r[0],l=Q?Q.about(b.t,6):[],x=r[1]||[];
  OR.$('#sheet .sb').innerHTML=(b.ref?'<p class="sub" style="margin-bottom:8px">'+OR.refLink(['לקרוא בסידור המקור',b.ref],'more')+'</p>':'')+(x.length?'<div class="rows">'+x.map(function(y){return ui.row({to:y.to,over:OR.ROLE[y.role]||'',t:y.t,s:y.s})}).join('')+'</div>':'')+(l.length?'<div class="rows">'+l.map(function(q){return ui.row({to:'q/'+q.id,over:'שאלה',t:q.q})}).join('')+'</div>':'')+(!l.length&&!x.length?'<p class="sub">עוד אין הסבר לקטע הזה.</p>':'')})};
})();
