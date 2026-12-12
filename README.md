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
kırık iç bağlantı ve çapalar, `app.finhouse.ai` kalıntısı, içerik kilitleri, sahip kararları
(durum adları, ürün adı, unvan, fiyat) ve KVKK kilitlerine (yasal sayfalar, altbilgi bağlantıları,
onay bandı) bakar.
Yazı tipleri `assets/fonts/` altından sunulur; Google Fonts kullanılmaz.
Ana sayfanın stili `site.css`, öteki sayfalarınki `styles.css` ve sayfa içi `<style>` bloklarıdır.
`assets/js/fh-sahne.js` değişirse sayfalardaki `?v=` parametresi de değiştirilmelidir.

## Yayın notu (Cloudflare Pages, elle yayın)

- `.assetsignore` yalnız `wrangler.jsonc` ile yapılan Worker yayınında geçerlidir. Elle yapılan Pages
  yayını bu listeye bakmaz. Yayın klasörünü önce `git archive` ile hazırlayın (`git archive HEAD | tar -x -C <klasör>`):
  `.gitattributes` içindeki `export-ignore` satırları iç dosyaları kendiliğinden dışarıda tutar.
  Klasörü elle hazırlıyorsanız şu iç dosyaları silin (hepsi `.assetsignore`
  içinde de yazar; `site-denetim.mjs` listeyi denetler): `scripts/`, `docs/`, `README.md`,
  `CLOUDFLARE-PAGES-KURULUM.md`, `DEMO-MAIL-SETUP.txt`, `DEMO-EMAIL-FUNCTION-SETUP.txt`,
  `NETLIFY-FORMS-SETUP.txt`, `REDIRECTS-NOTE.txt`, `wrangler.jsonc`, `.assetsignore`, `.gitattributes`, `.gitignore`.
  Yayından sonra bu adreslerin 404 döndüğünü aşağıdaki komutlarla doğrulayın.
  `functions/` klasörü yerinde kalır (Pages Function olarak derlenir, dosya olarak sunulmaz).
- Ziyaret kaydı: `fa.js` kaydı aynı alan adındaki `/api/hit` yoluna yollar; `functions/api/hit.js`
  kaydı `ZIYARET_KAYIT_ADRESI` ortam değişkenindeki adrese aktarır. Toplayıcının adresi depoda yazmaz.
  Değişken tanımlı değilse kayıt aktarılmaz (sayfa etkilenmez). Değişkeni Pages → Settings →
  Environment variables altında tanımlamak ayrı yetki ister.
- Onay bandı ve ziyaret ölçümü: sayfalar `fa.js`'yi doğrudan yüklemez; `onay.js` yükler. `onay.js`
  ziyaretçi "Kabul et" dedikten sonra `fa.js`'yi ekler. Tercih `localStorage`'da `fh-olcum-onay`
  anahtarında tarihle tutulur ve 12 ay sonra yeniden sorulur. Do Not Track açıksa bant sorulmaz ve
  ölçüm yapılmaz. `data-cerez-tercih` taşıyan bağlantı ("Çerez tercihleri") bandı yeniden açar.
  `<script src="/onay.js" data-olcum="yok">` olan sayfada (404, simülasyon, iki blog yazısı, `ai/`)
  ölçüm yapılmaz. Yeni sayfa eklerken `fa.js` yerine `onay.js` ekleyin; denetim bunu zorlar.
- Yasal sayfalar: `kvkk.html`, `gizlilik.html`, `cerez.html`. Metinler koddaki duruma göre yazıldı.
  Şunlardan biri değişirse metin de güncellenir: `functions/api/hit.js` (ziyaretçi IP'si aktarılmaz),
  `functions/api/demo-request.js` (e-posta sağlayıcıları), `fa.js` (gönderilen alanlar), `_headers`.
  Yayın günü Pages ortam değişkenlerine bakın: `RESEND_API_KEY` ve `BREVO_API_KEY` tanımlı değilse
  ve tanımlanmayacaksa, metinlerdeki "yedek e-posta gönderim hizmeti" satırları kaldırılabilir.
- `_headers`: bir yıllık önbellek yalnız `/assets` altındaki görsel ve woff2 dosyalarındadır.
  `assets/fonts/fonts.css` ve `assets/js/fh-sahne.js` beş dakikalık kurala girer ve `?v=` ile çağrılır;
  biri değişirse bütün sayfalardaki ve `styles.css` içindeki `?v=` değeri de değiştirilir.
- Yayından sonra doğrulama:

```bash
curl -s -o /dev/null -w "%{http_code}\n" https://finhouse.ai/yok-boyle-sayfa-xyz   # 404 beklenir
curl -s -o /dev/null -w "%{http_code}\n" https://finhouse.ai/demo                   # 200 beklenir
curl -s -o /dev/null -w "%{http_code}\n" https://finhouse.ai/README.md              # 404 beklenir
curl -s -o /dev/null -w "%{http_code}\n" https://finhouse.ai/scripts/site-denetim.mjs  # 404 beklenir
curl -s -o /dev/null -w "%{http_code}\n" https://finhouse.ai/CLOUDFLARE-PAGES-KURULUM.md  # 404 beklenir
curl -s -o /dev/null -w "%{http_code}\n" https://finhouse.ai/DEMO-MAIL-SETUP.txt          # 404 beklenir
curl -s -o /dev/null -w "%{http_code}\n" https://finhouse.ai/NETLIFY-FORMS-SETUP.txt      # 404 beklenir
curl -s -o /dev/null -w "%{http_code}\n" https://finhouse.ai/docs/FinHouse_Tanitim_Maili.html  # 404 beklenir
curl -s -o /dev/null -w "%{http_code}\n" https://finhouse.ai/kvkk                         # 200 beklenir
curl -s -o /dev/null -w "%{http_code}\n" -X POST -d '{}' https://finhouse.ai/api/hit   # 204 beklenir
curl -sI https://finhouse.ai/assets/fonts/fonts.css | grep -i cache-control         # tek değer: max-age=300
```
