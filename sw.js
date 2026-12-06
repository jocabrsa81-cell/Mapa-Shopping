const V='mapa-shopping-v1', TILES='mapa-shopping-tiles';
const SHELL=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png',
 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css',
 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!==TILES).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
async function trim(){const c=await caches.open(TILES);const k=await c.keys();for(let i=0;i<k.length-800;i++)await c.delete(k[i]);}
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.hostname==='tile.openstreetmap.org'){
    e.respondWith(caches.open(TILES).then(async c=>{const hit=await c.match(r);if(hit)return hit;
      try{const res=await fetch(r);if(res.ok){c.put(r,res.clone());trim();}return res;}catch(err){return hit||Response.error();}}));
    return;
  }
  if(u.hostname.includes('overpass')||u.hostname==='maps.mail.ru')return;
  if(u.hostname==='cdnjs.cloudflare.com'){e.respondWith(caches.match(r).then(h=>h||fetch(r)));return;}
  if(u.origin===location.origin){
    e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put(r,cp));return res;})
      .catch(()=>caches.match(r).then(h=>h||caches.match('./index.html'))));
  }
});
