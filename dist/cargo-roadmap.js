import {stageBase,taskBase,artifactBase,validate} from './data.js';
export const CARGO_ROAD_VERSION='cargo-package-3.22.1-review-2026-12-02';
export const CARGO_SOURCE='https://chatgpt.com/library?file_id=libfile_d3b4f0c9d4d48191ae745b40d67c728b&account_id=personal';
export function mergeCargoRoadmap(input){
 const data=structuredClone(input);data.appliedPlans??=[];
 if(data.appliedPlans.includes(CARGO_ROAD_VERSION))return {data,changed:false};
 const projects=data.projects.filter(p=>!p.archived&&!/^ÖRNEK/.test(p.name)&&/cargo\s*district/i.test(p.name));
 if(projects.length!==1)return {data,changed:false};
 const p=projects[0];p.cargoRoadmap={version:'3.22.1',build:32,source:CARGO_SOURCE,reviewed:'2026-12-02',deviceVerified:false,note:'Paket içindeki package.json ve release.json incelendi. Bu aktarımda oyun testleri yeniden çalıştırılmadı.'};
 const stage=(key,title,summary,evidence,nextAction)=>{
  let s=data.stages.find(s=>s.projectId===p.id&&(s.cargoKey===key||s.title===title));
  if(!s){s={...stageBase(p.id),title,kind:'Kilometre taşı',order:Math.max(0,...data.stages.filter(s=>s.projectId===p.id).map(s=>s.order))+1,status:'unknown',progress:0,summary,evidence,nextAction};data.stages.push(s);}
  s.cargoKey=key;s.roadmapReport={summary,evidence,gates:'Gerçek telefon görsel/dokunma akışı, FPS, bellek, pil ve uzun oturum kabulü doğrulanmadı.'};return s;
 };
 const founding=stage('cargo319','3.19 · Oyuncunun kurduğu şehir ve araç yönleri','Başlangıç arazisine oyuncunun depo yerleştirmesi ve ücretli yol çizmesi; komşu arazi genişlemesi; gerçek nüfus/yola bağlı trafik ve araç eksenleri.','Paket içindeki docs/V319_KURULUS_VE_ARAC_YONU.txt incelendi. 424 test ve üç seed simülasyonu belgenin beyanıdır; bu aktarımda yeniden koşulmadı. Three.js veri testi görüntü testi değildir.','iPhone’da Yeni Şehir, depo döndür/yerleştir, ilk yol, teslimat, kayıt açma ve kalabalık araç yönünü kontrol et.');
 const depot=stage('cargo322','3.22.0 · Sprint 19 depo malzeme takibi','Depo yükseltme malzemelerinin kaynak, bekleyen miktar, yük ve araç durumunun gösterilmesi; Gönder düğmesinin ilgili siparişe araç ataması.','docs/SPRINT19_DEPO_MALZEME.md: 28 Kasım 2026, build 31, 430/430 test ve tip/sürüm/tek HTML derleme başarısı bildiriliyor. Bu sonuç 3.22.1 için yeni test koşusu değildir.','Gerçek telefonda yükseltme, malzeme gönder ve aracı bul akışını dene.');
 const latest=stage('cargo3221','3.22.1 · Güncel kaynak paketi','Kaynak arşivinin package.json alanı 3.22.1, release.json build alanı 32. Sürüm kimliği paket içinden doğrulandı.','Kaynak paketi incelendi. 3.22.1’e özel yeni test raporu veya cihaz kabulü bu aktarımda doğrulanmadı. README ve eski docs/ROADMAP.md tek başına güncel durum kabul edilmedi.','3.22.1 için test/tip/derleme raporlarını ve gerçek iPhone kabul kaydını ekle.');
 const refs=[
 ['package',latest.id,'Cargo_District_3.22.1_Kaynak_ve_Oyun.zip',CARGO_SOURCE,'Kod','Kaynak paketi; package.json 3.22.1, release.json build 32. Dosya kendi ChatGPT erişim izinlerini korur.'],
 ['sprint19',depot.id,'Sprint 19 · Depo malzeme teslim kaydı',CARGO_SOURCE,'Doküman','Paket içi yol: docs/SPRINT19_DEPO_MALZEME.md. 430/430 beyanı 3.22.0 içindir; yeni bir test koşusu yapılmadı.'],
 ['founding',founding.id,'Kuruluş ve araç yönleri · 3.19 kaydı',CARGO_SOURCE,'Doküman','Paket içi yol: docs/V319_KURULUS_VE_ARAC_YONU.txt. Temsili kayıtlarla uyumluluk; gerçek kullanıcı kaydı veya cihaz testi değildir.'],
 ['older-pdf','', '3.16c yol haritası · Eski sürüm referansı','https://chatgpt.com/library?file_id=libfile_e773176a7b9881919a3efb7ba30d9f44&account_id=personal','Doküman','PDF tarihi 2 Aralık 2026; anlattığı sürüm 3.16c. Güncel 3.22.1 kaydının yerine geçmez. 396/396 beyanı bu eski kapsama aittir.']
 ];
 for(const [key,stageId,title,location,kind,description]of refs)if(!data.artifacts.some(a=>a.cargoKey===key))data.artifacts.push({...artifactBase(p.id),stageId,title,location,kind,description,versionLabel:key==='older-pdf'?'Eski sürüm referansı':'Paket içeriği incelendi',cargoKey:key});
 for(const [key,title,description,stageId]of [
 ['phone','3.22.1 · iPhone kabul turu','Yeni şehir → depo yerleştir/döndür → yol çiz/onayla → teslimat → kaydet/yükle → depo yükselt → malzeme gönder → aracı bul. Rehber yol çizimini kapatıyor mu, araç ön/arka yönleri doğru mu? Gerçek görüntü ve cihaz bilgisi ekle.',latest.id],
 ['tests','3.22.1 · Test ve derleme kanıtı','Test, tip denetimi, sürüm kontrolü ve tek HTML derlemesini bu sürümde çalıştır. Test sayısını önceki 3.22.0 raporundan kopyalama.',latest.id],
 ['performance','Gerçek cihaz · FPS, pil ve bellek','iPhone modelini, oturum süresini, kalite/hareket azaltma ayarlarını ve ölçülen sonuçları kaydet. Emülasyon sonucunu cihaz kabulü sayma.',latest.id],
 ['reconcile','Eski 3.16c planını güncel kaynakla uzlaştır','PDF’deki açık paketleri 3.22.1 koduyla tek tek karşılaştır. Tamamlananı kanıtla; yakıt, gelir modeli, platform ve liderlik kararlarını otomatik onaylama. Sonraki sprint kapsamını bu karşılaştırmadan sonra belirle.','']
 ])if(!data.tasks.some(t=>t.cargoKey===key))data.tasks.push({...taskBase(p.id),stageId,title,description,nextAction:'Gerçek sonuç ve kanıtı bu göreve ekle.',priority:key==='phone'?'high':'normal',cargoKey:key});
 if(p.plannedStageCount!==null&&p.plannedStageCount<data.stages.filter(s=>s.projectId===p.id).length)p.plannedStageCount=null;
 data.appliedPlans.push(CARGO_ROAD_VERSION);data.history.unshift({at:new Date().toISOString(),text:'Cargo District 3.22.1 paketi içinden sürüm ve build doğrulandı; eski PDF ayrı referans olarak bağlandı. Oyun testleri yeniden koşulmadı.'});data.history=data.history.slice(0,500);
 return {data:validate(data),changed:true};
}
