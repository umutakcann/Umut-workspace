# Umut Workspace · Windows 10/11 x64

UmutWorkspace.exe tek dosyalık çevrimiçi başlatıcıdır. Bir kez masaüstüne kopyalayıp çift tıklamak yeterli. Yönetici izni, zamanlanmış görev, yerel sunucu veya ayrı bir kurulum gerekmez.

- Varsayılan tarayıcı Chrome ise önce Chrome, aksi halde önce Edge denenir. Standart konumdaki iki tarayıcıdan biri bulunursa Workspace kendi penceresinde açılır. İkisi de bulunamazsa Windows'un varsayılan HTTPS uygulamasına gidilir.
- Web uygulaması aynı adreste yayımlandıkça yeni sürüm açılışta yüklenir. Ana panel görünür ve en az 30 saniye boşta kaldığında yaklaşık iki dakikada bir sürüm kontrol edilir. Değişiklik varsa otomatik yenilenir. Düzenleme, yükleme, oyun, ayrıntı, demo ve diğer sayfalar kesilmez. Durum bilgisi Ayarlar → PC’de masaüstü olarak kullan kartındadır.
- Uygulamanın kendisi sunucudan yüklenir. Başlatıcı, internetten yeni bir EXE indirip çalıştırmaz ve kendini değiştirmez. Başlatıcı veya sabit adresi değişirse farklı bir dosya gerekir.
- Görevler ve notlar tarayıcı profiline özeldir. Profil değiştirirken önce Ayarlar üzerinden JSON yedeği al. Ekli özel dosyalar için aynı hesapla oturum aç.
- Başlatıcı imzasızdır. Windows SmartScreen yayıncıyı tanımayabilir.

## Derleme

Node.js, ImageMagick ve Zig 0.14.1 ile depo kökünden: `node windows/build.mjs ../workspace-windows`. Çıktı: `../workspace-windows/UmutWorkspace.exe`. Mevcut uygulama ikonu Windows simge boyutlarında gömülür.

Web için `npm test` ve `npm run build`. Üretim derlemesi, aynı dosyalardan tekrar üretilebilen bir sürüm kimliğini HTML içine ve /workspace-version.txt yoluna ekler. Web sürümü ile EXE dosya sürümü bağımsızdır.
