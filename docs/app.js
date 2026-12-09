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
  const undercutGears = [];
  [teeth1, teeth2].forEach((teeth, index) => {
    if (teeth * sineSquared < 2 - 8 * Number.EPSILON) {
      undercutGears.push(index + 1);
    }
  });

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
    <path class="dimensions" d="M${x1} 294H${x2}M${x1 - 4} 298l8 -8M${x2 - 4} 298l8 -8"/>`;
}

function toothError(teeth) {
  if (!Number.isInteger(teeth)) {
    return "Diş sayısı tam sayı olmalı";
  }
  return teeth >= 3 && teeth <= 10000 ? "" : "Diş sayısı 3 ile 10.000 arasında olmalı";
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
  const drawing = document.querySelector(".drawing");
  const drawingCaption = document.querySelector("#drawing-caption");
  const drawingEmpty = document.querySelector("#drawing-empty");
  const diagram = document.querySelector("#gear-diagram");
  const graphics = document.querySelector("#diagram-gears");
  const outputs = document.querySelectorAll("[data-result]");
  const presetButtons = document.querySelectorAll("[data-preset]");
  const inputs = [moduleInput, teeth1Input, teeth2Input, angleInput];
  const fieldErrors = inputs.map((input) => document.getElementById(input.id + "-error"));
  let result;

  function update() {
    const values = inputs.map((input) => parseDecimal(input.value));
    const [module, teeth1, teeth2, angle] = values;
    const messages = [
      Number.isFinite(module) && module >= 0.001 && module <= 10000
        ? "" : "Modül 0,001 ile 10.000 mm arasında olmalıdır.",
      toothError(teeth1),
      toothError(teeth2),
      angle > 0 && angle < 90
        ? "" : "Basınç açısı 0° ile 90° arasında olmalıdır.",
    ];
    inputs.forEach((input, index) => {
      const invalid = Boolean(messages[index]);
      const fieldError = fieldErrors[index];
      input.setAttribute("aria-invalid", String(invalid));
      input.parentElement.classList.toggle("invalid", invalid);
      if (fieldError.textContent !== messages[index]) {
        fieldError.textContent = messages[index];
      }
      fieldError.hidden = !invalid;
    });
    const message = messages.find(Boolean) || "";
    if (error.textContent !== message) {
      error.textContent = message;
    }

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
    for (const output of outputs) {
      const key = output.dataset.result;
      const value = result ? displayNumber.format(result[key]) : "—";
      const displayed = key === "ratio" && result ? value + ":1" : value;
      if (output.textContent !== displayed) {
        output.textContent = displayed;
      }
    }
    drawing.hidden = drawingCaption.hidden = !result;
    drawingEmpty.hidden = Boolean(result);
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
    const android = window.AndroidGearFiles;
    if (android && typeof android.saveCsv === "function") {
      android.saveCsv(csv);
      return;
    }
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "disli-cifti.csv";
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  update();
}

if (typeof document !== "undefined") {
  setupCalculator(document);
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { calculateGearPair, createCsv, parseDecimal };
}
