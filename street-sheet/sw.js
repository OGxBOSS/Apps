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
