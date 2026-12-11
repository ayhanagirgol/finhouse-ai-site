/* <fh-sahne> — FinHouse giriş sayfasının sahne bileşeni.
 *
 * Kullanım:
 *   <fh-sahne sekmeler="bilgi,kaynak-yok,veri"></fh-sahne>
 *
 * Adres çubuğu parametreleri (ekran görüntüsü için):
 *   ?son=1        sahne doğrudan son kareyi gösterir
 *   ?sekme=veri   ilk açılan sekme (bilgi | kaynak-yok | veri)
 *   ?kaynak=1     Bilgi Arama sahnesi son karede, kaynak özeti açık gelir
 *
 * İÇERİK KURALI: Sahne bir örnek akıştır; gerçek bir çalışma kaydı değildir.
 * Bu yüzden adım sonuçları sayı içermez, yalnız adımın ne yaptığını anlatır.
 * Parça sayısı, süre, satır sayısı gibi değerler ancak gerçek çalışma kaydından
 * gelirse yazılır; bu dosyaya elle sayı eklenmez.
 *
 * Ağ çağrısı yapmaz. Yazı tipleri sayfadaki assets/fonts/fonts.css'ten gelir.
 */
(function () {
  'use strict';

  var KOSUL_NOTU = 'Örnek akış · ürünün davranışını gösterir · canlı model çağrılmaz';

  var IKON = {
    tik: '<svg class="ik" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
    eksi: '<svg class="ik" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M8 12h8"/></svg>',
    dur: '<svg class="ik" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="14" y="4" width="4" height="16" rx="1"/><rect x="6" y="4" width="4" height="16" rx="1"/></svg>',
    oynat: '<svg class="ik" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="6 3 20 12 6 21 6 3"/></svg>',
    yeniden: '<svg class="ik" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>',
    kapat: '<svg class="ik" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>'
  };

  function adim(t, no, ad, sonuc, durum) {
    if (!durum) durum = 'tamam';
    var ikon = durum === 'yok' ? IKON.eksi : IKON.tik;
    return '<li class="r adim ' + durum + '" data-t="' + t + '">' +
      '<span class="no">' + no + '</span>' +
      '<span class="ad">' + ad + '</span>' +
      '<span class="snc">' + sonuc + '</span>' + ikon + '</li>';
  }

  function soru(metin) {
    return '<div class="soru r" data-t="0"><span class="e">Soru</span><p>' + metin + '</p></div>';
  }

  /* ---------- Sahne 1: Bilgi Arama ---------- */
  function sahneBilgi() {
    var gruplar = ['Veri sorumlusu', 'başvurudaki talepleri,', 'talebin niteliğine göre', 'en kısa sürede', 've en geç', 'otuz gün içinde', 'ücretsiz olarak', 'sonuçlandırır.'];
    var t = 3500;
    var yanit = gruplar.map(function (g) {
      var s = '<span class="r" data-t="' + t + '">' + g + ' </span>';
      t += 230;
      return s;
    }).join('');
    yanit += '<span class="r rozet" data-t="' + t + '">[1]</span>';
    var kaynakT = t + 450;

    return '' +
      '<div class="ana">' +
        '<p class="kayit">Bilgi Arama · örnek belge kümesi: 6698 sayılı Kanun · örnek akış</p>' +
        soru('İlgili kişinin başvurusu en geç kaç günde sonuçlandırılır?') +
        '<ol class="adimlar">' +
          adim(600, '01', 'KVKK taraması', 'kişisel veri yok · bulut kapısı açık değil') +
          adim(1300, '02', 'Yetki süzgeci', 'yalnız okuyabildiğiniz belgeler') +
          adim(2000, '03', 'Belge arama', 'ilgili maddeler bulundu') +
          adim(2700, '04', 'Yerel model', 'kurum içinde') +
        '</ol>' +
        '<div class="yanit">' +
          '<span class="e r" data-t="3400">Yanıt</span>' +
          '<p>' + yanit + '</p>' +
        '</div>' +
        '<div class="kaynaklar r" data-t="' + kaynakT + '">' +
          '<button type="button" class="kaynak" aria-expanded="false" aria-controls="yan-bilgi">' +
            '<span class="rozet">[1]</span> 6698 sayılı Kanun · madde 13</button>' +
          '<span class="ipucu"></span>' +
        '</div>' +
      '</div>' +
      '<aside class="yan" id="yan-bilgi" hidden>' +
        '<div class="yan-bas">' +
          '<span class="e"><span class="rozet">[1]</span> 6698 sayılı Kanun · madde 13</span>' +
          '<button type="button" class="kucuk kapat" aria-label="Kaynak özetini kapat">' + IKON.kapat + '</button>' +
        '</div>' +
        '<h4>Veri sorumlusuna başvuru</h4>' +
        '<ol class="fikralar">' +
          '<li>İlgili kişi, Kanunun uygulanmasıyla ilgili taleplerini yazılı olarak ya da Kurulun belirlediği diğer yöntemlerle veri sorumlusuna iletir.</li>' +
          '<li class="esles">Veri sorumlusu talebi, niteliğine göre en kısa sürede ve en geç otuz gün içinde ücretsiz sonuçlandırır. İşlem ayrıca bir maliyet gerektirirse Kurulca belirlenen tarifedeki ücret alınabilir.</li>' +
          '<li>Veri sorumlusu talebi kabul eder ya da gerekçesini açıklayarak reddeder; cevabını yazılı olarak ya da elektronik ortamda bildirir.</li>' +
        '</ol>' +
        '<p class="yan-not">Özet · tam metin için 6698 sayılı Kanun, madde 13</p>' +
      '</aside>';
  }

  /* ---------- Sahne 2: Kaynak yoksa ---------- */
  function sahneKaynakYok() {
    return '' +
      '<div class="ana">' +
        '<p class="kayit">Bilgi Arama · örnek belge kümesi: 6698 sayılı Kanun · örnek akış</p>' +
        soru('Şirketin 2027 seyahat politikası nedir?') +
        '<ol class="adimlar">' +
          adim(600, '01', 'KVKK taraması', 'kişisel veri yok · bulut kapısı açık değil') +
          adim(1300, '02', 'Yetki süzgeci', 'yalnız okuyabildiğiniz belgeler') +
          adim(2000, '03', 'Belge arama', 'güçlü eşleşme yok', 'yok') +
          adim(2700, '04', 'Yerel model', 'çağrılmadı', 'yok') +
        '</ol>' +
        '<div class="sonuc r" data-t="3500">' +
          '<span class="e">Sonuç</span>' +
          '<p class="sonuc-satir">Güçlü eşleşen belge yok · model çağrılmadı</p>' +
        '</div>' +
        '<p class="aciklama r" data-t="4300">Yanıt üretilmedi. Soru, belge kümesinde karşılığı olmayan bir konuyu soruyor; sistem kaynağı olmayan yanıt yazmaz.</p>' +
      '</div>';
  }

  /* ---------- Sahne 3: Veri Analizi ---------- */
  function sahneVeri() {
    return '' +
      '<div class="ana">' +
        '<p class="kayit">Veri Analizi · örnek dosya: şube satış tablosu (CSV) · örnek akış</p>' +
        '<p class="dosya r" data-t="0">Dosya okundu · satırlar, sütunlar ve boş hücreler program tarafından sayıldı</p>' +
        '<div class="soru r" data-t="800"><span class="e">Soru</span><p>Şubelere göre toplam satış nedir?</p></div>' +
        '<p class="e alt-bas r" data-t="1500">Nasıl hesaplandı</p>' +
        '<ol class="adimlar">' +
          adim(1600, '01', 'Soru anlaşıldı', 'model · grupla: Şube · topla: Satış') +
          adim(2300, '02', 'Sütunlar bulundu', 'program · “Şube”, “Satış”') +
          adim(3000, '03', 'Gruplandı ve toplandı', 'program · şubeye göre') +
          adim(3700, '04', 'Sonuç tablosu', 'program · şube başına toplam') +
        '</ol>' +
        '<div class="sonuc r" data-t="4400">' +
          '<span class="e">Sonuç</span>' +
          '<p class="sonuc-satir">Şube başına toplam satış tablosu · sayılar dosyadan hesaplanır</p>' +
        '</div>' +
        '<ul class="notlar r" data-t="5200">' +
          '<li>Sayıyı program hesaplar; model yalnız soruyu anlar.</li>' +
          '<li>Dosyanız saklanmaz; süre dolunca bellekten silinir.</li>' +
        '</ul>' +
      '</div>';
  }

  var SAHNELER = {
    'bilgi': { ad: 'Bilgi Arama', ciz: sahneBilgi },
    'kaynak-yok': { ad: 'Kaynak yoksa', ciz: sahneKaynakYok },
    'veri': { ad: 'Veri Analizi', ciz: sahneVeri }
  };

  var STIL = '' +
    ':host{' +
      '--z:#0A0F1A;--p:#111A2E;--m:#E9EEF6;--s:#8B97AD;--y:#4CC38A;--a:#D9A441;' +
      '--c:rgba(233,238,246,.10);--c2:rgba(233,238,246,.18);' +
      'display:block;container-type:inline-size;color:var(--m);' +
      'font-family:"Inter",system-ui,sans-serif;font-size:14px;line-height:1.55;' +
      '-webkit-font-smoothing:antialiased;text-align:left}' +
    '*{box-sizing:border-box}' +
    /* Sınıf kuralları (ör. .kucuk{display:inline-flex}) hidden özniteliğini ezmesin. */
    '[hidden]{display:none!important}' +
    '.panel{background:var(--p);border:1px solid var(--c2);border-radius:8px;overflow:hidden}' +
    '.mono,.e,.kayit,.no,.snc,.rozet,.sekme,.not,.kucuk,.yan-not,.ipucu,.sonuc-satir,.dosya{' +
      'font-family:"JetBrains Mono",ui-monospace,Consolas,monospace;font-variant-numeric:tabular-nums}' +
    '.ust{padding:10px 16px;border-bottom:1px solid var(--c);font-family:"JetBrains Mono",ui-monospace,Consolas,monospace;' +
      'font-size:11.5px;letter-spacing:.06em;color:var(--s)}' +
    '.sekmeler{display:flex;gap:4px;padding:0 10px;border-bottom:1px solid var(--c);overflow-x:auto;overflow-y:hidden}' +
    '.sekme{appearance:none;background:none;border:0;border-bottom:1px solid transparent;margin-bottom:-1px;' +
      'color:var(--s);font-size:12px;letter-spacing:.04em;padding:12px 8px;cursor:pointer;white-space:nowrap}' +
    '.sekme[aria-selected="true"]{color:var(--m);border-bottom-color:var(--m)}' +
    '.sekme:hover{color:var(--m)}' +
    'button:focus-visible{outline:2px solid var(--y);outline-offset:-2px}' +
    '.govde{padding:16px;min-height:430px;display:grid;grid-template-columns:minmax(0,1fr);gap:16px;align-content:start}' +
    '.kayit{margin:0 0 14px;font-size:11.5px;letter-spacing:.03em;color:var(--s);line-height:1.7}' +
    '.e{display:block;font-size:11px;letter-spacing:.12em;color:var(--s);margin-bottom:6px}' +
    '.soru{background:var(--z);border:1px solid var(--c);border-radius:6px;padding:12px 14px}' +
    '.soru p{margin:0;font-size:15px;font-weight:500;line-height:1.45}' +
    '.adimlar{list-style:none;margin:12px 0 0;padding:0;border-top:1px solid var(--c)}' +
    '.adim{display:grid;grid-template-columns:22px auto minmax(0,1fr) 16px;align-items:center;gap:2px 10px;padding:9px 2px;border-bottom:1px solid var(--c)}' +
    '.no{font-size:11.5px;letter-spacing:.08em;color:var(--s)}' +
    '.ad{font-size:13.5px;font-weight:500}' +
    '.snc{font-size:11.5px;letter-spacing:.02em;color:var(--s);text-align:right}' +
    '.adim .ik{flex:none;color:var(--y)}' +
    '.adim.yok .ik{color:var(--s)}' +
    '.adim.yok .snc{color:var(--m)}' +
    '.yanit{margin-top:16px}' +
    '.yanit p{margin:0;font-size:15px;line-height:1.6}' +
    '.rozet{font-size:11px;color:var(--y);border:1px solid var(--y);border-radius:4px;padding:0 4px;white-space:nowrap}' +
    '.kaynaklar{margin-top:12px;display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px}' +
    '.kaynak{appearance:none;background:var(--z);color:var(--m);border:1px solid var(--c2);border-radius:4px;' +
      'font-family:"JetBrains Mono",ui-monospace,Consolas,monospace;font-size:12px;letter-spacing:.02em;' +
      'padding:6px 10px;cursor:pointer;display:inline-flex;align-items:center;gap:8px;transition:border-color .4s linear}' +
    '.kaynak .rozet{border:0;padding:0}' +
    '.kaynaklar.g .kaynak{border-color:var(--y)}' +
    '.ipucu{font-size:11px;color:var(--s)}' +
    '.sonuc{margin-top:16px;background:var(--z);border:1px solid var(--c2);border-radius:6px;padding:12px 14px}' +
    '.sonuc-satir{margin:0;font-size:13px;letter-spacing:.02em;color:var(--m)}' +
    '.aciklama{margin:12px 0 0;font-size:13.5px;color:var(--s)}' +
    '.dosya{margin:0 0 12px;font-size:11.5px;letter-spacing:.02em;line-height:1.6;color:var(--s);background:var(--z);border:1px solid var(--c);border-radius:6px;padding:10px 12px}' +
    '.alt-bas{margin:16px 0 0}' +
    '.alt-bas+.adimlar{margin-top:8px}' +
    '.notlar{list-style:none;margin:14px 0 0;padding:0;font-size:13px;color:var(--m)}' +
    '.notlar li{padding:2px 0}' +
    '.yan{background:var(--z);border:1px solid var(--y);border-radius:6px;padding:12px 14px;align-self:start}' +
    '.yan[hidden]{display:none}' +
    '.yan-bas{display:flex;justify-content:space-between;align-items:flex-start;gap:8px}' +
    '.yan-bas .e{letter-spacing:.03em;color:var(--m);font-size:11.5px;margin:4px 0 0}' +
    '.yan h4{margin:10px 0 8px;font-family:"Inter Tight","Inter",sans-serif;font-size:15px;font-weight:600;letter-spacing:-.01em}' +
    '.fikralar{margin:0;padding:0 0 0 18px;font-size:12.5px;line-height:1.55;color:var(--s)}' +
    '.fikralar li{padding:5px 6px;border:1px solid transparent;border-radius:4px}' +
    '.fikralar li.esles{color:var(--m);border-color:var(--y)}' +
    '.yan-not{margin:10px 0 0;font-size:10.5px;letter-spacing:.02em;color:var(--a)}' +
    '.alt{border-top:1px solid var(--c);padding:10px 16px;display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;justify-content:space-between}' +
    '.not{flex:1 1 280px;margin:0;font-size:11px;letter-spacing:.02em;line-height:1.5;color:var(--a)}' +
    '.kumanda{display:flex;gap:8px;align-items:center;flex-wrap:wrap}' +
    '.kucuk{appearance:none;background:none;color:var(--m);border:1px solid var(--c2);border-radius:4px;font-size:11.5px;' +
      'letter-spacing:.02em;padding:5px 9px;cursor:pointer;display:inline-flex;align-items:center;gap:6px;white-space:nowrap}' +
    '.kucuk:hover{border-color:var(--m)}' +
    '.kucuk[disabled]{border-style:dashed;cursor:default;color:var(--s)}' +
    '.kucuk[disabled]:hover{border-color:var(--c2)}' +
    '.kapat{padding:5px}' +
    '.durum{font-family:"JetBrains Mono",ui-monospace,Consolas,monospace;font-size:11px;color:var(--s)}' +
    /* Adım adım görünme: yer kaplar, görünmez; "g" ile belirir. */
    '.r{visibility:hidden;opacity:0}' +
    '.r.g{visibility:visible;opacity:1;transition:opacity .28s linear}' +
    ':host([sabit]) .r.g{transition:none}' +
    '@media (prefers-reduced-motion:reduce){.r.g,.kaynak{transition:none}}' +
    '@container (min-width:640px){' +
      '.govde.yan-acik{grid-template-columns:minmax(0,1.35fr) minmax(0,1fr)}' +
    '}' +
    '@container (max-width:460px){' +
      '.govde{padding:12px;min-height:0}' +
      '.snc{grid-column:2 / 4;grid-row:2;text-align:left}' +
      '.adim .ik{grid-column:4;grid-row:1}' +
      '.alt{padding:10px 12px}' +
    '}';

  function ipucuMetni(mobil, acik) {
    if (acik) return 'özet açık · kapatmak için Esc';
    return mobil ? 'fıkra özeti için dokunun' : 'fıkra özeti için tıklayın';
  }

  function parametre(ad) {
    try { return new URLSearchParams(window.location.search).get(ad); } catch (e) { return null; }
  }

  class FhSahne extends HTMLElement {
    connectedCallback() {
      if (this._kuruldu) return;
      this._kuruldu = true;

      var istenen = (this.getAttribute('sekmeler') || 'bilgi,kaynak-yok').split(',')
        .map(function (s) { return s.trim(); })
        .filter(function (s) { return SAHNELER[s]; });
      this._sekmeler = istenen.length ? istenen : ['bilgi'];

      var azHareket = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var mobil = window.matchMedia && (window.matchMedia('(max-width: 640px)').matches ||
        window.matchMedia('(hover: none) and (pointer: coarse)').matches);
      this._kaynakAcik = parametre('kaynak') === '1';
      this._son = parametre('son') === '1' || this._kaynakAcik;
      this._azHareket = !!azHareket;
      this._mobil = !!mobil;
      /* Sabit: kendiliğinden oynamaz, son kareyi gösterir. */
      this._sabit = this._son || this._azHareket || this._mobil;

      var ilk = parametre('sekme');
      this._etkin = this._sekmeler.indexOf(ilk) >= 0 ? ilk : this._sekmeler[0];

      var kok = this.attachShadow({ mode: 'open' });
      var baslik = this.getAttribute('baslik');
      var self = this;

      kok.innerHTML = '<style>' + STIL + '</style>' +
        '<section class="panel" aria-label="Ürün sahnesi (örnek akış)">' +
          (baslik ? '<div class="ust">' + baslik.replace(/</g, '&lt;') + '</div>' : '') +
          '<div class="sekmeler" role="tablist" aria-label="Sahneler">' +
            this._sekmeler.map(function (k) {
              return '<button type="button" class="sekme" role="tab" data-k="' + k + '" id="s-' + k + '" aria-controls="govde">' + SAHNELER[k].ad + '</button>';
            }).join('') +
          '</div>' +
          '<div class="govde" id="govde" role="tabpanel"></div>' +
          '<div class="alt">' +
            '<p class="not">' + KOSUL_NOTU + '</p>' +
            '<div class="kumanda">' +
              '<span class="durum" aria-live="polite"></span>' +
              '<button type="button" class="kucuk b-dur"></button>' +
              '<button type="button" class="kucuk b-yeniden">' + IKON.yeniden + 'Yeniden oynat</button>' +
            '</div>' +
          '</div>' +
        '</section>';

      this._govde = kok.querySelector('.govde');
      this._bDur = kok.querySelector('.b-dur');
      this._bYeniden = kok.querySelector('.b-yeniden');
      this._durumEl = kok.querySelector('.durum');
      this._sekmeEl = Array.prototype.slice.call(kok.querySelectorAll('.sekme'));

      if (this._azHareket) {
        /* Hareket azaltma: son kare sabit, sekmeler elle değişir, oynatma düğmeleri gizlenir. */
        this._bDur.hidden = true;
        this._bYeniden.hidden = true;
        this._durumEl.textContent = 'Hareket azaltma açık · son kare';
      } else if (this._mobil && !this._son) {
        this._durumEl.textContent = 'Oynatmak için sahneye dokunun';
      }
      if (this._sabit) this.setAttribute('sabit', '');

      this._sekmeEl.forEach(function (b) {
        b.addEventListener('click', function () { self._sec(b.dataset.k, true); });
        b.addEventListener('keydown', function (e) {
          var n = self._sekmeler.length, i;
          if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
            i = (self._sekmeler.indexOf(self._etkin) + (e.key === 'ArrowRight' ? 1 : -1) + n) % n;
          } else if (e.key === 'Home') { i = 0; }
          else if (e.key === 'End') { i = n - 1; }
          else { return; }
          e.preventDefault();
          self._sec(self._sekmeler[i], true);
          self._sekmeEl[i].focus();
        });
      });
      this._bDur.addEventListener('click', function () {
        if (self._durum === 'oynuyor') self._duraklat();
        else if (self._durum === 'durdu') self._surdur();
      });
      this._bYeniden.addEventListener('click', function () { self._bastan(); });
      this._govde.addEventListener('click', function (e) {
        var hedef = e.target.closest ? e.target.closest('button') : null;
        if (hedef && hedef.classList.contains('kaynak')) { self._kaynak(hedef.getAttribute('aria-expanded') !== 'true'); return; }
        if (hedef && hedef.classList.contains('kapat')) { self._kaynak(false, true); return; }
        /* Mobilde sahneye ilk dokunuşta bir kez oynar; sonrası için "Yeniden oynat" düğmesi var. */
        if (!hedef && self._mobil && !self._azHareket && !self._son && !self._dokunuldu) {
          self._dokunuldu = true;
          self._durumEl.textContent = '';
          self._bastan();
        }
      });
      /* Esc: açık kaynak özetini kapatır, odak kaynak düğmesine döner. */
      this._govde.addEventListener('keydown', function (e) {
        var yan = self._govde.querySelector('.yan');
        if (e.key === 'Escape' && yan && !yan.hidden) { e.stopPropagation(); self._kaynak(false, true); }
      });

      this._sec(this._etkin, false);

      if (!this._sabit) {
        /* Görünür alana girince bir kez oynar; döngü yok. */
        if ('IntersectionObserver' in window) {
          this._gozcu = new IntersectionObserver(function (kayitlar) {
            if (kayitlar.some(function (k) { return k.isIntersecting; })) {
              self._gozcu.disconnect();
              self._gozcu = null;
              self._gorundu = true;
              self._bastan();
            }
          }, { threshold: 0.35 });
          this._gozcu.observe(this);
        } else {
          this._sonKare();
        }
      }
    }

    disconnectedCallback() {
      clearTimeout(this._zamanlayici);
      if (this._gozcu) this._gozcu.disconnect();
    }

    _sec(k, kullanici) {
      clearTimeout(this._zamanlayici);
      this._etkin = k;
      this._sekmeEl.forEach(function (b) {
        var secili = b.dataset.k === k;
        b.setAttribute('aria-selected', secili ? 'true' : 'false');
        b.tabIndex = secili ? 0 : -1;
      });
      this._govde.setAttribute('aria-labelledby', 's-' + k);
      this._govde.classList.remove('yan-acik');
      this._govde.innerHTML = SAHNELER[k].ciz();
      this._ogeler = Array.prototype.slice.call(this._govde.querySelectorAll('.r'))
        .sort(function (a, b) { return (+a.dataset.t) - (+b.dataset.t); });
      this._i = 0;
      this._kaynak(false);

      if (this._sabit) {
        this._sonKare();
        if (this._kaynakAcik) this._kaynak(true);
      } else if (kullanici || this._gorundu) {
        this._bastan();
      } else {
        /* Görünür alana girmeyi bekliyor: boş kare. */
        this._durumAyarla('bekliyor');
      }
    }

    _bastan() {
      clearTimeout(this._zamanlayici);
      this._kaynak(false);
      /* Hareket azaltma açıkken hiçbir yol adım adım oynatmaz: son kare sabit kalır. */
      if (this._azHareket) { this._sonKare(); return; }
      if (this._mobil && !this._dokunuldu) { this._dokunuldu = true; this._durumEl.textContent = ''; }
      this._kalan = null;
      this._ogeler.forEach(function (o) { o.classList.remove('g'); });
      this._i = 0;
      this.removeAttribute('sabit');
      this._durumAyarla('oynuyor');
      this._sonraki();
    }

    _sonraki() {
      var self = this;
      if (this._i >= this._ogeler.length) { this._durumAyarla('bitti'); return; }
      var simdi = +this._ogeler[this._i].dataset.t;
      var once = this._i > 0 ? +this._ogeler[this._i - 1].dataset.t : 0;
      /* Duraklatılıp sürdürüldüyse adımın tüm aralığı değil, kalan süresi beklenir. */
      var bekle = this._kalan != null ? this._kalan : Math.max(0, simdi - once);
      this._kalan = null;
      this._bitis = Date.now() + bekle;
      this._zamanlayici = setTimeout(function () {
        self._ogeler[self._i].classList.add('g');
        self._i += 1;
        self._sonraki();
      }, bekle);
    }

    _duraklat() {
      clearTimeout(this._zamanlayici);
      this._kalan = Math.max(0, (this._bitis || 0) - Date.now());
      this._durumAyarla('durdu');
    }
    _surdur() { this._durumAyarla('oynuyor'); this._sonraki(); }

    _sonKare() {
      clearTimeout(this._zamanlayici);
      this._kalan = null;
      this._ogeler.forEach(function (o) { o.classList.add('g'); });
      this._i = this._ogeler.length;
      this._durumAyarla('bitti');
    }

    _durumAyarla(d) {
      this._durum = d;
      var b = this._bDur;
      if (d === 'oynuyor') { b.innerHTML = IKON.dur + 'Duraklat'; b.disabled = false; }
      else if (d === 'durdu') { b.innerHTML = IKON.oynat + 'Sürdür'; b.disabled = false; }
      else { b.innerHTML = IKON.dur + 'Duraklat'; b.disabled = true; }
    }

    _kaynak(ac, odakla) {
      var yan = this._govde.querySelector('.yan');
      var dugme = this._govde.querySelector('.kaynak');
      if (!yan || !dugme) return;
      yan.hidden = !ac;
      dugme.setAttribute('aria-expanded', ac ? 'true' : 'false');
      this._govde.classList.toggle('yan-acik', ac);
      var ipucu = this._govde.querySelector('.ipucu');
      if (ipucu) ipucu.textContent = ipucuMetni(this._mobil, ac);
      /* Kapanışta odak gövdeye düşmesin: kaynak düğmesine döner. */
      if (!ac && odakla) dugme.focus();
    }
  }

  if (window.customElements && !window.customElements.get('fh-sahne')) {
    window.customElements.define('fh-sahne', FhSahne);
  }
})();
