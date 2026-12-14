'use strict';
const {process}=require('./equipment-processing.cjs');
// Server-only quote using the same transaction as execution; no state is committed.
function quote(character,kind,id,materialId,cost){
 const next=process(character,kind,id,materialId,{cost,anchor:key=>character.equipment.items.find(i=>i.id===key)?.processingAnchor});
 const item=next.equipment.items.find(i=>i.id===id);
 return {id,kind,rarity:item.rarity,bonus:item.bonus,upgradeStep:item.upgradeStep,cost:character.gold-next.gold,materialId:kind==='fuse'?materialId:null};
}
module.exports={quote};
