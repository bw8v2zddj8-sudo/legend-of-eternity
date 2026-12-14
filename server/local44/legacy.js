'use strict';
// Offline only. Use a verified historical server backup and operator-reviewed IDs.
const {isDeepStrictEqual:same}=require('node:util');
const L=require('./integration');
const E=require('../equipment');
function restore(current,backup,approved){
 if(!Array.isArray(approved)||new Set(approved).size!==approved.length)throw Error('確認対象が重複しています');
 const db=structuredClone(current),now=L.locations(db),past=L.locations(backup),before=new Map(now);
 for(const id of approved){
  const a=now.get(id),b=past.get(id),item=a?.item;
  if(typeof id!=='string'||!a||!b||a.listed||b.listed||a.owner!==b.owner||
    !same(item,b.item)||db.local44?.items['item:'+id]||backup.local44?.items['item:'+id]||
    !Object.hasOwn(E.slots,item.slot)||!E.tiers.includes(item.rarity)||!item.bonus||
    !Object.keys(item.bonus).length||Object.values(item.bonus).some(v=>!Number.isSafeInteger(v)||v<0)||
    (item.upgradeStep??0)!==0||!same(item.processingAnchor,{rarity:item.rarity,bonus:item.bonus}))
    throw Error('復元保留 '+id);
  const user=db.users.find(u=>u.id===a.owner);
  if(!user||user.character.battle||require('../owner42').isOwner(user)||
    !user.username||user.username!==backup.users.find(u=>u.id===a.owner)?.username)throw Error('所有者の確認が必要です');
  require('../save-version').guard(user);
  before.delete(id);
 }
 L.reconcile(db,before,'verified-backup');
 return db;
}
module.exports={restore};
