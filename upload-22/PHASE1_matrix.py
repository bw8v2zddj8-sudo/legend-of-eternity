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
        p=browser.new_page()
        p.route('**/*',lambda r:r.continue_() if r.request.url.startswith(url+'/') else r.abort())
        assert p.request.post(url+'/api/register',data=dict(username='matrix',password=password)).ok
        assert p.request.post(url+'/api/character',data=dict(name='検証役',race='人間',job='剣士')).ok
        p.goto(url,wait_until='domcontentloaded')
        p.wait_for_selector('#gameScreen')
        # Reuse one real map and catalog. Only appearance varies in this matrix.
        p.evaluate("""async()=>{
          const maze=await api('/api/maze44'), catalog=await api('/api/genesis?offset=0')
          const original=api
          api=async(path,...args)=>path==='/api/maze44'?maze:path.startsWith('/api/genesis?')?catalog:original(path,...args)
        }""")
        paths=[]
        for race in races:
            batch=p.evaluate("""async race=>{
              const c=state.character
              c.race=race
              const results=[]
              const check=async (a,legacy)=>{
                c.appearance=a
                const before=JSON.stringify(a)
                state.battle=null
                navigate('status')
                const el=document.querySelector('#lookEdit')
                const src=el.querySelector('.sd-sprite').getAttribute('src')
                if(Object.keys(changedLook44(el)).length)throw Error('unexpected migration')
                const match=sel=>{
                  const image=document.querySelector(sel+' img.sd-sprite')
                  if(image?.getAttribute('src')!==src)throw Error(JSON.stringify([race,a,sel,src,image?.src]))
                }
                match('.avatar')
                if(legacy){
                  const select=el.querySelector('select')
                  select.selectedIndex=(select.selectedIndex+1)%select.options.length
                  if(Object.keys(changedLook44(el)).join()!==select.dataset.look)throw Error('legacy overwrite')
                  return
                }
                for(const [view,sel] of Object.entries({home:'.hero-portrait',model:'.gallery-art',inventory:'.worn-preview44',explore:'.hero-portrait',combat:'.v32-hero',dungeon:'.maze23hero'})){
                  navigate(view)
                  if(view==='dungeon')await Promise.resolve()
                  match('#viewContent '+sel)
                }
                state.battle={enemy:{name:'灰牙ウルフ',hp:1,maxHp:1}}
                navigate('combat')
                match('.battle-player')
                if(JSON.stringify(c.appearance)!==before)throw Error('mutated')
                results.push(src)
              }
              for(const a of [null,{}, {hair:'栗色',style:'旧',eye:'紅',leftEye:'白'}, {hair:'蒼',eye:'旧',shape:'旧',core:'旧'}])await check(a,true)
              const walk=async (a,keys)=>{
                if(!keys.length)return check(a,false)
                const [k,...rest]=keys
                for(const v of lookOptions[k].slice(0,k==='hair'?3:undefined))await walk({...a,[k]:v},rest)
              }
              await walk({},raceFields(race))
              return results
            }""",race)
            assert len(set(batch))==len(batch)==45
            paths.extend(batch)
            print(race,len(batch),flush=True)
        assert len(set(paths))==675 and set(paths)==set(json.loads((root/'PART41_E_paths.json').read_text()))
        print('675 portraits x 9 locations, 60 legacy cases PASS')
        browser.close()
    finally:
        proc.terminate()
        proc.wait()
