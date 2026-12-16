from pathlib import Path
import json,hashlib,subprocess,os,time,urllib.request
root=Path(__file__).resolve().parents[1]
manifest=json.loads((root/'server/normal-pixel-manifest.json').read_text())
base='http://127.0.0.1:18743'
p=subprocess.Popen(['node','server/index.js'],cwd=root,env={**os.environ,'PORT':'18743','NODE_ENV':'test','DATABASE_URL':'','LOE_ART_REVIEW':'','LOE_LOCAL_PLAY':''},stdout=subprocess.DEVNULL)
try:
 for _ in range(100):
  try:
   with urllib.request.urlopen(base+'/api/version') as r: version=json.load(r)
   break
  except OSError: time.sleep(.1)
 else: raise RuntimeError('server not ready')
 assert not version['reviewArt'] and not version['localPlay']
 from PIL import Image
 from io import BytesIO
 from concurrent.futures import ThreadPoolExecutor
 def check(item):
  path,digest=item
  for ext in ('.png','.webp'):
   name=path.removesuffix('.png')+ext
   with urllib.request.urlopen(base+'/'+name) as r:
    data=r.read(); assert r.status==200
   if ext=='.png':
    assert hashlib.sha256(data).hexdigest()==digest
    png=Image.open(BytesIO(data)).convert('RGBA'); assert png.size==(160,160)
   else:
    webp=Image.open(BytesIO(data)).convert('RGBA'); assert webp.tobytes()==png.tobytes()
 with ThreadPoolExecutor(max_workers=8) as pool: list(pool.map(check,manifest.items()))
 print(f'{len(manifest)*2}/{len(manifest)*2} HTTP responses passed; PNG hashes and PNG/WebP pixel equality verified. Chromium direct HTTP blocked by environment; no gameplay validation.')

finally:
 p.terminate();p.wait(timeout=10)
