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
