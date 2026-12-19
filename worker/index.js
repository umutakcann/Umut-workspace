const ASSETS = /* ASSET_MAP */ {};
const MAX=50*1024*1024;
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
const hash=async value=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))),b=>b.toString(16).padStart(2,'0')).join('');
const safe=s=>typeof s==='string'&&s.length>0&&s.length<=180&&!/[\x00-\x1f\x7f]/.test(s);
async function identity(request){const id=request.headers.get('oai-authenticated-user-id');return id?'users/'+await hash(id)+'/':null;}
const normalize=s=>s.normalize('NFKC').trim().toLocaleLowerCase('en-US');
const uuid=/^[0-9a-f-]{36}$/;
export async function api(request,env){
 const url=new URL(request.url),path=url.pathname;
 const owner=await identity(request);
 if(path==='/api/session')return json({signedIn:!!owner,storageReady:!!env.BUCKET,maxFileBytes:MAX});
 if(!owner)return json({error:'Dosyaların için ChatGPT hesabınla giriş yap.'},401);
 if(!env.BUCKET)return json({error:'Dosya deposu hazır değil. Yükleme yapılmadı.'},503);
 if(!['GET','HEAD'].includes(request.method)&&request.headers.get('Origin')!==url.origin)return json({error:'İstek kaynağı geçersiz.'},403);
 if(path==='/api/folders'&&request.method==='GET'){
  const listing=await env.BUCKET.list({prefix:owner+'folders/',limit:1000,include:['customMetadata']});
  return json({folders:listing.objects.map(o=>({id:o.key.split('/').pop(),name:o.customMetadata?.name||'Proje'}))});
 }
 if(path==='/api/files'&&request.method==='GET'){
  const folder=url.searchParams.get('folder');if(!/^[a-f0-9]{64}$/.test(folder||''))return json({error:'Proje klasörünü seç.'},400);
  const cursor=url.searchParams.get('cursor')||undefined;
  const listing=await env.BUCKET.list({prefix:owner+'files/'+folder+'/',limit:100,include:['customMetadata'],cursor});
  return json({files:listing.objects.map(o=>{const m=o.customMetadata||{};return {id:o.key.split('/').pop(),folder,name:m.name||'dosya',category:m.category,stage:m.stage||'',mime:m.mime||'',size:o.size,uploaded:o.uploaded.toISOString()};}),cursor:listing.truncated?listing.cursor:null});
 }
 if(path==='/api/files'&&request.method==='POST'){
  let meta;try{meta=JSON.parse(decodeURIComponent(request.headers.get('X-File-Meta')||''));}catch{return json({error:'Dosya bilgileri geçersiz.'},400);}
  if(!safe(meta.name)||!safe(meta.project)||!['docs','sources','sprints'].includes(meta.category)||typeof meta.stage!=='string'||meta.stage.length>300)return json({error:'Dosya adı veya proje bilgileri geçersiz.'},400);
  if(meta.category==='sprints'&&!meta.stage.trim())return json({error:'Önce sprint seç.'},400);
  const declared=Number(request.headers.get('Content-Length'));
  if(!Number.isSafeInteger(declared)||declared<0||declared>MAX)return json({error:'Dosya başına en fazla 50 MB yüklenebilir.'},413);
  // Count bytes before storage even if the sender omits or lies about Content-Length.
  const reader=request.body?.getReader();const chunks=[];let total=0;
  if(reader){while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>MAX){await reader.cancel();return json({error:'Dosya 50 MB sınırını aşıyor.'},413);}chunks.push(value);}}
  const folder=meta.folder&&/^[a-f0-9]{64}$/.test(meta.folder)?meta.folder:await hash(normalize(meta.project));
  if(meta.folder&&!await env.BUCKET.head(owner+'folders/'+folder))return json({error:'Seçili klasör bulunamadı.'},404);
  const id=crypto.randomUUID();
  const mime=(request.headers.get('Content-Type')||'application/octet-stream').slice(0,120);
  // Keep arbitrary uploads inert; only safe raster images can be rendered inline.
  const bytes=new Uint8Array(total);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength;}chunks.length=0;
  await env.BUCKET.put(owner+'files/'+folder+'/'+id,bytes,{customMetadata:{name:meta.name,category:meta.category,stage:meta.stage,mime},httpMetadata:{contentType:'application/octet-stream'}});
  if(!meta.folder)await env.BUCKET.put(owner+'folders/'+folder,'',{customMetadata:{name:meta.project}});
  return json({id,folder,name:meta.name,size:total,stored:true},201);
 }
 const match=path.match(/^\/api\/files\/([a-f0-9]{64})\/([a-f0-9-]{36})$/);
 if(match&&['GET','HEAD'].includes(request.method)){
  const [,folder,id]=match;if(!uuid.test(id))return json({error:'Dosya bulunamadı.'},404);
  const object=await env.BUCKET.get(owner+'files/'+folder+'/'+id);
  if(!object)return json({error:'Dosya bulunamadı veya bu hesapta değil.'},404);
  const meta=object.customMetadata||{},inline=url.searchParams.get('preview')==='1'&&['image/png','image/jpeg','image/webp','image/gif','image/avif'].includes(meta.mime);
  return new Response(request.method==='HEAD'?null:object.body,{headers:{'Content-Type':inline?meta.mime:'application/octet-stream','Content-Disposition':(inline?'inline':'attachment')+"; filename*=UTF-8''"+encodeURIComponent(meta.name||'dosya'),'Content-Length':String(object.size),'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; sandbox",'ETag':object.httpEtag}});
 }
 return json({error:'İşlem bulunamadı.'},404);
}
export default {async fetch(request,env){
 try{
  const path=new URL(request.url).pathname;
  if(path.startsWith('/api/'))return await api(request,env);
  if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405});
  const item=ASSETS[path==='/'?'/index.html':path];if(!item)return new Response('Not found',{status:404});
  return new Response(request.method==='HEAD'?null:Uint8Array.from(atob(item.data),c=>c.charCodeAt(0)),{headers:{'Content-Type':item.type,'Cache-Control':(path==='/'||path==='/index.html'||path==='/workspace-version.txt')?'no-store':'no-cache','X-Content-Type-Options':'nosniff'}});
 }catch(e){return json({error:'İşlem tamamlanamadı. Bağlantını kontrol edip tekrar dene.'},500);}
}};
