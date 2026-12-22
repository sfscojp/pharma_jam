const CACHE='pharma-jam-v3.1.0';
const AUDIO=['garden','study','night','victory','tap','correct','wrong','clear','test'].map(k=>'./assets/audio/'+k+'.mp3');
const CRITICAL=['./','./index.html','./style.css?v=3.1','./data.js?v=3.1','./course-data.js?v=3.1','./exam-cases.js?v=3.1','./visual.js?v=3.1','./art.js?v=3.1','./cinema-core.js?v=3.1','./sound-media.js?v=3.1','./sound.js?v=3.1','./episodes.js?v=3.1','./lesson-lab.js?v=3.1','./course-ui.js?v=3.1','./app.js?v=3.1',...AUDIO];
const OPTIONAL=['./manifest.webmanifest','./assets/atelier.png','./assets/family.png','./assets/icon-192.png','./assets/icon-512.png','./assets/water.mp4','./assets/reaction.mp4','./assets/solution.mp4','./assets/titration.mp4','./assets/redox.mp4','./assets/gas.mp4'];
self.addEventListener('install',e=>{e.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(CRITICAL.map(u=>new Request(u,{cache:'reload'})));await Promise.allSettled(OPTIONAL.map(u=>cache.add(new Request(u,{cache:'reload'}))));await self.skipWaiting()})())});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('pharma-jam-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const req=e.request,url=new URL(req.url);if(req.method!=='GET'||url.origin!==location.origin)return;e.respondWith((async()=>{
 const cache=await caches.open(CACHE);
 if(req.mode==='navigate'){try{const res=await fetch(req,{cache:'no-cache'});if(res.ok){await cache.put(req,res.clone());return res}}catch{}return await cache.match(req)||await cache.match('./index.html')||new Response('Offline',{status:503})}
 const range=req.headers.get('range'),media=/\.(mp4|mp3|m4a|wav)$/i.exec(url.pathname);
 if(range&&media){
  // Safari often uses a byte-range request even for the first audio read.
  // Do not cache 206 responses: Cache.put rejects partial responses.
  let full=await cache.match(url.href);
  if(!full||full.status!==200)return fetch(req);
  const buf=await full.arrayBuffer(),m=/^bytes=(\d*)-(\d*)$/.exec(range),len=buf.byteLength;
  if(!m||(!m[1]&&!m[2]))return fetch(req);
  let start=m[1]?Number(m[1]):Math.max(0,len-Number(m[2])),end=m[1]&&m[2]?Math.min(Number(m[2]),len-1):len-1;
  if(start>end||start>=len)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+len}});
  const mime={'mp4':'video/mp4','mp3':'audio/mpeg','m4a':'audio/mp4','wav':'audio/wav'}[media[1].toLowerCase()];
  return new Response(buf.slice(start,end+1),{status:206,headers:{'Content-Type':mime,'Content-Range':'bytes '+start+'-'+end+'/'+len,'Content-Length':String(end-start+1),'Accept-Ranges':'bytes'}})
 }
 let cached=await cache.match(req);if(cached)return cached;
 let res=await fetch(req);if(res.status===200&&url.pathname.startsWith(new URL('./',self.registration.scope).pathname)){try{await cache.put(req,res.clone())}catch{}}
 return res
})())});
