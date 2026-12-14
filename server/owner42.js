'use strict';
// Bind privilege to a trusted, pre-existing database user ID, never a name alone.
function isOwner(u,env=process.env){
 const id=String(env.HOOK_OWNER_USER_ID??'').trim();
 const name=String(env.HOOK_OWNER_USERNAME??'').trim().toLowerCase();
 return !!u && /^[1-9][0-9]*$/.test(id) && String(u.id)===id && !!name && typeof u.username==='string' && u.username.trim().toLowerCase()===name;
}
module.exports={isOwner};
