/* כל יום משהו חדש: הלכה אחת, שאלה אחת, סיפור לפני השינה, ומקום לרגעים קשים. מה שכבר נקרא לא חוזר עד שנגמר הכול */
(function(){
'use strict';
var ui=OR.ui,A=OR.art,E=OR.esc,St=OR.store;
/* ערבוב שבאמת מתחלף מיום ליום: הזרע נכנס לכל מזהה, ולא רק מזיז את כולם יחד */
OR.shuffle=function(id,seed){var x=Math.imul(A.hash(id)^Math.imul(A.hash('d'+seed),2654435761),1597334677);x^=x>>>15;x=Math.imul(x,2246822519);return (x^x>>>13)>>>0};
OR.fresh={
 seen:function(k){return St.get('seen.'+k,{})},
 mark:function(k,id){var s=Object.assign({},OR.fresh.seen(k));if(s[id])return;s[id]=1;St.set('seen.'+k,s)},
 /* הראשון שעוד לא נקרא, בסדר שמתחלף כל יום. כשהכול נקרא מתחילים מחדש */
 pick:function(k,list,n,seed){var s=OR.fresh.seen(k),l=list.filter(function(x){return !s[x.id]});if(!l.length&&list.length){St.set('seen.'+k,{});l=list}
  return l.map(function(x){return [OR.shuffle(x.id,seed),x]}).sort(function(a,b){return a[0]-b[0]}).slice(0,n||1).map(function(x){return x[1]})}
};
function mine(x){var me=OR.me(),f=OR.family(me.father);return (!x.who||x.who==='all'||x.who===me.g)&&(!x.c||x.c==='all'||[].concat(x.c).some(function(c){return f[c]||c===me.rite}))}
OR.halHint=function(h){var x=h.b[0].trim();return x.length>88?x.slice(0,88).replace(/\s+\S*$/,'')+'…':x};
OR.prep.halacha=function(a){var o={list:[],byId:{}};a.forEach(function(h){if(h.guide){var g=OR.sets.guides.byId[h.guide],x=g&&(h.step!=null?g.steps[h.step]:g.custom[h.custom]);if(!x||!x.b)return;h=Object.assign({},h,{t:(function(){var gt=g.t.split(':')[0].trim(),st=String(h.t||'').trim();return !st||st===g.t||st.indexOf(gt)===0?g.t:gt+': '+st})(),b:[x.b],src:x.src||g.src||[],more:['למדריך המלא · '+g.t,'guide/'+g.id],say:x.say||'',sayf:x.sayf||''})}if(!h.b||!h.b.join('').trim())return;o.list.push(h);o.byId[h.id]=h});o.pool=function(iso){var d=OR.engine.day(iso);return o.list.filter(function(x){return mine(x)&&(!x.cal||x.cal.some(function(v){return (d.monthNum===13?12:d.monthNum)===v[0]&&d.day>=v[1]&&d.day<=v[2]}))})};o.today=function(iso){return OR.fresh.pick('hal',o.pool(iso),1,iso)[0]};return o};
OR.prep.bedtime=function(a){var o={list:a,byId:{}};a.forEach(function(x){o.byId[x.id]=x});return o};
OR.prep.chizuk=function(a){var o={list:a,byId:{}};a.forEach(function(x){o.byId[x.id]=x});return o};
/* שורות למסך היום */
OR.dailyBox=function(n,d){
 var H=OR.sets.halacha,S=OR.sets.stories,Q=OR.sets.qa,rows=[],eve=n.min>=17*60+30||n.min<4*60,h=H&&H.today(d.iso),kids=S&&OR.fresh.pick('bed',S.list.filter(function(s){return s.kids&&(!OR.sets.bedtime||OR.sets.bedtime.byId[s.id])}).map(function(s){return {id:s.id,s:s}}).filter(function(x){return !OR.store.get('read',{})[x.id]}),1,d.iso)[0];
 if(eve&&kids)rows.push(ui.row({to:'story/'+kids.id+'/bed',icon:ui.pi('bed',46),over:'סיפור לפני השינה',t:kids.s.t,s:(kids.s.mins||1)+' דק׳ · '+(OR.me().kids?'לקרוא לילדים':'סיפור קצר לסוף היום')}));
 if(h)rows.push(ui.row({to:'halacha/'+h.id,icon:ui.pi('greenbook',46),over:'הלכה ליום הזה'+(h.topic?' · '+h.topic:''),t:h.t,s:OR.halHint(h),kind:'הלכה'}));
 var hs=OR.studyToday?OR.studyToday(d):'';if(hs)rows.push(hs);
 if(Q){var q=OR.fresh.pick('qa',Q.list.filter(mine),1,d.iso)[0];if(q)rows.push(ui.row({to:'q/'+q.id,icon:ui.pi('search',46),over:'שאלה אחת',t:q.q,s:q.topic}))}
 if(!eve&&kids&&OR.me().kids)rows.push(ui.row({to:'stories/kids',icon:ui.pi('bed',46),over:'לילדים',t:'סיפורים לפני השינה',s:'קצרים, עם שאלה לסוף'}));
 /* שלושה דברים חדשים ליום, לא יותר. ״כשקשה לי״ עבר לסוף מסך היום */
 var th=OR.dailyThread&&OR.dailyThread(d);if(th)rows.splice(2,0,ui.row({to:th.to,icon:ui.pi('scroll',46),over:'זה לא נגמר כאן',t:th.t,s:th.s}));
 rows=rows.slice(0,3);
 var kinds=rows.map(function(r){var m=/class="ov"[^>]*>([^<·]+)/.exec(r);m=m?m[1].trim():'';return /הלכה/.test(m)?'הלכה':/שאלה/.test(m)?'שאלה':/סיפור|לילדים/.test(m)?'סיפור':'לימוד'}).filter(function(x,i,a){return a.indexOf(x)===i}),ttl=kinds.length>1?kinds.slice(0,-1).join(', ')+' ו'+kinds[kinds.length-1]+' להיום':'קצר, להיום';
 return rows.length?ui.sec(ttl,ui.rows(rows),{sub:'דקה לכל אחד.',more:['learn','הלימוד של היום']}):''
};
OR.screen('halacha',function(a){return Promise.all([OR.need('halacha'),OR.need('people').catch(function(){}),OR.need('communities')]).then(function(r){
 var H=r[0],h=H.byId[a[0]]||H.today(OR.clock().focusIso);if(!h)return {t:'',html:ui.top('')+ui.empty('אין הלכה','')};
 var seen=OR.fresh.seen('hal'),pool=H.pool(OR.clock().focusIso).filter(x=>x.id!==h.id&&!seen[x.id]),same=pool.filter(x=>x.topic===h.topic),nx=OR.fresh.pick('hal',same.length?same:pool,1,h.id)[0],s=(h.src||[]).filter(function(x){return /^book\//.test(x[1])});
 /* דף קצר נגמר קצר: ״קראתי״, ״עוד אחת קצרה״, ושורה אחת למי שרוצה להעמיק. בלי רשימת שורות גדולות מתחת */
 var done=halDone().indexOf(h.id)>=0,deep=[s[0]&&ui.a(s[0][1],E(s[0][0])),h.more&&h.more[1]&&ui.a(h.more[1],E(h.more[0].replace(/^למדריך המלא · /,'המדריך המלא: ')))].filter(Boolean);
 return {t:h.t,tab:'home',kind:'text',html:ui.top('הלכה ליום הזה',{sub:h.topic,tools:OR.read.size()})+OR.trail.html()+'<article class="prose st" style="font-size:calc(var(--fs)*.79)"><h1>'+E(h.t)+'</h1>'+ui.paras(h.b,{e:OR.erasOf(h.src)})+(h.say?'<p class="txt">'+OR.txt(OR.me().g==='f'&&h.sayf?h.sayf:h.say)+'</p>':'')+'</article>'+(h.ask?'<div class="homeb"><small>לחשוב על זה</small><p>'+E(h.ask)+'</p></div>':'')+
  '<div class="hal-act">'+ui.b('haldone:'+h.id,OR.i('check',17)+'<span>'+(done?'נרשם':'קראתי')+'</span>','btn'+(done?' lite':''),'קראתי את ההלכה')+(nx?ui.a('halacha/'+nx.id,'עוד אחת קצרה'+OR.i('next',15),'btn lite','עוד הלכה קצרה: '+nx.t):'')+'</div>'+
  (OR.toolRow?OR.toolRow(h.t+' '+h.topic+' '+h.b.join(' ')):'')+
  (deep.length?'<p class="hal-more">להעמיק: '+deep.join(' · ')+'</p>':'')+
  '<p class="hal-note">ללימוד. למעשה, ובמקום שהמנהג שונה, שואלים רב.</p>',
  after:function(){OR.fresh.mark('hal',h.id)}}})});
/* קראתי: נרשם בלימוד של היום (הלכה יומית), והכפתור אומר זאת. הדף נשאר במקומו */
function halDone(){var x=OR.store.get('hal.day',null);return x&&x.iso===OR.did.iso()&&Array.isArray(x.ids)?x.ids:[]}
OR.act.haldone=function(_v,el){var ids=halDone().slice(),i=ids.indexOf(_v),was=i>=0;if(was)ids.splice(i,1);else ids.push(_v);OR.store.set('hal.day',{iso:OR.did.iso(),ids:ids});OR.did.set('learn.halacha',ids.length?1:false);try{if(_v&&OR.rc){if(was)OR.rc.undo('halacha/'+_v);else OR.rc.add('halacha/'+_v)}}catch(e){}try{if(OR.learnSync)OR.learnSync(!ids.length)}catch(e){}if(el){el.classList.toggle('lite',!was);var sp=el.querySelector('span');if(sp)sp.textContent=was?'קראתי':'נרשם'}OR.toast(was?'הסימון בוטל':OR.say({plain:'יישר כוח',short:'יישר כוח',warm:'יישר כוח, תזכו למצוות',hasid:'יישר כוח, בשמחה'}))};
/* ---------- כשקשה לי ---------- */
var HELP='<div class="help"><b>לא נשארים עם זה לבד</b><p>כשקשה מדי לשאת, מדברים עם אדם: בן משפחה, רב, רופא. ער״ן, עזרה ראשונה נפשית, עונים בכל שעה בטלפון 1201.</p></div>';
/* לשון נקבה לכותרות הקצרות */
function FEM(t){return OR.me().g==='f'?t.replace('אני דואג','אני דואגת').replace('אני מרגיש ','אני מרגישה '):t}
var BASE=[['דאגה','אני דואג',[23,121,27],/ביטחון|פרנסה|השגחה/],['עצב','עצוב לי',[13,42,130],/תקווה|נחמה|חיזוק|כשקשה/],['לבד','אני מרגיש לבד',[25,142,139],/חסד|חברות|קהילה/],['חולה','מישהו חולה',[20,6,30],/רפואה|תפילה|ביקור חולים/],['נפילה','נפלתי, ואני רוצה לקום',[51,32,103],/תשובה|סליחה|התחלה/]];
OR.screen('hard',function(a){return Promise.all([OR.need('chizuk').catch(function(){return null}),OR.need('stories').catch(function(){}),OR.need('communities')]).then(function(r){
 var C=r[0],S=r[1],me=OR.me(),d=OR.engine.day(OR.clock().focusIso);
 if(!a[0])return {t:'כשקשה לי',tab:'home',html:ui.top('כשקשה לי')+'<div class="ph" style="height:150px">'+A.pic('nightwindow',{eager:1})+'</div>'+ui.band()+'<div class="prose" style="padding-top:16px"><p>לפעמים הלב כבד. לא צריך להסביר ולא צריך להיות חזק עכשיו. אפשר לבחור מה הכי קרוב למה שעובר עליך.</p></div><div class="sec">'+ui.rows((C?C.list.filter(function(x){return !x.who||x.who==='all'||x.who===me.g}).map(function(x){return ui.row({to:'hard/'+x.id,t:me.g==='f'&&x.tf||x.t})}):BASE.map(function(x){return ui.row({to:'hard/'+x[0],t:FEM(x[1])})})))+'</div>'+HELP};
 var x=C&&C.byId[a[0]],b=!x&&BASE.filter(function(y){return y[0]===a[0]})[0];if(!x&&!b)return {t:'',html:ui.top('')+ui.empty('לא נמצא','',ui.a('hard','חזרה','btn'))};
 var ps=x?x.psalms||[]:b[2],st=S?(x&&x.stories?x.stories.map(function(i){return S.byId[i]}).filter(Boolean):S.list.filter(function(s){return (s.tags||[]).some(function(t){return b&&b[3].test(t)})})):[],seen=OR.store.get('read',{});st=st.filter(function(s){return !seen[s.id]}).concat(st.filter(function(s){return seen[s.id]})).slice(0,3);
 return {t:x?(me.g==='f'&&x.tf||x.t):FEM(b[1]),tab:'home',kind:'text',html:ui.top('כשקשה לי',{tools:OR.read.size()})+'<article class="prose st" style="font-size:calc(var(--fs)*.79)"><h1>'+E(x?(me.g==='f'&&x.tf||x.t):FEM(b[1]))+'</h1>'+(x?ui.paras(x.open,{}):'<p>מה שמרגישים עכשיו אמיתי, ומותר להרגיש אותו. לא חייבים לפתור הכול היום.</p>')+'</article>'+
  (x&&x.say?'<blockquote class="say2" style="margin:14px var(--gut) 0"><p>'+E(x.say.t)+'</p><footer>'+OR.refLink(x.say.src)+'</footer></blockquote>':'')+(x&&x.step?'<div class="homeb"><small>צעד אחד קטן, עכשיו</small><p>'+E(x.step)+'</p></div>':'')+
  (ps.length?ui.sec('פרק תהילים','<div class="chips">'+ps.map(function(n){return ui.chip({to:'psalms/'+n,t:'פרק '+OR.gem(n)})}).join('')+'</div>'):'')+
  (x&&x.pray?ui.sec('תפילה קצרה','<div class="prose" style="padding:0">'+[].concat(me.g==='f'&&x.prayf||x.pray).map(function(l){return '<p>'+E(l)+'</p>'}).join('')+'</div>'):'')+
  (st.length?ui.sec('סיפור אחד',OR.tale(st[0],{cls:'big'}),st.length>1?{more:['stories','עוד סיפורים']}:{}):'')+(!x||x.help?HELP:'')+'<div class="sec">'+ui.a('petitions','תפילות אישיות','btn lite sm')+'</div>'}})});
})();
