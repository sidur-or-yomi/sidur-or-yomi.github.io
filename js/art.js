/* אור יומי · הפנים של כל בית: צבעים, ציורים, עור וזהב.
   הציורים צוירו במיוחד לסידור. העור והזהב מחושבים בקוד (tools/gold.py). אין כאן שום צילום. */
(function(){
'use strict';
var A=OR.art={};

/* ---------- צבע ---------- */
function rgb(h){h=h.replace('#','');if(h.length===3)h=h.replace(/./g,'$&$&');return [0,2,4].map(function(i){return parseInt(h.substr(i,2),16)})}
function mix(a,b,p){p=p<0?0:p>1?1:p;var x=rgb(a),y=rgb(b);return '#'+x.map(function(v,i){return ('0'+Math.round(v+(y[i]-v)*p).toString(16)).slice(-2)}).join('')}
A.mix=mix;
A.lum=function(h){var c=rgb(h).map(function(v){v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*c[0]+.7152*c[1]+.0722*c[2]};
function hash(t){var h=7;t=String(t);for(var i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))%1000003;return h}
A.hash=hash;

/* ---------- הפנים של כל בית ----------
   c1 הצבע העמוק, c2 צבע תומך, c3 הניצוץ, paper גוון הנייר, p הציור הראשי, more ציורים נוספים מאותו עולם */
var LOOKS={
 eretz:   {c1:'#0f5a58',c2:'#2b8c82',c3:'#f0a92e',paper:'#f5f8f4',p:'eretz',more:['sunrise','vineyard','b-t31','hills','b-t26']},
 maghreb: {c1:'#0e3f73',c2:'#1d7f98',c3:'#f3a13b',paper:'#f5f7fa',p:'maghreb',more:['alley','rosecourt','feast','brocade','gardenparty']},
 sahel:   {c1:'#0b6285',c2:'#3aa0b5',c3:'#ee6a45',paper:'#f4f9fa',p:'sahel',more:['port','alley','readers','sheaves']},
 nile:    {c1:'#1b5248',c2:'#3c8f79',c3:'#e2a83a',paper:'#f6f8f2',p:'nile',more:['niletable','palm','babylon']},
 bavel:   {c1:'#174b55',c2:'#2f7f74',c3:'#dd8d37',paper:'#f5f8f6',p:'bavel',more:['babylon','qamariya','palm','readers']},
 kurd:    {c1:'#7a2430',c2:'#31527a',c3:'#ecb34a',paper:'#fbf7f4',p:'b-t18',more:['caravan','b-t7','hills']},
 aram:    {c1:'#4c2050',c2:'#8a4b6e',c3:'#dcae5c',paper:'#faf7fa',p:'aram',more:['oud','platter','shabbat','brocade']},
 paras:   {c1:'#07606c',c2:'#1f9a95',c3:'#ec7452',paper:'#f3f9f8',p:'b-t30',more:['shushan','b-t34','brocade']},
 bukhara: {c1:'#84203f',c2:'#27509a',c3:'#f2b02c',paper:'#fbf6f5',p:'caravan',more:['brocade','b-t17','platter']},
 kavkaz:  {c1:'#2f4a35',c2:'#5e7f4d',c3:'#d0603f',paper:'#f6f8f3',p:'b-t20',more:['vineyard','b-t18','b-t17']},
 teiman:  {c1:'#6b2a1c',c2:'#a65a35',c3:'#e9b65c',paper:'#fbf7f1',p:'teiman',more:['qamariya','b-t38','oud']},
 etiopia: {c1:'#1f5a2f',c2:'#c03a2b',c3:'#f4b80f',paper:'#f6f9f3',p:'b-t5',more:['b-t26','b-t31','path']},
 hodu:    {c1:'#0d5147',c2:'#b03a5b',c3:'#f38b25',paper:'#f4f9f6',p:'b-t6',more:['palm','port','sheaves']},
 sfarad:  {c1:'#1c3475',c2:'#3e78b2',c3:'#ec6350',paper:'#f5f7fb',p:'sfarad',more:['port','c-arch','rosecourt','b-yeru'],script:'solitreo'},
 italia:  {c1:'#3c5a24',c2:'#7d8f3d',c3:'#dd8455',paper:'#f8f9f1',p:'italia',more:['press','inkbooks','desk']},
 yerushalmi:{c1:'#6d4a22',c2:'#a9803f',c3:'#3f86a8',paper:'#fbf9f2',p:'yerushalmi',more:['eretz','newhome','b-t9','path']},
 rinus:   {c1:'#2a4256',c2:'#5d7f93',c3:'#c48f45',paper:'#f5f7f9',p:'rinus',more:['desk','press','ark']},
 lita:    {c1:'#1d2d4d',c2:'#4d6a94',c3:'#d9b765',paper:'#f5f7fa',p:'lita',more:['scholar','candlebook','press','attic']},
 polin:   {c1:'#5a1f33',c2:'#94485a',c3:'#e6a84f',paper:'#fbf6f5',p:'polin',more:['tish','candlebook','ark','fieldgate']},
 galitzia:{c1:'#43275f',c2:'#7b5a9c',c3:'#ecab52',paper:'#f8f6fb',p:'galitzia',more:['tish','fieldgate','candlebook']},
 hungaria:{c1:'#1f4d4f',c2:'#4c8783',c3:'#e2874d',paper:'#f4f8f7',p:'blossom',more:['tish','skywindow','ark']},
 ukraina: {c1:'#27418a',c2:'#5b7fc0',c3:'#f0b23c',paper:'#f5f7fc',p:'walker',more:['fieldgate','galitzia','tish']},
 breslov: {c1:'#1d4a44',c2:'#4d8a6c',c3:'#f3cc55',paper:'#f4f8f5',p:'birches',more:['shofar','walker','lakeharp','tish','tear','shoe','attic','galitzia']},
 chabad:  {c1:'#322a63',c2:'#6a5fa8',c3:'#f39a3f',paper:'#f7f6fb',p:'chabad',more:['threebooks','candlebook','menorah','letter','skywindow']}
};
A.LOOKS=LOOKS;
/* איזו פנים לכל קהילה. קהילה שאינה כאן יורשת מההורה או מהקבוצה */
var MAP={morocco:'maghreb',algeria:'maghreb',tunisia:'sahel',djerba:'sahel',libya:'sahel',egypt:'nile',
 iraq:'bavel',baghdad:'bavel',baghdadi:'bavel',kurdistan:'kurd',syria:'aram',aleppo:'aram',damascus:'aram',lebanon:'aram',
 iran:'paras',mashhad:'paras',afghanistan:'bukhara',bukhara:'bukhara',georgia:'kavkaz',caucasus:'kavkaz',
 yemen:'teiman',baladi:'teiman',shami:'teiman',aden:'teiman',ethiopia:'etiopia',india:'hodu',beneisrael:'hodu',cochin:'hodu',
 sepharad:'sfarad',portuguese:'sfarad',turkey:'sfarad',ladino:'sfarad',greece:'sfarad',salonika:'sfarad',romaniote:'sfarad',rhodes:'sfarad',balkan:'sfarad',bulgaria:'sfarad',bosnia:'sfarad',
 italy:'italia',italian:'italia',livorno:'italia',jerusalem:'yerushalmi',perushim:'yerushalmi',yerushalmi:'yerushalmi',toldot:'yerushalmi',toldotavraham:'yerushalmi',shomer:'yerushalmi',mekubalim:'yerushalmi',
 west:'rinus',yekke:'rinus',litvak:'lita',yeshiva:'lita',brisk:'lita',ashkenaz:'lita',east:'lita',russia:'lita',
 poland:'polin',hungary:'hungaria',galicia:'galitzia',romania:'galitzia',ukraine:'ukraina',hasid:'polin',
 breslov:'breslov',chabad:'chabad',gur:'polin',kotzk:'polin',aleksander:'polin',amshinov:'polin',biale:'polin',radzin:'polin',pshischa:'polin',vurka:'polin',strikov:'polin',radomsk:'polin',sochatchov:'polin',modzitz:'polin',
 belz:'galitzia',sanz:'galitzia',bobov:'galitzia',dinov:'galitzia',dzikov:'galitzia',vizhnitz:'galitzia',monsey:'galitzia',sadigura:'galitzia',ruzhin:'galitzia',boyan:'galitzia',chortkov:'galitzia',husiatyn:'galitzia',kopitchnitz:'galitzia',nadvorna:'galitzia',kretshnif:'galitzia',
 satmar:'hungaria',munkacs:'hungaria',spinka:'hungaria',chernobyl:'ukraina',rachmas:'ukraina',skver:'ukraina',boston:'ukraina',pittsburgh:'polin',lelov:'polin',
 karlin:'lita',pinsk:'lita',slonim:'lita',ashlag:'polin',
 edot:'maghreb',sf:'polin',religious:'eretz',haredidati:'eretz',modern:'eretz',haredi:'lita',sephyeshiva:'yerushalmi',eretz:'eretz',israel:'eretz'};
A.lookKey=function(id){
 if(LOOKS[id])return id;
 if(MAP[id])return MAP[id];
 var c=OR.community&&OR.community(id);
 return c&&c.parent&&MAP[c.parent]||c&&({africa:'maghreb',bavel:'bavel',teiman:'teiman',sfarad:'sfarad',hodu:'hodu',ashkenaz:'lita',hasidut:'polin',eretz:'eretz'})[c.group]||'eretz'
};
A.look=function(id){var k=A.lookKey(id);return Object.assign({key:k},LOOKS[k])};


/* ---------- האור לפי השעה ---------- */
var SKY=[ /* עליון, אמצע, אופק */
 ['night','#0a1130','#182556','#2f3f78'],
 ['alot','#1b2a5c','#5a5590','#e09b83'],
 ['netz','#4d86bd','#f2b78c','#ffe0a6'],
 ['day','#4aa0d8','#a6dcf0','#eef9f4'],
 ['gold','#4f8fc0','#f3c388','#ffe3a4'],
 ['shkia','#383a78','#b4577a','#ff9f62'],
 ['tzet','#121a45','#2c3370','#6a4f86']
];
function skyAt(m,z){
 var K=[[z.alot-20,0],[z.alot+12,1],[z.netz+4,2],[z.netz+75,3],[z.shkia-80,3],[z.shkia-14,4],[z.shkia+8,5],[z.tzet+6,6],[z.tzet+60,0]];
 var a=K[0],b=null,i;
 if(m<=K[0][0]||m>=K[8][0])return {c:SKY[0].slice(1),n:1,g:0};
 for(i=0;i<K.length-1;i++)if(m>=K[i][0]&&m<=K[i+1][0]){a=K[i];b=K[i+1];break}
 var p=(m-a[0])/((b[0]-a[0])||1),A1=SKY[a[1]],B1=SKY[b[1]];
 var N=[1,.72,.16,0,.1,.5,.86],G=[0,.35,.7,0,.75,.6,.1];
 return {c:[1,2,3].map(function(j){return mix(A1[j],B1[j],p)}),n:N[a[1]]+(N[b[1]]-N[a[1]])*p,g:G[a[1]]+(G[b[1]]-G[a[1]])*p}
}
A.sky=skyAt;



/* ---------- ציורים ----------
   צוירו במיוחד לסידור. img/p ציור רחב, img/t קטן */
var blobs={};
/* בתצוגה מקדימה הציורים מגיעים באריזה אחת. באפליקציה עצמה אלה קבצים רגילים */
var asked={},GIF='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7#';
/* שתי חבילות בכל רגע, והאחרונה שביקשו קודם: מה שהאדם רואה עכשיו מגיע ראשון */
var line=[],busy=0;
function chunk(n){if(asked[n]===2)return;var i=line.indexOf(n);if(i>=0)line.splice(i,1);asked[n]=1;line.push(n);if(line.length===1&&!busy)setTimeout(pull,50);else pull()}
function pull(){while(busy<2&&line.length){(function(n){busy++;asked[n]=2;var s=document.createElement('script'),end=function(){s.remove();busy--;pull()};s.src='img'+n+'.js';s.onload=function(){end();OR.pics()};s.onerror=function(){end();setTimeout(function(){asked[n]=0;chunk(n)},4000)};document.head.appendChild(s)})(line.pop())}}
var U=OR.url=function(p){var b=OR.bundle;if(!b)return p;if(!b[p]){var n=OR.picMap&&OR.picMap[p];if(n==null)return p;chunk(n);return GIF+p}if(!blobs[p]){var r=atob(b[p]),u=new Uint8Array(r.length),i;for(i=0;i<u.length;i++)u[i]=r.charCodeAt(i);blobs[p]=URL.createObjectURL(new Blob([u],{type:'image/webp'}));b[p]=1}return blobs[p]};
/* הציור הקבוע של קהילה: כל אחת מקבלת ציור משלה מתוך עולם הבית */
/* לחצרות החסידות יש ציור משלהן: המקום, לא האדם */
var COURT={breslov:1,chabad:1,gur:1,belz:1,vizhnitz:1,satmar:1,sanz:1,bobov:1,karlin:1,slonim:1};
LOOKS[A.lookKey('morocco')].more.push('story-village');LOOKS[A.lookKey('syria')].more.push('story-aleppo');LOOKS[A.lookKey('yemen')].more.push('story-yemen');
var OWN={aleppo:'story-aleppo',baladi:'story-yemen'};
/* הציור שבראש מסך היום: ביום מיוחד הציור של היום. בערב שבת, לאישה ציור של הדלקת נרות ולגבר שולחן שבת. בשאר הימים הבית או החסידות */
var DAYP=[[/חנוכה/,'story-hanukkah'],[/^(ערב )?(פסח|חול המועד פסח|שביעי של פסח)$/,'story-pesach'],[/סוכות|הושענא/,'story-sukkot'],[/^(שושן )?פורים$/,'story-purim'],[/שבועות/,'story-shavuot'],[/ראש השנה/,'story-rosh-hashana'],[/תשעה באב/,'story-tisha-bav']];
A.today=function(me,d,n){var i,ev=d.events||[];for(i=0;i<DAYP.length;i++)if(ev.some(function(e){return DAYP[i][0].test(e)}))return DAYP[i][1];
 if(d.erev&&n.min>=n.z.chatzot&&n.iso===d.iso)return me.g==='f'?'story-mother-candles':'story-shabbat-table';return A.face(me.court||me.father)};
A.face=function(id){if(COURT[id])return 'court-'+id;if(OWN[id])return OWN[id];var L=LOOKS[A.lookKey(id)],c=OR.community&&OR.community(id);if(c&&c.pic)return c.pic;if(LOOKS[id]||MAIN[id])return L.p;var a=L.more;return a[hash(id)%a.length]};
var MAIN={morocco:1,tunisia:1,egypt:1,iraq:1,kurdistan:1,syria:1,iran:1,bukhara:1,caucasus:1,yemen:1,ethiopia:1,india:1,turkey:1,italy:1,jerusalem:1,yekke:1,litvak:1,poland:1,hungary:1,russia:1,breslov:1,chabad:1,gur:1,belz:1,religious:1};
/* צבעי הציורים, נכתב על ידי data-src/art/tints.py */
var TINT='alley:975876 apple:a74a76 aram:963a75 ark:852842 attic:853853 b-bavli:976a74 b-psalms:647975 b-t1:7795a9 b-t10:ba8b96 b-t11:a74a74 b-t12:ba8b97 b-t13:c96b86 b-t14:b97a86 b-t15:a97a96 b-t16:b97c94 b-t17:b96a75 b-t18:c86a76 b-t19:568367 b-t2:899a97 b-t20:985985 b-t21:855765 b-t22:757766 b-t23:986a96 b-t24:ca9a74 b-t25:a98975 b-t26:ca7a95 b-t28:ba7b97 b-t29:678987 b-t3:b99da7 b-t30:974a86 b-t31:b86b74 b-t32:768656 b-t33:964865 b-t34:876554 b-t35:766865 b-t36:a97a74 b-t37:b97b86 b-t38:976975 b-t39:964964 b-t4:c88c85 b-t5:ba9a86 b-t6:997a96 b-t7:546865 b-t8:a98a87 b-t9:a98975 b-yeru:988976 babylon:b96a85 barmitzva:778766 bavel:b85b85 birches:874973 blossom:a86984 booties:c98da9 breach:ba9b96 brocade:554664 c-arch:987a87 c-bee:cbbba8 c-olive:ca8a86 c-rain:99aca7 c-rainbow:cba997 c-study:a74c96 camp:ca8b85 candlebook:974754 caravan:ca7b85 chabad:875865 chuppa:a85b86 court-belz:a99a87 court-bobov:555644 court-breslov:875987 court-chabad:865754 court-gur:a99a87 court-karlin:a98876 court-sanz:877765 court-satmar:986875 court-slonim:a88755 court-vizhnitz:988766 cradle:876765 dawn:cbadb8 desk:a84b85 door:854976 dusk:98aa99 elijah:865865 eretz:ba7b97 feast:655a86 fieldgate:c96973 galitzia:875874 gardenparty:965a76 harpblossom:da8b86 harpnight:878986 harpstream:ba8a97 havdala:766a86 hills:b97b85 inkbooks:a88854 italia:b85a86 lakeharp:987864 lectern:b86b86 letter:765975 lita:655743 maghreb:b85b98 memory:976a75 menorah:533742 mezuza:555445 newhome:a86b97 nightgrove:557865 nightwindow:334655 nile:ca7b95 niletable:987864 noon:db9ca8 oillamp:556743 omer0:555a74 omer1:465686 omer2:aa6b72 omer3:345346 omer4:367677 omer5:754964 omer6:366b83 omer7:a66a65 oud:b86a63 oven:976a75 palm:899987 path:a85974 platter:964a74 polin:a86875 port:b99a77 press:865864 printer:864643 pushka:643743 qamariya:964753 readers:975754 rinus:c96b87 rosecourt:b97a97 ruins:347556 s-animals:ca7ca6 s-av:baabaa s-birds:ddcba8 s-chanuka:a99a98 s-havdala:889b98 s-kippur:cb9cb9 s-lag:688a87 s-light:a88b97 s-lights:ba9ca8 s-memory:ca9c97 s-omer:b98ca7 s-pesach:cb9da8 s-purim:ca8c98 s-rosh:db9c97 s-sea:ccdabb s-shabbat:ca9b97 s-shavuot:cb9b97 s-shvat:db9b97 s-simchat:cbaba8 s-sukkot:ba8ca7 s-tammuz:988b98 s-trees:ba7ba6 s-wall:ccbca8 sahel:cb9c95 scholar:544532 scrolldesk:b85b74 sewing:854a76 sfarad:b94b96 shabbat:963a74 sheaves:b87b74 shoe:753853 shofar:864a87 shul:a75853 shushan:c99a86 skywindow:667766 snowwalls:88a878 spark:668866 story-aleppo:865876 story-brit:754864 story-desert:c98a75 story-emuna:666765 story-father-son:975986 story-hanukkah:443654 story-hospital-window:ba9986 story-kotel:a74a85 story-lost-found:976976 story-mother-candles:975654 story-orchard:885763 story-pesach:865a85 story-purim:875b86 story-rain:556853 story-rosh-hashana:a74975 story-shabbat-table:866a75 story-shavuot:999874 story-ship:a99666 story-study-night:543743 story-sukkot:853a64 story-tisha-bav:655654 story-tzedaka:654764 story-village:987a75 story-wedding:a88976 story-yemen:99a865 stream:b97a86 sunrise:b98a85 table:b87b75 tallitbooks:ca7a76 tear:877876 tefillin:a86644 teiman:a76a75 temple:bbbcb9 threebooks:753743 tish:864854 vineyard:987a85 walker:b98a85 wedding:9abba8 yerushalmi:ca7b95';
var tint={};TINT.split(' ').forEach(function(x){x=x.split(':');tint[x[0]]='background:linear-gradient(#'+x[1].slice(0,3)+',#'+x[1].slice(3)+')'});
A.pic=function(k,o){o=o||{};return '<img class="pic '+(o.cls||'')+'" src="'+U('img/'+(o.small?'t':'p')+'/'+k+'.webp')+'" alt="'+OR.esc(o.alt||'')+'"'+(tint[k]?' style="'+tint[k]+'"':'')+(o.eager?(o.small?'':' fetchpriority="high"'):' loading="lazy"')+' decoding="async">'};
/* סמל מצויר קטן על רקע שקוף: img/i */
/* כלי הכסף החיוורים הוחלפו בגרסה חמה ומוזהבת, שנראית גם בגודל קטן וגם על רקע בהיר */
var PIX={wash:'washgold',cup:'cupgold',candles:'candlesgold',havdala:'havdalagold'};
A.pi=function(k,s){k=PIX[k]||k;return '<img class="pi" src="'+U('img/i/'+k+'.webp')+'" width="'+(s||46)+'" height="'+(s||46)+'" alt="" decoding="async">'};
var SCENES={desert:['story-desert','b-t4','camp','stream','b-t3','caravan'],sea:['sahel','story-ship','b-t1','c-arch','port','s-sea'],river:['babylon','b-t14','nile','s-birds','harpstream'],ship:['b-t19','story-ship','port','s-sea'],snowvillage:['scholar','lita','snowwalls','polin'],village:['galitzia','walker','fieldgate','b-t33','hills'],
 citygate:['b-t37','newhome','eretz','door','s-wall'],jerusalem:['yerushalmi','b-t9','b-t25','eretz','s-wall','b-t12'],field:['sunrise','fieldgate','birches','s-animals','hills','noon'],wheat:['b-t31','sheaves','fieldgate','s-omer','s-shavuot'],orchard:['blossom','story-orchard','b-t13','c-bee','s-trees','s-shvat'],forest:['birches','polin','b-t28','harpblossom'],
 mountain:['b-t18','b-t5','b-t2','b-t20'],cave:['spark','b-t36','oillamp'],courtyard:['aram','maghreb','sfarad','rosecourt','alley'],beitmidrash:['lita','b-bavli','desk','lectern','c-study','scrolldesk','threebooks'],market:['b-t17','platter','apple','palm','s-shavuot'],road:['path','fieldgate','sunrise','walker','caravan'],
 night:['nightgrove','nightwindow','b-psalms','harpnight','skywindow'],vineyard:['b-t20','vineyard','rosecourt'],synagogue:['shul','ark','tish','s-simchat'],home:['shabbat','feast','table','havdala','oven','tablelamp']};
SCENES.home[5]='niletable';var last=[];
A.scene=function(k,seed,row){if(!k){var q=A.storyMan(seed);if(q){var st=(OR.sets.stories&&OR.sets.stories.byId[seed]||{}).t;return A.tell(st||'',q,seed)}}var a=SCENES[k]||SCENES.field,h=hash(seed||k),i,x;if(!row)return a[h%a.length];
 for(i=0;i<a.length;i++){x=a[(h+i)%a.length];if(last.indexOf(x)<0)break}last.push(x);if(last.length>5)last.shift();return x};
/* סיפור שבא מדף של אדם (from, או מזהה כמו levi-2) מקבל ציור מהעולם של אותו אדם */
A.storyMan=function(id){var S=OR.sets||{},P=S.people,s=S.stories&&S.stories.byId[id],m=/^(.+)-\d+$/.exec(id||'');return P&&(P.byId[s&&(s.from||(s.people||[])[0])]||m&&P.byId[m[1]])||null};
/* ---------- הציור שמתאים לאדם ----------
   לפי הסמל שלו: מה שלפני הקו מתאים לכל הדורות, ומה שאחריו רק לדורות המאוחרים */
var SP={tent:'camp b-t4',star:'nightgrove b-t22|skywindow',stars:'nightgrove b-t22|skywindow nightwindow',well:'caravan b-t30',ladder:'nightgrove b-t5|skywindow',tablets:'b-t5 b-t18',harp:'b-t9 harpnight harpstream harpblossom lakeharp b-psalms',lion:'b-t35',eagle:'b-t18 b-t5',dove:'s-birds c-arch',deer:'s-animals',fish:'b-t14 sahel nile',ox:'b-t12 fieldgate',ram:'b-t23',
 snake:'b-t18 b-t36',staff:'b-t4 b-t5',flame:'b-t7 s-lag',bush:'b-t18 b-t29',torch:'b-t7 s-lag',candle:'oillamp|candlebook attic memory',menorah:'temple|menorah',lamp:'oillamp|lita candlebook',lantern:'harpnight oillamp|lita',book:'b-t36 b-t38|c-study threebooks candlebook inkbooks tallitbooks',books:'b-t38|lita inkbooks threebooks press',scroll:'b-t36 b-t38|shushan',quill:'b-t36|inkbooks tallitbooks letter',alef:'b-t36|scrolldesk c-study',
 crown:'b-t10 b-t34|ark s-simchat',scales:'b-t37 b-t25|desk lectern',shield:'b-t21 b-t8',shofar:'b-t7|shofar',tree:'stream blossom s-trees',palm:'palm nile',vine:'b-t20 vineyard',olive:'c-olive hills',wheat:'b-t31 sheaves s-omer b-t16',pomegranate:'b-t17 s-trees',rose:'b-t30 rosecourt',lily:'b-t15',cedar:'hills b-t25',fig:'b-t17 s-shvat',mountain:'b-t18 b-t5',cave:'spark',stonedrop:'stream b-t30 b-t33',river:'babylon b-t14 nile b-t33 b-t6',
 sea:'b-t1 sahel s-sea b-t19|port',ship:'b-t19 b-t14 s-sea|port',bridge:'b-t33|italia',gate:'b-t37 b-t25 s-wall|door newhome',house:'hills yerushalmi|newhome shabbat galitzia',tower:'b-t22 s-wall b-t21',window:'c-arch hills|skywindow teiman',snow:'b-t29|snowwalls',rain:'c-rain',cloud:'b-t29 c-rain s-light',rainbow:'c-rainbow',sun:'b-t26 noon s-lights',moon:'nightgrove c-arch|nightwindow',sunrise:'sunrise dawn b-t26',key:'b-t39|door',coin:'b-t28|pushka platter',basket:'b-t17 b-t31 s-shavuot',
 cup:'b-t11|havdala s-havdala',bread:'oven b-t31|feast s-shabbat',oil:'oillamp b-t11 c-olive',thread:'b-t25|sewing',needle:'b-t25|sewing',shoe:'path b-t4|shoe',hammer:'b-t24',plow:'b-t12',wagon:'caravan path',bell:'b-t34 b-t3',heart:'s-light b-t30|tear',hand:'oven b-t11|pushka',map:'b-t5 path',bag:'b-t8 stream',note:'b-t9|lakeharp oud harpblossom',drum:'b-t2',spindle:'b-t25|sewing',spice:'b-t15|s-havdala',ring:'b-t30|wedding chuppa',chair:'b-t10|elijah',letter:'b-t39 b-t36|letter',
 field:'fieldgate sunrise b-t31',path:'path b-t4|walker',roof:'yerushalmi hills',garden:'blossom s-trees rosecourt',altar:'b-t3 temple',ark:'temple|ark shul',city:'b-t25 s-wall yerushalmi',reem:'fieldgate hills',wolf:'hills b-t18',donkey:'caravan path',mandrake:'b-t31 b-t15',choshen:'b-t3 temple',sword:'b-t21',camp:'b-t4 camp',coat:'camp caravan',pit:'b-t18 b-t23',chariot:'s-light b-t29',mantle:'b-t11 b-t18',jug:'b-t11 caravan',sling:'b-t8',spear:'b-t4 b-t21',trumpet:'b-t7 b-t4',raven:'stream',whale:'b-t19 s-sea',bee:'c-bee',anchor:'s-sea|port'};
var ERA_SC={adam:'field',avot:'desert',egypt:'desert',judges:'wheat',kings:'jerusalem',prophets:'mountain',return:'river',zugot:'jerusalem',tannaim:'courtyard',amoraim:'river',savoraim:'river',geonim:'river'},FLIP=/^(b-t(1|2|4|5|12|14|18|19|20|22|23|26|29|31|33|35)|path|hills|sunrise|dawn|noon|caravan|camp|stream|palm|nile|fieldgate|vineyard|blossom|s-(birds|sea|trees|animals|omer|light|lights)|nightgrove|sahel|sheaves|c-(rain|rainbow|olive|bee)|babylon)$/;
/* {k ציור, an בעל חיים על רקע שקוף, flip, pos}. אותו אדם מקבל תמיד אותו ציור, ושני אנשים כמעט אף פעם לא */
A.paint=function(p,seed,noAnimal){
 var h=hash((p.id||p.n||'')+(seed||'')),era=p.era||'recent',late=/geonim|rishonim|acharonim|recent/.test(era),k=p.pic,an=/^a-/.test(k||''),a;
 if(!k||an&&noAnimal){a=(SP[p.sym]||'').split('|');a=(late&&a[1]?a[1]+' '+a[0]:a[0]).split(' ').filter(Boolean);
  /* שלג ובתי עץ של ליטא לא שייכים לחכמי המזרח והמערב */
  if(late&&p.c&&p.c[0]&&WARM.test(p.c[0]))a=a.filter(function(x){return !/^(lita|galitzia|polin|snowwalls|birches)$/.test(x)});
  if(!a.length&&late&&p.c&&p.c[0]){var L=LOOKS[A.lookKey(p.c[0])];a=[L.p].concat(L.more)}
  if(!a.length)a=SCENES[ERA_SC[era]||'beitmidrash'];k=a[(h>>3)%a.length];an=false}
 return {k:k,an:an,flip:FLIP.test(k)&&h%2===1,pos:[34,46,58][h%3],bg:an?{k:BACK[h%BACK.length],pos:60}:null}};
var WARM=/^(morocco|tunisia|djerba|algeria|libya|egypt|iraq|syria|aleppo|damascus|kurdistan|iran|yazd|shiraz|hamadan|isfahan|kashan|tehran|mashhad|afghanistan|yemen|baladi|shami|aden|ethiopia|india|cochin|beneisrael|baghdadi|edot)$/;
var BACK=['sunrise','path','noon','yerushalmi','dawn','c-olive'];
/* ציור לסיפור מתוך מה שמסופר בו: שלג, באר, ספינה, גביע. used: ציורים שכבר הופיעו בדף */
var TELL=[[/ברית מילה|מוהל|סנדק|כיסא אליהו/,'story-brit elijah'],[/חנוכה|חנוכייה/,'story-hanukkah s-chanuka'],[/ליל הסדר|הסדר|פסח|מצה /,'story-pesach s-pesach'],[/סוכה|סוכות|אתרוג/,'story-sukkot s-sukkot'],[/פורים|המגילה/,'story-purim s-purim'],[/מתן תורה|שבועות/,'story-shavuot s-shavuot'],[/ראש השנה|ימים נוראים/,'story-rosh-hashana s-rosh'],[/תשעה באב/,'story-tisha-bav ruins'],[/הכותל|כותל המערבי/,'story-kotel'],
 [/אבידה|אבדה |ארנק|צרור כסף/,'story-lost-found'],[/חולה|חולים|הרופא|רופאים|ניתוח|החלים|נרפא/,'story-hospital-window'],[/שלג|קרח|קפוא/,'snowwalls'],[/ספינה|אונייה|אניה|הטביע|סערה בים/,'b-t19 port story-ship'],[/בלב ים|הים |ים סוף/,'b-t1 s-sea sahel b-t2'],[/באר|שואב|לשאוב/,'caravan b-t30'],[/גביע|כוס יין|יין/,'b-t11 b-t20'],[/כרם|ענבים|גפן/,'b-t20 vineyard'],[/מנורה|פך שמן|שמן זית|זיתים/,'temple c-olive oillamp'],[/בית המקדש|בית מקדש|המזבח|קרבן|קורבן|כהן גדול|לכהן/,'temple b-t3 b-t10'],[/משכן|ארון הברית/,'b-t3 b-t4'],
 [/חיט|קציר|אלומ|אלומות|שיבולים|גורן|לקט/,'b-t31 sheaves s-omer b-t16'],[/לחם|תנור|חלה|רעב|פת /,'oven b-t31'],[/ערב שבת|נרות שבת|לכבוד שבת|סעודת שבת|השבת/,'s-shabbat shabbat story-shabbat-table'],[/הדליקה נרות|נרות שבת|הדלקת נרות/,'story-mother-candles'],[/נר |נרות|הנר|אור קטן/,'oillamp candlebook memory'],[/חופה|חתונה|חתן|כלה |להינשא|התחתנ/,'chuppa wedding story-wedding'],[/נולד|תינוק|עריסה|ללדת|הולדת/,'cradle booties'],[/מערה|מערת/,'spark'],[/תפילין/,'tefillin'],[/שופר/,'shofar b-t7'],[/נבל|ניגון|לשיר|שירה|מזמור/,'b-t9 harpnight harpstream lakeharp'],
 [/מכתב|איגרת|אגרת|כתב לו/,'letter b-t39'],[/ספר תורה|קולמוס|לכתוב|כתב את/,'scrolldesk inkbooks b-t36'],[/בית המדרש|בית מדרש|תלמידים|ישיבה|למד /,'b-bavli desk story-study-night lectern c-study b-yeru'],[/עני |עניים|צדקה|מטבע|דינר|זהובים/,'story-tzedaka pushka b-t28 platter'],[/גמל|גמלים|שיירה/,'caravan'],[/צאן|כבש|רועה|טלה|גדי/,'b-t23 stream'],[/גשם|בצורת|עננים/,'c-rain story-rain'],[/מבול|קשת בענן|תיבה/,'c-rainbow b-t1'],[/אש |שריפה|מדורה|להבות/,'b-t7 s-lag'],[/מלחמה|חומה|נלחם|מצור|צבא/,'b-t21 b-t22 s-wall'],
 [/חלום|חלם|לילה|כוכבים|ירח/,'nightgrove b-t22 nightwindow'],[/פרעה|מצרים|היאור/,'nile palm'],[/בבל|נהר /,'babylon b-t14 bavel'],[/מדבר|אוהל|מחנה/,'camp b-t4 stream story-desert'],[/ירושלים|עיר הקודש|שער העיר|בשער/,'yerushalmi b-t25 b-t37 eretz'],[/גלות|חורבן|חרב הבית/,'ruins s-tammuz b-t32 story-tisha-bav'],[/הר |ההר|הרים|סיני/,'b-t18 b-t5'],[/אילן|עץ |עצים|פרי|פירות/,'s-trees b-t17 blossom story-orchard'],[/שדה|לחרוש|חרש/,'b-t12 fieldgate'],[/שכם|העיר |לעיר|חרבו/,'b-t37 s-wall b-t22 hills'],[/יד ביד|לקח את בנו|הבן שלו|אבא שלו|עם אביו|עם בנו/,'story-father-son'],[/דרך|הלך ברגל|בדרכים|נסע/,'path walker fieldgate']];
A.tell=function(text,p,seed,used){
 used=used||[];var h=hash(seed||text),late=!p||/geonim|rishonim|acharonim|recent/.test(p.era||'recent'),t=' '+OR.bare(String(text||''))+' ',c=[],i,OLD=/^(story-(brit|hanukkah|pesach|sukkot|purim|rosh-hashana|kotel|lost-found|hospital-window|mother-candles|shabbat-table|wedding|study-night|tzedaka|father-son|emuna)|candlebook|memory|letter|lectern|c-study|inkbooks|pushka|platter|walker|tefillin|booties|cradle|shabbat|havdala|s-shabbat|nightwindow|port|snowwalls|wedding|desk|b-t28)$/,free=function(k){return used.indexOf(k)<0&&(late||p.kind==='x'||!OLD.test(k)||/zugot|tannaim|amoraim/.test(p.era)&&/^(snowwalls|tefillin|s-shabbat|desk|lectern|cradle|wedding|pushka|port)$/.test(k))};
 for(i=0;i<TELL.length;i++)if(TELL[i][0].test(t)){c=TELL[i][1].split(' ').filter(free);if(c.length){c=c[h%c.length];used.push(c);return c}}
 for(i=0;i<8;i++){c=A.paint(p||{id:seed},(seed||'')+(i||''),1).k;if(used.indexOf(c)<0){used.push(c);return c}}
 c=SCENES[ERA_SC[p&&p.era]||'beitmidrash'].concat(BACK).filter(free);c=c[h%c.length]||'noon';used.push(c);return c};
A.hero=function(o,cls){if(typeof o==='string')o={k:o,an:/^a-/.test(o),bg:{k:'noon'}};
 function im(x){var h=A.pic(x.k,{eager:1,cls:x.flip?'fl':''}),y='object-position:50% '+(x.pos||42)+'%';return h.indexOf(' style="')>0?h.replace(' style="',' style="'+y+';'):h.replace('<img ','<img style="'+y+'" ')}
 return '<div class="pph '+(o.an?'pan ':'')+(cls||'')+'">'+(o.an?im(o.bg)+A.pic(o.k,{small:1,eager:1,cls:'ani'}):im(o))+'</div>'};
A.book=function(id){return /^t([1-9]|[1-3]\d)$/.test(id)&&id!=='t27'?'b-'+id:id==='psalms'||id==='t27'?'b-psalms':/^y/.test(id)?'b-yeru':/^(b|h)\d/.test(id)?'b-bavli':''};
/* האור של השעה על הציור: בלילה כחול עמוק, בזריחה ובשקיעה חם */
A.light=function(m,z){var s=skyAt(m,z);return {n:Math.round(s.n*100)/100,g:Math.round(s.g*100)/100,top:s.c[0],mid:s.c[1]}};

/* ---------- הסימן של אדם, לפי הדור שלו ----------
   ימי התנ״ך: חותם טין. חז״ל והגאונים: דיו על קלף. ראשונים: זהב בכתב יד מעוטר. אחרונים: כריכת עור.
   לשבטים דגל, בצבעים של במדבר רבה ב׳, ז׳. התמונות נבנות ב data-src/art/marks.py */
var ERAS={adam:'clay',avot:'clay',egypt:'clay',judges:'clay',kings:'clay',prophets:'clay',return:'clay',zugot:'parch',tannaim:'parch',amoraim:'parch',savoraim:'parch',geonim:'parch',rishonim:'illum',acharonim:'book',recent:'book'},
 FLAG={reuven:1,shimon:1,levi:1,yehudaav:1,yissachar:1,zevulun:1,dan:1,naftali:1,gad:1,asher:1,yosef:1,menashe:1,ephraim:1,binyamin:1};
A.TRIBES=['reuven','shimon','levi','yehudaav','yissachar','zevulun','dan','naftali','gad','asher','yosef','binyamin'];
A.kind=function(p){return FLAG[p.id]?'flag':ERAS[p.era]||'book'};
A.ERA_NAMES={adam:'מאדם עד אברהם',avot:'האבות והאימהות',egypt:'יוצאי מצרים והמדבר',judges:'השופטים',kings:'המלכים',prophets:'הנביאים',return:'שיבת ציון',zugot:'הזוגות',tannaim:'תנאים',amoraim:'אמוראים',savoraim:'סבוראים',geonim:'גאונים',rishonim:'ראשונים',acharonim:'אחרונים',recent:'הדורות האחרונים'};
OR.seal=function(p,o){
 o=o||{};var s=o.size||46,era=ERAS[p.era]?p.era:'recent',kind=A.kind(p),h=hash(p.id||p.n||''),small=s<58,sym=p.sym&&(!OR.sym||OR.sym.has(p.sym)),c=p.c&&p.c[0],lk=c?A.lookKey(c):'',bg=[],pic=!o.sym&&p.pic,an=/^a-/.test(pic||'')&&(kind!=='flag'||s<80),z,u=function(n){return 'url('+U('img/seal/'+n+'.webp')+')'},inn='';
 if(kind==='flag'&&!an)pic='';
 if(!pic||an){
  /* שפת החומר */
  var m=kind==='flag'?'m-t-'+p.id:kind==='illum'?'m-rishonim'+h%6:kind==='book'?'m-'+(lk&&lk!=='eretz'?'b-'+lk:'x'+h%6):'m-'+era+h%2;
  if(!an&&sym&&kind!=='parch'){z={clay:small?68:58,flag:small?66:52,illum:small?64:52,book:small?56:43}[kind];
   bg.push(u((kind==='clay'?'c-':'s-')+p.sym)+(kind==='flag'?' 50% 40%':kind==='book'?' 45% 50%':' 50% 50%')+'/'+z+'% no-repeat')}
  if(kind==='book'&&!small)bg.push(u('f-'+(era==='recent'?'recent':'acharonim'))+' center/100% no-repeat');
  if(!an||kind==='flag')bg.push(u(m)+' center/100% no-repeat')}
 if(pic)inn='<img class="mi'+(an?' an':'')+'" src="'+U('img/t/'+pic+'.webp')+'" alt="" loading="lazy" decoding="async">';
 else if(!sym)inn='<i style="font-size:'+Math.round(s*(small?.42:.36))+'px">'+OR.esc((p.s||p.n||'').replace(/^(חכם|רבי|הרב|רב|רבנו|רבן|מרן|הרבנית) /,'').charAt(0))+'</i>';
 else if(kind==='parch')inn=OR.sym.svg(p.sym,{size:Math.round(s*(small?.62:.56))});
 return '<span class="seal mk mk-'+kind+(pic&&!an?' mk-pic':'')+(small?' mk-s':'')+'" style="width:'+s+'px;height:'+s+'px'+(bg.length?';background:'+bg.join(','):'')+'" aria-hidden="true">'+inn+'</span>'
};
/* הפס שמתחת לציור: אבן חצובה, קלף, גפן זהב, או עור הבית של אותו צדיק */
A.strip=function(p){var k=A.kind(p),L=k==='book'?'img/band/'+A.lookKey(p.c&&p.c[0]||(OR.me?OR.me().father:'eretz'))+'.webp':'img/seal/st-'+({flag:'stone',clay:'stone',parch:'parch',illum:'illum'})[k]+'.webp';
 return '<div class="est est-'+k+'" style="background-image:url('+U(L)+')" aria-hidden="true"></div>'};
A.houseSeal=function(id,s){var k=A.lookKey(id);return '<span class="seal hsl" style="width:'+s+'px;height:'+s+'px;background:url('+U('img/seal/d-'+k+'.webp')+') center/100% no-repeat" aria-hidden="true"><i style="background-image:url('+U('img/t/'+A.face(id)+'.webp')+')"></i><u style="background-image:url('+U('img/seal/r-acharonim.webp')+')"></u></span>'};
})();
/* כשחבילת הציורים השנייה מגיעה, תמונות שעוד לא נטענו מקבלות את הכתובת הנכונה */
OR.pics=function(){[].forEach.call(document.images,function(i){var m=(i.getAttribute('src')||'').match(/^(?:data:image\/gif[^#]*#)?(img\/.*)/);if(m&&OR.bundle[m[1]])i.src=OR.url(m[1])});
 [].forEach.call(document.querySelectorAll('[style*="#img/"]'),function(e){if(e===document.documentElement){var v=e.style.getPropertyValue('--band').match(/#(img\/[\w.\/-]+)/);if(v&&OR.bundle[v[1]])e.style.setProperty('--band','url('+OR.url(v[1])+')');return}var b=e.style.backgroundImage,m=b.match(/#(img\/[\w.\/-]+)/);if(m&&OR.bundle[m[1]])e.style.backgroundImage='url('+OR.url(m[1])+')'})};

