'use strict';
// Paint the ridge and stone terrace once per viewport, at half resolution.
let peakCache;
function mountainPlate(){
 const w=Math.ceil(W/2),h=Math.ceil(H*.56),floor=round(ground/2),sky=floor-13;
 const c=surface(w,h),g=c.getContext('2d');
 let seed=338;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function rect(x,y,dx,dy,col){g.fillStyle=col;g.fillRect(round(x),round(y),round(dx),round(dy))}
 function poly(col,...points){
  g.beginPath();for(let i=0;i<points.length;i+=2)g.lineTo(round(points[i]),round(points[i+1]));
  g.closePath();g.fillStyle=col;g.fill()
 }
 const sunset=g.createLinearGradient(0,0,0,sky);
 ['#222558','#614c94','#cd7094','#ffac78','#ffe5a1','#de8a81'].forEach((col,i)=>sunset.addColorStop(i/5,col));
 rect(0,0,w,h,sunset);
 const sx=w*.46,sy=sky*.49,r=Math.min(27,w*.071,sky*.165);
 for(let i=0;i<110;i++)rect(rand()*w,rand()*sy,1,1,'#ffe5bd77');
 for(let k=4;k>0;k--){
  const radius=r*(1+(k-1)*.31);
  for(let y=-Math.floor(radius);y<=radius;y++){
   const b=Math.sqrt(radius*radius-y*y);
   rect(sx-b,sy+y,b*2+1,1,k===1?'#fff6c2':'#ffc57926')
  }
 }
 for(let j=0;j<35;j++){
  const x=rand()*w,y=sky*(.22+rand()*.4),len=5+rand()*w*.16;
  rect(x,y,len,1,'#ffd5a68c');rect(x+len*.29,y-2,len*.62,2,'#ffcbb463')
 }
 // Broken silhouettes, alternating sunlit and shaded ridgelines.
 function peak(cx,top,rx,base,lit,shade,snow){
  const bottom=base-top;
  for(let i=-Math.ceil(rx);i<=rx;i++){
   const t=i/rx,x=round(cx+i),dist=Math.abs(t);
   const jag=(Math.sin(i*.44)+Math.cos(i*.93)+rand()*2-1)*Math.min(1,dist*8);
   const y=round(top+bottom*(dist*.88+.105*Math.sin(t*12)*dist)+jag);
   const sunny=(cx<sx?i>0:i<0);
   rect(x,y,1,base-y+1,sunny?lit:shade);
   const ridge=y+bottom*(.09+dist*.23)+Math.sin(i*.29)*3;
   if(dist<.88)rect(x,ridge,1,Math.max(0,base-ridge),sunny?shade:lit+'52');
   if(snow&&dist<.51){
    const snowline=top+bottom*(.29+.09*Math.cos(i*.4)+.04*Math.sin(i*.86))+rand()*3;
    if(y<snowline)rect(x,y,1,snowline-y,sunny?'#ffe3ae':'#ab94c2');
    if(sunny&&rand()<.63)rect(x,y,1,2,'#fff1bd')
   }
  }
 }
 for(let j=0;j<15;j++)peak(j*w/13,sky*(.55+rand()*.17),w*.15,sky,'#d88589','#b36d90',false);
 peak(w*.24,sky*.385,w*.26,sky,'#cf8191','#795c95',true);
 peak(w*.7,sky*.3,w*.28,sky,'#d58891','#695790',true);
 peak(w*.83,sky*.46,w*.21,sky,'#ad7296','#62518a',true);
 peak(w*.065,sky*.47,w*.31,sky,'#955f90','#494378',true);
 for(let i=0;i<85;i++){
  const x=rand()*w,y=sky*(.71+rand()*.27);
  rect(x,y,4+rand()*39,1+rand()*3,'#ffc8af55')
 }
 function pine(x,y,r,col){
  rect(x-1,y-r,2,r,col);
  for(let k=0;k<7;k++){
   const s=r*(.073+.021*k),b=y-r+k*r*.115;
   poly(col,x,b-2,x-s,b+r*.24,x,b+r*.20,x+s,b+r*.23)
  }
 }
 for(let side=0;side<2;side++){
  g.save();if(side){g.translate(w,0);g.scale(-1,1)}
  poly('#3c3566',0,sky*.65,w*.29,sky+3,0,sky+4);
  for(let j=0;j<23;j++){
   let x=rand()*w*.28;pine(x,sky*(.67+x/w*1.26)+3,5+rand()*15,'#3c3566')
  }
  for(let j=0;j<4;j++)pine(w*(.02+j*.031),sky,sky*(.38-j*.065+rand()*.09),'#242343');
  g.restore()
 }
 // A small pagoda on the ridge, lit windows and layered roof tiles.
 const tx=round(w*.855),ty=round(sky*.665);
 poly('#292541',tx-30,sky+1,tx-11,ty,tx+10,ty-1,tx+33,sky+2);
 rect(tx-1,ty-35,2,34,'#2b2041');
 for(let i=0;i<3;i++){
  const b=ty-i*9,l=13-i*2;
  rect(tx-l+5,b-8,2*l-10,9,'#622e4a');
  for(let a=-l+6;a<l-5;a+=4)rect(tx+a,b-6,2,4,'#ffb869');
  poly('#291d3c',tx-l,b-9,tx-l+4,b-9,tx,b-15,tx+l-4,b-9,tx+l,b-10,tx+l-2,b-6,tx-l+2,b-6);
  rect(tx-l+2,b-7,2*l-4,1,'#bf6363')
 }
 // Sandstone platform and a red cord between weathered stone posts.
 const lip=floor-11;
 rect(0,lip,w,h-lip,'#483557');
 for(let row=0,y=lip;y<h;row++){
  const height=5+row*3,len=31+row*9;
  for(let x=-(row%2)*len/2;x<w;x+=len){
   const base=row===0?'#93627a':row<3?'#674e6a':'#39314e';
   rect(x,y,len-1,height-1,base);
   rect(x,y,len-2,1,row<2?'#d79081':'#815771');
   rect(x+2,y+2,rand()*len*.7,1,'#ffcea032');
   rect(x+4,y+height-2,len*.7,1,'#241e3b55')
  }
  y+=height
 }
 const n=Math.max(3,round(w/53)),gap=w/n;
 for(let i=0;i<=n;i++){
  const x=round((i+.5)*gap);
  for(let j=0;j<gap;j++){
   const y=lip-10+Math.sin(j/gap*Math.PI)*5;
   rect(x-j,y,1,2,'#59213a');rect(x-j,y,1,1,'#cf484e')
  }
  rect(x-3,lip-14,7,16,'#2c253f');rect(x-2,lip-13,3,14,'#76506a');
  rect(x-4,lip-15,9,4,'#49334c');rect(x-4,lip-15,9,1,'#ffb57d');
  rect(x-3,lip-9,7,3,'#ae3047')
 }
 const shade=g.createLinearGradient(0,floor-4,0,h);
 shade.addColorStop(0,'#150d2a00');shade.addColorStop(1,'#100a22cc');rect(0,floor-4,w,h-floor+4,shade);
 return c
}
function stageBackdrop(t,title){
 if(title||level!==3||phase<2){backdrop(t,title);return}
 const p=phase===2&&intro?1-intro/sceneDuration:1;
 if(p<.49)backdrop(t,false);
 if(!peakCache||peakCache.width!==Math.ceil(W/2)||peakCache.height!==Math.ceil(H*.56))peakCache=mountainPlate();
 const open=ease(sat((p-.32)/.17));
 ctx.save();
 if(open){
  ctx.globalAlpha=open;
  // Distant scenery pans more slowly than the fighters on the enlarged terrace.
  const near=wideSummit()?sat((span-camera.width)/(span-W/unit)):0;
  const pan=near?camera.left/(span-camera.width):.5;
  const zoom=1+.16*(1-ease(sat((p-.43)/.37)))+.18*near;
  ctx.drawImage(peakCache,round(W*(1-zoom)*pan),round(ground*(1-zoom))-summitLift(),round(W*zoom),round(peakCache.height*2*zoom));
  for(let [u,y,s,speed] of motes){
   ctx.globalAlpha=open*s*.9;ctx.fillStyle=s>.7?'#fff7d6':'#ffbb86';
   const x=round((u*W+t*speed*2)%W),yy=round(y*ground+Math.sin(t*2+u*27)*5);
   ctx.fillRect(x,yy,s>.7?4:2,2)
  }
 }
 if(p<.7){
  const mist=1-ease(sat(Math.abs(p-.415)/.216));
  ctx.globalAlpha=mist;ctx.fillStyle='#fff4d5';ctx.fillRect(0,0,W,H);
  for(let i=0;i<46;i++){
   const x=(i*.61803%1)*W,y=((p*4+i*.38196)%1)*H;
   ctx.globalAlpha=mist*.65;ctx.fillStyle=i%2?white:'#bdfaff';ctx.fillRect(round(x),round(y),2+i%4,round(H*(.04+.02*(i%6))))
  }
 }
 ctx.restore()
}
