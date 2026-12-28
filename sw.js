/* Mi Hucha: guarda la app en el móvil para que abra sin internet. Tus datos no pasan por aquí (están en el móvil). */
const CACHE="mihucha-v5";
const CORE=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png","icon-claro-192.png","icon-claro-512.png","icon-claro-maskable-512.png","icon-mono-512.png","xlsx.full.min.js"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const req=e.request;if(req.method!=="GET")return;
  const url=new URL(req.url);
  /* la propia app: abre al momento con lo guardado y se actualiza por detrás para la próxima vez */
  if(req.mode==="navigate"||url.origin===location.origin){
    e.respondWith(caches.open(CACHE).then(async c=>{
      const key=req.mode==="navigate"?"index.html":req;
      const hit=await c.match(key,{ignoreSearch:req.mode==="navigate"});
      const net=fetch(req).then(r=>{if(r&&r.ok)c.put(key,r.clone());return r}).catch(()=>null);
      return hit||(await net)||new Response("Sin conexión",{status:503});
    }));return;
  }
  /* letras y librería del Excel: se guardan la primera vez */
  if(/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)){
    e.respondWith(caches.open(CACHE).then(async c=>{const hit=await c.match(req);if(hit)return hit;
      try{const r=await fetch(req);if(r&&(r.ok||r.type==="opaque"))c.put(req,r.clone());return r}catch(x){return new Response("",{status:503})}}));
  }
});
