from pathlib import Path
from PIL import Image
import json, hashlib, sys
root=Path(sys.argv[1]); rows=json.loads((root/'anchors-candidate.json').read_text()); result=[]
for g in rows:
 p=root/g['file']; assert hashlib.sha256(p.read_bytes()).hexdigest()==g['sha256']; im=Image.open(p).convert('RGBA'); assert list(im.size)==g['size']; a=g['anchors']; n=a['neck']; s=a['shoulderL']; t=a['shoulderR']; r=a['root'];
 # Geometry-only proposals. Never treat alpha as anatomical approval.
 points={'head':[round(n[0]+(n[0]-r[0])*.15),round(n[1]-(r[1]-n[1])*.85)],'chest':[round((s[0]+t[0]+n[0])/3),round((s[1]+t[1]+r[1])/3)]}
 entries={}
 for k,v in points.items():
  x,y=v; alpha=im.getpixel((x,y))[3] if 0<=x<im.width and 0<=y<im.height else 0
  entries[k]={'point':v,'alpha':alpha,'status':'geometry-only' if alpha>=128 else 'transparent-review'}
 # Ear is estimated on screen-left; relic uses a provisional waist mount.
 for k,v in {'ear':[round(n[0]+(t[0]-n[0])*.8),round(n[1]-(r[1]-n[1])*.25)],'relic':[round((r[0]+a['hipL'][0])/2),round((r[1]+a['hipL'][1])/2)]}.items():
  x,y=v; alpha=im.getpixel((x,y))[3] if 0<=x<im.width and 0<=y<im.height else 0
  entries[k]={'point':v,'alpha':alpha,'status':'geometry-only' if alpha>=128 else 'transparent-review'}
 result.append({'file':g['file'],'sha256':g['sha256'],'equipmentProposals':entries,'approved':False})
print(json.dumps(result,ensure_ascii=False,indent=2))
