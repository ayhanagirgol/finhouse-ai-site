const form = document.querySelector("#trainingForm");
const fileInput = document.querySelector("#trainingData");
const sampleButton = document.querySelector("#sampleData");
const start = document.querySelector("#startTraining");
const stop = document.querySelector("#stopTraining");
const dataList = document.querySelector("#dataList");
const dataStatus = document.querySelector("#dataStatus");
const progress = document.querySelector("#trainingProgress");
const progressText = document.querySelector("#progressText");
const trainingStatus = document.querySelector("#trainingStatus");
const summary = document.querySelector("#runSummary");
const steps = [...document.querySelectorAll("#trainingTrace li")];
const metrics = document.querySelector("#trainingMetrics");
const metricRows = document.querySelector("#trainingMetricRows");
const complete = document.querySelector("#trainingComplete");
const supported = /\.(pdf|txt|csv|jsonl?|docx)$/i;
const sizeFormat = new Intl.NumberFormat("tr-TR", { style: "unit", unit: "kilobyte", maximumFractionDigits: 1 });
const phases = [
  { step: 0, progress: 12, status: "Örnek veri karnesi hazırlanıyor." },
  { step: 1, progress: 28, status: "Temel model ve ince ayar ayarları hazırlanıyor." },
  { step: 2, progress: 52, status: "Eğitim simülasyonu çalışıyor.", epoch: "1", loss: "1,86" },
  { step: 2, progress: 75, status: "İkinci eğitim adımı örnek metrikleri güncelledi.", epoch: "2", loss: "1,31" },
  { step: 3, progress: 91, status: "Temel modelle karşılaştırma hazırlanıyor." },
  { step: 3, progress: 100, status: "Eğitim simülasyonu tamamlandı." },
];
let data = [];
let timer = null;

function showData(files, message) {
  data = files;
  const rows = files.map(file => {
    const row = document.createElement("li");
    row.textContent = file.size == null ? file.name : `${file.name} · ${sizeFormat.format(file.size / 1000)}`;
    return row;
  });
  dataList.replaceChildren(...rows);
  dataList.hidden = !files.length;
  dataStatus.textContent = message;
  start.disabled = !files.length;
}

fileInput.addEventListener("change", () => {
  const selected = [...fileInput.files];
  const files = selected.filter(file => supported.test(file.name)).map(({ name, size }) => ({ name, size }));
  const skipped = selected.length - files.length;
  showData(files, skipped ? `${skipped} dosya türü desteklenmiyor. ${files.length} dosya seçildi.` : `${files.length} dosya seçildi; hiçbir içerik gönderilmedi.`);
});
sampleButton.addEventListener("click", () => {
  fileInput.value = "";
  showData([{ name: "sentetik-belge-ornekleri.jsonl" }, { name: "sentetik-degerlendirme.csv" }], "İki sentetik örnek seçildi.");
});

function setRunning(running) {
  for (const field of [form.elements.baseModel, form.elements.trainingGoal, fileInput, sampleButton]) field.disabled = running;
  start.disabled = running || !data.length;
  stop.disabled = !running;
}

function showProgress(value) {
  progress.value = value;
  progressText.value = `${value}%`;
}

stop.addEventListener("click", () => {
  clearTimeout(timer);
  timer = null;
  for (const step of steps) if (step.dataset.state === "active") {
    delete step.dataset.state;
    step.removeAttribute("aria-current");
  }
  trainingStatus.textContent = "Simülasyon durduruldu. İsterseniz yeniden başlatabilirsiniz.";
  setRunning(false);
});

form.addEventListener("submit", event => {
  event.preventDefault();
  if (!data.length || timer !== null) return;
  setRunning(true);
  showProgress(0);
  complete.hidden = true;
  metrics.hidden = true;
  metricRows.replaceChildren();
  summary.textContent = `${form.elements.baseModel.value} · ${form.elements.trainingGoal.value} · ${data.length} örnek dosya`;
  let index = 0;

  function advance() {
    const phase = phases[index++];
    showProgress(phase.progress);
    trainingStatus.textContent = phase.status;
    steps.forEach((step, position) => {
      if (position === phase.step && phase.progress < 100) {
        step.dataset.state = "active";
        step.setAttribute("aria-current", "step");
      } else {
        step.dataset.state = position < phase.step || phase.progress === 100 ? "done" : "pending";
        step.removeAttribute("aria-current");
      }
    });
    if (phase.epoch) {
      const row = metricRows.insertRow();
      row.insertCell().textContent = `Tur ${phase.epoch}`;
      row.insertCell().textContent = phase.loss;
      metrics.hidden = false;
    }
    if (index === phases.length) {
      timer = null;
      complete.hidden = false;
      setRunning(false);
    } else {
      timer = setTimeout(advance, 1050);
    }
  }

  advance();
});
