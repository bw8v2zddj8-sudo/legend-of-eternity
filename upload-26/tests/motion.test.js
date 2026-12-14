'use strict';
const test=require('node:test'),a=require('node:assert/strict');
const F=require('../public/js/fullbody'),M=require('../server/motion-review');
function build(race='人間',stage=0){
 const selector=F.selector({race,job:'剣士'},{active:0,race:stage,job:0});
 const guide={width:2048,height:2048,crown:384,chin:580,ground:1792,center:1024};
 const poses={};
 for(const [name,min] of Object.entries(F.minimum)){
  poses[name]=Array.from({length:min},(_,i)=>({
   body:name+i,ms:90,anchors:Object.fromEntries((race==='スライム'?['root','core']:[...F.joints,'head','chest','ear','relic']).map((j,n)=>[j,[500+40*n+i,600+30*n]]))
  }));
 }
 return {selector,guide,poses};
}
function review(e,wings=0,tails=0){
 const r=M.template(e);r.inventory={wings,tails};
 for(const frames of Object.values(r.poses))for(const n of frames){
  Object.assign(n,{visualReview:'pass',lighting:'pass',occlusion:'pass',clothing:'pass'});
  for(const [kind,count] of [['wing',wings],['tail',tails]])for(let i=0;i<count;i++)n.appendages[kind+i]={kind,parent:'root',root:[500,600],tip:[200+i*60,kind==='wing'?200:1500]};
 }
 return r;
}
const has=(e,r,code)=>M.inspect(e,r).some(x=>x.code===code);
test('all minima and missing frames',()=>{
 for(const name of F.sequence){
  const e=build();F.validate(e);e.poses[name].pop();a.throws(()=>F.validate(e));
 }
});
test('distinct images and walk reuse',()=>{
 const e=build();e.poses.run[2].body='run0';a.throws(()=>F.validate(e),/distinct/);
 e.poses.run=e.poses.walk.slice().reverse();a.throws(()=>F.validate(e),/dedicated/);
});
test('idle alone accepted, not a motion',()=>{
 const e=build();e.poses={idle:e.poses.idle};F.validate(e);a.deepEqual(M.inspect(e,review(e)),[]);
});
test('reject degenerate articulated segment and invalid time',()=>{
 const e=build();e.poses.run[0].anchors.handL=e.poses.run[0].anchors.elbowL;a.throws(()=>F.validate(e),/collapsed/);
 const b=build();b.poses.attack[1].ms=0;a.throws(()=>F.validate(b));
});
test('joint jumps and segment change at cycle edge, no automatic edits',()=>{
 const e=build();e.poses.run[3].anchors.handR=[1900,1850];
 const r=review(e),copy=structuredClone(e);
 for(const code of ['joint-jump','segment-change'])a.ok(M.inspect(e,r).some(x=>x.code===code&&x.loop&&x.from===3&&x.to===0));
 a.deepEqual(e,copy);
});
test('slime core and root use independent skeleton',()=>{
 const e=build('スライム');a.deepEqual(M.inspect(e,review(e)),[]);
 delete e.poses.run[1].anchors.core;a.throws(()=>F.validate(e),/skeleton/);
});
test('3/6/9 fox tails by form, missing count, false declared count',()=>{
 for(const n of [1,2,3]){
  const e=build('妖狐族',n),r=review(e,0,n*3);
  a.deepEqual(M.inspect(e,r),[]);r.inventory.tails=0;
  delete r.poses.run[3].appendages.tail0;
  for(const code of ['fox-tail-count','appendage-count','appendage-discontinuity'])a.ok(has(e,r,code));
 }
});
test('wing/tail attachment discontinuity including wrap, duplicate and missing parent',()=>{
 const e=build('天翼族'),r=review(e,2,1),app=r.poses.walk[3].appendages;
 app.wing0.root=[1400,1500];app.wing0.tip=[1700,1800];app.tail0.parent='unknown';
 for(const code of ['root-jump-warning','tip-jump-warning'])a.ok(M.inspect(e,r).some(x=>x.code===code&&x.loop));
 for(const code of ['missing-appendage-anchor','root-offset-warning','appendage-discontinuity'])a.ok(has(e,r,code));
 app.wing1=app.wing0;a.ok(has(e,r,'duplicate-appendage'));
});
test('14 slots, equipment front/back and coverage',()=>{
 for(const [slot,joint] of Object.entries(F.slots)){
  const e=build(),f=e.poses.idle[0];
  f.parts=['front','behind'].map(plane=>({plane,slot,asset:'one',image:plane,pivot:f.anchors[joint]}));
  const r=review(e),n=r.poses.idle[0];a.ok(has(e,r,'unreviewed-gear'));
  n.layers.push({gear:{[slot]:'one'},expectedStack:['behind','idle0','front']});
  a.deepEqual(M.inspect(e,r),[]);n.layers[1].expectedStack.reverse();a.ok(has(e,r,'stack-mismatch'));
  f.parts[0].pivot=[0,0];a.throws(()=>F.validate(e),/mismatch/);
 }
});
test('missing accessory frame and unverified clothing block review',()=>{
 const e=build(),f=e.poses.walk[0];f.parts=[{plane:'front',slot:'ear',asset:'one',image:'x',pivot:f.anchors.ear}];
 const r=review(e);r.poses.walk[0].clothing='pending';
 a.ok(has(e,r,'missing-gear-frame'));a.ok(has(e,r,'visual-review-pending'));
});
test('stale body or renderer and missing inventory invalidate notes',()=>{
 const e=build(),r=review(e),pin=M.pin(e,r);
 e.poses.run[0].body='replaced';delete r.inventory;r.renderer='previous';
 for(const code of ['body-hash-mismatch','entry-changed','renderer-changed','missing-inventory'])a.ok(has(e,r,code));
 a.notEqual(M.pin(e,r),pin);
});

test('run rejects even partial reuse of walking artwork',()=>{
 const e=build();e.poses.run[0].body=e.poses.walk[0].body;
 a.throws(()=>F.validate(e),/dedicated/);
});
