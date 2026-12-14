const test=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const F=require('../public/js/fullbody'),A=require('../public/js/aspects'),G=require('../server/game');
const {open,hash}=require('../server/figure-catalog'),O=require('../server/online'),P=require('../server/review-plans');
const c={job:'剣士',race:'人間',appearance:G.appearance()};
const selector=x=>F.selector(x,A.describe(x));
const guide={width:512,height:512,center:256,crown:96,chin:140,ground:448};
const entry=()=>({selector:selector(c),guide,poses:{idle:[{body:'body',ms:120}]}});
test('15 races × 22 jobs, independent paths and cosmetics',()=>{
 const keys=new Set();
 for(const race of G.RACES)for(const job of G.CLASSES){
  const who={race,job};
  a.deepEqual(selector(who),selector({...who,appearance:G.appearance()}));
  for(const [active,raceStage,jobStage] of [[0,0,0],[1,0,0],[0,1,0],[0,0,1],[4,3,3]]){
   const s=selector({...who,awakening:{active,unlocked:4},evolution:{raceStage,jobStage}});
   F.validate({...entry(),selector:s});keys.add(F.key(s));
  }
 }
 a.equal(keys.size,1650);
 for(const extra of [{appearance:{hair:'銀'}},{cosmetics42:{worn:{wing:'w'}}}])a.notEqual(F.key(selector(c)),F.key(selector({...c,...extra})));
});
test('body geometry invariant under side padding, 14 sockets and occlusion',()=>{
 a.equal(F.placement(guide).scale,F.placement({...guide,width:1024}).scale);
 a.deepEqual(F.geometry(guide),['0%','0%','100%','100%']);
 a.deepEqual(Object.keys(F.slots),require('../public/js/equipment44').slots);
 const e=entry(),f=e.poses.idle[0];
 f.anchors={neck:[32,22]};f.parts=['front','behind'].map(plane=>({slot:'cloak',asset:'A',image:plane,plane,pivot:[32,22]}));
 F.validate(e);a.deepEqual(F.compose(f,{cloak:'A'}),['behind','body','front']);a.deepEqual(F.compose(f,{}),['body']);
 f.parts[0].pivot[0]++;a.throws(()=>F.validate(e),/mismatch/);
});
test('authored motion requires joints and changing frames',()=>{
 const e=entry();e.poses.walk=[{body:'a',ms:100},{body:'a',ms:90}];
 a.throws(()=>F.validate(e),/skeleton/);
 for(const frame of e.poses.walk)frame.anchors=Object.fromEntries(F.joints.map((j,i)=>[j,[1+i*5,2]]));
 a.throws(()=>F.validate(e),/static/);e.poses.walk[1].body='b';a.throws(()=>F.validate(e),/too-few-frames/);
 e.poses.walk.push(...['c','d'].map(body=>({...e.poses.walk[0],body})));F.validate(e);
});
test('review bytes never published by default, release pin and byte integrity',t=>{
 const dir=fs.mkdtempSync('/tmp/catalog-');t.after(()=>fs.rmSync(dir,{recursive:true}));
 const put=(p,v)=>fs.writeFileSync(path.join(dir,p),JSON.stringify(v));
 for(const k of ['approved','review']){fs.mkdirSync(path.join(dir,k));put(k+'/catalog.json',[])}
 const bytes=fs.readFileSync('assets-source/phase2/layers/crest-dwarf.png'),id=hash(bytes),e=entry();
 e.poses.idle[0].body=id;put('releases.json',[]);put('review/catalog.json',[e]);
 fs.writeFileSync(path.join(dir,'review',id+'.png'),bytes);
 const status=cat=>{let status;cat.serve({method:'GET'},{writeHead:n=>status=n,end(){}},'/figure-data/'+id);return status};
 a.equal(status(open(dir)),404);a.equal(status(open(dir,true)),200);
 put('approved/catalog.json',[e]);a.throws(()=>open(dir),/unapproved/);
 const M=require('../server/motion-review'),r=M.template(e);
 r.inventory={wings:0,tails:0};
 Object.assign(r.poses.idle[0],{occlusion:'pass',lighting:'pass',clothing:'pass',visualReview:'pass'});
 fs.mkdirSync(path.join(dir,'approved/notes'));put('approved/notes/'+M.id(e)+'.json',r);
 a.throws(()=>open(dir),/unapproved/);
 put('releases.json',[M.pin(e,r)]);const file=path.join(dir,'approved',id+'.png');
 fs.writeFileSync(file,bytes);const cat=open(dir);a.equal(status(cat),200);fs.writeFileSync(file,'changed');a.equal(status(cat),409);
});
function fixture(){
 const u={id:1,username:'sample'};u.character=require('../server/world').create({...c,name:'sample'},u);
 return {users:[u],nextId:2,sessions:[],hGeneration:1};
}
test('shared boss repeat guard and trade respects existing capacity',()=>{
 const db=fixture(),x=db.users[0].character;
 const r=O.act(db,1,{action:'boss'});a.ok(r.online.boss.retryMs>0);a.throws(()=>O.act(db,1,{action:'boss'}));
 x.equipment.items.length=300;db.online.offers.push({seller:1,id:'offer',item:{id:'sample'}});
 const cancel=()=>O.act(db,1,{action:'cancel',id:'offer'});a.throws(cancel);
 x.evolution.abilities['a2-10']={enabled:true};cancel();a.equal(x.equipment.items.length,301);a.throws(cancel);
});
test('offline recovery holds invalid memberships, expires sessions and isolates verifier',()=>{
 const gate=require('../server/restore-gate-h'),db=fixture(),control={mode:'blocked',generation:2};
 db.sessions.push({userId:1});
 const stage=fn=>gate.stage(db,{root:gate.digest(db),generation:1},control,fn);
 a.throws(()=>stage(()=>false));const out=stage(()=>{db.users=[];return true});
 a.equal(out.users.length,1);a.deepEqual(out.sessions,[]);
 out.online={groups:[{kind:'guild',members:[1,1],leader:1}]};
 a.ok(require('../server/recovery-h').inspect(out).includes('group-member'));
});
test('offline equipment and PvP comparisons never modify characters',()=>{
 const x=fixture().users[0].character,y=structuredClone(x);x.equipment.worn={};
 const items=x.equipment.items,ids=items.map(i=>i.id),before=structuredClone(x);
 for(const kind of ['upgrade','evolve','fuse']){
  const recipe={kind,inputs:items,output:items[0],materials:0};
  a.throws(()=>P.plan(x,[ids[0],ids[0]],recipe));
  P.plan(x,ids,recipe).output.name='changed';
 }
 a.throws(()=>P.plan(x,ids));a.deepEqual(P.compare(x,y)[0],P.compare(x,y)[1]);a.deepEqual(x,before);
});
