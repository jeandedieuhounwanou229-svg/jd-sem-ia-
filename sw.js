/* JD SEM MATHS IA : service worker (installation + ouverture hors connexion) */
const V="jdsem-v2",SHELL=["./","index.html","manifest.json","icon-192.png","icon-512.png"];
const LIBS=/^https:\/\/(cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com|www\.gstatic\.com\/firebasejs)\//;
self.addEventListener("install",e=>{
 e.waitUntil(caches.open(V).then(c=>Promise.all(SHELL.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",e=>{
 e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch",e=>{
 const r=e.request;if(r.method!=="GET")return;
 const u=new URL(r.url);
 if(r.mode==="navigate"){                       /* pages : réseau d'abord (mises à jour immédiates), cache si hors ligne */
  e.respondWith(
   Promise.race([fetch(r),new Promise((_,no)=>setTimeout(no,6000))])
    .then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(V).then(c=>c.put("index.html",cp))}return res})
    .catch(()=>caches.match("index.html").then(m=>m||caches.match("./")))
  );
  return;
 }
 if(u.origin===location.origin){                /* fichiers de l'appli : cache puis mise à jour */
  e.respondWith(caches.match(r).then(m=>{const n=fetch(r).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res}).catch(()=>m);return m||n}));
  return;
 }
 if(LIBS.test(r.url)){                          /* bibliothèques (KaTeX, mathjs, Firebase…) : cache d'abord */
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res&&(res.ok||res.type==="opaque")){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res})));
 }
 /* tout le reste (Firebase, serveur IA, Wikipédia…) passe directement par le réseau */
});
