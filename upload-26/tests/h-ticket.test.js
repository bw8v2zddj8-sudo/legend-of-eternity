const test=require('node:test'),a=require('node:assert/strict'),T=require('../server/tickets-h');
function setup(){
 const db={},user={id:4,character:{world:{region:1}}};
 const cfg={generation:9,current:'a',keys:{a:require('node:crypto').randomBytes(32).toString('hex')}};
 const data={start:true,command:{target:{mode:'field',floor:1},revision:0}};
 const issue=(now=100)=>T.issue(db,user,data,cfg,now),t=issue();
 const run=(x=t,time=101)=>T.run(db,user,x,true,cfg,time);
 return {db,user,cfg,issue,t,run,data};
}
test('signed replay, target, user, key rotation, expiry, generation, clock',()=>{
 const {db,user,cfg,issue,t,run}=setup(),second=issue(),result=run();
 a.deepEqual(run(),result);a.throws(()=>run(second));
 for(const [k,v] of Object.entries({action:'guard',turn:2,battleId:'other',revision:2,target:{floor:2},operationId:'bad'}))a.throws(()=>run({...t,command:{...t.command,[k]:v}}));
 a.throws(()=>T.run(db,{id:7},t,true,cfg,102));a.throws(()=>T.run(db,user,t,false,cfg,102));
 a.throws(()=>run(t,100));a.throws(()=>run(t,t.meta.expires));
 cfg.current='b';cfg.keys.b='8'.repeat(64);a.deepEqual(run(),result);
 cfg.generation++;a.throws(()=>run());cfg.generation--;delete cfg.keys.a;a.throws(()=>run());
});
test('issuance limit and byte cap, no early deletion',()=>{
 const {db,issue,run}=setup();for(let i=1;i<120;i++)issue();
 a.throws(()=>issue(),{status:429});issue(60100);
 db.battleReceipts={legacy:{input:'x'.repeat(T.limits.bytes)}};
 a.throws(()=>run(undefined,60101),{status:507});a.ok(db.battleReceipts.legacy);
});
test('1000 live receipts block, expire under lock, legacy retained',()=>{
 const {db,user,cfg,data,run}=setup();
 db.battleReceipts={legacy:{input:'old'}};
 for(let i=0;i<1000;i++)db.battleReceipts[i]={h:{format:1,issued:100,expires:100+T.limits.ttl,uid:user.id}};
 a.throws(()=>run(),{status:429});
 const now=T.limits.ttl+100;
 const t=T.issue(db,user,data,cfg,now);
 run(t,now);a.equal(Object.keys(db.battleReceipts).length,2);a.ok(db.battleReceipts.legacy);
});
