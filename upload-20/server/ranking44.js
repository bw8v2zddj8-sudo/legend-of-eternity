'use strict';
const n=v=>Number.isFinite(Number(v))?Math.max(0,Number(v)):0;
const validMs=v=>typeof v==='number'&&Number.isFinite(v)&&v>0;
const keys=['level','power','depth','speed','boss'];
function power(c){return Math.round(['atk','def','mag','agi','res','dex','vit','spd','luk','wis','spi','end','cha','per'].reduce((s,k)=>s+n(c[k]),0)+n(c.maxHp)/10+n(c.maxMp)/10);}
function record(c){return c.mazeRecords44??={bosses:0,clears:0,bestMs:null};}
function cleared(c,p,now=Date.now()){const r=record(c);r.clears=n(r.clears)+1;if(p.floor===1&&Number.isFinite(p.startedAt)&&now>p.startedAt){const ms=now-p.startedAt;r.bestMs=!validMs(r.bestMs)?ms:Math.min(r.bestMs,ms);}}
function ranking(users,kind,viewer){kind=keys.includes(kind)?kind:'level';const rows=users.filter(u=>u.character).map(u=>{const c=u.character,r=c.mazeRecords44||{};return {id:u.id,name:c.name,job:c.job,level:n(c.level),exp:n(c.exp),value:kind==='level'?n(c.level):kind==='power'?power(c):kind==='depth'?n(c.clearedFloor):kind==='boss'?n(r.bosses):validMs(r.bestMs)?r.bestMs:null};}).filter(x=>x.value!==null&&(kind!=='speed'||x.value>0));rows.sort((a,b)=>(kind==='speed'?a.value-b.value:b.value-a.value)||(kind==='level'?b.exp-a.exp:0)||String(a.id).localeCompare(String(b.id)));const out=rows.map((x,i)=>({rank:i+1,name:x.name,job:x.job,level:x.level,value:x.value,self:x.id===viewer}));return {kind,ranking:out.slice(0,20),personal:out.find(x=>x.self)||null};}
module.exports={ranking,record,cleared,power};
