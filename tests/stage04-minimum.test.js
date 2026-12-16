const test=require('node:test'),a=require('node:assert/strict'),M=require('../public/js/stage04-motion');
test('nine distinct fallback motions preserve original sprite',()=>{a.equal(Object.keys(M.poses).length,9);a.equal(new Set(Object.values(M.poses).map(JSON.stringify)).size,9);a.equal(M.play(null,'attack'),false);});
