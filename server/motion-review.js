'use strict';
// Offline evidence. Never sent to players or used to modify artwork.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const F=require('../public/js/fullbody');
const hash=v=>crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex');
const renderer=hash(['js/fullbody.js','js/eternity40.js','js/motion43.js','css/eternity40.css']
 .map(file=>fs.readFileSync(path.join(__dirname,'../public',file),'utf8')));
const id=e=>hash(F.key(e.selector));
const stamp=e=>({renderer,entry:hash(e)});
const pin=(e,review)=>hash([stamp(e),review]);
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function template(e){
 const poses={};
 for(const [name,frames] of Object.entries(e.poses)){
  poses[name]=frames.map(f=>({body:f.body,appendages:{},layers:[{gear:{},expectedStack:F.renderLayers(f,{},e.selector,e.guide).map(x=>x.hash)}],
   visualReview:'pending',occlusion:'pending',lighting:'pending',clothing:'pending'}));
 }
 return {...stamp(e),inventory:{wings:null,tails:e.selector.race==='妖狐族'&&e.selector.raceStage?3*e.selector.raceStage:null},poses};
}
function inspect(e,review={}){
 const issues=[],warn=(code,data={})=>issues.push({code,...data});
 try{F.validate(e)}catch(err){return [{code:'invalid-registration',reason:err.message}]}
 const {selector:s,guide:g}=e,h=g.ground-g.crown,slime=s.race==='スライム';
 const point=p=>Array.isArray(p)&&p.length===2&&p.every((v,i)=>Number.isFinite(v)&&v>=0&&v<=(i?g.height:g.width));
 const inventory=review.inventory||{};
 if(review.renderer!==renderer)warn('renderer-changed');
 if(review.entry!==hash(e))warn('entry-changed');
 const known=n=>Number.isSafeInteger(n)&&n>=0;
 for(const kind of ['wings','tails'])if(!known(inventory[kind]))warn('missing-inventory',{kind});
 const fox=s.race==='妖狐族'&&s.raceStage?s.raceStage*3:null;
 if(fox&&inventory.tails!==fox)warn('fox-tail-count',{expected:fox});
 for(const [motion,frames] of Object.entries(e.poses)){
  const notes=review.poses?.[motion];
  if(!Array.isArray(notes)||notes.length!==frames.length)warn('review-frame-count',{motion});
  const appendages=i=>notes?.[i]?.appendages||{};
  const equipment=new Set(frames.flatMap(f=>(f.parts||[]).map(p=>JSON.stringify([p.slot,p.asset]))));
  for(const [i,f] of frames.entries()){
   const n=notes?.[i],add=(code,detail)=>warn(code,{motion,frame:i,detail});
   const parts=f.parts||[];
   for(const k of equipment)if(!parts.some(p=>JSON.stringify([p.slot,p.asset])===k))add('missing-gear-frame',k);
   if(!n){add('missing-review');continue}
   if(n.body!==f.body)add('body-hash-mismatch');
   const app=appendages(i);
   for(const kind of ['wing','tail']){
    const expected=kind==='tail'&&fox?fox:inventory[kind+'s'];
    if(known(expected)&&Object.values(app).filter(x=>x?.kind===kind).length!==expected)add('appendage-count',kind);
   }
   const seen=new Set();
   for(const [key,x] of Object.entries(app)){
    if(!['wing','tail'].includes(x?.kind)||!point(x.root)||!point(x.tip)||!point(f.anchors?.[x.parent])){
     add('missing-appendage-anchor',key);continue;
    }
    const trace=JSON.stringify([x.root,x.tip]);
    if(seen.has(trace))add('duplicate-appendage',key);
    seen.add(trace);
    if(F.distance(x.root,f.anchors[x.parent])>h*.12)add('root-offset-warning',key);
    if(F.distance(x.root,x.tip)<1)add('collapsed-appendage',key);
   }
   const uncovered=new Set(parts);
   if(!Array.isArray(n.layers)||!n.layers.length)add('missing-stack');
   else for(const layer of n.layers){
    const gear=layer?.gear;
    if(!gear||typeof gear!=='object'||Array.isArray(gear)||Object.entries(gear).some(([slot,v])=>!parts.some(p=>p.slot===slot&&p.asset===v))){
     add('invalid-gear');continue;
    }
    if(!same(F.renderLayers(f,gear,s,g).map(x=>x.hash),layer.expectedStack))add('stack-mismatch');
    for(const p of parts)if(gear[p.slot]===p.asset)uncovered.delete(p);
   }
   for(const p of uncovered)add('unreviewed-gear',p.slot);
   for(const field of ['visualReview','occlusion','lighting','clothing'])if(n[field]!=='pass')add('visual-review-pending',field);
  }
  if(frames.length<2)continue;
  for(let i=0;i<frames.length;i++){
   const j=(i+1)%frames.length;
   if(!j&&!F.loops.includes(motion))continue;
   const a=frames[i].anchors,b=frames[j].anchors;
   const mark=(code,joint)=>warn(code,{motion,from:i,to:j,loop:j===0,joint});
   const limit=h*Math.min(.45,.12+frames[i].ms/1000);
   for(const k of new Set([...Object.keys(a),...Object.keys(b)])){
    if(!point(a[k])||!point(b[k]))mark('intermittent-joint',k);
    else if(F.distance(a[k],b[k])>limit)mark('joint-jump',k);
   }
   if(!slime)for(const [x,y] of F.links){
    const l=F.distance(a[x],a[y]),r=F.distance(b[x],b[y]);
    if(Math.abs(l-r)/Math.max(l,r,1)>.35)mark('segment-change',x+':'+y);
   }
   const left=appendages(i),right=appendages(j);
   for(const key of new Set([...Object.keys(left),...Object.keys(right)])){
    const x=left[key],y=right[key];
    if(!x||!y||x.kind!==y.kind||x.parent!==y.parent){mark('appendage-discontinuity',key);continue}
    for(const k of ['root','tip'])if(point(x[k])&&point(y[k])&&F.distance(x[k],y[k])>(k==='root'?h*.25:limit))mark(k+'-jump-warning',key);
   }
  }
 }
 return issues;
}
module.exports={inspect,stamp,pin,id,template};
if(require.main===module){
 const root=path.resolve(process.argv[2]||'assets-source/fullbody/review');
 const rows=JSON.parse(fs.readFileSync(path.join(root,'catalog.json'),'utf8')).map(e=>{
  const file=id(e)+'.json',p=path.join(root,'notes',file);
  const notes=fs.existsSync(p)?JSON.parse(fs.readFileSync(p,'utf8')):{};
  const issues=inspect(e,notes);
  return {selector:e.selector,file,issues,missing:F.sequence.filter(x=>!Object.hasOwn(e.poses,x)),template:template(e)};
 });
 console.log(JSON.stringify({renderer,count:rows.length,rows},null,2));
 if(rows.some(r=>r.issues.length))process.exitCode=1;
}
