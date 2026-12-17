'use strict';
const rows=require('./index.json');
// Offline candidate lookup only. Never returns an approved production figure.
function candidates({kind,race,job,stage,title}={}) {
 return rows.filter(r=> (!kind||r.kind===kind)&&(!race||r.race===race)&&(!job||r.job===job||r.possibleBranches.some(b=>b.key[1]===job)|| (r.proposedKey&&JSON.parse(r.proposedKey)[1]===job))&& (stage==null||r.stage===stage)&&(!title||r.title===title||r.possibleBranches.some(b=>b.title===title))).map(r=>structuredClone(r));
}
module.exports={candidates};
