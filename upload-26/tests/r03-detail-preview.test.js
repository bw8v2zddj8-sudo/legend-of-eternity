const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const A=require('../public/js/aspects');
const files=new Set(fs.readdirSync(__dirname+'/../public/art/aspects').map(x=>x.replace(/\.webp$/,'')));
test('detail preview opt-in only, all races and stages, cosmetic exclusions',()=>{
 let count=0;for(const race of Object.keys(A.races))for(let active=0;active<=4;active++)for(const worn of [{},{back:'wings'},{head:'halo'},{back:'wings',head:'halo'}]){
 const c={race,awakening:{unlocked:4,active},cosmetics42:{worn}},d=A.describe(c),before=structuredClone(c);
 assert(!A.layers(c,d,files).some(x=>x.kind==='detail-back'));
 const detail=A.layers(c,d,files,{previewDetails:true}).filter(x=>x.kind==='detail-back');
 assert.equal(detail.length,active>=2&&!worn.back&&!worn.head?1:0);if(detail.length)assert.equal(detail[0].file,'detail-'+d.key);
 assert(!A.layers(c,d,new Set(),{previewDetails:true}).some(x=>x.kind==='detail-back'));assert.deepEqual(c,before);count++;
 }assert.equal(count,300);
});
