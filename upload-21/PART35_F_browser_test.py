from playwright.sync_api import sync_playwright
from pathlib import Path
import subprocess
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(Path(__file__).resolve().parent/'public')))
Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']); page=b.new_page(); errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.route('**/api/**',lambda r:r.fulfill(status=401,content_type='application/json',body='{}'))
 
 def local(r):
  from urllib.parse import urlparse
  import mimetypes
  path=Path('public')/(urlparse(r.request.url).path.lstrip('/') or 'index.html')
  if '/api/' in r.request.url: r.fulfill(status=401,content_type='application/json',body='{}')
  elif path.is_file(): r.fulfill(path=str(path.resolve()),content_type=mimetypes.guess_type(path)[0] or 'application/octet-stream')
  else: r.fulfill(status=404,body='')
 page.route('https://game.test/**',local)
 page.goto('https://game.test/');page.evaluate("show('createScreen')")
 paths=set()
 for race in ['エルフ','ハイエルフ','ダークエルフ']:
  page.select_option('#race',label=race)
  assert page.locator('#lookCreate select').count()==3
  for style in ['短髪','長髪','束ね髪']:
   for hair in ['漆黒','銀','金']:
    for eye in ['紅','白','蒼','金','緑']:
     for k,v in [('style',style),('hair',hair),('eye',eye)]:page.select_option('#lookCreate [data-look='+k+']',label=v)
     img=page.locator('#lookCreate .look-preview img');src=img.get_attribute('src');img.evaluate('(im)=>im.decode()');assert src not in paths,src;paths.add(src)
  page.locator('#lookCreate [data-look-reset]').click();assert page.locator('#lookCreate [data-look=style]').input_value()=='短髪'
 assert not errors,errors
 print(f'{len(paths)} unique browser preview images decoded; reset passed; no page errors')
 b.close()
server.shutdown()
