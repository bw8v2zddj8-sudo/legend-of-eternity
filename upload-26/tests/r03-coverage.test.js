'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const F=require('../public/js/fullbody'),A=require('../public/js/aspects');
const source=fs.readFileSync('public/js/fullbody.js','utf8');
function context(data){
 return vm.runInNewContext(source+'\nFullBody',{window:{figureCatalog:data},document:{body:{},addEventListener(){}},customElements:{define(){}},HTMLElement:class{},matchMedia:()=>({addEventListener(){}}),MutationObserver:class{observe(){}}});
}
test('A0-A4 exact selectors, independent race/job stages and branch isolation',()=>{
 const sample=(active,raceStage,jobStage)=>({race:'人間',job:'剣士',awakening:{active,unlocked:4},evolution:{raceStage,jobStage,raceTitle:'守護',jobTitle:'疾風'}});
 const cases=[];
 for(let a=0;a<=4;a++)for(let r=0;r<=3;r++)for(let j=0;j<=3;j++)cases.push(sample(a,r,j));
 const before=JSON.stringify(cases);
 const api=context({entries:cases.map((c,i)=>({selector:F.selector(c,A.describe(c)),poses:{walk:Array(i+1)}}))});
 cases.forEach((c,i)=>assert.equal(api.coverage(c,A.describe(c)).frames.walk,i+1));
 assert.equal(JSON.stringify(cases),before);
 const c=sample(1,2,1);c.evolution.jobTitle='魔導';assert.equal(api.coverage(c,A.describe(c)).available,false);
});
test('candidate cannot leak into normal mode or other looks, stages or jobs',()=>{
 const c={race:'人間',job:'剣士'},d=A.describe(c),humanTrial={selector:F.selector(c,d),poses:{walk:[1,2,3,4]}};
 for(const review of [false,true]){
  const api=context({entries:[],review,humanTrial});
  assert.equal(api.coverage(c,d).available,review);
  assert.equal(api.coverage(c,{...d,active:1}).available,false);
  assert.equal(api.coverage({...c,job:'魔導士'},d).available,false);
  assert.equal(api.coverage({...c,appearance:{hair:'銀'}},d).available,false);
 }
});
