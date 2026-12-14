const RACES = ["人間", "エルフ", "ダークエルフ", "ハイエルフ", "ドワーフ", "獣人", "竜人", "魔人", "天翼族", "堕天族", "吸血鬼", "鬼人", "精霊族", "妖狐族", "スライム"];
const CLASSES = ["剣士", "騎士", "戦士", "魔導士", "暗殺者", "弓使い", "槍使い", "格闘家", "僧侶", "召喚士", "魔物使い", "精霊術師", "死霊術師", "魔剣士", "竜騎士", "盗賊", "錬金術師", "結界術師", "呪術師", "賢者", "守護騎士", "斥候"];
const TALENTS = [
  {name:'平凡な才覚',rarity:'Common',weight:7400,desc:'努力で着実に成長する。'},
  {name:'鋭敏な感覚',rarity:'Rare',weight:2000,desc:'回避と探索に優れる。'},
  {name:'魔力共鳴',rarity:'Epic',weight:450,desc:'魔法の扱いに長ける。'},
  {name:'英雄の器',rarity:'Legendary',weight:100,desc:'困難を越えるほど力を増す。'},
  {name:'神話の継承者',rarity:'Mythic',weight:30,desc:'極めて稀な才能。'},
  {name:'無限進化',rarity:'ORIGIN',weight:20,desc:'未知の可能性を秘める。'}
];
function talentRoll() { let n=Math.floor(Math.random()*10000); for (const t of TALENTS) { if(n<t.weight) return {name:t.name,rarity:t.rarity,description:t.desc}; n-=t.weight; } return {name:TALENTS[0].name,rarity:'Common',description:TALENTS[0].desc}; }
const looks={bodyColor:["蒼","緑","紅","紫"],wing:["標準","黒","白","金"],horn:["標準","黒","白"],tail:["標準","黒","白"],hair:['漆黒','銀','金','栗色','蒼'],style:['短髪','長髪','束ね髪'],leftEye:['同色','紅','白','蒼','金','緑'],eye:['紅','白','蒼','金','緑'],outfit:['旅人','騎士','魔導士'],aura:['なし','蒼','金','紫']};
Object.assign(looks,{"skin": ["標準", "明るい", "褐色"], "ear": ["標準", "長耳", "短耳"], "beard": ["標準", "短い", "長い"], "fur": ["標準", "黒", "白", "栗色"], "scale": ["標準", "紅", "蒼", "黒"], "halo": ["標準", "金", "白", "なし"], "wingShape": ["標準", "羽根", "蝶型", "竜翼"], "fang": ["標準", "短い", "長い"], "core": ["標準", "紅", "白", "金"], "texture": ["標準", "透明", "結晶"], "shape": ["標準", "丸型", "しずく型"]});
function appearance(input={}) {
 return Object.fromEntries(Object.entries(looks).map(([k,v])=>[k,v.includes(input?.[k])?input[k]:v[0]]));
}
function awaken(c) {
 if(c.talent?.name==='万象創世'){if(c.originVersion===14)return c;return originForm({...c,job:'魔剣士',race:'人間',originVersion:14,originBonus:0},c.form||0);}
 return originForm({...c,originVersion:14,job:'魔剣士',race:'人間',appearance:{hair:'漆黒',style:'短髪',eye:'紅',leftEye:'白',outfit:'騎士',aura:'紫'},form:0,talent:{name:'万象創世',rarity:'Origin',description:'世界の理を学び、未知の可能性を創造する。'},atk:c.atk+48,def:c.def+40,mag:c.mag+60,agi:c.agi+35,maxHp:c.maxHp+400,hp:c.hp+400,maxMp:c.maxMp+150,mp:c.mp+150},0);
}
function originForm(c,form){const old=c.originBonus||0;const bonus=[0,100,500][form];const maxMp=[100000,10000000,10000000][form]+c.level*5;return {...c,form,originBonus:bonus,atk:c.atk-old+bonus,def:c.def-old+bonus,mag:c.mag-old+bonus,agi:c.agi-old+bonus,maxMp,mp:maxMp};}
function makeCharacter(input) {
  const name=String(input.name||'').trim();
  if(name.length<2 || name.length>12) throw Object.assign(new Error('名前は2〜12文字で入力してください。'),{status:400});
  if(!RACES.includes(input.race)||!CLASSES.includes(input.job)) throw Object.assign(new Error('種族または職業を選択してください。'),{status:400});
  const base={剣士:[12,8,5,8],魔導士:[5,6,14,8],守護騎士:[8,14,6,5],斥候:[8,6,7,14]}[input.job] || (['魔剣士','竜騎士'].includes(input.job)?[11,8,11,7]:['賢者','召喚士','精霊術師','死霊術師','呪術師','錬金術師'].includes(input.job)?[5,6,14,8]:['騎士','結界術師','僧侶'].includes(input.job)?[8,14,6,5]:['暗殺者','弓使い','盗賊'].includes(input.job)?[8,6,7,14]:[12,8,5,8]);
  return {appearance:appearance(input.appearance),name,race:input.race,job:input.job,level:1,exp:0,hp:100,maxHp:100,mp:50,maxMp:50,atk:base[0],def:base[1],mag:base[2],agi:base[3],points:0,gold:100,weapon:'初心者の武器',armor:'旅人の服',potions:3,talent:talentRoll(),createdAt:Date.now(),floor:1,clearedFloor:0,battle:null};
}
function publicUser(u) { return {id:u.id,username:u.username,character:u.character,updatedAt:u.updatedAt}; }
function enemyFor(level, floor=1) { const names=['迷い森のスライム','灰牙ウルフ','古代遺跡の守衛','深淵の番人']; const idx=Math.min(3,Math.floor((floor-1)/3)); return {name:names[idx],hp:35+level*9+floor*7,maxHp:35+level*9+floor*7,atk:5+level*2+floor,def:2+Math.floor(level/2),exp:22+floor*8,gold:12+floor*4}; }
function applyBattle(character, action, floor=1, currentEnemy=null) {
  const c=structuredClone(character); const enemy=currentEnemy?structuredClone(currentEnemy):enemyFor(c.level,floor); let log=[];
  if(action==='potion') { if(c.potions<=0) throw Object.assign(new Error('ポーションがありません。'),{status:400}); if(c.hp>=c.maxHp) throw Object.assign(new Error('HPは満タンです。'),{status:400}); c.potions--; const heal=Math.min(45,c.maxHp-c.hp); c.hp+=heal; log.push(`ポーションでHPが${heal}回復した。`); }
  else if(action==='attack'||action==='skill') { const origin=c.talent?.name==='万象創世';const cost=action==='skill'?(origin?[6,1,0][c.form||0]:12):0; if(c.mp<cost) throw Object.assign(new Error('MPが足りません。'),{status:400}); c.mp-=cost; const mult=action==='skill'?1.9:1; const damage=Math.max(1,Math.floor((c.atk+(action==='skill'?c.mag:0))*mult-enemy.def)); enemy.hp-=damage; log.push(`${action==='skill'?'スキル':'攻撃'}！ ${enemy.name}に${damage}ダメージ。`); }
  else throw Object.assign(new Error('不明な行動です。'),{status:400});
  let victory=enemy.hp<=0;
  if(victory) { c.exp+=enemy.exp;c.gold+=enemy.gold;log.push(`${enemy.name}を撃破！ EXP ${enemy.exp} / G ${enemy.gold}を獲得。`); while(c.exp>=c.level*50){c.exp-=c.level*50;c.level++;c.maxHp+=12;c.maxMp+=5;c.hp=c.maxHp;c.mp=c.maxMp;c.points+=3;log.push(`レベルアップ！ Lv.${c.level}（能力ポイント+3）`);} }
  else { const damage=Math.max(1,enemy.atk-c.def); c.hp=Math.max(0,c.hp-damage);log.push(`${enemy.name}の反撃！ ${damage}ダメージ。`); if(c.hp===0){c.hp=Math.max(1,Math.floor(c.maxHp*.25));log.push('力尽きた……街へ戻され、所持金の一部を失った。');c.gold=Math.floor(c.gold*.9);} }
  if(c.talent?.name==='万象創世'){c.mp=Math.min(c.maxMp,c.mp+Math.ceil(c.maxMp*[.01,.1,1][c.form||0]));c.hp=Math.min(c.maxHp,c.hp+Math.ceil(c.maxHp*.05));} return {character:c,enemy:{...enemy,hp:Math.max(0,enemy.hp)},victory,log};
}
module.exports={originForm,appearance,awaken,RACES,CLASSES,TALENTS,makeCharacter,publicUser,enemyFor,applyBattle};
