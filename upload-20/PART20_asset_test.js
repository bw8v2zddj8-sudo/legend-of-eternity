const art44Folders={1:'human44',2:'elf44',3:'darkelf44',5:'dwarf44',6:'beast44',7:'dragonkin44',8:'demon44',9:'angel44',10:'fallen44',11:'vampire44',12:'oni44',13:'spirit44',14:'fox44',15:'slime44'};
function sdArt(i,a={},special,form=0,stage=0,race=""){
 const tier=Number(form)>=2||Number(stage)>=3?2:Number(form)>0||Number(stage)>0?1:0;
 if(special||!art44Folders[i])return `/art/sd/${i}${tier?`-awake${tier}`:''}.webp?v=41`;
 const idx=(arr,v,d)=>arr.includes(v)?arr.indexOf(v):d, eyes=['紅','白','蒼','金','緑'];
 const defaults={1:2,2:4,3:0,5:3,6:3,7:3,8:0,9:2,10:0,11:0,12:0,13:4,14:0,15:2};
 const r=idx(eyes,a.eye,defaults[i]),l=idx(eyes,a.leftEye,r),h=idx(['漆黒','銀','金','栗色','蒼'],a.hair,i===3?1:2);
 const folder=i===2&&race==='ハイエルフ'?'highelf44':art44Folders[i];
 const key=i===1?`${h}-${r}-${l}-${idx(['標準','明るい','褐色'],a.skin,0)}`:i===2||i===3?`${h}-${r}-${l}`:i===15?`${idx(['蒼','緑','紅','紫'],a.bodyColor,0)}-${r}-${l}`:`${r}-${l}`;
 return `/art/${folder}/${key}.webp`;
}

const fs=require('fs');let n=0;for(const [i,f] of Object.entries(art44Folders)){for(const folder of (i==2?[f,'highelf44']:[f])){for(const file of fs.readdirSync('public/art/'+folder)){if(!file.endsWith('.webp'))continue;const a=file.slice(0,-5).split('-').map(Number);const eyes=['紅','白','蒼','金','緑'],hair=['漆黒','銀','金','栗色','蒼'];let look={};if([1,2,3].includes(+i)){look={hair:hair[a[0]],eye:eyes[a[1]],leftEye:eyes[a[2]],skin:['標準','明るい','褐色'][a[3]]}}else if(+i===15){look={bodyColor:['蒼','緑','紅','紫'][a[0]],eye:eyes[a[1]],leftEye:eyes[a[2]]}}else{look={eye:eyes[a[0]],leftEye:eyes[a[1]]}}for(const form of [0,1,2]){const got=sdArt(+i,look,false,form,2,folder==='highelf44'?'ハイエルフ':'');if(got!==`/art/${folder}/${file}`)throw Error(got+' != '+file);n++}}}}console.log(n+' path checks passed');for(const f of [0,1,2])console.log(sdArt(0,{},true,f,0,'人間'));