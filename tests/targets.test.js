"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const {findPairRatio,findPairRatios,findPlanetRatios,ratioParts,fitPlanet,
  allowedNumber,inputBounds,calculateGearPair,calculateRatioSpeeds,readPlanetJob,readGearJob,savedJob}=require("../docs/app.js");
const ref=[2,20,20,60,4];
const pair=[2,20,40,20];
const locked=ref.map(()=>true);

test("closed and open bounds, signed profile, whole teeth",()=>{
  for(const [id,text,ok] of [
    ["pg-4","13",false],["pg-4","-1",false],["pg-4","2",true],["pg-4","12",true],
    ["pg-0","0,01",true],["pg-0","100.01",false],["pg-2","20.5",false],
    ["teeth-1","20,5",false],["teeth-2","1e2",false],["pressure-angle","90",false],
    ["measured-angle","45",false],["shift","−0,35",true],["shift","-0.51",false],
    ["measured-teeth","2001",false],["module","0",false],["pg-wall","0",false]
  ])assert.equal(allowedNumber(text,inputBounds[id]),ok,id+text);
});
test("target parser checks both members and exact decimal equality",()=>{
  for(const v of ["4:","0","-1","NaN","1:0","1::2",""])assert.equal(ratioParts(v),null);
  for(const v of ["4","4:1","4,0","8 : 2"])assert.equal(ratioParts(v).value,4);
  const almost="4.00000000000000001";
  assert.equal(findPairRatio(pair,{goal:almost}).exact,false);
  assert.equal(fitPlanet(ref,{goal:almost}).exact,false);
});
test("pair target honors both locks, span and existing geometry",()=>{
  assert.equal(calculateGearPair(...pair).ratio,2);
  const a=findPairRatio(pair,{goal:"4:1",locks:[true,false]});
  assert.deepEqual([a.a,a.b,a.ratio,a.space,a.exact],[20,80,4,204,true]);
  const approx=findPairRatio(pair,{goal:4,locks:[true,true]});
  assert.deepEqual([approx.ratio,approx.exact,approx.deviation],[2,false,-50]);
  assert.equal(findPairRatio(pair,{goal:4,locks:[true,true],envelope:"123.999999999999999"}),null);
  assert.equal(findPairRatio(pair,{goal:4,envelope:15}),null);
  const compact=findPairRatio(pair,{goal:4,envelope:50});
  assert.ok(compact.space<=50 && compact.exact);
  assert.equal(findPairRatio([.7,20,40,20,-.1,0],{goal:2,locks:[true,true],envelope:"43.4"}).exact,true);
});
test("planet exact and approximate are distinct, even when the display rounds",()=>{
  const exact=fitPlanet(ref,{goal:"4:1"});
  assert.deepEqual([exact.ratio,exact.exact,...exact.chosen],[4,true,...ref]);
  const approx=fitPlanet(ref,{goal:"4.1",locks:locked});
  assert.equal(approx.ratio,4); assert.equal(approx.exact,false);
  assert.ok(Math.abs(approx.deviation+2.43902439)<1e-6);
  const odd=fitPlanet(ref,{goal:"3.1234",locks:[true,true]});
  assert.ok(odd.valid && !odd.exact && odd.s===20 && odd.m===2);
});
test("installed diameter includes two allowances and never rounds to pass",()=>{
  const options={goal:"4:1",mode:"exact",target:50,clearance:"0,5"};
  const a=fitPlanet(ref,{...options,envelope:51});
  assert.deepEqual([a.exact,a.outer,a.space,a.ratio],[true,50,51,4]);
  for(const limit of [50,"50,999999999"]){
    assert.ok(!fitPlanet(ref,{...options,envelope:limit}).valid);
    assert.ok(!fitPlanet(a.chosen,{goal:4,locks:locked,envelope:limit,clearance:.5}).valid);
  }
  const b=fitPlanet(ref,{goal:4,clearance:.5,envelope:50});
  assert.ok(b.valid&&b.exact&&b.space<=50&&b.outer+1===b.space);
  assert.ok(!fitPlanet(ref,{goal:4,locks:locked,envelope:50}).valid);
});
test("planet ratios cover changed gearsets while respecting mounting and locks",()=>{
  for(const goal of [3,3.5,5,6,9]){
    const a=fitPlanet(ref,{goal,locks:[true,true,false,false,true]});
    assert.ok(a.valid&&a.gap>0&&a.s===20&&a.n===4&&a.checks.every(Boolean));
    if(goal===3)assert.equal(a.exact,true);
  }
});
test("pair offers three distinct ranked choices and reduces the list when both gears are locked",()=>{
  const alternatives=findPairRatios(pair,{goal:"4:1",locks:[true,false]});
  assert.deepEqual(alternatives.map(({a,b,exact,deviation})=>[a,b,exact,deviation]),[
    [20,80,true,0],[20,79,false,-1.25],[20,81,false,1.25]
  ]);
  assert.equal(findPairRatios(pair,{goal:"4:1",locks:[true,true]}).length,1);
  const compact=findPairRatios(pair,{goal:"2,5:1",envelope:50});
  assert.equal(compact[0].ratio,2.5);
  assert.ok(compact.every(result=>result.space<=50));
  assert.deepEqual(findPairRatios(pair,{goal:4,envelope:15}),[]);
});
test("planet choices remain distinct, mountable and within the total allowed space",()=>{
  const approx=findPlanetRatios(ref,{goal:"3,5:1",locks:[true,true,false,false,true]});
  assert.equal(approx.length,3);
  assert.ok(approx.every(result=>!result.exact && result.s===20 && result.m===2 && result.n===4));
  assert.ok(Math.abs(approx[0].deviation)<=Math.abs(approx[2].deviation));
  const compact=findPlanetRatios(ref,{goal:"4:1",clearance:"0,5",envelope:50});
  assert.equal(compact.length,3);
  assert.equal(new Set(compact.map(result=>result.chosen.join(":"))).size,3);
  assert.ok(compact.every(result=>result.checks.every(Boolean) && result.space===result.outer+1 && result.space<=50));
  assert.deepEqual(findPlanetRatios(ref,{goal:"4:1",locks:locked,envelope:50}),[]);
});
test("RPM uses the current ratio and derives a separate exact decimal target",()=>{
  assert.deepEqual(calculateRatioSpeeds(4,"1500","600"),{outputRpm:375,targetRatio:2.5,targetGoal:"1500:600"});
  assert.deepEqual(calculateRatioSpeeds("2,5:1","1,25","0,5"),{outputRpm:0.5,targetRatio:2.5,targetGoal:"1,25:0,5"});
  assert.deepEqual(calculateRatioSpeeds(2,"0","0"),{outputRpm:0,targetRatio:null,targetGoal:null});
  assert.deepEqual(calculateRatioSpeeds(2,"","100"),{outputRpm:null,targetRatio:null,targetGoal:null});
  assert.equal(calculateRatioSpeeds("0","100","20").outputRpm,null);
  assert.equal(calculateRatioSpeeds(Infinity,"100","20").outputRpm,null);
});
test("local target settings do not alter compatible .gearjob files",()=>{
  const ratio=[true,"2,5:1","50","1500","600",[true,false]];
  const state={tool:"pair",values:["2","20","20","40","0","0"],selected:-1};
  const file=savedJob({...state,ratio});
  assert.equal(file,savedJob(state));
  assert.deepEqual(readGearJob(file),state);
  const job={schema:"disli.planet/1",name:"Planet",teeth:["20","20","60","4"],module:["2000000000","1"],
    sizes:["50","2","0","6","4","8"],locks:[false,false,false,false,false],mode:"free",manual:false};
  const local={...job,ratio:[...ratio.slice(0,-1),[]]};
  assert.deepEqual(readPlanetJob(JSON.stringify(job)),job);
  assert.deepEqual(readPlanetJob(JSON.stringify(local),true),local);
  assert.throws(()=>readPlanetJob(JSON.stringify(local)));
  assert.throws(()=>readPlanetJob(JSON.stringify({...local,ratio:[...ratio]}),true));
});
