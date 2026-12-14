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
        engine=getattr(pw,os.getenv('ENGINE','chromium'))
        print(engine.name,flush=True)
        browser=engine.launch(executable_path='/usr/bin/chromium' if engine.name=='chromium' else engine.executable_path)
        password=secrets.token_hex(10)
        pages=[]
        errors=[]
        for i,race in enumerate(['スライム','妖狐族','人間']):
            p=browser.new_page()
            pages.append(p)
            p.set_default_timeout(5000)
            p.on('pageerror',lambda e:errors.append(str(e)))
            p.route('**/*',lambda r:r.continue_() if r.request.url.startswith(url+'/') else r.abort())
            req=p.request
            assert req.get(url+'/api/portrait/1').status==401
            assert req.post(url+'/api/register',data=dict(username=['slimetest','foxtest','testadmin'][i],password=password)).ok
            assert req.post(url+'/api/character',data=dict(name='覚醒試験',race=race,job='剣士',appearance={'core':'紅','shape':'不定形','bodyColor':'紫','hair':'銀'})).ok
            assert req.get(url+'/api/portrait/2').status==(200 if i==2 else 403)
            assert req.post(url+'/api/awakening',data=dict(stage=1,action='start')).status==(403 if i==2 else 400)
        proc.terminate();proc.wait()
        dbfile=Path(tmp)/'data/db.json'
        db=json.loads(dbfile.read_text())
        for u in db['users'][:2]:
            c=u['character']; c['level']=150; c['atk']=10000000; c['maxHp']=c['hp']=10000000
            c['evolution'].update(raceStage=2,jobStage=1)
        dbfile.write_text(json.dumps(db))
        proc=start()
        for i,p in enumerate(pages):
            p.goto(url,wait_until='domcontentloaded')
            p.wait_for_selector('#gameScreen')
            p.evaluate("navigate('abilities')")
            p.wait_for_selector('[data-evo]')
            if i==2:
                assert not p.query_selector('.aspect-panel')
                for form in [1,2,0]:
                    p.evaluate("navigate('status')")
                    with p.expect_response('**/api/form') as response:p.click('[data-form="'+str(form)+'"]')
                    assert response.value.ok
                    path='/api/portrait/'+str(form) if form else '/art/sd/0.webp?v=42d'
                    p.wait_for_function("src=>document.querySelector('.avatar img.sd-sprite').getAttribute('src')===src",arg=path)
                    for width,height in [(1366,768),(390,844),(844,390)]:
                        p.set_viewport_size(dict(width=width,height=height))
                        p.evaluate("navigate('model')")
                        img=p.locator('.gallery-art img.sd-sprite')
                        img.evaluate('x=>x.decode()')
                        assert img.get_attribute('src')==path
                        assert img.evaluate('i=>i.currentSrc').endswith('/api/portrait/'+str(form))
                        box=img.bounding_box()
                        assert box['x']>=-1 and box['x']+box['width']<=width+1,box
                        if width==1366:p.screenshot(clip=box,animations="disabled",path=str(root.parent/('form'+str(form)+'.png')))
                continue
            src=p.get_attribute('.aspect-preview img.sd-sprite','src')
            if i==0:
                p.click('[data-awaken=start]')
                p.wait_for_selector('[data-awaken=finish]')
                assert p.is_disabled('[data-awaken=finish]')
                p.click('.aspect-panel [data-go=explore]')
                with p.expect_response('**/api/battle') as battle:p.click('[data-mode=field]')
                assert battle.value.json()['victory']
                p.click('.trial-summary [data-go=abilities]')
                attempts=[]
                def drop(route):
                    attempts.append(route.request.post_data_json)
                    assert route.fetch().ok
                    route.abort()
                p.route('**/api/awakening',drop)
                p.click('[data-awaken=finish]')
                p.wait_for_selector('.aspect-preview [data-awake="1"]')
                assert p.get_attribute('.aspect-preview img.sd-sprite','src')==src
                assert attempts==[dict(action='finish',stage=1)]
                p.unroute('**/api/awakening',drop)
                p.reload(wait_until='domcontentloaded')
                p.wait_for_selector('.hero-portrait [data-awake="1"]')
                assert p.get_attribute('.hero-portrait img.sd-sprite','src')==src
                p.evaluate("navigate('abilities')")
                p.click('[data-awaken=select][data-step="0"]')
                p.wait_for_selector('.aspect-preview [data-awake="0"]')
            else:
                assert '六尾妖狐' in p.inner_text('.aspect-panel')
                assert '上級剣士' in p.inner_text('.aspect-panel')
                p.evaluate("""()=>{
                   const host=document.querySelector('.aspect-preview .aspect-body')
                   const layer=new Image()
                   layer.className='aspect-layer crest'
                   host.append(layer)
                   layer.src='/art/aspects/missing-test.webp'
                }""")
                p.wait_for_selector('.aspect-preview [data-layer-error=true]')
                assert not p.query_selector('.aspect-preview img.aspect-layer')
                assert p.get_attribute('.aspect-preview img.sd-sprite','src')==src
                for w,h in [(320,568),(844,390),(1366,768)]:
                    p.set_viewport_size(dict(width=w,height=h))
                    p.evaluate("""async()=>{
                      const c=state.character;
                      for(const race of Object.keys(Aspects.races)){
                        c.race=race;
                        for(let n=0;n<=4;n++){
                          c.awakening={active:n,unlocked:4};
                          document.querySelector('.aspect-panel').outerHTML=awakeningPanel(c);
                          const el=document.querySelector('.aspect-panel');
                          await el.querySelector('img.sd-sprite').decode();
                          if(el.getBoundingClientRect().right>innerWidth+1||el.scrollWidth>el.clientWidth+1)throw Error('overflow '+race+' '+innerWidth+' '+el.scrollWidth+'/'+el.clientWidth);
                          if(el.querySelectorAll('.aura').length!==Number(n>0))throw Error('aura '+race);
                        }
                      }
                    }""")
        assert not errors,errors
        print('access, real trial and save, independent titles, private portraits x 3 layouts PASS')
        browser.close()
    finally:
        proc.terminate()
        proc.wait()
