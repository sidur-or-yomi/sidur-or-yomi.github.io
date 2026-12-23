/* זמני היום בלשון של יום יום: מה מותר עכשיו, מה עוד לא, ומה כבר עבר. הדינים לפי שולחן ערוך, אורח חיים, והמקור ליד כל שעה */
(function(){
'use strict';
var ui=OR.ui,E=OR.esc,en=function(){return OR.engine};
var SA=function(t,c,s){return ['שולחן ערוך, אורח חיים '+t,'book/sa1/'+c+'/'+s]};
/* מצב: ok אפשר, soon עוד לא, late עבר הזמן ועדיין יש מה לעשות, no עכשיו לא */
OR.timesNow=function(n,d,me){
 var z=n.z,m=n.min,c=function(k){return en().clock(z[k],k)},f=me.g==='f',o=[],night=m<z.alot||m>=z.tzet,add=function(i,t,st,s){o.push({i:i,t:t,st:st,s:s})};
 if(!f&&!d.shabbat&&!d.yomtov){
  if(d.chol)add('tefillin','תפילין',m>=z.misheyakir&&m<z.shkia?'ok':'no','חול המועד: יש מניחים ויש שאינם מניחים, לפי מנהג הבית.');
  else if(d.tisha&&m<z.chatzot)add('tefillin','תפילין','soon','תשעה באב: ברוב הקהילות מניחים במנחה.');
  else if(m<z.misheyakir)add('tefillin','תפילין','soon','עוד לא. אפשר להניח מ־'+c('misheyakir')+'.');
  else if(m<z.shkia)add('tefillin','תפילין','ok','אפשר להניח ולברך, עד השקיעה ב־'+c('shkia')+'.');
  else if(m<z.tzet)add('tefillin','תפילין','no','השמש שקעה, ולא מתחילים להניח. מי שלא הניח היום ישאל רב מיד.');
  else add('tefillin','תפילין','no','בלילה לא מניחים. מחר מהבוקר.')}
 if(!f){
  if(m<z.alot);
  else if(m<z.misheyakir)add('dawnbook','קריאת שמע של הבוקר','soon','מתחילה ב־'+c('misheyakir')+'.');
  else if(m<z.shmaMGA)add('dawnbook','קריאת שמע של הבוקר','ok','זה הזמן. עד '+c('shmaMGA')+' יוצאים לפי כל הדעות.');
  else if(m<z.shmaGRA)add('dawnbook','קריאת שמע של הבוקר','ok','למהר. נשאר רק הזמן המאוחר, עד '+c('shmaGRA')+'.');
  else if(m<z.tefila)add('dawnbook','קריאת שמע של הבוקר','late','הזמן עבר. עד '+c('tefila')+' עדיין קוראים עם הברכות.');
  else if(m<z.shkia)add('dawnbook','קריאת שמע של הבוקר','late','הזמן עבר. מי ששכח קורא בלי הברכות שלפניה ושאחריה.')}
 if(m>=z.alot&&m<z.netz)add('morning','שחרית','ok','לכתחילה מתחילים את העמידה בהנץ, '+c('netz')+'. מי שממהר יכול כבר עכשיו.');
 else if(m>=z.netz&&m<z.tefila)add('morning','שחרית','ok','מתפללים, עד '+c('tefila')+'.');
 else if(m>=z.tefila&&m<z.chatzot)add('morning','שחרית','late','הזמן העיקרי עבר. מי שעוד לא התפלל, מתפלל עד חצות, '+c('chatzot')+'.');
 else if(m<z.alot)add('morning','שחרית','soon','מ־'+c('netz')+' לכתחילה.');
 else if(m<z.shkia&&!f)add('morning','שחרית','no','אחרי חצות כבר לא מתפללים שחרית. מי ששכח מתפלל מנחה פעמיים, והשנייה תשלומין.');
 if(m>=z.alot&&m<z.minchaGedola)add('mincha','מנחה','soon','אפשר מ־'+c('minchaGedola')+'.');
 else if(m>=z.minchaGedola&&m<z.shkia)add('mincha','מנחה','ok','אפשר להתפלל, עד השקיעה ב־'+c('shkia')+'.'+(m<z.minchaKetana?' הזמן המובחר מתחיל ב־'+c('minchaKetana')+'.':''));
 else if(m>=z.shkia&&m<z.tzet)add('mincha','מנחה','late','השמש שקעה. מי שעוד לא התפלל, מתפלל מיד.');
 if(night)add('arvit','ערבית','ok',m<z.alot?'מי שעוד לא התפלל, מתפלל עד עלות השחר, '+c('alot')+'.':'מתפללים. כדאי לא לאחר מחצות הלילה, '+c('chatzotLayla')+'.');
 else if(m>=z.chatzot)add('arvit','ערבית','soon','מצאת הכוכבים, '+c('tzet')+'. יש המקדימים לפי מנהג המקום.');
 if(z.candles!=null&&d.erev&&m<z.shkia)add('candles','הדלקת נרות',m<z.candles?'soon':'ok',m<z.candles?'בשעה '+c('candles')+'.':'מדליקים עכשיו. אחרי השקיעה אסור.');
 return o
};
/* מה השעה הזו אומרת, במשפט אחד */
function mean(k,d,f){
 var fast=d.fast&&!d.yomtov&&!d.tisha;
 return {
 alot:[(fast?'מתחיל הצום. ':'')+(f?'נגמר הלילה. מכאן אפשר לומר ברכות השחר בנחת.':'נגמר הלילה. עוד מוקדם לתפילין ולקריאת שמע.'),SA('פ״ט, א׳',89,1)],
 misheyakir:[f?'יש מספיק אור לזהות מכר מקרוב. נפתח זמן קריאת שמע.':'יש מספיק אור לזהות מכר מקרוב. מכאן מברכים על טלית ותפילין וקוראים שמע.',f?SA('נ״ח, א׳',58,1):SA('ל׳, א׳',30,1)],
 netz:['השמש יוצאת. הזמן המובחר ביותר לתפילת העמידה.',SA('פ״ט, א׳',89,1)],
 shmaMGA:[f?'הדעה המוקדמת לסוף זמן קריאת שמע.':'הדעה המוקדמת. כדאי להספיק לקרוא שמע עד כאן.',SA('נ״ח, א׳',58,1)],
 shmaGRA:['אחרי השעה הזו כבר לא מקיימים קריאת שמע בזמנה.',SA('נ״ח, א׳',58,1)],
 tefila:['עד כאן שחרית בזמנה, וגם ברכות קריאת שמע.',SA('פ״ט, א׳',89,1)],
 chatzot:['אמצע היום. מכאן כבר לא מתפללים שחרית.',SA('פ״ט, א׳',89,1)],
 minchaGedola:['מכאן אפשר להתפלל מנחה.',SA('רל״ג, א׳',233,1)],
 minchaKetana:['הזמן המובחר למנחה מתחיל.',SA('רל״ג, א׳',233,1)],
 plag:['המנחה המוקדמת מסתיימת לדעת רבי יהודה. בערב שבת אפשר לקבל שבת מכאן.',SA('רס״א, ב׳',261,2)],
 candles:['מדליקים נרות. אחרי השקיעה כבר אסור.',SA('רס״א, ב׳',261,2)],
 shkia:[f?'סוף הזמן למנחה לכתחילה. מכאן ספק לילה.':'סוף הזמן למנחה לכתחילה. מכאן לא מתחילים להניח תפילין.',f?SA('רל״ג, א׳',233,1):SA('ל׳, ב׳',30,2)],
 tzet:[(fast?'הצום יוצא. ':'')+'לילה. מתפללים ערבית וקוראים שמע של ערבית.',SA('רל״ה, א׳',235,1)],
 exit:['נגמרה הקדושה. אחרי ערבית והבדלה חוזרים לחול.',SA('רצ״ג, ב׳',293,2)],
 tzet85:['צאת הכוכבים למי שמחמיר.',SA('רל״ה, א׳',235,1)],
 chatzotLayla:['לכתחילה קוראים שמע של ערבית עד כאן. מי שאיחר, עד עלות השחר.',SA('רל״ה, ג׳',235,3)]}[k]
}
var LB={ok:'אפשר עכשיו',soon:'עוד לא',late:'עבר, ויש מה לעשות',no:'עכשיו לא'};
OR.act.times=function(){
 var me=OR.me(),n=OR.clock(),z=n.z,m=en().methods,f=me.g==='f',d=en().day(n.iso,{walled:me.walled}),ks=['alot','misheyakir','netz','shmaMGA','shmaGRA','tefila','chatzot','minchaGedola','minchaKetana','plag','candles','shkia','tzet','exit','tzet85','chatzotLayla'].filter(function(k){return z[k]!=null}).sort(function(a,b){return z[a]-z[b]}),c=en().cities.find(function(x){return x.id===me.city}),nx=ks.find(function(k){return z[k]>n.min});
 OR.sheet('זמני היום · '+c.n,'<div class="tnow"><h3>מה אפשר עכשיו, '+OR.hm(n.min)+'</h3>'+OR.timesNow(n,d,me).map(function(x){return '<div class="tn '+x.st+'">'+ui.pi(x.i,42)+'<span><b>'+E(x.t)+'<em>'+LB[x.st]+'</em></b><small>'+E(x.s)+'</small></span></div>'}).join('')+'</div><h3 class="th3">השעות לפי הסדר</h3>'+
 ks.map(function(k){var x=mean(k,d,f);return '<details class="cus tm'+(z[k]<=n.min?' past':'')+(k===nx?' nx':'')+'"><summary><span class="rt"><b>'+E(m[k][0])+(k===nx?'<em>בעוד '+OR.dur(z[k]-n.min)+'</em>':'')+'</b><small>'+E(x[0])+'</small></span><span class="tt">'+en().clock(z[k],k)+'</span></summary><p>החישוב: '+E(m[k][1])+'.</p><p class="srcl">'+OR.refLink(x[1])+'</p></details>'}).join('')+
 '<p class="sub" style="margin:14px 0;color:var(--ink2);font-size:14.5px">הזמנים מחושבים לפי העיר שנבחרה. הלוח המודפס של המקום קודם לכל, ובספק שואלים רב.</p>'+ui.a('settings/city','החלפת עיר','btn lite sm'))
};
})();
