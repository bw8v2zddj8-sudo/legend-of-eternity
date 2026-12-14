const test=require('node:test'),assert=require('node:assert/strict');
const F=require('../public/js/fullbody'),A=require('../public/js/aspects'),validate=require('../tools/race-inspection/jobs.cjs');
test('review rejects invalid branches, out of sheet crops and duplicate keys',()=>{
 const c={race:'人間',job:'僧侶',evolution:{jobStage:1,jobTitle:'守護・僧侶 1'}};
 const r={title:c.evolution.jobTitle,proposedKey:F.key(F.selector(c,A.describe(c))),id:'guardian',stage:1,displayStage:1,approved:false,size:[80,90],rectXYWH:[0,0,80,90],footLocal:[40,82],height40:80};
 assert.equal(validate([r])[0],r);
 for(const patch of [{stage:4},{approved:true},{id:'swift'},{rectXYWH:[1,0,80,90]},{footLocal:[0,-1]}])assert.throws(()=>validate([{...r,...patch}]));
 assert.throws(()=>validate([r,r]));
});
test('one bitmap cannot be drawn twice under different feature keys',()=>{
 const c={race:'人間',job:'剣士',awakening:{active:1,unlocked:1},evolution:{raceStage:1}},s=F.selector(c,A.describe(c));
 const aspects=['wing','tail'].map((feature,i)=>({approved:true,feature,kind:i?'race':'awakening',identity:F.key(s),stage:1,embedded:false,plane:'behind',image:'same'}));
 assert.deepEqual(F.compose({body:'base',aspects},{},s),['same','base']);
});
