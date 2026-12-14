const test=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const F=require('../public/js/fullbody'),A=require('../public/js/aspects'),M=require('../server/motion-review'),{open,hash}=require('../server/figure-catalog');
test('mixed review cannot replace approved identity or approved image source',t=>{
 const dir=fs.mkdtempSync('/tmp/r03-priority-');t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 const bytes=fs.readFileSync('assets-source/phase2/layers/crest-dwarf.png'),id=hash(bytes);
 const c={race:'人間',job:'剣士'},e={selector:F.selector(c,A.describe(c)),guide:{width:512,height:512,center:256,crown:96,chin:140,ground:448},poses:{idle:[{body:id,ms:120}]}};
 const r=M.template(e);r.inventory={wings:0,tails:0};Object.assign(r.poses.idle[0],{occlusion:'pass',lighting:'pass',clothing:'pass',visualReview:'pass'});
 const draft=structuredClone(e);draft.poses.idle[0].ms=240;
 for(const [group,entry] of [['approved',e],['review',draft]]){fs.mkdirSync(path.join(dir,group,'notes'),{recursive:true});fs.writeFileSync(path.join(dir,group,'catalog.json'),JSON.stringify([entry]));fs.writeFileSync(path.join(dir,group,id+'.png'),bytes);const note=group==='approved'?r:M.template(draft);fs.writeFileSync(path.join(dir,group,'notes',M.id(entry)+'.json'),JSON.stringify(note));}
 fs.writeFileSync(path.join(dir,'releases.json'),JSON.stringify([M.pin(e,r)]));
 const cat=open(dir,true);a.equal(cat.catalog.entries.length,1);a.equal(cat.catalog.entries[0].poses.idle[0].ms,120);
 fs.writeFileSync(path.join(dir,'review',id+'.png'),'changed');let status;cat.serve({method:'GET'},{writeHead:n=>status=n,end(){}},'/figure-data/'+id);a.equal(status,200);
});
