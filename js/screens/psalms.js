/* תהילים: מה קוראים היום, איפה עצרתי, כל הספר כנבל של 150 מיתרים, ומה אומרים לפי הצורך.
   OR.harp(o) מצייר את הנבל גם לקריאה משותפת. OR.psalmHtml(n,o) מכין פרק לקריאה. OR.psalms הוא הסימון האישי. */
(function(){
'use strict';
var ui=OR.ui,St=OR.store,E=OR.esc,G=OR.gem,g=function(n){return G(n,true)},en=function(){return OR.engine},core=OR.groups.core,WORDS=core.PSALMS;
var BOOKS=[[1,41],[42,72],[73,89],[90,106],[107,150]],BN=['ראשון','שני','שלישי','רביעי','חמישי'],DAY=['ראשון','שני','שלישי','רביעי','חמישי','שישי','שבת'];
var WEEK=[0,29,50,72,89,106,119,150],MONTH=[0,9,17,22,28,34,38,43,48,54,59,65,68,71,76,78,82,87,89,96,103,105,107,112,118,119,119,134,139,144,150],ALEF='אבגדהוזחטיכלמנסעפצקרשת',FIN={ך:'כ',ם:'מ',ן:'נ',ף:'פ',ץ:'צ'};

/* ---------- הסימון האישי ---------- */
var P=OR.psalms={
 get:function(){return Object.assign({r:[],b:0,h:0},St.get('ps',{}))},
 has:function(n){return P.get().r.indexOf(n)>=0},
 /* מחזיר true כשהושלם ספר שלם */
 mark:function(list,off){var p=P.get(),s={};p.r.forEach(function(n){s[n]=1});list.forEach(function(n){if(off)delete s[n];else s[n]=1});
  var r=Object.keys(s).map(Number).sort(function(a,b){return a-b}),whole=r.length===150;St.set('ps',{r:whole?[]:r,b:p.b+(whole?1:0),h:0});return whole},
 next:function(){var r=P.get().r,n;for(n=1;n<=150;n++)if(r.indexOf(n)<0)return n;return 1}
};
/* פרק קי״ט נקרא בשני ימים. החצי הראשון נזכר עד שמגיע השני */
function markPortion(p){
 var part=p.list.filter(function(x){return x.from||x.to})[0];if(!part)return P.mark(p.list.map(function(x){return x.n}));
 var s=P.get(),half=part.from?2:1;if(s.h&&s.h!==half)return P.mark([119]);St.set('ps',{r:s.r,b:s.b,h:half});return false
}
var mins=function(w){return Math.max(1,Math.round(w/100))},about=function(m){return m===1?'בערך דקה':m===2?'בערך שתי דקות':'בערך '+m+' דקות'};
var words=function(l){return l.reduce(function(s,x){return s+(x.from?core.LETTERS.slice(12).reduce(add,0):x.to?core.LETTERS.slice(0,12).reduce(add,0):WORDS[x.n-1])},0)};function add(a,b){return a+b}
var span=function(a,b){return a===b?'פרק '+G(a):'פרקים '+G(a)+'–'+G(b)};
function run(a,b){var l=[];for(;a<=b;a++)l.push({n:a});return l}

/* ---------- מה קוראים היום ---------- */
function monthly(d){
 var k=d.day,end=d.monthLength===29&&k===29?30:k,l=run(MONTH[k-1]+1,MONTH[end]),t;
 if(k===25){l=[{n:119,to:96}];t='פרק קי״ט, א׳–צ״ו'}else if(k===26){l=[{n:119,from:97}];t='פרק קי״ט, צ״ז–קע״ו'}
 return {k:'today/'+d.iso,list:l,t:t||span(l[0].n,l[l.length-1].n)}
}
function weekly(i){return {k:'week/'+(i+1),list:run(WEEK[i]+1,WEEK[i+1]),t:span(WEEK[i]+1,WEEK[i+1])}}
function today(){var n=OR.clock();return en().day(n.focusIso,{walled:OR.me().walled})}
OR.psalmsToday=function(){var p=monthly(today());return {t:p.t,mins:mins(words(p.list)),list:p.list}};

/* ---------- ידע על כל פרק ---------- */
OR.prep.psalmnotes=function(o){var x={by:{},topics:o.topics||[],topic:{},in:{}};(o.items||[]).forEach(function(i){x.by[i.n]=i});x.topics.forEach(function(t){x.topic[t.id]=t;t.list.forEach(function(c){(x.in[c.n]=x.in[c.n]||[]).push(t)})});return x};
function notes(){return OR.need('psalmnotes').catch(function(){return null})}
var name=function(N,n){return N&&N.by[n]?N.by[n].title:''};
var PIC={refua:'heart',parnasa:'bread',zivug:'myrtle',hatzala:'storm',hodaya:'crownharp',leida:'almond',yeladim:'olive',shalom:'rainbow',teshuva:'gate',tikun:'scroll',neshama:'candle2',derech:'road',layla:'moon',pachad:'lampbook',yerushalayim:'city'};
function topics(N){
 var me=OR.me(),first=me.g==='f'?['refua','yeladim','leida','zivug','shalom','parnasa','hodaya','neshama']:['refua','parnasa','zivug','hatzala','hodaya','shalom','teshuva','neshama'];
 if(OR.art.lookKey(me.father)==='breslov')first=['tikun'].concat(first.slice(0,7));
 return first.map(function(k){return N.topic[k]}).filter(Boolean).concat(N.topics.filter(function(t){return first.indexOf(t.id)<0}))
}

/* ---------- הנבל ----------
   o.state(n) -> מחלקה: on נקרא, rd בקריאה, me שלי, td היום. o.go(n) מה קורה בבחירה, o.name(n) שם הפרק, o.lit רשימת מיתרים שנדלקו עכשיו */
var hs=function(n){return Math.round(7+31*Math.sqrt(WORDS[n-1]/1064))};
OR.harp=function(o){
 return '<div class="harp" role="img" aria-label="'+E(o.label||'150 פרקי תהילים')+'">'+ui.band()+BOOKS.map(function(b,i){
  var s='',on=0,n,c;for(n=b[0];n<=b[1];n++){c=o.state(n)||'';if(/\bon\b/.test(c))on++;s+='<i'+(c?' class="'+c+'"':'')+' style="--h:'+hs(n)+'px"></i>'}
  return '<div class="hb"><header><b>ספר '+BN[i]+'</b><small>'+G(b[0])+'–'+G(b[1])+'</small><span>'+(on===b[1]-b[0]+1?'הושלם':on?on+' מתוך '+(b[1]-b[0]+1):'')+'</span></header><div class="hs" data-from="'+b[0]+'">'+s+'</div></div>'}).join('')+'<div class="hp" hidden></div></div>'
};
/* מחליקים על המיתרים, השם מופיע מעל האצבע, ובהרמה הפרק נפתח */
/* מילות הפתיחה, בלי טעמים. כשהפסוק הראשון הוא רק כותרת (״למנצח מזמור לדוד״), מהפסוק הבא */
function opening(W,n){
 var r=W[n-1],v=0,w=function(i){return OR.bare(clean(r[i])).split(' ').length};if(r.length>1&&w(0)<=9&&/^(למנצח|מזמור|שיר|לדוד|משכיל|מכתם|תפלה|שגיון|לבני)/.test(OR.bare(clean(r[0])))&&(w(0)<=5||/^למנצח/.test(OR.bare(clean(r[0])))))v=1;if(v&&r[2]&&/^(בבוא|בבא|בהצותו)/.test(OR.bare(clean(r[1]))))v=2;
 var a=clean(r[v]).replace(/[׀|]/g,'').replace(/\s+/g,' ').split(' ');return OR.txt(a.slice(0,5).join(' ').replace(/[:׃]$/,''))+(a.length>5?'…':'')
}
/* ---------- צליל הנבל ----------
   פריטה לכל מיתר, נבנית כאן בלי קובץ. מנגנת רק תחת האצבע. בשבת, ביום טוב ובתשעה באב הנבל שותק. */
var AC=null,out=null,last=0,SCALE=[0,2,4,7,9],hush=function(){try{var n=OR.clock();return !!n.resting||!!en().day(n.focusIso).tisha||!!en().day(n.iso).tisha}catch(e){return true}};
var sound=function(){return St.get('harpsound',true)!==false};
function wake(){
 if(!sound()||hush())return false;
 try{if(!AC){var K=window.AudioContext||window.webkitAudioContext;if(!K)return false;AC=new K();out=AC.createDynamicsCompressor();var m=AC.createGain();m.gain.value=.5;out.connect(m);m.connect(AC.destination)}
  if(AC.state!=='running')AC.resume().catch(function(){});return true}catch(e){return false}
}
function sing(c){
 c.el.classList.remove('sng');void c.el.offsetWidth;c.el.classList.add('sng');
 if(!wake()||Date.now()-last<26)return;last=Date.now();
 /* מימין לשמאל הצלילים עולים בגל, וכל מיתר שונה משכנו. פרק ארוך מהדהד יותר */
 try{var k=c.row.children.length,i=c.n-+c.row.dataset.from,s=Math.floor(i/k*11)+[0,2,1][i%3],f=196*Math.pow(2,Math.floor(s/5)+SCALE[s%5]/12),t=AC.currentTime,len=1+Math.min(1.2,WORDS[c.n-1]/400),lp=AC.createBiquadFilter();
  lp.type='lowpass';lp.frequency.setValueAtTime(Math.min(5200,f*6),t);lp.frequency.exponentialRampToValueAtTime(f*1.5,t+len*.6);lp.connect(out);
  [[1,'triangle',.2,len],[2,'sine',.06,len*.5],[3,'sine',.025,len*.25]].forEach(function(p){var o=AC.createOscillator(),g=AC.createGain();o.type=p[1];o.frequency.value=f*p[0];g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(p[2],t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+p[3]);o.connect(g);g.connect(lp);o.start(t);o.stop(t+p[3]+.03)});
  setTimeout(function(){lp.disconnect()},(len+.2)*1000)
 }catch(e){}
}
/* באייפון הצליל נפתח רק מתוך נגיעה שלמה, ולכן כבר מהנגיעה בלשונית */
document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('#nav a[href="#psalms"]'))wake()});
document.addEventListener('visibilitychange',function(){if(document.hidden&&AC&&AC.state==='running')AC.suspend().catch(function(){})});
var NOTE=function(on){return '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500H4Z"/><path d="'+(on?'M15.500 9.500a4 4 0 0 1 0 5M18 7a7.500 7.500 0 0 1 0 10':'M16 9.500l5 5M21 9.500l-5 5')+'"/></svg><span>'+(on?'צליל':'בלי צליל')+'</span>'};
OR.harpSound=function(){return hush()?'':ui.b('harpsound',NOTE(sound()),'hq','צליל הנבל',' aria-pressed="'+sound()+'"')};
OR.act.harpsound=function(){var on=!sound();St.set('harpsound',on);if(on)wake();else if(AC)AC.suspend().catch(function(){});[].forEach.call(document.querySelectorAll('.hq'),function(b){b.innerHTML=NOTE(on);b.setAttribute('aria-pressed',on)})};
OR.harpPlay=function(root,go,label){
 var h=root.querySelector('.harp');if(!h)return;var tag=h.querySelector('.hp'),cur=null,down=false,W=null;OR.pack('psalms').then(function(p){W=p},function(){});
 function at(e,row){var r=row.getBoundingClientRect(),k=row.children.length,i=Math.max(0,Math.min(k-1,Math.floor((r.right-e.clientX)/r.width*k)));return {row:row,el:row.children[i],n:+row.dataset.from+i,x:r.right-(i+.5)*r.width/k,top:r.top}}
 function show(c){
  if(cur&&cur.el===c.el)return;if(cur)cur.el.classList.remove('at');cur=c;c.el.classList.add('at');if(down)sing(c);if(down&&navigator.vibrate)try{navigator.vibrate(4)}catch(e){}
  var p=h.getBoundingClientRect();tag.hidden=false;tag.innerHTML='<b>'+G(c.n)+'</b>'+(label?'<span>'+E(label(c.n)||'')+'</span>':'')+(W?'<em>'+opening(W,c.n)+'</em>':'');
  var w=tag.offsetWidth,x=Math.max(6,Math.min(p.width-w-6,c.x-p.left-w/2));var z=+getComputedStyle(document.documentElement).getPropertyValue('--z')||1;tag.style.left=x/z+'px';tag.style.top=((c.top-p.top)/z-tag.offsetHeight-(down?14:4))+'px'}
 function hide(){if(cur)cur.el.classList.remove('at');cur=null;down=false;tag.hidden=true}
 h.addEventListener('pointerdown',function(e){var r=e.target.closest('.hs');if(!r)return;down=true;wake();show(at(e,r));try{r.setPointerCapture(e.pointerId)}catch(x){}});
 h.addEventListener('pointermove',function(e){var r=down&&cur?cur.row:e.target.closest('.hs');if(r&&(down||e.pointerType==='mouse'))show(at(e,r));else if(!r&&!down)hide()});
 h.addEventListener('pointerup',function(){wake();if(!cur||!down)return;var c=cur;c.el.classList.add('pl');down=false;setTimeout(function(){hide();go(c.n,c.el)},170)});
 h.addEventListener('pointercancel',hide);h.addEventListener('pointerleave',function(e){if(!down)hide()})
};
/* בחירה לפי אותיות: כל פרק כפתור */
function picker(N,go){
 var r=P.get().r;return BOOKS.map(function(b,i){var s='';for(var n=b[0];n<=b[1];n++)s+=ui.a(go?go(n):'psalms/ch/'+n,g(n),r.indexOf(n)>=0?'on':'','פרק '+g(n)+(name(N,n)?', '+name(N,n):'')+(r.indexOf(n)>=0?', נקרא':''));return '<h3 class="ps-bk">ספר '+BN[i]+'</h3><div class="ps-grid">'+s+'</div>'}).join('')
}
OR.act.pspick=function(){notes().then(function(N){OR.sheet('איזה פרק?',picker(N))})};

/* ---------- הלשונית ---------- */
var view=function(){var v=St.get('psview','day');return v==='week'?v:'day'},root=null;
function card(){
 var d=today(),v=view(),s=P.get(),p,k,to,extra='',done=false;
 if(v==='week'){p=weekly(d.weekday);k='היום, '+(d.weekday===6?'שבת':'יום '+DAY[d.weekday]);to='psalms/week';extra=ui.b('psday:week','יום אחר בשבוע')}
 else if(v==='book'){var n=P.next();p={list:[{n:n}],t:'פרק '+G(n)};k=s.r.length?'הפרק הבא שלך':OR.T('מתחילים מהתחלה','מתחילות מהתחלה');to='psalms/ch/'+n;extra=BOOKS.map(function(b,i){return ui.a('psalms/book/'+(i+1),'ספר '+BN[i])}).slice(0,3).join('')+ui.b('psbooks','עוד')}
 else{p=monthly(d);k='היום, '+G(d.day)+' בחודש';to='psalms/today';extra=ui.b('psday:month','יום אחר בחודש')}
 done=v!=='book'&&p.list.every(function(x){return s.r.indexOf(x.n)>=0});
 return '<section class="now ps-now"><div class="nl">'+ui.pi('harp',74)+'<div class="nt"><span class="k">'+E(k)+'</span><h2>'+E(p.t)+'</h2><p class="u">'+(done?'כבר קראת. יישר כוח':about(mins(words(p.list))))+'</p></div>'+ui.a(to,done?'לקרוא שוב':'לקריאה','btn'+(done?' lite':''))+'</div>'+(extra?'<div class="others">'+extra+'</div>':'')+'</section>'
}
function place(){
 var pl=St.get('place',{}),k=Object.keys(pl).filter(function(x){return /^psalms\//.test(x)}).sort(function(a,b){return pl[b].at-pl[a].at})[0];if(!k)return '';var x=pl[k],m=/^(?:\d+-)?(\d+)\.(\d+)$/.exec(x.l||'');
 return ui.row({to:x.p||k,icon:ui.pi('redribbon',46),t:'להמשיך מאיפה שעצרת',s:m?'פרק '+G(+m[1])+', פסוק '+G(+m[2]):x.t})
}
function harp(N){
 var s=P.get(),v=view(),d=today(),t={};(v==='week'?weekly(d.weekday):v==='day'?monthly(d):{list:[]}).list.forEach(function(x){t[x.n]=1});
 return OR.harp({label:'הנבל של תהילים. נקראו '+s.r.length+' מתוך 150 פרקים',state:function(n){return (s.r.indexOf(n)>=0?'on':'')+(t[n]?' td':'')}})
}
/* קוראים יחד: בראש המסך, עם ציור ושלושה צעדים, שיבינו בלי להסביר */
function together(gr){
 var step=function(i,pic,t){return '<li>'+ui.pi(pic,44)+'<b>'+i+'</b><span>'+t+'</span></li>'};
 return '<section class="ps-tog" aria-label="קוראים תהילים יחד">'+ui.a('together','<span class="ps-togpic">'+OR.art.pic(OR.isDark()?'harpnight':'harpblossom',{eager:1})+'</span><span class="ps-togt"><b>קוראים תהילים יחד</b><small>כל אחד פרק, ויחד ספר שלם</small></span>','ps-toghead')+
 '<ol class="ps-steps">'+step(1,'envelopes','שולחים קישור')+step(2,'harp','כל אחד מקבל פרק')+step(3,'lampbook','לוחצים ״קראתי״')+'</ol>'+
 (gr.length?ui.rows(gr.map(function(x){return ui.row({to:'group/'+x.code,icon:ui.pi('envelopes',46),t:x.heading,s:x.line})})):'')+
 ui.a('together',OR.i('chat',18)+'לפתוח קריאה ולשלוח','btn ps-togb')+'</section>'
}
function tab(N){
 var d=today(),s=P.get(),gr=OR.groups.mine().filter(function(x){return !x.complete&&x.type==='psalms'&&x.code!==OR.groups.ALL}).slice(0,2);
 var needs=N?topics(N):[],top=needs.slice(0,8),rest=needs.slice(8),cell=function(t){return ui.a('psalms/for/'+t.id,ui.pi(PIC[t.id]||'harp',44)+'<span><b>'+E(t.t)+'</b></span>')};
 return ui.head('תהילים',(d.weekday===6?'שבת':'יום '+DAY[d.weekday])+', '+G(d.day)+' ב'+d.month)+
 together(gr)+
 ui.sec('הקריאה שלי','<div class="ps-seg">'+ui.seg('psview',[['day','לפי החודש'],['week','לפי השבוע']],view())+'</div>')+card()+'<div class="in ps-up">'+place()+'</div>'+
 OR.arr.html('psalms',[['need','לפי הצורך',(needs.length?ui.sec('לפי הצורך','<div class="kin2 ps-need">'+top.map(cell).join('')+(rest.length?'<div class="ps-more" hidden>'+rest.map(cell).join('')+'</div>':'')+'</div>'+(rest.length?ui.b('psmore','עוד צרכים','more'):'')):'')],
  ['book','כל הספר',ui.sec('כל הספר',harp(N)+'<div class="ps-key">'+(view()==='book'?'':'<span><i class="td"></i>של היום</span>')+'<span><i class="on"></i>כבר נקרא</span>'+OR.harpSound()+'</div>'+(s.r.length||s.b?'<div class="ps-sum"><span>'+(s.r.length?'נקראו <b>'+s.r.length+'</b> מתוך 150':'')+(s.b?(s.r.length?' · ':'')+(s.b===1?'ספר אחד הושלם':s.b+' ספרים הושלמו'):'')+'</span>'+(s.r.length?ui.b('psreset','להתחיל מחדש','more'):'')+'</div>':''),{end:ui.b('pspick','בחירה לפי אות'+OR.i('next',14),'more'),sub:'כל מיתר הוא פרק: מיתר קצר, פרק קצר; מיתר ארוך, פרק ארוך.'})]])+OR.arr.link('psalms')
}
function redo(){if(root&&OR.cur().path==='psalms')notes().then(function(N){var y=scrollY;root.innerHTML=tab(N);play(N);scrollTo(0,y)})}
function play(N){OR.harpPlay(root,function(n){OR.go('psalms/ch/'+n)},function(n){return name(N,n)})}
OR.act.psview=function(v){St.set('psview',v);redo()};
OR.act.psmore=function(_v,e){var m=OR.$('.ps-more',root);m.hidden=false;e.remove()};
OR.act.psreset=function(){OR.sheet('להתחיל מחדש?','<p style="margin-bottom:16px">הפרקים שסימנת יחזרו להיות לא קראו. ספרים שלמים שהושלמו נשארים.</p><div class="ps-two">'+ui.b('psreset2','להתחיל מחדש','btn')+ui.b('sheet:x','להשאיר','btn lite')+'</div>')};
OR.act.psreset2=function(){var s=P.get();St.set('ps',{r:[],b:s.b,h:0});OR.closeSheet();redo()};
OR.act.psbooks=function(){OR.sheet('חמשת הספרים',ui.rows(BOOKS.map(function(b,i){return ui.row({to:'psalms/book/'+(i+1),t:'ספר '+BN[i],s:span(b[0],b[1]),end:about(mins(words(run(b[0],b[1]))))})})))};
OR.act.psday=function(k){
 if(k==='week')return OR.sheet('יום אחר בשבוע',ui.rows(DAY.map(function(x,i){return ui.row({to:'psalms/week/'+(i+1),t:i===6?x:'יום '+x,s:weekly(i).t})})));
 var s='';for(var i=1;i<=30;i++)s+=ui.a('psalms/today/'+i,g(i),i===today().day?'on':'',monthly({day:i,monthLength:30,iso:''}).t);OR.sheet('יום אחר בחודש','<div class="ps-grid">'+s+'</div>')
};

/* ---------- הטקסט ---------- */
/* קוראים את הקרי. הכתיב, וסימני הפרשיות, אינם נאמרים */
function clean(s){return String(s).replace(/\{[^}]*\}|\([^)]*\)|\u034f/g,'').replace(/[[\]]/g,'').replace(/\s+/g,' ').trim()}
/* o: from,to פסוקים · id קידומת למקום בדף · nohead */
OR.psalmHtml=function(n,o){
 o=o||{};var rows=OR.packNow('psalms')[n-1],a=o.from||1,b=o.to||rows.length,s='',v,id=(o.id!=null?o.id+'-':'')+n+'.';
 for(v=a;v<=b;v++){if(n===119&&(v-1)%8===0&&!o.nohead)s+='<h3 class="ps-l">'+ALEF.charAt((v-1)/8)+'</h3>';s+='<p class="l" data-l="'+id+v+'"><span class="vn">'+g(v)+'</span>'+OR.txt(clean(rows[v-1]),{teamim:true})+'</p>'}
 return '<div class="txt">'+s+'</div>'
};
/* כמה פעמים נקרא כל מזמור. בביקור אחד אותו מזמור לא נספר פעמיים כשגם לוחצים ״קראתי״ וגם ממשיכים הלאה */
var visit={};
function bump(n){if(!OR.rc)return 1;if(P.has(n)&&!OR.rc.n('ps/'+n))OR.rc.add('ps/'+n);visit[n]=1;return OR.rc.add('ps/'+n)}
function bumpAll(p){p.list.forEach(function(x){if(!x.to&&!visit[x.n])bump(x.n)})}
var badge=function(n){return OR.rc?OR.rc.badge('ps/'+n,cnt(n,P.has(n))):''};
var head=function(n,N,sub){return '<header class="ps-h"><span class="ps-n">'+g(n)+'</span><span><h2>'+E(name(N,n)||'פרק '+G(n))+'</h2>'+(sub?'<small>'+E(sub)+'</small>':'')+'</span>'+badge(n)+'</header>'};
/* מיתר הזהב: נגיעה, והוא נדלק */
var cnt=function(n,on){var c=OR.rc?OR.rc.n('ps/'+n):0;return Math.max(c,on?1:0)},lbl=function(on,c){return on?'נקרא'+(c>1?' · '+c:''):c>0?'קראתי שוב':'קראתי'};
var string=function(n){var on=P.has(n),c=cnt(n,on);return ui.b('psread:'+n,'<i></i><span>'+lbl(on,c)+'</span>','gs'+(on?' on':''),'קראתי את פרק '+g(n)+(c?'. '+OR.rc.times(c):''),' aria-pressed="'+on+'"')};
/* כל לחיצה סופרת: פעם, פעמיים, שלוש. טעות מבטלים מההודעה */
OR.act.psread=function(v,e){var n=+v,was=P.has(n),c=bump(n),whole=was?false:P.mark([n],false);
 e.classList.add('on');e.classList.remove('pl');void e.offsetWidth;e.classList.add('pl');e.setAttribute('aria-pressed',true);e.querySelector('span').textContent=lbl(true,c);
 OR.toast(c>1?'נרשם. '+OR.rc.times(c)+'.':'נרשם.',['ביטול','psundo:'+n]);if(whole)book()};
OR.act.psundo=function(v){var n=+v,c=OR.rc?OR.rc.undo('ps/'+n):0,e=OR.$('[data-do="psread:'+n+'"]');delete visit[n];if(c<1)P.mark([n],true);if(e){var on=P.has(n);e.classList.toggle('on',on);e.setAttribute('aria-pressed',on);e.querySelector('span').textContent=lbl(on,c)}};
/* ספר שלם */
function book(){var b=P.get().b;OR.sheet('ברוך ה׳','<div class="ps-done">'+OR.art.pic(OR.isDark()?'harpnight':'harpblossom')+'<h3>'+(b===1?'סיימת ספר תהילים שלם':'סיימת ספר תהילים, בפעם ה־'+b)+'</h3><p>'+E(OR.say({plain:'שכל התפילות יתקבלו לטובה.',short:'יישר כוח.',warm:'שה׳ ימלא כל משאלות הלב לטובה ולברכה.',hasid:'שנזכה לישועות גדולות ולבשורות טובות.'}))+'</p>'+ui.a('psalms','לספר הבא','btn')+'</div>')}

function page(o){visit={};
 return Promise.all([OR.pack('psalms'),notes()].concat(['people','links'].map(function(x){return OR.need(x).catch(function(){})}))).then(function(r){
  var N=r[1],x=typeof o==='function'?o(N):o;if(!x)return {t:'תהילים',tab:'psalms',html:ui.top('תהילים')+ui.empty('לא מצאנו את הפרק','יש 150 פרקים בספר.',ui.a('psalms','לכל התהילים','btn'))};
  return {t:x.t,tab:'psalms',kind:'text',html:ui.top(x.t,{sub:x.sub,back:OR.me().done?undefined:false,tools:(x.n?ui.b('pssend:'+x.n,OR.i('share',21),'ib','לשלוח את הפרק'):'')+OR.read.tools()})+OR.read.bar+x.html(N),
   after:function(rt,b){OR.read.attach(rt,Object.assign({key:'psalms/'+x.key,title:x.t,hours:x.hours},x.read||{}));if(x.after)x.after(rt,N,b)},leave:OR.read.detach}})
}
/* ---------- פרק אחד ----------
   בתוך נושא (לרפואה, לפרנסה) הפרק הבא הוא הבא ברשימה */
function chapter(n,topic){
 if(!(n>=1&&n<=150)||n%1)return page(function(){return null});
 return page(function(N){
  var T=topic&&N&&N.topic[topic],l=T?T.list.map(function(x){return x.n}):null,i=l?l.indexOf(n):-1,next=l?l[i+1]:n%150+1,x=N&&N.by[n],why=T&&i>=0?T.list[i]:null;
  var base=T?'psalms/for/'+topic+'/':'psalms/ch/';
  return {n:n,t:'תהילים '+G(n),sub:T?T.t:(x?x.theme+', ':'')+about(mins(WORDS[n-1])),key:'ch/'+n,hours:18,html:function(){
   return head(n,N,why?why.why:x?x.says:'')+OR.psalmHtml(n)+'<div class="ps-end">'+string(n)+'<div class="ps-two">'+(next?ui.b('psgo:'+n+','+base+next,'לפרק '+G(next)+OR.i('next',16),'btn'):ui.b('psgo:'+n+',psalms/for/'+topic,'חזרה לרשימה','btn'))+'</div>'+ui.b('pssend:'+n,OR.i('chat',18)+'לשלוח את הפרק בוואטסאפ','btn lite pssend')+'</div>'+
    /* מי שקיבל את הפרק ועוד אין לו את הסידור */
    (OR.me().done?'':'<a class="g-inv" href="#home">'+ui.pi('siddur',54)+'<span><b>רוצים את הסידור?</b><small>תפילות, תהילים וכל ספרי הקודש, לפי המנהג של הבית. חינם, בלי פרסומות.</small></span>'+OR.i('next',16,'go')+'</a>')+know(n,N)+'<div class="ps-th"></div>'},
   after:function(rt){OR.threadOf&&OR.threadOf('book/psalms/'+n,[],{n:9,skip:['psalms/ch/'+n]}).then(function(h){var t=OR.$('.ps-th',rt);if(t)t.innerHTML=h})}}})
}
OR.act.pssend=function(v){var n=+v;OR.share('תהילים, פרק '+G(n)+'\nפותחים, קוראים, ובסוף לוחצים ״קראתי״:\n'+((OR.config&&OR.config.site)||'https://sidur-or-yomi.github.io')+'/#psalms/ch/'+n+'\n\nהסידור היומי שלי')};
OR.act.psgo=function(v){var a=v.split(','),n=+a[0];if(!visit[n])bump(n);var whole=P.mark([n]),s=OR.$('.gs');if(s){s.classList.add('on','pl')}setTimeout(function(){if(whole){OR.go('psalms');setTimeout(book,300)}else OR.go(a[1])},s?380:0)};
/* מה יש בפרק: שאלה, פשט, רמז, דרש, סוד */
var RK={shela:0,pshat:1,remez:2,drash:3,sod:4};
function src(l){return (l||[]).map(function(s){return OR.refLink?OR.refLink(s):E(s[0])}).join(' · ')}
function know(n,N){
 var x=N&&N.by[n];if(!x)return '';var me=OR.me(),w=(x.when||[]).filter(function(q){return !q.r||q.r===me.rite}),t=N.in[n]||[];
 return ((x.deep||[]).length?ui.sec('להתבונן בפרק',x.deep.slice().sort(function(a,b){return RK[a.role]-RK[b.role]}).map(function(d){return '<details class="cus"><summary><b>'+E(d.t)+'</b><small>'+(OR.ROLE[d.role]||'')+'</small></summary><p>'+OR.names(E(d.b))+'</p><p class="srcl">'+src(d.src)+'</p></details>'}).join('')):'')+
 (w.length?ui.sec('מתי אומרים אותו',ui.rows(w.map(function(q){return '<div class="row"><span class="rt"><b>'+E(q.t)+'</b><small class="srcl">'+src(q.src.slice(0,2))+'</small></span></div>'}))):'')+
 (t.length?ui.sec('אומרים אותו גם','<div class="chips">'+t.map(function(q){return ui.chip({to:'psalms/for/'+q.id,t:q.t})}).join('')+'</div>'):'')
}
/* ---------- כמה פרקים ברצף ---------- */
function portion(p,t,sub,did,o){
 return page(function(N){return Object.assign({t:t,sub:sub,key:p.k,hours:p.hours,html:function(){
  return p.list.map(function(x,i){return '<section class="ps-ch">'+head(x.n,N,x.to?'פסוקים א׳–צ״ו':x.from?'פסוקים צ״ז–קע״ו':'')+OR.psalmHtml(x.n,{from:x.from,to:x.to,id:p.multi?i:null})+(x.from||x.to?'':string(x.n))+'</section>'}).join('')+
  '<div class="ps-end"><div class="ps-two">'+ui.b('psall:'+(did||''),'סיימתי','btn')+'</div></div>'},after:function(){cur=p}},o||{})})
}
var cur=null;
OR.act.psall=function(k){if(!cur)return;bumpAll(cur);var whole=markPortion(cur);if(k)OR.did.set(k);OR.toast(OR.say({plain:'יישר כוח. שיתקבל ברחמים.',short:'יישר כוח.',warm:'תזכו למצוות. שיתקבל ברחמים וברצון.',hasid:'א יישר כוח. שתעלה התפילה לרצון.'}));OR.go('psalms');if(whole)setTimeout(book,300)};
/* ---------- התיקון הכללי ----------
   עשרת המזמורים בדף אחד, ברצף, מההתחלה ועד הסוף. בלי כפתורים באמצע. השורה שלמעלה מדלגת למזמור */
function tikun(){return page(function(N){var T=N&&N.topic.tikun;if(!T)return null;var l=T.list,p={k:'for/tikun',list:l.map(function(x){return {n:x.n}})};
 return {t:'התיקון הכללי',sub:'עשרת המזמורים ברצף · '+about(mins(words(l))),key:'tikun',hours:16,html:function(){var c=OR.rc?OR.rc.n('tikun'):0;
  return '<nav class="tkn" aria-label="לדלג למזמור">'+l.map(function(x){return ui.b('tkgo:'+x.n,g(x.n),'','לתהילים '+g(x.n))}).join('')+'</nav>'+
  l.map(function(x){return '<section class="ps-ch tks" id="tk'+x.n+'"><h2 class="tkh"><span>תהילים '+G(x.n)+'</span>'+badge(x.n)+'</h2>'+OR.psalmHtml(x.n)+'</section>'}).join('')+
  '<div class="ps-end"><div class="ps-two">'+ui.b('tkdone','סיימתי','btn')+'</div>'+(c?'<p class="sub" style="text-align:center;margin-top:10px">'+OR.rc.times(c)+'</p>':'')+'</div>'+
  '<div class="in">'+ui.rows([ui.row({to:'together/tikun',icon:ui.pi('circle',46),t:'לחלק בין כולם',s:'שולחים הודעה, וכל אחד לוקח חלק'}),(OR.mine&&!(OR.mine.get()||{}).tikun)?ui.row({act:'tkdaily',icon:ui.pi('tool-accept',46),t:'לומר כל יום',s:'יופיע בעמוד הבית, בדרך של היום'}):''].filter(Boolean))+'</div><details class="fold in" style="margin-top:14px"><summary>על התיקון הכללי</summary><p style="padding:0 0 12px">'+E(T.b)+'</p></details><p class="srcl in">'+src(T.src)+'</p>'},after:function(){cur=p}}})}
OR.act.tkgo=function(n){var e=OR.$('#tk'+n);if(e)scrollTo({top:e.getBoundingClientRect().top+scrollY-64,behavior:'smooth'})};
OR.act.tkdone=function(){if(OR.rc)OR.rc.add('tikun');OR.act.psall('tikun')};
OR.act.tkdaily=function(){var m=Object.assign({},OR.mine.get()||{});m.tikun=1;St.set('mine',m);OR.toast('נשמר. מחכה לך כל יום בעמוד הבית');OR.render(true)};
/* ---------- לפי הצורך ---------- */
function topic(id){
 return notes().then(function(N){var T=N&&N.topic[id];if(!T)return {t:'תהילים',tab:'psalms',html:ui.top('תהילים')+ui.empty('הרשימה הזאת עוד לא כאן','',ui.a('psalms','לכל התהילים','btn'))};
  var r=P.get().r;return {t:T.t,tab:'psalms',html:ui.top(T.t,{sub:'תהילים'})+'<div class="ps-top">'+ui.pi(PIC[id]||'harp',84)+'<p>'+E(T.b)+'</p></div>'+
   (id==='neshama'?nameBox():'')+
   ui.sec('הפרקים',ui.rows(T.list.map(function(c){return ui.row({to:'psalms/for/'+id+'/'+c.n,icon:'<span class="ps-n'+(r.indexOf(c.n)>=0?' on':'')+'">'+g(c.n)+'</span>',t:name(N,c.n)||'פרק '+G(c.n),s:c.why,end:OR.dur(mins(WORDS[c.n-1]))})})))+
   ui.sec('ועוד אפשר',ui.rows([ui.row({to:'psalms/for/'+id+'/all',icon:ui.pi('siddur',46),t:'לקרוא את כולם ברצף',s:about(mins(words(T.list)))}),ui.row({to:id==='tikun'?'together/tikun':'together/psalms/'+id,icon:ui.pi('circle',50),t:'לחלק אותם בין כולם',s:'שולחים הודעה, וכל אחד לוקח חלק'})]))+
   (T.src?'<p class="srcl in" style="padding-top:14px">'+src(T.src)+'</p>':'')}})
}
/* לפי אותיות השם, בפרק קי״ט */
function nameBox(){return ui.sec('לפי אותיות השם','<form class="ps-form" data-name><input type="text" name="n" maxlength="40" autocomplete="off" aria-label="השם" placeholder="למשל אברהם בן שרה" value="'+E(St.get('psname',''))+'"><button class="btn" type="submit">לפתוח</button></form>',{sub:'בפרק קי״ט יש שמונה פסוקים לכל אות. אומרים את הפסוקים של אותיות השם, ואחריהם את אותיות נשמה.'})}
document.addEventListener('submit',function(e){var f=e.target.closest('form[data-name]');if(!f)return;e.preventDefault();var v=f.n.value.trim();if(!/[א-ת]/.test(v))return f.n.focus();St.set('psname',v);OR.go('psalms/name/'+v)});
function byName(nm){
 var all=[].map.call(nm,function(c){return FIN[c]||c}).filter(function(c){return ALEF.indexOf(c)>=0});if(!all.length)return topic('neshama');
 var seg=function(l,k){return l.map(function(c,i){var q=ALEF.indexOf(c)*8;return '<section class="ps-ch"><h3 class="ps-l">'+c+'</h3>'+OR.psalmHtml(119,{from:q+1,to:q+8,id:k+i,nohead:true})+'</section>'}).join('')};
 return page(function(){return {t:nm,sub:'תהילים קי״ט, לפי אותיות השם',key:'name/'+nm,hours:12,html:function(){return seg(all,'a')+'<h2 class="ps-mid">אותיות נשמה</h2>'+seg(['נ','ש','מ','ה'],'b')+'<div class="ps-end"><div class="ps-two">'+ui.a('psalms/for/neshama','סיימתי','btn')+'</div></div>'}}})
}
/* ---------- הכתובות ---------- */
OR.screen('psalms',function(a){
 var d=today(),k=a[0],n=+a[1],p;
 if(k==='ch')return chapter(n);if(/^\d+$/.test(k||''))return chapter(+k);if(k==='tikun'||k==='for'&&a[1]==='tikun'&&(!a[2]||a[2]==='all'))return tikun();
 if(k==='today'){if(n>=1&&n<=30&&!/-/.test(a[1])){p=monthly({day:n,monthLength:30,iso:'d'+n});return portion(p,'תהילים ליום '+G(n),p.t)}p=monthly(d);p.hours=20;return portion(p,'תהילים של היום',G(d.day)+' ב'+d.month+', '+p.t,'tehillim')}
 if(k==='week'){var i=n>=1&&n<=7?n-1:d.weekday;p=weekly(i);p.hours=48;return portion(p,'תהילים '+(i===6?'לשבת':'ליום '+DAY[i]),p.t,i===d.weekday?'tehillim':'')}
 if(k==='book'&&BOOKS[n-1]){p={k:'book/'+n,list:run(BOOKS[n-1][0],BOOKS[n-1][1])};return portion(p,'ספר '+BN[n-1],span(BOOKS[n-1][0],BOOKS[n-1][1]),'',{read:{resume:true}})}
 if(k==='for'&&a[2]==='all')return notes().then(function(N){var T=N&&N.topic[a[1]];return T?portion({k:'for/'+a[1],list:T.list.map(function(x){return {n:x.n}})},T.t,'תהילים'):topic(a[1])});
 if(k==='for')return a[2]?chapter(+a[2],a[1]):topic(a[1]);
 if(k==='name'&&a[1])return byName(a.slice(1).join('/'));
 return notes().then(function(N){return {t:'תהילים',tab:'psalms',trail:false,html:tab(N),after:function(r){root=r;play(N)},leave:function(){root=null}}})
});
})();
