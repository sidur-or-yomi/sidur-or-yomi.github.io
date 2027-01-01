/* פרדס: הכניסה לכל התורה. לא רשימה של אלף ספרים: להמשיך, הלימוד של היום, ושלושה עשר שערים. */
(function(){
'use strict';
var ui=OR.ui,A=OR.art,E=OR.esc,St=OR.store;
function T(a,b){var o=[],i;for(i=a;i<=b;i++)o.push('t'+i);return o}
/* שער = מדף, ולפעמים רק חלק ממנו. base: ספרי התנ״ך של השער, והמפרשים שיושבים עליהם */
var GATES=[
 {id:'torah',t:'תורה',pic:'b-t1',s:'חמישה חומשי תורה, עם רש״י ותרגום מתחת לכל פסוק',shelf:'tanakh',base:T(1,5)},
 {id:'neviim',t:'נביאים',pic:'b-t7',s:'מיהושע ועד מלאכי',shelf:'tanakh',base:T(6,26)},
 {id:'ketuvim',t:'כתובים',pic:'b-psalms',s:'תהילים, משלי, איוב, חמש מגילות ועוד',shelf:'tanakh',base:['psalms'].concat(T(28,39))},
 {id:'mishna',t:'משנה',pic:'threebooks',s:'שישה סדרים, עם ברטנורא מתחת לכל משנה',shelf:'mishna'},
 {id:'bavli',t:'תלמוד בבלי',pic:'b-bavli',s:'הגמרא דף אחרי דף, עם רש״י ופירוש לכל מילה ארמית',shelf:'talmud',not:['yerushalmi']},
 {id:'yerushalmi',t:'ירושלמי',pic:'b-yeru',s:'התלמוד של ארץ ישראל',shelf:'talmud',only:['yerushalmi']},
 {id:'midrash',t:'מדרש ואגדה',pic:'candlebook',s:'מה שחכמים שמעו בין מילות הפסוק',shelf:'midrash',plus:[['talmud','agada']]},
 {id:'halacha',t:'הלכה',pic:'tallitbooks',s:'שולחן ערוך, משנה ברורה וספרי הפסק',shelf:'halacha'},
 {id:'rambam',t:'רמב״ם',pic:'inkbooks',s:'משנה תורה: כל ההלכה לפי נושאים',shelf:'rambam'},
 {id:'kabbala',t:'זוהר וקבלה',pic:'spark',s:'ספר הזוהר וספרי הסוד',shelf:'kabbala'},
 {id:'musar',t:'מוסר',pic:'path',s:'מסילת ישרים, חובות הלבבות ועוד',shelf:'musar'},
 {id:'hasidut',t:'חסידות',pic:'tish',s:'מהבעל שם טוב ועד הדורות האחרונים',shelf:'hasidut'},
 {id:'tefila',t:'סידור ותפילה',pic:'lectern',s:'סידורים, מחזורים, סליחות וסדרי לימוד',shelf:'tefila'}
];
var PL={'פרק':'פרקים','סימן':'סימנים','דף':'דפים','פרשה':'פרשות','מזמור':'מזמורים','רמז':'רמזים','פיסקה':'פסקאות','פיסקא':'פסקאות','מצווה':'מצוות'};
OR.pd={gates:GATES,
 seen:function(id){return St.get('seenb',{})[id]||[]},
 at:function(id){return St.get('bookat',{})[id]||null},
 /* כמה יש בספר, במילים: 50 פרקים, 63 דפים */
 size:function(S,id){var h=S.heads(id),n=h.length,m=/^(?:.* · )?(פרק|סימן|דף|פרשה|מזמור|רמז|פיסקה|פיסקא|מצווה) /.exec(h[n>2?2:0]||''),k=m&&m[1];
  if(k==='דף')return Math.ceil(n/2)+' דפים';if(id==='psalms')return n+' מזמורים';if(n===1)return '';return n+' '+(k&&PL[k]||'חלקים')},
 /* הספרים של שער, לפי המדפים הקטנים שבו */
 subs:function(S,g){var out=[],sh=S.shelf(g.shelf),bs=g.base&&g.base.reduce(function(o,x){o[x]=1;return o},{});
  if(!sh)return out;
  sh.subs.forEach(function(s){if(g.only&&g.only.indexOf(s.id)<0||g.not&&g.not.indexOf(s.id)>=0||g.id==='bavli'&&s.id==='agada')return;
   var l=s.books.filter(function(b){return !bs||bs[b.base||b.id]});if(l.length)out.push({id:s.id,t:s.t,books:l})});
  (g.plus||[]).forEach(function(p){var x=S.shelf(p[0]),s=x&&x.subs.filter(function(y){return y.id===p[1]})[0];if(s&&s.books.length)out.push({id:s.id,t:s.t,books:s.books})});
  return out},
 gateOf:function(S,b){var i,g;for(i=0;i<GATES.length;i++){g=GATES[i];if(g.shelf!==b.shelf)continue;if(g.base&&g.base.indexOf(b.base||b.id)<0)continue;if(g.only&&g.only.indexOf(b.sub)<0||g.not&&g.not.indexOf(b.sub)>=0)continue;return g}return null}
};
function thumb(id){var k=A.book(id);return /^b-(t\d+|psalms)$/.test(k)?k:''}
function fam(b){var i=b.t.indexOf(' על ');return b.base&&i>0?b.t.slice(0,i):''}
function bookRow(S,b,short){var k=thumb(b.id),se=OR.pd.seen(b.id).length,at=OR.pd.at(b.id),t=short&&fam(b)?b.t.slice(b.t.indexOf(' על ')+1):b.t;
 return ui.row({to:'book/'+b.id,icon:k?'<span class="bth">'+A.pic(k,{small:1})+'</span>':'',t:t,s:OR.pd.size(S,b.id),end:at?'<span class="cont">המשך</span>':se?'נפתח':null})}
/* מדף קטן: ספרי היסוד כשורות, והמפרשים מקובצים לפי שם המפרש */
/* הכל בריבועים: לכל ספר יסוד ולכל מפרש ריבוע עם ציור */
var COVER=['greenbook','books','parchment','lampbook','dawnbook','scroll','lampscroll','quill','ink'];
function tile(to,pic,name,line){return ui.a(to,pic+'<b>'+E(name)+'</b>'+(line?'<small>'+line+'</small>':''),'bt')}
function cover(id,i){var k=A.book(id);return k&&thumb(id)?'<span class="bth2">'+A.pic(k,{small:1})+'</span>':ui.pi(COVER[i%COVER.length],54)}
function bookTile(S,b,i,name){var at=OR.pd.at(b.id);return tile('book/'+b.id,cover(b.id,i),name||b.t,at?'<span class="cont">המשך</span>':E(OR.pd.size(S,b.id)))}
function subHtml(S,g,s){
 var plain=s.books.filter(function(b){return !fam(b)}),f={},order=[];
 s.books.forEach(function(b){var k=fam(b);if(!k)return;if(!f[k]){f[k]=[];order.push(k)}f[k].push(b)});
 /* מסכתות ורשימות ארוכות של שמות קצרים: ריבועים קטנים בלי ציור */
 var small=plain.length>=6&&!order.length&&plain.every(function(b){return b.t.length<15&&!thumb(b.id)});
 if(small)return ui.sec(s.t,'<div class="bl6 shelf sm">'+plain.map(function(b){return tile('book/'+b.id,'',b.t,OR.pd.at(b.id)?'<span class="cont">המשך</span>':E(OR.pd.size(S,b.id)))}).join('')+'</div>');
 var tiles=plain.map(function(b,i){return bookTile(S,b,i)});
 order.forEach(function(k,i){var l=f[k];tiles.push(l.length===1?bookTile(S,l[0],plain.length+i):tile('pardes/'+g.id+'/'+s.id+'/'+encodeURIComponent(k),ui.pi(COVER[(plain.length+i)%COVER.length],54),k,l.length+' ספרים'))});
 return ui.sec(s.t,'<div class="bl6 shelf">'+tiles.join('')+'</div>')}
/* חיפוש קטן בתוך תורה, נביאים או כתובים */
function seek(g){return /^(torah|neviim|ketuvim)$/.test(g.id)?'<form class="gseek" data-gseek="'+g.id+'" role="search"><input type="search" name="q" autocomplete="off" enterkeyhint="search" aria-label="חיפוש ב'+g.t+'" placeholder="חיפוש ב'+g.t+': מילה, או ״'+({torah:'בראשית כז',neviim:'ישעיהו מ',ketuvim:'תהילים כג'})[g.id]+'״"><button type="submit" class="ib" aria-label="לחפש">'+OR.i('search',20)+'</button></form>':''}
document.addEventListener('submit',function(e){var f=e.target.closest&&e.target.closest('form[data-gseek]');if(!f)return;e.preventDefault();var q=f.q.value.trim();if(!q)return;
 var hit=OR.findBooks(q,3).filter(function(x){return /^book\/[^/]+\/\d/.test(x.path)})[0];
 OR.go(hit?hit.path:/\s/.test(q)?'search/'+encodeURIComponent(q):'verses/'+encodeURIComponent(q)+'/'+f.dataset.gseek)});

function labels(paths){return Promise.all(paths.map(function(p){return OR.pardes.label(p).then(function(l){return OR.gloss?OR.gloss.expand(l,'label'):l})}))}
function last(S){var o=St.get('bookat',{});return Object.keys(o).filter(function(id){return S.byId[id]}).sort(function(a,b){return o[b].at-o[a].at}).slice(0,3).map(function(id){return {id:id,p:'book/'+id+'/'+o[id].c+(o[id].u>1?'/'+o[id].u:''),lp:'book/'+id+'/'+o[id].c}})}
/* פרק שעוד לא נפתח, מספר אחר בכל יום */
var FRESH=['psalms','m39','t28','mesilat','t1','t33','orhot','t19','t31','shira','letter'];
function fresh(S,iso){var l=FRESH.filter(function(id){return S.byId[id]}),i,id,n,se,c;if(!l.length)return null;
 for(i=0;i<l.length;i++){id=l[(A.hash(iso)+i)%l.length];n=S.heads(id).length;se=OR.pd.seen(id);for(c=1;c<=n;c++)if(se.indexOf(c)<0)return {id:id,p:'book/'+id+'/'+c}}return null}

OR.screen('pardes',function(a){return Promise.all([OR.need('shelf'),OR.gloss?OR.gloss.ready().catch(function(){}):0]).then(function(r){
 var S=r[0],g=a[0]&&GATES.filter(function(x){return x.id===a[0]})[0];
 if(g)return gate(S,g,a[1],a[2]?decodeURIComponent(a[2]):'');
 var n=OR.clock(),iso=n.focusIso,st=null,la=last(S),fr=fresh(S,iso);try{st=OR.engine.studyDays(iso)}catch(e){}
 return labels(la.map(function(x){return x.lp}).concat(fr?[fr.p]:[])).then(function(L){
  var cont=la.map(function(x,i){var b=S.byId[x.id],k=A.book(x.id);return ui.row({to:x.p,icon:k?'<span class="bth">'+A.pic(k,{small:1})+'</span>':ui.pi('redribbon',44),t:L[i],s:b.t===L[i]?'':'',end:null})});
  var study=st?[st.daf&&ui.row({to:st.daf.path,icon:ui.pi('books',44),over:'הדף היומי',t:st.daf.t}),
   st.mishna&&st.mishna.pair&&ui.row({to:st.mishna.pair.path,icon:ui.pi('scroll',44),over:'משנה יומית',t:st.mishna.pair.t}),
   st.mikra&&ui.row({to:st.mikra.path,icon:ui.pi('torah',44),over:st.mikra.aliya?'שניים מקרא · '+st.mikra.part:'פרשת השבוע',t:st.mikra.t,s:st.mikra.label||''})].filter(Boolean):[];if(OR.shiurRow)study.push(OR.shiurRow());study.push(ui.row({to:'together/mishna',icon:ui.pi('circle',44),over:'לומדים יחד',t:'משניות, מחולקות בין כולם',s:'לעילוי נשמה, לרפואה או לסיום משותף'}));
  return {t:'פרדס',tab:'pardes',trail:false,html:ui.head('פרדס כל הספרים','כל התורה, מאל״ף ועד תי״ו')+
   '<section class="sec" aria-label="כל הספרים" style="padding-top:12px"><div class="homes gates">'+GATES.map(function(x){return ui.a('pardes/'+x.id,A.pic(x.pic,{small:1})+'<span>'+E(x.t)+'</span>')}).join('')+'</div></section>'+
   (cont.length?ui.sec('להמשיך מאיפה שעצרתי',ui.rows(cont)):'')+
   (study.length?ui.sec('הלימוד של היום',ui.rows(study),{more:['learn','כל הלימוד']}):'')+
   (fr?ui.sec('משהו חדש להיום',ui.rows([ui.row({to:fr.p,icon:ui.pi('dawnbook',44),over:'עוד לא נפתח',t:L[la.length]})])):'')}})})});

function gate(S,g,sub,family){
 var subs=OR.pd.subs(S,g);
 if(sub&&family){var s=subs.filter(function(x){return x.id===sub})[0],l=s?s.books.filter(function(b){return fam(b)===family}):[];
  return {t:family,tab:'pardes',html:ui.top(family,{sub:g.t+' · '+l.length+' ספרים'})+OR.trail.html()+'<div class="sec" style="padding-top:6px"><div class="bl6 shelf">'+l.map(function(b,i){return bookTile(S,b,i,b.t.indexOf(' על ')>0?b.t.slice(b.t.indexOf(' על ')+1):b.t)}).join('')+'</div></div>'}}
 return {t:g.t,tab:'pardes',html:ui.top(g.t,{sub:g.s})+OR.trail.html()+seek(g)+subs.map(function(s){return subHtml(S,g,s)}).join('')+(g.id==='tefila'?'<div class="sec"><p class="sub">התפילות של היום נמצאות בלשונית סידור, לפי הנוסח של הבית.</p></div>':'')}}

/* ---------- למסך החיפוש ---------- */
var VAL={א:1,ב:2,ג:3,ד:4,ה:5,ו:6,ז:7,ח:8,ט:9,י:10,כ:20,ל:30,מ:40,נ:50,ס:60,ע:70,פ:80,צ:90,ק:100,ר:200,ש:300,ת:400};
function num(s){s=String(s).replace(/[׳״'"]/g,'');if(/^\d+$/.test(s))return +s;if(!/^[א-ת]{1,4}$/.test(s))return 0;var n=0,i;for(i=0;i<s.length;i++)n+=VAL[s.charAt(i)]||0;/* רק מספר שכתוב כמו מספר: ״קא״ כן, ״סאלי״ לא */return OR.gem(n,true)===s?n:0}
function nk(s){return OR.norm?OR.norm(s):String(s)}
OR.bookName=function(id){var S=OR.sets.shelf,b=S&&S.byId[id];return b?b.t:''};
/* "בראשית יב", "ברכות ב", "תהילים כג", או שם של ספר. מחזיר [{path,t,s}] */
OR.findBooks=function(q,n){
 var S=OR.sets.shelf;if(!S){OR.need('shelf').catch(function(){});return []}
 q=String(q||'').trim().replace(/^(מסכת|ספר|משנה|גמרא|תלמוד)\s+/,'');if(q.length<2)return [];
 var w=q.split(/\s+/),side=0,c=0,name=q,x=w[w.length-1],m;
 if(w.length>1){if(/^(ע״ב|ע"ב|עמוד ב׳?)$/.test(x)){side=1;w.pop();x=w[w.length-1]}else if(/^(ע״א|ע"א)$/.test(x)){w.pop();x=w[w.length-1]}
  if(m=/^(.+?)([.:])$/.exec(x)){x=m[1];side=m[2]===':'?1:0}
  if(w.length>1&&/^(דף|פרק|סימן|מזמור)$/.test(w[w.length-2])){c=num(x);if(c)w.splice(-2)}else if(c=num(x))w.pop();
  name=w.join(' ')}
 var k=nk(name),out=[];if(!k)return [];
 S.books.forEach(function(b){if(!b._k)b._k=nk(b.t);var s=b._k===k?100:b._k.indexOf(k)===0?60:b._k.indexOf(' '+k)>=0?30:0;if(!b._s)b._s=nk((S.series[b.series]||{}).n||'');if(k.length>3&&b._s===k&&s<90)s=90;if(!s)return;
  if(b.base)s-=25;if(b.series==='tanakh'||b.series==='bavli')s+=8;else if(b.series==='mishnah')s+=4;else if(b.series==='yerushalmi_talmud'||b.series==='tosefta')s-=6;out.push([s-b._k.length/50,b])});
 out.sort(function(a,b){return b[0]-a[0]});
 var gs=c?[]:GATES.filter(function(g){var x=nk(g.t);return x===k||x.indexOf(k)===0||x.indexOf(' '+k)>=0||x.indexOf('ו'+k)>=0}).map(function(g){return {path:'pardes/'+g.id,t:g.t,s:'שער בפרדס'}});
 return gs.concat(out.slice(0,(n||8)-gs.length).map(function(o){var b=o[1],h=S.heads(b.id),i=0,g=OR.pd.gateOf(S,b),t=b.t;
  if(c){if(b.series==='bavli'||b.series==='zohar'){i=h.indexOf('דף '+OR.pardes.gem(c)+' ע״'+(side?'ב':'א'))+1}else if(c<=h.length&&/^(פרק|סימן|מזמור|פרשה) /.test(h[c-1]||'')||b.series==='tanakh'&&c<=h.length)i=c}
  if(i)t=b.t+' · '+(OR.gloss?OR.gloss.expand(h[i-1],'label'):h[i-1]);
  return {path:'book/'+b.id+(i?'/'+i:''),t:(b.series==='mishnah'?'משנה ':b.series==='yerushalmi_talmud'?'ירושלמי ':b._s===k&&b._k.indexOf(k)<0?(S.series[b.series]||{}).n+' · ':'')+t,s:g?g.t:''}}))};
})();
