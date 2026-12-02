# Claude için başlangıç

Önce AGENTS.md, README.md ve docs/handoffs/ altındaki son teslimi oku.

- Güncel uygulama: Umut Workspace; buildless istemci + Cloudflare Worker.
- Test: npm test
- Derleme: npm run build
- Yerel geliştirme: build sonrası npm run dev
- Dosya depolaması yerelde bağlı değildir; auth veya BUCKET bağını taklit ederek üretim doğrulaması iddia etme.
- Bir iş dalında çalış; tek teslimde kısa bir kapsamı bitir; testlerden sonra PR hazırla.
- Teslimde docs/handoffs/TEMPLATE.md kullan.
- Genel veya özel Claude sohbetlerini bu depoya otomatik aktaracak entegrasyon mevcut değildir.
- Gizli anahtarları asla Git'e yazma; gerekli servis sırrı varsa kullanıcıya güvenli yapılandırma yolunu açıkla.

Bir sonraki iş için öneri: gerçek iPhone ve Windows PWA'da aynı hesapla dosya yükle/yenile/indir kabulünü kanıtla.
Bu öneri testin yapılmış olduğu anlamına gelmez.
