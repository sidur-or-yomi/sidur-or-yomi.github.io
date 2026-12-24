/* אור יומי באתר: הליבה נשמרת במכשיר מיד, וכל ספר נשמר כשפותחים אותו. הרשימה והגרסה נכתבות בבנייה (tools/site.cjs) */
var V='3cbe82b13b',PV='48544523',CORE=["index.html","manifest.webmanifest","css/app.css","js/all.js","js/late.js","data/communities.js","fonts/OFL.txt","fonts/assistant-he.woff2","fonts/assistant-la.woff2","fonts/ezra-license.txt","fonts/ezra.woff","fonts/frank-he.woff2","fonts/frank-la.woff2","fonts/rashi-he.woff2","fonts/solitreo-he.woff2","icons/icon-180.png","icons/icon-192.png","icons/icon-64.png"];
self.addEventListener('install',function(e){e.waitUntil(caches.open('or-core-'+V).then(function(c){return Promise.all(CORE.map(function(u){return c.add(new Request(u,{cache:'no-cache'}))}))}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return (x.indexOf('or-core-')===0&&x!=='or-core-'+V)||(x.indexOf('or-packs')===0&&x!=='or-packs-'+PV)}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){
 var r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||u.pathname.indexOf('/api/')===0)return;
 if(r.mode==='navigate'){e.respondWith(fetch(r).then(function(x){return x.ok||x.redirected||x.type==='opaqueredirect'?x:Promise.reject()}).catch(function(){return caches.match('index.html')}));return}
 var pack=/\/packs\//.test(u.pathname);
 e.respondWith(caches.match(r,{ignoreSearch:true}).then(function(h){return h||fetch(pack?r:new Request(r.url,{cache:'no-cache',credentials:'same-origin'})).then(function(x){if(x.ok&&x.type==='basic'){var c=x.clone();caches.open(pack?'or-packs-'+PV:'or-core-'+V).then(function(k){k.put(r,c)})}return x})}))
});
/* תזכורת: הצלצול ריק, והמילים שמורות במכשיר. מציגים את התזכורת שהגיע זמנה */
self.addEventListener('push',function(e){e.waitUntil(caches.open('or-notes').then(function(c){return c.match(new URL('__notes',self.registration.scope).href)}).then(function(r){return r?r.json():[]}).catch(function(){return []}).then(function(l){
 var now=Date.now(),x=l.filter(function(i){return i.at<=now+90000&&i.until>now}).pop()||{id:'or',title:'אור יומי',body:'הסידור מחכה לך.',path:'home'};
 return self.registration.showNotification(x.title,{body:x.body,tag:x.id,icon:'icons/icon-192.png',badge:'icons/icon-64.png',lang:'he',dir:'rtl',data:x.path||'home'})}))});
self.addEventListener('notificationclick',function(e){e.notification.close();var u=self.registration.scope+'#'+(e.notification.data||'home');e.waitUntil(self.clients.matchAll({type:'window'}).then(function(l){for(var i=0;i<l.length;i++)if(l[i].focus){if(l[i].navigate)l[i].navigate(u).catch(function(){});return l[i].focus()}return self.clients.openWindow(u)}))});
