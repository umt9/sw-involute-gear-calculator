"use strict";
// Attach only to the test instance's ephemeral WebView2 port, inside its portable folder.
const fs=require("node:fs"),path=require("node:path");
const folder=process.argv[2];
const edge=process.argv[3];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const deadline=setTimeout(()=>{console.error("WebView timeout");process.exit(1)},45000);
(async()=>{
  let tab;
  for(let i=0;i<100&&!tab;i++){
    await sleep(250);
    const file=edge?path.join(folder,"profile","DevToolsActivePort"):path.join(folder,"DisliAtolyesi","Mechanisms360","EBWebView","DevToolsActivePort");
    if(!fs.existsSync(file))continue;
    const port=Number(fs.readFileSync(file,"utf8").split("\n")[0]);
    if(!port)continue;
    const tabs=await fetch("http://127.0.0.1:"+port+"/json/list").then(r=>r.json()).catch(()=>[]);
    tab=tabs.find(t=>t.type==="page" && (edge||t.url.startsWith("https://mechanisms.example/")));
  }
  if(!tab)throw Error("No local test tab");
  const ws=new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((ok,err)=>{ws.onopen=ok;ws.onerror=err});
  let id=0;
  const pending=new Map();
  ws.onmessage=e=>{
    const msg=JSON.parse(e.data);
    if(pending.has(msg.id)){pending.get(msg.id)(msg);pending.delete(msg.id)}
  };
  const cmd=(method,params={})=>new Promise((ok,err)=>{
    pending.set(++id,m=>m.error?err(Error(m.error.message)):ok(m.result));
    ws.send(JSON.stringify({id,method,params}));
  });
  const evaluate=async expression=>{
    const r=await cmd("Runtime.evaluate",{expression,returnByValue:true});
    if(r.exceptionDetails)throw Error(r.exceptionDetails.exception.description);
    return r.result.value;
  };
  const field=(s,v)=>evaluate('(()=>{const e=document.querySelector('+JSON.stringify(s)+');e.value='+JSON.stringify(v)+';e.dispatchEvent(new Event("input",{bubbles:true}))})()');
  const wait=async expr=>{for(let i=0;i<60;i++){if(await evaluate(expr))return;await sleep(100)}throw Error(await evaluate("document.body.innerText.slice(0,400)"))};
  const screenshot=async name=>fs.writeFileSync(path.join(folder,name+".png"),Buffer.from((await cmd("Page.captureScreenshot",{format:"png"})).data,"base64"));
  try{
    console.log(edge?"Edge":"WebView",await evaluate("[innerWidth,innerHeight]"));
    const device=(width,height)=>cmd("Emulation.setDeviceMetricsOverride",{width,height,deviceScaleFactor:1,mobile:width<600});
    const state=value=>cmd("Emulation.setEmulatedMedia",{features:[{name:"prefers-color-scheme",value}]});
    const base=edge?require("node:url").pathToFileURL(edge).href:null;
    if(edge && process.env.GEAR_THEME){
      await require("./theme-browser.cjs")({base,device,cmd,evaluate,wait,sleep,screenshot});
    }else if(process.env.GEAR_RPM){
      await require("./rpm-browser.cjs")({native:!edge,base,device,state,cmd,evaluate,wait,sleep,field,screenshot});
    }else if(process.env.GEAR_TRANSFER){
      if(edge){await device(1440,980);await cmd("Page.navigate",{url:base})}
      await wait('document.querySelector("#pg-art svg")');
      const downloadPath=path.resolve(folder,"downloads");
      fs.mkdirSync(downloadPath,{recursive:true});
      await cmd("Page.setDownloadBehavior",{behavior:"allow",downloadPath});
      await evaluate('document.querySelector("#pg-library").open=true');
      for(const [file,name,outer] of [["Robot360.gearjob","Robot360","129 mm"],["Planet-50mm.gearjob","Planet 50 mm","50 mm"]]){
        const input=path.resolve(process.env.GEAR_TRANSFER,file);
        const {root}=await cmd("DOM.getDocument");
        const {nodeId}=await cmd("DOM.querySelector",{nodeId:root.nodeId,selector:"#pg-import"});
        await cmd("DOM.setFileInputFiles",{files:[input],nodeId});
        await wait("document.querySelector('#pg-name').value==="+JSON.stringify(name));
        await wait("document.querySelector('#pg-outer').textContent==="+JSON.stringify(outer));
        console.log("PASS imported",file,outer);
      }
      await evaluate("document.querySelector('#pg-library').open=false;document.querySelector('#pg-compare').open=true;window.scrollTo(0,0)");
      await sleep(500);
      await screenshot("compare");
      await evaluate("document.querySelector('#pg-library').open=true;document.querySelector('#pg-export').click()");
      const exported=path.join(downloadPath,"disli-atolyesi.gearjob");
      for(let i=0;i<40&&!fs.existsSync(exported);i++)await sleep(100);
      if(fs.existsSync(exported)){
        const {readPlanetJob}=require("../docs/app.js");
        require("node:assert/strict").deepEqual(readPlanetJob(fs.readFileSync(exported,"utf8")),readPlanetJob(fs.readFileSync(path.join(process.env.GEAR_TRANSFER,"Planet-50mm.gearjob"),"utf8")));
        console.log("PASS full file round trip");
      }else throw Error("Could not verify downloaded file");
    }else await require("./planet-browser.cjs")({native:!edge,base,device,state,cmd,evaluate,wait,sleep,field,screenshot});
    console.log(edge?"PASS Edge":"PASS EXE");
  } finally {ws.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>clearTimeout(deadline));
