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
    def start():
        proc=subprocess.Popen(['node','server/index.js'],cwd=tmp,env=env,stdout=subprocess.PIPE)
        assert b'listening' in proc.stdout.readline()
        return proc
    proc=start()
    try:
        browser=pw.chromium.launch(executable_path='/usr/bin/chromium')
        password=secrets.token_hex(10)
        import json
        p=browser.new_page()
        p.set_default_timeout(5000)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.route('**/*',lambda r:r.continue_() if r.request.url.startswith(url+'/') else r.abort())
        auth=dict(username='normal',password=password)
        assert p.request.post(url+'/api/register',data=auth).ok
        p.goto(url,wait_until='domcontentloaded')
        p.fill('#charName','保存試験')
        p.select_option('#job','賢者')
        p.select_option('[data-look=hair]','銀')
        sent=[]
        def interrupt(route):
            sent.append(route.request.post_data_json)
            if len(sent)==2:
                assert route.fetch().status==201
            route.abort()
        p.route('**/api/character',interrupt)
        p.evaluate("""()=>{
          const form=document.querySelector('#characterForm')
          for(let i=0;i<10;i++)form.requestSubmit()
          if(!form.querySelector('[type=submit]').disabled)throw Error('unlocked')
        }""")
        p.wait_for_selector('#characterForm:not([aria-busy]) button[type=submit]:enabled')
        assert len(sent)==1 and p.input_value('#charName')=='保存試験'
        assert p.input_value('#job')=='賢者' and p.input_value('[data-look=hair]')=='銀'
        assert not p.request.get(url+'/api/state').json()['character']
        p.click('#characterForm button[type=submit]')
        p.wait_for_selector('#gameScreen')
        assert len(sent)==2 and sent[0]==sent[1] and not errors,errors
        assert p.request.post(url+'/api/character',data=sent[0]).status==409
        print('10 submits, interrupted write, lost response and duplicate rejection PASS')
        p.close()
        for name,race in [('slimetest','スライム'),('testadmin','人間')]:
            req=pw.request.new_context(base_url=url)
            assert req.post('/api/register',data=dict(username=name,password=password)).ok
            assert req.post('/api/character',data=dict(name='確認用',job='剣士',race=race)).ok
            req.dispose()
        proc.terminate()
        proc.wait()
        file=Path(tmp)/'data/db.json'
        db=json.loads(file.read_text())
        for u in db['users']:
            u['character']['appearance'].update(skin='褐色',leftEye='緑',legacy='旧項目')
        file.write_text(json.dumps(db))
        proc=start()
        for u in db['users']:
            req=pw.request.new_context(base_url=url)
            assert req.post('/api/login',data=dict(username=u['username'],password=password)).ok
            before=req.get('/api/state').json()
            owner=u['username']=='testadmin'
            assert before['appearancePrivilege']==owner
            c=before['character']
            patch={'core':'紅'} if c['race']=='スライム' else {'style':'束ね髪'}
            bad={k:'invalid' for k in patch}
            assert req.post('/api/appearance',data=bad).status==400
            result=req.post('/api/appearance',data=dict(**patch,legacy='変更',atk=1,skin='標準'))
            assert result.status==(400 if owner else 200)
            if not owner:c['appearance'].update(patch)
            assert req.get('/api/state').json()==before
            assert c['appearance']['legacy']=='旧項目'
            req.dispose()
            print(u['username'],'full state including hidden fields and permissions PASS')
        browser.close()
    finally:
        proc.terminate()
        proc.wait()
