from PIL import Image
from pathlib import Path
import json,hashlib
root=Path(__file__).resolve().parents[1]
original=json.loads((root/'server/normal-art-manifest.json').read_text())
manifest=root/'server/normal-pixel-manifest.json'
old=json.loads(manifest.read_text()); result={}; report=[]
for p in old:
 src=str(Path(p).with_suffix('.webp'))
 assert src in original,src
 raw=(root/'public'/src).read_bytes(); assert hashlib.sha256(raw).hexdigest()==original[src]
 im=Image.open(root/'public'/src).convert('RGBA'); b=im.getchannel('A').getbbox(); assert b
 sprite=im.crop(b); race=p.split('/')[1]; target={'slime44':84,'dwarf44':116}.get(race,140)
 scale=min(target/sprite.height,144/sprite.width)
 sprite=sprite.resize((max(1,round(sprite.width*scale)),max(1,round(sprite.height*scale))),Image.Resampling.NEAREST)
 canvas=Image.new('RGBA',(160,160)); canvas.paste(sprite,((160-sprite.width)//2,152-sprite.height))
 dest=root/'public'/p; canvas.save(dest,optimize=True); result[p]=hashlib.sha256(dest.read_bytes()).hexdigest()
 report.append({'path':p,'source':src,'source_bbox':b,'output_bbox':canvas.getchannel('A').getbbox(),'source_edge_contact':b[0]==0 or b[1]==0 or b[2]==im.width or b[3]==im.height})
manifest.write_text(json.dumps(result,indent=2)+'\n'); (root/'normal-sprite-layout-report.json').write_text(json.dumps(report,indent=2)+'\n')
print(len(report))
