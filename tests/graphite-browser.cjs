"use strict";
const { spawn } = require("node:child_process");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

// node tests/graphite-browser.cjs <screenshots directory> [standalone preview HTML]
const standalone = Boolean(process.argv[3]);
const input = standalone ? path.resolve(process.argv[3]) : path.join(__dirname, "../docs/index.html");
const evidence = path.resolve(process.argv[2]);
fs.mkdirSync(evidence, { recursive: true });
const profile = fs.mkdtempSync(path.join(require("node:os").tmpdir(), "disli-web-profile-"));
const chrome = spawn(process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe", [
  "--headless", "--disable-gpu", "--disable-extensions", "--no-first-run", "--remote-debugging-pipe",
  "--no-default-browser-check", "--disable-background-networking", "--disable-sync",
  "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--disable-backgrounding-occluded-windows",
  "--user-data-dir=" + profile, "about:blank",
], { windowsHide: true, stdio: ["ignore", "ignore", "ignore", "pipe", "pipe"] });
let seq = 0;
let buffer = "";
const pending = new Map();
chrome.stdio[4].setEncoding("utf8");
chrome.stdio[4].on("data", (data) => {
  buffer += data;
  let end;
  while ((end = buffer.indexOf("\0")) >= 0) {
    const msg = JSON.parse(buffer.slice(0, end));
    buffer = buffer.slice(end + 1);
    if (msg.method === "Runtime.exceptionThrown") {
      const error = msg.params.exceptionDetails;
      console.error("Uncaught script error", error.exception?.description || error.text);
      process.exitCode = 1;
    }
    if (!pending.has(msg.id)) continue;
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    if (msg.error) reject(new Error(msg.error.message));
    else resolve(msg.result);
  }
});
function send(method, params = {}, sessionId) {
  return new Promise((resolve, reject) => {
    const id = ++seq;
    pending.set(id, { resolve, reject });
    chrome.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + "\0");
  });
}
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const timeout = setTimeout(() => {
  console.error("Chrome check timed out.");
  chrome.kill();
  process.exit(1);
}, 45000);

(async () => {
  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  const cmd = (method, params) => send(method, params, sessionId);
  await cmd("Runtime.enable");
  const evaluate = async (expression) => {
    const result = await cmd("Runtime.evaluate", { expression, returnByValue: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception.description);
    return result.result.value;
  };
  const wait = async (expression) => {
    for (let i = 0; i < 50; i++) {
      if (await evaluate(expression)) return;
      await sleep(100);
    }
    console.error(await evaluate("location.href+' '+document.body?.innerText.slice(0,340)"));
    assert.fail(expression);
  };
  const display = (fields) => evaluate(JSON.stringify(fields) +
    '.map(key => document.querySelector("[data-result=" + key + "]").textContent)');

  const device = (width, height) => cmd("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 600 });
  const screenshot = async (tag) => {
    const { data } = await cmd("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(evidence, tag + ".png"), Buffer.from(data, "base64"));
  };
  const state = (theme) => cmd("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: theme }] });
  const field = (selector, value) => evaluate(
    '((input, value) => { input.value = value; input.dispatchEvent(new Event("input", { bubbles: true })); })' +
    '(document.querySelector("' + selector + '"), ' + JSON.stringify(value) + ')');
  const site = require("node:http").createServer((req,res)=>{
    const name = req.url==="/gear/"?"index.html":req.url.replace(/^\/gear\//,"");
    const types={html:"text/html",js:"text/javascript",css:"text/css",webmanifest:"application/manifest+json",png:"image/png"};
    if(!/^[a-z0-9.-]+$/.test(name)||!types[name.split(".").pop()])return res.writeHead(404).end();
    res.setHeader("Content-Type",types[name.split(".").pop()]);
    const asset = path.join(path.dirname(input), name);
    if (!fs.existsSync(asset)) return res.writeHead(404).end();
    res.end(fs.readFileSync(asset));
  });
  if (!standalone) await new Promise(resolve=>site.listen(0,"127.0.0.1",resolve));
  site.unref();
  const base=standalone ? pathToFileURL(input).href : "http://127.0.0.1:"+site.address().port+"/gear/";
  const origin=standalone ? base+"#pair" : base;
  if (process.env.GEAR_THEME) {
    return await require("./theme-browser.cjs")({base,device,cmd,evaluate,wait,sleep,screenshot});
  }
  if (process.env.GEAR_RPM) {
    return await require("./rpm-browser.cjs")({base,device,state,cmd,evaluate,wait,field,sleep,screenshot});
  }
  if (process.env.GEAR_PLANET) {
    assert.ok(standalone);
    return await require("./planet-browser.cjs")({base,device,state,cmd,evaluate,wait,field,sleep,screenshot});
  }
  if (process.env.GEAR_DRAFT) {
    assert.ok(standalone, "Pass the single HTML file to test file: storage");
    await device(1100,800);
    return await require("./draft-race.cjs")({send, sessionId, origin, evidence, sleep});
  }
  if (process.env.GEAR_TOUCH) {
    await device(360,800);
    await state("light");
    await cmd("Emulation.setTouchEmulationEnabled", {enabled:true, maxTouchPoints:5});
    const tap = async selector => {
      const pos = await evaluate(`(() => {
        const el = document.querySelector(${JSON.stringify(selector)});
        el.scrollIntoView({block:"center"});
        const rect = el.getBoundingClientRect();
        return {x:rect.left+rect.width/2, y:rect.top+rect.height/2, width:rect.width};
      })()`);
      assert.ok(pos.width > 0, "Invisible control " + selector);
      await sleep(90);
      await cmd("Input.dispatchTouchEvent", {type:"touchStart",touchPoints:[{x:pos.x,y:pos.y}]});
      await cmd("Input.dispatchTouchEvent", {type:"touchEnd",touchPoints:[]});
      await sleep(180);
    };
    await cmd("Page.enable");
    await cmd("Page.navigate",{url:origin});
    await wait('document.readyState==="complete" && document.querySelector("#gear-diagram path")');
    await screenshot("light");
    const background = () => evaluate('getComputedStyle(document.documentElement).backgroundColor');
    const switchTheme = async () => {
      await tap("#settings summary");
      await tap("#theme-toggle");
      await tap("#settings summary");
    };
    await switchTheme();
    assert.equal(await background(),"rgb(32, 35, 39)");
    await screenshot("dark");
    await cmd("Page.reload");
    await sleep(500);
    assert.equal(await background(),"rgb(32, 35, 39)");
    await switchTheme();
    assert.equal(await background(),"rgb(238, 241, 244)");
    await tap('[data-preset="reduction"]');
    await tap('#gear-form [type=submit]');
    assert.deepEqual(await display(["center","ratio"]),["100","3"]);
    await tap('[data-preset="standard"]');
    assert.deepEqual(await display(["center","ratio"]),["60","2"]);
    await tap('.tool-nav [href="#measure"]');
    await tap('#measure-form [type=submit]');
    await wait('document.querySelector("#module-candidates tr")');
    await tap('.mechanisms summary');
    await tap('.tool-nav [href="#pair"]');
    await tap('#my-projects');
    await field('#project-name','Mobil');
    await tap('#save-project');
    await wait('document.querySelector("#project-list").value==="Mobil"');
    await tap('#copy-project');
    await wait('document.querySelector("#project-list").length===2');
    console.log("PASS touch: theme, persistence, presets, calculation, navigation, measurement, save and copy");
    await cmd("Page.addScriptToEvaluateOnNewDocument",{source:
      'window.matchMedia=undefined; String.prototype.matchAll=undefined; Object.defineProperty(window,"localStorage",{get(){throw new Error("blocked")}});'});
    await cmd("Page.reload");
    await sleep(550);
    await switchTheme();
    assert.equal(await background(),"rgb(32, 35, 39)");
    await tap('[data-preset="reduction"]');
    assert.deepEqual(await display(["center"]),["100"]);
    console.log("PASS restricted viewer: theme and calculation without storage or matchMedia");
    await cmd("Emulation.setScriptExecutionDisabled",{value:true});
    await cmd("Page.reload");
    await sleep(600);
    await screenshot("preview");
    const {root}=await cmd("DOM.getDocument");
    const {nodeId}=await cmd("DOM.querySelector",{nodeId:root.nodeId, selector:"#startup-help"});
    assert.ok(nodeId, "Missing help in a script-blocking preview");
    assert.ok((await cmd("DOM.getBoxModel",{nodeId})).model.height>0);
    const form=await cmd("DOM.querySelector",{nodeId:root.nodeId,selector:"#gear-form"});
    await assert.rejects(cmd("DOM.getBoxModel",{nodeId:form.nodeId}));
    console.log("PASS JavaScript disabled: visible preview help");
    return;
  }
  await device(1440,900);
  await state("dark");
  await cmd("Page.navigate",{url:origin});
  await wait('document.querySelector("#gear-diagram path")');
  const click = selector => evaluate('document.querySelector('+JSON.stringify(selector)+').click()');
  const value = id => evaluate('document.getElementById("'+id+'").value');
  assert.deepEqual(await display(["ratio","center","d1","d2"]), ["2","60","40","80"]);
  await screenshot("desktop");
  const libraryKey = "disli.v1.library";
  const readLibrary = () => evaluate('JSON.parse(localStorage.getItem("disli.v1.library"))');
  const loadLibrary = async items => {
    await evaluate('localStorage.setItem("' + libraryKey + '",' + JSON.stringify(JSON.stringify(items)) + ')');
    await cmd("Page.reload");
    await wait('document.querySelector("#gear-diagram path") && document.readyState==="complete"');
    await click("#projects summary");
  };
  const first = { name:"Redüktör", state:{ tool:"pair", values:["2","20","20","40","0","0"], selected:-1 } };
  const second = { name:first.name, state:{ ...first.state, values:["2,5","20","20","60","0","0"] } };
  await loadLibrary([first,second]);
  const select = index => evaluate(`(() => {
    const list = document.querySelector("#project-list");
    list.selectedIndex = ${index};
    list.dispatchEvent(new Event("change"));
  })()`);
  await select(1);
  await evaluate("window.AndroidGearFiles = {saveGearJob(v){window.capturedJob=JSON.parse(v)}}");
  await click("#export-project");
  assert.deepEqual(await evaluate("[capturedJob.Module,capturedJob.Teeth1,capturedJob.Teeth2]"),[2.5,20,60]);
  await evaluate("delete window.AndroidGearFiles");
  assert.match(await evaluate('document.querySelector("#project-info").textContent'), /20\/60/);
  await click("#open-project");
  assert.deepEqual(await display(["center"]),["100"],"Opening second same-name item must match its summary");
  await click("#projects summary");
  await click("#copy-project");
  await wait('document.getElementById("project-list").length===3');
  assert.deepEqual((await readLibrary())[0].state,second.state);
  await select(2);
  await evaluate('window.confirm=()=>true');
  await click("#remove-project");
  await wait('document.getElementById("project-list").length===2');
  assert.deepEqual((await readLibrary()).slice(1),[first]);
  console.log("PASS same-name selection, open, copy and single delete");
  await click('[data-preset="standard"]');
  const other = await send("Target.createTarget", { url: "about:blank" });
  const tab = await send("Target.attachToTarget", { targetId: other.targetId, flatten: true });
  const remote = async expression => {
    const r = await send("Runtime.evaluate", {expression, returnByValue:true, awaitPromise:true}, tab.sessionId);
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception.description);
    return r.result.value;
  };
  await loadLibrary([first]);
  await send("Page.navigate", {url:origin}, tab.sessionId);
  await wait('document.querySelector("#project-list")?.length===1');
  await remote(`new Promise(resolve => {
    const ready = () => document.querySelector("#gear-diagram path") && document.readyState==="complete"
        ? resolve(true) : setTimeout(ready, 50);
    ready();
  })`);
  await remote(`window.confirm=()=>true; document.querySelector("#remove-project").onclick()`);
  await remote(`document.querySelector('[data-preset="reduction"]').click();
    document.querySelector("#project-name").value="Redüktör";
    document.querySelector("#save-project").onclick()`);
  await wait('document.querySelector("#project-list").value==="" && document.querySelector("#remove-project").disabled');
  await evaluate('window.confirm=()=>true');
  await click("#remove-project");
  assert.deepEqual((await readLibrary()).map(x => x.state.values[3]), ["60"]);
  assert.equal(await evaluate('document.querySelector("#open-project").disabled'),true);
  await click('[data-preset="compact"]');
  await wait('!document.querySelector("#draft-warning").hidden');
  assert.equal(await evaluate('JSON.parse(localStorage.getItem("disli.v1.pair")).values[3]'),"60");
  assert.match(await evaluate('document.querySelector("#project-status").textContent'),/kaydedilemedi/);
  // Queue two writes under the same Web Lock and release them in a fixed order.
  await remote(`new Promise(resolve => {
    navigator.locks.request("disli.v1.library", () => new Promise(release => {
      window.unlock = release;
      resolve(true);
    }));
  })`);
  await remote(`document.querySelector("#project-name").value="Yeni";
    document.querySelector("#save-project").click()`);
  await field("#project-name","Eski");
  await click("#save-project");
  await remote("window.unlock()");
  await wait('!document.querySelector("#project-search").disabled');
  assert.deepEqual((await readLibrary()).map(x=>x.name),["Yeni",first.name]);
  await send("Target.closeTarget", {targetId:other.targetId});
  console.log("PASS two tabs: replaced title, stale selection, changed draft and overlapping writes");

  for (const bad of [null, {...first,extra:7}, {...first,state:{...first.state,extra:7}},
      {...first,state:{...first.state,values:["2","20","20,5","40","0","0"]}}, first]) {
    await loadLibrary([first,bad]);
    assert.ok(await evaluate('["save","remove","copy"].every(id=>document.getElementById(id+"-project").disabled)'));
    assert.deepEqual(await readLibrary(),[first,bad]);
  }
  await loadLibrary([first]);
  await evaluate(`window.confirm=()=>true;
    window.originalSet=Storage.prototype.setItem; Storage.prototype.setItem=()=>{throw new DOMException("Storage full","QuotaExceededError")}`);
  await field("#project-name","Yeni");
  for (const action of ["save","copy","remove"]) {
    await click("#"+action+"-project");
    await wait('!document.querySelector("#project-search").disabled');
    assert.match(await evaluate('document.querySelector("#project-status").textContent'),/Kaydedilemedi|Silinemedi/);
    assert.deepEqual(await readLibrary(),[first]);
  }
  console.log("PASS damaged, unknown, indistinguishable and write failure protection");
  await evaluate("Storage.prototype.setItem=window.originalSet;true");
  await click('[data-preset="standard"]');
  await loadLibrary([]);
  await click("#projects summary");
  if (!standalone) {
    await wait("navigator.serviceWorker.controller !== null");
    await cmd("Network.enable");
    await cmd("Network.emulateNetworkConditions",{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
    site.close();
    await cmd("Page.reload");
    await sleep(500);
    assert.deepEqual(await display(["center","ratio"]),["60","2"]);
    console.log("PASS offline reload after stopping local web server");
  }
  await click('[data-zoom="25"]');
  assert.equal(await evaluate('document.querySelector("#gear-diagram").style.transform'),"scale(1.25)");
  await click('[data-zoom="0"]');
  await field("#teeth-1","20,5");
  assert.equal(await evaluate("document.querySelector('#download-csv').disabled"),false);
  assert.equal(await value("teeth-1"),"20");
  await field("#teeth-1","24");
  await click("#undo"); assert.equal(await value("teeth-1"),"20");
  await click("#redo"); assert.equal(await value("teeth-1"),"24");
  await click('[data-preset="reduction"]');
  await click("#projects summary");
  await field("#project-name","Redüktör");
  await click("#save-project");
  await wait('!document.querySelector("#project-search").disabled');
  assert.equal(await value("project-list"),"Redüktör");
  const [original] = await readLibrary();
  await click('[data-preset="standard"]');
  await wait('JSON.parse(localStorage.getItem("disli.v1.pair"))?.values[3]==="40" && document.querySelector("#project-status").textContent==="Taslak bu cihazda"');
  const priorDraft = await evaluate('localStorage.getItem("disli.v1.pair")');
  await field("#project-search","deneme");
  assert.ok(await evaluate('["open","copy","export","remove"].every(id => document.getElementById(id+"-project").disabled)'));
  await evaluate('window.confirm=()=>true');
  await click("#remove-project");
  assert.deepEqual(await readLibrary(),[original]);
  await field("#project-search","REDUKTOR");
  assert.equal(await value("project-list"), "Redüktör");
  await click("#copy-project");
  await wait('!document.querySelector("#project-search").disabled');
  assert.equal(await value("project-list"), "Redüktör · Kopya");
  assert.equal(await value("teeth-2"),"40");
  const downloadPath = fs.mkdtempSync(path.join(evidence, "export-"));
  await send("Browser.setDownloadBehavior",{behavior:"allow",downloadPath});
  await click("#export-project");
  const exported = path.join(downloadPath, "disli-atolyesi.gearjob");
  for (let attempt=0; attempt<100 && !fs.existsSync(exported); attempt++) await sleep(50);
  const data = JSON.parse(fs.readFileSync(exported, "utf8"));
  assert.deepEqual([data.Module,data.Teeth1,data.Teeth2],[2.5,20,60]);
  assert.deepEqual((await readLibrary())[1],original);
  assert.deepEqual(await display(["center"]),["60"]);
  assert.equal(await evaluate('localStorage.getItem("disli.v1.pair")'),priorDraft);
  await screenshot("library");
  await device(390,850);
  await evaluate('document.getElementById("projects").scrollIntoView()');
  await screenshot("library-mobile");
  const {root} = await cmd("DOM.getDocument");
  const {nodeId} = await cmd("DOM.querySelector",{nodeId:root.nodeId, selector:"#import-job"});
  await cmd("DOM.setFileInputFiles",{nodeId,files:[exported]});
  await wait('document.querySelector("[data-result=center]").textContent==="100"');
  assert.deepEqual((await readLibrary())[1],original);
  await click("#undo");
  assert.deepEqual(await display(["center"]),["60"]);
  await click("#projects summary");
  console.log("PASS REDUKTOR, copy, real export, 60 mm draft, 100 mm reimport and unchanged original",exported);
  await device(1440,900);
  await click("#open-project");
  assert.equal(await value("teeth-2"),"60");
  await cmd("Page.reload");
  await sleep(500);

  assert.equal(await value("teeth-2"),"60");
  console.log("PASS reference, zoom, fraction, undo, redo, library, reload");
  const upload = async job => {
    await evaluate('(()=>{const f=new DataTransfer();f.items.add(new File(['+JSON.stringify(JSON.stringify(job))+'],"a.gearjob"));const i=document.getElementById("import-job");i.files=f.files;i.dispatchEvent(new Event("change"))})()');
    await sleep(120);
  };
  const job={Version:1,Kind:"ExternalSpur",Module:2,Teeth1:20,PressureAngle:20};
  await upload({...job,Teeth2:40});
  assert.equal(await value("teeth-2"),"40");
  await upload({...job,Version:2,Teeth2:44,ProfileShift:0.1,Backlash:0.02});
  assert.equal(await value("shift"),"0,1");
  await upload({...job,Teeth2:40.5});
  assert.equal(await value("teeth-2"),"44");
  await upload({...job,MeasuredDiameter:44,MeasurementTolerance:0.2});
  assert.equal(await value("measurement-tolerance"),"0,2");
  assert.equal(await evaluate('location.hash'),"#measure");
  await click('#module-candidates tr:nth-child(2) input');
  await click('#undo');
  assert.equal(await evaluate("document.querySelector('#module-candidates input').checked"),true);
  await click("#redo");
  assert.equal(await evaluate("document.querySelectorAll('#module-candidates input')[1].checked"),true);
  await click('#module-candidates tr:nth-child(3) input');
  await click('#undo');
  assert.equal(await evaluate("document.querySelectorAll('#module-candidates input')[1].checked"),true);
  assert.equal(await evaluate("document.querySelector('#redo').disabled"),false, "Undo must preserve the next candidate");
  await click('#redo');
  assert.equal(await evaluate("document.querySelectorAll('#module-candidates input')[2].checked"),true);
  await click('a[href="#pair"]');
  await sleep(100);
  await click('[data-preset="standard"]');
  console.log("PASS v1, v2, invalid file, measured project and candidate undo");
  for(const width of [320,360,390,512,768,1024,1152,1440]){
    await device(width,850);
    await sleep(100);
    assert.equal(await evaluate("document.documentElement.scrollWidth<=innerWidth"),true,"overflow "+width);
    const overflow=await evaluate('Array.from(document.querySelectorAll("main *")).filter(e=>e.clientWidth>1&&!e.closest("details:not([open])")&&e.scrollWidth>e.clientWidth+3).map(e=>[e.tagName,e.id,e.className.toString(),e.clientWidth,e.scrollWidth]).slice(0,4)');
    assert.deepEqual(overflow.filter(e=>e[0]!=="THEAD" && e[1]!=="import-job"),[]);
    if(width===390){await evaluate("window.scrollTo(0,0)");await sleep(120);await screenshot("mobile");}
    await click("#projects summary");
    assert.equal(await evaluate("document.documentElement.scrollWidth<=innerWidth"),true,"library overflow "+width);
    await click("#projects summary");
  }
  console.log("PASS layout 320–1440");
  await click("#language");
  await sleep(600);
  await wait('document.documentElement.lang === "en" && document.querySelector("#drawing-title").textContent === "Preview"');
  await screenshot("english");
  const csv = await evaluate("createCsv(calculateGearPair(2.5,20,40,20,0.1,0.02))");
  assert.match(csv, /Dimension;Value;Unit/);
  assert.match(csv, /Module \(m\);2\.5;mm/);
  assert.match(csv, /Total circular backlash;0\.02;mm/);
  assert.doesNotMatch(csv, /undefined|kaydırma|çapı/);
  if (!await evaluate("document.querySelector('.adjustments').open")) await click(".adjustments summary");
  assert.match(await evaluate("document.querySelector('.adjustments').innerText"), /Backlash j/);
  for (const width of [320,390,768,1152,1440]) {
    await device(width, 800);
    for (const hash of ["measure", "pair"]) {
      await click('a[href="#' + hash + '"]');
      await wait('!document.getElementById("' + hash + '").hidden');
      assert.ok(await evaluate("document.documentElement.scrollWidth<=innerWidth"), hash+" overflows at "+width);
    }
  }
  console.log("PASS English CSV, adjustments and both pages at five widths");
  const beforeFraction=await value("teeth-1");
  await field("#teeth-1","20.5");
  assert.equal(await value("teeth-1"),beforeFraction);
  assert.ok(await evaluate('!document.querySelector(".ratio-base").hidden'));
  console.log("PASS English and validation");
  const raw = await evaluate(`(() => {
    const key = "disli.v1.library";
    const bad = "[null," + localStorage.getItem(key).slice(1);
    localStorage.setItem(key, bad);
    return bad;
  })()`);
  await cmd("Page.reload");
  await wait('document.querySelector("#save-project")?.disabled === true');
  assert.equal(await value("project-list"),"Redüktör · Kopya");
  assert.ok(await evaluate('document.querySelector("#copy-project").disabled'));
  await click("#open-project");
  assert.equal(await value("teeth-2"),"60");
  assert.equal(await evaluate('localStorage.getItem("disli.v1.library")'),raw);
  console.log("PASS read-only recovery and invalid ratio display");

})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
}).finally(async () => {
  clearTimeout(timeout);
  await send("Browser.close").catch(() => {});
});
