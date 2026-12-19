"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const { calculateGearPair } = require("../docs/app.js");

function near(actual, reference, label) {
  assert.ok(Number.isFinite(actual) && Math.abs(actual - reference) <= 2e-10 * Math.abs(reference),
    label + ": " + actual + " vs " + reference);
}

test("independent pitch, tangent and thickness checks across 1800 balanced pairs", () => {
  // Work in units of one module. Construct the full line of action from
  // right triangles at the two tip circles, without calling the shared solver.
  for (const m of [0.000001, 0.25, 1.375, 2, 10000])
    for (const z of [17, 20, 101, 2000, 10000])
      for (const w of [18, 40, 241, 1999])
        for (const degrees of [14.5, 20, 25])
          for (const shift of [-0.25, 0, 0.25])
            for (const gap of [0, 0.05]) {
              const pair = calculateGearPair(m, z, w, degrees, shift, gap * m);
              const angle = degrees * Math.PI / 180;
              const distance = (z + w) / 2;
              const tangent = (count, x) => {
                const tip = count / 2 + 1 + x;
                const base = count / 2 * Math.cos(angle);
                return Math.sqrt(tip ** 2 - base ** 2);
              };
              const path = tangent(z, shift) + tangent(w, -shift) - distance * Math.sin(angle);
              near(pair.contactRatio, path / (Math.PI * Math.cos(angle)), "contact ratio");
              near(pair.center / m, distance, "center");
              near(pair.ratio * z, w, "ratio");
              near((pair.toothThickness + pair.toothThickness2) / m + gap, Math.PI, "tooth sum");
              near((pair.toothThickness - pair.toothThickness2) / m, 4 * shift * Math.tan(angle), "shift");
              for (const [i, count, x] of [[1, z, shift], [2, w, -shift]]) {
                near(pair["d" + i] * Math.PI / count, pair.pitch, "circular pitch");
                near(pair["da" + i] / m, count + 2 + 2 * x, "tip");
                near(pair["df" + i] / m, count - 2.5 + 2 * x, "root");
                near(pair["db" + i] / m, count * Math.cos(angle), "base circle");
              }
            }
});
