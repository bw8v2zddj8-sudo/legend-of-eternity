const Slime41=require('./slime41');
const normalArt=require('./normal-art');
const O=require('./online');
const tickets=require('./tickets-h');
const operations=require('./battle-operations');
const Q=require('./quests');
const V=require('./evolution');
const http=require('node:http');const fs=require('node:fs/promises');const path=require('node:path');const crypto=require('node:crypto');
const X=require('./genesis');const {read,update:commit,initialize}=require('./store');const G=require('./game');const W=require('./world');const E=require('./equipment');
const ROOT=path.join(__dirname,'..','public');const PORT=process.env.PORT||3000;const prod=process.env.NODE_ENV==='production';
const reviewArt=!prod&&!process.env.DATABASE_URL&&['isolated','reference'].includes(process.env.LOE_ART_REVIEW);
const figureRoot=path.join(ROOT,'../assets-source/fullbody');
const figures=require('./figure-catalog').open(figureRoot,reviewArt,reviewArt&&process.env.LOE_ART_REVIEW==='reference');
const stagingPlay=process.env.NODE_ENV==='development'&&process.env.LOE_LOCAL_PLAY==='staging';
if(stagingPlay&&process.env.DATABASE_URL)throw Error('Staging play requires isolated JSON storage');
const localPlay=(process.env.NODE_ENV==='test'&&process.env.LOE_LOCAL_PLAY==='isolated')||stagingPlay;
const lab=localPlay?require('./local44/integration'):null;
figures.catalog.localPlay=localPlay;
const MIME={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.mp3':'audio/mpeg'};
const attempts=new Map();
const registrationAttempts=new Map();
function limited(map,key,max,now=Date.now()){for(const [k,v] of map)if(v.reset<=now)map.delete(k);if(map.size>=10000&&!map.has(key))return true;const b=map.get(key)||{count:0,reset:now+600000};if(b.count>=max)return true;b.count++;map.set(key,b);return false;}
const {isOwner}=require('./owner42');
const {guard,mismatch}=require('./save-version');
function profile(user){
 if(!mismatch(user))return G.publicUser(user);
 console.warn('save-hold',user.id,'identity');
 return {id:user.id,username:user.username,character:null,reviewRequired:true};
}
const send=(res,status,data,headers={})=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',...headers});res.end(JSON.stringify(data));};
const fail=(res,e)=>{if(res.destroyed||res.writableEnded)return;if(res.headersSent){res.end();return;}send(res,e.status||500,{error:e.status?e.message:'サーバーエラーが発生しました。'});};
function cookies(req){const entries=[];for(const part of (req.headers.cookie||'').split(';')){const i=part.indexOf('=');if(i<1)continue;try{entries.push([decodeURIComponent(part.slice(0,i).trim()),decodeURIComponent(part.slice(i+1).trim())]);}catch{continue;}}return Object.fromEntries(entries);}
function body(req){return new Promise((resolve,reject)=>{let size=0,parts=[],tooLarge=false;req.on('data',c=>{size+=c.length;if(size>20000){if(!tooLarge){tooLarge=true;parts=[];reject(Object.assign(Error('送信データが大きすぎます。'),{status:413}));}return;}if(!tooLarge)parts.push(c);});req.on('error',reject);req.on('aborted',()=>reject(Object.assign(Error('通信が中断されました。'),{status:400})));req.on('end',()=>{if(tooLarge)return;try{const v=JSON.parse(Buffer.concat(parts).toString('utf8')||'{}');if(!v||typeof v!=='object'||Array.isArray(v))throw Error();resolve(v);}catch{reject(Object.assign(Error('JSON形式が正しくありません。'),{status:400}));}});});}
const hash=(p,s)=>crypto.scryptSync(p,s,64).toString('hex');
function userFor(req,db){const token=cookies(req).sid;if(!token)return null;const generation=tickets.control().generation;const sess=db.sessions.find(s=>s.generation===generation&&s.token===token&&s.expires>Date.now());return sess?db.users.find(u=>u.id===sess.userId):null;}
async function api(req,res,url){
 const method=req.method;
 if(method==='GET'&&url.pathname==='/api/ready'){
   res.setHeader('Cache-Control','no-store');
   try{
     const cfg=tickets.control(), snapshot=await read();
     if((snapshot.hGeneration??cfg.generation)!==cfg.generation||
        tickets.control().generation!==cfg.generation||
        !Array.isArray(snapshot.users)||!Array.isArray(snapshot.sessions))throw Error();
     return send(res,200,{ready:true,battleContract:'H1'});
   }catch{return send(res,503,{ready:false});}
 }
 // Validate the snapshot under the write lock, including indirect market transfers.
 const update=fn=>commit(async d=>{
   const ctl=tickets.control();
   if((d.hGeneration??ctl.generation)!==ctl.generation)throw Object.assign(Error('復旧確認中です。'),{status:503});
   d.hGeneration=ctl.generation;
   const actor=userFor(req,d);
   const auth=['/api/register','/api/login','/api/logout'].includes(url.pathname);
   if(!auth){
     if(!actor||actor.id!==u?.id)throw Object.assign(Error('再ログインしてください。'),{status:401});
     guard(actor);
   }
   const prior=new Map(d.users.map(x=>[x.id,JSON.stringify(x.character)]));
   const locations=lab?.locations(d);
   const result=await fn(d);
   if(lab)lab.reconcile(d,locations,url.pathname);
   for(const x of d.users){
     const old=prior.get(x.id);
     if(old===JSON.stringify(x.character))continue;
     if(old)guard({...x,character:JSON.parse(old)});
     guard(x);
   }
   if(tickets.control().generation!==ctl.generation)throw Object.assign(Error('復旧確認中です。'),{status:503});
   return result;
 });
 if(method==='GET'&&url.pathname==='/api/version')return send(res,200,{version:'4.4',revision:'R03-RC3-U08',battleContract:'H1',reviewArt,localPlay});
 const db=await read();
 if(method==='POST'&&req.headers.origin){try{if(new URL(req.headers.origin).host!==req.headers.host)return send(res,403,{error:'不正なリクエストです。'});}catch{return send(res,403,{error:'不正なリクエストです。'});}}
 if(method==='POST'&&url.pathname==='/api/register'){if(limited(registrationAttempts,req.socket.remoteAddress||'unknown',10))return send(res,429,{error:'登録試行が多すぎます。'});const b=await body(req);const username=String(b.username||'').trim();const password=String(b.password||'');if(!/^[\p{L}\p{N}_-]{3,16}$/u.test(username))return send(res,400,{error:'ユーザー名は3〜16文字（文字・数字・_・-）です。'});if(password.length<8||password.length>72)return send(res,400,{error:'パスワードは8〜72文字にしてください。'});if(db.users.some(u=>u.username.toLowerCase()===username.toLowerCase()))return send(res,409,{error:'そのユーザー名は既に使われています。'});const salt=crypto.randomBytes(16).toString('hex');const passwordHash=hash(password,salt);const token=crypto.randomBytes(32).toString('hex');const user=await update(d=>{if(d.users.some(x=>x.username.toLowerCase()===username.toLowerCase()))throw Object.assign(new Error('そのユーザー名は既に使われています。'),{status:409});const created={id:d.nextId++,username,passwordHash,salt,character:null,updatedAt:Date.now()};d.users.push(created);d.sessions=d.sessions.filter(s=>s.expires>Date.now());d.sessions.push({generation:tickets.control().generation,token,userId:created.id,expires:Date.now()+30*86400000});return created;});return send(res,201,{user:profile(user)},{'Set-Cookie':`sid=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000${prod?'; Secure':''}`});}
 if(method==='POST'&&url.pathname==='/api/login'){const ip=req.socket.remoteAddress||'unknown';const now=Date.now();let bucket=attempts.get(ip)||{count:0,reset:now+600000};if(now>bucket.reset)bucket={count:0,reset:now+600000};if(bucket.count>=10)return send(res,429,{error:'ログイン試行が多すぎます。10分ほど待ってください。'});const b=await body(req);if(typeof b.password!=='string'||b.password.length>72)return send(res,400,{error:'パスワード形式が不正です。'});let u=db.users.find(x=>x.username.toLowerCase()===String(b.username||'').trim().toLowerCase());if(!u||hash(String(b.password||''),u.salt)!==u.passwordHash){bucket.count++;attempts.set(ip,bucket);return send(res,401,{error:'ユーザー名またはパスワードが違います。'});}attempts.delete(ip);const token=crypto.randomBytes(32).toString('hex');u=await update(d=>{d.sessions=d.sessions.filter(s=>s.expires>Date.now());d.sessions.push({generation:tickets.control().generation,token,userId:u.id,expires:Date.now()+30*86400000});return d.users.find(x=>x.id===u.id);});return send(res,200,{user:profile(u)},{'Set-Cookie':`sid=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000${prod?'; Secure':''}`});}
 let u=userFor(req,db);
 const owner=isOwner(u);
 if(mismatch(u)&&!['/api/logout','/api/me'].includes(url.pathname))guard(u);
 if(u&&method==='POST'&&url.pathname!=='/api/logout')guard(u);
 if(method==='GET'&&url.pathname==='/api/genesis')return send(res,200,X.page(db,url.searchParams.get('offset'),url.searchParams.get('limit'),url.searchParams.get('q')));
 if(method==='GET'&&url.pathname==='/api/ranking')return send(res,200,require('./ranking44').ranking(db.users,url.searchParams.get('kind'),u?.id));
 if(method==='GET'&&url.pathname==='/api/me')return send(res,200,{user:u?profile(u):null});
 if(method==='POST'&&url.pathname==='/api/logout'){const token=cookies(req).sid;await update(d=>{d.sessions=d.sessions.filter(s=>s.token!==token);});return send(res,200,{ok:true},{'Set-Cookie':'sid=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0'});}
 if(!u)return send(res,401,{error:'ログインしてください。'});
 if(lab&&url.pathname.startsWith('/api/local44/')){
  if(!u.character||owner)return send(res,403,{error:'一般の試験キャラクターで確認してください。'});
  guard(u);
  const route=url.pathname.slice('/api/local44/'.length);
  if(method==='GET'&&route==='equipment')return send(res,200,lab.inventory(db,u));
  if(method==='GET'&&route==='arena')return send(res,200,lab.arena(db,u));
  if(method==='POST'&&route==='preview')return send(res,200,lab.processGear(db,u,await body(req),false));
  if(method==='POST'&&route==='commit'){
   const q=await body(req);
   const reply=await update(d=>lab.execute(d,d.users.find(x=>x.id===u.id),q));
   return send(res,200,reply);
  }
  return send(res,404,{error:'未対応の操作です。'});
 }
 if(url.pathname==='/api/summon42'&&['GET','POST'].includes(method)){const S=require('./summon42');if(!u.character)return send(res,400,{error:'キャラクターがありません。'});if(method==='GET')return send(res,200,S.view(u.character));const b=await body(req);return send(res,200,await update(d=>{const x=d.users.find(x=>x.id===u.id);if(!x?.character)throw Object.assign(new Error('キャラクターがありません。'),{status:400});return b?.action?S.manage(x.character,b.action,b.id):S.redeem(x.character,b?.type,b?.id);}));}
 if(url.pathname==='/api/daily'&&['GET','POST'].includes(method)){const D=require('./daily');if(!u.character)return send(res,400,{error:'キャラクターがありません。'});if(method==='GET')return send(res,200,D.view(u.character));return send(res,200,await update(d=>{const x=d.users.find(x=>x.id===u.id);if(!x?.character)throw Object.assign(new Error('キャラクターがありません。'),{status:400});return D.claim(x.character);}));}
 if(method==='GET'&&url.pathname==='/api/online')return send(res,200,O.view(db,u.id));
 if(method==='POST'&&url.pathname==='/api/online'){const b=await body(req);return send(res,200,await update(d=>O.act(d,u.id,b)));}
 if(method==='POST'&&url.pathname==='/api/character'){if(u.character)return send(res,409,{error:'キャラクターは既に作成されています。'});const input=await body(req);const c=W.create(input,u);await update(d=>{const x=d.users.find(x=>x.id===u.id);if(x.character)throw Object.assign(new Error("キャラクターは既に作成されています。"),{status:409});x.character=c;x.updatedAt=Date.now();});return send(res,201,{character:c});}
 if(method==='POST'&&url.pathname==='/api/appearance'){
 const b=await body(req);
 if(!u.character||owner)return send(res,400,{error:'外見を変更できません。'});
 if(!b||typeof b!=='object'||Array.isArray(b))return send(res,400,{error:'外見の形式が正しくありません。'});
 const c=await update(d=>{
   const x=d.users.find(x=>x.id===u.id);
   const character=x.character;
   const slime=character.race==='スライム';
   const keys=slime?['shape','bodyColor','core']:['hair','style','eye'];
   const valid=slime?Slime41.normalizeSlime41(b):G.appearance(b);
   const patch={};
   for(const key of keys){
     if(!Object.hasOwn(b,key))continue;
     if(valid[key]!==b[key])throw Object.assign(new Error('外見の選択が正しくありません。'),{status:400});
     patch[key]=valid[key];
   }
   // Keep hidden legacy fields and never merge unvalidated client properties.
   character.appearance={...character.appearance,...patch};
   return character;
 });
 return send(res,200,{character:c});
 }
 if(method==='GET'&&['/api/portrait/0','/api/portrait/1','/api/portrait/2'].includes(url.pathname)){
   if(!owner||!u.character)return send(res,403,{error:'利用できません。'});
   const file=['base.webp','awake.webp','true.webp'][url.pathname.slice(-1)];
   const bytes=await fs.readFile(path.join(__dirname,'models','forms',file));
   res.writeHead(200,{'Content-Type':'image/webp','Cache-Control':'private, no-store','Vary':'Cookie'});
   return res.end(bytes);
 }
 if(method==='POST'&&url.pathname==='/api/awakening'){
   const input=await body(req);
   const character=await update(d=>{
     const x=d.users.find(x=>x.id===u.id);
     if(!x||isOwner(x))throw Object.assign(new Error('利用できません。'),{status:403});
     return require('./awakening').apply(x.character,input);
   });
   return send(res,200,{character});
 }
 if(method==='POST'&&url.pathname==='/api/form'){
 const b=await body(req);
 if(!owner||!u.character||![0,1,2].includes(b.form))return send(res,403,{error:'変更できません。'});
 const c=await update(d=>{const x=d.users.find(x=>x.id===u.id);x.character=W.form(x.character,b.form);return x.character;});
 return send(res,200,{character:c});
 }
 if(method==='GET'&&url.pathname==='/api/abilities')return send(res,200,{catalog:V.catalog,generated:u.character?V.generatedOptions(u.character):[],fusion:u.character?V.fusionOptions(u.character):null,recipes:V.recipes,research:u.character?V.researchOptions(u.character):[],companion:u.character?V.companionOptions(u.character):null,options:u.character?V.options(u.character):[],owned:u.character?.evolution?.abilities||{}});
 if(method==='GET'&&url.pathname==='/api/history')return send(res,200,{history:db.history||[]});
 if(method==='POST'&&url.pathname==='/api/evolution'){const b=await body(req);const c=await update(d=>{const x=d.users.find(x=>x.id===u.id);if(!x.character)throw Object.assign(new Error('キャラクターがありません'),{status:400});return V.action(x.character,b,d);});return send(res,200,{character:c});}
 if(url.pathname==='/api/maze44'&&['GET','POST'].includes(method)){
  if(!u.character)return send(res,400,{error:'キャラクターがありません。'});
  const M=require('./maze44');
  if(method==='GET')return send(res,200,M.explore(u.character,u.id));
  const b=await body(req);
  return send(res,200,await update(d=>{
   const x=d.users.find(x=>x.id===u.id),c=x.character;
   // Previous clients omit the pair. Compare both inside the writer lock when supplied.
   if(b?.fromRoom!==undefined||b?.fromFloor!==undefined){
    const current=M.explore(c,x.id);
    if(b.fromRoom!==current.current||b.fromFloor!==current.floor)
     throw Object.assign(Error('現在地が変わりました。マップを再取得してください。'),{status:409});
   }
   if(b?.advance===true)return M.advance(c,x.id);
   if(typeof b?.event==='string')return M.event(c,x.id,b.event);
   if(!Number.isInteger(b?.target))throw Object.assign(Error('部屋が不正です。'),{status:400});
   return M.explore(c,x.id,b.target);
  }));
 }
 if(method==='POST'&&url.pathname==='/api/equipment/workshop'){const b=await body(req);const F=require('./equipment-workshop');if(!u.character)return send(res,400,{error:'キャラクターがありません。'});if(b.confirm!==true){const {next,...q}=F.quote(u.character,b.kind,b.id,b.materialId);return send(res,200,q);}return send(res,200,await update(d=>{const x=d.users.find(x=>x.id===u.id);x.character=F.apply(x.character,b.kind,b.id,b.materialId,b.signature);return {character:x.character};}));}
 if(method==='POST'&&url.pathname==='/api/equipment/preview'){if(!u.character)return send(res,400,{error:'キャラクターがありません。'});const b=await body(req);return send(res,200,require('./equipment-preview').inspect(u.character,b.kind,b.id,b.materialId));}
 if(method==='GET'&&url.pathname==='/api/state')return send(res,200,{character:u.character,username:u.username,appearancePrivilege:owner,operation:operations.state(u)});
 if(method==='POST'&&url.pathname==='/api/equipment'){const b=await body(req);const c=await update(d=>{const x=d.users.find(x=>x.id===u.id);if(!x.character)throw Object.assign(new Error('キャラクターがありません'),{status:400});return E.action(x.character,b.action,b.id);});return send(res,200,{character:c});}
 if(method==='POST'&&url.pathname==='/api/world'){const b=await body(req);const c=await update(d=>{const x=d.users.find(x=>x.id===u.id);if(!x.character)throw Object.assign(new Error('キャラクターがありません'),{status:400});return W.action(x.character,b.action);});return send(res,200,{character:c});}
 if(method==='GET'&&url.pathname==='/api/quests'&&u.character)return send(res,200,{quests:Q.list(db,u.character,url.searchParams.get('offset')),total:Object.keys(db.genesis?.species||{}).length});
 if(method==='POST'&&url.pathname==='/api/quests'){const b=await body(req);const c=await update(d=>{const x=d.users.find(x=>x.id===u.id);if(!x.character)throw Object.assign(new Error('キャラクターがありません'),{status:400});return b.kind==='explore'?Q.explore(d,x.character,b.id,b.choice,b.depth):Q.claim(d,x.character,b.id,b.kind);});return send(res,200,{character:c});}
 if(method==='POST'&&url.pathname==='/api/battle/ticket'){
   const b=await body(req);
   return send(res,200,await update(d=>tickets.issue(d,d.users.find(x=>x.id===u.id),b)));
 }
 if(method==='POST'&&['/api/battle/start','/api/battle'].includes(url.pathname)){
   const b=await body(req);
   const result=await update(d=>tickets.run(d,d.users.find(x=>x.id===u.id),b,url.pathname==='/api/battle/start'));
   return send(res,200,result);
 }
 if(method==='POST'&&url.pathname==='/api/upgrade'){const b=await body(req);const stat=Object.hasOwn(W.stats,b.stat)?b.stat:null;if(!stat)return send(res,400,{error:'能力値が不正です。'});if(!u.character||u.character.points<1)return send(res,400,{error:'能力ポイントがありません。'});await update(d=>{const x=d.users.find(x=>x.id===u.id);if(x.character.points<1)throw Object.assign(new Error("能力ポイントがありません"),{status:400});x.character[stat]+=x.character.talent.name==='万象創世'?Math.round(100*x.character.aptitude.growth[stat]):100;x.character.points--;x.updatedAt=Date.now();});const fresh=(await read()).users.find(x=>x.id===u.id);return send(res,200,{character:fresh.character});}
 if(method==='POST'&&url.pathname==='/api/dungeon/advance')return send(res,400,{error:'迷宮の出口から進んでください。'});
 return send(res,404,{error:'APIが見つかりません。'});
}
const server=http.createServer(async(req,res)=>{try{const url=new URL(req.url,'http://localhost');if(/^\/genesis\/[a-z0-9-]{1,64}\/(monster|material|potion|main|off|head|body|hands|waist|legs|feet|cloak|neck|ring1|ring2|ear|relic)\.svg$/.test(url.pathname)){const [, ,id,kind]=url.pathname.split('/');res.writeHead(200,{'Content-Type':'image/svg+xml','Cache-Control':'public, max-age=86400'});return res.end(X.svg(id,kind.slice(0,-4)));}if(url.pathname.startsWith('/api/'))return await api(req,res,url);if(req.method!=='GET'&&req.method!=='HEAD')return send(res,405,{error:'Method Not Allowed'});let p;try{p=decodeURIComponent(url.pathname);}catch{return send(res,400,{error:"不正なURLです。"});}if(figures.serve(req,res,p))return;if(p==='/')p='/index.html';const file=path.resolve(ROOT,'.'+p);if(!file.startsWith(ROOT+path.sep)&&file!==path.join(ROOT,'index.html'))return send(res,403,{error:'Forbidden'});const art=path.relative(path.join(ROOT,'art'),file).split(path.sep)[0];
const relative=path.relative(ROOT,file).split(path.sep).join('/');if(!normalArt.permits(art,relative,figures.catalog.reference))return send(res,404,{error:'Not Found'});let data;try{data=await fs.readFile(file);}catch{return send(res,404,{error:'Not Found'});}if(!normalArt.verified(relative,data))return send(res,409,{error:'Art integrity mismatch'});res.writeHead(200,{'Content-Type':MIME[path.extname(file)]||'application/octet-stream','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','Content-Security-Policy':"default-src 'self'; script-src 'self' https://esm.sh; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' https://esm.sh; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'",'Cache-Control':'no-store'});res.end(req.method==='HEAD'?undefined:data);}catch(e){fail(res,e);}});
if(prod){try{tickets.control()}catch{console.error('External session control is missing or invalid');process.exit(1)}}
initialize().then(()=>server.listen(PORT,(reviewArt||localPlay)?'127.0.0.1':'0.0.0.0',()=>console.log(`神創の覇道 Web server listening on ${PORT}`))).catch(()=>{console.error('Storage unavailable');process.exit(1)});
