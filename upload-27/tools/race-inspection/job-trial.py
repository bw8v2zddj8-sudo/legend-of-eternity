import sys,json,hashlib,io
from pathlib import Path
from PIL import Image
rows=json.load(sys.stdin); dest=Path(sys.argv[1]); result=[]
for r in rows:
    x,y,w,h=r['rectXYWH']; fx,fy=r['footLocal']; scale=64/r['height40']
    source=dest/('job-'+r['sha256']+'.png')
    with Image.open(source) as im:
        crop=im.crop((x,y,x+w,y+h)); out=io.BytesIO(); crop.save(out,format='PNG')
    data=out.getvalue(); digest=hashlib.sha256(data).hexdigest(); target=dest/('inspect-'+digest+'.png')
    if not target.exists(): target.write_bytes(data)
    result.append(dict(key=r['proposedKey'],sha256=digest,bounds=[50-fx*scale,86-fy*scale,w*scale,h*scale]))
print(json.dumps(result,ensure_ascii=False))
