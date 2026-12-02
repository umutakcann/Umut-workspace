import test from 'node:test';
import assert from 'node:assert/strict';
import {api} from '../worker/index.js';
const origin='https://workspace.example';
class Bucket{
 objects=new Map();
 async put(key,body,opts={}){this.objects.set(key,{body:body instanceof Uint8Array?body:new TextEncoder().encode(body),customMetadata:opts.customMetadata||{},uploaded:new Date()});}
 async get(key){const o=this.objects.get(key);return o&&{...o,size:o.body.byteLength,httpEtag:'test'};}
 async head(key){return this.get(key);}
 async list({prefix}){return {objects:[...this.objects].filter(([key])=>key.startsWith(prefix)).map(([key,o])=>({key,...o,size:o.body.length})),truncated:false};}
}
function req(path,options={},user='alice'){
 const headers=new Headers(options.headers);if(user)headers.set('oai-authenticated-user-id',user);
 if(options.method==='POST')headers.set('Origin',origin);
 return new Request(origin+path,{...options,headers});
}
function upload(project,name,category='docs',stage=''){
 const bytes=new Uint8Array([0,1,2,255]);
 return req('/api/files',{method:'POST',headers:{'Content-Type':name.endsWith('.png')?'image/png':'text/html','Content-Length':'4','X-File-Meta':encodeURIComponent(JSON.stringify({project,name,category,stage}))},body:bytes});
}
test('Anonymous access and foreign-origin writes rejected before reading bucket',async()=>{
 const env={BUCKET:new Bucket()};
 assert.equal((await api(req('/api/files',{},null),env)).status,401);
 const request=upload('Velora','test.txt');request.headers.set('Origin','https://other.example');
 assert.equal((await api(request,env)).status,403);assert.equal(env.BUCKET.objects.size,0);
});
test('Arbitrary binary upload persists, folders match across devices, downloads stay owner-only',async()=>{
 const env={BUCKET:new Bucket()};
 const first=await api(upload('Velora','görsel.png'),env);assert.equal(first.status,201);
 const f=await first.json();
 assert.equal((await api(req('/api/files?folder='+f.folder),env)).status,200);
 const list=await(await api(req('/api/files?folder='+f.folder),env)).json();assert.equal(list.files[0].name,'görsel.png');
 const path='/api/files/'+f.folder+'/'+f.id;
 assert.deepEqual([...new Uint8Array(await(await api(req(path),env)).arrayBuffer())],[0,1,2,255]);
 assert.equal((await api(req(path,{},'bob'),env)).status,404);
 assert.equal((await(await api(req('/api/folders',{},'bob'),env)).json()).folders.length,0);
 const second=await(await api(upload('Velora','notes.zip','sources'),env)).json();assert.equal(second.folder,f.folder);
 assert.equal((await api(req(path+'?preview=1'),env)).headers.get('Content-Type'),'image/png');
});
test('HTML and SVG stay inert, no invalid sprint or oversized writes',async()=>{
 const env={BUCKET:new Bucket()};
 const f=await(await api(upload('Indie Founder','x.svg'),env)).json();
 const r=await api(req('/api/files/'+f.folder+'/'+f.id+'?preview=1'),env);
 assert.equal(r.headers.get('Content-Type'),'application/octet-stream');
 assert.match(r.headers.get('Content-Disposition'),/^attachment/);
 assert.equal((await api(upload('Velora','sprint.pdf','sprints'),env)).status,400);
 const big=upload('Velora','big.zip');big.headers.set('Content-Length',String(51*1024*1024));
 assert.equal((await api(big,env)).status,413);
});
