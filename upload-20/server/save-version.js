'use strict';
const {createHash}=require('node:crypto');
const {base}=require('./aptitude');
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
function problem(c){
 if(!record(c))return 'character';
 if(c.worldVersion!==20)return 'world-version';
 if(c.balanceVersion!==6)return 'balance-version';
 if(Object.hasOwn(c,'originVersion')&&c.originVersion!==14)return 'origin-version';
 if(![c.world,c.aptitude,c.equipment,c.equipment?.worn,c.evolution,c.talent].every(record)
   ||!Array.isArray(c.equipment.items)||!Array.isArray(c.world.skills)
   ||!['wins','materials','story','region'].every(k=>Number.isFinite(c.world[k]))
   ||!Object.keys(base).every(k=>Number.isFinite(c[k])&&Number.isFinite(c.aptitude.birth?.[k])&&Number.isFinite(c.aptitude.growth?.[k])))
   return 'structure';
 return null;
}
const {isOwner}=require('./owner42');
function mismatch(user){
 const c=user?.character;
 if(!c)return false;
 const marks=[c.talent?.name==='万象創世',c.aptitude?.type==='万象創世',c.originVersion===14];
 return isOwner(user)?!marks.every(Boolean):marks.some(Boolean)||Object.hasOwn(c,'originVersion')||!!c.originBonus||!!c.form;
}
function guard(user){
 const reason=mismatch(user)?'identity':user.character==null?null:problem(user.character);
 if(reason){
  console.warn('save-hold',user.id,reason);
  throw Object.assign(new Error('保存状態の確認が必要です。変更は保留されました。'),{status:409});
 }
}
// Offline only. The caller must verify provenance and units independently.
// Never accept an attestation from an HTTP client.
function normalizeReviewed(user,review){
 const c=user.character;
 if(c?.worldVersion===20){guard(user);return structuredClone(user)}
 const digest=createHash('sha256').update(JSON.stringify(user)).digest('hex');
 if(c?.worldVersion!=='20'||review?.id!==user.id||review.sha256!==digest||
    review.units!=='R01' || !review.source?.trim() || !review.reviewer?.trim())
   throw Error('review required');
 const copy=structuredClone(user);
 copy.character.worldVersion=20;
 guard(copy);
 return copy;
}
module.exports={mismatch,problem,guard,normalizeReviewed};
