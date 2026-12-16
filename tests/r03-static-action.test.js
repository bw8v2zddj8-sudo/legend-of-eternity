const test=require('node:test'),a=require('node:assert/strict'),{displayFrame}=require('../public/js/fullbody');
const idle=[{body:'idle'}],attack=[{body:'a'},{body:'b'}],poses={idle,attack};
test('reduced motion displays actual action artwork without animation',()=>{a.deepEqual(displayFrame(poses,attack,'attack',1,true,false),{frame:attack[0],index:0,motion:'attack'});});
test('hidden or ambient motion retains idle and normal playback retains requested frame',()=>{a.equal(displayFrame(poses,attack,'attack',1,true,true).frame,idle[0]);a.equal(displayFrame(poses,attack,'walk',1,true,false).frame,idle[0]);a.equal(displayFrame(poses,attack,'attack',1,false,false).frame,attack[1]);});
