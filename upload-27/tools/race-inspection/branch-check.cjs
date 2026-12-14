'use strict';
const F=require('../../public/js/fullbody'), A=require('../../public/js/aspects'), V=require('../../server/evolution'), G=require('../../server/game');
module.exports=function check(rows){
 const groups=new Map(), ids=new Set();
 for(const r of rows){
  const m=/^(.+) \/ 段階([123]) \/ 列([1-5])（未承認）$/.exec(r.title);
  if(!m||!G.CLASSES.includes(m[1]))throw Error('invalid candidate identity');
  const [,job,stageText,col]=m,stage=Number(stageText),id=JSON.stringify([job,stage,col]);
  if(ids.has(id))throw Error('duplicate candidate');ids.add(id);
  const c={race:'人間',job,level:99,world:{wins:0},evolution:{jobStage:stage-1,abilities:{}}};
  const expected=V.options(c).filter(o=>o.type==='job').map(o=>{
   const p={...c,evolution:{jobStage:stage,jobTitle:o.name}};
   return JSON.stringify([o.name,JSON.parse(F.key(F.selector(p,A.describe(p))))]);
  }).sort();
  const actual=r.possibleBranches.map(b=>JSON.stringify([b.title,b.key])).sort();
  if(expected.length!==5||JSON.stringify(actual)!==JSON.stringify(expected))throw Error('branch mismatch: '+id);
  groups.set(job,(groups.get(job)||0)+1);
 }
 if([...groups.values()].some(n=>n!==15))throw Error('incomplete job sheet');
 return rows;
};
