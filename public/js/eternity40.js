const $=s=>document.querySelector(s);const $$=s=>[...document.querySelectorAll(s)];
const state={auth:'login',user:null,character:null,view:'home',battle:null,battleMode:'field',logs:[],floor:1};
function effect436(action, target){
 if(['attack','skill','magic','potion','guard','awaken'].includes(action))sound43(action);
 if(!target||document.body.dataset.lowLoad==='on'||matchMedia('(prefers-reduced-motion: reduce)').matches||document.hidden)return;
 const assets={attack:'items43/divine-sword.webp',skill:'phantom43/lightning.webp',magic:'phantom43/cosmic.webp',potion:'phantom43/heal.webp',guard:'phantom43/shield.webp',awaken:'phantom43/aura.webp'};
 if(!assets[action])return;
 target.querySelectorAll('.effect436').forEach(el=>el.remove());
 target.classList.add('effect-host436');
 const img=document.createElement('img');img.className='effect436 fx436-'+action;img.src='/art/'+assets[action];img.alt='';img.setAttribute('aria-hidden','true');
 img.addEventListener('animationend',()=>img.remove(),{once:true});target.append(img);setTimeout(()=>img.remove(),1800);
}
async function api(path,method='GET',data,signal){let r;try{r=await fetch(path,{method,signal,headers:data?{'Content-Type':'application/json'}:{},body:data?JSON.stringify(data):undefined,credentials:'same-origin'});}catch(e){throw Object.assign(Error(e.name==='AbortError'?'通信が中断されました。状態を再確認してください。':'通信できません。接続を確認して再試行してください。'),{name:e.name});}const j=await r.json().catch(()=>({error:'サーバーから正しい応答がありません。'}));if(r.status===503&&['/api/login','/api/register'].includes(path))throw Object.assign(Error('現在、認証サービスを利用できません。時間をおいて再度お試しください。'),{status:503});if(!r.ok)throw Object.assign(new Error(j.error||`通信エラー (${r.status})`),{status:r.status});return j;}
function toast(s){const el=$('#toast');el.textContent=s;el.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('show'),2600);}
function show(id){if(id!=='gameScreen'){if(typeof stopPanel44==='function')stopPanel44();document.body.dataset.scene='home';}['authScreen','createScreen','gameScreen'].forEach(x=>$('#'+x).classList.toggle('hidden',x!==id));}
function authMode(mode){state.auth=mode;$$('[data-auth]').forEach(b=>b.classList.toggle('active',b.dataset.auth===mode));$('#authSubmit').textContent=mode==='login'?'ログインして冒険へ':'アカウントを作成';$('#password').autocomplete=mode==='login'?'current-password':'new-password';$('#authMessage').textContent=mode==='login'?'アカウントにログインしてください。':'ユーザー名3〜16文字、パスワード8文字以上。';}
const lookOptions={hair:['漆黒','銀','金','栗色','蒼'],style:['短髪','長髪','束ね髪'],leftEye:['同色','紅','白','蒼','金','緑'],eye:['紅','白','蒼','金','緑'],outfit:['旅人','騎士','魔導士'],aura:['なし','蒼','金','紫']};
const lookLabels={hair:'髪色',style:'髪型',leftEye:'左目',eye:'瞳',outfit:'衣装',aura:'オーラ'};
const palette={'漆黒':'#20212b','銀':'#dce2ee','金':'#e6bf62','栗色':'#81513a','蒼':'#668de8','紅':'#e85468','白':'#ffffff','緑':'#69c69a','紫':'#a37be9','なし':'transparent'};
function legacyPortrait(a={},form=0,race='人間',job='剣士'){
 if(race==='スライム')return `<svg class="portrait" viewBox="0 0 260 320"><defs><radialGradient id="gel"><stop stop-color="#c7faff"/><stop offset=".6" stop-color="#459fdf"/><stop offset="1" stop-color="#194b93"/></radialGradient></defs><g class="slime-motion"><ellipse cx="130" cy="258" rx="92" ry="14" fill="#101a30" opacity=".6"/><path d="M37 220 Q25 180 65 143 Q104 76 130 82 Q160 82 198 143 Q238 180 223 220 Q210 256 130 256 Q50 256 37 220Z" fill="url(#gel)" stroke="#b9eaff" stroke-width="2"/><ellipse cx="88" cy="155" rx="21" ry="10" fill="white" opacity=".65"/><g class="blink-eyes" fill="#17395c"><ellipse cx="105" cy="205" rx="5" ry="9"/><ellipse cx="155" cy="205" rx="5" ry="9"/></g><circle cx="130" cy="225" r="12" fill="#b8faff" opacity=".8"/></g></svg>`;
 const ears=/エルフ|獣人|妖狐族/.test(race)?'<path d="M87 128L47 91 80 151M173 128L213 91 180 151" fill="#e8bca9" stroke="#514050" stroke-width="2"/>':'';
 const horns=/竜人|魔人|鬼人/.test(race)?'<path d="M82 72Q51 48 65 14L105 55M178 72Q209 48 195 14L155 55" fill="#77768c" stroke="#28243b" stroke-width="2"/>':'';
 const wingRace=/天翼族|堕天族/.test(race);if(wingRace)form=1;
 a={...a,outfit:/騎士|戦士|剣士|槍使い/.test(job)?'騎士':/術師|魔導士|賢者|僧侶|召喚士/.test(job)?'魔導士':'旅人'};

 const hair=palette[a.hair]||'#20212b', eye=palette[a.eye]||'#668de8', left=palette[a.leftEye]||eye, aura=form?'#b193ff':palette[a.aura]||'transparent', cloth=a.outfit==='魔導士'?'#394878':a.outfit==='騎士'?'#242735':'#635044';
 const wings=form?`<g class="wing" fill="#201a36" stroke="#a28cdb" stroke-width="1.4">${[0,1,2,3].map(i=>`<path d="M110 190 Q${28-i*4} ${55+i*27} ${12+i*8} ${72+i*35} Q${45+i*7} ${190+i*13} 110 220Z"/><path d="M150 190 Q${232+i*4} ${55+i*27} ${248-i*8} ${72+i*35} Q${215-i*7} ${190+i*13} 150 220Z"/>`).join('')}</g>`:'';
 return `<svg class="portrait anime-portrait" viewBox="0 0 260 320" role="img" aria-label="キャラクターの姿"><g class="aura-ring" fill="none" stroke="${aura}"><circle cx="130" cy="155" r="110" stroke-width="2" stroke-dasharray="8 5"/><circle cx="130" cy="155" r="100" opacity=".5"/></g>${wings}${ears}${horns}${form===2?'<ellipse cx="130" cy="31" rx="55" ry="11" fill="none" stroke="#fff0c1" stroke-width="3"/>':''}<defs><linearGradient id="faceShade" x2="1" y2="1"><stop stop-color="#fff0df"/><stop offset=".55" stop-color="#f5d7c6"/><stop offset="1" stop-color="#c48f85"/></linearGradient></defs><g stroke="#151827" stroke-width="2" stroke-linejoin="round"><path d="M73 114Q54 38 130 34Q206 38 187 114L194 ${a.style==='長髪'?242:148} 65 ${a.style==='長髪'?242:148}Z" fill="${hair}"/><path d="M31 320L44 245Q60 205 104 193L156 193Q200 205 216 245L229 320Z" fill="${cloth}"/><path d="M105 172L104 204 130 229 156 204 155 172" fill="#e5b8a5"/><path d="M83 90Q130 51 177 90L174 142Q165 172 130 187Q95 172 86 142Z" fill="url(#faceShade)"/><path d="M86 123L94 150 130 181 107 168 94 153Z" fill="#dba99d" stroke="none"/><path class="hair-motion" d="M76 117Q56 75 84 48Q122 13 166 43Q204 55 190 117L177 94 170 119 157 74 141 103 131 69 110 112 112 80 89 118Z" fill="${hair}"/><path d="M84 65Q120 28 159 49L137 51 111 65 93 90Z" fill="#a5a7bf" opacity=".23" stroke="none"/><g class="blink-eyes"><path d="M94 123Q106 115 121 124L118 137Q104 143 96 134Z" fill="#fff"/><path d="M139 124Q154 115 166 123L164 134Q151 143 142 137Z" fill="#fff"/><ellipse cx="109" cy="130" rx="6" ry="9" fill="${left}"/><ellipse cx="151" cy="130" rx="6" ry="9" fill="${eye}"/><circle cx="107" cy="126" r="2.5" fill="white" stroke="none"/><circle cx="149" cy="126" r="2.5" fill="white" stroke="none"/></g><path d="M94 117L120 120M140 120L166 117M129 139L126 150 131 151M121 164Q130 168 139 164" fill="none" stroke="#72505a" stroke-width="1.5"/><path d="M104 198L130 229 156 198 172 214 151 265 130 244 109 265 88 214Z" fill="#34394e" stroke="#c7b18a"/><path d="M45 245L78 217 98 239 76 263 40 270M215 245L182 217 162 239 184 263 220 270" fill="#62677e" stroke="#b7ad9b"/><path d="M130 244V320" stroke="#c7b18a"/><path d="M130 230l9 13 -9 13 -9 -13Z" fill="${eye}" stroke="#e7d9b3"/></g></svg>`;
}
const jobNames=['剣士','騎士','戦士','魔導士','暗殺者','弓使い','槍使い','格闘家','僧侶','召喚士','魔物使い','精霊術師','死霊術師','魔剣士','竜騎士','盗賊','錬金術師','結界術師','呪術師','賢者','守護騎士','斥候'];
const jobColors=['#536eaa','#9caec4','#a74e40','#6352a1','#363047','#497b62','#b18b4c','#a76445','#e2d6ad','#865c9b','#7b6546','#4b9b8d','#51435f','#392c52','#934d59','#62574c','#b08a47','#598aab','#844e83','#c3a66e','#7895a7','#55735c'];
// Part 22: localized color overlays, preserving the original linework.
const sdRegions={
1:[212,287,[[30,15],[87,0],[109,27],[105,48],[83,55],[69,45],[43,57],[29,43]], [47,62],[70,62]],
2:[278,282,[[66,32],[91,26],[116,47],[133,76],[125,112],[112,91],[105,63],[82,49],[65,66]], [78,65],[100,65]],
3:[233,285,[[28,15],[78,0],[118,15],[139,51],[126,85],[110,65],[90,35],[73,49],[45,54],[30,80]], [56,61],[76,61]],
4:[265,304,[[54,29],[87,23],[109,42],[115,73],[103,65],[86,46],[67,64],[55,78]], [67,64],[91,64]],
5:[277,294,[],[74,49],[94,49]],
6:[199,307,[[20,22],[69,15],[94,36],[91,55],[76,48],[59,40],[39,53],[22,46]], [39,57],[58,57]],
7:[276,307,[[30,29],[68,16],[95,35],[91,52],[73,46],[55,37],[42,57],[32,77]], [53,56],[72,55]],
8:[251,310,[[32,24],[76,18],[97,37],[99,55],[84,47],[67,39],[49,53],[33,73]], [51,54],[74,54]],
9:[297,310,[[48,25],[91,20],[110,42],[111,65],[95,52],[77,40],[60,55],[51,75]], [67,56],[87,56]],
10:[294,310,[[44,20],[90,14],[116,40],[108,55],[89,43],[70,36],[53,51]], [68,56],[88,56]],
11:[271,279,[[40,10],[92,0],[121,24],[118,45],[101,51],[85,30],[65,46],[48,50]], [57,52],[83,52]],
12:[297,287,[[27,15],[75,4],[116,25],[105,45],[90,34],[68,30],[47,45]], [60,51],[80,51]],
13:[294,287,[[45,16],[100,12],[123,35],[116,58],[99,48],[79,32],[62,48],[47,67]], [67,57],[89,57]],
14:[283,286,[[29,19],[79,12],[108,36],[108,57],[91,48],[71,34],[48,54],[34,76]], [58,57],[80,57]]};
const art44Folders={1:'human44',2:'elf44',3:'darkelf44',5:'dwarf44',6:'beast44',7:'dragonkin44',8:'demon44',9:'angel44',10:'fallen44',11:'vampire44',12:'oni44',13:'spirit44',14:'fox44',15:'slime44'};
function normalizeHuman33(a={}){const valid=(k,values,fallback)=>values.includes(a[k])?a[k]:fallback;const eye=valid('eye',['紅','白','蒼','金','緑'],'蒼');return {...a,hair:valid('hair',['漆黒','銀','金','栗色','蒼'],'金'),eye,leftEye:valid('leftEye',['同色','紅','白','蒼','金','緑'],'同色'),skin:'標準',style:valid('style',['短髪','長髪','束ね髪'],'短髪')};}
const elfRaces35=['エルフ','ハイエルフ','ダークエルフ'];
function normalizeElf35(a={},race='エルフ'){return {...a,hair:['漆黒','銀','金'].includes(a.hair)?a.hair:race==='ダークエルフ'?'銀':'金',eye:['紅','白','蒼','金','緑'].includes(a.eye)?a.eye:race==='ダークエルフ'?'紅':'緑',leftEye:'同色',style:elfRaces35.includes(race)&&['長髪','束ね髪'].includes(a.style)?a.style:'短髪'};}
function normalizeSlime41(a={}){const pick=(v,opts,d)=>opts.includes(v)?v:d;return {shape:pick(a.shape,['丸型','しずく型','不定形'],'丸型'),bodyColor:pick(a.bodyColor,['蒼','紅','緑','紫','金'],'蒼'),core:pick(a.core,['蒼','紅','白'],['蒼','紅','白'].includes(a.eye)?a.eye:'白')};}
function slimeArt41(a){const x=normalizeSlime41(a);return `/art/slime44/new/${({'丸型':'round','しずく型':'drop','不定形':'amorphous'})[x.shape]}/${({蒼:'blue',紅:'red',緑:'green',紫:'purple',金:'gold'})[x.bodyColor]}-${({蒼:'blue',紅:'red',白:'white'})[x.core]}.webp`;}
function sdArt(i,a={},special,form=0,stage=0,race=""){
 if(i===15&&!special)return slimeArt41(a);
 if(i===1&&!special){a=normalizeHuman33(a);if(!['漆黒','銀','金'].includes(a.hair))a.hair='漆黒';}
 if(!special&&(i===7||i===8||i===9||i===10))a={...a,leftEye:'同色'};
 if(!special&&(i===5||i===6||i===7||i===8||i===9||i===10||i===11||i===12||i===13||i===14))a={...a,hair:['漆黒','銀','金'].includes(a.hair)?a.hair:'金'};
 if(!special&&(i===5||i===6||i===7||i===8||i===9||i===10||i===11||i===12||i===13||i===14))a={...a,eye:['紅','白','蒼','金','緑'].includes(a.eye)?a.eye:'金',leftEye:'同色'};
 if(!special&&(i===2||i===3)){race=race||(i===3?'ダークエルフ':'エルフ');a=normalizeElf35(a,race);}
 if(!special&&(i===11||i===12))a={...a,eye:['紅','白','蒼','金','緑'].includes(a.eye)?a.eye:'紅',leftEye:'同色'};
 if(!special&&(i===13||i===14))a={...a,eye:['紅','白','蒼','金','緑'].includes(a.eye)?a.eye:i===13?'緑':'紅',leftEye:'同色'};
 const tier=Number(form)>=2||Number(stage)>=3?2:Number(form)>0||Number(stage)>0?1:0;
 if(special)return '/art/sd/0.webp?v=42d';
 if(!art44Folders[i])return `/art/sd/${i}${tier?`-awake${tier}`:''}.webp?v=41`;
 const idx=(arr,v,d)=>arr.includes(v)?arr.indexOf(v):d, eyes=['紅','白','蒼','金','緑'];
 const defaults={1:2,2:4,3:0,5:3,6:3,7:3,8:0,9:2,10:0,11:0,12:0,13:4,14:0,15:2};
 const r=idx(eyes,a.eye,defaults[i]),l=idx(eyes,a.leftEye,r),h=idx(['漆黒','銀','金','栗色','蒼'],a.hair,i===3?1:2);
 const folder=i===2&&race==='ハイエルフ'?'highelf44':art44Folders[i];
 const humanHair=[0,1,2].includes(h)?h:0;
 if(i===5||i===6||i===7||i===8||i===9||i===10||i===11||i===12||i===13||i===14){const style=a.style==='長髪'?'long':a.style==='束ね髪'?'tied':'short';return `/art/${art44Folders[i]}/${style}/${['black','silver','gold'][humanHair]}-${['red','white','blue','gold','green'][r]}.webp`;}
 if(i===3){const style=a.style==='長髪'?'long':a.style==='束ね髪'?'tied':'short';return `/art/darkelf44/${style}/${['black','silver','gold'][h]}-${['red','white','blue','gold','green'][r]}.webp`;}
 if(i===2&&race==='ハイエルフ'){const style=a.style==='長髪'?'long':a.style==='束ね髪'?'tied':'short';return `/art/highelf44/${style}/${['black','silver','gold'][h]}-${['red','white','blue','gold','green'][r]}.webp`;}
 if(i===2&&race==='エルフ'&&a.style!=='短髪'){const style=a.style==='長髪'?'long':'tied';return `/art/elf44/${style}/${['black','silver','gold'][h]}-${['red','white','blue','gold','green'][r]}.webp`;}
 if(i===1&&a.style!=='短髪'){const style=a.style==='長髪'?'long':'tied';return `/art/human44/${style}/${['black','silver','gold'][humanHair]}-${['red','white','blue','gold','green'][r]}.webp`;}
 const key=i===1?`${humanHair}-${r}-${r}-0`:i===2||i===3?`${h}-${r}-${l}`:i===15?`${idx(['蒼','緑','紅','紫'],a.bodyColor,0)}-${r}-${l}`:`${r}-${l}`;
 return `/art/${folder}/${key}.webp`;
}
function sdColorFilter(i,a,special){if(special||i===15||i===1||i===2||i===3||i===5||i===6||i===7||i===8||i===9||i===10||i===11||i===12||i===13||i===9||i===10||i===11||i===12||i===13||i===14||!sdRegions[i])return '';const [w,h,poly,l,r]=sdRegions[i];const k=Math.min(190/w,180/h);const colors={漆黒:'#25232e',銀:'#dce2ee',金:'#e6bf62',栗色:'#81513a',蒼:'#668de8',紅:'#e85468',白:'#ffffff',緑:'#69c69a'};const shapes=[];if(poly.length&&colors[a.hair])shapes.push(`<polygon points="${poly.map(p=>p.map(x=>x/k).join(',')).join(' ')}" fill="${colors[a.hair]}"/>`);for(const [p,c] of [[l,colors[a.leftEye]||colors[a.eye]],[r,colors[a.eye]]])if(c)shapes.push(`<ellipse cx="${p[0]/k}" cy="${p[1]/k}" rx="${3/k}" ry="${4/k}" fill="${c}"/>`);if(!shapes.length)return '';return `<svg class="sd-local-color" style="mask-image:url(/art/sd/${i}.webp);-webkit-mask-image:url(/art/sd/${i}.webp)" viewBox="0 0 ${w} ${h}" aria-hidden="true">${shapes.join('')}</svg>`;}
const raceExtras={"人間": [], "エルフ": ["ear"], "ハイエルフ": ["ear"], "ダークエルフ": ["ear"], "ドワーフ": ["beard"], "獣人": ["ear", "tail", "fur"], "竜人": ["horn", "scale", "wing", "wingShape", "tail"], "魔人": ["horn", "wing", "wingShape", "tail"], "天翼族": ["wing", "wingShape", "halo"], "堕天族": ["wing", "wingShape", "halo"], "吸血鬼": ["fang"], "鬼人": ["horn"], "精霊族": ["wing", "wingShape"], "妖狐族": ["ear", "tail", "fur"]};
function raceParts(a,race,special){if(special)return {back:'',front:''};const fields=raceExtras[race]||[];const has=k=>fields.includes(k)&&a[k]&&a[k]!=='標準';const colors={黒:'#30273d',白:'#eeeafa',金:'#d9b76e',栗色:'#976343'};const col=k=>colors[a[k]]||'#b39a83';let back='',front='';if(has('tail'))back+=`<path data-part="tail" d="M119 155 Q185 188 177 115 Q194 135 190 160 Q180 195 119 170Z" fill="${col('tail')}"/>`;if(has('ear')){const y=a.ear==='長耳'?38:59;front+=`<path data-part="ear" d="M72 77L43 ${y}L83 65Z M128 77L157 ${y}L117 65Z" fill="#e3b8a1"/>`;}if(has('horn'))front+=`<path data-part="horn" d="M72 51Q53 30 62 12L88 48Z M128 51Q147 30 138 12L112 48Z" fill="${col('horn')}"/>`;if(has('wingShape')||has('wing')){const shape=a.wingShape==='蝶型'?'M100 120Q0 -10 12 80Q-10 160 100 145Z':a.wingShape==='竜翼'?'M100 120L8 28L20 105L48 90L62 145Z':'M100 120Q20 20 8 30L22 88L12 100L48 145Z';back+=`<g data-part="wing" fill="${col('wing')}"><path d="${shape}"/><path d="${shape}" transform="translate(200 0) scale(-1 1)"/></g>`;}const svg=(body,layer)=>body?`<svg class="race-parts race-parts-${layer}${layer==='back'?' sd-effect-wings':''}" viewBox="0 0 200 200" aria-hidden="true"><g stroke="#51465b" stroke-width="1.4" stroke-linejoin="round">${body}</g></svg>`:'';return {back:svg(back,'back'),front:svg(front,'front')};}
const staticArt45=new Set(["/art/normal-static/human44/0-0-0-0.png","/art/normal-static/human44/0-1-1-0.png","/art/normal-static/human44/0-2-2-0.png","/art/normal-static/human44/0-3-3-0.png","/art/normal-static/human44/0-4-4-0.png","/art/normal-static/human44/1-0-0-0.png","/art/normal-static/human44/1-1-1-0.png","/art/normal-static/human44/1-2-2-0.png","/art/normal-static/human44/1-3-3-0.png","/art/normal-static/human44/1-4-4-0.png","/art/normal-static/human44/2-0-0-0.png","/art/normal-static/human44/2-1-1-0.png","/art/normal-static/human44/2-2-2-0.png","/art/normal-static/human44/2-3-3-0.png","/art/normal-static/human44/2-4-4-0.png","/art/normal-static/human44/long/black-red.png","/art/normal-static/human44/long/black-white.png","/art/normal-static/human44/long/black-blue.png","/art/normal-static/human44/long/black-gold.png","/art/normal-static/human44/long/black-green.png","/art/normal-static/human44/long/silver-red.png","/art/normal-static/human44/long/silver-white.png","/art/normal-static/human44/long/silver-blue.png","/art/normal-static/human44/long/silver-gold.png","/art/normal-static/human44/long/silver-green.png","/art/normal-static/human44/long/gold-red.png","/art/normal-static/human44/long/gold-white.png","/art/normal-static/human44/long/gold-blue.png","/art/normal-static/human44/long/gold-gold.png","/art/normal-static/human44/long/gold-green.png","/art/normal-static/human44/tied/black-red.png","/art/normal-static/human44/tied/black-white.png","/art/normal-static/human44/tied/black-blue.png","/art/normal-static/human44/tied/black-gold.png","/art/normal-static/human44/tied/black-green.png","/art/normal-static/human44/tied/silver-red.png","/art/normal-static/human44/tied/silver-white.png","/art/normal-static/human44/tied/silver-blue.png","/art/normal-static/human44/tied/silver-gold.png","/art/normal-static/human44/tied/silver-green.png","/art/normal-static/human44/tied/gold-red.png","/art/normal-static/human44/tied/gold-white.png","/art/normal-static/human44/tied/gold-blue.png","/art/normal-static/human44/tied/gold-gold.png","/art/normal-static/human44/tied/gold-green.png","/art/normal-static/elf44/0-0-0.png","/art/normal-static/elf44/0-1-1.png","/art/normal-static/elf44/0-2-2.png","/art/normal-static/elf44/0-3-3.png","/art/normal-static/elf44/0-4-4.png","/art/normal-static/elf44/1-0-0.png","/art/normal-static/elf44/1-1-1.png","/art/normal-static/elf44/1-2-2.png","/art/normal-static/elf44/1-3-3.png","/art/normal-static/elf44/1-4-4.png","/art/normal-static/elf44/2-0-0.png","/art/normal-static/elf44/2-1-1.png","/art/normal-static/elf44/2-2-2.png","/art/normal-static/elf44/2-3-3.png","/art/normal-static/elf44/2-4-4.png","/art/normal-static/elf44/long/black-red.png","/art/normal-static/elf44/long/black-white.png","/art/normal-static/elf44/long/black-blue.png","/art/normal-static/elf44/long/black-gold.png","/art/normal-static/elf44/long/black-green.png","/art/normal-static/elf44/long/silver-red.png","/art/normal-static/elf44/long/silver-white.png","/art/normal-static/elf44/long/silver-blue.png","/art/normal-static/elf44/long/silver-gold.png","/art/normal-static/elf44/long/silver-green.png","/art/normal-static/elf44/long/gold-red.png","/art/normal-static/elf44/long/gold-white.png","/art/normal-static/elf44/long/gold-blue.png","/art/normal-static/elf44/long/gold-gold.png","/art/normal-static/elf44/long/gold-green.png","/art/normal-static/elf44/tied/black-red.png","/art/normal-static/elf44/tied/black-white.png","/art/normal-static/elf44/tied/black-blue.png","/art/normal-static/elf44/tied/black-gold.png","/art/normal-static/elf44/tied/black-green.png","/art/normal-static/elf44/tied/silver-red.png","/art/normal-static/elf44/tied/silver-white.png","/art/normal-static/elf44/tied/silver-blue.png","/art/normal-static/elf44/tied/silver-gold.png","/art/normal-static/elf44/tied/silver-green.png","/art/normal-static/elf44/tied/gold-red.png","/art/normal-static/elf44/tied/gold-white.png","/art/normal-static/elf44/tied/gold-blue.png","/art/normal-static/elf44/tied/gold-gold.png","/art/normal-static/elf44/tied/gold-green.png","/art/normal-static/highelf44/short/black-red.png","/art/normal-static/highelf44/short/black-white.png","/art/normal-static/highelf44/short/black-blue.png","/art/normal-static/highelf44/short/black-gold.png","/art/normal-static/highelf44/short/black-green.png","/art/normal-static/highelf44/short/silver-red.png","/art/normal-static/highelf44/short/silver-white.png","/art/normal-static/highelf44/short/silver-blue.png","/art/normal-static/highelf44/short/silver-gold.png","/art/normal-static/highelf44/short/silver-green.png","/art/normal-static/highelf44/short/gold-red.png","/art/normal-static/highelf44/short/gold-white.png","/art/normal-static/highelf44/short/gold-blue.png","/art/normal-static/highelf44/short/gold-gold.png","/art/normal-static/highelf44/short/gold-green.png","/art/normal-static/highelf44/long/black-red.png","/art/normal-static/highelf44/long/black-white.png","/art/normal-static/highelf44/long/black-blue.png","/art/normal-static/highelf44/long/black-gold.png","/art/normal-static/highelf44/long/black-green.png","/art/normal-static/highelf44/long/silver-red.png","/art/normal-static/highelf44/long/silver-white.png","/art/normal-static/highelf44/long/silver-blue.png","/art/normal-static/highelf44/long/silver-gold.png","/art/normal-static/highelf44/long/silver-green.png","/art/normal-static/highelf44/long/gold-red.png","/art/normal-static/highelf44/long/gold-white.png","/art/normal-static/highelf44/long/gold-blue.png","/art/normal-static/highelf44/long/gold-gold.png","/art/normal-static/highelf44/long/gold-green.png","/art/normal-static/highelf44/tied/black-red.png","/art/normal-static/highelf44/tied/black-white.png","/art/normal-static/highelf44/tied/black-blue.png","/art/normal-static/highelf44/tied/black-gold.png","/art/normal-static/highelf44/tied/black-green.png","/art/normal-static/highelf44/tied/silver-red.png","/art/normal-static/highelf44/tied/silver-white.png","/art/normal-static/highelf44/tied/silver-blue.png","/art/normal-static/highelf44/tied/silver-gold.png","/art/normal-static/highelf44/tied/silver-green.png","/art/normal-static/highelf44/tied/gold-red.png","/art/normal-static/highelf44/tied/gold-white.png","/art/normal-static/highelf44/tied/gold-blue.png","/art/normal-static/highelf44/tied/gold-gold.png","/art/normal-static/highelf44/tied/gold-green.png","/art/normal-static/darkelf44/short/black-red.png","/art/normal-static/darkelf44/short/black-white.png","/art/normal-static/darkelf44/short/black-blue.png","/art/normal-static/darkelf44/short/black-gold.png","/art/normal-static/darkelf44/short/black-green.png","/art/normal-static/darkelf44/short/silver-red.png","/art/normal-static/darkelf44/short/silver-white.png","/art/normal-static/darkelf44/short/silver-blue.png","/art/normal-static/darkelf44/short/silver-gold.png","/art/normal-static/darkelf44/short/silver-green.png","/art/normal-static/darkelf44/short/gold-red.png","/art/normal-static/darkelf44/short/gold-white.png","/art/normal-static/darkelf44/short/gold-blue.png","/art/normal-static/darkelf44/short/gold-gold.png","/art/normal-static/darkelf44/short/gold-green.png","/art/normal-static/darkelf44/long/black-red.png","/art/normal-static/darkelf44/long/black-white.png","/art/normal-static/darkelf44/long/black-blue.png","/art/normal-static/darkelf44/long/black-gold.png","/art/normal-static/darkelf44/long/black-green.png","/art/normal-static/darkelf44/long/silver-red.png","/art/normal-static/darkelf44/long/silver-white.png","/art/normal-static/darkelf44/long/silver-blue.png","/art/normal-static/darkelf44/long/silver-gold.png","/art/normal-static/darkelf44/long/silver-green.png","/art/normal-static/darkelf44/long/gold-red.png","/art/normal-static/darkelf44/long/gold-white.png","/art/normal-static/darkelf44/long/gold-blue.png","/art/normal-static/darkelf44/long/gold-gold.png","/art/normal-static/darkelf44/long/gold-green.png","/art/normal-static/darkelf44/tied/black-red.png","/art/normal-static/darkelf44/tied/black-white.png","/art/normal-static/darkelf44/tied/black-blue.png","/art/normal-static/darkelf44/tied/black-gold.png","/art/normal-static/darkelf44/tied/black-green.png","/art/normal-static/darkelf44/tied/silver-red.png","/art/normal-static/darkelf44/tied/silver-white.png","/art/normal-static/darkelf44/tied/silver-blue.png","/art/normal-static/darkelf44/tied/silver-gold.png","/art/normal-static/darkelf44/tied/silver-green.png","/art/normal-static/darkelf44/tied/gold-red.png","/art/normal-static/darkelf44/tied/gold-white.png","/art/normal-static/darkelf44/tied/gold-blue.png","/art/normal-static/darkelf44/tied/gold-gold.png","/art/normal-static/darkelf44/tied/gold-green.png","/art/normal-static/dwarf44/short/black-red.png","/art/normal-static/dwarf44/short/black-white.png","/art/normal-static/dwarf44/short/black-blue.png","/art/normal-static/dwarf44/short/black-gold.png","/art/normal-static/dwarf44/short/black-green.png","/art/normal-static/dwarf44/short/silver-red.png","/art/normal-static/dwarf44/short/silver-white.png","/art/normal-static/dwarf44/short/silver-blue.png","/art/normal-static/dwarf44/short/silver-gold.png","/art/normal-static/dwarf44/short/silver-green.png","/art/normal-static/dwarf44/short/gold-red.png","/art/normal-static/dwarf44/short/gold-white.png","/art/normal-static/dwarf44/short/gold-blue.png","/art/normal-static/dwarf44/short/gold-gold.png","/art/normal-static/dwarf44/short/gold-green.png","/art/normal-static/dwarf44/long/black-red.png","/art/normal-static/dwarf44/long/black-white.png","/art/normal-static/dwarf44/long/black-blue.png","/art/normal-static/dwarf44/long/black-gold.png","/art/normal-static/dwarf44/long/black-green.png","/art/normal-static/dwarf44/long/silver-red.png","/art/normal-static/dwarf44/long/silver-white.png","/art/normal-static/dwarf44/long/silver-blue.png","/art/normal-static/dwarf44/long/silver-gold.png","/art/normal-static/dwarf44/long/silver-green.png","/art/normal-static/dwarf44/long/gold-red.png","/art/normal-static/dwarf44/long/gold-white.png","/art/normal-static/dwarf44/long/gold-blue.png","/art/normal-static/dwarf44/long/gold-gold.png","/art/normal-static/dwarf44/long/gold-green.png","/art/normal-static/dwarf44/tied/black-red.png","/art/normal-static/dwarf44/tied/black-white.png","/art/normal-static/dwarf44/tied/black-blue.png","/art/normal-static/dwarf44/tied/black-gold.png","/art/normal-static/dwarf44/tied/black-green.png","/art/normal-static/dwarf44/tied/silver-red.png","/art/normal-static/dwarf44/tied/silver-white.png","/art/normal-static/dwarf44/tied/silver-blue.png","/art/normal-static/dwarf44/tied/silver-gold.png","/art/normal-static/dwarf44/tied/silver-green.png","/art/normal-static/dwarf44/tied/gold-red.png","/art/normal-static/dwarf44/tied/gold-white.png","/art/normal-static/dwarf44/tied/gold-blue.png","/art/normal-static/dwarf44/tied/gold-gold.png","/art/normal-static/dwarf44/tied/gold-green.png","/art/normal-static/beast44/short/black-red.png","/art/normal-static/beast44/short/black-white.png","/art/normal-static/beast44/short/black-blue.png","/art/normal-static/beast44/short/black-gold.png","/art/normal-static/beast44/short/black-green.png","/art/normal-static/beast44/short/silver-red.png","/art/normal-static/beast44/short/silver-white.png","/art/normal-static/beast44/short/silver-blue.png","/art/normal-static/beast44/short/silver-gold.png","/art/normal-static/beast44/short/silver-green.png","/art/normal-static/beast44/short/gold-red.png","/art/normal-static/beast44/short/gold-white.png","/art/normal-static/beast44/short/gold-blue.png","/art/normal-static/beast44/short/gold-gold.png","/art/normal-static/beast44/short/gold-green.png","/art/normal-static/beast44/long/black-red.png","/art/normal-static/beast44/long/black-white.png","/art/normal-static/beast44/long/black-blue.png","/art/normal-static/beast44/long/black-gold.png","/art/normal-static/beast44/long/black-green.png","/art/normal-static/beast44/long/silver-red.png","/art/normal-static/beast44/long/silver-white.png","/art/normal-static/beast44/long/silver-blue.png","/art/normal-static/beast44/long/silver-gold.png","/art/normal-static/beast44/long/silver-green.png","/art/normal-static/beast44/long/gold-red.png","/art/normal-static/beast44/long/gold-white.png","/art/normal-static/beast44/long/gold-blue.png","/art/normal-static/beast44/long/gold-gold.png","/art/normal-static/beast44/long/gold-green.png","/art/normal-static/beast44/tied/black-red.png","/art/normal-static/beast44/tied/black-white.png","/art/normal-static/beast44/tied/black-blue.png","/art/normal-static/beast44/tied/black-gold.png","/art/normal-static/beast44/tied/black-green.png","/art/normal-static/beast44/tied/silver-red.png","/art/normal-static/beast44/tied/silver-white.png","/art/normal-static/beast44/tied/silver-blue.png","/art/normal-static/beast44/tied/silver-gold.png","/art/normal-static/beast44/tied/silver-green.png","/art/normal-static/beast44/tied/gold-red.png","/art/normal-static/beast44/tied/gold-white.png","/art/normal-static/beast44/tied/gold-blue.png","/art/normal-static/beast44/tied/gold-gold.png","/art/normal-static/beast44/tied/gold-green.png","/art/normal-static/dragonkin44/short/black-red.png","/art/normal-static/dragonkin44/short/black-white.png","/art/normal-static/dragonkin44/short/black-blue.png","/art/normal-static/dragonkin44/short/black-gold.png","/art/normal-static/dragonkin44/short/black-green.png","/art/normal-static/dragonkin44/short/silver-red.png","/art/normal-static/dragonkin44/short/silver-white.png","/art/normal-static/dragonkin44/short/silver-blue.png","/art/normal-static/dragonkin44/short/silver-gold.png","/art/normal-static/dragonkin44/short/silver-green.png","/art/normal-static/dragonkin44/short/gold-red.png","/art/normal-static/dragonkin44/short/gold-white.png","/art/normal-static/dragonkin44/short/gold-blue.png","/art/normal-static/dragonkin44/short/gold-gold.png","/art/normal-static/dragonkin44/short/gold-green.png","/art/normal-static/dragonkin44/long/black-red.png","/art/normal-static/dragonkin44/long/black-white.png","/art/normal-static/dragonkin44/long/black-blue.png","/art/normal-static/dragonkin44/long/black-gold.png","/art/normal-static/dragonkin44/long/black-green.png","/art/normal-static/dragonkin44/long/silver-red.png","/art/normal-static/dragonkin44/long/silver-white.png","/art/normal-static/dragonkin44/long/silver-blue.png","/art/normal-static/dragonkin44/long/silver-gold.png","/art/normal-static/dragonkin44/long/silver-green.png","/art/normal-static/dragonkin44/long/gold-red.png","/art/normal-static/dragonkin44/long/gold-white.png","/art/normal-static/dragonkin44/long/gold-blue.png","/art/normal-static/dragonkin44/long/gold-gold.png","/art/normal-static/dragonkin44/long/gold-green.png","/art/normal-static/dragonkin44/tied/black-red.png","/art/normal-static/dragonkin44/tied/black-white.png","/art/normal-static/dragonkin44/tied/black-blue.png","/art/normal-static/dragonkin44/tied/black-gold.png","/art/normal-static/dragonkin44/tied/black-green.png","/art/normal-static/dragonkin44/tied/silver-red.png","/art/normal-static/dragonkin44/tied/silver-white.png","/art/normal-static/dragonkin44/tied/silver-blue.png","/art/normal-static/dragonkin44/tied/silver-gold.png","/art/normal-static/dragonkin44/tied/silver-green.png","/art/normal-static/dragonkin44/tied/gold-red.png","/art/normal-static/dragonkin44/tied/gold-white.png","/art/normal-static/dragonkin44/tied/gold-blue.png","/art/normal-static/dragonkin44/tied/gold-gold.png","/art/normal-static/dragonkin44/tied/gold-green.png","/art/normal-static/demon44/short/black-red.png","/art/normal-static/demon44/short/black-white.png","/art/normal-static/demon44/short/black-blue.png","/art/normal-static/demon44/short/black-gold.png","/art/normal-static/demon44/short/black-green.png","/art/normal-static/demon44/short/silver-red.png","/art/normal-static/demon44/short/silver-white.png","/art/normal-static/demon44/short/silver-blue.png","/art/normal-static/demon44/short/silver-gold.png","/art/normal-static/demon44/short/silver-green.png","/art/normal-static/demon44/short/gold-red.png","/art/normal-static/demon44/short/gold-white.png","/art/normal-static/demon44/short/gold-blue.png","/art/normal-static/demon44/short/gold-gold.png","/art/normal-static/demon44/short/gold-green.png","/art/normal-static/demon44/long/black-red.png","/art/normal-static/demon44/long/black-white.png","/art/normal-static/demon44/long/black-blue.png","/art/normal-static/demon44/long/black-gold.png","/art/normal-static/demon44/long/black-green.png","/art/normal-static/demon44/long/silver-red.png","/art/normal-static/demon44/long/silver-white.png","/art/normal-static/demon44/long/silver-blue.png","/art/normal-static/demon44/long/silver-gold.png","/art/normal-static/demon44/long/silver-green.png","/art/normal-static/demon44/long/gold-red.png","/art/normal-static/demon44/long/gold-white.png","/art/normal-static/demon44/long/gold-blue.png","/art/normal-static/demon44/long/gold-gold.png","/art/normal-static/demon44/long/gold-green.png","/art/normal-static/demon44/tied/black-red.png","/art/normal-static/demon44/tied/black-white.png","/art/normal-static/demon44/tied/black-blue.png","/art/normal-static/demon44/tied/black-gold.png","/art/normal-static/demon44/tied/black-green.png","/art/normal-static/demon44/tied/silver-red.png","/art/normal-static/demon44/tied/silver-white.png","/art/normal-static/demon44/tied/silver-blue.png","/art/normal-static/demon44/tied/silver-gold.png","/art/normal-static/demon44/tied/silver-green.png","/art/normal-static/demon44/tied/gold-red.png","/art/normal-static/demon44/tied/gold-white.png","/art/normal-static/demon44/tied/gold-blue.png","/art/normal-static/demon44/tied/gold-gold.png","/art/normal-static/demon44/tied/gold-green.png","/art/normal-static/angel44/short/black-red.png","/art/normal-static/angel44/short/black-white.png","/art/normal-static/angel44/short/black-blue.png","/art/normal-static/angel44/short/black-gold.png","/art/normal-static/angel44/short/black-green.png","/art/normal-static/angel44/short/silver-red.png","/art/normal-static/angel44/short/silver-white.png","/art/normal-static/angel44/short/silver-blue.png","/art/normal-static/angel44/short/silver-gold.png","/art/normal-static/angel44/short/silver-green.png","/art/normal-static/angel44/short/gold-red.png","/art/normal-static/angel44/short/gold-white.png","/art/normal-static/angel44/short/gold-blue.png","/art/normal-static/angel44/short/gold-gold.png","/art/normal-static/angel44/short/gold-green.png","/art/normal-static/angel44/long/black-red.png","/art/normal-static/angel44/long/black-white.png","/art/normal-static/angel44/long/black-blue.png","/art/normal-static/angel44/long/black-gold.png","/art/normal-static/angel44/long/black-green.png","/art/normal-static/angel44/long/silver-red.png","/art/normal-static/angel44/long/silver-white.png","/art/normal-static/angel44/long/silver-blue.png","/art/normal-static/angel44/long/silver-gold.png","/art/normal-static/angel44/long/silver-green.png","/art/normal-static/angel44/long/gold-red.png","/art/normal-static/angel44/long/gold-white.png","/art/normal-static/angel44/long/gold-blue.png","/art/normal-static/angel44/long/gold-gold.png","/art/normal-static/angel44/long/gold-green.png","/art/normal-static/angel44/tied/black-red.png","/art/normal-static/angel44/tied/black-white.png","/art/normal-static/angel44/tied/black-blue.png","/art/normal-static/angel44/tied/black-gold.png","/art/normal-static/angel44/tied/black-green.png","/art/normal-static/angel44/tied/silver-red.png","/art/normal-static/angel44/tied/silver-white.png","/art/normal-static/angel44/tied/silver-blue.png","/art/normal-static/angel44/tied/silver-gold.png","/art/normal-static/angel44/tied/silver-green.png","/art/normal-static/angel44/tied/gold-red.png","/art/normal-static/angel44/tied/gold-white.png","/art/normal-static/angel44/tied/gold-blue.png","/art/normal-static/angel44/tied/gold-gold.png","/art/normal-static/angel44/tied/gold-green.png","/art/normal-static/fallen44/short/black-red.png","/art/normal-static/fallen44/short/black-white.png","/art/normal-static/fallen44/short/black-blue.png","/art/normal-static/fallen44/short/black-gold.png","/art/normal-static/fallen44/short/black-green.png","/art/normal-static/fallen44/short/silver-red.png","/art/normal-static/fallen44/short/silver-white.png","/art/normal-static/fallen44/short/silver-blue.png","/art/normal-static/fallen44/short/silver-gold.png","/art/normal-static/fallen44/short/silver-green.png","/art/normal-static/fallen44/short/gold-red.png","/art/normal-static/fallen44/short/gold-white.png","/art/normal-static/fallen44/short/gold-blue.png","/art/normal-static/fallen44/short/gold-gold.png","/art/normal-static/fallen44/short/gold-green.png","/art/normal-static/fallen44/long/black-red.png","/art/normal-static/fallen44/long/black-white.png","/art/normal-static/fallen44/long/black-blue.png","/art/normal-static/fallen44/long/black-gold.png","/art/normal-static/fallen44/long/black-green.png","/art/normal-static/fallen44/long/silver-red.png","/art/normal-static/fallen44/long/silver-white.png","/art/normal-static/fallen44/long/silver-blue.png","/art/normal-static/fallen44/long/silver-gold.png","/art/normal-static/fallen44/long/silver-green.png","/art/normal-static/fallen44/long/gold-red.png","/art/normal-static/fallen44/long/gold-white.png","/art/normal-static/fallen44/long/gold-blue.png","/art/normal-static/fallen44/long/gold-gold.png","/art/normal-static/fallen44/long/gold-green.png","/art/normal-static/fallen44/tied/black-red.png","/art/normal-static/fallen44/tied/black-white.png","/art/normal-static/fallen44/tied/black-blue.png","/art/normal-static/fallen44/tied/black-gold.png","/art/normal-static/fallen44/tied/black-green.png","/art/normal-static/fallen44/tied/silver-red.png","/art/normal-static/fallen44/tied/silver-white.png","/art/normal-static/fallen44/tied/silver-blue.png","/art/normal-static/fallen44/tied/silver-gold.png","/art/normal-static/fallen44/tied/silver-green.png","/art/normal-static/fallen44/tied/gold-red.png","/art/normal-static/fallen44/tied/gold-white.png","/art/normal-static/fallen44/tied/gold-blue.png","/art/normal-static/fallen44/tied/gold-gold.png","/art/normal-static/fallen44/tied/gold-green.png","/art/normal-static/vampire44/short/black-red.png","/art/normal-static/vampire44/short/black-white.png","/art/normal-static/vampire44/short/black-blue.png","/art/normal-static/vampire44/short/black-gold.png","/art/normal-static/vampire44/short/black-green.png","/art/normal-static/vampire44/short/silver-red.png","/art/normal-static/vampire44/short/silver-white.png","/art/normal-static/vampire44/short/silver-blue.png","/art/normal-static/vampire44/short/silver-gold.png","/art/normal-static/vampire44/short/silver-green.png","/art/normal-static/vampire44/short/gold-red.png","/art/normal-static/vampire44/short/gold-white.png","/art/normal-static/vampire44/short/gold-blue.png","/art/normal-static/vampire44/short/gold-gold.png","/art/normal-static/vampire44/short/gold-green.png","/art/normal-static/vampire44/long/black-red.png","/art/normal-static/vampire44/long/black-white.png","/art/normal-static/vampire44/long/black-blue.png","/art/normal-static/vampire44/long/black-gold.png","/art/normal-static/vampire44/long/black-green.png","/art/normal-static/vampire44/long/silver-red.png","/art/normal-static/vampire44/long/silver-white.png","/art/normal-static/vampire44/long/silver-blue.png","/art/normal-static/vampire44/long/silver-gold.png","/art/normal-static/vampire44/long/silver-green.png","/art/normal-static/vampire44/long/gold-red.png","/art/normal-static/vampire44/long/gold-white.png","/art/normal-static/vampire44/long/gold-blue.png","/art/normal-static/vampire44/long/gold-gold.png","/art/normal-static/vampire44/long/gold-green.png","/art/normal-static/vampire44/tied/black-red.png","/art/normal-static/vampire44/tied/black-white.png","/art/normal-static/vampire44/tied/black-blue.png","/art/normal-static/vampire44/tied/black-gold.png","/art/normal-static/vampire44/tied/black-green.png","/art/normal-static/vampire44/tied/silver-red.png","/art/normal-static/vampire44/tied/silver-white.png","/art/normal-static/vampire44/tied/silver-blue.png","/art/normal-static/vampire44/tied/silver-gold.png","/art/normal-static/vampire44/tied/silver-green.png","/art/normal-static/vampire44/tied/gold-red.png","/art/normal-static/vampire44/tied/gold-white.png","/art/normal-static/vampire44/tied/gold-blue.png","/art/normal-static/vampire44/tied/gold-gold.png","/art/normal-static/vampire44/tied/gold-green.png","/art/normal-static/oni44/short/black-red.png","/art/normal-static/oni44/short/black-white.png","/art/normal-static/oni44/short/black-blue.png","/art/normal-static/oni44/short/black-gold.png","/art/normal-static/oni44/short/black-green.png","/art/normal-static/oni44/short/silver-red.png","/art/normal-static/oni44/short/silver-white.png","/art/normal-static/oni44/short/silver-blue.png","/art/normal-static/oni44/short/silver-gold.png","/art/normal-static/oni44/short/silver-green.png","/art/normal-static/oni44/short/gold-red.png","/art/normal-static/oni44/short/gold-white.png","/art/normal-static/oni44/short/gold-blue.png","/art/normal-static/oni44/short/gold-gold.png","/art/normal-static/oni44/short/gold-green.png","/art/normal-static/oni44/long/black-red.png","/art/normal-static/oni44/long/black-white.png","/art/normal-static/oni44/long/black-blue.png","/art/normal-static/oni44/long/black-gold.png","/art/normal-static/oni44/long/black-green.png","/art/normal-static/oni44/long/silver-red.png","/art/normal-static/oni44/long/silver-white.png","/art/normal-static/oni44/long/silver-blue.png","/art/normal-static/oni44/long/silver-gold.png","/art/normal-static/oni44/long/silver-green.png","/art/normal-static/oni44/long/gold-red.png","/art/normal-static/oni44/long/gold-white.png","/art/normal-static/oni44/long/gold-blue.png","/art/normal-static/oni44/long/gold-gold.png","/art/normal-static/oni44/long/gold-green.png","/art/normal-static/oni44/tied/black-red.png","/art/normal-static/oni44/tied/black-white.png","/art/normal-static/oni44/tied/black-blue.png","/art/normal-static/oni44/tied/black-gold.png","/art/normal-static/oni44/tied/black-green.png","/art/normal-static/oni44/tied/silver-red.png","/art/normal-static/oni44/tied/silver-white.png","/art/normal-static/oni44/tied/silver-blue.png","/art/normal-static/oni44/tied/silver-gold.png","/art/normal-static/oni44/tied/silver-green.png","/art/normal-static/oni44/tied/gold-red.png","/art/normal-static/oni44/tied/gold-white.png","/art/normal-static/oni44/tied/gold-blue.png","/art/normal-static/oni44/tied/gold-gold.png","/art/normal-static/oni44/tied/gold-green.png","/art/normal-static/spirit44/short/black-red.png","/art/normal-static/spirit44/short/black-white.png","/art/normal-static/spirit44/short/black-blue.png","/art/normal-static/spirit44/short/black-gold.png","/art/normal-static/spirit44/short/black-green.png","/art/normal-static/spirit44/short/silver-red.png","/art/normal-static/spirit44/short/silver-white.png","/art/normal-static/spirit44/short/silver-blue.png","/art/normal-static/spirit44/short/silver-gold.png","/art/normal-static/spirit44/short/silver-green.png","/art/normal-static/spirit44/short/gold-red.png","/art/normal-static/spirit44/short/gold-white.png","/art/normal-static/spirit44/short/gold-blue.png","/art/normal-static/spirit44/short/gold-gold.png","/art/normal-static/spirit44/short/gold-green.png","/art/normal-static/spirit44/long/black-red.png","/art/normal-static/spirit44/long/black-white.png","/art/normal-static/spirit44/long/black-blue.png","/art/normal-static/spirit44/long/black-gold.png","/art/normal-static/spirit44/long/black-green.png","/art/normal-static/spirit44/long/silver-red.png","/art/normal-static/spirit44/long/silver-white.png","/art/normal-static/spirit44/long/silver-blue.png","/art/normal-static/spirit44/long/silver-gold.png","/art/normal-static/spirit44/long/silver-green.png","/art/normal-static/spirit44/long/gold-red.png","/art/normal-static/spirit44/long/gold-white.png","/art/normal-static/spirit44/long/gold-blue.png","/art/normal-static/spirit44/long/gold-gold.png","/art/normal-static/spirit44/long/gold-green.png","/art/normal-static/spirit44/tied/black-red.png","/art/normal-static/spirit44/tied/black-white.png","/art/normal-static/spirit44/tied/black-blue.png","/art/normal-static/spirit44/tied/black-gold.png","/art/normal-static/spirit44/tied/black-green.png","/art/normal-static/spirit44/tied/silver-red.png","/art/normal-static/spirit44/tied/silver-white.png","/art/normal-static/spirit44/tied/silver-blue.png","/art/normal-static/spirit44/tied/silver-gold.png","/art/normal-static/spirit44/tied/silver-green.png","/art/normal-static/spirit44/tied/gold-red.png","/art/normal-static/spirit44/tied/gold-white.png","/art/normal-static/spirit44/tied/gold-blue.png","/art/normal-static/spirit44/tied/gold-gold.png","/art/normal-static/spirit44/tied/gold-green.png","/art/normal-static/fox44/short/black-red.png","/art/normal-static/fox44/short/black-white.png","/art/normal-static/fox44/short/black-blue.png","/art/normal-static/fox44/short/black-gold.png","/art/normal-static/fox44/short/black-green.png","/art/normal-static/fox44/short/silver-red.png","/art/normal-static/fox44/short/silver-white.png","/art/normal-static/fox44/short/silver-blue.png","/art/normal-static/fox44/short/silver-gold.png","/art/normal-static/fox44/short/silver-green.png","/art/normal-static/fox44/short/gold-red.png","/art/normal-static/fox44/short/gold-white.png","/art/normal-static/fox44/short/gold-blue.png","/art/normal-static/fox44/short/gold-gold.png","/art/normal-static/fox44/short/gold-green.png","/art/normal-static/fox44/long/black-red.png","/art/normal-static/fox44/long/black-white.png","/art/normal-static/fox44/long/black-blue.png","/art/normal-static/fox44/long/black-gold.png","/art/normal-static/fox44/long/black-green.png","/art/normal-static/fox44/long/silver-red.png","/art/normal-static/fox44/long/silver-white.png","/art/normal-static/fox44/long/silver-blue.png","/art/normal-static/fox44/long/silver-gold.png","/art/normal-static/fox44/long/silver-green.png","/art/normal-static/fox44/long/gold-red.png","/art/normal-static/fox44/long/gold-white.png","/art/normal-static/fox44/long/gold-blue.png","/art/normal-static/fox44/long/gold-gold.png","/art/normal-static/fox44/long/gold-green.png","/art/normal-static/fox44/tied/black-red.png","/art/normal-static/fox44/tied/black-white.png","/art/normal-static/fox44/tied/black-blue.png","/art/normal-static/fox44/tied/black-gold.png","/art/normal-static/fox44/tied/black-green.png","/art/normal-static/fox44/tied/silver-red.png","/art/normal-static/fox44/tied/silver-white.png","/art/normal-static/fox44/tied/silver-blue.png","/art/normal-static/fox44/tied/silver-gold.png","/art/normal-static/fox44/tied/silver-green.png","/art/normal-static/fox44/tied/gold-red.png","/art/normal-static/fox44/tied/gold-white.png","/art/normal-static/fox44/tied/gold-blue.png","/art/normal-static/fox44/tied/gold-gold.png","/art/normal-static/fox44/tied/gold-green.png","/art/normal-static/slime44/new/round/blue-blue.png","/art/normal-static/slime44/new/round/blue-red.png","/art/normal-static/slime44/new/round/blue-white.png","/art/normal-static/slime44/new/round/red-blue.png","/art/normal-static/slime44/new/round/red-red.png","/art/normal-static/slime44/new/round/red-white.png","/art/normal-static/slime44/new/round/green-blue.png","/art/normal-static/slime44/new/round/green-red.png","/art/normal-static/slime44/new/round/green-white.png","/art/normal-static/slime44/new/round/purple-blue.png","/art/normal-static/slime44/new/round/purple-red.png","/art/normal-static/slime44/new/round/purple-white.png","/art/normal-static/slime44/new/round/gold-blue.png","/art/normal-static/slime44/new/round/gold-red.png","/art/normal-static/slime44/new/round/gold-white.png","/art/normal-static/slime44/new/drop/blue-blue.png","/art/normal-static/slime44/new/drop/blue-red.png","/art/normal-static/slime44/new/drop/blue-white.png","/art/normal-static/slime44/new/drop/red-blue.png","/art/normal-static/slime44/new/drop/red-red.png","/art/normal-static/slime44/new/drop/red-white.png","/art/normal-static/slime44/new/drop/green-blue.png","/art/normal-static/slime44/new/drop/green-red.png","/art/normal-static/slime44/new/drop/green-white.png","/art/normal-static/slime44/new/drop/purple-blue.png","/art/normal-static/slime44/new/drop/purple-red.png","/art/normal-static/slime44/new/drop/purple-white.png","/art/normal-static/slime44/new/drop/gold-blue.png","/art/normal-static/slime44/new/drop/gold-red.png","/art/normal-static/slime44/new/drop/gold-white.png","/art/normal-static/slime44/new/amorphous/blue-blue.png","/art/normal-static/slime44/new/amorphous/blue-red.png","/art/normal-static/slime44/new/amorphous/blue-white.png","/art/normal-static/slime44/new/amorphous/red-blue.png","/art/normal-static/slime44/new/amorphous/red-red.png","/art/normal-static/slime44/new/amorphous/red-white.png","/art/normal-static/slime44/new/amorphous/green-blue.png","/art/normal-static/slime44/new/amorphous/green-red.png","/art/normal-static/slime44/new/amorphous/green-white.png","/art/normal-static/slime44/new/amorphous/purple-blue.png","/art/normal-static/slime44/new/amorphous/purple-red.png","/art/normal-static/slime44/new/amorphous/purple-white.png","/art/normal-static/slime44/new/amorphous/gold-blue.png","/art/normal-static/slime44/new/amorphous/gold-red.png","/art/normal-static/slime44/new/amorphous/gold-white.png"]);
function portraitSource45(src){const p=src.replace(/\.webp$/,'.png').replace('/art/','/art/normal-static/');return staticArt45.has(p)?p:src;}
function portrait(a={},form=0,race='人間',job='剣士',special=false,evolution={}){const races={'エルフ':2,'ハイエルフ':2,'ダークエルフ':3,'ドワーフ':5,'獣人':6,'竜人':7,'魔人':8,'天翼族':9,'堕天族':10,'吸血鬼':11,'鬼人':12,'精霊族':13,'妖狐族':14,'スライム':15};const jobs={'騎士':1,'守護騎士':1,'戦士':5,'魔導士':2,'賢者':2,'僧侶':4,'暗殺者':3,'盗賊':3,'斥候':6,'竜騎士':7,'魔剣士':1,'呪術師':8,'精霊術師':13,'召喚士':2,'死霊術師':8,'錬金術師':2};const i=special?0:(races[race]??1);const color=({漆黒:'#34313e',銀:'#e0e4ef',金:'#e8bd62',栗色:'#976343',蒼:'#659de9',紅:'#e85d70',白:'#f7f7ff',緑:'#65c69a',紫:'#a37be9',黒:'#292536'}) ;const tint=color[a.bodyColor]||color.蒼;const filter=!special&&race==='スライム'?({蒼:0,緑:285,紅:150,紫:65}[a.bodyColor]||0):0;const stage=Math.max(0,Math.min(3,Number(evolution?.raceStage||0)+Number(evolution?.jobStage||0)));const active=Number(form)>0;const aura=special?'#b65cff':active?'#d8b5ff':stage?'#e7c478':'transparent';const wingColor=({黒:'#30273d',白:'#eeeafa',金:'#d9b76e'})[a.wing]||'#a59ac9';const winged=!special&&['竜人','魔人','天翼族','堕天族','精霊族'].includes(race);const halo=(!special&&i!==9&&i!==10&&['天翼族','堕天族'].includes(race)&&!!a.halo&&a.halo!=='なし'&&a.halo!=='標準')||Number(form)>=2;const parts={back:'',front:''};const wings='';return `<div class="sd-wrap race38-${i} ${active?'sd-awake':''} ${stage?'sd-evolved':''}" style="--evo-aura:${aura}" data-stage="${stage}">${parts.back||wings}<img class="portrait sd-sprite${!special&&art44Folders[i]?' normal-pixel-art':''}" style="filter:drop-shadow(0 5px 4px #0008)" src="${!special&&art44Folders[i]?portraitSource45(sdArt(i,a,special,form,stage,race)):sdArt(i,a,special,form,stage,race)}" alt="${esc(race)} ${esc(job)}">${parts.front||''}${stage?`<span class="sd-evo-mark" aria-label="進化段階 ${stage}">${'✦'.repeat(stage)}</span>`:''}</div>`;}
function gearVisual38(c){const items=window.Equipment44?.worn(c)||[];return items.length?`<div class="gear44-strip" aria-label="装備中の武具（アイコン）">${items.map(({slot,item})=>{const src=gear421(slot,item.rarity,item)||generatedArt42(item);return src?`<img class="gear44-icon" src="${src}" alt="${esc(item.name)}" title="${esc(item.name)}">`:'';}).join('')}</div>`:'';}
function stage04Gear(c){if(typeof Stage04Motion==='undefined')return '';return (window.Equipment44?.worn(c)||[]).map(({slot,item})=>{const pos=Stage04Motion.placement(slot,c.race);const src=gear421(slot,item.rarity,item)||generatedArt42(item);if(!pos||!src)return '';return `<img class="stage04-gear" src="${esc(src)}" alt="${esc(item.name)}" style="left:${pos[0]}%;top:${pos[1]}%;width:${pos[2]}%">`;}).join('');}
function displayTitles(c){
 if(typeof Aspects==='undefined')return {raceName:c.evolution?.raceTitle||c.race,jobName:c.evolution?.jobTitle||c.job};
 const d=Aspects.describe(c);return {...d,raceName:d.raceBranch||d.raceName,jobName:d.jobBranch||d.jobName};
}
function characterPortrait(c,appearance=c.appearance){
 const special=state.user?.appearancePrivilege===true&&c===state.character;
 const look=special?{...c.appearance,hair:'漆黒',eye:'紅',leftEye:'白'}:appearance||{};
 if(!special&&typeof document!=='undefined'){
   if(typeof FullBody==='undefined')return '<div class="sd-wrap figure-empty">全身画の準備中</div>';
   const view={...c,appearance:look},figure=FullBody.render(view,Aspects.describe(view));
   if(figure!==null){
     const d=Aspects.describe(view);
     if(FullBody.normalReferenceAllowed(view,d,figure)||FullBody.evolvedReferenceAllowed(view,d,figure)){
       const evolved=!!(d.active||d.race||d.job);
       const cosmeticPending=Object.values(c.cosmetics42?.worn||{}).some(Boolean);
       let reference=portrait(look,0,c.race,c.job,false,{}).replace('class="sd-wrap ','data-figure-status="reference" class="sd-wrap normal-reference ');
       
       if(evolved&&d.spec){
         const effects=Aspects.referenceEffects(d).map(kind=>`<span aria-hidden="true" class="aspect-layer ${kind}"></span>`).join('')+`<span class="stage03-badges" aria-label="覚醒・進化段階">${d.active?'A'+d.active:''}${d.race?' R'+d.race:''}${d.job?' J'+d.job:''}</span>`;
         reference=reference.replace('class="sd-wrap normal-reference ',`data-awake="${d.active}" data-race-stage="${d.race}" data-job-stage="${d.job}" data-shape="${esc(d.spec.shape)}" class="sd-wrap normal-reference aspect-body evolved-reference `).replace('style="--evo-aura:',`style="--aspect:${d.color};--evo-aura:`).replace(/<\/div>$/,()=>effects+'</div>');
       }
       reference=reference.replace(/(<img class="portrait sd-sprite[^>]*>)/,(_,img)=>`<div class="stage04-rig">${img}</div>`);
       return reference.replace(/<\/div>$/,()=>gearVisual38(c)+'</div>');
     }
     return figure.replace(/<\/div>$/,()=>gearVisual38(c)+'</div>');
   }
 }
 let html=portrait(look,c.form,c.race,c.job,special,c.evolution);
 const dedicated=special&&[1,2].includes(c.form);
 let layers='';
 if(dedicated){
   html=html.replace('/art/sd/0.webp?v=42d','/api/portrait/'+c.form)
     .replace('class="sd-wrap ','class="sd-wrap form-art ');
 }else if(special){
   html=html.replace('class="sd-wrap ','class="sd-wrap form-art ')
     .replace('<img class="portrait','<img srcset="/api/portrait/0 1x" class="portrait');
 }else if(typeof Aspects!=='undefined'){
   const d=Aspects.describe({...c,appearance:look});
   if(d.spec&&(d.active||d.race||d.job)){
     html=html.replace('class="sd-wrap ', 'data-awake="'+d.active+'" data-race-stage="'+d.race+'" data-job-stage="'+d.job+'" data-shape="'+d.spec.shape+'" class="sd-wrap aspect-body ')
       .replace('style="--evo-aura:', 'style="--aspect:'+d.color+';--evo-aura:');
     layers='<span aria-hidden="true" class="aspect-layer aura"></span>';
   }
 }
 return html.replace(/<\/div>$/,layers+gearVisual38(c)+(special?cosmeticVisual42(c,dedicated):'')+'</div>');
}
function currentLookRace(){return $("#createScreen").classList.contains("hidden")?state.character?.race:$("#race").value;}

const races36=['ドワーフ','獣人','竜人','魔人','天翼族','堕天族','吸血鬼','鬼人','精霊族','妖狐族'];
const races37=[];
function raceFields(r){if(races37.includes(r))return ['eye'];if(races36.includes(r))return ['hair','style','eye'];if(r==='人間')return ['hair','style','eye'];if(elfRaces35.includes(r))return ['hair','style','eye'];return r==='スライム'?['shape','bodyColor','core']:['hair','style','eye','leftEye'];}
Object.assign(lookOptions,{bodyColor:["蒼","紅","緑","紫","金"],wing:["標準","黒","白","金"],horn:["標準","黒","白"],tail:["標準","黒","白"]},{"skin": ["標準", "明るい", "褐色"], "ear": ["標準", "長耳", "短耳"], "beard": ["標準", "短い", "長い"], "fur": ["標準", "黒", "白", "栗色"], "scale": ["標準", "紅", "蒼", "黒"], "halo": ["標準", "金", "白", "なし"], "wingShape": ["標準", "羽根", "蝶型", "竜翼"], "fang": ["標準", "短い", "長い"], "core": ["蒼", "紅", "白"], "texture": ["標準", "透明", "結晶"], "shape": ["丸型", "しずく型", "不定形"]});Object.assign(lookLabels,{bodyColor:"体色",wing:"翼色",horn:"角色",tail:"尻尾色",eye:"右目"},{"skin": "肌色", "ear": "耳", "beard": "ひげ", "fur": "毛色", "scale": "鱗", "halo": "光輪", "wingShape": "翼の形", "fang": "牙", "core": "核の色", "texture": "質感", "shape": "体型"});
function lookSupported44(r,k){return ['eye','leftEye'].includes(k)||(['人間',...races36,...elfRaces35].includes(r)&&['hair','style'].includes(k))||(['エルフ','ハイエルフ','ダークエルフ'].includes(r)&&k==='hair')||(r==='スライム'&&['shape','bodyColor','core'].includes(k));}
function lookFields(a={},race='人間'){
 if(!a||typeof a!=='object')a={};
 if(race==='スライム')a=normalizeSlime41(a);else if(races37.includes(race))a={...a,eye:lookOptions.eye.includes(a.eye)?a.eye:race==='精霊族'?'緑':race==='竜人'?'金':race==='天翼族'?'蒼':'紅'};else if(race==='人間'){a=normalizeHuman33(a);if(!['漆黒','銀','金'].includes(a.hair))a.hair='漆黒';}else if(elfRaces35.includes(race))a=normalizeElf35(a,race);else if(races36.includes(race))a={...a,hair:['漆黒','銀','金'].includes(a.hair)?a.hair:'金',style:['短髪','長髪','束ね髪'].includes(a.style)?a.style:'短髪',eye:lookOptions.eye.includes(a.eye)?a.eye:'金'};
 const fields=raceFields(race);return '<div class="look44-layout"><div class="look-preview" aria-label="外見プレビュー"></div><div><div class="form-grid look-fields">'+fields.map(k=>`<label>${(race==='人間'||elfRaces35.includes(race)||races36.includes(race)||races37.includes(race))&&k==='eye'?'瞳の色':lookLabels[k]}${lookSupported44(race,k)?'':' <small class="look44-pending">制作中</small>'}<select data-look="${k}">${((race==='人間'||races36.includes(race)||elfRaces35.includes(race))&&k==='hair'?lookOptions[k].slice(0,3):lookOptions[k]).map(v=>`<option ${a[k]===v?'selected':''}>${v}</option>`).join('')}</select></label>`).join('')+'</div><div class="action-row"><button type="button" data-look-random>ランダム</button><button type="button" data-look-reset>初期設定</button></div><p class="caption" role="status" data-look-status></p></div></div>';
}
function readLook(el){return Object.fromEntries([...el.querySelectorAll('[data-look]')].map(x=>[x.dataset.look,x.value]));}
function watchCreatePreview(preview,refresh){
 const img=preview.querySelector('img');
 if(!img||preview.querySelector('loe-figure')){preview.setAttribute('aria-busy','false');return}
 const status=document.createElement('span');
 status.setAttribute('role','status');
 status.className='preview43-status';
 preview.append(status);
 preview.setAttribute('aria-busy','true');
 img.style.visibility='visible';
 const current=()=>preview.isConnected && preview.contains(img);
 const timer=setTimeout(()=>{
   if(current())status.textContent='外見を読み込んでいます…';
 },350);
 (typeof img.decode==='function'?img.decode():Promise.resolve()).then(()=>{
   clearTimeout(timer);
   if(!current())return;
   img.style.visibility='visible';
   status.textContent='';
   preview.setAttribute('aria-busy','false');
 },()=>{
   clearTimeout(timer);
   if(!current())return;
   preview.setAttribute('aria-busy','false');
   const original=img.getAttribute('src');
   if(original?.includes('/art/normal-static/')&&!img.dataset.originalRetry){
     img.dataset.originalRetry='1';
     img.src=original.replace('/art/normal-static/','/art/').replace(/\.png$/,'.webp');
     img.decode().then(()=>{if(current()){status.textContent='';preview.querySelector('.preview-retry-u02')?.remove();}},()=>{});
   }
   status.textContent='外見を読み込めませんでした。選択内容は保持されています。';
   const retry=document.createElement('button');
   retry.type='button';retry.className='preview-retry-u02';
   retry.textContent='画像を再読み込み';
   retry.onclick=()=>{
     preview.tabIndex=-1;
     preview.focus({preventScroll:true});
     refresh();
   };
   preview.append(retry);
 });
}

const originalLooks44=new WeakMap();
function changedLook44(el){
 const before=originalLooks44.get(el)||{};
 return Object.fromEntries(Object.entries(readLook(el)).filter(([key,value])=>before[key]!==value));
}
function setupLook(el,a={},resetting=false) {
 const create=el.id==='lookCreate';
 const race=create?$('#race').value:state.character?.race||'人間';
 el.innerHTML=lookFields(a,race);
 if(!create&&!resetting)originalLooks44.set(el,readLook(el));
 const preview=el.querySelector('.look-preview');
 el.querySelector('[data-look-status]').textContent='外見設定は保存できます。';
 el.onchange=()=>{
   const job=create?$('#job').value:state.character?.job;
   const look=readLook(el);
   preview.innerHTML=create?characterPortrait({appearance:look,race,job}):characterPortrait(state.character,{...state.character.appearance,...changedLook44(el)});
   if(create){
     const lore=$('#originLore');
     lore.textContent=(WorldU02.races[race]||'')+' ／ '+job+'：'+(WorldU02.jobs[job]||'')+'。職業説明は世界観上の紹介です。';
     const summary=document.createElement('strong');
     summary.textContent=race+'　／　'+job;
     preview.append(summary);
     watchCreatePreview(preview,el.onchange);
   }
 };
 el.onclick=e=>{
   const b=e.target.closest('button');
   if(!b)return;
   const reset=b.hasAttribute('data-look-reset');
   if(!reset&&!b.hasAttribute('data-look-random'))return;
   if(reset){
     setupLook(el,{},true);
     el.querySelector('[data-look-reset]').focus({preventScroll:true});
     return;
   }
   for(const x of el.querySelectorAll('[data-look]'))x.selectedIndex=reset?0:Math.floor(Math.random()*x.options.length);
   el.onchange();
 };
 el.onchange();
}

const createLook=$('#lookCreate');
const raceDrafts=new Map();
let draftRace;
function beginCreation(){
 raceDrafts.clear();
 $('#characterForm').reset();
 draftRace=$('#race').value;
 setupLook(createLook);
}
$('#race').addEventListener('change',()=>{
 raceDrafts.set(draftRace,readLook(createLook));
 draftRace=$('#race').value;
 setupLook(createLook,raceDrafts.get(draftRace));
});
$('#job').addEventListener('change',()=>createLook.onchange());
beginCreation();
let musicOn=false, audio=null, musicTimer=null, musicKey43='', musicFade43=0;
function preference43(k){try{return localStorage.getItem(k)==='on'}catch{return false}}
let mute43=preference43('loe-mute');
document.body.dataset.lowLoad=preference43('loe-low')?'on':'off';
const effects43=new Set();
function silence43(){
 if(audio)audio.muted=mute43||document.hidden;
 if(mute43||document.hidden){for(const a of effects43)a.pause();effects43.clear()}
}
document.addEventListener('visibilitychange',silence43);
function syncMusic(){if(audio)audio.volume=Number($('#musicVolume').value)/100*musicFade43;}
function musicScene43(){if(!state.user)return 'title';if(state.battle&&!state.battle.victory&&!state.battle.defeat)return state.battleMode==='raid'?'boss':'battle';return ({explore:'explore',dungeon:'dungeon',summon42:'summon',online:'boss'})[state.view]||'home';}
function musicTick(){if(!musicOn)return;const key=musicScene43();if(key!==musicKey43){musicFade43=Math.max(0,musicFade43-.2);syncMusic();if(!musicFade43){audio.pause();audio.src='/audio43/'+key+'.mp3';musicKey43=key;audio.play().catch(()=>{});}}else{musicFade43=Math.min(1,musicFade43+.2);syncMusic();}musicTimer=setTimeout(musicTick,musicFade43===1?900:120);}
function sound43(key){if(!seVolume42||mute43||document.hidden||effects43.size>=6)return;const a=new Audio('/audio43/'+key+'.mp3');a.volume=seVolume42/100*.65;effects43.add(a);a.onended=a.onerror=()=>effects43.delete(a);a.play().catch(a.onerror);}
const musicPanel=document.createElement('div');musicPanel.className='music-panel';musicPanel.innerHTML='<button type="button" id="musicToggle" aria-pressed="false">♫ BGM OFF</button><label>音量 <input id="musicVolume" type="range" min="0" max="100" value="45" aria-label="BGM音量"></label>';musicPanel.hidden=true;document.body.append(musicPanel);
function readVolume42(key,fallback){try{const v=localStorage.getItem(key);return v===null?fallback:Math.max(0,Math.min(100,Number(v)||0));}catch{return fallback;}}
function saveVolume42(key,value){try{localStorage.setItem(key,String(value));}catch{}}
$('#musicVolume').value=readVolume42('loe-bgm-volume',45);
let seVolume42=readVolume42('loe-se-volume',70);
function settingsView(){ $('#viewContent').innerHTML='<section class="card settings42"><h3>音量設定</h3><label><input type="checkbox" id="mute43"> すべて消音</label><label><input type="checkbox" id="low43"> 軽量表示（背景・人物の動きを停止）</label><div id="audioSettings42"></div><label>効果音 <input id="seVolume42" type="range" min="0" max="100"></label><button id="seTest42">効果音を試す</button><p>音量はこの端末に保存されます。</p><button id="settingsLogout42" class="secondary">ログアウト</button></section>'; for(const [id,key,value] of [['mute43','loe-mute',mute43],['low43','loe-low',document.body.dataset.lowLoad==='on']]){
 const box=document.getElementById(id);box.checked=value;
 box.onchange=()=>{const v=box.checked?'on':'off';try{localStorage.setItem(key,v)}catch{}
 if(id==='mute43'){mute43=box.checked;silence43()}else document.body.dataset.lowLoad=v};
}
$('#audioSettings42').append(musicPanel);musicPanel.hidden=false;$('#seVolume42').value=seVolume42;$('#seVolume42').oninput=e=>{seVolume42=Number(e.target.value);saveVolume42('loe-se-volume',seVolume42);};$('#seTest42').onclick=playSE42;$('#settingsLogout42').onclick=logout42;}
async function playSE42(){sound43('summon-se');}
document.querySelector('#musicToggle').addEventListener('click',async()=>{try{if(!musicOn){audio=new Audio('/audio43/'+musicScene43()+'.mp3');audio.loop=true;silence43();audio.volume=0;await audio.play();musicKey43=musicScene43();musicFade43=0;musicOn=true;musicTick();}else{musicOn=false;clearTimeout(musicTimer);audio?.pause();}const b=$('#musicToggle');b.textContent='♫ BGM '+(musicOn?'ON':'OFF');b.setAttribute('aria-pressed',String(musicOn));}catch{musicOn=false;toast('この端末では音楽を再生できません。');}});
document.querySelector('#musicVolume').addEventListener('input',()=>{saveVolume42('loe-bgm-volume',$('#musicVolume').value);syncMusic();});

function render(){if(typeof stopPanel44==='function')stopPanel44();musicPanel.hidden=true;document.body.append(musicPanel);document.body.dataset.scene=state.view;document.body.dataset.weather=state.view==='explore'?(['clear','mist','rain'][(state.character?.world?.region||0)%3]):state.view==='dungeon'?'embers':'clear';syncMusic();const c=state.character;if(!c)return;$('#headerUser').textContent=state.user.username+' としてログイン中';$('.avatar').innerHTML=characterPortrait(c);$('#sideName').textContent=c.name;$('#sideRace').textContent=displayTitles(c).raceName;$('#sideJob').textContent=displayTitles(c).jobName;$('#sideLevel').textContent='Lv.'+c.level;$('#gold').textContent=c.gold;$('#xpBar').style.width=Math.min(100,c.exp/(c.level*50)*100)+'%';$('#sideStats').innerHTML=[['HP',`${c.hp}/${c.maxHp}`],['MP',c.form===2&&c.talent.name==='万象創世'?'∞':`${c.mp}/${c.maxMp}`],['攻撃',c.atk+(equipmentBonus(c).atk||0)],['防御',c.def+(equipmentBonus(c).def||0)],['魔力',c.mag+(equipmentBonus(c).mag||0)],['敏捷',c.agi+(equipmentBonus(c).agi||0)]].map(([k,v])=>`<div class="stat-chip">${k}<b>${typeof v==='number'?v.toLocaleString('ja-JP'):String(v).replace(/\d+/g,n=>Number(n).toLocaleString('ja-JP'))}</b></div>`).join('');$$('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===state.view));syncNavigation();const titles={summon42:['召喚の祭壇','幻獣・神装・幻装'],daily:['ログインボーナス','7日間の冒険報酬'],guide:['初心者ガイド','冒険の基本'],tutorial:['チュートリアル','実際の操作で学ぶ'],settings:['設定','音量・アカウント'],online:['オンライン広場','共闘・団体・取引'],combat:['戦闘・レイド','魔物との戦い'],abilities:["特殊能力・進化","能力管理"],history:["世界の歴史","発見記録"],model:['キャラクター','立ち絵・外見鑑賞'],inventory:['持ち物','所持品と装備'],news:['お知らせ','更新情報'],home:['冒険者ギルド','世界の扉が、君を待っている。'],explore:['フィールド探索','未知の地で魔物と遭遇し、経験を積もう。'],dungeon:['迷宮探索','階層を進み、強敵と秘宝に挑め。'],status:['能力・才能','鍛えた力と、君に宿る可能性。'],ranking:['冒険者ランキング','この世界で名を刻む冒険者たち。']};$('#viewTitle').textContent=titles[state.view][0];$('#viewSub').textContent=titles[state.view][1];const views={summon42:summonView42,daily:daily42,guide:guide42,tutorial:tutorial42,settings:settingsView,online:onlineView,combat:combatView,abilities:abilitiesView,history:historyView,model:modelView,inventory:inventoryView,news:newsView,home:homeView,explore:exploreView,dungeon:dungeonView,status:statusView,ranking:rankingView};views[state.view]();tutorialBanner42();
if(['inventory','ranking'].includes(state.view))localPanel44(state.view);
if(state.view==='explore'||state.view==='model'){
 const mount=$('#viewContent').querySelector(state.view==='model'?'.gallery-art':'.hero-portrait');
 // Ver.4.5: production portraits are static.
}}
function motionControls(mount,field){
 const panel=document.createElement('div');
 panel.className='motion-choices';
 const figure=mount.querySelector('loe-figure');
 const reference=!!mount.querySelector('[data-figure-status="reference"]');
 const preview=typeof Stage04Motion!=='undefined'&&!figure?mount.querySelector('.sd-wrap'):null;
 const status=document.createElement('span');status.setAttribute('role','status');
 const labels={idle:'待機',walk:'歩行',run:'走行',attack:'攻撃',guard:'防御',magic:'魔法',skill:'スキル',potion:'回復',awaken:'覚醒',hit:'被弾',victory:'勝利',defeat:'敗北'};
 if(figure&&window.figureCatalog?.humanTrial&&figure.entry===window.figureCatalog.humanTrial){
  const warning=document.createElement('strong');warning.textContent='審査候補・覚醒は変身演出のみ';panel.append(warning);
 }
 if(figure?.entry?.reviewOnly){const warning=document.createElement('strong');warning.textContent='未承認の通常形態候補・待機画のみ';panel.append(warning);}
 if(!field&&window.figureCatalog?.review&&window.figureCatalog.localPlay){
  const c=state.character,d=Aspects.describe(c),report=document.createElement('details');
  const title=document.createElement('summary');
  title.textContent='全身画の照合（隔離確認用）';report.append(title);
  for(let active=0;active<=4;active++){
   const row=document.createElement('p'),coverage=FullBody.coverage(c,{...d,active});
   const count=Object.entries(coverage.frames).filter(([,n])=>n).map(([m,n])=>labels[m]+n).join('、');
   row.textContent='A'+active+' ／ 種族 '+d.race+' ／ 職業 '+d.job+'　'+(coverage.trial?'未承認候補 ':'')+(count||'未登録');
   report.append(row);
  }
  panel.append(report);
 }
 let selected='idle',cursor=0;
 const counter=document.createElement('output');
 function choose(key){
  selected=key;cursor=0;counter.textContent='';
  for(const b of panel.querySelectorAll('button[data-pose]'))b.setAttribute('aria-pressed',String(b.dataset.pose===key));
  status.textContent=figure?'':preview?'簡易モーション（専用コマは審査中）':reference&&key==='idle'?'通常形態参考画を表示中（専用待機画未登録）':labels[key]+(key==='idle'?'画':'モーション')+'の準備中';
  figure?.play(key);if(preview)Stage04Motion.play(preview,key);
 }
 for(const key of field?['idle','walk','run']:Object.keys(labels)){
  const b=document.createElement('button');b.type='button';b.dataset.pose=key;b.className='secondary';
  b.textContent=labels[key]||({hit:'被弾',victory:'勝利',defeat:'敗北'})[key];b.disabled=key!=='idle'&&(!preview&&(!figure||(figure.entry?.poses&&!figure.entry.poses[key]?.length)));if(b.disabled)b.title='専用モーション未登録';b.onclick=()=>{if(!b.disabled)choose(key)};panel.append(b);
 }
 if(!field&&window.figureCatalog?.review&&figure){
  const toolbar=document.createElement('div');toolbar.className='motion-choices';
  if(figure.entry&&figure.entry===window.figureCatalog.humanTrial){
   const toggle=(key,label)=>{
    const b=document.createElement('button');b.type='button';b.textContent=label;
    const sync=()=>b.setAttribute('aria-pressed',String(!!figure[key]));
    b.onclick=()=>{figure[key]=!figure[key];sync();figure.play(selected,figure.paused?cursor:null)};
    sync();toolbar.append(b);
   };
   toggle('overview','全景・共通倍率');toggle('repeatTrial','反復再生');
  }
  for(const [label,delta] of [['前のコマ',-1],['停止',0],['次のコマ',1],['再生',null]]){
   const b=document.createElement('button');b.type='button';b.textContent=label;
   b.onclick=()=>{if(delta===null)choose(selected);else figure.play(selected,cursor+=delta)};
   toolbar.append(b);
  }
  counter.setAttribute('aria-live','off');
  figure.addEventListener('figure-frame',({detail:d})=>{
   if(d.motion!==selected){
    selected=d.motion;
    for(const b of panel.querySelectorAll('button[data-pose]'))b.setAttribute('aria-pressed',String(b.dataset.pose===selected));
   }
   cursor=d.index;
   counter.textContent=labels[d.motion]+' '+(d.index+1)+' / '+d.count+' · '+d.hash.slice(0,10);
   counter.title=d.hash;
  });
  toolbar.append(counter);panel.append(toolbar);
 }
 panel.append(status);
 if(field)mount.closest('.feature-banner').after(panel);else mount.after(panel);
 choose(field&&figure?.entry?.poses.walk?'walk':'idle');
}
const equipLabels={main:'主武器',off:'副武器',head:'頭部',body:'胴体',hands:'手',waist:'腰',legs:'脚',feet:'足',cloak:'外套',neck:'首飾り',ring1:'指輪Ⅰ',ring2:'指輪Ⅱ',ear:'耳飾り',relic:'聖遺物'};
const statLabels={atk:'攻撃',def:'防御',mag:'魔力',res:'魔法防御',agi:'敏捷',dex:'器用',vit:'耐久',spd:'速度',luk:'幸運',wis:'知力',spi:'精神',end:'持久',cha:'統率',per:'感知'};
function equipmentBonus(c){const b={};for(const i of c.equipment?.items||[])if(c.equipment.worn[i.slot]===i.id)for(const [k,v] of Object.entries(i.bonus))b[k]=(b[k]||0)+v;return b;}
const itemTiers=["Common","Uncommon","Rare","Epic","Legendary","Mythic","Divine","Origin"];const iconPositions=["body-0", "body-1", "body-2", "body-3", "body-4", "body-5", "body-6", "body-7", "cloak-0", "cloak-1", "cloak-2", "cloak-3", "cloak-4", "cloak-5", "cloak-6", "cloak-7", "ear-0", "ear-1", "ear-2", "ear-3", "ear-4", "ear-5", "ear-6", "ear-7", "feet-0", "feet-1", "feet-2", "feet-3", "feet-4", "feet-5", "feet-6", "feet-7", "hands-0", "hands-1", "hands-2", "hands-3", "hands-4", "hands-5", "hands-6", "hands-7", "head-0", "head-1", "head-2", "head-3", "head-4", "head-5", "head-6", "head-7", "legs-0", "legs-1", "legs-2", "legs-3", "legs-4", "legs-5", "legs-6", "legs-7", "main-0", "main-1", "main-2", "main-3", "main-4", "main-5", "main-6", "main-7", "material-0", "neck-0", "neck-1", "neck-2", "neck-3", "neck-4", "neck-5", "neck-6", "neck-7", "off-0", "off-1", "off-2", "off-3", "off-4", "off-5", "off-6", "off-7", "potion-0", "relic-0", "relic-1", "relic-2", "relic-3", "relic-4", "relic-5", "relic-6", "relic-7", "ring1-0", "ring1-1", "ring1-2", "ring1-3", "ring1-4", "ring1-5", "ring1-6", "ring1-7", "ring2-0", "ring2-1", "ring2-2", "ring2-3", "ring2-4", "ring2-5", "ring2-6", "ring2-7", "waist-0", "waist-1", "waist-2", "waist-3", "waist-4", "waist-5", "waist-6", "waist-7"];function weaponPath42(slot,r){return ["main","off"].includes(slot)?`/art/weapons/${slot}-${r}.svg`:["head","body","hands","waist","legs","feet","cloak"].includes(slot)?`/art/armor42/${slot}-${r}.svg`:["neck","ring1","ring2","ear","relic"].includes(slot)?`/art/accessory42/${slot}-${r}.svg`:null;}function generatedArt42(item){if(!item?.art||!(/^[a-z0-9-]{1,48}$/.test(item.art))||!weaponPath42(item.slot,0))return null;const r=Math.max(0,itemTiers.indexOf(item.rarity)),e=Number.isInteger(item.element)&&item.element>=0&&item.element<8?item.element:0;return `/genesis/${item.art}-r${r}-e${e}/${item.slot}.svg?v=42-17`;}function painted421(name){return '/art/illustrated421/'+name+'.webp';}
function artHash439(value){let h=2166136261;for(const ch of String(value??'')){h=Math.imul(h^ch.charCodeAt(0),16777619);}return h>>>0;}
function monster421(m){const f=Number(m.family), family=['wolf','dragon','spirit','golem','bird','slime','beetle','tree'][f];if(!family)return '/art/monsters43/guardian.webp';const id=String(m.id??m.name??'');const variant=artHash439(id)%3;return '/art/monsters43/'+family+(variant?'-v'+variant:'')+'.webp';}
function monsterStyle439(m){return 'filter:drop-shadow(0 5px 8px #0008);';}
function gear421(slot,rarity,item){const r=Math.max(0,itemTiers.indexOf(rarity));const name=String(item?.name||'');const weapon=[['大剣','greatsword'],['短剣','dagger'],['槍','spear'],['弓','bow'],['杖','staff'],['斧','axe'],['剣','sword']].find(([k])=>name.includes(k))?.[1];const material=[['牙','fang'],['角','horn'],['鱗','scale'],['鉱','ore'],['草','herb']].find(([k])=>name.includes(k))?.[1];const key=({main:weapon||'sword',off:r>=5?'divine-shield':'shield',head:r>=5?'dark-head':'head',body:r>=5?'dark-body':'body',hands:'hands',waist:'waist',legs:'legs',feet:'feet',cloak:'cloak',neck:'neck',ring1:r>=5?'dark-ring':'ring',ring2:r>=5?'dark-ring':'ring',ear:'ear',relic:'relic',material:material||'crystal',potion:/魔力|MP/i.test(name)?'mana':/強化/.test(name)?'gold-potion':/解毒/.test(name)?'green-potion':/万能/.test(name)?'purple-potion':'potion'})[slot];const tierKey=({ 'divine-sword':'sword','divine-shield':'shield','dark-head':'head','dark-body':'body','dark-ring':'ring'})[key]||key;const tiered=['sword','greatsword','dagger','spear','bow','staff','axe','shield','head','body','hands','waist','legs','feet','cloak','neck','ring','ear','relic'];if(r>0&&tiered.includes(tierKey))return '/art/items43/'+tierKey+'.webp';return key?'/art/items43/'+key+'.webp':null;}
function itemIcon(slot,rarity,item){const painted=gear421(slot,rarity,item);if(painted)return `<img class="item-icon" src="${painted}" alt="" loading="lazy">`;const generated=generatedArt42(item);if(generated)return `<img class="item-icon" src="${generated}" alt="" loading="lazy">`;if(["potion","material"].includes(slot))return `<img class="item-icon" src="/genesis/basic/${slot}.svg?v=42-15" alt="">`;const weapon=weaponPath42(slot,Math.max(0,itemTiers.indexOf(rarity)));if(weapon)return `<img class="item-icon" src="${weapon}" alt="">`;if(item?.art)return `<img class="item-icon" src="/genesis/${esc(item.art)}/${esc(slot)}.svg" alt="">`;const r=Math.max(0,itemTiers.indexOf(rarity));const key=[slot+"-"+r,slot+"-0","material-0"].find(k=>iconPositions.includes(k));return `<img class="item-icon tier-${r}" src="/art/items/${key}.webp?v=35" alt="${esc(slot)}">`;}
function gearDifference(e,item){
 const old=e.items.find(i=>i.id===e.worn[item.slot]);
 if(old===item)return '';
 const delta=Object.keys(statLabels).map(k=>[k,(item.bonus[k]||0)-(old?.bonus?.[k]||0)]).filter(([,v])=>v);
 return '<p>交換差分　'+(delta.map(([k,v])=>statLabels[k]+' '+(v>0?'+':'')+v).join(' ／ ')||'変化なし')+'</p>';
}
function materialArtRC2(m){const name=String(m.name||'');const key=/牙/.test(name)?'fang':/角/.test(name)?'horn':/鱗/.test(name)?'scale':/草/.test(name)?'herb':/鉱/.test(name)?'ore':Number.isInteger(m.family)?(['fang','scale','crystal','ore','horn','crystal','scale','herb'][m.family]||'crystal'):'crystal';return `/art/items43/${key}.webp`;}
function inventoryView(){const c=state.character,e=c.equipment;const desc=i=>Object.entries(i.bonus).map(([k,v])=>`${statLabels[k]} +${v}`).join(' / ');$('#viewContent').innerHTML=`<details class="card inventory-supplies43"><summary>消耗品・素材</summary><div class="supply-grid">${Object.values(c.world.genesisMaterials||{}).map(m=>`<div><img class="item-icon" src="${materialArtRC2(m)}" alt=""><b>${esc(m.name)}</b><span>× ${m.count}</span></div>`).join('')}</div><div class="supply-grid"><div>${itemIcon("potion")}<b>回復薬</b><span>× ${c.potions}</span></div><div>${itemIcon("material")}<b>素材</b><span>× ${c.world.materials}</span></div></div><button class="secondary" data-world="usePotion">回復薬使用</button></details><details class="card inventory-worn43"><summary>装備中・14部位</summary><div class="worn-preview44"><div>${characterPortrait(c)}</div><div><h3>${esc(c.name)}</h3><p>${esc(displayTitles(c).raceName)} ／ ${esc(displayTitles(c).jobName)}</p><p class="caption">装備は下の各部位で確認できます。</p></div></div><div class="equip-grid">${Object.entries(equipLabels).map(([k,n])=>{const i=e.items.find(x=>x.id===e.worn[k]);return `<div class="equip-slot"><small>${n}</small>${itemIcon(k,i?.rarity,i)}<b>${i?esc(i.name):'未装備'}</b>${i?`<small>${desc(i)}</small><button class="secondary" data-equip="unequip" data-id="${i.id}">外す</button>`:''}</div>`}).join('')}</div><p>合計補正：${Object.entries(equipmentBonus(c)).map(([k,v])=>statLabels[k]+' +'+v).join(' ／ ')}</p></details><div class="card inventory-bag43"><label>装備検索<input type="search" data-filter="equipment" placeholder="名前・種類・希少度"></label><div class="inventory-tools30"><label>並べ替え<select data-sort30><option value="original">入手順</option><option value="rarity">希少度</option><option value="power">能力補正合計</option><option value="name">名前</option></select></label><label><input type="checkbox" data-favonly30>お気に入りのみ</label></div><h3>装備袋 ${e.items.length}/${c.evolution?.abilities?.['a2-10']?.enabled?600:300}</h3><div class="inventory-grid421">${sortInventory30(e.items,ui30.sort,favorites30()).map(i=>`<div class="equip-item inventory33" data-item-id="${esc(i.id)}"><details class="gear45-detail"><summary>${itemIcon(i.slot,i.rarity,i)}<b>${esc(i.name.replace(/・[0-9a-f]{5}(?=の装具|$)/gi,""))}</b><small>${esc(i.rarity)}${e.worn[i.slot]===i.id?" · 装備中":""}</small></summary><button type="button" class="secondary favorite30" data-favorite30="${esc(i.id)}" aria-pressed="${favorites30().includes(i.id)}">${favorites30().includes(i.id)?"★ お気に入り":"☆ お気に入り"}</button><p>${equipLabels[i.slot]} ／ ${desc(i)}</p>${gearDifference(e,i)}<button class="secondary" data-equip="${i.locked?'unlock':'lock'}" data-id="${esc(i.id)}" aria-pressed="${!!i.locked}" ${c.battle?"disabled":""}>${i.locked?"ロック解除":"装備をロック"}</button>${e.worn[i.slot]!==i.id&&!i.locked&&!c.battle&&!window.figureCatalog?.localPlay?`<button class="secondary" data-gear-preview="${esc(i.id)}">加工候補を見る</button>`:''}${e.worn[i.slot]===i.id?'装備中':`<button class="primary" data-equip="equip" data-id="${i.id}">装備</button> <button class="secondary" data-equip="sell" data-id="${i.id}" ${i.locked?"disabled":""}>売却</button>`}</details></div>`).join('')}</div></div>`;}
const updateHistory=[{version:"4.5 U01",date:"2026-12-17",title:"画面と装備表示の改善",body:["装備一覧を折りたたみ式に変更し、欠損した希少度別画像参照を修復。"]},{version:"4.4 U08",date:"2026-12-17",title:"公開準備・通信安定化",body:["不正な通信データへの応答と通信失敗時の案内を改善。"]},{version:"4.4 U07",date:"2026-12-17",title:"冒険者の絆",body:["団体・共有ボス・取引所の重複操作対策と最新情報更新を追加。"]},{version:"4.4 U06",date:"2026-12-17",title:"未知への道標",body:["迷宮イベント進捗、地域解放条件、巣窟探索の重複操作対策を追加。"]},{version:"4.4 U05",date:"2026-12-17",title:"星霊の工房",body:["装備加工の試算と確定、戦闘中の召喚制限を追加。"]},{version:"4.4 U04",date:"2026-12-17",title:"覚醒と進化の道",body:["進化条件の現在値を表示し、戦闘中の能力変更と重複操作を防止。","既存の才能・外見素材・成長記録を維持。"]},{version:"4.4 U03",date:"2026-12-17",title:"戦闘操作の改善",body:["戦闘通信中の連続操作を防止し、行動結果と消費MPの表示を改善。","既存の動作素材を再利用し、軽量演出を整理。"]},{version:"4.4 U02",date:"2026-12-17",title:"冒険者の旅立ち",body:["世界観とキャラクター作成画面を整理。","ギルド画面に冒険の導線を追加し、外見プレビューの復旧処理を改善。"]},{version:"4.2",date:"公開日未定",title:"幻獣と神装",body:["幻獣の育成・融合、神装・幻装、素材交換所、ログイン報酬を追加。","世界生成と図鑑を拡張し、設定・初心者ガイドを改善しました。"]},{version:"4.1",date:"公開日未定",title:"無限進化 — INFINITE EVOLUTION —",body:["正式公開準備中。特殊能力・進化・世界生成を統合しています。"]}];
function newsView(){$('#viewContent').innerHTML=`<div class="card"><h3>アップデート履歴</h3><p>全${updateHistory.length}件 · 最新順</p></div>`+updateHistory.map((n,i)=>`<details class="card news-entry" ${i===0?'open':''}><summary>Ver.${n.version} ${esc(n.title)} · ${esc(n.date||'')} ${i===0?' · NEW':''}</summary>${n.body.map(t=>`<p>${esc(t)}</p>`).join('')}</details>`).join('');}
function homeView(){const c=state.character;$('#viewContent').innerHTML=`<div class="card feature-banner"><div><p class="eyebrow">YOUR JOURNEY BEGINS</p><h3>${esc(c.name)}、冒険者ギルドへ</h3><p>古代文明の謎を追い、未知の力を見つけよう。現在の冒険地域：${esc(WorldU02.region(c.world.region))}</p><div class="action-row"><button class="primary" data-go="explore">探索に出発</button><button class="secondary" data-go="dungeon">迷宮へ向かう</button></div></div><div class="hero-portrait v32-hero">${characterPortrait(c)}</div></div><section class="card journey-u02"><h3>冒険の道しるべ</h3><div class="journey-grid"><button data-go="explore"><b>探索</b><small>魔物との遭遇・素材収集</small></button><button data-go="dungeon"><b>迷宮</b><small>未知の部屋・階層攻略</small></button><button data-go="abilities"><b>成長</b><small>才能・覚醒・進化条件</small></button><button data-go="inventory"><b>装備</b><small>所持品・武具の確認</small></button></div></section><details class="card"><summary>初心者ガイド</summary><p>① 探索に出発して魔物と戦う。② HP・MPを確認し、防御や回復薬を使う。③ 所持品で装備を変更する。④ 人物から特殊能力と進化条件を確認する。⑤ 迷宮でクエストに挑戦する。</p><p>戦闘が終わったら探索を続けるボタンで戻れます。</p></details><div class="content-grid"><div class="card"><h3>冒険者情報</h3><div class="info-row"><span>名前</span><b>${esc(c.name)}</b></div><div class="info-row"><span>種族 / 職業</span><b>${c.race} / ${c.job}</b></div><div class="info-row"><span>現在の階層記録</span><b>${c.floor} F</b></div><div class="info-row"><span>所持ポーション</span><b>${c.potions} 個</b></div></div><div class="card"><h3>才能の覚醒</h3><div class="talent"><b>${esc(c.talent.name)}</b><small>${c.talent.rarity} · ${esc(c.talent.description)}</small></div><p>才能は冒険と成長によって、新たな可能性を見せる。</p></div></div>`;}
function gearHint44(c){
 if(!c?.world||c.world.gear>0||state.user?.appearancePrivilege)return '';
 const gold=Math.max(0,40-c.gold),materials=Math.max(0,3-c.world.materials);
 if(!Number.isFinite(gold+materials))return '';
 const hint=c.battle?'戦闘を終えてから強化できます。':gold||materials?
  'あと'+[gold&&gold+' G',materials&&'素材 '+materials+' 個'].filter(Boolean).join(' と ')+'。探索で魔物を倒して集めましょう。':
  '下の「装備強化」で 40 G と素材 3 個を使えます。';
 return '<aside class="card" data-first-gear><strong>初めての装備強化</strong><p>街で強化すると攻撃の威力が上がります。'+hint+'</p><button class="secondary" data-go="inventory">拾った装備を確認</button></aside>';
}
const baseHome=homeView;homeView=function(){baseHome();const w=state.character.world;$('#viewContent').insertAdjacentHTML('beforeend',`<div class="card"><h3>世界創世</h3><p>地域 ${w.region}/6 ・ 勝利 ${w.wins} ・ 素材 ${w.materials} ・ 装備強化 ${w.gear} ・ 眷属 ${w.companion} ・ 領地 ${w.kingdom} ・ 物語 ${w.story} ・ レイド勝利 ${w.raid}</p>${gearHint44(state.character)}<div class="action-row">${[['rest','宿屋 10G'],['gear','装備強化 40G/素材3'],['craft','回復薬製作 10G/素材2'],['companion','眷属育成 50G/素材4'],['kingdom','領地開発'],['story','物語を進める'],['region','次の地域'],['evolve','種族覚醒'],['job','上位職'],['magic','魔法創造']].map(([a,n])=>`<button class="secondary" data-world="${a}">${n}</button>`).join('')}<button class="primary" data-go="explore">探索・レイド</button></div></div>`);};
function exploreView(){const c=state.character;$('#viewContent').innerHTML=`<div class="card feature-banner"><div><p class="eyebrow">FIELD · BEGINNER'S FRONTIER</p><h3>${esc(WorldU02.region(c.world.region))}</h3><p>地域 ${c.world.region} / 6。魔物を探し、冒険の記録を積み重ねよう。</p><div class="action-row"><button class="primary" data-start-battle="1" data-mode="field">魔物を探す</button><button class="secondary" data-start-battle="5" data-mode="raid">ソロレイド</button></div></div><div class="hero-portrait v32-hero">${characterPortrait(c)}</div></div><div class="card"><h3>地域の道標</h3><p>${c.world.region<6?`次の地域：${esc(WorldU02.region(c.world.region+1))} · 解放条件 Lv.${c.world.region*2}`:"全地域解放済み"}</p>${c.world.region<6?`<button data-world="region" ${c.level<c.world.region*2||c.battle?"disabled":""}>次の地域を解放</button>`:""}<h3>探索の準備</h3><p>現在HP ${c.hp}/${c.maxHp} · MP ${c.mp}/${c.maxMp} · ポーション ${c.potions}個</p><p>戦闘では通常攻撃、MPを消費するスキル、回復薬を使える。勝利すると経験値とゴールドを獲得。</p></div>${battlePanel()}`;}
function dungeonView(){const c=state.character;$('#viewContent').innerHTML=`<div class="card feature-banner"><div><p class="eyebrow">PROCEDURAL DUNGEON · DEPTH ${c.floor}</p><h3>忘却の地下迷宮</h3><p>階層ごとに魔物が強くなる。奥には未知の守護者が待つ。</p><div class="action-row"></div></div><div class="feature-symbol">♜</div></div><div class="card"><h3>迷宮記録</h3><div class="info-row"><span>到達階層</span><b>${c.floor} F</b></div><div class="info-row"><span>推奨レベル</span><b>Lv.${Math.max(1,c.floor)}</b></div><p>階層内の魔物をすべて倒し、階段か守護者の部屋から次の階へ。</p></div><div class="card"><h3>深淵の迷宮・探索マップ</h3><p>金枠が現在地です。光る隣室を選んで移動し、「周囲を調べる」で隠し通路を探せます。</p><button id="maze23toggle">表示切替</button> <button id="maze23minus">−</button> <button id="maze23plus">＋</button><div id="maze23map">読み込み中…</div></div>${battlePanel()}`;maze23mount();}
const maze23={zoom:1,hidden:false,seq:0};
const mazeLabels={entrance:'入口',encounter:'魔物',treasure:'宝箱',altar:'祭壇',unknown:'未探索',stairs:'階段',boss:'守護者',trap:'罠',puzzle:'仕掛け',hidden:'隠し部屋'};
const mazeIcons={entrance:'entrance',encounter:'encounter',treasure:'treasure',altar:'altar',unknown:'hidden',stairs:'room-stairs',boss:'room-boss',trap:'room-trap',puzzle:'room-puzzle',hidden:'room-hidden'};
const mazeEvents={treasure:[['open','宝箱を開ける']],altar:[['pray','祭壇で回復']],trap:[['disarm','罠を解除'],['cross','そのまま通過']],puzzle:[['answer-0','0'],['answer-1','1'],['answer-2','2']],hidden:[['search','財宝を探す']]};
function mazeTerrain44(floor){return ["crystal","ruins","forest","volcanic"][Math.floor((Math.max(1,Number(floor)||1)-1)/10)%4];}
function mazeBoard(host,m){
 // A move returns a map only. Use the accepted room before signing a battle start.
 const c=state.character;
 if(m.floor!==c.floor){host.textContent='階層が変わりました。再読み込みしてください。';return}
 c.maze44={...(c.maze44?.floor===m.floor?c.maze44:{}),current:m.current,visited:m.visited,floor:m.floor};
 host.dataset.floor=String(m.floor);host.dataset.room=String(m.current);
 const terrain={crystal:'晶洞',ruins:'古代遺跡',forest:'精霊樹海',volcanic:'火山地帯'}[m.terrain];
 const xs=m.rooms.map(r=>r.x),ys=m.rooms.map(r=>r.y);
 const left=Math.min(...xs),top=Math.min(...ys);
 const w=(Math.max(...xs)-left+1)*124,h=(Math.max(...ys)-top+1)*120;
 const pos=r=>[(r.x-left)*124+62,(r.y-top)*120+65];
 const current=m.rooms.find(r=>r.id===m.current);
 const links=m.rooms.flatMap(r=>r.links.filter(id=>id>r.id).map(id=>{
   const other=m.rooms.find(t=>t.id===id),[x,y]=pos(r),[xx,yy]=pos(other);
   return `<i class="maze-passage" style="left:${(x+xx)/2-62}px;top:${(y+yy)/2-9}px;transform:rotate(${x===xx?90:0}deg)"></i>`;
 })).join('');
 const rooms=m.rooms.map(r=>{
   const [x,y]=pos(r),here=r.id===m.current,move=m.canMove&&current.links.includes(r.id);
   const label=mazeLabels[r.type]+(r.cleared?' ✓':'');
   return `<button class="maze23room ${here?'here':''}" style="left:${x-48}px;top:${y-46}px"
      data-maze23room="${r.id}" aria-label="${label} 部屋${r.id+1}" ${here?'aria-current="location"':''} ${move?'':'disabled'}>
      <img src="/art/maze44/${mazeIcons[r.type]}.webp" alt=""><span>${label}</span>
      ${here?`<div class="maze23hero">${characterPortrait(state.character)}</div>`:''}</button>`;
 }).join('');
 host.innerHTML=`<div class="maze-summary"><strong>第${m.floor}階層 · ${terrain}</strong><span>探索 ${m.visited.length}/${m.total}（${Math.round(m.visited.length/m.total*100)}%）</span><span>残り ${m.floorRemaining}体</span><span>イベント ${m.eventsDone??0}/${m.eventsTotal??0}</span></div>
 <div class="maze23scroll terrain-${mazeTerrain44(m.floor)}" ${maze23.hidden?'hidden':''}><div class="maze23board" style="width:${w*maze23.zoom}px;height:${h*maze23.zoom}px"><div class="maze23inner" style="width:${w}px;height:${h}px;transform:scale(${maze23.zoom})">${links}${rooms}</div></div></div>
 <div class="maze-actions" aria-live="polite"><b>現在地　${mazeLabels[current.type]} · 部屋${m.current+1}</b></div>`;
 const panel=host.querySelector('.maze-actions');
 function note(text){const line=document.createElement('p');line.textContent=text;panel.append(line)}
 function button(label,action){
   const b=document.createElement('button');b.type='button';b.textContent=label;
   if(action)b.onclick=()=>maze23load(action);
   panel.append(b);return b;
 }
 if(state.battle?.victory||state.battle?.defeat){
   note('戦闘結果を確認して「探索を続ける」を選択してください。');
   host.querySelectorAll('[data-maze23room]').forEach(b=>b.disabled=true);
 }else if(m.remaining){
   note(m.boss?m.boss.name+' · 3ターンごとに強攻撃、HP半減で第二形態':'この部屋の魔物は残り'+m.remaining+'体です。');
   if(!state.character.battle){
     const b=button('戦闘開始');b.dataset.startBattle=String(m.floor);b.dataset.mode='dungeon';
   }else note('進行中の戦闘を続けてください。');
 }else if(m.canAdvance)button('次の階層へ',{advance:true});
 else if(['boss','stairs'].includes(current.type))note('残りの魔物を倒してからここに戻ってください。');
 if(!(state.battle?.victory||state.battle?.defeat)&&mazeEvents[current.type]){
   if(m.eventDone)note('攻略済み');
   else if(!state.character.battle){
     if(current.type==='puzzle')note(m.puzzleHint+' を3で割った余りは？');
     for(const [event,label] of mazeEvents[current.type])button(label,{event});
   }
 }
 if(!state.battle&&m.canSearch)button('周囲を調べる',{event:'survey'});
 if(!state.battle&&m.canMove&&maze23.hidden)for(const id of current.links){
   const r=m.rooms.find(r=>r.id===id);
   button(mazeLabels[r.type]+' · 部屋'+(id+1)+'へ',{target:id});
 }
 host.querySelectorAll('[data-maze23room]').forEach(b=>b.onclick=()=>maze23load({target:Number(b.dataset.maze23room)}));
 const scroller=host.querySelector('.maze23scroll'),[x,y]=pos(current);
 scroller.scrollLeft=x*maze23.zoom-scroller.clientWidth/2;
 scroller.scrollTop=y*maze23.zoom-scroller.clientHeight/2;
}
async function maze23load(action){
 const host=$('#maze23map');
 if(!host||host.hasAttribute('aria-busy'))return;
 const seq=++maze23.seq;
 host.setAttribute('aria-busy','true');
 host.querySelectorAll('button').forEach(b=>b.disabled=true);
 try{
   const request=action?{...action,fromFloor:Number(host.dataset.floor),fromRoom:Number(host.dataset.room)}:undefined;
   const result=await api('/api/maze44',action?'POST':'GET',request);
   if(seq!==maze23.seq||!host.isConnected)return;
   if(result.character){
     state.character=result.character;
     state.battle=null;
     if(result.message)toast(result.message);
     render();return;
   }
   mazeBoard(host,result);
 }catch(e){
   if(seq!==maze23.seq||!host.isConnected)return;
   host.textContent=e.message+' ';
   const retry=document.createElement('button');
   retry.textContent='現在地を再取得';retry.onclick=()=>maze23load();host.append(retry);
 }finally{host.removeAttribute('aria-busy')}
}
function maze23mount(){
 if(!$('#maze23map'))return;
 $('#maze23toggle').onclick=()=>{maze23.hidden=!maze23.hidden;maze23load()};
 $('#maze23plus').onclick=()=>{maze23.zoom=Math.min(1.6,maze23.zoom+.2);maze23load()};
 $('#maze23minus').onclick=()=>{maze23.zoom=Math.max(.6,maze23.zoom-.2);maze23load()};
 maze23load();
}


function bossArt42(e,mode){if(e.mazeBoss&&['abyss','guardian','dragon','golem','tree','raid'].includes(e.mazeArt))return '/art/maze44/'+e.mazeArt+'-'+(e.enraged?'enraged':'normal')+'.webp';if(mode==='raid')return '/art/monsters43/raid.webp';if(e.bossTurn||e.name?.endsWith('・守護者'))return '/art/monsters43/guardian.webp';if(e.name==='深淵の番人')return '/art/monsters43/abyss.webp';if(e.name==='古代遺跡の守衛')return '/art/monsters43/guardian.webp';return null;}
function trialSummary(c){
 if(typeof Aspects==='undefined'||state.user?.appearancePrivilege)return '';
 const t=Aspects.progress(c);
 if(!t?.started)return '';
 return `<div class="trial-summary" role="status"><div><b>${esc(t.title)}</b>
 <p>${t.ready?'条件達成 · 覚醒できます':'勝利数 '+t.wins+' / '+t.stage}</p></div>
 <button class="secondary" data-go="abilities">${t.ready?'覚醒画面へ':'進捗を確認'}</button></div>`;
}
function battlePanel(){if(!state.battle)return '';const b=state.battle;return `<div class="card battle"><p class="eyebrow">ENCOUNTER</p><div class="battle-stage ${state.battleMode==='dungeon'?'terrain-'+mazeTerrain44(state.floor||state.character.floor):''}"><div class="battle-player">${characterPortrait(state.character)}</div>${bossArt42(b.enemy,state.battleMode)?`<img class="genesis-enemy enemy38 boss42 ${b.enemy.enraged?'enraged42':''}" src="${bossArt42(b.enemy,state.battleMode)}" alt="ボス">`:b.enemy.species?`<img class="genesis-enemy enemy38" src="${monster421(b.enemy.species)}" style="${monsterStyle439(b.enemy.species)}" alt="">`:`<img class="genesis-enemy enemy38" src="/art/monsters43/${({'迷い森のスライム':'slime','灰牙ウルフ':'wolf','古代遺跡の守衛':'guardian','深淵の番人':'abyss'})[b.enemy.name]||'guardian'}.webp" alt="魔物">`}</div><h3>${esc(b.enemy.name)}</h3>${b.victory&&b.enemy.mazeBoss?`<p class="guardian-reward" role="status">${b.log.filter(x=>x.startsWith('守護者討伐報酬')||/^(守護者の紋章|深淵の印章|深淵王の魔核) ×/.test(x)).map(esc).join(' ／ ')}</p>`:''}${b.enemy.mazeBoss&&!b.victory&&!b.defeat?`<p class="boss-state" role="status">${b.enemy.enraged?'第二形態':'第一形態'} · ${b.enemy.bossTurn%3===2?'次は強攻撃。防御を推奨':'強攻撃まであと'+(3-b.enemy.bossTurn%3)+'行動'}</p>`:''}${b.enemy.species&&!b.enemy.mazeBoss?`<p>${esc(b.enemy.species.description)}</p>`:""}<div class="battle-meta"><span>ENEMY HP</span><b>${b.enemy.hp}/${b.enemy.maxHp}</b></div><div class="hp-track"><i style="width:${Math.max(0,b.enemy.hp/b.enemy.maxHp*100)}%"></i></div><div class="battle-meta"><span>YOUR HP ${state.character.hp}/${state.character.maxHp}</span><span>MP ${state.character.mp}/${state.character.maxMp}</span></div><div class="battle-u03-status" role="status" aria-live="polite">${b.victory?"勝利":b.defeat?"戦闘終了":"行動を選択してください"}</div><div class="action-row"><button class="primary" data-action="attack" ${b.victory||b.defeat?'disabled':''}>通常攻撃</button><button class="secondary" data-action="skill" ${b.victory||b.defeat?'disabled':''}>スキル <small>基本MP 300</small></button><button class="secondary" data-action="potion" data-unavailable="${!state.character.potions?1:0}" ${b.victory||b.defeat||!state.character.potions?'disabled':''}>回復薬 (${state.character.potions||0})</button><button class="secondary" data-action="guard" ${b.victory||b.defeat?'disabled':''}>防御</button>${state.character.world.skills.includes('魔法創造')?`<button class="secondary" data-action="magic" ${b.victory||b.defeat?'disabled':''}>創造魔法 <small>基本MP 500</small></button>`:''}</div><div class="log">${state.logs.map(x=>`<div>${esc(x)}</div>`).join('')||'戦闘開始。行動を選択してください。'}</div>${b.victory?trialSummary(state.character):''}${b.victory||b.defeat?'<div class="action-row"><button class="primary" data-finish-battle="1">探索を続ける</button></div>':''}</div>`;}
function statusView(){const c=state.character;$('#viewContent').innerHTML=`<div class="content-grid"><div class="card"><h3>能力値</h3>${[['atk','攻撃力'],['def','防御力'],['mag','魔力'],['agi','敏捷'],['res','魔法防御'],['dex','器用'],['vit','耐久'],['spd','速度'],['luk','幸運'],['wis','知力'],['spi','精神'],['end','持久'],['cha','統率'],['per','感知']].map(([k,n])=>`<div class="info-row"><span>${n}</span><b>${Number(c[k]+(equipmentBonus(c)[k]||0)).toLocaleString('ja-JP')} <small>+${equipmentBonus(c)[k]||0}</small> <button class="secondary" style="padding:4px 10px;margin-left:8px" data-upgrade="${k}" ${c.points<1?'disabled':''}>＋</button></b></div>`).join('')}<p>未使用ポイント：<b>${c.points}</b></p></div><div class="card"><h3>才能</h3><div class="talent"><b>${esc(c.talent.name)}</b><small>${c.talent.rarity}</small></div><p>${esc(c.talent.description)}</p><p>レベルアップで能力ポイントを3獲得。</p></div></div><div class="card"><h3>装備</h3><div class="info-row"><span>武器</span><b>${esc(c.weapon)}</b></div><div class="info-row"><span>防具</span><b>${esc(c.armor)}</b></div></div>`;}
const originalStatus=statusView;
statusView=function(){
 originalStatus();
 const c=state.character;
 const a=c.aptitude;
 if(a){const base={maxHp:10000,maxMp:5000,atk:1500,def:1300,mag:1400,agi:1300,res:1200,dex:1200,vit:1500,spd:1100,luk:1100,wis:1200,spi:1300,end:1400,cha:1100,per:1200};const labels=['生命力','魔力量','攻撃力','防御力','魔力','敏捷性','魔法防御','器用さ','耐久力','行動速度','幸運','知力','精神力','持久力','統率力','感知能力'];const effects=['最大HP','最大MP','物理攻撃','被ダメージ軽減','スキル威力','回避適性','魔法耐性','命中・製作適性','HP成長','行動速度適性','クリティカル率','魔法習得適性','魔力制御適性','持久適性','眷属適性','探索適性'];const rank=g=>g>=100?'EX':g>=1.5?'SS':g>=1.3?'S':g>=1.15?'A':g>=1?'B':g>=.85?'C':'D';const fmt=n=>Number(n).toLocaleString('ja-JP');const r=k=>c[k]/base[k];const cap=(v,m=95)=>Math.round(Math.min(m,v)*10)/10;const extra={'物理貫通力':Math.round(c.atk*.08+c.dex*.04),'魔法貫通力':Math.round(c.mag*.08+c.wis*.04),'クリティカル率':cap(5+5*r('luk'),35)+'%','クリティカル威力':'150%','命中率':cap(80+8*r('dex'),99)+'%','回避率':cap(5+5*r('agi'),40)+'%','HP自然回復':Math.round(c.maxHp*.002*r('vit')),'MP自然回復':Math.round(c.maxMp*.002*r('spi')),'魔力制御率':cap(50+20*r('spi'),100)+'%','魔法詠唱速度':cap(100+10*r('wis'),300)+'%','スキル再使用速度':cap(100+10*r('spd'),300)+'%','状態異常耐性':cap(10+10*r('vit'))+'%','属性耐性':cap(10+10*r('res'))+'%','属性適性':Math.round(100*r('mag')),'能力習得効率':Math.round(100*r('wis')),'経験値獲得補正':cap(100+5*r('wis'),150)+'%','希少アイテム獲得率':cap(2+2*r('luk'),25)+'%','眷属契約適性':Math.round(100*r('cha')),'装備適応力':Math.round(100*r('dex')),'潜在成長力':Math.round(Object.values(a.growth).reduce((x,y)=>x+y,0)/16*100)};$('#viewContent').insertAdjacentHTML('beforeend',`<section class="card aptitude"><h3>天賦の才覚 — ${esc(a.type)}</h3><p>${a.legacy?'既存キャラクター：現在の能力を維持し成長適性を追加':'生来の能力は総合基準を均衡させて配分'}</p>${Object.keys(base).map((k,i)=>`<details><summary>${labels[i]} <b>${fmt(c[k])}</b> <em>${rank(a.growth[k])}</em></summary><p>${effects[i]} ／ 成長適性 ${fmt(a.growth[k]*100)}%</p><p>${a.legacy?'参考素質':'初期配分'}：${fmt(a.birth[k])} ／ 現在値：${fmt(c[k])}</p></details>`).join('')}<h3>特殊能力</h3><p>クリティカル率・威力は戦闘に反映。その他は今後の機能連携用の参考値。</p>${Object.entries(extra).map(([k,v])=>`<div class="info-row"><span>${k}</span><b>${v}</b></div>`).join('')}</section>`);}

 const el=document.createElement('div');el.className='card';
 el.innerHTML='<h3>外見</h3>'+ (state.user?.appearancePrivilege===true?characterPortrait(c)+'<div class="action-row"><button class="secondary" data-form="0">通常</button><button class="secondary" data-form="1">覚醒</button><button class="secondary" data-form="2">真の形態</button></div>':'<div id="lookEdit"></div><button class="primary" data-save-look="1">外見を保存</button>');
 $('#viewContent').append(el);
 if($('#lookEdit'))setupLook($('#lookEdit'),c.appearance||{});
};
let rankingKind44='level',rankingSeq44=0;
async function rankingView(){const seq=++rankingSeq44,host=$('#viewContent');const kinds={level:'冒険者Lv',power:'基礎戦闘力',depth:'攻略階層',speed:'第1階層攻略時間',boss:'ボス討伐数'};host.innerHTML=`<div class="card"><h3>冒険者ランキング</h3><select id="ranking44kind">${Object.entries(kinds).map(([k,v])=>`<option value="${k}" ${k===rankingKind44?'selected':''}>${v}</option>`).join('')}</select><div id="ranking44rows">読み込み中...</div></div>`;$('#ranking44kind').onchange=e=>{rankingKind44=e.target.value;rankingView();};const target=$('#ranking44rows');try{const d=await api('/api/ranking?kind='+encodeURIComponent(rankingKind44));if(seq!==rankingSeq44||!target.isConnected)return;const fmt=v=>d.kind==='speed'?`${(v/1000).toFixed(1)}秒`:Number(v).toLocaleString('ja-JP');target.innerHTML=`<p>自分の順位：${d.personal?d.personal.rank+'位 / '+fmt(d.personal.value):'記録なし'}</p><div class="ranking-row head"><span>順位</span><span>冒険者</span><span>職業</span><span>${kinds[d.kind]}</span></div>${d.ranking.map(x=>`<div class="ranking-row"><b>${x.rank}</b><span>${x.self?'自分 · ':''}${esc(x.name)}</span><span>${esc(x.job)}</span><b>${fmt(x.value)}</b></div>`).join('')||'<p>記録なし</p>'}<small>攻略時間は第1階層のみ、離席時間を含む。ボス討伐数は新規記録のみ。</small>`;}catch(e){if(target.isConnected)target.textContent=e.message;}}

function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
let battlePending=false;
function lockBattleU03(locked){document.querySelectorAll("[data-action]").forEach(b=>{b.disabled=locked||b.dataset.unavailable==="1"||!!state.battle?.victory||!!state.battle?.defeat;});const el=document.querySelector(".battle-u03-status");if(el)el.textContent=locked?"行動結果を確認中…":"行動を選択してください";}
async function sendTurn(path,command){
 const start=path==='/api/battle/start';
 try{command=await timedRequest('/api/battle/ticket','POST',{start,command},15000)}
 catch(error){
  if([404,405,426].includes(error.status))throw Object.assign(Error('戦闘APIの版が一致しません。再読み込み後も続く場合は運営にお知らせください。'),{status:426});
  throw error;
 }
 if(!command?.mac)throw Object.assign(Error('画面を更新してください。'),{status:426});
 try{return await timedRequest(path,'POST',command,15000)}
 catch(error){
  if(error.status&&error.status<500)throw error;
  // A lost response must never result in a fresh operation ID.
  return timedRequest(path,'POST',command,15000);
 }
}
async function playTurn(action,mode,generatedId,begin){
 if(battlePending)throw Error('戦闘の結果を確認しています。');
 if(state.battleUncertain)throw Error('戦闘の状態を確認するため、再読み込みしてください。');
 battlePending=true;lockBattleU03(true);
 const user=state.user;
 try{
  const c=state.character;
  let op=state.operation||{revision:0};
  if(begin&&op.active&&c.battle){state.battleMode=c.battle.mode;state.floor=c.battle.floor;state.generatedId=c.battle.generatedId;return {character:c,enemy:c.battle.enemy,log:['進行中の戦闘を再開しました。']};}
  if(begin||!op.active){
   const floor=mode==='dungeon'?c.floor:mode==='raid'?Math.max(5,c.world.region):c.world.region;
   const target={mode,floor};
   if(mode==='dungeon')target.room=c.maze44?.current??0;
   if(mode==='generated')Object.assign(target,{generatedId,depth:c.world.generatedDepth?.[generatedId]??0});
   const started=await sendTurn('/api/battle/start',{revision:op.revision,target});
   if(state.user!==user)throw Error();
   op=state.operation=started.operation;
   if(begin){state.battleMode=mode;state.floor=op.active.target.floor;state.generatedId=generatedId;return started;}
  }
  const result=await sendTurn('/api/battle',{revision:op.revision,...op.active,action});
  if(state.user!==user)throw Error();
  state.operation=result.operation;
  state.battleMode=mode;
  state.floor=op.active.target.floor;
  state.generatedId=generatedId;
  
  return result;
 }catch(error){
  if(state.user===user&&(!error.status||error.status>=500||[409,426].includes(error.status))){
   state.battleUncertain=true;
   if(error.status===426)throw error;
   if(error.status===409){
    try{
     const latest=await timedRequest('/api/state','GET',undefined,8000);
     if(state.user===user){applySnapshotH(latest);}
    }catch{}
   }
   throw Error('戦闘の状態を確認するため、再読み込みしてください。');
  }
  throw error;
 }finally{battlePending=false;lockBattleU03(false)}
}
async function refresh(){applySnapshotH(await api("/api/state"))}
function applySnapshotH(d){
 state.operation=d.operation;
 state.battleUncertain=false;
 const current=d.character?.battle;
 state.battle=current?{enemy:current.enemy}:null;
 state.logs=[];
 if(current){state.logs=['進行中の戦闘を再開しました。'];state.battleMode=current.mode;state.floor=current.floor;state.generatedId=current.generatedId;}
 state.character=d.character;state.user={username:d.username,appearancePrivilege:d.appearancePrivilege===true};if(!state.character){beginCreation();show('createScreen');$('#headerUser').textContent=d.username+' としてログイン中';}else{show('gameScreen');render();}}
$$('[data-auth]').forEach(b=>b.addEventListener('click',()=>authMode(b.dataset.auth)));
$('#authForm').addEventListener('submit',async e=>{e.preventDefault();const b=$('#authSubmit');b.disabled=true;$('#authMessage').textContent='通信中...';try{const path=state.auth==='login'?'/api/login':'/api/register';const d=await api(path,'POST',{username:$('#username').value,password:$('#password').value});state.user=d.user;await refresh();toast('ログインしました。');}catch(err){$('#authMessage').textContent=err.message;}finally{b.disabled=false;}});
// Support browsers with AbortController but no AbortSignal.timeout.
async function timedRequest(path,method,data,ms){
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),ms);
 try{return await api(path,method,data,controller.signal);}
 finally{clearTimeout(timer);}
}
async function saveCreation(input){
 try{
   const result=await timedRequest('/api/character','POST',input,20000);
   if(result?.character)return result;
 }catch(err){
   if(err.status && err.status<500 && err.status!==409)throw err;
 }
 // The write may have succeeded even if the response was lost.
 const saved=await timedRequest('/api/state','GET',undefined,8000).catch(()=>null);
 if(!saved?.character || saved.username!==state.user?.username){
   throw new Error('作成を確認できませんでした。入力は保持されています。通信状況を確認して再試行してください。');
 }
 return {character:saved.character,recovered:true};
}
let creating43=false;
$('#characterForm').addEventListener('submit',async e=>{
 e.preventDefault();
 if(creating43)return;
 const form=e.currentTarget;
 const input={name:$('#charName').value,race:$('#race').value,job:$('#job').value,appearance:readLook(createLook)};
 const controls=[...form.elements].filter(x=>!x.disabled);
 const button=form.querySelector('[type=submit]');
 const label=button.textContent;
 creating43=true;
 form.setAttribute('aria-busy','true');
 controls.forEach(x=>x.disabled=true);
 button.textContent='作成中…';
 let result;
 try{
   result=await saveCreation(input);
 }catch(err){
   toast(err.message);
   return;
 }finally{
   controls.forEach(x=>x.disabled=false);
   button.textContent=label;
   form.removeAttribute('aria-busy');
   creating43=false;
 }
 raceDrafts.clear();
 state.character=result.character;
 state.view=result.recovered?'home':'tutorial';
 show('gameScreen');
 if(!result.recovered)startTutorial42();
 render();
 toast(result.recovered?'保存済みのキャラクターを読み込みました。':'キャラクターが誕生しました！');
});
$$('[data-view]').forEach(b=>b.addEventListener('click',()=>{navigate(b.dataset.view);}));
$('#viewContent').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;try{if(b.hasAttribute('data-enter-maze')){navigate('dungeon');return}if(b.dataset.roomChoice){if(b.disabled)return;b.disabled=true;const d=await api('/api/quests','POST',{id:b.dataset.id,kind:'explore',choice:b.dataset.roomChoice,depth:Number(b.dataset.depth)});state.character=d.character;render();toast('探索完了');}else if(b.dataset.questClaim){if(b.disabled)return;b.disabled=true;const d=await api('/api/quests','POST',{id:b.dataset.id,kind:b.dataset.questClaim});state.character=d.character;render();toast('報酬獲得');}else if(b.dataset.equip){const d=await api("/api/equipment","POST",{action:b.dataset.equip,id:b.dataset.id});state.character=d.character;if(b.dataset.equip==='equip')tutorialAdvance42('equip');render();}else if(b.dataset.world){const d=await api('/api/world','POST',{action:b.dataset.world});state.character=d.character;render();toast('更新しました');}else if(b.dataset.saveLook){const d=await api('/api/appearance','POST',changedLook44($('#lookEdit')));state.character=d.character;render();toast('外見を保存しました。');}else if(b.dataset.form!==undefined){const d=await api('/api/form','POST',{form:Number(b.dataset.form)});state.character=d.character;render();if(Number(b.dataset.form)>0)effect436('awaken',document.querySelector('#viewContent .character-gallery')||document.querySelector('#viewContent'));}else if(b.dataset.go){navigate(b.dataset.go);}else if(b.dataset.startBattle){const d=await playTurn('attack',b.dataset.mode||'field',b.dataset.generatedId,true);state.character=d.character;state.battle=d;state.logs=d.log;tutorialAdvance42("battle");if(d.victory){tutorialAdvance42("win");sound43("victory");}render();Stage04Motion.play(document.querySelector('.battle-player .sd-wrap'),'idle');}else if(b.dataset.action){const d=await playTurn(b.dataset.action,state.battleMode,state.generatedId,false);state.character=d.character;state.battle=d;state.logs.push(...d.log);if(d.victory){tutorialAdvance42("win");sound43("victory");}render();document.querySelector(".battle-player loe-figure")?.play?.(b.dataset.action);const played=Stage04Motion.play(document.querySelector('.battle-player .sd-wrap'),b.dataset.action);if(!matchMedia('(prefers-reduced-motion: reduce)').matches)effect436(b.dataset.action,$('.battle-stage'));const stage=$('.battle-player');if(stage&&!matchMedia('(prefers-reduced-motion: reduce)').matches){if(!played&&!stage.querySelector('loe-figure'))stage.classList.add('motion-'+b.dataset.action);const enemy=$('.enemy38');if(enemy&&['attack','skill','magic'].includes(b.dataset.action)){enemy.classList.add('hit38');setTimeout(()=>enemy.classList.remove('hit38'),500);}setTimeout(()=>stage.classList.remove('motion-'+b.dataset.action),650);}}else if(b.dataset.finishBattle){state.battle=null;state.logs=[];if(state.battleMode==='dungeon')state.view='dungeon';render();toast('探索を続けよう。');}else if(b.dataset.advance){const next=await api('/api/dungeon/advance','POST',{floor:Number(b.dataset.advance)});state.character.floor=next.floor;state.floor=next.floor;state.battle=null;render();toast(`${next.floor}階層に進みました。`);}else if(b.dataset.upgrade){const d=await api('/api/upgrade','POST',{stat:b.dataset.upgrade});state.character=d.character;render();toast('能力値を強化しました。');}}catch(err){b.disabled=false;toast(err.message);}});
let logoutPending42=false;
async function logout42(){if(logoutPending42||!confirm('ログアウトしますか？'))return;logoutPending42=true;try{await api('/api/logout','POST');musicOn=false;clearTimeout(musicTimer);if(audio)audio.pause();$('#musicToggle').textContent='♫ BGM OFF';$('#musicToggle').setAttribute('aria-pressed','false');musicPanel.hidden=true;document.body.append(musicPanel);Object.assign(state,{user:null,character:null,battle:null,view:'home',logs:[],floor:1,generatedId:null});show('authScreen');$('#headerUser').textContent='';authMode('login');toast('ログアウトしました。');}catch(e){toast('ログアウトできませんでした。'+e.message);}finally{logoutPending42=false;}}
$('#logoutBtn').addEventListener('click',logout42);$('#menuLogout42').addEventListener('click',logout42);
(async()=>{authMode('login');try{const d=await api('/api/me');if(d.user){state.user=d.user;await refresh();}else show('authScreen');}catch{show('authScreen');}})();

function modelView(){const c=state.character;$('#viewContent').innerHTML=`<section class="card character-gallery"><p class="eyebrow">ADVENTURER PORTRAIT</p><div class="gallery-art">${characterPortrait(c)}</div><h3>${esc(c.name)}</h3><p>${esc(displayTitles(c).raceName)} / ${esc(displayTitles(c).jobName)} · Lv.${c.level}</p></section>`;}

function speciesArt34(m){return esc(m.id)+(m.artVersion===34?`-f${Number(m.family)}-e${Number(m.element)}-v34`:'');}
function page34(el,d,load,size){const nav=document.createElement('div');const offset=d.offset||0;for(const [label,next] of [['前へ',offset-size],['次へ',offset+size]]){const b=document.createElement('button');b.textContent=label;b.disabled=next<0||next>=d.total;b.onclick=()=>load(next);nav.append(b);}const t=document.createElement('span');t.textContent=` ${offset+1}〜${Math.min(offset+size,d.total)} / ${d.total} `;nav.append(t);el.prepend(nav);}
const homeGenesis=homeView;homeView=function(){homeGenesis();const el=document.createElement('section');el.className='card';el.innerHTML='<h3>世界共通の魔物図鑑</h3><p>読み込み中...</p>';$('#viewContent').append(el);const load=(offset=0)=>api('/api/genesis?offset='+offset).then(d=>{el.innerHTML='<h3>世界共通の魔物図鑑</h3><div class="genesis-grid">'+d.species.map(m=>`<article><img src="${monster421(m)}" style="${monsterStyle439(m)}" alt="" loading="lazy" decoding="async"><b>${esc(m.name)}</b><p>${esc(m.description)}</p><small>発見者：${esc(m.foundBy)}</small></article>`).join('')+'</div>';page34(el,d,load,40);}).catch(()=>{el.textContent='図鑑を取得できませんでした。';});load();};

function awakeningPanel(c){
 if(typeof Aspects==='undefined'||state.user?.appearancePrivilege===true)return '';
 const d=Aspects.describe(c),p=Aspects.progress(c);
 if(!d.spec)return '';
 const title=Aspects.names[d.active];
 const choices=Aspects.names.slice(0,d.unlocked+1).map((name,i)=>
   `<button data-awaken="select" data-step="${i}" aria-pressed="${i===d.active}" ${i===d.active||c.battle?'disabled':''}>${name}</button>`).join('');
 const next=p?`<p>次は${Aspects.names[p.stage]} · Lv.${p.level}以上</p>
   <b>${esc(p.title)}</b><p>${p.started?'受注後の勝利数　'+p.wins+' / '+p.stage:'受注してから戦闘に'+p.stage+'回勝利'}</p>
   <progress max="${p.stage}" value="${p.wins}" aria-label="試練の勝利数"></progress>
   <button class="primary" data-awaken="${p.started?'finish':'start'}" data-step="${p.stage}" ${p.ready?'':'disabled'}>${p.started?'覚醒する':'試練を受ける'}</button>
   ${p.started&&!p.ready&&!c.battle?'<button class="secondary" data-go="explore">探索へ</button>':''}`:'<p>全段階を解放しました。</p>';
 return `<section class="card aspect-panel"><div class="aspect-preview">${characterPortrait(c)}</div><div>
 <p class="eyebrow">覚醒 · A${d.active}</p><h3>${title}</h3>
 <p>種族　${esc(d.raceBranch||d.raceName)}（${d.raceActual}段階）<br>職業　${esc(d.jobBranch||d.jobName)}（${d.jobActual}段階）<br><small>外見段階：種族 ${d.race}/3・職業 ${d.job}/3</small></p>
 <div class="action-row">${choices}</div>${next}
 <p class="caption">${c.battle?'戦闘終了後に操作できます。':'解放済みの姿はいつでも選び直せます。'} 外見の切替で能力値は変わりません。</p>
 </div></section>`;
}
let pendingTrial=false;
$('#viewContent').addEventListener('click',async e=>{
 const b=e.target.closest('[data-awaken]');
 if(!b||b.disabled||pendingTrial)return;
 const panel=b.closest('.aspect-panel'),user=state.user;
 const input={action:b.dataset.awaken,stage:Number(b.dataset.step)};
 pendingTrial=true;
 panel.setAttribute('aria-busy','true');
 panel.querySelectorAll('button').forEach(x=>x.disabled=true);
 try{
   let result;
   try{
     result=await timedRequest('/api/awakening','POST',input,15000);
     if(!result?.character)throw new Error('保存結果を確認できません。');
   }catch(err){
     // Never replay a write after a timeout. Re-read the authoritative trial.
     const saved=await timedRequest('/api/state','GET',undefined,8000).catch(()=>null);
     if(state.user!==user)return;
     if(!saved?.character||saved.username!==user.username){
       throw new Error('保存結果を確認できません。接続後に再読み込みしてください。');
     }
     result=saved;
     toast(err.status===400?err.message:'サーバーから最新の覚醒状況を取得しました。');
   }
   if(state.user!==user)return;
   if(panel.isConnected){
     state.character=result.character;
     render();
     requestAnimationFrame(()=>document.querySelector('.aspect-preview loe-figure')?.play('awaken'));
   }else if(state.character){
     // Another view may have updated inventory, battle state or experience.
     state.character.awakening=result.character.awakening;
     if(state.view==='abilities')render();
     else $('.avatar').innerHTML=characterPortrait(state.character);
   }
 }catch(err){
   if(panel.isConnected)panel.outerHTML=awakeningPanel(state.character);
   toast(err.message);
 }finally{pendingTrial=false;}
});
document.addEventListener('error',e=>{
 const img=e.target;
 if(img.matches?.('.compare03 img')){img.closest('figure').textContent='素材を読み込めませんでした。';return;}
 if(img.matches?.('img.aspect-layer')){
   const host=img.closest('.aspect-body');
   img.remove();
   if(host)host.dataset.layerError='true';
   if(host?.closest('.aspect-preview,#lookEdit,.gallery-art'))toast('一部の装飾を読み込めませんでした。画面を開き直すと再試行します。');
   return;
 }
 if(img.matches?.('.form-art img.sd-sprite')&&!img.dataset.fallback){
   img.dataset.fallback='1';
   img.removeAttribute('srcset');
   img.src='/art/sd/0.webp?v=42d';
   toast('形態画像を読み込めないため通常の姿を表示しています。');
 }
},true);
function recipeInfo(d,r){
 const reasons=[],owned=d.owned||{},name=id=>esc(d.catalog.find(a=>a.id===id)?.name||id);
 if(owned[r.result])return '習得済み';
 if(state.character.battle)reasons.push('戦闘終了後に利用可能');
 if(!owned[r.gate]?.enabled&&!owned['a5-4']?.enabled)reasons.push(name(r.gate)+' または '+name('a5-4')+' を有効化');
 for(const id of r.requires)if(!(owned[id]?.mastery>=20))reasons.push(name(id)+' 熟練 '+(owned[id]?.mastery||0)+'/20');
 const need=r.cost-(state.character.world.materials||0);
 if(need>0)reasons.push('素材あと'+need);
 return reasons.join(' ／ ');
}
async function abilitiesView(){const el=$('#viewContent');el.innerHTML='<div class="card">読み込み中</div>';try{const d=await api('/api/abilities');if(state.view!=='abilities')return;el.innerHTML=awakeningPanel(state.character)+'<div class="card"><h3>才能・進化</h3><p>才能：'+esc(state.character.talent?.name||'未設定')+' · '+esc(state.character.talent?.rarity||'')+'</p>'+(d.options||[]).map(o=>`<p>${esc(o.name)}：${esc(o.ability)} 熟練 ${o.currentMastery??'—'}/${o.mastery}${o.level?' / Lv.'+o.currentLevel+'/'+o.level+' / '+o.currentWins+'/'+o.wins+'勝':''} <button data-evo="${esc(o.type)}" data-id="${esc(o.id)}" data-stage="${o.stage??''}" ${o.ready?'':'disabled'}>進化</button></p>`).join('')+'</div><div class="card"><h3>所持能力</h3><label>能力検索<input type="search" data-filter="ability" placeholder="能力名・希少度"></label><label>発動状態<select data-ability30><option value="all">すべて</option><option value="on">ONのみ</option><option value="off">OFFのみ</option></select></label>'+Object.values(d.owned).map(a=>`<p class="ability-filter-row" data-enabled30="${a.enabled?'on':'off'}">${abilityArt43(a)}${esc(a.name)} · ${esc(a.rarity)} · 熟練 ${a.mastery} <button data-evo="toggle" data-id="${esc(a.id)}">${a.enabled?'OFFにする':'ONにする'}</button></p>`).join('')+ '<h3>融合・創造</h3>'+ (d.recipes||[]).map(r=>`<p>${esc(d.catalog.find(a=>a.id===r.result).name)}：素材${r.cost} / 素材能力の熟練20 <button data-evo="fuse" data-id="${esc(r.id)}" ${recipeInfo(d,r)?"disabled":""}>融合</button> ${recipeInfo(d,r)}</p>`).join('')+(d.research||[]).map(r=>`<p>${esc(r.name)}：素材80 / ${esc(r.requires.join('・'))} 熟練30 <button data-evo="research" data-id="${esc(r.id)}" ${r.ready?'':'disabled'}>研究</button></p>`).join('')+(d.companion?`<p>${esc(d.companion.name)} Lv.${d.companion.level} 進化${d.companion.stage} <button data-evo="bond-evolve" ${d.companion.ready?'':'disabled'}>召喚獣進化（素材60）</button></p>`:'')+(d.generated||[]).map(r=>`<p>${esc(r.name)}：素材100 <button data-evo="generate" data-id="${esc(r.id)}" ${r.ready?'':'disabled'}>新能力創造</button></p>`).join('')+(d.fusion?.reserve?`<p>第二契約：${esc(d.fusion.reserve.name)} Lv.${d.fusion.reserve.level} <button data-evo="bond-fuse" ${d.fusion.ready?'':'disabled'}>召喚獣融合（素材120）</button></p>`:'')+'<button data-evo="forge">武装創造（素材50）</button>'+'<details><summary>能力図鑑</summary>'+d.catalog.map(a=>`<p>${abilityArt43(a)}${esc(a.name)} · ${esc(a.rarity)}</p>`).join('')+'</details></div>';}catch(e){toast(e.message);}}
async function historyView(){const el=$('#viewContent');try{const d=await api('/api/history');if(state.view==='history')el.innerHTML='<div class="card"><h3>世界の歴史</h3>'+d.history.slice().reverse().map(x=>`<p>${esc(x.type)} · ${esc(x.name)} · ${esc(x.by)}</p>`).join('')+'</div>';}catch(e){toast(e.message);}}
let evolutionPending=false;
$('#viewContent').addEventListener('click',async e=>{const b=e.target.closest('[data-evo]');if(!b||b.disabled||evolutionPending||state.character?.battle)return; evolutionPending=true;const user=state.user; b.disabled=true;try{const d=await api('/api/evolution','POST',{action:b.dataset.evo,id:b.dataset.id,stage:b.dataset.stage?Number(b.dataset.stage):undefined});if(state.user===user){state.character=d.character;render();}}catch(e){toast(e.message);}finally{evolutionPending=false;b.disabled=false;}});

const navGroups={adventure:['home','explore','dungeon'],combat:['combat'],person:['model','status','abilities'],items:['inventory'],menu:['online','ranking','history','news','summon42','daily','guide','tutorial','settings']};
function syncNavigation(){const group=Object.keys(navGroups).find(k=>navGroups[k].includes(state.view))||'adventure';$$('[data-group]').forEach(b=>{b.classList.toggle('active',b.dataset.group===group);b.setAttribute('aria-pressed',String(b.dataset.group===group));});$$('[data-section]').forEach(el=>el.hidden=el.dataset.section!==group);}
function navigate(view){if(!Object.values(navGroups).flat().includes(view))return;const changed=state.view!==view;state.view=view;if(changed)window.scrollTo(0,0);if(view==='explore')tutorialAdvance42('explore');if(view==='abilities')tutorialAdvance42('abilities');render();}
function combatView(){const c=state.character;$('#viewContent').innerHTML=state.battle?battlePanel():`<section class="card feature-banner"><div><h3>戦闘・レイド</h3><p>挑戦する戦闘を選択</p><div class="action-row"><button class="primary" data-start-battle="1" data-mode="field">魔物討伐</button><button class="secondary" data-start-battle="5" data-mode="raid">ソロレイド</button><button class="secondary" data-enter-maze>迷宮マップへ</button></div></div><div class="v32-hero">${characterPortrait(c)}</div></section>`;}
$$('[data-group]').forEach(b=>b.addEventListener('click',()=>navigate(navGroups[b.dataset.group][0])));
$('#collapseNav').addEventListener('click',()=>{const collapsed=$('#gameScreen').classList.toggle('nav-collapsed');$('#collapseNav').setAttribute('aria-expanded',String(!collapsed));$('#collapseNav').textContent=collapsed?'ステータスを開く':'ステータスを折りたたむ';});
$('#viewContent').addEventListener('input',e=>{const key=e.target.dataset.filter;if(!key)return;const q=e.target.value.trim().toLowerCase();$$(key==='equipment'?'.equip-item':'.ability-filter-row').forEach(el=>el.hidden=!el.textContent.toLowerCase().includes(q));});

const baseDungeon29=dungeonView;dungeonView=function(){if(state.character.battle&&!state.battle){const b=state.character.battle;state.battle={enemy:b.enemy};state.battleMode=b.mode;state.floor=b.floor;state.generatedId=b.generatedId;state.logs=[];}baseDungeon29();const el=document.createElement('section');el.className='card';$('#viewContent').append(el);el.textContent='生成された巣窟・依頼を読み込み中';const load=(offset=0)=>api('/api/quests?offset='+offset).then(d=>{el.innerHTML='<h3>世界の巣窟・調査依頼</h3>'+d.quests.map(q=>`<article class="card"><b>${esc(q.dungeon)} ${q.depth}/${q.rooms}</b><p>${esc(q.quest)}：討伐 ${q.kills}/3・素材 ${q.stock}/3</p>${q.depth<q.rooms-1&&!q.choice?`<p>探索経路を選択（任意）</p>${[["treasure","宝箱の道（HP消費）"],["safe","休息の道"],["rune","魔力の泉"]].map(([k,n])=>`<button data-room-choice="${k}" data-depth="${q.depth}" data-id="${esc(q.id)}">${n}</button>`).join(" ")}`:q.choice?"<p>探索済み</p>":""}<button data-start-battle="1" data-mode="generated" data-generated-id="${esc(q.id)}" ${q.depth>=q.rooms?'disabled':''}>巣窟に挑戦</button> <button data-quest-claim="hunt" data-id="${esc(q.id)}" ${q.done.hunt||q.kills<3?'disabled':''}>討伐報酬 ${q.done.hunt?'受取済み':Math.min(3,q.kills)+'/3'}</button> <button data-quest-claim="collect" data-id="${esc(q.id)}" ${q.done.collect||q.stock<3?'disabled':''}>素材報酬 ${q.done.collect?'受取済み':Math.min(3,q.stock)+'/3'}</button><small>${q.depth>=q.rooms?'攻略済み':q.depth===q.rooms-1?'次は守護者':'守護者まで残り '+(q.rooms-q.depth-1)+' 室'}</small></article>`).join('');page34(el,{...d,offset},load,50);}).catch(e=>el.textContent=e.message);load();};

// Part 30: local, account-scoped presentation preferences.
var ui30={sort:'original',query:'',only:false,ability:'all',abilityQuery:''};
function favorites30(){try{const a=JSON.parse(localStorage.getItem('loe-favorites:'+state.user.username)||'[]');return Array.isArray(a)?a:[];}catch{return [];}}
function sortInventory30(items,mode,favs=[]){const ranks=['common','uncommon','rare','epic','legendary','mythic','divine','origin'];const power=i=>Object.values(i.bonus||{}).reduce((n,v)=>n+Number(v||0),0);return [...items].sort((a,b)=>{if(mode==='rarity')return ranks.indexOf(String(b.rarity).toLowerCase())-ranks.indexOf(String(a.rarity).toLowerCase());if(mode==='power')return power(b)-power(a);if(mode==='name')return String(a.name).localeCompare(String(b.name),'ja');return 0;});}
function applyFilters30(){const fav=favorites30();$$('.equip-item[data-item-id]').forEach(el=>el.hidden=(ui30.only&&!fav.includes(el.dataset.itemId))||!el.textContent.toLowerCase().includes(ui30.query));$$('.ability-filter-row').forEach(el=>el.hidden=(ui30.ability!=='all'&&el.dataset.enabled30!==ui30.ability)||!el.textContent.toLowerCase().includes(ui30.abilityQuery));}
const inventoryBase30=inventoryView;inventoryView=function(){inventoryBase30();$('[data-sort30]').value=ui30.sort;$('[data-favonly30]').checked=ui30.only;$('[data-filter="equipment"]').value=ui30.query;applyFilters30();};
const abilityBase30=abilitiesView;abilitiesView=async function(){await abilityBase30();if(state.view!=='abilities')return;const sel=$('[data-ability30]'),q=$('[data-filter="ability"]');if(sel)sel.value=ui30.ability;if(q)q.value=ui30.abilityQuery;applyFilters30();};
$('#viewContent').addEventListener('input',e=>{if(e.target.dataset.filter==='equipment')ui30.query=e.target.value.trim().toLowerCase();else if(e.target.dataset.filter==='ability')ui30.abilityQuery=e.target.value.trim().toLowerCase();else return;applyFilters30();});
$('#viewContent').addEventListener('change',e=>{if(e.target.matches('[data-sort30]')){ui30.sort=e.target.value;inventoryView();}else if(e.target.matches('[data-favonly30]')){ui30.only=e.target.checked;applyFilters30();}else if(e.target.matches('[data-ability30]')){ui30.ability=e.target.value;applyFilters30();}});
$('#viewContent').addEventListener('click',e=>{const b=e.target.closest('[data-favorite30]');if(!b)return;const id=b.dataset.favorite30,f=favorites30(),next=f.includes(id)?f.filter(x=>x!==id):[...f,id];try{localStorage.setItem('loe-favorites:'+state.user.username,JSON.stringify(next));inventoryView();}catch{toast('お気に入りを保存できませんでした。');}});
function bossCountdown(button){
 if(!button)return;
 const end=Date.now()+Number(button.dataset.wait);
 function update(){
  if(!button.isConnected)return;
  const seconds=Math.ceil((end-Date.now())/1000);
  button.disabled=seconds>0;
  button.textContent=seconds>0?'再攻撃まで '+seconds+' 秒':'攻撃（60秒間隔）';
  if(seconds>0)setTimeout(update,1000);
 }
 update();
}
let onlineSeqU07=0,onlineRevisionU07=null,onlineBusyU07=false;
async function onlineView(){const seq=++onlineSeqU07;const el=$('#viewContent');el.textContent='読み込み中';try{const d=await api('/api/online');if(state.view!=='online'||seq!==onlineSeqU07)return;onlineRevisionU07=d.revision;el.innerHTML=`<section class="card"><h3>冒険者一覧</h3><button data-online-refresh-u07>最新情報に更新</button><p>登録済み冒険者（接続中とは限りません）</p>${d.players.map(p=>`<p>${esc(p.name)} Lv.${p.level}</p>`).join('')}</section><section class="card"><h3>団体</h3><input id="groupName60" maxlength="20" placeholder="団体名"><select id="groupKind60"><option value="party">パーティー</option><option value="guild">ギルド</option><option value="kingdom">国家</option></select><button data-online60="create">作成</button>${d.groups.map(g=>`<p>${esc(g.name)} (${esc(({party:'パーティー',guild:'ギルド',kingdom:'国家'})[g.kind]||g.kind)}) Lv.${g.level} / ${g.members.length}/${g.kind==="party"?4:30}人 ${g.leader===d.id?"リーダー":g.members.includes(d.id)?"所属中":""} <button ${!g.members.includes(d.id)&&(g.members.length>=(g.kind==="party"?4:30)||d.groups.some(t=>t.kind===g.kind&&t.members.includes(d.id)))?"disabled":""} data-online60="${g.members.includes(d.id)?'leave':'join'}" data-id="${esc(g.id)}">${g.members.includes(d.id)?'脱退':'参加'}</button>${g.members.includes(d.id)&&g.kind!=='party'?`<button data-online60="donate" data-id="${esc(g.id)}">100G寄付</button>`:''}</p>`).join('')}</section><section class="card"><h3>共有ボス 第${d.boss.round}戦</h3><img class="shared-boss42" src="/art/monsters43/raid.webp" alt="共有ボス"><p>HP ${d.boss.hp}/${d.boss.maxHp}</p><button data-online60="boss" data-wait="${d.boss.retryMs||0}">攻撃（60秒間隔）</button></section><section class="card"><h3>取引所</h3><select id="offerItem60">${(state.character.equipment?.items||[]).filter(i=>!i.locked&&!Object.values(state.character.equipment.worn||{}).includes(i.id)).map(i=>`<option value="${esc(i.id)}">${esc(i.name)}</option>`).join('')}</select><input id="offerPrice60" type="number" min="1" max="1000000" value="100"><button data-online60="offer">出品</button>${d.offers.map(o=>`<p>${esc(o.item.name)} ${o.price}G <button data-online60="${o.seller===d.id?'cancel':'buy'}" data-id="${esc(o.id)}">${o.seller===d.id?'取消':'購入'}</button></p>`).join('')}</section>`;bossCountdown(el.querySelector('[data-online60=boss]'));localPanel44('online')}catch(e){if(state.view==='online'&&seq===onlineSeqU07)el.textContent=e.message;}}
$('#viewContent').addEventListener('click',async e=>{if(e.target.closest('[data-online-refresh-u07]')){if(!onlineBusyU07)onlineView();return;}const b=e.target.closest('[data-online60]');if(!b||b.disabled||onlineBusyU07)return;onlineBusyU07=true;b.disabled=true;try{const d=await api('/api/online','POST',{revision:onlineRevisionU07,action:b.dataset.online60,id:b.dataset.id,name:$('#groupName60')?.value,kind:$('#groupKind60')?.value,item:$('#offerItem60')?.value,price:$('#offerPrice60')?.value});state.character=d.character;if(state.view==='online')render();}catch(e){toast(e.message);if(state.view==='online'&&e.status===409)onlineView();else b.disabled=false;}finally{onlineBusyU07=false;}});

function tutorialKey42(){return 'loe-tutorial42:'+state.user?.username;}
function tutorialRead42(){try{return JSON.parse(localStorage.getItem(tutorialKey42())||'null');}catch{return null;}}
function tutorialSave42(t){try{localStorage.setItem(tutorialKey42(),JSON.stringify(t));}catch{toast('チュートリアル進捗を保存できません。');}}
const tutorialSteps42=[['explore','探索画面を開く','explore'],['battle','魔物を探して戦闘を始める','explore'],['win','魔物を討伐する','explore'],['equip','所持品で装備を選び、装備する','inventory'],['abilities','特殊能力・進化画面を開く','abilities']];
function startTutorial42(){tutorialSave42({step:0,active:true});}
function tutorialAdvance42(event){const t=tutorialRead42();if(!t?.active||tutorialSteps42[t.step]?.[0]!==event)return;t.step++;if(t.step>=tutorialSteps42.length)t.active=false;tutorialSave42(t);}
function tutorialBanner42(){const t=tutorialRead42();if(!t?.active||state.view==='tutorial')return;const step=tutorialSteps42[t.step];if(!step)return;$('#viewContent').insertAdjacentHTML('afterbegin',`<section class="card"><b>チュートリアル ${t.step+1}/5</b><p>${step[1]}</p><button data-go="tutorial">進捗を見る</button></section>`);}
function tutorial42(){const t=tutorialRead42();const step=t?.active?tutorialSteps42[t.step]:null;$('#viewContent').innerHTML=`<section class="card"><h3>冒険者の第一歩</h3>${step?`<p>${t.step+1}/5：${step[1]}</p><button data-go="${step[2]}">操作画面へ</button><button id="skipTutorial42">スキップ</button>`:`<p>${t?.step===5?'全課題完了！':'いつでも練習を開始できます。'}</p><button id="startTutorial42">${t?'再受講':'開始'}</button>`}<p>通常の冒険を使った練習です。戦闘や装備変更は実際のデータに反映されます。</p></section>`;const start=$('#startTutorial42'),skip=$('#skipTutorial42');if(start)start.onclick=()=>{startTutorial42();render();};if(skip)skip.onclick=()=>{tutorialSave42({...t,active:false});render();};}
function guide42(){$('#viewContent').innerHTML='<section class="card"><h3>冒険の基本</h3><p>冒険から探索・迷宮を選びます。戦闘ではHP・MPを確認し、防御や回復薬を活用してください。</p><h3>装備と素材</h3><p>所持品で装備・解除・売却ができます。素材は強化や創造に使用します。</p><h3>能力と進化</h3><p>人物から特殊能力の発動状態、熟練度、進化条件を確認できます。</p><h3>オンライン</h3><p>オンライン広場で団体への参加、共有ボス、取引所を利用できます。</p><button data-go="tutorial">実践チュートリアルへ</button></section>';}

async function daily42(){const user=state.user;const el=$('#viewContent');el.innerHTML='<section class="card">報酬を読み込み中…</section>';try{const d=await api('/api/daily');if(state.view!=='daily'||state.user!==user)return;el.innerHTML=`<section class="card"><h3>冒険者の7日間報酬</h3><p>受取済み ${d.count}/7 ・ 日本時間 ${esc(d.today)}</p><p>連続ログイン不要。未受取の日があっても進捗は維持されます。</p><div class="daily-grid42">${d.rewards.map((r,i)=>`<div class="equip-slot"><small>${i+1}日目</small><b>${esc(r)}</b><span>${i<d.count?'受取済み':i===d.count&&d.available?'受取可能':'未受取'}</span></div>`).join('')}</div><button id="dailyClaim42" class="primary" ${d.available?'':'disabled'}>${d.count===7?'全報酬受取済み':d.available?'報酬を受け取る':'本日受取済み'}</button><p>召喚券・進化素材・交換券は今後の機能追加まで保管されます。</p><p>保管中：幻獣 ${d.wallet.phantom||0} / 神装 ${d.wallet.divine||0} / 幻装 ${d.wallet.cosmetic||0} / 進化素材 ${d.wallet.evolution||0} / 選択交換券 ${d.wallet.choice||0}</p></section>`;$('#dailyClaim42').onclick=async()=>{const b=$('#dailyClaim42');b.disabled=true;try{const r=await api('/api/daily','POST',{});if(state.user!==user)return;state.character=r.character;toast(r.reward+' を受け取りました');render();}catch(e){toast(e.message);if(state.view==='daily'&&state.user===user)daily42();}};}catch(e){if(state.view==='daily'&&state.user===user)el.textContent=e.message;}}

async function summonView42(){const user=state.user,el=$('#viewContent');el.textContent='召喚の祭壇を読み込み中…';try{const d=await api('/api/summon42');if(state.view!=='summon42'||state.user!==user)return;el.innerHTML='<section class="card summon43"><div class="summon43-hero"><img src="/art/phantom43/cosmic.webp" alt=""><div><small>CELESTIAL SANCTUARY</small><h3>召喚の祭壇</h3><p>幻獣・神装・幻装</p></div></div><p>幻獣・神装・幻装を選んで受け取れます。進化素材：'+d.materials+'</p><h3>初回無料特典</h3>'+d.starter.map(x=>`<p>${esc(x.name)} <button data-bonus42="${x.id}" data-action42="starter" ${x.claimed?'disabled':''}>${x.claimed?'受取済み':'無料選択券10枚を受け取る'}</button></p>`).join('')+'<h3>交換所</h3><p>選択交換券：'+d.exchange+'</p>'+d.starter.map(x=>`<button data-bonus42="${x.id}" data-action42="exchange" ${d.exchange?'':'disabled'}>${esc(x.name)}券に交換</button>`).join('')+'<h3>冒険素材交換</h3><p>所持素材：'+d.materialExchange.balance+'</p>'+Object.entries(d.materialExchange.costs).map(([id,cost])=>`<button data-bonus42="${id}" data-action42="materialExchange" ${d.materialExchange.balance<cost?'disabled':''}>${esc(id==='evolution'?'進化素材':d.starter.find(x=>x.id===id).name+'券')} ×1（素材${cost}）</button>`).join('')+'<h3>召喚図鑑・報酬選択</h3><div class="summon43-tabs" role="group" aria-label="召喚の種類">'+d.categories.map((x,i)=>`<button data-summon-tab="${esc(x.id)}" aria-pressed="${i===0}">${esc(x.name)} · ${x.tickets}枚</button>`).join('')+'</div><div class="daily-grid42 summon43-catalog">' +d.categories.map(x=>`<div class="equip-slot summon43-category" data-summon-category="${esc(x.id)}">${x.id==="divine"?`<small>発見済み ${x.choices.filter(i=>i.owned).length} / ${x.choices.length}</small>`:""}<b>${esc(x.name)}</b><span>所持券：${x.tickets}</span><div class="summon43-choices">${x.ready?x.choices.map(p=>`<article class="summon43-choice">${x.id==='divine'?itemIcon(p.id,'Legendary'):summonArt42(x.id,p.id)}${esc(p.name)} ${p.owned?'（取得記録あり）':''} <button data-contract42="${p.id}" data-type42="${x.id}" ${(p.owned&&!p.repeatable)||!x.tickets||(d.battleLocked)?'disabled':''}>${p.owned&&!p.repeatable?'取得済み':x.id==='phantom'?'契約する':'受け取る'}</button></article>`).join(''):'<button disabled>準備中</button>'}</div></div>`).join('')+'</div><h3>幻獣融合</h3>'+d.fusions.map(f=>`<p>${summonArt42("phantom",f.id)}${esc(f.name)}：${f.parents.map(id=>esc(d.categories[0].choices.find(x=>x.id===id).evolved)+(d.phantoms.owned[id]?.stage>=1?'（達成）':'（未達）')).join(' ＋ ')} <button data-bonus42="${f.id}" data-action42="fuse" ${f.owned||!f.ready||d.battleLocked?'disabled':''}>${f.owned?'契約済み':'融合（素材20）'}</button></p>`).join('')+'<p>融合元の幻獣は失われません。進化素材の所持数 '+d.materials+'</p><h3>契約幻獣</h3>'+(d.battleLocked?'<p>戦闘終了後に幻獣を変更できます。</p>':'')+Object.values(d.phantoms.owned).map(p=>`<div class="equip-slot">${summonArt42("phantom",p.id,p.stage)}<b>${esc(p.name)} Lv${p.level}</b><span>経験 ${p.xp}/5</span>${p.stage?"":`<small>同行時の進化条件まで あと${Math.max(0,(5-p.level)*5-p.xp)}勝 ／ 不足素材 ${Math.max(0,10-d.materials)}</small>`}<button data-equip42="${p.id}" ${d.phantoms.active===p.id||d.battleLocked?'disabled':''}>${d.phantoms.active===p.id?'同行中':'同行させる'}</button><button data-evolve42="${p.id}" ${p.stage||p.level<5||d.materials<10||d.battleLocked?'disabled':''}>${p.stage?'進化済み':'進化（Lv5・素材10）'}</button></div>`).join('')+'<h3>幻装の着脱</h3>'+d.categories.find(x=>x.id==='cosmetic').choices.filter(p=>p.owned).map(p=>`<div class="equip-slot">${summonArt42("cosmetic",p.id)}${esc(p.name)} <button data-cosmetic42="${p.id}" data-action42="${d.cosmetics.worn[p.slot]===p.id?'cosmeticRemove':'cosmeticEquip'}">${d.cosmetics.worn[p.slot]===p.id?'外す':'着用'}</button></div>`).join('')+'</section>';setupSummon43(el);for(const b of el.querySelectorAll('[data-contract42],[data-equip42],[data-evolve42],[data-cosmetic42],[data-bonus42]'))b.onclick=async()=>{if(summon43Busy)return;const choice=b.dataset.contract42?d.categories.find(x=>x.id===b.dataset.type42)?.choices.find(p=>p.id===b.dataset.contract42):null;if(choice&&!confirm(`${choice.name} を選択券1枚で受け取りますか？`))return;summon43Busy=true;b.disabled=true;try{const r=await api('/api/summon42','POST',b.dataset.bonus42?{action:b.dataset.action42,id:b.dataset.bonus42}:b.dataset.cosmetic42?{action:b.dataset.action42,id:b.dataset.cosmetic42}:b.dataset.contract42?{type:b.dataset.type42,id:b.dataset.contract42}:{action:b.dataset.equip42?'equip':'evolve',id:b.dataset.equip42||b.dataset.evolve42});if(state.user!==user)return;state.character=r.character;render();if(choice&&state.view==='summon42')showSummon43(choice,b.dataset.type42);}catch(e){toast(e.message);if(state.user===user&&state.view==='summon42')summonView42();}finally{summon43Busy=false;}};}catch(e){if(state.view==='summon42'&&state.user===user)el.textContent=e.message;}}

function cosmeticVisual42(c,embedded=false){return Object.values(c.cosmetics42?.worn||{}).filter(id=>!(embedded&&id==="wings")&&["robe","wings","halo","aura","blade"].includes(id)).map(id=>`<img class="cosmetic42 cosmetic42-${id}" src="/art/phantom43/${id}.webp" alt="">`).join("");}

function summonArt42(type,id,stage=0){const allowed={phantom:["wolf","spirit","griffin","fox","turtle","owl","deer","dragon","hare","moonstorm","sunwing","skyspirit"],cosmetic:["robe","wings","halo","aura","blade"]};if(!allowed[type]?.includes(id))return "";return `<img class="summon-art42" src="/art/phantom43/${id}${type==='phantom'?(stage?'-1':'-0'):''}.webp" alt="" loading="lazy">`;}
function abilityArt43(a){const n=String(a.name||'');const k=/炎|火/.test(n)?'fire':/氷/.test(n)?'ice':/雷/.test(n)?'lightning':/風/.test(n)?'wind':/治癒|再生|生命/.test(n)?'heal':/耐性|障壁|守護|硬化/.test(n)?'shield':'cosmic';return `<img class="ability-art43" src="/art/phantom43/${k}.webp" alt="" loading="lazy">`;}

let summon43Busy=false;
let summon43Tab='phantom';
function setupSummon43(el){const tabs=[...el.querySelectorAll('[data-summon-tab]')];if(!tabs.some(b=>b.dataset.summonTab===summon43Tab))summon43Tab=tabs[0]?.dataset.summonTab;function select(id){summon43Tab=id;for(const b of tabs)b.setAttribute('aria-pressed',String(b.dataset.summonTab===id));for(const c of el.querySelectorAll('[data-summon-category]'))c.hidden=c.dataset.summonCategory!==id;}for(const b of tabs)b.onclick=()=>select(b.dataset.summonTab);select(summon43Tab);}
function showSummon43(choice,type){sound43('summon-se');document.querySelector('.summon43-reveal')?.remove();const dlg=document.createElement('dialog');dlg.className='summon43-reveal';dlg.setAttribute('aria-label','召喚結果');const art=type==='divine'?itemIcon(choice.id,'Legendary'):summonArt42(type,choice.id);dlg.innerHTML=`<div class="summon43-stage"><img class="summon43-magic" src="/art/phantom43/cosmic.webp" alt=""><div class="summon43-result">${art}<h2>${esc(choice.name)}</h2><p>受け取り完了</p></div></div><div class="summon43-controls"><button class="primary" data-skip>演出をスキップ</button><button class="primary" data-close>閉じる</button></div>`;document.body.append(dlg);let timer;function finish(){clearTimeout(timer);dlg.classList.add('revealed');dlg.querySelector('[data-skip]').hidden=true;dlg.querySelector('[data-close]').focus();}dlg.querySelector('[data-skip]').onclick=finish;dlg.querySelector('[data-close]').onclick=()=>dlg.close();dlg.addEventListener('close',()=>{clearTimeout(timer);dlg.remove()},{once:true});dlg.showModal();if(matchMedia('(prefers-reduced-motion: reduce)').matches)finish();else timer=setTimeout(finish,1800);}

// Read-only gear comparison: no currency, inventory or save changes.
$('#viewContent').addEventListener('click',e=>{const b=e.target.closest('[data-gear-preview]');if(!b)return;const c=state.character,i=c.equipment.items.find(x=>x.id===b.dataset.gearPreview);if(!i)return;const dlg=document.createElement('dialog');dlg.setAttribute('aria-label','装備加工候補');dlg.innerHTML=`<h3>${esc(i.name)}：加工候補</h3><p>試算後に費用を確認して加工できます。融合では相手装備を消費します。旧装備は発行記録がない場合加工できません。</p><label>加工方法<select data-kind><option value="upgrade">強化</option><option value="evolve">進化</option><option value="fuse">融合</option></select></label><label>融合相手<select data-material><option value="">選択してください</option>${c.equipment.items.filter(m=>m.id!==i.id&&m.slot===i.slot&&m.rarity===i.rarity&&!m.locked&&c.equipment.worn[m.slot]!==m.id).map(m=>`<option value="${esc(m.id)}">${esc(m.name)}</option>`).join('')}</select></label><button data-calc>試算</button><p data-result role="status"></p><button data-close>閉じる</button>`;document.body.append(dlg);dlg.querySelector('[data-close]').onclick=()=>dlg.close();dlg.addEventListener('close',()=>dlg.remove(),{once:true});dlg.querySelector('[data-calc]').onclick=async()=>{const out=dlg.querySelector('[data-result]'),btn=dlg.querySelector('[data-calc]');btn.disabled=true;try{const request={id:i.id,kind:dlg.querySelector('[data-kind]').value,materialId:dlg.querySelector('[data-material]').value};const r=await api('/api/equipment/workshop','POST',request);out.textContent=r.rarity+' +'+r.step+' ／ '+Object.entries(r.bonus).map(([k,v])=>(statLabels[k]||k)+' '+(i.bonus[k]||0)+' → '+v).join(' ／ ')+' ／ '+r.cost+'G';if(confirm(out.textContent+'。加工を確定しますか？')){const result=await api('/api/equipment/workshop','POST',{...request,confirm:true,signature:r.signature});state.character=result.character;dlg.close();render();toast('加工完了');}}catch(err){out.textContent=err.message;}finally{btn.disabled=false;}};dlg.showModal();});
