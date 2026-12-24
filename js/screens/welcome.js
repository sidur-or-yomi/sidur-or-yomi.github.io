/* כניסה ראשונה: מי אני, הבית שלי, העיר. הכול משתנה מול העיניים. */
(function(){
'use strict';
var ui=OR.ui,A=OR.art,step=0,pick={},group='';
var GROUPS=OR.GROUPS=[['africa','צפון אפריקה'],['bavel','עיראק, סוריה ופרס'],['teiman','תימן ואתיופיה'],['sfarad','ספרד, טורקיה ואיטליה'],['ashkenaz','אשכנז וליטא'],['hasidut','חסידות'],['eretz','ארץ ישראל']];
function cities(v){return OR.engine.cities.map(function(c){return '<option value="'+c.id+'"'+(v===c.id?' selected':'')+'>'+OR.esc(c.n)+'</option>'}).join('')}
function com(){return OR.sets.communities}
/* בזמן שממלאים שם ועיר, מביאים בשקט את הציורים של העדות והחסידויות, ואחריהם את מה שמסך היום צריך */
var warmed=false;
function warm(){if(warmed||!com())return;warmed=true;
 var l=com().list.filter(function(x){return !x.parent&&x.id!=='hasid'}).map(function(x){return x}).sort(function(a,b){return (a.group==='hasidut')-(b.group==='hasidut')||nm(a).localeCompare(nm(b),'he')}).map(function(x){return 'img/t/'+A.face(x.id)+'.webp'}).filter(function(x,i,a){return a.indexOf(x)===i});
 var i=0,on=0;function next(){while(on<4&&i<l.length){on++;var m=new Image();m.onload=m.onerror=function(){on--;next()};m.src=OR.url(l[i++])}if(i>=l.length&&!on)rest(['people','stories','hilulot','seasons','halacha','qa','bedtime','iyun'])}
 function rest(a){if(!a.length)return;OR.need(a.shift()).catch(function(){}).then(function(){rest(a)})}
 setTimeout(next,250)}
OR.rites={edot:'עדות המזרח',ash:'אשכנז',sf:'ספרד',yemen:'תימן בלדי',chabad:'חב״ד'};
/* נוסחים שיש בהם עכשיו רק תפילות של ימות החול. למה שחסר מציעים נוסח קרוב, לתפילה אחת בלבד */
OR.partRite=function(r){return r==='chabad'||r==='yemen'};
/* בשם שמוצג כאן אין ״יוצאי״ ואין ״חסידי״: מרוקו, תימן, ברסלב */
function nm(x){return String(x.n).replace(/^יוצאי /,'').replace(/^חסידי /,'')}
/* העדה: קודם ״הכול״ לפי האלף בית, ואחריו לפי אזור. חסידות היא שאלה נפרדת, כי היא לא תלויה בעדה */
function tiles(which){
 var c=com(),me=pick,cur=c.byId[me[which]]||{},g=group||(cur.group&&cur.group!=='hasidut'?cur.group:'all'),G=[['all','הכול']].concat(GROUPS.filter(function(x){return x[0]!=='hasidut'}));
 var l=c.list.filter(function(x){return !x.parent&&x.group!=='hasidut'&&(g==='all'||x.group===g)});if(g==='all')l=l.slice().sort(function(a,b){return nm(a).localeCompare(nm(b),'he')});
 return '<div class="chips line">'+G.map(function(x){return ui.chip({act:'wg:'+x[0],t:x[1],on:g===x[0]})}).join('')+'</div>'+
 '<div class="homes" style="margin-top:11px">'+l.map(function(x){return ui.b('wh:'+x.id,A.pic(A.face(x.id),{small:1,eager:1})+'<span>'+OR.esc(nm(x))+'</span>',me[which]===x.id?'on':'','',' aria-pressed="'+(me[which]===x.id)+'"')}).join('')+'</div>'+subs(which)
}
/* חסידות: לא חובה, ולא קשורה לעדה. תימני יכול להיות חסיד חב״ד */
function court(){var c=com(),l=c.list.filter(function(x){return x.group==='hasidut'&&!x.parent&&x.id!=='hasid'});
 return '<h2>שייך לחסידות? <small style="font-weight:500;font-size:.72em;color:var(--ink2)">לא חובה</small></h2><div class="homes" style="margin-top:11px">'+l.map(function(x){return ui.b('wc:'+x.id,A.pic(A.face(x.id),{small:1})+'<span>'+OR.esc(nm(x))+'</span>',pick.court===x.id?'on':'','',' aria-pressed="'+(pick.court===x.id)+'"')}).join('')+'</div>'}
/* חצרות וקהילות משנה */
function subs(which){var c=com(),cur=c.byId[pick[which]];if(!cur)return '';var top=cur.parent||cur.id,s=c.list.filter(function(x){return x.parent===top});if(!s.length)return '';
 return '<h2>'+OR.esc(c.byId[top].group==='hasidut'?'איזו חצר?':'קהילה מסוימת?')+'</h2><div class="chips">'+[c.byId[top]].concat(s).map(function(x){return ui.chip({act:'wh:'+x.id,t:x.id===top?'כללי':nm(x),on:pick[which]===x.id})}).join('')+'</div>'}
function rites(){var x=com().byId[pick.father]||{},r=x.id==='shami'?['edot','yemen']:(x.rites||['edot']),k=pick.court?(pick.court==='chabad'?['chabad']:['sf']):[];return k.concat(r).filter(function(v,i,a){return a.indexOf(v)===i})}
function page(){
 var L=A.look(pick.father||'eretz'),x=com().byId[pick.father],h=x&&x.hello||{},b='',t='',s='',next='הלאה';
 if(step===0){t=pick.g==='f'?'ברוכה הבאה':pick.g==='m'?'ברוך הבא':'ברוכים הבאים';s=pick.g==='f'?'תפילה, תהילים, הדלקת נרות והפרשת חלה. הכול במקום אחד.':pick.g==='m'?'סידור, תפילין, תהילים, פרדס ודור דור. הכול במקום אחד.':'סידור, תהילים, פרדס ודור דור. הכול במקום אחד.';
  b='<h1>למי הסידור?</h1><p class="lead">התפילות, סדר היום והסיפורים מסתדרים לפי זה. ממלאים רק פעם אחת, וזה נשמר במכשיר.</p><div class="two">'+ui.b('wm:m',ui.pi('tefillin',56)+'<span>גבר</span>',pick.g==='m'?'on':'','',' aria-pressed="'+(pick.g==='m')+'"')+ui.b('wm:f',ui.pi('candles',56)+'<span>אישה</span>',pick.g==='f'?'on':'','',' aria-pressed="'+(pick.g==='f')+'"')+'</div>'+
  '<h2>באיזו עיר?</h2><input type="search" id="wcq" placeholder="בוחרים עיר, או כותבים אות ראשונה" aria-label="עיר" autocomplete="off"><div id="wcr" class="chips" style="margin-top:8px;max-height:176px;overflow:auto"></div><select id="wcity" hidden style="display:none" aria-label="עיר">'+(pick.city?'':'<option value="" selected disabled>לבחור עיר</option>')+cities(pick.city)+'</select><p class="lead" style="margin-top:7px;font-size:14.5px">לפיה מחושבים זמני היום. אפשר לשנות תמיד.</p><div id="lf" class="lf"></div>'}
 if(step===1){t=x?x.n:'הבית שלי';s=x?(h.shabbat||x.intro||''):'';
  b='<h1>מה המנהג של בית אבא?</h1><p class="lead">לפיו נקבעים הנוסח, המנהגים, ההילולות והסיפורים.</p>'+tiles('father')+court();
  if(x&&rites().length>1)b+='<h2>לפי איזה סידור מתפללים?</h2>'+ui.seg('wr',rites().map(function(r){return [r,OR.rites[r]]}),pick.rite);
  if(x&&OR.partRite(pick.rite))b+='<p class="lead" style="margin-top:12px;font-size:15px">התפילות של ימות החול בנוסח '+OR.rites[pick.rite]+' כבר כאן. קידוש, הבדלה ועוד כמה ברכות בדרך, ועד אז מציעים להן נוסח קרוב.'+(pick.rite==='yemen'?' מי שנוהג שאמי בוחר עדות המזרח.':'')+'</p>'}
 if(step===2){var y=com().byId[pick.mother];t='בית אמא';s=y?y.n:'';if(y)L=A.look(y.id);next=pick.mother?'לפתוח את הסידור':'לפתוח בלי בית אמא';
  b='<h1>ומה המנהג של בית אמא?</h1><p class="lead">אפשר להוסיף גם את הבית של אמא. הנוסח נשאר של בית אבא, והסיפורים, השירים וההילולות מגיעים משני הבתים.</p>'+tiles('mother')}
 return '<div class="wel"><div class="wh">'+A.pic(step===0?(pick.g==='f'?'story-mother-candles':pick.g==='m'?'story-father-son':L.p):step===2&&pick.mother?A.face(pick.mother):pick.father?A.face(pick.father):L.p,{eager:1})+'<div class="wt"><b>'+OR.esc(t)+'</b><span class="hello">'+OR.esc(s)+'</span></div></div><div class="band"></div><div class="wb"><div class="dots">'+[0,1,2].map(function(i){return '<i class="'+(i<=step?'on':'')+'"></i>'}).join('')+'</div>'+b+
 '<div class="wf">'+(step?ui.b('wb','חזרה','btn lite'):'')+ui.b('wn',next,'btn'+(ready()?'':' off'))+(step===0&&!OR.me().done?ui.b('quickin','להתפלל עכשיו, בלי הרשמה','now0'):'')+'</div></div></div>'
}
function ready(){return step===0?!!pick.g&&!!pick.city:step===1?!!pick.father:true}
function draw(keep){var y=scrollY;OR.theme({g:pick.g||'m',father:pick.father||'eretz'});OR.$('#app').innerHTML=page();window.scrollTo(0,keep?y:0);bind();if(!keep){var h=OR.$('#app h1');h.tabIndex=-1;h.focus({preventScroll:true})}}
function bind(){var lf=OR.$('#lf');if(lf)OR.lifeEdit(lf,pick);var s=OR.$('#wcity');if(s)s.onchange=function(){pick.city=s.value;draw(true)};var cq=OR.$('#wcq'),cr=OR.$('#wcr');if(cq&&cr&&s){var C=OR.engine.cities,cn=function(){var c=C.filter(function(x){return x.id===pick.city})[0];return c?c.n:''},show=function(v){var l=!v?C.slice().sort(function(a,b){return a.n.localeCompare(b.n,'he')}):(function(){var a=C.filter(function(c){return c.n.indexOf(v)===0});if(!a.length)a=C.filter(function(c){return c.n.indexOf(v)>0});return a.sort(function(x,y){return x.n.localeCompare(y.n,'he')})})();
   cr.innerHTML=l.map(function(c){return '<button type="button" class="chip'+(c.id===pick.city?' on':'')+'" data-c="'+c.id+'">'+OR.esc(c.n)+'</button>'}).join('');return l};
  cq.value=cn();cq.onfocus=function(){cq.select();show('')};
  cq.oninput=function(){var l=show(cq.value.trim());if(l.length===1){s.value=l[0].id;pick.city=l[0].id;show(cq.value.trim())}};
  cr.onclick=function(e){var b=e.target.closest('[data-c]');if(!b)return;pick.city=b.getAttribute('data-c');s.value=pick.city;draw(true)};
  cq.onkeydown=function(e){if(e.key==='Enter'&&pick.city){e.preventDefault();draw(true)}}}var on=document.querySelector('.chips.line .on');if(on)on.scrollIntoView({block:'nearest',inline:'center'})}
/* כניסה מיידית: לחיצה אחת על הנוסח, וכל השאר אפשר אחר כך */
OR.act.quickin=function(){OR.sheet('איזה נוסח?',[['m','גבר'],['f','אישה']].map(function(g){return '<h3 class="lfh">'+g[1]+' <small>מתפללים בנוסח</small></h3><div class="q3">'+['edot','ash','sf','chabad','yemen'].map(function(r){return ui.b('quickgo:'+g[0]+'-'+r,OR.rites[r],'btn lite')}).join('')+'</div>'}).join('')+'<h3 class="lfh">זמני היום לפי</h3><select id="qcity" aria-label="עיר">'+cities(pick.city||'jerusalem')+'</select><p class="sub" style="margin-top:12px;color:var(--ink2);font-size:14.5px">זה הכול. בית ושם אפשר להוסיף מתי שרוצים בהגדרות.</p>',{after:function(s){OR.$('#qcity',s).onchange=function(){pick.city=this.value}}})};
OR.act.quickgo=function(v){v=v.split('-');OR.setMe({g:v[0],rite:v[1],want:v[1],father:{chabad:'chabad',yemen:'yemen'}[v[1]]||'eretz',mother:'',city:pick.city||'jerusalem',walled:(pick.city||'jerusalem')==='jerusalem',done:true});step=0;OR.closeSheet();OR.go(OR.engine.build?'pray/'+OR.clock().svc:'home',true)};
OR.act.wm=function(v){pick.g=v;draw(true)};
OR.act.wg=function(v){group=v;draw(true)};
OR.act.wc=function(v){pick.court=pick.court===v?'':v;pick.rite=rites()[0];pick.temp='';draw(true)};
OR.act.wh=function(v){var w=step===2?'mother':'father';if(w==='mother'&&pick.mother===v)pick.mother='';else pick[w]=v;group='';if(w==='father'){pick.rite=rites()[0];pick.temp=''}draw(true)};
OR.act.wr=function(v){pick.rite=v;pick.temp='';draw(true)};OR.act.wt=function(v){pick.temp=v;draw(true)};
OR.act.wb=function(){step--;group='';draw()};
OR.act.wn=function(){if(!ready()){OR.toast(step===0?(pick.g?'נשאר לבחור עיר, בשביל זמני היום':'נשאר לבחור: גבר או אישה'):'נשאר לבחור בית אחד מהרשימה');var m=step===0&&pick.g?OR.$('#wcity'):null;if(m)m.focus();return}if(step<2){step++;group='';draw();return}
 var walled=pick.city==='jerusalem';OR.setMe({g:pick.g,father:pick.father,mother:pick.mother||'',rite:pick.rite,want:pick.rite,court:pick.court||'',city:pick.city,walled:walled,name:(pick.name||'').trim(),life:pick.life||'',kids:!!pick.kids,done:true});OR.store.set('asked',1);step=0;OR.go('home',true)};
OR.screen('welcome',function(){return OR.need('communities').then(function(){var me=OR.me();step=0;group='';pick=me.done?{name:me.name,life:me.life,kids:me.kids,g:me.g,father:me.father,mother:me.mother,court:me.court||'',rite:me.want||me.rite,temp:me.want&&me.want!==me.rite?me.rite:'',city:me.city}:{g:'',father:'',mother:'',rite:'edot',city:''};
 return {t:'הבית שלי',bare:true,html:page(),after:function(r){var x=bind(r);warm();return x},trail:false}})});
})();
