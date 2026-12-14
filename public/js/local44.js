'use strict';
// Isolated controls only, refreshed from server-authoritative state.
let stopPanel44=()=>{};
function localPanel44(view){
 stopPanel44();
 if(!window.figureCatalog?.localPlay||state.user?.appearancePrivilege)return;
 const host=document.createElement('section'),user=state.user;
 host.className='card local44';$('#viewContent').prepend(host);
 const title=document.createElement('h3'),body=document.createElement('div'),note=document.createElement('p');
 note.setAttribute('role','status');host.append(title,body,note);
 let closed=false;
 const valid=()=>!closed&&host.isConnected&&state.user===user&&state.view===view;
 const info=text=>{const p=document.createElement('p');p.textContent=text;body.append(p)};
 let seq=0,busy=false,timer=null;
 const pending=new Set();
 stopPanel44=()=>{
  closed=true;
  clearInterval(timer);
  document.removeEventListener('visibilitychange',refresh);
  window.removeEventListener('online',refresh);
  for(const c of pending)c.abort();
  stopPanel44=()=>{};
 };
 async function stateRead(){
  const ctrl=new AbortController();pending.add(ctrl);
  const deadline=setTimeout(()=>ctrl.abort(),10000);
  try{return await api('/api/local44/arena','GET',undefined,ctrl.signal)}
  finally{clearTimeout(deadline);pending.delete(ctrl)}
 }
 function button(label,fn){
  const b=document.createElement('button');b.type='button';b.textContent=label;b.className='secondary';
  b.onclick=async()=>{
   if(busy||!valid())return;
   generation++;busy=true;b.disabled=true;note.textContent='';
   try{await fn()}catch(e){
    if(!valid())return;
    if(view==='inventory'&&e.status===409){
     // A different tab may have consumed the quote. Refresh, never repeat the mutation.
     try{
      const latest=await api('/api/state');
      if(valid()){applySnapshotH(latest);toast('装備状態が変わりました。最新の内容で再確認してください。')}
     }catch{if(valid())note.textContent='装備の再取得に失敗しました。接続を確認し、装備画面を開き直してください。'}
    }else note.textContent=e.message;
   }
   finally{busy=false;b.disabled=false}
  };body.append(b);return b;
 }
 function select(label,entries){
  const l=document.createElement('label'),s=document.createElement('select');l.textContent=label;
  for(const [value,name] of entries)s.add(new Option(name,value));
  l.append(s);body.append(l);return s;
 }
 async function submit(command){
  const data={...command,op:crypto.randomUUID()};
  let result;
  try{result=await api('/api/local44/commit','POST',data)}
  catch(e){
   if(e.status||!valid())throw e;
   if(command.action!=='forge'){disconnected();return}
   result=await api('/api/local44/commit','POST',data);
  }
  if(!valid())return;
  if(command.action==='forge'){
   const latest=await api('/api/state');
   if(valid()){applySnapshotH(latest);toast('加工完了 · '+result.rarity+' +'+result.step)}
  }else await load();
 }
 async function workshop(){
  const items=await api('/api/local44/equipment');
  if(!valid())return;
  const c=state.character;
  info('所持 '+c.gold+' G ／ 素材 '+c.world.materials+'　装備を外してから加工できます。');
  if(!c.world.gear){
   info('街の装備強化は攻撃全体に有効です。工房では選んだ装備だけを加工します。');
   button('街の強化を確認',()=>navigate('home'));
  }
  const free=items.filter(i=>!i.reason);
  const label=i=>i.name+' · '+i.rarity+' +'+i.step+' · '+i.id.slice(0,6);
  if(!free.length)info('加工できる装備がありません。');
  else{
   const main=select('主装備',free.map(i=>[i.id,label(i)]));
   const kind=select('加工方法',[['upgrade','強化'],['evolve','進化（+10）'],['fuse','融合（+10）']]);
   const other=select('融合で消費する装備',[]);
   function changed(){
    seq++;note.textContent='';
    const item=free.find(i=>i.id===main.value);
    const max=item.rarity==='Origin'&&item.step===10;
    kind.options[0].disabled=item.step===10;
    kind.options[1].disabled=kind.options[2].disabled=item.step!==10||max;
    if(max){kind.selectedIndex=-1;note.textContent='この装備は最高段階です。'}
    else if(!kind.selectedOptions.length||kind.selectedOptions[0].disabled)kind.value=item.step===10?'evolve':'upgrade';
    other.parentElement.hidden=kind.value!=='fuse';other.replaceChildren();
    for(const f of free)if(f.id!==item.id&&f.slot===item.slot&&f.rarity===item.rarity)other.add(new Option(label(f),f.id));
   }
   main.onchange=kind.onchange=changed;other.onchange=()=>seq++;changed();
   button('費用と変更内容を確認',async()=>{
    if(!kind.value)throw Error('この装備は最高段階です。');
    const n=++seq,ids=[main.value];
    if(kind.value==='fuse'){
     if(!other.value)throw Error('同じ部位・ランクの別装備が必要です。');
     ids.push(other.value);
    }
    const q={kind:kind.value,ids,versions:ids.map(id=>free.find(i=>i.id===id).revision)};
    const r=await api('/api/local44/preview','POST',q);
    if(!valid()||seq!==n)return;
    const msg=[main.selectedOptions[0].textContent+' → '+r.rarity+' +'+r.step,
     ...Object.entries(r.bonus).map(([k,v])=>(statLabels[k]||k)+' '+r.previous[k]+' → '+v),
     r.gold+' G ／ 素材 '+r.materials];
    if(!r.enough)msg.push('不足額の目安 '+Math.max(0,r.gold-c.gold)+' G ／ 素材 '+Math.max(0,r.materials-c.world.materials));
    if(ids.length===2)msg.push('消費して失う装備　'+other.selectedOptions[0].textContent);
    note.textContent=msg.join(' ／ ')+(r.enough?'':'　残高不足');
    if(r.enough&&confirm(msg.join('\n')+'\nこの内容で加工しますか？'))await submit({...q,action:'forge'});
   });
  }
  const details=document.createElement('details');body.append(details);
  const summary=document.createElement('summary');summary.textContent='発行記録と加工状態';details.append(summary);
  for(const i of items){const p=document.createElement('p');p.textContent=i.name+' · '+i.id.slice(0,6)+' · '+(i.reason||'加工可能')+' · '+(i.source||'旧品');details.append(p)}
 }
 function arena(d){
  info('競技レート '+d.me.rating+' ／ '+d.me.games+' 戦　報酬なし・元のHPとMPは維持');
  const m=d.current;
  if(view==='ranking'){
   info('競技5戦以上 · 上位20名');
   if(!d.ranking.length)info('掲載対象なし');
   for(const x of d.ranking)info(x.rank+'位　'+x.name+'　'+x.rating);
   return;
  }
  button('対戦状況を更新',load);
  if(m?.phase==='invite'||m?.phase==='playing'){
   draft=null;
   const action=(name,choice)=>submit({action:name,choice,stopId:m.stopId,phase:m.phase,match:m.id,round:m.round});
   info((m.mode==='free'?'自由決闘':'競技')+' ／ '+m.opponent+' ／ 第'+m.round+'ターン');
   if(m.phase==='invite'){
    info('新規招待の有効時間は2分です。');if(m.invited)button('対戦に同意',()=>action('accept'));else info('相手の同意待ち');
    button(m.invited?'辞退':'招待取消',()=>action('cancel'));
   }else{
    for(const p of m.fighters)info(p.name+'　HP '+p.hp+' ／ MP '+p.mp);
    if(!m.waiting){button('通常攻撃',()=>action('turn','attack'));button('スキル',()=>action('turn','skill'))}
    else info('選択済み。相手の入力を待っています。');
    if(m.mode==='free')button('自由決闘を中止',()=>action('cancel'));
    else if(m.stop==='mine')button('中止提案を撤回',()=>action('withdrawStop'));
    else if(m.stop==='theirs')button('中止に同意（レート不変）',()=>action('confirmStop'));
    else button('双方合意での中止を提案',()=>action('requestStop'));
    button('降参',()=>confirm('降参して終了しますか？')&&action('resign'));
   }
  }else{
   if(m)info(m.opponent+' ／ '+(m.outcome||(m.phase==='expired'?'招待期限切れ':'取消済み')));
   if(!d.players.length)return info('招待できる相手がいません。');
   const target=select('対戦相手',d.players.map(x=>[x.id,x.name+' #'+x.id]));
   const mode=select('対戦形式',[['free','自由決闘（レート不変）'],['ranked','競技（レート変動）']]);
   if(draft){
    target.value=draft.target;
    mode.value=draft.mode;
    if(!target.value)note.textContent='招待できる相手が変わりました。相手を選び直してください。';
   }
   const remember=()=>{draft={target:target.value,mode:mode.value}};
   target.onchange=mode.onchange=remember;
   remember();
   button('招待を送る',()=>{
    if(!target.value)throw Error('対戦相手を選び直してください。');
    return submit({action:'invite',opponent:Number(target.value),mode:mode.value});
   });
  }
 }
 async function load(){
  body.replaceChildren();
  title.textContent=view==='inventory'?'装備工房（隔離版）':view==='ranking'?'PvP順位（隔離版）':'PvP（隔離版）';
  if(view==='inventory')return workshop();
  try{
   const d=await stateRead();
   if(valid()){body.replaceChildren();delete note.dataset.offline;note.textContent='';arena(d);last=JSON.stringify(d)}
  }catch(e){if(valid())disconnected(e)}

 }
 function disconnected(error){
  if(!valid())return;
  last='';body.replaceChildren();
  const retry=!error?.status||error.status>=500;
  note.dataset.offline=retry?'1':'blocked';
  note.textContent=retry?'通信を確認中です。操作は再送せず、対戦状況を取得します。':error.message;
  button('対戦状況を再取得',load);
 }
 let last='',polling=false,draft=null,generation=0;
 async function refresh(){
  if(!valid()||document.hidden||busy||polling)return;
  if(!last){
   if(note.dataset.offline==='1'){busy=true;try{await load()}finally{busy=false}}
   return;
  }
  const version=generation;
  polling=true;
  try{
   const d=await stateRead();
   if(!valid()||version!==generation||busy||document.hidden)return;
   const next=JSON.stringify(d);
   if(next===last)return;
   const prev=JSON.parse(last);
   last=next;
   const fields=view==='ranking'?['ranking','me']:['players','current','me'];
   if(fields.some(k=>JSON.stringify(prev[k])!==JSON.stringify(d[k]))){
    body.replaceChildren();note.textContent='';arena(d);
   }
  }catch(e){if(valid()&&version===generation&&!busy&&!document.hidden)disconnected(e)}
  finally{polling=false}
 }
 if(view!=='inventory'){
  timer=setInterval(refresh,5000);
  document.addEventListener('visibilitychange',refresh);
  window.addEventListener('online',refresh);
 }
 load().catch(e=>{if(valid())note.textContent=e.message});
}
