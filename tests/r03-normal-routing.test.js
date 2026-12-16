const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('public/js/eternity40.js','utf8');
const ctx=vm.createContext({});vm.runInContext(source.slice(source.indexOf('const art44Folders='),source.indexOf('function sdColorFilter'))+'\nthis.route=sdArt;',ctx);
const rows=require('../tools/race-inspection/normal-library/catalog.json');
const ids={'人間':1,'エルフ':2,'ハイエルフ':2,'ダークエルフ':3,'ドワーフ':5,'獣人':6,'竜人':7,'魔人':8,'天翼族':9,'堕天族':10,'吸血鬼':11,'鬼人':12,'精霊族':13,'妖狐族':14,'スライム':15};
const styles={short:'短髪',long:'長髪',tied:'束ね髪'},hair={black:'漆黒',silver:'銀',gold:'金'},eye={red:'紅',white:'白',blue:'蒼',gold:'金',green:'緑'};
test('all humanoid normal catalog selections resolve to their exact existing image',()=>{for(const r of rows.filter(r=>r.race!=='スライム')){const path=ctx.route(ids[r.race],{style:styles[r.style],hair:hair[r.hair],eye:eye[r.eye],leftEye:'同色'},false,0,0,r.race);assert.equal('public'+path,r.path,JSON.stringify(r));assert.ok(fs.existsSync('public'+path));}});
test('all slime shape, body and core combinations resolve to existing images',()=>{for(const shape of ['丸型','しずく型','不定形'])for(const bodyColor of ['蒼','紅','緑','紫','金'])for(const core of ['蒼','紅','白']){const path=ctx.route(15,{shape,bodyColor,core},false,0,0,'スライム');assert.ok(fs.existsSync('public'+path),path);}});
test('legacy human hair and eye settings resolve to released normal art',()=>{const manifest=require('../server/normal-art-manifest.json');for(const style of ['短髪','長髪','束ね髪'])for(const hair of ['栗色','蒼','unknown',null])for(const eye of ['紅','白','蒼','金','緑','unknown']){const p=ctx.route(1,{style,hair,eye,leftEye:'白'},false,0,0,'人間');assert.ok(manifest[p.slice(1)],p);}});
