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
    img=p.locator('#lookCreate img')
    retry=p.locator('.look-preview button')
    img.wait_for(state='visible')
    p.fill('#charName','試験者')
    p.focus('#race')
    p.keyboard.press('ArrowDown')
    assert p.input_value('#race')=='エルフ'
    p.keyboard.press('Tab')
    assert p.evaluate("document.activeElement.id")=='job'
    p.keyboard.press('ArrowDown')
    p.select_option('#race','人間')
    img.wait_for(state='visible')
    blocked=[]
    def interrupt(r):
        blocked.append(r.request.url)
        r.abort()
    p.route('**/art/**',interrupt)
    p.select_option('[data-look=style]','長髪')
    retry.wait_for()
    assert blocked and not img.is_visible()
    selected=p.evaluate('readLook(createLook)')
    for w,h in [(390,844),(844,390),(390,844)]:
        p.set_viewport_size(dict(width=w,height=h))
        assert p.evaluate('readLook(createLook)')==selected
        assert p.evaluate('document.documentElement.scrollWidth')<=w
    p.unroute('**/art/**',interrupt)
    retry.focus()
    p.keyboard.press('Enter')
    img.wait_for(state='visible')
    assert img.evaluate('x=>x.naturalWidth>0') and retry.count()==0
    assert p.evaluate('readLook(createLook)')==selected and p.input_value('#charName')=='試験者'
    assert p.evaluate("document.activeElement.matches('.look-preview')")
    # Delay one decode so an older failure arrives after the latest success.
    p.evaluate("""()=>{
      const original=HTMLImageElement.prototype.decode
      HTMLImageElement.prototype.decode=function(){
        HTMLImageElement.prototype.decode=original
        return new Promise((resolve,reject)=>window.failOld=reject)
      }
      const style=document.querySelector('[data-look=style]')
      for(let i=0;i<50;i++){
        style.selectedIndex=i%3
        style.dispatchEvent(new Event('change',{bubbles:true}))
      }
    }""")
    img.wait_for(state='visible')
    p.evaluate('window.failOld()')
    p.wait_for_timeout(400)
    assert img.is_visible() and retry.count()==0 and img.get_attribute('src') in blocked[0]
    assert not p.inner_text('.preview43-status') and not sent and not errors,errors
    print('43-C retry, rotation, keyboard, 50 changes and stale failure PASS')
    b.close()
