const test=require('node:test'),a=require('node:assert/strict'),{createHash}=require('node:crypto');
const W=require('../server/world'),S=require('../server/save-version');
const u={id:2,username:'testguest'},input={name:'試験',race:'人間',job:'剣士'};
test('E1 version matrix, unknown fields, explicit normalization',()=>{
 const c=W.create(input,u);c.world.extra={n:42};c.future=[1,2];
 for(const v of [undefined,19,'20',20,21])for(const b of [3,4,5,6]){
  const x={...structuredClone(c),worldVersion:v,balanceVersion:b};
  if(v===undefined)delete x.worldVersion;
  const before=structuredClone(x);
  W.migrate(x);W.migrate(x);
  a.deepEqual(x,before);a.equal(S.problem(x)===null,v===20&&b===6);
 }
 const old={...u,character:{...c,worldVersion:'20'}};
 const review={id:2,sha256:createHash('sha256').update(JSON.stringify(old)).digest('hex'),source:'test',reviewer:'fixture',units:'R01'};
 a.throws(()=>S.normalizeReviewed(old,{}));
 const fixed=S.normalizeReviewed(old,review);
 a.deepEqual(fixed.character,c);a.deepEqual(S.normalizeReviewed(fixed,review),fixed);
 a.equal(old.character.worldVersion,'20');old.character.world.extra.n++;
 a.throws(()=>S.normalizeReviewed(old,review));
});
test('E2 owner ID and name required, reject both inconsistent directions',()=>{
 const env=process.env;
 env.HOOK_OWNER_USER_ID='1';env.HOOK_OWNER_USERNAME='specimen';
 const owner={id:1,username:'Specimen'};
 const c=W.create(input,owner);
 a.equal(S.mismatch({...owner,character:c}),false);
 for(const user of [{...u,character:c},{...owner,character:W.create(input,u)},{...owner,id:2,character:c},{...owner,username:'other',character:c}]){
  const before=structuredClone(user);
  a.throws(()=>S.guard(user),{status:409});a.deepEqual(user,before);
 }
 const general=W.create(input,u);
 general.talent={name:'無限進化',rarity:'ORIGIN'};
 a.equal(S.mismatch({...u,character:general}),false);
});
