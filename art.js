'use strict';
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const world=$('#world'),ctx=world.getContext('2d'),room=new Image(),atlas=new Image();
const ink='#160f27', gold='#ffda4d', white='#fffae1', red='#ff5746', blue='#6cf9ff';
const round=Math.round,clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),rnd=(a,b)=>a+Math.random()*(b-a);
const muscle=new Image(),sprites=[];
function surface(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function makeSprites(boss=false){
 const sheet=surface(1254,1254),g=sheet.getContext('2d',{willReadFrequently:true});
 g.drawImage(boss?muscle:atlas,0,0);
 let im=g.getImageData(0,0,1254,1254),d=im.data;
 for(let i=0;i<d.length;i+=4){
   const m=Math.max(d[i],d[i+2]),ex=d[i+1]-m;
   if(ex>48)d[i+3]=0;
   else if(ex>0)d[i+1]=m;
 }
 g.putImageData(im,0,0);
 const bases=[246,500,750,985,1254],lefts=[0,249,489,746,991,1254];
 for(let id=boss?5:0;id<(boss?6:5);id++){
   sprites[id]=[];
   for(let j=0;j<(boss?4:5);j++){
     let x0=lefts[id],x1=lefts[id+1],y0=bases[j-1]||0,y1=bases[j],l=x1,r=x0,t=y1,b=y0;
     if(boss){x0=j%2*627;x1=x0+627;y0=j<2?0:616;y1=j<2?616:1254;l=x1;r=x0;t=y1;b=y0}
     for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
       if(!d[(y*1254+x)*4+3])continue;
       l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
     }
     let w=r-l+1,h=b-t+1;if(boss){w*=.405;h*=.405}let c=surface(round(w*.43),round(h*.43)),p=c.getContext('2d');
     p.imageSmoothingQuality='high';p.drawImage(sheet,l,t,r-l+1,b-t+1,0,0,c.width,c.height);
     const lit=surface(c.width,c.height),pg=lit.getContext('2d');pg.drawImage(c,0,0);pg.globalCompositeOperation='source-atop';pg.fillStyle='#fff7e2ac';pg.fillRect(0,0,c.width,c.height);
     sprites[id].push({img:c,w,h,lit});
   }
 }
}
function portrait(canvas,id,flip=false){
 let p=canvas.getContext('2d'),s=sprites[id][0];
 p.save();p.clearRect(0,0,canvas.width,canvas.height);p.imageSmoothingEnabled=false;
 if(flip){p.translate(canvas.width,0);p.scale(-1,1)}
 let k=canvas.width/(id===4?166:143);
 p.drawImage(s.img,round((canvas.width-s.w*k)/2-(id===1||id===2?12:0)*k),0,round(s.w*k),round(s.h*k));
 p.restore()
}
function logo(){
 const c=$('#title'),p=c.getContext('2d');
 // Staggered chunky outlines and stepped highlights for the arcade marquee.
 const tile=surface(260,80),g=tile.getContext('2d');
 g.transform(1,0,-.17,1,9,0);g.lineJoin='round';g.lineWidth=1.8;
 g.font='1000 52px "PingFang SC",sans-serif';g.fillStyle=g.strokeStyle='white';
 // Hand-set the dense strokes of 暴 at native resolution.
 function block(x,y,w,h){g.fillRect(19+x,9+y,w,h)}
 block(5,0,38,4);block(5,6,38,3);block(5,11,38,4);block(5,0,6,15);block(37,0,6,15);
 block(2,18,44,4);block(0,25,48,4);block(11,15,6,13);block(31,15,6,13);
 for(let a=0;a<5;a++){block(10-a*2,29+a*2,8,2);block(30+a*2,29+a*2,8,2)}
 block(21,30,6,20);block(15,46,9,4);
 for(let a=0;a<3;a++){block(11+a*2,34+a*2,6,2);block(31-a*2,34+a*2,6,2);block(5+a*4,45-a*2,8,3);block(35-a*4,45-a*2,8,3)}
 block(59,0,7,50);block(53,44,10,6);block(51,10,23,6);block(51,27,8,6);block(58,25,8,6);block(66,23,8,6);
 block(75,3,28,7);block(89,9,7,40);block(80,43,15,7);
 const nums=['011111110','111111111','110000111','000000111','001111110','001111110','000000111','110000111','111111111','011111110'];
 const eight=['011111110','111111111','111000111','111000111','011111110','011111110','111000111','111000111','111111111','011111110'];
 for(let j=0;j<3;j++)(j<2?nums:eight).forEach((row,y)=>[...row].forEach((v,x)=>{if(+v)g.fillRect(126+39*j+4*x,10+5*y,4,5)}));
 const im=g.getImageData(0,0,260,80);
 for(let i=3;i<im.data.length;i+=4)im.data[i]=im.data[i]>110?255:0;
 g.putImageData(im,0,0);
 function layer(dx,dy,r,color){
   g.globalCompositeOperation='source-in';g.fillStyle=color;g.fillRect(0,0,260,80);
   for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++)if(Math.abs(x)+Math.abs(y)<=r*1.6)p.drawImage(tile,dx+x,dy+y)
 }
 layer(-2,6,4,ink);layer(0,0,4,ink);layer(-1,4,2,'#762039');layer(0,2,1,'#e33721');
 const grad=p.createLinearGradient(0,8,0,60);
 for(const [a,b] of [[0,'#fffde5'],[.28,'#ffed8b'],[.49,'#ffda4b'],[.5,'#ffb52d'],[.76,'#ff8e22'],[1,'#ff5626']])grad.addColorStop(a,b);
 layer(0,0,0,grad);
 for(let [x,y] of [[18,19],[240,52],[176,7],[59,58]]){
   p.fillStyle='#fffbd9';p.fillRect(x-4,y,9,1);p.fillRect(x,y-4,1,9);p.fillRect(x-1,y-1,3,3)
 }
}
logo();
let W,H,ground,scale,portraitMode;
function resize(){
 const ratio=world.clientWidth/world.clientHeight;
 portraitMode=ratio<=1;
 H=round(clamp(640/ratio,300,720));W=round(H*ratio);
 if(W<350){W=350;H=round(W/ratio)}
 world.width=W;world.height=H;ctx.imageSmoothingEnabled=false;
 ground=round(H*(portraitMode?.65:.79));
 scale=Math.min(W/500,H/360,1.24);
}
resize();window.addEventListener('resize',resize);
function label(str,x,y,size,color=white,border=3){
 ctx.font='1000 '+round(size)+'px "PingFang SC",sans-serif';ctx.lineJoin='round';ctx.lineWidth=border;
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.strokeStyle=ink;ctx.fillStyle=color;ctx.strokeText(str,round(x),round(y));ctx.fillText(str,round(x),round(y))
}
const motes=Array.from({length:46},()=>[Math.random(),Math.random(),rnd(.4,1),rnd(3,13)]);
let cache;
function backdrop(time,home){
 if(!cache||cache.width!==W||cache.height!==H||cache.home!==home){
 cache=surface(W,H);cache.home=home;
 const ctx=cache.getContext('2d');ctx.imageSmoothingEnabled=false;
 const w=round(Math.max(W,H*(portraitMode?1.21:1.62))),h=round(portraitMode?H*.89:H);
 ctx.drawImage(room,round((W-w)/2),0,w,h);
 if(h<H)ctx.drawImage(room,0,820,room.width,120,round((W-w)/2),h,w,H-h);
 ctx.fillStyle=home?'#170d2d28':'#110b2838';ctx.fillRect(0,0,W,H);
 let v=ctx.createLinearGradient(0,0,0,H);
 v.addColorStop(0,'#11072278');v.addColorStop(.32,'#10092700');v.addColorStop(.74,'#10092700');v.addColorStop(1,portraitMode?'#140c24e0':'#10092788');
 ctx.fillStyle=v;ctx.fillRect(0,0,W,H);
 }
 ctx.drawImage(cache,0,0);
 for(let [u,y,s,speed] of motes){
   ctx.globalAlpha=(.65+.35*Math.cos(time*2+speed*6))*s;
   ctx.fillStyle='#ffed9f';ctx.fillRect(round(u*W+8*Math.sin(time+speed)),round(((y*H-time*speed)%H+H)%H),s>.75?2:1,2)
 }
 ctx.globalAlpha=1;
}
function shadow(x,y,w){
 ctx.fillStyle='#140c26a3';ctx.beginPath();ctx.ellipse(round(x),round(y),round(w),round(w*.16),0,0,Math.PI*2);ctx.fill();
}
// Keep the source shading and transparent silhouette, including the antlers.
function frozenSprite(s){
 if(s.frozen)return s.frozen;
 const tile=surface(s.img.width,s.img.height),g=tile.getContext('2d');
 g.drawImage(s.img,0,0);
 const img=g.getImageData(0,0,tile.width,tile.height),d=img.data;
 for(let i=0;i<d.length;i+=4){
   if(!d[i+3])continue;
   const v=(d[i]*.26+d[i+1]*.6+d[i+2]*.14)/255;
   d[i]=6+186*v*v;d[i+1]=60+188*Math.sqrt(v);d[i+2]=153+127*Math.sqrt(v)
 }
 g.putImageData(img,0,0);s.frozen=tile;return tile
}
function drawFighter(id,frame,x,y,dir,height,angle=0,flash=false,frozen=false){
 const s=sprites[id][frame],k=height/224;
 const w=round(s.w*k),h=round(s.h*k);
 ctx.save();ctx.translate(round(x),round(y));ctx.scale(dir,1);if(angle)ctx.rotate(angle);
 const anchor=s.anchor??(frame===2?.30:frame===1?.38:frame===4?.43:.5);

 ctx.drawImage(frozen?frozenSprite(s):flash?s.lit:s.img,-round(w*anchor),-h,w,h);ctx.restore()
}
function homeScene(time){
 const foot=H*(portraitMode?.665:.85),size=portraitMode?W*.385:Math.min(H*.405,W*.26),margin=portraitMode?.242:.182;
 for(let i=0;i<2;i++){
   const x=W*(i?1-margin:margin),y=foot+round(Math.sin(time*3.7+i)*1.6);
   shadow(x,foot,size*.46);
   drawFighter(i,0,x,y,i?-1:1,size);
   const yy=y-size*(i?1.025:1)-size*.16;
   ctx.save();ctx.translate(round(x),round(yy));ctx.scale(size/142,size/142);
   label(i?'CPU':'1P',0,-5,14,i?'#ff7664':'#62ffeb',4);
   for(let n=0;n<4;n++){ctx.fillStyle=ink;ctx.fillRect(-8+n*2,5+2*n,16-4*n,4)}
   for(let n=0;n<3;n++){ctx.fillStyle=i?red:'#62ffeb';ctx.fillRect(-6+n*2,6+2*n,12-4*n,2)}
   ctx.restore()
 }
}
const actionsImage=new Image();
function loadActions(){
 const sheet=surface(1254,1254),g=sheet.getContext('2d',{willReadFrequently:true});
 g.drawImage(actionsImage,0,0,1254,1254);
 const pixels=g.getImageData(0,0,1254,1254),d=pixels.data;
 for(let i=0;i<d.length;i+=4){
  const base=Math.max(d[i],d[i+2]);if(d[i+1]>base+45)d[i+3]=0;
  else d[i+1]=Math.min(base,d[i+1])
 }
 g.putImageData(pixels,0,0);sprites[6]=[];
 for(let j=0;j<9;j++){
  const x0=[0,416,857][j%3],x1=[416,857,1254][j%3],y0=Math.floor(j/3)*418;
  let l=x1,r=x0,t=y0+418,b=y0;
  for(let y=y0;y<y0+418;y++)for(let x=x0;x<x1;x++){
   if(!d[(y*1254+x)*4+3])continue;
   l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)
  }
  const h=[216,216,215,224,222,187,211,173,219][j],w=(r-l+1)*h/(b-t+1);
  const c=surface(round(w*.48),round(h*.48)),p=c.getContext('2d');
  p.imageSmoothingQuality='high';p.drawImage(sheet,l,t,r-l+1,b-t+1,0,0,c.width,c.height);
  sprites[6].push({img:c,lit:c,w,h,anchor:[.49,.40,.47,.43,.33,.29,.5,.43,.43][j]})
 }
}
