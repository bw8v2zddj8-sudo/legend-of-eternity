from pathlib import Path
from PIL import Image
import numpy as np
from scipy import ndimage
import json,hashlib
root=Path(__file__).parent/'human-review'
manifest=json.loads((root/'manifest.json').read_text())
assert sorted(r['file'] for r in manifest)==sorted(f'{a}-{i:02}.png' for a in ('walk','run','guard') for i in range(1,5))
data={}
for r in manifest:
 p=root/r['file'];im=Image.open(p)
 assert hashlib.sha256(p.read_bytes()).hexdigest()==r['sha256'] and list(im.size)==r['size'] and im.mode=='RGBA'
 alpha=np.array(im.getchannel('A'))
 mask=alpha>=128;labels,n=ndimage.label(mask,np.ones((3,3)))
 main=labels==np.bincount(labels.ravel())[1:].argmax()+1
 y,x=np.where(main)
 left,right,top,foot=map(int,(x.min(),x.max()+1,y.min(),y.max()+1))
 center=(left+right)/2
 data[p.name]=dict(width=im.width,height=im.height,center=center,crown=top,ground=foot,
  outer=int((mask&~main).sum()),edge=int(sum(np.count_nonzero(a>=128) for a in [alpha[:,0],alpha[:,-1],alpha[0],alpha[-1]])))
 print(p.name,data[p.name])
(root/'guides.json').write_text(json.dumps(data,indent=2))
