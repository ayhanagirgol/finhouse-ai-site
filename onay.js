/* finhouse.ai ziyaret ölçümü onay bandı.
   - Ölçüm betiği (fa.js) yalnız "Kabul et" sonrasında yüklenir; onaysız oturum kimliği oluşmaz.
   - Tercih, verildiği tarihle localStorage'da tutulur (fh-olcum-onay); 12 ay dolunca yeniden sorulur.
   - Tarayıcıda "İzlenmeyi istemiyorum" (Do Not Track) açıksa bant sorulmaz, fa.js hiç yüklenmez.
   - data-cerez-tercih taşıyan her bağlantı ya da düğme bandı yeniden açar ("Çerez tercihleri").
   - Betik etiketinde data-olcum="yok" varsa o sayfada ölçüm yapılmaz; bant yalnız istenince açılır.
   Renkler sayfanın kendi token'larından gelir (site.css ya da styles.css). */
(function () {
  "use strict";
  var ANAHTAR = "fh-olcum-onay";
  var SURE = 365 * 24 * 60 * 60 * 1000; // 12 ay
  var etiket = document.currentScript;
  var olcumYok = !!(etiket && etiket.getAttribute("data-olcum") === "yok");
  var bellek = null; // localStorage kapalıysa tercih yalnız bu sayfa için tutulur
  var bant = null;
  var acan = null;

  function dnt() {
    var d = navigator.doNotTrack || window.doNotTrack || navigator.msDoNotTrack;
    return d === "1" || d === "yes";
  }
  function oku() {
    var v = null;
    try { v = JSON.parse(localStorage.getItem(ANAHTAR) || "null"); } catch (e) { v = bellek; }
    if (!v) v = bellek;
    if (!v || (v.karar !== "kabul" && v.karar !== "ret")) return null;
    var t = Date.parse(v.tarih);
    if (!(t > 0) || Date.now() - t > SURE) {
      try { localStorage.removeItem(ANAHTAR); } catch (e) {}
      bellek = null;
      return null;
    }
    return v;
  }
  function yaz(karar) {
    bellek = { karar: karar, tarih: new Date().toISOString() };
    try { localStorage.setItem(ANAHTAR, JSON.stringify(bellek)); } catch (e) {}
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
    var zemin = "var(--yuzey, var(--surface, #FFFFFF))";
    var yazi = "var(--murekkep, var(--ink, #0F1B2E))";
    var soluk = "var(--murekkep-2, var(--ink-2, #2A3448))";
    var cizgi = "var(--cizgi-guclu, var(--line-strong, rgba(15,27,46,.15)))";
    var s = document.createElement("style");
    s.id = "fh-onay-stil";
    s.textContent =
      ".fh-onay{position:fixed;left:0;right:0;bottom:0;z-index:1000;background:" + zemin + ";color:" + yazi + ";border-top:2px solid " + yazi + ";font-family:'Inter',system-ui,sans-serif;font-size:14px;line-height:1.55;text-align:left}" +
      ".fh-onay-ic{max-width:1240px;margin:0 auto;padding:18px 32px;display:flex;flex-wrap:wrap;gap:14px 32px;align-items:center;justify-content:space-between}" +
      ".fh-onay-metin{flex:1 1 420px;min-width:0;max-width:78ch}" +
      ".fh-onay h2{font-family:'Inter Tight','Inter',system-ui,sans-serif;font-size:16px;font-weight:700;letter-spacing:-.01em;line-height:1.3;margin:0 0 4px;color:" + yazi + "}" +
      ".fh-onay h2:focus{outline:none}" +
      ".fh-onay p{margin:0;color:" + soluk + ";font-size:14px}" +
      ".fh-onay p + p{margin-top:6px}" +
      ".fh-onay a{color:" + yazi + ";text-decoration:underline;text-underline-offset:3px}" +
      ".fh-onay-dugmeler{display:flex;flex-wrap:wrap;gap:10px;align-items:center}" +
      ".fh-onay button{min-width:128px;min-height:44px;padding:0 18px;border-radius:6px;border:1px solid " + yazi + ";background:transparent;color:" + yazi + ";font:inherit;font-weight:600;cursor:pointer}" +
      ".fh-onay button:hover{background:" + yazi + ";color:" + zemin + "}" +
      ".fh-onay button:focus-visible,.fh-onay a:focus-visible{outline:2px solid " + yazi + ";outline-offset:2px}" +
      "@media (max-width:640px){.fh-onay-ic{padding:16px}.fh-onay-dugmeler{width:100%}.fh-onay button{flex:1 1 0;min-width:0}}";
    document.head.appendChild(s);
  }
  function dugme(metin, islem) {
    var b = document.createElement("button");
    b.type = "button";
    b.textContent = metin;
    b.addEventListener("click", islem);
    return b;
  }
  function kapat(odakGeri) {
    if (!bant) return;
    bant.parentNode.removeChild(bant);
    bant = null;
    if (odakGeri && acan && document.contains(acan)) acan.focus();
    acan = null;
  }
  function karar(k) {
    yaz(k);
    if (k === "kabul") olcumuYukle(); else kimligiSil();
    kapat(true);
    duyur(k === "kabul" ? "Tercihiniz kaydedildi: ziyaret ölçümü açık." : "Tercihiniz kaydedildi: ziyaret ölçümü kapalı.");
  }
  function ac(istekle, kaynak) {
    if (bant) { if (istekle) bant.querySelector("h2").focus(); return; }
    stil();
    acan = kaynak || null;
    var mevcut = oku();
    bant = document.createElement("section");
    bant.className = "fh-onay";
    bant.setAttribute("role", "dialog");
    bant.setAttribute("aria-modal", "false");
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
    ac(false, null);
  }
  if (document.body) basla(); else document.addEventListener("DOMContentLoaded", basla, { once: true });
})();
