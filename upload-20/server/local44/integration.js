'use strict';
const {randomUUID}=require('node:crypto');
const {isDeepStrictEqual:equal}=require('node:util');
const {transfer,board}=require('./candidate.cjs');
const {tiers}=require('../equipment-preview-formula.cjs');
const {process:processItem}=require('../equipment-processing.cjs');
const {guard}=require('../save-version');
const G=require('../game');
const {isOwner}=require('../owner42');
function must(ok,message='状態が変わりました。再取得してください。'){
 if(!ok)throw Object.assign(Error(message),{status:409});
}
const ledger=d=>d.local44??={items:{},history:[],receipts:{},games:[],ratings:{}};
const key=id=>'item:'+id;
function locations(d){
 const all=new Map();
 function add(item,owner,listed){
  if(!item?.id)return;
  if(all.has(item.id)){all.set(item.id,null);return}
  all.set(item.id,{item,owner,listed});
 }
 for(const u of d.users)for(const item of u.character?.equipment?.items||[])add(item,u.id,false);
 for(const o of d.online?.offers||[])add(o.item,o.seller,true);
 return all;
}
// Only IDs created within a committed server operation receive an issuance record.
function reconcile(d,before,source){
 const current=locations(d);
 for(const [id,v] of current){
  if(!v||before.has(id)||typeof id!=='string')continue;
  const {item,owner,listed}=v;
  if(!tiers.includes(item.rarity)||!item.bonus||listed)continue;
  const l=ledger(d);must(!Object.hasOwn(l.items,key(id)));
  l.items[key(id)]={owner,listed,step:0,revision:0,source,
   anchor:structuredClone({id,rarity:item.rarity,slot:item.slot,bonus:item.bonus,verified:true}),
   snapshot:structuredClone(item)};
  l.history.push({kind:'issue',id,owner,source});
 }
 for(const [id,old] of before){
  const r=d.local44?.items[key(id)];
  if(!r||!old)continue;
  const v=current.get(id);
  must(v!==null);
  if(v&&old.owner===v.owner&&old.listed===v.listed){
   // Lock state can change without changing issuance or any bonus.
   if(source==='/api/equipment'&&v.item.locked!==r.snapshot.locked){
    const {locked,...rest}=v.item,{locked:previous,...stored}=r.snapshot;
    must(equal(rest,stored));r.snapshot=structuredClone(v.item);r.revision++;
   }
   continue;
  }
  must(!r.retired&&old.owner===r.owner&&old.listed===r.listed);
  r.revision++;
  if(v){must(equal(v.item,r.snapshot));r.owner=v.owner;r.listed=v.listed}
  else r.retired=true;
  d.local44.history.push({kind:v?(v.listed?'listed':old.owner===v.owner?'returned':'transfer'):'retire',id,owner:r.owner,source});
 }
}
function inventory(d,u){
 const c=u.character,all=locations(d);
 return c.equipment.items.filter(item=>item&&typeof item.id==='string').map(item=>{
  const r=d.local44?.items[key(item.id)],v=all.get(item.id);
  const reason=item.locked||item.listed||item.tradeLocked?'ロック中':!r?'発行記録なし':!v||v.owner!==u.id||r.owner!==u.id||r.retired||r.listed||!equal(item,r.snapshot)?'台帳照合待ち':
   Object.values(c.equipment.worn).includes(item.id)?'装備中':c.battle?'戦闘中':'';
  return {id:item.id,name:item.name,rarity:item.rarity,slot:item.slot,step:r?.step,revision:r?.revision,reason,source:r?.source};
 });
}
function processGear(d,u,q,commit){
 must(q&&typeof q==='object'&&u?.character);
 const {ids,kind,versions}=q,c=u.character;
 must(Array.isArray(ids)&&ids.length===(kind==='fuse'?2:1)&&Array.isArray(versions)&&versions.length===ids.length);
 const rows=inventory(d,u);
 const records=ids.map((id,i)=>{
  const row=rows.find(r=>r.id===id);must(row&&!row.reason&&row.revision===versions[i],row?.reason||undefined);
  return d.local44.items[key(id)];
 });
 must(new Set(ids).size===ids.length&&['upgrade','evolve','fuse'].includes(kind));
 const rank=tiers.indexOf(records[0].snapshot.rarity),step=records[0].step;
 must(kind==='upgrade'?step<10:step===10,'進化・融合には強化 +10 が必要です。強化は +10 までです。');
 const funds={gold:c.gold,materials:c.world?.materials};
 const gold=(kind==='upgrade'?100*(step+1):1000)*(rank+1);
 const materials=(kind==='upgrade'?2:20)*(rank+1);
 const registry=new Map(records.map(r=>[r.anchor.id,r.anchor]));
 for(const r of records){
  const i=r.snapshot;
  must(r.anchor.verified&&i.slot===r.anchor.slot&&(i.upgradeStep??0)===r.step);
  if(i.processingAnchor)must(equal(i.processingAnchor,{rarity:r.anchor.rarity,bonus:r.anchor.bonus}));
 }
 // The shared processor validates both items. Simulate exact cost to permit insufficient-balance quotes.
 const next=processItem({...c,gold},kind,ids[0],ids[1],{cost:()=>gold,anchor:id=>registry.get(id)});
 const item=next.equipment.items.find(x=>x.id===ids[0]);
 const plan={gold,materials,consumed:ids[1],item:{...item,step:item.upgradeStep}};
 const enough=Number.isSafeInteger(funds.gold)&&Number.isSafeInteger(funds.materials)&&funds.gold>=plan.gold&&funds.materials>=plan.materials;
 const result={kind,gold:plan.gold,materials:plan.materials,enough,step:plan.item.step,rarity:plan.item.rarity,bonus:plan.item.bonus,previous:records[0].snapshot.bonus};
 if(!commit)return result;
 must(enough,'ゴールドまたは素材が不足しています。');
 const primary=c.equipment.items.find(x=>x.id===ids[0]);
 c.gold-=plan.gold;c.world.materials-=plan.materials;
 Object.assign(primary,{rarity:item.rarity,bonus:item.bonus,upgradeStep:item.upgradeStep});
 if(plan.consumed)c.equipment.items=c.equipment.items.filter(x=>x.id!==plan.consumed);
 const r=records[0];r.step=plan.item.step;r.revision++;r.snapshot=structuredClone(primary);
 d.local44.history.push({owner:u.id,ids,...result});
 return result;
}
const score=(l,id)=>l.ratings[id]||{id,rating:1000,games:0,eligible:true};
// Local review only. Never adjudicate a ranked match by elapsed time.
const expired=m=>m.status==='invite'&&Number.isSafeInteger(m.until)&&Date.now()>=m.until;
const active=(l,id)=>l.games.find(m=>!expired(m)&&m.players.includes(id)&&['invite','playing'].includes(m.status));
function invite(d,u,q){
 const l=ledger(d),v=d.users.find(x=>x.id===q.opponent);
 must(v?.character&&!isOwner(v)&&v.id!==u.id&&['ranked','free'].includes(q.mode));
 for(const p of [u,v]){guard(p);must(!p.character.battle&&!active(l,p.id),'対戦中または招待中です。')}
 if(q.mode==='ranked')must(Math.abs(score(l,u.id).rating-score(l,v.id).rating)<=200,'レート差が200を超えています。');
 for(const old of l.games)if(expired(old))old.status='expired';
 const m={until:Date.now()+120000,id:randomUUID(),players:[u.id,v.id],status:'invite',mode:q.mode,round:1,orders:[null,null]};
 l.games.push(m);return {match:m.id};
}
function duel(d,u,q){
 const l=ledger(d);
 if(q.action==='invite')return invite(d,u,q);
 const m=active(l,u.id);must(m&&q.match===m.id&&q.round===m.round&&q.phase===m.status);
 const i=m.players.indexOf(u.id);
 if(q.action==='cancel'){must(m.status==='invite'||m.mode==='free');m.status='cancelled';return {status:m.status}}
 if(q.action==='accept'){
  must(i===1&&m.status==='invite');
  m.fighters=m.players.map(id=>{
   const p=d.users.find(x=>x.id===id);must(p?.character&&!p.character.battle);guard(p);
   const c=p.character;
   return {name:c.name,atk:c.atk,def:c.def,mag:c.mag,hp:c.maxHp,maxHp:c.maxHp,mp:c.maxMp,maxMp:c.maxMp,level:c.level,talent:{name:c.talent.name},exp:0,gold:0};
  });
  m.status='playing';return {status:m.status};
 }
 must(m.status==='playing');
 if(q.action==='requestStop'){
  must(m.mode==='ranked'&&m.stopBy==null);m.stopBy=i;m.stopId=randomUUID();return {requested:true};
 }
 if(q.action==='withdrawStop'){
  must(m.stopId&&m.stopId===q.stopId&&m.stopBy===i);delete m.stopBy;delete m.stopId;return {withdrawn:true};
 }
 if(q.action==='confirmStop'){
  must(m.stopId&&m.stopId===q.stopId&&m.stopBy===1-i&&m.mode==='ranked');m.status='cancelled';m.orders=[null,null];return {status:m.status};
 }
 if(q.action==='resign')return finish(l,m,i===0?0:1);
 must(q.action==='turn'&&['attack','skill'].includes(q.choice)&&!m.orders[i]);
 // Validate against detached copies before taking an order. Never expose either pending order.
 function strike(k,choice){
  const f=m.fighters[k],opponent=m.fighters[1-k];
  return G.applyBattle(f,choice,1,{name:opponent.name,hp:opponent.hp,maxHp:opponent.maxHp,atk:0,def:opponent.def,exp:0,gold:0});
 }
 strike(i,q.choice);m.orders[i]=q.choice;
 if(!m.orders.every(Boolean))return {waiting:true};
 delete m.stopBy;delete m.stopId;
 const hits=m.orders.map((choice,k)=>strike(k,choice));
 for(let k=0;k<2;k++){m.fighters[k].hp=hits[1-k].enemy.hp;m.fighters[k].mp=hits[k].character.mp}
 m.orders=[null,null];const [a,b]=m.fighters;
 if(!a.hp||!b.hp)return finish(l,m,a.hp===b.hp ? 0.5 : a.hp ? 1 : 0);
 return {round:++m.round};
}
function finish(l,m,value){
 must(m.status==='playing');m.status='done';m.score=value;m.orders=[null,null];
 if(m.mode==='ranked'){
  const [a,b]=m.players.map(id=>score(l,id));
  const values=transfer(a.rating,b.rating,value);
  for(const [i,p] of [a,b].entries())l.ratings[p.id]={...p,rating:values[i],games:p.games+1};
 }
 return {status:m.status};
}
function arena(d,u){
 const l=ledger(d),name=id=>d.users.find(p=>p.id===id)?.character?.name||'不明';
 const match=active(l,u.id)||l.games.findLast(m=>m.players.includes(u.id));
 let current=null;
 if(match){
  const i=match.players.indexOf(u.id);
  current={id:match.id,phase:expired(match)?'expired':match.status,round:match.round,mode:match.mode,opponent:name(match.players[1-i]),invited:i===1,
   stopId:match.stopId,stop:match.stopBy==null?null:match.stopBy===i?'mine':'theirs',waiting:!!match.orders[i],fighters:match.fighters?.map(({name,hp,mp})=>({name,hp,mp})),outcome:match.status==='done'?(match.score===.5?'引き分け':match.score===1-i?'勝利':'敗北'):null};
 }
 return {current,me:score(l,u.id),ranking:board(Object.values(l.ratings)).map(x=>({...x,name:name(x.id)})),
  players:d.users.filter(v=>v.id!==u.id&&!isOwner(v)&&v.character&&!v.character.battle&&!active(l,v.id)).map(v=>({id:v.id,name:v.character.name}))};
}
function execute(d,u,q){
 must(u?.character&&q&&typeof q.op==='string'&&/^[a-f0-9-]{36}$/.test(q.op));
 const l=ledger(d),id=u.id+':'+q.op,old=l.receipts[id];
 if(old){must(equal(old.input,q));return old.result}
 const result=q.action==='forge'?processGear(d,u,q,true):duel(d,u,q);
 l.receipts[id]=structuredClone({input:q,result});return result;
}
module.exports={locations,reconcile,arena,inventory,processGear,execute};
