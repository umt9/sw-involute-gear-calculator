"use strict";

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

const displayNumber = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 3 });
const workshopNumber = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 6 });
const smallNumber = new Intl.NumberFormat("tr-TR", { maximumSignificantDigits: 4 });
const scientificNumber = new Intl.NumberFormat("tr-TR", { notation: "scientific", maximumSignificantDigits: 5 });
const maxDrawnTeeth = 240;
const profileWarning = "Bu diş sayısı ve açıda diş yanakları çakışıyor. Windows kaydı için diş sayısını veya basınç açısını değiştirin.";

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
const csvNumber = new Intl.NumberFormat("tr-TR", {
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
    const messages = [
      diameter > 0 && diameter <= 1000000 && diameter / (teeth + 2) !== 0
        ? "" : "Dış çap için 0’dan büyük ve en fazla 1000000 mm olan bir ölçü girin.",
      Number.isInteger(teeth) ? "" : "Diş sayısı için sadece rakam kullanın (3–2000).",
      tolerance >= 0 && tolerance <= 1000000 ? "" : "Ölçüm toleransı 0 ile 1000000 mm arasında olmalıdır.",
      angle > 0 && angle < 45 ? "" : "Basınç açısı 0° ile 45° arasında olmalıdır.",
    ];
    const invalid = messages.findIndex(Boolean);
    if (invalid !== -1) {
      error.textContent = messages[invalid];
      inputs[invalid].setAttribute("aria-invalid", "true");
      inputs[invalid].focus();
      return;
    }
    const candidates = measureGear(teeth, diameter, tolerance);
    summary.textContent = `Ölçüden hesaplanan modül ${formatMeasurement(diameter / (teeth + 2))} mm.`;
    if (!candidates.some((candidate) => candidate.withinTolerance)) {
      summary.textContent += " Listelenen adayların tamamı tolerans dışında.";
    }
    function select(candidate) {
      job = createGearJob({ module: candidate.module, teeth1: teeth, angle, diameter, tolerance });
      save.disabled = !job;
      status.textContent = !job ? profileWarning :
        candidate.withinTolerance ? "" : "Seçili modül ölçüm toleransının dışında.";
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
      row.insertCell().textContent = candidate.withinTolerance ? "Uygun" : "Dışında";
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
  return `${gears} için diş dibi oyulması riski var. Gerçek kavrama oranı teorik değerden farklı olabilir.`;
}

function createCsv(results) {
  const lines = fields.map(([key, label, unit]) =>
    [label, csvNumber.format(results[key]), unit].join(";"));
  const advisory = undercutAdvisory(results);
  const { module, teeth1, teeth2, angle, shift = 0, backlash = 0 } = results;
  if (shift || backlash) {
    lines.push("Pinyon profil kaydırma katsayısı;" + csvNumber.format(shift) + ";",
      "Çark profil kaydırma katsayısı;" + csvNumber.format(-shift) + ";",
      "Toplam çevresel boşluk;" + csvNumber.format(backlash) + ";mm",
      "Çark diş kalınlığı;" + csvNumber.format(results.toothThickness2) + ";mm");
  }
  if (!hasSpurProfile(module, teeth1, angle, shift, backlash) || !hasSpurProfile(module, teeth2, angle, -shift, backlash)) {
    lines.push("Geometri uyarısı;Diş yanakları çakışıyor. Ölçüler teoriktir. Diş sayısını veya basınç açısını değiştirin.;");
  }
  if (advisory) {
    lines.push(`Geometri uyarısı;${advisory};`);
  }
  return "\uFEFF" + ["Ölçü;Değer;Birim", ...lines].join("\r\n") + "\r\n";
}

function gearOutline(teeth, rootRadius, tipRadius, phase) {
  const step = 2 * Math.PI / teeth;
  const toothProfile = [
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
      ? `<path class="gear-body gear-${index}" d="${gearOutline(teeth, root * scale / 2, tip * scale / 2, phase)}"/>`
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
    <text class="diagram-label" x="150" y="21" text-anchor="middle">Pinyon · ${result.teeth1} diş</text>
    <text class="diagram-label" x="450" y="21" text-anchor="middle">Çark · ${result.teeth2} diş</text>
    <text class="diagram-label" x="${width / 2}" y="310" text-anchor="middle">a = ${displayNumber.format(result.center)} mm</text>`;
}

function diagramNote(teeth1, teeth2) {
  const simplified = [teeth1 > maxDrawnTeeth && "Pinyon", teeth2 > maxDrawnTeeth && "Çark"].filter(Boolean);
  return simplified.length ? `${simplified.join(" ve ")} için yalnızca çaplar gösteriliyor. ${maxDrawnTeeth} dişin üzerinde şema sadeleştirilir.` : "";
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
    const raw = shiftInput.value.trim().replace("−", "-");
    const values = [
      parseDecimal(moduleInput.value), parseTeeth(teeth1Input.value, 10000),
      parseTeeth(teeth2Input.value, 10000), parseDecimal(angleInput.value),
      raw.startsWith("-") ? -parseDecimal(raw.slice(1)) : parseDecimal(raw), parseDecimal(gapInput.value),
    ];
    const [module, teeth1, teeth2, angle, shift, backlash] = values;
    const messages = [
      Number.isFinite(module) && module >= 0.000001 && module <= 10000
        ? "" : "Modül 0,000001 ile 10000 mm arasında olmalıdır.",
      Number.isInteger(teeth1) ? "" : "Pinyon diş sayısı için sadece rakam kullanın (3–10000).",
      Number.isInteger(teeth2) ? "" : "Çark diş sayısı için sadece rakam kullanın (3–10000).",
      angle > 0 && angle < 90
        ? "" : "Basınç açısı 0° ile 90° arasında olmalıdır.",
      Math.abs(shift) <= 0.5 ? "" : "Pinyon kaydırma katsayısı −0,5 ile 0,5 arasında olmalıdır.",
      backlash >= 0 && backlash < Math.PI * module ? "" : "Boşluk sıfır veya pozitif ve dairesel adımdan küçük olmalıdır.",
    ];
    if (!messages.some(Boolean) && (shift || backlash) &&
        (!hasSpurProfile(module, teeth1, angle, shift, backlash) || !hasSpurProfile(module, teeth2, angle, -shift, backlash))) {
      messages[4] = "Profil oluşmuyor. Kaydırmayı veya boşluğu azaltın, diş sayısını ve açıyı kontrol edin.";
    }
    inputs.forEach((input, index) => input.setAttribute("aria-invalid", String(Boolean(messages[index]))));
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
        ? "Windows kaydı için diş sayısı en fazla 2000, basınç açısı 45°’den küçük olmalıdır."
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
        input.value = input.type === "number" ? String(preset[index]) : String(preset[index]).replace(".", ",");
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

if (typeof document !== "undefined") {
  setupNavigation(document);
  setupCalculator(document);
  setupMeasurement(document);
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { calculateGearPair, createCsv, parseDecimal, parseTeeth, measureGear, createGearJob, formatMeasurement,
    formatResult, diagramNote, renderDiagram, saveGearJob };
}
