from pathlib import Path
from playwright.sync_api import sync_playwright
import json,base64
root=Path(__file__).resolve().parents[1]
manifest=json.loads((root/'server/normal-pixel-manifest.json').read_text())
css=(root/'public/css/eternity40.css').read_text()
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':390,'height':844})
 for offset in range(0,len(manifest),45):
  paths=list(manifest)[offset:offset+45]
  tags=''.join('<div class="sd-wrap"><img class="sd-sprite normal-pixel-art" src="data:image/png;base64,'+base64.b64encode((root/'public'/f).read_bytes()).decode()+'"></div>' for f in paths)
  page.set_content('<style>'+css+'</style>'+tags)
  results=page.locator('img').evaluate_all('(imgs)=>Promise.all(imgs.map(async i=>{await i.decode();return [i.naturalWidth,i.naturalHeight,getComputedStyle(i).imageRendering]}))')
  assert all(x==[160,160,'pixelated'] for x in results),offset
 browser.close()
print('675/675 PNG decoded in Chromium; production CSS pixelated verified. Isolated DOM, not full game.')
