'use strict';
const {forCharacter}=require('./character.cjs'),{availability}=require('./availability.cjs');
function recoveredForCharacter(c,d){const result=forCharacter(c,d);return {key:result.key,candidates:result.candidates.map(r=>({...r,recovery:availability(r.sha256),approved:false})).filter(r=>r.recovery.available)};}
module.exports={recoveredForCharacter};
