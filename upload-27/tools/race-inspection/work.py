"""Validate external sheets and stage for the disposable local viewer only."""
import sys,zipfile,json,hashlib,struct,re
from pathlib import Path
with zipfile.ZipFile(sys.argv[1]) as z:
    dest=Path(sys.argv[2])
    assert len(z.namelist())==len(set(z.namelist()))
    rows=json.loads(z.read('review60.json'))
    seen={}
    for row in rows:
        name=row['sheet']
        if not re.fullmatch(r'(alchemy|work3)/[a-z0-9]+\.png',name):raise ValueError(name)
        if name not in seen:
            info=z.getinfo(name)
            if info.file_size>16000000:raise ValueError(name)
            data=z.read(info)
            if data[:8]!=b'\x89PNG\r\n\x1a\n':raise ValueError(name)
            digest=hashlib.sha256(data).hexdigest()
            file=dest/('job-'+digest+'.png')
            with file.open('xb') as f:f.write(data)
            seen[name]=(digest,struct.unpack('>II',data[16:24]))
        if row['sha256']!=seen[name][0]:raise ValueError(name)
        row['size']=seen[name][1]
        row['src']='/job-'+row['sha256']+'.png'
    print(json.dumps(rows,ensure_ascii=False))
