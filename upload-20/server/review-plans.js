'use strict';
// Offline only. No registration, mutation, rewards, power formula or default recipes.
const {slots}=require('./equipment');
const {power}=require('./ranking44');
function plan(character,ids,recipe){
 const e=character.equipment;
 if(!recipe||!['upgrade','evolve','fuse'].includes(recipe.kind)||!Array.isArray(ids)||
    !Array.isArray(recipe.inputs)||ids.length!==recipe.inputs.length||
    ids.length<(recipe.kind==='fuse'?2:1)||new Set(ids).size!==ids.length||character.battle)
  throw Error('inputs');
 const used=ids.map((id,i)=>{
  const matches=e.items.filter(item=>item.id===id);
  const item=matches[0],expected=recipe.inputs[i];
  if(!id||matches.length!==1||Object.values(e.worn).includes(id)||!Object.hasOwn(slots,item.slot)||
     !['name','slot','rarity'].every(k=>item[k]&&item[k]===expected[k]))throw Error('equipment');
  return item;
 });
 const {materials,output}=recipe;
 if(!Number.isSafeInteger(materials)||materials<0||!Number.isSafeInteger(character.world.materials)||
    !Object.hasOwn(slots,output?.slot)||!output.name||!output.rarity||!output.bonus||
    !Object.values(output.bonus).every(Number.isSafeInteger))throw Error('recipe');
 return structuredClone({kind:recipe.kind,used,output,missing:Math.max(0,materials-character.world.materials)});
}
function compare(a,b){
 if(!a||!b||a===b||a.battle||b.battle)throw Error('participants');
 return [a,b].map(c=>({level:c.level,power:power(c)}));
}
module.exports={plan,compare};
