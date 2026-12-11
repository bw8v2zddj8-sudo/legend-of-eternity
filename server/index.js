const http=require('node:http');const fs=require('node:fs/promises');const path=require('node:path');const crypto=require('node:crypto');
const X=require('./genesis');const {read,update}=require('./store');const G=require('./game');const W=require('./world');const E=require('./equipment');
const ROOT=path.join(__dirname,'..','public');const PORT=process.env.PORT||3000;const prod=process.env.NODE_ENV==='production';
const MIME={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp'};
const attempts=new Map();
const isOwner=u=>!!u&&!!process.env.HOOK_OWNER_USERNAME?.trim()&&u.username.trim().toLowerCase()===process.env.HOOK_OWNER_USERNAME.trim().toLowerCase();
const migrate=u=>{if(isOwner(u)&&u.character&&u.character.originVersion!==14)u.character=G.awaken(u.character);if(u.character)W.migrate(u.character);return u;};
const send=(res,status,data,headers={})=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',...headers});res.end(JSON.stringify(data));};
const fail=(res,e)=>send(res,e.status||500,{error:e.status?e.message:'サーバーエラーが発生しました。'});
function cookies(req){return Object.fromEntries((req.headers.cookie||'').split(';').map(x=>x.trim().split('=').map(decodeURIComponent)).filter(x=>x.length===2));}
function body(req){return new Promise((resolve,reject)=>{let s='';req.on('data',c=>{s+=c;if(s.length>20000){reject(Object.assign(new Error('送信データが大きすぎます。'),{status:413}));req.destroy();}});req.on('end',()=>{try{resolve(s?JSON.parse(s):{});}catch{reject(Object.assign(new Error('JSON形式が正しくありません。'),{status:400}));}});});}
const hash=(p,s)=>crypto.scryptSync(p,s,64).toString('hex');
function userFor(req,db){const token=cookies(req).sid;const sess=db.sessions.find(s=>s.token===token&&s.expires>Date.now());return sess?db.users.find(u=>u.id===sess.userId):null;}
async function api(req,res,url){
 const method=req.method;
 if(method==='GET'&&url.pathname==='/api/version')return send(res,200,{version:'4.0',revision:'genesis'});
 const db=await read();
 if(method==='POST'&&req.headers.origin){try{if(new URL(req.headers.origin).host!==req.headers.host)return send(res,403,{error:'不正なリクエストです。'});}catch{return send(res,403,{error:'不正なリクエストです。'});}}
 if(method==='POST'&&url.pathname==='/api/register'){const b=await body(req);const username=String(b.username||'').trim();const password=String(b.password||'');if(!/^[\p{L}\p{N}_-]{3,16}$/u.test(username))return send(res,400,{error:'ユーザー名は3〜16文字（文字・数字・_・-）です。'});if(password.length<8||password.length>72)return send(res,400,{error:'パスワードは8〜72文字にしてください。'});if(db.users.some(u=>u.username.toLowerCase()===username.toLowerCase()))return send(res,409,{error:'そのユーザー名は既に使われています。'});const salt=crypto.randomBytes(16).toString('hex');const passwordHash=hash(password,salt);const token=crypto.randomBytes(32).toString('hex');const user=await update(d=>{if(d.users.some(x=>x.username.toLowerCase()===username.toLowerCase()))throw Object.assign(new Error('そのユーザー名は既に使われています。'),{status:409});const created={id:d.nextId++,username,passwordHash,salt,character:null,updatedAt:Date.now()};d.users.push(created);d.sessions=d.sessions.filter(s=>s.expires>Date.now());d.sessions.push({token,userId:created.id,expires:Date.now()+30*86400000});return created;});return send(res,201,{user:G.publicUser(user)},{'Set-Cookie':`sid=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000${prod?'; Secure':''}`});}
 if(method==='POST'&&url.pathname==='/api/login'){const ip=req.socket.remoteAddress||'unknown';const now=Date.now();let bucket=attempts.get(ip)||{count:0,reset:now+600000};if(now>bucket.reset)bucket={count:0,reset:now+600000};if(bucket.count>=10)return send(res,429,{error:'ログイン試行が多すぎます。10分ほど待ってください。'});const b=await body(req);let u=db.users.find(x=>x.username.toLowerCase()===String(b.username||'').trim().toLowerCase());if(!u||hash(String(b.password||''),u.salt)!==u.passwordHash){bucket.count++;attempts.set(ip,bucket);return send(res,401,{error:'ユーザー名またはパスワードが違います。'});}attempts.delete(ip);const token=crypto.randomBytes(32).toString('hex');u=await update(d=>{d.sessions=d.sessions.filter(s=>s.expires>Date.now());d.sessions.push({token,userId:u.id,expires:Date.now()+30*86400000});return migrate(d.users.find(x=>x.id===u.id));});return send(res,200,{user:G.publicUser(u)},{'Set-Cookie':`sid=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000${prod?'; Secure':''}`});}
 let u=userFor(req,db);
 const owner=isOwner(u);
 if(u&&u.character&&(!u.character.equipment||u.character.balanceVersion!==5||!u.character.aptitude||u.character.worldVersion!==20||(owner&&u.character.originVersion!==14))){
   u=await update(d=>{const x=d.users.find(x=>x.id===u.id);return migrate(x);});
 }
 if(method==='GET'&&url.pathname==='/api/genesis')return send(res,200,{species:Object.values(db.genesis?.species||{}).slice(-200)});
 if(method==='GET'&&url.pathname==='/api/ranking'){const list=db.users.filter(x=>x.character).sort((a,b)=>b.character.level-a.character.level||b.character.exp-a.character.exp).slice(0,20).map((x,i)=>({rank:i+1,name:x.character.name,job:x.character.job,level:x.character.level}));return send(res,200,{ranking:list});}
 if(method==='GET'&&url.pathname==='/api/me')return send(res,200,{user:u?G.publicUser(u):null});
 if(method==='POST'&&url.pathname==='/api/logout'){const token=cookies(req).sid;await update(d=>{d.sessions=d.sessions.filter(s=>s.token!==token);});return send(res,200,{ok:true},{'Set-Cookie':'sid=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0'});}
 if(!u)return send(res,401,{error:'ログインしてください。'});
 if(method==='POST'&&url.pathname==='/api/character'){if(u.character)return send(res,409,{error:'キャラクターは既に作成されています。'});const base=G.makeCharacter(await body(req));const c=W.migrate(owner?G.awaken(base):base);await update(d=>{const x=d.users.find(x=>x.id===u.id);x.character=c;x.updatedAt=Date.now();});return send(res,201,{character:c});}
 if(method==='POST'&&url.pathname==='/api/appearance'){
 const b=await body(req);
 if(!u.character||owner)return send(res,400,{error:'外見を変更できません。'});
 const c=await update(d=>{const x=d.users.find(x=>x.id===u.id);x.character.appearance=G.appearance(b);return x.character;});
 return send(res,200,{character:c});
 }
 if(method==='POST'&&url.pathname==='/api/form'){
 const b=await body(req);
 if(!owner||!u.character||![0,1,2].includes(b.form))return send(res,403,{error:'変更できません。'});
 const c=await update(d=>{const x=d.users.find(x=>x.id===u.id);x.character=W.form(x.character,b.form);return x.character;});
 return send(res,200,{character:c});
 }
 if(method==='GET'&&url.pathname==='/api/state')return send(res,200,{character:u.character,username:u.username});
 if(method==='POST'&&url.pathname==='/api/equipment'){const b=await body(req);const c=await update(d=>{const x=d.users.find(x=>x.id===u.id);if(!x.character)throw Object.assign(new Error('キャラクターがありません'),{status:400});return E.action(W.migrate(x.character),b.action,b.id);});return send(res,200,{character:c});}
 if(method==='POST'&&url.pathname==='/api/world'){const b=await body(req);const c=await update(d=>{const x=d.users.find(x=>x.id===u.id);if(!x.character)throw Object.assign(new Error('キャラクターがありません'),{status:400});return W.action(x.character,b.action);});return send(res,200,{character:c});}
 if(method==='POST'&&url.pathname==='/api/battle'){const b=await body(req);const result=await update(d=>{const x=d.users.find(x=>x.id===u.id);if(!x.character)throw Object.assign(new Error('キャラクターがありません'),{status:400});const c=x.character;const mode=['field','dungeon','raid'].includes(b.mode)?b.mode:'field';const floor=mode==='dungeon'?c.floor:mode==='raid'?Math.max(5,c.world.region):c.world.region;return W.battle(c,b.action,floor,mode,d);});return send(res,200,result);}
 if(method==='POST'&&url.pathname==='/api/upgrade'){const b=await body(req);const stat=Object.hasOwn(W.stats,b.stat)?b.stat:null;if(!stat)return send(res,400,{error:'能力値が不正です。'});if(!u.character||u.character.points<1)return send(res,400,{error:'能力ポイントがありません。'});await update(d=>{const x=d.users.find(x=>x.id===u.id);if(x.character.points<1)throw Object.assign(new Error("能力ポイントがありません"),{status:400});x.character[stat]+=x.character.talent.name==='万象創世'?783:100;x.character.points--;x.updatedAt=Date.now();});const fresh=(await read()).users.find(x=>x.id===u.id);return send(res,200,{character:fresh.character});}
 if(method==='POST'&&url.pathname==='/api/dungeon/advance'){if(!u.character)return send(res,400,{error:'キャラクターがありません。'});const b=await body(req);const floor=Math.max(1,Math.min(30,Number(b.floor)||1));if(floor>u.character.floor+1 || floor>(u.character.clearedFloor||0)+1)return send(res,400,{error:'この階層の守護者を倒してから進んでください。'});await update(d=>{const x=d.users.find(x=>x.id===u.id);x.character.floor=Math.max(x.character.floor,floor);x.updatedAt=Date.now();});return send(res,200,{floor});}
 return send(res,404,{error:'APIが見つかりません。'});
}
const server=http.createServer(async(req,res)=>{try{const url=new URL(req.url,'http://localhost');if(/^\/genesis\/[a-z0-9-]{1,64}\/(monster|material|potion|main|off|head|body|hands|waist|legs|feet|cloak|neck|ring1|ring2|ear|relic)\.svg$/.test(url.pathname)){const [, ,id,kind]=url.pathname.split('/');res.writeHead(200,{'Content-Type':'image/svg+xml','Cache-Control':'public, max-age=86400'});return res.end(X.svg(id,kind.slice(0,-4)));}if(url.pathname.startsWith('/api/'))return await api(req,res,url);if(req.method!=='GET'&&req.method!=='HEAD')return send(res,405,{error:'Method Not Allowed'});let p=decodeURIComponent(url.pathname);if(p==='/')p='/index.html';const file=path.resolve(ROOT,'.'+p);if(!file.startsWith(ROOT+path.sep)&&file!==path.join(ROOT,'index.html'))return send(res,403,{error:'Forbidden'});let data;try{data=await fs.readFile(file);}catch{return send(res,404,{error:'Not Found'});}res.writeHead(200,{'Content-Type':MIME[path.extname(file)]||'application/octet-stream','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','Content-Security-Policy':"default-src 'self'; script-src 'self' https://esm.sh; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' https://esm.sh; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'",'Cache-Control':'no-store'});res.end(req.method==='HEAD'?undefined:data);}catch(e){fail(res,e);}});
server.listen(PORT,'0.0.0.0',()=>console.log(`神創の覇道 Web server listening on ${PORT}`));
