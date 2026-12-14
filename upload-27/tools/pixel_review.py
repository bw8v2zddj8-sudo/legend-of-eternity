"""Run from game root. Outputs must be new folders outside game. Pillow >=10."""
import argparse,csv,hashlib,re,collections
from pathlib import Path
from PIL import Image,ImageChops,ImageStat
P=Path
root=P.cwd().resolve()
ap=argparse.ArgumentParser()
ap.add_argument('out',type=P)
ap.add_argument('--grid',type=int,nargs='+',default=[2,3])
ap.add_argument('--batch',type=P,help='one relative path per line')
args=ap.parse_args()
out=args.out.resolve()
if out.is_relative_to(root) or not all(1<=x<=32 for x in args.grid):ap.error('external output, grid 1..32')
out.mkdir(parents=True,exist_ok=False)
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
images=sorted(p for p in P('.').rglob('*') if p.suffix.lower() in ('.webp','.png','.gif','.jpeg','.jpg','.avif','.svg') and not p.is_symlink())
refs={}
for base in ('public','server'):
 for p in P(base).rglob('*'):
  if p.suffix in ('.js','.cjs','.css','.html','.json'):
   refs[str(p)]=p.read_text()
hashes=collections.defaultdict(list)
for p in images:hashes[sha(p)].append(p)
with (out/'images.csv').open('w',newline='') as f:
 w=csv.writer(f);w.writerow('path sha256 width height frames alpha class literal_path_sources possible_dynamic_sources duplicate_of'.split())
 for p in images:
  with Image.open(p) as im:
   im.load()
   key=str(p).removeprefix('public/')
   direct=[s for s,t in refs.items() if key in t]
   hints=[s for s,t in refs.items() if s not in direct and (p.parts[2] in t or (p.parts[2]=='aspects' and p.stem in t))] if len(p.parts)>2 else []
   tag='archive' if p.parts[0] in ['development','assets-source'] else 'private' if p.parts[0]=='server' else 'literal' if direct else 'dynamic?' if hints else 'unresolved'
   h=sha(p);first=hashes[h][0]
   w.writerow([p,h,*im.size,im.n_frames,'A' in im.getbands(),tag,';'.join(direct),';'.join(hints),first if first!=p else ''])
with (out/'missing.txt').open('w') as f:
 for s,t in refs.items():
  for x in sorted(set(re.findall(r'/art/[a-zA-Z0-9_./-]+\.(?:webp|png|gif|jpg)',t))):
   if not P('public'+x).is_file():print(s,x,file=f)
samples=['human44/long/silver-blue','items43/sword','items43/body','items43/potion','monsters43/slime','monsters43/guardian','phantom43/dragon-0','phantom43/fire','maze44/corridor','motion43/field']
batch=[P(s) for s in args.batch.read_text().splitlines() if s] if args.batch else [P('public/art/'+s+'.webp') for s in samples]
if not set(batch)<=set(images) or len(set(batch))!=len(batch):raise ValueError('invalid paths')
def box(im):return im.getchannel('A').point(lambda v:255 if v>=128 else 0).getbbox()
def pixel(im,k):
 if k==1:return im.copy()
 # Pad right/bottom only. Preserve origin and a uniform integer grid.
 w,h=im.size
 pad=Image.new('RGBA',(w+(-w)%k,h+(-h)%k))
 pad.paste(im)
 if pad.width>w:pad.paste(im.crop((w-1,0,w,h)).resize((pad.width-w,h)),(w,0))
 if pad.height>h:pad.paste(pad.crop((0,h-1,pad.width,h)).resize((pad.width,pad.height-h)),(0,h))
 small=pad.convert('RGBa').resize((pad.width//k,pad.height//k),Image.Resampling.BOX)
 return small.convert('RGBA').resize(pad.size,Image.Resampling.NEAREST).crop((0,0,w,h))
with (out/'metrics.csv').open('w',newline='') as f:
 w=csv.writer(f);w.writerow('source step size alpha_MAE RGB_MAE_on_gray box_before box_after foot_shift edge_leaks sha256'.split())
 for p in batch:
  with Image.open(p) as src:
   if src.n_frames>1:
    if src.format!='WEBP':raise ValueError('unsupported animation')
    frames=[];times=[]
    for i in range(src.n_frames):
     src.seek(i);frames.append(src.convert('RGBA'));times.append(src.info['duration'])
    for k in sorted(set(args.grid)):
     dst=out/str(k)/p
     dst.parent.mkdir(parents=True,exist_ok=True)
     seq=[pixel(x,k) for x in frames]
     seq[0].save(dst,save_all=True,append_images=seq[1:],duration=times,loop=src.info['loop'],lossless=True,method=1)
     with Image.open(dst) as chk:
      assert chk.n_frames==len(seq) and chk.info['loop']==src.info['loop']
      for i,x in enumerate(seq):
       chk.seek(i);y=chk.convert('RGBA')
       assert chk.info['duration']==times[i] and x.size==y.size and x.tobytes()==y.tobytes()
     with (out/'animation.txt').open('a') as log:print(p,k,len(seq),times,src.info['loop'],sha(dst),file=log)
    continue
   im=src.convert('RGBA')
  gray=Image.new('RGBA',im.size,(96,96,96,255))
  for k in sorted(set(args.grid)):
   dst=out/str(k)/p.with_suffix(p.suffix+'.png')
   dst.parent.mkdir(parents=True,exist_ok=True)
   q=pixel(im,k)
   q.save(dst)
   with Image.open(dst) as check:assert check.size==im.size and check.tobytes()==q.tobytes()
   a,b=box(im),box(q)
   diff=ImageChops.difference(im.getchannel('A'),q.getchannel('A'))
   rgb=ImageChops.difference(Image.alpha_composite(gray,im),Image.alpha_composite(gray,q))
   leaks=ImageChops.multiply(im.getchannel('A').point(lambda v:255 if not v else 0),q.getchannel('A')).histogram()
   w.writerow([p,k,im.size,round(ImageStat.Stat(diff).mean[0],3),round(sum(ImageStat.Stat(rgb).mean[:3])/3,3),a,b,b[3]-a[3] if a and b else '',sum(leaks[128:]),sha(dst)])
