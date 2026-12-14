"""Inspect incoming PNGs. Only explicitly reviewed SHA-256 hashes may enter the game."""
import csv, hashlib, json, sys
from pathlib import Path
from PIL import Image
from collections import Counter
import subprocess, tempfile

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT/'assets-source/phase2/layers'
REVIEW = ROOT/'assets-source/phase2/reviewed.json'
def inspect(path):
    size=512 if path.stem.startswith(('job-','crest-')) else 1536
    with Image.open(path) as im:
        if im.format!='PNG' or im.mode!='RGBA' or im.size!=(size,size) or im.n_frames!=1:
            raise ValueError('PNG/RGBA/size')
        alpha=im.getchannel('A')
        if alpha.getextrema()[1]<64:
            raise ValueError('empty')
        x,y,r,b=alpha.getbbox()
        if min(x,y,size-r,size-b)<int(size*.06):
            raise ValueError('margin')
        return hashlib.sha256(im.tobytes()).hexdigest()

def inventory():
    with (ROOT/'PHASE2_REQUEST.csv').open(encoding='utf-8-sig') as f:
        names=[row['ファイル名'] for row in csv.DictReader(f)]
    if len(set(names))!=65 or len(names)!=65:raise ValueError('invalid request list')
    reviewed=json.loads(REVIEW.read_text()) if REVIEW.exists() else {}
    status={}
    hashes={}
    for name in names:
        path=SOURCE/name
        if not path.is_file():
            status[name]='missing'
            continue
        try:
            digest=inspect(path)
        except (OSError,ValueError) as e:
            status[name]='invalid: '+str(e)
            continue
        if digest in hashes:
            status[hashes[digest]]=status[name]='duplicate'
        else:
            hashes[digest]=name
            status[name]='approved' if reviewed.get(name)==digest else 'review: '+digest
    for path in SOURCE.glob('*.png'):
        if path.name not in status:status[path.name]='unexpected'
    return status

def build(status):
    out=ROOT/'public/art/aspects'
    out.mkdir(parents=True,exist_ok=True)
    approved=[]
    for name,state in status.items():
        if state!='approved':continue
        src=SOURCE/name
        with tempfile.TemporaryDirectory(dir=out) as folder:
            dest=Path(folder)/(src.stem+'.webp')
            subprocess.run(['convert',str(src),'-quality','93','-define','webp:alpha-quality=100',str(dest)],check=True)
            with Image.open(dest) as layer, Image.open(src) as orig:
                if layer.size!=orig.size or layer.getchannel('A').tobytes()!=orig.getchannel('A').tobytes():
                    raise ValueError('alpha mismatch '+name)
            dest.replace(out/dest.name)
        approved.append(src.stem)
    target=ROOT/'public/js/aspect-files.js'
    tmp=target.with_suffix('.tmp')
    tmp.write_text('const aspectFiles = Object.freeze('+json.dumps(approved,ensure_ascii=False)+');\n')
    tmp.replace(target)

if __name__=='__main__':
    status=inventory()
    print(Counter(value.split(':')[0] for value in status.values()))
    if '--list' in sys.argv:print(json.dumps(status,ensure_ascii=False,indent=2))
    if '--build' in sys.argv:
        if not REVIEW.exists() or 'approved' not in status.values():sys.exit('No reviewed layers')
        reviewed=set(json.loads(REVIEW.read_text()))
        if reviewed!={k for k,v in status.items() if v=='approved'}:sys.exit('Review mismatch')
        build(status)
