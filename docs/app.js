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
  return /^(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(normalized)
    ? Number(normalized.replace(",", "."))
    : NaN;
}

function measureGear(teeth, diameter, tolerance) {
  return metricModules.map((module) => {
    const expectedDiameter = module * (teeth + 2);
    const error = expectedDiameter - diameter;
    return {
      module, expectedDiameter, error,
      withinTolerance: Math.abs(error) <= tolerance + diameter * 1e-12,
    };
  }).sort((a, b) => Math.abs(a.error) - Math.abs(b.error)).slice(0, 8);
}

function createGearJob({ module, teeth1, teeth2, angle, diameter, tolerance }) {
  const validTeeth = (teeth) => Number.isInteger(teeth) && teeth >= 3 && teeth <= 2000;
  if (!(module >= 0.000001 && module <= 10000 && validTeeth(teeth1) &&
        angle > 0 && angle < 45)) {
    return null;
  }
  const job = { Version: 1, Kind: "ExternalSpur", Module: module, Teeth1: teeth1, PressureAngle: angle };
  if (teeth2 !== undefined) {
    if (!validTeeth(teeth2)) return null;
    job.Teeth2 = teeth2;
  } else {
    if (!(diameter > 0 && diameter <= 1000000 && tolerance >= 0 && tolerance <= 1000000)) {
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
  if (typeof window.AndroidGearFiles?.saveGearJob === "function") {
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
    rows.replaceChildren();
    summary.textContent = status.textContent = error.textContent = "";
    for (const input of inputs) input.removeAttribute("aria-invalid");
  }

  function measure() {
    clear();
    const [diameter, teeth, tolerance, angle] = inputs.map((input) => parseDecimal(input.value));
    const messages = [
      diameter > 0 && diameter <= 1000000 ? "" : "Dış çap 0 ile 1.000.000 mm arasında olmalıdır.",
      Number.isInteger(teeth) && teeth >= 3 && teeth <= 2000 ? "" : "3 ile 2.000 arasında tam diş sayısı girin.",
      tolerance >= 0 && tolerance <= 1000000 ? "" : "Ölçüm toleransı 0 ile 1.000.000 mm arasında olmalıdır.",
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
    summary.textContent = `Ölçüden hesaplanan modül ${workshopNumber.format(diameter / (teeth + 2))} mm.`;
    if (!candidates.some((candidate) => candidate.withinTolerance)) {
      summary.textContent += " Listelenen adayların tamamı tolerans dışında.";
    }
    function select(candidate) {
      job = createGearJob({ module: candidate.module, teeth1: teeth, angle, diameter, tolerance });
      save.disabled = !job;
      status.textContent = candidate.withinTolerance ? "" : "Seçili modül ölçüm toleransının dışında.";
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
      row.insertCell().textContent = workshopNumber.format(candidate.expectedDiameter) + " mm";
      row.insertCell().textContent = workshopNumber.format(candidate.error) + " mm";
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

function calculateGearPair(module, teeth1, teeth2, angle) {
  const radians = angle * Math.PI / 180;
  const cosine = Math.cos(radians);
  const sine = Math.sin(radians);
  const d1 = module * teeth1;
  const d2 = module * teeth2;
  const da1 = d1 + 2 * module;
  const da2 = d2 + 2 * module;
  const df1 = d1 - 2.5 * module;
  const df2 = d2 - 2.5 * module;
  const db1 = d1 * cosine;
  const db2 = d2 * cosine;
  const center = (d1 + d2) / 2;
  const pitch = Math.PI * module;
  // Rationalize the difference between the addendum and reference-circle
  // tangent lengths so subtraction stays accurate when the contact path is small.
  function contactSegment(diameter) {
    const radius = diameter / 2;
    const referenceTangent = radius * sine;
    const squaredIncrease = module * (diameter + module);
    return squaredIncrease /
      (Math.sqrt(referenceTangent ** 2 + squaredIncrease) + referenceTangent);
  }
  const contactPath = contactSegment(d1) + contactSegment(d2);
  const sineSquared = sine ** 2;
  const undercutGears = [teeth1, teeth2].flatMap((teeth, index) =>
    teeth * sineSquared < 2 - 8 * Number.EPSILON ? [index + 1] : []);

  return {
    module, teeth1, teeth2, angle, d1, d2, da1, da2, df1, df2, db1, db2, center, pitch,
    ratio: teeth2 / teeth1,
    toothThickness: pitch / 2,
    contactRatio: contactPath / (pitch * cosine),
    undercutGears,
  };
}

function undercutAdvisory(result) {
  if (!result.undercutGears.length) {
    return "";
  }
  const gears = result.undercutGears.map((index) => `Dişli ${index}`).join(" ve ");
  return `Profil kaydırması uygulanmadığında ${gears} için diş dibi oyulması riski var. Gerçek kavrama oranı teorik değerden farklı olabilir.`;
}

function createCsv(results) {
  const lines = fields.map(([key, label, unit]) =>
    [label, csvNumber.format(results[key]), unit].join(";"));
  const advisory = undercutAdvisory(results);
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

  function gear(index, x, teeth, tip, root, pitch, base, phase) {
    const radius = pitch * scale / 2;
    const hub = Math.max(2, radius * 0.16);
    const outline = teeth <= 120
      ? `<path class="gear-body gear-${index}" d="${gearOutline(teeth, root * scale / 2, tip * scale / 2, phase)}"/>`
      : `<circle class="gear-body gear-${index}" r="${tip * scale / 2}"/>`;
    return `<g transform="translate(${x} ${y})">
      ${outline}
      <circle class="base-circle" r="${base * scale / 2}"/>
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
    <text class="diagram-label" x="${Math.min(x1, width / 2 - 48)}" y="21" text-anchor="middle">Dişli 1 · ${result.teeth1} diş</text>
    <text class="diagram-label" x="${Math.max(x2, width / 2 + 48)}" y="21" text-anchor="middle">Dişli 2 · ${result.teeth2} diş</text>
    <text class="diagram-label" x="${width / 2}" y="310" text-anchor="middle">a = ${displayNumber.format(result.center)} mm</text>`;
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
  const outputs = document.querySelectorAll("[data-result]");
  const presetButtons = document.querySelectorAll("[data-preset]");
  const inputs = [moduleInput, teeth1Input, teeth2Input, angleInput];
  let result;
  let pairJob;

  function update() {
    const values = inputs.map((input) => parseDecimal(input.value));
    const [module, teeth1, teeth2, angle] = values;
    const messages = [
      Number.isFinite(module) && module >= 0.001 && module <= 10000
        ? "" : "Modül 0,001 ile 10.000 mm arasında olmalıdır.",
      Number.isInteger(teeth1) && teeth1 >= 3 && teeth1 <= 10000
        ? "" : "Dişli 1 için 3 ile 10.000 arasında tam sayı girin.",
      Number.isInteger(teeth2) && teeth2 >= 3 && teeth2 <= 10000
        ? "" : "Dişli 2 için 3 ile 10.000 arasında tam sayı girin.",
      angle > 0 && angle < 90
        ? "" : "Basınç açısı 0° ile 90° arasında olmalıdır.",
    ];
    inputs.forEach((input, index) => input.setAttribute("aria-invalid", String(Boolean(messages[index]))));
    const message = messages.find(Boolean) || "";
    if (error.textContent !== message) {
      error.textContent = message;
    }
    error.hidden = !message;

    for (const button of presetButtons) {
      const preset = presets[button.dataset.preset];
      const selected = preset.every((value, index) => value === values[index]);
      button.setAttribute("aria-pressed", String(selected));
    }

    result = message ? null : calculateGearPair(module, teeth1, teeth2, angle);
    const advisoryText = result ? undercutAdvisory(result) : "";
    if (advisory.textContent !== advisoryText) {
      advisory.textContent = advisoryText;
    }
    advisory.hidden = !advisoryText;
    download.disabled = !result;
    pairJob = result ? createGearJob({ module, teeth1, teeth2, angle }) : null;
    downloadPairJob.disabled = !pairJob;
    pairJobStatus.textContent = result && !pairJob
      ? "Windows kaydı için her dişli en çok 2.000 diş, basınç açısı ise 0° ile 45° arasında olmalıdır."
      : "";
    for (const output of outputs) {
      const displayed = result ? displayNumber.format(result[output.dataset.result]) : "—";
      if (output.textContent !== displayed) {
        output.textContent = displayed;
      }
    }
    if (result) {
      renderDiagram(diagram, graphics, result);
    } else {
      graphics.replaceChildren();
    }
  }

  form.noValidate = true;
  form.addEventListener("input", update);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    update();
  });

  for (const button of presetButtons) {
    button.addEventListener("click", () => {
      const preset = presets[button.dataset.preset];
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
    if (typeof window.AndroidGearFiles?.saveCsv === "function") {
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
  module.exports = { calculateGearPair, createCsv, parseDecimal, measureGear, createGearJob };
}
