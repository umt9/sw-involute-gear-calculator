"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const {planetary}=require("../docs/app.js");

test("fixed ring, sun input, carrier output: 20/20/60, four planets",()=>{
  const x=planetary([2,20,20,60,4]);
  assert.deepEqual(x.checks,[true,true,true]);
  assert.deepEqual(x.diameters,[40,40,120]);
  assert.equal(x.ratio,4);
  assert.equal(x.angle,90);
  assert.equal(x.radius,40);
  assert.equal(x.outside,44);
  assert.ok(Math.abs(x.gap-(40*Math.SQRT2-44))<1e-10);
});
test("isolate alignment, equal phase, collision and exact tip contact",()=>{
  for(const [z,c] of [
    [[2,20,20,64,4],[false,true,true]],
    [[2,20,20,60,3],[true,false,true]],
    [[2,20,20,60,8],[true,true,false]],
    [[2,22,18,58,5],[true,true,true]],
    [[2,22,18,58,4],[true,true,true]],
    [[2,22,20,62,6],[true,true,false]],
    [[2,22,18,58,6],[true,false,false]],
    [[2,24,20,64,6],[true,false,false]],
    [[2,25,21,67,6],[true,false,false]]
  ]){
    const d=planetary(z);
    assert.deepEqual(d.checks,c,z.join("/"));
    if(!c.every(Boolean)) assert.equal(d.ratio,null);
  }
  const touching=planetary([2,23,19,61,6]);
  assert.equal(touching.gap,0);
  assert.deepEqual(touching.checks,[true,true,false]);
});
test("strict decimal module and whole tooth/count bounds",()=>{
  for (const [index,x] of [[0,""],[0,0],[0,-2],[0,"1e1"],[0,101],[1,"20,5"],[2,"20.0"],
    [2,0],[3,241],[4,13],[4,1],[4,3.5]]) {
    const v=[2,20,20,60,4]; v[index]=x;
    assert.ok(planetary(v).invalid[index]);
  }
  const scaled=planetary(["2,5",20,20,60,4]);
  assert.equal(scaled.radius,50);
  assert.equal(scaled.ratio,4);
  assert.deepEqual(scaled.diameters,[50,50,150]);
});
test("neighbor distance agrees with Cartesian centers for 2–12 planets",()=>{
  for(let n=2;n<=12;n++){
    const d=planetary([2,30,18,66,n]),a=2*Math.PI/n;
    const chord=Math.hypot(48*Math.cos(a)-48,48*Math.sin(a));
    assert.ok(Math.abs(d.spacing-chord)<1e-10);
    assert.equal(d.checks[1],96%n===0);
    assert.equal(d.checks[2],chord>40);
  }
});

const {fitPlanet}=require("../docs/app.js");
const ref=[2,20,20,60,4];
test("nearest concentric assembly respects last input and multiple locks",()=>{
  const a=fitPlanet([2,22,20,60,4],{locks:[true,false,true],last:1});
  assert.deepEqual(a.chosen,[2,22,20,62,4]);
  const b=fitPlanet([2,20,20,60,8],{last:4});
  assert.equal(b.n,8);
  assert.ok(b.valid && b.gap>0);
  assert.ok(fitPlanet([2,22,20,60,4],{manual:true}).failures);
});
test("outside, envelope and exact rational fit without display rounding",()=>{
  assert.equal(fitPlanet(ref).outer,129);
  const max=fitPlanet([.7,...ref.slice(1)],{mode:"max",clearance:",5"});
  assert.deepEqual([max.outer,max.space,max.ratio],[47.75,48.75,4]);
  const exact=fitPlanet(ref,{mode:"exact",clearance:0.5});
  assert.deepEqual([exact.m,exact.outer,exact.space,exact.ratio],[.736,50,51,4]);
  for(const mode of ["exact","max"])
    assert.equal(fitPlanet(exact.chosen,{mode,target:"49.999999999",manual:true}).failures[3],false);
  assert.ok(fitPlanet(ref,{mode:"max",locks:ref.map(()=>true)}).failures);
  const a=fitPlanet([2,22,20,62,4],{mode:"exact"});
  assert.equal(fitPlanet(a.chosen,{mode:"exact",manual:true,exactModule:a.exactModule}).outer,50);
});
test("shaft, pin and output bores fit inside the assembly",()=>{
  for(const k of ["pin","shaft","output"])
    assert.equal(fitPlanet(ref,{manual:true,[k]:80}).failures[4],false);
  assert.ok(fitPlanet([2,"20,5",20,60,4]).invalid[1]);
});

const {readPlanetJob}=require("../docs/app.js");
test("risk and catalogue preference never override geometry, last input or locks",()=>{
  const input=[2,20,20,60,8];
  assert.deepEqual(fitPlanet(input,{last:4}).chosen,[2,40,20,80,8]);
  assert.equal(fitPlanet(ref,{mode:"max"}).m,.7);
  const fixed=fitPlanet(input,{last:4,locks:[true,true]});
  assert.equal(fixed.n,8);
  assert.equal(fixed.s,20);
  assert.ok(fixed.valid && fixed.gap>0 && fixed.p<18);
  const best=fitPlanet(ref,{mode:"exact"});
  const alt=fitPlanet(ref,{mode:"exact",strategy:"standard",exclude:[best]});
  assert.ok(alt.valid && alt.outer===50 && alt.m===.8);
  assert.deepEqual(fitPlanet(best.chosen,{mode:"exact",manual:true}).chosen,best.chosen);
});
test("strict planet file including exact fractions and unknown fields",()=>{
  const a=fitPlanet([2,22,20,62,4],{mode:"exact"});
  const file={schema:"disli.planet/1",name:"Redüktör",teeth:["22","20","62","4"],
    module:a.exactModule.map(String),manual:false,mode:"exact",sizes:["50","2","0.5","6","4","8"],locks:[true,false,true,false,true]};
  const raw=JSON.stringify(file);
  assert.deepEqual(readPlanetJob(raw),file);
  for(const extra of [{module:["1","0"]},{name:""},{mode:"bad"},{schema:"future"},{extra:1},
    {teeth:["22.5","20","62","4"]},{module:["736000000","1"]},{locks:[]},{manual:1}])
    assert.throws(()=>readPlanetJob(JSON.stringify({...file,...extra})));
  assert.throws(()=>readPlanetJob(raw.replace("{",'{"manual":true,')));
});
test("repeated automatic adjustments stay valid within the diameter limit",()=>{
  for(let i=0;i<150;i++){
    const target=50+i;
    const a=fitPlanet([2,20,20,60,2+i%11],{last:4,mode:"max",target});
    assert.ok(a.valid && a.n===2+i%11 && a.outer<=target);
  }
});
