/* חלמתי על…: כל חלום, הסבר טוב, פסוק ומקור.
   הכלל: ״כל החלומות הולכים אחר הפה״ (ברכות נ״ה ע״ב), ולכן מציגים את הפתרון הטוב. צד אחר שכתוב בגמרא נאמר בשורה קטנה.
   כשאין לדבר סימן בגמרא (p) אומרים את זה, ונותנים פסוק טוב, כדרכו של רבי יהושע בן לוי. התוכן: data-src/dreams/dreams.cjs */
(function(){
'use strict';
var ui=OR.ui,E=OR.esc,A=OR.art;
OR.prep.dreams=function(o){o.byId={};o.list.forEach(function(d){o.byId[d.id]=d;d._k=[d.n].concat(d.q).filter(Boolean).map(OR.norm)});return o};
/* מה שכתבו יכול להיות משפט: ״חלמתי שנחש רדף אחריי״. כל מילה נבדקת לבד, וגם בלי אותיות שימוש */
var SKIP={};'חלמתי על של את עם אני היה הייתה שהיה שהייתה שאני הוא היא לי לא כל זה בחלום חלום ראיתי יש אחד אחת גדול גדולה קטן קטנה הרבה ואז פתאום מישהו משהו שלי'.split(' ').forEach(function(w){SKIP[OR.norm(w)]=1});
function forms(w){var o=[w];if(w.length>3&&/^[שוהבלמכ]/.test(w)){o.push(w.slice(1));if(w.length>4&&/^[ושכ][הבלמ]/.test(w))o.push(w.slice(2))}return o}
OR.dreams={find:function(q,D){D=D||OR.sets.dreams;q=OR.norm(q).replace(/^(חלמתי|חלמנו|חלום)\s+(על\s+)?/,'').replace(/^(על|שאני|ש)\s+/,'');if(!D||q.length<2)return [];
 var ws=q.split(' ').filter(function(w){return w.length>1&&!SKIP[w]}),out=[];if(ws.length)q=ws.join(' ');
 D.list.forEach(function(d,i){var s=0;d._k.forEach(function(k,j){var v=0;if(k===q)v=100;else if(q.length>2&&k.indexOf(q)===0)v=80-Math.min(9,k.length-q.length);
   else ws.forEach(function(w){forms(w).forEach(function(f,n){if(f.length<2)return;if(k===f)v=Math.max(v,70-n*4);else if(k.indexOf(' ')>0&&k.length>4&&(' '+q+' ').indexOf(' '+k+' ')>=0)v=Math.max(v,88);else if(f.length>3&&k.indexOf(f)===0)v=Math.max(v,52-n*4)})});
   if(v&&!j)v+=2;if(v>s)s=v});if(s)out.push([s-(d.hide&&s<70?60:0),i,d])});
 return out.filter(function(x){return x[0]>30}).sort(function(a,b){return b[0]-a[0]||a[1]-b[1]}).map(function(x){return x[2]})}};
function img(k){return '<img class="drp" src="'+OR.url('img/t/'+k+'.webp')+'" alt="" loading="lazy" decoding="async">'}
function row(d){return ui.row({to:d.go||'dreams/'+d.id,icon:d.pic?img(d.pic):ui.pi('tool-dreams',52),t:d.t,s:d.h})}
function one(D,d){
 var sib=D.list.filter(function(x){return x.c===d.c&&x!==d&&!x.hide}),i=D.list.indexOf(d),nx=sib.filter(function(x){return D.list.indexOf(x)>i}).concat(sib).slice(0,3);
 return {t:d.t,tab:'extras',kind:'text',key:'dream/'+d.id,html:ui.top('חלמתי על…',{tools:OR.read.tools()})+(d.pic&&!d.sm?'<div class="ph" style="height:190px">'+A.pic(d.pic,{eager:1})+'</div>'+ui.band():'')+
  '<article class="prose st dr" style="font-size:calc(var(--fs)*.79)">'+(d.sm?A.pic(d.pic,{eager:1,small:1,cls:'drb'}):'')+'<h1>'+E(d.t)+'</h1><p class="drh">'+E(d.h)+'</p>'+d.b.map(function(p){return '<p>'+E(p)+'</p>'}).join('')+'</article>'+
  (d.v?'<div class="homeb drv"><small>'+(d.p?'פסוק טוב לחלום הזה':'הפסוק')+'</small><p class="txt">'+OR.txt(d.v[0])+'</p><div>'+ui.a(d.v[2],E(d.v[1]),'more')+'</div></div>':'')+
  (d.p?'<p class="drn">לא מצאנו בגמרא סימן מיוחד לזה. רבי יהושע בן לוי לימד להקדים לחלום פסוק טוב, וכך עשינו.</p>':'')+(d.x?'<p class="drn">'+E(d.x)+'</p>':'')+
  '<div class="sec"><div class="chips">'+ui.chip({to:'dreams/good',t:'להפוך חלום לטובה'})+ui.chip({to:'dreams',t:'לחפש עוד חלום'})+'</div>'+(d.s.length||d.p?OR.sources(d.s.length?d.s:[['ברכות נ״ו ע״ב, רבי יהושע בן לוי','book/b1/110/9']]):'')+'</div>'+
  (nx.length?ui.sec('חלמתי גם על…',ui.rows(nx.map(row))):'')}}
function good(D){
 return {t:'להפוך חלום לטובה',tab:'extras',kind:'text',key:'dream/good',html:ui.top('להפוך חלום לטובה',{tools:OR.read.tools()})+'<div class="ph" style="height:150px">'+A.pic('dawn',{eager:1})+'</div>'+ui.band()+
  '<div class="prose" style="padding-top:16px"><p>קמנו מחלום והלב כבד? הולכים לשלושה שאוהבים אותנו, ועושים את זה יחד. זה נקרא הטבת חלום.</p></div>'+
  ui.sec('מה אומרים',[['החולם או החולמת','חֶלְמָא טָבָא חֲזַאי','חלום טוב ראיתי'],['השלושה, שבע פעמים','טָבָא הוּא וְטָבָא לֶיהֱוֵי. רַחֲמָנָא לְשַׁוְּיֵיהּ לְטָב','טוב הוא, ולטובה יהיה. ה׳ יעשה אותו לטובה']].map(function(x){return '<div class="drs"><small>'+x[0]+'</small><p class="txt">'+OR.txt(x[1])+'</p><p>'+x[2]+'</p></div>'}).join(''))+
  D.good.map(function(g){return ui.sec(g[0],g[1].map(function(v){return '<div class="drs"><p class="txt">'+OR.txt(v[0])+'</p>'+ui.a(v[2],E(v[1]),'more')+'</div>'}).join(''))}).join('')+
  '<div class="sec"><p class="sub">אין שלושה ליד? מבקשים על החלום בתפילה, אומרים פרק תהילים ונותנים צדקה. חלום שחוזר ומעיק, כדאי לספר עליו למישהו קרוב.</p>'+OR.sources([['ברכות נ״ה ע״ב','book/b1/108/7'],['שולחן ערוך, אורח חיים ר״כ, א׳','book/sa1/220/1'],['כף החיים, אורח חיים רפ״ח','book/kaf1/281/65']])+'</div>'}}
OR.screen('dreams',function(a){return OR.need('dreams').then(function(D){
 if(a[0]==='good')return good(D);
 if(a[0]==='cat'){var c=D.cats.filter(function(x){return x[0]===a[1]})[0];if(c)return {t:c[1],tab:'extras',html:ui.top('חלמתי על…',{sub:c[1]})+'<div class="sec" style="padding-top:8px">'+ui.rows(D.list.filter(function(d){return d.c===c[0]&&!d.hide}).map(row))+'</div>'}}
 if(a[0]){var d=D.byId[a[0]];if(d)return one(D,d)}
 var pop=POP.map(function(i){return D.byId[i]});
 return {t:'חלמתי על…',tab:'extras',html:ui.top('חלמתי על…')+'<div class="ph" style="height:150px">'+A.pic('nightgrove',{eager:1})+'</div>'+ui.band()+
  '<div class="sec drq"><label for="drq">על מה חלמת?</label><input id="drq" type="search" autocomplete="off" enterkeyhint="search" placeholder="נחש, שיניים, מים, חתונה…"><div id="drr" aria-live="polite"></div></div><div id="drm">'+
  '<div class="prose" style="padding-top:4px"><p>חכמים לימדו שהחלום הולך אחר הפה. לכן פותרים אותו כאן לטובה, ולכל אחד יש מקור או פסוק.</p></div>'+
  '<div class="sec"><div class="chips">'+pop.map(function(d){return ui.chip({to:'dreams/'+d.id,t:d.n||d.q[0]})}).join('')+'</div></div>'+
  ui.sec('כל החלומות',ui.rows(D.cats.map(function(c){var l=D.list.filter(function(d){return d.c===c[0]&&!d.hide});return ui.row({to:'dreams/cat/'+c[0],icon:img(CI[c[0]]),t:c[1],s:l.slice(0,4).map(function(d){return d.n||d.q[0]}).join(', ')+(l.length>4?' ועוד':'')})})))+
  ui.sec('קמתם עצובים מחלום?',ui.rows([ui.row({to:'dreams/good',icon:ui.pi('heart',46),t:'להפוך חלום לטובה',s:'מה אומרים, מילה במילה'})]))+'</div>',
  after:function(r){var i=r.querySelector('#drq'),b=r.querySelector('#drr'),m=r.querySelector('#drm');function go(){var q=i.value.trim(),l=OR.dreams.find(q,D).slice(0,8);m.hidden=q.length>1;b.innerHTML=q.length<2?'':l.length?ui.rows(l.map(row)):'<p class="sub" style="margin-top:12px">לזה עוד אין אצלנו פתרון. אפשר לכתוב מילה אחת, למשל ״מים״. ועל כל חלום אפשר לומר: טוב הוא, ולטובה יהיה.</p>'+ui.a('dreams/good','להפוך חלום לטובה','btn lite sm')}
   i.oninput=go;i.onkeydown=function(e){if(e.key==='Enter'){var l=OR.dreams.find(i.value,D);if(l.length){i.blur();if(l.length===1||OR.norm(i.value)===l[0]._k[0])OR.go(l[0].go||'dreams/'+l[0].id)}}};if(a[0]&&a[0]!=='cat'){i.value=decodeURIComponent(a[0]);go()}}}})});
var CI={animals:'a-lion',plants:'apple',nature:'c-rainbow',home:'newhome',body:'dawn',people:'story-shabbat-table',torah:'lectern',acts:'path',about:'nightwindow'},
 POP=['snake','teeth','water','dead','wedding','baby','fall','money','dog','fire','chase','hair','fly','pregnant'];
})();
