"use strict";

const assert = require("node:assert/strict");
const { test } = require("node:test");
const { calculateGearPair, createCsv, parseDecimal, parseTeeth, measureGear, createGearJob,
  formatResult, formatMeasurement, diagramNote, renderDiagram } = require("../docs/app.js");

test("tiny module estimates and signed deviations do not round to zero", () => {
  assert.equal(formatMeasurement(0.0001 / 2002), "0,00000004995");
  assert.equal(formatMeasurement(-0.0000001), "-0,0000001");
  assert.equal(formatMeasurement(0), "0");
  assert.match(formatMeasurement(1e-20), /E-20$/);
  assert.ok(Number.isNaN(parseDecimal("9".repeat(400))));
  assert.ok(Number.isNaN(parseDecimal("0." + "0".repeat(400) + "1")));
});

test("tooth counts are digits only, with distinct calculation and export limits", () => {
  for (const value of ["10.000", "10,000", "20,5", "20.0", "3e1", "20.000000000000001", "2", "-5", "", "   ", "10001"]) {
    assert.ok(Number.isNaN(parseTeeth(value, 10000)), JSON.stringify(value));
  }
  assert.equal(parseTeeth(" 003 ", 10000), 3);
  assert.equal(parseTeeth("10000", 10000), 10000);
  assert.equal(parseTeeth("2000", 2000), 2000);
  assert.ok(Number.isNaN(parseTeeth("2001", 2000)));
});

test("small ratios and diameters stay nonzero without losing standard precision", () => {
  const result = calculateGearPair(2, 10000, 3, 20);
  assert.equal(formatResult("ratio", result.ratio), "0,0003");
  assert.equal(formatResult("ratio", 2), "2");
  assert.equal(formatResult("db1", 0.00000013), "0,00000013");
  assert.equal(formatResult("pitch", 2 * Math.PI), "6,283");
  assert.ok(createCsv(result).includes("(z2/z1);0,0003;"));
});

test("diagram keeps tooth outlines through 240 and identifies simplified gears", () => {
  for (const z of [120, 121, 240, 241, 10000]) {
    const graphics = {};
    renderDiagram({ setAttribute() {} }, graphics, calculateGearPair(2, 20, z, 20));
    assert.ok(graphics.innerHTML.includes('<path class="gear-body gear-1"'));
    assert.equal(graphics.innerHTML.includes('<path class="gear-body gear-2"'), z <= 240);
    assert.equal(diagramNote(20, z).includes("Çark"), z > 240);
    assert.doesNotMatch(graphics.innerHTML, /NaN|Infinity/);
  }
  assert.match(diagramNote(10000, 3), /Pinyon/);
  assert.match(diagramNote(241, 241), /Pinyon ve Çark/);
});

test("incompatible profiles are blocked before Windows import for either member", () => {
  const inputs = { module: 2, teeth1: 20, teeth2: 40, angle: 42 };
  assert.equal(createGearJob({ ...inputs, teeth1: 4 }), null);
  assert.equal(createGearJob({ ...inputs, teeth2: 4 }), null);
  assert.equal(createGearJob({ module: 2, teeth1: 4, angle: 42, diameter: 12, tolerance: 0.1 }), null);
  assert.equal(createGearJob({ ...inputs, angle: "20" }), null);
  assert.equal(createGearJob({ ...inputs, module: "2" }), null);
});

test("Windows formulas are in sync with the browser and APK source", () => {
  require("node:child_process").execFileSync(process.execPath,
    [require.resolve("../shared/generate.js"), "--check"]);
});

test("rejects collapsed profiles on both sides of the gear pair", () => {
  for (const [teeth, angle] of [[3, 25.688861963808705], [20, 35.97670313159743], [2000, 32.18278050930668]]) {
    const pair = { module: 2, teeth1: teeth, teeth2: teeth, angle };
    assert.equal(createGearJob(pair), null);
    assert.ok(createGearJob({ ...pair, angle: angle - 0.000001 }));
    assert.equal(createGearJob({ ...pair, angle: angle + 0.000001 }), null);
  }
});

test("engine applies the Windows module floor before floating point underflow", () => {
  for (const m of [Number.MIN_VALUE, 0.000000999999]) {
    assert.throws(() => calculateGearPair(m, 20, 40, 20), RangeError);
  }
  assert.equal(calculateGearPair(0.000001, 20, 40, 20).contactRatio,
    calculateGearPair(0.000001, 40, 20, 20).contactRatio);
});

test("balanced shifts preserve centers and split circular backlash", () => {
  const p = calculateGearPair(2, 20, 40, 20, .2, .1);
  const reversed = calculateGearPair(2, 40, 20, 20, -.2, .1);
  assert.deepEqual([p.center, p.ratio, p.da1, p.df1, p.da2, p.df2], [60, 2, 44.8, 35.8, 83.2, 74.2]);
  assert.ok(Math.abs(p.toothThickness + p.toothThickness2 + .1 - p.pitch) < 1e-13);
  assert.equal(p.toothThickness, reversed.toothThickness2);
  assert.equal(p.contactRatio, reversed.contactRatio);
  const tangent = (a, b) => Math.sqrt(a*a-b*b)/2;
  const alpha = Math.PI / 9;
  const path = tangent(p.da1,p.db1) + tangent(p.da2,p.db2) - 60*Math.sin(alpha);
  assert.ok(Math.abs(path / (p.pitch*Math.cos(alpha)) - p.contactRatio) < 1e-12);
  assert.match(createCsv(p), /Toplam çevresel boşluk;0,1;mm/);
  assert.equal(JSON.parse(createGearJob(p)).Version, 2);
  assert.equal(createGearJob({...p, shift: .501}), null);
  assert.equal(createGearJob({...p, backlash: -.1}), null);
  assert.equal(createGearJob({...p, teeth2: 3, shift: .5}), null);
  assert.equal(createGearJob({...p, backlash: 5}), null);
});

test("shared engine rejects fractional teeth on either gear", () => {
  assert.throws(() => calculateGearPair(2, 20.5, 40, 20), RangeError);
  assert.throws(() => calculateGearPair(2, 20, 40.5, 20), RangeError);
});

test("calculates the geometry of the standard spur gear pair", () => {
  const result = calculateGearPair(2, 20, 40, 20);
  assert.equal(result.ratio, 2);
  assert.equal(result.center, 60);
  assert.deepEqual([result.d1, result.d2], [40, 80]);
  assert.deepEqual([result.da1, result.da2], [44, 84]);
  assert.deepEqual([result.df1, result.df2], [35, 75]);
  assert.ok(Math.abs(result.db1 - 37.58770483143634) < 1e-12);
  assert.ok(Math.abs(result.db2 - 75.17540966287268) < 1e-12);
  assert.equal(result.pitch, 2 * Math.PI);
  assert.equal(result.toothThickness, Math.PI);
  assert.ok(Math.abs(result.contactRatio - 1.6351859635714592) < 1e-12);
});

test("computes contact ratio across the supported ranges", () => {
  for (const input of [[2.5, 20, 60, 20], [1.5, 18, 24, 25], [10000, 10000, 3, 89.99], [0.001, 3, 10000, 0.01]]) {
    const result = calculateGearPair(...input);
    const alpha = input[3] * Math.PI / 180;
    const tangent1 = Math.sqrt(result.da1 ** 2 - result.db1 ** 2) / 2;
    const tangent2 = Math.sqrt(result.da2 ** 2 - result.db2 ** 2) / 2;
    const contactPath = tangent1 + tangent2 - result.center * Math.sin(alpha);
    const basePitch = result.pitch * Math.cos(alpha);
    assert.ok(Math.abs(result.contactRatio / (contactPath / basePitch) - 1) < 1e-9);
  }
});

test("flags gears below the ideal rack undercut threshold", () => {
  assert.deepEqual(calculateGearPair(2, 17, 18, 20).undercutGears, [1]);
  assert.deepEqual(calculateGearPair(2, 10, 16, 20).undercutGears, [1, 2]);
  assert.deepEqual(calculateGearPair(2, 8, 7, 30).undercutGears, [2]);
  assert.deepEqual(calculateGearPair(2, 20, 40, 20).undercutGears, []);
});

test("accepts decimal separators and rejects malformed numbers", () => {
  assert.equal(parseDecimal(" 2,5 "), 2.5);
  assert.equal(parseDecimal(".125"), 0.125);
  assert.equal(parseDecimal("12.45"), 12.45);
  for (const input of ["", " ", "2,5.5", "12bad", "3,"]) {
    assert.ok(Number.isNaN(parseDecimal(input)), input);
  }
});

test("exports Turkish CSV with units and a conditional undercut note", () => {
  const csv = createCsv(calculateGearPair(2, 20, 40, 20));
  assert.ok(csv.startsWith("\uFEFFÖlçü;Değer;Birim\r\n"));
  assert.ok(csv.includes("Dişli 1 bölüm dairesi çapı (d1);40;mm"));
  assert.match(csv, /Dairesel adım \(p\);6,2831853\d+;mm/);
  assert.match(csv, /Teorik kavrama oranı \(εα\);/);
  assert.equal(csv.trimEnd().split("\r\n").length, 18);

  const undercutCsv = createCsv(calculateGearPair(2, 18, 16, 20));
  assert.match(undercutCsv, /Geometri uyarısı;.*Dişli 2 için diş dibi oyulması riski var/);
  assert.equal(undercutCsv.trimEnd().split("\r\n").length, 19);
});
test("matches Windows measurement ordering and tolerance boundaries", () => {
  assert.equal(measureGear(20, 44, 0.1)[0].module, 2);
  assert.equal(measureGear(20, 44.08, 0.08)[0].withinTolerance, true);
  assert.equal(measureGear(20, 44.08, 0.07)[0].withinTolerance, false);
});

test("rejects deviations beyond the limit without changing exact decimal ties", () => {
  assert.equal(measureGear(2000, 100100.00000005, 0)[0].withinTolerance, false);
  assert.equal(measureGear(20, 44.08000000001, 0.08)[0].withinTolerance, false);
  assert.equal(measureGear(20, 43.92, 0.08)[0].withinTolerance, true);
  assert.equal(measureGear(22, 2.4, 0)[0].error, 0);
  assert.deepEqual(measureGear(20, 7.15, 0.55).slice(0, 2).map(c => [c.module, c.error, c.withinTolerance]),
    [[0.3, -0.55, true], [0.35, 0.55, true]]);
  assert.equal(createGearJob({ module: 2, teeth1: 20, angle: 20, diameter: Number.MIN_VALUE, tolerance: 0 }), null);
});

test("CSV warns about impossible flanks even without an undercut warning", () => {
  assert.match(createCsv(calculateGearPair(2, 20, 40, 42)), /Diş yanakları çakışıyor/);
  assert.doesNotMatch(createCsv(calculateGearPair(2, 20, 40, 20)), /çakışıyor/);
});

test("writes bounded single and pair jobs with the Windows schema", () => {
  const inputs = { module: 2, teeth1: 20, angle: 20 };
  const measured = JSON.parse(createGearJob({ ...inputs, diameter: 44, tolerance: 0.1 }));
  assert.deepEqual(measured, {
    Version: 1, Kind: "ExternalSpur", Module: 2, Teeth1: 20, PressureAngle: 20,
    MeasuredDiameter: 44, MeasurementTolerance: 0.1,
  });
  assert.equal(JSON.parse(createGearJob({ ...inputs, teeth2: 40 })).Teeth2, 40);
  assert.equal(createGearJob({ ...inputs, teeth2: 2001 }), null);
  assert.equal(createGearJob({ ...inputs, teeth2: 40, angle: 45 }), null);
  assert.equal(createGearJob({ ...inputs, diameter: 44, tolerance: -1 }), null);
});
