'use strict';
const {rating}=require('./policy.cjs');
const amount=n=>Number.isSafeInteger(n)&&n>=0;
const check=(ok,reason)=>{if(!ok)throw Error(reason)};
function transfer(a,b,score){
 const raw=rating(a,b,score);
 const delta=Math.max(-a,Math.min(b,raw));
 check(amount(a+delta)&&amount(b-delta),'range');
 return [a+delta,b-delta];
}
function board(users){
 let rank;
 return users.filter(u=>u.eligible===true&&amount(u.games)&&u.games>=5&&amount(u.rating))
 .sort((a,b)=>b.rating-a.rating||a.id-b.id).slice(0,20).map((u,i,list)=>{
 if(!i||list[i-1].rating!==u.rating)rank=i+1;
 return {rank,id:u.id,rating:u.rating};
 });
}
module.exports={board,transfer};
