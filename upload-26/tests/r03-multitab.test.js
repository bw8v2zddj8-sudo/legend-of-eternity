const test=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path'),net=require('node:net'),{spawn}=require('node:child_process'),crypto=require('node:crypto');
test('isolated HTTP two-session concurrent PvP replay and stale action', {timeout:30000},async()=>{
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),'loe-http-'));let child;
 const root=path.resolve(__dirname,'..');
 async function stop(){if(child&&child.exitCode===null){const done=new Promise(r=>child.once('exit',r));child.kill();await done;}child=null;}
 try{
 await fs.cp(path.join(root,'server'),path.join(dir,'server'),{recursive:true});
 await fs.symlink(path.join(root,'public'),path.join(dir,'public'),'dir');
 await fs.symlink(path.join(root,'assets-source'),path.join(dir,'assets-source'),'dir');
 const control=path.join(dir,'control.json');await fs.writeFile(control,JSON.stringify({mode:'isolated-open',generation:1,reconciled:true,current:'test',keys:{test:crypto.randomBytes(32).toString('hex')}}));
 const socket=net.createServer();await new Promise(r=>socket.listen(0,'127.0.0.1',r));const port=socket.address().port;await new Promise(r=>socket.close(r));
 const base=`http://127.0.0.1:${port}`;
 async function start(){child=spawn(process.execPath,['server/index.js'],{cwd:dir,env:{...process.env,PORT:String(port),DATABASE_URL:'',NODE_ENV:'test',LOE_ART_REVIEW:'isolated',LOE_LOCAL_PLAY:'isolated',H_CONTROL:control,HOOK_OWNER_USERNAME:'',HOOK_OWNER_USER_ID:''},stdio:['ignore','pipe','pipe']});let log='';child.stdout.on('data',x=>log+=x);child.stderr.on('data',x=>log+=x);for(let i=0;i<100;i++){try{if((await fetch(base+'/api/version')).ok)return;}catch{}if(child.exitCode!==null)break;await new Promise(r=>setTimeout(r,50));}throw Error('startup failed: '+log);}
 let cookie='';async function req(url,body,status=200,session=cookie){const r=await fetch(base+url,{method:body===undefined?'GET':'POST',headers:{'Content-Type':'application/json',Cookie:session},body:body===undefined?undefined:JSON.stringify(body)});const j=await r.json();a.equal(r.status,status,JSON.stringify(j));return {j,cookie:r.headers.get('set-cookie')?.split(';')[0]};}
 await start();
 const input={name:'試験者',race:'人間',job:'剣士'};
 const sessions=[];
 for(const username of ['tab_trial_a','tab_trial_b']){
  const credentials={username,password:'test-password-123'};
  const first=(await req('/api/register',credentials,201,'')).cookie;
  await req('/api/character',input,201,first);
  const second=(await req('/api/login',credentials,200,'')).cookie;
  sessions.push([first,second]);
 }
 const [[a1,a2],[b1,b2]]=sessions;
 const opponent=(await req('/api/local44/arena',undefined,200,a1)).j.players[0].id;
 const q={op:crypto.randomUUID(),action:'invite',opponent,mode:'free'};
 async function race(qs){return Promise.all(qs.map(async ([session,body])=>{const r=await fetch(base+'/api/local44/commit',{method:'POST',headers:{'Content-Type':'application/json',Cookie:session},body:JSON.stringify(body)});return {status:r.status,j:await r.json()}}));}
 const invites=await race([[a1,q],[a2,q]]);a.deepEqual(invites.map(x=>x.status),[200,200]);a.deepEqual(invites[0].j,invites[1].j);
 const args={match:invites[0].j.match,phase:'invite',round:1};
 const accepts=await race([[b1,{...args,action:'accept',op:crypto.randomUUID()}],[b2,{...args,action:'accept',op:crypto.randomUUID()}]]);a.deepEqual(accepts.map(x=>x.status).sort(),[200,409]);
 const before=(await req('/api/state',undefined,200,a1)).j.character;
 const turn={...args,phase:'playing',action:'turn',choice:'attack'};
 const turns=await race([[a1,{...turn,op:crypto.randomUUID()}],[a2,{...turn,op:crypto.randomUUID()}]]);a.deepEqual(turns.map(x=>x.status).sort(),[200,409]);
 a.equal((await req('/api/local44/arena',undefined,200,b1)).j.current.waiting,false);
 await req('/api/local44/commit',{...turn,action:'resign',op:crypto.randomUUID()},200,b2);
 a.deepEqual((await req('/api/state',undefined,200,a2)).j.character,before);
 await stop();await start();a.equal((await req('/api/local44/arena',undefined,200,a1)).j.current.phase,'done');

 }finally{await stop();await fs.rm(dir,{recursive:true,force:true});}
});
