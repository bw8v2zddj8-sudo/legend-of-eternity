'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const F=require('../public/js/fullbody'),G=require('./game');
const hash=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const M=require("./motion-review");
function open(root,review=false,reference=false){
 const read=p=>!fs.existsSync(root)?[]:JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
 const releases=new Set(read('releases.json')),entries=new Map(),files=new Map();
 let heads;
 for(const group of review?['approved','review']:['approved']){
  const local=new Set();
  for(const entry of read(group+'/catalog.json')){
   const id=F.key(entry.selector);
   if(local.has(id)||!G.RACES.includes(entry.selector.race)||!G.CLASSES.includes(entry.selector.job))throw Error('invalid figure identity');
   local.add(id);
   const note=group+'/notes/'+M.id(entry)+'.json';
   const record=fs.existsSync(path.join(root,note))?read(note):{};
   const issues=M.inspect(entry,record);
   if(group==='approved'&&(!releases.has(M.pin(entry,record))||issues.length))throw Error('unapproved figure');
   if(group==='review'&&issues.length)console.warn(JSON.stringify({note,issues}));
   const g=entry.guide,p=F.validate(entry);
   if(p.x<-.001||p.y<-.001||p.x+g.width*p.scale>2048.001||p.y+g.height*p.scale>2048.001)throw Error('outside stage');
   if(!Number.isInteger(g.width)||!Number.isInteger(g.height))throw Error('pixel dimensions');
   if(entry.selector.race!=='スライム'){
    heads??=p.heads;
    if(Math.abs(heads-p.heads)>.01)throw Error('inconsistent body proportions');
   }
   for(const frames of Object.values(entry.poses))for(const frame of frames){
    const fixed=[frame.body,...(frame.parts||[]).map(x=>x.image)];
    for(const layer of frame.aspects||[]){
     if(['wing','tail'].includes(layer.feature)&&!F.independentPlacement(layer,frame.anchors,g))throw Error('invalid independent placement');
    }
    const layers=F.renderLayers(frame,{},entry.selector,g);
    if(layers.length!==1+(frame.aspects||[]).length)throw Error('hidden or duplicate aspect');
    for(const item of [...fixed.map(image=>({image})),...(frame.aspects||[])]){
     const key=item.image,independent=['wing','tail'].includes(item.feature);
     if(!/^[0-9a-f]{64}$/.test(key))throw Error('invalid image key');
     const f=path.join(root,group,key+'.png'),bytes=fs.readFileSync(f);
     if(hash(bytes)!==key||bytes.toString('hex',0,8)!=='89504e470d0a1a0a'||bytes.length<33||!bytes.readUInt32BE(16)||!bytes.readUInt32BE(20)||
        (!independent&&(bytes.readUInt32BE(16)!==g.width||bytes.readUInt32BE(20)!==g.height))||bytes[25]!==6)throw Error('invalid RGBA PNG');
     // An isolated review must not replace the approved byte source.
     if(!files.has(key))files.set(key,f);
    }
   }
   // Keep the approved identity authoritative even in mixed review mode.
   if(!entries.has(id))entries.set(id,entry);
  }
 }
 return {catalog:{review,entries:[...entries.values()],reference},serve(req,res,url){
  if(url==='/figure-catalog.js'){
   res.writeHead(200,{'Content-Type':'application/javascript;charset=utf-8','Cache-Control':'no-store'});
   res.end('window.figureCatalog='+JSON.stringify(this.catalog));return true;
  }
  if(!url.startsWith('/figure-data/'))return false;
  const key=url.slice(13),file=files.get(key);
  if(!file){res.writeHead(404);res.end();return true}
  const bytes=fs.readFileSync(file);
  if(hash(bytes)!==key){res.writeHead(409);res.end();return true}
  res.writeHead(200,{'Content-Type':'image/png','Cache-Control':review?'private, no-store':'private, max-age=3600'});res.end(req.method==='HEAD'?undefined:bytes);return true;
 }};
}
module.exports={open,hash};
