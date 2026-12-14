const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const A=require('../public/js/aspects'),G=require('../server/game');
const files=new Set(fs.readdirSync(path.join(__dirname,'../public/art/aspects')).filter(x=>x.endsWith('.webp')).map(x=>x.slice(0,-5)));
test('candidate layer contract: all races/jobs/stages/cosmetic conflicts',()=>{
 assert.equal(files.size,65);let count=0;
 for(const race of G.RACES)for(const job of G.CLASSES)for(let active=0;active<=4;active++)for(let stage=0;stage<=3;stage++)for(const worn of [{},{back:'wings'},{head:'halo'},{back:'wings',head:'halo'}]){
 const c={race,job,awakening:{unlocked:4,active},evolution:{raceStage:stage,jobStage:stage},cosmetics42:{worn}};const before=structuredClone(c),d=A.describe(c),layers=A.layers(c,d,files),k=layers.map(x=>x.kind);
 assert.equal(new Set(k).size,k.length);assert(layers.every(x=>!x.file||files.has(x.file)));assert(!k.includes('detail')&&!k.includes('tails'));assert.equal(k.includes('job'),stage>0);assert.equal(k.includes('crest'),active>=2);assert.equal(k.includes('ring'),active>=2&&!worn.head);assert.equal(k.includes('wings'),d.wing&&!worn.back&&!['dragon','demon','angel','fallen','spirit','vampire'].includes(d.key));assert.deepEqual(c,before);assert(A.layers(c,d,new Set()).every(x=>!x.file));count++;
 }assert.equal(count,26400);
});
test('unknown and inherited race keys cannot produce overlays',()=>{for(const race of ['unknown','constructor','toString','__proto__',null]){const c={race,job:'剣士',awakening:{unlocked:4,active:4},evolution:{jobStage:3}};const d=A.describe(c);assert.equal(d.spec,undefined);assert.equal(d.wing,false);assert.deepEqual(A.layers(c,d,files),[]);assert.equal(A.progress(c),null);}});
