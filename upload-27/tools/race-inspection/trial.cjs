'use strict';
const F=require('../../public/js/fullbody'),A=require('../../public/js/aspects');
function build(rows,characters){
 const entries=[];
 for(const r of rows){
  if(r.request!=='exact'||r.registered!==false)continue;
  const c=characters.find(c=>c.race===r.race&&F.key(F.selector(c,A.describe(c)))===r.key);
  if(!c||!/^\/inspect-[a-f0-9]{64}\.png$/.test(r.src)||r.src!==`/inspect-${r.sha256}.png`||r.bounds.length!==4||!r.bounds.every(Number.isFinite)||r.bounds.slice(2).some(n=>n<=0))throw Error('invalid race trial');
  entries.push({selector:F.selector(c,A.describe(c)),reviewOnly:true,poses:{idle:[{body:r.sha256,bounds:r.bounds.map(n=>n+'%'),ms:180}]}});
 }
 return entries;
}
module.exports={build};
