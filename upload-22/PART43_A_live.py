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
        cases=[('normal','人間',dict(hair='銀',style='長髪',eye='蒼')),('slimetest','スライム',dict(shape='不定形',bodyColor='金',core='紅')),('testadmin','人間',{})]
        for user,race,look in cases:
            p=browser.new_page()
            p.set_default_timeout(5000)
            p.route('**/*',lambda r:r.continue_() if r.request.url.startswith(url+'/') else r.abort())
            for model_path in ['/models/hook.vrm','/server/models/hook.vrm']:
                assert p.request.get(url+model_path).status==404
            res=p.request.post(url+'/api/register',data=dict(username=user,password=password))
            assert res.ok,res.text()
            p.goto(url,wait_until='domcontentloaded')
            p.fill('#charName','試験者')
            p.select_option('#race',race)
            for key,value in look.items():p.select_option('[data-look='+key+']',value)
            with p.expect_response('**/api/character') as response:p.click('#characterForm [type=submit]')
            assert response.value.status==201,response.value.text()
            p.wait_for_selector('#gameScreen')
            print(user,'created')
            p.close()
        proc.terminate()
        proc.wait()
        proc=start()
        for user,race,look in cases:
            req=pw.request.new_context(base_url=url)
            assert req.post('/api/login',data=dict(username=user,password=password)).ok
            state=req.get('/api/state').json()
            c=state['character']
            assert state['appearancePrivilege']==(user=='testadmin')
            assert c['race']==race and look.items()<=c['appearance'].items()
            if user=='testadmin':
                assert c['originVersion']==14
                assert req.post('/api/appearance',data={}).status==400
            print(user,'reload PASS')
            req.dispose()
        browser.close()
    finally:
        proc.terminate()
        proc.wait()
