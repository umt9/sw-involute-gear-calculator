"use strict";

const assert = require("node:assert/strict");
const { test } = require("node:test");
const { createGearJob, readGearJob, calculateGearPair, renderDiagram, parseDecimal } = require("../docs/app.js");

const standard = { module: 2, teeth1: 20, teeth2: 40, angle: 20 };

test("v1 and v2 imports preserve values, including decimal comma and BOM", () => {
  const plain = readGearJob("\uFEFF" + createGearJob(standard));
  assert.deepEqual(plain, { tool: "pair", values: ["2", "20", "20", "40", "0", "0"], selected: -1 });
  const adjusted = readGearJob(createGearJob({ ...standard, shift: -0.1, backlash: 1e-8 }));
  assert.equal(adjusted.values[4], "-0,1");
  assert.equal(parseDecimal(adjusted.values[5]), 1e-8);
});

test("measured project restores the selected candidate, not just its nearest neighbor", () => {
  const job = createGearJob({ module: 2.5, teeth1: 20, angle: 20, diameter: 44, tolerance: 0.1 });
  const state = readGearJob(job);
  assert.equal(state.tool, "measure");
  assert.deepEqual(state.values, ["44", "0,1", "20", "20"]);
  assert.ok(state.selected > 0);
});

test("invalid or unsupported jobs cannot replace a working project", () => {
  const job = JSON.parse(createGearJob(standard));
  for (const change of [
    { Version: 3 }, { Version: 2 }, { Teeth1: 20.1 }, { Teeth2: "40" }, { Kind: "Helical" },
    { SingleGear: {} }, { MeasuredDiameter: 44 }, { TargetRatio: 2 }, { PressureAngle: 45 },
    { ProfileShift: 0.2 }, { Module: null }, { Backlash: -1, Version: 2 }
  ]) assert.throws(() => readGearJob(JSON.stringify({ ...job, ...change })));
  assert.throws(() => readGearJob("{"));
  const raw = JSON.stringify(job);
  for (const extra of ['"Teeth1":21', '"Unexpected":2', '"ProfileShift":1e-999', '"Backlash":-1e-999',
      '"PinionRightHand":0', '"Teeth\\u0031":40']) {
    assert.throws(() => readGearJob(raw.replace("{", "{" + extra + ",")));
  }
  assert.throws(() => readGearJob(raw.replace('"Teeth1":20', '"Teeth1":20.0000000000000001')));
  assert.equal(readGearJob(raw.replace("{", '{"ProfileShift":0e-9,')).values[4], "0");
});

test("schematic flanks change with backlash and stay finite at both display limits", () => {
  function draw(teeth, gap) {
    const group = {};
    renderDiagram({ setAttribute() {} }, group, calculateGearPair(2, teeth, 40, 20, 0, gap));
    assert.doesNotMatch(group.innerHTML, /NaN|Infinity/);
    return group.innerHTML;
  }
  assert.notEqual(draw(20, 0), draw(20, 0.1));
  for (const count of [3, 240, 241, 10000]) draw(count, 0);
});
