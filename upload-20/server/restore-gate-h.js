'use strict';
const {inspect,hash}=require('./recovery-h');
const canonical=v=>Array.isArray(v)?v.map(canonical):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])])):v;
const digest=s=>hash(canonical(s));
// Offline comparison with an independently retained, authenticated final checkpoint.
// A missing checkpoint or a divergent snapshot cannot be reopened automatically.
function stage(snapshot,checkpoint,control,authenticate){
 // Verify an isolated copy. No asynchronous or mutable verifier result can
 // replace the snapshot after the digest comparison.
 snapshot=structuredClone(snapshot);
 checkpoint=structuredClone(checkpoint);
 control=structuredClone(control);
 if(control.mode!=='blocked'||!checkpoint||!Number.isSafeInteger(control.generation)||
    control.generation<=snapshot.hGeneration||!Number.isSafeInteger(snapshot.hGeneration)||
    checkpoint.generation!==snapshot.hGeneration||checkpoint.root!==digest(snapshot)||
    typeof authenticate!=='function'||authenticate(structuredClone(checkpoint))!==true||inspect(snapshot).length)
   throw Error('hold');
 const restored=structuredClone(snapshot);
 restored.sessions=[];restored.hGeneration=control.generation;
 return restored;
}
module.exports={stage,digest};
