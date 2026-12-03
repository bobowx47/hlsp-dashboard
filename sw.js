const CACHE='hlsp-dash-v7-icon8';
const SHELL=['./','./index.html','./manifest.webmanifest','./icon-192.png?v=8','./icon-512.png?v=8'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k))))
    .then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  // 密文二进制文件绝不经过 SW：clone/缓存 1.8MB 会让 fetch 卡几十秒（桌面端打不开的根因）
  if(req.url.indexOf('dashboard.enc')>=0)return;
  e.respondWith(
    fetch(req,{cache:'no-store'}).then(resp=>{
      if(resp&&resp.ok){const cp=resp.clone();caches.open(CACHE).then(c=>c.put(req,cp))}
      return resp;
    }).catch(()=>caches.match(req).then(r=>r||(req.mode==='navigate'?caches.match('./index.html'):Response.error())))
  );
});
