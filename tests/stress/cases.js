"use strict";

// Deterministic inputs. Stream to a file so the full corpus need not be kept in RAM.
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { calculateGearPair, createGearJob, measureGear } =
  require(process.argv[3] ? path.resolve(process.argv[3]) : "../../docs/app.js");
const out = fs.openSync(process.argv[2], "wx");
const emit = row => fs.writeSync(out, JSON.stringify(row) + "\n");
let seed = 321;
const random = n => {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
  return Math.floor(seed / 4294967296 * n);
};

function pair(m, a, b, angle, shift = 0, backlash = 0) {
  const result = calculateGearPair(m, a, b, angle, shift, backlash);
  for (const [key,val] of Object.entries(result)) if (!Array.isArray(val))
    assert.ok(Number.isFinite(val) && (key === "shift" || val > 0));
  const reverse = calculateGearPair(m, b, a, angle, -shift, backlash);
  assert.equal(result.center, reverse.center);
  assert.equal(result.contactRatio, reverse.contactRatio);
  assert.ok(Math.abs(result.ratio * reverse.ratio - 1) < 1e-14);
  const job = createGearJob(result);
  if (job) {
    const data = JSON.parse(job);
    assert.deepEqual([data.Module, data.Teeth1, data.Teeth2, data.PressureAngle], [m, a, b, angle]);
  }
  emit({ ...result, job });
}

// At the old acceptance boundary JS and .NET could disagree by an ulp.
for (const [z, angle] of [[3, 25.688861963808705], [20, 35.97670313159743], [2000, 32.18278050930668]]) {
  for (const m of [0.000001, 0.1, 1.375, 2, 10000]) {
    for (const offset of [-0.000001, 0, 0.000001]) pair(m, z, z, angle + offset);
  }
}
for (const m of [0.001, 0.1, 1.375, 2, 50, 10000]) {
  for (const angle of [0.000001, 14.5, 20, 25, 30, 35, 42, 44.999999]) {
    for (const a of [3, 4, 7, 8, 17, 18, 20, 121, 240, 241, 1000, 1999, 2000]) {
      pair(m, a, 40, angle);
      pair(m, 2000, a, angle);
    }
  }
}
for (const m of [0.000001, .1, 2, 10000])
  for (const x of [-.5, -.2, .2, .5])
    for (const z of [8, 17, 20, 100, 2000])
      for (const angle of [14.5, 20, 30, 35]) pair(m, z, 40, angle, x, m * .05);

for (let i = 0; i < 10000; i++) {
  pair((random(100000) + 1) / 1000, 3 + random(1998), 3 + random(1998), (1 + random(44999)) / 1000);
}
for (const [teeth1, diameter, tolerance] of [
  [20, 44.08, 0.08], [20, 43.92, 0.08], [20, 44.08000000001, 0.08],
  [2000, 100100.00000005, 0], [20, 7.15, 0.55], [22, 2.4, 0],
]) emit({ teeth1, diameter, tolerance, candidates: measureGear(teeth1, diameter, tolerance) });
for (let i = 0; i < 2000; i++) {
  const teeth1 = 3 + random(1998);
  const tolerance = random(101) / 100;
  const diameter = (teeth1 + 2) * [0.1, 1.125, 2, 2.25, 50][i % 5] + tolerance;
  emit({ teeth1, diameter, tolerance, candidates: measureGear(teeth1, diameter, tolerance) });
}
fs.closeSync(out);
