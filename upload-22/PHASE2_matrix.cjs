const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const Aspects=require('./public/js/aspects'),G=require('./server/game');
const s=fs.readFileSync('public/js/eternity40.js','utf8');
const ctx=vm.createContext({window:{},esc:x=>x,Aspects,state:{user:{appearancePrivilege:false}},cosmeticVisual42:()=>''});
vm.runInContext(s.slice(s.indexOf('const lookOptions='),s.indexOf('const palette='))+s.slice(s.indexOf('const art44Folders='),s.indexOf('function readLook')),ctx);
const options=vm.runInContext('lookOptions',ctx);
let count=0;
const paths=new Set();
for(const race of G.RACES){
 const fields=ctx.raceFields(race);
 function walk(i,appearance){
   if(i<fields.length){
     const k=fields[i];
     for(const v of options[k].slice(0,k==='hair'?3:undefined))walk(i+1,{...appearance,[k]:v});
     return;
   }
   const c=ctx.state.character={appearance:Object.freeze(appearance),race,job:'剣士'};
   const src=html=>html.match(/class="portrait sd-sprite"[^>]* src="([^"]+)"/)[1];
   const base=src(ctx.characterPortrait(c));paths.add(base);
   for(const job of G.CLASSES)for(let stage=0;stage<=4;stage++){
     c.job=job;c.awakening={active:stage,unlocked:4};
     c.evolution={raceStage:stage%4,jobStage:(stage+1)%4};
     const html=ctx.characterPortrait(c);
     assert.equal(src(html),base);
     assert.equal(html.includes('aspect-layer aura'),stage>0);
     assert(!html.includes('/api/portrait/'));
     count++;
   }
 }
 walk(0,{});
}
assert.deepEqual(paths,new Set(require('./PART41_E_paths.json')));
assert.equal(count,74250);
console.log(count,'appearance/job/awakening render checks PASS');
