'use strict';
const crypto=require('node:crypto');
function generate(userId,floor){
 if(!Number.isSafeInteger(floor)||floor<1)throw new RangeError('Invalid floor');
 const seed=crypto.createHash('sha256').update(JSON.stringify(['maze44-v1',String(userId),floor])).digest();let s=seed.readUInt32LE(0)||1;
 const rand=n=>{s^=s<<13;s^=s>>>17;s^=s<<5;return (s>>>0)%n;};
 const size=9+Math.min(16,Math.floor(Math.log2(floor+1))*2),rooms=[{id:0,x:0,y:0,type:'entrance',links:[]}],occupied=new Map([['0,0',0]]),dirs=[[1,0],[-1,0],[0,1],[0,-1]];
 const link=(a,b)=>{if(!a.links.includes(b.id)){a.links.push(b.id);b.links.push(a.id);}};
 while(rooms.length<size){const options=[];for(const a of rooms)for(const [dx,dy] of dirs){const x=a.x+dx,y=a.y+dy;if(!occupied.has(`${x},${y}`))options.push([a,x,y]);}const [a,x,y]=options[rand(options.length)];const b={id:rooms.length,x,y,type:'encounter',links:[]};rooms.push(b);occupied.set(`${x},${y}`,b.id);link(a,b);}
 for(const a of rooms)for(const [dx,dy] of dirs){const id=occupied.get(`${a.x+dx},${a.y+dy}`);if(id!==undefined&&id>a.id&&rand(5)===0)link(a,rooms[id]);}
 const dist=new Map([[0,0]]),q=[0];for(let i=0;i<q.length;i++)for(const id of rooms[q[i]].links)if(!dist.has(id)){dist.set(id,dist.get(q[i])+1);q.push(id);}
 const end=q[q.length-1];rooms[end].type=floor%10===0?'boss':'stairs';const candidates=rooms.filter(r=>r.id!==0&&r.id!==end);for(const type of ['treasure','altar','trap','puzzle','hidden']){const i=rand(candidates.length);candidates.splice(i,1)[0].type=type;}
 return {version:1,floor,terrain:['crystal','ruins','forest','volcanic'][Math.floor((floor-1)/10)%4],entrance:0,exit:end,rooms};
}
module.exports={generate};
function explore(c,userId,target){
 const m=generate(userId,c.floor);
 let p=c.maze44;
 if(!p||p.floor!==m.floor||!Number.isInteger(p.current)||!m.rooms[p.current]){
   p=c.maze44={floor:m.floor,current:0,visited:[0],startedAt:Date.now()};
 }
 const visited=new Set([0,...(Array.isArray(p.visited)?p.visited:[]).filter(i=>Number.isInteger(i)&&m.rooms[i]),p.current]);
 const hidden=m.rooms.find(r=>r.type==='hidden');
 const concealed=()=>!visited.has(hidden.id)&&!p.hiddenFound;
 const left=r=>Math.max(0,required(r)-(p.kills?.[r.id]||0));
 if(target!==undefined){
   if(!Number.isInteger(target)||!m.rooms[p.current].links.includes(target)||(target===hidden.id&&concealed()))bad25('隣接する部屋を選択してください。');
   if(c.battle)bad25('戦闘中は移動できません。');
   if(left(m.rooms[p.current]))bad25('部屋の魔物を倒してください。');
   p.current=target;
   visited.add(target);
 }
 p.visited=[...visited];
 const current=m.rooms[p.current];
 const canSearch=concealed()&&current.links.includes(hidden.id)&&!left(current)&&!c.battle;
 const visible=new Set(visited);
 for(const id of visited)for(const n of m.rooms[id].links)if(n!==hidden.id||!concealed())visible.add(n);
 const remaining=left(current);
 return {
   floor:m.floor,terrain:m.terrain,current:p.current,visited:[...visited],total:m.rooms.length,
   boss:current.type==='boss'?require('./maze-boss44').profile(m.floor,m.terrain):null,
   eventDone:!!p.events?.[p.current],remaining,canSearch,
   eventsTotal:m.rooms.filter(r=>eventTypes.includes(r.type)).length,eventsDone:m.rooms.filter(r=>eventTypes.includes(r.type)&&p.events?.[r.id]).length,
   floorRemaining:m.rooms.reduce((sum,r)=>sum+left(r),0),
   canMove:!c.battle&&!remaining,canAdvance:!c.battle&&ready25(m,p),
   puzzleHint:current.type==='puzzle'?m.floor+p.current:null,
   rooms:m.rooms.filter(r=>visible.has(r.id)).map(r=>({
     ...r,type:visited.has(r.id)||r.id===hidden.id?r.type:'unknown',
     cleared:visited.has(r.id)&&!!(required(r)?!left(r):p.events?.[r.id]),
     links:r.links.filter(n=>visible.has(n))
   }))
 };
}
module.exports.explore=explore;
const eventTypes=['treasure','altar','trap','puzzle','hidden'];
function event(c,userId,action){
 const m=generate(userId,c.floor);explore(c,userId);const p=c.maze44,r=m.rooms[p.current];p.events ||= {};
 const bad=message=>{throw Object.assign(new Error(message),{status:400});};
 if(c.battle)bad('戦闘中は利用できません。');if(action==='survey'){
   if(!explore(c,userId).canSearch)bad('ここでは隠し通路を発見できません。');
   p.hiddenFound=true;
   return {message:'隠し通路を発見しました。',character:c,map:explore(c,userId)};
 }
 if(!eventTypes.includes(r.type))bad('イベントがありません。');if(p.events[r.id])bad('攻略済みです。');
 let message;const reward=20+Math.min(m.floor,100000)*5;
 if(r.type==='treasure'&&action==='open'){c.gold+=reward;message=`宝箱から ${reward} G を獲得。`;}
 else if(r.type==='altar'&&action==='pray'){c.hp=Math.min(c.maxHp,c.hp+Math.ceil(c.maxHp*.25));c.mp=Math.min(c.maxMp,c.mp+Math.ceil(c.maxMp*.25));message='祭壇でHP・MPを回復。';}
 else if(r.type==='trap'&&action==='disarm'){message='罠を解除した。';}
 else if(r.type==='trap'&&action==='cross'){c.hp=Math.max(1,c.hp-Math.ceil(c.maxHp*.1));message='罠を通過した。HPが減少。';}
 else if(r.type==='puzzle'&&action==='answer-'+(m.floor+r.id)%3){c.gold+=reward;message=`仕掛けを解除。${reward} G 獲得。`;}
 else if(r.type==='puzzle'&&/^answer-[012]$/.test(action))bad('答えが違います。');
 else if(r.type==='hidden'&&action==='search'){c.gold+=reward*2;message=`隠された財宝から ${reward*2} G 獲得。`;}
 else bad('操作が不正です。');
 if(['treasure','hidden'].includes(r.type)){const logs=[];const E=c.equipment?require('./equipment'):null;require('./maze-loot44').reward(c,m,r,r.type,logs,E?.item,E?require('./evolution').townAbilities(c).capacity:0);if(logs.length)message+=' / '+logs.join(' / ');}p.events[r.id]={message};return {message,character:c,map:explore(c,userId)};
}
module.exports.event=event;

function bad25(message){throw Object.assign(new Error(message),{status:400});}
function required(r){return r.type==='boss'?1:r.type==='encounter'?2+r.id%2:0;}
function ready25(m,p){return p.current===m.exit&&m.rooms.every(r=>(p.kills?.[r.id]||0)>=required(r));}
function fight(c,id,action,world,db){explore(c,id);const p=c.maze44,m=generate(id,c.floor),r=m.rooms[p.current];p.kills ||= {};if((p.kills[r.id]||0)>=required(r))bad25('この部屋に魔物はいません。');if(c.battle&&(!p.active||p.active.room!==r.id||c.battle.mode!=='dungeon'))bad25('別の戦闘を完了してください。');p.active={room:r.id,boss:r.type==='boss'?require('./maze-boss44').profile(m.floor,m.terrain):null};const old=c.clearedFloor||0;const result=world.battle(c,action,c.floor,'dungeon',db);c.clearedFloor=old;if(result.victory){p.kills[r.id]=(p.kills[r.id]||0)+1;delete p.active;require('./maze-loot44').reward(c,m,r,'victory',result.log??=[]);if(r.type==='boss'){require('./maze-boss44').reward(c,m,result.log);const rec=require('./ranking44').record(c);rec.bosses=(rec.bosses||0)+1;}}if(result.defeat)delete p.active;return result;}
function advance(c,id){explore(c,id);const p=c.maze44,m=generate(id,c.floor);if(c.battle||!ready25(m,p))bad25('全魔物を討伐し出口へ移動してください。');require('./ranking44').cleared(c,p);c.clearedFloor=Math.max(c.clearedFloor||0,c.floor);c.floor++;delete c.maze44;return {character:c,map:explore(c,id)};}
module.exports.fight=fight;module.exports.advance=advance;
