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
        for name in os.getenv("ENGINES","chromium,firefox,webkit").split(","):
            engine=getattr(pw,name)
            args={'executable_path':'/usr/bin/chromium'} if engine.name=='chromium' else {}
            if engine.name=='webkit':args['executable_path']=engine.executable_path
            browser=engine.launch(timeout=15000,**args)
            for mobile in [False,True]:
                size=dict(width=320,height=568) if mobile else dict(width=1366,height=768)
                p=browser.new_page(viewport=size,has_touch=mobile,is_mobile=mobile and engine.name!='firefox')
                p.set_default_timeout(7000)
                errors=[]
                p.on('pageerror',lambda err:errors.append(str(err)))
                p.route('**/*',lambda r:r.continue_() if r.request.url.startswith(url+'/') else r.abort())
                if mobile:p.add_init_script("Object.defineProperty(AbortSignal,'timeout',{value:undefined})")
                user=engine.name+str(int(mobile))
                assert p.request.post(url+'/api/register',data=dict(username=user,password=secrets.token_hex(10))).ok
                p.goto(url,wait_until='domcontentloaded')
                submit='#characterForm button[type=submit]'
                activate=p.tap if mobile else p.click
                activate(submit)
                assert p.evaluate("document.querySelector('#charName').validity.valueMissing")
                assert p.evaluate("""async()=>{
                  try{await timedRequest('/api/state','GET',undefined,0)}
                  catch(e){return e.name==='AbortError'}
                  return false
                }""")
                p.fill('#charName','旅の冒険者')
                p.select_option('#race','ダークエルフ')
                p.select_option('#job','精霊術師')
                p.select_option('[data-look=style]','長髪')
                p.locator('#lookCreate img').wait_for(state='visible')
                for w,h in ([(320,568),(320,275),(568,320),(844,390),(390,844)] if mobile else [(1366,768),(761,600),(601,800)]):
                    p.set_viewport_size(dict(width=w,height=h))
                    p.focus('#charName')
                    assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"),(engine.name,w)
                    assert p.input_value('#charName')=='旅の冒険者'
                    assert p.input_value('[data-look=style]')=='長髪'
                    if mobile:
                        assert p.evaluate("parseFloat(getComputedStyle(document.querySelector('#charName')).fontSize)>=16")
                    assert p.evaluate("""()=>[...document.querySelectorAll('#characterForm input,#characterForm select,#characterForm button')].every(x=>{
                      const r=x.getBoundingClientRect()
                      return r.left>=0&&r.right<=innerWidth+1&&r.height>=43.9
                    })"""),(engine.name,w)
                activate(submit)
                p.wait_for_selector('#skipTutorial42')
                activate('#skipTutorial42')
                p.wait_for_selector('#startTutorial42')
                p.reload(wait_until='domcontentloaded')
                p.wait_for_selector('#gameScreen')
                c=p.request.get(url+'/api/state').json()['character']
                assert (c['name'],c['race'],c['job'],c['appearance']['style'])==('旅の冒険者','ダークエルフ','精霊術師','長髪')
                assert not errors,errors
                print(user,'PASS',flush=True)
                p.close()
            browser.close()
    finally:
        proc.terminate()
        proc.wait()
