"use strict";

const assert = require("node:assert/strict");
const { test } = require("node:test");
const { calculateGearPair, createCsv, parseDecimal, measureGear, createGearJob } = require("../docs/app.js");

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
