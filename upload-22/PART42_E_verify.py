from PIL import Image
import json, hashlib, subprocess
from pathlib import Path
for test in ('PART40_F_test.js','PART41_E_test.js','PART42_D_test.js'):
    subprocess.run(['node',test],check=True)
paths=json.loads(Path('PART41_E_paths.json').read_text())+['/art/sd/0.webp']
assert len(set(paths))==676
hashes=set()
for p in paths:
    f=Path('public'+p)
    with Image.open(f) as im:
        assert im.convert('RGBA').getchannel('A').getextrema()[0]==0,p
    hashes.add(hashlib.sha256(f.read_bytes()).hexdigest())
assert len(hashes)==676
for f in [*Path('server').glob('*.js'),*Path('public/js').glob('*.js')]:
    subprocess.run(['node','--check',str(f)],check=True)
print('676 image and syntax checks passed')
