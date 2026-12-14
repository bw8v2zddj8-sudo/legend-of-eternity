"""Load unapproved individual sprites into the disposable review server."""
import sys, zipfile, json, hashlib, struct
from pathlib import Path
with zipfile.ZipFile(sys.argv[1]) as z:
    if len(z.namelist()) != len(set(z.namelist())): raise ValueError('duplicate archive entry')
    rows=json.loads(z.read('manifest.json')); result=[]; seen=set()
    if len(rows) not in (150,165,180): raise ValueError('candidate count')
    for r in rows:
        job,stage,col=r['job'],r['stage'],r['column']; key=(job,stage,col)
        if key in seen or stage not in (1,2,3) or col not in range(1,6) or r['approved'] is not False or r['branchConfirmed'] is not False: raise ValueError('candidate metadata')
        seen.add(key); name=f'candidates/{job}/{stage}-{col}.png'
        if name!=r['file'] or z.getinfo(name).file_size>4000000: raise ValueError('candidate path')
        data=z.read(name); digest=hashlib.sha256(data).hexdigest()
        if digest!=r['sha256'] or data[:8]!=b'\x89PNG\r\n\x1a\n': raise ValueError('candidate integrity')
        w,h=struct.unpack('>II',data[16:24]); assert 0<w<=2048 and 0<h<=2048
        url='/candidate-'+digest+'.png'; (Path(sys.argv[2])/url[1:]).write_bytes(data)
        result.append(dict(title=f'{job} / 段階{stage} / 列{col}（未承認）',proposedKey=f'candidate-{len(result)}',src=url,rectXYWH=[0,0,w,h],footLocal=[w//2,h-8],height40=h-16,size=[w,h],edgeAlpha=r['originalEdgeAlpha'],candidateStatus=r['status'],possibleBranches=r['possibleBranches']))
    print(json.dumps(result,ensure_ascii=False))
