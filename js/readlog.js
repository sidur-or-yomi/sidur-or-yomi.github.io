/* קראתי: כמה פעמים נקרא כל דבר, לתמיד.
   בסוף כל דף קריאה יש "קראתי" ו"לשמור לאחר כך". "קראתי" סופר (פעם, פעמיים, שלוש) ועובר לדבר הבא.
   ברשימת הפרקים של ספר מופיע וי על מה שנקרא, ומספר הפעמים כשיש יותר מאחת.
   המפתח: book/<ספר>/<פרק>, story/<מזהה>, halacha/<מזהה>, q/<מזהה>, hs/<מזהה>, ps/<מזמור>.
   נשמר במכשיר (rc). מי שמאזין (OR.rc.on) יכול לסמן גם את הלימוד של היום. */
(function(){
'use strict';
var St=OR.store,ui=OR.ui,E=OR.esc,subs=[];
function all(){return St.get('rc',{})||{}}
function put(k,n){var o=Object.assign({},all());if(n>0)o[k]=n;else delete o[k];St.set('rc',o);return n>0?n:0}
OR.rc={
 n:function(k){return +all()[k]||0},
 add:function(k){var n=put(k,this.n(k)+1);subs.forEach(function(f){try{f(k,n,1)}catch(e){}});return n},
 undo:function(k){var n=put(k,this.n(k)-1);subs.forEach(function(f){try{f(k,n,-1)}catch(e){}});return n},
 on:function(f){subs.push(f)},
 /* כל הפרקים שנקראו בספר אחד: {פרק: מספר הפעמים} */
 book:function(id){var o=all(),p='book/'+id+'/',m={},k;for(k in o)if(k.indexOf(p)===0)m[k.slice(p.length)]=o[k];return m},
 /* "קראת פעמיים". verb: קראת או למדת */
 times:function(n,verb){verb=verb||'קראת';return n<1?'':n===1?verb+' פעם אחת':n===2?verb+' פעמיים':verb+' '+n+' פעמים'},
 /* המונה שבראש הפרק, בצד שמאל: נקרא פעם אחת, פעמיים, 10 פעמים. מתעדכן מיד בלחיצה */
 badge:function(key,n,verb){n=n==null?OR.rc.n(key):n;verb=verb||'נקרא';return '<span class="rcb" data-rcb="'+E(key)+'" data-v="'+E(verb)+'"'+(n?'':' hidden')+'>'+OR.rc.badgeIn(n,verb)+'</span>'},
 badgeIn:function(n,verb){return OR.i('check',14)+'<span>'+E(OR.rc.times(n,verb))+'</span>'},
 /* כל דף שאפשר לסמן בו ״קראתי״ מקבל את המונה בראשו: פרק, דף גמרא, משניות, הלכה, סיפור, לימוד */
 top:function(root){var e=OR.$('.rdend[data-rc],[data-do^="haldone:"]',root),b=OR.$('header.bar',root);if(!e||!b)return;var k=e.dataset.rc||'halacha/'+e.dataset.do.slice(8),w=document.createElement('div');w.className='in rcbar';w.innerHTML=OR.rc.badge(k,null,e.dataset.v==='למדתי'?'נלמד':'נקרא');w.hidden=!OR.rc.n(k);var x=b;while(x.nextElementSibling&&x.nextElementSibling.matches('.prog,.trail'))x=x.nextElementSibling;x.after(w)},
 repaint:function(key,n){[].forEach.call(document.querySelectorAll('[data-rcb]'),function(e){if(e.dataset.rcb!==key)return;e.hidden=!n;if(e.parentNode.classList.contains('rcbar'))e.parentNode.hidden=!n;e.innerHTML=OR.rc.badgeIn(n,e.dataset.v)})},
 /* הסימן ברשימה: וי, ומספר הפעמים כשיש יותר מאחת */
 mark:function(n){return n>0?'<s class="rck" aria-label="'+E(OR.rc.times(n))+'">'+OR.i('check',13)+(n>1?'<b>'+n+'</b>':'')+'</s>':''},
 /* סוף דף: קראתי, לא עכשיו, וכמה פעמים כבר. o.verb: 'למדתי' לגמרא ולמשנה. o.later: מה קורה ב"לא עכשיו" (ברירת מחדל: חזרה) */
 end:function(key,o){o=o||{};var n=OR.rc.n(key),v=o.verb||'קראתי',v2=v==='למדתי'?'למדת':'קראת';
  return '<div class="rdend" data-rc="'+E(key)+'" data-v="'+E(v)+'"'+(o.next?' data-next="'+E(o.next)+'"':'')+'>'+
   '<p class="rdn"'+(n?'':' hidden')+'>'+OR.i('check',15)+'<span>'+E(OR.rc.times(n,v2))+'</span></p>'+
   '<div class="rda">'+ui.b('rcdone:'+key,OR.i('check',17)+'<span>'+E(n?v+' שוב':v)+'</span>','btn')+OR.later.btn(key)+'</div></div>'}
};
subs.push(function(k,n){OR.rc.repaint(k,n)});
/* קראתי: סופר, מעדכן את הדף, ומאפשר ביטול */
function paint(key,just){var el=OR.$('.rdend[data-rc="'+(window.CSS&&CSS.escape?CSS.escape(key):key)+'"]');if(!el)return;var n=OR.rc.n(key),v=el.getAttribute('data-v')||'קראתי',v2=v==='למדתי'?'למדת':'קראת',p=OR.$('.rdn',el),b=OR.$('[data-do^="rcdone:"]',el);
 if(p){p.hidden=!n;var s=OR.$('span',p);if(s)s.textContent=OR.rc.times(n,v2)}
 if(b){var t=OR.$('span',b);if(t)t.textContent=just?'נרשם':n?v+' שוב':v;b.classList.toggle('lite',!!just);b.disabled=!!just}}
var prevOf=null;
OR.act.rcdone=function(key){var n=OR.rc.add(key),el=OR.$('.rdend[data-rc]'),v2=el&&el.getAttribute('data-v')==='למדתי'?'למדת':'קראת',nx=OR.$('.pn .nx'),to=el&&el.dataset.next||nx&&(nx.getAttribute('href')||'').replace(/^#/,''),from=OR.path();paint(key,true);
 OR.toast('נרשם. '+OR.rc.times(n,v2)+'.',['ביטול','rcundo:'+key]);prevOf=to?from:null;
 if(to)setTimeout(function(){if(OR.path()===from&&prevOf===from)OR.go(to,true)},650)};
OR.act.rcundo=function(key){OR.rc.undo(key);OR.$('#toast').className='';var p=prevOf;prevOf=null;if(p&&OR.path()!==p)OR.go(p,true);else paint(key,false)};
/* לשמור לאחר כך: נשאר במכשיר (later) ומחכה במסך היום עד שקוראים או מסירים. לא נספר כנקרא */
function lt(){var l=St.get('later',[]);return Array.isArray(l)?l.filter(function(x){return x&&typeof x.k==='string'&&x.t}):[]}
var pathOf=function(k){return k.replace(/^hs\//,'house-study/')},KINDS={story:'סיפור',book:'ספר',q:'שאלה',halacha:'הלכה',person:'דור דור',guide:'איך עושים','house-study':'לימוד',community:'קהילה',iyun:'עיון'},PIC={story:'lampscroll',book:'greenbook',person:'lampbook',community:'lampbook'};
OR.later={list:lt,has:function(k){k=pathOf(k);return lt().some(function(x){return x.k===k})},
 drop:function(k){k=pathOf(k);var l=lt(),m=l.filter(function(x){return x.k!==k});if(m.length!==l.length)St.set('later',m)},
 btn:function(k){var on=OR.later.has(k);return ui.b('rclater:'+k,'<span>'+(on?'שמור לאחר כך':'לשמור לאחר כך')+'</span>','btn lite rcl'+(on?' on':''),null,' aria-pressed="'+on+'"')},
 row:function(x){var h=x.k.split('/')[0];return '<div class="ltr">'+ui.row({to:x.k,icon:ui.pi(PIC[h]||'greenbook',44),t:x.t,s:[KINDS[h],x.s].filter(Boolean).join(' · ')})+ui.b('ltdrop:'+x.k,OR.i('close',16),'ib','להסיר מהשמורים')+'</div>'},
 home:function(){var l=lt();return l.length?ui.sec('שמרת לאחר כך','<div class="rows">'+l.slice(0,3).map(OR.later.row).join('')+'</div>',l.length>3?{more:['later','לכל '+l.length+' השמורים']}:{}):''},
 /* בסוף דפים שאין בהם ״קראתי״: אדם, מדריך, קהילה, עיון. בהלכה הכפתור יושב ליד ״קראתי״ */
 foot:function(root){var p=OR.path();if(OR.$('.rcl',root))return;var h=OR.$('.hal-act',root),d=document.createElement('div');if(/^halacha/.test(p)&&h){var b=OR.$('[data-do^="haldone:"]',h);if(b){d.innerHTML=OR.later.btn('halacha/'+b.dataset.do.slice(8));b.after(d.firstChild)}return}
  if(!/^(person|guide|community|iyun)\/[^\/]+$/.test(p)||!OR.$('header.bar',root))return;d.className='rdend';d.innerHTML='<div class="rda">'+OR.later.btn(p)+'</div>';root.appendChild(d)}};
OR.act.rclater=function(key,el){var k=pathOf(key),c=OR.cur(),l=lt(),on=OR.later.has(k),m=/^story\/(.+)$/.exec(key);
 if(on)OR.later.drop(k);else{var h=OR.$('article h1,.mo-st h2,.hal h2'),sub=OR.$('header.bar h1 small'),t=k.indexOf('book/')===0||!c.t||!h?c.t:h.textContent;l.unshift({k:k,t:String(t||'').trim().slice(0,90),s:sub&&!/^(book|halacha)/.test(k)?sub.textContent.trim().slice(0,50):'',at:Date.now()});St.set('later',l.slice(0,60));
  if(m&&!OR.rc.n(key)){var r=Object.assign({},St.get('read',{}));delete r[m[1]];St.set('read',r)}}
 if(el){var d=document.createElement('div');d.innerHTML=OR.later.btn(key);el.replaceWith(d.firstChild)}
 OR.toast(on?'הוסר מהשמורים':'נשמר. מחכה לך במסך היום',on?null:['למסך היום','go:home'])};
OR.act.ltdrop=function(k){OR.later.drop(k);if(OR.path()==='home'&&OR.tick)OR.tick();else OR.render(true);OR.toast('הוסר מהשמורים')};
OR.screen('later',function(){var l=lt();return {t:'שמרתי לאחר כך',tab:'extras',html:ui.top('שמרתי לאחר כך',{sub:'נשמר במכשיר הזה'})+(l.length?'<div class="sec"><div class="rows">'+l.map(OR.later.row).join('')+'</div></div>':ui.empty('עוד לא שמרת כלום','בסוף כל סיפור, פרק והלכה יש כפתור ״לשמור לאחר כך״.',ui.a('stories/by','לסיפורי צדיקים','btn')))}});
subs.push(function(k,n,dir){if(dir>0)OR.later.drop(k)});
})();
