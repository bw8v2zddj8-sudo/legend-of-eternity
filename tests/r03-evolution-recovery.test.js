const {test}=require('node:test'),a=require('node:assert/strict');
const {availability}=require('../tools/evolution-review/availability.cjs');
const rows=require('../tools/evolution-review/index.json');
test('recovered evolution assets match original hashes and stay isolated',()=>{const result=rows.map(r=>availability(r.sha256));a.equal(result.filter(r=>r.available).length,75);a.ok(result.every(r=>!r.approved));a.ok(result.filter(r=>r.available).every(r=>r.alphaBounds&&r.width>0&&r.height>0));a.deepEqual(availability('unknown'),{available:false,approved:false});});
