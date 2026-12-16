'use strict';
const FullBody=(()=>{
 const joints=['root','neck','shoulderL','shoulderR','elbowL','elbowR','handL','handR','hipL','hipR','kneeL','kneeR','footL','footR'];
 const slots={main:'handR',off:'handL',head:'head',body:'chest',hands:'handR',waist:'root',legs:'hipL',feet:'footL',cloak:'neck',neck:'neck',ring1:'handL',ring2:'handR',ear:'ear',relic:'relic'};
 const minimum=Object.freeze({idle:1,walk:4,run:4,attack:3,guard:2,magic:3,skill:3,potion:3,awaken:3});
 const sequence=Object.keys(minimum),loops=['idle','walk','run'];
 const links=[['neck','root'],...['L','R'].flatMap(s=>[['shoulder'+s,'elbow'+s],['elbow'+s,'hand'+s],['hip'+s,'knee'+s],['knee'+s,'foot'+s]])];
 const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 const lookFields=['style','hair','eye','leftEye','skin','ear','horn','tail','wing','wingShape','scale','fur','halo','outfit','fang','beard','aura'];
 function look(race,appearance={}){
  if(race==='スライム'){
   const a={eye:'紅',...appearance};
   return [a.shape==='不定形'||a.shape==='しずく型'?a.shape:'丸型',['蒼','紅','緑','紫','金'].includes(a.bodyColor)?a.bodyColor:'蒼',
    ['蒼','紅','白'].includes(a.core)?a.core:['蒼','紅','白'].includes(a.eye)?a.eye:'白'];
  }
  const a={hair:'漆黒',style:'短髪',eye:'紅',leftEye:'同色',outfit:'旅人',aura:'なし',...appearance};return lookFields.map(k=>a[k]||'標準');
 }
 function selector(c,d){
  const e=c.evolution||{};
  return {race:c.race,job:c.job,look:look(c.race,c.appearance),active:d.active,raceStage:d.race,jobStage:d.job,
   raceTitle:d.race&&typeof e.raceTitle==='string'?e.raceTitle:'',jobTitle:d.job&&typeof e.jobTitle==='string'?e.jobTitle:'',
   cosmetics:Object.entries(c.cosmetics42?.worn||{}).filter(([,v])=>v).sort()};
 }
 const key=s=>JSON.stringify([s.race,s.job,s.look,s.active,s.raceStage,s.raceTitle,s.jobStage,s.jobTitle,s.cosmetics]);
 const valid=(v,msg)=>{if(!v)throw Error(msg)};
 // One virtual stage. Authoring bounds, tails and alpha do not set body scale.
 function placement(g){
  const {width,height,crown,chin,ground,center}=g;
  valid([width,height,crown,chin,ground,center].every(Number.isFinite)&&width>0&&height>0&&center>0&&center<width&&0<=crown&&crown<chin&&chin<ground&&ground<=height,'invalid guides');
  const scale=1408/(ground-crown);
  return {scale,x:1024-center*scale,y:1792-ground*scale,heads:(ground-crown)/(chin-crown)};
 }
 function validate(entry){
  const {selector:s,guide:g,poses}=entry,base=placement(g);
  valid(Array.isArray(s.look)&&Array.isArray(s.cosmetics)&&s.look.length===(s.race==='スライム'?3:lookFields.length),'look');
  valid([s.active,s.raceStage,s.jobStage].every((n,i)=>Number.isInteger(n)&&n>=0&&n<=(i?3:4)),'stage');
  valid(typeof s.raceTitle==='string'&&typeof s.jobTitle==='string'&&poses.idle?.length,'idle');
  for(const [name,frames] of Object.entries(poses)){
   valid(sequence.includes(name)&&Array.isArray(frames)&&frames.length>0,'motion');
   for(const frame of frames){
    valid(Number.isSafeInteger(frame.ms)&&frame.ms>0&&frame.ms<=2147483647&&frame.body,'frame');
    const point=p=>Array.isArray(p)&&p.length===2&&p.every((v,i)=>Number.isFinite(v)&&v>=0&&v<=(i?g.height:g.width));
    const anchors=frame.anchors||{};
    if(frames.length>1||name!=='idle'){
     const required=s.race==='スライム'?['root','core']:joints;
     valid(required.every(j=>point(anchors[j])),'pose skeleton');
    }
    for(const [joint,xy] of Object.entries(anchors))valid(point(xy),'invalid anchor '+joint);
    if(s.race!=='スライム')for(const [x,y] of links)
     if(anchors[x]&&anchors[y])valid(distance(anchors[x],anchors[y])>=1,'collapsed-segment '+x+' '+y);
    for(const p of frame.aspects||[]){
     valid(['awakening','race','job'].includes(p.kind)&&Number.isInteger(p.stage)&&p.stage>0&&p.stage<=(p.kind==='awakening'?4:3),'aspect stage');
     valid(p.stage==={awakening:s.active,race:s.raceStage,job:s.jobStage}[p.kind],'aspect selector stage');
     valid(p.approved===true&&p.identity===key(s)&&typeof p.image==='string'&&p.image&&['behind','front'].includes(p.plane),'aspect identity or approval');
    }
    const aspectKeys=new Set();
    for(const p of frame.aspects||[]){
     const k=JSON.stringify([p.kind,p.plane,p.image]);
     valid(!aspectKeys.has(k),'duplicate aspect');aspectKeys.add(k);
    }
    valid(frame.embeddedFeatures===undefined||(Array.isArray(frame.embeddedFeatures)&&new Set(frame.embeddedFeatures).size===frame.embeddedFeatures.length&&frame.embeddedFeatures.every(f=>['wing','tail','aura'].includes(f))),'embedded features');
    valid(frame.embeddedSlots===undefined||(Array.isArray(frame.embeddedSlots)&&new Set(frame.embeddedSlots).size===frame.embeddedSlots.length&&frame.embeddedSlots.every(slot=>Object.hasOwn(slots,slot))),'embedded slots');
    const occupied=new Set();
    for(const part of frame.parts||[]){
     valid(Object.hasOwn(slots,part.slot)&&part.asset&&part.image&&['behind','front'].includes(part.plane),'equipment');
     const pivot=anchors[slots[part.slot]];
     valid(point(pivot)&&point(part.pivot)&&part.pivot.every((x,i)=>x===pivot[i]),'attachment mismatch');
     const k=JSON.stringify([part.slot,part.asset,part.plane]);
     valid(!occupied.has(k),'duplicate part');occupied.add(k);
    }
   }
   const distinct=new Set(frames.map(f=>f.body)).size;
   valid(frames.length===1||distinct>1,'static sequence');
   valid(frames.length>=minimum[name],name+' too-few-frames');
   valid(distinct>=minimum[name],name+' too-few-distinct-images');
   if(name==='run'&&poses.walk){
    const walking=new Set(poses.walk.map(f=>f.body));
    valid(frames.every(f=>!walking.has(f.body)),'run requires dedicated artwork');
   }
  }
  return base;
 }
 // Optional independently authored overlays. Never substitute a candidate full body.
 function aspectParts(frame,selector){
  const stages={awakening:selector?.active,race:selector?.raceStage,job:selector?.jobStage};
  return (frame.aspects||[]).filter(p=>p.approved===true&&p.stage===stages[p.kind]&&p.stage>0&&p.identity===key(selector)&&['behind','front'].includes(p.plane));
 }
 // Independent layers use pre-aligned frame artwork; never infer missing anatomy.
 function independentPlacement(layer,anchors,guide){
  if(layer.approved!==true||layer.embedded!==false||!['wing','tail'].includes(layer.feature))return null;
  const joint=layer.feature==='wing'?'neck':'root', target=anchors?.[joint], pivot=layer.pivot;
  if(![target,pivot,layer.size].every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)))return null;
  if(!guide||![guide.width,guide.height].every(n=>Number.isFinite(n)&&n>0)||layer.size.some(n=>n<=0))return null;
  if(target.some((n,i)=>n<0||n>[guide.width,guide.height][i])||pivot.some((n,i)=>n<0||n>layer.size[i]))return null;
  return {left:target[0]-pivot[0],top:target[1]-pivot[1],width:layer.size[0],height:layer.size[1]};
 }
 function gearKeys(item){return [...new Set([item?.templateId,item?.id,item?.name].filter(x=>typeof x==='string'&&x))];}
 function composition(frame,gear={},selector){
  const embedded=new Set(frame.embeddedSlots||[]);
  const usedParts=new Set([frame.body]),occupied=new Set();
  // Prefer the most specific equipped identity consistently, regardless of manifest order.
  const candidates=(frame.parts||[]).map((p,index)=>({p,index,rank:(Array.isArray(gear[p.slot])?gear[p.slot]:[gear[p.slot]]).indexOf(p.asset)})).filter(x=>x.rank>=0).sort((a,b)=>a.rank-b.rank||a.index-b.index).map(x=>x.p);
  const chosen=candidates.filter(p=>{
   if(!Object.hasOwn(slots,p.slot)||!(Array.isArray(gear[p.slot])?gear[p.slot]:[gear[p.slot]]).includes(p.asset)||embedded.has(p.slot)||usedParts.has(p.image)||!['behind','front'].includes(p.plane))return false;
   const k=JSON.stringify([p.slot,p.plane]);if(occupied.has(k))return false;occupied.add(k);usedParts.add(p.image);return true;
  });
  const effects=selector?aspectParts(frame,selector).filter(p=>!p.feature||(['wing','tail','aura'].includes(p.feature)&&p.embedded===false&&!frame.embeddedFeatures?.includes(p.feature))):[];
  const usedImages=new Set(),seen=new Set();const unique=effects.filter(p=>{const k=p.feature||p.image;if(usedImages.has(p.image)||seen.has(k)||p.image===frame.body||chosen.some(q=>q.image===p.image))return false;seen.add(k);usedImages.add(p.image);return true;});
  return [...unique.filter(p=>p.plane==='behind').map(p=>({hash:p.image,effect:p})),...chosen.filter(p=>p.plane==='behind').map(p=>({hash:p.image})),{hash:frame.body},...chosen.filter(p=>p.plane==='front').map(p=>({hash:p.image})),...unique.filter(p=>p.plane==='front').map(p=>({hash:p.image,effect:p}))];
 }
 function compose(frame,gear,selector){return composition(frame,gear,selector).map(p=>p.hash);}
 // Convert independent artwork coordinates into stack-relative CSS percentages.
 function renderLayers(frame,gear,selector,guide){
  const effects=selector?aspectParts(frame,selector):[];
  const prepared=effects.filter(p=>!['wing','tail'].includes(p.feature)||independentPlacement(p,frame.anchors,guide));
  return composition({...frame,aspects:prepared},gear,selector).map(({hash,effect})=>{
   const rect=effect?independentPlacement(effect,frame.anchors,guide):null;
   const style=rect?{left:rect.left/guide.width*100+'%',top:rect.top/guide.height*100+'%',width:rect.width/guide.width*100+'%',height:rect.height/guide.height*100+'%'}:{left:'',top:'',width:'',height:''};
   return {hash,style};
  });
 }
 // Stable envelope across all poses, without changing the body's original scale.
 function envelope(entry,gear){
  let l=0,t=0,r=100,b=100;
  for(const frames of Object.values(entry.poses))for(const frame of frames){
   for(const {style} of renderLayers(frame,gear,entry.selector,entry.guide)){
    if(!style.width)continue;
    const [x,y,w,h]=['left','top','width','height'].map(k=>parseFloat(style[k]));
    l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x+w);b=Math.max(b,y+h);
   }
  }
  return {l,t,w:r-l,h:b-t};
 }
 function expandGeometry(bounds,layers,e){
  const [x,y,w,h]=bounds.map(parseFloat);
  const pct=n=>n+'%';
  return {bounds:[x+w*e.l/100,y+h*e.t/100,w*e.w/100,h*e.h/100].map(pct),layers:layers.map(layer=>{
   const s=layer.style, a=s.width?['left','top','width','height'].map(k=>parseFloat(s[k])):[0,0,100,100];
   return {...layer,style:{left:pct((a[0]-e.l)/e.w*100),top:pct((a[1]-e.t)/e.h*100),width:pct(a[2]/e.w*100),height:pct(a[3]/e.h*100),right:'auto',bottom:'auto'}};
  })};
 }
 function geometry(g){
  const {x,y,scale}=placement(g);
  return [x,y,g.width*scale,g.height*scale].map(n=>n/20.48+'%');
 }
 function resolvePose(entry,name,review=false){
  const poses=entry?.poses||{};
  if(poses[name]?.length)return {frames:poses[name],fallback:false};
  if(name!=='idle'&&poses.idle?.length&&(entry?.reviewOnly!==true||review))return {frames:poses.idle,fallback:true};
  return {frames:null,fallback:false};
 }
 function normalReferenceAllowed(c,d,html){return d.active===0&&d.race===0&&d.job===0&&!Number(c.form||0)&&typeof html==='string'&&html.includes('class="sd-wrap figure-empty"');}
 // A missing evolved figure may show the unchanged base portrait, explicitly labelled.
 // Never present a candidate or a cosmetic mismatch as an approved evolved figure.
 function evolvedReferenceAllowed(c,d,html){return [d.active,d.race,d.job].every((n,i)=>Number.isInteger(n)&&n>=0&&n<=(i?3:4))&&[d.active,d.race,d.job].some(n=>n>0)&&typeof html==='string'&&html.includes('class="sd-wrap figure-empty"');}
 function playbackMotion(name,fallback){return fallback?'idle':name;}
 // A frame event must describe the actual displayed image, including static and fallback poses.
 function frameEvent(shown,frames,still,fallback,requested){return {motion:shown.motion,index:shown.index,count:still?1:frames.length,hash:shown.frame.body,fallback,requested};}
 function displayFrame(poses,frames,name,index,still,hidden){
  if(!still)return {frame:frames[index],index,motion:name};
  const action=!hidden&&!loops.includes(name)&&frames.length>0;
  return {frame:action?frames[0]:poses.idle?.[0],index:0,motion:action?name:"idle"};
 }
 function staticActionHold(name,frames,still,hidden,fallback){
  if(!still||hidden||fallback||loops.includes(name)||!frames.length)return 0;
  return Math.min(2000,Math.max(250,frames.reduce((sum,f)=>sum+f.ms,0)));
 }
 const api={frameEvent,playbackMotion,staticActionHold,displayFrame,evolvedReferenceAllowed,normalReferenceAllowed,gearKeys,resolvePose,minimum,loops,links,distance,lookFields,joints,slots,sequence,look,selector,key,placement,validate,compose,geometry,independentPlacement,renderLayers,envelope,expandGeometry};
 if(typeof document==='undefined')return api;
 const data=window.figureCatalog||{entries:[]};
 const catalog=new Map(data.entries.map(e=>[key(e.selector),e]));
 const draft=data.review&&data.humanTrial;
 const paths=new Map();
 const trialEntries=new Set();
 if(draft&&!catalog.has(key(draft.selector))){
  catalog.set(key(draft.selector),draft);
  trialEntries.add(draft);
  for(const frames of Object.values(draft.poses))for(const f of frames)paths.set(f.body,'/trial-'+f.body+'.png');
 }
 for(const e of data.review?(data.raceTrials||[]):[]){
  const k=key(e.selector);if(e.reviewOnly!==true||catalog.has(k))continue;
  catalog.set(k,e);trialEntries.add(e);
  for(const f of e.poses.idle)paths.set(f.body,'/inspect-'+f.body+'.png');
 }
 const source=(hash,entry)=>trialEntries.has(entry)&&paths.has(hash)?paths.get(hash):'/figure-data/'+hash;
 const resolved=new Map();
 function load(hash,entry){
  const url=source(hash,entry);
  if(!resolved.has(url)){
   const img=new Image();img.src=url;
   resolved.set(url,img.decode().catch(err=>{resolved.delete(url);throw err}));
   if(resolved.size>32)resolved.delete(resolved.keys().next().value);
  }
  return resolved.get(url);
 }
 // Suspend only ambient idle loops. Explicit frame inspection and actions stay independent.
 const viewport=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
  for(const {target:el,isIntersecting} of entries){
   if(!el.isConnected)continue;
   const previous=el.offscreen;
   el.offscreen=!isIntersecting;
   if(el.paused||el.requested!=='idle'||!el.entry?.poses.idle?.length)continue;
   if(el.offscreen)el.cancel();
   else if(previous&&!document.hidden)el.play('idle');
  }
 }):null;
 class Figure extends HTMLElement{
  connectedCallback(){
   this.offscreen=false;viewport?.observe(this);
   this.entry=catalog.get(this.dataset.key);
   this.gear=JSON.parse(this.dataset.gear);this.layerEnvelope=null;this.play('idle');
  }
  disconnectedCallback(){viewport?.unobserve(this);this.cancel()}
  cancel(){clearTimeout(this.timer);this.serial=(this.serial||0)+1}
  async play(name,frameIndex=null){
   if(!sequence.includes(name))return;
   this.cancel();const serial=this.serial;
   if(!this.entry){this.dataset.pose='pending';delete this.dataset.frame;this.textContent='全身画の準備中';return}
   this.requested=name;
   this.paused=data.review===true&&Number.isSafeInteger(frameIndex);
   if(this.offscreen&&!this.paused&&name==='idle')return;
   const poses=this.entry.poses,{frames,fallback}=resolvePose(this.entry,name,data.review===true);
   if(fallback){this.dataset.motionFallback=name;this.setAttribute?.('aria-description','未実装の動作：待機画で代替表示');}else{delete this.dataset.motionFallback;this.removeAttribute?.('aria-description');}
   if(!frames){
    this.dataset.pose='pending';delete this.dataset.frame;
    this.textContent=name==='idle'?'待機画の準備中':(name==='run'?'走行':name==='walk'?'歩行':'動作')+'モーションの準備中';
    return;
   }
   const trial=trialEntries.has(this.entry);
   let i=this.paused?((frameIndex%frames.length)+frames.length)%frames.length:0;
   const tick=async()=>{
    if(!this.isConnected||serial!==this.serial)return;
    const still=!this.paused&&(document.hidden||document.body.dataset.motion43==='off'||document.body.dataset.lowLoad==='on'||matchMedia('(prefers-reduced-motion: reduce)').matches);
    if(still&&!poses.idle){this.dataset.pose='pending';delete this.dataset.frame;this.textContent='待機画の準備中';return}
    const shown=displayFrame(poses,frames,playbackMotion(name,fallback),i,still,document.hidden);
    const frame=shown.frame;
    const bounds=trial?(this.overview&&frame.overview||frame.bounds):geometry(this.entry.guide);
    let layers=renderLayers(frame,this.gear,this.entry.selector,this.entry.guide);
    const e=this.layerEnvelope||(this.layerEnvelope=envelope(this.entry,this.gear));
    const expanded=expandGeometry(bounds,layers,e);
    if(e.l<0||e.l+e.w>100)this.dataset.overhang="yes";else delete this.dataset.overhang;
    const [x,y,w,h]=expanded.bounds;layers=expanded.layers;
    const hashes=layers.map(p=>p.hash);
    try{await Promise.all(hashes.map(hash=>load(hash,this.entry)))}catch{
     if(serial===this.serial&&this.isConnected){this.dataset.pose='pending';delete this.dataset.frame;this.textContent='全身画を読み込めませんでした'}return;
    }
    if(serial!==this.serial||!this.isConnected)return;
    const stack=this.firstElementChild?.classList.contains('figure-stack')?this.firstElementChild:document.createElement('span');
    stack.className='figure-stack';
    Object.assign(stack.style,{left:x,top:y,width:w,height:h});
    while(stack.childElementCount>hashes.length)stack.lastElementChild.remove();
    hashes.forEach((hash,j)=>{
     const img=stack.children[j]||new Image();
     if(img.dataset.frameKey!==hash){img.src=source(hash,this.entry);img.dataset.frameKey=hash}
     Object.assign(img.style,layers[j].style);
     if(img.style.setProperty){img.style.setProperty('width',layers[j].style.width,'important');img.style.setProperty('height',layers[j].style.height,'important');}
     if(!img.parentNode){img.alt='';stack.append(img)}
    });
    this.dataset.pose=shown.motion;
    this.dataset.frame=String(shown.index);
    if(stack.parentNode!==this)this.replaceChildren(stack);
    this.dispatchEvent(new CustomEvent('figure-frame',{detail:frameEvent(shown,frames,still,fallback,name)}));
    if(serial!==this.serial||!this.isConnected||this.paused)return;
    if(still){
     const hold=fallback&&!document.hidden&&!loops.includes(name)?250:staticActionHold(name,frames,still,document.hidden,fallback);
     if(hold)this.timer=setTimeout(()=>{if(this.isConnected&&serial===this.serial)this.play('idle')},hold);
     return;
    }
    if(fallback){if(!loops.includes(name))this.timer=setTimeout(()=>{if(this.isConnected&&serial===this.serial)this.play('idle')},250);return;}
    if(frames.length===1&&loops.includes(name))return;
    this.timer=setTimeout(()=>{
     if(++i===frames.length){
      if(!loops.includes(name)&&!(trial&&this.repeatTrial))return this.play('idle');
      i=0;
     }
     tick();
    },frame.ms);
   };
   await tick();
  }
 }
 customElements.define('loe-figure',Figure);
 const restart=()=>document.querySelectorAll('loe-figure').forEach(el=>{
  if(el.paused)return;
  if(document.hidden){el.cancel();return}
  el.play(loops.includes(el.requested)?el.requested:'idle');
 });
 document.addEventListener('visibilitychange',restart);
 matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',restart);
 new MutationObserver(restart).observe(document.body,{attributes:true,attributeFilter:['data-motion43','data-low-load']});
 api.coverage=(c,d)=>{
  const entry=catalog.get(key(selector(c,d)));
  return {trial:trialEntries.has(entry),available:!!entry,frames:Object.fromEntries(sequence.map(m=>[m,entry?.poses[m]?.length||0]))};
 };
 api.render=(c,d)=>{
  const k=key(selector(c,d)),entry=catalog.get(k);
  if(!entry)return data.reference?null:'<div class="sd-wrap figure-empty" role="status">全身画の準備中</div>';
  const el=document.createElement('loe-figure');el.dataset.key=k;
  el.dataset.gear=JSON.stringify(Object.fromEntries(Equipment44.worn(c).map(({slot,item})=>[slot,gearKeys(item)])));
  el.setAttribute('role','img');el.setAttribute('aria-label',c.race+' '+c.job);
  return '<div class="sd-wrap figure-frame">'+el.outerHTML+'</div>';
 };
 return api;
})();
if(typeof module!=='undefined')module.exports=FullBody;
