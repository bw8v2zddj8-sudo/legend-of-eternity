'use strict';
function drawFrame(ctx,image,frame){
 const [w,h]=frame.canvas,[x,y]=frame.offset,[iw,ih]=frame.size;
 if(ctx.canvas.width!==w||ctx.canvas.height!==h||image.width!==iw||image.height!==ih)throw Error('dimension mismatch');
 if(x<0||y<0||x+iw>w||y+ih>h)throw Error('offset outside canvas');
 ctx.clearRect(0,0,w,h);ctx.drawImage(image,x,y);
 return Object.fromEntries(Object.entries(frame.slots).map(([k,v])=>[k,v.point.slice()]));
}
module.exports={drawFrame};
