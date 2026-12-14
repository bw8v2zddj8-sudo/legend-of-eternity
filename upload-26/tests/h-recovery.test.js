const {test}=require('node:test'),a=require('node:assert/strict'),R=require('../server/recovery-h'),B=require('../server/backup'),fs=require('node:fs');
const u={id:2,username:'trial'};
u.character=require('../server/world').create({name:'trial',job:'剣士',race:'人間'},u);
const db={users:[u],sessions:[{userId:2}],nextId:3,unknown:[{ok:true}]};
test('diagnostic only',()=>{
 a.deepEqual(R.inspect(db),[]);
 const bad=structuredClone(db),c=bad.users[0].character;
 c.gold=-1;c.hp=c.maxHp+1;c.mp=-1;c.equipment.worn.main='lost';c.atk=1e18;c.world.wins=-1;
 bad.online={offers:[{seller:5,price:-1}]};bad.battleReceipts={a:{}};
 const before=R.hash(bad);a.ok(R.inspect(bad).length>=8);a.equal(R.hash(bad),before)
});
test('isolated offline plan requires evidence, independent approval and exact backup',async t=>{
 const f=fs.mkdtempSync('/tmp/loe-h-')+'/snapshot';t.after(()=>fs.unlinkSync(f));
 const old=structuredClone(db);old.users[0].character.worldVersion='20';
 const ev={source:'fixture',units:'R01',reviewer:'review'},verify=(_,h,id)=>h===R.hash(old)&&id===2;
 await B.save(f,old);
 a.throws(()=>R.proposal(old,2,ev,()=>false));
 await a.rejects(R.restore(f,2,ev,verify,p=>({operator:'review',digest:R.hash(p)})));
 const result=await R.restore(f,2,ev,verify,p=>({operator:'operator',digest:R.hash(p)}));
 a.deepEqual(result,{...db,sessions:[]});a.deepEqual(await B.load(f),old)
});
