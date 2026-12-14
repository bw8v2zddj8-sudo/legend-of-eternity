'use strict';
// Offline only. Never persist a proposal or accept an approval over HTTP.
const {problem,mismatch,normalizeReviewed}=require('./save-version');
const {base}=require('./aptitude');
const backup=require('./backup');
const hash=x=>require('node:crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex');
function inspect(db){
 const findings=[],items=new Set(),ids=new Set();
 const check=(ok,name)=>{if(!ok)findings.push(name)};
 const amount=x=>Number.isSafeInteger(x)&&x>=0;
 function item(i){check(i?.id&&!items.has(i.id),'item-id');items.add(i?.id)}
 try{
  backup.validate(db);
  for(const u of db.users){
   ids.add(u.id);
   const c=u.character;if(c==null)continue;
   check(!mismatch(u),'identity');check(!problem(c),problem(c));
   for(const k of Object.keys(base)){
    check(amount(c[k])&&c[k]>0,'stat-'+k);
    const g=c.aptitude?.growth?.[k],b=c.aptitude?.birth?.[k];
    check(Number.isFinite(g)&&g>0&&amount(b)&&b>0,'aptitude-'+k);
   }
   for(const k of ['gold','points','level','exp','hp','mp','maxHp','maxMp','potions'])check(amount(c[k]),k);
   for(const k of ['wins','materials','story','region'])check(amount(c.world?.[k]),k);
   check(c.hp<=c.maxHp&&c.mp<=c.maxMp,'hp-mp');
   const gear=c.equipment.items;gear.forEach(item);
   for(const [slot,id] of Object.entries(c.equipment.worn))if(id!=null)check(gear.some(i=>i.id===id&&i.slot===slot),'equipment');
   check(amount(u.battleRevision??0)&&(!u.activeBattle||u.activeBattle.turn>=1&&u.activeBattle.battleId),'revision');
  }
  for(const key of ['party','guild','kingdom']){
   const members=new Set();
   for(const group of db.online?.groups||[]){
    check(['party','guild','kingdom'].includes(group.kind),'group-kind');
    if(group.kind!==key)continue;
    check(group.members.includes(group.leader)&&group.members.length<=(key==='party'?4:30),'group-leader-or-capacity');
    for(const id of group.members){check(ids.has(id)&&!members.has(id),'group-member');members.add(id)}
   }
  }
  const sales=new Set();
  for(const o of db.online?.offers??[]){
   check(ids.has(o.seller)&&o.id&&!sales.has(o.id)&&amount(o.price)&&o.price>0,'offer');sales.add(o.id);item(o.item);
  }
  for(const [key,r] of Object.entries(db.battleReceipts??{})){
   const [id,,rev]=JSON.parse(r.input);
   check(key.startsWith('op-')&&ids.has(id)&&amount(rev)&&r.result.operation.revision===rev+1&&db.users.find(u=>u.id===id).battleRevision>=rev+1,'receipt');
  }
 }catch{findings.push('invalid-structure')}
 return findings;
}
function proposal(db,id,evidence,verify){
 if(!evidence||typeof verify!=='function'||verify(evidence,hash(db),id)!==true)throw Error('external evidence required');
 const copy=structuredClone(db),i=copy.users.findIndex(u=>u.id===id),user=copy.users[i];
 if(user?.character?.worldVersion!=='20')throw Error('hold');
 copy.users[i]=normalizeReviewed(user,{...evidence,id,sha256:hash(user)});
 if(inspect(copy).length)throw Error('manual review');
 return {source:hash(db),candidate:hash(copy),diff:['users',i,'character','worldVersion','20',20],reviewer:evidence.reviewer};
}
async function restore(file,id,evidence,verify,approve){
 const original=await backup.load(file),plan=proposal(original,id,evidence,verify);
 const approval=await approve(structuredClone(plan));
 if(!approval?.operator||approval.operator===plan.reviewer||approval.digest!==hash(plan))throw Error('approval required');
 const snapshot=await backup.load(file);
 if(hash(snapshot)!==plan.source)throw Error('changed');
 snapshot.users[plan.diff[1]].character.worldVersion=20;
 if(hash(snapshot)!==plan.candidate)throw Error('diff');
 return backup.restoreEmpty({users:[],sessions:[],nextId:1},snapshot);
}
module.exports={inspect,proposal,restore,hash};
