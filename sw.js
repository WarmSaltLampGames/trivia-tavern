/* Travis’s Trivia Tavern: offline support */
const VERSION="tavern-v2";
const CORE=["./","./index.html","./manifest.webmanifest","./icon-180.png","./icon-192.png","./icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION&&k!=="tavern-fonts").map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const r=e.request;if(r.method!=="GET")return;
  const u=new URL(r.url);
  // the game page: try the network first so updates arrive, fall back to the saved copy offline
  if(r.mode==="navigate"||(u.origin===location.origin&&u.pathname.endsWith("index.html"))){
    e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(VERSION).then(ca=>ca.put("./index.html",c));return res}).catch(()=>caches.match("./index.html").then(m=>m||caches.match("./"))));return}
  // Google Fonts: keep a copy after the first online visit
  if(u.hostname==="fonts.googleapis.com"||u.hostname==="fonts.gstatic.com"){
    e.respondWith(caches.open("tavern-fonts").then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{c.put(r,res.clone());return res}))));return}
  if(u.origin===location.origin){e.respondWith(caches.match(r).then(m=>m||fetch(r)))}
});
