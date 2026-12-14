const test=require('node:test'),a=require('node:assert/strict'),A=require('../public/js/aspects'),V=require('../server/evolution');
test('actual progression and branch titles remain distinct from capped visual stages',()=>{
 const c={race:'人間',job:'剣士',level:100,world:{wins:200},evolution:{raceStage:4,jobStage:5,abilities:{}}};
 for(const type of ['race','job'])c.evolution[type+'Title']=V.options({...c,evolution:{...c.evolution,[type+'Stage']:c.evolution[type+'Stage']-1}}).find(x=>x.type===type&&x.id==='guardian').name;
 const before=structuredClone(c),d=A.describe(c);a.equal(d.raceActual,4);a.equal(d.jobActual,5);a.equal(d.race,3);a.equal(d.job,3);a.equal(d.raceBranch,c.evolution.raceTitle);a.equal(d.jobBranch,c.evolution.jobTitle);a.deepEqual(c,before);
});
test('legacy characters without branch titles retain generic names and zero stages ignore stale titles',()=>{
 const d=A.describe({race:'人間',job:'剣士',evolution:{raceStage:0,jobStage:1,raceTitle:'stale'}});a.equal(d.raceBranch,'');a.equal(d.jobBranch,'');a.equal(d.jobName,'上級剣士');a.equal(d.raceActual,0);
});
