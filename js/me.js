/* מי אני: שם ומצב משפחתי, רק אם רוצים. נשמר במכשיר בלבד ולא נשלח לשום מקום */
(function(){
'use strict';
var ui=OR.ui,E=OR.esc;
OR.name=function(){return String(OR.me().name||'').trim()};
/* פנייה בשם: "בוקר טוב, דוד" */
OR.withName=function(t){var n=OR.name();return n?t.replace(/[.!]?$/,'')+', '+n:t};
var LIFE=[['single','רווק','רווקה'],['married','נשוי','נשואה'],['','לא לציין','לא לציין']];
OR.lifeName=function(m){m=m||OR.me();var x=LIFE.filter(function(l){return l[0]&&l[0]===m.life})[0];return x?(m.g==='f'?x[2]:x[1]):''};
OR.lifeForm=function(o){var f=o.g==='f';return '<label for="myname">איך לקרוא לך? <small>לא חובה</small></label><input type="text" id="myname" maxlength="24" autocomplete="given-name" list="mynames" placeholder="שם פרטי, כותבים אות ראשונה" value="'+E(o.name||'')+'"><datalist id="mynames">'+(o.g==='f'?"אביגיל אביטל אדל אורית איילה אסתר אפרת בתיה ברכה גילה דבורה דינה הדסה זהבה חוה חיה חנה טובה יהודית יוכבד יעל לאה ליאורה מזל מיכל מלכה מרים נחמה נעמי עדינה פנינה ציפורה רבקה רות רחל רינה שולמית שושנה שירה שרה תמר תהילה":o.g==='m'?"אברהם אהרון אורי אליהו אלעזר אריאל אריה אשר בנימין ברוך גבריאל גד דוד דן דניאל הלל זאב זבולון חיים חנן חנוך טוביה יאיר יהודה יהושע יוסף יונתן יעקב יצחק ישראל יששכר מאיר מיכאל מנחם מרדכי משה נדב נחמן נחום נתן נתנאל נפתלי עדיאל עוזיאל עזרא עמרם עקיבא פנחס צבי ציון רחמים רפאל ראובן שאול שלום שלמה שמואל שמעון שמחה":"אברהם אהרון אורי אליהו אלעזר אריאל אריה אשר בנימין ברוך גבריאל גד דוד דן דניאל הלל זאב זבולון חיים חנן חנוך טוביה יאיר יהודה יהושע יוסף יונתן יעקב יצחק ישראל יששכר מאיר מיכאל מנחם מרדכי משה נדב נחמן נחום נתן נתנאל נפתלי עדיאל עוזיאל עזרא עמרם עקיבא פנחס צבי ציון רחמים רפאל ראובן שאול שלום שלמה שמואל שמעון שמחה אביגיל אביטל אדל אורית איילה אסתר אפרת בתיה ברכה גילה דבורה דינה הדסה זהבה חוה חיה חנה טובה יהודית יוכבד יעל לאה ליאורה מזל מיכל מלכה מרים נחמה נעמי עדינה פנינה ציפורה רבקה רות רחל רינה שולמית שושנה שירה שרה תמר תהילה").split(' ').map(function(n){return '<option value="'+n+'">'}).join('')+'</datalist>'+
 '<h3 class="lfh">רווק או נשוי? <small>לא חובה. רק כדי להתאים את התפילות והברכות</small></h3>'+'<div class="lifeseg">'+ui.seg('life',LIFE.map(function(x){return [x[0]||'none',f?x[2]:x[1]]}),o.life||'none')+'</div>'+
 (o.life!=='single'?'<label class="sw"><span>יש ילדים בבית</span><input type="checkbox" id="mykids"'+(o.kids?' checked':'')+'></label>':'')+
 '<p class="sub" style="margin-top:9px;font-size:14.5px;color:var(--ink2)">הסיפורים, הברכות וסדר היום מתאימים את עצמם. הפרטים נשארים רק במכשיר הזה.</p>'};
/* עורך משותף למסך הכניסה ולהגדרות */
var cur=null,box=null;
OR.lifeEdit=function(el,o,on){cur=o;box=el;function draw(){el.innerHTML=OR.lifeForm(o);var i=OR.$('#myname',el),k=OR.$('#mykids',el);i.oninput=function(){o.name=i.value.replace(/[<>]/g,'').slice(0,24);if(on)on(o)};if(k)k.onchange=function(){o.kids=k.checked;if(on)on(o)}}OR.act.life=function(v){o.life=v==='none'?'':v;if(o.life==='single')o.kids=false;draw();if(on)on(o)};draw()};
OR.act.aboutme=function(){var m=OR.me(),o={g:m.g,name:m.name||'',life:m.life||'',kids:!!m.kids};
 OR.sheet('קצת עליי','<div id="lf"></div><div style="margin-top:16px">'+ui.b('saveme','לשמור','btn')+'</div>',{after:function(s){OR.lifeEdit(OR.$('#lf',s),o)}});
 OR.act.saveme=function(){OR.setMe({name:o.name.trim(),life:o.life,kids:o.kids});OR.store.set('asked',1);OR.closeSheet();OR.render(true);OR.toast(o.name.trim()?'נעים להכיר, '+o.name.trim():'נשמר')}};
OR.act.notnow=function(){OR.store.set('asked',1);if(OR.tick)OR.tick()};
OR.askMe=function(){var m=OR.me();return m.name||m.life||OR.store.get('asked',0)?'':'<div class="ask"><b>איך לקרוא לך?</b><span>אפשר להוסיף שם ומצב משפחתי, והעמוד יתאים את עצמו.</span><div class="chips">'+ui.b('aboutme','להוסיף','btn sm')+ui.b('notnow','לא עכשיו','btn lite sm')+'</div></div>'};
/* מה קרוב ללב לפי שלב החיים. רק מקדים סיפורים, לא מסתיר שום דבר */
var NEAR={single:/^(זיווג|תקווה|ביטחון|חיזוק|כשקשה|חתונה|התחלה|אומץ|געגוע)$/,married:/^(שלום בית|בית|משפחה|נישואין|חתן וכלה|אהבה|ויתור|הכנסת אורחים)$/,kids:/^(ילדים|הורים וילדים|חינוך|אבא ובן|אבא ובת|סבא ונכד|לידה)$/};
OR.nearHeart=function(s){var m=OR.me(),n=0;(s.tags||[]).forEach(function(t){if(NEAR[m.life]&&NEAR[m.life].test(t))n=16;if(m.kids&&NEAR.kids.test(t)||m.kids&&s.kids)n=Math.max(n,14)});return n};
/* התפילה האישית של היום לפי שלב החיים */
OR.heartLine=function(){var m=OR.me();return m.life==='single'?['תפילה על הזיווג','לבקש במילים שלי']:m.life==='married'?(m.kids?['תפילה על הבית והילדים','דקה אחת, במילים שלי']:['תפילה על הבית','על השלום והברכה שבו']):m.kids?['תפילה על הילדים','דקה אחת, במילים שלי']:['תפילה מהלב','במילים שלי או מהסידור']};
})();
