"""Offline candidates. Only reviewed path families, never write into game."""
from pathlib import Path
import hashlib,math,csv,sys
from PIL import Image,ImageStat,ImageChops
effects={'fire','ice','heal','wind','lightning','cosmic'}
small={'crystal','herb','mana','ore','relic','scroll','scale','fang','horn'}
def family(p):
 folder=p.parts[2]
 if folder=='monsters43' and p.stem not in ('guardian','slime'):return 'monster'
 if folder=='items43' and p.stem in small:return 'small'
 if folder=='phantom43' and p.stem in effects:return 'effect'
 if folder=='maze44':return 'maze'
 if folder=='motion43':return 'back'
 if folder.endswith('44') and folder!='maze44':return 'actor'
def quant(im,palette=None):
 rgb=im.convert('RGB')
 indexed=rgb.quantize(colors=96,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE) if palette is None else rgb.quantize(palette=palette,dither=Image.Dither.NONE)
 out=indexed.convert('RGB');out.putalpha(im.getchannel('A'))
 return out
def convert(p,w,h,dot,root):
 p=Path(p);root=Path(root).resolve()
 if not p.resolve().is_relative_to(Path('public/art').resolve()) or p.parts[:2]!=('public','art') or '..' in p.parts or root.is_relative_to(Path.cwd()):raise ValueError(p)
 kind=family(p)
 if kind is None or dot not in ([2,3] if kind in ('actor','back') else [1,2] if kind in ('maze','small') else [2]):raise ValueError(p)
 with Image.open(p) as src:
  ratio=(max if kind=='back' else min)(w/src.width,h/src.height)
  size=tuple(max(1,round(x*ratio/dot)) for x in src.size)
  seq=[];times=[]
  for i in range(src.n_frames):
   src.seek(i);im=src.convert('RGBA')
   low=im.convert('RGBa').resize(size,Image.Resampling.BOX).convert('RGBA')
   seq.append(low);times.append(src.info.get('duration',0))
  palette=None
  if len(seq)>1:
   sheet=Image.new('RGB',(96,54*len(seq)))
   for i,x in enumerate(seq):sheet.paste(x.resize((96,54)),(0,54*i))
   palette=sheet.quantize(colors=96)
  variants={}
  for mode in ['full','96']:
   frames=[]
   for i,low in enumerate(seq):
    img=low if mode=='full' else quant(low,palette)
    if kind=='effect':
     img=img.resize(src.size,Image.Resampling.NEAREST)
     img.putalpha(im.getchannel('A'))
    frames.append(img)
   path=root/mode/f'{w}x{h}-{dot}'/p.relative_to('public/art')
   path.parent.mkdir(exist_ok=True,parents=True)
   if len(frames)==1:path=path.with_suffix('.png')
   with path.open('xb') as f:
    if len(frames)==1:frames[0].save(f,format='PNG')
    else:frames[0].save(f,format='WEBP',lossless=True,method=1,save_all=True,append_images=frames[1:],loop=src.info['loop'],duration=times)
   with Image.open(path) as check:
    assert check.n_frames==len(seq)
    for i,x in enumerate(frames):
     check.seek(i);q=check.convert('RGBA')
     assert q.size==x.size and q.getchannel('A').tobytes()==x.getchannel('A').tobytes()
     if len(seq)>1:assert check.info['duration']==times[i] and check.info['loop']==src.info['loop']
   variants[mode]=path,frames
  err=0
  for a,b in zip(variants['full'][1],variants['96'][1]):
   assert a.getchannel('A').tobytes()==b.getchannel('A').tobytes()
   err+=sum(ImageStat.Stat(ImageChops.difference(a.convert('RGB'),b.convert('RGB')),a.getchannel('A')).mean)/3
  with (root/'manifest.csv').open('a') as f:csv.writer(f).writerow([p,kind,w,h,dot,*size,round(src.width*ratio/size[0],3),len(seq),round(err/len(seq),3),* [v[0].relative_to(root) for v in variants.values()]])
  return {m:v[0] for m,v in variants.items()}
if __name__=='__main__':
 root=Path(sys.argv[1]).resolve()
 if root.is_relative_to(Path.cwd()):raise ValueError(root)
 root.mkdir(parents=True)
 for p in sorted(Path('public/art').rglob('*.webp')):
  k=family(p)
  if k in ['small','maze','effect','monster']:
   w,h={'small':(32,32),'maze':(90,68),'effect':(96,96),'monster':(328,333)}[k]
   convert(p,w,h,2,root)
   if k in ['small','maze']:convert(p,w,h,1,root)
