'use strict';
const {process}=require('./equipment-processing.cjs');
const fail=()=>{throw Object.assign(Error('加工条件を満たしていません。'),{status:400});};
function quote(c,kind,id,materialId){
 let cost; const policy={anchor:key=>c.equipment?.items.find(i=>i.id===key)?.processingAnchor,cost:(k,r,s)=>cost=(k==='upgrade'?100*(s+1):k==='evolve'?600:300)*(r+1)};
 const next=process(c,kind,id,materialId,policy),i=next.equipment.items.find(i=>i.id===id);
 return {cost,rarity:i.rarity,bonus:i.bonus,step:i.upgradeStep,signature:JSON.stringify([kind,id,materialId||null,cost,i.rarity,i.upgradeStep,i.bonus]),next};
}
function apply(c,kind,id,materialId,signature){const q=quote(c,kind,id,materialId);if(signature!==q.signature)fail();return q.next;}
module.exports={quote,apply};
