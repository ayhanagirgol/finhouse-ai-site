/* finhouse.ai ziyaret ölçümü onay bandı.
   - Ölçüm betiği (fa.js) yalnız "Kabul et" sonrasında yüklenir; onaysız oturum kimliği oluşmaz.
   - Tercih, verildiği tarihle localStorage'da tutulur (fh-olcum-onay); 12 ay dolunca yeniden sorulur.
     Tarihi gelecekte olan kayıt geçersiz sayılır ve silinir.
   - Tarayıcı tercihi saklamaya izin vermiyorsa (localStorage kapalı) ölçüm yapılamaz: bant kendiliğinden
     açılmaz, fa.js yüklenmez ve "ölçüm açık" denmez.
   - Tarayıcıda "İzlenmeyi istemiyorum" (Do Not Track) açıksa bant sorulmaz, fa.js hiç yüklenmez.
   - data-cerez-tercih taşıyan her bağlantı ya da düğme bandı yeniden açar ("Çerez tercihleri").
   - Betik etiketinde data-olcum="yok" varsa o sayfada ölçüm yapılmaz; bant yalnız istenince açılır.
   - Kendiliğinden açılan bant bir bölgedir (role="region"), odağı almaz. Ziyaretçi açtığında iletişim
     kutusu olur (role="dialog") ve odak başlığa gider.
   - Bant açıkken sayfanın altına bant yüksekliği kadar boşluk eklenir; altbilgi bağlantıları örtülmez.
   Renkler sayfadan bağımsızdır: bandın açık ve koyu zemin için iki sabit renk çifti vardır. Hangisinin
   kullanılacağına sayfa zemininin açıklığına bakılarak karar verilir. */
(function () {
  "use strict";
  var ANAHTAR = "fh-olcum-onay";
  var SURE = 365 * 24 * 60 * 60 * 1000; // 12 ay
  var SAAT_PAYI = 5 * 60 * 1000; // cihaz saati farkı için pay
  var RENK = {
    acik: { zemin: "#FFFFFF", yazi: "#0F1B2E", soluk: "#2A3448" },
    koyu: { zemin: "#111A2E", yazi: "#E9EEF6", soluk: "#E9EEF6" }
  };
  var etiket = document.currentScript;
  var olcumYok = !!(etiket && etiket.getAttribute("data-olcum") === "yok");
  var bellek = null; // tercih saklanamıyorsa yalnız bu sayfa için tutulur
  var bant = null;
  var acan = null;
  var izleyiciler = [];
  var eskiAltBosluk = null;

  function dnt() {
    var d = navigator.doNotTrack || window.doNotTrack || navigator.msDoNotTrack;
    return d === "1" || d === "yes";
  }
  function depoVar() {
    try {
      var k = ANAHTAR + "-deneme";
      localStorage.setItem(k, "1");
      localStorage.removeItem(k);
      return true;
    } catch (e) { return false; }
  }
  function oku() {
    var v = null;
    try { v = JSON.parse(localStorage.getItem(ANAHTAR) || "null"); } catch (e) { v = bellek; }
    if (!v) v = bellek;
    if (!v || (v.karar !== "kabul" && v.karar !== "ret")) return null;
    var t = Date.parse(v.tarih);
    var simdi = Date.now();
    // Geçersiz, gelecekteki ya da 12 aydan eski tarih: kayıt silinir, yeniden sorulur.
    if (!(t > 0) || t > simdi + SAAT_PAYI || simdi - t > SURE) {
      try { localStorage.removeItem(ANAHTAR); } catch (e) {}
      bellek = null;
      return null;
    }
    return v;
  }
  function yaz(karar) {
    bellek = { karar: karar, tarih: new Date().toISOString() };
    try { localStorage.setItem(ANAHTAR, JSON.stringify(bellek)); return true; } catch (e) { return false; }
  }
  function olcumuYukle() {
    if (olcumYok || dnt()) return;
    if (document.querySelector("script[data-fh-olcum]")) return;
    var s = document.createElement("script");
    s.src = "/fa.js";
    s.defer = true;
    s.setAttribute("data-fh-olcum", "1");
    document.head.appendChild(s);
  }
  function kimligiSil() {
    try { sessionStorage.removeItem("_fa_s"); } catch (e) {}
  }
  function duyur(metin) {
    var d = document.getElementById("fh-onay-duyuru");
    if (!d) {
      d = document.createElement("div");
      d.id = "fh-onay-duyuru";
      d.setAttribute("role", "status");
      d.setAttribute("aria-live", "polite");
      d.style.cssText = "position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap";
      document.body.appendChild(d);
    }
    d.textContent = metin;
  }
  function stil() {
    if (document.getElementById("fh-onay-stil")) return;
    var zemin = "var(--fh-onay-zemin)";
    var yazi = "var(--fh-onay-yazi)";
    var soluk = "var(--fh-onay-soluk)";
    var s = document.createElement("style");
    s.id = "fh-onay-stil";
    s.textContent =
      ".fh-onay{--fh-onay-zemin:" + RENK.acik.zemin + ";--fh-onay-yazi:" + RENK.acik.yazi + ";--fh-onay-soluk:" + RENK.acik.soluk + "}" +
      ".fh-onay.fh-onay-koyu{--fh-onay-zemin:" + RENK.koyu.zemin + ";--fh-onay-yazi:" + RENK.koyu.yazi + ";--fh-onay-soluk:" + RENK.koyu.soluk + "}" +
      ".fh-onay{position:fixed;left:0;right:0;bottom:0;z-index:1000;box-sizing:border-box;max-height:100vh;overflow-y:auto;background:" + zemin + ";color:" + yazi + ";border-top:2px solid " + yazi + ";font-family:'Inter',system-ui,sans-serif;font-size:14px;line-height:1.55;text-align:left}" +
      ".fh-onay *{box-sizing:border-box}" +
      ".fh-onay-ic{max-width:1240px;margin:0 auto;padding:18px 32px;display:flex;flex-wrap:wrap;gap:14px 32px;align-items:center;justify-content:space-between}" +
      ".fh-onay-metin{flex:1 1 420px;min-width:0;max-width:78ch}" +
      ".fh-onay h2{font-family:'Inter Tight','Inter',system-ui,sans-serif;font-size:16px;font-weight:700;letter-spacing:-.01em;line-height:1.3;margin:0 0 4px;color:" + yazi + "}" +
      ".fh-onay h2:focus{outline:none}" +
      ".fh-onay p{margin:0;color:" + soluk + ";font-size:14px;max-width:none}" +
      ".fh-onay p + p{margin-top:6px}" +
      ".fh-onay a{color:" + yazi + ";text-decoration:underline;text-underline-offset:3px}" +
      ".fh-onay-dugmeler{display:flex;flex-wrap:wrap;gap:10px;align-items:center}" +
      ".fh-onay button{min-width:128px;min-height:44px;padding:0 18px;border-radius:6px;border:1px solid " + yazi + ";background:transparent;color:" + yazi + ";font:inherit;font-weight:600;cursor:pointer}" +
      ".fh-onay button:hover{background:" + yazi + ";color:" + zemin + "}" +
      ".fh-onay button:focus-visible,.fh-onay a:focus-visible{outline:2px solid " + yazi + ";outline-offset:2px}" +
      "@media (max-width:640px){.fh-onay-ic{padding:16px}.fh-onay-dugmeler{width:100%}.fh-onay button{flex:1 1 0;min-width:0}}";
    document.head.appendChild(s);
  }
  // Sayfa zemini koyu mu: gövdenin (yoksa kök öğenin) hesaplanmış zemin rengine bakılır.
  function sayfaKoyu() {
    var ogeler = [document.body, document.documentElement];
    for (var i = 0; i < ogeler.length; i++) {
      var es = /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)/.exec(getComputedStyle(ogeler[i]).backgroundColor || "");
      if (!es) continue;
      if (es[4] !== undefined && parseFloat(es[4]) === 0) continue; // saydam: bir üst öğeye bak
      var k = [es[1], es[2], es[3]].map(function (x) { var c = parseFloat(x) / 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); });
      return 0.2126 * k[0] + 0.7152 * k[1] + 0.0722 * k[2] < 0.2;
    }
    return false;
  }
  function temayiUygula() {
    if (bant) bant.classList.toggle("fh-onay-koyu", sayfaKoyu());
  }
  // Sabit bant altbilgiyi örtmesin: gövdeye bant yüksekliği kadar alt boşluk verilir.
  function altBoslukVer() {
    if (!bant) return;
    var govde = document.body;
    if (eskiAltBosluk === null) eskiAltBosluk = { satirIci: govde.style.paddingBottom, taban: 0 };
    govde.style.paddingBottom = eskiAltBosluk.satirIci;
    eskiAltBosluk.taban = parseFloat(getComputedStyle(govde).paddingBottom) || 0;
    govde.style.paddingBottom = (eskiAltBosluk.taban + bant.offsetHeight) + "px";
  }
  function altBosluguKaldir() {
    if (eskiAltBosluk === null) return;
    document.body.style.paddingBottom = eskiAltBosluk.satirIci;
    eskiAltBosluk = null;
  }
  function izle() {
    var guncelle = function () { temayiUygula(); altBoslukVer(); };
    window.addEventListener("resize", guncelle);
    izleyiciler.push(function () { window.removeEventListener("resize", guncelle); });
    if (window.ResizeObserver) {
      var boyut = new ResizeObserver(altBoslukVer);
      boyut.observe(bant);
      izleyiciler.push(function () { boyut.disconnect(); });
    }
    // Yazı tipi ya da sayfa yüklenince bant yüksekliği değişebilir.
    window.addEventListener("load", guncelle);
    izleyiciler.push(function () { window.removeEventListener("load", guncelle); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(guncelle, function () {});
    if (window.MutationObserver) {
      var tema = new MutationObserver(temayiUygula);
      tema.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class", "style"] });
      izleyiciler.push(function () { tema.disconnect(); });
    }
    if (window.matchMedia) {
      var sorgu = matchMedia("(prefers-color-scheme: dark)");
      if (sorgu.addEventListener) {
        sorgu.addEventListener("change", temayiUygula);
        izleyiciler.push(function () { sorgu.removeEventListener("change", temayiUygula); });
      }
    }
  }
  function dugme(metin, islem) {
    var b = document.createElement("button");
    b.type = "button";
    b.textContent = metin;
    b.addEventListener("click", islem);
    return b;
  }
  function rolVer(istekle) {
    // Kendiliğinden açılan bant bir bölgedir; ziyaretçinin açtığı bant iletişim kutusudur.
    if (istekle) {
      bant.setAttribute("role", "dialog");
      bant.setAttribute("aria-modal", "false");
    } else {
      bant.setAttribute("role", "region");
      bant.removeAttribute("aria-modal");
    }
  }
  function kapat(odakGeri) {
    if (!bant) return;
    while (izleyiciler.length) izleyiciler.pop()();
    bant.parentNode.removeChild(bant);
    bant = null;
    altBosluguKaldir();
    if (odakGeri && acan && document.contains(acan)) acan.focus();
    acan = null;
  }
  function karar(k) {
    var saklandi = yaz(k);
    if (k === "kabul" && !saklandi) {
      // Tercih saklanamadı: fa.js onay kaydını bulamaz, ölçüm yapılamaz. "Açık" denmez.
      bellek = { karar: "ret", tarih: new Date().toISOString() };
      kimligiSil();
      kapat(true);
      duyur("Tarayıcınız tercihi saklamaya izin vermiyor; ziyaret ölçümü açılamadı ve yapılmıyor.");
      return;
    }
    if (k === "kabul") olcumuYukle(); else kimligiSil();
    kapat(true);
    duyur(k === "kabul" ? "Tercihiniz kaydedildi: ziyaret ölçümü açık." : (saklandi ? "Tercihiniz kaydedildi: ziyaret ölçümü kapalı." : "Ziyaret ölçümü kapalı."));
  }
  function ac(istekle, kaynak) {
    if (bant) {
      if (istekle) { acan = kaynak || acan; rolVer(true); bant.querySelector("h2").focus(); }
      return;
    }
    stil();
    acan = kaynak || null;
    var mevcut = oku();
    bant = document.createElement("section");
    bant.className = "fh-onay";
    rolVer(istekle);
    bant.setAttribute("aria-labelledby", "fh-onay-baslik");
    bant.setAttribute("aria-describedby", "fh-onay-aciklama");
    var ic = document.createElement("div"); ic.className = "fh-onay-ic";
    var metin = document.createElement("div"); metin.className = "fh-onay-metin";
    var h = document.createElement("h2"); h.id = "fh-onay-baslik"; h.tabIndex = -1; h.textContent = "Ziyaret ölçümü";
    var p = document.createElement("p"); p.id = "fh-onay-aciklama";
    p.appendChild(document.createTextNode("Sitemizi geliştirmek için, onay verirseniz hangi sayfaların görüntülendiğini kendi sunucumuzda ölçüyoruz. Bunun için tarayıcınızda, sekmeyi kapattığınızda silinen rastgele bir kimlik tutulur. Reklam veya üçüncü taraf analitik aracı kullanmıyoruz. Onayınızı istediğiniz zaman sayfa altındaki “Çerez tercihleri” bağlantısından geri alabilirsiniz. "));
    var a = document.createElement("a"); a.href = "/cerez.html"; a.textContent = "Çerez Politikası";
    p.appendChild(a);
    metin.appendChild(h); metin.appendChild(p);
    var durum = document.createElement("p");
    var dugmeler = document.createElement("div"); dugmeler.className = "fh-onay-dugmeler";
    if (dnt()) {
      durum.textContent = "Tarayıcınızda “İzlenmeyi istemiyorum” (Do Not Track) ayarı açık. Bu ayar açıkken ziyaret ölçümü yapılmaz.";
      metin.appendChild(durum);
      dugmeler.appendChild(dugme("Kapat", function () { kapat(true); }));
    } else if (!depoVar()) {
      durum.textContent = "Tarayıcınız tercihi saklamaya izin vermiyor. Bu durumda ziyaret ölçümü yapılmaz.";
      metin.appendChild(durum);
      dugmeler.appendChild(dugme("Kapat", function () { kapat(true); }));
    } else {
      if (mevcut) {
        durum.textContent = "Şu anki tercihiniz: " + (mevcut.karar === "kabul" ? "ölçüm açık." : "ölçüm kapalı.");
        metin.appendChild(durum);
      }
      // İki düğme aynı sınıfta, aynı boyutta ve aynı görünürlükte.
      dugmeler.appendChild(dugme("Kabul et", function () { karar("kabul"); }));
      dugmeler.appendChild(dugme("Reddet", function () { karar("ret"); }));
    }
    ic.appendChild(metin); ic.appendChild(dugmeler); bant.appendChild(ic);
    bant.addEventListener("keydown", function (e) { if (e.key === "Escape") { e.stopPropagation(); kapat(true); } });
    // Sayfanın başına eklenir: klavyeyle gezen ziyaretçi banda ilk sırada ulaşır.
    document.body.insertBefore(bant, document.body.firstChild);
    temayiUygula();
    altBoslukVer();
    izle();
    if (istekle) h.focus();
  }

  document.addEventListener("click", function (e) {
    var hedef = e.target && e.target.closest ? e.target.closest("[data-cerez-tercih]") : null;
    if (!hedef) return;
    e.preventDefault();
    ac(true, hedef);
  });

  function basla() {
    var mevcut = oku();
    if (mevcut && mevcut.karar === "kabul") { olcumuYukle(); return; }
    if (mevcut || olcumYok || dnt()) return; // reddedildi, bu sayfada ölçüm yok ya da DNT açık: sorulmaz
    if (!depoVar()) return; // tercih saklanamıyor: ölçüm yapılamaz, sorulmaz
    ac(false, null);
  }
  if (document.body) basla(); else document.addEventListener("DOMContentLoaded", basla, { once: true });
})();
