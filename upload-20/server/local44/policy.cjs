'use strict';
const limits=Object.freeze({party:4,guild:30,kingdom:30});
const roles=Object.freeze({master:['invite','approve','event','appoint','transfer'],deputy:['invite','approve','event'],officer:['invite','event'],member:[]});
function permits(role,action){return Object.hasOwn(roles,role)&&roles[role].includes(action)}
function canJoin(groups,id,target){return !!target&&Object.hasOwn(limits,target.kind)&&Array.isArray(target.members)&&target.members.length<limits[target.kind]&&!groups.some(g=>g.kind===target.kind&&g.members.includes(id))}
function rating(a,b,score){if(![a,b].every(Number.isSafeInteger)||a<0||b<0||![0,.5,1].includes(score))throw Error('invalid');return Math.round(32*(score-1/(1+10**((b-a)/400))))}
function duel(a,b,mode){return !!a&&!!b&&a.id!==b.id&&a.consent===true&&b.consent===true&&!a.busy&&!b.busy&&(mode==='free'||(mode==='ranked'&&a.eligible===true&&b.eligible===true&&Number.isSafeInteger(a.rating)&&Number.isSafeInteger(b.rating)&&a.rating>=0&&b.rating>=0&&Math.abs(a.rating-b.rating)<=200))}
module.exports={limits,permits,canJoin,rating,duel};
