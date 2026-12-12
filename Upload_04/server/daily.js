const rewards=[['gold','1,000ゴールド',1000],['potions','回復薬 ×5',5],['phantom','幻獣召喚券 ×1',1],['evolution','進化素材 ×20',20],['divine','神装召喚券 ×1',1],['cosmetic','幻装召喚券 ×1',1],['choice','選択交換券 ×1',1]];
const day=now=>new Date(now+9*3600000).toISOString().slice(0,10);
function view(c,now=Date.now()){const d=c.daily42||{count:0,last:''};return {count:d.count,last:d.last,today:day(now),available:d.count<7&&(!d.last||d.last<day(now)),rewards:rewards.map(r=>r[1]),wallet:c.rewardWallet42||{}};}
function claim(c,now=Date.now()){const v=view(c,now);if(!v.available)throw Object.assign(new Error('本日の報酬は受取済み、または全報酬受取済みです。'),{status:409});const [key,label,n]=rewards[v.count];if(key==='gold'||key==='potions')c[key]=(c[key]||0)+n;else{c.rewardWallet42??={};c.rewardWallet42[key]=(c.rewardWallet42[key]||0)+n;}c.daily42={count:v.count+1,last:v.today};return {character:c,daily:view(c,now),reward:label};}
module.exports={view,claim};
