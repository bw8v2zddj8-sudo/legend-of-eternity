(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.Equipment44=api;})(typeof window==='undefined'?globalThis:window,function(){
'use strict';
const slots=['main','off','head','body','hands','waist','legs','feet','cloak','neck','ring1','ring2','ear','relic'];
const order=['back','body','armor','face','front','effect'];
function worn(c){const e=c?.equipment||{};return slots.flatMap(slot=>{const item=(e.items||[]).find(i=>i.slot===slot&&i.id===e.worn?.[slot]);return item?[{slot,item}]:[];});}
function resolve(c,manifest={}){const race=c?.talent?.name==='万象創世'?'owner':c?.race||'人間';const form=String(c?.form||0);const set=manifest[race]?.[form];const items=worn(c);if(!set?.base||!set?.complete)return {ready:false,layers:[],items};const layers=[{layer:'body',src:set.base}];for(const {slot,item} of items){const parts=set.items?.[slot]?.[item.id];if(!Array.isArray(parts)||!parts.length)return {ready:false,layers:[],items};for(const p of parts){if(!order.includes(p.layer)||typeof p.src!=='string'||!p.src.startsWith('/art/'))return {ready:false,layers:[],items};layers.push(p);}}return {ready:true,items,layers:layers.sort((a,b)=>order.indexOf(a.layer)-order.indexOf(b.layer))};}
return {slots,order,worn,resolve};});
