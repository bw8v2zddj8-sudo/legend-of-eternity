'use strict';
const test=require('node:test'),a=require('node:assert/strict'),{randomUUID}=require('node:crypto');
const L=require('../server/local44/integration'),W=require('../server/world'),E=require('../server/equipment');
function setup(){
 const d={users:[1,2,3].map(id=>({id,username:'test'+id}))};
 for(const u of d.users){
  const c=u.character=W.create({name:'試験'+u.id,race:'人間',job:'剣士'},u);
  c.gold=100000;c.world.materials=4000;
 }
 const old=L.locations(d),c=d.users[0].character,items=[E.item('body',0,1),E.item('body',0,1)];
 c.equipment.items.push(...items);L.reconcile(d,old,'drop');
 return {d,c,items,u:d.users[0],v:d.users[1]};
}
function invoke(d,u,q){
 const old=L.locations(d);const result=L.execute(d,u,q);L.reconcile(d,old,'action');return result;
}
const forge=(kind,items,versions)=>({op:randomUUID(),action:'forge',kind,ids:items.map(x=>x.id),versions});
for(const kind of ['evolve','fuse'])test('issued gear +10 '+kind+' preserves bonuses and consumes once',()=>{
 const {d,c,u,items}=setup(),[x,y]=items;
 for(let i=0;i<10;i++){
  const q=forge('upgrade',[x],[i]),before=structuredClone(d);
  const quote=L.processGear(d,u,q,false);a.deepEqual(d,before);
  a.deepEqual(invoke(d,u,q),quote);
 }
 const old=x.bonus,q=kind==='fuse'?forge(kind,items,[10,0]):forge(kind,[x],[10]);
 const result=invoke(d,u,q);a.equal(x.rarity,'Uncommon');
 for(const [k,v] of Object.entries(old))a.ok(x.bonus[k]>=v);
 a.equal(c.gold,93500);a.equal(c.world.materials,3960);
 a.equal(c.equipment.items.includes(y),kind!=='fuse');
 const snapshot=structuredClone(d);a.deepEqual(invoke(d,u,q),result);a.deepEqual(d,snapshot);
 a.throws(()=>invoke(d,u,{...q,kind:'upgrade'}));a.throws(()=>invoke(d,u,{...q,op:randomUUID()}));
});
test('legacy, worn, foreign, drift, stale, shortage and battle hold',()=>{
 const {d,u,v,c,items:[x]}=setup(),q=forge('upgrade',[x],[0]);
 const original=c.equipment.items[0];
 a.throws(()=>invoke(d,u,forge('upgrade',[original],[0])));
 a.throws(()=>invoke(d,v,q));c.equipment.worn.body=x.id;a.throws(()=>invoke(d,u,q));
 delete c.equipment.worn.body;c.battle={};a.throws(()=>invoke(d,u,q));delete c.battle;
 c.gold=0;a.throws(()=>invoke(d,u,q));c.gold=500;
 x.bonus.vit++;a.throws(()=>invoke(d,u,q));a.equal(c.gold,500);
});
const action=(action,extra)=>({op:randomUUID(),action,...extra});
test('only invited user may accept, only one order, no leaked order, no free rating',()=>{
 const {d,u,v}=setup();const before=structuredClone(d.users);
 const {match}=invoke(d,u,action('invite',{opponent:2,mode:'free'}));
 const args={match,phase:'invite',round:1};
 a.throws(()=>invoke(d,u,action('accept',args)));a.throws(()=>invoke(d,d.users[2],action('accept',args)));
 invoke(d,v,action('accept',args));args.phase='playing';
 const order=action('turn',{...args,choice:'attack'});invoke(d,u,order);
 a.throws(()=>invoke(d,u,{...order,op:randomUUID()}));a.ok(!JSON.stringify(L.arena(d,v)).includes('attack'));
 invoke(d,v,action('resign',args));a.equal(L.arena(d,u).me.games,0);a.deepEqual(before,d.users);
});
test('ranked ties after five games, replay does not award twice',()=>{
 const {d,u,v}=setup();
 for(const p of [u,v])p.character.atk=1000000;
 for(let i=0;i<5;i++){
  const {match}=invoke(d,u,action('invite',{opponent:2,mode:'ranked'}));
  const args={match,phase:'invite',round:1};invoke(d,v,action('accept',args));args.phase='playing';
  for(const p of [u,v]){
   const q=action('turn',{...args,choice:'attack'});invoke(d,p,q);invoke(d,p,q);
  }
  if(i<4)a.equal(L.arena(d,u).ranking.length,0);
 }
 a.deepEqual(L.arena(d,u).ranking.map(x=>[x.rank,x.rating]),[[1,1000],[1,1000]]);
});
test('review CLI uses scratch fixtures, unchanged source and atomic rejection',t=>{
 const fs=require('node:fs'),{register}=require('../server/register-review'),F=require('../public/js/fullbody');
 const tmp=fs.mkdtempSync('/tmp/loe-test-');t.after(()=>fs.rmSync(tmp,{recursive:true,force:true}));
 for(const name of ['approved','review','input']){fs.mkdirSync(tmp+'/'+name);fs.writeFileSync(tmp+'/'+name+'/catalog.json','[]')}
 fs.writeFileSync(tmp+'/releases.json','[]');
 const entry={selector:F.selector({race:'人間',job:'剣士'},{active:0,race:0,job:0}),guide:{width:512,height:512,center:256,crown:96,chin:140,ground:448},poses:{idle:[{body:'fixture.png',ms:100}]}};
 const inp=tmp+'/input';fs.copyFileSync('assets-source/phase2/layers/crest-dwarf.png',inp+'/fixture.png');
 fs.writeFileSync(inp+'/catalog.json',JSON.stringify([entry]));
 const plan=register(inp,tmp,{dryRun:true});
 a.equal(plan.newImages,1);a.deepEqual(plan.replacements,[]);
 a.deepEqual(fs.readdirSync(tmp+'/review'),['catalog.json']);
 a.throws(()=>register(inp,tmp,{expected:'stale'}),/changed/);
 const res=register(inp,tmp,{expected:plan.expected});a.equal(res.images,1);a.equal(fs.readFileSync(res.backup,'utf8'),'[]');
 const evolved=JSON.parse(JSON.stringify(entry));
 evolved.selector.active=1;
 fs.writeFileSync(inp+'/catalog.json',JSON.stringify([evolved]));
 const reuse=register(inp,tmp,{dryRun:true});
 a.equal(reuse.sharedIdle.length,1);a.equal(reuse.sharedIdle[0].keys.length,2);
 a.match(reuse.renderer,/^[a-f0-9]{64}$/);
 fs.writeFileSync(inp+'/catalog.json',JSON.stringify([entry]));
 const update=register(inp,tmp,{dryRun:true});
 a.deepEqual(update.sharedIdle,[]);
 a.equal(update.replacements.length,1);a.equal(update.newImages,0);
 a.throws(()=>register(inp,tmp,{expected:plan.expected}),/changed/);
 const before=fs.readFileSync(tmp+'/review/catalog.json','utf8');
 fs.writeFileSync(inp+'/fixture.png','broken');a.throws(()=>register(inp,tmp));
 a.equal(fs.readFileSync(tmp+'/review/catalog.json','utf8'),before);a.equal(fs.readFileSync(tmp+'/approved/catalog.json','utf8'),'[]');
});
test('expired invite releases both players without rating change',()=>{
 const {d,u,v}=setup();
 const {match}=invoke(d,u,action('invite',{opponent:2,mode:'ranked'}));
 d.local44.games[0].until=Date.now()-1;
 a.equal(L.arena(d,u).current.phase,'expired');
 a.throws(()=>invoke(d,v,action('accept',{match,phase:'invite',round:1})));
 invoke(d,v,action('invite',{opponent:1,mode:'free'}));
 a.equal(L.arena(d,u).me.games,0);
});
test('mutual stop survives reload, rejects stale consent and self consent',()=>{
 const {d,u,v}=setup();
 const {match}=invoke(d,u,action('invite',{opponent:2,mode:'ranked'}));
 const args={match,phase:'invite',round:1};
 invoke(d,v,action('accept',args));args.phase='playing';
 invoke(d,u,action('requestStop',args));
 const old={...args,stopId:L.arena(d,v).current.stopId};
 a.throws(()=>invoke(d,u,action('confirmStop',old)));
 invoke(d,u,action('withdrawStop',old));invoke(d,u,action('requestStop',args));
 a.throws(()=>invoke(d,v,action('confirmStop',old)));
 d.local44=JSON.parse(JSON.stringify(d.local44));
 const q=action('confirmStop',{...args,stopId:L.arena(d,v).current.stopId});
 invoke(d,v,q);invoke(d,v,q);a.equal(L.arena(d,u).current.phase,'cancelled');a.deepEqual(d.local44.ratings,{});
});
test('reviewed legacy recovery requires matching independent backup, atomic and preserves character',()=>{
 const {restore}=require('../server/local44/legacy'),{d,items}=setup();
 delete d.local44;
 const backup=structuredClone(d),ids=items.map(i=>i.id);
 const out=restore(d,backup,ids);a.deepEqual(out.users,d.users);a.equal(d.local44,undefined);
 invoke(out,out.users[0],forge('upgrade',[items[0]],[0]));
 a.throws(()=>restore(out,backup,ids));
 items[1].bonus.def++;a.throws(()=>restore(d,backup,ids));a.equal(d.local44,undefined);
});

test('RC1 forge inventory tolerates sparse legacy entries and blocks trade locks',()=>{
 const {d,c,u,items:[x]}=setup();c.equipment.items.push(null);
 for(const flag of ['listed','tradeLocked']){x[flag]=true;const before=structuredClone(d);a.equal(L.inventory(d,u).find(i=>i.id===x.id).reason,'ロック中');a.throws(()=>L.processGear(d,u,forge('upgrade',[x],[0]),false),{status:409});a.deepEqual(d,before);delete x[flag];}
 a.throws(()=>L.processGear(d,u,null,false),{status:409});
});
test('RC1 duel rejects self invitation even with detached user object',()=>{
 const {d,u}=setup();a.throws(()=>L.execute(d,structuredClone(u),action('invite',{opponent:u.id,mode:'free'})),{status:409});a.equal(d.local44.games.length,0);
});
