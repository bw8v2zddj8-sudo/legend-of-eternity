// Preserve the legacy object API while storing independent top-level sections.
const encode=v=>JSON.stringify(v);
function split(db){return Object.entries(db).map(([key,value])=>[key,encode(value)]);}
function join(rows){return Object.fromEntries(rows.map(r=>[r.key,r.value]));}
function changes(before,after){const next=new Map(split(after));return {remove:[...before.keys()].filter(k=>!next.has(k)),put:[...next].filter(([k,v])=>before.get(k)!==v)};}
module.exports={split,join,changes};
