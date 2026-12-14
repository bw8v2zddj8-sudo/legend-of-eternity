'use strict';
const F=require('../../public/js/fullbody'),A=require('../../public/js/aspects');
// Only called by disposable review launcher. Never modifies real accounts.
module.exports=function addAccounts(entries,db,create,credentials){
 const result=[],seen=new Set();
 for(const e of entries){
  if(e.reviewOnly!==true)throw Error('review only');
  const s=e.selector,k=F.key(s);if(seen.has(k))continue;seen.add(k);
  const appearance=Object.fromEntries(F.lookFields.map((field,i)=>[field,s.look[i]]));
  const id=db.nextId++,u={id,username:'review'+id,...credentials};
  const c=u.character=create({name:'星詠み',race:s.race,job:s.job,appearance},u);
  c.level=150;c.world.wins=200;c.awakening={...c.awakening,active:s.active,unlocked:s.active};
  Object.assign(c.evolution,{raceStage:s.raceStage,raceTitle:s.raceTitle,jobStage:s.jobStage,jobTitle:s.jobTitle});
  if(F.key(F.selector(c,A.describe(c)))!==k)throw Error('review account selector mismatch: '+k);
  db.users.push(u);result.push({id,label:[s.race,s.job,s.raceTitle,s.jobTitle].filter(Boolean).join(' / ')});
 }
 return result;
};
