const test=require('node:test'),a=require('node:assert/strict'),F=require('../public/js/fullbody'),A=require('../public/js/aspects'),G=require('../server/game');
test('all race and job transitions preserve appearance and distinct awakening identities',()=>{
 for(const race of G.RACES)for(const job of G.CLASSES){
 const c={race,job,appearance:G.appearance(),awakening:{active:0,unlocked:4},evolution:{raceStage:0,jobStage:0,raceTitle:'old',jobTitle:'old'}};
 const d=A.describe(c);a.equal(d.raceName,race);a.equal(d.jobName,job);
 const base=F.selector(c,d),keys=new Set();
 for(let active=0;active<=4;active++)for(let stage=0;stage<=3;stage++){
 const v={...c,awakening:{active,unlocked:4},evolution:{raceStage:stage,jobStage:stage,raceTitle:'race branch',jobTitle:'job branch'}};
 const s=F.selector(v,A.describe(v));a.deepEqual(s.look,base.look);keys.add(F.key(s));
 }a.equal(keys.size,20);
 }
});
test('malformed legacy titles cannot create invalid figure identities',()=>{
 const c={race:'人間',job:'剣士',evolution:{raceStage:1,jobStage:1,raceTitle:{},jobTitle:123}};
 const s=F.selector(c,A.describe(c));a.equal(s.raceTitle,'');a.equal(s.jobTitle,'');
});
