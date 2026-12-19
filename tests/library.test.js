"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const { searchKey, duplicateTitle, savedJob, readGearJob, createGearJob, measureGear } = require("../docs/app.js");

test("search matches Turkish accents, dotted and dotless i without changing titles", () => {
  assert.equal(searchKey("  İÇ DİŞLİ  "), "ic disli");
  assert.equal(searchKey("Şanzıman"), "sanziman");
  assert.equal(searchKey("Redüktör"), searchKey("REDUKTOR"));
});

test("copy titles stay distinct within the 60-character limit", () => {
  const label = "A".repeat(51) + "⚙️🔧🔧🔧";
  const used = new Set([label]);
  for (let i = 0; i < 20; i++) {
    const copy = duplicateTitle(label, used);
    assert.ok(!used.has(copy) && copy.length <= 60);
    assert.doesNotThrow(() => encodeURIComponent(copy));
    used.add(copy);
  }
});

test("library exports v1/v2 pairs and non-default measurement candidates without mutating the record", () => {
  const second = measureGear(20, 44.08, 0.08)[1];
  for (const data of [
    {module:2, teeth1:20, teeth2:40, angle:20},
    {module:2.5, teeth1:24, teeth2:36, angle:20, shift:-0.2, backlash:0.08},
    {module:second.module, teeth1:20, diameter:44.08, tolerance:0.08, angle:20}
  ]) {
    const original = createGearJob(data);
    const state = readGearJob(original);
    const before = JSON.stringify(state);
    assert.equal(savedJob(state),original);
    assert.equal(JSON.stringify(state),before);
  }
});

test("draft-only records cannot export a different or invalid job", () => {
  for (const z of ["20.5", "0", "2001"]) {
    assert.equal(savedJob({tool:"pair",values:["2","20",z,"40","0","0"]}),null);
  }
  assert.equal(savedJob({tool:"measure",values:["44","0.1","20","20"],selected:-1}),null);
});
