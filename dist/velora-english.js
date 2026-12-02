// Examples are practice sentences, not statements about sprint status.
const cards=[
 ['restore','Proje bağımlılıklarını geri yüklemek','Run restore before you build the solution.','run restore','Derlemeden önce bağımlılıkları geri yükleme adımını çalıştır.'],
 ['build','Projeyi derlemek','Build the solution before running the tests.','build the solution','Testleri çalıştırmadan önce çözümü derle.'],
 ['test discovery','Çalıştırılabilir testleri bulup listeleme','Test discovery lists tests without running them.','run test discovery','Test keşfi testleri çalıştırmadan listeler.'],
 ['regression test','Önceden çalışan davranışların bozulmadığını kontrol eden test','Run a regression test after changing the verifier.','run a regression test','Doğrulayıcıyı değiştirdikten sonra regresyon testi çalıştır.'],
 ['preflight check','Ana işlemden önce yapılan ön koşul kontrolü','A preflight check can catch a missing file early.','pass a preflight check','Ön kontrol, eksik bir dosyayı erkenden yakalayabilir.'],
 ['exit code','Komutun dönüş kodu','Check the exit code after the command finishes.','exit code zero','Komut bitince dönüş kodunu kontrol et.'],
 ['source integrity','Kaynak dosyalarının bütünlüğü','We check source integrity before accepting the package.','verify source integrity','Paketi kabul etmeden önce kaynak bütünlüğünü kontrol ederiz.'],
 ['manifest','Paket içeriğini veya yapılandırmasını tanımlayan liste','Compare the files against the manifest.','verify the manifest','Dosyaları manifestteki listeyle karşılaştır.'],
 ['verifier','Kuralları veya kanıtları kontrol eden doğrulayıcı','Run the verifier against the evidence files.','run the verifier','Doğrulayıcıyı kanıt dosyaları üzerinde çalıştır.'],
 ['hash','Dosyanın değişip değişmediğini kontrol etmekte kullanılan özet değer','Compare the hash with the expected value.','compare the hash','Özet değeri beklenen değerle karşılaştır.'],
 ['scope','Bir sprintte ele alınacak işin kapsamı','Define the scope before work begins.','define the scope','İşe başlamadan önce kapsamı tanımla.'],
 ['readiness review','Uygulamaya başlamaya hazır olup olmadığını inceleme','Schedule a readiness review before implementation.','implementation readiness','Uygulamadan önce bir hazırlık incelemesi planla.'],
 ['acceptance criteria','İşin kabul edilmesi için karşılanacak koşullar','Write the acceptance criteria before testing.','meet the acceptance criteria','Testten önce kabul ölçütlerini yaz.'],
 ['evidence','Bir sonucun doğrulanmasını destekleyen kayıt veya çıktı','Attach the evidence to the sprint record.','collect evidence','Kanıtı sprint kaydına ekle.'],
 ['transaction ledger','İşlemlerin kaydedildiği defter','Record each portfolio trade in the transaction ledger.','record a trade','Her portföy işlemini işlem defterine kaydet.'],
 ['unrealized gain','Pozisyon kapanmadan oluşan değer artışı','An unrealized gain can change as the market moves.','calculate unrealized gain','Gerçekleşmemiş kazanç piyasa hareket ettikçe değişebilir.'],
 ['persistence','Verinin işlem bittikten sonra da kalıcı olarak saklanması','Persistence allows us to read the result in a later session.','analytics persistence','Kalıcı saklama, sonucu daha sonraki bir oturumda okumamızı sağlar.'],
 ['idempotency','Aynı isteği yinelemenin yeni bir etki oluşturmaması','Idempotency helps prevent duplicate writes after a retry.','idempotent request','İdempotentlik, yeniden deneme sonrası çift yazmayı önlemeye yardımcı olur.'],
 ['out of scope','Bu çalışmanın kapsamı dışında','Production deployment is out of scope for this test.','keep it out of scope','Canlıya dağıtım bu testin kapsamı dışında.'],
 ['is not yet verified','Henüz doğrulanmadı','The build result is not yet verified.','verify the build result','Derleme sonucu henüz doğrulanmadı.'],
 ['does not confirm','Doğrulamaz / kesinleştirmez','A passing preflight check does not confirm that the build succeeded.','confirm the build result','Ön kontrolün geçmesi, derlemenin başarılı olduğunu doğrulamaz.'],
 ['before moving on','Sonraki adıma geçmeden önce','Review the evidence before moving on.','review the evidence','Sonraki adıma geçmeden önce kanıtı incele.'],
 ['is ready for review','İncelemeye hazır','The correction package is ready for review.','submit for review','Düzeltme paketi incelemeye hazır.'],
 ['requires separate approval','Ayrı onay gerektirir','The next phase requires separate approval.','request separate approval','Bir sonraki faz ayrı onay gerektirir.'],
 ['the next step is to','Sonraki adım … yapmak','The next step is to review the discovery log.','review the discovery log','Sonraki adım keşif günlüğünü incelemek.'],
 ['can be reproduced','Yeniden üretilebilir','The issue can be reproduced in the test environment.','reproduce the issue','Sorun test ortamında yeniden üretilebilir.'],
 ['Sprint24_Scope_and_Planning.md','Sprint 24 kapsam ve planlama belgesi','Read Sprint24_Scope_and_Planning.md before reviewing the scope.','scope and planning','Kapsamı incelemeden önce Sprint 24 kapsam ve planlama belgesini oku.'],
 ['Sprint19_QA.md','Sprint 19 kalite güvence belgesi','Use Sprint19_QA.md to find the QA notes.','quality assurance','Kalite güvence notlarını bulmak için Sprint 19 QA belgesine bak.'],
 ['Sprint22_Application_Module_Catalog.md','Sprint 22 uygulama modülleri kataloğu','Open Sprint22_Application_Module_Catalog.md to review the modules.','application module catalog','Modülleri incelemek için Sprint 22 modül kataloğunu aç.'],
 ['Sprint23_Final_Completion_Record.md','Sprint 23 nihai tamamlanma kaydı','Find Sprint23_Final_Completion_Record.md in the project records.','final completion record','Sprint 23 nihai tamamlanma kaydını proje kayıtlarında bul.'],
 ['Test_Verifier_Correction_01.ps1','Doğrulayıcı düzeltmesini test eden PowerShell betiği','Check the output from Test_Verifier_Correction_01.ps1.','verifier correction','Doğrulayıcı düzeltme betiğinin çıktısını kontrol et.'],
 ['Sprint38_PhaseA_Verifier_Correction_01.zip','Sprint 38 Faz A doğrulayıcı düzeltme arşivi','Locate Sprint38_PhaseA_Verifier_Correction_01.zip before the review.','correction package','İncelemeden önce Sprint 38 Faz A doğrulayıcı düzeltme arşivini bul.'],
 ['discovery.log','Test keşfi günlük dosyası','Read discovery.log to see which tests were discovered.','discovery log','Hangi testlerin bulunduğunu görmek için keşif günlüğünü oku.'],
 ['Sprint38_Full_20261113-084638.zip','13 Kasım tarihli tam Sprint 38 arşivi','Locate Sprint38_Full_20261113-084638.zip in the archive list.','full sprint archive','Tam Sprint 38 arşivini arşiv listesinde bul.'],
];
export const veloraCards=cards.map(([en,tr,example,chunk,translation],i)=>{
 const kind=i<18?'term':i<26?'pattern':'file';
 return {id:'velora-'+en.toLowerCase().replace(/[^a-z0-9]+/g,'-'),en,tr,example,translation,chunks:[chunk],kind,pack:{term:1,pattern:2,file:3}[kind],pos:{term:'Teknik terim',pattern:'Cümle kalıbı',file:'Dosya adı'}[kind]};
});
export const veloraDeck={
 entries:veloraCards,entryMap:new Map(veloraCards.map(x=>[x.id,x])),
 packs:[['1','Teknik terimler'],['2','Sprint cümleleri'],['3','Dosya adları'],['all','Tüm Velora kartları']],
};
