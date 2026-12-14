const test=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs');
test('legacy inspection remains separate from registered trial entries',()=>{
 const source=fs.readFileSync('review-r03.cjs','utf8');
 a.match(source,/if\(legacyArchive\)jobs\.push/);
 const py=fs.readFileSync('tools/race-inspection/legacy.py','utf8');
 a.match(py,/approved.*is not False/);a.match(py,/alphaBounds/);
});
