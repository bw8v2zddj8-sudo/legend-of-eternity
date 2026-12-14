const test=require('node:test'),a=require('node:assert/strict'),F=require('../public/js/fullbody'),A=require('../public/js/aspects');
const c={race:'人間',job:'剣士',appearance:{hair:'銀'},awakening:{active:2,unlocked:2},evolution:{raceStage:1,jobStage:1}};
const s=F.selector(c,A.describe(c));
const p={kind:'awakening',stage:2,approved:true,identity:F.key(s),plane:'behind',image:'aura'};
const f={body:'original',ms:100,aspects:[p]};
test('body remains and approved overlay is behind',()=>a.deepEqual(F.compose(f,{},s),['aura','original']));
test('unapproved, wrong stage and wrong identity excluded',()=>{for(const change of [{approved:false},{stage:1},{identity:'other'}])a.deepEqual(F.compose({...f,aspects:[{...p,...change}]},{},s),['original']);});
test('hair change cannot reuse identity-specific overlay',()=>a.deepEqual(F.compose(f,{},F.selector({...c,appearance:{hair:'紅'}},A.describe(c))),['original']));
test('legacy compose unchanged',()=>a.deepEqual(F.compose(f,{}),['original']));
test('validation rejects unapproved overlay',()=>a.throws(()=>F.validate({selector:s,guide:{width:512,height:512,center:256,crown:96,chin:140,ground:448},poses:{idle:[{...f,aspects:[{...p,approved:false}]}]}}),/approval/));
test('all fourteen equipment slots compose with independent effects in motion frames',()=>{
 const gear=Object.fromEntries(Object.keys(F.slots).map(k=>[k,k]));
 for(const motion of F.sequence){
  const parts=Object.keys(gear).map((slot,i)=>({slot,asset:slot,image:slot,plane:i%2?'front':'behind'}));
  const front={...p,kind:'job',stage:1,plane:'front',image:'job'};
  const hashes=F.compose({body:motion,parts,aspects:[p,front]},gear,s);
  a.equal(hashes.length,17);a.equal(hashes[0],'aura');a.equal(hashes.at(-1),'job');a.equal(hashes[8],motion);
 }
});
test('validation rejects wrong stage and duplicate effects',()=>{
 const entry=aspects=>({selector:s,guide:{width:512,height:512,center:256,crown:96,chin:140,ground:448},poses:{idle:[{...f,aspects}]}});
 a.throws(()=>F.validate(entry([{...p,stage:1}])),/selector stage/);
 a.throws(()=>F.validate(entry([p,p])),/duplicate aspect/);
});
test('independent wing and tail follow actual frame anchors',()=>{
 const guide={width:1024,height:1024},layer={approved:true,embedded:false,feature:'wing',pivot:[20,30],size:[100,100]};
 const frames=require('../tools/human-review/anchors-candidate.json');
 for(const f of frames){const p=F.independentPlacement(layer,f.anchors,guide);a.equal(p.left+20,f.anchors.neck[0]);a.equal(p.top+30,f.anchors.neck[1]);const q=F.independentPlacement({...layer,feature:'tail'},f.anchors,guide);a.equal(q.left+20,f.anchors.root[0]);}
});
test('unknown anatomy and unapproved layers fail closed',()=>{const l={approved:true,embedded:false,feature:'wing',pivot:[0,0],size:[10,10]},g={width:100,height:100};a.equal(F.independentPlacement(l,{core:[5,5]},g),null);a.equal(F.independentPlacement({...l,approved:false},{neck:[5,5]},g),null);});
test('embedded features and duplicate independent features excluded',()=>{const w={...p,feature:'wing',embedded:false};a.deepEqual(F.compose({...f,aspects:[w],embeddedFeatures:['wing']},{},s),['original']);a.deepEqual(F.compose({...f,aspects:[w,{...w,image:'second'}]},{},s),['aura','original']);});
test('render layers convert attachment coordinates and reset ordinary styles',()=>{
 const wing={...p,feature:'wing',embedded:false,pivot:[10,20],size:[50,40]};
 const layers=F.renderLayers({...f,anchors:{neck:[30,40]},aspects:[wing]}, {},s,{width:100,height:100});
 a.deepEqual(layers,[{hash:'aura',style:{left:'20%',top:'20%',width:'50%',height:'40%'}},{hash:'original',style:{left:'',top:'',width:'',height:''}}]);
});
test('render layers omit independent images without anchors',()=>{
 const wing={...p,feature:'wing',embedded:false,pivot:[10,20],size:[50,40]};
 a.deepEqual(F.renderLayers({...f,aspects:[wing]}, {},s,{width:100,height:100}).map(x=>x.hash),['original']);
});
