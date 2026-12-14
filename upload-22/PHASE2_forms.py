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
        password=secrets.token_hex(10)
        for index,name in enumerate(['ordinary','other','testadmin'],1):
            r=pw.request.new_context(base_url=url)
            assert r.post('/api/register',data=dict(username=name,password=password)).ok
            assert r.post('/api/character',data=dict(name='形態試験',race='人間',job='剣士')).ok
            initial=r.get('/api/state').json()['character']
            for form in (1,2,0):
                result=r.post('/api/form',data={'form':form})
                assert result.status==(200 if index==3 else 403)
                saved=r.get('/api/state').json()['character']
                assert saved['appearance']==initial['appearance']
                if index==3:
                    assert saved['form']==form
                    assert r.post('/api/form',data={'form':3}).status==403
                else:assert saved==initial
            assert all(saved[k]==initial[k] for k in ('atk','def','mag','agi','maxHp','maxMp','level','gold','talent'))
            r.dispose()
        print('ordinary 403, privileged 1/2/0 and stat round-trip PASS')
    finally:
        proc.terminate()
        proc.wait()
