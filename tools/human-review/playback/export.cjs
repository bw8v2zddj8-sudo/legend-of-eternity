'use strict';
const rows=require('./manifest.json'),catalog=require('./fitted/catalog.json'),{placements}=require('./fitted.js');
// Candidate-only portable frame data, with exact existing asset references.
function exportPose(pose,slots=Object.keys(catalog)){
 if(!Array.isArray(slots)||slots.some(s=>!Object.hasOwn(catalog,s)))throw new Error('unknown slot');
 const frames=rows.filter(r=>r.pose===pose);if(!frames.length)throw new Error('unknown pose');
 const selected=Object.fromEntries(Object.entries(catalog).filter(([s])=>slots.includes(s)));
 return {pose,approved:false,frames:frames.map(r=>({file:r.file,sha256:r.sha256,canvas:r.canvas,offset:r.offset,size:r.size,layers:placements(r,selected).map(g=>({...g,sha256:catalog[g.slot].sha256}))}))};
}
module.exports={exportPose};
