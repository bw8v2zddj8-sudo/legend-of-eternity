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
    env=dict(PATH=os.environ['PATH'],PORT=port,HOOK_OWNER_USERNAME='testadmin',HOOK_OWNER_USER_ID='16')
    from h_fixture import setup
    setup(tmp,env)
    def start():
        proc=subprocess.Popen(['node','server/index.js'],cwd=tmp,env=env,stdout=subprocess.PIPE)
        assert b'listening' in proc.stdout.readline()
        return proc
    proc=start()
    try:
        browser=pw.chromium.launch(executable_path='/usr/bin/chromium')
        password=secrets.token_hex(10)
        import json
        races=json.loads(subprocess.check_output(['node','-p',"JSON.stringify(require('./server/game').RACES)"],cwd=tmp))
        assert len(races)==15
        for i,race in enumerate(races+['専用']):
            if i==9:
                proc.terminate()
                proc.wait()
                proc=start()
            owner=i==15
            user='testadmin' if owner else 'player'+str(i)
            p=browser.new_page(viewport=dict(width=1366,height=768))
            p.set_default_timeout(4500)
            errors=[]
            p.on('pageerror',lambda e:errors.append(str(e)))
            p.route('**/*',lambda r:r.continue_() if r.request.url.startswith(url+'/') else r.abort())
            res=p.request.post(url+'/api/register',data=dict(username=user,password=password))
            assert res.ok,res.text()
            req=p.request
            assert req.post(url+'/api/character',data=dict(name='外見試験',race='人間' if owner else race,job='剣士')).ok
            p.goto(url,wait_until='domcontentloaded')
            p.wait_for_selector('#gameScreen')
            p.evaluate("navigate('status')")
            if owner:
                assert not p.query_selector('#lookEdit')
                src='/art/sd/0.webp?v=42d'
            else:
                look=dict(shape='しずく型',bodyColor='金',core='紅') if race=='スライム' else dict(style='長髪',hair='銀',eye='緑')
                for k,v in look.items():p.select_option('#lookEdit [data-look='+k+']',v)
                src=p.get_attribute('#lookEdit img.sd-sprite','src')
                assert src!=p.get_attribute('.avatar img.sd-sprite','src')
                with p.expect_response('**/api/appearance') as updated:p.click('[data-save-look]')
                assert updated.value.ok
                p.wait_for_function("s=>document.querySelector('.avatar img.sd-sprite').getAttribute('src')===s",arg=src)
                assert look.items()<=req.get(url+'/api/state').json()['character']['appearance'].items()
            p.reload(wait_until='domcontentloaded')
            p.wait_for_selector('#gameScreen')
            p.evaluate("""async expected=>{
              const check=async selector=>{
                const img=document.querySelector(selector+' img.sd-sprite')
                if(!img || img.getAttribute('src')!==expected)throw Error(state.view+' '+selector+' '+img?.src)
                await img.decode()
                if(!img.getBoundingClientRect().width)throw Error('hidden '+selector)
              }
              for(const view of ['home','model','explore','inventory','status','combat','dungeon']){
                navigate(view)
                if(view==='inventory')document.querySelector('.inventory-worn43').open=true
                if(view==='dungeon'){
                  for(let n=0;n<100&&!document.querySelector('.maze23hero');n++)await new Promise(r=>setTimeout(r,20))
                }
                await check('.avatar')
                await check(({inventory:'.worn-preview44',dungeon:'.maze23hero',model:'.gallery-art'})[view]||'#viewContent')
              }
              state.battle={enemy:{name:'灰牙ウルフ',hp:1,maxHp:1}}
              navigate('combat')
              await check('.battle-player')
              state.battle=null
            }""",src)
            for width,height in [(320,568),(844,390)]:
                    p.set_viewport_size(dict(width=width,height=height))
                    for view in ['explore','inventory']:
                        p.evaluate('v=>navigate(v)',view)
                        if view=='inventory':p.evaluate("document.querySelector('.inventory-worn43').open=true")
                        img=p.locator('#viewContent img.sd-sprite').first
                        img.wait_for(state='visible')
                        bounds=img.bounding_box()
                        assert bounds['x']>=-1 and bounds['x']+bounds['width']<=width+1,(race,width,view,bounds)
            p.evaluate("navigate('explore')")
            with p.expect_response('**/api/battle') as battle:
                p.click('[data-start-battle][data-mode=field]')
            assert battle.value.ok,battle.value.text()
            p.wait_for_selector('.battle-player img.sd-sprite')
            assert p.get_attribute('.battle-player img.sd-sprite','src')==src
            assert not errors,errors
            print(race,src,flush=True)
            p.close()
        browser.close()
    finally:
        proc.terminate()
        proc.wait()
