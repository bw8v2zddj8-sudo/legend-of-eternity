const test=require('node:test'),a=require('node:assert/strict'),F=require('../public/js/fullbody'),A=require('../public/js/aspects'),build=require('../tools/race-inspection/job-trial.cjs');
test('exact job evolution crop remains isolated idle-only',()=>{
 const c={race:'人間',job:'僧侶',evolution:{jobStage:1,jobTitle:'守護・僧侶 1'}};
 const key=F.key(F.selector(c,A.describe(c))),r={title:c.evolution.jobTitle,proposedKey:key,id:'guardian',stage:1,displayStage:1,approved:false,size:[80,90],rectXYWH:[0,0,80,90],footLocal:[40,82],height40:80};
 const crop={key,sha256:'a'.repeat(64),bounds:[10,10,80,90]};
 const [e]=build([r],[crop]);a.equal(F.key(e.selector),key);a.equal(e.reviewOnly,true);a.deepEqual(Object.keys(e.poses),['idle']);
 a.throws(()=>build([r],[]));a.throws(()=>build([r],[{...crop,key:'wrong'}]));a.throws(()=>build([{...r,approved:true}],[crop]));
});
