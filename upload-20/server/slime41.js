function normalizeSlime41(a={}){const pick=(v,opts,d)=>opts.includes(v)?v:d;return {shape:pick(a.shape,['丸型','しずく型','不定形'],'丸型'),bodyColor:pick(a.bodyColor,['蒼','紅','緑','紫','金'],'蒼'),core:pick(a.core,['蒼','紅','白'],['蒼','紅','白'].includes(a.eye)?a.eye:'白')};}

function apply(c,input){if(c?.race==='スライム')c.appearance={...c.appearance,...normalizeSlime41(input)};return c;}
module.exports={normalizeSlime41,apply};
