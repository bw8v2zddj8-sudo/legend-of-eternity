const test=require('node:test'),a=require('node:assert/strict'),F=require('../public/js/fullbody');
const part=(slot,image,plane='front')=>({slot,asset:'A',image,plane});
test('embedded weapon suppresses only its own equipment slot',()=>{const f={body:'base',embeddedSlots:['main'],parts:[part('main','sword'),part('off','shield','behind'),part('head','hat')]};a.deepEqual(F.compose(f,{main:'A',off:'A',head:'A'}),['shield','base','hat']);});
test('same image and body cannot be drawn twice',()=>{const f={body:'base',parts:[part('main','base'),part('off','same','behind'),part('head','same')]};a.deepEqual(F.compose(f,{main:'A',off:'A',head:'A'}),['same','base']);});
test('unmarked frames retain independent front and back equipment',()=>{a.deepEqual(F.compose({body:'base',parts:[part('main','front'),part('main','back','behind')]},{main:'A'}),['back','base','front']);});
test('duplicate same-slot same-plane equipment is drawn only once',()=>{const f={body:'base',parts:[part('main','first'),part('main','second'),part('main','back','behind')]};a.deepEqual(F.compose(f,{main:'A'}),['back','base','first']);});
test('missing gear leaves base image available',()=>{a.deepEqual(F.compose({body:'base',parts:[part('main','sword')]}),['base']);});
