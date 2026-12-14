"""Local browser QA only. Never changes bundled assets or game saves."""
from display_grid import *
from playwright.sync_api import sync_playwright
import os,subprocess,json,io
engine=os.getenv('ENGINE','chromium')
root=Path(sys.argv[1]).resolve()
if root.is_relative_to(Path.cwd()):raise ValueError(root)
root.mkdir(parents=True)
proc=subprocess.Popen(['node','review-r03.cjs','--reference'],stdout=subprocess.PIPE)
cache={}
try:
 url=proc.stdout.readline().decode().strip()
 assert url.startswith('http://127.0.0.1:')
 base=url.split('/review')[0]
 with sync_playwright() as pw:
  b=getattr(pw,engine).launch(executable_path='/usr/bin/chromium' if engine=='chromium' else pw.webkit.executable_path)
  p=b.new_page(viewport=dict(width=390,height=844),has_touch=True)
  def route(r):
   u=r.request.url
   if not u.startswith(base+'/'):return r.abort()
   if not u.startswith(base+'/grid-preview/'):return r.continue_()
   key=u.split('/grid-preview/')[1]
   if key not in cache:
    w,h,path=key.split('/',2)
    assert path.startswith(('human44/','maze44/','phantom43/','items43/'))
    src='public/art/'+path
    typ=family(Path(src))
    assert typ in ['actor','maze','effect','small']
    w,h=int(w),int(h)
    assert 0<w<=2000 and 0<h<=2000
    step=1 if typ in ('maze','small') and min(w,h)<70 else 2
    pair=convert(src,w,h,step,root)
    # Keep intrinsic aspect ratio, including when the display is larger than the source.
    with Image.open(src) as orig,Image.open(pair['full' if typ=='effect' else '96']) as pic:
     buf=io.BytesIO()
     pic.resize(orig.size,Image.Resampling.NEAREST).save(buf,format='PNG')
     cache[key]=buf.getvalue()
   r.fulfill(body=cache[key],content_type='image/png')
  p.route('**/*',route)
  p.goto(url);p.check('#base');p.select_option('#race',index=0);p.click('button');p.wait_for_selector('#gameScreen')
  for view in ['home','dungeon','model','abilities','inventory','summon42']:
   p.evaluate('v=>navigate(v)',view);p.wait_for_timeout(600)
   count=p.evaluate(r"""()=>{
    window.stopGrid?.();
    const items=[...document.querySelectorAll('#viewContent img')].filter(e=>/\/art\/(human44\/|maze44\/|phantom43\/(fire|ice|wind|lightning|heal|cosmic)\.webp|items43\/(crystal|ore|relic|scroll|herb|mana|scale|fang|horn)\.webp)/.test(e.src)&&e.clientWidth);
    window.sample=items;const resize=entries=>{
     for(const {target:e} of entries){
      const w=e.clientWidth,h=e.clientHeight;if(!w||!h)continue;
      const path='/grid-preview/'+w+'/'+h+'/'+e.dataset.origin;
      if(e.getAttribute('src')!==path){e.style.imageRendering='pixelated';e.src=path}
     }
    };
    let pending=0;
    const update=()=>{if(!pending)pending=requestAnimationFrame(()=>{pending=0;resize(items.map(target=>({target})))})};
    const ro=new ResizeObserver(update);
    addEventListener('resize',update);
    window.stopGrid=()=>{ro.disconnect();cancelAnimationFrame(pending);removeEventListener('resize',update);for(const e of items)e.removeEventListener('load',update)};
    for(const e of items){e.dataset.origin=e.src.split('/art/')[1].split('?')[0];e.loading='eager';e.addEventListener('load',update);ro.observe(e)}
    resize(items.map(target=>({target})));return items.length
   }""")
   for w,h in [(390,844),(844,390),(390,844),(1366,768)]:
    p.set_viewport_size(dict(width=w,height=h))
    for _ in range(100):
     p.wait_for_timeout(150)
     ok=p.evaluate("""()=>sample.every(e=>e.complete&&e.naturalWidth&&e.getAttribute('src')==='/grid-preview/'+e.clientWidth+'/'+e.clientHeight+'/'+e.dataset.origin)""")
     if ok:break
    print(engine,view,w,count,ok,flush=True)
    if not ok:print(p.evaluate("sample.filter(e=>!e.complete||!e.naturalWidth||!e.src.includes(e.clientWidth+'/'+e.clientHeight)).slice(0,2).map(e=>[e.outerHTML,e.clientWidth,e.clientHeight])"))
    assert ok
    if w==844:p.screenshot(path=str(root/(view+'.jpg')),quality=72)
  b.close()
finally:
 proc.terminate();proc.wait()
