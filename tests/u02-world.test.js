const test=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs');
const W=require('../public/js/world-u02');
const html=fs.readFileSync('public/index.html','utf8');
const opts=id=>[...html.match(new RegExp('<select id="'+id+'">(.*?)</select>'))[1].matchAll(/<option>(.*?)<\/option>/g)].map(m=>m[1]);
test('U02 lore covers every selectable race and job',()=>{a.equal(opts('race').length,15);a.equal(opts('job').length,22);for(const r of opts('race'))a.ok(W.races[r]);for(const j of opts('job'))a.ok(W.jobs[j]);});
test('U02 region labels cover all six regions and handle invalid values',()=>{a.equal(new Set(Array.from({length:6},(_,i)=>W.region(i+1))).size,6);a.equal(W.region(undefined),W.region(1));a.equal(W.region(99),W.region(6));});
test('U02 styles, scripts and reused background assets exist',()=>{for(const p of ['css/world-u02.css','js/world-u02.js','art/city.webp','art/guild.webp'])a.ok(fs.existsSync('public/'+p));a.ok(html.indexOf('/js/world-u02.js')<html.indexOf('/js/eternity40.js'));});
