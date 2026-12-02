import {projectBase,stageBase,taskBase,artifactBase,validate} from './data.js';
export const ROAD_VERSION='indie-founder-2026-12-02-summary-v2';
export const gates=['Fonksiyon','Görsel','Oynanış','Ekonomi','Performans'];
export const decisions=[
 {key:'A',title:'Paralel Sanat Hattı',text:'Yeni PC gelince kod sprintleri yanında tek oda ve gerçek kurucu karakter sanatı. S25’i beklememe önerisi; henüz onaylanmadı.'},
 {key:'B',title:'Duvar, kapı ve zemin S21’e',text:'S06’dan kalan düzenlemeyi ofis genişletmesiyle aynı sisteme taşıma önerisi. S21’e aktarım henüz onaylanmadı.'},
 {key:'C',title:'Founder OS ve hedef paneller',text:'Founder OS’u koruyup Ana Hedefler paneli, aktif proje kartı ve 1x/2x hız düğmeleri ekleme önerisi. Henüz onaylanmadı.'}
];
export const sourceText=`Indie Founder - 2 Aralık 2026 kullanıcı paylaşımı
Kaynak: Sohbete yapıştırılan yol haritası özeti. Orijinal IndieFounder_Yol_Haritasi_v2.md ve .pdf bu aktarımda bulunamadı.
30 Kasım brief’i v0.5.0’ı anlatıyor. Kullanıcı paylaşımına göre 1 Aralık’ta S05 Unity’de açılıp düzeltildi; S06 ve plan dışı Founder OS uygulandı. S01-S07 uygulandı olarak bildiriliyor.
41/41 test sonucu yalnız S06 mobilya ve Founder OS için bildirildi. Ham test çıktısı ve ekran görüntüleri bu aktarımda incelenmedi. Bu sonuç diğer sprintlerin beş kabul kapısının kapandığı anlamına gelmez. S01-S05 kabul listesi kısmen yapıldı; tamamı tek raporda koşulmadı.
Yeni Unity doğrulaması yok; PC bağlı değil. Oda geçici, karakterler yer tutucu. Final_Art_Target ile büyük görsel fark var.
Her sprintin kabul kapıları: fonksiyon, görsel, oynanış, ekonomi, performans.
GTX 1650 ve RTX 5060 Ti için Low/High/Ultra kalite profilleri taslak; ölçümle ayarlanacak. FPS veya cihaz kabulü doğrulanmadı.
Onay bekleyen A: Paralel Sanat Hattı; hedef kalitede tek oda ve gerçek kurucu karakter.
Onay bekleyen B: S06’dan kalan duvar, kapı, zemin işlerini S21 ofis genişletmesine taşı.
Onay bekleyen C: Founder OS’u koru; Ana Hedefler, aktif proje kartı ve 1x/2x hız kontrolü ekle.
Sonraki iş: S01-S05 resmi kabul turu. Brief §08 maddelerini temiz profil ve eski kayıtla çalıştır; gerçek ekran görüntüsü ve log ile raporla.
S01-S07 kabulünü Unity Test Framework’e bağla; GTX 1650 Low profilde ölç; tek odalık görsel dikey kesiti telefonda doğrula; sonuçları raporla; sonra S08.
Kanıt hedefleri: gerçek kayıt dosyaları, Unity Console logları, Profiler/Frame Debugger ölçümleri, ekonomi simülasyonu, Git etiketi ve oyunu görmemiş 5 oyuncuyla kapalı test.
ComfyUI - Blender - Unity sanat hattı önerildi; uygulanmış sayılmaz.
`;
export function mergeIndieRoadmap(input){
 const data=structuredClone(input);data.appliedPlans??=[];
 if(data.appliedPlans.includes(ROAD_VERSION))return {data,changed:false};
 const matches=data.projects.filter(p=>/indie\s*(founder|empire)/i.test(p.name)&&!p.archived&&!/^ÖRNEK/.test(p.name));
 if(matches.length>1)return {data,changed:false};
 let project=matches[0];
 if(!project){project={...projectBase(),name:'Indie Founder',priority:4,description:'Kurucu ve şirket geliştirme oyunu. Kullanıcı tarafından paylaşılan 2 Aralık yol haritası özeti.'};data.projects.push(project);}
 project.founderRoadmap={source:'Kullanıcının 2 Aralık 2026 tarihli paylaşımı',version:ROAD_VERSION,independentlyVerified:false};
 const addStage=(key,title,order,summary,status='unknown')=>{
  const found=data.stages.filter(s=>s.projectId===project.id&&(s.roadmapKey===key||s.title===title||new RegExp('^(?:S|Sprint\\s*)0?'+order+'(?:\\b|\\s|—|-)', 'i').test(s.title)));
  if(found.length>1)return null;
  let s=found[0];if(!s){s={...stageBase(project.id),title,order,status,progress:0,summary,evidence:'Kullanıcı paylaşımı; ham test logları ve ekran görüntüleri bu aktarımda incelenmedi.',nextAction:'Fonksiyon, görsel, oynanış, ekonomi ve performans kabulünü kanıtlarla doğrula.'};data.stages.push(s);}
  s.roadmapKey=key;s.roadmapReport={summary,source:'2 Aralık kullanıcı paylaşımı',gates:'Beş kabul kapısı henüz bu aktarımda doğrulanmadı.'};return s;
 };
 for(let n=1;n<=7;n++){
  const reported=n===6?'S06 uygulandı olarak bildirildi. 41/41 test beyanı yalnız mobilya kısmı ve Founder OS kapsamına ait.':n<=5?'Uygulandı olarak bildirildi. S01-S05 kabul listesi kısmi; tek resmi kabul raporu henüz yok.':'Uygulandı olarak bildirildi; ayrıntılı sprint kapsamı paylaşılmadı.';
  const s=addStage('indie-s'+n,'S'+String(n).padStart(2,'0')+' · Kabul doğrulaması',n,reported);
  if(s&&!data.tasks.some(t=>t.roadmapKey===s.roadmapKey+'-acceptance'))data.tasks.push({...taskBase(project.id),stageId:s.id,title:'S'+String(n).padStart(2,'0')+' · Beş kabul kapısını doğrula',roadmapKey:s.roadmapKey+'-acceptance',description:reported+'\n'+gates.map(g=>g+': doğrulama bekliyor').join('\n'),nextAction:'Temiz profil ve eski kayıtla koş; her kapı için log, görüntü veya ölçüm ekle.'});
 }
 const os=addStage('indie-founder-os','Founder OS · Plan dışı çalışma',9,'Uygulandı olarak bildirildi. 41/41 test beyanı S06 mobilya ile birlikte verildi; ayrı test sayısı çıkarılamaz.');
 if(os)os.kind='Kilometre taşı';
 addStage('indie-s8','S08 · Önce kabul kanıtları',8,'Sprint kapsamı paylaşılmadı. S01-S07 resmi kabul, Low profil ölçümü ve görsel dikey kesit kanıtlarından sonra ele alınacak.','planned');
 const tasks=[
 ['acceptance','S01-S05 resmi kabul turu','Brief §08 her maddesi, temiz profil ve eski kayıt. Unity Test Framework raporu ve gerçek ekran görüntüleri.'],
 ['performance','GTX 1650 · Low profil ölçümü','Profiler, Frame Debugger ve gerçek FPS kaydı. Low/High/Ultra taslaktır; RTX 5060 Ti ölçümü ayrıca yapılmalı. Hedef FPS bu paylaşımda belirtilmedi.'],
 ['visual','Tek odalık görsel dikey kesit','Final_Art_Target ile karşılaştırmalı tek oda ve gerçek kurucu karakter. A kararı bekliyor; sanat uygulamasına başlanmış sayılmaz. Ardından telefonda performans ve görünüm kabulü.'],
 ['playtest','5 yeni oyuncuyla kapalı test','Oyunu daha önce görmemiş 5 oyuncunun gözlemlerini ve ekonomi/oynanış sorunlarını kaydet. Yapıldığı doğrulanmadı.'],
 ...decisions.map(d=>['decision-'+d.key,d.key+' · Karar bekliyor: '+d.title,d.text])
 ];
 for(const [key,title,description]of tasks)if(!data.tasks.some(t=>t.roadmapKey==='indie-'+key))data.tasks.push({...taskBase(project.id),title,description,roadmapKey:'indie-'+key,priority:key==='acceptance'?'high':'normal',nextAction:key.startsWith('decision-')?'Onay, ret veya değişiklik kararını kaydet.':'Gerçek sonuç ve kanıtları görev ayrıntısına ekle.'});
 if(!data.artifacts.some(a=>a.roadmapKey==='indie-summary'))data.artifacts.push({...artifactBase(project.id),title:'Indie Founder · Paylaşılan yol haritası özeti',roadmapKey:'indie-summary',location:'https://umut-workspace-mobile.cgaler803.chatgpt.site/indie-roadmap-summary.txt',description:'Sohbete yapıştırılan özettir; orijinal v2 MD/PDF dosyası değildir.',versionLabel:'2 Aralık 2026 · Kullanıcı beyanı'});
 const count=data.stages.filter(s=>s.projectId===project.id).length;
 if(project.plannedStageCount!==null&&project.plannedStageCount<count)project.plannedStageCount=null;
 data.appliedPlans.push(ROAD_VERSION);data.history.unshift({at:new Date().toISOString(),text:'Indie Founder yol haritası özeti aktarıldı. Kabul kanıtı ve onay bekleyen öneriler ayrıldı.'});data.history=data.history.slice(0,500);
 return {data:validate(data),changed:true};
}
