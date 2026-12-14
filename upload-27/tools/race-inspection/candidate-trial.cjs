'use strict';
const check=require('./branch-check.cjs');
const F=require('../../public/js/fullbody');
// Explicit review selection only: column is not a confirmed branch assignment.
module.exports=function build(rows,selection){
 check(rows);
 if(!selection)return [];
 const [job,stage,column,branch]=selection;
 const r=rows.find(x=>x.title===`${job} / 段階${stage} / 列${column}（未承認）`);
 if(!r||!['candidate','recropped-review'].includes(r.candidateStatus))throw Error('candidate unavailable or needs repair');
 const b=r.possibleBranches.find(x=>x.title===branch);
 if(!b)throw Error('branch unavailable');
 const [race,j,look,active,raceStage,raceTitle,jobStage,jobTitle,cosmetics]=b.key;
 const selector={race,job:j,look,active,raceStage,raceTitle,jobStage,jobTitle,cosmetics};
 if(F.key(selector)!==JSON.stringify(b.key))throw Error('selector mismatch');
 const hash=/^\/candidate-([a-f0-9]{64})\.png$/.exec(r.src)?.[1];
 const [,,w,h]=r.rectXYWH,[fx,fy]=r.footLocal,s=64/r.height40;
 if(!hash||![w,h,fx,fy,s].every(Number.isFinite)||s<=0)throw Error('geometry');
 return [{selector,reviewOnly:true,poses:{idle:[{body:hash,bounds:[50-fx*s,86-fy*s,w*s,h*s].map(n=>n+'%'),ms:180}]}}];
};
