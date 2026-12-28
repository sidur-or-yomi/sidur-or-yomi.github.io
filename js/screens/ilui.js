/* משנה יומית לעילוי נשמה: משנה אחת ביום, קצרה או רגילה. מי שלא הספיק ממשיך מאותו מקום, בלי חובות.
   הכול במכשיר בלבד, במפתח ilui = {n: שם, k: short|full, f: [מסכת,פרק,משנה], s: מקום ברשימת הקצרות, t: כמה נלמדו, last: יום, cur: {iso,k,ref}} */
(function(){
'use strict';
var ui=OR.ui,E=OR.esc,St=OR.store,G=function(n){return OR.gem(n)};
/* הרשימה נבנית ב tools/short-mishna.cjs */
var SHORT='39:1.1,1.2,1.4,1.6,1.7,1.9,1.10,1.11,1.12,1.13,1.14,1.15,1.16,1.17,1.18,2.3,2.5,2.6,2.11,2.12,2.14,2.15,3.4,3.5,3.12,3.15,4.2,4.3,4.6,4.7,4.8,4.9,4.12,4.13,4.14,4.15,4.16,4.17,4.18,4.19,4.21,5.3,5.11,5.12,5.14,5.22;1:2.4,2.8,3.2,3.3,4.3,4.5,4.6,5.2,5.4,6.2,6.4,6.7,7.2,7.4,8.1,8.2,8.3,8.4,8.5,8.7,9.1,9.4;12:1.2,1.5,1.11,3.2,3.3,5.1,6.2,6.6,6.7,6.9,6.10,8.3,9.4,10.1,11.1,12.6,13.2,13.3,13.4,13.6,14.1,17.1,17.3,17.6,17.7,17.8,19.6,20.4,21.1,22.5,24.1,24.4;19:1.4,1.5,1.6,1.8,2.1,2.2,3.2,3.3,3.4,3.5,3.6,4.3,4.7;21:1.4,1.5,1.6,1.8,1.9,1.10,2.1,2.6,4.5,4.7;16:1.4,1.7,1.8,2.4,2.6,3.1,3.3,3.5,4.6,5.2,6.3,6.5,8.1,8.2,8.3,8.4,8.5,8.8;20:1.3,1.4,2.2,2.7,2.8,3.1,3.2,3.5,3.7,4.1;17:1.2,1.3,1.5,1.6,1.7,1.8,2.4,2.8,3.2,3.3,3.7,3.10,3.11,3.12,3.15,4.1,4.2,4.3,5.1,5.3;18:1.1,1.4,1.7,2.2,2.4,2.5,2.7,2.9,2.10,3.5,3.7,4.4,5.1,5.3,5.6;14:1.2,2.2,2.4,3.6,4.2,5.6,5.10,6.3,6.4,7.4,7.5,7.6,7.8,7.9,7.10,7.11,8.4,8.7,9.4,9.5,9.7,10.1,10.2,10.7;2:1.2,1.3,1.4,2.2,2.3,2.7,2.8,3.1,3.4,4.1,4.2,4.3,4.7,4.8,4.11,5.3,5.4,5.7,6.2,6.3,6.7,6.8,7.5,8.2,8.4,8.6;11:1.2,1.7,1.8,1.11,2.1,2.5,2.6,2.7,2.8,3.5,3.7,3.8,3.9,3.11,4.1;30:1.2,1.4,1.9,2.4,2.6,2.10,3.11,4.3,4.4,4.6,4.13;31:1.3,2.6,3.2,3.4,3.6,3.7,4.8,6.1,6.3,8.5,9.5,9.8,9.9,9.10,10.3,10.5,10.6,10.8;32:1.3,1.7,3.2,3.3,3.6,3.10,4.5,6.2,6.6,6.8,7.3,7.7,7.11,9.3,9.4,9.5,9.7,9.8,9.9,10.1;33:1.3,2.4,2.9,2.10,2.13,2.14,6.1,8.3,8.4;35:1.2,1.5,3.4,3.7,3.10,3.16;37:1.6,1.7,1.8,1.9,2.6,3.3,3.4,3.5,3.8,3.11,4.4,4.12,5.5,7.2,7.3,7.4,7.8,8.4,8.5;40:2.1,3.1,3.2,3.5,3.6,3.7;15:1.2,4.3,4.8,5.2,5.5,6.2,7.2,7.4,7.5,7.7,8.7;22:1.1,1.3,1.4,1.6,1.8,1.9,2.3,3.5,3.8;23:1.2,1.3,1.4,2.3,2.5,3.3,3.6',list=null;
function shorts(){if(list)return list;list=[];SHORT.split(';').forEach(function(x){var p=x.split(':');p[1].split(',').forEach(function(y){var z=y.split('.');list.push([+p[0],+z[0],+z[1]])})});return list}
function get(){var s=St.get('ilui',null);return s&&typeof s==='object'?s:null}
function def(){return Object.assign({n:'',k:'short',f:[1,1,1],s:0,t:0},get()||{})}
function put(s){St.set('ilui',s)}
function iso(){return OR.did.iso()}
function title(r){return 'משנה '+OR.groups.core.mishna()[r[0]-1].name}
function place(r){return title(r)+' '+G(r[1])+', '+G(r[2])}
function where(s){var c=s.cur;if(c&&c.iso===iso()&&c.k===s.k&&c.ref)return {ref:c.ref,read:true};return {ref:s.k==='short'?shorts()[s.s%shorts().length]:s.f,read:false}}
function rows(P){return Array.isArray(P)?P:P.c}
function text(x){return String(x==null?'':x).replace(/<br\s*\/?>/g,'\n').replace(/<[^>]*>/g,'')}
function who(s){return s.n?'לעילוי נשמת '+s.n:'לעילוי נשמה'}
var KEY='mishna.ilui';
OR.ilui={on:function(){return !!get()},names:who,
 card:function(){var s=get();if(!s)return '';var w=where(s),d=s.last===iso();return '<div class="in hpin">'+ui.row({to:'ilui',icon:ui.pi('candle2',46),over:who(s),t:d?'המשנה של היום נלמדה':'המשנה של היום',s:d?'':place(w.ref)+(s.k==='short'?' · קצרה':''),end:d?OR.i('check',18):null})+'</div>'}};
function names(){return (OR.treeNames?OR.treeNames():[]).slice(0,8)}
function setup(s,first){
 var nm=names(),T=OR.groups.core.mishna();
 return '<label class="ilf">לעילוי נשמת <small>לא חובה</small><input type="text" id="il-n" maxlength="80" autocomplete="off" placeholder="למשל: אבא, יעקב בן שרה" value="'+E(s.n)+'"></label>'+
 (nm.length?'<div class="chips" style="margin:8px 0 4px">'+nm.map(function(x){return ui.b('ilname:'+x,E(x),'chip')}).join('')+'</div>':'')+
 '<fieldset class="ilk"><legend>כמה ללמוד ביום</legend>'+
 [['short','קצר','משנה אחת קצרה, פחות מדקה'],['full','רגיל','משנה אחת לפי הסדר, ממסכת ברכות ועד סוף המשניות']].map(function(o){return '<label class="sw"><span><b>'+o[1]+'</b><br><small>'+o[2]+'</small></span><input type="radio" name="il-k" value="'+o[0]+'"'+(s.k===o[0]?' checked':'')+'></label>'}).join('')+'</fieldset>'+
 (first?'':'<label class="ilf">ברגיל, להתחיל ממסכת<select id="il-b"><option value="">להמשיך מ'+E(place(s.f).replace(/^משנה /,''))+'</option>'+T.map(function(m,i){return '<option value="'+(i+1)+'">'+E(m.name)+'</option>'}).join('')+'</select></label>')+
 '<p style="margin-top:16px">'+ui.b('ilsave',first?'להתחיל':'לשמור','btn')+'</p><p class="sub" style="margin-top:8px">השם נשמר רק במכשיר הזה.</p>'}
OR.act.ilname=function(v){var e=OR.$('#il-n');if(!e)return;var c=e.value.trim();if(c.indexOf(v)<0)e.value=c?c+', '+v:v};
OR.act.ilsave=function(){var first=!get(),s=def(),n=OR.$('#il-n'),k=OR.$('input[name="il-k"]:checked'),b=OR.$('#il-b');s.n=(n?n.value:'').replace(/[\u0000-\u001f]+/g,' ').trim().slice(0,80);if(k)s.k=k.value;if(b&&b.value){s.f=[+b.value,1,1];delete s.cur}put(s);
 /* מי שסידר לעצמו את עמוד הבית: המשנה מצטרפת אליו */
 var p=St.get('homepick',null);if(first&&p&&p.indexOf('ilui')<0)St.set('homepick',['ilui'].concat(p));
 OR.closeSheet();OR.render(true);if(first)OR.toast('נשמר. המשנה תחכה גם בעמוד הבית')};
OR.act.ilset=function(){OR.sheet('משנה יומית',setup(def(),false))};
OR.act.iloff=function(){OR.sheet('להפסיק את המשנה היומית?','<p style="font-size:17px;margin-bottom:14px">השם והמקום שבו עצרת יימחקו מהמכשיר.</p><div class="chips">'+ui.b('iloffy','להפסיק','btn lite')+ui.b('sheet:x','להמשיך ללמוד','btn')+'</div>')};
OR.act.iloffy=function(){St.del('ilui');var p=St.get('homepick',null);if(p)St.set('homepick',p.filter(function(x){return x!=='ilui'}));OR.closeSheet();OR.render()};
/* מה שנוגעים בו כאן נשאר גם מחר. הקצר והרגיל זוכרים כל אחד את המקום שלו */
OR.act.ilk=function(v){var s=def();s.k=v==='full'?'full':'short';put(s);OR.render(true)};
function next(s,ref){if(s.k==='short'){s.s=(s.s+1)%shorts().length;return Promise.resolve(s)}
 return OR.pack('m'+ref[0]).then(function(P){var C=rows(P),b=ref[0],c=ref[1],v=ref[2]+1;if(v>C[c-1].length){v=1;c++;if(c>C.length){c=1;b=b%63+1}}s.f=[b,c,v];return s})}
var prev=null,busy=false;
OR.act.ilread=function(){if(busy)return;busy=true;var s=def(),w=where(s),old=JSON.stringify(s);if(w.read){busy=false;return}
 next(s,w.ref).then(function(s){busy=false;prev=old;s.t=(s.t||0)+1;s.last=iso();s.cur={iso:iso(),k:s.k,ref:w.ref};put(s);OR.did.set(KEY);if(OR.rc)OR.rc.add('mi/'+w.ref.join('/'));OR.render(true);OR.toast('נרשם. '+who(s)+'.',['ביטול','ilundo'])},function(){busy=false;OR.toast('לא נשמר. אפשר לנסות שוב.')})};
OR.act.ilundo=function(){if(!prev)return;var o=JSON.parse(prev);prev=null;var c=def().cur;if(c&&OR.rc)OR.rc.undo('mi/'+c.ref.join('/'));put(o);if(o.last!==iso())OR.did.set(KEY,false);OR.render(true)};
OR.act.ilmore=function(){var s=def();delete s.cur;put(s);OR.render()};
OR.screen('ilui',function(){
 var s=get();
 if(!s)return {t:'משנה יומית',tab:'extras',html:ui.top('משנה יומית')+'<div class="ph" style="height:150px">'+OR.art.pic('candlebook',{eager:1})+'</div>'+ui.band()+'<div class="sec ilui"><h2>משנה אחת ביום, לעילוי נשמה</h2><p class="sub" style="margin:6px 0 14px">בכל יום מחכה משנה אחת. לא הספקת יום אחד? היא מחכה למחר.</p>'+setup(def(),true)+'</div>'};
 s=def();var w=where(s),r=w.ref;
 return Promise.all([OR.pack('m'+r[0]),OR.pack('brm'+r[0]).catch(function(){return null})]).then(function(q){
  var t=text((rows(q[0])[r[1]-1]||[])[r[2]-1]),B=q[1]&&rows(q[1])[r[1]-1],c=B&&text(B[r[2]-1]).trim(),n=t.trim().split(/\s+/).length;
  return {t:'משנה יומית',tab:'extras',kind:'text',html:ui.top('משנה יומית',{sub:who(s),tools:OR.read.size()})+
  '<div class="in" style="padding-top:12px">'+ui.seg('ilk',[['short','קצר'],['full','רגיל']],s.k)+'</div>'+
  '<div class="txt ilt"><div class="bl"><h2>'+E(place(r))+'</h2>'+(OR.rc&&OR.rc.n('mi/'+r.join('/'))?'<div class="rcbar" style="padding:0">'+OR.rc.badge('mi/'+r.join('/'),null,'נלמדה')+'</div>':'')+'<p class="sub">'+(n<=90?'פחות מדקה':'בערך '+Math.max(2,Math.round(n/90))+' דקות')+'</p><p>'+OR.txt(t)+'</p></div></div>'+
  (c?'<div class="in"><details class="fold ilc"><summary>פירוש הברטנורא</summary><div class="ilb">'+c.split(/\n+/).map(function(x){return '<p>'+OR.txt(x)+'</p>'}).join('')+'</div></details></div>':'')+
  '<div class="in ilbt">'+(w.read?'<p class="ilok">'+OR.i('check',20)+'<b>המשנה של היום נלמדה '+E(who(s))+'</b></p>'+ui.b('ilmore','עוד משנה','btn lite'):ui.b('ilread',OR.i('check',18)+'קראתי','btn'))+'</div>'+
  (s.t?'<p class="in sub ilct">'+(s.t===1?'נלמדה משנה אחת':'נלמדו '+s.t+' משניות')+' '+E(who(s))+'</p>':'')+
  '<div class="in" style="padding-top:14px">'+ui.rows([ui.row({to:'book/m57/7/4',icon:ui.pi('washcup',44),t:'משניות נ־ש־מ־ה',s:'ארבע משניות במקוואות, שמתחילות באותיות נשמה'}),ui.row({to:'together/mishna',icon:ui.pi('circle',44),t:'משניות יחד עם המשפחה',s:'מחלקים בין כולם ושולחים בוואטסאפ'})])+'</div>'+
  '<p class="in arrl">'+ui.b('ilset',OR.i('settings',16)+'שם, קצר או רגיל, ומסכת','more')+'</p><p class="in arrl" style="padding-top:0">'+ui.b('iloff','להפסיק','more')+'</p>'}})});
})();
