"use strict";

const english = typeof document !== "undefined" && document.documentElement.lang === "en";
const locale = english ? "en-US" : "tr-TR";
const translations = {
  "Dişli Atölyesi": "Gear Workshop",
  "Dişli Atölyesi v3.5.0": "Gear Workshop v3.5.0",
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
  const links = document.querySelectorAll(".tool-nav a");
  const pages = document.querySelectorAll(".tool-page");
  const updatePage = () => {
    const id = window.location.hash === "#measure" ? "measure" : "pair";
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
      ${outline}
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
      renderDiagram(diagram, graphics, result);
    } else {
      graphics.textContent = "";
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

function setupProjects(doc) {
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
  const capture = tool => ({
    tool, values: fieldsFor(tool).map(input => input.value),
    selected: tool === "measure" ? choices().findIndex(radio => radio.checked) : -1
  });
  const histories = {};
  function validate(state) {
    if (!state || Object.keys(state).length !== 3 || !["pair", "measure"].includes(state.tool) || !Array.isArray(state.values) ||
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
    if (restoring) return;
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
        if (fieldCount(raw) !== 3) throw new Error();
        const draft = validate(JSON.parse(raw));
        if (draft.tool !== tool) throw new Error();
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
      // has two record fields and three state fields, including nested keys.
      if (fieldCount(raw) !== items.length * 5) warning = damaged;
      const identities = new Set();
      for (const item of items) {
        try {
          if (!item || typeof item.name !== "string" || !item.name.trim() || item.name.length > 60 ||
              Object.keys(item).length !== 2) throw new Error();
          const { tool, values, selected } = validate(item.state);
          if (!validProject(item.state)) throw new Error();
          const identity = JSON.stringify([item.name, tool, values, selected]);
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
      try { open(readGearJob(reader.result)); status(tr("Dosya açıldı. Geri alabilirsiniz.")); }
      catch (e) { status(e instanceof SyntaxError ? tr("Geçersiz .gearjob dosyası.") : e.message); }
    };
    reader.readAsText(file);
  };
  refresh();
  window.addEventListener("storage", event => { if (event.key === key || event.key === null) current(); });
}

if (typeof document !== "undefined") {
  if (window.AndroidGearFiles && window.AndroidGearFiles.setEnglish) window.AndroidGearFiles.setEnglish(english);
  setupLanguage(document);
  setupNavigation(document);
  setupCalculator(document);
  setupMeasurement(document);
  setupProjects(document);
  document.getElementById("startup-help").hidden = true;
  if (document.currentScript && document.currentScript.src && !window.AndroidGearFiles && location.protocol !== "file:" && "serviceWorker" in navigator) {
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
  module.exports = { calculateGearPair, createCsv, parseDecimal, parseTeeth, measureGear, createGearJob, formatMeasurement,
    formatResult, diagramNote, renderDiagram, saveGearJob, readGearJob, searchKey, duplicateTitle, savedJob };
}
