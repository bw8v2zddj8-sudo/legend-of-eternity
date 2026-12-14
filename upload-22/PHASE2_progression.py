from pathlib import Path
import tempfile,shutil,subprocess,os,secrets,socket
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
with tempfile.TemporaryDirectory(dir=root.parent) as tmp, sync_playwright() as pw:
    shutil.copytree(root/'server',Path(tmp)/'server')
    (Path(tmp)/'public').symlink_to(root/'public')
    with socket.socket() as s:
        s.bind(('127.0.0.1',0))
        port=str(s.getsockname()[1])
    url='http://127.0.0.1:'+port
    env=dict(PATH=os.environ['PATH'],PORT=port,HOOK_OWNER_USERNAME='testadmin',HOOK_OWNER_USER_ID='3')
    from h_fixture import setup
    setup(tmp,env)
    def start():
        proc=subprocess.Popen(['node','server/index.js'],cwd=tmp,env=env,stdout=subprocess.PIPE)
        assert b'listening' in proc.stdout.readline()
        return proc
    proc=start()
    try:
        import json
        races=json.loads(subprocess.check_output(['node','-p',"JSON.stringify(require('./server/game').RACES)"],cwd=tmp))
        password=secrets.token_hex(12)
        clients=[]
        def restart():
            global proc
            proc.terminate();proc.wait()
            proc=start()
        def post(r,path,data,status=200):
            if path in ('battle','battle/start'):
                data.pop('operationId',None)
                data=post(r,'battle/ticket',dict(command=data,start=path.endswith('start')))
            res=r.post('/api/'+path,data=data)
            assert res.status==status,(path,res.status,res.text()[:150])
            return res.json()
        def read(r):return r.get('/api/state').json()['character']
        for i,race in enumerate(races):
            if i==8:restart()
            r=pw.request.new_context(base_url=url)
            auth=dict(username=f'trial{i}',password=password)
            post(r,'register',auth,201)
            c=post(r,'character',dict(name='試練検証',race=race,job='剣士',appearance=dict(hair='銀',style='束ね髪',eye='緑',core='紅',bodyColor='金',shape='不定形')),201)['character']
            clients.append((r,auth,c['appearance']))
        proc.terminate();proc.wait()
        path=Path(tmp)/'data/db.json'
        db=json.loads(path.read_text())
        for u in db['users']:
            c=u['character']
            c.update(level=150,atk=10000000,hp=10000000,maxHp=10000000)
            c['world']['wins']=41
            c['evolution'].update(raceStage=2,jobStage=1)
        path.write_text(json.dumps(db))
        proc=start()
        for n in range(1,5):
            for r,auth,appearance in clients:
                post(r,'awakening',dict(action='start',stage=n))
                post(r,'awakening',dict(action='finish',stage=n),400)
                for i in range(n):
                    if i==n-1:post(r,'awakening',dict(action='finish',stage=n),400)
                    current=r.get('/api/state').json()
                    op=post(r,'battle/start',dict(operationId=secrets.token_hex(16),revision=current['operation']['revision'],target=dict(mode='field',floor=current['character']['world']['region'])))['operation']
                    result=post(r,'battle',dict(action='attack',operationId=secrets.token_hex(16),revision=op['revision'],**op['active']))
                    assert result['victory']
                post(r,'logout',{})
            restart()
            for r,auth,appearance in clients:
                post(r,'login',auth)
                assert read(r)['awakening']['trial']['stage']==n
                post(r,'awakening',dict(action='finish',stage=n))
                post(r,'awakening',dict(action='finish',stage=n),400)
                post(r,'logout',{})
                post(r,'login',auth)
                c=read(r)
                assert c['awakening']==dict(unlocked=n,active=n)
                assert c['appearance']==appearance
                assert (c['evolution']['raceStage'],c['evolution']['jobStage'])==(2,1)
                assert c['world']['wins']==41+n*(n+1)//2
                for selected in (0,n):
                    post(r,'awakening',dict(action='select',stage=selected))
                    c['awakening']['active']=selected
                    assert read(r)==c
            print('A',n,'15 races PASS',flush=True)
    finally:
        proc.terminate()
        proc.wait()
