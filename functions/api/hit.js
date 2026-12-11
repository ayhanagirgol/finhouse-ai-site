// Cloudflare Pages Function — POST /api/hit
// fa.js'in ziyaret kaydını toplayıcıya aktarır. Toplayıcının adresi depoda yazmaz;
// Pages → Settings → Environment variables altındaki ZIYARET_KAYIT_ADRESI değişkeninden okunur.
// Değişken tanımlı değilse kayıt aktarılmaz ve 204 döner (sayfa etkilenmez).
// Aktarılan: gövde (yol, yönlendiren, başlık, sekme oturumu, ekran genişliği, dil) ve tarayıcı kimliği.
// Ziyaretçinin IP adresi aktarılmaz.
const BOS = () => new Response(null, { status: 204, headers: { "cache-control": "no-store" } });

export async function onRequestPost(context) {
  const { request, env } = context;
  try {
    const hedef = String(env.ZIYARET_KAYIT_ADRESI || "").trim();
    if (!/^https:\/\//.test(hedef)) return BOS();
    const govde = await request.text();
    if (!govde || govde.length > 8000) return BOS();
    const istek = fetch(hedef, {
      method: "POST",
      headers: { "content-type": "text/plain", "user-agent": request.headers.get("user-agent") || "" },
      body: govde,
    }).catch(() => {});
    context.waitUntil(istek);
  } catch {}
  return BOS(); // kayıt isteği hiçbir durumda hata döndürmez
}
