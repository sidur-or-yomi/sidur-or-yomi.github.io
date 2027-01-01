/* קיבלתי על עצמי: האדם בוחר מה הוא רוצה לעשות כל יום. רק זה מופיע ב״דרך של היום״,
   ולפי זה הסידור יודע כמה ואיך להציע: מי שלקח מעט מקבל יותר סיפורי אמונה וחיזוק, ומי שלקח הרבה מקבל יותר לימוד.
   הכול נשמר במכשיר בלבד: mine (מה נבחר) ו learn.mine (מסלולי הלימוד, משותף עם מסך הלימוד). */
(function(){
'use strict';
var ui=OR.ui,E=OR.esc,St=OR.store;
function me(){return OR.me()}
function fem(){return me().g==='f'}
/* הקבוצות והפריטים. k = המפתח בדרך של היום. track = מסלול במסך הלימוד */
function groups(){
 var f=fem(),chabad=OR.art&&OR.art.lookKey&&OR.art.lookKey(me().father)==='chabad';
 return [
  ['תפילה',[['wake','מודה אני וברכות השחר','לפתוח את היום בתודה'],f?null:['tefillin','תפילין','כל יום חול'],['shacharit',f?'תפילת הבוקר':'שחרית',''],['mincha','מנחה',''],['arvit','ערבית',''],f?null:['me:minyan','אני מתפלל במניין','הסידור ייפתח עם קדיש, ברכו וחזרת הש״ץ, בלי לשאול כל פעם'],['bed','קריאת שמע שעל המיטה','לסגור את היום']].filter(Boolean)],
  ['לימוד',chabad?[['t:chitas','חומש, תהילים ותניא','השיעור היומי']]:[['t:halacha','הלכה יומית','הלכה אחת קצרה ביום'],['t:mikra','שניים מקרא ואחד תרגום','פרשת השבוע, עלייה ביום'],['t:mishna','משנה יומית','שתי משניות ביום'],['t:daf','הדף היומי','דף גמרא ביום'],['iyun','סוגיה בעיון','סוגיה אחת ביום, במקומה בגמרא. הדף שלי יהיה לימוד, בלי סיפורים'],['t:tehillim','תהילים יומי','לפי ימי החודש'],['tikun','התיקון הכללי','עשרת המזמורים, כל יום']]],
  ['לב',[['moment','רגע של אמונה','סיפור קצר וחיזוק, דקה ביום'],['home',f?'תפילה אישית':'תפילה מהלב','במילים שלי'],['hitbodedut','התבודדות','לדבר עם בורא עולם במילים שלי']]],
  f?['הבית',[['candles','הדלקת נרות','בערב שבת'],['challah','הפרשת חלה','ביום שישי']]]:null
 ].filter(Boolean)
}
function tracks(){return St.get('learn.mine',{})||{}}
/* ערבוב קבוע ליום: אותו סדר לאורך היום, סדר אחר מחר */
OR.shuffle=function(id,seed){var s=String(id)+'|'+String(seed),h=2166136261,i;for(i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return ('0000000'+(h>>>0).toString(16)).slice(-8)};
OR.mine={
 /* לדף ההגדרות: אותם מתגים כמו בגיליון. המניין מופיע שם ב״התפילה שלי״ */
 rows:function(){return groups().map(function(g){return '<h3 class="mi-h">'+E(g[0])+'</h3><div class="mi-g">'+g[1].filter(function(x){return x[0]!=='me:minyan'}).map(row).join('')+'</div>'}).join('')},
 set:function(k,on){set(k,on)},
 /* למדן: נוסח אשכנז, סדר מלא ובמניין. או מי שבחר ״סוגיה בעיון״. הדף שלו: סוגיות ולימוד, בלי סיפורים ובלי מילים טובות */
 deep:function(){var m=OR.me(),x=St.get('mine',null)||{};return !!x.iyun||(m.g!=='f'&&m.rite==='ash'&&m.mode==='full'&&!!m.minyan)},
 /* null: האדם עוד לא בחר */
 get:function(){return St.get('mine',null)},
 has:function(k){var m=OR.mine.get();if(!m)return OR.mine.deep()?!/^(moment|home|hitbodedut)$/.test(k):true;if(k==='learn'){var t=tracks();return Object.keys(t).some(function(x){return t[x]&&x!=='tehillim'})||!!m.chitas}if(k==='tehillim')return !!(tracks().tehillim||m.tehillim);return !!m[k]},
 count:function(){var m=OR.mine.get();if(!m)return -1;var t=tracks();return Object.keys(m).filter(function(k){return m[k]}).length+Object.keys(t).filter(function(k){return t[k]}).length},
 /* כמה האדם לקח על עצמו: light מעט, full הרבה, steady באמצע. לפי זה מסך הבית מתאים את עצמו */
 level:function(){var m=OR.mine.get();if(!m)return 'steady';var t=tracks(),nt=Object.keys(t).filter(function(k){return t[k]}).length,np=['shacharit','mincha','arvit'].filter(function(k){return m[k]}).length,n=OR.mine.count();
  return n<=2&&!nt&&np<2?'light':np===3&&nt>=1||n>=7?'full':'steady'}
};
function row(x){var k=x[0],tr=/^t:/.test(k),id=tr?k.slice(2):k,m=OR.mine.get()||{},on=k==='me:minyan'?!!OR.me().minyan:tr?(id==='chitas'?!!m.chitas:!!tracks()[id]):!!m[id];
 return '<label class="sw"><span><b style="font-weight:650">'+E(x[1])+'</b>'+(x[2]?'<br><small>'+E(x[2])+'</small>':'')+'</span><input type="checkbox" data-mine="'+k+'"'+(on?' checked':'')+'></label>'}
function body(){return '<p class="mi-in">'+OR.T('בחר','בחרי')+' מה '+OR.T('אתה רוצה','את רוצה')+' לעשות כל יום. רק זה יופיע ב״דרך של היום״. אפשר להתחיל מדבר אחד קטן, ולהוסיף כשרוצים.</p>'+
 groups().map(function(g){return '<h3 class="mi-h">'+E(g[0])+'</h3><div class="mi-g">'+g[1].map(row).join('')+'</div>'}).join('')+
 '<div class="mi-f">'+ui.b('minedone','שמרתי','btn')+'<small>נשמר רק במכשיר הזה. אפשר לשנות בכל רגע.</small></div>'}
function set(k,on){if(k==='me:minyan'){OR.setMe({minyan:!!on});return}var m=Object.assign({},OR.mine.get()||{});
 if(/^t:/.test(k)){var id=k.slice(2);if(id==='chitas'){if(on)m.chitas=1;else delete m.chitas}else{var t=Object.assign({},tracks());if(on)t[id]=1;else delete t[id];St.set('learn.mine',t)}}
 else if(on)m[k]=1;else delete m[k];
 St.set('mine',m)}
OR.act.mine=function(){if(!OR.mine.get())St.set('mine',{});OR.sheet('קיבלתי על עצמי',body(),{cls:'mine',after:function(s){s.onchange=function(e){var k=e.target.dataset&&e.target.dataset.mine;if(k)set(k,e.target.checked)}},close:function(){if(OR.tick)OR.tick()}})};
OR.act.minedone=function(){OR.closeSheet();var n=OR.mine.count();OR.toast(n>0?(n===1?'נשמר. דבר אחד ביום, וזה הרבה':'נשמר. '+n+' דברים ביום'):'לא נבחר כלום. אפשר לבחור מתי שרוצים');if(OR.tick)OR.tick()};
/* התחלה מהירה */
var PRE={tefillin:{mine:{tefillin:1},t:'רק תפילין'},shema:{mine:{wake:1,bed:1},t:'מודה אני וקריאת שמע'},three:{mine:{wake:1,shacharit:1,mincha:1,arvit:1,bed:1},t:'שלוש תפילות'},threeM:{mine:{wake:1,tefillin:1,shacharit:1,mincha:1,arvit:1,bed:1},t:'שלוש תפילות ותפילין'},psalms:{mine:{wake:1},tr:{tehillim:1},t:'ברכות השחר ותהילים'}};
OR.act.minepre=function(k){var p=PRE[k];if(!p)return;St.set('mine',Object.assign({},p.mine));if(p.tr)St.set('learn.mine',Object.assign({},tracks(),p.tr));OR.toast('נשמר: '+p.t,['לשנות','mine']);if(OR.tick)OR.tick()};
/* הכרטיס שמופיע בדרך של היום לפני שבחרו */
OR.mineInvite=function(){var f=fem(),pre=f?['shema','psalms','three']:['tefillin','shema','threeM'];
 return '<section class="sec mine0"><header><h2>הדרך של היום</h2></header><p class="mi-in">מה '+OR.T('קיבלת','קיבלת')+' על עצמך? '+OR.T('בחר','בחרי')+', ורק זה יחכה לך כאן כל יום. גם דבר אחד קטן הוא התחלה טובה.</p><div class="mi-pre">'+pre.map(function(k){return ui.b('minepre:'+k,E(PRE[k].t),'chip')}).join('')+ui.b('mine','לבחור בעצמי','btn sm')+'</div></section>'};

/* ---------- מה האדם פותח הרבה: לקיצור הרביעי במסך הבית ---------- */
OR.use={hit:function(k,t){if(!k||/^(shacharit|mincha|arvit|morning|prep|bed|musaf)$/.test(k))return;var u=St.get('use',{});u[k]={n:((u[k]||{}).n||0)+1,t:t||(u[k]||{}).t||''};var ks=Object.keys(u);if(ks.length>30){ks.sort(function(a,b){return u[a].n-u[b].n});delete u[ks[0]]}St.set('use',u)},
 top:function(skip){var u=St.get('use',{}),b=null;Object.keys(u).forEach(function(k){if(skip.indexOf('pray/'+k)<0&&u[k].n>=3&&u[k].t&&(!b||u[k].n>u[b].n))b=k});return b?{k:b,t:u[b].t,n:u[b].n}:null}};
/* ---------- הכלים של הסידור, עם ציור לכל אחד ---------- */
var TOOLS=[
 ['compass','tool-compass','מצפן לירושלים','לאן מתפללים, מכל מקום'],
 ['maaser','tool-maaser','מחשבון המעשר שלי','כמה להפריש, וכמה כבר נתתי'],
 ['shira','lyre','פרק שירה','מה אומרת כל ברייה'],
 ['book/letter','letter','איגרת הרמב״ן','מכתב של אב לבנו, לקרוא פעם בשבוע'],
 ['mitzvot','parchment','תרי״ג מצוות','לפי נושא, עם הטעם והדינים'],
 ['together','envelopes','קוראים תהילים יחד','מחלקים את הספר ושולחים בוואטסאפ'],
 ['together/brit','chair','ברית יצחק','הלימוד שבלילה שלפני הברית, מחולק בין כולם'],
 ['ilui','candle2','משנה יומית לעילוי נשמה','משנה אחת ביום, קצרה או רגילה'],
 ['together/mishna','circle','משניות יחד','לעילוי נשמה או לסיום משותף'],
 ['psalms/tikun','crownharp','התיקון הכללי','עשרת המזמורים, ברצף'],
 ['tree','tool-tree','העץ שלי','המשפחה, וימי האזכרה של יקירינו. נשמר רק אצלך'],
 ['moment','lampbook','רגע של אמונה','ציור שקט, משפט חיזוק וסיפור קצר'],
 ['stories/by','lampscroll','סיפורי צדיקים','בוחרים רב, וכל הסיפורים עליו'],
 ['later','greenbook','שמרתי לאחר כך','מה ששמרת לקרוא בזמן אחר'],
 ['stories/emuna','lampbook','סיפורי אמונה וביטחון','קצרים, לכל אחד מקור'],
 ['hard','heart','כשקשה לי','מילה טובה, פרק תהילים וסיפור'],
 ['bless','fig','מה מברכים','על כל מאכל, לפני ואחרי'],
 ['guides','greenbook','איך עושים','מדריכים, צעד אחרי צעד'],
 ['learn','books','הלימוד של היום','הלכה, משנה, דף ופרשה'],
 ['calendar','moon','לוח השנה','חגים, צומות והילולות'],
 ['search','tool-search','חיפוש','כותבים כמו שמדברים'],
 ['pray/challah','challah','הפרשת חלה','הנוסח וסדר ההפרשה'],
 ['pray/way','road','תפילת הדרך','לפני שיוצאים מהעיר'],
 ['search/הרואה','tool-seeing','ברכות הראייה','על קשת, ים, אילנות מלבלבים וברקים'],
 ['dreams','tool-dreams','חלמתי על…','פתרון טוב לכל חלום, מדברי חכמים'],
 ['!times','tool-times','זמני היום','כל זמן, ומה הוא אומר במילים פשוטות']
];
OR.tools=TOOLS;
/* לשתף את הסידור: מזכה את הרבים. מופיע בשקט בסוף מסך היום, בלשונית עוד, ומדי פעם בשורה שבראש המסך */
OR.act.sharesid=function(){var u=(OR.config&&OR.config.site)||'https://sidur-or-yomi.github.io';OR.share('הסידור היומי שלי: תפילות היום, תהילים, מה מברכים ועוד. בחינם, בלי פרסומות, לשם שמיים.\n'+u)};
/* כלי שקשור למה שקוראים עכשיו: הלכה או סיפור על מעשר מובילים אל המחשבון, וכן הלאה */
var REL=[['maaser',/מעשר כספים|מעשר מ|מעשרות|לעשר|חומש לצדקה|קופת צדקה|נותנים צדקה|נתן צדקה|צדקה/],['shira',/פרק שירה/],['book/letter',/איגרת הרמב|אגרת הרמב/],['tree',/אזכרה|יום השנה|יארצייט|יום הזיכרון המשפחתי/],['together/brit',/ברית יצחק/],['psalms/tikun',/תיקון הכללי/],['pray/challah',/הפרשת חלה|מפריש(ים|ות|ה)? חלה|להפריש חלה/],['pray/way',/תפילת הדרך/]];
OR.toolFor=function(text,skip){var out=[];text=String(text||'');REL.forEach(function(r){if(r[0]!==skip&&r[1].test(text)){var t=TOOLS.filter(function(x){return x[0]===r[0]})[0];if(t&&out.length<2)out.push(t)}});return out};
OR.toolRow=function(text,skip){var l=OR.toolFor(text,skip);return l.length?'<div class="toolr">'+l.map(function(t){return ui.a(t[0],ui.pi(t[1],34)+'<span>'+E(t[2])+'</span>'+OR.i('next',14),'toolc')}).join('')+'</div>':''};
OR.screen('extras',function(){var f=fem(),g=[['כלים',['compass','maaser','!times','calendar','tree','dreams','search']],['לקרוא ולומר',['ilui','shira','book/letter','psalms/tikun','pray/way','pray/challah','mitzvot']],['קוראים יחד',['together','together/brit','together/mishna']],['סיפורים וחיזוק',['stories/by','later','moment','hard']],['ללמוד ולדעת',['learn','guides','bless','search/הרואה']]];
 return {t:'עוד',tab:'extras',trail:false,html:ui.head('עוד בסידור','כל מה שיש כאן, במקום אחד')+g.map(function(x){return ui.sec(x[0],'<div class="xgrid">'+x[1].map(function(id){var t=TOOLS.filter(function(y){return y[0]===id})[0];return !t?'':t[0].charAt(0)==='!'?ui.b(t[0].slice(1),ui.pi(t[1],56)+'<b>'+E(t[2])+'</b><small>'+E(t[3])+'</small>','xc'):ui.a(t[0],ui.pi(t[1],56)+'<b>'+E(t[2])+'</b><small>'+E(t[3])+'</small>','xc')}).join('')+'</div>')}).join('')+
  ui.sec('שלי',ui.rows([ui.row({act:'mine',icon:ui.pi('tool-accept',44),t:'קיבלתי על עצמי',s:'מה אני עושה כל יום'}),ui.row({to:'settings',icon:ui.pi('gate',44),t:'הבית שלי והגדרות',s:'נוסח, עיר, גודל אותיות וגיבוי'}),ui.row({act:'sharesid',icon:ui.pi('tool-share',44),t:'לשתף את הסידור',s:'לזכות עוד יהודי בתפילה. בחינם, בלי פרסומות'})].concat(OR.canInstall&&OR.canInstall()?[ui.row({act:'install',icon:ui.pi('logo-main',44),t:'להוריד למסך הבית',s:'כמו אפליקציה. נפתח גם בלי אינטרנט'})]:[])))}});
})();
