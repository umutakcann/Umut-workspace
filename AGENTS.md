# Ortak çalışma kuralları

Bu depo Umut Workspace uygulamasıdır. Oyun kaynak depolarıyla karıştırma.

1. İşe başlamadan README.md ve docs/handoffs/ altındaki son kaydı oku; git durumunu kontrol et.
2. Aynı dosyada eşzamanlı düzenleme yapma. İş başına ayrı dal kullan; diğer aracın değişikliklerini silme.
3. Kapsamı küçük tut. Kaynak beyanı, kod incelemesi, çalıştırılan test ve gerçek cihaz kabulünü ayrı raporla.
4. Kullanıcı notlarını, proje geçmişini ve İngilizce kayıtlarını koru. Veri göçleri tekrar uygulanınca kayıt çoğaltmamalı.
5. Dosya API'sinde kullanıcı kimliği platformdan gelir. İstemci kimliğine güvenme; kullanıcı başına nesne sınırını koru.
6. .env, token, oturum, kullanıcı dosyası, kişisel JSON yedeği, node_modules, bin ve obj dosyalarını commit etme.
7. Kod değişikliği sonrası npm test ve npm run build çalıştır. Gerçek iPhone/Windows testi yapılmadıysa açıkça belirt.
8. Kullanıcı görünür ilerlemeyi yalnız kanıtla güncelle; yol haritası önerilerini onaylanmış sayma.
9. Her teslimde docs/handoffs/TEMPLATE.md temelinde bir kayıt ekle. Kayıt: commit, kapsam, değişen dosyalar, komutlar ve gerçek sonuçlar, sınırlamalar, sonraki adım.
10. GitHub CI sonucu canlı yayın veya gerçek cihaz kabulü değildir. Mevcut Site project_id değerini değiştirme; ikinci Site oluşturma.
11. Workspace kayıtlarını güncelleme, uygulamanın kod yayın akışından ayrıdır. Yeni proje kanıtlarını idempotent göç ve testlerle aktar.
12. Kullanıcı dosyalarını otomatik olarak bu herkese açık depoya taşıma.
