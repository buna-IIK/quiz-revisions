const VERSION='quiz-v16';
const APP=['./','./index.html','./manifest.webmanifest','./entrainement.js','./sauvegarde.js','./revision.js','./binaire.js','./carnet.js','./clavier.js','./cours.js'];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(VERSION).then(c=>c.addAll(APP)));
  self.skipWaiting();
});

self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==VERSION&&x!=='quiz-images').map(x=>caches.delete(x)))));
  self.clients.claim();
});

self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET') return;
  const u=new URL(e.request.url);
  if(u.hostname==='upload.wikimedia.org'||e.request.destination==='image'){
    e.respondWith(caches.open('quiz-images').then(async c=>{
      const hit=await c.match(e.request); if(hit) return hit;
      try{ const r=await fetch(e.request); c.put(e.request,r.clone()); return r; }
      catch(err){ return new Response('',{status:404}); }
    }));
    return;
  }
  if(u.origin===location.origin){
    e.respondWith(caches.open(VERSION).then(async c=>{
      const hit=await c.match(e.request,{ignoreSearch:true});
      const net=fetch(e.request).then(r=>{ if(r.ok) c.put(e.request,r.clone()); return r; }).catch(()=>null);
      return hit||(await net)||(await c.match('./index.html'))||new Response('Hors ligne',{status:503});
    }));
  }
});
