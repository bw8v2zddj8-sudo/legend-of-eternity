"""Offline UI contract test. No real login, or storage."""
import json
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
sent, errors = [], []
def route(r):
    path = urlsplit(r.request.url).path
    if path in ['/js/equipment44.js','/js/eternity40.js','/css/eternity40.css','/']:
        return r.fulfill(path=root/'public'/(path.strip('/') or 'index.html'))
    if path.startswith('/art/') and '..' not in path and (root/'public'/path[1:]).is_file():
        return r.fulfill(path=root/'public'/path[1:])
    if path == '/api/me':
        return r.fulfill(json={'user':{'username':'test'}})
    if path == '/api/state':
        return r.fulfill(json={'username':'test','character':None,'appearancePrivilege':False})
    if path == '/api/character':
        sent.append(r.request.post_data_json)
        return r.fulfill(status=409,json={'error':'test conflict'})
    r.abort()

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium')
    p = b.new_page()
    p.set_default_timeout(3000)
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.route('**/*',route)
    p.goto('https://game.test/')
    print(errors)
    p.wait_for_selector('#createScreen')
    paths = p.evaluate("""() => {
      const el = document.querySelector('#lookCreate'), paths = []
      const change = (x,i) => { x.selectedIndex=i; x.dispatchEvent(new Event('change',{bubbles:true})) }
      const race = document.querySelector('#race')
      for(let i=0;i<race.length;i++){
        change(race,i)
        const fields=[...el.querySelectorAll('[data-look]')]
        if(fields.length!==3)throw Error(race.value)
        function visit(k){
          if(k===3){paths.push(el.querySelector('.look-preview img').getAttribute('src'));return}
          for(let j=0;j<fields[k].length;j++){change(fields[k],j);visit(k+1)}
        }
        visit(0)
      }
      return paths
    }""")
    expected = set(json.loads((root/'PART41_E_paths.json').read_text()))
    print(len(paths),len(set(paths)),paths[:2])
    assert len(paths)==len(set(paths))==675 and set(paths)==expected
    p.evaluate("""async paths => {
      for(let i=0;i<paths.length;i+=12)await Promise.all(paths.slice(i,i+12).map(async src=>{
        const image=new Image()
        image.src=src
        await image.decode()
      }))
    }""", paths)
    print("Chromium decoded 675 images")
    assert p.locator('#job option').count()==22
    for w,h in [(320,568),(844,390),(1366,768)]:
        p.set_viewport_size(dict(width=w,height=h))
        print(w,p.evaluate('document.documentElement.scrollWidth'))
        assert p.evaluate('document.documentElement.scrollWidth')<=w
    p.fill('#charName','テスト')
    p.select_option('#job','賢者')
    for race,keys in [('スライム','shape bodyColor core'),('人間','hair style eye')]:
        p.select_option('#race',race)
        p.click('#lookCreate [data-look-random]')
        p.click('#lookCreate [data-look-reset]')
        look = p.evaluate("readLook(document.querySelector('#lookCreate'))")
        assert set(look)==set(keys.split())
        with p.expect_response('**/api/character'):
            p.click('#characterForm [type=submit]')
        assert sent[-1]==dict(name='テスト',race=race,job='賢者',appearance=look)
        assert p.is_visible('#createScreen')
    assert len(sent)==2 and not errors,errors
    print('PASS')
    b.close()
