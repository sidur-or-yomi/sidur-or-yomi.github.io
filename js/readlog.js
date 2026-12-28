/* קראתי: כמה פעמים נקרא כל דבר, לתמיד.
   בסוף כל דף קריאה יש "קראתי" ו"לא עכשיו". לחיצה על "קראתי" סופרת: פעם, פעמיים, שלוש.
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
  return '<div class="rdend" data-rc="'+E(key)+'" data-v="'+E(v)+'">'+
   '<p class="rdn"'+(n?'':' hidden')+'>'+OR.i('check',15)+'<span>'+E(OR.rc.times(n,v2))+'</span></p>'+
   '<div class="rda">'+ui.b('rcdone:'+key,OR.i('check',17)+'<span>'+E(n?v+' שוב':v)+'</span>','btn')+ui.b('rclater:'+key,'לא עכשיו','btn lite')+'</div></div>'}
};
subs.push(function(k,n){OR.rc.repaint(k,n)});
/* קראתי: סופר, מעדכן את הדף, ומאפשר ביטול */
function paint(key,just){var el=OR.$('.rdend[data-rc="'+(window.CSS&&CSS.escape?CSS.escape(key):key)+'"]');if(!el)return;var n=OR.rc.n(key),v=el.getAttribute('data-v')||'קראתי',v2=v==='למדתי'?'למדת':'קראת',p=OR.$('.rdn',el),b=OR.$('[data-do^="rcdone:"]',el);
 if(p){p.hidden=!n;var s=OR.$('span',p);if(s)s.textContent=OR.rc.times(n,v2)}
 if(b){var t=OR.$('span',b);if(t)t.textContent=just?'נרשם':n?v+' שוב':v;b.classList.toggle('lite',!!just);b.disabled=!!just}}
OR.act.rcdone=function(key){var n=OR.rc.add(key);paint(key,true);OR.toast('נרשם. '+OR.rc.times(n,(OR.$('.rdend')&&OR.$('.rdend').getAttribute('data-v'))==='למדתי'?'למדת':'קראת')+'.',['ביטול','rcundo:'+key])};
OR.act.rcundo=function(key){OR.rc.undo(key);paint(key,false)};
/* לא עכשיו: לא נספר, והדבר יחזור ביום אחר. סיפור שסומן אוטומטית כנקרא חוזר לתור */
OR.act.rclater=function(key){var m=/^story\/(.+)$/.exec(key);if(m){var r=Object.assign({},St.get('read',{}));if(r[m[1]]&&!OR.rc.n(key)){delete r[m[1]];St.set('read',r)}}
 if(OR.act.back)OR.act.back();else history.back()};
})();
