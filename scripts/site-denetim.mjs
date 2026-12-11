// finhouse.ai yayın öncesi denetimi. Çalıştırma: node scripts/site-denetim.mjs
// 1) Dış kaynak (yazı tipi, stil, betik, görsel) çağrısı kalmadı mı
// 2) text-transform: uppercase, gölge, gradyan, cam efekti var mı
// 3) Metin/zemin kontrastı (WCAG 2.x, en az 4.5:1)
// 4) Kırık iç bağlantı: bütün .html dosyalarındaki href/src hedefleri ve sayfa içi çapalar var mı
// 5) app.finhouse.ai kalmadı mı; içerik kilitleri (sahnede sayı yok, kaldırılan iddialar geri gelmedi)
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
const icerik = Object.fromEntries([...sayfalar, ...stiller, sahneDosya].map((d) => [d, oku(d)]));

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
for (const ad of ['site.css', 'assets/fonts/fonts.css', sahneDosya]) {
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
for (const ad of ['index.html', '404.html', 'site.css', sahneDosya]) {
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
  ['baglanti', 'kagit', 'metin bağlantısı'], ['yesil', 'kagit', 'Canlı sürümde çipi, .ai'],
  ['kagit', 'murekkep', 'birincil düğme'], ['pilot-metin', 'pilot-zemin', 'Pilot çipi'], ['gelis-metin', 'kagit', 'Geliştiriliyor çipi'],
];
const koyuCiftler = [
  ['murekkep', 'kagit', 'başlık ve gövde'], ['murekkep', 'yuzey', 'çizim düğümü, kart'],
  ['murekkep-2', 'kagit-2', 'küçük etiket'],
  ['soluk', 'kagit', 'etiket, ikinci başlık satırı, mono şerit'], ['soluk', 'kagit-2', 'üst şerit (koyu tema)'],
  ['soluk', 'yuzey', 'çizim düğümü alt satırı'], ['baglanti', 'kagit', 'metin bağlantısı'],
  ['yesil', 'kagit', 'Canlı sürümde çipi, .ai'], ['kagit', 'murekkep', 'birincil düğme'],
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
for (const ad of ['site.css', 'index.html', '404.html', sahneDosya]) {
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
// Ürün durumu: iki sitede aynı değer. FirmaLLM Studio ve AI Stüdyo, karar gelene kadar “Planlanan”.
{
  const anaSayfa = icerik['index.html'];
  const satir = (ad) => (anaSayfa.match(new RegExp(`<tr><td>(?:<a [^>]*>)?(?:<span lang="en">)?${ad}[\\s\\S]*?</tr>`)) || [''])[0];
  for (const ad of ['FirmaLLM Studio', 'AI Stüdyo']) yaz(/cip-plan">Planlanan</.test(satir(ad)), `index.html: ${ad} durum tablosunda “Planlanan”`);
  yaz(/cip-gelis">Geliştiriliyor</.test(satir('Belge üretimi')) && /<h3>Belge üretimi ve inceleme <span class="cip cip-gelis">Geliştiriliyor<\/span><\/h3>/.test(anaSayfa), 'index.html: belge üretimi tabloda ve 04 · FirmaAI kartında aynı durumda (“Geliştiriliyor”)');
  const llms = oku('llms.txt');
  const plan = (llms.match(/- Planlanan:[\s\S]*?\n\n/) || [''])[0];
  yaz(/FirmaLLM Studio/.test(plan) && /AI Stüdyo/.test(plan), 'llms.txt: FirmaLLM Studio ve AI Stüdyo “Planlanan” satırında');
  yaz(!/dört ürün/i.test(llms), 'llms.txt: “dört ürün” sayımı yok');
}
// Sahne metni firmai.com.tr’deki ortak sahneyle aynı (ürünün kendi cümlesi).
yaz(icerik[sahneDosya].includes('Dosyanız saklanmaz; 60 dakika sonra silinir.') && icerik[sahneDosya].includes('Veri Analizi · örnek satış dosyası'), 'fh-sahne.js: Veri Analizi sahnesi ürün cümlesiyle (“60 dakika sonra silinir”)');
const ana = icerik['index.html'];
for (const [desen, ad] of [
  [/Gerçek çalışmadan/, '“Gerçek çalışmadan” ifadesi (çalışma kaydı yok)'],
  [/Kullanımda/, '“Kullanımda” etiketi (teyit gelene kadar “Canlı sürümde”)'],
  [/teyit bekliyor|Önizleme|önizleme/, 'önizleme notu ya da “teyit bekliyor”'],
  [/Sahada|kanıtlanmış/, '“Sahada kanıtlanmış kullanım” başlığı'],
  [/C-Level/i, 'C-Level kutusu'],
  [/yı dene|'ı dene|’ı dene/, '“FirmaAI’yı dene” düğmesi'],
  [/On beş ürün|on beş üründen/, '“on beş ürün” sayımı'],
  [/Canlı demo/, '“Canlı demo” ifadesi'],
  [/Fraunces/, 'Fraunces yazı tipi'],
]) yaz(!desen.test(ana), `index.html: ${ad} yok`);
yaz((ana.match(/11\.12\.2026/g) || []).length === 3, 'index.html: tarih yalnız üst şeritte (Bilgi Arama) ve iki ürün satırında (Bilgi Arama, Kim Neye Erişiyor)');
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

console.log(`\nSONUÇ: ${hata === 0 ? `bütün denetimler geçti (${tamam} denetim)` : hata + ' hata'}`);
process.exit(hata ? 1 : 0);
