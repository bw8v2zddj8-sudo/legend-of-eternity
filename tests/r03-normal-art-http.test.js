const test=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path'),net=require('node:net'),{spawn}=require('node:child_process'),crypto=require('node:crypto');
test('production HTTP serves all normal art and rejects unlisted art', {timeout:20000},async()=>{
 const root=path.resolve(__dirname,'..'),dir=await fs.mkdtemp(path.join(os.tmpdir(),'r03-art-http-'));let child;
 try{
 await fs.cp(path.join(root,'server'),path.join(dir,'server'),{recursive:true});
 for(const f of ['public','assets-source'])await fs.symlink(path.join(root,f),path.join(dir,f),'dir');
 await fs.mkdir(path.join(dir,'data'));await fs.writeFile(path.join(dir,'data/db.json'),JSON.stringify({users:[],sessions:[],nextId:1,hGeneration:7}));
 const control=path.join(dir,'control.json');await fs.writeFile(control,JSON.stringify({mode:'production-open',generation:7,reconciled:true,current:'test',keys:{test:crypto.randomBytes(32).toString('hex')}}));
 const sock=net.createServer();await new Promise(r=>sock.listen(0,'127.0.0.1',r));const port=sock.address().port;await new Promise(r=>sock.close(r));
 child=spawn(process.execPath,['server/index.js'],{cwd:dir,env:{PATH:process.env.PATH,NODE_ENV:'production',PORT:String(port),H_CONTROL:control,DATABASE_URL:''},stdio:'ignore'});
 const base=`http://127.0.0.1:${port}`;let ready=false;for(let i=0;i<100;i++){try{if((await fetch(base+'/api/ready')).ok){ready=true;break}}catch{}if(child.exitCode!==null)break;await new Promise(r=>setTimeout(r,50));}a.ok(ready);
 const rows=Object.entries({...require('../server/normal-art-manifest.json'),...require('../server/normal-pixel-manifest.json')});for(let i=0;i<rows.length;i+=20)await Promise.all(rows.slice(i,i+20).map(async ([p,h])=>{const r=await fetch(base+'/'+p);a.equal(r.status,200,p);a.equal(r.headers.get('content-type'),p.endsWith('.png')?'image/png':'image/webp');a.equal(crypto.createHash('sha256').update(Buffer.from(await r.arrayBuffer())).digest('hex'),h,p);}));
 for(const p of ['art/human44/0-0-1-0.webp','art/aspects/test.png'])a.equal((await fetch(base+'/'+p)).status,404,p);
 }finally{if(child&&child.exitCode===null){const done=new Promise(r=>child.once('exit',r));child.kill();await done;}await fs.rm(dir,{recursive:true,force:true});}
});
