'use strict';
// Isolated H prototype. External control must live outside every DB snapshot.
const fs=require('node:fs'),crypto=require('node:crypto'),ops=require('./battle-operations');
const limits={ttl:86400000,count:1000,bytes:32*1024*1024,perMinute:120};
function fail(status=409){throw Object.assign(Error(status===426?'画面を更新してください。':'操作を確定できません。状態を再確認してください。'),{status})}
function control(){
 let cfg;

 function reject(reason){
  console.error('[H_CONTROL]', reason);
  fail(503);
 }

 if(!process.env.H_CONTROL){
  reject('Environment variable is missing');
 }

 let raw;
 try{
  raw=fs.readFileSync(process.env.H_CONTROL,'utf8');
 }catch(e){
  reject('File read failed: '+(e.code||'UNKNOWN'));
 }

 try{
  cfg=JSON.parse(raw.replace(/^\uFEFF/,''));
 }catch{
  reject('Invalid JSON');
 }

 if(cfg?.mode!=='isolated-open')
  reject('Invalid mode');

 if(!Number.isSafeInteger(cfg.generation)||cfg.generation<1)
  reject('Invalid generation');

 if(cfg.reconciled!==true)
  reject('Reconciliation required');

 if(!cfg.keys||typeof cfg.current!=='string')
  reject('Invalid key configuration');

 if(!Object.hasOwn(cfg.keys,cfg.current))
  reject('Current key not found');

 if(!/^[a-f0-9]{64}$/.test(cfg.keys[cfg.current]))
  reject('Invalid signing key format');

 return cfg;
}

function canon(v){
 if(Array.isArray(v))return v.map(canon);
 if(v&&typeof v==='object')return Object.fromEntries(Object.keys(v).sort().map(k=>[k,canon(v[k])]));
 return v;
}
function sign(cfg,meta,uid,start,command){
 const k=cfg.keys[meta.kid];
 if(!Object.hasOwn(cfg.keys,meta.kid)||typeof k!=='string'||!/^([a-f0-9]{2}){32}$/.test(k))fail();
 return crypto.createHmac('sha256',Buffer.from(k,'hex')).update(JSON.stringify(canon(['H1',meta,uid,start,command]))).digest('hex');
}
function clock(db,cfg,now,write=true){
 if((db.hGeneration??cfg.generation)!==cfg.generation||!Number.isSafeInteger(now)||now<(db.hClock??0))fail(503);
 if(write){db.hGeneration=cfg.generation;db.hClock=now;}
}
function issue(db,user,request,cfg=control(),now=Date.now()){
 const {command,start}=request??{};
 if(typeof start!=='boolean'||!command||typeof command!=='object'||Array.isArray(command)||command.operationId!==undefined||!command.target)fail(400);
 clock(db,cfg,now);
 if(command.revision!==ops.state(user).revision)fail();
 let rate=user.hRate;
 if(!rate||now-rate.since>=60000)rate=user.hRate={since:now,n:0};
 if(rate.n>=limits.perMinute)fail(429);
 rate.n++;
 const meta={kid:cfg.current,generation:cfg.generation,issued:now,expires:now+limits.ttl};
 const signed={...command,operationId:crypto.randomUUID()};
 return {command:signed,meta,mac:sign(cfg,meta,user.id,start,signed)};
}
function run(db,user,ticket,start,cfg=control(),now=Date.now()){
 if(!ticket?.meta||!ticket.command||!ticket.mac)fail(426);
 const {command,meta,mac}=ticket;
 if(typeof mac!=='string'||!/^[0-9a-f]{64}$/.test(mac)||meta.generation!==cfg.generation||
    now<meta.issued||now>=meta.expires||!crypto.timingSafeEqual(Buffer.from(mac),Buffer.from(sign(cfg,meta,user.id,start,command))))fail();
 clock(db,cfg,now,false);
 const receipts=db.battleReceipts??={},key='op-'+command.operationId;
 const existing=receipts[key];
 if(existing){
  if(existing.h?.mac!==mac||existing.h?.uid!==user.id)fail();
  return ops.run(db,user,command,start);
 }
 clock(db,cfg,now);
 let count=0;
 for(const [id,r] of Object.entries(receipts)){
  if(r.h?.format===1&&Number.isSafeInteger(r.h.expires)&&r.h.expires<=now&&r.h.expires===r.h.issued+limits.ttl){delete receipts[id];continue}
  if(r.h?.uid===user.id)count++;
 }
 if(count>=limits.count)fail(429);
 const result=ops.run(db,user,command,start);
 receipts[key].h={...meta,mac,uid:user.id,format:1};
 // Reject inside the same transaction so rewards and history roll back together.
 if(Buffer.byteLength(JSON.stringify(receipts))>limits.bytes)fail(507);
 return result;
}
module.exports={control,issue,run,limits:Object.freeze(limits)};
