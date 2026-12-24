/* סימנים קטנים בתוך התפילה: איפה כורעים ומשתחווים, איפה פוסעים, ואיפה מפסיקים רגע בין המילים.
   המילים של הסידור לא משתנות: הסימן נוסף רק בציור על המסך. מכבים ב״תצוגה״.
   מקורות: שו״ע או״ח נ״א ו׳-ז׳, נ״ו ה׳, ס״א ה׳ וי״ד-כ״א וכ״ה, כ״ד ד׳, צ״ה א׳, קי״ג ז׳, קכ״א א׳, קכ״ג א׳-ב׳, קכ״ה ב׳, קל״ב ב׳;
   קיצור שו״ע א׳ ב׳, י״ח י״ב; משנה ברורה מ״ח ג׳, נ״ג י״ד; כף החיים מ״ד מ׳; ילקוט יוסף ס״ה, קל״ט י״ח; בן איש חי. */
(function(){
'use strict';
var M='[\\u0591-\\u05BD\\u05BF\\u05C1\\u05C2\\u05C4\\u05C5\\u05C7]*',NAME='(?:ה׳|י'+M+'ה'+M+'ו'+M+'ה'+M+')',SEP='[\\s,.:;־\\-׀]+';
/* ״ה׳״ בתבנית הוא שם ה׳, גם כשהוא כתוב במלואו. ו״*״ אחרי אות: האות יכולה לחסור (אותם, אתם) */
function word(w){if(w==='ה׳')return NAME;return w.replace(/([א-ת])(\*?)/g,function(m,c,s){return s?'(?:'+c+M+')?':c+M})}
/* {א} סימן שם. | הפסק קל. שאר המילים: מה שכתוב בסידור */
function rule(src,o){
 var out=[],wait=[],re='(^|[^א-ת\\u05B0-\\u05BD\\u05BF-\\u05C7])',n=1,first=true;
 src.split(' ').forEach(function(p){
  if(p==='|'||p.charAt(0)==='{'){wait.push(p==='|'?'|':p.slice(1,-1).replace(/_/g,' '));return}
  if(!first){re+='('+SEP+')';out.push(++n)}first=false;out=out.concat(wait);wait=[];re+='('+word(p)+')';out.push(++n)});
 re+='(?![א-ת\\u05B0-\\u05BD\\u05BF-\\u05C7])';return Object.assign({re:new RegExp(re,'g'),out:out},o)}
var P=[
 /* ברכות השחר */
 rule('בחמלה | רבה',{b:/^(morning-)?modeh/}),rule('אלהי | נשמה',{b:/neshama/}),
 /* פסוקי דזמרה */
 rule('{בכוונה} פותח את ידך',{b:/ashrei/}),rule('כי | כל אלהי העמים | אלילים | ו*ה׳ שמים | עשה'),rule('במים | אדירים',{b:/shira/}),
 /* קריאת שמע */
 rule('שמע ישראל | ה׳ אלהינו | ה׳ אחד',{b:/^(morning-)?shema/}),rule('{~מכסים_את_העיניים_ביד} שמע ישראל',{b:/^(morning-)?shema/,once:1}),
 rule('היום | על לבבך'),rule('היום | לאהבה'),rule('נשבע | ה׳ לאבתיכם'),rule('בכל | לבבך'),rule('בכל | לבבכם'),rule('על | לבבכם'),rule('עשב | בשדך'),rule('ואבדתם | מהרה'),rule('הכנף | פתיל'),rule('אתכם | מארץ'),
 rule('ולמדתם | או*תם'),rule('וקשרתם | או*תם'),rule('ושמתם | את'),rule('וראיתם | או*תו'),rule('וזכרתם | את'),rule('ועשיתם | או*תם'),rule('ועשיתם | את'),
 rule('{נוגעים_בתפילין_של_יד} וקשרתם לאות',{men:1,tef:1}),rule('{ובשל_ראש} והיו לטטפת',{men:1,tef:1}),rule('{מביטים_בציצית} וראיתם',{men:1,day:1}),
 /* עמידה */
 rule('{~+עומדים_ברגליים_צמודות} אדני שפתי תפתח',{b:/avot/}),
 rule('{כורעים} ברוך אתה {מזדקפים} ה׳ אלהינו ואלהי אבותינו אלהי אברהם',{b:/^(avot|repetition)/}),rule('{כורעים} ברוך אתה {מזדקפים} ה׳ מגן אברהם',{b:/^(avot|repetition)/}),
 rule('{משתחווים} מודים אנחנו לך שאתה הוא {מזדקפים} ה׳',{b:/^(hodaa|repetition|modim)/}),rule('{כורעים} ברוך אתה {מזדקפים} ה׳ הטוב שמך',{b:/^(hodaa|repetition|modim)/}),
 rule('{רגליים_צמודות} נקדישך ונעריצך',{b:/^(repetition|kedush)/}),rule('{רגליים_צמודות} נקדש את שמך',{b:/^(repetition|kedush)/}),
 /* עושה שלום: בעמידה ובקדיש */
 rule('{~בכריעה,_שלוש_פסיעות_לאחור._מתחילים_ברגל_שמאל} עו*שה {לצד_שמאל} שלום במרומיו',{peace:1}),
 rule('{לצד_ימין} הוא יעשה שלום'),rule('{לצד_ימין} הוא ברחמיו יעשה שלום'),rule('{לצד_ימין} הוא ברחמיו וחסדיו יעשה שלום'),
 rule('יעשה שלום עלינו {לפנים} ועל כל'),
 rule('אמן | יהא שמי*ה',{pub:1}),
 /* עלינו */
 rule('לא יושיע | ואנחנו {כורעים_מעט} משתחוים',{b:/aleinu/}),rule('לא יושיע | ואנחנו {כורעים_מעט} כורעים',{b:/aleinu/})];
var MK=function(t,ctx){var ln=t.charAt(0)==='~';if(ln)t=t.slice(1);if(t.charAt(0)==='+'){t=t.slice(1);if(ctx&&ctx.fwd)t='שלוש פסיעות לפנים, ואז '+t}return '<i class="mk'+(ln?' ln':'')+'">'+t+'</i>'};
OR.marks=function(h,b,ctx){
 if(OR.store.get('marks',true)===false||!b||/^(guide)$/.test(b.k||''))return h;ctx=ctx||OR.marks.ctx||{};
 var id=b.id||'',pub=b.k==='public',peace=pub||/netzor/.test(id),bow=0;
 P.forEach(function(r){
  if(r.b&&!r.b.test(id)||r.pub&&!pub||r.men&&ctx.f||r.tef&&!ctx.tef||r.day&&!ctx.day)return;
  if((r.peace||r.side)&&!peace)return;
  var done=false;h=h.replace(r.re,function(){var a=arguments,s=a[1];if(r.once&&done)return a[0];done=true;if(r.peace)bow=1;
   for(var i=0;i<r.out.length;i++){var x=r.out[i];if(x==='|'){var t=s.replace(/\s+$/,'');s=t+'<i class="ps" aria-hidden="true">׀</i>'+(t===s?'':' ')}else s+=typeof x==='number'?a[x]:MK(x,ctx)}return s})});
 if(bow&&/netzor/.test(id))h+='<i class="mk ln">עומדים שם מעט, ואחר כך חוזרים שלוש פסיעות לפנים'+(ctx.wait?'. במניין מחכים עד הקדושה':'')+'</i>';
 return h};
P.forEach(function(r){if(r.out.some(function(x){return x==='לצד ימין'||x==='לפנים'}))r.side=1});
OR.marks.day=function(key,ctx,d){return {f:ctx.gender==='f',day:key==='shacharit',tef:key==='shacharit'&&!d.shabbat&&!d.yomtov&&!d.chol&&!d.tisha,fwd:ctx.rite==='ash'||ctx.rite==='sf'||ctx.rite==='chabad',wait:!!ctx.minyan&&key!=='arvit'}};
})();
