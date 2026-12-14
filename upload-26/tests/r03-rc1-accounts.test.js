const test=require('node:test'),a=require('node:assert/strict'),F=require('../public/js/fullbody'),A=require('../public/js/aspects'),W=require('../server/world'),add=require('../tools/race-inspection/accounts.cjs');
test('isolated job preview accounts have exact keys and reject non-review entries',()=>{
 const c={race:'人間',job:'錬金術師',evolution:{jobStage:1,jobTitle:'守護・錬金術師 1'}};
 const selector=F.selector(c,A.describe(c)),db={nextId:1,users:[]};
 const entries=[{selector,reviewOnly:true},{selector,reviewOnly:true}];
 a.equal(add(entries,db,W.create,{salt:'x',passwordHash:'y'}).length,1);
 a.equal(F.key(F.selector(db.users[0].character,A.describe(db.users[0].character))),F.key(selector));
 a.throws(()=>add([{selector}],db,W.create,{}),/review only/);
});
