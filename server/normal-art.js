'use strict';
const crypto=require('node:crypto');
const rows=require('./normal-art-manifest.json');
const allowed=new Map(Object.entries({...rows,...require('./normal-pixel-manifest.json'),...require('./normal-static-manifest.json')}));
const protectedFolder=/^(angel|beast|darkelf|demon|dragonkin|dwarf|elf|fallen|fox|highelf|human|oni|slime|spirit|vampire)44$/;
function permits(folder,relative,review){return folder!=='aspects'&&(folder!=='normal-static'||allowed.has(relative))&&(!protectedFolder.test(folder)||review||allowed.has(relative));}
function verified(relative,bytes){return !allowed.has(relative)||crypto.createHash('sha256').update(bytes).digest('hex')===allowed.get(relative);}
module.exports={permits,verified};
