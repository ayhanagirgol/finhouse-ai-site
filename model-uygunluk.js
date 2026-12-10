const form = document.getElementById("modelFitForm");
const result = document.getElementById("fitResult");
const continueLink = document.getElementById("fitContinue");

form.addEventListener("submit", event => {
  event.preventDefault();
  const goal = form.elements.fitGoal.value;
  const ready = form.elements.fitExamples.value === "ready" && form.elements.fitMetric.value === "ready";
  const local = form.elements.fitLocal.value === "local";
  const recommendation = goal === "search"
    ? "Önce şirket belgelerinizle kaynaklı aramayı deneyelim. İçerik sık değişiyorsa belgeler güncellenebilir; modeli yeniden eğitmek gerekmez."
    : goal === "behavior" && ready
      ? "İnce ayar pilotu uygun görünüyor. İzinli örneklerle başlayıp temel modelle aynı senaryolarda karşılaştıralım."
      : "Önce keşif yapalım. İş akışınızı, eğitim için uygun örnekleri ve ölçülecek hedefi birlikte belirleyelim.";
  result.textContent = recommendation + (local ? " Pilot için şirket içi altyapıyı esas alalım." : "");

  const need = goal === "search" ? "Kurumsal sohbet ve şirket bilgisi" : "FirmaiLLM model eğitimi";
  const query = new URLSearchParams({ need });
  if (local) query.set("deployment", "Kurum içi");
  continueLink.href = `./demo.html?${query}#demoForm`;
  continueLink.hidden = false;
});

form.addEventListener("change", () => {
  result.textContent = "";
  continueLink.hidden = true;
});
