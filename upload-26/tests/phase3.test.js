const test=require('node:test'),assert=require('node:assert/strict');
const M=require('../server/maze44'),B=require('../server/maze-boss44');
const fs=require('node:fs'),path=require('node:path');
const char=floor=>({floor,hp:20,maxHp:100,mp:5,maxMp:50,gold:0,world:{}});
test('1,000 floors: connected grid, exits, events and boss tiers',()=>{
 for(let floor=1;floor<=1000;floor++){
   const m=M.generate(7,floor);
   assert.deepEqual(m,M.generate(7,floor));
   const seen=new Set([0]);
   for(const i of seen){
     const r=m.rooms[i];
     for(const j of r.links){
       const q=m.rooms[j];
       assert(q.links.includes(i));
       assert.equal(Math.abs(q.x-r.x)+Math.abs(q.y-r.y),1);
       seen.add(j);
     }
   }
   assert.equal(seen.size,m.rooms.length);
   assert.equal(new Set(m.rooms.map(r=>r.x+','+r.y)).size,m.rooms.length);
   for(const type of ['altar','hidden','puzzle','trap','treasure'])assert.equal(m.rooms.filter(r=>r.type===type).length,1);
   assert.equal(m.rooms[m.exit].type,floor%10?'stairs':'boss');
   if(floor%10===0){
     const profile=B.profile(floor,m.terrain);
     assert.equal(profile.special,floor%100===0?2:floor%50===0?1:0);
     assert(fs.existsSync(path.join(__dirname,'../public/art/monsters43',profile.art+'.webp')));
   }
 }
});
test('walk 100 floors using visible links, survey, fight, events, exit and reload',()=>{
 const user=123;
 const wins={battle:()=>({victory:true,log:[]})};
 for(let floor=1;floor<=100;floor++){
   let c=char(floor);
   const m=M.generate(user,floor);
   const view=()=>M.explore(c,user);
   const seen=new Set();
   function visit(id){
     assert.equal(view().current,id);
     seen.add(id);
     if(view().remaining)assert.throws(()=>M.explore(c,user,m.rooms[id].links[0]));
     while(view().remaining)M.fight(c,user,'attack',wins,{});
     if(view().canSearch){
       const secret=m.rooms.find(r=>r.type==='hidden').id;
       assert(!view().rooms.some(r=>r.id===secret));
       assert.throws(()=>M.explore(c,user,secret));
       M.event(c,user,'survey');
       assert.throws(()=>M.event(c,user,'survey'));
       c=JSON.parse(JSON.stringify(c));
       assert(view().rooms.some(r=>r.id===secret));
     }
     const action={treasure:'open',altar:'pray',trap:'disarm',hidden:'search',puzzle:'answer-'+((floor+id)%3)}[m.rooms[id].type];
     if(action){
       M.event(c,user,action);
       const gold=c.gold;
       assert.throws(()=>M.event(c,user,action));
       assert.equal(c.gold,gold);
     }
     for(const n of view().rooms.find(r=>r.id===id).links){
       if(seen.has(n))continue;
       M.explore(c,user,n);visit(n);M.explore(c,user,id);
     }
   }
   assert.throws(()=>M.advance(c,user));
   visit(0);
   assert.equal(seen.size,m.rooms.length);
   assert.equal(view().floorRemaining,0);
   const paths=new Map([[0,[]]]);
   for(const [id,route] of paths)for(const n of m.rooms[id].links)if(!paths.has(n))paths.set(n,route.concat(n));
   for(const n of paths.get(m.exit))M.explore(c,user,n);
   assert(view().canAdvance);
   assert.equal(M.advance(c,user).map.floor,floor+1);
   assert.throws(()=>M.advance(c,user));
 }
});
test('legacy hidden visit and old partial map survive',()=>{
 const c=char(21),m=M.generate(8,21),hidden=m.rooms.find(r=>r.type==='hidden');
 c.maze44={floor:21,current:hidden.id,visited:[0,hidden.id,999,null,0],events:{[hidden.id]:{message:'done'}}};
 const view=M.explore(c,8);
 assert.equal(view.current,hidden.id);assert(view.eventDone);
 assert.deepEqual(view.visited,[0,hidden.id]);
 assert.throws(()=>M.event(c,8,'search'));
});
test('boss stats apply once, warning on turn two, enrage only once at half HP',()=>{
 for(const floor of [10,20,30,40,50,100]){
  const b=B.profile(floor,M.generate(7,floor).terrain);
  const e={hp:100,maxHp:100,atk:20},log=[];
  B.turn(e,b,log);
  const base=e.atk, hp=e.maxHp;
  assert.equal(hp,Math.ceil(100*b.hp));
  assert.equal(base,Math.ceil(20*b.atk));
  assert.equal(log.length,0);
  e.hp=Math.floor(hp/2);
  B.turn(e,b,log);
  assert.ok(log.some(x=>x.includes('予兆')));
  B.turn(e,b,log);
  assert.equal(e.maxHp,hp);
  assert.equal(e.atk,Math.ceil(base*1.25));
  assert.equal(log.filter(x=>x.includes('第二形態')).length,1);
 }
});
