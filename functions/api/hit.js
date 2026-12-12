// Cloudflare Pages Function — POST /api/hit
// fa.js'in ziyaret kaydını toplayıcıya aktarır. Toplayıcının adresi depoda yazmaz;
// Pages → Settings → Environment variables altındaki ZIYARET_KAYIT_ADRESI değişkeninden okunur.
// Değişken tanımlı değilse kayıt aktarılmaz ve 204 döner (sayfa etkilenmez).
// Aktarılan: gövde (yol, yönlendiren, başlık, sekme oturumu, ekran genişliği, dil) ve tarayıcı bilgisinin
// kısaltılmış hâli: yalnız tarayıcı ailesi ve cihaz türü. Sürüm, işletim sistemi ve cihaz modeli aktarılmaz.
// Bot ve otomatik araç istekleri hiç aktarılmaz. Ziyaretçinin IP adresi aktarılmaz.
const BOS = () => new Response(null, { status: 204, headers: { "cache-control": "no-store" } });

// Toplayıcının bot listesiyle aynı; toplayıcı bu istekleri zaten kaydetmez.
const BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|whatsapp|telegram|headless|lighthouse|pingdom|uptime|curl|wget|python-requests|axios|monitor|preview/i;

// Toplayıcı tarayıcı bilgisinden yalnız aile ve cihaz türü çıkarır. Burada aynı ayrım yapılır ve
// toplayıcının aynı sonucu çıkaracağı en kısa genel dize üretilir (ör. "Chrome/ Mobi").
function kisaTarayici(ua) {
  let aile = "";
  if (/Edg\//i.test(ua)) aile = "Edg/";
  else if (/OPR\/|Opera/i.test(ua)) aile = "OPR/";
  else if (/Chrome\//i.test(ua) && !/Chromium/i.test(ua)) aile = "Chrome/";
  else if (/Firefox\//i.test(ua)) aile = "Firefox/";
  else if (/Safari\//i.test(ua) && !/Chrome/i.test(ua)) aile = "Safari/";
  let cihaz = "";
  if (/iPad|Tablet/i.test(ua)) cihaz = "Tablet";
  else if (/Mobi|Android|iPhone|iPod/i.test(ua)) cihaz = "Mobi";
  return [aile, cihaz].filter(Boolean).join(" ");
}

export async function onRequestPost(context) {
  const { request, env } = context;
  try {
    const hedef = String(env.ZIYARET_KAYIT_ADRESI || "").trim();
    if (!/^https:\/\//.test(hedef)) return BOS();
    const ua = request.headers.get("user-agent") || "";
    if (BOT.test(ua)) return BOS();
    const govde = await request.text();
    if (!govde || govde.length > 8000) return BOS();
    const istek = fetch(hedef, {
      method: "POST",
      headers: { "content-type": "text/plain", "user-agent": kisaTarayici(ua) },
      body: govde,
    }).catch(() => {});
    context.waitUntil(istek);
  } catch {}
  return BOS(); // kayıt isteği hiçbir durumda hata döndürmez
}
