const tiers=['Common','Uncommon','Rare','Epic','Legendary','Mythic','Divine','Origin'];
const weights=[10,14,20,30,45,60,80,100];
// Diagnostic only. Anchor is immutable, server-verified issuance or migration snapshot.
function preview(anchor,rank,step){
 if(!anchor || !tiers.includes(anchor.rarity) || !Number.isInteger(rank)||rank<tiers.indexOf(anchor.rarity)||rank>7||!Number.isInteger(step)||step<0||step>10) throw Error('invalid stage');
 const base=weights[tiers.indexOf(anchor.rarity)];
 return Object.fromEntries(Object.entries(anchor.bonus).map(([k,v])=>{if(!Number.isSafeInteger(v)||v<0)throw Error('invalid bonus');const n=(BigInt(v)*BigInt(weights[rank])*BigInt(100+5*step)+BigInt(base*50))/BigInt(base*100);if(n>BigInt(Number.MAX_SAFE_INTEGER))throw Error('overflow');return [k,Number(n)];}));
}
module.exports={preview,tiers};
