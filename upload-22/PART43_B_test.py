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
    def look():
        return p.evaluate("readLook(document.querySelector('#lookCreate'))")
    races=p.locator('#race option').all_text_contents()
    defaults, draft={},{}
    for race in races:
        p.select_option('#race',race)
        defaults[race]=look()
        for k in defaults[race]:
            p.select_option('[data-look='+k+']',index=1)
        draft[race]=look()
    for race in reversed(races):
        p.select_option('#race',race)
        assert look()==draft[race]
        field=p.query_selector('[data-look]')
        p.select_option('#job','賢者')
        assert field.evaluate('x=>x.isConnected') and look()==draft[race]
        assert '賢者' in p.inner_text('#lookCreate strong')
        p.click('[data-look-reset]')
        assert look()==defaults[race]
        p.select_option('#job','剣士')
    p.fill('#charName','前の名前')
    p.select_option('#race','スライム')
    p.select_option('[data-look=core]','紅')
    p.select_option('#race','人間')
    p.evaluate('refresh()')
    assert not p.input_value('#charName')
    p.select_option('#race','スライム')
    assert look()==defaults['スライム']
    p.select_option('#race','エルフ')
    for w,h in [(320,568),(390,844),(568,320),(601,800),(844,390),(1366,768)]:
        p.set_viewport_size(dict(width=w,height=h))
        assert p.evaluate('document.documentElement.scrollWidth')<=w
        preview=p.locator('.look-preview').bounding_box()
        racebox=p.locator('#race').bounding_box()
        assert preview['y']+preview['height']<=racebox['y']+1 if w<500 else preview['x']+preview['width']<=racebox['x']+1
        assert look()==defaults['エルフ']
        p.evaluate("document.querySelector('.look-preview img').decode()")
        p.locator('#createScreen').screenshot(path='../layout'+str(w)+'.png')
    print('15 race drafts, defaults, job, session and 6 layouts PASS')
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
