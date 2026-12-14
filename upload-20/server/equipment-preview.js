'use strict';
const {preview,tiers}=require('./equipment-preview-formula.cjs');
const E=require('./equipment');
// Read-only candidate. Existing gear is not migrated or modified.
function validate(c,kind,id,materialId){
 const fail=()=>{throw Object.assign(new Error('加工候補を確認できません'),{status:400});};
 if(!['upgrade','evolve','fuse'].includes(kind)||c.battle||!Array.isArray(c.equipment?.items))fail();
 const get=id=>{const rows=c.equipment.items.filter(x=>x?.id===id);if(typeof id!=='string'||rows.length!==1||Object.values(c.equipment.worn||{}).includes(id))fail();const i=rows[0];if(i.locked||i.listed||i.tradeLocked||!Object.hasOwn(E.slots,i.slot)||!tiers.includes(i.rarity)||!i.bonus||!Object.keys(i.bonus).length||!Object.values(i.bonus).every(v=>Number.isSafeInteger(v)&&v>=0))fail();return i;};
 const i=get(id),r=tiers.indexOf(i.rarity);if(kind!=='upgrade'&&r===7)fail();
 if(kind==='fuse'){const m=get(materialId);if(m.id===i.id||m.slot!==i.slot||m.rarity!==i.rarity)fail();}
 return i;
}
function inspect(c,kind,id,materialId){
 const i=validate(c,kind,id,materialId),r=tiers.indexOf(i.rarity);
 const fail=()=>{throw Object.assign(new Error('加工候補を確認できません'),{status:400});};
 const anchor={rarity:i.rarity,bonus:i.bonus};
 const rank=kind==='upgrade'?r:r+1,step=kind==='upgrade'?1:0;
 let result;try{result=preview(anchor,rank,step);}catch{fail();}
 return {status:'review-only',eligible:false,reason:'発行台帳・強化段階・費用未承認',id,kind,rarity:tiers[rank],bonus:result,assumption:'現行装備を未強化基準と仮定した比較。進化・融合の実行資格は未判定'};
}
module.exports={inspect,validate};
