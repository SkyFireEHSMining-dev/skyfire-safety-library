/* v0.20 heat mathematical regression, source values verified 2026-11-22. */
"use strict";
const assert=require("node:assert/strict");
const h=require("../heat-stress-v20.js");
const near=(a,b,tol=1)=>assert.ok(Math.abs(a-b)<=tol,String(a)+" should be near "+b);
near(h.heatIndexF(90,70),105);
near(h.heatIndexF(100,40),109);
near(h.heatIndexF(90,40),91);
near(h.heatIndexF(80,40),80);
assert.ok(h.heatIndexF(95,10)<h.heatIndexF(95,40));
assert.ok(h.heatIndexF(85,90)>h.heatIndexF(85,50));
near(h.fToC(95),35,1e-9);near(h.cToF(35),95,1e-9);
assert.throws(()=>h.heatIndexF(90,-1),RangeError);
assert.throws(()=>h.heatIndexF(90,101),RangeError);
assert.throws(()=>h.heatIndexF(NaN,50),RangeError);
assert.equal(h.bandFor(90.99).level,"caution");
assert.equal(h.bandFor(91).level,"moderate");
assert.equal(h.bandFor(103).level,"high");
assert.equal(h.bandFor(115).level,"high");
assert.equal(h.bandFor(115.01).level,"extreme");
for(const [work,unaccl,accl] of [["light",28,30],["moderate",25,28],["heavy",23,26],["veryHeavy",21,25]]){
 assert.equal(h.LIMITS[work].unacclimatized,unaccl);
 assert.equal(h.LIMITS[work].acclimatized,accl);
}
for(const [clothing,factor] of [["work",0],["cloth",0],["sms",.5],["polyolefin",1],["double",3],["vapor",11]]){
 const result=h.assessWBGT(24,"C","heavy","acclimatized",clothing);
 near(result.effectiveC,24+factor,1e-9);
}
assert.equal(h.assessWBGT(24,"C","heavy","unacclimatized","work").atOrAbove,true);
assert.equal(h.assessWBGT(24,"C","heavy","acclimatized","work").atOrAbove,false);
assert.equal(h.assessWBGT(26,"C","heavy","acclimatized","work").atOrAbove,true);
// Below, at, and above every clothing-adjusted threshold in both units.
for(const work of Object.keys(h.LIMITS))for(const accl of Object.keys(h.LIMITS[work]))for(const [clothes,factor] of Object.entries(h.CLOTHING)){
 const exactC=h.LIMITS[work][accl]-factor;
 for(const unit of ["C","F"]){
  const exact=unit==="C"?exactC:h.cToF(exactC);
  for(const [offset,expected] of [[-0.1,false],[0,true],[0.1,true]]){
   assert.equal(h.assessWBGT(exact+offset,unit,work,accl,clothes).atOrAbove,expected,`${work}/${accl}/${clothes}/${unit}/${offset}`);
  }
 }
}
assert.equal(h.assessWBGT(71.6,"F","heavy","unacclimatized","polyolefin").atOrAbove,true);
assert.ok(h.initialHeatIndexF(80,0)<80);
assert.ok(h.initialHeatIndexF(79,100)>=80);
near(h.heatIndexF(80,0),h.initialHeatIndexF(80,0),1e-9);
assert.notEqual(h.heatIndexF(79,100),h.initialHeatIndexF(79,100));
near(h.assessWBGT(77,"F","moderate","unacclimatized","sms").effectiveC,25.5,1e-9);
assert.throws(()=>h.assessWBGT(25,"C","heavy","acclimatized","other"),/Unlisted PPE/);
assert.throws(()=>h.assessWBGT(NaN,"C","heavy","acclimatized","work"),RangeError);
console.log("PASS v0.20 heat formula, published OSHA/NIOSH thresholds, unit and clothing conversions");
