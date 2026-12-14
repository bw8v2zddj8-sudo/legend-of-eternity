from pathlib import Path
from PIL import Image
import json,csv,subprocess
root=Path(__file__).resolve().parent
spec=json.loads(subprocess.check_output(['node','-p',"JSON.stringify(require('./public/js/aspects').races)"],cwd=root))
with (root/'assets-source/phase2/race-design.csv').open(encoding='utf-8-sig') as f:
    rows=list(csv.reader(f))[1:]
assert len(rows)==len(spec)==15
for race,names,color,shape,detail,wing,trial,*_ in rows:
    assert spec[race]==dict(titles=names.split('/'),color=color,shape=shape,detail=detail,wing=wing,trial=trial)
print('15 CSV records match')
boxes=[]
for name in ('base','awake','true'):
    img=Image.open(root/('server/models/forms/'+name+'.webp'))
    assert img.size==(1360,880) and img.mode=='RGBA'
    a=img.getchannel('A')
    x,y,r,b=a.getbbox()
    assert min(x,y,1360-r,880-b)>0
    if name!='base':
        orig=Image.open(root/('assets-source/phase2/hook-'+name+'.png'))
        assert orig.size==(1536,1536)
        assert orig.getchannel('A').crop((88,524,1448,1404)).tobytes()==a.tobytes()
    body=a.crop((580,0,780,880)).point(lambda v:255 if v>190 else 0).getbbox()
    boxes.append(body)
    print(name,'alpha bounds',a.getbbox(),'center strip y',body[1],body[3],'translucent pixels',sum(a.histogram()[1:255]))
assert all(max(b[k] for b in boxes)-min(b[k] for b in boxes)<=8 for k in (1,3))
