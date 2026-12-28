/* כל שם בתנ״ך ובתלמוד: כמה פעמים נזכר, איפה, ומי המשפחה. שם בלי ביוגרפיה מקבל דף מהפסוקים עצמם.
   זיהוי השמות בתנ״ך: STEPBible.org, Tyndale House Cambridge, CC BY 4.0. */
(function(){
'use strict';
var ui=OR.ui,A=OR.art,E=OR.esc,BK=['','בראשית','שמות','ויקרא','במדבר','דברים','יהושע','שופטים','שמואל א׳','שמואל ב׳','מלכים א׳','מלכים ב׳','ישעיהו','ירמיהו','יחזקאל','הושע','יואל','עמוס','עובדיה','יונה','מיכה','נחום','חבקוק','צפניה','חגי','זכריה','מלאכי','תהילים','משלי','איוב','שיר השירים','רות','איכה','קהלת','אסתר','דניאל','עזרא','נחמיה','דברי הימים א׳','דברי הימים ב׳'];
var BV=['','ברכות','שבת','עירובין','פסחים','ראש השנה','יומא','סוכה','ביצה','תענית','מגילה','מועד קטן','חגיגה','יבמות','כתובות','נדרים','נזיר','סוטה','גיטין','קידושין','בבא קמא','בבא מציעא','בבא בתרא','סנהדרין','מכות','שבועות','עבודה זרה','הוריות','זבחים','מנחות','חולין','בכורות','ערכין','תמורה','כריתות','מעילה','תמיד','נדה'];
OR.TNK=BK;
OR.prep.names=function(o){
 var raw=atob(o.z),u=new Uint8Array(raw.length),i;for(i=0;i<u.length;i++)u[i]=raw.charCodeAt(i);
 var rows=JSON.parse(new TextDecoder().decode(fflate.gunzipSync(u))),N={list:[],by:{},ref:{},sages:o.sages,step:{}},pub=function(id){return o.map[id]||id};
 /* מלכים א׳ ז׳, כ״א: בועז הוא שם העמוד במקדש, לא האיש */
 rows.forEach(function(r){r[4]=r[4].filter(function(h){return !(r[1]==='בעז'&&h[0]===10)})});
 rows.forEach(function(r){var x={id:pub(r[0]),n:r[1],aka:r[2],g:r[3],at:r[4],par:[],kid:[],sp:[]};N.list.push(x);N.by[x.id]=x;if(x.id!==r[0]){N.step[r[0]]=x.id;N.by[r[0]]=x}
  r[4].forEach(function(h){var k=h[0]+'/'+h[1]+'/'+h[2];(N.ref[k]=N.ref[k]||[]).push([x.id,h[3],h[4]])})});
 rows.forEach(function(r,i){var me=N.list[i];r[5].forEach(function(p){var q=N.list[p[0]];me.par.push([q.id,p.slice(1)]);q.kid.push([me.id,p.slice(1)])});r[6].forEach(function(p){var q=N.list[p[0]];me.sp.push([q.id,p.slice(1)]);q.sp.push([me.id,p.slice(1)])})});
 for(var k in N.ref)N.ref[k].sort(function(a,b){return a[1]-b[1]});
 N.count=function(id){var x=N.by[id];if(x)return x.at.length;var s=N.sages[id];return s?s.reduce(function(a,r){return a+r[1]},0):0};
 N.page=page;N.sheet=function(id){OR.go('mentions/'+id)};
 N.find=function(q,n){var k=OR.norm(q),out=[];if(k.length<2)return out;N.list.forEach(function(x){if(!x._k)x._k=[x.n].concat(x.aka).map(OR.norm);var s=0;x._k.forEach(function(y){var v=y===k?50:y.indexOf(k)===0?20:0;if(v>s)s=v});if(s)out.push([s+Math.min(20,x.at.length/4),x])});return out.sort(function(a,b){return b[0]-a[0]}).slice(0,n||8).map(function(x){return x[1]})};
 return N};
var path=OR.versePath=function(h){return 'book/'+(h[0]===27?'psalms':'t'+h[0])+'/'+h[1]+'/'+h[2]};
var cite=function(h){return BK[h[0]]+' '+OR.gem(h[1])+', '+OR.gem(h[2])};
/* שמות בתוך פסוק: [[מזהה, מאות, עד אות], ...] על הטקסט המקורי */
OR.namesAt=function(book,c,v){var N=OR.sets.names;if(!N)return [];return N.ref[(book==='psalms'?27:+String(book).slice(1))+'/'+c+'/'+v]||[]};
OR.nameTo=function(id){var N=OR.sets.names,x=N&&N.by[id],P=OR.sets.people;return P&&P.byId[id]?'person/'+id:x?'person/'+x.id:''};
function nm(id){var P=OR.sets.people,p=P&&P.byId[id],x=OR.sets.names.by[id];return p?p.s||p.n:x?x.n:''}
function stand(x){var P=OR.sets.people,p=P&&P.byId[x.id];return p||{id:x.id,n:x.n,s:x.n,g:x.g,era:eraOf(x.at[0])}}
function eraOf(h){var b=h[0],c=h[1];return b===1?(c<11?'adam':'avot'):b<=6?'egypt':b===7||b===31?'judges':b===8||b===9||b===10||b===11||b===38||b===39?'kings':b>=34&&b<=37?'return':b>=12&&b<=26?'prophets':'kings'}
OR.nameSeal=function(id,s){var x=OR.sets.names.by[id];return OR.seal(x?stand(x):{n:nm(id),era:'kings'},{size:s||46})};
/* כל בני המשפחה הידועים מהפסוקים, בלי כפילות עם מה שכבר כתוב. קודם מי שנזכר יותר */
OR.kinOf=function(id,have){var N=OR.sets.names,x=N&&N.by[id],seen={},out=[];if(!x)return out;seen[x.id]=1;(have||[]).forEach(function(r){if(r[1])seen[r[1]]=1;seen['n'+OR.norm(r[2]||nm(r[1]))]=1});
 var f=x.g==='f',top=function(l){return l.map(function(r){return N.by[r[0]]}).filter(Boolean).sort(function(a,b){return b.at.length-a.at.length})};
 function add(l,m,w){l.forEach(function(y){if(seen[y.id]||seen['n'+OR.norm(y.n)]&&y.at.length<20)return;seen[y.id]=1;out.push([y.g==='f'?w:m,y.id,y.n])})}
 var par=top(x.par);add(par,f?'אביה':'אביו',f?'אמה':'אמו');add(top(x.sp),'בעלה','אשתו');add(top(x.kid),f?'בנה':'בנו',f?'בתה':'בתו');
 var sib=[];par.forEach(function(p){sib=sib.concat(p.kid)});add(top(sib).filter(function(y,i,a){return a.indexOf(y)===i}),f?'אחיה':'אחיו',f?'אחותה':'אחותו');
 par.forEach(function(p){add(top(p.par),f?'סבה':'סבו',f?'סבתה':'סבתו')});return out};
/* המשפחה לפי קבוצות: הורים, בני זוג, ילדים, אחים, ועוד. הכול גלוי, בלי גלילה הצידה */
var KG=[['הורים',/^(אבי|אמ|הור)/],['נישואין',/^(אשת|בעל|נש)/],['ילדים',/^(בנו|בנה|בתו|בתה|בנ|בת)(?! אח)/],['אחים',/^(אח)(?!יינ)/],['סבים ונכדים',/^(סב|נכד|נין|נינ)/],['עוד קרובים',/./]];
OR.family2=function(l){var g=KG.map(function(){return []});l.forEach(function(r){var w=r[0].replace(/^בן אח|^בת אח/,'אחיין');for(var i=0;i<KG.length;i++)if(KG[i][1].test(w)){if(i===3&&/^אחיינ|^אחיין/.test(w))i=5;g[i].push(r);break}});
 return g.map(function(x,i){if(!x.length)return '';var a=x.slice(0,9),b=x.slice(9);return '<div class="fam"><h3>'+KG[i][0]+(x.length>4?' <small>'+x.length+'</small>':'')+'</h3>'+kin(a)+(b.length?'<details class="fold"><summary>עוד '+b.length+'</summary>'+kin(b)+'</details>':'')+'</div>'}).join('')};
function kin(l){var P=OR.sets.people;return '<div class="kin2">'+l.map(function(r){var q=P&&P.byId[r[1]],x=!q&&OR.sets.names&&OR.sets.names.by[r[1]],t=q?q.s||q.n:x?r[2]||x.n:r[2]||'';if(!t)return '';var in_=(q?OR.seal(q,{size:42}):x?OR.nameSeal(r[1],42):OR.seal({n:t,era:r[3]||'recent'},{size:42}))+'<span><b>'+E(t)+'</b><small>'+E(r[0])+'</small></span>';return q||x?ui.a('person/'+r[1],in_):'<span class="k0">'+in_+'</span>'}).join('')+'</div>'}OR.kinGrid=kin;
function verses(l){var bk={};l.forEach(function(h){bk[h[0]===27?'psalms':'t'+h[0]]=1});return Promise.all(Object.keys(bk).map(function(b){return OR.pack(b).catch(function(){return null})})).then(function(){return l.map(function(h){var p=OR.packNow(h[0]===27?'psalms':'t'+h[0]),t=p&&p[h[1]-1]&&p[h[1]-1][h[2]-1]||'';return verse(h,t)}).join('')})}
function verse(h,t){var s=OR.bare(t.slice(0,h[3])),m=OR.bare(t.slice(h[3],h[4])),e=OR.bare(t.slice(h[4])),f=function(x){return E(x.replace(/[־׀]/g,' ').replace(/[׃]/g,'').replace(/יהוה/g,'ה׳').replace(/\s+/g,' '))};
 if(s.length>74)s='…'+s.slice(s.indexOf(' ',s.length-70));if(e.length>96)e=e.slice(0,e.lastIndexOf(' ',92))+'…';
 return ui.a(path(h),'<small>'+E(cite(h))+'</small><p>'+f(s)+'<mark>'+f(m)+'</mark>'+f(e)+'</p>','vs')}
function page(id){var N=OR.sets.names,x=N.by[id];if(!x)throw Error('השם הזה עוד לא כאן');if(x.id!==id&&OR.sets.people.byId[x.id]){OR.go('person/'+x.id,true);return {t:'',html:ui.wait(),trail:false}}
 var k=OR.kinOf(x.id,[]),f=x.g==='f',n=x.at.length,dad=k.filter(function(r){return /^אבי[וה]$/.test(r[0])})[0],kids=k.filter(function(r){return /^(בנו|בנה|בתו|בתה)$/.test(r[0])}),books={},era=eraOf(x.at[0]);x.at.forEach(function(h){books[h[0]]=(books[h[0]]||0)+1});
 var who=x.n+(dad?(f?' בת ':' בן ')+nm(dad[1]):'')+'. '+(kids.length?(f?'אמא של ':'אבא של ')+kids.slice(0,3).map(function(r){return nm(r[1])}).join(', ').replace(/, ([^,]*)$/,' ו$1')+(kids.length>3?' ועוד '+(kids.length-3):'')+'. ':'')+(f?'נזכרת':'נזכר')+' '+(n===1?'פעם אחת':n===2?'פעמיים':n+' פעמים')+' בתנ״ך, '+Object.keys(books).slice(0,4).map(function(b){return 'ב'+(b==27?'תהילים':'ספר '+BK[b])}).join(' ו')+'.';
 return verses(x.at.slice(0,4)).then(function(v){return {t:x.n,tab:'people',kind:'text',html:ui.top(x.n)+OR.trail.html()+'<div class="ph">'+A.pic(A.scene({adam:'field',avot:'desert',egypt:'desert',judges:'wheat',kings:'jerusalem',prophets:'mountain',return:'river'}[era],x.id),{eager:1})+'</div>'+ui.band()+'<div class="pn"><div class="ps">'+OR.nameSeal(x.id,124)+'</div><h1>'+E(x.n)+'</h1><p>'+E(A.ERA_NAMES[era])+'</p></div><div class="prose"><p>'+E(who)+'</p></div>'+(k.length?ui.sec('המשפחה',OR.family2(k)):'')+ui.sec(n>4?'האזכורים הראשונים':'בפסוקים',v,{more:n>4?['mentions/'+x.id,'כל '+n]:null})+'<p class="sub in" style="margin-top:14px">הדף נבנה מהפסוקים עצמם. זיהוי השמות: STEPBible.org, CC BY 4.0.</p>'}})}
/* כל האזכורים */
function decode(l){var out=[],bytes=atob(l[2]),pos=0,x=0,mul=1,j,v;for(j=0;j<bytes.length;j++){v=bytes.charCodeAt(j);x+=(v&127)*mul;if(v>127){mul*=128;continue}pos+=x;x=0;mul=1;var c=(pos>>10)-1,i=pos%1024-1,z=out[out.length-1];if(z&&z[0]===c&&z[1]===i)z[2]++;else out.push([c,i,1])}return out}
OR.daf=function(c){return OR.gem(Math.floor(c/2)+2)+(c%2?' ע״ב':' ע״א')};
OR.screen('mentions',function(a){return Promise.all([OR.need('names'),OR.need('people')]).then(function(r){var N=r[0],p=r[1].byId[a[0]],x=N.by[a[0]],s=N.sages[a[0]],t=nm(a[0]),g={},ks;
 if(!x&&!s)return {t:'',html:ui.top('')+ui.empty('אין אזכורים','')};
 if(x)x.at.forEach(function(h){(g[h[0]]=g[h[0]]||[]).push(h)});
 var rows=x?Object.keys(g).map(function(b){return [b,BK[b],g[b].length]}):s.map(function(l){return [l[0],BV[+l[0].slice(1)],l[1]]}),tot=N.count(a[0]);
 return {t:t+': כל האזכורים',tab:'people',html:ui.top(t,{sub:tot+' אזכורים '+(x?'בתנ״ך':'בתלמוד הבבלי')})+OR.trail.html()+'<div class="sec" style="padding-top:10px"><p class="sub">'+(x?'נספרו המקומות שבהם השם מכוון לאדם עצמו, בלי השבט והנחלה.':'השם וכינוייו כפי שהם מופיעים בגמרא. בשמות שיש להם כמה בעלים ייתכנו טעויות.')+'</p>'+rows.map(function(y){return '<details class="cus men" data-b="'+y[0]+'"><summary><b>'+E(y[1])+'</b><small>'+y[2]+'</small></summary><div class="ml">'+ui.wait()+'</div></details>'}).join('')+'</div>',
 after:function(root){[].forEach.call(root.querySelectorAll('.men'),function(d,i){d.addEventListener('toggle',function(){if(!d.open||d.dataset.ok)return;d.dataset.ok=1;fill(d,x?g[d.dataset.b]:s.filter(function(l){return l[0]===d.dataset.b})[0],!!x,0)});if(rows.length===1)d.open=true})}}})});
function fill(d,l,tnk,from){var box=OR.$('.ml',d),list=tnk?l:decode(l),part=list.slice(from,from+24),b=d.dataset.b;(tnk?verses(part):OR.pack(b).then(function(p){return part.map(function(y){var t=OR.bare(String((p[y[0]]||[])[y[1]]||''));return ui.a('book/'+b+'/'+(y[0]+1)+'/'+(y[1]+1),'<small>'+OR.daf(y[0])+'</small><p>'+E(t.length>150?t.slice(0,t.lastIndexOf(' ',146))+'…':t)+'</p>','vs')}).join('')})).then(function(h){if(!from)box.innerHTML='';box.insertAdjacentHTML('beforeend',h);if(from+24<list.length){var m=document.createElement('button');m.type='button';m.className='btn lite sm';m.textContent='עוד '+(list.length-from-24);m.onclick=function(){m.remove();fill(d,l,tnk,from+24)};box.appendChild(m)}}).catch(function(e){box.innerHTML='<p class="sub">'+E(e.message)+'</p>'})}
})();
