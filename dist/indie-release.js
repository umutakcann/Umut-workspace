import {projectBase,stageBase,taskBase,artifactBase,validate} from './data.js';
import {releaseSprints,releaseSourceText} from './indie-release-data.js';
export {releaseSprints,releaseSourceText};
export const RELEASE_PLAN='indie-release-2026-12-04-v1';
export const releasePDF='/IndieFounder_Yayina_Hazirlik_Yol_Haritasi.pdf';
const source='4 Aralık 2026 · Yayına Hazırlık Yol Haritası v1.0';
export const releaseDecisions=[
 ['unity','Unity sürümünü sabitle','S10 başı: 6000.3 LTS veya 6000.4.5. Belgedeki öneri LTS. Karar verilmedi.','2026-12-07'],
 ['google-account','Google Play hesap türü','S18 öncesi kişisel / kuruluş hesabı kararı. Testçi, D-U-N-S ve güncel mağaza koşullarını resmi kaynaklarla yeniden doğrula.','2027-03-01'],
 ['steam-price','Steam fiyat modeli','S20 öncesi karar. Belge önerisi: reklamsız, tek seferlik $7.99–9.99. Onaylanmış fiyat değildir.','2027-03-21'],
 ['language','Lansman dilleri','Belge önerisi: İngilizce lansman, Türkçe v1.3. Karar verilmedi.',''],
 ['mac','iOS için Mac seçimi','S20 öncesi bulut Mac / Mac mini kararı. Satın alma yapılmış sayılmaz.','2027-03-21'],
 ['pace','Haftalık çalışma temposu','Takvim haftada 10–20 saat varsayıyor. Gerçek kapasiteye göre tarihleri yeniden hesapla.','']
];
export function mergeIndieRelease(input){
 const data=structuredClone(input);data.appliedPlans??=[];
 if(data.appliedPlans.includes(RELEASE_PLAN))return {data,changed:false};
 const matches=data.projects.filter(p=>/indie\s*(founder|empire)/i.test(p.name)&&!p.archived&&!/^ÖRNEK/.test(p.name));
 if(matches.length>1)return {data,changed:false};
 let p=matches[0];if(!p){p={...projectBase(),name:'Indie Founder',priority:4};data.projects.push(p);}
 p.founderRelease={version:RELEASE_PLAN,source,reportedVersion:'v0.9.1',independentlyVerified:false};
 let previous;
 for(const spec of releaseSprints){
  const releaseKey='indie-release-s'+spec.number;
  const matches=data.stages.filter(s=>s.projectId===p.id&&(s.releaseKey===releaseKey||s.roadmapKey==='indie-s'+spec.number||new RegExp('^(?:S|Sprint\\s*)0?'+spec.number+'(?:\\b|\\s|—|·|-)', 'i').test(s.title)));
  if(matches.length>1)continue;
  let s=matches[0],fresh=!s;
  if(!s){s={...stageBase(p.id),title:'S'+spec.number+' · '+spec.title,order:spec.number,status:'planned',summary:spec.goal+'\n\nYAPILACAKLAR\n'+spec.items.map((t,i)=>(i+1)+'. '+t).join('\n')+'\n\nKABUL KRİTERLERİ\n'+spec.acceptance.map(t=>'☐ '+t).join('\n')+'\n\nTESLİM / KURALLAR\n'+spec.delivery,evidence:'Kaynak PDF incelendi. Oyun kodu, Unity testleri ve gerçek cihaz kabulü bu aktarımda doğrulanmadı.',nextAction:spec.number===10?'Önce Unity sürüm kararını ve sprint yedeğini kaydet; S10 görevlerini sırayla uygula.':'Önceki sprintin kabul kanıtları kapandıktan sonra başla.'};data.stages.push(s);}
  s.releaseKey=releaseKey;s.releasePlan={...spec,source};
  if(fresh&&previous)s.dependsOn=[previous.id];previous=s;
  const addTask=(key,title,description,kind,index)=>{if(!data.tasks.some(t=>t.projectId===p.id&&t.releaseKey===key))data.tasks.push({...taskBase(p.id),stageId:s.id,title:('S'+spec.number+' · '+(kind==='acceptance'?'Kabul '+index+': ':'')+title).slice(0,300),description,releaseKey:key,releaseKind:kind,due:spec.end,nextAction:kind==='acceptance'?'Gerçek testle doğrula; log, cihaz, tarih ve çıktı bağlantısını kaydet.':'Uygula; değişen dosyaları ve test kanıtlarını kaydet.'});};
  spec.items.forEach((t,i)=>addTask(releaseKey+'-work-'+i,t,t+'\n\nKaynak: '+source+'\nTarih aralığı (hedef): '+spec.dateLabel,'work',i+1));
  spec.acceptance.forEach((t,i)=>addTask(releaseKey+'-accept-'+i,t,t+'\n\nBu madde bir kabul hedefidir; yapılmış test sonucu değildir.\n'+source,'acceptance',i+1));
 }
 for(const [key,title,description,due] of releaseDecisions)if(!data.tasks.some(t=>t.projectId===p.id&&t.releaseKey==='indie-release-decision-'+key))data.tasks.push({...taskBase(p.id),title,description,priority:'high',due,releaseKey:'indie-release-decision-'+key,nextAction:'Kararını ve gerekçesini bu göreve yaz; ilgili sprintte uygula.'});
 for(const [key,title,description] of [
 ['steam-fee','S19 · Steam hesabı ve ücret hazırlığı','Belgeye göre ücret S19’da ödenmeli; S23 yayınından önce bekleme süresi var. Ödeme öncesi resmi koşulları doğrula.'],
 ['steam-coming','S21 sonu · Coming Soon hazırlığı','Belgeye göre S23 öncesi mağaza sayfası ve yayın bekleme süreleri planlanmalı. Güncel Steam şartlarını doğrula.'],
 ['testers','S18 · 20–25 Android testçisi hazırlığı','S22 kapalı testi için testçi havuzunu önceden oluştur. Hesap türü ve güncel test şartlarını doğrula.']
 ])if(!data.tasks.some(t=>t.projectId===p.id&&t.releaseKey==='indie-release-prep-'+key))data.tasks.push({...taskBase(p.id),title,description,releaseKey:'indie-release-prep-'+key,nextAction:'İlgili sprint başlamadan bağımlılığı hazırla ve kanıt ekle.'});
 for(const [key,title,description] of [
 ['v11','Yayın sonrası · v1.1','Yayından yaklaşık 4 hafta sonra: yatırımcılar, tohum turu, eşya kademeleri 7–10 ve hata düzeltmeleri.'],
 ['v12','Yayın sonrası · v1.2','Software Company sektörü ve yeni ofis evresi.'],
 ['v13','Yayın sonrası · v1.3','Kurucunun hayatı: ev, villa, network etkinlikleri ve Türkçe desteği.'],
 ['ongoing','Yayın sonrası · Aylık içerik','Ayda bir küçük içerik: eşyalar, olaylar ve hedefler. Yeni fikirleri aktif sprintlere ekleme.']
 ])if(!data.tasks.some(t=>t.projectId===p.id&&t.releaseKey==='indie-release-post-'+key))data.tasks.push({...taskBase(p.id),title,description,releaseKey:'indie-release-post-'+key,nextAction:'1.0.0 yayınından sonra kapsamlandır.'});
 if(!data.artifacts.some(a=>a.projectId===p.id&&a.releaseKey==='indie-release-pdf'))data.artifacts.push({...artifactBase(p.id),title:'Indie Founder · Yayına Hazırlık Yol Haritası',versionLabel:'v1.0 · 4 Aralık 2026',location:'https://umut-workspace-mobile.cgaler803.chatgpt.site'+releasePDF,description:'Orijinal 18 sayfalık PDF. S10–S24, K/Y/X kuralları, riskler, ölçütler, kararlar ve yayın sonrası plan. Mağaza şartları belge beyanıdır; güncelliği bu aktarımda yeniden doğrulanmadı.',releaseKey:'indie-release-pdf'});
 if(p.plannedStageCount!==null&&p.plannedStageCount<data.stages.filter(s=>s.projectId===p.id).length)p.plannedStageCount=null;
 data.appliedPlans.push(RELEASE_PLAN);data.history.unshift({at:new Date().toISOString(),text:'4 Aralık Indie Founder yayın planı: S10–S24, kapsam, kabul görevleri, tarihler, kararlar ve PDF eklendi. Önceki kayıtlar korundu.'});data.history=data.history.slice(0,500);
 return {data:validate(data),changed:true};
}
