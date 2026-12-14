const test=require('node:test');const assert=require('node:assert/strict');const G=require('../server/game');
test('character creation validates and initializes stats',()=>{const c=G.makeCharacter({name:'テスト騎士',race:'人間',job:'剣士'});assert.equal(c.level,1);assert.equal(c.maxHp,100);assert.equal(c.atk,12);assert.ok(G.TALENTS.some(t=>t.rarity===c.talent.rarity));});
test('invalid character data is rejected',()=>{assert.throws(()=>G.makeCharacter({name:'x',race:'人間',job:'剣士'}));});
test('battle attack awards rewards on victory',()=>{const c=G.makeCharacter({name:'試験者',race:'人間',job:'剣士'});c.atk=100;const r=G.applyBattle(c,'attack',1);assert.equal(r.victory,true);assert.ok(r.character.exp>0);assert.ok(r.character.gold>100);});
test('potion consumes one and heals',()=>{const c=G.makeCharacter({name:'試験者',race:'人間',job:'剣士'});c.hp=30;const r=G.applyBattle(c,'potion',1);assert.equal(r.character.potions,2);assert.equal(r.character.hp,74);});
test('battle can continue against the same damaged enemy',()=>{const c=G.makeCharacter({name:'連戦騎士',race:'人間',job:'剣士'});const first=G.applyBattle(c,'attack',1);assert.ok(first.enemy.hp<first.enemy.maxHp);const second=G.applyBattle(first.character,'attack',1,first.enemy);assert.ok(second.enemy.hp<first.enemy.hp);});

test('migration preserves progress and is idempotent',()=>{const c=G.makeCharacter({name:'試験者',race:'人間',job:'剣士'});c.level=7;c.gold=321;const a=G.awaken(c);assert.equal(a.level,7);assert.equal(a.gold,321);assert.equal(a.talent.name,'万象創世');assert.deepEqual(G.awaken(a),a);assert.ok(a.hp<=a.maxHp);});
test('appearance is allowlisted',()=>{assert.equal(G.appearance({hair:'銀'}).hair,'銀');assert.equal(G.appearance({hair:'invalid'}).hair,'漆黒');});
