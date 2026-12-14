const F=require('../../public/js/fullbody'),A=require('../../public/js/aspects'),V=require('../../server/evolution'),G=require('../../server/game');
module.exports=rows=>{
 const seen=new Set();
 if(!Array.isArray(rows)||!rows.length)throw Error('missing candidates');
 for(const r of rows){
  const k=JSON.parse(r.proposedKey),stage=r.stage;
  const c={race:'人間',job:k[1],level:99,world:{wins:0},evolution:{jobStage:stage-1,abilities:{}}};
  const o=V.options(c).find(x=>x.type==='job'&&x.id===r.id);
  if(!G.CLASSES.includes(c.job)||!o||stage!==o.stage||stage<1||stage>3||r.displayStage!==stage||r.title!==o.name||r.approved!==false)throw Error('stage or branch mismatch');
  c.evolution={jobStage:stage,jobTitle:o.name};
  const key=F.key(F.selector(c,A.describe(c)));
  if(seen.has(key)||key!==r.proposedKey)throw Error('key mismatch');
  seen.add(key);
  const [x,y,w,h]=r.rectXYWH,[u,v]=r.footLocal,[W,H]=r.size;
  if(![x,y,w,h,u,v,W,H,r.height40].every(Number.isSafeInteger)||Math.min(x,y,u,v)<0||Math.min(w,h,r.height40)<1||u>w||v>h||r.height40>h||x+w>W||y+h>H)throw Error('invalid rectangle');
 }
 return rows;
};
