const C='doors-v1';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html'])).catch(()=>{}))});
// kept for offline: Street Sheet's own files and map tiles. Nothing else (team data, live feeds, the games) goes through here.
const mine=u=>{try{const x=new URL(u);return x.href.startsWith(self.registration.scope)||/(^|\.)tile\.openstreetmap\.org$/.test(x.hostname)}catch(e){return false}};
// clean out what older versions saved: copies of every team update and live feed
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!=='lc-dw').map(x=>caches.delete(x))))
 .then(()=>caches.open(C)).then(c=>c.keys().then(L=>Promise.all(L.filter(r=>!mine(r.url)).map(r=>c.delete(r))))).catch(()=>{}).then(()=>self.clients.claim()))});
// Network first: every launch loads the newest version from the site. Offline, it falls back to the last saved copy.
self.addEventListener('fetch',e=>{const r=e.request;
 if(r.method!=='GET'||!mine(r.url)||r.headers.has('range')||(r.headers.get('accept')||'').includes('text/event-stream'))return;
 e.respondWith(fetch(r,{cache:'no-store'}).then(res=>{if(res.status===200){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp)).catch(()=>{})}return res})
  .catch(()=>caches.match(r).then(m=>m||(r.mode==='navigate'?caches.match('index.html'):Response.error()))));
});
// notifications from the street-sheet-alerts job: chat, teammates' deals, comeback reminders, evening boosts, the 8 PM recap
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(_){d={body:e.data?e.data.text():''}}
 e.waitUntil(self.registration.showNotification(d.title||'Street Sheet',{body:d.body||'',icon:'icon-192.png',badge:'icon-192.png',tag:d.tag||undefined,renotify:!!d.tag,data:{url:d.url||'./'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const url=new URL((e.notification.data&&e.notification.data.url)||'./',self.registration.scope),tab=url.searchParams.get('tab');
 e.waitUntil((async()=>{const L=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  for(const c of L)if(c.url.startsWith(self.registration.scope)){try{await c.focus()}catch(_){}if(tab)c.postMessage({sstab:tab});return}
  await self.clients.openWindow(url.href)})())});
