const test=require('node:test'),a=require('node:assert/strict'),A=require('../public/js/aspects'),G=require('../server/game'),fs=require('node:fs');
const files=new Set(fs.readdirSync(__dirname+'/../public/art/aspects').map(x=>x.slice(0,-5)));
const select=c=>A.layers(c,A.describe(c),files,{previewTails:true,previewDetails:true});
test('all 45 fox variants and independent racial evolution stages',()=>{
 for(const style of ['短髪','長髪','束ね髪'])for(const hair of ['漆黒','金','銀'])for(const eye of ['紅','白','蒼','緑','金'])for(let n=0;n<=3;n++){
  const c={race:'妖狐族',appearance:{style,hair,eye},evolution:{raceStage:n,jobStage:3}};
  const clear=style==='長髪'&&hair==='金'&&['紅','白'].includes(eye);
  a.deepEqual(select(c).filter(x=>x.kind==='tails').map(x=>x.file),n&&clear?['tail-'+n*3]:[]);
  c.cosmetics42={worn:{back:'wings'}};a.ok(!select(c).some(x=>x.kind==='tails'));
 }
});
test('review layers preserve eligibility and do not mutate any character',()=>{
 const seen=new Set();
 for(const race of G.RACES)for(const job of G.CLASSES)for(let active=0;active<=4;active++)for(let raceStage=0;raceStage<=3;raceStage++)for(let jobStage=0;jobStage<=3;jobStage++){
  const c={race,job,appearance:{style:'長髪',hair:'金',eye:'紅'},evolution:{raceStage,jobStage},awakening:{active,unlocked:4}},before=JSON.stringify(c);
  const layers=select(c),has=k=>layers.some(l=>l.kind===k);
  a.equal(has('job'),!!jobStage);a.equal(has('detail-back'),active>=2);a.equal(has('crest'),active>=2);
  a.equal(has('tails'),race==='妖狐族'&&raceStage>0);
  a.equal(has('wings'),race==='人間'?active===4:['エルフ','ダークエルフ','ハイエルフ'].includes(race)&&active>=3);
  layers.filter(l=>l.file).forEach(l=>seen.add(l.file));a.equal(JSON.stringify(c),before);
 }
 a.equal(seen.size,59);
});
test('legacy core tint and locked awakening',()=>{
 for(const eye of ['蒼','紅','白']){
  const c={race:'スライム',appearance:{eye},awakening:{active:4,unlocked:0}};
  a.equal(A.describe(c).color,A.describe({...c,appearance:{core:eye}}).color);
  a.equal(A.describe({...c,appearance:{core:"標準",eye}}).color,A.describe(c).color);
  a.deepEqual(select(c),[]);
 }
});
