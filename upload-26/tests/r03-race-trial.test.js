const test=require('node:test'),a=require('node:assert/strict'),F=require('../public/js/fullbody'),A=require('../public/js/aspects'),G=require('../server/game'),{build}=require('../tools/race-inspection/trial.cjs');
test('only exact race candidates become isolated idle trials',()=>{
 const rows=require('../tools/race-inspection/layout.json').map(r=>({...r,src:'/inspect-'+r.sha256+'.png'}));
 const chars=G.RACES.map(race=>({race,job:'剣士',appearance:G.appearance()}));
 const entries=build(rows,chars);a.equal(entries.length,3);a.deepEqual(entries.map(e=>e.selector.race),['エルフ','ダークエルフ','ハイエルフ']);
 for(const e of entries){a.equal(e.reviewOnly,true);a.deepEqual(Object.keys(e.poses),['idle']);a.equal(e.poses.idle.length,1);}
 a.throws(()=>build(rows,[]),/invalid race trial/);
});
