const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pretty=n=>n>=1048576?(n/1048576).toFixed(1)+' MB':n>=1024?Math.ceil(n/1024)+' KB':n+' B';
const names={docs:'Dokümanlar',sources:'Kaynaklar',sprints:'Sprint dosyaları'};
async function api(url,options={}){
 const r=await fetch(url,{credentials:'same-origin',cache:'no-store',...options});
 let data;try{data=await r.json();}catch{throw Error('Sunucu yanıtı okunamadı. Sayfayı yenileyip tekrar dene.');}
 if(!r.ok)throw Error(data.error||'İşlem tamamlanamadı.');
 return data;
}
export function mountProjectFiles(root,{project,stages,category='docs',initialStage='',isDemo=false}){
 let folders=[],folder='',files=[],cursor=null,query='',selectedStage=initialStage,busy=false,requestId=0;
 root.innerHTML=`<section class="file-area"><div class="heading"><h2>${names[category]}</h2><button id="files-refresh" type="button">Yenile</button></div><div id="files-auth"><p>Dosya hesabı kontrol ediliyor…</p></div><div id="files-workspace" hidden><div class="notice">Dosyalar hesabına özel saklanır. PC ve iPhone’da aynı ChatGPT hesabını kullan. Yeni klasörler proje adına göre oluşturulur; aynı adlı proje aynı dosya klasörünü açar. Projeyi yeniden adlandırdıysan eski klasörünü aşağıdan seçebilirsin.</div><label for="file-folder">Dosya klasörü</label><select id="file-folder"></select>${category==='sprints'?`<label for="file-stage">İlgili sprint</label><select id="file-stage"><option value="">Sprint seç</option>${stages.map(s=>`<option value="${esc(s.title)}" ${s.title===selectedStage?'selected':''}>${esc(s.title)}</option>`).join('')}</select>`:''}<div class="upload-zone"><label for="project-file-input">Dosya veya görüntü ekle</label><input id="project-file-input" type="file" multiple><p>Her dosya türü · Dosya başına en fazla 50 MB. Dosya seçmek yüklemeyi başlatır.</p></div><div id="file-upload-status" role="status" aria-live="polite"></div><label for="file-search">Dosyalarda ara</label><input id="file-search" type="search" placeholder="Dosya adı"><div id="file-results"></div><button id="files-more" hidden type="button">Daha fazla dosya</button></div></section>`;
 const $=s=>root.querySelector(s);
 const message=text=>{if(root.isConnected)$('#file-upload-status').textContent=text;};
 function draw(){
  if(!root.isConnected)return;
  const found=files.filter(f=>f.category===category&&(!selectedStage||f.stage===selectedStage)&&f.name.toLocaleLowerCase('tr').includes(query.toLocaleLowerCase('tr'))).sort((a,b)=>b.uploaded.localeCompare(a.uploaded));
  $('#file-results').innerHTML=found.map(f=>{
   const url='/api/files/'+f.folder+'/'+f.id;
   const image=['image/png','image/jpeg','image/webp','image/gif','image/avif'].includes(f.mime);
   return `<article class="card file-card">${image?`<a href="${url}" download><img src="${url}?preview=1" loading="lazy" alt="${esc(f.name)}"></a>`:''}<div><h3>${esc(f.name)}</h3><p class="subtle">${pretty(f.size)} · ${esc(new Date(f.uploaded).toLocaleDateString('tr-TR'))}${f.stage?' · '+esc(f.stage):''}</p><a class="file-download" href="${url}" download>İndir / Dosyalar’a kaydet</a></div></article>`;
  }).join('')||'<div class="empty"><h3>Henüz dosya yok</h3><p>Bu bölüme ilk dosyanı yukarıdan ekle.</p></div>';
  $('#files-more').hidden=!cursor;
 }
 async function load(append=false){
  const ticket=++requestId;
  if(!folder){files=[];cursor=null;draw();return;}
  try{message('Dosyalar getiriliyor…');const r=await api('/api/files?folder='+folder+(append&&cursor?'&cursor='+encodeURIComponent(cursor):''));if(ticket!==requestId||!root.isConnected)return;files=append?[...files,...r.files]:r.files;cursor=r.cursor;draw();message('Dosyaların hesabındaki depodan getirildi.');}
  catch(e){message(e.message);}
 }
 function folderOptions(){
  const exact=folders.find(f=>f.name.normalize('NFKC').trim().toLocaleLowerCase('en-US')===project.name.normalize('NFKC').trim().toLocaleLowerCase('en-US'));
  if(!folder&&exact)folder=exact.id;
  $('#file-folder').innerHTML=`<option value="">${esc(project.name)} · yeni klasör</option>`+folders.map(f=>`<option value="${f.id}" ${f.id===folder?'selected':''}>${esc(f.name)}</option>`).join('');
 }
 async function init(){
  try{
   if(isDemo){$('#files-auth').innerHTML='<p>Örnek alanda dosya yüklenmez. Gerçek çalışma alanına dön.</p>';return;}
   const session=await api('/api/session');if(!root.isConnected)return;
   if(!session.signedIn){$('#files-auth').innerHTML='<article class="card"><h3>Dosyaların her cihazında yanında</h3><p>Dosya yüklemek ve kayıtlı dosyalarını görmek için aynı hesabınla giriş yap.</p><a class="signin-button" href="/signin-with-chatgpt?return_to=%2F%23projects" target="_top">ChatGPT ile giriş yap</a></article>';return;}
   if(!session.storageReady)throw Error('Dosya deposu şu anda hazır değil. Hiçbir dosya yüklenmedi.');
   $('#files-auth').innerHTML='<p class="storage-state">Hesaba bağlı dosya deposu hazır</p>';$('#files-workspace').hidden=false;
   folders=(await api('/api/folders')).folders;if(!root.isConnected)return;folderOptions();await load();
  }catch(e){if(root.isConnected)$('#files-auth').textContent=e.message;}
 }
 $('#file-search').oninput=e=>{query=e.target.value;draw();};
 $('#file-folder').onchange=async e=>{if(busy)return;folder=e.target.value;cursor=null;await load();};
 $('#file-stage')?.addEventListener('change',e=>{selectedStage=e.target.value;draw();});
 $('#files-refresh').onclick=()=>busy?message('Yükleme bitene kadar bekle.'):init();
 $('#files-more').onclick=()=>load(true);
 $('#project-file-input').onchange=async e=>{
  const selected=Array.from(e.target.files||[]);if(busy||!selected.length)return;
  if(category==='sprints'&&!selectedStage){message('Dosya eklemeden önce sprint seç.');e.target.value='';return;}
  const invalid=selected.find(f=>f.size>50*1024*1024||f.name.length>180);
  if(invalid){message(invalid.name+': dosya 50 MB veya 180 karakterlik ad sınırını aşıyor. Yükleme başlamadı.');e.target.value='';return;}
  busy=true;$('#project-file-input').disabled=true;$('#file-folder').disabled=true;if($('#file-stage'))$('#file-stage').disabled=true;
  let succeeded=0,failed=0;
  // Sequential transfers keep mobile memory use bounded; confirm each save individually.
  for(const f of selected){
   message(`${succeeded+failed+1}/${selected.length} · ${f.name} yükleniyor. Bu ekranı açık tut.`);
   try{
    const result=await api('/api/files',{method:'POST',headers:{'Content-Type':f.type||'application/octet-stream','X-File-Meta':encodeURIComponent(JSON.stringify({name:f.name,project:project.name,folder,category,stage:selectedStage}))},body:f});
    folder=result.folder;succeeded++;
   }catch(err){failed++;if(root.isConnected){const p=document.createElement('p');p.textContent=f.name+': '+err.message;$('#files-auth').append(p);}}
  }
  if(root.isConnected){folders=(await api('/api/folders').catch(()=>({folders}))).folders;folderOptions();await load();message(`${succeeded} dosya kaydedildi.${failed?' '+failed+' dosya yüklenemedi; üstteki hata açıklamasına bak.':''}`);$('#project-file-input').value='';$('#project-file-input').disabled=false;$('#file-folder').disabled=false;if($('#file-stage'))$('#file-stage').disabled=false;}
  busy=false;
 };
 init();
 return {get busy(){return busy;}};
}
