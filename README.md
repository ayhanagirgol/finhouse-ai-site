# FinHouse.ai mini site (v3 - sektör görselleri)

## Çalıştırma
ZIP'i açın, klasör içine girin.

### Python
python3 -m http.server 8080

### Node
npx serve .

Tarayıcı:
http://localhost:8080

## Tema
Sağ üstte 'Koyu/Açık' butonu.
Tema değişince logo da otomatik değişir.

## Not
Bu paket, görsel/ikonları projeye gömülü olarak getirir (assets/).

## Yayın öncesi denetim

```bash
node scripts/site-denetim.mjs            # özet
node scripts/site-denetim.mjs --ayrinti  # her denetim satırı
```

Dış kaynak çağrısı, `text-transform: uppercase`, gölge/gradyan, metin kontrastı (en az 4.5:1),
kırık iç bağlantı ve çapalar, `app.finhouse.ai` kalıntısı ve içerik kilitlerine bakar.
Yazı tipleri `assets/fonts/` altından sunulur; Google Fonts kullanılmaz.
Ana sayfanın stili `site.css`, öteki sayfalarınki `styles.css` ve sayfa içi `<style>` bloklarıdır.
`assets/js/fh-sahne.js` değişirse sayfalardaki `?v=` parametresi de değiştirilmelidir.

## Yayın notu (Cloudflare Pages, elle yayın)

- `.assetsignore` yalnız `wrangler.jsonc` ile yapılan Worker yayınında geçerlidir. Elle yapılan Pages
  yayını bu listeye bakmaz. Yayın klasörünü hazırlarken şunları silin: `scripts/`, `docs/`, `README.md`,
  `CLOUDFLARE-PAGES-KURULUM.md`, `*-SETUP.txt`, `REDIRECTS-NOTE.txt`, `wrangler.jsonc`, `.assetsignore`.
  `functions/` klasörü yerinde kalır (Pages Function olarak derlenir, dosya olarak sunulmaz).
- Ziyaret kaydı: `fa.js` kaydı aynı alan adındaki `/api/hit` yoluna yollar; `functions/api/hit.js`
  kaydı `ZIYARET_KAYIT_ADRESI` ortam değişkenindeki adrese aktarır. Toplayıcının adresi depoda yazmaz.
  Değişken tanımlı değilse kayıt aktarılmaz (sayfa etkilenmez). Değişkeni Pages → Settings →
  Environment variables altında tanımlamak ayrı yetki ister.
- `_headers`: bir yıllık önbellek yalnız `/assets` altındaki görsel ve woff2 dosyalarındadır.
  `assets/fonts/fonts.css` ve `assets/js/fh-sahne.js` beş dakikalık kurala girer ve `?v=` ile çağrılır;
  biri değişirse bütün sayfalardaki ve `styles.css` içindeki `?v=` değeri de değiştirilir.
- Yayından sonra doğrulama:

```bash
curl -s -o /dev/null -w "%{http_code}\n" https://finhouse.ai/yok-boyle-sayfa-xyz   # 404 beklenir
curl -s -o /dev/null -w "%{http_code}\n" https://finhouse.ai/demo                   # 200 beklenir
curl -s -o /dev/null -w "%{http_code}\n" https://finhouse.ai/README.md              # 404 beklenir
curl -s -o /dev/null -w "%{http_code}\n" https://finhouse.ai/scripts/site-denetim.mjs  # 404 beklenir
curl -s -o /dev/null -w "%{http_code}\n" -X POST -d '{}' https://finhouse.ai/api/hit   # 204 beklenir
curl -sI https://finhouse.ai/assets/fonts/fonts.css | grep -i cache-control         # tek değer: max-age=300
```
