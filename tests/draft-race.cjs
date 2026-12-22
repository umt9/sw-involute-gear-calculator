"use strict";
// GEAR_DRAFT=1 node tests/graphite-browser.cjs <evidence> <standalone HTML>
// CHROME_PATH can point to msedge.exe. Only the harness's fresh profile is used.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

module.exports = async function checkDrafts({send, sessionId, origin, evidence, sleep}) {
  const A = sessionId;
  const {targetId} = await send("Target.createTarget", {url:"about:blank"});
  const {sessionId:B} = await send("Target.attachToTarget", {targetId, flatten:true});
  const both = fn => Promise.all([A,B].map(fn));
  const run = async (tab, fn, ...args) => {
    const r = await send("Runtime.evaluate", {
      expression:"(" + fn.toString() + ")(..." + JSON.stringify(args) + ")",
      awaitPromise:true, returnByValue:true
    }, tab);
    if (r.exceptionDetails) throw Error(r.exceptionDetails.exception.description);
    return r.result.value;
  };
  async function wait(fn) {
    for (let i=0; i<100; i++) {
      if (await fn()) return;
      await sleep(40);
    }
    assert.fail("Timed out: " + fn);
  }
  async function open(tab) {
    await send("Page.navigate",{url:"about:blank"},tab);
    await wait(() => run(tab, () => location.href === "about:blank").catch(()=>false));
    await send("Page.navigate",{url:origin},tab);
    await wait(() => run(tab, () => document.readyState === "complete" &&
      location.protocol === "file:" && !!document.querySelector("#gear-diagram path")).catch(()=>false));
  }
  const info = tab => run(tab, () => {
    const id = name => document.getElementById(name);
    return {
      value:id("teeth-2").value, center:document.querySelector("[data-result=center]").textContent,
      raw:localStorage.getItem("disli.v1.pair"), status:id("project-status").textContent,
      warning:id("draft-warning").hidden ? "" : id("draft-message").textContent,
      backup:!id("draft-backup").disabled
    };
  });
  const edit = (tab,z) => run(tab, value => {
    const field = document.getElementById("teeth-2");
    field.value = value;
    field.dispatchEvent(new Event("input",{bubbles:true}));
  }, String(z));
  const saved = "Taslak bu cihazda";
  const ready = async tab => wait(async () => (await info(tab)).status !== "Taslak kaydediliyor…");
  const original = JSON.stringify({tool:"pair",values:["2","20","20","40","0","0"],selected:-1});
  async function reset() {
    await run(A, raw => localStorage.setItem("disli.v1.pair",raw),original);
    await both(open);
    for (const r of await both(info)) {
      assert.equal(r.value,"40");
      assert.equal(r.raw,original);
    }
  }
  async function backup(tab, expected) {
    const folder = fs.mkdtempSync(path.join(evidence,"backup-"));
    await send("Browser.setDownloadBehavior",{behavior:"allow",downloadPath:folder});
    await run(tab, () => document.getElementById("draft-backup").click());
    const file = path.join(folder,"disli-atolyesi.gearjob");
    await wait(() => fs.existsSync(file));
    const job = JSON.parse(fs.readFileSync(file,"utf8"));
    assert.deepEqual([job.Module,job.Teeth1,job.Teeth2],[2,20,Number(expected)]);
    return file;
  }
  console.log((await send("Browser.getVersion")).product,origin);
  await open(A);
  await reset();
  await edit(A,60);
  await ready(A);
  assert.equal((await info(A)).status,saved);
  await open(A);
  assert.equal((await info(A)).center,"80");
  await edit(B,50);
  await ready(B);
  const stale = await info(B);
  assert.match(stale.warning,/başka bir sekmede/);
  assert.equal(stale.center,"70");
  assert.equal(stale.raw,(await info(A)).raw);
  assert.notEqual(stale.status,saved);
  console.log("PASS single tab, legacy restore, sequential conflict",await backup(B,50));

  // Hold the real cross-tab lock. Delayed edits must neither commit early
  // nor overwrite a replacement that arrived while they were queued.
  for (const replace of [false,true]) {
    await reset();
    await run(B, () => new Promise(resolve => {
      navigator.locks.request("disli.v1.pair", () => new Promise(unlock => {
        window.releaseDraft = unlock;
        resolve(true);
      }));
    }));
    for (const z of [45,55,65]) await edit(A,z);
    assert.equal((await info(A)).raw,original);
    await run(B, replace => {
      if (replace) {
        const draft = JSON.parse(localStorage.getItem("disli.v1.pair"));
        draft.values[3] = "75";
        localStorage.setItem("disli.v1.pair",JSON.stringify(draft));
      }
      window.releaseDraft();
    },replace);
    await ready(A);
    const result = await info(A);
    assert.equal(result.value,"65");
    assert.equal(JSON.parse(result.raw).values[3],replace?"75":"65");
    assert.equal(result.status===saved,!replace);
    assert.equal(!!result.warning,replace);
  }
  console.log("PASS queued newest edit and stale queue refusal");

  // Independent renderers use the same deadline. Only count trials where
  // the two input handlers actually overlap. No storage hooks in this test.
  let trials=0;
  for(let attempt=0;attempt<18 && trials<6;attempt++) {
    await reset();
    const deadline = Date.now()+120;
    const times = await both(tab => run(tab,(at,z) => {
      const now = () => performance.timeOrigin + performance.now();
      const field = document.getElementById("teeth-2");
      field.value=z;
      const event = new Event("input",{bubbles:true});
      while(now()<at) {}
      const start=now();
      field.dispatchEvent(event);
      return [start,now()];
    },deadline,tab===A?"60":"50"));
    const overlap = Math.min(...times.map(t=>t[1])) - Math.max(...times.map(t=>t[0]));
    await both(ready);
    await sleep(80);
    const results=await both(info);
    console.log(JSON.stringify({attempt,overlap,times,results}));
    assert.deepEqual(results.map(r=>r.center),["80","70"]);
    assert.equal(results.filter(r=>r.status===saved).length,1);
    const winner=results.findIndex(r=>r.status===saved), loser=1-winner;
    assert.equal(results[0].raw,results[1].raw);
    assert.equal(JSON.parse(results[0].raw).values[3],results[winner].value);
    assert.match(results[loser].warning,/başka bir sekmede/);
    assert.ok(results[loser].backup);
    const tab=[A,B][loser];
    if(overlap>0) {
      if (!trials) {
        const shot=await send("Page.captureScreenshot",{format:"png"},tab);
        fs.writeFileSync(path.join(evidence,"conflict.png"),Buffer.from(shot.data,"base64"));
      }
      console.log("PASS backup",await backup(tab,results[loser].value));
      trials++;
    }
    await both(open);
    for(const r of await both(info)) assert.equal(r.value,results[winner].value);
  }
  assert.equal(trials,6);
  console.log("PASS 6 overlapping draft writes, loser exports and reloads");

  await reset();
  await run(A, () => {
    const write=Storage.prototype.setItem;
    Storage.prototype.setItem=function(k,v) {
      if(k==="disli.v1.pair") throw new DOMException("full","QuotaExceededError");
      return write.call(this,k,v);
    };
  });
  await edit(A,56);
  await ready(A);
  const failed=await info(A);
  assert.equal(failed.raw,original);
  assert.notEqual(failed.status,saved);
  assert.match(failed.warning,/kaydedilemedi/);
  assert.equal(failed.value,"56");
  console.log("PASS write failure and recovery file",await backup(A,56));
  await send("Page.enable",{},B);
  await send("Page.addScriptToEvaluateOnNewDocument",{
    source:'Object.defineProperty(navigator,"locks",{value:undefined})'
  },B);
  await open(B);
  assert.equal(await run(B, () => typeof navigator.locks),"undefined");
  assert.match((await info(B)).warning,/Otomatik kayıt kapalı/);
  await edit(B,58);
  await ready(B);
  const locked=await info(B);
  assert.equal(locked.raw,original);
  assert.match(locked.warning,/Otomatik kayıt kapalı/);
  assert.equal(locked.value,"58");
  assert.notEqual(locked.status,saved);
  console.log("PASS no lock support, no unsafe fallback",await backup(B,58));
};
