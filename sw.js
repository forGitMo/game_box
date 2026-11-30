/* Service Worker: Netzwerk zuerst (so kommen Updates sofort an), bei fehlendem Netz aus dem Cache. */
const V="spielebox-v8",FILES=["./","index.html","css/style.css","js/app.js","js/net.js","js/storage.js","js/hl.js","js/wr.js","js/wl.js","js/vendor/peerjs.min.js","js/vendor/qrcode.js","assets/fonts/press-start-2p-latin-400-normal.woff2","assets/fonts/vt323-latin-400-normal.woff2","manifest.webmanifest","assets/icon-192.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET"||new URL(r.url).origin!==location.origin)return;
  e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r).then(m=>m||caches.match("index.html"))))});
