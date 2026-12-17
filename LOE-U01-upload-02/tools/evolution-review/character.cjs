'use strict';
const F=require('../../public/js/fullbody');
const rows=require('./index.json');
const raceCodes=new Map(rows.filter(r=>r.kind==='race'&&r.stage===1).map(r=>[r.race,r.path.split('/')[2]]));
// Candidate discovery only; never used by the production renderer.
function forCharacter(c,d){
 const s=F.selector(c,d), key=F.key(s), code=raceCodes.get(s.race);
 const result=rows.flatMap(r=>{
 let match=null;
 if(r.proposedKey===key)match='exact-proposal';
 else if(r.possibleBranches.some(b=>JSON.stringify(b.key)===key))match='unconfirmed-branch';
 else if(r.kind==='race'&&r.race===s.race&&r.stage===s.raceStage&&r.title===s.raceTitle)match='race-stage-only';
 else if(r.kind==='job'&&r.job===s.job&&r.stage===s.jobStage&&r.title===s.jobTitle)match='job-stage-only';
 else if(s.jobStage>0&&['job-new','work-crop'].includes(r.kind)&&r.stage===s.jobStage&&[...r.possibleBranches.map(b=>b.key),...(r.proposedKey?[JSON.parse(r.proposedKey)]:[])].some(k=>k[1]===s.job&&k[6]===s.jobStage&&k[7]===s.jobTitle))match='job-branch-reference-only';
 else if(r.kind==='awakening'&&s.active>0&&code&&r.path===`awakening/candidates/${code}/A${s.active}.png`)match='awakening-stage-only';
 return match?[{...structuredClone(r),match,approved:false}]:[];
 });
 return {key,candidates:result};
}
module.exports={forCharacter};
