'use strict';
const {describe,progress}=require('../public/js/aspects');
function apply(c,b){
 const reject=()=>{throw Object.assign(new Error('試練の条件または選択した段階を確認してください。'),{status:400})};
 if(!c||c.battle||!Number.isInteger(b?.stage)||b.stage<0||b.stage>4)reject();
 const {unlocked}=describe(c);
 const a={...c.awakening};
 if(b.action==='select'){
   if(b.stage<0||b.stage>unlocked)reject();
   a.active=b.stage;
 }else{
   const p=progress(c);
   if(!p?.ready||b.stage!==p.stage)reject();
   if(!p.started&&b.action==='start'){
     a.trial={stage:p.stage,startWins:c.world?.wins||0};
   }else if(p.started&&b.action==='finish'){
     a.active=a.unlocked=p.stage;
     delete a.trial;
   }else reject();
 }
 c.awakening=a;
 return c;
}
module.exports={apply};
