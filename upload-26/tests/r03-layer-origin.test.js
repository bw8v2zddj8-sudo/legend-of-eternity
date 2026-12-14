const test=require('node:test'),a=require('node:assert/strict'),F=require('../public/js/fullbody');
const s={race:'人間',job:'剣士',look:[],active:1,cosmetics:[]},g={width:100,height:100};
const wing={kind:'awakening',stage:1,approved:true,identity:F.key(s),plane:'behind',image:'shared',feature:'wing',embedded:false,pivot:[10,20],size:[50,40]};
const f={body:'body',anchors:{neck:[30,40]},aspects:[wing],parts:[{slot:'main',asset:'x',image:'shared',plane:'front'}]};
test('suppressed equipment cannot prevent independent wing positioning',()=>{const layers=F.renderLayers({...f,embeddedSlots:['main']},{main:'x'},s,g);a.equal(layers[0].hash,'shared');a.equal(layers[0].style.left,'20%');});
test('selected equipment sharing image retains full canvas positioning',()=>{const layers=F.renderLayers(f,{main:'x'},s,g);a.deepEqual(layers.map(x=>x.hash),['body','shared']);a.equal(layers[1].style.left,'');});
test('suppressed wing cannot move ordinary effect sharing image',()=>{const aura={...wing,feature:'aura'};const layers=F.renderLayers({...f,parts:[],aspects:[wing,aura],embeddedFeatures:['wing']},{},s,g);a.equal(layers[0].hash,'shared');a.equal(layers[0].style.left,'');});
