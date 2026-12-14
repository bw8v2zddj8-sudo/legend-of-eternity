import json, hashlib
from pathlib import Path
from PIL import Image
paths=json.loads(Path('PART39_F_paths.json').read_text())
hashes=set()
for p in paths:
    f=Path('public'+p)
    hashes.add(hashlib.sha256(f.read_bytes()).hexdigest())
    with Image.open(f) as im:
        im.load()
        assert 'A' in im.getbands() and im.getchannel('A').getextrema()[0]==0, p
assert len(paths)==len(hashes)==540
print('540 decoded images, unique SHA256, transparent pixels present')
