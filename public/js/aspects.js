'use strict';
const Aspects=(()=>{
const races={
 "人間": {
  "titles": [
   "超人",
   "英傑",
   "神人"
  ],
  "color": "金",
  "shape": "放射",
  "detail": "光紋",
  "wing": "A4光翼",
  "trial": "英雄の試練"
 },
 "エルフ": {
  "titles": [
   "上位森精族",
   "星樹精族",
   "世界樹の化身"
  ],
  "color": "緑",
  "shape": "花弁",
  "detail": "葉・精霊紋",
  "wing": "葉状翼",
  "trial": "森の精霊試練"
 },
 "ハイエルフ": {
  "titles": [
   "聖森精族",
   "天星精族",
   "神樹精霊王"
  ],
  "color": "白金",
  "shape": "円環",
  "detail": "光輪",
  "wing": "白金光翼",
  "trial": "神樹の試練"
 },
 "ダークエルフ": {
  "titles": [
   "深影精族",
   "月影精族",
   "冥月精霊王"
  ],
  "color": "紫紺",
  "shape": "三日月",
  "detail": "月影紋",
  "wing": "影翼",
  "trial": "冥月の試練"
 },
 "ドワーフ": {
  "titles": [
   "鋼匠族",
   "神鋼族",
   "創造鍛神族"
  ],
  "color": "橙金",
  "shape": "火花",
  "detail": "ルーン・結晶",
  "wing": "なし",
  "trial": "鍛造の試練"
 },
 "獣人": {
  "titles": [
   "霊獣人",
   "神獣人",
   "原初神獣族"
  ],
  "color": "琥珀",
  "shape": "渦",
  "detail": "耳尾の霊光・獣影",
  "wing": "なし",
  "trial": "神獣の試練"
 },
 "竜人": {
  "titles": [
   "上位竜人",
   "古代竜人",
   "原初竜神族"
  ],
  "color": "深紅",
  "shape": "螺旋",
  "detail": "角・鱗発光",
  "wing": "竜翼",
  "trial": "竜魂の試練"
 },
 "魔人": {
  "titles": [
   "上位魔人",
   "魔王種",
   "原初魔神族"
  ],
  "color": "黒紫",
  "shape": "炎",
  "detail": "角・魔力紋",
  "wing": "黒紫魔翼",
  "trial": "魔力の試練"
 },
 "天翼族": {
  "titles": [
   "上位天翼族",
   "熾天族",
   "至高神翼族"
  ],
  "color": "白金",
  "shape": "光柱",
  "detail": "羽根・光輪",
  "wing": "白銀羽翼",
  "trial": "天光の試練"
 },
 "堕天族": {
  "titles": [
   "深淵翼族",
   "冥天族",
   "終焉堕神族"
  ],
  "color": "黒藍",
  "shape": "粒子",
  "detail": "羽根の縁光",
  "wing": "黒銀羽翼",
  "trial": "深淵の試練"
 },
 "吸血鬼": {
  "titles": [
   "上位吸血鬼",
   "真祖",
   "原初血神族"
  ],
  "color": "深紅",
  "shape": "霧",
  "detail": "血晶紋",
  "wing": "紅黒蝙蝠翼",
  "trial": "血晶の試練"
 },
 "鬼人": {
  "titles": [
   "大鬼人",
   "羅刹族",
   "鬼神族"
  ],
  "color": "朱",
  "shape": "炎",
  "detail": "角・鬼神紋・鬼火",
  "wing": "なし",
  "trial": "鬼神の試練"
 },
 "精霊族": {
  "titles": [
   "上位精霊",
   "大精霊",
   "原初精霊神"
  ],
  "color": "水色",
  "shape": "粒子",
  "detail": "精霊光",
  "wing": "半透明精霊翼",
  "trial": "精霊共鳴の試練"
 },
 "妖狐族": {
  "titles": [
   "三尾妖狐",
   "六尾妖狐",
   "九尾天狐"
  ],
  "color": "金紫",
  "shape": "狐火",
  "detail": "三・六・九尾",
  "wing": "なし",
  "trial": "狐火の試練"
 },
 "スライム": {
  "titles": [
   "上位粘体",
   "霊核粘体",
   "原初神粘体"
  ],
  "color": "既存核色",
  "shape": "波紋",
  "detail": "核発光・魔力環",
  "wing": "なし",
  "trial": "核共鳴の試練"
 }
};
const levels=[0,30,60,100,150];
const names=['通常','初覚醒','上位覚醒','完全覚醒','超越覚醒'];
const jobs={
 剣士:['上級剣士','剣聖','剣神'],魔導士:['上級魔導士','大魔導士','魔導神'],
 弓使い:['上級射手','弓聖','天弓神'],格闘家:['上級拳闘士','武聖','武神'],
 召喚士:['上級召喚士','幻獣召喚王','創界召喚神'],騎士:['上級聖騎士','聖騎士王','神聖騎士']
};
Object.assign(jobs,{
 戦士:['上級戦士','戦王','戦神'],暗殺者:['上級暗殺者','影王','影神'],槍使い:['上級槍士','槍聖','槍神'],僧侶:['上級僧侶','聖者','聖導神'],魔物使い:['上級魔物使い','魔獣王','魔獣神'],精霊術師:['上級精霊術師','精霊王','精霊神'],死霊術師:['上級死霊術師','冥霊王','冥霊神'],魔剣士:['上級魔剣士','魔剣聖','魔剣神'],竜騎士:['上級竜騎士','竜騎王','竜騎神'],盗賊:['上級盗賊','盗賊王','影盗神'],錬金術師:['上級錬金術師','錬金王','創錬神'],結界術師:['上級結界術師','結界王','結界神'],呪術師:['上級呪術師','呪術王','呪術神'],賢者:['上級賢者','大賢者','叡智神'],守護騎士:['上級守護騎士','守護聖騎士','守護神騎士'],斥候:['上級斥候','探索王','探索神']
});
const colors={金:'#ffd66b',緑:'#73efaf',白金:'#fff2ce',紫紺:'#9983ff',橙金:'#ffa844',琥珀:'#ecad52',深紅:'#ff4262',黒紫:'#b16aff',黒藍:'#6f8bfd',朱:'#ff6442',水色:'#82eaff',金紫:'#e79cff'};
const slots=['human','elf','high-elf','dark-elf','dwarf','beast','dragon','demon','angel','fallen','vampire','oni','spirit','fox','slime'];
const key=Object.fromEntries(Object.keys(races).map((r,i)=>[r,slots[i]]));
const step=n=>Number.isSafeInteger(n)&&n>0?n:0;
function describe(c){
 const e=c.evolution||{}, a=c.awakening||{}, spec=Object.hasOwn(races,c.race)?races[c.race]:undefined;
 const unlocked=Math.min(4,step(a.unlocked));
 const active=Math.min(unlocked,step(a.active));
 const raceActual=step(e.raceStage),jobActual=step(e.jobStage);
 const race=Math.min(3,raceActual),job=Math.min(3,jobActual);
 const core=['蒼','紅','白'].includes(c.appearance?.core)?c.appearance.core:c.appearance?.eye;
 return {unlocked,active,race,job,raceActual,jobActual,
  raceBranch:raceActual&&typeof e.raceTitle==='string'?e.raceTitle:'',
  jobBranch:jobActual&&typeof e.jobTitle==='string'?e.jobTitle:'',spec,key:spec?key[c.race]:undefined,
  raceName:raceActual?(spec?.titles?.[race-1]||(typeof e.raceTitle==='string'&&e.raceTitle)||c.race):c.race,
  jobName:jobActual?((Object.hasOwn(jobs,c.job)?jobs[c.job][job-1]:undefined)||(typeof e.jobTitle==='string'&&e.jobTitle)||c.job):c.job,
  color:colors[spec?.color]||({蒼:'#64caff',紅:'#ff4262',白:'#f1fbff'})[core]||'#f1fbff',
  wing:!!spec&&spec.wing!=='なし'&&active>=(c.race==='人間'?4:3),
  tails:c.race==='妖狐族'?race*3:0};
}
function progress(c){
 const {unlocked,spec}=describe(c);
 if(!spec||unlocked>=4)return null;
 const stage=unlocked+1, trial=c.awakening?.trial;
 const started=trial?.stage===stage&&Number.isSafeInteger(trial.startWins)&&trial.startWins>=0&&trial.startWins<=step(c.world?.wins);
 const wins=started?Math.min(stage,Math.max(0,step(c.world?.wins)-trial.startWins)):0;
 const title=['','種族試練','覚醒試練',spec.trial,'超越試練'][stage];
 return {stage,level:levels[stage],title,started,wins,ready:!c.battle&&c.level>=levels[stage]&&(!started||wins>=stage)};
}
// Registered candidates, not an approval list. The caller gates the review renderer.
const bakedWings=new Set(['dragon','demon','angel','fallen','spirit','vampire']);
function tailClear(c){
 const look=c.appearance||{};
 return c.race==='妖狐族'&&look.style==='長髪'&&look.hair==='金'&&['紅','白'].includes(look.eye);
}
const registered=new Set(typeof aspectFiles==='undefined'?[]:aspectFiles);
function layers(c,d=describe(c),available=registered,options={}){
 const out=[];
 if(!d.spec)return out;
 const add=kind=>out.push({kind});
 const art=(kind,file)=>{if(available.has(file))out.push({kind,file})};
 const worn=Object.values(c.cosmetics42?.worn||{});
 if(d.active){
   add('aura');
   if(d.active>=2&&!worn.includes('halo'))add('ring');
   if(d.wing&&!worn.includes('wings')&&!bakedWings.has(d.key))art('wings','wing-'+d.key);
 }
 if(options.previewTails===true&&d.tails&&tailClear(c)&&!worn.includes('wings'))art('tails','tail-'+d.tails);
 // Candidate only: never enable by default before visual approval.
 if(options.previewDetails===true&&d.active>=2&&!worn.includes('halo')&&!worn.includes('wings'))art('detail-back','detail-'+d.key);
 if(d.active>=2)art('crest','crest-'+d.key);
 if(d.job)art('job','job-'+c.job);
 if(d.active>=2)add('sparks');
 return out;
}
function referenceEffects(d){
 if(!d.spec||![d.active,d.race,d.job].every((n,i)=>Number.isInteger(n)&&n>=0&&n<=(i?3:4)))return [];
 const out=[];if(d.active||d.race||d.job)out.push("aura");if(d.active>=2||d.race>=2)out.push("ring");if(d.active>=3||d.job>=2)out.push("sparks");return out;
}
return {referenceEffects,races,jobs,names,describe,progress,layers,tailClear,embeddedWing:key=>bakedWings.has(key)};
})();
if(typeof module!=='undefined')module.exports=Aspects;
