// finhouse.ai yayın öncesi denetimi. Çalıştırma: node scripts/site-denetim.mjs
// 1) Dış kaynak (yazı tipi, stil, betik, görsel) çağrısı kalmadı mı
// 2) text-transform: uppercase, gölge, gradyan, cam efekti var mı
// 3) Metin/zemin kontrastı (WCAG 2.x, en az 4.5:1)
// 4) Kırık iç bağlantı: bütün .html dosyalarındaki href/src hedefleri ve sayfa içi çapalar var mı
// 5) app.finhouse.ai kalmadı mı; içerik kilitleri (sahnede sayı yok, kaldırılan iddialar geri gelmedi)
// 6) Sahip kararları (12.12.2026) ve KVKK: durum adları, ürün adı, unvan, yasal sayfalar, onay bandı
//    (iki temada kontrast, alt boşluk), dayanaksız ifade kilitleri, koşullu veri sözü, Pages Functions
// Kapsam dışı: gerçek tarayıcı ölçümü (yatay taşma, odak sırası). Bunun için sayfayı 375 ve 1440 px'te açıp
// document.documentElement.scrollWidth <= innerWidth olduğuna bakın.
// docs/ ve functions/ yayınlanmaz (.assetsignore); yalnız app.finhouse.ai denetimine girer.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const kok = join(dirname(fileURLToPath(import.meta.url)), '..');
const oku = (ad) => readFileSync(join(kok, ad), 'utf8');
const var_ = (ad) => existsSync(join(kok, ad));
let hata = 0;
let tamam = 0;
const yaz = (ok, metin) => { if (ok) { tamam += 1; if (process.argv.includes('--ayrinti')) console.log('TAMAM  ' + metin); } else { hata += 1; console.log('HATA   ' + metin); } };
const ozet = (baslik, once) => console.log(`${baslik}: ${hata - once.h === 0 ? 'TAMAM' : (hata - once.h) + ' HATA'} (${tamam - once.t + hata - once.h} denetim)`);
const isaret = () => ({ h: hata, t: tamam });
const satirNo = (metin, konum) => metin.slice(0, konum).split('\n').length;

const gez = (dizin, liste = []) => {
  for (const ad of readdirSync(join(kok, dizin))) {
    if (['.git', 'node_modules', '.wrangler'].includes(ad)) continue;
    const yol = dizin ? `${dizin}/${ad}` : ad;
    if (statSync(join(kok, yol)).isDirectory()) gez(yol, liste); else liste.push(yol);
  }
  return liste;
};
const hepsi = gez('');
const yayinDisi = (d) => d.startsWith('docs/') || d.startsWith('functions/') || d.startsWith('scripts/');
const sayfalar = hepsi.filter((d) => d.endsWith('.html') && !yayinDisi(d));
const stiller = ['site.css', 'styles.css', 'assets/fonts/fonts.css'];
const sahneDosya = 'assets/js/fh-sahne.js';
const yasalSayfalar = ['kvkk.html', 'gizlilik.html', 'cerez.html'];
const icerik = Object.fromEntries([...sayfalar, ...stiller, sahneDosya, 'onay.js', 'fa.js'].map((d) => [d, oku(d)]));

// ---------------------------------------------------------------- 1
console.log('== 1. Dış kaynak ==');
let n = isaret();
const disKaynak = [
  /<link\b[^>]*\bhref\s*=\s*["'](?:https?:)?\/\/[^"']*["'][^>]*\brel\s*=\s*["'](?:stylesheet|preconnect|preload|dns-prefetch|modulepreload|icon)["']/gi,
  /<link\b[^>]*\brel\s*=\s*["'](?:stylesheet|preconnect|preload|dns-prefetch|modulepreload|icon)["'][^>]*\bhref\s*=\s*["'](?:https?:)?\/\/[^"']*["']/gi,
  /<(?:script|img|iframe|video|audio|source|embed|object)\b[^>]*\b(?:src|data)\s*=\s*["'](?:https?:)?\/\//gi,
  /@import\s+(?:url\()?\s*["']?(?:https?:)?\/\//gi,
  /url\(\s*["']?(?:https?:)?\/\//gi,
  /fonts\.googleapis\.com|fonts\.gstatic\.com/gi,
];
for (const [ad, m] of Object.entries(icerik)) {
  const bulgular = [];
  for (const d of disKaynak) for (const es of m.matchAll(d)) bulgular.push(`satır ${satirNo(m, es.index)}: ${es[0].slice(0, 70)}`);
  yaz(bulgular.length === 0, `${ad}: dış kaynak ${bulgular.length ? bulgular.join('; ') : 'yok'}`);
}
for (const ad of ['site.css', 'assets/fonts/fonts.css', sahneDosya, 'onay.js', 'fa.js']) {
  const es = icerik[ad].match(/https?:\/\//);
  yaz(!es, `${ad}: http(s):// ile başlayan adres ${es ? 'VAR' : 'yok'}`);
}
{
  const bulgular = [...icerik[sahneDosya].matchAll(/\bfetch\s*\(|XMLHttpRequest|sendBeacon|\bWebSocket\b|\bEventSource\b|\bimport\s*\(/g)].map((es) => es[0]);
  yaz(bulgular.length === 0, `${sahneDosya}: betikle ağ çağrısı ${bulgular.length ? bulgular.join(', ') : 'yok'}`);
}
for (const es of icerik['assets/fonts/fonts.css'].matchAll(/url\(\.\/([^)]+)\)/g)) yaz(var_(`assets/fonts/${es[1]}`), `fonts.css: ${es[1]}`);
{
  const fazla = readdirSync(join(kok, 'assets/fonts')).filter((f) => f.endsWith('.woff2') && !icerik['assets/fonts/fonts.css'].includes(f));
  yaz(fazla.length === 0, `assets/fonts/: kullanılmayan woff2 ${fazla.length ? fazla.join(', ') : 'yok'}`);
}
{
  const basliklar = oku('_headers');
  yaz(/font-src 'self';/.test(basliklar), "_headers: font-src 'self'");
  yaz(/style-src 'self' 'unsafe-inline';/.test(basliklar) && /script-src 'self' 'unsafe-inline';/.test(basliklar), '_headers: stil ve betik yalnız kendi alan adından');
}
ozet('1. Dış kaynak', n);

// ---------------------------------------------------------------- 2
console.log('\n== 2. Büyük harfe çevirme ve yasak efektler ==');
n = isaret();
const yasaklar = [
  ['text-transform: uppercase', /text-transform\s*:\s*uppercase/gi],
  ['gölge (box-shadow / text-shadow / drop-shadow)', /box-shadow|text-shadow|drop-shadow/gi],
  ['gradyan', /gradient\s*\(/gi],
  ['cam efekti (backdrop-filter)', /backdrop-filter/gi],
];
for (const [adi, desen] of yasaklar) {
  const nerede = [];
  for (const [ad, m] of Object.entries(icerik)) for (const es of m.matchAll(desen)) nerede.push(`${ad}:${satirNo(m, es.index)}`);
  yaz(nerede.length === 0, `${adi}: ${nerede.length ? nerede.join(', ') : 'yok'}`);
}
// Emoji: yeni tasarım dosyalarında hiç olmamalı.
for (const ad of ['index.html', '404.html', ...yasalSayfalar, 'site.css', sahneDosya, 'onay.js']) {
  const es = [...icerik[ad].matchAll(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu)].map((e) => `satır ${satirNo(icerik[ad], e.index)}`);
  yaz(es.length === 0, `${ad}: emoji ${es.length ? es.join(', ') : 'yok'}`);
}
ozet('2. Yasak efektler', n);

// ---------------------------------------------------------------- 3
console.log('\n== 3. Kontrast (WCAG 2.x, en az 4.5:1) ==');
n = isaret();
const tokenlar = (blok) => Object.fromEntries([...blok.matchAll(/--([a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{6}|transparent)/g)].map((e) => [e[1], e[2]]));
const isik = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const oran = (a, b) => { const [x, y] = [isik(a), isik(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const olc = (grup, t, liste, zorunlu = true) => {
  for (const [m, z, nerede] of liste) {
    const eksik = !t[m] || !t[z] || t[m] === 'transparent' || t[z] === 'transparent';
    if (eksik) { if (zorunlu) yaz(false, `${grup}: ${m} / ${z} token bulunamadı`); continue; }
    const o = oran(t[m], t[z]);
    yaz(o >= 4.5, `${grup}: ${o.toFixed(2).padStart(5)}:1  ${t[m]} / ${t[z]}  ${m} / ${z} · ${nerede}`);
  }
};

const css = icerik['site.css'];
const acik = tokenlar(css.slice(css.indexOf(':root'), css.indexOf('}', css.indexOf(':root'))));
const koyuBas = css.indexOf('html[data-theme="dark"],');
const koyu = { ...acik, ...tokenlar(css.slice(koyuBas, css.indexOf('}', koyuBas))) };
const js = icerik[sahneDosya];
const sahne = tokenlar(js.slice(js.indexOf("':host{'"), js.indexOf('display:block')));
const acikCiftler = [
  ['murekkep', 'kagit', 'başlık ve gövde'], ['murekkep', 'yuzey', 'kart, mobil menü'],
  ['murekkep-2', 'kagit', 'paragraf, menü bağlantısı'], ['murekkep-2', 'yuzey', 'kart metni'], ['murekkep-2', 'kagit-2', 'küçük etiket'],
  ['soluk', 'kagit', 'etiket, ikinci başlık satırı, not'], ['soluk', 'kagit-2', 'üst şerit'], ['soluk', 'yuzey', 'kart içi soluk metin'],
  ['baglanti', 'kagit', 'metin bağlantısı'], ['yesil', 'kagit', 'Kullanımda çipi, .ai'],
  ['kagit', 'murekkep', 'birincil düğme'], ['pilot-metin', 'pilot-zemin', 'Pilot çipi'], ['gelis-metin', 'kagit', 'Geliştiriliyor çipi'],
];
const koyuCiftler = [
  ['murekkep', 'kagit', 'başlık ve gövde'], ['murekkep', 'yuzey', 'çizim düğümü, kart'],
  ['murekkep-2', 'kagit-2', 'küçük etiket'],
  ['soluk', 'kagit', 'etiket, ikinci başlık satırı, mono şerit'], ['soluk', 'kagit-2', 'üst şerit (koyu tema)'],
  ['soluk', 'yuzey', 'çizim düğümü alt satırı'], ['baglanti', 'kagit', 'metin bağlantısı'],
  ['yesil', 'kagit', 'Kullanımda çipi, .ai'], ['kagit', 'murekkep', 'birincil düğme'],
  ['pilot-metin', 'kagit', 'Pilot çipi'], ['gelis-metin', 'kagit', 'Geliştiriliyor çipi'],
];
olc('site.css açık', acik, acikCiftler);
olc('site.css koyu', koyu, koyuCiftler);
olc('fh-sahne.js', sahne, [
  ['m', 'p', 'metin / panel'], ['m', 'z', 'soru kutusu, kaynak çipi'],
  ['s', 'p', 'soluk metin / panel'], ['s', 'z', 'soluk metin / iç kutu'],
  ['y', 'p', 'kaynak numarası, tik / panel'], ['y', 'z', 'kaynak numarası / iç kutu'],
  ['a', 'p', 'koşul notu / panel'], ['a', 'z', 'not / kaynak özeti'],
]);
// site.css'te metin rengi olarak kullanılan her token yukarıdaki listede olmalı; --sus yalnız süste.
{
  const metinTokenlari = new Set([...acikCiftler, ...koyuCiftler].map(([m]) => m));
  const listedeYok = [];
  const susMetinde = [];
  for (const es of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const secici = es[1].trim();
    for (const b of es[2].matchAll(/(?:^|[;\s])(?:color|fill)\s*:\s*var\(--([a-z0-9-]+)\)/g)) {
      const satir = satirNo(css, es.index + es[0].indexOf(b[0]));
      if (b[1] === 'sus') { if (!/::(before|after)/.test(secici)) susMetinde.push(`satır ${satir}: ${secici}`); continue; }
      if (/fill/.test(b[0]) && !/text/.test(secici)) continue;
      if (b[1] === 'yesil-ustu') continue;
      if (!metinTokenlari.has(b[1])) listedeYok.push(`satır ${satir}: --${b[1]} (${secici})`);
    }
  }
  yaz(listedeYok.length === 0, `site.css: metin rengi token'ları kontrast listesinde${listedeYok.length ? ' DEĞİL: ' + listedeYok.join('; ') : ''}`);
  yaz(susMetinde.length === 0, `site.css: --sus yalnız süs öğesinde${susMetinde.length ? ' DEĞİL: ' + susMetinde.join('; ') : ''}`);
  const sahneMetin = new Set(['m', 's', 'y', 'a']);
  const sahneYok = [...new Set([...js.matchAll(/[;{]color\s*:\s*var\(--([a-z0-9]+)\)/g)].map((e) => e[1]))].filter((t) => !sahneMetin.has(t));
  yaz(sahneYok.length === 0, `fh-sahne.js: metin rengi token'ları kontrast listesinde${sahneYok.length ? ' DEĞİL: --' + sahneYok.join(', --') : ''}`);
}
// Öteki sayfalar: styles.css ve sayfa içi :root blokları (eski sınıf adları, yeni token değerleri).
const eskiAcik = [
  ['ink', 'paper', 'başlık'], ['ink', 'surface', 'kart başlığı'], ['ink-2', 'paper', 'gövde'], ['ink-2', 'surface', 'kart gövdesi'],
  ['muted', 'paper', 'ikincil metin'], ['muted', 'paper-2', 'tablo başlığı'], ['muted', 'surface', 'kart içi ikincil'],
  ['subtle', 'paper', 'üst şerit, altbilgi'], ['subtle', 'surface', 'kart içi soluk'],
  ['accent', 'paper', 'bağlantı, vurgu'], ['accent', 'surface', 'kart içi vurgu'], ['accent-ink', 'accent-tint', 'çip'],
  ['paper', 'ink', 'birincil düğme'], ['paper', 'accent', 'düğme üzerine gelince'], ['amber', 'amber-tint', 'sarı çip'], ['signal', 'paper', '.ai'],
];
const eskiBloklar = (m) => {
  const a = m.indexOf(':root{');
  const k = m.indexOf('html[data-theme="dark"]{');
  if (a < 0) return null;
  const acikT = tokenlar(m.slice(a, m.indexOf('}', a)));
  const koyuBlok = k < 0 ? '' : m.slice(k, m.indexOf('}', k));
  const koyuT = k < 0 ? null : { ...acikT, ...tokenlar(koyuBlok) };
  // Koyu temada yarı saydam (rgba) tanımlanan token'ın açık temadaki değeri ölçüme karışmasın.
  if (koyuT) for (const e of koyuBlok.matchAll(/--([a-z0-9-]+)\s*:\s*rgba?\(/g)) delete koyuT[e[1]];
  return [acikT, koyuT];
};
for (const ad of ['styles.css', ...sayfalar]) {
  if (['index.html', '404.html'].includes(ad)) continue;
  const b = eskiBloklar(icerik[ad]);
  if (!b || !b[0].paper || !b[0].ink) continue; // kendi token'ı olmayan sayfa styles.css'i kullanır
  olc(`${ad} açık`, b[0], eskiAcik, false);
  if (b[1]) olc(`${ad} koyu`, b[1], eskiAcik, false);
  for (const yasak of ['#93A0B5', '#C99840', '#B44A3F', '#64748B', '#2563EB', '#6E9BFF']) {
    yaz(!Object.values(b[0]).concat(Object.values(b[1] || {})).some((r) => r.toUpperCase() === yasak), `${ad}: ${yasak} token değeri olarak kullanılmıyor`);
  }
}
ozet('3. Kontrast', n);

// ---------------------------------------------------------------- 3b
console.log('\n== 3b. Token dışı renk kodu (yeni tasarım dosyaları) ==');
n = isaret();
for (const ad of ['site.css', 'index.html', '404.html', ...yasalSayfalar, sahneDosya]) {
  const m = icerik[ad];
  const disi = [];
  for (const es of m.matchAll(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b(?![0-9a-zA-Z-])/g)) {
    const satirBas = m.lastIndexOf('\n', es.index) + 1;
    const son = m.indexOf('\n', es.index);
    const satir = m.slice(satirBas, son < 0 ? m.length : son);
    const tokenTanimi = new RegExp(`--[a-z0-9-]+\\s*:\\s*${es[0]}`).test(satir);
    if (!tokenTanimi && !/theme-color|href="#|href='#/.test(satir)) disi.push(`satır ${satirNo(m, es.index)}: ${es[0]}`);
  }
  yaz(disi.length === 0, `${ad}: token dışı renk kodu ${disi.length ? disi.join('; ') : 'yok'}`);
}
ozet('3b. Renk kodu', n);

// ---------------------------------------------------------------- 4
console.log('\n== 4. İç bağlantılar ==');
n = isaret();
const capaVar = (dosya, capa) => {
  const m = icerik[dosya] ?? oku(dosya);
  const c = capa.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`\\b(?:id|name)\\s*=\\s*["']${c}["']`).test(m);
};
const coz = (sayfa, hedef) => {
  const [yolSorgu, capa] = hedef.split('#');
  const yol = yolSorgu.split('?')[0];
  let tam;
  if (yol === '') tam = sayfa;
  else if (yol.startsWith('/')) tam = posix.normalize(yol.slice(1));
  else tam = posix.normalize(posix.join(posix.dirname(sayfa), yol));
  if (tam.startsWith('..')) return { ok: false, neden: 'kök dışına çıkıyor' };
  let dosya = null;
  if (tam === '' || tam === '.') dosya = 'index.html';
  else if (var_(tam) && statSync(join(kok, tam)).isFile()) dosya = tam;
  else if (var_(tam) && var_(posix.join(tam, 'index.html'))) dosya = posix.join(tam, 'index.html');
  else if (var_(`${tam.replace(/\/$/, '')}.html`)) dosya = `${tam.replace(/\/$/, '')}.html`; // Pages temiz adres
  if (!dosya && tam.startsWith('api/') && var_(`functions/${tam}.js`)) return { ok: true }; // Pages Function
  if (!dosya) return { ok: false, neden: 'dosya yok' };
  if (capa && dosya.endsWith('.html') && !capaVar(dosya, decodeURIComponent(capa))) return { ok: false, neden: `#${capa} çapası ${dosya} içinde yok` };
  return { ok: true };
};
let baglantiSayisi = 0;
for (const sayfa of sayfalar) {
  const m = icerik[sayfa];
  const kirik = [];
  for (const es of m.matchAll(/\b(?:href|src|action|poster)\s*=\s*"([^"]*)"|\b(?:href|src|action|poster)\s*=\s*'([^']*)'/g)) {
    const hedef = (es[1] ?? es[2]).trim();
    if (!hedef || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(hedef)) continue; // http(s), mailto, tel, data, javascript
    if (/\$\{|\{\{/.test(hedef)) continue; // betik şablonu
    baglantiSayisi += 1;
    const s = coz(sayfa, hedef);
    if (!s.ok) kirik.push(`satır ${satirNo(m, es.index)}: ${hedef} (${s.neden})`);
  }
  yaz(kirik.length === 0, `${sayfa}: kırık iç bağlantı ${kirik.length ? kirik.join('; ') : 'yok'}`);
}
console.log(`   ${sayfalar.length} sayfada ${baglantiSayisi} iç bağlantı denetlendi`);
yaz(var_('404.html'), '404.html var (Pages bilinmeyen adreste bunu 404 koduyla verir)');
{
  const yon = oku('_redirects').split('\n').filter((s) => s.trim() && !s.trim().startsWith('#'));
  const hepsiIndex = yon.filter((s) => /^\s*\/\*\s+\/(index\.html)?\s+200/.test(s));
  yaz(hepsiIndex.length === 0, `_redirects: her adresi ana sayfaya yollayan kural ${hepsiIndex.length ? 'VAR' : 'yok'}`);
}
ozet('4. İç bağlantılar', n);

// ---------------------------------------------------------------- 5
console.log('\n== 5. İçerik kilitleri ==');
n = isaret();
{
  // İç kurulum notları (*.md, *-SETUP.txt) DNS kaydını anlatır; yayınlanmaz ve bu denetime girmez.
  const metinDosyalari = hepsi.filter((d) => (/\.(html|xml|js|mjs|css|json|jsonc)$/.test(d) || ['llms.txt', 'robots.txt'].includes(d)) && d !== 'scripts/site-denetim.mjs');
  const kalan = metinDosyalari.filter((d) => /app\.finhouse\.ai/.test(oku(d)));
  yaz(kalan.length === 0, `app.finhouse.ai ${kalan.length ? 'şu dosyalarda kaldı: ' + kalan.join(', ') : 'hiçbir dosyada kalmadı'} (${metinDosyalari.length} dosya)`);
}
// Uyum iddiası: yayınlanan bütün sayfalar ve llms.txt. “KVKK uyumu” gibi yazımlar da sayılır.
{
  const iddia = /KVKK[’' -]*(?:y[ae]\s+)?(?:tam\s+)?uyum(?:lu|u|luluk)?(?![a-zçğıöşü])|tam uyumlu|tam uygunluk|otomatik anonimleştirme|uçtan uca şifreleme/gi;
  const kapsam = [...sayfalar, 'llms.txt'];
  const nerede = [];
  for (const ad of kapsam) {
    const m = icerik[ad] ?? oku(ad);
    for (const es of m.matchAll(iddia)) {
      // blog-axp-agent-experience.html “KVKK uyumu”nu ürün iddiası olarak değil, yazının konusu olarak anar.
      if (ad === 'blog-axp-agent-experience.html' && /^KVKK uyumu$/.test(es[0])) continue;
      nerede.push(`${ad}:${satirNo(m, es.index)} “${es[0]}”`);
    }
  }
  yaz(nerede.length === 0, `uyum iddiası (“KVKK uyumlu / uyumu”, “tam uyumlu”, “tam uygunluk”, “otomatik anonimleştirme”, “uçtan uca şifreleme”) ${nerede.length ? 'VAR: ' + nerede.join('; ') : `yok (${kapsam.length} dosya)`}`);
}
// Ürün durumu: üç durum adı (Kullanımda, Geliştiriliyor, Planlanan); iki sitede aynı değer.
{
  const anaSayfa = icerik['index.html'];
  const satir = (ad) => (anaSayfa.match(new RegExp(`<tr><td>(?:<a [^>]*>)?(?:<span lang="en">)?${ad}[\\s\\S]*?</tr>`)) || [''])[0];
  for (const ad of ['Model Stüdyosu', 'AI Stüdyo', 'FirmaAI Bireysel']) yaz(/cip-plan">Planlanan</.test(satir(ad)), `index.html: ${ad} durum tablosunda “Planlanan”`);
  for (const ad of ['Bilgi Arama', 'Kim Neye Erişiyor', 'Veri Analizi', 'KEP', 'E-posta ve takvim', 'Hukuk Asistanı']) yaz(/cip-kullanimda">Kullanımda</.test(satir(ad)), `index.html: ${ad} durum tablosunda “Kullanımda”`);
  yaz(/cip-kullanimda">Kullanımda</.test(satir('Belge üretimi')) && /PowerPoint/.test(satir('Belge üretimi')) && /<h3>Belge üretimi ve inceleme <span class="cip cip-kullanimda">Kullanımda<\/span><\/h3>/.test(anaSayfa), 'index.html: belge üretimi tabloda ve 04 · FirmaAI kartında “Kullanımda” (Word, Excel, PDF, PowerPoint)');
  const tabloGovde = anaSayfa.slice(anaSayfa.indexOf('<table class="durum-tablo">'), anaSayfa.indexOf('</table>', anaSayfa.indexOf('<table class="durum-tablo">')));
  const cipler = [...tabloGovde.matchAll(/<span class="cip cip-[a-z]+">([^<]+)<\/span>/g)].map((e) => e[1]);
  const disAd = [...new Set(cipler.filter((c) => !['Kullanımda', 'Geliştiriliyor', 'Planlanan'].includes(c)))];
  yaz(cipler.length >= 20 && disAd.length === 0, `index.html: durum tablosunda yalnız üç durum adı${disAd.length ? ' DEĞİL: ' + disAd.join(', ') : ''} (${cipler.length} satır)`);
  const llms = oku('llms.txt');
  const plan = (llms.match(/- Planlanan:[\s\S]*?\n\n/) || [''])[0];
  yaz(/Model Stüdyosu/.test(plan) && /AI Stüdyo/.test(plan) && /FirmaAI Bireysel/.test(plan), 'llms.txt: Model Stüdyosu, AI Stüdyo ve FirmaAI Bireysel “Planlanan” satırında');
  const kullanimda = (llms.match(/- Kullanımda:[\s\S]*?\n- Geliştiriliyor:/) || [''])[0];
  yaz(/belge üretimi/.test(kullanimda) && /PowerPoint/.test(kullanimda) && /KEP/.test(kullanimda), 'llms.txt: belge üretimi (PowerPoint dahil) ve KEP “Kullanımda” satırında');
  yaz(!/dört ürün/i.test(llms), 'llms.txt: “dört ürün” sayımı yok');
}
// Sahne metni firmai.com.tr’deki ortak sahneyle aynı (ürünün kendi cümlesi).
yaz(icerik[sahneDosya].includes('Dosyanız saklanmaz; 60 dakika sonra silinir.') && icerik[sahneDosya].includes('Veri Analizi · örnek satış dosyası'), 'fh-sahne.js: Veri Analizi sahnesi ürün cümlesiyle (“60 dakika sonra silinir”)');
const ana = icerik['index.html'];
for (const [desen, ad] of [
  [/Gerçek çalışmadan/, '“Gerçek çalışmadan” ifadesi (çalışma kaydı yok)'],
  [/teyit bekliyor|Önizleme|önizleme/, 'önizleme notu ya da “teyit bekliyor”'],
  [/Sahada|kanıtlanmış/, '“Sahada kanıtlanmış kullanım” başlığı'],
  [/C-Level/i, 'C-Level kutusu'],
  [/yı dene|'ı dene|’ı dene/, '“FirmaAI’yı dene” düğmesi'],
  [/On beş ürün|on beş üründen/, '“on beş ürün” sayımı'],
  [/Canlı demo/, '“Canlı demo” ifadesi'],
  [/Fraunces/, 'Fraunces yazı tipi'],
]) yaz(!desen.test(ana), `index.html: ${ad} yok`);
yaz(!/\b\d{1,2}\.\d{1,2}\.20\d\d\b/.test(ana), 'index.html: ürün durumunda ve üst şeritte tarih yok');
yaz(/<fh-sahne sekmeler="bilgi,kaynak-yok,veri">/.test(ana), 'index.html: <fh-sahne> üç sekmeyle hero’da');
{
  const menu = ana.slice(ana.indexOf('<div class="menu-baglar">'), ana.indexOf('<div class="menu-sag">'));
  yaz((menu.match(/<a /g) || []).length === 7, 'index.html: menüde 7 bağlantı');
  const etiketsiz = [...ana.matchAll(/<(?:span|div|p)\b(?![^>]*\brole=)[^>]*\baria-label=/g)].map((es) => `satır ${satirNo(ana, es.index)}`);
  yaz(etiketsiz.length === 0, `index.html: rolü olmayan öğede aria-label ${etiketsiz.length ? etiketsiz.join(', ') : 'yok'}`);
}
// Sahne: sayı yok, yer tutucu yok, alt not doğru.
{
  const sonuclar = [...js.matchAll(/adim\(\d+, '\d\d', '[^']*', ((?:'[^']*'|[^,)]+)(?:\s*\+\s*(?:'[^']*'|[^,)]+))*)/g)].map((e) => e[1]);
  yaz(sonuclar.length >= 12, `fh-sahne.js: ${sonuclar.length} adım sonucu bulundu`);
  const sayili = sonuclar.filter((s) => /\d/.test(s) || /yt\(/.test(s));
  yaz(sayili.length === 0, `fh-sahne.js: adım sonuçlarında sayı ya da yer tutucu ${sayili.length ? 'VAR: ' + sayili.join(' | ') : 'yok'}`);
  yaz(!/class="yt"|yt\(|kayıttan|henüz yok|Önizleme|önizleme/.test(js), 'fh-sahne.js: yer tutucu ve önizleme metni yok');
  yaz(js.includes("'Örnek akış · ürünün davranışını gösterir · canlı model çağrılmaz'"), 'fh-sahne.js: sahne altı notu “Örnek akış · ürünün davranışını gösterir · canlı model çağrılmaz”');
  yaz(!/Gerçek çalışmadan/.test(js), 'fh-sahne.js: “Gerçek çalışmadan” ifadesi yok');
  yaz(js.includes('en kısa sürede') && js.includes('otuz gün içinde') && js.includes('ücretsiz olarak'), 'fh-sahne.js: 6698 sayılı Kanun m.13/2 özü yanıtta');
  yaz(js.includes("'[hidden]{display:none!important}'"), 'fh-sahne.js: [hidden] kuralı sınıf kurallarının üstünde');
  yaz(/_bastan\(\)\s*\{[\s\S]{0,260}if \(this\._azHareket\) \{ this\._sonKare\(\); return; \}/.test(js), 'fh-sahne.js: hareket azaltma açıkken son kare gösterilir');
  yaz(/Duraklat/.test(js) && /Yeniden oynat/.test(js), 'fh-sahne.js: Duraklat ve Yeniden oynat düğmeleri');
  yaz(/e\.key === 'Escape'/.test(js) && /if \(!ac && odakla\) dugme\.focus\(\)/.test(js), 'fh-sahne.js: kaynak özeti Esc ile kapanır, odak düğmeye döner');
}
// Gizli kalması gerekenler: iç adres, port, sunucu adı.
for (const ad of ['index.html', '404.html', sahneDosya, 'llms.txt']) {
  const m = icerik[ad] ?? oku(ad);
  const es = m.match(/\b(?:\d{1,3}\.){3}\d{1,3}\b|localhost|:\d{4}\b|tail[0-9a-f]+\.ts\.net|gx10/i);
  yaz(!es, `${ad}: iç adres, port ya da sunucu adı ${es ? 'VAR: ' + es[0] : 'yok'}`);
}
// Sunucu adı hiçbir dosyada (yayınlanmayan functions/ ve docs/ dahil) yazmaz.
{
  const taranan = hepsi.filter((d) => /\.(html|xml|js|mjs|css|json|jsonc|txt|md)$/.test(d) || ['_headers', '_redirects'].includes(d)).filter((d) => d !== 'scripts/site-denetim.mjs');
  const kalan = taranan.filter((d) => /\.ts\.net|\bgx10\b|tail[0-9a-f]{4,}/i.test(oku(d)));
  yaz(kalan.length === 0, `sunucu adı (ts.net) ${kalan.length ? 'şu dosyalarda VAR: ' + kalan.join(', ') : `hiçbir dosyada yok (${taranan.length} dosya)`}`);
  yaz(/var COLLECT = "\/api\/hit";/.test(oku('fa.js')) && var_('functions/api/hit.js'), 'fa.js: ziyaret kaydı aynı alan adındaki /api/hit yoluna gider');
  yaz(/connect-src 'self';/.test(oku('_headers')), "_headers: connect-src 'self'");
}
// Önbellek: bir yıllık kural yalnız görsel ve woff2; css/js tek kurala girer ve ?v= taşır.
{
  const basliklar = oku('_headers');
  yaz(!/^\/assets\/\*\s*$/m.test(basliklar), '_headers: /assets/* genel kuralı yok (css/js iki kurala birden girmez)');
  const surumsuz = [];
  for (const ad of [...sayfalar, 'styles.css']) {
    const m = icerik[ad];
    for (const es of m.matchAll(/assets\/(?:fonts\/fonts\.css|js\/fh-sahne\.js)(?!\?v=)/g)) surumsuz.push(`${ad}:${satirNo(m, es.index)}`);
  }
  yaz(surumsuz.length === 0, `fonts.css ve fh-sahne.js çağrıları ?v= ile ${surumsuz.length ? 'DEĞİL: ' + surumsuz.join(', ') : ''}`);
}
// Yerleşim kilitleri (statik)
{
  const dar = css.slice(css.indexOf('@media (max-width: 1023px)'));
  yaz(/\.izgara\s*\{[^}]*grid-template-columns\s*:\s*minmax\(0,\s*1fr\)[^}]*column-gap\s*:\s*0/.test(dar), 'site.css: 1023 px altında .izgara tek sütun (yatay taşma önlemi)');
  yaz(/prefers-reduced-motion/.test(css), 'site.css: hareket azaltma kuralı var');
}
ozet('5. İçerik kilitleri', n);

// ---------------------------------------------------------------- 6
console.log('\n== 6. Sahip kararları ve KVKK ==');
n = isaret();
{
  const yayinMetin = [...sayfalar, 'llms.txt', 'firmaillm-simulasyon.js', 'model-uygunluk.js', 'app.js', 'onay.js', 'fa.js'];
  const ara = (desen) => yayinMetin.filter((d) => desen.test(icerik[d] ?? oku(d)));
  let k = ara(/Canlı sürümde/);
  yaz(k.length === 0, `“Canlı sürümde” ${k.length ? 'şu dosyalarda kaldı: ' + k.join(', ') : `hiçbir dosyada yok (${yayinMetin.length} dosya)`}`);
  k = ara(/Firm(?:a|ai)?LLM/); // dosya adı ve çapa küçük harflidir (firmaillm-…); görünen ad büyük harfle yazılırdı
  yaz(k.length === 0, `eski ürün adı (FirmaLLM / FirmLLM / FirmaiLLM) ${k.length ? 'şu dosyalarda kaldı: ' + k.join(', ') : 'hiçbir dosyada yok'}`);
  k = ara(/Firmai Teknoloji/i);
  yaz(k.length === 0, `“Firmai Teknoloji” ${k.length ? 'şu dosyalarda kaldı: ' + k.join(', ') : 'hiçbir dosyada yok'}`);
  k = ara(/ücretsiz\s+dene|"lowPrice"|"highPrice"|"price"\s*:/i);
  yaz(k.length === 0, `fiyat ve “ücretsiz dene / deneyin / deneme” ifadesi ${k.length ? 'şu dosyalarda VAR: ' + k.join(', ') : 'yok'}`);
  k = ara(/aiwatch\.com\.tr\/register/i);
  yaz(k.length === 0, `kayıt sayfasına giden “deneyin” bağlantısı ${k.length ? 'şu dosyalarda VAR: ' + k.join(', ') : 'yok'} (çağrı “Teklif isteyin”, demo.html)`);
  yaz(/href="\.\/demo\.html">Teklif isteyin</.test(icerik['aiwatch.html']) && !/400M\+|%47|%82|\b17\+|\b20\+/.test(icerik['aiwatch.html']), 'aiwatch.html: çağrı “Teklif isteyin”; kaynaksız sayılar (400M+, %47, %82, 17+, 20+) yok');
  // Dayanaksız ifade ve sayı kilitleri (bütün yayınlanan sayfalar).
  for (const [desen, ad] of [
    [/audit-ready|denetime\s+hazır|denetim\s+hazır/i, '“Audit-ready” / “denetime hazır” (doğrusu: denetim için düzenlenmiş kayıt ya da kanıt)'],
    [/artık aramıyor/i, '“Müşterileriniz artık aramıyor, soruyor” genellemesi'],
    [/Veriniz şirketinizde kalsın|buluta\s+taşımadan/i, 'koşulsuz “Veriniz şirketinizde kalsın” / “buluta taşımadan” sözü'],
    [/yerleşik olabilir/i, 'alıcı konumunda belirsiz “yerleşik olabilir” ifadesi'],
    [/\b7\/24\b/, '“7/24”'],
    [/\b7 modül\b|Yedi modül|%100/i, '“7 modül” / “%100”'],
    [/kurum izniyle|izinleriyle ayrıca yapılandırılır/i, '“yalnız kurum izniyle” / “izinleriyle ayrıca yapılandırılır” (doğrusu: kurum ayarına bağlıdır; kurum kapatabilir)'],
    // Durum adı yalnız üç tane: Kullanımda, Geliştiriliyor, Planlanan.
    [/erken erişim|yakında/i, '“Erken erişim” / “Yakında” durum adı'],
    [/Pilot odağı|· yayında|· Yol haritası|>Yeni ürün</, '“Pilot odağı”, “yayında”, “Yol haritası”, “Yeni ürün” durum etiketi'],
    // Veri sözü yalnız “yalnızca yerel kurulumda” koşuluyla yazılır; genel maskeleme iddiası yazılmaz.
    [/(?:kurumdan|buluta|dışarıya?|kurum\s+dışına)\s+çıkmaz|(?:kurumdan|kurum\s+dışına)\s+çık(?:ar)?mayan|buluta\s+(?:giden|gitmesi\s+gereken)\s+içerik\s+(?:önce\s+)?maskelen|maskeli bulut|PII maskeleme/i, 'koşulsuz “kurumdan çıkmaz / buluta çıkmaz” sözü ya da genel maskeleme iddiası'],
  ]) {
    const nerede = [];
    for (const d of yayinMetin) { const m = icerik[d] ?? oku(d); for (const es of m.matchAll(new RegExp(desen.source, desen.flags + 'g'))) nerede.push(`${d}:${satirNo(m, es.index)}`); }
    yaz(nerede.length === 0, `${ad} ${nerede.length ? 'VAR: ' + nerede.join(', ') : `yok (${yayinMetin.length} dosya)`}`);
  }
  {
    // Durum çipleri (kullanımda / geliştiriliyor / planlanan sınıfı) her sayfada yalnız üç adı taşır.
    const disAd = [];
    for (const d of sayfalar) for (const es of icerik[d].matchAll(/<span class="cip cip-(kullanimda|gelis|plan)">([^<]+)<\/span>/g)) {
      const beklenen = { kullanimda: 'Kullanımda', gelis: 'Geliştiriliyor', plan: 'Planlanan' }[es[1]];
      if (es[2] !== beklenen) disAd.push(`${d}:${satirNo(icerik[d], es.index)} “${es[2]}”`);
    }
    yaz(disAd.length === 0, `durum çipleri yalnız üç durum adını taşır${disAd.length ? ' DEĞİL: ' + disAd.join(', ') : ''}`);
    yaz(/id="firmacom">[\s\S]{0,1500}cip-gelis">Geliştiriliyor</.test(ana) && /id="aiguven">[\s\S]{0,6000}?cip-plan">Planlanan</.test(ana) && /id="aiveri">[\s\S]{0,1800}cip-plan">Planlanan</.test(ana), 'index.html: FirmaCom “Geliştiriliyor”, AIGüven ve AIveri “Planlanan”');
    yaz(/kurum ayarına bağlıdır; kurum kapatabilir/.test(ana) && /kurum ayarına bağlıdır, kurum kapatabilir/.test(oku('llms.txt')) && /kurum ayarına bağlıdır; kurum kapatabilir/.test(icerik['ai/index.html']), 'index.html, llms.txt ve ai/index.html: dış model ve web araması “kurum ayarına bağlıdır; kurum kapatabilir”');
    // Adlar firmai.com.tr ürün durumu listesiyle aynı.
    yaz(/<tr><td>KTT Ajanı<\/td><td><span class="cip cip-gelis">Geliştiriliyor</.test(ana) && /<tr><td>Bağlantılar<\/td><td><span class="cip cip-gelis">Geliştiriliyor<\/span><\/td><td class="not mono">muhasebe ve diğer iş sistemleri bağlantıları</.test(ana) && !/KTT tutanak okuma|Muhasebe bağlantıları/.test(ana) && /KTT Ajanı/.test(oku('llms.txt')), 'index.html ve llms.txt: “KTT Ajanı” ve “Bağlantılar” adları firmai.com.tr ile aynı');
  }
  yaz(/teklifle/i.test(ana) && /Fiyat: Teklifle/.test(oku('llms.txt')), 'index.html ve llms.txt: fiyat “teklifle”');
  yaz(/ölçüm isteğini sunucumuza ulaştıran ağ geçidi hizmeti/.test(icerik['gizlilik.html']) && /tarayıcı bilginizden yalnız tarayıcı ailesi ve cihaz türü iletilir/.test(icerik['kvkk.html']) && /tarayıcı ailesi/.test(icerik['cerez.html']), 'gizlilik.html, kvkk.html ve cerez.html: ağ geçidi alıcısı ve kısaltılmış tarayıcı bilgisi üç metinde de yazıyor');
  yaz(/01 · KTT Ajanı · Geliştiriliyor/.test(ana) && !/Her birinin aşaması kendi başlığında yazar/.test(ana), 'index.html: Sigorta AI altındaki KTT Ajanı kartı “Geliştiriliyor” yazıyor');
  yaz(/"legalName":"FinHouse A\.Ş\."/.test(ana), 'index.html: JSON-LD künyesinde legalName “FinHouse A.Ş.”');
  // Demo formunun beklediği değer ile öteki sayfaların (ve firmai.com.tr’nin) gönderdiği değer aynı.
  const deger = 'Model Stüdyosu';
  yaz(icerik['demo.html'].includes(`<option value="${deger}">`) && ana.includes(`<option value="${deger}">`) && oku('model-uygunluk.js').includes(`"${deger}"`) && oku('firmaillm-simulasyon.js').includes(`need: "${deger}"`) && icerik['firmaillm-simulasyon.html'].includes('need=Model+St%C3%BCdyosu'), `model eğitimi seçeneğinin değeri her yerde “${deger}”`);

  // Altbilgi: unvan ve dört yasal bağlantı her sayfada.
  const eksik = [];
  for (const sayfa of sayfalar) {
    const m = icerik[sayfa];
    const yok = [];
    if (!m.includes('FinHouse A.Ş.')) yok.push('unvan');
    for (const [hedef, ad] of [['/kvkk.html', 'KVKK'], ['/gizlilik.html', 'Gizlilik'], ['/cerez.html', 'Çerez'], ['/cerez.html#tercihler', 'Çerez tercihleri']]) {
      if (!new RegExp(`<a [^>]*href="${hedef.replace(/[.#]/g, '\\$&')}"`).test(m)) yok.push(ad);
    }
    if (!/<a [^>]*href="\/cerez\.html#tercihler" data-cerez-tercih>/.test(m)) yok.push('data-cerez-tercih');
    if (yok.length) eksik.push(`${sayfa} (${yok.join(', ')})`);
  }
  yaz(eksik.length === 0, `altbilgi: FinHouse A.Ş. ile KVKK, Gizlilik, Çerez ve Çerez tercihleri bağlantıları ${eksik.length ? 'EKSİK: ' + eksik.join('; ') : `her sayfada (${sayfalar.length} sayfa)`}`);

  // Yasal sayfalar
  for (const ad of yasalSayfalar) {
    yaz(var_(ad), `${ad} var`);
    const m = icerik[ad] || '';
    yaz(m.includes('Son güncelleme: 12 Aralık 2026'), `${ad}: sabit son güncelleme tarihi`);
    yaz(m.includes('site.css') && !/<style/.test(m), `${ad}: sitenin stil dosyasını kullanır, sayfa içi stil bloğu yok`);
    const yasak = m.match(/Tailscale|standart sözleşme|yeterlilik kararı|Google Fonts|fonts\.googleapis|MERSİS|VERBİS|\[[^\]]*(?:Adres|Unvan|KEP)[^\]]*\]|\b(?:2 yıl|30 gün sakla|12 ay sakla)/i);
    yaz(!yasak, `${ad}: doğrulanmamış iddia ya da yer tutucu ${yasak ? 'VAR: ' + yasak[0] : 'yok'}`);
  }
  const eskiSaglayici = ['demo.html', 'kvkk.html', 'gizlilik.html', 'functions/api/demo-request.js'].filter((d) => /resend|brevo/i.test(oku(d)));
  yaz(eskiSaglayici.length === 0, `kullanılmayan e-posta sağlayıcısı (Resend, Brevo) metinde ve form kodunda ${eskiSaglayici.length ? 'VAR: ' + eskiSaglayici.join(', ') : 'yok'}`);
  yaz(/<tr><td>Barındırma ve ağ geçidi hizmeti sağlayıcıları<\/td>/.test(icerik['kvkk.html']), 'kvkk.html: ölçüm isteğini sunucuya ulaştıran ağ geçidi hizmeti alıcı tablosunda (genel kategori, marka adı yok)');
  yaz(/id="kvkkNot">[^<]*\(Cloudflare, Spacemail\)/.test(icerik['demo.html']), 'demo.html: alıcı notu kvkk.html ile aynı alıcıları sayar (Cloudflare, Spacemail)');
  yaz(/id="tercihler"/.test(icerik['cerez.html']) && /<button [^>]*data-cerez-tercih/.test(icerik['cerez.html']), 'cerez.html: #tercihler bölümü ve bandı açan düğme');

  // Onay bandı: fa.js’yi hiçbir sayfa doğrudan yüklemez; yalnız onay.js, “Kabul et” sonrasında yükler.
  const dogrudan = sayfalar.filter((d) => /<script\b[^>]*\bsrc\s*=\s*["'][^"']*fa\.js/.test(icerik[d]));
  yaz(dogrudan.length === 0, `fa.js’yi doğrudan yükleyen <script> ${dogrudan.length ? 'VAR: ' + dogrudan.join(', ') : 'yok'}`);
  const onaysiz = sayfalar.filter((d) => (icerik[d].match(/<script src="\/onay\.js"(?: data-olcum="yok")? defer><\/script>/g) || []).length !== 1);
  yaz(onaysiz.length === 0, `onay.js her sayfada bir kez ${onaysiz.length ? 'DEĞİL: ' + onaysiz.join(', ') : ''}`);
  yaz(/data-olcum="yok"/.test(icerik['firmaillm-simulasyon.html']), 'firmaillm-simulasyon.html: bu sayfada ölçüm yok (data-olcum="yok")');
  const onay = icerik['onay.js'];
  const fa = icerik['fa.js'];
  yaz(/s\.src = "\/fa\.js"/.test(onay) && (onay.match(/olcumuYukle\(\)/g) || []).length === 3, 'onay.js: fa.js yalnız iki yerden yüklenir (kayıtlı “kabul” ve “Kabul et” düğmesi)');
  yaz(/if \(olcumYok \|\| dnt\(\)\) return;/.test(onay) && /if \(mevcut \|\| olcumYok \|\| dnt\(\)\) return;/.test(onay), 'onay.js: Do Not Track açıksa fa.js yüklenmez, bant sorulmaz');
  yaz(/365 \* 24 \* 60 \* 60 \* 1000/.test(onay) && /tarih: new Date\(\)\.toISOString\(\)/.test(onay) && /localStorage\.setItem\(ANAHTAR/.test(onay), 'onay.js: tercih tarihle localStorage’da, 12 ay sonra yeniden sorulur');
  yaz(/dugme\("Kabul et"/.test(onay) && /dugme\("Reddet"/.test(onay) && !/\.fh-onay button\.[a-z]/.test(onay), 'onay.js: “Kabul et” ve “Reddet” aynı düğme stilinde');
  yaz(/role", "dialog"/.test(onay) && /role", "region"/.test(onay) && /rolVer\(istekle\)/.test(onay) && /if \(istekle\) h\.focus\(\)/.test(onay) && /aria-labelledby/.test(onay) && /e\.key === "Escape"/.test(onay) && /aria-live/.test(onay) && /acan\.focus\(\)/.test(onay), 'onay.js: kendiliğinden açılışta bölge (region), ziyaretçi açınca iletişim kutusu (dialog) ve odak; Esc ile kapanma, odak geri dönüşü, canlı duyuru');
  yaz(/t > simdi \+ SAAT_PAYI/.test(onay) && /verildi > Date\.now\(\) \+ 5 \* 60 \* 1000/.test(fa), 'onay.js ve fa.js: tarihi gelecekte olan onay kaydı geçersiz sayılır');
  yaz(/function depoVar\(\)/.test(onay) && /if \(!depoVar\(\)\) return;/.test(onay) && /if \(k === "kabul" && !saklandi\)/.test(onay), 'onay.js: tercih saklanamıyorsa (localStorage kapalı) ölçüm açılmaz ve “ölçüm açık” denmez');
  // Bant: sayfanın token’larına bağlı değildir; açık ve koyu zemin için iki sabit renk çifti taşır.
  {
    const renk = Object.fromEntries([...onay.matchAll(/(acik|koyu): \{ zemin: "(#[0-9A-Fa-f]{6})", yazi: "(#[0-9A-Fa-f]{6})", soluk: "(#[0-9A-Fa-f]{6})" \}/g)].map((e) => [e[1], { zemin: e[2], yazi: e[3], soluk: e[4] }]));
    yaz(!!renk.acik && !!renk.koyu, 'onay.js: bandın açık ve koyu renk çifti tanımlı');
    for (const [tema, r] of Object.entries(renk)) {
      for (const [m, z, nerede] of [['yazi', 'zemin', 'başlık, bağlantı, düğme'], ['soluk', 'zemin', 'açıklama'], ['zemin', 'yazi', 'üzerine gelinen düğme']]) {
        const o = oran(r[m], r[z]);
        yaz(o >= 4.5, `onay.js bant ${tema}: ${o.toFixed(2).padStart(5)}:1  ${r[m]} / ${r[z]}  ${nerede}`);
      }
    }
    const bantStil = onay.slice(onay.indexOf('function stil()'), onay.indexOf('function sayfaKoyu()'));
    const sayfaTokeni = bantStil.match(/var\(--(?!fh-onay-)[a-z0-9-]+/);
    yaz(!sayfaTokeni, `onay.js: bant sayfanın renk token’ını kullanmaz ${sayfaTokeni ? '(VAR: ' + sayfaTokeni[0] + ')' : ''}(koyu sayfada beyaz üstüne beyaz olmaz)`);
    yaz(/classList\.toggle\("fh-onay-koyu", sayfaKoyu\(\)\)/.test(onay) && /getComputedStyle\(ogeler\[i\]\)\.backgroundColor/.test(onay), 'onay.js: koyu çift, sayfa zemininin hesaplanan rengine göre seçilir');
    // Alt boşluk: sabit bant altbilgideki yasal bağlantıları örtmez.
    yaz(/govde\.style\.paddingBottom = \(eskiAltBosluk\.taban \+ bant\.offsetHeight\) \+ "px"/.test(onay) && /new ResizeObserver\(altBoslukVer\)/.test(onay) && /addEventListener\("resize", guncelle\)/.test(onay) && /bant = null;\s+altBosluguKaldir\(\);/.test(onay), 'onay.js: bant açıkken gövdeye bant yüksekliği kadar alt boşluk verilir, boyut değişince güncellenir, kapanınca kaldırılır');
  }
  // Pages Functions: tarayıcı bilgisi kısaltılır; hata kaydına sunucu yanıtı girmez.
  {
    const hit = oku('functions/api/hit.js');
    yaz(/"user-agent": kisaTarayici\(ua\)/.test(hit) && !/"user-agent": request\.headers/.test(hit) && /if \(BOT\.test\(ua\)\) return BOS\(\);/.test(hit), 'functions/api/hit.js: tarayıcı bilgisi yalnız aile ve cihaz türü olarak iletilir; bot isteği iletilmez');
    const demoFn = oku('functions/api/demo-request.js');
    yaz(!/\.slice\(0, 120\)/.test(demoFn) && !/console\.error\([^)]*\.message/.test(demoFn) && /console\.error\("demo-request", hataKodu\(e\)\)/.test(demoFn), 'functions/api/demo-request.js: hata kaydına yalnız hata kodu girer');
  }
  yaz(/sessionStorage\.removeItem\("_fa_s"\)/.test(onay), 'onay.js: “Reddet” oturum kimliğini siler');
  yaz(/fh-olcum-onay/.test(fa) && /onay\.karar === "kabul"/.test(fa) && fa.indexOf('fh-olcum-onay') < fa.indexOf('sessionStorage.setItem'), 'fa.js: onay kaydı yoksa oturum kimliği oluşturmaz (ikinci kilit)');
  const iddia = fa.match(/ham IP|IP sakla|çerezsiz|gizlilik-öncelikli|kalıcı kimlik YOK/i);
  yaz(!iddia, `fa.js: doğrulanmamış iddia ${iddia ? 'VAR: ' + iddia[0] : 'yok'}`);

  // Demo formu: kısa aydınlatma notu gönder düğmesinin hemen üstünde.
  {
    const d = icerik['demo.html'];
    const notu = d.indexOf('id="kvkkNot"');
    const dugme = d.indexOf('<button type="submit"');
    yaz(notu > 0 && dugme > notu && dugme - notu < 900 && /id="kvkkNot">[^<]*FinHouse A\.Ş\.[\s\S]{0,500}href="\/kvkk\.html"/.test(d), 'demo.html: aydınlatma notu ve kvkk.html bağlantısı gönder düğmesinin hemen üstünde');
  }
  // Yayından çıkan iç dosyalar
  {
    const yok = oku('.assetsignore').split(/\r?\n/).map((s) => s.trim());
    const gerek = ['CLOUDFLARE-PAGES-KURULUM.md', 'DEMO-MAIL-SETUP.txt', 'DEMO-EMAIL-FUNCTION-SETUP.txt', 'NETLIFY-FORMS-SETUP.txt', 'REDIRECTS-NOTE.txt', 'README.md', 'docs', 'scripts'];
    const eksikler = gerek.filter((g) => !yok.includes(g));
    yaz(eksikler.length === 0, `.assetsignore: iç dosyalar yayın dışında${eksikler.length ? ' DEĞİL: ' + eksikler.join(', ') : ''}`);
  }
}
ozet('6. Sahip kararları ve KVKK', n);

console.log(`\nSONUÇ: ${hata === 0 ? `bütün denetimler geçti (${tamam} denetim)` : hata + ' hata'}`);
process.exit(hata ? 1 : 0);
