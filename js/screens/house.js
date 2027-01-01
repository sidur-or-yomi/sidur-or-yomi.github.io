/* עמוד הבית: כל קהילה והעולם שלה. גדולי הבית, מנהגים, רגעים, סיפורים, אמרות ושירים.
   קהילה שיש לה נתוני בית (data/houses.js, מקור: data-src/merge07/houses.json) מקבלת גם לשוניות: סיפורים, חכמים, מקומות, פיוטים, תולדות. */
(function(){
'use strict';
var ui=OR.ui,A=OR.art,E=OR.esc,WHEN={daily:'יום יום',shabbat:'שבת',motzash:'מוצאי שבת',rosh:'ראש חודש',elul:'אלול',tishrei:'תשרי',chanukah:'חנוכה',shvat:'ט״ו בשבט',purim:'פורים',pesach:'פסח',omer:'ספירת העומר',shavuot:'שבועות',avelut:'אבלות',wedding:'חתונה',birth:'לידה',home:'בבית'};
function season(d){var m=d.monthNum,x=d.day;if(d.weekday>=5)return 'shabbat';if(m===6)return 'elul';if(m===7)return 'tishrei';if(m===9&&x>20||m===10&&x<4)return 'chanukah';if(m===11)return 'shvat';if(m>=12)return 'purim';if(m===1&&x<23)return 'pesach';if(d.omer)return 'omer';if(m===3&&x<9)return 'shavuot';return 'daily'}
function houses(){return OR.need('houses').catch(function(){return {ask:{},quick:{},houses:{}}})}
function readSet(){return OR.store.get('read',{})}
/* סיפורי הבית: קודם אלה שנכתבו לבית, אחר כך כל מה ששייך לקהילה */
function familyStories(S,id,first){
 var fam=OR.family(id),me=OR.me();
 function rank(s){return (first&&s.id.indexOf(first)===0?4:0)+((s.c||[]).indexOf(id)>=0?2:0)+(s.who===me.g?1:0)}
 return S?S.list.filter(function(s){return (s.c||[]).some(function(x){return fam[x]})}).sort(function(x,y){return rank(y)-rank(x)}):[];
}
function who(s){return s.who1||(s.tags||[])[s.tags&&s.tags.length>2?2:0]||''}
function tale(s,read,cls){return OR.tale(s,{cls:cls||'',sub:(read[s.id]?'נקרא · ':'')+who(s)})}
/* שורה עם ציור קטן. יעד: כתובת פנימית */
function tile(x){return ui.a(x[0],A.pic(x[1],{small:1})+'<span><b>'+E(x[2])+'</b><small>'+E(x[3]||'')+'</small></span>','tale')}
function tiles(t,l){return l&&l.length?ui.sec(t,l.map(tile).join('')):''}
function note(t){return t?'<p class="hs-note">'+E(t)+'</p>':''}

/* ---------- לשוניות ---------- */
function tabStories(H,list){
 var read=readSet(),left=list.filter(function(s){return !read[s.id]}),done=list.filter(function(s){return read[s.id]});
 return (left.length?ui.sec('עוד לא קראתי · '+left.length,OR.taleGrid(left)):'')+
  (done.length?ui.sec('לחזור לסיפורים שקראתי',OR.taleGrid(done)):'');
}
function tabSages(c,H){
 return ui.sec('חכמי הקהילה ודמויותיה',OR.sageGrid(OR.greats(c.id)))+(H.sages||[]).map(function(g){return tiles(g.t,g.l)}).join('');
}
function tabPlaces(H,S){
 var read=readSet();
 return (H.places||[]).map(function(p){return ui.sec(p.t,note(p.s)+(p.stories||[]).map(function(i){var s=S&&S.byId[i];return s?tale(s,read):''}).join(''))}).join('');
}
function parasha(H,day){
 var q=String(day.parasha||'').replace(/^פרשת /,'').replace(/[-־]/g,' ').trim().replace(/^פנחס$/,'פינחס');
 return ((H.parasha||{}).list||[]).filter(function(x){return x[0]===q})[0];
}
function songRows(c){return (c.songs||[]).map(function(x){return ui.row({to:x[1]||'',icon:OR.i('harp',22),t:x[0]})})}
function tabSong(c,H,S,day){
 var read=readSet(),p=parasha(H,day),h='';
 if(p)h+=ui.sec('בשבת הקרובה',tile([p[3],H.tabs.filter(function(t){return t[0]==='song'})[0][3],'פרשת '+p[0]+' · מקאם '+p[1],p[2]+' · לפסוק בפרשה']));
 h+=(H.song||[]).map(function(g){
  return ui.sec(g.t,note(g.note)+(g.stories||[]).map(function(i){var s=S&&S.byId[i];return s?tale(s,read):''}).join('')+(g.l||[]).map(tile).join('')+(g.rows?ui.rows(g.rows.map(function(r){return ui.row({to:r[0],icon:OR.i('harp',22),t:r[1],s:r[2]})})):''))}).join('');
 if(H.parasha)h+=ui.sec('מתי משתנה הניגון?',note(H.parasha.note)+ui.rows(H.parasha.list.map(function(x){return ui.row({to:x[3],t:x[0]+' · '+x[1],s:x[2]})})));
 else if((c.songs||[]).length)h+=ui.sec('שירי הבית',ui.rows(songRows(c)));
 return h;
}
function tabHistory(H,S){
 var y=new Date(OR.clock().focusIso).getFullYear(),h=H.history||{items:[]};
 return ui.sec('העיר והקהילה','<ol class="hs-time">'+h.items.map(function(x){
  var when=/^\d{4}$/.test(x[0])?x[0]+' · לפני כ־'+(y-x[0])+' שנה':x[0],s=S&&S.byId[x[2]],body='<b>'+E(when)+'</b><p>'+E(x[1])+'</p>';
  return '<li>'+(s?ui.a('story/'+s.id,body+'<small>לסיפור ולמקורות</small>'):body)+'</li>'}).join('')+'</ol>')+
  (h.note?'<div class="sec">'+note(h.note)+'</div>':'');
}

/* מי שאיתו זה התחיל: בחצרות החסידים ובבני הישיבות. הסיפור נלקח מעמוד האדם, עם המקורות שלו */
var START={breslov:'ah-nachman',chabad:'ah-tanya',gur:'ah-rimalter',belz:'ah-belzfirst',vizhnitz:'vizhnitz-tzemach',satmar:'oy-author-chasuh',sanz:'sanz-chaim',bobov:'bobov-shlomo',karlin:'karlin-shlomo',slonim:'slonim-avraham',hasid:'ah-besht',aleksander:'vurka-yitzchak',amshinov:'vurka-yitzchak',ashlag:'ashlag-yehuda',biale:'ah-kadosh',boston:'boston-pinchas-david',boyan:'ruzhin-yisrael',dzikov:'dzikov-eliezer',lelov:'lelov-david',modzitz:'kuzmir-yechezkel',munkacs:'munkacs-shlomo',nadvorna:'nadvorna-mordechai',pittsburgh:'nadvorna-mordechai',rachmas:'chernobyl-mordechai',radzin:'ah-ishbitz',sadigura:'ruzhin-yisrael',shomer:'shomer-aharon',skver:'chernobyl-mordechai',sochatchov:'ah-sochatchov',spinka:'spinka-yosef-meir',toldot:'shomer-aharon',toldotavraham:'toldot-avraham-yitzchak',sephyeshiva:'ah-attia'};
function startBox(c,P,cx){var p=P&&P.byId[START[c.id]],t=c.intro||c.line;if(!t&&!p)return '';
 return '<section class="hs-start"><h2>'+(/^(morocco|eretz|religious)$/.test(c.id)?'על הבית':'איך זה התחיל')+'</h2>'+(t?'<p>'+OR.linkNames(E(t),cx)+'</p>':'')+
  (p?ui.a('person/'+p.id,OR.seal(p,{size:52})+'<span><small>מי שאיתו זה התחיל</small><b>'+E(p.s||p.n)+'</b></span>'+OR.i('next',16),'hs-who')+'<p class="hs-tale" data-start="'+p.id+'">'+E(p.lead||'')+'</p>'+ui.a('person/'+p.id,'לסיפור המלא','more'):'')+'</section>'}
function fillStart(root){var el=root.querySelector('.hs-tale'),P=OR.sets.people,p=el&&P&&P.byId[el.dataset.start];if(!p)return;
 OR.need('bio-'+p.era).then(function(){var b=(OR.sets['bio-'+p.era]||{})[p.id];if(b&&b.bio&&b.bio[0]&&el.isConnected)el.textContent=b.bio[0]}).catch(function(){})}
OR.screen('community',function(a){return Promise.all([OR.need('communities'),houses()].concat(['people','stories','hilulot','housestudy'].map(function(x){return OR.need(x).catch(function(){})}))).then(function(r){
 var c=OR.community(a[0]);if(!c)return {t:'',html:ui.top('')+ui.empty('הקהילה לא נמצאה','')};
 var me=OR.me(),P=OR.sets.people,S=OR.sets.stories,H=OR.sets.hilulot,D=r[1],house=(D.houses||{})[c.id],L=A.look(c.id),fam=OR.family(c.id),t=OR.engine.day(OR.clock().focusIso),mine=me.father===c.id||me.mother===c.id;
 var greats=OR.greats(c.id);
 var st=familyStories(S,c.id,house&&house.first);
 var tab=house?house.tabs.filter(function(x){return x[0]===(a[1]||'')})[0]||house.tabs[0]:null,k=tab?tab[0]:'';
 var sub=mine?(me.father===c.id?'בית אבא':'בית אמא'):'',title=house?house.title:OR.houseName(c);
 var nav=house?'<nav class="hs-tabs" aria-label="'+E(title)+'">'+house.tabs.map(function(x){return '<a href="#community/'+c.id+(x[0]?'/'+x[0]:'')+'"'+(k===x[0]?' class="on" aria-current="page"':'')+'>'+E(x[1])+'</a>'}).join('')+'</nav>':'';
 var cover=k?tab[3]:(house?house.cover:A.face(c.id));
 var head=ui.top(title,{sub:sub})+'<div class="ph" style="height:176px">'+A.pic(cover,{eager:1})+'</div>'+ui.band()+nav;
 if(k){
  var body=k==='stories'?tabStories(house,st):k==='sages'?tabSages(c,house):k==='places'?tabPlaces(house,S):k==='song'?tabSong(c,house,S,t):k==='history'?tabHistory(house,S):'';
  return {t:title+' · '+tab[1],kind:'text',html:head+'<h2 class="hs-h">'+E(tab[2]||tab[1])+'</h2>'+body};
 }
 var now=season(t),cu=(c.customs||[]).filter(function(x){return !x.who||x.who==='all'||x.who===me.g}).sort(function(x,y){return (y.when===now)-(x.when===now)});
 var hs=H?H.list.filter(function(r){return (r.c||[]).some(function(x){return fam[x]})}):[],o=function(r){return (((r.mn+5)%13)*31+r.d-(((t.monthNum+5)%13)*31+t.day)+403)%403};hs.sort(function(x,y){return o(x)-o(y)});
 var kids=OR.sets.communities.list.filter(function(x){return x.parent===c.id});
 var near=OR.sets.communities.list.filter(function(x){return x.id===c.parent||c.parent&&x.parent===c.parent&&x.id!==c.id});
 var quick=((D.quick||{})[c.id]||[]).map(function(x){return ui.row({to:x[0],icon:OR.i('book',22),t:x[1],s:x[2]})});
 var cx={p:(c.greats||c.sages||[]),c:[c.id,c.parent].filter(Boolean),e:['rishonim','acharonim','recent']};
 function cus(x){return '<details class="cus"'+(x.when===now?' open':'')+'><summary><b>'+E(x.t)+'</b><small>'+(WHEN[x.when]||'')+'</small></summary><p>'+OR.linkNames(E(x.b),cx)+'</p>'+(OR.studyOf?OR.studyOf(x.id):'')+(x.src?'<p class="srcl">'+OR.refLink(Array.isArray(x.src[0])?x.src[0]:x.src)+'</p>':'')+'</details>'}
 var chips=function(l){return '<div class="chips">'+l.map(function(x){return ui.chip({to:'community/'+x.id,t:x.n})}).join('')+'</div>'};
 var shown={};(c.moments||[]).filter(function(x){return !x.who||x.who==='all'||x.who===me.g}).concat(cu).forEach(function(x){if(x.id)shown[x.id]=1});
 var read=readSet(),unread=st.filter(function(s){return !read[s.id]});
 var tales=house?(st.length?ui.sec(unread.length?'סיפור מהבית':'לחזור לסיפור אהוב',tale(unread[0]||st[0],read,'big')+ui.a('community/'+c.id+'/stories','לכל '+st.length+' הסיפורים','more'))+tiles(house.tiles.t,house.tiles.l)+(house.more||[]).map(function(g){return tiles(g.t,g.l)}).join(''):'')
  :(st.length?ui.sec('סיפורים מהבית',st.slice(0,5).map(function(s,i){return OR.tale(s,{cls:i?'':'big'})}).join(''),{more:['stories/house/'+c.id,'עוד '+(st.length>5?'('+st.length+')':'')]}):'');
 return {t:title,kind:'text',html:head+
  '<div class="hn2">'+A.houseSeal(c.id,84)+'<div><h1>'+E(c.n)+'</h1>'+(function(){/* הברכה של הבית לפי היום: שבת, מוצאי שבת, חג. ביום חול אין ברכה */var h=c.hello||{},n=OR.clock(),dn=OR.engine.day(n.iso),mo=dn.weekday===6&&n.min>=n.z.tzet,g=mo?h.motzash:dn.yomtov||dn.chol?h.hag:dn.weekday===6||dn.weekday===5?h.shabbat:'';return g?'<p class="hello">'+E(g)+'</p>':''})()+'</div></div>'+
  ((D.ask||{})[c.id]?'<p class="hs-ask">'+E(D.ask[c.id])+'</p>':'')+
  startBox(c,P,cx)+
  (kids.length?'<div class="sec" style="padding-top:12px">'+chips(kids)+'</div>':'')+
  (quick.length?'<div class="sec" style="padding-top:12px">'+ui.rows(quick)+'</div>':'')+
  (house?tales:'')+
  (greats.length?ui.sec('גדולי הבית','<div class="kin wide">'+(c.face&&P?c.face.map(function(i){return P.byId[i]}).filter(Boolean):greats.slice(0,12)).map(function(p){return ui.a('person/'+p.id,OR.seal(p,{size:72})+'<b>'+E(p.s||p.n)+'</b><small>'+E(OR.years(p)||A.ERA_NAMES[p.era])+'</small>')}).join('')+'</div>',{more:[house?'community/'+c.id+'/sages':'people/house/'+c.id,'כולם'+(greats.length>12?' ('+greats.length+')':'')]}):'')+
  ((c.moments||[]).length?ui.sec('הרגעים של הבית',c.moments.filter(function(x){return !x.who||x.who==='all'||x.who===me.g}).map(function(x,i){return '<div class="mom">'+A.pic([A.face(c.id)].concat(L.more)[(i+1)%(L.more.length+1)],{small:1})+'<div><h3>'+E(x.t)+'</h3><p>'+OR.linkNames(E(x.b),cx)+'</p>'+(OR.studyOf?OR.studyOf(x.id):'')+'</div></div>'}).join('')):'')+
  (house?'':tales)+
  (cu.length?ui.sec('המנהגים שלנו',cu.map(cus).join(''),{sub:'מנהג אבותיכם בידיכם. במקום שהמנהג אצלכם שונה, הולכים לפי הבית.'}):'')+
  (OR.houseStudy?OR.houseStudy(c,shown):'')+
  ((c.sayings||[]).length?ui.sec('מפיהם',c.sayings.map(function(x){return '<blockquote class="say2"><p>'+E(x.b||x.t)+'</p><footer>'+E(x.n||x.who1||'')+(x.src?' · '+OR.refLink(Array.isArray(x.src[0])?x.src[0]:x.src):'')+'</footer></blockquote>'}).join('')):'')+
  (hs.length?ui.sec('ההילולות של השנה',ui.rows(hs.slice(0,6).map(function(r){var p=P&&P.byId[r.p]||{id:r.p,n:r.n,era:'acharonim',c:r.c};return ui.row({to:'person/'+r.p,icon:OR.seal(p,{size:44}),over:OR.gem(r.d)+' ב'+r.m+(o(r)===0?' · היום':''),t:p.s||r.n,s:p.lead||''})})),{more:hs.length>6?['calendar','בלוח']:null}):'')+
  ((c.songs||[]).length||(c.books||[]).length?ui.sec('שירים וספרים',ui.rows(songRows(c).concat((c.books||[]).slice(0,6).map(function(b){var n=OR.bookName?OR.bookName(b):'';return n?ui.row({to:'book/'+b,icon:OR.i('book',22),t:n}):''})))):'')+
  (near.length?ui.sec('מסורות קרובות',chips(near)):'')+
  '<div class="sec">'+(mine?'':ui.b('sethouse:'+c.id,'זה הבית שלי','btn lite')+' ')+ui.a('houses','כל הקהילות','btn ghost')+'</div>',after:fillStart}})});
OR.act.sethouse=function(){OR.go('settings/house')};

/* המשך מעמוד סיפור: עוד סיפור מאותו בית, ודרך אל הבית. נקרא ממסך הסיפור. */
OR.houseAfter=function(s){
 var S=OR.sets.stories,c=(s.c||[]).map(function(i){return OR.community(i)}).filter(Boolean)[0];
 if(!S||!c)return '';
 var read=readSet(),l=familyStories(S,c.id),i=l.map(function(x){return x.id}).indexOf(s.id);
 var nx=l.slice(i+1).concat(l.slice(0,Math.max(i,0))).filter(function(x){return x.id!==s.id&&!read[x.id]})[0];
 return '<div class="sec">'+(nx?OR.tale(nx,{sub:'עוד מאותו בית · '+who(nx)}):'')+ui.a('community/'+c.id,'אל '+E(OR.houseName(c)),'more')+'</div>';
};

/* ---------- שורשים: כל הקהילות, עם חיפוש וסינון ---------- */
function norm(v){return String(v||'').replace(/[\u0591-\u05c7'׳״"’]/g,'').replace(/[ךםןףץ]/g,function(x){return 'כמנפצ'['ךםןףץ'.indexOf(x)]}).replace(/[^א-תa-z0-9]+/gi,' ').trim().toLowerCase()}
function roots(){return Promise.all([OR.need('communities'),OR.need('people').catch(function(){}),OR.need('shelf').catch(function(){}),OR.need('housestudy').catch(function(){})]).then(function(r){
 var C=r[0],P=r[1],S=r[2],me=OR.me();
 function mine(c){return c.id===me.father||c.id===me.mother}
 var list=C.list.slice().sort(function(a,b){return mine(b)-mine(a)||a.n.localeCompare(b.n,'he')});
 var entries=list.map(function(c){
  var text=norm([c.n,c.home,(c.aka||[]).join(' '),c.parent&&C.byId[c.parent]&&C.byId[c.parent].n].concat((c.greats||[]).map(function(i){return P&&P.byId[i]?P.byId[i].n:''}),(c.books||[]).map(function(i){return S&&S.byId&&S.byId[i]?S.byId[i].t:''})).join(' '));
  return {c:c,text:text,html:ui.row({to:'community/'+c.id,icon:A.houseSeal(c.id,44),t:c.n,s:mine(c)?'הבית שלי':c.line||c.home||''})};
 });
 var chip=function(k,n){return '<button type="button" class="chip'+(k?'':' on')+'" aria-pressed="'+(!k)+'" data-g="'+k+'">'+E(n)+'</button>'};
 return {t:'שורשים',tab:'people',html:ui.top('שורשים',{sub:'כל הקהילות והמסורות'})+
  '<div class="sec hs-find"><input type="search" autocomplete="off" enterkeyhint="search" placeholder="קהילה, עיר, חכם או ספר" aria-label="חיפוש קהילה לפי שם, עיר, חכם או ספר">'+
  '<div class="chips">'+chip('','הכול')+OR.GROUPS.map(function(g){return chip(g[0],g[1])}).join('')+'</div><p class="hs-note" role="status"></p><div class="hs-list"></div></div>'+(OR.sets.housestudy&&OR.sets.housestudy.world().length?'<div class="sec">'+ui.rows([ui.row({to:'house-study/world',icon:ui.pi('ship',44),t:'קהילות בעולם',s:'לימוד קצר מדרום אפריקה ועד קנדה'})])+'</div>':''),
  after:function(q){
   var box=q.querySelector('.hs-find'),field=box.querySelector('input'),out=box.querySelector('.hs-list'),n=box.querySelector('[role=status]'),btns=[].slice.call(box.querySelectorAll('[data-g]')),g='';
   function draw(){
    var words=norm(field.value).split(' ').filter(Boolean),res=entries.filter(function(x){return (!g||x.c.group===g)&&words.every(function(w){return x.text.indexOf(w)>=0})});
    /* ב״הכול״ החצרות החסידיות מכונסות בשורה אחת, שלא ימלאו את כל המסך */
    /* מי שבחר חצר חסידית, החצרות פתוחות לפניו */
    var hasid=[me.father,me.mother,me.court].some(function(i){return i&&C.byId[i]&&C.byId[i].group==='hasidut'}),fold=!g&&!words.length&&!hasid,court=fold?res.filter(function(x){return x.c.group==='hasidut'&&!mine(x.c)}):[];
    if(fold)res=res.filter(function(x){return court.indexOf(x)<0});
    n.textContent=res.length===1?'קהילה אחת':res.length?(res.length+court.length)+' קהילות':'לא נמצאה קהילה. נסו שם קצר יותר או בחרו ״הכול״.';
    out.innerHTML=(court.length?'<button type="button" class="hs-courts">'+ui.pi('lyre',44)+'<span><b>חסידים</b><small>'+court.length+' חצרות: גור, ויז׳ניץ, חב״ד, ברסלב ועוד</small></span>'+OR.i('next',16)+'</button>':'')+ui.rows(res.map(function(x){return x.html}));
    var cb=out.querySelector('.hs-courts');if(cb)cb.onclick=function(){box.querySelector('[data-g="hasidut"]').click()};
   }
   btns.forEach(function(b){b.onclick=function(){g=b.getAttribute('data-g');btns.forEach(function(x){x.setAttribute('aria-pressed',String(x===b));x.classList.toggle('on',x===b)});draw()}});
   field.oninput=draw;draw();
  }};
})}
OR.screen('houses',roots);OR.screen('roots',roots);
})();
