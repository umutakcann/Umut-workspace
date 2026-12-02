import {projectBase,stageBase,taskBase,artifactBase,validate} from './data.js';
export const PLAN_VERSION='portclarity-s38-2026-11-05-v1';
const library=id=>`https://chatgpt.com/library?file_id=${id}&account_id=personal`;
const correction=library('libfile_96d536bb7f9081919ea68c3865a6e0f2');
const criteria=library('libfile_b26e992e57248191868d053210f4adfa');
export const planTasks=[
 ['Verifier düzeltmesi — Windows regression','1 Kasım paketi hazır; Windows çalıştırma sonucu doğrulanmadı. 538 manifest yolu, 4 ek geçerli ve 23 geçersiz yol; üç kültürde toplam 1695 kontrol bekleniyor.','Test_Verifier_Correction_01.ps1 sonucunu kaydet. İmza engeli varsa hata kaydını koru.','Regression logu ve sabit script/manifest hash doğrulaması',correction],
 ['Phase A — Preflight ve kaynak bütünlüğü','Regression PASS sonrası özgün Sprint 37 ZIP ile aday kaynak ve düzeltilmiş manifest karşılaştırılır. 534/538 dosya sayıları ile 8 değişmiş / 4 yeni dosya sınırları korunur.','Regression sonucunu doğrula; yeni manifest piniyle Preflight raporu üret.','Preflight raporu, kaynak karşılaştırması ve hash kayıtları',correction],
 ['Phase A — Standart restore / build','Preflight geçmeden başlanmaz. Gerçek NuGet paketleri ve standart derleme yolu kullanılır. Build başarısı tek başına Stage 0 kabulü değildir.','Preflight PASS ve geçerli Phase A kapsamını kontrol et; restore/build loglarını ilişkilendir.','Restore ve Release build logları; uyarı listesi',correction],
 ['Phase A — Test keşfi / Discover','Build sonrası test keşif çıktısı incelenir. Testlerin listelenmesi, çalıştırıldıkları veya PASS oldukları anlamına gelmez.','Doğrulayıcının Discover çıktısını kaydet; kapsam ve ad kümesini incele.','Discovery çıktısı ve test adları envanteri',correction],
 ['Stage 0 — Governed koşu ve kanıt paketi','26 Ekim planındaki kapılar temel alınır; Phase A düzeltmesi sonrasında geçerli kabul kümesi ve çalıştırma yetkisi ayrıca doğrulanmalıdır. Tarihsel 1438/1438 ve SUMS 7/7 değerleri yeni koşunun başarısı değildir.','Güncel filtre, kaynak manifesti ve test ortamını sabitle; yetkili koşunun TRX/log ve önce/sonra hash kanıtlarını topla.','TRX, konsol logları, SUMS sonuçları, ortam ve sapma kayıtları',criteria],
 ['Stage 0 — Nihai doğrulama ve kapanış değerlendirmesi','Eksik kanıt veya başarısız test PASS olarak işaretlenmez. 26 Ekim çıkış planı MG kapıları ve gerekçeli sapmaların ayrı değerlendirilmesini ister. Güncel düzeltme kayıtlarıyla birlikte okunmalıdır.','Güncel kanıtları kabul kapılarıyla karşılaştır; gerekiyorsa kontrollü düzeltme kaydı hazırla.','Standard Build Stage0 Final Verification Report; gerekirse Correction Record (beklenen belgeler)',criteria],
 ['Sprint 38 — Level 2 uygulama yetkisi talebi','Stage 0 sonrasında Unrealized Result and Ledger Level2 Implementation Authorization Request, talep incelemesi ve owner kararı öngörülüyor. Talep, uygulama veya production izni değildir.','Stage 0 kabulü doğrulandıktan sonra kapsamı sınırlandırılmış talebi ve incelemesini hazırla.','Implementation Authorization Request, Review ve owner karar kaydı (beklenen belgeler)',criteria]
];
export function mergePortClarityPlan(input){
 if(input.appliedPlans?.includes(PLAN_VERSION))return {data:input,changed:false};
 const d=structuredClone(input);
 const candidates=d.projects.filter(p=>!p.archived&&!p.name.startsWith('ÖRNEK')&&/port\s*clarity|velora/i.test(p.name));
 // Ambiguous project matches require a user choice; never attach to the wrong project.
 if(candidates.length>1)return {data:input,changed:false};
 let p=candidates[0];if(!p){p={...projectBase(),name:'Velora / PortClarity',priority:1};d.projects.push(p);}
 const existing=d.stages.filter(s=>s.projectId===p.id&&/\bsprint\s*38\b/i.test(s.title));
 if(existing.length>1)return {data:input,changed:false};
 let s=existing[0];if(!s){s={...stageBase(p.id),title:'Sprint 38 — Doğrulama ve Level 2 hazırlığı',order:Math.min(10000,Math.max(0,...d.stages.filter(s=>s.projectId===p.id).map(s=>s.order))+1),status:'unknown',summary:'Son kaynak: 1 Kasım 2026 Phase A Verifier Correction 01. Sprint kapanışı doğrulanmadı. Bu kayıt, kaynaklarda tanımlı takip adımlarını bir araya getirir.',outcomes:'Script ve manifest düzeltme paketi üretildi. Windows regression, Preflight ve Stage 0 kabulünün tamamlandığı doğrulanmadı.',nextAction:'Verifier regression sonucunu ve ardından Preflight kanıtını ilişkilendir.',evidence:'1 Kasım 2026 README_TR.md + 26 Ekim 2026 Stage0 Exit Criteria 02. Eski kabul kriterleri güncel düzeltme kapsamıyla birlikte doğrulanmalı. Sprint 39 ve sonrası için onaylı güncel plan bulunamadı; toplam kalan sprint sayısı bilinmiyor.'};d.stages.push(s);}
 for(const [i,[title,description,nextAction,output,url]]of planTasks.entries()){
  const planKey=PLAN_VERSION+':task:'+i;
  let t=d.tasks.find(t=>t.projectId===p.id&&t.stageId===s.id&&(t.planKey===planKey||t.title===title));
  if(!t){t={...taskBase(p.id),stageId:s.id,title,status:'todo',description:description+'\nTakip kaydı: tamamlanma durumu doğrulanacak. Bu liste çalıştırma izni vermez.',resumeNote:'Kaynaklardan eklenen takip adımı; mevcut sonuçları buraya ekleyebilirsin.',nextAction,planKey};d.tasks.push(t);}
  if(!d.artifacts.some(a=>a.taskId===t.id&&a.location===url))d.artifacts.push({...artifactBase(p.id),stageId:s.id,taskId:t.id,title:i<4?'Kaynak: Phase A Verifier Correction 01':'Kaynak: Stage 0 çıkış kriterleri 02',location:url,description:'Mevcut kaynak belge/paket. Bu görevin beklenen çıktısı: '+output+'. Beklenen çıktının üretildiği iddia edilmez.',versionLabel:i<4?'01 · 2026-11-01':'02 · 2026-10-26'});
 }
 if(p.plannedStageCount!=null)p.plannedStageCount=Math.max(p.plannedStageCount,d.stages.filter(s=>s.projectId===p.id).length);
 d.appliedPlans=[...(d.appliedPlans||[]),PLAN_VERSION];
 d.history.unshift({at:new Date().toISOString(),text:'PortClarity Sprint 38: kaynaklı 7 takip adımı eklendi; mevcut kayıtlar korundu. Sprint 39+ toplamı doğrulanmadı.'});d.history=d.history.slice(0,500);
 validate(d);return {data:d,changed:true};
}
