'use strict';
// Local review only. Game code is loaded from a temporary tree; no external DB.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto');
if(process.platform!=='linux')throw Error('Linux / WSL and util-linux flock required');
delete process.env.DATABASE_URL;delete process.env.HOOK_OWNER_USERNAME;delete process.env.HOOK_OWNER_USER_ID;
process.env.NODE_ENV='test';
process.env.LOE_LOCAL_PLAY='isolated';
const inspectRaces=process.argv.includes('--inspect-races');
const trial=process.argv.includes('--human-frames')||inspectRaces;
const cleanReference=process.argv.includes('--clean-reference');
process.env.LOE_ART_REVIEW=process.argv.includes('--reference')||cleanReference?'reference':'isolated';
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'loe-review-'));
process.on('exit',()=>fs.rmSync(temp,{recursive:true,force:true}));
for(const sig of ['SIGTERM','SIGINT'])process.on(sig,()=>process.exit());
const dir=n=>path.join(temp,n);
// Keep large read-only model assets outside the per-session copy and public tree.
const models=path.join(__dirname,'server/models');
fs.cpSync(path.join(__dirname,'server'),dir('server'),{recursive:true,filter:src=>src!==models});
if(fs.existsSync(models))fs.symlinkSync(models,dir('server/models'),'dir');
fs.cpSync(path.join(__dirname,'assets-source/fullbody'),dir('assets-source/fullbody'),{recursive:true});fs.mkdirSync(dir('public'));fs.mkdirSync(dir('data'));
for(const entry of fs.readdirSync(path.join(__dirname,'public'))){
 if(trial&&entry==='index.html')continue;
 if(entry==='art'&&cleanReference){
  fs.mkdirSync(dir('public/art'));
  const source=path.join(__dirname,'assets-source/reference-clean');
  for(const name of fs.readdirSync(path.join(__dirname,'public/art'))){
   const original=path.join(__dirname,'public/art',name),target=dir('public/art/'+name),candidate=path.join(source,name);
   if(!fs.existsSync(candidate)){fs.symlinkSync(original,target);continue;}
   fs.mkdirSync(target);
   for(const file of fs.readdirSync(original)){
    const replacement=path.join(candidate,file.replace(/\.webp$/,'.png'));
    // Keep the original URL and MIME consistent; candidates are exposed as PNG.
    fs.symlinkSync(path.join(original,file),path.join(target,file));
    if(file.endsWith('.webp')&&fs.existsSync(replacement))fs.symlinkSync(replacement,path.join(target,file.replace(/\.webp$/,'.png')));
   }
  }
 }else fs.symlinkSync(path.join(__dirname,'public',entry),dir('public/'+entry));
}
const G=require(dir('server/game')),W=require(dir('server/world')),Aw=require(dir('server/awakening')),V=require(dir('server/evolution'));
const password=crypto.randomBytes(12).toString('hex'),salt=crypto.randomBytes(16).toString('hex'),passwordHash=crypto.scryptSync(password,salt,64).toString('hex');
const db={users:[],sessions:[],nextId:1,hGeneration:1};
function add(race,job,appearance,n=3){
 const id=db.nextId++,u={id,username:'review'+id,salt,passwordHash};
 const c=u.character=W.create({name:'星詠み',race,job,appearance},u);
 if(!n){db.users.push(u);return}
 c.level=150;c.world.wins=200;c.evolution.abilities['a0-14']={mastery:50};
 for(let stage=1;stage<=4;stage++){Aw.apply(c,{action:'start',stage});c.world.wins+=stage;Aw.apply(c,{action:'finish',stage})}
 for(let i=0;i<n;i++)for(const action of ['race','job'])V.action(c,{action,id:'guardian'},{history:[]});
 db.users.push(u);
}
for(const race of G.RACES)for(const job of G.CLASSES)add(race,job,{style:'長髪',hair:'金',eye:'紅',shape:'しずく型',bodyColor:'蒼',core:'蒼'});
for(let n=1;n<=3;n++)add('妖狐族','剣士',{style:'長髪',hair:'金',eye:'紅'},n);
add('妖狐族','剣士',{style:'短髪',hair:'銀',eye:'蒼'});
for(const race of G.RACES)add(race,G.CLASSES[0],{},0);
const demo=require(dir('server/local44/integration')),E=require(dir('server/equipment'));
const oldLocations=demo.locations(db);
for(const user of db.users.slice(-G.RACES.length)){
 const c=user.character;
 c.gold=200000;c.world.materials=5000;
 c.equipment.items.push(E.item('body',0,c.level),E.item('body',0,c.level));
}
demo.reconcile(db,oldLocations,'isolated-demo');
const reviewAccounts=[];
if(trial){
 const F=require('./public/js/fullbody'),A=require('./public/js/aspects'),c=db.users.find(u=>u.id===335).character;
 const input=path.join(__dirname,'tools/human-review'),list=require(input+'/manifest.json'),guides=require(input+'/guides.json');
 const embedded=require(input+'/embedded-review.json');
 const proposals=require(input+'/equipment-proposals.json');
 const byHash=new Map(embedded.map(r=>[r.sha256,r]));
 const anchorByHash=new Map(proposals.map(r=>[r.sha256,r]));
 if(byHash.size!==list.length||anchorByHash.size!==list.length)throw Error('review metadata coverage');
 const counts={walk:4,run:4,guard:4,idle:8,magic:3,potion:3,skill:4,attack:4,awaken:6};
 const poses=Object.fromEntries(Object.keys(counts).map(k=>[k,[]]));
 if(c.race!=='人間'||c.job!=='剣士'||list.length!==40)throw Error('unexpected trial');
 for(const row of list){
  const {file,action,sha256}=row;
  if(!Object.hasOwn(poses,action)||row.frame!==poses[action].length+1||file!==action+'-0'+row.frame+'.png')throw Error('frame order');
  const buf=fs.readFileSync(path.join(input,file)),g=guides[file];
  if(crypto.createHash('sha256').update(buf).digest('hex')!==sha256||buf.readUInt32BE(16)!==g.width||buf.readUInt32BE(20)!==g.height)throw Error('trial hash or size');
  fs.writeFileSync(dir('public/trial-'+sha256+'.png'),buf,{flag:'wx'});
  // Keep scale constant through a sequence. These are inspection bounds, not rig data.
  const height=g.bodyHeight??(action==='run'?580:524);
  const scale=g.scale??68/height;
  if(![height,scale,g.center,g.ground].every(Number.isFinite)||scale<=0||height<=0)throw Error('guide');
  const wide=42/height;
  const overview=[50-g.center*wide,76-g.ground*wide,g.width*wide,g.height*wide].map(n=>n+'%');
  const bounds=[50-g.center*scale,86-g.ground*scale,g.width*scale,g.height*scale].map(n=>n+'%');
  const meta=byHash.get(sha256), proposal=anchorByHash.get(sha256);
  if(!meta||!proposal||meta.file!==file||proposal.file!==file||meta.reviewOnly!==true||proposal.approved!==false)throw Error('review metadata mismatch');
  poses[action].push({body:sha256,bounds,overview,embeddedSlots:meta.embeddedSlots,embeddedFeatures:meta.embeddedFeatures,reviewEquipmentProposals:proposal.equipmentProposals,reviewVisualEffects:meta.visualEffects,ms:action==='run'?115:180});
 }
 if(Object.entries(poses).some(([k,a])=>a.length!==counts[k]))throw Error('missing frames');
 const entry={selector:F.selector(c,A.describe(c)),poses};
 fs.writeFileSync(dir('public/trial.js'),'if(window.figureCatalog?.review)window.figureCatalog.humanTrial='+JSON.stringify(entry)+';');
 let html=fs.readFileSync(path.join(__dirname,'public/index.html'),'utf8');
 if(inspectRaces){
  const folder=path.join(__dirname,'tools/race-inspection');
  const rows=require(path.join(folder,'layout.json'));
  const ids=new Set();
  for(const row of rows){
   if(!/^[a-z]+$/.test(row.id)||ids.has(row.id)||row.registered)throw Error('invalid review row');
   ids.add(row.id);
   const buf=fs.readFileSync(row.id==='human'?path.join(input,'idle-01.png'):path.join(folder,row.id+'.png'));
   if(crypto.createHash('sha256').update(buf).digest('hex')!==row.sha256)throw Error('inspection hash');
   row.src='/inspect-'+row.sha256+'.png';
   fs.writeFileSync(dir('public'+row.src),buf,{flag:'wx'});
  }
  const raceTrials=require('./tools/race-inspection/trial.cjs').build(rows,db.users.slice(-G.RACES.length).map(u=>u.character));
  fs.appendFileSync(dir('public/trial.js'),'if(window.figureCatalog?.review)window.figureCatalog.raceTrials='+JSON.stringify(raceTrials)+';');
  const archive=process.argv.find(a=>a.startsWith('--work-zip='));
  const jobs=archive?require('./tools/race-inspection/jobs.cjs')(JSON.parse(require('node:child_process').execFileSync('python3',[path.join(folder,'work.py'),archive.slice(11),dir('public')],{encoding:'utf8'}))):[];
  if(jobs.length){
   const crops=JSON.parse(require('node:child_process').execFileSync('python3',[path.join(folder,'job-trial.py'),dir('public')],{input:JSON.stringify(jobs),encoding:'utf8'}));
   const entries=require('./tools/race-inspection/job-trial.cjs')(jobs,crops);
   fs.appendFileSync(dir('public/trial.js'),'if(window.figureCatalog?.review)window.figureCatalog.raceTrials.push(...'+JSON.stringify(entries)+');');
   reviewAccounts.push(...require('./tools/race-inspection/accounts.cjs')(entries,db,W.create,{salt,passwordHash}));
  }
  const candidateArchive=process.argv.find(a=>a.startsWith('--candidate-zip='));
  if(candidateArchive){
   const candidates=require('./tools/race-inspection/branch-check.cjs')(JSON.parse(require('node:child_process').execFileSync('python3',[path.join(folder,'candidates.py'),candidateArchive.slice(16),dir('public')],{encoding:'utf8',maxBuffer:8*1024*1024})));
   jobs.push(...candidates);
   const arg=process.argv.find(a=>a.startsWith('--candidate-trial='));
   const entries=require('./tools/race-inspection/candidate-trial.cjs')(candidates,arg?JSON.parse(arg.slice(18)):null);
   for(const e of entries){const hash=e.poses.idle[0].body;fs.copyFileSync(dir('public/candidate-'+hash+'.png'),dir('public/inspect-'+hash+'.png'));}
   fs.appendFileSync(dir('public/trial.js'),'if(window.figureCatalog?.review)window.figureCatalog.raceTrials.push(...'+JSON.stringify(entries)+');');
   reviewAccounts.push(...require('./tools/race-inspection/accounts.cjs')(entries,db,W.create,{salt,passwordHash}));
  }
  const legacyArchive=process.argv.find(a=>a.startsWith('--legacy-zip='));
  if(legacyArchive)jobs.push(...JSON.parse(require('node:child_process').execFileSync('python3',[path.join(folder,'legacy.py'),legacyArchive.slice(13),dir('public')],{encoding:'utf8'})));
  fs.writeFileSync(dir('public/inspect.js'),'window.motionGuides='+JSON.stringify(require(path.join(input,'anchors-candidate.json')).map(g=>({...g,equipmentProposals:require(path.join(input,'equipment-proposals.json')).find(p=>p.sha256===g.sha256)?.equipmentProposals||{}})))+';window.jobInspection='+JSON.stringify(jobs)+';window.inspectionRows='+JSON.stringify(rows)+';'+fs.readFileSync(path.join(folder,'panel.js'),'utf8'));
  fs.copyFileSync(path.join(folder,'panel.css'),dir('public/inspect.css'));
  html=html.replace('</head>','<link rel="stylesheet" href="/inspect.css"><script defer src="/inspect.js"></script></head>');
 }
 fs.writeFileSync(dir('public/index.html'),html.replace('<script src="/js/fullbody.js"', '<script src="/trial.js" defer></script><script src="/js/fullbody.js"'));
}
fs.writeFileSync(dir('data/db.json'),JSON.stringify(db),{mode:0o600});
process.env.H_CONTROL=dir('external.json');
fs.writeFileSync(process.env.H_CONTROL,JSON.stringify({generation:1,reconciled:true,mode:'isolated-open',current:'qa',keys:{qa:crypto.randomBytes(32).toString('hex')}}),{mode:0o600});
fs.writeFileSync(dir('public/review.html'),`<!doctype html><html lang="ja"><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>神創の覇道｜試着室</title>
<style>body{background:#0e1626;color:#f2ead7;font:16px/1.7 system-ui;margin:8vh auto;padding:24px;max-width:540px}small{color:#f4cb88;letter-spacing:.13em}select,button{display:block;margin:6px 0 18px;width:100%;padding:12px;background:#192840;color:white;border:1px solid #526682;border-radius:9px;font:inherit}button{background:#f4cf90;color:#182237;font-weight:bold;cursor:pointer}p{color:#bdcedf}</style>
${cleanReference?'<p><a href="/clean-review.html">修正候補150枚の比較</a></p>':''}${trial?'<p>人間・剣士の通常形態で人物詳細を開き、9動作を確認してください。覚醒は変身演出のみです。未承認の確認用です。</p>':''}<small>LEGEND OF ETERNITY　/　R03</small><h1>覚醒と進化の表示確認</h1><p>未承認の隔離確認用です。全身画未登録の組み合わせは準備中と表示します。試験キャラクターを選びます。ゲーム内で覚醒段階を切り替え、装備・探索・戦闘画面も確認できます。ブラウザーの「戻る」で再選択できます。</p>
<label>種族<select id="race">${G.RACES.map(r=>'<option>'+r+'</option>').join('')}</select></label>
<label>職業<select id="job">${G.CLASSES.map(j=>'<option>'+j+'</option>').join('')}</select></label>
<label>比較用の姿<select id="fox"><option>上記の組み合わせ</option><option>三尾妖狐・剣士</option><option>六尾妖狐・剣士</option><option>九尾天狐・剣士</option><option>既存の尾を含む短髪・妖狐族</option></select></label>
<label>進化素材の実ゲーム試着<select id="artAccount"><option value="">通常の試験キャラクター</option>${reviewAccounts.map(r=>`<option value="${r.id}">${r.label.replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]))}</option>`).join('')}</select></label><label><input type="checkbox" id="base" ${trial?'checked':''}>通常形態（標準外見・剣士、種族のみ選択）</label><button>実ゲームを開く</button><output></output><script src="review.js"></script></html>`);
fs.writeFileSync(dir('public/review.js'),`document.querySelector('button').onclick=async()=>{
 const [r,j,f]=Array.from(document.querySelectorAll('select'),e=>e.selectedIndex);
 const id=Number(document.querySelector('#artAccount').value)||(document.querySelector('#base').checked?335+r:f?330+f:1+r*22+j);
 const response=await fetch('/api/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:'review'+id,password:'${password}'})});
 if(response.ok)location.href='/';else document.querySelector('output').textContent='再起動してください。';
};`);
if(cleanReference){
 const source=path.join(__dirname,'assets-source/reference-clean');
 const rows=fs.readdirSync(source).sort().flatMap(folder=>fs.readdirSync(path.join(source,folder)).filter(f=>/^\d-\d\.png$/.test(f)).sort().map(f=>{const base='/art/'+folder+'/'+f.slice(0,-4);return `<figure><figcaption>${folder}/${f}</figcaption><img loading="lazy" src="${base}.webp" alt="原本"><img loading="lazy" src="${base}.png" alt="修正候補"></figure>`}));
 fs.writeFileSync(dir('public/clean-review.html'),`<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>素材比較</title><style>body{background:#182233;color:white;font:16px system-ui}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr))}figure{margin:8px;padding:8px;border:1px solid #657080}img{width:48%;height:150px;object-fit:contain;background:#526070}a{color:white}</style><a href="/review.html">戻る</a><h1>修正候補 ${rows.length}枚</h1><p>左：原本、右：候補。正式採用前。髪型別素材とは別です。</p><main>${rows.join('')}</main></html>`);
}
process.env.PORT='0';
const proto=require('node:http').Server.prototype,listen=proto.listen;
proto.listen=function(){return listen.call(this,0,'127.0.0.1',()=>console.log('http://127.0.0.1:'+this.address().port+'/review.html'))};
require(dir('server/index.js'));
