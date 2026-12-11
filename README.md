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
