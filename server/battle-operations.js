'use strict';
const {randomUUID}=require('node:crypto');
const world=require('./world');
const maze=require('./maze44');
const modes=['field','raid','generated','dungeon'];
const actions=['attack','skill','potion','magic','guard'];
function fail(status=409){
 throw Object.assign(Error(status===426?'画面を再読み込みして更新してください。':'戦闘の状態が変わりました。再読み込みしてください。'),{status});
}
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{16,80}$/.test(x);
const exact=(o,keys)=>Object.keys(o).every(k=>keys.includes(k));
function state(u){
 return {revision:u.battleRevision??0,active:u.activeBattle??null};
}
function target(c,mode,generatedId){
 if(!c||!modes.includes(mode))fail(400);
 const floor=mode==='dungeon'?c.floor:mode==='raid'?Math.max(5,c.world.region):c.world.region;
 if(mode==='generated'){
  if(typeof generatedId!=='string'||!generatedId||generatedId.length>256)fail(400);
  return {mode,floor,generatedId,depth:c.world.generatedDepth?.[generatedId]??0};
 }
 if(generatedId!=null)fail(400);
 return mode==='dungeon'?{mode,floor,room:c.maze44?.current??0}:{mode,floor};
}
function canonical(t){
 if(!t||typeof t!=='object'||Array.isArray(t)||!exact(t,['mode','floor','generatedId','depth','room']))fail(400);
 return [t.mode,t.floor,t.room??null,t.generatedId??null,t.depth??null];
}
function run(db,u,b,start){
 if(!b||!id(b.operationId)||!Number.isSafeInteger(b.revision)||b.revision<0)fail(426);
 const common=['operationId','revision','target'];
 if(!exact(b,start?common:[...common,'battleId','turn','action']))fail(400);
 if(!start&&(!id(b.battleId)||!Number.isSafeInteger(b.turn)||b.turn<1||!actions.includes(b.action)))fail(400);
 const fields=canonical(b.target);
 const input=JSON.stringify([u.id,start,b.revision,fields,b.battleId,b.turn,b.action]);
 const receipts=db.battleReceipts??={};
 const key='op-'+b.operationId;
 const old=receipts[key];
 if(old){
  if(old.input!==input)fail();
  return old.result;
 }
 const {revision,active}=state(u),c=u.character;
 if(!c||b.revision!==revision||!Number.isSafeInteger(revision+1))fail();
 const t=target(c,b.target.mode,b.target.generatedId);
 if(JSON.stringify(fields)!==JSON.stringify(canonical(t)))fail();
 const {mode,floor,generatedId}=t;
 let result;
 if(start){
  // Legacy in-progress fights are bound once without replaying a turn.
  if(c.battle&&(active||c.battle.mode!==mode||c.battle.floor!==floor||c.battle.generatedId!==generatedId))fail();
  if(mode==='generated')require('./quests').encounter(db,c,generatedId);
  if(mode==='dungeon'){
   const map=maze.explore(structuredClone(c),u.id);
   if(map.current!==t.room||map.remaining<=0)fail(400);
   if(c.battle&&c.maze44?.active?.room!==t.room)fail();
  }
  // Replacing an unused reservation invalidates its revision and cannot award anything.
  u.activeBattle={battleId:randomUUID(),turn:1,target:t};
  if(mode==='dungeon'){const map=maze.explore(c,u.id);const room=maze.generate(u.id,c.floor).rooms[map.current];c.maze44.active={room:room.id,boss:room.type==='boss'?require('./maze-boss44').profile(c.floor,map.terrain):null};}
  result=world.beginEncounter(c,floor,mode,db,generatedId);
 }else{
  if(!active||active.battleId!==b.battleId||active.turn!==b.turn||
     JSON.stringify(canonical(active.target))!==JSON.stringify(fields))fail();
  if(mode==='dungeon')result=maze.fight(c,u.id,b.action,world,db);
  else {
   if(c.maze44?.active&&c.battle)fail();
   result=world.battle(c,b.action,floor,mode,db,generatedId);
  }
  if(c.battle)active.turn++;
  else delete u.activeBattle;
 }
 u.battleRevision=revision+1;
 result.operation=state(u);
 // Freeze the response by value. No expiry or automatic eviction.
 receipts[key]={input,result:JSON.parse(JSON.stringify(result))};
 return receipts[key].result;
}
module.exports={run,state};
