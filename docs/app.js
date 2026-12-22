"use strict";

const english = typeof document !== "undefined" && document.documentElement.lang === "en";
const locale = english ? "en-US" : "tr-TR";
const translations = {
  "Dişli Atölyesi": "Gear Workshop",
  "Dişli Atölyesi v3.6.1": "Gear Workshop v3.6.1",
  "Planet Sistemi": "Planetary gears",
  "Koyu tema": "Dark mode",
  "GitHub deposu": "GitHub repository",
  "Dişli Çifti": "Gear pair",
  "Ölçüden Tanı": "Identify gear",
  "Projelerim": "My projects",
  "Proje adı": "Project name",
  "Proje ara": "Search projects",
  "Kopyala": "Duplicate",
  "Proje bulunamadı.": "No matching projects.",
  "Henüz kayıt yok.": "No saved projects.",
  "Kopya oluşturuldu.": "Project duplicated.",
  "Bu kayıt .gearjob olarak dışa aktarılamıyor.": "This project cannot be exported as a .gearjob.",
  "Yeni kayıt": "Save new",
  "Bu cihazdaki projeler": "Projects on this device",
  "Aç": "Open",
  "Sil": "Delete",
  "Dosyadan aç (.gearjob)": "Import file (.gearjob)",
  "Geri al": "Undo",
  "Yinele": "Redo",
  "Modülü, diş sayılarını ve basınç açısını girerek düz dişli çiftinin geometrisini hesaplayın.": "Enter module, tooth counts and pressure angle to calculate spur gear geometry.",
  "Ölçüler": "Dimensions",
  "Modül": "Module",
  "Basınç açısı": "Pressure angle",
  "Pinyon diş sayısı": "Pinion teeth",
  "Çark diş sayısı": "Gear teeth",
  "İleri ayarlar": "Advanced settings",
  "x₁ pinyon profil kaydırmasıdır.": "x₁ is the pinion profile shift.",
  "Tahmin · Standart, profil kaydırmasız dış düz dişli.": "Estimate · Standard unshifted external spur gear.",
  "Profil kaydırma ve diş boşluğu": "Profile shift and backlash",
  "Merkez mesafesi sabit kalır. Çarkta ters kaydırma uygulanır. Toplam çevresel boşluk iki dişliye eşit dağıtılır.": "Center distance stays fixed. Opposite shift is applied to the gear. Backlash is split equally.",
  "Pinyon": "Pinion",
  "Pinyon x₁": "Pinion x₁",
  "Boşluk j": "Backlash j",
  "Bozuk kayıt": "Corrupt project",
  "Boşluk": "Backlash",
  "Hesapla": "Calculate",
  "Örnekler": "Examples",
  "Standart": "Standard",
  "Redüktör": "Reducer",
  "Kompakt": "Compact",
  "Önizleme": "Preview",
  "Ölçek temsili": "Schematic",
  "Pinyon ve çarkın kavrama şeması": "Gear mesh diagram",
  "Oran": "Ratio",
  "Merkez": "Center",
  "Çark": "Gear",
  "Bölüm dairesi": "Pitch circle",
  "Sonuçlar": "Results",
  "CSV indir": "Export CSV",
  ".gearjob indir": "Export .gearjob",
  "Dişli oranı": "Gear ratio",
  "Eksenler arası mesafe": "Center distance",
  "Teorik kavrama oranı": "Theoretical contact ratio",
  "Ölçü": "Dimension",
  "Pinyon (mm)": "Pinion (mm)",
  "Çark (mm)": "Gear (mm)",
  "Bölüm çapı": "Pitch diameter",
  "Diş üstü çapı": "Tip diameter",
  "Diş dibi çapı": "Root diameter",
  "Temel daire çapı": "Base diameter",
  "Çevresel adım": "Circular pitch",
  "Diş kalınlığı": "Tooth thickness",
  "Dış düz dişli çifti · x₂ = −x₁. Şema temsilidir. Diş kalınlığı bölüm dairesinde ölçülür. Diş kökü, kesici radyüsü içermeyen referans geometridir.": "External spur gears · x₂ = −x₁. Schematic only. Thickness is measured at the pitch circle. Root geometry excludes cutter radius.",
  "Dış çapı ve diş sayısını girerek olası modülleri karşılaştırın. Hesap standart, profil kaydırmasız dış düz dişli içindir.": "Compare candidate modules using outside diameter and tooth count for a standard external spur gear without profile shift.",
  "Dişli ölçüleri": "Gear dimensions",
  "Dış çap": "Outside diameter",
  "Ölçüm toleransı": "Measurement tolerance",
  "Diş sayısı": "Tooth count",
  "Modülleri bul": "Find modules",
  "Modül adayları": "Candidate modules",
  "Çap farkı": "Diameter deviation",
  "Tolerans": "Tolerance",
  "Dişli Atölyesi ana sayfa": "Gear Workshop home",
  "Atölye araçları": "Workshop tools",
  "Şema ölçeği": "Diagram scale",
  "Uzaklaştır": "Zoom out",
  "Yakınlaştır": "Zoom in",
  "Ölçeği sıfırla": "Reset zoom",
  "Şema göstergeleri": "Diagram legend",
  "Örn. Redüktör": "e.g. Reducer",
  "Koyu": "Dark",
  "Açık": "Light",
  "Uygun": "Within",
  "Dışında": "Outside",
  "Taslak bu cihazda": "Draft saved locally",
  "Taslak kaydediliyor…": "Saving draft…",
  "Taslağı .gearjob olarak indir": "Download draft as .gearjob",
  "Taslak başka bir sekmede değişti. Bu sekmedeki girişler kaydedilemedi.": "Another tab changed the draft. Your edits in this tab were not saved.",
  "Güvenli kayıt desteği yok. Otomatik kayıt kapalı.": "Safe storage is unavailable. Autosave is off.",
  "Bu sekmeyi kapatmadan önce girişlerinizi yedekleyin.": "Back up your entries before closing this tab.",
  "Taslak geri yüklendi": "Draft restored",
  "Yerel taslak okunamadı.": "Could not read the local draft.",
  "Kitaplık okunamadı. Yerel depolamayı kontrol edin.": "Cannot read library. Check local storage.",
  "Taslak kaydedilemedi. Dosya olarak yedekleyin.": "Cannot save draft. Export a backup file.",
  "Proje seçin.": "Select a project.",
  "Kitaplık değişti. Projeyi yeniden seçin.": "Library changed. Select the project again.",
  "Bozuk veya tanınmayan kayıt var. Kitaplık salt okunur.": "Damaged or unknown record. Library is read-only.",
  "Özdeş kayıtlar var. Kitaplık salt okunur.": "Identical records. Library is read-only.",
  "Bu tarayıcı güvenli yazmayı desteklemiyor. Kitaplık salt okunur.": "Safe writes are unavailable in this browser. Library is read-only.",
  "Proje adı girin.": "Enter a project name.",
  "Önce geçerli bir hesaplama yapın.": "Complete a valid calculation first.",
  "Bu ad kullanılıyor. Farklı bir ad seçin.": "Name already taken. Choose another.",
  "Proje bu cihazda kaydedildi.": "Project saved locally.",
  "Kaydedilemedi. Depolamayı kontrol edin.": "Save failed. Check storage.",
  "Proje okunamadı.": "Could not read project.",
  "Proje silindi.": "Project deleted.",
  "Silinemedi.": "Delete failed.",
  "Dosya 64 KB sınırını aşıyor.": "File exceeds 64 KB.",
  "Dosya okunamadı.": "Could not read file.",
  "Dosya açıldı. Geri alabilirsiniz.": "File opened. Undo available.",
  "Geçersiz .gearjob dosyası.": "Invalid .gearjob file.",
  "Kayıt sürümü veya ölçüler geçersiz.": "Invalid file version or dimensions.",
  "Bu proje türünü Windows uygulamasında açın.": "Open this project type in the Windows app.",
  "Özel ölçüm modülünü Windows uygulamasında açın.": "Open this custom module in the Windows app.",
  "Çevrimdışı çalışma etkinleştirilemedi.": "Offline mode unavailable.",
  "Dış çap için 0’dan büyük ve en fazla 1000000 mm olan bir ölçü girin.": "Outside diameter must be positive and at most 1000000 mm.",
  "Diş sayısı için sadece rakam kullanın (3–2000).": "Enter a whole tooth count (3–2000).",
  "Ölçüm toleransı 0 ile 1000000 mm arasında olmalıdır.": "Tolerance must be between 0 and 1000000 mm.",
  "Basınç açısı 0° ile 45° arasında olmalıdır.": "Pressure angle must be between 0° and 45°.",
  "Seçili modül ölçüm toleransının dışında.": "Selected module is outside tolerance.",
  "Modül 0,000001 ile 10000 mm arasında olmalıdır.": "Module must be between 0.000001 and 10000 mm.",
  "Pinyon diş sayısı için sadece rakam kullanın (3–10000).": "Enter whole pinion teeth (3–10000).",
  "Çark diş sayısı için sadece rakam kullanın (3–10000).": "Enter whole gear teeth (3–10000).",
  "Basınç açısı 0° ile 90° arasında olmalıdır.": "Pressure angle must be between 0° and 90°.",
  "Pinyon kaydırma katsayısı −0,5 ile 0,5 arasında olmalıdır.": "Pinion shift must be between −0.5 and 0.5.",
  "Boşluk sıfır veya pozitif ve dairesel adımdan küçük olmalıdır.": "Backlash must be nonnegative and less than circular pitch.",
  "Profil oluşmuyor. Kaydırmayı veya boşluğu azaltın, diş sayısını ve açıyı kontrol edin.": "Invalid profile. Reduce shift or backlash and check teeth and angle.",
  "Windows kaydı için diş sayısı en fazla 2000, basınç açısı 45°’den küçük olmalıdır.": "Windows files support up to 2000 teeth and angles below 45°.",
  "Bu diş sayısı ve açıda diş yanakları çakışıyor. Windows kaydı için diş sayısını veya basınç açısını değiştirin.": "Flanks overlap. Change tooth count or pressure angle to export."
};
function tr(text) {
  return english && Object.prototype.hasOwnProperty.call(translations, text) ? translations[text] : text;
}

function setupLanguage(doc) {
  const button = doc.getElementById("language");
  if (english) {
    doc.title = tr(doc.title);
    const nodes = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
    while (nodes.nextNode()) {
      const node = nodes.currentNode;
      if (node.parentElement.tagName === "SCRIPT") continue;
      const key = node.data.trim();
      if (key && tr(key) !== key) node.data = node.data.replace(key, tr(key));
    }
    for (const el of doc.querySelectorAll("[aria-label], [placeholder], [title]")) {
      for (const name of ["aria-label", "placeholder", "title"]) {
        if (el.hasAttribute(name)) el.setAttribute(name, tr(el.getAttribute(name)));
      }
    }
    button.lang = "tr";
    button.textContent = "TR";
    button.setAttribute("aria-label", "Türkçe");
  }
  button.addEventListener("click", () => {
    try {
      localStorage.setItem("gear-language", english ? "tr" : "en");
      location.reload();
    } catch {
      doc.getElementById("project-status").textContent = "Dil / Language: enable local storage.";
    }
  });
}

const presets = {
  standard: [2, 20, 40, 20],
  reduction: [2.5, 20, 60, 20],
  compact: [1.5, 18, 24, 25],
};

const fields = [
  ["module", "Modül (m)", "mm"],
  ["teeth1", "Dişli 1 diş sayısı (z1)", ""],
  ["teeth2", "Dişli 2 diş sayısı (z2)", ""],
  ["angle", "Basınç açısı (α)", "°"],
  ["ratio", "Dişli oranı (z2/z1)", ""],
  ["center", "Eksenler arası mesafe (a)", "mm"],
  ["pitch", "Dairesel adım (p)", "mm"],
  ["toothThickness", "Diş kalınlığı (s)", "mm"],
  ["contactRatio", "Teorik kavrama oranı (εα)", ""],
  ["d1", "Dişli 1 bölüm dairesi çapı (d1)", "mm"],
  ["d2", "Dişli 2 bölüm dairesi çapı (d2)", "mm"],
  ["da1", "Dişli 1 diş üstü çapı (da1)", "mm"],
  ["da2", "Dişli 2 diş üstü çapı (da2)", "mm"],
  ["df1", "Dişli 1 diş dibi çapı (df1)", "mm"],
  ["df2", "Dişli 2 diş dibi çapı (df2)", "mm"],
  ["db1", "Dişli 1 temel daire çapı (db1)", "mm"],
  ["db2", "Dişli 2 temel daire çapı (db2)", "mm"],
];

const displayNumber = new Intl.NumberFormat(locale, { maximumFractionDigits: 3 });
const workshopNumber = new Intl.NumberFormat(locale, { maximumFractionDigits: 6 });
const smallNumber = new Intl.NumberFormat(locale, { maximumSignificantDigits: 4 });
const scientificNumber = new Intl.NumberFormat(locale, { notation: "scientific", maximumSignificantDigits: 5 });
const maxDrawnTeeth = 240;
const profileWarning = tr("Bu diş sayısı ve açıda diş yanakları çakışıyor. Windows kaydı için diş sayısını veya basınç açısını değiştirin.");

function formatResult(key, value) {
  if (value !== 0 && Math.abs(value) < 1e-9) return scientificNumber.format(value);
  if (value !== 0 && Math.abs(value) < 0.01) return smallNumber.format(value);
  return (key === "ratio" ? workshopNumber : displayNumber).format(value);
}

function formatMeasurement(value) {
  if (value !== 0 && Math.abs(value) < 0.0001) return formatResult("measurement", value);
  return workshopNumber.format(value);
}
// Keep the preferred and secondary list aligned with Windows WorkshopEngine.
const metricModules = [
  0.1, 0.12, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.55, 0.6, 0.65, 0.7,
  0.75, 0.8, 0.9, 1, 1.125, 1.25, 1.375, 1.5, 1.75, 2, 2.25, 2.5, 2.75, 3, 3.5,
  4, 4.5, 5, 5.5, 6, 7, 8, 9, 10, 11, 12, 14, 16, 18, 20, 22, 25, 28, 32, 36, 40, 45, 50,
];
const csvNumber = new Intl.NumberFormat(locale, {
  useGrouping: false,
  maximumSignificantDigits: 12,
});

function parseDecimal(value) {
  const normalized = value.trim();
  if (!/^(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(normalized)) return NaN;
  const number = Number(normalized.replace(",", "."));
  return !Number.isFinite(number) || (number === 0 && /[1-9]/.test(normalized)) ? NaN : number;
}

// A decimal or thousands separator in a tooth count is ambiguous (10.000 → 10).
function parseTeeth(value, maximum) {
  const digits = value.trim();
  const teeth = Number(digits);
  return /^[0-9]+$/.test(digits) && teeth >= 3 && teeth <= maximum ? teeth : NaN;
}

function measureGear(teeth, diameter, tolerance) {
  // Subtract in integer units when the input round-trips exactly. Even the
  // largest permitted diameter (10^6 mm) stays below 2^53 at this scale.
  const scaled = Math.round(diameter * 1e9);
  return metricModules.map((module) => {
    const microns = Math.round(module * 1000) * (teeth + 2);
    const expectedDiameter = microns / 1000;
    const error = scaled / 1e9 === diameter
      ? (microns * 1e6 - scaled) / 1e9 : expectedDiameter - diameter;
    return {
      module, expectedDiameter, error,
      withinTolerance: Math.abs(error) <= tolerance,
    };
  }).sort((a, b) => Math.abs(a.error) - Math.abs(b.error)).slice(0, 8);
}

// Shared with Windows. This is an angular roundoff guard in radians, not
// manufacturing backlash. Reject numerically indistinguishable flank edges.
function hasFlankClearance(teeth, halfStart, halfTip) {
  const angularGuard = 1e-12;
  return Math.PI / teeth - halfStart > angularGuard && halfTip > angularGuard;
}

// Unit module is sufficient because only radius ratios affect flank angles.
function involuteAt(ratio) {
  const t = Math.sqrt(Math.max(0, (ratio - 1) * (ratio + 1)));
  return t - Math.atan(t);
}

function spurMember(module, teeth, angle, shift, backlash) {
  const radians = angle * Math.PI / 180;
  const diameter = module * teeth;
  const baseCircle = diameter * Math.cos(radians);
  const tip = diameter + (2 + 2 * shift) * module;
  const root = diameter - (2.5 - 2 * shift) * module;
  const thickness = module * (Math.PI / 2 + 2 * shift * Math.tan(radians)) - backlash / 2;
  return { diameter, baseCircle, tip, root, thickness };
}

function hasSpurProfile(module, teeth, angle, shift, backlash) {
  const member = spurMember(module, teeth, angle, shift, backlash);
  const halfBase = member.thickness / member.diameter + involuteAt(member.diameter / member.baseCircle);
  const halfStart = halfBase - involuteAt(member.root / member.baseCircle);
  const halfTip = halfBase - involuteAt(member.tip / member.baseCircle);
  return member.root > 0 && member.thickness > 0 && hasFlankClearance(teeth, halfStart, halfTip);
}

function validAdjustment(module, shift, backlash) {
  return shift >= -0.5 && shift <= 0.5 && backlash >= 0 && backlash < Math.PI * module;
}

function createGearJob({ module, teeth1, teeth2, angle, diameter, tolerance, shift = 0, backlash = 0 }) {
  if (![shift, backlash].every(Number.isFinite) || !validAdjustment(module, shift, backlash)) return null;
  const validTeeth = (teeth) => Number.isInteger(teeth) && teeth >= 3 && teeth <= 2000;
  if (!(Number.isFinite(module) && module >= 0.000001 && module <= 10000 && validTeeth(teeth1) &&
        Number.isFinite(angle) && angle > 0 && angle < 45 && hasSpurProfile(module, teeth1, angle, shift, backlash))) {
    return null;
  }
  const job = { Version: 1, Kind: "ExternalSpur", Module: module, Teeth1: teeth1, PressureAngle: angle };
  if (teeth2 !== undefined) {
    if (!validTeeth(teeth2) || !hasSpurProfile(module, teeth2, angle, -shift, backlash)) return null;
    if (shift || backlash) Object.assign(job, { Version: 2, ProfileShift: shift, Backlash: backlash });
    job.Teeth2 = teeth2;
  } else {
    if (shift || backlash) return null;
    if (!(Number.isFinite(diameter) && diameter / (teeth1 + 2) > 0 && diameter <= 1000000 &&
          Number.isFinite(tolerance) && tolerance >= 0 && tolerance <= 1000000)) {
      return null;
    }
    job.MeasuredDiameter = diameter;
    job.MeasurementTolerance = tolerance;
  }
  return JSON.stringify(job, null, 2) + "\n";
}

function downloadFile(document, contents, type, name) {
  const url = URL.createObjectURL(new Blob([contents], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function saveGearJob(document, contents) {
  if (!contents) return;
  if (window.AndroidGearFiles && typeof window.AndroidGearFiles.saveGearJob === "function") {
    window.AndroidGearFiles.saveGearJob(contents);
  } else {
    downloadFile(document, contents, "application/octet-stream", "disli-atolyesi.gearjob");
  }
}

function setupNavigation(document) {
  if(window.AndroidGearFiles || window.chrome?.webview)document.documentElement.dataset.start="planet";
  if(window.chrome?.webview)document.body.classList.add("desktop-host");
  const links = document.querySelectorAll(".tool-nav a");
  const pages = document.querySelectorAll(".tool-page");
  const updatePage = () => {
    const hash = window.location.hash.slice(1) || document.documentElement.dataset.start;
    const id = ["measure","planet","single","workshop","rpm"].includes(hash) ? hash : "pair";
    document.body.classList.toggle("planet-mode", id === "planet");
    const group=document.querySelector(".mechanisms");
    if(group){
      group.open=false;
      group.classList.toggle("active",!["measure","workshop","rpm"].includes(id));
      group.querySelector("summary").textContent=english?"Mechanisms":"Mekanizmalar";
      group.onclick=e=>{if(e.target.closest("a"))group.open=false};
    }
    for (const page of pages) page.hidden = page.id !== id;
    for (const link of links) {
      if (link.hash === "#" + id) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
  };
  updatePage();
  window.addEventListener("hashchange", updatePage);
}

function measurementErrors(diameter, teeth, tolerance, angle) {
  return [
    diameter > 0 && diameter <= 1000000 && diameter / (teeth + 2) !== 0
      ? "" : tr("Dış çap için 0’dan büyük ve en fazla 1000000 mm olan bir ölçü girin."),
    Number.isInteger(teeth) ? "" : tr("Diş sayısı için sadece rakam kullanın (3–2000)."),
    tolerance >= 0 && tolerance <= 1000000 ? "" : tr("Ölçüm toleransı 0 ile 1000000 mm arasında olmalıdır."),
    angle > 0 && angle < 45 ? "" : tr("Basınç açısı 0° ile 45° arasında olmalıdır."),
  ];
}

function setupMeasurement(document) {
  const form = document.querySelector("#measure-form");
  const inputs = ["measured-diameter", "measured-teeth", "measurement-tolerance", "measured-angle"]
    .map((id) => document.getElementById(id));
  const error = document.querySelector("#measure-error");
  const summary = document.querySelector("#measure-summary");
  const table = document.querySelector("#module-options");
  const rows = document.querySelector("#module-candidates");
  const save = document.querySelector("#download-measure-job");
  const status = document.querySelector("#measure-job-status");
  let job = null;

  function clear() {
    job = null;
    save.disabled = true;
    table.hidden = true;
    rows.textContent = "";
    summary.textContent = status.textContent = error.textContent = "";
    for (const input of inputs) input.removeAttribute("aria-invalid");
  }

  function measure() {
    clear();
    const [diameter, teeth, tolerance, angle] = inputs.map((input, index) =>
      index === 1 ? parseTeeth(input.value, 2000) : parseDecimal(input.value));
    const messages = measurementErrors(diameter, teeth, tolerance, angle);
    const invalid = messages.findIndex(Boolean);
    if (invalid !== -1) {
      error.textContent = messages[invalid];
      inputs[invalid].setAttribute("aria-invalid", "true");
      inputs[invalid].focus();
      return;
    }
    const candidates = measureGear(teeth, diameter, tolerance);
    summary.textContent = `${english ? "Measured module" : "Ölçüden hesaplanan modül"} ${formatMeasurement(diameter / (teeth + 2))} mm.`;
    if (!candidates.some((candidate) => candidate.withinTolerance)) {
      summary.textContent += english ? " All candidates are outside tolerance." : " Listelenen adayların tamamı tolerans dışında.";
    }
    function select(candidate) {
      job = createGearJob({ module: candidate.module, teeth1: teeth, angle, diameter, tolerance });
      save.disabled = !job;
      status.textContent = !job ? profileWarning :
        candidate.withinTolerance ? "" : tr("Seçili modül ölçüm toleransının dışında.");
    }
    for (const [index, candidate] of candidates.entries()) {
      const row = rows.insertRow();
      const choice = document.createElement("label");
      choice.className = "module-choice";
      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = "selected-module";
      radio.checked = index === 0;
      radio.addEventListener("change", () => select(candidate));
      choice.append(radio, workshopNumber.format(candidate.module) + " mm");
      row.insertCell().append(choice);
      row.insertCell().textContent = formatMeasurement(candidate.expectedDiameter) + " mm";
      row.insertCell().textContent = formatMeasurement(candidate.error) + " mm";
      row.insertCell().textContent = candidate.withinTolerance ? tr("Uygun") : tr("Dışında");
    }
    table.hidden = false;
    select(candidates[0]);
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    measure();
  });
  form.addEventListener("input", clear);
  save.addEventListener("click", () => saveGearJob(document, job));
  measure();
}

// Shared scalar expressions. Run node shared/generate.js after changing them.
function spurLayout(module, teeth1, teeth2) {
  if (!(module >= 0.000001 && module <= 10000 && teeth1 >= 3 && teeth1 <= 10000 && teeth2 >= 3 && teeth2 <= 10000 && teeth1 % 1 === 0 && teeth2 % 1 === 0)) throw new RangeError("Invalid spur pair");
  const d1 = module * teeth1;
  const d2 = module * teeth2;
  const center = (d1 + d2) / 2;
  const ratio = teeth2 / teeth1;
  return { d1, d2, center, ratio };
}

function contactSegment(height, diameter, sine) {
  // Rationalized tangent difference avoids cancellation for short contact paths.
  const tangent = diameter / 2 * sine;
  const increase = height * (diameter + height);
  return increase / (Math.sqrt(tangent * tangent + increase) + tangent);
}

function spurGeometry(module, teeth1, teeth2, angle, shift, backlash) {
  if (!(angle > 0 && angle < 90)) throw new RangeError("Invalid pressure angle");
  if (!validAdjustment(module, shift, backlash)) throw new RangeError("Invalid shift or backlash");
  const { d1, d2, center, ratio } = spurLayout(module, teeth1, teeth2);
  const radians = angle * Math.PI / 180;
  const cosine = Math.cos(radians);
  const sine = Math.sin(radians);
  const first = spurMember(module, teeth1, angle, shift, backlash);
  const second = spurMember(module, teeth2, angle, -shift, backlash);
  const da1 = first.tip;
  const da2 = second.tip;
  const df1 = first.root;
  const df2 = second.root;
  const db1 = first.baseCircle;
  const db2 = second.baseCircle;
  const pitch = Math.PI * module;
  const toothThickness = first.thickness;
  const toothThickness2 = second.thickness;
  const contactPath = contactSegment(module * (1 + shift), d1, sine) + contactSegment(module * (1 - shift), d2, sine);
  const contactRatio = contactPath / (pitch * cosine);
  const sineSquared = sine * sine;
  return { d1, d2, da1, da2, df1, df2, db1, db2, center, pitch, ratio, toothThickness, toothThickness2, contactRatio, sineSquared };
}

function calculateGearPair(module, teeth1, teeth2, angle, shift = 0, backlash = 0) {
  if (![module, teeth1, teeth2, angle, shift, backlash].every(Number.isFinite)) throw new RangeError("Invalid spur input");
  const geometry = spurGeometry(module, teeth1, teeth2, angle, shift, backlash);
  const sineSquared = geometry.sineSquared;
  delete geometry.sineSquared;
  const undercutGears = [1, 2].filter(index =>
    (index === 1 ? teeth1 : teeth2) * sineSquared < 2 * (1 - (index === 1 ? shift : -shift)) - 8 * Number.EPSILON);

  return Object.assign({ module, teeth1, teeth2, angle, undercutGears }, geometry,
    shift || backlash ? { shift, backlash } : {});
}

function undercutAdvisory(result) {
  if (!result.undercutGears.length) {
    return "";
  }
  const gears = result.undercutGears.map((index) => `Dişli ${index}`).join(" ve ");
  if (english) return "Undercut risk on gear " + result.undercutGears.join(" and ") + ". Actual contact ratio may differ.";
  return `${gears} için diş dibi oyulması riski var. Gerçek kavrama oranı teorik değerden farklı olabilir.`;
}

const csvLabels = {
  module: "Module (m)", teeth1: "Pinion teeth (z1)", teeth2: "Gear teeth (z2)",
  angle: "Pressure angle (α)", ratio: "Gear ratio (z2/z1)", center: "Center distance (a)",
  pitch: "Circular pitch (p)", toothThickness: "Tooth thickness (s)",
  contactRatio: "Theoretical contact ratio (εα)",
  d1: "Pinion pitch diameter (d1)", d2: "Gear pitch diameter (d2)",
  da1: "Pinion tip diameter (da1)", da2: "Gear tip diameter (da2)",
  df1: "Pinion root diameter (df1)", df2: "Gear root diameter (df2)",
  db1: "Pinion base diameter (db1)", db2: "Gear base diameter (db2)"
};

function createCsv(results) {
  const warning = english ? "Geometry warning" : "Geometri uyarısı";
  const lines = fields.map(([key, label, unit]) =>
    [english ? csvLabels[key] : label, csvNumber.format(results[key]), unit].join(";"));
  const advisory = undercutAdvisory(results);
  const { module, teeth1, teeth2, angle, shift = 0, backlash = 0 } = results;
  if (shift || backlash) {
    lines.push((english ? "Pinion profile shift;" : "Pinyon profil kaydırma katsayısı;") + csvNumber.format(shift) + ";",
      (english ? "Gear profile shift;" : "Çark profil kaydırma katsayısı;") + csvNumber.format(-shift) + ";",
      (english ? "Total circular backlash;" : "Toplam çevresel boşluk;") + csvNumber.format(backlash) + ";mm",
      (english ? "Gear tooth thickness;" : "Çark diş kalınlığı;") + csvNumber.format(results.toothThickness2) + ";mm");
  }
  if (!hasSpurProfile(module, teeth1, angle, shift, backlash) || !hasSpurProfile(module, teeth2, angle, -shift, backlash)) {
    lines.push(english ? "Geometry warning;Flanks overlap. Dimensions are theoretical. Change tooth count or pressure angle.;" : "Geometri uyarısı;Diş yanakları çakışıyor. Ölçüler teoriktir. Diş sayısını veya basınç açısını değiştirin.;");
  }
  if (advisory) {
    lines.push(`${warning};${advisory};`);
  }
  return "\uFEFF" + [english ? "Dimension;Value;Unit" : "Ölçü;Değer;Birim", ...lines].join("\r\n") + "\r\n";
}

// Sample a single involute flank and mirror it for each tooth. The section
// under the base circle is schematic, not a manufactured root fillet.
function flankSamples(teeth, root, tip, base, pitch, thickness) {
  const halfBase = thickness / (2 * pitch) + involuteAt(pitch / base);
  const half = r => halfBase - involuteAt(r / base);
  if (!hasFlankClearance(teeth, half(root), half(tip))) return null;
  const start = Math.max(root, base);
  const samples = [[half(root), root]];
  for (let i = 0; i <= 10; ++i) {
    const radius = start + (tip - start) * (i / 10) ** 2;
    samples.push([half(radius), radius]);
  }
  return samples;
}

function gearOutline(teeth, rootRadius, tipRadius, phase, samples) {
  const step = 2 * Math.PI / teeth;
  const stepProfile = samples && samples.map(([a, r]) => [a / step, r]);
  const toothProfile = samples ? [
    [-0.5, rootRadius], ...stepProfile.map(([a, r]) => [-a, r]),
    [0, tipRadius], ...stepProfile.reverse(),
  ] : [
    [-0.5, rootRadius],
    [-0.32, rootRadius],
    [-0.20, tipRadius],
    [0.20, tipRadius],
    [0.32, rootRadius],
  ];
  const points = [];
  for (let tooth = 0; tooth < teeth; tooth += 1) {
    for (const [offset, radius] of toothProfile) {
      const angle = phase + (tooth + offset) * step;
      points.push(`${(radius * Math.cos(angle)).toFixed(3)} ${(radius * Math.sin(angle)).toFixed(3)}`);
    }
  }
  return `M${points.join("L")}Z`;
}

function renderDiagram(svg, graphics, result) {
  const maxTipRadius = Math.max(result.da1, result.da2) / 2;
  const scale = Math.min(126 / maxTipRadius, 530 / (result.center + (result.da1 + result.da2) / 2));
  const width = 600;
  const height = 320;
  const y = height / 2;
  const centerDistance = result.center * scale;
  const span = centerDistance + (result.da1 + result.da2) * scale / 2;
  const x1 = (width - span) / 2 + result.da1 * scale / 2;
  const x2 = x1 + centerDistance;
  const pitchPoint = x1 + result.d1 * scale / 2;

  function gear(index, x, teeth, tip, root, pitch, baseCircle, phase) {
    const radius = pitch * scale / 2;
    const hub = radius * 0.16;
    const outline = teeth <= maxDrawnTeeth
      ? `<path class="gear-body gear-${index}" d="${gearOutline(teeth, root * scale / 2, tip * scale / 2, phase,
        flankSamples(teeth, root * scale / 2, tip * scale / 2, baseCircle * scale / 2,
          radius, (index === 1 ? result.toothThickness : result.toothThickness2) * scale))}"/>`
      : `<circle class="gear-body gear-${index}" r="${tip * scale / 2}"/>`;
    return `<g transform="translate(${x} ${y})">
      <g class="spin-wheel">${outline}</g>
      <circle class="base-circle" r="${baseCircle * scale / 2}"/>
      <circle class="pitch-circle" r="${radius}"/>
      <circle class="gear-hub" r="${hub}"/>
      <path class="axis-mark" d="M-4 0H4M0 -4V4"/>
    </g>`;
  }

  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  graphics.innerHTML = `
    ${gear(1, x1, result.teeth1, result.da1, result.df1, result.d1, result.db1, 0)}
    ${gear(2, x2, result.teeth2, result.da2, result.df2, result.d2, result.db2, Math.PI + Math.PI / result.teeth2)}
    <path class="centerline" d="M20 ${y}H580"/>
    <circle class="axis-mark" cx="${pitchPoint}" cy="${y}" r="3"/>
    <text class="diagram-label" x="150" y="21" text-anchor="middle">${tr("Pinyon")} · ${result.teeth1} ${english ? "teeth" : "diş"}</text>
    <text class="diagram-label" x="450" y="21" text-anchor="middle">${tr("Çark")} · ${result.teeth2} ${english ? "teeth" : "diş"}</text>
    <text class="diagram-label" x="${width / 2}" y="310" text-anchor="middle">a = ${displayNumber.format(result.center)} mm</text>`;
  spinPair(svg,x1,x2,y,result.teeth1/result.teeth2);
}

function diagramNote(teeth1, teeth2) {
  const simplified = [teeth1 > maxDrawnTeeth && "Pinyon", teeth2 > maxDrawnTeeth && "Çark"].filter(Boolean);
  if (english && simplified.length) return "Only diameters are shown above " + maxDrawnTeeth + " teeth.";
  return simplified.length ? `${simplified.join(" ve ")} için yalnızca çaplar gösteriliyor. ${maxDrawnTeeth} dişin üzerinde şema sadeleştirilir.` : "";
}

function pairErrors(module, teeth1, teeth2, angle, shift, backlash) {
  const messages = [
    Number.isFinite(module) && module >= 0.000001 && module <= 10000
      ? "" : tr("Modül 0,000001 ile 10000 mm arasında olmalıdır."),
    Number.isInteger(teeth1) ? "" : tr("Pinyon diş sayısı için sadece rakam kullanın (3–10000)."),
    Number.isInteger(teeth2) ? "" : tr("Çark diş sayısı için sadece rakam kullanın (3–10000)."),
    angle > 0 && angle < 90
      ? "" : tr("Basınç açısı 0° ile 90° arasında olmalıdır."),
    Math.abs(shift) <= 0.5 ? "" : tr("Pinyon kaydırma katsayısı −0,5 ile 0,5 arasında olmalıdır."),
    backlash >= 0 && backlash < Math.PI * module ? "" : tr("Boşluk sıfır veya pozitif ve dairesel adımdan küçük olmalıdır."),
  ];
  if (!messages.some(Boolean) && (shift || backlash) &&
      (!hasSpurProfile(module, teeth1, angle, shift, backlash) || !hasSpurProfile(module, teeth2, angle, -shift, backlash))) {
    messages[4] = tr("Profil oluşmuyor. Kaydırmayı veya boşluğu azaltın, diş sayısını ve açıyı kontrol edin.");
  }
  return messages;
}

// UI guards use the same domains as the calculators. Never feed half-written
// decimals or an out-of-range pasted value to the draft/history listeners.
const inputBounds={
  module:[.000001,10000], "pressure-angle":[0,90,false,true,true],
  "teeth-1":[3,10000,true], "teeth-2":[3,10000,true],shift:[-.5,.5],
  backlash:[0,Infinity,false,false,true], "measured-teeth":[3,2000,true],
  "measured-diameter":[0,1000000,false,true],"measurement-tolerance":[0,1000000],
  "measured-angle":[0,45,false,true,true],
  "pg-0":[.01,100], "pg-1":[3,240,true],"pg-2":[3,240,true],"pg-3":[3,240,true],"pg-4":[2,12,true],
  "pg-target":[0,8000,false,true],"pg-wall":[0,1000,false,true],"pg-clearance":[0,1000],
  "pg-shaft":[0,1000],"pg-pin":[0,1000],"pg-output":[0,1000]
};
function allowedNumber(raw,bounds){
  const [low,high,integer,openLow,openHigh]=bounds;
  const text=String(raw).trim();
  if(integer && !/^\d+$/.test(text))return false;
  const value=low<0?parseShift(text):parseDecimal(text);
  return Number.isFinite(value) && (openLow?value>low:value>=low) && (openHigh?value<high:value<=high);
}
function installBounds(doc){
  const last=new WeakMap();
  function domain(el){
    if(!el || el.tagName!=="INPUT")return null;
    if(el.id==="backlash")return [0,Math.PI*parseDecimal(doc.getElementById("module").value),false,false,true];
    if(Object.prototype.hasOwnProperty.call(inputBounds,el.id))return inputBounds[el.id];
    const d=el.dataset;
    if(d.min===undefined && d.max===undefined)return null;
    return [Number(d.min??-Infinity),Number(d.max??Infinity),d.integer!==undefined,d.exclusiveMin!==undefined,d.exclusiveMax!==undefined];
  }
  function valid(el,text,bounds){
    if(el.dataset.optional!==undefined && !text.trim())return true;
    if(!allowedNumber(text,bounds))return false;
    if(el.planetFits && !el.planetFits(text))return false;
    if(el.id.startsWith("pg-")&&!bounds[2]&&!el.id.startsWith("pg-ratio-")&&!Number.isSafeInteger(planetUnits(text)))return false;
    if(el.id==="pg-ratio-limit"&&!Number.isFinite(planetUnits(text)))return false;
    if(el.id==="module" && parseDecimal(doc.getElementById("backlash").value)>=Math.PI*parseDecimal(text))return false;
    return true;
  }
  function keep(el){
    const bounds=domain(el);
    if(bounds && valid(el,el.value,bounds))last.set(el,el.value);
  }
  doc.querySelectorAll("input").forEach(keep);
  doc.addEventListener("focusin",e=>keep(e.target),true);
  const recover=el=>{el.value=last.get(el)??el.defaultValue};
  function prefix(text,b){
    const str=text.trim().replace("−","-");
    if(!str || (str==="-"&&b[0]<0))return true;
    if(b[2])return /^\d+$/.test(str) && +str<b[0] && +str*10<=b[1];
    if(!/^-?\d*[.,]?\d*$/.test(str)|| (b[0]>=0&&str.startsWith("-")))return false;
    if(/^[.,]$/.test(str))return true;
    const v=Number(str.replace(",","."));
    return (v===0 && b[0]>=0) || (/[.,]$/.test(str)&&v>=b[0]&&v<=b[1]) || (v>0 && v<b[0]);
  }
  function proposed(el,str){
    return el.value.slice(0,el.selectionStart)+str+el.value.slice(el.selectionEnd);
  }
  doc.addEventListener("paste",e=>{
    const el=e.target,b=domain(el);
    if(b && e.clipboardData && !valid(el,proposed(el,e.clipboardData.getData("text/plain")),b))e.preventDefault();
  },true);
  doc.addEventListener("beforeinput",e=>{
    const el=e.target,b=domain(el);
    if(!b)return;
    keep(el);
    if(e.data==null||e.isComposing)return;
    const text=proposed(el,e.data);
    if(!valid(el,text,b) && !(e.inputType==="insertText" && prefix(text,b)))e.preventDefault();
  },true);
  doc.addEventListener("input",e=>{
    const el=e.target,b=domain(el);
    if(!b)return;
    if(valid(el,el.value,b)){keep(el);return}
    e.stopImmediatePropagation();
    if(doc.activeElement!==el || !prefix(el.value,b) || e.inputType==="insertFromPaste")recover(el);
  },true);
  function commit(el){
    const b=domain(el);
    if(b&&!valid(el,el.value,b))recover(el);
  }
  doc.addEventListener("focusout",e=>commit(e.target),true);
  doc.addEventListener("keydown",e=>{if(e.key==="Enter")commit(e.target)},true);
  doc.addEventListener("change",e=>commit(e.target),true);
  doc.addEventListener("click",()=>doc.querySelectorAll("input").forEach(keep));
  doc.addEventListener("input",()=>doc.querySelectorAll("input").forEach(keep));
}
// Both mechanisms use a proposal until Apply. The drawing always represents
// the last accepted dimensions; a search never writes to project history.
const targetDefaults=pg=>[false,"4:1","","","",pg?[]:[false,false]];
function validTargetSettings(settings,pg){
  if(!Array.isArray(settings)||settings.length!==6)return false;
  const [active,goal,limit,input,desired,locks]=settings;
  return typeof active==="boolean" &&
    typeof goal==="string" && goal.length<=64 && (goal===""||!!ratioParts(goal)) &&
    typeof limit==="string" && limit.length<=64 && (limit===""||(parseDecimal(limit)>0 && (!pg||Number.isFinite(planetUnits(limit))))) &&
    [input,desired].every(v=>typeof v==="string"&&v.length<=30&&(v===""||Number.isFinite(parseDecimal(v)))) &&
    Array.isArray(locks)&&locks.length===(pg?0:2)&&locks.every(v=>typeof v==="boolean");
}
function targetPanel(doc,id,anchor,read,apply,signature,actualRatio){
  const tr=(a,b)=>english?b:a;
  const pg=id==="pg",prefix=id+"-ratio-";
  const panel=doc.createElement("section");
  panel.className="target-panel";
  panel.innerHTML=`<div class="ratio-tabs">
    <button type="button" id="${prefix}teeth" aria-pressed="true">${tr("Diş sayılarını gir","Enter teeth")}</button>
    <button type="button" id="${prefix}goal" aria-pressed="false">${tr("Hedef oran gir","Target ratio")}</button>
  </div>
  <div class="ratio-search" hidden>
    <small>${tr("Oran = giriş devri / çıkış devri","Ratio = input rpm / output rpm")}
      ${pg?tr(" · Halka sabit, güneş giriş, taşıyıcı çıkış"," · Ring fixed, sun input, carrier output"):""}</small>
    <div class="ratio-entry">
      <button type="button" class="ratio-step" id="${prefix}minus" aria-label="${tr("Hedef oranı azalt","Decrease target ratio")}">−</button>
      <label>${tr("Hedef oran","Target ratio")}<input id="${prefix}value" type="text" inputmode="decimal" value="4:1" maxlength="64" placeholder="2${english?".":","}5:1"></label>
      <button type="button" class="ratio-step" id="${prefix}plus" aria-label="${tr("Hedef oranı artır","Increase target ratio")}">+</button>
    </div>
    <div class="ratio-presets" id="${prefix}presets">
      ${[2,3,4,5].map(n=>`<button type="button" data-ratio-preset="${n}">${n}:1</button>`).join("")}
    </div>
    <div class="ratio-rpm">
      <label>${tr("Giriş devri (dev/dk)","Input speed (rpm)")}<input id="${prefix}input-rpm" type="text" inputmode="decimal" placeholder="1500" data-min="0" data-optional maxlength="30"></label>
      <label>${tr("İstenen çıkış devri (dev/dk)","Desired output speed (rpm)")}<input id="${prefix}desired-rpm" type="text" inputmode="decimal" placeholder="375" data-min="0" data-exclusive-min data-optional maxlength="30"></label>
      <button type="button" id="${prefix}derive">${tr("Devre göre hedefi ayarla","Set target from speeds")}</button>
      <span>${tr("Mevcut çıkış devri","Current output speed")} <output id="${prefix}output-rpm" for="${prefix}input-rpm">—</output></span>
      <small>${pg?tr("↻ ↻ Aynı yönde","↻ ↻ Same direction"):tr("↻ ↺ Ters yönde","↻ ↺ Opposite directions")} · ${tr("Animasyon hızı temsilidir.","Playback speed is illustrative.")}</small>
    </div>
    <label>${pg?tr("En fazla montaj Ø","Max. installed Ø"):tr("En fazla toplam genişlik","Max. overall width")} (mm)
      <input id="${prefix}limit" type="text" inputmode="decimal" placeholder="${tr("Sınırsız","Unlimited")}" maxlength="64" data-min="0" data-exclusive-min data-optional></label>
    ${pg?`<small>${tr("Montaj alanı iki yan boşluğu da içerir. Halka dış çapı ayrıca sınırlanabilir.","Includes both radial allowances. The ring diameter can be limited separately.")}</small>`:
      `<div class="pair-locks"><label><input type="checkbox" id="pair-lock-1">${tr("Pinyon sabit","Lock pinion")}</label>
      <label><input type="checkbox" id="pair-lock-2">${tr("Çark sabit","Lock gear")}</label></div>`}
    <div class="ratio-card"><strong role="status" id="${prefix}status"></strong>
      <div class="ratio-choices" id="${prefix}choices" role="group" aria-label="${tr("Geçerli öneriler","Valid suggestions")}"></div>
      <span id="${prefix}metrics"></span>
      <button type="button" id="${prefix}apply">${tr("Öneriyi uygula","Apply suggestion")}</button>
    </div>
  </div>`;
  anchor.before(panel);
  const get=k=>doc.getElementById(prefix+k);
  const fields=panel.querySelector(".ratio-search");
  const locks=pg?[]:[1,2].map(n=>doc.getElementById("pair-lock-"+n));
  const previous=doc.createElement("span");
  previous.className="previous-drawing";
  previous.hidden=true;
  const drawing=pg?doc.querySelector(".pg-canvas"):doc.getElementById("gear-diagram").parentElement;
  drawing.append(previous);
  const summary=pg?doc.querySelector(".pg-side"):null;
  function markPrevious(show){
    previous.hidden=!show;
    if(summary)summary.classList.toggle("pending-planet",show);
    if(pg)drawing.classList.toggle("pending-planet",show);
  }
  const fmt=n=>n.toLocaleString(locale,{maximumFractionDigits:9,useGrouping:false});
  const key=r=>pg?r.chosen.join(":"):[r.a,r.b].join(":");
  let previousQuery,results=[],selectedKey;
  function inputRpm(){
    const rpm=parseDecimal(get("input-rpm").value);
    return Number.isFinite(rpm)?rpm:null;
  }
  function refreshSpeed(){
    const result=calculateRatioSpeeds(actualRatio(),get("input-rpm").value,get("desired-rpm").value);
    get("output-rpm").textContent=result.outputRpm==null?"—":fmt(result.outputRpm)+tr(" dev/dk"," rpm");
    get("derive").disabled=!result.targetGoal;
    return result;
  }
  function setGoal(goal){
    get("value").value=goal;
    selectedKey=null;
    previousQuery=null;
  }
  function updateChoices(){
    const goal=get("value").value.trim(),envelope=get("limit").value.trim();
    const query=JSON.stringify([goal,envelope,signature()]);
    if(query===previousQuery && (selectedKey!=null || !results.length))return false;
    previousQuery=query;
    results=ratioParts(goal) && (!envelope || parseDecimal(envelope)>0)?read({goal,envelope}):[];
    if(!results.some(result=>key(result)===selectedKey))selectedKey=results.length?key(results[0]):null;
    const box=get("choices");
    box.replaceChildren(...results.map((result,i)=>{
      const option=doc.createElement("button");
      option.type="button";
      option.className="ratio-choice";
      option.id=prefix+"choice-"+(i+1);
      const dims=pg?[result.s,result.p,result.r].join("/")+" × "+result.n+" · m "+fmt(result.m):result.a+" / "+result.b;
      option.textContent=dims+" · "+fmt(result.ratio)+":1 · "+fmt(result.space)+" mm";
      option.onclick=()=>{selectedKey=key(result);refresh()};
      return option;
    }));
    return true;
  }
  function refresh(){
    if(pg)getPlanetCompare();
    if(fields.hidden){markPrevious(false);return}
    refreshSpeed();
    updateChoices();
    const result=results.find(candidate=>key(candidate)===selectedKey);
    const target=ratioParts(get("value").value);
    const goal=target?.value;
    get("minus").disabled=!(goal>0.1);
    get("plus").disabled=!goal || !(goal+0.1>goal);
    get("choices").hidden=!results.length;
    for(const [i,button] of Array.from(get("choices").children).entries()){
      button.setAttribute("aria-pressed",String(key(results[i])===selectedKey));
    }
    for(const button of get("presets").children)
      button.setAttribute("aria-pressed",String(!!target && target.num===BigInt(button.dataset.ratioPreset)*target.den));
    const status=get("status"), metrics=get("metrics");
    const ok=!!result;
    const current=ok && result.current;
    get("apply").hidden=!ok||current;
    markPrevious(!current);
    previous.textContent=tr("Önceki geçerli sonuç","Previous valid result");
    if(!ok){
      status.textContent=!ratioParts(get("value").value)?tr("Pozitif bir oran girin.","Enter a positive ratio."):
        tr("Çözüm yok. Alanı büyütün veya kilitleri gevşetin.","No fit. Increase the space or release locks.");
      metrics.textContent=pg?tr("Halka dış çapı ve iki yan boşluk birlikte sığmalı.","Ring diameter and both allowances must fit."):
        tr("Modülü veya diş sayılarını kontrol edin.","Check module and tooth counts.");
      return;
    }
    const d=result.deviation;
    const deviation=d===0?"< "+fmt(.000001):(d>0?"+":"")+fmt(d);
    status.textContent=(result.exact?tr("Tam hedef","Exact match"):results[0]?.exact?
      tr("Yaklaşık öneri","Approximate suggestion"):tr("Tam hedef oran bulunamadı","No exact ratio"))+
      (current?tr(" · Mevcut düzen"," · Current design"):"");
    const dims=pg?[result.s,result.p,result.r].join("/")+" × "+result.n+" · m "+fmt(result.m):
      result.a+" / "+result.b;
    metrics.textContent=dims+" · "+fmt(result.ratio)+":1"+
      (result.exact?"":tr(" · Sapma "," · Error ")+deviation+"%")+
      (pg?tr(" · Dış Ø "," · Outer Ø ")+fmt(result.outer)+" mm":"")+
      tr(" · Alan "," · Space ")+fmt(result.space)+" mm"+
      (result.risk?tr(" · Diş dibi kesilmesi riski"," · Undercut risk"):"");
    get("apply").textContent=result.exact?tr("Öneriyi uygula","Apply suggestion"):tr("Yaklaşık oranı uygula","Apply approximate ratio");
  }
  function getPlanetCompare(){
    const compare=doc.getElementById("pg-compare");
    compare.hidden=!fields.hidden || doc.getElementById("pg-manual").checked || doc.getElementById("pg-save").disabled;
    if(!fields.hidden)compare.open=false;
  }
  function select(target){
    fields.hidden=!target;
    get("goal").setAttribute("aria-pressed",target);
    get("teeth").setAttribute("aria-pressed",!target);
    refresh();
  }
  function changed(){
    refresh();
    doc.dispatchEvent(new CustomEvent("targetsettings",{detail:id}));
  }
  function setFromTool(goal,rpm){
    const value=String(goal??"").trim(),speed=String(rpm??"").trim();
    if(value.length>64 || !ratioParts(value) || speed.length>30 || (speed && !Number.isFinite(parseDecimal(speed))))return false;
    setGoal(value);
    get("input-rpm").value=speed;
    get("desired-rpm").value="";
    select(true);
    changed();
    return true;
  }
  get("teeth").onclick=()=>{select(false);changed()};
  get("goal").onclick=()=>{select(true);changed()};
  for(const [control,delta] of [["minus",-.1],["plus",.1]]){
    get(control).onclick=()=>{
      const next=ratioParts(get("value").value)?.value+delta;
      if(!(next>0)||get(control).disabled)return;
      const text=next.toLocaleString(locale,{maximumFractionDigits:12,useGrouping:false});
      if(ratioParts(text+":1")){setGoal(text+":1");changed()}
    };
  }
  get("presets").onclick=e=>{
    if(e.target.dataset.ratioPreset){setGoal(e.target.dataset.ratioPreset+":1");changed()}
  };
  get("derive").onclick=()=>{
    const {targetGoal}=refreshSpeed();
    if(targetGoal){setGoal(compactRatio(targetGoal));changed()}
  };
  get("apply").onclick=()=>{
    if(updateChoices()){refresh();return}
    const result=results.find(candidate=>key(candidate)===selectedKey);
    if(result&&!result.current)apply(result);
    refresh();
  };
  panel.addEventListener("input",e=>{
    if(e.target===get("value")||e.target===get("limit"))selectedKey=null;
    changed();
  });
  function snapshot(){
    const [goal,limit,input,desired]=["value","limit","input-rpm","desired-rpm"].map(k=>get(k).value.trim());
    const state=[!fields.hidden,ratioParts(goal)?goal:"",
      parseDecimal(limit)>0 && (!pg||Number.isFinite(planetUnits(limit)))?limit:"",
      Number.isFinite(parseDecimal(input))?input:"",Number.isFinite(parseDecimal(desired))?desired:"",locks.map(lock=>lock.checked)];
    if(JSON.stringify(state)!==JSON.stringify(targetDefaults(pg)))return state;
  }
  function restore(settings){
    const [active,goal,limit,input,desired,fixed]=settings??targetDefaults(pg);
    setGoal(goal);
    get("limit").value=limit;
    get("input-rpm").value=input;
    get("desired-rpm").value=desired;
    locks.forEach((lock,i)=>{lock.checked=fixed[i]});
    previousQuery=null;
    select(active);
  }
  return {refresh,inputRpm,setFromTool,snapshot,restore,active:()=>!fields.hidden,
    limit:()=>get("limit").value.trim(),close:()=>select(false)};
}

function setupPairTarget(doc){
  const input=id=>doc.getElementById(id);
  const form=input("gear-form");
  const geometry=()=>["module","teeth-1","teeth-2","pressure-angle","shift","backlash"].map(id=>input(id).value);
  const locks=()=>[input("pair-lock-1").checked,input("pair-lock-2").checked];
  const pair=targetPanel(doc,"pair",form,options=>{
    const [m,a,b,angle,shift,gap]=geometry();
    const values=[parseDecimal(m),parseTeeth(a,10000),parseTeeth(b,10000),
      parseDecimal(angle),parseShift(shift),parseDecimal(gap)];
    return findPairRatios(values,{...options,moduleText:m,locks:locks()}).map(solution=>({
      ...solution,current:solution.a===values[1] && solution.b===values[2]
    }));
  },result=>{
    input("teeth-1").value=result.a;
    input("teeth-2").value=result.b;
    input("teeth-2").dispatchEvent(new Event("input",{bubbles:true}));
  },()=>[geometry(),locks()],()=>form.actualRatio);
  form.addEventListener("input",pair.refresh);
  doc.querySelectorAll("[data-preset]").forEach(b=>b.addEventListener("click",pair.close));
  return pair;
}

function setupCalculator(document) {
  const form = document.querySelector("#gear-form");
  const moduleInput = document.querySelector("#module");
  const teeth1Input = document.querySelector("#teeth-1");
  const teeth2Input = document.querySelector("#teeth-2");
  const angleInput = document.querySelector("#pressure-angle");
  const error = document.querySelector("#form-error");
  const advisory = document.querySelector("#geometry-advisory");
  const download = document.querySelector("#download-csv");
  const downloadPairJob = document.querySelector("#download-pair-job");
  const pairJobStatus = document.querySelector("#pair-job-status");
  const diagram = document.querySelector("#gear-diagram");
  const zoomButtons = document.querySelectorAll("[data-zoom]");
  let zoom = 100;
  for (const button of zoomButtons) {
    button.addEventListener("click", () => {
      const step = Number(button.dataset.zoom);
      zoom = step ? Math.max(50, Math.min(200, zoom + step)) : 100;
      diagram.style.transform = `scale(${zoom / 100})`;
      for (const control of zoomButtons) {
        const delta = Number(control.dataset.zoom);
        if (!delta) control.textContent = `${zoom}%`;
        control.disabled = zoom + delta < 50 || zoom + delta > 200;
      }
    });
  }
  const graphics = document.querySelector("#diagram-gears");
  const note = document.querySelector("#diagram-note");
  const outputs = document.querySelectorAll("[data-result]");
  const presetButtons = document.querySelectorAll("[data-preset]");
  const shiftInput = document.querySelector("#shift");
  const gapInput = document.querySelector("#backlash");
  const inputs = [moduleInput, teeth1Input, teeth2Input, angleInput, shiftInput, gapInput];
  let result;
  let pairJob;

  function update() {
    const values = [
      parseDecimal(moduleInput.value), parseTeeth(teeth1Input.value, 10000),
      parseTeeth(teeth2Input.value, 10000), parseDecimal(angleInput.value),
      parseShift(shiftInput.value), parseDecimal(gapInput.value),
    ];
    const [module, teeth1, teeth2, angle, shift, backlash] = values;
    const messages = pairErrors(module, teeth1, teeth2, angle, shift, backlash);
    inputs.forEach((input, index) => {
      input.setAttribute("aria-invalid", String(Boolean(messages[index])));
      input.parentElement.classList.toggle("invalid", Boolean(messages[index]));
    });
    for (const suffix of document.querySelectorAll(".ratio-base")) suffix.hidden = messages.some(Boolean);
    const message = messages.find(Boolean) || "";
    if (error.textContent !== message) {
      error.textContent = message;
    }
    error.hidden = !message;

    for (const button of presetButtons) {
      const preset = presets[button.dataset.preset];
      const selected = shift === 0 && backlash === 0 && preset.every((value, index) => value === values[index]);
      button.setAttribute("aria-pressed", String(selected));
    }

    result = message ? null : calculateGearPair(module, teeth1, teeth2, angle, shift, backlash);
    const advisoryText = result ? undercutAdvisory(result) : "";
    if (advisory.textContent !== advisoryText) {
      advisory.textContent = advisoryText;
    }
    advisory.hidden = !advisoryText;
    download.disabled = !result;
    pairJob = result ? createGearJob(result) : null;
    downloadPairJob.disabled = !pairJob;
    pairJobStatus.textContent = !result || pairJob ? "" :
      teeth1 > 2000 || teeth2 > 2000 || angle >= 45
        ? tr("Windows kaydı için diş sayısı en fazla 2000, basınç açısı 45°’den küçük olmalıdır.")
        : profileWarning;
    note.textContent = result ? diagramNote(teeth1, teeth2) : "";
    for (const output of outputs) {
      const displayed = result ? formatResult(output.dataset.result, result[output.dataset.result]) : "—";
      if (output.textContent !== displayed) {
        output.textContent = displayed;
      }
    }
    if (result) {
      form.actualRatio=result.ratio;
      renderDiagram(diagram, graphics, result);
    } else {
      form.actualRatio=null;
      diagram.gearTurn=null;
    }
  }

  form.noValidate = true;
  form.addEventListener("input", update);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    update();
    const invalid = inputs.find((input) => input.getAttribute("aria-invalid") === "true");
    if (invalid === shiftInput || invalid === gapInput) document.querySelector(".adjustments").open = true;
    if (invalid) invalid.focus();
  });

  for (const button of presetButtons) {
    button.addEventListener("click", () => {
      const preset = presets[button.dataset.preset].concat([0, 0]);
      inputs.forEach((input, index) => {
        input.value = input.type === "number" ? String(preset[index]) : String(preset[index]).replace(".", english ? "." : ",");
      });
      update();
    });
  }

  download.addEventListener("click", () => {
    if (!result) {
      return;
    }
    const csv = createCsv(result);
    if (window.AndroidGearFiles && typeof window.AndroidGearFiles.saveCsv === "function") {
      window.AndroidGearFiles.saveCsv(csv);
      return;
    }
    downloadFile(document, csv, "text/csv;charset=utf-8", "disli-cifti.csv");
  });
  downloadPairJob.addEventListener("click", () => saveGearJob(document, pairJob));

  update();
}

// Project files are data only. Reject unsupported Windows tools rather than
// silently discarding parameters when the user saves a round trip.
function readGearJob(text) {
  const job = JSON.parse(text.replace(/^\uFEFF/, ""));
  if (!job || job.Kind !== "ExternalSpur" || job.SingleGear != null ||
      job.ArrangementAngle != null || job.PinionRightHand ||
      [job.TargetDistance, job.TargetRatio, job.DistanceTolerance, job.RatioTolerance].some(x => x != null))
    throw new Error(tr("Bu proje türünü Windows uygulamasında açın."));
  // JSON.parse drops duplicate keys and rounds some decimal tokens. A flat
  // Windows job must not silently change a tooth count or lose a tiny gap.
  const supported = new Set(["Version", "Kind", "Module", "Teeth1", "Teeth2", "PressureAngle",
    "ArrangementAngle", "PinionRightHand", "MeasuredDiameter", "MeasurementTolerance",
    "TargetDistance", "TargetRatio", "DistanceTolerance", "RatioTolerance", "SingleGear",
    "ProfileShift", "Backlash"]);
  const invalid = () => { throw new Error(tr("Kayıt sürümü veya ölçüler geçersiz.")); };
  if (Object.keys(job).some(key => !supported.has(key)) ||
      ("PinionRightHand" in job && job.PinionRightHand !== false)) invalid();
  const seen = new Set();
  // Syntax has already been validated. Read flat scalar tokens only.
  const token = /("(?:[^"\\]|\\.)*")\s*:\s*("(?:[^"\\]|\\.)*"|[^,}\s]+)/g;
  let match;
  while ((match = token.exec(text))) {
    const key = JSON.parse(match[1]);
    const raw = match[2];
    if (seen.has(key)) invalid();
    seen.add(key);
    if (job[key] === 0 && /[1-9]/.test(raw.split(/[eE]/)[0])) invalid();
    if (["Version", "Teeth1", "Teeth2"].includes(key) && job[key] != null && !/^\d+$/.test(raw)) invalid();
  }
  const { Module: m, Teeth1: a, Teeth2: b, PressureAngle: angle,
    ProfileShift: shift = 0, Backlash: gap = 0, MeasuredDiameter: d, MeasurementTolerance: t } = job;
  const pair = b != null;
  if (job.Version !== (shift || gap ? 2 : 1) || (pair && (d != null || t != null)) ||
      !createGearJob({ module: m, teeth1: a, teeth2: pair ? b : undefined, angle,
        shift, backlash: gap, diameter: d, tolerance: t }))
    throw new Error(tr("Kayıt sürümü veya ölçüler geçersiz."));
  const selected = pair ? -1 : measureGear(a, d, t).findIndex(c => c.module === m);
  if (!pair && selected < 0) throw new Error(tr("Özel ölçüm modülünü Windows uygulamasında açın."));
  // Plain decimal strings are required even for very small Windows values.
  const values = (pair ? [m, angle, a, b, shift, gap] : [d, t, a, angle]).map(value => {
    const [mantissa, exponent] = String(Math.abs(value)).split("e-");
    const decimal = exponent ? "0." + "0".repeat(Number(exponent) - 1) + mantissa.replace(".", "") : mantissa;
    return (value < 0 ? "-" : "") + decimal.replace(".", english ? "." : ",");
  });
  return { tool: pair ? "pair" : "measure", values, selected };
}

// Keep display titles untouched. Search also works on keyboards without Turkish letters.
function searchKey(value) {
  return value.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i").toLowerCase();
}

function duplicateTitle(title, names) {
  const label = english ? "Copy" : "Kopya";
  for (let n = 1; ; n++) {
    const suffix = " · " + label + (n === 1 ? "" : " " + n);
    const prefix = title.slice(0, 60 - suffix.length).replace(/[\uD800-\uDBFF]$/, "").trimEnd();
    if (!names.has(prefix + suffix)) return prefix + suffix;
  }
}

// Export the selected record, never the form currently being edited.
function savedJob({ tool, values, selected }) {
  if (tool === "pair") {
    const [m, angle, a, b, shift, gap] = values;
    return createGearJob({ module: parseDecimal(m), teeth1: parseTeeth(a, 2000), teeth2: parseTeeth(b, 2000),
      angle: parseDecimal(angle), shift: parseShift(shift),
      backlash: parseDecimal(gap) });
  }
  const [d, t, a, angle] = values;
  const diameter = parseDecimal(d), tolerance = parseDecimal(t), teeth1 = parseTeeth(a, 2000);
  const choice = measureGear(teeth1, diameter, tolerance)[selected];
  return choice ? createGearJob({ module: choice.module, teeth1, diameter, tolerance, angle: parseDecimal(angle) }) : null;
}

// Count JSON keys including duplicates, ignoring colons inside string values.
function fieldCount(raw) {
  let count = 0;
  const strings = /"(?:\\.|[^"\\])*"(\s*:)?/g;
  let token;
  while ((token = strings.exec(raw)) !== null) if (token[1]) count++;
  return count;
}

function validProject({ tool, values, selected }) {
  if (tool === "measure") {
    const [d, t, z, angle] = values;
    return selected >= 0 && !measurementErrors(parseDecimal(d), parseTeeth(z, 2000),
      parseDecimal(t), parseDecimal(angle)).some(Boolean);
  }
  const [m, angle, a, b, x, gap] = values;
  return selected === -1 && !pairErrors(parseDecimal(m), parseTeeth(a, 10000), parseTeeth(b, 10000),
    parseDecimal(angle), parseShift(x), parseDecimal(gap)).some(Boolean);
}

function parseShift(value) {
  const raw = value.trim().replace("−", "-");
  return raw.startsWith("-") ? -parseDecimal(raw.slice(1)) : parseDecimal(raw);
}

function setupProjects(doc,openPlanetFile,pairTarget) {
  const get = id => doc.getElementById(id);
  const prefix = "disli.v1.";
  const status = message => { get("project-status").textContent = message; };
  const forms = { pair: get("gear-form"), measure: get("measure-form") };
  const active = () => location.hash === "#measure" ? "measure" : "pair";
  const ids = {
    pair: ["module", "pressure-angle", "teeth-1", "teeth-2", "shift", "backlash"],
    measure: ["measured-diameter", "measurement-tolerance", "measured-teeth", "measured-angle"]
  };
  const fieldsFor = tool => ids[tool].map(get);
  const choices = () => Array.from(doc.querySelectorAll("#module-candidates input"));
  function capture(tool) {
    const state={tool,values:fieldsFor(tool).map(input=>input.value),
      selected:tool==="measure"?choices().findIndex(radio=>radio.checked):-1};
    const ratio=tool==="pair"?pairTarget.snapshot():undefined;
    if(ratio)state.ratio=ratio;
    return state;
  }
  const histories = {};
  const stateFieldCount=state=>3+Number(Object.prototype.hasOwnProperty.call(state??{},"ratio"));
  function validate(state) {
    if (!state || Object.keys(state).length !== stateFieldCount(state) ||
        (stateFieldCount(state)===4 && (state.tool!=="pair" || !validTargetSettings(state.ratio,false))) ||
        !["pair", "measure"].includes(state.tool) || !Array.isArray(state.values) ||
        state.values.length !== fieldsFor(state.tool).length ||
        !state.values.every(v => typeof v === "string" && v.length <= 512) ||
        !Number.isInteger(state.selected) || state.selected < -1 || state.selected > 7)
      throw new Error(tr("Bozuk kayıt"));
    return state;
  }
  // Recalculating a measurement temporarily selects its first candidate.
  // That intermediate selection must not become an undo/redo entry.
  let restoring = false;
  function apply(state) {
    validate(state);
    restoring = true;
    try { restoreFields(state); }
    finally { restoring = false; }
  }
  function restoreFields(state) {
    const { tool, values, selected } = state;
    fieldsFor(tool).forEach((field, i) => { field.value = values[i]; });
    if(tool==="pair")pairTarget.restore(state.ratio);
    forms[tool].dispatchEvent(new Event("input"));
    if (tool === "measure" && selected >= 0) {
      forms.measure.dispatchEvent(new Event("submit", { cancelable: true }));
      const radio = choices()[selected];
      if (radio) {
        radio.checked = true;
        radio.dispatchEvent(new Event("change"));
      }
    }
    if (tool === "pair" && (parseDecimal(values[5]) !== 0 || parseDecimal(values[4]) !== 0))
      doc.querySelector(".adjustments").open = true;
  }
  function buttons() {
    const { past, future, warning, current } = histories[active()];
    get("undo").disabled = !past.length;
    get("redo").disabled = !future.length;
    get("draft-warning").hidden = !warning;
    get("draft-message").textContent = warning
      ? warning + " " + tr("Bu sekmeyi kapatmadan önce girişlerinizi yedekleyin.") : "";
    get("draft-backup").disabled = !warning || !savedJob(current);
  }
  get("draft-backup").onclick = () => {
    const job = savedJob(histories[active()].current);
    if (job) saveGearJob(doc, job);
  };
  const noLocks = tr("Güvenli kayıt desteği yok. Otomatik kayıt kapalı.");
  const conflict = tr("Taslak başka bir sekmede değişti. Bu sekmedeki girişler kaydedilemedi.");
  const failed = tr("Taslak kaydedilemedi. Dosya olarak yedekleyin.");
  // A second renderer can still see stale localStorage immediately after a
  // short lock is released. Keep a single writer for this draft per page.
  function ownDraft(h, key) {
    if (!h.owner) h.owner = new Promise((resolve, reject) => {
      navigator.locks.request(key + ".writer", {ifAvailable:true}, lock => {
        if (!lock) return resolve(false);
        return new Promise(release => {
          h.release = release;
          resolve(true);
        });
      }).catch(reject);
    });
    return h.owner;
  }
  window.addEventListener("pagehide", () => {
    for (const h of Object.values(histories)) {
      h.revision++;
      if (h.release) h.release();
      h.owner = h.release = null;
    }
  });
  async function persist(tool) {
    const h = histories[tool];
    const revision = ++h.revision;
    const key = prefix + tool;
    const pending = tr("Taslak kaydediliyor…");
    if (tool === active()) status(pending);
    buttons();
    try {
      if (!(navigator.locks && navigator.locks.request)) h.warning = noLocks;
      else if (h.raw === undefined) h.warning = failed;
      else if (h.warning !== conflict) {
        const owns = await ownDraft(h, key);
        if (revision !== h.revision) return;
        if (!owns) h.warning = conflict;
        else await navigator.locks.request(key, () => {
          // Coalesce queued edits. Only the last edit can compare and replace
          // the version this tab loaded or successfully saved itself.
          if (revision !== h.revision) return;
          if (localStorage.getItem(key) !== h.raw) {
            h.warning = conflict;
            return;
          }
          const next = JSON.stringify(validate(h.current));
          localStorage.setItem(key, next);
          if (localStorage.getItem(key) !== next) throw new Error();
          h.raw = next;
          h.warning = "";
        });
      }
    } catch {
      if (revision === h.revision) h.warning = failed;
    }
    if (revision !== h.revision || tool !== active()) return;
    if (get("project-status").textContent === pending)
      status(h.warning || tr("Taslak bu cihazda"));
    buttons();
  }
  function record(tool) {
    if (restoring || fieldsFor(tool).some(el=>!allowedNumber(el.value,inputBounds[el.id]))) return;
    const h = histories[tool], next = capture(tool);
    if (JSON.stringify(next) === JSON.stringify(h.current)) return;
    h.past.push(h.current);
    if (h.past.length > 60) h.past.shift();
    h.future = [];
    h.current = next;
    persist(tool);
  }
  for (const tool of Object.keys(forms)) {
    let raw;
    try {
      raw = localStorage.getItem(prefix + tool);
      if (raw !== null) {
        const draft = validate(JSON.parse(raw));
        if (draft.tool !== tool || fieldCount(raw)!==stateFieldCount(draft)) throw new Error();
        apply(draft);
        status(tr("Taslak geri yüklendi"));
      }
    } catch { raw = undefined; status(tr("Yerel taslak okunamadı.")); }
    histories[tool] = { raw, past: [], future: [], current: capture(tool), revision: 0,
      warning: !(navigator.locks && navigator.locks.request) ? noLocks : raw === undefined ? failed : "" };
    forms[tool].addEventListener("input", e => { if (e.target.id && e.target !== forms[tool]) record(tool); });
    forms[tool].addEventListener("submit", () => record(tool));
  }
  doc.querySelectorAll("[data-preset]").forEach(b => b.addEventListener("click", () => record("pair")));
  doc.addEventListener("targetsettings", e => { if(e.detail==="pair")record("pair"); });
  get("module-candidates").addEventListener("change", () => record("measure"));
  for (const [id, from, to] of [["undo", "past", "future"], ["redo", "future", "past"]]) {
    get(id).onclick = () => {
      const tool = active(), h = histories[tool];
      if (!h[from].length) return;
      h[to].push(h.current);
      h.current = h[from].pop();
      apply(h.current);
      persist(tool);
    };
  }
  window.addEventListener("hashchange", buttons);
  buttons();

  const list = get("project-list"), name = get("project-name"), search = get("project-search");
  const key = prefix + "library";
  const stale = tr("Kitaplık değişti. Projeyi yeniden seçin.");
  const damaged = tr("Bozuk veya tanınmayan kayıt var. Kitaplık salt okunur.");
  const choose = tr("Proje seçin.");
  // Bind each option to its own record from the exact bytes we read. Titles
  // are display data, and old libraries may contain several identical titles.
  let snapshot, records = [], options = new Map(), warning = "", writing = false;
  const selected = () => options.get(list.selectedOptions[0]);
  function summary({ tool, values: v, selected }) {
    if (tool === "pair") {
      const adjustments = parseShift(v[4]) || parseDecimal(v[5]) ? " · x " + v[4] + " · j " + v[5] : "";
      return tr("Dişli Çifti") + " · m " + v[0] + " · " + v[2] + "/" + v[3] + " · " + v[1] + "°" + adjustments;
    }
    const choice = measureGear(parseTeeth(v[2], 2000), parseDecimal(v[0]), parseDecimal(v[1]))[selected];
    return tr("Ölçüden Tanı") + " · Ø " + v[0] + " ± " + v[1] + " mm · z " + v[2] +
      " · m " + formatMeasurement(choice.module) + " · " + v[3] + "°";
  }
  function selectionChanged() {
    const item = selected();
    const locked = !!warning || writing;
    get("save-project").disabled = locked;
    get("open-project").disabled = !item;
    get("copy-project").disabled = get("remove-project").disabled = locked || !item;
    const job = item && savedJob(item.state);
    get("export-project").disabled = !job;
    list.disabled = !options.size || writing;
    search.disabled = writing;
    const empty = options.size ? choose : tr(search.value.trim() ? "Proje bulunamadı." : "Henüz kayıt yok.");
    get("project-info").textContent = item
      ? summary(item.state) + (job ? "" : " · " + tr("Bu kayıt .gearjob olarak dışa aktarılamıyor."))
      : empty;
    if (warning) get("project-info").textContent += " " + warning;
  }
  function filter(preferred = selected(), requireChoice = false) {
    list.length = 0;
    options.clear();
    const query = searchKey(search.value);
    const counts = new Map();
    for (const item of records) counts.set(item.name, (counts.get(item.name) || 0) + 1);
    for (const item of records) {
      if (!searchKey(item.name).includes(query)) continue;
      const title = counts.get(item.name) === 1 ? item.name : item.name + " · " + summary(item.state);
      const option = new Option(title, item.name);
      options.set(option, item);
      list.add(option);
      if (preferred === item) option.selected = true;
    }
    if (requireChoice && options.size) {
      const prompt = new Option(choose, "");
      prompt.disabled = true;
      list.add(prompt, 0);
      list.selectedIndex = 0;
    }
    selectionChanged();
  }
  function refresh(requireChoice = false) {
    records = [];
    warning = "";
    try {
      snapshot = localStorage.getItem(key);
      const raw = snapshot === null ? "[]" : snapshot;
      const items = JSON.parse(raw);
      if (!Array.isArray(items)) throw new Error();
      // JSON.parse silently discards repeated property names. Each v1 entry
      // has two record fields and at least three state fields.
      if (fieldCount(raw) !== items.reduce((total,item)=>total+2+stateFieldCount(item?.state),0)) warning = damaged;
      const identities = new Set();
      for (const item of items) {
        try {
          if (!item || typeof item.name !== "string" || !item.name.trim() || item.name.length > 60 ||
              Object.keys(item).length !== 2) throw new Error();
          const { tool, values, selected, ratio } = validate(item.state);
          if (!validProject(item.state)) throw new Error();
          const identity = JSON.stringify([item.name, tool, values, selected, ratio]);
          if (identities.has(identity)) warning = tr("Özdeş kayıtlar var. Kitaplık salt okunur.");
          identities.add(identity);
          records.push(item);
        } catch { warning = damaged; }
      }
      if (!(navigator.locks && navigator.locks.request) && !warning)
        warning = tr("Bu tarayıcı güvenli yazmayı desteklemiyor. Kitaplık salt okunur.");
    } catch {
      warning = tr("Kitaplık okunamadı. Yerel depolamayı kontrol edin.");
    }
    filter(null, requireChoice);
    if (warning || requireChoice) status(warning || stale);
  }
  search.oninput = () => filter();
  list.onchange = selectionChanged;
  function current() {
    try {
      if (snapshot === localStorage.getItem(key)) return true;
    } catch { /* refresh will display the storage error */ }
    refresh(true);
    return false;
  }
  // Recheck the same snapshot inside a cross-tab exclusive lock, including
  // after a delete confirmation. Never retry a stale action on a new list.
  async function write(items, success, source, deleting = false) {
    if (warning || writing || !current()) return;
    const expected = snapshot;
    writing = true;
    selectionChanged();
    try {
      await navigator.locks.request(key, () => {
        if (snapshot !== expected || (source && source !== selected())) return status(stale);
        if (!current()) return;
        const next = JSON.stringify(items);
        localStorage.setItem(key, next);
        if (localStorage.getItem(key) !== next) return refresh(true);
        if (!deleting) search.value = "";
        refresh();
        if (warning) return;
        if (!source && name.value.trim() === items[0].name) name.value = "";
        status(success);
      });
    } catch {
      status(tr(deleting ? "Silinemedi." : "Kaydedilemedi. Depolamayı kontrol edin."));
    } finally {
      writing = false;
      selectionChanged();
    }
  }
  get("copy-project").onclick = () => {
    const source = selected();
    if (!source) return;
    const title = duplicateTitle(source.name, new Set(records.map(i => i.name)));
    return write([{ name: title, state: source.state }, ...records], tr("Kopya oluşturuldu."), source);
  };
  get("export-project").onclick = () => {
    const item = selected();
    if (!item || !current()) return;
    const job = savedJob(item.state);
    if (job) saveGearJob(doc, job);
  };
  function open(state) {
    validate(state);
    location.hash = state.tool;
    apply(state);
    record(state.tool);
    buttons();
    get("projects").open = false;
  }
  get("save-project").onclick = () => {
    const title = name.value.trim();
    if (!title) { name.focus(); return status(tr("Proje adı girin.")); }
    const state = capture(active());
    if (state.tool === "pair" ? get("download-csv").disabled : state.selected < 0)
      return status(tr("Önce geçerli bir hesaplama yapın."));
    if (records.some(item => item.name === title)) return status(tr("Bu ad kullanılıyor. Farklı bir ad seçin."));
    try { validate(state); }
    catch { return status(tr("Kaydedilemedi. Depolamayı kontrol edin.")); }
    return write([{ name: title, state }, ...records], tr("Proje bu cihazda kaydedildi."));
  };
  get("open-project").onclick = () => {
    const item = selected();
    if (item && current()) open(item.state);
  };
  get("remove-project").onclick = () => {
    const item = selected();
    if (!item || warning || !current()) return;
    const label = item.name + " (" + summary(item.state) + ")";
    if (!window.confirm(english ? "Delete local project " + label + "?" : "“" + label + "” adlı yerel proje silinsin mi?")) return;
    return write(records.filter(row => row !== item), tr("Proje silindi."), item, true);
  };
  get("import-job").onchange = event => {
    const input = event.target, file = input.files[0];
    input.value = "";
    if (!file) return;
    if (file.size > 65536) return status(tr("Dosya 64 KB sınırını aşıyor."));
    const reader = new FileReader();
    reader.onerror = () => status(tr("Dosya okunamadı."));
    reader.onload = () => {
      try {
        if(JSON.parse(reader.result.replace(/^\uFEFF/,""))?.schema===planetFormat){
          openPlanetFile(reader.result);
          get("projects").open=false;
          return;
        }
        open(readGearJob(reader.result)); status(tr("Dosya açıldı. Geri alabilirsiniz.")); }
      catch (e) { status(e instanceof SyntaxError ? tr("Geçersiz .gearjob dosyası.") : e.message); }
    };
    reader.readAsText(file);
  };
  refresh();
  window.addEventListener("storage", event => { if (event.key === key || event.key === null) current(); });
}

// Distances are compared as rational numbers in billionths of a millimetre.
// In the UI ranges below, all products used by fits() are safe integers.
const planetUnit = 1e9;
function planetUnits(value) {
  const text=String(value).trim().replace(",",".");
  if (!/^(?:\d+|\d*\.\d{1,9})$/.test(text)) return NaN;
  const [whole,frac=""]=text.split(".");
  return Number(whole)*planetUnit+Number(frac.padEnd(9,"0"));
}

// Ratios are input rpm / output rpm. Keep exact decimal fractions through
// candidate selection, including values too close to distinguish on screen.
function decimalParts(text){
  const s=String(text).trim().replace(",",".");
  if(!Number.isFinite(parseDecimal(s)))return null;
  const [a,b=""]=s.split(".");
  return [BigInt(a+b),BigInt(10)**BigInt(b.length)];
}
function ratioParts(text){
  const parts=String(text).split(":");
  if(parts.length>2)return null;
  const a=decimalParts(parts[0]),b=decimalParts(parts[1]??"1");
  if(!a || !b || !a[0] || !b[0])return null;
  const value=parseDecimal(parts[0])/parseDecimal(parts[1]??"1");
  if(!Number.isFinite(value)||value<=0)return null;
  return {num:a[0]*b[1],den:a[1]*b[0],value};
}
// Prefer an easy-to-read decimal only if it preserves the exact rpm ratio.
function compactRatio(text){
  const target=ratioParts(text);
  if(!target)return text;
  const decimal=target.value.toLocaleString(locale,{useGrouping:false,maximumFractionDigits:10})+":1";
  const normalized=ratioParts(decimal);
  return normalized && decimal.length<=64 && normalized.num*target.den===target.num*normalized.den ? decimal : text;
}
function calculateRatioSpeeds(ratio,inputRpm,desiredOutputRpm){
  const input=String(inputRpm??"").trim(), desired=String(desiredOutputRpm??"").trim();
  const inputSpeed=parseDecimal(input), outputSpeed=parseDecimal(desired);
  const actual=typeof ratio==="number" && Number.isFinite(ratio) && ratio>0?ratio:ratioParts(ratio)?.value;
  const outputRpm=inputSpeed/actual;
  const targetGoal=input+":"+desired;
  const target=outputSpeed>0?ratioParts(targetGoal):null;
  return {outputRpm:Number.isFinite(outputRpm)?outputRpm:null,
    targetRatio:target?.value??null,targetGoal:target?targetGoal:null};
}
function ratioDistance(goal,outTeeth,inTeeth){
  const delta=BigInt(outTeeth)*goal.den-BigInt(inTeeth)*goal.num;
  return {num:delta<0?-delta:delta,den:BigInt(inTeeth),signed:delta};
}
function compareDistance(a,b){
  if(!b)return -1;
  const diff=a.num*b.den-b.num*a.den;
  return diff<0?-1:diff>0?1:0;
}
function ratioSummary(goal,distance){
  const exact=distance.num===BigInt(0);
  // Relative deviation as a percent, with a nonzero indication below display precision.
  const units=distance.signed*BigInt(100000000)/(distance.den*goal.num);
  return {exact,deviation:exact?0:Number(units)/1e6};
}

function findPairRatio(values,options){
  return findPairRatios(values,options,1)[0]??null;
}
function findPairRatios(values,options,count=3){
  const [m,a0,b0,angle,shift=0,gap=0]=values.map(Number);
  const goal=ratioParts(options.goal),locks=options.locks||[];
  const mod=decimalParts(options.moduleText??String(m));
  if(!goal||!mod||Number(options.moduleText?.replace?.(",",".")??m)!==m||
      !Number.isInteger(a0)||!Number.isInteger(b0)||Math.min(a0,b0)<3||Math.max(a0,b0)>10000||
      !(m>=.000001&&m<=10000&&angle>0&&angle<90&&validAdjustment(m,shift,gap)))return [];
  // Full tip-to-tip width = center distance + both addendum radii.
  // Opposite profile shifts cancel. Divide integer fractions before flooring.
  let sumMax=20000;
  if(options.envelope!=null && options.envelope!==""){
    const cap=decimalParts(options.envelope);
    if(!cap || !cap[0])return [];
    sumMax=Math.min(sumMax,Number(cap[0]*mod[1]/(cap[1]*mod[0]))-2);
  }
  const wheels=[];
  const wheelMax=locks[1]?b0:Math.min(10000,sumMax-3);
  for(let b=locks[1]?b0:3;b<=wheelMax;b++)
    if(hasSpurProfile(m,b,angle,-shift,gap))wheels.push(b);
  if(!wheels.length)return [];
  const best=[];
  const maxA=locks[0]?a0:Math.min(10000,sumMax-wheels[0]);
  for(let a=locks[0]?a0:3;a<=maxA;a++){
    if(!hasSpurProfile(m,a,angle,shift,gap))continue;
    // For one pinion only the nearest count wheels on either side can rank.
    let lo=0,hi=wheels.length;
    while(lo<hi){
      const i=(lo+hi)>>1;
      if(wheels[i]<goal.value*a && wheels[i]<=sumMax-a)lo=i+1;else hi=i;
    }
    for(let i=lo-count;i<lo+count;i++){
      const b=wheels[i];
      if(!b||a+b>sumMax)continue;
      const distance=ratioDistance(goal,b,a);
      if(best.length===count && compareDistance(distance,best[count-1].distance)>0)continue;
      const geometry=calculateGearPair(m,a,b,angle,shift,gap);
      const risk=geometry.undercutGears.length, change=Math.abs(a-a0)/a0+Math.abs(b-b0)/b0;
      const candidate={a,b,ratio:b/a,space:m*(a+b+2),risk,change,distance};
      best.push(candidate);
      best.sort((x,y)=>compareDistance(x.distance,y.distance)||x.risk-y.risk||x.change-y.change);
      if(best.length>count)best.pop();
    }
  }
  return best.map(({distance,change,...result})=>({...result,...ratioSummary(goal,distance)}));
}

function fitPlanet(values, options={}) {
  const {mode="free",target=50,wall=2,clearance=0,shaft=6,pin=4,output=8,
    locks=[],last=-1,manual=false,exactModule}=options;
  const U=planetUnit;
  const goal=options.goal!=null?ratioParts(options.goal):null;
  const area=options.envelope==null || options.envelope==="" || parseDecimal(String(options.envelope))>100*(240+2.5)+4000?Infinity:planetUnits(options.envelope);
  if((options.goal!=null&&!goal)||!(area>0))return {invalid:[true]};
  const [limit,t,c,h,b,o]=[target,wall,clearance,shaft,pin,output].map(planetUnits);
  const q0=exactModule ? exactModule[0] : planetUnits(values[0]);
  const d0=exactModule ? exactModule[1] : 1;
  const m0=q0/d0/U;
  const requested=[m0,...values.slice(1)];
  const basic=planetary(requested);
  const invalid=(basic.invalid || [false,false,false,false,false]).slice();
  const sizes=[limit,t,c,h,b,o];
  sizes.forEach((v,i)=>{
    invalid[i+5]=!(i===0 && mode==="free") && !(v<=(i===0?8000:1000)*U && v>=(i<2?1:0));
  });
  if (invalid.some(Boolean)) return {invalid};
  const fixed=i=>manual || i===last || locks[i];
  const [s0,p0,r0,n0]=requested.slice(1).map(Number);
  const factor=r=>2*r+5; // pitch + two standard dedenda (1.25 m each)
  function fits(q,d,r) {
    const outer=q*factor(r)+4*t*d;
    const bound=area-2*c;
    if(Number.isSafeInteger(outer) && (bound===Infinity||Number.isSafeInteger(2*bound*d)))
      return outer<=2*bound*d && (mode==="free" || (mode==="max"?outer<=2*limit*d:outer===2*limit*d));
    const full=BigInt(q)*BigInt(factor(r))+BigInt(4*t*d);
    if(bound!==Infinity && full>BigInt(bound)*BigInt(2*d))return false;
    return mode==="free" || (mode==="max"?full<=BigInt(2*limit*d):full===BigInt(2*limit*d));
  }
  function holes(q,d,s,p) {
    return 2*h*d < q*(2*s-5) && 2*b*d < q*(2*p-5) && (o+b)*d < q*(s+p);
  }
  const baseFailures=[...basic.checks, fits(q0,d0,r0), holes(q0,d0,s0,p0)];
  // Preserve a valid user design. When repairing a design, prefer fewer
  // undercut-prone members before comparing changes to the starting set.
  const strategy=options.strategy || "balanced";
  const excluded=options.exclude || [];
  let bestDistance;
  const keep=!goal && baseFailures.every(Boolean) && strategy==="balanced" && !excluded.length;
  const standard=metricModules.map(m=>Math.round(m*U));
  const standardSet=new Set(standard);
  const byDistance=standard.slice().sort((a,b)=>Math.abs(a*d0-q0)-Math.abs(b*d0-q0));
  let best, bestCost=Infinity, bestRisk=Infinity, bestMiss=Infinity;
  const cost=(v,orig)=>v===orig?0:1+Math.abs(v-orig)/orig;
  const hold=i=>keep || fixed(i);
  for (let s=hold(1)?s0:3;s<=(hold(1)?s0:234);s++) {
    const start=hold(2)?p0:3;
    for(let p=start;p<=(hold(2)?p0:(240-s)/2);p++){
      const r=s+2*p;
      if(r>240 || (hold(3)&&r!==r0)) continue;
      const risk=Number(s<18)+Number(p<18);
      const distance=goal?ratioDistance(goal,s+r,s):null;
      const order=goal?compareDistance(distance,bestDistance):0;
      if(order>0 || (order===0 && risk>bestRisk))continue;
      const base=cost(s,s0)+cost(p,p0)+cost(r,r0);
      if(order===0 && risk===bestRisk && bestMiss===0 && base>=bestCost)continue;
      const eligible=(q,d)=>q>=d*U/100 && q<=100*d*U && fits(q,d,r) && holes(q,d,s,p);
      function consider(q,d){
        if(!eligible(q,d))return;
        const m=q/d/U, isStandard=standardSet.has(q/d);
        if(strategy==="standard"&&!isStandard)return;
        const miss=strategy==="target" && mode!=="free" ?
          Math.abs(2*limit*d-q*factor(r)-4*t*d)/(2*d*U):0;
        const score=base+cost(m,m0)+(isStandard?0:0.12);
        for(let n=hold(4)?n0:2;n<=(hold(4)?n0:12);n++){
          if((s+r)%n || (s+p)*Math.sin(Math.PI/n)<=p+2+1e-10)continue;
          const total=score+cost(n,n0);
          if((!goal || compareDistance(distance,bestDistance)===0) && risk===bestRisk && (miss>bestMiss || (miss===bestMiss && total>=bestCost))) continue;
          if(excluded.some(a=>a.s===s && a.p===p && a.n===n && a.m===m))continue;
          bestDistance=distance; bestRisk=risk; bestCost=total; bestMiss=miss;
          best={q,d,m,s,p,r,n};
        }
      }
      consider(q0,d0);
      if(hold(0))continue;
      if(mode!=="free" || area!==Infinity){
        const maxOuter=mode==="exact"?limit:Math.min(mode==="free"?Infinity:limit,area-2*c);
        const top=2*maxOuter-4*t;
        consider(top,factor(r));
        if(mode==="exact")continue;
      }
      if(!holes(q0,d0,s,p)){
        consider(Math.max(U/100,Math.floor(Math.max(2*h/(2*s-5),2*b/(2*p-5),(o+b)/(s+p)))+1),1);
      }
      // Nearest eligible catalogue module, plus runners-up on comparison.
      let remaining=1+excluded.length;
      for(const q of byDistance){
        if(!eligible(q,1))continue;
        consider(q,1);
        if(!--remaining)break;
      }
    }
  }
  if(!best)return {failures:baseFailures,basic,required:basic.required,
    requestedOuter:(q0*factor(r0)+4*t*d0)/(2*d0*U)};
  const {q,d,m,s,p,r,n}=best;
  const outer=(q*factor(r)+4*t*d)/(2*d*U);
  const chosen=[m,s,p,r,n];
  return {...planetary(chosen),...(goal?ratioSummary(goal,bestDistance):{}),chosen,exactModule:[q,d],outer,space:outer+2*c/U,wall:t/U,
    clearance:c/U,bores:[h/U,b/U,o/U],initialChecks:baseFailures,
    changed:chosen.map((v,i)=>v!==Number(requested[i]))};
}
function findPlanetRatios(values,options,count=3){
  const choices=[];
  while(choices.length<count){
    const result=fitPlanet(values,{...options,exclude:[...(options.exclude??[]),...choices]});
    if(!result.valid)break;
    choices.push(result);
  }
  return choices;
}

// Versioned planet jobs are deliberately separate from legacy spur and measurement jobs.
// Store the exact module as an integer fraction, not its localized display string.
const planetSizes=["target","wall","clearance","shaft","pin","output"];
const planetFormat="disli.planet/1";
function readPlanetJob(raw,fromLibrary=false){
  const reject=()=>{throw Error(english?"Invalid or unsupported planet project.":"Planet projesi geçersiz veya sürümü desteklenmiyor.")};
  if(typeof raw!=="string" || raw.length>8192)reject();
  let job;
  try{job=JSON.parse(raw.replace(/^\uFEFF/,""))}catch{reject()}
  const fields=["schema","name","teeth","module","sizes","locks","mode","manual"];
  if(fromLibrary && Object.prototype.hasOwnProperty.call(job??{},"ratio")){
    if(!validTargetSettings(job.ratio,true))reject();
    fields.push("ratio");
  }
  const list=(a,n,valid)=>Array.isArray(a)&&a.length===n&&a.every(valid);
  if(!job || job.schema!==planetFormat || fieldCount(raw)!==fields.length ||
     !fields.every(k=>Object.prototype.hasOwnProperty.call(job,k)) ||
     typeof job.name!=="string" || !job.name.trim() || job.name.length>80 || /[\u0000-\u001f]/.test(job.name) ||
     !list(job.teeth,4,v=>typeof v==="string" && /^\d{1,3}$/.test(v)) ||
     !list(job.module,2,v=>typeof v==="string" && /^\d{1,14}$/.test(v)) ||
     !list(job.locks,5,v=>typeof v==="boolean") || typeof job.manual!=="boolean" ||
     !["free","max","exact"].includes(job.mode) ||
     !list(job.sizes,6,v=>typeof v==="string" && v.length<=18 && Number.isSafeInteger(planetUnits(v))))reject();
  const [q,d]=job.module.map(Number);
  if(d<1 || d>485 || q<1 || q>100*d*planetUnit || q<d*planetUnit/100)reject();
  const opts={manual:true,mode:job.mode,exactModule:[q,d]};
  planetSizes.forEach((k,i)=>opts[k]=job.sizes[i]);
  if(planetUnits(opts.target)<=0 || planetUnits(opts.target)>8000*planetUnit ||
    !fitPlanet([q/d/planetUnit,...job.teeth],opts).valid)reject();
  return job;
}

function setupPlanetLibrary(doc,get,tx,snapshot,restore){
  const prefix="disli.planet.v1.";
  const name=get("name"), list=get("saved"), status=get("status");
  const say=message=>{status.textContent=message};
  const unavailable=tx("Kitaplığa yazılamadı. .gearjob olarak dışa aktarabilirsiniz.","Storage unavailable. Export a .gearjob instead.");
  const changed=tx("Kayıt değişti. Yeniden seçin.","Record changed. Select it again.");
  let rows=[];
  function scan(){
    const entries=[];
    let damaged=0;
    for(const key of Object.keys(localStorage).filter(k=>k.startsWith(prefix))){
      const raw=localStorage.getItem(key);
      try{entries.push({key,raw,job:readPlanetJob(raw,true)})}
      catch{damaged++}
    }
    return {entries,damaged};
  }
  function refresh(preferred=""){
    list.replaceChildren();
    rows=[];
    try{
      const {entries,damaged}=scan();
      rows=entries.filter(row=>searchKey(row.job.name).includes(searchKey(get("search").value)))
        .sort((a,b)=>a.job.name.localeCompare(b.job.name,locale));
      list.add(new Option(tx("Kayıt seçin","Select a project")+" ("+rows.length+")",""));
      for(const {job,key} of rows)list.add(new Option(job.name+" · "+job.teeth.slice(0,3).join("/")+" × "+job.teeth[3],key));
      list.value=rows.some(row=>row.key===preferred)?preferred:"";
      get("damaged").textContent=damaged?tx("Okunamayan kayıtlar korundu.","Unreadable records preserved."):"";
    }catch{say(unavailable)}
  }
  function selected(){
    const entry=rows.find(row=>row.key===list.value);
    if(!entry){say(tx("Önce bir kayıt seçin.","Select a project first."));return}
    try{
      if(localStorage.getItem(entry.key)===entry.raw)return entry;
      refresh();say(changed);
    }catch{say(unavailable)}
  }
  async function write(job,remove){
    try{
      if(!navigator.locks?.request)throw Error();
      await navigator.locks.request(prefix,()=>{
        if(remove){
          if(localStorage.getItem(remove.key)!==remove.raw){refresh();say(changed);return}
          localStorage.removeItem(remove.key);
          if(localStorage.getItem(remove.key)!==null)throw Error();
          refresh();say(tx("Kayıt silindi.","Project deleted."));return;
        }
        const raw=JSON.stringify(job);
        readPlanetJob(raw,true);
        if(scan().entries.some(e=>searchKey(e.job.name)===searchKey(job.name))){
          say(tx("Bu ad kullanılıyor. Yeni bir ad seçin.","Name in use. Choose a new name."));return;
        }
        const key=prefix+Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-");
        if(localStorage.getItem(key)!==null)throw Error();
        localStorage.setItem(key,raw);
        if(localStorage.getItem(key)!==raw)throw Error();
        get("search").value="";
        refresh(key);say(job.name+tx(" kaydedildi."," saved."));
      });
    }catch{say(unavailable)}
  }
  get("save").onclick=()=>{
    if(!name.value.trim()){name.focus();say(tx("Proje adı girin.","Enter a project name."));return}
    write(snapshot());
  };
  get("export").onclick=()=>{
    const data=JSON.stringify(snapshot(false),null,2);
    try{readPlanetJob(data);saveGearJob(doc,data)}
    catch{say(tx("Dışa aktarılamadı. Ölçüleri kontrol edin.","Cannot export. Check dimensions."))}
  };
  get("open").onclick=()=>{const entry=selected();if(entry){restore(entry.job);say(tx("Proje açıldı.","Project opened."))}};
  get("delete").onclick=()=>{
    const entry=selected();
    if(entry && window.confirm(entry.job.name+tx(" silinsin mi?"," — delete project?")))write(null,entry);
  };
  get("search").oninput=()=>refresh();
  get("library").ontoggle=()=>{if(get("library").open)refresh(list.value)};
  window.addEventListener("storage",e=>{if(e.key===null||e.key.startsWith(prefix)){refresh();say(changed)}});
  const openFile=raw=>{
    const job=readPlanetJob(raw);
    restore(job);
    location.hash="planet";
    say(tx("Dosya açıldı. Kitaplığa eklemek için kaydedin.","File opened. Save to keep a local copy."));
  };
  get("import").onchange=()=>{
    const file=get("import").files[0];get("import").value="";
    if(!file)return;
    const error=()=>say(tx("Geçerli bir planet .gearjob dosyası seçin.","Select a valid planet .gearjob file."));
    if(file.size>8192)return error();
    const reader=new FileReader();
    reader.onerror=error;
    reader.onload=()=>{try{openFile(reader.result)}catch{error()}};
    reader.readAsText(file);
  };
  refresh();
  return openFile;
}

if (typeof document !== "undefined") {
  if (window.AndroidGearFiles && window.AndroidGearFiles.setEnglish) window.AndroidGearFiles.setEnglish(english);
  setupLanguage(document);
  setupNavigation(document);
  setupCalculator(document);
  setupMeasurement(document);
  const planet=setupPlanet(document);
  const pairTarget=setupPairTarget(document);
  setupProjects(document,planet.openFile,pairTarget);
  const targets={pair:pairTarget,pg:planet.ratioTool};
  document.setRatioGoal=(kind,goal,rpm)=>targets[kind]?.setFromTool?.(goal,rpm)??false;
  document.getRatioInputRpm=kind=>targets[kind]?.inputRpm?.()??null;
  document.calculateRatioSpeeds=calculateRatioSpeeds;
  installBounds(document);
  document.getElementById("startup-help").hidden = true;
  if (document.currentScript && document.currentScript.src && !window.AndroidGearFiles && !window.chrome?.webview && location.protocol !== "file:" && "serviceWorker" in navigator) {
    const manifest = document.createElement("link");
    manifest.rel = "manifest";
    manifest.href = "manifest.webmanifest";
    document.head.appendChild(manifest);
    navigator.serviceWorker.register("./sw.js").catch(() => {
      document.getElementById("project-status").textContent = tr("Çevrimdışı çalışma etkinleştirilemedi.");
    });
  }
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { allowedNumber, inputBounds,findPairRatio,findPairRatios,findPlanetRatios,calculateRatioSpeeds, ratioParts, readPlanetJob, fitPlanet, planetary, calculateGearPair, createCsv, parseDecimal, parseTeeth, measureGear, createGearJob, formatMeasurement,
    formatResult, diagramNote, renderDiagram, saveGearJob, readGearJob, searchKey, duplicateTitle, savedJob };
}

// Simple spur set, unshifted standard teeth. KHK Internal Gears, p. 2,
// gear tooth conditions for planetary mechanisms. Dimensions are in mm.
function planetary(input) {
  const values = input.map(x => String(x).trim());
  const [m,s,p,r,n] = values.map((x,i) => i ? (/^\d+$/.test(x) ? +x : NaN) : parseDecimal(x));
  const bounds = [[0.01,100],[3,240],[3,240],[3,240],[2,12]];
  const invalid = [m,s,p,r,n].map((v,i) => !(v>=bounds[i][0] && v<=bounds[i][1]));
  if (invalid.some(Boolean)) return {invalid};
  const required = s+2*p;
  const radius = m*(s+p)/2;
  const spacing = 2*radius*Math.sin(Math.PI/n);
  const outside = m*(p+2);
  const gap = spacing-outside;
  const checks = [r===required,(s+r)%n===0,gap>1e-10*m];
  return {m,s,p,r,n,checks,valid:checks.every(Boolean),required,radius,spacing,outside,
    gap:Math.abs(gap)<1e-10*m?0:gap,angle:360/n,diameters:[m*s,m*p,m*r],
    ratio:checks.every(Boolean)?1+r/s:null};
}

// Pitch radii in module units. Sample the flanks for display only.
// For the ring, the profile describes the cut-away spaces between teeth.
function planetOutline(z,internal=false) {
  const R=z/2, base=R*Math.cos(Math.PI/9);
  const low=R-(internal?1:1.25), high=R+(internal?1.25:1);
  const step=2*Math.PI/z, half=r=>Math.max(0.002,step/4+involuteAt(R/base)-involuteAt(Math.max(1,r/base)));
  const pts=[];
  const at=(r,a)=>pts.push((r*Math.cos(a)).toFixed(4)+" "+(r*Math.sin(a)).toFixed(4));
  for(let i=0;i<z;i++){
    const a=i*step;
    at(low,a-step/2);
    at(low,a-half(low));
    for(let j=0;j<=5;j++){
      const r=high-(high-Math.max(base,low))*(5-j)/5;
      at(r,a-half(r));
    }
    at(high,a);
    for(let j=5;j>=0;j--){
      const r=high-(high-Math.max(base,low))*(5-j)/5;
      at(r,a+half(r));
    }
    at(low,a+half(low));
  }
  return "M"+pts.join("L")+"Z";
}

// Pointer capture keeps the angular increment continuous across the ±180° seam.
function spinControl(svg, start) {
  let drag;
  const point=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  svg.onpointerdown=e=>{
    if(e.button!==0 || !e.isPrimary)return;
    const pos=point(e);
    drag={...start(pos),pos,id:e.pointerId};
    svg.setPointerCapture(e.pointerId);
  };
  function advance(e){
    if(!drag || drag.id!==e.pointerId)return;
    const {x,y,pos,turn}=drag,next=point(e);
    const a=pos.x-x,b=pos.y-y,c=next.x-x,d=next.y-y;
    if((a||b)&&(c||d))turn(Math.atan2(a*d-b*c,a*c+b*d)*180/Math.PI);
    drag.pos=next;
  }
  svg.onpointermove=e=>{
    if(!drag || !e.buttons)return;
    const samples=e.getCoalescedEvents?.();
    if(samples?.length)for(const sample of samples)advance(sample);
    else advance(e);
  };
  svg.onpointerup=e=>{advance(e);if(e.pointerId===drag?.id)drag=null};
  svg.onlostpointercapture=svg.onpointercancel=e=>{if(e.pointerId===drag?.id)drag=null};
}

function spinPair(svg,x1,x2,y,ratio) {
  let angle=0;
  svg.gearTurn=delta=>{
    angle+=delta;
    svg.querySelectorAll(".spin-wheel").forEach((g,i)=>g.setAttribute("transform","rotate("+(i?-angle*ratio:angle)+")"));
  };
  spinControl(svg,point=>{
    const second=Math.abs(point.x-x1)>Math.abs(point.x-x2);
    return {x:second?x2:x1,y,turn:delta=>svg.gearTurn(second?-delta/ratio:delta)};
  });
}

function planetDrawing(model,guides,zoom) {
  const {s,p,r,n,angle,checks}=model;
  const cx=(s+p)/2, rim=model.outer/(2*model.m);
  const extent=Math.max(rim,cx+p/2+1)*1.13/zoom;
  const circle=(a,cls)=>`<circle r="${a}" class="${cls}"/>`;
  const hub=cls=>circle(model.bores[cls==="pg-sun"?0:1]/(2*model.m),"pg-hole");
  const wheel=(z,cls)=>`<path class="${cls}" d="${planetOutline(z)}"/>`+hub(cls)+
    (guides?circle(z/2,"pg-pitch"):"");
  const orbit=guides?circle(cx,"pg-orbit"):"";
  // Align the first planet at -90°. Equal spacing then preserves phase on all pins.
  const ringPhase=((p%2?0:180)-90*(s+r))/r;
  const planets=Array.from({length:n},(_,i)=>{
    const a=i*angle-90;
    const phase=(s*a+180*(p-1))/p;
    return `<g transform="rotate(${a}) translate(${cx} 0) rotate(${phase})"><use href="#pg-gear"/></g>`;
  }).join("");
  return `<svg viewBox="${-extent} ${-extent} ${2*extent} ${2*extent}" aria-hidden="true">
    <defs><g id="pg-gear">${wheel(p,"pg-blue")}</g></defs>
    <path class="pg-ring" fill-rule="evenodd" transform="rotate(${ringPhase})"
      d="M${-rim} 0a${rim} ${rim} 0 1 0 ${2*rim} 0a${rim} ${rim} 0 1 0 ${-2*rim} 0Z${planetOutline(r,true)}"/>
    ${guides?circle(r/2,"pg-pitch"):""}
    ${orbit}<g id="pg-driver">${wheel(s,"pg-sun")}</g><g id="pg-carrier">${planets}
      <g class="pg-arms">${Array.from({length:n},(_,i)=>`<path transform="rotate(${i*angle-90})" d="M0 0H${cx}" stroke-width="${Math.min(p,s)*.23}"/>`).join("")}</g></g>
    ${circle(model.bores[2]/(2*model.m),"pg-output")}
    ${!checks[2]?Array.from({length:n},(_,i)=>`<g transform="rotate(${i*angle-90}) translate(${cx} 0)">${circle(p/2+1,"pg-collision")}</g>`).join(""):""}
  </svg>`;
}

function setupPlanet(doc) {
  const root=doc.getElementById("planet");
  const tx=(tr,en)=>english?en:tr;
  const names=[tx("Modül","Module"),tx("Güneş diş sayısı","Sun teeth"),tx("Planet diş sayısı","Planet teeth"),
    tx("Halka diş sayısı","Ring teeth"),tx("Planet adedi","Planet count")];
  const colors=["","sun","blue","ring",""];
  const defaults=[2,20,20,60,4];
  const fmt=n=>n.toLocaleString(english?"en-US":"tr-TR",{maximumFractionDigits:4,useGrouping:false});
  const icon=i=>`<i class="pg-dot pg-${colors[i]}"></i>`;
  const fields=names.map((name,i)=>`<div class="pg-field">
    <label class="pg-lock"><input type="checkbox" id="pg-lock-${i}" aria-label="${name} · ${tx("Kilitle","Lock")}">${tx("Sabit","Lock")}</label>
    <label for="pg-${i}">${colors[i]?icon(i):""}${name}</label>
    <div><button type="button" data-step="-1" aria-label="${name} −">−</button>
    <input id="pg-${i}" value="${defaults[i]}" inputmode="${i?"numeric":"decimal"}" maxlength="12" autocomplete="off">
    ${i?"":"<span>mm</span>"}<button type="button" data-step="1" aria-label="${name} +">+</button></div>
    <small id="pg-error-${i}"></small>
  </div>`).join("");
  root.innerHTML=`<div class="pg-head"><h1 id="planet-title">${tx("Planet dişli sistemi","Planetary gear set")}</h1>
    <span>v3.6.1</span></div>
  <div class="pg-toolbar">
    <details id="pg-library">
      <summary>${tx("Planet projelerim","Planet projects")}</summary>
      <div class="pg-files panel">
        <div>
          <input id="pg-name" maxlength="80" aria-label="${tx("Proje adı","Project name")}" placeholder="${tx("Proje adı","Project name")}">
          <button id="pg-save">${tx("Yeni kayıt","Save as new")}</button>
          <button id="pg-export">${tx("Dışa aktar","Export")} .gearjob</button>
          <label>${tx("Dosya aç","Import")}<input id="pg-import" type="file" accept=".gearjob,application/octet-stream,application/json"></label>
        </div>
        <div>
          <input id="pg-search" type="search" aria-label="${tx("Proje ara","Search projects")}" placeholder="${tx("Proje ara","Search projects")}">
          <select id="pg-saved" aria-label="${tx("Kayıtlı planetler","Saved planets")}"></select>
          <button id="pg-open">${tx("Aç","Open")}</button>
          <button id="pg-delete">${tx("Sil","Delete")}</button>
        </div>
        <small id="pg-damaged"></small><span id="pg-status" role="status"></span>
      </div>
    </details>
    <button id="pg-undo">↶ ${tx("Geri al","Undo")}</button>
    <button id="pg-redo">↷ ${tx("Yinele","Redo")}</button>
  </div>
  <div class="pg-layout">
    <section class="panel pg-input"><div class="pg-row"><h2>${tx("Ölçüler","Parameters")}</h2>
      <button id="pg-reset" type="button">↺ ${tx("Sıfırla","Reset")}</button></div>
      <div class="pg-controls">
        <label class="pg-auto"><input id="pg-auto" type="checkbox" checked> ${tx("Otomatik Ayarla","Auto adjust")}</label>
        <label for="pg-mode">${tx("Halka dış çapı","Ring outside diameter")} · mm</label>
        <div class="pg-target">
          <select id="pg-mode">
            <option value="free">${tx("Sınırsız","Unrestricted")}</option>
            <option value="max">${tx("En fazla","At most")}</option>
            <option value="exact">${tx("Tam","Exact")}</option>
          </select>
          <input id="pg-target" aria-label="${tx("Hedef çap (mm)","Target diameter (mm)")}" inputmode="decimal" value="50" disabled>
        </div>
      </div>
      ${fields}
      <details class="pg-options"><summary>${tx("İleri ayarlar","Advanced settings")}</summary>
        <label><input type="checkbox" id="pg-manual"> ${tx("Elle düzenle","Manual adjustment")}</label>
        ${[tx("Halka eti","Rim wall"),tx("Tek yan boşluk","Radial allowance"),tx("Güneş mili Ø","Sun bore Ø"),tx("Planet pimi Ø","Pin bore Ø"),tx("Taşıyıcı çıkışı Ø","Output bore Ø")].map((label,i)=>
          `<label>${label} (mm)<input id="pg-${["wall","clearance","shaft","pin","output"][i]}" inputmode="decimal" value="${[2,0,6,4,8][i]}"></label>`).join("")}
        <small>${tx("Kesikli merkez dairesi, ayrı düzlemdeki taşıyıcı çıkışıdır. Hedefe montaj boşluğu dahil edilmez. Otomatik modül en çok 9 ondalıkla gösterilir.","The dashed centre is the output on a separate plane. The target excludes the radial allowance. Auto module shown to 9 decimals.")}</small>
      </details>
      <div class="pg-type">${tx("Düz dişli · 20° basınç açısı","Spur gears · 20° pressure angle")}<br>${tx("Profil kaydırması yok","No profile shift")}</div>
    </section>
    <section class="panel pg-canvas">
      <div class="pg-row drawing-header"><h2>${tx("Önizleme","Preview")}</h2><div class="zoom" role="group" aria-label="${tx("Şema ölçeği","Diagram scale")}">
        <button id="pg-out" aria-label="${tx("Uzaklaştır","Zoom out")}">−</button>
        <button id="pg-fit" title="${tx("Sığdır","Fit")}">100%</button>
        <button id="pg-in" aria-label="${tx("Yakınlaştır","Zoom in")}">+</button></div>
        <button class="export-button" id="pg-play">▶ ${tx("Oynat","Play")}</button></div>
      <div class="pg-stage"><div id="pg-note" role="status"></div><div id="pg-art" role="img"></div></div>
      <div class="pg-motion">
        <button id="pg-reverse" aria-pressed="false" title="${tx("Yönü değiştir","Reverse direction")}">↻</button>
        <select id="pg-speed" aria-label="${tx("Dönüş hızı","Speed")}">
          <option value=".25">0.25×</option><option value=".5">0.5×</option><option value="1" selected>1×</option><option value="2">2×</option>
        </select>
        <button id="pg-dock" aria-pressed="false">${tx("Üste sabitle","Pin")}</button>
        <button id="pg-full" aria-pressed="false" title="${tx("Tam ekran","Full screen")}">⛶</button>
      </div>
      <div class="pg-legend">${[tx("Güneş","Sun"),tx("Planet","Planet"),tx("Halka","Ring")].map((n,i)=>`<span>${icon(i+1)}${n}</span>`).join("")}
        <label><input type="checkbox" id="pg-arms"> ${tx("Taşıyıcı","Carrier")}</label>
        <label><input type="checkbox" id="pg-guides" checked> ${tx("Bölüm daireleri","Pitch circles")}</label>
      </div>
    </section>
    <div class="pg-side">
      <section class="panel"><h2>${tx("Aktarım oranı","Reduction ratio")}</h2>
        <strong id="pg-ratio" aria-live="polite"></strong>
        <div class="pg-config">${tx("Güneş giriş · Taşıyıcı çıkış","Sun input · Carrier output")}<br>${tx("Halka sabit","Ring fixed")}</div>
        <dl id="pg-stats"></dl>
        <details id="pg-compare"><summary>${tx("Düzenleri karşılaştır","Compare designs")}</summary><div id="pg-choices"></div></details>
      </section>
      <section class="panel"><h2>${tx("Yerleşim kontrolleri","Assembly checks")}</h2><div id="pg-checks" role="status"></div></section>
    </div>
  </div>
  <p class="pg-foot">${tx("Dış Ø = bölüm Ø + 2,5 × modül + 2 × halka eti. Diş profili ve taşıyıcı temsilidir. Üretim toleransları kontrol edilmedi.",
  "Outside Ø = pitch Ø + 2.5 × module + twice the wall. Tooth and carrier schematic only. Manufacturing tolerances unchecked.")}</p>`;
  const get=id=>doc.getElementById("pg-"+id);
  const inputs=defaults.map((_,i)=>get(i));
  const keys=planetSizes;
  const all=inputs.concat(keys.map(get));
  const art=get("art");
  const precise=n=>n.toLocaleString(english?"en-US":"tr-TR",{maximumFractionDigits:9,useGrouping:false});
  const reasons=[tx("Eşmerkezlilik","Concentricity"),tx("Eşit aralıklı montaj","Equal spacing"),
    tx("Planetlerin sığması","Planet spacing"),tx("Halka dış çapı","Ring outside diameter"),tx("Deliklerin sığması","Bore fit")];
  let zoom=1, angle=0, model, stale=false, exactModule, editing;
  let frame,previousTime,turnScene,direction=1;
  const canvas=root.querySelector(".pg-canvas");
  function stop(){
    cancelAnimationFrame(frame);
    frame=previousTime=null;
    get("play").textContent="▶ "+tx("Oynat","Play");
  }
  function animate(time){
    if(doc.hidden || root.hidden || stale){stop();return}
    const dt=previousTime==null?0:Math.min(80,time-previousTime);
    previousTime=time;
    turnScene(direction*dt*(doc.rpmAnimationRate?.("pg")??.09)*Number(get("speed").value));
    frame=requestAnimationFrame(animate);
  }
  get("play").onclick=()=>{
    if(frame!=null){stop();return}
    get("play").textContent="Ⅱ "+tx("Duraklat","Pause");
    frame=requestAnimationFrame(animate);
  };
  get("reverse").onclick=()=>{
    direction*=-1;
    get("reverse").textContent=direction>0?"↻":"↺";
    get("reverse").setAttribute("aria-pressed",direction<0);
  };
  get("arms").onchange=()=>canvas.classList.toggle("show-arms",get("arms").checked);
  art.addEventListener("pointerdown",stop,true);
  get("dock").onclick=()=>{
    const pinned=canvas.classList.toggle("pg-pinned");
    get("dock").setAttribute("aria-pressed",pinned);
    get("dock").textContent=pinned?tx("Bırak","Unpin"):tx("Üste sabitle","Pin");
  };
  function expand(active){
    canvas.classList.toggle("pg-fullscreen",active);
    doc.body.classList.toggle("pg-expanded",active);
    get("full").textContent=active?"✕":"⛶";
    get("full").setAttribute("aria-pressed",active);
    get("full").title=active?tx("Kapat","Close"):tx("Tam ekran","Full screen");
  }
  get("full").onclick=async()=>{
    if(canvas.classList.contains("pg-fullscreen")){
      if(doc.fullscreenElement===canvas)await doc.exitFullscreen();
      expand(false);return;
    }
    expand(true);
    try{await canvas.requestFullscreen()}catch{/* WebView uses the fixed viewport fallback. */}
  };
  doc.addEventListener("fullscreenchange",()=>expand(doc.fullscreenElement===canvas));
  doc.addEventListener("keydown",e=>{if(e.key==="Escape")expand(false)});
  window.addEventListener("hashchange",()=>{if(root.hidden){stop();expand(false)}});
  window.addEventListener("hostpause",stop);
  doc.addEventListener("visibilitychange",()=>{if(doc.hidden)stop()});
  const past=[],future=[];
  let restoring=false,currentState,coalescing,proposals;
  function snapshot(withTarget=true){
    const state={
      schema:planetFormat,name:get("name").value.trim()||tx("Planet sistemi","Planet set"),
      teeth:model.chosen.slice(1).map(String),module:model.exactModule.map(String),
      sizes:keys.map(k=>{
        const units=planetUnits(get(k).value);
        if(k==="target" && !(units>0 && units<=8000*planetUnit))return "50";
        return (units/planetUnit).toFixed(9).replace(/\.?0+$/,"");
      }),
      locks:inputs.map((_,i)=>get("lock-"+i).checked),mode:get("mode").value,manual:get("manual").checked
    };
    const ratio=withTarget?ratioTool.snapshot():undefined;
    if(ratio)state.ratio=ratio;
    return state;
  }
  function historyButtons(){
    get("undo").disabled=!stale && !past.length;
    get("redo").disabled=stale || !future.length;
    get("save").disabled=get("export").disabled=get("play").disabled=stale;
  }
  function remember(field){
    const next={...snapshot(false),name:get("name").value,last:lastEdited};
    if(!restoring && currentState && JSON.stringify(currentState)!==JSON.stringify(next)){
      if(!field || field!==coalescing)past.push(currentState);
      if(past.length>60)past.shift();
      future.length=0;
      coalescing=field;
    }
    currentState=next;
    historyButtons();
  }
  function restore(state,fromHistory=false){
    if(!fromHistory)ratioTool.restore();
    stop();
    coalescing=editing=null;
    exactModule=state.module.map(Number);
    const [q,d]=exactModule;
    inputs[0].value=precise(q/d/planetUnit);
    state.teeth.forEach((v,i)=>inputs[i+1].value=v);
    state.sizes.forEach((v,i)=>get(keys[i]).value=english?v:v.replace(".",","));
    state.locks.forEach((v,i)=>get("lock-"+i).checked=v);
    get("mode").value=state.mode;
    get("manual").checked=state.manual;
    get("auto").checked=!state.manual;
    get("name").value=state.name;
    restoring=fromHistory;
    try{update(state.last??-1)}
    finally{restoring=false}
    if(!fromHistory)ratioTool.restore(state.ratio);
  }
  get("undo").onclick=()=>{
    if(stale){restore(currentState,true);return}
    if(!past.length)return;
    future.push(currentState);restore(past.pop(),true);
  };
  get("redo").onclick=()=>{
    if(stale || !future.length)return;
    past.push(currentState);restore(future.pop(),true);
  };
  get("name").oninput=()=>{currentState.name=get("name").value;get("status").textContent=""};
  const openPlanetFile=setupPlanetLibrary(doc,get,tx,snapshot,restore);
  function compare(){
    const box=get("choices");
    box.replaceChildren();
    if(stale || !get("compare").open || !proposals)return;
    const {values,options}=proposals;
    const choices=[];
    const add=(result,title)=>{
      if(!result.valid)return;
      choices.push(result);
      const button=doc.createElement("button");
      button.disabled=result===model;
      const heading=doc.createElement("b");
      const standard=metricModules.includes(result.m);
      heading.textContent=title+(standard?" · "+tx("Standart","Standard"):"");
      const details=doc.createElement("span");
      details.textContent="m "+precise(result.m)+" · "+[result.s,result.p,result.r].join("/")+
        " × "+result.n+" · Ø "+fmt(result.outer)+" mm · "+fmt(result.ratio)+":1"+
        (Math.min(result.p,result.s)<18?tx(" · Kesilme riski"," · Undercut risk"):"");
      button.append(heading,details);
      button.onclick=()=>{
        exactModule=result.exactModule;
        result.chosen.forEach((v,i)=>inputs[i].value=precise(v));
        const last=options.last;
        update(last);
        get("note").textContent=tx("Seçilen düzen uygulandı. Geri alabilirsiniz.","Applied. You can undo this choice.");
      };
      box.append(button);
    };
    add(model,tx("Mevcut","Current"));
    for(const [strategy,title] of [["standard",tx("Katalog","Catalogue")],
      ["target",options.mode==="free"?tx("Yakın düzen","Nearby set"):tx("Hedefe yakın","Close to target")],
      ["balanced",tx("Dengeli","Balanced")]]){
      if(choices.length>=3)break;
      add(fitPlanet(values,{...options,strategy,exclude:choices}),title);
    }
    if(choices.length===1)box.append(tx("Bu sınırlarla başka öneri yok.","No further suggestions within these limits."));
  }
  get("compare").ontoggle=compare;
  function draw(){
    get("fit").textContent=Math.round(zoom*100)+"%";
    get("out").disabled=zoom<=.5;
    get("in").disabled=zoom>=2;
    const {s,p,r,n,ratio}=model;
    const previous=tx("Önceki geçerli sonuç","Previous valid result");
    art.setAttribute("aria-label",(stale?previous+" · ":"")+s+" / "+p+" / "+r+" · "+n+tx(" planet"," planets"));
    art.innerHTML=planetDrawing(model,get("guides").checked,zoom)+
      (stale?`<span class="pg-invalid">${previous}</span>`:"");
    const svg=art.querySelector("svg");
    function turn(delta){
      angle+=delta;
      const carrier=angle/ratio;
      get("driver").setAttribute("transform","rotate("+angle+")");
      get("carrier").setAttribute("transform","rotate("+carrier+")");
      for(const wheel of svg.querySelectorAll("use"))
        wheel.setAttribute("transform","rotate("+(-(angle-carrier)*s/p)+")");
    }
    turnScene=turn;
    turn(0);
    spinControl(svg,()=>({x:0,y:0,turn}));
  }

  // A free automatic axis may grow to fit a bore. With fixed geometry, reject
  // a bore that reaches a tooth root or the neighbouring output/pin circle.
  for(const key of ["shaft","pin","output"]){
    get(key).planetFits=text=>{
      if(!model||stale)return true;
      const fixed=i=>get("manual").checked||get("lock-"+i).checked;
      if(!fixed(0))return true;
      const [q,d]=model.exactModule;
      const value=planetUnits(text);
      if(key==="shaft")return !fixed(1)||2*value*d<q*(2*model.s-5);
      if(key==="pin"&&fixed(2)&&2*value*d>=q*(2*model.p-5))return false;
      const other=planetUnits(get(key==="output"?"pin":"output").value);
      return !fixed(1)||!fixed(2)||(value+other)*d<q*(model.s+model.p);
    };
  }
  function ratioOptions(){
    const settings={exactModule,mode:get("mode").value,locks:inputs.map((_,i)=>get("lock-"+i).checked)};
    keys.forEach(k=>settings[k]=get(k).value);
    return settings;
  }
  const ratioTool=targetPanel(doc,"pg",root.querySelector(".pg-controls"),options=>{
    return findPlanetRatios(inputs.map(el=>el.value),{...ratioOptions(),...options}).map(result=>({
      ...result,current:!stale && result.chosen.every((v,i)=>v===model.chosen[i]),risk:Math.min(result.s,result.p)<18
    }));
  },result=>{
    stop();
    exactModule=result.exactModule;
    result.chosen.forEach((v,i)=>inputs[i].value=precise(v));
    update();
  },()=>[inputs.map(el=>el.value),ratioOptions(),stale,model?.chosen],()=>stale?null:model?.ratio);
  get("ratio-teeth").addEventListener("click",()=>{if(stale)update()});
  function updateSteps(){
    inputs.forEach((field,i)=>{
      const v=parseDecimal(field.value);
      for(const btn of field.parentElement.querySelectorAll("button[data-step]")){
        const next=precise(v+Number(btn.dataset.step)*(i?1:.25));
        btn.disabled=!allowedNumber(next,inputBounds[field.id]);
        if(btn.disabled || get("manual").checked || stale || i===0 || i===4)continue;
        // Concentricity alone imposes tighter physical bounds than the storage format.
        const lo=[0,3,3,9],hi=[0,234,118,240];
        if(+next<lo[i]||+next>hi[i])btn.disabled=true;
      }
    });
  }

  let lastEdited=-1;
  function update(last=-1,field=null){
    lastEdited=last;
    // Re-evaluate the whole edit against its starting point, not a half-typed number.
    if(!field || editing?.field!==field)
      editing={field,values:inputs.map(e=>e.value),exactModule};
    const values=editing.values.slice();
    if(last>=0)values[last]=inputs[last].value;
    const mode=get("mode").value,manual=!get("auto").checked;
    get("target").disabled=mode==="free";
    const locks=inputs.map((_,i)=>get("lock-"+i).checked);
    const options={mode,locks,last,manual,exactModule:last===0 && field?null:editing.exactModule};
    keys.forEach(k=>options[k]=get(k).value);
    const previewOnly=ratioTool.active() && !restoring;
    const d=fitPlanet(values,previewOnly?{...options,manual:true,envelope:ratioTool.limit()}:options);
    const note=get("note");
    get("status").textContent="";
    stale=!d.chosen;
    note.classList.toggle("pg-warning",stale);
    all.forEach((e,i)=>{
      const bad=!!d.invalid?.[i];
      e.setAttribute("aria-invalid",String(bad));
      if(i<5)get("error-"+i).textContent=!bad?"":i===0?tx("0,01–100 mm girin.","Enter 0.01–100 mm."):
        (i===4?"2–12":"3–240")+tx(" arasında tam sayı girin."," • enter a whole number.");
    });
    get("compare").hidden=stale||manual;
    proposals={values,options};
    if(stale){
      if(last===0)exactModule=null;
      stop();historyButtons();updateSteps();ratioTool.refresh();
      get("ratio").textContent="—";
      get("stats").textContent="";
      const errors=[];
      if(previewOnly){
        const offer=!get("ratio-apply").hidden;
        note.textContent=offer?tx("Öneriyi uygulayın veya ölçüleri değiştirin.","Apply the suggestion or change dimensions."):
          tx("Alanı ve kilitleri kontrol edin.","Check the envelope and locks.");
        get("checks").textContent=note.textContent;
        draw();
        return;
      }
      if(d.invalid){
        if(d.invalid.slice(6).some(Boolean))root.querySelector(".pg-options").open=true;
        errors.push(tx("İşaretli değerleri düzeltin. Hedef 0–8000, diğer ölçüler 0–1000 mm. Et ve hedef sıfır olamaz. En çok 9 ondalık basamak.","Check highlighted values. Target 0–8000, other sizes 0–1000 mm. Positive wall and target required. Up to 9 decimals."));
      }else{
        const b=d.basic;
        if(!d.failures[0])errors.push(tx("Halka = güneş + 2 × planet. Gereken diş: ","Ring = sun + 2 × planet. Required teeth: ")+b.required);
        if(!d.failures[1])errors.push(tx("Güneş ve halka toplamı planet adedine tam bölünmeli.","The tooth sum must divide evenly by planet count."));
        if(!d.failures[2])errors.push(tx("Planetler temas ediyor. Adedi azaltın.","Planets touch or overlap. Reduce count."));
        if(!d.failures[3])errors.push(tx("Dış çap hedefe uymuyor. Hedefi değiştirin veya modülü serbest bırakın.","Outside diameter misses target. Change target or unlock module."));
        if(!d.failures[4])errors.push(tx("Delikleri küçültün veya modülü büyütün.","Reduce bores or increase module."));
        if(!manual && !d.failures[3] && planetUnits(options.target)<=2*planetUnits(options.wall)){
          errors.unshift(tx("Hedef, halka etinin iki katından büyük olmalı.","Target must exceed twice the rim wall."));
        }
        if(!manual && locks.some(Boolean)){
          const free=fitPlanet(values,{...options,locks:[]});
          if(free.chosen) errors.unshift(tx("Şu kilitleri açın: ","Unlock: ")+names.filter((_,i)=>locks[i]&&free.changed[i]).join(", ")+".");
        }
      }
      note.textContent=tx("Çözüm yok. ","No solution. ")+errors.join(" ");
      get("checks").textContent=note.textContent;
      note.textContent=tx("Çözüm yok. ","No solution. ")+errors[0];
      draw();
      return;
    }
    model=d;
    exactModule=d.exactModule;
    const changes=[];
    d.changed.forEach((changed,i)=>{
      if(i!==last)inputs[i].value=changed?precise(d.chosen[i]):values[i];
      if(changed)changes.push(names[i]+" "+values[i]+" → "+inputs[i].value);
    });
    const why=reasons.filter((_,i)=>!d.initialChecks[i]);
    if(d.changed[0] && metricModules.includes(d.m))why.push(tx("standart modül","standard module"));
    if(d.changed[4] && d.n<Number(values[4]) && !d.initialChecks[2])
      why.splice(0,why.length,values[4]+tx(" planet sığmadı"," planets did not fit"));
    note.textContent=changes.length?(why.join(", ")||tx("Yerleşim","Layout"))+" · "+changes.join(" · "):
      tx("Döndürmek için çizimi sürükleyin.","Drag the drawing to rotate.");
    get("ratio").textContent=fmt(d.ratio)+" : 1";
    const {s,p,r,n,angle:step,radius,gap,diameters}=d;
    const metrics=[
      [tx("Güneş Ø","Sun Ø"),diameters[0]],[tx("Planet Ø","Planet Ø"),diameters[1]],
      [tx("Halka Ø","Ring Ø"),diameters[2]],[tx("Yörünge yarıçapı","Orbit radius"),radius]];
    const row=(name,value,id="")=>`<div><dt>${name}</dt><dd id="pg-${id}">${precise(value)} mm</dd></div>`;
    get("stats").innerHTML=row(tx("Fiziksel dış Ø","Outside Ø"),d.outer,"outer")+
      row(tx("Gereken alan Ø","Envelope Ø"),d.space,"space")+
      `<dt class="pg-caption">${tx("Bölüm çapları","Pitch diameters")}</dt>`+
      metrics.map(([name,v],i)=>row((i<3?icon(i+1):"")+name,v,"dim-"+i)).join("");
    const notes=[
      [reasons[0],r+" = "+s+" + 2 × "+p],
      [reasons[1],fmt(step)+"° · ("+s+" + "+r+") / "+n+" = "+(s+r)/n],
      [tx("Planetler arası boşluk","Planet clearance"),(gap<.0001?"< "+fmt(.0001):fmt(gap))+" mm"]];
    get("checks").innerHTML=notes.map(([name,note])=>`<div class="pg-check">
      <b>✓</b><div>${name}<small>${note}</small></div></div>`).join("")+
      (Math.min(s,p)<18?`<small class="pg-risk">${tx("18 dişin altında diş dibi kesilmesi riski var.","Undercut risk below 18 teeth.")}</small>`:"");
    draw();remember(field);updateSteps();ratioTool.refresh();compare();
  }
  all.forEach((field,i)=>{
    field.oninput=()=>update(i<5?i:-1,field);
    field.onblur=()=>{editing=coalescing=null};
    if(i>=5)return;
    get("lock-"+i).onchange=()=>update(lastEdited);
    for(const btn of field.parentElement.querySelectorAll("button[data-step]")){
      btn.onclick=()=>{
        if(btn.disabled)return;
        const v=parseDecimal(field.value);
        field.value=precise((Number.isFinite(v)?v:defaults[i])+Number(btn.dataset.step)*(i?1:.25));
        if(i===0)exactModule=null;
        update(i);
      };
    }
  });
  get("auto").onchange=()=>{get("manual").checked=!get("auto").checked;update()};
  get("manual").onchange=()=>{get("auto").checked=!get("manual").checked;update()};
  get("mode").onchange=()=>update();
  get("reset").onclick=()=>{
    ratioTool.restore();
    stop();canvas.classList.remove("show-arms");
    all.forEach(e=>e.value=e.defaultValue);
    root.querySelectorAll("input[type=checkbox]").forEach(e=>e.checked=e.defaultChecked);
    get("speed").value="1";if(direction<0)get("reverse").click();
    get("mode").value="free";zoom=1;angle=0;exactModule=null;update();
  };
  get("guides").onchange=draw;
  get("out").onclick=()=>{zoom=Math.max(.5,zoom-.25);draw()};
  get("in").onclick=()=>{zoom=Math.min(2,zoom+.25);draw()};
  get("fit").onclick=()=>{zoom=1;draw()};
  update();
  return {openFile:openPlanetFile,ratioTool};
}
