"use strict";

// node tests/export-jobs.js <temporary directory> [app.js extracted from the APK]
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const [folder, apkAsset] = process.argv.slice(2);
const app = require(apkAsset ? path.resolve(apkAsset) : "../docs/app.js");
fs.mkdirSync(folder, { recursive: true });

function save(name, input) {
  let contents = app.createGearJob(input);
  assert.ok(contents, JSON.stringify(input));
  if (apkAsset) {
    // Capture what the Android document picker bridge receives, without a device.
    let captured;
    global.window = { AndroidGearFiles: { saveGearJob(value) { captured = value; } } };
    app.saveGearJob(null, contents);
    delete global.window;
    assert.equal(captured, contents);
    contents = captured;
  }
  fs.writeFileSync(path.join(folder, name), contents, { flag: "wx" });
}

const pairs = [
  [2, 20, 40, 20], [2.5, 20, 60, 20], [1.5, 18, 24, 25], [2, 8, 18, 30],
  [0.001, 121, 2000, 20], [2, 17, 18, 20], [1.375, 33, 97, 22.5],
  [2, 20, 40, 20, 0.2, 0.1], [2, 40, 20, 20, -0.2, 0.1],
].map(([module, teeth1, teeth2, angle, shift = 0, backlash = 0], i) => {
  const file = `pair-${i}.gearjob`;
  save(file, { module, teeth1, teeth2, angle, shift, backlash });
  return { file, ...app.calculateGearPair(module, teeth1, teeth2, angle, shift, backlash) };
});
const candidate = app.measureGear(20, 44.08, 0.08)[0];
assert.ok(candidate.withinTolerance);
save("measurement.gearjob", { teeth1: 20, module: candidate.module, diameter: 44.08, tolerance: 0.08, angle: 20 });
fs.writeFileSync(path.join(folder, "expected.json"), JSON.stringify(pairs), { flag: "wx" });
