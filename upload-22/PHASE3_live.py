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
        password=secrets.token_hex(10)
        import json
        engine=getattr(pw,os.getenv('ENGINE','chromium'))
        browser=engine.launch(executable_path='/usr/bin/chromium' if engine.name=='chromium' else engine.executable_path)
        p=browser.new_page()
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.set_default_timeout(6000)
        p.route('**/*',lambda r:r.continue_() if r.request.url.startswith(url+'/') else r.abort())
        req=p.request
        assert req.post(url+'/api/register',data=dict(username='maptest',password=password)).ok
        assert req.post(url+'/api/character',data=dict(name='迷宮試験',race='人間',job='剣士')).ok
        for floor in (1,10,20,30,40,50,100):
            proc.terminate();proc.wait()
            dbfile=Path(tmp)/'data/db.json'
            db=json.loads(dbfile.read_text())
            c=db['users'][0]['character']
            m=json.loads(subprocess.check_output(['node','-p',f"JSON.stringify(require('./server/maze44').generate(1,{floor}))"],cwd=tmp))
            target=m['exit'] if floor!=1 else next(r['id'] for r in m['rooms'] if r['type']=='encounter')
            kills={r['id']:2+r['id']%2 for r in m['rooms'] if r['type']=='encounter'}
            if floor==1:kills[target]-=1
            c.update(floor=floor,hp=10000000,maxHp=10000000,atk=10000000,maze44=dict(floor=floor,current=target,visited=list(range(len(m['rooms']))),kills=kills))
            dbfile.write_text(json.dumps(db))
            proc=start()
            p.goto(url,wait_until='domcontentloaded')
            p.wait_for_selector('#gameScreen')
            p.evaluate("navigate('dungeon')")
            p.wait_for_selector('.maze23room.here')
            for w,h in ((320,568),(844,390),(1366,768)):
                p.set_viewport_size(dict(width=w,height=h))
                p.click('#maze23plus')
                p.wait_for_selector('#maze23map:not([aria-busy]) .maze23room.here')
                assert p.evaluate("""()=>{
                    const frame=document.querySelector('.maze23scroll').getBoundingClientRect()
                    const b=document.querySelector('.maze23room.here').getBoundingClientRect()
                    return b.x>=frame.x-1&&b.right<=frame.right+1&&b.y>=frame.y-1&&b.bottom<=frame.bottom+1&&frame.right<=innerWidth+1
                }"""),(floor,w,p.evaluate("document.querySelector('.maze23scroll').getBoundingClientRect().toJSON()"))
                p.click('#maze23minus')
                p.wait_for_selector('#maze23map:not([aria-busy]) .maze23room.here')
            with p.expect_response('**/api/battle') as battle:p.click('.maze-actions [data-start-battle]')
            result=battle.value.json()
            assert result['victory'],result['log']
            enemy=p.locator('.battle-stage img.genesis-enemy')
            enemy.evaluate('x=>x.decode()')
            if floor>1:
                assert result['enemy']['mazeBoss']
                assert result['enemy']['mazeArt'] in enemy.get_attribute('src')
            p.click('[data-finish-battle]')
            p.wait_for_selector('.maze23room.here')
            assert not p.query_selector('.battle-stage')
            assert req.get(url+'/api/state').json()['character']['floor']==floor
            if floor>1:
                p.get_by_role('button',name='次の階層へ').click()
                p.wait_for_function("n=>state.character.floor===n",arg=floor+1)
                p.wait_for_selector('.maze23room.here')
            else:
                p.click('#maze23toggle')
                p.wait_for_selector('.maze23scroll',state='hidden')
                p.locator('.maze-actions button').last.click()
                p.wait_for_function("id=>Number(document.querySelector('.maze23room.here').dataset.maze23room)!==id",arg=target)
            assert not errors,errors
            print(engine.name,floor,result['enemy']['name'],'PASS',flush=True)
        browser.close()
    finally:
        proc.terminate()
        proc.wait()
