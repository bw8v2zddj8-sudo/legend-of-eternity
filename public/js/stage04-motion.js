const Stage04Motion=(()=>{
 const poses={idle:[[0,0,0,1],[0,-2,0,1],[0,0,0,1]],walk:[[0,0,-2,1],[3,-5,2,1],[0,0,-2,1]],run:[[0,0,-5,1],[7,-9,5,1],[0,0,-5,1]],attack:[[0,0,-8,1],[18,-3,12,1],[0,0,0,1]],magic:[[0,0,0,1],[0,-8,0,1.04],[0,0,0,1]],hit:[[0,0,0,1],[-10,0,-9,.96],[0,0,0,1]],guard:[[0,0,0,1],[-4,3,-5,.94],[0,0,0,1]],victory:[[0,0,0,1],[0,-12,0,1.03],[0,0,0,1]],defeat:[[0,0,0,1],[0,8,-12,.9],[0,8,-12,.9]]};
 const alias={skill:'attack',potion:'magic',awaken:'magic'};const running=new WeakMap();
 function play(host,name){const img=host?.querySelector('.stage04-rig')||host?.querySelector('.sd-sprite');name=alias[name]||name;if(!img||!Object.hasOwn(poses,name))return false;running.get(img)?.cancel();host.dataset.previewMotion=name;if(document.hidden||document.body.dataset.lowLoad==='on'||document.body.dataset.motion43==='off'||matchMedia('(prefers-reduced-motion: reduce)').matches||!img.animate)return true;const loop=['idle','walk','run'].includes(name);const a=img.animate(poses[name].map(([x,y,r,s])=>({translate:`${x}px ${y}px`,rotate:`${r}deg`,scale:String(s)})),{duration:name==='run'?360:name==='idle'?1400:650,iterations:loop?Infinity:1,easing:'ease-in-out'});running.set(img,a);return true;}
 const anchors={main:[78,65,24],off:[22,65,22],head:[50,24,24],body:[50,57,25],hands:[70,64,12],waist:[50,70,16],legs:[50,78,20],feet:[50,90,20],cloak:[50,60,35],neck:[50,46,10],ring1:[76,68,7],ring2:[24,68,7],ear:[65,36,8],relic:[88,40,14]};
 function placement(slot,race){if(race==='スライム')return null;return anchors[slot]||null;}
 return {poses,play,placement};
})();
if(typeof module!=='undefined')module.exports=Stage04Motion;
