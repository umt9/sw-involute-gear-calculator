"use strict";
const assert = require("node:assert/strict");
module.exports = async ({base,device,state,cmd,evaluate,wait,field,sleep,screenshot,native=false}) => {
  const el=id=>"document.getElementById("+JSON.stringify(id)+")";
  const click=id=>evaluate(el(id)+".click()");
  const val=id=>evaluate(el(id)+".value");
  const text=id=>evaluate(el(id)+".textContent");
  const set=(id,value)=>field("#"+id,value);
  const route=async hash=>{
    await evaluate("location.hash="+JSON.stringify(hash));
    await wait("!"+el(hash)+".hidden");
    await evaluate("scrollTo(0,0)");
  };
  const widthOK=()=>evaluate("document.documentElement.scrollWidth<=innerWidth+1");
  if(!native){
    await state("light");await device(1366,910);
    await cmd("Page.navigate",{url:base+"#workshop"});
  }
  await wait('typeof document.setRatioGoal==="function" && typeof document.rpmAnimationRate==="function"');
  if(!native)await click("open-rpm");
  else await wait('location.hash==="#rpm"');
  await wait('!document.querySelector("#rpm").hidden');
  assert.match(await text("rpm-value-out"),/375/);
  assert.match(await text("rpm-direction"),/Ters/);
  await click("rpm-by-speed");
  await set("rpm-out","600");
  assert.equal(await text("rpm-value-ratio"),"2,5 : 1");
  await screenshot("speed-tool");
  await click("rpm-transfer");await wait('!document.querySelector("#pair").hidden');
  assert.equal(await val("pair-ratio-value"),"2,5:1");
  assert.equal(await val("pair-ratio-input-rpm"),"1500");
  assert.match(await text("pair-ratio-output-rpm"),/750/);
  assert.equal(await evaluate(el("pair-ratio-choices")+".children.length"),3);
  await click("pair-ratio-choice-2");assert.equal(await val("teeth-2"),"40");
  await click("pair-ratio-apply");
  assert.match(await text("pair-ratio-output-rpm"),/^600 /);
  await click("pair-ratio-plus");assert.equal(await val("pair-ratio-value"),"2,6:1");
  await click("pair-ratio-minus");assert.equal(await val("pair-ratio-value"),"2,5:1");
  await set("pair-ratio-desired-rpm","375");await click("pair-ratio-derive");
  assert.equal(await val("pair-ratio-value"),"4:1");
  for(let i=0;i<2;i++)await evaluate(el("pair-ratio-presets")+".children[2].click()");
  assert.match(await text("pair-ratio-status"),/Tam hedef/);
  await set("pair-ratio-limit","204");await click("pair-ratio-apply");
  assert.match(await text("pair-ratio-output-rpm"),/^375 /);
  await evaluate(el('projects')+".open=true");
  await set("project-name","Hız 350");await click("save-project");
  await wait(el("project-list")+".length===1");
  await click("pair-ratio-teeth");await click("open-project");
  assert.equal(await val("pair-ratio-limit"),"204");assert.equal(await val("pair-ratio-input-rpm"),"1500");
  assert.match(await text("pair-ratio-output-rpm"),/^375 /);
  console.log("PASS pair alternatives, decimal ratio +/- presets, rpm 750 to 600 to 375, saved settings");
  await route("rpm");await set("rpm-kind","pg");await set("rpm-out","750");
  assert.equal(await evaluate(el("rpm-transfer")+".disabled"),true);
  await set("rpm-out","375");
  assert.match(await text("rpm-direction"),/Aynı/);
  await click("rpm-transfer");await wait('!document.querySelector("#planet").hidden');
  assert.equal(await val("pg-ratio-value"),"4:1");
  await set("pg-clearance","0,5");await set("pg-ratio-limit","50");
  assert.equal(await evaluate(el("pg-ratio-choices")+".children.length"),3);
  await click("pg-ratio-apply");
  assert.equal(await text("pg-space"),"48,75 mm");assert.match(await text("pg-ratio-output-rpm"),/^375 /);
  await evaluate(el('pg-library')+".open=true");await set("pg-name","Redüktör");await click("pg-save");
  await wait(el("pg-saved")+".value!==''");
  await click("pg-reset");await click("pg-open");
  assert.equal(await val("pg-ratio-input-rpm"),"1500");
  assert.equal(await val("pg-ratio-limit"),"50");assert.equal(await text("pg-ratio"),"4 : 1");
  await evaluate(el("pg-library")+".open=false;scrollTo(0,0)");
  await sleep(120);await screenshot("planet-rpm");
  console.log("PASS planet direction, 4:1, area, restored local search and speed");
  if(!native){
    for(const w of [320,390,768,1280]){
      await device(w,860);await sleep(110);
      for(const hash of ["pair","planet","rpm"]){
        await route(hash);
        assert.ok(await widthOK(),hash+" overflow "+w);
        if(w===390){
          if(hash!=="rpm")await evaluate(el(hash==="pair"?"pair-ratio-goal":"pg-ratio-goal")+'.scrollIntoView({block:"start"})');
          await screenshot("mobile-"+hash);
        }
      }
    }
    await click("language");
    await wait('document.documentElement.lang==="en" && typeof document.rpmAnimationRate==="function"');
    await route("rpm");assert.equal(await text("rpm-title"),"Speed calculator");
    await route("pair");assert.match(await text("pair-ratio-output-rpm"),/375 rpm/);
    await screenshot("english-pair");
    console.log("PASS mobile 320/390/768/1280, language, speed calculator");
  }
};
