/* תולדות: כל שם שלוחצים עליו נפתח כאן. מאדם הראשון ועד הדורות שלפנינו. */
(function(){
'use strict';
var ui=OR.ui,A=OR.art,E=OR.esc,ORDER=['adam','avot','egypt','judges','kings','prophets','return','zugot','tannaim','amoraim','savoraim','geonim','rishonim','acharonim','recent'];
var ABOUT={adam:'עשרה דורות מאדם עד נח, ועשרה מנח עד אברהם.',avot:'אברהם, יצחק ויעקב, האימהות והשבטים.',egypt:'משה, אהרן ומרים, ארבעים שנה במדבר והכניסה לארץ.',judges:'מעתניאל ודבורה ועד שמואל.',kings:'שאול, דוד, שלמה והמלכים שאחריהם.',prophets:'הנביאים והנביאות, ודבריהם שנשארו.',return:'דניאל, אסתר ומרדכי, עזרא ונחמיה ואנשי כנסת הגדולה.',zugot:'מאנטיגנוס ועד הלל ושמאי.',tannaim:'חכמי המשנה.',amoraim:'חכמי התלמוד בבבל ובארץ ישראל.',savoraim:'הדור שחתם את התלמוד.',geonim:'ראשי ישיבות סורא ופומבדיתא.',rishonim:'מהרי״ף ורש״י ועד גירוש ספרד.',acharonim:'מבית יוסף והאר״י ועד לפני כמאה שנה.',recent:'גדולי הדורות האחרונים, זכר צדיקים לברכה.'};
OR.prep.people=function(a){var o={list:a,byId:{},era:{},solo:{'רש״י':1}};a.forEach(function(p){o.byId[p.id]=p;(o.era[p.era]=o.era[p.era]||[]).push(p)});
 for(var k in o.era)o.era[k].sort(function(x,y){return (x.gen||99)-(y.gen||99)||((x.y||[])[1]||(x.y||[])[0]||9999)-((y.y||[])[1]||(y.y||[])[0]||9999)||x.lvl<y.lvl||0});return o};
/* שנים: קודם לבריאת העולם, ואחר כך הלועזי למי שצריך */
OR.hyear=function(y){var a=y<0?3761+y:3760+y,t=Math.floor(a/1000),r=a%1000;return (t?OR.gem(t):'')+(r?OR.gem(r):'')};
/* לפני כמה שנים: תמיד לצד השנים, כדי שלא יצטרכו לחשב. y לועזית, ולפני הספירה במינוס */
OR.agoN=function(n){return n<1?'השנה':n===1?'לפני שנה':n===2?'לפני שנתיים':'לפני '+(n<11?n+' שנים':n.toLocaleString('en-US')+' שנה')};
OR.ago=function(p){var y=p.y||[],now=new Date().getFullYear(),v=y[1]||y[0],f=p.g==='f',n;
 if(v){n=v<0?now-v-1:now-v;if(p.ya||v<0){n=Math.round(n/10)*10;return (y[1]?(f?'נפטרה ':'נפטר '):(f?'נולדה ':'נולד '))+'לפני כ־'+n.toLocaleString('en-US')+' שנה'}return (y[1]?(f?'נפטרה ':'נפטר '):(f?'נולדה ':'נולד '))+OR.agoN(n)}
 var e={adam:'לפני יותר מ־3,700 שנה',avot:'לפני יותר מ־3,500 שנה',egypt:'לפני כ־3,300 שנה',judges:'לפני כ־3,000 שנה',kings:'לפני 2,400 עד 2,900 שנה',prophets:'לפני 2,400 עד 2,900 שנה',return:'לפני כ־2,400 שנה',zugot:'לפני 2,000 עד 2,300 שנה',tannaim:'לפני כ־1,900 שנה',amoraim:'לפני 1,500 עד 1,800 שנה',savoraim:'לפני כ־1,500 שנה',geonim:'לפני 1,000 עד 1,400 שנה',rishonim:'לפני 500 עד 1,000 שנה',acharonim:'לפני 100 עד 500 שנה',recent:'ב־200 השנים האחרונות'}[p.era];return e?(f?'חייתה ':'חי ')+e:''};
/* היום נפטר הבני יששכר, לפני 185 שנה. ביום השנה סופרים בשנים עבריות. בטבת השנה הלועזית מתחלפת, ולכן שם ״בערך״ */
OR.passed=function(p,name,d,today){var f=p.g==='f',y=(p.y||[])[1],w=(today?'היום ':'ביום הזה ')+(f?'נפטרה ':'נפטר ')+name,mn=p.h&&p.h.mn,n;if(!y||y<0)return w+'.';
 n=d.year-3760-y;if(mn>=7&&mn<=9)n--;return w+', לפני '+(p.ya||mn===10||!mn?'כ־':'')+n+' שנה.'};
OR.years=function(p,full){var a=OR.ago(p),h=yearsOf(p);return !(p.y||[]).some(Boolean)&&!full?h:[a,h].filter(Boolean).join(' · ')};
var yearsOf=function(p){var y=p.y||[],f=p.g==='f',ab=p.ya?'בערך ':'',H=OR.hyear,civ=function(){var a=y.filter(function(v){return v}).map(Math.abs).join('–');return y[1]>0||y[0]>0?' ('+a+')':''},old=(y[0]||y[1])<0&&(y[1]||y[0])<0;
 if(!y[0]&&!y[1])return p.life?(f?'חייתה ':'חי ')+p.life+' שנה':'';
 /* hy: השנה העברית המדויקת, כשהתאריך נופל בין תשרי לטבת */
 if(p.hy)return p.hy[0]?p.hy[0]+' עד '+p.hy[1]+civ():(f?'נפטרה ':'נפטר ')+'בשנת '+p.hy[1]+civ();
 var am=old?' לבריאת העולם':'';
 if(!y[0])return (f?'נפטרה ':'נפטר ')+ab+'בשנת '+H(y[1])+am+civ();if(!y[1])return (f?'נולדה ':'נולד ')+ab+'בשנת '+H(y[0])+am+civ();
 return ab+H(y[0])+' עד '+H(y[1])+am+civ()+(old&&p.life?' · '+p.life+' שנה':'')};
function row(p,over){return ui.person(p,{over:over,size:52})}
/* התקופות, בשלושה זמנים. לכל תקופה ציור מהעולם שלה */
var AGES=[['ימי התנ״ך',['adam','avot','egypt','judges','kings','prophets','return']],['חכמי המשנה והתלמוד',['zugot','tannaim','amoraim','savoraim']],['מהגאונים ועד לפנינו',['geonim','rishonim','acharonim','recent']]],
 EPIC={adam:'c-rainbow',avot:'camp',egypt:'b-t2',judges:'b-t31',kings:'b-t9',prophets:'b-t18',return:'b-t37',zugot:'temple',tannaim:'b-t20',amoraim:'babylon',savoraim:'b-bavli',geonim:'bavel',rishonim:'inkbooks',acharonim:'lita',recent:'candlebook'};
OR.ages=AGES;OR.eraPic=EPIC;
function uniq(a){return a.filter(function(x,i){return x&&a.indexOf(x)===i})}
function hilToday(P){var H=OR.sets.hilulot;if(!H)return [];var d=OR.engine.day(OR.clock().focusIso),mine=OR.family(OR.me().father),f=function(p){return ((p.c||[]).some(function(c){return mine[c]})?0:4)-(p.lvl||1)};
 return uniq(H.on(d).filter(function(r){return r.sure!==false}).map(function(r){return P.byId[r.p]})).sort(function(x,y){return f(x)-f(y)})}
/* דמות אחת ליום: מי שיום ההילולא שלו היום, ואם אין, דמות שמתחלפת כל יום */
function dayFig(P,hil){/* הילולא של היום: של הבית שלי, או של מי שכל ישראל מכירים. הילולא של בית אחר לא נדחפת לראש המסך */var mine=OR.family(OR.me().father),p=hil.filter(function(x){return x.lvl>1&&(x.lvl>=3||(x.c||[]).some(function(c){return mine[c]}))})[0],iso=OR.clock().focusIso;if(p)return [p,'הילולא: היום יום הפטירה '+(p.g==='f'?'שלה':'שלו')];
 var l=P.list.filter(function(x){return x.lvl===3&&x.sym});return l.length?[l[A.hash('d'+iso)*7919%l.length],'דמות היום']:null}
function figure(x){if(!x)return '';var p=x[0];return ui.a('person/'+p.id,A.hero(A.paint(p))+A.strip(p)+'<span class="dfb"><span class="dfs">'+OR.seal(p,{size:92,sym:1})+'</span><span class="dft"><small>'+E(x[1])+'</small><b>'+E(p.n)+'</b><span>'+E(p.lead||'')+'</span></span>'+OR.i('next',18,'go')+'</span>','dfig')}
function gallery(l){return '<div class="kin wide pgal">'+l.map(function(p){return ui.a('person/'+p.id,OR.seal(p,{size:76})+'<b>'+E(p.s||p.n)+'</b>'+(OR.kinTag&&OR.kinTag('person/'+p.id)?'<small class="kins">קרוב שלך</small>':''))}).join('')+'</div>'}
OR.screen('people',function(args){if(args[0])return list(args);return Promise.all([OR.need('people'),OR.need('hilulot').catch(function(){}),OR.need('communities'),OR.need('names').catch(function(){})]).then(function(r){
 var P=r[0],me=OR.me(),c=OR.community(me.father),m=me.mother&&OR.community(me.mother),home=OR.greats(me.father),hm=m&&me.mother!==me.father?OR.greats(me.mother):[],hil=hilToday(P),fig=dayFig(P,hil),w=P.list.filter(function(p){return p.g==='f'&&p.lvl>1}),tr=A.TRIBES.map(function(i){return P.byId[i]}).filter(Boolean),
  W=uniq(['sarah','rivka','rachel','leah','miriam','devorah','chana','rut','esther'].map(function(i){return P.byId[i]}).concat(w)).slice(0,8);
 var wom=W.length?ui.sec('נשים צדקניות',gallery(W),{more:['people/women','לכולן']}):'';
 hil=hil.filter(function(p){return !fig||p!==fig[0]}).slice(0,4);
 return {t:'דור דור',tab:'people',html:ui.head('דור דור',P.list.length.toLocaleString('he')+' אנשים, מאדם הראשון ועד הדורות שלפנינו')+
 '<div class="in psr"><input type="search" id="pq" placeholder="שם, כינוי או ספר" aria-label="חיפוש אדם" autocomplete="off" enterkeyhint="search"><div class="rows" id="pr"></div></div>'+
 '<div id="pmain">'+(fig?'<div class="in pday"><div class="rows">'+row(fig[0],fig[1])+'</div></div>':'')+
 OR.arr.html('people',[['chain','שרשרת הדורות',ui.sec('שרשרת הדורות',AGES.map(function(g){var l=g[1].filter(function(e){return P.era[e]});return l.length?'<h3 class="age"><span>'+g[0]+'</span></h3><div class="eras">'+l.map(function(e,i){return ui.a('people/era/'+e,A.pic(EPIC[e],{small:i||l.length%3!==1})+'<b>'+A.ERA_NAMES[e]+'</b><small>'+P.era[e].length+' דמויות</small>','era')}).join('')+'</div>':''}).join(''),{cls:'ages'})],
  ['father','גדולי '+(c?OR.houseName(c):'הבית'),home.length?ui.sec('גדולי '+(c?OR.houseName(c):''),gallery(home.slice(0,10)),{more:['people/house/'+me.father,home.length>10?'כל '+home.length:'לרשימה']}):''],
  ['mother','גדולי '+(m?OR.houseName(m):'')+', מצד אמא',hm.length?ui.sec('גדולי '+OR.houseName(m)+', מצד אמא',gallery(hm.slice(0,10)),{more:['people/house/'+me.mother,'לרשימה']}):''],
  ['hil','גם היום הילולא',hil.length?ui.sec('גם היום הילולא','<div class="rows">'+hil.map(function(p){return row(p)}).join('')+'</div>'):''],
  me.g==='f'?['women','נשים צדקניות',wom]:null,
  ['tribes','שנים עשר השבטים',(tr.length>9?ui.sec('שנים עשר השבטים','<div class="tribes">'+tr.map(function(p){return ui.a('person/'+p.id,OR.seal(p,{size:84,sym:1})+'<b>'+E(p.s||p.n)+'</b>'+(p.sym&&OR.symName(p.sym)?'<small>'+E(OR.symName(p.sym))+'</small>':''))}).join('')+'</div><p class="srcl trs">צבעי הדגלים לפי '+ui.a('book/rb4/2/7','במדבר רבה ב׳, ז׳')+'</p>'):'')],
  me.g==='f'?null:['women','נשים צדקניות',wom]])+
 '<div class="in" style="padding-top:14px"><div class="rows">'+ui.row({to:'houses',icon:ui.pi('citygate',46),t:'שורשים',s:'כל הקהילות, בית אחרי בית'})+(OR.treeRow?OR.treeRow():'')+'</div></div>'+OR.arr.link('people')+'</div>',
 after:function(root){var q=OR.$('#pq'),t;q.addEventListener('input',function(){clearTimeout(t);t=setTimeout(function(){var v=q.value.trim(),l=v?OR.findPeople(v,14):[];OR.$('#pr').innerHTML=v?(l.length?l.map(function(p){return row(p)}).join(''):'<p class="sub" style="padding:14px 0">לא מצאנו שם כזה. אפשר לנסות כינוי, למשל הרמב״ם.</p>'):'';OR.$('#pmain').hidden=!!v},90)});}}})});
/* רשימות: תקופה, בית, נשים */
function list(a){return Promise.all([OR.need('people'),OR.need('communities')]).then(function(r){
 var P=r[0],l=[],t='',s='',k=a[1],pic='';
 if(a[0]==='era'){l=P.era[k]||[];t=A.ERA_NAMES[k]||'';s=ABOUT[k]||''}
 else if(a[0]==='women'){l=P.list.filter(function(p){return p.g==='f'});t='נשים צדקניות';s='אימהות, נביאות, מלמדות ובעלות חסד';l.sort(function(x,y){return ORDER.indexOf(x.era)-ORDER.indexOf(y.era)})}
 else{var c=OR.community(k);l=OR.greats(k);t='גדולי '+(c?OR.houseName(c):'');s='לפי סדר הדורות';l.sort(function(x,y){return ORDER.indexOf(x.era)-ORDER.indexOf(y.era)||((x.y||[])[1]||9999)-((y.y||[])[1]||9999)});pic=A.face(k)}
 var main=l.filter(function(p){return p.lvl>1}),more=l.filter(function(p){return !(p.lvl>1)}),gen=0,byGen=a[0]==='era'&&/tannaim|amoraim|zugot/.test(k),G=['','הראשון','השני','השלישי','הרביעי','החמישי','השישי','השביעי','השמיני'];
 function rows(x){return x.map(function(p){var h='';if(byGen&&p.gen&&p.gen!==gen){gen=p.gen;h='<h3 class="gen">הדור '+(G[gen]||gen)+'</h3>'}return h+row(p)}).join('')}
 var first=rows(main.slice(0,60)),rest=main.slice(60);
 return {t:t,tab:'people',html:ui.top(t,{sub:a[0]==='era'?l.length+' דמויות':s})+(pic?A.pic(pic,{cls:'leadp',eager:1})+ui.band():a[0]==='era'&&EPIC[k]?A.hero(EPIC[k])+A.strip({id:'',era:k,c:[]})+'<p class="in elead">'+E(s)+'</p>':'')+'<div class="sec"><div class="rows" id="pl">'+first+'</div>'+(rest.length?ui.b('pmore','להמשך הרשימה','btn lite'):'')+(more.length?'<details class="fold"><summary>עוד '+more.length+' שמות</summary><div class="rows">'+more.map(function(p){return ui.row({to:'person/'+p.id,t:p.s||p.n,s:p.lead})}).join('')+'</div></details>':'')+'</div>',
 after:function(){OR.act.pmore=function(v,e){OR.$('#pl').insertAdjacentHTML('beforeend',rows(rest.splice(0,80)));if(!rest.length)e.remove()}}}})}
OR.findPeople=function(q,n){
 var P=OR.sets.people;if(!P)return [];var k=OR.norm(q),out=[];if(k.length<2)return [];
 P.list.forEach(function(p){if(!p._k)p._k=[p.s,p.n].concat(p.aka||[],p.kin||[]).map(OR.norm);var s=0;p._k.forEach(function(x,i){if(!x)return;var v=x===k?100:x.indexOf(k)===0?70:(' '+x).indexOf(' '+k)>=0?55:x.indexOf(k)>=0?30:0;if(v-i>s)s=v-i});if(s)out.push([s+(p.lvl||1)*4,p])});
 out=out.sort(function(a,b){return b[0]-a[0]}).slice(0,n||10).map(function(x){return x[1]});
 var N=OR.sets.names;if(N&&out.length<(n||10))N.find(q,n||10).forEach(function(x){if(!P.byId[x.id]&&out.length<(n||10))out.push({id:x.id,n:x.n,s:x.n,g:x.g,era:'kings',lead:'נזכר'.concat(x.g==='f'?'ת':'')+' '+(x.at.length===1?'פעם אחת':x.at.length+' פעמים')+' בתנ״ך'+(x.par.length?', '+(x.g==='f'?'בת ':'בן ')+(N.by[x.par[0][0]]||{}).n:'')})});return out};
/* ---------- עמוד אדם ---------- */
var FAM=/^(בן |אב|אמ|בנ|נינ|בת|אח|אשת|בעל|סב|נכד|נין|דוד|אחיין|חות|חמ|כלת|חתנ|גיס|צאצא|הור)/;
function ref(x,cls){return x[1]?(/^https/.test(x[1])?'<span class="srcx">'+E(x[0])+'</span>':ui.a(x[1],E(x[0]),cls||'')):'<span class="srcx">'+E(x[0])+'</span>'}OR.refLink=ref;
OR.sources=function(a){return a&&a.length?'<p class="srcl">'+a.map(function(x){return ref(x)}).join('')+'</p>':''};
/* ---------- פרדס: איפה זה כתוב ----------
   פריט: {k:'p'|'r'|'d'|'s'|'m', l: שם המקור, path, t: משפט אחד}. רמה בלי מקור לא מוצגת */
var LV=[['p','פשט','הפסוק ופירושו'],['r','רמז','אותיות, מספרים ושמות'],['d','דרש','מה סיפרו חז״ל'],['s','סוד','זוהר וקבלה'],['m','ועוד','בספרים נוספים']];
var ok=function(x){return x&&x.path&&!/^https?:/.test(x.path)};
function gone(p){var g=/^book\/(\w+)/.exec(p||'');return !!(g&&OR.gone&&OR.gone[g[1]])}
/* o: {t כותרת, sub, chips:[{t,to}] עוד בעניין, src: כל המקורות, id} */
OR.pardesBox=function(items,o){
 o=o||{};var seen={};items=(items||[]).filter(function(x){return ok(x)&&!gone(x.path)&&!seen[x.k+x.path]&&(seen[x.k+x.path]=1)});
 function it(x){return ui.a(x.path,'<span class="pdt"><b>'+E(x.l||'')+'</b>'+(x.t?'<span>'+E(x.t)+'</span>':'<span class="sn" data-snip="'+E(x.path)+'"'+(x.at?' data-at="'+x.at+'"':'')+'></span>')+'</span>'+OR.i('next',15,'go'),'pdi')}
 var h=LV.map(function(L){var l=items.filter(function(x){return x.k===L[0]});if(!l.length)return '';var n=l.length===4?4:3,a=l.slice(0,n),b=l.slice(n);
  return '<div class="pdl pd-'+L[0]+'"><div class="pdk"><b>'+L[1]+'</b><small>'+L[2]+'</small></div><div class="pds">'+a.map(it).join('')+(b.length?'<details class="pdm"><summary>עוד '+b.length+'</summary>'+b.map(it).join('')+'</details>':'')+'</div></div>'}).join('');
 var c=(o.chips||[]).length?'<div class="pdc"><h3>עוד בעניין</h3><div class="chips">'+o.chips.map(function(x){return ui.chip(x)}).join('')+'</div></div>':'';
 return h||c?'<section class="pdb"'+(o.id?' id="'+o.id+'"':'')+'>'+(h?'<h2>'+E(o.t||'פרדס')+'</h2><p class="sub">'+E(o.sub||'איפה זה כתוב. לחיצה פותחת את הספר במקום המדויק.')+'</p>'+h:'')+c+'</section>':''};
/* אותה תיבה, לכרטיסים שיש בהם טקסט: [{k,t,b,src:[[שם, מקום]]}] */
OR.pardesCards=function(l){return LV.map(function(L){var a=l.filter(function(x){return x.k===L[0]});return a.length?'<div class="pdl"><div class="pdk"><b>'+L[1]+'</b><small>'+L[2]+'</small></div><div class="pds">'+a.map(function(x){return '<div class="pdc1"><b>'+E(x.t)+'</b><p>'+E(x.b)+'</p>'+((x.src||[]).length?'<p class="srcl">'+x.src.map(function(s){return ref(s)}).join('<br>')+'</p>':'')+'</div>'}).join('')+'</div></div>':''}).join('')};
/* שורה מתוך הספר עצמו, למקור שאין לו עדיין משפט משלנו */
function snip(t,at){t=OR.bare(String(t||'').replace(/<[^>]*>/g,' ')).replace(/יהוה/g,'ה׳').replace(/־/g,' ').replace(/[׀׃]/g,'').replace(/\s+/g,' ').trim();var w=t.split(' ');if(at>3&&w.length>at){w=w.slice(at-2);t='…'+w.join(' ')}return t.length>78?t.slice(0,t.lastIndexOf(' ',74))+'…':t}
OR.pardesFill=function(root){[].forEach.call((root||document).querySelectorAll('[data-snip]'),function(e){var go=function(){var p=OR.pardes.parse(e.dataset.snip),at=+e.dataset.at||0;delete e.dataset.snip;if(!p||!p.c)return;OR.pack(p.id).then(function(R){var c=R[p.c-1];e.textContent=snip(c&&c[(p.u||1)-1],at)}).catch(function(){})};
 var d=e.closest('details');if(d&&!d.open)d.addEventListener('toggle',function(){if(e.dataset.snip)go()},{once:true});else go()})};
function nice(l){return OR.gloss&&OR.gloss.expand?OR.gloss.expand(l,'label'):l}
/* מאיזה שער המקור: לפי הסדרה שלו במדף */
function level(S,path){var p=OR.pardes.parse(path),b=p&&S.byId[p.id],q=b&&S.series[b.series];if(!q)return '';if(q.group==='tanakh')return 'p';if(q.group==='hasidut'||q.group==='musar'||q.group==='prayer'||q.group==='halacha'||q.group==='rishonim')return 'm';return {pshat:'p',remez:'r',drash:'d',sod:'s'}[q.gate]||'m'}
/* מקורות רגילים [שם, מקום] נעשים פרדס, ולפסוק המרכזי מצטרף מה שהספרים אומרים עליו. key: הפסוק שעליו הסיפור */
OR.pardesFrom=function(src,o){
 o=o||{};src=(src||[]).filter(function(x){return ok({path:x&&x[1]})&&/^book\//.test(x[1])});
 return OR.need('shelf').then(function(S){
  var ch={},head=[],tail=[];src.forEach(function(x){var k=level(S,x[1]),p=OR.pardes.parse(x[1]);if(!k)return;var c=p.id+'/'+p.c,i={k:k,l:x[0],path:x[1]};if(ch[c])tail.push(i);else{ch[c]=1;head.push(i)}});
  var out=head.concat(tail),vs=src.filter(function(x){return /^book\/(t\d+|psalms)\/\d+\/\d+$/.test(x[1])}),key=vs.filter(function(x){return x[1]===o.key})[0]||vs[0];
  var fix=Promise.all(out.filter(function(x){return !x.l}).map(function(x){return OR.pardes.label(x.path).then(function(l){x.l=nice(l)})}));
  if(!key||o.plain)return fix.then(function(){return out});
  return fix.then(function(){return OR.pardes.of(key[1])}).then(function(r){var have={};out.forEach(function(x){have[x.path]=1});
   [['p','pshat',1],['r','remez',1],['d','drash',2],['s','sod',1]].forEach(function(g){var n=out.filter(function(x){return x.k===g[0]&&!/^book\/(t\d+|psalms)\//.test(x.path)}).length;r.gates[g[1]].slice(0,6).forEach(function(x){if(n>=g[2]||have[x.path]||gone(x.path))return;n++;have[x.path]=1;out.push({k:g[0],l:nice(x.label),path:x.path,t:'על הפסוק ב'+(key[0]||'סיפור')})})});return out}).catch(function(){return out})})
};
/* הכנה: פרדס כתוב מוצג מיד. פרדס שנבנה מהמקורות מגיע רגע אחרי הדף, ובחזרה אחורה הוא כבר מוכן, כדי שהמקום בדף יישמר */
OR.pardesPart=function(o){ /* {pardes, src, key, chips, back, t, sub} */
 var id='pd'+(++pdn),make=function(l){return OR.pardesBox(l,Object.assign({id:id},o))},from=function(){return OR.pardesFrom(o.src,{key:o.key}).catch(function(){return []}).then(make)};
 if((o.pardes||[]).length)return Promise.resolve({html:make(o.pardes),after:function(r){OR.pardesFill(r)}});
 if(o.back)return from().then(function(h){return {html:h,after:function(r){OR.pardesFill(r)}}});
 return Promise.resolve({html:'<div id="'+id+'w">'+OR.pardesBox([],o)+'</div>',after:function(){from().then(function(h){var w=document.getElementById(id+'w');if(w){w.outerHTML=h||'<i></i>';OR.pardesFill(document.getElementById(id))}})}})};
var pdn=0;
/* שורה אחת של קשרים: אנשים, סיפורים והבית */
OR.moreChips=function(id,skip,extra){return OR.related(id,12).then(function(r){var s={},o=[];(skip||[]).forEach(function(x){s[x]=1});(extra||[]).filter(Boolean).forEach(function(x){if(!s[x.to]){s[x.to]=1;o.push(x)}});
 r.forEach(function(x){if(o.length<6&&!s[x.to]&&(x.role==='person'||x.role==='maase')){s[x.to]=1;o.push({t:x.t,to:x.to})}});return o})};

/* ---------- עובדות במבט אחד ---------- */
function facts(p,b,N){
 var a=(b.facts||[]).slice(0,8).map(function(f){return {k:f[0],v:f[1],to:f[2]&&!/^https/.test(f[2])&&!gone(f[2])?f[2]:''}}),has=function(r){return a.some(function(x){return r.test(x.k)})},old=/^(adam|avot|egypt|judges|kings|prophets|return)$/.test(p.era),rel=function(r){return (p.r||[]).filter(function(x){return r.test(x[0])&&OR.sets.people.byId[x[1]]})[0]};
 if(!a.length){var t=rel(/^רב(ו|ה|ותיו)/),s=rel(/^תלמיד/),w=(b.w||[])[0],q=function(x){var z=OR.sets.people.byId[x[1]];return z.s||z.n};
  if(old){var f=rel(/^אבי[וה]$/),m=rel(/^אמ[וה]$/);if(f)a.push({k:p.g==='f'?'אביה':'אביו',v:q(f),to:'person/'+f[1]});if(m)a.push({k:p.g==='f'?'אמה':'אמו',v:q(m),to:'person/'+m[1]});if(p.life)a.push({k:'שנות חייו'.replace('חייו',p.g==='f'?'חייה':'חייו'),v:p.life+' שנה'})}
  if(t)a.push({k:p.g==='f'?'רבה':'רבו',v:q(t),to:'person/'+t[1]});if(s)a.push({k:p.g==='f'?'תלמידה':'תלמידו',v:q(s),to:'person/'+s[1]});
  if(w)a.push({k:'הספר',v:w[0],to:w[1]&&!gone(w[1])?w[1]:''})}
 var hf=p.h&&a.filter(function(x){return /הילול|פטיר|נפטר|יארצייט/.test(x.k)})[0];if(hf&&!hf.to)hf.to='calendar/h/'+p.id;
 if(p.h&&!hf)a.push({k:p.h.sure===false?'הילולא, לפי המסורת':'הילולא',v:OR.gem(p.h.d)+' ב'+p.h.m,to:'calendar/h/'+p.id});
 var n=old&&N&&N.count&&N.count(p.id);if(n&&!has(/נזכר/))a.push({k:old?'בתנ״ך':'בתלמוד',v:n===1?'נזכר'+(p.g==='f'?'ת':'')+' פעם אחת':n===2?'פעמיים':n+' פעמים',to:'mentions/'+p.id});
 if(p.symWhy&&SYM[p.sym])a.push({k:'הסמל',v:'למה '+SYM[p.sym]+'?',act:'whysym:'+p.id});
 return a.length?'<div class="fct">'+a.map(function(x){var h='<small>'+E(x.k)+'</small><b>'+E(x.v)+'</b>';return x.to?ui.a(x.to,h):x.act?ui.b(x.act,h):'<div>'+h+'</div>'}).join('')+'</div>':''}
OR.srcName=function(path,src){var f=(src||[]).filter(function(x){return x[1]===path})[0];return f?f[0]:''};
/* סיפור נוסף: כרטיס שנפתח במקום */
function tale2(p,x,i,cx,src,used){var id=x.id||p.id+'-'+(i+2),b=x.b||[],nm=x.src?OR.srcName(x.src,src):'';
 return '<details class="tl2"><summary>'+A.pic(x.pic&&!/^a-/.test(x.pic)?x.pic:x.scene?A.scene(x.scene,id):A.tell(x.t+' '+b.join(' '),p,id,used),{small:1})+'<span><b>'+E(x.t)+'</b><small>'+E(first(b[0]))+'</small></span></summary><div class="prose prs">'+ui.paras(b,cx)+'</div><p class="tlf">'+(x.src&&!gone(x.src)?ref([nm||'לקרוא במקור',x.src],'more'):'')+ui.a('story/'+id,'לעמוד הסיפור','more')+'</p></details>'}
function first(t){t=String(t||'');var m=/^.{18,90}?[.?!](?=[ ״]|$)/.exec(t);return m?m[0]:t.length>84?t.slice(0,t.lastIndexOf(' ',80))+'…':t}
OR.act.biomore=function(v,e){var d=OR.$('#biorest');d.hidden=false;e.remove();var p=OR.$('p',d);if(p){p.tabIndex=-1;p.focus({preventScroll:true})}bioOpen[v]=1};var bioOpen={};
OR.screen('person',function(a,cv){return Promise.all([OR.need('people'),OR.need('communities')]).then(function(r){
 var P=r[0],p=P.byId[a[0]];if(!p)return OR.need('names').then(function(N){return N.page(a[0])}).catch(function(){return {t:'דור דור',tab:'people',html:ui.top('דור דור')+ui.empty('עוד לא כתבנו על האדם הזה','אפשר לחפש שם אחר.',ui.a('people','לדור דור','btn'))}});
 return Promise.all([OR.need('bio-'+p.era).catch(function(){return {}}),OR.need('names').catch(function(){return null}),OR.need('stories').catch(function(){return null})]).then(function(z){
  var b=z[0][p.id]||{},N=z[1],S=z[2],f=p.g==='f',era=p.era,old=/^(adam|avot|egypt|judges|kings|prophets|return)$/.test(era),fam=(p.r||[]).filter(function(x){return FAM.test(x[0])}).concat(N?OR.kinOf(p.id,p.r):[]),oth=(p.r||[]).filter(function(x){return !FAM.test(x[0])}),yrs=OR.years(p,true),st=b.story,cs=(p.c||[]).map(OR.community).filter(Boolean)[0];
  function tagEra(l){return l.map(function(x){return [x[0],x[1],x[2],era]})}
  var cx={self:p.id,p:[p.id].concat((p.r||[]).map(function(x){return x[1]}).filter(Boolean)),c:p.c||[],e:[era]},d=OR.engine.day(OR.clock().focusIso),today=p.h&&p.h.sure!==false&&p.h.d===d.day&&p.h.mn===d.monthNum;
  var lib=S?S.list.filter(function(s){return !s.from&&(s.people||[]).indexOf(p.id)>=0}):[],more=b.stories||[],bio=b.bio||[],open=bioOpen[p.id]||bio.length<4,art=A.paint(p),used=[art.k];
  /* קשרים: סיפורים של מי שקרוב אליו, ואז הבית והדור */
  var near=S?uniq((p.r||[]).map(function(x){return S.byId[x[1]+'-1']})).slice(0,3).map(function(s){return {t:(s.who1?s.who1+': ':'')+s.t,to:'story/'+s.id}}):[];
  var srcs=(st&&st.src&&!OR.srcName(st.src,b.src)?[['',st.src]]:[]).concat(b.src||[]);
  return OR.moreChips('person/'+p.id,(p.r||[]).map(function(x){return 'person/'+x[1]}).concat(lib.map(function(s){return 'story/'+s.id}),['person/'+p.id]),near.concat([cs&&{t:OR.houseName(cs),to:'community/'+cs.id},{t:'עוד מ'+A.ERA_NAMES[era],to:'people/era/'+era}])).then(function(ch){
  return OR.pardesPart({pardes:b.pardes,src:srcs,key:st&&st.src,chips:ch,back:cv&&cv.back,sub:'איפה כתוב '+(f?'עליה':'עליו')+'. לחיצה פותחת את הספר במקום המדויק.'})}).then(function(pd){
  return {t:p.s||p.n,tab:'people',kind:'text',html:ui.top(p.s||p.n,{tools:ui.b('sharep:'+p.id,OR.i('share',21),'ib','שיתוף')+OR.read.tools()})+OR.trail.html()+
   A.hero(art)+A.strip(p)+'<div class="pid pid-'+A.kind(p)+'"><div class="pis">'+OR.seal(p,{size:118,sym:1})+'</div><div class="pit"><h1>'+E(p.n)+'</h1><p>'+ui.a('people/era/'+era,E(A.ERA_NAMES[era]))+(yrs?'<br>'+E(yrs).replace(/^([^·]*) · /,'<b class="ago">$1</b><br>'):'')+((p.pl||[]).length?'<br>'+E(p.pl.join(', ')):'')+'</p>'+(today?'<p class="tdy">ההילולא היום</p>':'')+'</div></div>'+
   (p.lead?'<p class="pld">'+E(p.lead)+'</p>':'')+(OR.kinBox?OR.kinBox(p.id):'')+facts(p,b,N)+(p.h&&OR.hil?OR.hil.bell(p.id):'')+
   (st&&(st.b||[]).length?'<section class="sec sth"><small>הסיפור המוכר</small><h2>'+E(st.t)+'</h2><div class="prose prs">'+A.pic(st.pic&&!/^a-/.test(st.pic)?st.pic:st.scene?A.scene(st.scene,p.id+'s'):A.tell(st.t+' '+st.b.join(' '),p,p.id+'-1',used),{small:1,cls:'flo'})+ui.paras(st.b,cx)+'</div>'+(st.src&&!gone(st.src)?'<p class="tlf">'+ref([OR.srcName(st.src,b.src)||'לקרוא במקור',st.src],'more')+'</p>':'')+'</section>':'')+
   (more.length||lib.length?ui.sec('עוד סיפורים',more.map(function(x,i){return tale2(p,x,i,cx,b.src,used)}).join('')+lib.slice(0,4).map(function(s){return OR.tale(s,{cls:'tls',sub:s.mins?s.mins+' דק׳':''})}).join('')+(lib.length>4?'<details class="fold"><summary>עוד '+(lib.length-4)+'</summary>'+lib.slice(4,24).map(function(s){return OR.tale(s,{cls:'tls'})}).join('')+'</details>':'')):'')+
   (bio.length?'<section class="sec"><header><h2>'+(f?'תולדותיה':'תולדותיו')+'</h2></header><div class="prose prs">'+bioHtml(bio,cx,open)+'</div>'+(open?'':ui.b('biomore:'+p.id,'להמשיך לקרוא','btn lite sm'))+'</section>':'')+
   (b.today?'<div class="homeb"><small>נקודה למחשבה</small><p>'+E(b.today)+'</p></div>':'')+
   (fam.length?ui.sec('המשפחה',family(tagEra(fam)),{cls:'pfm'}):'')+(oth.length?ui.sec(old||f?(f?'מי היו סביבה':'מי היו סביבו'):'רבותיו, תלמידיו וחבריו',OR.kinGrid(tagEra(oth)),{cls:'pfm'}):'')+
   ((b.w||[]).length?ui.sec('מה נשאר בידינו',works(b.w)):'')+
   pd.html+(p.unsrc?'<p class="unsrc">הדף הזה נכתב מידע כללי ונבדק פעמיים. מקור כתוב עוד לא צורף אליו.</p>':'')+((b.src||[]).length?'<div class="sec allsrc">'+OR.sources(b.src).replace('<summary>מקורות','<summary>כל המקורות של הדף'):'<div>')+'</div>',
   after:function(root){pd.after(root);OR.read.prose(root,'person/'+p.id,p.s||p.n)},leave:OR.read.detach}})})})});
/* הבית עצמו גלוי. אחים, סבים וקרובים רחוקים בלחיצה, כשיש הרבה */
function family(l){var near=/^(אבי[וה]$|אמ[וה]$|הור|אשת|בעל|נש|בנו|בנה|בתו|בתה|בנ|בת)(?! ?אח)/,a=l.filter(function(x){return near.test(x[0])}),b=l.filter(function(x){return !near.test(x[0])});
 if(!a.length||b.length<5)return OR.family2(l);return OR.family2(a)+'<details class="fold"><summary>אחים, סבים וקרובים ('+b.length+')</summary>'+OR.family2(b)+'</details>'}
function works(w){function r(l){return ui.rows(l.map(function(x){var g=x[1]&&!gone(x[1]);return ui.row({to:g?x[1]:'',icon:OR.i('book',22),t:x[0],s:g?'לפתוח את הספר':''})}))}return w.length<6?r(w):r(w.slice(0,4))+'<details class="fold"><summary>עוד '+(w.length-4)+'</summary>'+r(w.slice(4))+'</details>'}
/* שתי פסקאות גלויות, והשאר בלחיצה. שם שכבר נקשר למעלה לא נקשר שוב */
function bioHtml(a,cx,open){if(open)return ui.paras(a,cx);var h=ui.paras(a,cx),n=0,i=-1;while(n<2&&(i=h.indexOf('</p>',i+1))>=0)n++;i+=4;return h.slice(0,i)+'<div id="biorest" hidden>'+h.slice(i)+'</div>'}
OR.act.whysym=function(id){var p=OR.sets.people.byId[id];OR.sheet('הסמל של '+(p.s||p.n),'<div style="display:grid;place-items:center;gap:12px;text-align:center">'+OR.seal(p,{size:180,sym:1})+'<p style="font-size:18px;line-height:1.55">'+E(p.symWhy)+'.</p><p style="color:var(--ink2);font-size:14.5px">איננו מציירים פנים של צדיקים. '+KIND[A.kind(p)]+' הסמל לקוח מהחיים '+(p.g==='f'?'שלה':'שלו')+'.</p></div>')};

OR.act.sharep=function(id){var p=OR.sets.people.byId[id],b=(OR.sets['bio-'+p.era]||{})[id]||{};OR.share(p.n+'\n'+(p.lead||'')+(b.today?'\n\nנקודה למחשבה: '+b.today:'')+'\n\nמתוך ״דור דור״, הסידור היומי שלי'+(OR.config.site?'\n'+OR.config.site+'/#person/'+id:''))};
var KIND={clay:'לאנשי התנ״ך יש חותם טין, כמו החותמות שהיו בימיהם.',flag:'לשבט יש דגל, בצבע שכתוב במדרש במדבר רבה ב׳, ז׳.',parch:'לחכמי המשנה והתלמוד ולגאונים יש קלף ודיו.',illum:'לראשונים יש ציור של כתב יד מעוטר.',book:'לאחרונים יש כריכת ספר מעור, בצבע של הקהילה.'};
var SYM={tent:'אוהל',star:'כוכב',stars:'כוכבים',well:'באר',ladder:'סולם',tablets:'לוחות',harp:'נבל',lion:'אריה',eagle:'נשר',dove:'יונה',deer:'אייל',fish:'דג',ox:'שור',ram:'איל',snake:'נחש',staff:'מטה',flame:'להבה',bush:'סנה',torch:'לפיד',candle:'נר',menorah:'מנורה',lamp:'מנורת שמן',lantern:'פנס',book:'ספר',books:'ספרים',scroll:'מגילה',quill:'קולמוס',alef:'אות אל״ף',crown:'כתר',scales:'מאזניים',shield:'מגן',shofar:'שופר',tree:'עץ',palm:'תמר',vine:'גפן',olive:'זית',wheat:'חיטה',pomegranate:'רימון',rose:'שושנה',lily:'חבצלת',cedar:'ארז',fig:'תאנה',mountain:'הר',cave:'מערה',stonedrop:'טיפה על אבן',river:'נהר',sea:'ים',ship:'ספינה',bridge:'גשר',gate:'שער',house:'בית',tower:'מגדל',window:'חלון',snow:'שלג',rain:'גשם',cloud:'ענן',rainbow:'קשת',sun:'שמש',moon:'ירח',sunrise:'זריחה',key:'מפתח',coin:'מטבע',basket:'סל',cup:'גביע',bread:'לחם',oil:'פך שמן',thread:'חוט',needle:'מחט',shoe:'נעל',hammer:'פטיש',plow:'מחרשה',wagon:'עגלה',bell:'פעמון',heart:'לב',hand:'יד',eye:'עין',ear:'אוזן',hourglass:'שעון חול',map:'מפה',bag:'תרמיל',note:'ניגון',drum:'תוף',spindle:'פלך',spice:'בשמים',ring:'טבעת',chain:'שרשרת',chair:'כיסא',letter:'מכתב',field:'שדה',path:'שביל',roof:'גג',garden:'גן',altar:'מזבח',ark:'ארון קודש',city:'עיר',reem:'ראם',wolf:'זאב',donkey:'חמור',mandrake:'דודאים',choshen:'חושן',sword:'חרב',camp:'מחנה',coat:'כתונת',pit:'בור',chariot:'מרכבה',mantle:'אדרת',jug:'כד',sling:'קלע',spear:'רומח',trumpet:'חצוצרות',raven:'עורב',whale:'דג גדול',bee:'דבורה',anchor:'עוגן'};
OR.symName=function(k){return SYM[k]||'הסמל הזה'};
OR.norm=function(s){return OR.bare(String(s||'')).replace(/[׳״'"`’“”\-־.,:;?!()]/g,'').replace(/ם/g,'מ').replace(/ן/g,'נ').replace(/ץ/g,'צ').replace(/ף/g,'פ').replace(/ך/g,'כ').replace(/\s+/g,' ').trim()};
})();
