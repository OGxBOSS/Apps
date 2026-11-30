// Lovecraft alerts. Shows the notifications the alert job sends, and opens the right war when one is tapped.
// It does not cache anything: Lovecraft always loads its newest version.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(_){d={body:e.data?e.data.text():''}}
 e.waitUntil(self.registration.showNotification(d.title||'Iron Fall',{body:d.body||'',icon:'icon-192.png',badge:'icon-192.png',tag:d.tag||undefined,renotify:!!d.tag,data:{url:d.url||'./'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const url=new URL((e.notification.data&&e.notification.data.url)||'./',self.registration.scope),war=url.searchParams.get('war');
 e.waitUntil((async()=>{const L=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  for(const c of L)if(c.url.startsWith(self.registration.scope)){try{await c.focus()}catch(_){}if(war)c.postMessage({lcwar:war});return}
  await self.clients.openWindow(url.href)})())});
