/* העץ שלי: קרובי המשפחה, ימי השנה, והחיבור אל הצדיקים שבדור דור.
   הכול נשמר רק במכשיר, במפתח tree, ונכנס לגיבוי שהמשתמש שומר אצלו. אין כאן שליחה לשום מקום.
   tree = {v:1, p:[{id, n: שם, r: קרבה, rt: קרבה במילים, d, mn, a: 1 לאדר א׳, y: שנה, note, link:{p: מזהה בדור דור, how}}]} */
(function(){
'use strict';
var ui=OR.ui,A=OR.art,E=OR.esc,St=OR.store;
var REL=[['father','אבא',1],['mother','אמא',1],['ff','סבא מצד אבא',2],['fm','סבתא מצד אבא',2],['mf','סבא מצד אמא',2],['mm','סבתא מצד אמא',2],['ggf','סבא רבא',3],['ggm','סבתא רבתא',3],['spouse','',0],['brother','אח',0],['sister','אחות',0],['son','בן',-1],['daughter','בת',-1],['uncle','דוד',9],['aunt','דודה',9],['cousin','בן דוד או בת דודה',9],['other','קרבה אחרת',9]],
 LEVEL=[[3,'סבים רבים'],[2,'סבים וסבתות'],[1,'ההורים'],[0,'אני ובני הבית'],[-1,'הילדים'],[9,'עוד קרובים']],
 MON=[['7','תשרי'],['8','חשוון'],['9','כסלו'],['10','טבת'],['11','שבט'],['12','אדר'],['12a','אדר א׳'],['13','אדר ב׳'],['1','ניסן'],['2','אייר'],['3','סיוון'],['4','תמוז'],['5','אב'],['6','אלול']];
var str=function(v,n){return String(v==null?'':v).replace(/[\u0000-\u001f]+/g,' ').trim().slice(0,n)};
function all(){var t=St.get('tree',null),l=t&&Array.isArray(t.p)?t.p:[];return l.filter(function(x){return x&&typeof x==='object'&&/^[\w-]{1,40}$/.test(x.id||'')&&str(x.n,60)}).map(function(x){var o={id:x.id,n:str(x.n,60),r:x.r,rt:str(x.rt,40),y:str(x.y,20),note:str(x.note,400)};if(+x.d>=1&&+x.d<=30&&+x.mn>=1&&+x.mn<=13){o.d=+x.d;o.mn=+x.mn;if(x.a)o.a=1}if(x.link&&typeof x.link.p==='string')o.link={p:x.link.p,how:str(x.link.how,60)};return o})}
function save(l){St.set('tree',{v:1,p:l})}
function get(id){return all().filter(function(x){return x.id===id})[0]}
function put(o){var l=all(),i=l.map(function(x){return x.id}).indexOf(o.id);if(i<0)l.push(o);else l[i]=o;save(l)}
function relOf(x){return REL.filter(function(r){return r[0]===x.r})[0]||REL[REL.length-1]}
function relName(x){var r=relOf(x);return x.rt||(r[0]==='spouse'?OR.T('אשתי','בעלי'):r[0]==='other'?'קרוב משפחה':r[1])}
var mname=function(x){return x.a?'אדר א׳':(MON.filter(function(m){return m[0]===String(x.mn)})[0]||[])[1]||''},date=function(x){return x.d?OR.gem(x.d)+' ב'+mname(x):''};
function ini(x){return '<span class="tin" aria-hidden="true">'+E(x.n.replace(/^(סבא|סבתא|אבא|אמא|דוד|דודה|רבי|הרב) /,'').charAt(0))+'</span>'}
/* ---------- יום השנה ----------
   כל אדר בשנה פשוטה הוא אדר אחד. בשנה מעוברת מי שנפטר באדר סתם מופיע בשניהם, והשורה אומרת באיזה אדר מדובר. אין כאן הכרעה. */
function falls(x,d){if(!x.d)return '';var m=d.monthNum,two=!!d.leap&&x.mn===12&&!x.a,mon=!d.leap&&x.mn>=12?m===12:x.mn===12?(two?m===12||m===13:m===12):m===x.mn;
 if(!mon)return '';if(d.day===x.d)return two?'two':'yes';return x.d===30&&d.day===29&&d.monthLength===29?'short':''}
OR.treeNames=function(){return all().filter(function(x){return x.d}).map(function(x){return x.n})};
OR.treeDays=function(d){var l=all().filter(function(x){return x.d}),o=[],i;if(!l.length)return o;var me=OR.me(),en=OR.engine;
 for(i=0;i<=3;i++){var q=i?en.day(en.add(d.iso,i),{walled:me.walled}):d;l.forEach(function(x){var f=falls(x,q);if(!f)return;
  o.push({i:'candle2',t:'יום השנה של '+x.n,s:(i===0?'היום':i===1?'מחר, מתחיל הערב':i===2?'בעוד יומיים':'בעוד 3 ימים')+' · '+OR.gem(q.day)+' ב'+q.month+(f==='two'?'. השנה יש שני חודשי אדר, והמנהג שונה בין הקהילות.':f==='short'?'. החודש קצר השנה, ואין בו ל׳.':''),to:'tree/day/'+x.id})})}
 return o};
function nextDay(x){var en=OR.engine,iso=OR.clock().focusIso,i,o=[];for(i=0;i<400;i++){var q=en.day(en.add(iso,i));var f=falls(x,q);if(f){o.push([i,q,f]);if(f!=='two'||o.length>1)break;i+=20}if(o.length&&i>o[0][0]+40)break}return o}

/* ---------- העץ ---------- */
function linkCard(x,P){var p=x.link&&P.byId[x.link.p];return p?ui.a('person/'+p.id,OR.seal(p,{size:52})+'<span class="rt"><small>'+E(x.link.how||'קשור אל')+'</small><b>'+E(p.n)+'</b><small class="tgo">משם ממשיכים בדור דור</small></span>'+OR.i('next',16,'go'),'tlk'):''}
function person(x,P){return '<div class="trp"><div class="trr">'+ui.a('tree/edit/'+x.id,ini(x)+'<span class="rt"><b>'+E(x.n)+'</b><small>'+E([relName(x),date(x)?'יום השנה '+date(x):''].filter(Boolean).join(' · '))+'</small></span>','tra',x.n+', '+relName(x)+'. לעריכה')+(x.link&&P.byId[x.link.p]?'':ui.a('tree/link/'+x.id,'לחבר לצדיק','trl','לחבר את '+x.n+' לצדיק מדור דור'))+'</div>'+linkCard(x,P)+'</div>'}
var SAFE='<p class="tsf">'+OR.i('lock',16)+'<span>מה שנכתב כאן נשאר במכשיר שלך בלבד ואינו נשלח לשום מקום.</span></p>';
var from=false;
function done(){if(from){from=false;history.back()}else OR.go('tree',true)}
OR.screen('tree',function(a){return Promise.all([OR.need('people'),OR.need('communities'),OR.need('names').catch(function(){})]).then(function(r){
 var P=r[0],me=OR.me();
 if(a[0]==='add'||a[0]==='edit')return form(a[0]==='edit'?get(a[1]):null,a[0]==='edit');
 if(a[0]==='link')return linker(get(a[1]),P);
 if(a[0]==='day')return dayPage(get(a[1]));
 var l=all(),seen={},fam=l.map(function(x){return x.link&&P.byId[x.link.p]}).concat(OR.greats(me.father),me.mother?OR.greats(me.mother):[]).filter(function(p){return p&&!seen[p.id]&&(seen[p.id]=1)}),n=OR.name?OR.name():'';
 from=true;
 return {t:'העץ שלי',tab:'people',html:ui.top('העץ שלי',{sub:'רק במכשיר הזה'})+SAFE+
  (l.length?'<div class="sec trt" style="padding-top:6px">'+LEVEL.map(function(v){var z=l.filter(function(x){return relOf(x)[2]===v[0]});if(v[0]===0)return '<h3 class="age"><span>'+v[1]+'</span></h3><div class="trp"><div class="trr"><span class="tra">'+ini({n:n||'אני'})+'<span class="rt"><b>'+E(n||'אני')+'</b><small>'+E([OR.houseName(OR.community(me.father)),me.mother&&OR.community(me.mother)?'אמא: '+OR.community(me.mother).n:''].filter(Boolean).join(' · '))+'</small></span></span></div></div>'+z.map(function(x){return person(x,P)}).join('');return z.length?'<h3 class="age"><span>'+v[1]+'</span></h3>'+z.map(function(x){return person(x,P)}).join(''):''}).join('')+'</div><div class="sec">'+ui.a('tree/add','להוסיף קרוב','btn')+'</div>':
   '<div class="empty tre"><b>מתחילים מהקרובים</b><p>מוסיפים את אבא, אמא, סבא וסבתא. אפשר לרשום יום פטירה, והסידור יזכיר אותו. אם במשפחה יש צדיק שמופיע בדור דור, מחברים אליו, ומשם השרשרת ממשיכה.</p>'+ui.a('tree/add','להוסיף קרוב ראשון','btn')+'</div>')+
  (fam.length?ui.sec('הרבנים והקדושים מהבית שלי','<div class="kin wide pgal">'+fam.slice(0,14).map(function(p){return ui.a('person/'+p.id,OR.seal(p,{size:76})+'<b>'+E(p.s||p.n)+'</b>')}).join('')+'</div>',{more:['people/house/'+me.father,'לרשימה']}):'')+
  (l.length?'<p class="in hsn">כדי לא לאבד את העץ אפשר לשמור '+ui.a('settings','גיבוי בהגדרות','lnk')+'. הקובץ נשמר אצלך.</p>':'')}})});

/* ---------- הוספה ועריכה ---------- */
function form(x,edit){if(edit&&!x)return lost();x=x||{};var opt=function(l,v){return l.map(function(o){return '<option value="'+E(o[0])+'"'+(String(o[0])===String(v)?' selected':'')+'>'+E(o[1])+'</option>'}).join('')},days=[['','יום']],i,cur=x.a?'12a':x.mn||'';for(i=1;i<=30;i++)days.push([i,OR.gem(i)]);
 OR.act.tsave=function(){var v=function(k){var e=OR.$('#t-'+k);return e?e.value:''},n=str(v('n'),60),er=OR.$('#t-er'),d=+v('d'),m=v('m');if(!n){er.textContent='חסר שם.';OR.$('#t-n').focus();return}if(!!d!==!!m){er.textContent='לתאריך צריך גם יום וגם חודש.';OR.$(d?'#t-m':'#t-d').focus();return}
  var o={id:x.id||'t'+Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36),n:n,r:v('r')||'other',rt:str(v('rt'),40),y:str(v('y'),20),note:str(v('note'),400)};if(d&&m){o.d=d;o.mn=parseInt(m,10);if(m==='12a')o.a=1}if(x.link)o.link=x.link;put(o);OR.toast('נשמר במכשיר');done()};
 OR.act.tdel=function(){OR.sheet('להסיר מהעץ?','<p style="font-size:17px;margin-bottom:14px">'+E(x.n)+' וכל מה שנכתב כאן יימחקו מהמכשיר. אי אפשר לבטל.</p><div class="chips">'+ui.b('tdely','להסיר','btn')+ui.b('sheet:x','להשאיר','btn lite')+'</div>')};
 OR.act.tdely=function(){save(all().filter(function(y){return y.id!==x.id}));OR.closeSheet();OR.toast('הוסר מהעץ');done()};
 OR.act.tunlink=function(){var o=get(x.id);if(!o)return;delete o.link;put(o);OR.toast('החיבור הוסר');OR.render(true)};
 var P=OR.sets.people,p=x.link&&P.byId[x.link.p],rels=REL.map(function(r){return r[0]==='spouse'?['spouse',OR.T('אישה','בעל')]:[r[0],r[1]]});
 return {t:edit?x.n:'קרוב חדש',tab:'people',trail:false,html:ui.top(edit?x.n:'להוסיף קרוב')+SAFE+'<div class="sec tfm" style="padding-top:4px">'+
  '<label for="t-n">שם</label><input type="text" id="t-n" maxlength="60" autocomplete="off" placeholder="למשל: סבא יעקב" value="'+E(x.n||'')+'">'+
  '<label for="t-r">מי זה בשבילי</label><select id="t-r">'+opt(rels,x.r||'father')+'</select>'+
  '<label for="t-rt">במילים שלי <small>לא חובה</small></label><input type="text" id="t-rt" maxlength="40" autocomplete="off" placeholder="למשל: אח של סבא" value="'+E(x.rt||'')+'">'+
  '<fieldset><legend>יום הפטירה <small>לא חובה</small></legend><div class="tdt"><select id="t-d" aria-label="יום בחודש">'+opt(days,x.d||'')+'</select><select id="t-m" aria-label="חודש">'+opt([['','חודש']].concat(MON),cur)+'</select><input type="text" id="t-y" maxlength="20" autocomplete="off" placeholder="שנה" aria-label="שנה, לא חובה" value="'+E(x.y||'')+'"></div></fieldset>'+
  '<label for="t-note">משהו לזכור <small>לא חובה</small></label><textarea id="t-note" rows="3" maxlength="400">'+E(x.note||'')+'</textarea>'+
  (edit?(p?'<div class="tpl">'+linkCard(x,P)+ui.b('tunlink','להסיר את החיבור','more')+'</div>':ui.row({to:'tree/link/'+x.id,icon:OR.i('thread',22),t:'קרוב של צדיק מדור דור',s:'לחפש ולחבר'})):'')+
  '<p class="ter" id="t-er" role="alert"></p><div class="chips">'+ui.b('tsave','לשמור','btn')+(edit?ui.b('tdel','להסיר מהעץ','btn lite'):'')+'</div></div>'}}
function lost(){return {t:'',trail:false,html:ui.top('')+ui.empty('לא נמצא בעץ','',ui.a('tree','לעץ שלי','btn'))}}

/* ---------- חיבור לצדיק ---------- */
function linker(x,P){if(!x)return lost();var me=OR.me(),sug=OR.greats(me.father).concat(me.mother?OR.greats(me.mother):[]).filter(function(p,i,l){return l.indexOf(p)===i}).slice(0,8),HOW=['נכד של','נכדה של','נין של','מצאצאי','אחיין של','ממשפחת'];
 function rows(l){return l.map(function(p){return ui.row({act:'tpick:'+p.id,icon:OR.seal(p,{size:48}),t:p.s||p.n,s:p.s&&p.n!==p.s?p.n:p.lead})}).join('')}
 OR.act.tpick=function(id){var p=P.byId[id];if(!p)return;OR.sheet(p.s||p.n,'<p style="font-size:17px;margin-bottom:10px">מה הקשר של '+E(x.n)+' אל '+E(p.s||p.n)+'?</p><input type="text" id="t-how" maxlength="60" autocomplete="off" aria-label="מה הקשר" placeholder="למשל: נכד של" value="'+E(x.link&&x.link.p===id?x.link.how:'')+'"><div class="chips" style="margin:10px 0 16px">'+HOW.map(function(h){return ui.b('thow:'+h,E(h),'chip')}).join('')+'</div>'+ui.b('tlink:'+id,'לחבר','btn'))};
 OR.act.thow=function(h){OR.$('#t-how').value=h};
 OR.act.tlink=function(id){var o=get(x.id);if(!o)return;o.link={p:id,how:str(OR.$('#t-how').value,60)};put(o);OR.closeSheet();OR.toast('מחובר');done()};
 return {t:'חיבור לצדיק',tab:'people',trail:false,html:ui.top('לחבר לצדיק',{sub:x.n})+SAFE+'<div class="sec" style="padding-top:4px"><input type="search" id="tq" placeholder="שם הצדיק, כינוי או ספר" aria-label="חיפוש בדור דור" autocomplete="off" enterkeyhint="search"><div class="rows" id="tr">'+(sug.length?'<h3 class="gen">מהבית שלי</h3>'+rows(sug):'')+'</div></div>',
  after:function(){var q=OR.$('#tq'),o=OR.$('#tr'),base=o.innerHTML,t;q.addEventListener('input',function(){clearTimeout(t);t=setTimeout(function(){var v=q.value.trim(),l=v?OR.findPeople(v,16).filter(function(p){return P.byId[p.id]}):[];o.innerHTML=v?(l.length?rows(l):'<p class="sub" style="padding:14px 0">לא מצאנו בדור דור. אפשר לנסות כינוי או שם משפחה.</p>'):base},90)})}}}

/* ---------- יום השנה: מפנה אל מה שכבר כתוב במדריך ---------- */
function dayPage(x){if(!x||!x.d)return lost();return OR.need('guides').catch(function(){}).then(function(G){var nx=nextDay(x),g=G&&G.byId.memorial;
 return {t:'יום השנה',tab:'home',html:ui.top('יום השנה',{sub:x.n})+'<div class="ph" style="height:150px">'+A.pic('memory',{eager:1})+'</div>'+ui.band()+'<div class="prose" style="padding-top:16px"><h1 style="font-size:28px">'+E(x.n)+'</h1><p class="hld">'+E([date(x),x.y].filter(Boolean).join(' · '))+'</p>'+(x.note?'<p>'+E(x.note)+'</p>':'')+'</div>'+
  (nx.length?ui.sec('מתי זה חל',ui.rows(nx.map(function(z){return ui.row({to:'day/'+z[1].iso,icon:ui.pi('candle2',44),t:(z[0]===0?'היום':z[0]===1?'מחר':'בעוד '+z[0]+' ימים')+' · '+OR.gem(z[1].day)+' ב'+z[1].month,s:z[1].weekdayName+(OR.greg?' '+OR.greg(z[1].iso):'')+'. היום מתחיל בערב שלפניו.'})}))+(nx[0][2]==='two'?'<p class="hsn">השנה יש שני חודשי אדר, והמנהג באיזה מהם מציינים שונה בין הקהילות. שואלים את הרב.</p>':nx[0][2]==='short'?'<p class="hsn">השנה אין ל׳ בחודש הזה. שואלים את הרב באיזה יום מציינים.</p>':'')):'')+
  ui.sec('מה עושים',ui.rows([g&&ui.row({to:'guide/memorial',icon:ui.pi('lampscroll',44),t:g.t,s:'ההתכנסות, הקדיש וההשכבה'}),ui.row({to:'ilui',icon:ui.pi('candle2',46),t:'משנה אחת ביום',s:'לעילוי נשמה, קצרה או רגילה'}),ui.row({to:'together/mishna',icon:ui.pi('circle',46),t:'משניות בין בני המשפחה',s:'מחלקים, וכל אחד לומד חלק. את השם כותבים שם רק אם רוצים'}),ui.row({to:'together/psalms/neshama',icon:ui.pi('envelopes',44),t:'תהילים לעילוי נשמה, בין כולם',s:'כל אחד מקבל פרקים, והספר נשלם יחד'}),ui.row({to:'psalms',icon:ui.pi('harp',44),t:'לקרוא תהילים'})]))+
  '<div class="sec">'+ui.a('tree/edit/'+x.id,'לעריכה','btn lite sm')+'</div>'}})}
OR.treeRow=function(){var n=all().length;return ui.row({to:'tree',icon:ui.pi('olive',44),t:'העץ שלי · רק במכשיר הזה',s:n?(n===1?'קרוב אחד':n+' קרובים')+', והחיבור לצדיקים':'המשפחה, ימי השנה והחיבור לצדיקים'})};
})();
