const fs=require('node:fs/promises');
const crypto=require('node:crypto');
function validate(db){if(!db||!Array.isArray(db.users)||!Array.isArray(db.sessions)||!Number.isSafeInteger(db.nextId)||db.nextId<1)throw Error('Invalid save');const ids=new Set(),names=new Set();for(const u of db.users){if(!Number.isSafeInteger(u.id)||typeof u.username!=='string'||ids.has(u.id)||names.has(u.username.toLowerCase())||u.id>=db.nextId)throw Error('Invalid account identity');ids.add(u.id);names.add(u.username.toLowerCase());}if(db.sessions.some(s=>!ids.has(s.userId)))throw Error('Orphan session');return db;}
const digest=s=>crypto.createHash('sha256').update(s).digest('hex');
async function save(file,db){validate(db);const payload=JSON.stringify(db);const h=await fs.open(file,'wx',0o600);try{await h.writeFile(JSON.stringify({format:1,sha256:digest(payload),payload}));await h.sync();}finally{await h.close();}return load(file);}
async function load(file){const b=JSON.parse(await fs.readFile(file,'utf8'));if(b.format!==1||typeof b.payload!=='string'||digest(b.payload)!==b.sha256)throw Error('Backup checksum mismatch');return validate(JSON.parse(b.payload));}
function restoreEmpty(current,snapshot){validate(current);validate(snapshot);if(current.users.length||current.sessions.length||Object.keys(current).some(k=>!['users','sessions','nextId'].includes(k)))throw Error('Restore requires empty database');for(const k of Object.keys(current))delete current[k];Object.assign(current,structuredClone(snapshot));current.sessions=[];return current;}
module.exports={validate,save,load,restoreEmpty};
