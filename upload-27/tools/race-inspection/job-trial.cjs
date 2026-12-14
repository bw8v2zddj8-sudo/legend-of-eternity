'use strict';
const F=require('../../public/js/fullbody');
module.exports=function build(rows,crops){
 require('./jobs.cjs')(rows);
 if(crops.length!==rows.length)throw Error('crop coverage');
 return rows.map((r,i)=>{
  const c=crops[i];
  if(c.key!==r.proposedKey||! /^[a-f0-9]{64}$/.test(c.sha256)||c.bounds.length!==4||!c.bounds.every(Number.isFinite)||c.bounds.slice(2).some(n=>n<=0))throw Error('invalid crop');
  const [race,job,look,active,raceStage,raceTitle,jobStage,jobTitle,cosmetics]=JSON.parse(c.key);
  const selector={race,job,look,active,raceStage,raceTitle,jobStage,jobTitle,cosmetics};
  if(F.key(selector)!==c.key)throw Error('invalid key');
  return {selector,reviewOnly:true,poses:{idle:[{body:c.sha256,bounds:c.bounds.map(n=>n+'%'),ms:180}]}};
 });
};
