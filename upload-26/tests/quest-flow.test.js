'use strict';
const test=require('node:test'),a=require('node:assert/strict');
const W=require('../server/world'),M=require('../server/maze44'),S=require('../server/summon42');
function fresh(t,floor=10){
 t.mock.method(Math,'random',()=>0.8);
 const c=W.create({name:'試験',race:'人間',job:'剣士'},{id:85,username:'trial85'});
 c.floor=floor;c.clearedFloor=floor-1;
 M.explore(c,85);
 return c;
}
function give(c,id){
 c.rewardWallet42??={};c.rewardWallet42.phantom=1;S.redeem(c,'phantom',id);
 return c.phantoms42.owned[id];
}
for(const [floor,special] of [[10,0],[50,1],[100,2]])test('real guardian battle '+floor+' defeat, retry, rank and single award',t=>{
 const c=fresh(t,floor),db={},m=M.generate(85,floor);
 c.maze44.current=m.exit;c.hp=1;c.def=1;
 const pet=give(c,'wolf'),wins=c.world.wins;
 const defeat=M.fight(c,85,'guard',W,db);
 a.ok(defeat.defeat);a.equal(c.battle,null);a.equal(c.maze44.active,undefined);
 a.equal(c.world.wins,wins);a.equal(pet.xp,0);a.equal(M.explore(c,85).remaining,1);
 const gold=c.gold;c.atk=1000000;c.hp=c.maxHp;
 const win=M.fight(c,85,'attack',W,db);
 a.ok(win.victory);a.equal(c.gold-gold,win.enemy.gold+(100+floor*10)*(1+special));
 a.equal(c.world.genesisMaterials['maze44-boss-'+special].count,1);
 a.equal(pet.xp,1);a.equal(c.mazeRecords44.bosses,1);
 a.equal(c.clearedFloor,floor-1);a.throws(()=>M.advance(c,85));
 const copy=structuredClone(c);a.throws(()=>M.fight(c,85,'attack',W,db));a.deepEqual(c,copy);
});
test('guardian half HP second phase and every third counter, resume',t=>{
 let c=fresh(t);c.maze44.current=M.generate(85,10).exit;
 c.def=1;c.hp=c.maxHp=100000;const db={};
 const b=M.fight(c,85,'guard',W,db).enemy;
 b.hp=Math.floor(b.maxHp/2);const atk=b.atk;
 const r=M.fight(c,85,'guard',W,db);
 a.equal(r.enemy.atk,Math.ceil(atk*1.25));a.ok(r.log.some(s=>s.includes('予兆')));
 c=JSON.parse(JSON.stringify(c));
 const h=c.hp,third=M.fight(c,85,'guard',W,db);const damage=h-c.hp;
 a.equal(third.enemy.bossTurn,3);a.equal(third.enemy.atk,r.enemy.atk);
 const h2=c.hp;M.fight(c,85,'guard',W,db);a.ok(damage>h2-c.hp);
});
test('hidden bag full, no duplicate reward or replacement',t=>{
 const c=fresh(t),m=M.generate(85,10);c.maze44.current=m.rooms.find(x=>x.type==='hidden').id;
 c.equipment.items=Array.from({length:300},(_,id)=>({id}));
 const before=structuredClone(c.equipment);
 a.match(M.event(c,85,'search').message,/満杯/);
 a.deepEqual(c.equipment,before);a.equal(c.world.genesisMaterials['maze44-crystal'].count,3);
 const copy=structuredClone(c);a.throws(()=>M.event(c,85,'search'));a.deepEqual(c,copy);
});
test('growth and switch, evolve and fuse once, parents preserved',t=>{
 const c=fresh(t),wolf=give(c,'wolf'),spirit=give(c,'spirit');
 c.rewardWallet42.evolution=40;
 for(const [id,p] of [['wolf',wolf],['spirit',spirit]]){
  S.manage(c,'equip',id);for(let i=0;i<19;i++)S.victory(c,[]);
  a.throws(()=>S.manage(c,'evolve',id));S.victory(c,[]);a.equal(p.level,5);
  S.manage(c,'evolve',id);a.throws(()=>S.manage(c,'evolve',id));
 }
 const parents=structuredClone(c.phantoms42.owned);
 a.equal(S.view(c).fusions.find(f=>f.id==='moonstorm').ready,true);
 S.manage(c,'fuse','moonstorm');a.equal(c.rewardWallet42.evolution,0);
 for(const id of ['wolf','spirit'])a.deepEqual(c.phantoms42.owned[id],parents[id]);
 S.manage(c,'equip','moonstorm');c.atk=100;a.equal(S.support(c),15);
 c.rewardWallet42.evolution=20;const before=structuredClone(c);
 a.throws(()=>S.manage(c,'fuse','moonstorm'));a.deepEqual(c,before);
});
test('uncertain legacy pet records never produce NaN or spend materials',t=>{
 const c=fresh(t),wolf=give(c,'wolf');delete wolf.level;delete wolf.xp;c.rewardWallet42.evolution=10;
 const before=structuredClone(c);a.throws(()=>S.manage(c,'evolve','wolf'));S.victory(c,[]);a.equal(S.support(c),0);a.deepEqual(c,before);
 wolf.level=5;c.rewardWallet42.evolution='10';a.throws(()=>S.manage(c,'evolve','wolf'));a.equal(c.rewardWallet42.evolution,'10');
});
