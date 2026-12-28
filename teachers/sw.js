/* Numerics for Teachers: every file on this site is locked. This opens them on the teacher's own computer once the password has been given. */
const APP=new URL('app/',self.registration.scope).href,ROOT=self.registration.scope;let KEY=null,MAN=null,MT=0;const MEM=new Map();
const db=()=>new Promise((r,j)=>{const q=indexedDB.open('numerics-teachers-2',1);q.onupgradeneeded=()=>q.result.createObjectStore('k');q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)});
const imp=b=>crypto.subtle.importKey('raw',b,'AES-GCM',false,['decrypt']);
const getKey=async()=>{if(KEY)return KEY;const d=await db(),b=await new Promise((r,j)=>{const q=d.transaction('k').objectStore('k').get('raw');q.onsuccess=()=>r(q.result||null);q.onerror=()=>j(q.error)});return b?KEY=await imp(Uint8Array.from(b)):null};
const open_=async(k,b)=>crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},k,b.slice(12));
self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('message',e=>{const d=e.data||{};if(d.t!=='key')return;e.waitUntil((async()=>{let m='ok';try{MAN=null;MEM.clear();KEY=await imp(Uint8Array.from(d.b));await manifest(KEY,true)}catch(x){m=String(x&&x.message||x)}e.ports[0]&&e.ports[0].postMessage(m)})())});
const manifest=async(k,fresh)=>{if(MAN&&!(fresh&&Date.now()-MT>60000))return MAN;try{const r=await fetch(ROOT+'m.bin',{cache:'no-cache'});if(!r.ok)throw 0;const b=await r.arrayBuffer();MAN=JSON.parse(new TextDecoder().decode(await open_(k,b)));MT=Date.now();try{const c=await caches.open('nt'),keep=new Set(Object.values(MAN).map(v=>v[0]));for(const q of await c.keys())if(!keep.has(q.url.split('/').pop().replace('.bin','')))await c.delete(q)}catch(_){}}catch(x){if(!MAN)throw x}return MAN};
const get=async(k,n)=>{if(MEM.has(n)){const v=MEM.get(n);MEM.delete(n);MEM.set(n,v);return v}const u=ROOT+'d/'+n+'.bin';let c=null,r=null;try{c=await caches.open('nt');r=await c.match(u)}catch(_){}
 if(!r){r=await fetch(u);if(!r.ok)throw new Error('net '+r.status);if(c)try{await c.put(u,r.clone())}catch(_){}}
 const b=await open_(k,await r.arrayBuffer());if(b.byteLength<16e6){MEM.set(n,b);let s=0;for(const v of MEM.values())s+=v.byteLength;for(const q of MEM.keys()){if(s<=24e6||MEM.size<2)break;s-=MEM.get(q).byteLength;MEM.delete(q)}}return b};
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||!u.href.startsWith(APP))return;e.respondWith((async()=>{
 const nav=e.request.mode==='navigate',top=e.request.destination==='document';let k=null;try{k=await getKey()}catch(_){}
 if(u.href===APP+'ping'){let m=null;try{m=k&&await manifest(k)}catch(_){}return new Response(JSON.stringify({key:!!k,files:m?Object.keys(m).length:0}),{headers:{'Content-Type':'application/json','Cache-Control':'no-store'}})}
 if(!k)return nav?Response.redirect(ROOT+'?e=key',302):new Response('',{status:403});
 let p=decodeURIComponent(u.href.slice(APP.length).split(/[?#]/)[0]);if(!p||p.endsWith('/'))p+='index.html';
 let m;try{m=await manifest(k,top)}catch(x){return top?Response.redirect(ROOT+'?e=files',302):new Response('',{status:503})}
 const f=m[p];if(!f)return new Response('Not found',{status:404});
 let b;try{b=await get(k,f[0])}catch(x){return new Response('This did not load. Check the internet and try again.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}})}
 const h={'Content-Type':f[1],'Accept-Ranges':'bytes','Cache-Control':'no-store'},g=/^bytes=(\d*)-(\d*)$/.exec(e.request.headers.get('range')||'');
 if(g&&(g[1]||g[2])){const n=b.byteLength;let a=g[1]?+g[1]:Math.max(0,n-+g[2]),z=g[1]&&g[2]?Math.min(+g[2],n-1):n-1;if(a>=n||a>z)return new Response('',{status:416,headers:{'Content-Range':'bytes */'+n}});return new Response(b.slice(a,z+1),{status:206,headers:{...h,'Content-Range':`bytes ${a}-${z}/${n}`,'Content-Length':String(z-a+1)}})}
 return new Response(b,{status:200,headers:{...h,'Content-Length':String(b.byteLength)}})})())});
