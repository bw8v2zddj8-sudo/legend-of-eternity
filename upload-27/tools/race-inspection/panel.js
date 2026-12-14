(()=>{
 const rows=window.inspectionRows;
 const panel=document.createElement('section');
 panel.id='raceAudit';
 panel.innerHTML='<h3>全身画比較　·　未承認</h3><p>基準は人間の待機01。補助線は推定接地位置。標準外見への登録は行いません。</p><label>候補 <select></select></label> <button type="button">背景切替</button><div class="plates"></div><p role="status"></p>';
 const pick=panel.querySelector('select'),plates=panel.querySelector('.plates');
 for(const r of rows)pick.add(new Option(r.race,r.id));
 panel.querySelector('button').onclick=()=>panel.classList.toggle('bright');
 // Estimated sole contact from the candidate sheets, excluding painted shadows.
 const soles={elf:726,darkelf:726,highelf:726,dwarf:685,beast:687,dragonkin:692,demon:722,angel:722,fallen:722,vampire:688,oni:713,spirit:681,fox:693,slime:683};
 for(const row of rows)if(Object.hasOwn(soles,row.id)){row.reviewGround=soles[row.id];row.bounds[1]=84-row.reviewGround*row.bounds[3]/800;}
 const jobs=window.jobInspection||[];
 const controls=document.createElement('div');
 controls.innerHTML='<label>中央補正 <input type="range" min="-40" max="40" value="0"></label><label>接地補正 <input type="range" min="-40" max="40" value="0"></label><button type="button">基準に戻す</button><output></output>';
 panel.append(controls);
 const offsets=new Map(),[dx,dy]=controls.querySelectorAll('input');
 const current=()=>rows[pick.selectedIndex]||jobs[pick.selectedIndex-rows.length];
 const update=()=>{offsets.set(current(),[+dx.value,+dy.value]);draw()};
 controls.oninput=update;
 controls.querySelector('button').onclick=()=>{dx.value=dy.value=0;update()};
 for(const j of jobs)pick.add(new Option(j.title,j.proposedKey));
 function draw(){
  const r=current(),[a,b]=offsets.get(r)||[0,0];
  dx.value=a;dy.value=b;
  controls.querySelector('output').textContent='仮補正 X '+a+' / Y '+b+' ‰（保存なし）';
  plates.replaceChildren();
  for(const item of [rows[0],r]){
   const cell=document.createElement('figure'),image=new Image(),cap=document.createElement('figcaption');
   image.src=item.src;image.alt=item.race||item.title;
   let parent=cell;
   const shift=item===r?[a/10,b/10]:[0,0];
   const place=(el,x,y,w,h)=>Object.assign(el.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});
   if(item.rectXYWH){
    const [x,y,w,h]=item.rectXYWH,[fx,fy]=item.footLocal,s=64/item.height40;
    parent=document.createElement('div');parent.className='jobRect';cell.append(parent);
    place(parent,50-fx*s+shift[0],84-fy*s+shift[1],w*s,h*s);
    place(image,-100*x/w,-100*y/h,100*item.size[0]/w,100*item.size[1]/h);
    cap.textContent=item.title;
   }else{
    const [x,y,w,h]=item.bounds;
    place(image,x+shift[0],y+shift[1],w,h);
    cap.textContent=item.race+'　'+(item.heads?'約'+item.heads+'頭身':'形状確認待ち');
   }
   parent.append(image);cell.append(cap);plates.append(cell);
  }
  panel.querySelector('[role=status]').textContent=r.candidateStatus?'未承認・分岐未確定・接地仮値。 '+r.candidateStatus+' / 元境界α '+r.edgeAlpha+' / 分岐候補: '+r.possibleBranches.map(x=>x.title).join('、'):r.title?'衣装込み・単独比較。装備重畳なし。外周α最大 '+r.edgeAlpha+' / 255。':'身体・接点未確定。'+(r.request==='exact'?'依頼キー一致。':'比較用仮キー。');
 }
 const report=document.createElement('p');panel.append(report);
 function stages(){
  const e=state.character?.evolution||{},d=Aspects.describe(state.character);
  report.textContent='種族・職業の進化　保存 '+(e.raceStage||0)+' / '+(e.jobStage||0)+'　表示 '+d.race+' / '+d.job+'　覚醒 A'+d.active;
 }
 pick.value='elf';pick.onchange=draw;draw();
 if(document.getElementById('viewContent')){
  const root=document.getElementById('viewContent');
  new MutationObserver(()=>{
   if(!root.contains(panel)&&root.querySelector('.gallery-art')){stages();root.prepend(panel);}
  }).observe(root,{childList:true,subtree:true});
 }else document.body.append(panel);
})();

// Review only. Never write a proposed anchor into the live catalog.
(()=>{
 const guides=new Map(window.motionGuides.map(g=>[g.sha256,g]));
 const ui=document.createElement('div');
 ui.id='jointReview';
 ui.innerHTML='<strong>人間の仮接点</strong> <select aria-label="動作"></select> <select aria-label="装備部位"></select> <button type="button">再生</button><output></output>';
 const [motion,slot]=ui.querySelectorAll('select');
 const labels=['主武器','副武器','頭部','胴体','手','腰','脚','足','外套','首飾り','指輪Ⅰ','指輪Ⅱ','耳飾り','聖遺物'];
 function attach(){
  const art=document.querySelector('#viewContent .gallery-art'),actor=art?.querySelector('loe-figure');
  if(!actor||actor.entry!==window.figureCatalog?.humanTrial||!actor.entry||actor.inspected)return;
  actor.inspected=true;
  if(!motion.length){
   for(const m of FullBody.sequence)motion.add(new Option(m,m));
   slot.add(new Option('接点なし',''));
   Object.keys(FullBody.slots).forEach((k,i)=>slot.add(new Option(labels[i],k)));
   slot.add(new Option('翼','wing'));slot.add(new Option('尾','tail'));
  }
  art.after(ui);
  const output=ui.querySelector('output');
  const mark=()=>{
   const stack=actor.querySelector('.figure-stack');
   if(!stack)return;
   stack.classList.remove('showJoint');
   const g=guides.get(stack.querySelector('img')?.dataset.frameKey);
   const joint=({wing:'neck',tail:'root'})[slot.value]||FullBody.slots[slot.value];
   const proposal=g?.equipmentProposals?.[joint];
   const pt=g?.anchors[joint]||proposal?.point;
   const msg=!slot.value?'':!pt?'座標未提供':proposal?'幾何推定・未承認':g.transparent_points.includes(joint)?'透明部・要確認':'仮接点';
   output.textContent=(g?.file||'')+' '+msg;
   if(!pt||!slot.value)return;
   stack.style.setProperty('--jx',100*pt[0]/g.size[0]+'%');
   stack.style.setProperty('--jy',100*pt[1]/g.size[1]+'%');
   stack.classList.add('showJoint');
  };
  actor.addEventListener('figure-frame',mark);
  slot.onchange=mark;ui.querySelector('button').onclick=()=>actor.play(motion.value);
  mark();
 }
 new MutationObserver(attach).observe(document.body,{childList:true,subtree:true});
 attach();
})();
