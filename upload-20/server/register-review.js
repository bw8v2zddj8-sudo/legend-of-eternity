'use strict';
// Local CLI: immutable hash-addressed assets, atomic review manifest. No release path.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {randomUUID}=require('node:crypto');
const {open,hash}=require('./figure-catalog'),M=require('./motion-review'),F=require('../public/js/fullbody');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
function register(input,root=path.join(__dirname,'../assets-source/fullbody'),{dryRun=false,expected}={}){
 const src=path.resolve(input),dest=path.join(root,'review'),catalog=path.join(dest,'catalog.json');
 const lock=path.join(dest,'.registration-lock'),fd=fs.openSync(lock,'wx');
 let sandbox;
 try{
  sandbox=fs.mkdtempSync(path.join(os.tmpdir(),'loe-registration-'));
  const stage=path.join(sandbox,'review');fs.mkdirSync(stage);
  fs.symlinkSync(path.resolve(root,'approved'),path.join(sandbox,'approved'));
  fs.copyFileSync(path.join(root,'releases.json'),path.join(sandbox,'releases.json'));
  const additions=read(path.join(src,'catalog.json')),current=read(catalog);
  if(!Array.isArray(additions)||!additions.length)throw Error('empty input');
  const fresh=new Set(),staged=new Set();
  for(const entry of additions){
   const key=F.key(entry.selector);
   if(fresh.has(key))throw Error('duplicate input');
   fresh.add(key);
   for(const frames of Object.values(entry.poses))for(const f of frames){
    for(const obj of [f,...(f.parts||[]),...(f.aspects||[])]){
     const field=obj===f?'body':'image',name=obj[field];
     if(typeof name!=='string'||!/^[-_a-zA-Z0-9]+\.png$/.test(name))throw Error('expected flat PNG filename');
     const file=path.join(src,name);
     if(!fs.lstatSync(file).isFile())throw Error('regular file required');
     const bytes=fs.readFileSync(file),id=hash(bytes),target=id+'.png';
     if(!staged.has(target))fs.writeFileSync(path.join(stage,target),bytes,{flag:'wx'});
     staged.add(target);obj[field]=id;
    }
   }
  }
  const merged=current.filter(e=>!fresh.has(F.key(e.selector))).concat(additions);
  for(const file of fs.readdirSync(dest))if(/^[a-f0-9]{64}\.png$/.test(file)&&!staged.has(file))
   fs.symlinkSync(path.join(path.resolve(dest),file),path.join(stage,file));
  fs.writeFileSync(path.join(stage,'catalog.json'),JSON.stringify(merged,null,2));
  open(sandbox,true);
  // Flag shared idle artwork across selectors for human review; never auto-approve.
  const byImage=new Map();
  for(const e of merged){
   const key=F.key(e.selector);
   for(const image of new Set((e.poses.idle||[]).map(f=>f.body))){
    if(!byImage.has(image))byImage.set(image,[]);
    byImage.get(image).push(key);
   }
  }
  const sharedIdle=[...byImage].filter(([,keys])=>keys.length>1&&keys.some(k=>fresh.has(k)))
   .map(([image,keys])=>({image,keys}));
  const plan={
   sharedIdle,renderer:M.stamp(additions[0]).renderer,
   catalog:hash(fs.readFileSync(catalog)),batch:hash(fs.readFileSync(path.join(stage,'catalog.json'))),
   replacements:current.filter(e=>fresh.has(F.key(e.selector))).map(e=>F.key(e.selector)),
   images:staged.size,entries:additions.map(e=>({id:M.id(e),notes:M.template(e)}))
  };
  if(expected!==undefined&&expected!==plan.catalog+'.'+plan.batch)throw Error('catalog or batch changed; repeat preflight');
  const pending=[];
  for(const name of staged){
   const target=path.join(dest,name);
   if(fs.existsSync(target)){
    if(hash(fs.readFileSync(target))+'.png'!==name)throw Error('existing hash mismatch');
   }else pending.push(name);
  }
  if(dryRun)return {...plan,expected:plan.catalog+'.'+plan.batch,newImages:pending.length};
  for(const name of pending)fs.copyFileSync(path.join(stage,name),path.join(dest,name),fs.constants.COPYFILE_EXCL);
  const version=randomUUID(),backup=path.join(dest,'prior-'+version+'.json'),tmp=path.join(dest,version+'.tmp');
  fs.copyFileSync(catalog,backup,fs.constants.COPYFILE_EXCL);
  fs.copyFileSync(path.join(stage,'catalog.json'),tmp,fs.constants.COPYFILE_EXCL);
  fs.renameSync(tmp,catalog);
  return {backup,...plan};
 }finally{
  fs.closeSync(fd);fs.unlinkSync(lock);
  if(sandbox)fs.rmSync(sandbox,{recursive:true,force:true});
 }
}
if(require.main===module){
 const [input,flag,expected,...extra]=process.argv.slice(2);
 if(!input||extra.length||!((flag===undefined)||(flag==='--dry-run'&&!expected)||(flag==='--expected'&&expected)))
  throw Error('INPUT [--dry-run | --expected HASH.HASH]');
 console.log(JSON.stringify(register(input,undefined,{dryRun:flag==='--dry-run',expected}),null,2));
}
module.exports={register};
