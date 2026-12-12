/* finhouse.ai ziyaret ölçümü.
   Bu dosyayı sayfalar doğrudan yüklemez; yalnız onay.js, ziyaretçi "Kabul et" dedikten sonra yükler.
   Kayıt aynı alan adındaki /api/hit yoluna gider (functions/api/hit.js); toplayıcının adresi bu dosyada yazmaz.
   HTTP çerezi yerleştirmez. Sekme kapanınca silinen rastgele bir oturum kimliği (sessionStorage: _fa_s) kullanır.
   Tarayıcıda "İzlenmeyi istemiyorum" (Do Not Track) açıksa çalışmaz. Ayrıntı: /cerez.html */
(function () {
  try {
    var dnt = navigator.doNotTrack || window.doNotTrack || navigator.msDoNotTrack;
    if (dnt === "1" || dnt === "yes") return;
    // İkinci kilit: onay kaydı yoksa, "kabul" değilse, tarihi gelecekteyse ya da 12 aydan eskiyse hiçbir şey yapma.
    var onay = null;
    try { onay = JSON.parse(localStorage.getItem("fh-olcum-onay") || "null"); } catch (e) { onay = null; }
    var verildi = onay && onay.karar === "kabul" ? Date.parse(onay.tarih) : NaN;
    if (!(verildi > 0) || verildi > Date.now() + 5 * 60 * 1000 || Date.now() - verildi > 365 * 24 * 60 * 60 * 1000) return;
    var COLLECT = "/api/hit";
    var sid = "";
    try {
      sid = sessionStorage.getItem("_fa_s");
      if (!sid) { sid = Date.now().toString(36) + Math.random().toString(36).slice(2, 8); sessionStorage.setItem("_fa_s", sid); }
    } catch (e) { sid = ""; }
    function hit() {
      try {
        var body = JSON.stringify({
          p: location.pathname,
          r: document.referrer || "",
          t: document.title || "",
          s: sid,
          w: (window.screen && screen.width) || null,
          l: navigator.language || ""
        });
        if (navigator.sendBeacon) navigator.sendBeacon(COLLECT, body);
        else {
          var x = new XMLHttpRequest();
          x.open("POST", COLLECT, true);
          x.setRequestHeader("Content-Type", "text/plain");
          x.send(body);
        }
      } catch (e) {}
    }
    if (document.readyState === "complete" || document.readyState === "interactive") hit();
    else document.addEventListener("DOMContentLoaded", function () { hit(); }, { once: true });
  } catch (e) {}
})();
