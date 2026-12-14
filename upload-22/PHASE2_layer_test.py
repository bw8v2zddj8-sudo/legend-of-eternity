"""Isolated pipeline checks using existing artwork, never registered in the game."""
import tempfile,shutil,json
from pathlib import Path
import PHASE2_layers as L
root=L.ROOT
with tempfile.TemporaryDirectory(dir=root.parent) as tmp:
    L.ROOT=Path(tmp)
    L.SOURCE=L.ROOT/'input'
    L.SOURCE.mkdir()
    L.REVIEW=L.ROOT/'reviewed.json'
    (L.ROOT/'public/js').mkdir(parents=True)
    shutil.copyfile(root/'PHASE2_REQUEST.csv',L.ROOT/'PHASE2_REQUEST.csv')
    assert list(L.inventory().values()).count('missing')==65
    name='wing-human.png'
    file=L.SOURCE/name
    shutil.copyfile(root/'assets-source/phase2/hook-awake.png',file)
    assert L.inventory()[name].startswith('review:')
    L.REVIEW.write_text(json.dumps({name:L.inspect(file)}))
    assert L.inventory()[name]=='approved'
    L.build(L.inventory())
    assert (L.ROOT/'public/art/aspects/wing-human.webp').is_file()
    assert 'wing-human' in (L.ROOT/'public/js/aspect-files.js').read_text()
    shutil.copyfile(file,L.SOURCE/'wing-elf.png')
    shutil.copyfile(file,L.SOURCE/'job-剣士.png')
    status=L.inventory()
    assert status[name]==status['wing-elf.png']=='duplicate'
    assert status['job-剣士.png'].startswith('invalid:')
    shutil.copyfile(root/'assets-source/phase2/hook-true.png',file)
    assert L.inventory()[name].startswith('review:')
    print('isolated conversion, duplicate, size and changed digest PASS')
