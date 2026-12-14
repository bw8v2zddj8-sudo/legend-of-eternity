const test=require('node:test'),assert=require('node:assert/strict');
const G=require('../server/game'),V=require('../server/evolution');
const A=require('../public/js/aspects'),{apply}=require('../server/awakening');
const seed=()=>({level:150,world:{wins:200},race:'人間',job:'剣士',appearance:{hair:'銀'},evolution:{raceStage:0,jobStage:0,abilities:{}}});
test('15 races x 22 jobs: sequential gated awakening, no retroactive wins, reversible display',()=>{
 assert.equal(G.CLASSES.length,22);
 assert.deepEqual(new Set(Object.keys(A.races)),new Set(G.RACES));
 for(const race of G.RACES)for(const job of G.CLASSES){
   const c={...seed(),race,job};
   const before=structuredClone(c);
   for(let stage=1;stage<=4;stage++){
     const start=()=>apply(c,{action:'start',stage});
     const finish=()=>apply(c,{action:'finish',stage});
     c.level=A.progress(c).level-1;
     assert.throws(start);
     c.level++;
     assert.throws(finish); start(); assert.throws(start); assert.throws(finish);
     c.world.wins+=stage;
     c.battle={};assert.throws(finish);delete c.battle;
     finish();assert.throws(finish);
     assert.equal(A.describe(c).active,stage);
     assert.equal(A.describe(c).wing,A.races[race].wing!=='なし'&&stage>=(race==='人間'?4:3));
     apply(c,{action:'select',stage:0});
     assert.equal(A.describe(c).active,0);
     assert.equal(A.describe(c).unlocked,stage);
   }
   assert.equal(A.progress(c),null);
   assert.deepEqual(c.appearance,before.appearance);
   assert.deepEqual(c.evolution,before.evolution);
 }
});
test('independent branch progression and unchanged character identifiers',()=>{
 for(const race of G.RACES){
   const c=seed();c.race=race;c.evolution.abilities['a0-14']={mastery:50};
   for(const action of ['race','race','job','race']){
     const other=action==='race'?'jobStage':'raceStage',previous=c.evolution[other];
     V.action(c,{action,id:'guardian'},{history:[]});
     assert.equal(c.evolution[other],previous);
   }
   assert.equal(A.describe(c).raceName,A.races[race].titles[2]);
   assert.equal(A.describe(c).jobName,'上級剣士');
   assert.equal(c.race,race);assert.equal(c.job,'剣士');
 }
});
test('no locked levels, invalid actions or duplicate layers',()=>{
 const c=seed();
 for(const stage of [null,-1,1,2,5,'0'])assert.throws(()=>apply(c,{action:'select',stage}));
 c.awakening={unlocked:4,active:4};c.evolution.jobStage=1;
 const files=new Set(['wing-human','job-剣士','detail-human','crest-human']);
 const layers=()=>A.layers(c,A.describe(c),files).map(l=>l.kind);
 assert.deepEqual(layers(),['aura','ring','wings','crest','job','sparks']);
 c.cosmetics42={worn:{back:'wings',head:'halo'}};
 assert(!layers().includes('wings')&&!layers().includes('ring'));
 c.race='妖狐族';
 for(let n=0;n<=3;n++){c.evolution.raceStage=n;assert.equal(A.describe(c).tails,n*3)}
 c.race='スライム';
 assert.equal(new Set(['蒼','紅','白'].map(core=>A.describe({...c,appearance:{core}}).color)).size,3);
});
