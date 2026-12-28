/* לוח: חודש עברי, ימים מיוחדים, הילולות של הבית, ויום אחד לעומק. */
(function(){
'use strict';
var ui=OR.ui,A=OR.art,E=OR.esc,DW=['א','ב','ג','ד','ה','ו','ש'],GM=['ינואר','פברואר','מרץ','אפריל','מאי','יוני','יולי','אוגוסט','ספטמבר','אוקטובר','נובמבר','דצמבר'];
var en=function(){return OR.engine};
OR.greg=function(iso){return +iso.slice(8)+' ב'+GM[+iso.slice(5,7)-1]+' '+iso.slice(0,4)};
function dy(iso){return en().day(iso,{walled:OR.me().walled})}
var cur=null;
function people(){return OR.sets.people?OR.sets.people.byId:{}}
function mine(){var me=OR.me(),f=OR.family(me.father),m=me.mother?OR.family(me.mother):{};return function(r){return (r.c||[]).some(function(c){return f[c]||m[c]})}}
function hil(d){var H=OR.sets.hilulot;if(!H)return [];var f=mine();return H.on(d).slice().sort(function(a,b){return f(a)?f(b)?0:-1:f(b)?1:0})}
function month(iso){
 var d=dy(iso),start=en().add(iso,1-d.day),n=d.monthLength,first=dy(start),t=OR.clock().focusIso,cells='',i,f=mine(),list=[];
 for(i=0;i<first.weekday;i++)cells+='<span></span>';
 for(i=0;i<n;i++){var x=dy(en().add(start,i)),h=hil(x),own=h.filter(f).length,ev=x.events.length;
  cells+=ui.a('day/'+x.iso,'<b>'+OR.gem(x.day,1)+'</b><small>'+ +x.iso.slice(8)+'</small>'+(own||h.length?'<i class="'+(own?'own':'')+'"></i>':''),(x.iso===t?'today ':'')+(x.yomtov||x.weekday===6?'holy ':'')+(ev&&x.weekday!==6||x.yomtov?'ev':''),x.hebrew.full+(ev?', '+x.events.join(', '):''));
  if(ev||own)list.push([x,h.filter(f)])}
 var last=dy(en().add(start,n-1));
 return '<div class="mh">'+ui.b('mo:'+en().add(start,-1),OR.i('back',20),'ib','החודש הקודם')+'<div><h2>'+E(d.month)+' '+E(d.hebrew.y)+'</h2><small>'+OR.greg(start).replace(/ \d{4}$/,'')+' עד '+OR.greg(last.iso)+'</small></div>'+ui.b('mo:'+en().add(start,n),OR.i('next',20),'ib','החודש הבא')+'</div>'+
 '<div class="cal"><div class="dw">'+DW.map(function(x){return '<span>'+x+'</span>'}).join('')+'</div><div class="dd">'+cells+'</div></div><p class="calk"><i class="own"></i> הילולא מהבית שלי <i></i> הילולא</p>'+
 (list.length?ui.sec('החודש',ui.rows(list.map(function(x){var d=x[0];return ui.row({to:'day/'+d.iso,icon:'<span class="cd"><b>'+OR.gem(d.day,1)+'</b><small>'+DW[d.weekday]+'׳</small></span>',t:d.events.length?d.events.join(' · '):'הילולת '+(function(r){var p=people()[r.p];return p?p.s||p.n:r.n})(x[1][0]),s:[d.events.length&&x[1].length?'הילולת '+x[1].slice(0,2).map(function(r){var p=people()[r.p];return p?p.s||p.n:r.n}).join(', '):'',OR.greg(d.iso).replace(/ \d{4}$/,'')].filter(Boolean).join(' · ')})}))):'')
}
OR.act.mo=function(iso){cur=iso;OR.$('#cal').innerHTML=month(iso)};
OR.screen('calendar',function(a){return Promise.all([OR.need('communities'),OR.need('hilulot').catch(function(){}),OR.need('people').catch(function(){})]).then(function(){
 if(a[0]==='h'){var p=people()[a[1]],n=OR.clock().focusIso,i;if(p&&p.h)for(i=0;i<400;i++){var d=dy(en().add(n,i));if(d.day===p.h.d&&(d.monthNum===p.h.mn||p.h.mn===12&&d.monthNum===13)){OR.go('day/'+d.iso,true);break}}return {t:'',html:ui.wait(),trail:false}}
 cur=cur||OR.clock().focusIso;
 return {t:'לוח',tab:'home',html:ui.top('לוח השנה',{tools:ui.b('godate',OR.i('search',20),'ib','מעבר לתאריך')})+ui.band()+'<div id="cal">'+month(cur)+'</div>'}})});
OR.act.godate=function(){OR.sheet('מעבר לתאריך','<label for="gd">תאריך לועזי</label><input type="date" id="gd" value="'+(cur||'')+'"><div class="chips" style="margin-top:14px">'+[['ראש השנה',7,1],['סוכות',7,15],['חנוכה',9,25],['פורים',12,14],['פסח',1,15],['ל״ג בעומר',2,18],['שבועות',3,6],['תשעה באב',5,9]].map(function(x){return ui.b('hol:'+x[1]+'-'+x[2],x[0],'chip')}).join('')+'</div>',{after:function(s){OR.$('#gd').onchange=function(){if(/^\d{4}-\d\d-\d\d$/.test(this.value)){OR.closeSheet();OR.go('day/'+this.value)}}}})};
OR.act.hol=function(v){var p=v.split('-'),n=OR.clock().focusIso,i,d;for(i=0;i<400;i++){d=dy(en().add(n,i));if(d.day===+p[1]&&d.monthNum===(+p[0]===12&&d.leap?13:+p[0]))break}OR.closeSheet();OR.go('day/'+d.iso)};
/* ---------- מפתחות של ימים: פרשה, חג, יום בחודש ---------- */
var PAR='בראשית,נח,לך לך,וירא,חיי שרה,תולדות,ויצא,וישלח,וישב,מקץ,ויגש,ויחי,שמות,וארא,בא,בשלח,יתרו,משפטים,תרומה,תצוה,כי תשא,ויקהל,פקודי,ויקרא,צו,שמיני,תזריע,מצורע,אחרי מות,קדושים,אמור,בהר,בחוקותי,במדבר,נשא,בהעלותך,שלח לך,קרח,חקת,בלק,פינחס,מטות,מסעי,דברים,ואתחנן,עקב,ראה,שופטים,כי תצא,כי תבוא,ניצבים,וילך,האזינו,וזאת הברכה'.split(',');OR.PARSHA=PAR;
var MK=['','nisan','iyar','sivan','tammuz','av','elul','tishrei','cheshvan','kislev','tevet','shevat','adar','adar2'];
var HK={'asara-betevet':'עשרה בטבת',chanukah:'חנוכה · יום א׳','chol-hamoed-pesach':'חול המועד פסח','chol-hamoed-sukkot':'חול המועד סוכות','erev-chanukah':'ערב חנוכה','erev-rosh-hashana':'ערב ראש השנה','erev-shavuot':'ערב שבועות','erev-sukkot':'ערב סוכות','erev-yom-kippur':'ערב יום הכיפורים','hoshana-raba':'הושענא רבה','lag-baomer':'ל״ג בעומר',pesach:'פסח','pesach-sheni':'פסח שני',purim:'פורים','rosh-chodesh':'ראש חודש','rosh-hashana':'ראש השנה','shabbat-chazon':'שבת חזון','shabbat-hachodesh':'שבת החודש','shabbat-hagadol':'שבת הגדול','shabbat-nachamu':'שבת נחמו','shabbat-para':'שבת פרה','shabbat-shekalim':'שבת שקלים','shabbat-shira':'שבת שירה','shabbat-shuva':'שבת שובה','shabbat-zachor':'שבת זכור',shavuot:'שבועות','shiva-asar-betammuz':'צום י״ז בתמוז','shvii-shel-pesach':'שביעי של פסח','simchat-torah':'שמיני עצרת','sukkot':'סוכות','taanit-esther':'תענית אסתר','tisha-beav':'תשעה באב','tu-beav':'ט״ו באב','tu-bishvat':'ט״ו בשבט','tzom-gedalia':'צום גדליה','yom-kippur':'יום הכיפורים'};
var pars=function(d){return d.parasha?d.parasha.split('־').map(function(x){return PAR.indexOf(x)+1}).filter(Boolean):[]};
OR.dayKeys=function(d){var o=[],m=MK[d.monthNum]+(d.monthNum===12&&d.leap?'1':'');for(var k in HK)if(d.events.some(function(e){return e===HK[k]||e.indexOf(HK[k])===0&&(HK[k]!=='פסח'||e==='פסח')&&!/קטן/.test(e)}))o.push(k);if(d.weekday===6&&!d.yomtov)o.push('shabbat');o.push(m+'-'+d.day);pars(d).forEach(function(n){o.push('parsha-'+n)});return o};
OR.dayKey=function(k){var n=OR.clock().focusIso,i,d,want=/^parsha-/.test(k);for(i=0;i<400;i++){d=dy(en().add(n,i));if(want&&d.weekday!==6)continue;if(OR.dayKeys(d).indexOf(k)>=0||k==='adar1-'+d.day&&d.monthNum===12||/^adar-/.test(k)&&d.monthNum===13&&k==='adar-'+d.day)return d.iso}return ''};
/* ---------- יום אחד ---------- */
var WHERE={amida:'בעמידה',meal:'בברכת המזון',shacharit:'בשחרית',mincha:'במנחה',arvit:'בערבית',all:''};
OR.screen('day',function(a){if(a[0]&&!/^\d{4}-\d\d-\d\d$/.test(a[0])){var to=OR.dayKey(a[0]);if(to){setTimeout(function(){OR.go('day/'+to,true)},0);return {t:'',trail:false,html:ui.wait()}}}return Promise.all([OR.need('communities'),OR.need('hilulot').catch(function(){}),OR.need('people').catch(function(){}),OR.need('seasons').catch(function(){}),OR.need('guides').catch(function(){})]).then(function(){
 var iso=/^\d{4}-\d\d-\d\d$/.test(a[0]||'')?a[0]:OR.clock().focusIso,d=dy(iso),me=OR.me(),z=en().times(iso,me),m=en().methods,H=hil(d),P=people(),adds=[],st={},ly=null;
 try{adds=en().adds?en().adds(d,me):[]}catch(e){}try{st=en().studyDays?en().studyDays(iso):{}}catch(e){}
 var keys=d.erev?['shmaGRA','tefila','minchaKetana','candles','shkia']:d.shabbat||d.yomtov?['shmaGRA','tefila','minchaGedola','shkia','exit']:['alot','misheyakir','netz','shmaGRA','tefila','chatzot','minchaKetana','shkia','tzet'],se=OR.sets.seasons?OR.sets.seasons.now(d,me.father,me.g):[];
 var pray=d.shabbat?[['pray/shacharit/'+iso,'שחרית של שבת'],['pray/musaf/'+iso,'מוסף'],['pray/kiddush/'+iso,'קידוש'],['pray/havdala/'+iso,'הבדלה']]:d.yomtov?[['pray/shacharit/'+iso,'שחרית'],['pray/musaf/'+iso,'מוסף'],['pray/kiddush/'+iso,'קידוש']]:[['pray/shacharit/'+iso,'שחרית'],['pray/mincha/'+iso,'מנחה']].concat(d.hallel?[['pray/hallel/'+iso,'הלל']]:[],d.rosh||d.chol?[['pray/musaf/'+iso,'מוסף']]:[]);pray.unshift(['pray/arvit/'+iso,'ערבית של ליל '+OR.gem(d.day)]);
 var ks=OR.dayKeys(d).slice(0,4);return Promise.all(ks.map(function(k){return OR.related('day/'+k,5)})).then(function(R){var seen={},th=[];H.slice(0,8).forEach(function(r){seen['person/'+r.p]=1});R.forEach(function(l){l.forEach(function(x){if(!seen[x.to]&&th.length<7){seen[x.to]=1;th.push(x)}})});
 return {t:d.hebrew.d+' ב'+d.month,tab:'home',kind:'text',html:ui.top(d.hebrew.d+' ב'+d.month,{sub:['יום ראשון','יום שני','יום שלישי','יום רביעי','יום חמישי','יום שישי','שבת'][d.weekday]+' · '+OR.greg(iso),tools:ui.b('go:day/'+en().add(iso,-1),OR.i('back',20),'ib','היום הקודם')+ui.b('go:day/'+en().add(iso,1),OR.i('next',20),'ib','היום הבא')})+ui.band()+
 (d.events.length||d.parasha?'<div class="sec dayev"><h2 class="big">'+E(d.events.length?d.events.join(' · '):'שבוע פרשת '+d.parasha)+'</h2>'+(d.events.length&&d.parasha?'<p class="sub">שבוע פרשת '+E(d.parasha)+'</p>':'')+(d.omerText?'<p class="sub">'+E(OR.bare(d.omerText))+'</p>':'')+'</div>':'')+
 (!en().adds?'':ui.sec('מה משתנה בתפילה',adds.length?'<ul class="chg">'+adds.map(function(x){return '<li><b>'+E(x.t)+'</b>'+(WHERE[x.where]?' <small>'+WHERE[x.where]+'</small>':x.where&&!WHERE.hasOwnProperty(x.where)?' <small>'+E(x.where)+'</small>':'')+'</li>'}).join('')+'</ul>':'<p class="sub">יום רגיל. התפילה כסדרה.</p>'))+
 ui.sec('התפילות של היום הזה','<div class="chips">'+pray.map(function(x){return ui.chip({to:x[0],t:x[1]})}).join('')+'</div>')+
 (H.length?ui.sec(iso===OR.clock().focusIso?'הילולא: מי נפטר היום':'הילולא: מי נפטר ביום הזה','<div class="rows">'+H.slice(0,8).map(function(r){var p=P[r.p]||{id:r.p,n:r.n,era:'acharonim',c:r.c};return ui.row({to:'person/'+r.p,icon:OR.seal(p,{size:46}),t:p.s||r.n,s:OR.passed(p,p.s||r.n,d,iso===OR.clock().focusIso),over:r.sure===false?'לפי מסורת':''})}).join('')+'</div>'):'')+
 (se.length?ui.sec('לימוד לעונה',ui.rows(se.slice(0,4).map(function(x){return ui.row({to:x.path||'community/'+me.father,icon:OR.i('leaf',22),t:x.t,s:x.b})}))):'')+
 ui.sec('זמני היום','<div class="rows tms">'+keys.filter(function(k){return z[k]!=null}).map(function(k){return '<div class="row"><span class="rt"><b>'+E(m[k][0])+'</b></span><span class="re">'+en().clock(z[k],k)+'</span></div>'}).join('')+'</div>')+
 (st&&(st.daf||st.psalms)?ui.sec('לימוד',ui.rows([st.daf&&ui.row({to:st.daf.path||'learn',icon:OR.i('book',22),t:'הדף היומי',s:st.daf.t||st.daf}),st.psalms&&ui.row({to:'psalms/today',icon:OR.i('psalms',22),t:'תהילים',s:typeof st.psalms==='string'?st.psalms:st.psalms.t||''})])):'')+OR.threadBox(th,'מה קשור ליום הזה')}})})});
})();
