'use strict';
const {preview,tiers}=require('./equipment-preview-formula.cjs');
const {validate}=require('./equipment-preview');
// Isolated transaction candidate; caller must supply approved server policy.
function process(c,kind,id,materialId,policy){
 const fail=()=>{throw Object.assign(new Error('加工条件を満たしていません'),{status:400});};
 if(!policy||typeof policy.cost!=='function'||typeof policy.anchor!=='function')fail();
 const next=structuredClone(c);
 validate(next,kind,id,materialId);
 const i=next.equipment.items.find(x=>x.id===id);
 const anchor=policy.anchor(id);if(!anchor)fail();
 const rank=tiers.indexOf(i.rarity),step=i.upgradeStep??0;
 if(!Number.isInteger(step)||step<0||step>10)fail();
 // Reject stale or inconsistent issuance snapshots before spending resources.
 let current;try{current=preview(anchor,rank,step);}catch{fail();}
 const keys=Object.keys(current);
 if(!keys.length||keys.length!==Object.keys(i.bonus).length||keys.some(k=>!Object.hasOwn(i.bonus,k)||current[k]!==i.bonus[k]))fail();
 const targetRank=kind==='upgrade'?rank:rank+1;
 let targetStep=kind==='upgrade'?step+1:0;
 // Use the smallest step that preserves every previous bonus, not just the sum.
 let bonus;
 try{
  do{
   bonus=preview(anchor,targetRank,targetStep);
   if(keys.every(k=>bonus[k]>=current[k]))break;
   targetStep++;
  }while(targetStep<=10);
 }catch{fail();}
 if(targetStep>10)fail();
 if(kind==='fuse'){
  const m=next.equipment.items.find(x=>x.id===materialId), ma=policy.anchor(materialId), ms=m.upgradeStep??0;
  if(!Number.isInteger(ms)||ms<0||ms>10)fail();
  let expected;try{expected=preview(ma,tiers.indexOf(m.rarity),ms);}catch{fail();}
  if(Object.keys(expected).length!==Object.keys(m.bonus).length||Object.keys(expected).some(k=>!Object.hasOwn(m.bonus,k)||expected[k]!==m.bonus[k]))fail();
 }
 let cost;try{cost=policy.cost(kind,rank,step);}catch{fail();}
 if(!Number.isSafeInteger(cost)||cost<0||!Number.isSafeInteger(next.gold)||next.gold<cost)fail();
 next.gold-=cost;i.rarity=tiers[targetRank];i.upgradeStep=targetStep;i.bonus=bonus;
 if(kind==='fuse')next.equipment.items=next.equipment.items.filter(x=>x.id!==materialId);
 return next;
}
module.exports={process};
