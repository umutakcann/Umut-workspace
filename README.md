# Umut Workspace

Proje, sprint, görev, belge ve öğrenme yönetimi için mobil uyumlu çalışma alanı.

Canlı uygulama: https://umut-workspace-mobile.cgaler803.chatgpt.site

## Güncel kaynak

Bu depo, yayımlanan Workspace 1.9.1 kaynaklarının GitHub başlangıç aktarımıdır.
Sites kaynak commit'i: 2bfb7dff23aeb9185cc881fe85b4a4936dab22fd.
Cargo District 3.22.1 kayıtları, Indie Founder yol haritası özeti ve İngilizce modülleri dahildir.
Oyunların kaynak paketleri bu uygulamanın kaynak koduyla aynı şey değildir.

## Yerelde çalıştırma

Node.js 22 veya sonraki desteklenen LTS sürümünü kullan. Uygulama bağımlılıksızdır.

```sh
npm test
npm run build
npm run dev
```

Tarayıcıda http://localhost:5173 adresini aç. Önce build gerekir; dev sunucusu üretilen Worker'ı kullanır.
Kod değiştirince build'i tekrarla ve dev sunucusunu yeniden başlat.

## Saklama ve sınırlar

- Sprint, görev, not ve İngilizce ilerlemesi cihazdaki IndexedDB'de tutulur; JSON içe/dışa aktarımı vardır.
- Dosyalar yayımdaki Sites ortamında, ChatGPT kullanıcı kimliğine göre ayrılmış R2 deposunda tutulur.
- Dosya sınırı: 50 MB; raster görseller önizlenir, diğer türler indirilir.
- Aynı adlı projeler aynı hesap içinde aynı dosya klasörünü kullanır. Yeniden adlandırılan projenin eski klasörü listeden seçilebilir.
- Yerel sunucuda platform oturumu veya R2 yoktur. Bu nedenle yerelde özel dosya yükleme/giriş testi yapılamaz.
- Bu aktarımda 43 otomatik test geçti. Gerçek Windows kurulumu, iPhone kurulumu ve iki cihaz arasında canlı dosya yükleme kabulü yapılmış değildir.
- Dosya yedekleri JSON'a dahil değildir. R2 dosyalarını ayrıca indir; cihazdaki notları düzenli JSON yedekle.
- PWA olarak ana ekrana/masaüstüne eklenebilir. Bu depoda derlenmiş Windows EXE veya iOS IPA yoktur; çevrimdışı açılış garantisi yoktur.

## Kod yapısı

- dist/: takip edilen HTML, JavaScript, CSS, simgeler ve eğitim verileri
- worker/index.js: hesap doğrulama ve özel dosya API'si
- scripts/build-files.mjs: statik varlıkları tek Worker içine paketler
- tests/: veri göçü, oyun, yol haritası ve dosya API testleri
- .openai/hosting.json: mevcut Site kimliği ve BUCKET depolama bağı
- dist/server/: üretilir, Git'e eklenmez

## GitHub ve Claude ile çalışma

Önce AGENTS.md ve CLAUDE.md dosyalarını oku. Yeni işler ayrı dallarda hazırlanır; testlerden sonra PR açılır.
Her sürümde docs/handoffs/ içine kanıtlı bir devir kaydı eklenir.

GitHub Actions yalnız test ve build çalıştırır. Otomatik canlı yayın, ChatGPT sohbet taraması veya Claude sohbet aktarımı kurulmamıştır.
GitHub'daki commit ile canlı Site sürümü ayrı kayıtlardır; test başarısı dağıtım başarısı sayılmaz.
Sites'ın mevcut yayın deposu ayrı kalır. GitHub değişiklikleri denetlendikten sonra aynı project_id ile mevcut Sites yayın akışına taşınmalıdır.

## Lisanslar

İçerik kaynakları ve lisanslar dist/licenses/ altındadır. Eğitim kelime verilerinin CC BY-SA ve MIT atıflarını koru.
Depo için genel bir açık kaynak lisansı seçilmiş değildir; görünür olması yeniden kullanım lisansı verildiği anlamına gelmez.
