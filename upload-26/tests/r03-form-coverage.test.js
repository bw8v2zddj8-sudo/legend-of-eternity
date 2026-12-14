const test=require('node:test'),a=require('node:assert/strict');
const F=require('../public/js/fullbody'),A=require('../public/js/aspects'),G=require('../server/game');
const request=require('../assets-source/fullbody/request.json');
test('all 26400 base form selectors are distinct and default requests match runtime',()=>{
 const keys=new Set();
 for(const race of G.RACES)for(const job of G.CLASSES)for(let active=0;active<=4;active++)for(let raceStage=0;raceStage<=3;raceStage++)for(let jobStage=0;jobStage<=3;jobStage++){
 const c={race,job,appearance:G.appearance(),awakening:{active,unlocked:4},evolution:{raceStage,jobStage}};
 const s=F.selector(c,A.describe(c)),k=F.key(s);a.equal(keys.has(k),false);keys.add(k);
 }
 a.equal(keys.size,26400);a.equal(request.requests.length,15);
 for(const {selector:s} of request.requests){const c={race:s.race,job:s.job,appearance:G.appearance()};a.deepEqual(F.selector(c,A.describe(c)),s);}
});
test('locked awakening and branch titles and cosmetics remain separate',()=>{
 const c={race:'妖狐族',job:'剣士',awakening:{active:4,unlocked:2},evolution:{raceStage:2,jobStage:1,raceTitle:'分岐A',jobTitle:'職業A'}};
 const s=F.selector(c,A.describe(c));a.equal(s.active,2);a.equal(A.describe(c).tails,6);
 for(const change of [{evolution:{...c.evolution,raceTitle:'分岐B'}},{evolution:{...c.evolution,jobTitle:'職業B'}},{cosmetics42:{worn:{wing:'sample'}}},{appearance:{hair:'銀'}}])a.notEqual(F.key(s),F.key(F.selector({...c,...change},A.describe({...c,...change}))));
});
