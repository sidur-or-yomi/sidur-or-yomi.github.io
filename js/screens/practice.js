/* תרגול באיורים: איך מתעטפים בטלית ואיך מניחים תפילין, כריכה אחר כריכה והשוואת מנהגים.
   מוצג בתוך guide/<id> (tallit, tallit-katan, tefillin, tefillin-time, tefillin-wraps) דרך OR.guidance.open(id).
   האיורים ב־img/guide. לימוד בלבד; הבחירה כאן אינה משנה את הנוסח. */
(function(OR){
'use strict';
const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const link=(s,label,cls)=>'<a href="#'+safe(s)+'" class="'+cls+'">'+label+'</a>';
const riteLabels={edot:'עדות המזרח',ash:'אשכנז',sf:'נוסח ספרד',chabad:'חב״ד'};
const known=id=>Object.prototype.hasOwnProperty.call(riteLabels,id);
let household='',selection='',i=0,page='',study=null;
const rite=()=>selection||household||'sf',eastern=()=>rite()==='edot',female=()=>OR.me().g==='f';
const HandGuide=(()=>{
 let side='left',way='',custom='';
 const br='#7d5239',dark='#171e24';
 const green='#145954',ivory='#fff9ec';
 const face=()=>side==='left'?'שמאל':'ימין';
 const turn=()=>way||(['edot','chabad'].includes(rite())?'out':'');
 const path=(d,fill='none',stroke='none',w=1.7,extra='')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" ${extra}/>`;
 const line=(d,color=br,w=1.5,extra='')=>path(d,'none',color,w,extra);
 const box=(x,y,w,h,color=dark,r=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}" rx="${r}"/>`;
 const dot=(x,y,r,fill)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
 const desc=(x,y,s,size=15,color=green)=>`<text x="${x}" y="${y}" direction="rtl" font-weight="bold" text-anchor="middle" font-size="${size}" fill="${color}">${s}</text>`;
 const mark=(x,y,s)=>dot(x,y,10,green)+`<text x="${x}" y="${y+5}" font-weight="bold" font-size="14" fill="white" text-anchor="middle" direction="ltr">${s}</text>`;
 const mirror=s=>`<g transform="translate(360 0) scale(-1 1)">${s}</g>`;
 const wear=s=>side==='right'?mirror(s):s;
 const pointer=(d,x,y)=>line(d,green,1.8)+dot(x,y,4,ivory)+dot(x,y,2.8,green);
 // Artwork is local and offline. Measurements below use the full, uncropped
 // registration of each watercolor. No text is ever mirrored or rasterized.
 let armView='on',bandMode='visible',objectChoice='arm',fingerStage='all',headView='both';
 const demoRite=()=>rite()==='sf'?(turn()==='in'?'ash':turn()==='out'?'edot':'sf'):rite();
 const presentation=(id,description,view,content)=>`<svg xmlns="http://www.w3.org/2000/svg" class="hgSketch" data-drawing="${id}" viewBox="${view}" role="img" aria-label="${safe(description)}" direction="ltr" stroke-linecap="round" stroke-linejoin="round" font-family="Or,Arial,sans-serif">${content}</svg>`;
 const plate=(kind,inner)=>'<div class="gpPlate '+kind+'">'+inner+'</div>';
 const paper=(pic,extra='')=>'<img src="'+OR.url('img/guide/'+pic+'.webp')+'" alt="" draggable="false" class="'+extra+'">';
 const inHand=()=>side==='right'?'gpRight':'gpLeft';
 const ink=(name,stops,vertical=false)=>`<linearGradient id="${name}" x1="0" y1="0" x2="${vertical?0:1}" y2="${vertical?1:0}">${stops.map((v,i)=>'<stop offset="'+i/(stops.length-1)+'" stop-color="'+v+'"/>').join('')}</linearGradient>`;
 const hideDefs=()=>'<defs>'+ink('gpReel',['#0c0d0e','#1c1e20','#363a3b','#232323','#181817','#080909'])+ink('gpBox',['#393b3c','#161819','#0a0a09'],true)+ink('gpCap',['#252426','#5b5956','#2a2b2b'])+'</defs>';
 const axis=(x,w=360)=>side==='right'?w-x:x;
 // Thumb on the right in the original palm-up view identifies the RIGHT
 // palm. Its mirror is used for the left hand. The frontal upper arm has
 // the opposite registration. Keep the lettering upright in both cases.
 const palmX=x=>side==='left'?1024-x:x;
 const palmClass=()=>side==='left'?'gpRight':'gpLeft';
 const mirrorAt=(content,w)=>side==='left'?'<g transform="translate('+w+' 0) scale(-1 1)">'+content+'</g>':content;
 const idTag=(x,y,w,text,color=green,n=15)=>box(axis(x)-w/2,y-15,w,23,'#fffaf0',7)+desc(axis(x),y+1,text,n,color);
 function compareItems(alt){
  const groups=[['cloth','טלית גדולה','בד רחב ובפינותיו ציציות. מי שמתעטף בטלית גדולה מתחיל בה.'],['arm','של יד','בית אחד חלק. משחילים את הזרוע בלולאת הרצועה.'],['head','של ראש','שלושה חריצים בין ארבעת התאים. הרצועה יוצרת היקף לראש.']];
  const i=Math.max(0,groups.findIndex(row=>row[0]===objectChoice)),x=[299,166,48][i];
  return plate('gpPair',paper('pair')+presentation(0,alt,'0 0 360 120',line('M'+(x-35)+' 114h70','#a0601b',3)))+
   switches('object','לבחירה באיור',groups,groups[i][0])+'<div class="gpMoment" aria-live="polite">'+groups[i][2]+'</div>'
 }
 function palms(alt){
  const selected=side==='left'?89:271;
  return plate('gpHands',paper('fore','gpLeftPalm')+paper('fore','gpRightPalm')+
    presentation(1,alt,'0 0 360 185',box(selected-78,147,156,30,green,14)+desc(selected,168,'מניחים על '+face(),17,'white')+
    desc(360-selected,168,side==='right'?'שמאל':'ימין',16,'#4f4639')))
 }
 // The entire visible base sits on the inner half of the biceps. For the
 // left arm in a frontal view, the wearer's torso is on the viewer's left.
 function upperBox(){
  const yod='<g data-arm-part="knot">'+path('M155 186Q147 181 143 189L146 202L151 204L156 198Z','url(#gpReel)','#111',.9)+
   path('M143 187L151 191L155 185L158 191L150 198L146 194Z','url(#gpCap)','#080808',1)+line('M147 191l4 2 4-5','#aca398',.6)+'</g>';
  const leather='<g transform="rotate(5 178 206)" data-arm-part="base">'+
   path('M153 180L204 180L204 231L201 235H152L151 231V186Z','#161619','#10100f',1.3)+
   path('M152 182L202 182V232H152Z','url(#gpCap)','#111213',.9)+
   line('M155 189H199V229H155Z','#b2a594',.85,'stroke-dasharray="2.2 2.9"')+
   box(153,179,50,10,'url(#gpReel)',1.4)+line('M155 180H201','#77716b',1)+
   path('M156 185L151 181H183L195 190V224H160L151 215Z','#111213','#090909',.85)+
   path('M151 181H185L195 190H160Z','url(#gpCap)','#161719',.7)+
   path('M185 181L195 190V224L185 215Z','#0a0b0c','#060708',.85)+
   box(151,181,34,34,'url(#gpBox)',.9)+line('M152 214V182H184','#636261',.85)+
   line('M186 215L194 223M186 183L194 190','#4b4b4a',.7)+yod+'</g>';
  return leather
 }
 function upper(alt,study=''){
  const close=!!study||armView==='detail',on=!!study||armView!=='bare',house=study||demoRite(),east=house==='edot',ch=house==='chabad',sf=house==='sf';
  const skinArea=path('M149 168 Q178 162 218 169 C223 191 219 224 207 247 Q182 252 154 246 Q143 210 149 168Z','#51ba96','#126452',1.65,'fill-opacity="'+(on?'.15':'.36')+'" data-arm-part="muscle"');
  const strap=path('M139 172 Q178 183 252 182 L251 195 Q190 197 140 185Z','url(#gpReel)','#101112',.6)+line('M141 174Q181 185 251 184','#686361',.7);
  const loop=sf?'':east?line('M205 186C220 168 228 192 212 193L204 189','#161719',6)+line('M207 184Q218 174 221 185','#7d796e',.9):
   line('M152 184C142 165 131 179 141 187L151 191','#151619',5)+line('M151 182Q142 170 138 178','#706e68',.9);
  const coils=ch&&close?'<g data-coils="maabarta">'+path('M139 161 Q181 190 249 139L249 150 Q191 194 139 170Z','url(#gpReel)')+
   path('M139 169Q180 190 251 159L252 170Q197 193 139 177Z','url(#gpReel)')+'</g>':'';
  const putOn=on?coils+strap+loop+upperBox():'';
  let labels='',art='';
  if(close){
   // Zoom about the middle on the horizontal axis, for either hand.
   art=putOn+pointer('M124 149H148L164 177',164,177)+pointer('M234 255H216L194 235',194,235)+pointer('M125 208H141L149 193',149,193);
   if(!sf)art+=east?pointer('M235 159L220 180',220,180):pointer('M128 168L140 176',140,176);
   labels=idTag(116,144,60,'מעברתא',green,10)+idTag(116,219,57,'קשר יו״ד',green,10)+idTag(232,267,61,'התיתורא',green,10)+
    (sf?'':idTag(east?248:110,east?155:176,49,'לולאה',green,10));
  }else{
   art=line('M134 159H256','#236254',1.25,'stroke-dasharray="4 5"')+
    skinArea+putOn+pointer('M288 93L260 105L223 170',223,170)+
    pointer('M269 292H229L191 297',191,297)+pointer('M239 160H269',239,160)+
    line('M134 209H84M96 199L84 209L96 219','#fff5df',7)+line('M134 209H84M96 199L84 209L96 219',green,3.7)+
    (on?pointer('M101 131H116L148 190',148,190):'')+pointer('M272 47H245L208 29',208,29);
   labels=idTag(299,48,61,'כתף')+idTag(300,88,96,'הקיבורת')+idTag(309,160,86,'קו אמצע',green,14)+
    idTag(301,279,104,'קפל המרפק',green,14)+idTag(67,241,120,'אל הגוף והלב',green,15)+(on?idTag(67,131,91,'קשר יו״ד',green,14):'')
  }
  return plate('gpArm '+inHand()+(close?' gpClose':''),paper('arm')+presentation(2,alt,close?'87 113 186 186':'0 0 360 360',hideDefs()+wear(art)+labels))
 }
 // Coordinates refer to the 1024 x 1536 master art. The three enumerations
 // are intentionally distinct. A leading/trailing passage is not a full turn.
 function forearm(alt,study=''){
  const id=study||rite(),east=id==='edot',ch=id==='chabad',all=!!study||bandMode==='visible',dir=study?(study==='ash'?'in':'out'):turn(),inward=dir==='in';
  const mapped=(x,y,t,n=45,c=green)=>desc(palmX(x),y,t,n,c);
  const sign=dir?(inward?-1:1):0;
  let inked='',type='';
  const badge=(y,x,t,kind='')=>{
   const special=kind!=='',col=special?'#875117':'#145954',cx=palmX(774);
   inked+=line('M'+(x+9)+' '+y+'L730 '+y,col,4);
   type+=dot(cx,y,34,col)+`<text x="${cx}" y="${y+16}" text-anchor="middle" direction="ltr" font-size="45" font-weight="bold" fill="#fff">${t}</text>`;
   if(kind)type+=mapped(911,y+14,kind,40,col)
  };
  function band(y,left,right,part,slant,number,half){
   const a=y+slant,b=y-slant,strap='M'+left+' '+(a-16)+' Q466 '+(y-3)+' '+right+' '+(b-16)+'L'+right+' '+(b+16)+'Q476 '+(y+29)+' '+left+' '+(a+16)+'Z';
   inked+='<g '+part+'>'+path( strap,'url(#gpReel)','#0e0c0b',2 )+line('M'+(left+2)+' '+(a-13)+' Q474 '+(y-1)+' '+(right-2)+' '+(b-13),'#5d5b55',2.7)+'</g>';
   badge(y,right,number,half||'')
  }
  if(east)band(1311,341,609,'data-passage="start"',sign*24,all?'1':'½','פתיחה');
  const lengths=ch?[[1301,340,609],[1210,335,620],[1136,331,622],[976,341,604],[899,354,586],[822,365,580],[747,372,573],[658,375,570]]:
   [[1222,335,620],[1134,330,622],[1046,332,613],[958,345,598],[870,357,585],[782,369,578],[694,373,570]];
  lengths.forEach(([y,l,r],i)=>{
   const half=ch&&(i===0||i===7);
   band(y,l,r,'data-turn="'+(i+1)+'" data-unit="'+(half?'half':'whole')+'"',sign*(half?22:10),half?'½':ch?i:i+1+(east&&all?1:0),half?'חצי':'')
  });
  if(east){
   const d=sign<0?'M568 625 Q466 600 360 510':'M377 625 Q485 590 613 470';
   inked+=line(d,'#171817',33,'data-passage="exit" stroke-linecap="butt"');
   if(all)badge(569,572,'9','מעבר');
   else type+=mapped(813,568,'אל כף היד',45,'#875117')
  }
  const arrow=!inward?'M411 1134H531L515 1124M531 1134L515 1145':'M531 1134H411L427 1124M411 1134L427 1145';
  if(dir)inked+=line(arrow,'#ffe6a4',6,'data-travel="'+dir+'"');
  inked+=line('M212 1207V719M179 760L212 719L245 760',green,10);
  if(ch)type+=mapped(821,1068,'רווח',43,'#823d0f');
  type+=mapped(183,1374,'מרפק',46)+mapped(190,501,'כף היד',46)+mapped(206,1269,'מתחילים',40);
  const selector=east&&!study?switches('count','מה לספור?',[['visible','פסים על היד'],['full','כריכות שלמות']],bandMode):'';
  const explanation=ch?'חצי, שתיים, רווח, ארבע וחצי. יחד שבע.':east?all?'1 הוא פס פתיחה. 2 עד 8 הן הכריכות השלמות. 9 מוביל לכף היד.':'שבע כריכות שלמות. בתחילת הדרך רואים גם פס חלקי.':'מתחילים ליד המרפק וממשיכים אל כף היד.';
  return selector+plate('gpFore '+palmClass(),paper('fore')+presentation(3,alt,'0 385 1024 1060',hideDefs()+mirrorAt(inked,1024)+type))+
   '<div class="gpMoment" aria-live="polite">'+explanation+'</div>'
 }
 function finger(alt,study=''){
  const stage=study?'all':fingerStage,ch=(study||rite())==='chabad',max=stage==='all'?3:Number(stage);
  const instructions=ch?['על הבסיס, ליד כף היד','על הפרק האמצעי','על הכריכה הראשונה בבסיס']:['על הפרק האמצעי','בבסיס, ליד כף היד','בבסיס, ליד הכריכה השנייה'];
  const order=ch?[201,129,201]:[129,192,227];
  let skinOverlay='',labels='';
  order.forEach((y,i)=>{
   const stop=max<i+1,tint=stop?'#705a46':green,hot=i+1===max&&stage!=='all';
   const left=y===129?447:444,right=y===129?508:509;
   const band='M'+left+' '+(y-14)+'Q474 '+(y-9)+' '+right+' '+(y-14)+'V'+(y+13)+'Q478 '+(y+18)+' '+left+' '+(y+13)+'Z';
   skinOverlay+='<g data-finger="'+(i+1)+'" data-place="'+(y===129?'middle':'base')+'">'+(stop?'':path(band,'url(#gpReel)',hot?'#ae6d13':'#141415',hot?3:1.5)+line('M'+(left+2)+' '+(y-11)+'q26 5 59 0','#777169',1.7))+'</g>';
   if(stop)return;
   const target=ch?i===1?718:i===0?231:728:i===1?236:728;
   const off=target>500?right:left,sy=i===2?275:i===1&&!ch?177:i===0&&ch?220:103;
   skinOverlay+=line('M'+off+' '+y+' L'+target+' '+sy,tint,4);
   const cx=palmX(target);
   labels+=dot(cx,sy,35,hot?'#905315':tint)+`<text x="${cx}" y="${sy+16}" text-anchor="middle" font-size="46" fill="white" font-weight="bold">${i+1}</text>`
  });
  const state=stage==='all'?(ch?'בסיס, אמצע, ושוב על הבסיס':'אחת באמצע ושתיים ליד כף היד'):instructions[max-1];
  return plate('gpFinger '+palmClass(),paper('fore')+presentation(6,alt,'0 0 1024 611',hideDefs()+mirrorAt(skinOverlay,1024)+labels))+
   (study?'':switches('digit','שלבי הכריכה',[['1','1'],['2','2'],['3','3'],['all','הכול']],stage))+
   '<div class="gpMoment" aria-live="polite">'+state+'</div>'
 }
 function headPlate(i,alt){
  const far=i===4&&headView==='both',rear=i===4&&headView==='back';
  const view=far?'0 0 990 495':rear?'0 0 495 408':i===5?'549 0 396 255':'495 0 495 408';
  const cap=path('M628 145Q645 80 701 69L789 69Q843 79 863 149L857 166Q821 84 786 87H706Q666 91 634 164Z','url(#gpReel)','#100f0f',2)+
   path('M638 145Q670 70 712 75M780 73Q833 77 854 150','none','#6a6461',2)+
   box(704,72,86,21,'url(#gpBox)',2)+line('M708 87H786','#958d83',1.5,'stroke-dasharray="5 4"')+
   path('M708 83L715 75H779L786 83V91H708Z','url(#gpReel)','#080808',1.3)+
   [0,1,2,3].map(n=>box(713+n*17.3,13,16.6,63,'url(#gpBox)',1.8)+
    line('M'+(715+n*17.3)+' 71V15h12','#7d766e',1.4)).join('')+
   line('M661 124Q688 100 713 108T760 106Q800 96 831 117','#9c550b',5)+line('M661 124Q688 100 713 108T760 106Q800 96 831 117','#ffdc6d',2.7)+
   line('M747 98V193','#ffedb4',3,'stroke-dasharray="5 6"')+dot(747,191,4,'#ffedb4');
  // Both tails leave the centre of the rear knot. They separate over
  // the shoulders towards the chest, not from the strap above each ear.
  const nape=path('M124 137Q174 179 242 201Q305 181 360 137L358 159Q305 204 244 226Q175 199 125 159Z','url(#gpReel)','#100f0f',2)+
   line('M126 143Q176 186 242 205Q306 183 358 142','#666159',2)+
   '<g data-head-part="tail-left">'+path('M242 213C200 229 184 261 172 288Q155 332 116 344L137 349Q168 347 192 296C207 265 215 247 247 233Z','url(#gpReel)','#10100e',1.6)+line('M236 219Q201 238 183 284Q159 337 129 343','#6d675d',1.6)+'</g>'+
   '<g data-head-part="tail-right">'+path('M238 219Q232 260 260 299Q302 357 355 349L370 341Q318 341 278 286Q253 247 258 218Z','url(#gpReel)','#10100e',1.6)+line('M245 237Q247 286 303 328','#67635e',1.6)+'</g>'+
   '<g data-head-part="knot" transform="rotate(7 243 214)">'+
   path('M218 192L268 196L264 219H259L261 239H235L236 223H218Z','url(#gpBox)','#0a0a09',2)+
   path('M216 192Q236 191 270 195L266 216L214 214Z','url(#gpReel)','#060606',1.8)+
   line('M218 195L267 198M239 219L258 220M239 221L240 236','#696760',1.6)+'</g>'+
   '<circle cx="243" cy="213" r="42" fill="none" stroke="#fff0bd" stroke-width="4"/>';
  const zoom=i===5?line('M682 114H595','#15594e',3)+dot(682,114,5,green)+box(554,121,108,28,'#fffaf1',9)+desc(608,142,'קו השיער',19):'';
  const badge=!far?'':box(655,421,186,56,'#fffaf1',15)+desc(748,461,'מלפנים',40)+box(148,421,186,56,'#fffaf1',15)+desc(241,461,'מאחור',40);
  const controls=i===4?switches('head','להגדלה',[['front','מלפנים'],['back','מאחור'],['both','ביחד']],headView):'';
  const label=i===5||far?alt:rear?'מבט מאחור. הקשר במרכז הגולגולת מעל לשקע שבעורף. ממנו יוצאות שתי רצועות וממשיכות אל החזה.':'מבט מלפנים. מרכז הבית בקו אחד עם הרווח שבין העיניים.';
  return controls+plate('gpHead '+(far?'gpBoth':rear?'gpBack':i===5?'gpLine':'gpFront'),paper('head')+presentation(i,label,view,hideDefs()+nape+cap+zoom+badge))
 }
 function removeOrder(alt){
  return plate('gpOff',paper('fore','gpOffPalm')+paper('pair','gpOffHead')+paper('pair','gpOffArm')+
    presentation(7,alt,'0 0 360 162',mark(302,128,1)+mark(180,128,2)+mark(58,128,3)+
     desc(302,157,'אצבע וכף')+desc(180,157,'של ראש')+desc(58,157,'של יד')+
     line('M248 129H232L238 123M232 129L238 135M128 129H112L118 123M112 129L118 135',green,2.2)))
 }
 function upperOptions(){
  return '<div class="hgAngles">'+arms()+switches('view','מה רואים',[['on','עם תפילין'],['bare','אזור השריר'],['detail','הבית והקשר']],armView)+'</div>'
 }
 function upperTip(){
  return '<div class="hgFingers"><b>איך מוצאים את הקיבורת?</b><p>מכופפים מעט את המרפק. מעבירים שתי אצבעות מקפל המרפק לכיוון הכתף וממששים היכן השריר מתחיל לבלוט. החלק הבשרני הבולט נקרא קיבורת.</p><p>'+(rite()==='chabad'?'לפי מדריך חב״ד משאירים יותר מרוחב שתי אצבעות מהמרפק.':'מרחק של כשתי אצבעות מהקפל הוא אומדן בלבד.')+' מוודאים שכל הבסיס על השריר הבולט. אם אין די מקום, מראים לרב את הזרוע ואת התפילין לפני ההנחה.</p></div>'
 }


 function diagram(i){
  const description=[
   'בית של יד חלק ובית של ראש מחולק לארבעה תאים.',
   'כפות הידיים פונות מעלה. מסומנת זרוע '+face()+' שלך.',
   'זרוע '+face()+' של המניח. '+(armView==='detail'?'התעלה בצד הכתף וקשר היו״ד בצד הגוף, צמוד לבית.':(armView==='bare'?'השטח הירוק מראה את הבשר הבולט בחצי הזרוע הסמוך למרפק.':'כל הבסיס על האזור הירוק של השריר, בין הקפל לאמצע הזרוע. מטים מעט כלפי הגוף.')+(rite()==='chabad'?' לפי מדריך חב״ד, מעט יותר משתי אצבעות.':' שתי אצבעות הן אומדן בלבד.')),
   'אמת יד '+face()+'. '+(rite()==='chabad'?'מתחילים במרפק בחצי כריכה. אחריו שתיים צמודות, רווח, ארבע שלמות וחצי באלכסון אל גב כף היד. שמונה פסים מצטרפים לשבע כריכות.':rite()==='edot'?'שמונה פסים גלויים כשהכף פונה למעלה. פס פתיחה חלקי ואחריו שבע כריכות שלמות. הקטע התשיעי ממשיך אל כף היד.':'שבע כריכות שלמות מן המרפק ועד שורש כף היד.'),
   'מול הפנים הבית ממורכז מעל קו השיער. מאחור הקשר באמצע, על הגולגולת.',
   'כל בסיס הבית מונח מעל קו תחילת השיער המקורי.',
   'האצבע האמצעית של יד '+face()+'. שתי כריכות על החלק הסמוך לכף וכריכה אחת באמצע.',
   'סדר החליצה מתחיל בכריכות האצבע, ממשיך בשל ראש ומסתיים בשל יד.'
  ][i];
  return [compareItems,palms,upper,forearm,a=>headPlate(4,a),a=>headPlate(5,a),finger,removeOrder][i](description)
 }
 function steps(){
  if(custom!==rite()){way='';fingerStage='all';bandMode='visible';custom=rite()}
  const id=rite(),edot=id==='edot',ch=id==='chabad',one=ch||eastern();
  const shown=true;
  const rule=one?'ברכת של יד פוטרת גם את של ראש. מהדקים בלי ברכה נוספת.':'אחרי שממקמים ולפני ההידוק מברכים ״עַל מִצְוַת תְּפִלִּין״. מהדקים ואומרים ״ברוך שם כבוד מלכותו לעולם ועד״ בלחש.';
  const posture=edot?'במנהג המודגם יושבים להנחת של יד. ':ch?'לפי מדריך בית חב״ד עומדים. ':id==='ash'?'במנהג המודגם עומדים. ':'יושבים או עומדים לפי מנהג הבית. ';
  const intent=one?'מכוונים שהברכה תחול גם על של ראש. ':'';
  const quiet=one?'ממשיכים':'חוץ מהברכה של ראש, ממשיכים';
  const preview=false,warning="";
  const first=shown?['מברכים, מהדקים וכורכים','כשהבית מונח על השריר והלולאה עדיין רפויה, '+intent+'מברכים ״לְהָנִיחַ תְּפִלִּין״. מיד מושכים את הרצועה עד שהבית יציב. '+quiet+' בלי לדבר עד הידוק של ראש.','book/sa1/25/8','שעת הברכה · כ״ה, ח׳',true,rule]:
   [preview||ans.mode==='stop'||ans.state.known?'לימוד בלבד':'שעת ההנחה',warning,'book/sa1/30/1','זמן ההנחה · ל׳, א׳',false];
  const second=shown?[one?'מהדקים בלי ברכה נוספת':'מברכים לפני ההידוק',rule+' אם היה הפסק בדיבור, מבררים מה הדין לפני שמברכים שוב.','book/sa1/25/5','הברכות · כ״ה, ה׳',true]:[...first];
  return [
   ['מהן תפילין ומה מוציאים קודם?','מי שנוהג להתעטף בטלית גדולה מוציא אותה ומתעטף בה תחילה. הטלית היא בגד רחב. בכל אחת מארבע הפינות קשורה קבוצת חוטים שנקראת ציצית.','book/sa1/25/1','שולחן ערוך כ״ה, א׳ · טלית תחילה'],
   ['על איזו זרוע מניחים?','מי שכותב ועושה את מלאכתו בימין מניח על זרוע שמאל. מי שכותב ועושה הכול בשמאל נקרא איטר ומניח על זרוע ימין.','book/sa1/27/6','שולחן ערוך כ״ז, ו׳ · יד ההנחה'],
   ['של יד · מעט פנימה אל הלב',posture+'מפשילים את השרוול ומשחילים את היד בלולאת הרצועה. מניחים את כל הבסיס על עור חשוף, על השריר הבולט בחצי הזרוע הקרוב למרפק. מטים את הבית מעט פנימה אל הגוף, כך שכשמכופפים את הזרוע כלפי מטה הבית פונה אל הלב. עדיין לא מהדקים.','book/sa1/27/1','שולחן ערוך כ״ז, א׳ · מקום של יד'],
   first,
   ['של ראש · מעל קו השיער','עומדים ומוציאים את של ראש. מעבירים את לולאת הרצועה מעל הראש, כשהבית מלפנים והקשר מאחור. ממקמים את הבית במרכז, בקו ישר מעל הרווח שבין העיניים. כל הבסיס מעל קו השיער המקורי, גם אם השיער נסוג.','book/sa1/27/9','שולחן ערוך כ״ז, ט׳ · מקום של ראש'],
   second,
   ['שלוש כריכות על האצבע','אחרי הידוק של ראש חוזרים לרצועה של יד. כורכים על האצבע האמצעית, שנקראת גם אַמָּה. בסיס האצבע הוא החלק הקרוב לכף היד. הפרק האמצעי נמצא בין שני קווי הקיפול הבאים.','book/sa1/27/8','שולחן ערוך כ״ז, ח׳ · כריכות האצבע'],
   ['בסוף התפילה · איך חולצים?','בסיום שחרית של יום חול רגיל עומדים ומסירים את הכריכות מהאצבע. '+(edot?'לפי בן איש חי משחררים גם שתיים או שלוש כריכות מהאמה, כשהבית עדיין מהודק לזרוע. ':'')+'מסירים את של ראש בעמידה. '+(edot?'אחר כך יושבים, מתירים את שאר הכריכות ומסירים את של יד.':'לאחר מכן מתירים את שאר הכריכות ומסירים את של יד.')+' את הטלית מסירים בסוף.','book/sa1/28/2','שולחן ערוך כ״ח, ב׳ · סדר החליצה']
  ]
 }
 const sideNote='באיור בוחרים את הזרוע שעליה תניח את התפילין. הבחירה משנה רק את האיור. מי ששולט בשתי הידיים במידה שווה מניח על שמאל.';
 function wrapText(){
  if(rite()==='edot')return 'מתחילים ליד המרפק בפס פתיחה חלקי. אחריו כורכים שבע כריכות שלמות לכיוון שורש כף היד. סופרים רק סיבובים מלאים. מעבירים את המשך הרצועה בין האצבעות וממתינים עם כריכות האצבע עד אחרי הידוק של ראש.';
  if(rite()==='chabad')return 'מוסיפים שתי הקפות מעל המעברתא וסביב השריר. באמה מתחילים בחצי כריכה ליד המרפק, כורכים שתיים צמודות, משאירים רווח וממשיכים בארבע שלמות. מסיימים בחצי כריכה באלכסון אל גב כף היד. שמונה פסים מצטרפים לשבע כריכות. מקיפים את כף היד פעם אחת.';
  return 'כורכים מן המרפק לכיוון שורש כף היד. באיור סופרים שבע כריכות שלמות, כל סיבוב מלא הוא כריכה אחת. יש הנוהגים לספור שש שלמות ושני חצאים בקצוות. ממשיכים לפי מנהג הבית.'
 }
 const fingerText=(id=rite())=>id==='chabad'?'לפי מדריך בית חב״ד כורכים פעם אחת בבסיס האצבע, פעם אחת בפרק האמצעי ושוב בבסיס, על הכריכה הראשונה.':
  id==='edot'?'כורכים פעם אחת בפרק האמצעי ואחר כך פעמיים בבסיס. בזמן שלוש הכריכות על האצבע נוהגים לומר את פסוקי ״וארשתיך לי״.':'לפי קיצור שולחן ערוך כורכים פעם אחת בפרק האמצעי ואחר כך פעמיים בבסיס. יש גם סדרי כריכה אחרים. בסידור זה מובאים פסוקי ״וארשתיך לי״ לזמן כריכות האצבע.';
 const position='התיתורא היא הבסיס השטוח שנוגע בזרוע. המעברתא היא התעלה בבסיס שדרכה עוברת הרצועה. היא פונה לכתף, והקובייה פונה למרפק. הקשר הקטן שצורתו יו״ד צמוד לבית בצד הפונה ללב.';
 function strapGuide(id=rite()){
  const routes={
   edot:'בקשר ספרדי נפוץ היו״ד בפנים, ליד הגוף, ולולאת ההידוק בצד החיצוני של הבית. אחרי ההידוק פונים החוצה וחוזרים מתחת לזרוע לכיוון הגוף. ממשיכים מעבר למרפק אל האמה.',
   ash:'בקשר אשכנזי נפוץ היו״ד ולולאת ההידוק בצד הגוף. אחרי ההידוק מושכים את הרצועה פנימה ולמטה, לכיוון האמה. יש גם בני אשכנז שכורכים החוצה.',
   chabad:'בקשר חב״ד היו״ד ולולאת ההידוק בצד הגוף. אחרי ההידוק כורכים החוצה. שתי ההקפות הנוספות מעל המעברתא מצטרפות לרצועה הראשונה לצורת שי״ן על הזרוע.',
   sf:'נוסח ספרד לבדו אינו קובע את סוג הקשר. בקשר ספרדי נפוץ היו״ד בפנים ולולאת ההידוק בחוץ וכורכים החוצה. בקשר אשכנזי נפוץ שתיהן בפנים וכורכים פנימה. יש גם קשרים אחרים.'
  };
  return 'משחילים את הזרוע בלולאה הגדולה. הלולאה הקטנה שליד הבית היא לולאת ההידוק. דרכה מושכים את הרצועה הארוכה. קשר היו״ד נשאר צמוד לבית. '+routes[id]+' לפני הברכה מוודאים איזה קשר יש בתפילין שלך.'
 }
 function palmGuide(){
  if(rite()==='edot')return 'בהדגמה הספרדית מובילים את הרצועה משורש כף היד ישירות לאצבע האמצעית. אחרי שלוש הכריכות מחזירים את הרצועה על גב כף היד וכורכים סביב הכף. יש גם הנוהגים להעביר אותה בין האמה לאצבע המורה בדרך חזרה.';
  if(rite()==='chabad')return 'מן ההקפה שכבר עשינו סביב בסיס כף היד עוברים לאצבע האמצעית. אחרי שלוש הכריכות חוזרים לכף וכורכים את שאר הרצועה מעל אותה הקפה.';
  if(rite()==='ash')return 'בהדגמה האשכנזית מעבירים את הרצועה על גב כף היד לכיוון פנים הכף ומשם לאצבע האמצעית. אחרי שלוש הכריכות עוברים מאחורי הקמיצה, בין הקמיצה לזרת, וממשיכים על גב כף היד ומסביב לכף. יש גם מנהגים אחרים.';
  return 'במשפחות המתפללות בנוסח ספרד יש דרכים שונות לסדר את הרצועה על גב כף היד. את מסלול הרצועה מהאמה לאצבע ובחזרה לומדים לפי מנהג הבית.'
 }
 const back='ממקמים את הקשר באמצע החלק האחורי של הגולגולת, מעל השקע שבעורף. הוא נשאר על הראש ואינו יורד לצוואר. מעבירים את שני קצות הרצועה קדימה מעל הכתפיים, כשהצד השחור כלפי חוץ.';
 function refs(i,item){
  const id=rite(),edot=id==='edot',ch=id==='chabad';
  const printed={edot:['edot/9/3','edot/9/4'],chabad:['chabad/4/7','chabad/4/9'],ash:['ash/9/4','ash/9/9'],sf:['sf/3/4','sf/3/10']}[id];
  const source=(path,name)=>link('book/'+path,name,'textlink helpRef');
  const full=[
   [['t4/15/38','במדבר ט״ו, ל״ח · ציצית בכנפות הבגד'],['t5/6/8','דברים ו׳, ח׳ · יד וראש'],['sa1/32/1','שולחן ערוך ל״ב, א׳ · ארבע הפרשיות'],['sa1/32/38','ל״ב, ל״ח · מבנה הבתים'],['sa1/32/40','ל״ב, מ׳ · החריצים בשל ראש'],['sa1/25/6','כ״ה, ו׳ · של יד תחילה'],['sa1/25/11','כ״ה, י״א · מתי מוציאים של ראש'],['sa1/25/4','כ״ה, ד׳ · קריאת שמע ותפילה'],['sa1/31/1','ל״א, א׳ · שבת ויום טוב'],['sa1/31/2','ל״א, ב׳ · מחלוקת בחול המועד']],
   [['mb/29/25','משנה ברורה כ״ז, כ״ה · שליטה בשתי הידיים'],['mb/29/27','כ״ז, כ״ז · יד הכתיבה והמלאכה'],['sa1/27/2','שולחן ערוך כ״ז, ב׳ · צד הקשר'],['yy/32/20','ילקוט יוסף כ״ז, כ׳ · תפילין לזרוע השנייה']],
   [['sa1/27/2','כ״ז, ב׳ · קשר היו״ד'],['sa1/27/3','כ״ז, ג׳ · כיוון המעברתא'],['sa1/27/4','כ״ז, ד׳ · חציצה'],['sa1/25/11','כ״ה, י״א · ישיבה ועמידה'],['sa1/25/5','כ״ה, ה׳ · כוונת הלב והמחשבה']],
   [['sa1/25/5','שולחן ערוך ורמ״א כ״ה, ה׳ · ברכה אחת או שתיים'],['sa1/25/9','כ״ה, ט׳ · הפסק בדיבור'],['mb/27/38','משנה ברורה כ״ה, ל״ח · כריכות לפני של ראש'],['sa1/25/11','שולחן ערוך כ״ה, י״א · סדר נוסף'],['sa1/27/8','כ״ז, ח׳ · מניין הכריכות'],['kaf1/27/35','כף החיים כ״ז, ל״ה · חצאי כריכות'],['sa1/27/11','שולחן ערוך כ״ז, י״א · צד הרצועות']],
   [['sa1/27/10','כ״ז, י׳ · מרכז הראש והקשר'],['sa1/27/4','כ״ז, ד׳ · חציצה'],['mb/29/33','משנה ברורה כ״ז, ל״ג · הקצה הקדמי'],['mb/29/34','כ״ז, ל״ד · הגבול העליון'],['mb/29/35','כ״ז, ל״ה · הקשר בעורף'],['sa1/27/11','שולחן ערוך כ״ז, י״א · צד הרצועות']],
   [['sa1/25/8','שולחן ערוך ורמ״א כ״ה, ח׳ · לפני ההידוק'],['sa1/25/9','כ״ה, ט׳ · הפסק בדיבור'],['sa1/25/10','כ״ה, י׳ · דיבור לצורך התפילין'],['mb/29/33','משנה ברורה כ״ז, ל״ג · כל הבסיס מעל המצח'],['yy/32/2','ילקוט יוסף כ״ז, ב׳ · כשקו השיער נסוג']],
   [['mb/29/30','משנה ברורה כ״ז, ל׳ · סדרי הכריכה'],[printed[1],'סדר האצבע · סידור '+riteLabels[id]],['sa1/25/4','שולחן ערוך כ״ה, ד׳ · קריאת שמע ותפילה']],
   [['mb/30/5','משנה ברורה כ״ח, ה׳ · הסרת כריכות האצבע'],['mb/30/6','כ״ח, ו׳ · חליצה בעמידה'],['sa1/25/13','שולחן ערוך כ״ה, י״ג · זמן החליצה וראש חודש'],['sa1/25/1','כ״ה, א׳ · סדר בתיק']]
  ][i];
  if(i===0)full.push(['sa1/32/37','שולחן ערוך ל״ב, ל״ז · עור הבתים'],['sa1/34/1','ל״ד, א׳ · תפילין של רש״י'],['sa1/30/1','ל׳, א׳ · זמן ההנחה בבוקר']);
  if(i===2||i===3||i===5)full.push([printed[0],'הסידור · '+riteLabels[id]]);
  if(i===2)full.push(['mb/29/8','משנה ברורה כ״ז, ח׳ · לולאת ההידוק'],['kaf1/27/11','כף החיים כ״ז, י״א · מיקום הקשר והלולאה']);
  if(edot&&i===2)full.push(['yy/30/78','ילקוט יוסף כ״ה, ע״ח · מנהגים בהידוק היו״ד']);
  if(edot&&i===3)full.push(['yy/30/76','ילקוט יוסף כ״ה, ע״ו · שבע, של ראש, אצבע'],['yy/30/77','כ״ה, ע״ז · כיוון החוצה ופס הפתיחה'],['benish/63/15','בן איש חי, וירא ט״ו · שבע שלמות']);
  if(edot&&[3,6].includes(i))full.push(['yy/30/79','ילקוט יוסף כ״ה, ע״ט · מעבר לכף היד וסדר האצבע']);
  if(edot&&i===6)full.push(['benish/63/16','בן איש חי, וירא ט״ז · האצבע'],['edot/9/5','עדות המזרח · קדש והיה כי יביאך']);
  if(!ch&&i===6){
   full.push(['t15/2/21','הושע ב׳, כ״א · וארשתיך לי לעולם'],['t15/2/22','הושע ב׳, כ״ב · וארשתיך לי באמונה'],['md_t15/2/21','מצודת דוד להושע ב׳, כ״א · מהו דימוי האירוסין']);
   if(!edot)full.push([id==='ash'?'ash/9/10':'sf/3/11','פסוקי וארשתיך לי · סידור '+riteLabels[id]]);
  }
  if(i===7){
   if(edot)full.push(['benish/65/9','בן איש חי, חיי שרה ט׳ · שחרור חלק מהכריכות'],['kaf1/28/7','כף החיים כ״ח, ז׳ · חליצת של יד ואחריה הטלית'],['yy/33/4','ילקוט יוסף כ״ח, ד׳ · עלינו לשבח']);
   else full.push(['kitzur/10/20','קיצור שולחן ערוך י׳, כ׳ · חליצה וסדר הטלית']);
   full.push(['harav/32/7','שולחן ערוך הרב כ״ח, ז׳ · גלילת הרצועות']);
  }
  if(!ch&&!edot&&[2,5,6].includes(i))full.push(['kitzur/10/4','קיצור שולחן ערוך · י׳, ד׳']);
  if(i===2){
   full.push(['mb/29/2','משנה ברורה כ״ז, ב׳ · הקיבורת'],['mb/29/4','כ״ז, ד׳ · גבולות השריר והמחלוקת'],['sa1/32/44','שולחן ערוך ל״ב, מ״ד · התיתורא והמעברתא']);
   if(edot||eastern())full.push(['yy/32/1','ילקוט יוסף כ״ז, א׳ · כל הבסיס']);
   if(ch)full.push(['chabad/4/3','גבולות הקיבורת בסידור חב״ד']);
  }
  if(i===5&&!ch&&!eastern())full.push(['mb/27/21','משנה ברורה כ״ה, כ״א · ברוך שם אחרי ההידוק']);
  if(ch&&i===2)full.push(['chabad/4/2','מנהג נוסף בישיבה'],['harav/31/2','שולחן ערוך הרב · מקום הבית']);
  if(ch&&(i===3||i===6))full.push(['harav/31/12','שולחן ערוך הרב כ״ז, י״ב · הכריכות באמה ובאצבע']);
  const extra=i===2?'<p>האיור מדגים את ההנחה המקובלת לכתחילה כשיש מקום והקשר מתאים לזרוע. הגר״א מכשיר גם בגובה השריר שמעל אמצע הזרוע. מי שיש לו ספק במקום או בקשר של תפילין שאולות יברר את המקרה עם רב.</p>':i===3?'<p>יש הנוהגים להניח של ראש לפני שבע הכריכות. כיוון הכריכה ואופן ספירת ההקפות תלויים במנהג ובקשר.</p>':
   i===5?'<p>סדר הברכות מתייחס להנחה רגילה של שתי התפילין, בלי הפסק בדיבור. גם אם הופסקה ההנחה, אין להסיק מכאן שצריך לברך שוב.</p>':'';
  const variant=i===5&&item[4]&&id==='sf'&&!eastern()?'<p>בסידור ספרד שבספרייה ״ברוך שם״ נדפס מיד אחרי הברכה. תחילה מהדקים את התפילין של ראש, ורק אז אומרים ״ברוך שם״ בלחש.</p>':'';
  const credits=[
   [2,3,6].includes(i)&&'תו פיקוח חב״ד · המדריך להנחת תפילין, הידוק הרצועה וסדר כף היד',
   i===2&&'בית ההוראה · שתי אצבעות כאומדן',
   ch&&i===2&&'בית חב״ד · מקום הבית ודיני הנחת תפילין',
   ch&&[3,6].includes(i)&&'מנהג חב״ד · שולחן ערוך הרב כ״ז, הערות 24–26 במהדורה האנגלית',
   !ch&&i===3&&'בית ההוראה · ספירת הכריכות',
   edot&&[2,3,6].includes(i)&&'הרב מרדכי אליהו · מאמר מרדכי לימות החול, פרק ח׳',
   ch&&[2,3,6].includes(i)&&'בית חב״ד · סדר ההנחה',
   i===3&&'פניני הלכה · חפצי קודש ג׳, ו׳ · כיוון הכריכה'
  ].filter(Boolean);
  const credit=credits.length?'<p class="hgSmall">מקורות נוספים להדרכה: '+credits.map(safe).join(' • ')+'</p>':'';
  return `<details class="hgRefs"><summary>מנהגים ומקורות</summary>${extra}${variant}<div>${link(item[2],item[3],'textlink helpRef')}${full.map(([p,n])=>source(p,n)).join('')}</div>${credit}</details>`
 }
 function switches(kind,caption,values,selected){
  const group=values.map(([key,name])=>`<button type="button" data-hand="${kind}-${key}" aria-pressed="${key===selected}">${name}</button>`).join('');
  return `<div class="hgSwitch" role="group" aria-label="${caption}"><span>${caption}</span>${group}</div>`
 }
 const arms=()=>switches('side','זרוע ההנחה באיור',[['left','שמאל'],['right','ימין']],side);
 const expand=(title,body)=>'<details class="hgRefs"><summary>'+safe(title)+'</summary><p>'+safe(body)+'</p></details>';
 const howToTurn=()=>{
  if(!turn())return 'בוחרים את כיוון הכריכה לפי הקשר והמנהג שלמדת. לפני שבוחרים אין חץ באיור.';
  const out=turn()==='out',left=(side==='left')===out;
  return 'כף היד כלפי מעלה והאצבעות לפנים. בצד הגלוי של האמה מעבירים את הרצועה '+(left?'שמאלה':'ימינה')+(out?', לכיוון האגודל והרחק מהגוף.':', לכיוון הזרת ופנימה אל הגוף.')+' מקיפים מתחת לאמה וחוזרים לצד הגלוי.';
 };
 function direction(){
  const direction=turn(),buttons=switches('turn','לפי כיוון הקשר שלך',[['out','החוצה'],['in','פנימה']],direction);
  const custom=rite()==='chabad'?'לפי מנהג חב״ד':rite()==='edot'?'לפי ילקוט יוסף':'';
  const tip=custom?custom+' כורכים החוצה. '+(direction==='in'?'נבחרה הדגמה של כיוון אחר. ':''):'';
  return buttons+'<p class="hgSmall">'+safe(tip+howToTurn())+'</p>'+expand('איך יודעים באיזה כיוון לכרוך?','יוצאי ספרד ורבים מבני אשכנז כורכים החוצה. חלק מבני אשכנז כורכים פנימה. הכפתורים משנים את האיור בלבד. בודקים מראש עם מי שמכיר את הקשר שלך. אין להפוך את הבית כדי להתאים אותו לחץ.')
 }
 function previewOrder(){
  const [path,question]={
   edot:['edot/9/4','מתי משלימים את הכריכות על האצבע?'],
   ash:['ash/9/4','מה בא אחרי שבע הכריכות על הזרוע?'],
   sf:['sf/3/4','מה בא אחרי שבע הכריכות על הזרוע?'],
   chabad:['chabad/4/3','היכן נמצאת הקיבורת בזרוע?']
  }[rite()];
  return '<aside class="hgWatch"><b>'+safe(question)+'</b>'+
   link('book/'+path,'בסידור · '+safe(riteLabels[rite()]),'textlink helpRef')+
   '<p>לפני הפעם הראשונה מבקשים ממי שמכיר את מנהג הבית להתאים את הקשר לזרוע ואת הלולאה להיקף הראש, ולהראות את כיוון הכריכה.</p></aside>'
 }
 function caption(i){
  return [
   'של יד · בית חלק עם לולאה. של ראש · שלושה חריצים בין ארבעה תאים.',
   'מבט מהעיניים שלך · כפות הידיים כלפי מעלה',
   'זרוע '+face()+' של המניח, במבט מלפנים. '+(armView==='detail'?'תקריב של הבית והקשר.'+(rite()==='chabad'?' שתי הרצועות הנוספות מראות את המצב אחרי ההידוק.':''):'הירוק מסמן את אזור ההנחה המשוער.'),
   'כף יד '+face()+' פונה למעלה. '+(rite()==='chabad'?'מתחילים למטה, בחצי כריכה ליד המרפק. שני החצאים משלימים את השבע.':rite()==='edot'?'רואים שמונה פסים באמה. פס פתיחה חלקי ועוד שבע כריכות שלמות. הפס התשיעי מוביל אל כף היד ואינו כריכה נוספת.':'מתחילים בסימון 1 ליד המרפק.'),
   'הקו הזהוב מסמן את תחילת השיער. מאחור הרצועות יורדות מהקשר המרכזי.',
   'התיתורא, הבסיס השטוח, נשארת כולה מעל המצח.',
   'יד '+face()+' · סימון מקומות הכריכה על האצבע האמצעית',
   'מהאצבע לשל ראש, ובסוף של יד'
  ][i]
 }
 function sequence(rule){
  // The tour teaches the order before the blessing. No additional tap,
  // step or page change is needed to see what follows the first blessing.
  return `<div class="hgSequence"><h3>מכאן עד הסיום ברצף</h3><ol>
   <li><b>אמת היד</b> · ${wrapText()} שומרים את הצד השחור כלפי חוץ.${rite()==='edot'?'':' ממתינים עם כריכות האצבע.'}</li>
   <li><b>של ראש</b> · בעמידה מוציאים את של ראש. ממקמים במרכז, כל הבסיס מעל קו השיער המקורי והקשר מאחור על הגולגולת מעל השקע. ${safe(rule)}</li>
   <li><b>האצבע האמצעית</b> · ${fingerText()} כורכים את שאר הרצועה סביב כף היד לפי המנהג.</li>
  </ol></div>`
 }
 function render(i,item){
  const [heading,body,,,allowed,rule]=item;
  const pic=`<figure>${diagram(i)}<figcaption>${caption(i)}</figcaption></figure>`;
  const active=i===3||i===5;
  const manual=false;
  const notice='';
  const context=`<div class="hgTopic">לומדים מראש · ${safe(riteLabels[rite()]+notice)}</div>`;
  const shownTitle=active&&!allowed?(i===3?'איך כורכים על האמה?':'בודקים את גבול השיער'):heading;
  const title=`<h2>${safe(shownTitle)}</h2>`;
  const words=`<p${active&&!allowed?' class="hgCaution"':''}>${safe(body)}</p>`;
  const paragraph=text=>`<p>${safe(text)}</p>`;
  const learn='<p class="hgSmall">זהו תרגול בלבד. לפני ההנחה לומדים את הרצף עד הסוף. את הברכות אומרים בזמן המצווה לפי מנהג הבית.</p>';
  const east=rite()==='edot',ch=rite()==='chabad';
  let panel='';
  switch(i){
   case 0:panel=pic+words+
    '<p><b>תפילין</b> הן זוג קופסאות עור שחורות עם רצועות. כל קופסה נקראת <b>בית</b>. בתוכה ארבע פרשיות מהתורה הכתובות על קלף.</p>'+
    '<p><b>מוציאים תחילה את של יד</b> ומניחים על הזרוע. את של ראש משאירים בנרתיק עד ששל יד מהודק.</p>'+
    '<p class="hgSmall">לומדים את כל הסדר מראש בלי לברך. בפעם הראשונה כדאי לקבל הדגמה עם התפילין שלך.</p>'+
    expand('מתי מניחים ואיך ממשיכים בתפילה?','כאן לומדים הנחת תפילין של רש״י ביום חול בארץ ישראל. מתחילים בבוקר מזמן ״משיכיר״ לפי הלוח המקומי. אחרי הנחת של יד ושל ראש משלימים את כריכות האצבע וממשיכים בשחרית. קוראים קריאת שמע ומתפללים את תפילת העמידה עם התפילין. בשבת וביום טוב אין מניחים. בחול המועד המנהג הרווח בארץ הוא שלא להניח.')+
    '<details class="hgClips"><summary>מה כדאי לברר לפני הפעם הראשונה?</summary>'+previewOrder()+'</details>';break;
   case 1:panel=words+arms()+pic+`<p class="hgSmall">${sideNote}</p>`+
    paragraph('כותבים ביד אחת ועושים את רוב המלאכות בשנייה? יש בזה דעות שונות. מבררים מראש עם רב על איזו זרוע להניח.')+
    expand('איטר או תפילין שאולות','גם הקשר הקטן ליד הבית צריך להתאים לזרוע. בהחלפת זרוע, בתפילין שאולות או אם הרגלי הכתיבה השתנו, מבקשים הדרכה עם התפילין עצמן לפני הברכה.');break;
   case 2:panel=upperOptions()+pic+words+
    (armView==='detail'?paragraph(position):expand('איך מזהים את התיתורא, המעברתא והקשר?',position))+
    (armView==='detail'?'':'<p>מכוונים את תעלת הרצועה לכתף ואת הקובייה למרפק. מצמידים לבית את קשר היו״ד הקטן בצד הפונה ללב.</p>')+
    expand('מה ההבדל בין הקשר ללולאה ואיך מושכים?',strapGuide())+upperTip()+
    (east?expand('איך מצמידים את הקשר לפי הרב מרדכי אליהו?','אחרי ההידוק וחצי סיבוב מחזירים את הרצועה על הבית וכורכים אותה סביב הבית והיו״ד יחד. לפני הפעם הראשונה לומדים את התנועה עם מי שמכיר את הקשר שלך.'):
     ch?expand('היכן עוברות הכריכות הנוספות בחב״ד?','שתי ההקפות עוברות על אזור המעברתא שבבסיס וסביב השריר. משאירים את הקובייה עצמה פנויה ומוודאים שהיו״ד צמודה לבית.'):'')+
    '<p class="hgSmall">לפני הברכה מכוונים לקיים את המצווה, לזכור את ייחוד השם ואת יציאת מצרים ולכוון אליו את הלב והמחשבה.</p>';break;
   case 3:panel=pic+words+arms()+direction()+
    (allowed?learn:'')+'<p>אמת היד היא החלק שבין המרפק לכף היד.</p>'+
    (allowed?sequence(rule):paragraph(wrapText()));break;
   case 4:panel=pic+words+paragraph(back)+
    expand('מה פירוש ״בין העיניים״?','זהו קו דמיוני שעולה ממרכז הפנים אל הראש. משאירים את המצח כולו פנוי ומוודאים שהכיפה אינה מתחת לבסיס. המקום מתחיל בקו צמיחת השיער המקורי ומסתיים במקום שראשו של תינוק רך. אם קשה לזהות את הגבולות, מבררים מראש עם רב.');break;
   case 5:panel=pic+words+(allowed?learn:'')+
    paragraph('בודקים שגם הקצה הקדמי של הבסיס נשאר מעל המצח. מסתכלים על המקום שממנו השיער צמח, גם אם קווצות שיער נופלות על המצח.')+
    expand('מה בודקים לפני ההנחה הראשונה?','כשהרצועה מהודקת, הבית במרכז והקשר מאחור מעל השקע. אם הבית גולש אל המצח או שהקשר יורד לצוואר, מבקשים ממי שבקי בקשרים להתאים את הלולאה.');break;
   case 6:panel=pic+words+paragraph(fingerText())+
    (ch?'':'<blockquote class="gpVerse"><b>אחרי הידוק של ראש · הושע ב׳, כ״א–כ״ב</b><p>וְאֵרַשְׂתִּיךְ לִי לְעוֹלָם, וְאֵרַשְׂתִּיךְ לִי בְּצֶדֶק וּבְמִשְׁפָּט וּבְחֶסֶד וּבְרַחֲמִים. וְאֵרַשְׂתִּיךְ לִי בֶּאֱמוּנָה וְיָדַעַתְּ אֶת ה׳.</p></blockquote>')+
    expand('איך מגיעים לאצבע ואיך חוזרים לכף היד?',palmGuide())+
    (ch?'':expand('מתי אומרים ״וארשתיך לי״ ומה משמעות המילים?','רק אחרי הידוק של ראש, בזמן הכריכות על האצבע האמצעית. אלה פסוקים מהושע שמתארים קשר של נאמנות בין השם לישראל בדימוי של אירוסין. בסידור הם מופיעים בקטע ״בכריכת הרצועה על האצבע״.'))+
    paragraph('כורכים את שאר הרצועה סביב כף היד ותוחבים את הקצה מתחת לכריכה. ממשיכים בשחרית עם התפילין, ובכלל זה בקריאת שמע ובתפילת העמידה.')+
    (ch?expand('למה בסידור מופיע סדר אחר?','בסידור חב״ד שבספרייה מתחילים בפרק האמצעי ואחר כך כורכים פעמיים בבסיס. במנהג שהובא בשם הרבי הרש״ב חוזרים לבסיס אחרי הכריכה האמצעית. בשניהם יש שתי כריכות בבסיס ואחת באמצע.'):
     east?expand('מה בא אחרי ״וארשתיך״?','בסידור עדות המזרח מובאות כאן פרשיות ״קדש״ ו״והיה כי יביאך״. ממשיכים לפי סדר התפילה שבסידור.'):expand('איך מזהים את המקומות באיור?','שתי הכריכות סמוכות לכף היד וכריכה אחת באמצע האצבע. סדר ההקפות על גב כף היד משתנה לפי מנהג הבית.'));break;
   case 7:panel=pic+words+
    paragraph('מחזירים כל בית למגן שלו וגוללים את הרצועה בצדדים. מסדרים את התיק כך שבפעם הבאה נגיע תחילה לטלית ואחריה לתפילין של יד.')+
    (east?'':expand('מתי משחררים את הכריכות שעל האמה?','יש הנוהגים לשחרר שתיים או שלוש כריכות גם מהאמה לפני חליצת של ראש. הבית של יד נשאר מהודק לזרוע עד שמסירים את של ראש.'))+
    expand('מתי חולצים בבית הכנסת?','ביום חול רגיל נהוג להישאר עם התפילין לפחות עד אחרי קדושת ״ובא לציון״. ביום קריאת התורה מחכים גם להחזרת הספר להיכל. בראש חודש חולצים לפני מוסף, לפי סדר הקהילה.');break
  }
  const compare=[2,3,6].includes(i)?studyButton():'';
  return `<section class="hgFrame" data-stage="${i}">${context}${title}${panel}${compare}${refs(i,item)}</section>`
 }

 // A side-by-side learning aid. It never writes preferences or decides
 // how a worshipper blesses, even when the community has no prayer pack.
 const wrapNames={edot:'עדות המזרח',ash:'אשכנז',chabad:'חב״ד'};
 const wrapSteps={hold:'הקשר',fore:'האמה',finger:'האצבע'};
 const validKey=(map,k)=>Object.prototype.hasOwnProperty.call(map,k);
 function studyButton(where=''){
  const lesson=where==='chabad',home=lesson||typeof MyHouse!=='undefined'&&typeof MyHouse.active==='function'&&MyHouse.active()==='chabad';
  const selected=home?'chabad':validKey(wrapNames,rite())?rite():demoRite()==='ash'?'ash':'';
  return '<button type="button" class="hgStudyOpen" data-wrap-open="'+(selected||'choose')+'">'+
    (lesson?'כריכות התפילין במנהג חב״ד':home?'כריכות חב״ד והשוואת מנהגים':'איך כורכים? השוואת מנהגים')+'</button>'
 }
 function studyMarkup(k,step,back){
  if(!validKey(wrapNames,k)||!validKey(wrapSteps,step))return '';
  const ch=k==='chabad',east=k==='edot',label=wrapNames[k];
  const segment=step==='hold'?'הלולאה והקשר ליד בית התפילין':step==='finger'?'הכריכות על האצבע האמצעית':'הכריכות מהמרפק לכף היד';
  const count=ch?'חצי כריכה, שתיים צמודות, רווח, ארבע שלמות וחצי כריכה.':east?'פס פתיחה חלקי, שבע כריכות שלמות ומעבר אל כף היד.':'שבע כריכות שלמות מהמרפק לשורש כף היד.';
  const short=step==='hold'?strapGuide(k):step==='finger'?fingerText(k):count;
  const alt=label+' · '+segment+' ביד '+face()+'. '+short;
  const drawing=step==='hold'?upper(alt,k):step==='finger'?finger(alt,k):forearm(alt,k);
  const fact=step==='hold'?short:
    step==='finger'?'רק אחרי שמניחים ומהדקים של ראש, חוזרים לאצבע האמצעית. '+short:
    (ch?'כורכים החוצה. הרווח בא אחרי שתי הכריכות הצמודות. שני החצאים מצטרפים לכריכה אחת.':
     east?'בדוגמה הזאת כורכים החוצה. מי שסופר שמונה פסים כולל גם את פס הפתיחה. כשמגיעים לכף היד ממתינים עם האצבע עד אחרי הידוק של ראש.':
     'כאן מודגם קשר אשכנזי שכורכים בו פנימה. יש הנוהגים אחרת בכיוון ובמניין חצאי הכריכות.');
  const refs=step==='hold'?[['sa1/27/2','שולחן ערוך כ״ז, ב׳ · קשר היו״ד'],['mb/29/8','משנה ברורה כ״ז, ח׳ · הלולאה']]:
   [['sa1/27/8','שולחן ערוך כ״ז, ח׳ · הכריכות'],ch?['harav/31/12','שולחן ערוך הרב כ״ז, י״ב']:east?
    step==='finger'?['benish/63/16','בן איש חי · וירא ט״ז']:['yy/30/77','ילקוט יוסף כ״ה, ע״ז']:['kitzur/10/4','קיצור שולחן ערוך י׳, ד׳']];
  const controls=(map,key,name,group)=>'<div class="hgStudyOptions" role="group" aria-label="'+name+'">'+
   Object.entries(map).map(([id,t])=>'<button type="button" data-wrap-tab="'+group+'-'+id+'" aria-pressed="'+(id===key)+'">'+t+'</button>').join('')+'</div>';
  const note=step==='finger'&&ch?'במנהג המודגם כאן, המובא בשם הרבי הרש״ב, חוזרים אל הכריכה הראשונה. יש גם סדרים אחרים.':'';
  const scan=step==='hold'?position:'לשם השוואה בין שיטות הספירה, מסתכלים על החלק שבין המרפק לשורש כף היד. פס גלוי יכול להיות גם חלק מסיבוב. ממשיכים לפי המנהג והקשר שלמדתם.';
  return '<section class="hgFrame hgStudy" data-wrap-house="'+k+'" data-wrap-step="'+step+'" data-wrap-back="'+back+'">'+
   controls(wrapNames,k,'מנהג להמחשה','rite')+controls(wrapSteps,step,'חלק היד','part')+
   '<figure>'+drawing+'<figcaption aria-live="polite">'+label+' · '+segment+'</figcaption></figure>'+
   '<p>'+safe(fact)+'</p>'+(note?'<p>'+note+'</p>':'')+
   '<p class="hgSmall">להיכרות עם מנהגים. הבחירה כאן נשארת באיור בלבד. לפני שמתחילים מבררים עם מי שמכיר את הקשר והמנהג בבית.</p>'+
   (step==='finger'?'':expand(step==='hold'?'מהי המעברתא?':'למה מספר הפסים שונה?',scan))+
   '<details class="hgRefs"><summary>מקורות לעיון בסידור</summary>'+refs.map(([p,t])=>link('book/'+p,t,'textlink helpRef')).join('')+
   '<p class="hgSmall">פרטי ההדגמה · מדריך תו פיקוח חב״ד להשוואת מנהגים'+(ch?' ומדריך ההנחה של בית חב״ד':'')+'.</p></details>'+
   (back==='guide'?'<button type="button" class="hgStudyOpen" data-wrap-return>חזרה לצעד שלי</button>':'')+'</section>'
 }
 function set(name){const [kind,value]=name.split("-");
  if(kind==='side'&&['left','right'].includes(value))side=value;
  else if(kind==='view'&&['bare','on','detail'].includes(value))armView=value;
  else if(kind==='turn'&&['in','out'].includes(value))way=value;
  else if(kind==='count'&&['visible','full'].includes(value))bandMode=value;
  else if(kind==='object'&&['cloth','arm','head'].includes(value))objectChoice=value;
  else if(kind==='digit'&&['all','1','2','3'].includes(value))fingerStage=value;
  else if(kind==='head'&&['front','back','both'].includes(value))headView=value;
  else return;
 }
 return {art:n=>diagram(n).replace(/<div class="hg(Switch|Options)[\s\S]*?<\/div>/g,''),wrapText,steps,render,set,studyMarkup,resetDirection(){way='';custom=''}};})();

const TallitGuide=(()=>{
 const outline='#385563',teal='#14594e',mist='#d9eee7',blue='#26425c',sky='#a6c9cc',sun='#ffebbe',
  clay='#994722',linen='#fffef5',fold='#e3eeeb',skin='#e9b584',shade='#bc784f',beard='#4e3630';
 const shape=(d,f='none',s=outline,w=1.7)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>';
 const line=(d,c=outline,w=1.5)=>shape(d,'none',c,w);
 const circle=(x,y,r,c,s='none',w=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'"/>';
 const rect=(x,y,w,h,c,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>';
 const label=(x,y,text,n=16,c=teal)=>'<text x="'+x+'" y="'+y+'" direction="rtl" text-anchor="middle" font-size="'+n+'" font-weight="bold" fill="'+c+'">'+text+'</text>';
 const group=(tr,s,attr='')=>'<g transform="'+tr+'" '+attr+'>'+s+'</g>';
 const at=(x,y,scale,s)=>group('translate('+x+' '+y+') scale('+scale+')',s);
 const reflect=s=>group('translate(420 0) scale(-1 1)',s);
 const both=s=>s+reflect(s);
 function tails(x,y,angle=0,scale=1){
  let s=shape('M-3 1L-4 17L-14 44H14L4 17L3 1Z',linen,'none')+circle(0,0,2.2,linen,outline,1.1)+line('M-1 1L-2 6V18M1 1L2 6V18',outline,1.25)+rect(-1.5,5,3,13,linen);
  for(let i=0;i<5;i++)s+=line('M-2.8 '+(5+i*3.2)+'h5.6',outline,1.5);
  for(let i=0;i<8;i++){
   const t=i-3.5;
   s+='<path data-end="'+(i+1)+'" d="M'+(t*.65)+' 18Q'+(t*2.6)+' 28 '+(t*3)+' '+(42-(i%3)*2)+'" fill="none" stroke="'+blue+'" stroke-width="1.35"/>';
  }
  return group('translate('+x+' '+y+') rotate('+angle+') scale('+scale+')',s,'data-threads="8"')
 }
 function kinds(){
  const big=shape('M179 49H385V168H179Z',linen)+rect(224,49,116,12,'#f3dda8',1)+
   line('M229 55h106','#b68a46',1.5)+[198,366].map(x=>[[-7,1.5],[0,7],[7,1.5]].map(([dx,w])=>line('M'+(x+dx)+' 51v115',blue,w)).join('')).join('')+
   shape('M222 164L296 160L325 163M314 74L227 69L211 75','none',fold,3)+
   tails(186,56,141)+tails(378,56,-141)+tails(186,161,21)+tails(378,161,-21);
  const small=shape('M26 70L44 53H119L135 74V171H26Z',fold)+
   tails(32,164,15,.88)+tails(129,164,-15,.88)+
   shape('M44 53H64C67 82 94 82 98 53H119V168L98 172H46Z',linen)+
   line('M45 141H118M45 149H118',blue,3)+line('M45 155H118',blue,1.3)+
   tails(52,163,-11,.91)+tails(112,163,11,.91);
  return rect(150,10,264,207,mist,22)+rect(6,10,139,207,sun,22)+big+small+
   label(282,238,'טלית גדולה',18)+label(78,238,'טלית קטן',18)
 }
 function inspect(){
  const x=210;
  let s=shape('M33 0L174 101L342 0',linen)+line('M54 0L175 87L318 0',sky,2)+
   line('M112 0L191 55M124 0L198 51M135 0L207 48',blue,6)+
   circle(189,70,6,linen,outline,2)+line('M187 72Q194 87 205 98M192 71Q209 86 215 98',outline,3)+
   rect(203,95,14,40,linen,2)+line('M203 98v35M217 98v35',outline,2);
  for(let j=0;j<5;j++)s+=rect(200,95+j*9,20,4,outline,2);
  s+=line('M200 115H120L103 111',teal,1.6)+label(68,114,'קשרים')+
   line('M198 70L282 61H301',teal,1.5)+label(346,65,'נקב הבד');
  for(let j=0;j<8;j++){
   const t=j-3.5,end=x+t*44;
   s+='<path data-end="'+(j+1)+'" d="M'+(x+t*2.4)+' 135C'+(x+t*11)+' 170 '+(end-t*3)+' 168 '+end+' '+(210-j%3*4)+'" fill="none" stroke="'+blue+'" stroke-width="3"/>'+
    circle(end,230,14,teal)+label(end,235,j+1,15,linen);
  }
  return s
 }
 function head(back=false){
  const ears=both(circle(181,69,6,skin,beard,1.3));
  return ears+shape('M181 55Q181 29 210 29Q239 29 239 55V74Q236 94 210 107Q184 94 181 74Z',back?beard:skin,beard)+
   shape('M181 62Q175 27 210 27Q245 27 239 62L233 54L223 44Q209 51 193 46Z',beard,beard)+
   shape('M183 41Q187 24 210 24Q233 24 237 41Q214 34 183 41Z',blue,blue)+
   (back?'':shape('M182 69Q186 88 198 83Q210 77 222 83Q234 86 238 69V85Q235 105 210 111Q185 104 182 85Z',beard,beard)+
    both(line('M191 60Q196 57 201 60',beard,2)+circle(198,66,2.1,beard))+
    line('M209 67l-3 9 6 1',shade,1.5)+line('M204 88Q210 92 216 88',skin,2.6))
 }
 function man(back=false){
  return shape('M154 257L144 132Q145 112 170 107L191 99H229L250 107Q275 112 276 132L266 257',teal,outline)+
   shape('M194 86V102L210 121L226 102V86Z',skin,beard)+
   (back?'':both(shape('M193 99L210 122L195 130L180 105Z','#68a69d',outline,1.2))+
    line('M210 122V252','#378071',2)+[142,169,196,223].map(y=>circle(210,y,2,mist)).join(''))+head(back)
 }
 function grip(){
  return shape('M-14 13Q-20 6-14-6Q-11-13-7-9Q-4-16 1-10Q7-15 9-7Q15-10 14-1L11 6Q8 12 3 15Z',skin,beard,1.45)+
   line('M-7-9L-9-2M1-10L-1-2M9-7L7 0',shade,1.5)+
   shape('M-14 4Q-16-3-9-4L3-3Q7 1 1 4L-5 6',skin,beard,1.4)
 }
 function ready(){
  const sheet=shape('M59 31Q210 -8 361 31L389 176Q317 199 210 201Q103 199 31 176Z',linen)+
   both(line('M81 29L56 179',blue,7)+line('M90 27L65 182M72 32L47 175',blue,2)+
    line('M96 48Q152 101 168 112M109 94Q140 110 151 137',fold,4)+tails(65,37,74,.87)+tails(38,170,12,.95))+
   shape('M150 16Q210 7 270 16L267 26Q210 19 153 26Z','#f1d290','none');
  const arms=both(shape('M161 129Q143 113 128 101L89 40L62 55Q92 137 133 166L154 170Z',teal,outline)+
   line('M68 63l27-15',sky,5)+at(73,33,1,grip()));
  return sheet+at(0,16,1,man())+arms+label(71,234,'ימין שלך',16,clay)+label(349,234,'שמאל שלך',16,teal)
 }
 // The wearer faces the reader. His right is on the reader's left.
 function hood(){
  return shape('M119 190L127 119L161 46Q167 9 210 9Q253 9 259 46L293 119L301 190H119Z',fold)+
   shape('M161 62Q167 13 210 13Q253 13 259 62Q249 34 210 35Q171 34 161 62Z',linen)
 }
 function drop(){
  return shape('M195 27Q159 21 153 65L115 115Q89 132 89 163L101 211L126 212L141 168L160 230L185 207L172 116Q171 62 195 27Z',linen)+
   line('M169 48Q145 100 152 137L170 217',blue,6)+line('M164 50Q136 103 145 140L162 218M174 49Q152 102 159 136L177 210',blue,1.7)+
   line('M123 112L110 152L118 179M137 118Q130 155 141 168',sky,1.7)
 }
 function cover(){
  const cape=shape('M149 32Q177 4 210 10Q243 4 271 32L350 130L331 190L282 187L250 128L230 55Q210 38 190 55L170 128L138 187L89 190L70 130Z',linen)+
   both(line('M147 47Q145 82 104 135L96 184',blue,7)+line('M141 42Q137 81 96 132L88 178M154 48Q153 82 112 136L104 185',blue,1.8)+
    line('M171 58Q161 121 133 149L128 187',sky,2));
  const arms=both(shape('M170 124Q147 122 135 162L120 148L98 164Q129 221 167 173',teal)+shape('M85 142L96 190L124 193L128 157L102 140Z',linen)+line('M91 145L103 188',blue,5)+
    at(107,147,1,grip())+tails(97,184,9,.91)+tails(120,188,-10,.91));
  return hood()+man()+cape+arms+label(58,75,'ימין שלך',16,clay)+label(362,75,'שמאל שלך')+
   line('M58 86L95 132',clay,2)+line('M362 86L325 132',teal,2)
 }
 function wrap(two){
  const behind=shape('M248 94Q305 47 348 103L340 133L317 140L291 130L270 173L240 151Z',fold)+
   line('M271 94Q315 61 339 129',blue,5)+tails(308,133,3,.9)+tails(336,128,-6,.9);
  const cape=shape('M249 60Q283 107 261 199L245 194L229 203Q216 155 243 95L242 58Z',linen)+
   line('M255 88Q246 125 253 191',sky,2)+
   (two?tails(233,197,14)+tails(258,193,-8):'');
  const top=shape('M178 22Q147 47 146 88L115 135L133 214Q176 190 210 154Q257 116 303 98Q281 76 257 91'+
   (two?'Q224 120 188 110Q151 96 178 22Z':'Q224 88 188 88Q156 72 178 22Z'),linen)+
   line(two?'M160 58Q133 114 182 129Q219 141 281 96':'M160 58Q140 108 186 116Q222 125 281 96',blue,6)+
   line(two?'M162 65Q144 109 184 122Q218 133 274 91M154 54Q123 119 180 136Q221 149 290 100':'M159 69Q150 103 185 109Q220 118 276 90M154 60Q134 115 185 124Q224 133 292 100',blue,1.7)+
   line('M139 178Q165 153 208 135M162 134L139 157',sky,1.8);
  const extra=two?'':shape('M258 151L307 198L352 205L378 169L365 141L329 172L291 136Z',linen)+
   line('M369 154L340 197',blue,6)+line('M363 152L335 192M374 162L348 198',blue,1.5)+
   tails(310,194,7,.95)+tails(347,200,-6,.95);
  const arm=shape('M123 128Q90 155 116 193Q150 215 202 176L277 124L263 103L153 159Z',teal)+line('M253 110L268 130',sky,5)+
   group('translate(271 107) rotate(41)',grip());
  const arrow='M61 108C135 221 288 75 323 56';
  return extra+behind+hood()+man()+cape+top+arm+
   line(arrow,linen,9)+line(arrow,clay,4.4)+shape('M313 51L334 48L322 66Z',clay,'none')+
   label(61,145,'ימין',16,clay)+label(349,35,'כתף שמאל',16,teal)
 }
 function backBundle(){
  return hood()+man(true)+shape('M158 36Q167 5 210 8Q253 5 262 36L268 94L300 116L310 219Q211 254 110 219L120 116L152 94Z',linen)+
   both(line('M154 76L138 142L137 225',blue,6)+line('M148 73L131 142L130 223M161 76L145 142L144 227',blue,1.8))+
   line('M170 37Q161 92 211 112Q252 136 256 67M190 175L168 218M238 151L272 200',sky,2)+
   shape('M152 95Q109 73 62 120L47 149L74 163L97 153L123 177L158 167L181 118Z',linen)+
   line('M110 96Q141 102 164 146',blue,6)+line('M94 98Q133 109 151 154M128 96Q152 105 169 134',blue,1.8)+
   tails(52,145,16,.99)+tails(75,158,2)+tails(123,171,-5)+tails(154,162,-14)+
   label(81,45,'כתף שמאל')+line('M81 55L123 87',teal,1.9)+
   line('M42 101Q47 79 77 83',clay,4)+shape('M74 74L89 85L70 91Z',clay,'none')
 }
 function restingCloth(back){
  const base=hood()+man(back);
  const front=both(drop()+tails(162,222,6,.74)+
    shape('M111 170Q103 199 99 218L118 228Q137 192 132 163Z',teal)+
    shape('M100 217Q95 239 103 244Q114 249 117 225Z',skin,beard));
  const rear=shape('M165 32Q180 7 210 10Q240 7 255 32L268 92L307 121L317 205Q210 217 103 205L113 121L152 92Z',linen)+
   both(line('M150 100Q125 142 128 205',blue,8)+line('M142 100Q117 142 120 201M158 100Q133 142 136 205',blue,1.9)+
    line('M172 45Q205 80 157 172',sky,1.8)+tails(110,199,13,1))+
   line('M160 87Q210 138 260 87',sky,2);
  return base+(back?rear:front)
 }
 function settled(){
  return rect(6,7,197,210,mist,20)+rect(217,7,197,210,sun,20)+
   at(147,7,.8,restingCloth(false))+at(-63,7,.8,restingCloth(true))+
   label(315,239,'שתיים מלפנים')+label(105,239,'שתיים מאחור')
 }
 function diagram(draw,alt){
  return '<svg class="tgSketch" role="img" aria-label="'+safe(alt)+'" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 255" direction="ltr" stroke-linejoin="round" stroke-linecap="round"><rect width="420" height="255" rx="20" fill="#faf6e9"/>'+draw+'</svg>'
 }
 // Detailed local watercolors first, optional contour diagrams for the corners.
 function tallitView(draw,alt,index,p){
  const scene=(asset,view,label)=>'<div class="tgNatural '+view+'" role="img" aria-label="'+safe(label)+'"><img alt="" src="'+OR.url('img/guide/'+asset+'.webp')+'"></div>';
  const inspect=(title,sketch)=>'<details class="tgAssist"><summary>'+title+'</summary>'+sketch+'</details>';
  if(index===0)return scene('garments','tgBoth',alt)+'<div class="tgKinds"><span>טלית גדולה</span><span>טלית קטן</span></div>'+inspect('איפה ארבע הכנפות?',diagram(draw(),alt));
  if(draw===settled)return scene('settled','tgFinal',alt)+'<div class="tgKinds tgSides"><span>שתיים מלפנים</span><span>שתיים מאחור</span></div>'+inspect('תרשים ארבע הכנפות',diagram(draw(),alt));
  if(index===2)return scene('lift','tgLift',alt)+inspect('איפה העטרה והפינות?',diagram(draw(),alt));
  if(index===3||index===4){
   const title=index===3?'מניחים את מרכז הבד על הראש ואוחזים בשני הצדדים.':'תחילת התנועה. יד ימין מעבירה את הבד אל כתף שמאל.';
   const instruction=index===3?firstDrape(p):p.east||p.ch?'בתום התנועה נשארות שתי כנפות מלפנים.':'ממשיכים לפי המנהג ומצרפים את שתי הכנפות האחרות.';
   return scene('fold','tgHalves '+(index===3?'tgHalfA':'tgHalfB'),title)+'<p class="tgTime">'+safe(instruction)+'</p>'+inspect('פינות הטלית בסוף התנועה',diagram(draw(),alt))
  }
  return diagram(draw(),alt)
 }
 const sources={
  edot:['edot/8/3','סידור עדות המזרח · עטיפת ציצית'],
  ash:['ash/8/4','סידור אשכנז · ברכת הטלית'],
  sf:['sf/2/4','סידור ספרד · ברכת הטלית'],
  chabad:['chabad/3/7','סידור חב״ד · ברכת הטלית'],
  corners:['t4/15/38','במדבר ט״ו, ל״ח · ציצית בכנפות הבגד'],
  memory:['t4/15/39','במדבר ט״ו, ל״ט · לזכור ולעשות'],
  tefillin:['sa1/25/4','שולחן ערוך כ״ה, ד׳ · קריאת שמע ותפילה'],
  boxes:['sa1/32/38','שולחן ערוך ל״ב, ל״ח · של יד ושל ראש'],
  exempt:['sa1/17/2','שולחן ערוך י״ז, ב׳ · נשים וציצית'],
  first:['sa1/25/1','שולחן ערוך כ״ה, א׳ · טלית ותפילין'],
  custom:['mb/19/10','משנה ברורה י״ז, י׳ · דיון במנהג שלפני הנישואים'],
  night:['sa1/18/1','שולחן ערוך ורמ״א י״ח, א׳ · יום ולילה'],
  name:['sa1/5/1','שולחן ערוך ה׳, א׳ · קריאת השם בברכה'],
  morning:['sa1/18/3','שולחן ערוך י״ח, ג׳ · משיכיר'],
  fast:['sa1/555/1','שולחן ערוך תקנ״ה, א׳ · מנהג בתשעה באב'],
  loan:['mb/16/11','משנה ברורה י״ד, י״א · טלית שאולה'],
  stop:['sa1/8/14','שולחן ערוך ורמ״א ח׳, י״ד · עטיפה חוזרת'],
  small:['sa1/8/3','שולחן ערוך ח׳, ג׳ · טלית קטן'],
  both:['sa1/8/10','שולחן ערוך ח׳, י׳ · ברכה אחת לשתיהן'],
  prior:['sa1/8/13','שולחן ערוך ח׳, י״ג · אם כבר בירכו על טלית קטן'],
  ends:['sa1/11/12','שולחן ערוך י״א, י״ב · ארבעה חוטים כפולים'],
  torn:['sa1/12/1','שולחן ערוך י״ב, א׳ · חוטים שנקרעו'],
  untangle:['sa1/8/7','שולחן ערוך ח׳, ז׳ · הפרדת החוטים'],
  look:['sa1/8/9','שולחן ערוך ח׳, ט׳ · בדיקת הציצית'],
  hole:['mb/10/21','משנה ברורה ח׳, כ״א · מקום הנקב'],
  stand:['sa1/8/1','שולחן ערוך ח׳, א׳ · עמידה'],
  before:['mb/10/2','משנה ברורה ח׳, ב׳ · מתי מברכים'],
  hold:['kaf1/8/3','כף החיים ח׳, ג׳ · אחיזה בשעת הברכה'],
  goal:['sa1/8/8','שולחן ערוך ח׳, ח׳ · הכוונה'],
  band:['mb/10/9','משנה ברורה ח׳, ט׳ · העטרה'],
  cover:['sa1/8/2','שולחן ערוך ח׳, ב׳ · כיסוי הראש'],
  body:['mb/10/3','משנה ברורה ח׳, ג׳ · כיסוי הגוף'],
  arrange:['sa1/8/4','שולחן ערוך ח׳, ד׳ · שתי ציציות בכל צד'],
  firstHead:['benish/57/5','בן איש חי, בראשית ה׳ · תחילה הראש ואחר כך הגוף'],
  kafa:['kaf1/8/7','כף החיים ח׳, ז׳ · סדר העטיפה בשתי תנועות'],
  kafb:['kaf1/8/13','כף החיים ח׳, ט׳ · כיסוי הראש והגוף יחד'],
  mb:['mb/10/4','משנה ברורה ח׳, ד׳ · ארבע הציציות לשמאל'],
  rebbe:['chabad/3/8','סידור חב״ד · שתי כנפות לפנים ושתיים לאחור'],
  shva:['mb/10/10','משנה ברורה ח׳, י׳ · ניקוד הבי״ת'],
  blessing:['sa1/8/5','שולחן ערוך ח׳, ה׳ · להתעטף בציצית']
 };
 function references(keys){
  const links=[...new Set(keys)].map(k=>sources[k]).filter(a=>a&&(typeof booksById==='undefined'||booksById[a[0].split('/')[0]]))
   .map(([path,title])=>'<a href="#book/'+path+'" class="textlink">'+title+'</a>').join('');
  return links?'<details><summary>מקורות לעיון בספרייה</summary>'+links+'</details>':''
 }
 function profile(){
  const r=rite(),ch=r==='chabad',east=!ch&&(typeof eastern==='function'?eastern():r==='edot');
  return {r,ch,east,a:typeof female==='function'&&female(),
   name:typeof riteLabels!=='undefined'&&riteLabels[r]||'',
   how:ch?'סידור חב״ד':east?'כף החיים':'המשנה ברורה',
   src:ch?'rebbe':east?'kafa':'mb'}
 }
 // Study pages never require saying a blessing. Time information belongs to
 // today in Israel, never to a date chosen earlier for reading or review.
 const para=s=>'<p>'+s+'</p>';
 const extra=(title,text)=>'<details><summary>'+title+'</summary>'+para(text)+'</details>';
 const wait='שוהים כך לזמן שלוקח ללכת ארבע אמות, בערך שני מטרים. נשארים במקום.';
 const firstDrape=({ch,east})=>east?'עוטפים תחילה את הראש בלבד. מורידים את ארבע הכנפות מלפנים על הכתפיים, שתיים מימין ושתיים משמאל.':
  ch?'מכסים את הראש ועוטפים את הגוף מלפנים ומאחור עד החזה. משאירים את הפנים גלויות.':
  'מכסים את הראש בטלית עד גובה הפה. מניחים לבד לרדת על הכתפיים והגב.';
 function steps(p,t){
  const {a,ch,east,src}=p;
  const corner=ch?'שתי הכנפות השמאליות נשארות מלפנים. כעת כל הארבע בצד שמאל, שתיים לפנים ושתיים מאחור.':
   east?'שתי הכנפות השמאליות נשארות בינתיים מלפנים.':'כל ארבע הציציות פונות עכשיו לשמאל.';
  const move=ch||east?'ביד ימין אוחזים בשתי הכנפות הימניות. מעבירים אותן לפני הגוף, מתחת לסנטר, ומניחים מאחורי כתף שמאל.':
   'ביד ימין מעבירים את שתי הכנפות הימניות לרוחב הגוף אל כתף שמאל. מצרפים אליהן את שתי הכנפות השמאליות.';
  const custom=ch?'בסידור חב״ד משאירים שתי כנפות מלפנים ושתיים מאחור בשעת העטיפה.':
   east?'בדרך שמביא כף החיים בשם הבן איש חי מעבירים את הכנפות לשמאל בשתי תנועות, ורק אחר כך פורסים את הטלית על הגוף.':
   'לפי המשנה ברורה מעבירים את כל ארבע הציציות לצד שמאל בשעת העטיפה. יש משפחות הנוהגות אחרת.';
  return [
   ['מהי טלית ואיזו טלית פותחים?',kinds,'מימין טלית גדולה ורחבה. משמאל טלית קטן עם פתח לראש. בכל אחת מארבע הפינות ציצית.',
    para('לשחרית, תפילת הבוקר, פותחים את <b>הטלית הגדולה</b>. זהו בגד רחב שמתעטפים בו. לכל פינה קוראים <b>כנף</b>. בכל אחת מארבע הכנפות קשורה קבוצת חוטים שנקראת <b>ציצית</b>.')+
    para('״טלית קטן״ הוא בגד עם פתח לראש שלובשים במשך היום. כאן לומדים להתעטף בטלית הגדולה.')+
    para('<b>לומדים תחילה בלי לברך.</b> בסוף המדריך מופיעים הברכה וכל סדר העטיפה יחד.')+
    extra('מה קודם בבוקר, טלית או תפילין?','ביום שמניחים תפילין, מי שמתעטף בטלית גדולה מוציא אותה ומתעטף בה קודם. התפילין הן שתי קופסאות עור עם רצועות. מניחים אחת על הזרוע ואחריה אחת על הראש, וממשיכים בשחרית לקריאת שמע ולתפילת העמידה.')+
    extra('מתי מתעטפים?','הזמן הרגיל לברכה בבוקר הוא מ״משיכיר״, כשיש די אור להבחין בין תכלת ללבן. יש הנוהגים להתחיל להתעטף בטלית גדולה רק מהחתונה. נוהגים כמנהג הבית.')+
    extra('אם כבר לובשים טלית קטן','אם עדיין לא בירכו על טלית קטן, אפשר לכוון בברכת הגדולה גם לטלית הקטן שלובשים. אם כבר בירכו על טלית קטן וכיוונו גם לגדולה, מבררים את דין הברכה לפי מה שעשו בינתיים.'),
    ['corners','memory','small','both','prior','morning','first','boxes','tefillin','custom',t.src]],
   ['בודקים פינה אחרי פינה',inspect,'הגדלה של פינה אחת. מהבד יוצאים ארבעה חוטים מקופלים. אחרי הקשרים נפרדים שמונה קצוות.',
    para('לפני הברכה מחזיקים פינה אחת ביד. בודקים שהחוטים שלמים גם בקטע הקצר שבין הנקב בבד לקשר הראשון. ממשיכים לאורך הקשרים עד קצות החוטים.')+
    para('מפרידים בעדינות את הקצוות. ארבעה חוטים מקופלים לשניים יוצרים <b>שמונה קצוות בכל כנף</b>. חוזרים על הבדיקה בשלוש הפינות האחרות.')+
    para('חוט נקרע או שהקשר השתחרר? יש הבדל בין המקרים. לפני הברכה מראים למי שבקי בהלכות ציצית.')+
    extra('למה החוטים באיור כהים?','הצבע עוזר לעקוב אחרי כל חוט. האיור נועד לזיהוי החלקים ולבדיקה בלבד. סדר הקשרים וצורת הכריכות בין הקשרים משתנים לפי המנהג.'),
    ['look','hole','untangle','ends','torn']],
   ['מכינים את הטלית לברכה',ready,'אדם עומד ובשתי ידיו מחזיק את הטלית פתוחה מאחוריו, מעל לראשו. הרצועה המקושטת במרכז.',
    para('עומדים אם אפשר. אוחזים בשפה הארוכה של הטלית, יד ימין ליד הפינה הימנית ויד שמאל ליד השמאלית. פותחים את הבד מאחורי הגב ומרימים את השפה מעט מעל הראש.')+
    para('אם יש פס מקושט שנקרא <b>עטרה</b>, מציבים אותו במרכז מעל הראש. כך מזהים את הצד העליון גם בפעם הבאה.')+
    para('מכוונים לקיים מצוות ציצית כדי לזכור את כל המצוות ולעשותן. מברכים כשהטלית פתוחה ומוכנה לעטיפה. <b>בתרגול ממשיכים בלי ברכה.</b>'),
    ['stand','before','hold','band','memory','goal']],
   [east?'עוטפים תחילה את הראש':'מכסים את הראש והכתפיים',cover,'הטלית מונחת על הראש מעל הכיפה. בכל יד שתי כנפות. האדם באיור מולך ולכן ידו הימנית בצד שמאל של האיור.',
    para('מיד אחרי הברכה, בלי לדבר, מורידים את מרכז הבד על הראש מעל הכיפה. '+firstDrape(p))+
    para('<b>ימין ושמאל הם הצדדים שלך.</b> אוספים בכל יד את שתי הפינות שבאותו צד. אוחזים בבד בלי למשוך בחוטים.')+
    extra('איזה מנהג מוצג כאן?',custom),['cover','body',src,...east?['firstHead']:[]]],
   ['מעבירים אל כתף שמאל',()=>wrap(east||ch),'תנועת יד ימין לרוחב הגוף, אל כתף שמאל. '+corner,
    para(move)+para(corner+' '+wait)+
    para('משאירים את הבד רפוי סביב הצוואר.'),[src,...east?['firstHead']:[]]],
   ...east?[['מצרפים את הצד השמאלי',backBundle,'מבט מאחור. אחרי צירוף הכנפות השמאליות רואים ארבע ציציות מאחורי כתף שמאל.',
    para('ביד שמאל מרימים את שתי הכנפות שעדיין תלויות מלפנים ומעבירים גם אותן לאחור מעל כתף שמאל. עכשיו כל ארבע הציציות תלויות יחד מאחורי הכתף השמאלית.')+
    para('באיור רואים את הגב. כתף שמאל נמצאת כאן משמאל. '+wait),['firstHead','kafa']]]:[],
   ['פורסים על הגוף',settled,'משחררים את העיטוף. שתי ציציות תלויות מלפנים ושתיים מאחור. הבד פרוש על הגב.',
    para('משחררים את העטיפה הזמנית ופורסים את הבד על הכתפיים ולרוחב הגב. מעבירים פינה אחת קדימה בכל צד. כך נשארות <b>שתי ציציות מלפנים ושתיים מאחור</b>.')+
    para(ch?'לפי סידור חב״ד מכסים את הראש והגוף בתפילה, עוטפים גם סביב הזרועות ומניחים את צד ימין על שמאל.':
     east?'משאירים ראש וגוף מכוסים יחד כדי הילוך ארבע אמות. בהמשך התפילה נוהגים כמנהג הבית.':'נכון לכסות גם את הראש בטלית. הכיסוי העיקרי הוא של הגוף, לכן פורשים את הבד על הגב גם אם מסירים אותו מהראש.'),
    ['arrange','body','cover',ch?'rebbe':east?'kafb':'mb']],
   [a?'ברכת הטלית לעיון':'הברכה והעטיפה יחד',null,'','',[p.r,'blessing','name','before','goal',src,'arrange',t.src,'night','loan','stop','prior',...east?['firstHead','kafb']:[],...['ash','sf'].includes(p.r)?['shva']:[]]]
  ]
 }
 function summary(p,t){
  const {ch,east,r}=p;
  const text='בָּרוּךְ אַתָּה ה׳ אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו וְצִוָּנוּ לְהִתְעַטֵּף בְּצִיצִית.';
  const bracha=typeof preferredFormat==='function'?preferredFormat(text,t.study?'guide':'prayer'):text;
  const note=t.study?'ללימוד בעיניים בלבד. אין אומרים כעת את הברכה.':
   'מברכים סמוך לעטיפה ביום, כשהטלית הגדולה שלך כשרה והברכה עדיין לא נאמרה. בטלית שאולה, בעטיפה חוזרת או אם כיוונת לפטור אותה בברכת טלית קטן, מבררים את דין הברכה מראש.';
  const hint=['ash','sf'].includes(r)?extra('כיצד מנקדים ״בציצית״?','כאן הבי״ת בשווא, כמו בסדר התפילה ובמשנה ברורה. בסידור שבספרייה מופיע גם נוסח בפתח, בַּצִּיצִית. כל אחד לפי מנהגו.'):'';
  return '<p class="tgNotice">'+note+'</p>'+hint+
   (!t.study?extra('איך הוגים את השם בברכה?','בברכה עצמה קוראים את השם בשם אדנות. לפני שמברכים לומדים את הנוסח בעיניים, בלי לומר את השם.'):'')+
   para('לפני הברכה קוראים את סדר העטיפה עד סופו. עומדים אם אפשר, כשהטלית בדוקה ופתוחה בידיים. מכוונים לקיים מצוות ציצית כדי לזכור את כל המצוות ולעשותן.')+
   '<div class="tgPrayer"><b>'+(t.study?'נוסח לעיון בלבד':'מברכים פעם אחת')+'</b><p>'+safe(bracha)+'</p></div>'+
   '<ol class="tgList"><li>מיד, בלי לדבר, מורידים את הטלית על הראש. '+firstDrape(p)+'</li><li>'+
   (east||ch?'מעבירים את שתי הכנפות הימניות מאחורי כתף שמאל. השמאליות נשארות מלפנים.':'מעבירים את ארבע הציציות לצד שמאל.')+
   ' '+wait+'</li>'+
   (east?'<li>מעבירים לאחור גם את השמאליות ושוהים שוב כדי הילוך ארבע אמות.</li>':'')+
   '<li>פורסים את הטלית על הגוף, שתי ציציות מלפנים ושתיים מאחור.'+(east?' שוהים כך בראש ובגוף מכוסים כדי הילוך ארבע אמות.':ch?' מכסים ראש וגוף, עוטפים גם סביב הזרועות ומניחים צד ימין על שמאל.':'')+'</li></ol>'+
   tallitView(settled,'הטלית במקומה, מכסה את הגב עם שתי ציציות מלפנים ושתיים מאחור.',-1,p)+
   (!t.study?'<p class="tgAfter">אם כבר בירכת כאן, מדלגים על ברכת הטלית בסידור.</p>':'')
 }
 return {steps,profile,tallitView,summary,references};})();

const tef=()=>page==='tefillin'||page==='tefillin-wraps'||page==='tefillin-time';
const small=()=>page==='tallit-katan';
const directions=['הבתים','בחירת היד','מול הלב','כריכות האמה','של ראש','קו השיער','האצבע','חליצה'];
function tallitData(){
 const p=TallitGuide.profile(),t={study:true,src:'morning'};
 const all=TallitGuide.steps(p,t);
 return {p,t,list:small()?all.slice(0,2):all};
}
function tallitContent(data){
 const {p,t,list}=data,[heading,draw,alt,html,refs]=list[i];
 const pic=draw?TallitGuide.tallitView(draw,alt,i,p):'';
 const note=small()&&!i?'<p>טלית קטן היא הבגד עם הפתח לראש. מחפשים את ארבע הכנפות, ובצעד הבא בודקים את החוטים בכל אחת מהן.</p>':draw?html:TallitGuide.summary(p,t);
 return '<section class="tgGuide" data-tallit-step="'+i+'"><h2>'+(small()&&!i?'איך מזהים טלית קטן?':safe(heading))+'</h2>'+pic+note+TallitGuide.references(refs)+'</section>';
}
const navBtn=(text,dir,off)=>'<button type="button" data-dir="'+dir+'"'+(off?' disabled':'')+'>'+text+'</button>';
function content(){
 const isT=tef(),data=isT?HandGuide.steps():tallitData(),total=isT?data.length:data.list.length;
 if(i>=total)i=total-1;
 const lesson=study?HandGuide.studyMarkup(study.rite,study.step,'guide'):null;
 const tabs=isT?directions:['סוגי הטלית','בדיקת החוטים','פתיחת הטלית','כיסוי הראש','כתף שמאל',...(data.p.east?['הצד השמאלי']:[]),'פריסה','סדר העטיפה'].slice(0,total);
 const options=tabs.map((x,n)=>'<option value="'+n+'"'+(n===i?' selected':'')+'>'+(n+1)+' · '+safe(small()&&!n?'טלית קטן':x)+'</option>').join('');
 const pick=small()?'':'<label class="oyDemoRite">מנהג <select aria-label="בחירת מנהג להדגמה בלבד" data-oy-rite>'+(!household&&!selection?'<option value="" selected disabled>לבחירה</option>':'')+Object.keys(riteLabels).map(r=>'<option value="'+r+'"'+((household||selection)&&rite()===r?' selected':'')+'>'+riteLabels[r]+'</option>').join('')+'</select></label>';
 const steps='<div class="oyDemoNav">'+navBtn('הקודם',-1,!i)+'<select aria-label="מעבר לצעד באיור" data-oy-step>'+options+'</select>'+navBtn('הבא',1,i===total-1)+'</div>';
 const hint=!household&&!small()&&!selection?'<p class="oyDemoHint">טרם אומתה כאן הדגמה למנהג הבית שנבחר. אפשר להשוות איורים ממנהגים אחרים. בחירה כאן אינה משנה את הסידור.</p>':'';
 const label='<div class="oyDemoBar"><b>לימוד באיורים</b>'+pick+'</div>';
 if(lesson)return label+'<button type="button" class="oyDemoExit" data-wrap-return>חזרה לצעד '+(i+1)+'</button>'+lesson;
 const show=(household||selection||small()||i<2);
 let body=show?(isT?HandGuide.render(i,data[i]):tallitContent(data)):'<p class="oyDemoHint">להמשך ההדגמה בחרו מנהג להשוואה למעלה.</p>';
 if((!household&&!selection)||small())body=body.replace(/<div class="hgTopic">[^<]*<\/div>/,'').replace(/<details class="hgClips">.*?<\/details>/g,'').replace(/<a href="#book\/(?:ash|sf|edot|chabad)\/[^"]+"[^>]*>[^<]*<\/a>/g,'');
 return label+hint+steps+'<progress max="'+total+'" value="'+(i+1)+'" aria-label="צעד '+(i+1)+' מתוך '+total+'"></progress><button type="button" class="oyDemoSkip" data-skip-demo>לכל ההוראות בטקסט ↓</button>'+body+
 '<div class="oyDemoBottom">'+(i?navBtn('חזרה לצעד הקודם',-1,false):'')+(i<total-1?navBtn('לצעד הבא ‹',1,false):navBtn('מההתחלה',0,false))+'</div>';
}
function open(id){
 if(!['tefillin','tefillin-time','tefillin-wraps','tallit','tallit-katan'].includes(id))return '';
 const profile=OR.me();
 household=known(profile.rite)&&profile.father!=='shami'?profile.rite:'';
 selection='';page=id;study=null;i=id==='tefillin-wraps'&&household?3:0;
 HandGuide.set('side-left');HandGuide.set('view-on');HandGuide.set('count-visible');HandGuide.set('digit-all');HandGuide.set('head-both');HandGuide.set('object-arm');
 HandGuide.resetDirection();
 try{return '<section class="oyDemo stepGuide" aria-label="הדגמה באיורים" tabindex="-1">'+content()+'</section>'}
 catch(error){console.error('Illustrated guide',error);return ''}
}
function refresh(root,focus,move){
 const previous=root.getBoundingClientRect().top;
 root.innerHTML=content();
 const node=focus&&root.querySelector(focus)||root;
 node.focus({preventScroll:true});
 if(move)root.scrollIntoView({block:'start',behavior:'instant'});
 else if(previous<0&&node.getBoundingClientRect().top<80)node.scrollIntoView({block:'center',behavior:'instant'});
}
document.addEventListener('change',event=>{
 const x=event.target,root=x.closest?.('.oyDemo');if(!root)return;
 if(x.matches('[data-oy-rite]')&&known(x.value)){
  selection=x.value;study=null;HandGuide.resetDirection();refresh(root,'[data-oy-rite]',false);
 }else if(x.matches('[data-oy-step]')&&/^\d$/.test(x.value)){
  i=Number(x.value);study=null;refresh(root,'[data-oy-step]',true);
 }
});
document.addEventListener('click',event=>{
 const b=event.target.closest?.('button'),root=b?.closest('.oyDemo');if(!root||b.disabled)return;
 const d=b.dataset;
 if('skipDemo' in d){
  const target=root.parentNode.querySelector('ol.steps');
  if(target){target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({block:'start',behavior:'instant'})}
  return;
 }
 if('dir' in d){i=d.dir==='0'?0:Math.max(0,i+Number(d.dir));study=null;refresh(root,'[data-oy-step]',true);return}
 if(d.hand){HandGuide.set(d.hand);refresh(root,'[data-hand="'+d.hand+'"]',false);return}
 if(d.wrapOpen){study={rite:['edot','ash','chabad'].includes(d.wrapOpen)?d.wrapOpen:'ash',step:({2:'hold',3:'fore',6:'finger'})[i]||'fore'};refresh(root,'[data-wrap-return]',true);return}
 if('wrapReturn' in d){study=null;refresh(root,'[data-oy-step]',true);return}
 if(d.wrapTab&&study){
  const [group,v]=d.wrapTab.split('-');
  if(group==='rite')study.rite=v;else if(group==='part')study.step=v;
  refresh(root,'[data-wrap-tab="'+d.wrapTab+'"]',false);
 }
});
/* ---------- הנחת תפילין בדף אחד: קוראים מלמעלה למטה, בלי ללחוץ על כלום. המסך לא נכבה ----------
   הסדר: טלית, של יד, הכריכות, של ראש, האצבע. הציורים הם אלה של התרגול, לפי המנהג. */
function flow(G){
 const me=OR.me(),p=known(me.rite)&&me.father!=='shami'?me.rite:'',e=p==='edot',ch=p==='chabad',yem=me.rite==='yemen'||me.father==='shami',two=p==='ash'||p==='sf';
 household=p||'edot';selection='';page='tefillin';study=null;
 ['side-left','view-on','count-visible','digit-all','head-both','object-arm'].forEach(HandGuide.set);HandGuide.resetDirection();HandGuide.steps();
 const say=(id,n)=>{const x=((G.byId[id]||{}).steps||[]).filter(y=>y.say)[n||0];return x?'<div class="tf-say"><small>אומרים</small><p class="txt">'+OR.txt(x.say)+'</p></div>':''};
 const pic=(f,cls)=>'<div class="tf-pic '+(cls||'')+'"><img src="'+OR.url('img/guide/'+f+'.webp')+'" alt=""></div>';
 const art=n=>{const d=document.createElement('div');d.innerHTML=HandGuide.art(n);d.querySelectorAll('button,.gpMoment').forEach(b=>{const w=b.classList.contains('gpMoment')?b:b.closest('div,fieldset');if(w&&w!==d)w.remove()});return '<div class="oyDemo tf-art"><div class="hgFrame">'+d.innerHTML+'</div></div>'};
 const L=a=>a.map(x=>'<p>'+x+'</p>').join(''),S=[];
 const add=(t,b,o)=>S.push([t,b,o||{}]);
 add('הטלית',pic('lift')+say('tallit')+L(['עומדים, פותחים את הטלית מאחורי הגב ומברכים.']),{sub:'מי שאינו מתעטף בטלית גדולה עובר ישר לתפילין'});
 add('מתעטפים',pic('fold','sq')+L(ch?['מכסים את הראש והגוף, ומשאירים את הפנים גלויות.','שתי כנפות מלפנים ושתיים מאחור.']:['מכסים את הראש.','אוספים את הכנפות ומעבירים את כולן אל כתף שמאל. ממתינים רגע.','ואז פורשים את הטלית על הכתפיים והגב.']));
 add('של יד: מניחים',art(2)+L([(e?'יושבים. ':'')+'הבית על השריר, על עור חשוף, נוטה מעט אל הלב.','<b>עוד לא מהדקים.</b>']),{sub:'מי שכותב בימין מניח על שמאל. איטר מניח על ימין'});
 add('מברכים, ומיד מהדקים',say('tefillin')+L(['מושכים את הרצועה עד שהבית יציב.','<b>מכאן לא מדברים, עד ששל ראש מהודקות.</b>']));
 add('כורכים על הזרוע',art(3)+L(e?['אחרי ההידוק הרצועה פונה החוצה ויורדת מתחת למרפק.','סופרים פסים: 1, 2, 3, 4, 5, 6, 7, 8. התשיעי מוביל אל כף היד.','משאירים את הרצועה סביב כף היד, ועוברים לשל ראש.']:yem?['כורכים מן המרפק אל כף היד, לפי מנהג הבית.','משאירים את הרצועה סביב כף היד, ועוברים לשל ראש.']:[HandGuide.wrapText(),'משאירים את הרצועה סביב כף היד, ועוברים לשל ראש.']));
 add('של ראש',art(4)+L(['עומדים. הבית במרכז, מעל קו השיער ולא על המצח.','הקשר מאחור, באמצע, מעל השקע שבעורף.'].concat(two?['לפני ההידוק מברכים:']:['מהדקים בלי ברכה נוספת.']))+(two?'<div class="tf-say"><small>אומרים</small><p class="txt">'+OR.txt('בָּרוּךְ אַתָּה ה׳ אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם, אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו וְצִוָּנוּ עַל מִצְוַת תְּפִלִּין.')+'</p></div>'+L(['מהדקים, ואומרים בלחש: ברוך שם כבוד מלכותו לעולם ועד.']):''));
 add('שלוש כריכות על האצבע',art(6)+L([ch?'על האצבע האמצעית: בבסיס, באמצע, ושוב בבסיס.':'על האצבע האמצעית: אחת באמצע האצבע, ושתיים ליד כף היד.'])+say('tefillin',1));
 add('מסיימים את הרצועה',L([e?'מחזירים את הרצועה על גב כף היד, וכורכים את מה שנשאר סביב הכף.':'כורכים את מה שנשאר סביב כף היד.','זהו. אפשר להתפלל.']));
 const src=[].concat(...((G.byId.tefillin||{}).steps||[]).map(x=>x.src||[]),...((G.byId.tallit||{}).custom||[]).filter(x=>x.r===(p||'edot')).map(x=>x.src||[])),seen={};
 const uniq=src.filter(x=>x&&x[1]&&!seen[x[1]]&&(seen[x[1]]=1));
 const more=(t,b)=>'<details class="tf-more"><summary>'+t+'</summary>'+b+'</details>';
 return '<div class="tf"><p class="tf-top">דף אחד, מלמעלה למטה. מניחים את הטלפון מולך, והמסך לא ייכבה.</p>'+
  S.map((x,n)=>'<section class="tf-s"><h2><i>'+(n+1)+'</i>'+x[0]+'</h2>'+(x[2].sub?'<p class="tf-sub">'+x[2].sub+'</p>':'')+x[1]+'</section>').join('')+
  '<div class="tf-end">'+OR.ui.b('tefdone',OR.i('check',18)+'<span>הנחתי</span>','btn')+OR.ui.a('pray/shacharit','לשחרית','btn lite')+'</div>'+
  more('דיברתי באמצע, מה עושים?',L(two||ch?['דיברתם בין של יד לשל ראש? '+(ch?'מברכים על של ראש ״על מצות תפילין״.':'מברכים על של ראש שתי ברכות: ״להניח תפילין״ ו״על מצות תפילין״.')]:['דיברתם בין של יד לשל ראש? מברכים על של ראש ״על מצות תפילין״.']).concat(L(['דיברתם רק לצורך התפילין עצמן? לא מברכים שוב.','מחשבה שנדדה אינה הפסק. ענייה של דבר שבקדושה גם לא: שותקים ומקשיבים.'])))+
  more('איך חולצים',art(7)+L(['קודם הכריכות של האצבע.','אחר כך של ראש, בעמידה.','אחר כך של יד, ובסוף הטלית.']))+
  '<div class="tf-more2">'+OR.ui.a('guide/tefillin-wraps','לראות מקרוב: מנהגים, קשרים וכריכות','more')+'</div>'+OR.sources(uniq.slice(0,14))+'</div>'}
OR.act.tefdone=function(){OR.did.set('tefillin',1);OR.toast('נרשם. שיתקבל ברצון.',['ביטול','undid:tefillin']);OR.go('home')};
OR.guidance={open,flow};
/* שני כפתורי כניסה לתרגול (למסך הסידור והתפילה) */
OR.how=function(){
 return '<div class="pr-how">'+OR.ui.a('guide/tallit','<img src="'+OR.url('img/guide/garments.webp')+'" alt="" width="44" height="34"><span>עטיפת טלית</span>','')+OR.ui.a('guide/tefillin',OR.art.pi('tefillin',34)+'<span>הנחת תפילין</span>','')+'</div>';
};
})(globalThis.OR);
