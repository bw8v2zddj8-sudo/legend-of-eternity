import sys,zipfile,json,hashlib,struct,re,io
from PIL import Image
from pathlib import Path
with zipfile.ZipFile(sys.argv[1]) as z:
 rows=json.loads(z.read('manifest.json')); out=[]; seen=set()
 for r in rows:
  if r['kind'] not in ('race','awakening','job'): raise ValueError('kind')
  name=r['path']; data=z.read(name); digest=hashlib.sha256(data).hexdigest()
  if name in seen or r['approved'] is not False or digest!=r['sha256'] or data[:8]!=b'\x89PNG\r\n\x1a\n': raise ValueError('integrity')
  seen.add(name); w,h=struct.unpack('>II',data[16:24]); assert 0<w<=2048 and 0<h<=2048
  with Image.open(io.BytesIO(data)) as im:
   alpha=im.convert('RGBA').getchannel('A'); box=alpha.point(lambda a: 255 if a>=32 else 0).getbbox()
  if not box or list(r['size'])!=[w,h]: raise ValueError('empty or mismatched image')
  l,t,rr,b=box; height=b-t
  url='/legacy-'+digest+'.png'; (Path(sys.argv[2])/url[1:]).write_bytes(data)
  out.append(dict(title='旧原画・未承認 / '+name,proposedKey='legacy-'+str(len(out)),src=url,rectXYWH=[0,0,w,h],footLocal=[(l+rr)/2,b],height40=height,alphaBounds=list(box),kind=r['kind'],size=[w,h],edgeAlpha=max(r['alpha']),candidateStatus='旧原画・不透明領域基準（足元未確認）',possibleBranches=[]))
 if len(out)!=123: raise ValueError('count')
 print(json.dumps(out,ensure_ascii=False))
