'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const rows=require('./availability.json');
const byHash=new Map(rows.map(r=>[r.sha256,r]));
function availability(hash){const r=byHash.get(hash);if(!r?.available)return {available:false,approved:false};const file=path.join(__dirname,r.path);try{if(crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')!==hash)return {available:false,approved:false};}catch{return {available:false,approved:false};}return structuredClone(r);}
module.exports={availability};
